// DRESS-139: a picture of every piece the dressing placed (camera 4.5 m before it, a little above), and the same view
// with ?dress139=old. The after run writes the cameras (captures/dress139/<area>/cams.json); the before run reads them.
//   SERVE=1 node tools/dress139-shots.mjs ; SERVE=1 V=before node tools/dress139-shots.mjs      [AREA=citadel]
// Balanced, 1280x720, frozen. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open } from '../tests/lib/boot.mjs';
const V = process.env.V || 'after', AREA = process.env.AREA || 'citadel', D = `captures/dress139/${AREA}`, OUT = `${D}/${V}`;
fs.mkdirSync(OUT, { recursive: true });
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qv: 4, v: 2, fps: 'auto', camDist: 'far', camDistV2: 1, camDistV3: 1 })); } catch {} });
await open(page, '?nocine' + (V === 'before' ? '&dress139=old' : '') + (process.env.QS || ''));
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play', null, { timeout: 600000 });
await ev(() => { const G = game; G.testFreeze = true; G.settings.qualityAuto = false; G.applySettings?.(); G.renderer.setAutoRes?.(false); G.step(0.5); document.querySelectorAll('#hud, .hud, #minimap, .tip, #tips').forEach((e) => { e.style.visibility = 'hidden'; }); });
let cams;
if (V === 'after') {
  const items = await ev((area) => (area === 'citadel' ? game.world.dress139 : game.regions.built(area)?.dress139) || [], AREA);
  cams = items.map((p, i) => ({ id: String(i).padStart(2, '0') + '-' + p.name, ...p }));
  fs.writeFileSync(`${D}/cams.json`, JSON.stringify(cams, null, 1));
} else cams = JSON.parse(fs.readFileSync(`${D}/cams.json`, 'utf8'));
if (AREA !== 'citadel') await ev((a) => { game.regions.ensure(a, 'shots'); game.enterRoom(a, null, true, true); for (let i = 0; i < 40; i++) game.step(0.05); }, AREA);
else await ev(() => { if (game.room) game.exitRoom({ x: -42, z: 2, a: 0 }, true, true); for (let i = 0; i < 20; i++) game.step(0.05); });
await page.waitForTimeout(3000);
for (const c of cams) {
  await ev((c) => {
    const G = game, h = G.hero, fx = Math.sin(c.ry), fz = Math.cos(c.ry), d = c.dist || 4.5;
    // (Twinsen behind the camera, so the area round the piece is drawn in full)
    const hx = c.x + fx * (d + 1.5), hz = c.z + fz * (d + 1.5); h.pos.set(hx, G.physics.groundAt(hx, hz, 40), hz); h.prevPos.copy(h.pos); for (let i = 0; i < 6; i++) G.step(0.05);
    if (h.rig?.root) h.rig.root.visible = false;
    const y = c.y ?? G.physics.groundAt(c.x + fx * 0.8, c.z + fz * 0.8, 40), C = G.camera;
    C.position.set(c.x + fx * d + fz * 1.2, y + 2.3, c.z + fz * d - fx * 1.2); C.lookAt(c.x, y + 0.5, c.z); C.updateMatrixWorld(); G.renderer.render();
  }, c);
  await page.waitForTimeout(200); await ev(() => game.renderer.render());
  await page.screenshot({ path: `${OUT}/${c.id}.jpg`, quality: 88, timeout: 600000 });
}
console.log(V, cams.length, 'pictures; errors', errs.length); await browser.close(); process.exit(0);
