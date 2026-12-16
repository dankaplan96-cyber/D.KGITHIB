// WELLDARK-1612: a before/after picture of the dry well on Citadel's square (?welldark=old and new), the same camera.
// Automated runtime only (SwiftShader). Writes captures/welldark-old.png and captures/welldark-new.png
import { launch, open, menu } from './lib/boot.mjs';
for (const old of [true, false]) {
  const { browser, context, page } = await launch({ width: 960, height: 540 });
  page.setDefaultTimeout(900000);
  await context.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityAuto: false, camera: 'follow' })); } catch {} });
  await open(page, '?nocine' + (old ? '&welldark=old' : ''));
  await menu(page, 'new');
  await page.evaluate(() => {
    const G = game; for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
    Object.assign(G.flags, { prologueDone: true, intro: true });
    const W = G.world, wl = W.well, V3 = W.root.position.constructor, y = W.terrain.heightAt(wl.x, wl.z);
    wl.setWater(false);
    G.camRig.override = { pos: new V3(wl.x + 2.2, y + 4.2, wl.z + 3.0), look: new V3(wl.x, y + 0.3, wl.z) };
    for (let i = 0; i < 6; i++) G.step(0.25);
    G.camRig.cam.position.copy(G.camRig.override.pos); G.camRig.cam.lookAt(G.camRig.override.look);
  });
  await page.evaluate(() => { const C = game.camRig; if (C.override) { C.cam.position.copy(C.override.pos); C.cam.lookAt(C.override.look); C.cam.updateMatrixWorld(true); } game.renderer.render(); });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `captures/welldark-${old ? 'old' : 'new'}.png` });
  console.log(old ? 'old' : 'new', 'done');
  await browser.close();
}
process.exit(0);
