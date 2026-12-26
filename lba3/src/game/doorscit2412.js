// DOORS-2412: the Citadel's doors and passages, the second round of DOORS-2312.
//
// The good doors of the town have one family: a case of dressed stone round the opening, a leaf of planks with iron straps
// and a ring, a step before it. The pieces here are that family for the doorways that had a flat dark sheet or a bare
// board; and a cloth opening for the wizard's tent, and lamplight on the stone of a passage that led into the blue.
//   doorCase(k, …)   the stone round an opening            plankDoor(k, …)   the leaf, its straps and its ring
//   clothDoor(g, …)  the tent's opening, lit within        lampStone(k, …)   faces of a passage in lamplight
// Each piece stands at the kit's own frame: the foot's middle at the origin, facing +z. No light, no collider.
// ?doorscit=old: the Citadel's doors as before (and with ?doors=old, all of DOORS-2312 as before).
import * as THREE from 'three';
import { Kit, M, MAT, TEX, rbox, cyl, torus } from './props.js';
import { WAYSIN2312, putWayIn } from './waysin2312.js';

export const DOORSCIT2412 = WAYSIN2312 && (typeof location === 'undefined' ? !globalThis.__doorsCitOld : !/[?&]doorscit=old\b/.test(location.search));

// the cut stone of a doorway: paler and smoother than the wall it stands in, so the way in is told from afar
export const cutStone = () => M('cutstone2412', () => { const m = new THREE.MeshStandardMaterial({ map: TEX.plaster('#c9bda4'), roughness: 0.95 }); m.userData.tile = 1.3; return m; });

const extrude = (s, depth, bevel = 0) => new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: 8 });
const poly = (P) => { const s = new THREE.Shape(); P.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };

// the stone round an opening w × h, d deep: jambs of blocks, long and short in turn; over it an arch of wedges with a taller
// one in the middle, or a lintel
export function doorCase(k, mat, { w, h, d = 0.18, ring = 0.2, arch = true, lintel = 0.24 }) {
  const top = arch ? h - w / 2 : h, n = Math.max(3, Math.round(top / 0.38)), bh = top / n;
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const bw = ring + (i % 2 ? 0 : 0.09);
    k.add(rbox(bw, bh - 0.012, d + (i % 2 ? 0 : 0.015), 0.018), mat, s * (w / 2 + bw / 2), bh * (i + 0.5), d / 2);
  }
  if (!arch) { k.add(rbox(w + 2 * ring + 0.24, lintel, d + 0.03, 0.02), mat, 0, h + lintel / 2, d / 2); return; }
  const r = w / 2, N = 9, gap = 0.008 / r;
  for (let i = 0; i < N; i++) {
    const a0 = Math.PI * i / N + gap, a1 = Math.PI * (i + 1) / N - gap, key = i === (N - 1) / 2, R = r + ring + (key ? 0.07 : 0), P = [];
    for (let j = 0; j <= 3; j++) { const a = a0 + (a1 - a0) * j / 3; P.push([Math.cos(a) * r, Math.sin(a) * r]); }
    for (let j = 3; j >= 0; j--) { const a = a0 + (a1 - a0) * j / 3; P.push([Math.cos(a) * R, Math.sin(a) * R]); }
    k.add(extrude(poly(P), d - 0.03 + (key ? 0.03 : 0), 0.012), mat, 0, top, 0.014);
  }
}

// the leaf: a dark back board, five planks on it with their joints open, two iron straps with studs, a ring on its plate
export function plankDoor(k, { w, h, arch = true, wood = MAT.wood('red'), side = 1 }) {
  const top = arch ? h - w / 2 : h, r = w / 2, y = (x) => (arch ? top + Math.sqrt(Math.max(0, r * r - x * x)) : h), iron = MAT.iron();
  const leaf = (x0, x1) => { const P = [[x0, 0.03], [x1, 0.03]]; for (let j = 0; j <= 5; j++) { const x = x1 + (x0 - x1) * j / 5; P.push([x, y(Math.max(-r, Math.min(r, x)))]); } return poly(P); };
  k.add(extrude(leaf(-r, r), 0.02), MAT.wood('dark'), 0, 0, 0.004);
  for (let i = 0; i < 5; i++) { const b = w / 5; k.add(extrude(leaf(-r + i * b + 0.012, -r + (i + 1) * b - 0.012), 0.03, 0.008), wood, 0, 0, 0.03 + (i % 2) * 0.004); }
  for (const sy of [h * 0.24, top * 0.92]) {
    k.add(rbox(w * 0.82, 0.085, 0.02, 0.008), iron, -side * w * 0.07, sy, 0.082);
    k.add(cyl(0.07, 0.07, 0.02, 10), iron, side * w * 0.34, sy, 0.082, 0, { rx: Math.PI / 2 });
    for (let i = 0; i < 4; i++) k.add(cyl(0.017, 0.022, 0.014, 6), iron, -side * w * (0.42 - i * 0.2), sy, 0.097, 0, { rx: Math.PI / 2 });
  }
  k.add(rbox(0.09, 0.2, 0.016, 0.006), iron, side * w * 0.33, 1.0, 0.08);
  k.add(torus(0.062, 0.013, 5, 14), MAT.brass(), side * w * 0.33, 0.96, 0.105);
}
export const doorStep = (k, mat, w, d = 0.42, h = 0.12) => k.add(rbox(w, h, d, 0.03), mat, 0, h / 2, d / 2);

