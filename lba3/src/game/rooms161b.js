// ROOMS-161b (ORDER-161 step 3, the owner 16.12: "every room that was in LBA2 at the same size"; REF-160's "Room sizes"):
// the rooms under 20 % of the original, at the original's size and plan. Layouts from REF-160 (captures/ref-160/plan_N.png,
// measured in our scale: a grid square 0.87 m, Twinsen 2.1 m); our own geometry and each room's existing kit and
// materials (props.js, roomdress.js); nothing of LBA1's or LBA2's meshes, pictures, sounds or words.
//   office   the Water Office in LBA2's museum (scene 15), 37.8 × 33.6 m wall to wall (LBA2 38.2 × 33.9; ours was 8 × 7):
//            the museum's five rooms on one floor, as its plan: the reception by the street door (Gilbert's counter where
//            the museum's clerk stood), the south hall (Mira's desk where Miss Bloop's office was, the pipe map on its
//            west wall), the long west hall of the old exhibits, the corridor, and the old strongroom in the north-west
//            corner, now the mains room (the valve hatch, CH1416-POLISH, the gauges where the museum's switches were).
//            Twelve years on: FunFrock's museum closed with him; the town's water works took the building. The plinths
//            and glass cases of the exhibits hold pipe fittings, gauges and the first water register now; the museum's
//            plaque is still on the wall under the office's board.
// Walls, as LBA2's cut-away view: a room's far walls (north, west) stand full height where nothing of the floor lies
// behind them; every wall nearer the camera than a floor (the south and east rims, and the walls between two rooms) is a
// low rim or a low divider, so nothing nearer the camera hides Twinsen.
//
// `?rooms161=old` (ORDER-161's one switch, rooms161.js ROOMS161): every room here is as it was.
//
// CONTRACT
//   buildOffice161(scene, physics) → R   (interiors.js buildOffice, with the switch on)
//   OFFICE161: { W, D, OX, OZ, regions, … } the office's plan in its own metres, for the tests
//   office161Rounds(HOUSE_ROUNDS, ROUND_FLOORS): Gilbert's and Mira's rounds on the larger plan (roomlife.js)
import * as THREE from 'three';
import { RoomBuilder, blueRocks, glowSprite } from './interiors.js';
import { DOORSCIT2412 } from './doorscit2412.js';
import { nearGap } from './fardoors2312.js';
import { ROOMS161, joist, lampRose, lampJoists } from './rooms161.js';   // (ROOMS-161 fixes 17.12: the hanging lamps' joists)
import { Kit, MAT, M, rbox, plane, cyl, sphere, torus, lathe, canvasTex, softMat } from './props.js';
import { wears, doorSill } from './roomkinds2312.js';   // (TEXROUND-2312)
import * as P from './props.js';
import { goodsShelf, boxStack, sackPile, basket } from './roomdress.js';
import { CP16 } from './ch1416polish.js';
import { loadKit122, kit122 } from './kit122.js';   // (the Library's own kit, principal68s2.js's: shelves, reading tables, the catalogue)
import { loadKit126, kit126 } from './kit126.js';
import { KCOL } from './principal68s2cols.js';
import { mergeStatic } from '../engine/merge.js';
import { ZFIGHT1812, roomFrameSlab, settleKit } from './zfight1812.js';
import { PLACES } from './places2512.js';   // (PLACES-2512; ?places2512=old)
import { HOLES, opening, rect } from './holes2512.js';   // (HOLES-2512: real openings; ?holes2512=old)

export { ROOMS161 };
// (FIGHT-1812c) ?fight1812=old: the mains room's divider at Door2 never cut, as before
const F1812 = typeof location === 'undefined' || !/[?&]fight1812=old\b/.test(location.search);

// ================================================================ shared: a room laid out as LBA2's plan
// The plan's rooms are rectangles [x0, z0, x1, z1] in the plan's metres (x east, z south, as REF-160's pictures); a wall
// line is the wall's centre. pl(x, z) → the room's own metres (from its centre).
function planRoom(B, { OX, OZ, H, t = 0.4, floor, slab, wall, rim = 0.45 }) {
  const k = B.k, R = B.room;
  const L = (x, z) => [x - OX, z - OZ];
  R.bounds = [];
  B.rimH = rim;   // (CUT-1812: a divider cut near him stands as high as the rims)
  // a floor rectangle: tiles to its lines (and t/2 past the walled ones, under the wall), its slab, its collider; `open`
  // the sides that meet another floor ('n','s','w','e': nothing drawn past them, no seam doubled)
  const area = (x0, z0, x1, z1, open = '') => {
    const e = (s) => (open.includes(s) ? 0 : t / 2);
    const [a0, b0] = L(x0 - e('w'), z0 - e('n')), [a1, b1] = L(x1 + e('e'), z1 + e('s'));
    if (ZFIGHT1812) k.add(roomFrameSlab(new THREE.BoxGeometry(a1 - a0, 0.1, b1 - b0), (a0 + a1) / 2, (b0 + b1) / 2), floor, 0, -0.05, 0);   // (ZFIGHT-1812: the tiles counted from the room's centre: no half-tile jump at a seam)
    else k.add(new THREE.BoxGeometry(a1 - a0, 0.1, b1 - b0), floor, (a0 + a1) / 2, -0.05, (b0 + b1) / 2);
    k.add(new THREE.BoxGeometry(a1 - a0, 0.7, b1 - b0), slab, (a0 + a1) / 2, -0.45, (b0 + b1) / 2);
    const [c0, d0] = L(x0, z0), [c1, d1] = L(x1, z1);
    B.col((c0 + c1) / 2, (d0 + d1) / 2, (c1 - c0) / 2 + 0.05, (d1 - d0) / 2 + 0.05, 0, { seeThrough: true, bottom: -1 });
    R.bounds.push({ x0: B.cx + c0 + (open.includes('w') ? 0 : t / 2), x1: B.cx + c1 - (open.includes('e') ? 0 : t / 2), z0: B.cz + d0 + (open.includes('n') ? 0 : t / 2), z1: B.cz + d1 - (open.includes('s') ? 0 : t / 2) });
  };
  // a far wall, full height (north: along x, its face to +z; west: along z, its face to +x); openings [{ kind, at, w,
  // h, y0, … }] with `at` the plan's coordinate along the wall. `cut`: a floor of the plan lies behind it, so from there
  // it would stand between Twinsen and the camera: it is drawn on its own (its kit returned, for what hangs on it) and
  // cut down to a low rim while he is behind it (LBA2's cut-away; cutWalls below)
  const cuts = [];
  const far = (side, c, a0, a1, openings = [], { cut = false } = {}) => {
    let kk = k, g = null;
    if (cut) { g = new THREE.Group(); g.userData.keep = true; B.group.add(g); kk = new Kit(g); }
    const k0 = B.k; B.k = kk;
    if (side === 'n') {
      const [x, z] = L(a0, c);
      kk.at(x, 0, z + t / 2, 0, () => B.wallRun(a1 - a0, { ...wall, H, t }, openings.map((p) => ({ ...p, at: p.at - a0 })), 0, 0, -1));
      const [m0, mz] = L((a0 + a1) / 2, c); B.col(m0, mz, (a1 - a0) / 2 + t / 2, t / 2, H);
    } else {
      const [x, z] = L(c, a1);
      kk.at(x + t / 2, 0, z, Math.PI / 2, () => B.wallRun(a1 - a0, { ...wall, H, t }, openings.map((p) => ({ ...p, at: a1 - p.at })), 0, 0, 1));
      const [mx, m1] = L(c, (a0 + a1) / 2); B.col(mx, m1, t / 2, (a1 - a0) / 2 + t / 2, H);
    }
    B.k = k0;
    if (!cut) return k;
    // the stub left standing while it is cut: a low rim and its cap, as the near rims
    const stub = new THREE.Group(); stub.userData.keep = true; stub.visible = false; B.group.add(stub);
    const sk = new Kit(stub), [x0, z0] = side === 'n' ? L(a0, c) : L(c, a0), [x1, z1] = side === 'n' ? L(a1, c) : L(c, a1);
    const [w, d] = side === 'n' ? [x1 - x0 + t, t] : [t, z1 - z0 + t];
    sk.add(new THREE.BoxGeometry(w, rim, d), slab, (x0 + x1) / 2, rim / 2, (z0 + z1) / 2);
    sk.add(rbox(w + 0.1, 0.12, d + 0.1, 0.05), wall.cap, (x0 + x1) / 2, rim + 0.04, (z0 + z1) / 2);
    cuts.push({ side, at: side === 'n' ? B.cz + z0 : B.cx + x0, a0: side === 'n' ? B.cx + x0 : B.cz + z0, a1: side === 'n' ? B.cx + x1 : B.cz + z1, g, stub, kit: kk, sk, cut: false });
    return kk;
  };
  // the cut walls drawn, and cut while Twinsen stands behind one: the camera's line of sight to him (from his feet, level)
  // crosses the wall within REACH m (nearer than that the wall hides him; farther, the camera's height clears it)
  const REACH = 8, DIV_REACH = 2.4;
  const cutWalls = () => {
    // (ZFIGHT-1812: a cut wall is its own Kit; its ends and caps lay in the main walls' and the floor's faces, which
    //  settleKit cannot see from one Kit: settled together first, the wall with the room's pieces, its stub likewise)
    if (ZFIGHT1812 && cuts.length) { const main = [...k.buckets]; settleKit([...main, ...cuts.flatMap((w) => [...w.kit.buckets])]); settleKit([...main, ...cuts.flatMap((w) => [...w.sk.buckets])]); }
    for (const w of cuts) { w.kit.flush(); w.sk.flush(); }
    if (!cuts.length) return;
    const set = (w, on) => { if (on === w.cut) return; w.cut = on; w.g.visible = !on; w.stub.visible = on; };
    R.updaters.push(() => {
      const G = globalThis.game; if (!G || G.room !== R || !G.camera) return;
      const h = G.hero.pos, cp = G.camera.position; let dx = cp.x - h.x, dz = cp.z - h.z; const n = Math.hypot(dx, dz) || 1; dx /= n; dz /= n;
      for (const w of cuts) {
        let on = false;
        const reach = w.reach ?? REACH;
        if (w.side === 'n') { if (h.z < w.at && dz > 0.05) { const s = (w.at - h.z) / dz, x = h.x + dx * s; on = s < reach && x > w.a0 - 0.6 && x < w.a1 + 0.6; } }
        else if (h.x < w.at && dx > 0.05) { const s = (w.at - h.x) / dx, z = h.z + dz * s; on = s < reach && z > w.a0 - 0.6 && z < w.a1 + 0.6; }
        set(w, on);
      }
    });
    const prev = R.resetCut; R.resetCut = () => { for (const w of cuts) set(w, false); prev?.(); };
    R.cut161 = cuts;   // (tests/rooms161b.mjs reads which wall is cut)
  };
  // a near rim (low, as the shell's south and east rims), solid to full height; gaps [{ at, w }] for doors
  const near = (side, c, a0, a1, gaps = []) => {
    const runs = []; let a = a0;
    for (const g of [...gaps].sort((p, q) => p.at - q.at)) { runs.push([a, g.at - g.w / 2]); a = g.at + g.w / 2; }
    runs.push([a, a1]);
    for (const [s0, s1] of runs) {
      if (s1 - s0 < 0.02) continue;
      const m = (s0 + s1) / 2, l = s1 - s0 + t;
      const [x, z] = side === 's' ? L(m, c) : L(c, m);
      const [w, d] = side === 's' ? [l, t] : [t, l];
      k.add(new THREE.BoxGeometry(w, rim, d), slab, x, rim / 2, z);
      k.add(rbox(w + 0.1, 0.12, d + 0.1, 0.05), wall.cap, x, rim + 0.04 + (side === 's' ? 0 : 0.006), z);
      B.col(x, z, w / 2, d / 2, H);
    }
    // a door through a rim: a sill and two capped posts, so the gap reads as the way out
    for (const g of gaps) {
      const [x, z] = side === 's' ? L(g.at, c) : L(c, g.at);
      if (DOORSCIT2412) nearGap(B, side === 's' ? x : x + t / 2, side === 's' ? z + t / 2 : z, side === 's' ? 0 : Math.PI / 2, g.w);   // (DOORS-2412: what lies past it)
      const along = side === 's' ? [1, 0] : [0, 1];
      k.add(rbox(side === 's' ? g.w + 0.1 : t + 0.1, 0.04, side === 's' ? t + 0.1 : g.w + 0.1, 0.01), doorSill(B.room.id), x, 0.012, z);
      for (const s of [-1, 1]) {
        const px = x + along[0] * s * (g.w / 2 + 0.16), pz = z + along[1] * s * (g.w / 2 + 0.16);
        k.add(rbox(side === 's' ? 0.32 : t + 0.06, 0.95, side === 's' ? t + 0.06 : 0.32, 0.04), wall.body, px, 0.475, pz);
        k.add(rbox(side === 's' ? 0.4 : t + 0.14, 0.1, side === 's' ? t + 0.14 : 0.4, 0.04), wall.cap, px, 0.99, pz);
      }
    }
  };
  // a low divider between two rooms of the plan (LBA2's walls between rooms, cut down: B.partition), doors [{ at, w }]
  // `cut` (FIGHT-1812c, a divider running north–south only): drawn on its own and cut down to the rim's height while
  // Twinsen stands just west of it, as the far walls are: at 1.15 m with its rounded ends it hid him to the hips from
  // the camera (the see-through silhouette) when he stood at its doorway; nearer than DIV_REACH m only, farther the
  // camera's height clears it
  const divider = (x0, z0, x1, z1, doors = [], h = 1.15, { cut = false } = {}) => {
    const [a, b] = L(x0, z0), [c, d] = L(x1, z1);
    const along = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    const o = { t: 0.3, body: wall.body, cap: wall.cap, rail: wall.rail, low: wall.low, dado: 0.7, doors: doors.map((g) => ({ at: along ? g.at - x0 : g.at - z0, w: g.w })) };
    if (!cut || along) { B.partition(a, b, c, d, { h, ...o }); return; }
    const k0 = B.k, g = new THREE.Group(), stub = new THREE.Group();
    g.userData.keep = true; stub.userData.keep = true; stub.visible = false; B.group.add(g, stub);
    const kk = new Kit(g), sk = new Kit(stub);
    B.k = kk; B.partition(a, b, c, d, { h, ...o, cut: false });   // (its own cut: not CUT-1812's as well)
    B.k = sk; B.partition(a, b, c, d, { h: rim, ...o, rail: null, col: false, cut: false });
    B.k = k0;
    cuts.push({ side: 'w', at: B.cx + a, a0: B.cz + Math.min(b, d), a1: B.cz + Math.max(b, d), g, stub, kit: kk, sk, cut: false, reach: DIV_REACH });
  };
  return { L, area, far, near, divider, cutWalls, cuts };
}

