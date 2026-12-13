// HAMA-POLISH-1 (docs/world-polish.md "Hamalayi"; docs/world-polish/HAMALAYI-AUDIT.he.md; FEEDBACK-REGISTRY 340): the
// Hamalayi's world polish, chapters 6 and 7. `?hamapolish1=old` (OLD=1) gives the build as it was; the checks that tell the
// two apart say so. The tours by real input (route, every structure's perimeter, every door four ways and out) are
// tests/hama-polish1-tour.mjs; the inventory and overheads tests/hama-polish1-scan.mjs; the views
// tests/hama-polish1-shots.mjs. Automated runtime only (SwiftShader).
//   WALK    chapter 7 (base-10, the monastery): the residents near each other, feedback-guard's own swing count (a turn
//           reversed within 0.3 s, by 8 degrees or more, near another), over SECS game seconds (default 90): none.
//   RIDERS  after a load: the first trip's riders (Tashi, Dawa) up by the monastery, the second's (Yorna, Pim, Old Norbu)
//           below (base-09-trip1); all five up after the ride (new-09-top). A game without the trip thread (ps_v unset)
//           names the riders in its headline, as the thread's does.
//   TEXT    chapter 7's counter has one source: c7_obj_free (n/5); the unused c7_obj_discs (n/3) is gone, in both languages.
//   UNWEDGE an old save made inside a solid out here loads him on open ground, on a floor, nothing overlapping.
import { launch, open, done, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const { check } = checker();
const OLD = !!process.env.OLD;
const Q = '?nocine' + (OLD ? '&hamapolish1=old' : '');
const SECS = +(process.env.SECS || 90);
const fixtureSave = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch({ width: 640, height: 360 });
const ev = (f, a) => page.evaluate(f, a);
async function load(save, after) {
  await open(page, Q);
  await ev((v) => localStorage.setItem('lba3_save_v1', v), save);
  await open(page, Q);
  await page.click('[data-act="continue"]', { timeout: 60000 });
  await page.waitForFunction(() => game.state === 'play' && !game.trans && !game._loadingAreas, null, { timeout: 600000 });
  await ev(() => { P.settle(); });
  if (after) await ev(after);
}
console.log(`HAMA-POLISH-1 ${OLD ? 'OLD (?hamapolish1=old)' : 'NEW'}`);

// ---- TEXT (no game state needed)
{
  const en = fs.readFileSync(path.join(HERE, '../src/game/text/ch7.js'), 'utf8'), he = fs.readFileSync(path.join(HERE, '../src/game/text/he/ch7.js'), 'utf8');
  const he6 = fs.readFileSync(path.join(HERE, '../src/game/text/he/ch6.js'), 'utf8');
  check('TEXT chapter 7 counts the seal\'s discs from one key (c7_obj_free); the unused c7_obj_discs is gone in English and Hebrew',
    /c7_obj_free:/.test(en) && /c7_obj_free:/.test(he) && !/c7_obj_discs/.test(en) && !/c7_obj_discs/.test(he));
  check('TEXT the riders\' headlines have their Hebrew twins', /hp_c6_trip1:/.test(he6) && /hp_c6_trip2:/.test(he6));
}

// ---- RIDERS
await load(fixtureSave('base-09-trip1'));
const r1 = await ev(() => { const G = game, M = G.rooms.hamalayi, f = (v) => +(+v).toFixed(2);
  const at = (id) => { const n = (G.npcs || []).find((q) => (q.def?.id ?? q.id) === id); return n && n.present !== false ? { x: f(n.pos.x - 4300), z: f(n.pos.z), y: f(n.pos.y) } : null; };
  return { ch: G.flags.chapterKey, ps_v: !!G.flags.ps_v, tashi: at('lhar1'), dawa: at('lhar2'), yorna: at('yorna'), pim: at('pim'), norbu: at('lhar3'), liftTop: M?.lift?.y1 ?? null };
});
console.log('RIDERS trip1', JSON.stringify(r1));
const up = (p) => p && p.y > 18, down = (p) => p && p.y < 15;
check('RIDERS after loading past the first trip: Tashi and Dawa up by the monastery; Yorna (at the winch), Pim and Old Norbu below',
  up(r1.tashi) && up(r1.dawa) && down(r1.yorna) && down(r1.pim) && down(r1.norbu), r1);
const legacy = await ev(() => { const G = game, C = G.story.cur, f = G.flags;
  const keep = { ps_v: f.ps_v, ml: C.mitesLeft };
  delete f.ps_v; C.mitesLeft = () => 0;
  const t2 = C.objective();
  const k0 = { t: f.c6_trip1, l: f.c6_liftReady, r: f.c6_rope }; delete f.c6_trip1; f.c6_liftReady = true; f.c6_rope = true; const t1 = C.objective(); f.c6_trip1 = k0.t; f.c6_liftReady = k0.l; f.c6_rope = k0.r;
  f.ps_v = keep.ps_v; C.mitesLeft = keep.ml;
  return { t1, t2 };
});
console.log('RIDERS legacy headlines', JSON.stringify(legacy));
if (OLD) check('RIDERS (old) a game without the thread: the generic headlines', /first villagers/.test(legacy.t1) && /rest of the villagers/.test(legacy.t2), legacy);
else check('RIDERS a game without the thread (ps_v unset) names the riders: "Tashi and Dawa", then "Yorna, Pim and Old Norbu"',
  /Tashi and Dawa/.test(legacy.t1) && /Yorna, Pim and Old Norbu/.test(legacy.t2), legacy);
await load(fixtureSave('new-09-top'));
const r2 = await ev(() => { const G = game, f = (v) => +(+v).toFixed(2);
  const at = (id) => { const n = (G.npcs || []).find((q) => (q.def?.id ?? q.id) === id); return n && n.present !== false ? { x: f(n.pos.x - 4300), z: f(n.pos.z), y: f(n.pos.y) } : null; };
  return { up: !!G.flags.c6_up, tashi: at('lhar1'), dawa: at('lhar2'), yorna: at('yorna'), pim: at('pim'), norbu: at('lhar3') };
});
console.log('RIDERS top', JSON.stringify(r2));
check('RIDERS after loading at the top: all five riders up', r2.up && ['tashi', 'dawa', 'yorna', 'pim', 'norbu'].every((k) => up(r2[k])), r2);

// ---- UNWEDGE: a save made inside one of the Hamalayi's solids (a house's walls in Lhar)
{
  const base = JSON.parse(fixtureSave('base-09-trip1'));
  await load(fixtureSave('base-09-trip1'));
  const spot = await ev(() => { const PH = game.physics, O = 4300;
    // the biggest standing box within Lhar (local -30..10, -10..30): a house
    let best = null; for (const c of PH.colliders) { if (c.type !== 'box' || c.enabled === false || c.noStand || c.seeThrough) continue; const lx = c.x - O; if (lx < -30 || lx > 10 || c.z < -10 || c.z > 30) continue;
      if (c.hw < 1.4 || c.hd < 1.4 || !(c.top - PH.groundAt(c.x, c.z + c.hd + 1.5, 40) > 2)) continue; if (!best || c.hw * c.hd > best.hw * best.hd) best = c; }
    // a spot inside it, 0.3 m in from its front corner
    return best && { x: best.x + (best.hw - 0.3) * best.cos + (best.hd - 0.3) * best.sin, z: best.z - (best.hw - 0.3) * best.sin + (best.hd - 0.3) * best.cos, c: [+(best.x - O).toFixed(2), +best.z.toFixed(2), +best.hw.toFixed(2), +best.hd.toFixed(2)] }; });
  console.log('UNWEDGE inside', JSON.stringify(spot));
  if (!spot) check('UNWEDGE a house solid found in Lhar to save inside', false);
  else {
    base.room = 'hamalayi'; base.hero.x = spot.x; base.hero.z = spot.z;
    await load(JSON.stringify(base), () => { for (let i = 0; i < 30; i++) game.step(1 / 30); });
    const r = await ev(() => { const G = game, PH = G.physics, h = G.hero, f = (v) => +(+v).toFixed(2);
      return { room: G.room?.id, at: [f(h.pos.x - 4300), f(h.pos.z), f(h.pos.y)], overlap: f(PH.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4)), floor: f(h.pos.y - PH.groundAt(h.pos.x, h.pos.z, h.pos.y + 1)), state: G.state }; });
    console.log('UNWEDGE loaded', JSON.stringify(r));
    check('UNWEDGE a save made inside a house\'s solid in Lhar loads him on open ground: out of it, on a floor, in play', r.room === 'hamalayi' && r.overlap < 0.03 && Math.abs(r.floor) < 0.3 && r.state === 'play', r);
  }
}

