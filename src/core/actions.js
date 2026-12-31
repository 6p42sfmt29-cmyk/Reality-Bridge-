// Named actions and the reducer for the application session state.
// Session state holds the working draft and the currently loaded snapshot. UI-only state (tabs, panels, focus) is not here.

import { createDraft, normalizeRecord, SCHEMA_VERSION } from './schema.js';

export const ACTION = {
  DRAFT_RESET: 'draft/reset',
  IDENTITY_UPDATED: 'character/identity-updated',
  SECTION_UPDATED: 'character/section-updated',
  APPEARANCE_SELECTED: 'character/appearance-selected',
  DRAFT_LOADED: 'draft/loaded',
};

// Fields each definition section accepts through SECTION_UPDATED. Identity has its own action.
const SECTION_FIELDS = {
  world: ['genre', 'genreVariation', 'name', 'lore'],
  personality: ['primaryTone', 'secondaryTones', 'motivation', 'flaw'],
  appearance: ['traits'],
  background: ['text', 'ancestry', 'ancestrySubtype'],
};

export function initialSessionState() {
  return { draft: createDraft() };
}

const IDENTITY_FIELDS = ['name', 'gender', 'occupation'];

export function sessionReducer(state, action) {
  switch (action.type) {
    case ACTION.DRAFT_RESET:
      return { ok: true, state: { ...state, draft: createDraft() } };

    case ACTION.IDENTITY_UPDATED: {
      const payload = action.payload;
      if (!payload || typeof payload !== 'object') {
        return { ok: false, errors: ['Identity update needs a payload object.'] };
      }
      const unknown = Object.keys(payload).filter(k => !IDENTITY_FIELDS.includes(k));
      if (unknown.length) {
        return { ok: false, errors: [`Unknown identity field(s): ${unknown.join(', ')}.`] };
      }
      const bad = Object.entries(payload).filter(([, v]) => typeof v !== 'string').map(([k]) => k);
      if (bad.length) {
        return { ok: false, errors: [`Identity field(s) must be text: ${bad.join(', ')}.`] };
      }
      const identity = { ...state.draft.definition.identity };
      for (const key of IDENTITY_FIELDS) {
        if (key in payload) identity[key] = payload[key].trim();
      }
      return {
        ok: true,
        state: { ...state, draft: { ...state.draft, definition: { ...state.draft.definition, identity } } },
      };
    }

    case ACTION.SECTION_UPDATED: {
      const { section, fields } = action.payload || {};
      if (!SECTION_FIELDS[section]) {
        return { ok: false, errors: [`Unknown section "${section}". Expected one of: ${Object.keys(SECTION_FIELDS).join(', ')}.`] };
      }
      if (!fields || typeof fields !== 'object') {
        return { ok: false, errors: ['Section update needs a fields object.'] };
      }
      const allowed = SECTION_FIELDS[section];
      const unknown = Object.keys(fields).filter(k => !allowed.includes(k));
      if (unknown.length) {
        return { ok: false, errors: [`Unknown ${section} field(s): ${unknown.join(', ')}.`] };
      }
      const cleaned = {};
      for (const [key, value] of Object.entries(fields)) {
        const isList = Array.isArray(value) && value.every(v => typeof v === 'string');
        const isText = typeof value === 'string';
        if (!isList && !isText) return { ok: false, errors: [`${section}.${key} must be text or a list of text.`] };
        cleaned[key] = isText ? value.trim() : value.map(v => v.trim()).filter(Boolean);
      }
      const current = state.draft.definition[section];
      return {
        ok: true,
        state: { ...state, draft: { ...state.draft, definition: { ...state.draft.definition, [section]: { ...current, ...cleaned } } } },
      };
    }

    case ACTION.APPEARANCE_SELECTED: {
      const payload = action.payload;
      if (!payload || typeof payload !== 'object') {
        return { ok: false, errors: ['Appearance selection needs a payload object.'] };
      }
      const allowed = { skinShade: [0, 100], physique: [0, 100], eyeColorIndex: [0, 999], hairColorIndex: [0, 999], hairStyleIndex: [0, 999] };
      const unknown = Object.keys(payload).filter(k => !(k in allowed));
      if (unknown.length) return { ok: false, errors: [`Unknown appearance field(s): ${unknown.join(', ')}.`] };
      for (const [key, value] of Object.entries(payload)) {
        const [lo, hi] = allowed[key];
        if (!Number.isInteger(value) || value < lo || value > hi) {
          return { ok: false, errors: [`${key} must be a whole number from ${lo} to ${hi}.`] };
        }
      }
      const current = state.draft.definition.appearance;
      return {
        ok: true,
        state: { ...state, draft: { ...state.draft, definition: { ...state.draft.definition, appearance: { ...current, selections: { ...current.selections, ...payload } } } } },
      };
    }

    case ACTION.DRAFT_LOADED: {
      const record = action.payload;
      if (!record || typeof record !== 'object') {
        return { ok: false, errors: ['Loaded record must be an object.'] };
      }
      if (record.schemaVersion !== SCHEMA_VERSION) {
        return { ok: false, errors: [`Cannot load schema version ${record.schemaVersion}; expected ${SCHEMA_VERSION}.`] };
      }
      return { ok: true, state: { ...state, draft: normalizeRecord(record) } };
    }

    default:
      return { ok: false, errors: [`Unknown action "${action.type}".`] };
  }
}
