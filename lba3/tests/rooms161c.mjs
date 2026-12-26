// ROOMS-161c (ORDER-161 step 4; src/game/rooms161c.js): Citadel's small rooms and two of Port Ludo's houses at LBA2's
// size. Short, by the game's own movement (the player harness steers with the keys). For each room:
//   in from outside by its door, on its floor; its size (LBA2's, REF-160); walked around (the corners, behind the
//   counter or the desks, the middle); its looks and its person still answer (a shop opens); out by every door and
//   back in; old saves made in the old room (its spawn, its middle) load on the floor
// then ?rooms161=old: each room is the old one again (its size, its one door)
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const HELP = () => {
  const G = game;
  window.RC = {
    onFloor: () => { const h = G.hero, R = G.room; return !!R && G.onRoomFloor(R, { x: h.pos.x, z: h.pos.z }) && Math.abs(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 1)) < 0.6; },
    go: (dx, dz) => { const c = G.room.center, r = P.go(c.x + dx, c.z + dz, { tol: 0.5, maxT: 60 }); P.settle(); const d = Math.hypot(G.hero.pos.x - c.x - dx, G.hero.pos.z - c.z - dz); const h = G.hero; return { to: [dx, dz], r: r.r, d: +d.toFixed(2), at: [+(h.pos.x - c.x).toFixed(2), +(h.pos.z - c.z).toFixed(2)], ok: d < 0.9 && !!G.room?.id && RC.onFloor() }; },
    around: (spots) => spots.map(([x, z]) => RC.go(x, z)),
    look: (dx, dz, ax, az) => { RC.go(dx, dz); const c = G.room.center; P.face(c.x + ax, c.z + az); G.step(0.1); const it = G.findInteractable(); return it ? { kind: it.kind, key: it.key } : null; },
    size: () => { const b = G.room.bounds?.[0] || G.room.bounds; return b ? { w: +(b.x1 - b.x0).toFixed(2), d: +(b.z1 - b.z0).toFixed(2) } : null; },
    // outside, a few metres from the room's door on its free side, then in by it (P.enter walks to the door)
    outside: (rid, region) => {
      // (a room off another room: in that room by the way it gives to this one, e.g. the sewers' hall's gate)
      // (the hall's gate up: the valve eased, story/sewers.js sw_valve)
      if (region === 'sewer') { G.regions.ensure('sewer', 'test'); G.flags.sw_valve = true; G.story.sewers?.applyRooms?.(); G.enterRoom('sewer', G.rooms.sewer.entries[rid], true); G.step(0.5); P.settle(); return { r: 'out', here: P.here() }; }
      if (region !== 'citadel') G.regions?.ensure?.(region, 'test');
      const d =G.story.doors().find((q) => q.room === rid && (q.region || 'citadel') === region);
      if (!d) return { r: 'no door' };
      const free = (x, z) => { const y = G.physics.groundAt(x, z, 50); return !G.physics.blockedAt?.(x, z, y + 0.3, 0.4); };
      let at = null;
      for (const r of [2.6, 3.4, 2.0]) for (let i = 0; i < 8 && !at; i++) { const a = i * Math.PI / 4, x = d.x + Math.sin(a) * r, z = d.z + Math.cos(a) * r; if (free(x, z)) at = { x, z, a: a + Math.PI }; }
      if (!at) at = { x: d.x + 2.6, z: d.z, a: -Math.PI / 2 };
      if (region === 'citadel') { if (G.room) G.exitRoom(at, true, true); else P.go(at.x, at.z, { tol: 0.4 }); } else G.enterRoom(region, at, true);
      G.step(0.5); P.settle();
      return { r: 'out', here: P.here() };
    },
    enter: (rid, region) => { const o = RC.outside(rid, region); const e = P.enter(rid); return { o: o.r, r: e.r, room: G.room?.id, on: RC.onFloor() }; },
    // every way out of the room: through it, then back in by P.enter
    ways: (rid, region) => G.room.exits.map((e0) => { const c = G.room.center, ex = { to: e0.room || e0.to, at: [+(e0.x - c.x).toFixed(2), +(e0.z - c.z).toFixed(2)] }; const o = P.through(e0.x, e0.z); const out = P.here(); const back = P.enter(rid); if (P.here() !== rid) { RC.enter(rid, region); } return { ...ex, r: o.r, out, back: back.r, in: G.room?.id === rid && RC.onFloor() }; }),
    talk: (id) => { const n = P.npc(id); if (!n?.present) return { r: 'absent', id }; const t = P.talk(id); const st = G.state; if (st === 'shop') P.tap('Escape', 0.1); P.settle(); return { r: t.r, state: t.state, st, lines: t.lines }; },
    load: (room, x, z) => { G.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); s.room = room; s.hero.x = x; s.hero.z = z; delete s.hero.floor; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle(); const h = G.hero; return { room: G.room?.id, x: +h.pos.x.toFixed(2), z: +h.pos.z.toFixed(2), on: RC.onFloor() }; },
    centre: (rid) => { G.regions.ensure(rid, 'test'); const c = G.regions.centreOf(rid); return { x: c.x, z: c.z }; },
  };
};
const boot = async (q) => { await open(page, '?nocine' + q); await menu(page, 'new'); await ev(() => { game.step(0.2); P.settle(); const s = game.room?.searches?.[0]; if (s) P.use(s.x, s.z); const e = game.room?.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); }); await ev(HELP); };

