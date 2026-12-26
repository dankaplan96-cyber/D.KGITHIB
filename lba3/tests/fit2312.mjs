// CHARROUND-2312, belts, aprons, glasses and the eyes' light (src/game/fit2312.js; the owner, 23.12: "everything"). The game's own
// characters.js posed in node, no browser, about a minute: every look that has a model file.
//   F1  nothing added: triangles, corners, bones, eyes and mouths as in the file, its arrays untouched; weights sum to 1, normals
//       are whole; Twinsen and Zoé are not touched at all; each part off alone, and all off, gives what it should
//   F2  no belt is bitten by the cloth (6 % at most), standing, talking and walking, but for those meant to hang under a waistcoat or an apron;
//       nobody's belt is worse in any pose than it was
//   F3  no cloth stands before an apron, standing, talking, walking and at work; nowhere more than before
//   F7  Dusa's apron as the player sees it, from the front and up to 50 degrees to either side: no hip, no leg before it through the
//       whole stride (0.1 % at most), no place of the band at its foot is more than 15 mm off it, and
//       its string lies on the belt, not in it
//   F4  a Rabbibunny's glasses are before the face all round, rim and bridge
//   F6  no pocket on a skirt's or an apron's front is under the cloth on the walk (12 % at most), and no flap under its own pocket (9 %)
//   F8  the narrow seam down a robe's front is not under the cloth, standing, talking and walking (3 % at most)
//   F5  the eyes' mark: on everybody's but Twinsen's and Zoé's; without it the shader's light is the old one, word for word
//   node tests/fit2312.mjs
import { readFileSync, existsSync } from 'node:fs';
import { registerHooks } from 'node:module';
const ROOT = new URL('../', import.meta.url).href, V = ROOT + 'vendor/three/', file = (u) => new URL(String(u).split('?')[0].replace(/^\.?\//, ''), ROOT);
registerHooks({ resolve(s, c, n) { if (s === 'three') return { url: V + 'build/three.module.min.js', shortCircuit: true }; if (s.startsWith('three/addons/')) return { url: V + 'addons/' + s.slice(13), shortCircuit: true }; return n(s, c); } });
globalThis.fetch = async (u) => { const f = file(u); if (!existsSync(f)) return { ok: false, status: 404, json: async () => null, text: async () => '' }; const b = readFileSync(f, 'utf8'); return { ok: true, status: 200, json: async () => JSON.parse(b), text: async () => b }; };
const warn = console.warn; console.warn = () => {};
const THREE = await import('three'), CH = await import(ROOT + 'src/game/characters.js'), F = await import(ROOT + 'src/game/fit2312.js');
let bad = 0;
const check = (n, ok, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  [' + info + ']' : ''}`); };
const few = (l) => (l.length ? l.slice(0, 6).join('; ') + (l.length > 6 ? ` … ${l.length}` : '') : '');
const NAMES = Object.keys(CH.LOOKS).filter((n) => existsSync(file(`assets/poly/${n}.json`)));
const load = (n) => JSON.parse(readFileSync(file(`assets/poly/${n}.json`), 'utf8')), ALL = { belts: true, aprons: true, glasses: true, pockets: true, seams: true }, NONE = {};
const ink = (P, v) => (P.col[v * 3] << 16) | (P.col[v * 3 + 1] << 8) | P.col[v * 3 + 2], num = (h) => parseInt(h.slice(1), 16);
const main = (P, t) => { let b = 0; for (let k = 1; k < 4; k++) if (P.sw[t * 12 + k] > P.sw[t * 12 + b]) b = k; return P.bones[P.si[t * 12 + b]]; };
const tint = (P, t, c, k) => [16, 8, 0].every((b, i) => Math.abs(P.col[t * 9 + i] - ((c >> b) & 255) * k) < 1.7);
// ---- a body in a pose: the rig's bones, and any copy of its model skinned to them
await CH.preloadCharacters(); await CH.loadPolys(NAMES);
const POSES = ['idle', 'talk:50', 'talk:80', 'walk:44', 'walk:50', 'walk:56', 'walk:62', 'walk:68', 'walk:74', 'walk:84', 'walk:90', 'walk:96', 'tinker:60', 'reach:60'], CALM = 12;
function bones(look, ps, P) {
  const r = CH.createCharacter(look), mr = Math.random; let q = 7; Math.random = () => ((q = (q * 16807) % 2147483647) / 2147483647);
  r.blinkT = 99; r.fidgetT = 99; const [p, f] = ps.split(':'); r.play(p); for (let i = 0; i < (+f || 40); i++) r.update(1 / 60, p === 'walk' ? 1 : 0); Math.random = mr;
  const m = r.mesh; r.root.updateMatrixWorld(true); m.skeleton.update();
  return P.bones.map((b) => { const i = m.skeleton.bones.findIndex((x) => x.name === b); return new THREE.Matrix4().multiplyMatrices(m.skeleton.bones[i].matrixWorld, m.skeleton.boneInverses[i]).elements; });
}
function skin(P, M) {
  const n = P.pos.length / 3, W = new Float32Array(n * 3);
  for (let v = 0; v < n; v++) for (let k = 0; k < 4; k++) { const w = P.sw[v * 4 + k]; if (!w) continue; const e = M[P.si[v * 4 + k]], x = P.pos[v * 3], y = P.pos[v * 3 + 1], z = P.pos[v * 3 + 2]; for (let i = 0; i < 3; i++) W[v * 3 + i] += w * (e[i] * x + e[4 + i] * y + e[8 + i] * z + e[12 + i]); }
  return W;
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const tri = (W, t) => [0, 1, 2].map((k) => [W[t * 9 + k * 3], W[t * 9 + k * 3 + 1], W[t * 9 + k * 3 + 2]]);
const hit = (o, d, T, far) => { const p = cross(d, T.b), det = dot(T.a, p); if (Math.abs(det) < 1e-12) return false; const s = sub(o, T.o), u = dot(s, p) / det; if (u < 0 || u > 1) return false; const r = cross(s, T.a), w = dot(d, r) / det; if (w < 0 || u + w > 1) return false; const k = dot(T.b, r) / det; return k > 0 && k < far; };
const SPOTS = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 4 - i; j++) SPOTS.push([(i + 0.33) / 4, (j + 0.33) / 4]);
// the share (%) of some triangles' outside that others stand before, within `far`; `out(n, mid)`: which side is the outside
function before(W, part, cloth, far, out) {
  const C = cloth.map((t) => { const [o, b, c] = tri(W, t); return { o, a: sub(b, o), b: sub(c, o), lo: Math.min(o[1], b[1], c[1]), hi: Math.max(o[1], b[1], c[1]) }; });
  let all = 0, hid = 0;
  for (const t of part) {
    const [A, B, D] = tri(W, t), a = sub(B, A), b = sub(D, A), N = cross(a, b), l = Math.hypot(...N); if (l < 1e-5) continue; const n = N.map((x) => x / l); if (!out(n, A.map((x, i) => (x + B[i] + D[i]) / 3), t)) continue;
    for (const [p, q] of SPOTS) { const o = A.map((x, i) => x + a[i] * p + b[i] * q + n[i] * 2e-4); all += l; if (C.some((T) => T.hi > o[1] - far && T.lo < o[1] + far && hit(o, n, T, far))) hid += l; }
  }
  return all ? (100 * hid) / all : 0;
}
const ringY = (P, t) => [0, 1, 2].map((k) => P.pos[(t * 3 + k) * 3 + 1]);
// the belt, found without the step's help: the ring of its colour nearest the hips' bone and the torso's
function beltOf(P, c) {
  const T = []; for (let t = 0; t < P.pos.length / 9; t++) if (ink(P, t * 3) === c && /^(hips|torso|skirt)/.test(main(P, t)) && Math.max(...ringY(P, t)) - Math.min(...ringY(P, t)) < 0.16) T.push(t);
  const par = T.map((_, i) => i), f = (i) => { while (par[i] !== i) i = par[i]; return i; }, K = new Map();
  T.forEach((t, i) => { for (let k = 0; k < 3; k++) { const q = [0, 1, 2].map((j) => P.pos[(t * 3 + k) * 3 + j].toFixed(4)).join(); if (K.has(q)) par[f(i)] = f(K.get(q)); else K.set(q, i); } });
  const G = {}; T.forEach((t, i) => (G[f(i)] ||= []).push(t));
  let s = 0, w = 0; for (let v = 0; v < P.pos.length / 3; v++) { let a = 0, b = 0; for (let k = 0; k < 4; k++) { const n = P.bones[P.si[v * 4 + k]]; if (n === 'hips') a += P.sw[v * 4 + k]; if (n === 'torso') b += P.sw[v * 4 + k]; } const m = Math.min(a, b); if (m > 0.2) { s += m * P.pos[v * 3 + 1]; w += m; } }
  const l = Object.values(G).filter((g) => g.length >= 20 && Math.min(...g.map((t) => Math.min(P.pos[t * 9], P.pos[t * 9 + 3]))) < -0.05).map((g) => { const y = g.flatMap((t) => ringY(P, t)); return { g, d: w ? Math.abs((Math.min(...y) + Math.max(...y)) / 2 - s / w) : 0 }; }).filter((x) => x.d < 0.16).sort((a, b) => a.d - b.d);
  return l[0]?.g || [];
}
// ---- F1
const f1 = [], touched = [];
for (const n of NAMES) {
  const P = load(n), was = JSON.stringify(P), L = CH.LOOKS[n], Q = F.fit2312(P, n, L, ALL);
  if (JSON.stringify(P) !== was) f1.push(n + ' file changed');
  if (F.fit2312(P, n, L, NONE) !== P) f1.push(n + ' off, but changed');
  if (Q === P) continue; touched.push(n);
  if (/^(twinsen|zoe)/.test(n)) f1.push(n + ' touched');
  for (const k of ['pos', 'nrm', 'col', 'si', 'sw']) if (Q[k].length !== P[k].length || Q[k].some((x) => !Number.isFinite(x))) f1.push(`${n} ${k}`);
  for (const k of ['eyes', 'mouths', 'bones', 'tris']) if (Q[k] !== P[k]) f1.push(`${n} ${k}`);
  for (let v = 0; v < P.pos.length / 3; v++) { const s = Q.sw[v * 4] + Q.sw[v * 4 + 1] + Q.sw[v * 4 + 2] + Q.sw[v * 4 + 3]; if (Math.abs(s - 1) > 0.01) { f1.push(`${n} weights ${s}`); break; } if (Math.abs(Math.hypot(Q.nrm[v * 3], Q.nrm[v * 3 + 1], Q.nrm[v * 3 + 2]) - Math.hypot(P.nrm[v * 3], P.nrm[v * 3 + 1], P.nrm[v * 3 + 2])) > 0.02) { f1.push(`${n} normal`); break; } }
}
check(`F1  nothing added, the files and the pair untouched (${touched.length} of ${NAMES.length} looks changed)`, !f1.length && touched.length > 80, few(f1));
// ---- F2, F3
const UNDER = new Set(['docker2', 'docker1_b', 'docker3', 'canalW1', 'canalKid2']), f2 = [], f3 = [], worse = [];
let most2 = [0, ''], was2 = 0, was3 = 0, belts = 0, aprons = 0;
for (const n of touched) {
  const L = CH.LOOKS[n], P = load(n), Q = F.fit2312(P, n, L, ALL), b = L.belt && !UNDER.has(n) ? beltOf(P, num(L.belt)) : [], inB = new Set(b);
  const trunk = []; for (let t = 0; t < P.pos.length / 9; t++) if (/^(hips|torso|skirt|hip[LR]|knee)/.test(main(P, t))) trunk.push(t);
  const ap = L.apron ? num(L.apron) : -1, fam = (t) => ap >= 0 && [1, 0.9, 0.88, 0.85, 0.8, 0.75].some((k) => tint(P, t, ap, k));
  // (the cloth: colours that go round the body, at the belt's height; a buckle over a belt or an apron is no fault, nor is Lulu's bow in the belt's own white)
  const by = b.flatMap((t) => ringY(P, t)), y0 = b.length ? Math.min(...by) - 0.03 : -9, y1 = b.length ? Math.max(...by) + 0.03 : 9;
  const round = new Map(); for (const t of trunk) { if (Math.min(...ringY(P, t)) > y1 || Math.max(...ringY(P, t)) < y0) continue; const c = ink(P, t * 3); let s = round.get(c); if (!s) round.set(c, (s = new Set())); for (let k = 0; k < 3; k++) s.add(Math.floor(((Math.atan2(P.pos[(t * 3 + k) * 3], P.pos[(t * 3 + k) * 3 + 2]) + Math.PI) / (2 * Math.PI)) * 7.999)); }
  const cloth = trunk.filter((t) => !inB.has(t) && !fam(t) && (!b.length || ink(P, t * 3) !== num(L.belt)) && round.get(ink(P, t * 3))?.size >= 6), face = ap >= 0 && (F.FIT2312.stats[n]?.face !== undefined) ? trunk.filter((t) => tint(P, t, ap, 1) && P.nrm[t * 9 + 2] > 0.4) : [];
  if (b.length) belts++; if (face.length) aprons++;
  POSES.forEach((ps, i) => {
    if (!b.length && !face.length) return;
    const M = bones(n, ps, P), W0 = skin(P, M), W1 = skin(Q, M);
    if (b.length) {
      const all = b.flatMap((t) => tri(W1, t)), m = [0, 2].map((k) => all.reduce((s, p) => s + p[k], 0) / all.length), side = (N, c) => { const x = c[0] - m[0], z = c[2] - m[1]; return (N[0] * x + N[2] * z) / (Math.hypot(x, z) || 1) > 0.35; };
      const x0 = before(W0, b, cloth, 0.03, side), x1 = before(W1, b, cloth, 0.03, side); was2 = Math.max(was2, x0);
      if (i < CALM && x1 > most2[0]) most2 = [x1, `${n} ${ps}`]; if (i < CALM && x1 > 6) f2.push(`${n} ${ps} ${x1.toFixed(0)} %`); if (x1 > x0 + 1.5) worse.push(`${n} ${ps} belt ${x0.toFixed(0)}→${x1.toFixed(0)}`);
    }
    if (face.length) {
      const x0 = before(W0, face, cloth, 0.12, (N) => N[2] > 0), x1 = before(W1, face, cloth, 0.12, (N) => N[2] > 0); was3 = Math.max(was3, x0);
      if (x1 > 2) f3.push(`${n} ${ps} ${x1.toFixed(0)} %`); if (x1 > x0 + 1.5) worse.push(`${n} ${ps} apron ${x0.toFixed(0)}→${x1.toFixed(0)}`);
    }
  });
}
check(`F2  no belt bitten standing, talking or walking (${belts} belts; before: up to ${was2.toFixed(0)} %; now the most is ${most2[0].toFixed(0)} %, ${most2[1]})`, !f2.length && belts > 75, few(f2));
check(`F3  no cloth before an apron (${aprons} aprons; before: up to ${was3.toFixed(0)} %)`, !f3.length && aprons === 12, few(f3));
check('F2/F3  nobody worse in any pose, at work included', !worse.length, few(worse));
// ---- F6
const f6 = [], f7 = []; let was6 = 0, pk = 0, was7 = 0, fl = 0;
for (const n of NAMES) {
  const P = load(n), Q = F.fit2312(P, n, CH.LOOKS[n], ALL); if (Q === P || !F.FIT2312.stats[n]) continue;
  // (the flat pairs of triangles the step moved on the front, below the belt; the cloth: every piece of more than 60 triangles)
  const G = new Map(), key = (t) => { const q = []; for (let k = 0; k < 3; k++) q.push([0, 1, 2].map((i) => P.pos[(t * 3 + k) * 3 + i].toFixed(4)).join()); return q; }, at = new Map(), T = [];
  for (let t = 0; t < P.pos.length / 9; t++) if (/^(hips|skirt|torso|hip[LR])/.test(main(P, t))) T.push(t);
  const par = new Map(T.map((t) => [t, t])), root = (t) => { while (par.get(t) !== t) t = par.get(t); return t; };
  for (const t of T) for (const q of key(t)) { const c = ink(P, t * 3) + q; if (at.has(c)) par.set(root(t), root(at.get(c))); else at.set(c, t); }
  for (const t of T) { const g = root(t); if (!G.has(g)) G.set(g, []); G.get(g).push(t); }
  const cloth = [...G.values()].filter((g) => g.length > 60).flat(), pat = [...G.values()].filter((g) => g.length === 2 && g.every((t) => P.nrm[t * 9 + 2] > 0.45 && ringY(P, t)[0] < 1.05 && P.pos[t * 9] !== Q.pos[t * 9] || P.pos[t * 9 + 2] !== Q.pos[t * 9 + 2]) && Math.abs(P.pos[g[0] * 9 + 1] - P.pos[g[1] * 9 + 1]) < 0.2 && /skirt|hips/.test(main(P, g[0])));
  if (!pat.length || UNDER.has(n)) continue; pk += pat.length;
  const span = (g, i) => { const q = g.flatMap((t) => [0, 1, 2].map((k) => P.pos[(t * 3 + k) * 3 + i])); return [Math.min(...q), Math.max(...q)]; }, box = pat.map((g) => ({ g, x: span(g, 0), y: span(g, 1) }));
  const pairs7 = box.flatMap((s) => { const o = box.find((o) => o !== s && s.y[1] - s.y[0] < (o.y[1] - o.y[0]) * 0.5 && Math.abs(s.x[0] + s.x[1] - o.x[0] - o.x[1]) < 0.04 && s.y[0] < o.y[1] && s.y[1] > o.y[1] - 0.02); return o ? [[s.g, o.g]] : []; }); fl += pairs7.length;
  if (pairs7.length) for (const ps of ['idle', 'walk:44', 'walk:50', 'walk:56', 'walk:62', 'walk:68', 'walk:74', 'walk:80', 'walk:86', 'walk:92', 'walk:96']) { const M = bones(n, ps, P), W0 = skin(P, M), W1 = skin(Q, M); for (const [g, o] of pairs7) { const a = before(W0, g, o, 0.05, () => true), b = before(W1, g, o, 0.05, () => true); was7 = Math.max(was7, a); if (b > (ps === 'idle' ? 0.5 : 9)) f7.push(`${n} ${ps} ${b.toFixed(0)} % (was ${a.toFixed(0)})`); } }
  for (const ps of ['idle', 'walk:50', 'walk:62', 'walk:74', 'walk:86', 'walk:96']) { const M = bones(n, ps, P), W0 = skin(P, M), W1 = skin(Q, M); for (const g of pat) { const a = before(W0, g, cloth, 0.03, (N) => N[2] > 0), b = before(W1, g, cloth, 0.03, (N) => N[2] > 0); was6 = Math.max(was6, a); if (b > 12) f6.push(`${n} ${ps} ${b.toFixed(0)} % (was ${a.toFixed(0)})`); } }
}
check(`F6  no pocket under the cloth on the walk (${pk} pockets and flaps; before: up to ${was6.toFixed(0)} %)`, !f6.length && pk > 40, few(f6));
check(`F6  no flap under its own pocket, standing or walking (${fl} flaps; before: up to ${was7.toFixed(0)} %)`, !f7.length && fl > 20, few(f7));
// ---- F7
{
  const n = 'ztri4', P = load(n), Q = F.fit2312(P, n, CH.LOOKS[n], ALL), A = num(CH.LOOKS[n].apron), count = (X, k) => { const l = []; for (let t = 0; t < X.pos.length / 9; t++) if (tint(X, t, A, k)) l.push(t); return l; };
  const sets = (X) => ({ face: count(X, 1).filter((t) => X.nrm[t * 9 + 2] > 0.4 && X.pos[t * 9 + 1] < 1.2), hem: count(X, 0.75).filter((t) => X.pos[t * 9 + 1] < 0.45), body: [...Array(X.pos.length / 9).keys()].filter((t) => /^(hip|knee|torso|foot)/.test(main(X, t)) && X.pos[t * 9 + 1] < 1 && ![1, 0.9, 0.88, 0.85, 0.8, 0.75].some((k) => tint(X, t, A, k))) });
  const tris = (W, l) => l.map((t) => { const q = [0, 1, 2].map((k) => [W[(t * 3 + k) * 3], W[(t * 3 + k) * 3 + 1], W[(t * 3 + k) * 3 + 2]]); return [q[0], q[1].map((x, i) => x - q[0][i]), q[2].map((x, i) => x - q[0][i])]; });
  const hit = (o, d, B, far) => B.some(([T, e, f]) => { const q = [d[1] * f[2] - d[2] * f[1], d[2] * f[0] - d[0] * f[2], d[0] * f[1] - d[1] * f[0]], D = e[0] * q[0] + e[1] * q[1] + e[2] * q[2]; if (Math.abs(D) < 1e-12) return false; const m = [0, 1, 2].map((k) => o[k] - T[k]), u = (m[0] * q[0] + m[1] * q[1] + m[2] * q[2]) / D; if (u < 0 || u > 1) return false; const g = [m[1] * e[2] - m[2] * e[1], m[2] * e[0] - m[0] * e[2], m[0] * e[1] - m[1] * e[0]], v = (d[0] * g[0] + d[1] * g[1] + d[2] * g[2]) / D; if (v < 0 || u + v > 1) return false; const k = (f[0] * g[0] + f[1] * g[1] + f[2] * g[2]) / D; return k > 0 && k < far; });
  const spots = (N) => { const l = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= N - i; j++) l.push([0.004 + 0.99 * i / N, 0.004 + 0.985 * j / N]); return l.filter(([a, b]) => a + b <= 1); }, FINE = spots(12), at = ([T, e, f], [a, b], d) => [0, 1, 2].map((k) => T[k] + e[k] * a + f[k] * b + d[k] * 2e-4);
  const string = (X) => count(X, 0.85).filter((t) => [0, 1, 2].every((k) => { const y = X.pos[t * 9 + k * 3 + 1]; return y > 0.7 && y < 0.73; }) && Math.min(...[0, 1, 2].map((k) => Math.abs(X.pos[t * 9 + k * 3]))) > 0.045), belly = (X) => sets(X).body.filter((t) => X.pos[t * 9 + 1] > 0.55);
  const view = [-0.87, -0.45, 0, 0.45, 0.87].map((a) => [Math.sin(a) * 0.99, 0.14, Math.cos(a) * 0.99]), res = {};
  for (const [w, X] of [['was', P], ['is', Q]]) {
    const S = sets(X), S5 = string(X), S6 = belly(X); let hip = [0, ''], off = [0, ''], str = [0, ''];
    for (let f = 40; f <= 103; f += w === 'is' ? 3 : 9) {
      const W = skin(X, bones(n, 'walk:' + f, X)), B = tris(W, S.body), C = tris(W, S.face), H = tris(W, S.hem);
      { const Y = tris(W, S6); let a = 0, c = 0; for (const T of tris(W, S5)) { const [, e, g] = T, m = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]], l = Math.hypot(...m); if (l < 1e-9) continue; const d = m.map((q) => q / l); for (const q of spots(5)) { a += l; if (hit(at(T, q, d), d, Y, 0.05)) c += l; } } if (100 * c / a > str[0]) str = [100 * c / a, 'walk:' + f]; }
      for (const d of view) { let a = 0, h = 0; for (const T of C) { const e = T[1], g = T[2], c = (e[1] * g[2] - e[2] * g[1]) * d[0] + (e[2] * g[0] - e[0] * g[2]) * d[1] + (e[0] * g[1] - e[1] * g[0]) * d[2]; if (c <= 1e-9) continue; for (const q of FINE) { a += c; if (hit(at(T, q, d), d, B, 0.05)) h += c; } } if (100 * h / a > hip[0]) hip = [100 * h / a, 'walk:' + f]; }
      // (the band's corners and the middles of its edges: how far from the nearest place of the apron)
      const G = spots(20).flatMap((q) => C.map((T) => at(T, q, [0, 0, 0]))); for (const T of H) for (const q of [[0, 0], [1, 0], [0, 1], [0.5, 0], [0, 0.5], [0.5, 0.5]]) { const p = at(T, q, [0, 0, 0]); let m = 9; for (const g of G) m = Math.min(m, Math.hypot(g[0] - p[0], g[1] - p[1], g[2] - p[2])); if (m * 1000 > off[0]) off = [m * 1000, 'walk:' + f]; }
    }
    res[w] = { hip, off, str, hem: S.hem.length, string: S5.length };
  }
  check(`F7  no hip and no leg before Dusa's apron as the player sees it, the whole stride (before: up to ${res.was.hip[0].toFixed(0)} %)`, res.is.hip[0] <= 0.1, `${res.is.hip[0].toFixed(2)} % ${res.is.hip[1]}`);
  check('F7  its string lies on the belt, all of it to be seen at the sides', res.is.string >= 8 && res.is.str[0] <= 1, `${res.is.string} triangles, ${res.is.str[0].toFixed(1)} % ${res.is.str[1]}`);
  check(`F7  the band at its foot lies on it (before: up to ${res.was.off[0].toFixed(0)} mm off it)`, res.is.off[0] <= 15 && res.is.hem === 4, `${res.is.off[0].toFixed(0)} mm ${res.is.off[1]}`);
}
// ---- F4
const f4 = []; let was4 = 0, pairs = 0;
for (const n of NAMES) {
  const L = CH.LOOKS[n]; if (!L.glasses || L.race !== 'bunny') continue; const P = load(n), Q = F.fit2312(P, n, L, ALL), rim = [], head = [];
  for (let t = 0; t < P.pos.length / 9; t++) if (main(P, t) === 'head') (ink(P, t * 3) === 0x2a2a30 ? rim : head).push(t);
  if (!rim.length) continue; pairs++;
  const z = P.eyes[0].pivot[2] - 0.03, fore = rim.filter((t) => Math.min(P.pos[t * 9 + 2], P.pos[t * 9 + 5], P.pos[t * 9 + 8]) > z);
  // (a cord's own far side lies on the face: only what looks forward counts; its arms go in at the sides of the head)
  const [x0, x1] = [P, Q].map((R) => before(R.pos, fore, head, 0.15, (N) => N[2] > 0.5)); was4 = Math.max(was4, x0); if (x1 > 6) f4.push(`${n} ${x1.toFixed(0)} %`);
}
check(`F4  a Rabbibunny's glasses stand before the face (${pairs} looks; before: up to ${was4.toFixed(0)} % inside it)`, !f4.length && pairs >= 3 && was4 > 10, few(f4));
// ---- F5
const f5 = []; for (const n of NAMES) { const r = CH.createCharacter(n), g = r.j.eyes?.[0]?.children?.[0]?.geometry; if (!g) continue; const has = !!g.attributes.lbaEye, pair = ['twinsen', 'twinsen_fig', 'zoe'].includes(n); if (has === pair) f5.push(n + (has ? ' marked' : ' not marked')); }
const body = 'vec3 lbaRamp(vec3 base, vec3 n) {\n  float t = 1.0;\n  return base;\n}', sh = { vertexShader: '#include <common>\n#include <begin_vertex>', fragmentShader: body };
F.shaderEyes(sh); const rest = sh.fragmentShader.replace('varying float vLbaEye;\n', '').replace(/\n {2}if \(vLbaEye > 0\.5\) \{[\s\S]*?\n {2}\}/, '');
// ---- F8: the narrow strips down a robe's front (old Tim's grey speck was the end of one): found without the step's help
{ const f8 = [], took = []; let was8 = 0;
  for (const n of NAMES) {
    const P = load(n), Q = F.fit2312(P, n, CH.LOOKS[n], { seams: true }); if (Q === P) continue; took.push(n);
    const part = []; let far = 0; for (let t = 0; t < P.pos.length / 9; t++) { let d = 0; for (let k = 0; k < 9; k++) d = Math.max(d, Math.abs(P.pos[t * 9 + k] - Q.pos[t * 9 + k])); if (d) far = Math.max(far, d); }
    // (the whole strip: every triangle of its colour within its box, moved or not)
    const v0 = P.pos.findIndex((x, i) => x !== Q.pos[i]), t0 = Math.floor(v0 / 9), c = ink(P, t0 * 3), x0 = P.pos[t0 * 9]; for (let t = 0; t < P.pos.length / 9; t++) if (ink(P, t * 3) === c && [0, 3, 6].every((k) => Math.abs(P.pos[t * 9 + k] - x0) < 0.03) && P.pos[t * 9 + 2] > 0.05) part.push(t);
    const inPart = new Set(part), cloth = []; for (let t = 0; t < P.pos.length / 9; t++) if (!inPart.has(t) && /^(hips|torso|skirt)/.test(main(P, t))) cloth.push(t);
    for (const ps of ['idle', 'talk:50', 'talk:80', 'walk:44', 'walk:62', 'walk:90']) {
      const M = bones(n, ps, P), [a, b] = [P, Q].map((X) => before(skin(X, M), part, cloth, 0.03, (q) => q[2] > 0.5)); was8 = Math.max(was8, a);
      if (b > a + 0.1 || b > 3) f8.push(`${n} ${ps} ${a.toFixed(0)} -> ${b.toFixed(0)} %`);
    }
    if (far > 0.0141) f8.push(`${n} moved ${(far * 1000).toFixed(0)} mm`);
  }
  check(`F8  no side seam under the robe, standing, talking or walking (${took.join(' ')}; before: up to ${was8.toFixed(0)} %)`, !f8.length && took.includes('lharElder') && took.length < 8, few(f8)); }
