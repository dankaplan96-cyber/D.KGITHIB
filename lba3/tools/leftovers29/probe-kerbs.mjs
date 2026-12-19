// LEFTOVERS-29 probe (reads only): the WA-11 patch kerb stones per patch isle (zislands.js R.patches140), for the
// before/after of the block-as-wall rule. SERVE=1 node tools/leftovers29/probe-kerbs.mjs
import { launch, open, menu } from '../../tests/lib/boot.mjs';
const { browser, page } = await launch({ width: 640, height: 360 });
await open(page, '?nocine');
await menu(page, 'new');
const r = await page.evaluate(() => {
  const out = {};
  for (const id of ['isle_otringal', 'isle_platform', 'isle_undergas', 'isle_celebration', 'isle_knartas']) {
    try { game.regions.buildGroup(id, 'probe'); } catch (e) { out[id] = 'failed: ' + e.message; continue; }
    const R = game.regions.built(id) || game.rooms[id]; out[id] = R?.patches140 ? { kerbs: R.patches140.kerbs, kept: R.patches140.kept, keptM2: R.patches140.keptM2 } : null;
  }
  return out;
});
console.log(JSON.stringify(r));
await browser.close();
