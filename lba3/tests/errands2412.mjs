// ERRANDS-2412 (row 526; GAMECRITIC-2312.md P9): after Vesk goes up the beam nobody is sent on errands.
//   A  the confrontation at the pad: the call comes over the pad's radio right there (Arthur, Baldino), Zoé walks out by
//      the gate, the goal is Doran at the spaceport; the terminal's gate opens with no form, the guard asks for none;
//      Doran by the ship says what he knows and flies him to Zeelich
//   B  a save from before it, Vesk gone and the radio not heard: Arthur at home still has the call, then straight to the ship
//   C  a save with the radio heard, Doran at the harbour: he agrees, no form asked for
//   D  Ama's form is still there for whoever stops at the counter, and changes nothing
// SHOTS=dir: pictures. Run: SERVE=1 node tests/errands2412.mjs   (ONLY=A..D)
// Automated runtime only (headless Chromium, SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
const { check, done } = checker();
const SHOTS = process.env.SHOTS || ''; if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const on = (k) => !process.env.ONLY || process.env.ONLY.includes(k);
const { browser, page } = await launch({ width: 1280, height: 720 });
const errs = []; page.on('pageerror', (e) => errs.push(String(e.message || e)));
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine'); await menu(page, 'new');
const C1 = { c1_started: true, c1_home: true, c1_arrived: true, c1_task: true, c1_water: true, c1_tour: true, c1_needZoe: true, c1_zoeStart: true, c1_zoeDone: true, c1_plan: true };
const MORE = ['c1_veskGone', 'c1_radio', 'c1_ship', 'c1_errand', 'c1_form', 'c1_doranTold', 'c1_padCall'];
const set = (extra = {}) => ev(([C1, MORE, extra]) => { const G = game, f = G.flags; P.settle(); for (const k of MORE) delete f[k]; Object.assign(f, { prologueDone: true, intro: true, chapterKey: 'project' }, C1, extra); f.chapter = G.story.chapters.findIndex((c) => c.key === 'project'); G.hero.hasBall = true; G.story.refreshCast(); G.updateObjective(); P.settle(); window._said.length = 0; }, [C1, MORE, extra]);
await ev(async () => { const { t } = await import('/src/game/i18n.js'); window._said = []; const sv = game.say; game.say = function (n, lines, ...a) { window._said.push(...lines.map((l) => `${/^n_/.test(n) ? t(n) : n}: ${l}`)); return sv.call(this, n, lines, ...a); }; const R = game.remarks, sh = R.show; R.show = function (n, l, ...a) { window._said.push(`${n.def.id}: ${l[1][0]}`); return sh.call(this, n, l, ...a); }; window.goal = () => document.querySelector('#objective')?.textContent || ''; });
const pic = async (n) => { if (!SHOTS) return; await ev(() => { game.hud.update?.(0); game.renderer.render(); }); await page.screenshot({ path: `${SHOTS}/${n}.png` }); };

