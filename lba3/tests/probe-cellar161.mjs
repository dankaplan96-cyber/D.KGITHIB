// probe (not a suite): from the house's front door, walk to the stairwell and down into the cellar, as a player would.
// Automated runtime only (SwiftShader). SERVE=1 node tests/probe-cellar161.mjs
import { launch, open, menu } from './lib/boot.mjs';
const { browser, page } = await launch();
await open(page, '?nocine'); await menu(page, 'new');
const r = await page.evaluate(() => {
  const G = game, h = G.hero, out = {};
  for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
  Object.assign(G.flags, { prologueDone: true, intro: true });
  out.e = P.enter('house').r; out.room = G.room?.id;
  const R = G.room, c = R.center, ex = R.exits.find((e) => e.room === 'cellar');
  const at = () => [+(h.pos.x - c.x).toFixed(2), +(h.pos.z - c.z).toFixed(2), +h.pos.y.toFixed(2), G.room?.id];
  out.start = at(); out.exit = ex ? [+(ex.x - c.x).toFixed(2), +(ex.z - c.z).toFixed(2), ex.r] : null;
  // straight through (the harness)
  out.through = P.through(ex.x, ex.z).r; out.after1 = at();
  if (G.room?.id !== 'cellar') {
    // the stair's top first (north of sz0 = 7.6, between x -4.15 and -2.75), then down
    out.top = P.go(c.x - 3.45, c.z + 7.0, { tol: 0.3, maxT: 30 }).r; out.atTop = at();
    out.blockedTop = G.physics.blockedAt(c.x - 3.45, c.z + 7.0, 0.3, 0.25);
    out.down = P.through(ex.x, ex.z).r; out.after2 = at();
  }
  out.final = at();
  return out;
});
console.log('PROBE', JSON.stringify(r));
await browser.close();
