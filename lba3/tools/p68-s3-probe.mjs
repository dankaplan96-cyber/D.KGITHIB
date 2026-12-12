// #68 stage 3: a developer's probe (not a test): boots the island, prints stage 3's placement warnings, the residents
// (present, where, their stops moved or unresolved) and, with MAP=1, top-down pictures to OUT (default captures/p68-s3/raw/map).
//   SERVE=1 node tools/p68-s3-probe.mjs      (QS: more of the query string; SECS: seconds of the game to run, default 20)
import { launch, open } from '../tests/lib/boot.mjs';
const { browser, page } = await launch({ width: 1400, height: 1400 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine&principal68=1' + (process.env.QS || ''));
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await ev(async () => { game.testFreeze = true; const M = await import('/src/game/principal68.js'); window.AT = M.P68_AT; game.enterRoom('p68', null, true); for (let i = 0; i < 40; i++) game.step(0.05); });
await page.waitForTimeout(5000);
await ev(() => game.step(1));   // (the people join in the first frame after their models are in)
const secs = +(process.env.SECS || 20);
const snap = () => ev(() => game.npcs.filter((n) => n.def.area === 'p68' || n.def.id === 'p68_pember').map((n) => ({ id: n.def.id, present: !!n.present, away: n.away || null, st: n.st, x: +(n.pos.x - AT.x).toFixed(1), z: +(n.pos.z - AT.z).toFixed(1), y: +n.pos.y.toFixed(2), stop: n.stop?.id, moved: (n.def.rounds?.ord || []).filter((s) => s.moved || s.unresolved).map((s) => s.id + (s.unresolved ? '!' : '~' + s.moved.toFixed(1))).join(' '), resc: n.rescues || 0, log: (n.log || []).slice(-3).join(' | ') })));
const a = await snap();
await ev((secs) => { for (let i = 0; i < secs * 20; i++) game.step(0.05); }, secs);
const b = await snap();
console.log('warn:', JSON.stringify(await ev(() => game.regions.built('p68').p68s3?.warn)));
for (const n of b) { const o = a.find((q) => q.id === n.id) || n; console.log(n.id.padEnd(12), n.present ? 'here' : 'gone', String(n.away).padEnd(6), String(n.st).padEnd(8), String(n.stop).padEnd(10), `(${o.x}, ${o.z}) → (${n.x}, ${n.z}) y ${n.y}`, n.moved ? 'moved: ' + n.moved : '', n.resc ? 'rescues ' + n.resc : '', '  [' + n.log + ']'); }
if (process.env.MAP) {
  const out = process.env.OUT || 'captures/p68-s3/raw/map';
  for (const [n, cx, cz, half] of [['town', -15, 35, 60], ['west', -95, 0, 60], ['east', 45, 10, 60], ['pier', -131, 40, 14], ['green', -50, 22, 16], ['terrace', -18, -8, 22]]) {
    await ev(([cx, cz, half]) => { const G = game, C = G.camera; G.hud.show?.(false); C.fov = 20; C.far = 3000; C.updateProjectionMatrix(); const h = half / Math.tan((10 * Math.PI) / 180); C.position.set(AT.x + cx, h, AT.z + cz + 0.01); C.up.set(0, 0, -1); C.lookAt(AT.x + cx, 0, AT.z + cz); C.updateMatrixWorld(true); const F = G.scene.fog; if (F) { if ('density' in F) F.density = 0; else { F.near = 1e5; F.far = 2e5; } } G.renderer.render(); }, [cx, cz, half]);
    await page.screenshot({ path: `${out}-${n}.png` });
  }
}
await browser.close();
