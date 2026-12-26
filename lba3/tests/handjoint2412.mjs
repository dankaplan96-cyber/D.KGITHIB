// HANDJOINT-2412 (row 533): the hands of Ker'aooc and of the arch dwellers' and the reed people's children at the ends of their own arms
// (tests/handbone2412.mjs is the guard for every body; this one is about these five). In node, no browser, some seconds.
//   J1  the same triangles, colours and weights; only the hands and a bare forearm's end moved, left as right
//   J2  the hand on its joint as a grown-up's of the same people is (1 cm). Ker'aooc's across the arm only (2 cm): the Spheros' is a fist
//       drawn over the sleeve's end, his hangs from it as everybody else's, so their middles differ along the arm (J3 sees to that)
//   J3  the arm ends in the hand: no end of a sleeve or a forearm beyond the wrist, no part of a wrist out through it
//   J4  a thing in the hand, held as the game holds it, touches the hand (it had been 15 to 50 cm off)
//   J5  nobody else is changed, and ?handjoint=old changes nobody
// node tests/handjoint2412.mjs
import { readFileSync, existsSync } from 'node:fs';
import * as mod from 'node:module';
if (!mod.registerHooks) { console.log('SKIP  this node has no module hooks'); process.exit(0); }
const R = new URL('../', import.meta.url), V3 = new URL('vendor/three/', R).href;
mod.registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: V3 + 'build/three.module.min.js', shortCircuit: true } : s.startsWith('three/addons/') ? { url: V3 + 'addons/' + s.slice(13), shortCircuit: true } : next(s, c)) });
let bad = 0; const check = (n, ok, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  [' + info + ']' : ''}`); }, cm = (x) => (x * 100).toFixed(1) + ' cm';
globalThis.location = { search: '', hostname: 'localhost', href: 'http://localhost/' }; const warn = console.warn; console.warn = () => {};
globalThis.fetch = async (u) => { const p = new URL(String(u).replace(/^.*?assets/, 'assets').split('?')[0], R); return existsSync(p) ? { ok: true, status: 200, json: async () => JSON.parse(readFileSync(p, 'utf8')) } : { ok: false, status: 404 }; };
const C = await import('../src/game/characters.js'), { handjoint2412, HANDJOINT } = await import('../src/game/handjoint2412.js'), THREE = await import('three');
const WHO = { archKid1: 'arch3', archKid2: 'arch2', reedKid1: 'reed1', reedKid2: 'reed2', keraooc: 'sphero1' }, five = Object.keys(WHO);
await C.preloadCharacters(); await C.loadPolys([...new Set([...five, ...Object.values(WHO)])]); console.warn = warn;
const file = (n) => JSON.parse(readFileSync(new URL(`assets/poly/${n}.json`, R), 'utf8')), at = (P, v) => [P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]], len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const joints = Object.fromEntries([...five, ...Object.values(WHO)].map((n) => { const S = C.createCharacter(n).mesh.skeleton; return [n, Object.fromEntries(['handL', 'handR', 'elL', 'elR'].map((k) => [k, { pos: new THREE.Vector3().setFromMatrixPosition(S.boneInverses[S.bones.findIndex((b) => b.name === k)].clone().invert()).toArray() }]))]; }));
const was = Object.fromEntries(five.map((n) => [n, file(n)])), now = Object.fromEntries(five.map((n) => [n, handjoint2412(was[n], n, (m) => joints[m])]));
const of = (P, bone) => { const b = P.bones.indexOf(bone), l = []; for (let v = 0; v < P.pos.length / 3; v++) if (P.si[v * 4] === b && P.sw[v * 4] > 0.99) l.push(v); return l; };
const mid = (P, l) => [0, 1, 2].map((i) => l.reduce((s, v) => s + P.pos[v * 3 + i], 0) / l.length), PALM = 48;   // (the wrist's corners, the hand's first)
// J1
const J1 = five.map((n) => { const A = was[n], B = now[n], hand = new Set([...of(A, 'handL'), ...of(A, 'handR')]), arm = new Set([...of(A, 'elL'), ...of(A, 'elR')]); let h = 0, a = 0, other = 0, odd = 0; for (let v = 0; v < A.pos.length / 3; v++) if (len(at(A, v), at(B, v)) > 1e-6) hand.has(v) ? h++ : arm.has(v) ? a++ : other++;
  for (const s of ['hand', 'el']) { const l = of(B, s + 'L').map((v) => at(B, v)), r = of(B, s + 'R').map((v) => at(B, v)); for (const p of l) if (Math.min(...r.map((q) => len(p, [-q[0], q[1], q[2]]))) > 0.004) odd++; }
  return [n, { h, all: hand.size, a, other, odd, same: ['col', 'si', 'sw'].every((k) => A[k] === B[k]) && B.pos.length === A.pos.length && B.nrm.length === A.nrm.length && ![...B.pos, ...B.nrm].some((x) => !Number.isFinite(x)) }]; });
