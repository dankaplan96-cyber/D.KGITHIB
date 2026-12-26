// ISLES-1912 Otringal (docs/lba-maturity/ISLES-1912.md): Otringal as the original's town: paved level as it lies, its low
// walls on the original's lines, the doors on the original's spots and the ones we lacked set SHUT. Chapter 4
// (base-07-dig), on Otringal, as it is and with ?isles1912=old (the island before this branch):
//   - the switch both ways (the paving, the low walls and the added shut doors only without ?isles1912=old; the WA-11
//     paving pieces' kerb stones only with it; ?isles1912otringal=old the same as ?isles1912=old for this island);
//   - the paving LEVEL (the owner, 20.12): every paving triangle level or a straight ramp no steeper than 0.3, and on the
//     ground he stands on (every vertex at most 3 cm over the floor there, none under it);
//   - the ground against the original's at sample points on its paved flats: within 0.5 m, or at one of our houses'
//     fits (levelled to its floor round its walls and before its door), listed;
//   - the doors: every story door and every shut door of before still there (same ids); the moved ones within 2 m of
//     the original's spot; the original's doors we lacked, SHUT within 2 m of their spots, or listed (no wall of ours);
//   - the low walls (the original's body 19): a 0.48 m collider on each but the few across a step of our ground (listed);
//     none within 0.6 m of a door, a resident's spot, a giver or a person;
//   - what moved (story doors, shut doors, givers, items, sights, residents' spots), listed old -> new; each moved giver,
//     item and spot reachable from the arrival (the harness's planner, his own collision rules);
//   - INPUT: from the shuttle pad along the avenues to the original's door areas and to every moved door, and back to
//     the pad, by the harness's arrow keys (tests/lib/player.js P.go): every leg arrives; his feet on the floor at each stop.
// Also one frame's draw calls from the arrival, both ways. SERVE=1 answers this checkout. Short: two loads.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const HERE = path.dirname(fileURLToPath(import.meta.url));
const save = JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures', 'campaign', 'base-07-dig.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
// the original's ground on its paved flats, measured (island-local x, z, its height m; 193 points, each 2 cells from a
// step of 0.3 m in the original's ground, where a terrace's edge or a ramp is not)
const ORIG = [
  15.84,-73.2,19.73, 17.55,-70.63,19.73, 22.69,-62.92,18.73, 20.12,-56.93,18.73, 8.13,-55.22,18.39, -0.43,-48.37,18.39, -1.28,-39.81,18.89,
  -7.28,-38.95,18.89, 12.41,-38.95,18.89, 6.42,-38.1,18.89, 0.43,-37.24,18.89, -5.56,-36.38,18.89, 8.13,-35.53,18.89, 2.14,-34.67,18.89,
  -3.85,-33.82,18.89, 9.85,-32.96,18.89, 3.85,-32.1,18.89, -2.14,-31.25,18.89, -8.13,-30.39,18.89, 11.56,-30.39,18.89, 5.56,-29.54,18.89,
  -0.43,-28.68,18.89, -56.93,-14.98,2.34, -29.54,-13.27,12.71, -55.22,-12.41,2.34, -35.53,-12.41,6.52, -47.51,-10.7,3.85, -45.8,-8.13,3.85,
  -44.09,-5.56,4.01, -36.38,-3.85,6.52, -48.37,-2.14,4.01, -34.67,-1.28,6.52, -46.66,0.43,4.01, -44.94,3,4.01, -37.24,4.71,6.52, -35.53,7.28,6.52,
  -47.51,8.99,3.85, -45.8,11.56,4.01, -71.48,12.41,2.34, -57.79,13.27,2.34, -63.78,14.13,2.34, -69.77,14.98,2.34, -75.76,15.84,2.34, -56.07,15.84,2.34,
  -62.07,16.69,2.34, 4.71,-20.97,12.71, -1.28,-20.12,12.71, -7.28,-19.26,12.71, 12.41,-19.26,12.71, 6.42,-18.41,12.71, -19.26,-17.55,12.71,
  0.43,-17.55,12.71, -25.25,-16.69,12.71, -5.56,-16.69,12.71, -11.56,-15.84,12.71, 8.13,-15.84,12.71, -17.55,-14.98,12.71, 2.14,-14.98,12.71,
  -23.54,-14.13,12.71, -3.85,-14.13,12.71, 9.85,-13.27,12.71, -15.84,-12.41,12.71, 3.85,-12.41,12.71, -21.83,-11.56,12.71, -2.14,-11.56,12.71,
  11.56,-10.7,12.71, -14.13,-9.85,12.71, 5.56,-9.85,12.71, -20.12,-8.99,12.71, -0.43,-8.99,12.71, -26.11,-8.13,12.71, 13.27,-8.13,12.71,
  -12.41,-7.28,12.71, 7.28,-7.28,12.71, -18.41,-6.42,12.71, 1.28,-6.42,12.71, -24.4,-5.56,12.71, 8.99,-4.71,12.71, -16.69,-3.85,12.71, 3,-3.85,12.71,
  -22.69,-3,12.71, -3,-3,12.71, -8.99,-2.14,12.71, 10.7,-2.14,12.71, -14.98,-1.28,12.71, 4.71,-1.28,12.71, -1.28,-0.43,12.71, -7.28,0.43,12.71,
  12.41,0.43,12.71, -13.27,1.28,12.71, 6.42,1.28,12.71, 0.43,2.14,12.71, -5.56,3,12.71, -11.56,3.85,12.71, 8.13,3.85,12.71, 2.14,4.71,12.71,
  -23.54,5.56,13.04, -3.85,5.56,12.71, -9.85,6.42,12.71, 9.85,6.42,12.71, 3.85,7.28,12.71, -21.83,8.13,13.04, -2.14,8.13,12.71, -8.13,8.99,12.71,
  11.56,8.99,12.71, 5.56,9.85,12.71, -20.12,10.7,13.04, -0.43,10.7,12.71, -6.42,11.56,12.71, 13.27,11.56,12.71, -12.41,12.41,12.71, 7.28,12.41,12.71,
  1.28,13.27,12.71, -4.71,14.13,12.71, -10.7,14.98,12.71, 8.99,14.98,12.71, 3,15.84,12.71, -3,16.69,12.71, -8.99,17.55,12.71, 10.7,17.55,12.71,
  4.71,18.41,12.71, -1.28,19.26,12.71, -7.28,20.12,12.71, 12.41,20.12,12.71, 6.42,20.97,12.71, 0.43,21.83,12.71, -5.56,22.69,12.71, 8.13,23.54,12.71,
  2.14,24.4,12.71, -3.85,25.25,12.71, 9.85,26.11,12.71, 8.99,34.67,6.52, 3,35.53,6.52, -3,36.38,6.52, -8.99,37.24,6.52, 10.7,37.24,6.52,
  4.71,38.1,6.52, -1.28,38.95,6.65, -7.28,39.81,6.52, 12.41,39.81,6.52, 6.42,40.66,6.52, 0.43,41.52,6.52, -5.56,42.38,6.52, 8.13,43.23,6.52,
  2.14,44.09,6.52, -3.85,44.94,6.52, 9.85,45.8,6.52, 3.85,46.66,6.52, -2.14,47.51,6.52, -8.13,48.37,6.52, 11.56,48.37,6.52, 5.56,49.23,6.52,
  -0.43,50.08,6.52, -6.42,50.94,6.52, 13.27,50.94,6.52, 7.28,51.79,6.52, 1.28,52.65,6.52, -4.71,53.51,6.52, 8.99,54.36,6.52, 3,55.22,6.52,
  -3,56.07,6.52, -8.99,56.93,6.52, 10.7,56.93,6.52, 4.71,57.79,6.52, -1.28,58.64,6.52, -7.28,59.5,6.52, 12.41,59.5,6.52, 6.42,60.35,6.52,
  0.43,61.21,6.52, -5.56,62.07,6.52, 8.13,62.92,6.52, 2.14,63.78,6.52, -3.85,64.63,6.52, 9.85,65.49,6.52, 3.85,66.35,6.52, -2.14,67.2,6.52,
  -8.13,68.06,6.52, 11.56,68.06,6.52, 56.07,36.38,5.68, 38.95,50.08,5.68, 58.64,50.08,5.68, 52.65,50.94,5.68, 46.66,51.79,5.77, 66.35,51.79,5.68,
  40.66,52.65,5.77, 48.37,54.36,5.85, 42.38,55.22,5.85, 50.08,56.93,5.85, 44.09,57.79,5.85, 51.79,59.5,5.68, 39.81,61.21,5.68, 41.52,63.78,5.68,
  61.21,63.78,5.68
].reduce((a, v, i, l) => (i % 3 ? a : [...a, l.slice(i, i + 3)]), []);

