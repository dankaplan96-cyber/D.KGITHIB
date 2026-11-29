// P211 (docs/lba-maturity/TRALU-211.md; src/game/story/wave4.js H-11, src/game/tralucave.js, src/game/raphsong.js):
// Raph's guitar case from Tralu's cave to Raph on Otringal, played by INPUT (tests/lib/player.js: walking, E, menu picks)
// from the campaign's chapter-2 save (tests/fixtures/campaign/base-03: format 5, made before wave 4 and P211), loaded
// through Continue as a player would:
//   1. chapter 2, Citadel: in by the plateau's door; the case on the back wall ("Take", E) before anyone has named Raph:
//      the lid read, "plays on Otringal now", no passenger flights yet; in the pockets; the journal's "Raph's guitar"
//      with the wait; the postcard not marked read by a reload of the flags
//   2. the one whole egg on the terrace (E): warm, left where it is; again: "Still whole"
//   3. ISO (logged): the story moved on to chapter 4 by its flags (the flights open); the journal's wait gone
//   4. the tavern: the postcard behind the bar (E): "Four strings too many", and the case already in his pocket
//   5. the spaceship from Citadel Spaceport (ISO: put ~8 m from its point, as tests/travel.mjs; the walk, E and the
//      menu by input), the shuttle from Zeelich's spaceport island to Otringal (walk, E, menu)
//   6. Raph by the bar's door (TALK): his case; he tunes up (the guitar on his lap), the four sung lines (the tune asked
//      for: raphsong.js), the tip jar: 20 kashes, once; the case out of the pockets; the journal done
//   7. Raph again (TALK): his own line, no second tune stacked, no kashes
//   8. Save & quit → Continue: the flags kept, the kashes once, Raph his own line; the case gone from the cave
// SHOTS=dir (default captures/tralu-211): the case in the cave, Raph receiving it (mid-song), the reward (the toast), the egg,
// at deviceScaleFactor 2, the play camera. SERVE=1 answers this checkout's files by request routing.
// Automated runtime only (SwiftShader, headless Chromium): the tune is checked as asked for, not listened to.
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
const FIX = fileURLToPath(new URL('./fixtures/campaign/base-03.save.json', import.meta.url));
const SHOTS = process.env.SHOTS ?? fileURLToPath(new URL('../captures/tralu-211', import.meta.url));
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const { browser, page } = await launch({ scale: 2 });
const ev = (f, a) => page.evaluate(f, a);
const iso = (s) => console.log('ISO  ' + s);
const shot = async (n) => { if (!SHOTS) return; await ev(() => { game.renderer.render(); }); await page.screenshot({ path: path.join(SHOTS, n + '.png'), timeout: 240000 }); };
const said = () => ev(() => { if (!window._said) { window._said = []; const sv = game.say; game.say = function (n, lines, ...a) { window._said.push(...[].concat(lines)); return sv.call(this, n, lines, ...a); }; } const s = window._said.slice(); window._said.length = 0; return s; });
const has = (lines, re) => lines.some((l) => re.test(l));
const helpers = () => ev(async () => {
  window.W4 = (await import('/src/game/wave4world.js')).W4;
  window.SONG = (await import('/src/game/raphsong.js')).RAPH_SONG;
  window.w4r = () => Object.fromEntries(Object.entries(game.flags).filter(([k]) => k.startsWith('w4r')));
  window.jr = () => game.story.journal().find((e) => e.title === "Raph's guitar")?.lines.map((l) => l.key + (l.done ? '+' : '-')) || null;
  window.holds = () => game.story.items().some((i) => i.id === 'w4r_case');
  // the travel point: put ~8 m from it (ISO, as tests/travel.mjs near()); walk, E, the menu's pick (INPUT, travel.mjs take())
  window.near = (pid) => { const G = game, p = G.travel.points[pid], L = p.landing || p; const a = Math.atan2(L.x - p.x, L.z - p.z), d = Math.min(8, Math.hypot(L.x - p.x, L.z - p.z) + 3), x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; if (p.region === 'citadel') G.exitRoom({ x, z, a: a + Math.PI }, true); else G.enterRoom(p.region, { x, z, a: a + Math.PI }, true); P.settle(); return { region: p.region }; };
  window.take = (pid, pick) => {
    const G = game, h = G.hero, p = G.travel.points[pid];
    const here = () => { const it = G.findInteractable(); return it?.kind === 'isleShuttle' && it.point?.id === pid; };
    const r = P.go(p.x, p.z, { tol: Math.max(1.5, p.r - 1.2), run: true, stopWhen: here, maxT: 150 }); P.face(p.x, p.z);
    if (!here() && G.findInteractable()?.kind === 'npc') P.go(p.x, p.z, { tol: 0.4, maxT: 30 });
    if (!here()) { P.release(); return { r: r.r, prompt: G.findInteractable()?.kind ?? null }; }
    P.tap('KeyE', 0.1);
    const items = [...document.querySelectorAll('#shop .item')].map((b) => b.querySelector('span').textContent);
    const i = items.findIndex((t) => t.startsWith(pick));
    if (i < 0) { document.querySelector('#shop .leave')?.click(); P.settle(); return { items, fail: 'no item ' + pick }; }
    P.menuPick(i); P.settle(30);
    return { items, room: G.room?.id ?? 'citadel', state: G.state };
  };
  // the dialogue advanced by E, one line at a time, until a line matches (or the talk ends)
  window.tapTo = (re) => { const rx = new RegExp(re); for (let k = 0; k < 60 && game.state === 'dialog'; k++) { game.step(0.6); if (rx.test(document.querySelector('#dialog .text')?.textContent || '')) return true; P.tap('KeyE', 0.12); } return false; };
});
const saveQuit = async () => {
  await ev(() => { P.release(); P.settle(); P.tap('Escape', 0.1); });
  const reloaded = page.waitForEvent('load', { timeout: 600000 });
  await page.click('#pause [data-act="quit"]', { timeout: 60000, noWaitAfter: true });
  await reloaded;
};

