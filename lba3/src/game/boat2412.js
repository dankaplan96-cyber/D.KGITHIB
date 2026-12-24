// BOAT-2412 (docs/lba-maturity/FEEDBACK-REGISTRY.md row 542; ?boat2412=old). The owner, 24.12, on the fishing boat in Desert
// Island's ferry harbour (v251): "the boat lacks a texture and isn't finished". The kit's harbourBoat had flat colours only,
// its two sides stood 10 cm apart at the bow (the water showed through) and its bulwark had no inner face. Now:
//   planks      one light plank texture over every painted part, each along its own run: the hull and the deck lengthways,
//               the cabin upright, the roof down its slopes (its colours stay vehicles2212.js's; the cabin a lighter cream)
//   the bow     closed by a stem post from under the water to over the rail, a rubbing strake along each side
//   the cabin   frames round its windows, the door's own frame and handle; a hatch on the foredeck; the mast's stays
// One draw for all of it. desertd5.js's put() asks here for the boat alone. Colliders as they are.
import * as THREE from 'three';
import { ctex } from './kit.js';

export const BOAT2412 = typeof location === 'undefined' || !/[?&]boat2412=old\b/.test(location.search);
const PLANK = 0.24, ROWS = 8, LONG = 4;   // m a plank, planks and metres a repeat
const CALM = [0.31, 0.44];                // (a spot of the texture with no seam: glass, tyres, rope)

const planks = () => ctex('boat2412', 512, 512, (x, S) => {
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, h = S / ROWS;
  for (let i = 0; i < ROWS; i++) {
    const cut = (0.12 + ((i * 0.37) % 0.8)) * S, y = i * h;
    for (const [a, b] of [[0, cut], [cut, S]]) {
      const l = 232 + Math.round(r() * 22); x.fillStyle = `rgb(${l},${l - 4},${l - 10})`; x.fillRect(a, y, b - a, h);
    }
    for (let k = 0; k < 9; k++) {   // the grain
      x.strokeStyle = `rgba(90,60,30,${(0.05 + r() * 0.09).toFixed(3)})`; x.lineWidth = 1 + r() * 2; const gy = y + 7 + r() * (h - 14), a = r() * S * 0.7;
      x.beginPath(); x.moveTo(a, gy); x.quadraticCurveTo(a + S * 0.15, gy + (r() - 0.5) * 7, a + S * (0.2 + r() * 0.3), gy); x.stroke();
    }
    x.fillStyle = 'rgba(255,255,255,0.5)'; x.fillRect(0, y + 3, S, 3);
    x.fillStyle = 'rgba(50,30,16,0.62)'; x.fillRect(0, y, S, 3); x.fillRect(cut - 1.5, y, 3, h);
    x.fillStyle = 'rgba(50,30,16,0.5)'; for (const dx of [-11, 10]) for (const dy of [0.28, 0.74]) { x.beginPath(); x.arc(cut + dx, y + h * dy, 2.6, 0, 7); x.fill(); }
  }
});
let mat = null;
export const boatMaterial = () => (mat ||= Object.assign(new THREE.MeshStandardMaterial({ map: planks(), vertexColors: true, roughness: 0.82, side: THREE.DoubleSide }), { name: 'boat2412' }));

// a slot of the kit's boat (painted by vehicles2212.js) with its planks' uv, or null: not the boat, or the lamp's glass
const made = new Map();
export function boatDress(name, kind, g) {
  if (!BOAT2412 || name !== 'harbourBoat' || !g || kind === 'glass') return null;
  if (made.has(g)) return made.get(g);
  const t = g.toNonIndexed(), P = t.attributes.position, C = t.attributes.color, uv = new Float32Array(P.count * 2);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), m = new THREE.Vector3(), col = new THREE.Color(), hsl = {};
  const cream = new THREE.Color('#d9c8a0');
  for (let i = 0; i < P.count; i += 3) {
    a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); c.fromBufferAttribute(P, i + 2);
    m.copy(a).add(b).add(c).divideScalar(3); n.copy(b).sub(a).cross(c.sub(a)).normalize();
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z), cabin = kind === 'stone' && Math.abs(m.x) < 1.76 && m.z > -2.46 && m.z < 1.47 && m.y > 1.39 && m.y < 3.49;
    col.fromBufferAttribute(C, i).getHSL(hsl, THREE.SRGBColorSpace);
    const glass = cabin && hsl.h > 0.42 && hsl.h < 0.62, wall = cabin && !glass && hsl.l > 0.42 && hsl.h > 0.07;
    const calm = glass || kind === 'cloth' || kind === 'metal' && (m.y > 1.7 || Math.abs(m.x) > 3.1 && m.y > 0.5 && m.y < 1.2 && hsl.s < 0.12);
    for (let k = i; k < i + 3; k++) {
      const x = P.getX(k), y = P.getY(k), z = P.getZ(k); let u, v;
      if (calm) [u, v] = CALM;
      else if (kind === 'stone' && y > 3.49 && ay > 0.3) [u, v] = ax > az ? [z, x] : [x, z];   // the roof
      else if (ay > 0.75) [u, v] = [z, x];                 // the deck
      else if (cabin) [u, v] = [y, ax > az ? z : x];       // the cabin's walls, upright
      else [u, v] = [ax > az * 0.5 ? z : x, y];            // the hull, the rail
      uv[k * 2] = calm ? u : u / LONG; uv[k * 2 + 1] = calm ? v : v / (PLANK * ROWS);
      if (wall) { const l = Math.min(1.15, hsl.l / 0.56); C.setXYZ(k, cream.r * l, cream.g * l, cream.b * l); }
    }
  }
  t.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); made.set(g, t);
  return t;
}

