// #68 stage 3 (people, the lawns, the west pier): Principal Island before | after from the same viewpoints, by day and
// by night, with the draws and triangles there, and Citadel's square and streets beside them (the budget to match).
//   SERVE=1 node tools/p68-s3-shots.mjs                                                           after, day
//   SERVE=1 QS='&sky=night' OUT=captures/p68-s3/after-night node tools/p68-s3-shots.mjs
//   SERVE=1 QS='&p68s3=old' OUT=captures/p68-s3/before node tools/p68-s3-shots.mjs                before (stage 2)
//   SERVE=1 QS='&p68s3=old&sky=night' OUT=captures/p68-s3/before-night node tools/p68-s3-shots.mjs
//   SERVE=1 QS='&p68s7=old' OUT=captures/p68-s7/before node tools/p68-s3-shots.mjs    (stage 7: before = stage 6)
//   ONLY=16: one picture again (its number's start); NOCIT=1: without Citadel's three
// Balanced, 1280x720. The game runs 45 s before the pictures (the residents are out on their rounds); every picture is
// from a fixed camera. Evidence: automated runtime only (SwiftShader).
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const OUT = process.env.OUT || 'captures/p68-s3/after';
const QS = process.env.QS || '';
fs.mkdirSync(OUT, { recursive: true });
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qv: 4, v: 2, fps: 'auto', camDist: 'far', camDistV2: 1, camDistV3: 1 })); } catch {} });
await open(page, '?nocine&principal68=1' + QS);
await menu(page, 'new');
await ev(() => { const G = game; G.testFreeze = true; G.settings.camera = 'follow'; G.settings.camDist = 'far'; G.settings.qualityAuto = false; G.applySettings?.(); G.renderer.setAutoRes?.(false); G.step(0.5); });
await ev(() => { document.querySelectorAll('#hud, .hud, #minimap, .tip, #tips').forEach((e) => { e.style.visibility = 'hidden'; }); });
const AT = { x: 5200, z: -2400 };
const draws = async () => ev(() => { game.room?.p68s7b?.cull?.(game.camera); const R = game.renderer.renderer; R.info.autoReset = false; R.info.reset(); game.renderer.render(); const o = { calls: R.info.render.calls, tris: R.info.render.triangles }; R.info.autoReset = true; return o; });
const go = async (room) => ev((room) => { game.regions.ensure(room, 'shots'); game.enterRoom(room, null, true, true); game.doorCool = 999; for (let i = 0; i < 40; i++) game.step(0.05); return game.room?.id; }, room);
const ONLY = process.env.ONLY || '';   // (ONLY=16: that picture alone; the others' numbers in stats.json are kept)
const stats = ONLY && fs.existsSync(`${OUT}/stats.json`) ? JSON.parse(fs.readFileSync(`${OUT}/stats.json`, 'utf8')) : {};
const save = async (name) => { await page.waitForTimeout(250); await ev(() => { game.room?.p68s7b?.cull?.(game.camera); game.renderer.render(); }); await page.screenshot({ path: `${OUT}/${name}.jpg`, quality: 88, timeout: 600000 }); };
console.log('enter', await go('p68'));
await page.waitForTimeout(4000);   // (the kits' exports and the people's models fetched)
await ev(() => { game.hero.pos.set(5200 - 6, 1, -2400 + 72); for (let i = 0; i < 45; i++) game.step(1); });
// a fixed camera; the hero stands at `hero` (local x, z), or unseen between the camera and the view, so the residents there are simulated in full
const cam = async (name, [cx, cy, cz], [lx, ly, lz], hero = null, g = false) => {   // (g: cy and ly over the ground there)
  if (ONLY && !name.startsWith(ONLY)) return;
  const n = await ev(([AT, cx, cy, cz, lx, ly, lz, hero, g]) => {
    const G = game, C = G.camera, [hx, hz] = hero || [lx + (cx - lx) * 0.5, lz + (cz - lz) * 0.5];   // (between the camera and the view, not drawn: Twinsen is not the subject)
    G.hero.pos.set(AT.x + hx, G.physics.groundAt(AT.x + hx, AT.z + hz, 40), AT.z + hz); G.hero.prevPos.copy(G.hero.pos);
    for (let i = 0; i < 20; i++) G.step(0.05);
    if (G.hero.rig?.root) G.hero.rig.root.visible = !!hero;
    if (g) { cy += G.physics.groundAt(AT.x + cx, AT.z + cz, 40); ly += G.physics.groundAt(AT.x + lx, AT.z + lz, 40); }
    C.position.set(AT.x + cx, cy, AT.z + cz); C.lookAt(AT.x + lx, ly, AT.z + lz); C.updateMatrixWorld();
    return G.npcs.filter((n) => n.def.area === 'p68' && n.present && !n.away && !n.inside && Math.hypot(n.pos.x - AT.x - lx, n.pos.z - AT.z - lz) < 14).map((n) => n.def.id.slice(4));
  }, [AT, cx, cy, cz, lx, ly, lz, hero, g]);
  const d = await draws(); stats[name] = { ...d, people: n }; await save(name); console.log(name, JSON.stringify(stats[name]));
};
await cam('00-overview', [-10, 62, 118], [-10, 0, -8], [-6, 72]);
await cam('01-quay', [-2, 6, 88], [-10, 1.5, 68]);
await cam('02-fish-stall', [-11, 3.6, 74.5], [-18, 1.6, 66]);
await cam('03-tavern-corner', [12.5, 6.5, 34], [7, 3.5, 23]);
await cam('04-west-green', [-39, 7.5, 33], [-51, 3.5, 21]);
await cam('05-kitchen-garden', [-29, 6.5, 48], [-36, 3.3, 40.5]);
await cam('06-back-yard-west', [-9, 6.5, 44], [-22, 3.2, 52]);
await cam('07-back-yard-east', [24, 7.5, 43], [24, 3.2, 54]);
await cam('08-east-lawn', [1, 7.5, 51], [14, 3.3, 40]);
await cam('09-upper-terrace', [-19, 10.5, 7], [-15, 5.3, -10]);
await cam('10-library-gardens', [-94, 11, -12], [-94, 6, -40]);
await cam('11-market', [47, 7.5, 27], [45, 3.8, 14]);
await cam('12-crops', [60, 9, 12], [74, 3.5, -12]);
await cam('13-west-pier', [-120, 3.4, 47.5], [-133, 0.8, 39.5], [-118, 46]);
await cam('14-west-pier-side', [-127, 2.0, 51], [-136, 0.5, 40.5], [-120, 46]);
await cam('15-west-pier-head', [-130, 5.5, 31.5], [-138.6, 0.8, 41], [-124, 38]);
// stage 4 (principal68s4.js): the windmill, the bandstand, a beach with a boat, a meadow, the street's bunting
await cam('18-windmill', [-80, 6.5, 62], [-96, 4.5, 46]);
await cam('19-bandstand', [56, 5, 40], [46, 1.8, 50]);
await cam('20-beach-boat', [-88, 4.5, 82], [-100, 1, 73]);
await cam('21-west-meadow', [-62, 4.5, 44], [-80, 1.5, 30]);
await cam('22-street-bunting', [-6, 3.2, 74], [-6, 3.6, 50]);
// stage 5 (principal68s5.js): the lookout, the stone ring, the ruined tower, the west and east houses, the can shy, the north farm
await cam('23-lookout', [-96, 7.5, 24], [-112, 6, 8]);
await cam('24-stone-ring', [-2, 9, -56], [-10, 6.5, -72]);
await cam('25-ruined-tower', [106, 6.5, 8], [118, 5, -5]);
await cam('26-west-houses', [-66, 6, 42], [-80, 2, 30]);
await cam('27-east-houses', [62, 6.5, 52], [78, 2, 36]);
await cam('28-can-shy', [50, 3.6, 51], [52.5, 1.6, 43]);
await cam('29-north-farm', [-6, 6, -34], [-18, 2.5, -48]);
// stage 6: the ferry's way in, the tide line, a new house's door path
await cam('30-approach', [-6, 7, 132], [-6, 1, 90]);
await cam('31-tide-line', [-84, 2.6, 86], [-104, 0.6, 74]);
await cam('32-door-path', [72, 3.2, 44], [78, 1.2, 36]);
await cam('33-pier-seaward', [-6, 4, 78], [-6, 0.5, 112]);
// stage 7 (principal68s7.js): the market on the street, the west lane, the mill's yard, the north fields, the quay's cargo
await cam('34-market', [-8.5, 3.4, 44], [4, 1.0, 50.5], null, true);
await cam('35-west-lane', [-54, 4.2, 41], [-68, 1.4, 37]);
await cam('36-mill-yard', [-84, 5, 60], [-95, 2, 48]);
await cam('37-north-fields', [0, 7, -34], [-30, 0.5, -46], null, true);   // (the farm stands on the terrace: heights over its ground)
await cam('38-quay-cargo', [-36, 4.5, 62], [-48, 1.5, 74]);
await cam('39-fountain', [-11, 4.2, 24], [-3, 1.0, 32]);
// (stage 7b: the paving's edges close by, low over the ground; the market from above; the lawns filled; the island from above)
await cam('40-pave-east', [14, 1.8, 47.5], [4, 0.2, 51], null, true);
await cam('41-pave-west', [-22, 1.8, 47.2], [-13, 0.1, 44.6], null, true);
await cam('42-pave-fountain', [-9.5, 1.7, 27], [-3, 0.2, 32], null, true);
await cam('43-market-above', [-6, 24, 62], [-6, 0, 46]);
await cam('44-pave-west-far', [-6.5, 1.5, 50.5], [-16, 0.1, 43.5], null, true);
// (stage 7b: the lawns filled, principal68s7b.js lawns7b; an overview from above)
await cam('45-orchard', [77.9, 3.2, 51.1], [93.2, 1.2, 53.9], null, true);
await cam('46-bowling-green', [39, 4.2, -13], [26, 0.4, -26], null, true);
await cam('47-hay-meadow', [95.5, 3.6, -21], [110, 0.8, -37], null, true);
await cam('48-hedgerow', [-38, 3.4, -54], [-42, 1.0, -68], null, true);
await cam('49-above', [62, 116, 14], [62, 0, 12.5]);   // (from above the east half: the bowling green and the hay meadow at the top, the market, the fountain and the orchard below)
if (!ONLY) { console.log('enter', await go('p68_tavern')); await page.waitForTimeout(600);
 const r = await ev(() => { const G = game, H = G.hero; for (let t = 0; t < 2; t += 0.05) { H.angle = Math.PI; G.step(0.05); } return { room: G.room?.id, keeper: !!G.npcs.find((n) => n.def.id === 'p68_pember')?.present }; }); const d = await draws(); stats['17-tavern-room'] = { ...r, ...d }; await save('17-tavern-room'); console.log('17-tavern-room', JSON.stringify(stats['17-tavern-room'])); }
