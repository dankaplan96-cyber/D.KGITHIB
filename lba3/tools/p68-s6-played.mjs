// #68 stage 6: the island's cost as played, beside Citadel's in the same run. The benchmark (src/engine/bench.js) has no
// route on the island, so this measures as its street route does: the game's free orbit (the same pitch and distance),
// Twinsen standing at a place, eight headings round him; draw calls and triangles of each view (three.js's count).
// Places: on the island, and "on the way to it" (Citadel's harbour where the ferry leaves, the island's pier where it lands).
//   SERVE=1 node tools/p68-s6-played.mjs [QS='&p68s6=old'] [OUT=captures/p68-s6/played.json] [READY=1: the people and kits in first]
//   [ONLY=street,lookout: those island places only, Citadel left out (stage 7b, quicker A/B)]
// Frame time is NOT measured here: SwiftShader's says nothing of a UHD 620. Automated runtime only (SwiftShader).
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qv: 4, v: 2, fps: 'auto', camDist: 'far', camDistV2: 1, camDistV3: 1 })); } catch {} });
await open(page, '?nocine&principal68=1' + (process.env.QS || ''));
await menu(page, 'new');
const out = await page.evaluate(async ({ READY, ONLY }) => {
  const G = game, R = G.renderer.renderer, res = {};
  G.testFreeze = true; G.settings.qualityAuto = false; G.applySettings?.(); G.renderer.setAutoRes?.(false);
  const measure = (name, x, z) => {
    G.hero.pos.set(x, G.physics.groundAt(x, z, 12), z); G.hero.prevPos.copy(G.hero.pos); G.doorCool = 999;
    const C = G.camRig; C.setMode('free'); C.view = 0; C.pitch = 0.42; C.idleT = 0;
    const rows = [];
    for (let k = 0; k < 8; k++) { C.yaw = k * Math.PI / 4; C.idleT = 0; C.snap?.(); for (let i = 0; i < 24; i++) { C.yaw = k * Math.PI / 4; G.step(1 / 30); }
      R.info.autoReset = false; R.info.reset(); G.renderer.render(); rows.push([R.info.render.calls, R.info.render.triangles]); R.info.autoReset = true; }
    const c = rows.map((r) => r[0]), t = rows.map((r) => r[1]), avg = (a) => Math.round(a.reduce((p, q) => p + q, 0) / a.length);
    res[name] = { calls: [Math.min(...c), avg(c), Math.max(...c)], ktris: [Math.min(...t), avg(t), Math.max(...t)].map((v) => Math.round(v / 1000)) };
  };
  // Citadel (the house's own world): the square, Twinsen's street, the harbour where the ferry leaves
  if (!ONLY) { G.exitRoom({ x: -42, z: 2, a: 0 }, true, true); for (let i = 0; i < 60; i++) G.step(0.05);
  await new Promise((r) => setTimeout(r, 3000)); for (let i = 0; i < 300; i++) G.step(0.1); }
  if (!ONLY) measure('Citadel: the square', -42, 2); if (!ONLY) measure("Citadel: Twinsen's street", -44, 70); measure('Citadel: the harbour (the ferry leaves)', -88, 40);
  G.regions.ensure('p68', 'probe'); G.enterRoom('p68', null, true, true); for (let i = 0; i < 60; i++) G.step(0.05);
  await new Promise((r) => setTimeout(r, 5000)); for (let i = 0; i < 300; i++) G.step(0.1);
  // (READY=1, stage 7: on until the island's people are in and the kits' meshes built, as the pictures are; without it the
  //  5 s above, as stage 6 measured: the people and the kits' pieces may not be in yet)
  if (READY) { const Rg = G.room; let kits = () => { let k = false; Rg.group.traverse((m) => { if (m.name === 'p68kits') k = true; }); return k; };
    for (let k = 0; k < 180 && !(Rg.p68s3?.ready?.() && kits()); k++) { await new Promise((r) => setTimeout(r, 1000)); G.step(0.1); }
    await new Promise((r) => setTimeout(r, 2000)); for (let i = 0; i < 100; i++) G.step(0.1); res.ready = { people: !!Rg.p68s3?.ready?.(), kits: kits(), cast: G.npcs.filter((n) => n.def.area === 'p68' && n.present).length }; }
  const AT = (x, z) => [5200 + x, -2400 + z];
  for (const [n, x, z] of [["the island: the ferry's pier (the landing)", -6, 86], ['the island: the quay', -8, 72], ['the island: the street to the town', -6, 52], ["the island: the tavern's corner", 2, 26], ['the island: the west green', -48, 27],
    ['the island: the upper terrace', -18, -4], ["the island: the Library's gardens", -92, -22], ['the island: the market', 44, 12], ['the island: the east houses', 74, 46], ['the island: the windmill', -90, 54], ['the island: the bandstand', 46, 44], ['the island: the lookout', -112, 10]]) if (!ONLY || ONLY.some((w) => n.includes(w))) measure(n, ...AT(x, z));
  return res;
}, { READY: !!process.env.READY, ONLY: process.env.ONLY ? process.env.ONLY.split(',') : null });
for (const [k, v] of Object.entries(out)) if (v.calls) console.log(k.padEnd(44), 'calls min/avg/max', v.calls.join(' / ').padEnd(16), 'k tris', v.ktris.join(' / '));
console.log('ready', JSON.stringify(out.ready || null));
if (process.env.OUT) { fs.mkdirSync(process.env.OUT.replace(/\/[^/]*$/, ''), { recursive: true }); fs.writeFileSync(process.env.OUT, JSON.stringify(out, null, 1)); }
console.log('errors', errs.length, errs.slice(0, 3));
await browser.close(); process.exit(0);
