// ORDER-130 (docs/lba-maturity/PROPS-130.md): the Desert's weakest props (chapters 4-5), rebuilt in Blender
// (tools/blender/props130_poly.py → assets/poly/props130.json), for the cloud to put in place of the code-built ones in
// desert.js, desertold.js and desertdress.js. Nothing here places them: read as kit126.js reads its kit (kitpack.js).
//   loadProps130()       fetch the export once (a promise; nothing is fetched at the game's start)
//   props130(name)       a THREE.Group of the piece (one mesh per material, the kit's four shared materials);
//                        userData: { piece, colliders, spots, bounds, tris }
//   PROPS130_PIECES()    the names, by group (village, corral, land, post, camp, dig)
// Each piece has no more triangles than the one it replaces (the report's table). Spots: trough `water` (its surface,
// for the lance to fill at: story/kit2.js waterNear), lantern `hang` (its origin, the old lantern(x, y, z)'s y) and
// `lampFlame`.
import { makeKit, kitMaterial } from './kitpack.js';

const K = makeKit('assets/poly/props130.json', 'props130');
export const loadProps130 = (url) => K.load(url);
export const PROPS130_PIECES = () => K.groups();
export const props130Material = kitMaterial;
export const props130Geometry = (name, kind) => K.geometry(name, kind);
export const props130 = (name) => K.piece(name);
