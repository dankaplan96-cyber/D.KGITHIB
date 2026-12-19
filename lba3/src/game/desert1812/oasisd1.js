// DESERT-1812 D1 (docs/lba-maturity/DESERT-1812-D1.md): the oasis's pieces that are not the pool's own: the original's
// torch posts with the log (the kit's torchGate) at the pool's north end, the granite house S36 (the kit's graniteHouse)
// on our old pool's ground with its keyhole door shut ("Locked.": no room behind it yet), the pool's water and mud as
// meshes of its outline, and an old save standing where the oasis's things stand now (R.saneSpot). desert.js builds it,
// before the island's batch is merged; the plan's numbers are desert1812/oasis.js's. `?desert1812=old`: none of it.
import * as THREE from 'three';
import { kitMaterial } from '../kitpack.js';
import { roomOcc, occCollider } from '../roomocc.js';
import { quiet613 } from '../doors613.js';
import { KESH_D2 } from './kesh.js';
import { OASIS_D1, OASIS, POOL, poolSdX, poolOut, poolRim, TORCH_GATE, S36, PUMP, PUMP_TANK, PIPE_J, OLD_POOL } from './oasis.js';

// the kit (assets/poly/desert1812kit.json, DESERT-1812-KIT.md), fetched with the desert (props613.js kitsFor613)
// (DESERT-1812 D5a: one wiring of the kit, desert1812plan.js's, as the cloud asked; these names stay for D1/D2's readers)
export { KEY1812K, DESERT1812K_URL as DESERT1812KIT_URL, DESERT1812K_KIT as DESERT1812KIT } from '../desert1812plan.js';
import { DESERT1812K_KIT as DESERT1812KIT } from '../desert1812plan.js';

// the pool's surface (off 0: the full water) or its mud (off 0.7) as a mesh in the x-z plane round the pool's middle:
// a 0.4 m grid inside the outline grown by off, its edge vertices put on the outline. The water's uv carries how near
// the rim each point is (oldwater.js's rim fade reads length(uv - 0.5) * 2: 1 at the edge, 0.86 at 0.84 m in)
export function poolGeometry(off = 0, fade = true) {
  const S = 0.4, xs = [], zs = [];
  for (let i = 0; i < POOL.length; i += 2) { xs.push(POOL[i]); zs.push(POOL[i + 1]); }
  const x0 = Math.min(...xs) - off - 0.8, x1 = Math.max(...xs) + off + 0.8, z0 = Math.min(...zs) - off - 0.8, z1 = Math.max(...zs) + off + 0.8;
  const nx = Math.ceil((x1 - x0) / S) + 1, nz = Math.ceil((z1 - z0) / S) + 1;
  const vid = new Int32Array(nx * nz).fill(-1), pos = [], uv = [], idx = [];
  const vert = (i, j) => {
    const k = j * nx + i; if (vid[k] >= 0) return vid[k];
    let x = x0 + i * S, z = z0 + j * S;
    const s = poolSdX(x, z) - off;
    if (s > 0) { const [gx, gz] = poolOut(x, z); x -= gx * s; z -= gz * s; }   // (onto the edge)
    const rr = Math.min(1, Math.max(0, 1 + Math.min(0, s) / 6));
    vid[k] = pos.length / 3; pos.push(x - OASIS.x, 0, z - OASIS.z); uv.push(fade ? 0.5 + rr / 2 : 0.5, 0.5);
    return vid[k];
  };
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    if (poolSdX(x0 + (i + 0.5) * S, z0 + (j + 0.5) * S) - off >= 0) continue;
    const a = vert(i, j), b = vert(i + 1, j), c = vert(i, j + 1), d = vert(i + 1, j + 1);
    idx.push(a, c, b, b, c, d);   // (facing up)
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, k) => (k % 3 === 1 ? 1 : 0)), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeBoundingSphere();
  return g;
}

