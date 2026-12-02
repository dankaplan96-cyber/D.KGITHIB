// WALK-298 (a tester, Citadel's park path by the benches: "when the elephant bumped into another one, it started shaking
// fast. Maybe the pathfinder shall react slowly, so that more natural movement results"). A walking resident that comes
// up to another resident — seated on a bench beside its path, standing on it or by its own stop, walking at it or ahead
// of it — steers round them calmly: no heading flipping back and forth, no walk/idle flicker; never inside their body
// (SOLID-NPC), and it still gets past and to its stop (never stuck). Played on the real game, deterministic stepping
// (game.step) with every resident simulated in full; the pairs are Grobos (the widest girth, contactRadius 0.62 m).
// Measured on the walker (and, in the town, on every resident) while another resident is within 3.5 m:
//   rev       reversals of the heading's turning direction (each frame turning faster than 0.15 rad/s)
//   shake     reversals that come within 0.3 s of the one before (a quick back-and-forth: the tester's "shaking fast")
//   swing     with each shake: how far the heading swung, from the turn's far point before to the one before that (deg)
//             (swings: how many shakes swung under 2, 2-5, 5-10, 10 degrees and more)
//   shakeBig    shakes with a swing of SWING degrees or more (a sway of a few degrees as it settles back onto its line counts
//             in shake, not here)
//   back      frames whose step goes against the step of the frame before (the body moving back and forth)
//   flicker   walk/idle clip changes within 0.3 s of the one before
//   gap       the least distance between the two bodies' rims (under 0: overlapping)
//   past      it got to the far end / its stop (within 1.5 m of the slot: by someone, it stands short of it)
// Env: WALK298=old measures ?walk298=old (the behaviour before). FPS=30,60,144 (default 60). TOWN=s of the whole town
// (default 150; 0: none). ONLY / TRACE: regexes on the cases' names (run only these / record them frame by frame to
// TRACE_OUT). Prints JSON per case and a SUM line.
// ISO (logged): the residents are given test stops on the lane, the plaza and the harbour path; the others are taken off
// the street while a case runs.
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
const { check, done } = checker({ info: 'always' });
const OLD = process.env.WALK298 === 'old';
const FPS = (process.env.FPS || '60').split(',').map((f) => (f === 'long' ? 'long' : Number(f)));   // ('long': 60 fps with a 0.12 s frame every 0.5 s)
const TOWN = +(process.env.TOWN ?? 150);
const ONLY = process.env.ONLY || '', TRACE = process.env.TRACE || '', SWING = +(process.env.SWING || 8);
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, OLD ? '?nocine&walk298=old' : '?nocine'); await menu(page, 'new');
await ev(() => { game.hero.hasBall = true; P.settle(); Object.assign(game.flags, { prologueDone: true, intro: true }); game.exitRoom({ x: -42, z: 8, a: 0 }, true, true); game.step(0.5); });
console.log('ISO  mode', OLD ? 'old (?walk298=old)' : 'new (default)', '— flag', JSON.stringify(await ev(() => window.__walk298 && { on: window.__walk298.on })));

