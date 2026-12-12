// PERF-RESEARCH-613: pictures for the one GPU cut the laptop run (10.12, build 0.50.0) points at: Balanced's shadow map
// (2048 over ±48 m, 4.7 cm texels) against Medium's (1024 over ±36 m, 7 cm texels) and against 2048 over ±36 m (3.5 cm).
// NOTHING is changed in the game: the map is set on the page's own sun, the cache dropped and rebuilt, one frozen
// frame each, 1280×720, the Follow camera. Balanced stays as it is.
//   SERVE=1 OUT=/some/dir node tools/perf613-shadowmap-sheet.mjs   then   python3 tools/perf613-shadowmap-sheet.py /some/dir captures/perf613/shadowmap.jpg
// Pictures from the automated runtime (SwiftShader): the shadow's look does not depend on the GPU, times are not given.
import { launch, open } from '../tests/lib/boot.mjs';
import path from 'node:path';
import fs from 'node:fs';
const OUT = process.env.OUT || '.';
const { browser, context, page } = await launch({ width: 1280, height: 720 });
await context.addInitScript(() => { try { if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityAuto: false, qv: 5, v: 2, fps: 'auto' })); } catch { /* */ } });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine');
await ev(() => { document.querySelector('[data-act="new"]').click(); game.testFreeze = true; game.step(0.3); game.setState('play'); });
await page.waitForFunction(() => !game.gfxHold && !game.preparing, null, { timeout: 600000 }).catch(() => {});
const places = [
  { id: 'street', x: -42, z: 2, yaw: 315 },
  { id: 'plateau', x: -46, z: -57, yaw: 0 },
  { id: 'square', x: -46, z: 2, yaw: 45 },
];
const variants = [{ id: 'balanced', size: 2048, half: 48 }, { id: 'medium', size: 1024, half: 36 }, { id: 'alt', size: 2048, half: 36 }];
for (const P of places) {
  await ev(({ x, z, yaw }) => { const G = game; G.exitRoom({ x, z, a: 0 }, true, true); G.bench.setCamera('follow'); G.bench.camera(); G.state = 'play'; G.hero.angle = (yaw * Math.PI) / 180; G.camRig.yaw = G.hero.angle; for (let i = 0; i < 60; i++) G.frame(1 / 60, i > 50); }, P);
  for (const V of variants) {
    const r = await ev(({ V }) => {
      const G = game, C = G.shadowCache; G.env.setShadowMap(V.size, V.half); C.drop();
      // (renders only, no simulated frame: the people, birds and clouds stay where they are, so what differs is the shadow)
      let n = 0; for (; n < 800; n++) { G.renderer.render(); if (C.cache && !C.next && n > 20) break; }
      for (let i = 0; i < 12; i++) G.renderer.render();
      G.renderer.render(); return { png: G.renderer.renderer.domElement.toDataURL('image/png'), frames: n, size: G.env.sun.shadow.mapSize.x, half: G.env.sun.shadow.camera.right };
    }, { V });
    const f = path.join(OUT, `${P.id}-${V.id}.png`);
    fs.writeFileSync(f, Buffer.from(r.png.split(',')[1], 'base64')); console.log(f, r.size, r.half, r.frames + ' frames to rebuild');
  }
}
await browser.close();
process.exit(0);
