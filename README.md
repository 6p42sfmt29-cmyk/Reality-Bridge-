# Reality Bridge

A character tool for roleplay and character development. This branch contains the new build's foundation: a canonical character record, a state store, a versioned storage service, import/export, and a module registry. Feature screens (world, progression, prompt generation) are migrated in later stages.

## Running the app

The app uses native ES modules, so it must be served over HTTP. Opening `index.html` directly from disk will not load the modules in Chrome-family browsers.

```bash
python3 -m http.server 8765    # from the repository root
# then open http://127.0.0.1:8765/index.html
```

Hosting: a static host is enough (for example Cloudflare Pages with no build step and the repository root as the output directory).

## Tests

```bash
npm install
npm test            # unit and storage checks (Node built-in runner)
CHROME_PATH=/usr/bin/google-chrome npm run test:e2e   # browser checks; the server above must be running
```

## Repository layout

- `index.html`: the new build's page (minimal shell)
- `src/app.js`: composition root; wires the store, services and shell together
- `src/core/`: schema, state store, actions, registry (no DOM, no storage)
- `src/services/`: storage (IndexedDB) and transfer (import/export)
- `src/styles/`: design tokens and base layout
- `tests/`: unit, storage and browser checks; `tests/fixtures/baseline/` holds prompt output from the previous single-file build
- `reality_bridge_test.html`: the previous single-file build, unchanged, kept for reference until the migration is complete

See `docs/ARCHITECTURE.md`, `docs/DATA_SCHEMA.md`, `docs/CHANGELOG.md` and `docs/DEV_LOG.md`.
