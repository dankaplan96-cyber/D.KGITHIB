// ROOMS-161g (ORDER-161 step 4; src/game/rooms161g.js): Twinsen's house (and the next rooms) at LBA2's size. Short, by
// the game's own movement (the player harness steers with the keys). For the house:
//   a new game starts in it with the opening's objective; the cupboard gives the ball; the story's places are where they
//   were (the table, the sink, Zoé's, Arthur's and Twinsen's spots), the family's corners moved with their rooms; in
//   from outside by its door;
//   its size (LBA2's, REF-160: the box of its floor); walked through all four rooms by their doorways; out by every door
//   (the front door, the stairs to the cellar) and back in; old saves made in the old house load on the floor
// then ?rooms161=old: the house is the old one again (its size, its doors)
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
    size: () => { const bs = [].concat(G.room.bounds || []); if (!bs.length) return null; const x0 = Math.min(...bs.map((b) => b.x0)), x1 = Math.max(...bs.map((b) => b.x1)), z0 = Math.min(...bs.map((b) => b.z0)), z1 = Math.max(...bs.map((b) => b.z1)); return { w: +(x1 - x0).toFixed(2), d: +(z1 - z0).toFixed(2), boxes: bs.length }; },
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
    ways: (rid, region, via) => G.room.exits.map((e0) => { const c = G.room.center, ex = { to: e0.room || e0.to, at: [+(e0.x - c.x).toFixed(2), +(e0.z - c.z).toFixed(2)] }; const o = P.through(e0.x, e0.z); const out = P.here(); const back = P.enter(rid); if (P.here() !== rid) RC.enter(rid, region, via); return { ...ex, r: o.r, out, back: back.r, in: G.room?.id === rid && RC.onFloor() }; }),
    load: (room, x, z) => { G.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); s.room = room; s.hero.x = x; s.hero.z = z; delete s.hero.floor; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle(); const h = G.hero; return { room: G.room?.id, x: +h.pos.x.toFixed(2), z: +h.pos.z.toFixed(2), on: RC.onFloor() }; },
    centre: (rid) => { G.regions.ensure(rid, 'test'); const c = G.regions.centreOf(rid); return { x: c.x, z: c.z }; },
  };
};
// a new game (the opening skipped): where it starts, its objective; then the cupboard, out of the door, the prologue done
const start = async (q) => {
  await open(page, '?nocine' + q); await menu(page, 'new');
  const s = await ev(() => { game.step(0.2); P.settle(); const R = game.room; return { room: R?.id, state: game.state, chapter: game.flags.chapterKey, obj: String(game.story?.objective?.() || '').replace(/<[^>]+>/g, ' ').slice(0, 120), shown: /cupboard/i.test(document.body.innerText), ball: !!game.hero.hasBall }; });
  const b = await ev(() => { const s = game.room?.searches?.find((x) => x.id === 'cupboard'); if (s) P.use(s.x, s.z); for (let i = 0; i < 120 && game.state !== 'play'; i++) { game.input.taps.add('KeyE'); game.step(1 / 30); } P.settle(); return { ball: !!game.hero.hasBall, state: game.state }; });
  await ev(() => { const e = game.room?.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); game.flags.prologueDone = true; });
  await ev(HELP);
  return { start: s, cupboard: b };
};