// ---- WALK (last: it runs the longest)
await load(fixtureSave('base-10'));
const w = await ev((secs) => {
  const G = game, W = G.walkers, H = G.hero;
  const near0 = (W?.res || []).filter((r) => r.present && !r.away && !r.inside && Math.hypot(r.pos.x - H.pos.x, r.pos.z - H.pos.z) < 90);
  const q = new Map(near0.map((r) => [r, { a: r.angle, w: 0, wt: -9, u: 0, e: 0, eP: 0, shake: 0, big: 0, near: 0, at: [] }]));
  const dt = 1 / 60;
  for (let i = 0, t = 0; i < secs * 60; i++, t += dt) {
    G.step(dt);
    for (const [r, s] of q) {   // (feedback-guard.mjs cWalk, as it is)
      const da = Math.atan2(Math.sin(r.angle - s.a), Math.cos(r.angle - s.a)), w = da / dt;
      const near = q.size > 1 && [...q.keys()].some((o) => o !== r && o.present && !o.inside && Math.hypot(o.pos.x - r.pos.x, o.pos.z - r.pos.z) < 3.5);
      s.u += da; const rv = Math.abs(w) > 0.15 && Math.abs(s.w) > 0.15 && Math.sign(w) !== Math.sign(s.w), sw = Math.abs(s.e - s.eP) * 180 / Math.PI;
      if (rv) { s.eP = s.e; s.e = s.u; } else if (s.w > 0 ? s.u > s.e : s.u < s.e) s.e = s.u;
      if (near && r.present && !r.inside) { s.near += dt; if (rv) { if (t - s.wt < 0.3) { s.shake++; if (sw >= 8) { s.big++; if (s.at.length < 6) s.at.push([r.def?.id, +t.toFixed(1), +sw.toFixed(0)]); } } s.wt = t; } }
      if (Math.abs(w) > 0.15) s.w = w; s.a = r.angle;
    }
  }
  const all = [...q.values()];
  return { n: q.size, near: +all.reduce((a, s) => a + s.near, 0).toFixed(1), shake: all.reduce((a, s) => a + s.shake, 0), big: all.reduce((a, s) => a + s.big, 0), at: all.flatMap((s) => s.at) };
}, SECS);
console.log('WALK', JSON.stringify(w));
check(`WALK chapter 7 at the monastery: ${w.n} residents, ${SECS} s, no quick back-and-forth of 8 degrees or more near another (feedback-guard's measure)` + (OLD ? ' (old: informative)' : ''), OLD || (w.n >= 2 && w.big === 0), w);

await browser.close();
done();