// a glass case on a stand (the museum's: kept, the water works' things in it now); returns its footprint
function glassCase(k, { w = 1.4, d = 0.6, h = 0.9, gh = 0.55, pal = 'dark', inside = null }) {
  const wood = MAT.wood(pal), br = MAT.brass();
  k.add(rbox(w, h, d, 0.02), wood, 0, h / 2, 0);
  k.add(rbox(w + 0.06, 0.05, d + 0.06, 0.015), wood, 0, h + 0.025, 0);
  k.add(rbox(w - 0.06, 0.012, d - 0.06, 0.004), MAT.cloth('#2f4a3a', '#1f3a2a'), 0, h + 0.056, 0);
  if (inside) k.at(0, h + 0.06, 0, 0, () => inside(k));
  k.add(new THREE.BoxGeometry(w - 0.04, gh, d - 0.04), MAT.glass('#d8f0ff', 0.2), 0, h + 0.05 + gh / 2, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.add(rbox(0.025, gh, 0.025, 0.006), br, sx * (w / 2 - 0.02), h + 0.05 + gh / 2, sz * (d / 2 - 0.02));
  for (const sz of [-1, 1]) k.add(rbox(w, 0.025, 0.025, 0.006), br, 0, h + 0.05 + gh, sz * (d / 2 - 0.02));
  for (const sx of [-1, 1]) k.add(rbox(0.025, 0.025, d, 0.006), br, sx * (w / 2 - 0.02), h + 0.05 + gh, 0);
  return { hw: w / 2 + 0.03, hd: d / 2 + 0.03, top: h + gh + 0.06 };
}
// a rope barrier's post (brass, a round foot) and the rope between two
const ropePost = (k, x, z) => { const br = MAT.brass(); k.add(lathe([[0.001, 0], [0.14, 0], [0.15, 0.03], [0.05, 0.06], [0.03, 0.1], [0.001, 0.1]], 14), br, x, 0, z); k.add(cyl(0.022, 0.022, 0.86, 8), br, x, 0.5, z); k.add(sphere(0.045, 10, 8), br, x, 0.95, z); };
const rope = (k, x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0); k.add(cyl(0.02, 0.02, l, 6), MAT.cloth('#8a2a22', '#5a1a14'), (x0 + x1) / 2, 0.84, (z0 + z1) / 2, a, { rx: Math.PI / 2 }); };
// a picture of the water works, our own: the old tower and its pipes (kind 0), the first pump (kind 1)
const worksPicture = (kind) => canvasTex(256, 192, (x, W, H) => {
  x.fillStyle = kind ? '#e8dcc0' : '#d8e4e8'; x.fillRect(0, 0, W, H);
  x.strokeStyle = '#3a3428'; x.fillStyle = '#3a3428'; x.lineWidth = 3;
  if (!kind) {
    x.fillStyle = '#7a8a90'; x.fillRect(96, 40, 64, 46); x.fillStyle = '#5a6a70'; x.fillRect(96, 36, 64, 8);
    x.lineWidth = 5; for (const s of [104, 152]) { x.beginPath(); x.moveTo(s, 86); x.lineTo(s - (s < 128 ? 14 : -14), 170); x.stroke(); }
    x.lineWidth = 2; x.beginPath(); x.moveTo(100, 120); x.lineTo(156, 120); x.moveTo(94, 150); x.lineTo(162, 150); x.stroke();
    x.strokeStyle = '#2f6a8a'; x.lineWidth = 4; x.beginPath(); x.moveTo(128, 86); x.lineTo(128, 176); x.lineTo(240, 176); x.stroke();
    x.fillStyle = '#4f7a50'; x.fillRect(0, 176, W, 16);
  } else {
    x.fillStyle = '#8a6a3a'; x.fillRect(70, 120, 120, 40); x.fillStyle = '#b8302a'; x.beginPath(); x.arc(110, 100, 26, 0, 7); x.fill();
    x.fillStyle = '#e8dcc0'; x.beginPath(); x.arc(110, 100, 18, 0, 7); x.fill();
    x.strokeStyle = '#b8302a'; x.lineWidth = 4; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; x.beginPath(); x.moveTo(110 - Math.cos(a) * 26, 100 - Math.sin(a) * 26); x.lineTo(110 + Math.cos(a) * 26, 100 + Math.sin(a) * 26); x.stroke(); }
    x.strokeStyle = '#c87a3a'; x.lineWidth = 7; x.beginPath(); x.moveTo(190, 140); x.lineTo(236, 140); x.lineTo(236, 30); x.stroke();
    x.fillStyle = '#3a3428'; x.fillRect(0, 160, W, 32);
  }
  x.strokeStyle = 'rgba(80,60,40,0.5)'; x.lineWidth = 8; x.strokeRect(0, 0, W, H);
});
// a painted board (the office's), our words: the room's existing English sign style
const boardTex = (lines, bg = '#2f5a4a', ink = '#f2ead6') => canvasTex(320, 112, (x, W, H) => {
  x.fillStyle = bg; x.fillRect(0, 0, W, H); x.strokeStyle = ink; x.lineWidth = 4; x.strokeRect(6, 6, W - 12, H - 12);
  x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle';
  lines.forEach((l, i) => { x.font = `bold ${i ? 18 : 30}px serif`; x.fillText(l, W / 2, H * (lines.length > 1 ? 0.38 + i * 0.32 : 0.52)); });
});

// ================================================================ the Water Office (LBA2's museum, scene 15)
// The plan's rooms (plan metres, wall centre lines; REF-160 plan_15):
//   A  the old strongroom (Switch1, Switch2 on its west wall, the open window north): the mains room now
//   B  the corridor east of it (B1) and down into the hall (B2); the museum's locked door in its north wall
//   C  the long west hall (the Twinsen portraits, the Book of Bù, the tunic and medallion): the old exhibits' hall
//   D  the south hall (Miss Bloop, the strongbox on its north wall): Mira's side, the pipe map on its west wall
//   E  the reception (the Grobo clerk at the counter, the cash register; the street door in its south wall): Gilbert's
export const OFFICE161 = (() => {
  const A = [0.43, 0.43, 9.13, 9.13], B1 = [9.13, 6.53, 16.95, 9.13], B2 = [12.6, 9.13, 16.95, 12.6], C = [3.05, 12.6, 16.95, 27.4], D = [16.95, 21.3, 27.4, 34.4], E = [27.4, 21.3, 38.6, 34.4];
  const OX = (0.43 + 38.6) / 2, OZ = (0.43 + 34.4) / 2;
  return { OX, OZ, W: 38.6 - 0.43 - 0.4, D: 34.4 - 0.43 - 0.4, H: 3.6, A, B1, B2, C, D, E,
    street: { x: 33.0, z: 34.4 }, door1: { x: 27.4, z: 27.0 }, door2: { x: 9.13, z: 7.83 }, lockedDoor: { x: 12.0, z: 6.53 },
    map: { x: 16.95, z: 30.2 }, hatch: { x: 5.2, z: 1.75 } };
})();
const O = OFFICE161;
const loc = (x, z) => [x - O.OX, z - O.OZ];

