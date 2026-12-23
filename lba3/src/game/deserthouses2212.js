// DESERTHOUSES-2212 (docs/lba-maturity/DESERTHOUSES-2212.md; the owner approved it): the houses of Port Ludo and Kesh with
// depth and a face of their own. The sizes, places, doors, colliders and landings are desert.js's and
// desert1812/kesh.js's, untouched: this file only draws a house's body in place of the grey stone boxes, from the pieces
// built in Blender (assets/poly/deserthouses2212.json, tools/blender/deserthouses2212_poly.py; vertex colours, the AO
// baked in them). Two slots more than the kits': `plaster`, on a calm lime plaster painted here (a 4 m tile: broad soft
// clouds, a fine grain, two hairlines), and `rubble`, the old grey stone under it, on the houses' own stone texture.
//   PIECE   kesh.js HOUSES' index → its piece: S39 the keyhole house, building 27 on the lane, S35 the flat house
// `dark`, a house's inner box: it keeps the sun out of the rooms in the shadow map and is not drawn (darkM below).
// ?deserthouses2212=old: every house as before; =old-graniteHouse (several joined by commas): only that piece's;
// =old-dark: the inner boxes drawn, as they were until the night look of 22.12.
import * as THREE from 'three';
import { makeKit, kitMaterial } from './kitpack.js';
import { ctex, tm, wrap9 } from './kit.js';

export const DH2212 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('deserthouses2212') !== 'old'; } catch { return true; } })();
const Q22 = (() => { try { return (new URLSearchParams(globalThis.location?.search || '').get('deserthouses2212') || '').split(','); } catch { return []; } })();
export const KEY2212 = '2212h';
export const DH2212_URL = 'assets/poly/deserthouses2212.json';
export const DH2212_KIT = makeKit(DH2212_URL, 'deserthouses2212');
const PIECE = { 0: 'keyholeHouse', 1: 'laneHouse', 3: 'carriersHouse', 4: 'flatHouse' };
const PLASTER_TILE = 4, STONE_TILE = 2.2, STONE_Y = 0.575, ASHLAR_TILE = 4.4;   // (metres; the stone's as the boxes had it, raised so that its foot is one whole course)

// the plaster: near white, so the vertex colours keep the tone; nothing in it darker than 8 %
export const plasterTex = () => ctex('dh2212-plaster', 512, 512, (x, S) => {
  let s = 2212; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, S, S);
  const blot = (n, r0, r1, a, cols) => { for (let i = 0; i < n; i++) { const px = r() * S, py = r() * S, R = r0 + r() * (r1 - r0), q = 0.55 + r() * 0.45, rot = r() * 3.1, c = cols[Math.floor(r() * cols.length)];
    wrap9(S, (ox, oy) => { x.save(); x.translate(px + ox, py + oy); x.rotate(rot); x.scale(1, q); const g = x.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(0.55, `rgba(${c},${a * 0.6})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(-R, -R, 2 * R, 2 * R); x.restore(); }); } };
  blot(16, 70, 150, 0.3, ['222,212,196', '255,253,247', '230,221,206']);          // broad clouds, about a metre across
  blot(60, 14, 44, 0.16, ['214,203,186', '255,252,245']);                          // the trowel's patches
  for (let i = 0; i < 1500; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(150,132,108,0.13)'; const w = 1 + r() * 1.6; x.fillRect(r() * S, r() * S, w, w * 0.8); }   // the sand in it
  x.lineCap = 'round';
  for (let i = 0; i < 2; i++) { let px = 40 + r() * (S - 80), py = 40 + r() * (S - 140), a = 1.2 + r() * 0.8; x.strokeStyle = 'rgba(140,120,96,0.24)'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(px, py);
    for (let k = 0; k < 7; k++) { a += (r() - 0.5) * 1.1; px += Math.cos(a) * 11; py += Math.sin(a) * 11; x.lineTo(px, py); } x.stroke(); }   // two hairlines in sixteen square metres
});
// Baldino's stone: large dressed blocks, 0.44 m courses, soft joints, the blocks' tones within 5 %; a 4.4 m tile
export const ashlarTex = () => ctex('dh2212-ashlar', 512, 512, (x, S) => {
  let s = 3838; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647), n = 10, H = S / n;
  x.fillStyle = '#a89f90'; x.fillRect(0, 0, S, S);
  for (let j = 0; j < n; j++) {
    const k = 4, off = r() * S, cuts = []; let u = 0; for (let i = 0; i < k; i++) { cuts.push(u); u += (S / k) * (0.82 + 0.36 * r()); } const sc = S / u;
    for (let i = 0; i < k; i++) { const a = cuts[i] * sc + off, w = ((i + 1 < k ? cuts[i + 1] : u) - cuts[i]) * sc, t = Math.round(186 + (r() - 0.5) * 18), y = j * H;
      for (const o of [-S, 0]) { const g = x.createLinearGradient(0, y, 0, y + H); g.addColorStop(0, `rgb(${t + 7},${t + 1},${t - 12})`); g.addColorStop(1, `rgb(${t - 7},${t - 13},${t - 26})`); x.fillStyle = g; x.beginPath(); x.roundRect(a + o + 1.4, y + 1.4, w - 2.8, H - 2.8, 5); x.fill(); } }
  }
  for (let i = 0; i < 60; i++) { const px = r() * S, py = r() * S, R = 16 + r() * 40, c = r() < 0.5 ? '255,250,238' : '120,108,92'; wrap9(S, (ox, oy) => { const g = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, R); g.addColorStop(0, `rgba(${c},0.10)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(px + ox - R, py + oy - R, 2 * R, 2 * R); }); }
  for (let i = 0; i < 900; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.13)' : 'rgba(80,68,52,0.13)'; const w = 1 + r() * 1.8; x.fillRect(r() * S, r() * S, w, w * 0.8); }
});
const ashlarM = () => tm(ashlarTex(), { rough: 0.92, vc: true });
const plasterM = () => tm(plasterTex(), { rough: 0.94, vc: true });
const rubbleM = () => tm('stone', { rough: 0.92, vc: true });
// the inner box's: the play camera passes through a house beside a lane, and saw it as a black block. Not visible, so the
// main pass has no draw of it; engine/shadowcull.js casts a still mesh by its triangles alone, on a material of its own
let DARK = null;
const darkM = () => { if (!DARK) { DARK = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); DARK.visible = false; DARK.name = 'dh2212-dark'; } return DARK; };

