// Appearance: option lists, index-to-label lookups and the appearance sentence.
// The option lists and label bands are moved verbatim from the single-file build.

export const EYE_COLORS = [
            'Pale Blue', 'Steel Blue', 'Deep Blue', 'Gray', 'Bright Green',
            'Dark Green', 'Hazel', 'Brown', 'Dark Brown', 'Black', 'Amber', 'Violet'
        ];

export const HAIR_COLORS = [
            'Platinum Blonde', 'Golden Blonde', 'Ash Blonde', 'Jet Black', 'Dark Brown',
            'Chestnut', 'Copper Red', 'Fiery Red', 'Auburn', 'Silver', 'White', 'Gray'
        ];

export const HAIR_STYLES = [
            'Short Cropped', 'Shoulder-Length', 'Long', 'Shaved', 'Buzzed',
            'Curly', 'Wavy', 'Straight', 'Dreadlocks', 'Braided', 'Slicked Back', 'Wild/Unkempt'
        ];

export const getSkinShadeLabel = (value) => {
            value = parseInt(value);
            if (value < 20) return 'Very Fair';
            if (value < 40) return 'Fair';
            if (value < 60) return 'Medium';
            if (value < 80) return 'Olive/Tan';
            return 'Deep';
        };

export const getPhysiqueLabel = (value) => {
            value = parseInt(value);
            if (value < 20) return 'Lean';
            if (value < 40) return 'Slender';
            if (value < 60) return 'Average';
            if (value < 80) return 'Athletic';
            return 'Muscular';
        };

export const getEyeColorByIndex = (index) => {
            return EYE_COLORS[parseInt(index) % EYE_COLORS.length];
        };

export const getHairColorByIndex = (index) => {
            return HAIR_COLORS[parseInt(index) % HAIR_COLORS.length];
        };

export const getHairStyleByIndex = (index) => {
            return HAIR_STYLES[parseInt(index) % HAIR_STYLES.length];
        };

// Builds the appearance sentence from stored selections. Same wording as the single-file build.
// selections: { skinShade, physique, eyeColorIndex, hairColorIndex, hairStyleIndex } (numbers or numeric strings)
export const describeAppearance = (selections, traits) => {
  const hairStyle = getHairStyleByIndex(selections.hairStyleIndex);
  const hairColor = getHairColorByIndex(selections.hairColorIndex);
  const eyeColor = getEyeColorByIndex(selections.eyeColorIndex);
  return `${hairStyle} ${hairColor} hair, ${eyeColor} eyes, ${getSkinShadeLabel(selections.skinShade)} skin, ${getPhysiqueLabel(selections.physique)} build. ${traits.join(', ')}.`;
};