export function buildOffice161(scene, physics) {
  const B = new RoomBuilder(scene, physics, 'office', 1200, 0);
  const R = B.room, k = B.k, H = O.H;
  R.view = 13.5; R.follow = 0.8;
  const rail = MAT.wood('dark');
  const wall = { body: MAT.paper('#dde4cc', '#3f6f62', 'diamond'), low: MAT.wainscot('dark'), dado: 1.1, rail, cap: rail, beam: rail, posts: rail, postsAt: (L) => (L > 3 ? [0.48, L - 0.48] : []) };
  const floor = wears('office', 'floor', () => MAT.tiles('#b8643c', '#e6d6ae', '#7a5a40', true, 4)), slab = MAT.rubble('grey');
  const pr = planRoom(B, { OX: O.OX, OZ: O.OZ, H, floor, slab, wall });
  const L = loc;
  // where a thing goes, in plan metres: put(px, pz, ry, fn, opts) / at(px, y, pz, ry, fn) / col(px, pz, hw, hd, top)
  const put = (px, pz, ry, fn, opts = {}, ce) => B.put(px - O.OX, pz - O.OZ, ry, fn, opts, ce);
  const at = (px, y, pz, ry, fn) => k.at(px - O.OX, y, pz - O.OZ, ry, fn);
  const col = (px, pz, hw, hd, top, extra) => B.col(px - O.OX, pz - O.OZ, hw, hd, top, extra);

  // ---- floors (the plan's five rooms) and walls
  pr.area(...O.A); pr.area(...O.B1, 's'); pr.area(...O.B2, 'ns'); pr.area(...O.C, 'ne'); pr.area(...O.D, 'w'); pr.area(...O.E);
  // (B1's south side is open only where B2 meets it: the rest has the rim below; C's north is open only under B2, its
  //  east only by D; the rims and walls drawn over those edges cover the floor's seams)
  const vStreet = { tile: 'street' }, vYard = { tile: 'yard' };
  pr.far('n', O.A[1], O.A[0], O.A[2], [{ kind: 'window', at: 6.6, w: 1.5, h: 1.2, y0: 1.4, curtain: '#3f6f8a', view: vYard }]);
  pr.far('w', O.A[0], O.A[1], O.A[3]);
  const kB1 = pr.far('n', O.B1[1], O.B1[0], O.B1[2], [{ kind: 'door', at: O.lockedDoor.x, w: 1.1, h: 2.2, y0: 0, view: MAT.flat('#1a1612', 0.95) }], { cut: true });
  const kB2 = pr.far('w', O.B2[0], O.B2[1], O.B2[3], [], { cut: true });
  const kC = pr.far('n', O.C[1], O.C[0], O.B2[0], [], { cut: true });
  pr.far('w', O.C[0], O.C[1], O.C[3], [{ kind: 'window', at: 19.0, w: 1.1, h: 1.2, y0: 1.3, curtain: '#3f6f8a', view: vStreet }]);
  const kDn = pr.far('n', O.D[1], O.D[0], O.E[0], [], { cut: true });
  pr.far('n', O.E[1], O.E[0], O.E[2], [{ kind: 'window', at: 30.4, w: 1.1, h: 1.2, y0: 1.4, curtain: '#3f6f8a', view: vStreet }, { kind: 'window', at: 37.2, w: 1.1, h: 1.2, y0: 1.4, curtain: '#3f6f8a', view: vStreet }]);
  const kDw = pr.far('w', O.D[0], O.C[3], O.D[3], [], { cut: true });
  // the near rims: A's south and east (void beyond), B1's south to B2, the hall's east side, C's south, the south rim
  // with the street door, E's east side
  pr.near('s', O.A[3], O.A[0], O.B2[0]);
  pr.near('e', O.A[2], O.A[1], O.B1[1]);
  pr.near('e', O.B1[2], O.B1[1], O.D[1]);
  pr.near('s', O.C[3], O.C[0], O.D[0]);
  pr.near('s', O.D[3], O.D[0], O.E[2], [{ at: O.street.x, w: 1.6 }]);
  pr.near('e', O.E[2], O.E[1], O.E[3]);
  // the dividers: the strongroom's door into the corridor (Door2), the hall's door into the reception (Door1)
  pr.divider(O.A[2], O.B1[1], O.A[2], O.A[3], [{ at: O.door2.z, w: 1.4 }], 1.15, { cut: F1812 });   // (FIGHT-1812c: cut while he stands at Door2)
  pr.divider(O.E[0], O.E[1], O.E[0], O.E[3], [{ at: O.door1.z, w: 1.6 }]);
  // the street door: out to the town
  R.exits.push({ ...B.world(...L(O.street.x, O.street.z - 0.45)), r: 0.75, to: 'outdoor-office' });
  R.spawn = { ...B.world(...L(O.street.x, O.street.z - 1.75)), a: Math.PI };

  // ================================ E: the reception (Gilbert's counter where the museum's clerk stood)
  // the counter: an L, its long arm north–south (the plan's block at x 31–33), its short arm across the south end where
  // the public stands (the cash register's place)
  put(31.45, 26.0, Math.PI / 2, P.counter, { w: 3.9, pal: 'honey', top: MAT.wood('dark') });
  put(32.9, 28.4, 0, P.counter, { w: 2.6, pal: 'honey', top: MAT.wood('dark') });
  const cy = 1.05;
  P.deskBell(k, ...[L(32.4, 28.4)].map(([x, z]) => [x, cy, z]).flat());
  P.ledger(k, ...L(33.5, 28.42).reduce((a, v, i) => (i ? [...a, cy, v] : [v]), []), 0.1, '#2a4a7a');
  P.papers(k, ...L(31.48, 25.2).reduce((a, v, i) => (i ? [...a, cy, v] : [v]), []), 3, 4);
  at(31.5, cy, 26.9, Math.PI / 2 + 0.4, () => P.telephone(k));
  { const [x, z] = L(32.0, 28.45); k.add(lathe([[0.001, 0], [0.035, 0], [0.04, 0.03], [0.02, 0.05], [0.022, 0.06], [0.001, 0.06]], 10), MAT.glass('#1a2a5a', 0.85), x, cy, z); k.add(cyl(0.004, 0.002, 0.24, 4), MAT.flat('#f4efe2', 0.7), x + 0.02, cy + 0.12, z, 0, { rz: -0.35 }); }
  // the cash register on the short arm (S15's cash_register), a stamp
  at(33.0, cy, 28.38, 0, () => { k.add(rbox(0.42, 0.22, 0.36, 0.03), MAT.paint('#5a6a62', 0.5), 0, 0.11, 0); k.add(rbox(0.4, 0.12, 0.2, 0.02), MAT.paint('#3a4a42', 0.5), 0, 0.28, -0.06, 0, { rx: -0.4 }); for (let i = 0; i < 6; i++) k.add(cyl(0.022, 0.022, 0.02, 8), MAT.paint('#f2ead6', 0.4), -0.14 + (i % 3) * 0.14, 0.33, -0.08 + Math.floor(i / 3) * 0.07, 0, { rx: -0.4 }); k.add(rbox(0.36, 0.05, 0.38, 0.01), MAT.brass(), 0, 0.025, 0.02); });
  at(32.9, 2.35, 28.4, 0, () => P.hangingSign(k, 1.1, 0.28, P.CANV.sign('WATER'), H - 2.35));
  // Gilbert's stool behind the short arm
  at(33.6, 0, 27.55, 0, () => { k.add(lathe([[0.001, 0.66], [0.19, 0.66], [0.2, 0.7], [0.001, 0.72]], 16), MAT.wood('honey'), 0, 0, 0); for (let i = 0; i < 3; i++) k.add(cyl(0.02, 0.025, 0.68, 6), MAT.wood('dark'), Math.sin(i * 2.09) * 0.12, 0.33, Math.cos(i * 2.09) * 0.12, 0, { rx: Math.cos(i * 2.09) * 0.12, rz: -Math.sin(i * 2.09) * 0.12 }); k.add(torus(0.12, 0.01, 4, 14), MAT.brass(), 0, 0.25, 0, 0, { rx: Math.PI / 2 }); });
  B.ccol(...L(33.6, 27.55), 0.2, 0.72, { noStand: true, seeThrough: true });
  // the filing wall behind the counter, on the north wall (the plan's blocks there): cabinets, box files, rolled plans
  for (let i = 0; i < 4; i++) put(34.2 + i * 0.5, 21.83, 0, P.filingCabinet, { color: ['#6f7f6a', '#6a7a70'][i % 2], open: i === 2 ? 1 : -1 });
  for (let i = 0; i < 8; i++) at(34.05 + i * 0.09, 1.335, 21.83, 0, () => k.add(rbox(0.07, 0.3, 0.26, 0.008), MAT.cloth(['#7a2a22', '#2a4a7a', '#2f5e3a', '#8a6a2a'][i % 4], '#000'), 0, 0.15, 0, 0, { rz: i === 7 ? -0.25 : 0 }));
  for (let i = 0; i < 4; i++) at(35.6 + (i % 2) * 0.08, 1.375 + Math.floor(i / 2) * 0.07, 21.85, 0.2, () => k.add(cyl(0.035, 0.035, 0.55, 10), MAT.flat(['#efe6cc', '#e2d4a8'][i % 2], 0.9), 0, 0, 0, 0, { rz: Math.PI / 2 }));
  put(36.9, 21.92, 0, (kk) => goodsShelf(kk, { w: 1.4, h: 2.0, d: 0.36, rows: 4, pal: 'dark', seed: 7 }));
  put(38.2, 22.1, 0, P.pottedPlant, { kind: 'spiky', s: 1.1, potColor: '#3a6fb0' });
  at(35.0, 2.3, 21.5, 0, () => P.wallClock(k, 0.2));
  // the public side: the water cooler (the room's giver), the notice board and a bench on the north wall; plants;
  // the umbrella stand by the street door; a runner from the door to the counter
  put(28.0, 21.8, 0, P.waterCooler, { empty: true });
  B.giver('cooler', ...L(28.0, 21.8), ['life'], 1, { r: 1.0, top: 1.2 });
  at(29.6, 1.72, 21.5, 0, () => P.noticeBoard(k, 0.9, 0.6, 3));
  put(29.8, 21.85, 0, P.bench, { w: 1.6 });
  put(31.0, 21.85, 0, P.pottedPlant, { s: 1.05 });
  put(28.0, 33.9, 0, P.pottedPlant, { kind: 'spiky', s: 1.15, potColor: '#3a6fb0' });
  put(38.15, 33.9, 0, P.pottedPlant, { s: 1.1 });
  at(34.25, 0, 33.75, 0, () => {
    k.add(lathe([[0.001, 0], [0.14, 0], [0.15, 0.04], [0.13, 0.5], [0.15, 0.52], [0.13, 0.53], [0.12, 0.06], [0.001, 0.06]], 14), MAT.brass(), 0, 0, 0);
    for (const [a, c] of [[0.2, '#2a2a3a'], [-0.25, '#8a2a22']]) { k.add(lathe([[0.001, 0], [0.06, 0.25], [0.035, 0.6], [0.001, 0.7]], 8), MAT.cloth(c, '#000'), Math.sin(a) * 0.05, 0.25, Math.cos(a) * 0.05, 0, { rz: a }); k.add(torus(0.04, 0.008, 4, 10, Math.PI), MAT.wood('dark'), Math.sin(a) * 0.3, 1.0, 0, 0, { rz: a }); }
  });
  B.ccol(...L(34.25, 33.75), 0.17, 0.6, { noStand: true });
  at(33.0, 0, 31.4, 0, () => P.rug(k, 1.3, 4.6, ['#2a5a6a', '#8a3a2a', '#e0b050', '#f0e0b8', '#1a2a30'], 11));
  put(36.6, 33.9, 0, P.bench, { w: 1.5 });
  // (the reception's back corner: a low cupboard for the forms under the east rim)
  put(38.2, 25.4, -Math.PI / 2, P.chest, { w: 1.0, pal: 'dark' });
  // Gilbert's work desk behind the counter: the meter book, a meter taken apart; new meters in crates by it
  put(36.1, 25.4, Math.PI, P.desk, { w: 1.6, d: 0.75, pal: 'honey', leather: '#2f5a3a' });
  { const [x, z] = L(36.1, 25.4); P.ledger(k, x + 0.3, 0.78, z, 0.2, '#2f5e3a'); P.papers(k, x - 0.3, 0.78, z + 0.05, 3, 12);
    k.add(cyl(0.12, 0.12, 0.09, 14), MAT.brass(), x - 0.55, 0.83, z - 0.15); k.add(cyl(0.095, 0.095, 0.01, 14), MAT.flat('#f2ead2', 0.6), x - 0.55, 0.88, z - 0.15); }
  put(36.1, 24.45, 0, P.officeChair, { color: '#2e4a48' }, { noStand: true, seeThrough: true });
  for (const [px, pz, y, c] of [[37.9, 26.6, 0, '#4a6e62'], [37.9, 27.45, 0, '#8a6a3a'], [37.9, 26.6, 0.7, '#3f6a8a']]) put(px, pz, 0, (kk) => P.cargoCrate(kk, { w: 0.7, h: 0.7, d: 0.75, color: c }), { y, noCol: y > 0 });
  // the queue to the counter: the museum's brass rope posts, reused (twelve years: the same posts, a new purpose)
  { const q = [[30.9, 29.2], [30.9, 31.2], [30.9, 33.0]].map(([x, z]) => L(x, z)); for (const [x, z] of q) ropePost(k, x, z); for (let i = 0; i < q.length - 1; i++) rope(k, q[i][0], q[i][1], q[i + 1][0], q[i + 1][1]); for (const [x, z] of q) B.ccol(x, z, 0.16, 1.0, { noStand: true, seeThrough: true }); }
  // chairs for waiting along the divider to the hall, a stand of leaflets (connections, the meter, the water's price)
  for (const pz of [29.6, 30.5, 31.4]) put(27.85, pz, Math.PI / 2, (kk) => P.chair(kk, { pal: 'dark', cushion: '#2f6a7a' }));
  put(29.0, 28.6, 0.3, (kk) => P.infoStand(kk, { color: '#2f5a4a' }));
  // the museum's old sign by the door into the hall, under the office's own board (twelve years: the building changed hands)
  { const [x, z] = L(28.0, 21.5); k.add(plane(1.0, 0.36), MAT.map(boardTex(['CITADEL MUSEUM'], '#6a5a3a', '#e8d8b0'), 0.8), x + 1.6, 3.05, z + 0.02); k.add(plane(1.7, 0.6), MAT.map(boardTex(['WATER OFFICE', 'CONNECTIONS · METERS · REPAIRS']), 0.7), x + 4.6, 2.9, z + 0.02); }

  // ================================ D: the south hall, Mira's side (Miss Bloop's office in the plan)
  // the pipe map on the west wall, its picture lamp; the reading place in front of it
  { const [x, z] = L(O.map.x, O.map.z), k = kDw;
    k.at(x + 0.2, 1.88, z, Math.PI / 2, () => {
      P.frame(k, 2.5, 1.55, P.CANV.pipemap(), { mat: MAT.wood('dark'), prof: 0.08 });
      for (const [px, py] of [[-1.13, 0.66], [1.13, 0.66], [-1.13, -0.66], [1.13, -0.66]]) k.add(sphere(0.022, 8, 6), MAT.brass(), px, py, 0.06);
      k.add(rbox(0.5, 0.08, 0.015, 0.006), MAT.brass(), 0, -0.86, 0.045);
      k.add(rbox(0.62, 0.07, 0.12, 0.03), MAT.brass(), 0, 0.99, 0.32, 0, { rx: 0.4 });
      k.add(rbox(0.56, 0.02, 0.05, 0.006), MAT.glow('#fff4d8', '#ffd890', 2.2), 0, 0.95, 0.32);
    });
    R.searches.push({ id: 'pipemap', ...B.world(x + 1.25, z), r: 1.3 });
  }
  // Mira's desk (the plan's block at x 19.5–23.5, z 29.5–31), her chair on its south side, the bookcase on the west wall
  const dX = 21.6, dZ = 30.3;
  put(dX, dZ, 0, P.desk, { w: 1.8, d: 0.8, pal: 'dark', leather: '#2f5a3a' });
  at(dX - 0.6, 0.78, dZ - 0.15, 0.3, () => P.deskLamp(k));
  P.ledger(k, ...L(dX + 0.2, dZ + 0.05).reduce((a, v, i) => (i ? [...a, 0.78, v] : [v]), []), -0.15, '#7a2a22');
  P.bookStack(k, ...L(dX + 0.7, dZ - 0.2).reduce((a, v, i) => (i ? [...a, 0.78, v] : [v]), []), 3, 8);
  P.papers(k, ...L(dX - 0.2, dZ + 0.1).reduce((a, v, i) => (i ? [...a, 0.78, v] : [v]), []), 4, 9);
  put(dX + 0.95, dZ + 0.85, Math.PI - 0.6, P.officeChair, { color: '#7a2a22' }, { noStand: true, seeThrough: true });   // (pushed back: she stands at the desk)
  put(17.35, 33.2, Math.PI / 2, P.bookcase, { w: 1.1, h: 2.0, pal: 'dark', seed: 3 });
  B.giver('bookcase', ...L(17.35, 33.2), ['money', 'life', 'magic'], 3, { r: 1.2, top: 1.6 });
  at(23.2, 0, 31.4, 0, () => k.add(lathe([[0.001, 0], [0.13, 0], [0.17, 0.34], [0.18, 0.35], [0.16, 0.35], [0.12, 0.02], [0.001, 0.02]], 14), MAT.wood('pale'), 0, 0, 0));
  B.ccol(...L(23.2, 31.4), 0.18, 0.4, { noStand: true, seeThrough: true });
  at(dX, 0, dZ + 0.4, 0, () => P.rug(k, 3.4, 2.6, ['#2a5a6a', '#e0b050', '#8a3a2a', '#1a2a30', '#f0e0b8'], 5));
  put(26.9, 33.9, 0, P.pottedPlant, { kind: 'leafy', s: 1.2 });
  // Mira's tea corner against the divider: a low cupboard, the kettle and cups on it; her coat on a stand by the desk
  put(26.95, 30.4, -Math.PI / 2, (kk) => { const fp = P.chest(kk, { w: 1.3, d: 0.5, h: 0.7, pal: 'dark' }); return fp; });
  { const [x, z] = L(26.95, 30.4); P.kettle(k, x, 0.89, z - 0.25); for (let i = 0; i < 3; i++) k.add(cyl(0.045, 0.04, 0.1, 8), MAT.paint(['#f2ead6', '#2f6a7a', '#c86a3a'][i], 0.4), x - 0.05, 0.94, z + 0.1 + i * 0.16); }
  put(19.3, 31.9, 0, (kk) => { P.coatStand(kk); return { r: 0.25, top: 1.8 }; });
  put(...(PLACES ? [17.4, 28.55] : [19.0, 28.3]), 0, P.floorLamp, {});   // (PLACES-2512: from the middle of the floor to the wall)
  put(17.4, 27.9, 0, P.pottedPlant, { kind: 'spiky', s: 1.1, potColor: '#c8a040' });
  // the strongbox on the north wall (S15's): the office's safe now, the takings
  at(23.3, 0, 21.85, 0, () => { const ir = MAT.iron(); k.add(rbox(0.9, 1.1, 0.7, 0.04), MAT.paint('#3a4a44', 0.45), 0, 0.55, 0); k.add(rbox(0.7, 0.85, 0.02, 0.02), ir, 0, 0.58, 0.355); k.add(cyl(0.09, 0.09, 0.04, 16), MAT.brass(), 0.12, 0.7, 0.37, 0, { rx: Math.PI / 2 }); k.add(rbox(0.04, 0.24, 0.04, 0.01), MAT.brass(), -0.2, 0.6, 0.38); });
  col(23.3, 21.85, 0.46, 0.36, 1.1, { noStand: true });
  // the north wall's long case (the museum's, the plan's block at x 17.4–20): old meters and fittings in it now
  put(18.8, 21.85, 0, (kk) => glassCase(kk, { w: 2.2, d: 0.6, h: 0.85, inside: (q) => {
    for (let i = 0; i < 3; i++) q.at(-0.7 + i * 0.7, 0.02, 0, 0, () => { q.add(cyl(0.12, 0.12, 0.1, 14), MAT.brass(), 0, 0.06, 0); q.add(cyl(0.09, 0.09, 0.01, 14), MAT.flat('#f2ead2', 0.6), 0, 0.115, 0); });
    q.add(cyl(0.05, 0.05, 0.6, 8), MAT.copper(), 0.35, 0.06, 0.12, 0, { rz: Math.PI / 2 });
  } }));
  put(25.7, 21.8, 0, P.bench, { w: 1.6 });
  // the plan table in the middle of the hall (where the museum's visitors stood): the town's connections laid out on it
  put(22.4, 25.2, 0, (kk) => { const fp = P.mapTable(kk, { w: 2.0, d: 1.1, h: 0.9 }); kk.add(plane(1.7, 0.85), MAT.map(P.CANV.blueprint(), 0.8), 0, 0.915, 0, 0.05, { rx: -Math.PI / 2 }); kk.add(cyl(0.04, 0.04, 0.8, 10), MAT.flat('#efe6cc', 0.9), 0.55, 0.95, 0.42, 0, { rz: Math.PI / 2 }); return fp; });
  for (const [px, ry] of [[21.6, 0], [23.3, 0.3]]) put(px, 26.25, ry + (PLACES ? Math.PI : 0), (kk) => P.chair(kk, { pal: 'dark' }));   // (PLACES-2512: their backs were to the table)
  // an exhibit's plinth kept: a big district meter on it now, its dial readable from the hall
  put(26.2, 27.6, 0, (kk) => { kk.add(rbox(0.8, 0.8, 0.8, 0.04), MAT.stone('sand', 1), 0, 0.4, 0); kk.add(cyl(0.3, 0.3, 0.22, 18), MAT.brass(), 0, 0.92, 0, 0, { rx: Math.PI / 2 }); kk.at(0, 0.92, 0.12, 0, () => P.gauge(kk, { r: 0.24, v: 0.35, zone: '#3a6fb0', stem: false })); return { hw: 0.42, hd: 0.42, top: 1.25 }; });
  { const [x, z] = L(25.7, O.D[1] + 0.2); kDn.at(x, 1.7, z, 0, () => P.frame(kDn, 1.2, 0.9, worksPicture(1), { mat: MAT.wood('dark') })); }

  // ================================ C: the long west hall (the museum's exhibits; the works' things in them now)
  // the two portraits on the west wall (S15's Twinsen portraits): pictures of the works now
  for (const [z, kind] of [[14.6, 0], [16.6, 1]]) { const [x, zz] = L(O.C[0], z); k.at(x + 0.22, 1.85, zz, Math.PI / 2, () => P.frame(k, 1.1, 0.85, worksPicture(kind), { mat: MAT.wood('dark') })); }
  // the lectern where the Book of Bù lay (S15's west wall): the first water register under a glass hood
  put(3.85, 23.5, Math.PI / 2, (kk) => glassCase(kk, { w: 0.9, d: 0.6, h: 1.0, gh: 0.32, inside: (q) => { q.add(rbox(0.5, 0.06, 0.36, 0.01), MAT.cloth('#7a2a22', '#4a1a14'), 0, 0.04, 0, 0.1); q.add(rbox(0.46, 0.012, 0.32, 0.004), MAT.flat('#f2ead6', 0.9), 0, 0.075, 0, 0.1); } }));
  // the north wall's case (the tunic and medallion's): the first valve wheel and the works' medal
  put(7.6, 13.15, 0, (kk) => glassCase(kk, { w: 1.6, d: 0.6, h: 0.9, inside: (q) => { q.at(-0.3, 0.2, 0, 0, () => { q.add(torus(0.16, 0.025, 6, 20), MAT.paint('#b8302a', 0.5), 0, 0, 0); for (let i = 0; i < 3; i++) q.add(rbox(0.32, 0.02, 0.02, 0.005), MAT.paint('#b8302a', 0.5), 0, 0, 0, 0, { rz: i * Math.PI / 3 }); }); q.add(cyl(0.08, 0.08, 0.015, 16), MAT.brass(), 0.35, 0.02, 0); q.add(rbox(0.04, 0.12, 0.01, 0.003), MAT.cloth('#2a4a7a', '#1a2a5a'), 0.35, 0.03, -0.12, 0, { rx: -Math.PI / 2 }); } }));
  // the centre plinth (the plan's raised block): a model of the island's water tower in a case, a rope round it
  { const px = 10.4, pz = 20.2;
    put(px, pz, 0, (kk) => { kk.add(rbox(1.7, 0.3, 1.7, 0.04), MAT.stone('sand', 1), 0, 0.15, 0); const fp = (() => { let r; kk.at(0, 0.3, 0, 0, () => { r = glassCase(kk, { w: 1.2, d: 1.2, h: 0.6, gh: 1.0, inside: (q) => {
      q.add(cyl(0.3, 0.3, 0.34, 18), MAT.paint('#7a8a90', 0.5), 0, 0.72, 0); q.add(cyl(0.32, 0.32, 0.04, 18), MAT.paint('#5a6a70', 0.5), 0, 0.9, 0);
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) q.add(cyl(0.02, 0.02, 0.56, 6), MAT.iron(), sx * 0.2, 0.28, sz * 0.2);
      q.add(cyl(0.025, 0.025, 0.56, 8), MAT.copper(), 0, 0.28, 0); q.add(rbox(1.0, 0.02, 1.0, 0.01), MAT.flat('#7a9a6a', 0.9), 0, 0.01, 0);
    } }); }); return r; })(); return { hw: 0.88, hd: 0.88, top: fp.top + 0.3 }; });
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) ropePost(k, ...L(px + sx * 1.35, pz + sz * 1.35).reduce((a, v, i) => (i ? [...a, v] : [v]), []));
    const c4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz]) => L(px + sx * 1.35, pz + sz * 1.35));
    for (let i = 0; i < 4; i++) rope(k, c4[i][0], c4[i][1], c4[(i + 1) % 4][0], c4[(i + 1) % 4][1]);
    col(px, pz, 1.4, 1.4, 1.0, { noStand: true, seeThrough: true });
  }
  // the low tables along the south rim (the plan's blocks there): pipe sections, a cut-open meter
  for (const [px, seed] of [[6.5, 1], [11.3, 2]]) put(px, 26.75, 0, (kk) => { const fp = P.mapTable(kk, { w: 1.6, d: 0.8, h: 0.8 }); kk.add(cyl(0.08, 0.08, 1.1, 10), MAT.copper(), 0, 0.88, 0.1 * seed - 0.15, 0, { rz: Math.PI / 2 }); kk.add(cyl(0.12, 0.12, 0.08, 14), MAT.brass(), 0.4, 0.86, -0.15); return fp; });
  // a bench for visitors on the east side (the plan's block by the east wall), a runner down the hall, plants, lamps
  put(16.5, 18.6, -Math.PI / 2, P.bench, { w: 1.8 });
  at(14.8, 0, 19.8, 0, () => P.rug(k, 1.3, 11.5, ['#8a3a2a', '#e0b050', '#2a5a6a', '#f0e0b8', '#1a2a30'], 3));
  // benches facing the tower model, and a cut length of the old main on a stand (the first pipe, the label beside it)
  put(10.4, 17.6, 0, P.bench, { w: 1.8 });
  put(6.2, 19.6, 0, (kk) => { kk.add(rbox(0.9, 0.5, 0.5, 0.03), MAT.wood('dark'), 0, 0.25, 0); for (const s of [-1, 1]) kk.add(rbox(0.08, 0.3, 0.3, 0.02), MAT.iron(), s * 0.3, 0.62, 0); kk.add(cyl(0.22, 0.22, 1.3, 16, true), MAT.paint('#6a5a4a', 0.7), 0, 0.92, 0, 0, { rz: Math.PI / 2 }); kk.add(cyl(0.17, 0.17, 1.31, 16), MAT.flat('#2a2420', 0.9), 0, 0.92, 0, 0, { rz: Math.PI / 2 }); return { hw: 0.66, hd: 0.3, top: 1.15 }; });
  put(6.2, 20.6, 0, (kk) => P.infoStand(kk, { color: '#6a5a3a' }));
  put(13.6, 22.6, -0.4, (kk) => P.infoStand(kk, { color: '#6a5a3a' }));
  put(3.5, 13.05, 0, P.pottedPlant, { kind: 'leafy', s: 1.3 });
  put(3.5, 26.95, 0, P.pottedPlant, { kind: 'spiky', s: 1.1, potColor: '#c8a040' });
  // the museum's plaque on the west wall, the office's board pinned over half of it
  { const [x, z] = L(O.C[0], 21.6); k.add(plane(1.3, 0.42), MAT.map(boardTex(['CITADEL MUSEUM', 'OPEN DAILY'], '#6a5a3a', '#e8d8b0'), 0.8), x + 0.21, 2.6, z, Math.PI / 2); k.at(x + 0.23, 2.45, z + 0.35, Math.PI / 2, () => P.noticeBoard(k, 0.7, 0.5, 5)); }
  // the mains: a copper pipe along the hall's north wall, through the corridor into the strongroom
  //  (each run on its own wall, so a cut wall takes its pipe with it; it drops to the floor by the strongroom's door: the
  //  mains go down there, under the building)
  { const pt = (x, z, y = 2.9) => { const [a, b] = L(x, z); return [a, y, b]; }, cz = O.C[1] + 0.33, bx = O.B2[0] + 0.33, bz = O.B1[1] + 0.33;
    P.pipeline(kC, [pt(O.C[0] + 0.3, cz), pt(bx, cz)], 0.07, MAT.copper());
    P.pipeline(kB2, [pt(bx, cz), pt(bx, bz)], 0.07, MAT.copper());
    P.pipeline(kB1, [pt(bx, bz), pt(O.A[2] + 0.45, bz)], 0.07, MAT.copper());
    const last = pt(O.A[2] + 0.45, bz);
    P.pipeline(k, [last, [last[0], 0, last[2]]], 0.07, MAT.copper());
    k.add(lathe([[0.16, 0], [0.16, 0.04], [0.1, 0.07], [0.09, 0.09]], 14), MAT.brass(), last[0], 0, last[2]);
    k.at(last[0] + 0.09, 1.2, last[2], Math.PI / 2, () => P.valveWheel(k, { r: 0.16 }));
    B.col(last[0], last[2], 0.12, 0.12, 2.9, { noStand: true }); }

  // ================================ B: the corridor (the museum's locked door in its north wall)
  { const [x, z] = L(O.lockedDoor.x, O.B1[1]); kB1.add(rbox(1.06, 2.16, 0.06, 0.015), MAT.wood('honey'), x, 1.08, z + 0.05); kB1.add(sphere(0.035, 8, 6), MAT.brass(), x + 0.38, 1.05, z + 0.1); kB1.add(rbox(0.5, 0.14, 0.012, 0.004), MAT.map(boardTex(['STAFF'], '#3a3a3a', '#e8e0c8'), 0.7), x, 1.75, z + 0.085); }
  at(14.8, 0, 7.85, Math.PI / 2, () => P.rug(k, 1.1, 3.6, ['#2a5a6a', '#8a3a2a', '#e0b050', '#f0e0b8', '#1a2a30'], 7));
  put(16.3, 7.05, 0, P.coatStand ? (kk) => { P.coatStand(kk); return { r: 0.25, top: 1.8 }; } : P.pottedPlant, {});
  put(13.3, 12.2, 0, P.pottedPlant, { kind: 'leafy', s: 1.1 });
  for (const px of [10.6, 15.0]) { const [x, z] = L(px, O.B1[1] + 0.2); kB1.at(x, 2.2, z, 0, () => P.wallSconce(kB1)); }

  // ================================ A: the old strongroom (S15's switches, its open window): the mains room
  // the valve wheels on the west wall where the museum's two switches were, each with its gauge; the gauge board north
  for (const [z, v, zone] of [[2.1, 0.12, '#c8452f'], [4.3, 0.15, '#3a6fb0']]) {
    const [x, zz] = L(O.A[0], z);
    P.pipeline(k, [[x + 0.33, 2.9, zz], [x + 0.33, 0.0, zz]], 0.065, MAT.copper());
    k.add(lathe([[0.15, 0], [0.15, 0.04], [0.09, 0.07], [0.08, 0.09]], 14), MAT.brass(), x + 0.33, 0, zz);
    k.at(x + 0.42, 1.15, zz, Math.PI / 2, () => P.valveWheel(k, { r: 0.2 }));
    k.at(x + 0.22, 1.75, zz + 0.45, Math.PI / 2, () => P.gauge(k, { r: 0.13, v, zone, stem: false }));
    B.col(x + 0.33, zz, 0.12, 0.12, 2.9, { noStand: true });
  }
  { const [x, z] = L(2.8, O.A[1]); k.add(rbox(1.6, 0.7, 0.04, 0.02), MAT.wood('dark'), x, 1.7, z + 0.22); [[-0.5, 0.2], [0, 0.4], [0.5, 0.1]].forEach(([dx, v]) => k.at(x + dx, 1.72, z + 0.24, 0, () => P.gauge(k, { r: 0.13, v, zone: '#c8452f', stem: false }))); }
  // the tank (the plan's green block on the east side) and the spares shelves
  put(7.6, 3.4, Math.PI / 2, (kk) => P.pressureTank(kk, { l: 2.0, r: 0.5, color: '#3f8a86' }));
  put(1.0, 7.4, Math.PI / 2, (kk) => goodsShelf(kk, { w: 1.6, h: 2.0, d: 0.38, rows: 4, pal: 'dark', seed: 11 }));
  put(4.0, 8.6, 0, (kk) => boxStack(kk, { n: 3, seed: 2, w: 0.55 }) || { hw: 0.32, hd: 0.32, top: 1.2 });
  put(8.4, 1.1, 0, P.barrel, { r: 0.32, h: 0.85, pal: 'dark' });
  put(3.0, 8.5, 0, P.workbench, { w: 1.8, d: 0.7, h: 0.9 });
  { const [x, z] = L(3.0, 8.5); k.add(cyl(0.12, 0.12, 0.08, 14), MAT.brass(), x - 0.5, 0.94, z); k.add(rbox(0.3, 0.05, 0.12, 0.01), MAT.iron(), x + 0.2, 0.93, z + 0.05); k.add(new THREE.TorusGeometry(0.22, 0.05, 6, 16), MAT.flat('#2a2a2a', 0.8), x + 0.55, 0.95, z, 0, { rx: Math.PI / 2 }); }
  at(6.6, 0, 1.2, 0, () => P.rug(k, 1.0, 0.7, ['#3a3a3a', '#5a5a5a', '#3a3a3a', '#5a5a5a', '#3a3a3a'], 2));
  // the hatch down to the valve room (CH1416-POLISH, story/network.js: shut and unmarked until Mira's word in chapter
  // 14; open, the leaf stands against the north wall over the dark well with a ladder's head; E there goes down)
  if (CP16) {
    const [hx, hz] = L(O.hatch.x, O.hatch.z), s = 0.9, wz = L(0, O.A[1] + 0.2)[1], xw = hx - s / 2 - 0.06, xe = hx + s / 2 + 0.06;
    const g = new THREE.Group(); g.name = 'valveHatch'; g.position.set(hx, 0, hz); g.userData.keep = true; B.group.add(g);
    const wood = MAT.wood('dark'), iron = MAT.iron(), brass = MAT.brass();
    const add = (parent, geo, m, x, y, z, rx = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; };
    for (const [x, z, w, d] of [[0, -s / 2 - 0.03, s + 0.12, 0.06], [0, s / 2 + 0.03, s + 0.12, 0.06], [-s / 2 - 0.03, 0, 0.06, s], [s / 2 + 0.03, 0, 0.06, s]]) add(g, new THREE.BoxGeometry(w, 0.03, d), iron, x, 0.015, z);
    const leaf = new THREE.Group(); leaf.position.set(0, 0.012, -s / 2); g.add(leaf);
    add(leaf, new THREE.BoxGeometry(s, 0.035, s), wood, 0, 0.0175, s / 2);
    for (const x of [-0.28, 0.28]) add(leaf, new THREE.BoxGeometry(0.07, 0.012, s - 0.06), iron, x, 0.041, s / 2);
    add(leaf, new THREE.TorusGeometry(0.06, 0.012, 5, 12), brass, 0, 0.045, s - 0.16, Math.PI / 2);
    const well = new THREE.Group(); well.visible = false; g.add(well);
    if (HOLES) opening(well, { pts: rect(s, s), depth: 3.2, dark: 2.8, lift: 2.4, wall: 'stone', ladder: { hooks: false, up: 0.5, color: '#c8c8d0' }, name: 'valve' }).g.position.y = 0.031;
    else add(well, new THREE.PlaneGeometry(s, s), MAT.flat('#07090c', 0.95), 0, 0.006, 0, -Math.PI / 2).castShadow = false;
    if (!HOLES) for (const x of [-0.2, 0.2]) add(well, new THREE.CylinderGeometry(0.02, 0.02, 0.8, 6), iron, x, 0.4, s / 2 - 0.1);
    if (!HOLES) for (const y of [0.12, 0.42, 0.72]) add(well, new THREE.CylinderGeometry(0.014, 0.014, 0.4, 6), iron, 0, y, s / 2 - 0.1, 0, Math.PI / 2);
    const c = B.col((xw + xe) / 2, (wz + hz + s / 2) / 2, (xe - xw) / 2, (hz + s / 2 - wz) / 2, 1.0, { noStand: true, seeThrough: true }); c.enabled = false;
    const Hh = { ...B.world(hx, hz), out: { ...B.world(hx, hz + 1.25), a: 0 }, open: false,
      setOpen(on) { on = !!on; if (on === Hh.open) return; Hh.open = on; leaf.rotation.x = on ? -1.75 : 0; well.visible = on; c.enabled = on; } };
    R.valveHatch = Hh;
    const prevReset = R.resetCut; R.resetCut = () => { Hh.setOpen(false); prevReset?.(); };
  }

  // ---- lamps and light (a hanging lamp over each room's middle; the lights where people work and read)
  // (ROOMS-161 fixes 17.12, review161 §9: each cord up to a joist from its room's far wall, a brass rose at its top; the
  //  south hall's on the joist from its own north wall, gone with that wall while it is cut. The cords to the joists' height)
  for (const [px, pz] of [[33.0, 30.5], [33.0, 25.0], [21.6, 26.0], [10.0, 16.5], [10.0, 24.0], [4.8, 4.8]]) { at(px, 0, pz, 0, () => P.hangingLamp(k, 2.6, H, { shade: '#3f6f62' })); lampRose(k, ...L(px, pz), H); }
  joist(k, 'n', L(33.0, 0)[0], L(0, O.E[1])[1], L(0, 30.8)[1], H);   // (the reception's: Gilbert's WATER board hangs from it too)
  joist(kDn, 'n', L(21.6, 0)[0], L(0, O.D[1])[1], L(0, 26.3)[1], H);
  for (const pz of [16.5, 24.0]) joist(k, 'w', L(0, pz)[1], L(O.C[0], 0)[0], L(10.3, 0)[0], H);
  joist(k, 'n', L(4.8, 0)[0], L(0, O.A[1])[1], L(0, 5.1)[1], H);
  const lt = (c, i, d, px, y, pz) => B.light(c, i, d, ...[px - O.OX, y, pz - O.OZ]);
  lt('#ffd6a0', 6, 12, 33.0, 2.4, 27.5);
  lt('#ffe2b0', 4, 11, 21.6, 2.4, 28.5);
  lt('#ffe8c0', 3.2, 5, 18.2, 2.6, 30.2);
  lt('#ffd6a0', 5, 12, 10.0, 2.4, 17.0);
  lt('#ffd6a0', 4.5, 11, 10.0, 2.4, 24.5);
  lt('#ffe2b0', 3, 9, 13.5, 2.2, 8.5);
  lt('#ffe0b0', 4.5, 9, 4.8, 2.4, 4.8);
  lt('#e8f4ff', 2.6, 6, 33.0, 1.6, 33.0);

  // ---- the people's places (story/chapter1.js, throttle.js: npcSpots; roomlife.js: their rounds, office161Rounds)
  pr.cutWalls();
  R.npcSpots = { gilbert: { ...B.world(...L(32.9, 27.25)), a: 0 }, mira: { ...B.world(...L(dX - 0.2, dZ + 0.85)), a: Math.PI + 0.15 } };
  return B.finish();
}