// C: { R, B, col, H, W, group, physics, ox, oz } (desert.js's, before B.build)
// (DESERT-1812 D2: S36 is Tarra's house now, kesh.js HOUSES[2]: desert.js lists its door with the other houses'
//  ('kesh-house2', R.houseDoors and R.shutDoors) from the kit's door face; the quiet door 'kesh-s36' goes)
export function s36DoorSpots() {
  const E = DESERT1812KIT.data()?.pieces?.graniteHouse; if (!E) return null;
  const at = (k) => { const s = E.spots?.[k]; if (!s) return null; const cs = Math.cos(S36.ry), sn = Math.sin(S36.ry), sx = s.p[0] * (S36.mirror ? -1 : 1);
    return { x: S36.x + sx * cs + s.p[2] * sn, y: S36.y + s.p[1], z: S36.z - sx * sn + s.p[2] * cs }; };
  const face = at('doorFace'), stand = at('door');
  return face ? { face, stand } : null;
}
export function buildOasisD1(C) {
  if (!OASIS_D1) return null;
  const { R, B, col, H, W, physics, ox, oz } = C;
  const out = (R.oasisD1 = { cols: [], kit: false, pieces: [] });
  const D = DESERT1812KIT.data();
  const camVol = (c, name) => occCollider(roomOcc(R, physics.terrain), c, { name });
  // a kit piece at (x, y, z) turned ry, its box colliders with it (the kit's frame: +z its front; three.js's turn)
  // (mirror: the piece's left and right swapped, its x × −1, before the turn: S36's door at the east end, as the original's)
  const place = (name, x, y, z, ry, mirror = false) => {
    const E = D?.pieces?.[name]; if (!E) return null;
    const m = mirror ? -1 : 1;
    for (const kind of Object.keys(E.slots)) B.add(DESERT1812KIT.geometry(name, kind), kitMaterial(kind), x, y, z, 0, ry, 0, m, 1, 1);
    const cs = Math.cos(ry), sn = Math.sin(ry);
    for (const k of E.colliders) {
      const kx = k.x * m;
      const c = col({ type: 'box', x: x + kx * cs + k.z * sn, z: z - kx * sn + k.z * cs, hw: Math.abs(k.w) / 2, hd: Math.abs(k.d) / 2, rot: ry + m * (k.ry || 0), top: y + k.y + k.h, bottom: y + k.y, ...(k.noStand ? { noStand: true } : {}) });
      out.cols.push(c);
      if (k.noStand && k.h >= 4) camVol(c, 'oasisd1 ' + name);   // (the house's walls)
    }
    out.pieces.push({ name, x, y, z, ry });
    return E;
  };
  const spot = (E, P, k) => { const s = E?.spots?.[k]; if (!s) return null; const cs = Math.cos(P.ry), sn = Math.sin(P.ry), sx = s.p[0] * (P.mirror ? -1 : 1);
    return { x: P.x + sx * cs + s.p[2] * sn, y: P.y + s.p[1], z: P.z - sx * sn + s.p[2] * cs }; };

  // the torch posts and the log at the pool's north end (the original's 0.85 m: our ground there, the original's)
  const tg = { ...TORCH_GATE, y: H(TORCH_GATE.x, TORCH_GATE.z) };
  const G = place('torchGate', tg.x, tg.y, tg.z, tg.ry);
  // the granite house on the original's floor level, its keyhole door in the north wall; shut (no room behind it yet: D2
  // gives it its house), so the generic "Locked." answers from before the leaf (story/prologue.js). DOORS-613's list, not
  // R.shutDoors: the goods and plants seed from that one (dress139world.js, nature142world.js), and a door more there
  // would move them all over the island
  const Hs = place('graniteHouse', S36.x, S36.y, S36.z, S36.ry, S36.mirror);
  const face = spot(Hs, S36, 'doorFace'), stand = spot(Hs, S36, 'door');
  if (face) {
    const fx = Math.sin(S36.ry), fz = Math.cos(S36.ry), dx = face.x + fx * 0.5, dz = face.z + fz * 0.5;
    out.door = { id: 'kesh-s36', ...W(dx, dz), y: S36.y, ry: S36.ry };
    if (!KESH_D2) quiet613(R, out.door.id, out.door.x, out.door.z, out.door.y);   // (DESERT-1812 D2: Tarra's door, 'kesh-house2')
    out.stand = { ...W(stand.x, stand.z), a: S36.ry + Math.PI };   // (where he stands to go in, facing the leaf)
  }
  out.kit = !!(G && Hs);
  if (!out.kit) console.warn('oasisd1: the kit did not come; the pool, the pump and the hooks are laid, the torch posts and the house are not');

  // ---------------------------------------------------------------- an old save where the oasis's things stand now
  // (in the house: before its door; on our old pool's ground: on the new pool's bank by the jar's spot; in the new
  //  pool's water, or in the pump's, the tank's, the posts' or the house's stone: out to the nearest free sand)
  const solid = out.cols;
  const inSolid = (lx, lz, m) => solid.some((c) => { const dx = lx + ox - c.x, dz = lz + oz - c.z, cs = Math.cos(c.rot || 0), sn = Math.sin(c.rot || 0);
    return Math.abs(dx * cs - dz * sn) < c.hw + m && Math.abs(dx * sn + dz * cs) < c.hd + m; });
  const inPump = (lx, lz, m) => Math.abs(lx - PUMP.x) < 1.6 + m && Math.abs(lz - PUMP.z) < 1.6 + m || Math.hypot(lx - PUMP_TANK.x, lz - PUMP_TANK.z) < 1.3 + m
    || (Math.abs(lx - PUMP.x - 2.45) < 0.55 + m && Math.abs(lz - PUMP.z - 0.5) < 0.45 + m);
  const free = (lx, lz) => !inSolid(lx, lz, 0.55) && !inPump(lx, lz, 0.5) && poolSdX(lx, lz) > 0.2 && Math.hypot(lx - PIPE_J.x, lz - PIPE_J.z) > 0.8
    && !physics.blockedAt(lx + ox, lz + oz, H(lx, lz), 0.45);
  const near = (lx, lz) => { for (let r = 0.75; r <= 8; r += 0.5) for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, x = lx + Math.cos(a) * r, z = lz + Math.sin(a) * r; if (free(x, z)) return { x, z }; } return null; };
  out.saneSpot = (at) => {
    const lx = at.x - ox, lz = at.z - oz;
    if (stand && inSolid(lx, lz, 0.45) && Math.hypot(lx - S36.x, lz - S36.z) < 6) return { ...out.stand };
    const mine = KESH_D2 && Number.isFinite(at.loadFloor) && Math.abs(at.loadFloor - H(lx, lz)) <= 0.5;   // (DESERT-1812 D2: a save on the town's ground there now, kept)
    if (!mine && Math.hypot(lx - OLD_POOL.x, lz - OLD_POOL.z) < 10.5) { const e = R.oasisEdge; return e ? { x: e.x, z: e.z, a: e.a ?? at.a } : null; }
    if (poolSdX(lx, lz) < 0.2) { const p = poolRim(Math.atan2(lz - OASIS.z, lx - OASIS.x), 0.8), q = free(p.x, p.z) ? p : near(p.x, p.z); return q ? { ...W(q.x, q.z), a: at.a } : null; }
    if (inSolid(lx, lz, 0.45) || inPump(lx, lz, 0.4)) { const q = near(lx, lz); return q ? { ...W(q.x, q.z), a: at.a } : null; }
    return null;
  };
  return out;
}
