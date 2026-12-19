// A picture tour (the checklist's "a picture tour of every area", for the user to catch what still does not look good):
// a new game, Balanced, noon (the tests' boot: weather off), every outdoor area the game builds entered the way the
// flicker sweep does (regions.ensure + enterRoom) and Citadel at four of its places; at each, the play camera behind
// Twinsen after a moment, one picture (960 × 540, the HUD hidden).
//   SERVE=1 node tools/tour-shots.mjs <out dir>          then: python3 tools/tour-sheet.py <out dir>
// Evidence: automated runtime only (SwiftShader): the look in the software renderer, not the user's GPU.
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const OUT = process.argv[2] || 'captures/tour'; fs.mkdirSync(OUT, { recursive: true });
const { browser, page } = await launch({ width: 960, height: 540 });
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityChosenByHand: true, qv: 6, v: 2 })); } catch {} });
await open(page, '?nocine');
await menu(page, 'new');
await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 600000 });
await page.evaluate(() => { const G = game; for (let i = 0; i < 40 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } document.querySelectorAll('#hud, #objective, #touch').forEach((e) => (e.style.visibility = 'hidden')); });
const CIT = [['citadel-square', -42, 4, Math.PI], ['citadel-home', -44.5, 70, Math.PI], ['citadel-harbour', -100, 40, -Math.PI / 2], ['citadel-hill', -20, -40, 0]];
const areas = await page.evaluate(() => [...game.regions.of.keys()].filter((id) => game.regions.centreOf(id)?.outdoor));
const list = [...CIT.map((c) => ({ id: c[0], cit: c })), ...areas.map((id) => ({ id }))];
const done = [];
for (const a of list) {
  const r = await page.evaluate(async (a) => {
    const G = game;
    try {
      if (a.cit) { const [, x, z, ang] = a.cit; if (G.room) G.exitRoom({ x, z, a: ang }, true, true); else { G.hero.pos.set(x, G.physics.groundAt(x, z), z); G.hero.angle = ang; } }
      else { const Q = G.regions.ensure(a.id, 'tour'); if (!Q) return { err: 'not built' }; G.enterRoom(a.id, null, true, true); }
      for (let i = 0; i < 60; i++) G.step(1 / 30);
      G.renderer.render();
      return { at: [+G.hero.pos.x.toFixed(1), +G.hero.pos.z.toFixed(1)], room: G.room?.id || null };
    } catch (e) { return { err: String(e).slice(0, 120) }; }
  }, a);
  if (!r.err) await page.screenshot({ path: `${OUT}/${String(done.length + 1).padStart(2, '0')}-${a.id}.jpg`, quality: 82, timeout: 600000 });
  done.push({ id: a.id, ...r });
  console.log(a.id, JSON.stringify(r));
}
fs.writeFileSync(`${OUT}/tour.json`, JSON.stringify(done, null, 1));
await browser.close();
