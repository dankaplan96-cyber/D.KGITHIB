// ROOMS-161m (src/game/rooms161m.js): LBA2's spider cave (S51) and monster room (S184), two optional caves. Short, by the
// game's own movement (the player harness steers with the keys). For each cave:
//   its mouth is found on its island (Citadel's headland by the fort; Desert Island's dome rock behind the Hacienda) and
//   walked into from the island's own ground; its size (90–100 % of LBA2's a side); walked in, round every part, to the
//   arena's centre and the alcove's reward spot and back; its arena 14 × 14 m clear (one floor, nothing standing on it);
//   out by its door and back in
// then ?rooms161=old: no mouth and no door (today's islands: the same doors otherwise, the cliff rocks uncut); the rooms
// still load from a save and their way out lands where the mouth would be
// SERVE=1 answers this checkout.
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const HELP = () => {
  const G = game;
  window.RC = {
    onFloor: () => { const h = G.hero, R = G.room; return !!R && G.onRoomFloor(R, { x: h.pos.x, z: h.pos.z }) && Math.abs(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 1)) < 0.6; },
    go: (dx, dz) => { const c = G.room.center, r = P.go(c.x + dx, c.z + dz, { tol: 0.5, maxT: 60 }); P.settle(); const d = Math.hypot(G.hero.pos.x - c.x - dx, G.hero.pos.z - c.z - dz); const h = G.hero; return { to: [dx, dz], r: r.r, d: +d.toFixed(2), at: [+(h.pos.x - c.x).toFixed(2), +(h.pos.z - c.z).toFixed(2)], y: +h.pos.y.toFixed(2), ok: d < 0.9 && !!G.room?.id && RC.onFloor() }; },
    size: () => { const bs = [].concat(G.room.bounds || []); const x0 = Math.min(...bs.map((b) => b.x0)), x1 = Math.max(...bs.map((b) => b.x1)), z0 = Math.min(...bs.map((b) => b.z0)), z1 = Math.max(...bs.map((b) => b.z1)); return { w: +(x1 - x0).toFixed(2), d: +(z1 - z0).toFixed(2) }; },
    // the island's way to the mouth: out on the island at its start, its own ground walked to the door
    approach: (rid, region, start, path) => {
      if (region === 'citadel') G.exitRoom({ x: start[0], z: start[1], a: Math.PI }, true, true);
      else { G.regions.ensure(region, 'test'); const o = G.rooms[region].group.position; G.enterRoom(region, { x: o.x + start[0], z: o.z + start[1], a: 0 }, true); }
      for (let i = 0; i < 80 && (G.trans || G.state !== 'play'); i++) G.step(0.1);
      P.settle();
      const o = region === 'citadel' ? { x: 0, z: 0 } : G.rooms[region].group.position;
      const door = G.story.doors().find((d) => d.room === rid && (d.region || 'citadel') === region);
      const steps = path.map(([x, z]) => { const r = P.go(o.x + x, o.z + z, { tol: 0.6, maxT: 40 }); P.settle(); return [x, z, r.r, +(G.hero.pos.x - o.x).toFixed(1), +(G.hero.pos.z - o.z).toFixed(1), +G.hero.pos.y.toFixed(1)]; });
      const e = P.enter(rid);
      return { door: door && [+(door.x - o.x).toFixed(2), +(door.z - o.z).toFixed(2), +door.y.toFixed(2)], steps, r: e.r, room: G.room?.id, on: RC.onFloor() };
    },
    // the arena: every half metre of its 14 × 14 m on the room's floor at the arena's height, nothing standing there
    arena: () => {
      const A = G.room.spots161m.arena, bad = [];
      for (let x = -A.hw; x <= A.hw + 1e-6; x += 0.5) for (let z = -A.hd; z <= A.hd + 1e-6; z += 0.5) {
        const px = A.x + x, pz = A.z + z, y = G.physics.groundAt(px, pz, A.y + 3);
        const why = (Math.abs(y - A.y) > 0.03 ? 'y' : '') + (G.physics.blockedAt(px, pz, A.y + 0.3, 0.05) ? 'b' : '') + (G.room.bounds.some((b) => px >= b.x0 && px <= b.x1 && pz >= b.z0 && pz <= b.z1) ? '' : 'o');
        if (why) bad.push([+x.toFixed(1), +z.toFixed(1), +y.toFixed(2), why]);
      }
      return { n: (2 * A.hw / 0.5 + 1) * (2 * A.hd / 0.5 + 1), bad: bad.slice(0, 12), nbad: bad.length, w: 2 * A.hw, d: 2 * A.hd };
    },
    alcove: () => { const K = G.room.spots161m.alcove, c = G.room.center, h = G.hero; return { at: [+(h.pos.x - K.x).toFixed(2), +(h.pos.z - K.z).toFixed(2)], y: +h.pos.y.toFixed(2), want: K.y, shelf: +G.physics.groundAt(K.shelf.x, K.shelf.z, K.shelf.y + 1).toFixed(2), wantShelf: K.shelf.y, rel: [+(K.x - c.x).toFixed(2), +(K.z - c.z).toFixed(2)] }; },
    ways: (rid) => G.room.exits.map((e0) => { const o = P.through(e0.x, e0.z); const out = P.here(), h = G.hero, at = [+h.pos.x.toFixed(1), +h.pos.z.toFixed(1), +h.pos.y.toFixed(1)]; const back = P.enter(rid); return { to: e0.to, r: o.r, out, at, back: back.r, in: G.room?.id === rid && RC.onFloor() }; }),
    load: (room, x, z) => { G.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); s.room = room; s.hero.x = x; s.hero.z = z; delete s.hero.floor; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle(); const h = G.hero; return { room: G.room?.id, x: +h.pos.x.toFixed(2), z: +h.pos.z.toFixed(2), on: RC.onFloor() }; },
    // the island's doors (both islands built), the mouths' pieces, the cliff rocks' size: what the switch must keep
    world: () => {
      G.regions.ensure('desert', 'test');
      const ds = G.story.doors().map((d) => `${d.region || 'citadel'}:${d.room}:${Math.round(d.x * 10)},${Math.round(d.z * 10)}`).sort();
      let mouths = 0, cliff = 0; G.scene.traverse((o) => { if (/^cave161m/.test(o.name)) mouths++; if (o.name === 'cliffRocks') cliff += o.geometry.attributes.position.count; });
      return { doors: ds, mouths, cliff, has: ['spidercave', 'monsterroom'].map((id) => G.regions.has(id)) };
    },
  };
};
const start = async (q) => {
  await open(page, '?nocine' + q); await menu(page, 'new');
  await ev(() => { game.step(0.2); P.settle(); const s = game.room?.searches?.find((x) => x.id === 'cupboard'); if (s) P.use(s.x, s.z); for (let i = 0; i < 120 && game.state !== 'play'; i++) { game.input.taps.add('KeyE'); game.step(1 / 30); } P.settle(); const e = game.room?.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); game.flags.prologueDone = true; });
  await ev(HELP);
};

