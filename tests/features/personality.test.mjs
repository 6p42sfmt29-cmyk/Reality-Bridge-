import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRIMARY_TONES, SECONDARY_MODIFIERS, MOTIVATIONS, FLAWS, ANCESTRIES, ancestrySubtypesFor, validatePersonality } from '../../src/features/personality/personality.js';
import { createDraft } from '../../src/core/schema.js';
import { createStore } from '../../src/core/state.js';
import { initialSessionState, sessionReducer, ACTION } from '../../src/core/actions.js';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'fixtures', 'baseline');
const captured = [
  ...JSON.parse(fs.readFileSync(path.join(dir, 'matrix.json'), 'utf8')).map(c => c.record),
  ...['defaults-thief', 'dnd-contextual', 'basic-custom-surfacing'].map(n => JSON.parse(fs.readFileSync(path.join(dir, `${n}.record.json`), 'utf8'))),
];

test('option lists have the same sizes as the single-file build', () => {
  assert.equal(PRIMARY_TONES.length, 13);
  assert.equal(SECONDARY_MODIFIERS.length, 12);
  assert.equal(MOTIVATIONS.length, 10);
  assert.equal(FLAWS.length, 10);
  assert.equal(ANCESTRIES.length, 11);
});

test('every captured character passes personality validation', () => {
  for (const r of captured) assert.deepEqual(validatePersonality(r), []);
});

test('unknown tone, modifier, motivation and flaw are reported', () => {
  const r = createDraft();
  r.definition.personality = { primaryTone: 'Sleepy', secondaryTones: ['Gritty', 'Bogus'], motivation: ['Nope'], flaw: ['Pride'] };
  const errors = validatePersonality(r);
  assert.ok(errors.includes('Primary tone is not a known option.'));
  assert.ok(errors.includes('Secondary tones contain an unknown option.'));
  assert.ok(errors.includes('Motivation contains an unknown option.'));
  assert.ok(!errors.some(e => /Flaw/.test(e)));
});

test('subtypes belong only to their ancestry; custom ancestry has none', () => {
  assert.deepEqual(ancestrySubtypesFor('Elf'), ['High Elf', 'Wood Elf', 'Dark Elf']);
  assert.deepEqual(ancestrySubtypesFor('Human'), []);
  assert.deepEqual(ancestrySubtypesFor('Custom'), []);
  const r = createDraft();
  r.definition.background = { text: '', ancestry: 'Dwarf', ancestrySubtype: 'High Elf' };
  assert.match(validatePersonality(r)[0], /subtype does not belong/);
});

test('free-text ancestry is accepted without a subtype', () => {
  const r = createDraft();
  r.definition.background = { text: '', ancestry: 'Moth-kin', ancestrySubtype: '' };
  assert.deepEqual(validatePersonality(r), []);
});

test('background and personality lists update through the section action', () => {
  const store = createStore(initialSessionState(), sessionReducer);
  store.dispatch({ type: ACTION.SECTION_UPDATED, payload: { section: 'background', fields: { ancestry: 'Elf', ancestrySubtype: 'Wood Elf' } } });
  store.dispatch({ type: ACTION.SECTION_UPDATED, payload: { section: 'personality', fields: { secondaryTones: ['Gritty', 'Heroic'], motivation: ['Love'] } } });
  const d = store.getState().draft.definition;
  assert.equal(d.background.ancestry, 'Elf');
  assert.equal(d.background.ancestrySubtype, 'Wood Elf');
  assert.deepEqual(d.personality.secondaryTones, ['Gritty', 'Heroic']);
  assert.deepEqual(d.personality.motivation, ['Love']);
});
