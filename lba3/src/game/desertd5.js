// DESERT-1812 D5 (docs/lba-maturity/DESERT-1812-D5.md): the ferry harbour and the breakwater on the original's spots.
// The owner, 18.12: Desert Island's positions as LBA2's within 1–2 m, our own models. The ferry lands on the original's
// inner quay (the basin's west arm, a stone quay at 2.3 m) instead of a wooden pier over open sea; the breakwater is the
// approved kit's (assets/poly/desert1812kit.json, docs/lba-maturity/DESERT-1812-KIT.md "D5"), laid along the original's
// crest, the green lighthouse on its tip, the red one on the arm's south tip, the red cones in the water off the beach;
// the boat in the basin, the crane, the pallet and three crates on the crane's quay, the shuttle on the plaza.
//   buildD5({ R, B, col, H, W, group, physics, ox, oz })  desert.js, after D4: places them; R.d5 = { pieces, solids, opens }
//   d5Ground(x, z, h)                                      desert.js heightFn, last: the arm's foot, its ramp, the water
//                                                          along its face and under the boat, the breakwater's bed and
//                                                          the sand ramp down from its root to the beach
//   d5Clear(x, z, r)                                       desert.js placeClear: rocks and shrubs kept off them
//   d5SaneSpot(R, at, ox, oz)                              an old save on the old pier (to the landing) or inside one
//                                                          of D5's pieces (the old knolls' lighthouses: clear of them)
// `?desert1812=old`: nothing (desert1812/harbour.js D5).
import { BOAT2412, boatDress, boatMaterial, boatParts } from './boat2412.js';   // (BOAT-2412: her planks, her bow closed; ?boat2412=old)
import { basinBoatPaint } from './vehicles2212.js';   // (VEHICLES-2212: the basin's boat a local fishing boat; ?vehicles2212=old-basinboat)
import { kitMaterial } from './kitpack.js';
import { DESERT1812K_KIT } from './desert1812plan.js';
import { geo613, mat613, K138 } from './props613.js';
import { esmerShuttle } from './shuttle.js';
import { bwFlat, bwSlabGeo } from './finish2112desert.js';   // (FINISH-2112: the breakwater's slabs at one height, paved in one frame; ?finish2112=old)
import { bbox, tm, TILE } from './kit.js';
import { textures } from '../engine/textures.js';
import { hfCrest, hfSlabs, hfNoStand } from './desertflat.js';   // (HARBOURFLAT-2012: the breakwater's walk a flat slab on each collider, the rubble under it; the pallet not stood on; ?harbourflat=old: the kit's)
import { paveTile, courseBox } from './quay2312.js';   // (TEXROUND-2312: long edge stones, larger paving; ?texround2312=old-quay)
import { BW2012, bwPaving, bwRough, bwRock, bwRockMat, BWROCK, bwRevetment } from './breakwater2012.js';   // (BREAKWATER-2012: the slabs paved in large irregular stones, not flagstones; ?breakwater2012=old: HARBOURFLAT's)
import { ferryQuay2112, fqTopAt, FQB, FQ_LINES, fqKitGeometry } from './desertquay2112.js';   // (FERRYQUAY-2112: the berth quay in the arm's stone; ?ferryquay2112=old)
import { D5, ARM, ARM_RY, ARM_RAMP, BREAKWATER, BW_PLAN, GREEN_LH, RED_LH, HARBOUR_KIT, HARBOUR_CRATES, SHUTTLE_D5, OLD_PIER, FERRY_MOOR, FERRY_D5 } from './desert1812/harbour.js';

