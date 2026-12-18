// ZFIGHT-1812: surfaces in one plane, before | after on the real GPU (a capture tool, no verdict on the look).
//   SERVE=1 node tests/lib/zfight1812-shots.mjs <outdir> [only,names] [query]
// Runs the game twice in a headed Chromium (ANGLE D3D11, so the machine's GPU), a fresh context each, Quality High,
// 1920x1080: once with ?zfight1812=old (before), once without (after); each place at the same game time both ways, the
// play camera settled on him. Writes <outdir>/<name>-before.png and <name>-after.png.
// A place: { name, room, ch, lx, lz, a } (a room, his spot in its own metres from its centre, chapter ch by its flags) or
// { name, area, x, z, a, ch } (outdoors, world metres). LATER=1 adds the chapter 5+ places (their pictures go under
// <outdir>/later/).
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { serveLocal } from './serve.mjs';
import fs from 'node:fs';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const ONLY = process.argv[3] && process.argv[3] !== '-' ? process.argv[3].split(',') : null;
const EXTRA = process.argv[4] || '';
const URL0 = process.env.GAME_URL || 'http://localhost:8123/';
const W = 1920, H = 1080;
export const PLACES = JSON.parse(fs.readFileSync(new URL('./zfight1812-places.json', import.meta.url), 'utf8'));
const want = (p) => (!ONLY || ONLY.includes(p.name)) && (!p.later || process.env.LATER);

async function side(query, tag) {
  const browser = await chromium.launch({ headless: false, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', `--window-size=${W + 20},${H + 140}`, '--window-position=0,0', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
  const context = await browser.newContext({ viewport: { width: W, height: H } });
  await context.addInitScript(() => {
    window.__setup248 = 'skip';
    if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qualityAuto: false, qualityChosenByHand: true, qPicked: true, qv: 5, autoTalk: 'off' }));
  });
  if (process.env.SERVE) await serveLocal(context);
  const page = await context.newPage();
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 300)); });
  await page.goto(URL0 + '?nocine' + query + EXTRA, { waitUntil: 'load', timeout: 300000 });
  await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing, null, { timeout: 300000 });
  await page.evaluate(() => { game.testFreeze = true; });
  await page.click('[data-act="new"]', { timeout: 60000 });
  await page.evaluate(() => { const G = game; G.testFreeze = true; G.step(0.2); Object.assign(G.flags, { prologueDone: true, intro: true }); G.hero.hasBall = true; G.settings.controls = 'classic'; });
  const info = await page.evaluate(() => {
    const gl = game.renderer.renderer.getContext(), d = gl.getExtension('WEBGL_debug_renderer_info');
    return { gpu: d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : '?', quality: game.settings.quality };
  });
  console.log(tag, JSON.stringify(info));
  const ev = (f, a) => page.evaluate(f, a);
  for (const p of PLACES.filter(want)) {
    const r = await ev((s) => {
      const G = game, h = G.hero;
      if (s.chKey) s.ch = G.story.chapters.findIndex((c) => c.key === s.chKey);
      if (s.ch != null) { Object.assign(G.flags, { chapter: s.ch, chapterKey: G.story.chapters[s.ch]?.key }, s.flags || {}); G.story.refreshCast?.(); }
      if (s.room) {
        const Q = G.regions.ensure?.(s.room, 'zfight1812'); if (!Q && !G.rooms[s.room]) return { err: 'no room ' + s.room };
        G.enterRoom(s.room, null, true, true);
        const R = G.rooms[s.room], C = R.center || { x: R.spawn.x, z: R.spawn.z };
        G.enterRoom(s.room, { x: C.x + s.lx, z: C.z + s.lz, a: s.a ?? 0 }, true, true);
      } else {
        if (s.area) G.regions.ensure?.(s.area, 'zfight1812');
        G.exitRoom({ x: s.x, z: s.z, a: s.a ?? 0 }, true, true);
      }
      h.angle = s.a ?? 0;
      G.time = 100;
      for (let i = 0; i < 20; i++) G.step(1 / 20);
      if (s.cam) { const c = G.camera; G.camRig.update = () => {}; c.position.set(h.pos.x + s.cam[0], h.pos.y + s.cam[1], h.pos.z + s.cam[2]); c.lookAt(h.pos.x, h.pos.y + 0.8, h.pos.z); c.updateMatrixWorld(); }
      G.renderer.render();
      return { room: G.room?.id || null, at: [+h.pos.x.toFixed(2), +h.pos.y.toFixed(2), +h.pos.z.toFixed(2)] };
    }, p);
    console.log(tag, p.name, JSON.stringify(r));
    // PROBE=1: every drawn mesh of the room with an upward face within 3 cm of his feet (names, boxes, materials, offsets)
    if (process.env.PROBE) fs.writeFileSync(process.env.PROBE + '-' + p.name + '.json', JSON.stringify(await ev(() => {
      const G = game, R = G.room, out = [], y0 = G.hero.pos.y; if (!R?.group) return out;
      R.group.updateMatrixWorld(true);
      R.group.traverse((o) => {
        if (!o.isMesh || !o.geometry) return; for (let q = o; q; q = q.parent) if (!q.visible) return;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        const b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
        if (b.max.y < y0 - 0.03 || b.max.y > y0 + 0.03 || o.isInstancedMesh) return;
        const m = [].concat(o.material)[0];
        out.push({ n: o.name || o.parent?.name, t: o.type, b: [b.min.x - (R.center?.x || 0), b.min.z - (R.center?.z || 0), b.max.x - (R.center?.x || 0), b.max.z - (R.center?.z || 0), b.min.y, b.max.y].map((v) => +v.toFixed(3)),
          m: m?.name || m?.type, map: m?.map?.name || m?.map?.uuid?.slice(0, 6), po: m?.polygonOffset ? [m.polygonOffsetFactor, m.polygonOffsetUnits] : 0, tr: m?.transparent, dw: m?.depthWrite, ro: o.renderOrder, L: o.layers.mask, tris: (o.geometry.index?.count || o.geometry.attributes.position.count) / 3 });
      });
      return out;
    }), null, 0).replace(/},{/g, '},\n{'));
    const dir = p.later ? OUT + '/later' : OUT; fs.mkdirSync(dir, { recursive: true });
    await page.screenshot({ path: `${dir}/${p.name}-${tag}.png`, type: 'png' });
    if (p.cam) await ev(() => { delete game.camRig.update; });
  }
  await browser.close();
}
if (!process.env.AFTER_ONLY) await side('&zfight1812=old', 'before');
if (!process.env.BEFORE_ONLY) await side('', 'after');
