// STONE-1512 (FEEDBACK-REGISTRY row 365+; docs/lba-maturity/STONE-1512.md; the owner chose, 15.12, to continue STONE-1412):
// Citadel's open stone and ground gaps closed in STONE-1412's style, and its new ground carried to the other outdoor
// islands built on the same terrain shader, each in its own tones.
// On by default; `?stone1512=old` gives the build before it (STONE-1412 as it was). Off too whenever STONE-1412 is off
// (`?stone1412=old` still gives the build before both).
// (constants only: terrain.js takes the level and the tones from its callers)
import { ST1412 } from './stone1412.js';
const ON = typeof location === 'undefined' || !/[?&]stone1512=old\b/.test(location.search);
export const ST1512 = ST1412 && ON;

// The terrain's ground level for an island built on the shared splat shader (terrain.js): 2 the new ground (STONE-1512),
// 1 STONE-1412's (Citadel's in old mode), 0 none.
export const groundLevel = (citadel = false) => (ST1512 ? 2 : citadel && ST1412 ? 1 : 0);

// Each island's ground tones (terrain.js G15 uniforms; Citadel's are STONE-1412's own numbers):
//   grass  [clumps' strength, hue drift, the finer blades' read, the edge's darkening]
//   earth  [tone patches, grain, a stone's chance (1 − share of 14 cm cells with one), the stones' strength]
//   stone  the small stones' colour over the earth's mean grey (a multiplier) and lift
//   band   1: the soft grass/earth band drawn on Low too (Citadel, as approved); 0: only with the detail (not on Low)
//   patch  draft 2: [the dry, lighter patches' strength (grass and earth, ~9 m / ~3 m, painted edges), the lush, darker
//          patches' strength, ~0.5 m clumps, the earth tile's spots calmed toward its mean (0 none, 1 flat)]
//   rock   a hue for the natural rock (the cliff tile's faces and the flat rock), its brightness kept; null: as it is
export const TONES1512 = {
  citadel: { grass: [1, 1, 1, 1], earth: [1, 1, 0.06, 1], stone: [1.42, 1.34, 1.2, 0.03], band: 1, rock: [1.09, 1.0, 0.82], patch: [0.75, 0.75, 0.75, 0.75] },
  // (not the desert nor the Hamalayi: their ground is the sand tile (the Hamalayi's snow drawn in it) with no grass/earth
  //  line to soften and almost no earth; with these tones on, under 0.4 % of their pixels moved at the views measured,
  //  so they keep the plain splat and no relief)
  // the isles and Principal Island: their own grass and earth tiles and colours, Citadel's detail
  p68: { grass: [1, 1, 1, 1], earth: [1, 1, 0.06, 1], stone: [1.42, 1.34, 1.2, 0.03], band: 0, rock: null, patch: [1, 1, 1, 0.75] },
  isle: { grass: [1, 1, 1, 1], earth: [1, 1, 0.06, 1], stone: [1.42, 1.34, 1.2, 0.03], band: 0, rock: null, patch: [1, 1, 1, 0.75] },
};
// (the Old Watch's lilac flat rock in the stone family's warm grey, as Citadel's; every other isle keeps its rock's own
//  colour: Mosquibee's red cliffs, Under Celebration's dark path, Celebration's and the Platform's rock are their character)
TONES1512.isle_oldwatch = { ...TONES1512.isle, rock: [1.09, 1.0, 0.82] };
export const tones1512 = (place) => TONES1512[place] || (place.startsWith('isle_') ? TONES1512.isle : TONES1512.citadel);
