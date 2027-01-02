# Silverline Worlds — Existing Code Integration Guide

**Purpose:** Extend the existing React/TypeScript/Vite application into Silverline Worlds without replacing its working shell or disrupting the current repository foundation.

## 1. Current codebase: what already exists

The current application has:

- `src/main.tsx`: React root mount and global stylesheet imports.
- `src/App.tsx`: current section state, page selection and shell composition.
- `src/components/layout/AppShell.tsx`: shared application frame, top bar, welcome header and footer.
- `src/components/layout/Sidebar.tsx`: brand area, workspace identity, navigation placement and sidebar footer.
- `src/components/navigation/PrimaryNavigation.tsx`: typed section IDs and primary navigation items.
- `src/pages/OverviewPage.tsx`: current overview/dashboard page.
- `src/pages/CharactersPage.tsx`: current character workspace placeholder.
- `src/pages/WorldPage.tsx`: current World Studio foundation placeholder.
- `src/pages/AdventuresPage.tsx`: current Adventure Studio foundation placeholder.
- `src/pages/SessionsPage.tsx`: current RP sessions placeholder.
- `src/pages/PlatformAreaPage.tsx`: shared planned-state page for Content Library and Community.
- `src/styles/tokens.css`: global design tokens and font setup.
- `src/styles/global.css`: browser-wide defaults and focus styling.
- `src/styles/app.css`: existing shell and page styling.
- `src/styles/shell-foundation.css`: additive navigation, dashboard, and accessibility styling.

These are active foundations. Preserve them and evolve their responsibilities.

## 2. Existing-file integration map

| Existing file | Action | Silverline role |
|---|---|---|
| `src/main.tsx` | Retain; modify only to add providers when they exist | App bootstrap and global styles |
| `src/App.tsx` | Extend, then simplify as routing/workspaces grow | Root composition and route boundary |
| `src/components/layout/AppShell.tsx` | Extend | Persistent Silverline shell and workspace frame |
| `src/components/layout/Sidebar.tsx` | Extend | Brand, global navigation and account/workspace entry points |
| `src/components/navigation/PrimaryNavigation.tsx` | Extend | Typed top-level destinations |
| `src/pages/OverviewPage.tsx` | Evolve into dashboard | Explore/create/play entry points and project overview |
| `src/pages/CharactersPage.tsx` | Evolve into Character Studio entry/workspace | Character creation and management |
| `src/pages/AdventuresPage.tsx` | Split responsibilities gradually | World Studio and Adventure Studio entry/workspaces |
| `src/pages/SessionsPage.tsx` | Evolve into RP Space | Session setup, play and continuity |
| `src/styles/tokens.css` | Retain and extend | Silverline brand tokens and design system |
| `src/styles/global.css` | Retain and extend carefully | Global accessibility and browser defaults |
| `src/styles/app.css` | Retain; split only when justified | Existing shell styling; later module styles can be isolated |

Do not immediately move all current pages into new module folders. First establish working boundaries and tests; move a page only when the new module has a clear implementation and the move reduces complexity.

## 3. New folders to add incrementally

The following is the **target integration tree**, not a demand to create all directories in one commit.

```text
src/
├── App.tsx                         # Existing root; keep as composition boundary
├── main.tsx                        # Existing bootstrap; keep
├── components/                     # Existing shared UI foundation
│   ├── layout/                     # Existing AppShell and Sidebar
│   └── navigation/                 # Existing PrimaryNavigation
├── pages/                          # Existing page entry points during transition
├── styles/                         # Existing styles; extend and refactor gradually
├── core/                           # NEW: shared domain/application contracts
│   ├── contracts/
│   ├── projects/
│   ├── permissions/
│   ├── packages/
│   ├── validation/
│   └── agents/
├── services/                       # NEW: adapters behind stable interfaces
│   ├── storage/
│   ├── files/
│   ├── auth/
│   ├── sync/
│   └── ai/
├── modules/                        # NEW: isolated Studio capabilities
│   ├── character-studio/
│   ├── world-studio/
│   ├── adventure-studio/
│   └── rp-space/
├── shared/                         # NEW only as reusable primitives emerge
│   ├── components/
│   ├── hooks/
│   ├── utilities/
│   └── types/
└── tests/                           # NEW if no test convention already exists
    ├── unit/
    └── integration/
```

Later ecosystem areas can be added when scheduled:

```text
src/modules/
├── content-library/
├── marketplace/
│   ├── review/
│   ├── taxonomy/
│   └── entitlements/
└── community/
    ├── groups/
    ├── collaboration/
    └── attribution/
```

## 4. How existing pages evolve

### Overview → Silverline Dashboard

Keep `OverviewPage.tsx` as the first dashboard implementation. Expand it to present the main user paths: Explore, Play, Create and Community. Do not make account registration a prerequisite for guest creation or play.

### Characters → Character Studio

Keep `CharactersPage.tsx` as the initial route/page while the first Studio is implemented. Add the character domain model and service boundaries under `modules/character-studio/`. The page should consume module capabilities rather than owning data rules.

### Adventures → World Studio and Adventure Studio

The existing page is a temporary combined entry point. Separate the two disciplines at the navigation and workspace level when the shell is ready:

- World Studio owns world, location, lore and setting content.
- Adventure Studio owns scenarios, quests, encounters and adventure assembly.

Do not force both domains into one data model.

### Sessions → RP Space

Keep `SessionsPage.tsx` as the transition page. RP Space will eventually assemble selected character, world and adventure data into a play session, while preserving player agency and session continuity.

## 5. Integration boundaries

- `App.tsx` should compose navigation and active workspace; it should not become the home of domain logic.
- `AppShell.tsx`, `Sidebar.tsx` and `PrimaryNavigation.tsx` remain shared shell components.
- Studio modules own their domain-specific workflows.
- Core owns shared IDs, contracts, project references, permissions, package formats and validation interfaces.
- Services implement storage, file, account, sync and AI provider adapters.
- Shared components contain reusable presentation, not Studio business rules.
- Imported packages are untrusted data. Validate them; never execute arbitrary downloaded scripts.

## 6. Guest and registered access integration

Build access boundaries into Core and services rather than scattering `if guest` checks across pages.

Guest:

- can create, edit, test and play;
- can import and export portable packages;
- uses browser-local persistence initially;
- can collaborate through manual package handoffs;
- can choose pseudonymous or anonymous attribution where allowed.

Free registered account:

- adds account-linked persistence and sync;
- unlocks full library, online groups/community and publishing;
- does not change membership into a paid tier.

The UI should present registration as an optional way to unlock platform services, not as a gate to basic creativity.

## 7. Agent integration

Do not wire a different model API directly into every page. Add a shared agent contract under `core/agents/` and a provider-neutral gateway under `services/ai/`.

Each Studio later supplies its own:

- role and scope;
- permitted project context;
- tools/capabilities;
- output schema;
- validation rules;
- approval requirements.

Agents suggest and assist. Creator changes require explicit approval; publishing is never automatic.

## 8. Non-destructive rules

- Do not replace `src/App.tsx` with a new scaffold.
- Do not remove existing CSS or design tokens during the shell expansion.
- Do not change React, TypeScript, Vite or Lucide versions merely to fit the architecture.
- Do not add routing, state-management or backend dependencies until the implementation requires them.
- Do not create empty folders for every future service in advance.
- Preserve Cloudflare build assumptions unless a separately reviewed deployment change is required.