// ================================================================ the old save (chapter 2)
const st = JSON.parse(fs.readFileSync(FIX, 'utf8'));
const raw = st.origins.flatMap((o) => o.localStorage).find((e) => e.name === 'lba3_save_v1')?.value;
await page.addInitScript((s) => { if (!localStorage.getItem('lba3_save_v1')) localStorage.setItem('lba3_save_v1', s); }, raw);
await open(page, '?nocine'); await menu(page, 'continue'); await ev(() => { for (let i = 0; i < 40; i++) game.step(0.05); P.settle(); });
await helpers(); await said();
const a0 = await ev(() => ({ v: JSON.parse(localStorage.getItem('lba3_save_v1')).v, state: game.state, chapter: game.flags.chapterKey, w4r: w4r(), j: jr(), coins: game.hero.coins }));
check('the chapter-2 save from before P211 (format 5) loads through Continue: format 6, chapter 2, in play, no w4r state made up, no "Raph\'s guitar" in the journal', a0.v === 6 && a0.state === 'play' && a0.chapter === 'project' && Object.keys(a0.w4r).length === 0 && !a0.j, a0);

// ---------------------------------------------------------------- 1. the case, chapter 2
const b1 = await ev(() => { const e = P.enter('tralucave'); const C = game.room?.cache?.case; if (C) { P.go(C.x - 0.6, C.z + 1.3, { tol: 0.35 }); P.face(C.x, C.z); P.settle(); } const tg = P.target(); return { e: e.r, room: game.room?.id, kind: tg?.kind, label: document.querySelector('#prompt')?.textContent || '' }; });
check('1. chapter 2: in by the plateau\'s door (INPUT); by the case on the back wall its prompt is "Take" (before anyone has named Raph)', b1.room === 'tralucave' && b1.kind === 'w4r_case', b1);
await shot('tralu-211-1-case-in-cave');
const b2 = await ev(() => { const C = game.room.cache.case; const u = P.use(C.x, C.z, { kind: 'w4r_case', near: 0.9, match: 2 }); const v = { u: u.r, w4r: w4r(), holds: holds(), j: jr() }; game.story.applyFlags(); v.afterApply = w4r(); return v; });
const b2l = await said();
check('1. E takes it: the lid read ("RAPH"), "plays on Otringal now", no passenger flights yet; in the pockets; the journal: find Raph, take him the case, the wait; a reload of the flags does not mark the postcard read', b2.u === 'used' && b2.w4r.w4r_case && b2.holds && has(b2l, /RAPH/) && has(b2l, /plays on Otringal now/) && has(b2l, /No passenger flights/) && JSON.stringify(b2.j) === JSON.stringify(['w4r_j_find-', 'w4r_j_case-', 'w211_j_wait-']) && !b2.afterApply.w4r_card, { b2, b2l });

