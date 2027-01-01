# Decisions

This file records current product and architecture decisions. Revisit them when
new requirements provide better information.

## React rebuild is the active application

The application is being rebuilt with React, TypeScript, and Vite to support
new content and a better user experience. The prior implementation is archived
under `reference/legacy/` for reference only.

## Product concepts remain separate

Characters, adventures/worlds, and roleplay sessions are separate product
concepts. Their relationships will be designed intentionally as workflows are
implemented rather than inherited from the legacy schema.

## Stage 1 is a presentation foundation

The current app provides navigation and page shells only. Character data,
adventure data, session continuity, authentication, and persistence are not
implemented. The interface should not communicate that these capabilities
already exist.

## No router or persistence choice yet

The initial app uses local component state for navigation. URL routing and
persistence remain open decisions until the next workflows and their navigation
requirements are defined.
