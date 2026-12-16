// ROOMS-161b (ORDER-161 step 3; src/game/rooms161b.js): rooms under 20 % of the original, at the original's size. Short,
// by the game's own movement (the player harness steers with the keys):
//   office  1  in from Citadel by the street door; LBA2 scene 15's size; around all five rooms (reception, Mira's hall,
//              the museum hall, the corridor, the mains room), through both inner doorways each way; out and back in
//           2  the story's things: Gilbert and Mira at their marks on the floor, the pipe map offered, the valve hatch's
//              way out on free floor; a wall between the camera and Twinsen is cut while he stands behind it
//           3  old saves: one where the old small office's desk stood (now outside every floor) loads at the spawn; one
//              on the new floor stays
//           4  ?rooms161=old: the old small office exactly (its size, its one exit)
//   kesh    1  Brosk's house in Kesh (LBA2 scene 39, the bar by the beach): its size; out by its door to Kesh and back in;
//              around the counter, behind it, the three booths, the display tables, the crates' corner
//           2  Dela behind the counter on its floor; the room's two looks (the jars, the sacks)
//           3  old saves: one on the old small room's open floor stays; one where its counter stood (a table now) loads at
//              the spawn
//           4  ?rooms161=old: the old small room exactly
//   globe   1  the globe's room in the sewers (LBA2 scene 34, Sendell's ball room): its size; out by its door to the
//              sewers' hall and back in through the well-house door; around the walk, the dais, the sealed passage
//           2  the story's two things offered: the bleed cock (shut it) and the globe (look)
//           3  old saves: one on the old room's floor (now the dais) stays; one where the globe stands now loads at the spawn
//           4  ?rooms161=old: the old small room exactly
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const CH2 = () => { const G = game; P.settle();
  Object.assign(G.flags, { prologueDone: true, intro: true });
  for (let i = 0; i < 6 && G.flags.chapterKey !== 'project'; i++) { G.story.nextChapter(); P.settle(); G.step(0.5); }
  G.flags.c1_task = true; if (G.story.cur) G.story.cur.morning = false;
  for (let i = 0; i < 40; i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(0.25); }
  G.story.refreshCast?.(); P.settle(); return G.flags.chapterKey; };
const HELP = () => {
  const G = game;
  window.HC = {
    onFloor: (p = G.hero.pos) => { const R = G.room; return !!R && G.onRoomFloor(R, { x: p.x, z: p.z }) && Math.abs(G.hero.pos.y - G.physics.groundAt(G.hero.pos.x, G.hero.pos.z, G.hero.pos.y + 1)) < 0.6; },
    go: (dx, dz) => { const c = G.room.center, r = P.go(c.x + dx, c.z + dz, { tol: 0.5, maxT: 60 }); P.settle(); const d = Math.hypot(G.hero.pos.x - c.x - dx, G.hero.pos.z - c.z - dz); const h = G.hero; return { to: [dx, dz], r: r.r, d: +d.toFixed(2), at: [+(h.pos.x - c.x).toFixed(2), +(h.pos.z - c.z).toFixed(2)], ok: d < 0.9 && G.room?.id === HC.room && HC.onFloor() }; },
    room: 'office',
    around: (spots) => spots.map(([x, z]) => HC.go(x, z)),
    look: (dx, dz, ax, az) => { HC.go(dx, dz); const c = G.room.center; P.face(c.x + ax, c.z + az); G.step(0.1); const it = G.findInteractable(); return it ? { kind: it.kind, key: it.key, id: it.id ?? it.s?.id ?? it.search?.id } : null; },
    size: () => { const bs = [].concat(G.room.bounds || []); if (!bs.length) return null; const x0 = Math.min(...bs.map((b) => b.x0)), x1 = Math.max(...bs.map((b) => b.x1)), z0 = Math.min(...bs.map((b) => b.z0)), z1 = Math.max(...bs.map((b) => b.z1)); return { w: +(x1 - x0).toFixed(2), d: +(z1 - z0).toFixed(2), parts: bs.length }; },
    load: (room, x, z) => { G.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); s.room = room; s.hero.x = x; s.hero.z = z; delete s.hero.floor; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle(); const h = G.hero; return { room: G.room?.id, x: +h.pos.x.toFixed(2), z: +h.pos.z.toFixed(2), on: HC.onFloor() }; },
  };
};
const boot = async (q) => { await open(page, '?nocine' + q); await menu(page, 'new'); const k = await ev(CH2); await ev(HELP); return k; };
const enter = () => ev(() => { const r = P.enter('office'); for (let i = 0; i < 40; i++) { if (game.state === 'dialog') game.input.taps.add('KeyE'); game.step(0.25); } P.settle(); return { r: r.r, room: game.room?.id, on: HC.onFloor() }; });

