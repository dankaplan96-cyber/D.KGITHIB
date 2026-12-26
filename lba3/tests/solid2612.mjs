// SOLID-2612 (row 560; Dan, 26.12: "collision for every object"): every piece that stands on the ground from below his knee
// to above it, in every area and room: can he walk into it? Each of its drawn parts between the step and the head, looked
// at on a 0.2 m grid: how deep his middle can get (metres to the nearest collider that stops him, or a top he would stand
// on). Listed by family, deepest first; a printed list, no verdict.   OUT=<file.json>  ONLY=a,b
import { launch, open, menu } from './lib/boot.mjs';
import { pieces, nameOf } from './lib/placejudge.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const lib = (f) => fileURLToPath(new URL('./lib/' + f, import.meta.url));
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const SHOTS = process.env.SHOTS || null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

const { browser, page } = await launch({ width: 960, height: 540 });
page.setDefaultTimeout(1800000);
await page.addInitScript({ path: lib('placerec.js') });
// (three's module hands itself to the recorder as it loads; read from this checkout, so SERVE=1 needs no server)
const THREE_SRC = fs.readFileSync(fileURLToPath(new URL('../vendor/three/build/three.module.min.js', import.meta.url)), 'utf8');
await page.route('**/vendor/three/build/three.module.min.js', (route) => route.fulfill({ status: 200, headers: { 'content-type': 'text/javascript', 'cache-control': 'no-store' },
  body: THREE_SRC + "\nimport * as __PLACE_T from './three.module.min.js'; globalThis.__PLACE_REC?.three?.(__PLACE_T);\n" }));
await open(page, '?nocine' + (process.env.QUERY || ''));   // (QUERY='&worldsense=old': as before the fixes, for the before counts and pictures)
await menu(page, 'new');
await page.addScriptTag({ path: lib('placecollect.js') });
await page.addScriptTag({ path: lib('placeout.js') });

const data = await page.evaluate(async (ONLY) => {
  const G = game; await PLACE.init();
  window.__IH = (await import('./src/game/ihomes.js')).IH;
  for (let i = 0; i < 200 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
  G.regions.ensureAll('test'); G.step(0.1);
  const ids = ['citadel', ...Object.keys(G.rooms)].filter((id) => (id === 'citadel' || G.regions.centreOf(id)) && (!ONLY || ONLY.includes(id)));
  const D = PLACE.collect(ids);
  const outIds = ids.filter((id) => D[id]?.outdoor);
  const O = await PLACE.collectOut(outIds);
  for (const id of outIds) D[id].out = O[id];
  return D;
}, ONLY);
if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, JSON.stringify(data));


