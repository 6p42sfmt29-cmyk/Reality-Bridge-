// Authoritative state store. The only place application state changes.
// Reducers are pure: (state, action) -> { ok: true, state } | { ok: false, errors }.

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const key of Object.keys(value)) deepFreeze(value[key]);
  }
  return value;
}

export function createStore(initialState, reducer) {
  if (typeof reducer !== 'function') throw new TypeError('createStore requires a reducer function.');

  let state = deepFreeze(structuredClone(initialState));
  const listeners = new Set();

  return {
    // Returns the current frozen state. Consumers cannot change it in place.
    getState() {
      return state;
    },

    // Alias kept to match the specification; returns the same frozen object.
    getSnapshot() {
      return state;
    },

    // Listener receives (state, action) after each successful change. Returns an unsubscribe function.
    subscribe(listener) {
      if (typeof listener !== 'function') throw new TypeError('subscribe requires a function.');
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    // Runs an action through the reducer. Invalid actions return a structured failure and change nothing.
    dispatch(action) {
      if (!action || typeof action.type !== 'string') {
        return { ok: false, errors: ['Action must have a string type.'] };
      }
      let result;
      try {
        result = reducer(state, action);
      } catch (err) {
        return { ok: false, errors: [`Reducer failed for "${action.type}": ${err.message}`] };
      }
      if (!result || result.ok !== true) {
        return { ok: false, errors: (result && result.errors) || [`Unknown action "${action.type}".`] };
      }
      if (result.state !== state) {
        state = deepFreeze(result.state);
        for (const listener of [...listeners]) {
          try {
            listener(state, action);
          } catch (err) {
            console.error('State listener failed:', err);
          }
        }
      }
      return { ok: true, state };
    },
  };
}
