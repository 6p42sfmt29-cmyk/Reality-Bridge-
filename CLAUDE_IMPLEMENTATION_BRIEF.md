# Claude Implementation Brief — Reality Bridge Infrastructure

**Task:** Implement only the approved infrastructure foundation in the existing Reality Bridge repository. Do not migrate all feature modules in this task.

## Source of truth

- Existing source: `reality_bridge_test.html`
- Repository: `6p42sfmt29-cmyk/Reality-Bridge-`
- The source revision audited for this brief had blob SHA `48a9a75abfc435a64284c7facb3777f73d975d51`.
- Read `docs/INFRASTRUCTURE_SPEC.md` before changing code.

## First response: plan, don't code yet

1. Confirm the exact current source revision and inspect the existing file.
2. Compare it with the specification and list any conflicts or missing information.
3. Produce a field map of the existing character object, progression object, persistence metadata and export wrapper.
4. Produce a concise dependency map of DOM controls, picker globals, `currentCharacter`, persistence and prompt generation.
5. Recommend the smallest implementation sequence and identify any decisions that require approval.

Do not invent field mappings. Mark unknowns and ask only when a decision materially blocks safe implementation.

## Implementation constraints

- Preserve existing behavior until replacement behavior passes regression checks.
- Use native browser ES modules, semantic HTML and CSS unless a concrete incompatibility is demonstrated.
- Do not add a framework, build system or third-party dependency without explaining why it is necessary.
- Do not delete the original HTML until the modular version has been tested and the migration path is verified.
- Do not change progression mechanics, prompt wording or player-agency rules as incidental refactoring.
- Do not make Stratus a required dependency.
- Do not silently discard unknown fields during migration.
- Do not mix UI presentation state into persisted character definitions.
- Do not let feature modules mutate state owned by another module.

## Scope for the first implementation

After the field map is reviewed and approved, implement only:

1. Canonical schema/defaults/normalization boundary.
2. Minimal authoritative state store and named action/update interface.
3. Persistence service wrapper around the existing IndexedDB database.
4. Legacy record mapping with fixtures/tests.
5. A minimal module registry proof using a test descriptor.
6. App composition/startup wiring sufficient to prove the foundation.

The redesigned UI shell is a separate next stage. It may be scaffolded only if it does not force premature feature migration.

## Required deliverables

- New source files with clear, limited responsibilities.
- Updated `README.md` describing how to run the app and the new architecture.
- `docs/ARCHITECTURE.md` and `docs/DATA_SCHEMA.md` updated to match actual implementation.
- `docs/CHANGELOG.md` entry.
- `docs/DEV_LOG.md` entry with date, files changed, decisions, tests and known gaps.
- A migration/compatibility note.
- A test or manual regression checklist and results.

## Acceptance checks

- Existing saved characters still load.
- A representative legacy export imports.
- A newly saved canonical record reloads correctly.
- Export then import preserves character fields and progression configuration.
- Invalid data produces a clear error and does not partially corrupt the save collection.
- State can be updated without querying a DOM element.
- Subscribers receive state changes and can unsubscribe.
- The registry accepts a valid module descriptor and rejects an invalid one.
- Existing prompt output and player-agency instructions remain unchanged unless a deliberate approved change is documented.
- The current application remains runnable during the transition.

## Reporting format

At completion, report:

1. Files added/changed.
2. Architecture implemented.
3. Legacy fields mapped and fields still unresolved.
4. Tests run and their actual results.
5. Behavior preserved or changed.
6. Known risks and follow-up work.
7. Any deviation from the specification and why.

Do not mark a stage complete merely because files were created. Completion means the behavior works and has been tested.
