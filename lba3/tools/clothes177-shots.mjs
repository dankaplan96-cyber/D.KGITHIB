// CLOTHES-177 (P177; docs/lba-maturity/CLOTHES-177.md): matched before/after pictures of the re-coloured townspeople in the
// real game (its renderer, light, shadow and the people's ramp), for tools/clothes177-sheet.py. After chars168-shots.mjs:
// a new game, Citadel's square by the well at noon, Twinsen and a row of looks built by the game's own characters.js 4.5 m
// ahead of him, the idle frozen; `look#n` is DRESS-1's n-th other dress of that look (dressVariant).
//   SERVE=1 TAG=before CAST=a,b,c node tools/clothes177-shots.mjs <out dir>
//   SERVE=1 TAG=after QUERY=clothes177=1 CAST=a,b,c node tools/clothes177-shots.mjs <out dir>   (the run checks the switch took)
// Shots: game-<ROW> — the follow camera as the game sets it behind him (the play camera); c-<look> / c3-<look> — each one
// close, from the front and three-quarters, framed on the body, the rest of the row hidden. Per shot: draw calls, triangles, programs.
// Automated runtime only (SwiftShader): the pictures show the look; no number here is a GPU's time.
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const TAG = process.env.TAG || 'before', ROW = process.env.ROW || 'a';
const want = /clothes177=1/.test(process.env.QUERY || '');
const CAST = (process.env.CAST || 'farmerA,gilbert,lharMan,twinsen,lharWoman,tarra').split(',');
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qPicked: true, qv: 4, v: 2, fps: 'auto' })); } catch {} });
await open(page, '?nocine');
const on = await ev(() => !!window.__clothes177?.on);
if (on !== want) { console.error(`the switch is ${on ? 'on' : 'off'}, expected ${want ? 'on' : 'off'}`); process.exit(2); }
await menu(page, 'new');
await ev(() => { const G = game; G.exitRoom({ x: -42, z: 4, a: Math.PI }, true, true); G.hero.angle = Math.PI; for (let i = 0; i < 45; i++) G.step(1 / 30); });
await ev(async ([cast, sp]) => {
  const G = game, CH = await import('./src/game/characters.js');
  await CH.loadPolys?.(cast.map((n) => n.split('#')[0]));
  const h = G.hero, a = h.angle, fx = Math.sin(a), fz = Math.cos(a), rx = Math.cos(a), rz = -Math.sin(a);
  window.__row = [];
  cast.forEach((n, i) => {
    const [look, d] = n.split('#');
    const r = CH.createCharacter(look, d ? CH.dressVariant(look, +d) : {}), o = (i - (cast.length - 1) / 2) * sp;
    const x = h.pos.x + fx * 4.5 - rx * o, z = h.pos.z + fz * 4.5 - rz * o;
    r.root.position.set(x, G.physics.groundAt(x, z), z); r.root.rotation.y = a + Math.PI;
    G.scene.add(r.root); window.__row.push({ n, r });
  });
  // (the square's own people hidden: only the row and Twinsen, nobody walking into the comparison)
  window.__pose = () => {
    for (const n of G.npcs) if (n.rig?.root) n.rig.root.visible = false;
    for (const { r } of window.__row) { r.t = 0; for (let i = 0; i < 30; i++) r.update(1 / 60, 0); r.root.updateMatrixWorld(true); }
  };
  window.__pose();
  const cv = G.renderer.renderer.domElement;
  for (const el of document.body.querySelectorAll('*')) if (el !== cv && !el.contains(cv)) el.style.visibility = 'hidden';
  G.settings.qualityAuto = false; G.settings.quality = 'high'; G.applySettings(); G.step(0.5);
}, [CAST, +(process.env.SPACE || 1.15)]);
async function frame(name, cam) {
  const r = await ev(async (cam) => {
    const G = game, R = G.renderer, Rr = R.renderer, C = G.camera;
    if (!cam) for (let i = 0; i < 20; i++) G.step(1 / 30);
    window.__pose();
    for (const { n, r } of window.__row) r.root.visible = !cam || n === cam.who;   // (close: the one alone, no neighbour in front)
    if (cam) {
      const e = window.__row.find((x) => x.n === cam.who).r, p = new C.position.constructor();
      (e.j?.torso || e.root).getWorldPosition(p);
      const a = G.hero.angle + Math.PI + (cam.yaw || 0);
      C.position.set(p.x + Math.sin(a) * cam.fd, p.y + cam.up, p.z + Math.cos(a) * cam.fd);
      C.near = 0.1; C.lookAt(p.x, p.y + 0.05, p.z); C.updateMatrixWorld(); C.updateProjectionMatrix();
    }
    window.__c168?.frame?.(G, !!cam, true);
    G.renderer.render();
    Rr.info.autoReset = false; Rr.info.reset(); G.renderer.render(); const i = Rr.info; Rr.info.autoReset = true;
    return { calls: i.render.calls, tris: i.render.triangles, programs: i.programs.length, geometries: i.memory.geometries };
  }, cam);
  console.log(name, JSON.stringify(r));
  await page.screenshot({ path: path.join(OUT, name + '.png'), timeout: 600000 });
  return r;
}
const res = {};
res[`game-${ROW}`] = await frame(`game-${ROW}-${TAG}`, null);
for (const n of CAST) {
  if (n === 'twinsen') continue;
  const f = n.replace('#', '-');
  res[`c-${f}`] = await frame(`c-${f}-${TAG}`, { who: n, fd: 3.1, up: 0.1 });
  res[`c3-${f}`] = await frame(`c3-${f}-${TAG}`, { who: n, fd: 3.1, up: 0.15, yaw: 0.65 });
}
const IF = path.join(OUT, `info-${ROW}-${TAG}.json`);
fs.writeFileSync(IF, JSON.stringify({ tag: TAG, query: process.env.QUERY || '', switch: on, cast: CAST, res, errs: errs.slice(0, 20) }, null, 1));
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 5)).slice(0, 1500));
await browser.close();
