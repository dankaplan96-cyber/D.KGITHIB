// DENSE-512: the play camera at each place it changed (docs/lba-maturity/DENSE-512.md), the same frames before and after:
//   SERVE=1 node tools/dense512-shots.mjs <dir>/before '&dense512=old'   and   SERVE=1 node tools/dense512-shots.mjs <dir>/after
//   then python3 tools/dense512-sheet.py <dir> captures/dense-512/sheet.jpg
// A frame: { name, area (a region id; none: Citadel), x, z, a (Twinsen's facing) } or only an area (its spawn, as
// tools/tour-shots.mjs enters it). Evidence: automated runtime only (SwiftShader).
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const LIST = [
 {"name":"01-cit-junction-from-west","x":-48.5,"z":32.5,"a":1.57},
 {"name":"02-cit-junction-from-south","x":-44,"z":40.5,"a":2.6},
 {"name":"03-cit-junction-from-bridge","x":-37.5,"z":31.6,"a":-1.57},
 {"name":"04-isle-celebration-landing","area":"isle_celebration"},
 {"name":"05-gardens-gate-tour-frame","area":"bl_gardens"},
 {"name":"06-gardens-plaza-east","area":"bl_gardens","x":2950,"z":-4600,"a":1.57},
 {"name":"07-gardens-plaza-north","area":"bl_gardens","x":2958,"z":-4580,"a":3.14},
 {"name":"08-gardens-plaza-west","area":"bl_gardens","x":2964,"z":-4596,"a":-1.57}
];
const QUERY = process.argv[3] || '';
const { browser, page } = await launch({ width: 960, height: 540 });
page.setDefaultTimeout(1800000);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityChosenByHand: true, qv: 6, v: 2 })); } catch {} });
await open(page, '?nocine' + QUERY);
await menu(page, 'new');
await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 900000 });
await page.evaluate(() => { const G = game; for (let i = 0; i < 40 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } document.querySelectorAll('#hud, #objective, #touch, #floats, #toast, #prompt').forEach((e) => (e.style.visibility = 'hidden')); });
if (process.env.CENSUS) {
  const c = await page.evaluate(() => { const W = game.world; return { dress: (W.cityDress?.items || []).filter((i) => /sign|board|info|kiosk/.test(i.name)).map((i) => [i.name, +i.x.toFixed(2), +i.z.toFixed(2)]), signs: W.signs, stops: (W.cartStops?.stops || []).map((s) => [s.id, s.post]) }; });
  console.log(JSON.stringify(c));
}
for (const s of LIST) {
  const r = await page.evaluate(async (s) => {
    const G = game;
    try {
      if (s.area && s.area !== 'citadel') { const Q = G.regions.ensure(s.area, 'tour'); if (!Q) return { err: 'not built' }; if (G.room?.id !== s.area) G.enterRoom(s.area, null, true, true); }
      else if (G.room) G.exitRoom({ x: s.x, z: s.z, a: s.a }, true, true);
      if (s.x != null) { G.hero.pos.set(s.x, G.physics.groundAt(s.x, s.z, s.y ?? Infinity), s.z); G.hero.angle = s.a ?? 0; if (G.hero.vel) G.hero.vel.set(0, 0, 0); }
      if (s.hour != null && G.setHour) G.setHour(s.hour);
      for (let i = 0; i < 60; i++) G.step(1 / 30);
      if (s.x != null) { G.hero.pos.x = s.x; G.hero.pos.z = s.z; G.hero.angle = s.a ?? 0; for (let i = 0; i < 30; i++) G.step(1 / 30); }
      G.renderer.render();
      return { at: [+G.hero.pos.x.toFixed(1), +G.hero.pos.y.toFixed(2), +G.hero.pos.z.toFixed(1)], room: G.room?.id || null };
    } catch (e) { return { err: String(e).slice(0, 160) }; }
  }, s);
  if (!r.err) await page.screenshot({ path: `${OUT}/${s.name}.jpg`, quality: 82, type: 'jpeg', timeout: 600000 });
  console.log(s.name, JSON.stringify(r));
}
await browser.close();
