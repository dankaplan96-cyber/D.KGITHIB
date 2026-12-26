// #68 (ORDER-89): Principal Island, twelve years on, in our own design. A walkable BLOCKOUT behind ?principal68=1
// (off by default: without it nothing reaches the island; the region is registered either way, so a save made on it
// still loads, as BU-70's room). Scale and feel from ORDER-81's numbers (tools/testlab/ref-principal.json: the
// original's scenes are 55 m squares, the Library ~47 x 55 m with two floors, the tavern 14 x 15 m, the quays at the
// waterline) and the local agent's visit; nothing is taken from the original's files. Not the original's map: its
// places, re-laid on one island the size of Citadel's town, the way a player remembers them.
//
// The island (local metres, +z south; the ferry comes in from the south):
//   Port-Belooga's quays    the south shore, a straight stone quay at 1 m with the ferry pier; the harbour office
//   the old town            two terraces (3 m, 5 m) of thatched stone houses; the tavern (a door) on the lower one
//   the Library             the west terrace (6.5 m), its gardens in front (benches, beds, a pond); a door
//   FunFrock's old HQ       the north-east hill (10 m), fenced, its gate shut: the Project's heat stack beside it
//   the old grounds         the army's old grounds below the hill (3.5 m): its tank traps are planters now
//   the shore ruins         the east shore: broken walls and a carved stone arch, older than anyone remembers
//   the west landing        fields, a fence, a small pier and a cottage
//
// CONTRACT
//   P68 (the switch), P68_AT (the island's origin, world), P68_ROOMS ({ p68_tavern, p68_library }: the rooms' centres)
//   buildP68(scene, physics) → { p68: R, p68_tavern: R, p68_library: R }   (regions.js: one lazy group)
//   P68_PIER { x, z, landing: { x, z, a } }   world: the ferry's stop (travel.js, only with the switch)
import * as THREE from 'three';
import { Terrain } from '../engine/terrain.js';
import { textures, cloneTex } from '../engine/textures.js';
import { smoothstep, distToSegment } from '../engine/math.js';
import { quietRock } from './quietrock.js';
import { skyTinted } from '../engine/lightsky.js';
import { Batch, pm, cached, lathe, cyl, bbox } from './kit.js';
import { RoomBuilder } from './interiors.js';
import { ROOMS161, library161, library161End } from './rooms161b.js';   // (ROOMS-161b: the Library at LBA1 scene 10's size; ?rooms161=old as before)
import './text/principal68.js';
import { W260 } from '../engine/water260.js';
import { SWEEP318 } from '../engine/sweep318.js';
import { dressS1, S1_HOUSES, S1_FLATS_OF } from './principal68s1.js';
import { P68S4 } from './principal68s4.js';
import { P68S5, hills5 } from './principal68s5.js';
import { dressS3 } from './principal68s3.js';
import { S7_ON, S7B_ON, s7PathAt } from './principal68s7.js';   // (stage 7: the lanes and the market's paving, painted)
import { s7bWearAt, s7bPaveAt, s7bGreenAt } from './principal68s7b.js';   // (stage 7b: the worn band round the floors of stones; the bowling green's turf)
import { dressS2, tavernS2, libraryS2, lockS2, embassyRoom } from './principal68s2.js';
import { HQ613, gateLeaves, hqRoom } from './hq613.js';   // (HQ-613: the old headquarters' gate opens late; the guardroom behind it)
import { CLUTTER613 } from './clutter613.js';   // (CLUTTER-613: the old grounds' tank's collider; ?clutter613=old)
import { BAKE68, VC68, tankGeo68, blobs68 } from './bake68.js';   // (BAKE-68: the tank on its cart, contact shadows; ?bake68=old)
import { dressHeat17 } from './heat17.js';   // (CH17-HEAT: the copper heat line's three breaks, the row's posts and panes; ?ch1718=old none)
import { CP18 } from './ch1718polish.js';   // (CH1718-POLISH: the Library's bed marks; ?ch1718polish=old)
import { CH1718, CH18 } from './ch1718.js';   // (CH18-TRIAL: ?ch18=old)
import { books17, hook17, file17 } from './evidence17.js';   // (CH17-EVIDENCE: the Library's three books, the guard's half on Tull's sentry box, the file on the council's table; ?ch1718=old none)
import { ST1512, tones1512 } from './stone1512.js';   // (STONE-1512: the new ground in this island's tones; ?stone1512=old)
import { relief1512, physicsClear } from './ground1512.js';
import { stall17, list17 } from './restore17.js';   // (CH17-RESTORE: the market stall on the old grounds, the new list on the council's table; ?ch1718=old none)
import { fest18, festLib18 } from './fest18.js';   // (CH18-FEST: the market's two more stalls and its flags, the Library warmed; ?ch18=old none)
import { benches18 } from './trial18.js';   // (CH18-TRIAL: the hall's second row of public benches, from the trial's morning; ?ch18=old none)
import { DORANBOAT2112 } from './desertown2112.js';   // (DORANBOAT-2112: the ferry at the pier the one model; ?doranboat2112=old)
import { geo613, mat613 } from './props613.js';
import { KEY141 } from './vehicles141.js';
import { mooredFerry2112 } from './ferry2112.js';
import { V2212, DORAN2212, doranFloor } from './vehicles2212.js';   // (VEHICLES-2212: Doran's old boat; ?vehicles2212=old-dorans)
import { STRAIGHT } from './straight2412.js';   // (?straight2412=old)
import { POSTS } from './posts2612.js';   // (POSTS-2612; ?posts2612=old)

// (stage 6, step 4: the island is ON by default; `?principal68=old` is the game without it, as it was. '1' and 'any'
//  still mean what they did, so old links work.)
export const P68 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('principal68') !== 'old'; } catch { return false; } })();
// (ORDER-91: the ferry runs from chapter 8 on, the families' refuge; ?principal68=any opens it in any chapter, for a review)
export const P68_ANY = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('principal68') === 'any'; } catch { return false; } })();
// #68 stage 1 (layout and houses, PRINCIPAL-68-PLAN.he.md): the blockout's white boxes become Citadel's kit (architecture.js
// houses, stone terraces, the quay and pier, the Library's portico, FunFrock's dark headquarters). Only with the island's
// switch; `&p68s1=old` keeps the blockout as it was (the A/B)
export const P68S1 = P68 && (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('p68s1') !== 'old'; } catch { return true; } })();
// #68 stages 1–2 (the kits placed, the streets, gardens, interiors and the night: principal68s2.js). Only with the island's
// switch and stage 1's houses; `&p68s2=old` leaves the island as stage 1 built it (the A/B)
export const P68S2 = P68S1 && (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('p68s2') !== 'old'; } catch { return true; } })();
// #68 stage 3 (people, the lawns between the houses, the west landing's pier: principal68s3.js). Only with the island's
// switch and stage 2; `&p68s3=old` leaves the island exactly as stage 2 built it (the A/B)
export const P68S3 = P68S2 && (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('p68s3') !== 'old'; } catch { return true; } })();
export const P68_AT = { x: 5200, z: -2400 };
export const P68_ROOMS = { p68_tavern: { x: 5800, z: -2400 }, p68_library: { x: 5900, z: -2400 }, p68_lock: { x: 6000, z: -2400 }, p68_embassy: { x: 6100, z: -2400 }, p68_hq: { x: 6200, z: -2400 } };   // (ORDER-91: + the locksmith's shop)
// ORDER-91 (the user: "bigger"): the island ×1.5 — the places' positions, the coast and the terraces scale, the
// buildings keep their sizes (people's scale), the old town gets more houses and the quarters more open ground between
const K = 1.5;
// (stage 2, the user 7.12: the sea as Citadel's — its surface at 0, so the water is as deep where it stops him (physics.js
//  WATER_FLOOR −0.35 m: 0.35 m of water, where the blockout's sea at −0.2 gave 0.15 m))
const SEA_Y = P68S2 ? 0 : -0.2, SIZE = 360, SEGS = 180;
const QUAY = { x0: -69, x1: 54, z: 78, y: 1.0 };                       // the stone quay's edge (the sea south of it)
const PIER = { x: -6, z0: 78, z1: 93, hw: 2.2, y: 1.0 };                // the ferry's pier, out from the quay
const TAV = { x: 3, z: 18, w: 10, d: 8, h: 3.8 };
const LOCK = { x: -24, z: 30, w: 7, d: 6, h: 3.4 };   // (ORDER-91: the locksmith's shop, its door to the south)
const LIB = { x: -94, z: -45, w: 24, d: 14, h: 8.5 };
const HQ = { x: 60, z: -75, w: 26, d: 16, h: 9 };
const FENCE68 = { FX0: 27, FX1: 93, FZ0: -96, FZ1: -46.5, GATE: 63 };
export const P68_PLACES = { TAV, LOCK, LIB, HQ, FENCE68, QUAY, PIER };
export const P68_PIER = { x: P68_AT.x + PIER.x, z: P68_AT.z + PIER.z1 - 2.5, landing: { x: P68_AT.x + PIER.x, z: P68_AT.z + PIER.z0 - 3, a: Math.PI } };

