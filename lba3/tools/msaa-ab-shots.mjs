// MSAA A/B (task #5): the same three views (Citadel's square, Principal Island's quay, Zeelich's street) at ?msaa=0, 2
// and 4, Balanced, 1280x720; a crop of each enlarged 4x beside it (tools/msaa-ab-sheet.py). The game is frozen, so the
// three pictures of a view differ in the edges only.   SERVE=1 M=2 node tools/msaa-ab-shots.mjs
// Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open, menu } from '../tests/lib/boot.mjs';
const M = process.env.M ?? '2', OUT = 'captures/msaa-ab/m' + M;
fs.mkdirSync(OUT, { recursive: true });
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qv: 4, v: 2, fps: 'auto', camDist: 'far', camDistV2: 1, camDistV3: 1 })); } catch {} });
await open(page, '?nocine&msaa=' + M);
await menu(page, 'new');
await ev(() => { const G = game; G.testFreeze = true; G.settings.qualityAuto = false; G.applySettings?.(); G.renderer.setAutoRes?.(false); G.step(0.5); document.querySelectorAll('#hud, .hud, #minimap, .tip, #tips').forEach((e) => { e.style.visibility = 'hidden'; }); });
const shot = async (name, room, hero, cam, at) => {
  const info = await ev(async ([room, hero, cam, at]) => {
    const G = game;
    if (room) { G.regions.ensure(room, 'msaa'); G.enterRoom(room, null, true, true); } else if (G.room) G.exitRoom({ x: hero[0], z: hero[1], a: 0 }, true, true);
    G.doorCool = 999; for (let i = 0; i < 40; i++) G.step(0.05);
    await new Promise((r) => setTimeout(r, 3000));
    const h = G.hero, p = hero ? { x: hero[0], z: hero[1] } : { x: h.pos.x, z: h.pos.z };
    h.pos.set(p.x, G.physics.groundAt(p.x, p.z, 40), p.z); h.prevPos.copy(h.pos); for (let i = 0; i < 20; i++) G.step(0.05);
    const C = G.camera, c = cam || [h.pos.x + 9, h.pos.y + 4.5, h.pos.z + 9], a = at || [h.pos.x, h.pos.y + 1.6, h.pos.z];
    C.position.set(c[0], c[1], c[2]); C.lookAt(a[0], a[1], a[2]); C.updateMatrixWorld();
    G.renderer.render(); return { room: G.room?.id ?? 'citadel', samples: G.renderer.composer.renderTarget1.samples };
  }, [room, hero, cam, at]);
  await page.waitForTimeout(300); await ev(() => game.renderer.render());
  await page.screenshot({ path: `${OUT}/${name}.png`, timeout: 600000 });
  console.log(name, JSON.stringify(info));
};
await shot('citadel-square', null, [-42, 2], [-34, 5.5, 12], [-44, 2.2, -4]);
await shot('p68-quay', 'p68', [5200 - 6, -2400 + 72], [5200 + 6, 4.2, -2400 + 80], [5200 - 10, 2.6, -2400 + 56]);
await shot('zeelich-street', 'zeelich', null, null, null);
console.log('errors', errs.length); await browser.close(); process.exit(0);