const SOFT = /grass|flower|shrub|bush|reed|fern|leaf|leaves|vine|ivy|curtain|cloth|flag|banner|rug|carpet|light|glow|smoke|steam|plume|water|foam|decal|shadow|splat|dust|spark|beam$|kelp|seaweed/i;
const cands = [];
for (const [area, A] of Object.entries(data)) {
  const { list } = pieces(A);
  for (const P of list) cands.push({ area, name: P.name === 'custom' ? 'custom:' + (P.f.src || '').replace(/\s+/g, ' ').slice(0, 60) : P.name, mid: P.mid, g: P.f.g, parts: P.parts.map((p) => [p[0], p[1], p[2]]) });
  for (const P of A.out?.pieces || []) {
    const gs = (Array.isArray(P.g) ? P.g : [P.g]).filter(Number.isFinite);
    const site = (P.site || '').split(' < ').find((s) => !/placerec|three|placeout/.test(s)) || '';
    cands.push({ area, name: P.name || P.maker || '?', maker: site.slice(0, 90), mid: P.mid, g: gs.length ? Math.min(...gs) : null, parts: P.parts.map((p) => [p[0], p[1], p[2]]) });
  }
}
const out = await page.evaluate((cands) => {
  const PH = game.physics, STEP = 0.55;
  // where he can walk to: from each room's spawn and ways in and every person's place, over a 0.5 m grid, his body free of
  // colliders, a step or slope at a time, no deeper than he wades
  const C = 0.5, seen = new Map(), key = (i, k) => i * 1e6 + k, Q = [];
  const free = (x, z, g) => { for (const c of PH.near(x, z)) { if (c.enabled === false || c.bottom > g + 1.6 || c.top < g + (c.block ? 0.2 : STEP + 0.05)) continue; if (PH._inside(c, x, z, 0.36)) return false; } return true; };
  const push = (x, z, y) => { const i = Math.round(x / C), k = Math.round(z / C), K = key(i, k); if (seen.has(K)) return; const g = PH.groundAt(i * C, k * C, y + STEP); if (!Number.isFinite(g) || g < y - 1.2 || g < -0.9 || !free(i * C, k * C, g)) return; seen.set(K, g); Q.push(i, k, g); };
  const start = (p) => { if (!p || !Number.isFinite(p.x)) return; const y = Number.isFinite(p.y) ? p.y : PH.groundAt(p.x, p.z); for (const [a, b] of [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5], [0.8, 0.8], [-0.8, -0.8]]) push(p.x + a, p.z + b, y + 0.3); };
  for (const R of Object.values(game.rooms)) { start(R.spawn); for (const e of Object.values(R.entries || {})) start(e); }
  start(game.hero.pos); for (const n of [...(game.npcs || []), ...(game.people?.list || [])]) start(n.pos || n);
  const nStart = Q.length;
  for (let q = 0; q < Q.length && q < 3e6; q += 3) { const i = Q[q], k = Q[q + 1], g = Q[q + 2]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) push((i + a) * C, (k + b) * C, g); }
  const reach = (x, z, g) => { const i = Math.round(x / C), k = Math.round(z / C); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const v = seen.get(key(i + a, k + b)); if (v != null && Math.abs(v - g) < 0.7) return true; } return false; };
  window.__SOLID = { starts: nStart / 3, cells: Q.length / 3 };
  const inPoly = (h, x, z) => { let c = false; for (let i = 0, j = h.length - 1; i < h.length; j = i++) { const a = h[i], b = h[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  return cands.map((s) => {
    let worst = -1, at = null, size = 0, top = 0;
    for (const [h, y0, y1] of s.parts) {
      const xs = h.map((p) => p[0]), zs = h.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
      if (x1 - x0 > 60 || z1 - z0 > 60) continue;
      const nx = Math.min(12, Math.max(1, Math.ceil((x1 - x0) / 0.2))), nz = Math.min(12, Math.max(1, Math.ceil((z1 - z0) / 0.2)));
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const x = x0 + (x1 - x0) * (i + 0.5) / nx, z = z0 + (z1 - z0) * (j + 0.5) / nz;
        if (nx * nz > 1 && !inPoly(h, x, z)) continue;
        const g = PH.groundAt(x, z, y0 + 0.6);   // (what he would stand on there, his foot under the part's upper half)
        if (!Number.isFinite(g) || g < -5e3 || y0 > g + 0.6 || y1 < g + 0.7) continue;
        let best = 1.5;
        for (const c of PH.near(x, z)) {
          if (c.enabled === false || c.bottom > g + 1.6 || c.top < g + (c.block ? 0.2 : STEP + 0.05)) continue;
          for (let d = 0; d < best; d += 0.1) if (PH._inside(c, x, z, d)) { best = d; break; }
          if (!best) break;
        }
        if (best >= 0.4 && !reach(x, z, g)) continue;   // (nobody gets there)
        if (best > worst) { worst = best; at = [+x.toFixed(2), +z.toFixed(2)]; size = Math.max(x1 - x0, z1 - z0); top = y1 - g; }
      }
    }
    // his middle at the piece's own: how far to what stops him there (a thing with a body of its own: 0), and the
    // smallest rectangle round its parts between the shin and the chest
    let mid = -1, rect = null;
    if (worst >= 0.5) {
      const g = PH.groundAt(at[0], at[1], s.g != null && Number.isFinite(s.g) ? s.g + 0.8 : Infinity), pts = [];
      for (const [h, y0, y1] of s.parts) if (y0 < g + 1.1 && y1 > g + 0.3) pts.push(...h);
      if (pts.length) {
        let bs = 1e9; for (let k = 0; k < 18; k++) { const a = k * Math.PI / 36, c = Math.cos(a), n = Math.sin(a); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
          for (const [x, z] of pts) { const u = x * c + z * n, v = -x * n + z * c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
          const A = (u1 - u0) * (v1 - v0); if (A < bs - 1e-3) { bs = A; const u = (u0 + u1) / 2, v = (v0 + v1) / 2; rect = [u * c - v * n, u * n + v * c, (u1 - u0) / 2, (v1 - v0) / 2, a].map((q) => +q.toFixed(2)); } }
        const [x, z] = rect; mid = 1.5; const gm = PH.groundAt(x, z, g + 0.6);
        for (const c of PH.near(x, z)) { if (c.enabled === false || c.bottom > gm + 1.6 || c.top < gm + (c.block ? 0.2 : STEP + 0.05)) continue; for (let d = 0; d < mid; d += 0.1) if (PH._inside(c, x, z, d)) { mid = d; break; } }
        if (gm > g + 0.5) mid = -2;   // (its top is ground he stands on)
      }
    }
    return { area: s.area, name: s.name, maker: s.maker, body: +mid.toFixed(1), rect, y0: +Math.min(...s.parts.map((p) => p[1])).toFixed(2), mid: s.mid.map((v) => +v.toFixed(1)), worst: +worst.toFixed(1), at, size: +size.toFixed(2), top: +top.toFixed(2) };
  });
}, cands);
console.log('REACH', JSON.stringify(await page.evaluate(() => window.__SOLID)));
const open_ = out.filter((s) => s.worst >= 0.5);
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(out));
const fam = {};
for (const s of open_) { const F = (fam[(SOFT.test(s.name) ? '~ ' : '') + s.area + ' ' + s.name] ||= { n: 0, worst: 0, s }); F.n++; if (s.worst > F.worst) { F.worst = s.worst; F.s = s; } }
for (const [k, F] of Object.entries(fam).sort((a, b) => b[1].worst - a[1].worst || b[1].n - a[1].n)) console.log(`OPEN ${k} x${F.n} ${F.worst} m deep at ${F.s.at}, ${F.s.size} m wide, ${F.s.top} m high — ${F.s.maker || ''}`);
console.log(`SOLID ${out.length} pieces, ${out.filter((s) => s.worst >= 0).length} stand in his way, ${open_.length} open`);
await browser.close();
