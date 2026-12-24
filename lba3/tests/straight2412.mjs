// STRAIGHT-2412 (docs/lba-maturity/GAMECRITIC-2312.md 2b; registry row 501): what hung in the air, stood in a wall or lay
// askew outdoors. Each place is built, walked and measured in the running game; OLD=1 runs it with ?straight2412=old and
// expects the faults (the test's own proof). Automated runtime only.
// Run: SERVE=1 BOOT_TIMEOUT=900000 node tests/straight2412.mjs
import { launch, open, menu, checker } from './lib/boot.mjs';
const OLD = !!process.env.OLD, { check, done } = checker(), { browser, page } = await launch({ width: 320, height: 180 });
page.setDefaultTimeout(600000); await open(page, '?nocine' + (OLD ? '&straight2412=old' : '')); await menu(page, 'new');
const want = (name, ok, info) => check((OLD ? '(old: the fault is there) ' : '') + name, OLD ? !ok : ok, info);
const at = (room) => page.evaluate((room) => { const G = game; for (let i = 0; i < 200 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } G.regions.ensure(room, 'test'); G.enterRoom(room, null, true, true); G.step(0.1); return G.room?.id; }, room);
// a colliders' look: the ones holding the point x, z between y0 and y1
await page.evaluate(() => { window.S24 = {
  hold: (x, z, y0, y1) => game.physics.colliders.filter((c) => { if (c.enabled === false) return false; const dx = x - c.x, dz = z - c.z; if (!((c.top ?? 99) > y0 && (c.bottom ?? -99) < y1)) return false; if (c.type === 'cyl') return Math.hypot(dx, dz) < c.r; const k = Math.cos(c.rot || 0), s = Math.sin(c.rot || 0); return Math.abs(k * dx - s * dz) < c.hw && Math.abs(s * dx + k * dz) < c.hd; }).length,
  // a handrail: a thin solid box, hand high, 7 cm to each side of its line (the unseen side guards are 6 cm)
  rail: (x, z) => game.physics.colliders.some((c) => { if (c.type !== 'box' || Math.abs(c.hd - 0.07) > 0.001 || !c.noStand) return false; const dx = x - c.x, dz = z - c.z, k = Math.cos(c.rot || 0), s = Math.sin(c.rot || 0); return Math.abs(k * dx - s * dz) < c.hw && Math.abs(s * dx + k * dz) < c.hd; }),
  // he walks by his own body: from a toward b for at most n steps; where he ends and the lowest and highest he was
  walk: (a, b, n = 900) => { const G = game, h = G.hero; h.pos.set(a[0], G.physics.groundAt(a[0], a[1], a[2] ?? 60), a[1]); h.vy = 0; h.onGround = true; G.doorCool = 99; let lo = 1e9, best = 1e9;
    for (let i = 0; i < n; i++) { const dx = b[0] - h.pos.x, dz = b[1] - h.pos.z, L = Math.hypot(dx, dz); best = Math.min(best, L); if (L < 0.25) break; const st = Math.min(L, 0.05); const nx = h.pos.x + dx / L * st, nz = h.pos.z + dz / L * st; const g = G.physics.groundAt(nx, nz, h.pos.y + 0.45); if (g == null || g - h.pos.y > 0.45 || S24.wall(nx, nz, h.pos.y)) break; h.pos.set(nx, g, nz); lo = Math.min(lo, g); }
    return { end: [+h.pos.x.toFixed(2), +h.pos.y.toFixed(2), +h.pos.z.toFixed(2)], left: +best.toFixed(2), lo: +lo.toFixed(2) }; },
  wall: (x, z, y) => game.physics.colliders.some((c) => { if (c.enabled === false || !(c.noStand || c.block) || (c.top ?? 99) < y + 0.4 || (c.bottom ?? -99) > y + 1.6) return false; const R = 0.3, dx = x - c.x, dz = z - c.z; if (c.type === 'cyl') return Math.hypot(dx, dz) < c.r + R; const k = Math.cos(c.rot || 0), s = Math.sin(c.rot || 0); return Math.abs(k * dx - s * dz) < c.hw + R && Math.abs(s * dx + k * dz) < c.hd + R; }),
}; });
const left = () => page.evaluate(() => (game.room.leftOut || game.regions.built?.get?.(game.room.id)?.leftOut || []).filter((q) => /STRAIGHT-2412/.test(q.why)).length);

