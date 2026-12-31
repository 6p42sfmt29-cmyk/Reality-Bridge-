// Composition root. Creates the store and services, and wires the shell to them.
// The shell never holds character data: it dispatches actions and renders from store state.

import { createStore } from './core/state.js';
import { initialSessionState, sessionReducer, ACTION } from './core/actions.js';
import { validateRecord, newSnapshot } from './core/schema.js';
import { createRegistry } from './core/registry.js';
import { createStorage } from './services/storage.js';
import { exportPayload, parsePayload } from './services/transfer.js';
import { deriveFields } from './features/derive.js';
import { buildPromptFromRecord } from './features/prompt/prompt.js';
import { progressionDescriptor } from './features/progression/descriptor.js';
import { GENRE_SPECTRUMS } from './features/world/world.js';
import { EYE_COLORS, HAIR_COLORS, HAIR_STYLES } from './features/appearance/appearance.js';
import {
  PRIMARY_TONES, SECONDARY_MODIFIERS, MOTIVATIONS, FLAWS, ANCESTRIES, CUSTOM_ANCESTRY,
  ancestrySubtypesFor, validatePersonality,
} from './features/personality/personality.js';

const store = createStore(initialSessionState(), sessionReducer);
const registry = createRegistry();
registry.register(progressionDescriptor);
const storage = createStorage({ indexedDB: window.indexedDB });

const $ = (id) => document.getElementById(id);
const statusEl = $('status');
const listEl = $('saved-list');
const previewEl = $('preview');
const promptEl = $('prompt-output');

// Checkbox groups: list name -> option list, and the record path each list is stored under.
const CHECK_GROUPS = {
  secondaryTones: { options: SECONDARY_MODIFIERS, section: 'personality', container: 'secondary-tones' },
  motivation: { options: MOTIVATIONS, section: 'personality', container: 'motivations' },
  flaw: { options: FLAWS, section: 'personality', container: 'flaws' },
};

function setStatus(message, ok = true) {
  statusEl.textContent = message;
  statusEl.dataset.state = ok ? 'ok' : 'error';
}

function setErrors(errors) {
  statusEl.textContent = errors.join(' ');
  statusEl.dataset.state = 'error';
}

// Renders from store state only. Reads nothing from the form.
function renderPreview(state) {
  previewEl.textContent = JSON.stringify(state.draft.definition, null, 2);
}

function fillOptions(select, values, { blank = null } = {}) {
  select.innerHTML = '';
  if (blank !== null) select.append(new Option(blank, ''));
  values.forEach((label, i) => select.append(new Option(label, String(i))));
}

function fillNamed(select, values, { blank = null } = {}) {
  select.innerHTML = '';
  if (blank !== null) select.append(new Option(blank, ''));
  values.forEach(label => select.append(new Option(label, label)));
}

function fillGenreVariations(genre, selected) {
  const select = $('genreVariation');
  const spectrum = GENRE_SPECTRUMS[genre] || [];
  fillNamed(select, spectrum);
  select.value = selected && spectrum.includes(selected) ? selected : (spectrum[0] || '');
}

// Subtype options follow the ancestry choice. Hidden when the ancestry has none.
function refreshSubtypes(ancestry, selected = '') {
  const subtypes = ancestrySubtypesFor(ancestry);
  const group = $('ancestry-sub-group');
  group.hidden = subtypes.length === 0;
  fillNamed($('ancestrySub'), subtypes, { blank: 'No subtype' });
  $('ancestrySub').value = subtypes.includes(selected) ? selected : '';
}

function setupOptions() {
  const genreSelect = $('genre');
  genreSelect.append(new Option('Choose a genre', ''));
  Object.keys(GENRE_SPECTRUMS).forEach(g => genreSelect.append(new Option(g, g)));
  fillOptions($('eyeColorIndex'), EYE_COLORS);
  fillOptions($('hairColorIndex'), HAIR_COLORS);
  fillOptions($('hairStyleIndex'), HAIR_STYLES);
  fillGenreVariations('', '');

  fillNamed($('tone'), PRIMARY_TONES, { blank: 'Choose a tone' });
  fillNamed($('ancestry'), ANCESTRIES, { blank: 'Choose an ancestry' });
  refreshSubtypes('');

  for (const [key, group] of Object.entries(CHECK_GROUPS)) {
    const box = $(group.container);
    box.innerHTML = '';
    group.options.forEach(option => {
      const label = document.createElement('label');
      const input = Object.assign(document.createElement('input'), { type: 'checkbox', value: option });
      input.dataset.group = key;
      label.append(input, ` ${option}`);
      box.append(label);
    });
  }
}

function dispatchOrReport(action) {
  const result = store.dispatch(action);
  if (!result.ok) setErrors(result.errors);
  return result;
}

