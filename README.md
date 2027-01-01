# Reality Bridge

A browser-based character creation and persistent roleplay environment.

The current release establishes the visual shell and navigation. Character,
adventure, and session workflows are planned but not implemented yet.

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
- The previous implementation and its tests are archived in `reference/legacy/` for inspiration only; they are not part of the active application or build.

## Project documentation

- [Product definition](docs/PRODUCT_DEFINITION.md)
- [Architecture](docs/ARCHITECTURE.md)
- [UI/UX specification](docs/UI_UX_SPEC.md)
- [Implementation plan](docs/IMPLEMENTATION_PLAN.md)
- [Decisions](docs/DECISIONS.md)

Historical implementation notes, schema, source, and tests are kept under
`reference/legacy/`.
