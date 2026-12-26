// SOFTBODY-2512 (registry row 555; Dan, 25.12: the lines of the face and the body are too sharp; 26.12, of Carlo's face close up:
// "without rectangles like these"). `?soft2512=old`: as before (`old-nose`, `old-brows`, `old-peak`: one of them). A step on a model
// as the game's other steps leave it, called at the end of people2412.js, after the hair; it moves corners the model has: no
// triangle, bone, weight, material or colour more. Twinsen and Zoé never come here (people2412.js PAIR); Arthur's face is his own.
//
//   - THE LONG NOSE (Gilbert, Carlo, Amos, Dallan, the Mayor …) was a tube, cut off flat above and below. Now it grows out of the
//     face between the eyes, widens downwards and ends in a round, drooping tip.
//   - THE BROWS were strips with two square ends. Now each is a leaf: thin at the nose, full over the eye, a point at the temple.
//   - THE FLAT CAP'S PEAK (npckit179.js) was a box. Now it is a curved peak, round in front and lower at the sides.
import * as THREE from 'three';
const S = typeof location === 'undefined' ? '' : location.search || '', Q = (/[?&]soft2512=([^&#]*)/.exec(S) || [])[1] || '', is = (p) => !new RegExp(`(^|,)old(-${p})?(,|$)`).test(Q);
export const SOFT2512 = { nose: is('nose'), brows: is('brows'), peak: is('peak'), stats: {} };
if (typeof window !== 'undefined') window.__soft2512 = SOFT2512;

// H: people2412.js's own tools ({ put, pieces, solid, far, ink, span, round, norm, at })
export function soft2512(M, H) {
  if (M.name === 'arthur') return;
  const { P } = M, hb = P.bones.indexOf('head'), T = []; for (let v = 0, n = P.pos.length / 3; v < n; v += 3) if (P.si[v * 4] === hb) T.push(v);
  const st = {};
  if (SOFT2512.nose && M.L.nose === 'long') st.nose = nose(M, H, T);
  if (SOFT2512.brows) st.brows = brows(M, H, T);
  SOFT2512.stats[M.name] = st;
}

const own = (P, H, T) => { const by = new Map(); for (const t of T) { const c = H.ink(P, t); (by.get(c) || by.set(c, []).get(c)).push(t); } return by; };   // (the triangles by their colour)
const joints = (P, H, T) => { const seen = new Map(), A = []; const I = T.map((t) => [t, t + 1, t + 2].map((v) => { const p = H.at(P, v), k = p.map((x) => Math.round(x * 1e5)).join(); if (!seen.has(k)) { seen.set(k, A.length); A.push(p); } return seen.get(k); })); return { A, I }; };

// ---- the long nose: cast_poly.py's tube of eight sides, its two rings and the middle of its two ends
function nose(M, H, T) {
  const { P } = M, big = [...own(P, H, T).values()].flat(), deep = (l) => { const [a, b] = H.span(P, l, 2); return b - a; };
  for (const l of own(P, H, T).values()) for (const n of H.pieces(P, l)) {
    if (n.length !== 32) continue; const [x0, x1] = H.span(P, n, 0), [y0, y1] = H.span(P, n, 1); if (Math.abs(x0 + x1) > 0.004 || x1 - x0 > 0.1 || y1 - y0 > 0.14) continue;
    const { A, I } = joints(P, H, n); if (A.length !== 18) continue;
    const uses = A.map((_, j) => I.filter((f) => f.includes(j)).length), hubs = A.map((_, j) => j).filter((j) => uses[j] === 8); if (hubs.length !== 2) continue;
    const [top, tip] = hubs.sort((a, b) => A[b][1] - A[a][1]), of = (h) => new Set(I.filter((f) => f.includes(h)).flat().filter((j) => j !== h)), up = of(top), low = of(tip);
    // the face under it: its skin without the nose
    const mine = new Set(n), head = H.pieces(P, big.filter((t) => !mine.has(t))).sort((a, b) => deep(b) - deep(a))[0], F = H.solid(P, head), zc = (H.span(P, head, 2)[0] + H.span(P, head, 2)[1]) / 2, face = (y) => { const r = H.far(F, 0, y, zc, 0, 0, 1); return r > 0 ? zc + r : A[top][2]; };
    const R = Math.max(...[...up].map((j) => Math.abs(A[j][0] - A[top][0]))), c0 = A[top], c1 = A[tip];
    const bridge = c0[1] + 0.85 * R, a = [0, c0[1] - 0.25 * R, 0], b = [0, c1[1] + 0.35 * R, c1[2] - 0.5 * R]; a[2] = face(a[1]) + 0.12 * R;
    const ax = H.norm([0, b[1] - a[1], b[2] - a[2]]), fw = [0, -ax[2], ax[1]].map((x) => (ax[1] < 0 ? -x : x)), G = new Map();
    const ring = (set, c, m, wide, out) => { const r = Math.max(...[...set].map((j) => Math.abs(A[j][0]))); for (const j of set) { const s = A[j][0] / r, k = Math.sqrt(Math.max(0, 1 - s * s)) * Math.sign(A[j][2] - m[2] || 1); G.set(j, [c[0] + s * wide, c[1] + fw[1] * k * out, c[2] + fw[2] * k * out]); } };
    ring(up, a, c0, 0.58 * R, 0.55 * R); ring(low, b, c1, 0.92 * R, 0.8 * R);
    G.set(top, [0, bridge, face(bridge) - 0.001]); G.set(tip, [0, c1[1] - 0.28 * R, b[2] + 0.32 * R]);
    n.forEach((t, i) => I[i].forEach((j, k) => H.put(M, t + k, G.get(j)))); H.round(M, n);
    return 1;
  }
  return 0;
}

// ---- the brows: cast_poly.py brow_strips, two squares on three stations (inner, middle, outer), a brow over each eye
function brows(M, H, T) {
  const { P } = M, eye = P.eyes?.[0]?.pivot; if (!eye) return 0; let done = 0;
  for (const l of own(P, H, T).values()) for (const b of H.pieces(P, l)) {
    if (b.length !== 4) continue; const [x0, x1] = H.span(P, b, 0), [y0, y1] = H.span(P, b, 1), w = x1 - x0, side = Math.sign(x0 + x1);
    if (x0 * x1 < 0 || y0 + y1 < 2 * eye[1] || y1 - eye[1] > 0.16 || y1 - y0 > w || Math.abs(Math.abs(x0 + x1) / 2 - Math.abs(eye[0])) > 0.6 * w) continue;
    const { A, I } = joints(P, H, b); if (A.length !== 6) continue;
    const s = A.map((_, j) => j).sort((p, q) => side * (A[p][0] - A[q][0])), st = [s.slice(0, 2), s.slice(2, 4), s.slice(4)].map((c) => c.sort((p, q) => A[p][1] - A[q][1]));   // (each: its lower corner, its upper)
    if (st.some(([p, q]) => Math.abs(A[p][0] - A[q][0]) > 0.1 * w)) continue;
    const G = new Map(), mix = (p, q, t) => p.map((x, i) => x + (q[i] - x) * t), [[i0, i1], [m0, m1], [o0, o1]] = st.map((c) => c.map((j) => j)), a = (j) => A[j];
    G.set(i0, mix(a(i0), a(i1), 0.22)); G.set(i1, mix(a(i0), a(i1), 0.7));
    const tip = mix(a(o0), a(o1), 0.35), f = (a(m0)[0] - a(i0)[0]) / (tip[0] - a(i0)[0]); G.set(m0, [a(m0)[0], a(m0)[1] + 0.5 * (mix(a(i0), tip, f)[1] - a(m0)[1]), a(m0)[2] + 0.002]); G.set(m1, mix(a(m0), a(m1), 0.92));   // (its lower edge no sharp bend)
    G.set(o0, tip); G.set(o1, mix(mix(a(m0), a(m1), 0.86), mix(a(o0), a(o1), 0.62), 0.6));
    b.forEach((t, i) => I[i].forEach((j, k) => H.put(M, t + k, G.get(j)))); H.round(M, b); done++;
  }
  return done;
}

// ---- the flat cap's peak: a sheet with a thickness, `w` wide, `d` deep, `h` thick; its back edge straight (inside the cap), its front
// an arc, the sides lower than the middle. 30 triangles for the box's 12; the cap's crown gives them back (npckit179.js)
export function peak2512(w, h, d) {
  const N = 5, X = [], I = [], add = (x, y, z) => X.push(x, y, z) / 3 - 1, droop = (x) => -0.22 * w * (2 * x / w) ** 2 * 0.5, rows = [0, 1].map((low) => { const F = [], B = []; for (let i = 0; i <= N; i++) { const a = Math.PI * (i / N), x = -Math.cos(a) * w / 2, z = -d / 2 + d * Math.sin(a) ** 0.8, bx = x * 0.96; F.push(add(x, droop(x) - (low ? h : 0) - (z + d / 2) * 0.06, z)); B.push(add(bx, droop(bx) - (low ? h : 0), -d / 2 - 0.004)); } return { F, B }; });
  const [t, l] = rows; for (let i = 0; i < N; i++) {
    I.push(t.B[i], t.F[i], t.F[i + 1], t.B[i], t.F[i + 1], t.B[i + 1]); I.push(l.B[i], l.F[i + 1], l.F[i], l.B[i], l.B[i + 1], l.F[i + 1]); I.push(t.F[i], l.F[i], l.F[i + 1], t.F[i], l.F[i + 1], t.F[i + 1]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(X, 3)); g.setIndex(I); const o = g.toNonIndexed(); o.computeVertexNormals(); o.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(o.attributes.position.count * 2), 2)); return o;
}
