// CLUTTER-613 part 3: the changed isle homes from above, one mode per run (docs/lba-maturity/CLUTTER-613.md, Part 3):
//   SERVE=1 IDS=<room,…> OUTD=<dir> [Q=clutter613=old] node tools/clutter613c-tops.mjs   → <dir>/<room>.jpg, and per room
//   the frame's draw calls and triangles (renderer.info) printed
//   then python3 tools/clutter613c-sheet.py tops <old dir> <new dir>   → captures/clutter613c/otringal-homes.jpg
// Evidence: automated runtime only (SwiftShader).
import { launch, open, menu } from '../tests/lib/boot.mjs';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
const L = fileURLToPath(new URL('../tests/lib/', import.meta.url));
const { browser, page } = await launch({ width: 960, height: 540 });
page.setDefaultTimeout(1800000);
await page.addInitScript({ path: L + 'placerec.js' });
const THREE_SRC = fs.readFileSync(fileURLToPath(new URL('../vendor/three/build/three.module.min.js', import.meta.url)), 'utf8');
await page.route('**/vendor/three/build/three.module.min.js', (route) => route.fulfill({ status: 200, headers: { 'content-type': 'text/javascript', 'cache-control': 'no-store' },
  body: THREE_SRC + "\nimport * as __PLACE_T from './three.module.min.js'; globalThis.__PLACE_REC?.three?.(__PLACE_T);\n" }));
await open(page, '?nocine' + (process.env.Q ? '&' + process.env.Q : ''));
await menu(page, 'new');
for (const f of ['placecollect.js', 'placeout.js', 'clutter613.js']) await page.addScriptTag({ path: L + f });
await page.evaluate(async () => { await CL.init(); for (let i = 0; i < 200 && game.state !== 'play'; i++) { game.input.taps.add('KeyE'); game.step(0.05); } });
const ids = process.env.IDS.split(',');
fs.mkdirSync(process.env.OUTD, { recursive: true });
for (const id of ids) {
  const url = await page.evaluate(async (id) => {
    await CL.build(id); game.step(0.1);
    const M = await import('/src/game/ihomes.js'), F = M.IH[id].frame;
    const box = [F.cx + F.LX - 0.3, F.cz + F.BZ - 0.3, F.cx + F.RX + 0.3, F.cz + F.FZ + 0.3];
    const R = game.renderer.renderer; R.info.autoReset = true;
    const u = CL.overview(id, box, [], 0, 0.85).url;
    return { u, calls: R.info.render.calls, tris: R.info.render.triangles };
  }, id);
  fs.writeFileSync(`${process.env.OUTD}/${id}.jpg`, Buffer.from(url.u.split(',')[1], 'base64'));
  console.log('shot', id, JSON.stringify({ calls: url.calls, tris: url.tris }));
}
await browser.close();
