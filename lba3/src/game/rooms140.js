// ORDER-140 (docs/lba-maturity/ROOMS-140.md): the rooms a player enters, rebuilt where they still read as code-built and
// dressed where their corners stood empty. The pieces are built in Blender (tools/blender/rooms140_poly.py →
// assets/poly/rooms140.json) and read as kit126's are (kitpack.js).
//
// Nothing changes in play: the rooms ask globalThis.__ROOMS140 (one property read while a room is built; unset in play).
// useRooms140() loads the kit and sets it, before the rooms are built, for the before|after pictures and for the cloud to
// try the pieces in place; wiring them in for good is the cloud's (each hook names the old code it stands in for).
//   loadRooms140()          fetch the export once (a promise)
//   rooms140(name)          a THREE.Group of the piece (kitpack.js piece())
//   addRooms140(k, name, x, y, z, ry)   draw a piece into a props.js Kit (merged with the room); returns its export entry
//   ROOMS140_PIECES()       the names, by group (ihomes, rooms, clutter)
//   useRooms140()           load and turn the hooks on (the pictures' page; returns the hook object)
// The hooks (read by the room files):
//   ih: { <ihomes.js P name>: piece name or fn(r) }   ihomes.js's planner draws these in place of its P[name].draw
//   ihDraw(name, k, r, draw)  draws the piece; runs the old draw into a throwaway Kit first, so the room's random
//                             numbers are drawn as before (the rest of the room is placed as before) and the old
//                             footprint (its collider) is kept
//   ihExtra(kind)           [name, P-like spec] the planner adds after the room's own pieces (the empty corners)
//   ihCorners(names)        the same for the corner pieces named (CLUTTER-613 part 3: an Otringal home's own set)
//   ihBox(name)             the drawn footprint of what ihDraw / ihExtra draw for a planner name (CLUTTER-613 part 2)
//   put(k, name, x, y, z, ry)   a named room's inline piece (hamrooms.js altar, gardenrooms.js counter ...): true if drawn
//   finish(B)               RoomBuilder.finish(): the clutter of a named room (DRESS), with box colliders from the pieces
import * as THREE from 'three';
import { makeKit, kitMaterial } from './kitpack.js';
import { Kit, MAT, sphere } from './props.js';

const KIT = makeKit('assets/poly/rooms140.json', 'rooms140');
export const loadRooms140 = (url) => KIT.load(url);
export const ROOMS140_PIECES = () => KIT.groups();
export const rooms140 = (name) => KIT.piece(name);

export function addRooms140(k, name, x = 0, y = 0, z = 0, ry = 0, o = {}) {
  const E = KIT.data()?.pieces?.[name];
  if (!E) return null;
  for (const kind of Object.keys(E.slots)) k.add(KIT.geometry(name, kind), kitMaterial(kind), x, y, z, ry, o);
  return E;
}

// ihomes.js P → the piece that stands in for it (a function of the colour the old draw picked: bunk, mats)
const IH = {
  bunk: (c) => 'bunk' + c, mats: (c) => 'sleepMat' + c, lectern: 'lectern', altar: 'ihAltar', comb: 'comb', washtubs: 'washtubs',
  fishrack: 'fishrack', press: 'press', loom: 'loom', jars: 'waterJars',
};
// the corners: what each kind of island home gains (placed by the planner after the room's own pieces, so nothing of the
// room moves). wall: a piece hung on the wall (its origin on the wall's face), drawn back from the planner's slot
const EXTRA_P = {
  logBasket: { fw: 0.62, fd: 0.62, at: ['back', 'left', 'right', 'near'], fp: { hw: 0.3, hd: 0.3, top: 0.4 } },
  broom: { fw: 0.55, fd: 0.35, at: ['back', 'left'], wall: true, fp: { hw: 0.25, hd: 0.15, top: 1.5 } },
  candleStand: { fw: 0.5, fd: 0.5, at: ['back', 'left'], fp: { r: 0.2, top: 1.5 } },
  dishRack: { fw: 1.1, fd: 0.26, at: ['back'], wall: true, fp: { hw: 0.52, hd: 0.11, top: 1.9 } },
  floorPlant: { fw: 0.55, fd: 0.55, at: ['back', 'left', 'right'], fp: { r: 0.22, top: 1.2 } },
};
const EXTRA = {
  home: ['dishRack', 'logBasket'], smokehouse: ['logBasket'], bunkhouse: ['broom'], dorm: ['broom'], postbunk: ['broom'],
  lodging: ['broom'], laundry: ['broom'], chapel: ['candleStand'], hall: ['candleStand'], weaver: ['floorPlant'],
  office: ['floorPlant'], trader: ['logBasket'],
};