// ---------------------------------------------------------------- the switch, read as the page reads it
{
  const sw = {};
  for (const [k, q] of Object.entries({ now: '', old: '?isles1912=old', otr: '?isles1912otringal=old' })) {
    globalThis.location = { search: q };
    const C = await import(pathToFileURL(path.join(HERE, '..', 'src', 'game', 'isles1912', 'common.js')).href + '?' + k);
    sw[k] = C.isle1912('otringal');
  }
  delete globalThis.location;
  check('the switch: Otringal\'s new state by default, the old with ?isles1912=old and with ?isles1912otringal=old', sw.now === true && sw.old === false && sw.otr === false, sw);
}

async function load(q) {
  const { browser, page } = await launch();
  await open(page, '?nocine' + q); await page.evaluate((v) => localStorage.setItem('lba3_save_v1', v), save); await open(page, '?nocine' + q); await menu(page, 'continue');
  await page.evaluate(() => { P.settle(); const G = game; G.regions.ensure('isle_otringal', 'test'); const R = G.rooms.isle_otringal; G.enterRoom('isle_otringal', R.spawn, true); P.settle(); G.step(0.3); });
  return { browser, page };
}
// everything with a place on the island (island-local), the paving, the walls, one frame's draw calls
const state = (page) => page.evaluate(async () => {
  const G = game, R = G.rooms.isle_otringal, o = R.group.position, T = G.physics.terrain, L = await (await fetch('/assets/lba2/islands/otringal.json')).json();
  const r2 = (v) => +v.toFixed(2), loc = (x, z) => [r2(x - o.x), r2(z - o.z)], near = (x, z) => Math.abs(x - o.x) < 120 && Math.abs(z - o.z) < 120;
  let pave = null, kerbs = 0; R.group.traverse((m) => { if (m.name === 'otringal paving') pave = m; if (m.name === 'isle kerbs') kerbs = m.count; });
  const cols = G.physics.colliders;
  const w19 = L.decor.filter((d) => d[8] === 19).map((d) => ({ x: o.x + d[0], z: o.z + d[1] }));
  const walls = w19.filter((w) => cols.some((c) => c.type === 'box' && Math.abs(c.x - w.x) < 0.1 && Math.abs(c.z - w.z) < 0.1 && c.top - T.heightAt(w.x, w.z) > 0.4 && c.top - T.heightAt(w.x, w.z) < 0.85)).length;
  const spots = {};
  for (const d of G.story.doors()) if (near(d.x, d.z)) spots['door ' + (d.room || d.house)] = loc(d.x, d.z);
  for (const d of R.shutDoors || []) spots['shut ' + d.id] = loc(d.sill?.x ?? d.x, d.sill?.z ?? d.z);
  (R.givers || []).forEach((q) => { spots['giver ' + q.id] = loc(q.x, q.z); });
  (R.items || []).forEach((q, i) => { spots['item ' + q.kind + ' ' + i] = loc(q.x, q.z); });
  (R.pois || []).forEach((q) => { spots['sight ' + q.word] = loc(q.x, q.z); });
  (R.peopleSpots || []).forEach((q, i) => { if (q && q.x != null) spots['spot ' + (q.id || i)] = loc(q.x, q.z); });
  spots['pad'] = loc(R.pad.x, R.pad.z); spots['arrival'] = loc(R.spawn.x, R.spawn.z); if (R.board) spots['board'] = loc(R.board.x, R.board.z);
  const left = (R.leftOut || []).filter((q) => /door1912|lowWall/.test(q.shape)).map((q) => [q.shape, ...loc(q.x, q.z), q.scene ?? '', q.why]);
  const rr = G.renderer.renderer; rr.info.autoReset = false; rr.info.reset(); G.renderer.render(); const calls = rr.info.render.calls; rr.info.autoReset = true;
  return { pave: pave ? { verts: pave.geometry.attributes.position.count, tris: pave.geometry.index.count / 3, ...(R.paving1912 ? { cells: R.paving1912.cells, ramps: R.paving1912.ramps, m2: R.paving1912.m2 } : {}) } : null, kerbs, walls, nWalls: w19.length, spots, left, calls };
});

