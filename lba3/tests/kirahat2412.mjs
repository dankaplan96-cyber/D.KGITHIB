// KIRAHAT-2412 (row 495, src/game/caps2312.js): Kira's straw hat sits on the head, its brim where it ends. In node, no browser, a second.
//   H1  nothing of the hat hangs under the brim, the crown stands on it, the ribbon goes round the crown clear of it
//   H2  no head and no hair comes through the crown; the head and its hair as they were, only the ponytail's root tied under the brim
//   H3  brows and eyes free of the brim from the talk's camera (0.32 rad down, to 0.75 aside: further round the far brow is behind her
//       own forehead) with the 0.07 her head goes down in talk, and from the street's (0.42) ahead of her
//   H4  lighter, every other array in step; the other straw hats (Odo's farmerA, archivist_b, desertkid_b) as they were; ?kirahat=old: as loaded
//   node tests/kirahat2412.mjs
import { readFileSync } from 'node:fs';
import * as mod from 'node:module';
if (!mod.registerHooks) { console.log('SKIP  this node has no module hooks'); process.exit(0); }
const V3 = new URL('../vendor/three/', import.meta.url).href, load = (n) => JSON.parse(readFileSync(new URL(`../assets/poly/${n}.json`, import.meta.url), 'utf8'));
mod.registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: V3 + 'build/three.module.min.js', shortCircuit: true } : s.startsWith('three/addons/') ? { url: V3 + 'addons/' + s.slice(13), shortCircuit: true } : next(s, c)) });
let bad = 0; const check = (n, ok, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  [' + info + ']' : ''}`); }, cm = (x) => (x * 100).toFixed(1) + ' cm';
const { caps2312 } = await import('../src/game/caps2312.js'), P0 = load('kira'), P = caps2312(P0, 'kira'), HAT = 'e8d090', TIE = '7f724f', hb = P.bones.indexOf('head');
const ink = (Q, v) => [0, 1, 2].map((k) => Q.col[v * 3 + k].toString(16).padStart(2, '0')).join(''), at = (Q, v) => [Q.pos[v * 3], Q.pos[v * 3 + 1], Q.pos[v * 3 + 2]];
const tails = ['tail0', 'tail1', 'tail2'].map((b) => P.bones.indexOf(b)), hat = [], tie = [], rest = [], tail = []; for (let v = 0; v < P.pos.length / 3; v++) { const c = ink(P, v), h = P.si[v * 4] === hb; (h && c === HAT ? hat : h && c === TIE ? tie : rest).push(at(P, v)); if (tails.includes(P.si[v * 4])) tail.push(at(P, v)); }
// the brim: the farthest corners from the hat's axis; its plane through them
const far = (A) => { const m = [0, 1, 2].map((k) => (Math.max(...A.map((p) => p[k])) + Math.min(...A.map((p) => p[k]))) / 2); return A.filter((p) => Math.hypot(...p.map((x, k) => x - m[k])) > 0.28); };
const brim = far(hat), crown = hat.filter((p) => !brim.includes(p)), mid = [0, 1, 2].map((k) => (Math.max(...brim.map((p) => p[k])) + Math.min(...brim.map((p) => p[k]))) / 2);
const mean = (k) => brim.reduce((t, p) => t + p[k], 0) / brim.length, ym = mean(1), zm = mean(2), tilt = Math.atan(brim.reduce((t, p) => t + (p[1] - ym) * (p[2] - zm), 0) / brim.reduce((t, p) => t + (p[2] - zm) ** 2, 0)), c = Math.cos(tilt), s = Math.sin(tilt);
const own = (p) => { const y = p[1] - mid[1], z = p[2] - mid[2]; return [p[0], y * c - z * s, z * c + y * s]; };   // (in the hat's frame: how high over the brim's middle)
const C = crown.map(own), low = Math.min(...C.map((p) => p[1])), rows = [...new Set(C.map((p) => Math.round(p[1] * 1e3)))].sort((a, b) => a - b).map((h) => { const R = C.filter((p) => Math.round(p[1] * 1e3) === h).map((p) => Math.hypot(p[0], p[2])); return [h / 1e3, Math.min(...R) * Math.cos(Math.PI / 16), Math.max(...R)]; });
const wide = (h, k) => { for (let i = 1; i < rows.length; i++) if (h <= rows[i][0]) { const [a, b] = [rows[i - 1], rows[i]]; return a[k] + (b[k] - a[k]) * Math.max(0, (h - a[0]) / (b[0] - a[0])); } return 0; };
const T = tie.map(own), mids = []; for (let i = 0; i < T.length; i += 3) for (let k = 0; k < 3; k++) { const a = T[i + k], b = T[i + ((k + 1) % 3)]; mids.push(a.map((x, q) => (x + b[q]) / 2)); }
const across = Math.max(...C.map((p) => Math.abs(p[0]))), along = Math.max(...C.map((p) => Math.abs(p[2]))) / across, gap = Math.min(...[...T, ...mids].map((p) => (1 - wide(p[1], 2) / along / Math.hypot(p[0], p[2] / along)) * Math.hypot(p[0], p[2])));   // (the crown is a little longer than wide)
check('H1  nothing under the brim, the crown on it, the ribbon round the crown', brim.length + crown.length === hat.length && low > -0.007 && Math.min(...T.map((p) => p[1])) > 0 && gap > 0, `the lowest of the crown ${cm(low)} from the brim's middle, the ribbon clear by ${cm(gap)}, ${tie.length / 3} triangles of it`);
const over = rest.map(own).filter((p) => p[1] > 0.006), out = Math.max(...over.map((p) => Math.hypot(p[0], p[2]) - wide(p[1] - low, 1)));
let moved = 0; { const K = new Set(); for (let v = 0; v < P0.pos.length / 3; v++) K.add(at(P0, v).join()); const Q = new Set(tail.map((p) => p.join())); for (const p of rest) if (!K.has(p.join()) && !Q.has(p.join())) moved++; }
const root = Math.max(...tail.map((p) => own(p)[1]));
check('H2  no head and no hair through the crown, the ponytail tied under the brim', out < 0 && !moved && root < -0.01, `the nearest ${cm(-out)} inside it, ${moved} corners of the head moved, the ponytail from ${cm(-root)} under the brim's middle`);
// a line from a point up toward a camera: how far under the brim it leaves the hat's circle
const RB = Math.max(...brim.map((p) => Math.hypot(...p.map((x, k) => x - mid[k])))), free = (p) => { let w = 9; for (const [look, ...S] of [[0.39, 0, 0.35, 0.62, 0.75], [0.42, 0, 0.35]]) for (const yaw of [...S, ...S.map((x) => -x)]) { for (let d = 0; d < 0.5; d += 0.004) { const q = own([p[0] + Math.sin(yaw) * d, p[1] + d * Math.tan(look), p[2] + Math.cos(yaw) * d]); if (Math.hypot(q[0], q[2]) > RB) break; w = Math.min(w, -0.006 - q[1]); } } return w; };
const brow = []; for (let v = 0; v < P.pos.length / 3; v++) { const p = at(P, v); if (P.si[v * 4] === hb && ink(P, v) === '5a3a1a' && p[2] > 0.1 && p[1] > 1.94) brow.push(p); }
const eye = P.eyes.map((e) => [e.pivot[0], e.pivot[1] + 0.045, e.pivot[2]]), least = (A) => Math.min(...A.map(free));
check('H3  brows and eyes free of the brim', brow.length > 10 && least(brow) > 0.002 && least(eye) > 0.02, `at the least the brows by ${cm(least(brow))}, the eyes by ${cm(least(eye))}`);
const n = P.pos.length / 9, step = [P.nrm.length / 9, P.col.length / 9, P.si.length / 12, P.sw.length / 12].every((x) => x === n);
globalThis.location = { search: '?kirahat=old' }; const old = await import('../src/game/caps2312.js?old');
globalThis.location = { search: '?strawhats=old' }; const own2 = await import('../src/game/caps2312.js?own'), same = ['farmerA', 'archivist_b', 'desertkid_b'].filter((k) => { const J = load(k); return own2.caps2312(J, k) !== J; });   // (STRAWHATS-2412: theirs are a step of their own, tests/strawhats2412.mjs)
check('H4  lighter, the other straw hats untouched, the switch', step && P.tris - P0.tris === n - P0.pos.length / 9 && n < P0.pos.length / 9 && !same.length && old.caps2312(P0, 'kira') === P0, `${P0.pos.length / 9} -> ${n} triangles`);
console.log(`kirahat2412: ${bad ? 'FAIL' : 'PASS'}`); process.exit(bad ? 1 : 0);
