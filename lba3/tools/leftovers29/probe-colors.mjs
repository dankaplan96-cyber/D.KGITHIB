// LEFTOVERS-29 / P155 probe (reads only): negative values in the vertex colours and instance colours of every mesh built
// (Citadel at a new game, then Desert Island and Zeelich built too), the inputs a lit colour is multiplied from.
// SERVE=1 node tools/leftovers29/probe-colors.mjs
import { launch, open, menu } from '../../tests/lib/boot.mjs';
const { browser, page } = await launch({ width: 960, height: 540 });
await open(page, '?nocine');
await menu(page, 'new');
const r = await page.evaluate(() => {
  for (const id of ['desert', 'zeelich']) try { game.regions.buildGroup(id, 'probe'); } catch { /* */ }
  const out = []; let meshes = 0;
  game.scene.traverse((o) => {
    if (!o.isMesh) return; meshes++;
    for (const [what, A] of [['color', o.geometry?.attributes?.color], ['instanceColor', o.instanceColor]]) {
      if (!A) continue;
      let neg = 0, min = 0, max = 0; const arr = A.array, n = A.count * A.itemSize;
      for (let i = 0; i < n; i++) { const v = A.normalized ? 0 : arr[i]; if (v < 0) { neg++; if (v < min) min = v; } if (v > max) max = v; }
      if (neg || max > 4) out.push({ name: o.name, what, neg, min: +min.toFixed(3), max: +max.toFixed(2), mat: (Array.isArray(o.material) ? o.material[0] : o.material)?.name || o.material?.type });
    }
  });
  return { meshes, out };
});
console.log(JSON.stringify(r, null, 1));
await browser.close();
