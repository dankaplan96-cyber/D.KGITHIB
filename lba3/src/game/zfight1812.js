// ZFIGHT-1812 (the owner 18.12, in the new boss fights: "textures fighting again"; docs/lba-maturity/ZFIGHT-1812.md):
// two surfaces in one plane drawn over each other. FLICKER-142 (26.11) and SWEEP-318 left every room at 0 such pairs;
// the rooms built since (ROOMS-161's LBA2-size rooms, the caves, FIXES-1712's door frames) came back with 701, because
// their builders lay a cap's top in its block's top, a rim's end in a post's face, a wall's end in the next wall's face,
// and nothing between the build and the long room suite caught it. Two fixes:
//   1. settleKit (props.js Kit.flush): every static piece a Kit merges is a box, a bevelled box or a flat plane; where
//      two of them, in one Kit, have faces in one plane (within FLUSH) facing the same way and overlapping, one face is
//      moved off by STEP (3 mm) where it cannot be seen: the face that lies inside the other's (a block under its cap,
//      a rim's end in a post, a wall's end in the next wall) goes back into its own box; an inlay (a piece whose whole
//      depth lies within the other's: a table's inlay, a plate let into a board) comes up STEP out of it; a plane laid in
//      a face (a decal, a picture's canvas) comes off it by STEP; of two that only partly overlap, the smaller face goes
//      back. No collider, spot or saved state moves (colliders are their own boxes); a walked top moves 3 mm at most.
//   2. Floors laid as several slabs (rooms161b.js planRoom: the Water Office, the globe vault, the library) take their
//      tiles' pattern from the room's frame, not each slab's own middle: the chequer ran on across a seam half a tile
//      out (the jagged stair-step edge in the owner's picture of the office's corridor).
// On by default; `?zfight1812=old` builds everything exactly as before.
const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('zfight1812'); } catch { return null; } })();
export const ZFIGHT1812 = Q !== 'old';

// FLUSH: two faces this close are one plane. A face moved where it is seen (an inlay out of its board, a decal off its
// face, the smaller of two floors that only partly overlap) goes UP_STEP if it faces up (a walked top: 4 mm, over the
// room suite's 3 mm) and SIDE_STEP otherwise (1 cm, over its 8 mm for a wall seen edge-on: SWEEP318's ROOM_FACE); a
// face that goes back under the other one (it cannot be seen there) goes HIDE_STEP, at most a third of its piece's depth.
export const FLUSH = 0.001, UP_STEP = 0.004, SIDE_STEP = 0.01, HIDE_STEP = 0.01;
const MIN_AREA = 1e-4, MIN_SIDE = 0.005, TOL = 0.0015;

// a floor slab in the room's frame: a BoxGeometry moved to (x, z) in its own vertices, so a Kit's metre UVs (props.js
// mergeEntries: u = local x / tile) count from the room's centre; add it at (0, y, 0)
export function roomFrameSlab(geo, x, z) { geo.translate(x, 0, z); return geo; }

// ---------------------------------------------------------------- settleKit
// The pieces' boxes in world axes (only pieces turned by quarter turns about y, unscaled by a tilt: the room builders'
// blocks, slabs, rims, walls and planes; anything else is left as it is).
const AX = [0, 1, 2];
function axisAligned(e) {
  // each of the three columns of the 3×3 part has one non-zero entry
  for (let c = 0; c < 3; c++) { let n = 0; for (let r = 0; r < 3; r++) if (Math.abs(e[c * 4 + r]) > 1e-6) n++; if (n !== 1) return false; }
  return true;
}
function worldBox(entry, kind) {
  const g = entry.geo;
  if (!g.boundingBox) g.computeBoundingBox();
  const b = g.boundingBox, e = entry.m.elements;
  if (!b || !Number.isFinite(b.min.x) || (kind === 'plane' ? !planeFacing(e) : !axisAligned(e))) return null;   // (a plane: only its facing on an axis; turned in its plane, its box is its footprint's)
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let c = 0; c < 8; c++) {
    const x = c & 1 ? b.max.x : b.min.x, y = c & 2 ? b.max.y : b.min.y, z = c & 4 ? b.max.z : b.min.z;
    for (let i = 0; i < 3; i++) { const v = e[i] * x + e[4 + i] * y + e[8 + i] * z + e[12 + i]; if (v < lo[i]) lo[i] = v; if (v > hi[i]) hi[i] = v; }
  }
  return { lo, hi };
}
// what kind of piece: 'box' (BoxGeometry, rbox), 'plane' (PlaneGeometry: one face, its normal the local +z), or null
function kindOf(g) {
  if (g.type === 'BoxGeometry' || g.userData?.rbox) return 'box';
  if (g.type === 'PlaneGeometry') return 'plane';
  if (g.type === 'CylinderGeometry') return 'cyl';   // (its two round ends only, upright: a table's top, a post's cap)
  return null;
}
// a plane's facing in world axes: [axis, sign] of its local +z
function planeFacing(e) {
  let f = null;
  for (let i = 0; i < 3; i++) if (Math.abs(e[8 + i]) > 1e-6) { if (f) return null; f = [i, Math.sign(e[8 + i])]; }
  return f;
}
// scale the piece along world axis a about coordinate c by s (its face away from c moves; the one at c stays)
function scaleAbout(m, a, c, s) { const e = m.elements; for (let j = 0; j < 3; j++) e[a + 4 * j] *= s; e[a + 12] = c + (e[a + 12] - c) * s; }

