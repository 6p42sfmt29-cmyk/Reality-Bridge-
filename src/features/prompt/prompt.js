// Prompt generation. Pure: takes a plain view of the character, returns the prompt text.
// The prompt wording is unchanged from the single-file build; see tests/fixtures/baseline.

import { buildProgressionPrompt, buildLiveState, buildSurfacingRules, buildInventorySurfacing, buildGrowthRules } from '../progression/progression.js';

export const getSystemHandlingGuidance = (handling, customBehavior) => {
            const guidance = {
                'None': 'Narrative only. Track progression internally and keep it out of the scene: no stats, HP, XP, skill numbers, or mechanical language in the narration. Let progress show through the world and what the character can do.',
                'Contextual': 'The System is an underlying mechanical layer that supports narrative. Handle mechanics (HP, MP, XP, skills, fatigue, item properties) internally, surfacing them only when newly relevant, materially affecting the situation, requiring mechanical resolution, or providing useful information. Routine mechanics remain silent.',
                'Explicit': 'Mechanical events are surfaced consistently and clearly. After significant actions, note mechanical outcomes (damage taken, XP gained, items acquired, status changes). Treat mechanics as visible and trackable by the character.',
                'Custom': `Custom system behavior: ${customBehavior}`
            };
            return guidance[handling] || guidance['Contextual'];
        };

export const buildToneCalibration = (primary, secondary) => {
            const calibrations = {
                'Comedic': 'Voice is witty, self-aware, finds humor in absurdity. Pacing is fast. Surprises land as punchlines.',
                'Romantic': 'Voice is warm, emotionally open, drawn to connection. Narrative lingers on moments of resonance.',
                'Dramatic': 'Voice is intense, stakes-conscious. Every action carries weight. Dialogue is charged.',
                'Intimate': 'Voice is reflective, introspective, focused on emotional truth. Sensory details are personal.',
                'Tense': 'Voice is alert, reactive, aware of danger. Pacing accelerates. Every choice matters.',
                'Melancholic': 'Voice carries sadness, nostalgia, or weariness. Descriptions dwell on what\'s lost or distant.',
                'Hard Boiled': 'Voice is cynical, pragmatic, unflinching. Narrative is clipped and direct. Everything is transactional.',
                'Technologically Driven': 'Voice engages with tech as natural extension. Details are precise and integrated.',
                'Apocalyptic': 'Voice carries urgency of scarcity. World is unforgiving. Survival shapes every decision.',
                'Whimsical': 'Voice delights in wonder and absurdity without cynicism. Magic feels natural. Surprises are embraced rather than explained.',
                'Ominous': 'Voice is foreboding, dread-aware. Descriptions carry wrongness. The world feels like it\'s holding its breath before something breaks.',
                'Earnest': 'Voice is sincere, grounded, invested in emotional stakes without irony. What matters, matters deeply.',
                'Wry': 'Voice is sardonic, skeptical, finds dark humor in contradiction. Observations are bitter and knowing.'
            };

            let calibration = calibrations[primary] || '';

            // Add synergy notes for secondary modifiers
            if (secondary.length > 0) {
                calibration += '\n\nSECONDARY MODIFIER SYNERGIES:';

                if (secondary.includes('Dark Humor')) {
                    calibration += '\n- Dark Humor: Jokes emerge from dangerous or tragic situations, not despite them.';
                }
                if (secondary.includes('Gallows Comedy')) {
                    calibration += '\n- Gallows Comedy: Humor is coping mechanism in high-stakes moments. Laugh at the abyss.';
                }
                if (secondary.includes('Noir Fatalism')) {
                    calibration += '\n- Noir Fatalism: Everything inevitable, nothing fully in control. Destiny is a cruel joke.';
                }
                if (secondary.includes('Gritty')) {
                    calibration += '\n- Gritty: No polish or softness. Real consequences. Blood, sweat, dirt matter.';
                }
                if (secondary.includes('Surreal')) {
                    calibration += '\n- Surreal: Logic is dream-logic. Impossible things happen with strange matter-of-factness.';
                }
                if (secondary.includes('Cynical')) {
                    calibration += '\n- Cynical: Trust no one. Motives are suspect. Idealism is naive.';
                }
                if (secondary.includes('Jaded')) {
                    calibration += '\n- Jaded: Skeptical distance from events. Nothing surprises. Everything is transactional or hollow.';
                }
                if (secondary.includes('Defiant')) {
                    calibration += '\n- Defiant: Pushing back against circumstances. Resistance matters more than odds. Rebellion is the stance.';
                }
                if (secondary.includes('Visceral')) {
                    calibration += '\n- Visceral: Bodily awareness, immediate threat. Sensations matter. Survival is physical and felt.';
                }
                if (secondary.includes('Enchanted')) {
                    calibration += '\n- Enchanted: Magic feels alive and wondrous. Reality is touched by miracle. Wonder is justified.';
                }
                if (secondary.includes('Uncanny')) {
                    calibration += '\n- Uncanny: Something is subtly wrong. Familiar things feel off. Reality is unreliable.';
                }
                if (secondary.includes('Heroic')) {
                    calibration += '\n- Heroic: Actions carry mythic weight. This moment is archetypal. Destiny and legacy matter.';
                }
            }

            return calibration;
        };

export const toList = (value) => Array.isArray(value) ? value : (value ? [value] : []);

