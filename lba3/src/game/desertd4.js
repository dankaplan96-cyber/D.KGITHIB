// DESERT-1812 D4 (docs/lba-maturity/DESERT-1812-D4.md): the cemetery crater's pieces from the kit, on the original's
// spots. The owner, 18.12: Desert Island's positions as LBA2's within 1–2 m, our own models; the crater holds only the
// original's graves, statues, gates, trees, tubs and lantern (the crew's bunkhouse has left it: desertold.js, from
// desert1812/crater.js BUNKHOUSE). The pieces are the approved kit's (assets/poly/desert1812kit.json,
// docs/lba-maturity/DESERT-1812-KIT.md "D4"), drawn into the island's batch on the kit's shared materials (the lantern's
// glass on the lamp315 material lightlamps.js lights by the hour: no new light), each with the kit's own box colliders.
//   buildD4({ R, B, col, H, W, physics })   desert.js, after the polish passes: places them; R.d4 = { pieces, solids, opens }
//   d4Clear(x, z, r)                        desert.js placeClear: the island's rocks, scree and shrubs kept off them
//   d4SaneSpot(R, at, ox, oz)               an old save standing where one of them (or the moved hall or tower) stands now
// `?desert1812=old`: nothing (desert1812/crater.js D4).
import { kitMaterial } from './kitpack.js';
import { TEX2612, mat2612, clad2612 } from '../engine/tex2612.js';
import { COFFIN } from './desertbits2112build.js';
import { COFFINS } from './desertbits2112.js';
import { DESERT1812K_KIT } from './desert1812plan.js';
import { D4, CRATER_KIT, HALL, BUNKHOUSE } from './desert1812/crater.js';
// CRYPTGATE-1912 (the owner 20.12: the first gateway was boxy and poor): the kit's cryptGate is the original's arched
// wall with its open wrought-iron leaves (they stand 1.3 m out in front, so the clear footprint is deeper);
// ?cryptgate=old places the first one (the kit's cryptGateOld)
export const CRYPT_OLD = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('cryptgate') === 'old'; } catch { return false; } })();

const KIT = DESERT1812K_KIT;
// the footprints the scatter keeps off: each piece's spot (r), the moved hall and tower (their boxes, 1 m round)
const inRot = (b, x, z, m = 0) => { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.rot || 0), s = Math.sin(b.rot || 0); return Math.abs(dx * c - dz * s) < b.hw + m && Math.abs(dx * s + dz * c) < b.hd + m; };
const FOOT = D4 ? [
  ...CRATER_KIT.map(([name, x, z]) => ({ x, z, hw: name === 'cryptGate' ? 3.2 : name === 'stoneCoffin' ? 1.2 : name === 'stoneTub' ? 1.8 : 0.8, hd: name === 'cryptGate' ? (CRYPT_OLD ? 0.8 : 1.4) : name === 'stoneCoffin' ? 1.9 : name === 'stoneTub' ? 1.1 : 0.8, rot: 0 })),
  { x: HALL.x, z: HALL.z, hw: HALL.w / 2 + 1.0, hd: HALL.d / 2 + 1.0, rot: HALL.ry || 0 },
  { x: BUNKHOUSE.x, z: BUNKHOUSE.z, hw: BUNKHOUSE.w / 2 + 1.4, hd: BUNKHOUSE.d / 2 + 1.0, rot: 0 },
] : [];
export function d4Clear(x, z, r = 0) {
  if (!D4) return false;
  for (const f of FOOT) if (inRot(f, x, z, r)) return true;
  return false;
}