// ---------------------------------------------------------------- before (?isles1912=old)
let old;
{ const { browser, page } = await load('&isles1912=old'); old = await state(page); await browser.close(); }
check('?isles1912=old: Otringal as before: no paving mesh, no low walls, no added shut doors; the WA-11 pieces\' kerb stones', !old.pave && old.walls === 0 && old.kerbs > 0 && !Object.keys(old.spots).some((k) => k.includes('x1912')), { pave: old.pave, walls: old.walls, kerbs: old.kerbs });

// ---------------------------------------------------------------- as it is
const { browser, page } = await load('');
const s = await state(page);
check(`the town's paving: one mesh (${s.pave?.cells} cells, ${s.pave?.m2} m², ${s.pave?.ramps} of them on straight ramps); the WA-11 pieces' kerb stones not laid`, !!s.pave && s.kerbs === 0, s.pave);
check('the shuttle lands where it did (the pad and his arrival within 5 cm of before)', Math.hypot(s.spots.pad[0] - old.spots.pad[0], s.spots.pad[1] - old.spots.pad[1]) < 0.05 && Math.hypot(s.spots.arrival[0] - old.spots.arrival[0], s.spots.arrival[1] - old.spots.arrival[1]) < 0.05, { now: [s.spots.pad, s.spots.arrival], old: [old.spots.pad, old.spots.arrival] });
console.log('draw calls, one frame from the arrival: now ' + s.calls + ', ?isles1912=old ' + old.calls);

