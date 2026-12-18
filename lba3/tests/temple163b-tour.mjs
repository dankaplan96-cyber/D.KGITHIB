// TEMPLE-163 phase 2, "The Last Tour" (ORDER-163b; story/temple163b.js). Short, played by the keys (the player harness
// walks him, talks with E and reads on; each part from a save, nothing teleported after the load):
//   1  chapter 4, the upper hall, the hoist working (The Broken Cart done) and Odo's first talk heard: he hears the way
//      down is open (t163_lt0); down by the hoist, Odo, Dunya and Tobi wait at the station
//   2  E on Odo: the tour's three stops; at the second he talks to a bare wall (the board was moved); the bell, rung by
//      hand; t163_lt, the chapter kept
//   3  a later chapter, downstairs: the tour goes round by itself; joined (E), Odo's stop lines; walked off: he lets him
//      go, and E again rejoins; not joined: no line
//   4  the same chapter, upstairs: Odo at his booth (LIFE-165's and PARK-170's lines stay his)
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const fixture = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const boot = async (name, q = '') => { const v = fixture(name); await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine' + q); await menu(page, 'continue'); await ev(() => { P.settle(); }); };
// a save with these flags, him at (room, cell); dig: chapter 4 in the temple, else the save's own chapter (5)
const BASE07 = fixture('base-07.save.json');
const into = (room, cell, flags, dig = true) => ev(async ({ room, cell, flags, dig, base }) => {
  const { cellWorld } = await import('/src/game/temple161plan.js');
  const G = game; G.save(false); G.regions?.ensure?.('butemple', 'test');
  const s = JSON.parse(base), f = s.flags;
  if (dig) { f.chapterKey = 'dig'; f.chapter = G.story.chapters.findIndex((c) => c.key === 'dig'); delete f.c4_done; delete f.c4_carving; f.c4_seals3 = true; f.c4_templeSeen = true; }
  for (const k of Object.keys(f)) if (k.startsWith('t163_')) delete f[k];
  for (const [k, v] of Object.entries(flags)) f[k] = v === 'DIG' ? G.story.chapters.findIndex((c) => c.key === 'dig') : v;
  const w = cellWorld(room, cell[0], cell[1]);
  s.room = room; s.hero.x = w.x; s.hero.z = w.z; delete s.hero.floor; delete s.hero.y;
  localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue();
  for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); }
  P.settle(); for (let i = 0; i < 90; i++) { G.step(1 / 30); if (G.state === 'dialog') P.settle(); }   // (a room's own remark on coming in, read)
  return { room: G.room?.id, chapter: G.story.cur?.key };
}, { room, cell, flags, dig, base: BASE07 });
const HOIST = { t163_brake: true, t163_lever: true, t163_fit: true, t163_ticket: true, t163_cart: 'S0', t163_odo: true, t163_odoT: true, t163_bcSeen: true, t163_bcUp: true, t163_bcStop: true, t163_bcAt: 'up' };
const group = () => ev(() => { const G = game, R = G.rooms.butemple; const out = {}; for (const id of ['bu_odo', 'bu_dunya', 'bu_tobi']) { const n = G.npcs.find((q) => q.def.id === id); out[id] = n?.present ? +Math.hypot(n.pos.x - G.story.t163.T.stationBell.position.x - R.t163.cx, n.pos.z - G.story.t163.T.stationBell.position.z - R.t163.cz).toFixed(1) : null; } return out; });

await boot('base-07.save.json');
// ---------------------------------------------------------------- 1 the news upstairs, down by the hoist
let r = await into('buhall', [52.5, 5.0], HOIST);
check('1 a chapter 4 save in the upper hall, the hoist working: loads there', r.room === 'buhall' && r.chapter === 'dig', r);
r = await ev(() => { const G = game; const t = P.talk('bu_odo'); const s = P.settle(); return { t: t.r, lt0: !!G.flags.t163_lt0, lines: s.lines }; });
check('1 E on Odo: Twinsen tells him the hoist works; Odo goes to find a group (t163_lt0)', r.lt0, r);
r = await ev(() => { const G = game, U = G.rooms.buhall.t163b; P.use(U.hoistW.x, U.hoistW.z, { kind: 't163b' }); P.settle();
  for (let i = 0; i < 300 && (G.trans || G.state !== 'play'); i++) G.step(1 / 30); P.settle(); return { room: G.room?.id }; });
