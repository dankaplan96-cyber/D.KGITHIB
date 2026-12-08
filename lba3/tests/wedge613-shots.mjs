// WEDGE-613 (docs/lba-maturity/WEDGE-613.md): a picture of each moved prop, as the game draws it with Twinsen beside it.
// QS='&wedge613=old' for the old places; OUT=<dir> (default captures/wedge-613/new or /old). Pictures for review, not
// judged here. Evidence: automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
const { check, done } = checker();
const QS = process.env.QS || '', OUT = process.env.OUT || `captures/wedge-613/${/wedge613=old/.test(QS) ? 'old' : 'new'}`;
fs.mkdirSync(OUT, { recursive: true });
// [name, area, x, z, the height to stand at (a floor near it), the heading]
const SPOTS = [
  ['gallery-mirror', 'c3gallery', 2003.5, -0.9, -0.3, 1.2], ['condA-bench', 'condA', 3700.4, 2.6, 0, 0], ['condA-left', 'condA', 3694.2, 2.6, 0, -0.6], ['condA-right', 'condA', 3705.6, 2.0, 0, 0.6],
  ['temple-spikes', 'butemple', 3838.6, -3.0, 0, 2.4], ['tent-hearth', 'wtent', 5400.2, -1.6, 0, 2.6], ['sewer-east', 'sewer', 5811.6, -9.6, 0, 1.4], ['sewer-west', 'sewer', 5787.4, 6.0, 0, -0.9],
  ['asylum-lockers', 'asylum', 6982.6, -21.4, 2.17, 3.0], ['asylum-larder', 'asylum', 6975.4, -2.3, 2.17, -0.7], ['asylum-walk-end', 'asylum', 7026.9, -0.4, 2.17, 3.0],
  ['store-stair', 'asylum', 6978.2, 13.2, 0.43, 0.4], ['store-ne', 'asylum', 6982.8, 13.6, 0.43, 1.9], ['store-west', 'asylum', 6975.4, 18.6, 0.43, -0.6], ['store-south', 'asylum', 6978.6, 19.9, 0.43, 0.6], ['store-hum', 'asylum', 6982.9, 19.9, 0.43, 0.9],
  ['desert-bar-crates', 'desert', 3450.9, -124.0, null, 0], ['desert-barrels', 'desert', 3439.0, -31.6, null, 3.0], ['desert-leanto', 'desert', 3380.9, -74.9, null, 2.6], ['hamalayi-ledges', 'hamalayi', 4286.6, -20.6, null, 3.1],
];
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + QS);
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await ev(() => { game.testFreeze = true; game.step(0.5); P.settle(); });
let last = null, n = 0;
for (const [name, area, x, z, y, a] of SPOTS) {
  if (process.env.ONLY && !process.env.ONLY.split(',').includes(area)) continue;
  if (area !== last) { await ev((id) => game.regions.buildAsync([id], 'wedge613'), area); await ev((id) => { game.enterRoom(id, null, true, true); game.doorCool = 999; }, area); last = area; }
  const at = await ev(([x, z, y, a]) => { const H = game.hero, PH = game.physics, gy = PH.groundAt(x, z, (y ?? PH.terrain.heightAt(x, z)) + 0.6);
    H.pos.set(x, gy, z); H.prevPos.copy(H.pos); H.angle = a; H.resetMotion(); H.vy = 0; H.onGround = true; game.doorCool = 999;
    const blocked = PH.blockedAt(x, z, gy, H.radius);
    game.camRig?.snap?.(); for (let i = 0; i < 4; i++) game.step(0.4); H.angle = a; game.step(0.05); game.renderer.render();
    return { y: gy, blocked, room: game.room?.id }; }, [x, z, y, a]);
  await page.screenshot({ path: `${OUT}/${name}.jpg`, type: 'jpeg', quality: 80 });
  check(`${name}: in ${area}`, at.room === area, at); if (at.blocked) console.log(`  (note: ${name}: the stand spot is inside a solid here; the picture is still taken)`); n++;
}
console.log(`${n} pictures in ${OUT}`);
await browser.close();
done();
