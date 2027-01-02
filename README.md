# Silverline Worlds

A browser-based creative workspace for building characters, worlds, adventures,
and roleplay experiences.

The current release establishes the Silverline Worlds visual shell and
navigation. Character, world, adventure, and session workflows are not
implemented yet.

## Stack

- React
- TypeScript
- Vite
- CSS
- Lucide React icons

## Local development

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

Vite writes the production site to `dist/`.

## Cloudflare Pages

Connect the GitHub repository to Cloudflare Pages with:

- Framework preset: Vite
- Build command: `npm run build`
- Build output directory: `dist`
- Production branch: `main`

## Project principles

- The application is built with React and TypeScript using Vite.
- Character, adventure, and session data remain separate domain concepts.
- UI components do not own domain rules.
- Each implementation stage should leave the application buildable and usable.
- Historical implementation files are intentionally excluded from this repository.

## Project documentation

- [Product definition](docs/PRODUCT_DEFINITION.md)
- [Architecture](docs/ARCHITECTURE.md)
- [UI/UX specification](docs/UI_UX_SPEC.md)
- [Implementation plan](docs/IMPLEMENTATION_PLAN.md)
- [Decisions](docs/DECISIONS.md)

Historical files may be retained separately by the project owner; they are not
part of the active repository.

## Silverline Worlds integration

The Silverline Worlds shell is an additive evolution of this React application.
The existing pages, styles, and Vite/TypeScript configuration remain the
foundation; the integration plan describes how they can grow incrementally
without a scaffold replacement or speculative dependencies.

- [Integration guide](docs/INTEGRATION_GUIDE.md)
- [Repository map](docs/REPOSITORY_MAP.md)
- [Integration diagrams](docs/INTEGRATION_DIAGRAMS.md)
- [Implementation sequence](docs/IMPLEMENTATION_SEQUENCE.md)

These documents describe future direction, not implemented features. Follow the
staged acceptance criteria and keep the app buildable after each change.

The Silverline shell is additive: it evolves the existing React components and
pages, preserves current dependencies and deployment settings, and does not add
speculative routes, persistence, accounts, synchronization, or backend behavior.
See [the shell foundation](docs/SHELL_FOUNDATION.md) for its current scope and
accessibility behavior.
