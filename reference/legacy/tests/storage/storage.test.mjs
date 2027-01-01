// Storage service checks against an in-memory IndexedDB (fake-indexeddb). Run with `npm test`.
import 'fake-indexeddb/auto';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStorage } from '../../src/services/storage.js';
import { newSnapshot, createDraft } from '../../src/core/schema.js';
import { exportPayload, parsePayload } from '../../src/services/transfer.js';

const complete = () => {
  const d = createDraft();
  d.definition.identity = { name: 'Bill', gender: 'Male', occupation: 'Thief' };
  d.definition.world.genre = 'Fantasy';
  d.definition.personality.primaryTone = 'Comedic';
  d.definition.appearance.traits = ['Scarred'];
  return d;
};
let n = 0;
const ids = () => `id-${++n}`;
let dbCount = 0;
const fresh = async () => {
  const s = createStorage({ indexedDB: globalThis.indexedDB, dbName: `rb-test-${++dbCount}-${Date.now()}` });
  await s.open();
  return s;
};

test('save then reload returns an identical record', async () => {
  const s = await fresh();
  const first = newSnapshot(complete(), { now: '2026-12-31T10:00:00Z', idFactory: ids });
  await s.saveSnapshot(first);
  assert.deepEqual(await s.getSnapshot(first.snapshotId), first);
});

test('re-saving after a load keeps the character and links the parent', async () => {
  const s = await fresh();
  const first = newSnapshot(complete(), { now: '2026-12-31T10:00:00Z', idFactory: ids });
  await s.saveSnapshot(first);
  const second = newSnapshot(await s.getSnapshot(first.snapshotId), { now: '2026-12-31T11:00:00Z', idFactory: ids });
  await s.saveSnapshot(second);
  assert.equal(second.characterId, first.characterId);
  assert.equal(second.parentSnapshotId, first.snapshotId);
  const list = await s.listSnapshots();
  assert.equal(list.length, 2);
  assert.equal(list[0].snapshotId, second.snapshotId, 'newest first');
});

test('an invalid save is refused and writes nothing', async () => {
  const s = await fresh();
  const bad = complete();
  bad.definition.identity.name = '';
  await assert.rejects(s.saveSnapshot(newSnapshot(bad, { idFactory: ids })), /Not saved: .*name is required/);
  assert.equal((await s.listSnapshots()).length, 0);
});

test('a duplicate snapshot is refused rather than overwritten', async () => {
  const s = await fresh();
  const first = newSnapshot(complete(), { idFactory: ids });
  await s.saveSnapshot(first);
  await assert.rejects(s.saveSnapshot(first), /Could not save character/);
  assert.equal((await s.listSnapshots()).length, 1);
});

test('delete removes one version', async () => {
  const s = await fresh();
  const a = newSnapshot(complete(), { idFactory: ids });
  const b = newSnapshot(complete(), { idFactory: ids });
  await s.saveSnapshot(a);
  await s.saveSnapshot(b);
  await s.deleteSnapshot(a.snapshotId);
  assert.deepEqual((await s.listSnapshots()).map(r => r.snapshotId), [b.snapshotId]);
});

test('export, parse and import round-trip; re-import skips duplicates', async () => {
  const source = await fresh();
  const a = newSnapshot(complete(), { now: '2026-12-31T10:00:00Z', idFactory: ids });
  const b = newSnapshot(complete(), { now: '2026-12-31T11:00:00Z', idFactory: ids });
  await source.saveSnapshot(a);
  await source.saveSnapshot(b);
  const parsed = parsePayload(JSON.stringify(exportPayload([a, b])));
  assert.equal(parsed.ok, true);

  const target = await fresh();
  assert.deepEqual(await target.importSnapshots(parsed.records), { added: 2, skipped: 0 });
  assert.deepEqual(await target.importSnapshots(parsed.records), { added: 0, skipped: 2 });
  assert.deepEqual(await target.getSnapshot(a.snapshotId), a);
});

test('an import with any invalid record is refused and writes nothing', async () => {
  const s = await fresh();
  const bad = { ...complete(), characterId: 'x', snapshotId: 'y', definition: { identity: { name: '' } } };
  await assert.rejects(s.importSnapshots([newSnapshot(complete(), { idFactory: ids }), bad]), /Nothing imported/);
  assert.equal((await s.listSnapshots()).length, 0);
});

test('creating storage without IndexedDB fails with a clear message', () => {
  assert.throws(() => createStorage({ indexedDB: undefined }), /IndexedDB is not available/);
});