const KIT = DESERT1812K_KIT;
const SEA = -0.2;   // (desert.js SEA_Y)
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------------------------------------------------------------- frames
// the arm: u across it (+ east, toward the basin), z along it
const armU = (x, z) => (x - ARM.x(z)) * Math.cos(ARM_RY);
// the breakwater: s along the arm part from the corner's east opening (+ toward the beach), t across (+ south)
const BW = (() => { const [px, pz] = BREAKWATER.pivot, f = BREAKWATER.phi, c = Math.cos(f), s = Math.sin(f); return { px, pz, c, s, bx: px + 5 * c, bz: pz + 5 * s, ax: px + 5 * s, az: pz - 5 * c, L: 6 * BREAKWATER.runs }; })();
const bwS = (x, z) => (x - BW.bx) * BW.c + (z - BW.bz) * BW.s;
const bwT = (x, z) => -(x - BW.bx) * BW.s + (z - BW.bz) * BW.c;
// the leg: q along it from the corner's north opening (+ north), its lateral offset
const legQ = (x, z) => (x - BW.ax) * BW.s - (z - BW.az) * BW.c;
const legT = (x, z) => (x - BW.ax) * BW.c + (z - BW.az) * BW.s;
// how far (x, z) is from the breakwater's axis (the leg, the corner's quarter circle, the arm), and where along it
function bwDist(x, z) {
  const s = bwS(x, z), q = legQ(x, z);
  if (s >= 0) return { d: Math.abs(bwT(x, z)), s, part: 'arm' };
  if (q >= 0) return { d: Math.abs(legT(x, z)), s: -5 - q, part: 'leg' };
  // the corner: a quarter circle of radius 5 round its inner point (pivot + 5 east + 5 north... in its turned frame)
  const cx = BW.px + 5 * BW.c + 5 * BW.s, cz = BW.pz + 5 * BW.s - 5 * BW.c;
  return { d: Math.abs(Math.hypot(x - cx, z - cz) - 5), s: 0, part: 'corner' };
}
const BW_END_Q = 5 + 7.9 + 2.3;   // (the leg's north end past the corner's opening: bwEnd's pad's far side)

// ---------------------------------------------------------------- the ground
// (after every other rule: the arm's foot under its stone, its ramp, deep water along its east face for the ferry and
// under the boat, the breakwater's bed under the rubble, the sand ramp from its root down to the beach)
export function d5Ground(x, z, h) {
  if (!D5) return h;
  // the breakwater's bed: under the rubble (and a metre round it) no higher than 2.35, so nothing pokes through its top
  if (x > -126 && x < -80 && z > -38 && z < -9) {
    const b = bwDist(x, z), inside = b.part === 'arm' ? b.s <= BW.L + 0.5 : b.part === 'leg' ? -b.s - 5 <= BW_END_Q + 0.5 : true;
    if (inside && b.d < 4.2) { const w = 1 - smooth(3.3, 4.2, b.d); h = Math.min(h, 2.35 * w + h * (1 - w)); }
  }
  // the breakwater's root: a sand ramp from its top on the south side down to the beach, 2.6 → 0.6 m over 6 m
  if (x > -97 && x < -80 && z > -22 && z < -4) {
    const s = bwS(x, z), t = bwT(x, z);
    if (t > 1.5 && t < 10) {
      const ws = smooth(BW.L - 12, BW.L - 9, s) * (1 - smooth(BW.L - 0.5, BW.L + 1.0, s));
      if (ws > 0) h = Math.max(h, (2.6 - 0.33 * Math.max(0, t - 2.3)) * ws + h * (1 - ws));
    }
  }
  // the arm
  if (z > ARM.z0 - 3 && z < ARM.z1 + 6 && x > -92 && x < -72) {
    const u = armU(x, z), hw = ARM.w / 2;
    // its ramp up the west face (the original's): lo at z0 → hi at z1, level to zTop, then back to the ground
    const R = ARM_RAMP;
    if (u < -hw + 0.2 && u > -hw - R.w - 1.8 && z > R.z0 - 1.5 && z < R.zTop + 2.5) {
      const k = Math.max(0, Math.min(1, (z - R.z0) / (R.z1 - R.z0))), rh = R.lo + (R.hi - R.lo) * k;
      const wz = smooth(R.z0 - 1.5, R.z0, z) * (1 - smooth(R.zTop, R.zTop + 2.5, z)), wl = 1 - smooth(0, 1.6, -hw - R.w - u);
      const w = wz * wl;
      if (w > 0) h = h + (rh - h) * w;
    }
    // under its stone (the quay's colliders and faces stand on this)
    if (Math.abs(u) < hw + 0.1 && z > ARM.z0 && z < ARM.z1) h = Math.min(h, ARM.top - 0.2);
    // the water along its east face, deep enough for the ferry's keel, from the basin's rim to the arm's tip
    if (u > hw && u < hw + 7) {
      const w = (1 - smooth(4.2, 6.8, u - hw)) * smooth(-66.4, -65.6, z) * (1 - smooth(ARM.z1, ARM.z1 + 1.5, z));
      if (w > 0) h = Math.min(h, -1.4 * w + h * (1 - w));
    }
  }
  // under the boat (its hull to 1.1 m under the water) and a little round it
  { const [, bx, bz] = HARBOUR_KIT[0]; const dx = Math.abs(x - bx) - 3.6, dz = Math.abs(z - bz) - 5.3;
    if (dx < 1.2 && dz < 1.2) { const w = (1 - smooth(0, 1.2, dx)) * (1 - smooth(0, 1.2, dz)); h = Math.min(h, -1.5 * w + h * (1 - w)); } }
  return h;
}

