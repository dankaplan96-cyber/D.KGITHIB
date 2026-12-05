// #68: Principal Island on the current build (?principal68=1), for the user's eye: the play camera at its places and
// rooms. Evidence: automated runtime only (SwiftShader). OUT=captures/principal-68/v214
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const OUT = process.env.OUT || 'captures/principal-68/v214';
fs.mkdirSync(OUT, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine&principal68=1');
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await ev(() => { game.testFreeze = true; game.settings.camera = 'follow'; game.settings.camDist = 'far'; game.applySettings?.(); game.step(0.5); P.settle?.(); P.yardFirst = false; });
const K = 1.5, AT = { x: 5200, z: -2400 };
const go = async (room) => ev((room) => { game.regions.ensure(room, 'shots'); game.enterRoom(room, null, true, true); game.doorCool = 999; for (let i = 0; i < 40; i++) game.step(0.05); return game.room?.id; }, room);
const shot = async (name, x, z, a, secs = 2.5) => {
  const r = await ev(([x, z, a, secs]) => {
    const G = game, H = G.hero, P2 = G.physics;
    if (x != null) { const y = P2.groundAt(x, z, 30); H.pos.set(x, y, z); H.prevPos.copy(H.pos); H.angle = a; H.resetMotion?.(); }
    for (let t = 0; t < secs; t += 0.05) G.step(0.05);
    return { room: G.room?.id, at: [H.pos.x, H.pos.y, H.pos.z].map((v) => +v.toFixed(1)) };
  }, [x, z, a, secs]);
  await page.waitForTimeout(300);
  await ev(() => game.renderer.render()); await page.screenshot({ path: `${OUT}/${name}.jpg`, quality: 88, timeout: 600000 });
  console.log(name, JSON.stringify(r));
};
await ev(() => { document.querySelectorAll('#hud, .hud, #minimap').forEach((e) => { e.style.visibility = 'hidden'; }); });
console.log('enter', await go('p68'));
const W = (lx, lz) => [AT.x + lx * K, AT.z + lz * K];
await shot('01-pier-arrival', null, null, 0, 3);
await shot('02-quay', ...W(-4, 60), Math.PI);
await shot('03-old-town', ...W(-14, 14), Math.PI * 0.75);
await shot('04-upper-town', ...W(-20, -2), Math.PI);
await shot('05-library-gardens', ...W(-56, -12), Math.PI * 1.2);
await shot('06-old-grounds', ...W(36, 0), Math.PI);
await shot('07-hq-gate', ...W(42, -26), Math.PI);
await shot('08-east-ruins', ...W(70, 16), Math.PI * 0.5);
await shot('09-west-landing', ...W(-80, 26), -Math.PI * 0.5);
for (const r of ['p68_tavern', 'p68_library', 'p68_lock']) { console.log('enter', await go(r)); await shot('10-' + r, null, null, Math.PI, 2); }
await browser.close();
