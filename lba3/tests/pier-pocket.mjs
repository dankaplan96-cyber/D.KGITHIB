// Guard for FEEDBACK-REGISTRY row 105 (the local agent, PIER-301: "the pier pocket still holds him in Normal"). The fix
// (physics.js, `?stuck301=old`): from the pocket at (-127.14, 49.44) he walks out in Normal. Here, as
// tools/pier-pocket-probe.mjs: Twinsen set in the pocket facing each of 8 headings, Up held 3.2 s in Normal (and an
// Athletic jump): in Normal he gets at least 0.9 m out on the ground in every heading. `?stuck301=old` holds him at
// 0.17 m in five headings, so the check would catch a return.
//   SERVE=1 node tests/pier-pocket.mjs
// Evidence: automated runtime only (SwiftShader).
import { launch, open, checker, done } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const { check } = checker({ info: 'always' });
const AT = [-127.14, 49.44];
async function probe(QS) {
const { browser, page } = await launch({ width: 640, height: 360 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + QS);
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await ev(() => { game.testFreeze = true; game.settings.controls = 'classic'; game.step(0.5); P.settle(); P.yardFirst = false; });
await page.addScriptTag({ path: fileURLToPath(new URL('./lib/stucksweep.js', import.meta.url)) });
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
await browser.close();
return { normal: r.res.normal.map(parseFloat), athletic: r.res.athletic };
}
const now = await probe('');
check('1. from the pier pocket, Up held in Normal: he gets at least 0.9 m out in all 8 headings', now.normal.length === 8 && now.normal.every((d) => d >= 0.9), now);
const old = await probe('&stuck301=old');
check('2. ?stuck301=old holds him (under 0.5 m) in some heading: the check above would catch a return', old.normal.some((d) => d < 0.5), old);
process.exit(done());
