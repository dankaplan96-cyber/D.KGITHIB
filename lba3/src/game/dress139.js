// DRESS-139 in the game (the cloud's task 3, 7.12: "what was built but is not yet placed in chapters 1–16"): ORDER-139's
// set dressing (docs/lba-maturity/DRESS-139.md: 73 pieces, one kit a region, built in Blender and placed nowhere) read
// here, for the areas' own dressing code to place (Citadel: citydress.js). The kits are fetched with their areas through
// props613.js's bridge (kitsFor613), and a piece is drawn as that bridge draws every kit piece: one geometry on the
// game's shared vertex-colour material, in the batch of the dressing round it.
// `?dress139=old`: none of it is fetched or placed (the game as it was).
import { makeKit } from './kitpack.js';

export const D139 = typeof location === 'undefined' || !/[?&](dress139|props613)=old\b/.test(location.search);   // (`?props613=old`, every Blender kit off, takes these too)
export const DRESS139_REGIONS = ['citadel', 'desert', 'hamalayi', 'zeelich', 'isles', 'ballastra'];
export const DRESS139_KITS = Object.fromEntries(DRESS139_REGIONS.map((r) => [r, makeKit(`assets/poly/dress139_${r}.json`, 'dress139_' + r)]));
export const key139 = (region) => '139' + region;   // (the kit's name in props613.js)
// a piece's footprint for a placer: its half extents and height from the kit's bounds (the piece's own frame, +z its front)
export const fp139 = (piece) => { const b = piece.bounds; return { hw: Math.max(-b[0], b[3]), hd: Math.max(-b[2], b[5]), top: b[4] }; };
