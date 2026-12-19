// LAMP-613 (the user, 7.12, a night photo of the square: "a bug in the lamps, this one makes no light"): the square's
// globes on their posts are lamps — each holds a real light at night near them, the one by the statue too; `?lamp613=old`
// leaves the statue's globe without one, as before. Balanced, the sky pinned to night, Twinsen by the statue.
// Automated runtime only (SwiftShader).
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const STATUE_LAMP = [-46.4, -8.3];
const run = async (q) => {
  const { browser, page } = await launch({ width: 960, height: 540 });
  await open(page, '?nocine' + q); await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play' && !game.cine, null, { timeout: 180000 });
  const r = await page.evaluate(() => {
    const G = game; G.settings.quality = 'balanced'; G.applySettings();
    G.exitRoom({ x: -45, z: -10.5, a: Math.PI * 0.8 }, true, true); G.hero.onGround = true; P.settle();
    window.__ls?.sky?.pin('night');
    for (let i = 0; i < 300; i++) G.step(1 / 30);
    return G.lightPool.lights.filter((l) => l.intensity > 0).map((l) => [l.position.x, l.position.z]);
  });
  await browser.close();
  return r;
};
const near = (L) => L.some(([x, z]) => Math.hypot(x - STATUE_LAMP[0], z - STATUE_LAMP[1]) < 1.0);
const now = await run('');
check('the statue\'s globe holds a light at night', near(now), JSON.stringify(now.map((p) => p.map((v) => +v.toFixed(1)))));
check('the square\'s four globes all lit', now.filter(([x, z]) => Math.hypot(x + 41.7, z + 4.5) < 7).length >= 4, String(now.length));
const old = await run('&lamp613=old');
check('?lamp613=old: as before, the statue\'s globe has none', !near(old), JSON.stringify(old.map((p) => p.map((v) => +v.toFixed(1)))));
process.exit(done() ? 1 : 0);
