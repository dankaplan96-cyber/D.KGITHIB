// EASEL-304 / EYES-304 / AWNING-304: the before/after pictures for the sheet (tools/harbour304-fixes-sheet.py).
//   easel-*   Nell's chalk list (story/wave5.js) from the play camera, Twinsen on the quay south-west and south of it
//   awning-*  the south house's and the shop's striped awnings (town.js, architecture.js), a camera set by hand
//   eyes-*    Twinsen's face, close, on his line in the talk with Doran (the harbour master, a Grobo) on the quay
// Evidence: automated runtime only (SwiftShader).
//   SERVE=1 TAG=before QS='&easel304=old&eyes304=old&awning304=old' node tools/harbour304-fixes-shots.mjs
//   SERVE=1 TAG=after node tools/harbour304-fixes-shots.mjs
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const QS = process.env.QS || '', TAG = process.env.TAG || 'after', ONLY = process.env.ONLY;   // (ONLY=awning: the awnings' pictures alone)
const OUT = process.env.OUT || 'captures/harbour-304/fixes';
fs.mkdirSync(OUT, { recursive: true });
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
const shot = async (name) => { await page.screenshot({ path: `${OUT}/${TAG}-${name}.jpg`, quality: 82, timeout: 600000 }); console.log('shot', TAG, name); };
await open(page, '?nocine' + QS);
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await ev(() => { game.testFreeze = true; game.settings.controls = 'classic'; game.step(0.5); P.settle(); P.yardFirst = false; });
await page.addScriptTag({ path: fileURLToPath(new URL('../tests/lib/stucksweep.js', import.meta.url)) });
const facts = await ev(() => {
  SW.enter('citadel'); game.doorCool = 999;
  for (let i = 0; i < 20; i++) game.step(0.05);
  document.querySelectorAll('#hud, .hud, #minimap').forEach((e) => { e.style.visibility = 'hidden'; });
  const o = game.scene.getObjectByName('wave5 list'), PH = game.physics;
  const col = PH.colliders.find((c) => c.sign && o && Math.hypot(c.x - (o.parent.position.x + o.position.x), c.z - (o.parent.position.z + o.position.z)) < 0.5);
  // (the list's own collider and what stands within 2 m of it: the gap between them, the shapes' outlines on the ground,
  // sampled every 5 cm; a gap under the hero's width would be a pocket)
  const others = col ? PH.near(col.x, col.z).filter((c) => c !== col && c.enabled !== false && Math.hypot(c.x - col.x, c.z - col.z) < 2.2 && (c.top ?? 9) > (game.physics.groundAt(col.x, col.z, 30) + 0.3)) : [];
  let listGap = null;
  if (col) {
    const A = [], B = [];
    for (let gx = -2.2; gx <= 2.2; gx += 0.05) for (let gz = -2.2; gz <= 2.2; gz += 0.05) {
      const x = col.x + gx, z = col.z + gz;
      if (PH._inside(col, x, z, 0)) A.push([x, z]); else if (others.some((c) => PH._inside(c, x, z, 0))) B.push([x, z]);
    }
    listGap = B.length ? +Math.min(...A.map(([ax, az]) => Math.min(...B.map(([bx, bz]) => Math.hypot(ax - bx, az - bz))))).toFixed(2) : 'none within 2.2 m';
  }
  return { listRy: o && +o.rotation.y.toFixed(3), listCol: col && { x: +col.x.toFixed(2), z: +col.z.toFixed(2), rot: +col.rot.toFixed(3) }, listGap, listNear: others.map((c) => `${c.type} ${c.x.toFixed(2)},${c.z.toFixed(2)} ${c.r ? 'r' + c.r : 'hw' + c.hw?.toFixed(2) + ' hd' + c.hd?.toFixed(2)}`), poles: game.world.awningPoles?.map((p) => ({ ...p, x: +p.x.toFixed(2), z: +p.z.toFixed(2), y0: +p.y0.toFixed(2), top: +p.top.toFixed(2), near: PH.near(p.x, p.z).filter((c) => c.enabled !== false && Math.hypot(c.x - p.x, c.z - p.z) < 1.2 && !(c.type === 'cyl' && Math.hypot(c.x - p.x, c.z - p.z) < 0.01)).map((c) => `${c.type} ${(+c.x).toFixed(1)},${(+c.z).toFixed(1)} r${c.r ?? ''} hw${c.hw ? c.hw.toFixed(2) : ''}`) })) || null };
});
console.log('facts', TAG, JSON.stringify(facts));
// ---- the easel from the play camera
for (const [name, x, z, a] of ONLY ? [] : [['easel-sw', -103.5, 37, 2.6], ['easel-s', -100.7, 37.5, 3.14]]) {
  await ev(([x, z, a]) => {
    const G = game, H = G.hero; H.pos.set(x, G.physics.groundAt(x, z, 30), z); H.prevPos.copy(H.pos); H.angle = a; H.resetMotion?.();
    for (let t = 0; t < 2.5; t += 0.05) G.step(0.05);
    G.renderer.render();
  }, [x, z, a]);
  await shot(name);
}
// ---- the list's notch (after: the gap between its board and the lean-to's east post): Twinsen set in it, then a walk
// of 3.2 s on each of 8 headings (the game's own movement, as tools/pier-pocket-probe.mjs): how far he gets
if (!ONLY) console.log('notch', TAG, JSON.stringify(await ev(() => {
  const G = game, H = G.hero, DT = 1 / 30, x = -101.0, z = 34.85, y = G.physics.groundAt(x, z, 3.5);
  const fake = { mv: { x: 0, y: 1 }, move() { return this.mv; }, down() { return false; }, pressed() { return false; }, padAction: false, lastDevice: 'keyboard' };
  const out = [];
  for (let k = 0; k < 8; k++) {
    H.pos.set(x, y, z); H.prevPos.copy(H.pos); H.angle = k * Math.PI / 4; H.resetMotion(); H.vy = 0; H.onGround = true;
    let best = 0;
    for (let t = 0; t < 3.2; t += DT) { H.update(DT, fake); best = Math.max(best, Math.hypot(H.pos.x - x, H.pos.z - z)); }
    out.push(+best.toFixed(2));
  }
  return out;
})));
// ---- the awnings, a camera set by hand (Twinsen out of the way, on the quay; the people within 7 m of the camera's aim
// or 4 m of the camera left out of the picture: they stand before the shop's awning)
for (const [name, v] of [['awning-south', [-48, 4.2, 33, -48, 1.6, 25]], ['awning-south-side', [-41, 3.5, 30, -48, 1.8, 26.5]], ['awning-shop', [-38.6, 4.6, 1.1, -33.4, 3.7, 1.1]]]) {
  await ev((v) => {
    const c = game.camera; c.position.set(v[0], v[1], v[2]); c.lookAt(v[3], v[4], v[5]); c.updateMatrixWorld();
    const hid = game.npcs.filter((n) => n.rig?.root?.visible && (Math.hypot(n.pos.x - v[3], n.pos.z - v[5]) < 7 || Math.hypot(n.pos.x - v[0], n.pos.z - v[2]) < 4));
    for (const n of hid) n.rig.root.visible = false;
    game.renderer.render();
    for (const n of hid) n.rig.root.visible = true;
  }, v);
  await shot(name);
}
// ---- the talk with Doran: his second line (Twinsen's), then his face close (Doran left out of that picture: his
// trunk hangs between them), the camera's near plane at 5 cm for it
if (ONLY) { await browser.close(); process.exit(0); }
const talk = await ev(async () => {
  const G = game, H = G.hero, n = G.npcs.find((q) => q.def?.id === 'doran');
  n.hold = 60;
  const a0 = n.rig.root.rotation.y, x = n.pos.x + Math.sin(a0) * 1.4, z = n.pos.z + Math.cos(a0) * 1.4;
  H.pos.set(x, G.physics.groundAt(x, z, 30), z); H.prevPos.copy(H.pos); H.resetMotion?.();
  H.angle = Math.atan2(n.pos.x - H.pos.x, n.pos.z - H.pos.z); G.step(1 / 30);
  P.tap('KeyE', 0.1);
  const R = H.rig, out = { st: G.state, log: [] };
  for (let ln = 0; ln < 2 && G.state === 'dialog'; ln++) {
    if (ln) P.tap('KeyE', 0.1);
    for (let t = 0; t < 1.6 && G.state === 'dialog'; t += 0.05) G.step(0.05);
    out.log.push([ln, +R.gy.toFixed(2), +R.gx.toFixed(2), (document.querySelector('#dialog')?.innerText || '').slice(0, 50).replace(/\s+/g, ' ')]);
  }
  const I = R.j.eyes[0].userData.iris;
  out.up = I.up == null ? 'unset (full slide)' : +(I.up / (I.w * 0.05)).toFixed(2);
  out.dy = +(Math.min(R.gy * I.w * 0.05, I.up ?? Infinity) * 1000).toFixed(2) + ' mm';
  const THREE = await import('three'), ep = new THREE.Vector3(); R.j.eyes[0].getWorldPosition(ep);
  const f = new THREE.Vector3(n.pos.x - H.pos.x, 0, n.pos.z - H.pos.z).normalize();
  const c = G.camera; out.cam = [c.fov, c.near];
  c.fov = 24; c.near = 0.05; c.updateProjectionMatrix();
  c.position.set(ep.x + f.x * 0.7, ep.y + 0.02, ep.z + f.z * 0.7); c.lookAt(ep.x, ep.y - 0.03, ep.z); c.updateMatrixWorld();
  const dl = document.querySelector('#dialog'); if (dl) dl.style.visibility = 'hidden';
  n.rig.root.visible = false; G.renderer.render(); n.rig.root.visible = true;
  return out;
});
console.log('talk', TAG, JSON.stringify(talk));
await shot('eyes-doran');
await browser.close();
