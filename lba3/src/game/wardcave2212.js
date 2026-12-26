// WARDCAVE-2212 (row 435; docs/lba-maturity/WARDCAVE-2212.md; ?wardcave=old: the islet's cave stays shut): the small room
// in the islet's cave on Desert Island, the one place Protection opens. Optional: no people, no enemies, no story. LBA2's
// scene 183 (the Protection Spell cave, 32 x 56 m) gave its character only: two levels, square-cut rock steps, saws in
// their slots, a hole in the roof. Ours is one chamber, 9.4 x 11.6 m, our own shapes, in the rock, shell and baked light of
// the monster room (rooms161m.js). South to north: the door and the sea's shallows, two worn steps, the dead traps (a saw
// rusted in its slot, snapped spikes), a rib of rock with one throat in it and five old jets blowing across, the valve that
// shuts them, two steps up to the ward-stone on its pedestal in a shaft of daylight: door, throat and stone on one line.
// Twelve years on: salt on the walls at the water's line, weed under it, rust under the iron, sand drifted in.
// The jets' rule, the valve, the stone, the reads: story/wardcave2212.js. Registered with or without the switch, so a save
// made inside loads.
//   WARDCAVE2212   the switch          WC   the plan (plan metres: x east, z south)
//   buildWardCave(scene, physics) → { wardcave }   R.wc { jets, wall, wheel, stone, at: { valve, stone, saw, jets } }
import { nearWay, FARDOORS2312 } from './fardoors2312.js';   // (DOORS-2312: the day at a cave's way out)
import * as THREE from 'three';
import { Kit, MAT, M, rbox, cyl, sphere, torus, canvasTex } from './props.js';
import { RoomBuilder } from './interiors.js';
import { framed } from './rooms161m.js';
import { hash2, vn2 } from './tralucave.js';
import { smoothstep } from '../engine/math.js';
import './text/wardcave2212.js';

export const WARDCAVE2212 = (() => { try { const q = new URLSearchParams(globalThis.location?.search || ''); return ['wardcave', 'desertcove2212', 'desert1812'].every((k) => q.get(k) !== 'old'); } catch { return true; } })();

const R_ = (x0, z0, x1, z1, y = 0) => ({ x0, z0, x1, z1, y });
const MID = 0.36, UP = 0.96, WATER = 0.2;
export const WC = { id: 'wardcave', AT: { x: 11200, z: 2600 }, OX: 5.3, OZ: 6.2, door: { x: 8.2, z: 12.0 } };
export const THROAT = { x0: 4.3, z0: 5.6, x1: 6.3, z1: 7.0 };

const waterM = () => M('wc_water', () => {
  const t = canvasTex(256, 256, (x, W, H) => { x.fillStyle = '#8ed2d2'; x.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) { const a = hash2(i, 1, 9) * W, b = hash2(i, 2, 9) * H, r = 14 + hash2(i, 3, 9) * 24; x.strokeStyle = `rgba(236,255,250,${0.12 + hash2(i, 4, 9) * 0.2})`; x.lineWidth = 1.5 + hash2(i, 5, 9) * 2; for (const u of [-W, 0, W]) for (const v of [-H, 0, H]) { x.beginPath(); x.ellipse(a + u, b + v, r, r * 0.7, i, 0, 7); x.stroke(); } } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const m = new THREE.MeshStandardMaterial({ map: t, color: '#bfe6e2', emissive: '#2f7f86', emissiveIntensity: 0.35, roughness: 0.18, transparent: true, opacity: 0.55, depthWrite: false }); m.name = 'wc_water'; m.userData.noShadow = true;
  // (the light the water throws up on the rock: the same web on black)
  const w = canvasTex(256, 256, (x, W, H) => { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); for (let i = 0; i < 46; i++) { const a = hash2(i, 1, 9) * W, b = hash2(i, 2, 9) * H, r = 16 + hash2(i, 3, 9) * 26; for (const [lw, al] of [[7, 0.1], [2.4, 0.5]]) { x.strokeStyle = `rgba(230,255,250,${al})`; x.lineWidth = lw; for (const u of [-W, 0, W]) for (const v of [-H, 0, H]) { x.beginPath(); x.ellipse(a + u, b + v, r, r * 0.6, i, 0, 7); x.stroke(); } } } }); w.wrapS = w.wrapT = THREE.RepeatWrapping; m.userData.web = w;
  return m; });
