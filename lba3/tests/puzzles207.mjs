// PUZZLES-207 (docs/lba-maturity/PUZZLES-207.md; ?puzzles207=1, src/game/puzzles207.js): two more steps replaced by
// puzzles, each solved with the switch on and its old route confirmed with ?puzzles207=old, and saves crossing the switch.
//   A  chapter 3, Zoé at the lighthouse (story/chapter2.js, the lamp room's marks: interiors.js R.keeperMarks). ON:
//      Baldino's call breaks up ("first... the old keeper..."), Zoé says he must have marked the order; the objective
//      counts the marks; three dial turns with no mark read make the marks glint and Zoé point one out; a first wrong
//      broadcast is static only (no answer from Baldino); each mark read by input (E at the wall: its line); a save there
//      and Continue (the segment starts again from the workshop, the marks kept); a second wrong broadcast brings
//      (LOGBOOK-613, CLOSEUP-613, 11.12: with ?dials613 on the marks are the keeper's log on the desk, read by input:
//      p207_marks 7 at once, Zoé says the order as its page closes; the dials and the mic go through their close-up)
//      Baldino back through (the old "sun, wave, star"), a third the STUCK-190 toast; dials set by input and the
//      broadcast. The draws in the room against the switch off. OFF: the old riddle, no marks. Saves both ways.
//   B  chapter 9, Nara's stamp (story/council.js). ON: the petition shown, Nara wants something off the drill itself; a
//      menu of what he carries ("Show Nara"); Nothing yet; asked again, Twinsen thinks of the test stand; the petition
//      shown (wrong) twice: her line, then the toast naming the carbon; a save there and Continue; the carbon shown:
//      his line, hers, the stamp; the carbon still carried. A save without the carbon (no bore test): today's route.
//      OFF: today's route. The ON mid-puzzle save loaded OFF: today's route.
// Staged (logged ISO): the chapters by their flags (as tests/chapter2.mjs and chapter9.mjs); the walks between the
// workshop and the street skipped. Each step is played by input (tests/lib/player.js: walking, E, talk; a menu item
// clicked). Automated runtime only (SwiftShader, headless Chromium).
// Run: SERVE=1 node tests/puzzles207.mjs   [ONLY=A|B]  [SHOTS=dir: the play-camera pictures for the sheet]
import { launch, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
const ONLY = process.env.ONLY || 'AB';
const SHOTS = process.env.SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
const { check, done } = checker({ info: 'always' });
const ev = (f, a) => page.evaluate(f, a);
const iso = (s) => console.log('ISO  ' + s);
const is = (label, v, ok) => { check(label, !!ok(v), v); return v; };
const short = (l) => l.map((s) => String(s).slice(0, 48));
// a play-camera picture (with a line up, if one is)
const shot = async (n) => {
  if (!SHOTS) return;
  await ev(() => game.renderer.render());
  await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 80, timeout: 240000 }).catch((e) => console.log('  shot failed ' + e.message));
};
const SAVE = 'lba3_save_v1';
const snap = () => ev((k) => localStorage.getItem(k), SAVE);
const boot = async (on, mode, saved = null) => {
  await page.goto((process.env.GAME_URL || 'http://localhost:8123/') + '?nocine&puzzles207=' + (on ? '1' : 'old'), { waitUntil: 'load', timeout: 240000 });
  if (saved != null) await ev(([k, v]) => localStorage.setItem(k, v), [SAVE, saved]);
  await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: 480000 });
  await ev(() => { game.testFreeze = true; });
  await page.click(`[data-act="${mode}"]`, { timeout: 180000 });
  if (mode === 'new' && await page.isVisible('#confirmnew [data-act="newyes"]')) await page.click('#confirmnew [data-act="newyes"]', { timeout: 60000 });
  await page.addScriptTag({ path: HARNESS });
  await ev(() => {
    const G = window.game; G.testFreeze = true;
    window.SAID = []; window.TOASTS = [];
    const say0 = G.say.bind(G), toast0 = G.hud.toast.bind(G.hud);
    G.say = (name, lines, ...rest) => { window.SAID.push(...[].concat(lines)); return say0(name, lines, ...rest); };
    G.hud.toast = (k, ...rest) => { window.TOASTS.push(k); return toast0(k, ...rest); };
    window.T = {
      said() { return window.SAID.splice(0); },
      toasts() { return window.TOASTS.splice(0); },
      tp(x, z, fx, fz) { const h = G.hero; h.pos.set(x, G.physics.groundAt(x, z), z); h.angle = Math.atan2(fx - x, fz - z); h.onGround = true; h.vy = 0; h.vel?.set(0, 0); if (G.camRig.lba) G.camRig.lba.init = false; G.step(0.3); P.settle(); },
      obj() { G.updateObjective(); return document.querySelector('#pause-objective')?.textContent || ''; },
      // LOGBOOK-613: the objective's "The keeper's log" step, as shown: 'open', 'done' (ticked) or '' (not there)
      logStep() { G.updateObjective(); const s = [...document.querySelectorAll('#pause-objective .s')].find((e) => /keeper's log/i.test(e.textContent)); return !s ? '' : s.classList.contains('ok') ? 'done' : 'open'; },
      // (the panel's rows, its Leave row too: ANSWERS-269's "Show Nara" has "Nothing yet" there, as a shop's Leave)
      menu() { return G.state === 'shop' ? [...document.querySelectorAll('#shop .item, #shop .leave')].map((b) => b.textContent) : []; },
      // a menu item clicked by its text (as a player does)
      pick(re) { const b = [...document.querySelectorAll('#shop .item, #shop .leave')].find((x) => new RegExp(re).test(x.textContent)); if (!b || G.state !== 'shop') return { r: 'no item ' + re, menu: T.menu() }; b.click(); G.step(0.2); P.settle(); return { r: 'picked', state: G.state }; },
      // ANSWERS-269: the panel as the shops' (hud.js openShop): each row a picture and a name, no prices; the selected
      // thing large beside the list with its name, what it is and the key
      panel() { const el = document.querySelector('#shop'); const rows = [...el.querySelectorAll('.item')]; return { goods: el.classList.contains('goods'), rows: rows.length, pics: rows.filter((b) => b.querySelector('img.pic')).length, prices: el.querySelectorAll('.item b, .coins, .shop-price').length, sel: el.querySelector('button.sel')?.textContent, name: el.querySelector('.shop-name')?.textContent || '', what: el.querySelector('.shop-what')?.textContent || '', why: el.querySelector('.shop-why')?.textContent || '', big: !!el.querySelector('.shop-big canvas'), leave: el.querySelector('.leave')?.textContent }; },
      draws() { const R = G.renderer.renderer; let c = 0; for (let i = 0; i < 3; i++) { R.info.reset(); G.renderer.render(); c = R.info.render.calls; } return c; },
    };
    if (G.state === 'dialog') P.settle();
  });
};
const has = (l, re) => l.some((x) => re.test(x));

// ------------------------------------------------------------------ A: chapter 3's staging
// chapter 3 by its flags (as tests/chapter2.mjs), the plan told, the cog and the cylinder in hand; then Baldino (TALK)
// builds the key and the story cuts to Zoé in the lamp room
const toCh3 = () => ev(() => {
  const G = game; P.settle();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); G.step(0.5); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_cog: true, c2_cyl: true });
  G.story.applyFlags(); G.updateObjective(); G.step(0.3); P.settle();
  return { ch: G.flags.chapterKey, room: G.room?.id };
});
// Baldino (TALK): the key, then Zoé's segment (or, with the key made, the segment again)
const toZoe = () => ev(() => {
  const G = game; T.said(); T.toasts();
  const k = P.talk('baldino');
  for (let i = 0; i < 200 && (G.trans || G.state !== 'play'); i++) { G.step(1 / 30); if (G.state === 'dialog') P.settle(); }
  P.settle();
  return { k: k.r, room: G.room?.id, body: G.hero.body, key: !!G.flags.c2_key, said: T.said(), obj: T.obj(), logStep: T.logStep(), dials: [...(G.story.cur.dials || [])] };
});
// E at a thing of the lamp room, by input (walked to, faced): a dial (id dial1..3), the mic, or a keeper's mark (i 0..2)
// (LOGBOOK-613: the marks are gone with ?dials613 on; the keeper's log on the desk ('log') holds the order. CLOSEUP-613:
//  E at a dial opens the dials' close-up, P.use turns that dial there once; at the mic it is kept open and its Broadcast
//  pressed (the screen's own key); at the log its page closes with the key. A caption counts as said)
const useL = (what) => ev((what) => {
  const G = game, R = G.room; T.said(); T.toasts();
  const m = typeof what === 'number' ? R.keeperMarks[R.keeperMarks.findIndex((x) => x.i === what)] : what === 'log' ? R.keeperLog : R.searches.find((s) => s.id === what);
  const kind = typeof what === 'number' ? 'p207mark' : what === 'log' ? 'p207log' : what === 'mic' ? 'c2mic' : 'c2dial';
  // (a mark: walked up to and faced first, as a player does; the prompt there is the mark's, not a dial's or the mic's)
  let first = null;
  if (typeof what === 'number' || what === 'log') { P.go(m.sx, m.sz, { tol: 0.35 }); P.face(m.mx, m.mz); first = P.target()?.kind ?? null; const c = R.group.position, h = G.hero.pos; first += ' @' + Math.round((Math.atan2(h.x - c.x, h.z - c.z) * 180 / Math.PI + 360) % 360) + 'deg r' + Math.hypot(h.x - c.x, h.z - c.z).toFixed(2); }
  const dial = /^dial(\d)$/.exec(what);
  const u = P.use(m.x, m.z, { kind, near: 0.6, closeup: what === 'mic' || dial ? 'keep' : 'use' });
  let cu = u.closeup;
  // (the mic: its Broadcast, after the three dials; a dial: that dial picked in the close-up and turned, whichever dial's
  //  prompt opened it: from dial 3's spot the prompt can be dial 2's, as a player would see and pick the right one)
  if (what === 'mic' && G.closeup613) { cu = P.cu(G.story.cur.dials?.length ?? 3); P.cuClose(); }
  else if (dial && G.closeup613) { cu = P.cu(+dial[1] - 1); P.cuClose(); }
  const capSaid = cu?.texts || [];
  for (let i = 0; i < 40 && (G.trans || G.state !== 'play'); i++) { G.step(0.1); if (G.state === 'dialog') P.settle(); }
  const f = G.flags;
  return { u: u.r, cu: !!cu, first, kind: u.target?.kind, label: u.target?.label, said: [...capSaid, ...T.said()], toasts: T.toasts(), marks: f.p207_marks || 0, wrong: f.p207_wrong || 0, glint: !!f.p207_glint, dials: [...(G.story.cur.dials || [])], broadcast: !!f.c2_broadcast, room: G.room?.id, body: G.hero.body };
}, what);
// the dials set to sun, wave, star by input (each turned until it shows its own)
const setDials = async () => { let r; for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) { const d = await ev(() => [...(game.story.cur.dials || [1, 2, 0])]); if (d[i] === i) break; r = await useL('dial' + (i + 1)); } return ev(() => [...game.story.cur.dials]); };
const broadcast = async () => { const r = await useL('mic'); await ev(() => { const G = game; for (let i = 0; i < 300 && (G.trans || G.state !== 'play'); i++) { G.step(1 / 30); if (G.state === 'dialog') P.settle(); } P.settle(); }); return { ...r, after: await ev(() => ({ broadcast: !!game.flags.c2_broadcast, room: game.room?.id, body: game.hero.body })) }; };
// the room seen from where she stands in, for the draw count and a picture
const roomView = () => ev(() => { const G = game, R = G.room; T.tp(R.spawn.x, R.spawn.z, R.group.position.x, R.group.position.z); for (let i = 0; i < 20; i++) G.step(0.1); const r = G.renderer.renderer, c = []; for (let i = 0; i < 3; i++) { r.info.reset(); G.renderer.render(); c.push(r.info.render.calls); } let n = 0; R.group.traverse((o) => { if (o.isMesh) n++; }); return { calls: Math.min(...c), meshes: n }; });