// each room: its region, LBA2's size (W × D, ±0.3 m), spots to walk to, looks [stand x, z, thing x, z, key], its person,
// and the old room's spawn and middle (room metres) for the old saves
const ROOMS = [
  { id: 'ih_kesh_house4', region: 'desert', W: 8.7, D: 7.8, keeper: 'ih_hanna',
    walk: [[-2.4, -1.6], [-2.6, 2.6], [-1.6, -2.3], [3.0, -2.3], [3.4, 0.2], [1.6, 2.9], [-0.4, 0.0]],
    looks: [[3.0, -2.4, 3.2, -3.54, 'ih_kesh_house4'], [-1.55, -2.2, -1.55, -3.43, 'ihk_mats']],
    old: [[-0.7, 1.1], [0.5, 0.5]] },
  { id: 'ih_house_s40', region: 'desert', W: 9.6, D: 7.8, keeper: 'ih_leya',
    walk: [[1.2, -2.9], [3.2, -1.6], [-3.4, 2.6], [0.4, -2.2], [-3.6, -0.2], [-0.2, 3.0], [2.8, 1.2]],
    looks: [[-2.05, 0.15, -2.05, -0.9, 'ih_house_s40'], [0.1, 0.4, -0.75, -0.15, 'ihk_jars']],
    old: [[-2.05, 1.34], [0.5, 0.85]] },
  { id: 'sewervault', region: 'sewer', W: 6.9, D: 10.4,
    walk: [[-1.6, 3.6], [-2.6, -1.2], [-1.4, -4.4], [2.9, -1.2], [2.2, 4.5], [0.0, 0.8], [0.9, -2.15]],
    looks: [[0.88, -2.0, 0.88, -3.15, 'swchest']],
    extra: () => ({ crank: !!game.room.s231?.crank, giver: game.room.givers.some((g) => g.id === 'sw_vbarrel'), vault: !!game.story && !!game.rooms.sewervault.vault }),
    old: [[-2.2, 1.85], [0.0, 0.8]] },
  { id: 'ticket', region: 'citadel', W: 9.6, D: 8.7, keeper: 'ines', shop: true,
    walk: [[0.0, -1.3], [-3.0, -2.6], [2.4, -3.2], [-2.5, 3.0], [2.6, 3.0], [-3.5, 1.7], [0.0, 1.6]],
    looks: [],
    old: [[-2.6, 2.38], [0.6, 2.2]] },
  { id: 'cschool', region: 'citadel', W: 11.3, D: 7.8, keeper: 'cs_teacher',
    walk: [[2.6, 2.4], [-4.6, 1.0], [-3.0, -3.2], [4.9, -3.0], [5.1, -0.4], [-3.2, 2.6], [0.5, 3.2], [0.05, -0.5]],
    looks: [],
    old: [[-3.0, 2.1], [2.6, -0.4]] },
  { id: 'pharmacy', region: 'citadel', W: 10.4, D: 10.4, keeper: 'pharmacist', shop: true,
    walk: [[0.9, 3.8], [-4.3, 0.3], [-0.3, -2.5], [3.5, -3.4], [-2.5, 3.6], [4.4, 1.2], [-4.2, -1.8]],
    looks: [],
    old: [[-3.0, 2.6], [-0.4, 2.0]] },
  { id: 'bazoo', region: 'citadel', W: 12.2, D: 8.7, keeper: 'mrbazoo', shop: true,
    walk: [[-4.7, 2.25], [-1.2, -0.6], [-3.5, -2.6], [3.0, -2.6], [4.8, 1.2], [2.0, 2.8], [-4.6, 0.6], [-0.5, 2.6]],
    looks: [],
    old: [[-3.85, 2.25], [-1.0, 2.6]] },
];

