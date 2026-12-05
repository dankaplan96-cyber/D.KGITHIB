// Guard for FEEDBACK-REGISTRY row 14 (P130, the user 25.11: Twinsen standing on the pier in the opening film, under the
// title). The cut to the island had called exitRoom, which stands the hero at the harbour; story/opening.js puts him at
// home (twSpot) at that cut. Here: a new game's opening film run to its end (30 fps steps); in every outdoor shot the
// hero is hidden or far from the camera (over 150 m: parked in the home rooms' space, x about 1000), never in the shot
// on the island.
//   SERVE=1 node tests/opening-pier.mjs
// Evidence: automated runtime only (SwiftShader); positions per half second of the film, no picture judged.
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const { browser, page } = await launch(); page.setDefaultTimeout(900000);
await open(page, ''); await menu(page, 'new');
await page.waitForFunction(() => game.cine && game.cine.state === 'run', null, { timeout: 600000 });
const r = await page.evaluate(() => {
  const G = game; let outdoor = 0, near = [], end = 0;
  for (let i = 0; i < 6000 && G.cine; i++) {
    G.frame(1 / 30, false);
    if (i % 15) continue;
    end = G.cine?.t ?? end;
    if (G.room) continue;
    outdoor++;
    const h = G.hero, vis = h.rig?.root?.visible ?? h.root?.visible, d = Math.hypot(h.pos.x - G.camera.position.x, h.pos.z - G.camera.position.z);
    if (vis && d < 150) near.push([+(G.cine?.t ?? 0).toFixed(1), +h.pos.x.toFixed(1), +h.pos.z.toFixed(1), +d.toFixed(0)]);
  }
  return { outdoor, near: near.slice(0, 8), nNear: near.length, end: +end.toFixed(1), state: G.state };
});
await browser.close();
check('1. the film ran with outdoor shots (the island) to its end', r.outdoor > 10 && !!r.end, r);
check('2. in no outdoor shot is Twinsen in view near the camera (he waits at home)', r.nNear === 0, r);
process.exit(done());
