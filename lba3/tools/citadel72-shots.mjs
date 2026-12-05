// CITADEL-72: the pictures for the user's before/after sheet (tools/citadel72-sheet.py) and each room's draw calls.
// Automated runtime only (SwiftShader, headless Chromium): the game is put into chapter 2 (the water back) by its flags,
// the hero stood at each room's own spawn by its door, the room's people left a while on their rounds, then one frame
// at the room's own camera (the game's), Medium quality, the HUD hidden. Nobody played this.
//   SERVE=1 node tools/citadel72-shots.mjs <out dir> <before|after>
// `after` loads the game with ?citadel72=new. The school's `before` is the shut 'stone' house from the street.
// Prints one JSON line per room: { room, main, shadow } (three.js renderBufferDirect calls by pass).
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const [dir, tag = 'before'] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
page.setDefaultTimeout(0);
await open(page, '?nocine' + (tag === 'after' ? '&citadel72=new' : '')); await menu(page, 'new');
await page.exposeFunction('__shot', async (name) => { await page.screenshot({ path: `${dir}/${name}.png` }); });
const res = await page.evaluate(async ({ tag }) => {
  const G = game, P = G.physics, out = [];
  G.settings.quality = 'medium'; G.applySettings();
  const f = G.flags; Object.assign(f, { prologueDone: true, intro: true, chapterKey: 'project', c1_water: true }); f.chapter = G.story.chapters.findIndex((c) => c.key === 'project'); G.hero.hasBall = true; G.story.applyFlags(); G.step(0.2);
  const draws = () => {
    const R = G.renderer.renderer, n = { main: 0, shadow: 0 }, orig = R.renderBufferDirect.bind(R);
    R.renderBufferDirect = (cam, scene, ...a) => { n[scene ? 'main' : 'shadow']++; return orig(cam, scene, ...a); };
    G.perf.beginFrame(); G.frame(1 / 30, true); R.renderBufferDirect = orig; return n;
  };
  const settle = () => { G.story.refreshCast(); for (let i = 0; i < 24; i++) G.step(0.5); G.hud.show(false); for (let i = 0; i < 20; i++) G.frame(1 / 30, false); };
  const rooms = ['tavern', 'bazoo', 'ticket', 'pharmacy', 'baggage', 'nellhouse', 'cschool'];
  for (const room of rooms) {
    if (room === 'cschool' && tag !== 'after') {
      // the shut house on the upper terrace, from the street before its door
      const h = G.world.houses.find((x) => x.id === 'stone'), d = 3.0, x = h.door.x + Math.sin(h.ry) * d, z = h.door.z + Math.cos(h.ry) * d;
      G.exitRoom({ x, z, a: h.ry + Math.PI }, true, true); settle();
      out.push({ room, ...draws(), outside: true }); await window.__shot(room); continue;
    }
    if (room === 'cschool') {
      const h = G.world.houses.find((x) => x.id === 'stone'), d = 3.0, x = h.door.x + Math.sin(h.ry) * d, z = h.door.z + Math.cos(h.ry) * d;
      G.exitRoom({ x, z, a: h.ry + Math.PI }, true, true); settle(); await window.__shot('cschool-outside');
    }
    if (!G.regions.has(room)) { out.push({ room, missing: true }); continue; }
    G.regions.ensure(room, 'shots'); G.step(0.2);
    const Rm = G.regions.built(room);
    G.enterRoom(room, Rm.spawn, true, true); settle();
    out.push({ room, ...draws() }); await window.__shot(room);
  }
  return out;
}, { tag });
for (const r of res) console.log(JSON.stringify(r));
fs.writeFileSync(`${dir}/draws-${tag}.json`, JSON.stringify(res, null, 1));
await browser.close();
