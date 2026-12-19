// NOTCH-613 (docs/lba-maturity/NOTCH-613.md): a picture of each judged spot, as the game draws it, Twinsen beside it.
// QS='&notch613=old' for the old places; OUT=<dir> (default captures/notch613/new or /old). COLS=1: the solids round the
// spot drawn as outlines at their tops (white; the unseen fills orange), for judging. SPOTS='[[name, area, x, z, y, a]]'
// replaces the list. Pictures for review, not judged here. Evidence: automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
const { check, done } = checker();
const QS = process.env.QS || '', OUT = process.env.OUT || `captures/notch613/${/notch613=old/.test(QS) ? 'old' : 'new'}`;
fs.mkdirSync(OUT, { recursive: true });
// [name, area, x, z, the height to stand at (a floor near it), the heading]
// (with TOP=m the picture looks down at x, z and Twinsen stands 3 m south of it)
const SPOTS = process.env.SPOTS ? JSON.parse(process.env.SPOTS) : [
  ['well-ledge-n', 'well', 1078.3, -6.2, 0.45, 3.1], ['well-ledge-s', 'well', 1078.2, 5.2, 0.45, 0], ['well-rock', 'well', 1081.5, -5.6, 0, 3.1],
  ['well-north', 'well', 1099.8, -6.0, 0, 3.1], ['workshop-stand', 'workshop', 1503.2, -0.3, 0, 3.1], ['workshop-stool', 'workshop', 1497.4, 2.3, 0, 3.1],
  ['lighttop-rail', 'lighttop', 1601.2, -1.2, 0, 3.1], ['c3deep-barrels', 'c3deep', 1909.8, -1.9, 0, 3.1], ['school-chest', 'school', 5608.2, -11.6, 1.2, 3.1],
  ['school-posts', 'school', 5601.5, -8.3, 2, 3.1], ['nell-stand', 'nellhouse', 7797.0, -4.6, 0, 3.1],
  ['otr-3-59', 'ih_otringal_3_m59', 10552.4, -802.2, 0, 3.1], ['otr-52-60', 'ih_otringal_52_m60', 10952.0, -802.4, 0, 3.1], ['kna-44-37', 'ih_knartas_44_37', 10652.6, -947.9, 0, 3.1],
  ['arches-rail', 'bl_arches', 2995.7, -3802.7, 2.8, 3.1], ['platform-post', 'isle_platform', 3910.0, 1788.3, 2.72, 3.1], ['knartas-rocks', 'isle_knartas', 2255.0, 1813.3, 2.9, 3.1],
  ['otringal-post', 'isle_otringal', 1918.4, 1846.0, 4.41, 3.1], ['citadel-depot-rail', 'citadel', -82.8, -81.3, 13.77, 3.1],
  ['citadel-lamp-barrel', 'citadel', -46.8, 12.7, 2.3, 3.1], ['store-south', 'asylum', 6979.5, 21.0, 0.43, 3.1],
];
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + QS);
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await ev(() => { game.testFreeze = true; game.step(0.5); P.settle(); });
let last = null, n = 0;
for (const [name, area, x, z, y, a] of SPOTS) {
  if (process.env.ONLY && !process.env.ONLY.split(',').includes(area)) continue;
  if (area !== last) {
    if (area === 'citadel') await ev(() => { if (game.room) game.exitRoom({ x: game.world.well.x + 4, z: game.world.well.z + 4 }, true, true); });
    else { await ev((id) => game.regions.buildAsync([id], 'notch613'), area); await ev((id) => { game.enterRoom(id, null, true, true); game.doorCool = 999; }, area); }
    last = area;
  }
  const at = await ev(async ([x, z, y, a, cols, top]) => { const H = game.hero, PH = game.physics, gy = PH.groundAt(x, z, (y ?? PH.terrain.heightAt(x, z)) + 0.6);
    H.pos.set(x, gy, z); H.prevPos.copy(H.pos); H.angle = a; H.resetMotion(); H.vy = 0; H.onGround = true; game.doorCool = 999;
    const blocked = PH.blockedAt(x, z, gy, H.radius);
    const scene = game.scene;
    if (window.__n613g) { window.__n613g.parent?.remove(window.__n613g); window.__n613g = null; }
    if (cols && scene) {
      window.__THREE ??= await import('three');
      const T = H.pos.constructor;
      const pts = [[], []];
      for (const c of PH.colliders) {
        if (!c.enabled || c.stair || Math.hypot(c.x - x, c.z - z) > 4 + (c.bound || c.r || 0) || c.top > gy + 6 || c.top < gy - 0.3 || (c.type === 'box' && c.hw > 6 && c.hd > 6)) continue;
        const ring = [];
        if (c.type === 'cyl') for (let i = 0; i <= 24; i++) { const t = i / 24 * Math.PI * 2; ring.push([c.x + Math.sin(t) * c.r, c.z + Math.cos(t) * c.r]); }
        else for (const [i, j] of [[1, 1], [1, -1], [-1, -1], [-1, 1], [1, 1]]) ring.push([c.x + i * c.hw * c.cos + j * c.hd * c.sin, c.z - i * c.hw * c.sin + j * c.hd * c.cos]);
        const ty = Math.min(c.top, gy + 1.2) + 0.02, L = pts[c.fill ? 1 : 0];
        for (let i = 0; i + 1 < ring.length; i++) L.push(new T(ring[i][0], ty, ring[i][1]), new T(ring[i + 1][0], ty, ring[i + 1][1]), new T(ring[i][0], gy + 0.03, ring[i][1]), new T(ring[i + 1][0], gy + 0.03, ring[i + 1][1]));
      }
      const THREE = window.__THREE;
      if (THREE) {
        const g = new THREE.Group();
        for (const [k, P] of pts.entries()) { if (!P.length) continue; const geo = new THREE.BufferGeometry().setFromPoints(P); g.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: k ? '#ff8a20' : '#ffffff', depthTest: false, transparent: true }))); }
        g.renderOrder = 999; scene.add(g); window.__n613g = g;
      }
    }
    game.camRig?.snap?.(); for (let i = 0; i < 4; i++) game.step(0.4); H.angle = a; game.step(0.05);
    // (TOP=m: a look down at the spot from m metres up, for judging; not the game's view)
    if (top) { H.pos.z += 3; H.prevPos.copy(H.pos); game.step(0.02); }
    if (top) { const cam = game.camera; cam.fov = 50; cam.zoom = 1; cam.near = 0.1; cam.updateProjectionMatrix(); cam.position.set(x + 0.01, gy + top, z + top * 0.35); cam.lookAt(x, gy, z); cam.updateMatrixWorld(); }
    game.renderer.render();
    return { y: gy, blocked, room: game.room?.id ?? 'citadel', three: !!window.__THREE }; }, [x, z, y, a, !!process.env.COLS, +process.env.TOP || 0]);
  await page.screenshot({ path: `${OUT}/${name}.jpg`, type: 'jpeg', quality: 80 });
  check(`${name}: in ${area}`, at.room === area, at); if (at.blocked) console.log(`  (note: ${name}: the stand spot is inside a solid here; the picture is still taken)`); n++;
  if (process.env.COLS && !at.three) console.log('  (no THREE on window: outlines not drawn)');
}
console.log(`${n} pictures in ${OUT}`);
await browser.close();
done();