function bindInputs() {
  const identity = (field) => (e) => dispatchOrReport({ type: ACTION.IDENTITY_UPDATED, payload: { [field]: e.target.value } });
  $('name').addEventListener('input', identity('name'));
  $('gender').addEventListener('input', identity('gender'));
  $('occupation').addEventListener('input', identity('occupation'));

  $('genre').addEventListener('change', (e) => {
    fillGenreVariations(e.target.value, '');
    dispatchOrReport({ type: ACTION.SECTION_UPDATED, payload: { section: 'world', fields: { genre: e.target.value, genreVariation: $('genreVariation').value } } });
  });
  $('genreVariation').addEventListener('change', (e) => {
    dispatchOrReport({ type: ACTION.SECTION_UPDATED, payload: { section: 'world', fields: { genreVariation: e.target.value } } });
  });
  $('tone').addEventListener('change', (e) => dispatchOrReport({ type: ACTION.SECTION_UPDATED, payload: { section: 'personality', fields: { primaryTone: e.target.value } } }));
  $('traits').addEventListener('input', (e) => dispatchOrReport({ type: ACTION.SECTION_UPDATED, payload: { section: 'appearance', fields: { traits: e.target.value.split(',') } } }));

  // Checkbox groups send the whole list each time, so state always matches what is ticked.
  document.addEventListener('change', (e) => {
    const key = e.target.dataset && e.target.dataset.group;
    if (!key) return;
    const group = CHECK_GROUPS[key];
    const values = [...document.querySelectorAll(`input[data-group="${key}"]:checked`)].map(i => i.value);
    dispatchOrReport({ type: ACTION.SECTION_UPDATED, payload: { section: group.section, fields: { [key]: values } } });
  });

  $('ancestry').addEventListener('change', (e) => {
    const choice = e.target.value;
    $('ancestry-custom-group').hidden = choice !== CUSTOM_ANCESTRY;
    refreshSubtypes(choice);
    const ancestry = choice === CUSTOM_ANCESTRY ? $('ancestryCustom').value.trim() : choice;
    dispatchOrReport({ type: ACTION.SECTION_UPDATED, payload: { section: 'background', fields: { ancestry, ancestrySubtype: '' } } });
  });
  $('ancestryCustom').addEventListener('input', (e) => {
    dispatchOrReport({ type: ACTION.SECTION_UPDATED, payload: { section: 'background', fields: { ancestry: e.target.value } } });
  });
  $('ancestrySub').addEventListener('change', (e) => {
    dispatchOrReport({ type: ACTION.SECTION_UPDATED, payload: { section: 'background', fields: { ancestrySubtype: e.target.value } } });
  });

  const selection = (key, parse) => (e) => dispatchOrReport({ type: ACTION.APPEARANCE_SELECTED, payload: { [key]: parse(e.target.value) } });
  const toInt = (v) => parseInt(v, 10);
  $('eyeColorIndex').addEventListener('change', selection('eyeColorIndex', toInt));
  $('hairColorIndex').addEventListener('change', selection('hairColorIndex', toInt));
  $('hairStyleIndex').addEventListener('change', selection('hairStyleIndex', toInt));
  $('skinShade').addEventListener('input', selection('skinShade', toInt));
  $('physique').addEventListener('input', selection('physique', toInt));
}

// Writes controls from state. Called only when state changes from outside the form (new draft, load).
function writeInputsFromState(draft) {
  const d = draft.definition;
  $('name').value = d.identity.name;
  $('gender').value = d.identity.gender;
  $('occupation').value = d.identity.occupation;
  $('genre').value = d.world.genre;
  fillGenreVariations(d.world.genre, d.world.genreVariation);
  $('tone').value = d.personality.primaryTone;
  $('traits').value = d.appearance.traits.join(', ');

  const s = d.appearance.selections || {};
  $('eyeColorIndex').value = String(s.eyeColorIndex ?? 0);
  $('hairColorIndex').value = String(s.hairColorIndex ?? 0);
  $('hairStyleIndex').value = String(s.hairStyleIndex ?? 0);
  $('skinShade').value = String(s.skinShade ?? 50);
  $('physique').value = String(s.physique ?? 50);

  for (const [key, group] of Object.entries(CHECK_GROUPS)) {
    const chosen = new Set(d.personality[key] || []);
    document.querySelectorAll(`input[data-group="${key}"]`).forEach(i => { i.checked = chosen.has(i.value); });
  }

  const ancestry = d.background.ancestry || '';
  const known = ANCESTRIES.includes(ancestry);
  $('ancestry').value = known ? ancestry : (ancestry ? CUSTOM_ANCESTRY : '');
  $('ancestry-custom-group').hidden = known || !ancestry;
  $('ancestryCustom').value = known ? '' : ancestry;
  refreshSubtypes(known ? ancestry : '', d.background.ancestrySubtype || '');
}