const jetM = () => M('wc_jet', () => {
  const t = canvasTex(64, 128, (x, W, H) => { x.fillStyle = 'rgba(214,240,246,0.62)'; x.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(255,255,255,${0.25 + hash2(i, 1, 4) * 0.6})`; x.fillRect(hash2(i, 2, 4) * W, hash2(i, 3, 4) * H, 2 + hash2(i, 4, 4) * 4, 14 + hash2(i, 5, 4) * 40); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide }); m.name = 'wc_jet'; m.userData.noShadow = true; return m; });
const shaftM = () => M('wc_shaft', () => {
  const t = canvasTex(64, 128, (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,240,205,0)'); g.addColorStop(0.3, 'rgba(255,240,205,0.5)'); g.addColorStop(0.7, 'rgba(255,238,200,0.25)'); g.addColorStop(1, 'rgba(255,236,196,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); });
  const m = new THREE.MeshBasicMaterial({ map: t, color: '#fff0cc', transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }); m.name = 'wc_shaft'; m.userData.noShadow = true; return m; });

// a jet: a stream from its mouth across the throat, thin at the iron and frayed at the far rock, falling a little
const LEN = 1.92;
function jetGeo(y, z) {
  const N = 10, K = 7, pos = [], uv = [], ix = [];
  for (let i = 0; i <= N; i++) { const u = i / N, r = 0.05 + 0.13 * u * u, x = 4.42 + u * LEN, yy = y - 0.3 * u * u; for (let k = 0; k <= K; k++) { const a = k / K * Math.PI * 2; pos.push(x, yy + Math.sin(a) * r, z + Math.cos(a) * r); uv.push(k / K, u * 1.6); } }
  for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + K + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
  return { pos, uv, ix };
}
export const JETS = [[0.98, 5.88], [0.56, 6.08], [0.9, 6.3], [0.46, 6.52], [0.94, 6.72]];   // [height, z] of the five mouths


// ================================================================ the rock: one worn surface
// The floor, the shore, the spur, the ledge and the low front edge are one height over the plan, the two far walls two
// sheets of the same rock standing on it: worn planes with soft edges in beds, the edges falling away into the dark (no
// sawn block). One mesh, one material; the light baked into its vertex colours.
const smin01 = (v) => Math.min(1, Math.max(0, v)), ss = smoothstep, bump = (x, w) => Math.exp(-(x * x) / (w * w));
// worn planes: a tilted, slightly domed face per jittered cell, the highest of them with a soft edge between (0..1 or so)
function worn(u, v, seed) {
  const i0 = Math.floor(u), j0 = Math.floor(v); let sum = 0;
  for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) {
    const cx = i + 0.15 + hash2(i, j, seed) * 0.7, cz = j + 0.15 + hash2(i, j, seed + 1) * 0.7, dx = u - cx, dz = v - cz;
    const h = 0.35 + hash2(i, j, seed + 2) * 0.5 + (hash2(i, j, seed + 3) - 0.5) * 0.8 * dx + (hash2(i, j, seed + 4) - 0.5) * 0.8 * dz - 0.55 * (dx * dx + dz * dz);
    sum += Math.exp(h * 13);
  }
  return Math.log(sum) / 13;
}
// the beds: which one a height lies in, how near its joint (0 at a joint), warped along the rock
const bed = (s, y) => { const q = (y + 0.13 * Math.sin(s * 0.55) + 0.05 * Math.sin(s * 1.7 + 1)) / 0.58, i = Math.floor(q), f = q - i; return { i, j: Math.min(f, 1 - f) * 2, t: hash2(i, 7, 31) }; };
// the stream from the throat to the shallows, and the shore
const RUN = [[5.5, 5.75], [5.35, 6.4], [5.6, 7.1], [5.05, 7.7], [5.25, 8.4], [4.6, 9.0], [4.9, 9.8]];
const runD = (() => { const c = new THREE.CatmullRomCurve3(RUN.map(([x, z]) => new THREE.Vector3(x, 0, z))).getPoints(48); return (x, z) => { let d = 1e9, k = 0; for (let i = 0; i < c.length; i++) { const q = (c[i].x - x) ** 2 + (c[i].z - z) ** 2; if (q < d) { d = q; k = i; } } return [Math.sqrt(d), k / (c.length - 1)]; }; })();
const shoreZ = (x) => 9.62 + 0.42 * Math.sin(x * 0.85 + 0.6) + 0.2 * Math.sin(x * 2.3 + 2) - 0.55 * bump(x - 4.7, 0.9) + 0.35 * bump(x - 1.2, 0.8);
const DRIFTS = [[1.5, 11.3, 1.5, 0.95, 0.42], [9.6, 10.9, 0.75, 1.3, 0.4], [6.3, 11.9, 1.5, 0.6, 0.36], [3.6, 11.95, 1.1, 0.45, 0.26], [8.9, 9.1, 1.2, 0.5, 0.1]];
const drift = (x, z) => { let h = 0; for (const [a, b, sx, sz, k] of DRIFTS) { const q = 1 - ((x - a) / sx) ** 2 - ((z - b) / sz) ** 2; if (q > 0) h = Math.max(h, k * q * q * (3 - 2 * q)); } return h; };
// what he walks on: the flat floors, the shore between them, the drifts (the colliders are cut from this)
const walkY = (x, z) => { const s = ss(shoreZ(x) - 1.05, shoreZ(x) + 0.75, z); return Math.max(MID * (1 - s), z > 9 ? drift(x, z) : 0); };
const ledgeZ = (x) => 2.42 + 0.16 * Math.sin(x * 1.3) + 0.1 * Math.sin(x * 3.1 + 1);
const STEPS = { x0: 2.3, x1: 4.7 };
// the spur's crest over its foot, and how far (x, z) lies out from its side (m)
const spur = (x, z) => {
  const g = Math.max(THROAT.x0 - x, x - THROAT.x1), mid = 6.3 + 0.12 * Math.sin(x * 1.1), top = (x < 5 ? 1.22 : 0.98) + 1.0 * ss(0.5, 3.4, g), half = 0.5 + 0.12 * ss(0, 3, g);
  const e = Math.hypot(Math.max(0, Math.abs(z - mid) - half + 0.12), Math.max(0, -g));
  return { h: top * (1 - ss(0.0, 0.36, e)) * (1 - 0.72 * ss(9.2, 10.35, x)), e, g };   // (its east end sinks into the near crest)
};
const SILL = FARDOORS2312 ? 0.1 : 0.32;   // (DOORS-2312: the sill of the way out lies under the water, which goes on over it)
const doorW = (x) => ss(1.0, 0.72, Math.abs(x - WC.door.x));   // (1 in the way out)
export function rockY(x, z) {
  let y = walkY(x, z); const r = runD(x, z); if (z > 5.4 && z < 9.6) y -= 0.075 * bump(r[0], 0.3 + 0.35 * r[1]);
  y += 0.045 * (worn(x * 0.9, z * 0.9, 5) - 0.6) * (z < 10.5 ? 1 : 0.4);   // (worn, nearly level)
  const led = ss(0.3, -0.12, z - ledgeZ(x)); y += (UP - MID) * led + (led > 0.02 && led < 0.98 ? 0.09 * (worn(x * 1.6, z * 3, 9) - 0.6) : 0);
  const s = spur(x, z); if (s.h > 0) y = Math.max(y, MID + s.h + 0.26 * (worn(x * 1.15, z * 1.5, 13) - 0.62) * smin01(s.h * 1.5));
  // the near edge: a low worn crest, then down into the dark; none across the way out but a wet sill
  const ex = x - 9.95, ez = z - 12.0, out = Math.max(ex, ez), open = ez > ex ? doorW(x) : 0;
  if (out > -0.35) {
    const lift = 0.16 + 0.5 * worn(x * 0.8 + 3, z * 0.8, 17), pill = (a, b, w, h) => h * ss(1.25, 0.55, Math.hypot((x - a) / w, (z - b) / 0.42) + 0.3 * worn(x * 2, z * 2, 5)), jamb = pill(6.95, 12.4, 0.62, 0.8) + pill(9.5, 12.38, 0.6, 0.62);
    const crest = (lift * (1 - open) + SILL * open) * ss(-0.32, 0.25, out);
    y = Math.max(y, (z < ledgeZ(x) ? UP : z < 8.9 ? MID : 0) * (1 - ss(0.2, 0.9, out)) + crest + jamb);
    y += 0.55 * (worn(x * 1.5 + 2, z * 1.5, 23) - 0.62) * ss(0.15, 0.5, out) * (1 - open) - 1.5 * ss(0.4, 1.3, out + 0.3 * (worn(x * 1.2, z * 1.2, 29) - 0.6) - 0.3 * open);   // (broken in points, not in folds)
  }
  return y;
}
// a far wall's face out from its line, at s along it and height y over the ground there
const wallOut = (s, y, H, seed) => { const b = bed(s, y); return 0.06 + 0.55 * (worn(s * 0.62, y * 0.8, seed) - 0.35) + 0.2 * (worn(s * 1.5, y * 1.9, seed + 6) - 0.6) + 0.3 * (b.t - 0.5) * ss(0, 0.3, b.j) - 0.1 * (1 - ss(0, 0.3, b.j)) + 0.34 * Math.exp(-y / 0.45) + 0.5 * ss(H * 0.45, H, y) * worn(s * 0.4, 3, seed + 9); };

// the colours: rock, worn floor, sand, wet, weed, salt, rust, and the light on them
const COL = { rock: [0.66, 0.64, 0.62], floor: [0.82, 0.78, 0.7], sand: [1.4, 1.02, 0.6], cut: [1.02, 0.96, 0.84] };
function paint(x, y, z, ny, kind, s = x + z) {
  const g = kind === 'wall' ? null : rockY(x, z), sp = spur(x, z), onRock = kind === 'wall' || kind === 'stone' || (kind === 'ground' && (sp.h > 0.12 || Math.max(x - 9.95, z - 12) > -0.1 || Math.abs(z - ledgeZ(x)) < 0.22));
  const c = [...(kind === 'cut' ? COL.cut : onRock ? COL.rock : COL.floor)];
  if (onRock || kind === 'cut') { const b = bed(s, y), k = (0.66 + 0.62 * b.t) * (0.42 + 0.58 * ss(0, 0.3, b.j)); for (let i = 0; i < 3; i++) c[i] *= k; c[0] *= 1 + 0.05 * (b.t - 0.5); }
  const n = 0.88 + 0.24 * vn2(x * 1.3 + 7, z * 1.3 + y * 1.6, 3); for (let i = 0; i < 3; i++) c[i] *= n;
  if (kind === 'ground') { const q = Math.min(1, drift(x, z) * 6 + 0.5 * ss(0.62, 0.8, vn2(x * 0.7, z * 0.7, 12)) * ss(7.4, 9.2, z)) * (Math.max(x - 10.1, z - 12.2) < 0 ? 1 : 0); for (let i = 0; i < 3; i++) c[i] += (COL.sand[i] - c[i]) * q; }
  // wet: under the water's reach, along the stream, where the jets strike
  const sea = ss(8.0, 9.2, z), lap = WATER + 0.1 + 0.05 * Math.sin(x * 2.1 + z), r = kind === 'ground' ? runD(x, z) : [9, 0];
  const wet = Math.max(sea * (1 - ss(lap, lap + 0.12, y)), z > 5.5 && z < 9.8 ? 1 - ss(0.34 + 0.3 * r[1], 0.62 + 0.4 * r[1], r[0]) : 0, 0.8 * bump(x - 6.6, 0.55) * bump(z - 6.3, 0.8));
  c[0] *= 1 - 0.46 * wet; c[1] *= 1 - 0.4 * wet; c[2] *= 1 - 0.34 * wet;
  const line = sea * bump(y - lap - 0.02, 0.05) * (0.45 + 0.55 * vn2(x * 2.6, z * 2.6, 8)); c[0] += (0.2 - c[0]) * 0.75 * line; c[1] += (0.3 - c[1]) * 0.75 * line; c[2] += (0.15 - c[2]) * 0.75 * line;
  const salt = sea * bump(y - lap - 0.2, 0.09) * ss(0.35, 0.75, vn2(x * 1.9, z * 1.9 + 4, 6)) * (onRock ? 0.85 : 0.5); for (let i = 0; i < 3; i++) c[i] += ([1.35, 1.34, 1.26][i] - c[i]) * salt;
  if (kind === 'ground' && x > 4.0 && x < 4.75 && z > 5.7 && z < 6.95) { const q = 0.5 * ss(MID + 1.1, MID + 0.2, y); c[0] += (0.62 - c[0]) * q; c[1] += (0.3 - c[1]) * q; c[2] += (0.17 - c[2]) * q; }
  // the light: little of it; warm from the shaft over the back, sea light by the door, dark in the corners and joints
  const dx = x - 3.5, dy = y - 1.35, dz = z - 1.35, d2 = dx * dx + dy * dy + dz * dz, up = 0.55 + 0.45 * Math.max(0, ny);
  const beam = 1.2 * Math.exp(-(dx * dx + dz * dz) / 0.95) * up * (y < 2.4 ? 1 : 0.4), glow = 0.85 * Math.exp(-d2 / 7.5), sl = 0.62 * Math.exp(-((z - 11.1) ** 2) / 5.5) * (1 - 0.75 * ss(0.4, 3.0, y));
  const wall = Math.min(x - 0.6, z - 0.4), foot = kind === 'wall' ? 0.62 + 0.38 * ss(0, 0.7, y - (z < 2.4 ? UP : z < 9 ? MID : 0)) : (0.56 + 0.44 * ss(0.1, 1.2, wall)) * (sp.h > 0.1 ? 0.7 + 0.3 * ss(0, 0.8, sp.h) : 0.72 + 0.28 * ss(0.36, 0.95, sp.e));
  const corner = 1 - 0.5 * bump(Math.hypot(x - 0.4, (z - 6.2) * 0.8), 1.7) - 0.42 * bump(Math.hypot(x - 10, z - 1), 3.2) - 0.35 * bump(Math.hypot(x - 0.6, z - 0.4), 1.4), high = 1 - 0.78 * ss(1.9, 4.6, y), amb = 0.46 * foot * corner * high;
  const o = Math.max(x - 9.95, z - 12), away = (1 - ss(0.08, 0.72, o)) * (kind === 'wall' ? 1 - 0.95 * ss(10.1, 11.3, x) - 0.95 * ss(12.1, 13.3, z) : 1), k = Math.max(0, away) * (0.55 + 0.45 * foot);
  return [c[0] * k * (amb * 0.95 + beam * 1.0 + glow * 1.0 + sl * 0.62), c[1] * k * (amb * 1.0 + beam * 0.86 + glow * 0.8 + sl * 1.0), c[2] * k * (amb * 1.06 + beam * 0.6 + glow * 0.5 + sl * 1.06)];
}
const rockM = () => M('wc_rock', () => {
  const t = canvasTex(256, 256, (x, W, H) => { x.fillStyle = '#d9d6d0'; x.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { const a = hash2(i, 1, 2) * W, b = hash2(i, 2, 2) * H, r = 18 + hash2(i, 3, 2) * 44; for (const u of [-W, 0, W]) for (const v of [-H, 0, H]) { const g = x.createRadialGradient(a + u, b + v, 0, a + u, b + v, r); g.addColorStop(0, i % 2 ? 'rgba(120,114,106,0.2)' : 'rgba(255,252,244,0.22)'); g.addColorStop(1, 'rgba(200,196,190,0)'); x.fillStyle = g; x.fillRect(a + u - r, b + v - r, 2 * r, 2 * r); } } for (let i = 0; i < 1500; i++) { x.fillStyle = i % 2 ? 'rgba(90,84,78,0.16)' : 'rgba(255,255,255,0.18)'; x.fillRect(hash2(i, 4, 2) * W, hash2(i, 5, 2) * H, 1.6, 1.6); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; const m = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.92, metalness: 0 }); m.name = 'wc_rock'; m.userData.keepTile = true; return m; });
// one geometry for all of it: indexed pieces with smooth normals, each triangle's texture from the side it faces
class Rock {
  constructor() { this.P = []; this.N = []; this.U = []; this.C = []; }
  // V: vertices [x, y, z] in plan metres; I: indices; kind: what paint() colours it as; flat: hard edges (cut stone)
  add(V, I, kind, { flat = false, at = null } = {}) {
    const n = V.map(() => [0, 0, 0]), F = [];
    for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [V[I[i]], V[I[i + 1]], V[I[i + 2]]], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; F.push(f); for (const k of [I[i], I[i + 1], I[i + 2]]) for (let j = 0; j < 3; j++) n[k][j] += f[j]; }
    for (const v of n) { const l = Math.hypot(...v) || 1; v[0] /= l; v[1] /= l; v[2] /= l; }
    const C = V.map((v, i) => paint(...(at || v).slice(0, 1), v[1], (at || v)[2], n[i][1], kind));
    for (let i = 0; i < I.length; i += 3) { const f = F[i / 3], l = Math.hypot(...f); if (l < 1e-7) continue; const ax = Math.abs(f[0]), ay = Math.abs(f[1]), az = Math.abs(f[2]);
      if ([I[i], I[i + 1], I[i + 2]].every((k) => C[k][0] + C[k][1] + C[k][2] < 0.012)) continue;   // (gone into the dark: not drawn)
      for (const k of [I[i], I[i + 1], I[i + 2]]) { const v = V[k]; this.P.push(v[0] - WC.OX, v[1], v[2] - WC.OZ); this.N.push(...(flat ? [f[0] / l, f[1] / l, f[2] / l] : n[k])); this.U.push(...(ay > ax && ay > az ? [v[0] / 2.4, v[2] / 2.4] : ax > az ? [v[2] / 2.4, v[1] / 2.4] : [v[0] / 2.4, v[1] / 2.4])); this.C.push(...C[k]); } }
  }
  sheet(nu, nv, at, kind, turn = false) { const V = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) V.push(at(i / nu, j / nv)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; I.push(...(turn ? [a, b, c, b, d, c] : [a, c, b, b, c, d])); } this.add(V, I, kind); }
  // a boulder: a ball worn to a few broad planes
  boulder(x, y, z, r, seed, sy = 0.85, det = 2) { const g = new THREE.IcosahedronGeometry(1, det), p = g.attributes.position, ix = new Map(), V = [], I = []; const F = Array.from({ length: 9 }, (_, i) => { const a = hash2(i, 1, seed) * 6.28, b = hash2(i, 2, seed) * 1.7 - 0.7, c = Math.sqrt(1 - Math.min(1, b * b)); return [Math.cos(a) * c, b, Math.sin(a) * c, 0.66 + hash2(i, 3, seed) * 0.26]; });
    for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], key = v.map((q) => q.toFixed(3)).join(); if (!ix.has(key)) { let k = 1; for (const f of F) { const d = v[0] * f[0] + v[1] * f[1] + v[2] * f[2]; if (d > 0.05) k = Math.min(k, f[3] / d); } k = 0.88 * k + 0.12; ix.set(key, V.length); V.push([x + v[0] * k * r, y + v[1] * k * r * sy, z + v[2] * k * r]); } I.push(ix.get(key)); } this.add(V, I, 'stone'); }
  // a cut stone, its edges worn and a few corners gone
  cut(x, y, z, w, h, d, seed) { const g = new THREE.BoxGeometry(w, h, d, Math.max(2, Math.round(w / 0.22)), 2, Math.max(2, Math.round(d / 0.2))), p = g.attributes.position, V = [], I = [...g.index.array];
    for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], ex = [w / 2 - Math.abs(v[0]), h / 2 - Math.abs(v[1]), d / 2 - Math.abs(v[2])], edge = ex.filter((q) => q < 0.02).length, q = hash2(Math.round((v[0] + 9) * 12), Math.round((v[2] + 9) * 12) + (v[1] > 0 ? 40 : 0), seed), k = edge > 1 && v[1] > 0 ? 0.015 + 0.075 * q ** 3 : 0; V.push([x + v[0] - Math.sign(v[0]) * k, y + v[1] - k * 0.8, z + v[2] - Math.sign(v[2]) * k]); } this.add(V, I, 'cut', { flat: true }); }
  mesh() { const g = new THREE.BufferGeometry(); for (const [k, v, n] of [['position', this.P, 3], ['normal', this.N, 3], ['uv', this.U, 2], ['color', this.C, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, n)); const m = new THREE.Mesh(g, rockM()); m.name = 'wc_rock'; m.receiveShadow = true; m.castShadow = false; return m; }
}

export function buildWardCave(scene, physics) {
  const C = WC, { OX, OZ } = C;
  const B0 = new RoomBuilder(scene, physics, C.id, C.AT.x, C.AT.z);
  const R = B0.room, B = framed(B0, -OX, -OZ, 'wardcave2212'), k = B.k;
  R.view = 12; R.follow = 0.55; R.music = 'cave'; R.surface = 'stone';
  R.indoor = { sunDir: [0.42, 0.78, 0.46], sun: 0.9, hemi: 1.7 };
  R.exits.push({ ...B.world(C.door.x, C.door.z - 0.4), r: 0.75, to: 'wardcave-out' });
  R.spawn = { ...B.world(C.door.x, C.door.z - 1.6), a: Math.PI };
  const W = (x, z) => B.world(x, z), iron = MAT.iron(), rust = MAT.paint('#8a4a2a', 0.9), rust2 = MAT.paint('#6b3a26', 0.9), dark = MAT.paint('#14110e', 0.9);   // (one roughness: the kit draws them as one)
  { const a = W(0.6, 0.4), b = W(10, 12.0); R.bounds = [{ x0: a.x, z0: a.z, x1: b.x, z1: b.z }]; }

  // ---- the rock
  const K = new Rock();
  K.sheet(56, 66, (u, v) => { const x = 0.35 + u * 11.2, z = 0.15 + v * 13.4; return [x, rockY(x, z), z]; }, 'ground', false);
  const HW = 4.6, far = (s0, s1, n, pt, gy, seed, taper) => K.sheet(n, 27, (u, v) => { const s = s0 + u * (s1 - s0), e = taper(s), y0 = gy(s) - 0.12, top = (HW - 0.7 * worn(s * 0.5, 1, seed + 3)) * e, q = Math.min(1, v * 27 / 25), over = Math.max(0, v * 27 - 25) / 2, y = y0 + q * (top - y0); return pt(s, y - 0.15 * over, wallOut(s, y - y0, HW, seed) * (0.4 + 0.6 * e) - 1.1 * over - 0.5 * (1 - e)); }, 'wall', true);
  far(-0.2, 11.4, 44, (s, y, d) => [s, y, 0.4 + d], () => UP, 41, (s) => 1 - 0.66 * ss(8.6, 11.2, s));
  far(13.4, -0.2, 52, (s, y, d) => [0.6 + d, y, s], (s) => (s < 2.4 ? UP : walkY(1, s)), 47, (s) => 1 - 0.7 * ss(10.6, 13.2, s));
  for (const [x, z, r, sd, sy] of [[9.25, 4.5, 0.8, 4, 0.9], [9.3, 3.25, 0.62, 9, 0.9], [9.75, 7.35, 0.4, 14, 0.7], [1.1, 9.1, 0.42, 21, 0.7], [0.95, 5.0, 0.36, 23, 0.7]]) K.boulder(x, Math.min(MID, walkY(x, z)) + r * 0.45, z, r, sd, sy);
  for (let i = 0; i < 22; i++) { const x = 0.95 + hash2(i, 1, 61) * 8.8, z = 1.0 + hash2(i, 2, 61) * 10.6, r = 0.05 + 0.13 * hash2(i, 3, 61) ** 2; if (spur(x, z).e < 0.45 || Math.hypot(x - 3.5, z - 1.3) < 1.1 || (z < 3.2 && x > 2 && x < 5) || Math.abs(z - ledgeZ(x)) < 0.3 || (Math.abs(z - 8.15) < 0.55 && (x < 4 || x > 7.7))) continue; K.boulder(x, rockY(x, z) + r * 0.35, z, r, 70 + i, 0.75, 1); }
  // ---- the two steps to the pedestal and the pedestal: cut stone, worn
  const px = 3.5, pz = 1.25, rise = (UP - MID) / 2;
  K.cut(px, MID + rise / 2 - 0.1, 2.78, 2.4, rise + 0.2, 0.52, 3); K.cut(px + 0.04, MID + rise - 0.1, 2.36, 2.3, rise * 2 + 0.2, 0.5, 8);
  K.cut(px, UP + 0.06, pz, 1.2, 0.18, 1.05, 11); K.cut(px, UP + 0.46, pz, 0.64, 0.68, 0.56, 13); K.cut(px, UP + 0.85, pz, 0.88, 0.14, 0.76, 17);
  B0.group.add(K.mesh());

  // ---- what he stands on and what stops him
  const flat = (x0, z0, x1, z1, y, o = {}) => B.col((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2 + 0.08, (z1 - z0) / 2 + 0.08, y, o),   // (each 8 cm over its neighbours: the game reads a floor 5 cm short of its edge)
     stop = (x0, z0, x1, z1, top) => flat(x0, z0, x1, z1, top, { noStand: true });
  flat(0, 0, 11, 13, 0, { seeThrough: true, bottom: -1 }); flat(0.6, 0.4, 10, 2.3, UP); flat(0.6, 2.3, 10, 8.3, MID);
  flat(2.3, 2.3, 4.7, 2.62, UP, { stair: true }); flat(2.3, 2.62, 4.7, 3.04, MID + rise, { stair: true });
  for (let x = 0.6; x < 9.95; x += 0.94) for (let z = 8.3; z < 11.95; z += 0.33) { const y = walkY(x + 0.47, z + 0.165); if (y > 0.02) flat(x, z, x + 0.94, z + 0.33, y, { stair: true }); }
  stop(-0.2, 0, 10.6, 0.62, 6); stop(-0.2, 0, 0.86, 13, 6); stop(9.85, 0, 10.6, 13, 6); stop(0, 11.95, 7.35, 12.7, 6); stop(9.05, 11.95, 10.6, 12.7, 6);
  stop(0.6, 2.3, 2.3, 2.75, UP + 0.05); stop(4.7, 2.3, 10, 2.75, UP + 0.05);
  // (the spur: nobody over it; a ball flies over)
  for (const [a, b, t] of [[0.6, THROAT.x0, 1.3], [THROAT.x1, 10, 1.05]]) { stop(a, 5.62, b, 6.98, MID + t); flat(a, 5.62, b, 6.98, 6, { noStand: true, seeThrough: true }); }

  // ---- the shallows, the stream from the throat, the sea's light moving on the rock over the water
  const sheet = (g, y, order = 2) => { const m = new THREE.Mesh(g, waterM()); m.position.y = y; m.renderOrder = order; B0.group.add(m); return m; };
  { const g = new THREE.PlaneGeometry(9.75, 4.0); g.rotateX(-Math.PI / 2); g.translate(5.27 - OX, 0, 10.27 - OZ); sheet(g, WATER).name = 'wc_shallows'; }
  { const c = new THREE.CatmullRomCurve3(RUN.map(([x, z]) => new THREE.Vector3(x, 0, z))), n = 26, m = 6, V = [], U = [], I = [], Ca = [], q = new THREE.Vector3(), tn = new THREE.Vector3();
    for (let i = 0; i <= n; i++) { const t = i / n; c.getPoint(t, q); c.getTangent(t, tn); const w = 0.62 - 0.3 * ss(0.05, 0.3, t) + 0.75 * ss(0.45, 1, t) + 0.05 * Math.sin(i * 1.9); for (let j = 0; j <= m; j++) { const e = (j / m - 0.5) * 2 * w, x = q.x - tn.z * e, z = q.z + tn.x * e; V.push(x - OX, Math.max(WATER + 0.004, walkY(x, z) - 0.075 * bump(e, 0.3 + 0.35 * t) + 0.028), z - OZ); U.push(j / m * 0.5, t * 1.4); Ca.push(1, 1, 1, ss(0.17, 0.27, walkY(x, z)) * (j === 0 || j === m ? 0 : 1)); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(Ca, 4)); g.setIndex(I); g.computeVertexNormals(); const q2 = sheet(g, 0); q2.name = 'wc_stream'; q2.material = M('wc_stream', () => { const w = waterM().clone(); w.vertexColors = true; w.opacity = 0.7; w.name = 'wc_stream'; return w; }); }
  const seaLight = M('wc_sealight', () => { const m = new THREE.MeshBasicMaterial({ map: waterM().userData.web, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }); m.name = 'wc_sealight'; m.userData.noShadow = true; return m; });
  { const V = [], Cc = [], U = [], I = [], put = (nu, nv, at) => { const b0 = V.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [x, y, z, a, u, v] = at(i / nu, j / nv); V.push(x - OX, y, z - OZ); Cc.push(0.55 * a, 0.95 * a, a); U.push(u, v); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b0 + j * (nu + 1) + i, b = a + 1, c = a + nu + 1; I.push(a, c, b, b, c, c + 1); } };
    put(18, 9, (u, v) => { const s = 12.9 - u * 5.2, y = 0.1 + v * 2.7, d = wallOut(s, y - walkY(1, s) + 0.12, HW, 47); return [0.66 + d, y, s, 0.55 * ss(0, 0.2, u) * ss(1, 0.55, u) * (1 - v) ** 1.2, s / 2.4, y / 2.4]; });
    put(20, 4, (u, v) => { const x = 1.0 + u * 8.6, z = 8.0 - v * 1.2; return [x, rockY(x, z) + 0.02, z, 0.2 * ss(0, 0.12, u) * ss(1, 0.85, u) * (1 - v), x / 2.4, z / 2.4]; });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const m = new THREE.Mesh(g, seaLight); m.renderOrder = 1; m.name = 'wc_sealight'; B0.group.add(m); }

  // ---- (DOORS-2312) the way out: the cove's lit water past the sill, and the day coming in over it
  nearWay(B0, { x: C.door.x - OX, y: WATER, z: 12.24 - OZ, w: 1.75, to: ['out', 'sea'], day: 0.6, reach: 3.6, along: 2.4, floor: (x, z) => Math.max(rockY(x + OX, z + OZ), WATER) + 0.03 });

  // ---- the dead saw: rusted fast in its slot in the floor, half out of it, leaning
  { const x = 2.7, z = 8.15, r = 0.82;
    k.add(rbox(2.0, 0.03, 0.26, 0.005), dark, x, MID + 0.006, z);
    for (const s of [-1, 1]) k.add(rbox(2.1, 0.07, 0.07, 0.015), rust2, x, MID + 0.02, z + s * 0.17);
    const sh = new THREE.Shape(); const T = 22; for (let i = 0; i <= T; i++) { const a = Math.PI * i / T; for (const [da, rr] of [[0, r * 0.88], [0.07, r]]) { const b = Math.min(Math.PI, a + da); const px = Math.cos(b) * rr, py = Math.sin(b) * rr; if (i === 0 && da === 0) sh.moveTo(px, py); else sh.lineTo(px, py); } } sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: false }); g.translate(0, 0, -0.018);
    k.add(g, rust, x, MID - 0.08, z, 0, { rx: 0.13, rz: 0.05 }); k.add(cyl(0.17, 0.17, 0.09, 12), rust2, x, MID + 0.12, z + 0.02, 0, { rx: Math.PI / 2 + 0.13 });
    B.col(x, z, 0.95, 0.16, MID + 1.0, { noStand: true }); }
  // ---- the snapped spikes, along the east rim
  { const z = 8.1; k.add(rbox(1.75, 0.05, 0.62, 0.01), rust2, 9.12, MID + 0.01, z);
    for (let i = 0; i < 14; i++) { const x = 8.42 + (i % 7) * 0.23, zz = z + (i < 7 ? -0.16 : 0.16), h = 0.06 + hash2(i, 3, 21) * (i % 4 === 1 ? 0.42 : 0.16); k.add(cyl(i % 4 === 1 ? 0.012 : 0.03, 0.045, h, 6), i % 3 ? rust : iron, x, MID + 0.03 + h / 2, zz, 0, { rz: (hash2(i, 4, 21) - 0.5) * 0.4 }); }
    for (const [x, zz, a] of [[7.9, 7.6, 0.4], [8.1, 8.6, 1.9], [9.2, 8.75, 2.7]]) k.add(cyl(0.004, 0.035, 0.42, 6), rust, x, MID + 0.035, zz, a, { rz: Math.PI / 2 });   // (their points, where they fell)
    B.col(9.12, z, 0.88, 0.32, MID + 0.75, { noStand: true }); }
  // (the two boulders at rest at the back's east side, as the ones that rolled here: K's)
  for (const [x, z, r] of [[9.25, 4.5, 0.76], [9.3, 3.25, 0.58]]) B.ccol(x, z, r, MID + 1.2, { noStand: true });

  // ---- the jets: five iron mouths in the rib's cut face, their feed along the rib and the west wall to the valve
  for (const [y, z] of JETS) { k.add(cyl(0.075, 0.095, 0.24, 10), rust2, 4.36, MID + y, z, 0, { rz: -Math.PI / 2 }); k.add(torus(0.085, 0.022, 6, 12), iron, 4.47, MID + y, z, Math.PI / 2); k.add(cyl(0.05, 0.05, 0.01, 8), dark, 4.485, MID + y, z, 0, { rz: -Math.PI / 2 }); }
  { const y = MID + 1.62, run = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0); k.add(cyl(0.06, 0.06, L, 8), iron, (x0 + x1) / 2, y, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0), { rz: Math.PI / 2 }); for (const t of [0.02, 0.5, 0.98]) k.add(cyl(0.085, 0.085, 0.07, 8), rust2, x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t, Math.atan2(-(z1 - z0), x1 - x0), { rz: Math.PI / 2 }); };
    run(1.05, 5.36, 4.1, 5.36); k.add(cyl(0.06, 0.06, 0.8, 8), iron, 4.1, y - 0.4, 5.36); run(4.1, 5.36, 4.1, 5.8); run(1.05, 5.36, 1.05, 4.3); k.add(cyl(0.06, 0.06, 0.75, 8), iron, 1.05, y - 0.36, 4.3); k.add(cyl(0.12, 0.14, 0.3, 10), rust2, 1.05, MID + 1.0, 4.3, 0, { rz: Math.PI / 2 }); k.add(cyl(0.06, 0.06, 1.0, 8), iron, 1.05, MID + 0.45, 4.3);
    B.col(0.95, 4.3, 0.25, 0.2, MID + 1.7, { noStand: true }); }
  const wheel = new THREE.Group(); wheel.name = 'wc_wheel'; wheel.position.set(1.29 - OX, MID + 1.0, 4.3 - OZ); wheel.rotation.y = Math.PI / 2; B0.group.add(wheel);
  { const m = MAT.paint('#a8402c', 0.9), w = new Kit(wheel); w.add(torus(0.24, 0.028, 7, 20), m); for (const a of [0, Math.PI / 3, -Math.PI / 3]) w.add(rbox(0.44, 0.035, 0.03, 0.008), m, 0, 0, 0, 0, { rz: a }); w.add(sphere(0.055, 8, 6), MAT.paint('#3a3c42', 0.9)); w.flush(); }
  const jets = new THREE.Group(); jets.name = 'wc_jets'; B0.group.add(jets);
  { const pos = [], uv = [], ix = []; for (const [y, z] of JETS) { const g = jetGeo(MID + y, z), n = pos.length / 3; pos.push(...g.pos); uv.push(...g.uv); ix.push(...g.ix.map((i) => i + n)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.translate(-OX, 0, -OZ);
    const m = new THREE.Mesh(g, jetM()); m.renderOrder = 3; m.name = 'wc_streams'; jets.add(m); }
  // (what stops him while they blow and he has no ward: story/wardcave2212.js turns it on and off)
  const P = THROAT; const wall = B.col((P.x0 + P.x1) / 2, (P.z0 + P.z1) / 2, (P.x1 - P.x0) / 2 + 0.1, (P.z1 - P.z0) / 2 - 0.05, 5, { noStand: true, seeThrough: true });

  // ---- the pedestal, square-cut, with the ward-stone on it, and the daylight it stands in
  B.col(px, pz, 0.45, 0.4, UP + 1.5, { noStand: true });
  const stone = new THREE.Group(); stone.name = 'wc_stone'; stone.position.set(px - OX, UP + 1.18, pz - OZ); B0.group.add(stone);
  { const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), MAT.glow('#bfe9ff', '#58b8e8', 1.1)); body.scale.set(0.85, 1.25, 0.85); stone.add(body); const ring = new THREE.Mesh(torus(0.26, 0.014, 6, 24), MAT.brass()); ring.rotation.x = 1.25; stone.add(ring); }
  { const g = new THREE.CylinderGeometry(0.42, 0.95, 5.2, 18, 1, true); const m = new THREE.Mesh(g, shaftM()); m.position.set(px - OX + 0.1, UP + 2.55, pz - OZ + 0.02); m.rotation.z = -0.1; m.renderOrder = 4; m.name = 'wc_shaft'; B0.group.add(m); }

  { const cap = new THREE.SphereGeometry(0.1, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2);   // (pale mushrooms, the other caves')
    for (const [x, y, z, sd, n] of [[1.2, MID, 3.5, 5, 6], [9.2, UP, 1.1, 8, 5], [1.25, MID, 7.5, 2, 4]]) for (let i = 0; i < n; i++) { const a = i * 2.4 + sd, r = i ? 0.1 + (i % 3) * 0.08 : 0, h = 0.08 + hash2(i, sd, 3) * 0.16, s = 0.6 + hash2(i, sd, 4) * 0.7, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; k.add(cyl(0.022 * s, 0.03 * s, h, 6), MAT.paint('#d6ccb6', 0.9), px, y + h / 2, pz); k.add(cap, MAT.paint(i % 2 ? '#a3906f' : '#b8a888', 0.9), px, y + h - 0.01, pz, a, { sx: s, sy: s * 0.75, sz: s }); } }

  // light: the shaft (warm, the room's strongest), the sea's at the door, a little cold fill, the stone's own
  B.light('#ffe2ae', 6.5, 6.5, px + 0.2, UP + 2.6, pz + 1.0);
  B.light('#a9ecf2', 2.4, 7, 7.6, 1.5, 11.0);
  B.light('#8fd4f4', 1.0, 3.2, px, UP + 1.3, pz + 0.5);
  B0.finish();
  // (a save made in the throat, or an old one: on the entry side)
  const T0 = W(P.x0 - 0.5, P.z0 - 0.4), T1 = W(P.x1 + 0.5, P.z1 + 0.4), IN = W(5.3, 7.9);
  R.saneSpot = (at) => at.x > T0.x && at.x < T1.x && at.z > T0.z && at.z < T1.z ? { x: IN.x, z: IN.z, a: Math.PI } : null;
  R.wc = { jets, wall, wheel, stone, T0, T1, zMid: W(0, (P.z0 + P.z1) / 2).z, x0: W(P.x0, 0).x, x1: W(P.x1, 0).x, z0: W(0, P.z0).z, z1: W(0, P.z1).z, spray: { ...W(6.2, 0), y: MID },
    at: { valve: { ...W(1.75, 4.3), r: 1.1 }, stone: { ...W(px, 2.0), r: 1.1 }, saw: { ...W(2.7, 8.15), r: 1.45 }, jets: { ...W(5.3, 7.5), r: 1.0 } } };
  let time = 0; R.updaters.push((dt) => { time += dt; waterM().map.offset.set(time * 0.012, -time * 0.05); seaLight.map.offset.set(Math.sin(time * 0.5) * 0.05, time * 0.03); seaLight.opacity = 0.8 + 0.2 * Math.sin(time * 1.1); if (jets.visible) jetM().map.offset.y = -time * 3.2; stone.rotation.y = time * 0.5; stone.position.y = UP + 1.18 + Math.sin(time * 1.4) * 0.03; });
  return { wardcave: R };
}
