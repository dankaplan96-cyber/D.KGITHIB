// PIER-301: the pier pocket (-127.14, 1.82, 49.44) (ORDER-111 item 3): the colliders round it and the 8-heading probe
// (Normal walk and an Athletic jump, 3.2 s each: past the last net's 2 s), as the local agent's pier108 probe. QS='&stuck301=old' for the A/B.
// Evidence: automated runtime only (SwiftShader).
import { launch, open } from '../tests/lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const QS = process.env.QS || '';
const AT = (process.env.AT || '-127.14,49.44').split(',').map(Number);
const { browser, page } = await launch({ width: 640, height: 360 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + QS);
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await ev(() => { game.testFreeze = true; game.settings.controls = 'classic'; game.step(0.5); P.settle(); P.yardFirst = false; });
await page.addScriptTag({ path: fileURLToPath(new URL('../tests/lib/stucksweep.js', import.meta.url)) });
const r = await ev(([x, z]) => {
  SW.enter('citadel');
  const G = game, PH = G.physics, H = G.hero, DT = 1 / 30;
  const y = PH.groundAt(x, z, 2.6);
  const cols = PH.near(x, z).filter((c) => Math.hypot(c.x - x, c.z - z) < 3).map((c) => ({ t: c.type, x: +c.x.toFixed(2), z: +c.z.toFixed(2), hw: c.hw && +c.hw.toFixed(2), hd: c.hd && +c.hd.toFixed(2), r: c.r, top: +c.top.toFixed(2), bottom: c.bottom, rot: c.rot && +c.rot.toFixed(2), f: Object.keys(c).filter((k) => c[k] === true && !['enabled'].includes(k)).join(','), on: c.enabled !== false && !c.off }));
  const fake = { mv: { x: 0, y: 1 }, act: false, move() { return this.mv; }, down() { return false; }, pressed(k) { return k === 'action' && this.act; }, padAction: false, lastDevice: 'keyboard' };
  const place = (a) => { H.pos.set(x, y, z); H.prevPos.copy(H.pos); H.angle = a; H.resetMotion(); H.vy = 0; H.onGround = true; H.rescue = null; H.sliding = false; H.steer = null; H.coyote = 0; H.jumpBuf = 0; H.passing = null; };
  const res = {};
  for (const mode of ['normal', 'athletic']) {
    H.behaviour = mode; res[mode] = [];
    for (let k = 0; k < 8; k++) {
      place(k * Math.PI / 4); H.stuckAt = null; let best = 0;
      for (let t = 0; t < 3.2; t += DT) { fake.act = mode === 'athletic' && t > 0.05 && t < 0.15; H.update(DT, fake); if (H.onGround) best = Math.max(best, Math.hypot(H.pos.x - x, H.pos.z - z)); }
      res[mode].push(+best.toFixed(2) + (H.pos.y < 1 ? 'sea' : ''));
    }
  }
  H.behaviour = 'normal';
  return { y, cols, res, lip: !!G.world.lipSpot };
}, AT);
console.log(JSON.stringify(r, null, 1));
await browser.close();
