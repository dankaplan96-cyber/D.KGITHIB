// GEMS-1812: the crystals and pickups, before | after, on the real GPU (a capture tool, no verdict on the look).
//   SERVE=1 node tests/lib/gems-shots.mjs <outdir> [only,names]
// Runs the game twice in a headed Chromium (ANGLE D3D11, so the machine's GPU), a fresh context each, Quality High,
// 1920x1080: once with ?gems1812=old (before), once without (after); every place at the same game time both ways. Writes
// <outdir>/<name>.jpg: before on top, after below, each full size. Places: a Citadel singing crystal (play camera, close),
// the well cave's clusters (play camera, close), the crystal galleries (chapter 3), the four pickups on the ground (play
// camera) and each close, the pickup moment (four frames in one strip), the inventory icons.
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { serveLocal } from './serve.mjs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const ONLY = process.argv[3]?.split(',');
const URL0 = process.env.GAME_URL || 'http://localhost:8123/';
const W = 1920, H = 1080;
const want = (n) => !ONLY || ONLY.includes(n);

async function side(query) {
  const browser = await chromium.launch({ headless: false, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', `--window-size=${W + 20},${H + 140}`, '--window-position=0,0', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
  const context = await browser.newContext({ viewport: { width: W, height: H } });
  await context.addInitScript(() => {
    window.__setup248 = 'skip';
    if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qualityAuto: false, qualityChosenByHand: true, qPicked: true, qv: 5, autoTalk: 'off' }));
  });
  if (process.env.SERVE) await serveLocal(context);
  const page = await context.newPage();
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 300)); });
  await page.goto(URL0 + '?nocine' + query, { waitUntil: 'load', timeout: 300000 });
  await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing, null, { timeout: 300000 });
  await page.evaluate(() => { game.testFreeze = true; });
  await page.click('[data-act="new"]', { timeout: 60000 });
  await page.evaluate(() => { game.testFreeze = true; game.step(0.2); });
  const info = await page.evaluate(() => {
    const gl = game.renderer.renderer.getContext(), d = gl.getExtension('WEBGL_debug_renderer_info');
    return { gpu: d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : '?', quality: game.settings.quality, auto: game.settings.qualityAuto };
  });
  console.log(query || '(default)', JSON.stringify(info));
  const ev = (f, a) => page.evaluate(f, a);
  const shots = {};
  const snap = async (name) => { shots[name] = await page.screenshot({ type: 'png' }); };
  // a place: s = { pick, dz, a } (outdoors by a singing crystal) | { room, lx, lz, a } | { x, z, a } (outdoors); then the
  // play camera, or cam = { p, l, fov } relative to `base` (fixed for this frame)
  const place = (s) => ev((s) => {
    const G = game, h = G.hero, V = (x, y, z) => ({ x, y, z });
    delete G.camRig.update; window.__pc = null;
    if (window.__near != null) { G.camera.near = window.__near; G.camera.updateProjectionMatrix(); }
    for (const p of [...G.pickups.list]) if (p.gemsShot) { G.scene.remove(p.mesh); G.pickups.list.splice(G.pickups.list.indexOf(p), 1); }
    let base = null;
    if (s.pick) { const c = G.crystalSpots().find((c) => c.id === s.pick); G.exitRoom({ x: c.x, z: c.z + (s.dz || 0), a: s.a ?? 0 }, true, true); base = V(c.x, c.y - 0.75, c.z); }
    else if (s.room) {
      G.enterRoom(s.room, null, true, true);
      const R = G.rooms[s.room], C = R.center || { x: R.spawn.x, z: R.spawn.z };
      if (s.lx != null) G.enterRoom(s.room, { x: C.x + s.lx, z: C.z + s.lz, a: s.a ?? 0 }, true, true);
      if (s.at) { const v = R.group.localToWorld(new THREE_V(s.at)); base = V(v.x, v.y, v.z); } else base = V(C.x, 0, C.z);
    } else { G.exitRoom({ x: s.x, z: s.z, a: s.a ?? 0 }, true, true); base = V(s.x, G.physics.groundAt(s.x, s.z), s.z); }
    if (s.a != null) h.angle = s.a;
    G.camRig.lba && (G.camRig.lba.init = false);
    G.time = 100;   // (the same clock both ways: the crystals' breath, the facets)
    G.step(1.5);
    for (const p of G.pickups.list) p.mesh.rotation.y = 0.5;   // (the same turn both ways)
    window.__base = base;
    return base;
  }, s);
  const fixCam = (c, b) => ev(([c, b]) => {
    const G = game, cam = G.camera; b = b || window.__base;
    G.camRig.update = () => {};
    window.__near ??= cam.near; cam.near = 0.05;   // (a close-up: the play camera's near plane would cut the object)
    cam.position.set(b.x + c.p[0], b.y + c.p[1], b.z + c.p[2]); cam.fov = c.fov; cam.updateProjectionMatrix();
    cam.lookAt(b.x + c.l[0], b.y + c.l[1], b.z + c.l[2]); cam.updateMatrixWorld();
  }, [c, b]);
  const render = (sec = 0) => ev((sec) => { const G = game; if (sec) G.step(sec); G.renderer.render(); }, sec);
  await ev(() => { window.THREE_V = class { constructor(a) { return new (game.camera.position.constructor)(a[0], a[1], a[2]); } }; });

  // 1. a singing crystal on Citadel (sc-east), the play camera and close
  if (want('citadel-crystal') || want('citadel-crystal-close')) {
    await place({ pick: 'sc-east', dz: 2.2, a: Math.PI }); await render(); await snap('citadel-crystal');
    await fixCam({ p: [1.5, 1.45, 2.1], l: [0, 0.85, 0], fov: 32 }); await render(); await snap('citadel-crystal-close');
  }
  // 2. the well cave's clusters (chapter 1), the play camera and close (the back wall's cluster at local -15, 1.9, -6.85)
  if (want('well-clusters') || want('well-close')) {
    await place({ room: 'well', lx: -7.2, lz: -2.6, a: -2.2 }); await render(); await snap('well-clusters');
    // (close: the play camera's own view, narrowed onto the back wall's cluster at local (-11, 2.2, -6.85): nothing between)
    await ev(() => { const G = game, cam = G.camera, t = G.rooms.well.group.localToWorld(new (cam.position.constructor)(-11.0, 2.9, -6.4)); G.camRig.update = () => {}; cam.fov = 3.2; cam.updateProjectionMatrix(); cam.lookAt(t); cam.updateMatrixWorld(); });
    await render(); await snap('well-close');
  }
  // 3. the crystal galleries (chapter 3: the caves under the island), the play camera
  if (want('gallery')) { await place({ room: 'c3gallery' }); await render(); await snap('gallery'); }
  // 4. the pickups on the ground: coin, heart, flask, clover in a row beside Twinsen on a Citadel street, then each close
  const KINDS = ['coin', 'heart', 'flask', 'clover'];
  if (want('pickups') || KINDS.some((k) => want('pickup-' + k))) {
    const spot = { x: -28, z: 42.6, a: Math.PI };   // (the boards by the east singing crystal: a plain floor)
    await place(spot);
    const at = await ev((kinds) => {
      const G = game, h = G.hero, out = {}, c = G.camera.position;
      let fx = c.x - h.pos.x, fz = c.z - h.pos.z; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
      // (a row across the view, 1.3 m from him toward the play camera: nothing between it and the eye)
      kinds.forEach((k, i) => {
        const o = [-0.7, -1.4, -2.1, -2.8][i], x = h.pos.x - fx * 1.2 + fz * o, z = h.pos.z - fz * 1.2 - fx * o, y = G.physics.groundAt(x, z, h.pos.y + 1) + 0.45;
        const p = G.pickups.spawn(k, x, y, z); p.gemsShot = true; p.delay = 1e9; p.t = 0.6 + i * 0.37; out[k] = { x, y, z };
      });
      G.step(0.8);
      // (each turned a little off facing the camera, the same both ways: a heart edge-on reads as nothing)
      for (const p of G.pickups.list) if (p.gemsShot) p.mesh.rotation.y = Math.atan2(c.x - p.pos.x, c.z - p.pos.z) + 0.35;
      return out;
    }, KINDS);
    await render(); await snap('pickups');
    // each close: the camera between the play camera and it, 0.8 m off, the object turned three-quarters to it
    for (const k of KINDS) {
      await ev((k) => {
        const G = game, p = G.pickups.list.find((q) => q.gemsShot && q.type === k), c = (window.__pc ??= G.camera.position.clone());
        const dx = c.x - p.pos.x, dz = c.z - p.pos.z, d = Math.hypot(dx, dz) || 1;
        window.__cl = { x: p.pos.x, y: p.pos.y, z: p.pos.z, dx: dx / d, dz: dz / d };
        p.mesh.rotation.set(0, Math.atan2(dx, dz) + 0.45, 0); p.mesh.scale.setScalar(1);
      }, k);
      await ev(() => {
        const G = game, cam = G.camera, b = window.__cl;
        G.camRig.update = () => {}; window.__near ??= cam.near; cam.near = 0.05; cam.fov = 30; cam.updateProjectionMatrix();
        cam.position.set(b.x + b.dx * 1.05, b.y + 0.3, b.z + b.dz * 1.05); cam.lookAt(b.x, b.y + 0.01, b.z); cam.updateMatrixWorld();
      });
      await ev(() => game.renderer.render());
      await snap('pickup-' + k);
      await ev(() => { delete game.camRig.update; });
    }
  }
  // 5. the moment a heart is taken: before, the pop, on its way in, arriving (four frames)
  if (want('moment')) {
    await place({ x: -28, z: 42.6, a: Math.PI });
    const b = await ev(() => {
      const G = game, h = G.hero; h.hp = 3;
      const x = h.pos.x, z = h.pos.z - 0.75, y = G.physics.groundAt(x, z, h.pos.y + 1) + 0.45;
      const p = G.pickups.spawn('heart', x, y, z); p.gemsShot = true; p.delay = 1e9; p.t = 0.4;
      window.__mom = p; G.step(0.3);
      return { x: h.pos.x, y: h.pos.y, z: h.pos.z };
    });
    await fixCam({ p: [2.2, 1.6, -2.4], l: [0, 0.75, -0.4], fov: 38 }, b);
    const T = [0, 0.09, 0.24, 0.47];
    await render(); shots['moment-0'] = await page.screenshot({ type: 'png' });
    await ev(() => { window.__mom.delay = 0; });
    let tNow = 0;
    for (let i = 1; i < T.length; i++) { await render(T[i] - tNow); tNow = T[i]; shots['moment-' + i] = await page.screenshot({ type: 'png' }); }
  }
  // 6. the inventory icons (itemlook.js thumbnails at 256 px): the Kash, the clover, the singing crystal, the flask
  if (want('icons')) {
    const urls = await ev(async () => { const M = await import('/src/game/itemlook.js'); return ['coin', 'clover', 'crystal', 'flask'].map((k) => M.stage.thumb(k, 256)); });
    const p2 = await context.newPage(); await p2.setViewportSize({ width: 1024, height: 256 });
    await p2.setContent('<body style="margin:0;background:#2a2620">' + urls.map((u) => `<img src="${u}" width=256 height=256>`).join('') + '</body>');
    shots.icons = await p2.screenshot({ type: 'png' }); await p2.close();
  }
  await browser.close();
  return { shots, info };
}