const ONLY = process.env.ROOMS ? new Set(process.env.ROOMS.split(',')) : null;   // (ROOMS=a,b: only those)
await boot('');
for (const R of ROOMS) {
  if (ONLY && !ONLY.has(R.id)) continue;
  let r = await ev(([id, reg]) => RC.enter(id, reg), [R.id, R.region]);
  check(`${R.id}: in from outside by its door, on its floor`, r.room === R.id && r.on, r);
  if (r.room !== R.id) continue;
  r = await ev(() => ({ size: RC.size(), exits: game.room.exits.map((e) => e.room || e.to) }));
  check(`${R.id}: LBA2's size (${R.W} × ${R.D} m)`, r.size && Math.abs(r.size.w - R.W) < 0.3 && Math.abs(r.size.d - R.D) < 0.3, r);
  r = await ev((s) => RC.around(s), R.walk);
  check(`${R.id}: walked around (corners, behind the pieces, the middle)`, r.every((s) => s.ok), r);
  for (const [sx, sz, ax, az, key] of R.looks) {
    r = await ev(([a, b, c, d]) => RC.look(a, b, c, d), [sx, sz, ax, az]);
    check(`${R.id}: the look ${key} still offered`, r?.key === key || r?.kind === key, r);
  }
  if (R.extra) { r = await ev(R.extra); check(`${R.id}: its quest pieces are there (${Object.keys(r).join(', ')})`, Object.values(r).every(Boolean), r); }
  if (R.keeper) {
    r = await ev((id) => RC.talk(id), R.keeper);
    check(`${R.id}: ${R.keeper} is there and answers${R.shop ? ' (the shop opens)' : ''}`, r.r === 'talked' && (!R.shop || r.st === 'shop' || r.state === 'shop'), r);
  }
  r = await ev(([id, reg]) => RC.ways(id, reg), [R.id, R.region]);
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
const OLD = { ih_kesh_house4: [4.2, 4.9], ih_house_s40: [6.9, 5.4], sewervault: [8.0, 6.4], ticket: [8.0, 8.0], cschool: [8.8, 7.0], pharmacy: [9.0, 8.25], bazoo: [10.5, 7.5] };
for (const R of ROOMS) {
  if (ONLY && !ONLY.has(R.id)) continue;
  const r = await ev(([id, reg]) => { const e = RC.enter(id, reg); return { ...e, size: RC.size(), exits: game.room?.exits.length }; }, [R.id, R.region]);
  const [w, d] = OLD[R.id];
  check(`?rooms161=old: ${R.id} is the old room (${w} × ${d} m, one door)`, r.room === R.id && r.size && Math.abs(r.size.w - w) < 0.15 && Math.abs(r.size.d - d) < 0.15 && r.exits === 1, r);
}
await browser.close();
done();
