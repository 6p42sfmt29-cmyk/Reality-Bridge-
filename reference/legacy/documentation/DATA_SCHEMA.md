# Data schema

Schema version 1. Defined in `src/core/schema.js`.

## Snapshot record

```js
{
  schemaVersion: 1,
  characterId: "uuid",          // stable across all versions of one character
  snapshotId: "uuid",           // one immutable saved version
  parentSnapshotId: null | "uuid",
  createdAt: "ISO-8601",        // first save of the character
  updatedAt: "ISO-8601",        // this snapshot
  definition: {
    identity:   { name, gender, occupation },
    background: { text, ancestry, ancestrySubtype },
    appearance: { description, traits: [], selections: {} },
    personality:{ primaryTone, secondaryTones: [], motivation: [], flaw: [] },
    world:      { genre, genreVariation, name, lore, anchor },
    narrative:  {}
  },
  modules: {
    progression: {
      enabled: false,
      config: {
        components: [],         // any of Stats, HP, MP, Stamina, EXP, Level, Class Capabilities, Inventory
        statBlock: "",
        stats: "",
        hp:      { max, gain },
        mp:      { max, gain },
        stamina: { max, gain },
        exp:     { start, rule, curve, custom },   // curve: Steady | Accelerating | Doubling | D&D 5E | Custom
        level:   { start },
        classCapabilities: "",
        inventory: { items, limit },
        surfacing: { mode, customBehavior }        // mode: None | Contextual | Explicit | Custom
      },
      state: {}
    }
  },
  runtime: { enabled: false, state: {} },
  extensions: {}                // any unrecognised key, kept under a path such as "definition.identity"
}
```

## Choice lists

- Primary tone, secondary tones, motivations, flaws and ancestry subtypes must come from their option lists (`src/features/personality/personality.js`).
- Ancestry may be free text when the user picks Custom. A subtype is only allowed for a known ancestry that has subtypes.
- Checked on save, on prompt generation and on import (import reports every problem and writes nothing).

## Derived fields

- `world.anchor` is `getWorldAnchor(genre, genreVariation)`.
- `appearance.description` is built from `appearance.selections` and `traits`.
- Both are computed when a snapshot is saved or a prompt is generated, and are stored so that the prompt reads plain data.
- A new draft starts with the selection defaults: skin 50, build 50, eye colour 0, hair colour 0, hair style 0.

## Creation rules (validated on save and import)

- `name`, `gender`, `occupation`, `genre`, `primaryTone` are required.
- At least one trait in `appearance.traits`.
- Components must be from the known list.
- `surfacing.mode` must be a known mode. Custom needs a `customBehavior`.
- `exp.curve` must be a known curve.
- `characterId` and `snapshotId` must be present (assigned on save).

## Unknown data

Keys the schema does not recognise are moved into `extensions` on normalization. They are kept on save, export and import, and are never dropped silently.

## Export file

```js
{ app: "reality-bridge", format: 1, schemaVersion: 1, exportedAt: "ISO-8601", characters: [ /* snapshot records */ ] }
```

Import accepts only this format. Any invalid record rejects the whole file, with every problem listed by character number.

## Decisions recorded

- `classCapabilities` replaces the old `classSkills` key. Skills are gained in play, not set at creation.
- Appearance slider positions are stored under `definition.appearance.selections`, since they are needed to restore the sliders.
- Surfacing settings live under progression configuration.
- Legacy records from `reality_bridge_test` are not migrated. There are no saved characters to preserve (confirmed by David, 2026-12-31).