const HOUSE = { id: 'house', region: 'citadel', W: 23.0, D: 17.4,
  // through the four rooms by their doorways: the hall, into the family room (its east part, the hearth), the kitchen,
  // the bedroom (its new south part), Arthur's room, back into the hall by his door, the front door
  walk: [[2.4, 12.6], [6.6, 12.8], [5.0, 9.5], [1.7, 7.0], [1.7, 4.6], [6.8, 1.5], [5.3, 0.6], [2.6, 4.3], [-1.6, -0.8], [-3.6, 1.0], [-5.6, 1.0], [-6.0, -1.0], [-11.3, 1.8],
    [-9.0, 3.2], [-9.0, 4.9], [-9.0, 6.9], [-9.6, 9.8], [-11.0, 13.0], [-6.5, 8.0], [-5.6, 7.4], [-3.4, 7.4], [-0.8, 9.6], [1.2, 12.3]],
  extra: () => {
    const G = game, R = G.room, c = R.center, o = {}, L = (p) => [+(p.x - c.x).toFixed(2), +(p.z - c.z).toFixed(2)], near = (p, x, z) => Math.hypot(p.x - c.x - x, p.z - c.z - z) < 0.05;
    // the opening's stage where it stood (interiors.js's numbers): the table, the sink's spout, the cupboard, the spots
    o.stage = near(R.table, -0.45, 0.55) && near(R.kitchen.spout, -2.3, -3.23) && near(R.cupboard, -4.16, -1.6) && near(R.npcSpots.zoe, -2.32, -2.62) && near(R.npcSpots.arthur, 2.15, 2.15) && near(R.npcSpots.twinsen, -0.45, -0.25);
    o.stageAt = { table: L(R.table), spout: L(R.kitchen.spout), cupboard: L(R.cupboard) };
    // the family's corners (homelife.js): Zoé's desk where it was, the south rooms' ones moved 2.4 m south with them
    o.life = [['zoeDesk', -12.43, -2.45], ['bench', -12.38, 9.8], ['trunk', 3.1, 11.5], ['mendBox', 2.65, 12.6], ['meter', 3.55, 12.85]].every(([id, x, z]) => R.life?.[id] && near(R.life[id], x, z));
    o.lifeAt = Object.fromEntries(['zoeDesk', 'bench', 'trunk', 'mendBox', 'meter'].map((id) => [id, R.life?.[id] && L(R.life[id])]));
    // the valve's hiding place is the coat stand's, by the front door
    o.tube = !!R.spots161?.tube && Math.abs(R.spots161.tube.z - 13.45) < 0.01;
    // the doors: the front door in the south wall, the stairwell down; the cellar's way up comes out by the stairwell
    const front = R.exits.find((e) => e.to === 'outdoor'), down = R.exits.find((e) => e.room === 'cellar');
    o.doors = !!front && Math.abs(front.z - c.z - 13.75) < 0.05 && !!down && G.onRoomFloor(R, R.entries.cellar) && !G.physics.blockedAt(R.entries.cellar.x, R.entries.cellar.z, 0.3, 0.25);
    o.spawnFree = G.onRoomFloor(R, R.spawn) && !G.physics.blockedAt(R.spawn.x, R.spawn.z, 0.3, 0.3);
    o.givers = ['dresser', 'firewood', 'chest', 'toychest', 'arthurchest', 'bookcase', 'readchair', 'hallchair', 'nightstand', 'arthurbed'].every((id) => R.givers.some((g) => g.id === id));
    return o;
  },
  old: [[1.2, 9.9], [0, 0], [-6.5, 10.0], [-9.0, 7.5], [3.0, 8.5]] };

// Tralü's cave: its plan's metres (REF-160 plan_2, x east, z south; the room's centre at (28.1, 23.15) of it)
const PC = ([x, z]) => [+(x - 28.1).toFixed(2), +(z - 23.15).toFixed(2)];
const CAVE = { id: 'tralucave', region: 'citadel', W: 55.6, D: 44.3,
  // from the way in: the fork's hall, round the pool, the jailers' post, into Raph's cell by its gate, up the flight into
  // the beast's hall (its corners, the dust hollow), down again, the corridor, the walled pocket's spikes, the gate
  // niche, the east hall end to end, back to the fork and the door
  walk: [[43.5, 43.4], [43.0, 40.0], [40.0, 36.0], [30.0, 36.4], [26.7, 41.5], [29.6, 44.6], [32.6, 42.0], [24.0, 33.5], [13.6, 30.8], [10.0, 30.9], [2.0, 37.4], [6.0, 32.0],
    [14.2, 30.8], [16.6, 29.6], [16.6, 23.6], [16.2, 20.6], [16.0, 14.0], [10.4, 11.4], [2.6, 7.2], [18.8, 7.2], [1.4, 23.8], [16.6, 23.6], [16.6, 29.6], [25.0, 30.0],
    [30.4, 29.6], [39.0, 27.6], [39.0, 24.0], [38.0, 16.0], [38.0, 12.4], [41.0, 9.6], [43.0, 5.4], [45.4, 6.6], [50.0, 4.0], [55.2, 4.4], [53.0, 12.0], [49.0, 20.0], [54.0, 30.0],
    [47.2, 30.0], [44.0, 29.6], [43.0, 36.0], [43.5, 43.4]].map(PC),
  extra: () => {
    const G = game, R = G.room, P0 = G.physics, o = {}, c = R.center, L = (p) => [+(p.x - c.x).toFixed(2), +(p.z - c.z).toFixed(2)];
    const C = R.cache, clear = (p, y = 0) => !P0.blockedAt(p.x, p.z, y + 0.3, 0.25);
    // the spots the story reads: Raph's case (by it, on the floor), the crate's front, the whole egg up in the hall
    o.cache = !!C && G.onRoomFloor(R, C.case) && clear(C.case) && G.onRoomFloor(R, C.crate) && clear(C.crate) && Math.abs(C.egg.y - 1.8) < 0.01 && Math.abs(P0.groundAt(C.egg.x, C.egg.z, 4) - 1.8) < 0.05;
    o.cacheAt = { case: L(C.case), crate: L(C.crate), egg: L(C.egg) };
    // the dust hollow (story/temple613.js): on the hall's floor, 1.8 m up, clear
    const h = R.spots161?.cave, hw = h && { x: c.x + h.x, z: c.z + h.z };
    o.hollow = !!h && Math.abs(P0.groundAt(hw.x, hw.z, 4) - 1.8) < 0.05 && !P0.blockedAt(hw.x, hw.z, 2.1, 0.4);
    // the case goes with Twinsen (wave4.js setCase) and comes back for an old save
    C.setCase(false); const gone = !P0.blockedAt(c.x + 3.2 - 28.1, c.z + 29.15 - 23.15, 0.3, 0.1); C.setCase(true); o.caseGoes = gone;   // (the case's spot, plan (3.2, 29.15))
    o.door = R.exits.length === 1 && R.exits[0].to === 'tralucave-out' && G.onRoomFloor(R, R.spawn) && clear(R.spawn);
    return o;
  },
  // the old cave's spots (its frame: the door at the west, the terrace at the back left, the guard house back right)
  old: [[-12.1, 7.2], [0, 0], [-8.4, -4.0], [8.0, -6.0], [7.5, 5.0]] };

