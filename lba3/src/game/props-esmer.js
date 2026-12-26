// Esmer street furniture and set pieces for Zeelich's islands (src/game/zislands.js): bins, planters with
// Zeelich plants, sign posts with arrow boards, benches, crates, jars, market stalls, pennant lines, banners,
// hives and honey, flower beds, garlands, a statue plinth, gas pipes and machinery, cranes, warning signs, a
// radio mast, a landing stage with moored cloud skiffs. Our own pieces in our style (no original graphics):
// pastel plaster, brass, glazed tiles in teal/gold/rose, striped canvas, vertex-painted parts.
//
// Every builder draws into a kit.js Batch through a Place (a local frame at x,y,z turned ry about +y), so the
// pieces merge with the island's own meshes per material (one draw call per material for the whole island),
// and records the colliders it needs in Place.cols (island-local; the caller adds them to physics) and its
// footprint radius in Place.r (for spacing and the walkability check). Materials are the island builder's own
// where they exist (same kit.js cache keys), so most pieces add no new material at all.
import { DOORSISLES, LOW_HEAD, leafGeo, leafIron, portalGeo } from './doorsisles2612.js';   // (DOORS-ISLES-2612; ?doorsisles=old)
import { wayIn } from './waysin2312.js';
import * as THREE from 'three';
import { tm, pm, cached, bbox, boxUV, cyl, lathe, tube, compose, tint, ctex, brassM, VC, panelGeo, frameGeo, fillGeo } from './kit.js';
import { rng } from '../engine/math.js';
import { BUSY1812, calmCap } from './busy1812.js';   // (BUSY-1812: the caps calmer)
import { SWEEP318, sharedPost } from '../engine/sweep318.js';
import { keyJSON, cloneTex } from '../engine/textures.js';
import { tulipGeometry } from './vegetation.js';
import { W1812, stillWater, stillDisc } from './oldwater.js';   // (WATER-1812: the fountain's and the cloud catcher's water; ?water1812=old)
import { fitAdd } from './worldfit.js';
import { geo613, lamp613, mat613, tint613, piece613, K138 } from './props613.js';   // (PROPS-613: ORDER-132's barrel, cage lantern and washing line; ORDER-133's island pieces; ORDER-135's signs; each kit's ?props13x=old: the code-built ones)
import { KEY141, paint141, cloudSkiff141 } from './vehicles141.js';   // (VEHICLES-141: the cloud skiffs, the mine's ore cart; ?vehicles141=old: the code-built ones)
import { armCols, signCol } from './signcol.js';   // (WORLD-SENSE P229: a signpost's arms)
import { AWNING317, KNOB_IN, knobGeo as knob317, blockGeo, rodGeo, site } from './fittings.js';   // (AWNING-317: the stalls', struts' and banners' fittings)
// (PROPS-138B: ORDER-138's isles kit, docs/lba-maturity/PROPS-138.md: the bin, the brass post, the bollard, the pole, the
//  deck rail's posts, the railing's bays, the jars, the honey jars, the gas bottles and the broken column; a piece or null
//  (`?props138b=old`, or its kit not there: the code-built one). Every island, Zeelich and Citadel's Zeelich harbour)
const k138 = (name, o) => geo613(K138.isles, name, o);

// ================================================================== materials (shared with zislands.js)
export const EM = {
  wood: () => tm('planks', { color: '#d8b080' }),
  stone: () => tm('stone', { color: '#ecdce4' }),
  brass: () => brassM(),
  vc: () => VC(),
  glow: () => pm('#fff4d8', 0.3, { emissive: '#ffd890', emissiveIntensity: 1.2 }),
  tiles: () => cm(tileTex(), { rough: 0.45 }),
  canvas: (a, b) => cm(stripeTex(a, b), { rough: 0.9, side: THREE.DoubleSide }),
  metal: () => tm('metal', { color: '#a8b0b8', rough: 0.5, metal: 0.45 }),
  rust: () => tm('metal', { color: '#8a6a5a', rough: 0.7, metal: 0.3 }),
  teal: () => tm('teal', { rough: 0.55, metal: 0.3 }),
  hazard: () => tm('hazard', { rough: 0.7 }),
  pipe: () => tm('pipe', { rough: 0.5, metal: 0.35 }),
  honey: () => pm('#f2a428', 0.22, { emissive: '#a04a00', emissiveIntensity: 0.35 }),
  dark: () => pm('#2a2230', 0.7),
};

// a material for a painted canvas texture (kit.tm keys by name, which for a texture object isn't unique)
const CM = new Map();
export function cm(tex, opts = {}) {
  const key = tex.uuid + keyJSON(opts);
  if (!CM.has(key)) CM.set(key, new THREE.MeshStandardMaterial({ map: tex, color: opts.color || '#ffffff', roughness: opts.rough ?? 0.88, metalness: opts.metal ?? 0, side: opts.side ?? THREE.FrontSide }));
  return CM.get(key);
}
// glazed tiles: a band of diamonds (the Zeelich look), seamless
export const tileTex = (a = '#2f8a9a', b = '#e8b84a', c = '#d8608a') => ctex('etiles' + a + b + c, 128, 128, (x, S) => {
  x.fillStyle = '#f4ead8'; x.fillRect(0, 0, S, S);
  const q = S / 4;
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const cx = i * q + q / 2, cy = j * q + q / 2;
    x.fillStyle = (i + j) % 2 ? a : c;
    x.beginPath(); x.moveTo(cx, cy - q * 0.42); x.lineTo(cx + q * 0.42, cy); x.lineTo(cx, cy + q * 0.42); x.lineTo(cx - q * 0.42, cy); x.closePath(); x.fill();
    x.fillStyle = b; x.beginPath(); x.arc(cx, cy, q * 0.1, 0, 7); x.fill();
  }
  x.strokeStyle = 'rgba(90,60,50,0.35)'; x.lineWidth = 2;
  for (let k = 0; k <= 4; k++) { x.beginPath(); x.moveTo(k * q, 0); x.lineTo(k * q, S); x.stroke(); x.beginPath(); x.moveTo(0, k * q); x.lineTo(S, k * q); x.stroke(); }
});
export const stripeTex = (a, b) => ctex('estripe' + a + b, 64, 64, (x, S) => {
  for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect((i * S) / 4, 0, S / 4, S); }
  const r = rng(a.length * 7 + b.length); x.fillStyle = 'rgba(0,0,0,0.07)';
  for (let i = 0; i < 40; i++) x.fillRect(r() * S, r() * S, 1, 4);
});

// the sign boards' words: one atlas for every island (a row per word), cream letters on plum
const SIGN_ROWS = 48;
let SIGN_WORDS = [];
export function setSignWords(words) { SIGN_WORDS = [...new Set(words)].slice(0, SIGN_ROWS); }
const signTex = () => ctex('esigns' + SIGN_WORDS.join('|'), 256, 3072, (x, W, H) => {
  const rh = H / SIGN_ROWS;
  SIGN_WORDS.forEach((w, i) => {
    const y = i * rh;
    x.fillStyle = '#5a2e52'; x.fillRect(0, y, W, rh);
    x.fillStyle = '#7a4a6a'; x.fillRect(0, y + rh - 4, W, 4);
    x.strokeStyle = '#e8c070'; x.lineWidth = 4; x.strokeRect(5, y + 5, W - 10, rh - 10);
    let size = 40; x.font = `bold ${size}px sans-serif`;
    while (x.measureText(w).width > W - 26 && size > 14) { size--; x.font = `bold ${size}px sans-serif`; }
    x.fillStyle = '#fbeede'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(w, W / 2, y + rh / 2 + 1);
  });
}, false);
export const signMat = () => cm(signTex(), { rough: 0.7 });
// a plane showing word i of the atlas
function wordPlane(word, w, h) {
  const i = Math.max(0, SIGN_WORDS.indexOf(word));
  return cached(`eword${word}|${w}|${h}|${SIGN_WORDS.length}`, () => {
    const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv;
    const v0 = 1 - (i + 1) / SIGN_ROWS, v1 = 1 - i / SIGN_ROWS;
    for (let k = 0; k < uv.count; k++) uv.setY(k, uv.getY(k) > 0.5 ? v1 - 0.002 : v0 + 0.002);
    return g;
  });
}

// ================================================================== a local frame
export class Place {
  constructor(B, x, y, z, ry = 0) { this.B = B; this.x = x; this.y = y; this.z = z; this.ry = ry; this.c = Math.cos(ry); this.s = Math.sin(ry); this.cols = []; this.r = 0.5; this.extra = []; }
  pt(lx, lz) { return [this.x + this.c * lx + this.s * lz, this.z - this.s * lx + this.c * lz]; }
  add(geo, mat, lx = 0, ly = 0, lz = 0, rx = 0, lry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const [wx, wz] = this.pt(lx, lz);
    this.B.add(geo, mat, wx, this.y + ly, wz, rx, this.ry + lry, rz, sx, sy, sz);
    return this;
  }
  cyl(lx, lz, r, top, o = {}) { const [x, z] = this.pt(lx, lz); this.cols.push({ type: 'cyl', x, z, r, top: this.y + top, noStand: true, seeThrough: true, ...o }); }
  box(lx, lz, hw, hd, top, o = {}) { const [x, z] = this.pt(lx, lz); this.cols.push({ type: 'box', x, z, hw, hd, rot: this.ry + (o.lry || 0), top: this.y + top, noStand: true, seeThrough: true, ...o }); }
}
const T = (geo, color, key) => cached('etint' + key + color, () => tint(geo, color));

// ================================================================== street furniture
// waste bin: an eight-sided painted body with brass bands and a domed lid
export function bin(P, { color = '#2f7f86' } = {}) {
  // (PROPS-138B: the kit's teal bin, panelled, banded, its lid and slot; another colour is another piece: the old one)
  const kb = color === '#2f7f86' && k138('bin');
  if (kb) { P.add(kb, mat613(), 0, 0, 0, 0, Math.PI / 8); P.cyl(0, 0, 0.34, 1.05); P.r = 0.45; return P; }
  const body = cached('ebin', () => lathe([[0, 0], [0.24, 0], [0.27, 0.04], [0.3, 0.72], [0.31, 0.76], [0, 0.76]], 8));
  P.add(T(body, color, 'bin'), EM.vc(), 0, 0, 0, 0, Math.PI / 8);
  for (const y of [0.12, 0.62]) P.add(cached('ebinband' + y, () => new THREE.TorusGeometry(y < 0.3 ? 0.265 : 0.3, 0.022, 4, 8).rotateX(Math.PI / 2)), EM.brass(), 0, y, 0, 0, Math.PI / 8);
  P.add(cached('ebinlid', () => lathe([[0, 0], [0.33, 0], [0.32, 0.05], [0.24, 0.14], [0.08, 0.2], [0.05, 0.27], [0.07, 0.3], [0, 0.31]], 8)), EM.brass(), 0, 0.76, 0, 0, Math.PI / 8);
  P.add(cached('ebinslot', () => bbox(0.26, 0.07, 0.04, 0.01)), EM.dark(), 0, 0.68, 0.29);
  P.cyl(0, 0, 0.34, 1.05); P.r = 0.45;
  return P;
}

// Zeelich plants (orb stalks, striped bulbs, curl ferns), vertex-coloured, glowing orbs
export function zplant(P, kind, lx = 0, ly = 0, lz = 0, s = 1) {
  const r = rng(Math.round((P.x * 13 + P.z * 7 + kind) * 10));
  if (kind === 0) {
    const stem = cached('eorbstem', () => compose([0, 1, 2, 3, 4].map((k) => { const a = (k / 5) * Math.PI * 2, hh = 0.8 + (k % 3) * 0.3; return [tint(tube([[0, 0, 0], [Math.sin(a) * 0.12, hh * 0.5, Math.cos(a) * 0.12], [Math.sin(a) * 0.3, hh, Math.cos(a) * 0.3]], 0.025, 4, 1), '#4a9a6a')]; }).concat([[tint(new THREE.SphereGeometry(0.3, 8, 5), '#3f7a4a'), 0, 0.05, 0, 0, 0, 0, 1, 0.45, 1]]), true));
    P.add(stem, EM.vc(), lx, ly, lz, 0, r() * 6, 0, s);
    const orbs = cached('eorbs', () => compose([0, 1, 2, 3, 4].map((k) => { const a = (k / 5) * Math.PI * 2, hh = 0.8 + (k % 3) * 0.3; return [tint(new THREE.SphereGeometry(0.085 + (k % 2) * 0.03, 8, 6), ['#ffd0f0', '#c8f8ff', '#fff0b0'][k % 3]), Math.sin(a) * 0.3, hh + 0.05, Math.cos(a) * 0.3]; }), true));
    P.add(orbs, glowVC(), lx, ly, lz, 0, r() * 6, 0, s);
  } else if (kind === 1) {
    const g = cached('ebulbplant', () => {
      const bulb = lathe([[0, 0], [0.2, 0.05], [0.27, 0.2], [0.22, 0.4], [0.1, 0.56], [0.03, 0.74], [0, 0.76]], 10);
      const c = [], p = bulb.attributes.position, cc = new THREE.Color();
      for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)); cc.set(Math.floor(((a + Math.PI) / (Math.PI * 2)) * 10 + p.getY(i) * 3) % 2 ? '#c860d0' : '#f0a0d8'); c.push(cc.r, cc.g, cc.b); }
      bulb.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
      const parts = [[bulb, 0, 0, 0], [bulb, 0.28, 0, 0.14, 0, 1, 0.2, 0.7], [bulb, -0.24, 0, -0.18, 0, 2, -0.2, 0.6]];
      for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; parts.push([tint(new THREE.SphereGeometry(0.33, 7, 4), '#5aa86a'), Math.sin(a) * 0.3, 0.1, Math.cos(a) * 0.3, 0.3, a, 0, 0.35, 0.08, 1]); }
      return compose(parts, true);
    });
    P.add(g, EM.vc(), lx, ly, lz, 0, r() * 6, 0, s);
  } else {
    const g = cached('ecurlfern', () => compose([0, 1, 2, 3, 4, 5].map((k) => {
      const a = (k / 6) * Math.PI * 2, pts = [];
      for (let i = 0; i <= 8; i++) { const t = i / 8, rr = 0.5 * (1 - t * 0.6), ang = t * 4; pts.push([Math.sin(a) * (0.1 + t * 0.55) + Math.sin(a + 1.6) * Math.sin(ang) * 0.12 * t, 0.15 + Math.sin(t * 2.6) * 0.8 * rr + t * 0.25, Math.cos(a) * (0.1 + t * 0.55) + Math.cos(a + 1.6) * Math.sin(ang) * 0.12 * t]); }
      return [tint(tube(pts, 0.045, 4, 1), k % 2 ? '#3f9a8a' : '#58b070')];
    }), true));
    P.add(g, EM.vc(), lx, ly, lz, 0, r() * 6, 0, s);
  }
}
// the orbs glow (their own vertex colours, a shared emissive)
const glowVC = () => pm('#ffffff', 0.35, { vertexColors: true, emissive: '#ffb0d8', emissiveIntensity: 0.6 });

// planter: a turned stone pot with a tiled band, a Zeelich plant in it
export function planter(P, { kind = 0, big = false } = {}) {
  const s = big ? 1.25 : 1;
  P.add(cached('epot', () => lathe([[0, 0.05], [0.5, 0], [0.58, 0.07], [0.56, 0.42], [0.64, 0.47], [0.64, 0.56], [0.5, 0.56], [0.5, 0.5], [0, 0.5]], 8, 1.2)), EM.stone(), 0, 0, 0, 0, Math.PI / 8, 0, s);
  P.add(cached('epotband', () => cyl(0.565, 0.565, 0.16, 8, 0.5, true)), EM.tiles(), 0, 0.24 * s, 0, 0, Math.PI / 8, 0, s);
  zplant(P, kind, 0, 0.5 * s, 0, 0.85 * s);
  P.cyl(0, 0, 0.66 * s, 0.9); P.r = 0.75 * s;
  return P;
}
// a long box planter (a curb of stone, a soil top, bushes and tulips)
export function boxPlanter(P, { len = 2.2, colors = ['#e8343a', '#f0c030', '#c050d0'] } = {}) {
  P.add(bbox(len, 0.5, 0.7, 0.04, 1.8), EM.stone(), 0, 0.25, 0);
  P.add(bbox(len - 0.02, 0.12, 0.72, 0.02, 0.5), EM.tiles(), 0, 0.42, 0);
  P.add(T(bbox(len - 0.16, 0.06, 0.56, 0.02), '#5a3a2a', 'soil' + len), EM.vc(), 0, 0.48, 0);
  const n = Math.round(len / 0.22);
  for (let i = 0; i < n; i++) for (const zz of [-0.14, 0.14]) {
    P.add(cached('etulip' + colors[(i + (zz > 0 ? 1 : 0)) % colors.length], () => tulipGeometry(colors[(i + (zz > 0 ? 1 : 0)) % colors.length])), EM.vc(), -len / 2 + 0.16 + (i + (zz > 0 ? 0.5 : 0)) * ((len - 0.32) / n), 0.5, zz, 0, i * 1.3, 0, 1.25);
  }
  P.box(0, 0, len / 2 + 0.02, 0.37, 0.75); P.r = len / 2 + 0.2;
  return P;
}

// bench: stone ends, a plank seat, a tiled back
export function bench(P) {
  for (const s of [-1, 1]) P.add(bbox(0.22, 0.46, 0.52, 0.05, 1), EM.stone(), s * 0.78, 0.23, 0);
  for (let k = 0; k < 3; k++) P.add(bbox(1.8, 0.06, 0.15, 0.02, 1), EM.wood(), 0, 0.49, -0.17 + k * 0.17);
  P.add(bbox(1.86, 0.44, 0.09, 0.03, 1), EM.tiles(), 0, 0.82, -0.27, -0.1);
  for (const s of [-1, 1]) P.add(cyl(0.035, 0.035, 0.5, 6), EM.brass(), s * 0.78, 0.75, -0.27);
  P.box(0, 0, 0.95, 0.34, 0.85); P.r = 1.0;
  return P;
}

// lamp: the Esmer street lamp (brass post, a curled arm, a lantern)
export function lamp(P) {
  const g = cached('elamp', () => compose([
    [lathe([[0, 0], [0.26, 0], [0.26, 0.1], [0.17, 0.2], [0.11, 0.5], [0.09, 0.58], [0.11, 0.64], [0, 0.64]], 8)],
    [cyl(0.05, 0.065, 2.7, 8), 0, 1.95, 0], [new THREE.TorusGeometry(0.085, 0.022, 4, 10).rotateX(Math.PI / 2), 0, 1.1, 0],
    [tube([[0, 3.2, 0], [0.12, 3.52, 0], [0.4, 3.6, 0], [0.6, 3.48, 0], [0.62, 3.34, 0]], 0.03, 5, 1)],
    [lathe([[0, 0], [0.19, 0.02], [0.15, 0.11], [0.06, 0.24], [0.02, 0.36], [0, 0.38]], 8), 0.62, 3.18, 0],
    [lathe([[0, 0], [0.13, 0], [0.15, 0.04], [0.11, 0.06], [0, 0.06]], 8), 0.62, 2.66, 0],
    [lathe([[0, 0], [0.04, 0], [0.04, 0.3], [0.08, 0.36], [0, 0.46]], 6), 0, 3.2, 0],
  ]));
  P.add(g, EM.brass());
  P.add(cached('elampglass', () => lathe([[0.05, 0], [0.14, 0.08], [0.18, 0.27], [0.14, 0.44], [0.06, 0.52]], 8).translate(0.62, 2.68, 0)), EM.glow());
  P.cyl(0, 0, 0.22, 3.4); P.r = 0.4;
  return P;
}

// sign post: a brass post, a finial, arrow boards at their own headings (world angles: 0 = +z) with words
export function signpost(P, boards) {
  // (PROPS-613: ORDER-135's brass post, banded; plum arrows (root at the post's axis, as the old frame) with the words
  //  (the game's atlas, wordPlane) on the `label` spot both sides, `arm0.step` apart; the arms' thin colliders their size)
  const kp = geo613(135, 'esPost');
  if (kp) {
    const a0 = piece613(135, 'esPost').spots.arm0, A = piece613(135, 'esArm'), lb = A.spots.label, c = A.colliders[0];
    P.add(kp, mat613());
    boards.forEach((b, i) => {
      const y = a0.p[1] - i * a0.step, lry = Math.atan2(-Math.cos(b.ang), Math.sin(b.ang)) - P.ry;
      const at = (d) => [Math.cos(lry) * d, -Math.sin(lry) * d], nx = Math.sin(lry) * lb.p[2], nz = Math.cos(lry) * lb.p[2];
      P.add(geo613(135, 'esArm'), mat613(), 0, y, 0, 0, lry);
      const [tx, tz] = at(lb.p[0]);
      P.add(wordPlane(b.text, lb.w, lb.h), signMat(), tx + nx, y + lb.p[1], tz + nz, 0, lry);
      P.add(wordPlane(b.text, lb.w, lb.h), signMat(), tx - nx, y + lb.p[1], tz - nz, 0, lry + Math.PI);
    });
    P.cyl(0, 0, 0.18, 3.0); P.r = 0.5;
    armCols((cc) => P.cols.push(cc), P.x, P.z, P.y, boards.map((b, i) => { const y = a0.p[1] - i * a0.step; return { a: b.ang, from: c.x - c.w / 2, len: c.w, y0: y + c.y, y1: y + c.y + c.h }; }));
    return P;
  }
  P.add(cached('esignpost', () => compose([
    [lathe([[0, 0], [0.16, 0], [0.16, 0.08], [0.09, 0.16], [0, 0.16]], 8)],
    [cyl(0.045, 0.055, 2.75, 8), 0, 1.45, 0],
    [new THREE.SphereGeometry(0.09, 8, 6), 0, 2.88, 0],
    [lathe([[0, 0], [0.03, 0], [0.012, 0.18], [0, 0.2]], 6), 0, 2.95, 0],
  ])), EM.brass());
  const arrow = cached('earrow', () => { const s = new THREE.Shape(); s.moveTo(0, -0.13); s.lineTo(0.86, -0.13); s.lineTo(1.04, 0); s.lineTo(0.86, 0.13); s.lineTo(0, 0.13); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.045, bevelEnabled: false }); g.translate(0, 0, -0.0225); return tint(g, '#5a2e52'); });
  boards.forEach((b, i) => {
    const y = 2.45 - i * 0.34, ang = b.ang;   // the board's +x points along ang (world: x = sin, z = cos)
    const lry = Math.atan2(-Math.cos(ang), Math.sin(ang)) - P.ry;
    const at = (d) => [Math.cos(lry) * d, -Math.sin(lry) * d];
    const [ax, az] = at(0.06);
    P.add(arrow, EM.vc(), ax, y, az, 0, lry);
    const [tx, tz] = at(0.06 + 0.44);
    const nx = Math.sin(lry) * 0.026, nz = Math.cos(lry) * 0.026;   // the board's own +z (face normal)
    P.add(wordPlane(b.text, 0.8, 0.2), signMat(), tx + nx, y, tz + nz, 0, lry);
    P.add(wordPlane(b.text, 0.8, 0.2), signMat(), tx - nx, y, tz - nz, 0, lry + Math.PI);
  });
  P.cyl(0, 0, 0.18, 3.0); P.r = 0.5;
  // (WORLD-SENSE P229: the arrows at his head's height reach 1.1 m from the post: a thin collider each)
  armCols((c) => P.cols.push(c), P.x, P.z, P.y, boards.map((b, i) => { const y = 2.45 - i * 0.34; return { a: b.ang, from: 0.06, len: 1.04, y0: y - 0.13, y1: y + 0.13 }; }));
  return P;
}