// ------------------------------------------------------------------ B: chapter 9's staging
// chapter 9 by its flags (as tests/chapter9.mjs: the bore test run in chapter 4, the carbon kept), the petition by flag
const toCh9 = (strip = true) => ev((strip) => {
  const G = game; P.settle();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 7, chapterKey: 'evacuation', c1_water: true, c1_done: true, c2_shield: true, c2_mill_north: true, c8_started: true, c8_vesk: true, c8_done: true, zt_v: 1, zt_water: true, ...(strip ? { dt_v: 1, dt_strip: true } : {}) });
  G.hero.hasBall = true; G.story.nextChapter(); G.step(0.5); P.settle();
  Object.assign(G.flags, { c9_form: true }); G.story.applyFlags(); G.updateObjective(); G.step(0.3); P.settle();
  return { ch: G.flags.chapterKey, room: G.room?.id, strip: G.story.items().some((x) => x.id === 'tstrip'), petition: G.story.items().some((x) => x.id === 'petition') };
}, strip);
// Nara (TALK); a menu, if one opens, is left open for the caller
const talkNara = () => ev(() => {
  const G = game; T.said(); T.toasts();
  const k = P.talk('nara');
  return { k: k.r, state: G.state, menu: T.menu(), said: T.said(), toasts: T.toasts(), nara: !!G.flags.c9_nara, ask: G.flags.p207_naraAsk || 0, no: G.flags.p207_naraNo || 0 };
});
const pick = (re) => ev((re) => {
  const G = game; const p = T.pick(re); P.settle();
  return { p: p.r, state: G.state, said: T.said(), toasts: T.toasts(), nara: !!G.flags.c9_nara, no: G.flags.p207_naraNo || 0, strip: G.story.items().some((x) => x.id === 'tstrip'), obj: T.obj() };
}, re);

