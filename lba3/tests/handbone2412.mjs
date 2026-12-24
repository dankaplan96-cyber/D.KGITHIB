// MOLEARM-2412 (row 532): a person's drawn hand is where the game has it. The thirteen Wannie bodies had their arms drawn
// 25 cm out from the bones that turn them: a claw raised floated beside its sleeve and what it held hung in the air, and
// every suite that measures a hand measures the bone, so none of them saw it. Every body of the game, so every new one
// too, as the game builds it; in node, no browser, some seconds.
//   B1  the skin that goes with a hand (0.6 of its weight and more) is at that hand's bone, both sides: the nearest of it
//       within 8 cm, its middle within 12 cm; a body without such skin fails too
//   B2  the bodies of KNOWN are off still: one that is mended comes off the list
//   B3  ?molearm=old brings the Wannies' fault back (the check sees it)
//   LIST=1: every body's two numbers. node tests/handbone2412.mjs
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as mod from 'node:module';
if (!mod.registerHooks) { console.log('SKIP  this node has no module hooks'); process.exit(0); }
// (row 533: Ker'aooc has a Sphero's arms since CHARS-175, his hands still at a slim body's sides, half a metre in from
//  them; the four children's hands sit 15 to 22 cm up their forearms)
const KNOWN = ['keraooc', 'archKid1', 'archKid2', 'reedKid1', 'reedKid2'], NEAR = 0.08, MID = 0.12, OLD = process.env.MOLEARM === 'old';
const R = new URL('../', import.meta.url), V3 = new URL('vendor/three/', R).href;
mod.registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: V3 + 'build/three.module.min.js', shortCircuit: true } : s.startsWith('three/addons/') ? { url: V3 + 'addons/' + s.slice(13), shortCircuit: true } : next(s, c)) });
let bad = 0; const check = (n, ok, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  [' + info + ']' : ''}`); };
globalThis.location = { search: OLD ? '?molearm=old' : '', hostname: 'localhost', href: 'http://localhost/' }; const warn = console.warn; console.warn = () => {};
globalThis.fetch = async (u) => { const p = new URL(String(u).replace(/^.*?assets/, 'assets').split('?')[0], R); return existsSync(p) ? { ok: true, status: 200, json: async () => JSON.parse(readFileSync(p, 'utf8')) } : { ok: false, status: 404 }; };
const C = await import('../src/game/characters.js'), THREE = await import('three');
const model = (n) => ('poly' in C.LOOKS[n] ? C.LOOKS[n].poly : n), all = Object.keys(C.LOOKS).filter((n) => model(n) && existsSync(new URL(`assets/poly/${model(n)}.json`, R)));
await C.preloadCharacters(); await C.loadPolys([...new Set(all.map(model))]); console.warn = warn;
const p = new THREE.Vector3(), by = {}, off = [], none = Object.keys(C.LOOKS).filter((n) => !all.includes(n));
for (const who of all) {
  const rig = C.createCharacter(who), m = rig.mesh, S = m.skeleton, SI = m.geometry.attributes.skinIndex, SW = m.geometry.attributes.skinWeight, P = m.geometry.attributes.position; let near = 0, mid = 0;
  for (const s of ['L', 'R']) {
    const b = S.bones.indexOf(rig.j['arm' + s].hand), at = new THREE.Vector3().setFromMatrixPosition(S.boneInverses[b].clone().invert()), c = new THREE.Vector3(); let d = Infinity, n = 0;
    for (let i = 0; i < P.count; i++) { let w = 0; for (let k = 0; k < 4; k++) if (SI.getComponent(i, k) === b) w += SW.getComponent(i, k); if (w < 0.6) continue; p.fromBufferAttribute(P, i); d = Math.min(d, p.distanceTo(at)); c.add(p); n++; }
    near = Math.max(near, d); mid = Math.max(mid, n ? c.multiplyScalar(1 / n).distanceTo(at) : Infinity);
  }
  const r = [who, near, mid], race = C.LOOKS[who].race || 'human'; (by[race] ??= []).push(r); if (near > NEAR || mid > MID) off.push(r); if (process.env.LIST) console.log(`${race.padEnd(8)} ${who.padEnd(16)} ${near.toFixed(3)} ${mid.toFixed(3)}`);
}
const say = (L) => L.map(([w, a, b]) => `${w} ${a.toFixed(2)}/${b.toFixed(2)} m`).join(', ');
for (const [race, L] of Object.entries(by)) { const k = L.filter((r) => !off.includes(r)); console.log(`${race.padEnd(8)} ${String(k.length).padStart(3)} of ${String(L.length).padStart(3)} at the bone${k.length ? `, the farthest ${Math.max(...k.map((r) => r[1])).toFixed(3)} / ${Math.max(...k.map((r) => r[2])).toFixed(3)} m` : ''}`); }
const more = off.filter((r) => !KNOWN.includes(r[0])), done = KNOWN.filter((w) => !off.some((r) => r[0] === w));
check('B1  every body\'s drawn hands at their bones', all.length > 150 && !more.length, more.length ? say(more) : `${all.length} bodies in ${Object.keys(by).length} races${none.length ? '; no model of their own: ' + none.join(', ') : ''}; known, row 533: ${say(off)}`);
check('B2  the known ones are off still', !done.length, done.length ? 'at their bones now, take off the list: ' + done.join(', ') : '');
if (!OLD) { const q = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, MOLEARM: 'old', LIST: '' }, encoding: 'utf8' }).stdout, l = /^FAIL {2}B1.*$/m.exec(q)?.[0] || ''; check('B3  ?molearm=old: the Wannies\' claws off their bones', (l.match(/zmole/g) || []).length === (by.mole || []).length && !!l, `${(l.match(/zmole/g) || []).length} of ${(by.mole || []).length}`); }
console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); process.exit(bad ? 1 : 0);
