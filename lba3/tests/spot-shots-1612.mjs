// EDGELIP-1612 / WELLDARK-1612: before/after pictures from the play camera (as stone-1412 shoots its spots): a
// Citadel grass bed's edge (where the old build laid a turf lip) and the dry well. Old: ?edgelip=old&welldark=old.
// Automated runtime only (SwiftShader). Writes captures/spot1612-{old,new}-{edge,well}.png
import { launch, open, menu } from './lib/boot.mjs';
let spots = null;
for (const old of [true, false]) {
  const { browser, context, page } = await launch({ width: 960, height: 540 });
  page.setDefaultTimeout(900000);
  await context.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityAuto: false, camera: 'follow' })); } catch {} });
  await open(page, '?nocine' + (old ? '&edgelip=old&welldark=old' : ''));
  await menu(page, 'new');
  spots = await page.evaluate((spots) => {
    const G = game; for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
    Object.assign(G.flags, { prologueDone: true, intro: true });
    const W = G.world;
    if (!spots) {
      const tiles = []; for (const P of W.smallPools || []) for (const t of P.tiles || []) if (t.userData.g1412) tiles.push(t);
      const lips = tiles.filter((t) => t.userData.kind1412 === 'edge' || /edge/i.test(t.name || ''));
      const pool = lips.length ? lips : tiles;
      let best = null; for (const t of pool) { const d = Math.hypot(t.position.x + 42, t.position.z - 6); if (!best || d < best.d) best = { d, x: t.position.x, z: t.position.z }; }
      spots = { edge: best && { x: best.x + 2.2, z: best.z + 2.2, a: Math.atan2(-2.2, -2.2) }, well: { x: W.well.x + 2.6, z: W.well.z + 2.6, a: Math.atan2(-2.6, -2.6) }, n: tiles.length, lips: lips.length };
    }
    return spots;
  }, spots);
  console.log(old ? 'old' : 'new', JSON.stringify(spots));
  for (const k of ['edge', 'well']) {
    const s = spots[k]; if (!s) continue;
    await page.evaluate((s) => {
      const G = game, h = G.hero;
      G.exitRoom({ x: s.x, z: s.z, a: s.a }, true, true); h.angle = s.a; G.state = 'play';
      window.__ls?.sky?.pin?.('noon');
      if (G.world.well) G.world.well.setWater(false);
      G.camRig.override = null; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.snap?.();
      for (let i = 0; i < 8; i++) G.step(0.25);
      for (let i = 0; i < 4; i++) G.frame(1 / 30, true);
    }, s);
    await page.screenshot({ path: `captures/spot1612-${old ? 'old' : 'new'}-${k}.png` });
  }
  await browser.close();
}
process.exit(0);
