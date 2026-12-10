// Guard for FEEDBACK-REGISTRY row 79 (the user, 1.12, v193's photo: "loose flat pieces floating off its body near the
// head and back"). VISUAL-266 (dinofly.js untacked): the garden's Dino-Fly is built without LBA2's saddle and bridle,
// the only parts in the tack's dark brown. Here: a new game, the garden's Dino-Fly (world.dinofly), every vertex colour
// of its meshes: none in the tack's colour. `?tack266=old` (the tack on him as before) has them, so the check would catch
// a return.
//   SERVE=1 node tests/dinofly-tack.mjs
// Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });

async function probe(query) {
  const { browser, page } = await launch();
  await open(page, query);
  await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 600000 });
  const r = await page.evaluate(async () => {
    const THREE = await import('three'), root = game.world.dinofly;
    if (!root) return { none: true };
    const t = new THREE.Color().setRGB(106 / 255, 69 / 255, 41 / 255, THREE.SRGBColorSpace);
    let verts = 0, tack = 0, meshes = 0;
    root.traverse((o) => {
      const c = o.isMesh && o.geometry?.attributes?.color; if (!c) return; meshes++;
      for (let i = 0; i < c.count; i++) { verts++; if (Math.abs(c.getX(i) - t.r) < 2e-3 && Math.abs(c.getY(i) - t.g) < 2e-3 && Math.abs(c.getZ(i) - t.b) < 2e-3) tack++; }
    });
    return { meshes, verts, tack };
  });
  await browser.close();
  return r;
}

const now = await probe('?nocine');
check('1. the garden\'s Dino-Fly has no saddle or bridle: no vertex in the tack\'s colour (and his model is there, coloured)', !now.none && now.verts > 500 && now.tack === 0, now);
const old = await probe('?nocine&tack266=old');
check('2. ?tack266=old: the tack is on him (its vertices there): the check above would catch a return', !old.none && old.tack > 100, old);
process.exit(done());
