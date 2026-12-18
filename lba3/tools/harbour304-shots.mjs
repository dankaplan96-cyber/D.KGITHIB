// HARBOUR-304: the harbour's unseen colliders drawn (red: the rails, harbourRail; orange: the lip guards, STUCK-288;
// yellow: other seeThrough boxes), from above and at the play camera, to place a tester's "invisible wall".
// Evidence: automated runtime only (SwiftShader). SERVE=1 node tools/harbour304-shots.mjs
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const OUT = 'captures/harbour-304';
fs.mkdirSync(OUT, { recursive: true });
const { browser, page, context } = await launch({ width: 1280, height: 720 });
if (process.env.CAM) await context.addInitScript((c) => { window.__cam = c; }, process.env.CAM);
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (process.env.QS || ''));
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await ev(() => { game.testFreeze = true; game.step(0.5); P.settle(); P.yardFirst = false; });
await page.addScriptTag({ path: fileURLToPath(new URL('../tests/lib/stucksweep.js', import.meta.url)) });
await ev(async (noover) => {
  const THREE = await import('three');
  SW.enter('citadel'); game.doorCool = 999; if (window.__cam) { game.settings.camera = window.__cam; game.applySettings?.(); }
  for (let i = 0; i < 20; i++) game.step(0.05);
  const grp = new THREE.Group(); grp.name = 'h304'; game.scene.add(grp);
  const mat = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.55, depthTest: true });
  for (const q of game.physics.colliders) {
    if (q.type !== 'box' || Math.abs(q.x + 105) > 45 || Math.abs(q.z - 40) > 40) continue;
    if (noover) continue;
    const c = q.harbourRail ? '#ff2020' : q.lipGuard ? '#ff9900' : q.seeThrough ? '#ffee00' : null;
    if (!c) continue;
    const bot = q.bottom ?? (q.top - 1.05), h = Math.max(0.05, q.top - bot);
    const m = new THREE.Mesh(new THREE.BoxGeometry(q.hw * 2, h, q.hd * 2), mat(c));
    m.position.set(q.x, bot + h / 2, q.z); m.rotation.y = q.rot || 0; grp.add(m);
  }
  document.querySelectorAll('#hud, .hud, #minimap').forEach((e) => { e.style.visibility = 'hidden'; });
}, !!process.env.NOOVER);
const shot = async (name, x, z, a) => {
  const r = await ev(([x, z, a]) => {
    const G = game, H = G.hero, y = G.physics.groundAt(x, z, 30);
    H.pos.set(x, y, z); H.prevPos.copy(H.pos); H.angle = a; H.resetMotion?.();
    for (let t = 0; t < 2.5; t += 0.05) G.step(0.05);
    return { room: G.room?.id, at: [H.pos.x, H.pos.y, H.pos.z].map((v) => +v.toFixed(1)) };
  }, [x, z, a]);
  await page.waitForTimeout(300);
  await ev(() => game.renderer.render()); await page.screenshot({ path: `${OUT}/${name}.jpg`, quality: 85, timeout: 600000 });
  console.log(name, JSON.stringify(r));
};
// overviews: the camera set by hand above the harbour (OVER='[[x,y,z,lx,lz],...]')
const over = JSON.parse(process.env.OVER || '[]');
for (const [i, o] of over.entries()) {
  await ev(([x, y, z, lx, lz]) => { const c = game.camera; c.position.set(x, y, z); c.lookAt(lx, 0, lz); c.updateMatrixWorld(); game.renderer.render(); }, o);
  await page.screenshot({ path: `${OUT}/over-${i + 1}.jpg`, quality: 85, timeout: 600000 });
  console.log('over', i + 1, JSON.stringify(o));
}
const spots = JSON.parse(process.env.SPOTS || '[[-123,46,0],[-110,42,0],[-95,47,0],[-86,48,3.14]]');
for (const [i, s] of spots.entries()) await shot(String(i + 1).padStart(2, '0') + '-at-' + s[0] + '_' + s[1], ...s);
await browser.close();
