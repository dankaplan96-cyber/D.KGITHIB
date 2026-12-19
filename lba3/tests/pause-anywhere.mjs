// PAUSE-ANYWHERE (P172, a pilot tester, 28.11: Esc in Twinsen's cellar, chapter 1 or 2 — "the menu didn't open properly and
// nothing worked", the page reloaded). Esc pressed (the harness's keys, as a player's) in each room and state, and Esc again:
//   P1  in play, in the house, its cellar and the other rooms: the menu opens (state pause, the pause screen shown, a button
//       selected), Esc closes it, and he walks again (the forward key moves him)
//   P2  during a door's fade (into the cellar): the menu opens once the new room is there — never under the black, never with
//       the room swapped beneath it — and closes cleanly
//   P3  over a talk: the menu opens, Esc returns to the talk (its box still up), the key moves the talk on to play
//   P4  over a story scene (cutscene): the menu opens, Esc returns to the scene
//   P5  a story's timer firing under the open menu (a talk started by a callback): the menu stays up and working; Resume
//       goes to that talk
// Env: SERVE=1; ROOMS=a,b (P1's rooms). Automated runtime only (SwiftShader, headless Chromium, the game stepped).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine');
await menu(page, 'new');
await ev(() => {
  game.testFreeze = true; game.step(1.0); P.yardFirst = false;
  window.PA = {
    st() { const G = game, el = document.querySelector('#pause'); return { state: G.state, screen: G.screen, shown: !!el && !el.classList.contains('hidden'), sel: !!document.querySelector('#pause .menu button.sel'), room: G.room?.id ?? 'citadel', trans: !!G.trans }; },
    esc() { P.tap('Escape', 0.1); G_step(0.1); return PA.st(); },
    walks() { const h = game.hero, x = h.pos.x, z = h.pos.z; P.holdFor(['ArrowUp'], 0.6); return Math.hypot(h.pos.x - x, h.pos.z - z) > 0.2; },
  };
  window.G_step = (s) => game.step(s);
});
const R = [];
const cycle = async (label, setup, { walk = true } = {}) => {
  const pre = await ev(setup);
  const a = await ev(() => PA.esc());
  const b = await ev(() => PA.esc());
  const w = walk ? await ev(() => (game.state === 'play' ? PA.walks() : null)) : null;
  R.push({ label, pre, open: a, closed: b, walks: w });
  return { a, b, w };
};
// P1: rooms
const rooms = (process.env.ROOMS || 'house,cellar,pumproom,office,projoffice,workshop,control,well,lighttop,school').split(',');
const p1 = [];
for (const id of rooms) {
  const r = await cycle('room ' + id, (id) => { const G = game; try { if (G.room?.id !== id) G.enterRoom(id, null, true, true); } catch (e) { return 'no room: ' + e.message; } G.step(0.8); for (let i = 0; i < 40 && G.state !== 'play'; i++) { if (G.state === 'dialog') P.tap('KeyE', 0.1); else G.step(0.2); } return PA.st(); }, { walk: true });
  p1.push({ id, ok: r.a.state === 'pause' && r.a.shown && r.a.sel && r.b.state === 'play' && !r.b.shown && r.w === true, open: r.a, closed: r.b, walks: r.w });
}
check(`P1 in play, in ${rooms.length} rooms (the cellar among them): Esc opens the menu (shown, a button selected), Esc closes it, he walks again`, p1.every((q) => q.ok), p1.filter((q) => !q.ok));
// P2: a door's fade into the cellar
const p2 = await ev(() => {
  const G = game; if (G.room?.id !== 'house') G.enterRoom('house', null, true, true); G.step(0.8);
  const e = G.room.exits.find((x) => x.room === 'cellar');
  G.testFreeze = true;
  // (the stairs' door taken as the exit does it: the room entered with its fade)
  G.hero.pos.x = e.x; G.hero.pos.z = e.z; G.audio.play('doorIn'); G.walkNext = true; G.enterRoom('cellar', (R2) => R2.entries?.house || R2.spawn); G.walkNext = false;
  G.step(1 / 30);
  const inFade = !!G.trans;
  P.tap('Escape', 1 / 30);
  const during = PA.st();
  let opened = null;
  for (let i = 0; i < 300 && G.state !== 'pause'; i++) G.step(1 / 30);
  opened = PA.st();
  const closed = PA.esc();
  return { inFade, during, opened, closed, walks: G.state === 'play' ? PA.walks() : null };
});
check('P2 Esc during a door\'s fade: the menu opens once the new room is there (not under the black), and closes; he walks', p2.inFade && !p2.during.shown && p2.opened.state === 'pause' && p2.opened.shown && !p2.opened.trans && p2.opened.room === 'cellar' && p2.closed.state === 'play' && p2.walks === true, p2);
// P3: over a talk
const p3 = await ev(() => {
  const G = game; G.say('n_hero', 'Test line one.', null, G.hero); G.step(0.3);
  const before = G.state, open = PA.esc(), boxUp = !document.querySelector('#dialog')?.classList.contains('hidden');
  const back = PA.esc();
  for (let i = 0; i < 10 && G.state === 'dialog'; i++) P.tap('KeyE', 0.3);
  return { before, open, back, boxUp, after: G.state, walks: G.state === 'play' ? PA.walks() : null };
});
check('P3 over a talk: Esc opens the menu, Esc returns to the talk, the key moves it on to play', p3.before === 'dialog' && p3.open.state === 'pause' && p3.open.shown && p3.back.state === 'dialog' && p3.after === 'play' && p3.walks === true, p3);
// P4: over a story scene
const p4 = await ev(() => {
  const G = game; let t = 0; G.cutscene = (dt) => { t += dt; }; G.setState('cutscene'); G.step(0.2);
  const open = PA.esc(), t0 = t; G.step(0.5); const frozen = Math.abs(t - t0) < 1e-6; const back = PA.esc(); G.step(0.2);
  const runs = t > t0; G.cutscene = null; G.setState('play'); G.step(0.1);
  return { open, back, frozen, runs, walks: PA.walks() };
});
check('P4 over a story scene: Esc opens the menu (the scene waits), Esc returns to it', p4.open.state === 'pause' && p4.open.shown && p4.frozen && p4.back.state === 'cutscene' && p4.runs && p4.walks === true, p4);
// P5: a story's timer firing under the open menu
const p5 = await ev(() => {
  const G = game; const open = PA.esc();
  G.say('n_hero', 'A line from a timer.', null, G.hero);   // (as a story's timer or callback would)
  G.step(0.3);
  const under = PA.st();
  const back = PA.esc();
  for (let i = 0; i < 10 && G.state === 'dialog'; i++) P.tap('KeyE', 0.3);
  return { open, under, back, after: G.state, walks: G.state === 'play' ? PA.walks() : null };
});
check('P5 a talk started by a timer under the open menu: the menu stays up and working, Resume goes to the talk, then play', p5.open.state === 'pause' && p5.under.state === 'pause' && p5.under.shown && p5.back.state === 'dialog' && p5.after === 'play' && p5.walks === true, p5);
done();
await browser.close();
