// SKY-279: matched before/after pictures of the sky (Zeelich's blue hour, night and day, Twinsun's dawn and noon, the
// title's fly-over) and the cost at each view, for the sheet (tools/sky261-sheet.py reads the same files; NAMES there).
// Pictures and info json go to <out dir> (keep raw captures out of git: a scratch folder).
//   SERVE=1 TAG=before QUERY=sky279=old node tools/sky279-shots.mjs <out dir>     SKY-261's sky (before this change)
//   SERVE=1 TAG=after node tools/sky279-shots.mjs <out dir>                       the new sky (the default)
//   ONLY=dawn,noon   some views; LOW=1 also counts Low at the noon view
// As tools/sky261-shots.mjs: one browser, 1280 x 720, High (hand-picked), `?weather=1`, the hour and the weather forced
// per view, a new game. The render's time over 10 frames is SwiftShader's on this machine's CPU, NOT a GPU's time.
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const TAG = process.env.TAG || 'before', ONLY = process.env.ONLY?.split(',');
// at: [x, z, heading]; phase: the weather's day (0.02 dawn, 0.3 noon, 0.72 golden hour, 0.8 sunset, 0.865 blue hour,
// 0.93 night); wx: the weather forced; near: Settings → Camera distance Near; room: a region (Zeelich)
const VIEWS = [
  ['dawn', { at: [-121, 44, 0.1], phase: 0.03, near: true }],          // first light from the pier, south over the sea
  ['dawn-sun', { at: [-121, 44, 2.3], phase: 0.03, near: true }],      // the same, towards the rising sun (north-east)
  ['noon', { at: [-121, 44, 0.28], phase: 0.3, near: true }],          // the pier by day, towards the lighthouse
  ['zeelich-dusk', { room: 'zeelich', zphase: 0.865, near: true, turn: 5.0 }],    // Zeelich's sky pier in the blue hour, towards the set sun's glow
  ['zeelich-night', { room: 'zeelich', zphase: 0.93, near: true, turn: 1.0 }],     // Zeelich at night, towards its lilac moon (north-east)
  ['zeelich-noon', { room: 'zeelich', zphase: 0.3, near: true, turn: 2.1 }],      // Zeelich by day, out over the cloud sea
  ['zeelich-harbour-noon', { room: 'isle_knartas', zphase: 0.3, near: true, isle: [-14, -27, -Math.PI / 2] }],   // Knartas' harbour (WATER-265's sea in Zeelich's colours) by day
  ['zeelich-harbour-night', { room: 'isle_knartas', zphase: 0.93, near: true, isle: [-14, -27, -Math.PI / 2] }],  // and at night
  ['title-dawn', { title: 0.03 }],                                     // the title's fly-over (the most sky the game shows) at dawn
  ['title-noon', { title: 0.3 }],                                      // and at noon (its overhead clouds)
  // (tip: the camera held and tipped up by that many radians, the same heading: the dome itself, more than any play view
  //  shows of it; for judging the clouds, not a game view)
  ['title-noon-up', { title: 0.3, tip: 0.3 }],                         // the title's sky at noon, tipped up
  ['zeelich-dusk-up', { room: 'zeelich', zphase: 0.865, turn: 5.0, near: true, tip: 0.12 }],   // Zeelich's blue hour, tipped up
  ['zeelich-night-up', { room: 'zeelich', zphase: 0.93, turn: 1.0, near: true, tip: 0.12 }],   // Zeelich's night, tipped up
];
const TIP = (t) => { const G = game, c = G.camera, f = c.getWorldDirection(c.position.clone()); c.rotation.set(t, Math.atan2(-f.x, -f.z), 0, 'YXZ'); c.updateMatrixWorld(); G.renderer.render(); };
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qPicked: true, qv: 4, v: 2, fps: 'auto' })); } catch {} });
await open(page, '?nocine&weather=1');
const res = {};
// (the title's views first, before New Game)
for (const [name, s] of VIEWS) {
  if (s.title == null || (ONLY && !ONLY.includes(name))) continue;
  // (the title's camera and the clouds' drift run on the game's time: the loop held and the time pinned, so both runs
  //  show the same frame)
  const r = await ev(([ph, tip, TIP]) => { const G = game; G.benchIdle = () => {}; G.weather.force('clear', 0, 'twinsun'); G.weather.setPhase(ph, 'twinsun'); for (let i = 0; i < 90; i++) { G.time = 40; G.env.time = 40; G.env._cloud?.set(1.3, 0.4); G.step(1 / 30); } G.renderer.render(); if (tip) (0, eval)(`(${TIP})`)(tip); return { state: window.__ls?.sky?.state, cam: G.camera.position.toArray().map((v) => +v.toFixed(1)) }; }, [s.title, s.tip || 0, TIP.toString()]);
  res[`${name}-high-${TAG}`] = r;
  await page.screenshot({ path: path.join(OUT, `${name}-${TAG}.png`), timeout: 600000 });
}
await ev(() => { game.benchIdle = null; });
await menu(page, 'new');
await ev(() => { window.__seen = new Set(game.renderer.renderer.info.programs.map((p) => p.id)); });
const IF = path.join(OUT, `info-${TAG}.json`), old = fs.existsSync(IF) ? JSON.parse(fs.readFileSync(IF, 'utf8')).res : {};
const save = () => fs.writeFileSync(IF, JSON.stringify({ tag: TAG, query: process.env.QUERY || '', res: { ...old, ...res }, errs: errs.slice(0, 20) }, null, 1));
const quality = (q) => ev((q) => { const G = game; if (G.settings.quality === q && !G.settings.qualityAuto) return; G.settings.qualityAuto = false; G.settings.quality = q; G.applySettings(); G.step(0.5); }, q);
const place = (s) => ev((s) => {
  const G = game, h = G.hero;
  G.weather.force(s.wx || 'clear', 0, 'twinsun'); G.weather.setPhase(s.phase ?? 0.3, 'twinsun');
  G.weather.force('clear', 0, 'zeelich'); G.weather.setPhase(s.zphase ?? 0.3, 'zeelich');
  if (window.__ls?.sky) window.__ls.sky.wetPin = s.rain ? 1 : 0;
  if (G.settings.camDist !== (s.near ? 'near' : 'far')) { G.settings.camDist = s.near ? 'near' : 'far'; G.applySettings(); }
  if (s.room) { P.settle(); if (G.room?.id !== s.room) { G.enterRoom(s.room, null, true, true); window.__a0 = h.angle; } if (s.turn) h.angle = window.__a0 + s.turn; if (s.isle) { const g = G.room.group.position, x = g.x + s.isle[0], z = g.z + s.isle[1]; h.pos.set(x, G.physics.groundAt(x, z), z); h.angle = s.isle[2]; } }
  else { if (G.room) G.exitRoom({ x: s.at[0], z: s.at[1], a: s.at[2] }, true, true); else h.pos.set(s.at[0], G.physics.groundAt(s.at[0], s.at[1]), s.at[1]); h.angle = s.at[2]; }
  G.bench?.setCamera?.('follow');
  if (G.camRig) { G.camRig.yaw = h.angle + Math.PI; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.snap?.(); }
  for (let i = 0; i < 60; i++) G.step(1 / 30);
}, s);
const measure = () => ev(() => {
  const G = game, Rr = G.renderer.renderer, gl = Rr.getContext();
  for (let i = 0; i < 4; i++) G.step(1 / 30);
  G.step(0); G.renderer.render();
  Rr.info.autoReset = false; Rr.info.reset(); G.renderer.render(); const i = Rr.info; Rr.info.autoReset = true;
  const fresh = []; for (const p of i.programs) if (!window.__seen.has(p.id)) { window.__seen.add(p.id); fresh.push(p.name); }
  const fw = new G.camera.position.constructor(); G.camera.getWorldDirection(fw);
  const out = { fwd: fw.toArray().map((v) => +v.toFixed(2)), room: G.room?.id || 'citadel', q: G.settings.quality, state: window.__ls?.sky?.state, calls: i.render.calls, tris: i.render.triangles, programs: i.programs.length, newHere: fresh, textures: i.memory.textures, geometries: i.memory.geometries };
  const t = []; for (let k = 0; k < 10; k++) { const t0 = performance.now(); G.renderer.render(); gl.finish(); t.push(performance.now() - t0); }
  t.sort((a, b) => a - b); out.renderMs = [+t[5].toFixed(1), +t[9].toFixed(1)];
  // (the light and the sky's frame update, LS.apply's own timer: the mean over 20 frames)
  if (window.__ls?.stats) { let m = 0; for (let k = 0; k < 20; k++) { G.step(1 / 60); m += window.__ls.stats.ms; } out.lightMs = +(m / 20).toFixed(4); G.renderer.render(); }
  return out;
});
for (const [name, s] of VIEWS) {
  if (s.title != null || (ONLY && !ONLY.includes(name))) continue;
  await place(s);
  if (s.tip) {
    await ev(([tip, TIP]) => { game.benchIdle = () => {}; game.step(0); (0, eval)(`(${TIP})`)(tip); }, [s.tip, TIP.toString()]);
    await page.screenshot({ path: path.join(OUT, `${name}-${TAG}.png`), timeout: 600000 });
    await ev(() => { game.benchIdle = null; });
    continue;
  }
  const r = await measure();
  res[`${name}-high-${TAG}`] = r; console.log(name, 'high', JSON.stringify(r)); save();
  await page.screenshot({ path: path.join(OUT, `${name}-${TAG}.png`), timeout: 600000 });
  if (name === 'noon' && process.env.LOW) {
    await quality('low'); await place(s);
    const l = await measure();
    res[`${name}-low-${TAG}`] = l; console.log(name, 'low', JSON.stringify(l)); save();
    await page.screenshot({ path: path.join(OUT, `${name}-low-${TAG}.png`), timeout: 600000 });
    await quality('high');
  }
}
save();
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 5)).slice(0, 2000));
await browser.close();
