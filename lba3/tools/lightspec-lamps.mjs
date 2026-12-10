// LIGHTING-SPEC, the user (29.11): "make sure ALL the lamps work and give light". The lamp audit: every area (Citadel,
// the regions, every room the game knows; Ballastra left as it is) entered at night (?sky=night), its lamps as the
// lighting found them (engine/lightlamps.js): the glowing bulbs, the real lights (the light pool's markers), the lights
// with no glowing bulb near them (now given a pool of their light), the dim bulbs (a halo and a pool make them read).
// Each bulb must have its pool, each outdoor bulb its halo, each light a pool; FAIL lists any that has not.
//   SERVE=1 node tools/lightspec-lamps.mjs [out.json]      ONLY=a,b (area ids)
// Automated runtime only (SwiftShader): it counts; the pictures are the sheets'.
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const { browser, page, errs } = await launch({ width: 640, height: 360 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine&sky=night');
await menu(page, 'new');
const ids = await ev(() => { const G = game; P.settle(); return ['citadel', ...new Set([...Object.keys(G.regions.rooms_), ...G.regions.of.keys()])].filter((id) => !/^ballastra|^bl_/i.test(id)); });
const ONLY = process.env.ONLY?.split(',');
const rows = [];
for (const id of ids) {
  if (ONLY && !ONLY.includes(id)) continue;
  const r = await ev((id) => {
    const G = game;
    try {
      if (id === 'citadel') { if (G.room) G.exitRoom(G.doorStep(G.story.exitTo('outdoor')), true, true); }
      else G.enterRoom(id, null, true, true);
      for (let i = 0; i < 3; i++) G.step(1 / 30);
      const a = window.__ls.audit.get(G.room?.id || 'citadel');
      if (!a && window.__ls.AREAS[G.room?.id]) return { id, room: G.room.id, authored: true };   // (the approved rooms: their own authored pools, stage 0–2)
      return { id, room: G.room?.id || 'citadel', ...(a || { none: true }) };
    } catch (e) { return { id, error: String(e).slice(0, 160) }; }
  }, id);
  rows.push(r);
  console.log(JSON.stringify(r));
}
const ok = (r) => !r.error && !r.none && !r.authored;
const tot = (k) => rows.filter(ok).reduce((s, r) => s + (r[k] || 0), 0);
const bad = rows.filter((r) => ok(r) && (r.unfixed > 0 || r.pools < r.sites || (!r.inside && r.halos < r.bulbs)));
const sum = { areas: rows.filter(ok).length, authored: rows.filter((r) => r.authored).map((r) => r.id), notEntered: rows.filter((r) => r.error || r.none).map((r) => r.id), bulbs: tot('bulbs'), lights: tot('lights'), lightsWithoutBulbGivenPools: tot('noBulb'), dimBulbsGivenHalosAndPools: tot('dim'), pools: tot('pools'), halos: tot('halos'), unfixed: tot('unfixed'), bad: bad.map((r) => r.id) };
console.log('SUMMARY', JSON.stringify(sum));
console.log(bad.length || sum.unfixed ? 'FAIL lamps without their light: ' + JSON.stringify(bad) : 'PASS every lamp found has its glow, its pool and (outdoors) its halo');
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 5)).slice(0, 800));
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify({ sum, rows }, null, 1));
await browser.close();
