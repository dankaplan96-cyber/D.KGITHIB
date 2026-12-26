// PLACES-2512 (docs/lba-maturity/PLACES-2512.md): railings hold him, walked at by keys; the ways are clear of what stood in them.
//   SERVE=1 node tests/places2512.mjs        (OLD=1: with ?places2512=old, where every fault must be found as it was)
import { launch, open, menu } from './lib/boot.mjs';
const OLD = !!process.env.OLD, { browser, page } = await launch({ width: 320, height: 180 }); page.setDefaultTimeout(600000);
await open(page, '?nocine' + (OLD ? '&places2512=old' : '')); await menu(page, 'new');
await page.evaluate(() => { for (let i = 0; i < 200 && game.state !== 'play'; i++) { game.input.taps.add('KeyE'); game.step(0.05); } });
let bad = 0; const check = (n, v, d) => { const p = OLD ? !v : v; if (!p) bad++; console.log(p ? 'PASS' : 'FAIL', n, OLD ? '(old: the fault is there)' : '', JSON.stringify(d ?? '')); };
// [area, place, from x, z, near height, the way he walks, how far off the rail stands]
const RAILS = [['isle_otringal', 'the west terrace', 1874.2, 1810, 13, -1, 0, 1.1], ['isle_otringal', 'the west terrace, north', 1874.2, 1798, 13, -1, 0, 1.1], ['isle_otringal', 'the west terrace, south', 1874.2, 1816, 13, -1, 0, 1.1],
  ['isle_otringal', 'the upper square', 1897, 1770.9, 19, 0, 1, 1.4], ['isle_otringal', 'the upper square, east', 1912, 1770.9, 19, 0, 1, 1.4], ['isle_otringal', 'the south terrace', 1894, 1825.7, 13, 0, 1, 1.2], ['isle_otringal', 'the south terrace, east', 1911, 1825.7, 13, 0, 1, 1.3],
  ['isle_knartas', 'the west flags', 2235, 1766, 3, -1, 0, 1.2], ['isle_knartas', 'the east flags', 2271.2, 1789, 3, 1, 0, 1.2],
  ['ballastra', 'the quay stair, west', 3005.4, -2988.8, 2.3, 1, 0, 1.1], ['ballastra', 'the quay stair, east', 3010.9, -2988.8, 2.3, -1, 0, 1.4]];
let last; for (const [room, what, x, z, y, nx, nz, off] of RAILS) {
  const r = await page.evaluate(([room, x, z, y, nx, nz, fresh]) => { const G = game, h = G.hero; if (fresh) { G.regions.ensure(room, 't'); G.enterRoom(room, null, true, true); G.step(0.1); }
    let d = -9, y1 = 0; for (const a of [0, 0.35, -0.35]) { h.pos.set(x, G.physics.groundAt(x, z, y + 1) ?? y, z); h.vy = 0; h.onGround = true; G.doorCool = 99; h.angle = Math.atan2(nx, nz) + a; G.input.keys.add('ArrowUp'); for (let i = 0; i < 60; i++) G.step(1 / 30); G.input.keys.delete('ArrowUp'); G.step(0.3);
      const q = (h.pos.x - x) * nx + (h.pos.z - z) * nz; if (q > d) { d = q; y1 = h.pos.y; } } return { d: +d.toFixed(2), y: +y1.toFixed(1) }; }, [room, x, z, y, nx, nz, room !== last]); last = room;
  check(`${room}: ${what}: the railing holds him`, r.d > 0.2 && r.d < off + 0.1, r);
}
// a way: every point of it free of any solid for him (his radius 0.42)
const WAYS = [['isle_celebration', 'between the house and the tower', [[2886.2, 1800.2], [2886.2, 1801.6]]], ['desert', 'the quay behind the house', [[3337, -21.4], [3337, -15.6]]], ['esmerhangar', 'the hangar\'s floor', [[13407, 2.6], [13407, 3.8]]],
  ['office', 'the office floor', [[1199.5, 10], [1199.5, 11.8]]], ['wtent', 'the tent\'s floor', [[5399.6, 5], [5399.6, 5.9]]], ['wtent', 'the carpet\'s corner', [[5404.1, -3.4], [5404.1, -2.6]]], ['school', 'behind the masters\' table', [[5607.6, -15.6], [5615.4, -15.6]]], ['school', 'the yard by the wall', [[5584.6, 4.4], [5584.6, 5.4]]], ['school', 'the yard\'s middle', [[5590.4, 6.4], [5590.4, 7.4]]], ['citadel', 'the jetty\'s foot', [[-86.8, 92.3], [-85.2, 92.3]]]];
for (const [room, what, pts] of WAYS) {
  const hit = await page.evaluate(([room, pts]) => { const G = game, ph = G.physics; if (room === 'citadel') G.exitRoom({ x: -80, z: 88, a: 0 }, true, true); else { G.regions.ensure(room, 't'); G.enterRoom(room, null, true, true); } G.step(0.1); const out = [], [a, b] = pts, m = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.1);
    for (let i = 0; i <= m; i++) { const x = a[0] + (b[0] - a[0]) * i / m, z = a[1] + (b[1] - a[1]) * i / m, g = ph.groundAt(x, z, room === 'isle_celebration' ? 11 : 4) ?? 0; for (const c of ph.near(x, z)) if (c.enabled !== false && (c.noStand || c.block) && !c.fill && c.top > g + 0.3 && (c.bottom ?? -50) < g + 1.4 && ph._inside(c, x, z, 0.42)) out.push([+c.x.toFixed(2), +c.z.toFixed(2)].join()); } return [...new Set(out)]; }, [room, pts]);
  check(`${room}: ${what} is clear`, !hit.length, hit);
}
const chairs = await page.evaluate(() => { const L = game.regions; L.ensure('isle_otringal', 't'); return !game.physics.near(1899.81, 1878.31).some((c) => Math.hypot(c.x - 1899.81, c.z - 1878.31) < 0.1); });
check('isle_otringal: no flower tub on the bare cliff', chairs);
await browser.close(); console.log('VERDICT:', bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0);
