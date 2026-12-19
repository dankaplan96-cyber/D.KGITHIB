// BANK-512: the play-camera pictures of the worst banks found by tests/bank-face.mjs under ?bank512=old, for the
// before/after sheet (tools/bank512-sheet.py). Each spot: the hero stands D m out from the face, facing it, and the play
// camera settles behind him (HUD hidden). Also counts the frame's draw calls, and those of the bank masonry's own meshes
// (they must be 0: drawbatch.js merges them into the wall's batch).
//   SERVE=1 TAG=before QS='&bank512=old' node tools/bank512-shots.mjs
//   SERVE=1 TAG=after node tools/bank512-shots.mjs
//   CLOSE=1: a close camera 3 m out, looking at the face's foot, in place of the play camera
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const OUT = process.env.DIR || 'captures/bank-512', TAG = process.env.TAG || 'after';
fs.mkdirSync(OUT, { recursive: true });
// [area, x, y, z (the face's hidden column top), nx, nz (out of the face), D (null: 2.2 m), label, camera (optional:
//  [x, y, z], looking at the column's top 0.8 m down, in place of the play camera)]
const SPOTS = process.env.SPOTS ? JSON.parse(fs.readFileSync(process.env.SPOTS, "utf8")) : [   // (SPOTS=<file.json>: other spots, as these)
  ['citadel', -30.5, 7.23, -27.96, 0, 1, null, 'Citadel, the asylum climb, north terrace face'],
  ['citadel', -34, 6.33, -25, 0.98, 0.18, null, 'Citadel, the asylum climb, east step'],
  ['citadel', -119.82, 0.73, 35.52, -1, -0.1, null, 'Citadel, the harbour quay, west face'],
  ['desert', 3405.88, 7.12, 1.99, 0.3, -0.95, null, 'Desert, the School mask in its rock wall (plain colour: not changed)'],
  ['citadel', -76, 2, -29, -1, 0, null, 'Citadel, the flat town\'s west wall', [-84, 5, -27]],
  ['desert', 3431.3, 7.55, 58.3, -1, 0, null, 'Desert, the temple step'],
  ['isle_otringal', 1924.82, 22.06, 1743.84, -0.31, -0.95, null, 'Otringal, the upper wall'],
  ['isle_otringal', 1924.82, 22.06, 1736.97, -0.81, -0.59, null, 'Otringal, the upper wall, its west turn'],
  ['isle_otringal', 1907.63, 9.25, 1827.55, 0, 1, null, 'Otringal, the lower terrace'],
  ['isle_knartas', 2246.65, 0.26, 1842.59, 0, 1, null, 'Knartas, the shore wall'],
  ['isle_mosquibee', 2579.39, 13.13, 1808.9, 0.38, 0.92, null, 'Mosquibee, the hill terrace', [2588, 15, 1813]],
  ['isle_mosquibee', 2592.86, 5.98, 1824.27, 0.81, 0.59, null, 'Mosquibee, the lower step'],
  ['isle_platform', 3903.01, 7.75, 1764.14, 1, 0, null, 'Platform isle, the deck\'s west face'],
  ['isle_platform', 3901.03, 6.41, 1765.3, 0, 1, null, 'Platform isle, the deck\'s north corner'],
  // (row 100 itself, under ?wall306=old: the harbour platform's south face from the bay, harbour306-shots.mjs's camera 1)
  ['citadel', -96, 2.3, 43.83, 0, 1, null, 'Citadel, the harbour platform\'s south face (z 44) from the bay', [-100, 5, 52]],
];
{
  const { browser, page } = await launch({ width: 960, height: 540 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + (process.env.QS || ''));
  await page.click('[data-act="new"]');
  if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
  await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
  await ev(([close, list]) => { game.testFreeze = true; game.step(0.5); window.__CLOSE = close; window.__LIST = list; document.querySelectorAll('#hud, .hud, #minimap').forEach((e) => { e.style.visibility = 'hidden'; }); }, [!!process.env.CLOSE, !!process.env.LIST]);
  const only = process.env.ONLY ? process.env.ONLY.split(',').map(Number) : null;
  const log = [];
  for (let k = 1; k <= SPOTS.length; k++) {
    if (only && !only.includes(k)) continue;
    const r = await ev(async ([id, x, y, z, nx, nz, d, , cam]) => {
      const G = game;
      if (id === 'citadel') { if (G.room) G.exitRoom({ x: G.world.well.x + 4, z: G.world.well.z + 4 }, true, true); }
      else if (G.room?.id !== id) { G.regions.ensure(id, 'bank'); G.enterRoom(id, null, true, true); }
      G.doorCool = 999; G.step(0.1);
      const H = G.hero, D = d ?? 2.2, hx = x + nx * D, hz = z + nz * D;
      const gy = G.physics.groundAt(hx, hz, y + 3);
      H.pos.set(hx, Number.isFinite(gy) ? gy : y, hz); H.prevPos.copy(H.pos); H.vy = 0; H.onGround = true;
      H.angle = Math.atan2(-nx, -nz);
      for (let i = 0; i < 3; i++) G.step(0.02);
      G.camRig.snap(); for (let i = 0; i < 8; i++) G.camRig.update(1 / 60, H.pos, H.angle, false, null);
      const fix = () => { const c = G.camera; if (cam) { c.position.set(cam[0], cam[1], cam[2]); c.lookAt(x, y - 0.8, z); } else if (window.__CLOSE) { c.position.set(x + nx * 3.2, y + 1.6, z + nz * 3.2); c.lookAt(x, y - 0.6, z); } c.updateMatrixWorld(); };
      fix();
      G.camera.updateMatrixWorld();
      // (a frame through the game's own path, counting its draws and the bank masonry's)
      const R = G.renderer.renderer, orig = R.renderBufferDirect.bind(R); let all = 0, bank = 0; const list = [];
      R.renderBufferDirect = (cam, scene, geo, mat, obj, grp) => { all++; if (obj.name === 'bank512') bank++; if (window.__LIST) list.push((scene ? 'm ' : 's ') + (obj.name || obj.type) + ':' + (mat.name || mat.type) + ':' + (geo.index ? geo.index.count : geo.attributes.position.count)); return orig(cam, scene, geo, mat, obj, grp); };
      G.frame(1 / 60, true);
      R.renderBufferDirect = orig;
      if (cam || window.__CLOSE) { fix(); G.renderer.render(); }
      return { hero: [+hx.toFixed(2), +H.pos.y.toFixed(2), +hz.toFixed(2)], draws: all, bankDraws: bank, ...(window.__LIST ? { list: list.sort() } : {}) };
    }, SPOTS[k - 1]);
    await page.screenshot({ path: `${OUT}/${TAG}-${k}.jpg`, quality: 82, timeout: 600000 });
    log.push({ k, ...r }); console.log(k, SPOTS[k - 1][7], JSON.stringify(r));
  }
  { let old = []; try { old = JSON.parse(fs.readFileSync(`${OUT}/${TAG}.json`, "utf8")); } catch {} const ks = new Set(log.map((r) => r.k)); fs.writeFileSync(`${OUT}/${TAG}.json`, JSON.stringify([...old.filter((r) => !ks.has(r.k)), ...log].sort((a, b) => a.k - b.k), null, 1)); }   // (ONLY=: the other spots kept)
  await browser.close();
}
