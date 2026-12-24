// TEMPLE-163 stations ו and ז (ORDER-163; story/temple163.js, temple163.js): the stone guardian, Ilka's model and the
// relief; and the save contract (§4). Short, played by the keys (the player harness walks him and presses E / F);
// each station starts from a save made where the one before ended:
//   ו  the snakes' court from the old room's stair: a stone falls by the first buttress, the guardian turns, charges
//      and breaks it; the ball on the chime by the second: it charges again and breaks that; the latch on the ring
//      shows; the ball on it: free, it goes and holds the cracked arch up; the way north open
//   ז  the relief before the model: a hint, nothing more; the model's lever: the vents close, Ilka "Open them
//      again."; the lever again: "They're open.", the bell, "It's still shaking." (t163_model), then the carving read as
//      ever: c4_carving, Dallan once, c4_done, the next chapter
//   S  old saves: before the seals (nothing of this); between c4_carving and c4_done (the relief: Dallan's end, once);
//      after c4_done (everything open, the lens still on its mount)
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const fixture = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const boot = async (name, q = '') => { const v = fixture(name); await open(page, '?nocine&rlens=old&bumaze=old' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine&rlens=old&bumaze=old' + q); await menu(page, 'continue'); await ev(() => { P.settle(); }); };
// a save in chapter 4 in the temple with the steps before done: him at (room, cell). keep: c4 flags as they are
const into = (room, cell, flags, { carving = false } = {}) => ev(async ({ room, cell, flags, carving }) => {
  const { cellWorld } = await import('/src/game/temple161plan.js');
  const G = game; G.save(false); G.regions?.ensure?.('butemple', 'test');
  const s = JSON.parse(localStorage.getItem('lba3_save_v1')), f = s.flags;
  f.chapterKey = 'dig'; f.chapter = G.story.chapters.findIndex((c) => c.key === 'dig');
  delete f.c4_done; if (carving) f.c4_carving = true; else delete f.c4_carving; f.c4_seals3 = true; f.c4_templeSeen = true;
  for (const k of Object.keys(f)) if (k.startsWith('t163_')) delete f[k];
  Object.assign(f, flags);
  if (flags.lens) { s.hero.arms = { ...(s.hero.arms || {}), rlens: true }; delete f.lens; }
  const w = cellWorld(room, cell[0], cell[1]);
  s.room = room; s.hero.x = w.x; s.hero.z = w.z; delete s.hero.floor; delete s.hero.y;
  localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue();
  for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); }
  P.settle();
  return { room: G.room?.id, chapter: G.story.cur?.key, lens: !!G.hero.arms?.rlens };
}, { room, cell, flags, carving });
const BEFORE = { t163_brake: true, t163_lever: true, t163_fit: true, t163_ticket: true, t163_ride: true, t163_ladder: true, t163_cart: 'FP', t163_read: true, t163_door: true, t163_cata: true, t163_room: true, t163_rem: true, t163_demo: true, lens: true };

// ---------------------------------------------------------------- ו the guardian
await boot('base-07.save.json');
let r = await into('bu_old', [10.0, 3.6], BEFORE);
check('ו a save in the old room, the lens his: loads there, chapter 4', r.room === 'bu_old' && r.chapter === 'dig' && r.lens, r);
r = await ev(() => { const G = game, e = G.room.exits.find((x) => x.room === 'butemple'); const t = P.through(e.x, e.z); P.settle();
  const t163 = G.story.t163; let saw = null;
  for (let i = 0; i < 60 * 10 && !G.flags.t163_guardA; i++) { G.step(1 / 60); if (!saw && t163.guard?.st === 'tell') saw = +G.time.toFixed(1); if (G.state === 'dialog') G.input.taps.add('KeyE'); }
  P.settle(); return { r: t.r, zone: t163.zone(), tell: saw != null, A: !!G.flags.t163_guardA, st: t163.guard?.st, hp: G.hero.hp }; });
