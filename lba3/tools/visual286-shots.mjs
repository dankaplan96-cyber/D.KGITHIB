// VISUAL-286: matched before/after pictures (the rain shafts at Citadel, the fish at Desert Island, Principal Island and
// Knartas' harbour) and the frame's cost at each view, for tools/visual286-sheet.py. tools/sky279-shots.mjs's pattern.
// Pictures, info-<tag>.json and spots.json go to <out dir> (raw captures: a scratch folder, not git).
//   SERVE=1 TAG=after node tools/visual286-shots.mjs <out dir>                           the default (run it first:
//                                                                                        it writes where the schools are)
//   SERVE=1 TAG=before QUERY=visual286=old node tools/visual286-shots.mjs <out dir>      before this change
//   ONLY=rain-dusk,desert-fish   some views
// One browser, 1280 x 720, High (hand-picked), `?weather=1`, the hour and the weather forced per view, a new game, the
// play camera (Near). The fish views: Twinsen on the shore by the school nearest the region's landing, facing past it (the
// after run finds it and writes spots.json; the before run stands him in the same place). The render's time over 10
// frames is SwiftShader's on this machine's CPU, NOT a GPU's time.
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const TAG = process.env.TAG || 'before', ONLY = process.env.ONLY?.split(',');
// at: [x, z, heading] at Citadel; phase: Twinsun's day (0.3 noon, 0.8 sunset, 0.865 the blue hour / dusk); wx: weather;
// room: a region (fish: find the school there)
const VIEWS = [
  ['rain-dusk', { at: [-121, 44, 0.1], phase: 0.865, wx: 'rain', near: true }],     // the pier in the rain at dusk, south over the sea
  ['rain-dusk-w', { at: [-121, 44, -0.9], phase: 0.865, wx: 'rain', near: true }],  // the same, turned to the west (the last light)
  ['storm-noon', { at: [-121, 44, 0.1], phase: 0.3, wx: 'storm', near: true }],     // a storm by day: the close fog thins them
  ['clear-noon', { at: [-121, 44, 0.1], phase: 0.3, wx: 'clear', near: true }],     // clear: no shafts (unchanged)
  ['desert-fish', { room: 'desert', phase: 0.3, near: true, fish: true }],
  ['p68-fish', { room: 'p68', phase: 0.3, near: true, fish: true }],
  ['knartas-fish', { room: 'isle_knartas', zphase: 0.3, near: true, fish: true, seek: true }],   // (seek: the basin's tall quay walls hide the water at their feet: a quay spot from which the school is in sight)
];
const SF = path.join(OUT, 'spots.json'), SPOTS = fs.existsSync(SF) ? JSON.parse(fs.readFileSync(SF, 'utf8')) : {};
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qPicked: true, qv: 4, v: 2, fps: 'auto' })); } catch {} });
await open(page, '?nocine&weather=1');
await menu(page, 'new');
await ev(() => { window.__seen = new Set(game.renderer.renderer.info.programs.map((p) => p.id)); });
// (the seek views' line of sight: three's raycaster, from the page's own module map)
await ev(async () => { const T = await import('three'); window.__v286rc = (o, d, root) => { const r = new T.Raycaster(o, d); r.camera = game.camera; try { return r.intersectObject(root, true); } catch { return [{ distance: 0, object: { visible: true } }]; } }; });
const res = {};
const IF = path.join(OUT, `info-${TAG}.json`), old = fs.existsSync(IF) ? JSON.parse(fs.readFileSync(IF, 'utf8')).res : {};
const save = () => fs.writeFileSync(IF, JSON.stringify({ tag: TAG, query: process.env.QUERY || '', res: { ...old, ...res }, errs: errs.slice(0, 20) }, null, 1));
const place = (s) => ev((s) => {
  const G = game, h = G.hero;
  G.weather.force(s.wx || 'clear', 0, 'twinsun'); G.weather.setPhase(s.phase ?? 0.3, 'twinsun');
  G.weather.force('clear', 0, 'zeelich'); G.weather.setPhase(s.zphase ?? 0.3, 'zeelich');
  if (G.settings.camDist !== (s.near ? 'near' : 'far')) { G.settings.camDist = s.near ? 'near' : 'far'; G.applySettings(); }
  const snapCam = () => { G.bench?.setCamera?.('follow'); if (G.camRig) { G.camRig.yaw = h.angle + Math.PI; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.snap?.(); } };
  let spot = null;
  if (s.room) {
    P.settle(); if (G.room?.id !== s.room) G.enterRoom(s.room, null, true, true);
    for (let i = 0; i < 10; i++) G.step(1 / 30);   // (the region's schools placed on the first frames there)
    spot = s.spot;
    if (!spot && s.seek) {
      // (flat dry ground on a ring round the school, the play camera snapped there facing it: the first spot from which
      //  nothing stands between the camera and the school, by a ray against the region's meshes)
      const W = window.__w260, sea = W?.surfaces.find((x) => x.R === G.room), f = sea?.fish?.[0], V = G.camera.position.constructor;
      if (f) {
        const fp = new V(f.x, sea.level - 0.4, f.z);
        for (let r = 7; r <= 15 && !spot; r += 2) for (let a = 0; a < 24 && !spot; a++) {
          const dx = Math.cos(a * Math.PI / 12), dz = Math.sin(a * Math.PI / 12), x = f.x + dx * r, z = f.z + dz * r;
          const g = G.physics.groundAt(x, z, sea.level + 6), g1 = G.physics.groundAt(x + dx, z + dz, sea.level + 6);
          if (!(g > sea.level + 0.4) || Math.abs(g1 - g) > 0.15) continue;
          h.pos.set(x, g, z); h.angle = Math.atan2(f.x - x, f.z - z) + 0.35; snapCam();
          for (let i = 0; i < 3; i++) G.step(1 / 30);
          const c = G.camera.position, d = fp.clone().sub(c), L = d.length(); d.normalize();
          const hits = window.__v286rc(c, d, G.room.group).filter((q) => q.distance < L - 2 && q.object.visible && q.object !== sea.mesh);   // (the last 2 m: the water itself)
          const v = fp.clone().project(G.camera);
          if (!hits.length && Math.abs(v.x) < 0.75 && v.y > -0.6 && v.y < 0.6) spot = { x, z, a: h.angle, fx: f.x, fz: f.z, fy: sea.level - 0.4 };
        }
      }
    }
    if (!spot && s.fish && !s.seek) {
      // the school nearest the landing, and a shore point by it: march out from the school until the ground is dry
      const W = window.__w260, sea = W?.surfaces.find((x) => x.R === G.room), f = sea?.fish?.[0];
      if (f) {
        let best = null;
        for (let a = 0; a < 32; a++) {
          const dx = Math.cos(a * Math.PI / 16), dz = Math.sin(a * Math.PI / 16);
          for (let r = 2; r < 16; r += 0.25) {
            const x = f.x + dx * r, z = f.z + dz * r, g = G.physics.groundAt(x, z, sea.level + 6);
            // (flat dry ground: three samples a metre apart at one height — not a railing's or a wall's top)
            const at = (q) => G.physics.groundAt(f.x + dx * q, f.z + dz * q, sea.level + 6);
            if (g > sea.level + 0.4) { const g1 = at(r + 1), g2 = at(r + 2); if (Math.abs(g1 - g) < 0.15 && Math.abs(g2 - g1) < 0.15) { if (!best || (s.far ? r > best.r : r < best.r)) best = { r, x: f.x + dx * (r + 1.5), z: f.z + dz * (r + 1.5) }; break; } }
          }
        }
        // (facing a little past the school: it shows beside him, not behind him)
        if (best) spot = { x: best.x, z: best.z, a: Math.atan2(f.x - best.x, f.z - best.z) + 0.5, fx: f.x, fz: f.z, fy: sea.level - 0.4 };
      }
    }
    if (spot) { h.pos.set(spot.x, G.physics.groundAt(spot.x, spot.z, (h.pos.y || 0) + 8), spot.z); h.angle = spot.a; }
  } else {
    if (G.room) G.exitRoom({ x: s.at[0], z: s.at[1], a: s.at[2] }, true, true); else h.pos.set(s.at[0], G.physics.groundAt(s.at[0], s.at[1]), s.at[1]);
    h.angle = s.at[2];
  }
  snapCam();
  for (let i = 0; i < 60; i++) G.step(1 / 30);
  // (the school on screen, for the sheet's enlarged crop)
  if (spot?.fx != null) { const v = new G.camera.position.constructor(spot.fx, spot.fy, spot.fz).project(G.camera); spot.sx = +((v.x * 0.5 + 0.5) * innerWidth).toFixed(0); spot.sy = +((0.5 - v.y * 0.5) * innerHeight).toFixed(0); }
  return spot;
}, s);
const measure = () => ev(() => {
  const G = game, Rr = G.renderer.renderer, gl = Rr.getContext();
  for (let i = 0; i < 4; i++) G.step(1 / 30);
  G.step(0); G.renderer.render();
  Rr.info.autoReset = false; Rr.info.reset(); G.renderer.render(); const i = Rr.info; Rr.info.autoReset = true;
  const fresh = []; for (const p of i.programs) if (!window.__seen.has(p.id)) { window.__seen.add(p.id); fresh.push(p.name); }
  const W = window.__w260, fishDrawn = W ? W.fish.concat(W.fishR || []).filter((f) => f.mesh.visible && f.mesh.parent?.parent).length : 0;
  const E = G.env.clouds.material.uniforms.uLsSkyE?.value;
  const out = { room: G.room?.id || 'citadel', q: G.settings.quality, state: window.__ls?.sky?.state, calls: i.render.calls, tris: i.render.triangles, programs: i.programs.length, newHere: fresh, textures: i.memory.textures, geometries: i.memory.geometries, fishDrawn, shafts: E ? Array.from(E).map((v) => +v.toFixed(3)) : null, fogFar: +G.env.fog.far.toFixed(1) };
  const t = []; for (let k = 0; k < 10; k++) { const t0 = performance.now(); G.renderer.render(); gl.finish(); t.push(performance.now() - t0); }
  t.sort((a, b) => a - b); out.renderMs = [+t[5].toFixed(1), +t[9].toFixed(1)];
  // (the frame's CPU update without the render: the mean of 20 game steps)
  let m = 0; for (let k = 0; k < 20; k++) { const t0 = performance.now(); G.step(1 / 60); m += performance.now() - t0; } out.stepMs = +(m / 20).toFixed(2);
  G.renderer.render();
  return out;
});
for (const [name, s] of VIEWS) {
  if (ONLY && !ONLY.includes(name)) continue;
  const spot = await place({ ...s, spot: SPOTS[name] });
  if (spot && !SPOTS[name]) { SPOTS[name] = spot; fs.writeFileSync(SF, JSON.stringify(SPOTS, null, 1)); }
  const r = await measure();
  if (spot) r.spot = spot;
  res[`${name}-high-${TAG}`] = r; console.log(name, 'high', JSON.stringify(r)); save();
  await page.screenshot({ path: path.join(OUT, `${name}-${TAG}.png`), timeout: 600000 });
}
// Low at the rain view and Desert Island's: the frame's counts (Low is meant to be identical to before)
if (process.env.LOW) {
  await ev(() => { const G = game; G.settings.qualityAuto = false; G.settings.quality = 'low'; G.applySettings(); G.step(0.5); });
  for (const [name, s] of VIEWS) {
    if (!['rain-dusk', 'desert-fish', 'knartas-fish'].includes(name)) continue;
    await place({ ...s, spot: SPOTS[name] });
    const r = await measure();
    res[`${name}-low-${TAG}`] = r; console.log(name, 'low', JSON.stringify(r)); save();
    await page.screenshot({ path: path.join(OUT, `${name}-low-${TAG}.png`), timeout: 600000 });
  }
}
save();
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 5)).slice(0, 2000));
await browser.close();