// ------------------------------------------------------------------ the ground
// the terraces: [x0, z0, x1, z1, level m, ramp m] (a ramp no steeper than ~25 degrees: every terrace is walked onto)
const PLATS = [
  [-48, -6, 24, 34, 3.0, 9],     // the old town, lower terrace
  [-38, -18, 6, 8, 5.0, 8],      // the old town, upper terrace
  [-80, -42, -46, -6, 6.5, 12],  // the Library's terrace and gardens
  [20, -22, 66, 14, 3.5, 9],     // the old grounds
  [20, -64, 64, -30, 10.0, 16],  // FunFrock's hill
].map(([a, b, c, d, h, r]) => [a * K, b * K, c * K, d * K, h, r]);   // (ORDER-91: ×1.5)
const rectDist = (x, z, r) => Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - z, 0, z - r[3]));
function landAt(x, z) {
  if (x > QUAY.x0 && x < QUAY.x1 && z > QUAY.z) return -3;             // the harbour basin south of the quay
  const d = Math.hypot(x / (96 * K), z / (72 * K)) + 0.035 * Math.sin(x * 0.11 / K + 1) * Math.cos(z * 0.13 / K);
  let h = -3 + 4 * smoothstep(1.06, 0.94, d);                         // the coast: the sea floor to 1 m
  if (h > 0) for (const P of PLATS) h = Math.max(h, P[4] * (1 - smoothstep(0, P[5], rectDist(x, z, P))));
  return h;
}
// (stage 1: the old town's upper terrace and the Library's stand on stone walls, not grass banks: their edges on the
//  terrain's 2 m grid lines so the drop is one grid cell, hidden in the wall's body (principal68s1.js walls); where a path
//  crosses an edge its ramp stays, as before. And every house stands on its own floor, the ground under it eased to the
//  level before its door where it was within 1.2 m of it, as Citadel's houses (town.js flatsOf))
export const PLATS1 = [
  [-72, -9, 36, 51, 3.0, 9, 0], [-58, -28, 12, 12, 5.0, 8, 1], [-120, -64, -70, -10, 6.5, 12, 1], [30, -33, 99, 21, 3.5, 9, 0], [30, -96, 96, -45, 10.0, 16, 0],
];
export function rampAt(x, z) { let k = 0; for (const p of PATHS) { const d = distToSegment(x, z, p[0], p[1], p[2], p[3]); k = Math.max(k, smoothstep(p[4] + 4, p[4] + 1.5, d)); } return k; }
// (STRAIGHT-2412: FunFrock's hill reached past the coast: its 10 m top was cut off wherever the coast's height crossed 0, a
//  wall in 2 m teeth along the terrain's grid, and the railing ran on its straight line out over the sea. The hill's
//  height now eases in over the last 2-3 m of the coast (hillEdge), and the railing's sea side follows the brink (fenceSea))
const coast1 = (x, z) => -3 + 4 * smoothstep(1.06, 0.94, Math.hypot(x / (96 * K), z / (72 * K)) + 0.035 * Math.sin(x * 0.11 / K + 1) * Math.cos(z * 0.13 / K));
const hillEdge = (h) => smoothstep(0, 0.92, h);
function fenceSea() {   // from the west side's north end round to the east side: [x, z] points on the hill's full height
  const { FX0, FX1, FZ0 } = FENCE68, out = [];
  const ok = (x, z) => { for (let q = 0; q < 12; q++) if (coast1(x + Math.sin(q * Math.PI / 6) * 1.9, z + Math.cos(q * Math.PI / 6) * 1.9) < (x > 69 && x < 78 ? 0.6 : 0.92)) return false; return true; };   // (1.9 m in from where it starts to fall: the terrain's 2 m grid; behind the headquarters' corner tower a little nearer the brink, so he can walk between)
  for (let k = 0; k <= 16; k++) { const x = FX0 + (FX1 - FX0) * k / 16; let z = -50; while (z > FZ0 && ok(x, z - 0.1)) z -= 0.1; out.push([x, +Math.max(FZ0, z).toFixed(2)]); }
  return out;
}
function landAt1(x, z) {
  if (x > QUAY.x0 && x < QUAY.x1 && z > QUAY.z) return -3;
  const d = Math.hypot(x / (96 * K), z / (72 * K)) + 0.035 * Math.sin(x * 0.11 / K + 1) * Math.cos(z * 0.13 / K);
  let h = -3 + 4 * smoothstep(1.06, 0.94, d);
  const c = h;
  if (h > 0) for (const P of PLATS1) { const r = P[6] ? 2 + (P[5] - 2) * rampAt(x, z) : P[5]; h = Math.max(h, P[4] * (1 - smoothstep(0, r, rectDist(x, z, P))) * (STRAIGHT && P[4] === 10 ? hillEdge(c) : 1)); }
  return h;
}
let FLATS = null;
function heightS1(x, z) {
  let h = landAt1(x, z);
  FLATS ??= S1_FLATS_OF(landAt1);
  for (const f of FLATS) {
    const dx = x - f.x, dz = z - f.z, lx = f.c * dx - f.s * dz, lz = f.s * dx + f.c * dz;
    const e = Math.hypot(Math.max(Math.abs(lx) - f.hw, 0), Math.max(Math.abs(lz) - f.hd, 0));
    if (e >= 2.6) continue;
    const w = (1 - smoothstep(0, 2.6, e)) * smoothstep(1.2, 0.5, Math.abs(h - f.lvl));
    h += (f.lvl - h) * w;
  }
  if (S5G && h > 0.8) h += hills5(x, z) * smoothstep(0.8, 1.0, h);   // (stage 5: three hills on the lowland)
  return h;
}
const heightAt = (x, z) => (P68S1 ? heightS1(x, z) : landAt(x, z));