const OLD = await side('&gems1812=old');
const NEW = await side('');
// compose: before on top, after below (the moment: its four frames side by side, cropped round him)
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
const url = (b) => 'data:image/png;base64,' + b.toString('base64');
const label = (t) => `<div style="position:absolute;left:12px;top:8px;font:bold 26px sans-serif;color:#fff;text-shadow:0 0 4px #000,0 0 2px #000">${t}</div>`;
async function compose(name, html, w, h) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<body style="margin:0;background:#111">${html}</body>`);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete));
  await page.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 88 });
  console.log('wrote', name);
}
for (const name of Object.keys(NEW.shots)) {
  if (name.startsWith('moment-') || !OLD.shots[name]) continue;
  const w = name === 'icons' ? 1024 : W, h = name === 'icons' ? 256 : H;
  await compose(name, `<div style="position:relative;width:${w}px;height:${h}px"><img src="${url(OLD.shots[name])}">${label('before (?gems1812=old)')}</div><div style="position:relative;width:${w}px;height:${h}px"><img src="${url(NEW.shots[name])}">${label('after (GEMS-1812)')}</div>`, w, h * 2);
}
if (NEW.shots['moment-0']) {
  // each frame cropped to the middle 960 x 1080 (him and the heart), four in a row; before above, after below
  const row = (S, t) => `<div style="position:relative;display:flex">${[0, 1, 2, 3].map((i) => `<div style="width:640px;height:720px;overflow:hidden;position:relative"><img src="${url(S['moment-' + i])}" width=1280 height=720 style="position:absolute;left:-320px;top:0"></div>`).join('')}${label(t)}</div>`;
  await compose('moment', row(OLD.shots, 'before: taken, gone') + row(NEW.shots, 'after: pop, shrink into him, sparkle'), 2560, 1440);
}
await browser.close();
fs.writeFileSync(path.join(OUT, 'gpu.json'), JSON.stringify({ old: OLD.info, new: NEW.info }, null, 1));
