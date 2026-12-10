// #68 stage 7b: where a heading's draws and triangles come from, by taking things away one at a time (as played: the free
// orbit of tools/p68-s6-played.mjs, Twinsen standing, the people and the kits in first). For each place and heading:
// everything; then each part of the island hidden in turn (the island group's children and the meshes of its merged
// groups by material), the people hidden, and the island's shadows off. The difference is what that part costs there.
//   SERVE=1 [QS='&p68s7b=old'] [SPOTS='windmill:4,lookout:2'] node tools/p68-s7b-cost.mjs [OUT=captures/p68-s7b/cost.json]
// Automated runtime only (SwiftShader).
import { launch, open, menu } from '../tests/lib/boot.mjs';
import { writeFileSync } from 'node:fs';
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qv: 4, v: 2, fps: 'auto', camDist: 'far', camDistV2: 1, camDistV3: 1 })); } catch {} });
await open(page, '?nocine&principal68=1' + (process.env.QS || ''));
await menu(page, 'new');
const PLACES = { pier: [-6, 86], quay: [-8, 72], street: [-6, 52], tavern: [2, 26], green: [-48, 27], terrace: [-18, -4], library: [-92, -22], market: [44, 12], east: [74, 46], windmill: [-90, 54], bandstand: [46, 44], lookout: [-112, 10] };
const want = (process.env.SPOTS || 'windmill:*,lookout:*,library:*,street:*,terrace:*').split(',').map((s) => s.split(':'));
const out = await page.evaluate(async ({ want, PLACES }) => {
  const G = game, R = G.renderer.renderer, res = {};
  G.testFreeze = true; G.settings.qualityAuto = false; G.applySettings?.(); G.renderer.setAutoRes?.(false);
  G.regions.ensure('p68', 'probe'); G.enterRoom('p68', null, true, true); for (let i = 0; i < 60; i++) G.step(0.05);
  const Rg = G.room; const kits = () => { let k = false; Rg.group.traverse((m) => { if (m.name === 'p68kits') k = true; }); return k; };
  for (let k = 0; k < 180 && !(Rg.p68s3?.ready?.() && kits()); k++) { await new Promise((r) => setTimeout(r, 1000)); G.step(0.1); }
  await new Promise((r) => setTimeout(r, 2000)); for (let i = 0; i < 100; i++) G.step(0.1);
  const C = G.camRig;
  const shot = () => { R.info.autoReset = false; R.info.reset(); G.renderer.render(); const r = [R.info.render.calls, R.info.render.triangles]; R.info.autoReset = true; return r; };
  const at = (x, z, k) => { G.hero.pos.set(5200 + x, G.physics.groundAt(5200 + x, -2400 + z, 12), -2400 + z); G.hero.prevPos.copy(G.hero.pos); G.doorCool = 999;
    C.setMode('free'); C.view = 0; C.pitch = 0.42; C.idleT = 0; C.yaw = k * Math.PI / 4; C.snap?.(); for (let i = 0; i < 24; i++) { C.yaw = k * Math.PI / 4; G.step(1 / 30); } };
  // the parts: the island group's children by name, and inside each merged group its meshes by material
  const parts = [];
  const nm = (o) => o.name || o.type;
  for (const c of Rg.group.children) {
    const meshes = []; c.traverse((m) => { if (m.isMesh) meshes.push(m); });
    if (meshes.length > 6) { const by = {}; for (const m of meshes) { const k = nm(c) + ' / ' + (m.material?.name || ('#' + (m.material?.color?.getHexString?.() || ''))) + (m.castShadow ? ' [sh]' : '') + (m.isInstancedMesh ? ' [inst]' : ''); (by[k] ||= []).push(m); } for (const [k, l] of Object.entries(by)) parts.push([k, l]); }
    else parts.push([nm(c) + (c.isMesh ? ' (' + (c.material?.name || '') + ')' : ''), [c]]);
  }
  const npcs = () => G.npcs.filter((n) => n.def.area === 'p68').flatMap((n) => [n.rig?.root, n.shadow]).filter(Boolean);
  for (const [spot, hd] of want) {
    const [x, z] = PLACES[spot]; const heads = hd === '*' ? [0, 1, 2, 3, 4, 5, 6, 7] : [+hd];
    for (const k of heads) {
      at(x, z, k); const base = shot(), row = { base, parts: [] };
      for (const [name, list] of parts) { const v = list.map((o) => o.visible); list.forEach((o) => { o.visible = false; }); const r = shot(); list.forEach((o, i) => { o.visible = v[i]; }); const d = [base[0] - r[0], Math.round((base[1] - r[1]) / 1000)]; if (d[0] || d[1]) row.parts.push([name, ...d]); }
      { const l = npcs(), v = l.map((o) => o.visible); l.forEach((o) => { o.visible = false; }); const r = shot(); l.forEach((o, i) => { o.visible = v[i]; }); row.parts.push(['(the people)', base[0] - r[0], Math.round((base[1] - r[1]) / 1000)]); }
      { const l = []; Rg.group.traverse((m) => { if (m.isMesh && m.castShadow) l.push(m); }); l.forEach((m) => { m.castShadow = false; }); const r = shot(); l.forEach((m) => { m.castShadow = true; }); row.parts.push(["(the island's shadows)", base[0] - r[0], Math.round((base[1] - r[1]) / 1000)]); }
      row.parts.sort((a, b) => b[2] - a[2]); row.base = [base[0], Math.round(base[1] / 1000)];
      res[spot + ':' + k] = row;
    }
  }
  return res;
}, { want, PLACES });
for (const [k, v] of Object.entries(out)) { console.log(k, 'draws', v.base[0], 'ktris', v.base[1]); for (const p of v.parts.slice(0, +(process.env.TOP || 14))) console.log('   ', String(p[1]).padStart(4), String(p[2]).padStart(5) + 'k', p[0]); }
if (process.env.OUT) writeFileSync(process.env.OUT, JSON.stringify(out, null, 1));
console.log('errors', errs.length, errs.slice(0, 3));
await browser.close(); process.exit(0);
