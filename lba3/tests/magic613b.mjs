// MAGIC-2 (MAGIC-613 proposal 2, src/game/toys613.js; docs/lba-maturity/MAGIC-613-TOYS.md): the hubs' toys for the
// magic ball. One browser, two page loads:
//   1. the default game (new game): in Citadel, Zeelich, the desert (Kesh) and the Hamalayi (Lhar) the toys placed are
//      listed; per toy Twinsen stands 3.2 m in front of it facing it and the picture is taken (after); then he throws the
//      ball (Normal; if it misses, Aggressive, then Athletic) and the run records whether the toy answered (its hit count,
//      the sounds played, a part turned) and that the ball came home; a picture mid-motion (struck). In Citadel the
//      draw calls are read at each toy's pose, still and with the toy moving.
//   2. `?magic613b=old`: the same poses, the same pictures (before) and Citadel's draw calls.
//   SERVE=1 node tests/magic613b.mjs   → captures/magic613b/<hub>-<toy>-{before,after,struck}.jpg, captures/magic613b/report.json
// Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
const { check, done } = checker({ info: 'always' });
const OUT = 'captures/magic613b';
fs.mkdirSync(OUT, { recursive: true });
const HUBS = process.env.HUB ? [process.env.HUB] : ['citadel', 'zeelich', 'desert', 'hamalayi'];   // (HUB=citadel: that hub alone)
const TOYSFX = { pot: 'pipeKnock', cans: 'rattle', vane0: 'gearClack', vane1: 'gearClack', bell: 'tRing', chimes: 'tRing', potRow: 'put', fish: 'ropeCreak', lantern: 'ropeCreak' };
const PLACE_ONLY = !!process.env.PLACE_ONLY;   // (placing only: the after pictures, no throws, no second load)
// (ONLY="zeelich:cans,desert:potRow": a narrowed run: throws at Citadel's four and these only; every picture as ever)
const ONLY = process.env.ONLY ? process.env.ONLY.split(',').map((s) => s.split(':')) : null;
const wanted = (hub, kind) => !ONLY || hub === 'citadel' || ONLY.some(([h, k]) => h === hub && k === kind);
const { browser, page } = await launch({ width: 960, height: 540, scale: 1 });
page.setDefaultTimeout(1200000);
const shot = (f) => page.screenshot({ path: `${OUT}/${f}.jpg`, type: 'jpeg', quality: 82 });

