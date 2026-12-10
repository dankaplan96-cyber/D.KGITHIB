// NATURE-142 part 2, the herb pots (the user's choice, 10.12): a Water Gardens herb pot before (?nature142b=old) and after,
// at one camera; the after run also builds Ballastra's three groups (harbour, arches, gardens) and reports page errors and
// the pots placed.   SERVE=1 V=after node tools/nature142b-herb.mjs ; SERVE=1 V=before node tools/nature142b-herb.mjs
// Balanced, 1280x720 at deviceScaleFactor 2, frozen. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open } from '../tests/lib/boot.mjs';
const V = process.env.V || 'after', OUT = 'captures/nature142b';
fs.mkdirSync(OUT, { recursive: true });
const { browser, page, errs } = await launch({ width: 1280, height: 720, scale: 2 });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qv: 4, v: 2, fps: 'auto', camDist: 'far', camDistV2: 1, camDistV3: 1 })); } catch {} });
await open(page, '?nocine' + (V === 'before' ? '&nature142b=old' : ''));
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play', null, { timeout: 600000 });
await ev(() => { const G = game; G.testFreeze = true; G.settings.qualityAuto = false; G.applySettings?.(); G.renderer.setAutoRes?.(false); G.step(0.5); document.querySelectorAll('#hud, .hud, #minimap, .tip, #tips').forEach((e) => { e.style.visibility = 'hidden'; }); });
const r = await ev(async () => {
  const G = game, out = {};
  for (const id of ['ballastra', 'bl_arches', 'bl_gardens']) { await G.regions.buildAsync([G.regions.groupOf(id)], 'herb'); out[id] = !!G.regions.built(id); }
  G.enterRoom('bl_gardens', null, true, true); for (let i = 0; i < 30; i++) G.step(0.05);
  const R = G.room, o = R.group.position, x = -50.4 + o.x, z = -18.4 + o.z, y = G.physics.groundAt(x, z, 40);
  const h = G.hero; h.pos.set(x + 4, y, z + 4); h.prevPos.copy(h.pos); for (let i = 0; i < 4; i++) G.step(0.05); if (h.rig?.root) h.rig.root.visible = false;
  const C = G.camera; C.position.set(x + 1.3, y + 1.3, z + 1.6); C.lookAt(x, y + 0.35, z); C.updateMatrixWorld(); G.renderer.render();
  const { STATS613 } = await import('/src/game/props613.js');
  out.placed = Object.fromEntries(Object.entries(STATS613.new).filter(([k]) => /herb/.test(k)));
  out.blocked = G.physics.blockedAt(x, z, y + 0.3, 0.1);   // (the pot's collider still there)
  return out;
});
await page.waitForTimeout(300); await ev(() => game.renderer.render());
await page.screenshot({ path: `${OUT}/herb-${V}.jpg`, quality: 82 });
console.log(V, JSON.stringify(r), 'errors', errs.length, errs.slice(0, 3).join(' | '));
await browser.close(); process.exit(0);