// The faces of every piece, grouped by (axis, facing) and sorted by where their plane lies; pairs within FLUSH that
// overlap are settled. Returns the number of faces moved (for the tests).
export function settleKit(buckets, stats = null) {
  if (!ZFIGHT1812) return 0;
  const items = [];
  for (const [mat, list] of buckets) {
    if (mat?.polygonOffset && (mat.polygonOffsetFactor || 0) <= -1) continue;   // (a decal already drawn toward the lens)
    if (mat && mat.visible === false) continue;
    for (const entry of list) {
      const kind = kindOf(entry.geo); if (!kind) continue;
      const box = worldBox(entry, kind); if (!box) continue;
      const it = { entry, kind, box, mat, done: new Set() };
      if (kind === 'plane') { const f = planeFacing(entry.m.elements); if (!f) continue; it.facing = f; }
      if (kind === 'cyl' && Math.abs(entry.m.elements[5]) < 1e-6) continue;   // (lying down: its ends are not level)
      items.push(it);
    }
  }
  if (items.length < 2) return 0;
  let moved = 0;
  // (passes: a face moved off one plane can land in another piece's; at most three, each from the boxes as they now are)
  for (let pass = 0; pass < 3; pass++) {
    for (const it of items) it.done.clear();
    const n = settlePass(items, stats);
    moved += n; if (!n) break;
  }
  return moved;
}
function settlePass(items, stats) {
  // faces: { it, a (axis), s (+1/-1 facing), p (plane coordinate), u0,u1,v0,v1 (its extent on the other two axes) }
  const faces = [[[], []], [[], []], [[], []]];
  for (const it of items) {
    const { lo, hi } = it.box;
    for (const a of AX) {
      const [b, c] = AX.filter((q) => q !== a);
      if (hi[b] - lo[b] < MIN_SIDE || hi[c] - lo[c] < MIN_SIDE) continue;
      for (const s of [-1, 1]) {
        if (it.kind === 'plane' && !(it.facing[0] === a && it.facing[1] === s)) continue;
        if (it.kind !== 'plane' && hi[a] - lo[a] < 1e-5) continue;
        if (it.kind === 'cyl' && a !== 1) continue;
        faces[a][s > 0 ? 1 : 0].push({ it, a, s, p: s > 0 ? hi[a] : lo[a], u0: lo[b], u1: hi[b], v0: lo[c], v1: hi[c] });
      }
    }
  }
  let moved = 0;
  const area = (f) => (f.u1 - f.u0) * (f.v1 - f.v0);
  const inside = (f, g) => f.u0 >= g.u0 - TOL && f.u1 <= g.u1 + TOL && f.v0 >= g.v0 - TOL && f.v1 <= g.v1 + TOL;
  // how deep a piece lies behind its face (along the face's axis, into the piece)
  const depth = (f) => f.it.box.hi[f.a] - f.it.box.lo[f.a];
  const backOf = (f) => (f.s > 0 ? f.it.box.lo[f.a] : -f.it.box.hi[f.a]);   // larger = less far back
  const settle = (f, g, a, side) => {
      if (f.it === g.it || f.it.done.has(a * 2 + side) || g.it.done.has(a * 2 + side) || Math.abs(f.p - g.p) > FLUSH) return;
      const ou = Math.min(f.u1, g.u1) - Math.max(f.u0, g.u0), ov = Math.min(f.v1, g.v1) - Math.max(f.v0, g.v0);
      if (ou < MIN_SIDE || ov < MIN_SIDE || ou * ov < MIN_AREA) return;
      // which face moves, and which way (+1: out of its piece, toward the viewer; -1: back into it)
      let mv, dir, hidden = false, cover = 0;
      if (f.it.kind === 'plane' || g.it.kind === 'plane') {
        // a plane in a face comes off it; of two planes, the smaller one
        mv = f.it.kind === 'plane' && g.it.kind === 'plane' ? (area(f) <= area(g) ? f : g) : (f.it.kind === 'plane' ? f : g);
        dir = 1;
      } else {
        const fIn = inside(f, g), gIn = inside(g, f);
        let small, big, held = true;
        if (fIn && !gIn) { small = f; big = g; } else if (gIn && !fIn) { small = g; big = f; }
        else if (fIn && gIn) { small = depth(f) <= depth(g) ? f : g; big = small === f ? g : f; }   // (one face: the shallower piece)
        else { small = area(f) <= area(g) ? f : g; big = small === f ? g : f; held = false; }       // (they only partly overlap)
        mv = small;
        // an inlay (its face inside the other's, its whole depth within the other's): out; else back into its own piece
        dir = held && backOf(small) > backOf(big) + TOL ? 1 : -1;
        if (dir < 0 && depth(small) < 3 * UP_STEP) { mv = big; dir = depth(big) >= 3 * UP_STEP ? -1 : 1; held = false; }
        hidden = dir < 0 && held; if (hidden) cover = depth(big);
      }
      const it = mv.it, s = mv.s, b = it.box;
      const STEP = hidden ? Math.min(HIDE_STEP, (b.hi[a] - b.lo[a]) / 3, cover * 0.8) :   // (never past the covering piece's back)
         a === 1 && s > 0 ? UP_STEP : SIDE_STEP;
      if (it.kind === 'plane') { it.entry.m.elements[a + 12] += s * STEP * dir; b.lo[a] += s * STEP * dir; b.hi[a] += s * STEP * dir; }
      else {
        const far = s > 0 ? b.lo[a] : b.hi[a], L0 = b.hi[a] - b.lo[a], L1 = L0 + STEP * dir;
        scaleAbout(it.entry.m, a, far, L1 / L0);
        if (s > 0) b.hi[a] = far + L1; else b.lo[a] = far - L1;
      }
      it.done.add(a * 2 + side);
      moved++;
      if (stats) stats.push({ a, s, dir, kind: it.kind, at: [(b.lo[0] + b.hi[0]) / 2, (b.lo[1] + b.hi[1]) / 2, (b.lo[2] + b.hi[2]) / 2].map((v) => +v.toFixed(3)) });
  };
  // per axis and facing: runs of faces whose planes chain within FLUSH; in a run, a sweep along u (sorted by u0)
  for (const a of AX) for (const side of [0, 1]) {
    const L = faces[a][side].sort((x, y) => x.p - y.p);
    for (let i0 = 0; i0 < L.length;) {
      let i1 = i0 + 1; while (i1 < L.length && L[i1].p - L[i1 - 1].p <= FLUSH) i1++;
      if (i1 - i0 > 1) {
        const R = L.slice(i0, i1).sort((x, y) => x.u0 - y.u0);
        for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length && R[j].u0 < R[i].u1; j++) settle(R[i], R[j], a, side);
      }
      i0 = i1;
    }
  }
  return moved;
}

