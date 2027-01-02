# Silverline Worlds — Application Shell Foundation

## Purpose

This change establishes the shared application shell and navigation map for the four foundational pillars. It extends the existing React/TypeScript/Vite application and does not introduce a new router, state library, persistence layer, account system, or backend.

## Navigation model

- **Dashboard** — entry point and overview of the four pillars.
- **Character Studio** — character creation and management workspace.
- **World Studio** — setting, geography, culture, history, lore, and rules.
- **Adventure Studio** — scenarios, quests, encounters, and narrative assembly.
- **RP Space** — play and continuity across selected content.
- **Content Library** — planned platform area, clearly marked as not implemented.
- **Community** — planned platform area, clearly marked as not implemented.

The four pillars remain equally visible on the dashboard. Library and Community are ecosystem destinations, not substitutes for Character, World, Adventure, or Play.

## Current implementation boundary

The shell currently switches sections through React component state. It does not provide URL routing, persistence, account identity, synchronization, project data, or working Studio workflows. The interface must not imply those capabilities.

The "Personal workspace / Local preview" label is intentionally descriptive and does not claim that projects are saved. Future persistence should be introduced behind a service boundary rather than embedded in the shell.

## Responsive and accessibility behavior

- The existing desktop sidebar remains persistent.
- On narrow screens, the sidebar becomes a slide-in navigation drawer with a scrim.
- The drawer can be closed through its close control, the scrim, navigation selection, or Escape.
- Navigation controls use button semantics and expose the active section through `aria-current`.
- A skip link provides keyboard users a direct route to the main content.
- Essential navigation is not hover-dependent.

## Follow-up work

1. Add URL-aware navigation when route semantics and deep links are defined.
2. Add a shared project/workspace context after the core project contract exists.
3. Add guest-local persistence through a storage interface and IndexedDB adapter.
4. Build Character Studio as the first complete vertical slice.
5. Add the specialist agent framework only after the relevant domain contracts exist.
