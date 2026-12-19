// #68 stages 1-2 (the kits placed, details and night): Principal Island before | after from the same viewpoints, by day
// and by night, with the draws there, and Citadel's streets beside them (the budget and the look to match).
//   SERVE=1 EMB=1 node tools/p68-s12-shots.mjs                                            after, day
//   SERVE=1 EMB=1 QS='&sky=night' OUT=captures/p68-s12/after-night node tools/p68-s12-shots.mjs
//   SERVE=1 QS='&p68s2=old' OUT=captures/p68-s12/before node tools/p68-s12-shots.mjs      before (stage 1's houses)
//   SERVE=1 QS='&p68s2=old&sky=night' OUT=captures/p68-s12/before-night node tools/p68-s12-shots.mjs
// Balanced, 1280x720, the play camera (Follow, Far). Evidence: automated runtime only (SwiftShader).
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const OUT = process.env.OUT || 'captures/p68-s12/after';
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
const draws = async () => ev(() => { const R = game.renderer.renderer; R.info.autoReset = false; R.info.reset(); game.renderer.render(); const o = { calls: R.info.render.calls, tris: R.info.render.triangles }; R.info.autoReset = true; return o; });
const go = async (room) => ev((room) => { game.regions.ensure(room, 'shots'); game.enterRoom(room, null, true, true); game.doorCool = 999; for (let i = 0; i < 40; i++) game.step(0.05); return game.room?.id; }, room);
const stats = {};
const save = async (name) => { await page.waitForTimeout(250); await ev(() => game.renderer.render()); await page.screenshot({ path: `${OUT}/${name}.jpg`, quality: 88, timeout: 600000 }); };
// the hero at local (x, z) facing a (0: +z), the play camera settled behind him
const shot = async (name, x, z, a, secs = 2.5) => {
  const r = await ev(([x, z, a, secs, AT]) => {
    const G = game, H = G.hero, P2 = G.physics;
    if (x != null) { const wx = AT.x + x, wz = AT.z + z, y = P2.groundAt(wx, wz, 40); H.pos.set(wx, y, wz); H.prevPos.copy(H.pos); H.angle = a; H.resetMotion?.(); G.camRig?.snap?.(); }
    for (let t = 0; t < secs; t += 0.05) { H.angle = a; G.step(0.05); }
    return { room: G.room?.id, at: [H.pos.x - AT.x, H.pos.y, H.pos.z - AT.z].map((v) => +v.toFixed(1)) };
  }, [x, z, a, secs, AT]);
  const d = await draws(); stats[name] = { ...r, ...d };
  await save(name);
  console.log(name, JSON.stringify(stats[name]));
};
console.log('enter', await go('p68'));
await page.waitForTimeout(1500); await ev(() => { for (let i = 0; i < 10; i++) game.step(0.05); });   // (the kits' exports fetched and merged)
const cam = async (name, [cx, cy, cz], [lx, ly, lz]) => {
  await ev(([AT, cx, cy, cz, lx, ly, lz]) => { const G = game, C = G.camera; G.hero.pos.set(AT.x - 6, 1, AT.z + 72); G.step(0.05); C.position.set(AT.x + cx, cy, AT.z + cz); C.lookAt(AT.x + lx, ly, AT.z + lz); C.updateMatrixWorld(); }, [AT, cx, cy, cz, lx, ly, lz]);
  const d = await draws(); stats[name] = d; await save(name); console.log(name, JSON.stringify(d));
};
await cam('00-overview', [-10, 62, 118], [-10, 0, -8]);
await shot('01-quay', -6, 70, Math.PI);
await shot('02-quay-west', -26, 72, Math.PI * 0.5);
await shot('03-quay-east', 28, 72, -Math.PI * 0.5);
await shot('04-embassy', 46.5, 76, Math.PI);
await cam('05-embassy-court', [40, 6.5, 76], [47, 2.5, 62]);
await shot('06-tavern', 3, 29, Math.PI);
await shot('07-locksmith', -17, 38, Math.PI * 1.08);
await shot('08-upper-town', -34, 0, Math.PI * 0.85);
await shot('09-library', -94, -27, Math.PI);
await cam('10-library-gardens', [-94, 11, -12], [-94, 6, -40]);
await cam('11-heat-column', [-75, 10.5, -33], [-80.5, 7.3, -41.5]);
await shot('12-old-grounds', 58, 18, Math.PI * 0.9);
await cam('13-crops', [60, 9, 12], [74, 3.5, -12]);
await shot('14-hq-gate', 63, -40, Math.PI);
await cam('15-hq-panel', [86, 13.5, -46], [75, 10.5, -58]);
await cam('16-harbour-front', [-6, 7, 100], [-6, 2, 56]);
await shot('17-washing', -51, 44, Math.PI * 1.1);
// the shore and the horizon (the user, 7.12: the game's water and clouds): the west landing's beach, the east shore, the open sea from the quay
await cam('18-shore-west', [-118, 4, 60], [-125, 0.5, 44]);
await shot('19a-shore-east', 100, 44, Math.PI * 0.35);
await cam('19b-horizon', [-30, 3.2, 74], [20, 6, 160]);
const ROOMS = [['20-library-hall', 'p68_library'], ['21-tavern-room', 'p68_tavern'], ['22-locksmith-room', 'p68_lock'], ...(process.env.EMB ? [['23-embassy-hall', 'p68_embassy']] : [])];
for (const [n, r] of ROOMS) { console.log('enter', await go(r)); await page.waitForTimeout(600); await shot(n, null, null, Math.PI, 2); }
if (!process.env.NOCIT) for (const [n, x, z, a] of [['cit-square', -42, 4, Math.PI], ['cit-twinsen-street', -44, 70, Math.PI], ['cit-harbour', -88, 40, Math.PI * 0.5]]) {
  const r = await ev(([x, z, a]) => { const G = game; G.exitRoom({ x, z, a }, true, true); G.state = 'play'; for (let i = 0; i < 50; i++) { G.hero.angle = a; G.step(0.05); } return G.room?.id; }, [x, z, a]);
  const d = await draws(); stats[n] = { room: r, ...d }; console.log(n, JSON.stringify(stats[n]));
  await save(n);
}
stats.settings = await ev(() => ({ quality: game.settings.quality, auto: !!game.settings.qualityAuto, res: game.settings.res, w: innerWidth, h: innerHeight, query: location.search }));
fs.writeFileSync(`${OUT}/stats.json`, JSON.stringify(stats, null, 1));
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 4)).slice(0, 800));
await browser.close();
