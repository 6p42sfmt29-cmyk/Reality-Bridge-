import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../src/core/state.js';
import { initialSessionState, sessionReducer, ACTION } from '../../src/core/actions.js';
import { newSnapshot } from '../../src/core/schema.js';
import { completeDraft } from './fixtures.mjs';

const fresh = () => createStore(initialSessionState(), sessionReducer);

test('identity updates are trimmed and only touch identity fields', () => {
  const store = fresh();
  store.dispatch({ type: ACTION.IDENTITY_UPDATED, payload: { name: '  Ada  ' } });
  assert.equal(store.getState().draft.definition.identity.name, 'Ada');
  assert.equal(store.getState().draft.definition.identity.occupation, '');
});

test('identity updates reject unknown fields and non-text values', () => {
  const store = fresh();
  assert.match(store.dispatch({ type: ACTION.IDENTITY_UPDATED, payload: { hair: 'red' } }).errors[0], /Unknown identity field/);
  assert.match(store.dispatch({ type: ACTION.IDENTITY_UPDATED, payload: { name: 5 } }).errors[0], /must be text/);
});

test('section updates accept known world, personality and appearance fields only', () => {
  const store = fresh();
  store.dispatch({ type: ACTION.SECTION_UPDATED, payload: { section: 'world', fields: { genre: 'Noir' } } });
  store.dispatch({ type: ACTION.SECTION_UPDATED, payload: { section: 'appearance', fields: { traits: [' Scarred ', ''] } } });
  assert.equal(store.getState().draft.definition.world.genre, 'Noir');
  assert.deepEqual(store.getState().draft.definition.appearance.traits, ['Scarred']);
  assert.match(store.dispatch({ type: ACTION.SECTION_UPDATED, payload: { section: 'world', fields: { mood: 'x' } } }).errors[0], /Unknown world field/);
  assert.match(store.dispatch({ type: ACTION.SECTION_UPDATED, payload: { section: 'modules', fields: {} } }).errors[0], /Unknown section/);
});

test('draft/loaded replaces the draft with a normalized saved record', () => {
  const store = fresh();
  const saved = newSnapshot(completeDraft(), { idFactory: () => 'x' });
  assert.equal(store.dispatch({ type: ACTION.DRAFT_LOADED, payload: saved }).ok, true);
  assert.equal(store.getState().draft.snapshotId, 'x');
  assert.equal(store.getState().draft.definition.identity.name, 'Bill');
});

test('draft/loaded rejects a record from another schema version', () => {
  const store = fresh();
  const result = store.dispatch({ type: ACTION.DRAFT_LOADED, payload: { schemaVersion: 99 } });
  assert.equal(result.ok, false);
  assert.match(result.errors[0], /schema version 99/);
});

test('reset returns to an empty draft', () => {
  const store = fresh();
  store.dispatch({ type: ACTION.IDENTITY_UPDATED, payload: { name: 'Ada' } });
  store.dispatch({ type: ACTION.DRAFT_RESET });
  assert.equal(store.getState().draft.definition.identity.name, '');
});
