// Module descriptor for progression. Registering it declares what it owns; it does not run any code.
import { emptyProgressionConfig, validateRecord } from '../../core/schema.js';
import { buildProgressionPrompt } from './progression.js';

export const progressionDescriptor = {
  id: 'progression',
  version: 1,
  title: 'Progression',
  dependencies: [],
  ownedPaths: ['modules.progression'],
  defaults: { enabled: false, config: emptyProgressionConfig(), state: {} },
  // Checks only the progression part of a record. Full-record validation stays in core.
  validate: (record) => validateRecord(record).filter(e => /progression|surfacing|EXP curve/i.test(e)),
  // Receives a progression configuration and returns the prompt text for it.
  contributeToPrompt: (config) => buildProgressionPrompt(config),
};