// what the kit's boat lacks, in its own frame, one geometry
let extra = null;
export function boatParts() {
  if (extra) return extra;
  const P = [], N = [], U = [], C = [], c = new THREE.Color(), v = new THREE.Vector3();
  // a box w × h × d at (x, y, z), turned by the euler e; its planks along its longest side
  const box = (x, y, z, w, h, d, color, e = null) => {
    const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(), M = new THREE.Matrix4().makeRotationFromEuler(e || new THREE.Euler()).setPosition(x, y, z), long = Math.max(w, h, d); c.set(color);
    const p0 = g.attributes.position, L = [[w, 0], [h, 1], [d, 2]].sort((q, r) => r[0] - q[0])[0][1];
    g.applyMatrix4(M); const p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(c.r, c.g, c.b); v.fromBufferAttribute(p0, i); U.push(CALM[0] + (long > 1 ? v.getComponent(L) / 40 : 0), CALM[1]); }
  };
  const DARK = '#5a3420', TRIM = '#6b3f28', KEEL = '#4a3426';
  box(0, 0.98, 5.0, 0.22, 2.76, 0.26, DARK);                       // the stem: the two sides meet in it
  box(0, 2.4, 5.0, 0.28, 0.1, 0.32, TRIM);
  for (const s of [-1, 1]) for (const z of [-2, -0.9, 0.2]) frame(s * 1.715, z + 0.4, 0.8, 0.65, true);
  for (const z of [1.415, -2.415]) for (const x of [-0.95, 0, 0.95]) frame(x, z, 0.7, 0.65, false);
  function frame(q, r, w, h, side) {   // round a window: at x = q along z about r, or at z = r along x about q
    const y = 2.55 + h / 2, T = 0.07, D = 0.07;
    for (const [du, dv, l, t] of [[0, h / 2 + T / 2, w + 2 * T, T], [0, -h / 2 - T / 2, w + 2 * T + 0.06, T], [w / 2 + T / 2, 0, T, h], [-w / 2 - T / 2, 0, T, h], [0, 0, 0.035, h]]) side ? box(q, y + dv, r + du, D, t, l, TRIM) : box(q + du, y + dv, r, l, t, D, TRIM);
  }
  for (const [y, z, h, d] of [[2.34, 0.5, 1.88, 0.08], [2.34, 1.2, 1.88, 0.08], [3.29, 0.85, 0.08, 0.78]]) box(1.73, y, z, 0.07, h, d, TRIM);   // the door's frame
  box(1.76, 2.2, 1.04, 0.07, 0.14, 0.05, '#c9a24e');               // its handle
  box(0, 3.5, -0.5 + 0.05, 3.62, 0.08, 4.02, TRIM);                // under the eaves
  // (a hatch on the after deck, its two boards and bar)
  box(0, 1.47, -3.55, 1.3, 0.16, 1.1, '#8a5a3a'); box(-0.32, 1.565, -3.55, 0.6, 0.05, 0.98, '#a9774c'); box(0.32, 1.565, -3.55, 0.6, 0.05, 0.98, '#a9774c'); box(0, 1.61, -3.55, 1.34, 0.05, 0.09, KEEL);
  // the mast's stays: to the stem and to each rail
  const M0 = [0, 6.2, 2.3];
  for (const to of [[0, 2.44, 4.98], [2.72, 2.17, 1.7], [-2.72, 2.17, 1.7]]) {
    const d = new THREE.Vector3(to[0] - M0[0], to[1] - M0[1], to[2] - M0[2]), l = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    box((to[0] + M0[0]) / 2, (to[1] + M0[1]) / 2, (to[2] + M0[2]) / 2, 0.035, l, 0.035, '#8b7a59', new THREE.Euler().setFromQuaternion(q));
  }
  extra = new THREE.BufferGeometry();
  for (const [k, A, s] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 3]]) extra.setAttribute(k, new THREE.Float32BufferAttribute(A, s));
  return extra;
}
