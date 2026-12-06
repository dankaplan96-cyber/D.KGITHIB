// #68 stage 1 (layout and houses): Principal Island before | after from the same viewpoints, and the draws there.
// The viewpoints are captures/p68-review's (the overview from the south, the quay, the tavern, the locksmith, the
// Library, the two rooms) plus the upper town, the HQ's gate and the old grounds. Balanced, 1280×720, the play camera
// (Follow, Far) behind Twinsen; the overview a fixed camera. Each outdoor shot also counts one frame's draw calls and
// triangles (renderer.info, the post passes included), and the same is counted at three Citadel streets for the budget.
//   SERVE=1 node tools/p68-stage1-shots.mjs                          after (stage 1)
//   SERVE=1 QS='&p68s1=old' OUT=captures/p68-stage1/before node tools/p68-stage1-shots.mjs   before (the blockout)
// Evidence: automated runtime only (SwiftShader).
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const OUT = process.env.OUT || 'captures/p68-stage1/after';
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
// the overview: a fixed camera south of the island over the sea, as the review's
{
  await ev(([AT]) => { const G = game, C = G.camera; G.hero.pos.set(AT.x - 6, 1, AT.z + 72); G.step(0.05); C.position.set(AT.x - 10, 62, AT.z + 118); C.lookAt(AT.x - 10, 0, AT.z - 8); C.updateMatrixWorld(); }, [AT]);
  const d = await draws(); stats['0-overview'] = d; await save('0-overview'); console.log('0-overview', JSON.stringify(d));
}
await shot('1-quay', -6, 70, Math.PI);
await shot('2-oldtown-tavern', 3, 27, Math.PI);
await shot('3-locksmith', -17, 38, Math.PI * 1.08);
await shot('4-library', -94, -27, Math.PI);
await shot('5-upper-town', -34, 0, Math.PI * 0.85);
await shot('8-hq-gate', 63, -40, Math.PI);
await shot('9-old-grounds', 30, 20, Math.PI * 0.85);
await shot('10-harbour-west', 28, 72, -Math.PI * 0.5);
await shot('11-terrace-steps', -31, 22, Math.PI * 0.95);
await shot('12-library-terrace', -88, 10, Math.PI * 1.1);
// fixed cameras (no hero in the way): FunFrock's headquarters from the old grounds, the harbour front from the pier,
// the Library's portico from its gardens
const cam = async (name, [cx, cy, cz], [lx, ly, lz]) => {
  await ev(([AT, cx, cy, cz, lx, ly, lz]) => { const G = game, C = G.camera; G.hero.pos.set(AT.x - 6, 1, AT.z + 72); G.step(0.05); C.position.set(AT.x + cx, cy, AT.z + cz); C.lookAt(AT.x + lx, ly, AT.z + lz); C.updateMatrixWorld(); }, [AT, cx, cy, cz, lx, ly, lz]);
  const d = await draws(); stats[name] = d; await save(name); console.log(name, JSON.stringify(d));
};
await cam('13-hq', [28, 22, -16], [62, 9, -75]);
await cam('14-harbour-front', [-6, 7, 100], [-6, 2, 56]);
await cam('15-library-portico', [-94, 11, -17], [-94, 8, -40]);
for (const [n, r] of [['6-library-hall', 'p68_library'], ['7-tavern-room', 'p68_tavern'], ['7b-locksmith-room', 'p68_lock']]) { console.log('enter', await go(r)); await shot(n, null, null, Math.PI, 2); }
// Citadel's streets, for the budget (the same frame count): the square, Twinsen's street, the harbour
if (!process.env.NOCIT) for (const [n, x, z, a] of [['cit-square', -42, 4, Math.PI], ['cit-twinsen-street', -44, 70, Math.PI], ['cit-harbour', -88, 40, Math.PI * 0.5]]) {
  const r = await ev(([x, z, a]) => { const G = game; G.exitRoom({ x, z, a }, true, true); G.state = 'play'; for (let i = 0; i < 50; i++) { G.hero.angle = a; G.step(0.05); } return G.room?.id; }, [x, z, a]);
  const d = await draws(); stats[n] = { room: r, ...d }; console.log(n, JSON.stringify(stats[n]));
  if (process.env.CITSHOTS) await save(n);
}
stats.settings = await ev(() => ({ quality: game.settings.quality, auto: !!game.settings.qualityAuto, res: game.settings.res, w: innerWidth, h: innerHeight, query: location.search }));
fs.writeFileSync(`${OUT}/stats.json`, JSON.stringify(stats, null, 1));
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 4)).slice(0, 800));
await browser.close();
