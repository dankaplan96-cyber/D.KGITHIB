// ZEELICH-29 (third pass): draw calls and triangles at Zeelich's spots, and a picture of each, in chapter 3 (the first
// visit; nothing later is shown). Automated runtime only (SwiftShader, headless Chromium), Medium, 1366×768, the play
// camera. The street's people are stepped for a minute first, so they are spread over their rounds.
//   SERVE=1 node tools/zeelich29-probe.mjs <out-dir> [query]      e.g. query "zeelich29=old&fortstairs=old" (the street before)
// Writes <out-dir>/info.json and <out-dir>/<spot>.png.
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
const [dir, query = ''] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
// island-local spots: [name, x, z, facing] (facing: atan2(dx, dz) of the way he looks)
const SPOTS = [
  ['dock', null, null, null],
  ['gate', -44, 0.6, Math.PI / 2],
  ['plaza', -31, 4.2, Math.PI / 2 + 0.5],
  ['council', -24, -0.8, Math.PI],
  ['main-street', -9, 0.4, Math.PI / 2],
  ['east-street', -3, 1.6, Math.PI / 2 + 0.15],
];
const { browser, page } = await launch({ width: 1366, height: 768 });
await open(page, '?nocine' + (query ? '&' + query : ''));
await menu(page, 'new');
await page.evaluate(() => {
  const G = game; P.settle();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  G.settings.quality = 'medium'; G.applySettings();
  if (G.walkers) G.walkers.force = 0;
  for (let i = 0; i < 120; i++) G.step(0.5, 1 / 30);
  if (G.walkers) G.walkers.force = null;
  P.settle();
});
const out = { query, spots: {} };
for (const [name, x, z, a] of SPOTS) {
  await page.evaluate(({ x, z, a }) => {
    const G = game, h = G.hero, Z = G.rooms.zeelich, R = G.renderer.renderer, ox = Z.group.position.x;
    if (x !== null) { const X = ox + x; h.pos.set(X, G.physics.groundAt(X, z, 30), z); h.angle = a; }
    else { h.pos.set(Z.spawn.x, G.physics.groundAt(Z.spawn.x, Z.spawn.z, 30), Z.spawn.z); h.angle = Z.spawn.a ?? h.angle; }
    h.onGround = true; h.vy = 0;
    // (the east street: its three people put at the stops in view, so the picture and the count show them)
    const FOLK = ['zr_yarra', 'zr_tuppa', 'zr_brask'], PIN = { zr_yarra: 1, zr_tuppa: 1, zr_brask: 0 };
    const pin = () => { if (x === -3) for (const id of FOLK) { const p = G.npcs.find((q) => q.def.id === id); if (p?.stops?.length && p.present && !p.away) { p.ri = PIN[id]; const s = p.reset(); p.pos.set(s.x, p.pos.y, s.z); p.angle = s.a; } } };
    pin(); G.camRig.lba.init = false; G.step(1.2); pin();
    for (let i = 0; i < 3; i++) G.frame(1 / 30, true);
  }, { x, z, a });
  // (the picture first, the count after: a long run of drawn frames left the screenshot waiting on SwiftShader)
  await page.evaluate(() => { for (const id of ['hud', 'minimap', 'objective', 'prompt', 'toast', 'touch']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; } });
  await page.screenshot({ path: path.join(dir, name + '.png'), timeout: 900000 });
  const r = await page.evaluate(() => {
    const G = game, h = G.hero, R = G.renderer.renderer, FOLK = ['zr_yarra', 'zr_tuppa', 'zr_brask'];
    // (12 frames in a row, each drawn, so the shadow pass's cadence averages out; with the three people shown, hidden,
    //  shown again: the people's own cost in the same page and the same frames)
    const count = () => { let calls = 0, tris = 0, n = 0;
      for (let i = 0; i < 12; i++) { G.perf.beginFrame(); G.frame(1 / 30, true); calls += R.info.render.calls; tris += R.info.render.triangles; n++; }
      return [calls / n, tris / n]; };
    const folk = G.npcs.filter((q) => FOLK.includes(q.def.id) && q.present && !q.away);
    const show = (v) => { for (const q of folk) q.rig.root.visible = v; };
    const a1 = count(); show(false); const b = count(); show(true); const a2 = count();
    const calls = Math.round((a1[0] + a2[0]) / 2), tris = Math.round((a1[1] + a2[1]) / 2), c0 = Math.round(b[0]), t0 = Math.round(b[1]);
    G.perf.beginFrame(); G.frame(1 / 30, true);
    const near = G.npcs.filter((p) => p.present && !p.away && p.rig?.root.visible && Math.hypot(p.pos.x - h.pos.x, p.pos.z - h.pos.z) < 20).map((p) => p.def.id);
    return { calls, tris, folkHidden: [c0, t0], textures: R.info.memory.textures, near, ch: G.flags.chapterKey, room: G.room?.id };
  });
  out.spots[name] = r;
  console.log(name, JSON.stringify(r));
}
out.cast = await page.evaluate(() => { const G = game, W = G.walkers, Z = G.rooms.zeelich, ox = Z.group.position.x;
  const stops = G.npcs.filter((q) => ['zr_yarra', 'zr_tuppa', 'zr_brask'].includes(q.def.id)).map((q) => [q.def.id, q.def.char, q.present && !q.away, (q.stops || []).map((s) => [s.id, +(s.x - ox).toFixed(1), +s.z.toFixed(1), G.physics.blockedAt(s.x, s.z, 6.0, 0.25)])]);
  return { res: W?.res.length, pending: W?.res.filter((r) => r.def.pending).length, defs: G.story.npcDefs().map((d) => [d.id, d.char, d.dress]), stops }; });
out.clear = await page.evaluate(async () => { const { zlClear } = await import('/src/game/zeelife.js'); const { liftClear } = await import('/src/game/zlift.js');
  return [[19.8, -5.5], [18.0, -4.2], [13.6, 5.4], [-1.6, 6.5], [2.4, 9.0], [22.0, -5.3], [5.4, -7.8], [31.4, -6.9], [32.8, 7.6]].map(([x, z]) => [x, z, !!zlClear(x, z, 0.4), !!liftClear(x, z, 0.4)]); }).catch((e) => String(e));
out.z29 = await page.evaluate(() => { const z = game.rooms.zeelich.z29; return z ? { placed: z.placed, skipped: z.skipped, cost: z.cost, materials: z.materials } : null; });
fs.writeFileSync(path.join(dir, 'info.json'), JSON.stringify(out, null, 1));
await browser.close();
