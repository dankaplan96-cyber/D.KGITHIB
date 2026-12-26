// CHARS-168 (P168 plastic look, P169 close-ups; docs/lba-maturity/CHARS-168.md): matched before/after pictures in the real
// game (its renderer: tone mapping, bloom at High, the shadow, the people's ramp), for tools/chars168-sheet.py.
//   SERVE=1 TAG=before node tools/chars168-shots.mjs <out dir>                          the game as it is
//   SERVE=1 TAG=after QUERY=chars168=new node tools/chars168-shots.mjs <out dir>       the change
//   Q=high,low the presets (default high,low); DIAG=1 also High with the bloom off and Medium, and the materials in view
// A new game, out of the front door into the yard at noon (weather off: the tests' boot), Twinsen and a row of the cast
// built by the game's own characters.js beside him (Zoé and five residents of different races), the idle frozen. Shots:
// game — the follow camera as the game sets it behind him; talk — a talk-like close-up (the game's own FOV, ~2.4 m from
// the faces) on Twinsen and Zoé, and on the residents in two pairs/threes. Per shot: draw calls, triangles, programs.
// Automated runtime only (SwiftShader): the pictures show the look; no number here is a GPU's time.
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
// ONLY=game,face-tw: those shots only
const TAG = process.env.TAG || 'before', QS = (process.env.Q || 'high,low').split(','), DIAG = !!process.env.DIAG;
const CAST = process.env.CAST ? process.env.CAST.split(',') : ['zmole1', 'nara', 'twinsen', 'zoe', 'lharWoman', 'doran', 'mira'];   // (left to right as the camera sees them; CAST=a,b,c: another row, ORDER-93)
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qPicked: true, qv: 4, v: 2, fps: 'auto' })); } catch {} });
await open(page, '?nocine');
await menu(page, 'new');
// (Citadel's square by the well, facing down the street: lightspec-shots.mjs's 'square')
await ev(() => { const G = game; G.exitRoom({ x: -42, z: 4, a: Math.PI }, true, true); G.hero.angle = Math.PI; for (let i = 0; i < 45; i++) G.step(1 / 30); });
// the row: Twinsen (a copy of the hero's look) and the cast, 4.5 m ahead of the hero across his facing, 1 m apart, all
// facing back towards him and the camera that follows behind him
const setup = await ev(async ([cast, sp]) => {
  const G = game, CH = await import('./src/game/characters.js');
  await CH.loadPolys?.(cast);
  const h = G.hero, a = h.angle, fx = Math.sin(a), fz = Math.cos(a), rx = Math.cos(a), rz = -Math.sin(a);
  window.__row = [];
  cast.forEach((n, i) => {
    const r = CH.createCharacter(n), d = (i - (cast.length - 1) / 2) * sp;
    const x = h.pos.x + fx * 4.5 - rx * d, z = h.pos.z + fz * 4.5 - rz * d;
    r.root.position.set(x, G.physics.groundAt(x, z), z); r.root.rotation.y = a + Math.PI;
    G.scene.add(r.root); window.__row.push({ n, r });
  });
  window.__pose = () => { for (const { r } of window.__row) { r.t = 0; for (let i = 0; i < 30; i++) r.update(1 / 60, 0); r.root.updateMatrixWorld(true); } };
  window.__pose();
  // (the HUD hidden: only the picture)
  const cv = G.renderer.renderer.domElement;
  for (const el of document.body.querySelectorAll('*')) if (el !== cv && !el.contains(cv)) el.style.visibility = 'hidden';
  return { hero: [h.pos.x, h.pos.z, a] };
}, [CAST, +(process.env.SPACE || 1)]);   // (SPACE: the row's spacing, m)
console.log('setup', JSON.stringify(setup));
const quality = (q) => ev((q) => { const G = game; G.settings.qualityAuto = false; G.settings.quality = q; G.applySettings(); G.step(0.5); }, q);
// one frame measured: draw calls, triangles, programs; then the picture
async function frame(name, cam) {
  const r = await ev(async (cam) => {
    const G = game, R = G.renderer, Rr = R.renderer, C = G.camera;
    if (!cam) for (let i = 0; i < 20; i++) G.step(1 / 30);
    window.__pose();
    if (cam) {
      // a talk-like close-up: the game's camera, set on the heads (head height of the first in the list), ~fd m off
      const heads = cam.who.map((n) => { const e = window.__row.find((x) => x.n === n).r; const p = new C.position.constructor(); (e.j?.head || e.root).getWorldPosition(p); return p; });
      const m = heads.reduce((s, p) => s.add(p), new C.position.constructor()).multiplyScalar(1 / heads.length);
      const a = G.hero.angle + Math.PI + (cam.yaw || 0);   // (the row faces back along the hero's facing)
      C.position.set(m.x + Math.sin(a) * cam.fd, m.y + (cam.up ?? 0.12), m.z + Math.cos(a) * cam.fd);
      C.near = 0.1;   // (the follow camera's near cut is for its own distance to him)
      C.lookAt(m.x, m.y - (cam.down ?? 0.05), m.z);   // (down: aimed lower, at the body: ORDER-96's full shots) C.updateMatrixWorld(); C.updateProjectionMatrix();
    }
    window.__c168?.frame?.(G, !!cam, true);
    G.renderer.render();
    Rr.info.autoReset = false; Rr.info.reset(); G.renderer.render(); const i = Rr.info; Rr.info.autoReset = true;
    return { q: G.settings.quality, calls: i.render.calls, tris: i.render.triangles, programs: i.programs.length, fov: +C.fov.toFixed(1), bloom: !!R.bloom?.enabled, c168: window.__c168?.info?.() ?? null };
  }, cam);
  console.log(name, JSON.stringify(r));
  await page.screenshot({ path: path.join(OUT, name + '.png'), timeout: 600000 });
  return r;
}
const res = {};
const SHOTS = [['game', null], ['talk-tz', { who: ['twinsen', 'zoe'], fd: 2.3 }], ['face-tw', { who: ['twinsen'], fd: 1.05, up: 0.02 }], ['face-lw', { who: ['lharWoman'], fd: 1.0, up: 0.02, yaw: 0.5 }], ['back-tw', { who: ['twinsen'], fd: 1.25, up: 0.3, yaw: Math.PI }], ['face-do', { who: ['doran'], fd: 2.1, up: -0.25 }], ['face-do3', { who: ['doran'], fd: 2.1, up: -0.2, yaw: 0.6 }], ['talk-r1', { who: ['lharWoman', 'doran', 'mira'], fd: 2.9, yaw: 0.0 }], ['talk-r2', { who: ['nara', 'zmole1'], fd: 2.4 }]];
// PER=1 (ORDER-93): each of the row close, from the front and three-quarters, framed on the body (c-<look>, c3-<look>)
if (process.env.PER) for (const n of CAST) SHOTS.push([`c-${n}`, { who: [n], fd: 1.9, up: -0.2 }], [`c3-${n}`, { who: [n], fd: 1.9, up: -0.15, yaw: 0.6 }]);
// FULL=1 (ORDER-96): each of the row whole, head to feet, from the front and three-quarters (f-<look>, f3-<look>)
if (process.env.FULL) for (const n of CAST) SHOTS.push([`f-${n}`, { who: [n], fd: 3.0, up: -0.55, down: 0.8 }], [`f3-${n}`, { who: [n], fd: 3.0, up: -0.5, down: 0.8, yaw: 0.6 }]);
for (const q of QS) {
  await quality(q);
  for (const [s, cam] of SHOTS) { if (process.env.ONLY && !process.env.ONLY.split(',').includes(s)) continue; if (q !== 'high' && (s.startsWith('talk-r') || s.startsWith('face') || s.startsWith('back') || s.startsWith('c') || s.startsWith('f'))) continue; res[`${s}-${q}`] = await frame(`${s}-${q}-${TAG}`, cam); }
}
if (DIAG) {
  await quality('high');
  await ev(() => { game.renderer.bloomOn = false; game.renderer.applyDerived(); });
  res['talk-tz-high-nobloom'] = await frame(`talk-tz-high-nobloom-${TAG}`, SHOTS[1][1]);
  await ev(() => { game.renderer.bloomOn = true; game.renderer.applyDerived(); });
  await quality('medium');
  res['talk-tz-medium'] = await frame(`talk-tz-medium-${TAG}`, SHOTS[1][1]);
  // the materials on the people (not the ramp's): roughness / metalness
  res.mats = await ev(() => {
    const out = {};
    for (const o of [G => G.hero.rig, ...window.__row.map(({ r }) => () => r)]) {
      const r = o(game); r.root.traverse((m) => { if (!m.isMesh) return; const M = m.material; const k = M.constructor.name + (M.customProgramCacheKey?.() ? ':' + M.customProgramCacheKey() : '') + ` r${M.roughness} m${M.metalness}`; out[k] = (out[k] || 0) + 1; });
    }
    return out;
  });
  console.log('mats', JSON.stringify(res.mats));
}
// (ONLY= runs add to the file)
const IF = path.join(OUT, `info-${TAG}.json`), old = fs.existsSync(IF) ? JSON.parse(fs.readFileSync(IF, 'utf8')).res : {};
fs.writeFileSync(IF, JSON.stringify({ tag: TAG, query: process.env.QUERY || '', res: { ...old, ...res }, errs: errs.slice(0, 20) }, null, 1));
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 5)).slice(0, 1500));
await browser.close();
