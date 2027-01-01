import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exportPayload, parsePayload } from '../../src/services/transfer.js';
import { newSnapshot } from '../../src/core/schema.js';
import { completeDraft } from './fixtures.mjs';

let n = 0;
const snap = (name) => {
  const d = completeDraft();
  d.definition.identity.name = name;
  return newSnapshot(d, { idFactory: () => `id-${++n}` });
};

test('export then parse round-trips every character field', () => {
  const records = [snap('Bill'), snap('Vanya')];
  const text = JSON.stringify(exportPayload(records));
  const parsed = parsePayload(text);
  assert.equal(parsed.ok, true);
  assert.deepEqual(parsed.records.map(r => r.definition.identity.name), ['Bill', 'Vanya']);
  assert.deepEqual(parsed.records[0].snapshotId, records[0].snapshotId);
  assert.deepEqual(parsed.records[0].definition, records[0].definition);
});

test('one invalid record rejects the whole file and names the problem', () => {
  const bad = snap('Good');
  bad.definition.identity.occupation = '';
  const text = JSON.stringify({ app: 'reality-bridge', format: 1, schemaVersion: 1, characters: [snap('Fine'), bad] });
  const parsed = parsePayload(text);
  assert.equal(parsed.ok, false);
  assert.ok(parsed.errors.some(e => e.startsWith('Character 2: Occupation is required')));
  assert.equal(parsed.records, undefined);
});

test('non-JSON text, a foreign file and an empty list are each rejected clearly', () => {
  assert.deepEqual(parsePayload('{oops').errors, ['The file is not valid JSON.']);
  assert.deepEqual(parsePayload('{"x":1}').errors, ['The file is not a Reality Bridge export.']);
  assert.deepEqual(parsePayload(JSON.stringify({ app: 'reality-bridge', format: 1, characters: [] })).errors, ['The export contains no characters.']);
});

test('an unsupported export format is rejected', () => {
  const parsed = parsePayload(JSON.stringify({ app: 'reality-bridge', format: 7, characters: [snap('x')] }));
  assert.match(parsed.errors[0], /Unsupported export format 7/);
});

test('export and import preserve non-default progression configuration and unknown extensions', () => {
  const d = completeDraft();
  d.modules.progression.config = {
    ...d.modules.progression.config,
    components: ['HP', 'EXP', 'Level', 'Class Capabilities', 'Inventory'],
    statBlock: 'D&D 5E',
    hp: { max: '17', gain: '6' },
    exp: { start: '300', rule: 'completing scenes', curve: 'Custom', custom: '300, 900, 2700' },
    level: { start: '3' },
    classCapabilities: 'Enables lockpicking and stealth',
    inventory: { items: 'Dagger, 40 crowns', limit: '10 items' },
    surfacing: { mode: 'Custom', customBehavior: 'Only show growth on level-up' },
  };
  const original = newSnapshot(d, { idFactory: () => 'p-1' });
  original.extensions.root = { futureField: 'kept' };
  const parsed = parsePayload(JSON.stringify(exportPayload([original])));
  assert.equal(parsed.ok, true, JSON.stringify(parsed.errors));
  const back = parsed.records[0];
  assert.deepEqual(back.modules.progression.config, original.modules.progression.config);
  assert.equal(back.extensions.root.futureField, 'kept');
});
