# Existing Repository Map and Target Integration Layout

This document maps the currently inspected repository files to their future Silverline responsibilities.

## Current repository snapshot

```text
Reality-Bridge-/
├── README.md
├── package.json
├── package-lock.json
├── index.html
├── vite.config.ts
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── .gitignore
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DECISIONS.md
│   ├── IMPLEMENTATION_PLAN.md
│   ├── PRODUCT_DEFINITION.md
│   ├── UI_UX_SPEC.md
│   ├── SHELL_FOUNDATION.md
│   ├── INTEGRATION_GUIDE.md
│   ├── REPOSITORY_MAP.md
│   ├── INTEGRATION_DIAGRAMS.md
│   └── IMPLEMENTATION_SEQUENCE.md
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── components/
    │   ├── layout/
    │   │   ├── AppShell.tsx
    │   │   └── Sidebar.tsx
    │   └── navigation/
    │       └── PrimaryNavigation.tsx
    ├── pages/
    │   ├── OverviewPage.tsx
    │   ├── CharactersPage.tsx
    │   ├── WorldPage.tsx
    │   ├── AdventuresPage.tsx
    │   ├── SessionsPage.tsx
    │   └── PlatformAreaPage.tsx
    └── styles/
        ├── tokens.css
        ├── global.css
        ├── app.css
        └── shell-foundation.css
```

## Target layout after incremental integration

```text
src/
├── App.tsx
├── main.tsx
├── components/                      # Existing shared shell; preserve
│   ├── layout/
│   └── navigation/
├── pages/                           # Existing route/page adapters during migration
├── styles/                          # Existing styles; extend and refactor gradually
├── core/                            # New shared platform logic
│   ├── contracts/
│   ├── projects/
│   ├── permissions/
│   ├── packages/
│   ├── validation/
│   └── agents/
├── services/                        # New infrastructure adapters
│   ├── storage/
│   ├── files/
│   ├── auth/
│   ├── sync/
│   └── ai/
├── modules/                         # New Studio domains
│   ├── character-studio/
│   ├── world-studio/
│   ├── adventure-studio/
│   └── rp-space/
├── shared/                          # Add only when shared abstractions emerge
│   ├── components/
│   ├── hooks/
│   ├── utilities/
│   └── types/
└── tests/                           # Follow existing/new test convention
```

## Existing file ownership

| Path | Current responsibility | Future responsibility |
|---|---|---|
| `src/main.tsx` | React bootstrap and stylesheet imports | Bootstrap plus app providers |
| `src/App.tsx` | Section state and page composition | Thin root composition / routing |
| `src/components/layout/AppShell.tsx` | Main frame, topbar, page header/footer | Silverline global shell |
| `src/components/layout/Sidebar.tsx` | Brand and sidebar structure | Silverline navigation and workspace/account entry |
| `src/components/navigation/PrimaryNavigation.tsx` | Four section destinations | Explore, Play, Create/Studios, Library and Community destinations as implemented |
| `src/pages/OverviewPage.tsx` | Overview | Dashboard |
| `src/pages/CharactersPage.tsx` | Character placeholder | Character Studio page adapter |
| `src/pages/WorldPage.tsx` | World Studio foundation placeholder | World Studio page adapter |
| `src/pages/AdventuresPage.tsx` | Adventure Studio foundation placeholder | Adventure Studio page adapter |
| `src/pages/SessionsPage.tsx` | Session placeholder | RP Space page adapter |
| `src/pages/PlatformAreaPage.tsx` | Planned-area placeholder | Content Library and Community entry states |
| `src/styles/tokens.css` | Fonts and CSS variables | Silverline visual tokens |
| `src/styles/global.css` | Global resets and focus style | Global accessible base styles |
| `src/styles/app.css` | Existing shell and page styling | Existing styles retained as base |
| `src/styles/shell-foundation.css` | New navigation, dashboard, and accessibility styles | Silverline shell refinements |

## Root configuration policy

Keep the current Vite/React/TypeScript configuration as the foundation:

- `package.json` and lockfile;
- `vite.config.ts`;
- `tsconfig*.json`;
- `index.html`.

Only change these files when a specific integration requirement calls for it. Review Cloudflare Pages settings independently; do not infer deployment configuration from a target source tree.
