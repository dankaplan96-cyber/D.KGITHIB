// AWNING-317: before/after pictures of the pole-top fittings (src/game/fittings.js) for the sheet (tools/awning317-sheet.py).
// Each view: a region, then either the play camera (Follow, far; Twinsen set at x, z facing a) or a camera set by hand
// (close-up; its heights over the ground under the camera and under the aim). People within 7 m of the aim or 4 m of a hand-set camera, and Twinsen, are left out of the close-ups.
// Evidence: automated runtime only (SwiftShader).
//   SERVE=1 TAG=before QS='&awning317=old' node tools/awning317-shots.mjs
//   SERVE=1 TAG=after node tools/awning317-shots.mjs          (ONLY=name1,name2: those views alone)
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const QS = process.env.QS || '', TAG = process.env.TAG || 'after', ONLY = process.env.ONLY?.split(',');
const OUT = process.env.OUT || 'captures/awning-317/raw';
fs.mkdirSync(OUT, { recursive: true });
// [name, region, kind, v]: 'play' v = [x, z, a] (Twinsen's spot and heading) | 'cam' v = [cx, cy, cz, tx, ty, tz, fov]
const VIEWS = JSON.parse(process.env.VIEWS || 'null') || [
  // Citadel: the south house (the tester's photo, 2.12: its east corner by the signpost), the shop, Pippa's stall, the Bug St. sign
  ['photo-play', 'citadel', 'play', [-43.2, 31.6, -2.456]],
  ['south-play', 'citadel', 'play', [-49.5, 33.5, Math.PI - 0.35]],
  ['south-close', 'citadel', 'cam', [-50.0, 2.1, 29.4, -51.45, 1.85, 27.3, 40]],
  ['shop-play', 'citadel', 'play', [-39.5, 1.1, Math.PI / 2]],
  ['shop-close', 'citadel', 'cam', [-35.8, 2.1, 1.6, -33.7, 1.85, 2.75, 40]],
  ['pippa-close', 'citadel', 'cam', [-48.3, 1.7, -2.63, -48.54, 2.15, -1.1, 70]],
  ['sign-close', 'citadel', 'cam', [-42.6, 1.8, 77.6, -44.6, 1.9, 75.2, 45]],
  // Kesh (desert): a house's awning, the market stall, the cool room's porch, the research post, the camp's tarp
  ['kesh-play', 'desert', 'play', [3341.85, 0.15, -2.99]],
  ['kesh-close', 'desert', 'cam', [3344.4, 2.1, -2.5, 3342.31, 2.35, -4.41, 45]],
  ['kstall-close', 'desert', 'cam', [3354.0, 1.8, 1.5, 3355.6, 2.3, -1.0, 55]],
  ['porch-close', 'desert', 'cam', [3334.3, 1.9, 0.3, 3332.45, 2.2, -2.32, 50]],
  ['post-close', 'desert', 'cam', [3439.8, 1.9, -24.0, 3437.75, 2.0, -26.95, 50]],
  ['tarp-close', 'desert', 'cam', [3396.3, 1.8, -41.8, 3394.47, 1.9, -44.18, 50]],
  // Zeelich: the plaza's stall; Otringal: a market stall, a banner pole; Ballastra's arches: a stall; Hamalayi: the observatory
  ['zstall-close', 'zeelich', 'cam', [2379.3, 1.8, 6.4, 2377.6, 2.0, 8.3, 50]],
  ['ostall-close', 'isle_otringal', 'cam', [1884.8, 2.0, 1809.0, 1881.81, 2.1, 1811.31, 55]],
  ['banner-close', 'isle_otringal', 'cam', [1902.5, 4.0, 1784.0, 1900.7, 4.85, 1781.1, 50]],
  ['bstall-close', 'bl_arches', 'cam', [2993.5, 1.9, -3811.0, 2990.4, 2.2, -3813.2, 55]],
  ['obs-close', 'hamalayi', 'cam', [4288.5, 2.0, -62.5, 4286, 3.0, -66.2, 55]],
  ['shed-back', 'hamalayi', 'cam', [4269.5, 15.5, 0.5, 4272.82, 14.4, 3.34, 55, 'abs']],   // (a woodshed in Lhar: its back wall and roof)
];
const { browser, page } = await launch({ width: 960, height: 540 });
await page.addInitScript(() => { globalThis.__AWNING317 = []; });
const ev = (f, a) => page.evaluate(f, a);
const shot = async (name) => { await page.screenshot({ path: `${OUT}/${TAG}-${name}.jpg`, quality: 82, timeout: 600000 }); console.log('shot', TAG, name); };
await open(page, '?nocine' + QS);
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await ev(() => { game.testFreeze = true; game.settings.controls = 'classic'; game.settings.camera = 'follow'; game.settings.camDist = 'far'; game.applySettings?.(); game.step(0.5); P.settle(); P.yardFirst = false; });
await page.addScriptTag({ path: fileURLToPath(new URL('../tests/lib/stucksweep.js', import.meta.url)) });
for (const [name, region, kind, v] of VIEWS) {
  if (ONLY && !ONLY.includes(name)) continue;
  const info = await ev(([region, kind, v]) => {
    const G = game, H = G.hero;
    if ((G.room?.id ?? 'citadel') !== region) { SW.enter(region); G.doorCool = 999; for (let i = 0; i < 20; i++) G.step(0.05); }
    const hideUi = () => document.querySelectorAll('body *').forEach((e) => { if (e.tagName !== 'CANVAS' && !e.querySelector('canvas')) e.style.visibility = 'hidden'; });
    hideUi();
    // (the frame's draws and triangles, and the visible scene's meshes and triangles: the cost, and ?awning317=old's sameness)
    const st = () => { const I = G.renderer.renderer?.info?.render; let n = 0, t = 0; G.scene.traverseVisible((o) => { if (o.isMesh) { n++; const g = o.geometry; t += ((g.index ? g.index.count : g.attributes.position?.count || 0) / 3) * (o.isInstancedMesh ? o.count : 1); } }); return { calls: I?.calls, tris: I?.triangles, meshes: n, sceneTris: Math.round(t) }; };
    if (kind === 'play') {
      const [x, z, a] = v; H.pos.set(x, G.physics.groundAt(x, z, 60), z); H.prevPos.copy(H.pos); H.angle = a; H.resetMotion?.();
      G.camRig?.snap?.();
      for (let t = 0; t < 3; t += 0.05) G.step(0.05);
      hideUi(); G.renderer.renderer?.info?.reset(); G.renderer.render();
      return { room: G.room?.id, hero: [+H.pos.x.toFixed(2), +H.pos.y.toFixed(2), +H.pos.z.toFixed(2)], ...st() };
    }
    const c = G.camera, fov0 = c.fov, near0 = c.near; c.fov = v[6] || fov0; c.near = 0.05; c.updateProjectionMatrix();
    // (heights over the ground under the camera and under its aim)
    // (v[7] 'abs': the heights are world heights)
    const gA = v[7] === 'abs' ? 0 : G.physics.groundAt(v[0], v[2], 60), gB = v[7] === 'abs' ? 0 : G.physics.groundAt(v[3], v[5], 60);
    c.position.set(v[0], gA + v[1], v[2]); c.lookAt(v[3], gB + v[4], v[5]); c.updateMatrixWorld();
    const hid = [...G.npcs.filter((n) => n.rig?.root?.visible && (Math.hypot(n.pos.x - v[3], n.pos.z - v[5]) < 7 || Math.hypot(n.pos.x - v[0], n.pos.z - v[2]) < 4)).map((n) => n.rig.root), H.rig?.root].filter(Boolean);
    const was = hid.map((o) => o.visible); for (const o of hid) o.visible = false;
    G.renderer.renderer?.info?.reset(); G.renderer.render();
    const S = st();
    hid.forEach((o, i) => { o.visible = was[i]; }); c.fov = fov0; c.near = near0; c.updateProjectionMatrix();
    return { room: G.room?.id, ...S };
  }, [region, kind, v]);
  console.log('view', TAG, name, JSON.stringify(info));
  await shot(name);
}
if (process.env.FACTS) fs.writeFileSync(`${OUT}/../facts-${TAG}.json`, JSON.stringify(await ev(() => ({ poles: game.world.awningPoles ?? null, well: [game.world.well.x, game.world.well.z], stall: game.world.stall, ham: game.scene.getObjectByName("hamalayi")?.position, sites: (globalThis.__AWNING317 || []).map((q) => {
  let at = q.at; if (q.grp) { q.grp.updateMatrixWorld(true); const v = q.grp.localToWorld(new q.grp.position.constructor(...q.at)); at = [v.x, v.y, v.z]; }
  return [q.where, q.what, at.map((v) => +v.toFixed(2))];
}) }))));
await browser.close();
