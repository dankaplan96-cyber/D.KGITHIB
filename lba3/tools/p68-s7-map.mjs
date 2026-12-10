// #68 stage 7: Principal Island from straight above (no fog), to see where the lawns are still empty. A working tool:
//   SERVE=1 [QS='&p68s7=old'] [OUT=captures/p68-s7/map] node tools/p68-s7-map.mjs
// Four tiles (west/east x north/south) at 1280x960 and one whole-island tile; a 10 m grid is not drawn: the tiles'
// corners are written in stats.json (local metres). Automated runtime only (SwiftShader).
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const OUT = process.env.OUT || 'captures/p68-s7/map';
fs.mkdirSync(OUT, { recursive: true });
const { browser, page, errs } = await launch({ width: 1280, height: 960 });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qv: 4, v: 2, fps: 'auto', camDist: 'far', camDistV2: 1, camDistV3: 1 })); } catch {} });
await open(page, '?nocine' + (process.env.QS || ''));
await menu(page, 'new');
await ev(() => { const G = game; G.testFreeze = true; G.settings.qualityAuto = false; G.applySettings?.(); G.renderer.setAutoRes?.(false); G.step(0.5); document.querySelectorAll('#hud, .hud, #minimap, .tip, #tips').forEach((e) => { e.style.visibility = 'hidden'; }); });
await ev(() => { game.regions.ensure('p68', 'map'); game.enterRoom('p68', null, true, true); game.doorCool = 999; for (let i = 0; i < 40; i++) game.step(0.05); });
await page.waitForTimeout(5000);
await ev(() => { game.hero.pos.set(5200 - 6, 1, -2400 + 72); for (let i = 0; i < 30; i++) game.step(1); });
const stats = {};
const tile = async (name, cx, cz, span) => {
  const r = await ev(([cx, cz, span]) => {
    const G = game, C = G.camera, AT = { x: 5200, z: -2400 };
    G.env.setFogRange(5000, 9000);
    G.hero.pos.set(AT.x + cx, G.physics.groundAt(AT.x + cx, AT.z + cz, 40), AT.z + cz); G.hero.prevPos.copy(G.hero.pos);
    for (let i = 0; i < 10; i++) G.step(0.05);
    const h = span / 2 / Math.tan((C.fov * Math.PI / 180) / 2);
    C.position.set(AT.x + cx, h, AT.z + cz + 0.01); C.up.set(0, 0, -1); C.lookAt(AT.x + cx, 0, AT.z + cz); C.far = Math.max(C.far, h + 50); C.updateProjectionMatrix(); C.updateMatrixWorld();
    G.renderer.render();
    return { h, fov: C.fov, aspect: C.aspect };
  }, [cx, cz, span]);
  await page.waitForTimeout(200); await ev(() => game.renderer.render());
  await page.screenshot({ path: `${OUT}/${name}.jpg`, quality: 85 });
  stats[name] = { cx, cz, spanZ: span, spanX: span * r.aspect }; console.log(name, JSON.stringify(stats[name]));
};
await tile('nw', -70, -30, 110); await tile('ne', 50, -30, 110); await tile('sw', -70, 45, 110); await tile('se', 50, 45, 110); await tile('town', -15, 30, 90); await tile('all', -5, -5, 240);
fs.writeFileSync(`${OUT}/stats.json`, JSON.stringify(stats, null, 1));
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 3)).slice(0, 600));
await browser.close(); process.exit(0);
