// ORDER-133 (docs/lba-maturity/PROPS-133.md): the islands' and Ballastra's weakest props (chapters 10-16: the Orchard,
// the Platform, Otringal, the Francos' Knartas, Ballastra's quays and arches), rebuilt in Blender
// (tools/blender/props133_poly.py → assets/poly/props133.json), for the cloud to put in place of the code-built ones in
// props-esmer.js and ballastra/look.js. Nothing here places them: read as kit126.js reads its kit (kitpack.js).
//   loadProps133()       fetch the export once (a promise; nothing is fetched at the game's start)
//   props133(name)       a THREE.Group of the piece (one mesh per material, the kit's four shared materials);
//                        userData: { piece, colliders, spots, bounds, tris }
//   PROPS133_PIECES()    the names, by group (orchard, platform, otringal, knartas, ballastra)
// Each piece has no more triangles than the one it replaces (the report's table). Spots: hive `door`, bellFrame `bell`
// and `rope`. blossomTree and frondTree are built at the old geometry's own size: the game's scale for them applies.
import { makeKit, kitMaterial } from './kitpack.js';

const K = makeKit('assets/poly/props133.json', 'props133');
export const loadProps133 = (url) => K.load(url);
export const PROPS133_PIECES = () => K.groups();
export const props133Material = kitMaterial;
export const props133Geometry = (name, kind) => K.geometry(name, kind);
export const props133 = (name) => K.piece(name);
