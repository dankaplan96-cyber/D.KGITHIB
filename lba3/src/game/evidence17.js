// CH17-EVIDENCE (docs/lba-maturity/CH17-EVIDENCE.md; CH17-30-PLAN.he.md chapter 17, B "evidence"): the things the evidence
// thread is played with. Built with the rooms and the island (principal68.js, hq613.js), only under the chapter's switch
// (?ch1718=old: none of it). The story is story/ch17evidence.js.
//   books17(B, R, front)  the Library: three books a little out of their shelves, a slip of paper in each (FunFrock's
//                         notes in their margins). R.ev17lib = { books: [{ key, x, z }], card: { x, z } } (world)
//   hook17(group, at)     the island: the guard's half of the press key on a nail on the east side of Tull's sentry box.
//                         → { at (world), setVisible(b) }
//   press17(B, R)         the guardroom (HQ-613's p68_hq): FunFrock's records press against the right-hand wall, a tall
//                         iron cabinet with two keyholes (OFFICER, GUARD). Opened: three gauges over three taps, painted
//                         pipes from each tap to the gauge above it and all three into the middle gauge (the pressure
//                         puzzle), a drawer at its foot. R.ev17 = { front, taps [3], drawer, set(st, now) } (world spots)
//   file17(B, R)          the embassy's hall: the survey file on the council's table (shown at the chapter's end).
// Cost: the books one draw; the hook one; the press: its body one, each door one, its panel one, the needles one
// (instanced), the tap handles one (instanced), the drawer one and the file in it one; the file on the table one. No light. One collider (the press's box).
// Evidence: automated runtime only (SwiftShader).
import * as THREE from 'three';
import { mergeGeos, VC } from './kit.js';
import { CRITIC } from './critic2412.js';

const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const M = (x, y, z, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(1, 1, 1));
// a geometry in one flat colour (vertex colours), placed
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

// ---------------------------------------------------------------- the Library's three books
// (local: the back wall's shelves' front at z = front; the left wall's at x = −W/2 + 0.48)
export const BOOKS17 = [
  { key: 'tides', x: 3.9, y: 1.18, wall: 'back', color: '#3a6a8a' },    // the back wall, by the ladder
  { key: 'stones', x: -2.3, y: 0.98, wall: 'back', color: '#7a4a2a' },  // the back wall, left of the middle
  { key: 'locks', z: 2.6, y: 1.24, wall: 'left', color: '#5a6a3a' },    // the left wall, nearest the door
];
export function books17(B, R, W, D, front = -D / 2 + 0.47) {
  const list = [], out = [], left = -W / 2 + 0.47;
  for (const b of BOOKS17) {
    const back = b.wall === 'back', ry = back ? 0 : Math.PI / 2;
    // the book: out of the row by 6 cm; the slip: up out of its top, a little to one side
    const bx = back ? b.x : left + 0.05, bz = back ? front + 0.05 : b.z;
    list.push(piece(box(0.05, 0.25, 0.19), b.color, M(bx, b.y, bz, ry)));
    list.push(piece(box(0.052, 0.02, 0.192), '#c8a050', M(bx, b.y + 0.08, bz, ry)));
    list.push(piece(box(0.006, 0.09, 0.05), '#f4f0e2', M(bx + (back ? 0 : 0.03), b.y + 0.16, bz + (back ? 0.03 : 0), ry)));
    const sx = back ? b.x : left + 0.42, sz = back ? front + 0.42 : b.z;
    out.push({ key: b.key, ...B.world(sx, sz), y: b.y });
  }
  vcMesh(list, B.group, 'ev17books', { cast: false });
  R.ev17lib = { books: out, card: { ...B.world(W / 2 - 0.95, -3.2) } };
}

// ---------------------------------------------------------------- the guard's half on Tull's sentry box
// at: the nail's place in the island's frame { x, y, z } (local), ox/oz the island's origin
export function hook17(group, at, ox, oz) {
  const list = [
    piece(box(0.02, 0.02, 0.06), '#2a2a2e', M(at.x + 0.03, at.y + 0.1, at.z)),                       // the nail
    piece(new THREE.TorusGeometry(0.035, 0.009, 5, 10), '#c8a050', M(at.x + 0.03, at.y + 0.06, at.z, Math.PI / 2)),   // the bow
    piece(box(0.012, 0.11, 0.014), '#c8a050', M(at.x + 0.03, at.y - 0.02, at.z)),                    // the shank
    piece(box(0.012, 0.03, 0.03), '#c8a050', M(at.x + 0.03, at.y - 0.06, at.z + 0.02)),              // the bit
    piece(box(0.004, 0.05, 0.035), '#e8e0cc', M(at.x + 0.012, at.y + 0.17, at.z - 0.05)),            // a tag: GUARD
  ];
  const m = vcMesh(list, group, 'ev17hook', { cast: false });
  return { at: { x: at.x + ox + 0.03, z: at.z + oz }, setVisible(b) { m.visible = !!b; } };
}