// plan metres (REF-160's plans, ours: rooms161m.js CAVE161M) → the room's frame
const S51 = { id: 'spidercave', region: 'citadel', OX: 8.4, OZ: 18.45, W: 15.2, D: 35.9, LBA2: [16.5, 37.3],
  // from the asylum hut's lawn along the strip by the fort's east tower, down into the cleft before the headland
  start: [-10.2, -69.8], path: [[-10.6, -77.4], [-9.2, -78.4]],
  // in, the entrance chamber's corners, the arena's corners and centre, down the flight, the end chamber round, the alcove,
  // back up and out
  walk: [[5.8, 35.0], [1.6, 35.6], [1.6, 27.6], [9.8, 27.6], [1.6, 13.4], [15.2, 13.4], [15.2, 26.0], [8.4, 19.7], [13.8, 13.2], [13.8, 9.6], [15.2, 3.4], [2.6, 3.4],
    [2.6, 9.6], [9.4, 1.75], [13.8, 9.6], [13.8, 13.4], [5.8, 35.0]] };
const S184 = { id: 'monsterroom', region: 'desert', OX: 14.9, OZ: 18.4, W: 28.6, D: 36.0, LBA2: [29.5, 36.5],
  // from the dunes west of the dome rock, up its sandy hollow to the mouth on the hollow's east side
  start: [20.0, -96.6], path: [[24.0, -96.7], [26.6, -96.9]],
  // in up the way in, the cavern round, the corridor, the skeletons' corner, up the flight into the arena, its corners and
  // centre, up the steps onto the west ledge and along it, down, the alcove, down the flight into the cavern, out
  walk: [[25.0, 35.4], [23.4, 31.0], [10.2, 29.6], [28.6, 29.6], [28.6, 19.8], [10.2, 20.0], [27.0, 12.0], [28.1, 6.5], [26.5, 2.0], [28.6, 1.0], [28.1, 6.5], [23.0, 6.5],
    [10.0, 3.0], [23.4, 3.0], [23.4, 16.2], [10.0, 16.2], [16.8, 9.65], [9.9, 15.0], [3.0, 15.0], [3.0, 26.0], [8.0, 26.8], [3.0, 15.0], [9.9, 15.0], [11.8, 1.5],
    [22.0, 16.2], [22.0, 19.8], [20.0, 25.0], [25.0, 35.4]] };
