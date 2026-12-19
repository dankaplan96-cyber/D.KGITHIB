// NATURE-142 part 2: like-for-like pictures and draw / triangle counts of the swapped pieces, before (?nature142b=old)
// and after, at the same cameras. The after run (V=after) picks the cameras and writes captures/nature142b/cams.json;
// the before run (V=before) reads them. Each view: the draws and triangles of one render (shadow pass included), the
// minimum of three.   SERVE=1 V=after node tools/nature142b-shots.mjs ; SERVE=1 V=before node tools/nature142b-shots.mjs
// Balanced, 1280x720 at deviceScaleFactor 2, frozen. Automated runtime only (SwiftShader). SHOTS=<dir>: the single pictures there.
import fs from 'node:fs';
import { launch, open } from '../tests/lib/boot.mjs';
const V = process.env.V || 'after', D = 'captures/nature142b', OUT = `${process.env.SHOTS || D}/${V}`;
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(D, { recursive: true });
const { browser, page, errs } = await launch({ width: 1280, height: 720, scale: 2 });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qv: 4, v: 2, fps: 'auto', camDist: 'far', camDistV2: 1, camDistV3: 1 })); } catch {} });
await open(page, '?nocine' + (V === 'before' ? '&nature142b=old' : '') + (process.env.QS || ''));
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play', null, { timeout: 600000 });
await ev(() => { const G = game; G.testFreeze = true; G.settings.qualityAuto = false; G.applySettings?.(); G.renderer.setAutoRes?.(false); G.step(0.5); document.querySelectorAll('#hud, .hud, #minimap, .tip, #tips').forEach((e) => { e.style.visibility = 'hidden'; }); });

// the cameras: [id, area, cam x,y,z, look x,y,z, setup] in world coordinates
let cams;
if (V === 'after') {
  cams = await ev(async () => {
    const G = game, out = [];
    await G.regions.buildAsync([G.regions.groupOf('desert')], 'shots');
    const R = G.regions.built('desert'), o = R.group.position, gy = (x, z) => G.physics.groundAt(x, z, 60);
    // shrubs: the shrubs' batch (the 'trees' gpu group), one shrub by the island's middle and one far out, seen from 5 m
    const bm = []; R.group.traverse((m) => { if (m.userData?.gpuGroup === 'trees' && m.isBatchedMesh) bm.push(m); });
    const M = new (await import('three')).Matrix4(), pts = [];
    for (const b of bm) for (let i = 0; i < b.instanceCount; i++) { b.getMatrixAt(i, M); pts.push([M.elements[12] + o.x, M.elements[14] + o.z, M.elements[0]]); }
    const near = (x, z) => pts.reduce((a, p) => (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(a[0] - x, a[1] - z) ? p : a), pts[0]);
    const view = (id, x, z, d, h, a, ly = 0.3) => { const y = gy(x, z); out.push({ id, area: 'desert', cam: [x + Math.sin(a) * d, y + h, z + Math.cos(a) * d], look: [x, y + ly, z] }); };
    const s1 = near(o.x + 20, o.z + 30), s2 = near(o.x - 100, o.z + 90);
    view('desert-shrub-close', s1[0], s1[1], 3.2, 1.6, 0.6);
    view('desert-shrubs-wide', s2[0], s2[1], 14, 6, 2.2);
    view('desert-oasis-palms', R.oasis.x, R.oasis.z, 17, 4.5, 0.4, 3);
    view('desert-plaza-palms', o.x - 68, o.z + 43, 13, 3.5, 1.2, 3);
    view('desert-corral-palms', o.x + 50, o.z - 117, 14, 3.5, 2.6, 3);
    // Ballastra's Water Gardens: the first basin's rafts, each stage
    await G.regions.buildAsync([G.regions.groupOf('bl_gardens')], 'shots');
    const RG = G.regions.built('bl_gardens'); let fg = null; RG.group.traverse((m) => { if (m.name === 'bl_floating0') fg = m; });
    const T = await import('three'), bb = new T.Box3().setFromObject(fg), c = bb.getCenter(new T.Vector3());
    for (const st of [0, 1, 2]) out.push({ id: 'gardens-rafts-stage' + st, area: 'bl_gardens', cam: [c.x + 7, bb.max.y + 4.5, c.z + 8], look: [c.x + 1, bb.min.y + 0.5, c.z + 3], stage: st });
    // Citadel: Zed's two rings, from 2 m
    for (const [i, r] of [[-39.4, 46.6], [-36.6, 23.2]].entries()) { const y = gy(r[0], r[1]); out.push({ id: 'citadel-zedring' + i, area: 'citadel', cam: [r[0] + 1.4, y + 1.3, r[1] + 1.4], look: [r[0], y + 0.05, r[1]] }); }
    return out;
  });
  fs.writeFileSync(`${D}/cams.json`, JSON.stringify(cams, null, 1));
} else cams = JSON.parse(fs.readFileSync(`${D}/cams.json`, 'utf8'));

