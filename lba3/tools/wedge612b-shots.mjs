// WEDGE-612 (3)/(4): close frames of the two spots, before and after (docs/lba-maturity/WEDGE-612.md):
//   SERVE=1 node tools/wedge612b-shots.mjs <dir>/before '&wedge612=old'   and   SERVE=1 node tools/wedge612b-shots.mjs <dir>/after
//   then python3 tools/wedge612b-sheet.py <dir> captures/wedge-612b/sheet.jpg
// The camera is placed by hand (G.testFreeze), Twinsen stands by the spot for scale. Evidence: automated runtime only (SwiftShader).
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const QUERY = process.argv[3] || '';
// spot: where the camera looks (at or by the notch); hero: where he stands (x, z, facing); cam: the camera
const LIST = [
  { name: 'knartas', area: 'isle_knartas', spot: [2194.44, 2.59, 1763.92], hero: [2194.5, 1762.3, 0.4], cam: [2197.6, 6.4, 1760.2] },
  { name: 'liftdock', area: 'isle_liftdock', spot: [4201.6, 6.74, 1807.1], hero: [4204.4, 1806.3, -1.2], cam: [4202.9, 10.4, 1803.0] },
];
const { browser, page } = await launch({ width: 960, height: 540 });
page.setDefaultTimeout(1800000);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityChosenByHand: true, qv: 6, v: 2 })); } catch {} });
await open(page, '?nocine' + QUERY);
await menu(page, 'new');
await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 900000 });
await page.evaluate(() => { const G = game; for (let i = 0; i < 40 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } document.querySelectorAll('#hud, #objective, #touch, #floats, #toast, #prompt').forEach((e) => (e.style.visibility = 'hidden')); });
const out = [];
for (const s of LIST) {
  const r = await page.evaluate(async (s) => {
    const G = game;
    try {
      G.testFreeze = false;
      if (!G.regions.ensure(s.area, 'shots')) return { err: 'not built' };
      const [hx, hz, ha] = s.hero;
      G.enterRoom(s.area, { x: hx, z: hz, a: ha }, true, true);
      for (let i = 0; i < 60; i++) G.step(1 / 30);
      G.hero.pos.set(hx, G.physics.groundAt(hx, hz, s.spot[1] + 1), hz); G.hero.angle = ha;
      for (let i = 0; i < 20; i++) G.step(1 / 30);
      G.testFreeze = true;
      G.camera.position.set(...s.cam); G.camera.lookAt(...s.spot); G.camera.updateMatrixWorld();
      G.renderer.render(G.scene, G.camera);
      // the solids round the spot (for the record: the moved piece and its neighbours)
      const cols = G.physics.colliders.filter((c) => c.enabled && Math.hypot(c.x - s.spot[0], c.z - s.spot[2]) < 2.2 && c.top > s.spot[1] + 0.3 && !(c.hw > 2)).map((c) => `${c.fill ? 'chamfer ' : ''}${c.type} ${c.type === 'cyl' ? 'r' + c.r.toFixed(2) : c.hw.toFixed(2) + 'x' + c.hd.toFixed(2)} @${c.x.toFixed(2)},${c.z.toFixed(2)}`);
      return { room: G.room?.id, hero: [+G.hero.pos.x.toFixed(2), +G.hero.pos.y.toFixed(2), +G.hero.pos.z.toFixed(2)], cols };
    } catch (e) { return { err: String(e).slice(0, 160) }; }
  }, s);
  if (!r.err) await page.screenshot({ path: `${OUT}/${s.name}.jpg`, quality: 85, type: 'jpeg', timeout: 600000 });
  out.push({ name: s.name, ...r });
  console.log(s.name, JSON.stringify(r));
}
fs.writeFileSync(`${OUT}/shots.json`, JSON.stringify(out, null, 1));
await browser.close();