const CAVES = [S51, S184];

await start('');
const now = await ev(() => RC.world());
for (const C of CAVES) {
  let r = await ev(([id, reg, st, path]) => RC.approach(id, reg, st, path), [C.id, C.region, C.start, C.path]);
  check(`${C.id}: its mouth found on ${C.region === 'citadel' ? 'Citadel' : 'Desert Island'} and walked into from the island's ground`, !!r.door && r.room === C.id && r.on, r);
  if (r.room !== C.id) continue;
  r = await ev(() => RC.size());
  const pw = r.w / C.LBA2[0], pd = r.d / C.LBA2[1];
  check(`${C.id}: ${r.w} × ${r.d} m, ${Math.round(pw * 100)} % × ${Math.round(pd * 100)} % of LBA2's ${C.LBA2[0]} × ${C.LBA2[1]} (90–100 %)`, Math.abs(r.w - C.W) < 0.2 && Math.abs(r.d - C.D) < 0.2 && pw >= 0.9 && pw <= 1 && pd >= 0.9 && pd <= 1, r);
  r = await ev((s) => s.map(([x, z]) => RC.go(x, z)), C.walk.map(([x, z]) => [+(x - C.OX).toFixed(2), +(z - C.OZ).toFixed(2)]));
  check(`${C.id}: walked in, round every part, to the arena's centre and the alcove and back to the door`, r.every((s) => s.ok), r.filter((s) => !s.ok).length ? r.filter((s) => !s.ok) : r.length);
  r = await ev(() => RC.arena());
  check(`${C.id}: the arena ${r.w} × ${r.d} m clear (${r.n} points on its one floor, nothing standing)`, r.w >= 14 && r.d >= 14 && r.nbad === 0, r);
  r = await ev(() => { const K = game.room.spots161m.alcove, c = game.room.center; RC.go(K.x - c.x, K.z - c.z); return RC.alcove(); });
  check(`${C.id}: the alcove's reward spot reached on its floor, the ledge behind it`, Math.hypot(...r.at) < 0.9 && Math.abs(r.y - r.want) < 0.1 && Math.abs(r.shelf - r.wantShelf) < 0.05, r);
  r = await ev((id) => RC.ways(id), C.id);
  check(`${C.id}: out by its door onto ${C.region === 'citadel' ? 'Citadel' : 'Desert Island'} and back in`, r.length === 1 && r.every((w) => w.out === C.region && w.in), r);
}
await browser.close();

// ---------------------------------------------------------------- ?rooms161=old
({ browser, page } = await launch());
await start('&rooms161=old');
const old = await ev(() => RC.world());
const mine = (d) => /:(spidercave|monsterroom):/.test(d);
const added = now.doors.filter(mine), rest = now.doors.filter((d) => !mine(d));
check('?rooms161=old: no mouth and no door into either cave', old.mouths === 0 && !old.doors.some(mine) && added.length === 2, { added, oldMouths: old.mouths });
check('?rooms161=old: every other door as with the switch on, the cliff rocks uncut', JSON.stringify(old.doors) === JSON.stringify(rest) && old.cliff > now.cliff, { same: JSON.stringify(old.doors) === JSON.stringify(rest), n: old.doors.length, cliffOld: old.cliff, cliffNew: now.cliff });
for (const C of CAVES) {
  let r = await ev(([id, x, z]) => { const c = game.regions.centreOf(id); return RC.load(id, c.x + x, c.z + z); }, [C.id, 0, 0]);
  const out = r.room === C.id && r.on ? await ev((id) => { const e = game.room.exits[0], o = P.through(e.x, e.z); return { r: o.r, here: P.here(), at: [+game.hero.pos.x.toFixed(1), +game.hero.pos.z.toFixed(1)] }; }, C.id) : null;
  check(`?rooms161=old: a save inside ${C.id} loads on its floor; its way out lands on ${C.region === 'citadel' ? 'Citadel' : 'Desert Island'}`, r.room === C.id && r.on && out?.here === C.region, { r, out });
}
await browser.close();
done();