// crates: planks in a frame of darker battens; 'nectar' has a painted band and a flower mark, 'cargo' is teal
export function crate(P, { s = 0.7, kind = 'wood', lx = 0, ly = 0, lz = 0, lry = 0 } = {}) {
  const sub = new Place(P.B, ...(() => { const [x, z] = P.pt(lx, lz); return [x, P.y + ly, z]; })(), P.ry + lry);
  if (kind === 'cargo') sub.add(cached('ecargo' + s, () => bbox(s * 1.3, s, s, 0.03, 1.2)), EM.teal(), 0, s / 2, 0);
  else sub.add(cached('ecrate' + s, () => bbox(s, s, s, 0.02, 0.7)), EM.wood(), 0, s / 2, 0);
  const w = kind === 'cargo' ? s * 1.3 : s;
  // edge battens
  const bat = cached('ecbat' + w + s, () => compose([[-1, -1], [1, -1], [-1, 1], [1, 1]].flatMap(([a, b]) => [
    [bbox(0.06, s + 0.02, 0.06, 0.01), a * (w / 2 - 0.02), s / 2, b * (s / 2 - 0.02)],
    [bbox(w + 0.02, 0.06, 0.06, 0.01), 0, (a > 0 ? s - 0.02 : 0.02), b * (s / 2 - 0.02)],
    [bbox(0.06, 0.06, s + 0.02, 0.01), a * (w / 2 - 0.02), (b > 0 ? s - 0.02 : 0.02), 0],
  ])));
  sub.add(kind === 'cargo' ? bat : T(bat, '#7a5232', 'bat' + w + s), kind === 'cargo' ? EM.brass() : EM.vc());
  if (kind === 'nectar') {
    sub.add(T(cached('ecband' + s, () => bbox(s + 0.025, s * 0.22, s + 0.025, 0.01)), '#f0b030', 'nb' + s), EM.vc(), 0, s * 0.55, 0);
    sub.add(T(cached('ecflower', () => compose([0, 1, 2, 3, 4].map((k) => [new THREE.CircleGeometry(0.07, 8), Math.sin(k * 1.257) * 0.08, Math.cos(k * 1.257) * 0.08, 0]))), '#c8406a', 'cf'), EM.vc(), 0, s * 0.55, s / 2 + 0.016);
  }
  P.cols.push(...sub.cols);
  return P;
}
// a stack of 2–4 crates (the bottom ones side by side), a collider round all of them
export function crateStack(P, { seed = 1, kind = 'wood', n = 3 } = {}) {
  const r = rng(seed * 97 + 3), s = 0.62 + r() * 0.12;
  const w = kind === 'cargo' ? s * 1.3 : s;
  crate(P, { s, kind, lx: -w * 0.52, lry: (r() - 0.5) * 0.15 });
  if (n > 1) crate(P, { s, kind, lx: w * 0.52, lry: (r() - 0.5) * 0.2 });
  if (n > 2) crate(P, { s: s * 0.86, kind, lx: (r() - 0.5) * 0.3, ly: s, lry: (r() - 0.5) * 0.5 });
  if (n > 3) crate(P, { s: s * 0.8, kind, lx: w * 0.3, lz: s * 0.95, lry: r() });
  P.box(0, n > 3 ? s * 0.45 : 0, w + 0.05, n > 3 ? s * 0.98 : s * 0.55, n > 2 ? s * 1.86 : s);
  P.r = w + 0.35;
  return P;
}
// barrel: staves and two brass hoops
export function barrel(P, { lx = 0, lz = 0, color = '#b07850' } = {}) {
  // (PROPS-613: ORDER-132's barrel: bulging staves in two shades, raised brass hoops, the lid in its chime; a darker
  //  `color` darkens it as it did the old one)
  const kg = geo613(132, 'barrel');
  if (kg) { P.add(tint613(kg, color, '#b07850'), mat613(), lx, 0, lz); P.cyl(lx, lz, 0.36, 0.9); P.r = Math.max(P.r, Math.hypot(lx, lz) + 0.45); return P; }
  P.add(T(cached('ebarrel', () => lathe([[0, 0], [0.27, 0], [0.32, 0.2], [0.34, 0.42], [0.32, 0.64], [0.27, 0.84], [0, 0.84]], 10)), color, 'barrel'), EM.vc(), lx, 0, lz);
  for (const y of [0.16, 0.68]) P.add(cached('ebhoop' + y, () => new THREE.TorusGeometry(0.31, 0.018, 4, 12).rotateX(Math.PI / 2)), EM.brass(), lx, y, lz);
  P.cyl(lx, lz, 0.36, 0.9); P.r = Math.max(P.r, Math.hypot(lx, lz) + 0.45);
  return P;
}
// jars: glazed, tiled ones in a cluster
export function jars(P, { n = 3, seed = 1 } = {}) {
  const r = rng(seed * 31 + 5), jar = cached('ejar', () => lathe([[0, 0], [0.16, 0], [0.24, 0.16], [0.25, 0.34], [0.16, 0.52], [0.1, 0.56], [0.12, 0.64], [0, 0.64]], 10, 0.5));
  let rad = 0;
  // (PROPS-138B: the kit's three glazed jars, tied cloths on two; a cluster of them for every three of the old jars, side
  //  by side, each turned its own way; its solid round them. The random draws taken as before, P.r as before)
  const kj = k138('jars', { count: false });
  if (kj) {
    for (let i = 0; i < n; i++) { const a = i * 2.4 + r(), d = i ? 0.38 + r() * 0.1 : 0, s = 0.8 + r() * 0.5; r(); rad = Math.max(rad, d + 0.26 * s); void a; }
    const m = Math.max(1, Math.round(n / 3));
    for (let j = 0; j < m; j++) P.add(k138('jars'), mat613(), (j - (m - 1) / 2) * 0.66, 0, 0, 0, seed * 1.3 + j * 2.1);
    P.cyl(0, 0, 0.33 * m, 0.55, { p138: true }); P.r = rad + 0.25;
    return P;
  }
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + r(), d = i ? 0.38 + r() * 0.1 : 0, s = 0.8 + r() * 0.5, x = Math.sin(a) * d, z = Math.cos(a) * d;
    P.add(jar, EM.tiles(), x, 0, z, 0, r() * 6, 0, s);
    rad = Math.max(rad, d + 0.26 * s);
  }
  P.cyl(0, 0, rad, 0.9); P.r = rad + 0.25;
  return P;
}
// honey jars: amber, a cloth cap tied with string (on a crate, a stall or the ground)
export function honeyJars(P, { n = 4, lx = 0, ly = 0, lz = 0, seed = 2, collide = true } = {}) {
  const r = rng(seed * 13 + 1);
  const jar = cached('ehjar', () => lathe([[0, 0], [0.09, 0], [0.11, 0.03], [0.11, 0.16], [0.08, 0.2], [0.08, 0.22], [0, 0.22]], 10));
  const cap = cached('ehcap', () => tint(lathe([[0, 0.2], [0.1, 0.2], [0.115, 0.17], [0.11, 0.24], [0.04, 0.27], [0, 0.27]], 8), '#f4e6c8'));
  // (PROPS-138B: the kit's three amber jars with tied cloth caps; one for every three of the old ones, in the old rows.
  //  The random draws taken as before)
  const kh = k138('honeyJars', { count: false });
  if (kh) {
    for (let i = 0; i < n; i++) { r(); r(); r(); }
    const m = Math.max(1, Math.round(n / 3));
    for (let j = 0; j < m; j++) P.add(k138('honeyJars'), mat613(), lx, ly, lz + (j - (m - 1) / 2) * 0.3, 0, seed * 0.9 + j * 1.7);
    if (collide && ly < 0.3) P.cyl(lx, lz, 0.4, 0.7);
    return P;
  }
  for (let i = 0; i < n; i++) {
    const x = lx + ((i % 3) - 1) * 0.24 + (r() - 0.5) * 0.04, z = lz + (Math.floor(i / 3) - 0.5) * 0.24, s = 0.9 + r() * 0.4;
    P.add(jar, EM.honey(), x, ly, z, 0, 0, 0, s);
    P.add(cap, EM.vc(), x, ly, z, 0, r() * 6, 0, s);
  }
  if (collide && ly < 0.3) P.cyl(lx, lz, 0.4, 0.7);
  return P;
}

// market stall: timber posts, a counter with a tiled front, a striped canopy, goods on it
export function stall(P, { a = '#e8608a', b = '#f8eee4', goods = 'fruit', seed = 1 } = {}) {
  const r = rng(seed * 7 + 11);
  // (AWNING-317: the canopy below: a row of teeth along x (16 cm deep every 0.45 m) tipped 0.24 rad toward +z, at 2.36 m.
  //  Over the back posts its underside is at 2.446 m (they ran 5 cm up through it), over the front ones at 2.054 m (they
  //  ran 15 cm up into it). All four now end 3 cm into a bolster laid to the underside there (the tooth's flank and the
  //  tip), 6 mm under it)
  if (AWNING317) for (const [px, pz] of [[-1.5, -0.8], [1.5, -0.8], [-1.5, 0.8], [1.5, 0.8]]) {
    const ta = 0.24, ys = -0.16 * (1.8 - Math.abs(px)) / 0.45, zs = (pz - ys * Math.sin(ta)) / Math.cos(ta);
    const yt = 2.36 + ys * Math.cos(ta) - zs * Math.sin(ta) - 0.006, rz = Math.sign(px) * Math.atan(0.16 / 0.45), bh = 0.06;
    P.add(cached('estallpost317' + pz, () => bbox(0.12, yt - 0.03, 0.12, 0.03, 1)), EM.wood(), px, (yt - 0.03) / 2, pz);
    // (its top: Rx(ta) Rz(rz) applied to its own up, as the batch's YXZ order composes them)
    P.add(blockGeo(0.2, bh), EM.wood(), px + bh * Math.sin(rz), yt - bh * Math.cos(rz) * Math.cos(ta), pz - bh * Math.cos(rz) * Math.sin(ta), ta, 0, rz);
  }
  else for (const [px, pz] of [[-1.5, -0.8], [1.5, -0.8], [-1.5, 0.8], [1.5, 0.8]]) P.add(bbox(0.12, pz < 0 ? 2.5 : 2.2, 0.12, 0.03, 1), EM.wood(), px, (pz < 0 ? 2.5 : 2.2) / 2, pz);
  if (AWNING317) site('esmer', 'market stall', [P.x, P.y + 2.3, P.z], P.B?.parent);
  P.add(bbox(3.2, 0.86, 0.66, 0.04, 1), EM.wood(), 0, 0.43, 0.55);
  P.add(bbox(3.3, 0.07, 0.8, 0.02, 1), EM.wood(), 0, 0.9, 0.55);
  P.add(bbox(3.2, 0.24, 0.05, 0.01, 0.5), EM.tiles(), 0, 0.66, 0.9);
  const canopy = cached('ecanopy', () => { const s = new THREE.Shape(); s.moveTo(-1.8, 0); for (let i = 0; i <= 8; i++) s.lineTo(-1.8 + (i / 8) * 3.6, i % 2 ? -0.16 : 0); s.lineTo(1.8, 0.05); s.lineTo(-1.8, 0.05); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 2.2, bevelEnabled: false }); g.translate(0, 0, -1.1); g.rotateX(0.24); return g; });
  // (the canopy's UVs from the extrude: stripes run along x)
  P.add(cached('ecanopyuv', () => { const g = canopy.clone(), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 0.9, p.getZ(i) / 0.9); return g; }), EM.canvas(a, b), 0, 2.36, 0);
  if (goods === 'fruit') {
    for (let i = 0; i < 22; i++) P.add(cached('efruit' + (i % 4), () => tint(new THREE.SphereGeometry(0.085 + (i % 4) * 0.014, 7, 5), ['#ff7a3a', '#e8d040', '#b048c8', '#f05070'][i % 4])), EM.vc(), -1.3 + (i % 11) * 0.24 + (r() - 0.5) * 0.05, 1.0 + Math.floor(i / 11) * 0.04, 0.42 + Math.floor(i / 11) * 0.26);
  } else if (goods === 'honey') honeyJars(P, { n: 6, lx: -0.6, ly: 0.94, lz: 0.55, seed, collide: false }), honeyJars(P, { n: 5, lx: 0.7, ly: 0.94, lz: 0.55, seed: seed + 1, collide: false });
  else if (goods === 'cloth') {
    for (let i = 0; i < 5; i++) P.add(T(cached('ebolt', () => cyl(0.09, 0.09, 0.62, 8).rotateZ(Math.PI / 2)), ['#3a7ac8', '#e8b84a', '#c84a7a', '#4aa88a', '#f4e6c8'][i], 'bolt' + i), EM.vc(), -1.1 + i * 0.5, 1.03, 0.5 + (i % 2) * 0.1, 0, (r() - 0.5) * 0.3);
  } else {
    jars(new Place(P.B, ...(() => { const [x, z] = P.pt(-0.8, 0.5); return [x, P.y + 0.94, z]; })(), P.ry), { n: 3, seed });
  }
  for (let i = 0; i < 2; i++) crate(P, { s: 0.5, lx: -1.1 + i * 2.1, lz: -0.45, lry: r() - 0.5 });
  P.cols.length = 0;   // (the crates' own colliders: the stall's covers them)
  P.box(0, 0.55, 1.65, 0.42, 1.0);
  for (const [px, pz] of [[-1.5, -0.8], [1.5, -0.8]]) P.cyl(px, pz, 0.12, 2.5);
  P.box(0, -0.45, 1.5, 0.3, 0.6);
  P.r = 1.9;
  return P;
}

// ================================================================== lines, banners, flags
// a rope sagging from a to b (island-local points), with pennants, flowers or lanterns hanging on it
export function hangingLine(B, a, b, { kind = 'pennants', colors = ['#e8608a', '#f0c040', '#3fa8b8', '#f4eee0', '#9a5ac8'], sag = 0.5, step = 0.45, seed = 1 } = {}) {
  const key = `eline${kind}${a.map((v) => v.toFixed(2))}${b.map((v) => v.toFixed(2))}${sag}${colors}`;
  const geo = cached(key, () => {
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(2, Math.round(L / step));
    const P = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
    const pts = []; for (let i = 0; i <= 12; i++) pts.push(P(i / 12));
    const parts = [[tint(tube(pts, 0.014, 4, 1), '#4a3a30')]];
    const ry = Math.atan2(b[0] - a[0], b[2] - a[2]) - Math.PI / 2;   // the line's direction is the local +x
    const r = rng(seed * 17 + 3);
    for (let i = 1; i < n; i++) {
      const p = P(i / n), c = colors[(i + seed) % colors.length];
      if (kind === 'pennants') {
        const g = cached('epennant' + c, () => { const s = new THREE.Shape(); s.moveTo(-0.15, 0); s.lineTo(0.15, 0); s.lineTo(0, -0.36); s.closePath(); return tint(new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false }).translate(0, 0, -0.006), c); });
        parts.push([g, p[0], p[1] - 0.01, p[2], (r() - 0.5) * 0.25, ry, 0]);
      } else if (kind === 'garland') {
        parts.push([cached('egflower' + c, () => tint(new THREE.SphereGeometry(0.075, 6, 4), c)), p[0], p[1] - 0.04, p[2]]);
        parts.push([cached('egleaf', () => tint(new THREE.SphereGeometry(0.07, 5, 3).scale(1.6, 0.4, 0.8), '#4a9a5a')), p[0] + 0.08, p[1] - 0.02, p[2], 0, ry + 0.5, 0.3]);
      }
    }
    return compose(parts, true);
  });
  B.add(geo, VC());
  if (kind === 'lanterns') {
    const lg = cached(key + 'L', () => {
      const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(2, Math.round(L / step)), parts = [];
      for (let i = 1; i < n; i++) { const t = i / n; parts.push([tint(lathe([[0, 0], [0.1, 0.04], [0.13, 0.14], [0.1, 0.25], [0, 0.29]], 8), colors[(i + seed) % colors.length]), a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t) - 0.32, a[2] + (b[2] - a[2]) * t]); }
      return compose(parts, true);
    });
    B.add(lg, glowVC());
  }
}
// pole: a brass mast with a ball finial (for lines) and an optional pennant flag at the top
export function pole(P, { h = 4.2, flag = null } = {}) {
  // (PROPS-138B: the kit's pole: a moulded stone foot, a brass mast in two diameters, collars and a ball; its height to h.
  //  The pennant stays the game's, where it was (the piece's `flag` spot))
  const kp = k138('pole');
  if (kp) P.add(kp, mat613(), 0, 0, 0, 0, 0, 0, 1, h / 4.2, 1);
  else {
  P.add(cached('epolebase', () => lathe([[0, 0], [0.2, 0], [0.2, 0.1], [0.11, 0.24], [0, 0.24]], 8)), EM.stone());
  P.add(cached('epole' + h, () => compose([[cyl(0.05, 0.065, h, 8), 0, h / 2, 0], [new THREE.SphereGeometry(0.1, 8, 6), 0, h + 0.05, 0]])), EM.brass());
  }
  if (flag) P.add(cached('epflag' + flag + h, () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(1.1, -0.22); s.lineTo(0, -0.5); s.closePath(); return tint(new THREE.ExtrudeGeometry(s, { depth: 0.015, bevelEnabled: false }).translate(0.06, h - 0.1, 0), flag); }), EM.vc());
  P.cyl(0, 0, 0.2, h); P.r = 0.4;
  return P;
}
// banner on a pole: a crossbar and a long cloth in bands with a diamond, swallow-tailed
export function bannerPole(P, { h = 5.2, colors = ['#7a3a8a', '#f0c040', '#f4eee0'] } = {}) {
  pole(P, { h });
  // (CAM-CROWN, WORKPLAN 9.11 Wave C item 5: the cloth, 0.7 m wide and 2.3 m long under the pole's top, hides him like a
  //  board: the play camera's sight lines count it — camera.js _line, `sight` — while the pole alone it still sees past.
  //  By Otringal's fountain the cloth crossed him for about a second on some walks)
  const pc = P.cols[P.cols.length - 1];
  if (pc) pc.sight = { r: 0.38, y0: P.y + h - 0.35 - 2.3, y1: P.y + h - 0.35 };
  const key = 'ebanner' + h + colors.join() + (AWNING317 ? '317' : '');
  if (AWNING317) site('esmer', 'banner pole', [P.x, P.y + h - 0.33, P.z], P.B?.parent);
  P.add(cached(key, () => {
    const w = 0.7, top = h - 0.35, len = 2.3, parts = [[tint(cyl(0.025, 0.025, w + 0.25, 6).rotateZ(Math.PI / 2), '#c8a050'), 0.0, top + 0.02, 0.07]];
    // (AWNING-317: the crossbar's two ends were cut off bare; a brass knob on each now, the bar's ends in their collars)
    if (AWNING317) for (const s of [-1, 1]) parts.push([tint(knob317(0.025, 0.045).clone().rotateZ(-s * Math.PI / 2), '#c8a050'), s * ((w + 0.25) / 2 - KNOB_IN * 0.045), top + 0.02, 0.07]);
    const bands = [[0, 0.18, colors[1]], [0.18, 1.7, colors[0]], [1.7, 1.82, colors[1]], [1.82, len, colors[0]]];
    for (const [y0, y1, c] of bands) {
      const s = new THREE.Shape();
      if (y1 === len) { s.moveTo(-w / 2, -y0); s.lineTo(w / 2, -y0); s.lineTo(w / 2, -len); s.lineTo(0, -len + 0.3); s.lineTo(-w / 2, -len); s.closePath(); }
      else { s.moveTo(-w / 2, -y0); s.lineTo(w / 2, -y0); s.lineTo(w / 2, -y1); s.lineTo(-w / 2, -y1); s.closePath(); }
      parts.push([tint(new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false }), c), 0, top, 0.06]);
    }
    const d = new THREE.Shape(); d.moveTo(0, -0.42); d.lineTo(0.22, -0.82); d.lineTo(0, -1.22); d.lineTo(-0.22, -0.82); d.closePath();
    parts.push([tint(new THREE.ExtrudeGeometry(d, { depth: 0.03, bevelEnabled: false }), colors[2]), 0, top, 0.055]);
    return compose(parts, true);
  }), EM.vc());
  return P;
}

// ================================================================== Mosquibee: hives, flower beds, giant flowers
// a skep hive: a ridged straw dome on a plank stand, its entrance facing +z
export function hive(P, { s = 1 } = {}) {
  // (PROPS-613: ORDER-133's straw skep in light and dark coils under its hackle cap, on a braced plank stand)
  const kg = geo613(133, 'hive');
  if (kg) { P.add(kg, mat613(), 0, 0, 0, 0, 0, 0, s); P.cyl(0, 0, 0.55 * s, 1.35 * s); P.r = 0.7 * s; return P; }
  P.add(cached('ehivestand', () => compose([[bbox(0.95, 0.08, 0.95, 0.02, 0.7), 0, 0.52, 0], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [bbox(0.08, 0.5, 0.08, 0.01, 0.5), a * 0.38, 0.25, b * 0.38])])), EM.wood(), 0, 0, 0, 0, 0, 0, s);
  P.add(cached('ehive', () => {
    const pts = []; for (let i = 0; i <= 9; i++) { const t = i / 9, r = 0.42 * Math.sqrt(Math.max(0, 1 - t * t * 0.92)) + (i % 2 ? 0.025 : 0); pts.push([r, t * 0.72]); } pts.push([0, 0.74]);
    return tint(lathe(pts, 12), '#e0b058');
  }), EM.vc(), 0, 0.56 * s, 0, 0, 0, 0, s);
  P.add(cached('ehivedoor', () => new THREE.CircleGeometry(0.08, 10, 0, Math.PI)), EM.dark(), 0, 0.58 * s, 0.415 * s, 0, 0, 0, s);
  P.cyl(0, 0, 0.55 * s, 1.35 * s); P.r = 0.7 * s;
  return P;
}
// a flower bed: a low stone curb, soil, tulips in rows
export function flowerBed(P, { w = 2.4, d = 1.2, colors = ['#f0c030', '#e8608a', '#f4eee0', '#c050d0'] } = {}) {
  for (const [x, z, a, b] of [[0, -d / 2, w, 0.16], [0, d / 2, w, 0.16], [-w / 2, 0, 0.16, d], [w / 2, 0, 0.16, d]]) P.add(bbox(a, 0.3, b, 0.03, 1.2), EM.stone(), x, 0.15, z);
  P.add(T(bbox(w - 0.14, 0.2, d - 0.14, 0.02), '#5a3a2a', 'bed' + w + d), EM.vc(), 0, 0.1, 0);
  const nx = Math.max(2, Math.round((w - 0.3) / 0.26)), nz = Math.max(2, Math.round((d - 0.3) / 0.26));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const c = colors[(i + j * 2) % colors.length];
    P.add(cached('etulip' + c, () => tulipGeometry(c)), EM.vc(), -w / 2 + 0.2 + i * ((w - 0.4) / (nx - 1)), 0.2, -d / 2 + 0.2 + j * ((d - 0.4) / (nz - 1)), 0, i * 1.7 + j, 0, 1.3);
  }
  P.box(0, 0, w / 2, d / 2, 0.7); P.r = Math.hypot(w, d) / 2 + 0.2;
  return P;
}
// giant flower: a curving stalk with a broad blossom (for the thin tall things round Mosquibee's hill)
export function giantFlower(P, { h = 4.4, color = '#f0c030', seed = 1 } = {}) {
  const r = rng(seed);
  P.add(cached('egstalk' + h, () => compose([
    [tint(tube([[0, 0, 0], [0.12, h * 0.4, 0.05], [0.3, h * 0.8, 0.0], [0.35, h, 0]], 0.07, 6, 1), '#4a9a4a')],
    [tint(new THREE.SphereGeometry(0.4, 7, 4).scale(1.6, 0.18, 0.6), '#5aa850'), 0.25, h * 0.35, 0, 0, 0.3, 0.35],
    [tint(new THREE.SphereGeometry(0.4, 7, 4).scale(1.4, 0.18, 0.6), '#5aa850'), -0.2, h * 0.55, 0, 0, 2.6, -0.3],
  ], true)), EM.vc());
  const head = cached('eghead' + color, () => {
    const parts = [];
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; parts.push([tint(new THREE.SphereGeometry(0.32, 7, 4).scale(1.0, 0.22, 0.5), color), Math.sin(a) * 0.34, 0, Math.cos(a) * 0.34, 0, a + Math.PI / 2, 0.3]); }
    parts.push([tint(new THREE.SphereGeometry(0.22, 8, 5).scale(1, 0.5, 1), '#7a4a20'), 0, 0.04, 0]);
    return compose(parts, true);
  });
  P.add(head, EM.vc(), 0.35, h + 0.05, 0, 0.5, r() * 6, 0);
  P.cyl(0, 0, 0.18, h); P.r = 0.5;
  return P;
}

