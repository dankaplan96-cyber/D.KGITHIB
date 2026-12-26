// SHADER-BRANCH (task #4): the same frozen views with the shaders as they were (?shbranch=old) and as they are; the two
// sets are compared pixel by pixel (tools/shbranch-diff.py). Views: the sea and sky from Principal Island's pier, the
// island's west beach (the seabed through the shallows), Citadel's harbour; by day and by night.
//   SERVE=1 V=new node tools/shbranch-shots.mjs ; SERVE=1 V=old node tools/shbranch-shots.mjs
// Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open } from '../tests/lib/boot.mjs';
const V = process.env.V || 'new', OUT = 'captures/shbranch/' + V; fs.mkdirSync(OUT, { recursive: true });
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
const logs = []; page.on('console', (m) => { if (/SHADER-BRANCH|THREE.WebGLProgram|shader error/i.test(m.text())) logs.push(m.text().slice(0, 300)); });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qv: 4, v: 2, fps: 'auto', camDist: 'far', camDistV2: 1, camDistV3: 1 })); } catch {} });
for (const sky of ['', '&sky=night']) {
  await open(page, '?nocine' + sky + (V === 'old' ? '&shbranch=old' : ''));
  await page.click('[data-act="new"]');
  if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
  await page.waitForFunction(() => game.state === 'play', null, { timeout: 600000 });
  await ev(() => { const G = game; G.testFreeze = true; G.settings.qualityAuto = false; G.applySettings?.(); G.renderer.setAutoRes?.(false); G.step(0.5); document.querySelectorAll('#hud, .hud, #minimap, .tip, #tips').forEach((e) => { e.style.visibility = 'hidden'; }); });
  const shot = async (name, room, hero, cam, at) => {
    await ev(async ([room, hero, cam, at]) => {
      const G = game;
      if (room) { G.regions.ensure(room, 'shb'); G.enterRoom(room, null, true, true); } else if (G.room) G.exitRoom({ x: hero[0], z: hero[1], a: 0 }, true, true);
      G.doorCool = 999; for (let i = 0; i < 40; i++) G.step(0.05);
      await new Promise((r) => setTimeout(r, 3000));
      const h = G.hero; h.pos.set(hero[0], G.physics.groundAt(hero[0], hero[1], 40), hero[1]); h.prevPos.copy(h.pos); for (let i = 0; i < 20; i++) G.step(0.05);
      if (h.rig?.root) h.rig.root.visible = false;
      for (const n of G.npcs) if (n.rig?.root) n.rig.root.visible = false;   // (people move between two runs: the shaders are the subject)
      const C = G.camera; C.position.set(cam[0], cam[1], cam[2]); C.lookAt(at[0], at[1], at[2]); C.updateMatrixWorld(); G.renderer.render();
    }, [room, hero, cam, at]);
    await page.waitForTimeout(300); await ev(() => game.renderer.render());
    await page.screenshot({ path: `${OUT}/${name}${sky ? '-night' : ''}.png`, timeout: 600000 });
    console.log(name + (sky ? '-night' : ''));
  };
  const X = 5200, Z = -2400;
  await shot('p68-pier-seaward', 'p68', [X - 6, Z + 72], [X - 6, 4, Z + 78], [X - 6, 1.5, Z + 130]);
  await shot('p68-west-beach', 'p68', [X - 84, Z + 70], [X - 84, 2.6, Z + 86], [X - 104, 0.6, Z + 74]);
  await shot('citadel-harbour', null, [-45, 76], [-45, 4.5, 68], [-45, 1.5, 100]);
}
console.log('shader log', logs.length, logs.slice(0, 5)); console.log('errors', errs.length, errs.slice(0, 3));
await browser.close(); process.exit(0);
