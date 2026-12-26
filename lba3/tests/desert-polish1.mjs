// DESERT-POLISH-1 (docs/world-polish.md "Desert Island"): the first sample's tours, by the game's own movement (the
// player harness steers with the keys; a start spot is placed, every route check after it is walked):
//   1 first route    the pier → the harbour square (the fountain read) → Baldino's door in Kesh's plaza → back to the pier;
//                    the square → the School's steps → the cemetery → the flagged path → the School's door → the entrance
//                    hall (the graduates' board read) → the study hall (the rector's pearl talk) → the hall → the
//                    practice room (three targets broken by the ball, the lever) → the hall → out → back to the square
//   2 perimeter      round the square's edge and the cemetery's wall
//   3 doorways       every way between the island and the School's three rooms, in and out, straight and on a slant,
//                    and after a reload (Save & quit, Continue) in each of the three rooms
//   4 second visit   after a story change (Kesh's pump freed): the fountain runs, the café's and the bazaar's lines change
// and: the faces stay one after three ways out and in (the island is not built again, nothing added twice); a stuck
// point is input held with no progress for 0.5 s; an old save inside the café's walls lands on open ground with its
// flags; death in the square and Retry; ?desertpolish1=old brings the old door back. Automated runtime only (SwiftShader).
import { launch, open, menu, done, checker, quitAndKeep } from './lib/boot.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';   // (new URL().pathname gave C:\C:\... on Windows)
import { D4, C19 } from '../src/game/desert1812/crater.js';   // (DESERT-1812 D4: the pool mask cut; CRATER-1912 C19: the crater as the original's, no steps, walls or flagged path: route 1e/1g is the original's way in, R.dp1.route; the perimeter round the cemetery's four stones)
const { check } = checker();
const TMP = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'dp1-'));
let { browser, context, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const CH4 = () => { const G = game; P.settle();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle(); };
// the in-page helpers: the stuck watch on the game's step, walks in desert-local metres, the last line said
const HELP = () => {
  const G = game, S = (window.__dp1 = { stuck: [], win: [], on: true, said: [] });
  if (!G.__dp1say) { const say0 = G.say.bind(G); G.__dp1say = true; G.say = (who, lines, ...r) => { window.__dp1.said.push([].concat(lines || []).join(' ')); return say0(who, lines, ...r); }; }
  if (!G.__dp1step) {
    const step0 = G.step.bind(G); G.__dp1step = true;
    G.step = (dt) => { step0(dt);
      const h = G.hero, up = G.input.keys.has('ArrowUp') && G.state === 'play' && !G.trans;
      if (!S.on || !up) { S.win.length = 0; return; }
      S.win.push({ t: G.time, x: h.pos.x, z: h.pos.z });
      while (S.win.length > 1 && S.win[S.win.length - 1].t - S.win[0].t > 0.5) S.win.shift();
      const a = S.win[0], b = S.win[S.win.length - 1];
      if (b.t - a.t >= 0.48 && Math.hypot(b.x - a.x, b.z - a.z) < 0.05) { S.stuck.push({ room: G.room?.id, x: +(b.x - (G.room?.id === 'desert' ? 3400 : 0)).toFixed(1), z: +b.z.toFixed(1) }); S.win.length = 0; }
    };
  }
  const L = (x, z) => ({ x: 3400 + x, z });
  window.dp = {
    L, R: () => G.rooms.desert,
    go: (x, z, o = {}) => { const r = P.go(3400 + x, z, { tol: 0.7, ...o }); P.settle(); return { r: r.r, at: [+(G.hero.pos.x - 3400).toFixed(1), +G.hero.pos.y.toFixed(2), +G.hero.pos.z.toFixed(1)], room: G.room?.id }; },
    mark: () => S.said.length, since: (n) => S.said.slice(n).join(' | '),
    read: (x, z, id) => { const n = S.said.length; const r = P.use(x, z, { near: 0.9, match: 2.0 }); P.settle(); return { r: r.r, said: S.said.slice(n).join(' | ').slice(0, 160), id }; },
    onFloor: () => { const h = G.hero, R = G.room; return !!R && G.onRoomFloor(R, { x: h.pos.x, z: h.pos.z }) && Math.abs(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 1)) < 0.6; },
    faces: () => { const R = G.rooms.desert; return { faces: R.faces?.length ?? -1, kids: R.group.children.length, cols: G.physics.colliders.length, R: R === window.__dp1R }; },
  };
};
await open(page, '?nocine'); await menu(page, 'new');
await ev(CH4); await ev(HELP);

