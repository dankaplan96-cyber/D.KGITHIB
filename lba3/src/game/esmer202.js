// ESMERBASE-202 (P202; docs/lba-maturity/ESMERBASE-202.md): the Esmers' old landing pad on the volcano mound in Desert
// Island's middle, and their abandoned base inside it, twelve years after LBA2. A BLOCKOUT for the user's approval:
// behind the URL switch ?esmer202=1, OFF by default; without it the island is exactly as before. Read once, at load.
//
//   The mound   The original's one round, flat-topped hill between its harbour basin and the Hacienda (desert-layout.js:
//               the original's (39, −13), up to 10.8 m; ours (−11.5, −80)), already our island's ground, unused until now.
//   The climb   A sand path from Ilka's survey camp to the mound's foot (held dry only), then a path cut into the flank,
//               about 150° of a turn, to the top's corner; halfway, a landing with the base's way in.
//   The pad     A square concrete pad on the top, a faded cross corner to corner (the map's crossed square), four dark
//               Esmer landing posts. BU-70's family moves here with the switch (bu70.js PAD reads EB.pad).
//   The base    Room 'esmerbase' (its own lazy group, regions.js): an airlock, the watch room, the bunk room, the store,
//               as one cut-away room divided by low walls. In and out by the same round door.
// Our own geometry. Every position is a constant in EB below, so ORDER-88's measurements move them in one place.
import * as THREE from 'three';
import { tm, pm, bbox, cyl, lathe, rod } from './kit.js';
import { smoothstep } from '../engine/math.js';
import { RoomBuilder } from './interiors.js';
import { MAT, rbox, plane, cyl as pcyl, sphere, torus, canvasTex } from './props.js';

export const E202 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('esmer202') === '1'; } catch { return false; } })();   // (off by default: the user approves first)

// ------------------------------------------------------------------ the constants (desert.js's local frame: x east, z south)
export const EB = {
  mound: { x: -11.5, z: -80 },                       // the round hill's centre
  pad: { x: -11.5, z: -80, y: 10.4, half: 6.0 },     // the square pad, its ground held level at y (the slab's top 0.1 m over it)
  // the sand path from the camp's north edge to the mound's foot: held dry only (the ground's own heights)
  lead: [[-9.5, -55], [-7.0, -59.5], [-5.5, -63.5], [-6.4, -66.5]],
  // the climb: a turn round the mound's centre, angle a (x = cx + r sin a, z = cz + r cos a: 0 is +z), radius r
  spiral: { a0: 0.30, a1: -2.35, r0: 12.5, r1: 8.0, n: 32 },
  climb: [[0, 2.4], [0.55, 7.0], [0.69, 7.0], [1, 10.4]],   // [u along the climb, y]: the landing between 0.55 and 0.69
  halfW: 1.3, blend: 2.2,                            // the path's half width; how far its ground blends into the flank
  doorU: 0.62,                                       // the base's way in: on the landing, its inner side
  baseAt: { x: 13100, z: 0 },                        // the base's room, far away (as every interior)
};
export const PAD_TOP = EB.pad.y + 0.1;