// ================================================================== Celebration: a statue plinth, a festival stage
// stepped plinth with a brass sculpture (an orb held in turning rings over a twisted column)
export function statuePlinth(P) {
  P.add(bbox(3.2, 0.3, 3.2, 0.04, 1.8), EM.stone(), 0, 0.15, 0);
  P.add(bbox(2.4, 0.3, 2.4, 0.04, 1.8), EM.stone(), 0, 0.45, 0);
  P.add(bbox(1.3, 1.5, 1.3, 0.05, 1.8), EM.stone(), 0, 1.35, 0);
  P.add(bbox(1.34, 0.24, 1.34, 0.02, 0.5), EM.tiles(), 0, 1.92, 0);
  P.add(bbox(1.5, 0.12, 1.5, 0.03, 1.8), EM.stone(), 0, 2.16, 0);
  P.add(cached('estatcol', () => { const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push([Math.sin(t * 9) * 0.06, t * 1.6, Math.cos(t * 9) * 0.06]); } return compose([[tube(pts, 0.11, 6, 1)], [tube(pts.map(([x, y, z]) => [-x, y, -z]), 0.08, 6, 1)]]); }), EM.brass(), 0, 2.2, 0);
  P.add(cached('estatorb', () => new THREE.SphereGeometry(0.36, 14, 10)), pm('#9ff0ff', 0.25, { emissive: '#35c8ff', emissiveIntensity: 0.9, metalness: 0.2 }), 0, 4.15, 0);
  const rings = new THREE.Group(); rings.position.set(P.x, P.y + 4.15, P.z);
  const rm = brassM();
  for (const [r, a] of [[0.62, 0], [0.74, 1.1]]) { const m = new THREE.Mesh(cached('estatring' + r, () => new THREE.TorusGeometry(r, 0.03, 6, 32)), rm); m.rotation.set(Math.PI / 2 + a * 0.5, a, 0); m.castShadow = true; rings.add(m); }
  P.extra.push({ obj: rings, update: (dt, t) => { rings.children[0].rotation.y = t * 0.5; rings.children[1].rotation.x = t * 0.35; } });
  P.box(0, 0, 1.62, 1.62, 2.3, { seeThrough: false }); P.r = 2.4;
  return P;
}
// a low festival stage: a plank floor on stone feet, an arch of brass with a garland, two steps
export function stage(P, { w = 4.4, d = 2.6 } = {}) {
  P.add(bbox(w, 0.5, d, 0.04, 1.8), EM.stone(), 0, 0.25, 0);
  P.add(bbox(w + 0.08, 0.08, d + 0.08, 0.02, 1.2), EM.wood(), 0, 0.54, 0);
  P.add(bbox(1.4, 0.27, 0.5, 0.03, 1.2), EM.stone(), 0, 0.135, d / 2 + 0.25);
  P.add(cached('estagearch' + w, () => { const pts = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * (i / 16); pts.push([Math.cos(a) * (w / 2 - 0.2), 0.58 + Math.sin(a) * 2.6, -d / 2 + 0.25]); } return tube(pts, 0.07, 6, 1); }), EM.brass());
  P.add(cached('estagecurtain' + w, () => { const g = new THREE.PlaneGeometry(w - 0.6, 2.2, 8, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 4) * 0.06); g.computeVertexNormals(); return tint(g, '#8a3a7a'); }), EM.vc(), 0, 1.7, -d / 2 + 0.18);
  // (a standable floor: one can climb on the stage by the steps)
  const [x, z] = P.pt(0, 0); P.cols.push({ type: 'box', x, z, hw: w / 2, hd: d / 2, rot: P.ry, top: P.y + 0.58 });
  const [sx, sz] = P.pt(0, d / 2 + 0.25); P.cols.push({ type: 'box', x: sx, z: sz, hw: 0.7, hd: 0.25, rot: P.ry, top: P.y + 0.29 });
  P.r = Math.hypot(w, d) / 2 + 0.3;
  return P;
}

// ================================================================== Under Celebration: gas works
// a run of gas pipe on posts (points island-local, at their heights), flanges at the joints
export function pipeRun(B, pts, { r = 0.16, cols = null, gy = null } = {}) {
  B.add(cached('epiperun' + JSON.stringify(pts), () => tube(pts, r, 8, 1.6)), EM.pipe());
  const fl = cached('eflange' + r, () => new THREE.CylinderGeometry(r * 1.45, r * 1.45, 0.08, 10));
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
    const d = new THREE.Vector3(q[0] - o[0], q[1] - o[1], q[2] - o[2]).normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    B.addM(fl, EM.brass(), new THREE.Matrix4().compose(new THREE.Vector3(...p), quat, new THREE.Vector3(1, 1, 1)));
    // a post under each joint that stands clear of the ground
    if (gy) {
      const g = gy(p[0], p[2]), hgt = p[1] - r - g;
      if (hgt > 0.3) { B.add(cyl(0.07, 0.09, hgt, 6), EM.rust(), p[0], g + hgt / 2, p[2]); if (cols) cols.push({ type: 'cyl', x: p[0], z: p[2], r: 0.14, top: p[1] + r, noStand: true, seeThrough: true }); }
    }
  }
}
// a gas holder: a tall drum in a ring of lattice columns with a walkway band, valve wheel, gauge
export function gasHolder(P, { r = 2.6, h = 5.2 } = {}) {
  P.add(cached('egasdrum' + r + h, () => compose([[cyl(r, r, h, 20, 1.6), 0, h / 2, 0], [lathe([[r, 0], [r * 0.8, h * 0.08], [r * 0.3, h * 0.12], [0, h * 0.13]], 20), 0, h, 0]])), EM.teal());
  for (let k = 0; k < 4; k++) P.add(cached('egasband' + r + k, () => new THREE.TorusGeometry(r + 0.02, 0.045, 4, 24).rotateX(Math.PI / 2)), EM.brass(), 0, 0.4 + k * (h - 0.6) / 3, 0);
  const n = 8;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2, x = Math.sin(a) * (r + 0.55), z = Math.cos(a) * (r + 0.55);
    P.add(cached('egascol' + h, () => compose([[bbox(0.16, h + 1.2, 0.16, 0.02, 1), 0, (h + 1.2) / 2, 0], [bbox(0.3, 0.12, 0.3, 0.02, 1), 0, 0.06, 0]])), EM.rust(), x, 0, z, 0, a);
  }
  P.add(cached('egasring' + r + h, () => new THREE.TorusGeometry(r + 0.55, 0.07, 4, 32).rotateX(Math.PI / 2)), EM.rust(), 0, h + 1.15, 0);
  P.add(cached('egasring2' + r, () => new THREE.TorusGeometry(r + 0.55, 0.05, 4, 32).rotateX(Math.PI / 2)), EM.rust(), 0, h * 0.5, 0);
  // a valve wheel and a gauge on the front
  P.add(cached('evalve', () => compose([[new THREE.TorusGeometry(0.28, 0.03, 6, 16)], [bbox(0.56, 0.04, 0.04, 0.01)], [bbox(0.04, 0.56, 0.04, 0.01)]])), pm('#b8302a', 0.5), 0, 1.3, r + 0.18);
  P.add(cached('egauge', () => compose([[cyl(0.16, 0.16, 0.07, 14).rotateX(Math.PI / 2)]])), EM.brass(), 0.7, 1.7, r + 0.05);
  P.add(cached('egaugeface', () => new THREE.CircleGeometry(0.13, 14)), pm('#f4ead8', 0.5), 0.7, 1.7, r + 0.09);
  P.cyl(0, 0, r + 0.75, h + 1.2, { seeThrough: false }); P.r = r + 1.1;
  return P;
}
// pump engine: a block on a plinth, two cylinders, a turning flywheel, a stack
export function pumpEngine(P) {
  P.add(bbox(3.4, 0.4, 2.0, 0.04, 1.8), EM.stone(), 0, 0.2, 0);
  P.add(bbox(1.6, 1.3, 1.3, 0.06, 1.2), EM.teal(), -0.6, 1.05, 0);
  for (const z of [-0.35, 0.35]) P.add(cached('ecylinder', () => compose([[cyl(0.26, 0.26, 1.0, 12, 1)], [cyl(0.3, 0.3, 0.08, 12), 0, 0.5, 0], [cyl(0.3, 0.3, 0.08, 12), 0, -0.5, 0]])), EM.brass(), -0.6, 2.2, z);
  P.add(cached('estack', () => compose([[cyl(0.2, 0.26, 2.6, 10, 1), 0, 1.3, 0], [cyl(0.3, 0.3, 0.16, 10), 0, 2.6, 0]])), EM.rust(), -1.2, 0.4, -0.6);
  P.add(bbox(0.3, 1.4, 0.3, 0.03, 1), EM.rust(), 0.9, 1.1, -0.45);
  P.add(bbox(0.3, 1.4, 0.3, 0.03, 1), EM.rust(), 0.9, 1.1, 0.45);
  const wheel = new THREE.Mesh(cached('eflywheel', () => compose([[new THREE.TorusGeometry(0.85, 0.09, 6, 24)], ...[0, 1, 2, 3, 4, 5].map((k) => [bbox(0.08, 1.7, 0.06, 0.01), 0, 0, 0, 0, 0, (k / 6) * Math.PI]), [cyl(0.14, 0.14, 0.2, 10).rotateX(Math.PI / 2)]])), pm('#b8302a', 0.45, { metalness: 0.3 }));
  const [wx, wz] = P.pt(0.9, 0.62); wheel.position.set(wx, P.y + 1.75, wz); wheel.rotation.set(0, P.ry, 0, 'YXZ'); wheel.castShadow = true;
  P.extra.push({ obj: wheel, update: (dt) => { wheel.rotation.z -= dt * 1.4; } });
  P.add(cached('epumparm', () => bbox(0.12, 0.12, 1.3, 0.02)), EM.brass(), 0.9, 1.75, 0.0);
  P.box(0, 0, 1.75, 1.05, 2.6, { seeThrough: false }); P.r = 2.1;
  return P;
}
// a caged work lamp on a short iron post
export function cageLamp(P, { h = 2.6 } = {}) {
  // (PROPS-613: ORDER-132's lantern: a stepped stone foot, a teal post with a brass collar, a scrolled bracket, the
  //  onion-capped lantern; its glass glows as the old bulb (EM.glow); the 2.6 m piece to the old h)
  const L = lamp613(132, 'cageLamp', { hb: 0.12, hr: 0.2 });
  if (L) { const s = h / 2.6; if (L.body) P.add(L.body, mat613(), 0, 0, 0, 0, 0, 0, 1, s, 1); if (L.glass) P.add(L.glass, EM.glow(), 0, 0, 0, 0, 0, 0, 1, s, 1); P.cyl(0, 0, 0.18, h); P.r = 0.45; return P; }
  P.add(cached('ecagepost' + h, () => compose([[bbox(0.3, 0.12, 0.3, 0.02), 0, 0.06, 0], [cyl(0.05, 0.06, h, 6), 0, h / 2, 0], [bbox(0.5, 0.05, 0.05, 0.01), 0.2, h - 0.05, 0]])), EM.rust());
  P.add(cached('ecage', () => compose([[new THREE.TorusGeometry(0.13, 0.012, 4, 10).rotateX(Math.PI / 2), 0, -0.1, 0], [new THREE.TorusGeometry(0.13, 0.012, 4, 10).rotateX(Math.PI / 2), 0, -0.3, 0], [new THREE.TorusGeometry(0.13, 0.012, 4, 10), 0, -0.2, 0], [new THREE.TorusGeometry(0.13, 0.012, 4, 10).rotateY(Math.PI / 2), 0, -0.2, 0]])), EM.rust(), 0.42, h - 0.05, 0);
  P.add(cached('ecagebulb', () => new THREE.SphereGeometry(0.1, 8, 6)), EM.glow(), 0.42, h - 0.25, 0);
  P.cyl(0, 0, 0.18, h); P.r = 0.45;
  return P;
}
// gas bottles in a rack
export function gasBottles(P, { n = 4, color = '#c84a3a' } = {}) {
  // (PROPS-138B: the kit's four bottles, red, red, yellow, red, valves and hand wheels, chained in an iron rack; another
  //  count or colour: the old ones)
  const kg = n === 4 && color === '#c84a3a' && k138('gasBottles');
  if (kg) { P.add(kg, mat613()); P.box(0, 0, n * 0.16 + 0.1, 0.25, 1.2); P.r = n * 0.16 + 0.4; return P; }
  const b = cached('ebottle', () => compose([[cyl(0.14, 0.14, 1.0, 10), 0, 0.5, 0], [new THREE.SphereGeometry(0.14, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), 0, 1.0, 0], [cyl(0.04, 0.04, 0.12, 6), 0, 1.18, 0]]));
  for (let i = 0; i < n; i++) P.add(T(b, i % 3 === 2 ? '#d8c040' : color, 'bottle'), EM.vc(), -((n - 1) / 2) * 0.32 + i * 0.32, 0, 0, 0, i);
  P.add(bbox(n * 0.32 + 0.1, 0.06, 0.06, 0.01), EM.rust(), 0, 0.7, 0.17);
  for (const s of [-1, 1]) P.add(bbox(0.06, 0.9, 0.36, 0.01), EM.rust(), s * (n * 0.16 + 0.05), 0.45, 0);
  P.box(0, 0, n * 0.16 + 0.1, 0.25, 1.2); P.r = n * 0.16 + 0.4;
  return P;
}

// ================================================================== the Platform: cranes, warning signs, barriers
// a slewing crane: lattice tower on a footing, a cab, a jib with a counterweight, a hook on a cable
export function crane(P, { h = 9, jib = 7.5 } = {}) {
  const tw = 1.0;
  P.add(bbox(2.2, 0.6, 2.2, 0.05, 1.8), EM.stone(), 0, 0.3, 0);
  P.add(cached('ecranetower' + h, () => {
    const parts = [];
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) parts.push([bbox(0.12, h, 0.12, 0.01, 1), a * tw / 2, h / 2, b * tw / 2]);
    const n = Math.round(h / 1.0);
    for (let i = 0; i < n; i++) for (const side of [0, 1, 2, 3]) {
      const y0 = 0.6 + i * ((h - 0.6) / n), y1 = y0 + (h - 0.6) / n, L = Math.hypot(tw, y1 - y0), ang = Math.atan2(y1 - y0, tw);
      const g = bbox(L, 0.06, 0.06, 0.01, 1);
      const rz = (i % 2 ? 1 : -1) * ang;
      if (side === 0) parts.push([g, 0, (y0 + y1) / 2, -tw / 2, 0, 0, rz]);
      if (side === 1) parts.push([g, 0, (y0 + y1) / 2, tw / 2, 0, 0, -rz]);
      if (side === 2) parts.push([g, -tw / 2, (y0 + y1) / 2, 0, 0, Math.PI / 2, rz]);
      if (side === 3) parts.push([g, tw / 2, (y0 + y1) / 2, 0, 0, Math.PI / 2, -rz]);
    }
    return compose(parts);
  }), tm('metal', { color: '#e8b040', rough: 0.55, metal: 0.3 }), 0, 0.6, 0);
  // the slewing top (its own group, turning slowly)
  const top = new THREE.Group(); top.position.set(P.x, P.y + 0.6 + h, P.z); top.rotation.y = P.ry;
  const yel = tm('metal', { color: '#e8b040', rough: 0.55, metal: 0.3 });
  const mk = (geo, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; top.add(m); return m; };
  mk(cached('ecranecab', () => bbox(1.4, 1.2, 1.3, 0.06, 1)), EM.teal(), -0.2, 0.7, 0);
  mk(cached('ecranewin', () => bbox(0.05, 0.6, 1.0, 0.01)), pm('#3a5060', 0.2, { metalness: 0.3 }), 0.52, 0.85, 0);
  mk(cached('ecranejib' + jib, () => {
    const parts = [[bbox(jib, 0.1, 0.1, 0.01, 1), jib / 2, 1.4, -0.3], [bbox(jib, 0.1, 0.1, 0.01, 1), jib / 2, 1.4, 0.3], [bbox(jib * 0.9, 0.1, 0.1, 0.01, 1), jib * 0.45, 2.1, 0]];
    for (let i = 0; i < Math.round(jib / 0.9); i++) { const x = i * 0.9 + 0.45; parts.push([bbox(0.06, 0.8, 0.06, 0.01), x, 1.75, 0, 0, 0, 0.6], [bbox(0.06, 0.06, 0.6, 0.01), x, 1.4, 0]); }
    parts.push([bbox(3, 0.1, 0.1, 0.01, 1), -1.5, 1.4, 0], [bbox(0.08, 0.08, 0.08, 0.01), 0, 2.4, 0]);
    return compose(parts);
  }), yel, 0, 0, 0);
  mk(cached('ecraneweight', () => bbox(1.0, 0.9, 1.0, 0.05, 1)), EM.stone(), -2.6, 1.1, 0);
  const hookX = jib * 0.78, cable = 4.2;
  mk(cached('ecranecable' + cable, () => cyl(0.015, 0.015, cable, 4)), EM.dark(), hookX, 1.4 - cable / 2, 0);
  mk(cached('ecranehook', () => compose([[bbox(0.35, 0.3, 0.25, 0.04), 0, 0, 0], [tube([[0, -0.15, 0], [0, -0.4, 0], [0.12, -0.52, 0], [0.18, -0.4, 0]], 0.035, 5, 1)]])), pm('#b8302a', 0.5), hookX, 1.4 - cable, 0);
  P.extra.push({ obj: top, update: (dt, t) => { top.rotation.y = P.ry + Math.sin(t * 0.08) * 0.9; } });
  P.box(0, 0, 1.1, 1.1, h, { seeThrough: false }); P.r = 1.6;
  return P;
}
// warning sign: a post with a yellow-black board and words, a red triangle mark above
export function warnSign(P, { text = 'KEEP CLEAR' } = {}) {
  P.add(cached('ewarnpost', () => compose([[bbox(0.32, 0.1, 0.32, 0.02), 0, 0.05, 0], [cyl(0.04, 0.05, 2.0, 6), 0, 1.0, 0]])), EM.rust());
  P.add(cached('ewarnboard', () => bbox(1.0, 0.5, 0.05, 0.01, 0.9)), EM.hazard(), 0, 1.55, 0.06);
  P.add(wordPlane(text, 0.82, 0.2), signMat(), 0, 1.55, 0.09);
  P.add(cached('ewarntri', () => { const s = new THREE.Shape(); s.moveTo(-0.22, 0); s.lineTo(0.22, 0); s.lineTo(0, 0.38); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }); return tint(g, '#d8382a'); }), EM.vc(), 0, 1.83, 0.04);
  P.add(cached('ewarnmark', () => tint(compose([[bbox(0.04, 0.14, 0.01, 0.005), 0, 0.17, 0], [bbox(0.04, 0.04, 0.01, 0.005), 0, 0.06, 0]]), '#fff4e0')), EM.vc(), 0, 1.83, 0.085);
  P.cyl(0, 0, 0.16, 2.1); P.r = 0.6;
  { const [bx, bz] = P.pt(0, 0.06); signCol((c) => P.cols.push(c), bx, bz, 0.51, 0.06, P.ry, P.y + 1.82, { bottom: P.y + 1.25 }); }   // (WORLD-SENSE P229: the 1 m board at his head, 0.5 m out each side of the post)
  return P;
}
// hazard barrier: two posts and a striped rail
export function barrier(P, { len = 2.4 } = {}) {
  for (const s of [-1, 1]) P.add(cached('ebarpost', () => compose([[bbox(0.3, 0.1, 0.3, 0.02), 0, 0.05, 0], [bbox(0.1, 1.0, 0.1, 0.02), 0, 0.5, 0]])), EM.rust(), s * len / 2, 0, 0);
  P.add(cached('ebarrail' + len, () => bbox(len + 0.2, 0.18, 0.08, 0.02, 0.6)), EM.hazard(), 0, 0.85, 0);
  P.box(0, 0, len / 2 + 0.1, 0.12, 1.0); P.r = len / 2 + 0.3;
  return P;
}

