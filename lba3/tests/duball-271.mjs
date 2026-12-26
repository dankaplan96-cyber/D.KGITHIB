// DUBALL-271 (the user: every speaker in English): the residents' bubbles (townbusy.js say: Maro and Tilde overheard,
// Doran at his rod) now play their dubbed line with the bubble, as Zoé's yard calls do (voice.js Babble.call).
//   1. Maro's overheard line (ro_dry_0) in the street: the bubble, and his file heard once (real), then let go at its
//      words' end: no call held, no voice, the music not ducked, nothing live
//   2. a line being said in the dialogue box keeps the floor: the bubble is only read (no call, no second voice)
//   3. a bubble with no file (a child's bump bark said by Maro, rb_kid_0: DUBMAP-283 files the bump barks per cast voice,
//      and the children's only in the children's voices, so Maro's Sarah voice has none): the bubble alone, nothing heard, nothing held
// The static side (every speaker cast, every line with its file, eleven_v4, every key placed) is tests/dub-all.mjs 3.
// Automated runtime only (SwiftShader, headless Chromium): nothing here says how a voice sounds.
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const { browser, page } = await launch();
await open(page, '?nocine');
await menu(page, 'new');
const R = await page.evaluate(async () => {
  const G = game, A = G.audio, B = A.babble, wait = (ms) => new Promise((r) => setTimeout(r, ms));
  await A.ctx?.resume?.();
  for (let i = 0; i < 40 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); await wait(10); }
  await B.prepareLines('n_hero', []);   // (the manifest in)
  const W = G.world, busy = W?.busy, res = G.walkers?.res || [];
  const maro = res.find((r) => r.def.id === 'maro');
  if (!busy || !maro) return { missing: true, busy: !!busy, maro: !!maro, state: G.state };
  if (G.room) G.exitRoom?.({ x: maro.pos.x + 2, z: maro.pos.z + 2, a: 0 }, true);
  const keep = () => { maro.present = true; maro.inside = false; maro.away = null; G.hero.pos.set(maro.pos.x + 2, G.hero.pos.y, maro.pos.z + 1.5); };
  const run = async (key, { box = false, frames = 200 } = {}) => {
    if (box) { G.say('n_hero', ['A box line being said, long enough to hold the floor for a while.'], null, null); for (let i = 0; i < 8; i++) { G.step(1 / 30); await wait(30); } }
    keep();
    const h0 = B.heardN;
    busy.say(maro, key, 4.4, 1);
    const held = !!busy.callOpts, bubble = busy.bub?.key === key;
    let maxLive = 0;
    for (let i = 0; i < frames; i++) { keep(); G.step(1 / 30); await wait(30); maxLive = Math.max(maxLive, B.live || 0); }
    const heard = B.heard.filter((x) => x.i >= h0).map((x) => `${x.key}:${x.how}:${x.sig}`);
    const after = { held: !!busy.callOpts, v: !!B.v, ducked: !!A.ducked, live: B.live || 0 };
    if (box) { for (let i = 0; i < 30 && G.state === 'dialog'; i++) { G.input.taps.add('KeyE'); G.step(0.05); await wait(20); } }
    return { key, held, bubble, heard, maxLive, after };
  };
  busy.overhear = () => {};   // (the pair's own talk held still: only the bubbles the test asks for)
  const real = await run('ro_dry_0');
  const busyBox = await run('ro_dry_2', { box: true, frames: 20 });
  const nofile = await run('rb_kid_0', { frames: 40 });
  return { real, busyBox, nofile };
});
const r = R.real;
check('1. Maro\'s overheard line: the bubble, and his dubbed file heard once (English), then let go at its end (no call held, no voice, the music not ducked, nothing live)',
  !R.missing && r.bubble && r.held && r.heard.join() === 'n_maro:real:ro_dry_0' && !r.after.held && !r.after.v && !r.after.ducked && r.after.live === 0, R);
check('2. a line in the dialogue box keeps the floor: the bubble is only read (no call, Maro not heard)',
  !R.missing && R.busyBox.bubble && !R.busyBox.held && !R.busyBox.heard.some((h) => h.startsWith('n_maro')), R.busyBox);
check('3. a bubble with no dubbed file (a bump bark): the bubble alone, nothing held, nothing of it heard',
  !R.missing && R.nofile.bubble && !R.nofile.held && !R.nofile.heard.some((h) => h.includes('rb_')), R.nofile);
await browser.close();
done();
