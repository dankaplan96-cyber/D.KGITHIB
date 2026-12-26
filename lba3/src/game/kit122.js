// ORDER-122 (#68 stage 2's kit; docs/lba-maturity/P68-KIT-122.md): Principal Island's props, built in Blender
// (tools/blender/kit122_poly.py → assets/poly/kit122.json), for the cloud to place in stage 2. Nothing here places them:
// this module only reads the export and makes the pieces (the reader is kitpack.js, shared with ORDER-126's kit126.js).
//   loadKit122()        fetch the export once (a promise of the data; nothing is fetched at the game's start)
//   kit122(name)        a THREE.Group of the piece: one mesh per material it uses (wood, stone, metal, cloth), each on
//                       the shared vertex-colour material of its kind. userData: { piece, colliders, spots, bounds, tris }
//   kit122Geometry(name, kind)   the slot's indexed BufferGeometry (position, normal, colour; cached), for a merge
//   kit122Material(kind)
//   KIT122_PIECES()     the names, by group (library, tavern, pier, hq)
// Colliders are boxes in the piece's frame: { type: 'box', x, y, z (the box's foot, middle), w, h, d, ry }. Spots are
// named points: { p: [x, y, z], ... } (a leaf's hinge, a valve wheel's centre, a gauge needle's pivot, a seat, a light).
// The frame: metres, +y up, +z the piece's front, the origin on the floor at its middle (a door or gate leaf: at its hinge).
import { makeKit, kitMaterial } from './kitpack.js';

const K = makeKit('assets/poly/kit122.json', 'kit122');
export const loadKit122 = (url) => K.load(url);
export const KIT122_PIECES = () => K.groups();
export const kit122Material = kitMaterial;
export const kit122Geometry = (name, kind) => K.geometry(name, kind);
export const kit122 = (name) => K.piece(name);
