// ORDER-134 (docs/lba-maturity/HANDS-134.md): the residents' hand props (a broom, a rake, a fishing rod, a hammer, a
// trowel, a spanner, a ladle, a bucket, a watering can, a basket, a lantern, a ledger, a rag), each under 300 triangles,
// built in Blender (tools/blender/props134_poly.py → assets/poly/props134.json). Nothing here gives them to anyone: the
// cloud mounts them (handreview.html shows how).
//   loadProps134()       fetch the export once (a promise; nothing is fetched at the game's start)
//   props134(name)       a THREE.Group of the piece; userData: { piece, colliders, spots, bounds, tris }
//   PROPS134_PIECES()    the names, by group (long, short, bail, held)
// THE GRIP: each piece's origin is the middle of the fist, the part the fist closes round along its +z. Mount it on the
// right hand's bone (rig.j.armR.hand: `handR` on the polygon residents) with no turn, at spots.grip.hand (handik.js PALM,
// 2 cm into the fingers), scaled by 1 / the hand's world scale (the pieces are in metres).
import { makeKit, kitMaterial } from './kitpack.js';

const K = makeKit('assets/poly/props134.json', 'props134');
export const loadProps134 = (url) => K.load(url);
export const PROPS134_PIECES = () => K.groups();
export const props134Material = kitMaterial;
export const props134Geometry = (name, kind) => K.geometry(name, kind);
export const props134 = (name) => K.piece(name);