// ================================================================== the CX Islet: an outpost
// a radio mast: a lattice of three legs, a dish, a red lamp at the top
export function radioMast(P, { h = 8 } = {}) {
  P.add(bbox(1.4, 0.4, 1.4, 0.04, 1.8), EM.stone(), 0, 0.2, 0);
  P.add(cached('emast' + h, () => {
    const parts = [], R0 = 0.55, R1 = 0.12, n = Math.round(h / 0.8);
    const leg = (k, t) => { const a = (k / 3) * Math.PI * 2, r = R0 + (R1 - R0) * t; return [Math.sin(a) * r, 0.4 + t * h, Math.cos(a) * r]; };
    for (let k = 0; k < 3; k++) parts.push([tube([leg(k, 0), leg(k, 1)], 0.04, 5, 1)]);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) parts.push([tube([leg(k, i / n), leg((k + 1) % 3, (i + 1) / n)], 0.018, 3, 1)]);
    return compose(parts);
  }), EM.metal());
  P.add(cached('edish', () => lathe([[0, 0], [0.3, 0.02], [0.55, 0.12], [0.62, 0.2], [0.6, 0.21], [0.29, 0.06], [0, 0.04]], 14).rotateX(Math.PI / 2 - 0.3)), pm('#f0eae0', 0.5), 0, h * 0.72, 0.3);
  P.add(cached('emastlamp', () => new THREE.SphereGeometry(0.09, 8, 6)), pm('#ff6050', 0.3, { emissive: '#ff2010', emissiveIntensity: 2.0 }), 0, h + 0.5, 0);
  P.cyl(0, 0, 0.8, h, { seeThrough: false }); P.r = 1.1;
  return P;
}
// a flag pole with a long flag in bands
export function flagPole(P, { h = 6, colors = ['#3a8a9a', '#f0c040'] } = {}) {
  pole(P, { h });
  P.add(cached('eflag' + h + colors, () => { const parts = []; for (let i = 0; i < 3; i++) { const s = new THREE.Shape(); s.moveTo(0, -i * 0.25); s.lineTo(1.5, -i * 0.25 - 0.04); s.lineTo(1.5, -(i + 1) * 0.25 - 0.04); s.lineTo(0, -(i + 1) * 0.25); s.closePath(); parts.push([tint(new THREE.ExtrudeGeometry(s, { depth: 0.015, bevelEnabled: false }), colors[i % colors.length]), 0.06, h - 0.1, 0]); } return compose(parts, true); }), EM.vc());
  return P;
}
// a supply hut: a small lean-to with a plank roof and crates under it, a water tank on legs beside it
export function waterTank(P) {
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) P.add(cached('etankleg', () => bbox(0.12, 2.2, 0.12, 0.02, 1)), EM.wood(), a * 0.55, 1.1, b * 0.55);
  P.add(cached('etank', () => compose([[cyl(0.85, 0.85, 1.4, 14, 1), 0, 0.7, 0], [lathe([[0.88, 0], [0.6, 0.3], [0, 0.45]], 14), 0, 1.4, 0]])), EM.wood(), 0, 2.2, 0);
  for (const y of [2.45, 3.3]) P.add(cached('etankhoop' + y, () => new THREE.TorusGeometry(0.86, 0.025, 4, 16).rotateX(Math.PI / 2)), EM.rust(), 0, y, 0);
  P.box(0, 0, 0.75, 0.75, 3.8); P.r = 1.2;
  return P;
}

// ================================================================== Knartas: harbour life
// a mooring post with a coil of rope
export function bollard(P) {
  // (PROPS-138B: the kit's brass bollard with a rope coil and its end)
  const kb = k138('bollard');
  if (kb) { P.add(kb, mat613()); P.cyl(0, 0, 0.24, 0.9); P.r = 0.4; return P; }
  P.add(cached('ebollard', () => lathe([[0, 0], [0.16, 0], [0.16, 0.5], [0.2, 0.56], [0.2, 0.64], [0.12, 0.7], [0, 0.72]], 10)), EM.brass());
  P.add(cached('erope', () => tint(new THREE.TorusGeometry(0.2, 0.04, 5, 14).rotateX(Math.PI / 2), '#c8a878')), EM.vc(), 0, 0.3, 0);
  P.cyl(0, 0, 0.24, 0.9); P.r = 0.4;
  return P;
}
// a drying rack of nets: two posts, a bar, a net hanging in folds
export function netRack(P, { w = 2.6 } = {}) {
  // (PROPS-613: ORDER-133's net draped over the bar in folds, its mesh in light and dark squares, floats on its head rope)
  const kg = geo613(133, 'netRack');
  if (kg) { P.add(kg, mat613(), 0, 0, 0, 0, 0, 0, w / 2.6, 1, 1); for (const s of [-1, 1]) P.cyl(s * w / 2, 0, 0.12, 2.1); P.box(0, 0, w / 2, 0.12, 1.9); P.r = w / 2 + 0.3; return P; }
  for (const s of [-1, 1]) P.add(cached('enetpost', () => cyl(0.06, 0.07, 2.1, 6)), EM.wood(), s * w / 2, 1.05, 0);
  P.add(cached('enetbar' + w, () => cyl(0.04, 0.04, w + 0.2, 6).rotateZ(Math.PI / 2)), EM.wood(), 0, 2.0, 0);
  P.add(cached('enet' + w, () => { const g = new THREE.PlaneGeometry(w - 0.2, 1.6, 10, 6); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 5) * 0.08 + (y < 0 ? Math.sin(x * 3) * 0.06 : 0)); p.setY(i, y - Math.cos(x * 2.4) * 0.12 * (y + 0.8)); } g.computeVertexNormals(); return tint(g, '#5a7a8a'); }), pm('#ffffff', 0.9, { vertexColors: true, side: THREE.DoubleSide }), 0, 1.2, 0);
  for (const s of [-1, 1]) P.cyl(s * w / 2, 0, 0.12, 2.1);
  P.box(0, 0, w / 2, 0.12, 1.9); P.r = w / 2 + 0.3;
  return P;
}
// laundry line between two posts with cloths
export function laundry(P, { w = 3.2, colors = ['#f4eee0', '#3a7ac8', '#e8608a', '#f0c040', '#9ad0b0'] } = {}) {
  // (PROPS-613: ORDER-132's line: two posts, the line sagging (part of the piece: no hangingLine), five cloths pegged
  //  over it hanging both sides; to the old w)
  const kg = geo613(132, 'laundry');
  if (kg) { P.add(kg, mat613(), 0, 0, 0, 0, 0, 0, w / 3.2, 1, 1); for (const s of [-1, 1]) P.cyl(s * w / 2, 0, 0.12, 2.2); P.r = w / 2 + 0.3; return P; }
  for (const s of [-1, 1]) P.add(cached('elpost', () => cyl(0.05, 0.06, 2.2, 6)), EM.wood(), s * w / 2, 1.1, 0);
  const [ax, az] = P.pt(-w / 2, 0), [bx, bz] = P.pt(w / 2, 0);
  P.add(cached('elcloth' + w + colors, () => {
    const parts = [], n = Math.floor(w / 0.6);
    for (let i = 0; i < n; i++) { const x = -w / 2 + 0.4 + i * ((w - 0.8) / Math.max(1, n - 1)), sag = 0.25 * (1 - (2 * (x / w)) ** 2), hgt = 0.5 + (i % 2) * 0.25; const g = new THREE.PlaneGeometry(0.42, hgt, 2, 2); g.translate(0, -hgt / 2, 0); parts.push([tint(g, colors[i % colors.length]), x, 2.08 - sag, 0, 0, (i % 3 - 1) * 0.15]); }
    return compose(parts, true);
  }), pm('#ffffff', 0.9, { vertexColors: true, side: THREE.DoubleSide }));
  hangingLine(P.B, [ax, P.y + 2.1, az], [bx, P.y + 2.1, bz], { kind: 'plain', sag: 0.25 });
  for (const s of [-1, 1]) P.cyl(s * w / 2, 0, 0.12, 2.2);
  P.r = w / 2 + 0.3;
  return P;
}
// a harbour's water (Knartas): the clouds penned between the quays settle into a calm lilac pool, glossy, with
// soft swirls, ripple rings and glints (seamless; its own copy, so each harbour can drift it)
export const harbourTex = () => {
  const t = ctex('eharbour', 256, 256, (x, S) => {
    const r = rng(41);
    const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#b8a8dc'); g.addColorStop(0.5, '#c8b8e6'); g.addColorStop(1, '#b0a4d8'); x.fillStyle = g; x.fillRect(0, 0, S, S);
    wrap(S, (ox, oy) => {
      const rr = rng(43);
      for (let i = 0; i < 26; i++) { const cx = rr() * S + ox, cy = rr() * S + oy, rx = 14 + rr() * 30, ry = 5 + rr() * 9; x.fillStyle = `rgba(250,244,255,${0.12 + rr() * 0.16})`; x.beginPath(); x.ellipse(cx, cy, rx, ry, rr() * 0.4 - 0.2, 0, 7); x.fill(); }
      const r2 = rng(47);
      x.lineWidth = 1.6;
      for (let i = 0; i < 18; i++) { const cx = r2() * S + ox, cy = r2() * S + oy, R = 6 + r2() * 16; x.strokeStyle = `rgba(255,255,255,${0.25 + r2() * 0.25})`; x.beginPath(); x.ellipse(cx, cy, R, R * 0.38, 0, 0.15, Math.PI - 0.15); x.stroke(); }
    });
    for (let i = 0; i < 70; i++) { x.fillStyle = 'rgba(255,255,255,0.7)'; x.fillRect(r() * S, r() * S, 2 + r() * 3, 1); }
  });
  const c = cloneTex(t); c.wrapS = c.wrapT = THREE.RepeatWrapping; return c;
};
const wrap = (S, fn) => { for (const a of [-S, 0, S]) for (const b of [-S, 0, S]) fn(a, b); };
// an alpha ramp for a water sheet's open side ('x0' | 'x1' | 'z0' | 'z1'): clear at that edge, solid a quarter in
// (a plane rotated flat: u runs with +x, the canvas' top row is its -z edge)
export const fadeTex = (side = 'x0') => ctex('efade' + side, 64, 64, (x, S) => {
  const g = side[0] === 'x' ? x.createLinearGradient(side === 'x0' ? 0 : S, 0, side === 'x0' ? S : 0, 0) : x.createLinearGradient(0, side === 'z0' ? 0 : S, 0, side === 'z0' ? S : 0);
  g.addColorStop(0, '#000'); g.addColorStop(0.28, '#fff'); g.addColorStop(1, '#fff'); x.fillStyle = g; x.fillRect(0, 0, S, S);
}, false);
// a moored skiff merged into the island's batch (a harbour's calm water: no bobbing, no draw calls of its own):
// the hull in its paint (vertex colour), the rail, deck, mast and the furled sail as the free skiff's
// (VEHICLES-141: ORDER-141's cloudSkiff in the same frame, along z, deck 0.5, the mast at z 0.3: a planked hull with a
//  painted strake, thwarts, the furled sail on its boom; red, teal-blue and ochre pieces by the old colour, the purple
//  one painted from the red. ?vehicles141=old: the lathe hull, the rail, the deck, the mast and the sail)
const skiff141 = (color) => { const k = cloudSkiff141(color); return paint141(geo613(KEY141, k.name), k.paint, '#c84a3a', undefined, { hex: k.hull, keepAbove: 0.8 }); };   // (VEHICLES-141 paint, row 323: the planking in the old hull's colour too; the mast, boom and sail above 0.8 m kept)
// ZPOLISH (WORLD-POLISH 12.12, Knartas' harbour): the moored skiff's two ends along its length (its own frame: +z ahead)
// and its gunwale's height, from the hull as drawn (the kit's or the code-built one), so a mooring line starts at the stem
// and not 20-28 cm inside the hull (zislands.js, it.o.tie)
export function skiffEnds(color = '#c84a3a') {
  const kg = skiff141(color);
  if (!kg) return { front: 2.08, back: -2.08, y: 0.62 };
  if (!kg.boundingBox) kg.computeBoundingBox();
  const b = kg.boundingBox; return { front: b.max.z, back: b.min.z, y: Math.min(0.62, b.max.y) };
}
export function mooredSkiff(P, { color = '#c84a3a' } = {}) {
  const kg = skiff141(color);
  if (kg) { P.add(kg, mat613()); return P; }
  P.add(T(cached('eskiffhull', () => { const g2 = lathe([[0, 0], [0.5, 0.05], [0.75, 0.35], [0.8, 0.6], [0, 0.6]], 12); g2.scale(1, 1, 2.6); return g2; }), color, 'skiffhull'), EM.vc());
  P.add(cached('eskiffrail', () => new THREE.TorusGeometry(0.8, 0.04, 4, 20).scale(1, 2.6, 1).rotateX(Math.PI / 2)), EM.brass(), 0, 0.6, 0);
  P.add(cached('eskiffdeck', () => bbox(1.3, 0.05, 3.4, 0.01, 0.7)), EM.wood(), 0, 0.5, 0);
  P.add(cached('eskiffmast', () => cyl(0.05, 0.06, 3.0, 6)), EM.wood(), 0, 2.0, 0.3);
  P.add(cached('eskiffsail', () => tint(cyl(0.12, 0.12, 2.0, 8).rotateX(Math.PI / 2), '#f4eee0')), EM.vc(), 0, 2.2, -0.6, 0.15);
  return P;
}
// a cloud skiff: a small boat hull, a mast and a furled sail (its own group: it bobs on the clouds)
export function skiff(parent, x, y, z, ry, color = '#c84a3a') {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  const add = (geo, mat, px, py, pz, rx = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.rotation.set(rx, 0, rz); m.castShadow = true; g.add(m); return m; };
  const kg = skiff141(color);   // (VEHICLES-141: one mesh in its own group, which still bobs)
  if (kg) { add(kg, mat613(), 0, 0, 0).receiveShadow = true; return g; }
  const hull = cached('eskiffhull', () => { const g2 = lathe([[0, 0], [0.5, 0.05], [0.75, 0.35], [0.8, 0.6], [0, 0.6]], 12); g2.scale(1, 1, 2.6); return g2; });
  add(hull, pm(color, 0.6), 0, 0, 0);
  add(cached('eskiffrail', () => new THREE.TorusGeometry(0.8, 0.04, 4, 20).scale(1, 2.6, 1).rotateX(Math.PI / 2)), brassM(), 0, 0.6, 0);
  add(cached('eskiffdeck', () => bbox(1.3, 0.05, 3.4, 0.01, 0.7)), tm('planks', { color: '#d8b080' }), 0, 0.5, 0);
  add(cached('eskiffmast', () => cyl(0.05, 0.06, 3.0, 6)), tm('planks', { color: '#d8b080' }), 0, 2.0, 0.3);
  add(cached('eskiffsail', () => tint(cyl(0.12, 0.12, 2.0, 8).rotateX(Math.PI / 2), '#f4eee0')), VC(), 0, 2.2, -0.6, 0.15);
  return g;
}

// ================================================================== landmarks
// the plaza fountain (Otringal): an octagonal tiled basin, a turned brass column with two bowls and a finial
export function fountain(P) {
  P.add(cached('efbasin', () => lathe([[2.1, 0], [2.18, 0.06], [2.18, 0.58], [2.3, 0.66], [2.3, 0.78], [1.9, 0.78], [1.9, 0.2], [0, 0.2]], 8, 1.2)), EM.stone(), 0, 0, 0, 0, Math.PI / 8);
  P.add(cached('efband', () => cyl(2.2, 2.2, 0.3, 8, 0.6, true)), EM.tiles(), 0, 0.3, 0, 0, Math.PI / 8);
  P.add(cached('efcol', () => lathe([[0.55, 0], [0.42, 0.3], [0.3, 0.5], [0.26, 1.3], [0.32, 1.4], [1.0, 1.55], [1.05, 1.7], [0.25, 1.72], [0.16, 2.0], [0.2, 2.55], [0.55, 2.65], [0.58, 2.75], [0.12, 2.78], [0.08, 3.1], [0.16, 3.25], [0.04, 3.6], [0, 3.62]], 16)), EM.brass(), 0, 0.2, 0);
  // (WATER-1812, the owner 18.12: "the water in the fountain doesn't look like the water in Citadel": the basin and both
  //  bowls a flat pale disc; now Citadel's still water, the same three shapes, one material: one draw as before.
  //  `?water1812=old`: the discs)
  if (W1812) {
    const still = stillWater('fountain');
    P.add(stillDisc(1.88, 8), still, 0, 0.62, 0, 0, Math.PI / 8);
    P.add(stillDisc(0.98, 16), still, 0, 1.88, 0);
    P.add(stillDisc(0.54, 12), still, 0, 2.93, 0);
  } else {
    const water = pm('#bfeef6', 0.12, { metalness: 0.1, emissive: '#3a8aa8', emissiveIntensity: 0.35 });
    P.add(cached('efwater', () => new THREE.CircleGeometry(1.88, 8).rotateX(-Math.PI / 2)), water, 0, 0.62, 0, 0, Math.PI / 8);
    P.add(cached('efwater2', () => new THREE.CircleGeometry(0.98, 16).rotateX(-Math.PI / 2)), water, 0, 1.88, 0);
    P.add(cached('efwater3', () => new THREE.CircleGeometry(0.54, 12).rotateX(-Math.PI / 2)), water, 0, 2.93, 0);
  }
  // falling water: thin pale bells under the bowls
  const bell = pm('#e8fbff', 0.1, { transparent: true, opacity: 0.4, emissive: '#80c8e0', emissiveIntensity: 0.3, side: THREE.DoubleSide, depthWrite: false });
  P.add(cached('efbell', () => lathe([[1.04, 0], [1.08, -0.4], [1.18, -0.9], [1.3, -1.2]], 16)), bell, 0, 1.9, 0);
  P.add(cached('efbell2', () => lathe([[0.58, 0], [0.62, -0.4], [0.7, -0.8], [0.8, -1.0]], 12)), bell, 0, 2.95, 0);
  P.cyl(0, 0, 2.3, 0.8); P.cyl(0, 0, 0.6, 3.6);
  P.r = 2.5;
  return P;
}
// the harbour light (Knartas): a round stone tower with a brass lantern room, its lamp glowing, a pointed roof
export function beacon(P) {
  P.add(cached('ebeacon', () => lathe([[1.15, 0], [1.1, 0.4], [0.9, 3.6], [1.05, 3.7], [1.05, 3.85], [0, 3.85]], 12, 1.5)), EM.stone(), 0, 0, 0);
  P.add(cached('ebeaconband', () => cyl(0.96, 1.02, 0.3, 12, 0.5, true)), EM.tiles(), 0, 2.9, 0);
  P.add(cached('ebeacondoor', () => bbox(0.7, 1.5, 0.12, 0.03)), EM.wood(), 0, 0.75, 1.08, -0.08);
  for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; P.add(cached('ebeaconbar', () => cyl(0.03, 0.03, 1.0, 5)), EM.brass(), Math.sin(a) * 0.6, 4.35, Math.cos(a) * 0.6); }
  P.add(cached('ebeaconlamp', () => new THREE.SphereGeometry(0.36, 12, 8)), pm('#fff6e0', 0.3, { emissive: '#ffd070', emissiveIntensity: 2.0 }), 0, 4.3, 0);
  P.add(cached('ebeaconroof', () => lathe([[0.85, 0], [0.7, 0.2], [0.2, 0.75], [0.05, 1.0], [0, 1.05]], 12)), cm(tileTex('#2f8a9a', '#e8b84a', '#2f8a9a'), { rough: 0.45 }), 0, 4.85, 0);
  P.add(cached('ebeaconrail', () => new THREE.TorusGeometry(1.0, 0.03, 4, 20).rotateX(Math.PI / 2)), EM.brass(), 0, 4.25, 0);
  P.cyl(0, 0, 1.15, 4.0, { seeThrough: false }); P.r = 1.4;
  return P;
}
// the great hive (Mosquibee): a tall ridged skep on a round stone base, hexagonal honey windows, a landing lip
export function greatHive(P) {
  P.add(cached('eghbase', () => lathe([[2.3, 0], [2.3, 0.5], [2.05, 0.6], [0, 0.6]], 16, 1.5)), EM.stone(), 0, 0, 0);
  P.add(cached('eghive', () => {
    const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, r = 1.9 * Math.sqrt(Math.max(0, 1 - t * t * 0.94)) + (i % 2 ? 0.08 : 0); pts.push([r, t * 4.0]); } pts.push([0, 4.1]);
    return tint(lathe(pts, 18), '#e2b04a');
  }), EM.vc(), 0, 0.6, 0);
  P.add(cached('eghdoor', () => new THREE.CircleGeometry(0.55, 14, 0, Math.PI)), EM.dark(), 0, 0.62, 1.93);
  P.add(cached('eghlip', () => bbox(1.6, 0.1, 0.7, 0.02)), EM.wood(), 0, 0.62, 2.15);
  const hex = cached('eghhex', () => new THREE.CircleGeometry(0.22, 6));
  for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2 + 0.45, y = 2.0 + (k % 2) * 0.9, r = 1.9 * Math.sqrt(1 - ((y - 0.6) / 4.0) ** 2 * 0.94) + 0.07; P.add(hex, EM.honey(), Math.sin(a) * r, y, Math.cos(a) * r, 0, a); }
  P.add(cached('eghtop', () => compose([[cyl(0.05, 0.05, 1.0, 6), 0, 0.5, 0], [new THREE.SphereGeometry(0.16, 10, 8), 0, 1.05, 0]])), EM.brass(), 0, 4.6, 0);
  P.cyl(0, 0, 2.3, 4.6, { seeThrough: false }); P.r = 2.6;
  return P;
}
// a moored barge (a large object standing in the clouds by a quay): a long hull, a deck house, two masts
export function barge(P, { len = 12, beam = 7, h = 3 } = {}) {
  P.add(cached('ebargehull', () => lathe([[0, 0], [0.55, 0.12], [0.9, 0.5], [1.0, 0.9], [1.0, 1.0], [0, 1.0]], 16)), pm('#7a3a4a', 0.6), 0, 0, 0, 0, 0, 0, beam / 2, h * 0.6, len / 2);
  P.add(cached('ebargerail', () => new THREE.TorusGeometry(1, 0.03, 4, 24).rotateX(Math.PI / 2)), EM.brass(), 0, h * 0.6, 0, 0, 0, 0, beam / 2, 1, len / 2);
  P.add(bbox(beam * 0.8, 0.1, len * 0.85, 0.02, 1.8), EM.wood(), 0, h * 0.58, 0);
  P.add(bbox(beam * 0.45, h * 0.55, len * 0.25, 0.05, 2.2), tm('plasterWall', { color: '#f4e4d4', rough: 0.95 }), 0, h * 0.6 + h * 0.275, -len * 0.18);
  P.add(bbox(beam * 0.5, 0.12, len * 0.28, 0.03, 1.6), EM.stone(), 0, h * 0.6 + h * 0.56, -len * 0.18);
  for (const z of [len * 0.15, -len * 0.38]) P.add(cached('ebargemast', () => cyl(0.08, 0.1, 5.5, 8)), EM.wood(), 0, h * 0.6 + 2.75, z);
  P.add(cached('ebargesail', () => tint(cyl(0.16, 0.16, 3.2, 8).rotateZ(Math.PI / 2), '#f4eee0')), EM.vc(), 0, h * 0.6 + 4.2, len * 0.15);
  P.box(0, 0, beam / 2, len / 2, h * 1.2, { seeThrough: false });
  P.r = len / 2;
  return P;
}
// a brass bollard post (the thin uprights of the original's layouts)
export function post(P, { h = 1.2 } = {}) {
  // (PROPS-138B: the kit's turned brass post on a foot, a ring and a knob; its height to h)
  const kp = k138('post');
  if (kp) { P.add(kp, mat613(), 0, 0, 0, 0, 0, 0, 1, h / 1.2, 1); P.cyl(0, 0, 0.14, h); return P; }
  P.add(cached('epost' + h.toFixed(1), () => lathe([[0, 0], [0.13, 0], [0.13, 0.08], [0.08, 0.16], [0.07, h - 0.2], [0.1, h - 0.14], [0.1, h - 0.06], [0.04, h], [0, h + 0.02]], 8)), EM.brass());
  P.cyl(0, 0, 0.14, h);
  return P;
}