const geo = await page.evaluate(async (ORIG) => {
  const G = game, R = G.rooms.isle_otringal, o = R.group.position, T = G.physics.terrain;
  const { FIT } = await import('/src/game/worldfit.js');
  const fits = FIT.filter((b) => b.region === 'isle_otringal');
  const fitNear = (x, z) => { let best = null; for (const b of fits) { const d = Math.max(0, Math.hypot(b.x - x, b.z - z) - Math.max(b.w, b.d) / 2); if (!best || d < best.d) best = { d: +d.toFixed(1), name: b.name, floor: +(b.oy ?? NaN).toFixed(2) }; } return best; };
  const err = ORIG.map(([x, z, h]) => { const d = +(T.heightAt(o.x + x, o.z + z) - h).toFixed(3); return { x, z, h, d, ...(Math.abs(d) > 0.5 ? { fit: fitNear(o.x + x, o.z + z) } : {}) }; });
  let pave = null; R.group.traverse((m) => { if (m.name === 'otringal paving') pave = m; });
  pave.updateMatrixWorld(true);
  const p = pave.geometry.attributes.position, ix = pave.geometry.index.array, e = pave.matrixWorld.elements, over = [], under = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + e[12], y = p.getY(i) + e[13], z = p.getZ(i) + e[14], g = G.physics.groundAt(x, z, y + 0.1);
    if (y - g > 0.03) over.push([+(x - o.x).toFixed(1), +(z - o.z).toFixed(1), +(y - g).toFixed(3)]);
    if (g - y > 0.001 && g - y < 0.03) under.push([+(x - o.x).toFixed(1), +(z - o.z).toFixed(1), +(y - g).toFixed(3)]);
  }
  // LEVEL: each triangle's slope (rise over run), level under 0.5 %
  let level = 0, ramp = 0, steep = [];
  for (let t = 0; t < ix.length; t += 3) {
    const a = ix[t], b = ix[t + 1], c = ix[t + 2], ux = p.getX(b) - p.getX(a), uy = p.getY(b) - p.getY(a), uz = p.getZ(b) - p.getZ(a), vx = p.getX(c) - p.getX(a), vy = p.getY(c) - p.getY(a), vz = p.getZ(c) - p.getZ(a);
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, sl = Math.hypot(nx, nz) / Math.abs(ny || 1e-9);
    if (sl < 0.005) level++; else if (sl <= 0.31) ramp++; else if (steep.length < 10) steep.push([+(p.getX(a) - o.x + e[12] - e[12]).toFixed(1), +(p.getZ(a)).toFixed(1), +sl.toFixed(2)]);
  }
  return { err, n: p.count, over: over.slice(0, 12), nOver: over.length, nUnder: under.length, under: under.slice(0, 6), level, ramp, steep };
}, ORIG);
check(`LEVEL: every paving triangle level or a straight ramp no steeper than 0.3 (${geo.level} level, ${geo.ramp} on ramps)`, geo.steep.length === 0, geo.steep);
check(`the paving on the ground he stands on: none of ${geo.n} vertices over 3 cm above the floor or under it`, geo.nOver === 0 && geo.nUnder === 0, { over: geo.over, under: geo.under });
const bad = geo.err.filter((q) => Math.abs(q.d) > 0.5), mae = geo.err.reduce((a, q) => a + Math.abs(q.d), 0) / geo.err.length;
const unfit = bad.filter((q) => !q.fit || q.fit.d > 2.6 + 0.9);
check(`the ground against the original's on its paved flats: ${geo.err.length - bad.length} of ${geo.err.length} points within 0.5 m (mean error ${mae.toFixed(2)} m); the ${bad.length} others each at one of our houses' fits (within 3.5 m of its walls)`, unfit.length === 0 && bad.length <= 12, { unfit, bad: bad.map((q) => [q.x, q.z, q.d, q.fit?.name]) });

