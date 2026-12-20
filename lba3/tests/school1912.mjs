// SCHOOL-1912 (src/game/rooms161e.js buildFoyer161 / buildSchool161, rooms161d.js buildSchoolPractice161;
// ?school1912=old: the rooms as they were): the School of Magic's three rooms in LBA2's chain, the mask → S28 (the
// entrance hall) → S27 (the study hall) → S33 (the practice room). LBA2's door zones and arrival spots in each scene's
// own cells (setup/lba2study/doors/links_orig.csv), turned into each room's metres by its frame (rooms161e.js).
// Short, by the game's own movement (the player harness steers with the keys; A* over the rooms' floors):
//   1  every link both ways from the mask's door, walked: each arrival within 1 m of LBA2's spot (1.15 m where LBA2's
//      spot is on a wall's face: he lands a body's width off it, 0.35 m, and takes his step in, 0.75 m), facing as there (0.5 rad), and
//      he stays 3 s standing still in that room; out of the chin door onto the valley; the chain again (repeat entry)
//   2  every door at LBA2's zone (1 m); no door from the entrance hall to the practice room any more
//   3  the story's spots reachable on foot: the graduates' board, Hougo, Ker'aooc, the remedies, the star chest, the
//      crate's way and Teb and Tabata, the practice room's line, its lever, its tallies, the bell, Tiko's stops
//   4  old saves standing where the old rooms put him load in their room, on the floor and free
//   5  the switch: ?school1912=old has every exit and arrival as before, exactly; saves made in the new rooms load there
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const PI = Math.PI;
// LBA2's arrivals [room, i, j, facing] (0 looks to +z, π/2 to +x)
const ORIG = {
  fromValley: ['schoolfoyer', 55, 21, PI], fromStudy: ['schoolfoyer', 56, 1, 0],
  fromFoyer: ['school', 57, 41, PI], fromPractice: ['school', 22, 9, PI / 2],
  fromHall: ['schoolpractice', 14, 8, -PI / 2],
};
// LBA2's doors [room, to, i, j]
const DOORS = [['schoolfoyer', 'school-out', 53.5, 22.5], ['schoolfoyer', 'school', 57.5, 0.5], ['school', 'schoolfoyer', 58.5, 42.5], ['school', 'schoolpractice', 21.5, 10.5], ['schoolpractice', 'school', 15.5, 9.5]];
// the rooms as they were (?school1912=old), room metres: exits [to, x, z], entries {from: [x, z]}, spawn [x, z]
const OLD = {
  schoolfoyer: { exits: [['school-out', 1.95, 13.05], ['school', 3.4, -8.7], ['schoolpractice', -8.7, 1.8]], entries: { school: [3.4, -7.5], schoolpractice: [-7.5, 1.8] }, spawn: [1.95, 11.9] },
  school: { exits: [['schoolfoyer', 14.24, 17.055]], entries: { schoolfoyer: [14.24, 15.655] }, spawn: [14.24, 15.655] },
  schoolpractice: { exits: [['schoolfoyer', 6.65, -2.2]], entries: { schoolfoyer: [5.45, -2.2] }, spawn: [5.45, -2.2] },
};

