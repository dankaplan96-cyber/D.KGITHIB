// PUMPROOM-277 (P160/P166; PLAN-NEXT stage 6 item 4): the pump room under the lane from the play camera, before
// (`?pump277=old`) and after (the default), the same three spots in both: the stairs (spawn), the bypass by the pier and
// the booster pump's plate and gauge. Per shot: the room's light as the frame had it (R.indoor, the sun's and the sky
// fill's strength, the lamp term's count, the people's ramp level) for the sheet (tools/pump277-sheet.py).
//   SERVE=1 node tools/pump277-shots.mjs <out dir>      TAGS=old,new (default both)  Q=high (Q=high,low: the presets)
//   SPOTS=stairs,bypass,pump (default; culvert: chapter 8's culvert cock and sump, CAMPAIGN-6)
// Automated runtime only (SwiftShader): the pictures show the look, not a GPU's timing.
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const TAGS = (process.env.TAGS || 'old,new').split(','), QS = (process.env.Q || 'high').split(',');
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qPicked: true, qv: 4, v: 2, fps: 'auto' })); } catch {} });
const info = {};
for (const TAG of TAGS) {
  if (TAG !== TAGS[0]) await ev(() => { try { localStorage.clear(); } catch {} });
  await open(page, '?nocine' + (TAG === 'old' ? '&pump277=old' : ''));
  await menu(page, 'new');
  await ev(() => {
    const G = game, f = G.flags;
    // chapter 2's stretch: the square has water, the lane none yet (the thread on, nothing done below)
    f.prologueDone = true; f.intro = true; f.chapter = 1; f.chapterKey = 'project'; f.c1_started = true; f.c1_water = true; f.ct_v = 1; f.ct_dry = true; f.ct_worker = true; f.ct_roomIn = true; f.ct_seen = true;
    G.enterRoom('pumproom', null, true, true);
    for (let i = 0; i < 20; i++) G.step(1 / 30);
  });
  for (const q of QS) for (const spot of (process.env.SPOTS || 'stairs,bypass,pump').split(',')) {
    const r = await ev(({ q, spot }) => {
      const G = game, R = G.room, U = R.pump, h = G.hero;
      if (G.settings.quality !== q || G.settings.qualityAuto) { G.settings.qualityAuto = false; G.settings.quality = q; G.applySettings(); }
      const at = spot === 'stairs' ? { x: R.spawn.x, z: R.spawn.z, a: R.spawn.a } : spot === 'bypass' ? { x: U.pier.x - 1.2, z: U.pier.z + 0.6, a: Math.PI } : spot === 'culvert' ? { x: U.culvert.x, z: U.culvert.z + 1.0, a: Math.PI } : { x: U.plate.front.x, z: U.plate.front.z, a: Math.PI };
      for (let i = 0; i < 40; i++) { h.pos.x = at.x; h.pos.z = at.z; h.angle = at.a; if (i === 0 && G.camRig?.lba) G.camRig.lba.init = false; G.step(1 / 30); }
      G.renderer.render();
      const E = G.env, lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
      return { room: R.id, q: G.settings.quality, indoor: R.indoor || null, sun: +(E.sun.intensity * lum(E.sun.color)).toFixed(3), hemi: +(E.hemi.intensity * lum(E.hemi.color)).toFixed(3),
        term: window.__lamp252 ? window.__lamp252.n() : null, level: window.__ls?.U?.uLsChar?.value?.[0] ?? null, lights: R.lights.map((l) => +l.intensity.toFixed(2)) };
    }, { q, spot });
    const nm = `${spot}-${q}-${TAG}`;
    await page.screenshot({ path: path.join(OUT, nm + '.png'), timeout: 600000 });
    info[nm] = r; console.log(nm, JSON.stringify(r));
  }
}
fs.writeFileSync(path.join(OUT, 'info.json'), JSON.stringify(info, null, 1));
await browser.close();
