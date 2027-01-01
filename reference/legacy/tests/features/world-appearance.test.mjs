// Anchor and appearance text must reproduce the single-file build for all 63 captured characters.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getWorldAnchor, GENRE_SPECTRUMS } from '../../src/features/world/world.js';
import { describeAppearance, EYE_COLORS, HAIR_COLORS, HAIR_STYLES } from '../../src/features/appearance/appearance.js';
import { deriveFields } from '../../src/features/derive.js';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'fixtures', 'baseline');
const records = [
  ...JSON.parse(fs.readFileSync(path.join(dir, 'matrix.json'), 'utf8')).map(c => ({ label: c.label, record: c.record })),
  ...['defaults-thief', 'dnd-contextual', 'basic-custom-surfacing'].map(n => ({ label: n, record: JSON.parse(fs.readFileSync(path.join(dir, `${n}.record.json`), 'utf8')) })),
];

// The stored snapshot does not hold eye and hair indices; recover them from the saved sentence.
function recoverSelections(record) {
  const desc = record.definition.appearance.description;
  const eyeColorIndex = EYE_COLORS.findIndex(c => desc.includes(` ${c} eyes`));
  let hair = null;
  HAIR_STYLES.forEach((s, si) => HAIR_COLORS.forEach((c, ci) => { if (desc.startsWith(`${s} ${c} hair`)) hair = { hairStyleIndex: si, hairColorIndex: ci }; }));
  return { ...record.definition.appearance.selections, eyeColorIndex, ...hair };
}

test('fixture set has 63 characters', () => {
  assert.equal(records.length, 63);
});

for (const { label, record } of records) {
  test(`appearance sentence reproduces the baseline: ${label}`, () => {
    const sel = recoverSelections(record);
    assert.ok(sel.eyeColorIndex >= 0 && sel.hairStyleIndex !== undefined, 'indices recovered');
    assert.equal(describeAppearance(sel, record.definition.appearance.traits), record.definition.appearance.description);
  });

  test(`world anchor reproduces the baseline: ${label}`, () => {
    const w = record.definition.world;
    assert.equal(getWorldAnchor(w.genre, w.genreVariation), w.anchor);
  });

  test(`derived fields for ${label} match the stored snapshot`, () => {
    const stripped = structuredClone(record);
    stripped.definition.appearance.description = '';
    stripped.definition.world.anchor = '';
    stripped.definition.appearance.selections = recoverSelections(record);
    const { record: derived, errors } = deriveFields(stripped);
    assert.deepEqual(errors, []);
    assert.equal(derived.definition.appearance.description, record.definition.appearance.description);
    assert.equal(derived.definition.world.anchor, record.definition.world.anchor);
  });
}

test('every genre variation in the captured set exists in the genre spectrums', () => {
  for (const { record } of records) {
    const w = record.definition.world;
    assert.ok(GENRE_SPECTRUMS[w.genre]?.includes(w.genreVariation), `${w.genre} / ${w.genreVariation}`);
  }
});

test('an unknown genre falls back to the default anchor instead of failing', () => {
  assert.equal(getWorldAnchor('Unknown', 'x'), getWorldAnchor('Contemporary', 'Grounded Realism'));
});

test('derive reports incomplete appearance and leaves the description empty', () => {
  const { record } = records[0];
  const stripped = structuredClone(record);
  stripped.definition.appearance.selections = { skinShade: 50 };
  const { errors, record: out } = deriveFields(stripped);
  assert.match(errors[0], /missing physique, eyeColorIndex, hairColorIndex, hairStyleIndex/);
  assert.equal(out.definition.appearance.description, '');
});
