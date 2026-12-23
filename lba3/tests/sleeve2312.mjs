// CHARROUND-2312, the sleeve's end (src/game/sleeve2312.js; the owner, 23.12: "fix the sleeves for everybody"): a sleeve that
// reaches the wrist opens round the hand and is dark inside, instead of a flat pale plate with a tiny hand in its middle.
// On the models themselves, no browser, a few seconds: every file in assets/poly that has such a sleeve.
//   S1  nothing added: triangles, corners, bones, weights, eyes and mouths as in the file, and the file's own arrays untouched
//   S2  no crack: corners that met still meet
//   S3  the inside is a hollow: its middle at least 2.5 cm up the sleeve, no triangle of it flat across the opening
//   S4  no gap and no end in sight: the wrist's inner end is above the hollow's middle, all round it
//   S5  the opening is never wider than it was; a Grobo's stays as wide; everyone else's is narrower
//   S6  the hand itself has not moved, but for the wrist's hidden end inside the sleeve
//   S7  the inside's tone is darker than the cloth and lighter than black, on a dark sleeve and on a light one
//   S8  Twinsen, Zoé, Arthur, the Francos, the Wannies and the rolled sleeves are left alone
//   S9  the Rabbibunnies made after HANDS-292 get the family's hands (their size about the wrist's crease)
//   node tests/sleeve2312.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { sleeve2312, lids, hollowTone, S2312 } from '../src/game/sleeve2312.js';
import { hands292, LATER_2312, MODELS_292, SCALE_292 } from '../src/game/hands292.js';
const DIR = fileURLToPath(new URL('../assets/poly/', import.meta.url));
let bad = 0;
const check = (n, ok, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  [' + info + ']' : ''}`); };
const few = (l) => (l.length ? l.slice(0, 5).join('; ') + (l.length > 5 ? ` … ${l.length}` : '') : '');
const at = (P, v) => [P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const F = { S1: [], S2: [], S3: [], S4: [], S5: [], S6: [], S7: [] }, done = [], left = [];
for (const f of readdirSync(DIR).filter((f) => f.endsWith('.json') && f !== 'index.json')) {
  const n = f.slice(0, -5), J = JSON.parse(readFileSync(DIR + f, 'utf8'));
  if (!J.pos || !J.bones) continue;
  const was = JSON.stringify([J.pos, J.nrm, J.col, J.si, J.sw]), P = sleeve2312(J, n);
  if (JSON.stringify([J.pos, J.nrm, J.col, J.si, J.sw]) !== was) F.S1.push(n + ' (the file changed)');
  if (P === J) { left.push(n); continue; }
  done.push(n);
  for (const k of ['pos', 'nrm', 'col']) if (P[k].length !== J[k].length || !P[k].every(Number.isFinite)) F.S1.push(`${n} ${k}`);
  for (const k of ['si', 'sw', 'bones', 'eyes', 'mouths', 'tris']) if (P[k] !== J[k]) F.S1.push(`${n} ${k}`);
  const met = new Map();
  for (let v = 0; v < J.pos.length / 3; v++) { const k = at(J, v).join(), p = at(P, v), q = met.get(k); if (!q) met.set(k, p); else if (dist(p, q) > 1e-5) { F.S2.push(`${n} ${(dist(p, q) * 1000).toFixed(2)} mm`); break; } }
  const st = S2312.stats[n], hollows = P.hollow;
  if (hollows.length !== Object.keys(st).filter((s) => s === 'L' || s === 'R').length) F.S3.push(n + ' sides');
  for (const { mid, rim } of hollows) {
    const side = at(P, mid[0])[0] > 0 ? 'L' : 'R', eb = J.bones.indexOf('el' + side), hb = J.bones.indexOf('hand' + side), c = at(P, mid[0]);
    const m = [0, 1, 2].map((i) => rim.reduce((s, v) => s + P.pos[v * 3 + i], 0) / rim.length), up = [0, 1, 2].map((i) => (c[i] - m[i]) / dist(c, m));
    if (dist(c, m) < 0.025) F.S3.push(`${n} ${side} ${(dist(c, m) * 100).toFixed(1)} cm deep`);
    if (lids(P, eb).some((l) => l.n[1] < -0.95 && l.mid.includes(mid[0]))) F.S3.push(`${n} ${side} still a plate`);
    // the wrist's inner end: the hand's topmost ring of corners up the sleeve (the ring leans a little, 1.5 cm covers it), and the hollow's middle inside their ring
    const hand = []; for (let v = 0; v < P.pos.length / 3; v++) if (J.si[v * 4] === hb && J.sw[v * 4] > 0.999) hand.push(v);
    const h = hand.map((v) => at(P, v).reduce((s, x, i) => s + (x - c[i]) * up[i], 0)), top = Math.max(...h), ring = hand.filter((v, i) => h[i] > top - 0.015).map((v) => at(P, v));
    if (top < 0.003) F.S4.push(`${n} ${side} ${(top * 1000).toFixed(1)} mm`);
    // (seen from the hollow's middle, no half circle without a corner of the wrist's end)
    const turn = ring.filter((p) => Math.hypot(p[0] - c[0], p[2] - c[2]) > 0.002).map((p) => Math.atan2(p[2] - c[2], p[0] - c[0])).sort((a, b) => a - b);
    const gap = Math.max(...turn.map((a, i) => (i ? a - turn[i - 1] : a - turn[turn.length - 1] + 2 * Math.PI))) * 180 / Math.PI;
    if (!(gap < 150)) F.S4.push(`${n} ${side} a gap of ${gap.toFixed(0)} degrees`);
    const moved = hand.filter((v) => dist(at(P, v), at(J, v)) > 1e-6), low = moved.filter((v) => { const p = at(J, v); return p.reduce((s, x, i) => s + (x - m[i]) * up[i], 0) < 0.005; });
    if (low.length) F.S6.push(`${n} ${side} ${low.length} corners of the hand`);
    const deep = hand.map((v) => J.pos[v * 3]), grobo = Math.max(...deep) - Math.min(...deep) > 0.06;   // (a Grobo's hand is 7.5 cm thick, the others' 4 to 6)
    const { was: w0, wide } = st[side];
    if (wide > w0 + 0.05 || (grobo ? wide < w0 : wide >= w0 && w0 > 14)) F.S5.push(`${n} ${side} ${w0} -> ${wide}`);
  }
  // the tone, on this model's own cloth and on a very dark and a very light one
  for (const cloth of [null, [0.012, 0.006, 0.014], [0.7, 0.6, 0.35]]) {
    const c = Float32Array.from(P.col, (x) => Math.pow(x / 255, 2.2)), { mid, rim } = hollows[0];
    if (cloth) for (const v of [...mid, ...rim]) for (let i = 0; i < 3; i++) c[v * 3 + i] = cloth[i];
    const C = [0, 1, 2].map((i) => c[mid[0] * 3 + i]), L = (v) => c[v * 3] + c[v * 3 + 1] + c[v * 3 + 2], l0 = C[0] + C[1] + C[2];
    hollowTone(c, P);
    const a = L(mid[0]) / l0, b = L(rim[0]) / l0;
    if (!(a > 0.02 && a < b && b < 0.75)) F.S7.push(`${n} ${a.toFixed(2)} ${b.toFixed(2)}`);
  }
}
console.log(`${done.length} models with such a sleeve, ${left.length} without; ${S2312.ms.toFixed(0)} ms in all`);
check('S1 nothing added, the files\' arrays untouched', !F.S1.length && done.length >= 50, few(F.S1));
check('S2 no crack', !F.S2.length, few(F.S2));
check('S3 a hollow at every opening', !F.S3.length, few(F.S3));
check('S4 the wrist runs up past the hollow, closed all round', !F.S4.length, few(F.S4));
check('S5 no opening wider, the Grobos\' as they were', !F.S5.length, few(F.S5));
check('S6 the hands where they were', !F.S6.length, few(F.S6));
check('S7 the inside darker than the cloth, never black', !F.S7.length, few(F.S7));
const keep = ['twinsen', 'zoe', 'arthur', 'nell', 'pippa', 'worker_b', 'worker_c', 'nara', 'oku', 'xil', 'clerk', 'keeper', 'zmole1', 'zmole2', 'sphero1', 'sphero2', 'farmerB'];
check('S8 Twinsen, Zoé, Arthur, the Francos, the Wannies, rolled sleeves left alone', keep.every((n) => left.includes(n)), few(keep.filter((n) => !left.includes(n))));
{
  const miss = [];
  for (const n of LATER_2312) {
    const J = JSON.parse(readFileSync(DIR + n + '.json', 'utf8')), hb = J.bones.indexOf('handL'), hand = [];
    for (let v = 0; v < J.pos.length / 3; v++) if (J.si[v * 4] === hb && J.sw[v * 4] > 0.999) hand.push(v);
    // (any bones will do here: the hand's own middle and a point 25 cm up its arm)
    const m = [0, 1, 2].map((i) => hand.reduce((s, v) => s + J.pos[v * 3 + i], 0) / hand.length), bones = {};
    for (const [s, x] of [['L', 1], ['R', -1]]) { bones['hand' + s] = { pos: [m[0] * x, m[1] + 0.05, m[2]] }; bones['el' + s] = { pos: [m[0] * x * 0.85, m[1] + 0.3, m[2]] }; }
    const P = hands292(J, n, bones), size = (Q) => Math.max(...hand.map((v) => Q.pos[v * 3 + 2])) - Math.min(...hand.map((v) => Q.pos[v * 3 + 2]));
    if (P === J || Math.abs(size(P) / size(J) - SCALE_292) > 0.02) miss.push(n);
  }
  check('S9 the later Rabbibunnies\' hands at the family\'s size', LATER_2312.length === 7 && !miss.length && !LATER_2312.some((n) => MODELS_292.includes(n)), few(miss));
}
console.log(bad ? `VERDICT: FAIL (${bad})` : 'VERDICT: PASS');
process.exit(bad ? 1 : 0);
