import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDraft, normalizeRecord, validateRecord, newSnapshot, SCHEMA_VERSION } from '../../src/core/schema.js';
import { completeDraft } from './fixtures.mjs';

test('a new draft has the canonical shape and defaults', () => {
  const d = createDraft();
  assert.equal(d.schemaVersion, SCHEMA_VERSION);
  assert.equal(d.definition.identity.name, '');
  assert.equal(d.modules.progression.config.surfacing.mode, 'None');
  assert.equal(d.modules.progression.config.level.start, '1');
  assert.deepEqual(d.extensions, {});
});

test('normalizeRecord fills missing sections without losing given values', () => {
  const r = normalizeRecord({ definition: { identity: { name: 'Ada' } } });
  assert.equal(r.definition.identity.name, 'Ada');
  assert.equal(r.definition.identity.occupation, '');
  assert.equal(r.modules.progression.config.exp.curve, 'Steady');
});

test('unknown keys are kept under extensions, never dropped', () => {
  const r = normalizeRecord({
    futureField: 42,
    definition: { identity: { name: 'Ada', hairColour: 'red' }, mood: 'calm' },
    modules: { progression: { config: { futureRule: true } } },
  });
  assert.equal(r.extensions.root.futureField, 42);
  assert.equal(r.extensions['definition.identity'].hairColour, 'red');
  assert.equal(r.extensions.definition.mood, 'calm');
  assert.equal(r.extensions['modules.progression.config'].futureRule, true);
});

test('a complete draft validates with no errors', () => {
  const draft = newSnapshot(completeDraft(), { now: '2026-12-31T00:00:00.000Z', idFactory: () => 'id-1' });
  assert.deepEqual(validateRecord(draft), []);
});

test('validation lists every missing creation rule', () => {
  const errors = validateRecord({ ...createDraft(), characterId: 'c', snapshotId: 's' });
  assert.ok(errors.includes('Character name is required.'));
  assert.ok(errors.includes('Genre is required.'));
  assert.ok(errors.includes('Primary tone is required.'));
  assert.ok(errors.some(e => e.startsWith('At least one distinguishing trait')));
});

test('custom surfacing requires a behaviour description', () => {
  const d = completeDraft();
  d.modules.progression.config.surfacing = { mode: 'Custom', customBehavior: '  ' };
  d.characterId = 'c'; d.snapshotId = 's';
  assert.ok(validateRecord(d).includes('Custom surfacing needs a behaviour description.'));
});

test('an unknown progression component is rejected', () => {
  const d = completeDraft();
  d.characterId = 'c'; d.snapshotId = 's';
  d.modules.progression.config.components = ['Mana Bar'];
  assert.ok(validateRecord(d).some(e => e.startsWith('Progression components')));
});

test('newSnapshot keeps characterId, issues a new snapshotId and records the parent', () => {
  let n = 0;
  const idFactory = () => `id-${++n}`;
  const first = newSnapshot(completeDraft(), { now: 't1', idFactory });
  const second = newSnapshot(first, { now: 't2', idFactory });
  assert.equal(second.characterId, first.characterId);
  assert.notEqual(second.snapshotId, first.snapshotId);
  assert.equal(second.parentSnapshotId, first.snapshotId);
  assert.equal(second.createdAt, 't1');
  assert.equal(second.updatedAt, 't2');
  assert.equal(first.parentSnapshotId, null);
});
