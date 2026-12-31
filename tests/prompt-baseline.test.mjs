// Prompt output must match the single-file build byte for byte, for the same character.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPromptFromRecord } from '../src/features/prompt/prompt.js';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures', 'baseline');
for (const name of ['defaults-thief', 'dnd-contextual', 'basic-custom-surfacing']) {
  test(`prompt for ${name} matches the baseline exactly`, () => {
    const record = JSON.parse(fs.readFileSync(path.join(dir, `${name}.record.json`), 'utf8'));
    const expected = fs.readFileSync(path.join(dir, `${name}.txt`), 'utf8');
    const actual = buildPromptFromRecord(record);
    assert.equal(actual.length, expected.length, 'length');
    assert.equal(actual, expected);
  });
}
