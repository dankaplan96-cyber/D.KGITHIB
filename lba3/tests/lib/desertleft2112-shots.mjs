// DESERTLEFT-2112 pictures (docs/lba-maturity/DESERTLEFT-2112.md): the arch's kerb, the oasis's mud (dry and wet), the
// Hacienda's well, chapter 4 (base-07-dig), the island built as in play, from the play camera. JPG q85, 1280x720.
// node tests/lib/desertleft2112-shots.mjs <prefix> [query] (SERVE=1 answers this checkout) → captures/desertleft-2112/<prefix>-<name>.jpg
import fs from 'node:fs';
import path from 'node:path';
import { launch, open, menu } from './boot.mjs';
const PRE = process.argv[2] || 'now', Q = process.argv[3] || '';
const OUT = new URL('../../captures/desertleft-2112/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'); fs.mkdirSync(OUT, { recursive: true });
const save = JSON.parse(fs.readFileSync(new URL('../fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + Q); await ev((v) => localStorage.setItem('lba3_save_v1', v), save); await open(page, '?nocine' + Q); await menu(page, 'continue');
await ev(async () => { P.settle(); await game.regions.buildAsync(['desert'], 'test'); });
// [name, x, z, facing, oasis level or null]
const ONLY = process.argv[4]?.split(',');
const SHOTS0 = [
  ['lane-end', -66.2, 0.6, Math.PI / 2, null],
  ['lane-end-back', -58.6, 0.9, -Math.PI / 2, null],
  ['oasis-dry', -63.5, 50.5, -Math.PI / 2 - 0.5, 0.15],
  ['oasis-wet', -63.5, 50.5, -Math.PI / 2 - 0.5, 1],
  ['mud-on', -68.0, 41.5, -Math.PI / 2 + 0.6, 0.15],
  ['mud-shore', -72.0, 55.5, Math.PI + 0.2, 0.15],
  ['well', 47.8, -117.0, -2.38, null],
];
const SHOTS = SHOTS0.filter(([n]) => !ONLY || ONLY.includes(n));
for (const [name, x, z, a, lv] of SHOTS) {
  await ev(([x, z, a, lv]) => { const G = game, D = G.rooms.desert, o = D.group.position, h = G.hero;
    if (G.room !== D) G.enterRoom('desert', { x: o.x + x, z: o.z + z, a }, true);
    if (lv != null && D.oasis) D.oasis.setLevel(lv);
    h.pos.set(o.x + x, G.physics.groundAt(o.x + x, o.z + z, 40), o.z + z); h.angle = a; h.vy = 0;
    G.camRig.setMode?.('follow'); if (G.camRig.lba) G.camRig.lba.init = false; if (G.camRig.ch) G.camRig.ch.init = false;
    for (let i = 0; i < 60; i++) G.step(0.1);
    if (lv != null && D.oasis) D.oasis.setLevel(lv);
    G.renderer.render(); }, [x, z, a, lv]);
  await ev(() => { for (const e of document.querySelectorAll('div')) if (/^Learned along the way/.test(e.textContent || '') && e.children.length === 0) e.style.visibility = 'hidden'; });   // (the load's toast)
  const f = path.join(OUT, `${PRE}-${name}.jpg`);
  await page.screenshot({ path: f, type: 'jpeg', quality: 85, timeout: 180000 });
  console.log('shot', f);
}
await browser.close();
