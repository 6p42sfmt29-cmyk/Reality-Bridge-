// Dashboard summary: the card that shows the character at a glance. Pure: reads a draft and returns what the card shows.
// The wording and row order follow the legacy card.
import { getEyeColorByIndex, getHairColorByIndex, getHairStyleByIndex, getSkinShadeLabel, getPhysiqueLabel } from '../appearance/appearance.js';
import { ANCESTRIES, CUSTOM_ANCESTRY } from '../personality/personality.js';

const list = (values) => (values && values.length ? values.join(', ') : '');

// Traits are listed alphabetically on the card. The prompt keeps the order they were entered in; that is not changed here.
export const dashboardAppearance = (selections, traits) => {
  const s = selections;
  const sorted = [...(traits || [])].sort();
  return `${getHairStyleByIndex(s.hairStyleIndex)} ${getHairColorByIndex(s.hairColorIndex)} hair, ${getEyeColorByIndex(s.eyeColorIndex)} eyes, ${getSkinShadeLabel(s.skinShade)} skin, ${getPhysiqueLabel(s.physique)} build.${sorted.length ? ` ${sorted.join(', ')}.` : ''}`;
};

// A known ancestry shows its subtype. Anything else is custom text, which is the ancestry itself.
export const ancestryText = (background) => {
  const a = background.ancestry || '';
  if (!a) return '';
  if (!ANCESTRIES.includes(a)) return a;
  return background.ancestrySubtype && a !== CUSTOM_ANCESTRY ? `${a} (${background.ancestrySubtype})` : a;
};

export const buildDashboard = (draft) => {
  const d = draft.definition;
  const { identity: id, world: w, personality: p, background: bg, appearance: a } = d;
  const cfg = draft.modules.progression.config;
  return {
    title: id.name.trim() || 'Unnamed character',
    sub: [id.gender, id.occupation].filter(Boolean).join(' · ') || 'No occupation yet',
    rows: [
      { k: 'Genre', v: w.genre ? (w.genreVariation ? `${w.genre} · ${w.genreVariation}` : w.genre) : '' },
      { k: 'Ancestry', v: ancestryText(bg) },
      { k: 'Appearance', v: dashboardAppearance(a.selections, a.traits), wide: true },
      { k: 'Tone', v: [p.primaryTone, list(p.secondaryTones)].filter(Boolean).join(' + '), wide: true },
      { k: 'Motivation', v: list(p.motivation) },
      { k: 'Flaw', v: list(p.flaw) },
      { k: 'Surfacing', v: cfg.surfacing.mode || 'None' },
      { k: 'Tracking', v: list(cfg.components), wide: true },
    ],
  };
};