// the paths (paving in the town, trodden soil elsewhere): [x0, z0, x1, z1, half width, kind 0 soil / 1 paving]
const PATHS = [
  [-4, 50, -4, 28, 3.2, 1], [-4, 28, -20, 4, 2.6, 1], [-20, 4, -40, -4, 2.4, 1], [-40, -4, -60, -16, 2.6, 1],   // quay → town → Library
  [-4, 28, 30, 4, 2.6, 0], [30, 4, 42, -22, 2.4, 0], [42, -22, 42, -32, 2.6, 0],                               // town → the old grounds → the HQ's gate
  [-50, 44, -84, 24, 2.0, 0], [40, 44, 76, 14, 2.0, 0],   // (from the quay's ends: no soil crossing its paving; along the shore: the west landing, the east ruins)
].map(([a, b, c, d, w, k]) => [a * K, b * K, c * K, d * K, w, k]);   // (ORDER-91: ×1.5, the same widths)
function pathAt(x, z) { let s = 0, k = 0; for (const p of PATHS) { const d = distToSegment(x, z, p[0], p[1], p[2], p[3]); const v = smoothstep(p[4] + 0.8, p[4] - 0.4, d); if (v > s) { s = v; k = p[5]; } } return [s, k]; }
const S5G = P68S3 && P68S4 && P68S5;
const S4G = P68S3 && P68S4;   // (stage 4, principal68s4.js: the lowland's ground as lawn)
const S7G = S5G && S7_ON;     // (stage 7, principal68s7.js: lanes and paving in the ground's own paint)
const S7BG = S7G && S7B_ON;  // (stage 7b: worn earth and gravel under and round the floors' stones, not on a road)
const COL = { worn: new THREE.Color('#8a7658'), mown: new THREE.Color('#9cc464'), grass: new THREE.Color('#7f9a58'), grassDry: new THREE.Color('#a8a46a'), sand: new THREE.Color('#d8c49a'), rock: new THREE.Color('#8c8478'), pave: new THREE.Color('#b6aa94'), soil: new THREE.Color('#9a7c58') };
function colorFn(x, z, h, slope, c) {
  c.copy(COL.grass).lerp(COL.grassDry, 0.3 + 0.2 * Math.sin(x * 0.07) * Math.sin(z * 0.05));
  // (stage 4: the inland ground, level at 1 m, is lawn: it was half sand, and read as bare; the sand is the beach ring below it)
  if (S4G) { if (h < 0.99) c.lerp(COL.sand, smoothstep(0.99, 0.72, h)); } else if (h < 1.4) c.lerp(COL.sand, smoothstep(1.4, 0.6, h));
  if (slope > 0.8) c.lerp(COL.rock, smoothstep(0.8, 1.2, slope));
  const [s, k] = pathAt(x, z); if (s > 0) c.lerp(k ? COL.pave : COL.soil, s * 0.8);
  if (S7G) { const [s7, k7] = s7PathAt(x, z); if (s7 > s) c.lerp(k7 ? COL.pave : COL.soil, (s7 - s) * 0.8); }
  if (S7BG) { const p = s7bPaveAt(x, z); if (p > s) c.lerp(COL.pave, (p - s) * 0.8); const w = s7bWearAt(x, z) * (1 - Math.max(s, p)); if (w > 0) c.lerp(COL.worn, w * 0.6); const g = s7bGreenAt(x, z); if (g > 0) c.lerp(COL.mown, g * 0.75); }
}
function splatFn(x, z, h, slope, w) {
  w[0] = S4G ? smoothstep(0.72, 0.99, h) : smoothstep(0.9, 1.6, h); w[1] = 1 - w[0]; w[2] = smoothstep(0.85, 1.2, slope) * 1.5; w[3] = 0; w[4] = 0;
  const [s, k] = pathAt(x, z); if (s > 0) { if (k) w[4] = 2 * s; else w[3] = 1.6 * s; w[0] *= 1 - s; }
  if (S7G) { const [s7, k7] = s7PathAt(x, z); if (s7 > 0) { if (k7) w[4] = Math.max(w[4], 2 * s7); else w[3] = Math.max(w[3], 1.6 * s7); w[0] *= 1 - s7; w[1] *= 1 - s7 * 0.5; } }
  if (S7BG) { const p = s7bPaveAt(x, z); if (p > 0) { w[4] = Math.max(w[4], 2 * p); w[0] *= 1 - p; w[1] *= 1 - p * 0.5; } }
  if (S7BG) { const v = s7bWearAt(x, z) * (1 - Math.max(s, s7bPaveAt(x, z))); if (v > 0) { w[3] = Math.max(w[3], 1.3 * v); w[0] *= 1 - 0.85 * v; w[1] *= 1 - 0.5 * v; } }   // (trodden earth: no paving weight, so the roads' paving keeps its clean edges, path-ends.mjs EDGE)
  if (x > QUAY.x0 - 3 && x < QUAY.x1 + 3 && z > QUAY.z - 14) { const q = smoothstep(QUAY.z - 14, QUAY.z - 10, z) * smoothstep(QUAY.x0 - 3, QUAY.x0, x) * smoothstep(QUAY.x1 + 3, QUAY.x1, x); w[4] = Math.max(w[4], 2 * q); w[0] *= 1 - q; w[1] *= 1 - q; }   // the quay's paving
}

// ------------------------------------------------------------------ simple massing
const roofGeo = () => cached('p68roof', () => { const g = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1); g.rotateY(Math.PI / 4); g.translate(0, 0.5, 0); return g; });
const boxGeo = () => cached('p68box', () => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0));
const cylGeo = () => cached('p68cyl', () => new THREE.CylinderGeometry(1, 1, 1, 12).translate(0, 0.5, 0));

