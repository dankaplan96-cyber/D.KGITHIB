// PAUSE-HUSH (the owner, 14.12): P (or Esc) opens the pause menu; the music and every other sound stop and the game
// holds until Resume, then the sound comes back from where it was. Here: a new game, in play with the music running;
// P pressed: the audio context is suspended, the music's position does not move, the hero and the world clock stay
// still, a click in the menu doesn't wake the sound; Resume: the context runs again. `?pausehush=old`: the music plays
// on under the menu (the check that would catch a return).
//   SERVE=1 node tests/pause-hush.mjs
// Evidence: automated runtime only (SwiftShader); the audio context's own state and clock, not a listening.
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });

async function probe(query) {
  const { browser, page } = await launch();
  await open(page, query);
  await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 600000 });
  const r = await page.evaluate(async () => {
    const G = game, A = G.audio, wait = (ms) => new Promise((res) => setTimeout(res, ms));
    A.init(); await A.ctx?.resume?.();
    for (let i = 0; i < 60 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); await wait(10); }
    for (let i = 0; i < 20; i++) { G.step(1 / 30); await wait(30); }
    const out = { before: { st: G.state, ctx: A.ctx?.state } };
    G.pause();
    await wait(400);
    const t0 = A.ctx?.currentTime, h0 = G.hero && [G.hero.pos.x, G.hero.pos.z], c0 = G.clock?.t ?? G.time ?? null;
    A.init();   // (what a click in the menu does)
    await wait(800);
    const t1 = A.ctx?.currentTime, h1 = G.hero && [G.hero.pos.x, G.hero.pos.z], c1 = G.clock?.t ?? G.time ?? null;
    out.paused = { st: G.state, ctx: A.ctx?.state, clockMoved: +(t1 - t0).toFixed(3), heroMoved: h0 && h1 ? Math.hypot(h1[0] - h0[0], h1[1] - h0[1]) : null, worldClock: [c0, c1], held: !!A.pauseHeld };
    G.act('resume');
    await wait(500);
    out.after = { st: G.state, ctx: A.ctx?.state, held: !!A.pauseHeld };
    return out;
  });
  await browser.close();
  return r;
}

const now = await probe('?nocine');
check('1. the pause menu holds the sound: the context suspended, its clock still, a menu click does not wake it',
  now.paused.st === 'pause' && now.paused.ctx === 'suspended' && now.paused.clockMoved === 0 && now.paused.held, now.paused);
check('2. the game holds under the menu: the hero does not move', now.paused.heroMoved === null || now.paused.heroMoved < 1e-6, now.paused);
check('3. Resume: back in play, the sound runs again', now.after.st === 'play' && now.after.ctx === 'running' && !now.after.held, now.after);
const old = await probe('?nocine&pausehush=old');
check('4. ?pausehush=old: the music plays on under the menu (the context keeps running)', old.paused.ctx === 'running' && old.paused.clockMoved > 0.3, old.paused);
process.exit(done());