if (ONLY.includes('A')) {
  // ================================================================ A ON
  await boot(true, 'new');
  iso('chapter 3 by its flags, the cog and the cylinder in hand: ' + JSON.stringify(await toCh3()));
  const a1 = await toZoe();
  is('A ON INPUT: Baldino (TALK) builds the key; Zoé in the lamp room; his call breaks up after "first... the old keeper"; she says he must have marked the order; the objective counts the marks (0/3)', { ...a1, said: short(a1.said) }, (v) => v.key && v.room === 'lighttop' && v.body === 'zoe' && has(a1.said, /first\.\.\. the old keeper/) && has(a1.said, /marked the order somewhere/) && !has(a1.said, /what wakes us/) && /keeper's log/i.test(v.obj));
  const marks = await ev(() => ({ log: !!game.room.keeperLog, marks: game.room.keeperMarks?.length ?? 0, step: T.logStep() }));
  is('A ON (LOGBOOK-613): the keeper\'s log in the room (not the window marks), its step open in the objective', marks, (v) => v.log && v.step === 'open');
  await shot('a-on-0-room');
  // rung 2 by dials alone: three turns, no mark read
  const t1 = await useL('dial1'); const t2 = await useL('dial2'); const t3 = await useL('dial3');
  is('A ON INPUT: three dial turns (E, each in the dials\' close-up) with the log not read: the log glints; Zoé (the caption): "his logbook\'s lying open"', { t1: t1.kind, t3: { ...t3, said: short(t3.said) } }, (v) => v.t1 === 'c2dial' && t1.cu && v.t3.glint && has(t3.said, /logbook's lying open/));
  await ev(() => { for (let i = 0; i < 12; i++) game.step(0.1); });
  await shot('a-on-1-glint');
  const w1 = await useL('mic');
  is('A ON INPUT: a first wrong broadcast (E at the mic, Broadcast in its close-up): static only, Baldino does not give the order', { ...w1, said: short(w1.said) }, (v) => v.kind === 'c2mic' && v.cu && v.wrong === 1 && has(w1.said, /Just static/) && !has(w1.said, /Sun, wave, star/) && !v.toasts.includes('p190_c2_mic2'));
  const rl = await useL('log');
  is('A ON INPUT (LOGBOOK-613): the keeper\'s log read (walked to, faced: its prompt; E opens the page, E closes it): all three marks (p207_marks 7); Zoé says the order, sun, wave, star; the log step ticked', { first: rl.first, label: rl.label, marks: rl.marks, said: short(rl.said), step: await ev(() => T.logStep()) }, (v) => /^p207log /.test(v.first) && rl.cu && v.marks === 7 && has(rl.said, /sun, wave, star/i) && v.step === 'done');
  if (SHOTS) { await ev(() => { const G = game, m = G.room.keeperLog; P.go(m.sx, m.sz, { tol: 0.35 }); P.face(m.mx, m.mz); P.tap('KeyE', 0.1); G.step(0.6); }); await shot('a-on-2-read'); await ev(() => { if (game.closeup613) P.cuClose(); P.settle(); }); }
  await ev(() => game.save(false));
  const S1 = await snap();
  await boot(true, 'continue', S1);
  const a2 = await ev(() => { const G = game; P.settle(); for (let i = 0; i < 60 && (G.trans || G.room?.id === 'lighttop'); i++) { G.step(0.1); P.settle(); } return { room: G.room?.id, body: G.hero.body, zoeStart: !!G.flags.c2_zoeStart, marks: G.flags.p207_marks, wrong: G.flags.p207_wrong }; });
  const a3 = await toZoe();
  is('A ON: a save mid-puzzle → Continue: back in the workshop as Twinsen; Baldino (TALK) starts the segment again; the marks read and the wrong count kept (3/3), the dials as at the start', { a2, a3: { ...a3, said: short(a3.said) } }, (v) => v.a2.body !== 'zoe' && !v.a2.zoeStart && v.a2.marks === 7 && v.a2.wrong === 1 && v.a3.room === 'lighttop' && v.a3.body === 'zoe' && /keeper's log/i.test(v.a3.obj) && v.a3.logStep === 'done' && v.a3.dials.join() === '1,2,0');
  const dOn = await roomView();   // (the draws: here and in the OFF run below, the same path: Continue from S1, Baldino, the room)
  const w2 = await useL('mic');
  is('A ON INPUT: a second wrong broadcast: Baldino comes back through, "Sun, wave, star"', { ...w2, said: short(w2.said) }, (v) => v.wrong === 2 && has(w2.said, /Sun, wave, star/) && !v.toasts.includes('p190_c2_mic2'));
  const w3 = await useL('mic');
  is('A ON INPUT: a third wrong broadcast: the plain toast (which dial is which word)', { ...w3, said: short(w3.said) }, (v) => v.wrong === 3 && v.toasts.includes('p190_c2_mic2'));
  const ds = await setDials();
  const b1 = await broadcast();
  is('A ON INPUT: the dials turned (E) to sun, wave, star; the broadcast (E at the mic); back to Twinsen', { ds, b1: b1.after, said: short(b1.said) }, (v) => v.ds.join() === '0,1,2' && v.b1.broadcast && v.b1.body === 'twinsen');

  // ================================================================ A: the ON mid-puzzle save, OFF
  await boot(false, 'continue', S1);
  await ev(() => { const G = game; P.settle(); for (let i = 0; i < 60 && (G.trans || G.room?.id === 'lighttop'); i++) { G.step(0.1); P.settle(); } });
  const x1 = await toZoe();
  const x1m = await ev(() => (game.room.keeperMarks?.length ?? 0) + (game.room.keeperLog ? 1 : 0));
  const dOff = await roomView();
  await shot('a-off-0-room');
  is('A: the save taken mid-puzzle ON, loaded OFF: the segment again with the old riddle ("what wakes us"), no marks and no log in the room, no marks or log line in the objective', { room: x1.room, said: short(x1.said), marks: x1m, obj: x1.obj }, (v) => v.room === 'lighttop' && has(x1.said, /what wakes us/) && !has(x1.said, /old keeper/) && v.marks === 0 && !/marks|keeper's log/i.test(v.obj));
  is('A: the draws in the lamp room from the stair, ON against OFF (the same path: S1 continued, the segment again): the keeper\'s log adds at most three meshes and 3 draws', { on: dOn, off: dOff, d: dOn.calls - dOff.calls, dm: dOn.meshes - dOff.meshes }, (v) => Math.abs(v.d) <= 3 && v.dm <= 3);   // (LOGBOOK-613: the keeper's log on the desk in place of the window marks: at most 3 meshes, still 3 draws at most)
  const xw = await useL('mic');
  is('A OFF INPUT: a first wrong broadcast: Baldino gives the order at once (the old way)', { ...xw, said: short(xw.said) }, (v) => has(xw.said, /Sun, wave, star/) && v.wrong === 1);
  await useL('dial1');   // (mid-puzzle, OFF)
  await ev(() => game.save(false));
  const S2 = await snap();
  await setDials();
  const xb = await broadcast();
  is('A OFF INPUT: the dials set (E) and the broadcast: back to Twinsen', xb.after, (v) => v.broadcast && v.body === 'twinsen');

  // ================================================================ A: a save taken OFF mid-puzzle, ON
  await boot(true, 'continue', S2);
  await ev(() => { const G = game; P.settle(); for (let i = 0; i < 60 && (G.trans || G.room?.id === 'lighttop'); i++) { G.step(0.1); P.settle(); } });
  const y1 = await toZoe();
  const y1m = await ev(() => !!game.room.keeperLog);
  is('A: a save taken OFF mid-puzzle, loaded ON: the segment with the broken call and the keeper\'s log (LOGBOOK-613: in place of the three marks)', { room: y1.room, said: short(y1.said), log: y1m }, (v) => v.room === 'lighttop' && has(y1.said, /old keeper/) && v.log);
  await setDials();
  const yb = await broadcast();
  is('A ON INPUT: from there, dials set and broadcast', yb.after, (v) => v.broadcast && v.body === 'twinsen');
}

if (ONLY.includes('B')) {
  // ================================================================ B ON
  await boot(true, 'new');
  iso('chapter 9 by its flags, the bore test run in chapter 4 (the carbon kept), the petition in hand: ' + JSON.stringify(await toCh9(true)));
  const n1 = await talkNara();
  is('B ON INPUT: Nara (TALK) with the petition: her customers\' families; Twinsen\'s case; she wants something off the drill itself; a menu "Show Nara" of what he carries, the carbon and the petition among them; no stamp', { ...n1, said: short(n1.said) }, (v) => v.state === 'shop' && has(n1.said, /half my customers/) && has(n1.said, /off the drill itself/) && has(v.menu, /Carbon Copy of Test 14/) && has(v.menu, /Petition/) && has(v.menu, /Nothing yet/) && !v.nara);
  const pn = await ev(() => { const a = T.panel(); P.tap('ArrowDown', 0.1); const b = T.panel(); P.tap('ArrowUp', 0.1); return { a, b }; });
  is('B ON (ANSWERS-269): "Show Nara" in the shops\' panel: a picture and a name on every row, no prices or purse; the selected thing large beside the list with its name, what it is and the key that shows it; ↓ moves to the next and its words follow; "Nothing yet" is the Leave row', pn, (v) => v.a.goods && v.a.rows >= 2 && v.a.pics === v.a.rows && v.a.prices === 0 && v.a.big && v.a.sel === v.a.name && v.a.what.length > 10 && /show/i.test(v.a.why) && v.a.leave === 'Nothing yet' && v.b.sel === v.b.name && v.b.name !== v.a.name && v.b.what !== v.a.what);
  await shot('b-on-1-menu');
  const n2 = await pick('Nothing yet');
  is('B ON INPUT: "Nothing yet" (clicked): back in play, no stamp', n2, (v) => v.state === 'play' && !v.nara);
  const n3 = await talkNara();
  is('B ON INPUT: Nara asked again (TALK): "something off the drill"; Twinsen thinks of the test stand on Desert Island; the menu', { ...n3, said: short(n3.said) }, (v) => v.state === 'shop' && has(n3.said, /Something off the drill, Twinsen/) && has(n3.said, /test stand, on Desert Island/) && v.ask === 2);
  const n4 = await pick('^Petition');
  is('B ON INPUT: the petition shown (wrong): "won\'t mean a thing to the crews", no stamp', { ...n4, said: short(n4.said) }, (v) => !v.nara && v.no === 1 && has(n4.said, /won't mean a thing/) && !v.toasts.includes('p207_how_strip'));
  await talkNara();
  const n5 = await pick('^Petition');
  is('B ON INPUT: the petition shown again: the toast naming the carbon of test 14', n5, (v) => !v.nara && v.no === 2 && v.toasts.includes('p207_how_strip'));
  await ev(() => game.save(false));
  const S3 = await snap();
  await boot(true, 'continue', S3);
  const n6 = await talkNara();
  is('B ON: a save mid-puzzle → Continue: the counts kept; Nara (TALK) again: the toast at once, the menu', { ...n6, said: short(n6.said) }, (v) => v.state === 'shop' && v.no === 2 && v.toasts.includes('p207_how_strip') && !v.nara);
  if (SHOTS) { await ev(() => { const G = game, b = [...document.querySelectorAll('#shop .item')].find((x) => /Carbon Copy/.test(x.textContent)); b?.click(); G.step(0.3); for (let i = 0; i < 1 && G.state === 'dialog'; i++) P.tap('KeyE', 0.2); G.step(0.3); }); await shot('b-on-2-show'); }
  const n7 = SHOTS ? await ev(() => { const G = game; P.settle(); return { p: 'picked', state: G.state, said: T.said(), toasts: T.toasts(), nara: !!G.flags.c9_nara, no: G.flags.p207_naraNo || 0, strip: G.story.items().some((x) => x.id === 'tstrip'), obj: T.obj() }; }) : await pick('Carbon Copy');
  is('B ON INPUT: the carbon shown (clicked): Twinsen reads the traces; Nara: three, a rest, three, the crews\' knock; the stamp; the carbon still carried (for the archive)', { ...n7, said: short(n7.said) }, (v) => v.nara && v.strip && has(n7.said, /top trace is the drill/) && has(n7.said, /call it settling/) && has(n7.said, /coral flower/));
  const n8 = await talkNara();
  is('B ON INPUT: Nara after (TALK): no menu, none of the puzzle\'s lines (her own after-lines, as with the switch off)', { ...n8, said: short(n8.said) }, (v) => v.state === 'play' && v.nara && !has(n8.said, /off the drill/) && v.said.length > 0);

  // ================================================================ B: the ON mid-puzzle save, OFF
  await boot(false, 'continue', S3);
  const x3 = await talkNara();
  is('B: the save taken mid-puzzle ON, loaded OFF: Nara stamps on hearing him (today\'s route, no menu)', { ...x3, said: short(x3.said) }, (v) => v.nara && v.state === 'play' && has(x3.said, /your Zoé on the radio/));

  // ================================================================ B ON without the carbon (no bore test in this game)
  const S4 = JSON.stringify((() => { const o = JSON.parse(S3); delete o.flags.dt_strip; delete o.flags.dt_v; for (const k of Object.keys(o.flags)) if (k.startsWith('p207_')) delete o.flags[k]; return o; })());
  await boot(true, 'continue', S4);
  const x4 = await talkNara();
  is('B ON: a chapter-9 save with no carbon (a game without the bore test): Nara stamps on hearing him (today\'s route), nothing asked for that cannot be had', { ...x4, said: short(x4.said) }, (v) => v.nara && v.state === 'play' && has(x4.said, /your Zoé on the radio/));

  // ================================================================ B OFF (the game as before)
  await boot(false, 'new');
  await toCh9(true);
  if (SHOTS) { await ev(() => { const G = game, n = P.npc('nara'); T.tp(n.pos.x + Math.sin(n.angle) * 1.6, n.pos.z + Math.cos(n.angle) * 1.6, n.pos.x, n.pos.z); P.tap('KeyE', 0.2); G.step(0.4); }); await shot('b-off-1-nara'); }
  const o1 = await talkNara();
  is('B OFF INPUT: Nara (TALK): today\'s route, the stamp at once', { ...o1, said: short(o1.said) }, (v) => v.nara && v.state === 'play' && has(o1.said, /your Zoé on the radio/));
}

await browser.close();
done();
