# Architecture

Status: foundation implemented (2026-12-31). Feature modules are not yet migrated.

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
| `character/section-updated` | `{ section: 'world' \| 'personality' \| 'appearance', fields }` | updates known fields in that section |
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
- No feature modules are registered in this build.

## Not yet in place

- Prompt generation (still in `reality_bridge_test.html`; to be moved as a pure function of the snapshot).
- Progression, world and personality screens.
- Stratus adapter.
- Full shell design (navigation, component library).
