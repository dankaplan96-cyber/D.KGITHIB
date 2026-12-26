// ROOMS-161e (ORDER-161 step 4; src/game/rooms161e.js): the School of Magic's entrance hall, Chez Luc and the School's
// study hall at LBA2's size. Short, by the game's own movement (the player harness steers with the keys). For each room:
//   in from outside by its door (the study hall through the entrance hall), on its floor; its size (LBA2's, REF-160);
//   walked around (the corners, up the stairs, the raised floors, the middle); its looks and its people still answer;
//   out by every door and back in; old saves made in the old room (its spawn, its middle) load on the floor
// then ?rooms161=old: each room is the old one again (its size, its doors)
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
// (a remark on the way, as Luc's on the tavern's gallery, LIFE-165 l165_lucGal: heard out, then on to the spot)
const HELP = () => {
  const G = game;
  window.RC = {
    onFloor: () => { const h = G.hero, R = G.room; return !!R && G.onRoomFloor(R, { x: h.pos.x, z: h.pos.z }) && Math.abs(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 1)) < 0.6; },
    go: (dx, dz) => { const c = G.room.center; let r = P.go(c.x + dx, c.z + dz, { tol: 0.5, maxT: 60 }); for (let k = 0; k < 2 && r.r === 'state:dialog'; k++) { P.settle(); r = P.go(c.x + dx, c.z + dz, { tol: 0.5, maxT: 60 }); } P.settle(); const d = Math.hypot(G.hero.pos.x - c.x - dx, G.hero.pos.z - c.z - dz); const h = G.hero; return { to: [dx, dz], r: r.r, d: +d.toFixed(2), at: [+(h.pos.x - c.x).toFixed(2), +(h.pos.z - c.z).toFixed(2), +h.pos.y.toFixed(2)], ok: d < 0.9 && !!G.room?.id && RC.onFloor() }; },
    around: (spots) => spots.map(([x, z]) => RC.go(x, z)),
    look: (dx, dz, ax, az) => { RC.go(dx, dz); const c = G.room.center; P.face(c.x + ax, c.z + az); G.step(0.1); const it = G.findInteractable(); return it ? { kind: it.kind, key: it.key, id: it.id } : null; },
    size: () => { const b = G.room.bounds?.[0] || G.room.bounds; return b ? { w: +(b.x1 - b.x0).toFixed(2), d: +(b.z1 - b.z0).toFixed(2), boxes: (G.room.bounds || []).length } : null; },
    // outside, a few metres from the room's door on its free side, then in by it (P.enter walks to the door)
    outside: (rid, region) => {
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
    // (the study hall has no door of its own outside: in by the entrance hall's, then through its back door)
    enter: (rid, region) => { const o = RC.outside(rid === 'school' ? 'schoolfoyer' : rid, region); const e = P.enter(rid); return { o: o.r, r: e.r, room: G.room?.id, on: RC.onFloor() }; },
    // every way out of the room: through it, then back in by P.enter
    ways: (rid, region) => G.room.exits.map((e0) => { const c = G.room.center, ex = { to: e0.room || e0.to, at: [+(e0.x - c.x).toFixed(2), +(e0.z - c.z).toFixed(2)] }; const o = P.through(e0.x, e0.z); const out = P.here(); const back = P.enter(rid); if (P.here() !== rid) { RC.enter(rid, region); } return { ...ex, r: o.r, out, back: back.r, in: G.room?.id === rid && RC.onFloor() }; }),
    talk: (id) => { const n = P.npc(id); if (!n?.present) return { r: 'absent', id }; const t = P.talk(id); const st = G.state; if (st === 'shop') P.tap('Escape', 0.1); P.settle(); return { r: t.r, state: t.state, st, lines: t.lines }; },
    load: (room, x, z) => { G.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); s.room = room; s.hero.x = x; s.hero.z = z; delete s.hero.floor; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle(); const h = G.hero; return { room: G.room?.id, x: +h.pos.x.toFixed(2), z: +h.pos.z.toFixed(2), on: RC.onFloor() }; },
    centre: (rid) => { G.regions.ensure(rid, 'test'); const c = G.regions.centreOf(rid); return { x: c.x, z: c.z }; },
  };
};
const boot = async (q) => { await open(page, '?nocine' + q); await menu(page, 'new'); await ev(() => { game.step(0.2); P.settle(); const s = game.room?.searches?.[0]; if (s) P.use(s.x, s.z); const e = game.room?.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); }); await ev(HELP); };