const ONLY = process.env.ROOMS ? new Set(process.env.ROOMS.split(',')) : null;
const ROOMS = [HOUSE, CAVE];
let r = await start('');
check('house: a new game starts in the house with the opening\'s objective (the cupboard)', r.start.room === 'house' && r.start.state === 'play' && (r.start.shown || /cupboard|ball/i.test(r.start.obj)), r.start);
check('house: the cupboard gives the magic ball', r.cupboard.ball, r.cupboard);
for (const R of ROOMS) {
  if (ONLY && !ONLY.has(R.id)) continue;
  r = await ev(([id, reg, via]) => RC.enter(id, reg, via), [R.id, R.region, R.via]);
  check(`${R.id}: in from outside by its door, on its floor`, r.room === R.id && r.on, r);
  if (r.room !== R.id) continue;
  r = await ev(() => ({ size: RC.size(), exits: game.room.exits.map((e) => e.room || e.to) }));
  check(`${R.id}: LBA2's size (${R.W} × ${R.D} m)`, r.size && Math.abs(r.size.w - R.W) < 0.3 && Math.abs(r.size.d - R.D) < 0.3, r);
  r = await ev(() => { const c = game.room.center, h = game.hero; return { at: [+(h.pos.x - c.x).toFixed(2), +(h.pos.z - c.z).toFixed(2)] }; });
  r = await ev((s) => RC.around(s), R.walk);
  check(`${R.id}: walked through every room by its doorways (corners, behind the pieces, the middle)`, r.every((s) => s.ok), r.filter((s) => !s.ok).length ? r.filter((s) => !s.ok) : r.length);
  if (R.extra) { r = await ev(R.extra); check(`${R.id}: its own pieces answer (${Object.keys(r).filter((k) => typeof r[k] === 'boolean').join(', ')})`, Object.values(r).filter((v) => typeof v === 'boolean').every(Boolean), r); }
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
r = await start('&rooms161=old');
check('?rooms161=old: a new game starts in the house, the cupboard gives the ball', r.start.room === 'house' && r.cupboard.ball, r);
const OLD = { house: [18.0, 15.0, 2], tralucave: [27.0, 21.0, 1] };
for (const R of ROOMS) {
  if (ONLY && !ONLY.has(R.id)) continue;
  const q = await ev(([id, reg, via]) => { const e = RC.enter(id, reg, via); return { ...e, size: RC.size(), exits: game.room?.exits.length }; }, [R.id, R.region, R.via]);
  const [w, d, n] = OLD[R.id];
  check(`?rooms161=old: ${R.id} is the old room (${w} × ${d} m, ${n} door${n > 1 ? 's' : ''})`, q.room === R.id && q.size && Math.abs(q.size.w - w) < 0.15 && Math.abs(q.size.d - d) < 0.15 && q.exits === n, q);
}
await browser.close();
done();
