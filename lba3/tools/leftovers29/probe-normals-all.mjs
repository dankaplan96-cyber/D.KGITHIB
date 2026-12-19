// LEFTOVERS-29 / P155 probe (reads only): every region group built (outdoor areas, the isles, every room), then the
// triangles that can be drawn (area > 0) with a zero-length vertex normal, per mesh with its parents and area range.
// SERVE=1 node tools/leftovers29/probe-normals-all.mjs
import { launch, open, menu } from '../../tests/lib/boot.mjs';
const { browser, page } = await launch({ width: 640, height: 360 });
await open(page, '?nocine');
await menu(page, 'new');
const r = await page.evaluate(() => {
  const R = game.regions, built = [], failed = [];
  for (const [id] of R.groups) { try { R.buildGroup(id, 'probe'); built.push(id); } catch (e) { failed.push(id + ': ' + e.message.slice(0, 60)); } }
  const V = game.camera.position.constructor, A = new V(), B = new V(), C = new V(), E = new V(), F = new V();
  const list = []; let total = 0, meshes = 0;
  game.scene.traverse((o) => {
    if (!o.isMesh || !o.geometry?.attributes?.normal) return; meshes++;
    const g = o.geometry, N = g.attributes.normal, P = g.attributes.position, I = g.index, n = I ? I.count / 3 : P.count / 3;
    const z = (i) => !(Math.hypot(N.getX(i), N.getY(i), N.getZ(i)) > 1e-4);
    let mine = 0, amin = Infinity, amax = 0; const at = [];
    for (let t = 0; t < n; t++) {
      const a = I ? I.getX(3 * t) : 3 * t, b = I ? I.getX(3 * t + 1) : 3 * t + 1, c = I ? I.getX(3 * t + 2) : 3 * t + 2;
      if (!z(a) && !z(b) && !z(c)) continue;
      A.fromBufferAttribute(P, a); B.fromBufferAttribute(P, b); C.fromBufferAttribute(P, c);
      const area = E.subVectors(B, A).cross(F.subVectors(C, A)).length() / 2;
      if (area > 0) { mine++; amin = Math.min(amin, area); amax = Math.max(amax, area); if (at.length < 2) { o.updateWorldMatrix(true, false); at.push(A.clone().applyMatrix4(o.matrixWorld).toArray().map((v) => +v.toFixed(2))); } }
    }
    if (!mine) return;
    total += mine;
    const chain = []; for (let p = o; p && chain.length < 5; p = p.parent) chain.push(p.name || p.type);
    list.push({ chain: chain.join(' < '), inst: !!o.isInstancedMesh, idx: !!I, tris: mine, area: [+amin.toExponential(1), +amax.toExponential(1)], at });
  });
  return { built: built.length, failed, meshes, total, list: list.slice(0, 40), more: Math.max(0, list.length - 40) };
});
console.log(JSON.stringify(r, null, 1));
await browser.close();
