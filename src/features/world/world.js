// World: genre spectrums, world anchors and the anchor lookup. Moved verbatim from the single-file build.
// Pure data and functions. The anchor text is part of the prompt and must not change without a documented decision.

export const GENRE_SPECTRUMS = {
            'Fantasy': ['Low Fantasy', 'High Fantasy', 'Dark Fantasy', 'Grimdark', 'Urban Fantasy'],
            'Sci-Fi': ['Low-Tech', 'Cyberpunk', 'High-Tech', 'Space Opera', 'Hard Sci-Fi'],
            'Noir': ['Hardboiled', 'Noir', 'Cozy Mystery', 'Pulp', 'Neon Noir'],
            'Horror': ['Psychological', 'Cosmic', 'Body Horror', 'Supernatural', 'Folk Horror'],
            'Contemporary': ['Grounded Realism', 'Magical Realism', 'Surreal', 'Dystopian', 'Utopian'],
            'Western': ['Classic Western', 'Revisionist', 'Weird West', 'Outlaw', 'Frontier'],
            'Steampunk': ['Victorian Tech', 'Industrial', 'Clockpunk', 'Gaslamp', 'Retrofuture'],
            'Post-Apocalyptic': ['Survival', 'Scavenging', 'Ruins', 'Wasteland', 'Neo-Civilization'],
            'Urban Fantasy': ['Street-Level', 'Hidden Magic', 'Integrated Magic', 'Underground', 'Corporate Magic']
        };

