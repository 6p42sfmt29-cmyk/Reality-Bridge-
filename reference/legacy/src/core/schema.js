// Canonical character record: defaults, normalization and validation.
// Pure data functions. No DOM, no storage, no feature rules beyond the shape itself.

export const SCHEMA_VERSION = 1;

export const PROGRESSION_COMPONENTS = ['Stats', 'HP', 'MP', 'Stamina', 'EXP', 'Level', 'Class Capabilities', 'Inventory'];
export const SURFACING_MODES = ['None', 'Contextual', 'Explicit', 'Custom'];
export const EXP_CURVE_NAMES = ['Steady', 'Accelerating', 'Doubling', 'D&D 5E', 'Custom'];

// Known keys per section. Anything else found in a section is kept under `extensions`, never dropped.
const KNOWN = {
  root: ['schemaVersion', 'characterId', 'snapshotId', 'parentSnapshotId', 'createdAt', 'updatedAt', 'definition', 'modules', 'runtime', 'extensions'],
  definition: ['identity', 'background', 'appearance', 'personality', 'world', 'narrative'],
  identity: ['name', 'gender', 'occupation'],
  background: ['text', 'ancestry', 'ancestrySubtype'],
  appearance: ['description', 'traits', 'selections'],
  personality: ['primaryTone', 'secondaryTones', 'motivation', 'flaw'],
  world: ['genre', 'genreVariation', 'name', 'lore', 'anchor'],
  progression: ['enabled', 'config', 'state'],
  progressionConfig: ['components', 'statBlock', 'stats', 'hp', 'mp', 'stamina', 'exp', 'level', 'classCapabilities', 'inventory', 'surfacing'],
};

// Field names the progression config accepts. Unknown names are kept in extensions, never dropped.
export const PROGRESSION_CONFIG_FIELDS = KNOWN.progressionConfig;

export function emptyProgressionConfig() {
  return {
    components: [],
    statBlock: '',
    stats: '',
    hp: { max: '', gain: '' },
    mp: { max: '', gain: '' },
    stamina: { max: '', gain: '' },
    exp: { start: '0', rule: '', curve: 'Steady', custom: '' },
    level: { start: '1' },
    classCapabilities: '',
    inventory: { items: '', limit: '' },
    surfacing: { mode: 'None', customBehavior: '' },
  };
}

// A new, unsaved draft. Identity fields are empty strings; ids are assigned on save.
export function createDraft() {
  return {
    schemaVersion: SCHEMA_VERSION,
    characterId: '',
    snapshotId: '',
    parentSnapshotId: null,
    createdAt: '',
    updatedAt: '',
    definition: {
      identity: { name: '', gender: '', occupation: '' },
      background: { text: '', ancestry: '', ancestrySubtype: '' },
      // Selection defaults match the first option in each list and the midpoint sliders.
      appearance: { description: '', traits: [], selections: { skinShade: 50, physique: 50, eyeColorIndex: 0, hairColorIndex: 0, hairStyleIndex: 0 } },
      personality: { primaryTone: '', secondaryTones: [], motivation: [], flaw: [] },
      world: { genre: '', genreVariation: '', name: '', lore: '', anchor: '' },
      narrative: {},
    },
    modules: {
      progression: { enabled: false, config: emptyProgressionConfig(), state: {} },
    },
    runtime: { enabled: false, state: {} },
    extensions: {},
  };
}

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const pick = (obj, keys) => Object.fromEntries(Object.entries(obj).filter(([k]) => !keys.includes(k)));

