// DIALS-613 and CLOSEUP-613 (FLOW-613 wave 6; src/game/dials613.js, src/game/closeup613.js): chapter 3's lamp room,
// Zoé's segment. From the stair top a walk to each dial and the microphone (none round the lens, nobody in the way); the
// keeper's marks read (Zoé says window n = dial n); E at a dial opens the close-up; the keeper's order set with right and
// E, Broadcast from the close-up, the broadcast plays. Esc closes. Then the old switch on a second page: E turns a dial
// at once, no close-up. Pictures at 1280x720 from the play camera: captures/flow613/d613-*.jpg.
// Run: SERVE=1 node tests/dials613.mjs
// Automated runtime only (SwiftShader): staged state (the chapter's flags and its startZoe()), the close-up driven by key
// taps through the game's input; the walk by the test player's pathing (tests/lib/player.js), not a person's hands.
import { launch, open, checker } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const CAP = fileURLToPath(new URL('../captures/flow613/', import.meta.url));
mkdirSync(CAP, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
const errs = []; page.on('pageerror', (e) => errs.push(String(e.message || e)));
let pg = page;
const ev = (f, a) => pg.evaluate(f, a);
const pic = (n) => pg.screenshot({ path: CAP + n + '.jpg', type: 'jpeg', quality: 84, timeout: 180000 });
const boot = async (p, qs) => {
  pg = p;
  await open(p, '?nocine' + qs);
  await p.click('[data-act="new"]');
  if (await p.evaluate(() => game.screen === 'confirmnew')) await p.click('#confirmnew [data-act="newyes"]');
  await p.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
  // chapter 3 at Zoé's segment (the parts, the key and the mills done), as the chapter starts it
  return ev(() => {
    const G = game, f = G.flags; G.testFreeze = true;
    Object.assign(f, { hasBall: true, prologueDone: true, intro: true, chapterKey: 'zeelich', chapter: 2, c2_started: true, zt_v: 1, c2_plan: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_mill_north: true, c2_mill_east: true, c2_mill_south: true });
    G.exitRoom?.(G.world.houses[0].door, true); for (let i = 0; i < 10; i++) G.step(0.05);
    const C = G.story.cur; C.startZoe(); for (let i = 0; i < 40; i++) G.step(0.1); P.settle(); for (let i = 0; i < 20; i++) G.step(0.1);
    window.__said = []; const say0 = G.say.bind(G);
    G.say = (name, text, cb, sp, col) => { window.__said.push((Array.isArray(text) ? text.join(' ') : text)); return say0(name, text, cb, sp, col); };
    return { cur: C.key, room: G.room?.id, body: G.hero.body ?? null, state: G.state };
  });
};

let s = await boot(page, process.env.QS || '');
check('staged: chapter 3, Zoé in the lamp room', s.cur === 'zeelich' && s.room === 'lighttop', s);
await ev(() => { game.renderer.render(); });
await pic('d613-after-room');

// the walks: from the stair top to each dial and the microphone, the way he goes traced (polar degrees round the lens)
const w = await ev(() => {
  const G = game, R = G.room, c = R.group.position, h = G.hero, sp = { ...R.spawn };
  const deg = (p) => Math.round((Math.atan2(p.x - c.x, p.z - c.z) * 180) / Math.PI);
  const out = [];
  for (const id of ['dial1', 'dial2', 'dial3', 'mic']) {
    h.pos.set(sp.x, G.physics.groundAt(sp.x, sp.z), sp.z); h.reanchor = true; G.step(0.1);
    const s0 = R.searches.find((q) => q.id === id), st = G.step.bind(G), tr = [];
    G.step = (dt) => { st(dt); tr.push({ x: h.pos.x, z: h.pos.z }); };
    const r = P.go(s0.x, s0.z, { tol: 0.5 });
    G.step = st;
    let len = 0; for (let i = 1; i < tr.length; i++) len += Math.hypot(tr[i].x - tr[i - 1].x, tr[i].z - tr[i - 1].z);
    const degs = tr.filter((_, i) => i % 6 === 0).map(deg);
    out.push({ id, r: r.r, t: +(+r.t || 0).toFixed(1), len: +len.toFixed(1), line: +Math.hypot(s0.x - sp.x, s0.z - sp.z).toFixed(1), via: [...new Set(degs.map((d) => Math.round(d / 30) * 30))] });
  }
  const zoeSpot = R.npcSpots?.zoe ? deg(R.npcSpots.zoe) : null;
  h.pos.set(R.searches.find((q) => q.id === 'dial2').x, h.pos.y, R.searches.find((q) => q.id === 'dial2').z + 0.0); h.reanchor = true; G.step(0.2); G.renderer.render();
  return { out, zoeSpot };
});
await pic('d613-after-dials');
check('the walks: every dial and the microphone reached from the stair top, none longer than twice the straight line (no way round the lens)', w.out.every((x) => x.r === 'arrived' && x.len < 2 * x.line + 1), w);

// the keeper's marks read: Zoé says window n = dial n
const m = await ev(() => { const G = game, C = G.story.cur; window.__said.length = 0; for (const i of [0, 1, 2]) { C.p207Read(i); P.settle(); } return window.__said.slice(); });
check('the marks read: "One stroke ... dial one is the sun", "Two strokes ... dial two is the wave", "Three strokes ... dial three is the star"', /dial one is the sun/.test(m.join(' ')) && /dial two is the wave/.test(m.join(' ')) && /dial three is the star/.test(m.join(' ')), m);

// E at the first dial: the close-up; Esc closes it; again; then the order by right and E; Broadcast
const cu = await ev(() => {
  const G = game, C = G.story.cur, txt = () => document.querySelector('#closeup613') ? 'open' : 'shut';
  const r = {};
  G.story.interact({ kind: 'c2dial', i: 0 }); G.step(0.1);
  r.open = { state: G.state, dom: txt() };
  P.tap('Escape', 0.2); r.esc = { state: G.state, dom: txt() };
  G.story.interact({ kind: 'c2dial', i: 0 }); G.step(0.1);
  r.dials0 = (C.dials || []).slice();
  return r;
});
await ev(() => { game.renderer.render(); });
await pic('d613-after-closeup');
const solve = await ev(() => {
  const G = game, C = G.story.cur, seq = ['KeyE', 'KeyE', 'ArrowRight', 'KeyE', 'KeyE', 'ArrowRight', 'KeyE', 'KeyE'];
  for (const k of seq) P.tap(k, 0.15);
  return { dials: (C.dials || []).slice(), state: G.state, real: G.room.dials.map((d) => d.value), sel: G.closeup613?.sel ?? null, obj: C.objective().replace(/<[^>]+>/g, ' ') };
});
await ev(() => { game.renderer.render(); });
await pic('d613-after-closeup-ready');
const bc = await ev(() => { const G = game; P.tap('KeyE', 0.2); const st = G.state, dom = !!document.querySelector('#closeup613'); P.settle(); for (let i = 0; i < 30; i++) G.step(0.1); P.settle(); return { st, dom, broadcast: !!G.flags.c2_broadcast }; });
check('E at a dial opens the close-up (state closeup), Esc closes it', cu.open.state === 'closeup' && cu.open.dom === 'open' && cu.esc.state === 'play' && cu.esc.dom === 'shut', cu);
check('in the close-up: E turns, right picks the next; the keeper\'s order (sun, wave, star) set on the real dials too; Broadcast comes forward', solve.dials.join() === '0,1,2' && solve.real.join() === '0,1,2' && solve.state === 'closeup' && solve.sel === 3, solve);
check('rule F: the objective says the step left at once ("Now press Broadcast at the microphone")', /Broadcast at the microphone/.test(solve.obj), solve.obj);
check('E on Broadcast: the close-up closes and the broadcast plays (c2_broadcast)', !bc.dom && bc.broadcast, bc);
check('no page error', errs.length === 0, errs.slice(0, 3));

// the old switch
if (!/dials613=old/.test(process.env.QS || '') && process.env.OLD !== '0') {   // (OLD=0: skip the old page)
  await page.close().catch(() => {});
  const p2 = await page.context().newPage();
  p2.on('pageerror', (e) => errs.push('old page: ' + String(e.message || e)));
  s = await boot(p2, (process.env.QS || '') + '&dials613=old');
  await ev(() => { game.renderer.render(); }); await pic('d613-before-room');
  const o = await ev(() => { const G = game, R = G.room, d = R.searches.find((q) => q.id === 'dial2'); G.hero.pos.set(d.x, G.hero.pos.y, d.z); G.hero.reanchor = true; G.step(0.2); G.renderer.render(); return 1; });
  void o; await pic('d613-before-dials');
  const old = await ev(() => { const G = game, C = G.story.cur; G.story.interact({ kind: 'c2dial', i: 0 }); G.step(0.1); const r = { state: G.state, dom: !!document.querySelector('#closeup613'), dials: (C.dials || []).slice() }; P.settle(); return r; });
  check('old (dials613=old): E at a dial turns it at once (Zoé\'s word), no close-up', !old.dom && old.state !== 'closeup' && old.dials.join() === '2,2,0', old);
  check('no page error on the old page', !errs.some((e) => /^old page/.test(e)), errs.slice(0, 3));
}
await browser.close();
done();