export const WORLD_ANCHORS = {
            // Fantasy variations
            'Fantasy-Low Fantasy': 'A tavern built into weathered stone, firelight catching on worn wood and brass. The air carries woodsmoke and ale. Outside, the night holds the weight of old mountains.',
            'Fantasy-High Fantasy': 'Towering spires pierce clouds of elemental magic. Grand keeps anchor themselves on floating islands. The very air thrums with ancient power, and the laws of nature bow to those who know the words.',
            'Fantasy-Dark Fantasy': 'The land bears scars—blackened forests, corrupted waters, ruins of what once was grand. Magic feels wrong here, twisted. Survival means understanding that darkness has rules too.',
            'Fantasy-Grimdark': 'There is no salvation here. Mud, blood, and broken promises. The strong prey on the weak without pretense. Magic, if it exists, demands a price written in agony.',
            'Fantasy-Urban Fantasy': 'The street thrums with layered energy — modern neon signs reflecting off wet pavement, beneath them the older architecture where magic seeps through older foundations. The hum of the city underlies everything.',

            // Sci-Fi variations
            'Sci-Fi-Low-Tech': 'Analog and mechanical. Wires and gears. The technology works because people understand it, fix it, build it. There is a simplicity to systems that fail visibly.',
            'Sci-Fi-Cyberpunk': 'Screens bleed holographic light across wet concrete. The air tastes like ozone and spent energy. Corporate logos flicker in the rain. Somewhere above, the sky glows neon; down here, the shadows are deeper.',
            'Sci-Fi-High-Tech': 'Sleek surfaces and invisible networks. Quantum processors hum in the background. Technology so advanced it appears seamless, intuitive, almost organic. Reality bends to computational will.',
            'Sci-Fi-Space Opera': 'Stars stretch infinitely across black velvet. Space stations hum with the commerce of a thousand worlds. Here, empires rise and fall, and a single ship can change the course of galaxies.',
            'Sci-Fi-Hard Sci-Fi': 'Every technology obeys the laws of physics. No faster-than-light shortcuts. No magic dressing. Just human ingenuity pressed against the cold mathematics of the universe.',

            // Noir variations
            'Noir-Hardboiled': 'Rain slicks the alley. A single streetlight casts everything in shadow and amber. The sound of distant jazz leaks from a bar somewhere. Every reflection hides something you don\'t want to know.',
            'Noir-Noir': 'Shadows and smoke. Cigarette ash drifts through pooled light. The city is a character—corrupt, beautiful, and utterly indifferent to your fate.',
            'Noir-Cozy Mystery': 'Small-town secrets, whispered over tea. Everyone knows everyone. The real mystery is what lurks beneath the quaint surface.',
            'Noir-Pulp': 'Action explodes without warning. Guns, fists, wits. Fast-paced and furious. Dames and danger at every corner.',
            'Noir-Neon Noir': 'Neon bleeds across wet streets. Synth pulses underbeat everything. The future-noir hybrid where tech and darkness dance together.',

            // Horror variations
            'Horror-Psychological': 'The real terror lives in the mind. What you see might not be real. What\'s real might break your sanity. The threat is internal and invisible.',
            'Horror-Cosmic': 'Something vast and incomprehensible dwells beyond human understanding. Reality is fragile. Sanity is a luxury we can\'t afford to understand.',
            'Horror-Body Horror': 'Flesh twists in ways that violate fundamental laws. Growth, decay, mutation. The body becomes a prison or a weapon or both.',
            'Horror-Supernatural': 'Ghosts, demons, spirits—things that shouldn\'t exist, do. Ancient powers stir. The veil between worlds is thin.',
            'Horror-Folk Horror': 'Old rituals. Isolated villages. Traditions older than memory, practiced without question. Nature is not kind here.',

            // Contemporary variations
            'Contemporary-Grounded Realism': 'Modern life as it is—mundane, real, complex. Coffee shops and commutes. Bills and broken dreams. The extraordinary in the ordinary.',
            'Contemporary-Magical Realism': 'Magic exists casually, woven into everyday life. A person who speaks to birds. Streets that shift when no one\'s watching. The impossible accepted as normal.',
            'Contemporary-Surreal': 'Logic bends. Impossible geometries. Dream-logic rules. The world doesn\'t follow normal cause-and-effect.',
            'Contemporary-Dystopian': 'The system is broken. Authority is corrupt. Freedom is a memory or a legend. Survival means resisting or adapting.',
            'Contemporary-Utopian': 'Everything works. Society solved the problems. But perfection has a cost. And perfection can hide its own darkness.',

            // Western variations
            'Western-Classic Western': 'Dust catches the wind. The saloon door creaks. Outside, desert stretches to forever. The sun is merciless. Inside, everyone\'s running from something.',
            'Western-Revisionist': 'The frontier myth is questioned. Heroes have doubts. The land takes, it doesn\'t give. History isn\'t written by the winners here.',
            'Western-Weird West': 'Six-shooters and strange things. Magic and gunplay. The frontier is haunted by forces stranger than bandits.',
            'Western-Outlaw': 'On the run, outside the law. The code of the outlaw matters more than civilization\'s rules. Freedom and danger are the same thing.',
            'Western-Frontier': 'First contact with untamed land. Settlements at the edge of the map. Building something new in dangerous wilderness.',

            // Steampunk variations
            'Steampunk-Victorian Tech': 'Brass and steam. Gears visible beneath polished surfaces. Technology elegant and intentional. Progress follows Victorian sensibilities.',
            'Steampunk-Industrial': 'Massive factories. Steam billows constantly. The industrial revolution perfected and amplified. Power and smoke.',
            'Steampunk-Clockpunk': 'Everything is clockwork. Precise mechanisms. Time and motion visible in every machine. A world of gears and calculation.',
            'Steampunk-Gaslamp': 'Gas lamps and clockwork. The technology of imagination—what if the 1800s had advanced differently? Elegant and just slightly impossible.',
            'Steampunk-Retrofuture': 'Future imagined by the past. Tomorrow as envisioned decades ago. Optimism and brass and boundless possibility.',

            // Post-Apocalyptic variations
            'Post-Apocalyptic-Survival': 'What remains stands in defiant silence. Concrete and steel corroded by time. The sky holds ash. Nature reclaims in twisted, urgent ways. There\'s a weight to the air—history and absence.',
            'Post-Apocalyptic-Scavenging': 'The old world\'s corpse is your supply line. Every ruin holds resources. Salvage is survival. The dead city provides.',
            'Post-Apocalyptic-Ruins': 'Collapsed towers. Broken infrastructure. Humanity huddled in the shadows of what it built. Progress reversed.',
            'Post-Apocalyptic-Wasteland': 'Barren. Hostile. Life persists but barely. The land itself is an enemy. Mutated, poisoned, wrong.',
            'Post-Apocalyptic-Neo-Civilization': 'Society rebuilt from scratch. New laws, new hierarchies. The old world is myth. This new order is all anyone knows.',

            // Urban Fantasy variations
            'Urban Fantasy-Street-Level': 'Magic at street level. Hidden from mundane eyes. Alleyways where the impossible happens after dark. The city has secrets.',
            'Urban Fantasy-Hidden Magic': 'Magic exists but carefully concealed. Those who know, know. The magical world exists in plain sight, invisible.',
            'Urban Fantasy-Integrated Magic': 'Magic is regulated, acknowledged, part of society. Magical practitioners licensed. The mundane and magical coexist uneasily.',
            'Urban Fantasy-Underground': 'Beneath the city. Subway tunnels become pathways. Underground communities thrive hidden. The deep city has its own rules.',
            'Urban Fantasy-Corporate Magic': 'Mega-corporations control magical resources. Magic is business. Power flows through corporate channels and corner offices.'
        };

export const getGenreVariationByIndex = (genre, index) => {
            const spectrum = GENRE_SPECTRUMS[genre];
            if (!spectrum) return '';
            return spectrum[parseInt(index) % spectrum.length];
        };

export const getWorldAnchor = (genre, variation) => {
            const key = `${genre}-${variation}`;
            return WORLD_ANCHORS[key] || WORLD_ANCHORS['Contemporary-Grounded Realism'] || 'The world awaits definition...';
        };
