import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRegistry, validateDescriptor } from '../../src/core/registry.js';

const valid = (over = {}) => ({
  id: 'test-module',
  version: 1,
  title: 'Test module',
  dependencies: [],
  ownedPaths: ['modules.test'],
  defaults: { enabled: false },
  validate: () => [],
  initialize: () => {},
  contributeToPrompt: () => '',
  ...over,
});

test('a valid descriptor is accepted and recorded', () => {
  const reg = createRegistry();
  assert.deepEqual(reg.register(valid()), { ok: true });
  assert.equal(reg.has('test-module'), true);
  assert.equal(reg.get('test-module').title, 'Test module');
});

test('registered descriptors are frozen', () => {
  const reg = createRegistry();
  reg.register(valid());
  const mod = reg.get('test-module');
  assert.throws(() => { 'use strict'; mod.title = 'changed'; });
});

test('invalid descriptors are rejected with specific reasons', () => {
  const reg = createRegistry();
  assert.match(reg.register(valid({ id: 'Bad Id' })).errors[0], /id must be/);
  assert.match(reg.register(valid({ version: 0 })).errors[0], /version must be/);
  assert.match(reg.register(valid({ title: '' })).errors[0], /title is required/);
  assert.match(reg.register(valid({ ownedPaths: 'x' })).errors[0], /ownedPaths/);
  assert.match(reg.register(valid({ validate: 'nope' })).errors[0], /validate must be a function/);
  assert.match(reg.register(valid({ dependencies: ['test-module'] })).errors.at(-1), /cannot depend on itself/);
  assert.equal(reg.has('test-module'), false);
});

test('duplicate ids are rejected', () => {
  const reg = createRegistry();
  reg.register(valid());
  assert.match(reg.register(valid({ ownedPaths: ['modules.other'] })).errors[0], /already registered/);
});

test('overlapping data ownership is rejected', () => {
  const reg = createRegistry();
  reg.register(valid());
  const result = reg.register(valid({ id: 'other', ownedPaths: ['modules.test.config'] }));
  assert.equal(result.ok, false);
  assert.match(result.errors[0], /already owned by module "test-module"/);
});

test('dependency checks report which modules are missing', () => {
  const reg = createRegistry();
  reg.register(valid({ id: 'child', ownedPaths: ['modules.child'], dependencies: ['parent'] }));
  assert.match(reg.checkDependencies('child').errors[0], /needs: parent/);
  reg.register(valid({ id: 'parent', ownedPaths: ['modules.parent'] }));
  assert.deepEqual(reg.checkDependencies('child'), { ok: true });
});

test('validateDescriptor reports nothing for a valid descriptor', () => {
  assert.deepEqual(validateDescriptor(valid()), []);
});
