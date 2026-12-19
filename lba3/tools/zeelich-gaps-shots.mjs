// ZEELICH-GAPS: pictures and a collider census at the five path gaps path-ends found on Zeelich's street under the
// ZEELICH-29 layout (RELEASE-179.md, "Open blocker: path-ends on Zeelich"). Automated runtime only (SwiftShader,
// headless Chromium), chapter 3, Medium, deviceScaleFactor 2. For each spot: the play camera from the street, looking
// at the strip, and a high oblique view over it; and every collider within 4 m, the ground heights across the strip.
//   SERVE=1 node tools/zeelich-gaps-shots.mjs <out-dir> [query]
// Writes <out-dir>/<spot>-play.png, <out-dir>/<spot>-above.png and <out-dir>/info.json.
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
const [dir, query = ''] = process.argv.slice(2);
if (!dir) { console.log('usage: node tools/zeelich-gaps-shots.mjs <out-dir> [query]'); process.exit(2); }
fs.mkdirSync(dir, { recursive: true });
// island-local (world x − 2400): the gap's place as path-ends reported it, and the street side it is on (−1 north)
const SPOTS = [
  ['g1-council-alley', -21.7, -9.0, -1],
  ['g2-watch-stair', 5.5, -7.1, -1],
  ['g3-octagon-alley', -15.2, -5.75, -1],
  ['g4-plaza-workshop', -17.6, 4.9, 1],
  ['g5-plaza-vault', -35.2, 5.0, 1],
];
const { browser, page } = await launch({ width: 960, height: 540, scale: 2 });
await open(page, '?nocine' + (query ? '&' + query : ''));
await menu(page, 'new');
await page.evaluate(() => {
  const G = game; P.settle();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  G.settings.quality = 'medium'; G.applySettings();
  for (const id of ['hud', 'minimap', 'objective', 'prompt', 'toast', 'touch']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
});
const out = { query, room: null, spots: {} };
for (const [name, x, z, side] of SPOTS) {
  // the play camera: him on the street 2 m in from the kerb, facing the strip
  const info = await page.evaluate(({ x, z, side }) => {
    const G = game, h = G.hero, Z = G.rooms.zeelich, ox = Z.group.position.x, Ph = G.physics, Y0 = 6.0;
    if (G.room !== Z) G.enterRoom('zeelich', { x: ox + x, z: side * 1.2, a: side < 0 ? Math.PI : 0 }, true, true);
    const X = ox + x, hz = side * 1.2;
    h.pos.set(X, Ph.groundAt(X, hz, 30), hz); h.angle = side < 0 ? Math.PI : 0; h.onGround = true; h.vy = 0;
    G.camRig.lba && (G.camRig.lba.init = false); G.step(1.2);
    for (let i = 0; i < 3; i++) G.frame(1 / 30, true);
    // the census: colliders within 4 m of the spot, the ground across the strip (x ± 3 m, every 0.5 m)
    const cols = [];
    for (const c of Ph.near(X, z)) {
      const d = c.type === 'box' ? Math.max(0, Math.abs(c.x - X) - c.hw - c.hd) : Math.hypot(c.x - X, c.z - z) - (c.r ?? 0);
      if (Math.hypot(c.x - X, c.z - z) > 6 + (c.hw || 0) + (c.hd || 0) + (c.r || 0)) continue;
      cols.push({ type: c.type, x: +(c.x - ox).toFixed(2), z: +c.z.toFixed(2), hw: c.hw && +c.hw.toFixed(2), hd: c.hd && +c.hd.toFixed(2), r: c.r && +c.r.toFixed(2), rot: c.rot && +c.rot.toFixed(2), top: +(c.top - Y0).toFixed(2), block: !!c.block, stair: !!c.stair, see: !!c.seeThrough, on: c.enabled !== false });
    }
    const ground = [];
    for (let dx = -3; dx <= 3.01; dx += 0.5) ground.push([+(x + dx).toFixed(1), +(Ph.groundAt(X + dx, z, Y0 + 1) - Y0).toFixed(3), +(Ph.terrain.heightAt(X + dx, z) - Y0).toFixed(3)]);
    const doors = (G.story?.doors?.() || []).filter((d) => Number.isFinite(d.x) && Math.hypot(d.x - X, d.z - z) < 8).map((d) => ({ id: d.id || d.room || d.house || '', x: +(d.x - ox).toFixed(1), z: +d.z.toFixed(1) }));
    return { room: G.room?.id, hero: [+(h.pos.x - ox).toFixed(2), +h.pos.z.toFixed(2), +(h.pos.y - Y0).toFixed(3)], cols, ground, doors };
  }, { x, z, side });
  await page.screenshot({ path: path.join(dir, name + '-play.png'), timeout: 900000 });
  // a high oblique view over the strip, from the street's far side
  await page.evaluate(({ x, z, side }) => {
    const G = game, Z = G.rooms.zeelich, ox = Z.group.position.x, C = G.camera;
    C.position.set(ox + x, 6.0 + 11, z - side * 9.5); C.lookAt(ox + x, 6.0, z - side * 0.5); C.updateMatrixWorld(true);
    G.renderer.render();
  }, { x, z, side });
  await page.screenshot({ path: path.join(dir, name + '-above.png'), timeout: 900000 });
  out.spots[name] = info;
  console.log(name, JSON.stringify(info));
}
out.z29 = await page.evaluate(() => { const z = game.rooms.zeelich.z29; return z ? { placed: z.placed, skipped: z.skipped, courts: z.courts } : null; });
fs.writeFileSync(path.join(dir, 'info.json'), JSON.stringify(out, null, 1));
await browser.close();