// F9: the rim of Dusa's belt under her apron, the seven frames of the step where it grazed through: every belt and coat triangle there
// in 66 spots, how far before the apron's surface (m), at least a millimetre behind it now
{ const n = 'ztri4', P = F.fit2312(load(n), n, CH.LOOKS[n], ALL), A = num(CH.LOOKS[n].apron), face = [], under = [], S = []; let most = -1, at = '';
  for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10 - i; j++) S.push([i / 10, j / 10, 1 - (i + j) / 10]);
  for (let t = 0; t < P.pos.length / 9; t++) { const y = ringY(P, t); if (ink(P, t * 3) === A && P.nrm[t * 9 + 2] > 0.3) face.push(t); else if (![1, 0.9, 0.88, 0.85, 0.8, 0.75].some((k) => tint(P, t, A, k)) && /^(hip|knee|skirt|torso)/.test(main(P, t)) && Math.max(...y) > 0.55 && Math.min(...y) < 0.85 && Math.max(P.pos[t * 9 + 2], P.pos[t * 9 + 5], P.pos[t * 9 + 8]) > 0.03) under.push(t); }
  for (let f = 62; f <= 68; f++) { const W = skin(P, bones(n, 'walk:' + f, P)), T = face.map((t) => tri(W, t));
    for (const u of under) { const [p, q, r] = tri(W, u); for (const [i, j, k] of S) { const o = [0, 1, 2].map((c) => p[c] * i + q[c] * j + r[c] * k);
      for (const [a, b, c] of T) { const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(d) < 1e-10) continue; const s = ((b[1] - c[1]) * (o[0] - c[0]) + (c[0] - b[0]) * (o[1] - c[1])) / d, w = ((c[1] - a[1]) * (o[0] - c[0]) + (a[0] - c[0]) * (o[1] - c[1])) / d; if (s < 0 || w < 0 || s + w > 1) continue; const D = o[2] - (s * a[2] + w * b[2] + (1 - s - w) * c[2]); if (D < 0.04 && D > most) { most = D; at = 'walk:' + f; } } } } }
  check("F9  the belt's rim stays under Dusa's apron through the step", most < -0.001 && most > -0.02 && face.length >= 12 && under.length > 40, `${(most * 1000).toFixed(1)} mm ${at}`); }
check("F5  the eyes' mark on all but Twinsen's and Zoé's, and the old light without it", !f5.length && rest === body && sh.fragmentShader !== body, few(f5) + (rest === body ? '' : ' shader'));
console.warn = warn;
console.log(`the step: ${F.FIT2312.ms.toFixed(0)} ms in all here`);
console.log(bad ? `fit2312: FAIL (${bad})` : 'fit2312: PASS'); console.log(`VERDICT: ${bad ? 'FAIL' : 'PASS'}`); process.exit(bad ? 1 : 0);