// ---------------------------------------------------------------- 1 first route: the pier, the square, Kesh, back
const r1 = await ev(() => { const G = game, h = G.hero, out = {};
  // (DESERT-1812 D5: the old wooden pier is gone (its deck over the sea now): the route starts on the beach at the
  //  breakwater's root, D5's own start (desert1812d5.mjs 2), and comes back there)
  const PIER = G.rooms.desert?.d5 || !G.rooms.desert ? [-86.0, -6.0] : [-104, 4];
  G.enterRoom('desert', { ...dp.L(...PIER), a: Math.PI / 2 }, true); G.step(0.5); P.settle(); window.__dp1R = G.rooms.desert;
  const D5PIER = !!G.rooms.desert.d5, START = D5PIER ? [-86.0, -6.0] : [-104, 4];
  if (PIER[0] !== START[0]) { G.enterRoom('desert', { ...dp.L(...START), a: Math.PI / 2 }, true); G.step(0.5); P.settle(); }
  const KB = !!G.rooms.desert.keshbeach;   // (KESHBEACH-2412: the beach before the bar and the lane's end; the ridge stands where the quay street lay)
  out.square = dp.go(-77.0, KB ? 0.6 : 2.2);
  const R = dp.R(), F = R.dp1.fountain; out.fountain = dp.read(F.x + 2.0, F.z + 0.6, 'fountain');
  const cafe = R.dp1Reads.find((q) => q.id === 'cafe'); out.cafe = dp.read(cafe.x, cafe.z, 'cafe');
  const baz = R.dp1Reads.find((q) => q.id === 'bazaar'); out.bazaar = dp.read(baz.x, baz.z, 'bazaar');
  out.arch = KB ? dp.go(-60.0, 1.0) : dp.go(-71.0, 3.6);
  const bd = R.baldino.door; out.baldino = dp.go(bd.x - 3400 + Math.sin(bd.ry) * 1.4, bd.z + Math.cos(bd.ry) * 1.4);
  out.back = D5PIER ? dp.go(-86.0, -6.0) : dp.go(-102, 4);
  return out; });
check('1a from the pier over the beach to the café and the bar, walked', r1.square.r === 'arrived', r1.square);
check('1b the fountain read in the square: dry while the pump is seized', r1.fountain.r !== 'go:stuck' && /dry/i.test(r1.fountain.said), r1.fountain);
check('1c the café and the bazaar read: the drought on their slates', /NO WATER/.test(r1.cafe.said) && /WAITING/.test(r1.bazaar.said), { cafe: r1.cafe, bazaar: r1.bazaar });
check("1d on up to the lane's end and to Baldino's door in Kesh's plaza, and back down to the pier", r1.arch.r === 'arrived' && r1.baldino.r === 'arrived' && r1.back.r === 'arrived', { arch: r1.arch, baldino: r1.baldino, back: r1.back });

