// NO-AIR (the user, 10.11.2026: "in the whole game, don't do things in the air"). The people's work actions — a stop
// of a round with `tinker`, `potting`, `kneelWork`, `setDown`, `pickup`, `reach`, `touchWater`… (rig.js) — are poses:
// the hands go where the pose puts them, which is on the thing only where the thing happens to be that high and that
// far. Here a working hand is put ON what stands there: the top of the table, bench, crate, sill or rim in front of the
// worker (or the ground, for the actions that go down to it), or the face of the wall, post or door a reach goes to.
//
// What stands there is what is DRAWN there: once per stop the triangles of the rigid meshes within arm's reach are
// gathered (nobody's body), and the place of each palm is found on them by a few short rays from where the pose has
// the hands — down for a top, forward for a face — with as little more bend of the chest as reaches it. (Colliders
// were tried first: a collider is a box or a cylinder ROUND the thing — a door set back in its wall, a pump inside a
// wide round collider, a stall under its awning's box — and a palm on a collider's face was in the air beside the
// thing.) The arm is then solved for the palm each frame (engine/handik.js), on top of the action's own pose, so the
// action's small working movement goes on, along the surface. Nothing is done for a worker nobody sees (the rig's own
// far / out-of-view posing rate).
//
// And where nothing is in reach, the hands do not work at all: the action is stood down (Rig.standFor: the person
// stands there, as at a stop with nothing to do, until its round asks for something else). So a hand either works on
// a thing or does not work.
//
// It is a layer over the rig (Rig.contact, called at the end of Rig.update; what it turns is put back before the
// next update), set on every NPC (actors.js): the hero, the enemies and a story scene's own actors never have it.
import * as THREE from 'three';
import { solveHand, restoreJoints, PALM } from '../engine/handik.js';
import { hand613 } from './props613.js';
import { dress } from './stance2412.js';
import { REACH, outAt, gripAt } from '../engine/useact.js';   // (USEACT-2312)

// kind 'top': palms down on a top under the hands or just before them (lo..hi m over the feet, × the body's scale);
// face: else against the side of what stands there (a loom, a shelf, a machine: taller than a table); ground: the
// ground will do (the actions that go down to it). kind 'face': the palm against the side of what stands in front.
// hands: which; env: a one-off action's weight over its own time (the contact is its reach, not its way there and back)
const bell = (a, b, c, d) => (t) => (t < a ? 0 : t < b ? (t - a) / (b - a) : t < c ? 1 : t < d ? 1 - (t - c) / (d - c) : 0);
const ACTS = {
  tinker: { kind: 'top', hands: ['R', 'L'], lo: 0.4, hi: 1.35, face: true },
  potting: { kind: 'top', hands: ['R', 'L'], lo: 0.4, hi: 1.35 },
  search: { kind: 'top', hands: ['R', 'L'], lo: 0.3, hi: 1.4, face: true },
  kneelWork: { kind: 'top', hands: ['R', 'L'], lo: 0.04, hi: 0.75, ground: true, face: true },
  setDown: { kind: 'top', hands: ['R'], lo: 0.25, hi: 1.25, env: bell(0.15, 0.45, 0.72, 1.0) },
  pickup: { kind: 'top', hands: ['R'], lo: 0.04, hi: 0.6, ground: true, env: bell(0.1, 0.35, 0.57, 0.8) },
  touchWater: { kind: 'top', hands: ['R'], lo: 0.3, hi: 1.3, dip: 0.05 },
  reach: { kind: 'face', hands: ['R'] },
  tapTurn: { kind: 'face', hands: ['R'] },
  use: { kind: 'face', hands: ['R', 'L'] },
  reachHigh: { kind: 'face', hands: ['R'], env: bell(0.2, 0.5, 0.78, 1.2) },
};
export const WORK_ACTS = Object.keys(ACTS);
const DROP = 0.75, RISE = 0.45;   // m: a top this much lower / higher than the pose's hands is not what they work at
// GAR-613 (the user, 7.12: Garrick, a Quetch whose snout reaches 0.7 m past his head bone, "this is weird": bent over
// the lane's drinking fountain his snout went into its basin; kneeling at the square's bed his face was in the tulips).
// The chest's bend that brings the hands to the thing (LEANS: up to 0.85 rad) brings the head down with it, and a long
// snout, a beak, a Grobo's trunk or a hat's brim went into what the hands work at. Standing farther off does not help:
// the hands then need more bend, and the head comes down as far (the stops' stand-off is unchanged, and so is the
// hands' reach). The head is lifted instead, as a worker bent over a job looks up along it: once the hands' place is
// found, the least lift of the neck and the head (LIFTS) that takes every point of the head out of what is drawn there
// is kept with it and comes in with the bend (headGuard) — never more than holds the face a little above level (UP_MAX),
// and none at all for a graze within the skin (GRAZE) or where no such lift clears (it would pass the head through
// worse on its way up; a step closer was tried too and left it deeper still). A held can or bucket hangs from the hand,
// its body kept off the face (aim, hang).
// ?gar613=old: as before
export const GAR613 = typeof location === 'undefined' || !/[?&]gar613=old\b/.test(location.search);
const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _f = new THREE.Vector3(), _pR = new THREE.Vector3(), _pL = new THREE.Vector3(), _nR = new THREE.Vector3(), _nL = new THREE.Vector3();
const DOWN = new THREE.Vector3(0, -1, 0), _T = { palm: _v, fingers: _f, normal: _n };

