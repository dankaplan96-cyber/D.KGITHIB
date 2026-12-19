// ORDER-140 (docs/lba-maturity/ROOMS-140.md): a room survey and its before|after pictures, not a suite (no checks).
// Each room from its own camera, Twinsen at its spawn: <room>.png, and survey.json with the pieces the place recorder saw
// built (tests/lib/placerec.js: the maker's name, where, its size) and the free floor within 1.1 m of the two far walls.
// With 'after' the page turns on src/game/rooms140.js's hooks (useRooms140) before the rooms are built.
//   node tests/rooms140-shots.mjs <outdir> <room,room,...> [after]      (GAME_URL as the suites)
import { launch, open, menu } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
const [OUT, ROOMS, MODE] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
const { browser, context, page } = await launch({ width: 1280, height: 720 });
await context.addInitScript({ path: fileURLToPath(new URL('./lib/placerec.js', import.meta.url)) });
const errs = []; page.on('pageerror', (e) => errs.push(e.message));
await open(page, '?nocine' + (MODE === 'after' ? '' : '&rooms140=old'));
if (MODE === 'after') await page.evaluate(async () => { const m = await import('/src/game/rooms140.js'); await m.useRooms140(); });
await menu(page, 'new');
await page.evaluate(() => { P.settle(); const G = game, ci = G.story.chapters.findIndex((c) => c.key === 'steam');
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: ci, chapterKey: 'steam' }); G.hero.hasBall = true; G.story.refreshCast?.(); P.settle(); });
const out = {};
for (const id of ROOMS.split(',')) {
  const r = await page.evaluate((id) => {
    const G = game, PR = globalThis.__PLACE_REC, f0 = PR.frames.length;
    const built = id in G.regions.rooms_;
    const R = G.regions.ensure(id, 'survey');
    if (!R) return { err: 'no room' };
    G.enterRoom(id, null, true, true); G.step(0.1);
    const h = G.hero, PH = G.physics, s = R.spawn || R.center;
    const y = PH.groundAt(s.x, s.z, 3); h.pos.set(s.x, y, s.z); G.camRig.snap(); G.room.resetCut?.();
    for (let k = 0; k < 4; k++) G.frame(1 / 60, false); G.renderer.render();
    const cam = G.camera, V = (x, y, z) => { const T = cam.position.constructor, v = new T(x, y, z).project(cam); return [Math.round((v.x + 1) * 640), Math.round((1 - v.y) * 360)]; };
    // the pieces: frames on this room's kit, top level, with their box centre in the world
    const pieces = [];
    for (const f of PR.frames) {
      if (f.parent || f.kit.group !== R.group) continue;
      const B = f.box; if (B[0] > 1e8) continue;
      const M = f.M.elements, cx = (B[0] + B[3]) / 2, cy = (B[1] + B[4]) / 2, cz = (B[2] + B[5]) / 2;
      const wy = M[1] * cx + M[5] * cy + M[9] * cz + M[13], wx = M[0] * cx + M[4] * cy + M[8] * cz + M[12] + R.center.x, wz = M[2] * cx + M[6] * cy + M[10] * cz + M[14] + R.center.z;
      const name = (f.src.match(/^put:(\w+)/) || [])[1] || (f.src.match(/^\(\) => (\w+)\(/) || [])[1] || f.src.slice(0, 40);
      pieces.push({ name, x: +(wx - R.center.x).toFixed(2), z: +(wz - R.center.z).toFixed(2), sz: [+(B[3] - B[0]).toFixed(2), +(B[4] - B[1]).toFixed(2), +(B[5] - B[2]).toFixed(2)], parts: f.parts.length, y: +wy.toFixed(2), scr: V(wx, wy, wz) });
    }
    // free floor: 0.7 m squares on the floor not blocked, within 1.2 m of a far wall (-x or -z)
    const free = [];
    for (const b of R.bounds || []) for (let x = b.x0 + 0.45; x < b.x1 - 0.4; x += 0.35) for (let z = b.z0 + 0.45; z < b.z1 - 0.4; z += 0.35) {
      const near = Math.min(x - b.x0, z - b.z0); if (near > 1.1) continue;
      const gy = PH.groundAt(x, z, y + 2); if (!Number.isFinite(gy) || Math.abs(gy - y) > 0.3) continue;
      if (PH.blockedAt(x, z, gy + 0.3, 0.4)) continue;
      free.push({ x: +(x - R.center.x).toFixed(2), z: +(z - R.center.z).toFixed(2), scr: V(x, gy, z) });
    }
    const b = R.bounds?.[0];
    return { id, spawn: [+(s.x - R.center.x).toFixed(2), +(s.z - R.center.z).toFixed(2)], bounds: (R.bounds || []).map((b) => [b.x0 - R.center.x, b.x1 - R.center.x, b.z0 - R.center.z, b.z1 - R.center.z].map((v) => +v.toFixed(2))), pieces, free };
  }, id).catch((e) => ({ err: e.message.slice(0, 300) }));
  await page.screenshot({ path: `${OUT}/${id}.png` });
  out[id] = r; console.log(id, r.err || `${r.pieces.length} pieces, ${r.free.length} free`);
}
fs.writeFileSync(`${OUT}/survey.json`, JSON.stringify({ out, errs: errs.slice(0, 10) }, null, 1));
console.log('errs', errs.slice(0, 3));
await browser.close(); process.exit(0);
