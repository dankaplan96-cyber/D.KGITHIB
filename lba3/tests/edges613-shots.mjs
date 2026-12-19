// EDGES-613 pictures (the user, 8.12: the UHD 620 benchmark — Medium's street 55 fps with MSAA, 59.2 with the output
// pass's edge smoothing instead): the same frame at Balanced with Settings → Edges Smooth (MSAA 2×) and Fast (the
// output pass), on Citadel's street and in a room, plus 2× crops of the middle for the edges. Pictures for the user's
// approval, not judged here. OUT=<dir> (default captures/edges613). Automated runtime only (SwiftShader).
import { launch, open, menu } from './lib/boot.mjs';
import fs from 'node:fs';
const OUT = process.env.OUT || 'captures/edges613';
fs.mkdirSync(OUT, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
page.setDefaultTimeout(900000);
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine'); await menu(page, 'new');
await page.waitForFunction(() => game.state === 'play', null, { timeout: 600000 });
await ev(() => { const G = game; G.testFreeze = true; P.settle(); Object.assign(G.settings, { quality: 'balanced', qualityAuto: false, res: 'full' }); G.applySettings(); G.renderer.setAutoRes(false); G.step(0.5); });
const SPOTS = [
  ['room', null],
  ['street', 'outdoors'],
];
for (const [name, where] of SPOTS) {
  if (process.env.ONLY && process.env.ONLY !== name) continue;
  if (where === 'outdoors') await ev(() => { const G = game; if (G.room) G.exitRoom({ x: -42, z: 2, a: 0 }, true, true); G.doorCool = 999; G.camRig.yaw = Math.PI / 4; G.step(0.5); P.settle(); });
  for (const aa of ['msaa', 'fxaa']) {
    await ev((aa) => { const G = game; G.renderer.setAA(aa); for (let i = 0; i < 3; i++) G.step(0.1); G.renderer.render(); }, aa);
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/${name}-${aa === 'msaa' ? 'smooth' : 'fast'}.png` });
    await page.screenshot({ path: `${OUT}/${name}-${aa === 'msaa' ? 'smooth' : 'fast'}-crop.png`, clip: { x: 480, y: 220, width: 320, height: 200 }, scale: 'device' });
  }
}
console.log('pictures in ' + OUT);
await browser.close();