export function buildP68(scene, physics) {
  const ox = P68_AT.x, oz = P68_AT.z, Wd = (x, z, a) => ({ x: x + ox, z: z + oz, ...(a != null ? { a } : {}) });
  const { FZ1, GATE } = FENCE68;
  const group = new THREE.Group(); group.name = 'p68'; group.visible = false; group.position.set(ox, 0, oz); scene.add(group);
  const colliders = [], col = (c) => { const k = physics.add({ ...c, x: c.x + ox, z: c.z + oz }); colliders.push(k); return k; };
  const updaters = [], TX = textures();
  const terrain = new Terrain({ size: SIZE, segs: SEGS, heightFn: heightAt, colorFn, splatFn, textures: { ...TX, rock: TX.cliff, ...quietRock(TX.cliff, 'citadel') }, ground1512: ST1512 ? tones1512('p68') : null });
  group.add(terrain.mesh); physics.terrain.addPatch(terrain, ox, oz);
  const gy = (x, z) => terrain.heightAt(x, z);
  let sea68 = null;
  { // the sea
    const t = cloneTex(TX.sea); t.repeat.set(70, 70); t.wrapS = t.wrapT = THREE.RepeatWrapping;
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(1000, 1000), skyTinted(new THREE.MeshStandardMaterial({ map: t, color: '#d0fff0', emissive: '#70b8b8', emissiveMap: t, roughness: 0.25, metalness: 0.05 }), { emissive: true }));
    sea.rotation.x = -Math.PI / 2; sea.position.y = SEA_Y; sea.receiveShadow = true; group.add(sea); sea68 = sea;
    updaters.push((dt, time) => { t.offset.set(time * 0.006, time * 0.004); });
  }
  const B = new Batch(group);
  const M = { stone: pm('#c9bba0', 0.9), stoneDark: pm('#8d8272', 0.9), thatch: pm('#b8964e', 0.95), plaster: pm('#e6dcc6', 0.9), wood: pm('#7a5434', 0.85), slate: pm('#5a6068', 0.8), iron: pm('#55504a', 0.6, { metalness: 0.4 }), red: pm('#c0503c', 0.8), white: pm('#f2efe6', 0.8), green: pm('#5f8a44', 0.9), water: pm('#5fa8b8', 0.3), fence: pm('#6e6a62', 0.7) };
  // a block standing on the ground at (x, z): its collider (solid, not stood on unless `stand`)
  const block = (x, z, w, d, h, mat, { rot = 0, y = null, stand = false, solid = true } = {}) => {
    const y0 = y ?? Math.min(gy(x - w / 2, z - d / 2), gy(x + w / 2, z - d / 2), gy(x - w / 2, z + d / 2), gy(x + w / 2, z + d / 2), gy(x, z));
    B.add(boxGeo(), mat, x, y0, z, 0, rot, 0, w, h, d);
    if (solid) col({ type: 'box', x, z, hw: w / 2, hd: d / 2, rot, top: y0 + h, ...(stand ? {} : { noStand: true }) });
    return y0;
  };
  const house = (x, z, w, d, h, { rot = 0, roof = M.thatch, body = M.stone, door = 0 } = {}) => {
    const y0 = block(x, z, w, d, h, body, { rot });
    B.add(roofGeo(), roof, x, y0 + h, z, 0, rot, 0, w * 1.12, Math.max(w, d) * 0.42, d * 1.12);
    if (door) { const s = Math.sin(rot), c = Math.cos(rot); B.add(boxGeo(), M.wood, x + s * (d / 2 + 0.02), y0, z + c * (d / 2 + 0.02), 0, rot, 0, 1.2, 2.2, 0.12); }
    return y0;
  };

  // (stage 1: the quay and pier, the town's houses, the tavern and the locksmith, the Library and FunFrock's headquarters
  //  in Citadel's kit: principal68s1.js. The blockout's massing below only with &p68s1=old)
  const lights = [], LAMPS = [[-50, 74], [-24, 74], [12, 74], [40, 74], [-8, 56], [-14, 40], [-24, 22], [-40, 6], [-58, -2], [6, 30], [20, 24], [-74, -14]];
  const pathD = (x, z) => { let m = 1e9; for (const q of PATHS) m = Math.min(m, distToSegment(x, z, q[0], q[1], q[2], q[3]) - q[4] + 2.6); return m; };
  blobs68.begin();   // (BAKE-68: the props' contact shadows, one mesh made after the dressing: bake68.js)
  const TANK68 = BAKE68 && P68S1;   // (BAKE-68: the old grounds' water tank on its cart, in stage 1's merge (its vertex colours: no draw of its own))
  const S3 = P68S3 ? dressS3({ col, gy, colliders, ox, oz, pathD, LIB, TAV, LOCK, QUAY, seaY: SEA_Y }) : null;
  const S2 = P68S2 ? dressS2({ group, col, gy, lights, updaters, LIB, HQ, TAV, LOCK, QUAY, LAMPS, seaY: SEA_Y, paths: PATHS, FENCE68, pathD, s3: S3 }) : null;
  const S1 = P68S1 ? dressS1({ group, col, gy, QUAY, PIER, TAV, LOCK, LIB, HQ, FENCE68, houses: S1_HOUSES, SWEEP318, rampAt, fenceSea: STRAIGHT ? fenceSea() : null, plats: PLATS1, paths: PATHS, more: TANK68 ? (K) => { S2?.more?.(K); K.put(tankGeo68(), VC68(0.7), 87, gy(87, 9) - 0.01, 9); } : S2?.more, seaY: SEA_Y }) : null;
  // (CH17-HEAT: after stage 1, whose houses stage 2's hook listed; the line's colliders join the island's)
  const HEAT = CH1718 && S2?.joint ? dressHeat17({ group, col, gy, physics, ox, oz, joint: S2.joint, rows: S2.rows }) : null;
  if (HEAT) updaters.push((dt) => HEAT.update(dt, globalThis.game?.hero));
  const STALL = CH1718 && S2 ? stall17({ group, col, gy, ox, oz, updaters }) : null;   // (CH17-RESTORE: the stall the Esmer crews left half built)
  const FEST = CH18 && STALL ? fest18({ group, col, physics, gy, ox, oz, stall: STALL, updaters }) : null;   // (CH18-FEST: the market extended for the celebration, hidden until then)
  if (!P68S1) {
  // --- Port-Belooga's quays: the quay wall, the pier, bollards, crates, the harbour office, lifebuoys
  // (SWEEP-318: the quay's top 4 mm over the paving's ground and the pier's deck 8 mm over the quay where it rests on it:
  //  all three lay at 1.0 m and fought; drawn only, the colliders keep 1.0 m. ?sweep318=old: as before)
  const qL = SWEEP318 ? 0.004 : 0, pL = SWEEP318 ? 0.008 : 0;
  B.add(boxGeo(), M.stoneDark, (QUAY.x0 + QUAY.x1) / 2, -3 + qL, QUAY.z + 0.6, 0, 0, 0, QUAY.x1 - QUAY.x0, 3 + QUAY.y, 1.2);
  col({ type: 'box', x: (QUAY.x0 + QUAY.x1) / 2, z: QUAY.z + 0.6, hw: (QUAY.x1 - QUAY.x0) / 2, hd: 0.6, top: QUAY.y, bottom: -3 });
  B.add(boxGeo(), M.wood, PIER.x, PIER.y - 0.35 + pL, (PIER.z0 + PIER.z1) / 2, 0, 0, 0, PIER.hw * 2, 0.35, PIER.z1 - PIER.z0);
  col({ type: 'box', x: PIER.x, z: (PIER.z0 + PIER.z1) / 2, hw: PIER.hw, hd: (PIER.z1 - PIER.z0) / 2, top: PIER.y, bottom: -3 });
  for (const s of [-1, 1]) for (let zz = PIER.z0 + 2; zz < PIER.z1; zz += 4) { B.add(cylGeo(), M.wood, PIER.x + s * (PIER.hw - 0.2), -3, zz, 0, 0, 0, 0.18, 4.6, 0.18); }
  for (let xx = QUAY.x0 + 4; xx < QUAY.x1 - 2; xx += 9) if (Math.abs(xx - PIER.x) > 4) { B.add(cylGeo(), M.iron, xx, QUAY.y, QUAY.z - 0.3, 0, 0, 0, 0.22, 0.6, 0.22); col({ type: 'cyl', x: xx, z: QUAY.z - 0.3, r: 0.25, top: QUAY.y + 0.6, noStand: true }); }
  for (const [x, z, n] of [[-45, 70, 3], [21, 71, 2], [36, 68, 4]]) for (let i = 0; i < n; i++) block(x + (i % 2) * 1.3, z + Math.floor(i / 2) * 1.3, 1.2, 1.2, 1.1, M.wood);
  house(-45, 62, 9, 6, 3.6, { roof: M.slate, body: M.plaster, door: 1 });   // the harbour office (its door painted shut: an open question)
  for (const x of [-30, 9, 42]) { B.add(boxGeo(), M.white, x, QUAY.y, QUAY.z - 0.4, 0, 0, 0, 0.12, 1.2, 0.12); B.add(cylGeo(), M.red, x, QUAY.y + 0.9, QUAY.z - 0.48, Math.PI / 2, 0, 0, 0.35, 0.12, 0.35); }

  // --- the old town: thatched stone houses on two terraces; the tavern's door
  const TOWN = [[-40, 22, 7, 6, 3.2, 0.1], [-29, 27, 6, 6, 3.0, 0], [-16, 29, 7, 5, 3.4, -0.05], [12, 25, 6, 7, 3.0, 0.2], [17, 12, 6, 6, 3.2, -0.3], [-40, 8, 6, 7, 3.0, 0.15],
    [-31, -9, 7, 6, 3.4, 0], [-17, -13, 6, 6, 3.0, 0.1], [-2, -6, 6, 5, 3.2, -0.1], [-28, 4, 5, 5, 2.8, 0]];
  { // (ORDER-91: the old houses at ×1.5; then more, each kept only where it clears the paths, the houses and the tavern)
    const placed = TOWN.map(([x, z, w, d, h, r]) => [x * K, z * K, w, d, h, r]);
    const MORE = [[-60, 36, 6, 6, 3.0, 0.1], [-50, 46, 7, 5, 3.2, 0], [-36, 42, 6, 6, 3.4, -0.1], [-22, 46, 6, 5, 3.0, 0.05], [16, 44, 6, 6, 3.2, 0.2], [28, 34, 7, 6, 3.0, -0.15],
      [30, 22, 6, 6, 3.2, 0.1], [-62, 18, 6, 7, 3.0, 0], [-64, 4, 6, 6, 3.2, 0.2], [-50, -14, 6, 6, 3.0, -0.1], [-38, -22, 7, 5, 3.2, 0.05], [-2, -20, 6, 6, 3.0, 0.1], [6, -8, 6, 6, 3.2, -0.2], [-16, 30, 5, 5, 2.8, 0]];
    const clear = (x, z, w, d) => PATHS.every((p) => distToSegment(x, z, p[0], p[1], p[2], p[3]) > p[4] + Math.max(w, d) * 0.6 + 1.2)
      && placed.every(([a, b, w2, d2]) => Math.hypot(a - x, b - z) > (Math.max(w, d) + Math.max(w2, d2)) * 0.62 + 1.5)
      && Math.hypot(TAV.x - x, TAV.z - z) > 11 && Math.hypot(LOCK.x - x, LOCK.z - z) > 10;
    for (const H of MORE) if (clear(H[0], H[1], H[2], H[3])) placed.push(H);
    for (const [x, z, w, d, h, r] of placed) house(x, z, w, d, h, { rot: r });
  }
  const tavY = house(TAV.x, TAV.z, TAV.w, TAV.d, TAV.h, { roof: M.thatch, body: M.plaster, door: 1 });
  B.add(boxGeo(), M.wood, TAV.x + 2.4, tavY + 2.6, TAV.z + TAV.d / 2 + 0.3, 0, 0, 0, 1.6, 0.9, 0.08);   // the tavern's sign board (no words)
  { // ORDER-91: the locksmith's shop, a slate roof, a big iron key hung over the door as his sign
    const y = house(LOCK.x, LOCK.z, LOCK.w, LOCK.d, LOCK.h, { roof: M.slate, body: M.stone, door: 1 }), fz = LOCK.z + LOCK.d / 2 + 0.35;
    B.add(boxGeo(), M.iron, LOCK.x + 1.6, y + 2.75, fz, 0, 0, 0, 1.1, 0.12, 0.08);
    B.add(cylGeo(), M.iron, LOCK.x + 1.0, y + 2.6, fz, Math.PI / 2, 0, 0, 0.22, 0.08, 0.22);
    B.add(boxGeo(), M.iron, LOCK.x + 2.05, y + 2.55, fz, 0, 0, 0, 0.12, 0.22, 0.08);
  }
  // steps up to the upper terrace (a visible flight over the ramp)
  for (let i = 0; i < 6; i++) B.add(boxGeo(), M.stone, -30, gy(-30, 12 - i * 1.2) - 0.4, 12 - i * 1.2, 0, 0, 0, 4.2, 0.45, 1.25);
  }

  // --- the Library and its gardens (west terrace)
  if (!P68S1) {
  const libY = block(LIB.x, LIB.z, LIB.w, LIB.d, LIB.h, M.plaster);
  B.add(boxGeo(), M.slate, LIB.x, libY + LIB.h, LIB.z, 0, 0, 0, LIB.w + 1.2, 0.6, LIB.d + 1.2);
  B.add(roofGeo(), M.slate, LIB.x, libY + LIB.h + 0.6, LIB.z, 0, 0, 0, LIB.w * 0.8, 3.2, LIB.d * 0.9);
  for (const dx of [-9.6, -5.6, -2.0, 2.0, 5.6, 9.6]) { B.add(cylGeo(), M.white, LIB.x + dx, libY, LIB.z + LIB.d / 2 + 1.4, 0, 0, 0, 0.45, 6.4, 0.45); col({ type: 'cyl', x: LIB.x + dx, z: LIB.z + LIB.d / 2 + 1.4, r: 0.5, top: libY + 6.4, noStand: true }); }   // (the portico: the doorway between the middle two)
  B.add(boxGeo(), M.white, LIB.x, libY + 6.4, LIB.z + LIB.d / 2 + 1.4, 0, 0, 0, 16, 0.7, 1.6);
  B.add(boxGeo(), M.wood, LIB.x, libY, LIB.z + LIB.d / 2 + 0.02, 0, 0, 0, 2.4, 3.2, 0.14);   // the doors
  for (const [x, z] of [[LIB.x - 7, LIB.z + 18], [LIB.x + 7, LIB.z + 18], [LIB.x - 9, LIB.z + 12], [LIB.x + 9, LIB.z + 12]]) block(x, z, 3.2, 1.4, 0.5, M.green, { stand: true });   // flower beds
  for (const [x, z, r] of [[LIB.x - 3, LIB.z + 21, 0], [LIB.x + 3, LIB.z + 21, 0]]) block(x, z, 1.8, 0.5, 0.45, M.wood, { rot: r });                     // benches
  { const px = LIB.x, pz = LIB.z + 15, y = gy(px, pz); B.add(cylGeo(), M.stone, px, y, pz, 0, 0, 0, 2.6, 0.45, 2.6); B.add(cylGeo(), M.water, px, y + 0.05, pz, 0, 0, 0, 2.2, 0.42, 2.2); col({ type: 'cyl', x: px, z: pz, r: 2.6, top: y + 0.45, noStand: true }); }

  // --- FunFrock's old headquarters on the hill: shut, fenced; the Project's heat stack beside it
  const hqY = block(HQ.x, HQ.z, HQ.w, HQ.d, HQ.h, M.stoneDark);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) block(HQ.x + dx * (HQ.w / 2 - 1.5), HQ.z + dz * (HQ.d / 2 - 1.5), 4, 4, HQ.h + 3, M.stoneDark);
  B.add(boxGeo(), M.iron, HQ.x, hqY + 0.2, HQ.z + HQ.d / 2 + 0.05, 0, 0, 0, 4.2, 4.0, 0.2);   // its great door, shut
  // the fence round the hill top, a gate on the path (shut)
  const { FX0, FX1, FZ0 } = FENCE68;
  const fence = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0); const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, y = Math.min(gy(x0, z0), gy(x1, z1), gy(cx, cz)); B.add(boxGeo(), M.fence, cx, y, cz, 0, a, 0, 0.12, 2.2, L); col({ type: 'box', x: cx, z: cz, hw: 0.1, hd: L / 2, rot: a, top: y + 2.2, noStand: true }); };
  fence(FX0, FZ0, FX1, FZ0); fence(FX0, FZ0, FX0, FZ1); fence(FX1, FZ0, FX1, FZ1); fence(FX0, FZ1, GATE - 2, FZ1); fence(GATE + 2, FZ1, FX1, FZ1);
  { const y = gy(GATE, FZ1); if (!HQ613) B.add(boxGeo(), M.iron, GATE, y, FZ1, 0, 0, 0, 4.0, 2.4, 0.15); col({ type: 'box', x: GATE, z: FZ1, hw: 2, hd: 0.15, top: y + 2.4, noStand: true }); }
  { // ORDER-91: the old guard's sentry box beside the gate, its stripes faded (he stands before it)
    const x = GATE + 4.2, z = FZ1 + 1.6, y = gy(x, z);
    B.add(boxGeo(), M.white, x, y, z, 0, 0, 0, 1.6, 2.5, 1.5); B.add(boxGeo(), M.red, x, y + 2.5, z, 0, 0, 0, 1.9, 0.25, 1.8);
    for (let k = 0; k < 3; k++) B.add(boxGeo(), M.red, x, y + 0.4 + k * 0.7, z + 0.76, 0, 0, 0, 1.6, 0.22, 0.02);
    col({ type: 'box', x, z, hw: 0.85, hd: 0.8, top: y + 2.75, noStand: true });
  }
  { const x = 84, z = -60, y = gy(x, z); B.add(cylGeo(), M.iron, x, y, z, 0, 0, 0, 1.4, 20, 1.4); B.add(cylGeo(), M.red, x, y + 18, z, 0, 0, 0, 1.5, 0.8, 1.5); B.add(boxGeo(), M.iron, (x + HQ.x + HQ.w / 2) / 2, y + 3, z, 0, 0, 0, x - HQ.x - HQ.w / 2, 0.8, 0.8); col({ type: 'cyl', x, z, r: 1.5, top: y + 20, noStand: true }); }
  }

  // --- the old grounds: the tank traps are planters now, a water tank on wheels, two stalls
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = 45 + i * 9, z = -21 + j * 10, y = gy(x, z); B.add(boxGeo(), M.iron, x, y, z, 0, 0.785, 0, 0.3, 0.9, 2.0); B.add(boxGeo(), M.iron, x, y, z, 0, -0.785, 0, 0.3, 0.9, 2.0); blobs68.add(x, z, 1.05, 1.05, 0, 0.38); if (!P68S2) B.add(cylGeo(), M.green, x, y + 0.9, z, 0, 0, 0, 0.8, 0.5, 0.8); col({ type: 'cyl', x, z, r: 0.9, top: y + 1.4, noStand: true }); }
  // (CLUTTER-613: the tank lies along +z, z 9 to 13, 2.4 m across; its box lay across it, 4 m along x from z 7.7 to 10.3,
  // so its north half was walked through and the box stood 0.8 m clear of it at each side and 1.3 m at its south end)
  // (BAKE-68: on its cart, made above in stage 1's merge (bake68.js tankGeo68): its wheels, axles, end caps inside the same box)
  { const x = 87, z = 9, y = gy(x, z); if (!TANK68) B.add(cylGeo(), M.stoneDark, x, y + 0.6, z, Math.PI / 2, 0, 0, 1.2, 4, 1.2);
    else { blobs68.add(x, z + 2, 0.95, 2.15, 0, 0.42); for (const dz of [0.95, 3.05]) for (const s of [-1, 1]) blobs68.add(x + s * 0.97, z + dz, 0.16, 0.42, 0, 0.6); }
    // (BAKE-68 part 2: the cart's own footprint, no invisible bumps: the barrel with its caps, tap and drawbar (x ±0.63, z 0 to 4),
    //  each axle's pair of wheels (x ±1.1, 0.43 m either side of the axle, up to the tyres' tops); ?bake68=old: CLUTTER-613's box)
    if (TANK68) { col({ type: 'box', x, z: z + 2, hw: 0.63, hd: 2, top: y + 1.8, noStand: true }); for (const dz of [0.95, 3.05]) col({ type: 'box', x, z: z + dz, hw: 1.1, hd: 0.43, top: y + 0.85, noStand: true }); }
    else col(CLUTTER613 ? { type: 'box', x, z: z + 2, hw: 1.2, hd: 2, top: y + 1.8, noStand: true } : { type: 'box', x, z, hw: 2, hd: 1.3, top: y + 2.4, noStand: true }); }
  if (!P68S2) for (const [x, z] of [[39, 15], [54, 15]]) { block(x, z, 3.4, 1.6, 1.0, M.wood); B.add(boxGeo(), M.red, x, gy(x, z) + 2.4, z, 0, 0, 0, 3.8, 0.12, 2.2); }

  // --- the shore ruins (east): broken walls and a round arch of carved stone
  // (CLUTTER-613 part 6, the user 10.12: the 5 x 3 m wall at (105, 33) stood 0.3 m off a stage-5 house's corner by the
  //  lane and read as a plain box, not a ruin: left out; ?clutter613=old keeps it)
  for (const [x, z, w, h, r] of [[111, 9, 6, 2.2, 0.3], [118.5, 27, 4, 1.4, -0.2], ...(CLUTTER613 ? [] : [[105, 33, 5, 3.0, 1.2]]), [123, 15, 3, 1.0, 0.6]]) block(x, z, w, 0.9, h, M.stone, { rot: r });
  { const x = 115.5, z = 19.5, y = gy(x, z); const g = cached('p68arch', () => new THREE.TorusGeometry(2.6, 0.45, 6, 14, Math.PI)); B.add(g, M.stone, x, y, z, 0, 0.5, 0); for (const s of [-1, 1]) col({ type: 'cyl', x: x + Math.cos(0.5) * 2.6 * s, z: z - Math.sin(0.5) * 2.6 * s, r: 0.5, top: y + 1.2, noStand: true }); }

  // --- the west landing: fields, a fence, a small pier, a cottage
  if (!P68S1) house(-111, 45, 7, 6, 3.0, { rot: 0.4 });
  for (let i = 0; i < 6; i++) { if (POSTS && i === 2) continue; const x = -90 - i * 3, z = 54, y = gy(x, z); B.add(boxGeo(), M.wood, x, y, z, 0, 0, 0, 0.14, 1.1, 0.14); }
  { const x = -126, z = 39, y = gy(x, z); if (!P68S3) B.add(boxGeo(), M.wood, x - 5, 0.65, z, 0, 0.3, 0, 10, 0.3, 2.4);   // (stage 3: the pier's deck, posts and head are principal68s3.js's; this collider is its walk)
    col({ type: 'box', x: x - 5, z, hw: 5, hd: 1.2, rot: 0.3, top: 0.95, bottom: -3 }); void y; }
  // --- ORDER-91: lamps (lit at dusk and night by the lighting stages: lightsky.js, the light pool's gain): iron posts,
  // a warm glass globe each; their point lights are markers the light pool copies near the focus (lightpool.js)
  const glow = pm('#ffe2a8', 0.4, { emissive: '#ffb050', emissiveIntensity: 1.6 });
  if (!P68S2) for (const [x, z] of LAMPS) {   // (stage 2: the kit's lanterns stand on these spots, principal68s2.js)
    const y = gy(x, z);
    B.add(cylGeo(), M.iron, x, y, z, 0, 0, 0, 0.08, 3.2, 0.08); B.add(boxGeo(), M.iron, x, y + 3.15, z, 0, 0, 0, 0.5, 0.06, 0.5);
    B.add(cached('p68globe', () => new THREE.SphereGeometry(0.22, 10, 7)), glow, x, y + 2.95, z);
    col({ type: 'cyl', x, z, r: 0.14, top: y + 3.2, noStand: true });
    const l = new THREE.PointLight('#ffc070', 0, 11, 2); l.position.set(x, y + 2.95, z); l.userData.base = 1.4; group.add(l); lights.push(l);
  }
  // --- ORDER-91: Doran's old boat at the quay (chapter 8, until the families are in: story/p68.js setBoat)
  const boat = new THREE.Group(); boat.visible = false; group.add(boat);
  // (VEHICLES-2212: the kit's oldBoat, as long and as high out of the water as the three boxes; its floorboards over the sea)
  { const BB = new Batch(boat), bx = 18, bz = QUAY.z + 3.2, kb = V2212.dorans ? geo613(KEY141, 'oldBoat') : null;
    if (kb) for (const g of [kb, doranFloor()]) BB.add(g, mat613(), bx, DORAN2212.ride, bz);
    else { BB.add(boxGeo(), pm('#6a4a32', 0.85), bx, -0.4, bz, 0, 0, 0, 7.5, 1.1, 2.4); BB.add(boxGeo(), pm('#d8d0bc', 0.85), bx - 1.2, 0.7, bz, 0, 0, 0, 2.4, 1.2, 1.8);
    BB.add(cylGeo(), pm('#6a4a32', 0.85), bx + 1.8, 0.7, bz, 0, 0, 0, 0.07, 3.2, 0.07); }
    BB.build(); }
  // --- ORDER-91: the ferry tied up along the pier (as Desert Island's: a simple hull; the journey film flies its twin)
  const ferry = new THREE.Group(); ferry.position.set(PIER.x + PIER.hw + 1.9, SEA_Y - 0.5, PIER.z0 + 9); ferry.rotation.y = Math.PI / 2; group.add(ferry);
  if (DORANBOAT2112) mooredFerry2112(ferry, 0.65);   // (DORANBOAT-2112: the one ferry model of every route, 0.65 m off the pier for its fenders. ?doranboat2112=old: the simple hull)
  else { const FB = new Batch(ferry), teal = pm('#3f8a8a', 0.6), plank = pm('#a07a52', 0.85);
    FB.add(lathe([[0.01, 0], [1.4, 0.15], [1.7, 0.9], [1.75, 1.6], [1.6, 1.66], [0.01, 1.66]], 20, 1), pm('#e8eef2', 0.4), 0, 0, 0, 0, 0, 0, 3.6, 1, 1);
    FB.add(cyl(1.62, 1.62, 0.06, 20, 1), plank, 0, 1.69, 0, 0, 0, 0, 3.55, 1, 1);
    FB.add(cyl(1.78, 1.76, 0.16, 20, 1), teal, 0, 1.55, 0, 0, 0, 0, 3.6, 1, 1);
    FB.add(bbox(6.2, 1.3, 2.2, 0.15, 1), teal, 0, 2.37, 0);
    FB.add(bbox(5.8, 0.12, 2.6, 0.04, 1), pm('#2a3a44', 0.5), 0, 3.07, 0);
    FB.build(); }
  B.build();
  blobs68.end(group, gy);   // (BAKE-68: every prop's contact shadow, one mesh)
  // HQ-613: the gate's two barred leaves, hung from the pillars (shut until story/p68.js opens them: R.p68.setGate)
  const gate = HQ613 ? gateLeaves(group, GATE, gy(GATE, FZ1), FZ1) : null;
  if (gate) updaters.push((dt) => gate.update(dt));
  // (CH17-EVIDENCE: the guard's half of the records press's key, on a nail on the east side of Tull's sentry box)
  const hook = CH1718 ? hook17(group, { x: GATE + 4.2 + 0.81, y: gy(GATE + 4.2, FZ1 + 1.6) + 1.45, z: FZ1 + 1.6 + 0.25 }, ox, oz) : null;

  // ------------------------------------------------------------------ the doors and the rooms
  const tavDoor = { x: TAV.x, z: TAV.z + TAV.d / 2 + 0.5 }, libDoor = { x: LIB.x, z: LIB.z + LIB.d / 2 + 0.5 }, lockDoor = { x: LOCK.x, z: LOCK.z + LOCK.d / 2 + 0.5 };
  const embDoor = S2?.door || null;
  const rooms = { p68_tavern: tavernRoom(scene, physics), p68_library: libraryRoom(scene, physics), p68_lock: lockRoom(scene, physics), p68_embassy: embassyHall(scene, physics), p68_hq: hqRoom(scene, physics, P68_ROOMS.p68_hq) };
  const R = {
    id: 'p68', outdoor: true, group, center: new THREE.Vector3(ox, 0, oz), searches: [], ballTargets: [], givers: [], updaters, colliders,
    exits: [{ ...Wd(tavDoor.x, tavDoor.z), r: 0.7, room: 'p68_tavern' }, { ...Wd(libDoor.x, libDoor.z), r: 0.8, room: 'p68_library' }, { ...Wd(lockDoor.x, lockDoor.z), r: 0.7, room: 'p68_lock' }, ...(embDoor ? [{ ...Wd(embDoor.x, embDoor.z), r: 0.7, room: 'p68_embassy' }] : [])],
    lights, music: 'harbour', terrain, H: (x, z) => terrain.heightAt(x - ox, z - oz),
    // (stage 2, the user 7.12: "the game's water and clouds, as on Citadel": citadelSky — Citadel's sky dome, clouds, weather,
    //  day and night over the island instead of this palette (environment.js); its sea is the game's water already, W260.addSea)
    env: { fog: '#dfe6e4', sun: '#fff4e2', hemiSky: '#e4ecee', hemiGround: '#8a8a6a', sunI: 2.6, hemiI: 1.25, fogRange: [80, 280], ...(P68S2 ? { citadelSky: true } : {}) },
    spawn: P68_PIER.landing, entries: { p68_tavern: Wd(tavDoor.x, tavDoor.z + 2, 0), p68_library: Wd(libDoor.x, libDoor.z + 2, 0), p68_lock: Wd(lockDoor.x, lockDoor.z + 2, 0), ...(embDoor ? { p68_embassy: Wd(embDoor.x, embDoor.z + 1.5, 0) } : {}), p68_hq: Wd(GATE, FZ1 + 2.3, 0) },   // (HQ-613: back out before the gate)
    // (ORDER-91: where the island's people stand: story/p68.js place)
    npcSpots: { guard: Wd(GATE + 2.4, FZ1 + 2.2, 0), hessa: Wd(14, QUAY.z - 2.2, Math.PI - 0.5), lio: Wd(15.4, QUAY.z - 3.4, Math.PI + 0.4) },   // (facing the town: he comes from there)
    safe: [P68_PIER.landing, ...[[-4, 40], [-20, 20], [-60, -10], [40, -26], [30, 0]].map(([x, z]) => Wd(x * K, z * K))],
    sample: [[-4, 44], [-4, 30], [-20, 6], [-38, -6], [-60, -12], [20, 12], [42, -20], [42, -28], [60, 30], [76, 18], [-60, 40], [-80, 30]].map(([x, z]) => Wd(x * K, z * K)),
  };
  W260.addSea({ R, terrain, ox, oz, level: SEA_Y, old: sea68 });   // (WATER-265: the clear water on High/Medium; the plane on Low)
  R.env.fogColor = new THREE.Color(R.env.fog);
  R.p68 = { tavDoor: Wd(tavDoor.x, tavDoor.z), libDoor: Wd(libDoor.x, libDoor.z), lockDoor: Wd(lockDoor.x, lockDoor.z), ...(embDoor ? { embDoor: Wd(embDoor.x, embDoor.z) } : {}), ...(S2?.joint ? { break1: { ...Wd(S2.joint.x, S2.joint.z), y: S2.joint.y } } : {}), ...(HEAT ? { heat: HEAT } : {}), hqGate: Wd(GATE, FZ1), hqDoor: Wd(GATE, FZ1 + 0.6), ...(hook ? { hook17: hook } : {}), ...(STALL ? { stall17: STALL } : {}), ...(FEST ? { fest18: FEST } : {}), ...(CH18 && S2?.lanterns ? { lanterns: S2.lanterns } : {}), setGate: (on, now) => gate?.setOpen(on, now), gateOpen: () => !!gate?.open, pier: { ...P68_PIER }, setBoat: (on) => { boat.visible = !!on; } };
  S3?.people({ R, rooms, Wd, doors: { tav: tavDoor, lock: lockDoor, lib: libDoor } });   // (stage 3: the island's residents, principal68s3.js)
  R.ferry = { group: ferry, setVisible(b) { ferry.visible = !!b; } };   // (travelfilm.js vehicleOf: the craft at Port-Belooga's pier)
  R.relief1512 = relief1512(terrain, { seed: 1668, clear: physicsClear(physics, ox, oz, terrain) });   // (STONE-1512: after every collider)
  return { p68: R, ...rooms };
}

