// ROOMS-161d (ORDER-161 step 4; src/game/rooms161d.js): the next batch of LBA2's rooms at their size. Short, by the
// game's own movement (the player harness steers with the keys). For each room:
//   in from outside (or from the room before it) by its door, on its floor; its size (LBA2's, REF-160: the box of its
//   floors); walked around (the corners, behind the pieces, up its steps, the middle); its person, its puzzle or its
//   quest pieces still answer; out by every door and back in; old saves made in the old room (its spawn, its middle)
//   load on the floor
// then ?rooms161=old: each room is the old one again (its size, its doors)
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const HELP = () => {
  const G = game;
  window.RC = {
    onFloor: () => { const h = G.hero, R = G.room; return !!R && G.onRoomFloor(R, { x: h.pos.x, z: h.pos.z }) && Math.abs(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 1)) < 0.6; },
    go: (dx, dz) => { const c = G.room.center, r = P.go(c.x + dx, c.z + dz, { tol: 0.5, maxT: 60 }); P.settle(); const d = Math.hypot(G.hero.pos.x - c.x - dx, G.hero.pos.z - c.z - dz); const h = G.hero; return { to: [dx, dz], r: r.r, d: +d.toFixed(2), at: [+(h.pos.x - c.x).toFixed(2), +(h.pos.z - c.z).toFixed(2)], y: +h.pos.y.toFixed(2), ok: d < 0.9 && !!G.room?.id && RC.onFloor() }; },
    around: (spots) => spots.map(([x, z]) => RC.go(x, z)),
    // the box of the room's floors (an L or a hall with its passage: every R.bounds box), room metres
    size: () => { const bs = [].concat(G.room.bounds || []); if (!bs.length) return null; const x0 = Math.min(...bs.map((b) => b.x0)), x1 = Math.max(...bs.map((b) => b.x1)), z0 = Math.min(...bs.map((b) => b.z0)), z1 = Math.max(...bs.map((b) => b.z1)); return { w: +(x1 - x0).toFixed(2), d: +(z1 - z0).toFixed(2), boxes: bs.length }; },
    // outside, a few metres from the room's door on its free side (a room under a room: in that room), then in by it
    outside: (rid, region, via) => {
      if (via) { if (G.room?.id !== via) { RC.outside(via, region); P.enter(via); } return { r: G.room?.id === via ? 'out' : 'not in ' + via, here: P.here() }; }
      if (region !== 'citadel') G.regions?.ensure?.(region, 'test');
      const d = G.story.doors().find((q) => q.room === rid && (q.region || 'citadel') === region);
      if (!d) return { r: 'no door' };
      const free = (x, z) => { const y = G.physics.groundAt(x, z, 50); return !G.physics.blockedAt?.(x, z, y + 0.3, 0.4); };
      let at = null;
      for (const r of [2.6, 3.4, 2.0]) for (let i = 0; i < 8 && !at; i++) { const a = i * Math.PI / 4, x = d.x + Math.sin(a) * r, z = d.z + Math.cos(a) * r; if (free(x, z)) at = { x, z, a: a + Math.PI }; }
      if (!at) at = { x: d.x + 2.6, z: d.z, a: -Math.PI / 2 };
      if (region === 'citadel') { if (G.room) G.exitRoom(at, true, true); else P.go(at.x, at.z, { tol: 0.4 }); } else G.enterRoom(region, at, true);
      G.step(0.5); P.settle();
      return { r: 'out', here: P.here() };
    },
    enter: (rid, region, via) => { const o = RC.outside(rid, region, via); const e = P.enter(rid); return { o: o.r, r: e.r, room: G.room?.id, on: RC.onFloor() }; },
    // every way out of the room: through it, then back in by P.enter
    ways: (rid, region, via) => G.room.exits.map((e0) => { const c = G.room.center, ex = { to: e0.room || e0.to, at: [+(e0.x - c.x).toFixed(2), +(e0.z - c.z).toFixed(2)] }; const o = P.through(e0.x, e0.z); const out = P.here(); const back = P.enter(rid); if (P.here() !== rid) RC.enter(rid, region, via); return { ...ex, r: o.r, out, back: back.r, in: G.room?.id === rid && RC.onFloor() }; }),
    talk: (id) => { const n = P.npc(id); if (!n?.present) return { r: 'absent', id }; const t = P.talk(id); const st = G.state; if (st === 'shop') P.tap('Escape', 0.1); P.settle(); return { r: t.r, state: t.state, st, lines: t.lines }; },
    load: (room, x, z) => { G.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); s.room = room; s.hero.x = x; s.hero.z = z; delete s.hero.floor; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle(); const h = G.hero; return { room: G.room?.id, x: +h.pos.x.toFixed(2), z: +h.pos.z.toFixed(2), on: RC.onFloor() }; },
    centre: (rid) => { G.regions.ensure(rid, 'test'); const c = G.regions.centreOf(rid); return { x: c.x, z: c.z }; },
  };
};
// (the neighbour's door opens once the prologue is done: nbrhouse.js nbrhouseDoors)
const boot = async (q) => { await open(page, '?nocine' + q); await menu(page, 'new'); await ev(() => { game.step(0.2); P.settle(); const s = game.room?.searches?.[0]; if (s) P.use(s.x, s.z); const e = game.room?.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); game.flags.prologueDone = true; }); await ev(HELP); };

