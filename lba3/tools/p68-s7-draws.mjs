// #68 stage 7: where the island's draws and triangles come from, as played (the free orbit of tools/p68-s6-played.mjs,
// eight headings, the people and kits in first): all; without stage 7's thirteen people; without the kits' cells; without
// both; and Citadel's square measured again at the end, after the island (its people loaded for certain).
//   SERVE=1 [QS='&p68s7=old'] node tools/p68-s7-draws.mjs [OUT=captures/p68-s7/draws.json]
// Automated runtime only (SwiftShader).
import { launch, open, menu } from '../tests/lib/boot.mjs';
import { writeFileSync } from 'node:fs';
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qv: 4, v: 2, fps: 'auto', camDist: 'far', camDistV2: 1, camDistV3: 1 })); } catch {} });
await open(page, '?nocine&principal68=1' + (process.env.QS || ''));
await menu(page, 'new');
const out = await page.evaluate(async () => {
  const G = game, R = G.renderer.renderer, res = {};
  G.testFreeze = true; G.settings.qualityAuto = false; G.applySettings?.(); G.renderer.setAutoRes?.(false);
  const orbit = (x, z) => {
    G.hero.pos.set(x, G.physics.groundAt(x, z, 12), z); G.hero.prevPos.copy(G.hero.pos); G.doorCool = 999;
    const C = G.camRig; C.setMode('free'); C.view = 0; C.pitch = 0.42; C.idleT = 0;
    const rows = [];
    for (let k = 0; k < 8; k++) { C.yaw = k * Math.PI / 4; C.idleT = 0; C.snap?.(); for (let i = 0; i < 24; i++) { C.yaw = k * Math.PI / 4; G.step(1 / 30); }
      R.info.autoReset = false; R.info.reset(); G.renderer.render(); rows.push([R.info.render.calls, R.info.render.triangles]); R.info.autoReset = true; }
    const avg = (a) => Math.round(a.reduce((p, q) => p + q, 0) / a.length);
    return { calls: [avg(rows.map((r) => r[0])), Math.max(...rows.map((r) => r[0]))], ktris: [Math.round(avg(rows.map((r) => r[1])) / 1000), Math.round(Math.max(...rows.map((r) => r[1])) / 1000)] };
  };
  G.exitRoom({ x: -42, z: 2, a: 0 }, true, true); for (let i = 0; i < 60; i++) G.step(0.05);
  await new Promise((r) => setTimeout(r, 3000)); for (let i = 0; i < 300; i++) G.step(0.1);
  res['Citadel: the square (first)'] = orbit(-42, 2);
  G.regions.ensure('p68', 'probe'); G.enterRoom('p68', null, true, true); for (let i = 0; i < 60; i++) G.step(0.05);
  const Rg = G.room; let kitsG = null; const kits = () => { kitsG = null; Rg.group.traverse((m) => { if (m.name === 'p68kits') kitsG = m; }); return !!kitsG; };
  for (let k = 0; k < 180 && !(Rg.p68s3?.ready?.() && kits()); k++) { await new Promise((r) => setTimeout(r, 1000)); G.step(0.1); }
  await new Promise((r) => setTimeout(r, 2000)); for (let i = 0; i < 100; i++) G.step(0.1);
  const NEW = /p68_(baker|grocer|potter|shopper|marketkid|oldman|docker1|docker2|mender|laundress|millhand|farmhand|eastkid)$/;
  const people = G.npcs.filter((n) => n.def.area === 'p68' && n.present && NEW.test(n.def.id));
  res.ready = { people: !!Rg.p68s3?.ready?.(), kits: !!kitsG, newPeople: people.length };
  const hidePeople = (on) => { for (const n of people) { n.rig.root.visible = !on; if (n.shadow) n.shadow.visible = !on; } };
  const AT = (x, z) => [5200 + x, -2400 + z];
  for (const [n, x, z] of [['the island: the street to the town', -6, 52], ["the island: the tavern's corner", 2, 26], ['the island: the upper terrace', -18, -4],
    ["the island: the Library's gardens", -92, -22], ['the island: the windmill', -90, 54], ['the island: the lookout', -112, 10]]) {
    const r = {};
    r.all = orbit(...AT(x, z));
    // (the orbit steps the game: a person's visibility is put back by its own update, so it is hidden again before each render)
    const st = G.step.bind(G); G.step = (dt) => { st(dt); hidePeople(true); };
    r.noNewPeople = orbit(...AT(x, z));
    G.step = st; hidePeople(false);
    kitsG.visible = false; r.noKits = orbit(...AT(x, z));
    G.step = (dt) => { st(dt); hidePeople(true); }; r.neither = orbit(...AT(x, z)); G.step = st; hidePeople(false); kitsG.visible = true;
    res[n] = r;
  }
  G.exitRoom({ x: -42, z: 2, a: 0 }, true, true); for (let i = 0; i < 60; i++) G.step(0.05);
  await new Promise((r) => setTimeout(r, 3000)); for (let i = 0; i < 300; i++) G.step(0.1);
  res['Citadel: the square (after the island)'] = orbit(-42, 2);
  return res;
});
console.log(JSON.stringify(out, null, 1));
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 4)).slice(0, 900));
if (process.env.OUT) writeFileSync(process.env.OUT, JSON.stringify(out, null, 1));
await browser.close(); process.exit(0);