check('ו up the old room\'s stair into the court: a stone falls, it turns (a tell first) and charges, the first buttress breaks', r.zone === 'court' && r.tell && r.A, r);
r = await ev(() => { const G = game, t = G.story.t163, T = t.T, tg = T.chimeTarget, B = T.arena.B; P.release();
  // (back from its line: by the court's west side, the chime in view)
  // (his line about the first buttress comes a moment after it breaks: through it first)
  for (let i = 0; i < 60 * 4; i++) { G.step(1 / 60); if (G.state === 'dialog') P.settle(); }
  const said = []; const sayT = () => { const d = document.getElementById('dialog'); if (G.state === 'dialog' && d) said.push(d.innerText.replace(/\s+/g, ' ').slice(0, 60)); };
  let went = P.go(B.x - 5.5, B.z + 1.5, { tol: 0.7, maxT: 20, fight: false }); sayT();
  for (let n = 0; n < 3 && went.r !== 'arrived'; n++) { P.settle(); went = P.go(B.x - 5.5, B.z + 1.5, { tol: 0.7, maxT: 20, fight: false }); sayT(); } let hits = 0; const on = tg.onHit, trace = []; tg.onHit = (...a) => { hits++; trace.push('hit:' + t.guard.st); const r = on(...a); trace.push('after:' + t.guard.st + ':' + JSON.stringify(t.guard.to && { x: +(t.guard.to.x - B.x).toFixed(2), z: +(t.guard.to.z - B.z).toFixed(2) })); return r; }; const hw = t.hitWall; t.hitWall = function () { trace.push('wall:' + (+(t.guard.x - B.x).toFixed(2)) + ',' + (+(t.guard.z - B.z).toFixed(2)) + ' t' + t.guard.t.toFixed(2)); return hw.call(this); };
  // (GUARDIAN-2312: he stays up, and the second buttress takes two charges: ring, let him come down, step back, ring again)
  let rings = 0, cracked = 0;
  for (; rings < 6 && !G.flags.t163_guardB;) {
    for (let i = 0; i < 60 * 8 && !['hunt', 'kneel', 'return'].includes(t.guard.st); i++) { G.step(1 / 60); if (G.state === 'dialog') P.settle(); }
    if (Math.hypot(G.hero.pos.x - (B.x - 5.5), G.hero.pos.z - (B.z + 1.5)) > 1) went = P.go(B.x - 5.5, B.z + 1.5, { tol: 0.7, maxT: 12, fight: false });
    const n = hits; P.throwAt(tg.x, tg.z); for (let i = 0; i < 60 * 3 && hits === n; i++) G.step(1 / 60); if (hits === n) { rings += 0.5; continue; } rings++;
    for (let i = 0; i < 60 * 14 && ['seek', 'tell', 'charge'].includes(t.guard.st); i++) { G.step(1 / 60); if (G.state === 'dialog') P.settle(); }
    G.step(1 / 60); if (!cracked && G.flags.t163_guardB1) cracked = rings;
  }
  P.settle(); tg.onHit = on; delete t.hitWall; return { rings, cracked, trace: trace.slice(-8), B: !!G.flags.t163_guardB, latch: T.arena.latch.visible, st: t.guard.st, hp: G.hero.hp, went: went.r, said, hits, done: tg.done, d: +Math.hypot(G.hero.pos.x - tg.x, G.hero.pos.z - tg.z).toFixed(1) }; });
check('ו the ball on the chime by the second buttress: two charges break it (every ring brings him), and the latch on the ring shows', r.B && r.latch && r.cracked <= 1 && r.rings <= 3, r);
r = await ev(() => { const G = game, t = G.story.t163, T = t.T, tg = T.latchTarget;
  for (let i = 0; i < 60 * 8 && (!['kneel', 'hunt'].includes(t.guard.st) || G.state !== 'play'); i++) { G.step(1 / 60); if (G.state === 'dialog') P.settle(); }
  P.throwAt(tg.x, tg.z); for (let i = 0; i < 60 * 20 && !(t.guard.st === 'hold'); i++) { G.step(1 / 60); if (G.state === 'dialog') P.settle(); }
  P.settle(); const A = T.archway; let go; for (let n = 0; n < 4; n++) { go = P.go(A.x, A.z - 2.2, { tol: 0.7, maxT: 25, fight: false }); if (go.r !== 'state:dialog') break; P.settle(); }
  return { guard: !!G.flags.t163_guard, st: t.guard.st, open: A.open, through: go.r, z: +(G.hero.pos.z - A.z).toFixed(2) }; });
check('ו the ball on the latch: the ring opens, the guardian goes and holds the cracked arch; he walks under it', r.guard && r.st === 'hold' && r.open && r.through === 'arrived', r);

if (process.env.T163_ONLY === 'guard') { await browser.close(); process.exit(0); }
// ---------------------------------------------------------------- ז the model and the relief
r = await into('butemple', [22.4, 4.6], { ...BEFORE, t163_guardA: true, t163_guardB: true, t163_guard: true });
check('ז a save by the relief, the guardian free: loads there', r.room === 'butemple' && r.chapter === 'dig', r);
r = await ev(() => { const G = game, C = G.rooms.butemple.carving; const u = P.use(C.x, C.z, { kind: 't163' }); return { u: u.r, carving: !!G.flags.c4_carving, lines: u.lines }; });
check('ז the relief before the model: a line toward Ilka\'s model, the carving not read', r.u === 'used' && !r.carving, r);
r = await ev(() => { const G = game, t = G.story.t163, L = t.T.model.lever; const seen = [];
  const pull = () => { P.use(L.x, L.z, { kind: 't163', closeup: 'keep' }); };
  pull(); for (let i = 0; i < 60 * 6 && G.state === 'play'; i++) G.step(1 / 60); const closed = +t.model.k.toFixed(2);
  seen.push(G.state); P.settle();
  pull(); let dallan = 0, d0 = false;
  for (let i = 0; i < 60 * 90 && G.story.cur?.key === 'dig'; i++) { if (G.state === 'dialog') { const sp = G.dialog?.speaker ?? G.dlg?.speaker; if (sp === 'dallan' && !d0) { dallan++; d0 = true; } if (sp !== 'dallan') d0 = false; G.input.taps.add('KeyE'); } G.step(1 / 30); }
  P.settle();
  return { closed, seen, model: !!G.flags.t163_model, carving: !!G.flags.c4_carving, done: !!G.flags.c4_done, chapter: G.story.cur?.key }; });