const r2 = await ev(() => { const G = game, out = {}, R = dp.R(), D = R.dp1;
  out.square = R.keshbeach ? dp.go(-78.0, 0.6) : dp.go(-78.0, 3.0);
  if (D.route) {   // (CRATER-1912: the dunes, the flight, the south gate, the floor, the graves, the inner gate, the lane)
    const [a, b, c, d, ...rest] = D.route.map((q) => [q.x - 3400, q.z]);
    out.stepsTop = dp.go(...a, { tol: 0.8, maxT: 400 }); out.stepsFoot = dp.go(...b, { tol: 0.6 }); out.eastGate = dp.go(...c, { tol: 0.6 }); dp.go(...d, { tol: 0.6 });
    const g = R.dp1Reads.find((q) => q.id === 'graves'); out.graves = dp.read(g.x, g.z, 'graves');
    for (const q of rest) { out.pathEnd = dp.go(...q, { tol: 0.6 }); if (out.pathEnd.r !== 'arrived') break; }
  } else {
  out.stepsTop = dp.go(D.stepsTop.x - 3400, D.stepsTop.z, { tol: 0.8 });
  out.stepsFoot = dp.go(D.stepsFoot.x - 3400, D.stepsFoot.z, { tol: 0.6 });
  const g = R.dp1Reads.find((q) => q.id === 'graves'); out.graves = dp.read(g.x, g.z, 'graves');
  out.eastGate = dp.go(D.eastGate.x - 3400, D.eastGate.z);
  out.pathEnd = dp.go(D.pathEnd.x - 3400, D.pathEnd.z);
  }
  out.foyer = P.enter('schoolfoyer'); out.inFoyer = G.room?.id; out.floor1 = dp.onFloor();
  const B = G.room.dp1Board; out.board = B ? dp.read(B.x, B.z, 'board') : null;
  out.hall = P.enter('school'); out.inHall = G.room?.id;
  out.pearl0 = !!G.flags.a_pearl; out.talk = P.talk('magus'); P.settle(); out.pearl = !!G.flags.a_pearl;
  out.back1 = P.enter('schoolfoyer'); out.prac = P.enter('schoolpractice'); out.inPrac = G.room?.id;
  const Pr = G.room.practice; out.broken = []; const m0 = dp.mark();
  for (const T of Pr.targets) { P.go(T.x, Pr.line.z, { tol: 0.4 }); P.settle(); P.throwAt(T.x, T.z); P.settle(); out.broken.push(T.done); }
  out.nBroken = Pr.broken(); out.doneLine = dp.since(m0);
  out.lever = P.use(Pr.lever.x, Pr.lever.z, { near: 0.9 }).r; P.settle(); out.afterLever = Pr.broken();
  out.back2 = P.enter('schoolfoyer'); out.out = P.enter('desert'); out.outRoom = G.room?.id; out.outAt = [+(G.hero.pos.x - 3400).toFixed(1), +G.hero.pos.z.toFixed(1)];
  if (D.route) for (const q of D.route.slice(0, -1).reverse()) dp.go(q.x - 3400, q.z, { tol: 0.6 });   // (CRATER-1912: out of the closed crater the way in, the south gate and the flight)
  out.home = dp.go(-78.0, 3.0, { maxT: 400 });
  return out; });
check(C19 ? '1e the square to the crater\'s cobbled flight, up it and through the south gate onto the cemetery\'s floor (CRATER-1912)' : '1e the square to the top of the School steps, down them and through the cemetery', r2.stepsTop.r === 'arrived' && r2.stepsFoot.r === 'arrived' && r2.stepsFoot.at[1] < 1.6 && r2.eastGate.r === 'arrived', r2);
check('1f the graves read', /first families/.test(r2.graves.said), r2.graves);
check(C19 ? "1g on through the inner gate and down the lane to the mask's door, and into the entrance hall" : "1g on along the flagged path to the School's door and into the entrance hall", r2.pathEnd.r === 'arrived' && r2.inFoyer === 'schoolfoyer' && r2.floor1, r2);
check("1h the graduates' board read: TWINSEN, a chalk star", /TWINSEN/.test(r2.board?.said || ''), r2.board);
check('1i through the hall into the study hall; the rector gives the pearl', r2.inHall === 'school' && !r2.pearl0 && r2.pearl, { hall: r2.hall, talk: r2.talk, pearl: r2.pearl });
check('1j back to the hall and into the practice room; three targets broken with the ball, the lever sets them up again', r2.inPrac === 'schoolpractice' && r2.nBroken === 3 && r2.afterLever === 0, { broken: r2.broken, n: r2.nBroken, lever: r2.lever, after: r2.afterLever, line: r2.doneLine });
check('1k out through the hall onto the island by the School, and walked back to the square', r2.outRoom === 'desert' && r2.home.r === 'arrived', { out: r2.out, at: r2.outAt, home: r2.home });

