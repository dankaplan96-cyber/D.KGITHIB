// WALK-298 pictures: Tobb (a Grobo) walking to his breather stop on the plaza while Brix (a Grobo) stands 1.3 m from it
// (tests/walk298.mjs "slot: someone 1.3 m from it"). Before (?walk298=old) and after (the default): six frames 0.05 s apart
// (the old shake's period is 0.1 s: frames 0.1 s apart would show the same pose every time), the camera fixed beside the
// pair. Writes OUT (default captures/walk-298)/old-N.png, new-N.png and frames.json (Tobb's heading per frame).
// Automated runtime only (SwiftShader in this environment): shows motion, not GPU look.
import { launch, open, menu } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
const OUT = process.env.OUT || 'captures/walk-298';
fs.mkdirSync(OUT, { recursive: true });
const meta = {};
for (const mode of ['old', 'new']) {
  // (a browser of its own each: in the same one, the first run's autosave puts a "Start a new game?" box over the second)
  const { browser, page } = await launch({ width: 640, height: 480 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, mode === 'old' ? '?nocine&walk298=old' : '?nocine'); await menu(page, 'new');
  await ev(() => { game.hero.hasBall = true; P.settle(); Object.assign(game.flags, { prologueDone: true, intro: true }); game.exitRoom({ x: -42, z: 8, a: 0 }, true, true); game.step(0.5); });
  const info = await ev(async () => {
    const { strollPace } = await import('/src/game/walkers.js');
    const G = game, W = G.walkers, Pk = G.physics;
    const CIT = () => W.res.filter((r) => r.stops.length && Math.abs(r.stops[0].x) < 300);
    const R = (id) => CIT().find((r) => r.def.id === id);
    const A = R('tobb'), B = R('brix');
    const mk = (r, s0, s1, sp) => { r.inside = false; r.away = null; r.setPresent(true); r.engaged = false; r.held = false; r.yieldT = 0; r.hold = 0;
      r.stops = s1 ? [s0, s1] : [s0]; r.ri = 0; r.slotAt(s0); r.arrived(s0, true); r.tmr = s1 ? 0.05 : 1e6; r.carrySet(null); r.speed = sp; r.passSides?.clear(); r.wk = null; r.gait = 0; r.vel = 0; };
    const T0 = A.stops.find((q) => q.id === 'tobb_stall'), T1 = A.stops.find((q) => q.id === 'tobb_back'), K = 1.3;
    W.force = 0;
    for (const r of CIT()) r.away = 'test';
    G.hero.pos.set(T1.x + 9, Pk.groundAt(T1.x + 9, T1.z - 8, 30), T1.z - 8); G.hero.sync();
    mk(B, { id: 'sh_b', x: T1.x - K * 0.8, z: T1.z - K * 0.6, a: 0, act: 'stand', dur: [300, 300] }, null, 0.8);
    mk(A, { ...T0, id: 'sh_a0', dur: [0.05, 0.05], act: 'stand', carry: undefined }, { ...T1, id: 'sh_a1', dur: [300, 300] }, strollPace(1.0));
    // walk until he is by Brix, then a second more (the old shake is under way by then; the new one has settled)
    let t = 0;
    for (; t < 80; t += 1 / 60) { G.step(1 / 60, 1 / 60); if (Math.hypot(A.pos.x - B.pos.x, A.pos.z - B.pos.z) < 1.65) break; }
    G.step(1.5, 1 / 60); t += 1.5;
    window.__sh = { A, B };
    return { t: +t.toFixed(2), st: A.st, d: +Math.hypot(A.pos.x - B.pos.x, A.pos.z - B.pos.z).toFixed(2) };
  });
  const frames = [];
  for (let k = 0; k < 6; k++) {
    const f = await ev((k) => {
      const G = game, { A, B } = window.__sh;
      if (k > 0) G.step(0.05, 1 / 60);
      // the camera beside the pair (fixed for the strip: placed from the first frame), looking at Tobb's middle
      if (k === 0) { const mx = (A.pos.x + B.pos.x) / 2, mz = (A.pos.z + B.pos.z) / 2, dx = A.pos.x - B.pos.x, dz = A.pos.z - B.pos.z, L = Math.hypot(dx, dz) || 1;
        window.__cam = { x: mx - dz / L * 3.4, y: A.pos.y + 1.9, z: mz + dx / L * 3.4, lx: A.pos.x, ly: A.pos.y + 0.8, lz: A.pos.z }; }
      const c = window.__cam, cam = G.camera;
      cam.position.set(c.x, c.y, c.z); cam.lookAt(c.lx, c.ly, c.lz); cam.updateMatrixWorld();
      G.renderer.render();
      return { k, t: +(k * 0.05).toFixed(2), heading: +((A.angle * 180 / Math.PI) % 360).toFixed(1), x: +A.pos.x.toFixed(3), z: +A.pos.z.toFixed(3), anim: A.rig.anim, st: A.st };
    }, k);
    await page.locator('canvas').first().screenshot({ path: path.join(OUT, `${mode}-${k}.png`) });
    frames.push(f);
  }
  meta[mode] = { info, frames };
  console.log(mode, JSON.stringify(meta[mode]));
  await browser.close();
}
fs.writeFileSync(path.join(OUT, 'frames.json'), JSON.stringify(meta, null, 1));