// ---- the tent: an opening cut in the canvas, a band of gold cloth sewn round it, two hangings drawn aside to their ties;
// what is seen in it is the way in, its cloth and its boards in the lamplight of the room (waysin2312.js)
const TENT = [[-0.55, 0], [0.55, 0], [0.55, 1.16], [0.44, 1.38], [0.24, 1.58], [0, 1.72], [-0.24, 1.58], [-0.44, 1.38], [-0.55, 1.16]];
const headAt = (x) => { x = Math.min(0.55, Math.abs(x)); const P = [[0, 1.72], [0.24, 1.58], [0.44, 1.38], [0.55, 1.16]]; for (let i = 0; i < 3; i++) if (x <= P[i + 1][0]) return P[i][1] + (P[i + 1][1] - P[i][1]) * (x - P[i][0]) / (P[i + 1][0] - P[i][0]); return 1.16; };
function hanging(s) {   // (s: −1 the left one, +1 the right one)
  const nu = 18, nv = 14, P = [], I = [], vt = 0.56, L = (a, b, t) => a + (b - a) * t, S = (t) => t * t * (3 - 2 * t);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv; let x, y, amp;   // u: from the opening's middle to its side; v: from the head down
    const t0 = L(0.03, 0.62, u), y0 = headAt(t0) + 0.02;
    if (v <= vt) { const q = v / vt, tie = L(0.52, 0.66, u); x = L(t0, tie, S(q ** 0.7)); y = L(y0, 0.8, q) - 0.1 * Math.sin(q * Math.PI) * (1 - u); amp = L(0.03, 0.016, q); }
    else { const q = (v - vt) / (1 - vt); x = L(L(0.52, 0.66, u), L(0.47, 0.76, u), S(q)); y = L(0.8, 0.05, q); amp = L(0.016, 0.034, q); }
    P.push(s * x, y, 0.05 + amp * (1 + Math.sin(u * Math.PI * 9 + 0.6)));
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; if (s > 0) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); return g;
}
export function clothDoor(parent, x, y, z, ry) {
  const g = new THREE.Group(); g.name = 'tentdoor2412'; g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  putWayIn(g, { w: 1.1, h: 1.72, head: TENT, wall: '#a8503a', floor: '#b07f4e', cloth: true, lamp: '#ffc47a', depth: 2.4 }, 0, 0, 0.012);
  const k = new Kit(g), gold = M('tentgold2412', () => new THREE.MeshStandardMaterial({ color: '#dcae52', roughness: 0.85, side: THREE.DoubleSide }));
  // the band: the opening's own outline, 8 cm wide, open at the foot
  const out = TENT.slice(1).concat([TENT[0]]), grow = ([px, py]) => { const l = Math.hypot(px, Math.max(0, py - 0.9)) || 1; return py < 1.0 ? [px + Math.sign(px) * 0.09, py] : [px + px / l * 0.09, py + Math.max(0, py - 0.9) / l * 0.09]; };
  k.add(extrude(poly([...out, ...out.map(grow).reverse()]), 0.15, 0.01), gold, 0, 0, -0.1);   // (back to the round of the wall)
  for (const s of [-1, 1]) {
    k.add(hanging(s), gold);
    k.add(torus(0.075, 0.022, 6, 14), MAT.flat('#7a2420', 0.85), s * 0.59, 0.8, 0.075, 0, { rx: Math.PI / 2, sx: 1.12, sz: 0.62 });
  }
  k.flush(); return g;
}

// ---- stone in lamplight: flat faces with a stone's own picture, unlit, brighter toward the lamp. Each face: four corners
// [x, y, z], and for each corner how strongly the lamp lies on it (0..1.2)
const LAMP = new THREE.Color('#ffd49a');
export function lampStone(k, key, map, faces, tile = 1.6) {
  const P = [], U = [], C = [], N = [], a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3();
  for (const [q, lit] of faces) {
    a.set(q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]); b.set(q[3][0] - q[0][0], q[3][1] - q[0][1], q[3][2] - q[0][2]); n.crossVectors(a, b).normalize();
    const uv = (p) => (Math.abs(n.y) > 0.7 ? [p[0], p[2]] : Math.abs(n.x) > 0.7 ? [p[2], p[1]] : [p[0], p[1]]);
    for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...q[i]); N.push(n.x, n.y, n.z); U.push(...uv(q[i]).map((v) => v / tile)); const l = lit[i]; C.push(LAMP.r * l, LAMP.g * l, LAMP.b * l); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.userData.keepUV = true;
  k.add(g, M('lampstone2412' + key, () => { const m = new THREE.MeshBasicMaterial({ map, vertexColors: true }); m.userData.noShadow = true; return m; }));
}
