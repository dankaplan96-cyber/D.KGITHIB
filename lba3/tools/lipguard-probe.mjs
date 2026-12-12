// HARBOUR-304 probe (a tester, 2.12: "an invisible wall in the harbour: moving forward I'm stuck; a jump gets me over"):
// every STUCK-288 lip guard, sampled on a grid inside its footprint at the deck's level: where the floor there is the
// deck (not the rail, not the drop), the guard stands over walkable ground. SERVE=1 node tools/lipguard-probe.mjs
import { launch, open, menu } from '../tests/lib/boot.mjs';
const { browser, page } = await launch({ width: 960, height: 540 });
await open(page, '?nocine');
await menu(page, 'new');
const r = await page.evaluate(() => {
  const P = game.physics, out = [];
  const guards = P.colliders.filter((q) => q.lipGuard);
  for (const c of guards) {
    const y0 = c.bottom - 0.3, hits = [];
    for (let i = -10; i <= 10; i++) for (let j = -4; j <= 4; j++) {
      const lx = (j / 4) * c.hw, lz = (i / 10) * c.hd;   // (local: x across, z along)
      const x = c.x + lx * c.cos + lz * c.sin, z = c.z - lx * c.sin + lz * c.cos;
      if (!P._inside(c, x, z, 0)) continue;
      const gi = P.groundInfo(x, z, y0 + 0.6);
      if (Math.abs(gi.h - y0) < 0.15) hits.push([+x.toFixed(2), +z.toFixed(2), +lx.toFixed(2), +lz.toFixed(2)]);
    }
    out.push({ x: +c.x.toFixed(2), z: +c.z.toFixed(2), hw: +c.hw.toFixed(2), hd: +c.hd.toFixed(2), rot: +c.rot.toFixed(2), y0: +y0.toFixed(2), pushX: c.pushX, deckPts: hits.length, sample: hits.slice(0, 6) });
  }
  return { n: guards.length, guards: out };
});
console.log(JSON.stringify(r, null, 1));
await browser.close();