// ---------------------------------------------------------------- the footprints the scatter keeps off
const inRot = (b, x, z, m = 0) => { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.rot || 0), s = Math.sin(b.rot || 0); return Math.abs(dx * c - dz * s) < b.hw + m && Math.abs(dx * s + dz * c) < b.hd + m; };
const FOOT = D5 ? [
  { x: (ARM.x(ARM.z0) + ARM.x(ARM.z1)) / 2, z: (ARM.z0 + ARM.z1) / 2, hw: ARM.w / 2 + 2.6, hd: (ARM.z1 - ARM.z0) / 2 + 1, rot: ARM_RY },
  ...BW_PLAN.map(([name, x, z, ry]) => ({ x, z, hw: name === 'bwCorner' ? 5.5 : name === 'bwEnd' ? 6.5 : 3.6, hd: name === 'bwCorner' ? 5.5 : 3.2, rot: ry })),
  ...HARBOUR_KIT.map(([name, x, z, ry]) => ({ x, z, hw: name === 'harbourBoat' ? 4 : name === 'cargoCrane' ? 3.5 : 1.2, hd: name === 'harbourBoat' ? 5.6 : name === 'cargoCrane' ? 3.5 : 1.2, rot: ry })),
  ...HARBOUR_CRATES.map(([x, z]) => ({ x, z, hw: 1.3, hd: 1.3, rot: 0 })),
  { x: SHUTTLE_D5.x, z: SHUTTLE_D5.z, hw: 4.6, hd: 4.6, rot: 0 },
  { x: -88.5, z: -9.5, hw: 7, hd: 5, rot: 0 },   // (the sand ramp off the breakwater's root)
  { x: FERRY_D5.board[0], z: FERRY_D5.board[1], hw: 1.0, hd: 1.8, rot: 0 },   // (the ferry's board on the yard, and the way to it)
] : [];
export function d5Clear(x, z, r = 0) {
  if (!D5) return false;
  for (const f of FOOT) if (inRot(f, x, z, r)) return true;
  return false;
}

