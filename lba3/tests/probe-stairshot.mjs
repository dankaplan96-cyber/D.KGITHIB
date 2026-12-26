// probe (not a suite): pictures of Twinsen mid-flight on Citadel's outdoor stairs, up and down, with ?stairs1712=new and =old
// (STAIRS-1712). Pictures to captures/stairs1712/. Automated runtime only (SwiftShader).
import { launch, open, menu } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';
const OUT = fileURLToPath(new URL('../captures/stairs1712/', import.meta.url)); mkdirSync(OUT, { recursive: true });
for (const mode of ['new', 'old']) {
  const { browser, page } = await launch();
  await open(page, '?nocine&stairs1712=' + mode); await menu(page, 'new');
  const info = await page.evaluate(() => {
    const G = game, h = G.hero, Ph = G.physics;
    for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
    P.settle();
    if (G.room) { G.exitRoom(G.story.chapters[0].exitTo('outdoor'), true); P.settle(); }
    const all = new Set(); for (const l of Ph.grid.values()) for (const c of l) if (c.stair && c.enabled && c.type === 'box' && c.top > -5 && Math.abs(c.x) < 400) all.add(c);
    const S = [...all], fl = [];
    for (const a of S) for (const b of S) { const d = Math.hypot(b.x - a.x, b.z - a.z), rise = b.top - a.top; if (d > 0.6 && d < 3 && rise > 0.45 && rise < 1.6 && rise / d > 0.3 && rise / d < 1.0) fl.push({ a, b, d, rise }); }
    fl.sort((p, q) => q.rise - p.rise);
    const f = fl[0]; if (!f) return { none: true };
    const dx = (f.b.x - f.a.x) / f.d, dz = (f.b.z - f.a.z) / f.d;
    window.__fl = { x0: f.a.x - dx * 1.6, z0: f.a.z - dz * 1.6, x1: f.b.x + dx * 1.6, z1: f.b.z + dz * 1.6, y0: f.a.top };
    return { at: [+f.a.x.toFixed(1), +f.a.z.toFixed(1)], rise: +f.rise.toFixed(2) };
  });
  console.log('INFO', mode, JSON.stringify(info));
  if (info.none) { await browser.close(); continue; }
  for (const dir of ['up', 'down']) {
    await page.evaluate((dir) => {
      const G = game, h = G.hero, Ph = G.physics, F = window.__fl;
      const [sx, sz, tx, tz] = dir === 'up' ? [F.x0, F.z0, F.x1, F.z1] : [F.x1, F.z1, F.x0, F.z0];
      h.pos.set(sx, Ph.groundAt(sx, sz, (dir === 'up' ? F.y0 : F.y0 + 2) + 1.5), sz); h.vy = 0; h.onGround = true; h.resetMotion(); h.visY = 0;
      h.angle = Math.atan2(tx - sx, tz - sz); G.camRig.recenter?.(); G.step(0.6);
      window.__t = [tx, tz]; G.input.keys.add('ArrowUp');
    }, dir);
    for (let k = 0; k < 3; k++) {
      await page.evaluate(() => { const G = game, h = G.hero, [tx, tz] = window.__t; for (let i = 0; i < 14; i++) { h.angle = Math.atan2(tx - h.pos.x, tz - h.pos.z); G.step(1 / 60); }
        const a = h.angle, c = G.camera, px = h.pos.x + Math.cos(a) * 3.0 + Math.sin(a) * 0.4, pz = h.pos.z - Math.sin(a) * 3.0 + Math.cos(a) * 0.4;   // side view, legs level
        c.position.set(px, h.pos.y + 0.55, pz); c.lookAt(h.pos.x, h.pos.y + 0.3, h.pos.z); c.updateMatrixWorld(); G.renderer.render(); });
      await page.screenshot({ path: `${OUT}${mode}-${dir}-${k}.png`, timeout: 180000 });
    }
    await page.evaluate(() => { game.input.keys.delete('ArrowUp'); game.step(0.3); });
  }
  await browser.close();
}
console.log('VERDICT: PASS (pictures)');