const cases = await ev(async ({ FPS, TOWN, ONLY, TRACE, SWING }) => {
  const { strollPace } = await import('/src/game/walkers.js');
  const G = game, W = G.walkers, Pk = G.physics;
  const CIT = () => W.res.filter((r) => r.stops.length && Math.abs(r.stops[0].x) < 300);
  const R = (id) => CIT().find((r) => r.def.id === id);
  const A = R('tobb'), B = R('brix');   // (both Grobos: Tobb in his plum smock, Brix)
  const benchStop = B.stops.find((s) => s.id === 'brix_lane');
  let uid = 0;   // (a leg from a stop's slot is planned once a session, by the stops' ids: each case's stops are its own)
  const stand = (id, x, z, a, dur = [300, 300]) => ({ id: id + '_' + (++uid), x, z, a, act: 'stand', dur });
  // put r at stop s0 (a moment's wait) with s1 next; speed sp
  const mk = (r, s0, s1, sp) => { r.inside = false; r.away = null; r.setPresent(true); r.engaged = false; r.held = false; r.yieldT = 0; r.hold = 0;
    r.stops = s1 ? [s0, s1] : [s0]; r.ri = 0; r.slotAt(s0); r.arrived(s0, true); r.tmr = s1 ? 0.05 : 1e6; r.carrySet(null); r.speed = sp; r.passSides?.clear(); r.wk = null; r.gait = 0; r.vel = 0; };
  // one body's motion, frame by frame
  const track = (r) => ({ r, a: r.angle, w: 0, wt: -9, x: r.pos.x, z: r.pos.z, dx: 0, dz: 0, an: r.rig.anim, at: -9, rev: 0, shake: 0, shakeBig: 0, swH: [0, 0, 0, 0], u: 0, e: 0, eP: 0, back: 0, flicker: 0, tog: 0, near: 0, maxTurn: 0, shakeAt: [] });
  const upd = (q, dt, t, near) => {
    const r = q.r, da = Math.atan2(Math.sin(r.angle - q.a), Math.cos(r.angle - q.a)), w = da / dt, dx = r.pos.x - q.x, dz = r.pos.z - q.z;
    // (the heading unwrapped, and the far point of the turn under way: a reversal swings from one far point to the next)
    q.u += da; const rv = Math.abs(w) > 0.15 && Math.abs(q.w) > 0.15 && Math.sign(w) !== Math.sign(q.w), sw = Math.abs(q.e - q.eP) * 180 / Math.PI;
    if (rv) { q.eP = q.e; q.e = q.u; } else if (q.w > 0 ? q.u > q.e : q.u < q.e) q.e = q.u;
    if (near) {
      q.near += dt; q.maxTurn = Math.max(q.maxTurn, Math.abs(w));
      if (Math.abs(w) > 0.15 && Math.abs(q.w) > 0.15 && Math.sign(w) !== Math.sign(q.w)) { q.rev++;
        if (t - q.wt < 0.3) { q.shake++; if (sw >= SWING) q.shakeBig++; q.swH[sw < 2 ? 0 : sw < 5 ? 1 : sw < 10 ? 2 : 3]++; if (q.shakeAt.length < 8) q.shakeAt.push([+t.toFixed(2), +r.pos.x.toFixed(1), +r.pos.z.toFixed(1), +sw.toFixed(1)]); } q.wt = t; }
      if (dx * q.dx + dz * q.dz < -1e-7) q.back++;
      if (r.rig.anim !== q.an && (r.rig.anim === 'walk' || q.an === 'walk')) { q.tog++; if (t - q.at < 0.3) q.flicker++; q.at = t; }
    }
    if (Math.abs(w) > 0.15) q.w = w;
    q.a = r.angle; q.x = r.pos.x; q.z = r.pos.z; q.dx = dx; q.dz = dz; q.an = r.rig.anim;
  };
  const run = (c, fps) => {
    const dt0 = fps === 'long' ? 1 / 60 : 1 / fps, DT = (i) => (fps === 'long' && i % 30 === 29 ? 0.12 : dt0);
    W.force = 0;
    for (const r of CIT()) r.away = 'test';
    G.hero.pos.set(c.hero.x, Pk.groundAt(c.hero.x, c.hero.z, 30), c.hero.z); G.hero.sync();
    const sA = A.speed, sB = B.speed;
    c.setup();
    W.debug = !!c.trace;
    G.step(0.2, dt0);
    const O = c.other ? R(c.other) : B, sO = O.speed;
    const q = track(A), end = c.end, trace = [];
    let gap = 1e9, past = false, tEnd = 0, post = 0;
    for (let t = 0, i = 0, dt = DT(0); t < c.T + post; t += dt, dt = DT(++i)) {
      G.step(dt, dt);
      const d = Math.hypot(A.pos.x - O.pos.x, A.pos.z - O.pos.z);
      gap = Math.min(gap, d - (A.bodyR + O.bodyR));
      upd(q, dt, t, d < 3.5);
      if (c.trace) trace.push([+t.toFixed(3), +A.pos.x.toFixed(3), +A.pos.z.toFixed(3), +A.angle.toFixed(3), A.rig.anim, +d.toFixed(2), +O.pos.x.toFixed(3), +O.pos.z.toFixed(3), O.st, A.st, A.dbg && { ...A.dbg }]);
      // (at the far end / its stop: watched 4 s more — it stands there, still clear of the other, still calm)
      if (!past && A.st !== 'walk' && A.st !== 'plan' && Math.hypot(A.pos.x - end.x, A.pos.z - end.z) < 1.5) { past = true; tEnd = +t.toFixed(2); post = t + 4 - c.T; }
    }
    A.speed = sA; B.speed = sB; O.speed = sO;
    const out = { name: c.name, fps, past, t: tEnd, near: +q.near.toFixed(2), rev: q.rev, shake: q.shake, shakeBig: q.shakeBig, swings: q.swH, back: q.back, flicker: q.flicker, toggles: q.tog, gap: +gap.toFixed(3), maxTurn: +q.maxTurn.toFixed(1), shakeAt: q.shakeAt, log: A.log.slice(-3) };
    if (c.trace) out.trace = trace;
    for (const r of CIT()) r.away = null; W.force = null; W.debug = false;
    return out;
  };
  const list = [];
  // 1. past a Grobo seated on the lane's bench (Brix's own), on the path in front of it, at a few offsets from the seat
  { const s = benchStop, sa = s.seat.a, fx = Math.sin(sa), fz = Math.cos(sa), px = fz, pz = -fx;
    for (const L of [0.6, 0.9, 1.3]) {
      const cx = s.seat.x + fx * L, cz = s.seat.z + fz * L;
      list.push({ name: `seated L=${L}`, hero: { x: s.seat.x + fx * 8, z: s.seat.z + fz * 8 }, T: 25, end: { x: cx + px * 6, z: cz + pz * 6 },
        setup: () => { mk(B, s, null, 0.8); mk(A, stand('wa0', cx - px * 6, cz - pz * 6, Math.atan2(px, pz), [0.05, 0.05]), stand('wa1', cx + px * 6, cz + pz * 6, 0, [30, 40]), 1.0); } });
    } }
  // 1b. Tobb's own leg up the lane (the stall to the plaza's back), past Brix seated on the lane's bench, standing at its
  //     slot (one whose bench is taken stands by it), and walking his own leg down the lane at Tobb
  { const T0 = A.stops.find((q) => q.id === 'tobb_stall'), T1 = A.stops.find((q) => q.id === 'tobb_back'), s = benchStop;
    const B2 = B.stops.find((q) => q.id === 'brix_lane2'), BE = B.stops.find((q) => q.id === 'brix_benchE');
    const leg = () => mk(A, { ...T0, id: 'tl0_' + (++uid), dur: [0.05, 0.05], act: 'stand', carry: undefined }, { ...T1, id: 'tl1_' + (++uid), dur: [30, 40] }, strollPace(1.0));
    list.push({ name: 'lane: past seated', hero: { x: s.x + 6, z: s.z }, T: 60, end: T1, setup: () => { mk(B, s, null, 0.8); leg(); } });
    list.push({ name: 'lane: past one at the bench', hero: { x: s.x + 6, z: s.z }, T: 60, end: T1, setup: () => { mk(B, { ...s, seat: null, id: 'bs_' + (++uid) }, null, 0.8); leg(); } });
    for (const w of [0, 6, 12]) list.push({ name: `lane: head on (Brix leaves ${w}s later)`, hero: { x: s.x + 6, z: s.z }, T: 60, end: T1,
      setup: () => { mk(B, { ...B2, seat: null, id: 'b2_' + (++uid), dur: [0.05, 0.05] }, { ...BE, seat: null, id: 'be_' + (++uid), dur: [300, 300] }, strollPace(0.8)); B.tmr = w; leg(); } });
    // 1c. its stop beside someone: Brix standing 1.3–2.2 m from Tobb's slot at the plaza's back (a Grobo's reach is 2.7 m)
    for (const k of [1.3, 1.7, 2.2]) list.push({ name: `slot: someone ${k} m from it`, hero: { x: T1.x + 6, z: T1.z - 4 }, T: 60, end: T1,
      setup: () => { mk(B, stand('bk', T1.x - k * 0.8, T1.z - k * 0.6, 0), null, 0.8); leg(); } });
  }
  // 1d. the tester's picture: its stop is a bench a Grobo already sits on (the bench is taken: it stands by it, at the slot
  //     in front of the sitter), and the town's own two stops 1.6 m apart: Marda reading the plaza's sign, Tobb's breather
  { const s = benchStop, sa = s.seat.a, px = Math.cos(sa), pz = -Math.sin(sa);
    list.push({ name: 'bench taken: its stop is the bench a Grobo sits on', hero: { x: s.x + Math.sin(sa) * 7, z: s.z + Math.cos(sa) * 7 }, T: 40, end: s,
      setup: () => { mk(B, s, null, 0.8); mk(A, stand('wt0', s.x + px * 7, s.z + pz * 7, 0, [0.05, 0.05]), { ...s, id: 'wt1_' + (++uid), dur: [30, 40] }, strollPace(1.0)); } });
    const M = R('marda'), MS = M.stops.find((q) => q.id === 'marda_sign'), T0 = A.stops.find((q) => q.id === 'tobb_stall'), T1 = A.stops.find((q) => q.id === 'tobb_back');
    if (MS && T1) list.push({ name: 'real stops: Marda at the sign, Tobb to his breather', other: 'marda', hero: { x: T1.x + 6, z: T1.z - 4 }, T: 60, end: T1,
      setup: () => { const sM = M.speed; mk(M, { ...MS, id: 'ms_' + (++uid) }, null, sM); mk(A, { ...T0, id: 'tm0_' + (++uid), dur: [0.05, 0.05], act: 'stand', carry: undefined }, { ...T1, id: 'tm1_' + (++uid), dur: [30, 40] }, strollPace(1.0)); } });
  }
  // 2. a Grobo standing on the harbour path, the walker's line passing it at an offset
  for (const L of [0, 0.4, 0.9]) list.push({ name: `standing L=${L}`, hero: { x: -70, z: 20 }, T: 30, end: { x: -84, z: 36 },
    setup: () => { mk(B, stand('wb', -72, 36 + L, 1.57), null, 0.8); mk(A, stand('wa0', -62, 36, -1.57, [0.05, 0.05]), stand('wa1', -84, 36, 0, [30, 40]), 1.0); } });
  // 3. two Grobos walking at each other on one line, and off it a little
  for (const L of [0, 0.3]) list.push({ name: `headon L=${L}`, hero: { x: -70, z: 20 }, T: 40, end: { x: -84, z: 36 },
    setup: () => { mk(B, stand('wb0', -84, 36 + L, 1.57, [0.05, 0.05]), stand('wb1', -60, 36 + L, 0, [30, 40]), 0.8); mk(A, stand('wa0', -60, 36, -1.57, [0.05, 0.05]), stand('wa1', -84, 36, 0, [30, 40]), 1.0); } });
  // 4. catching up with a slower Grobo walking the same way ahead of it
  list.push({ name: 'overtake', hero: { x: -70, z: 20 }, T: 50, end: { x: -86, z: 36 },
    setup: () => { mk(B, stand('wb0', -64, 36, -1.57, [0.05, 0.05]), stand('wb1', -96, 36, 0, [30, 40]), 0.55); mk(A, stand('wa0', -60, 36, -1.57, [0.05, 0.05]), stand('wa1', -86, 36, 0, [30, 40]), 1.2); } });
  // 5. crossing paths at a right angle
  list.push({ name: 'crossing', hero: { x: -70, z: 20 }, T: 40, end: { x: -82, z: 36 },
    setup: () => { mk(B, stand('wb0', -72, 31.5, 0, [0.05, 0.05]), stand('wb1', -72, 41, 0, [30, 40]), 0.8); mk(A, stand('wa0', -62, 36, -1.57, [0.05, 0.05]), stand('wa1', -82, 36, 0, [30, 40]), 1.0); } });
  // 6. the town itself: every Citadel resident on its own round for TOWN s, all simulated in full; every one measured while
  //    another resident is within 3.5 m of it (the worst listed: who, near whom, where)
  const town = (fps, T) => {
    const dt0 = fps === 'long' ? 1 / 60 : 1 / fps, DT = (i) => (fps === 'long' && i % 30 === 29 ? 0.12 : dt0); W.force = 0;
    for (const r of CIT()) { r.away = null; r.passSides?.clear(); }
    G.hero.pos.set(-42, Pk.groundAt(-42, 8, 30), 8); G.hero.sync();
    const all = CIT(), qs = all.map(track); let gap = 1e9, gapAt = null;
    for (let t = 0, i = 0, dt = DT(0); t < T; t += dt, dt = DT(++i)) {
      G.step(dt, dt);
      for (const q of qs) {
        const r = q.r; let near = false;
        if (!r.inside) for (const b of all) { if (b === r || b.inside) continue; const d = Math.hypot(b.pos.x - r.pos.x, b.pos.z - r.pos.z); if (d < 3.5) near = true; if (d - (r.bodyR + b.bodyR) < gap) { gap = d - (r.bodyR + b.bodyR); gapAt = [r.def.id, b.def.id, r.st, b.st]; } }
        upd(q, dt, t, near);
      }
    }
    W.force = null;
    const S = (k) => qs.reduce((s, q) => s + q[k], 0);
    const worst = qs.filter((q) => q.shake + q.flicker + q.back > 0).sort((a, b) => (b.shake + b.flicker + b.back) - (a.shake + a.flicker + a.back)).slice(0, 6).map((q) => ({ id: q.r.def.id, shake: q.shake, shakeBig: q.shakeBig, rev: q.rev, back: q.back, flicker: q.flicker, near: +q.near.toFixed(1), at: q.shakeAt.slice(0, 4) }));
    return { name: 'town ' + T + 's', fps, past: true, near: +S('near').toFixed(1), rev: S('rev'), shake: S('shake'), shakeBig: S('shakeBig'), back: S('back'), flicker: S('flicker'), toggles: S('tog'), gap: +gap.toFixed(3), gapAt, worst };
  };
  const out = [];
  for (const fps of FPS) for (const c of list) { if (ONLY && !new RegExp(ONLY).test(c.name)) continue; c.trace = !!TRACE && new RegExp(TRACE).test(c.name); out.push(run(c, fps)); }
  if (TOWN && (!ONLY || /town/.test(ONLY))) for (const fps of FPS) out.push(town(fps, TOWN));
  return out;
}, { FPS, TOWN, ONLY, TRACE, SWING });
if (process.env.TRACE_OUT) fs.writeFileSync(process.env.TRACE_OUT, JSON.stringify(cases.filter((c) => c.trace).map((c) => ({ name: c.name, fps: c.fps, trace: c.trace }))));
const sum = { rev: 0, shake: 0, shakeBig: 0, back: 0, flicker: 0, near: 0 };
for (const c of cases) {
  const { trace, ...cc } = c; console.log('CASE', JSON.stringify(cc));
  if (/^town/.test(c.name)) continue;
  for (const k of Object.keys(sum)) sum[k] += c[k];
}
sum.shakePerMin = +(sum.shake / Math.max(sum.near, 1) * 60).toFixed(1); sum.near = +sum.near.toFixed(1);
console.log('SUM (the scripted cases)', JSON.stringify(sum));
if (!OLD) {
  const sc = cases.filter((c) => !/^town/.test(c.name)), tw = cases.filter((c) => /^town/.test(c.name));
  check('WALK-298: every walker gets past and to its stop (never stuck)', sc.every((c) => c.past), sc.filter((c) => !c.past).map((c) => [c.name, c.fps, c.log]));
  check('WALK-298: never inside the other body (SOLID-NPC: rim gap >= -0.01 m), the town too', cases.every((c) => c.gap >= -0.01), cases.map((c) => [c.name, c.fps, c.gap, c.gapAt]));
  check('WALK-298: no shaking — no quick heading back-and-forth that swings ' + SWING + ' degrees or more (none in any case; the reported shake swung 10 degrees and more)', sc.every((c) => c.shakeBig === 0), sc.map((c) => [c.name, c.fps, c.shakeBig, c.shake, c.shakeAt]));
  check('WALK-298: no walk/idle flicker (none within 0.3 s of another, any case)', sc.every((c) => c.flicker === 0), sc.map((c) => [c.name, c.fps, c.flicker]));
  if (tw.length) check('WALK-298: the town: quick heading back-and-forth near others under 1 a minute', tw.every((c) => c.shake / Math.max(c.near, 1) * 60 < 1), tw.map((c) => [c.fps, c.shake, c.near, c.worst]));
}
await browser.close();
done();