// ---------------------------------------------------------------- office 1
const key = await boot('');
let r = await enter();
check('office 1: in from Citadel by the street door, on its floor (chapter ' + key + ')', r.room === 'office' && r.on, r);
r = await ev(() => ({ size: HC.size(), exits: game.room.exits.map((e) => e.room || e.to) }));
check('office 1: LBA2 scene 15 size (about 38 × 34 m wall to wall), one way out to the street', r.size && r.size.w > 36 && r.size.d > 32 && r.exits.length === 1 && r.exits[0] === 'outdoor-office', r);
// reception → Mira's hall (door 1) → the museum hall → the corridor → the mains room (door 2), and back the same way
const ROUND = [[13.5, 13.6], [9.5, 6.6], [15.0, 7.2], [7.0, 15.6], [0.5, 15.6], [-1.5, 6.6], [5.5, 6.1], [-5.5, 9.1], [-14.5, 8.6], [-14.5, -3.4], [-4.0, -3.4], [-4.7, -6.6], [-8.5, -9.6], [-11.9, -11.4], [-16.5, -14.4], [-15.5, -9.9],
  [-8.5, -9.6], [-4.7, -6.6], [-13.5, 0.0], [-1.5, 10.0], [7.0, 15.6], [13.5, 13.6]];
r = await ev((s) => HC.around(s), ROUND);
check('office 1: walked round all five rooms and through both inner doorways each way (reception ↔ Mira\'s hall ↔ the museum hall ↔ the corridor ↔ the mains room)', r.every((s) => s.ok), r.filter((s) => !s.ok).length ? r.filter((s) => !s.ok) : r.length + ' spots');
r = await ev(() => { const e = game.room.exits[0]; const o = P.through(e.x, e.z); const out = { r: o.r, room: game.room?.id ?? 'citadel' }; const i = P.enter('office'); P.settle(); return { out, back: { r: i.r, room: game.room?.id, on: HC.onFloor() } }; });
check('office 1: out by the street door to Citadel, and back in', r.out.room !== 'office' && r.back.room === 'office' && r.back.on, r);

// ---------------------------------------------------------------- office 2
r = await ev(() => { const G = game, R = G.room, at = (id) => { const n = G.story.npc?.(id) || G.npcs.find((q) => q.def.id === id); return n ? { present: n.present !== false, on: G.onRoomFloor(R, { x: n.pos.x, z: n.pos.z }), d: +Math.hypot(n.pos.x - R.npcSpots[id].x, n.pos.z - R.npcSpots[id].z).toFixed(2) } : null; };
  const h = R.valveHatch; return { gilbert: at('gilbert'), mira: at('mira'), hatch: h ? { out: G.onRoomFloor(R, { x: h.out.x, z: h.out.z }) } : null, map: HC.look(-0.8, 12.8, -3.3, 12.8) }; });
check('office 2: Gilbert and Mira in the office at their marks, on its floor', r.gilbert?.on && r.mira?.on && r.gilbert.d < 1.5 && r.mira.d < 1.5, r);
check('office 2: the pipe map offered at the hall\'s west wall', JSON.stringify(r.map || {}).includes('pipemap'), r.map);
check('office 2: the valve hatch (CP16) is there, its way out on free floor', r.hatch?.out === true, r.hatch);
r = await ev(() => { HC.go(-4.0, 8.1); game.step(0.2); const cut = (game.room.cut161 || []).filter((w) => w.cut).length; HC.go(13.5, 13.6); game.step(0.2); const cut2 = (game.room.cut161 || []).filter((w) => w.cut).length; return { behind: cut, open: cut2, walls: (game.room.cut161 || []).length }; });
check('office 2: a wall between the camera and Twinsen is cut while he stands behind it, and stands again when he leaves', r.walls > 0 && r.behind > 0 && r.open === 0, r);

// ---------------------------------------------------------------- office 3
r = await ev(() => { const c = game.regions.centreOf('office'); return { desk: HC.load('office', c.x - 1.6, c.z + 0.4), floor: HC.load('office', c.x + 13.5, c.z + 13.6), spawn: [+game.room.spawn.x.toFixed(2), +game.room.spawn.z.toFixed(2)], c: [c.x, c.z] }; });
check('office 3: an old save where the old office\'s desk stood (no floor there now) loads at the spawn, on its floor', r.desk.room === 'office' && r.desk.on && Math.hypot(r.desk.x - r.spawn[0], r.desk.z - r.spawn[1]) < 0.6, r);
check('office 3: a save on the new floor loads there', r.floor.room === 'office' && r.floor.on && Math.hypot(r.floor.x - r.c[0] - 13.5, r.floor.z - r.c[1] - 13.6) < 0.3, r.floor);

