// CHARROUND-2312, the shapes the owner chose from the trial pictures (src/game/shape2312.js). In node, on every model file, no browser.
//   S1  only the models named are changed; same triangles, colours, bones; Twinsen's and Zoé's are never touched; ?charround2312=old-<part>: as loaded
//   H1  the hair: no spike is left on a crown; H2 the eyes are free from the talk's and the street's cameras; H3 no hair through a hat;
//   H4  less scalp comes through the hair than did before
//   B1  the wizards' beard is one: its top reaches the whiskers on the cheeks; B2 the mouth is no more hidden by it than before
//   node tests/shape2312.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as mod from 'node:module';
const ROOT = fileURLToPath(new URL('../', import.meta.url)).replace(/\\/g, '/');
if (!mod.registerHooks) { console.log('SKIP  this node has no module hooks'); process.exit(0); }
const V3 = new URL('../vendor/three/', import.meta.url).href;
mod.registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: V3 + 'build/three.module.min.js', shortCircuit: true } : s.startsWith('three/addons/') ? { url: V3 + 'addons/' + s.slice(13), shortCircuit: true } : next(s, c)) });
const CH = await import('../src/game/characters.js'), { shape2312, SHAPE2312 } = await import('../src/game/shape2312.js');
let bad = 0; const check = (n, ok, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  [' + info + ']' : ''}`); };
const HAIR = ['archivist', 'dallan', 'farmerA_b', 'lharMan', 'p68Brannoc', 'p68Edrin'], NAMED = { hair: HAIR, beard: ['bersimon', 'magus'] };
const files = new Set(readdirSync(ROOT + 'assets/poly').filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)));
const M = {}, same = (a, b) => a === b || (a.length === b.length && a.every((x, i) => x === b[i]));
const odd = [], changed = Object.fromEntries(Object.keys(NAMED).map((k) => [k, []])), only = (k) => ({ ...SHAPE2312, ...Object.fromEntries(Object.keys(NAMED).map((q) => [q, q === k])) });
for (const n of Object.keys(CH.LOOKS)) {
  if (!files.has(n)) continue;
  const P0 = JSON.parse(readFileSync(`${ROOT}assets/poly/${n}.json`, 'utf8')); if (!P0?.si) continue;
  const was = P0.pos.slice(), P = shape2312(P0, n, CH.LOOKS[n]);
  if (!same(was, P0.pos)) odd.push(n + ': the file\'s own arrays changed');
  if (shape2312(P0, n, CH.LOOKS[n], only('none')) !== P0) odd.push(n + ': changed with its switch off');
  if (P === P0) continue;
  for (const k in NAMED) if (shape2312(P0, n, CH.LOOKS[n], only(k)) !== P0) changed[k].push(n);
  M[n] = [P0, P];
  if (P.pos.length !== P0.pos.length || !same(P.col, P0.col) || !same(P.bones, P0.bones) || !same(P.si, P0.si) || !same(P.sw, P0.sw) || P.pos.some((x) => !Number.isFinite(x)) || P.nrm.some((x) => !Number.isFinite(x))) odd.push(n + ': more than its places changed');
}
check('S1  only those named, same triangles, colours, bones; as loaded with the switch', !odd.length && Object.entries(NAMED).every(([k, l]) => changed[k].sort().join() === l.join()), odd.join('; ') || Object.entries(changed).map(([k, l]) => `${k}: ${l.join(' ')}`).join('; '));
check('S1  Twinsen and Zoé as loaded', ['twinsen', 'twinsen_fig', 'zoe'].every((n) => { const P = { si: [], pos: [], col: [], sw: [], bones: [] }; return shape2312(P, n, { hairStyle: 'tuft', hair: '#000000' }) === P; }));

