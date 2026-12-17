// ROOMS-161i (ORDER-161 step 4; src/game/rooms161i.js): Otringal's rooms at LBA2's size. Short, by the game's own
// movement (the player harness steers with the keys). For each room:
//   in from outside by its door, on its floor; its size (LBA2's, REF-160; each side 90–100 %); walked around (the corners,
//   up the stairs, the raised floors, the middle); out by every door and back in; old saves made in the old room (its
//   spawn, its middle) load on the floor; in an island chapter its people are there and answer, its pieces still offered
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
    size: () => { const b = G.room.bounds?.[0] || G.room.bounds; return b ? { w: +(b.x1 - b.x0).toFixed(2), d: +(b.z1 - b.z0).toFixed(2), boxes: (G.room.bounds || []).length } : null; },
    outside: (rid, region) => {
      if (region !== 'citadel') G.regions?.ensure?.(region, 'test');
      const d = G.story.doors().find((q) => q.room === rid && (q.region || 'citadel') === region);
      if (!d) return { r: 'no door' };
      const free = (x, z) => { const y = G.physics.groundAt(x, z, 50); return !G.physics.blockedAt?.(x, z, y + 0.3, 0.4); };
      let at = null;
      for (const r of [2.6, 3.4, 2.0]) for (let i = 0; i < 8 && !at; i++) { const a = i * Math.PI / 4, x = d.x + Math.sin(a) * r, z = d.z + Math.cos(a) * r; if (free(x, z)) at = { x, z, a: a + Math.PI }; }
      if (!at) at = { x: d.x + 2.6, z: d.z, a: -Math.PI / 2 };
      // (Citadel is the open world, no room: out of the room we are in, or walked there; rooms161c.mjs's way)
      if (region === 'citadel') { if (G.room) G.exitRoom(at, true, true); else P.go(at.x, at.z, { tol: 0.4 }); } else G.enterRoom(region, at, true);
      G.step(0.5); P.settle();
      return { r: 'out', here: P.here() };
    },
    enter: (rid, region) => { const o = RC.outside(rid, region); const e = P.enter(rid); return { o: o.r, r: e.r, room: G.room?.id, on: RC.onFloor() }; },
    ways: (rid, region) => G.room.exits.map((e0) => { const c = G.room.center, ex = { to: e0.room || e0.to, at: [+(e0.x - c.x).toFixed(2), +(e0.z - c.z).toFixed(2)] }; const o = P.through(e0.x, e0.z); const out = P.here(); const back = P.enter(rid); if (P.here() !== rid) { RC.enter(rid, region); } return { ...ex, r: o.r, out, back: back.r, in: G.room?.id === rid && RC.onFloor() }; }),
    load: (room, x, z) => { G.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); s.room = room; s.hero.x = x; s.hero.z = z; delete s.hero.floor; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle(); const h = G.hero; return { room: G.room?.id, x: +h.pos.x.toFixed(2), z: +h.pos.z.toFixed(2), on: RC.onFloor() }; },
    centre: (rid) => { G.regions.ensure(rid, 'test'); const c = G.regions.centreOf(rid); return { x: c.x, z: c.z }; },
    // (an island chapter: islandlife.js islePhase needs the dig or later; tests/island-people.mjs's way)
    chapter: (key) => { const f = G.flags; P.settle(); Object.assign(f, { prologueDone: true, intro: true, chapterKey: key, c1_water: true, c1_done: true }); f.chapter = G.story.chapters.findIndex((c) => c.key === key); G.hero.hasBall = true; G.story.applyFlags(); G.step(0.2); G.story.refreshCast?.(); return f.chapter; },
    talk: (id) => { const n = P.npc(id); if (!n?.present) return { r: 'absent', id, n: !!n }; const t = P.talk(id); const st = G.state; if (st === 'shop') P.tap('Escape', 0.1); P.settle(); return { r: t.r, state: t.state, st, lines: t.lines }; },
    // the prompt a spot offers (story.interactables: its kind)
    offered: (dx, dz, ax, az) => { RC.go(dx, dz); const c = G.room.center; P.face(c.x + ax, c.z + az); G.step(0.1); const it = G.findInteractable(); return it ? { kind: it.kind, what: it.what } : null; },
  };
};
const boot = async (q) => { await open(page, '?nocine' + q); await menu(page, 'new'); await ev(() => { game.step(0.2); P.settle(); const s = game.room?.searches?.[0]; if (s) P.use(s.x, s.z); const e = game.room?.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); }); await ev(HELP); };

