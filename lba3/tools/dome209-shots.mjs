// DOME-209: the pictures for captures/dome209 (the air approach, the top at play height, the door sealed and open, the
// stones, the nook), day; `QS` adds to the address (e.g. '&dome209=old' for the before). Run from lba3/: SERVE=1 node
// tools/dome209-shots.mjs. Automated runtime only (SwiftShader).
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
const OUT = process.env.OUT || 'captures/dome209/after', QS = process.env.QS || '', OLD = /dome209=old/.test(QS);
fs.mkdirSync(OUT, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
const v = JSON.parse(fs.readFileSync('tests/fixtures/campaign/base-14.save.json', 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
await open(page, '?nocine' + QS);
await ev((v) => localStorage.setItem('lba3_save_v1', v), v);
await open(page, '?nocine' + QS);
await page.click('[data-act="continue"]', { timeout: 60000 });
await page.waitForFunction(() => game.state === 'play' && !game.trans, null, { timeout: 600000 });
if (!OLD) await page.waitForFunction(() => !!game.world.dome118, null, { timeout: 60000 });
await ev(() => { game.testFreeze = true; game.step(0.5); P.settle(); const h = game.hero; if (game.room) { game.exitRoom({ x: -152, z: -5, a: -1.57 }, true); game.step(0.4); P.settle(); } h.pos.set(-152, game.physics.groundAt(-152, -5, 40), -5); h.angle = -1.57; h.resetMotion?.(); game.camRig?.snap?.(); game.step(0.6); game.story.dome.ready(); game.hud.show?.(false); });
const stats = {};
const save = async (name) => { await page.waitForTimeout(400); await ev(() => game.renderer.render()); await page.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 90, timeout: 240000 }); };
const cam = async (name, c, l) => {
  const d = await ev(([c, l]) => { const G = game, C = G.camera; G.step(0.05); C.position.set(...c); C.lookAt(...l); C.updateMatrixWorld(true); G.renderer.render(); const i = G.renderer.renderer.info; return { calls: i.render.calls, tris: i.render.triangles }; }, [c, l]);
  stats[name] = d; await save(name); console.log(name, JSON.stringify(d));
};
const play = async (name, x, z, a) => { await ev(([x, z, a]) => { const G = game, h = G.hero; h.pos.set(x, G.physics.groundAt(x, z, 40), z); h.angle = a; h.resetMotion?.(); G.camRig?.snap?.(); for (let t = 0; t < 2; t += 0.05) { h.angle = a; G.step(0.05); } }, [x, z, a]); await save(name); console.log(name); };
const views = async (tag) => {
  await cam(tag + '1-air', [-112, 34, 8], [-160, 13, -7]);
  await play(tag + '2-ring', -152, -5, -1.57);
  await cam(tag + '3-door', [-151.5, 15.6, -8.2], [-158.6, 14.3, -10]);
  await cam(tag + '4-stones', [-150, 21, 10], [-161, 13.5, -8]);
  await cam(tag + '5-nook', [-166.4, 15.2, -13.4], [-166.5, 13.7, -18]);
};
await views('a');
if (!OLD) {
  await ev(() => { const D = game.world.dome209; D.chimes[0].lit(true); D.chimes[1].lit(true); });
  await cam('b4-two-lit', [-150, 21, 10], [-161, 13.5, -8]);
  await ev(() => { const f = game.flags; f.dome_door = true; game.story.dome.apply(); game.step(0.2); });
  await cam('c3-door-open', [-151.5, 15.6, -8.2], [-158.6, 14.3, -10]);
  await cam('c5-nook-unsealed', [-166.4, 15.2, -13.4], [-166.5, 13.7, -18]);
  await ev(() => { const f = game.flags; f.dome_prize = true; game.story.dome.apply(); game.step(0.2); });
  await cam('d5-nook-taken', [-166.4, 15.2, -13.4], [-166.5, 13.7, -18]);
}
if (!OLD) { await ev(() => { game.hud.show?.(true); game.enterRoom('dome209in', null, true); for (let t = 0; t < 1.5; t += 0.05) game.step(0.05); const R = game.room, h = game.hero; h.pos.set(R.heart.x - 1.3, 0, R.heart.z + 1.0); h.angle = 2.2; h.resetMotion?.(); game.camRig?.snap?.(); for (let t = 0; t < 1.5; t += 0.05) game.step(0.05); }); await save('e6-inside'); }
fs.writeFileSync(path.join(OUT, 'stats.json'), JSON.stringify(stats, null, 1));
await browser.close();