const ink = (P, v) => (P.col[v * 3] << 16) | (P.col[v * 3 + 1] << 8) | P.col[v * 3 + 2], hairOf = (n) => parseInt(CH.LOOKS[n].hair.slice(1), 16);
const at = (P, v) => [P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]], tris = (P, f) => { const T = []; for (let v = 0; v < P.pos.length / 3; v += 3) { const t = [at(P, v), at(P, v + 1), at(P, v + 2)]; if (f(ink(P, v), t)) T.push(t); } return T; };
const hit = (o, d, T) => {
  let best = Infinity;
  for (const [A, B, C] of T) {
    const a = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], b = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], p = [d[1] * b[2] - d[2] * b[1], d[2] * b[0] - d[0] * b[2], d[0] * b[1] - d[1] * b[0]], det = a[0] * p[0] + a[1] * p[1] + a[2] * p[2]; if (Math.abs(det) < 1e-12) continue;
    const s = [o[0] - A[0], o[1] - A[1], o[2] - A[2]], u = (s[0] * p[0] + s[1] * p[1] + s[2] * p[2]) / det; if (u < 0 || u > 1) continue;
    const q = [s[1] * a[2] - s[2] * a[1], s[2] * a[0] - s[0] * a[2], s[0] * a[1] - s[1] * a[0]], v = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / det; if (v < 0 || u + v > 1) continue;
    const t = (b[0] * q[0] + b[1] * q[1] + b[2] * q[2]) / det; if (t > 1e-6 && t < best) best = t;
  }
  return best;
};
const dir = (y, p) => [Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)];
const top = (P, n) => Math.max(...tris(P, (c) => c === hairOf(n)).flat().map((p) => p[1])), open = HAIR.filter((n) => n !== 'dallan');
check('H1  no spike on a crown', open.every((n) => top(M[n][1], n) < 2.14 && top(M[n][0], n) > 2.2), open.map((n) => `${n} ${top(M[n][0], n).toFixed(2)} -> ${top(M[n][1], n).toFixed(2)}`).join(', '));
const shut = [];
for (const n of HAIR) for (const e of M[n][1].eyes) {
  const T = tris(M[n][1], (c, t) => c === hairOf(n) && t.some((p) => p[1] > e.pivot[1] + 0.03));
  for (const y of [-0.62, -0.3, 0, 0.3, 0.62]) for (const p of [0.08, 0.2, 0.32, 0.42]) for (const dx of [-0.02, 0, 0.02]) if (hit([e.pivot[0] + dx, e.pivot[1], e.pivot[2] + 0.02], dir(y, p), T) < 1) shut.push(`${n} ${y} ${p}`);
}
check('H2  every eye free from the talk\'s and the street\'s cameras', !shut.length, shut.slice(0, 5).join('; '));
// parallel rays on the head from 24 sides and 5 heights: what is met first
function rays(P, over, under, box, gap) {
  let all = 0, through = 0;
  for (let y = 0; y < 24; y++) for (const p of [0, 0.2, 0.42, 0.8, 1.2]) {
    const a = (y * Math.PI) / 12, d = dir(a, p).map((q) => -q), r = [Math.cos(a), 0, -Math.sin(a)], u = [-Math.sin(a) * Math.sin(p), Math.cos(p), -Math.cos(a) * Math.sin(p)];
    for (let i = -8; i <= 8; i++) for (let j = -box; j <= box; j++) { const o = [0, 2.0, -0.02].map((c, k) => c + r[k] * i * 0.018 + u[k] * j * 0.018 - d[k] * 2), A = hit(o, d, over); if (A === Infinity) continue; all++; const B = hit(o, d, under); if (B < A && A - B < gap) through++; }
  }
  return (100 * through) / all;
}
const hat = (P, n) => rays(P, tris(P, (c, t) => c !== hairOf(n) && t.every((p) => p[1] > 2.09)), tris(P, (c, t) => c === hairOf(n) && t.some((p) => p[1] > 2.0)), 9, 0.4);
{ const [a, b] = [0, 1].map((i) => hat(M.dallan[i], 'dallan')); check('H3  no hair through Osk\'s helmet', b === 0 && a > 0, `${a.toFixed(1)} % -> ${b.toFixed(1)} %`); }
const scalp = (P, n) => rays(P, tris(P, (c, t) => c === hairOf(n) && t.some((p) => p[1] > 1.9)), tris(P, (c, t) => c !== hairOf(n) && t.some((p) => p[1] > 1.9)), 5, 0.02);
{ const R = open.slice(0, 2).map((n) => [n, scalp(M[n][0], n), scalp(M[n][1], n)]); check('H4  less scalp through the hair than before', R.every(([, a, b]) => b < a && b < 3), R.map(([n, a, b]) => `${n} ${a.toFixed(1)} % -> ${b.toFixed(1)} %`).join(', ')); }
{ // the beard: across the front at the height just under the whiskers' lower edge, how far out it goes; the whiskers' inner edge
  const R = NAMED.beard.map((n) => {
    const c = parseInt(CH.LOOKS[n].beard.slice(1), 16), gap = M[n].map((P) => { const T = tris(P, (q) => q === c), w = T.filter((t) => t.every((p) => p[2] < 0.13 && p[1] > 1.55)).flat(), b = T.filter((t) => t.every((p) => p[2] > 0.06) && !t.every((p) => p[2] < 0.13)).flat().filter((p) => p[1] > 1.6); let m = Infinity; for (const p of w) for (const q of b) m = Math.min(m, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])); return m; });
    const mouth = M[n].map((P) => { const T = tris(P, (q) => q === c); let k = 0; for (const m of P.mouths) for (const y of [-0.62, -0.3, 0, 0.3, 0.62]) for (const p of [0.08, 0.2, 0.32]) for (const dx of [-0.02, 0, 0.02]) if (hit([m.pivot[0] + dx, m.pivot[1], m.pivot[2] + 0.02], dir(y, p), T) < 1) k++; return k; });
    return [n, gap, mouth];
  });
  check('B1  one beard, to the whiskers', R.every(([, g]) => g[1] < 0.02 && g[0] > g[1]), R.map(([n, g]) => `${n} gap ${(g[0] * 100).toFixed(1)} -> ${(g[1] * 100).toFixed(1)} cm`).join(', '));
  check('B2  the mouth as free as before', R.every(([, , m]) => m[1] <= m[0]), R.map(([n, , m]) => `${n} ${m[0]} -> ${m[1]} of 45`).join(', '));
}
console.log(`(the step: ${SHAPE2312.ms.toFixed(1)} ms for all of them)`);
console.log(`VERDICT: ${bad ? 'FAIL' : 'PASS'}`); process.exit(bad ? 1 : 0);
