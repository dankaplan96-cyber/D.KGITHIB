// STONE-1412 (FEEDBACK-REGISTRY row 364; the owner, 14.12, a photo of Citadel's quay, its retaining
// wall and its steps: "the stones are not uniform"; and "the grass and the earth look too flat"; he approved putting the
// local agent's kits, ORDER-153 and ORDER-154, into Citadel). One stone family, one tone per role, everywhere in Citadel:
//   paving   the terrain's slabs as they were (already the family's mid tone, STONES-152); the pier's deck on the same
//            slabs and tone (it was the dressed stone's smaller blocks, olive)
//   walls    every wall built by island.js wallMat (the promenade's sea, south and inland walls, the lawns' walls, the
//            quay's basin, the pier's walls) on the fort's block texture as before, its blue taken out: one warm dark
//            tone (C), and the shaded walls' lift in the same warm tone; the asylum climb's cheeks and retaining walls
//            (lba1places.js) on the same texture and tones (they were near-black grey blocks)
//   copings  the walls' and the quay's caps and edges: already the light tone (A), kept
//   steps    the promenade's flight, the lawns' two steps and the lighthouse's door step and flight drawn from ORDER-153's
//            step (one long tread per step, a rounded light nosing, a dark body), each step fitted to the step it draws
//            (the square's two ring steps, curved, have no kit piece: kept)
// Ground relief (ORDER-154's kit): world.js ground1412 places lips of turf where a path's earth meets the grass (now and
// then a clump of tufts on the grass behind) and pebble scatters on the paths (PATHBITS-2412: its cart ruts are gone),
// instanced in world.js's small pools (one draw per kind near Twinsen, none on Low).
// Nothing here or there adds a collider or moves one: every step keeps its own collider, the kits' pieces are drawn only.
// On by default; `?stone1412=old` gives the build before it exactly (the kits are not fetched).
// (constants only, no imports: props613.js reads the switch and the kits' names here; the steps' builder that draws from the
//  kit is kitsteps1412.js)
export const ST1412 = typeof location === 'undefined' || !/[?&]stone1412=old\b/.test(location.search);
// EDGELIP-1612 (the user's photo, 16.12, a grass bed by the Citadel wall: "what are these lines, it looks very bad",
// then "the join looks very bad, the whole rectangle"): the turf lip (kit154 pathEdge), a raised green-topped strip
// with an earth face and root twigs, laid in straight runs round the grass, is not laid; the tufts and pebbles stay.
// ?edgelip=old: the lips as before
export const EDGELIP = typeof location === 'undefined' || !/[?&]edgelip=old\b/.test(location.search);
// PATHBITS-2412 (registry row 504): the tufts and the pebbles stood after a comment on EDGELIP-1612's own line and were not
// drawn from 16.12 to 24.12. Drawn again; the cart ruts (a flat green and brown strip on today's earth) are gone from here
// and from the kit. ?pathbits=old: neither tufts nor pebbles, as in v250
export const PATHBITS = typeof location === 'undefined' || !/[?&]pathbits=old\b/.test(location.search);
export const KEY153 = '153', KEY154 = '154';
export const KIT153_URL = 'assets/poly/kit153.json', KIT154_URL = 'assets/poly/kit154.json';

// The tones, as material colours over the textures they keep (measured on screen at noon, Balanced, SwiftShader: the
// test tests/stone-1412.mjs reads them back). STONES-152's on-screen targets: A #8A8376, B #77736B, C #55504A.
export const TONE1412 = {
  wall: '#f6dcbe',        // fortStone (blue-grey, mean ~#868b95) × this → a warm dark grey on a lit face (was #e6eaf2)
  wallShade: '#5e5246',   // the shaded walls' emissive lift, warm (was #6c7078)
  deck: '#ffffff',        // the pier's deck on the paving's own slabs (was the dressed stone #c8c2b8: olive, smaller blocks)
};
