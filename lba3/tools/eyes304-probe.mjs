// EYES-304 probe: the harbour quay's Grobos, a talk with each, and Twinsen's gaze in it (gy: the eyes' up, 1 = the
// gaze's top; up: the eye's own limit, characters.js irisUpOf) with a close shot of his face per talk.
// Evidence: automated runtime only (SwiftShader). SERVE=1 [QS='&eyes304=old'] [OUT=dir] node tools/eyes304-probe.mjs
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const QS = process.env.QS || '';
const OUT = process.env.OUT || 'captures/harbour-304/eyes-probe';
fs.mkdirSync(OUT, { recursive: true });
const { browser, page } = await launch({ width: 640, height: 480 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + QS);
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await ev(() => { game.testFreeze = true; game.settings.controls = 'classic'; game.step(0.5); P.settle(); P.yardFirst = false; });
await page.addScriptTag({ path: fileURLToPath(new URL('../tests/lib/stucksweep.js', import.meta.url)) });
const who = await ev(() => {
  SW.enter('citadel'); game.doorCool = 999;
  for (let i = 0; i < 20; i++) game.step(0.05);
  document.querySelectorAll('#hud, .hud, #minimap').forEach((e) => { e.style.visibility = 'hidden'; });
  return game.npcs.filter((n) => n.pos.x < -70 && n.pos.x > -140 && n.pos.z > 20 && n.pos.z < 65).map((n) => ({ id: n.def?.id, char: n.def?.char ?? n.char ?? n.def?.look, race: n.look?.race ?? n.rig?.race ?? n.def?.race, h: +((n.rig?.height || 1.9) * (n.rig?.root?.scale?.y || 1)).toFixed(2), at: [n.pos.x, n.pos.z].map((v) => +v.toFixed(1)) }));
});
console.log('quay', JSON.stringify(who));
const ids = (process.env.IDS || '').split(',').filter(Boolean);
const list = ids.length ? ids : who.filter((w) => w.h > 2.0).map((w) => w.id);
for (const id of list) {
  const r = await ev(async (id) => {
    const G = game, H = G.hero, n = G.npcs.find((q) => q.def?.id === id);
    if (!n) return { id, none: true };
    for (let i = 0; i < 120 && G.state !== 'play'; i++) P.tap('KeyE', 0.15);
    for (let i = 0; i < 30; i++) G.step(0.05);
    document.querySelector('#dialog')?.style.removeProperty('visibility');
    n.hold = 60; n.yieldT = 0;
    const a0 = n.rig?.root?.rotation?.y ?? 0, x = n.pos.x + Math.sin(a0) * 1.4, z = n.pos.z + Math.cos(a0) * 1.4;
    H.pos.set(x, G.physics.groundAt(x, z, 30), z); H.prevPos.copy(H.pos); H.resetMotion?.();
    H.angle = Math.atan2(n.pos.x - H.pos.x, n.pos.z - H.pos.z); G.step(1 / 30);
    const it = G.findInteractable(); P.tap('KeyE', 0.1);
    const out = { id, talk: it?.npc?.def?.id, st: G.state, d: +Math.hypot(n.pos.x - H.pos.x, n.pos.z - H.pos.z).toFixed(2), log: [] };
    const R = H.rig, eye = R.j.eyes?.[0]?.userData?.iris;
    out.up = eye?.up == null ? 'unset' : eye.up === Infinity ? 'none' : +(eye.up / (eye.w * 0.05)).toFixed(2);
    let maxGy = -9;
    // (lines304=N in QS: how many lines to read, E between them; the shot is taken on the last one read)
    const LINES = +(new URLSearchParams(location.search).get('lines304') || 3);
    for (let ln = 0; ln < LINES && G.state === 'dialog'; ln++) {
      if (ln) P.tap('KeyE', 0.1);
      for (let t = 0; t < 1.6 && G.state === 'dialog'; t += 0.05) { G.step(0.05); maxGy = Math.max(maxGy, R.gy); }
      out.log.push([ln, G.speaker?.def?.id ?? (G.speaker === H ? 'twinsen' : '?'), +R.gy.toFixed(2), +R.gx.toFixed(2), +R.face.lid.toFixed(2), R.faceName, !!R.gazeAt, (document.querySelector('#dialog')?.innerText || '').slice(0, 60).replace(/\s+/g, ' ')]);
    }
    out.maxGy = +maxGy.toFixed(2);
    // the close shot: 0.6 m before his eyes, toward the one he talks with, at their height, looking at them; the
    // dialogue box hidden for the shot
    const THREE = await import('three'), ep = new THREE.Vector3();
    R.j.eyes[0].getWorldPosition(ep);
    const f = new THREE.Vector3(n.pos.x - H.pos.x, 0, n.pos.z - H.pos.z).normalize();   // (in a talk he faces the one he talks with)
    const CD = +(new URLSearchParams(location.search).get('camd304') || 0.6), hp = new THREE.Vector3(); R.j.head.getWorldPosition(hp);
    const c = G.camera, fov = c.fov, near = c.near; c.fov = CD > 1 ? 40 : 24; c.near = 0.05; c.updateProjectionMatrix(); out.near = near;
    c.position.set(ep.x + f.x * CD, ep.y + 0.02, ep.z + f.z * CD); c.lookAt(ep.x, ep.y - 0.03, ep.z); c.updateMatrixWorld();
    const dl = document.querySelector('#dialog'); if (dl) dl.style.visibility = 'hidden';
    const nv = n.rig.root.visible; n.rig.root.visible = false; G.renderer.render(); n.rig.root.visible = nv;   // (the one he talks with left out of the shot: a Grobo's trunk hangs between them)
    out.eye = [ep.x, ep.y, ep.z].map((v) => +v.toFixed(2)); out.head = [hp.x, hp.y, hp.z].map((v) => +v.toFixed(2)); out.hero = [H.pos.x, H.pos.y, H.pos.z].map((v) => +v.toFixed(2)); out.vis = [H.rig.root.visible, H.rig.mesh?.visible, H.rig.root.scale.y];
    out.restore = [fov, near];
    return out;
  }, id);
  await page.screenshot({ path: `${OUT}/face-${id}.jpg`, quality: 85, timeout: 600000 });
  await ev(([fov, near]) => { game.camera.fov = fov; game.camera.near = near; game.camera.updateProjectionMatrix(); }, r.restore ?? [50, 0.1]);
  console.log('talk', JSON.stringify(r));
}
await browser.close();
