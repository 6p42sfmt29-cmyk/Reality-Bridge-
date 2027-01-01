# Architecture

## Technology

Reality Bridge is a client-rendered React and TypeScript application built with
Vite. `vite.config.ts` enables the React plugin and writes the production bundle
to `dist/`. TypeScript uses strict checking for application source.

## Active application structure

```text
src/
├── main.tsx
├── App.tsx
├── styles/
│   ├── tokens.css
│   ├── global.css
│   └── app.css
├── components/
│   ├── layout/
│   │   ├── AppShell.tsx
│   │   └── Sidebar.tsx
│   └── navigation/
│       └── PrimaryNavigation.tsx
└── pages/
    ├── OverviewPage.tsx
    ├── CharactersPage.tsx
    ├── AdventuresPage.tsx
    └── SessionsPage.tsx
```

- `main.tsx` imports the style layers and mounts `App` in React strict mode.
- `App.tsx` owns the selected workspace section and composes the shell with the
  corresponding page.
- `components/layout/` implements the shared workspace frame and responsive
  sidebar.
- `components/navigation/` defines section identifiers and navigation
  presentation.
- `pages/` contains the overview and the current placeholder views for
  characters, adventures, and sessions.
- `styles/tokens.css` defines fonts, colors, and design tokens;
  `styles/global.css` defines browser-wide defaults; `styles/app.css` styles
  the application shell and page content.

## Current runtime behavior

The selected section and mobile-sidebar visibility are held in React component
state. Navigation updates the active page without changing the URL. The current
application has no router, persistence, authentication, account, settings, or
domain data workflows. Workspace and account-related visual elements must not
imply these capabilities until they are implemented.

## Boundaries and future growth

Keep shared layout and navigation concerns in components, page-specific
presentation in `pages/`, and domain behavior out of presentation components as
workflows are added. Introduce domain models, services, routing, or persistence
when product requirements define their behavior; they are not part of the
current foundation.

Historical application files are intentionally excluded from the repository.
The React application is the only active source of truth.

## Commands

- `npm run dev` starts the Vite development server.
- `npm run build` runs the TypeScript project build and produces the production
  bundle in `dist/`.
- `npm run preview` serves the production build locally.