// ── What is drawn round a stop: the triangles (world space) of the rigid meshes on screen within NEAR of the worker's
// hands, gathered once per stop (one walk over what is visible, one pass over the triangles of the meshes that come
// near); the rays that place the hands then cross a few hundred triangles each.
let NEAR = 1.3;
let TRI = new Float32Array(9 * 4096), NT = 0;
const _got = { a: null, key: '' };
export const probeStats = { n: 0, ms: 0, worstMs: 0, tris: 0, seen: 0, read: 0, readTris: 0 };
const _im = new THREE.Matrix4(), _wm = new THREE.Matrix4(), _inv = new THREE.Matrix4(), _A = new THREE.Vector3(), _c = new THREE.Vector3(), _sph = new THREE.Sphere();
const drawn = (o) => {
  if (!o.isMesh || o.isSkinnedMesh || !o.geometry?.attributes?.position) return false;
  if (o.userData.drawBatch || o.userData.shadowProxy) return false;   // (a batch drawn in its pieces' place: engine/drawbatch.js, shadowcull.js — the pieces themselves are read)
  const m = Array.isArray(o.material) ? o.material[0] : o.material;
  if (!m || m.visible === false) return false;
  if (m.transparent && m.depthWrite === false && (m.opacity ?? 1) < 0.9) return false;   // (a glow, a shadow blob, a light shaft)
  if (m.blending && m.blending !== 1) return false;
  return true;
};
const scaleOf = (e, k) => Math.max(Math.hypot(e[k], e[k + 1], e[k + 2]), Math.hypot(e[k + 4], e[k + 5], e[k + 6]), Math.hypot(e[k + 8], e[k + 9], e[k + 10]));
const CH = 96, _runs = new WeakMap();
// (WORKSPREAD-2412: a street's merged ground of 100,000 triangles took 5 ms, once. A look made ready beforehand reads so many
//  triangles a frame: BOXES, what is left of them in this frame, Infinity for everybody who needs the answer now; `short`: a
//  mesh here is not done yet)
let BOXES = Infinity, short = false;
// the boxes (the mesh's own space) of a geometry's runs of CH triangles; made again when its vertices change. null: not done yet
function runsOf(g, pos, ix, st, off, src, i0, i1) {
  const v = ((pos.isInterleavedBufferAttribute ? pos.data.version : pos.version) | 0) + (g.index ? g.index.version | 0 : 0);
  let C = _runs.get(g);
  const n = Math.ceil((i1 - i0) / (CH * 3));
  if (!(C && C.v === v && C.i0 === i0 && C.i1 === i1)) { C = { v, i0, i1, box: new Float32Array(n * 6), done: 0 }; _runs.set(g, C); }
  if (C.done === n) return C;
  const box = C.box, to = Math.min(n, C.done + Math.ceil(BOXES / CH)); BOXES -= (to - C.done) * CH;
  for (let c = C.done; c < to; c++) {
    let ax = Infinity, ay = Infinity, az = Infinity, bx = -Infinity, by = -Infinity, bz = -Infinity;
    for (let i = i0 + c * CH * 3, e = Math.min(i1, i + CH * 3); i < e; i++) {
      const k = (ix ? ix[i] : i) * st + off, x = src[k], y = src[k + 1], z = src[k + 2];
      if (x < ax) ax = x; if (x > bx) bx = x; if (y < ay) ay = y; if (y > by) by = y; if (z < az) az = z; if (z > bz) bz = z;
    }
    const q = c * 6; box[q] = ax; box[q + 1] = ay; box[q + 2] = az; box[q + 3] = bx; box[q + 4] = by; box[q + 5] = bz;
  }
  C.done = to; if (to < n) short = true;
  return to < n ? null : C;
}
// one mesh's triangles within NEAR of _c, under the world matrix M
function addMesh(o, M) {
  const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox();
  probeStats.read++;
  const e = M.elements;
  const smin = Math.max(1e-6, Math.min(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])));
  _inv.copy(M).invert(); _A.copy(_c).applyMatrix4(_inv);
  const r = NEAR / smin, bb = g.boundingBox;
  const x0 = _A.x - r, x1 = _A.x + r, y0 = _A.y - r, y1 = _A.y + r, z0 = _A.z - r, z1 = _A.z + r;
  if (bb.min.x > x1 || bb.max.x < x0 || bb.min.y > y1 || bb.max.y < y0 || bb.min.z > z1 || bb.max.z < z0) return;
  const pos = g.attributes.position, ix = g.index ? g.index.array : null;
  const il = pos.isInterleavedBufferAttribute, st = il ? pos.data.stride : 3, off = il ? pos.offset : 0, src = il ? pos.data.array : pos.array;
  const dr = g.drawRange || { start: 0, count: Infinity };
  const n = ix ? g.index.count : pos.count, i0 = Math.max(0, dr.start || 0), i1 = Math.min(n, i0 + (dr.count ?? Infinity));
  // (a big mesh — the ground, a street's merged houses — is read by runs of CH triangles, each with its own box, made once)
  const big = i1 - i0 > CH * 3 * 8, C = big ? runsOf(g, pos, ix, st, off, src, i0, i1) : null, B = C ? C.box : null;
  if (big && !C) return;   // (the rest of its boxes the next frame)
  for (let r0 = i0, c = 0; r0 < i1; r0 += CH * 3, c++) {
    const r1 = Math.min(i1, r0 + CH * 3);
    if (B) { const q = c * 6; if (B[q] > x1 || B[q + 3] < x0 || B[q + 1] > y1 || B[q + 4] < y0 || B[q + 2] > z1 || B[q + 5] < z0) continue; }
    probeStats.readTris += (r1 - r0) / 3;
  for (let i = r0; i + 2 < r1; i += 3) {
    const ia = (ix ? ix[i] : i) * st + off, ib = (ix ? ix[i + 1] : i + 1) * st + off, ic = (ix ? ix[i + 2] : i + 2) * st + off;
    const ax = src[ia], bx = src[ib], cx = src[ic];
    if ((ax > x1 && bx > x1 && cx > x1) || (ax < x0 && bx < x0 && cx < x0)) continue;
    const ay = src[ia + 1], by = src[ib + 1], cy = src[ic + 1];
    if ((ay > y1 && by > y1 && cy > y1) || (ay < y0 && by < y0 && cy < y0)) continue;
    const az = src[ia + 2], bz = src[ib + 2], cz = src[ic + 2];
    if ((az > z1 && bz > z1 && cz > z1) || (az < z0 && bz < z0 && cz < z0)) continue;
    if (NT * 9 + 9 > TRI.length) { if (NT >= 60000) return; const t = new Float32Array(TRI.length * 2); t.set(TRI); TRI = t; }
    const k = NT++ * 9;
    TRI[k] = e[0] * ax + e[4] * ay + e[8] * az + e[12]; TRI[k + 1] = e[1] * ax + e[5] * ay + e[9] * az + e[13]; TRI[k + 2] = e[2] * ax + e[6] * ay + e[10] * az + e[14];
    TRI[k + 3] = e[0] * bx + e[4] * by + e[8] * bz + e[12]; TRI[k + 4] = e[1] * bx + e[5] * by + e[9] * bz + e[13]; TRI[k + 5] = e[2] * bx + e[6] * by + e[10] * bz + e[14];
    TRI[k + 6] = e[0] * cx + e[4] * cy + e[8] * cz + e[12]; TRI[k + 7] = e[1] * cx + e[5] * cy + e[9] * cz + e[13]; TRI[k + 8] = e[2] * cx + e[6] * cy + e[10] * cz + e[14];
  }
  }
}
function walk(o) {
  if (!o.visible || o.userData.rig) return;   // (a body is not a thing a working hand rests on: rig.js marks its root)
  probeStats.seen++;
  if (drawn(o)) {
    const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
    const bs = g.boundingSphere;
    if (o.isInstancedMesh) {
      // (an instance far off is passed by its own place: no matrix turned over for it)
      const ia = o.instanceMatrix.array, reach = (bs.radius + bs.center.length()) * scaleOf(o.matrixWorld.elements, 0);
      for (let i = 0; i < o.count; i++) {
        const k = i * 16;
        _A.set(ia[k + 12], ia[k + 13], ia[k + 14]).applyMatrix4(o.matrixWorld);
        if (_A.distanceTo(_c) > reach * scaleOf(ia, k) + NEAR) continue;
        o.getMatrixAt(i, _im); _wm.multiplyMatrices(o.matrixWorld, _im); addMesh(o, _wm);
      }
    } else {
      _sph.copy(bs).applyMatrix4(o.matrixWorld);
      if (_sph.center.distanceTo(_c) <= _sph.radius + NEAR) addMesh(o, o.matrixWorld);
    }
  }
  const ch = o.children; for (let i = 0; i < ch.length; i++) walk(ch[i]);
}
function gather(g, a, key, x, y, z) {
  if (_got.a === a && _got.key === key) return;
  _got.a = a; _got.key = key; NT = 0;
  const t0 = performance.now();
  _c.set(x, y, z); walk(g.scene);
  const ms = performance.now() - t0; probeStats.n++; probeStats.ms += ms; probeStats.tris += NT; if (ms > probeStats.worstMs) probeStats.worstMs = ms;
}
// the first crossing of the way a→b with what was gathered, as a fraction of the way (2: none). Möller–Trumbore, either
// side of a triangle
function ray(ox, oy, oz, bx, by, bz) {
  const dx = bx - ox, dy = by - oy, dz = bz - oz;
  const x0 = Math.min(ox, bx) - 1e-4, x1 = Math.max(ox, bx) + 1e-4, y0 = Math.min(oy, by) - 1e-4, y1 = Math.max(oy, by) + 1e-4, z0 = Math.min(oz, bz) - 1e-4, z1 = Math.max(oz, bz) + 1e-4;
  let best = 2;
  for (let k = 0, K = NT * 9; k < K; k += 9) {
    const ax = TRI[k], qx = TRI[k + 3], cx = TRI[k + 6];
    if ((ax > x1 && qx > x1 && cx > x1) || (ax < x0 && qx < x0 && cx < x0)) continue;
    const ay = TRI[k + 1], qy = TRI[k + 4], cy = TRI[k + 7];
    if ((ay > y1 && qy > y1 && cy > y1) || (ay < y0 && qy < y0 && cy < y0)) continue;
    const az = TRI[k + 2], qz = TRI[k + 5], cz = TRI[k + 8];
    if ((az > z1 && qz > z1 && cz > z1) || (az < z0 && qz < z0 && cz < z0)) continue;
    const e1x = qx - ax, e1y = qy - ay, e1z = qz - az, e2x = cx - ax, e2y = cy - ay, e2z = cz - az;
    const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x;
    const det = e1x * px + e1y * py + e1z * pz; if (det > -1e-12 && det < 1e-12) continue;
    const id = 1 / det, tx = ox - ax, ty = oy - ay, tz = oz - az;
    const u = (tx * px + ty * py + tz * pz) * id; if (u < -1e-5 || u > 1.00001) continue;
    const rx = ty * e1z - tz * e1y, ry = tz * e1x - tx * e1z, rz = tx * e1y - ty * e1x;
    const v = (dx * rx + dy * ry + dz * rz) * id; if (v < -1e-5 || u + v > 1.00001) continue;
    const t = (e2x * rx + e2y * ry + e2z * rz) * id;
    if (t >= 0 && t < best) best = t;
  }
  return best;
}

