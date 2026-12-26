// SOFTBODY-2512 (registry row 555; Dan, 25.12: the lines of the face and the body are too sharp; 26.12, of Carlo's face close up:
// "without rectangles like these"). `?soft2512=old`: as before (`old-nose`, `old-brows`, `old-ears`, `old-snout`, `old-buttons`, `old-seams`, `old-peak`: one of them). A step on a model
// as the game's other steps leave it, called at the end of people2412.js, after the hair; it moves corners the model has: no
// triangle, bone, weight, material or colour more. Twinsen and Zoé never come here (people2412.js PAIR); Arthur's face is his own.
//
//   - THE LONG NOSE (Gilbert, Carlo, Amos, Dallan, the Mayor …) was a tube, cut off flat above and below. Now it grows out of the
//     face between the eyes, widens downwards and ends in a round, drooping tip.
//   - THE BROWS were strips with two square ends. Now each is a leaf: thin at the nose, full over the eye, a point at the temple.
//   - THE RABBIBUNNIES' EARS (row 549) were straight tubes, a square strip of pink on them. Now each grows out of the skull, is widest
//     below its middle and ends in a point; a folded one bends in one piece; the pink is a leaf that lies on it.
//   - THEIR SNOUT was a tube cut off at the nose and a hard line where it meets the head; the cheeks were two balls. Now the snout's
//     end is round, the light runs over from the head to the snout, and the cheeks lie half in the face.
//   - THE SHOULDERS: the sleeve is a piece of its own that runs into the body; each was lit for itself, so the line where they meet
//     stood out, jagged. Within 7 cm of it each takes the other's light now (the cloth's one colour only: a vest's edge stays sharp).
//   - THE BUTTONS were cubes. Now each is a low round dome.
//   - THE FLAT CAP'S PEAK (npckit179.js) was a box. Now it is a curved peak, round in front and lower at the sides.
import * as THREE from 'three';
const S = typeof location === 'undefined' ? '' : location.search || '', Q = (/[?&]soft2512=([^&#]*)/.exec(S) || [])[1] || '', is = (p) => !/[?&]people5=old\b/.test(S) && !new RegExp(`(^|,)old(-${p})?(,|$)`).test(Q);   // (?people5=old: ALLPEOPLE-2512's master switch, row 556)
export const SOFT2512 = { nose: is('nose'), brows: is('brows'), ears: is('ears'), snout: is('snout'), buttons: is('buttons'), seams: is('seams'), peak: is('peak'), hands: is('hands'), press: is('press'), visor: is('visor'), moles: is('moles'), stats: {} };
if (typeof window !== 'undefined') window.__soft2512 = SOFT2512;

// H: people2412.js's own tools ({ put, pieces, solid, far, ink, span, round, norm, at })
export function soft2512(M, H) {
  if (M.name === 'arthur') return;
  const { P } = M, hb = P.bones.indexOf('head'), T = []; for (let v = 0, n = P.pos.length / 3; v < n; v += 3) if (P.si[v * 4] === hb) T.push(v);
  const st = {};
  if (SOFT2512.nose && M.L.nose === 'long') st.nose = nose(M, H, T);
  if (SOFT2512.brows) st.brows = brows(M, H, T) + tubes(M, H);
  if (M.L.race === 'bunny') { if (SOFT2512.ears) st.ears = ears(M, H, T); if (SOFT2512.snout) st.snout = snout(M, H, T); }
  if (SOFT2512.moles && M.L.race === 'mole') st.moles = moles(M, H, T);
  if (SOFT2512.visor && M.L.race === 'grobo') st.visor = visor(M, H, T);
  if (SOFT2512.seams && M.L.race !== 'sphero') st.seams = seams(M, H);
  if (SOFT2512.hands) st.hands = hands(M, H);
  if (SOFT2512.press) st.press = press(M, H);
  if (SOFT2512.buttons) st.buttons = buttons(M, H);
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
    if (x0 * x1 < 0 || y0 + y1 < 2 * eye[1] || y1 - eye[1] > 0.16 || y1 - y0 > 1.2 * w || Math.abs(Math.abs(x0 + x1) / 2 - Math.abs(eye[0])) > 0.6 * w) continue;
    const { A, I } = joints(P, H, b); if (A.length !== 6) continue;
    const s = A.map((_, j) => j).sort((p, q) => side * (A[p][0] - A[q][0])), st = [s.slice(0, 2), s.slice(2, 4), s.slice(4)].map((c) => c.sort((p, q) => A[p][1] - A[q][1]));   // (each: its lower corner, its upper)
    if (st.some(([p, q]) => Math.abs(A[p][0] - A[q][0]) > 0.1 * w)) continue;
    const G = new Map(), mix = (p, q, t) => p.map((x, i) => x + (q[i] - x) * t), [[i0, i1], [m0, m1], [o0, o1]] = st.map((c) => c.map((j) => j)), a = (j) => A[j];
    G.set(i0, mix(a(i0), a(i1), 0.22)); G.set(i1, mix(a(i0), a(i1), 0.7));
    const tip = mix(a(o0), a(o1), 0.35), f = (a(m0)[0] - a(i0)[0]) / (tip[0] - a(i0)[0]); G.set(m0, [a(m0)[0], a(m0)[1] + 0.5 * (mix(a(i0), tip, f)[1] - a(m0)[1]), a(m0)[2] + 0.002]); G.set(m1, mix(a(m0), a(m1), 0.92));   // (its lower edge no sharp bend)
    G.set(o0, tip); G.set(o1, mix(mix(a(m0), a(m1), 0.86), mix(a(o0), a(o1), 0.62), 0.6));
    if (M.L.race === 'bunny') for (const q of G.values()) q[2] -= 0.002;   // (they stood 5.4 mm off the fur)
    b.forEach((t, i) => I[i].forEach((j, k) => H.put(M, t + k, G.get(j)))); H.round(M, b); done++;
  }
  return done;
}

// ---- the Rabbibunnies' ears: cast_poly.py's tubes of eight sides (the root's ring, the ear's own first ring, its top ring and the middle
// of it; a folded one: the lower part, then a second tube from the fold to the tip) and of six or eight for the pink
// (the Spheros' and the bees', a tube of eight sides or five, cut flat at both ends: thin to a point outwards, round at the nose)
const EYE = { sphero: ['torso', [0.115, 1.036]], bee: ['head', [0.121, 1.599]] };   // (whose eyes do not turn: where they are)
function tubes(M, H) {
  const { P } = M, [on, at] = EYE[M.L.race] || [], eye = P.eyes?.[0]?.pivot || at, bn = P.bones.indexOf(P.eyes?.[0]?.bone || on); if (!eye || bn < 0) return 0; let done = 0;
  const T = []; for (let v = 0, n = P.pos.length / 3; v < n; v += 3) if (P.si[v * 4] === bn) T.push(v);
  for (const l of own(P, H, T).values()) for (const b of H.pieces(P, l)) {
    if (b.length !== 32 && b.length !== 20) continue; const sides = b.length === 32 ? 8 : 5; const [x0, x1] = H.span(P, b, 0), [y0, y1] = H.span(P, b, 1), w = x1 - x0, side = Math.sign(x0 + x1);
    if (x0 * x1 < 0 || y0 + y1 < 2 * eye[1] || y0 - eye[1] > w || y1 - y0 > w || Math.abs(Math.abs(x0 + x1) / 2 - Math.abs(eye[0])) > 0.6 * w) continue;
    const { A, I } = joints(P, H, b); if (A.length !== 2 * sides + 2) continue; const hubs = A.map((_, j) => j).filter((j) => { const l = [...new Set(I.filter((t) => t.includes(j)).flat())].filter((k) => k !== j); return l.length === sides && Math.hypot(...sub(A[j], mean(l.map((k) => A[k])))) < 0.06 * w; }); if (hubs.length !== 2) continue;
    const [i, o] = hubs.sort((p, q) => side * (A[p][0] - A[q][0])), ax = sub(A[o], A[i]), len = Math.hypot(...ax), G = new Map(), r0 = Math.hypot(...sub(A[I.find((t) => t.includes(i)).find((k) => k !== i)], A[i]));
    for (const [h, k] of [[i, 0.8], [o, 0.16]]) for (const j of new Set(I.filter((t) => t.includes(h)).flat())) if (j !== h) G.set(j, A[j].map((x, d) => A[h][d] + (x - A[h][d]) * k));
    G.set(i, A[i].map((x, d) => x - (ax[d] / len) * 0.45 * r0)); G.set(o, A[o].map((x, d) => x + (ax[d] / len) * 0.3 * r0));
    // (a bee's stood in the air over the eye: down to the nearest thing under it, 3 mm in)
    if (M.L.race === 'bee') { const mine = new Set(b); let best = null, m = Infinity; const own2 = [...G.values()]; for (let t = 0, c = P.pos.length / 3; t < c; t += 3) { if (mine.has(t)) continue; const q = [H.at(P, t), H.at(P, t + 1), H.at(P, t + 2)], z = mean(q); if (z[1] < eye[1] - 0.05 || z[1] > y1 || Math.abs(z[0]) > 0.3 || z[2] < 0.05 || z[0] * side < 0) continue;
      for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6 - i; j++) { const o = [0, 1, 2].map((d) => (q[0][d] * i + q[1][d] * j + q[2][d] * (6 - i - j)) / 6); for (const e of own2) { const d = sub(o, e), l = Math.hypot(...d); if (l < m && d[1] <= 0.002) { m = l; best = d; } } } }
      if (best && m > 0.002 && m < 0.1) { const f = (m + 0.003) / m; for (const [j, e] of G) G.set(j, e.map((x, d) => x + best[d] * f)); } }
    b.forEach((t, n) => I[n].forEach((j, k) => H.put(M, t + k, G.get(j)))); H.round(M, b); done++;
  }
  return done;
}

const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mean = (l) => [0, 1, 2].map((i) => l.reduce((s, p) => s + p[i], 0) / l.length), lerp = (a, b, t) => a + (b - a) * t;
function ears(M, H, T) {
  const { P } = M, high = P.eyes?.[0]?.pivot[1]; if (!high) return 0; let done = 0;
  const all = []; for (const l of own(P, H, T).values()) for (const p of H.pieces(P, l)) { const [y0, y1] = H.span(P, p, 1), [x0, x1] = H.span(P, p, 0); if (![48, 32, 16, 24].includes(p.length) || x0 * x1 < 0 || y1 < high + 0.2) continue; all.push({ T: p, ...joints(P, H, p), ink: H.ink(P, p[0]), y0, side: Math.sign(x0 + x1) }); }
  // a tube's rings from the bottom up along `a`, the middles of its ends apart ({ ring: [[j, s, q]…], c }; s, q: a corner's place across and through, -1…1)
  const frame = (a) => { const w = p1(H, cross(a, [0, 0, 1])); return { a, w, n: cross(w, a) }; };
  const uses = (e) => e.uses ??= e.A.map((_, j) => e.I.filter((f) => f.includes(j)).length);
  for (const side of [1, -1]) {
    const E = all.filter((e) => e.side === side), fur = E[0] && E.filter((e) => e.ink === E.slice().sort((a, b) => a.y0 - b.y0)[0].ink).sort((a, b) => a.y0 - b.y0), pink = E.filter((e) => e.ink !== fur[0].ink).sort((a, b) => a.y0 - b.y0); if (!fur || !fur.length || fur.length > 2 || pink.length !== fur.length) continue;
    const k = rings(fur[0]); if (!k || k.length !== 3) continue; const bent = fur.length === 2, up = bent ? rings(fur[1]) : null; if (bent && (!up || up.length !== 2)) continue;
    const B = Math.max(...k[1].at.map((j) => Math.hypot(...sub(fur[0].A[j], k[1].c)))), a1 = frame(p1(H, sub(k[2].c, k[1].c))), root = k[1].c.map((x, i) => x - a1.a[i] * 0.045 * (B / 0.042)), end = bent ? up[1].c : k[2].c, len1 = Math.hypot(...sub(k[2].c, root)), a2 = bent ? frame(p1(H, sub(end, k[2].c))) : a1, len2 = bent ? Math.hypot(...sub(end, k[2].c)) : 0;
    // the ear's shape: [how far along, half its width, half its thickness], in its two parts
    const S1 = bent ? [[0, 1.05, 0.55], [0.5, 1.3, 0.42], [1, 1.12, 0.36]] : [[0, 1.05, 0.55], [0.42, 1.32, 0.42], [0.86, 0.72, 0.28], [1.03, 0.04, 0.04]], S2 = [[0, 1.12, 0.36], [0.6, 0.8, 0.28], [1.1, 0.04, 0.04]];
    const shape = (S, t) => { let i = 0; while (i < S.length - 2 && t > S[i + 1][0]) i++; const u = Math.min(1, (t - S[i][0]) / (S[i + 1][0] - S[i][0])); return [lerp(S[i][1], S[i + 1][1], u) * B, lerp(S[i][2], S[i + 1][2], u) * B]; };
    // a place on (or in) the ear: which part, how far along, across and through
    const spot = (part, t, x, z) => { const F = part ? a2 : a1, o = part ? k[2].c : root, L = part ? len2 : len1, w = part && t === 0 ? a1 : F; return o.map((c, i) => c + F.a[i] * t * L + w.w[i] * x + w.n[i] * z); };
    const lay = (e, plan, F, ao) => { const G = new Map(); for (const { r, part, t, mid } of plan) { if (!r) continue; const S = part ? S2 : S1, [w, h] = shape(S, t); for (const j of r.at) { const d = sub(e.A[j], r.c), s = dot(d, F.w), q = dot(d, F.n), m = r.m ??= [Math.max(...r.at.map((i) => Math.abs(dot(sub(e.A[i], r.c), F.w)))), Math.max(...r.at.map((i) => Math.abs(dot(sub(e.A[i], r.c), F.n))))]; G.set(j, spot(part, t, (s / m[0]) * w, (q / m[1]) * h)); } if (r.hub !== undefined) G.set(r.hub, spot(part, mid ?? t, 0, 0)); } put(M, H, e, G, ao); };
    if (!bent) lay(fur[0], [{ r: k[0], part: 0, t: 0 }, { r: k[1], part: 0, t: 0.42 }, { r: k[2], part: 0, t: 0.86, mid: 1.03 }], a1);
    else { lay(fur[0], [{ r: k[0], part: 0, t: 0 }, { r: k[1], part: 0, t: 0.5 }, { r: k[2], part: 0, t: 1 }], a1); lay(fur[1], [{ r: up[0], part: 1, t: 0 }, { r: up[1], part: 1, t: 0.6, mid: 1.1 }], a2); }
    light(M, H, fur, bent ? [k[1].hub, up[0].hub] : [k[1].hub]);
    // the pink: on the ear's front, its edges following it
    const leaf = (e, plan) => { const F = plan[0][1] ? a2 : a1, G = new Map(); for (const [r, part, t, wide, mid] of plan) { const S = part ? S2 : S1, [w, h] = shape(S, t), m = Math.max(...r.at.map((i) => Math.abs(dot(sub(e.A[i], r.c), F.w)))) || 1; for (const j of r.at) { const d = sub(e.A[j], r.c), s = dot(d, F.w) / m, q = Math.sign(dot(d, F.n)), x = s * wide; G.set(j, spot(part, t, x * w, h * (1 - 0.42 * Math.abs(x)) + (q > 0 ? 0.0035 : -0.004))); } if (r.hub !== undefined) { const [, hm] = shape(S, mid ?? t); G.set(r.hub, spot(part, mid ?? t, 0, hm + 0.001)); } } put(M, H, e, G, 0.95); const N = M.P.nrm; for (const t of e.T) for (let v = t; v < t + 3; v++) for (let i = 0; i < 3; i++) N[v * 3 + i] = F.n[i]; };   // (lit as the ear's front: a flat leaf)
    const p0 = rings(pink[0]); if (!bent) { if (p0?.length === 2) leaf(pink[0], [[p0[0], 0, 0.38, 0.62, 0.17], [p0[1], 0, 0.7, 0.62, 0.9]]); }
    else { const p2 = rings(pink[1]); if (p0?.length === 2 && p2?.length === 2) { leaf(pink[0], [[p0[0], 0, 0.2, 0.06], [p0[1], 0, 1, 0.62]]); leaf(pink[1], [[p2[0], 1, 0, 0.62], [p2[1], 1, 0.55, 0.55, 0.9]]); } }
    done++;
  }
  return done;
  function rings(e) {   // (a corner where six or eight triangles meet and no ring runs through: the middle of an end)
    const n = e.T.length, sides = { 48: 8, 32: 8, 16: 8, 24: 6 }[n], u = uses(e), hubs = e.A.map((_, j) => j).filter((j) => u[j] === sides && e.I.filter((f) => f.includes(j)).every((f, _, l) => l.filter((g) => g !== f && g.some((x) => x !== j && f.includes(x))).length === 2) && new Set(e.I.filter((f) => f.includes(j)).flat()).size === sides + 1), ring = (h) => [...new Set(e.I.filter((f) => f.includes(h)).flat())].filter((j) => j !== h);
    const left = new Set(e.A.map((_, j) => j).filter((j) => !hubs.includes(j))), R = []; const add = (at, hub) => { at.forEach((j) => left.delete(j)); R.push({ at, hub, c: hub !== undefined ? e.A[hub] : mean(at.map((j) => e.A[j])) }); };
    for (const h of hubs) if (ring(h).every((j) => left.has(j))) add(ring(h), h);
    if (left.size === sides) add([...left]); else if (left.size === 2 * sides) { const o = first(e, sides); if (!o) return null; add(o.filter((j) => left.has(j))); add([...left]); } else if (left.size === 3 * sides) { const o = first(e, sides), m = first(e, sides, 2 * sides); if (!o || !m) return null; add(o); add(m); add([...left]); } else if (left.size) return null;
    if (R.some((r) => r.at.length !== sides)) return null; return R.sort((a, b) => a.c[1] - b.c[1]);
  }
}
const first = (e, n, from = 0) => { const l = []; for (let i = from; i < from + 2 * n; i += 2) l.push(e.I[i][0]); return new Set(l).size === n ? l : null; };   // (a tube's squares as they were written: each starts with a corner of its first ring)
const p1 = (H, v) => H.norm(v);
const put = (M, H, e, G, ao) => e.T.forEach((t, i) => e.I[i].forEach((j, k) => { const q = G.get(j); if (q) H.put(M, t + k, q, ao); }));
// lit as one, without the ends that are inside (`hubs`: their middles)
const light = (M, H, L, hubs) => { const out = []; L.forEach((e, n) => e.T.forEach((t, i) => { if (hubs[n] === undefined || !e.I[i].includes(hubs[n])) out.push(t); })); H.round(M, out); };

// ---- the Rabbibunnies' snout and cheeks
function snout(M, H, T) {
  const { P } = M, skin = [...own(P, H, T).values()].sort((a, b) => b.length - a.length)[0], S = H.pieces(P, skin), deep = (l) => { const [a, b] = H.span(P, l, 2); return b - a; }, ball = S.slice().sort((a, b) => H.span(P, b, 1)[1] - H.span(P, b, 1)[0] - H.span(P, a, 1)[1] + H.span(P, a, 1)[0]).find((l) => l.length > 100 && Math.abs(H.span(P, l, 0)[0] + H.span(P, l, 0)[1]) < 0.01), tube = S.find((l) => l !== ball && l.length >= 30 && l.length <= 60 && deep(l) > 0.15 && Math.abs(H.span(P, l, 0)[0] + H.span(P, l, 0)[1]) < 0.01); if (!ball || !tube) return 0;
  const c = [0, 1, 2].map((i) => { const [a, b] = H.span(P, ball, i); return (a + b) / 2; }), R = [0, 1, 2].map((i) => { const [a, b] = H.span(P, ball, i); return (b - a) / 2; }), { A, I } = joints(P, H, tube), z1 = H.span(P, tube, 2)[1], z0 = H.span(P, tube, 2)[0], u = A.map((_, j) => I.filter((f) => f.includes(j)).length), top = Math.max(...u), hubs = A.map((_, j) => j).filter((j) => u[j] === top && Math.abs(A[j][0]) < 1e-3).sort((p, q) => A[p][2] - A[q][2]); if (hubs.length !== 2) return 0;
  // its end round: the middle pushed out, the rim drawn in and back
  const tip = hubs[1], rim = [...new Set(I.filter((f) => f.includes(tip)).flat())].filter((j) => j !== tip), G = new Map(), base = [...new Set(I.filter((f) => f.includes(hubs[0])).flat())].filter((j) => j !== hubs[0]);
  const ax = H.norm(sub(A[tip], A[hubs[0]])), r = mean(rim.map((j) => [Math.hypot(...sub(A[j], A[tip])), 0, 0]))[0]; G.set(tip, A[tip].map((x, i) => x + ax[i] * 0.3 * r)); for (const j of rim) G.set(j, A[j].map((x, i) => A[tip][i] + (x - A[tip][i]) * 0.94 - ax[i] * 0.12 * r));
  put(M, H, { T: tube, I }, G); const inside = tube.filter((_, i) => !I[i].includes(hubs[0])); H.round(M, inside);
  // the light runs over: near the line where they meet each takes half of the other's direction
  const N = M.P.nrm, rb = mean(base.map((j) => [Math.hypot(...sub(A[j], A[hubs[0]])), 0, 0]))[0], on = (p) => { const d = sub(p, A[hubs[0]]), t = Math.max(0, Math.min(1, dot(d, ax) / dot(sub(A[tip], A[hubs[0]]), ax))), m = A[hubs[0]].map((x, i) => x + (A[tip][i] - x) * t), o = sub(p, m); return { out: Math.hypot(...o) - lerp(rb, r, t), n: H.norm(o), t: dot(d, ax) }; }, set = (v, n) => { for (let i = 0; i < 3; i++) N[v * 3 + i] = n[i]; }, get = (v) => [N[v * 3], N[v * 3 + 1], N[v * 3 + 2]];
  for (const t of ball) for (let v = t; v < t + 3; v++) { const p = H.at(M.P, v); if (p[2] < c[2]) continue; const q = on(p); if (q.t < 0) continue; const w = 0.6 * Math.max(0, Math.min(1, 1 - q.out / (0.45 * R[0]))); if (w > 0) set(v, H.norm(get(v).map((x, i) => lerp(x, q.n[i], w)))); }
  const rear = new Set(base); tube.forEach((t, i) => I[i].forEach((j, k) => { if (rear.has(j)) { const p = H.at(M.P, t + k), n = H.norm(sub(p, c).map((x, i) => x / R[i])); set(t + k, H.norm(get(t + k).map((x, i) => lerp(x, n[i], 0.7)))); } }));
  // the cheeks: two balls of 120, or 80; half into the face, longer than high
  let n = 0; const F = H.solid(P, [...ball, ...tube]);
  for (const l of S) { if (l === ball || l === tube || l.length < 60) continue; const [x0, x1] = H.span(P, l, 0), [y0, y1] = H.span(P, l, 1), [a, b] = H.span(P, l, 2); if (x0 * x1 < 0 || y1 > c[1] || x1 - x0 > R[0]) continue; const m = [(x0 + x1) / 2, (y0 + y1) / 2, (a + b) / 2], h = (y1 - y0) / 2, d = Math.sign(m[0]);
    const f = H.far(F, 0, m[1], m[2], d, 0, 0); if (!(f > 0)) continue; const to = d * (f - 0.45 * h);
    for (const t of l) for (let v = t; v < t + 3; v++) { const p = H.at(P, v); H.put(M, v, [to + (p[0] - m[0]) * 0.85, m[1] + (p[1] - m[1]) * 0.95 + 0.1 * h, m[2] + (p[2] - m[2]) * 1.25 - 0.1 * h]); } H.round(M, l); for (const t of l) for (let v = t; v < t + 3; v++) { const d = H.norm(sub(H.at(M.P, v), c)); set(v, H.norm(get(v).map((x, i) => lerp(x, d[i], 0.45)))); } n++; }
  return 1 + n;
}

// ---- the shoulders: the light at the corners of the sleeve and of the body near where they meet
function seams(M, H) {
  const { P } = M, bone = (n) => P.bones.indexOf(n), tb = bone('torso'), arms = [bone('shL'), bone('shR')], by = own(P, H, Array.from({ length: P.pos.length / 9 }, (_, i) => i * 3)); let n = 0;
  const main = (v) => { let k = v * 4, m = k; for (let i = k; i < k + 4; i++) if (P.sw[i] > P.sw[m]) m = i; return P.si[m]; };
  for (const l of by.values()) {
    const L = H.pieces(P, l).filter((p) => p.length >= 40).map((p) => ({ p, arm: arms.indexOf(main(p[0])), body: p.some((t) => main(t) === tb) })), body = L.filter((x) => x.body && x.arm < 0), arm = L.filter((x) => x.arm >= 0 && !x.p.some((t) => main(t) === tb)); if (!body.length || !arm.length) continue;
    const spots = (p) => { const m = new Map(); for (const t of p) for (let v = t; v < t + 3; v++) { const q = H.at(M.P, v), k = q.map((x) => Math.round(x * 1e4)).join(), e = m.get(k); if (e) e.v.push(v); else m.set(k, { q, v: [v], n: [M.P.nrm[v * 3], M.P.nrm[v * 3 + 1], M.P.nrm[v * 3 + 2]] }); } return [...m.values()]; }, R = 0.07;
    const toward = (A, B) => A.map((a) => { let w = 0, near = Infinity; const s = [0, 0, 0]; for (const b of B) { const d = Math.hypot(...sub(a.q, b.q)); if (d > 2 * R) continue; near = Math.min(near, d); const f = 1 / (d * d + 1e-4); w += f; for (let i = 0; i < 3; i++) s[i] += b.n[i] * f; } return w && near < 1.6 * R ? { a, n: H.norm(s), k: 0.5 * Math.min(1, 1.6 - near / R) } : null; }).filter(Boolean);
    const B = body.flatMap((x) => spots(x.p)), out = []; for (const x of arm) { const A = spots(x.p); out.push(...toward(A, B), ...toward(B, A)); }
    if (out.length) { H.open(M); for (const { a, n: m, k } of out) { const q = H.norm(a.n.map((x, i) => lerp(x, m[i], k))); for (const v of a.v) for (let i = 0; i < 3; i++) M.P.nrm[v * 3 + i] = q[i]; } n += out.length; }
  }
  return n;
}

// ---- the buttons: boxes of 12 triangles, no side over 5 cm, on the chest's front
// ---- the hands, one pattern for almost everyone: a wrist of 16 triangles, a palm of 72 (five rings of eight and its end), three or four
// fingers and a thumb of 48 (four rings of six, a point at each end). The palm was a mitten standing round the wrist like a cuff, the
// fingers short stubs far apart under it. Now the palm grows out of the wrist, ends sooner and thinner, and the fingers are longer and
// lie side by side. `levels`: the joints by their steps from one end.
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const RINGS = (I, n, from) => { const L = Array(n).fill(-1); L[from] = 0; for (let d = 0, more = true; more; d++) { more = false; for (const t of I) if (t.some((j) => L[j] === d)) for (const j of t) if (L[j] < 0) { L[j] = d + 1; more = true; } } const out = []; L.forEach((d, j) => (out[d] ??= []).push(j)); return out; };
function hands(M, H) {
  const { P } = M; let done = 0;
  for (const sd of ['L', 'R']) {
    const hb = P.bones.indexOf('hand' + sd), T = []; if (hb < 0) continue; for (let v = 0, n = P.pos.length / 3; v < n; v += 3) if (P.si[v * 4] === hb && P.sw[v * 4] > 0.5) T.push(v);
    const nf = (T.length - 88) / 48 - 1; if (nf !== 3 && nf !== 4) continue;
    const mid = (A, l) => mean(l.map((j) => A[j])), wr = joints(P, H, T.slice(0, 16)).A, pt = T.slice(16, 88), pj = joints(P, H, pt), hub = pj.A.findIndex((_, j) => pj.I.filter((t) => t.includes(j)).length === 8); if (wr.length !== 16 || pj.A.length !== 41 || hub < 0) continue;
    const R = RINGS(pj.I, 41, hub).reverse(); if (R.map((l) => l.length).join() !== '8,8,8,8,8,1') continue;
    const F = []; for (let k = 0; k <= nf; k++) { const t = T.slice(88 + 48 * k, 136 + 48 * k), j = joints(P, H, t); if (j.A.length !== 26) break; const l = RINGS(j.I, 26, 25); if (l.map((x) => x.length).join() !== '1,6,6,6,6,1') break; F.push({ t, ...j, l: l.reverse() }); }
    if (F.length !== nf + 1) continue;
    const top = mid(pj.A, R[0]), S = Math.hypot(...sub(pj.A[hub], top)), ax = H.norm(sub(pj.A[hub], top)), low = wr.slice().sort((a, b) => dot(b, ax) - dot(a, ax)).slice(0, 8), wc = mean(low), wd = H.norm(sub(wc, mean(wr.filter((p) => !low.includes(p))))), along = (p, d) => p.map((x, i) => x + d[i]), G = new Map();
    // the palm: its first ring just under the wrist's skin and a little up, the second nearly the wrist's, the last two higher and thinner
    R[0].forEach((j) => { const p = pj.A[j], d = sub(p, wc), h = dot(d, wd), u = H.norm(sub(d, wd.map((x) => x * h))); const w = low.map((q) => sub(q, wc)).sort((a, b) => dot(H.norm(b), u) - dot(H.norm(a), u))[0]; G.set(j, along(along(wc, wd.map((x) => x * (h - 0.16 * S))), sub(w, wd.map((x) => x * dot(w, wd))).map((x) => x * 0.97))); });
    const pull = [0, 0.05, 0.05, 0.1, 0.13, 0.13], wide = [1, 0.95, 0.96, 0.88, 0.8, 1];
    for (let r = 1; r < 6; r++) { const c = mid(pj.A, R[r]); for (const j of R[r]) G.set(j, along(pj.A[j].map((x, i) => c[i] + (x - c[i]) * wide[r]), ax.map((x) => -x * pull[r] * S))); }
    pt.forEach((t, n) => pj.I[n].forEach((j, k) => H.put(M, t + k, G.get(j)))); H.round(M, pt);
    // (its rim lit as the wrist beside it; the ledge over the fingers rounded off)
    { const N = M.P.nrm, rim = new Set(R[0]); pt.forEach((t, n) => pj.I[n].forEach((j, k) => { if (!rim.has(j)) return; const d = sub(G.get(j), wc), h = dot(d, wd), u = H.norm(sub(d, wd.map((x) => x * h))); for (let i = 0; i < 3; i++) N[(t + k) * 3 + i] = u[i]; })); }
    // (the fingers' triangles were of two shades by turns, lines across each: one shade now, the thumb's)
    { const C = M.P.col === M.P0.col ? (M.P.col = M.P0.col.slice()) : M.P.col, th = F[nf].t[0] * 3; for (const f of F.slice(0, nf)) for (const t of f.t) for (let v = t * 3; v < t * 3 + 9; v++) C[v] = C[th + (v % 3)]; }
    // the fingers: from the same root, longer, the middle ones most; a little fuller at the root, so that they touch
    F.forEach((f, k) => {
      const th = k === nf, c = f.l.map((l) => mid(f.A, l)), long = th ? 1.12 : nf === 4 ? [1.42, 1.55, 1.5, 1.36][k] : [1.42, 1.52, 1.4][k], fat = th ? [1, 1.08, 1.05, 1, 0.95, 1] : [1, 1.14, 1.12, 1.04, 0.95, 1], g = new Map();
      f.l.forEach((l, r) => { for (const j of l) { const o = sub(f.A[j], c[r]); g.set(j, c[0].map((x, i) => x + (c[r][i] - x) * long + o[i] * fat[r])); } });
      f.t.forEach((t, n) => f.I[n].forEach((j, i) => H.put(M, t + i, g.get(j)))); H.round(M, f.t);
    });
    done++;
  }
  return done;
}

// ---- the moles: the snout was lit facet by facet, with a hard line where it leaves the head; the sleeves were tubes whose flat upper ends
// stood off the robe. The light runs over the snout and into the head, and each sleeve begins inside the shoulder
function moles(M, H, T) {
  const { P } = M, skin = [...own(P, H, T).values()].sort((a, b) => b.length - a.length)[0], S = H.pieces(P, skin).filter((l) => { const [a, b] = H.span(P, l, 0); return Math.abs(a + b) < 0.01 && l.length > 60; }), end = (l) => H.span(P, l, 2)[1]; let n = 0;
  const [snoutT, head] = S.sort((a, b) => end(b) - end(a));
  if (snoutT && head) {
    H.round(M, snoutT); H.round(M, head); const N = M.P.nrm, z0 = H.span(P, snoutT, 2)[0], z1 = H.span(P, head, 2)[1], all = (l) => l.flatMap((t) => [t, t + 1, t + 2]).map((v) => ({ v, p: H.at(M.P, v), n: [N[v * 3], N[v * 3 + 1], N[v * 3 + 2]] })), A = all(snoutT), B = all(head);
    const near = (q, L) => { const s = [0, 0, 0]; let m = Infinity; for (const o of L) { const d = Math.hypot(...sub(o.p, q.p)); if (d > 0.09) continue; m = Math.min(m, d); const f = 1 / (d * d + 2e-4); for (let i = 0; i < 3; i++) s[i] += o.n[i] * f; } return m < 0.09 ? { n: H.norm(s), k: 0.55 * (1 - m / 0.09) } : null; };
    for (const [a, b] of [[A, B], [B, A]]) for (const q of a) { if (q.p[2] < z0 - 0.02 || q.p[2] > z1 + 0.1) continue; const o = near(q, b); if (o) { const e = H.norm(q.n.map((x, i) => lerp(x, o.n[i], o.k))); for (let i = 0; i < 3; i++) N[q.v * 3 + i] = e[i]; } }
    n++;
  }
  for (const [sd, sx] of [['L', 1], ['R', -1]]) {
    const b = P.bones.indexOf('sh' + sd), l = []; for (let v = 0, c = P.pos.length / 3; v < c; v += 3) if ([0, 1, 2].some((k) => P.si[(v + k) * 4] === b && P.sw[(v + k) * 4] > 0.9)) l.push(v); if (!l.length) continue;
    const q = l.flatMap((t) => [t, t + 1, t + 2]), top = q.filter((v) => P.si[v * 4] === b && P.sw[v * 4] > 0.9), c = mean(top.map((v) => H.at(P, v)));
    for (const v of top) { const p = H.at(M.P, v); H.put(M, v, [c[0] - sx * 0.075 + (p[0] - c[0]) * 1.05, c[1] + 0.03 + (p[1] - c[1]) * 1.05, c[2] + (p[2] - c[2]) * 1.05]); } n++;
  }
  return n;
}

// ---- the Grobo guards' dark visor: a curved bar with square ends that stood 3 cm off the helmet. Its ends run to a round point on it
function visor(M, H, T) {
  const { P } = M, by = own(P, H, T), l = by.get(0x1a2830); if (!l) return 0; let n = 0;
  const S = H.solid(P, T.filter((t) => H.ink(P, t) !== 0x1a2830));
  for (const b of H.pieces(P, l)) {
    if (b.length < 100) continue; const [x0, x1] = H.span(P, b, 0), [y0, y1] = H.span(P, b, 1), w = (x1 - x0) / 2, m = (y0 + y1) / 2; if (w < 3 * (y1 - m)) continue;
    const G = new Map(); for (const t of b) for (let v = t; v < t + 3; v++) { const p = H.at(P, v), k = p.join(); if (!G.has(k)) {
      const a = Math.min(1, Math.abs(p[0]) / w), f = smooth(0.5, 1, a), y = m + (p[1] - m) * Math.sqrt(Math.max(0.02, 1 - (0.96 * f) ** 2)), r = Math.hypot(p[0], p[2]), d = [p[0] / r, 0, p[2] / r], far = H.far(S, 0, y, 0, ...d); G.set(k, [d[0], y, d[2]].map((q, i) => (i === 1 ? q : q * (Number.isFinite(far) ? lerp(r, Math.min(r, far + 0.004), f) : r)))); }
      H.put(M, v, G.get(k)); }
    H.round(M, b); n++;
  }
  return n;
}

// ---- the pockets: drawn at one depth, they stood 12 to 35 mm off the cloth behind them, or cut into it. Each lies on it now (its flap on
// the pocket), and narrows a little downwards. `cloth`: how far forward what is not in `skip` reaches at a place
const trunk = (P) => { const b = [P.bones.indexOf('torso'), P.bones.indexOf('hips')], T = []; for (let v = 0, n = P.pos.length / 3; v < n; v += 3) if (b.includes(P.si[v * 4])) T.push(v); return T; };
const cloth = (P, H, T) => { const S = H.solid(P, T); return (x, y) => H.far(S, x, y, -1, 0, 0, 1) - 1; };
function press(M, H) {
  const { P } = M, T = trunk(P), L = []; for (const l of own(P, H, T).values()) for (const b of H.pieces(P, l)) {
    if (![2, 4, 6, 12].includes(b.length)) continue; const [x0, x1] = H.span(P, b, 0), [y0, y1] = H.span(P, b, 1), z0 = H.span(P, b, 2)[0], w = x1 - x0, h = y1 - y0;
    if (z0 < 0 || w < 0.055 || w > 0.24 || h < 0.018 || h > 0.16 || (b.length === 12 && Math.abs(x0 + x1) < 0.02)) continue; L.push({ b, w, h, x: (x0 + x1) / 2, y0, z: z0, tall: h > 0.055 });
  }
  if (!L.length) return 0; const skip = new Set(L.flatMap((q) => q.b)), base = T.filter((t) => !skip.has(t)); let n = 0;
  for (const q of L.sort((a, b) => b.tall - a.tall)) {
    const at = (v) => H.at(M.P, v), front = cloth(M.P, H, base), pt = q.b.flatMap((t) => { const [a, b, c] = [at(t), at(t + 1), at(t + 2)]; return [a, b, c, mean([a, b]), mean([b, c]), mean([c, a]), mean([a, b, c])]; }), gap = Math.min(...pt.map((p) => p[2] - front(p[0], p[1])));
    if (pt.filter((p) => p[2] < front(p[0], p[1]) - 0.004).length > pt.length / 5) continue; // (a skirt's pocket under an apron stays under it)
    if (Number.isFinite(gap)) for (const t of q.b) for (let v = t; v < t + 3; v++) { const p = at(v), k = q.tall ? 1 - 0.14 * Math.max(0, 1 - (p[1] - q.y0) / q.h) : 1; H.put(M, v, [q.x + (p[0] - q.x) * k, p[1], p[2] - gap + (q.tall ? 0.003 : 0.0025)]); }
    base.push(...q.b); n++;
  }
  return n;
}

function buttons(M, H) {
  const { P } = M, tb = P.bones.indexOf('torso'), T = []; for (let v = 0, n = P.pos.length / 3; v < n; v += 3) if (P.si[v * 4] === tb) T.push(v); let n = 0;
  const all = trunk(P), boxes = [...own(P, H, all).values()].flatMap((l) => H.pieces(P, l)).filter((b) => b.length === 12), skip = new Set(boxes.flat()), front = boxes.length && cloth(P, H, all.filter((t) => !skip.has(t)));
  for (const b of boxes) {
    if (b.length !== 12) continue; const D = [0, 1, 2].map((i) => H.span(P, b, i)), w = D.map(([a, c]) => c - a); const buckle = Math.max(...w) > 0.05 && Math.max(...w) < 0.09 && Math.abs(D[0][0] + D[0][1]) < 0.01; if ((Math.max(...w) > 0.05 && !buckle) || w[0] < 0.6 * w[1] || w[0] > 1.7 * w[1] || D[2][0] < 0) continue;
    const { A } = joints(P, H, b); if (A.length !== 8) continue; let c = mean(A);
    // (the box's own three directions: a button on a sloping chest leans with it)
    const E = A.slice(1).map((p) => sub(p, A[0])).sort((a, b) => Math.hypot(...a) - Math.hypot(...b)), ax = [E[0]]; for (const e of E) if (ax.length < 3 && ax.every((a) => Math.abs(dot(H.norm(a), H.norm(e))) < 0.05)) ax.push(e); if (ax.length < 3) continue;
    const U = ax.map((a) => H.norm(a)).sort((a, b) => Math.abs(b[2]) - Math.abs(a[2])), n0 = U[0][2] < 0 ? U[0].map((x) => -x) : U[0], at3 = A.map((p) => { const d = sub(p, c); const h = dot(d, n0); return [Math.sqrt(Math.max(0, dot(d, d) - h * h)), h]; }), h = Math.max(...at3.map((p) => p[1])) * (buckle ? 0.7 : 1), r = mean(at3.map((p) => [p[0], 0, 0]))[0] * (buckle ? 0.85 : 1);
    // (on the cloth, or the belt, and leaning with it: they stood at one depth, up to 27 mm off)
    const e = 0.6 * r, z = [[0, 0], [e, 0], [-e, 0], [0, e], [0, -e]].map(([x, y]) => front(c[0] + x, c[1] + y)), ok = SOFT2512.press && z.every((q) => Number.isFinite(q) && Math.abs(q - c[2]) < 0.06), n3 = ok ? H.norm([-(z[1] - z[2]) / (2 * e), -(z[3] - z[4]) / (2 * e), 1]) : n0, u = H.norm(cross([0, 1, 0], n3)), w3 = cross(n3, u); if (ok) c = [c[0], c[1], Math.max(z[0], (z[1] + z[2]) / 2, (z[3] + z[4]) / 2) + 0.001];
    // (its twelve triangles, the hidden back's too, as a low round dome: a rim of twelve on the cloth, the middle raised)
    const on = (k, q, t) => { const a = (k * Math.PI) / 6; return c.map((o, i) => o + (u[i] * Math.cos(a) + w3[i] * Math.sin(a)) * q + n3[i] * t); }, rim = Array.from({ length: 12 }, (_, k) => on(k, 0.86 * r, 0)), mid = on(0, 0, 1.1 * h);
    b.forEach((t, k) => [mid, rim[k], rim[(k + 1) % 12]].forEach((q, i) => H.put(M, t + i, q))); const N = M.P.nrm; for (const t of b) for (let v = t; v < t + 3; v++) { const e = v === t ? n3 : H.norm(sub(H.at(M.P, v), mid).map((x, i) => x + n3[i] * 2.2 * r)); for (let i = 0; i < 3; i++) N[v * 3 + i] = e[i]; }
    n++;
  }
  return n;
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