// ---------------------------------------------------------------- 2. the one whole egg
const c0 = await ev(() => { const E = game.room.cache.egg; P.go(E.x - 0.55, E.z + 0.85, { tol: 0.2 }); P.face(E.x, E.z); P.settle(); return { y: +game.hero.pos.y.toFixed(2), kind: P.target()?.kind }; });
await shot('tralu-211-4-whole-egg');
const c1 = await ev(() => { const E = game.room.cache.egg; const u = P.use(E.x, E.z, { kind: 'w4r_egg', near: 0.9, match: 1.5 }); return { u: u.r, y: +game.hero.pos.y.toFixed(2), egg: !!game.flags.w4r_egg }; });
const c1l = await said();
const c2 = await ev(() => { const E = game.room.cache.egg; const u = P.use(E.x, E.z, { kind: 'w4r_egg', near: 0.9, match: 1.5 }); return { u: u.r }; });
const c2l = await said();
check('2. up the cave\'s stair to the terrace (INPUT), the whole egg (E): "Except this one", warm, left where it is; again: "Still whole. Still warm."', c0.kind === 'w4r_egg' && c1.u === 'used' && c1.egg && c1.y > 1.5 && has(c1l, /Except this one/) && has(c1l, /leave it where it is/) && c2.u === 'used' && has(c2l, /Still whole/) && !has(c2l, /Except/), { c0, c1, c1l, c2, c2l });

// ---------------------------------------------------------------- 3. chapter 4 (ISO)
iso('the story moved on to chapter 4 (The Dig) by its flags: the passenger flights and shuttles open with it');
const d1 = await ev(() => { const G = game, f = G.flags; P.exitTo('tralucave-out'); P.settle(); Object.assign(f, { prologueDone: true, intro: true, chapterKey: 'dig' }); f.chapter = G.story.chapters.findIndex((c) => c.key === 'dig'); G.story.applyFlags(); G.story.refreshCast(); G.step(0.3); P.settle(); return { ch: G.story.cur?.key, j: jr(), room: G.room?.id ?? 'citadel' }; });
check('3. chapter 4: the journal\'s wait is gone (find Raph, take him the case)', d1.ch === 'dig' && JSON.stringify(d1.j) === JSON.stringify(['w4r_j_find-', 'w4r_j_case-']), d1);