// (tests/no-air.mjs, for a stop where the person stands: what is drawn before it — how far ahead the first face is at
// three heights, and the first top of a table's or a crate's height on the line)
export function lookAhead(g, x, y, z, a, sc = 1) {
  const fx = Math.sin(a), fz = Math.cos(a), was = NEAR; NEAR = 2.4; _got.a = null;
  gather(g, null, '?', x + fx * 0.9, y + 0.9 * sc, z + fz * 0.9); NEAR = was; _got.a = null; _got.key = '';
  const out = { face: [], top: null };
  for (const h of [0.5, 0.85, 1.2]) { const t = ray(x + fx * 0.1, y + h * sc, z + fz * 0.1, x + fx * 2.1, y + h * sc, z + fz * 2.1); out.face.push(t > 1 ? null : +(0.1 + 2 * t).toFixed(2)); }
  for (let d = 0.2; d <= 2.01 && !out.top; d += 0.05) { const t = ray(x + fx * d, y + 1.5 * sc, z + fz * d, x + fx * d, y + 0.25 * sc, z + fz * d); if (t <= 1) out.top = [+d.toFixed(2), +((1.5 - 1.25 * t) * sc).toFixed(2)]; }
  return out;
}

// the top under (x, z) that the action can work at, from where the pose has the palm (natY): its height, or null
function topAt(spec, x, z, natY, feetY, sc) {
  const y0 = natY + RISE, y1 = natY - DROP, t = ray(x, y0, z, x, y1, z);
  if (t > 1) return null;
  const y = y0 + (y1 - y0) * t, h = y - feetY;
  if (h > spec.hi * sc || (h < spec.lo * sc && !spec.ground)) return null;
  return y;
}
const palms = (j) => { j.armR.hand.localToWorld(_pR.copy(PALM)); j.armL.hand.localToWorld(_pL.set(-PALM.x, PALM.y, PALM.z)); };
// one palm's place for this frame, from where the pose has it now (the action's own movement goes on, along the surface)
// (GAR-613: hang, for the right hand at a face holding a thing that hangs — a can, a bucket: { hd: its half-depth, h: its
//  height } — the hand holds it by its handle, palm down, as far back from the face as keeps the thing's body off it
//  (h.prof: the face's distance under the palm), not pressed flat to the face with the thing upside down above it)
function aim(P, h, nat, fx, fz, dip, hang = null) {
  if (P.kind === 'top') { _v.set(nat.x + h.dx, h.y + 0.004 - dip, nat.z + h.dz); _f.set(fx, -0.18, fz); _n.copy(DOWN); return; }
  const x = nat.x + h.dx, z = nat.z + h.dz;
  let k = (h.px - x) * fx + (h.pz - z) * fz - 0.004;
  if (hang && h.prof) {
    let back = hang.hd + 0.012;
    for (let i = 0; i < PROF.length; i++) if (PROF[i] <= hang.h + 0.02) back = Math.max(back, hang.hd + 0.012 - h.prof[i]);
    k -= Math.min(0.3, back);
    _v.set(x + fx * k, nat.y + h.dy + 0.02, z + fz * k); _n.copy(DOWN); _f.set(fx, -0.1, fz);
    return;
  }
  _v.set(x + fx * k, nat.y + h.dy, z + fz * k); _n.set(fx, 0, fz); _f.set(fx * 0.2, 1, fz * 0.2);
}
// (GAR-613: the depths under a face's palm where a held thing's body would hang, m below the palm)
const PROF = [0.03, 0.1, 0.17, 0.24, 0.31, 0.38, 0.45];
// how far before (+) or into (-) the palm's place the first face lies at each depth of PROF, along the facing (9: none)
function profile(h, nat, px, pz, fx, fz) {
  const x = nat.x + h.dx, z = nat.z + h.dz, k = (h.px - x) * fx + (h.pz - z) * fz;
  const ax = x + fx * k, az = z + fz * k, y = nat.y + h.dy;
  const b = Math.max(0.15, (ax - px) * fx + (az - pz) * fz - 0.1);
  return PROF.map((d) => { const t = ray(ax - fx * b, y - d, az - fz * b, ax + fx * 0.3, y - d, az + fz * 0.3); return t > 1 ? 9 : +(-b + (b + 0.3) * t).toFixed(3); });
}

