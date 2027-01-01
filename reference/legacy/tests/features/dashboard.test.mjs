import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDraft } from '../../src/core/schema.js';
import { buildDashboard, dashboardAppearance, ancestryText } from '../../src/features/dashboard/dashboard.js';

const sel = { skinShade: 50, physique: 50, eyeColorIndex: 0, hairColorIndex: 0, hairStyleIndex: 0 };

test('an empty draft shows placeholders, with no appearance text removed', () => {
  const m = buildDashboard(createDraft());
  assert.equal(m.title, 'Unnamed character');
  assert.equal(m.sub, 'No occupation yet');
  assert.equal(m.rows.find(r => r.k === 'Genre').v, '');
  assert.equal(m.rows.find(r => r.k === 'Surfacing').v, 'None');
  assert.equal(m.rows.find(r => r.k === 'Tracking').v, '');
  assert.ok(m.rows.find(r => r.k === 'Appearance').v.endsWith(' build.'));
});

test('a full draft shows each row in the legacy order', () => {
  const d = createDraft();
  d.definition.identity = { name: 'Bill', gender: 'Male', occupation: 'Thief' };
  d.definition.world = { genre: 'Fantasy', genreVariation: 'Dark Fantasy', name: '', lore: '', anchor: '' };
  d.definition.personality = { primaryTone: 'Comedic', secondaryTones: ['Gritty', 'Heroic'], motivation: ['Love'], flaw: ['Pride'] };
  d.definition.background = { text: '', ancestry: 'Elf', ancestrySubtype: 'Wood Elf' };
  d.definition.appearance = { description: '', traits: ['Scarred', 'Agile'], selections: sel };
  d.modules.progression.config = { ...d.modules.progression.config, components: ['Stats', 'HP'], surfacing: { mode: 'Explicit', customBehavior: '' } };
  const m = buildDashboard(d);
  assert.equal(m.title, 'Bill');
  assert.equal(m.sub, 'Male · Thief');
  assert.deepEqual(m.rows.map(r => r.k), ['Genre', 'Ancestry', 'Appearance', 'Tone', 'Motivation', 'Flaw', 'Surfacing', 'Tracking']);
  assert.equal(m.rows[0].v, 'Fantasy · Dark Fantasy');
  assert.equal(m.rows[1].v, 'Elf (Wood Elf)');
  assert.equal(m.rows[3].v, 'Comedic + Gritty, Heroic');
  assert.equal(m.rows[4].v, 'Love');
  assert.equal(m.rows[6].v, 'Explicit');
  assert.equal(m.rows[7].v, 'Stats, HP');
});

test('traits show alphabetically on the card, and the sentence drops them when there are none', () => {
  assert.ok(dashboardAppearance(sel, ['Scarred', 'Agile']).endsWith('build. Agile, Scarred.'));
  assert.ok(dashboardAppearance(sel, []).endsWith('build.'));
});

test('custom ancestry shows the text itself, and a known ancestry ignores a stale subtype', () => {
  assert.equal(ancestryText({ ancestry: 'Starborn', ancestrySubtype: '' }), 'Starborn');
  assert.equal(ancestryText({ ancestry: 'Human', ancestrySubtype: 'Stale' }), 'Human (Stale)');
  assert.equal(ancestryText({ ancestry: '', ancestrySubtype: '' }), '');
});
