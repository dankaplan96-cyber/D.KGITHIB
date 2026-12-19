// STUCK-230 (the user, 30.11, a photo in the old sewers): from the island's top tread he could not step onto the
// railed platform: tread and platform met edge to edge, and under groundAt's 5 cm shrink the seam read as a steep face.
// sewers.js stairs(): each tread's collider now runs 0.12 m into its neighbours. Here: up the island's two treads onto the
// platform by the keyboard (Classic: Up walks where he faces), at the stair's middle and near each side.
// Automated runtime only (SwiftShader). SERVE=1 node tests/sewer-steps.mjs
import { launch, checker } from './lib/boot.mjs';
const { browser, page, errs } = await launch({ width: 960, height: 540 });
const { check, done } = checker({ info: 'always' });
await page.goto((process.env.GAME_URL || 'http://localhost:8123/') + '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : ''), { waitUntil: 'load', timeout: +(process.env.GOTO_MS || 600000) });
await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: 600000 });
await page.evaluate(() => { game.testFreeze = true; });
await page.click('[data-act="new"]', { timeout: 600000 });
const r = await page.evaluate(() => {
  const G = game, h = G.hero, P = G.physics;
  for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
  Object.assign(G.flags, { prologueDone: true, intro: true });
  G.regions?.ensure?.('sewer', 'test');
  G.enterRoom('sewer', null, true); for (let i = 0; i < 60 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(0.1); }
  const CX = 5800, CZ = 0, runs = [];
  const old161 = /[?&]rooms161=old\b/.test(location.search);   // (ROOMS-161: the hall at LBA2's size, the island's steps at x -1…1)
  for (const x of old161 ? [1.3, 0.8, 1.8] : [0, -0.6, 0.6]) {
    const z = 3.2; h.pos.set(CX + x, P.groundAt(CX + x, CZ + z), CZ + z); h.vy = 0; h.onGround = true; h.vel?.set(0, 0); h.angle = Math.PI;
    G.step(0.1); if (G.state !== 'play') G.setState('play');
    G.input.keys.add('ArrowUp'); for (let i = 0; i < 90; i++) G.step(1 / 30); G.input.keys.delete('ArrowUp'); G.step(0.1);
    runs.push({ x, end: [+(h.pos.x - CX).toFixed(2), +(h.pos.z - CZ).toFixed(2), +h.pos.y.toFixed(2)] });
  }
  return { room: G.room?.id, runs };
});
check('in the old sewers', r.room === 'sewer', r.room);
for (const R of r.runs) check(`up the island's treads onto the railed platform (x ${R.x})`, R.end[2] > 1.1 && R.end[1] < 0.4, R.end);
check('no page errors', errs.length === 0, errs.slice(0, 5));
const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);