// ── GAR-613: the head's outermost points — 14 ways round (its tip, its crown, its chin, a brim) for each bone of it (the
// head, a Grobo's trunk), in the bone's own space: from the skinned body's vertices weighted to it. Found once a person
// (a body of rigid parts: none, it is not lifted)
const HEADB = /^(head|trunk\d)$/;
// WORKSPREAD-2412 (row 498; `?workspread=old`: as before): the first look at a stop cost up to 37 ms in one frame. Most of it
// was work done over and over: every vertex of the body asked for its weights twice for each bone of the head, a bone's matrix
// made again for each vertex, the whole body's matrices turned over thirty times for each hand tried. The same points, the
// same places, without that
export const WORKSPREAD = typeof location === 'undefined' || !/[?&]workspread=old\b/.test(location.search);
const _headV = new WeakMap();   // a body's shape → for each bone of the head, the vertices that are its own
function headVerts(geo, bones) {
  let L = _headV.get(geo);
  if (L) return L;
  const si = geo.attributes.skinIndex.array, sw = geo.attributes.skinWeight.array, n = geo.attributes.position.count, at = bones.map((b) => (HEADB.test(b.name) ? [] : null));
  // (nearly all of a vertex's weight on one bone: that bone is among its four; one listed twice adds up, as before)
  for (let i = 0, k = 0; i < n; i++, k += 4) for (let q = 0; q < 4; q++) {
    const b = si[k + q], own = at[b]; if (!own || (q && own[own.length - 1] === i)) continue;
    let w = 0; for (let r = 0; r < 4; r++) if (si[k + r] === b) w += sw[k + r];
    if (w >= 0.9) own.push(i);
  }
  L = at.map((a) => (a && a.length ? Uint32Array.from(a) : null)); _headV.set(geo, L);
  return L;
}
const plain = (a, n) => !!a && !a.isInterleavedBufferAttribute && !a.normalized && a.itemSize === n;
let _x = 0, _y = 0, _z = 0;
const mul = (e, x, y, z) => { const n = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]); _x = (e[0] * x + e[4] * y + e[8] * z + e[12]) * n; _y = (e[1] * x + e[5] * y + e[9] * z + e[13]) * n; _z = (e[2] * x + e[6] * y + e[10] * z + e[14]) * n; };
// (three.js's own steps in their own order, to the last bit: on a head alike on both sides two vertices lie equally far out,
//  and the rounding says which of them is the point)
function headPtsQuick(rig, m) {
  m.updateMatrixWorld(true);
  const out = [], B = m.skeleton.bones, geo = m.geometry, pos = geo.attributes.position.array, si = geo.attributes.skinIndex.array, sw = geo.attributes.skinWeight.array, V = headVerts(geo, B), D = DIRS.flat(), ND = DIRS.length;
  const M = [], bone = (b) => (M[b] = new THREE.Matrix4().multiplyMatrices(B[b].matrixWorld, m.skeleton.boneInverses[b]).elements), bind = m.bindMatrix.elements, bindInv = m.bindMatrixInverse.elements, mw = m.matrixWorld.elements;
  for (let bi = 0; bi < B.length; bi++) {
    const own = V[bi]; if (!own) continue;
    const n = own.length, s = new Array(ND).fill(-Infinity), pick = new Array(ND).fill(-1), at = new Float64Array(n * 3), hm = _hm.copy(B[bi].matrixWorld).invert().elements;
    for (let k = 0; k < n; k++) {
      const i = own[k]; mul(bind, pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
      const bx = _x, by = _y, bz = _z; let x = 0, y = 0, z = 0;
      for (let q = i * 4, e = q + 4; q < e; q++) { const w = sw[q]; if (w === 0) continue; mul(M[si[q]] || bone(si[q]), bx, by, bz); x += _x * w; y += _y * w; z += _z * w; }
      mul(bindInv, x, y, z); mul(mw, _x, _y, _z); mul(hm, _x, _y, _z);
      at[k * 3] = _x; at[k * 3 + 1] = _y; at[k * 3 + 2] = _z;
      for (let d = 0; d < ND; d++) { const v = _x * D[d * 3] + _y * D[d * 3 + 1] + _z * D[d * 3 + 2]; if (v > s[d]) { s[d] = v; pick[d] = k; } }
    }
    const pt = (k) => new THREE.Vector3(at[k * 3], at[k * 3 + 1], at[k * 3 + 2]);
    let far = 0;
    for (const k of pick) if (k >= 0) { const p = pt(k); far = Math.max(far, p.length()); if (!out.some((o) => o.b === B[bi] && o.p.distanceToSquared(p) < 1e-6)) out.push({ b: B[bi], p }); }
    const sel = []; for (let k = 0; k < n * 3; k += 3) if (Math.sqrt(at[k] * at[k] + at[k + 1] * at[k + 1] + at[k + 2] * at[k + 2]) > far * 0.5) sel.push(k / 3);
    const st = Math.max(1, sel.length / SPREAD);
    for (let k = 0; k < sel.length; k += st) out.push({ b: B[bi], p: pt(sel[Math.floor(k)]) });
  }
  return out;
}
const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
for (const a of [1, -1]) for (const b of [1, -1]) for (const c of [1, -1]) DIRS.push([a / Math.sqrt(3), b / Math.sqrt(3), c / Math.sqrt(3)]);
const _hv = new THREE.Vector3(), _ho = new THREE.Vector3(), _hm = new THREE.Matrix4(), SPREAD = 40;
function headPts(rig) {
  if (rig._hp613 !== undefined) return rig._hp613;
  const m = rig.mesh, out = [], A = m?.geometry?.attributes;
  if (WORKSPREAD && m?.isSkinnedMesh && m.skeleton && plain(A?.skinIndex, 4) && plain(A.skinWeight, 4) && plain(A.position, 3)) out.push(...headPtsQuick(rig, m));
  else if (m?.isSkinnedMesh && m.skeleton && m.geometry?.attributes?.skinIndex) {
    m.updateMatrixWorld(true); m.skeleton.update();
    const B = m.skeleton.bones, P = m.geometry.attributes.position, SI = m.geometry.attributes.skinIndex, SW = m.geometry.attributes.skinWeight;
    for (let bi = 0; bi < B.length; bi++) {
      if (!HEADB.test(B[bi].name)) continue;
      const best = DIRS.map(() => ({ s: -Infinity, p: null }));
      _hm.copy(B[bi].matrixWorld).invert();
      for (let i = 0; i < P.count; i++) {
        let w = 0; for (let k = 0; k < 4; k++) if (SI.getComponent(i, k) === bi) w += SW.getComponent(i, k);
        if (w < 0.9) continue;
        _hv.fromBufferAttribute(P, i); m.applyBoneTransform(i, _hv); _hv.applyMatrix4(m.matrixWorld).applyMatrix4(_hm);
        for (let d = 0; d < DIRS.length; d++) { const D = DIRS[d], s = _hv.x * D[0] + _hv.y * D[1] + _hv.z * D[2]; if (s > best[d].s) { best[d].s = s; best[d].p = (best[d].p || new THREE.Vector3()).copy(_hv); } }
      }
      for (const q of best) if (q.p && !out.some((o) => o.b === B[bi] && o.p.distanceToSquared(q.p) < 1e-6)) out.push({ b: B[bi], p: q.p });
      // (and its outer part all along — a snout's sides and its underside, not only its tip: SPREAD points of it, the
      //  vertices further from the bone than half its reach, taken evenly)
      let far = 0; for (const q of best) if (q.p) far = Math.max(far, q.p.length());
      const sel = [];
      for (let i = 0; i < P.count; i++) {
        let w = 0; for (let k = 0; k < 4; k++) if (SI.getComponent(i, k) === bi) w += SW.getComponent(i, k);
        if (w < 0.9) continue;
        _hv.fromBufferAttribute(P, i); m.applyBoneTransform(i, _hv); _hv.applyMatrix4(m.matrixWorld).applyMatrix4(_hm);
        if (_hv.length() > far * 0.5) sel.push(_hv.clone());
      }
      const st = Math.max(1, sel.length / SPREAD);
      for (let k = 0; k < sel.length; k += st) out.push({ b: B[bi], p: sel[Math.floor(k)] });
    }
  }
  rig._hp613 = out.length ? out : null;
  return rig._hp613;
}
// STUTTER-2212 (docs/lba-maturity/STUTTER-2212.md; `?stutter2212=old` or `=old-hands`: as before): the search for the
// head's lift took 20-30 ms in one frame, in play: up to ten lifts, two rays for each of some sixty points of the head,
// each against every triangle gathered round the hands. The same answer with less work: a lift is given up at the first
// point past `enough` (liftFor1 asks only whether it clears), and the rays cross only the triangles that lie in the box
// round all of a lift's rays (ray() passes over the others anyway, one test at a time)
const LIFTNEAR = typeof location === 'undefined' || !/[?&]stutter2212=(old(&|$)|[\w,-]*old-hands)/.test(location.search);
let _sub = new Float32Array(9 * 512);
// of the gathered triangles those that reach into a box, in their order, into _sub: how many
function pick(x0, x1, y0, y1, z0, z1) {
  const all = TRI; let c = 0;
  for (let k = 0, K = NT * 9; k < K; k += 9) {
    if ((all[k] > x1 && all[k + 3] > x1 && all[k + 6] > x1) || (all[k] < x0 && all[k + 3] < x0 && all[k + 6] < x0)) continue;
    if ((all[k + 1] > y1 && all[k + 4] > y1 && all[k + 7] > y1) || (all[k + 1] < y0 && all[k + 4] < y0 && all[k + 7] < y0)) continue;
    if ((all[k + 2] > z1 && all[k + 5] > z1 && all[k + 8] > z1) || (all[k + 2] < z0 && all[k + 5] < z0 && all[k + 8] < z0)) continue;
    if (c * 9 + 9 > _sub.length) { const t = new Float32Array(_sub.length * 2); t.set(_sub); _sub = t; }
    for (let q = 0; q < 9; q++) _sub[c * 9 + q] = all[k + q];
    c++;
  }
  return c;
}
// the gathered triangles within the box round the rays of these points: put in TRI's place while `f` runs
function inBox(rig, pts, f) {
  _ho.setFromMatrixPosition(rig.j.head.matrixWorld);
  const r = rig.root.position, y = rig.root.rotation.y, fx = Math.sin(y), fz = Math.cos(y);
  let x0 = _ho.x, x1 = x0, y0 = _ho.y, y1 = y0, z0 = _ho.z, z1 = z0;
  for (let i = 0; i < pts.length; i++) {
    _hv.copy(pts[i].p).applyMatrix4(pts[i].b.matrixWorld);
    const b = Math.max(0, (_hv.x - r.x) * fx + (_hv.z - r.z) * fz), bx = _hv.x - fx * b, bz = _hv.z - fz * b;   // (level back to the body's line)
    x0 = Math.min(x0, _hv.x, bx); x1 = Math.max(x1, _hv.x, bx); y0 = Math.min(y0, _hv.y); y1 = Math.max(y1, _hv.y); z0 = Math.min(z0, _hv.z, bz); z1 = Math.max(z1, _hv.z, bz);
  }
  const m = 0.06, all = TRI, n = NT, c = pick(x0 - m, x1 + m, y0 - m, y1 + m, z0 - m, z1 + m);   // (0.05: how far past a point its rays go)
  TRI = _sub; NT = c;
  try { return f(); } finally { TRI = all; NT = n; }
}
// the deepest a point of the head lies past what is gathered here: on its way out from the head bone (5 cm more: the
// pose's own small movement, the skin round the point), and level from it back to the body's own line (a snout down
// in a well's shaft or among a bed's flowers crosses nothing on its way out, but is behind the rim, the flower heads)
function headPast(rig, pts, enough = Infinity) {
  _ho.setFromMatrixPosition(rig.j.head.matrixWorld);
  const r = rig.root.position, y = rig.root.rotation.y, fx = Math.sin(y), fz = Math.cos(y);
  let worst = 0;
  for (let i = 0; i < pts.length; i++) {
    const q = pts[i]; _hv.copy(q.p).applyMatrix4(q.b.matrixWorld);
    const L = _ho.distanceTo(_hv); if (L < 1e-3) continue;
    const k = (L + 0.05) / L, t = ray(_ho.x, _ho.y, _ho.z, _ho.x + (_hv.x - _ho.x) * k, _ho.y + (_hv.y - _ho.y) * k, _ho.z + (_hv.z - _ho.z) * k);
    if (t <= 1) worst = Math.max(worst, (L + 0.05) * (1 - t));
    const f = (_hv.x - r.x) * fx + (_hv.z - r.z) * fz;
    if (f > 0.05) { const b = ray(_hv.x + fx * 0.05, _hv.y, _hv.z + fz * 0.05, _hv.x - fx * f, _hv.y, _hv.z - fz * f); if (b <= 1) worst = Math.max(worst, (f + 0.05) * b); }
    if (worst > enough) return worst;   // (deep enough to know)
  }
  return worst;
}
const LIFTS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1.05, 1.2, 1.35];   // rad: the neck and the head turned up together (NECK of it the neck's; the last: a head held level over a job bent right down to)
const NECK = 0.4, LIFT_MORE = 0.12, UP_MAX = 0.25, GRAZE = 0.06;
export const liftStats = { n: 0, lifted: 0, unclear: 0, ms: 0, worstMs: 0 };   // (ms: liftFor's own time, headPts' first gathering included)
// the least lift that keeps the head out of what is drawn, with the chest bent `lean` more (the plan's). Never more than
// brings the face UP_MAX above level (the pose's own bend of the chest, the neck and the head, and the lean: a head held
// level over the job, not thrown back to stare at the sky); none of those clears: none at all (a lift that does not clear
// can leave the head deeper on its way up than it was)
function liftFor(rig, lean) {
  const t0ms = performance.now(), r = liftFor1(rig, lean), ms = performance.now() - t0ms;
  liftStats.ms += ms; if (ms > liftStats.worstMs) liftStats.worstMs = ms;
  return r;
}
function liftFor1(rig, lean) {
  const j = rig.j, pts = headPts(rig);
  if (!pts || !j.neck || !j.head || !j.torso) return 0;
  const t0 = j.torso.rotation.x, n0 = j.neck.rotation.x, h0 = j.head.rotation.x;
  const cap = Math.max(0, t0 + lean + n0 + h0 + UP_MAX);
  j.torso.rotation.x = t0 + lean;
  let best = -1;
  for (const u of LIFTS) {
    if (u > cap + 1e-6) break;
    j.neck.rotation.x = n0 - u * NECK; j.head.rotation.x = h0 - u * (1 - NECK); j.torso.updateMatrixWorld(true);
    const d = LIFTNEAR ? inBox(rig, pts, () => headPast(rig, pts, u ? 0.005 : GRAZE)) : headPast(rig, pts);
    if (d <= 0.005 || (!u && d <= GRAZE)) { best = u; break; }   // (a graze within the skin's 5 cm: a face is not turned for it)
  }
  j.torso.rotation.x = t0; j.neck.rotation.x = n0; j.head.rotation.x = h0; j.torso.updateMatrixWorld(true);
  liftStats.n++; if (best > 0) liftStats.lifted++; if (best < 0) liftStats.unclear++;
  // (a lift that just clears is a hair's breadth from not clearing: the head's own small movement would put it back
  //  in; a little more, within the cap)
  return best > 0 ? Math.min(LIFTS[LIFTS.length - 1], cap, best + LIFT_MORE) : 0;
}
const LEANS = [0, 0.2, 0.4, 0.64, 0.85];        // rad more bend of the chest: the least that reaches (the last: bent right over a low crate)
const FWD = [0, 0.1, -0.1, 0.2, -0.2, 0.3, 0.4];   // m along the facing from where the pose has the palms
const UP = [0, 0.12, -0.12, 0.24, -0.24];       // m up and down a face
const _tmp = [], _try = [];
// the box round all the rays plan() may send for one bend of the chest (_nR, _nL: where it has the palms)
function reachBox(kind, spec, two, mx, mz, px, pz, fx, fz, sc) {
  const b = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity], m = 0.01;
  const add = (x, y, z) => { b[0] = Math.min(b[0], x - m); b[1] = Math.max(b[1], x + m); b[2] = Math.min(b[2], y - m); b[3] = Math.max(b[3], y + m); b[4] = Math.min(b[4], z - m); b[5] = Math.max(b[5], z + m); };
  for (const side of spec.hands) { const nat = side === 'R' ? _nR : _nL; for (const [x, z] of [[nat.x, nat.z], [mx, mz]]) {
    if (kind === 'top') for (const e of [Math.min(...FWD), Math.max(...FWD)]) { add(x + fx * e, nat.y + RISE, z + fz * e); add(x + fx * e, nat.y - DROP, z + fz * e); }
    else for (const e of [Math.min(...UP), Math.max(...UP)]) { const k = Math.max(0.2, (x - px) * fx + (z - pz) * fz - 0.14 * sc); add(x - fx * k, nat.y + e, z - fz * k); add(x + fx * 0.55, nat.y + e, z + fz * 0.55); }
  } }
  return b;
}
// The hands' places on what is drawn here, tried once on the pose as it is now: { kind, lean, R: {…}, L: {…} } or null
// (S.why says what was missing)
function plan(rig, spec, S, feetY, sc, fx, fz) {
  const j = rig.j, px = rig.root.position.x, pz = rig.root.position.z, two = spec.hands.length > 1;
  const kinds = spec.kind === 'top' ? (spec.face ? ['top', 'face'] : ['top']) : ['face'];
  S.why = 'nothing at the hands';
  let got = null;
  // (one hand, nothing found where the pose has it, a hand's width to the side of the body's middle: then on the body's
  //  own line — a thin thing stood straight before it, a pole, a stake's head, an instrument on its tripod)
  for (let pass = 0; pass < (two ? 1 : 2) && !got; pass++) { const MID = two ? [0, 0.5] : pass ? [1] : [0];
  for (let ki = 0; ki < kinds.length && !got; ki++) for (let li = 0; li < (spec.upright ? 1 : LEANS.length) && !got; li++) {
    const kind = kinds[ki], lean = LEANS[li];
    _tmp.length = 0;
    if (lean) { _tmp.push([j.torso, j.torso.rotation.x, j.torso.rotation.y, j.torso.rotation.z]); j.torso.rotation.x += lean; j.torso.updateMatrixWorld(true); }
    palms(j); _nR.copy(_pR); _nL.copy(_pL);
    const along = (_nR.x - px) * fx + (_nR.z - pz) * fz;
    const mx = two ? (_nR.x + _nL.x) / 2 : px + fx * along, mz = two ? (_nR.z + _nL.z) / 2 : pz + fz * along;
    const A = kind === 'top' ? FWD : UP, P = { kind, lean, R: null, L: null };
    // (WORKSPREAD-2412: up to seventy rays for each bend, all in one small box before him: only the triangles in it are asked)
    const all = TRI, n = NT; if (WORKSPREAD) { NT = pick(...reachBox(kind, spec, two, mx, mz, px, pz, fx, fz, sc)); TRI = _sub; }
    for (let ai = 0; ai < A.length && !got; ai++) for (let mi = 0; mi < MID.length && !got; mi++) {
      const e = A[ai], m = MID[mi];
      let ok = true;
      for (const side of spec.hands) {
        const nat = side === 'R' ? _nR : _nL;
        if (kind === 'top') {
          const x = nat.x + fx * e + (mx - nat.x) * m, z = nat.z + fz * e + (mz - nat.z) * m, y = topAt(spec, x, z, nat.y, feetY, sc);
          if (y == null) { ok = false; break; }
          P[side] = { dx: x - nat.x, dz: z - nat.z, y };
        } else {
          const x = nat.x + (mx - nat.x) * m, z = nat.z + (mz - nat.z) * m, y = nat.y + e;
          // (from just before the body: a face nearer than the pose's hand is met too, the arm folds back to it)
          const b = Math.max(0.2, (x - px) * fx + (z - pz) * fz - 0.14 * sc), t = ray(x - fx * b, y, z - fz * b, x + fx * 0.55, y, z + fz * 0.55);
          if (t > 1) { ok = false; break; }
          const d = -b + (b + 0.55) * t;
          P[side] = { dx: x - nat.x, dy: e, dz: z - nat.z, px: x + fx * d, pz: z + fz * d };
        }
      }
      if (!ok) continue;
      S.why = 'out of reach';
      let worst = 0; _try.length = 0;
      for (const side of spec.hands) { aim(P, P[side], side === 'R' ? _nR : _nL, fx, fz, spec.dip || 0); worst = Math.max(worst, solveHand(j['arm' + side], side, _T, 1, _try, PALM, 6, WORKSPREAD && 'ask')); if (WORKSPREAD && worst >= 0.02) break; }   // (one hand short of it: the other need not be asked)
      restoreJoints(_try);
      if (worst < 0.02) { got = { kind, lean, R: P.R, L: P.L }; TRI = all; NT = n; if (GAR613 && kind === 'face' && P.R) P.R.prof = profile(P.R, _nR, px, pz, fx, fz); }
    }
    TRI = all; NT = n; restoreJoints(_tmp); j.torso.updateMatrixWorld(true);
  }
  }
  palms(j);
  return got;
}
// a one-off move, before it sets off: is anything drawn where it will reach?
function ahead(spec, p, sc, fx, fz) {
  if (spec.kind === 'top') {
    if (spec.ground) return true;
    for (let d = 0.3; d <= 0.61; d += 0.1) { const x = p.x + fx * d * sc, z = p.z + fz * d * sc; if (ray(x, p.y + (spec.hi + 0.25) * sc, z, x, p.y + spec.lo * sc, z) <= 1) return true; }
    return false;
  }
  for (let h = 1.2; h <= 1.81; h += 0.3) if (ray(p.x + fx * 0.15, p.y + h * sc, p.z + fz * 0.15, p.x + fx * 0.8 * sc, p.y + h * sc, p.z + fz * 0.8 * sc) <= 1) return true;
  return false;
}
// what the story has changed since a stop was last looked at (a thing put there, or taken away)
const sig = (g) => { const f = g.flags || {}; let n = 0; for (const k in f) if (f[k]) n++; return (f.chapter | 0) * 4096 + n; };
export const storySig = sig;

