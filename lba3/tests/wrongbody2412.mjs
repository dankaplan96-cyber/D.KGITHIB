// WRONGBODY-2412 (registry row 495): the residents of an island not built yet wait in the body they walk in. In node, no browser, a second.
//   B1  Zeelich's and the desert's stand-by lists (walkrounds.js) name the bodies of the rosters themselves, everyone in both
//   B2  ?wrongbody=old: Aven's and Kira's as they were, nobody else's
//   B3  the kept dresses: nobody who shares a body wears another's number, and the dress does not hang on who waits
//   node tests/wrongbody2412.mjs
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as mod from 'node:module';
const ME = fileURLToPath(import.meta.url), V3 = new URL('../vendor/three/', import.meta.url).href;
if (!mod.registerHooks) { console.log('SKIP  this node has no module hooks'); process.exit(0); }
mod.registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: V3 + 'build/three.module.min.js', shortCircuit: true } : s.startsWith('three/addons/') ? { url: V3 + 'addons/' + s.slice(13), shortCircuit: true } : next(s, c)) });
const Q = process.argv[2] || '';
if (Q) globalThis.location = { search: Q, hostname: 'localhost', href: 'http://localhost/' };
console.warn = () => {};
const W = await import('../src/game/walkrounds.js'), { KEPT, keepDress } = await import('../src/game/wrongbody2412.js'), src = readFileSync(new URL('../src/game/walkrounds.js', import.meta.url), 'utf8');
// the rosters' own lines: from a roster's function to its end (they need a built island to run, their `char` does not)
const roster = (f) => { const i = src.indexOf(`export function ${f}(`), t = src.slice(i, src.indexOf('\n}', i)); return Object.fromEntries([...t.matchAll(/\{ id: '(\w+)', char: '(\w+)'/g)].map((m) => [m[1], m[2]])); };
const L = { zeelich: [roster('zeelichRoster'), W.ZEELICH_BODY, W.ZEELICH_ROSTER_IDS], desert: [roster('desertRoster'), W.DESERT_BODY, W.DESERT_ROSTER_IDS] };
if (Q) { console.log('OLD ' + JSON.stringify(Object.values(L).flatMap(([r, b]) => Object.keys(r).filter((id) => r[id] !== b[id])))); process.exit(0); }
let bad = 0; const check = (n, ok, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  [' + info + ']' : ''}`); };
for (const [k, [r, b, ids]] of Object.entries(L)) check(`B1  ${k}: the two lists agree`, ids.length > 2 && ids.join() === Object.keys(r).join() && ids.join() === Object.keys(b).join() && ids.every((id) => r[id] === b[id]), ids.map((id) => `${id} ${r[id]}${r[id] === b[id] ? '' : ' but waits as ' + b[id]}`).join(', '));
const old = JSON.parse((/OLD (.*)/.exec(spawnSync(process.execPath, [ME, '?wrongbody=old'], { encoding: 'utf8' }).stdout) || [])[1] || 'null');
check('B2  ?wrongbody=old: as it was', JSON.stringify(old) === '["aven","kira"]', JSON.stringify(old));
const BODY = { aven: 'clerk_b', ot_keep: 'clerk_b', ih_dobb: 'clerk_b', kesa: 'lharWoman' }, of = (id) => BODY[id] || 'clerk', worn = Object.entries(KEPT).map(([id, n]) => of(id) + '#' + n), list = Object.keys(KEPT).map((id) => ({ id, char: of(id) }));
keepDress(list); check('B3  no two alike among those kept', new Set(worn).size === worn.length && list.every((d) => d.dress === KEPT[d.id]) && !worn.includes('clerk#0'), Object.entries(KEPT).map(([id, n]) => `${id} ${n}`).join(', '));
console.log(`wrongbody2412: ${bad ? 'FAIL' : 'PASS'}`); process.exit(bad ? 1 : 0);
