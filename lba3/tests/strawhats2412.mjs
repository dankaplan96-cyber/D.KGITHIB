// STRAWHATS-2412 (a trial, waiting for the owner; src/game/caps2312.js, twins2312.js): the farmer's straw hat (Odo's), the field archivist's
// and the desert child's sit on the head as Kira's does (tests/kirahat2412.mjs), and the two shapes that borrow one (farmerA_d, archivist_c)
// get it whole, with nothing cut away that shows. In node, no browser, a second.
//   T1  nothing under the brim, the ribbon clear of the crown       T2  no head and no hair through the crown, no hole in the head under the brim
//   T3  brows and eyes free (the talk's 0.32 rad and 0.07 of a nod, to 0.75 aside; the street's 0.42 ahead)
//   T4  lighter than with the hat as loaded; ?strawhats=old: as loaded
//   node tests/strawhats2412.mjs
import { readFileSync } from 'node:fs';
import * as mod from 'node:module';
if (!mod.registerHooks) { console.log('SKIP  this node has no module hooks'); process.exit(0); }
const V3 = new URL('../vendor/three/', import.meta.url).href, load = (n) => JSON.parse(readFileSync(new URL(`../assets/poly/${n}.json`, import.meta.url), 'utf8'));
mod.registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: V3 + 'build/three.module.min.js', shortCircuit: true } : s.startsWith('three/addons/') ? { url: V3 + 'addons/' + s.slice(13), shortCircuit: true } : next(s, c)) });
let bad = 0; const check = (n, ok, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  [' + info + ']' : ''}`); }, cm = (x) => (x * 100).toFixed(1) + ' cm';
const { caps2312 } = await import('../src/game/caps2312.js'), { wear2312 } = await import('../src/game/twins2312.js');
globalThis.location = { search: '?strawhats=old' }; const { caps2312: before } = await import('../src/game/caps2312.js?old');
const ink = (Q, v) => [0, 1, 2].map((k) => Q.col[v * 3 + k].toString(16).padStart(2, '0')).join(''), at = (Q, v) => [Q.pos[v * 3], Q.pos[v * 3 + 1], Q.pos[v * 3 + 2]], span = (A, k) => [Math.min(...A.map((p) => p[k])), Math.max(...A.map((p) => p[k]))];
const WHO = [['farmerA', null, 'e8d090', '7f724f', ['8a5a2a']], ['archivist_b', null, 'd8c490', '766b4f', ['6a5a4a']], ['desertkid_b', null, 'd8b860', '766534', ['2a1a10']], ['farmerA_d', 'farmerA', 'e8d090', '7f724f', ['5a3a1a', '5a3a1c']], ['archivist_c', 'archivist_b', 'd8c490', '766b4f', ['6a5a4a']]];
for (const [name, from, HAT, TIE, HAIR] of WHO) {
  const P0 = load(name), D0 = from && load(from), make = (f) => (from ? wear2312(P0, name, { [from]: f(D0, from) }, true) : f(P0, name)), P = make(caps2312), O = make(before), hb = P.bones.indexOf('head'), eyeY = P0.eyes[0].pivot[1];
  const hat = [], tie = [], rest = [], head = []; for (let v = 0; v < P.pos.length / 3; v++) { const c = ink(P, v), h = P.si[v * 4] === hb && at(P, v)[1] > eyeY - 0.1; (h && c === HAT ? hat : h && c === TIE ? tie : rest).push(at(P, v)); if (h && c !== HAT && c !== TIE) head.push(v); }
  if (hat.length < 600 || !tie.length) { check(`${name}: has its hat`, false, `${hat.length / 3} triangles`); continue; }
  const m0 = [0, 1, 2].map((k) => { const [a, b] = span(hat, k); return (a + b) / 2; }), brim = hat.filter((p) => Math.hypot(...p.map((x, k) => x - m0[k])) > 0.27), crown = hat.filter((p) => !brim.includes(p)), mid = [0, 1, 2].map((k) => { const [a, b] = span(brim, k); return (a + b) / 2; });
  const mean = (k) => brim.reduce((t, p) => t + p[k], 0) / brim.length, ym = mean(1), zm = mean(2), tilt = Math.atan(brim.reduce((t, p) => t + (p[1] - ym) * (p[2] - zm), 0) / brim.reduce((t, p) => t + (p[2] - zm) ** 2, 0)), c = Math.cos(tilt), s = Math.sin(tilt);
  const own = (p) => { const y = p[1] - mid[1], z = p[2] - mid[2]; return [p[0], y * c - z * s, z * c + y * s]; }, C = crown.map(own), low = Math.min(...C.map((p) => p[1]));
  const rows = [...new Set(C.map((p) => Math.round(p[1] * 1e3)))].sort((a, b) => a - b).map((h) => { const R = C.filter((p) => Math.round(p[1] * 1e3) === h).map((p) => Math.hypot(p[0], p[2])); return [h / 1e3, Math.min(...R) * Math.cos(Math.PI / 16), Math.max(...R)]; });
  const wide = (h, k) => { for (let i = 1; i < rows.length; i++) if (h <= rows[i][0]) { const [a, b] = [rows[i - 1], rows[i]]; return a[k] + (b[k] - a[k]) * Math.max(0, (h - a[0]) / (b[0] - a[0])); } return 0; };
  const T = tie.map(own), mids = []; for (let i = 0; i < T.length; i += 3) for (let k = 0; k < 3; k++) mids.push(T[i + k].map((x, q) => (x + T[i + ((k + 1) % 3)][q]) / 2));
  const along = Math.max(...C.map((p) => Math.abs(p[2]))) / Math.max(...C.map((p) => Math.abs(p[0]))), gap = Math.min(...[...T, ...mids].map((p) => (1 - wide(p[1], 2) / along / Math.hypot(p[0], p[2] / along)) * Math.hypot(p[0], p[2])));
  check(`T1  ${name}: nothing under the brim, the ribbon round the crown`, low > -0.007 && Math.min(...T.map((p) => p[1])) > 0 && gap > 0, `the crown's foot ${cm(low)} from the brim's middle, the ribbon clear by ${cm(gap)}`);
  const over = rest.map(own).filter((p) => p[1] > 0.006 && Math.hypot(p[0], p[2]) < 0.4), out = over.length ? Math.max(...over.map((p) => Math.hypot(p[0], p[2]) - wide(p[1] - low, 1))) : -1;
  // (the head's triangles that show under the brim are all there: those of the model's own whose lowest corner is under it)
  const count = (Q) => { let n = 0; for (let t = 0; t < Q.pos.length / 9; t++) { if (Q.si[t * 12] !== hb || [HAT, TIE].includes(ink(Q, t * 3))) continue; const q = [0, 1, 2].map((k) => at(Q, t * 3 + k)); if (q[0][1] > eyeY - 0.1 && Math.min(...q.map((p) => own(p)[1])) < 0) n++; } return n; };
  check(`T2  ${name}: nothing through the crown, the head whole under the brim`, out < 0 && count(P) === count(P0), `the nearest ${cm(-out)} inside; ${count(P)} of ${count(P0)} triangles of the head under it`);
  const RB = Math.max(...brim.map((p) => Math.hypot(...p.map((x, k) => x - mid[k])))), free = (p) => { let w = 9; for (const [look, ...S] of [[0.39, 0, 0.35, 0.62, 0.75], [0.42, 0, 0.35]]) for (const yaw of [...S, ...S.map((x) => -x)]) for (let d = 0; d < 0.5; d += 0.004) { const q = own([p[0] + Math.sin(yaw) * d, p[1] + d * Math.tan(look), p[2] + Math.cos(yaw) * d]); if (Math.hypot(q[0], q[2]) > RB) break; w = Math.min(w, -0.006 - q[1]); } return w; };
  const brow = head.filter((v) => HAIR.includes(ink(P, v))).map((v) => at(P, v)).filter((p) => p[2] > 0.1 && p[1] > eyeY + 0.03), eye = P0.eyes.map((e) => [e.pivot[0], e.pivot[1] + 0.045, e.pivot[2]]), least = (A) => Math.min(...A.map(free)), F = own([0, 0, 0]) && (mid[1] + (0.15 - mid[2]) * Math.tan(tilt) - 0.006 - Math.max(...brow.map((p) => p[1])));
  check(`T3  ${name}: brows and eyes free, no tall bare forehead`, brow.length > 10 && least(brow) > 0.002 && least(eye) > 0.02 && F < 0.07, `the brows by ${cm(least(brow))}, the eyes by ${cm(least(eye))}; ${cm(F)} of forehead over the brows`);
  const n = P.pos.length / 9; check(`T4  ${name}: lighter, the arrays in step, the switch`, n < O.pos.length / 9 && [P.nrm.length / 9, P.col.length / 9, P.si.length / 12, P.sw.length / 12].every((x) => x === n) && (from || O === P0), `${O.pos.length / 9} -> ${n} triangles`);
}
console.log(`strawhats2412: ${bad ? 'FAIL' : 'PASS'}`); process.exit(bad ? 1 : 0);