// a slot's geometry with world-metre UVs: each triangle on its own plane's two axes (kit.js boxUV's rule, whole triangles)
const UVD = new Map();
function planar(name, kind, tile, dy = 0) {
  const key = name + '/' + kind; if (UVD.has(key)) return UVD.get(key);
  const src = DH2212_KIT.geometry(name, kind); if (!src) return null;
  const g = src.toNonIndexed(), p = g.attributes.position, uv = new Float32Array(p.count * 2);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); b.cross(c);
    const ax = Math.abs(b.x), ay = Math.abs(b.y), az = Math.abs(b.z), sx = Math.sign(b.x) || 1, sz = Math.sign(b.z) || 1;
    for (let k = i; k < i + 3; k++) {
      const X = p.getX(k), Y = p.getY(k), Z = p.getZ(k);
      const [u, v] = ay > ax && ay > az ? [X, Z] : ax > az ? [-Z * sx + 1.3, Y + dy] : [X * sz, Y + dy];
      uv[k * 2] = u / tile; uv[k * 2 + 1] = v / tile;
    }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  UVD.set(key, g);
  return g;
}

// a piece's slots into a batch at (x, y, z) turned ry; false: not switched on, or the kit not here
function put(B, name, x, y, z, ry = 0, m = 1) {
  if (Q22.includes('old-' + name)) return false;
  const E = DH2212 && DH2212_KIT.data()?.pieces?.[name];
  if (!E) { if (DH2212) console.warn('deserthouses2212: the kit did not come;', name, 'as before'); return false; }
  for (const kind of Object.keys(E.slots)) {
    if (kind === 'plaster') B.add(planar(name, kind, PLASTER_TILE), plasterM(), x, y, z, 0, ry, 0, m, 1, 1);
    else if (kind === 'rubble') B.add(planar(name, kind, STONE_TILE, STONE_Y), rubbleM(), x, y, z, 0, ry, 0, m, 1, 1);
    else if (kind === 'ashlar') B.add(planar(name, kind, ASHLAR_TILE), ashlarM(), x, y, z, 0, ry, 0, m, 1, 1);
    else if (kind === 'dark') B.add(DH2212_KIT.geometry(name, kind), Q22.includes('old-dark') ? kitMaterial('cloth') : darkM(), x, y, z, 0, ry, 0, m, 1, 1);
    else B.add(DH2212_KIT.geometry(name, kind), kitMaterial(kind), x, y, z, 0, ry, 0, m, 1, 1);
  }
  return true;
}
// house i's body into its own batch (desert.js, the village of Kesh), y0 its floor in the house's group. false: not one of
// these, the switch, or the kit not here (the boxes are drawn as before)
export const houseBody2212 = (HB, i, y0) => (DH2212 && PIECE[i] ? put(HB, PIECE[i], 0, y0, 0) : false);
// Baldino's house (desert.js S38) into the island's batch at its door's level; what it returns is the stone for the gold
// dome's drum, which stays desert.js's, as the dome and the telescope
export const baldino2212 = (B, x, y, z, ry) => (put(B, 'baldinoHouse', x, y, z, ry) ? tm(ashlarTex(), { rough: 0.92, color: '#dfd9cd' }) : null);
// S36 (desert1812/oasisd1.js) and S40 (desertold.js), likewise; m -1: left and right swapped, as the kit's piece stands
export const granite2212 = (B, x, y, z, ry, m) => put(B, 'graniteHouse', x, y, z, ry, m);
export const bashir2212 = (B, x, y, z, ry) => put(B, 'bashirHouse', x, y, z, ry);