function touch(g, a, rig, dt) {
  const spec = ACTS[rig.anim], S = a._wh || (a._wh = { key: '', P: null, w: 0, pre: '', why: '', sig: -1, plans: new Map() });
  if (!spec || rig.handsFree || !rig.root.visible || (rig.lodN | 0) > 1) { S.w = 0; if (!spec) { S.key = ''; S.pre = ''; S.ready = ''; S.P = null; } return; }
  const root = rig.root, p = root.position, yaw = root.rotation.y, sc = root.scale.y || 1, j = rig.j;
  if (!j.armR?.hand || !j.armL?.hand || !j.torso) return;
  const fx = Math.sin(yaw), fz = Math.cos(yaw);
  // the thing: found again when the worker has moved or turned, or the action changed (not on the hands' own small
  // motion). What was found at a stop (or not found) is kept for the worker's next time there, until the story moves on
  const key = rig.anim + '|' + Math.round(p.x * 10) + '|' + Math.round(p.z * 10) + '|' + Math.round(yaw * 8);
  const live = spec.env ? spec.env(rig.actionT) : 1;
  const known = () => { const s = sig(g); if (s !== S.sig) { S.sig = s; S.plans.clear(); S.ready = ''; } return S.plans.get(key); };
  const look = () => gather(g, a, key, p.x + fx * 0.45 * sc, p.y + 0.9 * sc, p.z + fz * 0.45 * sc);
  let fresh = false;
  // (WORKSPREAD-2412: what the look needs and does not hang on the pose is got ready while the hands are still on their way,
  //  each in a frame of its own: the head's points, once a person; what is drawn there, once a stop (the first time at a big
  //  mesh, over some frames). What was got ready behind a loading screen is not kept for play: the street was not drawn yet)
  const mark = key + '|' + g.state;
  const ready = () => {
    if (!WORKSPREAD || known() !== undefined || S.ready === mark) return;
    if (GAR613 && rig._hp613 === undefined) { headPts(rig); return; }
    if (spec.env || rig.actionT < 0.15) return;
    if (S.at !== key) { S.at = key; return; }   // (still on the way to where he stands)
    // (a mesh whose shape changes all the time never gets done: after ten frames all of it, as before)
    short = false; S.tries = (S.tries | 0) + 1; BOXES = S.tries > 10 ? Infinity : 20000; look(); BOXES = Infinity;
    if (short) _got.a = null; else { S.ready = mark; S.tries = 0; }
  };
  if (!spec.env && rig.actionT < 0.5) { S.w = 0; S.key = ''; ready(); return; }   // (the pose first: its hands are still on their way)
  if (spec.env) {
    // (a one-off move: before it sets off, is there anything where it will reach?)
    if (rig.actionT < 0.12 && S.pre !== key) {
      S.pre = key;
      const k = known();
      if (k === null) { rig.standFor = rig.anim; S.P = null; S.w = 0; return; }
      if (k === undefined) { root.updateMatrixWorld(true); look(); if (!ahead(spec, p, sc, fx, fz)) { S.plans.set(key, null); S.why = 'nothing ahead'; rig.standFor = rig.anim; S.P = null; S.w = 0; return; } }
    }
    if (live <= 0) { S.P = null; S.key = ''; S.w = 0; return; }
    if (!S.P && S.key !== key) { if (live < 0.6) { ready(); return; } fresh = true; }
  } else if (S.key !== key) {
    // (come into view in the middle of the work: the same steps; somebody else's look in between: gathered again, once)
    const lost = _got.a !== a && !S.again;
    if (WORKSPREAD && known() === undefined && (S.ready !== mark || lost)) { if (S.ready === mark) { S.again = true; S.ready = ''; } S.w = 0; S.P = null; ready(); return; }
    fresh = true;
  }
  root.updateMatrixWorld(true);
  if (fresh) {
    S.key = key; S.w = 0; S.again = false;
    let P = known();
    if (P === undefined) {
      look(); P = plan(rig, spec, S, p.y, sc, fx, fz);
      if (P && GAR613) P.lift = liftFor(rig, P.lean);   // (GAR-613: the head kept out of the thing)
      S.plans.set(key, P);
    }
    S.P = P;
    // nothing there, or out of reach: the hands do not work on the air — the person stands
    if (!P) { rig.standFor = rig.anim; S.key = ''; }
  }
  const P = S.P;
  if (!P) { S.w = 0; return; }
  S.w = Math.min(1, S.w + dt * 4);
  const w = S.w * (spec.env ? Math.min(1, live * 1.4) : 1);
  if (w <= 0.001) return;
  const store = rig._ov || (rig._ov = []);
  if (P.lean) { store.push([j.torso, j.torso.rotation.x, j.torso.rotation.y, j.torso.rotation.z]); j.torso.rotation.x += P.lean * w; j.torso.updateMatrixWorld(true); }
  palms(j);
  const H = GAR613 && a._h613, hang = H?.name && H.mesh?.visible && H.hang ? H.hang : null;   // (GAR-613: a can or a bucket in the right hand)
  for (const side of spec.hands) { aim(P, P[side], side === 'R' ? _pR : _pL, fx, fz, spec.dip || 0, side === 'R' ? hang : null); solveHand(j['arm' + side], side, _T, w, store, PALM, 6, WORKSPREAD); }
}

