// HAMA-POLISH-1 (docs/world-polish.md "Hamalayi"; docs/world-polish/HAMALAYI-AUDIT.he.md; FEEDBACK-REGISTRY 340): the
// Hamalayi's world polish, chapters 6 and 7. `?hamapolish1=old` (OLD=1) gives the build as it was; the checks that tell the
// two apart say so. The tours by real input (route, every structure's perimeter, every door four ways and out) are
// tests/hama-polish1-tour.mjs; the inventory and overheads tests/hama-polish1-scan.mjs; the views
// tests/hama-polish1-shots.mjs. Automated runtime only (SwiftShader).
//   WALK    chapter 7 (base-10, the monastery): the residents near each other, feedback-guard's own swing count (a turn
//           reversed within 0.3 s, by 8 degrees or more, near another), over SECS game seconds (default 90) from 2 s
//           after the load: none.
//   RIDERS  after a load: the first trip's riders (Tashi, Dawa) up by the monastery, the second's (Yorna, Pim, Old Norbu)
//           below (base-09-trip1); all five up after the ride (new-09-top). A game without the trip thread (ps_v unset)
//           names the riders in its headline, as the thread's does.
//   LIFT    the platform up at the top: the empty frame at the cliff's foot is walked into (before: an unseen pillar); a
//           save made on the platform at the top loads him on it there.
//   KROPT   chapter 7's camp: Kroptman out of its walking (H7); talked to by walking up to him, play returns.
//   SHELF   the gorge's east end: by keys from the river over the ice shelf up the ramp and back, three lanes.
//   TEXT    chapter 7's counter has one source: c7_obj_free (n/5); the unused c7_obj_discs (n/3) is gone, in both languages.
//   UNWEDGE an old save made where a solid stands out here (a house in Lhar) loads him on open ground: on the land itself,
//           nothing overlapping (before: on the house's roof, 7 m up; a save keeps x and z only).
import { launch, open, done, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const { check } = checker();
const OLD = !!process.env.OLD;
const Q = '?nocine' + (OLD ? '&hamapolish1=old' : '');
const SECS = +(process.env.SECS || 90);
const SHOTS = fileURLToPath(new URL('../captures/hama-polish1/' + (OLD ? 'before' : 'after') + '/', import.meta.url));
fs.mkdirSync(SHOTS, { recursive: true });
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
// (the HUD as a game without the thread shows it, at the winch: for the sheet)
await ev(() => { const G = game, h = G.hero, PH = G.physics; delete G.flags.ps_v; G.story.cur.mitesLeft = () => 0; h.pos.set(4300 + 22, PH.groundAt(4322, -17, 14), -17); h.angle = Math.PI; G.camRig?.snap?.();
  for (let i = 0; i < 12; i++) G.step(0.25); G.updateObjective?.(); for (let i = 0; i < 20; i++) G.frame(1 / 30, false); G.frame(1 / 30, true); });
await page.screenshot({ path: path.join(SHOTS, 'headline.png') });
if (OLD) check('RIDERS (old) a game without the thread: the generic headlines', /first villagers/.test(legacy.t1) && /rest of the villagers/.test(legacy.t2), legacy);
else check('RIDERS a game without the thread (ps_v unset) names the riders: "Tashi and Dawa", then "Yorna, Pim and Old Norbu"',
  /Tashi and Dawa/.test(legacy.t1) && /Yorna, Pim and Old Norbu/.test(legacy.t2), legacy);
await load(fixtureSave('new-09-top'));
const r2 = await ev(() => { const G = game, f = (v) => +(+v).toFixed(2);
  const at = (id) => { const n = (G.npcs || []).find((q) => (q.def?.id ?? q.id) === id); return n && n.present !== false ? { x: f(n.pos.x - 4300), z: f(n.pos.z), y: f(n.pos.y) } : null; };
  return { up: !!G.flags.c6_up, hero: [f(G.hero.pos.x - 4300), f(G.hero.pos.z), f(G.hero.pos.y)], tashi: at('lhar1'), dawa: at('lhar2'), yorna: at('yorna'), pim: at('pim'), norbu: at('lhar3') };
});
console.log('RIDERS top', JSON.stringify(r2));
check('RIDERS after loading at the top: all five riders up', r2.up && ['tashi', 'dawa', 'yorna', 'pim', 'norbu'].every((k) => up(r2[k])), r2);
check('LIFT a save made on the platform at the top (new-09-top, x and z on the pad) loads him on it up there, not at the foot', r2.hero[2] > 21, r2.hero);
// ---- LIFT FOOT: the platform up at the cliff's top (new-09-top), walked by keys into the empty frame at the foot
const lf = await ev(() => { const G = game, h = G.hero, PH = G.physics, L = G.rooms.hamalayi.lift;
  G.settings.controls = 'classic'; G.settings.autoControls = 'off'; G.applySettings?.();
  h.pos.set(4324, PH.groundAt(4324, -18, 14), -18); h.angle = Math.PI; h.vy = 0; G.step(0.2); P.face(4324, -26);
  G.input.keys.add('ArrowUp'); for (let t = 0; t < 3; t += 1 / 30) G.step(1 / 30); P.release();
  G.camRig?.snap?.(); for (let i = 0; i < 4; i++) G.step(0.25); for (let i = 0; i < 20; i++) G.frame(1 / 30, false); G.frame(1 / 30, true);
  return { up: L.atTop(), platY: +L.y.toFixed(2), at: [+(h.pos.x - 4300).toFixed(2), +h.pos.z.toFixed(2), +h.pos.y.toFixed(2)] }; });
await page.screenshot({ path: path.join(SHOTS, 'liftfoot.png') });
console.log('LIFT FOOT', JSON.stringify(lf));
// (the frame's foot: z -20.9 .. -23.5; before, the platform's solid stood there as a pillar up to it, 22 m)
// ---- SHELF: the gorge's east end (H3), walked by keys from the river over the ice shelf up the ramp and back, in three lanes
const sh = await ev(() => { const G = game, h = G.hero, PH = G.physics, f = (v) => +(+v).toFixed(2);
  let zc = 44, lo = 1e9; for (let z = 38; z <= 52; z += 0.1) { const t = PH.terrain.heightAt(4333, z); if (t < lo) { lo = t; zc = z; } }
  const walk = (x, z, maxT = 16) => { let t = 0; G.input.keys.add('ArrowUp');
    for (; t < maxT && Math.hypot(h.pos.x - x, h.pos.z - z) > 0.5; t += 1 / 30) { if (((t * 30) | 0) % 6 === 0) { P.face(x, z); G.input.keys.add('ArrowUp'); } G.step(1 / 30); }
    P.release(); return { at: [f(h.pos.x - 4300), f(h.pos.z), f(h.pos.y)], t: f(t), ok: Math.hypot(h.pos.x - x, h.pos.z - z) <= 0.5 }; };
  const out = { zc: f(zc), lanes: [] };
  for (const o of [0, 1.3, -1.3]) {
    h.pos.set(4334, PH.groundAt(4334, zc + o, 3), zc + o); h.vy = 0; G.step(0.2);
    const y0 = f(h.pos.y), up = walk(4344, zc + o - 0.6), down = walk(4332, zc);   // (down to mid-river, clear of the floes wide of it)
    out.lanes.push({ o, y0, up, down });
  }
  return out; });
console.log('SHELF', JSON.stringify(sh));
check('SHELF the gorge\'s east end: from the river over the ice shelf up the ramp and back down, by keys, in three lanes' + (OLD ? ' (old: no shelf)' : ''), sh.lanes.every((l) => l.up.ok && l.up.at[2] > 1.5 && l.down.ok), sh);
if (OLD) check('LIFT FOOT (old) the platform up: stopped at the empty frame\'s edge by its pillar', lf.up && lf.at[1] > -20.9, lf);
else check('LIFT FOOT the platform up at the top: he walks into the empty frame at the foot (no pillar under the platform)', lf.up && lf.at[1] < -21.6, lf);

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
      return { room: G.room?.id, at: [f(h.pos.x - 4300), f(h.pos.z), f(h.pos.y)], overlap: f(PH.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4)), floor: f(h.pos.y - PH.groundAt(h.pos.x, h.pos.z, h.pos.y + 1)), overLand: f(h.pos.y - PH.terrain.heightAt(h.pos.x, h.pos.z)), state: G.state }; });
    console.log('UNWEDGE loaded', JSON.stringify(r));
    await ev(() => { const G = game; G.camRig?.snap?.(); for (let i = 0; i < 6; i++) G.step(0.25); for (let i = 0; i < 20; i++) G.frame(1 / 30, false); G.frame(1 / 30, true); });
    await page.screenshot({ path: path.join(SHOTS, 'unwedge.png') });
    const ok = r.room === 'hamalayi' && r.overlap < 0.03 && Math.abs(r.floor) < 0.3 && Math.abs(r.overLand) < 0.4 && r.state === 'play';
    // (a save keeps x and z only: before, he was put on the house's roof, 7 m over the square)
    check('UNWEDGE a save made where a house stands in Lhar loads him on open ground: on the land, clear, in play' + (OLD ? ' (old: informative; it put him on the roof)' : ''), OLD || ok, r);
  }
}

