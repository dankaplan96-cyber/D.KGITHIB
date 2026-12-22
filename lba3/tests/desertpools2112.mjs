// DESERTPOOLS-2112 (src/game/desertpools2112.js; docs/lba-maturity/DESERTPOOLS-2112.md): the original's sand paths at
// height 0, sea water in ours until now, are dry ground. Short, chapter 4 (base-07-dig):
//   1  the five spots of the comparison dry (over the sea's sheet, −0.2) and stood on; no water left shut in there
//   2  by the keys along the path round the Hacienda and down the east coast, dry the whole way
//   3  the ground against ?desertpools2112=old on a 1 m grid: no dry point under water, water dried only at the pools; the
//      harbour, the breakwater, the oasis, the islet and the south the same to the centimetre; every changed place listed
//   4  a save made standing in each pool loads free and dry; the palms by the pools with their feet in the new ground
//   5  the old switch: the water back
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const SPOTS = [[60, -103], [76, -85], [39, -135], [60, -123], [69, -100]];
async function session(q, full) {
  const { browser, page } = await launch(), ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), SAVE); await open(page, '?nocine' + q); await menu(page, 'continue');
  const r = await ev(async ([SPOTS, full]) => {
    P.settle(); await game.regions?.ensure?.('desert', 'test');
    const G = game, D = G.rooms.desert, o = D.group.position, H = (x, z) => G.physics.terrain.heightAt(o.x + x, o.z + z), out = {};
    const here = () => [+(G.hero.pos.x - o.x).toFixed(1), +G.hero.pos.y.toFixed(2), +(G.hero.pos.z - o.z).toFixed(1)];
    const put = (x, z, a = 0) => { if (G.room !== D) G.enterRoom('desert', { x: o.x + x, z: o.z + z, a }, true); const h = G.hero; h.pos.set(o.x + x, G.physics.groundAt(o.x + x, o.z + z, 40), o.z + z); h.angle = a; h.vy = 0; h.onGround = true; P.settle(); };
    out.spots = SPOTS.map(([x, z]) => { put(x, z); G.step(0.5); return { x, z, h: +H(x, z).toFixed(2), at: here() }; });
    out.grid = []; for (let z = -150; z <= 150; z++) for (let x = -150; x <= 150; x++) out.grid.push(Math.round(H(x, z) * 100));
    if (full) {
      let low = 9; const step = G.step.bind(G); G.step = (d) => { const v = step(d); low = Math.min(low, H(G.hero.pos.x - o.x, G.hero.pos.z - o.z)); return v; };
      const walk = (pts) => { low = 9; for (const [x, z] of pts) { const w = P.go(o.x + x, o.z + z, { tol: 0.7, maxT: 40 }); if (w.r !== 'arrived') return { r: w.r, at: here(), to: [x, z] }; } P.settle(); return { r: 'arrived', at: here(), low: +low.toFixed(2) }; };
      put(62, -95, Math.PI); out.round = walk([[60, -103], [61.5, -113], [61, -122], [57, -129], [47, -133], [39, -135], [32.5, -130], [31, -122]]);
      put(62, -95, 0); out.east = walk([[62.5, -102], [69, -100.5], [74.5, -99], [75, -92], [76, -85], [76.5, -77], [77, -69], [77, -60]]);
      G.step = step;
      // the trunks and posts by the pools: a drawn corner of the island's meshes within 0.7 m of each, at or under the ground
      const V = (await import('three')).Vector3, v = new V(), T = G.physics.colliders.filter((c) => c.type === 'cyl' && c.enabled !== false && c.r < 0.8 && c.x - o.x > 30 && c.x - o.x < 80 && c.z - o.z > -140 && c.z - o.z < -66 && c.top - H(c.x - o.x, c.z - o.z) > 2).map((c) => ({ x: c.x, z: c.z, g: H(c.x - o.x, c.z - o.z), foot: 99 }));
      D.group.updateMatrixWorld(true);
      D.group.traverse((q) => { const A = q.isMesh && !q.isInstancedMesh && !q.isBatchedMesh && q.name !== 'terrain' && q.geometry?.attributes.position; if (!A) return;
        for (let k = 0; k < A.count; k++) { v.fromBufferAttribute(A, k).applyMatrix4(q.matrixWorld); for (const t of T) if (Math.abs(v.x - t.x) < 0.7 && Math.abs(v.z - t.z) < 0.7 && v.y > t.g - 3) t.foot = Math.min(t.foot, v.y - t.g); } });
      out.trunks = T.map((t) => ({ x: +(t.x - o.x).toFixed(1), z: +(t.z - o.z).toFixed(1), g: +t.g.toFixed(2), foot: +t.foot.toFixed(2) }));
    }
    return out; }, [SPOTS, full]);
  console.log('INFO walked', q || 'now');
  if (full) { r.saves = [];
    for (const [x, z] of SPOTS) {
      const s = JSON.parse(SAVE); s.room = 'desert'; Object.assign(s.hero, { x: 3400 + x, y: -0.75, z });
      await ev((v) => localStorage.setItem('lba3_save_v1', v), JSON.stringify(s)); await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), JSON.stringify(s)); await menu(page, 'continue');
      r.saves.push(await ev(([x, z]) => { P.settle(); game.step(0.5); const h = game.hero, a = { x: +(h.pos.x - 3400).toFixed(1), y: +h.pos.y.toFixed(2), z: +h.pos.z.toFixed(1), state: game.state, room: game.room?.id, g: +game.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 1).toFixed(2) }; const w = P.go(3400 + x + 1.5, z + 2.5, { tol: 0.7, maxT: 15 }); return { ...a, walk: w.r }; }, [x, z]));
    } }
  await browser.close(); console.log('INFO session done', q || 'now'); return r;
}
const now = await session('', true), old = await session('&desertpools2112=old', false);
const N = 301, at = (g, x, z) => g[(z + 150) * N + x + 150], SEA = -20;
let toWet = 0, dried = 0, stray = 0, changed = 0; const places = [], seen = new Set(), FIX = { harbour: [-150, -30, -110, -10], oasis: [-90, -40, 20, 70], islet: [100, 150, -150, -90], south: [-150, 150, 0, 150], northWest: [-150, -40, -150, -110] }, moved = Object.fromEntries(Object.keys(FIX).map((k) => [k, 0]));
const diff = (x, z) => (x < -150 || z < -150 || x > 150 || z > 150 ? 0 : at(now.grid, x, z) - at(old.grid, x, z));
for (let z = -150; z <= 150; z++) for (let x = -150; x <= 150; x++) {
  const a = at(old.grid, x, z), b = at(now.grid, x, z), d = Math.abs(b - a); if (d < 2) continue; changed++;
  if (a >= SEA && b < SEA) toWet++;
  if (a < SEA && b >= SEA) { dried++; if (x < 31 || x > 79 || z < -139 || z > -67) stray++; }
  for (const [k, [x0, x1, z0, z1]] of Object.entries(FIX)) if (x >= x0 && x <= x1 && z >= z0 && z <= z1) moved[k]++;
  if (seen.has(x + ',' + z)) continue;
  const q = [[x, z]], p = { n: 0, x: [x, x], z: [z, z], d: [0, 0] }; seen.add(x + ',' + z);
  while (q.length) { const [i, j] = q.pop(), v = diff(i, j) / 100; p.n++; p.x = [Math.min(p.x[0], i), Math.max(p.x[1], i)]; p.z = [Math.min(p.z[0], j), Math.max(p.z[1], j)]; p.d = [Math.min(p.d[0], v), Math.max(p.d[1], v)];
    for (let u = -2; u <= 2; u++) for (let w = -2; w <= 2; w++) { const k = (i + u) + ',' + (j + w); if (!seen.has(k) && Math.abs(diff(i + u, j + w)) >= 2) { seen.add(k); q.push([i + u, j + w]); } } }
  places.push(p);
}
// water shut in (no way to the map's edge, diagonals too) round the Hacienda
const open2 = new Uint8Array(N * N), st = [0]; open2[0] = 1; while (st.length) { const k = st.pop(), i = k % N, j = (k - i) / N; for (let u = -1; u <= 1; u++) for (let w = -1; w <= 1; w++) { const a = i + u, b = j + w; if (a < 0 || b < 0 || a >= N || b >= N) continue; const m = b * N + a; if (!open2[m] && now.grid[m] < SEA) { open2[m] = 1; st.push(m); } } }
let shut = 0; for (let z = -140; z <= -60; z++) for (let x = 25; x <= 85; x++) if (at(now.grid, x, z) < SEA && !open2[(z + 150) * N + x + 150]) shut++;
check('1 the five spots dry, over the sea\'s sheet, and he stands there', now.spots.every((s) => s.h > 0 && s.h < 0.6 && Math.abs(s.at[1] - s.h) < 0.05 && Math.abs(s.at[0] - s.x) < 0.2), now.spots);
check('1 no water left shut in round the Hacienda and down the east coast', shut === 0, { shut });
check('2 by the keys round the Hacienda on the path, dry the whole way', now.round.r === 'arrived' && now.round.low > -0.1, now.round);
check('2 by the keys down the east coast on the path, dry the whole way', now.east.r === 'arrived' && now.east.low > -0.1, now.east);
check('3 against the old switch: no dry ground under water; water dried only at the pools (400–560 m²)', toWet === 0 && stray === 0 && dried > 400 && dried < 560, { changed, dried, toWet, stray });
check('3 the harbour, the breakwater, the north-west, the oasis, the islet and the south unchanged', Object.values(moved).every((v) => v === 0), moved);
console.log('INFO 3 every place whose ground changed: ' + places.sort((a, b) => b.n - a.n).map((p) => `${p.n} points x ${p.x.join('..')} z ${p.z.join('..')} by ${p.d.map((v) => v.toFixed(2)).join('..')}`).join('; '));
check('4 a save made standing in each pool: in play, on the ground where he stood, free to walk', now.saves.every((s, i) => s.state === 'play' && s.room === 'desert' && Math.abs(s.y - s.g) < 0.1 && s.y > 0 && Math.hypot(s.x - SPOTS[i][0], s.z - SPOTS[i][1]) < 1.5 && s.walk === 'arrived'), now.saves);
check('4 the trunks and posts by the pools in the ground (their lowest drawn corner at or under it)', now.trunks.length > 3 && now.trunks.every((t) => t.foot <= 0.03), now.trunks);
check('5 ?desertpools2112=old: the water back at the spots (four under the sheet, the fifth in its pool\'s rim)', old.spots.filter((s) => s.h < -0.5).length === 4, old.spots.map((s) => s.h));
done();
