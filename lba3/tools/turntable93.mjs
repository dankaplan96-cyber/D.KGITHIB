// ORDER-93: a turntable of one look in lookdev (its idle frozen), frames for a GIF:
//   SERVE=1 node tools/turntable93.mjs <look> <out dir> [frames=24]
import { launch, URL0 } from '../tests/lib/boot.mjs';
import fs from 'node:fs'; import path from 'node:path';
const [LOOK, OUT, N = '24'] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const { browser, page } = await launch({ width: 640, height: 720 });
await page.goto(URL0 + `lookdev.html?c=${LOOK}&cam=free&dist=${process.env.DIST || 4.6}&labels=0&props=0&grid=0&t=0.5&bg=%23b8c8d8`, { timeout: 180000 });
await page.waitForFunction(() => window.lookdev, null, { timeout: 180000 });
for (let i = 0; i < +N; i++) {
  // (the look turned in place, the camera still: its idle frozen at t)
  await page.evaluate((a) => { for (const g of window.lookdev.rigs) g.root.rotation.y = a; window.lookdev.render(); }, (2 * Math.PI * i) / +N);
  await page.screenshot({ path: path.join(OUT, `${LOOK}-${String(i).padStart(2, '0')}.png`) });
}
await browser.close();
console.log('frames', N);
