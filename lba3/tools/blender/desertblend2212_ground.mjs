// DESERTBLEND-2212: the ground under the north-west ring and the ring's colliders, as the running game has them, for
// desertblend2212_poly.py. Run it again (then the generator) when desertrim2112.js, the bell deck or that ground changes:
//   SERVE=1 node tools/blender/desertblend2212_ground.mjs          (from lba3/; headless Chromium, tests/lib/boot.mjs)
import fs from 'node:fs';
import { launch, open, menu } from '../../tests/lib/boot.mjs';
const SAVE = JSON.parse(fs.readFileSync(new URL('../../tests/fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch();
await open(page, '?nocine'); await page.evaluate((v) => localStorage.setItem('lba3_save_v1', v), SAVE); await open(page, '?nocine'); await menu(page, 'continue');
const d = await page.evaluate(async () => { P.settle(); const M = await import('./src/game/desertrim2112.js'), { DECK, DK } = await import('./src/game/desertbits2112.js'); await game.regions.buildAsync(['desert'], 'test');
  const D = game.rooms.desert, o = D.group.position, T = game.physics.terrain, [x0, x1, z0, z1] = [-136, -82, -95, -24], h = [];
  for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) h.push(+T.heightAt(o.x + x, o.z + z).toFixed(3));
  return { x0, x1, z0, z1, h, slots: M.SLOTS, deck: DECK ? DK : null, solids: D.rim.solids.map((s) => ({ x: +s.x.toFixed(3), z: +s.z.toFixed(3), r: +s.r.toFixed(3) })) }; });
fs.writeFileSync(new URL('./desertblend2212_ground.json', import.meta.url), JSON.stringify(d));
console.log('desertblend2212_ground.json', d.h.length, 'heights', d.solids.length, 'colliders');
await browser.close(); process.exit(0);