// Where to stand to work at what a stop faces: the stop moved along its own facing until what stands there is an arm's
// length off (the rounds' stops were set a walking body's berth from their things, 0.8 to 1 m: the hands worked in the
// air in front of them). null: nothing of the action's kind stands on that line within reach of a step or two, or the
// place is taken; the stop stays. (walkers.js Resident.setRound, roomlife.js the cast's and the household's rounds)
const STAND = 0.5;       // m: the body's middle from the thing's near edge (a walker's own radius is 0.45)
export function workSpot(g, x, z, a, anim, { y = null, max = 0.9, r = 0.43, ok = null, way = false, stand = STAND, belly = 0, low = false } = {}) {
  const spec = ACTS[anim]; if (!spec || !(a === a)) return null;
  const P = g.physics, fx = Math.sin(a), fz = Math.cos(a), feetY = y ?? P.groundAt(x, z), far = stand + max + 0.05;
  // the first solid on the line (the physics' colliders: what a body cannot stand in): the thing, or what is in the way of it
  let hit = -1, solid = false, front = -1;
  scan: for (let d = 0.15; d <= far; d += 0.03) {
    const px = x + fx * d, pz = z + fz * d, L = P.near(px, pz);
    for (let i = 0; i < L.length; i++) {
      const c = L[i]; if (!c.enabled || c.stair || c.bottom > feetY + 1.4 || c.top < feetY + 0.12) continue;
      if (!P._inside(c, px, pz, 0)) continue;
      const h = c.top - feetY, fits = spec.kind === 'face' ? h > 0.75 : (h >= Math.max(low ? 0.12 : 0.3, spec.lo) && h <= spec.hi) || (spec.face && h > spec.hi);
      if (fits) hit = d;
      solid = true; front = d;
      break scan;
    }
  }
  // nothing solid there: what is DRAWN on the line (a thing with no collider of its own) — the first top of the action's
  // height, or (a reach; a loom, a shelf) the first face
  if (!solid || belly) {
    const was = NEAR; NEAR = far / 2 + 0.8; _got.a = _got;
    gather(g, null, '', x + fx * far / 2, feetY + 0.9, z + fz * far / 2); NEAR = was; _got.a = _got;
  }
  if (!solid) {
    if (spec.kind === 'top') {
      const lo = Math.max(low ? 0.12 : 0.3, spec.lo);
      for (let d = 0.15; d <= far && hit < 0; d += 0.04) if (ray(x + fx * d, feetY + spec.hi + 0.05, z + fz * d, x + fx * d, feetY + lo, z + fz * d) <= 1) hit = d;
    }
    if (hit < 0 && (spec.kind === 'face' || spec.face)) {
      for (const h of [0.95, 1.25]) { const t = ray(x + fx * 0.12, feetY + h, z + fz * 0.12, x + fx * far, feetY + h, z + fz * far); if (t <= 1) { const d = 0.12 + (far - 0.12) * t; if (hit < 0 || d < hit) hit = d; } }
    }
  }
  // (a step: a solid of another height than the action's — a pile's box as high as its top crate, on ground that falls
  //  away — with a top of the action's height drawn just behind its face: that top is the thing, the box's face its edge)
  if (hit < 0 && solid && belly && spec.kind === 'top') {
    const lo = Math.max(low ? 0.12 : 0.3, spec.lo);
    for (let d = front; d <= front + 0.5 && hit < 0; d += 0.05) if (ray(x + fx * d, feetY + spec.hi + 0.05, z + fz * d, x + fx * d, feetY + lo, z + fz * d) <= 1) hit = front;
  }
  if (hit < 0) return null;
  let move = Math.min(max, hit - stand);
  // (belly: the body's own half-width is kept off what is drawn there as well — a wide body at a thing flush with its
  //  collider, a cart's shafts outside it: the first face from the shins to the belly)
  //  (the rays run with the ground's own slope up to the thing — the ground a body stands on: a deck's or a plaza's
  //   paving, not the terrain under it: a rise of a hand's width in a metre of snow is not a thing in the way)
  if (belly) {
    const dg = solid ? Math.max(0.1, front - 0.08) : far, rise = Math.max(-0.25, Math.min(0.25, (P.groundAt(x + fx * dg, z + fz * dg, feetY + 0.4) - feetY) * far / dg));
    for (const h of low ? [0.12, 0.3, 0.5] : [0.3, 0.55, 0.8]) { const t = ray(x + fx * 0.05, feetY + h, z + fz * 0.05, x + fx * far, feetY + h + rise, z + fz * far); if (t <= 1) move = Math.min(move, 0.05 + (far - 0.05) * t - belly - 0.04); }
  }
  if (move < 0.06) return null;
  for (; move >= 0.06; move -= 0.06) {
    const nx = x + fx * move, nz = z + fz * move;
    if (Math.abs(P.groundAt(nx, nz, feetY + 0.4) - feetY) > 0.2 || P.blockedAt(nx, nz, feetY, r) || (ok && !ok(nx, nz))) continue;   // (ok: the caller's own test of the place — a walker's: its routes reach it)
    // (way: the ground between is level and free too — a step taken on foot, not a stop set there: no kerb, no gap, nothing stood in)
    if (way) { let clear = true; for (let d = 0.12; d < move && clear; d += 0.12) { const wx = x + fx * d, wz = z + fz * d; clear = Math.abs(P.groundAt(wx, wz, feetY + 0.4) - feetY) <= 0.2 && !P.blockedAt(wx, wz, feetY, r); } if (!clear) continue; }
    return { x: nx, z: nz, moved: +move.toFixed(2) };
  }
  return null;
}

