// BREAKWATER-2012 pictures (docs/lba-maturity/DESERT-1812-D5.md "BREAKWATER-2012"): the breakwater from the quay, by the
// GAME's renderer (headed Chromium, ANGLE D3D11 = this machine's GPU), Quality High, 1920x1080, a fresh profile, chapter 4
// (base-07-dig). The quay view by a fixed camera (the same eye and target every run), the crest view by the play camera
// behind Twinsen on the crest. Places nothing.
//   SERVE=1 TAG=after node tools/breakwater2012_shots.mjs
//   SERVE=1 TAG=before QUERY=breakwater2012=old ONLY=quay node tools/breakwater2012_shots.mjs
//   STACK=before-quay,after-quay node tools/breakwater2012_shots.mjs   (one JPG, the first over the second: stack-quay.jpg)
// Writes captures/breakwater-2012/<TAG>-<view>.jpg (quality 85; OUT=<dir> elsewhere).
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { serveLocal } from '../tests/lib/serve.mjs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = process.env.OUT || path.join(HERE, '..', 'captures', 'breakwater-2012');
fs.mkdirSync(OUT, { recursive: true });
const TAG = process.env.TAG || 'after', Q = '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : '');
const URL0 = process.env.GAME_URL || 'http://localhost:8123/';
const W = 1920, H = 1080;
const SAVE = JSON.parse(fs.readFileSync(path.join(HERE, '..', 'tests', 'fixtures', 'campaign', 'base-07-dig.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
// { cam: [eye x, y, z, target x, y, z] } (desert-local, fixed) or [hero x, z, facing] (the play camera behind him)
const VIEWS = [
  ['quay', { cam: [-89.0, 8.0, -33.5, -105.0, 2.0, -17.0], hero: [-84.0, -45.0] }],   // from the arm's south end (the quay), south-west over the water to the breakwater
  ['crest', [-101.0, -17.0, -Math.PI / 2 - 0.1]],   // Twinsen on the crest, west along it to the corner and the green lighthouse
].filter(([n]) => !process.env.ONLY || process.env.ONLY.split(',').includes(n));

const browser = await chromium.launch({ headless: !!process.env.STACK, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', `--window-size=${W + 20},${H + 140}`, '--window-position=0,0', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
try {
  if (process.env.STACK) {
    // the pictures one over the other (each at its own size), one JPG
    const names = process.env.STACK.split(','), page = await browser.newPage();
    const urls = names.map((n) => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(OUT, n + '.jpg')).toString('base64'));
    const b64 = await page.evaluate(async (urls) => {
      const im = await Promise.all(urls.map((u) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = u; })));
      const c = document.createElement('canvas'); c.width = Math.max(...im.map((i) => i.width)); c.height = im.reduce((s, i) => s + i.height, 0);
      const x = c.getContext('2d'); let y = 0; for (const i of im) { x.drawImage(i, 0, y); y += i.height; }
      return c.toDataURL('image/jpeg', 0.85).split(',')[1];
    }, urls);
    const file = path.join(OUT, process.env.STACK_OUT || 'stack-' + names[0].split('-').pop() + '.jpg');
    fs.writeFileSync(file, Buffer.from(b64, 'base64')); console.log('STACK', file);
  } else {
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
      return { gpu: d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : '?', quality: G.settings.quality, auto: G.settings.qualityAuto, room: G.room?.id, d5: !!G.rooms.desert?.d5, clock: G.clock?.hour ?? G.time ?? null };
    });
    console.log('SHOTS', TAG, JSON.stringify(info));
    if (!/NVIDIA|RTX/i.test(info.gpu)) throw new Error('not on the GPU: ' + info.gpu);
    for (const v of VIEWS) {
      const r = await page.evaluate(async (v) => {
        const G = game, D = G.rooms.desert, o = D.group.position, h = G.hero, cam = G.camera;
        const [name, a] = v;
        if (G.room !== D) { G.enterRoom('desert', { x: o.x, z: o.z, a: 0 }, true); for (let i = 0; i < 80 && G.trans; i++) G.step(0.05); }
        if (a.cam) {
          const [ex, ey, ez, tx, ty, tz] = a.cam, [hx, hz] = a.hero;
          h.pos.set(o.x + hx, G.physics.groundAt(o.x + hx, o.z + hz, 40), o.z + hz); h.angle = Math.PI; h.vy = 0; h.onGround = true;
          for (let i = 0; i < 10; i++) G.step(0.1);
          const upd = G.camRig.update; G.camRig.update = () => {};
          cam.up.set(0, 1, 0); cam.position.set(o.x + ex, ey, o.z + ez); cam.lookAt(o.x + tx, ty, o.z + tz); cam.updateMatrixWorld();
          G.renderer.render(); G.renderer.render();
          await new Promise((r) => setTimeout(r, 400));
          window.__undo = () => { G.camRig.update = upd; };
          return { name, cam: a.cam, fov: cam.fov };
        }
        const [hx, hz, c] = a, px = o.x + hx, pz = o.z + hz;
        h.pos.set(px, G.physics.groundAt(px, pz, 40), pz); h.angle = c; h.vy = 0; h.onGround = true;
        G.camRig.setMode?.('follow'); if (G.camRig.lba) G.camRig.lba.init = false; if (G.camRig.ch) G.camRig.ch.init = false;
        for (let i = 0; i < 30; i++) { h.angle = c; G.step(0.1); }
        G.renderer.render(); G.renderer.render();
        await new Promise((r) => setTimeout(r, 400));
        const dir = cam.getWorldDirection(cam.position.clone());
        return { name, hero: a, eye: [cam.position.x - o.x, cam.position.y, cam.position.z - o.z].map((q) => +q.toFixed(2)), dir: [dir.x, dir.y, dir.z].map((q) => +q.toFixed(4)), fov: cam.fov, at: [+(h.pos.x - o.x).toFixed(2), +h.pos.y.toFixed(2), +(h.pos.z - o.z).toFixed(2)] };
      }, v);
      const file = path.join(OUT, `${TAG}-${v[0]}.jpg`);
      await page.screenshot({ path: file, type: 'jpeg', quality: 85, timeout: 180000 });
      await page.evaluate(() => { if (window.__undo) { window.__undo(); window.__undo = null; } });
      console.log('SHOT', file, JSON.stringify(r));
    }
  }
} finally {
  await browser.close();
}