// the named rooms' clutter, in the room builder's frame: [piece, x, y, z, ry, collider?]. Wall pieces stand on the
// wall's face. Chosen from each room's survey sheet (captures/rooms140/survey/): the free floor by the far walls.
const DRESS = {
  // the monastery hall: a candle stand by the altar, the chart and scroll stand on the left wall, a plant in the far
  // corner, the log basket by the stove
  ham_hall: [['candleStand', -0.8, 0, -3.15, 0, true], ['scrollStand', -4.6, 0, -0.5, Math.PI / 2, true],
    ['floorPlant', -4.45, 0, -3.0, 0, true], ['logBasket', 4.45, 0, -2.25, 0.4, true]],
  // the House of Balances: the tools over the test bench, a plant in the far corner, the ledgers on the counter, a
  // picture between the bench and the counter
  bl_house: [['toolRack', -3.7, 0, -3.93, 0, false], ['floorPlant', -5.95, 0, -3.45, 0, true], ['bookStack', 1.45, 1.12, -2.3, 0.2, false],
    ['pictureFrame', -1.55, 1.55, -3.93, 0, false]],
  // the observatory: outside the mirrors' floor (5.6 m from the middle, where the beams end): the armillary sphere in the
  // far corner, the stand of star charts on the back wall (no candle stands: a beam can end anywhere along that wall)
  obsv: [['armillary', -5.85, 0, -5.85, 0.5, true], ['scrollStand', -3.6, 0, -6.2, 0, true]],
};

function footprint(E) {
  const b = E.bounds;
  return { hw: Math.max(-b[0], b[3]), hd: Math.max(-b[2], b[5]), top: b[4] };
}

let scratch = null;
const HOOKS = {
  ih: IH,
  ihDraw(name, k, r, draw) {
    // the old draw, into a Kit nobody sees: the same random numbers drawn, its footprint (the collider) kept
    scratch ||= new Kit(new THREE.Group());
    let last = 0;
    const fp = draw(scratch, () => (last = r()));
    scratch.buckets.clear();
    const id = IH[name], piece = typeof id === 'function' ? id(Math.floor(last * 3)) : id;
    if (!addRooms140(k, piece)) return fp;
    if (name === 'altar') for (const s of [-1, 1]) k.add(sphere(0.05, 8, 6), MAT.glow('#fff0c0', '#ffc860', 1.6), s * 0.45, 1.33, 0);
    return fp;
  },
  ihExtra(kind) { return HOOKS.ihCorners(EXTRA[kind] || []); },
  // (CLUTTER-613 part 3: the corner pieces by name, for a room with its own set: ihomes.js OTR_HOME)
  ihCorners(names) {
    return names.filter((name) => EXTRA_P[name]).map((name) => [name, { ...EXTRA_P[name], extra: true, draw: (k) => {
      const S = EXTRA_P[name];
      addRooms140(k, name, 0, 0, S.wall ? -S.fd / 2 - 0.02 : 0, 0);
      return S.fp;
    } }]);
  },
  // (CLUTTER-613 part 2: what ihDraw / ihExtra draw for a planner name, its drawn footprint in the slot's frame
  //  [x0, z0, x1, z1], or null. The loom's bench and the press reach past their planner footprint: a sleeping mat lay
  //  under the loom's bench)
  ihBox(name) {
    const S = EXTRA_P[name], id = S ? name : IH[name];
    if (!id) return null;
    let q = null;
    for (const piece of typeof id === 'function' ? [0, 1, 2].map(id) : [id]) {
      const b = KIT.data()?.pieces?.[piece]?.bounds;
      if (!b) continue;
      const dz = S?.wall ? -S.fd / 2 - 0.02 : 0;
      q = q ? [Math.min(q[0], b[0]), Math.min(q[1], b[2] + dz), Math.max(q[2], b[3]), Math.max(q[3], b[5] + dz)] : [b[0], b[2] + dz, b[3], b[5] + dz];
    }
    return q;
  },
  put(k, name, x, y, z, ry = 0) { return !!addRooms140(k, name, x, y, z, ry); },
  finish(B) {
    const list = DRESS[B.room.id];
    if (!list) return;
    for (const [name, x, y, z, ry, col] of list) {
      const E = addRooms140(B.k, name, x, y, z, ry);
      if (!E || !col) continue;
      const f = footprint(E);
      B.col(x, z, f.hw, f.hd, y + f.top, { rot: ry, noStand: true });
    }
  },
};

export async function useRooms140(url) {
  await loadRooms140(url);
  globalThis.__ROOMS140 = HOOKS;
  return HOOKS;
}
