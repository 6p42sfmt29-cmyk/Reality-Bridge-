// Personality and background options: tones, modifiers, motivations, flaws, ancestries and subtypes.
// Option lists are moved verbatim from the single-file build. The "Custom" ancestry opens free text.

export const PRIMARY_TONES = [
            'Comedic', 'Romantic', 'Dramatic', 'Intimate',
            'Tense', 'Melancholic', 'Hard Boiled', 'Technologically Driven', 'Apocalyptic',
            'Whimsical', 'Ominous', 'Earnest', 'Wry'
        ];

export const SECONDARY_MODIFIERS = [
            'Dark Humor', 'Gallows Comedy', 'Noir Fatalism', 'Gritty',
            'Surreal', 'Cynical', 'Jaded', 'Defiant', 'Visceral',
            'Enchanted', 'Uncanny', 'Heroic'
        ];

export const MOTIVATIONS = ['Revenge', 'Redemption', 'Wealth', 'Knowledge', 'Love', 'Survival', 'Power', 'Belonging', 'Freedom', 'Duty'];

export const FLAWS = ['Pride', 'Greed', 'Paranoia', 'Recklessness', 'Cowardice', 'Vanity', 'Secrecy', 'Loyal to a Fault', 'Impatience', 'Self-Doubt'];

export const ANCESTRIES = ['Human', 'Elf', 'Dwarf', 'Halfling', 'Half-Orc', 'Tiefling', 'Gnome', 'Hybrid', 'Synthetic', 'Augmented', 'Custom'];

export const ANCESTRY_SUBTYPES = {
            'Elf': ['High Elf', 'Wood Elf', 'Dark Elf'],
            'Dwarf': ['Hill Dwarf', 'Mountain Dwarf', 'Duergar'],
            'Halfling': ['Lightfoot', 'Stout', 'Ghostwise'],
            'Gnome': ['Forest Gnome', 'Rock Gnome', 'Deep Gnome'],
            'Tiefling': ['Infernal', 'Abyssal', 'Feral'],
            'Augmented': ['Cybernetic', 'Biotech', 'Prosthetic'],
            'Synthetic': ['Android', 'Constructed', 'Uplifted']
        };

export const CUSTOM_ANCESTRY = 'Custom';

// Subtypes offered for an ancestry. Empty when the ancestry has none, or is custom text.
export const ancestrySubtypesFor = (ancestry) => (ancestry === CUSTOM_ANCESTRY ? [] : (ANCESTRY_SUBTYPES[ancestry] || []));

const includesAll = (list, options) => list.every(v => options.includes(v));

// Checks the choices against the option lists. Empty list means no problems.
// Free-text ancestry is allowed. A subtype is only allowed for a known ancestry that has subtypes.
export const validatePersonality = (record) => {
  const errors = [];
  const d = record.definition;
  if (d.personality.primaryTone && !PRIMARY_TONES.includes(d.personality.primaryTone)) errors.push('Primary tone is not a known option.');
  if (!includesAll(d.personality.secondaryTones, SECONDARY_MODIFIERS)) errors.push('Secondary tones contain an unknown option.');
  if (!includesAll(d.personality.motivation, MOTIVATIONS)) errors.push('Motivation contains an unknown option.');
  if (!includesAll(d.personality.flaw, FLAWS)) errors.push('Flaw contains an unknown option.');
  const sub = d.background.ancestrySubtype;
  if (sub && !ancestrySubtypesFor(d.background.ancestry).includes(sub)) errors.push('Ancestry subtype does not belong to this ancestry.');
  return errors;
};
