// BPOLISH (WORLD-POLISH, Ballastra): the game camera's pictures at named places in named story states, for the
// before/after sheets (docs/world-polish.md, captures/bpolish/). Nothing judged here.
//   VIEWS=<file.json>  [{ name, state, area, at: "<expr>", dx?, dz?, a?, level? }]: `at` an expression in the page
//     over H (the harbour's handles), A (the Arch District's), GD (the gardens'), R (the area) giving {x, z} (world);
//     dx/dz shift it; a the hero's facing (rad); level the canal's level (0|1|2) for the picture
//   SHOTS=<dir> (default captures/bpolish); SCALE=2 (deviceScaleFactor); QS='&bpolish=old' the old build;
//   TAG=before|after (the file names' suffix)
// Automated runtime only (SwiftShader).
import { launch, open, menu } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { BASE, ALL_STATES } from './lib/bpolish-states.mjs';
const VIEWS = JSON.parse(fs.readFileSync(process.env.VIEWS, 'utf8'));
const DIR = process.env.SHOTS || 'captures/bpolish';
const TAG = process.env.TAG || 'now';
fs.mkdirSync(DIR, { recursive: true });
const { browser, page } = await launch({ width: 960, height: 540, scale: +process.env.SCALE || 2 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (process.env.QS || ''));
await menu(page, 'new');
const byName = Object.fromEntries(ALL_STATES.map(([n, k, F]) => [n, { key: k, F: { ...BASE, ...F } }]));
let cur = null;
for (const v of VIEWS) {
  if (v.state !== cur) {
    const s = byName[v.state];
    await ev(async ([F, key]) => {
      const G = game, f = G.flags;
      for (const k of Object.keys(f)) if (/^(bl_|bh_|wk_|nwb_|ep_bl|fx_wl)/.test(k)) delete f[k];
      Object.assign(f, F, { chapterKey: key }); delete f.exp_base; G.hero.hasBall = true;
      G.story.applyFlags(); G.step(0.2); P.settle();
      await G.regions.buildAsync(['ballastra', 'bl_arches', 'bl_gardens', 'bl_house', 'bl_cradles'], 'bpolish');
      G.story.applyFlags(); G.step(0.2); P.settle();
    }, [s.F, s.key]);
    await page.waitForFunction(() => game.npcs.some((n) => n.def.id === 'tessa'), null, { timeout: 60000 }).catch(() => {});
    await ev(() => { game.story.refreshCast(); game.step(0.1); P.settle(); });
    cur = v.state;
  }
  const ok = await ev((v) => {
    const G = game, PH = G.physics, h = G.hero;
    G.regions.ensure(v.area, 'bpolish');
    if (G.room?.id !== v.area) { G.enterRoom(v.area, null, true, true); G.step(0.1); P.settle(); }
    const H = G.regions.built('ballastra')?.harbor, A = G.regions.built('bl_arches')?.arches, GD = G.regions.built('bl_gardens')?.gardens, R = G.room;
    if (v.level != null && A) { A.canal.setLevel(v.level, true); }
    const p = new Function('H', 'A', 'GD', 'R', 'return (' + v.at + ');')(H, A, GD, R);
    const x = p.x + (v.dx || 0), z = p.z + (v.dz || 0);
    const y = PH.groundAt(x, z, (v.y ?? 30));
    h.pos.set(x, y, z); h.vy = 0; h.onGround = true; h.angle = v.a ?? p.a ?? 0; G.lastSafe = { x, z };
    G.doorCool = 9; G.state = 'play';
    G.step(0.3); P.settle();
    G.camRig?.snap?.(); G.room?.resetCut?.();
    G.updateObjective?.(); for (let i = 0; i < 8; i++) G.frame(1 / 60, i === 7);
    return { room: G.room?.id, at: [x, y, z].map((q) => +q.toFixed(2)) };
  }, v).catch((e) => ({ err: String(e).slice(0, 200) }));
  if (ok.err) { console.log('VIEW', v.name, 'failed', ok.err); continue; }
  const f = path.join(DIR, `${v.name}-${TAG}.jpg`);
  await page.screenshot({ path: f, type: 'jpeg', quality: 78 });
  console.log('VIEW', v.name, JSON.stringify(ok), f);
}
await browser.close();
