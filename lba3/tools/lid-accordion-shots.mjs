// LID-ACCORDION (ANSWERS-269): the well's lid at four points of its opening (shut, a third, two thirds, open), from the
// play camera in front of the well (Twinsen 3 m out at the front, the follow camera behind him) and from the side (a
// camera set by hand east of the well), and a sweep of the opening (k 0 … 1.06, the overshoot included) against the
// well's top as town.js builds it (well-local: posts 0.14 m square at x ±1.0, y 0 … 2.3; the beam r 0.07 along x at
// y 1.75; the roof's eaves from y 2.30): the lid's vertices' nearest approach to each, how far to the front (−z) any part
// reaches, and how high over the rim the front third rises. The rope and bucket (the crank's, in the shaft) are left out.
// Run with the game served (SERVE=1 serves this checkout):  SERVE=1 OUT=dir node tools/lid-accordion-shots.mjs
// Writes OUT/front-<k>.jpg, OUT/side-<k>.jpg and OUT/sweep.json. tools/lid-accordion-sheet.py makes the sheet.
import { launch } from '../tests/lib/boot.mjs';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
const HARNESS = fileURLToPath(new URL('../tests/lib/player.js', import.meta.url));
const OUT = process.env.OUT || 'lid-shots';
fs.mkdirSync(OUT, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
await page.goto((process.env.GAME_URL || 'http://localhost:8123/') + '?nocine', { waitUntil: 'load', timeout: 240000 });
await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing, null, { timeout: 480000 });
await ev(() => { game.testFreeze = true; });
await page.click('[data-act="new"]', { timeout: 180000 });
if (await page.isVisible('#confirmnew [data-act="newyes"]')) await page.click('#confirmnew [data-act="newyes"]', { timeout: 60000 });
await page.addScriptTag({ path: HARNESS });
await ev(() => {
  const G = game; G.testFreeze = true; P.yardFirst = false; P.settle();
  if (G.room) { const s = G.room.searches[0]; P.use(s.x, s.z); const e = G.room.exits.find((x) => !x.room); P.through(e.x, e.z); P.settle(); }
  Object.assign(G.flags, { wellSeen: true, pr_row: true, pr_kettle: true, key: true, pr_lidStuck: true }); G.hero.hasKey = true;
  G.story.chapters[0].setLid('stuck'); G.updateObjective();
  document.querySelectorAll('.toast, #toasts').forEach((e) => e.remove());
});
const KS = [0, 0.33, 0.66, 1];
const pose = (k) => ev((k) => { const C = game.story.chapters[0]; C.lid.t = null; C.lidOpenTo(k); C.lid.pivot.updateWorldMatrix(true, true); }, k);
// where the well's middle (0.4 m over the lid) falls on the screen, 0 … 1 (the sheet crops round it)
const at = () => ev(() => { const L = game.story.chapters[0].lid, c = game.camRig.cam, v = new L.pivot.position.constructor(L.x, L.y + 0.4, L.z); c.updateMatrixWorld(); v.project(c); return [+((v.x + 1) / 2).toFixed(3), +((1 - v.y) / 2).toFixed(3)]; });
const where = {};
for (const k of KS) {
  await ev(() => { const G = game, w = G.world.well, h = G.hero; G.camRig.override = null; h.pos.set(w.x - 0.5, G.physics.groundAt(w.x - 0.5, w.z - 3.0), w.z - 3.0); h.angle = Math.atan2(0.5, 3.0); h.onGround = true; G.camRig.snap(); for (let i = 0; i < 20; i++) G.step(1 / 30); });
  await pose(k);
  await ev(() => game.renderer.render());
  await page.screenshot({ path: path.join(OUT, `front-${k}.jpg`), type: 'jpeg', quality: 85, timeout: 240000 });
  where[`front-${k}`] = await at();
}
for (const k of KS) {
  await ev(() => { const G = game, w = G.world.well, L = G.story.chapters[0].lid, V = G.hero.pos.constructor; G.hero.pos.set(w.x - 3.5, G.physics.groundAt(w.x - 3.5, w.z - 3.0), w.z - 3.0); G.camRig.override = { pos: new V(w.x + 5.2, L.y + 1.3, w.z), look: new V(w.x, L.y + 0.45, w.z) }; G.camRig.snap(); for (let i = 0; i < 6; i++) G.step(1 / 30); });
  await pose(k);
  await ev(() => game.renderer.render());
  await page.screenshot({ path: path.join(OUT, `side-${k}.jpg`), type: 'jpeg', quality: 85, timeout: 240000 });
  where[`side-${k}`] = await at();
}
// the sweep: the lid's vertices against the well's top, well-local
const sweep = await ev(() => {
  const G = game, C = G.story.chapters[0], L = C.lid, w = G.world.well, H = L.y - 0.92, out = [];
  const V = new L.pivot.position.constructor();
  const box = (x, y, z, b) => { const dx = Math.max(b[0] - x, 0, x - b[1]), dy = Math.max(b[2] - y, 0, y - b[3]), dz = Math.max(b[4] - z, 0, z - b[5]); return Math.hypot(dx, dy, dz); };
  const posts = [[0.93, 1.07, 0, 2.3, -0.07, 0.07], [-1.07, -0.93, 0, 2.3, -0.07, 0.07]];
  for (let i = 0; i <= 106; i += 2) {
    const k = i / 100; C.lidOpenTo(k); L.pivot.updateWorldMatrix(true, true);
    let post = 9, beam = 9, roof = 9, zMin = 9, frontTop = -9, frontEdgeY = 9, zMid = 0, n = 0;
    L.pivot.traverse((o) => {
      if (!o.isMesh) return;
      const p = o.geometry.attributes.position, front = o.parent && o.parent !== L.pivot && o.parent.parent !== L.pivot;   // (the front half: one level deeper)
      for (let j = 0; j < p.count; j++) {
        V.fromBufferAttribute(p, j).applyMatrix4(o.matrixWorld);
        const x = V.x - w.x, y = V.y - H, z = V.z - w.z;
        for (const b of posts) post = Math.min(post, box(x, y, z, b));
        if (Math.abs(x) < 1.15) beam = Math.min(beam, Math.hypot(y - 1.75, z) - 0.07);
        roof = Math.min(roof, 2.30 - y);
        zMin = Math.min(zMin, z); if (z < -0.6) frontTop = Math.max(frontTop, y - 0.92);
        if (front) frontEdgeY = Math.min(frontEdgeY, y - 0.92);
        zMid += z; n++;
      }
    });
    out.push({ k, phi: +L.pivots[0].rotation.x.toFixed(3), fold: +(-L.pivots[1].rotation.x).toFixed(3), post: +post.toFixed(3), beam: +beam.toFixed(3), roof: +roof.toFixed(3), zMin: +zMin.toFixed(3), frontTop: +frontTop.toFixed(3), frontLow: +frontEdgeY.toFixed(3), zMid: +(zMid / n).toFixed(3) });
  }
  C.lidOpenTo(0);
  return out;
});
const worst = { post: Math.min(...sweep.map((s) => s.post)), beam: Math.min(...sweep.map((s) => s.beam)), roof: Math.min(...sweep.map((s) => s.roof)), zMin: Math.min(...sweep.map((s) => s.zMin)), frontTop: Math.max(...sweep.map((s) => s.frontTop)), frontLow: Math.min(...sweep.map((s) => s.frontLow)) };
fs.writeFileSync(path.join(OUT, 'sweep.json'), JSON.stringify({ worst, where, sweep }, null, 1));
console.log('worst over the opening (m; post/beam/roof: nearest approach, 0 = touching or inside):', JSON.stringify(worst));
console.log('rest (k 1):', JSON.stringify(sweep.find((s) => s.k === 1)));
await browser.close();