const results = [];
for (const c of cams) {
  const m = await ev(async (c) => {
    const G = game;
    if (c.area === 'citadel') {
      // (Citadel fetches no nature kit: the rings are swapped once an area that brings it is built, as in play)
      await G.regions.buildAsync([G.regions.groupOf('desert')], 'shots');
      try { const { buildCitadelBits } = await import('/src/game/npcs179world.js'); buildCitadelBits(G); } catch (e) { return { err: String(e) }; }
      if (G.room) G.exitRoom({ x: c.look[0] + 3, z: c.look[2] + 3 }, true, true);
    } else {
      await G.regions.buildAsync([G.regions.groupOf(c.area)], 'shots');
      if (G.room?.id !== c.area) G.enterRoom(c.area, null, true, true);
    }
    for (let i = 0; i < 30; i++) G.step(0.05);
    if (c.stage != null) G.room?.group?.traverse((g) => { const k = /^bl_plants\d+_(\d)$/.exec(g.name); if (k) g.visible = +k[1] === c.stage; });
    const h = G.hero, [px, py, pz] = c.cam, ux = px - c.look[0], uz = pz - c.look[2], L = Math.hypot(ux, uz) || 1, hx = px + ux / L * 2, hz = pz + uz / L * 2;
    h.pos.set(hx, G.physics.groundAt(hx, hz, 60), hz); h.prevPos.copy(h.pos); for (let i = 0; i < 6; i++) G.step(0.05);
    if (h.rig?.root) h.rig.root.visible = false;
    const C = G.camera; C.position.set(px, py, pz); C.lookAt(c.look[0], c.look[1], c.look[2]); C.updateMatrixWorld();
    const r = G.renderer.renderer; let best = null;
    for (let i = 0; i < 3; i++) { r.info.autoReset = false; r.info.reset(); G.renderer.render(); const v = { draws: r.info.render.calls, tris: r.info.render.triangles }; r.info.autoReset = true; if (!best || v.draws < best.draws) best = v; }
    return best;
  }, c);
  await page.waitForTimeout(300); await ev(() => game.renderer.render());
  await page.screenshot({ path: `${OUT}/${c.id}.jpg`, quality: 82, timeout: 600000 });
  results.push({ id: c.id, ...m }); console.log(V, c.id, JSON.stringify(m));
}
const stats = await ev(async () => { const { STATS613 } = await import('/src/game/props613.js'); return Object.fromEntries(Object.entries(STATS613.new).filter(([k]) => k.startsWith('142:'))); });
console.log(V, 'placed (STATS613.new, 142:*)', JSON.stringify(stats));
fs.writeFileSync(`${D}/measure-${V}.json`, JSON.stringify({ results, stats }, null, 1));
console.log(V, results.length, 'views; errors', errs.length, errs.slice(0, 3).join(' | '));
await browser.close(); process.exit(0);
