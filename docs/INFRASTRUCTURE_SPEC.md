# Reality Bridge — Infrastructure Specification

**Status:** Design baseline / implementation not started  
**Prepared:** 2026-12-31  
**Source baseline:** `reality_bridge_test.html`, 2,770 lines, 146,078 characters  
**Observed Git blob:** `48a9a75abfc435a64284c7facb3777f73d975d51`

## 1. Purpose

Establish a small, dependable application foundation before extracting or redesigning individual features. The infrastructure must support a modular character-building application, optional progression systems, persistent character history, prompt generation, and a redesigned responsive UI.

This is an architecture target, not a claim that these modules already exist.

## 2. Guiding decisions

1. **One authoritative state store.** Feature modules do not maintain competing copies of character data.
2. **Data before presentation.** The application model is independent of DOM elements and UI layout.
3. **Explicit ownership.** Each feature owns defined data paths and exposes validated actions.
4. **Optional capabilities stay optional.** Progression and integrations do not become mandatory dependencies of character creation.
5. **Persistence is behind a service boundary.** Features do not call IndexedDB directly.
6. **Prompt generation is a pure consumer.** It receives a normalized character snapshot; it does not read form controls.
7. **UI is replaceable.** Components render state and dispatch actions; they do not contain domain rules.
8. **Incremental migration.** Preserve the current single-file application while introducing and testing the new foundation in small steps.
9. **No framework by default.** Start with native ES modules, semantic HTML, CSS and browser APIs. Revisit only if a demonstrated requirement justifies a dependency.
10. **Player agency is a product invariant.** No generated prompt or runtime adapter may authorize the narrator to decide the player character's voluntary actions, dialogue, thoughts or decisions.

## 3. Verified baseline

The source currently contains:

- One HTML document with embedded CSS and JavaScript.
- IndexedDB database `reality_bridge_test`, version 3, object store `characters`, auto-increment key path `id`.
- A single `currentCharacter` variable alongside DOM controls and picker state.
- Character construction through `buildCharacterFromForm()`, which reads DOM fields and picker state.
- Save/load, dashboard rendering, import/export, theme switching, accordion behavior and prompt generation in the same script.
- Static configuration for archetypes, appearance, traits, genres, tones, motivations, flaws, ancestries, world anchors and class capabilities.
- A progression builder with configurable components, stat blocks, resource rules, EXP curves and prompt/surfacing helpers.
- Theme preference stored separately in localStorage.
- Prompt generation currently consumes `currentCharacter`, while form construction and UI synchronization remain DOM-coupled.

**Architectural consequence:** extracting the current UI or prompt generator first would preserve the existing coupling. Introduce the data contract and state boundary before moving feature behavior.

## 4. Target architecture

```text
Application entry / composition root
  ├── UI shell and navigation
  │    ├── design tokens and shared components
  │    └── feature views (later phases)
  ├── Core
  │    ├── state store
  │    ├── schema, defaults and normalization
  │    ├── action / event contract
  │    └── module registry and lifecycle
  ├── Domain features (later phases)
  │    ├── character
  │    ├── world and tone
  │    ├── progression
  │    └── prompt generation
  ├── Services
  │    ├── persistence
  │    ├── import / export
  │    ├── migrations
  │    └── snapshots / forks
  └── Adapters
       └── optional Stratus integration
```

Dependency direction:

- The composition root wires services, core, modules and UI together.
- UI depends on public application interfaces, not private module internals.
- Feature modules depend on core contracts and declared services.
- Core does not import feature-specific implementations.
- Persistence serializes versioned data contracts and does not interpret feature rules.
- Prompt generation consumes normalized data and returns text/data; it does not access the DOM.
- Stratus is an optional adapter. It must not become the source of truth for application state or progression mechanics.

## 5. Suggested initial file structure

Keep the first pass intentionally compact. Do not create a file for every helper.

```text
/
  index.html
  assets/
  src/
    app.js                  # composition root and startup
    core/
      state.js              # authoritative store and subscriptions
      schema.js             # defaults, normalization, validation, versions
      registry.js           # module registration and capability metadata
      actions.js            # named application actions / dispatch boundary
    services/
      storage.js            # IndexedDB adapter
      migrations.js         # legacy record and schema migrations
      transfer.js           # import/export
    ui/
      shell.js              # app shell, navigation, view mounting
      components.js         # shared reusable UI primitives (initially compact)
      theme.js              # theme preference and application
    styles/
      tokens.css
      base.css
      layout.css
    features/               # added after foundation acceptance
      character/
      world/
      progression/
      prompt/
    adapters/
      stratus/
  docs/
```

