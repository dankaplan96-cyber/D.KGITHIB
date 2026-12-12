// ORDER-132 (docs/lba-maturity/PROPS-132.md): Zeelich's weakest props (chapters 3 and 9: the street, the council's
// square, the Cistern Rise's lift), rebuilt in Blender (tools/blender/props132_poly.py → assets/poly/props132.json), for
// the cloud to put in place of the code-built ones in props-esmer.js, zeelich.js and zlift.js. Nothing here places them:
// read as kit126.js reads its kit (kitpack.js).
//   loadProps132()       fetch the export once (a promise; nothing is fetched at the game's start)
//   props132(name)       a THREE.Group of the piece (one mesh per material, the kit's four shared materials);
//                        userData: { piece, colliders, spots, bounds, tris }
//   PROPS132_PIECES()    the names, by group (street, lift)
// Each piece has no more triangles than the one it replaces (the report's table). Spot: cageLamp `lampFlame`.
import { makeKit, kitMaterial } from './kitpack.js';

const K = makeKit('assets/poly/props132.json', 'props132');
export const loadProps132 = (url) => K.load(url);
export const PROPS132_PIECES = () => K.groups();
export const props132Material = kitMaterial;
export const props132Geometry = (name, kind) => K.geometry(name, kind);
export const props132 = (name) => K.piece(name);
