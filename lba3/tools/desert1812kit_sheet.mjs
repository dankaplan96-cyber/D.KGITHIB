// DESERT-1812 kit sheet (docs/lba-maturity/DESERT-1812-KIT.md): every piece of assets/poly/desert1812kit.json standing on
// Desert Island's sand beside Twinsen, rendered by the GAME's renderer (headed Chromium, ANGLE D3D11 = this machine's GPU),
// Quality High, 1920x1080, a fresh profile, chapter 4 (base-07-dig). A capture tool: nothing is placed in the world by the
// game; the pieces are added to the desert's group by this script only, for the pictures, on open sand away from
// everything. Writes captures/desert-1812/kit-sheet.jpg (4 x 4 tiles, each labelled with its pieces and their triangles)
// and, with TILES=1, each tile full size next to it.
//   SERVE=1 node tools/desert1812kit_sheet.mjs [out.jpg]
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { serveLocal } from '../tests/lib/serve.mjs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = process.argv[2] || path.join(HERE, '..', 'captures', 'desert-1812', 'kit-sheet.jpg');
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const URL0 = process.env.GAME_URL || 'http://localhost:8123/';
const W = 1920, H = 1080;
const SAVE = JSON.parse(fs.readFileSync(path.join(HERE, '..', 'tests', 'fixtures', 'campaign', 'base-07-dig.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;

const browser = await chromium.launch({ headless: false, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', `--window-size=${W + 20},${H + 140}`, '--window-position=0,0', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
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
  await page.goto(URL0 + '?nocine', { waitUntil: 'load', timeout: 300000 }); await ready();
  await page.evaluate((v) => localStorage.setItem('lba3_save_v1', v), SAVE);
  await page.goto(URL0 + '?nocine', { waitUntil: 'load', timeout: 300000 }); await ready();
  await page.click('[data-act="continue"]', { timeout: 60000 });
  await page.evaluate(() => { game.testFreeze = true; game.step(0.2); game.regions?.ensure?.('desert', 'sheet'); });
  const info = await page.evaluate(() => {
    const G = game, gl = G.renderer.renderer.getContext(), d = gl.getExtension('WEBGL_debug_renderer_info');
    return { gpu: d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : '?', quality: G.settings.quality, auto: G.settings.qualityAuto, room: G.room?.id, chapter: G.story?.chapter ?? G.chapter };
  });
  console.log('SHEET', JSON.stringify(info));
  if (!/NVIDIA|RTX/i.test(info.gpu)) throw new Error('not on the GPU: ' + info.gpu);

  // the kit, the site, the tiles
  const res = await page.evaluate(async () => {
    const { makeKit, kitMaterial } = await import('/src/game/kitpack.js');
    window.__glass = kitMaterial('glass');
    const kit = makeKit('assets/poly/desert1812kit.json', 'desert1812kit');
    const D = await kit.load();
    window.__kit = kit;
    // (18.12 the owner: not kit pieces. The harbour's saucer is the game's own shuttle, as everywhere else, scaled to
    //  the original saucer's 7.6 m across; the harbour's crates are ORDER-138's desert oldCrate at 1.66 m, as
    //  desertold.js's crate() scales it)
    const { esmerShuttle, SHIP102 } = await import('/src/game/shuttle.js');
    const P613 = await import('/src/game/props613.js');
    await P613.load613(P613.K138.desert);
    for (let k = 0; k < 200 && SHIP102.on && !(SHIP102.M.landed && SHIP102.M.flying); k++) await new Promise((r) => setTimeout(r, 50));
    const THREE = await import('three');
    const probe = esmerShuttle({ landed: true }), bb = new THREE.Box3().setFromObject(probe), sz = bb.getSize(new THREE.Vector3());
    const shScale = 7.6 / Math.max(sz.x, sz.z);
    window.__shuttleInfo = { ship102: !!SHIP102.M.landed, size1: [sz.x, sz.y, sz.z].map((v) => +v.toFixed(2)), scale: +shScale.toFixed(2) };
    window.__extra = {
      '@shuttle': () => { const g = esmerShuttle({ landed: true, scale: shScale }); g.userData.colliders = []; return g; },
      '@oldCrate': () => { const m = new THREE.Mesh(P613.geo613(P613.K138.desert, 'oldCrate', { count: false }), P613.mat613()); m.scale.setScalar(1.66 / 0.8); m.userData.colliders = []; return m; },
    };
    const G = game, R = G.rooms.desert, o = R.group.position;
    // the site: open level sand, nothing standing within 22 m (a scan of candidates in the desert's local frame)
    const cands = [];
    // (the island's bare east half: nothing of ours there, the sea behind)
    for (let x = 76; x <= 118; x += 3) for (let z = -45; z <= 30; z += 3) cands.push([x, z]);
    let best = null;
    for (const [x, z] of cands) {
      const wx = o.x + x, wz = o.z + z, h0 = G.physics.groundAt(wx, wz, 40);
      let lo = h0, hi = h0;
      for (let a = 0; a < 16; a++) for (const r of [4, 8, 12]) { const h = G.physics.groundAt(wx + r * Math.cos(a * 0.3927), wz + r * Math.sin(a * 0.3927), 40); lo = Math.min(lo, h); hi = Math.max(hi, h); }
      const near = G.physics.colliders.filter((c) => c.enabled && Math.hypot(c.x - wx, c.z - wz) < 18).length;
      const water = h0 < 0.9 || lo < 0.6;
      const score = (hi - lo) + near * 0.5 + (water ? 99 : 0);
      if (!best || score < best.score) best = { x, z, score, spread: hi - lo, near, h0 };
    }
    window.__site = best;
    return { pieces: Object.fromEntries(Object.entries(D.pieces).map(([k, e]) => [k, e.tris])), site: best, shuttle: window.__shuttleInfo };
  });
  console.log('SITE', JSON.stringify(res.site), 'SHUTTLE', JSON.stringify(res.shuttle));
  const T = res.pieces;
  // tiles: pieces [name, x, z, ry, (y)] relative to the site; hero [x, z, a]; camera { p: [x, y, z], l: [x, y, z], fov }
  const Q = Math.PI / 2;
  const tiles = [
    { title: 'Breakwater (L, modular) + green lighthouse', pieces: [['bwRun', 9.0, 0, 0, 0], ['bwRun', 3.0, 0, 0, 0], ['bwCorner', -5, 0, -Q, 0], ['bwEnd', -5, -5, Q, 0], ['lighthouseGreen', -5, -12.9, 0, 2.88]], hero: [3.0, 1.2, 0.6], heroY: 2.72, cam: { p: [16, 13, 15], l: [-1, 1.5, -4], fov: 40 }, label: ['bwRun', 'bwCorner', 'bwEnd', 'lighthouseGreen'] },
    { title: 'Red lighthouse on the quay corner, quay cones', pieces: [['lighthouseRed', 0, 0, 0], ['quayCone', 2.6, 1.8, 0], ['quayCone', 4.4, 1.4, 0], ['quayCone', 6.2, 1.0, 0]], hero: [-1.8, 2.0, 0.5], cam: { p: [5, 4.2, 11], l: [1.6, 2.2, 0], fov: 40 }, label: ['lighthouseRed', 'quayCone'] },
    { title: 'Harbour boat', pieces: [['harbourBoat', 0, 0, 0, 0.9]], hero: [5.2, 1.6, -0.9], cam: { p: [13, 7.5, 11], l: [0.5, 2.4, 0], fov: 40 }, label: ['harbourBoat'] },
    { title: 'Cargo crane, crates, pallet', pieces: [['cargoCrane', 0, 0, 0], ['@oldCrate', -2.4, 3.0, 0.3], ['@oldCrate', -0.6, 3.6, -0.2], ['harbourPallet', 1.6, 3.4, 0.4]], hero: [3.4, 3.4, 0.4], cam: { p: [7.5, 6.5, 15], l: [1.6, 3.6, 0], fov: 42 }, label: ['cargoCrane', 'harbourPallet', 'crates: the desert oldCrate (reused)'] },
    { title: 'The harbour saucer\'s spot: the game shuttle', pieces: [['@shuttle', 0, 0, 0]], hero: [3.6, 4.4, 0.5], cam: { p: [9, 6, 14], l: [0, 2.2, 0], fov: 40 }, label: ['game shuttle (esmerShuttle), not a kit piece'] },
    { title: 'Granite house S36, its keyhole door, a door lantern', pieces: [['graniteHouse', 0, 0, 0], ['doorLantern', 2.9 - 1.15, 2.45, 0, 2.05]], hero: [2.9, 3.4, 0.3], cam: { p: [5.5, 4.6, 14], l: [0.4, 2.0, 0], fov: 40 }, label: ['graniteHouse', 'doorLantern'] },
    { title: 'Granite house: the west end and its lattice gate', pieces: [['graniteHouse', 0, 0, 0]], hero: [-5.4, 0.8, -1.2], cam: { p: [-12, 4.2, 6], l: [-2, 1.7, 0], fov: 40 }, label: ['graniteHouse'] },
    { title: 'Double street lamp, tall lantern post', pieces: [['streetLampDouble', -1.2, 0, 0], ['lanternPost', 1.6, 0.2, 0]], hero: [0.3, 1.4, 0.2], cam: { p: [1.4, 2.8, 8.5], l: [0.2, 2.0, 0], fov: 40 }, label: ['streetLampDouble', 'lanternPost'] },
    { title: 'Door lantern on its bracket (glass lit, as at night)', lit: true, pieces: [['graniteHouse', 0, 0, 0], ['doorLantern', 2.9 - 1.15, 2.45, 0, 2.05]], hero: [0.5, 3.3, 0.5], cam: { p: [4.4, 2.3, 7.6], l: [1.5, 1.55, 2.4], fov: 32 }, label: ['doorLantern'] },
    { title: 'Teal lattice panels and pillar, drying rack', pieces: [['latticePanel', -2.12, 0, 0, 0], ['latticePanel', 0, 0, 0, 0], ['latticePillar', 1.23, 0, 0, 0], ['dryingRack', 3.2, 1.2, -0.3]], hero: [-0.6, 1.6, 0.3], cam: { p: [1.2, 3.0, 8.5], l: [0.4, 1.0, 0], fov: 40 }, label: ['latticePanel', 'latticePillar', 'dryingRack'] },
    { title: 'Crater: mossy gate, horned statues', pieces: [['cryptGate', 0, 0, 0], ['hornedStatue', -3.8, 1.6, 0.25], ['hornedStatue', 3.8, 1.6, -0.25]], hero: [1.4, 2.4, 0.3], cam: { p: [2.5, 4.0, 12.5], l: [0.3, 2.0, 0], fov: 40 }, label: ['cryptGate', 'hornedStatue'] },
    { title: 'Crater: dead red tree, the School\'s stone tub', pieces: [['deadRedTree', -2.6, -0.5, 0.5], ['stoneTub', 1.4, 0.4, 0]], hero: [1.4, 2.4, Math.PI], cam: { p: [1.5, 3.8, 9.5], l: [-0.4, 1.7, 0], fov: 40 }, label: ['deadRedTree', 'stoneTub'] },
    { title: 'Barbed wire on X posts, warning sign', pieces: [['wireRun', 0, 0, 0, 0], ['wireRun', 2.95, 0, 0, 0], ['warnSign', -2.6, 0.6, 0.3]], hero: [1.5, 2.2, 0.3], cam: { p: [2.0, 2.8, 8.5], l: [0.8, 1.1, 0], fov: 40 }, label: ['wireRun', 'warnSign'] },
    { title: 'Temple Park: white balustrade on its terrace', pieces: [['balPost', -5.1, 0, 0, 0], ['balRun', -3.24, 0, 0, 0], ['balRun', 0, 0, 0, 0], ['balCorner', 1.92, 0, 0, 0], ['balRun', 1.92, -1.92, Q, 0]], hero: [-1.2, 1.4, 0.3], cam: { p: [3.0, 3.6, 8.5], l: [-0.6, 1.2, -0.8], fov: 42 }, label: ['balRun', 'balCorner', 'balPost'] },
    { title: 'TEMPLE PARK billboard', pieces: [['billboard', 0, 0, 0]], hero: [2.4, 1.4, 0.3], cam: { p: [2.2, 3.0, 9.0], l: [0.4, 2.1, 0], fov: 40 }, label: ['billboard'] },
    { title: 'Oasis torch posts and log', pieces: [['torchGate', 0, 0, 0]], hero: [2.0, 1.2, 0.3], cam: { p: [2.0, 2.8, 8.0], l: [0.4, 1.8, 0], fov: 40 }, label: ['torchGate'] },
  ];
  const parts = [];
  for (let i = 0; i < tiles.length; i++) {
    const t = tiles[i];
    const url = await page.evaluate(async (t) => {
      const G = game, R = G.rooms.desert, o = R.group.position, s = window.__site, kit = window.__kit;
      if (window.__shown) for (const m of window.__shown) R.group.remove(m);
      for (const c of window.__cols || []) c.enabled = false;
      window.__shown = []; window.__cols = [];
      const gy = (x, z) => G.physics.groundAt(o.x + s.x + x, o.z + s.z + z, 40) - o.y;
      const base = gy(0, 0);
      for (const [name, x, z, ry, y] of t.pieces) {
        const g = window.__extra[name] ? window.__extra[name]() : kit.piece(name);
        g.position.set(s.x + x, (y != null ? base + y : gy(x, z)), s.z + z);
        g.rotation.y = ry || 0;
        R.group.add(g); window.__shown.push(g);
        // (the piece's own box colliders, for these pictures only: he stands on the breakwater as he will)
        const cs = Math.cos(ry || 0), sn = Math.sin(ry || 0);
        for (const k of g.userData.colliders) {
          const wx = o.x + g.position.x + k.x * cs + k.z * sn, wz = o.z + g.position.z - k.x * sn + k.z * cs, y0 = o.y + g.position.y + k.y;
          window.__cols.push(G.physics.add({ type: 'box', x: wx, z: wz, hw: k.w / 2, hd: k.d / 2, rot: (ry || 0) + (k.ry || 0), top: y0 + k.h, bottom: y0, ...(k.tread ? { tread: true } : {}), ...(k.noStand ? { noStand: true } : {}) }));
        }
      }
      const h = G.hero, hx = o.x + s.x + t.hero[0], hz = o.z + s.z + t.hero[1];
      h.pos.set(hx, t.heroY != null ? o.y + base + t.heroY : G.physics.groundAt(hx, hz, 40), hz); h.angle = t.hero[2]; h.vy = 0; h.onGround = true;
      G.camRig.update = () => {};
      // (the lamps' glass: out by day, as lightlamps.js puts every lamp315 glass out by day in the game; lit only where a
      //  tile says so, to show it as by night)
      window.__glass.emissiveIntensity = t.lit ? 0.9 : 0.0;
      G.time = 200; G.step(0.05);
      h.pos.set(hx, t.heroY != null ? o.y + base + t.heroY : G.physics.groundAt(hx, hz, 40), hz); h.angle = t.hero[2];
      G.step(0.05);
      const cam = G.camera, b = { x: o.x + s.x, y: o.y + base, z: o.z + s.z };
      cam.near = 0.1; cam.fov = t.cam.fov; cam.aspect = 16 / 9; cam.updateProjectionMatrix();
      cam.position.set(b.x + t.cam.p[0], b.y + t.cam.p[1], b.z + t.cam.p[2]);
      cam.lookAt(b.x + t.cam.l[0], b.y + t.cam.l[1], b.z + t.cam.l[2]); cam.updateMatrixWorld();
      G.renderer.render(); G.renderer.render();
      const src = G.renderer.renderer.domElement;
      const c = document.createElement('canvas'); c.width = 960; c.height = 540;
      c.getContext('2d').drawImage(src, 0, 0, 960, 540);
      return c.toDataURL('image/png');
    }, t);
    parts.push(url);
    if (process.env.TILES) fs.writeFileSync(OUT.replace(/\.jpg$/, `-tile${String(i + 1).padStart(2, '0')}.png`), Buffer.from(url.split(',')[1], 'base64'));
    console.log('TILE', i + 1, t.title);
  }
  // the sheet: 4 x 4 tiles of 480 x 270, each with its title and the pieces' triangles
  const jpg = await page.evaluate(async ({ parts, tiles, T }) => {
    const c = document.createElement('canvas'); c.width = 1920; c.height = 1080;
    const x = c.getContext('2d');
    x.fillStyle = '#1b1714'; x.fillRect(0, 0, 1920, 1080);
    for (let i = 0; i < parts.length; i++) {
      const img = new Image(); img.src = parts[i]; await img.decode();
      const cx = (i % 4) * 480, cy = Math.floor(i / 4) * 270;
      x.drawImage(img, cx, cy, 480, 270);
      const t = tiles[i];
      const l1 = t.title, l2 = t.label.map((n) => (T[n] != null ? `${n} ${T[n].toLocaleString('en-US')}` : n)).join('  ·  ') + (t.label.some((n) => T[n] != null) ? '  (triangles)' : '');
      x.fillStyle = 'rgba(20,16,12,0.72)'; x.fillRect(cx, cy + 270 - 42, 480, 42);
      x.fillStyle = '#f3ead8'; x.font = '600 14px "Segoe UI", Arial'; x.fillText(l1, cx + 8, cy + 270 - 25);
      x.fillStyle = '#e6c98a'; x.font = '12px "Segoe UI", Arial'; x.fillText(l2, cx + 8, cy + 270 - 8);
      x.strokeStyle = '#1b1714'; x.lineWidth = 2; x.strokeRect(cx + 1, cy + 1, 478, 268);
    }
    x.fillStyle = 'rgba(20,16,12,0.72)'; x.fillRect(0, 0, 560, 24);
    x.fillStyle = '#f3ead8'; x.font = '600 13px "Segoe UI", Arial';
    x.fillText('DESERT-1812 kit: the missing originals and the village lamps, our own models (not placed)', 8, 16);
    return c.toDataURL('image/jpeg', 0.9);
  }, { parts, tiles, T });
  fs.writeFileSync(OUT, Buffer.from(jpg.split(',')[1], 'base64'));
  console.log('WROTE', OUT);
} finally {
  await browser.close();
}