// each room: its region, LBA2's size (W × D), spots to walk to, the old room's spawn and middle (room metres), people
const ROOMS = [
  { id: 'otrhotel', region: 'isle_otringal', W: 35.6, D: 33.0, LW: 35.6, LD: 33.0,
    walk: [[-14.0, 10.4], [-6.0, 4.6], [-1.0, -1.2], [8.0, 0.4], [15.6, 4.4], [1.0, 15.4], [-16.4, 15.4], [-13.2, 6.0], [-13.2, 1.8], [-16.2, -3.6], [-9.6, -7.4],
      [-13.0, -11.5], [-1.0, -12.4], [6.9, -14.0], [16.4, -9.4], [10.4, -11.0], [10.4, -6.4], [-7.0, -1.2], [-7.0, -0.2], [4.0, 5.0]],
    people: ['ot_clerk'], offers: [[7.4, -14.6, 7.4, -16.5, 'ip_machine']],
    old: [[-9.6, 5.2], [0.0, 0.0]], oldSize: [22.0, 16.0, 1] },
  { id: 'otrbar', region: 'isle_otringal', W: 29.0, D: 28.4, LW: 32.1, LD: 31.3,
    walk: [[-13.1, 12.0], [-8.0, 11.4], [-12.6, 8.8], [-7.5, 8.8], [0.0, 13.2], [13.4, 13.4], [13.4, 4.0], [7.0, 4.4], [-4.3, 1.0], [-13.4, 0.0],
      [-9.0, -5.8], [-9.0, -7.6], [-12.8, -7.2], [-2.3, -10.5], [-4.2, -10.5], [0.5, -12.6], [6.2, -5.8], [8.0, -8.6], [12.0, -4.6]],
    people: ['ot_keep', 'ot_boss'], offers: [],
    old: [[-8.6, 5.9], [0.0, 0.0]], oldSize: [20.0, 14.0, 1] },
  { id: 'celtemple', region: 'isle_celebration', W: 19.0, D: 19.0, LW: 20.0, LD: 20.0,
    walk: [[-8.1, 6.4], [-3.8, 6.4], [0.0, 8.6], [6.0, 8.6], [8.6, 8.6], [8.6, -1.2], [7.0, -8.6], [5.7, -6.6], [-5.7, -6.6], [0.0, -5.4],
      [-2.0, -3.0], [1.8, 2.6], [0.0, 3.0], [-6.0, 3.0], [-8.8, -5.6], [-8.6, -8.6], [-2.2, -1.2], [6.0, 4.6]],
    people: [], offers: [],
    old: [[-7.5, 4.4], [0.0, -3.0]], oldSize: [18.0, 15.0, 1] },
  { id: 'terminal', region: 'citadel', W: 33.0, D: 14.0, LW: 34.7, LD: 14.8, flags: { c1_ship: true },
    walk: [[10.6, 5.4], [15.6, 6.2], [15.6, 0.6], [10.6, -2.0], [2.0, -6.2], [-6.0, -4.0], [-13.6, -5.4], [-15.8, -6.2], [-15.6, 6.2], [-13.0, 0.0],
      [-9.9, 0.0], [-5.0, 0.0], [0.0, 6.0], [5.0, 2.0], [-2.6, -2.2], [9.0, -5.2]],
    people: ['ama', 'tavi'], offers: [],
    old: [[4.6, 4.4], [0.0, 0.0]], oldSize: [16.0, 12.0, 2] },
];

const ONLY = process.env.ROOMS ? new Set(process.env.ROOMS.split(',')) : null;
await boot('');
for (const R of ROOMS) {
  if (ONLY && !ONLY.has(R.id)) continue;
  let r = await ev(([id, reg]) => RC.enter(id, reg), [R.id, R.region]);
  check(`${R.id}: in from outside by its door, on its floor`, r.room === R.id && r.on, r);
  if (r.room !== R.id) continue;
  r = await ev(() => ({ size: RC.size(), exits: game.room.exits.map((e) => e.room || e.to) }));
  const pw = r.size && r.size.w / R.LW, pd = r.size && r.size.d / R.LD;
  check(`${R.id}: LBA2's size, each side 90–100 % (${R.LW} × ${R.LD} m)`, pw >= 0.9 && pw <= 1.005 && pd >= 0.9 && pd <= 1.005, { ...r, pw, pd });
  r = await ev((s) => RC.around(s), R.walk);
  check(`${R.id}: walked around (corners, up the stairs, the raised floors, the middle)`, r.every((s) => s.ok), r.filter((s) => !s.ok).length ? r.filter((s) => !s.ok) : r.length);
  if (R.flags) await ev((f) => { Object.assign(game.flags, f); }, R.flags);   // (the terminal: the gate open, the ship at the pad)
  r = await ev(([id, reg]) => RC.ways(id, reg), [R.id, R.region]);
  check(`${R.id}: every door out and back in (${r.map((w) => w.to).join(', ')})`, r.length >= 1 && r.every((w) => w.out !== R.id && w.in), r);
  const c = await ev((id) => RC.centre(id), R.id);
  for (const [x, z] of R.old) {
    r = await ev(([id, x, z]) => RC.load(id, x, z), [R.id, c.x + x, c.z + z]);
    check(`${R.id}: an old save at the old room's (${x}, ${z}) loads on the floor`, r.room === R.id && r.on, r);
  }
  // an island chapter: its people and its pieces
  r = await ev(() => RC.chapter('dig'));
  check(`${R.id}: an island chapter set (the dig)`, r > 0, r);
  await ev(([id, reg]) => { if (P.here() !== id) RC.enter(id, reg); }, [R.id, R.region]);
  for (const p of R.people) {
    r = await ev((id) => RC.talk(id), p);
    check(`${R.id}: ${p} is there and answers`, r.r === 'talked', r);
    await ev(([id, reg]) => { if (P.here() !== id) RC.enter(id, reg); }, [R.id, R.region]);
  }
  for (const [sx, sz, ax, az, kind] of R.offers) {
    r = await ev(([a, b, c2, d]) => RC.offered(a, b, c2, d), [sx, sz, ax, az]);
    check(`${R.id}: ${kind} still offered`, r?.kind === kind, r);
  }
}
await browser.close();

// ---------------------------------------------------------------- ?rooms161=old
({ browser, page } = await launch());
await boot('&rooms161=old');
for (const R of ROOMS) {
  if (ONLY && !ONLY.has(R.id)) continue;
  const r = await ev(([id, reg]) => { const e = RC.enter(id, reg); return { ...e, size: RC.size(), exits: game.room?.exits.length }; }, [R.id, R.region]);
  const [w, d, n] = R.oldSize;
  check(`?rooms161=old: ${R.id} is the old room (${w} × ${d} m, ${n} door${n > 1 ? 's' : ''})`, r.room === R.id && r.size && Math.abs(r.size.w - w) < 0.15 && Math.abs(r.size.d - d) < 0.15 && r.exits === n, r);
}
await browser.close();
done();