// Gilbert's and Mira's rounds on the larger plan (roomlife.js HOUSE_ROUNDS; stops in the room's frame), and the floor
// the rounds walk: the reception and the south hall (D and E)
export function office161Rounds(rounds, floors) {
  if (!ROOMS161) return;
  const s = (x, z, extra) => { const [lx, lz] = loc(x, z); return { x: +lx.toFixed(2), z: +lz.toFixed(2), ...extra }; };
  const G = rounds.find((r) => r.id === 'gilbert'), M = rounds.find((r) => r.id === 'mira');
  if (G) G.stops = [G.stops[0], { id: 'pipes', ...s(35.0, 22.75, { a: Math.PI }), act: 'stand', dur: [5, 8], gest: ['shrug'] }, { id: 'counterEnd', ...s(32.35, 24.6, { a: -Math.PI / 2 }), act: 'browse', dur: [6, 9] }];
  if (M) M.stops = [M.stops[0], { id: 'plant', ...s(26.2, 33.2, { a: Math.atan2(0.7, 0.7) }), act: 'potting', dur: [6, 9] }, { id: 'board', ...s(23.3, 22.95, { a: Math.PI }), act: 'stand', dur: [5, 8], gest: ['nod'] }];
  const [x0, z0] = loc(O.D[0] + 0.25, O.D[1] + 0.25), [x1, z1] = loc(O.E[2] - 0.25, O.E[3] - 0.25);
  floors.office = { x0, x1, z0, z1, y: 0 };
}

