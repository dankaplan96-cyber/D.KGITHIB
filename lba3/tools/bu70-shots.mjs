// BU-70: the pictures for the before/after sheet (tools/bu70-sheet.py) and the draw calls at Desert Island's spots.
// Automated runtime only (SwiftShader, headless Chromium, 1280×720, Medium, Follow camera): chapter 4 by flags (as
// tests/desert-life.mjs), the hero stood at each spot facing the way given, the people left on their rounds a while, the
// camera re-framed (camRig.lba.init = false), then one frame, the HUD hidden. Then the lower temple and the hall in
// chapter 5 by flags (chapter 4 behind us). Nobody played this.
//   SERVE=1 node tools/bu70-shots.mjs <out dir> <before|after>
// `after` loads the game with ?bu70=new. Prints one JSON line per spot: { spot, main, shadow } (three.js
// renderBufferDirect calls by pass, one frame) and writes <dir>/draws-<tag>.json.
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const [dir, tag = 'before'] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
page.setDefaultTimeout(0);
await open(page, '?nocine' + (tag === 'after' ? '&bu70=new' : '')); await menu(page, 'new');
await page.exposeFunction('__shot', async (name) => { await page.screenshot({ path: `${dir}/${name}.png` }); });
// [name, desert-local x, z, heading (0 = +z), shot?]
const SPOTS = [
  ['front', 35.0, 51.0, 0.0, true],                 // the hall's front in the ridge, from the north
  ['ridge', 44.0, 46.5, -0.75, true],              // the ridge from the dig's south side: the front under the brow
  ['pad', 85.5, -17.5, Math.PI / 2 + 0.25, true],    // the old landing pad from the west: the lean-to, the mats, the beacon
  ['padnear', 93.5, -15.6, Math.PI - 0.2, true],      // on the pad: the painted star, the mats, Tobi by the beacon
  // draw-only spots: DESERT-73's busiest and the places near ours
  ['street', -72, 4, Math.PI / 2, false], ['plazaN', -50, -4, 0, false], ['oasis', -36, -6, -Math.PI * 0.75, false],
  ['digrim', 64, 9, 0, false], ['postgate', 22, -21, Math.PI / 2, false], ['posteast', 62, -20, Math.PI / 2, false], ['condenser', 12, 46, Math.PI, false],
];
const res = await page.evaluate(async ({ SPOTS }) => {
  const G = game, out = [];
  G.settings.quality = 'medium'; G.applySettings();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle();
  const draws = () => {
    const R = G.renderer.renderer, n = { main: 0, shadow: 0 }, orig = R.renderBufferDirect.bind(R);
    R.renderBufferDirect = (cam, scene, ...a) => { n[scene ? 'main' : 'shadow']++; return orig(cam, scene, ...a); };
    G.perf.beginFrame(); G.frame(1 / 30, true); R.renderBufferDirect = orig; return n;
  };
  const D = G.rooms.desert, ox = D.group.position.x, oz = D.group.position.z, h = G.hero;
  G.story.refreshCast(); for (let i = 0; i < 40; i++) G.step(0.5);
  const stand = (x, z, a) => { h.pos.set(ox + x, G.physics.groundAt(ox + x, oz + z, 40), oz + z); h.angle = a; h.onGround = true; h.vy = 0; G.camRig.lba.init = false; G.step(1.2); G.hud.show(false); for (let i = 0; i < 6; i++) G.frame(1 / 30, false); };
  for (const [spot, x, z, a, shot] of SPOTS) {
    stand(x, z, a);
    out.push({ spot, ...draws() });
    if (shot) await window.__shot(spot);
  }
  // the beacon lit (the favour done: its flag, as the ball would leave it)
  if (D.bu70) { G.flags.bu70_lit = true; G.story.bu.apply(); stand(85.5, -17.5, Math.PI / 2 + 0.25); out.push({ spot: 'padlit', ...draws() }); await window.__shot('padlit'); }
  // inside the hall (chapter 4): Odo at his window, Vera at her table
  if (D.bu70) { P.enter('buhall'); G.story.refreshCast(); for (let i = 0; i < 6; i++) G.step(0.5); G.hud.show(false); for (let i = 0; i < 6; i++) G.frame(1 / 30, false); out.push({ spot: 'hall', ...draws() }); await window.__shot('hall'); const e = G.room.exits.find((q) => q.to === 'bu70-out'); P.through(e.x, e.z); G.step(0.5); }
  // the Holomap of Desert Island (its labels)
  G.hud.show(true);
  try { P.settle(); P.tap('KeyM', 0.3); G.frame(1 / 30, false); await window.__shot('holomap'); P.tap('KeyM', 0.3); } catch (e) { out.push({ spot: 'holomap', err: String(e) }); }
  // chapter 5 by flags (chapter 4 behind us, the lower temple opened; the Project's order given)
  Object.assign(G.flags, { c4_trust: true, c4_ilka: true, c4_notebook: true, c4_digOpen: true, c4_seal0: true, c4_seal1: true, c4_seal2: true, c4_seals3: true, c4_templeSeen: true, c4_carving: true, c4_done: true });
  G.story.nextChapter(); P.settle(); G.step(1); P.settle(); G.flags.c5_planned = true; G.story.refreshCast(); G.step(0.5); P.settle();
  if (G.room?.id !== 'desert') { const e = G.room.exits[0]; P.through(e.x, e.z); }
  // the lower temple: its west wall (the stair up, with the switch)
  P.enter('butemple'); G.step(0.5); P.settle();
  if (G.room?.id === 'butemple') { const c = G.room.center; h.pos.set(c.x - 7.5, 0, c.z - 2.5); h.angle = -Math.PI / 2 - 0.4; G.step(0.8); G.hud.show(false); for (let i = 0; i < 6; i++) G.frame(1 / 30, false); out.push({ spot: 'temple', ...draws() }); await window.__shot('temple'); }
  if (G.room?.up?.open) { const e = G.room.exits.find((q) => q.room === 'buhall'); P.through(e.x, e.z); G.step(0.5); P.settle(); G.hud.show(false); for (let i = 0; i < 6; i++) G.frame(1 / 30, false); out.push({ spot: 'hall5', ...draws() }); await window.__shot('hall5'); }
  return out;
}, { SPOTS });
for (const r of res) console.log(JSON.stringify(r));
fs.writeFileSync(`${dir}/draws-${tag}.json`, JSON.stringify(res, null, 1));
await browser.close();