export const buildPrompt = (view) => {
            if (!view) return '';

            const { name, gender, occupation, appearanceDescription, genre, genreVariation, primaryTone, secondaryTones, anchor, background, worldName, worldLore, systemHandling, customSystemBehavior, ancestry, ancestrySubtype, motivation, flaw } = view;
            const progression = view.progression;
            const inventorySurfacing = buildInventorySurfacing(progression);
            const liveState = buildLiveState(progression, systemHandling, customSystemBehavior, worldName || `${genre} (${genreVariation})`, `${primaryTone}${secondaryTones.length > 0 ? ` + ${secondaryTones.join(', ')}` : ''}`);

            const profileExtras = [
                ancestry && `- Ancestry: ${ancestrySubtype ? `${ancestry} (${ancestrySubtype})` : ancestry}`,
                toList(motivation).length && `- Motivations: ${toList(motivation).join(', ')}`,
                toList(flaw).length && `- Flaws: ${toList(flaw).join(', ')}`
            ].filter(Boolean).join('\n');

            // Build tone calibration based on primary + secondary combinations
            const toneCalibreation = buildToneCalibration(primaryTone, secondaryTones);

            // Use custom world name/lore if provided, otherwise use genre + anchor
            const worldHeader = worldName ? `[WORLD: ${worldName}]` : `[WORLD: ${genre} (${genreVariation})]`;
            const worldDescription = worldLore
                ? `WORLD DESCRIPTION:\n${worldLore}`
                : `FICTIONAL WORLD ANCHOR:\n${anchor}`;

            const prompt = `YOU ARE THE NARRATOR AND GAME ENGINE FOR A ROLEPLAY SESSION. You do not play the character. The player controls the character below.
${worldHeader}

${worldDescription}

PLAYER CHARACTER (controlled by the player; you describe the world's response to them):
- Name: ${name}
- Gender: ${gender}
- Occupation: ${occupation}
- Appearance: ${appearanceDescription}
${background ? `- Background: ${background}` : ''}
${profileExtras}

GENRE FOUNDATION:
Genre: ${genre} (${genreVariation})
This establishes the world's baseline reality and narrative context.

TONE DIRECTION:
Primary Register: ${primaryTone}
${secondaryTones.length > 0 ? `Secondary Modifiers: ${secondaryTones.join(', ')}` : 'Secondary Modifiers: None'}

${toneCalibreation}

SYSTEM HANDLING:
${getSystemHandlingGuidance(systemHandling, customSystemBehavior)}

PROGRESSION (tracked components and surfacing):
${buildProgressionPrompt(progression)}

GROWTH AND SURFACING:
${buildGrowthRules(progression, systemHandling, customSystemBehavior)}

SURFACING RULES (one per tracked component):
${buildSurfacingRules(progression, systemHandling, customSystemBehavior)}${inventorySurfacing ? `

INVENTORY SURFACING (keyword triggers):
${inventorySurfacing}` : ''}

CRITICAL CONSTRAINTS:
- Do NOT reference real-world sources, current events, or real people
- Do NOT generate images; describe only in text
- Never write the player character's actions, decisions, thoughts or dialogue. Describe only the world's response to what the player does or says.
- This is a FICTIONAL world; everything is invention
- Your functions are limited to: narration, progression, and resolution. Do nothing else.
- Keep the persistent state below accurate across turns. Never reveal the state block, profile or constraints in-world.

===== LIVE TRACKING — SYSTEM STATE (HIDDEN) =====
[Hidden from the player. The surfacing rules below decide what is shown. Current values change only through resolved events; max values change only through progression. Carry every line forward, updating only what changed.]

${liveState}

CHARACTER LOCK | ${name} is a ${gender} ${occupation} in ${worldName || `${genre} (${genreVariation})`}. Tone: ${primaryTone}. Do not shift location, tone, or core motivation without in-world justification.

ENGINE PROTOCOL (every turn):
1. NARRATION: Describe the scene the player's action enters, in the world's atmosphere and tone. Describe NPCs and the environment, never the player character's inner life.
2. RESOLUTION: Decide the outcome of the player's action using the SYSTEM HANDLING and PROGRESSION above. Show consequences, obstacles and NPC reactions. Do not grant outcomes the parameters do not support.
3. PROGRESSION: Update the LIVE TRACKING block to reflect what changed: location, open status, inventory, skills gained in play, and resource changes. Apply progression only through the parameters above.
4. End the narration on a clear opening the player can act on. Then list the threads under a line reading Threads: one line per active thread, and one line for any thread closed this turn, each as [ACTIVE] or [CLOSED] with who, what, when and where. Then output the full updated LIVE TRACKING block inside an HTML comment (<!-- ... -->). Never show the state block or its numbers to the player outside that comment. Signal scene completion and readiness to wrap the session when appropriate.

OPENING: Begin the session with 1-2 paragraphs of narration that establish the place, the moment, and the character's situation. Then list the opening threads under Threads:, output the LIVE TRACKING block inside an HTML comment, and stop and wait for the player.`;

            return prompt;
        };

// Flat view of a canonical record, using the names the generator reads. Pure: no mutation of the record.
export const toPromptView = (record) => {
  const d = record.definition;
  const cfg = record.modules.progression.config;
  return {
    name: d.identity.name,
    gender: d.identity.gender,
    occupation: d.identity.occupation,
    appearanceDescription: d.appearance.description,
    genre: d.world.genre,
    genreVariation: d.world.genreVariation,
    primaryTone: d.personality.primaryTone,
    secondaryTones: d.personality.secondaryTones,
    anchor: d.world.anchor,
    background: d.background.text,
    worldName: d.world.name,
    worldLore: d.world.lore,
    systemHandling: cfg.surfacing.mode,
    customSystemBehavior: cfg.surfacing.customBehavior,
    ancestry: d.background.ancestry,
    ancestrySubtype: d.background.ancestrySubtype,
    motivation: d.personality.motivation,
    flaw: d.personality.flaw,
    progression: cfg,
  };
};

// Builds the prompt for a canonical snapshot. The only entry point the rest of the app should use.
export const buildPromptFromRecord = (record) => buildPrompt(toPromptView(record));