// Shared by Save and Generate prompt: fills ids, derives text fields, then validates the result.
function checkedSnapshot() {
  const { draft } = store.getState();
  const { record, errors: deriveErrors } = deriveFields(newSnapshot(draft));
  const errors = [...deriveErrors, ...validateRecord(record), ...validatePersonality(record)];
  return { record, errors };
}

function generatePrompt() {
  const { record, errors } = checkedSnapshot();
  if (errors.length) {
    promptEl.textContent = '';
    return setErrors(errors);
  }
  promptEl.textContent = buildPromptFromRecord(record);
  setStatus('Prompt generated.');
}

async function save() {
  const { record, errors } = checkedSnapshot();
  if (errors.length) return setErrors(errors);
  try {
    await storage.saveSnapshot(record);
    // The saved snapshot becomes the loaded draft so the next save links back to it.
    dispatchOrReport({ type: ACTION.DRAFT_LOADED, payload: record });
    writeInputsFromState(store.getState().draft);
    setStatus('Saved.');
    await renderSaved();
  } catch (err) {
    setStatus(err.message, false);
  }
}

async function renderSaved() {
  let rows;
  try {
    rows = await storage.listSnapshots();
  } catch (err) {
    setStatus(err.message, false);
    return;
  }
  listEl.innerHTML = '';
  if (!rows.length) {
    listEl.textContent = 'No saved characters yet.';
    return;
  }
  for (const row of rows) {
    const li = document.createElement('li');
    const label = document.createElement('span');
    label.textContent = `${row.definition.identity.name} (${row.updatedAt.slice(0, 16).replace('T', ' ')})`;
    const load = document.createElement('button');
    load.type = 'button';
    load.textContent = 'Load';
    load.dataset.load = row.snapshotId;
    const del = document.createElement('button');
    del.type = 'button';
    del.textContent = 'Delete';
    del.dataset.remove = row.snapshotId;
    li.append(label, ' ', load, ' ', del);
    listEl.append(li);
  }
}

async function loadSnapshot(id) {
  try {
    const record = await storage.getSnapshot(id);
    if (!record) return setErrors(['That saved character no longer exists.']);
    const result = dispatchOrReport({ type: ACTION.DRAFT_LOADED, payload: record });
    if (result.ok) {
      writeInputsFromState(store.getState().draft);
      promptEl.textContent = '';
      setStatus(`Loaded "${record.definition.identity.name}".`);
    }
  } catch (err) {
    setStatus(err.message, false);
  }
}

async function removeSnapshot(id) {
  if (!confirm('Delete this saved version? This cannot be undone.')) return;
  try {
    await storage.deleteSnapshot(id);
    setStatus('Deleted.');
    await renderSaved();
  } catch (err) {
    setStatus(err.message, false);
  }
}

function downloadExport() {
  storage.listSnapshots().then((rows) => {
    if (!rows.length) return setStatus('No saved characters to export yet.', false);
    const payload = exportPayload(rows);
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `reality-bridge-${payload.exportedAt.slice(0, 10)}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus(`Exported ${rows.length} saved version(s).`);
  }).catch(err => setStatus(err.message, false));
}

async function importFile(file) {
  const parsed = parsePayload(await file.text());
  if (!parsed.ok) return setErrors(parsed.errors);
  // Feature option checks run here too, so an import cannot store a choice the screens would not offer.
  const problems = parsed.records.flatMap((r, i) => validatePersonality(r).map(e => `Character ${i + 1}: ${e}`));
  if (problems.length) return setErrors([...problems, 'Nothing imported.']);
  try {
    const { added, skipped } = await storage.importSnapshots(parsed.records);
    setStatus(`Imported ${added} version(s). Skipped ${skipped} already present.`);
    await renderSaved();
  } catch (err) {
    setStatus(err.message, false);
  }
}

function bindActions() {
  $('save').addEventListener('click', save);
  $('prompt').addEventListener('click', generatePrompt);
  $('new').addEventListener('click', () => {
    dispatchOrReport({ type: ACTION.DRAFT_RESET });
    writeInputsFromState(store.getState().draft);
    promptEl.textContent = '';
    setStatus('Started a new draft.');
  });
  $('export').addEventListener('click', downloadExport);
  $('import').addEventListener('click', () => $('import-file').click());
  $('import-file').addEventListener('change', (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (file) importFile(file);
  });
  // One delegated listener for the saved list, so no inline handlers are needed.
  listEl.addEventListener('click', (e) => {
    const { load, remove } = e.target.dataset;
    if (load) loadSnapshot(load);
    if (remove) removeSnapshot(remove);
  });
}

async function start() {
  setupOptions();
  try {
    await storage.open();
  } catch (err) {
    setStatus(err.message, false);
  }
  store.subscribe((state) => renderPreview(state));
  renderPreview(store.getState());
  writeInputsFromState(store.getState().draft);
  bindInputs();
  bindActions();
  await renderSaved();
}

start();

// Exposed for the browser test page and manual checks only.
window.realityBridge = { store, storage, registry };
