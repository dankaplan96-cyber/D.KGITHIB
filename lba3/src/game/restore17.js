// CH17-RESTORE (docs/lba-maturity/CH17-RESTORE.md; CH17-30-PLAN.he.md chapter 17, A.2 and A.3): the things chapter 17's
// last two restore tasks are played with. Built with the island and its hall (principal68.js), only under the chapter's
// switch (?ch1718=old: none of it). The story is story/ch17restore.js.
//   stall17({ group, col, gy, ox, oz })  the old grounds, south of the market corner: a market stall the Esmer crews left
//                         half built (two posts up, the counter's planks on two trestles, the other posts on the ground,
//                         two bundles of awning cloth, one brown and one blue and white: the argument, folded). Built,
//                         it stands: four posts, a counter with a shelf, the awning in the colours Twinsen settled on
//                         (a: brown and blue stripes; b: blue and white on top, brown underneath) and goods on the
//                         counter. → { site, front, spots: { before, after }, set({ on, built, pick }) } (world)
//   list17(B, R)          the embassy's hall: the new list, an open book on the council's table before Mira's chair
//                         (shown once it is written). R.rs17list = { at, setVisible(b) }
// Cost: the stall's two states are one vertex-coloured mesh each (before; after a; after b), one shown at a time: one
// draw near the old grounds. The list: one draw in the hall, hidden until written. No light, no texture, nothing
// animated. The stall's footprint, the same for both states: a box, two round ends and the four posts (CH17-GAP).
// Evidence: automated runtime only (SwiftShader).
import { CRITIC } from './critic2412.js';
import * as THREE from 'three';
import { mergeGeos, VC } from './kit.js';
import { STALL_SPREAD, awningFade } from './awningfade.js';   // (STALL-SPREAD, row 355: below, at the stall; ?stallspread=old none of it)

const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const M = (x, y, z, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(1, 1, 1));
function piece(geo, color, m) {
  const g = geo, n = g.attributes.position.count, c = new THREE.Color(color), a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return [g, m];
}
function vcMesh(list, parent, name, { cast = true } = {}) {
  const m = new THREE.Mesh(mergeGeos(list, true), VC());
  m.name = name; m.castShadow = cast; m.receiveShadow = true; parent.add(m);
  return m;
}

// the stall's middle (island-local metres) and its facing: the counter's front to -z, toward the market corner
const GAP17 = typeof location === 'undefined' || !/[?&]ch17gap=old\b/.test(location.search);
export const STALL17 = { x: 48.6, z: 21.4 };   // (clear of the market corner's street lantern at 46.5, 18.5)
const WOOD = '#8a6440', WOOD_D = '#5e4028', PLANK = '#b08a5a', BROWN = '#7a5434', BLUE = '#3a6ab8', WHITE = '#f2ecdc', ROPE = '#c8b48a';