// ================================================================ Brosk's house in Kesh (LBA2's bar by the beach, scene 39)
// S39's plan (REF-160 plan_39; floor 13.0 × 18.3 m): the bar counter along the north wall from the door's side, the
// barman's strip behind it, three booths along the far side (benches against the wall, a table in each), the first one
// closed from the counter by a wall; two big tables standing out from the booths' ends; a block of crates in the corner
// by the door's wall; the door in the middle of the long side. Ours: the door is in the room's left far wall, as every
// Kesh house's (ihomes.js), so the plan is mirrored east–west: the door's long side is our west wall, the booths our east
// side (low dividers there: they are nearer the camera than the booths).
// Twelve years on: the beach bar closed; Brosk, the island's trader, keeps his trade in it (text/ihomes.js: "Brosk keeps
// his trade at home"). The bar counter is his trade counter (Dela behind it, the old bottles still on the top shelf), the
// booths' benches hold jars of dates and oil and the sacks, the drinkers' big tables are his display tables (the bar's
// stools upside down on one), his own table in the first booth; the BEACH BAR board is still over the door, the house's
// new board nailed across it.
//   buildKeshBar161(scene, physics, { at, reg }) → { ih_kesh_house0: R }   (ihomes.js build, with the switch on)
export const KESHBAR161 = { W: 13.0, D: 18.2, H: 3.4, doorZ: 0 };
export function buildKeshBar161(scene, physics, { at, reg }) {
  const id = 'ih_kesh_house0', { W, D, H, doorZ } = KESHBAR161;
  const B = new RoomBuilder(scene, physics, id, at.x, at.z), R = B.room, k = B.k;
  R.view = 12; R.follow = 0.8; R.music = 'desert_in'; R.surface = 'wood';
  const LX = -W / 2, RX = W / 2, BZ = -D / 2, FZ = D / 2;
  const WALL = '#ecd0a8', DADO = '#2f7a9a', CAP = '#e0bc90';
  const body = MAT.plaster(WALL), cap = MAT.paint(CAP, 0.6), low = MAT.paint(DADO, 0.55);
  B.shell({ W, D, H, t: 0.4, floor: MAT.tiles('#d89a6a', '#c88a5a', '#8a5a3a', false, 5), slab: MAT.rubble('grey'), rimMat: cap,
    body, low, dado: 0.95, rail: MAT.wood('dark'), cap, beam: MAT.wood('dark'), posts: body, postsAt: (L) => [0.3, L - 0.3],
    left: [{ at: doorZ, w: 1.4, h: 2.4, y0: 0, kind: 'door', frame: MAT.paint('#7a5a3a', 0.5) }, { kind: 'window', at: -5.0, w: 1.0, h: 1.2, y0: 1.5, curtain: '#f2e2c8' }, { kind: 'window', at: 5.4, w: 1.0, h: 1.2, y0: 1.3, curtain: '#f2e2c8' }],
    back: [{ kind: 'window', at: -2.4, w: 1.1, h: 1.0, y0: 2.0, curtain: '#f2e2c8' }, { kind: 'window', at: 4.1, w: 1.1, h: 1.3, y0: 1.4, curtain: '#f2e2c8' }] });
  R.exits.push({ x: B.cx + LX + 0.45, z: B.cz + doorZ, r: 0.75, to: id + '-out' });
  R.spawn = { x: B.cx + LX + 1.4, z: B.cz + doorZ, a: Math.PI / 2 };
  reg[id] = { looks: [], npcSpots: {}, placed: [], pieces: ['jars', 'sacks', 'counter', 'table', 'crates'], extras: [], front: {} };
  const keep = (name, x, z, hx, hz) => reg[id].placed.push({ name, x: B.cx + x, z: B.cz + z, ry: 0, hx, hz, fd: hz * 2 });
  const lookOf = (key, ax, az, sx, sz, r = 1.5) => reg[id].looks.push({ x: B.cx + sx, z: B.cz + sz, r, key, at: { x: B.cx + ax, z: B.cz + az } });
  const div = (x0, z0, x1, z1) => B.partition(x0, z0, x1, z1, { h: 1.15, t: 0.3, body, cap, low, dado: 0.95, rail: MAT.wood('dark') });
  // ---- the booths: low dividers out from the east rim; the first booth closed from the counter's end by another
  div(1.4, -1.73, RX, -1.73);
  div(1.4, 4.32, RX, 4.32);
  div(1.77, BZ, 1.77, -5.6);
  // the booths' benches against the east rim (built in: a plank seat on a plastered base, a cushion)
  const benchRun = (z0, z1, cushion) => {
    const zc = (z0 + z1) / 2, l = z1 - z0;
    k.add(rbox(0.55, 0.42, l, 0.04), body, RX - 0.3, 0.21, zc); k.add(rbox(0.6, 0.06, l + 0.02, 0.02), MAT.wood('honey'), RX - 0.31, 0.45, zc);
    if (cushion) k.add(rbox(0.5, 0.08, l - 0.1, 0.04), MAT.cloth(cushion, '#e8dcc0'), RX - 0.33, 0.52, zc);
    B.col(RX - 0.3, zc, 0.3, l / 2, 0.48, { noStand: true, seeThrough: true });
  };
  benchRun(BZ + 0.2, -2.0, '#c8452f'); benchRun(-1.45, 4.05, null); benchRun(4.6, FZ - 0.2, null);
  // ---- the counter (the bar's): along the north wall from the west wall, the way behind it at its east end
  const cz = -6.9, cx0 = LX, cx1 = 0.2;
  B.put((cx0 + cx1) / 2, cz, 0, (kk) => P.counter(kk, { w: cx1 - cx0, d: 0.62, h: 1.08, pal: 'dark', top: MAT.wood('honey') }));
  keep('counter', (cx0 + cx1) / 2, cz, (cx1 - cx0) / 2, 0.36);
  // on it: the scales, the day's book, a jar of dates opened to taste, a tray of figs
  { const x = -1.6, y = 1.08;
    k.add(cyl(0.12, 0.15, 0.06, 14), MAT.brass(), x, y + 0.03, cz); k.add(cyl(0.015, 0.015, 0.36, 6), MAT.brass(), x, y + 0.24, cz); k.add(rbox(0.5, 0.02, 0.02, 0.005), MAT.brass(), x, y + 0.42, cz);
    for (const s of [-1, 1]) { k.add(cyl(0.11, 0.08, 0.03, 14), MAT.brass(), x + s * 0.24, y + 0.2, cz); k.add(cyl(0.003, 0.003, 0.22, 4), MAT.flat('#6a5a3a', 0.6), x + s * 0.24, y + 0.31, cz); }
    P.ledger(k, -3.6, y, cz + 0.05, 0.15, '#7a3a2a'); P.papers(k, -4.3, y, cz, 2, 21);
    P.jar(k, -2.4, y, cz, 'crock', '#c86a3a', 1.1); P.jar(k, -0.6, y, cz + 0.05, 'jar', '#d8a050', 1.0);
    k.add(rbox(0.5, 0.04, 0.34, 0.02), MAT.wood('dark'), -5.4, y + 0.02, cz); for (let i = 0; i < 9; i++) k.add(sphere(0.045, 8, 6), MAT.paint('#6a3a4a', 0.7), -5.58 + (i % 3) * 0.16, y + 0.07, cz - 0.1 + Math.floor(i / 3) * 0.1); }
  // behind it: shelves of goods along the north wall, the bar's bottles left on the top shelf
  for (const [x, s] of [[-5.6, 3], [-4.1, 7], [-0.8, 11]]) B.put(x, BZ + 0.23, 0, (kk) => goodsShelf(kk, { w: 1.4, h: 2.0, d: 0.4, pal: 'honey', seed: s }));
  k.at(-2.4, 2.45, BZ + 0.15, 0, () => { P.wallShelf(k, { w: 1.6, pal: 'dark' }); const C = ['#3a6a4a', '#7a3a2a', '#c8a050', '#3a5a7a']; for (let i = 0; i < 6; i++) P.jar(k, -0.65 + i * 0.26, 0.025, 0, 'bottle', C[i % 4], 0.9); });
  B.put(-2.45, BZ + 0.5, 0, (kk) => P.barrel(kk, { r: 0.3, h: 0.8, pal: 'dark' }));
  reg[id].npcSpots.keeper = { x: B.cx - 3.2, z: B.cz + cz - 0.95, a: 0 };   // (Dela behind the counter, facing the room)
  // two of the bar's stools still at the counter, for a customer
  for (const x of [-4.8, -3.0]) B.put(x, cz + 0.85, 0, (kk) => { kk.add(lathe([[0.001, 0.72], [0.2, 0.72], [0.21, 0.76], [0.001, 0.78]], 16), MAT.wood('honey'), 0, 0, 0); for (let i = 0; i < 3; i++) kk.add(cyl(0.02, 0.025, 0.74, 6), MAT.wood('dark'), Math.sin(i * 2.09) * 0.13, 0.36, Math.cos(i * 2.09) * 0.13); return { r: 0.22, top: 0.78 }; }, {}, { noStand: true, seeThrough: true });
  // ---- the first booth: Brosk's own table, his chest, the bench's cushion; a lamp
  B.put(3.9, -7.0, 0, (kk) => { P.table(kk, { w: 1.6, d: 1.0, pal: 'dark' }); return { hw: 0.8, hd: 0.5, top: 0.78 }; });
  P.ledger(k, 3.7, 0.78, -7.0, 0.3, '#2a4a6a'); P.papers(k, 4.25, 0.78, -6.9, 4, 22); k.at(3.2, 0.78, -7.2, 0, () => P.deskLamp(k, { shade: '#2f7a9a' }));
  for (const [x, z, ry] of [[3.1, -6.2, Math.PI], [2.55, -7.6, Math.PI / 2]]) B.put(x, z, ry, (kk) => P.chair(kk, { pal: 'dark', cushion: '#2f7a9a' }), {}, { noStand: true, seeThrough: true });
  B.put(4.0, BZ + 0.4, 0, (kk) => P.chest(kk, { w: 1.0, d: 0.55, h: 0.55, pal: 'red' }));
  B.put(2.3, -2.4, 0, (kk) => P.pottedPlant(kk, { kind: 'spiky', s: 1.1, potColor: '#2f7a9a' }));
  // ---- the second booth: jars of dates and oil on the bench and the floor (the room's own look)
  for (let i = 0; i < 8; i++) k.add(cyl(0.19, 0.15, 0.5 + (i % 3) * 0.06, 12), MAT.paint(['#c86a3a', '#d8a050', '#a85030', '#c87a4a'][i % 4], 0.85), RX - 0.32, 0.48 + 0.25 + (i % 3) * 0.03, -1.2 + i * 0.66);
  B.put(3.9, 1.3, 0, (kk) => { P.table(kk, { w: 1.4, d: 0.9, pal: 'honey' }); for (let i = 0; i < 4; i++) kk.add(cyl(0.2, 0.16, 0.5, 12), MAT.paint(['#c86a3a', '#d8a050', '#a85030', '#c87a4a'][i], 0.85), -0.5 + i * 0.33, 0.78 + 0.25, (i % 2) * 0.12 - 0.06); return { hw: 0.7, hd: 0.45, top: 1.3 }; });
  B.put(4.2, 3.3, 0, (kk) => { for (let i = 0; i < 4; i++) kk.add(cyl(0.2, 0.16, 0.55, 12), MAT.paint(['#a85030', '#c87a4a', '#d8a050', '#c86a3a'][i], 0.85), -0.45 + i * 0.3, 0.28, (i % 2) * 0.15 - 0.07); return { hw: 0.62, hd: 0.28, top: 0.6 }; });
  keep('jars', 3.9, 1.3, 0.7, 0.45); keep('jars', 4.2, 3.3, 0.62, 0.3);
  lookOf('ih_kesh_house0', 3.9, 1.3, 2.6, 1.3);
  // ---- the third booth: the sacks (grain and flour), baskets on the bench, a net from the beach days on the wall's end
  for (const [x, z, s] of [[5.6, 5.6, 3], [5.6, 7.0, 8], [4.4, 8.3, 13]]) B.put(x, z, -Math.PI / 2, (kk) => sackPile(kk, { seed: s }));
  B.put(3.4, 6.3, 0, (kk) => { P.table(kk, { w: 1.5, d: 0.9, pal: 'dark' }); return { hw: 0.75, hd: 0.45, top: 0.78 }; });
  for (const [x, z, f] of [[3.0, 6.2, '#e8a030'], [3.55, 6.45, '#7a4a2a'], [3.95, 6.15, '#c8c090']]) k.at(x, 0.78, z, 0, () => basket(k, { r: 0.2, fill: f }));
  keep('sacks', 5.4, 6.6, 0.6, 1.4); keep('table', 3.4, 6.3, 0.75, 0.45);
  lookOf('ihk_sacks', 5.6, 5.6, 4.2, 5.4);
  // ---- the two big tables (the drinkers' long tables): Brosk's display tables now
  for (const [z, s] of [[-1.7, 1], [4.3, 2]]) {
    B.put(-0.05, z, 0, (kk) => { P.table(kk, { w: 2.5, d: 1.6, pal: 'honey' }); return { hw: 1.25, hd: 0.8, top: 0.78 }; });
    keep('table', -0.05, z, 1.25, 0.8);
  }
  // the first: the bar's stools upside down on it, a bolt of cloth; the second: baskets of dates and figs, a jar of oil
  for (const [x, z] of [[-0.7, -2.0], [0.0, -1.4], [0.65, -2.0]]) k.at(x, 0.78, z, 0, () => { k.add(lathe([[0.001, 0], [0.2, 0], [0.21, 0.04], [0.001, 0.06]], 16), MAT.wood('honey'), 0, 0, 0); for (let i = 0; i < 3; i++) k.add(cyl(0.025, 0.03, 0.74, 6), MAT.wood('dark'), Math.sin(i * 2.09) * 0.15, 0.43, Math.cos(i * 2.09) * 0.15, 0, { rx: -Math.cos(i * 2.09) * 0.1, rz: Math.sin(i * 2.09) * 0.1 }); k.add(torus(0.15, 0.014, 4, 14), MAT.brass(), 0, 0.5, 0, 0, { rx: Math.PI / 2 }); });
  k.add(cyl(0.12, 0.12, 1.1, 14), MAT.cloth('#2f7a9a', '#e8dcc0'), -0.2, 0.9, -1.15, 0, { rz: Math.PI / 2 });
  for (const [x, dz, f] of [[-0.8, -0.3, '#7a4a2a'], [-0.2, 0.25, '#6a3a4a'], [0.45, -0.25, '#e8a030'], [0.9, 0.3, '#7a4a2a']]) k.at(x, 0.78, 4.3 + dz, 0, () => basket(k, { r: 0.22, fill: f }));
  P.jar(k, 0.1, 0.78, 4.0, 'crock', '#c8a050', 1.3);
  // ---- the corner block by the door's wall (S39's): crates of goods off the ferry, Dela's tally board on them
  for (const [x, z, y, c] of [[-5.75, 8.35, 0, '#8a6a3a'], [-4.9, 8.35, 0, '#6a5a3a'], [-5.75, 7.5, 0, '#7a6a4a'], [-5.75, 8.35, 0.72, '#8a6a3a'], [-4.05, 8.35, 0, '#8a6a3a']]) B.put(x, z, 0, (kk) => P.cargoCrate(kk, { w: 0.8, h: 0.72, d: 0.8, color: c }), { y, noCol: y > 0 });
  B.put(-4.6, 7.2, 0.3, (kk) => P.crate(kk, 0.6, { pal: 'pale' }));
  keep('crates', -5.0, 8.0, 1.4, 1.1);
  k.add(plane(0.5, 0.36), MAT.map(boardTex(['TALLY', 'dates 14 · oil 6'], '#3a3a3a', '#e8e0c8'), 0.8), -5.75, 1.15, 7.94);
  // ---- the walls: the BEACH BAR board over the door, the house's own nailed across it; a net; a lamp at each end
  { const x = LX + 0.22, z = doorZ;
    k.add(plane(2.0, 0.5), MAT.map(boardTex(['BEACH BAR'], '#2f7a9a', '#f2e2c8'), 0.8), x, 2.9, z, Math.PI / 2);
    k.add(plane(1.4, 0.42), MAT.map(boardTex(['BROSK', 'DATES · OIL · GRAIN'], '#7a5a3a', '#f2e2c8'), 0.8), x + 0.03, 2.86, z + 0.2, Math.PI / 2, { rz: -0.06 }); }
  k.add(plane(1.6, 1.3), MAT.map(canvasTex(128, 104, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#7a6a4a'; x.lineWidth = 2; for (let i = 0; i <= 10; i++) { x.beginPath(); x.moveTo(i * w / 10, 0); x.lineTo(i * w / 10 + 8, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / 10); x.lineTo(w, i * h / 10 - 6); x.stroke(); } x.fillStyle = '#d8b060'; for (const [a, b] of [[30, 40], [80, 70], [60, 20]]) { x.beginPath(); x.arc(a, b, 6, 0, 7); x.fill(); } }), 0.9, { transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }), LX + 0.22, 1.9, 7.4, Math.PI / 2);
  k.at(0.0, 0, -4.6, 0, () => P.hangingLamp(k, H - 0.9, H, { shade: DADO }));
  k.at(0.0, 0, 1.2, 0, () => P.hangingLamp(k, H - 0.9, H, { shade: DADO }));
  k.at(-2.5, 0, 6.4, 0, () => P.hangingLamp(k, H - 0.9, H, { shade: DADO }));
  lampJoists(k, [[0.0, -4.6], [0.0, 1.2], [-2.5, 6.4]], { top: H, BZ, LX, axis: 'w' });   // (ROOMS-161 fixes 17.12, review161 §9)
  B.light('#ffe0b0', 3.6, 12, -1.5, 2.6, -5.0); B.light('#ffe0b0', 3.2, 12, 0.5, 2.6, 1.5); B.light('#ffe0b0', 3.0, 11, 0.0, 2.6, 6.8);
  // rugs: before the counter, in the first booth
  k.at(-3.0, 0, -4.8, 0, () => P.rug(k, 3.4, 1.4, ['#2f7a9a', '#e8dcc0', '#c8452f', '#1f4a60', '#f2ead6'], 39));
  k.at(4.0, 0, -5.4, 0, () => P.rug(k, 2.0, 1.4, ['#c8452f', '#e8dcc0', '#2f7a9a', '#7a3a2a', '#f2ead6'], 40));
  B.put(LX + 0.5, -2.0, 0, (kk) => P.pottedPlant(kk, { kind: 'leafy', s: 1.2, potColor: '#c86a3a' }));
  B.put(LX + 0.5, 2.0, 0, (kk) => P.barrel(kk, { r: 0.3, h: 0.8, pal: 'honey' }));
  // by the door: the water jars (every drop carried from the oasis), a mat to wipe the sand off
  for (const [z, c, sc] of [[1.6, '#c86a3a', 1.0], [2.4, '#a85030', 0.85], [-1.4, '#c87a4a', 0.9]]) B.put(LX + 1.1 + (z > 2 ? 0.5 : 0), z, 0, (kk) => { kk.add(lathe([[0.001, 0], [0.12, 0], [0.26, 0.25], [0.3, 0.5], [0.24, 0.8], [0.1, 0.95], [0.12, 1.05], [0.001, 1.05]].map(([r, y]) => [r * sc, y * sc]), 16), MAT.paint(c, 0.85), 0, 0, 0); return { r: 0.3 * sc, top: 1.05 * sc }; });
  k.at(LX + 1.2, 0, doorZ, Math.PI / 2, () => P.rug(k, 1.4, 0.9, ['#c8a050', '#7a5a3a', '#e8dcc0', '#7a5a3a', '#c8a050'], 41));
  return { [id]: B.finish() };
}

// ================================================================ the globe's room in the sewers (LBA2's scene 34, Sendell's ball room)
// S34's plan (REF-160 plan_34): a stone hall 17.4 × 13.9 m; a raised walk round three sides with ten candles on it, the
// ball on a square dais in the middle, the door to the sewers' hall in the south wall, a passage out of the fourth side.
// Ours keeps the plan mirrored east–west (the passage, sealed now, is then in a far wall, where it can be seen); the door
// stays in the south rim, as the hall's well-house door leads (sewers.js).
// Twelve years on: the ball is long gone; the council had the passage bricked up and a plaque put on it, and the room
// was forgotten. Dust on the walk, the candles burnt to stubs. Bersimon keeps his weather globe on the ball's dais (three
// candles he lights when he comes), and the project's heat pipe, run in here through the wall, puffs at it from a bleed
// cock (story/sewers.js: shut it and the globe clears). The globe, the cock and their spots are as before.
//   buildGlobe161(scene, physics, S) → R with R.globe {globe, cock, setClear, setSky, clear}   (sewers.js buildGlobeRoom,
//   with the switch on; S: the sewers' materials and pieces)
export const GLOBE161 = { A: [2.67, 1.3, 18.3, 15.2], E: [0.87, 7.0, 2.67, 10.0], H: 4.2, door: 10.5, dais: [8.67, 6.2, 12.97, 10.6], globe: { x: 10.82, z: 8.4 } };
export function buildGlobe161(scene, physics, { at, stoneM, rubbleM, capM, vaultFloorM, ironM, glowM, deadM, spikedRing, starTex, SKY }) {
  const O = GLOBE161, H = O.H, OX = (O.E[0] + O.A[2]) / 2, OZ = (O.A[1] + O.A[3]) / 2;
  const B = new RoomBuilder(scene, physics, 'sewerglobe', at.x, at.z), R = B.room, k = B.k;
  R.view = 12; R.follow = 0.6; R.cave = true; R.music = 'cave'; R.surface = 'stone';
  const wall = { body: stoneM(), rail: capM(), cap: capM(), beam: capM(), posts: stoneM(), postsAt: (L) => (L > 3 ? [0.4, L - 0.4] : []) };
  const pr = planRoom(B, { OX, OZ, H, t: 0.45, floor: vaultFloorM(), slab: rubbleM(), wall, rim: 0.75 });
  const L = (x, z) => [x - OX, z - OZ];
  const put = (px, pz, ry, fn, opts = {}, ce) => B.put(px - OX, pz - OZ, ry, fn, opts, ce);
  const at3 = (px, y, pz, ry, fn) => k.at(px - OX, y, pz - OZ, ry, fn);
  const col = (px, pz, hw, hd, top, extra) => B.col(px - OX, pz - OZ, hw, hd, top, extra);
  const box = (x0, z0, x1, z1, y0, y1, mat) => { const [a, b] = L((x0 + x1) / 2, (z0 + z1) / 2); k.add(rbox(x1 - x0, y1 - y0, z1 - z0, 0.03), mat, a, (y0 + y1) / 2, b); };
  // ---- floors and walls
  pr.area(...O.A); pr.area(...O.E, 'e');
  { const [a0, b0] = L(O.E[2] - 0.8, O.E[1] + 0.225), [a1, b1] = L(O.A[0] + 1.0, O.E[3] - 0.225); R.bounds.push({ x0: B.cx + a0, x1: B.cx + a1, z0: B.cz + b0, z1: B.cz + b1 }); }   // (the recess's mouth: its floor and the hall's are one)
  pr.far('n', O.A[1], O.A[0], O.A[2]);
  pr.far('w', O.A[0], O.A[1], O.E[1]); pr.far('w', O.A[0], O.E[3], O.A[3]);
  pr.far('n', O.E[1], O.E[0], O.A[0]);
  const kSeal = pr.far('w', O.E[0], O.E[1], O.E[3]);
  pr.near('s', O.E[3], O.E[0], O.A[0]);
  pr.near('e', O.A[2], O.A[1], O.A[3]);
  pr.near('s', O.A[3], O.A[0], O.A[2], [{ at: O.door, w: 1.3 }]);
  // ---- the raised walk round three sides (0.3 m: stepped onto), its door gap; the dais (0.4 m)
  const WALK = 0.3, x0 = O.A[0] + 0.22, x1 = O.A[2] - 0.22, z0 = O.A[1] + 0.22, z1 = O.A[3] - 0.22;
  const walk = (a0, b0, a1, b1) => { box(a0, b0, a1, b1, 0, WALK - 0.04, stoneM()); box(a0, b0, a1, b1, WALK - 0.06, WALK, capM()); const [c, d] = L((a0 + a1) / 2, (b0 + b1) / 2); B.col(c, d, (a1 - a0) / 2, (b1 - b0) / 2, WALK); };
  walk(x0, z0, x1, 4.1);                                   // north
  walk(15.5, 4.1, x1, 12.4);                               // east
  walk(x0, 12.4, O.door - 0.65, z1); walk(O.door + 0.65, 12.4, x1, z1);   // south, either side of the door
  const DA = O.dais, DH = 0.4;
  box(DA[0], DA[1], DA[2], DA[3], 0, DH - 0.05, stoneM()); box(DA[0] - 0.02, DA[1] - 0.02, DA[2] + 0.02, DA[3] + 0.02, DH - 0.07, DH, capM());
  box(DA[0] + 0.6, DA[3], DA[2] - 0.6, DA[3] + 0.45, 0, 0.2, capM());   // (a step before it, facing the door)
  col((DA[0] + DA[2]) / 2, (DA[1] + DA[3]) / 2, (DA[2] - DA[0]) / 2, (DA[3] - DA[1]) / 2, DH);
  col((DA[0] + DA[2]) / 2, DA[3] + 0.22, (DA[2] - DA[0]) / 2 - 0.6, 0.22, 0.2);
  // ---- the way to the hall: the door in the south rim
  R.exits.push({ ...B.world(...L(O.door, O.A[3] - 0.2)), r: 0.6, room: 'sewer' });
  R.spawn = { ...B.world(...L(O.door, O.A[3] - 1.35)), a: Math.PI };
  R.entries = { sewer: R.spawn };
  // ---- the ten candle stands on the walk (S34's Candle1-10): burnt to stubs; three lit (Bersimon's)
  const CANDLES = [[16.47, 2.6, 0], [12.97, 2.6, 1], [9.57, 2.6, 0], [6.17, 2.6, 0], [16.47, 6.1, 0], [16.47, 9.6, 1], [16.47, 13.1, 0], [12.97, 13.1, 0], [9.0, 13.1, 1], [6.17, 13.1, 0]];
  for (const [px, pz, lit] of CANDLES) {
    box(px - 0.25, pz - 0.25, px + 0.25, pz + 0.25, WALK, WALK + 0.65, stoneM()); box(px - 0.3, pz - 0.3, px + 0.3, pz + 0.3, WALK + 0.63, WALK + 0.71, capM());
    col(px, pz, 0.3, 0.3, WALK + 0.71, { noStand: true });
    const [x, z] = L(px, pz), y = WALK + 0.71;
    if (lit) { P.candle(k, x, y, z); B.light('#ffc070', 1.4, 5, x, y + 0.5, z); }
    else { k.add(cyl(0.05, 0.06, 0.06, 8), MAT.flat('#e8dcc0', 0.6), x, y + 0.03, z); k.add(cyl(0.09, 0.07, 0.015, 10), MAT.flat('#d8ccb0', 0.7), x + 0.04, y + 0.008, z + 0.03); }
  }
  // ---- the globe on the ball's dais (as before: the pedestal, its brass rings, the inner sky and the cloud over it)
  const G = { x: O.globe.x - OX, z: O.globe.z - OZ, y: 1.42 + DH };
  k.add(cyl(0.34, 0.42, 0.9, 12), stoneM(), G.x, DH + 0.45, G.z);
  k.add(cyl(0.44, 0.44, 0.1, 12), capM(), G.x, DH + 0.95, G.z);
  for (const r of [0, Math.PI / 2]) k.add(torus(0.5, 0.018, 4, 24), MAT.brass(), G.x, G.y, G.z, r);
  k.add(torus(0.5, 0.022, 4, 24), MAT.brass(), G.x, G.y, G.z, 0, { rx: Math.PI / 2 });
  B.ccol(G.x, G.z, 0.5, DH + 1.95, { noStand: true });
  const skyM = new THREE.MeshStandardMaterial({ color: '#203040', emissive: SKY.clear, emissiveIntensity: 0.9, roughness: 0.4 });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 14), skyM); sky.position.set(G.x, G.y, G.z); B.group.add(sky);
  for (const [dx, dy] of [[-0.12, 0.14], [0.15, 0.06]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), MAT.glow('#fff6d0', '#ffd860', 2.0)); s.position.set(G.x + dx, G.y + dy, G.z + 0.33); B.group.add(s); }
  const fogM = new THREE.MeshStandardMaterial({ color: '#e8eef0', emissive: '#9aa6aa', emissiveIntensity: 0.5, roughness: 0.6, transparent: true, opacity: 0.94, depthWrite: false });
  fogM.userData.noShadow = true;
  const fog = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), fogM); fog.position.set(G.x, G.y, G.z); B.group.add(fog);
  B.light('#8fd0ff', 2.2, 7, G.x, G.y + 0.4, G.z);
  // ---- the heat pipe: in through the north wall, along it, down onto the walk, across the floor and up onto the dais to
  //      a riser with the bleed cock, aimed at the globe
  const CK = { x: 9.3 - OX, y: 1.6, z: 7.0 - OZ };
  const pp = (px, y, pz) => { const [x, z] = L(px, pz); return [x, y, z]; };
  P.pipeline(k, [pp(O.A[0] + 0.3, 2.9, O.A[1] + 0.45), pp(9.3, 2.9, O.A[1] + 0.45), pp(9.3, WALK + 0.1, O.A[1] + 0.45), pp(9.3, WALK + 0.1, 4.0), pp(9.3, 0.1, 4.25), pp(9.3, 0.1, DA[1] - 0.1), pp(9.3, DH + 0.1, DA[1] + 0.15)], 0.08, MAT.copper(), MAT.brass());
  P.pipeline(k, [pp(9.3, DH + 0.1, DA[1] + 0.15), [CK.x, DH + 0.1, CK.z], [CK.x, CK.y, CK.z]], 0.08, MAT.copper(), MAT.brass());
  for (const px of [4.0, 6.5, 8.6]) { const [x, z] = L(px, O.A[1] + 0.32); k.add(rbox(0.06, 0.18, 0.12, 0.01), ironM(), x, 2.9, z); }
  for (const pz of [5.0, 5.6]) { const [x, z] = L(9.3, pz); k.add(rbox(0.3, 0.06, 0.12, 0.01), ironM(), x, 0.03, z); }
  col(9.3, 5.2, 0.12, 1.1, 0.2, { noStand: true, seeThrough: true });
  B.ccol(CK.x, CK.z, 0.14, CK.y + 0.2, { noStand: true });
  const aim = Math.atan2(G.x - CK.x, G.z - CK.z);
  k.add(cyl(0.05, 0.05, 0.3, 8), MAT.brass(), CK.x + Math.sin(aim) * 0.12, CK.y, CK.z + Math.cos(aim) * 0.12, aim, { rx: Math.PI / 2 });
  const cock = new THREE.Group(); cock.position.set(CK.x, CK.y + 0.14, CK.z); B.group.add(cock);
  { const ck = new P.Kit(cock); P.valveWheel(ck, { r: 0.1, color: '#b8302a' }); ck.flush(); }
  const puff = glowSprite('#f4f8ff', 0.7, 0.5); B.group.add(puff);
  // ---- the sealed passage (the fourth side): bricked up, the council's plaque on it, rubble swept to its foot
  { const [x0, z] = L(O.E[0], (O.E[1] + O.E[3]) / 2), x = x0 + 0.225;   // (x: the wall's face)
    kSeal.add(plane(O.E[3] - O.E[1] - 0.3, 3.0), MAT.map(canvasTex(256, 256, (c, W, Hh) => { c.fillStyle = '#7a7268'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#958c80'; for (let r = 0; r < 16; r++) for (let i = -1; i < 5; i++) c.fillRect(i * 64 + (r % 2) * 32 + 2, r * 16 + 2, 60, 12); c.fillStyle = 'rgba(40,36,30,0.25)'; for (let i = 0; i < 40; i++) c.fillRect((i * 53) % W, (i * 97) % Hh, 6, 3); }), 0.95), x + 0.02, 1.5, z, Math.PI / 2);
    kSeal.add(rbox(0.06, 0.5, 1.2, 0.02), MAT.brass(), x + 0.06, 1.75, z);
    kSeal.add(plane(1.1, 0.44), MAT.map(boardTex(['SEALED BY THE COUNCIL', 'NO WAY THROUGH · CITADEL WORKS'], '#4a3a1a', '#f0d890'), 0.6), x + 0.1, 1.75, z, Math.PI / 2);
    for (let i = 0; i < 6; i++) k.add(rbox(0.3 - i * 0.03, 0.12, 0.2, 0.04), rubbleM(), x + 0.2 + (i % 3) * 0.25, 0.06 + Math.floor(i / 3) * 0.1, z - 0.8 + i * 0.32, i * 0.7);
    col(O.E[0] + 0.55, (O.E[1] + O.E[3]) / 2, 0.4, 1.1, 0.3, { noStand: true }); }
  // (and beside the recess's mouth, on the hall's west wall where it is seen from the door: the council's notice)
  { const [x, z] = L(O.A[0] + 0.225 + 0.03, O.E[3] + 1.0);
    k.add(rbox(0.05, 0.62, 0.95, 0.02), MAT.brass(), x, 1.7, z);
    k.add(plane(0.85, 0.52), MAT.map(canvasTex(256, 160, (c, W, Hh) => { c.fillStyle = '#3a3020'; c.fillRect(0, 0, W, Hh); c.strokeStyle = '#d8c080'; c.lineWidth = 5; c.strokeRect(6, 6, W - 12, Hh - 12); c.fillStyle = '#f0d890'; c.textAlign = 'center'; c.font = 'bold 24px serif'; c.fillText('CITADEL COUNCIL', W / 2, 44); c.font = 'bold 18px serif'; c.fillText('THE PASSAGE BEYOND', W / 2, 82); c.fillText('IS SEALED FOR GOOD', W / 2, 108); c.font = '14px serif'; c.fillText('by order of the council', W / 2, 136); }), 0.6), x + 0.03, 1.7, z, Math.PI / 2); }
  // ---- Bersimon's things (as before): the star disc and the star cloth, the weather vane, blue rocks, spiked rings
  at3(O.A[0] + 0.25, 1.9, 4.6, Math.PI / 2, () => { k.add(P.disc(0.42, 24), MAT.flat('#1a2c3c', 0.6), 0, 0, 0.0); k.add(torus(0.43, 0.04, 6, 24), MAT.brass(), 0, 0, 0.01); });
  { const [x, z] = L(12.4, O.A[1] + 0.25); k.add(plane(0.9, 0.9), M('sw_starP2', () => new THREE.MeshBasicMaterial({ map: starTex(), transparent: true, alphaTest: 0.1 })), x, 2.2, z); }
  at3(17.5, WALK, 4.6, 0, () => {
    k.add(cyl(0.025, 0.03, 1.7, 6), ironM(), 0, 0.85, 0);
    k.add(rbox(0.5, 0.03, 0.03, 0.005), MAT.brass(), 0, 1.6, 0); k.add(rbox(0.03, 0.03, 0.5, 0.005), MAT.brass(), 0, 1.6, 0);
    k.add(lathe([[0.001, 0], [0.06, 0.02], [0.001, 0.28]], 6), MAT.brass(), 0, 1.75, 0, 0, { rz: Math.PI / 2 });
  });
  col(17.5, 4.6, 0.15, 0.15, WALK + 1.8, { noStand: true });
  put(11.9, 9.6, 0.4, (kk) => { kk.add(cyl(0.2, 0.18, 0.04, 12), MAT.wood('dark'), 0, 0.46, 0); for (let i = 0; i < 3; i++) kk.add(cyl(0.02, 0.025, 0.46, 5), MAT.wood('dark'), Math.sin(i * 2.09) * 0.12, 0.23, Math.cos(i * 2.09) * 0.12); return { r: 0.2, top: 0.5 }; }, { y: DH }, { noStand: true, seeThrough: true });
  for (const [px, pz, s] of [[3.3, 2.0, 0.9], [3.4, 14.3, 0.8], [1.5, 9.4, 0.6]]) { const [x, z] = L(px, pz), y = px < O.A[0] ? 0 : WALK; k.add(blueRocks(), softMat, x, y, z, x, { sx: s, sy: s, sz: s }); B.ccol(x, z, 0.42 * s, y + 0.6 * s); }
  for (let px = O.A[0] + 0.8; px < O.door - 0.9; px += 0.8) { const [x, z] = L(px, O.A[3] - 0.25); spikedRing(k, x, WALK, z, x); }
  for (let px = O.door + 0.9; px < O.A[2] - 0.3; px += 0.8) { const [x, z] = L(px, O.A[3] - 0.25); spikedRing(k, x, WALK, z, x); }
  // ---- dust and cobwebs: grey drifts on the walk and in the corners; webs in the far corners
  const dustM = M('g161_dust', () => { const m = new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (c, W, Hh) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(150,146,136,0.55)'); g.addColorStop(1, 'rgba(150,146,136,0)'); c.fillStyle = g; c.fillRect(0, 0, W, Hh); }), transparent: true, depthWrite: false }); m.userData.noShadow = true; return m; });
  for (const [px, pz, y, s] of [[4.5, 2.6, WALK + 0.005, 2.2], [11.0, 3.2, WALK + 0.005, 1.8], [17.0, 11.0, WALK + 0.005, 1.6], [5.0, 13.8, WALK + 0.005, 2.0], [1.6, 8.2, 0.005, 1.6], [6.5, 9.5, 0.005, 1.4], [14.5, 6.5, 0.005, 1.2]]) { const [x, z] = L(px, pz); k.add(plane(s, s), dustM, x, y, z, 0, { rx: -Math.PI / 2 }); }
  const webM = M('g161_web', () => { const m = new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (c, W) => { c.strokeStyle = 'rgba(220,220,214,0.55)'; c.lineWidth = 1.2; for (let i = 0; i < 8; i++) { const a = (i / 7) * Math.PI / 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * W, Math.sin(a) * W); c.stroke(); } for (let r = 18; r < W; r += 18) { c.beginPath(); c.arc(0, 0, r, 0, Math.PI / 2); c.stroke(); } }), transparent: true, depthWrite: false, side: THREE.DoubleSide }); m.userData.noShadow = true; return m; });
  { const [x, z] = L(O.A[0] + 0.24, O.A[1] + 0.24); k.add(plane(1.2, 1.2), webM, x + 0.45, H - 0.7, z, Math.PI / 4, { rz: Math.PI }); }
  { const [x, z] = L(O.A[2] - 0.4, O.A[1] + 0.24); k.add(plane(1.0, 1.0), webM, x, H - 0.6, z + 0.02, 0, { rz: -Math.PI / 2 }); }
  { const [x, z] = L(O.E[0] + 0.2, O.E[1] + 0.2); k.add(plane(0.9, 0.9), webM, x + 0.02, 2.6, z + 0.3, Math.PI / 2, { rz: Math.PI }); }
  B.light('#9aa8b4', 2.2, 18, 0, 3.4, 0); B.light('#9aa8b4', 1.4, 12, ...L(4.0, 8.5).flatMap((v, i) => (i ? [3.0, v] : [v])));
  // ---- the cock's puff and the globe's cloud (as before)
  const S_ = { clear: 0, t: 0, puffT: 0 }, ux = Math.sin(aim), uz = Math.cos(aim);
  R.updaters.push((dt, t) => {
    if (S_.clear && S_.t < 1) S_.t = Math.min(1, S_.t + dt / 2.5);
    fogM.opacity = 0.94 - 0.82 * S_.t; fog.visible = fogM.opacity > 0.02;
    puff.visible = !S_.clear; if (puff.visible) { S_.puffT = (S_.puffT + dt) % 1.4; const u = S_.puffT / 1.4; puff.position.set(CK.x + ux * (0.25 + u * 0.8), CK.y + 0.05 + u * 0.15, CK.z + uz * (0.25 + u * 0.8)); puff.material.opacity = 0.5 * (1 - u); puff.scale.setScalar(0.5 + u * 0.8); }
    sky.rotation.y = t * 0.1;
  });
  R.globe = {
    globe: { ...B.world(G.x, G.z + 0.95), y: DH, face: Math.PI },
    cock: { ...B.world(CK.x, CK.z + 0.75), y: DH, face: Math.PI },
    setClear(b, instant = false) { S_.clear = b; if (!b || instant) S_.t = b ? 1 : 0; cock.rotation.z = b ? 1.6 : 0; },
    setSky(state) { skyM.emissive.set(SKY[state] || SKY.clear); },
    get clear() { return S_.clear && S_.t >= 1; },
  };
  return B.finish();
}

// ================================================================ Principal Island's Library (LBA1 scene 10)
// LBA1's library: 32.9 × 54.6 m wall to wall, its walkable floor 1259 m² on two levels (REF-160; the user's LBA1 reduced
// to numbers in tools/testlab/ref-principal.json: "reading halls on two floors, bookshelves, desks, a roped-off display",
// its levels 0.4 m and 3.0–4.3 m). No plan of it is in the repo (REF-160's pictures are LBA2's), so its parts are laid
// out from those numbers: the long hall 54.6 m across the front, 32.9 m deep; the upper floor a gallery along the back
// (the west part, 2.6 m up, its stair along its front); the old reading hall (our 14 × 10 m room, kept as it was: every
// story thing in it stays where it stood) in the middle of the back; the librarian's back room east of it with the back
// door; the stacks and the reading tables in the long hall; the roped-off display by the street door.
// Twelve years on: the Library open again after FunFrock; the oldest books under glass behind the rope, the returns desk
// by the door, the gallery the quiet room upstairs; the back room binds the worn books; the back door (Brannoc's, "it
// sticks") the families' way in chapter 17.
// The hook (principal68.js libraryRoom): library161() makes the room and its new parts, then the old room's own code
// dresses the reading hall at its old place (its shelves, tables, beds, books, the festival's pipes, the spots);
// library161End() puts the street door in the long hall's front and finishes the cut walls.
export const LIB161 = { X0: -27.5, X1: 27.5, Z0: -5.2, Z1: 28.1, H: 5.6, GH: 2.6, t: 0.4,
  RH: [-7.2, -5.2, 7.15, 5.15], G: [-27.5, -5.2, -7.2, 5.15], BR: [7.15, -5.2, 27.5, 5.15], MH: [-27.5, 5.15, 27.5, 28.1],
  gal: { x0: -27.3, x1: -7.4, z0: -5.0, z1: 5.3 }, stair: { x: -12.0, run: 0.45, n: 13, z0: 5.3, z1: 7.1, land: -20.5 }, door: 0 };
// the Library's kit pieces (kit122/kit126) placed as principal68s2.js's placer does: their colliders now, the meshes
// once the kits are fetched (one merge)
function libKit(B) {
  const list = [];
  const place = (name, x, z, ry = 0, o = {}) => {
    const K = KCOL[name], y = o.y || 0, cs = Math.cos(ry), sn = Math.sin(ry);
    list.push({ name, x, y, z, ry, kit: K.k });
    const at = (lx, lz) => [x + cs * lx + sn * lz, z - sn * lx + cs * lz];
    if (o.col !== false) for (const [cx, cy, cz, w, h, d, cr] of K.c) { if (cy >= 1.6 || cy + h < 0.25) continue; const [wx, wz] = at(cx, cz); B.col(wx, wz, w / 2, d / 2, y + cy + h, { rot: ry + cr, noStand: true }); }
    return { spot: (n) => { const s = K.s[n], [wx, wz] = at(s[0], s[2]); return [wx, y + s[1], wz]; } };
  };
  const done = () => Promise.all([loadKit122(), loadKit126()]).then(() => {
    const G = new THREE.Group(); G.name = 'lib161kit'; B.group.add(G);
    for (const p of list) { const m = (p.kit === 122 ? kit122 : kit126)(p.name); if (!m) continue; m.position.set(p.x, p.y, p.z); m.rotation.set(0, p.ry, 0, 'YXZ'); G.add(m); }
    mergeStatic(G, {});
  }).catch(() => {});
  return { place, done, list };
}

// the island's old map, our own drawing: parchment, the coast, the hill, the town's terraces, a compass
const islandMap = () => canvasTex(256, 112, (x, W, H) => {
  x.fillStyle = '#e8d8b0'; x.fillRect(0, 0, W, H); x.fillStyle = '#9ab8c0'; x.fillRect(4, 4, W - 8, H - 8);
  x.fillStyle = '#d8c48a'; x.beginPath(); x.moveTo(40, 60); x.bezierCurveTo(50, 14, 150, 8, 200, 30); x.bezierCurveTo(240, 50, 220, 96, 160, 98); x.bezierCurveTo(100, 104, 34, 96, 40, 60); x.fill();
  x.strokeStyle = '#5a4a2a'; x.lineWidth = 2; x.stroke();
  x.fillStyle = '#8a9a5a'; x.beginPath(); x.arc(170, 46, 16, 0, 7); x.fill(); x.fillStyle = '#7a5a3a'; for (let i = 0; i < 6; i++) x.fillRect(80 + i * 12, 70 - (i % 2) * 6, 8, 6);
  x.strokeStyle = '#7a2a22'; x.lineWidth = 2; x.beginPath(); x.moveTo(226, 16); x.lineTo(226, 36); x.moveTo(218, 26); x.lineTo(234, 26); x.stroke();
  x.strokeStyle = 'rgba(80,60,40,0.6)'; x.lineWidth = 6; x.strokeRect(0, 0, W, H);
});
export function library161(scene, physics, C) {
  const O = LIB161, B = new RoomBuilder(scene, physics, 'p68_library', C.x, C.z), R = B.room, k = B.k, H = O.H, GH = O.GH;
  const rail = MAT.wood('dark');
  const wall = { body: MAT.plaster('#ece4d2'), low: MAT.wainscot('dark'), dado: 1.1, rail, cap: rail, beam: rail, posts: rail, postsAt: (L) => (L > 3 ? [0.48, L - 0.48] : []) };
  const floor = MAT.planks('honey'), slab = MAT.stone('sand', 2);
  const pr = planRoom(B, { OX: 0, OZ: 0, H, t: O.t, floor, slab, wall, rim: 0.75 });
  const K = libKit(B);
  // (the old room's own floor and walls are not drawn: the hook's next line calls them; these are the hall's)
  B.floor = () => {}; B.walls = () => {};
  // ---- floors and walls
  pr.area(...O.RH, 'es'); pr.area(...O.G, 's'); pr.area(...O.BR, 'ws'); pr.area(...O.MH, 'n');
  const hi = (at, w = 1.3) => ({ kind: 'window', at, w, h: 1.7, y0: 3.0, curtain: '#6a3a2a', view: { tile: 'yard' } });
  pr.far('n', O.Z0, O.X0, O.X1, [hi(-4.2), hi(4.2), hi(11.2), hi(18.6)]);
  pr.far('w', O.X0, O.Z0, O.Z1, [hi(10.6), hi(16.6), hi(22.6)]);
  const kRW = pr.far('w', O.RH[0], O.Z0, O.RH[3], [], { cut: true });   // (the reading hall's west wall: the gallery lies behind it)
  pr.near('s', O.Z1, O.X0, O.X1, [{ at: O.door, w: 1.8 }]);
  pr.near('e', O.X1, O.Z0, O.Z1);
  pr.divider(O.RH[0], O.RH[3], O.RH[2], O.RH[3], [{ at: 0, w: 2.2 }]);            // the reading hall's front, its old door
  pr.divider(O.RH[2], O.Z0 + 0.2, O.RH[2], O.RH[3], [{ at: 2.0, w: 1.6 }]);         // to the back room
  pr.divider(O.RH[2], O.BR[3], O.X1 - 0.2, O.BR[3], [{ at: 17.5, w: 2.0 }]);        // the back room's front
  R.exits.length = 0;

  // ---- the upper floor: the gallery along the back (west part), 2.6 m up; its stair along its front, climbing west
  const g = O.gal, S = O.stair, stoneF = MAT.stone('sand', 2), dark = MAT.wood('dark');
  k.add(new THREE.BoxGeometry(g.x1 - g.x0, GH - 0.06, g.z1 - g.z0), wall.body, (g.x0 + g.x1) / 2, (GH - 0.06) / 2, (g.z0 + g.z1) / 2);
  k.add(new THREE.BoxGeometry(g.x1 - g.x0, 0.06, g.z1 - g.z0), floor, (g.x0 + g.x1) / 2, GH - 0.03, (g.z0 + g.z1) / 2);
  k.add(rbox(g.x1 - g.x0, 0.22, 0.12, 0.03), dark, (g.x0 + g.x1) / 2, GH - 0.11, g.z1 + 0.04);   // the floor's edge beam
  k.add(rbox(g.x1 - g.x0, 0.8, 0.04, 0.01), wall.low, (g.x0 + g.x1) / 2, 0.4, g.z1 + 0.02);       // its wainscot
  B.col((g.x0 + g.x1) / 2, (g.z0 + g.z1) / 2, (g.x1 - g.x0) / 2, (g.z1 - g.z0) / 2, GH);
  const r = GH / S.n, xEnd = S.x - S.n * S.run;
  for (let i = 1; i <= S.n; i++) {
    const xa = S.x - (i - 1) * S.run, xb = xa - S.run, cx = (xa + xb) / 2, h = i * r;
    k.add(new THREE.BoxGeometry(S.run, h, S.z1 - S.z0), stoneF, cx, h / 2, (S.z0 + S.z1) / 2);
    k.add(rbox(S.run + 0.02, 0.05, S.z1 - S.z0 + 0.04, 0.015), dark, cx, h - 0.02, (S.z0 + S.z1) / 2);
    B.col(cx, (S.z0 + S.z1) / 2, S.run / 2 + 0.06, (S.z1 - S.z0) / 2, h, { stair: true });   // (0.2 m steps, overlapping: as the house's stairs)
  }
  { const cx = (xEnd + S.land) / 2, w = xEnd - S.land;   // the landing at the top, onto the gallery
    k.add(new THREE.BoxGeometry(w, GH, S.z1 - S.z0), stoneF, cx, GH / 2, (S.z0 + S.z1) / 2);
    k.add(rbox(w + 0.02, 0.05, S.z1 - S.z0 + 0.04, 0.015), floor, cx, GH - 0.02, (S.z0 + S.z1) / 2);
    B.col(cx, (S.z0 + S.z1) / 2, w / 2, (S.z1 - S.z0) / 2, GH); }
  // balustrades: the gallery's front (a gap where the stair's top meets it), the stair's open side and the landing's end
  const balu = (x0, z0, x1, z1, y0, y1) => {
    const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 0.55));
    for (let i = 0; i <= n; i++) { const f = i / n, y = y0 + (y1 - y0) * f; k.add(cyl(0.03, 0.035, 0.9, 6), dark, x0 + (x1 - x0) * f, y + 0.45, z0 + (z1 - z0) * f); }
    const a = Math.atan2(x1 - x0, z1 - z0), slope = Math.atan2(y1 - y0, l);
    k.add(rbox(0.07, 0.06, l + 0.08, 0.02), dark, (x0 + x1) / 2, (y0 + y1) / 2 + 0.93, (z0 + z1) / 2, a, { rx: -slope });
  };
  const gz = g.z1 - 0.06;
  balu(g.x0 + 0.05, gz, S.land, gz, GH, GH); balu(xEnd + S.run, gz, g.x1, gz, GH, GH);
  B.col((g.x0 + S.land) / 2, gz, (S.land - g.x0) / 2, 0.06, GH + 1.0, { noStand: true }); B.col((xEnd + S.run + g.x1) / 2, gz, (g.x1 - xEnd - S.run) / 2, 0.06, GH + 1.0, { noStand: true });
  balu(S.land, S.z1 - 0.05, xEnd, S.z1 - 0.05, GH, GH); balu(xEnd, S.z1 - 0.05, S.x, S.z1 - 0.05, GH, r);
  for (let i = 1; i <= S.n; i++) { const xa = S.x - (i - 1) * S.run; B.col(xa - S.run / 2, S.z1 - 0.05, S.run / 2, 0.06, i * r + 0.95, { noStand: true }); }
  B.col((S.land + xEnd) / 2, S.z1 - 0.05, (xEnd - S.land) / 2, 0.06, GH + 1.0, { noStand: true });
  balu(S.land + 0.05, S.z0, S.land + 0.05, S.z1, GH, GH); B.col(S.land + 0.05, (S.z0 + S.z1) / 2, 0.06, (S.z1 - S.z0) / 2, GH + 1.0, { noStand: true });
  // under the gallery's front: built-in shelves either side of the stair
  for (const x of [-26.4, -24.7, -23.0, -21.3, -11.15, -9.45]) K.place('shelf160', x, g.z1 + 0.24);
  K.place('shelf90', -8.15, g.z1 + 0.24);
  // on the gallery: the quiet reading room upstairs — shelves along its back and west walls, three reading tables
  // under their lamps, a lectern with the island's chronicle open, the ladder
  for (let i = 0; i < 11; i++) K.place('shelf160', -26.4 + i * 1.7, g.z0 + 0.24, 0, { y: GH });
  K.place('shelf90', -8.15, g.z0 + 0.24, 0, { y: GH });
  for (const z of [-2.6, -0.9, 0.8]) K.place('shelf160', g.x0 + 0.24, z, Math.PI / 2, { y: GH });
  K.place('ladder', -15.9, g.z0 + 0.5, 0, { y: GH });
  for (const [x, lit] of [[-23.4, true], [-18.6, false], [-13.8, true]]) {
    const tb = K.place('readingTable', x, 0.6, 0, { y: GH }), f = tb.spot('lampFlame');
    if (lit) B.light('#ffc878', 0.8, 6, f[0], f[1] + 0.2, f[2]);
    K.place('readingChair', x - 0.35, 1.4, Math.PI, { y: GH }); K.place('readingChair', x + 0.35, -0.2, 0, { y: GH });
  }
  K.place('lectern', -9.6, -1.6, Math.PI / 2, { y: GH });
  P.bookStack(k, -18.2, GH + 0.76, 0.7, 4, 21); P.bookStack(k, -23.0, GH + 0.76, 0.45, 3, 22);
  k.at(-14.5, GH, 3.6, 0, () => P.rug(k, 9.5, 1.6, ['#5a2a2a', '#c8a060', '#2a3a5a', '#e8d8b0', '#1a1a20'], 31));

  // ---- the back room east of the reading hall: Merrow's bindery, the returned books, the back door
  for (let i = 0; i < 4; i++) K.place('shelf160', 8.4 + i * 1.7, O.Z0 + 0.44);
  K.place('ladder', 12.7, O.Z0 + 0.7);
  { const hx = 21.6, z = O.Z0 + O.t / 2 + 0.03;   // the back door: its leaf, frame and board; an oil can by it
    K.place('officeDoor', hx, z, 0, { col: false });
    k.add(rbox(0.12, 2.3, 0.1, 0.02), dark, hx - 0.06, 1.15, z + 0.02); k.add(rbox(0.12, 2.3, 0.1, 0.02), dark, hx + 1.01, 1.15, z + 0.02); k.add(rbox(1.2, 0.14, 0.1, 0.02), dark, hx + 0.475, 2.27, z + 0.02);
    k.add(plane(1.2, 0.42), MAT.map(boardTex(['BACK DOOR', 'KEEP IT CLEAR'], '#4a3a2a', '#ecdcb8'), 0.8), hx + 0.475, 2.7, z + 0.03);
    k.at(hx + 1.5, 0, z + 0.35, 0.4, () => { k.add(cyl(0.08, 0.09, 0.2, 12), MAT.copper(), 0, 0.1, 0); k.add(cyl(0.012, 0.02, 0.22, 6), MAT.copper(), 0.09, 0.26, 0, 0, { rz: -0.9 }); k.add(torus(0.05, 0.01, 4, 10, Math.PI), MAT.iron(), -0.02, 0.22, 0, 0, { rz: 0 }); }); }
  B.put(13.2, -1.0, 0, P.desk, { w: 2.2, d: 0.9, pal: 'honey', leather: '#5a3a22' });
  P.bookStack(k, 12.5, 0.78, -1.1, 5, 41); P.bookStack(k, 13.0, 0.78, -0.9, 3, 42); P.papers(k, 13.7, 0.78, -0.95, 3, 43);
  { const x = 13.9, z = -1.15;   // a book press on the desk: two boards, the screw and its bar
    k.add(rbox(0.4, 0.05, 0.3, 0.01), MAT.wood('dark'), x, 0.81, z); k.add(rbox(0.4, 0.05, 0.3, 0.01), MAT.wood('dark'), x, 0.95, z);
    for (const s of [-1, 1]) k.add(cyl(0.015, 0.015, 0.34, 6), MAT.iron(), x + s * 0.17, 0.95, z); k.add(cyl(0.02, 0.02, 0.2, 8), MAT.iron(), x, 1.07, z); k.add(cyl(0.012, 0.012, 0.3, 6), MAT.iron(), x, 1.16, z, 0, { rz: Math.PI / 2 }); }
  B.put(13.2, 0.15, Math.PI, P.chair, { pal: 'dark', cushion: '#6a3a2a' }, { noStand: true });
  B.put(18.2, -1.0, 0, P.desk, { w: 1.8, d: 0.8, pal: 'dark', leather: '#2f4a3a' });
  P.bookStack(k, 17.7, 0.78, -1.0, 6, 44); P.bookStack(k, 18.5, 0.78, -1.1, 4, 45);
  // the sorting table: the books come back here from the returns desk, in piles by shelf; a trolley of them beside
  { const x = 18.0, z = 2.2, w = 3.4, d = 1.0; k.add(rbox(w, 0.06, d, 0.02), MAT.wood('honey'), x, 0.8, z);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.add(rbox(0.08, 0.77, 0.08, 0.01), MAT.wood('dark'), x + sx * (w / 2 - 0.1), 0.385, z + sz * (d / 2 - 0.1));
    for (let i = 0; i < 7; i++) P.bookStack(k, x - 1.4 + i * 0.47, 0.83, z + (i % 2 ? 0.2 : -0.18), 2 + (i * 5) % 5, 80 + i);
    B.col(x, z, w / 2, d / 2, 0.83, { noStand: true });
    for (const sx of [-0.9, 0.9]) B.put(x + sx, z + 0.85, Math.PI, P.chair, { pal: 'honey', cushion: '#6a3a2a' }, { noStand: true }); }
  { const x = 22.4, z = 0.6;   // the trolley: two shelves on four small wheels, full
    for (const y of [0.25, 0.75]) { k.add(rbox(1.1, 0.04, 0.5, 0.01), MAT.wood('dark'), x, y, z); P.books(k, x - 0.5, x + 0.5, y + 0.02, z - 0.2, 0.36, 90 + y * 10); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { k.add(rbox(0.04, 0.95, 0.04, 0.01), MAT.wood('dark'), x + sx * 0.52, 0.5, z + sz * 0.22); k.add(cyl(0.05, 0.05, 0.03, 10), MAT.iron(), x + sx * 0.5, 0.05, z + sz * 0.22, 0, { rz: Math.PI / 2 }); }
    k.add(cyl(0.02, 0.02, 0.5, 6), MAT.brass(), x + 0.6, 0.95, z, 0, { rx: Math.PI / 2 });
    B.col(x, z, 0.6, 0.3, 1.0, { noStand: true }); }
  K.place('crateStack', 25.9, -3.9, -0.2); K.place('crates', 25.9, -1.4, -Math.PI / 2);
  P.bookStack(k, 25.6, 0.55, -1.3, 3, 47);
  P.bookStack(k, 25.6, 1.08, -3.9, 4, 46);
  K.place('bench', 26.6, 2.6, -Math.PI / 2);
  B.put(22.6, 3.6, 0, P.pottedPlant, { s: 1.1 });
  B.light('#ffe0b0', 1.0, 11, 17.5, 3.6, 0.0);

  // ---- the long hall: the stacks west and east, the reading tables either side of the aisle, the lobby by the door
  const row = (x, z0, n) => { for (let j = 0; j < n; j++) { const z = z0 + j * 1.68; K.place('shelf160', x - 0.24, z, -Math.PI / 2); K.place('shelf160', x + 0.24, z, Math.PI / 2); } };
  for (const x of [-23.4, -19.8, -16.2]) row(x, 10.4, 6);
  for (const x of [12.6, 16.2, 19.8, 23.4]) row(x, 10.4, 6);
  for (let i = 0; i < 10; i++) K.place('shelf160', O.X0 + 0.44, 8.6 + i * 1.7, Math.PI / 2);   // along the west wall
  K.place('ladder', -25.9, 13.0, Math.PI / 2);
  for (const [x, z, lit] of [[-5.0, 9.6, true], [5.0, 9.6, false], [-5.0, 13.8, false], [5.0, 13.8, true], [-5.0, 18.0, true], [5.0, 18.0, false]]) {
    const tb = K.place('readingTable', x, z), f = tb.spot('lampFlame');
    if (lit) B.light('#ffc878', 0.7, 6, f[0], f[1] + 0.2, f[2]);
    K.place('readingChair', x - 0.35, z + 0.8, Math.PI); K.place('readingChair', x + 0.35, z - 0.8, 0);
  }
  P.bookStack(k, -5.3, 0.76, 9.7, 3, 51); P.bookStack(k, 4.6, 0.76, 18.1, 4, 52);
  k.at(0, 0, 11.5, 0, () => P.rug(k, 1.6, 11.0, ['#6a2a22', '#d8b070', '#2a4a5a', '#efe2c0', '#1a1a20'], 61));
  k.at(0, 0, 22.4, 0, () => P.rug(k, 1.6, 9.0, ['#6a2a22', '#d8b070', '#2a4a5a', '#efe2c0', '#1a1a20'], 62));
  // the returns desk west of the door: its bell, the ledger of loans, the books come back; its board on a post
  B.put(-5.2, 24.6, Math.PI, P.desk, { w: 2.2, d: 0.85, pal: 'dark', leather: '#2f4a3a' });
  P.deskBell(k, -4.5, 0.78, 25.0); P.ledger(k, -5.4, 0.78, 24.9, 0.15, '#2a4a7a'); P.bookStack(k, -6.0, 0.78, 24.7, 5, 71);
  B.put(-5.2, 23.4, 0, P.chair, { pal: 'dark', cushion: '#2f4a3a' }, { noStand: true });
  const board = (x, z, lines, ry = 0, w = 1.1) => { k.add(cyl(0.035, 0.04, 1.6, 8), dark, x, 0.8, z); k.at(x, 1.72, z, ry, () => { k.add(rbox(w + 0.06, 0.44, 0.05, 0.015), dark, 0, 0, 0); k.add(plane(w, 0.38), MAT.map(boardTex(lines, '#2f4a3a', '#ecdcb8'), 0.8), 0, 0, 0.03); }); B.ccol(x, z, 0.08, 1.9, { noStand: true }); };
  board(-3.4, 25.9, ['RETURNS', 'BOOKS BACK HERE, PLEASE']);
  board(1.9, 6.1, ['READING HALL', 'QUIET, PLEASE']);
  board(-11.2, 7.9, ['UPSTAIRS', 'THE QUIET ROOM'], -0.3);
  // the roped-off display east of the door: the Library's oldest books and the island's old map under glass
  const cases = [[5.2, 24.0], [7.4, 24.0], [9.6, 24.0]];
  cases.forEach(([x, z], i) => {
    k.at(x, 0, z, 0, () => glassCase(k, { w: 1.6, d: 0.7, pal: 'dark', inside: (kk) => {
      if (i === 1) { kk.add(plane(1.2, 0.5), MAT.map(islandMap(), 0.85), 0, 0.012, 0, 0, { rx: -Math.PI / 2 }); return; }
      for (const s of [-1, 1]) kk.add(rbox(0.36, 0.035, 0.46, 0.01), MAT.cloth(i ? '#6a2a22' : '#2a3a5a', '#000'), s * 0.36, 0.02, 0, 0, { rz: s * 0.06 });
      for (const s of [-1, 1]) kk.add(plane(0.32, 0.42), MAT.flat('#efe4c8', 0.9), s * 0.17, 0.045, 0, 0, { rx: -Math.PI / 2, rz: s * 0.05 });
    } }));
    B.col(x, z, 0.83, 0.38, 1.5, { noStand: true }); });
  { const q = [[3.9, 22.7], [10.9, 22.7], [10.9, 25.3], [3.9, 25.3]];
    for (const [x, z] of q) ropePost(k, x, z);
    for (let i = 0; i < 3; i++) rope(k, q[i][0], q[i][1], q[i + 1][0], q[i + 1][1]);
    for (let i = 0; i < 3; i++) { const [a, b] = q[i], [c, d] = q[i + 1]; B.col((a + c) / 2, (b + d) / 2, Math.abs(c - a) / 2 + 0.1, Math.abs(d - b) / 2 + 0.1, 1.0, { noStand: true, seeThrough: true }); } }
  board(7.4, 22.4, ['THE OLDEST BOOKS', 'PLEASE DO NOT TOUCH'], 0, 1.2);
  // the lobby: benches along the front, plants by the door and at the stacks' ends
  for (const x of [-16.5, -11.0, 15.0, 20.5]) K.place('bench', x, O.Z1 - 0.62, Math.PI);
  for (const x of [-1.7, 1.7]) B.put(x, O.Z1 - 0.7, 0, P.pottedPlant, { kind: 'spiky', s: 1.15, potColor: '#3a6a8a' });
  for (const [x, z] of [[-26.6, 27.2], [26.6, 27.2], [26.6, 6.0], [-6.6, 6.0]]) B.put(x, z, 0, P.pottedPlant, { s: 1.1 });
  // the long hall's light (no ceiling lamps: the reading tables' lamps and the high windows' daylight)
  for (const [x, z, i] of [[0, 12.0, 1.3], [0, 22.0, 1.2], [-19.0, 15.0, 1.1], [18.0, 15.0, 1.1], [-17.0, 0.0, 1.0]]) B.light('#fff0d0', i, 14, x, x === -17.0 ? GH + 2.6 : 4.4, z);
  B._lib161 = { pr, K, kRW };
  return B;
}
export function library161End(B) {
  const O = LIB161, R = B.room, { pr, K } = B._lib161;
  delete B.floor; delete B.walls;
  R.exits.length = 0;
  R.exits.push({ ...B.world(O.door, O.Z1 - 0.45), r: 0.8, room: 'p68' });
  R.spawn = { ...B.world(O.door, O.Z1 - 1.75), a: Math.PI };
  R.entries = { p68: R.spawn };
  R.view = 13; R.follow = 0.8;
  pr.cutWalls(); K.done();
}
