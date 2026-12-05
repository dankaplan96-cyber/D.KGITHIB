// CHARS-168 (P169): the close-up geometry's real trigger in a real talk, with nothing forced. A new game, the yard, the
// talk with Zoé started as a player starts it (as tests/face-2.mjs), every frame stepped through the game's own loop.
// Logged before the talk, on each line, and after it: the state, the people drawn with the close-up geometry (who and
// how large in the frame), the program count, and whether every swapped mesh is back on its own geometry afterwards.
//   SERVE=1 QUERY=chars168=new node tools/chars168-talk.mjs [out dir: a picture per line]
// Automated runtime only (SwiftShader).
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.argv[2]; if (OUT) fs.mkdirSync(OUT, { recursive: true });
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qPicked: true, qv: 4, v: 2, fps: 'auto' })); } catch {} });
await open(page, '?nocine');
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await ev(() => { game.testFreeze = true; game.step(1.2); P.yardFirst = false;
  const sp = game.room.searches.find((x) => x.id === 'cupboard'); P.use(sp.x, sp.z);
  for (let i = 0; i < 40 && game.state !== 'play'; i++) { if (game.state === 'found') P.tap('KeyE', 0.2); P.settle(); }
  game.step(1.0); P.settle(); const e = game.room.exits.find((x) => x.to === 'outdoor'); P.through(e.x, e.z); game.step(0.8); P.settle(); });
// the frame's record: who is drawn close (their geometry is the close-up one) and the program count
const rec = () => ev(() => {
  const G = game, R = G.renderer.renderer, close = [];
  G.scene.traverse((o) => { if (o.isSkinnedMesh && o.geometry?.userData?.c168lod) close.push(o.parent?.parent?.name || o.name || '?'); });
  // (how tall each of the two is in the frame: the trigger's measure)
  const C = G.camera, P11 = C.projectionMatrix.elements[5], frac = (rig) => { const p = rig.root.getWorldPosition(new C.position.constructor()); const h = (rig.height || 1.8) * rig.root.scale.y; p.y += h * 0.6; return +((P11 * h) / p.distanceTo(C.position) / 2).toFixed(2); };
  const z = P.npc('zoe');
  return { state: G.state, talk: +(G.camRig?.why?.talk ?? 0).toFixed(2), info: window.__c168?.info?.(), close: close.length, programs: R.info.programs.length, fHero: frac(G.hero.rig), fZoe: z?.rig ? frac(z.rig) : null };
});
// (game.step does not draw: each step here is followed by what main.js does before a drawn frame, C168.frame)
const run = (t) => ev((t) => { for (let i = 0; i < Math.round(t * 30); i++) { game.step(1 / 30); window.__c168?.frame?.(game); } game.renderer.render(); }, t);
await run(0.5);
const log = [['before', await rec()]];
await ev(() => {
  const z = P.npc('zoe'), ready = () => { const tg = P.target(); return tg?.kind === 'npc' && tg.id === 'zoe'; };
  P.go(z.pos.x, z.pos.z, { tol: 1.4, stopWhen: ready, maxT: 40 }); P.face(z.pos.x, z.pos.z);
  for (let k = 0; k < 3 && !ready(); k++) { P.go(z.pos.x, z.pos.z, { tol: 1.0 - k * 0.2, maxT: 20 }); P.face(z.pos.x, z.pos.z); }
  P.tap('KeyE', 0.02);
});
for (let i = 0; i < 8 && (await ev(() => game.state)) === 'dialog'; i++) {
  await run(2.0);
  log.push(['line ' + i, await rec()]);
  if (OUT) await page.screenshot({ path: path.join(OUT, `talk-line${i}.png`), timeout: 600000 });
  await ev(() => { const D = game.hud.dialog; if (D.shown < D.full.length) P.tap('KeyE', 0.02); P.tap('KeyE', 0.02); });
}
for (let i = 0; i < 20 && (await ev(() => game.state)) !== 'play'; i++) await ev(() => { P.tap('KeyE', 0.2); game.step(0.3); });
await run(3.0);
log.push(['after', await rec()]);
// (he walks off: the talk shot's hold ends and the chase takes over, as tests/face-2.mjs)
await ev(() => { P.go(game.hero.pos.x + 3, game.hero.pos.z, { tol: 0.6, maxT: 4 }); });
await run(2.5);
const base = await ev(() => { let n = 0, lod = 0; game.scene.traverse((o) => { if (o.isSkinnedMesh && o.material?.c168) { n++; if (o.geometry?.userData?.c168lod) lod++; } }); return { people: n, onCloseUp: lod }; });
log.push(['walked', { ...(await rec()), ...base }]);
for (const [k, v] of log) console.log(k.padEnd(8), JSON.stringify(v));
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 5)).slice(0, 1000));
await browser.close();