// The last step up to the thing, as a knock's to its door (walkers.js Resident.stepTick, roomlife.js StoryRounds.dwell;
// tests/no-air.mjs measures from there). A round's stop is where a route ends: a walking body's berth off whatever stands
// there (the planner's cells keep 0.42 m clear of every collider on a half-metre grid), which left most benches, carts
// and crates a hand's length out of reach, and their workers standing. From the stop the worker takes the rest of the
// way on foot along the stop's facing, to an arm's length from the thing (a body's own girth off its collider, the
// ground level and free all the way), and takes it back before going on: its routes start and end at the stop as planned.
// null: nothing of the action's kind within a step, or no free level place before it.
export const STEP_ACTS = new Set(['tinker', 'potting', 'search', 'kneelWork', 'setDown', 'pickup', 'touchWater', 'reach', 'tapTurn', 'use', 'reachHigh']);
// It stands as near as a body may: its middle 0.3 m clear of every collider (a knock's berth; a child's body less, by
// its size) and its belly's width off what is drawn there (girth: actors.js contactRadius, the circle others keep out
// of — a Grobo's 0.62, a Rabbibunny's 0.4 — which is some 0.17 m wider than the body).
// Kneeling, the knees are 0.4 m before the hips and the hands work just past them: its knees come up to what is drawn
// (a sledge's runner, a bed's kerb), its middle still outside the thing's collider.
// BELLY-613 (the cloud's task 5, 8.12; tests/work-step.mjs): CHARS-175 made the Grobos 1.22 of the shared skeleton, a
// contact circle of 0.79 m; the belly's berth off what is drawn grew with it to 0.62 m, and from there a Grobo's arms no
// longer reached a cart's bed over its wheel or a bench's top: Bodo stood idle at Lhar's hand cart, "out of reach". The
// circle is the body's width across the shoulders; its depth before the hips is less. The berth is capped at 0.48 m
// (found by trying: 0.54 does not reach, 0.48, 0.44 and 0.34 do; at 0.44 Mr Bazoo's hand hung 7.9 cm off his back shelf in tests/no-air.mjs, at 0.48 it meets it).
// `?belly613=old`: no cap.
export const BELLY613 = typeof location === 'undefined' || !/[?&]belly613=old\b/.test(location.search);
const BELLY_MAX = BELLY613 ? +(typeof location !== 'undefined' && /[?&]belly613=([\d.]+)/.exec(location.search)?.[1]) || 0.48 : Infinity;   // (?belly613=<m> tries another berth)
export function workStep(g, x, z, a, anim, { y = null, ok = null, max = 1.0, girth = 0.45, scale = 1 } = {}) {
  if (!STEP_ACTS.has(anim)) return null;
  const sc = Math.min(1, Math.max(0.6, scale)), kneel = anim === 'kneelWork', r = kneel ? 0.1 : 0.3 * sc;
  return workSpot(g, x, z, a, anim, { y, max, r, ok, way: true, stand: r + 0.04, belly: kneel ? 0.42 * sc : Math.min(BELLY_MAX, Math.max(0.2, girth - 0.17)), low: kneel });
}

