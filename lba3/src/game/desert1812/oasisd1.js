// DESERT-1812 D1 (docs/lba-maturity/DESERT-1812-D1.md): the oasis's pieces that are not the pool's own: the original's
// torch posts with the log (the kit's torchGate) at the pool's north end, the granite house S36 (the kit's graniteHouse)
// on our old pool's ground with its keyhole door shut ("Locked.": no room behind it yet), the pool's water and mud as
// meshes of its outline, and an old save standing where the oasis's things stand now (R.saneSpot). desert.js builds it,
// before the island's batch is merged; the plan's numbers are desert1812/oasis.js's. `?desert1812=old`: none of it.
import * as THREE from 'three';
import { kitMaterial } from '../kitpack.js';
import { FIX2312 } from '../desertfix2312.js';
import { roomOcc, occCollider } from '../roomocc.js';
import { quiet613 } from '../doors613.js';
import { KESH_D2 } from './kesh.js';
import { OASIS_D1, OASIS, POOL, poolSdX, poolOut, poolRim, TORCH_GATE, S36, PUMP, PUMP_TANK, PIPE_J, OLD_POOL } from './oasis.js';
import { pm, TILE } from '../kit.js';
import { textures } from '../../engine/textures.js';
import { DL2112 } from '../desertleft2112.js';
import { granite2212 } from '../deserthouses2212.js';   // (DESERTHOUSES-2212: S36's walls, bands and window; ?deserthouses2212=old)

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