if (!process.env.NOCIT && !ONLY) for (const [n, x, z, a] of [['cit-square', -42, 4, Math.PI], ['cit-twinsen-street', -44, 70, Math.PI], ['cit-harbour', -88, 40, Math.PI * 0.5]]) {
  const r = await ev(([x, z, a]) => { const G = game; G.exitRoom({ x, z, a }, true, true); G.state = 'play'; for (let i = 0; i < 50; i++) { G.hero.angle = a; G.step(0.05); } return G.room?.id; }, [x, z, a]);
  const d = await draws(); stats[n] = { room: r, ...d }; console.log(n, JSON.stringify(stats[n]));
  await save(n);
}
// Edrin is on the island from chapter 11: a save of a later chapter (14) loaded for his picture (the after sets only; last)
if (!/p68s3=old/.test(QS)) {
  const v = JSON.parse(fs.readFileSync('tests/fixtures/campaign/base-13-cit.save.json', 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
  await ev((v) => { const G = game; localStorage.setItem('lba3_save_v1', v); G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } }, v);
  console.log('enter', await go('p68'));
  await ev(() => { game.hero.pos.set(5200 - 14, 3, -2400 + 36); game.walkers.force = 0; for (let i = 0; i < 400; i++) { if (game.state === 'dialog') { P.tap('KeyE', 0.1); continue; } game.step(0.25); const n = game.npcs.find((q) => q.def.id === 'p68_edrin'); if (i > 40 && n?.present && !n.inside && n.st === 'dwell' && n.stop?.id === 'ed_tap') break; } game.walkers.force = null; });
  const at = await ev(() => { const n = game.npcs.find((q) => q.def.id === 'p68_edrin'); return n?.present && !n.inside ? [n.pos.x - 5200, n.pos.y, n.pos.z + 2400] : null; });
  if (at) await cam('16-edrin', [at[0] + 2.6, at[1] + 2.0, at[2] + 4.6], [at[0], at[1] + 1.0, at[2]]); else console.log('16-edrin: indoors just now, no picture');
}
stats.settings = await ev(() => ({ quality: game.settings.quality, auto: !!game.settings.qualityAuto, res: game.settings.res, w: innerWidth, h: innerHeight, query: location.search }));
fs.writeFileSync(`${OUT}/stats.json`, JSON.stringify(stats, null, 1));
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 4)).slice(0, 800));
await browser.close();