// A knock's last step up to its door (walkers.js knockTick; tests/no-air.mjs): an arm's length from the door's collider
// as it always was — and, where the leaf is set back in its wall (a mountain house's door in its deep stone reveal:
// 0.9 m from there, out of reach), up to the wall itself, a knock's berth from it.
export function knockStep(g, x, z, a, { y = null, girth = 0.45, scale = 1 } = {}) {
  const m = workSpot(g, x, z, a, 'tapTurn', { y, max: 1.7, r: 0.3 });
  const at = m || { x, z }, fx = Math.sin(a), fz = Math.cos(a), feetY = y ?? g.physics.groundAt(x, z), sc = Math.min(1, Math.max(0.6, scale));
  const was = NEAR; NEAR = 1.4; _got.a = _got;
  gather(g, null, '', at.x + fx * 0.5, feetY + 1.0, at.z + fz * 0.5); NEAR = was; _got.a = _got;
  let leaf = 9;
  for (const h of [1.0 * sc, 1.25 * sc]) { const t = ray(at.x + fx * 0.1, feetY + h, at.z + fz * 0.1, at.x + fx * 1.3, feetY + h, at.z + fz * 1.3); if (t <= 1) leaf = Math.min(leaf, 0.1 + 1.2 * t); }
  if (leaf <= 0.62 || leaf > 1.25) return m;   // (in reach from there; or no door drawn at all)
  const r = 0.3 * sc, m2 = workSpot(g, x, z, a, 'tapTurn', { y, max: 1.7, r, stand: r + 0.04, belly: Math.max(0.2, girth - 0.17) });
  return m2 && m2.moved > (m ? m.moved : 0) ? m2 : m;
}

// Stops named here are stood at whatever is there ('who@stop'): for a stop whose thing a hand should not be put on.
// (Empty: where nothing is in reach the layer above stands the person by itself; tests/no-air.mjs lists those stops.)
export const AIR_STOPS = new Set([
]);
export const standsAt = (who, stop) => AIR_STOPS.has(who + '@' + stop);

// GAR-613: the head's own layer, over the hands' (and over a hand held out to a heat post, which the hands' layer leaves
// be): the neck and the head turned up by `u`. With the hands' plan (liftFor at the plan's full bend), it comes in with
// the chest's bend, never behind it (the bend's weight S.w; a little ahead), and eases out at HEAD_K a second when the
// work ends or is stood down (not dropped). A hand held out (no plan): what the pose has now asks for, looked at every
// HEAD_DT s while it settles. Nothing for a person not seen (the rig's own rule)
const HEAD_DT = 0.12, HEAD_K = 10;
function headGuard(g, a, rig, dt) {
  const j = rig.j;
  if (!j?.neck || !j.head || !j.torso) return;
  const H = a._hg || (a._hg = { u: 0, aim: 0, t: 0 });
  const anim = rig.anim, seen = rig.root.visible && (rig.lodN | 0) <= 1;
  const work = seen && (ACTS[anim] || (anim === 'reach' && rig.handsFree)) && rig.standFor !== anim;
  let aim = 0, floor = 0;
  if (work) {
    const S = a._wh, P = S && S.P && !rig.handsFree ? S.P : null;
    if (P) { aim = P.lift || 0; floor = aim * Math.min(1, S.w * 1.6); }
    else if (rig.handsFree) {
      if (WORKSPREAD && rig._hp613 === undefined) headPts(rig);   // (in a frame of its own)
      else if (rig.actionT < 1.2 && (H.t -= dt) <= 0) {
        H.t = HEAD_DT;
        rig.root.updateMatrixWorld(true);
        const h = _ho.setFromMatrixPosition(j.head.matrixWorld);
        gather(g, a, 'h|' + anim + '|' + Math.round(h.x * 10) + '|' + Math.round(h.y * 10) + '|' + Math.round(h.z * 10), h.x, h.y, h.z);
        H.aim = liftFor(rig, 0);
      }
      aim = H.aim;
    }
  }
  if (!work || !rig.handsFree) H.t = 0;
  H.u += (aim - H.u) * Math.min(1, dt * HEAD_K);
  if (H.u < floor) H.u = floor;
  // (never more than holds the face UP_MAX above level for the bend the pose has NOW: the bend goes in a frame when the
  //  work ends — a talk, the walk on — and a lift eased out after it would throw the head back for a few frames)
  const cap = Math.max(0, j.torso.rotation.x + j.neck.rotation.x + j.head.rotation.x + UP_MAX);
  if (H.u > cap) H.u = cap;
  if (H.u < 0.002) { H.u = 0; return; }
  const store = rig._ov || (rig._ov = []);
  store.push([j.neck, j.neck.rotation.x, j.neck.rotation.y, j.neck.rotation.z], [j.head, j.head.rotation.x, j.head.rotation.y, j.head.rotation.z]);
  j.neck.rotation.x -= H.u * NECK; j.head.rotation.x -= H.u * (1 - NECK); j.neck.updateMatrixWorld(true);
}

// set on a person's rig (NPC's constructor)
export function workHands(game, actor) {
  if (!actor.rig?.j?.armR?.hand) return;
  actor.rig._ov = actor.rig._ov || [];
  dress(actor.rig, actor.def?.id, actor.def?.char);   // (STANCE-2412: how his cloth hangs and how he stands)
  actor.rig.contact = (rig, dt) => { touch(game, actor, rig, dt); if (GAR613) headGuard(game, actor, rig, dt); hand613(actor, rig); };   // (ORDER-134: the work pose's prop in the right hand: props613.js)
}

// USEACT-2312: the player's own hands on what he works at (engine/useact.js): the same finding and solving as the residents'
// above, once an action, from the pose with the hands out. Nothing there within reach: the movement alone (he is never
// stood down: the game does the thing either way)
const SKIN = 0.05;   // m: his palm's own thickness and the curl of his fingers
export const heroStats = { n: 0, on: 0, last: null };
export function heroHands(g, a) {
  const rig = a.rig; if (!rig?.j?.armR?.hand) return;
  rig._ov = rig._ov || [];
  rig.contact ||= (r, dt) => {
    const U = r._use, spec = U && REACH[U.fam];
    if (!spec || r.anim !== 'use' || !r.root.visible) return;
    const t = r.actionT, root = r.root, p = root.position, yaw = root.rotation.y, sc = root.scale.y || 1, fx = Math.sin(yaw), fz = Math.cos(yaw), j = r.j;
    if (U.P === undefined) {
      // (a face is looked for early, before the hands can be past it, with the body as it stands; not reached so: once
      //  they are out, with a bend. A top only then: the bend toward it is the pose's own)
      const out = outAt(U, t), face = spec.kind === 'face', early = face && out < 0.9;
      if (out < (face ? 0.5 : 0.75) || (early && U.tried)) return;
      root.updateMatrixWorld(true);
      gather(g, U, 'use', p.x + fx * 0.45 * sc, p.y + 0.9 * sc, p.z + fz * 0.45 * sc);
      U.P = plan(r, early ? { ...spec, upright: true } : spec, {}, p.y, sc, fx, fz);
      if (early && !U.P) { U.P = undefined; U.tried = true; return; }
      if (!U.P && spec.hands.length > 1) U.P = plan(r, U.one = { ...spec, hands: ['R'] }, {}, p.y, sc, fx, fz);   // (a thin thing: one hand on it)
      if (U.P?.kind === 'face') for (const q of ['R', 'L']) if (U.P[q]) { U.P[q].px -= fx * SKIN; U.P[q].pz -= fz * SKIN; }
      heroStats.n++; if (U.P) heroStats.on++; heroStats.last = { fam: U.fam, on: !!U.P, hands: U.P ? (U.one || spec).hands.length : 0, kind: U.P?.kind, lean: U.P?.lean };
    }
    const P = U.P; if (!P) return;
    U.w = Math.min(1, U.w + dt * 9);
    const w = U.w * gripAt(U, t);
    root.updateMatrixWorld(true);
    const store = r._ov;
    if (P.lean) { store.push([j.torso, j.torso.rotation.x, j.torso.rotation.y, j.torso.rotation.z]); j.torso.rotation.x += P.lean * w; j.torso.updateMatrixWorld(true); }
    palms(j);
    for (const side of (U.one || spec).hands) {
      // (the pose's own hand past the face: stopped at it whatever the grip is now, on its way out and on its way back)
      const h = P[side], q = side === 'R' ? _pR : _pL, past = P.kind === 'face' ? (q.x + h.dx - h.px) * fx + (q.z + h.dz - h.pz) * fz : -1, k = Math.max(w, Math.min(1, (past + 0.05) / 0.05));
      if (k > 0.002) { aim(P, h, q, fx, fz, 0); solveHand(j['arm' + side], side, _T, k, store); }
    }
  };
}
