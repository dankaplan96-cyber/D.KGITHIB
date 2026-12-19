// LEFTOVERS-29 probe B (reads only): the triangles round the zero-length normals of a few meshes (the stone trim by
// Citadel's west wall, one small 48-vertex piece, a statue), with their parents, for finding the builder.
// SERVE=1 node tools/leftovers29/probe-b.mjs
import { launch, open, menu } from '../../tests/lib/boot.mjs';
const { browser, page } = await launch({ width: 960, height: 540 });
await open(page, '?nocine');
await menu(page, 'new');
const r = await page.evaluate(() => {
  const out = [], V = game.camera.position.constructor;
  const a = new V(), b = new V(), c = new V(), e1 = new V(), e2 = new V();
  let small = 0, kinds = {};
  game.scene.traverse((o) => {
    if (!o.isMesh || !o.geometry?.attributes?.normal) return;
    const g = o.geometry, N = g.attributes.normal, P = g.attributes.position, I = g.index;
    const bad = new Set(); for (let i = 0; i < N.count; i++) if (!(Math.hypot(N.getX(i), N.getY(i), N.getZ(i)) > 1e-4)) bad.add(i);
    if (!bad.size) return;
    o.updateWorldMatrix(true, false);
    const w = new V(); w.fromBufferAttribute(P, [...bad][0]).applyMatrix4(o.matrixWorld);
    const trim = Math.abs(w.x + 66) < 1 && Math.abs(w.z + 4) < 3;
    const k = `${N.count}/${bad.size}/${g.type}/${I ? 'idx' : 'flat'}/${Object.keys(g.attributes).join(',')}`; kinds[k] = (kinds[k] || 0) + 1;
    if (!trim && !(N.count === 48 && small++ < 1) && !(o.name === 'statue figures')) return;
    const tris = [], n = I ? I.count / 3 : P.count / 3;
    for (let t = 0; t < n; t++) {
      const ia = I ? I.getX(3 * t) : 3 * t, ib = I ? I.getX(3 * t + 1) : 3 * t + 1, ic = I ? I.getX(3 * t + 2) : 3 * t + 2;
      if (!bad.has(ia) && !bad.has(ib) && !bad.has(ic)) continue;
      a.fromBufferAttribute(P, ia); b.fromBufferAttribute(P, ib); c.fromBufferAttribute(P, ic);
      const area = e1.subVectors(b, a).cross(e2.subVectors(c, a)).length() / 2;
      tris.push({ t, v: [ia, ib, ic].map((i) => [i, bad.has(i) ? 0 : 1, +P.getX(i).toFixed(3), +P.getY(i).toFixed(3), +P.getZ(i).toFixed(3), +N.getX(i).toFixed(2), +N.getY(i).toFixed(2), +N.getZ(i).toFixed(2)]), area: +area.toExponential(2) });
      if (tris.length > 12) break;
    }
    const chain = []; for (let p = o; p; p = p.parent) chain.push((p.name || p.type) + (p.userData?.tag ? '#' + p.userData.tag : ''));
    out.push({ name: o.name, chain: chain.slice(0, 6), ud: JSON.stringify(o.userData).slice(0, 200), gud: JSON.stringify(g.userData).slice(0, 200), count: N.count, bad: bad.size, attrs: Object.keys(g.attributes), idx: !!I, tris });
  });
  return { out, kinds };
});
console.log(JSON.stringify(r, null, 1));
await browser.close();
