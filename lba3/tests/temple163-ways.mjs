// TEMPLE-163 stations ג, ד, ה (ORDER-163; story/temple163.js, temple163.js): the wrong ticket, the catacombs, the old
// room and the Resonance Lens. Short, played by the keys (the player harness walks him and presses E / F / R / K); each
// station starts from a save made where the one before ended (the cart ridden: on the east floor):
//   ג  the ticket in its frame over the route board, turned a quarter at a time: the wheel, the jar, the arch show
//      through its holes the right way round only; the arch beside the jar is solid rock; the one behind the jar a door
//   ד  through it into the catacombs: a stone falls and a creature turns to it; the ball on the bell draws them; on to
//      the old room; the Project's ladder at the landing unbolts the hatch and climbs up to the east floor
//   ה  the old room: a few quiet seconds, "I remember this room."; the lens on its mount turned to the cracked wall
//      ("That's new."), then taken: in the inventory once, on the swap key's cycle; through it, the crack's mark shows
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const v = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
await open(page, '?nocine&rlens=old&bumaze=old'); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine&rlens=old&bumaze=old'); await menu(page, 'continue');
await ev(() => { P.settle(); });
// a save in chapter 4 in the temple, the carving not read, with the steps before done: him at (room, cell)
const into = (room, cell, flags) => ev(async ({ room, cell, flags }) => {
  const { cellWorld } = await import('/src/game/temple161plan.js');
  const G = game; G.save(false); G.regions?.ensure?.('butemple', 'test');
  const s = JSON.parse(localStorage.getItem('lba3_save_v1')), f = s.flags;
  f.chapterKey = 'dig'; f.chapter = G.story.chapters.findIndex((c) => c.key === 'dig');
  delete f.c4_carving; delete f.c4_done; f.c4_seals3 = true; f.c4_templeSeen = true;
  for (const k of Object.keys(f)) if (k.startsWith('t163_')) delete f[k];
  Object.assign(f, flags);
  const w = cellWorld(room, cell[0], cell[1]);
  s.room = room; s.hero.x = w.x; s.hero.z = w.z; delete s.hero.floor; delete s.hero.y;
  localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue();
  for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); }
  P.settle();
  return { room: G.room?.id, chapter: G.story.cur?.key, obj: document.querySelector('#pause-objective')?.textContent || G.story.objective?.() };
}, { room, cell, flags });
const RODE = { t163_brake: true, t163_lever: true, t163_fit: true, t163_ticket: true, t163_ride: true, t163_ladder: true, t163_cart: 'FP' };

// ---------------------------------------------------------------- ג the wrong ticket
let r = await into('butemple', [50.5, 18.6], RODE);
check('ג a save on the east floor, the cart ridden: loads there, chapter 4', r.room === 'butemple' && r.chapter === 'dig', r);
r = await ev(async () => { const { holesAt } = await import('/src/game/story/temple163.js'); return [0, 1, 2, 3].map((q) => holesAt(q).join(' ')); });
check('ג the ticket\'s holes: the right way round a wheel, a jar, an arch; every other quarter something else', r[0] === 'wheel jar arch' && r.slice(1).every((q) => q !== 'wheel jar arch' && !q.includes('null')), r);
r = await ev(() => { const G = game, T = G.story.t163.T, fr = T.frame;
  const u = P.use(fr.x, fr.z, { kind: 't163', closeup: 'keep' }); const open = !!G.closeup613;
  const c = P.cu(0, 3); P.settle();
  return { u: u.r, open, still: !!G.closeup613, q: G.flags.t163_q, read: !!G.flags.t163_read, quarter: T.frame.quarter }; });
check('ג E at the frame opens the close-up; three quarter turns: the three in a row, it closes, t163_read', r.open && !r.still && r.read && r.q === 0 && r.quarter === 0, r);
r = await ev(async () => { const { cellWorld } = await import('/src/game/temple161plan.js'); const { P163 } = await import('/src/game/temple163.js');
  const G = game, w = cellWorld('butemple', P163.door[0] + 1.2, P163.arches[0]); const lines = []; const u = P.use(w.x, w.z, { kind: 't163' });
  return { u: u.r, lines: u.lines, door: !!G.flags.t163_door }; });
check('ג the north arch (a jar before it, no wheel): solid rock, no door', r.u === 'used' && !r.door, r);
r = await ev(() => { const G = game, S = G.story.t163.T.service; const u = P.use(S.x, S.z, { kind: 't163' });
  const e = G.room.exits.find((x) => x.room === 'bu_cata'); const th = e ? P.through(e.x, e.z) : { r: 'no exit' }; P.settle();
  return { u: u.r, door: !!G.flags.t163_door, exit: !!e, through: th.r, room: G.room?.id }; });
check('ג the arch behind the jar: iron under the paint, it opens (t163_door), and through it east into the catacombs', r.door && r.exit && r.room === 'bu_cata', r);