// ---------------------------------------------------------------- the records press in the guardroom
// The press against the right-hand wall (x = W/2), centred at z = PZ, 1.9 m along it; its front at FX. Inside, on its
// back plate: three gauges over three taps, in three columns (−0.55, 0, +0.55 along the wall). Each outer tap's copper
// pipe runs up to its own gauge; a brass manifold takes a branch from every tap into the middle gauge. Gauges read
// 0 to 4 steps (the needle −110° to +110°, upright at 2); a green band at each gauge's right reading, red past 2.
const PZ = 0.95, FX = 2.97, BACK = 3.36, COLS = [-0.55, 0, 0.55], GY = 1.62, TY = 0.98, DIAL = 0.13;
export const PRESS_GOAL = [1, 2, 1];   // the right readings, left to right (story/ch17evidence.js: taps 1, 0, 1)
const ang = (v) => (-110 + v * 55) * Math.PI / 180;
export function press17(B, R) {
  // (CRITIC-2412 C3: by the right-hand wall its open front was turned from the camera, and he stood behind it as a blue
  //  shape through the whole puzzle. By the left wall, turned half round: the camera looks into it. The cot is where it
  //  was: hq613.js. All below is written for the right-hand wall; `at` is the turn)
  const g = CRITIC ? new THREE.Group() : B.group, at = (x, z) => (CRITIC ? [-x, 2 * PZ - z] : [x, z]);
  if (CRITIC) { g.rotation.y = Math.PI; g.position.z = 2 * PZ; g.name = 'ev17'; B.group.add(g); }
  const iron = '#3b3f45', ironL = '#50565e', copper = '#c8743a', brass = '#c89a3c', face = '#efe9da';
  // the body: back plate, sides, top, bottom, a plinth (open at the front: the doors close it)
  const body = [
    piece(box(0.06, 2.2, 1.9), iron, M(BACK + 0.07, 1.1, PZ)),
    piece(box(0.44, 2.2, 0.05), iron, M((FX + BACK) / 2 + 0.03, 1.1, PZ - 0.925)), piece(box(0.44, 2.2, 0.05), iron, M((FX + BACK) / 2 + 0.03, 1.1, PZ + 0.925)),
    piece(box(0.5, 0.08, 1.95), ironL, M((FX + BACK) / 2 + 0.02, 2.22, PZ)), piece(box(0.46, 0.1, 1.9), ironL, M((FX + BACK) / 2 + 0.03, 0.05, PZ)),
    piece(box(0.44, 0.04, 1.85), ironL, M((FX + BACK) / 2 + 0.03, 0.62, PZ)),   // the shelf over the drawer
    // a brass name plate on the top rail (no words: the doors' plates say it)
    piece(box(0.01, 0.06, 0.5), brass, M(FX - 0.005, 2.16, PZ)),
  ];
  vcMesh(body, g, 'ev17press');
  B.col(at(BACK - 0.12, PZ)[0], PZ, 0.27, 0.97, 2.26, { noStand: true });   // (the press, its doors shut or open: the leaves have none)
  // the panel on the back plate: the gauges' faces and bands, the pipes, the taps' stems and wheels' rims
  const P = [], dial = (cz, goal) => {
    const at = (rr, a0, a1, color, dx) => { const ge = new THREE.RingGeometry(rr[0], rr[1], 18, 1, Math.PI / 2 - a1, a1 - a0); ge.rotateY(-Math.PI / 2); P.push(piece(ge, color, M(BACK - dx, GY, PZ + cz))); };
    { const ge = new THREE.CircleGeometry(DIAL, 24); ge.rotateY(-Math.PI / 2); P.push(piece(ge, face, M(BACK - 0.012, GY, PZ + cz))); }
    { const ge = new THREE.CylinderGeometry(DIAL + 0.02, DIAL + 0.02, 0.03, 24, 1, true); ge.rotateZ(Math.PI / 2); P.push(piece(ge, brass, M(BACK - 0.02, GY, PZ + cz))); }
    at([DIAL * 0.62, DIAL * 0.92], ang(goal) - 0.26, ang(goal) + 0.26, '#3aa84a', 0.014);   // the green band at its right reading
    at([DIAL * 0.62, DIAL * 0.92], ang(2.5), ang(4.15), '#c8302a', 0.014);                  // the red past 2
    for (let v = 0; v <= 4; v++) { const a = ang(v), ge = box(0.004, 0.022, 0.006); P.push(piece(ge, '#2a2a2a', M(BACK - 0.015, GY + Math.cos(a) * DIAL * 0.8, PZ + cz + Math.sin(a) * DIAL * 0.8, 0, a))); }
  };
  COLS.forEach((c, i) => dial(c, PRESS_GOAL[i]));
  const pipe = (y0, y1, cz, color, r = 0.018) => P.push(piece(new THREE.CylinderGeometry(r, r, y1 - y0, 8), color, M(BACK - 0.03, (y0 + y1) / 2, PZ + cz)));
  for (const c of COLS) { pipe(TY + 0.05, 1.2, c, copper); pipe(1.2, GY - DIAL - 0.02, c, c ? copper : brass); }
  // the manifold (brass): along under the gauges from the left column to the right, up into the middle gauge
  P.push(piece(new THREE.CylinderGeometry(0.02, 0.02, 1.16, 8).rotateX(Math.PI / 2), brass, M(BACK - 0.065, 1.24, PZ)));
  for (const c of COLS) P.push(piece(box(0.05, 0.06, 0.06), brass, M(BACK - 0.05, 1.24, PZ + c)));
  for (const c of COLS) { P.push(piece(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 10).rotateZ(Math.PI / 2), ironL, M(BACK - 0.06, TY, PZ + c))); P.push(piece(new THREE.TorusGeometry(0.075, 0.012, 6, 16).rotateY(Math.PI / 2), '#a83a2a', M(BACK - 0.12, TY, PZ + c))); }
  // the drawer's slot under the shelf, its frame
  P.push(piece(box(0.02, 0.36, 1.0), '#1e2024', M(BACK - 0.02, 0.36, PZ)));
  vcMesh(P, g, 'ev17panel', { cast: false });
  // the needles (instanced: one draw), the tap handles (one draw): rotated about the plate's normal (x)
  const nGeo = box(0.006, 0.105, 0.008).translate(0, 0.04, 0); nGeo.rotateY(-Math.PI / 2);   // (after the turn: its thin side along x)
  const needles = new THREE.InstancedMesh(nGeo, new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.6 }), 3); needles.name = 'ev17needles'; g.add(needles);
  const hGeo = box(0.03, 0.15, 0.03).translate(0, 0.06, 0); hGeo.rotateY(-Math.PI / 2);
  const handles = new THREE.InstancedMesh(hGeo, new THREE.MeshStandardMaterial({ color: '#c8302a', roughness: 0.5 }), 3); handles.name = 'ev17taps'; g.add(handles);
  needles.frustumCulled = handles.frustumCulled = false;
  // the doors: two leaves hung at the front's edges, swinging out into the room; the keyholes on their plates
  const leaf = (side) => {   // side −1: hinged at PZ − 0.95, reaching +z; +1: hinged at PZ + 0.95, reaching −z
    const hinge = new THREE.Group(); hinge.position.set(FX - 0.02, 0, PZ + side * 0.95); g.add(hinge);
    const L = [piece(box(0.04, 2.08, 0.94), iron, M(0, 1.1, -side * 0.475)),
      piece(box(0.012, 0.16, 0.12), brass, M(-0.025, 1.12, -side * 0.86)),                   // the keyhole plate
      piece(box(0.006, 0.05, 0.016), '#141414', M(-0.032, 1.11, -side * 0.86)),              // the keyhole
      piece(box(0.012, 0.05, 0.3), face, M(-0.025, 1.42, -side * 0.6)),                     // the plate's label: OFFICER / GUARD
      ...[0.4, 1.8].map((y) => piece(box(0.05, 0.06, 0.94), ironL, M(-0.005, y, -side * 0.475)))];
    vcMesh(L, hinge, 'ev17door');
    return { hinge, to: side * 1.75 };
  };
  const doors = [leaf(-1), leaf(1)];
  // the drawer (with the file in it), slid out when the press lets it go
  const drawer = new THREE.Group(); drawer.position.set(BACK - 0.22, 0.32, PZ); g.add(drawer);
  vcMesh([piece(box(0.36, 0.2, 0.9), ironL, M(0, 0, 0)), piece(box(0.02, 0.04, 0.16), brass, M(-0.19, 0.03, 0))], drawer, 'ev17drawer', { cast: false });
  const fileInDrawer = vcMesh([piece(box(0.3, 0.03, 0.4), '#d8c8a0', M(0.0, 0.115, -0.1, 0.1)), piece(box(0.3, 0.012, 0.4), '#8a3a2a', M(0.0, 0.134, -0.1, 0.1))], drawer, 'ev17drawerfile', { cast: false });
  // the state: doors (0..1), taps [3] (0 shut, 1 half, 2 full: the handle −90°, 0°, +90°), readings [3] (0..4), drawer
  const cur = { door: 0, taps: [0, 0, 0], read: [0, 0, 0], drawer: 0 }, want = { door: 0, taps: [0, 0, 0], read: [0, 0, 0], drawer: 0, file: true };
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s1 = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
  const put = () => {
    const k = cur.door, ease = k * k * (3 - 2 * k);
    for (const d of doors) d.hinge.rotation.y = d.to * ease;
    COLS.forEach((c, i) => {
      e.set(ang(cur.read[i]), 0, 0, 'XYZ'); q.setFromEuler(e); mtx.compose(p.set(BACK - 0.02, GY, PZ + c), q, s1); needles.setMatrixAt(i, mtx);
      e.set((cur.taps[i] - 1) * Math.PI / 2, 0, 0, 'XYZ'); q.setFromEuler(e); mtx.compose(p.set(BACK - 0.13, TY, PZ + c), q, s1); handles.setMatrixAt(i, mtx);
    });
    needles.instanceMatrix.needsUpdate = handles.instanceMatrix.needsUpdate = true;
    drawer.position.x = BACK - 0.22 - cur.drawer * 0.34;
    fileInDrawer.visible = want.file;
    const inside = cur.door > 0.02; needles.visible = handles.visible = inside;
  };
  const near = (a, b, r) => (Math.abs(b - a) <= r ? b : a + Math.sign(b - a) * r);
  const sync = (dt) => {
    cur.door = near(cur.door, want.door, dt / 1.4);
    cur.drawer = near(cur.drawer, want.drawer, dt / 0.8);
    for (let i = 0; i < 3; i++) { cur.taps[i] = near(cur.taps[i], want.taps[i], dt * 3); cur.read[i] = near(cur.read[i], want.read[i], dt * 2.4); }
    put();
  };
  put();
  R.updaters.push((dt) => sync(Math.min(dt, 0.1)));
  const W = (x, z) => ({ ...B.world(...at(x, z)) });
  R.ev17 = { out: CRITIC ? 1 : -1,   // (the way out of its front, along x)
    front: W(FX - 0.55, PZ), taps: COLS.map((c) => W(FX - 0.5, PZ + c)), tapAt: COLS.map((c) => ({ ...W(BACK - 0.12, PZ + c), y: TY })), drawer: W(FX - 0.5, PZ), drawerAt: { ...W(BACK - 0.4, PZ), y: 0.45 },
    gaugeAt: COLS.map((c) => ({ ...W(BACK - 0.02, PZ + c), y: GY })),
    // st: { open, taps [3], read [3], drawer, file }  (now: on a load, no swing)
    set(st, now = false) {
      want.door = st.open ? 1 : 0; want.taps = st.taps.slice(); want.read = st.read.slice(); want.drawer = st.drawer ? 1 : 0; want.file = !!st.file;
      fileInDrawer.visible = want.file;
      if (now) { cur.door = want.door; cur.drawer = want.drawer; cur.taps = want.taps.slice(); cur.read = want.read.slice(); put(); }
    },
    get state() { return { door: cur.door, taps: cur.taps.slice(), read: cur.read.slice(), drawer: cur.drawer }; },
    meshes: { needles, handles, drawer, doors: doors.map((d) => d.hinge) },
  };
}

// ---------------------------------------------------------------- the survey file on the council's table
// (the table's middle length: local (0, −2.35), 1.7 × 0.8, its top at 0.76)
export function file17(B, R) {
  const m = vcMesh([piece(box(0.3, 0.02, 0.22), '#8a3a2a', M(0.12, 0.775, -2.12, 0.18)), piece(box(0.28, 0.022, 0.2), '#e4d8b8', M(0.12, 0.78, -2.12, 0.18)), piece(box(0.3, 0.004, 0.03), '#8a3a2a', M(0.12, 0.792, -2.04, 0.18))], B.group, 'ev17file', { cast: false });
  m.visible = false;
  R.ev17file = { setVisible(b) { m.visible = !!b; } };
}