If the first implementation demonstrates that `actions.js` or `components.js` adds ceremony without value, Claude should recommend a simpler grouping rather than mechanically following the tree.

## 6. Canonical data boundaries

Do not collapse all information into one undifferentiated object. The application should distinguish:

- **Character definition:** relatively durable identity and descriptive configuration.
- **Module configuration:** enabled modules and their settings.
- **Runtime state:** mutable in-story values, such as current resources, inventory and location, when a runtime layer is enabled.
- **Persistence metadata:** stable character identity, snapshot identity, lineage and schema versions.
- **UI state:** active tab, expanded panels, temporary form focus and other presentation-only state. This is not part of a character export unless explicitly designed as a user preference.

### Proposed envelope (illustrative contract)

```js
{
  schemaVersion: 1,
  characterId: "stable-id",
  snapshotId: "snapshot-id",
  parentSnapshotId: null,
  createdAt: "ISO-8601",
  updatedAt: "ISO-8601",
  definition: {
    identity: {},
    background: {},
    appearance: {},
    personality: {},
    world: {},
    narrative: {}
  },
  modules: {
    progression: {
      enabled: false,
      config: {},
      state: {}
    }
  },
  runtime: {
    enabled: false,
    state: {}
  }
}
```

This is a starting shape, not a final field-by-field schema. Existing fields must be mapped before names, nesting or defaults are finalized. Do not silently discard unknown extension data during migration.

### Identity and history

- `characterId` identifies the continuing character across saves.
- `snapshotId` identifies one immutable saved version.
- `parentSnapshotId` records the prior snapshot or fork parent.
- Saving a new revision should create a new snapshot unless an explicit overwrite operation is chosen.
- A fork creates a new branch while retaining lineage to its source snapshot.
- `schemaVersion` belongs to the serialized record, not only the IndexedDB database version.

## 7. Core contracts

### State store

Minimum public operations:

```js
getState()
getSnapshot()
subscribe(listener)
dispatch(action)
```

Requirements:

- State changes pass through one controlled update boundary.
- Subscribers receive a consistent new state after a successful update.
- A snapshot returned to consumers cannot be mutated to alter internal state.
- Updates are validated; invalid actions return a structured failure.
- State updates should be synchronous unless a clearly documented service operation requires async work.
- Persistence is orchestrated by the application/service layer, not hidden inside arbitrary UI components.

### Action contract

Use named actions rather than direct cross-module mutation.

```js
{
  type: "character/identity-updated",
  payload: { /* validated fields */ }
}
```

The initial implementation may use a small reducer or action-handler registry. Avoid inventing a general-purpose event bus unless a concrete use case requires it.

### Module descriptor

Each feature module should eventually declare:

```js
{
  id: "feature-id",
  version: 1,
  title: "Human-readable name",
  dependencies: [],
  ownedPaths: [],
  defaults: {},
  validate(config, state),
  initialize(context),
  contributeToPrompt(snapshot)
}
```

Only include lifecycle hooks a module actually needs. A module must not write outside its declared ownership. Module enablement and availability are distinct: a module can be installed/available but disabled for a particular character.

## 8. Persistence and migration

Current IndexedDB data must remain readable throughout the transition.

Requirements:

- Keep the existing database/store available during the first migration stages.
- Add a repository/service boundary before changing record shape.
- Build a legacy-to-canonical mapper using actual records and exports as fixtures.
- Preserve original record IDs as migration metadata where useful; do not confuse them with the new stable character ID.
- Add per-record schema version and deterministic migration functions.
- Import validates the entire payload before writing; report skipped/invalid records clearly.
- Export remains backward-compatible where feasible and declares format/schema version.
- Handle IndexedDB open, transaction, request and quota failures with visible errors.
- Do not delete or rewrite legacy records until round-trip and recovery tests pass.

## 9. UI infrastructure

The new UI is a first-class workstream, but feature-specific screens come later.

### Shell responsibilities

- Responsive application frame and navigation.
- Workspace/view mounting.
- Global status and error feedback.
- Theme application.
- Character selection and current-workspace context.
- A stable location for a live character overview.

### Shared component foundation

Start with a small set of reusable patterns:

- Buttons and icon buttons
- Text/select/number controls
- Toggle and segmented controls
- Cards and section panels
- Expandable groups
- Status/validation messages
- Tabs or workspace navigation
- Preview/summary panel

Components receive values and callbacks; they do not reach into global state or query arbitrary DOM elements to discover domain values.

