# Decisions

This file records current product and architecture decisions. Revisit them when
new requirements provide better information.

## React rebuild is the active application

The application is being rebuilt with React, TypeScript, and Vite to support
new content and a better user experience. Historical implementation files are
not included in this repository.

## Product concepts remain separate

Characters, adventures/worlds, and roleplay sessions are separate product
concepts. Their relationships will be designed intentionally as workflows are
implemented rather than inherited from an earlier schema.

## Stage 1 is a presentation foundation

The current app provides the Silverline Worlds shell, navigation, and
informational page shells only. Character, world, adventure, and session
workflows, authentication, persistence, and synchronization are not
implemented. Content Library and Community remain planned platform areas. The
interface should not communicate that these capabilities already exist.

## No router or persistence choice yet

The initial app uses local component state for navigation. URL routing and
persistence remain open decisions until the next workflows and their navigation
requirements are defined.
