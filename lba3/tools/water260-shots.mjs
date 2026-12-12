// WATER-260: matched before/after pictures from the play camera and the cost at each spot, for the sheet
// (tools/water260-sheet.py). Pictures and info json go to <out dir> (keep raw captures out of git: a scratch folder).
//   SERVE=1 TAG=before node tools/water260-shots.mjs <out dir>                     the game as it is
//   SERVE=1 TAG=after QUERY=water260=1 node tools/water260-shots.mjs <out dir>     the new water
//   ONLY=harbour,beach   some views; LOW=0 skips the Low counts
// One browser, 1280 x 720, High, `?weather=1` in both runs (the hour and the rain forced per view, so both runs show the
// same sky), a new game. Per view: one frame's draw calls, triangles, programs (in all and first made here), textures,
// geometries; the render's time over 12 frames (median, p90: SwiftShader on this machine's CPU, NOT a GPU's time) and the
// water's own update (CPU, ms). Low's counts at the three fixed spots (harbour, beach, sunset) with the same view.
// Automated runtime only (SwiftShader).
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const TAG = process.env.TAG || 'before', ONLY = process.env.ONLY?.split(',');
// at: [x, z, heading]; phase: the weather's day (0.3 noon, 0.8 sunset, 0.92 night); wx: the weather forced; near: Settings
// → Camera distance Near (the default Far otherwise); fixed: one of the three spots counted on Low too
const VIEWS = [
  ['harbour', { at: [-118, 40, 0.22], phase: 0.3, fixed: true }],                  // the harbour's quay and L pier by day
  ['beach', { at: [-77, 95.5, 0], phase: 0.3, fixed: true }],                      // the bay's beach and shallows (the bay rocks: chapter 1's warm stones)
  ['fish', { at: [-77, 98.6, 0], phase: 0.3, near: true }],                        // the bay's shallows close: a school
  ['sunset', { at: [-121, 44, -0.25], phase: 0.8, near: true, fixed: true }],      // the pier's leg towards the low sun
  ['night', { at: [-118, 40, -1.3], phase: 0.93, near: true }],                    // the quay at night, west over the sea
  ['night-beach', { at: [-77, 95.5, 3.14], phase: 0.93, near: true }],             // the bay at night, north over the shallows
  ['rain', { at: [-118, 40, 0.22], phase: 0.3, wx: 'rain', rain: true }],          // the harbour in the rain
];
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qPicked: true, qv: 4, v: 2, fps: 'auto' })); } catch {} });
await open(page, '?nocine&weather=1');
await menu(page, 'new');
await ev(() => { window.__seen = new Set(game.renderer.renderer.info.programs.map((p) => p.id)); });
const res = {};
const IF = path.join(OUT, `info-${TAG}.json`), old = fs.existsSync(IF) ? JSON.parse(fs.readFileSync(IF, 'utf8')).res : {};
const save = () => fs.writeFileSync(IF, JSON.stringify({ tag: TAG, query: process.env.QUERY || '', res: { ...old, ...res }, w260: res._w260 || null, errs: errs.slice(0, 20) }, null, 1));
const quality = (q) => ev((q) => { const G = game; if (G.settings.quality === q && !G.settings.qualityAuto) return; G.settings.qualityAuto = false; G.settings.quality = q; G.applySettings(); G.step(0.5); }, q);
const place = (s) => ev((s) => {
  const G = game, h = G.hero;
  G.weather.force(s.wx || 'clear', 0, 'twinsun'); G.weather.setPhase(s.phase ?? 0.3, 'twinsun');
  if (window.__ls?.sky) window.__ls.sky.wetPin = s.rain ? 1 : 0;
  if (G.settings.camDist !== (s.near ? 'near' : 'far')) { G.settings.camDist = s.near ? 'near' : 'far'; G.applySettings(); }
  if (G.room) G.exitRoom({ x: s.at[0], z: s.at[1], a: s.at[2] }, true, true); else h.pos.set(s.at[0], G.physics.groundAt(s.at[0], s.at[1]), s.at[1]);
  h.angle = s.at[2]; G.bench?.setCamera?.('follow');
  if (G.camRig) { G.camRig.yaw = h.angle + Math.PI; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.snap?.(); }
  for (let i = 0; i < 45; i++) G.step(1 / 30);
}, s);
const measure = () => ev(() => {
  const G = game, Rr = G.renderer.renderer, gl = Rr.getContext();
  for (let i = 0; i < 4; i++) { G.step(1 / 30); }
  G.step(0); G.renderer.render();
  Rr.info.autoReset = false; Rr.info.reset(); G.renderer.render(); const i = Rr.info; Rr.info.autoReset = true;
  const fresh = []; for (const p of i.programs) if (!window.__seen.has(p.id)) { window.__seen.add(p.id); fresh.push(p.name); }
  const out = { q: G.settings.quality, calls: i.render.calls, tris: i.render.triangles, programs: i.programs.length, newHere: fresh, textures: i.memory.textures, geometries: i.memory.geometries, water: G.env.water.material.name || 'today', fish: (window.__w260?.fish || []).filter((f) => f.mesh.visible).length };
  // the render's time (SwiftShader: the CPU rasterises; relative only) and the water's own frame update
  const t = []; for (let k = 0; k < 12; k++) { const t0 = performance.now(); G.renderer.render(); gl.finish(); t.push(performance.now() - t0); }
  t.sort((a, b) => a - b); out.renderMs = [+t[6].toFixed(1), +t[10].toFixed(1)];
  if (window.__w260) { const t0 = performance.now(); for (let k = 0; k < 1000; k++) window.__w260.update(G, 1 / 60); out.w260UpdateMs = +((performance.now() - t0) / 1000).toFixed(4); }   // (the mean of 1000 calls: one call is under the timer's resolution)
  return out;
});
res._w260 = await ev(() => window.__w260 ? window.__w260.stats : null);
for (const [name, s] of VIEWS) {
  if (ONLY && !ONLY.includes(name)) continue;
  await place(s);
  const r = await measure();
  res[`${name}-high-${TAG}`] = r; console.log(name, 'high', JSON.stringify(r)); save();
  await page.screenshot({ path: path.join(OUT, `${name}-${TAG}.png`), timeout: 600000 });
  if (s.fixed && process.env.LOW !== '0') {
    await quality('low'); await place(s);
    const l = await measure();
    res[`${name}-low-${TAG}`] = l; console.log(name, 'low', JSON.stringify(l)); save();
    await quality('high');
  }
}
save();
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 5)).slice(0, 2000));
await browser.close();