// ================================================================== ZL-ALL: the new places' landmarks and travel boards
// Celebration Island later (the original's CELEBRA2): the great figure risen from its pit, here our own robed,
// hooded figure of stone with a glowing face, tiled hems and a crest; garlands are hung on it for the festival.
export function colossus(P, { h = 28, r = 5 } = {}) {
  const robe = cached('ecolrobe' + h + r, () => lathe([[r * 1.12, 0], [r * 1.12, 0.012 * h], [r, 0.03 * h], [r * 0.93, 0.12 * h], [r * 0.8, 0.32 * h], [r * 0.66, 0.52 * h], [r * 0.7, 0.63 * h], [r * 0.66, 0.69 * h], [r * 0.46, 0.74 * h], [r * 0.3, 0.76 * h], [0, 0.77 * h]], 20, 2.2));
  P.add(robe, EM.stone());
  P.add(cached('ecolhem' + h + r, () => cyl(r * 0.96, r * 1.01, 0.05 * h, 20, 1.0, true)), EM.tiles(), 0, 0.06 * h, 0);
  P.add(cached('ecolbelt' + h + r, () => cyl(r * 0.69, r * 0.72, 0.035 * h, 20, 1.0, true)), EM.tiles(), 0, 0.5 * h, 0);
  // folded arms: a roll of sleeve across the front, hands meeting
  P.add(cached('ecolarms' + h + r, () => compose([[cyl(r * 0.2, r * 0.2, r * 1.3, 12).rotateZ(Math.PI / 2), 0, 0.57 * h, r * 0.62], [new THREE.SphereGeometry(r * 0.17, 10, 8), 0, 0.57 * h, r * 0.82]])), EM.stone());
  // the hood and the head inside it, the face a soft blue light; a crest above
  P.add(cached('ecolhood' + h + r, () => lathe([[r * 0.5, 0], [r * 0.52, 0.06 * h], [r * 0.46, 0.12 * h], [r * 0.3, 0.17 * h], [0, 0.19 * h]], 16)), EM.stone(), 0, 0.75 * h, 0);
  P.add(cached('ecolface', () => new THREE.SphereGeometry(1, 14, 10).scale(1, 1.2, 0.5)), pm('#bff0ff', 0.25, { emissive: '#3ab8ff', emissiveIntensity: 1.1 }), 0, 0.83 * h, r * 0.38, 0, 0, 0, r * 0.24);
  P.add(cached('ecolcrest' + h + r, () => lathe([[r * 0.2, 0], [r * 0.16, 0.03 * h], [r * 0.08, 0.06 * h], [0, 0.08 * h]], 10)), EM.brass(), 0, 0.93 * h, 0);
  P.cyl(0, 0, r * 1.05, 0.8 * h, { seeThrough: false }); P.r = r * 1.2;
  return P;
}
// Tralu Rock: the weigh-beam, a great brass balance under which the traders weigh their goods (it rocks gently)
export function weighBeam(P, { L = 6.4, H = 4.6 } = {}) {
  P.add(bbox(2.8, 0.4, 2.8, 0.05, 1.8), EM.stone(), 0, 0.2, 0);
  P.add(bbox(2.2, 0.16, 2.2, 0.02, 0.5), EM.tiles(), 0, 0.46, 0);
  P.add(cached('eweighcol' + H, () => lathe([[0.42, 0], [0.32, 0.25], [0.22, 0.5], [0.2, H - 0.9], [0.3, H - 0.75], [0.12, H - 0.5], [0.1, H], [0, H]], 12)), EM.brass(), 0, 0.5, 0);
  const g = new THREE.Group(); g.position.set(P.x, P.y + 0.5 + H, P.z); g.rotation.y = P.ry;
  const br = brassM(), mk = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; return m; };
  const beam = new THREE.Group(); g.add(beam);
  beam.add(mk(cached('eweighbeam' + L, () => compose([[cyl(0.09, 0.09, L, 8).rotateZ(Math.PI / 2)], [new THREE.SphereGeometry(0.2, 10, 8), -L / 2, 0, 0], [new THREE.SphereGeometry(0.2, 10, 8), L / 2, 0, 0], [lathe([[0.32, 0], [0.12, 0.5], [0, 0.6]], 8), 0, 0.05, 0]])), br, 0, 0, 0));
  const pans = [];
  for (const s of [-1, 1]) {
    const pan = new THREE.Group(); g.add(pan);
    pan.add(mk(cached('eweighchain', () => compose([0, 1, 2].map((k) => { const a = (k / 3) * Math.PI * 2; return [cyl(0.015, 0.015, 2.3, 4).rotateX(Math.sin(a) * 0.27).rotateZ(Math.cos(a) * 0.27), Math.cos(a) * 0.3, -1.15, Math.sin(a) * 0.3]; }))), EM.dark(), 0, 0, 0));
    pan.add(mk(cached('eweighpan', () => lathe([[0, 0], [0.7, 0.04], [0.9, 0.22], [0.86, 0.24], [0.66, 0.08], [0, 0.06]], 16)), br, 0, -2.4, 0));
    if (s < 0) pan.add(mk(cached('eweighgoods', () => tint(compose([[bbox(0.5, 0.45, 0.5, 0.04), -0.15, 0.25, 0.05], [bbox(0.38, 0.35, 0.38, 0.04), 0.28, 0.2, -0.1, 0, 0.5]]), '#b88850')), VC(), 0, -2.36, 0));
    else pan.add(mk(cached('eweighweights', () => compose([[cyl(0.2, 0.24, 0.3, 10), -0.15, 0.17, 0], [cyl(0.15, 0.18, 0.22, 10), 0.22, 0.13, 0.1], [cyl(0.1, 0.12, 0.16, 8), 0.1, 0.4, -0.05]])), EM.dark(), 0, -2.36, 0));
    pans.push([pan, s]);
  }
  P.extra.push({ obj: g, update: (dt, t) => {
    const a = Math.sin(t * 0.45) * 0.07 + Math.sin(t * 1.3) * 0.01; beam.rotation.z = a;
    for (const [pan, s] of pans) pan.position.set(Math.cos(a) * s * L / 2, Math.sin(a) * s * L / 2, 0);
  } });
  P.cyl(0, 0, 1.45, H + 0.6, { seeThrough: false }); P.r = 3.6;
  return P;
}
// the Nectar Orchard: the cloud-catcher on the crown: a ring of poles holding fine nets that comb water out of
// the passing cloud, gutters running down to a round cistern in the middle
export function cloudCatcher(P, { r = 4.4, h = 6.8 } = {}) {
  const n = 6, wood = EM.wood();
  for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; P.add(cached('eccpole' + h, () => compose([[cyl(0.1, 0.14, h, 8), 0, h / 2, 0], [new THREE.SphereGeometry(0.16, 8, 6), 0, h + 0.05, 0]])), wood, Math.sin(a) * r, 0, Math.cos(a) * r); P.cyl(Math.sin(a) * r, Math.cos(a) * r, 0.2, h); }
  // (a fine net: a mesh of threads with beads of water, see-through between them)
  const netM = cm(ctex('eccnettex', 128, 128, (x, S) => {
    x.clearRect(0, 0, S, S); x.strokeStyle = 'rgba(244,240,250,0.95)'; x.lineWidth = 2;
    for (let k = 0; k <= S; k += 16) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k, S); x.stroke(); x.beginPath(); x.moveTo(0, k); x.lineTo(S, k); x.stroke(); }
    x.fillStyle = 'rgba(190,235,255,0.95)'; for (let i = 0; i < S; i += 16) for (let j = 0; j < S; j += 16) if ((i * 7 + j * 3) % 48 === 0) { x.beginPath(); x.arc(i, j, 3, 0, 7); x.fill(); }
  }), { rough: 0.6, side: THREE.DoubleSide });
  netM.alphaTest = 0.35; netM.transparent = false; netM.map.repeat?.set(3, 3);
  for (let k = 0; k < n; k += 2) {
    const a0 = (k / n) * Math.PI * 2, a1 = ((k + 1) / n) * Math.PI * 2, w = 2 * r * Math.sin(Math.PI / n), am = (a0 + a1) / 2, rm = r * Math.cos(Math.PI / n);
    P.add(cached('eccnet' + w.toFixed(2) + h, () => { const g = new THREE.PlaneGeometry(w - 0.25, h * 0.62, 12, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / w + 0.5) * Math.PI) * 0.35 + Math.sin(p.getY(i) * 3 + p.getX(i)) * 0.04); g.computeVertexNormals(); return tint(g, '#eef2fa'); }), netM, Math.sin(am) * rm, h * 0.6, Math.cos(am) * rm, 0, am);
    // a gutter under the net and a pipe down to the cistern
    const [gx, gz] = [Math.sin(am) * rm * 0.96, Math.cos(am) * rm * 0.96];
    P.add(cached('eccgutter' + w.toFixed(2), () => cyl(0.09, 0.09, w - 0.2, 8, 0, true).rotateZ(Math.PI / 2)), EM.brass(), gx, h * 0.27, gz, 0, am);
    P.add(cached('eccpipe' + r, () => tube([[0, 0, 0], [0, -0.4, -r * 0.35], [0, -1.2, -r * 0.62]], 0.06, 6, 1)), EM.brass(), gx, h * 0.27, gz, 0, am);
  }
  P.add(cached('ecctank', () => lathe([[1.7, 0], [1.75, 0.08], [1.75, 1.0], [1.85, 1.08], [1.85, 1.18], [1.55, 1.18], [1.55, 0.3], [0, 0.3]], 16, 1.5)), EM.stone());
  P.add(cached('ecctankband', () => cyl(1.77, 1.77, 0.26, 16, 0.6, true)), EM.tiles(), 0, 0.62, 0);
  // (WATER-1812: the tank's water as the fountain's; `?water1812=old`: the pale disc)
  if (W1812) P.add(stillDisc(1.56, 18), stillWater('fountain'), 0, 1.0, 0);
  else P.add(cached('eccwater', () => new THREE.CircleGeometry(1.56, 18).rotateX(-Math.PI / 2)), pm('#bfeef6', 0.12, { metalness: 0.1, emissive: '#3a8aa8', emissiveIntensity: 0.35 }), 0, 1.0, 0);
  P.cyl(0, 0, 1.9, 1.2, { seeThrough: false }); P.r = r + 0.6;
  return P;
}
// a nectar press by the press house: a timber frame, a brass screw and its bar, a tub of amber nectar
export function nectarPress(P) {
  for (const s of [-1, 1]) P.add(cached('epresspost', () => bbox(0.22, 2.3, 0.22, 0.03, 1)), EM.wood(), s * 0.9, 1.15, 0);
  P.add(cached('epressbeam', () => bbox(2.2, 0.3, 0.3, 0.03, 1)), EM.wood(), 0, 2.2, 0);
  P.add(cached('epressscrew', () => cyl(0.08, 0.08, 1.1, 8)), EM.brass(), 0, 1.55, 0);
  P.add(cached('epressbar', () => cyl(0.04, 0.04, 1.6, 6).rotateZ(Math.PI / 2)), EM.brass(), 0, 1.75, 0, 0, 0.6);
  P.add(cached('epresstub', () => lathe([[0.75, 0], [0.8, 0.6], [0.72, 0.62], [0.68, 0.1], [0, 0.1]], 14)), EM.wood(), 0, 0, 0);
  P.add(cached('epressnectar', () => new THREE.CircleGeometry(0.7, 14).rotateX(-Math.PI / 2)), EM.honey(), 0, 0.5, 0);
  P.box(0, 0, 1.05, 0.8, 1.0); P.cyl(-0.9, 0, 0.16, 2.3); P.cyl(0.9, 0, 0.16, 2.3); P.r = 1.3;
  return P;
}
// the Old Watch: the ruined watchtower — a broken stone drum with a jagged top, a dark doorway, its fallen dome
// lying beside it, blocks scattered
export function ruinedTower(P, { r = 2.4, h = 7.5 } = {}) {
  P.add(cached('eruin' + r + h, () => {
    const g = lathe([[r, 0], [r * 0.97, h * 0.5], [r * 0.93, h], [r * 0.93 - 0.4, h], [r * 0.97 - 0.4, h * 0.5], [r - 0.4, 0]], 20, 1.8), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i); if (y < h * 0.45) continue;
      const a = Math.atan2(p.getZ(i), p.getX(i)), jag = 0.5 + 0.3 * Math.sin(a * 3 + 0.7) + 0.2 * Math.sin(a * 7 + 2.1);
      p.setY(i, Math.min(y, h - jag * h * 0.42));
    }
    g.computeVertexNormals(); return g;
  }), EM.stone());
  P.add(cached('eruinband' + r, () => cyl(r * 0.99, r * 1.0, 0.3, 20, 0.6, true)), EM.tiles(), 0, h * 0.3, 0);
  if (DOORSISLES) {
    // (DOORS-ISLES-2612: it was a black slab 1.0 x 1.9 m on the round wall. A doorway of dressed stone standing out from it, deep
    //  enough for its shade, its old leaf of boards inside, one of them broken off with the dark behind; a worn step before it)
    const op = { w: 1.1, h: 2.15, arch: true };
    P.add(portalGeo(op, 0.26, 0.72), EM.stone(), 0, 0.08, r - 0.3);
    P.add(cached('eruindark', () => fillGeo({ x: 0, y: 0, ...op }, 0.02, 0)), EM.dark(), 0, 0.08, r + 0.02);
    P.add(leafGeo(op, { gone: { 3: 1.3 } }), EM.wood(), 0, 0.08, r + 0.06);
    P.add(leafIron(op, { right: -1 }), EM.rust(), 0, 0.08, r + 0.06);
    P.add(cached('eruinstep', () => bbox(1.9, 0.7, 0.95, 0.04, 1.8)), EM.stone(), 0, -0.25, r + 0.3);
    P.box(0, r + 0.2, 0.83, 0.24, 2.6, { seeThrough: false }); P.box(0, r + 0.3, 0.95, 0.475, 0.1, { noStand: false, stair: true, seeThrough: false });
  } else {
  P.add(cached('eruindoor', () => bbox(1.0, 1.9, 0.5, 0.05)), EM.dark(), 0, 0.95, r - 0.15);
  P.add(cached('eruinlintel', () => bbox(1.5, 0.3, 0.6, 0.04, 1.8)), EM.stone(), 0, 2.05, r - 0.1);
  }
  P.cyl(0, 0, r + 0.05, h * 0.6, { seeThrough: false });
  P.r = r + 0.3;
  return P;
}
// the watchtower's dome, fallen and lying on its side, half sunk in the turf, a few blocks of the drum by it
export function fallenDome(P) {
  P.add(cached('eruindome', () => lathe([[1.8, 0], [1.7, 0.6], [1.25, 1.2], [0.6, 1.6], [0, 1.75], [0, 1.6], [0.55, 1.45], [1.1, 1.05], [1.5, 0.5], [1.6, 0]], 16)), cm(tileTex('#5a8a8a', '#c8a860', '#a8708a'), { rough: 0.6 }), 0, 0.35, 0, 1.75, 0.6, 0.15);
  P.add(cached('eruinblocks', () => compose([[bbox(0.9, 0.55, 0.7, 0.06, 1.8), 0, 0.27, 0, 0, 0.4], [bbox(0.7, 0.45, 0.6, 0.06, 1.8), 0.9, 0.22, 0.6, 0, 1.2], [bbox(0.6, 0.5, 0.8, 0.06, 1.8), -0.7, 0.25, 0.9, 0.1, 2.2]])), EM.stone(), -1.4, 0, 1.6);
  P.cyl(0, 0, 1.6, 1.6); P.cyl(-1.4, 1.6, 1.1, 0.6);
  P.r = 2.6;
  return P;
}
// a nectar tree (the Nectar Orchard): a crooked trunk, a crown of soft blossom puffs in pink, rose and cream,
// one of four shapes (merged into the island's batch)
export function blossomTree(P, { h = 3.2, seed = 0 } = {}) {
  // (PROPS-613: ORDER-133's leaning, forked tree, its crown in six soft lumps, petals at its foot; at the old size, h / 1.6)
  const kg = geo613(133, 'blossomTree');
  if (kg) { P.add(kg, mat613(), 0, 0, 0, 0, seed * 1.3, 0, h / 1.6); P.cyl(0, 0, 0.25, h * 0.6); P.r = 0.9; return P; }
  const v = seed % 4;
  P.add(cached('eblossom' + v, () => {
    const r = rng(101 + v * 17), parts = [];
    parts.push([tint(tube([[0, 0, 0], [0.12 * (r() - 0.5), 0.45, 0.1], [0.2 * (r() - 0.5), 0.8, -0.1 * r()], [0, 1.0, 0]], 0.11, 6, 1), '#7a4a32')]);
    const cols = ['#ffb8d8', '#ff9ac4', '#fff0f4', '#ffc8e0', '#f4a0d0'];
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + r(), rr = 0.32 + r() * 0.12, s = 0.36 + r() * 0.14; parts.push([tint(new THREE.SphereGeometry(1, 9, 7), cols[(k + v) % cols.length]), Math.sin(a) * rr, 1.05 + r() * 0.25, Math.cos(a) * rr, 0, 0, 0, s, s * 0.85, s]); }
    parts.push([tint(new THREE.SphereGeometry(1, 9, 7), cols[v]), 0, 1.3, 0, 0, 0, 0, 0.44, 0.36, 0.44]);
    return compose(parts, true);
  }), EM.vc(), 0, 0, 0, 0, seed * 1.3, 0, h / 1.6);
  P.cyl(0, 0, 0.25, h * 0.6); P.r = 0.9;
  return P;
}
// ZEELICH-2: Otringal's plants as the original's (numbers and a look at its bodies only): its street trees (bodies 52–54,
// 1.2 m square, 3.3 m tall) a square stone planter of greenery with a thin twisting trunk and a long golden plume; its
// gardens' fan plant (body 18, 2.8 × 3.0 m, 3.8 m tall) golden blades spread like a fan with red fruit. Our own shapes,
// vertex-coloured, one material (no green crowns on Otringal: the original's vegetation there is gold).
export function frondTree(P, { h = 3.3, s = 1.2, seed = 0 } = {}) {
  // (PROPS-613: ORDER-133's planter, leafy mounds, the twisting trunk and its banded golden plume; the old (s, h / 3.82, s))
  const kg = geo613(133, 'frondTree');
  if (kg) { P.add(kg, mat613(), 0, 0, 0, 0, seed * 0.7, 0, s, h / 3.82, s); P.box(0, 0, s / 2, s / 2, 0.55); P.r = s * 0.7; return P; }
  const v = seed % 3;
  P.add(cached('efrond' + v, () => {
    const r = rng(211 + v * 31), parts = [];
    parts.push([tint(bbox(1, 0.5, 1, 0.04, 1), '#b8b2aa'), 0, 0.25, 0]);
    parts.push([tint(bbox(1.06, 0.08, 1.06, 0.02, 1), '#d8d2c8'), 0, 0.52, 0]);
    for (let k = 0; k < 5; k++) parts.push([tint(new THREE.IcosahedronGeometry(0.2 + r() * 0.08, 0), k % 2 ? '#5a8a52' : '#7aa05a'), (r() - 0.5) * 0.6, 0.58, (r() - 0.5) * 0.6]);
    const tw = [[0, 0.5, 0]]; for (let k = 1; k <= 6; k++) { const a = k * 1.3 + v; tw.push([Math.sin(a) * 0.09 * (1 - k / 8), 0.5 + k * 0.33, Math.cos(a) * 0.09 * (1 - k / 8)]); }
    parts.push([tint(tube(tw, 0.045, 5, 1), '#a8642e')]);
    parts.push([tint(lathe([[0, 0], [0.12, 0.12], [0.2, 0.45], [0.2, 0.85], [0.13, 1.15], [0.05, 1.32], [0, 1.4]], 8), '#e0a03a'), tw[6][0], 2.42, tw[6][2], 0.08 * (v - 1), 0, 0.06]);
    for (let k = 0; k < 4; k++) { const a = k * 1.6 + v; parts.push([tint(new THREE.IcosahedronGeometry(0.11, 0), '#f4cc6a'), tw[6][0] + Math.sin(a) * 0.17, 2.6 + k * 0.25, tw[6][2] + Math.cos(a) * 0.17]); }
    return compose(parts, true);
  }), EM.vc(), 0, 0, 0, 0, seed * 0.7, 0, s, h / 3.82, s);
  P.box(0, 0, s / 2, s / 2, 0.55); P.r = s * 0.7;
  return P;
}
export function goldPlant(P, { h = 3.8, w = 2.8, seed = 0 } = {}) {
  P.add(cached('egoldplant', () => {
    const r = rng(307), parts = [];
    const blade = () => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.34, 0.5, 0.16, 1.2); sh.lineTo(0, 1.32); sh.lineTo(-0.16, 1.2); sh.quadraticCurveTo(-0.34, 0.5, 0, 0); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false, curveSegments: 4 }); g.translate(0, 0, -0.02); return g; };
    parts.push([tint(cyl(0.12, 0.16, 0.7, 6), '#8a5a2a'), 0, 0.35, 0]);
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2 + r() * 0.4, lean = 0.45 + r() * 0.35, sc = 0.9 + r() * 0.35;
      parts.push([tint(blade(), k % 2 ? '#e8b440' : '#d8963a'), Math.sin(a) * 0.12, 0.62, Math.cos(a) * 0.12, lean, a, 0, sc, sc * 1.4, sc]);
    }
    for (let k = 0; k < 4; k++) { const a = k * 1.7 + 0.5; parts.push([tint(new THREE.SphereGeometry(0.16, 8, 6), '#c0383a'), Math.sin(a) * 0.55, 1.5 + r() * 0.6, Math.cos(a) * 0.55]); }
    return compose(parts, true);
  }), EM.vc(), 0, 0, 0, 0, seed * 1.1, 0, w / 2.6, h / 2.5, w / 2.6);
  P.cyl(0, 0, w * 0.22, h * 0.6); P.r = w * 0.45;
  return P;
}
// Otringal's railings (the original's body 5, 90 of them): grey stone posts with a teal band, two teal metal rails;
// a hazard-striped bar on teal legs where the original's is striped (body 50). Along +x, len long, h high.
// (SWEEP-318: `posts`, the island's list of posts drawn so far: where the original lays two lengths end to end, the
//  second length's end post stands within a few mm of the first one's and is not drawn again — two posts in one spot
//  fought face to face. engine/sweep318.js sharedPost; ?sweep318=old: every post drawn)
export function railing(P, { len = 1.7, h = 1.3, hazard = false, posts = null } = {}) {
  const n = Math.max(2, Math.round(len / 1.7) + 1);
  // (PROPS-138B: the kit's bay, a stone post with its teal band and two teal rails 1.7 m on: its post at every post of the
  //  run, its rails stretched to each bay; the hazard kind keeps its legs and its striped bar)
  const kpost = !hazard && k138('railingBay', { count: false, slots: ['stone'] }), krail = kpost && k138('railingBay', { count: false, slots: ['metal'] });
  if (kpost && krail) {
    const bay = len / (n - 1);
    for (let q = 0; q < n; q++) {
      const u = -len / 2 + q * bay;
      if (q < n - 1) { P.add(krail, mat613(), u, 0, 0, 0, 0, 0, bay / 1.7, h / 1.3, 1); k138('railingBay'); }
      if (posts) { const [wx, wz] = P.pt(u, 0); if (sharedPost(posts, wx, P.y, wz)) continue; }
      P.add(kpost, mat613(), u, 0, 0, 0, 0, 0, 1, h / 1.3, 1);
    }
    return P;
  }
  for (let q = 0; q < n; q++) {
    const u = -len / 2 + (q / (n - 1)) * len;
    if (posts) { const [wx, wz] = P.pt(u, 0); if (sharedPost(posts, wx, P.y, wz)) continue; }
    if (hazard) { P.add(cached('erailleg', () => cyl(0.06, 0.07, 1, 6)), EM.teal(), u, h / 2, 0, 0, 0, 0, 1, h, 1); continue; }
    P.add(cached('erailpost', () => lathe([[0.11, 0], [0.11, 0.86], [0.06, 1.0], [0, 1.04]], 8, 0, Math.PI / 8)), EM.stone(), u, 0, 0, 0, 0, 0, 1, h, 1);
    P.add(cached('erailband', () => cyl(0.118, 0.118, 0.1, 8, 0, true)), EM.teal(), u, h * 0.72, 0);
  }
  if (hazard) P.add(bbox(len, 0.14, 0.1, 0.02, 1), EM.hazard(), 0, h * 0.92, 0);
  else for (const y of [0.42, 0.84]) P.add(bbox(len, 0.08, 0.06, 0.015, 1), EM.teal(), 0, h * y, 0);
  return P;
}
// a broken column: a turned stone shaft snapped off at a slant (its height varies)
export function brokenCol(P, { h = 2.2 } = {}) {
  // (PROPS-138B: the kit's fluted column on its base, snapped on a slant, a drum of it fallen beside; its height to h)
  const kc = k138('brokenCol');
  if (kc) { P.add(kc, mat613(), 0, 0, 0, 0, 0, 0, 1, h / 2.2, 1); P.cyl(0, 0, 0.36, h); P.r = 0.5; return P; }
  P.add(cached('ebrokecol', () => { const g = lathe([[0.42, 0], [0.42, 0.18], [0.3, 0.26], [0.28, 1.0], [0.27, 1.0]], 10, 1.2), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.5) p.setY(i, p.getY(i) - p.getX(i) * 0.35); g.computeVertexNormals(); return g; }), EM.stone(), 0, 0, 0, 0, 0, 0, 1, h, 1);
  P.cyl(0, 0, 0.36, h); P.r = 0.5;
  return P;
}
// an old brass telescope on a round stone step, pointing out over the clouds (local +z)
export function telescope(P) {
  P.add(cached('etelstep', () => lathe([[1.7, 0], [1.75, 0.05], [1.7, 0.32], [1.6, 0.36], [0, 0.36]], 18, 1.5)), EM.stone());
  P.add(cached('etelpillar', () => lathe([[0.36, 0], [0.24, 0.2], [0.18, 1.0], [0.26, 1.1], [0, 1.12]], 10)), EM.stone(), 0, 0.36, 0);
  P.add(cached('eteltube', () => compose([[cyl(0.13, 0.2, 2.5, 12).rotateX(Math.PI / 2)], [cyl(0.23, 0.23, 0.2, 12).rotateX(Math.PI / 2), 0, 0, 1.25], [cyl(0.07, 0.07, 0.3, 8).rotateX(Math.PI / 2), 0, 0, -1.4], [new THREE.TorusGeometry(0.2, 0.03, 4, 12), 0, 0, 0.3]])), EM.brass(), 0, 1.62, 0.1, -0.32);
  // (the step is a floor he can stand on; the pillar blocks)
  const [x, z] = P.pt(0, 0); P.cols.push({ type: 'cyl', x, z, r: 1.7, top: P.y + 0.36 });
  P.cyl(0, 0, 0.32, 2.4, { seeThrough: false }); P.r = 1.9;
  return P;
}
// the lift tower on the Lift Dock (the original's ASCENCE): a timber-and-brass frame, a winch house on top, the
// cage running up and down it (it carries cargo, not people)
export function liftTower(P, { h = 11, w = 2.8 } = {}) {
  const fr = cached('elifttower' + h + w, () => {
    const parts = [];
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) parts.push([bbox(0.2, h, 0.2, 0.02, 1), a * w / 2, h / 2, b * w / 2]);
    for (let y = 1.5; y < h - 0.5; y += 2.2) for (const [a, b, ry] of [[0, -1, 0], [0, 1, 0], [-1, 0, Math.PI / 2], [1, 0, Math.PI / 2]]) parts.push([bbox(w, 0.14, 0.12, 0.02, 1), a * w / 2, y, b * w / 2, 0, ry]);
    return compose(parts);
  });
  P.add(fr, EM.wood());
  P.add(bbox(w + 0.8, 1.8, w + 0.8, 0.06, 2.2), tm('plasterWall', { color: '#f4e4d4', rough: 0.95 }), 0, h + 0.9, 0);
  P.add(cached('eliftroof' + w, () => lathe([[(w + 0.8) * 0.72, 0], [(w + 0.8) * 0.6, 0.5], [(w + 0.8) * 0.3, 1.0], [0, 1.2]], 8)), cm(tileTex('#2f8a9a', '#e8b84a', '#2f8a9a'), { rough: 0.45 }), 0, h + 1.8, 0, 0, Math.PI / 8);
  P.add(cached('eliftwheel', () => new THREE.TorusGeometry(0.55, 0.08, 6, 16)), EM.brass(), 0, h + 0.9, (w + 0.8) / 2 + 0.06);
  const cage = new THREE.Group(); cage.position.set(P.x, P.y, P.z); cage.rotation.y = P.ry;
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; cage.add(m); return m; };
  const cw = w - 0.5;
  add(cached('eliftcagefloor' + cw, () => bbox(cw, 0.14, cw, 0.02, 1)), EM.wood(), 0, 0.07, 0);
  add(cached('eliftcagebars' + cw, () => compose([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [cyl(0.04, 0.04, 2.0, 6), a * cw / 2, 1.0, b * cw / 2]))), brassM(), 0, 0, 0);
  add(cached('eliftcageroof' + cw, () => bbox(cw + 0.1, 0.1, cw + 0.1, 0.02, 1)), brassM(), 0, 2.05, 0);
  add(cached('eliftcrates', () => tint(compose([[bbox(0.8, 0.7, 0.8, 0.04), -0.35, 0.5, 0.2], [bbox(0.6, 0.55, 0.6, 0.04), 0.4, 0.42, -0.3, 0, 0.4]]), '#b88850')), VC(), 0, 0, 0);
  const cable = add(cached('eliftcable', () => cyl(0.02, 0.02, 1, 4)), EM.dark(), 0, 0, 0);
  // ZEELICH-1 item 5: the story's lift. Until setLevel is called the cage idles up and down its tower as before; then
  // level 1 holds it at the deck (where one boards) and 0 at the foot of its shaft, DROP m below, under the clouds
  // (the ride down to the Wannies' island). The lever on its post beside the tower: setLever(b) pulls it.
  const DROP = 18;
  P.add(cached('eliftshaft' + cw, () => bbox(cw + 0.1, 0.03, cw + 0.1, 0.01, 1)), EM.dark(), 0, 0.02, 0);
  P.add(cached('eleverpost', () => compose([[bbox(0.34, 0.1, 0.34, 0.02), 0, 0.05, 0], [bbox(0.14, 1.0, 0.14, 0.02), 0, 0.5, 0]])), EM.rust(), w / 2 + 0.75, 0, w / 2 - 0.2);
  const arm = new THREE.Group(); arm.position.set(w / 2 + 0.75, 1.0, w / 2 - 0.2);
  const armM = new THREE.Mesh(cached('eleverarm', () => compose([[cyl(0.03, 0.03, 0.7, 6), 0, 0.35, 0], [new THREE.SphereGeometry(0.07, 8, 6), 0, 0.72, 0]])), EM.brass());
  arm.add(armM); arm.rotation.x = -0.6;
  const levG = new THREE.Group(); levG.position.set(P.x, P.y, P.z); levG.rotation.y = P.ry; levG.add(arm);
  P.cyl(w / 2 + 0.75, w / 2 - 0.2, 0.22, 1.1);
  const L = { level: null, target: null, pulled: false,
    setLevel(t, instant) { this.target = Math.max(0, Math.min(1, t)); if (instant || this.level == null) this.level = this.target; },
    setLever(b) { this.pulled = !!b; },
    get moving() { return this.target != null && Math.abs(this.target - this.level) > 1e-3; },
    local: { x: P.x, z: P.z, ry: P.ry, lever: P.pt(w / 2 + 0.75, w / 2 - 0.2), front: P.pt(0, w / 2 + 1.1), y: P.y } };
  P.lift = L;
  P.extra.push({ obj: levG, update: (dt) => { arm.rotation.x += ((L.pulled ? 0.6 : -0.6) - arm.rotation.x) * Math.min(1, dt * 6); } });
  P.extra.push({ obj: cage, update: (dt, t) => {
    let y;
    if (L.target == null) { const u = 0.5 - 0.5 * Math.cos(t * 0.26); y = 0.2 + u * (h - 2.6); }
    else { L.level += Math.sign(L.target - L.level) * Math.min(Math.abs(L.target - L.level), dt * 0.1); y = 0.2 - (1 - L.level) * DROP; }
    cage.position.y = P.y + y; cable.scale.y = Math.max(0.1, h - y - 2.1); cable.position.y = 2.1 + (h - y - 2.1) / 2;
  } });
  P.box(0, 0, w / 2 + 0.1, w / 2 + 0.1, h + 3, { seeThrough: false }); P.r = w;
  return P;
}
// ZEELICH-1 item 5 (the Wannies' island): the gem mine's mouth — a mound of dark rock with a timber-framed tunnel, rails
// coming out of it with an ore cart, a lamp and the MINE board; faces +z (its front spot: P.pt(0, 3.0))
export function mineMouth(P) {
  // (compact: its rock spans 5.8 × 3.8 m round the piece's centre; the mouth faces +z, the rails run out before it)
  const rock = tm('rock', { color: '#5a4a44', rough: 0.95 }), timber = tm('planks', { color: '#8a6040' }), Z = 1.3;
  // (DOORS-ISLES-2612: the mound's middle rock stood 0.3 m out before the dark hole and shut the mouth: a little further in now, and
  //  in the timbers the drift itself, one looks down it: waysin2312.js; ?doorsisles=old: the rock and the black panel in it)
  for (const [x, y, z, sx, sy, sz] of [DOORSISLES ? [0, 1.6, -1.6, 2.6, 2.4, 1.6] : [0, 1.6, -1.4, 2.6, 2.4, 1.8], [-1.9, 1.0, -0.9, 1.2, 1.5, 1.3], [1.9, 1.1, -1.0, 1.2, 1.6, 1.3], [0, 3.3, -1.8, 1.9, 1.1, 1.3]])
    P.add(cached('emound', () => new THREE.SphereGeometry(1, 12, 9)), rock, x, y, z + Z, 0, 0, 0, sx, sy, sz);
  if (DOORSISLES) { const m = wayIn({ w: 2.06, h: 2.56, head: 'flat', wall: '#6a5648', floor: '#7a6650', cave: true, lamp: '#ffa850', depth: 5 }); P.extra.push({ obj: (m.position.set(P.pt(0, 0.06 + Z)[0], P.y, P.pt(0, 0.06 + Z)[1]), m.rotation.y = P.ry, m), update() {} }); }
  else P.add(cached('eminehole', () => bbox(2.0, 2.3, 0.1, 0.02, 1)), EM.dark(), 0, 1.15, 0.05 + Z);
  P.add(cached('eminefr', () => compose([[bbox(0.3, 2.6, 0.3, 0.03), -1.15, 1.3, 0.2], [bbox(0.3, 2.6, 0.3, 0.03), 1.15, 1.3, 0.2], [bbox(2.9, 0.34, 0.36, 0.03), 0, 2.72, 0.2]])), timber, 0, 0, Z);
  P.add(wordPlane('MINE', 1.4, 0.34), signMat(), 0, 3.22, 0.4 + Z);
  for (let i = 0; i < 6; i++) P.add(cached('eslpr', () => bbox(1.3, 0.08, 0.18, 0.01)), timber, 0, 0.04, 0.4 + Z + i * 0.5);
  for (const sx of [-0.45, 0.45]) P.add(cached('erail3', () => bbox(0.06, 0.08, 3.0, 0.01)), EM.rust(), sx, 0.12, 1.6 + Z);
  // (VEHICLES-141: ORDER-141's oreCartLoaded on the rails, along z, its heap of blue-grey ore in the tub; one piece for the
  //  old cart and its three lumps. ?vehicles141=old: the box, the two axles and the spheres)
  const kore = geo613(KEY141, 'oreCartLoaded');
  if (kore) P.add(kore, mat613(), 0, 0, 2.6 + Z);
  else {
    P.add(cached('eorecart', () => compose([[bbox(1.0, 0.6, 1.4, 0.05), 0, 0.55, 0], [cyl(0.16, 0.16, 1.2, 10).rotateZ(Math.PI / 2), 0, 0.18, -0.45], [cyl(0.16, 0.16, 1.2, 10).rotateZ(Math.PI / 2), 0, 0.18, 0.45]])), EM.rust(), 0, 0, 2.6 + Z);
    P.add(cached('eore', () => compose([[new THREE.SphereGeometry(0.22, 7, 5), -0.2, 0.92, -0.2], [new THREE.SphereGeometry(0.2, 7, 5), 0.2, 0.9, 0.1], [new THREE.SphereGeometry(0.18, 7, 5), 0, 0.95, 0.35]])), tm('rock', { color: '#6a8a9a', rough: 0.6 }), 0, 0, 2.6 + Z);
  }
  P.add(cached('eminelamp', () => compose([[cyl(0.05, 0.06, 2.4, 6), 0, 1.2, 0]])), EM.rust(), 1.9, 0, 1.0 + Z);
  P.add(cached('eminelampg', () => new THREE.SphereGeometry(0.16, 10, 8)), EM.glow(), 1.9, 2.5, 1.0 + Z);
  P.box(0, -1.4 + Z, 2.9, 1.9, 4.2); P.box(0, 2.6 + Z, 0.55, 0.75, 1.0); P.r = 3.0;
  return P;
}
// WORLD-167z (world167.js): the mine's other face, in the mineMouth's own frame (its -x side; on the Platform the north,
// where one arrives from the lift): the old drift beside the main mouth, timbered and boarded up after twelve years (one
// board newer than the rest), its lantern still lit, a stub of its rails; a vent pipe out of the mound's top
export function mineAdit(P) {
  const rock = tm('rock', { color: '#5a4a44', rough: 0.95 }), timber = tm('planks', { color: '#8a6040' }), fresh = tm('planks', { color: '#c49a68' });
  const X = -3.05, Zc = 0.35;
  P.add(cached('emound', () => new THREE.SphereGeometry(1, 12, 9)), rock, X + 0.55, 1.05, Zc, 0, 0, 0, 0.85, 1.55, 1.55);
  P.add(cached('eaditrock2', () => new THREE.SphereGeometry(1, 10, 8)), rock, X + 0.5, 2.6, Zc - 0.4, 0, 0, 0, 0.8, 0.7, 1.1);
  P.add(cached('eadithole', () => bbox(0.1, 1.9, 1.4, 0.02, 1)), EM.dark(), X - 0.25, 0.95, Zc);
  for (const s of [-1, 1]) P.add(cached('eaditpost', () => bbox(0.26, 2.25, 0.26, 0.03, 1)), timber, X - 0.32, 1.12, Zc + s * 0.83);
  P.add(cached('eaditlintel', () => bbox(0.34, 0.3, 2.06, 0.03, 1)), timber, X - 0.32, 2.36, Zc);
  [0.45, 0.9, 1.35, 1.8].forEach((y, i) => P.add(cached('eaditboard', () => bbox(0.06, 0.24, 1.78, 0.01, 1)), i === 2 ? fresh : timber, X - 0.46, y, Zc, (i % 2 ? 0.04 : -0.05), 0, 0));
  // (the lantern on a bracket by the drift; the rails' stub out of it, two sleepers)
  P.add(cached('eaditbracket', () => compose([[bbox(0.06, 0.06, 0.4, 0.01), 0, 0, 0.2], [cyl(0.015, 0.015, 0.3, 4), 0, -0.15, 0.38]])), EM.rust(), X - 0.42, 2.15, Zc + 1.0);
  P.add(cached('eminelampg', () => new THREE.SphereGeometry(0.16, 10, 8)), EM.glow(), X - 0.42, 1.86, Zc + 1.38);
  for (const s of [-0.45, 0.45]) P.add(cached('eaditrail', () => bbox(1.3, 0.08, 0.06, 0.01)), EM.rust(), X - 0.95, 0.12, Zc + s);
  for (const dx of [-0.6, -1.25]) P.add(cached('eslpr2', () => bbox(0.18, 0.08, 1.3, 0.01)), timber, X + dx, 0.04, Zc);
  P.add(cached('eaditvent', () => compose([[cyl(0.12, 0.12, 1.5, 8), 0, 0.75, 0], [cyl(0.24, 0.18, 0.14, 8), 0, 1.55, 0]])), EM.rust(), 0.4, 3.85, -0.6);
  P.box(X + 0.1, Zc, 0.5, 1.0, 2.5);
  return P;
}
// WORLD-167z: the original Lift Dock's two steel lift legs (bodies 4 and 5: 1.35 × 11.33 × 7.64 m, from the upper deck)
// and their girders, round our lift tower: each leg two riveted I-columns with ties and cross-bracing above head
// height, a girder at the original's 10.42 m across the front, the headers the winch house sits on. Twelve years on:
// rusted, two plates patched on, one brace replaced by a timber. Centre between the legs; legs at x = ±hw, columns at z = ±hd
export function liftFrame(P, { hw = 3.82, hd = 2.65, h = 11.33, mid = 3.68 } = {}) {
  const steel = EM.rust(), plate = EM.metal(), timber = EM.wood();
  const colG = cached('eliftcol' + h, () => compose([[bbox(0.34, h, 0.06, 0.01, 1), 0, h / 2, -0.15], [bbox(0.34, h, 0.06, 0.01, 1), 0, h / 2, 0.15], [bbox(0.06, h, 0.3, 0.01, 1), 0, h / 2, 0]]));
  for (const x of [-hw, hw]) for (const z of [-hd, hd]) {
    P.add(colG, steel, x, 0, z);
    P.add(cached('eliftbase', () => bbox(0.62, 0.08, 0.62, 0.01, 1)), plate, x, 0.04, z);
    P.cyl(x, z, 0.3, h);
  }
  const ys = [2.4, 5.3, 8.2, h - 0.45];
  for (const x of [-hw, hw]) {
    for (const y of ys) P.add(cached('eliftie' + hd, () => bbox(0.16, 0.2, 2 * hd, 0.01, 1)), steel, x, y, 0);
    for (let i = 0; i < ys.length - 1; i++) {
      const dy = ys[i + 1] - ys[i], len = Math.hypot(2 * hd, dy), a = Math.atan2(dy, 2 * hd);
      for (const s of [-1, 1]) {
        const old = x < 0 && i === 1 && s === 1;   // (the brace replaced by a timber)
        P.add(cached('elifbrace' + len.toFixed(2) + old, () => bbox(old ? 0.14 : 0.08, old ? 0.16 : 0.1, len, 0.01, 1)), old ? timber : steel, x, (ys[i] + ys[i + 1]) / 2, 0, s * a, 0, 0);
      }
    }
  }
  P.add(cached('eliftmid' + hw, () => bbox(2 * hw + 0.34, 0.5, 0.24, 0.01, 1)), steel, 0, mid, hd);
  for (const z of [-hd, hd]) P.add(cached('elifthead' + hw, () => bbox(2 * hw + 0.4, 0.45, 0.26, 0.01, 1)), steel, 0, h - 0.225, z);
  for (const x of [-hw, hw]) P.add(cached('eliftheadx' + hd, () => bbox(0.26, 0.45, 2 * hd, 0.01, 1)), steel, x, h - 0.225, 0);
  for (const [x, y, z] of [[hw, 4.1, -hd - 0.18], [-hw, 7.0, hd + 0.18], [0.9, mid, hd + 0.13]]) P.add(cached('eliftpatch', () => bbox(0.42, 0.42, 0.02, 0.005, 1)), plate, x, y, z);
  P.r = hw + 0.5;
  return P;
}
// the chapel's bell: a timber frame with a little roof and a bronze bell, set before the chapel's door
export function bellFrame(P) {
  // (PROPS-613: ORDER-133's frame: posts on stone feet, knee braces, a plank gable roof, the bell on its headstock, its rope)
  const kg = geo613(133, 'bellFrame');
  if (kg) { P.add(kg, mat613()); P.cyl(-0.7, 0, 0.14, 2.8); P.cyl(0.7, 0, 0.14, 2.8); P.r = 1.0; return P; }
  const timber = tm('planks', { color: '#8a6040' });
  P.add(cached('ebellfr', () => compose([[bbox(0.18, 2.8, 0.18, 0.02), -0.7, 1.4, 0], [bbox(0.18, 2.8, 0.18, 0.02), 0.7, 1.4, 0], [bbox(1.7, 0.18, 0.22, 0.02), 0, 2.7, 0]])), timber);
  P.add(cached('ebellroof', () => compose([[bbox(1.2, 0.08, 0.8, 0.02), -0.42, 3.05, 0, 0, 0, 0.55], [bbox(1.2, 0.08, 0.8, 0.02), 0.42, 3.05, 0, 0, 0, -0.55]])), tm('roof', { color: '#7a4a3a' }));
  P.add(cached('ebell', () => lathe([[0.001, 0], [0.32, 0], [0.3, 0.06], [0.22, 0.3], [0.16, 0.5], [0.001, 0.54]], 14)), EM.brass(), 0, 2.05, 0);
  P.cyl(-0.7, 0, 0.14, 2.8); P.cyl(0.7, 0, 0.14, 2.8); P.r = 1.0;
  return P;
}
// a lettered board on two posts (faces +z)
export function boardSign(P, { text = 'VILLAGE', w = 2.6 } = {}) {
  // (PROPS-613: ORDER-135's turned posts with caps, the arched board with a raised face under a little gable roof; the
  //  words (wordPlane) on its `label` spot, both sides; to the old w)
  const kg = geo613(135, 'boardSign');
  if (kg) {
    const lb = piece613(135, 'boardSign').spots.label, s = w / 2.6;
    P.add(kg, mat613(), 0, 0, 0, 0, 0, 0, s, 1, 1);
    P.add(wordPlane(text, lb.w * s, lb.h), signMat(), lb.p[0] * s, lb.p[1], lb.p[2]);
    P.add(wordPlane(text, lb.w * s, lb.h), signMat(), -lb.p[0] * s, lb.p[1], -lb.p[2], 0, Math.PI);
    P.box(0, 0, w / 2, 0.14, 2.5); P.r = w / 2 + 0.2;
    return P;
  }
  P.add(cached('eboardposts' + w, () => compose([[bbox(0.14, 2.5, 0.14, 0.02), -w / 2 + 0.1, 1.25, 0], [bbox(0.14, 2.5, 0.14, 0.02), w / 2 - 0.1, 1.25, 0]])), tm('planks', { color: '#8a6040' }));
  P.add(cached('eboard' + w, () => bbox(w, 0.6, 0.08, 0.02, 0.9)), tm('planks', { color: '#c8a070' }), 0, 2.15, 0.04);
  P.add(wordPlane(text, w - 0.3, 0.36), signMat(), 0, 2.15, 0.09);
  P.box(0, 0, w / 2, 0.14, 2.5); P.r = w / 2 + 0.2;
  return P;
}
// a deck rail between two island-local points at height y: posts and two brass rails
export function railRun(B, ax, az, bx, bz, y, { h = 1.0 } = {}) {
  const len = Math.hypot(bx - ax, bz - az); if (len < 0.3) return;
  const ry = Math.atan2(-(bz - az), bx - ax), n = Math.max(1, Math.round(len / 1.5));
  // (PROPS-138B: the kit's brass rail post, a foot, two collars where the rails meet it and a knob; its height to h)
  const kp = k138('railPost', { count: false });
  for (let i = 0; i <= n; i++) { const t = i / n; if (kp) B.add(k138('railPost'), mat613(), ax + (bx - ax) * t, y, az + (bz - az) * t, 0, ry, 0, 1, h, 1); else B.add(cached('erailpost' + h, () => cyl(0.045, 0.05, h, 6)), EM.brass(), ax + (bx - ax) * t, y + h / 2, az + (bz - az) * t); }
  for (const yy of [h * 0.5, h]) B.add(cached('erail' + len.toFixed(2), () => cyl(0.03, 0.03, len, 6).rotateZ(Math.PI / 2)), EM.brass(), (ax + bx) / 2, y + yy, (az + bz) / 2, 0, ry);
}
// a departures board on two posts under a little tiled roof, its text painted (one texture per list), faces +z
export function shuttleBoard(P, { title = 'ESMER SHUTTLE', lines = [] } = {}) {
  const key = title + '|' + lines.join('|');
  const tex = ctex('eboard' + key, 512, 384, (x, W, H) => {
    x.fillStyle = '#2a1e34'; x.fillRect(0, 0, W, H); x.strokeStyle = '#e8c070'; x.lineWidth = 8; x.strokeRect(6, 6, W - 12, H - 12);
    x.fillStyle = '#f0c040'; x.font = 'bold 34px sans-serif'; x.textAlign = 'center'; x.fillText(title, W / 2, 50);
    x.fillStyle = 'rgba(232,192,112,0.5)'; x.fillRect(24, 66, W - 48, 3);
    const n = lines.length, fs = n > 10 ? 20 : n > 7 ? 24 : 30; x.font = `bold ${fs}px monospace`; x.textAlign = 'left';
    lines.forEach((l, i) => { x.fillStyle = i % 2 ? '#bfe9ff' : '#9fe0ff'; x.fillText(l, 30, 100 + i * Math.min(40, (H - 116) / Math.max(n, 1))); });
  }, false);
  for (const s of [-1, 1]) P.add(cached('eboardpost', () => cyl(0.06, 0.07, 2.7, 6)), EM.brass(), s * 0.85, 1.35, -0.04);
  P.add(cached('eboardframe', () => bbox(1.85, 1.4, 0.08, 0.02, 1)), EM.wood(), 0, 1.75, -0.04);
  P.add(cached('eboardface', () => new THREE.PlaneGeometry(1.72, 1.28)), cm(tex, { rough: 0.7 }), 0, 1.75, 0.005);
  P.add(cached('eboardroof', () => bbox(2.1, 0.08, 0.5, 0.02, 1)), EM.tiles(), 0, 2.55, 0.0, 0.25);
  P.box(0, -0.04, 0.95, 0.12, 2.6); P.r = 1.1;
  return P;
}

