// EDGELIP-1612: a before/after picture of a grass bed's edge on Citadel (the owner's photo, 16.12): ?edgelip=old (the
// turf lip) and new (none), the same spot and camera. Automated runtime only (SwiftShader). Writes captures/edgelip-*.png
import { launch, open, menu } from './lib/boot.mjs';
let spot = null;
for (const old of [true, false]) {
  const { browser, context, page } = await launch({ width: 960, height: 540 });
  page.setDefaultTimeout(900000);
  await context.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityAuto: false, camera: 'follow' })); } catch {} });
  await open(page, '?nocine' + (old ? '&edgelip=old' : ''));
  await menu(page, 'new');
  spot = await page.evaluate(async (spot) => {
    const G = game; for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
    Object.assign(G.flags, { prologueDone: true, intro: true });
    const W = G.world, V3 = W.root.position.constructor;
    if (!spot) {   // (a lip near the square, from the old build's lip instances)
      const ims = []; G.scene.traverse((o) => { if (o.isInstancedMesh && o.userData.g1412) ims.push(o); });
      const lip = ims.find((o) => o.count === W.ground1412?.edge) || ims[0];
      if (!lip) return { err: 'no lip instances', n: ims.length, g: W.ground1412 };
      const m = new (W.root.matrix.constructor)(), p = new V3(); let best = null;
      for (let i = 0; i < lip.count; i++) { lip.getMatrixAt(i, m); p.setFromMatrixPosition(m); const d = Math.hypot(p.x + 42, p.z - 6); if (!best || d < best.d) best = { d, x: p.x, y: p.y, z: p.z }; }
      spot = best;
    }
    if (spot.err) return spot;
    G.hero?.pos?.set?.(spot.x + 6, spot.y + 0.5, spot.z + 6);
    G.camRig.override = { pos: new V3(spot.x + 2.5, spot.y + 3.2, spot.z + 3.5), look: new V3(spot.x, spot.y, spot.z) };
    for (let i = 0; i < 6; i++) G.step(0.25);
    G.camRig.cam.position.copy(G.camRig.override.pos); G.camRig.cam.lookAt(G.camRig.override.look);
    return spot;
  }, spot).catch((e) => ({ err: String(e).slice(0, 400) }));
  if (spot?.err) { console.log('ERR', JSON.stringify(spot)); await browser.close(); process.exit(1); }
  await page.evaluate(() => { const C = game.camRig; if (C.override) { C.cam.position.copy(C.override.pos); C.cam.lookAt(C.override.look); C.cam.updateMatrixWorld(true); } game.renderer.render(); });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `captures/edgelip-${old ? 'old' : 'new'}.png` });
  console.log(old ? 'old' : 'new', JSON.stringify(spot));
  await browser.close();
}
process.exit(0);
