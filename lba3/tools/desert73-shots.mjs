// DESERT-73: the pictures for the before/after sheet (tools/desert73-sheet.py) and the draw calls at Desert Island's
// spots. Automated runtime only (SwiftShader, headless Chromium, 1280×720, Medium, Follow camera): chapter 4 by flags
// (as tests/desert-life.mjs), the hero stood at each spot facing the way given, the people left on their rounds a while,
// the camera re-framed (camRig.lba.init = false), then one frame, the HUD hidden. Nobody played this.
//   SERVE=1 node tools/desert73-shots.mjs <out dir> <before|after>
// `after` loads the game with ?desert73=new. Prints one JSON line per spot: { spot, main, shadow } (three.js
// renderBufferDirect calls by pass, one frame) and writes <dir>/draws-<tag>.json.
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const [dir, tag = 'before'] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
page.setDefaultTimeout(0);
await open(page, '?nocine' + (tag === 'after' ? '&desert73=new' : '')); await menu(page, 'new');
await page.exposeFunction('__shot', async (name) => { await page.screenshot({ path: `${dir}/${name}.png` }); });
// [name, desert-local x, z, heading (0 = +z), shot?]
const SPOTS = [
  ['pier', -90.5, 5.5, Math.PI / 2 + 0.3, true],          // arriving: the pier's sign by the quay
  ['plaza', -50, 2, Math.PI, true],                        // Kesh's plaza, looking north over the market to Port Ludo
  ['bar', -53.5, -3.5, -1.99, true],                 // S39's front: the old bar's board
  ['square', -50.5, -12.4, -Math.PI / 2 - 0.1, true],       // Port Ludo's square from the oasis side: the bowls
  ['yachtstop', -16.5, 16.5, -Math.PI / 2 - 0.4, true],     // Kesh's yacht stop, where the bowls were
  ['s40', -44.5, -37.5, Math.PI / 2, true],          // the old ticket office (S40)
  ['hacienda', 53, -103.5, -2.75, true],         // the Hacienda's terrace from the south-east
  ['hacdoor', 57.4, -118.5, -Math.PI / 2 - 0.3, true],     // the bar's east door, the wise man on its roof
  // draw-only spots (the busiest search)
  ['street', -72, 4, Math.PI / 2, false], ['tarra', -49, 9.5, 0, false], ['oasis', -36, -6, -Math.PI * 0.75, false],
  ['plazaN', -50, -4, 0, false], ['plazaE', -38, 3, -Math.PI / 2, false],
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
  G.story.refreshCast(); for (let i = 0; i < 40; i++) G.step(0.5);   // (the people out on their rounds)
  for (const [spot, x, z, a, shot] of SPOTS) {
    h.pos.set(ox + x, G.physics.groundAt(ox + x, oz + z, 40), oz + z); h.angle = a; h.onGround = true; h.vy = 0;
    G.camRig.lba.init = false; G.step(1.2); G.hud.show(false); for (let i = 0; i < 6; i++) G.frame(1 / 30, false);
    out.push({ spot, ...draws() });
    // (the same frame with the three who moved, Anatole, Carlo and Gleb, hidden: how much of a change is people walking
    //  into or out of the view rather than new scenery)
    if (['plaza', 'bar', 'square', 'yachtstop', 'street'].includes(spot)) {
      const hid = ['anatole', 'carlo', 'gleb'].map((id) => P.npc(id)).filter((n) => n?.mesh?.visible);
      for (const n of hid) { n.mesh.visible = false; if (n.shadow) n.shadow.visible = false; }
      out.push({ spot: spot + '-no3', ...draws() });
      for (const n of hid) { n.mesh.visible = true; if (n.shadow) n.shadow.visible = true; }
    }
    if (shot) await window.__shot(spot);
  }
  // inside the Hacienda (after only): by its door, its own room camera
  if (D.hacienda?.door) { P.enter('ih_hacienda'); G.story.refreshCast(); for (let i = 0; i < 10; i++) G.step(0.5); G.hud.show(false); for (let i = 0; i < 6; i++) G.frame(1 / 30, false); out.push({ spot: 'hacroom', ...draws() }); await window.__shot('hacroom'); }
  // the Holomap of Desert Island (its labels)
  if (G.room?.id !== 'desert') { const e = G.room.exits[0]; P.through(e.x, e.z); G.step(0.5); }
  G.hud.show(true);
  try { P.settle(); P.tap('KeyM', 0.3); G.frame(1 / 30, false); await window.__shot('holomap'); P.tap('KeyM', 0.3); } catch (e) { out.push({ spot: 'holomap', err: String(e) }); }
  return out;
}, { SPOTS });
for (const r of res) console.log(JSON.stringify(r));
fs.writeFileSync(`${dir}/draws-${tag}.json`, JSON.stringify(res, null, 1));
await browser.close();
