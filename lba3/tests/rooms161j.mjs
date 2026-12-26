// ROOMS-161j (ORDER-161 step 4; src/game/rooms161j.js): Citadel's sewers hall (LBA2 scene 17) and the baggage claim
// (LBA2 scenes 5 and 6) at LBA2's size. Short, by the game's own movement (the player harness steers with the keys).
//   the hall: its size; walked around (every walkway, both stairs, the gangways, the causeway, the island, the
//     platform, the pier); SEWERS-231's spots on its floor; every way out (the treasure room's gate, the tent's stair,
//     the blue door, both lifts) and back in (the rooms by their own doors, the lifts by their foot); old saves load
//   the baggage claim and its downstairs: their sizes; walked around (both decks by their stairs); Osk's stops; every
//     way out and back in (the street door, the goods lift both ways); old saves load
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
    go: (dx, dz) => { const c = G.room.center, r = P.go(c.x + dx, c.z + dz, { tol: 0.5, maxT: 60 }); P.settle(); const d = Math.hypot(G.hero.pos.x - c.x - dx, G.hero.pos.z - c.z - dz); const h = G.hero; return { to: [dx, dz], r: r.r, d: +d.toFixed(2), at: [+(h.pos.x - c.x).toFixed(2), +(h.pos.z - c.z).toFixed(2), +h.pos.y.toFixed(2)], ok: d < 0.9 && !!G.room?.id && RC.onFloor() }; },
    around: (spots) => spots.map(([x, z]) => RC.go(x, z)),
    // the room's size: the box round all its floors
    size: () => { const b = G.room.bounds; if (!b?.length) return null; const x0 = Math.min(...b.map((q) => q.x0)), x1 = Math.max(...b.map((q) => q.x1)), z0 = Math.min(...b.map((q) => q.z0)), z1 = Math.max(...b.map((q) => q.z1)); return { w: +(x1 - x0).toFixed(2), d: +(z1 - z0).toFixed(2), boxes: b.length }; },
    drain: () => { for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle(); },
    into: (rid, entry) => { G.enterRoom(rid, entry ? G.rooms[rid]?.entries?.[entry] ?? null : null, true); RC.drain(); return { room: G.room?.id, on: RC.onFloor() }; },
    // every way out of the room: through it, then back in (a room by its own door to this one; a lift: down at its foot)
    ways: (rid, back) => G.room.exits.slice().map((e0) => {
      const c = G.room.center, to = e0.room || e0.to, ex = { to, at: [+(e0.x - c.x).toFixed(2), +(e0.z - c.z).toFixed(2)] };
      const o = P.through(e0.x, e0.z); RC.drain(); const out = P.here();
      let b;
      if (back[to]) { RC.into(rid, back[to]); b = 'down its lift'; }
      else { const x = G.room?.exits?.find((q) => q.room === rid); b = x ? P.through(x.x, x.z).r : 'no way back'; RC.drain(); }
      const ok = G.room?.id === rid && RC.onFloor();
      if (G.room?.id !== rid) RC.into(rid);
      for (const id of ['bolt', 'works', 'globe']) G.rooms.sewer?.hall?.setDoor?.(id, true, true);
      return { ...ex, r: o.r, out, back: b, in: ok };
    }),
    load: (room, x, z) => { G.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); s.room = room; s.hero.x = x; s.hero.z = z; delete s.hero.floor; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue(); RC.drain(); const h = G.hero; return { room: G.room?.id, x: +h.pos.x.toFixed(2), z: +h.pos.z.toFixed(2), on: RC.onFloor() }; },
  };
};
const boot = async (q) => { await open(page, '?nocine' + q); await menu(page, 'new'); await ev(() => { game.step(0.2); P.settle(); const s = game.room?.searches?.[0]; if (s) P.use(s.x, s.z); const e = game.room?.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); }); await ev(HELP); };
const ONLY = process.env.ROOMS ? new Set(process.env.ROOMS.split(',')) : null;   // (ROOMS=a,b: only those)
const want = (id) => !ONLY || ONLY.has(id);

