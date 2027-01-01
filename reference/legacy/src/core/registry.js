// Module registry: records module descriptors, checks them, and answers availability questions.
// Registration does not run module code. Lifecycle hooks are only called when a module is enabled for a character.

const ID_PATTERN = /^[a-z][a-z0-9-]*$/;
const HOOKS = ['validate', 'initialize', 'contributeToPrompt'];

// Pure check of a descriptor. Returns a list of problems; empty means valid.
export function validateDescriptor(d) {
  const errors = [];
  if (!d || typeof d !== 'object') return ['Descriptor must be an object.'];
  if (typeof d.id !== 'string' || !ID_PATTERN.test(d.id)) errors.push('id must be lowercase letters, digits and hyphens, starting with a letter.');
  if (!Number.isInteger(d.version) || d.version < 1) errors.push('version must be a whole number of at least 1.');
  if (typeof d.title !== 'string' || !d.title.trim()) errors.push('title is required.');
  if (!Array.isArray(d.dependencies) || d.dependencies.some(x => typeof x !== 'string')) errors.push('dependencies must be a list of module ids.');
  if (!Array.isArray(d.ownedPaths) || d.ownedPaths.some(x => typeof x !== 'string' || !x.trim())) errors.push('ownedPaths must be a list of non-empty paths.');
  if (d.defaults !== undefined && (d.defaults === null || typeof d.defaults !== 'object' || Array.isArray(d.defaults))) errors.push('defaults must be an object when given.');
  for (const hook of HOOKS) {
    if (d[hook] !== undefined && typeof d[hook] !== 'function') errors.push(`${hook} must be a function when given.`);
  }
  if (Array.isArray(d.dependencies) && d.dependencies.includes(d.id)) errors.push('a module cannot depend on itself.');
  return errors;
}

const overlaps = (a, b) => a === b || a.startsWith(`${b}.`) || b.startsWith(`${a}.`);

export function createRegistry() {
  const modules = new Map();

  return {
    // Adds a descriptor if it is valid, has a unique id, and does not claim data owned by another module.
    register(descriptor) {
      const errors = validateDescriptor(descriptor);
      if (errors.length) return { ok: false, errors };
      if (modules.has(descriptor.id)) return { ok: false, errors: [`Module "${descriptor.id}" is already registered.`] };
      for (const other of modules.values()) {
        const clash = descriptor.ownedPaths.find(p => other.ownedPaths.some(q => overlaps(p, q)));
        if (clash) return { ok: false, errors: [`Path "${clash}" is already owned by module "${other.id}".`] };
      }
      modules.set(descriptor.id, Object.freeze({ ...descriptor, ownedPaths: Object.freeze([...descriptor.ownedPaths]), dependencies: Object.freeze([...descriptor.dependencies]) }));
      return { ok: true };
    },

    has(id) {
      return modules.has(id);
    },

    get(id) {
      return modules.get(id) || null;
    },

    list() {
      return [...modules.values()];
    },

    // Checks that every declared dependency is registered. Enablement can only proceed when this passes.
    checkDependencies(id) {
      const mod = modules.get(id);
      if (!mod) return { ok: false, errors: [`Module "${id}" is not registered.`] };
      const missing = mod.dependencies.filter(dep => !modules.has(dep));
      return missing.length
        ? { ok: false, errors: [`Module "${id}" needs: ${missing.join(', ')}.`] }
        : { ok: true };
    },
  };
}