// ---------------------------------------------------------------- the doors
const ZI = await page.evaluate(async () => { const M = await import('/src/game/isles1912/otringal.js'); return { D: M.DOORS1912, X: M.EXTRA1912 }; });
const gone = Object.keys(old.spots).filter((k) => /^(door|shut) /.test(k) && !(k in s.spots));
check(`every story door and shut door of before still there, same ids (${Object.keys(old.spots).filter((k) => /^door /.test(k)).length} story doors, ${Object.keys(old.spots).filter((k) => /^shut /.test(k)).length} shut doors)`, gone.length === 0, gone);
const houseId = (hx, hz) => `otringal-${hx.toFixed(0)}-${hz.toFixed(0)}`;
const onSpot = ZI.D.map(([hx, hz, , , x, z]) => { const p = s.spots['shut ' + houseId(hx, hz)]; return { id: houseId(hx, hz), orig: [x, z], now: p, was: old.spots['shut ' + houseId(hx, hz)], d: p ? +Math.hypot(p[0] - x, p[1] - z).toFixed(2) : null }; });
check('the moved doors within 2 m of the original\'s door (its sill)', onSpot.every((q) => q.d != null && q.d <= 2.0), onSpot);
const added = ZI.X.map(([x, z, , scene]) => { const k = Object.keys(s.spots).find((q) => q === `shut otringal-x1912-${scene}-${Math.round(x)}-${Math.round(z)}`); const p = k && s.spots[k]; return { scene, orig: [x, z], at: p || null, d: p ? +Math.hypot(p[0] - x, p[1] - z).toFixed(2) : null, left: s.left.find((q) => q[0] === 'door1912' && Math.abs(q[1] - x) < 0.1 && Math.abs(q[2] - z) < 0.1) || null }; });
check(`the original's doors we lacked: SHUT within 2 m of the original's spot (${added.filter((q) => q.at).length}), or listed with no wall of ours there (${added.filter((q) => q.left).length}, at most 2)`, added.every((q) => (q.at && q.d <= 2.0) || q.left) && added.filter((q) => q.left).length <= 2, added);