// ================================================================== Esmer buildings (shared: zislands.js, zplaces.js' places, zeelich.js)
// LBA2's Zeelich look, in our own pieces: battered plaster walls with real recessed horseshoe-arched openings
// (carved lattice set back in them, painted frames proud of the wall), rounded corner piers with brass knobs, a
// tiled frieze under a moulded cornice, a scalloped parapet, an onion dome with gilded ribs on a windowed drum
// and a finial with a crescent; balconies, awnings, flower boxes and wall lanterns here and there. Everything
// merges into the caller's Batch per material (walls and domes are the caller's own, frames and trims are vertex
// colours, the lattice is one shared material), so a whole island of buildings adds only a couple of draw calls.
// Drawing only: the caller keeps each building's collider; the footprint, height and door stay the caller's.
const _bv = new THREE.Vector3(), _bq = new THREE.Quaternion(), _be = new THREE.Euler(), _bs = new THREE.Vector3(1, 1, 1);
export const latticeTex = () => ctex('elattice', 128, 128, (x, S) => {
  x.fillStyle = '#2c2846'; x.fillRect(0, 0, S, S);
  const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, 'rgba(255,200,240,0.18)'); g.addColorStop(1, 'rgba(80,160,255,0.1)'); x.fillStyle = g; x.fillRect(0, 0, S, S);
  x.strokeStyle = '#f2e6d4'; x.lineWidth = 5;
  for (let i = 0; i <= 2; i++) for (let j = 0; j <= 2; j++) {
    const cx = i * 64, cy = j * 64;
    x.beginPath(); for (let q = 0; q <= 8; q++) { const a = (q / 8) * Math.PI * 2 + Math.PI / 8; x.lineTo(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26); } x.stroke();
  }
  x.lineWidth = 4; x.beginPath(); for (const v of [32, 96]) { x.moveTo(v, 0); x.lineTo(v, S); x.moveTo(0, v); x.lineTo(S, v); } x.stroke();
});
let LATTICE = null;
export const latticeM = () => (LATTICE ||= new THREE.MeshStandardMaterial({ map: latticeTex(), roughness: 0.4, emissive: '#3a2a50', emissiveIntensity: 0.4 }));

