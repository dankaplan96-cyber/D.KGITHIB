// CLUTTER-203's second pass (the user's picks of 30.11, docs/lba-maturity/CLUTTER-203.md): what the picks change, read in
// the running game. Automated runtime only (SwiftShader, headless Chromium). For the query given (none: the default, the
// pass on; 'clutter203=old': the world before it):
//   - Brix's and Tibbo's rounds (their stop ids), and over two minutes of their rounds whether either ever dwells within
//     2.5 m of the well's rim spots they had (Citadel, chapter 1 with the water back, every resident simulated in full);
//   - Tobb's quay pile: its crates when full (mesh.count) and its collider's top over the ground;
//   - Zeelich's street (its first visit): the lamps' glow sites the night lighting finds (lightlamps.js, LS.lampSites)
//     and R.z29.cut (the bins left out, their ground kept).
//   SERVE=1 node tools/clutter203-probe2.mjs [query]
import { launch, open, menu } from '../tests/lib/boot.mjs';
const [query = ''] = process.argv.slice(2);
const { browser, page } = await launch({ width: 960, height: 540 });
page.setDefaultTimeout(0);
await open(page, '?nocine' + (query ? '&' + query : ''));
await menu(page, 'new');
const out = await page.evaluate(async () => {
  const G = game, f = G.flags;
  for (let i = 0; i < 200 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
  Object.assign(f, { prologueDone: true, intro: true, chapterKey: 'project', c1_water: true }); f.chapter = G.story.chapters.findIndex((c) => c.key === 'project'); G.hero.hasBall = true; G.story.applyFlags(); G.step(0.2);
  if (G.room) { G.exitRoom({ x: -42, z: 6, a: Math.PI }, true, true); }
  G.step(0.5);
  const W = G.walkers, res = (id) => W.res.find((r) => r.def.id === id);
  const OLD = { brix_well: [-39.4, -7.6], tibbo_well: [G.world.well.x - 2.2, G.world.well.z - 1.8] };
  const o = { stops: { brix: res('brix')?.stops.map((s) => s.id), tibbo: res('tibbo')?.stops.map((s) => s.id) }, atWell: { brix: 0, tibbo: 0 }, samples: 0 };
  W.force = 0;
  for (let t = 0; t < 120; t += 0.5) {
    G.step(0.5, 1 / 30); o.samples++;
    for (const [id, k] of [['brix', 'brix_well'], ['tibbo', 'tibbo_well']]) { const r = res(id); if (r && r.st === 'dwell' && Math.hypot(r.pos.x - OLD[k][0], r.pos.z - OLD[k][1]) < 2.5) o.atWell[id]++; }
  }
  W.force = null;
  const B = G.world.busy, q = B.quay; o.pile = { full: q.n, slots: q.slots.length, colTop: +(q.col.top - q.y0).toFixed(2) };
  // Zeelich, its first visit
  Object.assign(f, { chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.story.nextChapter(); P.settle(); if (G.room?.id !== 'zeelich') { G.enterRoom('zeelich', null, true); P.settle(); }
  for (let i = 0; i < 4; i++) G.frame(1 / 30, true);
  const { LS } = await import('./src/engine/lightspec.js');
  const R = G.rooms.zeelich;
  o.zeelich = { room: G.room?.id, lampSites: LS.info().lampSites, cut: R.z29?.cut, skipped: R.z29?.skipped };
  return o;
});
console.log(JSON.stringify(out));
await browser.close();