// ---------------------------------------------------------------- kesh 1
const toKesh = () => ev(() => { const G = game; G.enterRoom('ih_kesh_house0', null, true); for (let i = 0; i < 60 && (G.trans || G.state !== 'play'); i++) G.step(0.1); P.settle(); HC.room = 'ih_kesh_house0'; return { room: G.room?.id, on: HC.onFloor() }; });
r = await toKesh();
r = await ev(() => { const e = game.room.exits[0]; const o = P.through(e.x, e.z); const out = { r: o.r, room: game.room?.id }; const i = P.enter('ih_kesh_house0'); P.settle(); return { out, back: { r: i.r, room: game.room?.id, on: HC.onFloor() }, size: HC.size(), exits: game.room.exits.map((e) => e.room || e.to) }; });
check('kesh 1: Brosk\'s house: out by its door to Kesh and back in by it, on its floor', r.out.room === 'desert' && r.back.room === 'ih_kesh_house0' && r.back.on, r);
check('kesh 1: LBA2 scene 39 size (13.0 × 18.2 m of floor), one way out', r.size && r.size.w > 12.8 && r.size.d > 18.0 && r.exits.length === 1 && r.exits[0] === 'ih_kesh_house0-out', { size: r.size, exits: r.exits });
const KROUND = [[-3.0, -5.6], [0.9, -5.4], [-3.2, -8.0], [0.9, -5.4], [3.0, -4.0], [4.8, -5.0], [2.4, -1.0], [2.4, 2.5], [2.3, 5.0], [2.3, 8.3], [-0.05, 7.2], [-2.5, 8.3], [-3.2, 5.8], [-2.5, 1.2], [-5.1, 0.0]];
r = await ev((s) => HC.around(s), KROUND);
check('kesh 1: walked round the counter and behind it, the three booths, the display tables, the crates\' corner, back to the door', r.every((s) => s.ok), r.filter((s) => !s.ok).length ? r.filter((s) => !s.ok) : r.length + ' spots');
// ---------------------------------------------------------------- kesh 2
r = await ev(() => { const G = game, n = G.npcs.find((q) => q.def.id === 'ih_dela'); return { dela: n ? { present: n.present !== false, on: G.onRoomFloor(G.room, { x: n.pos.x, z: n.pos.z }), at: [+(n.pos.x - G.room.center.x).toFixed(2), +(n.pos.z - G.room.center.z).toFixed(2)] } : null, jars: HC.look(2.6, 1.3, 3.9, 1.3), sacks: HC.look(4.2, 5.4, 5.6, 5.6) }; });
check('kesh 2: Dela behind the counter, on the floor', r.dela?.present && r.dela.on && r.dela.at[1] < -7.2, r.dela);
check('kesh 2: the room\'s two looks offered (the jars of dates and oil, the sacks)', r.jars?.key === 'ih_kesh_house0' && r.sacks?.key === 'ihk_sacks', { jars: r.jars, sacks: r.sacks });
// ---------------------------------------------------------------- kesh 3
r = await ev(() => { const c = game.regions.centreOf('ih_kesh_house0'); return { open: HC.load('ih_kesh_house0', c.x - 0.85, c.z + 1.5), counter: HC.load('ih_kesh_house0', c.x + 0.6, c.z - 1.43), spawn: [+game.room.spawn.x.toFixed(2), +game.room.spawn.z.toFixed(2)], c: [c.x, c.z] }; });
check('kesh 3: an old save on the old room\'s open floor (its spawn) loads there', r.open.room === 'ih_kesh_house0' && r.open.on && Math.hypot(r.open.x - r.c[0] + 0.85, r.open.z - r.c[1] - 1.5) < 0.3, r.open);
check('kesh 3: an old save where the old counter stood (a display table now) loads at the spawn', r.counter.room === 'ih_kesh_house0' && r.counter.on && Math.hypot(r.counter.x - r.spawn[0], r.counter.z - r.spawn[1]) < 0.6, r);

