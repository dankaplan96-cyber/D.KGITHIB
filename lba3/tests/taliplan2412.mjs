// TALIPLAN-2412: the throw Tali works out on her ball court is chosen from 201 followed ones (402 when none rings off
// her board), 30 ms and more in one frame; story/offwall.js now follows a few a frame before the throw is due. It must
// be the same throw. In node, no browser, some seconds.
//   T1  from 200 places, the bell and the board anywhere: worked out in pieces of any size, broken off at any point and
//       finished at once, it is the throw the old loop (kept below, word for word) chose, to the last digit of its path
//   T2  the pieces are small: at 60 frames a second no frame follows more than 4 throws, and two seconds are enough for all
//   T3  the bell moved half way: worked out again for where it now is
// The court on the island itself, played: tests/off-the-wall.mjs.   node tests/taliplan2412.mjs
import * as mod from 'node:module';
if (!mod.registerHooks) { console.log('SKIP  this node has no module hooks'); process.exit(0); }
const V3 = new URL('../vendor/three/', import.meta.url).href;
mod.registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: V3 + 'build/three.module.min.js', shortCircuit: true } : s.startsWith('three/addons/') ? { url: V3 + 'addons/' + s.slice(13), shortCircuit: true } : next(s, c)) });
globalThis.location = { search: '', hostname: 'localhost', href: 'http://localhost/' };
const { OffTheWall } = await import('../src/game/story/offwall.js'), { OWC, flight } = await import('../src/game/offwall.js'), { Physics } = await import('../src/engine/physics.js');
let bad = 0; const check = (n, ok, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  [' + info + ']' : ''}`); };
let seed = 2412; const rnd = (a = 0, b = 1) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return a + (b - a) * seed / 0x7fffffff; };

// the court: level ground with a little sand on it, the two blocks, the bell's post, the board
const O = { x: 310, z: -205 }, g = OWC.g, B = OWC.BOARD, P = new Physics({ heightAt: (x, z) => g + 0.03 * Math.sin(x * 1.3) * Math.cos(z * 0.9) });
for (const w of Object.values(OWC.wall)) P.add({ type: 'box', x: O.x + (w.x0 + w.x1) / 2, z: O.z + w.z + 0.6, hw: (w.x1 - w.x0) / 2, hd: 0.6, rot: 0, top: g + 2.85 });
const bellCol = P.add({ type: 'cyl', x: 0, z: 0, r: 0.2, top: g + 1.9, noStand: true, noBall: true }), boardCol = P.add({ type: 'box', x: 0, z: 0, hw: B.w / 2 + 0.06, hd: 0.09, rot: 0, top: g + B.h1 + 0.05, noStand: true });
const C = { bell: { x: 0, z: 0 }, board: { x: 0, z: 0, rot: 0, down: false }, bellCol, boardCol, W: (x, z) => ({ x: O.x + x, z: O.z + z }) };
const put = (bell, board) => { C.bell = bell; C.board = board; bellCol.x = O.x + bell.x + OWC.POST; bellCol.z = O.z + bell.z; P.update(bellCol); boardCol.x = O.x + board.x; boardCol.z = O.z + board.z; boardCol.rot = board.rot; boardCol.enabled = !board.down; P.update(boardCol); };
const D = { offwall: C, group: { position: O } }, S = Object.create(OffTheWall.prototype); Object.assign(S, { game: { physics: P, regions: { built: () => D } }, _job: null });

const TALI_REL = { f: 0.35, s: -0.12, u: 0.95 };
function old(p, preferBoard = false) {
  const g = S.game, w = S.W(p), bw = S.W({ x: C.bell.x, z: C.bell.z });
  const hit = (x, y, z) => Math.hypot(x - bw.x, z - bw.z) < 0.45 && y > OWC.g + 0.1 && y < OWC.g + 1.9;
  let best = null, run = [], runs = [];
  const ok = (r) => r.hit && r.contacts.some((c) => c.kind === 'wall') && (!preferBoard || r.contacts.some((c) => c.c === C.boardCol));
  for (let d = -100; d <= 100; d += 1) {   // (toward the wall's side of the court: +z)
    const a = (d * Math.PI) / 180, r = flight(g, w.x, w.z, a, { rel: TALI_REL, hit });
    if (ok(r)) run.push({ a, r }); else if (run.length) { runs.push(run); run = []; }
  }
  if (run.length) runs.push(run);
  runs.sort((x, y) => y.length - x.length);
  if (runs[0]) best = runs[0][runs[0].length >> 1];
  if (!best && preferBoard) return old(p, false);
  return best;
}
const say = (t) => t && JSON.stringify([t.a, t.r.path, t.r.hit, t.r.contacts.map((c) => [c.kind, c.at, c.i, c.c === boardCol])]);
const Q = OWC.court, place = (m = 0) => ({ x: rnd(Q.x0 + m, Q.x1 - m), z: rnd(Q.z0 + m, Q.z1 - m) });
let diff = 0, none = 0, board = 0, whole = 0, slow = 0, slowest = 0;
for (let i = 0; i < 200; i++) {
  put(place(0.5), { ...place(1), rot: rnd(0, Math.PI), down: i % 3 === 0 });
  const p = i ? place() : OWC.tali, pb = i % 2 === 0, want = old(p, pb), dt = rnd(0.004, 0.05), n = Math.floor(rnd(0, 2.2) / dt); S._job = null;
  for (let k = 0; k < n; k++) S.planAhead(p, pb, dt);
  if (S._job?.done) whole++;
  const got = S.planFrom(p, pb); if (say(got) !== say(want)) diff++; if (!want) none++; else if (want.r.contacts.some((c) => c.c === boardCol)) board++;
  if (S._job) diff++;
}
check('T1 the same throw from 200 places', diff === 0 && none < 150 && board > 5, `${diff} different; no throw found at ${none}, off the board at ${board}; finished before it was due at ${whole}`);
for (const pb of [false, true]) { put(OWC.bell.c3, { ...OWC.board.c3 }); S._job = null; let t = 0, was = 0; const f = S.planStep; S.planStep = function (J, n) { slowest = Math.max(slowest, n); return f.call(this, J, n); }; while (t < 2 && !S._job?.done) { S.planAhead(OWC.tali, pb, 1 / 60); t += 1 / 60; was++; } if (!S._job?.done) slow++; delete S.planStep; }
check('T2 no frame follows more than 4, two seconds are enough', slowest <= 4 && !slow, `${slowest} a frame`);
put(OWC.bell.c1, { ...OWC.board.store }); S._job = null; for (let k = 0; k < 20; k++) S.planAhead(OWC.ring1, false, 1 / 60); const half = S._job.d; put(OWC.bell.c2, { ...OWC.board.store });
check('T3 the bell moved half way', half > -100 && half < 100 && say(S.planFrom(OWC.ring1)) === say(old(OWC.ring1)), `at ${half} degrees`);
console.log(bad ? `FAILED ${bad}` : 'ALL PASSED'); process.exit(bad ? 1 : 0);
