// FIRSTDRAW-2312 (registry row 463, src/engine/firstdraw2312.js; docs/lba-maturity/FIRSTDRAW-2312.md): Continue's loading picture
// no longer stands for programs that the first frame has to build on the spot. ?firstdraw2312=old: as before.
//   SERVE=1 node tests/firstdraw2312.mjs [parts]
//   1  a save on Citadel: every program a frame draws with until the picture has gone was asked for ahead; old: at least one was not
//   2  a save on Principal Island: the same for its butterflies, hens, buoys and smoke; old: at least four were not
//   3  nothing of the stand-ins is ever drawn, and the title comes no later than before (the times are printed; 1.5 s are judged)
// "On the spot": the frame's own draw makes the program, or draws with one the browser has not finished. (A material worn for the
// first time whose program is there and ready is not: it costs a millisecond or so. The first run of this test counted those too.)
import fs from 'node:fs';
import { launch, open, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' }), only = process.argv.slice(2).filter((a) => /^\d$/.test(a)), on = (n) => !only.length || only.includes(String(n));
const save = (n) => JSON.parse(fs.readFileSync(new URL(`./fixtures/campaign/${n}.save.json`, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;

async function load(q, name) {
  const { browser, page, context } = await launch();
  await context.addInitScript((v) => { try { if (!localStorage.getItem('lba3_save_v1')) localStorage.setItem('lba3_save_v1', v); } catch { /* */ } }, save(name));
  await open(page, '?nocine' + q, { freeze: false });
  await page.waitForTimeout(1500);
  const r = await page.evaluate(async () => {
    const g = game, R = g.renderer.renderer, L = document.querySelector('#loading'), out = { ready: Math.round(g.loadTimes?.total ?? performance.now()), rest: g.loadTimes?.restPrograms ?? null, spot: [], warmDrawn: 0 }, f = R.renderBufferDirect, seen = new Set();
    R.renderBufferDirect = function (cam, sc, geo, mat, obj, grp) {
      const p = R.properties.get(mat).currentProgram, late = !p || !p.isReady(), had = late && new Set(R.info.programs.filter((x) => x.isReady()).map((x) => x.id)), t = performance.now();
      if (/^warm/.test(obj.name)) out.warmDrawn++;
      try { return f.call(this, cam, sc, geo, mat, obj, grp); } finally { const now = R.properties.get(mat).currentProgram; if (late && now && !had.has(now.id) && !seen.has(now.id)) { seen.add(now.id); out.spot.push([Math.round(performance.now() - t), (mat.name || mat.type) + (obj.isInstancedMesh ? ', instanced' : ''), String(obj.name || obj.parent?.name || obj.type).slice(0, 40)]); } }
    };
    const t0 = performance.now(); document.querySelector('[data-act="continue"]').click();
    let up = false; await new Promise((ok) => { const go = () => { const h = L.classList.contains('hidden'); if (!h) up = true; if ((up && h) || performance.now() - t0 > 90000) ok(); else requestAnimationFrame(go); }; requestAnimationFrame(go); });
    out.press = Math.round(performance.now() - t0); out.state = g.state; out.room = g.room?.id || 'citadel'; out.spotMs = out.spot.reduce((a, x) => a + x[0], 0); return out;
  });
  await browser.close(); return r;
}
const T = [];
for (const [n, name, room, least] of [[1, 'base-04', null, 1], [2, 'staged-c17-mid', 'p68', 4]]) {
  if (!on(n)) continue;
  const N = await load('', name), O = await load('&firstdraw2312=old', name); T.push(N, O);
  check(`${n} ${name}: no program built on the spot under the picture (old: ${least} or more)`, N.spot.length === 0 && O.spot.length >= least && (n !== 1 || N.rest > 0) && (!room || (N.room.startsWith(room) && O.room.startsWith(room))), { new: N, old: O });
}
if (on(3) && T.length) { const a = (k) => T.filter((_, i) => i % 2 === k).map((r) => r.ready); check('3 no stand-in drawn; the title no later than before', T.every((r) => r.warmDrawn === 0) && a(0).every((t, i) => t < a(1)[i] + 1500), { ready: { new: a(0), old: a(1) }, press: T.map((r) => r.press) }); }
process.exit(done() ? 1 : 0);