export function stall17({ group, col, gy, ox, oz, updaters = null }) {
  const cx = STALL17.x, cz = STALL17.z, y = gy(cx, cz);
  const P = (x, h, z, color = WOOD_D) => piece(box(0.1, h, 0.1), color, M(cx + x, y + h / 2, cz + z));
  // ---- before: two back posts up, the counter's planks on two trestles, the front posts down, the cloth in two bundles
  const before = [
    P(-1.25, 2.4, 0.45), P(1.25, 2.4, 0.45),
    ...[-0.8, 0.8].flatMap((x) => [piece(box(0.06, 0.7, 0.5), WOOD_D, M(cx + x, y + 0.35, cz, 0, 0, 0.25)), piece(box(0.06, 0.7, 0.5), WOOD_D, M(cx + x, y + 0.35, cz, 0, 0, -0.25)),
      piece(box(0.5, 0.06, 0.08), WOOD_D, M(cx + x, y + 0.68, cz))]),
    piece(box(2.5, 0.05, 0.36), PLANK, M(cx, y + 0.74, cz - 0.1)), piece(box(2.4, 0.05, 0.3), PLANK, M(cx + 0.05, y + 0.79, cz + 0.12, 0.03)),
    piece(box(2.1, 0.1, 0.1), WOOD_D, M(cx - 0.1, y + 0.05, cz + 0.35, 0.05)), piece(box(2.1, 0.1, 0.1), WOOD_D, M(cx + 0.05, y + 0.15, cz + 0.32, -0.04)),
    // the two bundles of awning cloth, side by side on the planks: brown, and blue and white
    piece(box(0.5, 0.2, 0.34), BROWN, M(cx - 0.55, y + 0.92, cz - 0.05, 0.1)),
    piece(box(0.5, 0.07, 0.34), BLUE, M(cx + 0.5, y + 0.85, cz - 0.04, -0.1)), piece(box(0.5, 0.07, 0.34), WHITE, M(cx + 0.5, y + 0.92, cz - 0.04, -0.1)), piece(box(0.5, 0.06, 0.34), BLUE, M(cx + 0.5, y + 0.985, cz - 0.04, -0.1)),
    piece(box(0.03, 0.22, 0.36), ROPE, M(cx + 0.5, y + 0.92, cz - 0.04, -0.1)),
    // a crate of goods waiting, at the back
    piece(box(0.5, 0.36, 0.4), WOOD, M(cx + 1.0, y + 0.18, cz + 0.42, 0.2)),
  ];
  // ---- after: four posts, the counter, its shelf, the awning sloping to the front, goods
  // (STALL-SPREAD: `cloth` takes the awning's pieces into a list of their own, a mesh apart: below)
  const after = (pick, cloth = null) => {
    const list = [
      P(-1.25, 2.35, 0.45), P(1.25, 2.35, 0.45), P(-1.25, 2.1, -0.45), P(1.25, 2.1, -0.45),
      piece(box(2.6, 0.08, 0.8), PLANK, M(cx, y + 0.93, cz)),                 // the counter's top
      piece(box(2.5, 0.84, 0.05), WOOD, M(cx, y + 0.45, cz - 0.38)),          // its front
      piece(box(0.05, 0.84, 0.72), WOOD, M(cx - 1.22, y + 0.45, cz)), piece(box(0.05, 0.84, 0.72), WOOD, M(cx + 1.22, y + 0.45, cz)),
      piece(box(2.4, 0.04, 0.6), PLANK, M(cx, y + 0.34, cz + 0.02)),          // the shelf under it
      // goods: three jars, a basket of shells, a bunch of greens
      ...[-0.85, -0.62, -0.4].map((x, i) => piece(new THREE.CylinderGeometry(0.07, 0.08, 0.17, 10), ['#c86a3a', '#d8b060', '#6a8ab8'][i], M(cx + x, y + 1.055, cz - 0.1))),
      piece(box(0.4, 0.12, 0.28), '#b89058', M(cx + 0.35, y + 1.03, cz - 0.05, 0.1)),
      ...[0, 1, 2, 3, 4].map((k) => piece(new THREE.IcosahedronGeometry(0.045, 0), ['#f4e4d4', '#f0c8b8', '#e8dcc0'][k % 3], M(cx + 0.22 + k * 0.065, y + 1.11, cz - 0.08 + (k % 2) * 0.07))),
      piece(new THREE.IcosahedronGeometry(0.13, 0), '#5a9a4a', M(cx + 0.9, y + 1.07, cz - 0.02)),
    ];
    // the awning: six cloths from the back posts' tops down to the front's, and a valance along the front
    const rx = -0.27, ay = y + 2.25, aw = cloth || list;
    for (let k = 0; k < 6; k++) {
      const x = cx - 1.35 + 0.225 + k * 0.45;
      if (pick === 'b') {
        aw.push(piece(box(0.45, 0.025, 1.18), k % 2 ? WHITE : BLUE, M(x, ay + 0.015, cz, 0, rx)));
        aw.push(piece(box(0.45, 0.02, 1.18), BROWN, M(x, ay - 0.012, cz, 0, rx)));   // (brown underneath: the shade)
      } else aw.push(piece(box(0.45, 0.04, 1.18), k % 2 ? BLUE : BROWN, M(x, ay, cz, 0, rx)));
    }
    for (let k = 0; k < 6; k++) aw.push(piece(box(0.45, 0.16, 0.025), pick === 'b' ? (k % 2 ? WHITE : BLUE) : (k % 2 ? BLUE : BROWN), M(cx - 1.35 + 0.225 + k * 0.45, y + 2.0, cz - 0.6)));
    return list;
  };
  // (STALL-SPREAD, row 355; VISUAL-SPREAD's Brosk row: the layout of Brosk's stall, with Ondine and Grumm behind the
  //  counter. In a talk with either of them the canvas stood between the play camera and Twinsen or the keeper (a runtime
  //  probe, tests/stall-spread.mjs): it is a mesh of its own now, with a material of its own, faded as Brosk's is
  //  (awningfade.js), a child of its state's mesh (shown with it). One draw more while the stall is near. Its look the
  //  same. ?stallspread=old: one mesh a state, as before)
  const clothA = STALL_SPREAD ? [] : null, clothB = STALL_SPREAD ? [] : null;
  const mB = vcMesh(before, group, 'rs17stall0'), mA = vcMesh(after('a', clothA), group, 'rs17stallA'), mS = vcMesh(after('b', clothB), group, 'rs17stallB');
  mA.visible = mS.visible = false;
  const awnings = {};
  if (STALL_SPREAD) for (const [k, list, parent] of [['a', clothA, mA], ['b', clothB, mS]]) {
    const m = new THREE.Mesh(mergeGeos(list, true), VC().clone()); m.name = 'rs17awning' + k.toUpperCase(); m.castShadow = true; m.receiveShadow = true;
    parent.add(m); awnings[k] = m;
    if (updaters) awningFade(m, updaters, { room: 'p68', head: true, mid: true });
  }
  // one box for both states: the counter (and, before, the trestles and planks on its footprint)
  // (CH17-GAP: that box reached 0.1 m behind the counter's top and 1.3 m from where the two keepers stand, and it has
  //  corners. Rounding its end he grazed a corner; the physics read the graze as standing 0.4 m inside the box
  //  (physics.js overlapAt: inside the box widened by his radius, no push out), PINCH-1212 (actors.js) then let him
  //  through the nearest person, and the walk to Grumm went through Ondine and stopped 0.26 m from her. The footprint
  //  now: the counter's own depth (a box, its corners out of his reach behind the posts), a round end each side and
  //  the four posts, all round: a graze of a cylinder reads as none. ?ch17gap=old: the one box)
  // (STALL-SPREAD: as STALL-1212 at Brosk's: the counter's colliders stopped at 0.97 m, and a running jump carried him over
  //  the counter, his head through the canvas, down among the keepers. Once the stall is built (set) its front half
  //  reaches to just under the canvas (its lowest edge over the counter's front 2.12 m): no jump crosses. From the keepers'
  //  side the first solid stays the 0.97 m box, the height a keeper's work at a counter is fitted to (workhands.js
  //  workSpot), as at the market's stalls. The front box reaches 0.14 m before the counter's front, as deep as the cloth's
  //  valance hangs out: walked up to the counter his head had stopped in the valance, 2 to 4 cm in (tests/stall-spread.mjs,
  //  its head as a sphere). Seen through by the camera, as Brosk's. Before it is built (no canvas): as before)
  const cols = [], ST = STALL_SPREAD ? { seeThrough: true } : {};
  const C = (c, rise) => { const k = col(c); if (k && rise) cols.push(k); return k; };
  if (GAP17) {
    const top = y + 0.97;
    C({ type: 'box', x: cx, z: cz, hw: 1.0, hd: 0.4, top, noStand: true, ...ST });
    for (const sx of [-1, 1]) {
      C({ type: 'cyl', x: cx + sx * 0.95, z: cz, r: 0.4, top, noStand: true, ...ST }, true);
      for (const sz of [-1, 1]) C({ type: 'cyl', x: cx + sx * 1.25, z: cz + sz * 0.45, r: 0.12, top, noStand: true, ...ST }, sz < 0);
    }
  } else C({ type: 'box', x: cx, z: cz, hw: 1.33, hd: 0.5, top: y + 0.97, noStand: true, ...ST });
  const front = STALL_SPREAD ? col({ type: 'box', x: cx, z: cz - 0.28, hw: GAP17 ? 1.0 : 1.33, hd: 0.28, top: y + 2.05, noStand: true, seeThrough: true }) : null;
  if (front) front.enabled = false;
  const tall = (on) => { if (STALL_SPREAD) { for (const c of cols) c.top = y + (on ? 2.05 : 0.97); if (front) front.enabled = on; } };
  const W = (x, z, a) => ({ x: cx + x + ox, z: cz + z + oz, ...(a != null ? { a } : {}) });
  const face = (fx, fz, tx, tz) => Math.atan2(tx - fx, tz - fz);
  return {
    site: { ...W(0, 0), y },
    front: W(0, -1.25),
    spots: {
      // before: the two who disagree, in front of it, half turned to each other; after: behind the counter, facing out
      before: { p68_hessa: W(-0.85, -1.55, face(-0.85, -1.55, 0.85, -1.35)), zmole1: CRITIC ? W(1.7, -1.05, face(1.7, -1.05, -0.4, -1.9)) : W(0.85, -1.55, face(0.85, -1.55, -0.85, -1.35)) },   // (CRITIC-2412 C4: by the counter's end: his hood stood over the other two)
      after: { p68_hessa: W(-0.6, 0.95, Math.PI), zmole1: W(0.6, 0.95, Math.PI) },
    },
    set({ on = false, built = false, pick = 'a' } = {}) {
      mB.visible = !(on && built); mA.visible = !!(on && built) && pick !== 'b'; mS.visible = !!(on && built) && pick === 'b';
      tall(!!(on && built));
    },
    get state() { return { before: mB.visible, a: mA.visible, b: mS.visible }; },
    // (CH18-FEST, fest18.js: the built stall's two meshes, island-local, to be shown again elsewhere as the market's
    //  other stalls: the same geometry and material, one draw each)
    meshes: { a: mA, b: mS, y, at: { x: cx, z: cz }, awnings },   // (STALL-SPREAD: awnings { a, b }, the canvases apart; {} under ?stallspread=old)
  };
}