export function buildD4({ R, B, col, H, W, physics }) {
  if (!D4) return;
  const D = KIT.data(), pieces = [], solids = [], opens = [];
  for (const [name, x, z, ry] of CRATER_KIT) {
    const key = name === 'cryptGate' && CRYPT_OLD ? 'cryptGateOld' : name, E = name === 'stoneCoffin' ? COFFIN : D?.pieces?.[key];   // (DESERTBITS-2112: our own coffin, desertbits2112build.js)
   
    if (!E) continue;   // (the kit not loaded: nothing placed; props613.js fetches it with the desert)
    const c = Math.cos(ry), s = Math.sin(ry), at = (lx, lz) => [x + c * lx + s * lz, z - s * lx + c * lz];
    // its foot on the lowest ground under its colliders (corners and middles), so no side hangs over the sand; the
    // kit's pieces reach 0.1–0.2 m under their origin (their footings)
    let y = Infinity;
    for (const b of E.colliders || []) for (const u of [-0.5, 0, 0.5]) for (const v of [-0.5, 0, 0.5]) y = Math.min(y, H(...at(b.x + u * b.w, b.z + v * b.d)));
    if (!(y < Infinity)) y = H(x, z);
    for (const kind of Object.keys(E.slots)) { const own = TEX2612 && kind === 'stone' && !E.geo && (/^cryptGate/.test(key) ? ['ashlar', [3, { sy: 5 / 3 }]] : key === 'hornedStatue' ? ['chisel', [1.5]] : ['worn', [2]]); B.add(E.geo ? E.geo() : own ? clad2612(KIT.geometry(key, kind), ...own[1]) : KIT.geometry(key, kind), E.geo ? E.material() : own ? mat2612(own[0], '#ffffff', 0.9, { vertexColors: true }) : kitMaterial(kind), x, y, z, 0, ry, 0); }   // (TEX-2612: over the kit's colours: the gate in large stones, the statues cut with the chisel, the tubs weathered)
    for (const b of E.colliders || []) {
      const [bx, bz] = at(b.x, b.z), q = { type: 'box', x: bx, z: bz, hw: b.w / 2, hd: b.d / 2, rot: ry + (b.ry || 0), top: y + b.y + b.h, noStand: !!b.noStand, seeThrough: true };
      col(q); solids.push(q);
    }
    const sp = {};
    for (const [k, v] of Object.entries(E.spots || {})) { const [sx, sz] = at(v.p[0], v.p[2]); sp[k] = { ...W(sx, sz), y: y + v.p[1] }; }
    pieces.push({ name, x, z, ry, y: +y.toFixed(3), spots: sp });
    // an open spot before it (its front, +z turned), for an old save that stood where it stands
    { const [ox, oz] = at(0, (E.bounds?.[5] ?? 0.6) + 0.9); opens.push({ x: ox, z: oz }); }
  }
  // the moved dormitory's and tower's fronts (their doors' outsides)
  { const o = W(0, 0); for (const d of R.shutDoors || []) if (d.id === 'hall' || d.id === 's28') opens.push({ x: d.x - o.x, z: d.z - o.z, door: d.id }); }
  // (DESERTBITS-2112: behind the east coffin a slot 0.5 m wide to the rock's foot, too thin to walk: shut)
  const slot = pieces.find((p) => p.name === 'stoneCoffin' && p.x > 6); if (slot) { const q = { type: 'box', x: slot.x + 1.35, z: slot.z, hw: 0.45, hd: 1.62, rot: 0, top: slot.y + 1.5, noStand: true, seeThrough: true }; col(q); solids.push(q); }
  R.d4 = { pieces, solids, opens };
  Object.defineProperty(R.d4, 'physics', { value: physics, enumerable: false });   // (for d4SaneSpot; not part of the room's numbers)
}

// an old save standing inside one of D4's pieces, the moved hall or the moved tower: the nearest open ground round it
// (clear of every collider, 6 of 8 ways out), else the nearest of the pieces' open spots
export function d4SaneSpot(R, at, ox, oz) {
  if (!D4 || !R?.d4) return null;
  const x = at.x - ox, z = at.z - oz, P = R.d4.physics;
  const boxes = [...R.d4.solids, { x: HALL.x, z: HALL.z, hw: HALL.w / 2 + 0.5, hd: HALL.d / 2 + 0.5, rot: HALL.ry || 0 }, { x: BUNKHOUSE.x, z: BUNKHOUSE.z, hw: BUNKHOUSE.w / 2, hd: BUNKHOUSE.d / 2, rot: 0 }];
  const hit = (px, pz, m) => boxes.some((b) => inRot(b, px, pz, m));
  if (!hit(x, z, 0.45)) return null;
  const ok = (px, pz) => {
    if (hit(px, pz, 0.6) || COFFINS && Math.hypot(px - 4.1, pz + 0.2) < 1.6) return false;   // (DESERTBITS-2112: nor in the School door's own ground: he loaded and was inside)
    if (!P) return true;
    const wx = px + ox, wz = pz + oz, lo = P.groundAt(wx, wz), terr = P.terrain.heightAt(wx, wz);
    if (COFFINS && Math.hypot(x - 4.1, z + 1.6) < 6 && lo > 0.6) return false;   // (from the coffins' yard to the yard, not up on the rock round it)
    return lo > 0.1 && Math.abs(lo - terr) < 0.3 && !P.blockedAt(wx, wz, lo, 0.45);
  };
  for (let r = 0.8; r <= 10; r += 0.4) {
    let best = null, bd = Infinity;
    for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; if (!ok(px, pz)) continue; const d = Math.hypot(px - x, pz - z); if (d < bd) { bd = d; best = { x: px, z: pz }; } }
    if (best) return { x: ox + best.x, z: oz + best.z, a: at.a };
  }
  let best = null, bd = Infinity;
  for (const o of R.d4.opens) { const d = Math.hypot(o.x - x, o.z - z); if (d < bd) { bd = d; best = o; } }
  return best ? { x: ox + best.x, z: oz + best.z, a: at.a } : null;
}
