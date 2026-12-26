// FENCES-2412 (docs/lba-maturity/FENCES-2412.md): the fences mended meet at their ends and corners, and nothing stands alone.
//   SERVE=1 node tests/fences2412.mjs        (OLD=1: with ?fences2412=old, where every place must be found as it was)
import { launch, open, menu } from './lib/boot.mjs';
const OLD = !!process.env.OLD, { browser, page } = await launch({ width: 320, height: 180 }); page.setDefaultTimeout(600000);
await open(page, '?nocine' + (OLD ? '&fences2412=old' : '')); await menu(page, 'new');
const r = await page.evaluate(() => {
  const G = game, ph = G.physics; for (let i = 0; i < 200 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
  const go = (n) => { G.regions.ensure(n, 't'); G.enterRoom(n, null, true, true); G.step(0.1); };
  // is there a solid piece at every 0.2 m of a line, no higher step than `step` from one to the next?
  const run = (pts, step = 9) => { let miss = 0, up = 0, last = null; for (let k = 0; k + 1 < pts.length; k++) { const [a, b] = [pts[k], pts[k + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.ceil(L / 0.2);
    for (let i = 0; i <= m; i++) { const x = a[0] + (b[0] - a[0]) * i / m, z = a[1] + (b[1] - a[1]) * i / m, g = Math.min(...[[0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]].map(([u, v]) => ph.groundAt(x + u, z + v, 60) ?? 99));   // (the lowest beside it: a sill or a roof is no ground)
     
      const c = ph.near(x, z).filter((q) => q.enabled !== false && (q.noStand || q.block) && q.top > g + 0.4 && q.top < g + 3 && ph._inside(q, x, z, 0.05)); if (!c.length) { miss++; continue; }
      const t = Math.max(...c.map((q) => q.top)); if (last != null) up = Math.max(up, Math.abs(t - last)); last = t; } } return { miss, up: +up.toFixed(2) }; };
  const free = (x, z) => !ph.near(x, z).some((q) => q.enabled !== false && (q.noStand || q.block) && q.top < 30 && ph._inside(q, x, z, 0.3));
  const o = {}, W = (cx, pts) => pts.map(([x, z]) => [cx + x, 1800 + z]);
  G.exitRoom({ x: -38, z: 82, a: 0 }, true, true); G.step(0.1);
  o.citadelYard = run([[-33.3, 71.6], [-41.8, 71.6], [-41.8, 78.4], [-36.7, 78.4]]); o.citadelShore = run([[-98, 21.6], [-93, 21.6]]);
  go('desert'); o.gateWalls = [run([[3455.7, -53.6], [3455.7, -49.4]]), run([[3451.4, -54], [3451.4, -49.8]])]; o.gateOpen = [-53, -52, -51, -50].every((z) => free(3453.5, z));
  o.squareOpen = free(3445.4, -61.45);
  go('isle_otringal');
  return Object.assign(o, (() => {
    const has = (x, z) => ph.near(x, z).some((q) => q.enabled !== false && q.type === 'box' && q.noStand && Math.min(q.hw, q.hd) < 0.25 && Math.hypot(q.x - x, q.z - z) < 0.3), C = 1900; const k = {};
    k.otrRail = run([[C - 9.36, 1832.6], [C - 9.36, 1850.3]]); k.otrLoose = [[-7.7, 1838.95], [-7.7, 1841.52], [-7.7, 1848.16]].filter(([x, z]) => has(C + x, z)).length;
    go('isle_knartas'); k.quay = run(W(2230, [[-7.28, -45.9], [-7.28, -25.2]])); k.quayCorner = run(W(2230, [[-15, -7.28], [-7.28, -7.28], [-7.28, -19]])); k.knaLoose = +has(2230 + 20.55, 1800 - 15.84);
    go('isle_platform'); k.tower = [run(W(3880, [[26.1, -42.83], [21.05, -42.83], [21.05, -28]]), 0.15), run(W(3880, [[27.9, -42.83], [32.77, -42.83], [32.77, -28]]), 0.15)]; k.towerDoor = [-44, -43, -42.83, -42.3].every((z) => free(3880 + 26.92, 1800 + z)); k.plaLoose = +has(3880 + 41.52, 1833.39);
    return k; })());
});
console.log(JSON.stringify(r));
const ok = (q) => q.miss === 0; let bad = 0;
const check = (n, v, d) => { const p = OLD ? !v : v; if (!p) bad++; console.log(p ? 'PASS' : 'FAIL', n, OLD ? '(old: the fault is there)' : '', JSON.stringify(d ?? '')); };
check('3 Citadel: the yard\'s fence is one line with closed corners', ok(r.citadelYard) , r.citadelYard);
check('3 Citadel: the fence between the shore houses is one line', ok(r.citadelShore), r.citadelShore);
check('2 the temple park\'s gate: a wall from each pillar', r.gateWalls.every(ok), r.gateWalls);
check('6 Otringal: the garden\'s rail unbroken along the edge, no rail across the garden', ok(r.otrRail) && !r.otrLoose, [r.otrRail, r.otrLoose]);
check('7 Knartas: the quay\'s fence joined, its corner too, no panel past the flags', ok(r.quay) && ok(r.quayCorner) && !r.knaLoose, [r.quay, r.quayCorner, r.knaLoose]);
check('8 the Platform: the tower\'s fence joined and level, no lone panel', r.tower.every((q) => ok(q) && q.up <= 0.15) && !r.plaLoose, [r.tower, r.plaLoose]);
if (!OLD) { check('the ways through stay open: the park\'s gate, the well\'s square, the tower\'s door', r.gateOpen && r.squareOpen && r.towerDoor, [r.gateOpen, r.squareOpen, r.towerDoor]); }
await browser.close(); console.log('VERDICT:', bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0);
