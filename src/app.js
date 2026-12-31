// Composition root. Creates the store and services, and wires the minimal shell to them.
// The shell never holds character data: it dispatches actions and renders from store state.

import { createStore } from './core/state.js';
import { initialSessionState, sessionReducer, ACTION } from './core/actions.js';
import { validateRecord, newSnapshot } from './core/schema.js';
import { createRegistry } from './core/registry.js';
import { createStorage } from './services/storage.js';
import { exportPayload, parsePayload } from './services/transfer.js';

const store = createStore(initialSessionState(), sessionReducer);
const registry = createRegistry(); // no feature modules are registered yet; see docs/DEV_LOG.md
const storage = createStorage({ indexedDB: window.indexedDB });

const $ = (id) => document.getElementById(id);
const statusEl = $('status');
const listEl = $('saved-list');
const previewEl = $('preview');

function setStatus(message, ok = true) {
  statusEl.textContent = message;
  statusEl.dataset.state = ok ? 'ok' : 'error';
}

function setErrors(errors) {
  statusEl.textContent = errors.join(' ');
  statusEl.dataset.state = 'error';
}

// Render from state only. Reads nothing from the form.
function renderPreview(state) {
  previewEl.textContent = JSON.stringify(state.draft.definition, null, 2);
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

function dispatchOrReport(action) {
  const result = store.dispatch(action);
  if (!result.ok) setErrors(result.errors);
  return result;
}

// Inputs are sent to the store on change. Their values are only written back after a load.
function bindInputs() {
  $('name').addEventListener('input', (e) => dispatchOrReport({ type: ACTION.IDENTITY_UPDATED, payload: { name: e.target.value } }));
  $('gender').addEventListener('input', (e) => dispatchOrReport({ type: ACTION.IDENTITY_UPDATED, payload: { gender: e.target.value } }));
  $('occupation').addEventListener('input', (e) => dispatchOrReport({ type: ACTION.IDENTITY_UPDATED, payload: { occupation: e.target.value } }));
  $('genre').addEventListener('input', (e) => dispatchOrReport({ type: ACTION.SECTION_UPDATED, payload: { section: 'world', fields: { genre: e.target.value } } }));
  $('tone').addEventListener('input', (e) => dispatchOrReport({ type: ACTION.SECTION_UPDATED, payload: { section: 'personality', fields: { primaryTone: e.target.value } } }));
  $('traits').addEventListener('input', (e) => dispatchOrReport({ type: ACTION.SECTION_UPDATED, payload: { section: 'appearance', fields: { traits: e.target.value.split(',') } } }));
}

function writeInputsFromState(draft) {
  const d = draft.definition;
  $('name').value = d.identity.name;
  $('gender').value = d.identity.gender;
  $('occupation').value = d.identity.occupation;
  $('genre').value = d.world.genre;
  $('tone').value = d.personality.primaryTone;
  $('traits').value = d.appearance.traits.join(', ');
}

async function save() {
  const { draft } = store.getState();
  // Validate the snapshot that would be written, which carries the ids a draft does not yet have.
  const snapshot = newSnapshot(draft);
  const errors = validateRecord(snapshot);
  if (errors.length) return setErrors(errors);
  try {
    await storage.saveSnapshot(snapshot);
    // The saved snapshot becomes the loaded draft so the next save links back to it.
    dispatchOrReport({ type: ACTION.DRAFT_LOADED, payload: snapshot });
    setStatus('Saved.');
    await renderSaved();
  } catch (err) {
    setStatus(err.message, false);
  }
}

async function loadSnapshot(id) {
  try {
    const record = await storage.getSnapshot(id);
    if (!record) return setErrors(['That saved character no longer exists.']);
    const result = dispatchOrReport({ type: ACTION.DRAFT_LOADED, payload: record });
    if (result.ok) {
      writeInputsFromState(store.getState().draft);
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
    const link = Object.assign(document.createElement('a'), { href: url, download: `reality-bridge-${payload.exportedAt.slice(0, 10)}.json` });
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
  $('new').addEventListener('click', () => {
    dispatchOrReport({ type: ACTION.DRAFT_RESET });
    writeInputsFromState(store.getState().draft);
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
  try {
    await storage.open();
  } catch (err) {
    setStatus(err.message, false);
  }
  store.subscribe((state) => renderPreview(state));
  renderPreview(store.getState());
  bindInputs();
  bindActions();
  await renderSaved();
}

start();

// Exposed for the browser test page and manual checks only.
window.realityBridge = { store, storage, registry };