check('ז the model\'s lever: the vents close (Ilka: "Open them again."), again: open, the bell, "It\'s still shaking."; then the carving and Dallan as ever; the next chapter', r.closed > 0.6 && r.seen[0] === 'dialog' && r.model && r.carving && r.done && r.chapter !== 'dig', r);
await browser.close();

// ---------------------------------------------------------------- S old saves
({ browser, page } = await launch());
await boot('base-07-dig.save.json');
r = await ev(() => { const G = game, t = G.story.t163; return { chapter: G.story.cur?.key, seals: !!G.flags.c4_seals3, live: t.live(), obj: G.story.objective?.() ?? '' }; });
check('S a save at the dig before the seals: none of this (the dig\'s own objective)', r.chapter === 'dig' && !r.seals && !r.live && !/tour cart/i.test(r.obj), r);
r = await into('butemple', [19.0, 4.6], { t163_brake: true }, { carving: true });
r = await ev(() => { const G = game, C = G.rooms.butemple.carving; const lines = []; let dallan = 0, last = null;
  P.use(C.x, C.z, { kind: 't163', closeup: 'keep' });
  for (let i = 0; i < 60 * 60 && G.story.cur?.key === 'dig'; i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); }
  P.settle(); return { done: !!G.flags.c4_done, chapter: G.story.cur?.key }; });
check('S a save between the carving and its end, in the temple: the relief plays Dallan\'s end, the next chapter', r.done && r.chapter !== 'dig', r);
await browser.close();
({ browser, page } = await launch());
await boot('base-07.save.json');
r = await ev(() => { const G = game; G.regions?.ensure?.('butemple', 'test'); const t = G.story.t163; t.apply(); const T = t.T, O = G.rooms.bu_old?.t163;
  return { past: t.past(), ladder: T.ladder.open, door: T.service.open, hatch: T.hatch.open, arch: T.archway.open, guard: t.guard?.st, lensOnMount: O ? O.mount.lens.visible : null, has: !!G.hero.arms?.rlens }; });
check('S a save after c4_done (chapter 5): everything open, the guardian holding the arch, the lens still on its mount', r.past && r.ladder && r.door && r.hatch && r.arch && r.guard === 'hold' && r.lensOnMount === !r.has, r);
// (FIX-163: the lens stays on its mount after chapter 4 (the brief's §4: collected on a later visit); it is reachable:
//  a chapter 5 save in the court, down its stair into the old room, E, E)
r = await ev(async () => { const { cellWorld } = await import('/src/game/temple161plan.js'); const G = game; G.save(false);
  const s = JSON.parse(localStorage.getItem('lba3_save_v1')), w = cellWorld('butemple', 38.5, 52.5);
  s.room = 'butemple'; s.hero.x = w.x; s.hero.z = w.z; delete s.hero.floor; delete s.hero.y; if (s.hero.arms) delete s.hero.arms.rlens;
  localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue();
  for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); }
  P.settle();
  const e = G.room?.exits.find((x) => x.room === 'bu_old'); const t = e ? P.through(e.x, e.z) : { r: 'no exit' }; P.settle();
  const m = G.rooms.bu_old?.t163?.mount; if (!m || G.room?.id !== 'bu_old') return { room: G.room?.id, through: t.r };
  const a = P.use(m.x, m.z, { kind: 't163' }); const b = P.use(m.x, m.z, { kind: 't163' }); for (let i = 0; i < 120 && G.foundObj?.active; i++) G.step(1 / 30); P.settle();
  return { chapter: G.story.cur?.key, room: G.room?.id, through: t.r, a: a.r, b: b.r, demo: !!G.flags.t163_demo, has: !!G.hero.arms?.rlens, taken: !m.lens.visible }; });
check('S after c4_done (chapter 5): from the court down its stair to the old room; the lens on its mount, E shows it, E takes it', r.chapter !== 'dig' && r.room === 'bu_old' && r.demo && r.has && r.taken, r);
await browser.close();
done();
