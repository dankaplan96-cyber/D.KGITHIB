import { launch, open, menu } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
const OUT = '/tmp/claude-0/s/888425856832/scratchpad/sil/'; mkdirSync(OUT, { recursive: true });
let { browser, page } = await launch({ width: 1280, height: 720 });
const errs = []; page.on('console', (m) => { if (m.type() === 'error' || /shader|WebGL/i.test(m.text())) errs.push(m.text().slice(0, 300)); });
const ev = (f, a) => page.evaluate(f, a);
for (const [tag, q] of [['new', ''], ['old', '&sil2312=old']]) {
  await open(page, '?nocine' + q); await menu(page, 'new');
  console.log(tag, JSON.stringify(await ev(() => { P.settle(); return { state: game.state, houses: game.world.houses.map((h) => h.id) }; })));
  for (const id of ['stone', 'south']) for (const pose of ['stand', 'walk']) {
    const r = await ev(([id, pose]) => { const G = game, h = G.world.houses.find((q) => q.id === id), a = h.ry;
      const s = { x: h.x - Math.sin(a) * (h.d / 2 + 1.6), z: h.z - Math.cos(a) * (h.d / 2 + 1.6), a: a + 0.9 };
      G.exitRoom({ ...s }, true, true); G.doorCool = 2; G.step(0.5); G.hero.angle = s.a;
      if (pose === 'walk') { G.input.keys.add('ArrowUp'); for (let i = 0; i < 9; i++) G.step(1 / 30); G.input.keys.delete('ArrowUp'); }
      const c = G.camera, p = G.hero.pos; c.position.set(h.x + Math.sin(a) * (h.d / 2 + 5), p.y + 4.2, h.z + Math.cos(a) * (h.d / 2 + 5)); c.lookAt(p.x, p.y + 1, p.z); c.updateMatrixWorld();
      G.renderer.render(); return { state: G.state, vis: G.hero.rig.silhouette?.material.visible, kids: G.hero.rig.silhouette?.children.length }; }, [id, pose]);
    console.log(tag, id, pose, JSON.stringify(r));
    await page.screenshot({ path: `${OUT}${id}-${pose}-${tag}.jpg`, type: 'jpeg', quality: 90, timeout: 180000 });
  }
}
console.log('errors', JSON.stringify([...new Set(errs)].slice(0, 6)));
await browser.close();