const HELP = () => {
  const G = game, S = 0.89, W = 41 * S, D = 39 * S;
  const FR = {   // each room's LBA2 cell (i, j) → its own metres
    schoolfoyer: (i, j) => [(i - 41) * 0.867 - 9.6, j * 0.867 - 8.6],
    school: (i, j) => [(i - 22) * S - W / 2, (j - 3) * S - D / 2],
    schoolpractice: (i, j) => [i * 0.867 - 6.95, (j - 3) * 0.867 - 8.25],
  };
  const r2 = (v) => +v.toFixed(2);
  window.TT = {
    onFloor: () => { const h = G.hero, R = G.room; return !!R && G.onRoomFloor(R, { x: h.pos.x, z: h.pos.z }) && Math.abs(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 1)) < 0.6; },
    free: () => { const h = G.hero; return !G.physics.blockedAt(h.pos.x, h.pos.z, h.pos.y, 0.15); },
    c: (id) => G.rooms[id].center,
    world: (id, i, j) => { const [x, z] = FR[id](i, j), c = TT.c(id); return { x: c.x + x, z: c.z + z }; },
    local: (id, x, z) => { const c = TT.c(id); return [r2(x - c.x), r2(z - c.z)]; },
    here: () => { const h = G.hero, id = G.room?.id; const o = { room: id, x: r2(h.pos.x), z: r2(h.pos.z), y: r2(h.pos.y), a: r2(h.angle), on: TT.onFloor() }; if (G.rooms[id] && !G.room.outdoor) o.at = TT.local(id, h.pos.x, h.pos.z); return o; },
    // how far from LBA2's spot (metres) and its facing (radians)
    vs: (o, want) => { const [id, i, j, a] = want; if (o.room !== id) return { ...o, d: 99, da: 9 }; const w = TT.world(id, i, j); const da = Math.abs(Math.atan2(Math.sin(o.a - a), Math.cos(o.a - a))); return { ...o, d: r2(Math.hypot(o.x - w.x, o.z - w.z)), da: r2(da) }; },
    exit: (key) => G.room.exits.find((x) => x.room === key || x.to === key),
    // after his step in he stands still 3 s: still in that room (no door's trigger under him)
    stay: () => { const o = TT.here(); for (let i = 0; i < 90; i++) G.step(1 / 30); o.stays = G.room?.id === o.room && !G.trans; o.free = TT.free(); return o; },
    // through the current room's door to `key` by the keys, from wherever he is (A* across the room)
    out: (key) => { const e = TT.exit(key); if (!e) return { r: 'no exit to ' + key, ...TT.here() }; const r = P.through(e.x, e.z, { maxT: 240 }); P.settle(); return { r: r.r, ...TT.stay() }; },
    // in by the mask's chin door from 3 m out in the valley
    door: () => { const d = G.story.doors().find((q) => q.room === 'schoolfoyer' && q.region === 'desert'); if (!d) return { r: 'no door' };
      G.enterRoom('desert', { x: d.x, z: d.z - 3.0, a: 0 }, true); G.step(0.5); P.settle(); const r = P.through(d.x, d.z); P.settle(); return { r: r.r, ...TT.stay() }; },
    maskAt: () => { const o = G.rooms.desert.group.position, d = G.story.doors().find((q) => q.room === 'schoolfoyer' && q.region === 'desert'); return { door: [r2(d.x - o.x), r2(d.z - o.z)], hero: [r2(G.hero.pos.x - o.x), r2(G.hero.pos.z - o.z)] }; },
    exits: (id) => G.rooms[id].exits.map((e) => [e.room || e.to, ...TT.local(id, e.x, e.z)]),
    entries: (id) => Object.fromEntries(Object.entries(G.rooms[id].entries || {}).map(([k, e]) => [k, TT.local(id, e.x, e.z)])),
    // the distance from each of LBA2's doors to ours (room metres)
    doors: (DO) => DO.map(([id, to, i, j]) => { const e = G.rooms[id].exits.find((x) => (x.room || x.to) === to); if (!e) return { id, to, d: 99 }; const [wx, wz] = FR[id](i, j), [ex, ez] = TT.local(id, e.x, e.z); return { id, to, at: [ex, ez], orig: [r2(wx), r2(wz)], d: r2(Math.hypot(ex - wx, ez - wz)) }; }),
    // walk to a spot of a room (its metres): arrived within tol, on the floor
    reach: (id, x, z, tol = 1.2) => { if (G.room?.id !== id) P.enter(id); const c = TT.c(id), r = P.go(c.x + x, c.z + z, { tol, maxT: 120 }); P.settle(); const h = G.hero, d = Math.hypot(h.pos.x - c.x - x, h.pos.z - c.z - z); return { id, to: [r2(x), r2(z)], r: r.r, d: r2(d), ok: G.room?.id === id && d <= tol + 0.15 }; },
    load: (room, x, z) => { G.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); s.room = room; s.hero.x = x; s.hero.z = z; delete s.hero.floor; delete s.hero.y; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle();
      return { ...TT.stay(), from: TT.local(room, x, z) }; },
  };
};
const fromSave = async (name, q) => {
  const v = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine' + q);
  // (the title's Continue by a real click; a loaded machine takes more than the helper's minute to build the save's world)
  await page.click('[data-act="continue"]', { timeout: 300000 }); await ev(() => { game.testFreeze = true; game.step(0.2); });
  await ev(HELP); await ev(() => { P.settle(); for (const id of ['desert', 'schoolfoyer', 'school', 'schoolpractice']) game.regions?.ensure?.(id, 'test'); });
};
const ok1 = (o, m = 1.0) => o.d <= m && o.da <= 0.5 && o.on && o.stays !== false && o.free !== false;
const near = (a, b, t = 0.06) => Math.abs(a[0] - b[0]) < t && Math.abs(a[1] - b[1]) < t;

