// ORDER-135 (docs/lba-maturity/SIGNS-135.md): the fingerposts and the hanging shop signs of chapters 1-16, rebuilt in
// Blender (tools/blender/props135_poly.py → assets/poly/props135.json): larger boards with a raised face for the words,
// chunkier silhouettes. The words and glyphs stay the cloud's (labelOn, word, wordPlane, the sign atlases): each board
// has a `label` spot (its middle, w, h; back: the same on the far face), bladeSign a `face` spot for its emblem.
// Nothing here places a sign: the cloud swaps them in at the same sign ids.
//   loadProps135()       fetch the export once (a promise; nothing is fetched at the game's start)
//   props135(name)       a THREE.Group of the piece; userData: { piece, colliders, spots, bounds, tris }
//   PROPS135_PIECES()    the names, by group (citadel, mountain, esmer, shops)
// THE ARMS: an arm's frame is the old one's (its root at the post's axis, pointing along +x, its middle at y 0): turn it
// by b.a − π/2 as before, at the post's spots.arm0.p[1] − i · spots.arm0.step (0.46: the boards are taller now).
import { makeKit, kitMaterial } from './kitpack.js';

const K = makeKit('assets/poly/props135.json', 'props135');
export const loadProps135 = (url) => K.load(url);
export const PROPS135_PIECES = () => K.groups();
export const props135Material = kitMaterial;
export const props135Geometry = (name, kind) => K.geometry(name, kind);
export const props135 = (name) => K.piece(name);