### Design principles

- Progressive disclosure for advanced configuration.
- Consistent spacing, typography, surfaces, focus and validation states.
- Mobile-first responsive behavior; avoid simply shrinking desktop layouts.
- Accessible labels, keyboard navigation, visible focus, adequate contrast and touch targets.
- Live preview reads from canonical state, not directly from form controls.
- UI state is separate from saved character state.

Do not finalize a visual theme before the shell and component inventory are understood. Establish design tokens so visual changes do not require rewriting feature logic.

## 10. Optional Stratus adapter

Stratus integration is not part of the minimum core. Keep it behind an adapter boundary.

- Reality Bridge owns structured character data and persisted state.
- A progression module defines the actual advancement rules and fields.
- Stratus may provide governance/prompt rules for causality, continuity and interpretation.
- External runtime results must be validated before becoming application state.
- The adapter cannot bypass player-agency constraints or directly mutate storage.
- Inspect the actual Stratus package and define its contract before implementing this adapter.

## 11. Infrastructure acceptance criteria

The foundation is accepted only when all are true:

1. The app starts through a single composition root.
2. A canonical character draft can be created and read without querying DOM fields.
3. State changes occur through the documented action/update boundary.
4. A subscriber receives updates and can unsubscribe.
5. A module can register metadata and declare owned data without modifying core.
6. The storage service can save, load, list and delete a versioned record.
7. Existing legacy records can be read and mapped without data loss in tested fixtures.
8. Import/export round-trips a representative character, including progression configuration.
9. Prompt generation can consume a plain data snapshot with no DOM dependency (feature extraction may be completed in its own phase).
10. UI shell renders on narrow and wide screens and uses the same state interfaces.
11. Errors from validation and storage are surfaced without silent failure.
12. Existing character creation, save/load, import/export, theme and prompt behavior remain available until their replacements are verified.

## 12. Implementation sequence

### Stage 0 — Baseline and source map
- Record exact source revision and preserve a working copy.
- Inventory top-level declarations, DOM IDs, event handlers, data fields and persistence paths.
- Capture representative legacy exports and generated prompts.
- Build a behavior checklist and regression fixtures.

### Stage 1 — Schema and state contract
- Map every persisted character field to the canonical model.
- Decide definition/config/runtime/UI boundaries.
- Implement defaults, normalization, validation and schema version.
- Implement minimal state store and action contract.
- Do not redesign or extract feature UI yet.

### Stage 2 — Persistence boundary
- Wrap existing IndexedDB operations behind a repository.
- Add legacy mapper and migration tests.
- Verify create/save/load/delete/import/export.
- Keep the old UI calling the service until later replacement.

### Stage 3 — Module registry
- Implement registration, descriptor validation, dependency checks and enablement metadata.
- Prove with a trivial test module; do not migrate progression yet.

### Stage 4 — UI foundation
- Build app shell, responsive navigation, tokens and shared components.
- Connect a simple live state preview.
- Do not move all feature controls in one pass.

### Stage 5 — Feature-by-feature migration
- Character definition
- World and tone
- Progression
- Prompt generation
- Optional Stratus adapter

Each feature gets its own design, implementation, regression and audit cycle.

## 13. Risks and explicit non-goals

Risks:
- Legacy field mapping may reveal inconsistent or implicit values.
- Save semantics currently append records; stable identity and snapshot behavior need deliberate decisions.
- Existing UI state is split between DOM, picker globals and `currentCharacter`.
- A module system can become overengineered if lifecycle and dependency rules are too broad.
- Prompt behavior can regress even when UI appears correct.

Non-goals for the first infrastructure pass:
- Rewriting all feature modules.
- Adding a front-end framework.
- Cloud sync, accounts or collaboration.
- Building a deterministic game engine.
- Making Stratus mandatory.
- Generating character artwork.
- Changing progression mechanics before the existing behavior is mapped.

## 14. Decision log

| Decision | Status |
|---|---|
| Native ES modules as initial structure | Proposed default |
| One authoritative core state store | Accepted architectural direction |
| Separate definition, module config, runtime and UI state | Required |
| Persistence service boundary | Required |
| Registry-based module descriptors | Required, keep minimal |
| UI redesign alongside infrastructure | Accepted |
| Feature migration only after foundation | Accepted |
| Stratus remains optional adapter | Required |
| Final canonical field schema | Pending source-field mapping |
| Exact module lifecycle API | Pending minimal prototype |
| Snapshot/fork UX and save semantics | Pending product decision |