await at('isle_mosquibee');
const mos = await page.evaluate(() => ({
  rails: [1827.2, 1829.3].map((z) => { let n = 0; for (let x = 2552.8; x < 2569.6; x += 0.4) { let ok = false; for (let d = -0.25; d <= 0.25; d += 0.05) ok ||= S24.rail(x, z + d); n += ok; } return n / 42; }),
  over: S24.walk([2569.6, 1828.2, 14], [2550.6, 1828.3]), steps: S24.walk([2551.49, 1828.2, 14], [2551.49, 1822.2]),
  lamp: S24.hold(2596.3, 1827.4, 2.6, 5) }));
want('Mosquibee: a handrail down both sides of the plank bridge', mos.rails.every((r) => r > 0.7), mos.rails);
check('Mosquibee: he crosses the bridge from end to end', mos.over.left < 0.3 && mos.over.lo > 9.5, mos.over);
check('Mosquibee: and goes down the steps from it to the yard', mos.steps.left < 0.3, mos.steps);
want('Mosquibee: no lamp in the middle of the honey cells\' stair', mos.lamp === 0, mos.lamp);

await at('isle_platform');
const pl = await page.evaluate(() => { const O = [[3851.3, 1761.9, 7.5], [3916.3, 1822.3, 9.0], [3846.2, 1772.7, 7.0]].map(([x, z, y]) => S24.hold(x, z, y, y + 0.8)); return { lumps: O, posts: [[-1, -1], [1, -1], [-1, 1], [1, 1]].filter(([a, b]) => S24.hold(3840.3 + a * 1.05, 1839.06 + b * 1.05, 5, 6)).length }; });
want('Platform: no lump hangs in the air at the three places', pl.lumps.every((n) => n === 0), pl.lumps);
want('Platform: the pavilion\'s four pillars are there and solid', pl.posts === 4, pl.posts);

await at('p68');
const p = await page.evaluate(() => { const C = game.regions.centreOf('p68'), g = (x, z) => game.physics.groundAt(C.x + x, C.z + z, 60); const rails = game.physics.colliders.filter((c) => c.type === 'box' && c.hw === 0.1 && c.noStand && c.x > C.x + 20 && c.x < C.x + 100 && c.z < C.z - 44 && c.z > C.z - 110);
  // each side of the railing, its own line: the ground under it (not the sea)
  const low = []; for (const r of rails) for (let u = -r.hd; u <= r.hd; u += 0.5) { const x = r.x + Math.sin(r.rot || 0) * u - C.x, z = r.z + Math.cos(r.rot || 0) * u - C.z, y = g(x, z); if (y < 3) low.push([+x.toFixed(1), +z.toFixed(1), +(y ?? -9).toFixed(1)]); }
  // the brink: how the 5 m line of the cliff wanders from its own smooth course (root mean square against its mean over 6 m: 0.55 m with the teeth)
  const line = []; for (let x = 45; x <= 88; x += 0.5) { let z = -60; while (z > -112 && g(x, z) > 5) z -= 0.1; line.push(z); } let saw = 0, n = 0; for (let i = 6; i < line.length - 6; i++) { const m = line.slice(i - 6, i + 7).reduce((a, b) => a + b) / 13; saw += (line[i] - m) ** 2; n++; } saw = Math.sqrt(saw / n);
  return { n: rails.length, low: low.length, ex: low.slice(0, 3), saw: +saw.toFixed(2), hq: Math.min(g(47.2, -83.2), g(72.8, -83.2)), round: S24.walk([C.x + 66, C.z - 86, 60], [C.x + 74.6, C.z - 84.6, 60]).left + S24.walk([C.x + 74.6, C.z - 84.6, 60], [C.x + 79, C.z - 78, 60]).left }; });
want('Principal Island: the hill\'s railing stands on the hill all the way round', p.n >= 4 && p.low === 0, p);
want('Principal Island: the cliff\'s edge has no teeth', p.saw < 0.35, p.saw);
check('Principal Island: the headquarters\' far corners stand on the hill\'s full height', p.hq > 9.9, p.hq);
check('Principal Island: he walks round behind the headquarters\' corner tower, inside the railing', p.round < 0.6, p.round);
await browser.close(); done();
