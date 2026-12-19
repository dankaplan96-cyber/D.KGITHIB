// ORDER-126 (#68 stage 3's kit; docs/lba-maturity/P68-KIT-126.md): Principal Island's embassy, the link between the planets,
// the water project and the warm lanterns, built in Blender (tools/blender/kit126_poly.py → assets/poly/kit126.json), for
// the cloud to place in stage 3. Nothing here places them: read as kit122.js reads its kit (kitpack.js).
//   loadKit126()        fetch the export once (a promise; nothing is fetched at the game's start)
//   kit126(name)        a THREE.Group of the piece (one mesh per material, the kit's four shared materials);
//                       userData: { piece, colliders, spots, bounds, tris }
//   kit126Geometry(name, kind), kit126Material(kind)
//   KIT126_PIECES()     the names, by group (embassy, link, water, lanterns)
// Pieces in two states share one frame, for the cloud to swap: jointBroken | jointMended, tapDry | tapHot. The flag is a
// cloth of its own (origin at its hoist) for the cloud to sway, hung at the flagpole's `flagHoist` spot. Spots the order
// asks for: fountain `spout` (and `water`, `bowl`), councilTable `seat0`..`seat5` (each with its ry), lectern `page`,
// waterCounter `ledgerPage`, tapHot `steam` (and `water`), jointBroken / jointMended `leak` and `steam`, the lanterns'
// `lampFlame`; the pipes' `endA`, `endB`, `endC` to join them.
import { makeKit, kitMaterial } from './kitpack.js';

const K = makeKit('assets/poly/kit126.json', 'kit126');
export const loadKit126 = (url) => K.load(url);
export const KIT126_PIECES = () => K.groups();
export const kit126Material = kitMaterial;
export const kit126Geometry = (name, kind) => K.geometry(name, kind);
export const kit126 = (name) => K.piece(name);