// ---------------------------------------------------------------- dropTwinFaces
// A Blender kit's piece (props613.js merged: every kit613 piece, drawn with both sides) can hold two triangles on the
// same three corners, wound opposite ways (a solidified panel's inner face on another part's outer one, a box's lid on
// its rim): with both sides drawn they are one face twice, in two colours, fighting (the Wannie mine's ore cart, 0.5 m²
// a side). The later of each such pair is left out of the index (its vertices stay). pos: positions (xyz), idx: the
// index; returns the index to use (the same one when nothing was left out).
export function dropTwinFaces(pos, idx) {
  if (!ZFIGHT1812) return idx;
  const q = (i) => `${Math.round(pos[i * 3] * 2000)},${Math.round(pos[i * 3 + 1] * 2000)},${Math.round(pos[i * 3 + 2] * 2000)}`;
  const seen = new Set(), keep = [];
  let dropped = 0;
  for (let t = 0; t < idx.length; t += 3) {
    const k = [q(idx[t]), q(idx[t + 1]), q(idx[t + 2])].sort().join('|');
    if (seen.has(k)) { dropped++; continue; }
    seen.add(k); keep.push(idx[t], idx[t + 1], idx[t + 2]);
  }
  if (!dropped) return idx;
  return new idx.constructor(keep);
}