// ---------------------------------------------------------------- 2 perimeter
const r3 = await ev(() => { const out = [];
  for (const [x, z] of [[-82.0, 0.6], [-82.0, -2.4], [-76.2, -3.4], [-75.8, 0.4], [-77.0, 5.6], [-82.5, 5.0], [-78.0, 3.0]]) out.push(dp.go(x, z, { tol: 0.6 }));
  const D = dp.R().dp1;
  if (D.route) { dp.go(D.route[0].x - 3400, D.route[0].z, { maxT: 400 }); dp.go(D.route[1].x - 3400, D.route[1].z); out.push(dp.go(D.route[2].x - 3400, D.route[2].z));   // (CRATER-1912: round the cemetery's four stones on its open floor)
    for (const [x, z] of [[-6.0, -23.6], [-8.0, -20.4], [-6.0, -17.2], [-4.9, -13.6], [-1.6, -19.2], [-5.0, -19.2], [-2.66, -13.4], [-2.66, -9.6]]) out.push(dp.go(x, z, { tol: 0.6 })); }   // (and on through the inner gate: part 3 starts at the School's door)
  else { out.push(dp.go(D.westGate.x - 3400, D.westGate.z));
  for (const [x, z] of [[-8.6, -18.8], [-3.8, -19.2], [-3.8, -14.0], [-8.6, -14.4], [-6.3, -16.2]]) out.push(dp.go(x, z, { tol: 0.6 })); }
  return out; });
check(C19 ? '2 round the square and round the cemetery\'s four stones, every corner reached' : '2 round the square and round the inside of the cemetery wall, every corner reached', r3.every((q) => q.r === 'arrived'), r3);

// ---------------------------------------------------------------- 3 doorways, straight and on a slant; the faces stay one
const r4 = await ev(() => { const G = game, out = [], R = dp.R();
  const door = G.story.doors().find((d) => d.room === 'schoolfoyer'); out.push({ door: !!door });
  const f0 = dp.faces();
  for (const [k, a] of [[0, 0], [1, 0.75], [2, -0.75]]) {
    // (the door faces out of the School's face: from 2.6 m out on a slant of a rad, in through it)
    dp.go(door.x - 3400 + Math.sin(Math.PI + a) * -2.6, door.z - Math.cos(a) * 2.6, { tol: 0.5 });
    const i = P.through(door.x, door.z); const inF = G.room?.id;
    const ex = G.room.exits.find((e) => e.to === 'school-out');
    P.go(ex.x + (k - 1) * 1.0, ex.z - 1.6, { tol: 0.4 });
    const o = P.through(ex.x, ex.z); out.push({ k, in: inF, out: G.room?.id, r: [i.r, o.r] });
  }
  const f1 = dp.faces();
  // the rooms' own doors: hall ↔ study hall, hall ↔ practice room, each way, straight and on a slant
  // (SCHOOL-1912: LBA2's chain, the practice room through the study hall; ?school1912=old: off the entrance hall)
  const pairs = G.rooms.schoolfoyer.exits.some((q) => q.room === 'schoolpractice') ? [['school', 'schoolfoyer'], ['schoolpractice', 'schoolfoyer']] : [['school', 'schoolfoyer'], ['schoolpractice', 'school']];
  for (const [to, back] of pairs) for (const s of [0, 1]) {
    P.enter(back);
    const e = G.room.exits.find((q) => q.room === to), c = G.room.center, dx = Math.sign(c.x - e.x), dz = Math.sign(c.z - e.z);
    P.go(e.x + dx * 1.8 + (s ? dz * 1.2 : 0), e.z + dz * 1.8 + (s ? dx * 1.2 : 0), { tol: 0.4 });
    P.through(e.x, e.z); const inn = G.room?.id, onF = dp.onFloor();
    const e2 = G.room.exits.find((q) => q.room === back), c2 = G.room.center, ex = Math.sign(c2.x - e2.x) || 0, ez = Math.sign(c2.z - e2.z) || 0;
    P.go(e2.x + ex * 1.6 + (s ? 1.0 : 0), e2.z + ez * 1.6, { tol: 0.4 });
    P.through(e2.x, e2.z); out.push({ to, from: back, slant: s, in: inn, onF, back: G.room?.id, onB: dp.onFloor() });
  }
  return { out, f0, f1 }; });
