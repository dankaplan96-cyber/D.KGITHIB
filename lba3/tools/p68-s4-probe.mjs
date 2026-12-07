// #68 stage 4: what was placed (counts, warnings), the draws and triangles at the overview. SERVE=1 node tools/p68-s4-probe.mjs
import { launch, open, menu } from '../tests/lib/boot.mjs';
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
await open(page, '?nocine&principal68=1' + (process.env.QS || ''));
await menu(page, 'new');
const out = await page.evaluate(async () => {
  const G = game; G.testFreeze = true; G.regions.ensure('p68', 'probe'); G.enterRoom('p68', null, true, true);
  for (let i = 0; i < 60; i++) G.step(0.05);
  await new Promise((r) => setTimeout(r, 4000)); for (let i = 0; i < 40; i++) G.step(0.05);
  const R = G.room, I = G.renderer.renderer.info; G.renderer.render();
  return { room: R.id, s5: R.p68s5 && { ...R.p68s5, cans: R.p68s5.cans.length }, cast: G.npcs.filter((n) => n.def.area === 'p68').length, s4: R.p68s4 && { ...R.p68s4, flocks: R.p68s4.flocks.length }, s3warn: R.p68s3?.warn, calls: I.render.calls, tris: I.render.triangles };
});
console.log(JSON.stringify(out, null, 1)); console.log('errors', errs.length, errs.slice(0, 5));
await browser.close(); process.exit(0);