// ---------------------------------------------------------------- the new list on the council's table
// (local: Mira's chair is seat1 of the council table at (0, −1.4); the table's west part in front of it)
export function list17(B, R) {
  const x = -1.25, z = -1.92, ry = 0.65 + Math.PI, top = 0.765;
  const list = [
    piece(box(0.46, 0.02, 0.32), '#3a5a8a', M(x, top + 0.01, z, ry)),                          // the cover (the Water Office's blue)
    piece(box(0.21, 0.012, 0.29), '#f2ead6', M(x - 0.11 * Math.cos(ry), top + 0.026, z + 0.11 * Math.sin(ry), ry, 0, -0.05)),   // the left page
    piece(box(0.21, 0.012, 0.29), '#fbf6e8', M(x + 0.11 * Math.cos(ry), top + 0.026, z - 0.11 * Math.sin(ry), ry, 0, 0.05)),   // the fresh page
  ];
  // the fresh page's ink: a heading line across its top, three names under it (and a thumbprint)
  const ink = (dx, dz, w, h = 0.006) => { const px = x + (0.11 + dx) * Math.cos(ry) + dz * Math.sin(ry), pz = z - (0.11 + dx) * Math.sin(ry) + dz * Math.cos(ry); list.push(piece(box(w, 0.002, h), '#2a2a3a', M(px, top + 0.034, pz, ry))); };
  ink(0, -0.1, 0.16, 0.012); ink(-0.02, -0.05, 0.12); ink(-0.03, -0.01, 0.1); ink(-0.01, 0.03, 0.13);
  list.push(piece(new THREE.CircleGeometry(0.012, 8).rotateX(-Math.PI / 2), '#6a4a3a', M(x + 0.17 * Math.cos(ry) + 0.06 * Math.sin(ry), top + 0.035, z - 0.17 * Math.sin(ry) + 0.06 * Math.cos(ry))));
  const m = vcMesh(list, B.group, 'rs17list', { cast: false });
  m.visible = false;
  R.rs17list = { at: { ...B.world(x, z), y: top }, setVisible(b) { m.visible = !!b; } };
}
