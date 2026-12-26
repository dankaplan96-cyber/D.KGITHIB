// WALL-306: the harbour platform's south sea wall (HARBOUR_PLAT, world z ≈ 44) seen from the bay, as views set by hand.
// Evidence: automated runtime only (SwiftShader). SERVE=1 OVER='[[x,y,z,lookX,lookZ],...]' TAG=after node tools/harbour306-shots.mjs
// (QS: extra query, e.g. QS='&wall306=old'; PROBE or PROBE_FILE: a function's source, run in the page before the shots,
//  its result printed)
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const OUT = 'captures/harbour-306', TAG = process.env.TAG || 'shot';
fs.mkdirSync(OUT, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (process.env.QS || ''));
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await ev(() => { game.testFreeze = true; game.step(0.5); P.settle(); P.yardFirst = false; });
await page.addScriptTag({ path: fileURLToPath(new URL('../tests/lib/stucksweep.js', import.meta.url)) });
await ev(() => {
  SW.enter('citadel'); game.doorCool = 999;
  for (let i = 0; i < 20; i++) game.step(0.05);
  document.querySelectorAll('#hud, .hud, #minimap').forEach((e) => { e.style.visibility = 'hidden'; });
});
const probe = process.env.PROBE_FILE ? fs.readFileSync(process.env.PROBE_FILE, 'utf8') : process.env.PROBE;
if (probe) console.log('PROBE', JSON.stringify(await ev((src) => new Function('return (' + src + ')()')(), probe)));
const over = JSON.parse(process.env.OVER || '[[-100,4,36,-100,44],[-96,3,38,-100,45]]');
for (const [i, o] of over.entries()) {
  await ev(([x, y, z, lx, lz, ly]) => { const c = game.camera; c.position.set(x, y, z); c.lookAt(lx, ly ?? 0, lz); c.updateMatrixWorld(); game.renderer.render(); }, o);
  await page.screenshot({ path: `${OUT}/${TAG}-${i + 1}.jpg`, quality: 85, timeout: 600000 });
  console.log(TAG, i + 1, JSON.stringify(o));
}
await browser.close();
