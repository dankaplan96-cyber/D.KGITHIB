// STAIRFLICKER-1712 (the owner 17.12, a photo of the stair up the Zeelich lift terrace in chapter 3: "the stairs' lines
// flicker"): counts, round that stair, the drawn faces that lie in one plane over one another — two upward faces of
// different triangles at one height (within 2 mm) whose footprints overlap by more than 4 cm². Such pairs fight for each
// pixel as the camera moves. With ?stairflicker1712=new (the default) and =old for comparison. No picture is taken.
// Automated runtime only (SwiftShader). SERVE=1 node tests/zfight1712.mjs
import { launch, open, menu, checker, URL0 } from './lib/boot.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const fixture = (n) => { const st = JSON.parse(fs.readFileSync(`tests/fixtures/campaign/${n}.save.json`, 'utf8')); for (const o of st.origins || []) o.origin = new URL(URL0).origin; return st; };
const scan = async (q) => {
  const b = await launch({ storageState: fixture('new-05') });
  await open(b.page, '?nocine' + q); await menu(b.page, 'continue'); await b.page.evaluate(() => { P.settle(); });
  await b.page.addScriptTag({ path: fileURLToPath(new URL('./lib/zpolish.js', import.meta.url)) });
  const r = await b.page.evaluate(() => {
    const G = game, L = ZP.L(), a = L.spots.stairFoot, c = L.spots.stairTop;
    const box = { x0: Math.min(a.x, c.x) - 1.5, x1: Math.max(a.x, c.x) + 1.5, z0: Math.min(a.z, c.z) - 1.5, z1: Math.max(a.z, c.z) + 1.5 };
    const V = G.hero.pos.constructor, p = [new V(), new V(), new V()], e1 = new V(), e2 = new V(), n = new V();
    const tris = [];
    G.scene.updateMatrixWorld(true);
    G.scene.traverse((o) => {
      if (!o.isMesh || !o.visible || o.isSkinnedMesh || !o.geometry?.attributes?.position || !(o.layers.mask & G.camera.layers.mask)) return;   // (a mesh drawn through a batch is kept on no layer the camera sees)
      for (let q = o.parent; q; q = q.parent) if (!q.visible) return;
      const g = o.geometry, P0 = g.attributes.position, I = g.index, nT = (I ? I.count : P0.count) / 3, mats = [].concat(o.material);
      if (mats.every((m) => m.transparent && m.opacity < 0.99)) return;
      const insts = o.isInstancedMesh ? o.count : 1, M = new o.matrixWorld.constructor(), IM = new o.matrixWorld.constructor();
      for (let k = 0; k < insts; k++) {
        if (o.isInstancedMesh) { o.getMatrixAt(k, IM); M.multiplyMatrices(o.matrixWorld, IM); } else M.copy(o.matrixWorld);
        for (let t = 0; t < nT; t++) {
          for (let j = 0; j < 3; j++) { const vi = I ? I.getX(t * 3 + j) : t * 3 + j; p[j].fromBufferAttribute(P0, vi).applyMatrix4(M); }
          const minx = Math.min(p[0].x, p[1].x, p[2].x), maxx = Math.max(p[0].x, p[1].x, p[2].x), minz = Math.min(p[0].z, p[1].z, p[2].z), maxz = Math.max(p[0].z, p[1].z, p[2].z);
          if (maxx < box.x0 || minx > box.x1 || maxz < box.z0 || minz > box.z1) continue;
          e1.subVectors(p[1], p[0]); e2.subVectors(p[2], p[0]); n.crossVectors(e1, e2); const ar = n.length() / 2; if (ar < 1e-4) continue; n.normalize();
          if (n.y < 0.999 || Math.max(p[0].y, p[1].y, p[2].y) - Math.min(p[0].y, p[1].y, p[2].y) > 0.002) continue;
          tris.push({ pts: [[p[0].x, p[0].z], [p[1].x, p[1].z], [p[2].x, p[2].z]], y: p[0].y, minx, maxx, minz, maxz, o: o.uuid + ':' + k, name: (o.name || o.parent?.name || '') + '|' + [].concat(o.material)[0]?.name + '|' + (o.material?.map?.name || ''), info: { L: o.layers.mask, cw: [].concat(o.material).map((m) => [m.visible, m.colorWrite, m.depthWrite, m.depthTest, m.type, m.polygonOffset, m.polygonOffsetFactor]), ro: o.renderOrder, fc: o.frustumCulled, ud: Object.keys(o.userData || {}).join(',') } });
        }
      }
    });
    // the area two triangles share (convex clipping in plan)
    const area = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const [x1, z1] = P[i], [x2, z2] = P[(i + 1) % P.length]; s += x1 * z2 - x2 * z1; } return s / 2; };
    const overlap = (A, B) => {
      let out = area(A) < 0 ? [...A].reverse() : A; const C = area(B) < 0 ? [...B].reverse() : B;
      for (let i = 0; i < C.length && out.length; i++) {
        const [ax, az] = C[i], [bx, bz] = C[(i + 1) % C.length], side = ([x, z]) => (bx - ax) * (z - az) - (bz - az) * (x - ax), inp = out; out = [];
        for (let j = 0; j < inp.length; j++) {
          const P1 = inp[j], P2 = inp[(j + 1) % inp.length], s1 = side(P1), s2 = side(P2);
          if (s1 >= 0) out.push(P1);
          if ((s1 >= 0) !== (s2 >= 0)) { const t = s1 / (s1 - s2); out.push([P1[0] + (P2[0] - P1[0]) * t, P1[1] + (P2[1] - P1[1]) * t]); }
        }
      }
      return out.length >= 3 ? Math.abs(area(out)) : 0;
    };
    // pairs: one height (2 mm), footprints' boxes overlapping > 4 cm² (two triangles of one quad share an edge, not an area: their shared area, clipped, is ~0)
    tris.sort((u, v) => u.y - v.y);
    const pairs = [];
    for (let i = 0; i < tris.length; i++) for (let j = i + 1; j < tris.length && tris[j].y - tris[i].y < 0.002; j++) {
      const A = tris[i], B = tris[j];
      const ox = Math.min(A.maxx, B.maxx) - Math.max(A.minx, B.minx), oz = Math.min(A.maxz, B.maxz) - Math.max(A.minz, B.minz);
      if (ox > 0.02 && oz > 0.02 && ox * oz > 0.0004 && overlap(A.pts, B.pts) > 0.0004) pairs.push({ ia: A.info, ib: B.info, y: +A.y.toFixed(3), at: [+((Math.max(A.minx, B.minx) + Math.min(A.maxx, B.maxx)) / 2).toFixed(2), +((Math.max(A.minz, B.minz) + Math.min(A.maxz, B.maxz)) / 2).toFixed(2)], a: A.name, b: B.name });
    }
    // only the stair's own band (between its foot and its head, across its width)
    const onStair = pairs.filter((q) => q.at[0] >= Math.min(a.x, c.x) - 0.6 && q.at[0] <= Math.max(a.x, c.x) + 0.6);
    const by = {}; for (const q of onStair) { const k = q.y + ' ' + q.a + '/' + q.b; by[k] = (by[k] || 0) + 1; }
    return { tris: tris.length, pairs: pairs.length, onStair: onStair.length, by, sample: onStair.slice(0, 6), foot: [+a.x.toFixed(1), +a.z.toFixed(1)], top: [+c.x.toFixed(1), +c.z.toFixed(1)] };
  });
  await b.browser.close();
  return r;
};
const { check, done } = checker({ info: 'always' });
const NEW = await scan('');
console.log('INFO new', JSON.stringify(NEW));
const OLD = await scan('&stairflicker1712=old');
console.log('INFO old', JSON.stringify(OLD));
check('the Zeelich lift stair\'s faces were found', NEW.tris > 20, NEW.tris);
check('no two upward faces of the Zeelich lift stair lie one over the other in one plane (they flicker)', NEW.onStair === 0, NEW.sample);
const fails = done();
process.exit(fails ? 1 : 0);
