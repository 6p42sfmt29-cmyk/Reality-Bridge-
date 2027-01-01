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

## 2026-12-31: prompt generation and progression logic

### Approach
- Dependencies of the prompt generator were computed from the source with an AST walk (27 declarations), not by reading the file. Only one of them touched the page: the final write to the output element.
- Declarations were copied verbatim into two modules and exported. Changes were limited to: the `classSkills` rename (3 occurrences), the generator taking a view instead of reading a global, and returning text instead of writing to the page.
- The generator's input is a flat view built from the canonical record (`toPromptView`). That lets the generator body stay as it was.
- Legacy normalization (`normalizeProgression`, the `startingBaseline` path) is not carried over. No legacy records exist.

### Verification
- Captured 60 prompts from the single-file build (every stat block × EXP curve × surfacing mode, with all eight components tracked) plus 3 baseline characters. Each was converted to a canonical record and checked for validity: all 63 valid.
- `npm test`: 108 of 108 pass. Prompt comparisons are byte-for-byte. Sanity checks confirmed a changed level or world anchor changes the output, and the generator does not mutate its input.
- Registry accepts the progression descriptor and rejects a conflicting one.

### Not migrated and why
- World anchors, genre spectrums, anchor lookup and the appearance description builder: they are needed for the new shell to produce a prompt. Without them, a prompt from the new shell would have an empty anchor and appearance text, so the shell does not yet offer prompt generation.
- Progression, world and personality screens and the picker engine: the next feature cycle.

### Known risks
- Fixture prompts are the old build's output. If the old prompt had a flaw, the new one repeats it. Wording and logic are the spec, so this is intentional for now.
- Two constants share a name in different modules: `EXP_CURVES` is a list in `schema.js` and an object of curves in `progression.js`. Rename one in the next cleanup.
- The fixtures were built with a one-off conversion from the old object shape (`tests/fixtures/baseline`). That conversion is not in the repo; the canonical records it produced are.

## 2026-12-31: world, appearance and prompt from the new shell

### Approach
- Dependency closure for the world and appearance helpers: 12 declarations, no DOM access. Moved verbatim into two modules.
- One new function: \`describeAppearance(selections, traits)\`, written to match the old sentence exactly. Checked against all 63 saved sentences.
- \`deriveFields\` runs before save and before prompt generation. It sets the anchor and appearance text from the choices. It reports incomplete appearance instead of writing a broken sentence.

### Verification
- \`npm test\`: 303 of 303 pass. Includes anchor and sentence reproduction for all 63 captured characters, appearance action range checks, derive checks.
- \`npm run test:e2e\`: 13 of 13 pass against the new shell, including prompt generation from the form.
- Parity: the old single-file build and the new shell, given identical inputs (name, male, thief, fantasy, first variation, first tone, first trait, default appearance), produce identical prompts (4,232 characters, no difference).
- The original file is unchanged (blob \`48a9a75\`).

### Decisions
- Genre variation is stored as its name. Unknown variations fall back to the default anchor, as before. Strict variation checking is not added to validation, to keep the old behaviour; it can be added as a world-module validator later.
- The shell uses native selects for genre and appearance options. This is a placeholder shell, not the designed UI.
- Two dev-only dependencies from earlier stages remain (\`fake-indexeddb\`, \`puppeteer-core\`).

### Known gaps
- Personality (secondary tones, motivations, flaws, ancestry) and the full progression screen are not in the new shell.
- Picker engine and dashboard remain only in the old file.
- The shell's tone field is free text; the old build offered fixed options. Fixed options belong with the personality screen.

## 2026-12-31: personality screen

### Approach
- Option lists copied verbatim from the single-file build (6 declarations, no DOM access).
- The shell's choice controls send whole lists, so the store always matches what is ticked.
- Custom ancestry is free text. A subtype is accepted only when the ancestry has subtypes, matching the old form.

### Verification
- `npm test`: 309 of 309 pass. Covers option sizes, all 63 captured characters pass personality checks, rejection of unknown and mismatched choices, background and list updates.
- Parity: the old build and the new shell, given identical inputs including secondary tones (Gritty, Heroic), motivation (Love), flaw (Pride), ancestry (Elf, Wood Elf), produce identical prompts (4,523 characters).
- `npm run test:e2e`: 13 of 13 pass, with the new dropdowns and checkboxes.

### Decisions
- Option checks are in the shell's save, prompt and import paths. The store itself stores any text the section update accepts, as before. Option checks happen at the edges, so the state can hold a choice that a later check rejects.
- Import reports every option problem and writes nothing.

### Known gaps
- Custom ancestry is not checked for length or content.
- The progression screen is not in the new shell.
- Picker engine and dashboard remain only in the old file.

## Progression screen (2026-12-31)

### Verification
- `npm test`: 326 of 326 pass.
- `npm run test:e2e`: smoke 13 of 13, progression 27 of 27.
- Legacy parity (scratch harness, not in the repo): ten step sequences run through the legacy page's own functions and buttons, then through the new reducer. Each compares starting values, stats, resources, EXP curve and components. All ten match. The sequences cover stat block presets, level changes, curve changes, custom curves, recalculation, and switching presets. The legacy page logged no errors.

### Decisions
- The Recalculate, stat-block and EXP-snap logic moved as written. Starting EXP is stored as text, as the old form stored it.
- A stat block that derives no MP leaves MP unchanged, as before.
- Surfacing and EXP hints come from the option lists, so the text matches the old pickers.
- The legacy picker widgets are replaced with native controls. Behaviour is compared through the stored config, not the widgets.

### Known gaps
- Mobile browsers are not tested.
- The dashboard and the old picker engine remain only in the old file.

## Dashboard (2026-12-31)

### Verification
- `npm test`: 330 of 330 pass.
- `npm run test:e2e`: smoke 13 of 13, progression 27 of 27, dashboard 8 of 8.
- Legacy parity (scratch harness, not in the repo): the same three characters (full, empty, custom ancestry) set on the legacy page; its summary card text compared with the new model's rows. All three match, including placeholders and the sorted traits.

### Issue found and fixed
- The first full run failed the smoke test's early checks. The card was pinned to the top at all widths and covered the Save button where the browser clicked. Pinning moved behind a 1024px query; all suites then passed.