// ---------------------------------------------------------------- 1 the chain, walked (chapter 5)
await fromSave('base-07.save.json', '');
let r = await ev((O) => { const o = {};
  o.in = TT.vs(TT.door(), O.fromValley);
  o.study = TT.vs(TT.out('school'), O.fromFoyer);
  o.practice = TT.vs(TT.out('schoolpractice'), O.fromHall);
  o.back = TT.vs(TT.out('school'), O.fromPractice);
  o.hall = TT.vs(TT.out('schoolfoyer'), O.fromStudy);
  o.out = TT.out('school-out'); o.mask = TT.maskAt();
  return o; }, ORIG);
console.log('ARRIVALS', JSON.stringify({ in: r.in, study: r.study, practice: r.practice, back: r.back, hall: r.hall }));
check('1 the mask\'s chin door into the entrance hall: in its way in, facing north (S28 cell 55, 21)', ok1(r.in), r.in);
check('1 the entrance hall\'s back door into the study hall: by its door, facing north (S27 cell 57, 41)', ok1(r.study), r.study);
check('1 across the study hall and up to the rector\'s dais, its west door into the practice room: facing west (S33 cell 14, 8)', ok1(r.practice), r.practice);
check('1 the practice room\'s door back into the study hall: by the west door, facing east (S27 cell 22, 9; on the wall\'s face: 1.15 m)', ok1(r.back, 1.15), r.back);
check('1 the study hall\'s door back to the entrance hall: by its back door, facing south (S28 cell 56, 1; on the wall\'s face: 1.15 m)', ok1(r.hall, 1.15), r.hall);
check('1 out by the way in and the chin door onto the valley, by the mask', r.out.room === 'desert' && r.out.on && Math.hypot(r.mask.hero[0] - r.mask.door[0], r.mask.hero[1] - r.mask.door[1]) < 4, { out: r.out, mask: r.mask });
r = await ev((O) => { const o = {};
  o.in = TT.vs(TT.door(), O.fromValley); o.study = TT.vs(TT.out('school'), O.fromFoyer); o.practice = TT.vs(TT.out('schoolpractice'), O.fromHall);
  o.study2 = TT.vs(TT.out('school'), O.fromPractice); o.hall = TT.vs(TT.out('schoolfoyer'), O.fromStudy); o.out = TT.out('school-out');
  return o; }, ORIG);
check('1 the chain again (repeat entry): the same arrivals, out onto the valley', ok1(r.in) && ok1(r.study) && ok1(r.practice) && ok1(r.study2, 1.15) && ok1(r.hall, 1.15) && r.out.room === 'desert', r);

// ---------------------------------------------------------------- 2 the doors
r = await ev((DO) => ({ doors: TT.doors(DO), foyer: TT.exits('schoolfoyer'), school: TT.exits('school'), practice: TT.exits('schoolpractice') }), DOORS);
console.log('DOORS', JSON.stringify(r.doors));
check('2 every door at LBA2\'s zone (within 1 m)', r.doors.every((d) => d.d <= 1.0), r.doors);
check('2 no door from the entrance hall to the practice room; the practice room opens only on the study hall', !r.foyer.some((e) => e[0] === 'schoolpractice') && r.practice.length === 1 && r.practice[0][0] === 'school' && r.foyer.length === 2 && r.school.length === 2, r);

// ---------------------------------------------------------------- 3 the story's spots on foot
const S3 = [];
S3.push(...await ev(() => { const G = game, out = [], F = G.rooms.schoolfoyer, b = F.dp1Board;
  TT.door();
  out.push(['board', TT.reach('schoolfoyer', ...TT.local('schoolfoyer', b.x, b.z), 1.0)]);
  for (const [k, p] of [['crate0', [1.0, 5.55]], ['crate3', [-7.0, 2.7]], ['teb', [-7.0, -1.6]], ['tabata', [-6.3, 0.3]]]) out.push([k, TT.reach('schoolfoyer', ...p, 1.0)]);
  return out; }));