// ------------------------------------------------------------------ the climb's polyline (computed once)
const climbY = (u) => { const C = EB.climb; for (let i = 1; i < C.length; i++) if (u <= C[i][0]) { const [u0, y0] = C[i - 1], [u1, y1] = C[i]; return y0 + (y1 - y0) * (u - u0) / (u1 - u0); } return C[C.length - 1][1]; };
const spiralAt = (u) => {
  const S = EB.spiral, a = S.a0 + (S.a1 - S.a0) * u, r = S.r0 + (S.r1 - S.r0) * u;
  return { x: EB.mound.x + r * Math.sin(a), z: EB.mound.z + r * Math.cos(a), a, r, y: climbY(u) };
};
// [x, z, y|null] points: the lead (y null: dry only), then the climb
const PTS = [...EB.lead.map(([x, z]) => [x, z, null]), ...Array.from({ length: EB.spiral.n + 1 }, (_, i) => { const p = spiralAt(i / EB.spiral.n); return [p.x, p.z, p.y]; })];
const BOX = (() => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of PTS) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } const m = EB.halfW + EB.blend + 1; return { x0: Math.min(x0, EB.pad.x - EB.pad.half - 4) - m, x1: Math.max(x1, EB.pad.x + EB.pad.half + 4) + m, z0: Math.min(z0, EB.pad.z - EB.pad.half - 4) - m, z1: z1 + m }; })();
const _near = { d: 1e9, y: null };
// the nearest point of the path: its distance and the path's height there (null on the lead)
function pathNear(x, z) {
  let bd = 1e9, by = null;
  for (let i = 0; i < PTS.length - 1; i++) {
    const [ax, az, ay] = PTS[i], [bx, bz, byy] = PTS[i + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)), d = Math.hypot(x - ax - t * dx, z - az - t * dz);
    if (d < bd) { bd = d; by = ay != null && byy != null ? ay + (byy - ay) * t : ay == null && byy != null && t > 0.5 ? byy : null; }
  }
  _near.d = bd; _near.y = by; return _near;
}
const padD = (x, z) => Math.max(Math.abs(x - EB.pad.x), Math.abs(z - EB.pad.z)) - EB.pad.half;   // (metres outside the square)
const inBox = (x, z) => x > BOX.x0 && x < BOX.x1 && z > BOX.z0 && z < BOX.z1;

// the base's door: its face on the landing's inner side, facing out (ry: its front's heading, 0 = +z)
const DOOR = (() => {
  const p = spiralAt(EB.doorU), ox = Math.sin(p.a), oz = Math.cos(p.a), rf = p.r - EB.halfW - 0.2;
  const face = { x: EB.mound.x + rf * ox, z: EB.mound.z + rf * oz };
  return { face, ry: p.a, ox, oz, y: p.y, zone: { x: face.x + ox * 0.9, z: face.z + oz * 0.9, r: 0.9 }, out: { x: face.x + ox * 2.3, z: face.z + oz * 2.3, a: p.a } };
})();
export const EB_DOOR = DOOR;

// ------------------------------------------------------------------ the ground (desert.js heightFn, last; switch on only)
export function esmerGround(x, z, h) {
  if (!E202 || !inBox(x, z)) return h;
  // the pad's top, level
  const pd = padD(x, z);
  if (pd < 3) h += (EB.pad.y - h) * smoothstep(3, 0.3, pd);
  // the path: the climb at its heights (cut into the flank, filled below it), the lead held dry
  const n = pathNear(x, z), w = EB.halfW;
  if (n.d < w + EB.blend) {
    if (n.y == null) { if (n.d < w + 0.6) h = Math.max(h, 0.6); }
    else h += (n.y - h) * smoothstep(w + EB.blend, w, n.d);
  }
  return h;
}
// no stone, shrub or cactus of the island's scatter on the path, the pad or before the door (filtered after the draws)
export function esmerClear(x, z, r = 0) {
  if (!E202 || !inBox(x, z)) return false;
  return pathNear(x, z).d < EB.halfW + 1.2 + r || padD(x, z) < 1.5 + r || Math.hypot(x - DOOR.face.x, z - DOOR.face.z) < 3.5 + r;
}
// the path's look: 1 on its trodden middle, 0 off it (desert.js splatFn: the track's dirt; rockAt: no outcrops on it)
export function esmerTrack(x, z) {
  if (!E202 || !inBox(x, z)) return 0;
  return smoothstep(EB.halfW + 0.6, EB.halfW - 0.3, pathNear(x, z).d);
}

