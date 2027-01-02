# Silverline Worlds — Implementation Sequence Against Existing Code

This sequence assumes the current React/TypeScript/Vite shell remains active.

## Stage 0 — Establish a safe baseline

1. Confirm current branch and working tree.
2. Run `npm install` only if needed, then `npm run build`.
3. Record the current visual and functional baseline.
4. Preserve the current dependency versions and deployment settings.
5. Add this integration documentation to `docs/`.

**Acceptance:** Existing app still builds and renders unchanged.

## Stage 1 — Extend the existing shell

Modify:

- `src/App.tsx`
- `src/components/layout/AppShell.tsx`
- `src/components/layout/Sidebar.tsx`
- `src/components/navigation/PrimaryNavigation.tsx`
- `src/styles/tokens.css`
- `src/styles/app.css`

Work:

- Rename visible product branding to Silverline Worlds.
- Retain the responsive sidebar and mobile scrim behavior.
- Evolve navigation destinations toward Dashboard, Character Studio, World Studio, Adventure Studio, RP Space, Content Library and Community.
- Keep future destinations as honest disabled/coming-soon or informational states until implemented.
- Add shared workspace framing without implying account, sync or save functionality that does not exist.

**Acceptance:** Existing page switching still works; desktop and mobile navigation remain usable.

## Stage 2 — Establish Core contracts

Add:

- `src/core/contracts/`
- `src/core/projects/`
- `src/core/permissions/`

Define stable project/content IDs, project references, guest/registered capability boundaries and shared contracts. Keep React components out of domain types where practical.

**Acceptance:** A minimal typed project model can be created and used without embedding project rules in page components.

## Stage 3 — Add local persistence and portable files

Add:

- `src/services/storage/`
- `src/services/files/`
- `src/core/packages/`
- `src/core/validation/`

Start with a local IndexedDB adapter for guest projects. Define versioned package metadata and validation before implementing broad import/export UI. Include explicit import preview and conflict handling in the design.

**Acceptance:** A minimal project can be saved locally, exported, validated and re-imported without silent overwrite.

## Stage 4 — Build Character Studio as the first complete vertical slice

Add:

- `src/modules/character-studio/`
- Character domain schemas, forms, validation and page components.
- Character package import/export integration.

Adapt `src/pages/CharactersPage.tsx` to host or route into the module. Avoid moving the file until the module boundary is stable.

**Acceptance:** A guest can create, edit, save locally, export and re-import a character.

## Stage 5 — Introduce the shared agent framework

Add:

- `src/core/agents/`
- `src/services/ai/`

Implement a provider-neutral agent interface and a narrowly scoped Character Studio assistant first. Require approval before generated content changes project data.

**Acceptance:** The agent can listen, suggest and produce structured draft content without silently modifying the character.

## Stage 6 — Separate World and Adventure Studios

Add:

- `src/modules/world-studio/`
- `src/modules/adventure-studio/`

Split the current combined `AdventuresPage.tsx` responsibilities into distinct workspaces. Keep world data and adventure data independent but linkable by project/content IDs.

**Acceptance:** World and adventure content can be created independently and assembled through explicit references.

## Stage 7 — RP Space

Add:

- `src/modules/rp-space/`

Adapt `src/pages/SessionsPage.tsx`. Assemble play-ready context from selected characters, world and adventure packages. Keep editable source material separate from runtime snapshots and preserve player agency.

**Acceptance:** A complete imported adventure can be opened as a playable session without losing its source package.

## Stage 8 — Ecosystem services

Only when the foundational Studios and packages work:

- Content Library.
- Marketplace editions, creator licensing, attribution and entitlements.
- Marketplace review agent and human escalation.
- Community groups, collaboration and contribution history.
- Account-linked sync and publishing.

## Required completion routine

After each stage:

- run `npm run build`;
- test the affected navigation and workflows;
- check responsive behavior;
- update `docs/ARCHITECTURE.md`;
- update `docs/IMPLEMENTATION_PLAN.md`;
- record decisions in `docs/DECISIONS.md`;
- update `README.md` only for capabilities that now exist.

Never mark a stage complete solely because its folders or placeholder screens exist.
