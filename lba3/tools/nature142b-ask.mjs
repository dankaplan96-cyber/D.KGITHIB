// NATURE-142 part 2, the taste calls: ORDER-142's herbPot0-2 beside the herb pots placed today (ORDER-133's herbSpire and
// herbRound, PROPS-613) at a Water Gardens herb pot, at the kit's own size and at the size of today's pot (x 1.9). Nothing
// of this is in the game: the pieces are added for the picture only.   SERVE=1 node tools/nature142b-ask.mjs
// Balanced, 1280x720 at deviceScaleFactor 2, frozen. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open } from '../tests/lib/boot.mjs';
const OUT = process.env.SHOTS || 'captures/nature142b';
fs.mkdirSync(OUT, { recursive: true });
const { browser, page, errs } = await launch({ width: 1280, height: 720, scale: 2 });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qv: 4, v: 2, fps: 'auto', camDist: 'far', camDistV2: 1, camDistV3: 1 })); } catch {} });
await open(page, '?nocine');
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play', null, { timeout: 600000 });
await ev(() => { const G = game; G.testFreeze = true; G.settings.qualityAuto = false; G.applySettings?.(); G.renderer.setAutoRes?.(false); G.step(0.5); document.querySelectorAll('#hud, .hud, #minimap, .tip, #tips').forEach((e) => { e.style.visibility = 'hidden'; }); });
for (const [k, scale] of [['kit', 1], ['matched', 1.9]]) {
  const r = await ev(async ({ scale }) => {
    const G = game, T = await import('three'), M = await import('/src/game/props613.js'), N = await import('/src/game/nature142.js');
    await G.regions.buildAsync([G.regions.groupOf('bl_gardens')], 'ask'); await M.load613(N.KEY142);
    if (G.room?.id !== 'bl_gardens') G.enterRoom('bl_gardens', null, true, true);
    for (let i = 0; i < 30; i++) G.step(0.05);
    const R = G.room, o = R.group.position, x = -50.4 + o.x, z = -18.4 + o.z, y = G.physics.groundAt(x, z, 40);
    G.scene.getObjectByName('ask142')?.removeFromParent();
    const g = new T.Group(); g.name = 'ask142'; G.scene.add(g);
    const put = (n, name, dx) => { const geo = M.geo613(n, name, { count: false }); if (!geo) return; const m = new T.Mesh(geo, M.mat613()); m.castShadow = m.receiveShadow = true; m.position.set(x + dx, y, z + 1.4); if (n === M.KEY142 || n === N.KEY142) m.scale.setScalar(scale); g.add(m); };
    put(133, 'herbSpire', -1.5); put(133, 'herbRound', -0.8); put(N.KEY142, 'herbPot0', 0.2); put(N.KEY142, 'herbPot1', 0.9); put(N.KEY142, 'herbPot2', 1.6);
    const h = G.hero; h.pos.set(x, y, z + 6); h.prevPos.copy(h.pos); for (let i = 0; i < 4; i++) G.step(0.05); if (h.rig?.root) h.rig.root.visible = false;
    const C = G.camera; C.position.set(x, y + 1.5, z + 4.2); C.lookAt(x, y + 0.3, z + 1.4); C.updateMatrixWorld(); G.renderer.render();
    return g.children.length;
  }, { scale });
  await page.waitForTimeout(300); await ev(() => game.renderer.render());
  await page.screenshot({ path: `${OUT}/ask-herb-${k}.jpg`, quality: 82 });
  console.log('ask', k, 'pieces', r);
}
console.log('errors', errs.length, errs.slice(0, 3).join(' | ')); await browser.close(); process.exit(0);
