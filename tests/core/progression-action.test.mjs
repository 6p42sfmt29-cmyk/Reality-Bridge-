import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sessionReducer, initialSessionState, ACTION } from '../../src/core/actions.js';

const update = (state, payload) => sessionReducer(state, { type: ACTION.PROGRESSION_UPDATED, payload });

test('a progression patch merges nested groups without losing sibling fields', () => {
  let state = initialSessionState();
  let r = update(state, { hp: { max: '20' } });
  assert.equal(r.ok, true);
  r = update(r.state, { hp: { gain: '5' } });
  assert.deepEqual(r.state.draft.modules.progression.config.hp, { max: '20', gain: '5' });
});

test('component lists are replaced and text is trimmed', () => {
  let r = update(initialSessionState(), { components: ['HP', 'EXP'], classCapabilities: '  picks locks  ' });
  assert.equal(r.ok, true);
  assert.deepEqual(r.state.draft.modules.progression.config.components, ['HP', 'EXP']);
  assert.equal(r.state.draft.modules.progression.config.classCapabilities, 'picks locks');
  r = update(r.state, { components: [] });
  assert.deepEqual(r.state.draft.modules.progression.config.components, []);
});

test('unknown fields, unknown nested keys and non-text values are refused', () => {
  const state = initialSessionState();
  assert.equal(update(state, { classSkills: 'x' }).ok, false);
  assert.equal(update(state, { hp: { current: '3' } }).ok, false);
  assert.equal(update(state, { hp: { max: 20 } }).ok, false);
  assert.equal(update(state, { components: 'HP' }).ok, false);
  assert.equal(update(state, { statBlock: 5 }).ok, false);
  assert.equal(update(state, null).ok, false);
});

test('a refused patch reports every problem and leaves the draft untouched', () => {
  const state = initialSessionState();
  const before = JSON.stringify(state);
  const r = update(state, { hp: { max: 20, bogus: '1' }, mystery: 'x' });
  assert.equal(r.ok, false);
  assert.ok(r.errors.length >= 2);
  assert.equal(JSON.stringify(state), before);
});

test('the reducer does not change the previous state', () => {
  const state = initialSessionState();
  const before = JSON.stringify(state);
  update(state, { exp: { curve: 'Doubling' } });
  assert.equal(JSON.stringify(state), before);
});
