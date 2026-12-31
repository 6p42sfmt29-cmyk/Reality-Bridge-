// Progression rules and prompt text. Moved verbatim from the single-file build, then:
//  - legacy key "classSkills" renamed to "classCapabilities" (canonical name)
// Pure functions of the progression configuration. No DOM.

export const FIVE_E_THRESHOLDS = [0, 0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000];

export const EXP_CURVES = {
            'Steady': { hint: 'Every level costs the same: 1000 EXP.', total: (L) => 1000 * (L - 1) },
            'Accelerating': { hint: 'Each level costs more than the last: 500, 1000, 1500 and so on.', total: (L) => 250 * (L - 1) * L },
            'Doubling': { hint: 'Each level costs twice the last, starting at 500.', total: (L) => 500 * (2 ** (L - 1) - 1) },
            'D&D 5E': { hint: 'The standard 5E XP table, capped at level 20.', total: (L) => FIVE_E_THRESHOLDS[Math.min(L, 20)] },
            'Custom': { hint: 'Enter the total EXP for each level yourself.', total: null }
        };

export const parseCustomCurve = (text) => (text || '').split(/[,\s]+/).filter(Boolean).map(Number).filter(n => Number.isFinite(n) && n >= 0);

export const expTotalAt = (exp, level) => {
            const name = exp.curve || 'Steady';
            if (name === 'Custom') {
                const list = parseCustomCurve(exp.custom);
                if (!list.length) return EXP_CURVES.Steady.total(level);
                if (level <= 1) return 0;
                return list[Math.min(level - 2, list.length - 1)];
            }
            return (EXP_CURVES[name] || EXP_CURVES.Steady).total(level);
        };

export const startExpOf = (p) => expTotalAt(p.exp, parseInt(p.level.start, 10) || 1);

export const buildExpTable = (exp) => {
            const parts = [];
            for (let L = 2; L <= 10; L++) parts.push(`${L}: ${expTotalAt(exp, L)}`);
            return parts.join(', ');
        };

export const statOr = (s, key, fallback) => (s[key] !== undefined ? s[key] : fallback);

export const RESOURCE_DEFAULTS = { hp: 10, mp: 0, stamina: 10 };

export const resourceGain = (p, key) => {
            const g = parseFloat(p[key].gain);
            return Number.isFinite(g) ? g : 0;
        };

export const resourceMax = (p, key) => {
            const b = parseFloat(p[key].max);
            const base = Number.isFinite(b) ? b : RESOURCE_DEFAULTS[key];
            return base + resourceGain(p, key) * ((parseInt(p.level.start, 10) || 1) - 1);
        };

export const STAT_BLOCKS = {
            'Basic RPG': {
                stats: 'Strength 5, Agility 5, Endurance 5, Wits 5, Charm 5 (scale 1 to 10)',
                components: ['HP', 'Stamina', 'MP', 'EXP', 'Level'],
                derive: (s) => ({ hp: 10 + 2 * statOr(s, 'endurance', 5), stamina: 2 * statOr(s, 'endurance', 5), mp: 2 * statOr(s, 'wits', 5) }),
                gain: () => ({ hp: 5, stamina: 2, mp: 2 }),
                expRule: 'completing scenes and overcoming obstacles',
                expCurve: 'Steady',
                resolution: 'Resolve uncertain actions with 2d6 plus the relevant stat: 10 or more succeeds, 7 to 9 succeeds at a cost, 6 or less fails. Stamina is physical exertion, drawn down by Endurance-based actions. MP is mental and arcane, drawn down by Wits-based actions.'
            },
            'D&D 5E': {
                stats: 'STR 15 (+2), DEX 14 (+2), CON 13 (+1), INT 12 (+1), WIS 10 (+0), CHA 8 (-1)',
                components: ['HP', 'EXP', 'Level', 'Class Capabilities'],
                derive: (s) => ({ hp: 10 + Math.floor((statOr(s, 'con', 10) - 10) / 2) }),
                gain: (s) => ({ hp: 5 + Math.floor((statOr(s, 'con', 10) - 10) / 2) }),
                expRule: 'combat, quests and roleplay milestones',
                expCurve: 'D&D 5E',
                resolution: 'Resolve uncertain actions with d20 plus the relevant modifier against a DC set by the scene. Use the 5E rules for saves, advantage and disadvantage.'
            },
            'Apocalyptic / Sci-Fi': {
                stats: 'Grit 3, Reflex 3, Wits 2, Tech 2, Presence 1 (scale 1 to 5)',
                components: ['HP', 'Stamina', 'Inventory'],
                derive: (s) => ({ hp: 10 + 2 * statOr(s, 'grit', 3), stamina: 6 + statOr(s, 'grit', 3) }),
                gain: () => ({ hp: 2, stamina: 1 }),
                expRule: '',
                expCurve: 'Steady',
                resolution: 'Resolve uncertain actions with 2d6 plus the relevant stat: 10 or more succeeds, 7 to 9 succeeds with a cost or a worsened situation, 6 or less fails and the situation turns against the character.'
            }
        };

