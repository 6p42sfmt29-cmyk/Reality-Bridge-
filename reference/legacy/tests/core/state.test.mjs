import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../src/core/state.js';

const reducer = (state, action) => {
  if (action.type === 'set') return { ok: true, state: { ...state, value: action.payload } };
  if (action.type === 'fail') return { ok: false, errors: ['nope'] };
  if (action.type === 'boom') throw new Error('kaboom');
  return { ok: false, errors: [`Unknown action "${action.type}".`] };
};

test('state is frozen: consumers cannot change it in place', () => {
  const store = createStore({ value: 1, nested: { a: 1 } }, reducer);
  const s = store.getState();
  assert.throws(() => { 'use strict'; s.value = 2; });
  assert.throws(() => { 'use strict'; s.nested.a = 2; });
  assert.equal(store.getState().value, 1);
});

test('dispatch updates state and notifies subscribers with the new state', () => {
  const store = createStore({ value: 1 }, reducer);
  const seen = [];
  store.subscribe((state, action) => seen.push([state.value, action.type]));
  const result = store.dispatch({ type: 'set', payload: 5 });
  assert.equal(result.ok, true);
  assert.equal(store.getState().value, 5);
  assert.deepEqual(seen, [[5, 'set']]);
});

test('an unsubscribed listener receives nothing further', () => {
  const store = createStore({ value: 1 }, reducer);
  let calls = 0;
  const unsubscribe = store.subscribe(() => calls++);
  store.dispatch({ type: 'set', payload: 2 });
  unsubscribe();
  store.dispatch({ type: 'set', payload: 3 });
  assert.equal(calls, 1);
});

test('invalid actions return structured failures and change nothing', () => {
  const store = createStore({ value: 1 }, reducer);
  let calls = 0;
  store.subscribe(() => calls++);
  assert.deepEqual(store.dispatch({ type: 'fail' }), { ok: false, errors: ['nope'] });
  assert.equal(store.dispatch(null).ok, false);
  assert.equal(store.dispatch({ type: 'boom' }).ok, false);
  assert.equal(store.getState().value, 1);
  assert.equal(calls, 0);
});

test('a throwing listener does not stop other listeners or the update', () => {
  const store = createStore({ value: 1 }, reducer);
  const original = console.error;
  console.error = () => {};
  let secondCalled = false;
  store.subscribe(() => { throw new Error('listener failed'); });
  store.subscribe(() => { secondCalled = true; });
  try {
    store.dispatch({ type: 'set', payload: 9 });
  } finally {
    console.error = original;
  }
  assert.equal(store.getState().value, 9);
  assert.equal(secondCalled, true);
});

test('store creation requires a reducer', () => {
  assert.throws(() => createStore({}, null), TypeError);
});
