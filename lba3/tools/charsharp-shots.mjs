// CHAR-SHARP (docs/lba-maturity/CHAR-SHARP.md): matched before/after pictures of the people in the real game (its own
// renderer: tone mapping, MSAA, bloom at High, the shadow, the people's ramp and outline), for tools/charsharp-sheet.py.
//   SERVE=1 TAG=before node tools/charsharp-shots.mjs <out dir>                        the game as it is
//   SERVE=1 TAG=after QUERY=charsharp=1 node tools/charsharp-shots.mjs <out dir>      the change
//   SKY=noon,dusk the light states (default both); ONLY=far,closeL,closeR some shots; SCALE=2 the deviceScaleFactor
// A new game, out into Citadel's square by the well (weather off: the tests' boot), High picked by hand. A row of the
// cast built by the game's own characters.js (Twinsen, Zoé, a Grobo, a Quetch, a Rabbibunny, a Sphero, a Wannie, a
// Franco), 0.95 m apart, facing the camera; the idle frozen; the hero himself moved out of the shot. Shots:
//   far    — the play camera as the game sets it (Follow, the default Far distance) from behind the hero's spot;
//   closeL / closeR — a closer camera (the game's FOV, 3.5 m, 14° down) on the left and the right four.
// Per shot: draw calls, triangles, programs (one frame). Automated runtime only (SwiftShader): the pictures show the
// look; no number here is a GPU's time.
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const TAG = process.env.TAG || 'before', SKIES = (process.env.SKY || 'noon,dusk').split(','), SCALE = +(process.env.SCALE || 2);
const CAST = ['twinsen', 'zoe', 'doran', 'lharWoman', 'mira', 'sphero1', 'zmole1', 'nara'];   // (left to right as the camera sees them)
const { browser, page, errs } = await launch({ width: 1366, height: 768, scale: SCALE });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qPicked: true, qv: 4, v: 2, fps: 'auto', camDist: 'far', camDistV2: 1, camDistV3: 1 })); } catch {} });
await open(page, '?nocine');
await menu(page, 'new');
// HOUSE=1: first the house where a new game starts, as the game shows it (its isometric camera, High, noon)
if (process.env.HOUSE) {
  const r = await ev(async () => {
    const G = game, R = G.renderer, Rr = R.renderer;
    G.settings.qualityAuto = false; G.settings.quality = 'high'; G.applySettings(); R.setAutoRes?.(false);
    for (let i = 0; i < 60; i++) G.step(1 / 30);
    const cv = Rr.domElement, hid = [];
    for (const el of document.body.querySelectorAll('*')) if (el !== cv && !el.contains(cv) && el.style.visibility !== 'hidden') { hid.push(el); el.style.visibility = 'hidden'; }
    window.__c168?.frame?.(G, false, true);
    R.render(); Rr.info.autoReset = false; Rr.info.reset(); R.render(); const i = Rr.info; Rr.info.autoReset = true;
    window.__unhide = () => { for (const el of hid) el.style.visibility = ''; };
    return { room: G.room?.id, calls: i.render.calls, tris: i.render.triangles, programs: i.programs.length, pr: R.pixelRatio?.() };
  });
  console.log('house', JSON.stringify(r));
  await page.screenshot({ path: path.join(OUT, `house-${TAG}.png`), timeout: 900000 });
  await ev(() => window.__unhide());
  var houseRes = r;
}
await ev(() => { const G = game; G.exitRoom({ x: -42, z: 4, a: Math.PI }, true, true); G.hero.angle = Math.PI; for (let i = 0; i < 45; i++) G.step(1 / 30); });
const setup = await ev(async (cast) => {
  const G = game, CH = await import('./src/game/characters.js');
  await CH.loadPolys?.(cast);
  const h = G.hero, a = h.angle, fx = Math.sin(a), fz = Math.cos(a), rx = Math.cos(a), rz = -Math.sin(a);
  window.__row = [];
  cast.forEach((n, i) => {
    const r = CH.createCharacter(n), d = (i - (cast.length - 1) / 2) * 0.95;
    const x = h.pos.x + fx * 1.2 - rx * d, z = h.pos.z + fz * 1.2 - rz * d;
    r.root.position.set(x, G.physics.groundAt(x, z), z); r.root.rotation.y = a + Math.PI;
    G.scene.add(r.root); window.__row.push({ n, r });
  });
  window.__pose = () => { for (const { r } of window.__row) { r.t = 0; for (let i = 0; i < 30; i++) r.update(1 / 60, 0); r.root.updateMatrixWorld(true); } };
  window.__pose();
  const cv = G.renderer.renderer.domElement;
  for (const el of document.body.querySelectorAll('*')) if (el !== cv && !el.contains(cv)) el.style.visibility = 'hidden';
  return { hero: [h.pos.x, h.pos.z, a], dpr: devicePixelRatio, pr: G.renderer.renderer.getPixelRatio() };
}, CAST);
console.log('setup', JSON.stringify(setup));
await ev(() => { const G = game; G.settings.qualityAuto = false; G.settings.quality = 'high'; G.applySettings(); G.renderer.setAutoRes?.(false); G.step(0.5); });
async function frame(name, cam) {
  const r = await ev(async (cam) => {
    const G = game, R = G.renderer, Rr = R.renderer, C = G.camera, h = G.hero;
    // the play camera: let it settle behind the hero where the game puts it, then the hero is moved out of the picture
    // (the camera keeps that pose: it is set again below from the saved matrix)
    if (!cam || cam.settle || !window.__farCam) {
      h.rig.root.visible = true;
      for (let i = 0; i < 40; i++) G.step(1 / 30);
      window.__farCam = { p: C.position.clone(), q: C.quaternion.clone(), fov: C.fov, near: C.near };
    }
    window.__pose();
    const fc = window.__farCam;
    if (!cam || !cam.who) { C.position.copy(fc.p); C.quaternion.copy(fc.q); C.fov = fc.fov; C.near = fc.near; }
    else {
      const who = cam.who.map((n) => window.__row.find((x) => x.n === n).r);
      const m = who.reduce((s, e) => s.add(e.root.position), new C.position.constructor()).multiplyScalar(1 / who.length);
      m.y += 0.95;
      const a = G.hero.angle + Math.PI + (cam.yaw || 0);   // (the row faces back along the hero's facing; yaw: a turned view)
      const el = 14 * Math.PI / 180;
      C.position.set(m.x + Math.sin(a) * cam.fd * Math.cos(el), m.y + cam.fd * Math.sin(el), m.z + Math.cos(a) * cam.fd * Math.cos(el));
      C.fov = fc.fov; C.near = 0.1; C.lookAt(m.x, m.y - 0.05, m.z);
    }
    C.updateMatrixWorld(); C.updateProjectionMatrix();
    h.rig.root.visible = !!cam?.hero;
    for (const { r } of window.__row) r.root.visible = !cam?.hero;
    if (cam?.hero) { C.position.copy(fc.p); C.quaternion.copy(fc.q); C.fov = fc.fov; C.near = fc.near; C.updateMatrixWorld(); C.updateProjectionMatrix(); }
    if (cam?.low) { G.settings.quality = 'low'; G.applySettings(); G.renderer.setAutoRes?.(false); G.renderer.applyResize?.(); }
    if (cam?.pr2) { G.renderer.integrated = false; G.renderer.resize(); G.renderer.applyResize?.(); }
    if (cam?.presharp) G.renderer.output.uniforms.sharpen.value = cam.presharp;
    window.__c168?.frame?.(G, false, true);
    G.renderer.render();
    Rr.info.autoReset = false; Rr.info.reset(); G.renderer.render(); const i = Rr.info; Rr.info.autoReset = true;
    return { q: G.settings.quality, calls: i.render.calls, tris: i.render.triangles, programs: i.programs.length, fov: +C.fov.toFixed(1), pr: R.pixelRatio?.() ?? Rr.getPixelRatio(), ms: Rr.getContext().getContextAttributes().antialias, bloom: !!R.bloom?.enabled, sky: window.__lsky?.state, cs: window.__charsharp?.info?.() ?? null };
  }, cam);
  console.log(name, JSON.stringify(r));
  await page.screenshot({ path: path.join(OUT, name + '.png'), timeout: 900000 });
  return r;
}
// side: the left four from 55° round (lit from the side, not from behind the camera); heroBack: the play camera on the hero
// himself, the row hidden (his hair: unchanged); EXTRA=1 adds the High-DPI rows (the camera's picture at the pixel ratio
// cap lifted, and the upscaled picture pre-sharpened) and the Low preset's play camera
const SHOTS = [['far', null], ['closeL', { who: CAST.slice(0, 4), fd: 3.5 }], ['closeR', { who: CAST.slice(4), fd: 3.5 }], ['side', { who: CAST.slice(0, 4), fd: 4.4, yaw: 0.95 }], ['heroBack', { hero: true }]];
const EXTRA = [['far-presharp', { presharp: 0.35 }], ['far-pr2', { pr2: true, settle: true }], ['far-low', { low: true, settle: true }]];
const res = {};
for (const sky of SKIES) {
  await ev(async (sky) => { const L = await import('./src/engine/lightsky.js'); window.__lsky = L.LSKY; L.LSKY.pin(sky); for (let i = 0; i < 120; i++) game.step(1 / 30); }, sky);
  // (CSU="k,dark,form,floor;…": the contour's uniforms tried in turn, one picture each: the tuning; the default otherwise)
  for (const [ui, u] of (process.env.CSU ? process.env.CSU.split(';') : [null]).entries()) {
    if (u) await ev((u) => { window.__charsharp.u0.value = u.split(',').map(Number); }, u);
    const tg = u ? `${TAG}-u${ui}` : TAG;
    for (const [s, cam] of SHOTS) { if (process.env.ONLY && !process.env.ONLY.split(',').includes(s)) continue; res[`${s}-${sky}${u ? '-u' + ui : ''}`] = await frame(`${s}-${sky}-${tg}`, cam); }
  }
}
// NOBLOOM=1: the right four close at noon with the bloom off (does the bloom soften the white Rabbibunny?)
if (process.env.NOBLOOM) {
  await ev(async () => { window.__lsky.pin('noon'); for (let i = 0; i < 60; i++) game.step(1 / 30); game.renderer.bloomOn = false; game.renderer.applyDerived(); });
  res['closeR-nobloom-noon'] = await frame(`closeR-nobloom-noon-${TAG}`, SHOTS[2][1]);
  await ev(() => { game.renderer.bloomOn = true; game.renderer.applyDerived(); });
}
// HAIRAB=1 (with the switch): the hero from behind twice in the same frame, no step between: the contour's uniforms set to
// the identity (line and form ×1: the old picture through the new program), then the default; their difference on his
// hair is the proof that it is untouched (tools/charsharp-sheet.py measures it)
if (process.env.HAIRAB) {
  await ev(async () => { window.__lsky.pin('noon'); for (let i = 0; i < 60; i++) game.step(1 / 30); });
  await frame('heroBack-noon-settle', { hero: true, settle: true });
  const u = await ev(() => [...window.__charsharp.u0.value]);
  await ev(() => { window.__charsharp.u0.value = [3, 1, 1, 0]; window.__charsharp.u1.value[3] = 1; });
  res['hair-ident'] = await frame('hairab-ident', { hero: true });
  await ev((u) => { window.__charsharp.u0.value = u; window.__charsharp.u1.value[3] = 1.05; }, u);
  res['hair-cs'] = await frame('hairab-cs', { hero: true });
}
if (process.env.EXTRA) {
  await ev(async () => { window.__lsky.pin('noon'); for (let i = 0; i < 120; i++) game.step(1 / 30); });
  for (const [s, cam] of EXTRA) res[`${s}-noon`] = await frame(`${s}-noon-${TAG}`, cam);   // (in this order: Low last)
}
if (typeof houseRes !== 'undefined') res.house = houseRes;
const IF = path.join(OUT, `info-${TAG}.json`), old = fs.existsSync(IF) ? JSON.parse(fs.readFileSync(IF, 'utf8')).res : {};
fs.writeFileSync(IF, JSON.stringify({ tag: TAG, query: process.env.QUERY || '', setup, res: { ...old, ...res }, errs: errs.slice(0, 20) }, null, 1));
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 5)).slice(0, 1500));
await browser.close();
