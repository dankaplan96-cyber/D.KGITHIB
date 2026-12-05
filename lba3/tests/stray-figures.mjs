// A tester (itch, 5.12): "a small white/grey character standing out in the clouds below the island" at Zeelich's glider
// dock. It was Granny Ume, whose Citadel round had gone into Zeelich's roster (walkrounds.js), so Zeelich's offset put her
// stops in the air west of the island and she stood on the cloud sea 12 m down. This loads campaign saves (the title's
// Continue path), builds every outdoor area and lists every visible body (rig.js userData.rig) that stands below -2 m
// (the cloud sea, the sea floor) or more than 0.8 m off the ground under it.
//   SERVE=1 node tests/stray-figures.mjs          FX=base-05,base-13 to choose the saves
// Evidence: automated runtime only (SwiftShader).
import { launch, open } from './lib/boot.mjs';
import fs from 'node:fs';
const FIX = new URL('./fixtures/campaign/', import.meta.url);
const save = (n) => JSON.parse(fs.readFileSync(new URL(n + '.save.json', FIX), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch({ width: 640, height: 360 });
await open(page, '?nocine' + (process.env.Q || ''));
let fails = 0;
for (const fx of (process.env.FX || 'base-05,base-11,base-15').split(',')) {
  await page.evaluate((v) => localStorage.setItem('lba3_save_v1', v), save(fx));
  const out = await page.evaluate(async () => {
    const G = game; G.testFreeze = false; G.startContinue();
    const t0 = performance.now();
    while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 400000) await new Promise((r) => setTimeout(r, 200));
    for (const id of [...G.regions.of.keys()].filter((id) => G.regions.centreOf(id)?.outdoor)) { try { G.regions.ensure(id, 'stray'); } catch { /* */ } }
    G.testFreeze = true; for (let i = 0; i < 10; i++) G.step(1 / 30);
    const scene = G.renderer.scene; scene.updateMatrixWorld(true);
    const bad = []; let n = 0;
    scene.traverse((o) => {
      if (!o.userData?.rig) return;
      for (let q = o; q; q = q.parent) if (!q.visible) return;
      n++;
      const e = o.matrixWorld.elements, x = e[12], y = e[13], z = e[14], g = G.physics.groundAt(x, z, y + 0.5);
      if (y < -2 || !(Math.abs(g - y) < 0.8)) {
        const who = G.npcs.find((a) => a.rig?.root === o || a.mesh === o);
        bad.push(`${who?.def?.id || '?'} @${x.toFixed(1)},${y.toFixed(1)},${z.toFixed(1)} (${G.regions.sceneOf(x, z) || '-'}; ground ${g.toFixed(1)})`);
      }
    });
    return { ch: G.flags.chapterKey, n, bad };
  });
  const ok = out.n > 40 && !out.bad.length; if (!ok) fails++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${fx} (${out.ch}): every visible body stands on the ground, none in the clouds or under the sea (${out.n} bodies)${out.bad.length ? ' — ' + out.bad.join('; ') : ''}`);
}
console.log(`VERDICT: ${fails ? `FAIL (${fails} functional)` : 'PASS'}`);
await browser.close();