if (on('A')) {
  await set();
  await ev(() => { const G = game, b = G.world.station.beamPad, x = b.x - 6.2, z = b.z + 0.4; G.exitRoom({ x, z, a: Math.PI / 2 }, true, true); P.settle(); P.talk('vesk'); });
  // the beam, then the talk line by line: the radio's lines come with him still in the yard
  const cut = await ev(() => { const G = game; for (let i = 0; i < 900 && !G.flags.c1_veskGone; i++) G.step(1 / 30); return !!G.flags.c1_veskGone; });
  const r = await ev(() => { const G = game, out = { room: [] }; for (let i = 0; i < 400 && !G.flags.c1_radio; i++) { if (window._said.some((s) => /pad's radio/.test(s)) && !out.at) { out.at = i; return out; } P.tap('KeyE', 0.12); G.step(0.05); } return out; });
  await pic('call');
  const a = await ev(() => { const G = game, f = G.flags; P.settle(); for (let i = 0; i < 5; i++) G.step(0.1); const z = P.npc('zoe'); return { said: window._said.slice(), radio: !!f.c1_radio, ship: !!f.c1_ship, errand: !!f.c1_errand, room: G.room?.id ?? 'out', state: G.state, goal: goal(), zoe: { x: z.pos.x, z: z.pos.z, walks: !!G.story.cur.walkers?.zoe } }; });
  await pic('after');
  const names = a.said.join('\n');
  check('A the beam takes Vesk, and the call is heard at the pad: Zoé notices the radio, Arthur, Baldino, in that order', cut && /pad's radio[\s\S]*Arthur \(radio\): Dad! Listen![\s\S]*Baldino \(radio\)[\s\S]*Doran has its start code/.test(names) && a.radio, a);
  check('A nobody is sent home: he still stands in the yard, free to move, and the goal is Doran at the spaceport', a.room === 'out' && a.state === 'play' && a.ship && !a.errand && /Doran at the spaceport/.test(a.goal), { room: a.room, state: a.state, goal: a.goal });
  const z = await ev((z0) => { const G = game, n = P.npc('zoe'); for (let i = 0; i < 40; i++) G.step(0.1); const mid = { x: n.pos.x, z: n.pos.z }; G.exitRoom({ x: -22, z: 40, a: Math.PI / 2 }, true, true); for (let i = 0; i < 400; i++) G.step(0.1); const h = G.rooms.house.npcSpots.zoe; return { walked: Math.hypot(mid.x - z0.x, mid.z - z0.z), home: Math.hypot(n.pos.x - h.x, n.pos.z - h.z) }; }, a.zoe);
  check('A Zoé walks off toward the gate, and is at home once he is gone', a.zoe.walks && z.walked > 2 && z.home < 1.5, z);
  const g = await ev(async () => { const G = game, TT = (await import('/src/game/terminal.js')).TERMINAL; P.enter('terminal', { run: true }); window._said.length = 0; const b = P.talk('bern'), said = window._said.slice(); const t = P.through(TT.gate.x, TT.gate.z); return { room: G.room?.id ?? 'out', bern: b.r, said, t: t.r, form: !!G.flags.c1_form }; });
  check('A the terminal: the guard asks for no form, and the gate lets him out to the pad without one', g.room === 'out' && !g.form && g.said.length > 0 && !g.said.some((s) => /flight form/.test(s)), g);
  const s = await ev(() => { const G = game, p = G.world.spaceport.pad; window._said.length = 0; G.hero.pos.set(p.x - 4.2, G.physics.groundAt(p.x - 4.2, p.z), p.z); G.hero.angle = Math.PI / 2; G.step(0.1); P.tap('KeyE', 0.12); P.settle(); for (let i = 0; i < 60; i++) { G.step(0.1); P.settle(); } return { said: window._said.slice(0, 4), key: G.flags.chapterKey, room: G.room?.id }; });
  check('A by the ship: Doran tells what Baldino radioed, Twinsen asks, and they are off to Zeelich', /mad inventor/.test(s.said[0] || '') && /fly it to Zeelich/.test(s.said[1] || '') && /Climb aboard/.test(s.said[2] || '') && s.key === 'zeelich', s);
}
if (on('B')) {
  await set({ c1_veskGone: true });
  const r = await ev(() => { const G = game, f = G.flags; G.enterRoom('house'); P.settle(); window._said.length = 0; const t = P.talk('arthur'); P.settle(); return { t: t.r, radio: !!f.c1_radio, ship: !!f.c1_ship, errand: !!f.c1_errand, goal: goal(), said: window._said.slice(0, 2) }; });
  check('B an old save, Vesk gone, the call not heard: Arthur at home has it, and Doran is at once by the ship', r.radio && r.ship && !r.errand && /Doran at the spaceport/.test(r.goal) && /Arthur: Dad!/.test(r.said[0] || ''), r);
}
if (on('C')) {
  await set({ c1_veskGone: true, c1_radio: true });
  const r = await ev(() => { const G = game, f = G.flags, ps = G.world.pierStart; G.exitRoom({ x: ps.x + 1.5, z: ps.z + 4.5, a: Math.PI }, true, true); P.settle(); window._said.length = 0; const g0 = goal(); const t = P.talk('doran'); for (let i = 0; i < 5; i++) G.step(0.2); return { g0, t: t.r, ship: !!f.c1_ship, errand: !!f.c1_errand, goal: goal(), said: window._said.slice(), board: G.story.cur.boardLines().length }; });
  check('C an old save, the radio heard, Doran still at the harbour: he agrees and asks for no form; by the ship he does not say it twice', /Doran at the harbour/.test(r.g0) && r.ship && !r.errand && !r.said.some((s) => /flight form/.test(s)) && /Doran at the spaceport/.test(r.goal) && r.board === 1, r);
}
if (on('D')) {
  await set({ c1_veskGone: true, c1_radio: true, c1_ship: true, c1_padCall: true });
  const r = await ev(() => { const G = game, f = G.flags; G.enterRoom('terminal'); P.settle(); const g0 = goal(); window._said.length = 0; const t = P.talk('ama'); for (let i = 0; i < 40; i++) { G.step(0.1); P.settle(); } return { t: t.r, form: !!f.c1_form, g0, goal: goal(), said: window._said.slice(), j: G.story.cur.journal().filter((q) => q.done).slice(-2).map((q) => q.key), item: G.story.cur.items().some((q) => q.id === 'flightform') }; });
  check('D Ama still has the form: signed and stamped, in the bag, the goal unchanged, the notebook in its own words', r.form && r.item && r.g0 === r.goal && r.said.some((s) => /he still owes me/.test(s)) && r.j.join() === 'er_j_radio,er_j_form', r);
}
check('no page errors', !errs.length, errs.slice(0, 3));
const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);
