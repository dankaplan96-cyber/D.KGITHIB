// NATURE-142 in the game (first slice): ORDER-142's plants and nature props (docs/lba-maturity/NATURE-142.md: 30 pieces,
// one kit, built in Blender and placed nowhere) read here, for nature142world.js to place the pieces that replace no old
// maker (the path rocks, the snow rocks, the driftwood, the shells). The kit is fetched with its areas through
// props613.js's bridge (kitsFor613), never at the game's start, and a piece is drawn as that bridge draws every kit
// piece: one geometry on the game's shared vertex-colour material.
// `?nature142=old` (and `?props613=old`): none of it is fetched or placed (the game as it was).
import { makeKit } from './kitpack.js';

export const N142 = typeof location === 'undefined' || !/[?&](nature142|props613)=old\b/.test(location.search);
// Part 2 (the swaps: the desert's shrubs and palms, Ballastra's reed and flower beds, Zed's mushroom rings in place of their
// old makers, same places, sizes, facing and colliders): on with the kit; `?nature142b=old` (or either switch above) keeps
// the old makers (the game exactly as after the first slice).
export const N142B = N142 && (typeof location === 'undefined' || !/[?&]nature142b=old\b/.test(location.search));
export const NATURE142_URL = 'assets/poly/nature142.json';
export const NATURE142_KIT = makeKit(NATURE142_URL, 'nature142');
export const KEY142 = '142';   // (the kit's name in props613.js)