// ---------------------------------------------------------------- the build
export function buildD5({ R, B, col, H, W, group, physics }) {
  if (!D5) return;
  const D = KIT.data(), pieces = [], solids = [], opens = [];
  const stone = tm('stone', { color: '#cfc2aa' }), coping = tm('stone', { color: '#e2dccf' });
  // a kit piece at (x, z, ry), its foot at y (its colliders the kit's own)
  const put = (name, x, z, ry, y) => {
    const E = D?.pieces?.[name];
    if (!E) return null;   // (the kit not loaded: nothing placed; props613.js fetches it with the desert)
    const c = Math.cos(ry), s = Math.sin(ry), at = (lx, lz) => [x + c * lx + s * lz, z - s * lx + c * lz];
    for (const kind of Object.keys(E.slots)) { const g = basinBoatPaint(name, kind, fqKitGeometry(name, kind, hfCrest(name, kind, KIT.geometry(name, kind), E, { x, z, ry, H }))), rough = bwRough(name) && kind === 'stone';   // (BREAKWATER-2012: its rubble in the island's calm cliff stone)
      const dress = boatDress(name, kind, g); if (dress) { B.add(dress, boatMaterial(), x, y, z, 0, ry, 0); continue; }
      B.add(rough ? bwRock(g, { x, z, ry }) : g, rough ? bwRockMat(textures) : kitMaterial(kind), x, y, z, 0, ry, 0); }
    if (BOAT2412 && name === 'harbourBoat') B.add(boatParts(), boatMaterial(), x, y, z, 0, ry, 0);
    for (const b of E.colliders || []) {
      const [bx, bz] = at(b.x, b.z), q = { type: 'box', x: bx, z: bz, hw: b.w / 2, hd: b.d / 2, rot: ry + (b.ry || 0), top: y + b.y + b.h, noStand: !!b.noStand || hfNoStand(name), seeThrough: true };
      col(q); solids.push({ ...q, piece: name });
    }
    const flat = BW2012 && bwFlat(name), cs = flat ? (E.colliders || []).filter((b) => !b.noStand) : null;   // (FINISH-2112: the breakwater's slabs at one height, paved in one frame; ?finish2112=old; with ?breakwater2012=old HARBOURFLAT's flagstones)
    for (const [i, [lx, lz, w, d, by, top]] of hfSlabs(name, E).entries()) { const [sx, sz] = at(lx, lz); if (flat) { B.add(bwSlabGeo(w, d, ry + by, sx, sz), bwPaving(), sx, y + cs[i].y + cs[i].h + 0.01 - 0.08, sz); continue; } B.add(bbox(w, 0.16, d, BW2012 ? 0 : 0.02, 6.0), BW2012 ? bwPaving() : stone, sx, y + top - 0.08, sz, 0, ry + by, 0); }   // (HARBOURFLAT-2012: large calm flags, the texture 6 m a repeat; BREAKWATER-2012: its own paving, 6 m a repeat, square edges: no line where two slabs meet)
    const sp = {};
    for (const [k, v] of Object.entries(E.spots || {})) { const [sx, sz] = at(v.p[0], v.p[2]); sp[k] = { ...W(sx, sz), y: y + v.p[1] }; }
    const P = { name, x: +x.toFixed(3), z: +z.toFixed(3), ry: +ry.toFixed(4), y: +y.toFixed(3), spots: sp };
    pieces.push(P);
    return P;
  };
  const lowUnder = (name, x, z, ry) => {   // (the lowest ground under its colliders: no side hangs over the sand)
    const E = D?.pieces?.[name]; if (!E) return H(x, z);
    const c = Math.cos(ry), s = Math.sin(ry); let y = Infinity;
    for (const b of E.colliders || []) for (const u of [-0.5, 0, 0.5]) for (const v of [-0.5, 0, 0.5]) { const lx = b.x + u * b.w, lz = b.z + v * b.d; const px = x + c * lx + s * lz, pz = z - s * lx + c * lz; y = Math.min(y, fqTopAt(px, pz) ?? H(px, pz)); }   // (FERRYQUAY-2112b: on the quay ring, its top)
    return y < Infinity ? y : H(x, z);
  };

  // ---- the west arm: a dressed stone quay, its top 2.3 m, straight copings along both edges; it stands down into
  //      the water (east) and on the apron (west). One box he walks on (its collider), the faces drawn to 1.6 m under
  //      the sea
  let armBody;
  {
    const L = ARM.z1 - ARM.z0, cz = (ARM.z0 + ARM.z1) / 2, cx = ARM.x(cz), top = ARM.top, bot = SEA - 1.6, ry = ARM_RY;
    // (its top: under FERRYQUAY-2112g from the middle of the ring's water coping line, which runs on across it; the ring's floor
    //  over its end: one laid quay, no bands out of line)
    const zt = FQB ? FQ_LINES.zN - 0.31 : ARM.z0, Lt = ARM.z1 - zt, czt = (zt + ARM.z1) / 2, cxt = ARM.x(czt);
    armBody = [bbox(ARM.w, top - 0.12 - bot, L, 0.05, TILE.stone), cx, (top - 0.12 + bot) / 2, cz, ry];   // (laid by ferryQuay2112 below, with the ring: DESERTAO-2212)
    for (const k of [-1, 1]) { const ox = k * (ARM.w / 2 - 0.3) * Math.cos(ry), oz = -k * (ARM.w / 2 - 0.3) * Math.sin(ry);
      B.add(courseBox(bbox(0.62, 0.14, Lt + 0.02, 0.03, 1.2), 0.62), coping, cxt + ox, top - 0.07, czt + oz, 0, ry, 0); }
    B.add(bbox(ARM.w - 1.2, 0.12, Lt, 0.0, paveTile()), coping, cxt, top - 0.07, czt, 0, ry, 0);   // (1 cm under the copings: no shared top face)
    const q = { type: 'box', x: cx, z: cz, hw: ARM.w / 2, hd: L / 2, rot: ry, top, seeThrough: true };
    col(q); solids.push({ ...q, piece: 'arm', tread: true });
  }

  ferryQuay2112({ B, col, solids, stone, coping, H, W, physics, arm: armBody });   // (FERRYQUAY-2112: the basin's north quay built as the arm is; ?ferryquay2112=old)

  // ---- the breakwater (kit), its foot at the sea's level (the kit's origin: its axis at the waterline, top 2.7 m)
  for (const [name, x, z, ry] of BW_PLAN) put(name, x, z, ry, 0);
  if (BWROCK && D?.pieces?.bwRun) B.add(bwRevetment(H), bwRockMat(textures));   // (BWROCK-2012: its sides a rock revetment over the sand slopes, the rubble's material; ?bwrock2012=old: the sand)
  // the lighthouses: the green on bwEnd's pad, the red on the arm's south tip, each door toward the way he comes
  const green = put('lighthouseGreen', GREEN_LH.x, GREEN_LH.z, GREEN_LH.ry, GREEN_LH.y - 0.02);
  const red = put('lighthouseRed', RED_LH.x, RED_LH.z, RED_LH.ry, RED_LH.y);
  if (green) { const a = GREEN_LH.ry, fx = Math.sin(a), fz = Math.cos(a); R.reads.push({ id: 'lighthouse', ...W(GREEN_LH.x + fx * 2.35, GREEN_LH.z + fz * 2.35), r: 1.3 }); opens.push({ x: GREEN_LH.x + fx * 2.6, z: GREEN_LH.z + fz * 2.6 }); }
  if (red) { const a = RED_LH.ry, fx = Math.sin(a), fz = Math.cos(a); opens.push({ x: RED_LH.x + fx * 2.4, z: RED_LH.z + fz * 2.4 }); }

  // ---- the harbour's pieces on the original's spots
  const solidsOf = (names) => solids.filter((q) => names.includes(q.piece));
  for (const [name, x0, z0, ry, yk] of HARBOUR_KIT) {
    let x = x0, z = z0;
    if (name === 'quayCone') {   // (in the water at the waterline; off the breakwater's rubble where it would stand in it)
      const bw = solidsOf(['bwRun', 'bwEnd', 'bwCorner']), free = (px, pz) => !bw.some((q) => inRot(q, px, pz, 1.6));
      if (!free(x, z)) {   // (the nearer of: out across the breakwater's line (north, away from its axis) or past its end (east))
        const sg = bwT(x, z) < 0 ? -1 : 1;
        for (let d = 0.1; d < 6; d += 0.1) {
          const a = [x - sg * BW.s * d, z + sg * BW.c * d], b = [x + BW.c * d, z + BW.s * d];
          if (free(...a)) { [x, z] = a; break; }
          if (free(...b)) { [x, z] = b; break; }
        }
      }
    }
    if (FQB && name === 'harbourPallet') { const E = D?.pieces?.[name], back = Math.max(0.6, ...(E?.colliders || []).map((b) => b.z + b.d / 2)); z = Math.min(z, FQ_LINES.zN - back - 0.1); }   // (FERRYQUAY-2112b: wholly on the ring, behind its north face)
    const y = yk === 'sea' ? (name === 'harbourBoat' ? SEA + 0.05 : SEA - 0.05) : lowUnder(name, x, z, ry);
    const P = put(name, x, z, ry, y);
    if (P) { P.orig = [x0, z0]; P.moved = +Math.hypot(x - x0, z - z0).toFixed(2); }
  }
  // three old crates (ORDER-138's crate, desertold.js crate: 0.8 m scaled to the original's 1.66)
  { const kc = geo613(K138.desert, 'oldCrate'), S = 1.66;
    for (const [x, z, ry] of HARBOUR_CRATES) {
      let g = H(x, z); for (let k = 0; k < 8; k++) g = Math.min(g, H(x + Math.cos(k * Math.PI / 4) * S * 0.56, z + Math.sin(k * Math.PI / 4) * S * 0.56));
      if (kc) B.add(kc, mat613(), x, g, z, 0, ry, 0, S / 0.8); else B.add(bbox(S, S, S, 0.02, 1), stone, x, g + S / 2, z, 0, ry, 0);
      const q = { type: 'box', x, z, hw: S / 2, hd: S / 2, rot: ry, top: g + S };
      col(q); solids.push({ ...q, piece: 'crate' }); pieces.push({ name: 'oldCrate', x, z, ry, y: +g.toFixed(3) });
    } }
  // the shuttle on the plaza (shuttle.js: origin on the ground, 6.8 m across at scale 1)
  { const S = SHUTTLE_D5, g = H(S.x, S.z), ship = esmerShuttle({ landed: true, scale: S.across / 6.8 });
    ship.position.set(S.x, g, S.z); ship.rotation.y = S.ry; ship.name = 'd5Shuttle'; group.add(ship);
    const q = { type: 'cyl', x: S.x, z: S.z, r: 3.1, top: g + 4.4, noStand: true, seeThrough: true };
    col(q); solids.push({ ...q, hw: 3.1, hd: 3.1, rot: 0, piece: 'shuttle' }); pieces.push({ name: 'esmerShuttle', x: S.x, z: S.z, ry: S.ry, y: +g.toFixed(3) });
    R.d5Shuttle = ship; }

  R.d5 = { pieces, solids, opens, ferry: { ...FERRY_MOOR } };
  Object.defineProperty(R.d5, 'physics', { value: physics, enumerable: false });   // (for d5SaneSpot; not part of the room's numbers)
}

