// DESERTBITS-2112: what desertbits2112.js lays down, drawn (our own models, all in the island's batch):
//   buildDeck(C, M, api)   the bell deck, its piles, the gate on the shore (the kit's torchGate) and the bell in it
//   COFFIN                 the stone coffin as a kit piece (desertd4.js places it): geo(), slots, colliders, bounds
import * as THREE from 'three';
import { tm, pm, bbox, cyl, lathe, rod, cached, mergeGeos, ctex, wrap9 } from './kit.js';
import { DESERT1812K_KIT } from './desert1812plan.js';
import { kitMaterial } from './kitpack.js';
import { TEX2612, mat2612 } from '../engine/tex2612.js';
import { DK } from './desertbits2112.js';
import { DAO, LIN, onLow, print } from './aobake.js';   // (DESERTAO-2212: the coffins' soft shade; ?desertao2212=old, or ?coffinao2212=old for them alone)
import { COFFINAO } from './coffinao2212.js';

export function buildDeck({ B, col, H, W }, M, { solid, reads, opens }) {
  const { x0, x1, z, w, top, pileX, pileZ, gate } = DK, len = x0 - x1, cx = (x0 + x1) / 2;
  const wide = tm('wood', { color: '#ffd8a8' }), dark = tm('wood', { color: '#d2a47c' }), pale = tm('wood', { color: '#ffeccb' }), brass = pm('#c8a050', 0.4, { metalness: 0.6 });
  // nine boards along its length, the original's order: dark pairs between broad studded ones; one put in since
  const n = 9, bw = w / n, board = (l, m, bx, bz) => B.add(bbox(bw - 0.016, 0.14, l, 0.012, 1.6), m, bx, top - 0.07, bz, 0, Math.PI / 2, 0);   // (turned: the grain along the board)
  for (let k = 0; k < n; k++) {
    const bz = z - w / 2 + bw * (k + 0.5), stud = k % 3 === 1;
    if (k === 6) { const c = 3.3; board(c - 0.012, dark, x0 - c / 2, bz); board(len - c - 0.012, pale, x1 + (len - c) / 2, bz); }
    else board(len, stud ? wide : dark, cx, bz);
    if (stud) for (let i = 0; i < 7; i++) for (const s of [-1, 1]) B.add(cached('db-stud', () => new THREE.CylinderGeometry(0.018, 0.026, 0.012, 6, 1)), M.iron, x0 - 0.3 - i * (len - 0.6) / 6, top + 0.004, bz + s * 0.11);
  }
  B.add(bbox(len - 0.04, 0.03, w - 0.04, 0, 1.6), M.dark, cx, top - 0.157, z);   // (dark under the seams: no sand or water in lines between the boards)
  // the beams under it, and the two piles at its sea end, an iron hoop near the head of each
  for (const s of [-1, 1]) B.add(bbox(len - 0.06, 0.26, 0.2, 0.015, 1.6), M.dark, cx, top - 0.27, z + s * (w / 2 - 0.13));
  for (const bx of [x1 + 0.12, pileX, cx + 1.2]) B.add(bbox(0.2, 0.24, w - 0.42, 0.015, 1.6), M.dark, bx, top - 0.26, z);
  for (const s of [-1, 1]) { const pz = z + s * pileZ, y1 = top - 0.36, y0 = Math.min(H(pileX, pz), -1) - 0.5;
    B.add(lathe([[0, y0], [0.44, y0], [0.42, y1 - 0.04], [0.38, y1], [0, y1]], 12, 1.6), dark, pileX, 0, pz);
    for (const y of [y1 - 0.18, -0.02]) B.add(cached('db-hoop', () => new THREE.CylinderGeometry(0.445, 0.445, 0.07, 12, 1, true)), M.iron, pileX, y, pz); }
  col({ type: 'box', x: cx, z, hw: len / 2, hd: w / 2, top });

  // the gate on the shore, its foot on the ground; its log 2.7 to 3.0 m up, the bell under it, over his head
  const G = DESERT1812K_KIT.data()?.pieces?.torchGate, gy = Math.min(H(gate.x, gate.z - 1), H(gate.x, gate.z + 1));
  if (G) {
    for (const kind of Object.keys(G.slots)) B.add(DESERT1812K_KIT.geometry('torchGate', kind), kitMaterial(kind), gate.x, gy, gate.z, 0, Math.PI / 2, 0);
    for (const k of G.colliders) solid({ type: 'box', x: gate.x + k.z, z: gate.z - k.x, hw: k.d / 2, hd: k.w / 2, top: gy + k.y + k.h, noStand: true, seeThrough: true });
  } else for (const s of [-1, 1]) rod(B, [gate.x, gy - 0.3, gate.z + s], [gate.x, gy + 3, gate.z + s], 0.12, M.dark);
  const y = gy + 2.7;
  B.add(cached('db-strap', () => new THREE.CylinderGeometry(0.185, 0.185, 0.16, 10, 1, true)), brass, gate.x, y + 0.15, gate.z, Math.PI / 2, 0, 0);
  B.add(cyl(0.05, 0.05, 0.14, 8), brass, gate.x, y - 0.05, gate.z);
  B.add(cached('db-bell', () => lathe([[0, 0], [0.09, 0], [0.15, -0.05], [0.18, -0.2], [0.23, -0.34], [0.33, -0.44], [0.33, -0.48], [0.27, -0.46], [0, -0.3]].reverse(), 14)), brass, gate.x, y - 0.1, gate.z);
  rod(B, [gate.x, y - 0.42, gate.z], [gate.x, y - 0.6, gate.z + 0.03], 0.016, M.iron, 6);   // (the clapper, wrapped)
  B.add(cyl(0.06, 0.06, 0.13, 8), M.plank, gate.x, y - 0.62, gate.z + 0.03);
  rod(B, [gate.x, y - 0.56, gate.z + 0.05], [gate.x, y - 0.75, gate.z + 0.86], 0.013, M.wood, 6);   // (the rope, tied short to the post)
  reads.push({ id: 'bell', ...W(gate.x - 0.75, gate.z), r: 1.3 });
  opens.push({ x: cx, z });
}

