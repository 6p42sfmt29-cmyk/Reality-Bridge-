// Shared test fixture: a complete, valid draft built through the public schema functions.
import { createDraft } from '../../src/core/schema.js';

export function completeDraft() {
  const d = createDraft();
  d.definition.identity = { name: 'Bill', gender: 'Male', occupation: 'Thief' };
  d.definition.world.genre = 'Fantasy';
  d.definition.personality.primaryTone = 'Comedic';
  d.definition.appearance.traits = ['Scarred'];
  return d;
}