// each room: its region (and the room it is reached through), LBA2's size (W × D, ±0.3 m), spots to walk to, its
// person, a check of its own pieces, and the old room's spawn and middle (room metres) for the old saves
const ROOMS = [
  { id: 'nbrhouse', region: 'citadel', W: 11.3, D: 13.0, keeper: 'hedda',
    walk: [[3.6, 0.1], [-3.6, -2.4], [-1.8, -5.0], [3.2, -5.2], [3.8, -2.6], [-3.4, 5.6], [-4.6, 1.5], [0.6, 4.8], [-0.4, 1.4], [2.8, 5.4]],
    // (her spot at the stove, S9's kitchen block; she is on her round about the room, on its floor)
    extra: () => { const R = game.room, c = R.center, s = R.npcSpots?.neighbour, n = P.npc('hedda'); return { spot: !!s && Math.hypot(s.x - c.x - 4.2, s.z - c.z + 3.5) < 0.2, hedda: !!n?.present && game.onRoomFloor(R, { x: n.pos.x, z: n.pos.z }) }; },
    old: [[-3.1, 3.75], [0.5, 0.5]] },
  { id: 'nellhouse', region: 'citadel', W: 11.3, D: 13.0, keeper: 'wim',
    walk: [[2.3, 5.0], [-1.15, -5.0], [-4.6, -5.4], [-4.4, -1.4], [-4.2, 5.6], [-0.8, 5.4], [3.9, -4.9], [4.1, 5.6], [3.2, 0.9], [-1.6, 1.6]],
    // (Nell's spot at her bench, S7's north wall; Wim on his round about the room, inside it: at the bench, the parts, a chair)
    extra: () => { const R = game.room, c = R.center, s = R.npcSpots?.nell, n = P.npc('wim'); return { spot: !!s && Math.hypot(s.x - c.x + 1.15, s.z - c.z + 5.05) < 0.2, wim: !n?.present || (Math.abs(n.pos.x - c.x) < 5.4 && Math.abs(n.pos.z - c.z) < 6.25), at: n?.pos ? [+(n.pos.x - c.x).toFixed(2), +(n.pos.z - c.z).toFixed(2)] : 'none' }; },
    old: [[-3.1, 4.13], [0.5, 0.5]] },
  { id: 'schoolpractice', region: 'desert', via: 'schoolfoyer', W: 13.9, D: 14.8,
    walk: [[0.3, -0.75], [-5.6, -5.4], [-1.2, -6.4], [2.6, -5.2], [5.6, -5.4], [-5.4, 1.6], [-4.3, 5.0], [0.0, 6.4], [5.6, 5.6], [5.4, 2.0], [-2.8, -1.2]],
    // (the puzzle: from the dais's star the ball breaks the three clay targets, the lever by the door sets them up
    //  again; the tallies are read from beside the west bench; the pupil, at school hours, inside the room)
    extra: () => {
      const G = game, R = G.room, c = R.center, Pr = R.practice, o = {};
      P.go(Pr.line.x, Pr.line.z, { tol: 0.3 }); P.settle(); o.onDais = G.hero.pos.y > 0.3;
      for (const T of Pr.targets) { P.throwAt(T.x, T.z); P.settle(); }
      o.broken3 = Pr.broken() === 3;
      P.go(Pr.lever.x - 0.9, Pr.lever.z, { tol: 0.3 }); P.settle(); P.use(Pr.lever.x, Pr.lever.z); for (let i = 0; i < 90 && G.state === 'dialog'; i++) { G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle();
      o.leverUp = Pr.broken() === 0;
      o.tally = !!Pr.tally && Math.hypot(Pr.tally.x - c.x + 5.95, Pr.tally.z - c.z + 3.1) < 0.2;
      const n = P.npc('pl_pupil'); o.pupil = !n?.present || (Math.abs(n.pos.x - c.x) < 6.6 && Math.abs(n.pos.z - c.z) < 7.0);
      return o;
    },
    old: [[3, 3], [0, 0]] },
  { id: 'cellar', region: 'citadel', via: 'house', W: 16.5, D: 19.1,
    walk: [[-5.2, 6.45], [-7.4, -8.6], [-6.6, -1.3], [-1.0, -8.4], [7.2, -5.0], [2.0, -4.5], [-6.6, 4.6], [-1.2, 7.4], [0.3, 8.6], [-3.6, -0.4], [0.6, 5.4]],
    // (the training corner answers the ball; the givers, the story's three places are the room's; the stairs climb)
    extra: () => {
      const G = game, R = G.room, c = R.center, o = {};
      o.targets = R.ballTargets.length >= 2 && typeof R.meleeHit === 'function';
      o.givers = ['barrel', 'crates'].every((id) => R.givers.some((g) => g.id === id));
      const S = R.spots161; o.spots = !!S?.cellarNook && !!S?.boards && !!S?.tin;
      // the story's places are clear to reach: free floor a step in front of each
      o.reach = !!S && [[S.cellarNook.x + 0.8, S.cellarNook.z], [S.boards.x, S.boards.z + 0.9], [S.tin.x, S.tin.z]].every(([x, z]) => G.onRoomFloor(R, { x: c.x + x, z: c.z + z }));
      o.stairs = G.physics.groundAt(c.x - 7.5, c.z + 6.45, 5) > 1.0 && G.physics.groundAt(c.x - 5.7, c.z + 6.45, 5) < 0.45;
      return o;
    },
    old: [[-1.8, 3.55], [0, 0]] },
  // (the hall's width is S21's 14.8 m to its walls' outsides as drawn in REF-160's box; the 16.5 there counts the strip
  //  outside its east wall)
  { id: 'wtent', region: 'citadel', W: 14.8, D: 22.6, keeper: 'bersimon',
    walk: [[3.1, 13.6], [3.1, 8.2], [-0.6, -2.8], [-6.4, -3.6], [-0.6, -4.3], [5.8, -6.2], [6.6, 6.2], [-6.2, 4.3], [-4.5, 1.0], [0.3, 4.0], [-5.6, -5.0]],
    // (the trapdoor opens the way to the sewers and shuts it again; Bersimon's spot is free floor)
    extra: () => {
      const G = game, R = G.room, c = R.center, o = {};
      R.trap.setOpen(true); o.trapOpens = R.exits.some((e) => e.room === 'sewer') && G.onRoomFloor(R, R.entries.sewer);
      R.trap.setOpen(false); o.trapShuts = !R.exits.some((e) => e.room === 'sewer');
      const b = R.npcSpots?.bersimon; o.bersimonSpot = !!b && G.onRoomFloor(R, b);
      o.giver = R.givers.some((gv) => gv.id === 'wt_shelf');
      return o;
    },
    old: [[-5, -2.95], [0.2, -2.15]] },
];

const ONLY = process.env.ROOMS ? new Set(process.env.ROOMS.split(',')) : null;   // (ROOMS=a,b: only those)
await boot('');
for (const R of ROOMS) {
  if (ONLY && !ONLY.has(R.id)) continue;
  let r = await ev(([id, reg, via]) => RC.enter(id, reg, via), [R.id, R.region, R.via]);
  check(`${R.id}: in from outside by its door, on its floor`, r.room === R.id && r.on, r);
  if (r.room !== R.id) continue;
  r = await ev(() => ({ size: RC.size(), exits: game.room.exits.map((e) => e.room || e.to) }));
  check(`${R.id}: LBA2's size (${R.W} × ${R.D} m)`, r.size && Math.abs(r.size.w - R.W) < 0.3 && Math.abs(r.size.d - R.D) < 0.3, r);
  r = await ev((s) => RC.around(s), R.walk);
  check(`${R.id}: walked around (corners, behind the pieces, the middle)`, r.every((s) => s.ok), r);
  if (R.extra) { r = await ev(R.extra); check(`${R.id}: its own pieces answer (${Object.keys(r).join(', ')})`, Object.values(r).every(Boolean), r); }
  if (R.keeper) {
    r = await ev((id) => RC.talk(id), R.keeper);
    check(`${R.id}: ${R.keeper} is there and answers`, r.r === 'talked', r);
  }
  r = await ev(([id, reg, via]) => RC.ways(id, reg, via), [R.id, R.region, R.via]);
  check(`${R.id}: every door out and back in (${r.map((w) => w.to).join(', ')})`, r.length >= 1 && r.every((w) => w.out !== R.id && w.in), r);
  const c = await ev((id) => RC.centre(id), R.id);
  for (const [x, z] of R.old) {
    r = await ev(([id, x, z]) => RC.load(id, x, z), [R.id, c.x + x, c.z + z]);
    check(`${R.id}: an old save at the old room's (${x}, ${z}) loads on the floor`, r.room === R.id && r.on, r);
  }
}
await browser.close();

// ---------------------------------------------------------------- ?rooms161=old
({ browser, page } = await launch());
await boot('&rooms161=old');
const OLD = { nbrhouse: [9.0, 10.25, 1], nellhouse: [9.0, 10.25, 1], schoolpractice: [10.0, 9.0, 1], cellar: [11.0, 9.0, 1], wtent: [13.0, 9.5, 1] };
for (const R of ROOMS) {
  if (ONLY && !ONLY.has(R.id)) continue;
  const r = await ev(([id, reg, via]) => { const e = RC.enter(id, reg, via); return { ...e, size: RC.size(), exits: game.room?.exits.length }; }, [R.id, R.region, R.via]);
  const [w, d, n] = OLD[R.id];
  check(`?rooms161=old: ${R.id} is the old room (${w} × ${d} m, ${n} door${n > 1 ? 's' : ''})`, r.room === R.id && r.size && Math.abs(r.size.w - w) < 0.15 && Math.abs(r.size.d - d) < 0.15 && r.exits === n, r);
}
await browser.close();
done();
