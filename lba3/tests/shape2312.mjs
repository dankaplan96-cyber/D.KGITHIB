// CHARROUND-2312, the shapes the owner chose from the trial pictures (src/game/shape2312.js). In node, on every model file, no browser.
//   S1  only the models named are changed; same triangles, colours, bones; Twinsen's and Zoé's are never touched; ?charround2312=old-<part>: as loaded
//   H1  the hair: no spike is left on a crown; H2 the eyes are free from the talk's and the street's cameras; H3 no hair through a hat;
//   H4  less scalp comes through the hair than did before
//   B1  the wizards' beard is one: its top reaches the whiskers on the cheeks; B2 the mouth is no more hidden by it than before
//   R1  the Esmers' robe goes with the legs: walking, running, sitting far less of a leg stands outside it; standing none does
//   node tests/shape2312.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as mod from 'node:module';
const ROOT = fileURLToPath(new URL('../', import.meta.url)).replace(/\\/g, '/');
if (!mod.registerHooks) { console.log('SKIP  this node has no module hooks'); process.exit(0); }
const V3 = new URL('../vendor/three/', import.meta.url).href;
mod.registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: V3 + 'build/three.module.min.js', shortCircuit: true } : s.startsWith('three/addons/') ? { url: V3 + 'addons/' + s.slice(13), shortCircuit: true } : next(s, c)) });
globalThis.fetch = async (u) => { const f = ROOT + String(u).replace(/^\.\//, '').replace(/^.*?assets\//, 'assets/').split('?')[0]; if (!existsSync(f)) return { ok: false, status: 404, json: async () => null, text: async () => '' }; const b = readFileSync(f, 'utf8'); return { ok: true, status: 200, json: async () => JSON.parse(b), text: async () => b }; };
console.warn = () => {};
const THREE = await import('three'), CH = await import('../src/game/characters.js'), { shape2312, SHAPE2312 } = await import('../src/game/shape2312.js');
let bad = 0; const check = (n, ok, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  [' + info + ']' : ''}`); };
const HAIR = ['archivist', 'dallan', 'farmerA_b', 'lharMan', 'p68Brannoc', 'p68Edrin'], NAMED = { hair: HAIR, beard: ['bersimon', 'magus'], robe: 'clerk clerk_b councilChair esmerKid1 esmerKid2 esmerW1 esmerW2 keeper keeper_b keeper_c nara nara_b nara_c nara_d oku oku_b oku_c oku_d p68Esmer xil xil_b xil_c'.split(' ') };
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
  if (P.pos.length !== P0.pos.length || !same(P.col, P0.col) || !same(P.bones, P0.bones) || (!NAMED.robe.includes(n) && (!same(P.si, P0.si) || !same(P.sw, P0.sw))) || P.sw.some((x, i) => i % 4 === 0 && Math.abs(x + P.sw[i + 1] + P.sw[i + 2] + P.sw[i + 3] - P0.sw[i] - P0.sw[i + 1] - P0.sw[i + 2] - P0.sw[i + 3]) > 1e-4) || P.pos.some((x) => !Number.isFinite(x)) || P.nrm.some((x) => !Number.isFinite(x))) odd.push(n + ': more than its places changed');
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
{ // the robe, in the poses of the game's own rig: rays from each piece of a leg above the hem, straight out; the leg is outside where none meets the robe
  const WHO = ['oku', 'nara', 'esmerKid1'], POSES = { idle: ['idle:40'], walk: ['walk:44', 'walk:52', 'walk:60', 'walk:80', 'walk:92'], run: ['run:52', 'run:60', 'run:68', 'run:92'], sit: ['sit:60'] }, LIMIT = { idle: 0.1, walk: 8, run: 12, sit: 60 };
  await CH.preloadCharacters(); await CH.loadPolys(WHO);
  const lead = (P, t) => { const m = {}; for (let v = t * 3; v < t * 3 + 3; v++) for (let k = 0; k < 4; k++) { const b = P.bones[P.si[v * 4 + k]]; m[b] = (m[b] || 0) + P.sw[v * 4 + k]; } return Object.entries(m).sort((a, b) => b[1] - a[1])[0][0]; };
  const skin = (P, look, ps) => {
    const r = CH.createCharacter(look), mr = Math.random, [a, f] = ps.split(':'); let q = 7; Math.random = () => ((q = (q * 16807) % 2147483647) / 2147483647);
    r.blinkT = 99; r.fidgetT = 99; r.play(a); for (let i = 0; i < +f; i++) r.update(1 / 60, a === 'walk' ? 1 : a === 'run' ? 3.4 : 0); Math.random = mr;
    r.root.updateMatrixWorld(true); r.mesh.skeleton.update();
    const S = r.mesh.skeleton, E = P.bones.map((b) => { const i = S.bones.findIndex((x) => x.name === b); return new THREE.Matrix4().multiplyMatrices(S.bones[i].matrixWorld, S.boneInverses[i]).elements; }), W = new Array(P.pos.length).fill(0);
    for (let v = 0; v < P.pos.length / 3; v++) for (let k = 0; k < 4; k++) { const w = P.sw[v * 4 + k]; if (!w) continue; const e = E[P.si[v * 4 + k]], p = at(P, v); for (let i = 0; i < 3; i++) W[v * 3 + i] += w * (e[i] * p[0] + e[4 + i] * p[1] + e[8 + i] * p[2] + e[12 + i]); }
    return (t) => [0, 1, 2].map((k) => [W[t * 9 + k * 3], W[t * 9 + k * 3 + 1], W[t * 9 + k * 3 + 2]]);
  };
  const out = [];
  for (const n of WHO) for (const [a, list] of Object.entries(POSES)) {
    const [P0] = M[n], leg = [], robe = []; for (let t = 0; t < P0.pos.length / 9; t++) { const b = lead(P0, t), y = P0.pos[t * 9 + 1]; if (/^(knee|hip[LR])/.test(b) && y > 0.3) leg.push(t); else if (b === 'hips' && y < 1.3) robe.push(t); }
    const worst = M[n].map((P) => Math.max(...list.map((ps) => {
      const T = skin(P, n, ps), R = robe.map(T), foot = Math.min(...R.flat().map((p) => p[1])), mid = [0, 2].map((i) => R.reduce((s, q) => s + q[0][i], 0) / R.length); let all = 0, o = 0;
      for (const t of leg) { const q = T(t), c = [0, 1, 2].map((i) => (q[0][i] + q[1][i] + q[2][i]) / 3); if (c[1] < foot + 0.05) continue; all++; const d = [c[0] - mid[0], 0, c[2] - mid[1]], l = Math.hypot(...d) || 1; if (hit(c, d.map((x) => x / l), R) === Infinity) o++; }
      return (100 * o) / (all || 1);
    })));
    out.push([n, a, worst[0], worst[1], worst[1] <= LIMIT[a] && worst[1] <= worst[0]]);
  }
  check('R1  the robe goes with the legs', out.every((r) => r[4]), out.map(([n, a, w, v, ok]) => `${ok ? '' : '! '}${n} ${a} ${w.toFixed(0)} -> ${v.toFixed(0)} %`).join(', '));
}
console.log(`(the step: ${SHAPE2312.ms.toFixed(1)} ms for all of them)`);
console.log(`VERDICT: ${bad ? 'FAIL' : 'PASS'}`); process.exit(bad ? 1 : 0);
