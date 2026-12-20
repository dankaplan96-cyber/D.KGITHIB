// CRATER-1912 (docs/lba-maturity/CRATER-1912.md; src/game/crater1912.js): Desert Island's cemetery crater as the
// original's. Short, by the game's own movement (the player harness steers with the keys):
//   1  the place (base-07-dig, chapter 4): the ground against the original's own heights (desert1812/craterfine.js,
//      the original's every grid point, read here on its own, not through the game's origH): the floor within 0.5 m,
//      the ring (the walls and rim) within 1.2 m at 90 % of its points; the rim closed all round (no gap under 2.5 m
//      but the two gates' and the gully's); the paint: rock on the ring, sand on the floor, cobbles on the flight;
//      the kit's crater pieces within 1.5 m of the original's spots, the four stones within 0.3 m of theirs; none of
//      the old cemetery's walls, rows or steps; the graves' read at the stones; the School group's stops free
//   2  by the keys: (A) from the dunes up the flight, through the south gate, over the floor, through the inner gate,
//      down the lane and in at the mask's door to the School; (B) the ledge path along the west wall from the floor to
//      the statues' ledge and down into the lane; (C) the gully from the east plateau down onto the floor and on
//      through the inner gate to the mask's door
//   3  old saves standing where the ground now rises (the old steps' cut, the old dune cut, the old wall) or inside a
//      stone: each loads clear, on walkable ground
//   4  ?crater1912=old: D4's crater (the walls, the steps, the flagged path)
// SERVE=1 answers this checkout. PARTS=3 (or 12, 4…) runs those parts only.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
import { CRATER_ORIG, CRATER_STONES, CRATER_GRAVES_READ } from '../src/game/desert1812/crater.js';
const { check } = checker({ info: 'always' });
let browser, page;
const ev = (f, a) => page.evaluate(f, a);
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'c19-'));
// a fresh browser on the campaign fixture's storage (its save; at: desert-local x, z put into it, as an old save
// standing there), opened once and continued
const fromSave = async (name, q, at = null) => {
  const st = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8'));
  if (at) for (const kv of st.origins.flatMap((o) => o.localStorage)) if (kv.name === 'lba3_save_v1') { const s = JSON.parse(kv.value); s.room = 'desert'; s.hero.x = 3400 + at[0]; s.hero.z = at[1]; s.hero.angle = 0; delete s.hero.y; delete s.hero.floor; delete s.hero.loadFloor; kv.value = JSON.stringify(s); }
  const f = path.join(TMP, 'state.json'); fs.writeFileSync(f, JSON.stringify(st));
  ({ browser, page } = await launch({ storageState: f }));
  await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev(() => { P.settle(); game.regions?.ensure?.('desert', 'test');
    const G = game, D = G.rooms.desert, o = D.group.position;
    window.TT = {
      o, L: (x, z) => ({ x: o.x + x, z: o.z + z }),
      here: () => ({ room: G.room?.id, x: +(G.hero.pos.x - (G.room === D ? o.x : 0)).toFixed(2), y: +G.hero.pos.y.toFixed(2), z: +(G.hero.pos.z - (G.room === D ? o.z : 0)).toFixed(2) }),
      put: (x, z, a = 0) => { if (G.room !== D) G.enterRoom('desert', { ...TT.L(x, z), a }, true); const h = G.hero, p = TT.L(x, z); h.pos.set(p.x, G.physics.groundAt(p.x, p.z, 40), p.z); h.angle = a; h.vy = 0; h.onGround = true; P.settle(); },
      walk: (pts) => { let r = { r: 'none' }; for (const [x, z] of pts) { const w = TT.L(x, z); r = P.go(w.x, w.z, { tol: 0.6, maxT: 40 }); if (r.r !== 'arrived') return { r: r.r, at: TT.here(), to: [x, z] }; } P.settle(); return { r: r.r, at: TT.here() }; },
      clear: () => { const h = G.hero; return +G.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4).toFixed(3); },
      slope: () => { const h = G.hero, T = G.physics.terrain, e = 0.5; return +(Math.hypot(T.heightAt(h.pos.x + e, h.pos.z) - T.heightAt(h.pos.x - e, h.pos.z), T.heightAt(h.pos.x, h.pos.z + e) - T.heightAt(h.pos.x, h.pos.z - e)) / (2 * e)).toFixed(2); },
      schoolDoor: () => G.story.doors().filter((q) => (q.region || 'citadel') === 'desert' && Math.hypot(q.x - o.x - 4.1, q.z - o.z + 0.2) < 1.6)[0],
    }; });
};