// ---------------------------------------------------------------- old saves
// a save on the old wooden pier (its deck or its road's west end, over the sea now): on the landing. A save inside one
// of D5's pieces, or under the breakwater's or the arm's top (the old knolls where the two lighthouses stood): the
// nearest open spot round it (dry, nothing in the way, 6 of 8 ways out), on the stone or the ground
export function d5SaneSpot(R, at, ox, oz) {
  if (!D5 || !R?.d5) return null;
  const x = at.x - ox, z = at.z - oz, P = R.d5.physics;
  if (x > OLD_PIER.x0 && x < OLD_PIER.x1 && z > OLD_PIER.z0 && z < OLD_PIER.z1 && (!P || !(P.groundAt(at.x, at.z) > SEA + 0.3))) return { ...R.dock };
  const S = R.d5.solids, fl = at.loadFloor;
  const hit = (px, pz, m) => S.some((q) => inRot(q, px, pz, m) && (q.noStand || !(Number.isFinite(fl) && Math.abs(fl - q.top) < 0.3)));
  if (!hit(x, z, 0.4)) return null;
  const ok = (px, pz) => {
    if (S.some((q) => q.noStand && inRot(q, px, pz, 0.6))) return false;
    if (!P) return true;
    const wx = px + ox, wz = pz + oz, lo = P.groundAt(wx, wz);
    if (!(lo > SEA + 0.3) || P.blockedAt(wx, wz, lo, 0.45)) return false;
    let ways = 0; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; if (!P.blockedAt(wx + Math.sin(a) * 0.6, wz + Math.cos(a) * 0.6, lo, 0.4) && Math.abs(P.groundAt(wx + Math.sin(a) * 0.6, wz + Math.cos(a) * 0.6) - lo) < 0.5) ways++; }
    return ways >= 6;
  };
  for (let r = 0.8; r <= 12; r += 0.4) {
    let best = null, bd = Infinity;
    for (let k = 0; k < 32; k++) { const a = k * Math.PI / 16, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; if (!ok(px, pz)) continue; const d = Math.hypot(px - x, pz - z); if (d < bd) { bd = d; best = { x: px, z: pz }; } }
    if (best) return { x: ox + best.x, z: oz + best.z, a: at.a };
  }
  let best = null, bd = Infinity;
  for (const o of R.d5.opens) { const d = Math.hypot(o.x - x, o.z - z); if (d < bd) { bd = d; best = o; } }
  return best ? { x: ox + best.x, z: oz + best.z, a: at.a } : { ...R.dock };
}
