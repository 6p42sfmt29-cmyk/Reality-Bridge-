# Architecture

## Technology

Silverline Worlds is a client-rendered React and TypeScript application built
with Vite. `vite.config.ts` enables the React plugin and writes the production
bundle to `dist/`. TypeScript uses strict checking for application source.

## Active application structure

```text
src/
├── main.tsx
├── App.tsx
├── styles/
│   ├── tokens.css
│   ├── global.css
│   ├── app.css
│   └── shell-foundation.css
├── components/
│   ├── layout/
│   │   ├── AppShell.tsx
│   │   └── Sidebar.tsx
│   └── navigation/
│       └── PrimaryNavigation.tsx
└── pages/
    ├── OverviewPage.tsx
    ├── CharactersPage.tsx
    ├── WorldPage.tsx
    ├── AdventuresPage.tsx
    ├── SessionsPage.tsx
    └── PlatformAreaPage.tsx
```

- `main.tsx` mounts `App` in React strict mode and imports the existing global
  styles plus the additive shell stylesheet.
- `App.tsx` owns the selected section and composes the shell with its page.
- `components/layout/` implements the shared workspace frame and responsive
  sidebar.
- `components/navigation/` defines typed destinations and their presentation.
- `pages/` contains the Dashboard, four foundational workspace placeholders,
  and a shared planned-state page for Content Library and Community.
- `styles/tokens.css` defines fonts and design tokens; `global.css` defines
  browser-wide defaults; `app.css` retains the existing application styling;
  `shell-foundation.css` layers the new navigation, dashboard, and accessibility
  refinements.

## Current runtime behavior

The selected section and mobile drawer visibility are held in React component
state. Selecting a destination changes the visible page without changing the
URL. The drawer can be closed with Escape, its close control, the backdrop, or
by selecting a destination; a skip link moves keyboard users to the main
content.

The current application has no router, persistence, authentication, account,
sync, or domain-data workflows. Content Library and Community are informational
planned areas. Workspace labels describe a local preview and do not claim that
projects are saved.

## Boundaries and future growth

Keep shared layout and navigation concerns in components, page-specific
presentation in `pages/`, and domain behavior out of presentation components as
workflows are added. Introduce domain models, services, routing, or persistence
when product requirements define their behavior; they are not part of the
current foundation.

## Commands

- `npm run dev` starts the Vite development server.
- `npm run build` runs the TypeScript project build and produces the production
  bundle in `dist/`.
- `npm run preview` serves the production build locally.
