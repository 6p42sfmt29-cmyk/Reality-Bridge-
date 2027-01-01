# Reality Bridge

A browser-based character creation and persistent roleplay environment.

## Stage 1: Application foundation

This stage establishes the visual shell and navigation only. Character data, visual composition, progression, adventure configuration, and persistent sessions will be added in later stages.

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

## Stage 1 acceptance checklist

- [ ] `npm install` completes successfully.
- [ ] `npm run build` completes without TypeScript errors.
- [ ] Overview, Characters, Adventures, and RP Sessions navigation works.
- [ ] Mobile navigation opens and closes.
- [ ] Layout works at desktop and mobile widths.
- [ ] Empty states clearly communicate that later-stage functionality is not implemented yet.

## Project principles

- The application is built with React and TypeScript using Vite.
- Character, adventure, and session data remain separate domain concepts.
- UI components do not own domain rules.
- Each implementation stage should leave the application buildable and usable.
- The previous implementation and its tests are archived in `reference/legacy/` for inspiration only; they are not part of the active application or build.
