// ORDER-131 (docs/lba-maturity/PROPS-131.md): the Hamalayi's weakest props (chapters 6-7), rebuilt in Blender
// (tools/blender/props131_poly.py → assets/poly/props131.json), for the cloud to put in place of the code-built ones in
// props-mountain.js. Nothing here places them: read as kit126.js reads its kit (kitpack.js).
//   loadProps131()       fetch the export once (a promise; nothing is fetched at the game's start)
//   props131(name)       a THREE.Group of the piece (one mesh per material, the kit's four shared materials);
//                        userData: { piece, colliders, spots, bounds, tris }
//   PROPS131_PIECES()    the names, by group (lights, village, landing)
// Each piece has no more triangles than the one it replaces (the report's table). Spots: lanternPost `lampFlame`,
// bellPost `bell` and `rope`.
import { makeKit, kitMaterial } from './kitpack.js';

const K = makeKit('assets/poly/props131.json', 'props131');
export const loadProps131 = (url) => K.load(url);
export const PROPS131_PIECES = () => K.groups();
export const props131Material = kitMaterial;
export const props131Geometry = (name, kind) => K.geometry(name, kind);
export const props131 = (name) => K.piece(name);
