// SOLID-2612 (row 560): the bodies given to things that had none (src/game/solid2612data.js) shut nobody in and nothing out.
//   1 every body stands on its area's ground, none lower than his shin
//   2 every place he could walk to without them, he can still walk to (a flood over a 0.4 m grid from every room's ways in
//     and every person, with and without them; what is lost must be the bodies' own room)
//   3 no person of the game stands inside one
// Run: SERVE=1 node tests/solidreach2612.mjs   Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker();
const { browser, page } = await launch({ width: 480, height: 270 });
page.setDefaultTimeout(900000);
await open(page, '?nocine' + (process.env.Q || '')); await menu(page, 'new');
const r = await page.evaluate(async () => {
  const G = game, PH = G.physics; P.settle(); G.regions.ensureAll('test'); G.step(0.1);
  const S = PH.colliders.filter((c) => c.solid2612), STEP = 0.55, C = 0.4, key = (i, k) => i * 1e6 + k;
  // (measured from the thing's own foot, not from whatever ground lies under it: a first version had them all under the rooms' floors)
  const sunk = S.map((c) => ({ id: c.solid2612, x: +c.x.toFixed(1), z: +c.z.toFixed(1), h: +(c.top - c.foot).toFixed(2), g: +(PH.groundAt(c.x, c.z, c.foot + 0.6) - c.foot).toFixed(2) })).filter((q) => !(q.h > 0.4 && q.h < 3 && Math.abs(q.g) < 1.3));
  const free = (x, z, g) => { for (const c of PH.near(x, z)) { if (c.enabled === false || c.bottom > g + 1.6 || c.top < g + (c.block ? 0.2 : STEP + 0.05)) continue; if (PH._inside(c, x, z, 0.36)) return false; } return true; };
  const near = new Set(S.map((c) => c.solid2612)), zone = (x, z) => S.some((c) => Math.abs(c.x - x) < 45 && Math.abs(c.z - z) < 45);
  const flood = () => {
    const seen = new Map(), Q = [];
    const push = (i, k, y) => { const K = key(i, k); if (seen.has(K)) return; const x = i * C, z = k * C, g = PH.groundAt(x, z, y + STEP); if (!Number.isFinite(g) || g < y - 1.2 || g < -0.9 || !free(x, z, g)) return; seen.set(K, g); Q.push(i, k, g); };
    const start = (p) => { if (!p || !Number.isFinite(p.x) || !zone(p.x, p.z)) return; const y = Number.isFinite(p.y) ? p.y : PH.groundAt(p.x, p.z); for (const [a, b] of [[0, 0], [0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]]) push(Math.round((p.x + a) / C), Math.round((p.z + b) / C), y + 0.3); };
    for (const R of Object.values(G.rooms)) { start(R.spawn); for (const e of Object.values(R.entries || {})) start(e); }
    for (let q = 0; q < Q.length && q < 3e6; q += 3) { const i = Q[q], k = Q[q + 1], g = Q[q + 2]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) push(i + a, k + b, g); }
    return seen;
  };
  const on = flood(); for (const c of S) c.enabled = false; const off = flood(); for (const c of S) c.enabled = true;
  const lost = []; for (const [K, g] of off) if (!on.has(K)) { const i = Math.round(K / 1e6), k = K - i * 1e6, x = i * C, z = k * C; if (free(x, z, g)) lost.push([+x.toFixed(1), +z.toFixed(1)]); }
  const groups = []; for (const p of lost) { const q = groups.find((w) => w.some((o) => Math.abs(o[0] - p[0]) < 0.9 && Math.abs(o[1] - p[1]) < 0.9)); if (q) q.push(p); else groups.push([p]); }
  const area = (x, z) => S.reduce((b, c) => { const d = Math.hypot(c.x - x, c.z - z); return d < b.d ? { d, id: c.solid2612 } : b; }, { d: 1e9 }).id;
  const inside = G.npcs.filter((n) => n.pos).map((n) => ({ n: n.id || n.name || n.kind || '?', x: n.pos.x, z: n.pos.z, y: n.pos.y, sit: !!(n.sitting || n.seat || n.pose === 'sit') })).filter((n) => S.some((c) => c.bottom < n.y + 1.5 && c.top > n.y + 0.2 && PH._inside(c, n.x, n.z, 0.1))).map((n) => ({ ...n, x: +n.x.toFixed(2), z: +n.z.toFixed(2), area: area(n.x, n.z) }));
  return { n: S.length, areas: near.size, sunk, on: on.size, off: off.size, groups: groups.map((g) => ({ area: area(...g[0]), cells: g.length, at: g[0] })).sort((a, b) => b.cells - a.cells), inside };
});
console.log('INFO', JSON.stringify({ ...r, groups: r.groups.slice(0, 40) }));
check(`the bodies are in (${r.n} in ${r.areas} areas), each from the ground to over his shin`, r.n > 270 && !r.sunk.length, r.sunk.slice(0, 12));
check(`no place he could walk to is shut off by them (${r.off} cells before, ${r.on} after; pockets of 6 cells, 1 square metre, or more)`, !r.groups.some((g) => g.cells >= 6), r.groups.slice(0, 12));
check('nobody in the game stands inside one', !r.inside.length, r.inside.slice(0, 12));
await browser.close(); done();