// ---------------------------------------------------------------- the low walls
check(`the low walls: a collider 0.48 m over the ground on each of the original's ${s.nWalls} lengths (body 19) but the ones across a step of our ground (left out, listed; at most 8)`, s.nWalls === 96 && s.walls + s.left.filter((q) => q[0] === 'lowWall').length === s.nWalls && s.left.filter((q) => q[0] === 'lowWall').length <= 8, { walls: s.walls, left: s.left.filter((q) => q[0] === 'lowWall') });
const clear = await page.evaluate(async () => {
  const G = game, R = G.rooms.isle_otringal, o = R.group.position, L = await (await fetch('/assets/lba2/islands/otringal.json')).json();
  const W = L.decor.filter((d) => d[8] === 19).map((d) => { const al = d[6] % 2048 === 0, hx = (al ? d[3] : d[5]) / 2, hz = (al ? d[5] : d[3]) / 2; return { x: o.x + d[0], z: o.z + d[1], hx, hz }; });
  const dist = (x, z) => Math.min(...W.map((w) => Math.hypot(Math.max(0, Math.abs(x - w.x) - w.hx), Math.max(0, Math.abs(z - w.z) - w.hz))));
  const near = (x, z) => Math.abs(x - o.x) < 120 && Math.abs(z - o.z) < 120;
  const pts = [];
  for (const d of G.story.doors()) if (near(d.x, d.z)) pts.push(['door ' + (d.room || d.house), d.x, d.z]);
  for (const d of R.shutDoors || []) pts.push(['shut ' + d.id, d.x, d.z]);
  for (const q of R.peopleSpots || []) if (q && q.x != null) pts.push(['spot', q.x, q.z]);
  for (const q of R.givers || []) if (q && q.x != null) pts.push(['giver ' + (q.id || ''), q.x, q.z]);
  for (const n of G.npcs) if (n.present && near(n.pos.x, n.pos.z)) pts.push(['npc ' + n.def.id, n.pos.x, n.pos.z]);
  return pts.map(([k, x, z]) => [k, +(x - o.x).toFixed(1), +(z - o.z).toFixed(1), +dist(x, z).toFixed(2)]).filter((q) => q[3] < 0.6);
});
check('the low walls clear of every door, shut door, resident\'s spot, giver and person on Otringal (0.6 m)', clear.length === 0, clear);

// ---------------------------------------------------------------- what moved, and the moved ones reachable
const moved = Object.keys(s.spots).filter((k) => k in old.spots && Math.hypot(s.spots[k][0] - old.spots[k][0], s.spots[k][1] - old.spots[k][1]) > 0.3).map((k) => ({ k, old: old.spots[k], now: s.spots[k], d: +Math.hypot(s.spots[k][0] - old.spots[k][0], s.spots[k][1] - old.spots[k][1]).toFixed(1) }));
const newOnes = Object.keys(s.spots).filter((k) => !(k in old.spots));
console.log('MOVED (island-local m, old -> new):'); for (const m of moved) console.log(`  ${m.k}: (${m.old}) -> (${m.now})  ${m.d} m`);
console.log('NEW: ' + newOnes.join(', '));
const reach = await page.evaluate((pts) => { const G = game, o = G.rooms.isle_otringal.group.position, R = G.rooms.isle_otringal; G.hero.pos.set(R.spawn.x, G.physics.groundAt(R.spawn.x, R.spawn.z, 60), R.spawn.z); G.step(0.1);
  return pts.map(({ k, now }) => { const r = P.plan(o.x + now[0], o.z + now[1], { tol: 1.6 }); return { k, ok: !!(r && (r.path || r.length || r.ok)), r: r && (r.path ? r.path.length : r.length ?? r.ok ?? r.r) }; }); }, moved.filter((m) => /^(giver|item|spot) /.test(m.k)));
check('every moved giver, item and resident\'s spot reachable from the arrival (the planner, within 1.6 m)', reach.every((q) => q.ok), reach.filter((q) => !q.ok));