const PARTS = process.env.PARTS || '1234';
let m1 = null, measure = null;   // (measure: set in part 1, used again in part 4)
// ---------------------------------------------------------------- 1 the place
if (PARTS.includes('1') || PARTS.includes('2')) {
await fromSave('base-07-dig.save.json', '');
// the ground against the original's (floor, ring, the rim's height out along 72 rays), the paint; ?crater1912=old too
measure = async () => { const G = game, D = G.rooms.desert, o = TT.o;
  const F = await import('/src/game/desert1812/craterfine.js'), L = await import('/src/game/desert-layout.js'), DS = await import('/src/game/desert.js');
  const bytes = Uint8Array.from(atob(F.HEIGHTS), (c) => c.charCodeAt(0)), fit = DS.DESERT_FIT, c = Math.cos(fit.deg * Math.PI / 180), s = Math.sin(fit.deg * Math.PI / 180);
  // the original's height at our (x, z), from its own grid (bilinear)
  const orig = (x, z) => { const qx = x - fit.tx, qz = z - fit.tz, gx = (c * qx + s * qz + L.W / 2) / F.CELL - F.I0, gz = (-s * qx + c * qz + L.D / 2) / F.CELL - F.J0;
    const i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j, k = j * F.NI + i;
    return ((bytes[k] * (1 - fx) + bytes[k + 1] * fx) * (1 - fz) + (bytes[k + F.NI] * (1 - fx) + bytes[k + F.NI + 1] * fx) * fz) * F.UNIT; };
  const H = (x, z) => G.physics.terrain.heightAt(o.x + x, o.z + z);
  // the floor: the original's ground under 0.8 m, x -8…5, z -28…-13; the ring: over 3 m, x -14…12, z -34…-2, off the rim's sand track (x < -13)
  const floor = [], ring = [];
  for (let z = -34; z <= -2; z += 1) for (let x = -14; x <= 12; x += 1) { const h0 = orig(x, z), e = +(H(x, z) - h0).toFixed(2);
    if (x >= -8 && x <= 5 && z >= -28 && z <= -13 && h0 < 0.8) floor.push([x, z, e]); else if (h0 > 3 && x > -13) ring.push([x, z, e]); }
  const ae = (L) => L.map((q) => Math.abs(q[2])).sort((a, b) => a - b), fe = ae(floor), re = ae(ring);
  // the rim: rays out from the floor's middle (-1.5, -20) to 14 m, every 5°; the highest ground each crosses, ours
  // and the original's (its ways out: the lane to the mask about 0°, the gully about 45°, the south gate about 165°)
  // (a ray whose original top is within 6 m of the rim's sand track or the yacht's lane is left out: those keep their
  //  smoothing, desert.js origGround, so the yacht and the walkers still pass over the south-west rim)
  const KL = await import('/src/game/keshlife.js'), PT = await import('/src/game/desert1812/paths.js'), lane = (x, z) => Math.min(DS.trackDist(x, z, PT.TRACKS.slice(0, 4)), KL.routeDist(x, z));
  const rim = [];
  for (let k = 0; k < 72; k++) { const a = k * Math.PI / 36; let hi = 0, ho = 0, at = null; for (let t = 4; t <= 14; t += 0.25) { const x = -1.5 + Math.sin(a) * t, z = -20 + Math.cos(a) * t, h0 = orig(x, z); hi = Math.max(hi, H(x, z)); if (h0 > ho) { ho = h0; at = [x, z]; } } rim.push([k * 5, +hi.toFixed(2), +ho.toFixed(2), +lane(...at).toFixed(1)]); }
  const rimOff = rim.filter((q) => q[3] >= 6 && Math.abs(q[1] - q[2]) > 1.0), rimLane = rim.filter((q) => q[3] < 6).map((q) => q[0]), rimGapsOurs = rim.filter((q) => q[1] < 2.5).map((q) => q[0]), rimGapsOrig = rim.filter((q) => q[2] < 2.5).map((q) => q[0]);
  const fMean = +(fe.reduce((a, b) => a + b, 0) / fe.length).toFixed(2), rMean = +(re.reduce((a, b) => a + b, 0) / re.length).toFixed(2);
  const paint = { ringW: +D.rockWeight(o.x - 14, o.z - 16).toFixed(2), ringE: +D.rockWeight(o.x + 9, o.z - 20).toFixed(2), ringS: +D.rockWeight(o.x - 5, o.z - 32).toFixed(2), floor: +D.rockWeight(o.x - 3, o.z - 22).toFixed(2), flight: +D.rockWeight(o.x + 2, o.z - 32.5).toFixed(2) };
  return { nF: floor.length, nR: ring.length, fMax: fe[fe.length - 1], fMean, r90: re[Math.floor(re.length * 0.9)], rMean, fWorst: floor.sort((a, b) => Math.abs(b[2]) - Math.abs(a[2])).slice(0, 4), rWorst: ring.sort((a, b) => Math.abs(b[2]) - Math.abs(a[2])).slice(0, 6), rimOff, rimLane, rimGapsOurs, rimGapsOrig, paint };
};
let r = await ev(measure);
m1 = r;
check('1 the crater\'s floor on the original\'s ground: within 0.5 m at every point', r.nF > 60 && r.fMax <= 0.5, { points: r.nF, max: r.fMax, mean: r.fMean, worst: r.fWorst });
check('1 the ring (walls and rim) on the original\'s ground: within 1.2 m at 90 % of its points', r.nR > 150 && r.r90 <= 1.2, { points: r.nR, p90: r.r90, mean: r.rMean, worst: r.rWorst });
check('1 the rim as the original\'s: on 72 rays out from the floor its highest ground within 1.0 m of the original\'s (but where the track or the yacht\'s lane crosses it), open (under 2.5 m) only within 5° of where the original\'s is', r.rimOff.length === 0 && r.rimGapsOurs.every((a) => r.rimGapsOrig.some((b) => Math.abs(((a - b + 540) % 360) - 180) <= 5)), { off: r.rimOff, lane: r.rimLane, ours: r.rimGapsOurs, orig: r.rimGapsOrig });
check('1 the paint: rock on the ring (west, east, south), sand on the floor, cobbles on the flight', r.paint.ringW > 0.8 && r.paint.ringE > 0.8 && r.paint.ringS > 0.8 && r.paint.floor < 0.1 && r.paint.flight < 0.1, r.paint);
r = await ev(async ([STONES, READ]) => { const G = game, D = G.rooms.desert, o = TT.o;
  const P4 = (D.d4?.pieces || []).map((p) => [p.name, p.x, p.z]);
  const stones = STONES.map(([x, z]) => { const q = (D.dp1?.solids || []).map((b) => Math.hypot(b.x - x, b.z - z)).sort((a, b) => a - b)[0]; return +(q ?? 99).toFixed(2); });
  // none of the old cemetery: no long collider over its old south wall's line (x -9.4…-3.0 at z -19.9), no steps
  const oldWall = G.physics.colliders.filter((q) => q.enabled !== false && q.type === 'box' && Math.max(q.hw || 0, q.hd || 0) > 1.2 && q.z - o.z > -20.3 && q.z - o.z < -19.5 && q.x - o.x > -9 && q.x - o.x < -3.4).length;
  const g = (D.dp1Reads || []).find((q) => q.id === 'graves');
  const stops = []; for (const id of ['sc_master', 'sc_pupa', 'sc_pupb', 'sc_pupc']) { const q = G.npcs.find((m) => m.def.id === id); for (const st of q?.def?.rounds?.school || []) { const loc = Math.abs(st.x) < 1000, wx = loc ? st.x + o.x : st.x, wz = loc ? st.z + o.z : st.z, gy = G.physics.groundAt(wx, wz, 40); stops.push([st.id, +(wx - o.x).toFixed(2), +(wz - o.z).toFixed(2), G.physics.blockedAt(wx, wz, gy, 0.35) ? 'BLOCKED' : 'free']); } }
  return { P4, stones, oldWall, steps: !!D.dp1?.stepsTop, route: !!D.dp1?.route, graves: g && +Math.hypot(g.x - o.x - READ.x, g.z - o.z - READ.z).toFixed(2), stops };
}, [CRATER_STONES, CRATER_GRAVES_READ]);
const far = CRATER_ORIG.map(([name, x, z], i) => [name, x, z, r.P4[i] && r.P4[i][0] === name ? +Math.hypot(r.P4[i][1] - x, r.P4[i][2] - z).toFixed(2) : null]);
check('1 the kit\'s crater pieces each within 1.5 m of the original\'s spot; the four stones within 0.3 m of theirs', r.P4.length === 14 && far.every((f) => f[3] != null && f[3] <= 1.5) && r.stones.every((d) => d < 0.3), { far, stones: r.stones });
check('1 none of the old cemetery (its walls, its steps); the original\'s way in; the graves read at the stones', r.oldWall === 0 && !r.steps && r.route && r.graves != null && r.graves < 0.1, { oldWall: r.oldWall, steps: r.steps, route: r.route, graves: r.graves });
check('1 the School group\'s stops all free', r.stops.length >= 11 && r.stops.every((q) => q[3] === 'free'), r.stops);

// ---------------------------------------------------------------- 2 by the keys
r = await ev(() => { const out = {};
  TT.put(1.9, -39.0, 0);
  out.A = TT.walk([[1.9, -35.5], [1.9, -32.0], [1.7, -27.6], [-1.0, -22.5], [-2.66, -13.4], [-2.66, -9.6], [1.0, -7.0], [3.6, -3.4]]); out.Aclear = TT.clear();
  const sd = TT.schoolDoor(); out.door = sd?.room;
  if (sd) { const e = P.enter(sd.room); out.Ain = game.room?.id; const x = game.room?.exits?.find((q) => !q.room || q.to === 'desert'); if (x && game.room.id !== 'desert') { P.through(x.x, x.z); P.settle(); } out.Aout = TT.here(); }
  TT.put(-6.0, -26.6, 0);
  out.B = TT.walk([[-8.3, -26.9], [-10.0, -23.5], [-10.8, -19.0], [-11.0, -15.0], [-10.9, -11.5], [-9.4, -8.9], [-7.4, -6.3], [-5.0, -5.0], [-2.4, -4.6], [0.6, -5.0]]); out.Bclear = TT.clear();
  TT.put(18.0, -18.0, 0);
  out.C = TT.walk([[16.0, -12.0], [14.0, -7.5], [10.0, -8.5], [7.0, -11.0], [4.5, -14.0], [-1.0, -16.0], [-2.66, -13.4], [-2.66, -9.6], [1.0, -7.0], [3.6, -3.4]]); out.Cclear = TT.clear();
  return out; });
check('2 A: from the dunes up the flight, through the south gate, over the floor, through the inner gate, down the lane to the mask, by the keys', r.A.r === 'arrived' && r.Aclear < 0.03, { walk: r.A, clear: r.Aclear });
check('2 A: in at the mask\'s door to the School\'s entrance hall, and out again before it', r.door === 'schoolfoyer' && r.Ain === 'schoolfoyer' && r.Aout?.room === 'desert', { door: r.door, in: r.Ain, out: r.Aout });
check('2 B: the ledge path along the west wall from the floor to the statues\' ledge and down into the lane, by the keys', r.B.r === 'arrived' && r.Bclear < 0.03, { walk: r.B, clear: r.Bclear });
check('2 C: the gully from the east plateau down onto the floor, and on through the inner gate to the mask, by the keys', r.C.r === 'arrived' && r.Cclear < 0.03, { walk: r.C, clear: r.Cclear });
await browser.close();
}

