# Changelog

## Unreleased: infrastructure foundation (2026-12-31)

### Added
- New build entry point `index.html` with a minimal shell: draft fields, save, saved list with load and delete, export and import, read-only state preview.
- Canonical record schema with defaults, normalization that preserves unknown keys, and validation (`src/core/schema.js`).
- Authoritative state store with frozen state, named actions, subscriptions (`src/core/state.js`, `src/core/actions.js`).
- Module registry with descriptor validation, ownership checks and dependency checks (`src/core/registry.js`).
- Versioned IndexedDB storage service, database `reality_bridge` version 1 (`src/services/storage.js`).
- All-or-nothing import and export (`src/services/transfer.js`).
- Test suites: 40 unit tests (`npm test`), 12 browser checks (`npm run test:e2e`).
- Baseline prompt output from the previous build, for comparison in a later stage (`tests/fixtures/baseline/`).
- Documentation: README, ARCHITECTURE, DATA_SCHEMA, DEV_LOG, and the infrastructure specification and implementation brief.

### Unchanged
- `reality_bridge_test.html` (blob `48a9a75`). Kept for reference until feature migration is complete.

### Not included
- Prompt generation, progression, world and personality screens, Stratus adapter, legacy record migration (no saved characters to preserve).

## Prompt generation and progression logic (2026-12-31)

### Added
- `src/features/prompt/prompt.js`: `buildPromptFromRecord(record)`, a pure prompt generator. Wording unchanged from the single-file build.
- `src/features/progression/progression.js`: progression rules, EXP curves, stat blocks, live state, surfacing and growth text. Pure.
- `src/features/progression/descriptor.js`: progression module descriptor, registered through the registry.
- Regression fixtures: 63 prompts captured from the single-file build (`tests/fixtures/baseline/`), with the canonical records behind them.

### Changed
- Legacy key `classSkills` is `classCapabilities` in progression code.
- The generator returns text instead of writing to the page.

### Unchanged
- `reality_bridge_test.html` (blob `48a9a75`).

## World, appearance and the shell's prompt (2026-12-31)

### Added
- `src/features/world/world.js`: genre spectrums, world anchors, anchor lookup. Moved verbatim.
- `src/features/appearance/appearance.js`: colour and style lists, label bands, and `describeAppearance` (same wording as before).
- `src/features/derive.js`: derives the anchor and appearance text before save and before prompt generation.
- Shell: genre and variation pickers, eye colour, hair colour, hair style, skin and build sliders, a Generate prompt button and a prompt panel.
- Appearance selection action with range checks.

### Changed
- New drafts start with the appearance defaults that the old form used (skin 50, build 50, first option for the others).
- Save and prompt generation both validate the derived record.

### Verified
- Anchor and appearance text reproduce the single-file build for all 63 captured characters.
- A browser run with identical inputs in the old and new builds produces identical prompts (4,232 characters).

## Personality screen (2026-12-31)

### Added
- `src/features/personality/personality.js`: option lists moved verbatim, custom ancestry constant, subtype lookup, and `validatePersonality`.
- Shell: primary tone dropdown, secondary tone, motivation and flaw checkboxes, ancestry dropdown with custom text and subtype dropdown.
- Personality checks run on save, on prompt generation and on import.

### Changed
- Background (ancestry and subtype) can be set through the section update action.

## Progression screen (2026-12-31)

### Added
- `src/features/progression/form.js`: option lists moved verbatim (components, surfacing, capability presets, level list), `parseStats`, stat-block presets, recalculation, starting-EXP snapping and capability suggestions. Pure functions that return config patches.
- `progression/updated` action: merges a validated patch into the draft's progression config. Nested groups (HP, EXP and so on) merge field by field, so setting one value keeps its siblings. Unknown fields and non-text values are refused, and every problem is reported.
- Shell: a "System and progression" section with surfacing, tracked components, stat block, stats, HP, MP, stamina, EXP (rule, curve, custom curve), starting level, inventory, and class capabilities. Field IDs match the legacy form.
- `tests/features/progression-form.test.mjs` and `tests/core/progression-action.test.mjs`.
- `tests/e2e/progression.mjs`: 27 browser checks on the progression controls, including save and reload. `npm run test:e2e` runs it after the smoke test.

### Changed
- `schema.js`: the curve name list is now `EXP_CURVE_NAMES`, so it no longer shares a name with the curve definitions in `progression.js`.
- `base.css`: paired input layout (`.pair`) and a label style for the progression form.

### Not carried over
- Legacy `normalizeProgression` and its saved-record handling. No saved characters exist.
- The legacy picker widgets. Native selects and checkboxes replace them, with the same options and hints.

## Dashboard (2026-12-31)

### Added
- `src/features/dashboard/dashboard.js`: `buildDashboard(draft)` returns the card's title, subtitle and rows; `dashboardAppearance` and `ancestryText` are exported for tests. Row order and wording follow the legacy card.
- Shell: a summary card at the top of the page, rendered from store state on every change. Built with text nodes, so typed values never become markup.
- `src/styles/dashboard.css`: card styles on the new tokens. The card is pinned to the top only from 1024px wide; below that it scrolls with the page.
- `tests/features/dashboard.test.mjs` and `tests/e2e/dashboard.mjs` (8 browser checks; `npm run test:e2e` runs it).

### Decisions
- The card sorts traits alphabetically, as the legacy card did. The prompt keeps entry order.
- The card is pinned only on wide screens. On a phone a pinned card of this height would cover the form, and the browser checks clicked behind it.

### Known gap
- A custom ancestry left empty shows a dash on the card. The legacy card showed "Custom", because it read the picker state. The draft stores only the ancestry text, so the new card cannot tell the two apart.
