# UI/UX specification

## Visual direction

The interface uses a dark, atmospheric workspace with restrained lavender
accents, layered panels, and clear typographic hierarchy. Content should feel
creative and welcoming without obscuring navigation or task status.

## Application shell

- Provide persistent workspace navigation on larger screens.
- On narrow screens, hide the sidebar off-canvas and expose it through an
  accessible menu button; allow dismissal from the close button, backdrop, or
  selecting a destination.
- Keep the current workspace destination visible in the top bar and primary
  navigation.
- Keep the main content centered and readable, with responsive gutters.

## Page behavior

- Overview introduces the studio and links to characters, adventures, and
  sessions.
- Characters, adventures, and sessions have distinct headings and honest empty
  states until their workflows are implemented.
- Primary actions should lead to a meaningful destination and must not imply
  that data was created or saved when those capabilities do not exist.

## Accessibility and responsive behavior

- Use semantic landmarks and descriptive accessible names for icon-only
  controls.
- Keep keyboard focus visible.
- Indicate the active navigation destination semantically as well as visually.
- Respect reduced-motion preferences.
- Support layouts from narrow mobile viewports through wide desktop screens;
  avoid horizontal overflow and preserve readable text.