// ZEELICH-2 (the user, 4.11: "Zeelich doesn't look like LBA2's Zeelich"): LBA2's Esmer look, for the places that ask
// for it (Otringal: zislands.js STYLE.look; the terminal island: zeelich.js). Measured on the original's Otringal
// bodies drawn from the play camera's side (numbers only): walls banded with glass blocks, cyan #68a9ce on a dark
// joint, where ours had painted diamonds in teal, gold and rose; window glass teal (#4c768b–#78a1a7), where ours was
// violet; low faceted octagonal caps in pale aqua (#78a1a7–#a1b9ba) or gold mosaic (#ab7945) under a gold spike,
// where ours had tall ribbed onions; a plain stone coping where ours had scalloped merlons. Set while a place is
// built (setLook(true)), cleared after (setLook(null)); without it every builder draws as before.
let LOOK = null;
export function setLook(on) { LOOK = on ? {} : null; }
export const glassTex = () => ctex('eglass', 128, 128, (x, S) => {
  const r = rng(29), q = S / 4;
  x.fillStyle = '#34525c'; x.fillRect(0, 0, S, S);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const x0 = i * q + 2, y0 = j * q + 2, w = q - 4, k = 0.92 + r() * 0.14;
    const g = x.createLinearGradient(x0, y0, x0 + w, y0 + w);
    g.addColorStop(0, `rgb(${176 * k | 0},${222 * k | 0},${238 * k | 0})`); g.addColorStop(0.5, `rgb(${120 * k | 0},${184 * k | 0},${216 * k | 0})`); g.addColorStop(1, `rgb(${92 * k | 0},${150 * k | 0},${184 * k | 0})`);
    x.fillStyle = g; x.fillRect(x0, y0, w, w);
    x.fillStyle = 'rgba(230,244,250,0.5)'; x.fillRect(x0 + 3, y0 + 3, w - 10, 2); x.fillRect(x0 + 3, y0 + 3, 2, w - 10);
  }
});
export const glassM = () => cm(glassTex(), { rough: 0.4, metal: 0 });
// the band of tiles on a building (frieze, door frame, drum): glass blocks in LBA2's look
export const archTiles = () => (LOOK ? glassM() : EM.tiles());
// window glass: pale stone glazing bars on teal glass (in LBA2's look; the violet lattice otherwise)
const tealLatticeTex = () => ctex('etlattice', 128, 128, (x, S) => {
  const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#5e9cac'); g.addColorStop(1, '#2e6474'); x.fillStyle = g; x.fillRect(0, 0, S, S);
  x.fillStyle = 'rgba(220,240,244,0.22)'; x.fillRect(8, 8, 40, 6);
  x.strokeStyle = '#d8d8d0'; x.lineWidth = 6; x.beginPath();
  for (const v of [0, 64, 128]) { x.moveTo(v, 0); x.lineTo(v, S); x.moveTo(0, v); x.lineTo(S, v); }
  x.stroke(); x.lineWidth = 2.5; x.beginPath(); for (const v of [32, 96]) { x.moveTo(v, 0); x.lineTo(v, S); x.moveTo(0, v); x.lineTo(S, v); } x.stroke();
});
let TLATTICE = null;
export const tealGlassM = () => (TLATTICE ||= new THREE.MeshStandardMaterial({ map: tealLatticeTex(), roughness: 0.3, metalness: 0.1, emissive: '#1c4a58', emissiveIntensity: 0.35 }));
export const windowM = () => (LOOK ? tealGlassM() : latticeM());
// a cap's painted surface: mottled stucco-marble with fine tesserae (aqua, or gold mosaic)
export const capTex = (base, hi) => ctex('ecap' + base + hi, 128, 128, (x, S) => {
  const r = rng(base.length * 11 + 5);
  if (BUSY1812) return calmCap(x, S, base, hi, r);   // (BUSY-1812: the blotches and the grid calmer; ?busy1812=old as below)
  x.fillStyle = base; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 70; i++) {
    const px = r() * S, py = r() * S, rr = 4 + r() * 14, rot = r() * 3;
    x.globalAlpha = 0.25 + r() * 0.25; x.fillStyle = r() < 0.6 ? hi : '#1e2828';
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { x.beginPath(); x.ellipse(px + ox, py + oy, rr, rr * 0.7, rot, 0, 7); x.fill(); }
  }
  x.globalAlpha = 0.16; x.strokeStyle = '#1e2a2a'; x.lineWidth = 1;
  for (let v = 0; v <= S; v += 8) { x.beginPath(); x.moveTo(v, 0); x.lineTo(v, S); x.moveTo(0, v); x.lineTo(S, v); x.stroke(); }
  x.globalAlpha = 1;
});
export const capM = ([base, hi]) => cm(capTex(base, hi), { rough: 0.55, metal: 0.05 });
// the Esmer cap (radius R0 at its eave, height H): a low faceted octagon with a gold ring at its eave (the spike on
// top: capSpike, 1 tall at scale 1)
const CAP = [[1, 0], [1, 0.07], [0.92, 0.13], [0.79, 0.36], [0.57, 0.63], [0.3, 0.86], [0.1, 0.97], [0, 1]];
export function capParts(R0, H) {
  const k = R0.toFixed(2) + '|' + H.toFixed(2);
  const shell = cached('ecapshell' + k, () => { const g = lathe(CAP.map(([a, b]) => [a * R0, b * H]), 8, 1.1, Math.PI / 8).toNonIndexed(); g.computeVertexNormals(); return g; });
  const rib = cached('ecapring' + k, () => new THREE.TorusGeometry(R0 * 1.01, Math.max(0.035, R0 * 0.035), 4, 8).rotateX(Math.PI / 2).rotateY(Math.PI / 8).translate(0, 0.04, 0));
  return { shell, rib };
}
export const capSpike = () => cached('ecapspike', () => lathe([[0, 0], [0.13, 0], [0.13, 0.06], [0.07, 0.14], [0.1, 0.24], [0.04, 0.34], [0.02, 0.92], [0, 1]], 8));

// the onion dome (radius R0 at its foot, height H): a shell and gilded ribs along it (the finial goes on top)
const ONION = [[1, 0], [1.12, 0.128], [1.16, 0.256], [1.06, 0.42], [0.78, 0.585], [0.42, 0.728], [0.16, 0.862], [0.02, 1]];
const onionAt = (t) => { for (let i = 1; i < ONION.length; i++) if (t <= ONION[i][1]) { const [a0, b0] = ONION[i - 1], [a1, b1] = ONION[i]; return a0 + (a1 - a0) * ((t - b0) / (b1 - b0)); } return 0.02; };
export function domeParts(R0, H, { ribs = 8, seg = 24 } = {}) {
  const k = R0.toFixed(2) + '|' + H.toFixed(2) + '|' + ribs + '|' + seg;
  const shell = cached('edomeshell' + k, () => lathe(ONION.map(([a, b]) => [a * R0, b * H]), seg, 1.1));
  const rib = ribs ? cached('edomerib' + k, () => {
    const rr = Math.max(0.022, R0 * 0.022), parts = [];
    for (let q = 0; q < ribs; q++) {
      const a = (q / ribs) * Math.PI * 2 + Math.PI / ribs, pts = [];
      for (const t of [0.02, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.96]) { const rad = onionAt(t) * R0 + rr * 0.4; pts.push([Math.sin(a) * rad, t * H, Math.cos(a) * rad]); }
      parts.push([tube(pts, rr, 4, 1)]);
    }
    parts.push([new THREE.TorusGeometry(R0 * 1.005, rr * 1.6, 4, seg).rotateX(Math.PI / 2), 0, 0.02, 0]);
    return compose(parts);
  }) : null;
  return { shell, rib };
}
// the finial (FINIAL_H tall at scale 1): a turned brass spike with a crescent
export const finialGeo = () => cached('efinial', () => compose([[lathe([[0, 0], [0.07, 0], [0.07, 0.12], [0.16, 0.22], [0.16, 0.3], [0.06, 0.38], [0.04, 0.55], [0.11, 0.62], [0.11, 0.7], [0.03, 0.78], [0.015, 1.05], [0, 1.08]], 10)], [new THREE.TorusGeometry(0.16, 0.035, 6, 14, Math.PI * 1.4), 0, 1.12, 0, 0, 0, -Math.PI * 0.2]]));
export const FINIAL_H = 1.31;
// the scalloped parapet stone (0.44 wide, 0.5 tall, 0.2 deep)
const merlonGeo = () => cached('emerlon', () => { const s = new THREE.Shape(); s.moveTo(-0.22, 0); s.lineTo(0.22, 0); s.lineTo(0.22, 0.18); s.quadraticCurveTo(0.22, 0.42, 0, 0.5); s.quadraticCurveTo(-0.22, 0.42, -0.22, 0.18); s.lineTo(-0.22, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false, curveSegments: 3 }); g.translate(0, 0, -0.1); return boxUV(g, 1); });
// (SWEEP-318: the cache key held the height to 10 cm, so a pier took the first one built in its bucket, up to 5 cm off its
// own: its top met the roof coping's top in one plane (Otringal) and its brass knob floated or sank; keyed to 1 cm)
const pierGeo = (rp, H) => cached('epier' + rp.toFixed(2) + '|' + H.toFixed(SWEEP318 ? 2 : 1), () => lathe([[rp * 1.15, 0], [rp * 1.15, 0.32], [rp * 0.92, 0.44], [rp * 0.86, H - 0.34], [rp * 1.1, H - 0.24], [rp * 1.1, H - 0.08], [rp * 0.72, H], [0, H]], 10, 2.2));
const knobGeo = () => cached('eknob', () => lathe([[0, 0], [0.16, 0.05], [0.19, 0.18], [0.1, 0.32], [0.03, 0.42], [0.02, 0.6], [0, 0.62]], 10));
const awningGeo = (w) => cached('eawning' + w.toFixed(2), () => {
  // a sloped canvas with a scalloped valance; stripes run down the slope (u along its width)
  const d = 0.95, parts = [];
  const top = new THREE.PlaneGeometry(w, d, 1, 1); top.rotateX(-Math.PI / 2 + 0.5); top.translate(0, -Math.sin(0.5) * d / 2, Math.cos(0.5) * d / 2);
  parts.push([top]);
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); const n = Math.max(3, Math.round(w / 0.32));
  for (let i = 0; i < n; i++) { const x0 = -w / 2 + (i / n) * w, x1 = -w / 2 + ((i + 1) / n) * w; s.quadraticCurveTo((x0 + x1) / 2, -0.34, x1, 0); }
  s.lineTo(w / 2, 0.02); s.lineTo(-w / 2, 0.02); s.closePath();
  const v = new THREE.ShapeGeometry(s, 3); v.translate(0, -Math.sin(0.5) * d, Math.cos(0.5) * d); parts.push([v]);
  const g = compose(parts), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 0.5, p.getY(i) / 0.5);
  return g;
});

// a dome on a roof (Place-local x, z; from height `base` up to the finial's tip at `h`, at most R wide): a drum with
// a tiled band and little lattice windows (drum: false on a round tower), the ribbed onion, the finial
export function domeStack(P, { x = 0, z = 0, base, h, R, wallM, domeM, drum = true }) {
  const M = (ly, lx = 0, lz = 0, lry = 0, s = 1) => { const [wx, wz] = P.pt(x + lx, z + lz); return new THREE.Matrix4().compose(_bv.set(wx, P.y + ly, wz), _bq.setFromEuler(_be.set(0, P.ry + lry, 0, 'YXZ')), _bs.set(s, s, s)); };
  const Hd = h - base, fin = Math.min(0.85, Math.max(0.3, Hd * 0.13)), rest = Hd - fin * 0.92;
  let R0 = R / 1.16, hdr = drum ? Math.min(1.2, Math.max(0.4, rest * 0.22)) : 0, hdm = rest - hdr;
  if (LOOK) {   // (ZEELICH-2: a low faceted cap, its eave R wide; a drum takes the height the cap leaves, a tower's cap may be steep)
    const capMax = drum ? 0.72 : 1.8;
    R0 = R; hdr = drum ? Math.min(1.2, Math.max(0.4, rest * 0.3)) : 0; hdm = rest - hdr;
    if (hdm > capMax * R0) { if (drum) hdr += hdm - capMax * R0; hdm = capMax * R0; }
    hdm = Math.max(0.3, hdm);
  } else {
    if (hdm > 2.0 * R0) { if (drum) hdr += hdm - 2.0 * R0; hdm = 2.0 * R0; }
    if (hdm < R0) R0 = Math.max(0.6, hdm);
  }
  if (drum) {
    // (ZEELICH-2: in LBA2's look an octagonal drum, the glass-block band, teal glass)
    const seg = LOOK ? 8 : 20, k = R0.toFixed(2) + '|' + hdr.toFixed(2) + (LOOK ? '|8' : ''), bh = Math.min(0.28, hdr * 0.25);
    P.B.addM(cached('edrum' + k, () => lathe([[R0 + 0.1, 0], [R0 + 0.1, 0.14], [R0, 0.2], [R0, hdr - 0.14], [R0 + 0.12, hdr - 0.1], [R0 + 0.12, hdr], [0, hdr]], seg, 2.2, LOOK ? Math.PI / 8 : 0)), wallM, M(base));
    if (hdr >= 0.5) P.B.addM(cached('edrumband' + k, () => cyl(R0 + 0.012, R0 + 0.012, LOOK ? Math.min(0.6, hdr * 0.4) : bh, seg, 1, true).rotateY(LOOK ? Math.PI / 8 : 0)), archTiles(), M(base + 0.2 + (LOOK ? Math.min(0.6, hdr * 0.4) : bh) / 2));
    if (hdr >= 0.85 && !LOOK) {
      const wo = { x: 0, y: 0, w: +Math.min(0.3, R0 * 0.2).toFixed(2), h: +Math.min(0.55, hdr * 0.42).toFixed(2), horse: true };
      for (let q = 0; q < 8; q++) { const a = (q / 8) * Math.PI * 2; P.B.addM(fillGeo(wo, 0.02, 0), latticeM(), M(base + 0.24 + bh + (hdr - 0.38 - bh - wo.h) / 2, Math.sin(a) * (R0 + 0.014), Math.cos(a) * (R0 + 0.014), a)); }
    }
  }
  if (LOOK) {
    const C0 = capParts(R0, hdm), sp = Math.min(1.0, Math.max(0.35, R0 * 0.4));
    P.B.addM(C0.shell, domeM, M(base + hdr));
    P.B.addM(C0.rib, EM.brass(), M(base + hdr));
    P.B.addM(capSpike(), EM.brass(), M(base + hdr + hdm - 0.04, 0, 0, 0, sp));
    return { R0, top: base + hdr + hdm };
  }
  const D0 = domeParts(R0, hdm, { ribs: R0 > 1.2 ? 8 : 6 });
  P.B.addM(D0.shell, domeM, M(base + hdr));
  P.B.addM(D0.rib, EM.brass(), M(base + hdr));
  P.B.addM(finialGeo(), EM.brass(), M(base + hdr + hdm - fin * 0.08, 0, 0, 0, fin / FINIAL_H));
  return { R0, top: base + hdr + hdm };
}

