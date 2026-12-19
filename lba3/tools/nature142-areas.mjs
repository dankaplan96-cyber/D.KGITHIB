// NATURE-142 in the game: every outdoor area built, and what nature142world.js placed and left out in each (R.nature142);
// then each placed piece against the walks of the people there (a stop or a leg between two stops within 1.5 m: listed).
// Automated runtime only (SwiftShader). SERVE=1 serves this checkout. QS=<query> appended.
import { launch, open } from '../tests/lib/boot.mjs';
const { browser, page } = await launch({ width: 640, height: 360 });
const errs = []; page.on('pageerror', (e) => errs.push(String(e.message || e))); page.on('console', (m) => { if (/nature142/.test(m.text())) errs.push(m.text()); });
await open(page, '?nocine' + (process.env.QS || ''));
const r = await page.evaluate(async () => {
  const G = game, ids = [...G.regions.groups.keys()].filter((g) => /^(desert|hamalayi|zeelich|isle_)/.test(g));
  const t0 = performance.now();
  await G.regions.buildAsync(ids, 'probe');
  const out = {};
  const seg = (x, z, a, b) => { const bx = b.x - a.x, bz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * bx + (z - a.z) * bz) / (bx * bx + bz * bz || 1))); return Math.hypot(x - a.x - bx * t, z - a.z - bz * t); };
  for (const [id, R] of Object.entries(G.regions.rooms_)) { if (!R?.outdoor || !R.nature142) continue;
    const N = R.nature142, o = R.group.position, near = [];
    const walkers = (G.npcs || []).filter((a) => { const q = (a.stops || []).find((s) => Number.isFinite(s?.x)) || a.pos; return q && Math.hypot(q.x - o.x, q.z - o.z) < 200; });
    for (const p of N.placed) {
      for (const a of walkers) {
        const st = (a.stops || []).filter((s) => Number.isFinite(s?.x));
        for (let i = 0; i < st.length; i++) { const d = st.length > 1 ? seg(p.x, p.z, st[i], st[(i + 1) % st.length]) : Math.hypot(p.x - st[i].x, p.z - st[i].z); if (d < 1.5 + 0.5) near.push(`${p.name}@${(p.x - o.x).toFixed(1)},${(p.z - o.z).toFixed(1)} ${d.toFixed(2)} m from ${a.def?.id || a.id}'s leg ${i}`); }
        if (a.pos && Math.hypot(a.pos.x - p.x, a.pos.z - p.z) < 2) near.push(`${p.name}@${(p.x - o.x).toFixed(1)},${(p.z - o.z).toFixed(1)} by ${a.def?.id || a.id}`);
      }
    }
    const m = R.group.getObjectByName('nature142');
    out[id] = { count: N.count, placed: N.placed.map((p) => `${p.name}(${(p.x - o.x).toFixed(1)},${(p.z - o.z).toFixed(1)}${p.solid ? '' : ' flat'})`).join(' '), skipped: N.skipped, near, walkers: walkers.length, tris: m ? m.geometry.index.count / 3 : 0, ms: N.ms }; }
  return { out, ms: Math.round(performance.now() - t0), timed: G.timings?.regionnature142 };
});
let n = 0;
for (const [id, v] of Object.entries(r.out)) { const k = Object.values(v.count || {}).reduce((a, b) => a + b, 0); n += k;
  console.log(`${id}: ${k} placed ${JSON.stringify(v.count)}, ${v.tris} triangles, ${v.ms} ms, ${v.walkers} people asked\n   ${v.placed}\n   draws left out: ${JSON.stringify(v.skipped)}` + (v.near.length ? '\n   NEAR A WALK: ' + v.near.join('; ') : '')); }
console.log('total', n, 'errors', errs.length, errs.slice(0, 5));
await browser.close(); process.exit(0);