// ---------------------------------------------------------------- globe 1
const toGlobe = () => ev(() => { const G = game; G.enterRoom('sewerglobe', null, true); for (let i = 0; i < 60 && (G.trans || G.state !== 'play'); i++) G.step(0.1); P.settle(); HC.room = 'sewerglobe'; return { room: G.room?.id, on: HC.onFloor() }; });
r = await toGlobe();
r = await ev(async () => { const G = game, e = G.room.exits[0]; const o = P.through(e.x, e.z); const out = { r: o.r, room: G.room?.id };
  const m = await import('/src/game/sewers.js'); G.flags.sw_gdoor = true; m.SEWER.hall.setDoor('globe', true, true);
  const ge = G.room.exits.find((q) => q.room === 'sewerglobe'); const i = ge ? P.through(ge.x, ge.z) : { r: 'no door' }; P.settle();
  return { out, back: { r: i.r, room: G.room?.id, on: HC.onFloor() }, size: HC.size(), exits: G.room.exits.map((q) => q.room || q.to) }; });
check('globe 1: out by its door to the sewers\' hall, and back in through the well-house door, on its floor', r.out.room === 'sewer' && r.back.room === 'sewerglobe' && r.back.on, r);
check('globe 1: LBA2 scene 34 size (17.4 × 13.9 m with the sealed passage), one way out', r.size && r.size.w > 16.5 && r.size.d > 13.0 && r.exits.length === 1 && r.exits[0] === 'sewer', { size: r.size, exits: r.exits });
const GROUND = [[1.235, 2.75], [-0.285, -0.5], [-1.785, -5.05], [7.415, -6.25], [7.415, -0.25], [-7.285, -0.65], [-5.085, 2.75], [-4.585, 5.55], [3.6, 4.0], [0.915, 5.8]];
r = await ev((s) => HC.around(s), GROUND);
check('globe 1: walked onto the dais, the north and east walk, into the sealed passage\'s recess, the south walk, back to the door', r.every((s) => s.ok), r.filter((s) => !s.ok).length ? r.filter((s) => !s.ok) : r.length + ' spots');
// ---------------------------------------------------------------- globe 2
r = await ev(() => { game.flags.sw_globe = false; return { cock: HC.look(-0.285, -0.5, -0.285, -1.25), globe: HC.look(1.235, 1.1, 1.235, 0.15) }; });
check('globe 2: the bleed cock (shut it) and the globe (look) offered from their spots', r.cock?.kind === 'swcock' && r.globe?.kind === 'swglobe', r);
// ---------------------------------------------------------------- globe 3
r = await ev(() => { const c = game.regions.centreOf('sewerglobe'); return { old: HC.load('sewerglobe', c.x, c.z + 1.35), globe: HC.load('sewerglobe', c.x + 1.2, c.z + 0.15), spawn: [+game.room.spawn.x.toFixed(2), +game.room.spawn.z.toFixed(2)], c: [c.x, c.z] }; });
check('globe 3: an old save on the old room\'s floor (its spawn; the dais now) loads there', r.old.room === 'sewerglobe' && r.old.on && Math.hypot(r.old.x - r.c[0], r.old.z - r.c[1] - 1.35) < 0.3, r.old);
check('globe 3: an old save where the globe stands now loads at the spawn', r.globe.room === 'sewerglobe' && r.globe.on && Math.hypot(r.globe.x - r.spawn[0], r.globe.z - r.spawn[1]) < 0.6, r);
await browser.close();

// ---------------------------------------------------------------- office 4 ?rooms161=old
({ browser, page } = await launch());
await boot('&rooms161=old');
r = await enter();
const old = await ev(() => ({ size: HC.size(), exits: game.room.exits.map((e) => e.room || e.to), on: HC.onFloor() }));
check('office 4: ?rooms161=old: the old small office (about 8 × 7 m), its one exit to the street', r.room === 'office' && old.on && old.size.w < 9 && old.size.d < 8 && old.exits.length === 1 && old.exits[0] === 'outdoor-office', { r, old });
r = await toKesh();
const oldK = await ev(() => ({ size: HC.size(), exits: game.room.exits.map((e) => e.room || e.to), on: HC.onFloor() }));
check('kesh 4: ?rooms161=old: the old small room (4.5 × 5.7 m), its one exit', r.room === 'ih_kesh_house0' && oldK.on && oldK.size.w < 5 && oldK.size.d < 6 && oldK.exits.length === 1, { r, oldK });
r = await toGlobe();
const oldG = await ev(() => ({ size: HC.size(), exits: game.room.exits.map((e) => e.room || e.to), on: HC.onFloor() }));
check('globe 4: ?rooms161=old: the old small room (6.4 × 5.4 m), its one exit to the hall', r.room === 'sewerglobe' && oldG.on && oldG.size.w < 7 && oldG.size.d < 6 && oldG.exits.length === 1 && oldG.exits[0] === 'sewer', { r, oldG });
await browser.close();
done();