const ways = r4.out.slice(1, 4), rooms = r4.out.slice(4);
check('3a the School door from the valley: in and out three times, straight and on both slants', r4.out[0].door && ways.every((w) => w.in === 'schoolfoyer' && w.out === 'desert'), ways);
check('3b one stone face, the island not built again after three ways out and in (no part added twice)', r4.f0.faces === 1 && r4.f1.faces === 1 && r4.f1.R && r4.f0.kids === r4.f1.kids && r4.f0.cols === r4.f1.cols, { f0: r4.f0, f1: r4.f1 });
check('3c the rooms\' own doors: the hall to the study hall and to the practice room and back, straight and on a slant, landing on the floor', rooms.every((w) => w.in === w.to && w.back === w.from && w.onF && w.onB), rooms);

// reload in each of the three rooms: Save & quit, Continue; the same room, on its floor, and its way on still walks
const reloads = [];
for (const id of ['schoolfoyer', 'school', 'schoolpractice']) {
  await ev((id) => { P.enter(id); const R = game.room, c = R.center; P.go(c.x + 0.6, c.z + 0.8, { tol: 0.6 }); P.settle(); }, id);
  await quitAndKeep(page, context, path.join(TMP, 'k.json')); await open(page, '?nocine'); await menu(page, 'continue');
  await ev(HELP);
  reloads.push(await ev((id) => { const G = game; P.settle(); const at = G.room?.id, onF = dp.onFloor();
    const next = id === 'schoolfoyer' ? 'school' : 'schoolfoyer', r = P.enter(next); return { id, at, onF, next, walked: r.r, now: G.room?.id }; }, id));
}
check('3d a reload in each of the three rooms: back in the same room, on its floor, and its door walks on', reloads.every((q) => q.at === q.id && q.onF && q.now === q.next), reloads);

// ---------------------------------------------------------------- 4 second visit after a story change: Kesh's pump runs
const r5 = await ev(() => { const G = game; P.enter('desert'); G.flags.c4_pump = true; G.step(0.5);
  const out = { wet: G.rooms.desert.group.getObjectByName('dp1 fountain water')?.visible };
  { const D = dp.R().dp1; if (D.route) for (const q of D.route.slice(0, -1).reverse()) dp.go(q.x - 3400, q.z, { tol: 0.6 }); }   // (CRATER-1912: out of the crater by its gate)
  out.go = dp.go(-77.0, 2.2, { maxT: 400 });
  const R = dp.R(), F = R.dp1.fountain; out.fountain = dp.read(F.x + 2.0, F.z + 0.6, 'fountain');
  const baz = R.dp1Reads.find((q) => q.id === 'bazaar'); out.bazaar = dp.read(baz.x, baz.z, 'bazaar');
  const cafe = R.dp1Reads.find((q) => q.id === 'cafe'); out.cafe = dp.read(cafe.x, cafe.z, 'cafe');
  return out; });
