// SKY-261: matched before/after pictures of the sky from the play camera, and the cost at each view, for the sheet
// (tools/sky261-sheet.py). Pictures and info json go to <out dir> (keep raw captures out of git: a scratch folder).
//   SERVE=1 TAG=before QUERY=sky261=old node tools/sky261-shots.mjs <out dir>     the old sky
//   SERVE=1 TAG=after node tools/sky261-shots.mjs <out dir>                       the new sky (the default)
//   ONLY=dawn,noon   some views; LOW=1 also counts Low at the noon view
// One browser, 1280 x 720, High (hand-picked), `?weather=1` in both runs (the hour and the weather forced per view, so
// both runs show the same hour), a new game. Per view: one frame's draw calls, triangles, programs (and those first made
// here), textures; the render's time over 10 frames (median, p90: SwiftShader on this machine's CPU, NOT a GPU's time)
// and the sky's own frame update (CPU). Automated runtime only (SwiftShader).
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const TAG = process.env.TAG || 'before', ONLY = process.env.ONLY?.split(',');
// at: [x, z, heading]; phase: the weather's day (0.02 dawn, 0.3 noon, 0.72 golden hour, 0.8 sunset, 0.865 blue hour,
// 0.93 night); wx: the weather forced; near: Settings → Camera distance Near; room: a region (Zeelich)
const VIEWS = [
  ['dawn', { at: [-121, 44, 0.1], phase: 0.03, near: true }],          // first light from the pier, south over the sea (the sun behind, in the north-east)
  ['noon', { at: [-121, 44, 2.45], phase: 0.3, near: true }],          // the pier by day, north-east over the harbour (the moon by day)
  ['golden', { at: [-121, 44, 0.28], phase: 0.72, near: true }],       // the golden hour, the same view
  ['sunset', { at: [-121, 44, -0.25], phase: 0.8, near: true }],       // the pier's leg towards the low sun
  ['blue', { at: [-121, 44, 0.28], phase: 0.865, near: true }],        // the blue hour, towards the lighthouse
  ['night', { at: [-121, 44, 2.45], phase: 0.93, near: true }],        // night, north-east over the harbour (the Emerald Moon)
  ['night-lh', { at: [-121, 44, 0.28], phase: 0.93, near: true }],     // night, towards the lighthouse
  ['rain', { at: [-121, 44, 0.28], phase: 0.3, wx: 'rain', rain: true, near: true }],   // the pier in the rain
  ['zeelich', { room: 'zeelich', zphase: 0.8, near: true, turn: 2.1 }],           // Zeelich's landing at sunset, out over the cloud sea
  ['zeelich-night', { room: 'zeelich', zphase: 0.93, near: true, turn: 2.1 }],    // Zeelich at night, the same view
  ['title-sunset', { title: 0.8 }],                                    // the title's fly-over (the most sky the game shows) at sunset
  ['title-night', { title: 0.93 }],                                    // and at night
];
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qPicked: true, qv: 4, v: 2, fps: 'auto' })); } catch {} });
await open(page, '?nocine&weather=1');
const res = {};
// (the title's views first, before New Game)
for (const [name, s] of VIEWS) {
  if (s.title == null || (ONLY && !ONLY.includes(name))) continue;
  const r = await ev((ph) => { const G = game; G.weather.force('clear', 0, 'twinsun'); G.weather.setPhase(ph, 'twinsun'); for (let i = 0; i < 30; i++) G.step(1 / 30); G.renderer.render(); return { state: window.__ls?.sky?.state }; }, s.title);
  res[`${name}-high-${TAG}`] = r;
  await page.screenshot({ path: path.join(OUT, `${name}-${TAG}.png`), timeout: 600000 });
}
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
  if (s.room) { P.settle(); if (G.room?.id !== s.room) { G.enterRoom(s.room, null, true, true); window.__a0 = h.angle; } if (s.turn) h.angle = window.__a0 + s.turn; }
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
  const out = { room: G.room?.id || 'citadel', q: G.settings.quality, state: window.__ls?.sky?.state, calls: i.render.calls, tris: i.render.triangles, programs: i.programs.length, newHere: fresh, textures: i.memory.textures, geometries: i.memory.geometries };
  const t = []; for (let k = 0; k < 10; k++) { const t0 = performance.now(); G.renderer.render(); gl.finish(); t.push(performance.now() - t0); }
  t.sort((a, b) => a - b); out.renderMs = [+t[5].toFixed(1), +t[9].toFixed(1)];
  // (the light and the sky's frame update, LS.apply's own timer: the mean over 20 frames)
  if (window.__ls?.stats) { let m = 0; for (let k = 0; k < 20; k++) { G.step(1 / 60); m += window.__ls.stats.ms; } out.lightMs = +(m / 20).toFixed(4); G.renderer.render(); }
  return out;
});
for (const [name, s] of VIEWS) {
  if (s.title != null || (ONLY && !ONLY.includes(name))) continue;
  await place(s);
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
