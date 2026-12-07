// #68 stage 6: where the island's draws and triangles go, from the quay (the heaviest played view) and from the overview.
// Each visible mesh in the frustum, grouped by its top group under the scene and whether it casts a shadow.
//   SERVE=1 node tools/p68-s6-profile.mjs      QS='&p68s6=old' for the state before. Automated runtime only (SwiftShader).
import { launch, open, menu } from '../tests/lib/boot.mjs';
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qv: 4, v: 2, fps: 'auto', camDist: 'far', camDistV2: 1, camDistV3: 1 })); } catch {} });
await open(page, '?nocine&principal68=1' + (process.env.QS || ''));
await menu(page, 'new');
const out = await page.evaluate(async () => {
  const G = game; G.testFreeze = true; G.regions.ensure('p68', 'probe'); G.enterRoom('p68', null, true, true);
  for (let i = 0; i < 60; i++) G.step(0.05);
  await new Promise((r) => setTimeout(r, 5000)); for (let i = 0; i < 60; i++) G.step(0.05);
  const T = await import('three'), R = G.renderer.renderer, C = G.camera, res = {};
  const view = (name, cam, look) => {
    C.position.set(5200 + cam[0], cam[1], -2400 + cam[2]); C.lookAt(5200 + look[0], look[1], -2400 + look[2]); C.updateMatrixWorld(); C.updateProjectionMatrix?.();
    R.info.autoReset = false; R.info.reset(); G.renderer.render(); const tot = { calls: R.info.render.calls, tris: R.info.render.triangles }; R.info.autoReset = true;
    const F = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(C.projectionMatrix, C.matrixWorldInverse)), g = {}, S = new T.Sphere();
    G.scene.traverseVisible((m) => {
      if (!m.isMesh && !m.isSkinnedMesh) return;
      let vis = true; if (m.frustumCulled !== false) { const geo = m.geometry; if (!geo.boundingSphere) geo.computeBoundingSphere(); S.copy(m.boundingSphere || geo.boundingSphere).applyMatrix4(m.matrixWorld); vis = F.intersectsSphere(S); }
      if (!vis) return;
      let p = m, top = m; while (p.parent && p.parent !== G.scene) { top = p.parent; p = p.parent; }
      let sub = m; while (sub.parent && sub.parent !== top) sub = sub.parent;
      const M = m.material, md = sub.name === 'p68s1' || top.type === 'Group' ? ' {' + (M.vertexColors ? 'vc ' : '') + (M.map?.name || M.map?.source?.data?.src?.split('/').pop() || (M.map ? 'tex' : '#' + (M.color?.getHexString?.() || ''))) + (M.userData?.rm ? ' twin' : '') + '}' : '';
      const key = (top.name || top.type) + ' / ' + (sub === m ? (m.name || m.material?.name || 'mesh') : (sub.name || sub.type)) + md + (m.castShadow ? ' [sh]' : '');
      const tris = Math.round((m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3) * (m.isInstancedMesh ? m.count : 1);
      const e = (g[key] ||= { n: 0, tris: 0 }); e.n++; e.tris += tris;
    });
    res[name] = { tot, groups: Object.entries(g).sort((a, b) => b[1].tris - a[1].tris).slice(0, 28).map(([k, v]) => `${v.n} x ${Math.round(v.tris / 1000)}k  ${k}`), meshes: Object.values(g).reduce((a, v) => a + v.n, 0), tris: Object.values(g).reduce((a, v) => a + v.tris, 0) };
  };
  view('overview', [-10, 62, 118], [-10, 0, -8]); 
  return res;
});
console.log(JSON.stringify(out, null, 1)); console.log('errors', errs.length);
await browser.close(); process.exit(0);