check('J1  the same triangles, only the hands and the bare forearms\' ends moved', J1.every(([, r]) => r.same && r.h === r.all && !r.other && !r.odd), J1.map(([n, r]) => `${n} ${r.h}/${r.all} hand, ${r.a} arm${r.other || r.odd ? `, others ${r.other}, uneven ${r.odd}` : ''}`).join('; '));
// J2
const off = (P, n) => ['L', 'R'].map((s) => { const m = mid(P, of(P, 'hand' + s).slice(PALM)), j = joints[n]['hand' + s].pos; return [(m[0] - j[0]) * (s === 'L' ? 1 : -1), m[1] - j[1], m[2] - j[2]]; });
const J2 = five.map((n) => { const ref = off(file(WHO[n]), WHO[n]), a = off(was[n], n), b = off(now[n], n); const d = (p, q) => (n === 'keraooc' ? Math.hypot(p[0] - q[0], p[2] - q[2]) : len(p, q)); return [n, Math.max(...[0, 1].map((i) => d(a[i], ref[i]))), Math.max(...[0, 1].map((i) => d(b[i], ref[i])))]; });
check('J2  the hand on its joint as the grown-ups\'', J2.every(([n, a, b]) => a > 0.15 && b < (n === 'keraooc' ? 0.02 : 0.01)), J2.map(([n, a, b]) => `${n} ${cm(a)} off -> ${cm(b)}`).join('; '));
// J3: along the arm (down): the arm's lowest corner against the palm's top, and how far the wrist stands out of the arm there
const J3 = five.map((n) => [n, ...[was[n], now[n]].map((P) => Math.max(...['L', 'R'].map((s) => { const a = of(P, 'el' + s), h = of(P, 'hand' + s), palm = h.slice(PALM), low = Math.min(...a.map((v) => at(P, v)[1])), top = Math.max(...palm.map((v) => at(P, v)[1])), end = a.filter((v) => at(P, v)[1] < low + 0.012).map((v) => at(P, v)), c = [0, 1, 2].map((i) => (Math.min(...end.map((p) => p[i])) + Math.max(...end.map((p) => p[i]))) / 2), m = palm.map((v) => at(P, v)).filter((p) => p[1] > top - 0.02), q = [0, 2].map((i) => (Math.min(...m.map((p) => p[i])) + Math.max(...m.map((p) => p[i]))) / 2); return Math.max(Math.abs(low - top), Math.hypot(c[0] - q[0], c[2] - q[1])); })))]);
check('J3  the arm ends in the hand', J3.every(([, a, b]) => a > 0.12 && b < 0.035), J3.map(([n, a, b]) => `${n} ${cm(a)} -> ${cm(b)}`).join('; '));
// J4: the grip (props613.js: a thing's place in the hand's bone) to the nearest corner of the hand
const GRIP = [0.008, -0.062, 0.012], J4 = five.map((n) => [n, ...[was[n], now[n]].map((P) => { const j = joints[n].handR.pos, g = [j[0] + GRIP[0], j[1] + GRIP[1], j[2] + GRIP[2]]; return Math.min(...of(P, 'handR').map((v) => len(at(P, v), g))); })]);
check('J4  what is held is in the hand', J4.every(([, a, b]) => a > 0.08 && b < 0.035), J4.map(([n, a, b]) => `${n} ${cm(a)} -> ${cm(b)}`).join('; '));
// J5
const names = Object.keys(C.LOOKS).filter((n) => !five.includes(n)), j0 = { si: [1], pos: [], nrm: [] }, touched = names.filter((n) => handjoint2412(j0, n, () => { throw new Error('asked'); }) !== j0); HANDJOINT.on = false; const old = five.filter((n) => handjoint2412(was[n], n, () => { throw new Error('asked'); }) !== was[n]); HANDJOINT.on = true;
const src = readFileSync(new URL('src/game/characters.js', R), 'utf8'); check('J5  nobody else, and ?handjoint=old as loaded', !touched.length && !old.length && names.length > 150 && /j = handjoint2412\(j, n,/.test(src), `${names.length} others`);
console.log(bad ? `handjoint2412: ${bad} FAILED` : 'handjoint2412: PASS'); process.exit(bad ? 1 : 0);