// ---------------------------------------------------------------- 3 old saves
if (PARTS.includes('3')) {
const OLD = { stepsCut: [-12.4, -16.4], duneCut: [-7.0, -11.5], inStone: [-7.14, -18.9] };
const loaded = {};
for (const [k, at] of Object.entries(OLD)) {   // (a fresh browser each)
  await fromSave('base-07-dig.save.json', '', at);
  loaded[k] = await ev(() => ({ ...TT.here(), clear: TT.clear(), slope: TT.slope() }));
  await browser.close();
}
check('3 old saves on the old steps\' cut, the old dune cut and inside a stone: each loads in the desert, clear, on ground he stands on (slope 1.1 or under, the walkable), within 8 m', Object.entries(loaded).every(([k, q]) => q.room === 'desert' && q.clear < 0.03 && q.slope <= 1.1 && Math.hypot(q.x - OLD[k][0], q.z - OLD[k][1]) < 8), loaded);
}

// ---------------------------------------------------------------- 4 ?crater1912=old
if (PARTS.includes('4')) {
await fromSave('base-07-dig.save.json', '&crater1912=old');
let r = await ev(() => { const G = game, D = G.rooms.desert, o = TT.o;
  const oldWall = G.physics.colliders.filter((q) => q.enabled !== false && q.type === 'box' && Math.max(q.hw || 0, q.hd || 0) > 1.2 && q.z - o.z > -20.3 && q.z - o.z < -19.5 && q.x - o.x > -9 && q.x - o.x < -3.4).length;
  return { steps: !!D.dp1?.stepsTop, route: !!D.dp1?.route, oldWall, d4: !!D.d4 }; });
check('4 ?crater1912=old: D4\'s crater (the cemetery\'s walls and steps, no new way in)', r.d4 && r.steps && !r.route && r.oldWall > 0, r);
// (the same measure on D4's crater, for the doc's before and after: info only)
const m0 = measure && m1 ? await ev(measure) : null;
if (m0)
console.log('before/after', JSON.stringify({ before: { floorMax: m0.fMax, floorMean: m0.fMean, ringP90: m0.r90, ringMean: m0.rMean, rimOff: m0.rimOff.length, rimGaps: m0.rimGapsOurs, paint: m0.paint, fWorst: m0.fWorst, rWorst: m0.rWorst }, after: m1 && { floorMax: m1.fMax, floorMean: m1.fMean, ringP90: m1.r90, ringMean: m1.rMean, rimOff: m1.rimOff.length, rimGaps: m1.rimGapsOurs, paint: m1.paint }, origGaps: m0.rimGapsOrig }));
await browser.close();
}
fs.rmSync(TMP, { recursive: true, force: true });
done();
