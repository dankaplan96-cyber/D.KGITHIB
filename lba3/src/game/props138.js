// ORDER-138 (docs/lba-maturity/PROPS-138.md): every prop kind in chapters 1-16 that still read as a code-built shape,
// rebuilt in Blender with the props' budget (small 300, medium 600, large 1,200; a piece placed more than 20 times in a
// region at half), one kit per region (tools/blender/props138_poly.py → assets/poly/props138_<region>.json), for the
// cloud to put in place of the code-built ones. Nothing here places them: read as kit126.js reads its kit (kitpack.js).
//   loadProps138(region)       fetch a region's export once (a promise; nothing is fetched at the game's start)
//   props138(region, name)     a THREE.Group of the piece (one mesh per material, the kit's four shared materials);
//                              userData: { piece, colliders, spots, bounds, tris }
//   PROPS138_PIECES(region)    the names, by group
//   PROPS138_REGIONS           the regions with a kit
// The review page: kitreview.html?kit=props138_<region>.
import { makeKit, kitMaterial } from './kitpack.js';

export const PROPS138_REGIONS = ['citadel', 'desert', 'hamalayi', 'zeelich', 'isles', 'ballastra'];
const KITS = Object.fromEntries(PROPS138_REGIONS.map((r) => [r, makeKit(`assets/poly/props138_${r}.json`, 'props138_' + r)]));
const kit = (region) => {
  const K = KITS[region];
  if (!K) throw new Error('props138: no kit for ' + region);
  return K;
};
export const loadProps138 = (region, url) => kit(region).load(url);
export const PROPS138_PIECES = (region) => kit(region).groups();
export const props138Material = kitMaterial;
export const props138Geometry = (region, name, k) => kit(region).geometry(name, k);
export const props138 = (region, name) => kit(region).piece(name);
