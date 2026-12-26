// PERF-RESEARCH-613: a loaded save's newly built areas have their shader programs before the first frame
// (src/main.js startContinue; `?perf613load=old`). Chapter 4's fixture (the desert, not built at startup) is loaded by
// the title's Continue path with the game's own loop running; then, with the clock stepped by hand, Twinsen walks a 4 m
// circle with the orbit turning (330 frames). Checks: no drawable in the scene is left with a material that has no
// program at arrival, and no program is made during the walk. The same with `?perf613load=old` shows the fault (the
// check there is that the test still sees it). Automated runtime only (SwiftShader): counts, no times.
//   SERVE=1 node tests/perf613-load.mjs
import { launch, open, checker, done } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const { check } = checker({ info: 'always' });
const save = JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign/base-06.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
async function run(query) {
  const { browser, context, page } = await launch({ width: 320, height: 180 });
  await context.addInitScript(() => { try { if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityAuto: false, qv: 5, v: 2, fps: 'auto' })); } catch { /* */ } });
  await open(page, '?nocine' + query);
  const r = await page.evaluate(async (v) => {
    const G = game, rd = G.renderer.renderer;
    const built0 = !G.regions.missing(['desert']).length;
    localStorage.setItem('lba3_save_v1', v);
    G.testFreeze = false; G.startContinue();
    const t0 = performance.now(); let read = 0, held = false;
    while ((G._loadingAreas || G.state !== 'play' || G.trans || G.gfxHold) && performance.now() - t0 < 400000) {
      await new Promise((r) => setTimeout(r, 50)); held ||= !!G.gfxHold;
      if (G.state === 'dialog' && !G._loadingAreas && !G.trans && read < 40) { G.input.taps.add('KeyE'); read++; }
    }
    G.testFreeze = true;
    // drawables whose material has no program yet
    let bare = 0; const names = [];
    const shown = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
    G.scene.traverse((o) => { if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite) || !o.material || o.name === 'shadowBatch' || !shown(o)) return;   // (shown drawables; the shadow batches are drawn in the shadow pass only)
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (!rd.properties.get(m).programs?.size) { bare++; if (names.length < 5) { const p = []; for (let q = o; q; q = q.parent) if (q.name) p.unshift(q.name); names.push(p.slice(0, 3).join('>') || o.type); } } });
    const h = G.hero, p0 = { x: h.pos.x, y: h.pos.y, z: h.pos.z }, n0 = rd.info.programs.length;
    G.bench.setCamera('orbit'); G.bench.camera(); G.state = 'play';
    for (let i = 0; i < 330; i++) {
      const a = (i / 60) * 0.6; h.pos.set(p0.x + 4 * (Math.cos(a) - 1), p0.y, p0.z + 4 * Math.sin(a));
      const y = G.physics.groundAt(h.pos.x, h.pos.z, p0.y + 2); if (Number.isFinite(y) && Math.abs(y - p0.y) < 3) h.pos.y = y;
      h.vel.set(0, 0); G.camRig.yaw += 0.35 / 60; G.doorCool = 1; G.frame(1 / 60, true);
    }
    return { built0, room: G.room?.id ?? 'citadel', bare, names, made: rd.info.programs.length - n0, programs: rd.info.programs.length, held, ms: Math.round(performance.now() - t0) };
  }, save);
  await browser.close();
  return r;
}
const N = await run('');
console.log('INFO now: ' + JSON.stringify(N));
check('the desert was not built before the load (the case under test)', N.built0 === false && N.room === 'desert', `${N.built0} ${N.room}`);
check('at arrival no shown drawable is left without a program', N.bare === 0, `${N.bare} ${N.names.join(', ')}`);
check('no program is made while walking and turning (330 frames)', N.made === 0, String(N.made));
const O = await run('&perf613load=old');
console.log('INFO ?perf613load=old: ' + JSON.stringify(O));
check('?perf613load=old: as before (materials without a program at arrival, programs made in view)', O.bare > 0 && O.made > 0, `${O.bare} without a program, ${O.made} made in view`);
process.exit(done() ? 1 : 0);