export const resourceLine = (p, label, key) => {
            const max = resourceMax(p, key);
            const gain = resourceGain(p, key);
            return `- ${label}: current ${max}, max ${max} at level ${parseInt(p.level.start, 10) || 1}${gain ? `, rises ${gain} per level` : ''}`;
        };

export const buildProgressionPrompt = (p) => {
            const on = (c) => p.components.includes(c);
            const lines = [];
            if (on('Stats') && p.statBlock && STAT_BLOCKS[p.statBlock]) lines.push(`- Stat block: ${p.statBlock}. ${STAT_BLOCKS[p.statBlock].resolution}`);
            if (on('Stats') && p.stats) lines.push(`- Stats: ${p.stats}`);
            if (on('HP')) lines.push(resourceLine(p, 'HP', 'hp'));
            if (on('MP')) lines.push(resourceLine(p, 'MP', 'mp'));
            if (on('Stamina')) lines.push(resourceLine(p, 'Stamina', 'stamina'));
            if (on('EXP')) lines.push(`- EXP: start ${startExpOf(p)}${p.exp.rule ? `, earned by ${p.exp.rule}` : ''}`);
            if (on('EXP')) lines.push(`- EXP curve: ${p.exp.curve || 'Steady'}. Total EXP to reach each level: ${buildExpTable(p.exp)}`);
            if (on('Level')) lines.push(`- Level: start ${p.level.start || '1'}`);
            if (on('Class Capabilities')) lines.push(`- Class capabilities: ${(p.classCapabilities || 'not yet defined').replace(/\.$/, '')}. No skills are set at creation; skills are gained in play.`);
            if (on('Inventory')) lines.push(`- Inventory: starting items ${p.inventory.items || 'none'}${p.inventory.limit ? `, carrying limit ${p.inventory.limit}` : ''}`);
            return lines.length ? lines.join('\n') : 'No progression tracked. Let mechanics emerge naturally from narrative.';
        };

export const SURFACE_SHOW = { None: 'hidden', Contextual: 'on change', Explicit: 'after significant actions', Custom: 'custom' };

export const STATE_LABEL = { HP: 'HP', MP: 'MP', Stamina: 'STAMINA', EXP: 'EXP', Level: 'LEVEL', Stats: 'STATS', 'Class Capabilities': 'CAPABILITIES', Inventory: 'INVENTORY' };

export const SHOW_WHEN = {
            HP: 'it changes materially or reaches a critical level',
            MP: 'it changes materially or reaches a critical level',
            Stamina: 'it runs low during exertion',
            EXP: 'it is awarded in a way the player would notice',
            Level: 'it advances',
            Stats: 'a stat changes',
            'Class Capabilities': 'a new skill is gained in play',
            Inventory: 'a trigger in the Inventory Surfacing rules fires'
        };

export const buildLiveState = (p, handling, customBehavior, worldLabel, toneLabel) => {
            const on = (c) => p.components.includes(c);
            const show = SURFACE_SHOW[handling] || 'hidden';
            const tag = (text) => `${text} | show: ${show}`;
            const pool = (label, key) => {
                const max = resourceMax(p, key);
                const gain = resourceGain(p, key);
                return tag(`${label} | current: ${max} | max: ${max}${gain ? ` (+${gain} per level)` : ''}`);
            };
            const lines = [`WORLD | ${worldLabel}`, 'LOCATION | [Current location — update each turn]', `TONE | ${toneLabel}`];

            if (on('Stats') && p.stats) lines.push(tag(`STATS | ${p.stats}`));
            if (on('HP')) lines.push(pool('HP', 'hp'));
            if (on('MP')) lines.push(pool('MP', 'mp'));
            if (on('Stamina')) lines.push(pool('STAMINA', 'stamina'));
            if (on('EXP')) lines.push(tag(`EXP | current: ${startExpOf(p)} | next level at: ${expTotalAt(p.exp, (parseInt(p.level.start, 10) || 1) + 1)}`));
            if (on('Level')) lines.push(tag(`LEVEL | current: ${p.level.start || '1'}`));
            if (on('Class Capabilities')) {
                if (p.classCapabilities) lines.push(tag(`CAPABILITIES | ${p.classCapabilities}`));
                lines.push(tag('SKILLS | none yet; add each skill when it is gained in play'));
            }
            if (on('Inventory')) lines.push(tag(`INVENTORY | ${p.inventory.items || '[empty]'}${p.inventory.limit ? ` | limit: ${p.inventory.limit}` : ''}`));

            lines.push('THREADS | [Up to 5 entries: ACTIVE or CLOSED | who | what | when | where. A thread closes when its outcome is resolved, shows as CLOSED for one turn, then is removed.]');
            return lines.join('\n');
        };