check('4 a second visit with the pump freed: the fountain runs, the slates say so', r5.wet === true && r5.go.r === 'arrived' && /again/i.test(r5.fountain.said) && /PUMP RUNNING/.test(r5.bazaar.said) && /FIRST CUP FREE/.test(r5.cafe.said), r5);

// ---------------------------------------------------------------- an old save inside the café's walls; death and Retry
const r6 = await ev(() => { const G = game, s = G.snapshot(); s.room = 'desert'; s.hero.x = 3400 - 80.8; s.hero.z = -5.0; s.flags.dp1_marker = 7;
  G.applySave(s); G.step(0.5); P.settle(); const h = G.hero, R = dp.R(), lx = h.pos.x - 3400, lz = h.pos.z;
  const inside = R.dp1.solids.some((q) => Math.abs(lx - q.x) < q.hw && Math.abs(lz - q.z) < q.hd);
  return { room: G.room?.id, at: [+lx.toFixed(1), +lz.toFixed(1)], inside, flag: G.flags.dp1_marker, pump: G.flags.c4_pump, onF: dp.onFloor(), walk: dp.go(-77.0, 3.4).r }; });
check("an old save standing inside the café's walls loads on open ground nearby, its flags kept, and walks on", r6.room === 'desert' && !r6.inside && r6.onF && r6.flag === 7 && r6.pump === true && r6.walk === 'arrived', r6);
await ev(() => { const G = game; G.save(false); const h = G.hero; h.clovers = 0; h.invuln = 0; h.damage(99); for (let i = 0; i < 120 && G.state === 'play'; i++) G.step(1 / 30); });
const dead = await ev(() => game.state);
const reloaded = page.waitForEvent('load', { timeout: 300000 });
await page.click('#gameover [data-act="retry"]', { timeout: 60000 }); await reloaded;
await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing && window.game.state === 'play', null, { timeout: 300000 });
await page.evaluate(() => { game.testFreeze = true; });
await page.addScriptTag({ path: fileURLToPath(new URL('./lib/player.js', import.meta.url)) });   // (the harness, as open() installs it)
await ev(HELP);
const r7 = await ev(() => { const G = game; P.settle(); const h = G.hero; return { dead: h.dead, room: G.room?.id, at: [+(h.pos.x - 3400).toFixed(1), +h.pos.z.toFixed(1)], onF: dp.onFloor(), hp: h.hp, walk: dp.go(-78.0, 3.0).r }; });
check('death in the square, then Retry: back on the island at the save, alive, walking', dead === 'gameover' && r7.room === 'desert' && !r7.dead && r7.onF && r7.walk === 'arrived', { dead, r7 });

const stuck = await ev(() => window.__dp1.stuck);
check('no stuck point on any walk (Up held, under 5 cm of progress in 0.5 s)', stuck.length === 0, stuck);
await browser.close();

// ---------------------------------------------------------------- ?desertpolish1=old: the old door, two faces
({ browser, context, page } = await launch());
await open(page, '?nocine&desertpolish1=old'); await menu(page, 'new');
await ev(CH4);
const r8 = await ev(() => { const G = game; G.enterRoom('desert', { x: 3400 - 50, z: 2, a: 0 }, true); G.step(0.5); P.settle();
  const d = G.story.doors().find((x) => x.region === 'desert' && (x.room === 'school' || x.room === 'schoolfoyer'));
  const R = G.rooms.desert; return { door: d?.room, faces: R.faces?.length, square: !!R.dp1 }; });
// (DESERT-1812 D4: the harbour's dormitory wall, the pool mask, is cut on the island as it is: the School's mask the one
//  face left; both with ?desert1812=old)
check('?desertpolish1=old: the door leads straight into the study hall, its faces stand (both; D4: the School\'s mask, the pool mask cut), no square', r8.door === 'school' && r8.faces === (D4 ? 1 : 2) && !r8.square, r8);
await browser.close();
fs.rmSync(TMP, { recursive: true, force: true });
done();