// ---------------------------------------------------------------- 4. the postcard
const e1 = await ev(() => { const e = P.enter('tavern'); const C = W4.card; const u = C ? P.use(C.x, C.z, { kind: 'w4r_card', near: 0.8, match: 2 }) : { r: 'no card' }; return { e: e.r, u: u.r, card: !!game.flags.w4r_card }; });
const e1l = await said();
check('4. the tavern (INPUT), the postcard behind the bar (E): "Four strings too many", and the case in his pocket already (not "is in Tralu\'s cave")', e1.u === 'used' && e1.card && has(e1l, /Four strings too many/) && has(e1l, /guitar case is in my pocket/) && !has(e1l, /is in Tralu's cave/) && !has(e1l, /No passenger flights/), { e1, e1l });

// ---------------------------------------------------------------- 5. the journey
iso('put ~8 m from Citadel Spaceport\'s travel point (as tests/travel.mjs); the walk, E and the menu by input');
const f1 = await ev(() => { P.exitTo('tavern-out'); P.settle(); near('citadel_port'); const s = take('citadel_port', 'Zeelich Spaceport'); const z = s.room === 'zeelich' ? take('zeelich_shuttle', 'Otringal') : { fail: 'not on Zeelich' }; return { s, z, room: game.room?.id, holds: holds() }; });
await said();
check('5. the spaceship to Zeelich Spaceport, the shuttle to Otringal (INPUT: walk, E, the menus); the case still in his pocket', f1.s.room === 'zeelich' && f1.z.room === 'isle_otringal' && f1.room === 'isle_otringal' && f1.holds, f1);

// ---------------------------------------------------------------- 6. Raph
const g0 = await ev(() => { const n = P.npc('w4_raph'), S = W4.seats.otr; P.go(S.x + Math.sin(S.a) * 1.8 + 0.5, S.z + Math.cos(S.a) * 1.8, { tol: 0.4 }); P.face(n.pos.x, n.pos.z); P.settle(); return { present: n.present, anim: n.forceAnim, coins: game.hero.coins, log: SONG.log.length, tg: P.target()?.id }; });
// (TALK by hand, the lines read one by one with E, to take the picture mid-song)
const g1 = await ev(() => { P.tap('KeyE', 0.1); const inTalk = game.state === 'dialog'; const song = tapTo('Old lamp on the rock'); game.step(1.0); return { inTalk, song, text: document.querySelector('#dialog .text')?.textContent || '', played: SONG.log.slice(-1)[0] || null }; });
await shot('tralu-211-2-raph-receives-case');
const g2 = await ev(() => { tapTo('tip jar'); P.tap('KeyE', 0.12); for (let k = 0; k < 10 && game.state === 'dialog'; k++) P.tap('KeyE', 0.12); game.step(0.4); return { state: game.state, toast: [...document.querySelectorAll('.toast, #toast, .toasts *')].map((e) => e.textContent).join(' | ').slice(0, 200) }; });
await shot('tralu-211-3-reward');
const g3 = await ev(() => { P.settle(); return { w4r: w4r(), coins: game.hero.coins, holds: holds(), j: jr(), log: SONG.log.slice() }; });
const gl = await said();
check('6. Raph by the bar\'s door (TALK): his case, the tune-up, the four sung lines (the tune asked for), the tip jar: 20 kashes; the case out of the pockets; the journal done',
  g0.present && g0.anim === 'sit' && g1.inTalk && g1.song && has(gl, /my case/) && has(gl, /only one of them sulking/) && ['Old lamp on the rock', 'warm yellow touch', 'new lights', 'till a friend came by'].every((s) => has(gl, new RegExp(s))) && has(gl, /tip jar/)
  && g3.w4r.w4r_found && g3.coins - g0.coins === 20 && !g3.holds && JSON.stringify(g3.j) === JSON.stringify(['w4r_j_find+', 'w4r_j_case+']) && g3.log.length === g0.log + 1, { g0, g1, g2, g3: { ...g3, log: g3.log.slice(-2) }, gl });
console.log('INFO the tune: ' + JSON.stringify(g3.log.slice(-1)) + ' (ok:false "audio not running" = the headless page\'s audio was off; the call is what is checked)');
const h1 = await ev(() => { const c0 = game.hero.coins, l0 = SONG.log.length; const k = P.talk('w4_raph'); return { k: k.r, coins: game.hero.coins - c0, tunes: SONG.log.slice(l0) }; });
const h1l = await said();
check('7. Raph again (TALK): "Six strings. The right number."; no kashes again, no second tune', h1.k === 'talked' && has(h1l, /Six strings/) && !has(h1l, /Old lamp/) && h1.coins === 0 && h1.tunes.length === 0, { h1, h1l });

// ---------------------------------------------------------------- 8. Save & quit → Continue
const before = await ev(() => ({ coins: game.hero.coins, w4r: w4r() }));
await saveQuit();
await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing, null, { timeout: 900000 });
await ev(() => { game.testFreeze = true; });
await page.addScriptTag({ path: HARNESS });
await menu(page, 'continue');
await ev(() => { for (let i = 0; i < 40; i++) game.step(0.05); P.settle(); });
await helpers(); await said();
const k1 = await ev(() => { const c0 = game.hero.coins; const k = P.talk('w4_raph'); return { room: game.room?.id, coins0: c0, k: k.r, coins: game.hero.coins - c0, w4r: w4r(), holds: holds() }; });
const k1l = await said();
const k2 = await ev(() => { game.regions.ensure('tralucave', 'test'); game.story.applyFlags(); const g = game.rooms.tralucave?.group?.getObjectByName('raph case'); return { built: !!game.rooms.tralucave, caseShown: g ? g.visible : null }; });
check('8. Save & quit → Continue: on Otringal, the flags kept (taken, given, the egg looked at), the kashes once; Raph (TALK) his own line, nothing paid; the case gone from the cave\'s wall',
  k1.room === 'isle_otringal' && JSON.stringify(k1.w4r) === JSON.stringify(before.w4r) && k1.coins0 === before.coins && k1.k === 'talked' && has(k1l, /Six strings/) && k1.coins === 0 && !k1.holds && k2.caseShown === false, { k1, k1l, k2, before });

await browser.close();
process.exit(done());
