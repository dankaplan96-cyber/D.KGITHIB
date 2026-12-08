// PERF-RESEARCH-613: before / after pictures of the shadow cache's rebuild change (`?perf613shadow=old` against the
// default), the same walk and the same frame at Otringal's plaza and Citadel's square. Balanced, 640×360.
//   SERVE=1 OUT=/some/dir node tools/perf613-sheet.mjs   then   python3 tools/perf613-sheet.py /some/dir captures/perf613/sheet.jpg
// Automated runtime only (SwiftShader).
import { launch, open } from '../tests/lib/boot.mjs';
import path from 'node:path';
import fs from 'node:fs';
const OUT = process.env.OUT || '.';
const { browser, context, page } = await launch({ width: 640, height: 360 });
await context.addInitScript(() => { try { if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityAuto: false, qv: 5, v: 2, fps: 'auto' })); } catch { /* */ } });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine');
await ev(() => { document.querySelector('[data-act="new"]').click(); game.testFreeze = true; game.step(0.3); game.setState('play'); });
await page.waitForFunction(() => !game.gfxHold && !game.preparing, null, { timeout: 600000 }).catch(() => {});
const places = [
  { id: 'otringal', go: () => ev(() => { const G = game; G.regions.ensure?.('isle_otringal', 'perf613'); G.enterRoom('isle_otringal', null, true, true); G.bench.setCamera('orbit'); G.bench.camera(); return { x: G.hero.pos.x, y: G.hero.pos.y, z: G.hero.pos.z }; }), dir: { x: 0.7071, z: 0.7071 } },
  { id: 'citadel', go: () => ev(() => { const G = game; G.exitRoom({ x: -46, z: 2, a: 0 }, true, true); G.bench.setCamera('orbit'); G.bench.camera(); G.camRig.yaw = Math.PI / 4; return { x: -46, y: G.hero.pos.y, z: 2 }; }), dir: { x: 1, z: 0 } },
];
for (const P of places) {
  const p0 = await P.go();
  await page.waitForFunction(() => !game.gfxHold && !game.preparing && !game._loadingAreas, null, { timeout: 600000 }).catch(() => {});
  for (const spread of [false, true]) {
    const st = await ev(({ p0, dir, spread }) => {
      const G = game, h = G.hero, C = G.shadowCache; G.testFreeze = true; G.state = 'play';
      C.spread613 = spread; C.drop(); C._rate = 0; C._vu = C._vv = 0; C._lu = undefined;
      const put = (d) => { h.pos.set(p0.x + dir.x * d, 0, p0.z + dir.z * d); const y = G.physics.groundAt(h.pos.x, h.pos.z, p0.y + 2); h.pos.y = Number.isFinite(y) && Math.abs(y - p0.y) < 3 ? y : p0.y; h.angle = Math.atan2(dir.x, dir.z); h.vel.set(0, 0); G.doorCool = 1; };
      put(0); for (let i = 0; i < 30; i++) G.frame(1 / 60, i > 25);
      const s0 = { ...C.stats };
      for (let i = 0; i < 220; i++) { put((i + 1) * 0.04); G.frame(1 / 60, true); }
      G.renderer.render(); const png = G.renderer.renderer.domElement.toDataURL('image/png');
      return { png, swaps: C.stats.swaps - s0.swaps, sliced: C.stats.sliced - s0.sliced, full: C.stats.full - s0.full };
    }, { p0, dir: P.dir, spread });
    const f = path.join(OUT, `${P.id}-${spread ? 'now' : 'before'}.png`);
    fs.writeFileSync(f, Buffer.from(st.png.split(',')[1], 'base64')); delete st.png;
    console.log(f, JSON.stringify(st));
  }
}
await browser.close();
process.exit(0);