console.log('S3 foyer', JSON.stringify(S3));
S3.push(...await ev(() => { const G = game, out = [], S = G.rooms.school;
  P.enter('school');
  for (const k of ['magus', 'keraooc']) { const s = S.npcSpots[k]; out.push([k, TT.reach('school', ...TT.local('school', s.x + Math.sin(s.a) * 1.2, s.z + Math.cos(s.a) * 1.2), 1.0)]); }
  const g = S.givers.find((q) => q.id === 'sm_remedies'); out.push(['remedies', TT.reach('school', ...TT.local('school', g.x, g.z), 1.4)]);
  out.push(['chest', TT.reach('school', 11.57, -16.1, 0.8)]);   // (life165c.js CHEST, its front)
  return out; }));
console.log('S3 school', JSON.stringify(S3.slice(5)));
S3.push(...await ev(() => { const G = game, out = [], pr = G.rooms.schoolpractice.practice;
  P.enter('schoolpractice');
  for (const [k, p] of [['line', [pr.line.x, pr.line.z]], ['lever', [pr.lever.x, pr.lever.z]], ['tally', [pr.tally.x, pr.tally.z]]]) out.push([k, TT.reach('schoolpractice', ...TT.local('schoolpractice', ...p), k === 'line' ? 0.8 : 1.3)]);
  for (const [k, p] of [['bell', [0.82, -6.0]], ['tk_wait', [-4.3, 5.0]], ['tk_rack', [-5.6, 2.9]]]) out.push([k, TT.reach('schoolpractice', ...p, 1.0)]);
  return out; }));
r = S3;
check('3 the story\'s spots reachable on foot in all three rooms', r.every(([, q]) => q.ok), r);

// ---------------------------------------------------------------- 4 old saves on the old spots
r = await ev((OLD) => { const out = [];
  for (const [id, o] of Object.entries(OLD)) for (const [x, z] of [...Object.values(o.entries), o.spawn, ...o.exits.map((e) => [e[1], e[2]])]) { const c = TT.c(id); out.push({ id, ...TT.load(id, c.x + x, c.z + z) }); }
  return out; }, OLD);
check('4 old saves on the old rooms\' arrivals and doors: each loads in its room, on the floor, free, and stays', r.length >= 12 && r.every((q) => q.room === q.id && q.on && q.free && q.stays), r);
const NEWSPOTS = await ev(() => ['schoolfoyer', 'school', 'schoolpractice'].flatMap((id) => [game.rooms[id].spawn, ...Object.values(game.rooms[id].entries)].map((e) => [id, ...TT.local(id, e.x, e.z)])));
await browser.close();

// ---------------------------------------------------------------- 5 the switch
({ browser, page } = await launch());
await fromSave('base-07.save.json', '&school1912=old');
r = await ev((ids) => Object.fromEntries(ids.map((id) => [id, { exits: TT.exits(id), entries: TT.entries(id), spawn: TT.local(id, game.rooms[id].spawn.x, game.rooms[id].spawn.z) }])), Object.keys(OLD));
const same = Object.entries(OLD).every(([id, o]) => o.exits.every(([k, x, z]) => r[id].exits.some((e) => e[0] === k && near([e[1], e[2]], [x, z]))) && r[id].exits.length === o.exits.length
  && Object.entries(o.entries).every(([k, c]) => r[id].entries[k] && near(r[id].entries[k], c)) && near(r[id].spawn, o.spawn));
check('5 ?school1912=old: every exit and arrival as before (the foyer\'s side door to the practice room back)', same, r);
r = await ev(() => { const o = {}; o.in = TT.door(); o.prac = P.enter('schoolpractice'); o.inPrac = TT.here(); o.back = P.enter('schoolfoyer'); o.hall = TT.here(); return o; });
check('5 ?school1912=old: in by the chin door, the side door to the practice room and back', r.in.room === 'schoolfoyer' && r.inPrac.room === 'schoolpractice' && r.hall.room === 'schoolfoyer', r);
r = await ev((N) => N.map(([id, x, z]) => { const c = TT.c(id); return { id, ...TT.load(id, c.x + x, c.z + z) }; }), NEWSPOTS);
check('5 ?school1912=old: saves made on the new rooms\' arrivals load in their room, on the floor, free', r.every((q) => q.room === q.id && q.on && q.free && q.stays), r);
await browser.close();
done();
