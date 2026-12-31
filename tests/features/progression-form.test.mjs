import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyProgressionConfig } from '../../src/core/schema.js';
import {
  CLASS_CAPABILITIES, parseStats, suggestCapabilities, derivedResources,
  presetPatch, recalculatePatch, snappedStartExp, PROGRESSION_COMPONENT_OPTIONS, SURFACING_OPTIONS, LEVEL_OPTIONS,
} from '../../src/features/progression/form.js';

const base = () => emptyProgressionConfig();

test('option lists match the legacy build', () => {
  assert.equal(Object.keys(CLASS_CAPABILITIES).length, 25);
  assert.equal(PROGRESSION_COMPONENT_OPTIONS.length, 8);
  assert.deepEqual(SURFACING_OPTIONS.map(o => o.value), ['None', 'Contextual', 'Explicit', 'Custom']);
  assert.equal(LEVEL_OPTIONS.length, 20);
  assert.equal(LEVEL_OPTIONS[0], '1');
  assert.equal(LEVEL_OPTIONS[19], '20');
});

test('parseStats reads Name value pairs, lowercased, with negatives and extra text', () => {
  assert.deepEqual(parseStats('STR 15 (+2), DEX 14 (+2), CHA 8 (-1)'), { str: 15, dex: 14, cha: 8 });
  assert.deepEqual(parseStats('Charm -2'), { charm: -2 });
  assert.deepEqual(parseStats(''), {});
});

test('capability suggestions match occupations without regard to case', () => {
  assert.equal(suggestCapabilities('thief'), CLASS_CAPABILITIES.Thief);
  assert.equal(suggestCapabilities('  WARRIOR '), CLASS_CAPABILITIES.Warrior);
  assert.equal(suggestCapabilities('Astronaut'), null);
  assert.equal(suggestCapabilities(''), null);
});

test('Basic RPG preset derives resources from the default stats', () => {
  const patch = presetPatch(base(), 'Basic RPG');
  assert.equal(patch.statBlock, 'Basic RPG');
  assert.equal(patch.stats, 'Strength 5, Agility 5, Endurance 5, Wits 5, Charm 5 (scale 1 to 10)');
  assert.deepEqual(patch.hp, { max: '20', gain: '5' });
  assert.deepEqual(patch.stamina, { max: '10', gain: '2' });
  assert.deepEqual(patch.mp, { max: '10', gain: '2' });
  assert.deepEqual(patch.components, ['Stats', 'HP', 'Stamina', 'MP', 'EXP', 'Level']);
  assert.equal(patch.exp.curve, 'Steady');
  assert.equal(patch.exp.rule, 'completing scenes and overcoming obstacles');
  assert.equal(patch.exp.start, '0');
});

test('D&D 5E preset snaps starting EXP to the starting level and uses CON for HP', () => {
  const config = base();
  config.level.start = '5';
  const patch = presetPatch(config, 'D&D 5E');
  assert.equal(patch.exp.curve, 'D&D 5E');
  assert.equal(patch.exp.start, '6500');
  assert.deepEqual(patch.hp, { max: '11', gain: '6' });
  assert.equal('mp' in patch, false, 'a block that derives no MP leaves MP alone');
  assert.equal('stamina' in patch, false);
});

test('Apocalyptic preset derives HP and stamina from Grit, with no MP', () => {
  const patch = presetPatch(base(), 'Apocalyptic / Sci-Fi');
  assert.deepEqual(patch.hp, { max: '16', gain: '2' });
  assert.deepEqual(patch.stamina, { max: '9', gain: '1' });
  assert.equal('mp' in patch, false);
});

test('presets keep components already ticked and keep a typed EXP rule', () => {
  const config = base();
  config.components = ['Inventory'];
  config.exp.rule = 'my own rule';
  const patch = presetPatch(config, 'Basic RPG');
  assert.deepEqual(patch.components.slice(0, 2), ['Inventory', 'Stats']);
  assert.equal(patch.exp.rule, 'my own rule');
});

test('an unknown or blank preset only sets the name', () => {
  assert.deepEqual(presetPatch(base(), ''), { statBlock: '' });
  assert.deepEqual(presetPatch(base(), 'Nope'), { statBlock: '' });
});

test('Recalculate uses the stats text as it stands', () => {
  const config = base();
  config.statBlock = 'Basic RPG';
  config.stats = 'Endurance 14, Wits 3';
  assert.deepEqual(recalculatePatch(config), {
    hp: { max: '38', gain: '5' },
    stamina: { max: '28', gain: '2' },
    mp: { max: '6', gain: '2' },
  });
});

test('Recalculate does nothing without a stat block', () => {
  assert.equal(recalculatePatch(base()), null);
});

test('derivedResources only includes the keys a block derives', () => {
  assert.deepEqual(derivedResources('D&D 5E', 'CON 13'), { hp: { max: '11', gain: '6' } });
  assert.equal(derivedResources('Missing', ''), null);
});

test('starting EXP follows the level for each curve, including a custom one', () => {
  assert.equal(snappedStartExp({ curve: 'Steady', custom: '' }, '4'), '3000');
  assert.equal(snappedStartExp({ curve: 'Doubling', custom: '' }, '3'), '1500');
  assert.equal(snappedStartExp({ curve: 'Custom', custom: '300, 900, 2700' }, '1'), '0');
  assert.equal(snappedStartExp({ curve: 'Custom', custom: '300, 900, 2700' }, '3'), '900');
  assert.equal(snappedStartExp({ curve: 'Custom', custom: '300, 900, 2700' }, '9'), '2700');
  assert.equal(snappedStartExp({ curve: 'Custom', custom: '' }, '2'), '1000', 'an empty custom curve falls back to Steady');
});
