// ROOMS-161 step 2 (ORDER-161; src/game/temple161.js, temple161plan.js): the Temple of Bù at LBA2's size: the upper
// temple (buhall, S10), downstairs (butemple, S11), the ship hall (bu_ship, S12), the craft (bu_craft, S114), the well
// (bu_well, S127). Short, by the game's own movement (the player harness steers with the keys):
//   0  ?rooms161=old: today's two rooms exactly (their size, their exits, no park door, no well door); their spots kept
//      for 3
//   1  chapter 5 (base-07): each room loads, on its floor; the sizes LBA2's (55.5 m; 16.5 × 18.2; 7.9)
//   2  every door both ways: the ridge door and the park door ↔ the upper temple; the stair ↔ downstairs; downstairs ↔
//      the maze, ↔ the dig (its old way out), ↔ the ship hall; the ship hall ↔ the craft; the park's well ↔ the shaft;
//      the shaft's pit down into the upper temple (LBA2's one way)
//   3  walked around each room (spots spread over its floor, every one reached; downstairs' low floor by the Project's
//      ladder, TEMPLE-163)
//   4  old saves at the old rooms' spots (spawns, doors, middles) load on a free floor spot of the new room
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const ROOMS = ['buhall', 'butemple', 'bu_ship', 'bu_craft', 'bu_well'];
const HELP = () => {
  const G = game;
  window.TT = {
    onFloor: () => { const h = G.hero, R = G.room; return !!R && G.onRoomFloor(R, { x: h.pos.x, z: h.pos.z }) && Math.abs(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 1)) < 0.6; },
    here: () => ({ room: G.room?.id, x: +G.hero.pos.x.toFixed(2), y: +G.hero.pos.y.toFixed(2), z: +G.hero.pos.z.toFixed(2), on: TT.onFloor() }),
    size: (id) => { const b = G.rooms[id].bounds?.[0] || G.rooms[id].bounds; return b ? { w: +(b.x1 - b.x0).toFixed(2), d: +(b.z1 - b.z0).toFixed(2) } : null; },
    exits: (id) => G.rooms[id].exits.map((e) => [e.room || e.to, +e.x.toFixed(2), +e.z.toFixed(2)]),
    // in by a door outdoors (from dz metres on its outward side: the ridge door faces −z, the park's door and the well +z), out by the room's way back
    door: (room, which, dz = 3.0) => { const ds = G.story.doors().filter((q) => q.room === room && q.region === 'desert'); const d = which ? ds.find(which) : ds[0]; if (!d) return { r: 'no door' };
      const o = G.rooms.desert.group.position; G.enterRoom('desert', { x: d.x, z: d.z + dz, a: dz > 0 ? Math.PI : 0 }, true); G.step(0.5); P.settle();
      const r = P.through(d.x, d.z); P.settle(); return { r: r.r, ...TT.here(), door: [+(d.x - o.x).toFixed(1), +(d.z - o.z).toFixed(1)] }; },
    // through the current room's exit to (room) or (to), then report where he is
    out: (key) => { const e = G.room.exits.find((x) => x.room === key || x.to === key); if (!e) return { r: 'no exit to ' + key, ...TT.here() };
      let r = P.through(e.x, e.z); P.settle();
      // (TALKFIX-2012: a remark that opened on the way stopped the walk — the old last room's "I remember this room."
      //  (TEMPLE-163) —: read, walk on to the way out, once, as P.enter does)
      if (r.r === 'state:dialog' && G.room?.exits?.includes(e)) { r = P.through(e.x, e.z); P.settle(); }
      return { r: r.r, ...TT.here() }; },
    // spots spread over the room's walkable cells: the walkable cell nearest each of a 3 × 3 lattice of points
    spots: () => { const T = G.room.t161; if (!T) return []; const out = [];
      for (const fa of [0.15, 0.5, 0.85]) for (const fb of [0.15, 0.5, 0.85]) {
        let best = null, bd = 1e9;
        for (let b = 1; b < T.NJ - 1; b++) for (let a = 1; a < T.NI - 1; a++) { if (!T.main[b * T.NI + a]) continue;
          // (a cell whose neighbours are walkable too: away from a wall's foot)
          if (!(T.main[b * T.NI + a + 1] && T.main[b * T.NI + a - 1] && T.main[(b + 1) * T.NI + a] && T.main[(b - 1) * T.NI + a])) continue;
          const d = Math.hypot(a - fa * T.NI, b - fb * T.NJ); if (d < bd) { bd = d; best = [a, b]; } }
        if (best && !out.some((q) => q[0] === best[0] && q[1] === best[1])) out.push(best);
      }
      return out.map(([a, b]) => T.cell(a, b)); },
    // walk to a spot the long way round as a player would: along the plan's own cells (a breadth-first path over the
    // cells he can walk, a layer's step at most), steering to every 4th cell of it by the keys; round the ways out
    // (TALKFIX-2012: TEMPLE-163 took downstairs' ramp away: the east floor and the snakes' court under the landing's lip
    //  are reached by the Project's ladder (or the cart), not by walking. With no walk to a spot, he takes the ladder as a
    //  player would, by E at its top or foot (story/temple163.js ladderDown / ladderUp), and walks on from there)
    walk: (s, depth = 0) => { const R = G.room, T = R.t161, NI = T.NI, h = G.hero;
      const cellOf = (x, z) => { let best = -1, bd = 1e9; for (let b = 0; b < T.NJ; b++) for (let a = 0; a < NI; a++) if (T.main[b * NI + a]) { const c = T.cell(a, b), d = Math.hypot(c.x - x, c.z - z); if (d < bd) { bd = d; best = b * NI + a; } } return best; };
      // (round the room's ways out, as a player walks round a stairwell he does not mean to take)
      // (TALKFIX-2012: when that finds no way, not round the one he has just come in by, nor the one by the spot he walks
      //  to: their landings are the way in and the place he means to stand)
      const h0 = { x: h.pos.x, z: h.pos.z }, ends = (w) => Math.hypot(w.x - h0.x, w.z - h0.z) < 2.6 || Math.hypot(w.x - s.x, w.z - s.z) < 2.6;
      let relax = false;
      const near = (m) => { const w = T.cell(m % NI, Math.floor(m / NI)); return R.exits.some((e) => Math.hypot(e.x - w.x, e.z - w.z) < e.r + (relax && ends(w) ? 0.3 : 0.9)); };
      const pathOf = (from, to) => { const prev = new Int32Array(NI * T.NJ).fill(-1), q = [from]; prev[from] = from;
        while (q.length) { const n = q.shift(); if (n === to) break; const a = n % NI, b = (n - a) / NI;
          for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = (b + db) * NI + a + da; if (a + da < 0 || a + da >= NI || b + db < 0 || b + db >= T.NJ || !T.main[m] || prev[m] >= 0) continue; if (Math.abs(T.H[b + db][a + da] - T.H[b][a]) > 1 || (near(m) && !(relax && m === to))) continue; prev[m] = n; q.push(m); } }
        if (prev[to] < 0) return null;
        const path = []; for (let n = to; n !== from; n = prev[n]) path.unshift(n); return path; };
      const from = cellOf(h.pos.x, h.pos.z), to = cellOf(s.x, s.z), L = R.id === 'butemple' && G.story.t163?.on ? R.t163?.ladder : null;
      let path = null;
      for (relax of [false, true]) {
        path = pathOf(from, to); if (path) break;
        if (!L?.open || depth >= 2) continue;
        for (const [a, b] of [[L.top, L.foot], [L.foot, L.top]]) {
          if (!pathOf(from, cellOf(a.x, a.z)) || !pathOf(cellOf(b.x, b.z), to)) continue;
          const w = TT.walk(a, depth + 1); P.use(a.x, a.z, { kind: 't163' }); P.settle();
          const r = TT.walk(s, depth + 1); return { ...r, legs: (w.legs || 0) + (r.legs || 0), ladder: true };
        }
      }
      const way = (path || []).filter((_, k) => k % 4 === 3).map((n) => T.cell(n % NI, Math.floor(n / NI)));
      let r = { r: 'no path' };
      for (const w of way) { r = P.go(w.x, w.z, { tol: 0.6, maxT: 30 }); if (r.r !== 'arrived') break; }
      r = P.go(s.x, s.z, { tol: 0.5, maxT: 30 }); P.settle(); return { ...r, legs: way.length, ...(path ? {} : { path: 'none' }) }; },
    around: () => { const R = G.room, res = [];
      for (const s of TT.spots()) { if (!R.t161.free(s.x, s.z, s.y) || R.exits.some((e) => Math.hypot(e.x - s.x, e.z - s.z) < e.r + 1.2)) continue;
        const r = TT.walk(s); const d = Math.hypot(G.hero.pos.x - s.x, G.hero.pos.z - s.z);
        res.push({ to: [+(s.x - R.center.x).toFixed(1), +(s.z - R.center.z).toFixed(1)], r: r.r, legs: r.legs, ...(r.ladder ? { ladder: true } : {}), d: +d.toFixed(2), ok: d < 0.9 && G.room === R && TT.onFloor() }); }
      return res; },
    load: (room, x, z) => { G.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); s.room = room; s.hero.x = x; s.hero.z = z; delete s.hero.floor; delete s.hero.y; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle();
      const h = G.hero, R = G.room, T = R?.t161; let free = null; if (T) { free = T.free(h.pos.x, h.pos.z, h.pos.y); }
      return { ...TT.here(), free, from: [x, z] }; },
  };
};
const fromSave = async (name, q) => {
  const v = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
  await open(page, '?nocine&templehalls=old' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine&templehalls=old' + q); await menu(page, 'continue');
  await ev(HELP); await ev(() => { P.settle(); for (const id of ['desert', 'buhall', 'butemple', 'bu_ship', 'bu_craft', 'bu_well']) game.regions?.ensure?.(id, 'test'); game.story.bu?.apply?.(); });
};

// ---------------------------------------------------------------- 0 ?rooms161=old
await fromSave('base-07.save.json', '&rooms161=old');
let r = await ev(() => { const G = game, out = {};
  for (const id of ['buhall', 'butemple']) { const R = G.rooms[id]; const b = R.bounds?.[0] || R.bounds;
    out[id] = { size: TT.size(id), exits: TT.exits(id), spawn: [+R.spawn.x.toFixed(2), +R.spawn.z.toFixed(2)],
      spots: [[R.spawn.x, R.spawn.z], ...Object.values(R.entries || {}).map((e) => [e.x, e.z]), [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2], [b.x0 + 1.0, b.z0 + 1.0], [b.x1 - 1.0, b.z1 - 1.0]] }; }
  out.doors = G.story.doors().filter((q) => q.region === 'desert' && ['buhall', 'bu_well'].includes(q.room)).map((q) => q.room);
  out.side = !!G.rooms.bu_ship;
  return out; });
const OLD = r;
check('0 ?rooms161=old: today\'s upper hall and downstairs (their sizes under 30 m, their own exits), one door to the hall outdoors, no well door, no park door', r.buhall.size.w < 30 && r.butemple.size.w < 40 && r.buhall.exits.every((e) => ['bu70-out', 'butemple'].includes(e[0])) && !r.butemple.exits.some((e) => e[0] === 'bu_ship') && r.doors.length === 1 && r.doors[0] === 'buhall', { buhall: { size: r.buhall.size, exits: r.buhall.exits }, butemple: { size: r.butemple.size, exits: r.butemple.exits }, doors: r.doors });
r = await ev(() => { const a = TT.door('buhall', null, -3.0); const b = TT.out('bu70-out'); return { a, b }; });
check('0 ?rooms161=old: in by the ridge door, on the old hall\'s floor, and out', r.a.room === 'buhall' && r.a.on && r.b.room === 'desert', r);
await browser.close();

// ---------------------------------------------------------------- 1 the rooms load (chapter 5)
({ browser, page } = await launch());
await fromSave('base-07.save.json', '');
r = await ev(() => ({ chapter: game.story.cur?.key, open: game.story.bu?.open, down: game.story.bu?.down, steel: game.story.bu?.steel }));
check('1 base-07 (chapter 5): the temple open, the stair cleared, the steel doors open', r.open && r.down && r.steel, r);
r = await ev((ROOMS) => ROOMS.map((id) => { const R = game.rooms[id]; game.enterRoom(id, null, true, true); game.step(0.5); P.settle(); return { id, size: TT.size(id), ...TT.here(), cols: R.colliders.length }; }), ROOMS);
const sz = Object.fromEntries(r.map((q) => [q.id, q.size]));
check('1 each room loads, on its floor at its spawn', r.every((q) => q.room === q.id && q.on), r);
check('1 the sizes: upper temple, downstairs and the ship hall 55.5 m square; the craft 16.5 × 18.2 m; the well 7.9 m', ['buhall', 'butemple', 'bu_ship'].every((id) => Math.abs(sz[id].w - 55.5) < 1 && Math.abs(sz[id].d - 55.5) < 1) && Math.abs(sz.bu_craft.w - 16.5) < 1 && Math.abs(sz.bu_craft.d - 18.2) < 1 && Math.abs(sz.bu_well.w - 7.9) < 1, sz);

// ---------------------------------------------------------------- 2 every door both ways
r = await ev(() => { const o = {};
  o.ridgeIn = TT.door('buhall', (d) => !d.spawn, -3.0); o.ridgeOut = TT.out('bu70-out');
  o.parkIn = TT.door('buhall', (d) => !!d.spawn); o.parkOut = TT.out('bu161-park');
  return o; });
check('2 the ridge door into the upper temple and out by it', r.ridgeIn.room === 'buhall' && r.ridgeIn.on && r.ridgeOut.room === 'desert' && r.ridgeOut.on, { in: r.ridgeIn, out: r.ridgeOut });
// (TALKFIX-2012: DESERT-1812 b/D6 moved the park's door to the low door under the new front's stair, desert1812plan.js
//  DOOR1812 (desert-local 49.7, −83.5, 0.3 m before the door's face so he reaches it); ?desert1812=old keeps 49.7, −83.8.
//  The plan's own PARK_DOOR is the spot to compare)
const PD = await ev(async () => { const { PARK_DOOR } = await import('/src/game/temple161plan.js'); return [PARK_DOOR.x, PARK_DOOR.z]; });
check(`2 the park door (desert-local ${PD[0]}, ${PD[1]}: temple161plan.js PARK_DOOR) into the upper temple and out by it to the park`, r.parkIn.room === 'buhall' && r.parkIn.on && Math.abs(r.parkIn.door[0] - PD[0]) < 0.1 && Math.abs(r.parkIn.door[1] - PD[1]) < 0.1 && r.parkOut.room === 'desert' && r.parkOut.on, { in: r.parkIn, out: r.parkOut, PARK_DOOR: PD });
r = await ev(() => { const o = {}; o.hall = TT.door('buhall', (d) => !d.spawn, -3.0); o.down = TT.out('butemple'); o.up = TT.out('buhall'); o.down2 = TT.out('butemple'); return o; });
check('2 the upper temple\'s stair down into downstairs, and back up', r.down.room === 'butemple' && r.down.on && r.up.room === 'buhall' && r.up.on && r.down2.room === 'butemple', r);
// (TALKFIX-2012: TEMPLE-163 leads the court's stair down to the tour's old last room (bu_old) first, the maze through its
//  east door; the maze's way back still comes up the stair into downstairs. ?temple163=old: the stair straight to the maze.
//  The court lies on the low floor: walked to by the Project's ladder, TT.walk)
r = await ev(() => { const o = {}, R = game.rooms.butemple, t163 = R.exits.some((e) => e.room === 'bu_old');
  const h0 = TT.here();
  if (t163) { o.court = TT.walk(R.entries.bu_old); o.old = TT.out('bu_old'); }
  o.maze = TT.out('bumaze'); o.back = P.enter('butemple'); o.backAt = TT.here();
  // (back up the ladder to where he came down the stair: the chains below start from there, as before)
  if (t163 && game.room === R) { o.up = TT.walk({ x: h0.x, z: h0.z }); o.upAt = TT.here(); }
  return { t163, ...o }; });
check('2 downstairs ↔ the maze (kept as it is; with TEMPLE-163 through the old last room)', (!r.t163 || (r.old.room === 'bu_old' && r.upAt?.on)) && r.maze.room === 'bumaze' && r.backAt.room === 'butemple' && r.backAt.on, r);
r = await ev(() => { const o = {}; o.out = TT.out('bu-out'); o.back = P.enter('butemple'); o.backAt = TT.here(); return o; });
check('2 downstairs ↔ the dig (its old way out, and in again)', r.out.room === 'desert' && r.backAt.room === 'butemple' && r.backAt.on, r);
r = await ev(() => { const o = {}; o.ship = TT.out('bu_ship'); o.craft = TT.out('bu_craft'); o.craftBack = TT.out('bu_ship'); o.temple = TT.out('butemple'); return o; });
check('2 downstairs ↔ the ship hall by the steel doors; the ship hall ↔ the craft', r.ship.room === 'bu_ship' && r.ship.on && r.craft.room === 'bu_craft' && r.craft.on && r.craftBack.room === 'bu_ship' && r.craftBack.on && r.temple.room === 'butemple' && r.temple.on, r);
r = await ev(() => { const o = {}; o.exits = TT.exits('bu_ship').map((e) => e[0]); return o; });
check('2 the ship hall\'s water way to the Hacienda shut (ORDER-162): its only exits downstairs and the craft', r.exits.length === 2 && r.exits.includes('butemple') && r.exits.includes('bu_craft'), r);
r = await ev(() => { const o = {}; o.wellIn = TT.door('bu_well'); o.wellOut = TT.out('bu161-well'); o.wellIn2 = TT.door('bu_well'); o.pit = TT.out('buhall'); return o; });
check('2 the park\'s well ↔ the shaft (down and up the rope); the shaft\'s pit drops into the upper temple, on its floor', r.wellIn.room === 'bu_well' && r.wellIn.on && r.wellOut.room === 'desert' && r.wellOut.on && r.wellIn2.room === 'bu_well' && r.pit.room === 'buhall' && r.pit.on, r);

// ---------------------------------------------------------------- 3 walked around each room
for (const id of ROOMS) {
  r = await ev((id) => { game.enterRoom(id, null, true, true); game.step(0.5); P.settle(); return TT.around(); }, id);
  check(`3 ${id}: walked to spots spread over its floor (the well: its two corners clear of the rope and the pit), every one reached`, r.length >= (id === 'bu_well' ? 2 : 3) && r.every((s) => s.ok), r);
}

// ---------------------------------------------------------------- 4 old saves
r = await ev((OLD) => { const out = [];
  for (const id of ['buhall', 'butemple']) for (const [x, z] of OLD[id].spots) out.push({ id, ...TT.load(id, x, z) });
  return out; }, OLD);
check('4 old saves at the old rooms\' spawns, doors, middles and corners: each loads in its room on a free floor spot', r.every((q) => q.room === q.id && q.on && q.free !== false), r);
await browser.close();
done();
