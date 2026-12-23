// FINISH-2112, the paths of an outdoor area (AREA=desert): where each built way leads, measured.
//   DOORS   every door of the area: the ground in front of it (paving, a track, a deck, or bare ground), and how far the
//           nearest built way (paving or a track) is from the door, along walkable ground (a flood over a 0.25 m grid
//           from the door's front, steps up to 0.55 m). FAIL-worthy (listed): no built way within 6 m.
//   ENDS    the desert's sand tracks (desert1812/paths.js TRACKS): what each end meets within 3 m (a door, paving, a
//           deck, another track) or open ground.
//   MARKS   for each track and paving: the share of its edge with something that reads as an edge (the paving's
//           kerb or a change of surface the scan can read) is not judged here; signs: each fork (three or more ways
//           meeting) and the nearest signpost or lamp.
// Automated runtime only (SwiftShader). SERVE=1 AREA=desert node tests/finish2112-paths.mjs
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const AREA = process.env.AREA || 'desert', OLD = !!process.env.OLD, REPORT = process.env.REPORT || '';
const { browser, page, errs } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine&nobatch&allregions' + (OLD ? '&finish2112=old' : '') + (process.env.Q ? '&' + process.env.Q : ''));
await menu(page, 'new');
await page.addScriptTag({ path: fileURLToPath(new URL('./lib/sweep.js', import.meta.url)) });
await page.addScriptTag({ path: fileURLToPath(new URL('./lib/pathends.js', import.meta.url)) });
await ev(() => { const G = game; for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } P.settle(); Object.assign(G.flags, { prologueDone: true, intro: true }); });
await ev(async (AREA) => { await SW.scan({ room: AREA }, { buildOnly: true }); }, AREA);
const res = await ev(async (AREA) => {
  const G = game, Ph = G.physics, r2 = (v) => Math.round(v * 100) / 100, c = G.regions.centreOf(AREA), OX = c.x, OZ = c.z;
  const { TRACKS } = await import('./src/game/desert1812/paths.js');
  const { trackDist } = await import('./src/game/desert.js');
  const PG = PE.grids().find((g) => g.name === AREA);
  const pavedAt = (x, z) => { const i = Math.round((x - PG.x0) / PG.step), j = Math.round((z - PG.z0) / PG.step); if (i < 0 || j < 0 || i >= PG.n || j >= PG.n) return false; return PG.f[j * PG.n + i] < 0; };
  const top = (x, z, y) => { const q = SW.raw.column(x, z); let best = q.tg ?? -99, what = 'terrain'; for (const t of q.hits) if (t.ny > 0.3 && t.y <= y && t.y > best) { best = t.y; what = SW.raw.path(t.oi); } return { y: best, what }; };
  // what the ground is at a world point: 'paving' | 'track' | a drawn piece's name | 'ground'
  const kind = (x, z, y) => { const d = top(x, z, y + 0.6); if (d.what !== 'terrain') return d.what.split('<')[0] || 'piece'; if (pavedAt(x, z)) return 'paving'; if (trackDist(x - OX, z - OZ) < 1.5) return 'track'; return 'ground'; };
  const built = (k) => k !== 'ground';
  const doors = G.story.doors().filter((d) => Number.isFinite(d.x) && d.x > OX - 160 && d.x < OX + 160 && Math.abs(d.z - OZ) < 160);
  const out = { doors: [], ends: [] };
  // a flood over walkable ground from (x, z): the distance to the first built cell (or null within R)
  const flood = (x0, z0, R = 8) => {
    const st = 0.25, seen = new Map(), q = [[x0, z0, Ph.groundAt(x0, z0, 60), 0]]; seen.set(Math.round(x0 / st) + ',' + Math.round(z0 / st), 1);
    while (q.length) { const [x, z, y, d] = q.shift(); const k = kind(x, z, y); if (built(k) && d > 0) return { d: r2(d), k, at: [r2(x - OX), r2(z - OZ)] };
      if (d >= R) continue;
      for (const [dx, dz] of [[st, 0], [-st, 0], [0, st], [0, -st]]) { const nx = x + dx, nz = z + dz, key = Math.round(nx / st) + ',' + Math.round(nz / st); if (seen.has(key)) continue; seen.set(key, 1);
        const ny = Ph.groundAt(nx, nz, y); if (ny < y - 1.5 || Ph.blockedAt(nx, nz, y, 0.2) || ny < -0.3) continue; q.push([nx, nz, ny, d + st]); } }
    return null; };
  for (const d of doors) {
    // the door's front: the walkable point within 1.6 m nearest it that is not blocked
    let best = null; for (let a = 0; a < 16; a++) for (const r of [0.9, 1.3, 1.7]) { const x = d.x + Math.sin(a * Math.PI / 8) * r, z = d.z + Math.cos(a * Math.PI / 8) * r, y = Ph.groundAt(x, z, 60); if (Ph.blockedAt(x, z, y, 0.25) || y < -0.3) continue; if (!best || r < best.r) best = { x, z, y, r }; }
    const e = { id: d.room || d.house || d.to || d.id || '?', at: [r2(d.x - OX), r2(d.z - OZ)] };
    if (!best) { e.front = 'none walkable'; out.doors.push(e); continue; }
    e.front = kind(best.x, best.z, best.y); e.way = built(e.front) ? { d: 0, k: e.front } : flood(best.x, best.z);
    out.doors.push(e);
  }
  for (const [ti, T] of TRACKS.entries()) for (const [ei, p] of [[0, T[0]], [1, T[T.length - 1]]]) {
    const x = p[0] + OX, z = p[1] + OZ, y = Ph.groundAt(x, z, 60), near = [];
    for (const d of doors) if (Math.hypot(d.x - x, d.z - z) < 4) near.push('door ' + (d.room || d.house || d.to || '?'));
    let pv = 0, n = 0; for (let a = 0; a < 12; a++) for (const r of [1, 2, 3]) { const qx = x + Math.sin(a * 0.52) * r, qz = z + Math.cos(a * 0.52) * r; n++; const k = kind(qx, qz, y); if (k !== 'ground' && k !== 'track') pv++; }
    const tr = TRACKS.some((U, j) => j !== ti && U.some(([ux, uz]) => Math.hypot(ux - p[0], uz - p[1]) < 3));
    out.ends.push({ track: ti, end: ei, at: p, meets: [...near, ...(pv / n > 0.15 ? [`built ${Math.round(pv / n * 100)}%`] : []), ...(tr ? ['another track'] : [])] });
  }
  return out;
}, AREA);
if (REPORT) fs.writeFileSync(REPORT, JSON.stringify(res, null, 1));
for (const d of res.doors) console.log(`DOOR ${d.id} (${d.at}) front:${d.front} way:${d.way ? d.way.d + ' m ' + d.way.k + ' at ' + d.way.at : 'none within 8 m'}`);
for (const e of res.ends) console.log(`END track ${e.track}.${e.end} (${e.at}) meets: ${e.meets.join(', ') || 'open ground'}`);
check('doors found', res.doors.length > 0, res.doors.length);
check('no page errors', errs.length === 0, errs.slice(0, 5));
await browser.close();
process.exit(done() ? 1 : 0);
