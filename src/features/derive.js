// Derived fields: values computed from the user's choices, stored so the prompt reads plain data.
// Run before validation on save. Returns a new record; the input is not changed.

import { getWorldAnchor } from './world/world.js';
import { describeAppearance } from './appearance/appearance.js';

export const APPEARANCE_SELECTION_KEYS = ['skinShade', 'physique', 'eyeColorIndex', 'hairColorIndex', 'hairStyleIndex'];

export function deriveFields(record) {
  const { definition } = record;
  const sel = definition.appearance.selections || {};
  const missing = APPEARANCE_SELECTION_KEYS.filter(k => sel[k] === undefined || sel[k] === '' || sel[k] === null);
  const errors = missing.length ? [`Appearance is incomplete (missing ${missing.join(', ')}).`] : [];

  const anchor = getWorldAnchor(definition.world.genre, definition.world.genreVariation);
  const description = errors.length ? '' : describeAppearance(sel, definition.appearance.traits);

  return {
    errors,
    record: {
      ...record,
      definition: {
        ...definition,
        world: { ...definition.world, anchor },
        appearance: { ...definition.appearance, description },
      },
    },
  };
}
