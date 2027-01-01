# Architecture

Status: foundation implemented (2026-12-31). Prompt generation and progression logic are migrated as pure modules. The progression screen and the summary card are in the shell. The legacy picker engine is not migrated: the shell uses native selects and checkboxes instead.

## Layers

```
index.html
  └─ src/app.js                 composition root: creates store and services, wires the shell
       ├─ src/core/             pure logic, no DOM, no IndexedDB
       │    ├─ schema.js        canonical record: defaults, normalization, validation, snapshot identity
       │    ├─ state.js         authoritative store: getState, getSnapshot, subscribe, dispatch
       │    ├─ actions.js       named actions and the session reducer
       │    └─ registry.js      module descriptors: validation, ownership, dependency checks
       ├─ src/services/         side effects behind a boundary
       │    ├─ storage.js       IndexedDB repository (the only module that talks to IndexedDB)
       │    └─ transfer.js      export and all-or-nothing import of a JSON file
       ├─ src/features/         feature logic (pure; no DOM, no storage)
       │    ├─ progression/     progression rules and text; descriptor.js declares the module
       │    ├─ prompt/          prompt generation: buildPromptFromRecord(record) and the view adapter
       │    ├─ personality/     tone, modifier, motivation, flaw and ancestry options; option checks
       │    ├─ world/           genre spectrums, world anchors and the anchor lookup
       │    ├─ appearance/      option lists, label bands and the appearance sentence
       │    └─ derive.js        derived fields (anchor, appearance text) computed before save
       └─ src/styles/           design tokens and base layout
```

Dependency rules, as implemented:

- `core` imports nothing from `services`, `app` or the DOM.
- `services` import from `core` (validation, snapshot identity); they do not import each other except `transfer` → `schema`.
- The shell reads state only from the store. It writes state only by dispatching actions. Form controls hold what the user is typing; they are written back from the store only after a load.

## State

- One store holds the session: `{ draft }`. The draft is the canonical record without persistence ids until it is saved.
- Store state is deep-frozen. Consumers cannot mutate it; reducers must return new objects.
- Listeners receive `(state, action)` after each successful change. A throwing listener is logged and does not stop others.
- Invalid actions return `{ ok: false, errors }` and change nothing.
- UI-only state (tab, open panels, focus) is not in the store and is not saved.

## Actions

| Type | Payload | Effect |
|---|---|---|
| `draft/reset` | none | empty draft |
| `character/identity-updated` | any of `name`, `gender`, `occupation` (text) | updates identity |
| `character/section-updated` | `{ section: 'world' \| 'personality' \| 'appearance' \| 'background', fields }` | updates known fields in that section |
| `progression/updated` | a partial progression config: `components`, `statBlock`, `stats`, `classCapabilities`, or one of `hp`, `mp`, `stamina`, `exp`, `level`, `inventory`, `surfacing` with text values | merges into the config; unknown fields are refused |
| `draft/loaded` | a saved snapshot (schema version 1) | replaces the draft |

## Persistence

- IndexedDB database `reality_bridge`, version 1, store `snapshots` keyed by `snapshotId`, index on `characterId`.
- Each save writes a new immutable snapshot. Saving after a load keeps `characterId` and sets `parentSnapshotId`.
- Snapshots are never overwritten. Duplicate ids are refused.
- Import validates every record first. If any record is invalid, nothing is written. Records whose `snapshotId` already exists are skipped and counted.

## Registry

- `register(descriptor)` validates the descriptor and rejects duplicate ids and overlapping `ownedPaths`.
- `checkDependencies(id)` reports missing dependencies.
- Registration does not run module code. Lifecycle hooks (`validate`, `initialize`, `contributeToPrompt`) are optional and are not called yet, since no module is enabled.
- The progression descriptor is registered at startup (`src/app.js`). It declares the progression data path and contributes prompt text. Nothing calls its hooks beyond the prompt builder yet.
- Progression edits go through `progression/updated`, which merges a validated patch into the progression config. The form logic that builds those patches lives in `src/features/progression/form.js` and never touches the DOM or the store.

## Prompt generation

- `buildPromptFromRecord(record)` is the single entry point. It reads a canonical snapshot and returns text. It does not write to the page or change its input.
- `toPromptView(record)` maps the canonical fields to the flat names the generator uses. The generator text itself is unchanged from the single-file build.
- Verified against 63 captured prompts from the single-file build (3 characters plus all 60 stat block × EXP curve × surfacing combinations). Output is identical.

## Shell and derived fields

- On save and on Generate prompt, the same path runs: snapshot ids → `deriveFields` (anchor and appearance text) → validation → save or prompt.
- Generated prompts are checked the same way as saves, so the prompt cannot show text from an incomplete record.

## Not yet in place

- The old file's picker engine and dashboard.
- Stratus adapter.
- Full shell design (navigation, component library).