// ---------------------------------------------------------------- ד the catacombs
r = await ev(async () => { const { cellWorld } = await import('/src/game/temple161plan.js'); const G = game; let st = null;
  const w = cellWorld('bu_cata', 7.5, 9.0); P.go(w.x, w.z, { tol: 0.6, maxT: 20, fight: false, stopWhen: () => !!G.flags.t163_cata });
  P.release(); G.step(0.3);
  const m = G.enemies.filter((e) => /^t163m/.test(e.def?.id || '')).map((e) => ({ id: e.def.id, st: e.state, alive: e.alive, present: e.present }));
  st = m.find((e) => e.id === 't163m0')?.st;
  return { cata: !!G.flags.t163_cata, mites: m, m0: st, room: G.room?.id }; });
check('ד the first steps in: a stone falls in the plank walk, the creature there turns to look (heed)', r.cata && r.mites.length === 2 && r.m0 === 'heed', r);
r = await ev(async () => { const { cellWorld } = await import('/src/game/temple161plan.js'); const G = game, C = G.rooms.bu_cata.t163, tg = C.bellTarget; P.release();
  const w = cellWorld('bu_cata', 19.5, 4.5); P.go(w.x, w.z, { tol: 0.6, maxT: 30, fight: false });   // (along the quiet sand, to where the bell is in reach)
  const before = G.enemies.filter((e) => /^t163m/.test(e.def?.id || '') && e.state === 'heed').length;
  P.throwAt(tg.x, tg.z); for (let i = 0; i < 30; i++) G.step(1 / 30);
  const heed = G.enemies.filter((e) => /^t163m/.test(e.def?.id || '')).map((e) => ({ id: e.def.id, st: e.state, to: e.heedAt ? [+(e.heedAt.x - tg.x).toFixed(1), +(e.heedAt.z - tg.z).toFixed(1)] : null }));
  return { rung: !!G.flags.t163_bellRung, heed }; });
check('ד the ball on the bell: it rings, and the creatures go to it', r.rung && r.heed.filter((e) => e.st === 'heed' && e.to && Math.hypot(e.to[0], e.to[1]) < 0.5).length >= 1, r);
r = await ev(() => { const G = game, e = G.room.exits.find((x) => x.room === 'bu_old'); const t = P.through(e.x, e.z); P.settle();
  return { r: t.r, room: G.room?.id, hp: G.hero.hp, roomFlag: !!G.flags.t163_room }; });
check('ד along the catacombs to their far door, into the old room (t163_room)', r.room === 'bu_old' && r.roomFlag, r);

// ---------------------------------------------------------------- ה the old room and the lens
r = await ev(() => { const G = game; let said = null;
  for (let i = 0; i < 30 * 6 && !G.flags.t163_rem; i++) G.step(1 / 30);
  said = G.state; P.settle(); return { rem: !!G.flags.t163_rem, said }; });
check('ה a few quiet seconds in the old room, then "I remember this room."', r.rem && r.said === 'dialog', r);
r = await ev(() => { const G = game, O = G.rooms.bu_old.t163, m = O.mount;
  const a = P.use(m.x, m.z, { kind: 't163' }); const demo = !!G.flags.t163_demo, had = !!G.hero.arms.rlens;
  const b = P.use(m.x, m.z, { kind: 't163' }); for (let i = 0; i < 120 && G.foundObj?.active; i++) G.step(1 / 30); P.settle();
  const inv = (G.inventory?.items?.() || []).map((q) => q.id ?? q);
  return { a: a.lines, demo, had, has: !!G.hero.arms.rlens, owns: !!G.weapons?.owns?.('rlens'), taken: !O.mount.lens.visible }; });
check('ה the lens turned to the cracked wall first (t163_demo, "That\'s new."), then taken: his, the mount empty', r.demo && !r.had && r.has && r.owns && r.taken, r);
r = await ev(() => { const G = game, h = G.hero, O = G.rooms.bu_old.t163;
  // (the swap key's cycle, as a player: until the lens is in his hand)
  for (let k = 0; k < 24 && h.combat.weapon !== 'rlens'; k++) P.tap('KeyR', 0.15);
  const w = h.combat.weapon; P.face(O.crack.x, O.crack.z); P.tap('KeyK', 0.05); G.step(0.4);
  const st = G.story.t163, mk = st['_mk_crack'];
  return { w, shown: !!mk?.visible, lensT: +(st._lensT || 0).toFixed(1) }; });
check('ה the lens on the swap key\'s cycle; looked through at the cracked wall: its mark shows, for a while', r.w === 'rlens' && r.shown && r.lensT > 8, r);
r = await ev(() => { const G = game, R = G.rooms.bu_old; const e = R.exits.find((x) => x.room === 'bu_cata'); const t = P.through(e.x, e.z); P.settle();
  const C = G.rooms.bu_cata.t163, L = C.ladder; const u1 = P.use(L.x, L.z, { kind: 't163' }); P.settle();
  return { back: t.r, u1: u1.r, short: !!G.flags.t163_short, room: G.room?.id, hatch: !!G.rooms.butemple.t163.hatch.open, y: +G.hero.pos.y.toFixed(2) }; });
check('ד back in the catacombs, the Project\'s ladder unbolts the hatch and climbs to the east floor (t163_short)', r.short && r.room === 'butemple' && r.hatch, r);
await browser.close();
done();
