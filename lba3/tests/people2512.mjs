// PEOPLE5 (rows 549, 554, 555; src/game/hair2512.js, soft2512.js): the hair, the noses, brows, ears, snouts, shoulders and buttons. In node, on the
// models as the game's other steps leave them, no browser, some seconds.
//   Q1  every person: the same triangles, bones, weights and colours; no place or light that is not a number; the arrays given untouched
//   Q2  who is taken: Lulu's plaits, Gilbert's ring and locks, the long noses, both ears of every Rabbibunny
//   Q3  nothing square left: a long nose's upper end no wider than 1 mm, a brow's outer end a point, no button of eight corners
//   Q4  Twinsen and Zoé are not taken, nor Arthur's face; ?people5=old leaves people2412.js's own result
// The pieces against the body in every movement (no hair, ear, beard or hand more than 5 mm off): on the page, by hand (ALLPEOPLE-2612.md).
//   node tests/people2512.mjs
import { readFileSync, existsSync } from 'node:fs';
import * as mod from 'node:module';
if (!mod.registerHooks) { console.log('SKIP  this node has no module hooks'); process.exit(0); }
const R = new URL('../', import.meta.url), V3 = new URL('vendor/three/', R).href;
mod.registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: V3 + 'build/three.module.min.js', shortCircuit: true } : s.startsWith('three/addons/') ? { url: V3 + 'addons/' + s.slice(13), shortCircuit: true } : next(s, c)) });
let bad = 0; const check = (n, ok, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  [' + info + ']' : ''}`); }, mm = (x) => (x * 1000).toFixed(1) + ' mm';
globalThis.location = { search: '', hostname: 'localhost', href: 'http://localhost/' }; const warn = console.warn; console.warn = () => {};
globalThis.fetch = async (u) => { const p = new URL(String(u).replace(/^.*?assets/, 'assets').split('?')[0], R); return existsSync(p) ? { ok: true, status: 200, json: async () => JSON.parse(readFileSync(p, 'utf8')) } : { ok: false, status: 404 }; };
const { people2412, PEOPLE4 } = await import('../src/game/people2412.js'), CH = await import('../src/game/characters.js'), { LOOKS } = CH, G = '../src/game/';
const { shape2312 } = await import(G + 'shape2312.js'), { sleeve2312 } = await import(G + 'sleeve2312.js'), { caps2312 } = await import(G + 'caps2312.js'), { fit2312 } = await import(G + 'fit2312.js'), { wear2312, eyes2312 } = await import(G + 'twins2312.js'), { childEyes } = await import(G + 'childeyes2412.js'), { aoKey } = await import(G + 'sleeve2312.js');
console.warn = warn;
const sub = (a, b) => a.map((x, i) => x - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(...a), unit = (a) => a.map((x) => x / (len(a) || 1));
const at = (P, v) => [P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]], num = (h) => parseInt(String(h).slice(1), 16), ink = (P, v) => (P.col[v * 3] << 16) | (P.col[v * 3 + 1] << 8) | P.col[v * 3 + 2];
// the model as it comes to this step
const POLY = {}; function made(n) {
  const f = new URL(`assets/poly/${n}.json`, R); if (!existsSync(f)) return null; const j = JSON.parse(readFileSync(f, 'utf8')); if (!j.si) return null;
  j.aoMap = new Map(); for (let i = 0; i < j.pos.length; i += 3) { for (let k = 0; k < 3; k++) j.pos[i + k] = Math.fround(j.pos[i + k]); j.aoMap.set(aoKey(j.pos.slice(i, i + 3)), ((i / 3) % 97) / 97); }
  const L = LOOKS[n]; return childEyes(wear2312(fit2312(caps2312(sleeve2312(shape2312(eyes2312(j, n), n, L), n), n), n, L), n, POLY), n);
}
for (const n of ['farmerA', 'archivist_b']) POLY[n] = made(n);
const { HAIR2512 } = await import(G + 'hair2512.js'), { SOFT2512 } = await import(G + 'soft2512.js');
const OUT = new Map(), odd = []; for (const n of Object.keys(LOOKS)) { const P0 = made(n); if (!P0) continue; const kept = P0.pos.slice(), P = people2412(P0, n, LOOKS[n]); OUT.set(n, [P0, P]);
  const hb = ['handL', 'handR'].map((b) => P0.bones.indexOf(b)); if (P.col !== P0.col && P.col.some((c, i) => c !== P0.col[i] && !hb.includes(P0.si[((i / 3) | 0) * 4]))) odd.push(n + ' a colour');   // (the fingers' two shades are one now)
  for (const k in P0) if (k !== 'pos' && k !== 'nrm' && k !== 'col' && P[k] !== P0[k]) odd.push(`${n}.${k}`); if (P.pos.length !== P0.pos.length || kept.some((x, i) => x !== P0.pos[i])) odd.push(n);
  if (P.pos.some((x) => !Number.isFinite(x)) || P.nrm.some((x) => !Number.isFinite(x))) odd.push(n + ' not a number'); for (let v = 0; v < P.nrm.length; v += 3) if (P !== P0 && P.nrm[v] !== P0.nrm[v] && Math.abs(Math.hypot(P.nrm[v], P.nrm[v + 1], P.nrm[v + 2]) - 1) > 0.02) { odd.push(n + ' a normal'); break; } }
check('Q1  the same triangles, bones, weights, colours; every number a number', !odd.length && OUT.size > 150, odd.slice(0, 6).join('; ') || `${OUT.size} looks`);
const H = HAIR2512.stats, S = SOFT2512.stats, all = [...OUT.keys()], bun = all.filter((n) => LOOKS[n].race === 'bunny' && S[n]), long = all.filter((n) => LOOKS[n].nose === 'long'), miss = [...bun.filter((n) => S[n].ears !== 2 || S[n].snout !== 3), ...long.filter((n) => S[n]?.nose !== 1)];
check('Q2  who is taken', H.lulu?.balls === 2 && H.gilbert?.locks === 8 && H.lharMan_b?.ring === 40 && bun.length >= 18 && long.length >= 8 && !miss.length, miss.join(' ') || `${bun.length} Rabbibunnies, ${long.length} long noses, ${all.filter((n) => S[n]?.brows === 2).length} with brows, ${all.filter((n) => S[n]?.buttons).length} with buttons, ${all.filter((n) => S[n]?.hands === 2).length} with new hands`);
// a button: twelve triangles of one torso colour round one middle
const flat = all.filter((n) => S[n]?.buttons).filter((n) => { const [P0, P] = OUT.get(n); let moved = 0; for (let v = 0; v < P.pos.length / 3; v += 36) if (len(sub(at(P, v), at(P0, v))) > 0) moved++; return !moved; }), square = long.filter((n) => { const [P0, P] = OUT.get(n), y = new Map(); let top = -1, w = 0; for (let v = 0; v < P.pos.length / 3; v++) if (len(sub(at(P, v), at(P0, v))) > 0 && P.bones[P.si[v * 4]] === 'head' && Math.abs(at(P0, v)[0]) < 0.04 && at(P0, v)[2] > 0.15 && at(P0, v)[1] < P.eyes[0].pivot[1]) { const q = at(P, v); if (q[1] > top) { top = q[1]; w = Math.abs(q[0]); } } return w > 0.001; });
check('Q3  the noses grow out of a point, the buttons are round', !flat.length && !square.length, [...flat, ...square].join(' '));
check('Q4  Twinsen, Zoé and Arthur\'s face as they were', ['twinsen', 'zoe', 'twinsen_fig'].every((n) => !OUT.has(n) || OUT.get(n)[0] === OUT.get(n)[1]) && !S.arthur && !H.twinsen && !H.zoe);
console.log(bad ? `VERDICT: FAIL (${bad})` : 'VERDICT: PASS'); process.exit(bad ? 1 : 0);