// P: a Place whose +z is the building's front (the door, at local x = o.doorX ?? 0). Options:
//   w, d (footprint along / across the front), h (its top: the parapet, or the finial's tip), wallH (a domed
//   body's height), wall (plaster material), domeM (dome material: no dome without one), trim / accent (frame
//   colours), seed, door (true), role ('house' | 'store'), sign (a word of the sign atlas), awning [a, b]
//   (OTR-VARIETY: balconyP / awningP, the chances of a balcony and of the awning; 0.55 and 0.6 as before)
//   (DEADENDS67: doorSide 'back': the one door in the back wall's middle, none in the front, and nothing by it — the lamp,
//    the sign board, the awning are the caller's. The window it replaces still takes its random draw, so every other
//    wall's flower boxes stay as they were. Unset: as before)
export function esmerBuilding(P, o) {
  const r = rng(((o.seed | 0) + 1) * 7919 + 17);
  const { w, d, h } = o, small = Math.min(w, d), wallM = o.wall, stone = EM.stone(), vc = EM.vc(), lat = windowM();
  const trim = o.trim || '#3a86b8', accent = o.accent || '#e8b84a', role = o.role || 'house';
  const domed = !!o.domeM && o.domed !== false && h > 4.5 && small >= 2.4;
  const parapet = h >= 2.6 && small >= 1.2 ? 0.46 : 0;
  const top = domed ? o.wallH : h - parapet;        // the cornice's top (the roof)
  const solid = small < 2.2 || top < 2.3;            // (too thin or low to hollow out: a solid body)
  const base = Math.min(0.38, top * 0.15), bury = o.bury ?? 0.6, ci = small < 2.2 ? 0.08 : 0.16, t = 0.28;
  const W = w - 2 * ci, D = d - 2 * ci, corn = 0.18, wallTop = top - corn + 0.04, ph = wallTop - base;
  const lean = solid ? 0 : Math.min(0.018, 0.08 / ph), inset = lean * ph;   // (the batter: walls lean in a little)
  const M = (lx, ly, lz, lry = 0, rx = 0, sx = 1, sy = 1, sz = 1) => { const [x, z] = P.pt(lx, lz); return new THREE.Matrix4().compose(_bv.set(x, P.y + ly, z), _bq.setFromEuler(_be.set(rx, P.ry + lry, 0, 'YXZ')), _bs.set(sx, sy, sz)); };
  const T = (m, x, y, z, ry = 0, sx = 1, sy = 1, sz = 1) => m.clone().multiply(new THREE.Matrix4().compose(_bv.set(x, y, z), _bq.setFromEuler(_be.set(0, ry, 0)), _bs.set(sx, sy, sz)));
  const add = (geo, mat, m) => P.B.addM(geo, mat, m);
  const tintC = (geo, col, key) => cached('etint' + key + col, () => tint(geo, col));
  // plinth: a stone base, down into a slope
  add(bbox(w, base + bury, d, 0.05, 1.8), stone, M(0, (base - bury) / 2, 0));
  const sides = [
    { n: 'front', len: W, ry: 0, x: 0, z: D / 2 - t, face: W },
    { n: 'back', len: W, ry: Math.PI, x: 0, z: -D / 2 + t, face: W },
    { n: 'left', len: D - 2 * t, ry: -Math.PI / 2, x: -W / 2 + t, z: 0, face: D },
    { n: 'right', len: D - 2 * t, ry: Math.PI / 2, x: W / 2 - t, z: 0, face: D },
  ];
  // openings (panel-local: x along, y up from the plinth)
  // (WORLD-FIX: nothing on a wall reaches into the tiled frieze under the cornice (its foot at friezeY) or across the
  // string course between the floors; a sign board takes the alfiz's place over a door; see tests/worldfit.mjs)
  // (DOORS-1: a low house (walls under 2.6 m, too low for a door under the frieze) has no frieze: its door and
  // windows reach up under the cornice; taller houses are as before)
  const low = ph < 2.6, friezeY = low ? ph - 0.22 : ph - 0.66, row2 = ph >= 4.9 ? { y: 3.1, h: 1.15 } : null, courseY = row2 ? row2.y - 0.37 : Infinity;
  const dw = role === 'store' ? Math.min(2.1, W - 1.2) : Math.min(1.2, W - 0.8);
  const dh0 = Math.min(role === 'store' ? 2.6 : 2.35, low ? ph - 0.46 : ph - 0.9, courseY - 0.22, o.sign ? friezeY - 0.85 : Infinity);
  const dh = o.door2612 && low && !solid && dh0 >= 1.7 && dh0 < 2.1 ? Math.min(2.1, ph - LOW_HEAD) : dh0;   // (DOORS-ISLES-2612: up to just under the cornice)
  const hasDoor = o.door !== false && dh0 >= 1.7 && dw >= 0.8, doorX = o.doorX ?? 0, backOnly = o.doorSide === 'back';
  const ww = small < 3.2 ? 0.6 : 0.74, row1 = { y: low ? 0.78 : 0.82, h: Math.min(1.25, friezeY - (low ? 0.92 : 0.96), courseY - 0.96) };
  const ops = { front: [], back: [], left: [], right: [] };
  if (hasDoor && !backOnly) ops.front.push({ x: doorX, y: 0, w: dw, h: dh, door: true });
  if (hasDoor && (o.backDoor || backOnly)) ops.back.push({ x: 0, y: 0, w: dw, h: dh, door: true, rSkip: 0 });   // (P83: a second door in the back's middle: Zeelich Spaceport's gate)
  const balconySide = !solid && row2 && r() < (o.balconyP ?? 0.55) ? ['left', 'right', 'back'][Math.floor(r() * 3)] : null;
  const balconyAt = backOnly && balconySide === 'back' ? null : balconySide;   // (DEADENDS67: no balcony over the back door: a window there; the draws as before)
  if (!solid) for (const sd of sides) {
    if (o.blind?.includes(sd.n)) continue;   // (WORLD-FIX: a wall set into the rise behind it has no windows)
    const n = Math.max(0, Math.floor((sd.len - 0.9) / 2.1));
    for (const row of [row1, row2]) {
      if (!row || row.h < (low ? 0.55 : 0.8) || row.y + row.h + 0.14 > (row === row1 ? Math.min(friezeY, courseY) : friezeY)) continue;
      for (let q = 0; q < n; q++) {
        const u = (q - (n - 1) / 2) * 2.1;
        if (Math.abs(u) + ww / 2 > sd.len / 2 - 0.42) continue;
        if (sd.n === 'front' && hasDoor && !backOnly && row === row1 && Math.abs(u - doorX) < dw / 2 + ww / 2 + 0.5) continue;
        if (sd.n === 'back' && hasDoor && (o.backDoor || backOnly) && row === row1 && Math.abs(u) < dw / 2 + ww / 2 + 0.5) { if (backOnly && !o.backDoor && !(sd.n === balconySide && Math.abs(u) < 1.3)) ops.back[0].rSkip++; continue; }
        if (sd.n === balconyAt && Math.abs(u) < 1.3) continue;   // (WORLD-FIX: the balcony's corbels hung into the window under it)
        ops[sd.n].push({ x: u, y: row.y, w: ww, h: row.h });
      }
    }
    if (sd.n === balconyAt && sd.len > 2.6) ops[sd.n].push({ x: 0, y: row2.y - 0.55, w: 0.95, h: 1.85, balcony: true });
  }
  const shape = (op) => ({ x: 0, y: 0, w: +op.w.toFixed(2), h: +op.h.toFixed(2), horse: true });
  // (WORLD-FIX: what stands round each opening, in wall coordinates seen from outside, when the caller registers the
  // building for tests/worldfit.mjs: o.fit = { region, name })
  const fitOps = [], fx = (side, kind, x0, x1, y0, y1) => { const e = { side, kind, x0, x1, y0, y1 }; fitOps.push(e); return e; };
  const walled = (n, op) => !op.door && !op.balcony && op.y < 2 && !!o.noWin?.some(([side, u]) => side === n && Math.abs(op.x - u) < 0.68 + op.w / 2 + 0.12);   // (DOORS-ISLES-2612: a shut door stands there)
  // the body
  if (solid) {
    const rr = Math.min(0.24, small * 0.12);
    add(bbox(W, wallTop - base + 0.02, D, rr, 2.2), wallM, M(0, base + (wallTop - base) / 2, 0));
    if (top >= 1.5) add(tintC(bbox(W + 0.05, 0.26, D + 0.05, rr, 1), accent, 'esolidband' + W.toFixed(2) + D.toFixed(2)), vc, M(0, wallTop - 0.42, 0));
    // (DOORS-ISLES-2612: a body too thin to hollow out had no door drawn at all, though a sign and a stair led to it: Mosquibee's two
    //  HONEY cells. A small stone doorway on its face, a leaf of boards in it)
    if (hasDoor && o.door2612 && !backOnly) {
      const op = { w: +Math.min(dw, W - 2 * rr - 0.55).toFixed(2), h: +Math.min(dh, 2.1).toFixed(2), arch: true }, m = M(doorX, base, D / 2);
      add(portalGeo(op, 0.17, 0.2), stone, m); add(leafGeo(op, { n: 4 }), EM.wood(), T(m, 0, 0, 0.02)); add(leafIron(op), EM.brass(), T(m, 0, 0, 0.02));
    }
    // blind arcades on the faces of a tall solid (a garden wall, a screen): frames and lattice on the face
    if (top >= 2.4) for (const sd of sides) {
      const n = Math.floor((sd.face - 0.6) / 1.6); if (n < 1) continue;
      const fz = sd.n === 'front' || sd.n === 'back' ? D / 2 : W / 2, op = { x: 0, y: 0, w: 0.7, h: +Math.min(1.6, top - 1.2).toFixed(2), horse: true };
      for (let q = 0; q < n; q++) {
        const u = (q - (n - 1) / 2) * 1.6, at = sd.n === 'front' ? [u, fz] : sd.n === 'back' ? [-u, -fz] : sd.n === 'left' ? [-fz, -u] : [fz, u];
        const m = M(at[0], base + 0.35, at[1], sd.ry);
        add(fillGeo(op, 0.02, 0), lat, T(m, 0, 0, 0.012));
        add(tintC(frameGeo(op, 0.1, 0.05), trim, 'eblind' + op.h), vc, m);
      }
    }
  } else for (const sd of sides) {
    const m = M(sd.x, base, sd.z, sd.ry, -lean);
    add(panelGeo(+sd.len.toFixed(3), ph, t, ops[sd.n].filter((op) => !walled(sd.n, op)).map((op) => ({ x: op.x, y: op.y, w: op.w, h: op.h, horse: true }))), wallM, m);
    // the tiled frieze under the cornice, a string course between the floors
    const fl = sd.face - 0.5;
    if (!low) add(bbox(fl, 0.32, 0.05, 0.01, 1), archTiles(), T(m, 0, ph - 0.5, t + 0.02));
    if (row2) add(bbox(fl, 0.1, 0.12, 0.02, 1.8), stone, T(m, 0, row2.y - 0.32, t + 0.04));
    if (row2) fx(sd.n, 'band', -fl / 2, fl / 2, row2.y - 0.37, row2.y - 0.27);
    for (const op of ops[sd.n]) {
      const S0 = shape(op), mo = T(m, op.x, op.y, 0);
      if (walled(sd.n, op)) { if (op.y < 1) r(); continue; }   // (its flower box's draw kept)
      if (op.door) {
        // the alfiz only where it has room: under the frieze and the string course, inside the corner piers, no sign
        const aw = op.w + 0.7, ah = op.h + 0.42, piers = small >= 1.2 ? (small >= 4 ? 0.28 : 0.22) * 1.25 : 0;
        op.alfiz = !o.sign && ah + 0.06 <= Math.min(friezeY, courseY) && Math.abs(op.x) + aw / 2 + 0.06 <= W / 2 - piers;
        fx(sd.n, 'door', op.x - op.w / 2 - (op.alfiz ? 0.41 : 0.2), op.x + op.w / 2 + (op.alfiz ? 0.41 : 0.2), op.y, op.y + (op.alfiz ? ah + 0.06 : op.h + 0.2));
      } else fx(sd.n, op.balcony ? 'balcony' : 'window', op.x - Math.max(op.w / 2 + 0.15, op.balcony ? 0.95 : 0), op.x + Math.max(op.w / 2 + 0.15, op.balcony ? 0.95 : 0), op.y - (op.balcony ? 0.5 : op.y < 1 ? 0.3 : 0.08), op.y + op.h + 0.14);
      if (op.door) {
        for (let k = 0; k < (op.rSkip || 0); k++) r();   // (DEADENDS67: the replaced window's flower-box draw)
        add(frameGeo(S0, 0.2, 0.1), archTiles(), T(mo, 0, 0, t - 0.02));
        add(fillGeo(S0, 0.03, 0.05), EM.wood(), T(mo, 0, 0, t * 0.3));
        add(cached('edring', () => new THREE.TorusGeometry(0.07, 0.016, 5, 12)), EM.brass(), T(mo, op.w * 0.28, 1.05, t * 0.3 + 0.07));
        // the alfiz: a painted rectangle round the arch
        const aw = op.w + 0.7, ah = op.h + 0.42;
        if (op.alfiz) for (const s of [-1, 1]) add(tintC(bbox(0.12, ah, 0.07, 0.02, 1), trim, 'ealfv' + ah.toFixed(2)), vc, T(mo, s * aw / 2, ah / 2, t + 0.04));
        if (op.alfiz) add(tintC(bbox(aw + 0.12, 0.12, 0.07, 0.02, 1), trim, 'ealfh' + aw.toFixed(2)), vc, T(mo, 0, ah, t + 0.04));
        continue;
      }
      add(fillGeo(S0, 0.03, 0), lat, T(mo, 0, 0, t * 0.42));
      add(tintC(frameGeo(S0, op.balcony ? 0.14 : 0.11, 0.08), trim, 'efr' + JSON.stringify(S0) + (op.balcony ? 'b' : '')), vc, T(mo, 0, 0, t - 0.02));
      if (op.balcony) {
        // a balcony: a stone slab on two corbels, brass balusters and rail
        add(bbox(1.9, 0.14, 0.66, 0.03, 1.8), stone, T(mo, 0, -0.07, t + 0.3));
        for (const s of [-0.6, 0.6]) add(cached('ecorbel', () => lathe([[0.02, 0], [0.12, 0.02], [0.1, 0.14], [0.16, 0.3], [0, 0.32]], 6)), stone, T(mo, s, -0.46, t + 0.18));
        for (let k = 0; k < 7; k++) add(cached('ebalust', () => lathe([[0.035, 0], [0.05, 0.08], [0.03, 0.3], [0.05, 0.6], [0.03, 0.72]], 6)), EM.brass(), T(mo, -0.84 + k * 0.28, 0, t + 0.56));
        add(cached('ebalrail', () => bbox(1.86, 0.05, 0.06, 0.01, 1)), EM.brass(), T(mo, 0, 0.74, t + 0.56));
        for (const s of [-1, 1]) add(cached('ebalrails', () => bbox(0.05, 0.05, 0.6, 0.01, 1)), EM.brass(), T(mo, s * 0.93, 0.74, t + 0.28));
        continue;
      }
      add(cached('esill' + op.w, () => bbox(op.w + 0.3, 0.08, 0.2, 0.02, 1)), stone, T(mo, 0, -0.04, t + 0.08));
      // a flower box under some ground-floor windows
      if (op.y < 1 && r() < 0.3) {
        add(tintC(bbox(op.w + 0.12, 0.2, 0.22, 0.03, 1), accent, 'efbox' + op.w), vc, T(mo, 0, -0.2, t + 0.17));
        for (let k = 0; k < 5; k++) add(cached('efl' + (k % 3), () => tint(new THREE.IcosahedronGeometry(0.075, 0), ['#ff6fa3', '#ffd84a', '#b28cff'][k % 3])), vc, T(mo, -op.w / 2 + 0.1 + (k / 4) * (op.w - 0.2), -0.04, t + 0.19 + (k % 2) * 0.05));
      }
    }
  }
  // corner piers with brass knobs (they cover the battered walls' corners)
  const rp = solid ? Math.min(0.2, small * 0.12) : small >= 4 ? 0.28 : 0.22, pierH = top + (parapet ? 0.3 : 0.16);
  if (small >= 1.2) for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    // (DOORS-ISLES-2612: a door moved near the corner (ISLES-1912) had its frame half under the pier: a pier as slim as the wall left there)
    const rq = o.door2612 && !solid && hasDoor && !backOnly && sz > 0 && sx * doorX > 0 ? Math.min(rp, Math.max(0.09, +((W / 2 - Math.abs(doorX) - dw / 2 - 0.21) / 1.4).toFixed(2))) : rp;
    add(pierGeo(rq, pierH), wallM, M(sx * (W / 2 - rq * 0.25), 0, sz * (D / 2 - rq * 0.25)));
    if (parapet) add(knobGeo(), EM.brass(), M(sx * (W / 2 - rp * 0.25), pierH, sz * (D / 2 - rp * 0.25), 0, 0, rp * 2.4, Math.min(0.75, (h + 0.12 - pierH) / 0.62), rp * 2.4));
  }
  // the cornice (a stone moulding in two steps), the roof, the scalloped parapet
  const Wt = W - 2 * inset, Dt = D - 2 * inset;
  add(bbox(Wt + 0.34, corn, Dt + 0.34, 0.05, 1.8), stone, M(0, top - corn / 2, 0));
  add(bbox(Wt + 0.16, 0.1, Dt + 0.16, 0.03, 1.8), stone, M(0, top - corn - 0.04, 0));
  if (parapet && LOOK) {
    // (ZEELICH-2: no scalloped merlons in LBA2's look: a plain coping round the roof and, where no cap stands on it, a
    // low hipped roof in the cap's colour over the cornice, its eaves out past the walls as the original's roofs)
    for (const [len, ax, lry] of [[Wt + 0.24, Dt / 2 + 0.06, 0], [Wt + 0.24, Dt / 2 + 0.06, Math.PI], [Dt, Wt / 2 + 0.06, Math.PI / 2], [Dt, Wt / 2 + 0.06, -Math.PI / 2]]) {
      const c = Math.cos(lry), s = Math.sin(lry);
      add(bbox(len, 0.22, 0.24, 0.03, 1.8), stone, M(s * ax, top + 0.11, c * ax, lry));
    }
    if (!domed && o.domeM && !solid) {
      const rh = Math.min(1.4, Math.max(0.5, Math.min(Wt, Dt) * 0.22)), hx = Wt / 2 + 0.2, hz = Dt / 2 + 0.2;
      add(cached('ehiproof', () => { const g = lathe([[1, 0], [1, 0.06], [0, 1]], 4, 1, Math.PI / 4).toNonIndexed(); g.computeVertexNormals(); return g; }), o.domeM, M(0, top + 0.02, 0, 0, 0, hx / Math.SQRT1_2, rh, hz / Math.SQRT1_2));
      add(capSpike(), EM.brass(), M(0, top + rh - 0.04, 0, 0, 0, 0.45, 0.45, 0.45));
    }
  } else if (parapet) {
    const mg = merlonGeo(), sy = parapet / 0.5;
    for (const [len, ax, lry] of [[Wt, Dt / 2 + 0.06, 0], [Wt, Dt / 2 + 0.06, Math.PI], [Dt, Wt / 2 + 0.06, Math.PI / 2], [Dt, Wt / 2 + 0.06, -Math.PI / 2]]) {
      const n = Math.floor((len - 0.5) / 0.62), c = Math.cos(lry), s = Math.sin(lry);
      for (let i = 0; i < n; i++) { const u = -((n - 1) * 0.62) / 2 + i * 0.62; add(mg, wallM, M(c * u + s * ax, top, -s * u + c * ax, lry, 0, 1, sy, 1)); }
    }
  }
  if (domed) domeStack(P, { base: top, h, R: Math.min(Wt, Dt) * 0.36, wallM, domeM: o.domeM });
  // by the door: a wall lantern, an awning or a sign board; a store's hoist beam over its wide door
  if (hasDoor && !solid && !backOnly) {
    const m = M(0, base, D / 2), lx = doorX + (dw / 2 + 0.62) * (doorX > 0.3 ? -1 : 1), ly = Math.min(dh + 0.25, ph - 0.8);
    const pierIn = small >= 1.2 ? rp * 1.25 : 0;
    if (dh + 0.9 < ph && ly + 0.05 <= friezeY && Math.abs(lx) + 0.13 <= W / 2 - pierIn) {   // (WORLD-FIX: not into the corner pier or the frieze)
      fx('front', 'lamp', lx - 0.13, lx + 0.13, ly - 0.66, ly + 0.05);
      add(cached('ewlamp', () => compose([[bbox(0.07, 0.07, 0.34, 0.02, 1), 0, 0, 0.17], [cyl(0.015, 0.015, 0.2, 5), 0, -0.1, 0.32], [lathe([[0, 0], [0.12, 0], [0.08, 0.09], [0.02, 0.16], [0, 0.18]], 8), 0, -0.24, 0.32]])), EM.brass(), T(m, lx, ly, 0));
      add(cached('ewlampg', () => lathe([[0, 0], [0.09, 0.03], [0.11, 0.13], [0.08, 0.24], [0.02, 0.27], [0, 0.27]], 8)), EM.glow(), T(m, lx, ly - 0.52, 0.32));
    }
    if (o.sign && dh + 0.83 <= friezeY) {
      fx('front', 'sign', doorX - 0.75, doorX + 0.75, dh + 0.41, dh + 0.83);
      add(cached('esignboard', () => bbox(1.5, 0.42, 0.06, 0.02, 1)), EM.wood(), T(m, doorX, dh + 0.62, 0.05));
      add(wordPlane(o.sign, 1.36, 0.32), signMat(), T(m, doorX, dh + 0.62, 0.085));
    } else if (role === 'store' && dh + 1.1 < ph) {
      add(bbox(0.16, 0.16, 1.1, 0.02, 1), EM.wood(), T(m, doorX, dh + 0.75, 0.5));
      add(cached('epulley', () => new THREE.TorusGeometry(0.12, 0.03, 5, 12)), EM.brass(), T(m, doorX, dh + 0.58, 0.98, Math.PI / 2));
      add(cached('ehoistrope', () => cyl(0.012, 0.012, 1.0, 4)), EM.wood(), T(m, doorX, dh + 0.05, 1.06));
    } else if (o.awning && dh + 0.7 < ph && r() < (o.awningP ?? 0.6)) {
      const aw = dw + 0.9;
      add(awningGeo(aw), EM.canvas(o.awning[0], o.awning[1]), T(m, doorX, dh + 0.62, 0.02));
      // (AWNING-317: the two struts ran from inside the wall up and out through the canvas, 34 cm over it at their ends;
      //  now each runs from the wall 17 cm under the canvas's top down to its underside 6 cm short of the valance, under
      //  the cloth all the way. Same draw, same rng)
      if (AWNING317) site('esmer', 'building awning', [P.x, P.y + dh, P.z], P.B?.parent);
      if (AWNING317) for (const s of [-1, 1]) add(cached('eawstrut317', () => rodGeo([0, 0.2, -0.335], [0, -0.065, 0.42], 0.015, 4)), EM.brass(), T(m, doorX + s * aw / 2 * 0.9, dh + 0.25, 0.36));
      else for (const s of [-1, 1]) add(cached('eawstrut', () => cyl(0.015, 0.015, 1.0, 4).rotateX(0.95)), EM.brass(), T(m, doorX + s * aw / 2 * 0.9, dh + 0.25, 0.36));
    }
  }
  if (o.fit) {
    // the plinth from bury below the building's foot to its top (base); the walls' panels and the door from there up
    const [cx, cz] = P.pt(0, 0), piers = small >= 1.2 ? rp * 1.25 : 0, { ox = 0, oz = 0, ...reg } = o.fit;   // (ox, oz: the caller's group's place)
    fitAdd({ ...reg, x: cx + ox, z: cz + oz, ry: P.ry, oy: P.y + base, w, d, base: -base - bury, plinth: 0, floor: 0, steps: base + 0.1,
      sides: { front: W / 2 - piers, back: W / 2 - piers, left: D / 2 - piers, right: D / 2 - piers },
      top: solid ? null : { front: friezeY, back: friezeY, left: friezeY, right: friezeY },
      openings: solid ? [] : fitOps.filter((e) => e.kind !== 'band' || fitOps.some((q) => q.side === e.side && q.kind !== 'band')), solid, door: hasDoor && !solid, banked: o.blind || [] });
  }
  if (backOnly) { const op = ops.back.find((q) => q.door); return { top, domed, solid, base, balcony: balconyAt, door: hasDoor && !solid && op ? { x: 0, z: -D / 2, side: 'back', w: dw, h: dh, alfiz: !!op.alfiz, head: Math.min(friezeY, courseY), lean } : null }; }
  return { top, domed, solid, door: hasDoor ? { x: doorX, z: D / 2 } : null, ...(o.door2612 ? { d2612: d / 2, w2612: dw + 0.5, base2612: base } : {}) };
}
