import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRegistry } from '../../src/core/registry.js';
import { progressionDescriptor } from '../../src/features/progression/descriptor.js';
import { emptyProgressionConfig } from '../../src/core/schema.js';
import { buildProgressionPrompt } from '../../src/features/progression/progression.js';

test('the progression descriptor is accepted by the registry', () => {
  const reg = createRegistry();
  assert.deepEqual(reg.register(progressionDescriptor), { ok: true });
  assert.equal(reg.get('progression').title, 'Progression');
});

test('progression cannot claim data owned by another module', () => {
  const reg = createRegistry();
  reg.register({ ...progressionDescriptor, id: 'other', ownedPaths: ['modules'] });
  const result = reg.register(progressionDescriptor);
  assert.equal(result.ok, false);
  assert.match(result.errors[0], /already owned/);
});

test('with nothing tracked, progression says so and nothing else', () => {
  const text = buildProgressionPrompt(emptyProgressionConfig());
  assert.equal(text, 'No progression tracked. Let mechanics emerge naturally from narrative.');
});

test('descriptor contributes the same text as the progression builder', () => {
  const cfg = { ...emptyProgressionConfig(), components: ['Level'], level: { start: '4' } };
  assert.equal(progressionDescriptor.contributeToPrompt(cfg), buildProgressionPrompt(cfg));
  assert.equal(buildProgressionPrompt(cfg), '- Level: start 4');
});