// each room: its region, LBA2's size (W × D, ±0.3 m), spots to walk to, looks [stand x, z, thing x, z, key], its people,
// and the old room's spawn and middle (room metres) for the old saves
const ROOMS = [
  // (SCHOOL-1912: S28's depth again, 15.6 m, its way in 20.6 m with it; the board at S28's sign; ?school1912=old: 18 m)
  { id: 'schoolfoyer', region: 'desert', W: 18.0, D: 15.6,
    walk: [[-7.0, 3.2], [-0.6, -0.6], [-5.6, -5.4], [-7.6, -4.2], [0.4, -5.0], [5.6, -5.0], [8.2, -6.8], [6.5, 3.8], [1.24, 9.3], [-6.8, 6.8]],
    looks: [[7.3, -6.6, 7.3, -7.8, 'dp1_read']],
    old: [[0.0, 2.5], [2.4, -2.5]] },
  { id: 'tavern', region: 'citadel', W: 17.4, D: 26.1,
    walk: [[2.0, 9.0], [-4.6, 6.0], [5.0, 0.0], [7.0, -2.8], [3.4, -1.2], [-6.5, -3.4], [0.5, -7.6], [7.6, -6.4], [-6.6, -11.8], [-4.4, 12.2], [6.0, 12.2]],
    looks: [[8.2, -3.3, 8.2, -4.4, 'jukebox']],
    people: [{ id: 'luc' }],
    old: [[-4.65, 7.63], [0.0, 0.0]] },
  { id: 'school', region: 'desert', W: 36.49, D: 34.71,
    // (SCHOOL-1912: the east spot 0.4 m further off the bench at z 0.5–0.86: from the new spawn's way he stopped 0.28 m
    //  from it, inside onFloor's 0.3 m margin of a 0.47 m top; standing fine)
    walk: [[11.2, 6.6], [7.5, 16.2], [16.5, -0.4], [14.6, -10.4], [1.8, 12.9], [1.8, -10.0], [-6.7, -11.1], [-3.0, -16.5], [-16.0, -14.0], [-10.5, -5.0]],
    looks: [],
    people: [{ id: 'magus' }, { id: 'keraooc' }],
    old: [[10.08, 10.59], [0.0, 0.0]] },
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
  check(`${R.id}: walked around (corners, up the stairs, the raised floors, the middle)`, r.every((s) => s.ok), r);
  for (const [sx, sz, ax, az, key] of R.looks) {
    r = await ev(([a, b, c, d]) => RC.look(a, b, c, d), [sx, sz, ax, az]);
    check(`${R.id}: the look ${key} still offered`, JSON.stringify(r || {}).includes(key), r);
  }
  if (R.extra) { r = await ev(R.extra); check(`${R.id}: its pieces are there (${Object.keys(r).join(', ')})`, Object.values(r).every(Boolean), r); }
  for (const p of R.people || []) {
    r = await ev((id) => RC.talk(id), p.id);
    check(`${R.id}: ${p.id} is there and answers${p.shop ? ' (the shop opens)' : ''}`, r.r === 'talked' && (!p.shop || r.st === 'shop' || r.state === 'shop'), r);
    await ev(([id, reg]) => { if (P.here() !== id) RC.enter(id, reg); }, [R.id, R.region]);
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
const OLD = { schoolfoyer: [11.0, 8.0, 3], tavern: [12.5, 18.75, 2], school: [25.83, 24.57, 1] };
for (const R of ROOMS) {
  if (ONLY && !ONLY.has(R.id)) continue;
  const r = await ev(([id, reg]) => { const e = RC.enter(id, reg); return { ...e, size: RC.size(), exits: game.room?.exits.length }; }, [R.id, R.region]);
  const [w, d, n] = OLD[R.id];
  check(`?rooms161=old: ${R.id} is the old room (${w} × ${d} m, ${n} door${n > 1 ? 's' : ''})`, r.room === R.id && r.size && Math.abs(r.size.w - w) < 0.15 && Math.abs(r.size.d - d) < 0.15 && r.exits === n, r);
}
await browser.close();
done();