await boot('');
// ---------------------------------------------------------------- the sewers' hall
if (want('sewer')) {
  let r = await ev(() => RC.into('sewer', 'street'));
  check('sewer: down the street lift, at its foot on the floor', r.room === 'sewer' && r.on, r);
  r = await ev(() => RC.size());
  check('sewer: LBA2\'s size (38.0 × 36.0 m of S17\'s 40.0 × 38.2: 95 %, 94 %)', r && Math.abs(r.w - 38) < 0.3 && Math.abs(r.d - 36) < 0.3, r);
  r = await ev(() => RC.around([[10.0, -15.0], [16.8, -9.0], [16.8, 14.0], [0.0, 16.8], [-17.0, 12.0], [-12.9, 8.6], [-7.7, 8.8], [-9.6, -0.2], [-14.0, 0.7],
    [-17.6, -0.8], [-17.8, -8.0], [-17.8, -14.0], [-5.0, -16.6], [4.3, -16.6], [9.0, 4.5], [3.0, 5.0], [0.0, -2.0], [-0.9, -8.1], [-2.2, 12.6]]));
  check('sewer: walked around (every walkway, both stairs, the three gangways, the causeway, the island, the platform, the pier)', r.every((s) => s.ok), r.filter((s) => !s.ok).length ? r.filter((s) => !s.ok) : r.length);
  r = await ev(() => { const H = game.room.s231, hall = game.room.hall, c = game.room.center, on = (p) => RC.go(p.x - c.x, p.z - c.z);
    return { wheel: on(H.wheel), stairTop: on(H.stairTop), valve: on(hall.valve), works: on(hall.works), bolt: on(hall.bolt), gdoor: on(hall.gdoor), latchFromPier: +Math.hypot(H.latch.x - (c.x - 0.9), H.latch.z - (c.z - 8.1)).toFixed(2) }; });
  check('sewer: walked to the wheel, the water stairs, the valve, both lifts\' levers and the blue door; the latch within the ball\'s reach of the pier', ['wheel', 'stairTop', 'valve', 'works', 'bolt', 'gdoor'].every((k) => r[k].ok) && r.latchFromPier < 12, r);
  r = await ev(() => { game.room.hall.setValve(true, true); for (const id of ['bolt', 'works', 'globe']) game.room.hall.setDoor(id, true, true); return RC.ways('sewer', { 'sewer-out': 'street', 'sewer-stoneup': 'terrace' }); });
  check(`sewer: every way out and back in (${r.map((w) => w.to).join(', ')})`, r.length === 5 && r.every((w) => w.out !== 'sewer' && w.in), r);
  r = await ev(() => { RC.into('wtent'); const d = game.room.exits.find((x) => x.room === 'sewer'); const o = P.through(d.x, d.z); RC.drain(); return { r: o.r, room: game.room?.id, on: RC.onFloor() }; });
  check('sewer: down the tent\'s trapdoor into the hall, on its floor', r.room === 'sewer' && r.on, r);
  for (const [x, z] of [[10.6, -9.0], [0.0, 0.0], [-12.4, -10.75], [8.5, -10.1]]) {
    r = await ev(([x, z]) => { const c = game.rooms.sewer.center; return RC.load('sewer', c.x + x, c.z + z); }, [x, z]);
    check(`sewer: an old save at the old hall's (${x}, ${z}) loads on the floor`, r.room === 'sewer' && r.on, r);
  }
}
// ---------------------------------------------------------------- the baggage claim (S5) and its downstairs (S6)
if (want('baggage')) {
  let r = await ev(() => RC.into('baggage'));
  check('baggage: in by the street door, on the floor', r.room === 'baggage' && r.on, r);
  r = await ev(() => RC.size());
  check('baggage: LBA2\'s size (9.4 × 15.2 m of S5\'s 9.6 × 15.6: 98 %, 97 %)', r && Math.abs(r.w - 9.4) < 0.3 && Math.abs(r.d - 15.2) < 0.3, r);
  r = await ev(() => RC.around([[-3.3, -1.6], [2.4, -2.8], [1.3, -6.3], [-1.9, -5.8], [-4.0, -4.9], [-2.6, 0.3], [1.3, 0.3], [-2.0, 4.3], [0.3, 7.0], [1.2, 6.0], [3.4, 6.3], [3.3, -0.4]]));
  check('baggage: walked around (the door, the counter, the lift, the belt, the benches, the store\'s front, the bay)', r.every((s) => s.ok), r.filter((s) => !s.ok).length ? r.filter((s) => !s.ok) : r.length);
  // Osk's stops (roomlife.js, from BAGGAGE_PLAN): the belt and the crates walked to; the clerk's spot behind the counter
  r = await ev(() => { const R = game.room, c = R.center, cl = R.npcSpots?.clerk; return { belt: RC.go(-1.7, -5.8), crates: RC.go(3.3, -2.3), clerk: cl && [+(cl.x - c.x).toFixed(2), +(cl.z - c.z).toFixed(2)], clerkOnFloor: !!cl && R.bounds.some((b) => cl.x > b.x0 && cl.x < b.x1 && cl.z > b.z0 && cl.z < b.z1) }; });
  check('baggage: Osk\'s stops (the belt, the crates) walked to; the clerk\'s spot inside the room', r.belt.ok && r.crates.ok && r.clerkOnFloor, r);
  r = await ev(() => RC.ways('baggage', { 'baggage-out': 'street' }));
  check(`baggage: every way out and back in (${r.map((w) => w.to).join(', ')})`, r.length === 2 && r.every((w) => w.out !== 'baggage' && w.in), r);
  r = await ev(() => RC.into('bagdown', 'baggage'));
  check('bagdown: down the goods lift, on its floor', r.room === 'bagdown' && r.on, r);
  r = await ev(() => RC.size());
  check('bagdown: LBA2\'s size (47.9 × 52.1 m of S6\'s 50.4 × 55.6: 95 %, 94 %)', r && Math.abs(r.w - 47.88) < 0.3 && Math.abs(r.d - 52.06) < 0.3, r);
  r = await ev(() => RC.around([[18.3, -18.6], [18.8, 21.1], [21.7, 24.6], [9.6, 17.3], [11.2, -2.6], [2.7, 3.0], [-0.7, -5.5], [4.6, -22.6], [-6.8, -14.1], [-8.7, -23.6],
    [-10.6, 0.2], [-10.6, 9.7], [-22.3, 14.0], [-21.1, 24.6], [-5.4, 21.1], [-22.3, 4.0], [18.3, -18.6]]));
  check('bagdown: walked around (both halls, the door in the parapet, both decks by their stairs, the sealed door, back to the lift)', r.every((s) => s.ok), r.filter((s) => !s.ok).length ? r.filter((s) => !s.ok) : r.length);
  r = await ev(() => RC.ways('bagdown', {}));
  check(`bagdown: its way out and back in (${r.map((w) => w.to).join(', ')})`, r.length === 1 && r.every((w) => w.out !== 'bagdown' && w.in), r);
  for (const [x, z] of [[-3.48, 9.89], [0.5, -2.74], [0.0, 11.0]]) {
    r = await ev(([x, z]) => { const c = game.rooms.baggage.center; return RC.load('baggage', c.x + x, c.z + z); }, [x, z]);
    check(`baggage: an old save at the old room's (${x}, ${z}) loads on the floor`, r.room === 'baggage' && r.on, r);
  }
}
await browser.close();

// ---------------------------------------------------------------- ?rooms161=old
({ browser, page } = await launch());
await boot('&rooms161=old');
if (want('sewer')) {
  const r = await ev(() => { const e = RC.into('sewer', 'street'); return { ...e, size: RC.size(), exits: game.room?.exits.map((x) => x.room || x.to) }; });
  check('?rooms161=old: the sewer is the old hall (no floor boxes, its two open ways)', r.room === 'sewer' && !r.size && r.exits.length === 2, r);
}
if (want('baggage')) {
  const r = await ev(() => { const e = RC.into('baggage'); return { ...e, size: RC.size(), exits: game.room?.exits.map((x) => x.room || x.to), bagdown: !!game.rooms.bagdown }; });
  check('?rooms161=old: the baggage claim is the old room (9.75 × 24.15 m, its street door only, no downstairs)', r.room === 'baggage' && r.size && Math.abs(r.size.w - 9.75) < 0.3 && Math.abs(r.size.d - 24.15) < 0.3 && r.exits.length === 1 && !r.bagdown, r);
}
await browser.close();
done();