// DESERTLEFT-2112 (?desertleft2112=old(-mud): as before): the pool's dry bed, desert.js's mud (poolGeometry(0.7), one
// flat brown, pm('#8a6a48', 1), the only user of that material), given a calm mud look on its own material:
//   the island's own trodden-dirt texture (textures().dirt, the paths' tile, 3 m) on world-metre UVs, divided by its
//   mean colour and mixed in at 45 %: only its grain shows, the tone stays the story's (desert.js R.oasis.setLevel sets
//   this material's colour exactly as before: dry #9a7a52, wet #6a5a3a);
//   a vertex-colour shading over it: up to 20 % darker toward the bed's middle, where the water stood last, a paler crust
//   (10 %) along its rim, and a broad, faint mottle (2.6 m and 1.1 m, ±5 %). No pattern finer than the texture's own grain.
// It now takes the palms' shadows as the sand round it does. Found by its material, renamed 'oasis mud'.
const MUD_MEAN = new Map();
function texMean(t) {   // (the texture's mean colour in linear light, as 1 / mean per channel: dometex.js's rule)
  if (MUD_MEAN.has(t)) return MUD_MEAN.get(t);
  let k = [1, 1, 1];
  try {
    const c = t.image, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, m = [0, 0, 0];
    const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    for (let i = 0; i < d.length; i += 16) for (let j = 0; j < 3; j++) m[j] += lin(d[i + j]);
    const n = d.length / 16; k = m.map((v) => n / v);
  } catch { /* (no canvas: the texture's grain at its own strength, k 1) */ }
  MUD_MEAN.set(t, k);
  return k;
}
const hash2 = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
function vnoise(x, z) {   // (value noise, 0..1, smooth)
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash2(i, j), b = hash2(i + 1, j), c = hash2(i, j + 1), d = hash2(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function mudLook(group) {
  const old = pm('#8a6a48', 1), mud = group.children.find((m) => m.isMesh && m.material === old);
  if (!mud) return null;
  const g = mud.geometry, ps = g.attributes.position, n = ps.count, uv = new Float32Array(n * 2), col = new Float32Array(n * 3);
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < n; i++) {
    const x = OASIS.x + ps.getX(i), z = OASIS.z + ps.getZ(i), sd = poolSdX(x, z);
    uv[i * 2] = x / TILE.dirt; uv[i * 2 + 1] = z / TILE.dirt;
    const deep = sm(0, -5, sd), crust = 1 - sm(0, 1.0, Math.abs(sd + 0.3));   // (deep: 0 at the water's edge, 1 at 5 m in; crust: a 1 m band along the rim)
    const mott = (vnoise(x / 2.6 + 11, z / 2.6) - 0.5) * 0.07 + (vnoise(x / 1.1, z / 1.1 + 7) - 0.5) * 0.035;
    const k = (1 - 0.2 * deep) * (1 + 0.1 * crust) * (1 + mott);
    col[i * 3] = k * 1.01; col[i * 3 + 1] = k; col[i * 3 + 2] = k * 0.98;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const map = textures().dirt, K = texMean(map);
  const m = new THREE.MeshStandardMaterial({ color: old.color.clone(), roughness: 1, map, vertexColors: true });
  m.name = 'oasis mud';
  const base = THREE.Material.prototype.onBeforeCompile, key = THREE.Material.prototype.customProgramCacheKey;
  m.onBeforeCompile = function (sh, r) {
    base.call(this, sh, r);   // (the world's own hooks first: depthlook.js)
    sh.uniforms.uMudK = { value: new THREE.Vector3(...K) };
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uMudK;')
      .replace('#include <map_fragment>', '#ifdef USE_MAP\n  diffuseColor.rgb *= mix(vec3(1.0), texture2D(map, vMapUv).rgb * uMudK, 0.45);\n#endif');
  };
  m.customProgramCacheKey = function () { return key.call(this) + '|mud2112'; };
  mud.material = m; mud.name = 'oasis mud'; mud.receiveShadow = true;
  return mud;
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
  if (DL2112.mud) out.mud = mudLook(C.group);   // (DESERTLEFT-2112: the dry bed's calm mud look)
  const D = DESERT1812KIT.data();
  const camVol = (c, name) => occCollider(roomOcc(R, physics.terrain), c, { name });
  let ours = false;   // (DESERTHOUSES-2212 drew S36's house: its cornice has a top of its own; its door frame is the kit's, open at the corners)
  // a kit piece at (x, y, z) turned ry, its box colliders with it (the kit's frame: +z its front; three.js's turn)
  // (mirror: the piece's left and right swapped, its x × −1, before the turn: S36's door at the east end, as the original's)
  const place = (name, x, y, z, ry, mirror = false) => {
    const E = D?.pieces?.[name]; if (!E) return null;
    const m = mirror ? -1 : 1;
    if (name === 'graniteHouse') ours = granite2212(B, x, y, z, ry, m);
    if (!(name === 'graniteHouse' && ours)) for (const kind of Object.keys(E.slots)) B.add(DESERT1812KIT.geometry(name, kind), kitMaterial(kind), x, y, z, 0, ry, 0, m, 1, 1);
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
  if (Hs && FIX2312('tarra')) B.add(houseGaps(!ours), kitMaterial('stone'), S36.x, S36.y, S36.z, 0, S36.ry, 0);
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

// (DESERTFIX-2312: the two places graniteHouse leaves open (tools/blender/desert1812kit_poly.py: HW 4.05, D 2.45, H 3.2, the
//  door's axis 2.9): the cornice's top, a flat ring from the parapet's inner line out to its edge; and the door frame's two
//  upper corners, which the frame's strip cuts across: a teal triangle just behind it in each (S36 stands mirrored: −x). 10 triangles;
//  ring false: the corners alone, for the new house, which has the same frame and a closed cornice)
function houseGaps(ring = true) {
  const S = DESERT1812KIT.geometry('graniteHouse', 'stone'), sp = S.attributes.position, sn = S.attributes.normal, sc = S.attributes.color;
  const tint = (is) => { let k = 0; while (k < sp.count - 1 && !is(k)) k++; return [sc.getX(k), sc.getY(k), sc.getZ(k)]; };
  const pale = tint((k) => sn.getY(k) < -0.9 && Math.abs(sp.getY(k) - 3.2) < 0.01), teal = tint((k) => sn.getZ(k) > 0.9 && Math.abs(sp.getZ(k) - 2.48) < 0.005 && sp.getY(k) > 2.9);
  const P = [], N = [], C = [], I = [];
  if (ring) for (const [x, z] of [[-4.17, -2.57], [4.17, -2.57], [4.17, 2.57], [-4.17, 2.57], [-3.85, -2.25], [3.85, -2.25], [3.85, 2.25], [-3.85, 2.25]]) { P.push(x, 3.34, z); N.push(0, 1, 0); C.push(...pale); }
  if (ring) for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; I.push(i, i + 4, j, j, i + 4, j + 4); }
  for (const [x, y] of [[-2.1, 3], [-2.6, 3], [-2.1, 2.5], [-3.7, 3], [-3.7, 2.5], [-3.2, 3]]) { I.push(P.length / 3); P.push(x, y, 2.47); N.push(0, 0, 1); C.push(...teal); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
  return g;
}
