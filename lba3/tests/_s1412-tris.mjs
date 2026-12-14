// SMALL-1412 probe (not committed): Citadel's view triangles per drawn object, two queries compared (props613's spots).
import { launch, open } from './lib/boot.mjs';
import fs from 'node:fs';
const fx = (f) => JSON.parse(fs.readFileSync('tests/fixtures/campaign/' + f + '.save.json', 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const NEW = '&dress139=old&nature142=old&vehicles141=old&props138b=old';
const SIDES = (process.env.SIDES || `&props613=old|${NEW}|${NEW}|${NEW}&props135=old`).split('|');
const spots0 = [[-44.6, 11.2, Math.PI], [-43.2, 35.2, Math.PI], [-62.6, 11, Math.PI / 2]];
const res = [];
for (const q of SIDES) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + q);
  await ev(() => { const G = game; G.settings.quality = 'balanced'; G.settings.qualityAuto = false; G.applySettings(); });
  await ev((v) => localStorage.setItem('lba3_save_v1', v), fx('base-03'));
  await ev(async () => { const G = game; G.testFreeze = false; G.startContinue(); const t0 = performance.now();
    while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 300000) { await new Promise((r) => setTimeout(r, 100)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE'); }
    G.testFreeze = true; P.settle(); });
  const r = await ev(async (spots0) => {
    const G = game, M = await import('/src/game/props613.js'), R = G.renderer.renderer; M.HANDS613.off = true;
    const c = G.regions.centreOf('citadel') || { x: 0, z: 0 };
    for (const n of G.npcs || []) { const o = n.rig?.root; if (o) o.visible = false; }
    G.scene.traverse((o) => { if (o.isGroup && /^dog-/.test(o.name)) o.visible = false; });
    const spots = spots0.concat([[35, 0], [0, 35], [-35, 0], [0, -35]].map(([dx, dz]) => [c.x + dx, c.z + dz, Math.atan2(-dx, -dz)]));
    const name = (o) => { const q = []; for (let i = 0; i < 4 && o; i++) { q.push(o.name || o.type); o = o.parent; } return q.join('<'); };
    const per = [];
    for (const [x, z, a] of spots) {
      G.exitRoom({ x, z, a }, true, true); G.camRig.snap(); G.step(1.2); P.settle(); G.step(0.6); G.camRig.snap(); G.step(0.1);
      let map = null, last = null;
      const orig = R.renderBufferDirect.bind(R);
      for (let i = 0; i < 12; i++) {
        const m = new Map(); let tot = 0;
        R.renderBufferDirect = (cam, scene, geo, mat, obj, grp) => {
          if (scene && (obj.isMesh || obj.isBatchedMesh)) { let n = 0;
            if (obj.isBatchedMesh && obj._multiDrawCounts) { for (let i = 0; i < obj._multiDrawCount; i++) n += obj._multiDrawCounts[i]; }
            else { const all = geo.index ? geo.index.count : geo.attributes.position?.count || 0; n = Math.min(all, geo.drawRange.count); if (grp) n = Math.min(n, grp.count); if (obj.isInstancedMesh) n *= obj.count; else if (geo.isInstancedBufferGeometry) n *= geo.instanceCount; }
            let k = name(obj) + '|' + (mat.name || mat.type);
            if (obj.name === 'drawBatch') { let mem = []; for (const A of G.drawBatch.areas.values()) for (const C of A.cells.values()) if (C.mesh === obj) mem = C.list.map((M) => name(M.o) + ':' + Math.round(((M.o.geometry.index ? M.o.geometry.index.count : M.o.geometry.attributes.position.count) / 3))); k += '{' + mem.length + '}'; obj.__mem = mem; }
            m.set(k, (m.get(k) || 0) + n / 3); tot += n / 3; }
          return orig(cam, scene, geo, mat, obj, grp); };
        G.perf.beginFrame(); G.frame(1 / 30, true);
        const kk = Math.round(tot); if (kk === last) { map = m; break; } last = kk; map = m;
      }
      R.renderBufferDirect = orig;
      per.push(Object.fromEntries([...map].map(([k, v]) => [k, Math.round(v)])));
    }
    // and the batches' members (for diffs)
    const mem = {}; G.scene.traverse((o) => { if (o.__mem) mem[name(o) + '#' + o.id] = o.__mem; });
    return { per, mem };
  }, spots0);
  res.push(r); await browser.close();
}
fs.writeFileSync('/tmp/claude-0/s/888425856832/scratchpad/tris.json', JSON.stringify(res));
const tot = (m) => Object.values(m).reduce((x, y) => x + y, 0);
console.log('SIDES', JSON.stringify(SIDES));
console.log('TOTALS per side (sum over spots):', res.map((r) => r.per.reduce((a, m) => a + tot(m), 0)));
for (let j = 0; j < res.length; j++) { if (j === 1) continue; const A = res[1], B = res[j];
  console.log(`--- side ${j} minus side 1 (new)`);
  for (let s = 0; s < A.per.length; s++) {
    const a = A.per[s], b = B.per[s], keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    const d = tot(b) - tot(a); if (!d) continue; console.log('SPOT', s, 'diff', d);
    for (const k of keys) if ((a[k] || 0) !== (b[k] || 0)) console.log('   ', (b[k] || 0) - (a[k] || 0), k.slice(0, 200), a[k] || 0, '->', b[k] || 0);
  } }
