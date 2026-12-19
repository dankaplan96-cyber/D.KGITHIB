// Guard for FEEDBACK-REGISTRY row 42 (the pilot tester, 29.11: "the snow jumps with Twinsen"). FIX-195 / P198
// (environment.js): the weather's motes (snow, leaves, dust) and the rain's streaks keep their own places in the world;
// they used to be drawn at the focus or camera plus an offset, so they rose and fell with every jump. Here: a new game,
// the motes on (snow-like: falling slowly), one frame at Twinsen, then his focus 1.5 m higher (a jump) for the next
// frame: the flakes stay put (median rise under 5 cm; only those wrapped at the box's floor move); and the same for the
// rain's streaks with the camera 1.5 m higher.
//   SERVE=1 node tests/snow-anchored.mjs
// Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const { browser, page } = await launch();
await open(page, '?nocine');
await menu(page, 'new');
await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 600000 });
const r = await page.evaluate(() => {
  const G = game, E = G.env, W = E.wx, dt = 1 / 60;
  const wasInt = E.interior; E.interior = false;
  Object.assign(W, { on: true, motes: 1, moteFall: 0.6, moteDrift: 0.2, moteFlutter: 0.3 });
  const f = G.hero.pos.clone();
  E._motes(dt, f, true);
  const n = E.motes.geometry.drawRange.count, P = E.motes.geometry.attributes.position.array;
  const before = Array.from({ length: n }, (_, i) => P[i * 3 + 1]);
  f.y += 1.5; E._motes(dt, f, true);
  const dys = before.map((y, i) => P[i * 3 + 1] - y).map(Math.abs).sort((a, b) => a - b);
  const motes = { n, median: +dys[n >> 1].toFixed(4), movedWithHim: dys.filter((d) => Math.abs(d - 1.5) < 0.2).length };
  // the rain: the camera 1.5 m up between two frames
  E.storm = 1; const cam = G.camera.clone(); E.update(dt, cam, G.hero.pos);
  const RP = E.rain.geometry.attributes.position.array, rn = E.rain.geometry.drawRange.count / 2;
  const rb = Array.from({ length: rn }, (_, i) => RP[i * 6 + 1]);
  cam.position.y += 1.5; E.update(dt, cam, G.hero.pos);
  const rd = rb.map((y, i) => RP[i * 6 + 1] - y).sort((a, b) => a - b);
  const rain = { n: rn, median: rn ? +rd[rn >> 1].toFixed(4) : null };
  E.storm = 0; W.motes = 0; E.interior = wasInt;
  return { motes, rain };
});
check('1. the snow (the weather\'s motes) stays put in the world when he jumps 1.5 m: median rise under 5 cm, few move with him', r.motes.n > 50 && r.motes.median < 0.05 && r.motes.movedWithHim < r.motes.n * 0.2, r.motes);
check('2. the rain\'s streaks stay put when the camera rises 1.5 m: they keep falling (median move down, under 1 m: their own fall in one frame), not up with the camera', r.rain.n > 50 && r.rain.median < 0 && r.rain.median > -1, r.rain);
await browser.close();
process.exit(done());