export const buildSurfacingRules = (p, handling, customBehavior) => {
            if (!p.components.length) return '- Nothing is tracked beyond threads. Let mechanics stay in the narrative.';
            return p.components.map(c => {
                const label = STATE_LABEL[c] || c;
                if (handling === 'Custom') return `- ${label}: ${customBehavior}`;
                if (handling === 'Explicit') return `- ${label}: after significant actions, state the change briefly as old to new.`;
                if (handling === 'Contextual') return `- ${label}: show only when ${SHOW_WHEN[c]}.`;
                if (c === 'Inventory') return '- INVENTORY: hidden until a keyword trigger fires. Then name the items in the narration, without counts or the limit.';
                return `- ${label}: hidden. Show its effects only through narration.`;
            }).join('\n');
        };

export const buildInventorySurfacing = (p) => {
            if (!p.components.includes('Inventory')) return '';
            return [
                '- Watch the player action and the narration for these keywords and close synonyms. Surface only what the trigger needs, then offer one set of choices.',
                '- ADD (find, pick up, take, loot, receive, gain): show the items added and the new count. Offer: Keep / Equip / Drop.',
                '- BUY (buy, purchase, pay for, shop): show the item and its price. Check the character can afford it. Offer: Buy / Haggle / Leave.',
                '- TRADE or SELL (sell, trade, barter, swap, pawn): list the matching items from INVENTORY. Offer: which items to give, and what to take in return.',
                '- DROP (drop, discard, leave behind, throw away): name the item. Offer: Drop it / Keep it.',
                '- CHECK (inventory, bag, pack, pockets, what do I have, look through): show the full INVENTORY with its limit. Offer: what the character does with it.',
                '- After the player chooses, resolve it in the narration, update INVENTORY in the hidden state, and say what changed. If the carrying limit would be exceeded, say so and offer what to drop.',
                '- Never list the full inventory unless the player checks it.'
            ].join('\n');
        };

export const buildGrowthRules = (p, handling, customBehavior) => {
            const on = (c) => p.components.includes(c);
            const rules = [];
            if (on('EXP')) rules.push(`- EXP is earned ${p.exp.rule ? `through ${p.exp.rule}` : 'through meaningful play'}. Record each award in the live block.`);
            if (on('Level')) rules.push('- Level advances when total EXP reaches the next threshold in the EXP table. Record the advance and reflect it in what the character can do.');
            if (on('Level') && (on('HP') || on('MP') || on('Stamina'))) rules.push('- Each Level advance raises max HP, MP and Stamina by their per-level gain, and may improve stats. Record every change in the live block.');
            if (on('Stats')) rules.push('- Stats change only through Level advances or major events. Record any change in the STATS line.');
            if (on('HP') || on('MP') || on('Stamina')) rules.push('- Resource current values change only through resolved events. Recovery comes from rest, time, or what the world provides.');
            if (on('Class Capabilities')) rules.push('- Skills are never set in advance. Add a skill to the SKILLS line only when the character gains it in play, and raise it only after repeated successful use under pressure. Class capabilities say what the class enables; they do not set skill levels.');
            if (on('Inventory')) rules.push('- Items enter or leave INVENTORY only through narrative events: finding, buying, using, losing, or giving. Respect the carrying limit if one is set.');
            if (rules.length) rules.push('- Set challenges the character can meet with effort. Success and failure should both move the state, so growth comes from play.');
            const surfacing = {
                None: 'Narrative only. Show growth through the world and the character: new capability, changed confidence, consequences. Never show numbers in the narration. The hidden state comment is the only place numbers appear.',
                Contextual: 'Surface a change only when it matters to the scene: a level-up, an item that changes the situation, a resource at a critical level.',
                Explicit: 'After significant actions, briefly note EXP gained, resource changes, and item changes.',
                Custom: `Follow the custom surfacing rule: ${customBehavior}`
            };
            rules.push(`- Surfacing: ${surfacing[handling] || surfacing.None}`);
            return rules.join('\n');
        };