// ---------------------------------------------------------------- INPUT: the avenues, the original's door areas, every moved door, and back
const legs = [['the plaza\'s avenue', -5, 0.5], ['the hotel\'s corner', -15.5, -4.5], ['the Grand Hall', 5.6, -16.5], ['the north street', 4, 22],
  ['the lower town', 7, 31.5], ['the causeway', 17.6, 44.7], ['back on the plaza', -5, 12], ['the flight\'s foot', -6.9, -19.5], ['the south terrace', 1.5, -33],
  ['the high square', 0, -47]];
// (not the west quay (-21, 51): the harness stalls at (-15, 44) under the rock blocks of the bank west of the lower town,
//  the same with ?isles1912=old; ISLES-1912.md, known)
for (const q of onSpot) if (q.now && q.was && Math.hypot(q.now[0] - q.was[0], q.now[1] - q.was[1]) > 0.3) {
  const sd = await page.evaluate((id) => { const d = game.rooms.isle_otringal.shutDoors.find((e) => e.id === id), o = game.rooms.isle_otringal.group.position; return d ? [d.x - o.x + Math.sin(d.ry) * 0.7, d.z - o.z + Math.cos(d.ry) * 0.7] : null; }, q.id);
  if (sd) legs.push(['before the moved door ' + q.id, +sd[0].toFixed(2), +sd[1].toFixed(2)]);
}
const walk = await page.evaluate((LEGS) => {
  const G = game, R = G.rooms.isle_otringal, o = R.group.position, h = G.hero, out = [];
  G.hero.pos.set(R.spawn.x, G.physics.groundAt(R.spawn.x, R.spawn.z, 60), R.spawn.z); G.step(0.2);
  for (const [k, x, z] of [...LEGS, ['the arrival', R.spawn.x - o.x, R.spawn.z - o.z]]) {
    let g = P.go(o.x + x, o.z + z, { tol: 1.2, maxT: 180 }), stall = null;
    // (a stall on the way: failed and listed, and the leg walked again from the arrival so the legs after it still count)
    // (a resident who speaks to him as he passes — the yard's gate —: the talk let run out (the harness), the leg walked on)
    for (let n = 0; n < 2 && g.r === 'state:dialog'; n++) { P.settle(); g = P.go(o.x + x, o.z + z, { tol: 1.2, maxT: 180 }); }
    if (g.r === 'stuck' && G.room?.id === 'isle_otringal') { stall = [+(h.pos.x - o.x).toFixed(1), +(h.pos.z - o.z).toFixed(1)]; h.pos.set(R.spawn.x, G.physics.groundAt(R.spawn.x, R.spawn.z, 60), R.spawn.z); G.step(0.2); g = P.go(o.x + x, o.z + z, { tol: 1.2, maxT: 180 }); }
    if (G.room?.id !== 'isle_otringal') { out.push({ k, r: 'went in: ' + G.room?.id }); break; }
    const fl = G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.3);
    out.push({ k, r: g.r, stall, at: [+(h.pos.x - o.x).toFixed(1), +h.pos.y.toFixed(2), +(h.pos.z - o.z).toFixed(1)], feet: +(h.pos.y - fl).toFixed(3) });
  }
  return out;
}, legs);
for (const w of walk) console.log('  leg', w.k, w.r, JSON.stringify(w.at), 'feet', w.feet, w.stall ? 'stalled at ' + w.stall + ', walked again from the arrival' : '');
check(`INPUT: from the shuttle pad along the avenues to the original's door areas and before every moved door (${walk.length} legs), and back: every leg arrives, no stall (${walk.filter((w) => w.stall).length} stalls)`, walk.every((w) => w.r === 'arrived' && !w.stall), walk.filter((w) => w.r !== 'arrived' || w.stall));
check('INPUT: his feet on the floor at every stop (within 3 cm)', walk.every((w) => w.feet == null || Math.abs(w.feet) <= 0.03), walk.filter((w) => Math.abs(w.feet) > 0.03));
console.log('LEFT OUT: ' + JSON.stringify(s.left));
await browser.close();
done();