const g1 = await group();
check('1 down the hoist: Odo, Dunya and Tobi wait at the station', r.room === 'butemple' && Object.values(g1).every((d) => d != null && d < 7), { ...r, g1 });
// ---------------------------------------------------------------- 2 the tour
r = await ev(() => { const G = game, s = G.story.t163.side; const seen = []; P.talk('bu_odo');
  for (let i = 0; i < 60 * 120 && !G.flags.t163_lt; i++) {
    if (G.state === 'dialog') { for (let k = 0; k < 40; k++) G.step(1 / 60); const d = document.getElementById('dialog'); const x = (d?.innerText || '').replace(/\s+/g, ' ').slice(0, 70); if (seen[seen.length - 1] !== x) seen.push(x); G.input.taps.add('KeyE'); }
    G.step(1 / 60);
  }
  P.settle(); return { lt: !!G.flags.t163_lt, ch: G.flags.t163_ltCh, dig: G.story.chapters.findIndex((c) => c.key === 'dig'), stops: seen.length, wall: seen.some((x) => /no board/i.test(x)), moved: seen.some((x) => /move my board/i.test(x)), bell: seen.some((x) => /No refunds/i.test(x)) }; });
check('2 E on Odo: the tour; at the bare wall "There\'s no board."; the bell rung by hand at the end; t163_lt in chapter 4', r.lt && r.ch === r.dig && r.wall && r.moved && r.bell, r);
// ---------------------------------------------------------------- 3 the real tour, a later chapter
r = await into('butemple', [16.0, 18.4], { ...HOIST, t163_lt0: true, t163_lt: true, t163_ltCh: 'DIG' }, false);
const g3 = await group();
check('3 chapter 5, downstairs: the tour is on (Odo, Dunya, Tobi at the station)', r.room === 'butemple' && r.chapter !== 'dig' && Object.values(g3).every((d) => d != null && d < 12), { ...r, g3 });
r = await ev(() => { const G = game, s = G.story.t163.side; let lines = 0;
  for (let i = 0; i < 60 * 40; i++) { G.step(1 / 60); if (G.state === 'dialog') { lines++; P.settle(); } }
  const before = lines; const went = !!s.tour;
  P.talk('bu_odo'); P.settle(); const joined = s.joined;
  // (he follows the group, as a visitor would: a few steps behind Odo between his stops)
  const odo = G.npcs.find((q) => q.def.id === 'bu_odo');
  for (let i = 0; i < 60 * 60 && !(G.flags.t163_ltJoined >= 1); i++) { if (i % 60 === 0 && Math.hypot(odo.pos.x - G.hero.pos.x, odo.pos.z - G.hero.pos.z) > 3.5) P.go(odo.pos.x + 1.5, odo.pos.z + 1.5, { tol: 1.0, maxT: 4, fight: false }); G.step(1 / 60); if (G.state === 'dialog') P.settle(); }
  return { before, went, joined, heard: G.flags.t163_ltJoined || 0 }; });
check('3 not joined: the tour goes round, nothing said to him; E on Odo: joined, his stop line comes', r.before === 0 && r.went && r.joined && r.heard >= 1, r);
r = await ev(async () => { const { cellWorld } = await import('/src/game/temple161plan.js'); const G = game, s = G.story.t163.side; const w = cellWorld('butemple', 33.5, 18.0);
  P.go(w.x, w.z, { tol: 1.0, maxT: 30, fight: false }); let lines = 0;
  for (let i = 0; i < 60 * 40 && s.joined; i++) { G.step(1 / 60); if (G.state === 'dialog') { lines++; P.settle(); } }
  const left = !s.joined; P.talk('bu_odo'); const st = P.settle();
  return { left, lines, back: s.joined, said: st.lines }; });
check('3 walked off midway: he is let go (no lines after him); E on Odo again: back with the group', r.left && r.lines === 0 && r.back, r);
// ---------------------------------------------------------------- 4 upstairs, the same chapter
r = await into('buhall', [52.5, 5.0], { ...HOIST, t163_lt0: true, t163_lt: true, t163_ltCh: 'DIG' }, false);
r = await ev(() => { const G = game, n = G.npcs.find((q) => q.def.id === 'bu_odo'), s = G.rooms.buhall.npcSpots.odo; return { room: G.room?.id, present: n?.present, d: +Math.hypot(n.pos.x - s.x, n.pos.z - s.z).toFixed(1) }; });
check('4 chapter 5, the upper hall: Odo at his booth', r.room === 'buhall' && r.present && r.d < 1.5, r);
await browser.close();
done();
