// All 60 stat block × EXP curve × surfacing combinations, captured from the single-file build.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPromptFromRecord } from '../src/features/prompt/prompt.js';

const file = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures', 'baseline', 'matrix.json');
const cases = JSON.parse(fs.readFileSync(file, 'utf8'));

test('fixture set covers all 60 combinations', () => {
  assert.equal(cases.length, 60);
});

for (const c of cases) {
  test(`prompt matches baseline: ${c.label}`, () => {
    assert.equal(buildPromptFromRecord(c.record), c.prompt);
  });
}
