// DESERT-1812 D2 (docs/lba-maturity/DESERT-1812-D2.md): Kesh's lamps, its lattice and the wire south of the oasis's
// way, the kit's pieces (assets/poly/desert1812kit.json, DESERT-1812-KIT.md) on the original's spots (kesh.js
// KESH_LIGHTS). desert.js builds it before the island's batch merges: everything in that batch, one merge per material;
// the lamps' glass is the kit's `glass` slot (kitpack.js kitMaterial: userData.lamp315), so lightlamps.js puts it out by
// day and lights it by the hour, as the street lamps. ?desert1812=old: none of it.
import { DESERT1812KIT } from './oasisd1.js';
import { kitMaterial } from '../kitpack.js';
import { KESH_LIGHTS, HOUSES } from './kesh.js';
import { S36 } from './oasis.js';
import { WALLLINE, LATTICE } from '../desertline2312.js';

export function buildKeshD2(C) {
  if (!KESH_LIGHTS) return null;
  const { R, B, col, H, W } = C;
  const D = DESERT1812KIT.data();
  const out = (R.keshD2 = { pieces: [], lamps: [] });
  if (!D?.pieces) { console.warn('keshd2: the kit did not come; no lamps, lattice nor wire'); return out; }
  // a piece at (x, y, z) turned ry, its box colliders with it (the kit's frame: +z its front), as oasisd1.js places them
  const place = (name, x, y, z, ry, mirror = false, sx = 1) => {
    const E = D.pieces[name]; if (!E) return null;
    const m = (mirror ? -1 : 1) * sx, cs = Math.cos(ry), sn = Math.sin(ry);
    for (const kind of Object.keys(E.slots)) B.add(DESERT1812KIT.geometry(name, kind), kitMaterial(kind), x, y, z, 0, ry, 0, m, 1, 1);
    for (const k of E.colliders) {
      const kx = k.x * m;
      col({ type: 'box', x: x + kx * cs + k.z * sn, z: z - kx * sn + k.z * cs, hw: Math.abs(k.w) * sx / 2, hd: Math.abs(k.d) / 2, rot: ry + Math.sign(m) * (k.ry || 0), top: y + k.y + k.h, bottom: y + k.y, ...(k.noStand ? { noStand: true } : {}) });
    }
    out.pieces.push({ name, ...W(x, z), y, ry });
    const lamp = E.spots?.lamp || E.spots?.lampW;
    if (lamp) for (const s of [E.spots.lamp, E.spots.lampW, E.spots.lampE].filter(Boolean)) out.lamps.push({ name, ...W(x + s.p[0] * cs + s.p[2] * sn, z - s.p[0] * sn + s.p[2] * cs), y: y + s.p[1] });
    return E;
  };
  // set down: the original's bottom, or the ground under the piece's foot where that is lower (no piece in the air on our
  // smoother grid; a little into the ground instead)
  const down = (x, z, y, r = 0.35) => Math.min(y ?? Infinity, ...[[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].map(([dx, dz]) => H(x + dx, z + dz)));
  const L = KESH_LIGHTS;
  for (const [x, z, ry, y] of L.street) place('streetLampDouble', x, down(x, z, y, 0.45), z, ry);
  for (const [x, z] of L.posts) place('lanternPost', x, down(x, z, null, 0.38), z, 0);
  // the door lanterns: on the front wall's face, u along it from the door, 2.1 m over the floor; S36's at the kit's spot
  for (const q of L.doors) {
    if (q.s36) {
      const s = D.pieces.graniteHouse?.spots?.lantern; if (!s) continue;
      const cs = Math.cos(S36.ry), sn = Math.sin(S36.ry), sx = s.p[0] * (S36.mirror ? -1 : 1);
      place('doorLantern', S36.x + sx * cs + s.p[2] * sn, S36.y + 2.1, S36.z - sx * sn + s.p[2] * cs, S36.ry);
      continue;
    }
    const hd = HOUSES[q.house], cs = Math.cos(hd.ry), sn = Math.sin(hd.ry), lx = (hd.du ?? 0.6) + q.u, lz = hd.d / 2;
    place('doorLantern', hd.x + cs * lx + sn * lz, (hd.y ?? H(hd.x, hd.z)) + 2.1, hd.z - sn * lx + cs * lz, hd.ry);
  }
  // the lattice: the terrace's balustrade over the lane, the plaza's north edge; its corner pillar; the drying racks
  if (WALLLINE) {   // (WALLLINE-2312: in line, on their walls)
    for (const [x, z, ry, sx] of LATTICE.panels) place('latticePanel', x, H(x, z), z, ry, false, sx);
    for (const [x, z] of LATTICE.pillars) place('latticePillar', x, H(x, z), z, 0);
  } else for (const [x, z, ry, y] of L.panels) { const a = ry ? [0, 1] : [1, 0]; place('latticePanel', x, Math.min(y, H(x + a[0] * 0.9, z + a[1] * 0.9), H(x - a[0] * 0.9, z - a[1] * 0.9), H(x, z)) , z, ry); }
  if (!WALLLINE) for (const [x, z, ry, y] of L.pillars) place('latticePillar', x, down(x, z, y, 0.2), z, ry);
  for (const [x, z, ry, y] of L.racks) place('dryingRack', x, down(x, z, y, 0.6), z, ry);
  // the wire south of the oasis's way: each coil between its two X posts, its warning signs
  for (const [x, z, ry, y] of L.wire) place('wireRun', x, down(x, z, y, 1.4), z, ry);
  for (const [x, z, ry, y] of L.signs) place('warnSign', x, down(x, z, y, 0.15), z, ry);
  return out;
}
