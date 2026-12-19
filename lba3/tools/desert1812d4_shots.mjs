// DESERT-1812 D4 pictures (docs/lba-maturity/DESERT-1812-D4.md): the cemetery crater and the School, rendered by the
// GAME's renderer (headed Chromium, ANGLE D3D11 = this machine's GPU), Quality High, 1920x1080, a fresh profile, chapter 4
// (base-07-dig). Five play-camera views (the hero placed, the Follow camera settled behind him) and one top-down over the
// crater and the dormitory's new site. A capture tool: it places nothing in the world.
//   SERVE=1 TAG=after node tools/desert1812d4_shots.mjs              (the D4 island)
//   SERVE=1 TAG=before QUERY=desert1812=old node tools/desert1812d4_shots.mjs
// Writes captures/desert-1812/d4/<TAG>-<view>.jpg; CAMS=<file>: each view's camera (eye, target, fov) as JSON, for
// rendering the original from the same place (the study's own tools, outside the repo).
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { serveLocal } from '../tests/lib/serve.mjs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '..', 'captures', 'desert-1812', 'd4');
fs.mkdirSync(OUT, { recursive: true });
const TAG = process.env.TAG || 'after', Q = '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : '');
const URL0 = process.env.GAME_URL || 'http://localhost:8123/';
const W = 1920, H = 1080;
const SAVE = JSON.parse(fs.readFileSync(path.join(HERE, '..', 'tests', 'fixtures', 'campaign', 'base-07-dig.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
// [name, hero x, z (desert-local), facing (0 = +z, π/2 = +x)] or a top-down { top: [cx, cz, span] }
const VIEWS = [
  ['mask', 4.1, -6.5, 0],                    // up the valley's end to the mask, the tubs before it
  ['crater', 1.2, -32.0, 0],                 // from the north stair's foot across the crater: the gate, the cemetery, the trees
  ['bunkhouse', 79.5, -13.9, Math.PI / 2],   // the research post's new site, the tower's door
  ['dormitory', -25.0, 21.2, Math.PI / 2],   // from the yacht's lane to the dormitory's door
  ['harbour', -58.5, -72.7, -Math.PI / 2],   // the harbour where the dormitory wall stood
  ['top', { top: [-4, -6, 72] }],
].filter(([n]) => !process.env.ONLY || process.env.ONLY.split(',').includes(n));   // (ONLY=harbour,top: those views only)
const browser = await chromium.launch({ headless: false, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', `--window-size=${W + 20},${H + 140}`, '--window-position=0,0', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
const cams = {};
try {
  const context = await browser.newContext({ viewport: { width: W, height: H } });
  await context.addInitScript(() => {
    window.__setup248 = 'skip';
    if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qualityAuto: false, qualityChosenByHand: true, qPicked: true, qv: 5, autoTalk: 'off' }));
  });
  if (process.env.SERVE) await serveLocal(context);
  const page = await context.newPage();
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 300)); });
  const ready = () => page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing, null, { timeout: 300000 });
  await page.goto(URL0 + Q, { waitUntil: 'load', timeout: 300000 }); await ready();
  await page.evaluate((v) => localStorage.setItem('lba3_save_v1', v), SAVE);
  await page.goto(URL0 + Q, { waitUntil: 'load', timeout: 300000 }); await ready();
  await page.click('[data-act="continue"]', { timeout: 60000 });
  await page.evaluate(() => { game.testFreeze = true; game.step(0.2); game.regions?.ensure?.('desert', 'shots'); });
  await page.waitForTimeout(9000);   // (the load's toasts gone before the first view)
  const info = await page.evaluate(() => {
    const G = game, gl = G.renderer.renderer.getContext(), d = gl.getExtension('WEBGL_debug_renderer_info');
    return { gpu: d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : '?', quality: G.settings.quality, auto: G.settings.qualityAuto, room: G.room?.id, d4: !!G.rooms.desert?.d4 };
  });
  console.log('SHOTS', TAG, JSON.stringify(info));
  if (!/NVIDIA|RTX/i.test(info.gpu)) throw new Error('not on the GPU: ' + info.gpu);
  for (const v of VIEWS) {
    const r = await page.evaluate(async (v) => {
      const G = game, D = G.rooms.desert, o = D.group.position, h = G.hero, cam = G.camera;
      const [name, a, b, c] = v;
      if (G.room !== D) { G.enterRoom('desert', { x: o.x, z: o.z, a: 0 }, true); for (let i = 0; i < 80 && G.trans; i++) G.step(0.05); }
      if (a.top) {
        // straight down from high up with a narrow lens (near enough an orthographic map), the fog pushed away for this frame only
        const [cx, cz, span] = a.top, fov = 10, hgt = span / 2 / Math.tan((fov / 2) * Math.PI / 180);
        const hx = o.x + cx, hz = o.z + cz; h.pos.set(hx, G.physics.groundAt(hx, hz, 40), hz); G.step(1.0);
        const upd = G.camRig.update; G.camRig.update = () => {};
        const fog = G.scene.fog, fo = fog && { near: fog.near, far: fog.far, density: fog.density }, far = cam.far, fv = cam.fov;
        if (fog) { if (fog.density != null) fog.density = 0; else { fog.near = 1e5; fog.far = 2e5; } }   // (the fog pushed away: no fog at all recompiles the materials without it)
        cam.fov = fov; cam.far = hgt + 200; cam.aspect = 16 / 9; cam.updateProjectionMatrix();
        cam.up.set(0, 0, -1); cam.position.set(hx, hgt, hz); cam.lookAt(hx, 0, hz); cam.updateMatrixWorld();
        G.renderer.render(); G.renderer.render();
        await new Promise((r) => setTimeout(r, 300));
        window.__undo = () => { if (fog) Object.assign(fog, Object.fromEntries(Object.entries(fo).filter(([, v]) => v != null))); cam.far = far; cam.fov = fv; cam.up.set(0, 1, 0); cam.updateProjectionMatrix(); G.camRig.update = upd; };
        return { name, top: [cx, cz, span], fov, hgt: +hgt.toFixed(1) };
      }
      const hx = o.x + a, hz = o.z + b;
      h.pos.set(hx, G.physics.groundAt(hx, hz, 40), hz); h.angle = c; h.vy = 0; h.onGround = true;
      G.camRig.setMode?.('follow'); if (G.camRig.lba) G.camRig.lba.init = false; if (G.camRig.ch) G.camRig.ch.init = false;
      for (let i = 0; i < 30; i++) { h.angle = c; G.step(0.1); }
      G.renderer.render(); G.renderer.render();
      await new Promise((r) => setTimeout(r, 300));
      const dir = cam.getWorldDirection(cam.position.clone());
      return { name, hero: [a, b, c], eye: [cam.position.x - o.x, cam.position.y - o.y, cam.position.z - o.z].map((q) => +q.toFixed(2)), dir: [dir.x, dir.y, dir.z].map((q) => +q.toFixed(4)), fov: cam.fov, at: [+(h.pos.x - o.x).toFixed(2), +h.pos.y.toFixed(2), +(h.pos.z - o.z).toFixed(2)] };
    }, v);
    const file = path.join(OUT, `${TAG}-${v[0]}.jpg`);
    await page.screenshot({ path: file, type: 'jpeg', quality: 88, timeout: 180000 });
    await page.evaluate(() => { if (window.__undo) { window.__undo(); window.__undo = null; } });
    cams[v[0]] = r; console.log('SHOT', file, JSON.stringify(r));
  }
} finally {
  await browser.close();
}
if (process.env.CAMS) fs.writeFileSync(process.env.CAMS, JSON.stringify(cams, null, 1));
