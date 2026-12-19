// NATURE-142 in the game: a picture of every piece nature142world.js placed (camera 3.2 m from it, on the first clear side, a little
// above), and the same view with ?nature142=old. The after run writes the cameras (captures/nature142/<area>/cams.json); the before
// run reads them.   SERVE=1 AREAS=desert,hamalayi node tools/nature142-shots.mjs ; SERVE=1 V=before AREAS=... node tools/nature142-shots.mjs
// Balanced, 1280x720, frozen. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open } from '../tests/lib/boot.mjs';
const V = process.env.V || 'after', AREAS = (process.env.AREAS || 'desert').split(',');
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qv: 4, v: 2, fps: 'auto', camDist: 'far', camDistV2: 1, camDistV3: 1 })); } catch {} });
await open(page, '?nocine' + (V === 'before' ? '&nature142=old' : '') + (process.env.QS || ''));
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play', null, { timeout: 600000 });
await ev(() => { const G = game; G.testFreeze = true; G.settings.qualityAuto = false; G.applySettings?.(); G.renderer.setAutoRes?.(false); G.step(0.5); document.querySelectorAll('#hud, .hud, #minimap, .tip, #tips').forEach((e) => { e.style.visibility = 'hidden'; }); });
let total = 0;
for (const AREA of AREAS) {
const D = `captures/nature142/${AREA}`, OUT = `${process.env.SHOTS || 'captures/nature142'}/${AREA}/${V}`;   // (SHOTS=<dir>: the single pictures there, not in the repository; the sheets are what is kept)
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(D, { recursive: true });
await ev(async (area) => { await game.regions.buildAsync([game.regions.groupOf(area)], 'shots'); }, AREA);   // (with its kits, as the game builds it on the way there)
let cams;
if (V === 'after') {
  const items = await ev((area) => game.regions.built(area)?.nature142?.placed || [], AREA);
  cams = items.map((p, i) => ({ id: String(i).padStart(2, '0') + '-' + p.name, ...p }));
  fs.writeFileSync(`${D}/cams.json`, JSON.stringify(cams, null, 1));
} else cams = JSON.parse(fs.readFileSync(`${D}/cams.json`, 'utf8'));
await ev((a) => { game.enterRoom(a, null, true, true); for (let i = 0; i < 40; i++) game.step(0.05); }, AREA);
await page.waitForTimeout(3000);
for (const c of cams) {
  // (after: the camera's side is chosen — the piece's front first, then round — as the first from which nothing stands
  //  between the lens and the piece; kept in cams.json for the before run)
  if (V === 'after') c.cam = await ev(async (c) => {
    const THREE = await import('three'), G = game, d = c.dist || 3.2, y = G.physics.groundAt(c.x, c.z, 40);
    const chars = new Set(); for (const a of [G.hero, ...G.npcs]) if (a?.rig?.root) chars.add(a.rig.root);
    const isChar = (o) => { for (let q = o; q; q = q.parent) if (chars.has(q)) return true; return false; };
    const meshes = []; G.scene.traverse((o) => { if (o.isMesh && !isChar(o) && o.visible) meshes.push(o); });
    const ray = new THREE.Raycaster(), to = new THREE.Vector3(c.x, y + 0.9, c.z);
    for (const da of [0.3, -0.3, 0.8, -0.8, 1.4, -1.4, 2.2, -2.2, 3.14]) { const a = c.ry + da, p = new THREE.Vector3(c.x + Math.sin(a) * d, y + 1.9, c.z + Math.cos(a) * d);
      if (G.physics.blockedAt(p.x, p.z, y + 1.2, 0.5)) continue;
      const dir = to.clone().sub(p), L = dir.length(); ray.set(p, dir.normalize()); ray.far = L - 0.9;
      if (!ray.intersectObjects(meshes, false).length) return [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2), +(y + 0.4).toFixed(2)]; }
    return [c.x + Math.sin(c.ry) * d, y + 1.9, c.z + Math.cos(c.ry) * d, y + 0.4];
  }, c);
  await ev((c) => {
    const G = game, h = G.hero, [px, py, pz, ty] = c.cam, ux = px - c.x, uz = pz - c.z, L = Math.hypot(ux, uz) || 1;
    // (Twinsen behind the camera, so the area round the piece is drawn in full)
    const hx = px + ux / L * 1.5, hz = pz + uz / L * 1.5; h.pos.set(hx, G.physics.groundAt(hx, hz, 40), hz); h.prevPos.copy(h.pos); for (let i = 0; i < 6; i++) G.step(0.05);
    if (h.rig?.root) h.rig.root.visible = false;
    const C = G.camera; C.position.set(px, py, pz); C.lookAt(c.x, ty, c.z); C.updateMatrixWorld(); G.renderer.render();
  }, c);
  await page.waitForTimeout(200); await ev(() => game.renderer.render());
  await page.screenshot({ path: `${OUT}/${c.id}.jpg`, quality: 80, timeout: 600000 });
}
if (V === 'after') fs.writeFileSync(`${D}/cams.json`, JSON.stringify(cams, null, 1));
total += cams.length; console.log(AREA, V, cams.length, 'pictures');
}
console.log(V, total, 'pictures; errors', errs.length); await browser.close(); process.exit(0);
