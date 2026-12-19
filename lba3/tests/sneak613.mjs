// SNEAK-613 guard (a tester, 6.12: "in Citadel, the side story where you sneak up on the kids: standing beside them and
// switching to Discreet starts the scene at once"). story/prologue.js: the kids overhear only a Twinsen who came within
// reach already in Discreet mode.
//   1. beside Tim in Normal, switching to Discreet: nothing (2 s);
//   2. still Discreet, a step back out of reach and in again: the kids are overheard;
//   3. (the flag cleared, in Normal again) coming from 6 m away in Discreet: overheard, as the prologue suite plays it.
//   OLD=1 (?sneak613=old): case 1 overhears at once, as the tester saw.
//   SERVE=1 node tests/sneak613.mjs
// Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker();
const OLD = !!process.env.OLD;
const { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
async function boot() {
  await open(page, '?nocine' + (OLD ? '&sneak613=old' : ''));
  await menu(page, 'new');
  await ev(() => {
    const G = game; G.testFreeze = true;
    window.T = {
      tap(c) { G.input.taps.add(c); G.step(1 / 60); },
      talkAll(max = 60) { for (let i = 0; i < max && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } G.step(0.5); },
      tim() { return G.npcs.find((n) => n.def.id === 'tim'); },
      // d metres from Tim, on his side away from the lane, facing him
      at(d) { const t = T.tim(), h = G.hero, a = t.angle; const x = t.pos.x + Math.sin(a) * d, z = t.pos.z + Math.cos(a) * d; h.pos.set(x, G.physics.groundAt(x, z, t.pos.y + 1), z); h.angle = a + Math.PI; h.vel?.set?.(0, 0); h.vy = 0; h.onGround = true; G.step(0.1); },
    };
    T.talkAll();
    G.hero.hasBall = true;
    if (G.room) G.exitRoom({ x: -42, z: -4 }, true);
    G.step(0.5); T.talkAll();
  });
}
await boot();
const r1 = await ev(() => {
  const G = game;
  T.at(1.8); T.tap('Digit1'); G.step(0.3);
  const before = [G.hero.behaviour, G.flags.overheard, +G.hero.distTo(T.tim()).toFixed(2)];
  T.tap('Digit4'); for (let i = 0; i < 40; i++) G.step(0.05);
  return { before, beh: G.hero.behaviour, overheard: !!G.flags.overheard, state: G.state };
});
console.log('switch beside them:', JSON.stringify(r1));
if (OLD) check('OLD: switching to Discreet beside the kids overhears them at once (the tester\'s report)', r1.overheard === true, r1);
else {
  check('setup: beside Tim (1.8 m) in Normal, not yet overheard', r1.before[0] !== 'discreet' && !r1.before[1] && r1.before[2] < 3.6, r1.before);
  check('switching to Discreet beside the kids: nothing for 2 s', r1.beh === 'discreet' && r1.overheard === false && r1.state === 'play', r1);
  const r2 = await ev(() => {
    const G = game;
    T.at(5.5); G.step(0.3); const out = [G.hero.behaviour, !!G.flags.overheard];
    T.at(2.5); for (let i = 0; i < 10; i++) G.step(0.05);
    return { out, overheard: !!G.flags.overheard, state: G.state };
  });
  console.log('out and in again:', JSON.stringify(r2));
  check('a step out of reach and back in, still Discreet: the kids are overheard', r2.out[0] === 'discreet' && !r2.out[1] && r2.overheard === true, r2);
  // (case 3 on the same page: the scene played out, the flag cleared, Normal again)
  const r3 = await ev(() => {
    const G = game;
    T.talkAll(); G.flags.overheard = false; T.tap('Digit1'); G.step(0.3);
    T.at(6); T.tap('Digit1'); G.step(0.3); T.tap('Digit4'); G.step(0.3); const far = [G.hero.behaviour, !!G.flags.overheard];
    for (const d of [5, 4, 3.2, 2.4]) { T.at(d); G.step(0.05); }
    for (let i = 0; i < 10; i++) G.step(0.05);
    return { far, overheard: !!G.flags.overheard };
  });
  console.log('coming in Discreet:', JSON.stringify(r3));
  check('coming from 6 m away in Discreet: the kids are overheard', r3.far[0] === 'discreet' && !r3.far[1] && r3.overheard === true, r3);
}
await browser.close();
done();
