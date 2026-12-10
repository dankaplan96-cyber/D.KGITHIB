// #68 stage 2: the embassy's forecourt is walked into by keys (Classic) through the gate sign from the quay and through
// the side gate from the shore path, and the default game (no switch) has no stage-2 exit, lantern or sky flag.
//   SERVE=1 node tools/p68-s12-gate.mjs        Evidence: automated runtime only (SwiftShader).
import { launch, open, menu } from '../tests/lib/boot.mjs';
const { browser, page, errs } = await launch({ width: 640, height: 360 });
await open(page, '?nocine&principal68=1' + (process.env.QS || ''));
await menu(page, 'new');
const out = await page.evaluate(() => {
  const G = game, H = G.hero, res = [];
  G.settings.controls = 'classic'; G.applySettings?.();
  G.regions.ensure('p68', 'gate'); G.enterRoom('p68', null, true, true); for (let i = 0; i < 20; i++) G.step(0.05);
  const R = G.regions.built('p68');
  for (const [name, x, z, a, ok] of [['gate sign from the quay', 46.5, 72.5, Math.PI, (h) => h.z + 2400 < 68.2], ['side gate from the shore path', 54, 64.45, -Math.PI / 2, (h) => h.x - 5200 < 50.2]]) {
    const y = G.physics.groundAt(5200 + x, -2400 + z, 40);
    H.pos.set(5200 + x, y, -2400 + z); H.prevPos.copy(H.pos); H.angle = a; H.resetMotion?.(); for (let i = 0; i < 6; i++) G.step(0.05);
    let t = 0; for (; t < 5 && !ok(H.pos); t += 0.1) P.holdFor(['ArrowUp'], 0.1);
    res.push({ name, pass: ok(H.pos), secs: +t.toFixed(1), at: [H.pos.x - 5200, H.pos.z + 2400].map((v) => +v.toFixed(1)) });
  }
  res.push({ name: 'stage 2 state', exits: R.exits.length, lights: R.lights.length, citadelSky: !!R.env.citadelSky, embDoor: !!R.p68.embDoor });
  return res;
});
for (const r of out) console.log((r.pass === false ? 'FAIL ' : 'PASS ') + JSON.stringify(r));
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 3)).slice(0, 400));
await browser.close();
