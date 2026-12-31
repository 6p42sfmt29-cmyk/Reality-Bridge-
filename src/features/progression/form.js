// Progression form logic: option lists, stat-block presets, derived resources, EXP snapping and capability suggestions.
// Pure functions. Each one returns a config patch (or text) and never touches the DOM or the store.
// The option lists and parseStats are copied verbatim from the legacy build.
import { STAT_BLOCKS, expTotalAt } from './progression.js';

export const PROGRESSION_COMPONENT_OPTIONS = [
    { value: 'Stats', hint: 'Core attributes' },
    { value: 'HP', hint: 'Health' },
    { value: 'MP', hint: 'Magic or mana pool' },
    { value: 'Stamina', hint: 'Endurance and exertion' },
    { value: 'EXP', hint: 'Experience earned through play' },
    { value: 'Level', hint: 'Advancement tier' },
    { value: 'Class Capabilities', hint: 'What the class enables. Skills come from play.' },
    { value: 'Inventory', hint: 'Items and carried gear' }
];

export const SURFACING_OPTIONS = [
    { value: 'None', label: 'None', description: 'Pure narrative, no mechanics' },
    { value: 'Contextual', label: 'Contextual', description: 'System appears only when relevant' },
    { value: 'Explicit', label: 'Explicit', description: 'Mechanical events surfaced consistently' },
    { value: 'Custom', label: 'Custom', description: 'User-defined system behavior' }
];

export const CLASS_CAPABILITIES = {
    'Thief': 'Enables: moving unseen and slipping past guards. Opening locks and disarming traps. Reading a room for what is hidden. Working the underworld.',
    'Warrior': 'Enables: direct combat. Heavy weapons and armor. Holding a line under attack. Intimidation through presence in a fight.',
    'Mage': 'Enables: casting arcane spells. Studying and identifying magic. Channeling a focus. Reading ancient texts.',
    'Rogue': 'Enables: stealth and sabotage. Close-range attacks. Deception and poisons. Working contacts in the criminal world.',
    'Paladin': 'Enables: holy magic and divine smiting. Armored combat. Oath-bound protection. Calling on faith to resist fear.',
    'Bard': 'Enables: performance and persuasion. Lore and rumor gathering. Inspiring allies through song. Working a crowd.',
    'Ranger': 'Enables: ranged combat. Tracking and wilderness survival. Working with an animal companion. Navigating unmapped ground.',
    'Cleric': 'Enables: healing and protective magic. Turning the undead. Religious authority and sanctuary. Knowing the rites of the faith.',
    'Druid': 'Enables: nature magic. Shifting into animal forms. Speaking with beasts and plants. Reading weather and terrain.',
    'Sorcerer': 'Enables: innate spell power. Raw magical force. Bending spells under pressure. Sensing magic in others.',
    'Detective': 'Enables: investigation. Interrogation. Reading physical evidence. Working informants and the law.',
    'Hacker': 'Enables: breaking into systems. Writing and disrupting code. Reading networks and data trails. Working the digital underground.',
    'Soldier': 'Enables: disciplined combat. Field tactics and command. Weapons and armor. Endurance under fire.',
    'Pilot': 'Enables: piloting vehicles and craft. Navigation under pressure. Evasive maneuvers. Field repairs on engines.',
    'Explorer': 'Enables: mapping unknown ground. Surviving the wild. Reading terrain and landmarks. Finding paths others miss.',
    'Journalist': 'Enables: research and interviews. Reading people for the story. Finding sources. Writing persuasive accounts.',
    'Artist': 'Enables: creative work. Moving people through art. Forgery and copying. Noticing detail others miss.',
    'Survivor': 'Enables: scavenging and improvised tools. Enduring hardship. Spotting danger early. Living off the land.',
    'Mentor': 'Enables: teaching and guidance. Reading character. Calling on a network of trained people. Counseling under strain.',
    'Outlaw': 'Enables: evading the law. Hiding and fleeing. Intimidation and raids. Working smugglers and hideouts.',
    'Warlock': 'Enables: pact magic. Dark spells drawn from a patron. Bargaining with powers. Sensing what the patron wants.',
    'Alchemist': 'Enables: brewing and compounding. Identifying substances. Crafting potions and reagents. Improvising with chemistry.',
    'Medic': 'Enables: treating wounds and illness. Triage under pressure. Stabilizing the injured. Using medical supplies.',
    'Herbalist': 'Enables: identifying plants. Brewing remedies and poisons. Foraging. Knowing local folk healing.',
    'Merchant': 'Enables: appraising goods. Bargaining and trade. Working a supply network. Reading markets and buyers.'
};

export const LEVEL_OPTIONS = Array.from({ length: 20 }, (_, i) => String(i + 1));

export const parseStats = (text) => {
    const out = {};
    const re = /([A-Za-z]+)\s+(-?\d+)/g;
    let m;
    while ((m = re.exec(text || '')) !== null) out[m[1].toLowerCase()] = parseInt(m[2], 10);
    return out;
};

// Starting EXP always equals the threshold for the starting level. Stored as text, like the form fields.
export const snappedStartExp = (exp, level) => String(expTotalAt(exp, parseInt(level, 10) || 1));

// Capability text for an occupation, matched without regard to case. Null when there is no preset.
export const suggestCapabilities = (occupation) => {
  const wanted = (occupation || '').trim().toLowerCase();
  const key = Object.keys(CLASS_CAPABILITIES).find(k => k.toLowerCase() === wanted);
  return key ? CLASS_CAPABILITIES[key] : null;
};

// Max and gain values a stat block derives from a stats line. Only keys the block defines are included,
// so anything not derived keeps its current value when the patch is merged.
export const derivedResources = (blockName, statsText) => {
  const block = STAT_BLOCKS[blockName];
  if (!block) return null;
  const stats = parseStats(statsText);
  const d = block.derive ? block.derive(stats) : {};
  const g = block.gain ? block.gain(stats) : {};
  const out = {};
  for (const key of ['hp', 'stamina', 'mp']) {
    const patch = {};
    if (d[key] !== undefined) patch.max = String(d[key]);
    if (g[key] !== undefined) patch.gain = String(g[key]);
    if (Object.keys(patch).length) out[key] = patch;
  }
  return out;
};

// Choosing a stat block: fills the stats line, derives resources, adds the block's components (keeping
// the ones already ticked), sets the EXP curve, fills the EXP rule only if it is empty, and snaps starting EXP.
export const presetPatch = (config, name) => {
  const block = STAT_BLOCKS[name];
  if (!block) return { statBlock: '' };
  const exp = { ...config.exp, curve: block.expCurve };
  if (block.expRule && !config.exp.rule) exp.rule = block.expRule;
  exp.start = snappedStartExp(exp, config.level.start);
  return {
    statBlock: name,
    stats: block.stats,
    ...derivedResources(name, block.stats),
    components: [...new Set([...config.components, 'Stats', ...block.components])],
    exp,
  };
};

// The Recalculate button: works from the stats text as it stands, with the chosen stat block.
export const recalculatePatch = (config) => {
  if (!config.statBlock) return null;
  return derivedResources(config.statBlock, config.stats);
};