// ------------------------------------------------------------------ the rooms (simple boxes: the blockout)
// ORDER-91: the locksmith's shop (Brannoc): his counter, the wall of keys behind it (every one on its hook), a workbench
// with a lock in pieces, the big padlock he keeps on display; warm light. Nothing here is the old headquarters' key.
function lockRoom(scene, physics) {
  const C = P68_ROOMS.p68_lock, W = 8, D = 6, H = 3.2;
  const B = new RoomBuilder(scene, physics, 'p68_lock', C.x, C.z), R = B.room;
  B.floor(W, D, pm('#7a6a5a', 0.9)); B.walls(W, D, H, pm('#d8ccb4', 0.9), pm('#5a4a3a', 0.85));
  const wood = pm('#6a4a30', 0.85), brass = pm('#c8a050', 0.4, { metalness: 0.6 }), iron = pm('#4a4a50', 0.5, { metalness: 0.5 });
  B.box(4.4, 1.0, 0.7, wood, -0.4, 0.5, -0.8); B.col(-0.4, -0.8, 2.2, 0.35, 1.0, { noStand: true });   // the counter
  B.box(4.6, 2.0, 0.08, wood, -0.4, 1.6, -D / 2 + 0.08);   // the key board on the back wall
  for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) { const x = -2.4 + k * 0.5 + (r % 2) * 0.2, y = 0.85 + r * 0.42; B.box(0.06, 0.24, 0.03, k % 3 ? brass : iron, x, y + 0.4, -D / 2 + 0.14, 0, false); B.box(0.13, 0.13, 0.03, k % 3 ? brass : iron, x, y + 0.58, -D / 2 + 0.14, 0, false); }
  B.box(1.8, 0.85, 0.8, wood, W / 2 - 1.1, 0.43, 0.6); B.col(W / 2 - 1.1, 0.6, 0.9, 0.4, 0.85, { noStand: true });   // the workbench
  B.box(0.3, 0.2, 0.2, iron, W / 2 - 1.3, 0.95, 0.5); B.box(0.12, 0.12, 0.3, brass, W / 2 - 0.8, 0.92, 0.7);
  B.box(0.6, 0.7, 0.25, iron, -W / 2 + 0.6, 1.15, 1.4); B.col(-W / 2 + 0.6, 1.4, 0.3, 0.2, 1.5, { noStand: true });   // the padlock on its stand
  B.box(0.4, 0.8, 0.4, wood, -W / 2 + 0.6, 0.4, 1.4);
  B.light('#ffd8a0', 1.5, 9, 0, 2.6, 0);
  if (P68S2) lockS2(B, R, W, D);
  R.npcSpots = { lock: { ...B.world(-0.4, -1.55), a: 0 } };
  R.exits.push({ ...B.world(0, D / 2 - 0.2), r: 0.7, room: 'p68' });
  R.spawn = { ...B.world(0, D / 2 - 1.2), a: Math.PI };
  R.entries = { p68: R.spawn }; R.view = 9; R.music = 'home'; R.surface = 'wood';
  return B.finish();
}
function tavernRoom(scene, physics) {
  const C = P68_ROOMS.p68_tavern, W = 9, D = 7, H = 3.2;
  const B = new RoomBuilder(scene, physics, 'p68_tavern', C.x, C.z), R = B.room;
  B.floor(W, D, pm('#8a6440', 0.85)); B.walls(W, D, H, pm('#e2d6be', 0.9), pm('#6a4a30', 0.85));
  const wood = pm('#6e4a2c', 0.85);
  if (P68S2) tavernS2(B, R, W, D); else {
  B.box(5.4, 1.05, 0.7, wood, -0.6, 0.52, -D / 2 + 1.1); B.col(-0.6, -D / 2 + 1.1, 2.7, 0.35, 1.05, { noStand: true });      // the bar
  for (const [x, z] of [[-2.6, 1.0], [1.8, 0.6], [2.6, -1.6]]) { B.box(1.2, 0.75, 1.2, wood, x, 0.38, z); B.col(x, z, 0.6, 0.6, 0.75, { noStand: true }); }   // tables
  B.box(3.0, 1.8, 0.4, wood, W / 2 - 1.8, 0.9, -D / 2 + 0.25); B.col(W / 2 - 1.8, -D / 2 + 0.25, 1.5, 0.2, 1.8, { noStand: true });   // the bottle shelf
  }
  B.light('#ffd8a0', 1.6, 9, 0, 2.6, 0);
  R.exits.push({ ...B.world(0, D / 2 - 0.2), r: 0.7, room: 'p68' });
  R.spawn = { ...B.world(0, D / 2 - 1.2), a: Math.PI };
  R.entries = { p68: R.spawn }; R.view = 9.6; R.music = 'home'; R.surface = 'wood';
  return B.finish();
}
function libraryRoom(scene, physics) {
  const C = P68_ROOMS.p68_library, W = 14, D = 10, H = 4.2;
  const B = ROOMS161 ? library161(scene, physics, C) : new RoomBuilder(scene, physics, 'p68_library', C.x, C.z), R = B.room;   // (ROOMS-161b)
  B.floor(W, D, pm('#a08a6c', 0.8)); B.walls(W, D, H, pm('#ece4d2', 0.9), pm('#7a5a3c', 0.85));
  const wood = pm('#5e4028', 0.85), paper = pm('#d8cba8', 0.9);
  if (!P68S2) {
  for (let i = -2; i <= 2; i++) { B.box(2.2, 3.4, 0.6, wood, i * 2.6, 1.7, -D / 2 + 0.35); B.col(i * 2.6, -D / 2 + 0.35, 1.1, 0.3, 3.4, { noStand: true }); }   // shelves on the back wall
  for (let j = -1; j <= 1; j++) { B.box(0.6, 3.4, 2.2, wood, -W / 2 + 0.35, 1.7, j * 2.8); B.col(-W / 2 + 0.35, j * 2.8, 0.3, 1.1, 3.4, { noStand: true }); }  // and the left wall
  for (const [x, z] of [[-1.8, 0.6], [2.2, 0.6]]) { B.box(2.6, 0.78, 1.2, wood, x, 0.39, z); B.box(0.5, 0.05, 0.35, paper, x + 0.3, 0.8, z); B.col(x, z, 1.3, 0.6, 0.78, { noStand: true }); }   // reading desks
  B.box(1.6, 1.0, 1.0, wood, 4.6, 0.5, -1.6); B.col(4.6, -1.6, 0.8, 0.5, 1.0, { noStand: true });   // the librarian's desk
  }
  B.light('#fff0d0', 1.4, 12, 0, 3.4, 0); B.light('#fff0d0', 1.0, 9, -4, 3.2, -2);
  // ORDER-91: the families' bedrolls between the shelves (shown once the hall is theirs: story/p68.js setBeds)
  const beds = new THREE.Group(); beds.visible = false; B.group.add(beds);
  if (P68S2) libraryS2(B, R, W, D, beds); else { const BB = new Batch(beds), cloth = [pm('#b85a4a', 0.95), pm('#5a7aa8', 0.95), pm('#c8a858', 0.95), pm('#6a8a5a', 0.95)];
    [[-4.6, 2.6], [-2.6, 3.4], [3.4, 3.2], [5.4, 2.4], [-5.2, -1.2], [0.4, 3.6]].forEach(([x, z], i) => BB.add(cached('p68roll', () => new THREE.BoxGeometry(0.8, 0.16, 1.9).translate(0, 0.08, 0)), cloth[i % 4], x, 0, z, 0, i % 2 ? 0.2 : -0.15, 0)); BB.build(); }
  // CH1718-POLISH: once chapter 17's new water list is written the families have gone home: where each bedroll lay,
  // a paler patch of floor (one merged draw, no collider; story/p68.js setBeds(on, gone); ?ch1718polish=old: the bedrolls stay)
  const marks = new THREE.Group(); marks.visible = false; B.group.add(marks);
  if (CP18) { const MB = new Batch(marks), pale = pm('#e9dfc4', 0.95, { transparent: true, opacity: 0.34, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    [[-4.6, 2.6], [-2.6, 3.4], [3.4, 3.2], [5.4, 2.4], [-5.2, -1.2], CLUTTER613 ? [0.4, -2.5] : [0.4, 3.6]].forEach(([x, z], i) => MB.add(cached('p68rollmark', () => new THREE.BoxGeometry(0.84, 0.004, 1.94).translate(0, 0.004, 0)), pale, x, 0, z, 0, i % 2 ? 0.2 : -0.15, 0)); MB.build(); }
  R.p68lib = { setBeds: (on, gone = false) => { beds.visible = !!on && !(CP18 && gone); marks.visible = !!on && CP18 && !!gone; }, get state() { return { beds: beds.visible, marks: marks.visible }; } };
  if (CH1718) books17(B, R, W, D, P68S2 ? -D / 2 + 0.47 : -D / 2 + 0.65);   // (CH17-EVIDENCE: the three books FunFrock wrote in)
  if (CH18) festLib18(B, R, W, D);   // (CH18-FEST: the old headquarters' heat along the front wall, the lamps warmer; from the celebration)
  R.npcSpots = { merrow: { ...B.world(4.6, -0.6), a: 0 }, hessa: { ...B.world(-3.6, 1.8), a: 0.6 }, lio: { ...B.world(-2.4, 2.6), a: -0.4 } };
  R.exits.push({ ...B.world(0, D / 2 - 0.2), r: 0.8, room: 'p68' });
  R.spawn = { ...B.world(0, D / 2 - 1.3), a: Math.PI };
  R.entries = { p68: R.spawn }; R.view = 11; R.music = 'home'; R.surface = 'wood';
  if (ROOMS161) library161End(B);   // (ROOMS-161b: the street door in the long hall, the cut walls)
  return B.finish();
}
// #68 stage 2: the embassy's hall (Zeelich's embassy at the quay's east end; principal68s2.js embassyRoom). Its door
// outside is there only with stage 2; the room is registered either way, as the island's others
function embassyHall(scene, physics) {
  const C = P68_ROOMS.p68_embassy, W = 12, D = 9, H = 4.0;
  const B = new RoomBuilder(scene, physics, 'p68_embassy', C.x, C.z), R = B.room;
  B.floor(W, D, pm('#8c7a8a', 0.85)); B.walls(W, D, H, pm('#ece6dc', 0.9), pm('#5a3a6a', 0.85));
  B.box(3.2, 0.02, 6.4, pm('#6a3a8a', 0.95), 0, 0.012, 0.9, 0, false);   // the aisle's runner, Zeelich's purple
  embassyRoom(B, R, W, D);
  if (CH1718) { file17(B, R); list17(B, R); }   // (CH17-EVIDENCE: the survey file on the council's table, at the chapter's end; CH17-RESTORE: the new list before Mira)
  if (CH18) benches18(B, R);   // (CH18-TRIAL: two more benches behind the first row, shown with their colliders from the trial's morning)
  B.light('#fff0d8', 1.5, 13, 0, 3.4, 0);
  R.exits.push({ ...B.world(0, D / 2 - 0.2), r: 0.7, room: 'p68' });
  R.spawn = { ...B.world(0, D / 2 - 1.2), a: Math.PI };
  R.entries = { p68: R.spawn }; R.view = 11; R.music = 'home'; R.surface = 'wood';
  return B.finish();
}
