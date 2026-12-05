// The new trailer (the user, 2.12: "a new up-to-date trailer of the game, with the new textures, the dubbing, the new skies
// and water: show people how much has changed"). Citadel only (chapters 1–2: nothing later shown). Recorded in the page
// (rec.js: the game's picture, the titles, the subtitles and the game's sound) into one webm. node trailer.mjs <root> <out dir> [shots]
import { chromium } from '../testlab/node_modules/playwright/index.mjs';
import { serve } from '../testlab/engine/server.mjs';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const [ROOT, OUT, ONLY = ''] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const server = await serve(ROOT);
const browser = await chromium.launch({ channel: 'chrome', headless: false, args: ['--use-angle=d3d11', '--autoplay-policy=no-user-gesture-required', '--window-size=1304,812'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, acceptDownloads: true });
const page = await ctx.newPage();
const errs = []; page.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
const ev = (f, a) => page.evaluate(f, a), wait = (ms) => page.waitForTimeout(ms);
await page.goto(server.url + '?nocine', { waitUntil: 'load', timeout: 180000 });
await page.waitForFunction(() => window.game && document.querySelector('#loading')?.classList.contains('hidden') && !window.game.preparing, null, { timeout: 300000 });
await page.addScriptTag({ path: fileURLToPath(new URL('./rec.js', import.meta.url)) }); await page.addScriptTag({ path: fileURLToPath(new URL('./cam.js', import.meta.url)) });
await page.click('[data-act="new"]'); await wait(1500);
const su = await page.$('#setup:not(.hidden) [data-act="su_defaults"]'); if (su) { await su.click(); await wait(1500); }
await page.waitForFunction(() => game.state && !game.preparing && game.hero, null, { timeout: 300000 }); await wait(2000);
for (let i = 0; i < 30 && (await ev(() => game.state)) !== 'play'; i++) { await page.keyboard.press('Enter'); await page.keyboard.press('KeyE'); await wait(400); }
// clean shots: no HUD, no tips; the yard's errands done so nobody calls; out of the house
await ev(() => { const G = game; G.settings.tips = 'off'; G.settings.qualityAuto = false; G.settings.quality = 'high'; G.settings.res = 'full'; G.applySettings(); Object.assign(G.flags, { pr_kettle: true, wellSeen: true, pr_tap: true, pr_yard: true, pr_lane: true, pr_yardOk: true }); if (G.room) G.exitRoom({ x: -42, z: 2, a: 0 }, true, true); });
await wait(3000);
const hud = (on) => ev((on) => { game.hud.show(on); for (const s of ['#hud', '#objective', '#tip', '#prompt', '#minimap', '#touch']) { const e = document.querySelector(s); if (e) e.style.visibility = on ? '' : 'hidden'; } }, on);
await hud(false);
await ev(() => { try { game.regions?.ensure?.('well', 'trailer'); } catch (e) {} });
const sky = (s) => ev((s) => { window.__ls?.sky?.pin?.(s); }, s);
const weather = (w) => ev((w) => { const W = game.weather; if (!W) return; if (w) W.force(w, 0); else W.unforce?.(); }, w);
const hero = (x, z, a) => ev(([x, z, a]) => { const G = game, h = G.hero; h.pos.set(x, G.physics.groundAt(x, z, 60), z); h.angle = a; G.camRig?.snap?.(); }, [x, z, a]);
const R = (f, a) => ev(f, a);
const fade = async (to, ms = 350) => { await R(([to, ms]) => new Promise((res) => { const f0 = REC.fade, t0 = performance.now(); const id = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); REC.fade = f0 + (to - f0) * k; if (k >= 1) { clearInterval(id); res(); } }, 16); }), [to, ms]); };
const closeDialogs = async () => { for (let i = 0; i < 25 && ['dialog', 'cutscene'].includes(await ev(() => game.state)); i++) { await page.keyboard.press('KeyE'); await wait(200); } };
const cut = async (setup) => { await fade(1, 300); await closeDialogs(); await setup(); await wait(450); await closeDialogs(); await fade(0, 350); };
const shots = {
  async open() {   // the establishing sweep over the sea onto the harbour and the town, golden light, the title
    await sky('golden'); await hero(-60, 20, 0);
    await R(() => CAM.move([-175, 26, 95], [-128, 11, 58], [-110, 4, 40], [-80, 6, 20], 7.5, 48)); await wait(300);
    await R(() => REC.title('LBA3', 'The Awakening', 5.5)); await wait(7200);
  },
  async town() {   // the square: the well, the lamps, the people, the rebuilt textures
    await cut(async () => { await sky('noon'); await hero(-38, 4, 0); await R(() => CAM.move([-24, 17, 14], [-30, 11.5, 7], [-42, 2, -4], [-43, 2.5, -5], 6.5, 50)); });
    await R(() => REC.caption('Citadel, twelve years later')); await wait(6000);
  },
  async house() {   // Twinsen's house and garden, morning
    await cut(async () => { await sky('morning'); await hero(-41, 70, 0); await R(() => CAM.move([-34, 11, 85], [-39.5, 5.2, 80.5], [-47, 3.2, 78.5], [-46.8, 2.8, 79], 6.2, 50)); });
    await R(() => REC.caption('Home')); await wait(5900);
  },
  async harbour() {   // a low pass over the harbour's new water
    await cut(async () => { await sky('noon'); await hero(-113, 44, 0); await R(() => CAM.move([-136, 2.8, 28], [-131, 2.5, 52], [-118, 1.8, 40], [-116, 2.2, 47], 6.0, 52)); });
    await R(() => REC.caption('New water')); await wait(5700);
  },
  async lighthouse() {   // the lighthouse at sunset
    await cut(async () => { await sky('sunset'); await hero(-95, 100, 0); await R(() => CAM.move([-78, 15, 114], [-90, 13, 110], [-107.5, 13, 90.5], [-107.5, 11, 90.5], 6.0, 50)); });
    await R(() => REC.caption('New skies')); await wait(5700);
  },
  async rain() {   // rain in the street by the square
    await cut(async () => { await sky('morning'); await weather('rain'); await hero(-36, 6, 0); await R(() => CAM.move([-28, 3.4, 12], [-34, 3.0, 5], [-44, 2.6, -3], [-46, 2.4, -5], 6.0, 52)); });
    await wait(1200); await R(() => REC.caption('Weather')); await wait(4800);
    await weather(null);
  },
  async well() {   // down the well: the cave and its crystals
    await cut(async () => { await R(() => CAM.free()); await ev(() => game.enterRoom('well', null, true)); await wait(1600);
      const h = await ev(() => [game.hero.pos.x, game.hero.pos.y, game.hero.pos.z]); await R((h) => CAM.orbit([h[0], h[1], h[2]], 5.5, 2.6, -0.6, 0.5, 6.5, 1.0, 55), h); });
    await R(() => REC.caption('The well, and what sleeps below')); await wait(6000);
    await fade(1, 300); await R(() => CAM.free()); await closeDialogs(); await ev(() => { if (game.room) game.exitRoom({ x: -45.4, z: 73.5, a: Math.PI }, true, true); }); await wait(1800); await closeDialogs();
  },
  async walk() {   // Twinsen down the lane toward the square, the play camera
    await cut(async () => { await sky('golden'); await R(() => CAM.free()); await hero(-45.4, 72.5, Math.PI); await wait(400); });
    await page.keyboard.down('ArrowUp'); await wait(5200); await page.keyboard.up('ArrowUp'); await wait(300);
  },
  async end() {   // the end card over the island from the sea
    await cut(async () => { await sky('sunset'); await hero(-42, 2, 0); await R(() => CAM.move([-40, 38, 150], [-10, 44, 125], [-45, 6, 30], [-50, 8, 10], 8.0, 50)); });
    await wait(500); await R(() => REC.title('LBA3: The Awakening', 'A fan-made Little Big Adventure tribute', 6.5, false)); await wait(7200);
  },
  async talk() {   // a voiced talk: Gilbert and Mira by the well (the game's own talk camera and voices)
    await fade(1, 300); await sky('noon'); await R(() => CAM.free());
    const gil = await ev(() => { const L = game.npcs?.list || game.npcs || []; const n = L.find((q) => q.def?.id === 'gilbert'); return n && { x: n.pos.x, z: n.pos.z }; });
    if (!gil) return;
    await ev((g) => { const h = game.hero; h.pos.set(g.x + 1.0, game.physics.groundAt(g.x + 1.0, g.z, 60), g.z); h.angle = Math.atan2(g.x - h.pos.x, g.z - h.pos.z); game.camRig?.snap?.(); }, gil);
    await wait(500); await fade(0, 350); await wait(300); await page.keyboard.press('KeyE');
    await R(() => REC.caption('Every line voiced', 3.2));
    for (let k = 0; k < 3; k++) { await wait(3400); await page.keyboard.press('KeyE'); }
    for (let i = 0; i < 20 && (await ev(() => game.state)) !== 'play'; i++) { await page.keyboard.press('KeyE'); await wait(200); }
  },
};
const list = (ONLY || 'open,town,house,talk,harbour,lighthouse,rain,well,walk,end').split(',');
const st = await R(() => REC.start()); console.log('recording', JSON.stringify(st));
await R(() => { REC.fade = 0; });
for (const s of list) { console.log('shot', s); await shots[s](); }
await R(() => { let f = 0; const id = setInterval(() => { REC.fade = Math.min(1, (f += 0.05)); if (f >= 1) clearInterval(id); }, 50); }); await wait(1300);
const dl = page.waitForEvent('download', { timeout: 120000 });
const size = await R(() => REC.stop());
const d = await dl; await d.saveAs(path.join(OUT, `trailer-${list.join('-')}.webm`));
console.log('saved', size, 'errors', JSON.stringify(errs.slice(0, 4)));
await browser.close(); server.close?.(); process.exit(0);
