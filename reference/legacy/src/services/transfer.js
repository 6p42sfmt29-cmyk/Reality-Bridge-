// Import and export of character snapshots as a single JSON file.
// Import is all-or-nothing: the whole file is checked first, and any problem rejects it with a list of every issue found.

import { normalizeRecord, validateRecord, SCHEMA_VERSION } from '../core/schema.js';

export const APP_ID = 'reality-bridge';
export const TRANSFER_FORMAT = 1;

export function exportPayload(records, { now = new Date().toISOString() } = {}) {
  return {
    app: APP_ID,
    format: TRANSFER_FORMAT,
    schemaVersion: SCHEMA_VERSION,
    exportedAt: now,
    characters: records.map(r => normalizeRecord(r)),
  };
}

// Parses and checks a file's text. Returns { ok: true, records } or { ok: false, errors }.
export function parsePayload(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (err) {
    return { ok: false, errors: ['The file is not valid JSON.'] };
  }
  if (!data || typeof data !== 'object' || data.app !== APP_ID) {
    return { ok: false, errors: ['The file is not a Reality Bridge export.'] };
  }
  if (data.format !== TRANSFER_FORMAT) {
    return { ok: false, errors: [`Unsupported export format ${data.format}; expected ${TRANSFER_FORMAT}.`] };
  }
  if (!Array.isArray(data.characters)) {
    return { ok: false, errors: ['The export has no characters list.'] };
  }
  if (data.characters.length === 0) {
    return { ok: false, errors: ['The export contains no characters.'] };
  }

  const errors = [];
  data.characters.forEach((record, i) => {
    for (const problem of validateRecord(record)) {
      errors.push(`Character ${i + 1}: ${problem}`);
    }
  });
  if (errors.length) return { ok: false, errors };

  return { ok: true, records: data.characters.map(r => normalizeRecord(r)) };
}
