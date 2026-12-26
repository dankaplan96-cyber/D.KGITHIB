// EASEL-304 probe (also used for AWNING-304 orientation): views by hand, play-camera spots and the chalk list turned to
// each of ANGS. Evidence: automated runtime only (SwiftShader). SERVE=1 VIEWS=... SPOTS=... ANGS=... node tools/easel304-probe.mjs
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const QS = process.env.QS || '';
const OUT = process.env.OUT || '/tmp/easel-probe';
fs.mkdirSync(OUT, { recursive: true });
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + QS);
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await ev(() => { game.testFreeze = true; game.step(0.5); P.settle(); P.yardFirst = false; });
await page.addScriptTag({ path: fileURLToPath(new URL('../tests/lib/stucksweep.js', import.meta.url)) });
await ev(() => {
  SW.enter('citadel'); game.doorCool = 999;
  const H = game.hero; H.pos.set(-100, game.physics.groundAt(-100, 38, 30), 38); H.prevPos.copy(H.pos); H.resetMotion?.();
  for (let i = 0; i < 40; i++) game.step(0.05);
  document.querySelectorAll('#hud, .hud, #minimap').forEach((e) => { e.style.visibility = 'hidden'; });
});
console.log('list', JSON.stringify(await ev(() => { const o = game.scene.getObjectByName('wave5 list'); if (!o) return null; o.updateWorldMatrix(true, false); const p = o.getWorldPosition(new o.position.constructor()); return { p: [p.x, p.y, p.z].map((v) => +v.toFixed(2)), ry: +o.rotation.y.toFixed(3) }; })));
// SPOTS='[[x,z,angle],...]': Twinsen set there, the play camera left to follow him for 2.5 s; ANGS='[ry,...]': the chalk
// list's group turned to each (the picture only) before the spots are shot again
for (const [k, ang] of JSON.parse(process.env.ANGS || '[null]').entries()) {
if (ang != null) await ev((a) => { game.scene.getObjectByName('wave5 list').rotation.y = a; }, ang);
for (const [i, s] of JSON.parse(process.env.SPOTS || '[]').entries()) {
  const r = await ev(([x, z, a]) => {
    const G = game, H = G.hero, y = G.physics.groundAt(x, z, 30);
    H.pos.set(x, y, z); H.prevPos.copy(H.pos); H.angle = a; H.resetMotion?.();
    for (let t = 0; t < 2.5; t += 0.05) G.step(0.05);
    G.renderer.render();
    const c = G.camera.position;
    return { at: [H.pos.x, H.pos.y, H.pos.z].map((v) => +v.toFixed(2)), cam: [c.x, c.y, c.z].map((v) => +v.toFixed(2)) };
  }, s);
  await page.screenshot({ path: `${OUT}/s${i + 1}${ang != null ? '-a' + k : ''}.jpg`, quality: 80, timeout: 600000 });
  console.log('spot', i + 1, ang, JSON.stringify(s), JSON.stringify(r));
}
}
const views = JSON.parse(process.env.VIEWS || '[]');
for (const [i, v] of views.entries()) {
  await ev((v) => { const c = game.camera; c.position.set(v[0], v[1], v[2]); c.lookAt(v[3], v[4], v[5]); c.updateMatrixWorld(); game.renderer.render(); }, v);
  await page.screenshot({ path: `${OUT}/v${i + 1}.jpg`, quality: 80, timeout: 600000 });
  console.log('view', i + 1, JSON.stringify(v));
  // RAYS='[[view, px, py], ...]': what the pixel shows (the object's chain of names and the world point)
  for (const [vi, px, py] of JSON.parse(process.env.RAYS || '[]')) {
    if (vi !== i + 1) continue;
    const hit = await ev(async ([px, py]) => {
      const THREE = await import('three');
      const rc = new THREE.Raycaster(), c = game.camera;
      rc.setFromCamera(new THREE.Vector2(px / innerWidth * 2 - 1, -(py / innerHeight) * 2 + 1), c);
      const hs = rc.intersectObject(game.scene, true).filter((h) => h.object.visible !== false).slice(0, 3);
      return hs.map((h) => { const ch = []; for (let o = h.object; o; o = o.parent) ch.push((o.name || o.type) + (o.userData && Object.keys(o.userData).length ? '{' + Object.keys(o.userData).slice(0, 4).join(',') + '}' : '')); return { p: [h.point.x, h.point.y, h.point.z].map((v) => +v.toFixed(2)), d: +h.distance.toFixed(2), chain: ch.slice(0, 6).join(' < ') }; });
    }, [px, py]);
    console.log('ray', vi, px, py, JSON.stringify(hit));
  }
}
await browser.close();
