// Persistence service: the only module that talks to IndexedDB.
// Stores one record per immutable snapshot, keyed by snapshotId, indexed by characterId.
// The factory accepts an injected IndexedDB implementation so the service can be tested outside a browser.

import { validateRecord } from '../core/schema.js';

export const DB_NAME = 'reality_bridge';
export const DB_VERSION = 1;
export const STORE = 'snapshots';

export class StorageError extends Error {
  constructor(message, cause) {
    super(message);
    this.name = 'StorageError';
    this.cause = cause;
  }
}

function describeFailure(err, action) {
  if (err && err.name === 'QuotaExceededError') return `Could not ${action}: browser storage is full.`;
  if (!err) return `Could not ${action}: the change was cancelled.`;
  return `Could not ${action}: ${err && err.message ? err.message : 'unknown storage error'}.`;
}

function requestToPromise(request, action) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new StorageError(describeFailure(request.error, action), request.error));
  });
}

export function createStorage({ indexedDB: idb, dbName = DB_NAME, version = DB_VERSION } = {}) {
  if (!idb) throw new StorageError('IndexedDB is not available in this environment.');
  let db = null;

  const open = () => {
    if (db) return Promise.resolve(db);
    return new Promise((resolve, reject) => {
      const request = idb.open(dbName, version);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(STORE)) {
          const store = database.createObjectStore(STORE, { keyPath: 'snapshotId' });
          store.createIndex('characterId', 'characterId', { unique: false });
        }
      };
      request.onsuccess = () => {
        db = request.result;
        db.onversionchange = () => { db.close(); db = null; };
        resolve(db);
      };
      request.onerror = () => reject(new StorageError(describeFailure(request.error, 'open storage'), request.error));
      request.onblocked = () => reject(new StorageError('Storage is blocked by another open tab. Close other copies of the app and try again.'));
    });
  };

  const tx = async (mode, fn, action) => {
    const database = await open();
    const transaction = database.transaction([STORE], mode);
    // Completion handlers are attached before any request is made, so no event can be missed.
    const done = new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(new StorageError(describeFailure(transaction.error, action), transaction.error));
      transaction.onabort = () => reject(new StorageError(describeFailure(transaction.error, action), transaction.error));
    });
    let result;
    try {
      result = await fn(transaction.objectStore(STORE));
    } catch (err) {
      // The request's own error is the useful one; the transaction's rejection is redundant here.
      done.catch(() => {});
      throw err;
    }
    await done;
    return result;
  };

  return {
    open,

    // Saves a complete, valid snapshot as a new record. Refuses to overwrite an existing snapshot.
    async saveSnapshot(record) {
      const errors = validateRecord(record);
      if (errors.length) throw new StorageError(`Not saved: ${errors.join(' ')}`);
      return tx('readwrite', (store) => requestToPromise(store.add(record), 'save character'), 'save character');
    },

    async getSnapshot(snapshotId) {
      return tx('readonly', (store) => requestToPromise(store.get(snapshotId), 'load character'), 'load character');
    },

    async listSnapshots() {
      const rows = await tx('readonly', (store) => requestToPromise(store.getAll(), 'list characters'), 'list characters');
      return rows.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
    },

    async deleteSnapshot(snapshotId) {
      return tx('readwrite', (store) => requestToPromise(store.delete(snapshotId), 'delete character'), 'delete character');
    },

    // Writes many validated snapshots in one transaction: all are written or none are.
    // Snapshots whose snapshotId already exists are skipped and reported, not overwritten.
    async importSnapshots(records) {
      const invalid = records
        .map((r, i) => ({ i, errors: validateRecord(r) }))
        .filter(x => x.errors.length);
      if (invalid.length) {
        throw new StorageError(`Nothing imported. ${invalid.length} record(s) are invalid, first problem: ${invalid[0].errors[0]}`);
      }
      const existing = new Set((await this.listSnapshots()).map(r => r.snapshotId));
      const toWrite = records.filter(r => !existing.has(r.snapshotId));
      const skipped = records.length - toWrite.length;
      await tx('readwrite', async (store) => {
        for (const record of toWrite) await requestToPromise(store.add(record), 'import characters');
      }, 'import characters');
      return { added: toWrite.length, skipped };
    },
  };
}