// ---- KROPT (H7): chapter 7's camp, Kroptman out of its walking; Twinsen walks up to him and talks, and the game returns to play
await load(fixtureSave('base-10'));
const kr = await ev(() => { const G = game, O = G.rooms.hamalayi.group.position, n = P.npc('kroptman'), f = (v) => +(+v).toFixed(2);
  if (!n) return { absent: true };
  const at = [f(n.pos.x - O.x), f(n.pos.z - O.z)], feet = f(n.pos.y - G.physics.groundAt(n.pos.x, n.pos.z, n.pos.y + 0.6));
  const t = P.talk('kroptman'); const back = G.state;
  return { at, feet, talk: t.r, speakers: t.speakers, lines: t.lines, back, hero: [f(G.hero.pos.x - O.x), f(G.hero.pos.z - O.z)] }; });
console.log('KROPT', JSON.stringify(kr));
const KR = OLD ? [47.8, -38.0] : [53.3, -45.8];
check(`KROPT chapter 7: Kroptman stands at the camp's ${OLD ? 'hub (old)' : 'south side, out of its walking'} (${KR}), feet on the ground; Twinsen walks up and talks to him, and play returns`, !kr.absent && Math.hypot(kr.at[0] - KR[0], kr.at[1] - KR[1]) < 0.3 && Math.abs(kr.feet) < 0.06 && kr.talk === 'talked' && (kr.speakers || []).includes('kroptman') && kr.back === 'play', kr);