async function boot(q) {
  await open(page, '?nocine' + q);
  await menu(page, 'new');
  // (the second load finds the first one's autosave: 'Start a new game?' → New Game)
  if (await page.$('[data-act="newyes"]:visible')) { await page.click('[data-act="newyes"]:visible', { timeout: 60000 }); await page.evaluate(() => { game.testFreeze = true; game.step(0.2); }); }
  if (await page.$('[data-act="newyes"]:visible')) throw new Error('the new-game confirmation is still up');
  await page.evaluate(() => {
    const G = game;
    for (let i = 0; i < 200 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
    G.hero.hasBall = true; G.settings.autoControls = 'off'; G.camRig.cut = false;
    window.__snd = []; const play = G.audio.play.bind(G.audio); G.audio.play = (n, ...a) => { window.__snd.push(n); return play(n, ...a); };
    window.__enter = async (id) => {
      if (id === 'citadel') { if (G.room) G.exitRoom({ x: G.world.well.x + 4, z: G.world.well.z + 4, a: 0 }, true, true); }
      else { await G.regions.buildAsync([id], 'magic613b'); if (G.room?.id !== id) G.enterRoom(id, null, true, true); }
      G.step(0.3);
    };
    window.__pose = (p) => { const h = G.hero; h.pos.set(p.x, G.physics.groundAt(p.x, p.z, p.y + 1.5), p.z); h.angle = p.a; h.onGround = true; h.vy = 0; h.vel?.set?.(0, 0); G.camRig.snap?.(); G.step(0.4); G.camRig.snap?.(); G.step(0.3); for (let i = 0; i < 3; i++) G.frame(1 / 60, true); };
    // (the pictures: a camera of their own, in front of the toy and to the side, looking at it; Twinsen beside it)
    //  (out from the wall 3.6 m or 2.6 m, to one side or the other or straight, the first with a clear line to the toy; the
    //  run as before uses the same camera)
    window.__look = (p) => {
      const cam = G.camera, nx = Math.sin(p.ry), nz = Math.cos(p.ry), sx = nz, sz = -nx;
      if (!p.cam) for (const d of [3.6, 2.6]) for (const s of [-1.7, 1.7, 0]) {
        if (p.cam) break;
        const c = { x: p.tx + nx * d + sx * s, y: p.y + 1.7, z: p.tz + nz * d + sz * s };
        if (G.physics.lineOfSight(c.x, c.y, c.z, p.tx + nx * 0.5, p.ly, p.tz + nz * 0.5)) p.cam = c;
      }
      p.cam ||= { x: p.tx + nx * 3.6, y: p.y + 1.7, z: p.tz + nz * 3.6 };
      G.frame(1 / 60, true); cam.position.set(p.cam.x, p.cam.y, p.cam.z); cam.up.set(0, 1, 0); cam.lookAt(p.tx, p.ly, p.tz); cam.updateMatrixWorld(); G.renderer.render();
      return p.cam;
    };
    // (one frame's draw calls, the game's camera: the frame, then one more render counted on its own; the median of 5)
    window.__calls = () => { const R = G.renderer.renderer, r = []; for (let i = 0; i < 5; i++) { G.frame(1 / 60, true); R.info.reset(); G.renderer.render(); r.push(R.info.render.calls); } r.sort((a, b) => a - b); return r[2]; };
  });
}

// ---- 1. the default game
await boot('');
const report = { hubs: {}, calls: [] };
const poses = {};
for (const hub of HUBS) {
  await page.evaluate((id) => window.__enter(id), hub);
  const R = await page.evaluate((hub) => {
    const T = game.toys613, A = T?.areas?.[hub];
    // (Citadel: the nearest piece of the town's dressing to each toy, its name and distance)
    const near = hub !== 'citadel' ? [] : (A?.toys || []).map((t) => { let b = null; for (const it of game.world.cityDress?.items || []) { const d = Math.hypot(it.x - t.x, it.z - t.z); if (!b || d < b.d) b = { name: it.name, d: +d.toFixed(2), r: it.r ?? null, hw: it.hw ?? null }; } return [t.kind, b]; });
    return { near, placed: A?.placed || [], skipped: A?.skipped || [], toys: (A?.toys || []).map((t) => ({ kind: t.kind, x: t.x, y: t.y, z: t.z, ry: t.ry, gy: game.physics.groundAt(t.x + Math.sin(t.ry) * 0.8, t.z + Math.cos(t.ry) * 0.8, t.y + 1) })) };
  }, hub);
  report.hubs[hub] = { placed: R.placed, skipped: R.skipped, throws: [] };
  if (R.near.length) console.log('nearest dressing', JSON.stringify(R.near));
  check(`${hub}: 3-5 toys placed`, R.placed.length >= 3 && R.placed.length <= 5, { placed: R.placed.map((p) => `${p.kind}@${p.x},${p.z}`), skipped: R.skipped });
  // (Twinsen 3.2 m out from the wall and 1.3 m to the side, facing the toy; the picture's camera: __look)
  poses[hub] = R.toys.map((t) => { const nx = Math.sin(t.ry), nz = Math.cos(t.ry), sx = nz, sz = -nx, hx = t.x + nx * 3.2 + sx * 1.3, hz = t.z + nz * 3.2 + sz * 1.3, ly = t.kind === 'lantern' ? t.y - 0.1 : t.gy + 0.8;
    return { kind: t.kind, x: hx, z: hz, y: t.gy, a: Math.atan2(t.x - hx, t.z - hz), tx: t.x, tz: t.z, ry: t.ry, ly }; });
  for (const p of poses[hub]) {
    await page.evaluate((p) => window.__pose(p), p);
    p.cam = await page.evaluate((p) => window.__look(p), p);
    await shot(`${hub}-${p.kind}-after`);
    if (PLACE_ONLY || !wanted(hub, p.kind)) continue;
    const still = hub === 'citadel' ? await page.evaluate(() => window.__calls()) : null;
    // the throw: Normal, then Aggressive, then Athletic until the toy answers
    const r = await page.evaluate(async ([hub, p]) => {
      const G = game, A = G.toys613.areas[hub], toy = A.toys.find((t) => t.kind === p.kind);
      const tries = [];
      for (const key of ['F1', 'F3', 'F2']) {
        window.__pose(p); P.tap(key, 0.1); window.__snd.length = 0;
        const h0 = toy.hits || 0;
        P.face(p.tx, p.tz); P.tap('KeyF', 0.05);
        let moved = false, maxRot = 0;
        for (let i = 0; i < 40; i++) { G.step(1 / 30); for (const Pt of toy.parts || []) { const a = Math.abs(Pt.piv.rotation.x) + Math.abs(Pt.piv.rotation.y) + Math.abs(Pt.piv.rotation.z) + Pt.piv.position.distanceTo(Pt.home); if (a > maxRot) maxRot = a; } if ((toy.hits || 0) > h0 && maxRot > 0.05) { moved = true; break; } }
        tries.push({ beh: key, hit: (toy.hits || 0) > h0, moved, maxRot: +maxRot.toFixed(3), sounds: [...new Set(window.__snd)] });
        if ((toy.hits || 0) > h0) break;
        G.step(2.5);
      }
      return tries;
    }, [hub, p]);
    await page.evaluate((p) => window.__look(p), p);
    await shot(`${hub}-${p.kind}-struck`);
    const moving = hub === 'citadel' ? await page.evaluate(() => window.__calls()) : null;
    const home = await page.evaluate(() => { const G = game; for (let i = 0; i < 90 && G.ball && G.ball.state !== 'idle' && G.ball.state !== 'held'; i++) G.step(1 / 30); return G.ball?.state ?? null; });
    const last = r[r.length - 1];
    report.hubs[hub].throws.push({ kind: p.kind, tries: r, ballAfter: home });
    check(`${hub} ${p.kind}: the thrown ball makes it answer (sound and motion) and comes home`, last.hit && last.moved && last.sounds.includes(TOYSFX[p.kind]) && (home === 'held' || home === 'idle'), { tries: r, ball: home });
    if (hub === 'citadel') report.calls.push({ kind: p.kind, still, moving });
    await page.evaluate(() => game.step(8));   // (every toy still again)
  }
}
// ---- 2. as before
if (PLACE_ONLY) { console.log(JSON.stringify(report.hubs, null, 1)); await browser.close(); done(); process.exit(0); }
await boot('&magic613b=old');
check('(?magic613b=old) the second load is in play, no menu over it', await page.evaluate(() => game.state === 'play' && !document.querySelector('[data-act="newyes"]')?.offsetParent));
for (const hub of HUBS) {
  await page.evaluate((id) => window.__enter(id), hub);
  const none = await page.evaluate(() => !game.toys613 || Object.keys(game.toys613.areas).length === 0);
  check(`${hub} (?magic613b=old): no toys`, none);
  for (const p of poses[hub]) {
    await page.evaluate((p) => window.__pose(p), p);
    await page.evaluate((p) => window.__look(p), p);
    await shot(`${hub}-${p.kind}-before`);
    if (hub === 'citadel') report.calls.find((c) => c.kind === p.kind).old = await page.evaluate(() => window.__calls());
  }
}
for (const c of report.calls) { c.deltaStill = c.still - c.old; c.deltaMoving = c.moving - c.old; }
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 1));
console.log('CALLS (Citadel, the toy\'s pose: old / still / one toy moving)', JSON.stringify(report.calls));
await browser.close();
done();