// ------------------------------------------------------------------ outdoors (desert.js calls it with the switch)
export function buildEsmerPlaces(C) {
  const { R, B, col, H, W } = C;
  const M = {
    concrete: tm('concrete', { color: '#d8d0c0' }), stone: tm('stone', { color: '#d6c9b2' }), iron: pm('#4a4440', 0.55, { metalness: 0.5 }),
    paint: pm('#b8604a', 0.9), teal: pm('#3f7e8a', 0.55), dark: pm('#2a1c14', 0.95), plank: tm('planks', { color: '#d8b080' }),
    darkWood: tm('wood', { color: '#6a4528' }), rope: pm('#c8b08a', 0.9), hull: pm('#c8a050', 0.5, { metalness: 0.4 }),
  };
  const out = (R.e202 = { reads: [] });

  // ---------------------------------------------------------------- the pad: a square slab, its cross, four posts
  {
    const { x, z, half } = EB.pad, y = PAD_TOP, S = half * 2;
    B.add(bbox(S, 0.7, S, 0.06, 2.6), M.concrete, x, y - 0.35, z);
    for (const s of [-1, 1]) { B.add(bbox(S + 0.1, 0.08, 0.14, 0.02, 1), M.iron, x, y - 0.02, z + s * half); B.add(bbox(0.14, 0.08, S + 0.1, 0.02, 1), M.iron, x + s * half, y - 0.02, z); }
    // the cross, corner to corner, faded (the second arm a hair higher: no shimmer where they meet)
    const L = S * Math.SQRT2 - 1.2;
    B.add(bbox(L, 0.02, 0.8, 0.005, 1), M.paint, x, y + 0.011, z, 0, Math.PI / 4, 0);
    B.add(bbox(L, 0.02, 0.8, 0.005, 1), M.paint, x, y + 0.015, z, 0, -Math.PI / 4, 0);
    // four Esmer landing posts at the corners, dark; the north-east one knocked over
    for (const [sx, sz] of [[-1, -1], [-1, 1], [1, 1], [1, -1]]) {
      const px = x + sx * (half - 0.5), pz = z + sz * (half - 0.5);
      if (sx === 1 && sz === -1) {
        B.add(cyl(0.2, 0.26, 0.9, 10, 0), M.iron, px + 0.2, y + 0.24, pz - 0.1, 0, 0.6, Math.PI / 2);
        B.add(new THREE.SphereGeometry(0.24, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M.teal, px + 0.75, y + 0.24, pz - 0.45, 0, 0.6, -Math.PI / 2);
        col({ type: 'box', x: px + 0.35, z: pz - 0.2, hw: 0.55, hd: 0.3, rot: 0.6, top: y + 0.5, noStand: true });
        continue;
      }
      B.add(cyl(0.2, 0.26, 0.9, 10, 0), M.iron, px, y + 0.45, pz);
      B.add(new THREE.SphereGeometry(0.24, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M.teal, px, y + 0.9, pz);
      col({ type: 'cyl', x: px, z: pz, r: 0.28, top: y + 1.1, noStand: true });
    }
    // the slab is the ground there
    col({ type: 'box', x, z, hw: half, hd: half, top: y });
    out.pad = W(x, z); out.padY = y;
  }

  // ---------------------------------------------------------------- a fallen dish antenna on the north-east shoulder
  {
    const dx = EB.pad.x + 7.6, dz = EB.pad.z - 6.2, y = H(dx, dz);
    B.add(lathe([[0.02, 0], [0.6, 0.06], [1.1, 0.22], [1.5, 0.48], [1.55, 0.5]], 18, 0), M.iron, dx, y + 0.75, dz, 1.15, -0.5, 0);
    rod(B, [dx - 2.6, y + 0.15, dz + 1.3], [dx - 0.2, y + 0.5, dz + 0.1], 0.09, M.iron);
    col({ type: 'cyl', x: dx, z: dz, r: 1.3, top: y + 1.6, noStand: true });
  }

  // ---------------------------------------------------------------- the climb: rope on posts along the outer edge
  {
    const n = 14;
    let prev = null;
    for (let i = 0; i <= n; i++) {
      const u = 0.03 + (0.94 * i) / n, p = spiralAt(u), rr = p.r + EB.halfW + 0.25;
      const px = EB.mound.x + rr * Math.sin(p.a), pz = EB.mound.z + rr * Math.cos(p.a), py = H(px, pz);
      B.add(cyl(0.06, 0.07, 1.05, 6, 0), M.darkWood, px, py + 0.5, pz);
      col({ type: 'cyl', x: px, z: pz, r: 0.09, top: py + 1.0, noStand: true, seeThrough: true });
      if (prev) rod(B, [prev[0], prev[1] + 0.9, prev[2]], [px, py + 0.9, pz], 0.018, M.rope, 4);
      prev = [px, py, pz];
    }
  }

  // ---------------------------------------------------------------- the base's way in: a round Esmer door in the cut face
  {
    const { face: F, ry } = DOOR, y = DOOR.y, c = Math.cos(ry), s = Math.sin(ry);
    const Lw = (lx, lz) => [F.x + lx * c + lz * s, F.z - lx * s + lz * c];   // (the door's frame: +z is out of the hill)
    const at = (geo, mat, lx, ly, lz, rx = 0, rz = 0) => { const [wx, wz] = Lw(lx, lz); B.add(geo, mat, wx, y + ly, wz, rx, ry, rz); };
    at(bbox(4.6, 3.6, 1.9, 0.1, 2), M.stone, 0, 1.7, -0.9);                // the surround, its back in the hill (short of the pad)
    at(new THREE.TorusGeometry(1.3, 0.2, 8, 20, Math.PI), M.teal, 0, 1.55, 0.12);   // the round arch
    for (const k of [-1, 1]) at(bbox(0.4, 1.6, 0.45, 0.04, 1), M.teal, k * 1.3, 0.8, 0.1);
    at(bbox(2.3, 2.75, 0.05, 0.01, 1), M.dark, 0, 1.38, 0.03);             // the dark way in
    at(cyl(1.25, 1.25, 0.22, 24, 0), M.iron, 1.55, 1.4, 0.32, Math.PI / 2, 0);   // the round door, slid half open
    at(bbox(3.0, 0.16, 0.2, 0.02, 1), M.teal, 0, 3.15, 0.15);               // a band over it (its letters worn away)
    const [bx, bz] = Lw(0, -0.9);
    col({ type: 'box', x: bx, z: bz, hw: 2.3, hd: 0.95, rot: ry, top: y + 3.5, noStand: true });
    const [lx, lz] = Lw(1.55, 0.32);
    col({ type: 'box', x: lx, z: lz, hw: 0.75, hd: 0.16, rot: ry, top: y + 2.6, noStand: true });
    out.door = { ...W(DOOR.zone.x, DOOR.zone.z), r: DOOR.zone.r };
    out.out = { x: DOOR.out.x, z: DOOR.out.z, a: DOOR.out.a };   // (where the way out puts him: on the landing, outside the door's zone)
    out.doorY = y;
  }
  return out;
}

// ------------------------------------------------------------------ the base inside (its own room, far away)
// One cut-away room, 18 × 13 m, divided by low walls (LBA2's interiors) into four chambers; every one opens to the next.
//   airlock (x −9..−2.5, z −6.5..0, the door in its far wall) · watch room (x −2.5..9, z −6.5..0) ·
//   bunk room (x −9..−2.5, z 0..6.5) · store (x −2.5..9, z 0..6.5)
export function buildEsmerBase(scene, physics) {
  const B = new RoomBuilder(scene, physics, 'esmerbase', EB.baseAt.x, EB.baseAt.z);
  const R = B.room, k = B.k;
  const Wd = 18, D = 13, H = 4.2, BZ = -D / 2, LX = -Wd / 2, DOOR_X = -5.75;
  R.view = 19; R.follow = 0.3; R.music = 'cave'; R.cave = true;
  const wall = MAT.plaster('#d8d2c8'), dusty = MAT.stone('sand', 3), rough = MAT.rubble('grey'), dark = MAT.flat('#0a0a10');
  const teal = MAT.paint('#3f7e8a'), iron = MAT.iron(), gold = MAT.paint('#c8a050', 0.5), cloth = MAT.flat('#8a8478', 0.95);
  B.shell({ floor: dusty, slab: rough, body: wall, low: MAT.plaster('#c8c0b4'), rail: teal, cap: teal, H, t: 0.5, dado: 1.1, rimH: 0.5, rimMat: rough, W: Wd, D,
    back: [{ at: DOOR_X, w: 2.4, h: 3.0, y0: 0, kind: 'door', view: dark }] });
  // the low walls between the chambers (the camera sees over them)
  const part = { h: 1.5, t: 0.24, body: wall, cap: teal };
  B.partition(LX, 0, -LX, 0, { ...part, doors: [{ at: DOOR_X - LX, w: 1.8 }, { at: 4 - LX, w: 1.8 }] });
  B.partition(-2.5, BZ, -2.5, -BZ, { ...part, doors: [{ at: 3.3, w: 1.8 }, { at: 10.0, w: 1.8 }] });
  R.exits.push({ ...B.world(DOOR_X, BZ + 0.6), r: 0.9, to: 'e202-out' });
  R.spawn = { ...B.world(DOOR_X, BZ + 2.4), a: 0 };

  // ---- 1. the airlock: the round door's inner face slid aside, suit hooks with one suit, a bench, a drift of sand
  k.add(pcyl(1.1, 1.1, 0.2, 24), iron, -3.65, 1.2, BZ + 0.16, 0, { rx: Math.PI / 2 });
  B.col(-3.65, BZ + 0.16, 1.1, 0.12, 2.3, { noStand: true });
  k.add(rbox(0.1, 0.1, 3.0, 0.02), iron, LX + 0.12, 2.0, -3.6);
  k.add(pcyl(0.24, 0.26, 1.2, 10), cloth, LX + 0.4, 1.25, -4.2); k.add(sphere(0.22, 10, 8), cloth, LX + 0.4, 2.0, -4.2);
  B.ccol(LX + 0.4, -4.2, 0.3, 2.2, { noStand: true });
  k.add(rbox(0.5, 0.45, 2.2, 0.03), MAT.planks('dark'), LX + 0.35, 0.22, -1.6);
  B.col(LX + 0.35, -1.6, 0.25, 1.1, 0.45, { noStand: true });
  k.add(sphere(1.0, 12, 6), MAT.stone('sand', 1), DOOR_X - 0.4, 0, BZ + 1.1, 0, { sx: 1.5, sy: 0.12, sz: 0.9 });

  // ---- 2. the watch room: a dead round screen, a horseshoe of consoles (one still glows), two stools, a ladder up the
  // far wall to a closed shaft (toward the pad), a chart of the sky
  k.add(torus(1.6, 0.14, 8, 32), teal, 3.4, 2.5, BZ + 0.1);
  k.add(pcyl(1.55, 1.55, 0.04, 32), MAT.flat('#141c22', 0.3), 3.4, 2.5, BZ + 0.06, 0, { rx: Math.PI / 2 });
  for (const [cx, cz, ry] of [[3.4, -3.4, 0], [1.6, -2.6, 0.9], [5.2, -2.6, -0.9]]) {
    k.add(rbox(1.8, 1.0, 0.7, 0.05), MAT.paint('#a8b0b0', 0.6), cx, 0.5, cz, ry);
    k.add(rbox(1.7, 0.06, 0.5, 0.02), MAT.flat('#1a2228', 0.4), cx, 1.03, cz, ry);
    B.col(cx, cz, 0.9, 0.35, 1.0, { rot: ry, noStand: true });
  }
  k.add(plane(0.7, 0.3), MAT.glow('#6ad0c8', '#2a9a90', 0.9), 3.4, 1.07, -3.4, 0, { rx: -Math.PI / 2 });   // (the one that still glows)
  for (const [sx, sz] of [[2.6, -1.6], [4.3, -1.4]]) { k.add(pcyl(0.22, 0.25, 0.55, 10), iron, sx, 0.28, sz); B.ccol(sx, sz, 0.26, 0.55, { noStand: true }); }
  for (const s of [-1, 1]) k.add(rbox(0.06, H - 0.2, 0.06, 0.01), iron, 8.0 + s * 0.25, (H - 0.2) / 2, BZ + 0.2);
  for (let i = 0; i < 12; i++) k.add(rbox(0.5, 0.04, 0.04, 0.01), iron, 8.0, 0.3 + i * 0.32, BZ + 0.2);
  k.add(rbox(1.1, 0.8, 0.05, 0.02), dark, 8.0, H - 0.5, BZ + 0.04);
  B.col(8.0, BZ + 0.2, 0.35, 0.1, H, { noStand: true, seeThrough: true });
  const chart = MAT.map(canvasTex(256, 160, (x, w, h) => {
    x.fillStyle = '#d8d0b8'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#3f6a7a'; x.lineWidth = 5; x.beginPath(); x.arc(70, 80, 40, 0, 7); x.stroke(); x.beginPath(); x.arc(190, 80, 30, 0, 7); x.stroke();
    x.setLineDash([8, 8]); x.beginPath(); x.moveTo(110, 80); x.lineTo(160, 80); x.stroke();
    for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(120,100,70,${(i % 5) * 0.05})`; x.fillRect((i * 53) % w, (i * 31) % h, 9, 4); }
  }), 0.9);
  k.add(plane(1.8, 1.1), chart, 6.4, 2.3, BZ + 0.05);

  // ---- 3. the bunk room: two double bunks stripped to the frames, one lower bunk still made; two lockers, a mug
  for (const bz of [1.7, 4.7]) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.add(rbox(0.06, 2.0, 0.06, 0.01), iron, LX + 0.75 + sx * 0.42, 1.0, bz + sz * 0.95);
    for (const yy of [0.45, 1.45]) k.add(rbox(0.9, 0.06, 1.95, 0.01), iron, LX + 0.75, yy, bz);
    B.col(LX + 0.75, bz, 0.48, 1.0, 2.0, { noStand: true });
  }
  k.add(rbox(0.82, 0.14, 1.8, 0.05), MAT.flat('#8a6a5a', 0.95), LX + 0.75, 0.55, 1.7);   // (the one still made)
  k.add(rbox(0.4, 0.12, 0.3, 0.04), MAT.flat('#e8e2d4', 0.95), LX + 0.75, 0.66, 0.95);
  for (const lx of [-4.1, -3.45]) { k.add(rbox(0.6, 2.0, 0.5, 0.02), MAT.paint('#7a8a88', 0.6), lx, 1.0, 0.45); }
  B.col(-3.78, 0.45, 0.65, 0.26, 2.0, { noStand: true });
  k.add(pcyl(0.05, 0.045, 0.1, 10), MAT.flat('#c8c0b0', 0.5), LX + 0.55, 1.53, 4.7);

  // ---- 4. the store: crates, some emptied (lids off), a curved hull plate against them
  for (const [cx, cz, ry, lid] of [[6.2, 0.7, 0, 1], [7.3, 0.75, 0.1, 0], [8.3, 0.7, -0.05, 1], [7.0, 1.9, 0.3, 1]]) {
    k.add(rbox(0.9, 0.75, 0.9, 0.03), MAT.planks('honey'), cx, 0.38, cz, ry);
    if (!lid) k.add(rbox(0.95, 0.06, 0.95, 0.02), MAT.planks('honey'), cx, 0.78, cz, ry);
    B.col(cx, cz, 0.48, 0.48, 0.8, { rot: ry, noStand: true });
  }
  k.add(new THREE.CylinderGeometry(2.2, 2.2, 1.6, 16, 1, true, 0, 1.1), gold, 1.0, 0.8, 3.2);   // (its arc lies 2.2 m from this point: (1.0..3.0, 4.2..5.4))
  B.col(2.15, 5.03, 1.05, 0.3, 1.6, { rot: 0.55, noStand: true });
  k.add(rbox(1.4, 0.5, 0.6, 0.03), iron, 4.6, 0.25, 5.6);
  B.col(4.6, 5.6, 0.7, 0.3, 0.5, { noStand: true });

  // light: cool from the watch room, dim elsewhere (three)
  B.light('#a8d0e0', 4, 11, 3.4, 3.2, -3.0); B.light('#d8c8a8', 2.5, 9, -6.0, 3.0, 3.2); B.light('#c8d8e0', 2.5, 9, 4.5, 3.0, 3.4);
  return { esmerbase: B.finish() };
}
