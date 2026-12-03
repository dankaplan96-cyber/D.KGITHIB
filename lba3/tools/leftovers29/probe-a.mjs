// LEFTOVERS-29 probe A (not a test: reads only, prints JSON): P148's report under a hand-picked quality; P155's
// zero-length vertex normals in every built mesh; the two isle path faults' surroundings (kerbs, the kerb builder's
// reasons, colliders). SERVE=1 node tools/leftovers29/probe-a.mjs
import { launch, open, menu } from '../../tests/lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine');
await menu(page, 'new');
await page.addScriptTag({ path: fileURLToPath(new URL('../../tests/lib/pathends.js', import.meta.url)) });
const out = {};
// ---- P148
out.p148 = await ev(() => {
  const G = game, s = G.settings, r = {};
  r.auto = G.autoQ.report().slice(0, 2);
  s.qualityAuto = false; s.quality = 'medium'; G.applyGraphics(); G.step(0.1); G.renderer.render();
  r.medium = G.autoQ.report().slice(0, 2);
  s.quality = 'low'; G.applyGraphics(); G.step(0.1); G.renderer.render();
  r.low = G.autoQ.report().slice(0, 2);
  s.qualityAuto = true; G.applyGraphics(); G.step(0.1);
  return r;
});
console.log('P148', JSON.stringify(out.p148, null, 1));
// ---- the isles (built with the kerb builder's reasons recorded)
out.isles = await ev(() => {
  globalThis.__kerb140 = [];
  for (const id of ['isle_knartas', 'isle_platform']) game.regions.buildGroup(id, 'probe');
  const P = game.physics, K = [];
  game.scene.traverse((o) => { if (o.isInstancedMesh && /kerb/i.test(o.name || '')) { const m = new o.matrixWorld.constructor(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); m.premultiply(o.matrixWorld); K.push([m.elements[12], m.elements[14]]); } } });
  const spots = [['EDGE isle_knartas', 2222.2, 1756.0], ['PATCH isle_platform', 3914.7, 1812.6]];
  return spots.map(([what, x, z]) => {
    const cols = [];
    for (let dx = -3; dx <= 3; dx += 1.5) for (let dz = -3; dz <= 3; dz += 1.5) for (const c of P.near(x + dx, z + dz)) if (!cols.includes(c)) cols.push(c);
    const gy = P.terrain.heightAt(x, z);
    return { what, x, z, gy: +gy.toFixed(2),
      kerbs: K.filter(([a, b]) => Math.hypot(a - x, b - z) < 3).map(([a, b]) => [+a.toFixed(2), +b.toFixed(2)]),
      why: globalThis.__kerb140.filter(([a, b]) => Math.hypot(a - x, b - z) < 3),
      cols: cols.filter((c) => Math.hypot(c.x - x, c.z - z) < 5 + (c.hw || c.r || 0)).map((c) => { const o = {}; for (const [k, v] of Object.entries(c)) if (typeof v !== 'object' && typeof v !== 'function') o[k] = typeof v === 'number' ? +v.toFixed(2) : v; o.topOverGround = +(c.top - gy).toFixed(2); return o; }),
      ground: [-2, -1, 0, 1, 2].map((d) => [-2, -1, 0, 1, 2].map((e) => +P.groundAt(x + d, z + e, gy + 2).toFixed(2))) };
  });
});
console.log('ISLES', JSON.stringify(out.isles, null, 1));
// ---- P155: zero-length normals in every mesh built now (Citadel at a new game, the two isles)
out.normals = await ev(() => {
  const res = [], v = new (game.camera.position.constructor)();
  game.scene.traverse((o) => {
    if (!o.isMesh || !o.geometry?.attributes?.normal) return;
    const N = o.geometry.attributes.normal, Pp = o.geometry.attributes.position, bad = [];
    for (let i = 0; i < N.count; i++) { const l = Math.hypot(N.getX(i), N.getY(i), N.getZ(i)); if (!(l > 1e-4)) bad.push(i); }
    if (!bad.length) return;
    o.updateWorldMatrix(true, false);
    const pts = bad.slice(0, 8).map((i) => { v.fromBufferAttribute(Pp, i); if (!o.isInstancedMesh) v.applyMatrix4(o.matrixWorld); return [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)]; });
    const mats = (Array.isArray(o.material) ? o.material : [o.material]).map((m) => m.name || m.type);
    res.push({ name: o.name, type: o.type, inst: !!o.isInstancedMesh, mats, count: bad.length, of: N.count, geom: o.geometry.name || o.geometry.type, ud: Object.keys(o.userData || {}).slice(0, 6), pts });
  });
  return res;
});
console.log('NORMALS', JSON.stringify(out.normals, null, 1));
await browser.close();