// ---- WALK (last: it runs the longest)
await load(fixtureSave('base-10'));
const w = await ev((secs) => {
  const G = game, W = G.walkers, H = G.hero;
  const near0 = (W?.res || []).filter((r) => r.present && !r.away && !r.inside && Math.hypot(r.pos.x - H.pos.x, r.pos.z - H.pos.z) < 90);
  const q = new Map(near0.map((r) => [r, { a: r.angle, w: 0, wt: -9, u: 0, e: 0, eP: 0, shake: 0, big: 0, near: 0, at: [] }]));
  const dt = 1 / 60;
  // (from 2 s after the load, as feedback-guard measures after its other checks: in the first half second a tag round
  //  restored mid-game has its runner dodge the chaser it was loaded beside, 18 degrees, townplay.js's play and not
  //  H1's cause; listed open in docs/world-polish.md)
  for (let i = 0; i < 120; i++) G.step(dt);
  for (const [r, s] of q) s.a = r.angle;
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
check(`WALK chapter 7 at the monastery: ${w.n} residents, ${SECS} s from 2 s after the load (the first half second, a restored tag round's runner dodging, is left out: open), no quick back-and-forth of 8 degrees or more near another (feedback-guard's measure)` + (OLD ? ' (old: informative)' : ''), OLD || (w.n >= 2 && w.big === 0), w);

await browser.close();
done();