// Fill missing values from defaults and move unknown keys into `extensions`.
// Input may be a partial or legacy-shaped object; output is always a full canonical shape.
export function normalizeRecord(input) {
  const src = isObject(input) ? input : {};
  const base = createDraft();
  const extensions = { ...(isObject(src.extensions) ? src.extensions : {}) };

  const unknownRoot = pick(src, KNOWN.root);
  if (Object.keys(unknownRoot).length) extensions.root = unknownRoot;

  const def = isObject(src.definition) ? src.definition : {};
  const unknownDef = pick(def, KNOWN.definition);
  if (Object.keys(unknownDef).length) extensions.definition = unknownDef;

  const section = (name, keys, fallback) => {
    const s = isObject(def[name]) ? def[name] : {};
    const unknown = pick(s, keys);
    if (Object.keys(unknown).length) extensions[`definition.${name}`] = unknown;
    return { ...fallback, ...Object.fromEntries(Object.entries(s).filter(([k]) => keys.includes(k))) };
  };

  const prog = isObject(src.modules) && isObject(src.modules.progression) ? src.modules.progression : {};
  const progConfig = isObject(prog.config) ? prog.config : {};
  const unknownProgConfig = pick(progConfig, KNOWN.progressionConfig);
  if (Object.keys(unknownProgConfig).length) extensions['modules.progression.config'] = unknownProgConfig;
  const baseConfig = emptyProgressionConfig();
  const config = {
    ...baseConfig,
    ...Object.fromEntries(Object.entries(progConfig).filter(([k]) => KNOWN.progressionConfig.includes(k))),
  };
  config.hp = { ...baseConfig.hp, ...(progConfig.hp || {}) };
  config.mp = { ...baseConfig.mp, ...(progConfig.mp || {}) };
  config.stamina = { ...baseConfig.stamina, ...(progConfig.stamina || {}) };
  config.exp = { ...baseConfig.exp, ...(progConfig.exp || {}) };
  config.level = { ...baseConfig.level, ...(progConfig.level || {}) };
  config.inventory = { ...baseConfig.inventory, ...(progConfig.inventory || {}) };
  config.surfacing = { ...baseConfig.surfacing, ...(progConfig.surfacing || {}) };

  const record = {
    schemaVersion: src.schemaVersion ?? SCHEMA_VERSION,
    characterId: typeof src.characterId === 'string' ? src.characterId : '',
    snapshotId: typeof src.snapshotId === 'string' ? src.snapshotId : '',
    parentSnapshotId: typeof src.parentSnapshotId === 'string' ? src.parentSnapshotId : null,
    createdAt: typeof src.createdAt === 'string' ? src.createdAt : '',
    updatedAt: typeof src.updatedAt === 'string' ? src.updatedAt : '',
    definition: {
      identity: section('identity', KNOWN.identity, base.definition.identity),
      background: section('background', KNOWN.background, base.definition.background),
      appearance: section('appearance', KNOWN.appearance, base.definition.appearance),
      personality: section('personality', KNOWN.personality, base.definition.personality),
      world: section('world', KNOWN.world, base.definition.world),
      narrative: isObject(def.narrative) ? def.narrative : {},
    },
    modules: {
      progression: {
        enabled: Boolean(prog.enabled),
        config,
        state: isObject(prog.state) ? prog.state : {},
      },
    },
    runtime: { enabled: Boolean(isObject(src.runtime) && src.runtime.enabled), state: isObject(src.runtime) && isObject(src.runtime.state) ? src.runtime.state : {} },
    extensions,
  };
  return record;
}

// Returns a list of human-readable problems. An empty list means the record is complete and valid.
export function validateRecord(record) {
  const errors = [];
  const r = normalizeRecord(record);
  const id = r.definition.identity;
  const w = r.definition.world;
  const p = r.definition.personality;
  const a = r.definition.appearance;
  const cfg = r.modules.progression.config;

  if (r.schemaVersion !== SCHEMA_VERSION) errors.push(`Unsupported schema version ${r.schemaVersion} (expected ${SCHEMA_VERSION}).`);
  if (!r.characterId) errors.push('Missing characterId.');
  if (!r.snapshotId) errors.push('Missing snapshotId.');
  if (!id.name.trim()) errors.push('Character name is required.');
  if (!id.gender.trim()) errors.push('Gender identity is required.');
  if (!id.occupation.trim()) errors.push('Occupation is required.');
  if (!w.genre) errors.push('Genre is required.');
  if (!p.primaryTone) errors.push('Primary tone is required.');
  if (!Array.isArray(a.traits) || a.traits.length === 0) errors.push('At least one distinguishing trait is required.');
  if (!Array.isArray(cfg.components) || cfg.components.some(c => !PROGRESSION_COMPONENTS.includes(c))) errors.push('Progression components contain an unknown entry.');
  if (!SURFACING_MODES.includes(cfg.surfacing.mode)) errors.push(`Surfacing mode must be one of: ${SURFACING_MODES.join(', ')}.`);
  if (cfg.surfacing.mode === 'Custom' && !cfg.surfacing.customBehavior.trim()) errors.push('Custom surfacing needs a behaviour description.');
  if (!EXP_CURVE_NAMES.includes(cfg.exp.curve)) errors.push(`EXP curve must be one of: ${EXP_CURVE_NAMES.join(', ')}.`);
  return errors;
}

// Assigns identity and lineage to a draft that is about to be saved as a new snapshot.
// Existing characterId is kept; a new snapshotId is always issued.
export function newSnapshot(draft, { now = new Date().toISOString(), idFactory = () => crypto.randomUUID() } = {}) {
  const r = normalizeRecord(draft);
  const characterId = r.characterId || idFactory();
  return {
    ...r,
    characterId,
    snapshotId: idFactory(),
    parentSnapshotId: r.snapshotId || null,
    createdAt: r.createdAt || now,
    updatedAt: now,
  };
}
