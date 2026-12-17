// TALKAIR-1712 (the owner, 17.12: "if Twinsen is in the air in a jump and then talks to someone, he freezes in the air
// for the whole talk"): E pressed in the air next to someone is kept and acted on as he lands, so the talk starts with
// him standing. Here: a resident beside him, Twinsen lifted 1.4 m into the air beside them, E tapped:
//   1  in the air: no talk yet, he is still falling (no freeze)
//   2  on landing: the talk opens, and he stands on the ground in it
//   3  a press in the air with nobody in reach by landing: nothing happens, play goes on
// Automated runtime only (SwiftShader). SERVE=1 node tests/talkair1712.mjs
import { launch, open, menu, checker } from './lib/boot.mjs';
const { browser, page, errs } = await launch();
const { check, done } = checker({ info: 'always' });
await open(page, '?nocine'); await menu(page, 'new');
const r = await page.evaluate(() => {
  const G = game, h = G.hero, out = {};
  for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
  P.settle();
  if (G.room) { G.exitRoom(G.story.chapters[0].exitTo('outdoor'), true); P.settle(); }   // (a new game starts in the house)
  // the nearest resident who talks, outdoors
  const n = G.npcs.filter((q) => q.present && q.pos && !q.def.noTalk && !q.away && !q.talking).sort((a, b) => Math.hypot(a.pos.x - h.pos.x, a.pos.z - h.pos.z) - Math.hypot(b.pos.x - h.pos.x, b.pos.z - h.pos.z))[0];
  if (!n) return { none: true };
  out.who = n.def.id;
  const place = (dx) => {
    const x = n.pos.x + dx, z = n.pos.z + 0.9, g = G.physics.groundAt(x, z);
    h.pos.set(x, g, z); h.vy = 0; h.onGround = true; h.vel?.set?.(0, 0); h.angle = Math.atan2(n.pos.x - x, n.pos.z - z);
    G.step(0.1); return g;
  };
  // 1-2: lifted into the air beside them
  const g0 = place(0.4);
  h.pos.y = g0 + 1.4; h.vy = 0; h.onGround = false;
  G.input.taps.add('KeyE'); G.step(1 / 60);
  out.air = { state: G.state, y: +(h.pos.y - g0).toFixed(2), ground: h.onGround };
  G.step(1 / 60); G.step(1 / 60);
  out.falling = +(h.pos.y - g0).toFixed(2);
  for (let i = 0; i < 120 && G.state === 'play'; i++) G.step(1 / 60);
  out.land = { state: G.state, y: +(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z)).toFixed(2), ground: h.onGround };
  for (let i = 0; i < 60 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.1); }
  P.settle();
  // 3: a press in the air, carried out of reach before landing
  const g1 = place(0.4);
  h.pos.y = g1 + 1.4; h.vy = 0; h.onGround = false;
  G.input.taps.add('KeyE'); G.step(1 / 60);
  const fx = n.pos.x + 12, fz = n.pos.z + 12; h.pos.set(fx, G.physics.groundAt(fx, fz) + 1.2, fz);
  for (let i = 0; i < 120; i++) G.step(1 / 60);
  out.away = { state: G.state };
  return out;
});
console.log('INFO', JSON.stringify(r));
check('a resident to talk to beside him', !r.none, r);
check('1 E in the air beside them: no talk yet, he keeps falling (no freeze in the air)', r.air?.state === 'play' && r.falling < r.air.y, r);
check('2 on landing the talk opens, and he stands on the ground in it', r.land?.state === 'dialog' && r.land.ground && Math.abs(r.land.y) < 0.1, r);
check('3 a press in the air with nobody in reach by landing: nothing opens', r.away?.state === 'play', r);
check('no page errors', errs.length === 0, errs.slice(0, 5));
const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);