// ------------------------------------------------------------------ the coffin
// The original's: 3.34 m long, 1.93 across the shoulders, 1.65 high, narrower at the feet, a stepped lid, a figure lying
// on it. Ours: an old master of the School in robe and pointed hood, the hands folded over a magic ball. The kit's frame:
// long along x, the head at −x (placed turned a quarter: the head to the mask's door), its foot at y −0.15.
const LID = 1.12;
// its stone: the mask's pale lilac grey, one calm piece (no joints, no pits): broad soft clouds and a faint grain
const STONE = () => tm(ctex('db-stone', 128, 128, (x) => {
  x.fillStyle = '#b7b0b8'; x.fillRect(0, 0, 128, 128);
  let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) { const a = R() * 128, b = R() * 128, r = 14 + R() * 22, c = R() < 0.5 ? '255,250,246' : '96,86,98'; wrap9(128, (dx, dy) => { const g = x.createRadialGradient(a + dx, b + dy, 0, a + dx, b + dy, r); g.addColorStop(0, `rgba(${c},0.13)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(a + dx - r, b + dy - r, 2 * r, 2 * r); }); }
  for (let i = 0; i < 260; i++) { x.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(70,60,72,0.10)'; x.fillRect(R() * 127 | 0, R() * 127 | 0, 1 + (R() * 2 | 0), 1); }
}), { vc: true, rough: 0.9 });
const OUT = [[1.65, 0.62], [-0.72, 0.95], [-1.65, 0.56], [-1.65, -0.56], [-0.72, -0.95], [1.65, -0.62]];
const TIERS = [[-0.15, 0], [0.1, 0], [0.14, 0.05], [0.82, 0.05], [0.84, 0.1], [0.87, 0.1], [0.89, 0], [0.98, 0], [1.05, 0.1], [1.05, 0.17], [LID, 0.19]];
const inset = (d) => OUT.map(([x, z]) => [x - Math.sign(x) * d * (Math.abs(x) > 1 ? 1 : 0), z - Math.sign(z) * d]);
function flat(tris) {   // faces with their own corners, the stone laid on them by the metre
  const g = new THREE.BufferGeometry(), p = new Float32Array(tris.flat(2));
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.computeVertexNormals();
  return g;
}
function body() {
  const T = [], ring = TIERS.map(([y, d]) => inset(d).map(([x, z]) => [x, y, z]));
  for (let t = 0; t + 1 < ring.length; t++) for (let k = 0; k < 6; k++) { const a = ring[t][k], b = ring[t][(k + 1) % 6], c = ring[t + 1][(k + 1) % 6], d = ring[t + 1][k]; T.push([a, b, c], [a, c, d]); }
  const top = ring[ring.length - 1]; for (let k = 1; k < 5; k++) T.push([top[0], top[k], top[k + 1]]);
  // (each face out of the coffin: its winding turned where it looks in)
  for (const t of T) { const [a, b, c] = t, u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const m = [(a[0] + b[0] + c[0]) / 3 * 0.35, Math.abs(n[1]) > Math.abs(n[0]) + Math.abs(n[2]) ? 1 : 0, (a[2] + b[2] + c[2]) / 3]; if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) t.reverse(); }
  return flat(T);
}
// the robe: half rounds along x [x, half width, height], the hem closed at the feet
const ROBE = [[-0.93, 0.13, 0.12], [-0.84, 0.3, 0.17], [-0.68, 0.38, 0.22], [-0.2, 0.33, 0.24], [0.2, 0.33, 0.2], [0.85, 0.44, 0.17], [0.98, 0.45, 0.15], [1.0, 0.4, 0]];
function robe() {
  const S = 10, pos = [], idx = [];
  for (const [x, w, h] of ROBE) for (let k = 0; k <= S; k++) { const a = Math.PI * k / S; pos.push(x, LID - 0.01 + h * Math.sin(a) ** 0.8, -w * Math.cos(a)); }
  for (let i = 0; i + 1 < ROBE.length; i++) for (let k = 0; k < S; k++) { const a = i * (S + 1) + k, b = a + 1, c = a + S + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function ball(x, y, z, rx, ry, rz, seg = 12) { const g = new THREE.SphereGeometry(1, seg, Math.max(6, seg - 4)); g.scale(rx, ry, rz); g.translate(x, y, z); return g; }
function arm(s) { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.72, 0.13, 0.34], [-0.42, 0.13, 0.4], [-0.14, 0.24, 0.2], [-0.1, 0.3, 0.09]].map(([x, y, z]) => new THREE.Vector3(x, LID + y, z * s))), 8, 0.075, 7); return g; }
// (DESERTAO-2212: the soft shade laid into the colours of the points it has: no new triangle. Not on Low, as the rest. The
//  print: the model it was worked out for; changed, the coffin is built without it: node tools/desertao2212_coffin.mjs)
const COFFIN_AO = DAO && (typeof location === 'undefined' || !/[?&]coffinao2212=old\b/.test(location.search));
export const coffinPrint = (g) => [g.attributes.position.count, ...print(g, new THREE.Matrix4())];
export const coffinShade = { on: false, why: 'not built' };
function shadeCoffin(g) {
  const p = coffinPrint(g), why = !COFFIN_AO ? 'old' : onLow() ? 'built on Low: plain' : !p.every((v, i) => Math.abs(v - COFFINAO.print[i]) < 2e-3) ? 'the model changed' : '';
  Object.assign(coffinShade, { on: !why, why });
  if (why) { if (why === 'the model changed') console.warn('aobake: the coffins\' shade is off (the model changed): node tools/desertao2212_coffin.mjs'); return g; }
  const f = Uint8Array.from(atob(COFFINAO.f), (c) => c.charCodeAt(0)), c = g.attributes.color;
  for (let i = 0; i < c.count; i++) { const k = LIN[f[i]]; c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); }
  return g;
}
export const COFFIN = {
  slots: { stone: 1 }, bounds: [-1.65, -0.15, -0.95, 1.65, 1.53, 0.95],
  colliders: [{ type: 'box', x: 0, y: -0.15, z: 0, w: 3.3, h: 1.7, d: 1.9, ry: 0, noStand: true }],
  spots: { lid: { p: [0, LID, 0] } },
  material: () => (TEX2612 ? mat2612('worn', '#b7b0b8', 0.9, { vertexColors: true }) : STONE()),
  geo: (bare = false) => cached(bare ? 'db-coffin-bare' : 'db-coffin', () => {
    const hood = new THREE.ConeGeometry(0.22, 0.42, 12); hood.rotateZ(Math.PI / 2 - 0.1); hood.translate(-1.28, LID + 0.18, 0);
    const brim = new THREE.TorusGeometry(0.2, 0.035, 6, 14); brim.rotateY(Math.PI / 2); brim.rotateZ(-0.1); brim.translate(-1.08, LID + 0.18, 0);
    const beard = new THREE.SphereGeometry(1, 12, 8); beard.scale(0.26, 0.05, 0.13); { const p = beard.attributes.position; for (let i = 0; i < p.count; i++) if (p.getX(i) > 0) p.setZ(i, p.getZ(i) * (1 - 2.6 * p.getX(i))); } beard.rotateZ(-0.06); beard.computeVertexNormals(); beard.translate(-0.78, LID + 0.25, 0);
    const pillow = bbox(0.52, 0.1, 0.72, 0.045, 2.6).clone(); pillow.translate(-1.13, LID + 0.04, 0);
    const parts = [body(), robe(), arm(1), arm(-1), pillow, hood, brim, beard, ball(-1.02, LID + 0.19, 0, 0.16, 0.15, 0.155), ball(-0.97, LID + 0.335, 0, 0.045, 0.035, 0.03, 8),
      ball(-0.08, LID + 0.33, 0, 0.1, 0.1, 0.1), ball(-0.1, LID + 0.3, 0.1, 0.085, 0.05, 0.05, 8), ball(-0.1, LID + 0.3, -0.1, 0.085, 0.05, 0.05, 8),
      ball(0.99, LID + 0.09, 0.15, 0.09, 0.13, 0.1, 10), ball(0.99, LID + 0.09, -0.15, 0.09, 0.13, 0.1, 10)];
    // the stone by the metre from the side each point looks to; darker down in the seams and at the foot, a little paler on
    // top: what twelve years of dust and shade do
    const list = parts.map((g) => { const p = g.attributes.position, q = g.attributes.normal, uv = new Float32Array(p.count * 2), c = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ax = Math.abs(q.getX(i)), ay = Math.abs(q.getY(i)), az = Math.abs(q.getZ(i));
        uv[i * 2] = (ay >= ax && ay >= az ? x : ax > az ? z : x) / 2.6; uv[i * 2 + 1] = (ay >= ax && ay >= az ? z : y) / 2.6;
        let v = y < LID ? 0.72 + 0.22 * Math.min(1, Math.max(0, (y + 0.1) / 0.5)) : 0.8 + 0.24 * Math.min(1, (y - LID) / 0.16); if (y > 0.83 && y < 0.88) v = 0.42; if (ay > 0.8 && y > 0.9 && y <= LID + 0.001) v = y > LID - 0.01 ? 0.74 : 0.9;
        c[i * 3] = v; c[i * 3 + 1] = v; c[i * 3 + 2] = v * 0.985; }
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return [g, new THREE.Matrix4()]; });
    const g = mergeGeos(list, true); g.computeBoundingSphere(); return bare ? g : shadeCoffin(g); }),
};
