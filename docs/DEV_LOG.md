# Dev log

## 2026-12-31: infrastructure foundation

### Starting point
- Source: `reality_bridge_test.html`, Git blob `48a9a75abfc435a64284c7facb3777f73d975d51`, verified against the specification.
- No saved characters to migrate (David). Legacy mapping and legacy fixtures were therefore dropped from scope.
- Hosting: Cloudflare, from this repository. The new build is served over HTTP, so native ES modules are used.

### Decisions
- New IndexedDB database `reality_bridge` v1, separate from the old `reality_bridge_test`. The old app's saves never appear in the new build, and the old app is not changed.
- Store keyed by `snapshotId`, with a `characterId` index. Snapshots are immutable and never overwritten.
- Save after load records `parentSnapshotId`. Lineage is recorded from the first new save.
- Validation runs on the snapshot that would be saved (with ids), not on the draft.
- Unknown keys are kept in `extensions`.
- Import is all-or-nothing, and duplicates are skipped by `snapshotId`.
- `classCapabilities` replaces `classSkills`. Appearance slider indices go under `appearance.selections`. Surfacing goes under progression config.
- No third-party runtime dependencies. Two development dependencies only: `fake-indexeddb` (storage tests in Node) and `puppeteer-core` (browser checks; uses an installed Chrome, downloads nothing).

### Files added
- `index.html`, `package.json`, `src/app.js`, `src/core/{schema,state,actions,registry}.js`, `src/services/{storage,transfer}.js`, `src/styles/{tokens,base}.css`
- `tests/core/*.test.mjs`, `tests/storage/storage.test.mjs`, `tests/e2e/smoke.mjs`, `tests/fixtures/baseline/*.txt`
- `docs/*`, `README.md` (replaces the package README), `CLAUDE_IMPLEMENTATION_BRIEF.md`

### Bugs found and fixed during testing
1. Save validated the draft before ids existed, so every complete save failed with "Missing characterId". Now validates the snapshot.
2. Saved-list buttons were created with `Object.assign` on `dataset`, which is read-only, so the list did not render. Now set directly.
3. Storage transaction: a rejection could go unhandled after a request failed, which crashed the test process. Now handled, and the request's error is reported.
4. Storage error message fell back to "unknown storage error" when the transaction had no error. Now says the change was cancelled.

### Tests and results (2026-12-31)
- `npm test`: 40 of 40 pass (schema, state, actions, registry, transfer including progression round-trip, storage against an in-memory IndexedDB).
- `npm run test:e2e` in Chrome 159.0.8154.112 headless against the local server: 12 of 12 pass (page loads, refused incomplete save with reasons, live preview, save, list, second version, persistence after reload, load restores form, save after load links to parent, broken import refused with no writes, re-import skips duplicates, no page errors).
- Layout: no horizontal scrolling at 360px or 1280px width.
- Baseline prompts captured from the previous build for three characters (`tests/fixtures/baseline/`). Not yet compared to new output, since prompt generation is not migrated.
- Old file `reality_bridge_test.html` not changed; blob hash `48a9a75` confirmed.

### Acceptance checklist (brief)
| Check | Result |
|---|---|
| App starts through one composition root | pass (`src/app.js`) |
| Draft created and read without DOM | pass (`actions.test.mjs`) |
| State changes only through actions | pass (reducer and freeze tests) |
| Subscribers receive updates and unsubscribe | pass (`state.test.mjs`) |
| Module registers metadata; invalid rejected | pass (`registry.test.mjs`) |
| Storage saves, loads, lists, deletes versioned records | pass (storage tests, e2e) |
| Legacy records load and map | not applicable (no saved characters) |
| Export/import round-trips character and progression config | pass (`transfer.test.mjs`, storage round-trip) |
| Prompt generation consumes plain snapshot | not yet (feature stage) |
| Shell renders narrow and wide | pass for overflow (360px, 1280px); visual review still needed |
| Validation and storage errors surfaced | pass (e2e) |
| Old creation, save/load, prompt still available | old file unchanged and still available; new build has no prompt yet |

### Known gaps and follow-up
- Prompt generation and the old screens are not yet migrated. The old file remains the only place with prompts and progression.
- Shell is a placeholder form, not the designed UI. No accessibility audit beyond labels, focus rings and status announcements.
- Browser checks run in one Chrome; not tested on mobile browsers.
- Storage tests use an in-memory IndexedDB, not a real browser database. The browser checks cover the real one.
- The `startingBaseline` legacy key is not handled, since no legacy records exist.
- Stage 0 baseline prompts are captured but no test compares them yet.
- Save semantics (append-only, parent links) are decided by default and should be confirmed with David.
