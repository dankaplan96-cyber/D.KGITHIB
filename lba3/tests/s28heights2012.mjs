// S28-HEIGHTS-2012 (src/game/rooms161e.js buildFoyer161; ?s28heights=old or ?school1912=old: today's levels): the
// School's entrance hall (S28) with its raised floor and dais at LBA2's heights. S28's grid (the private study's dump):
// the hall at layer 4, the raised floor at 8, the dais at 13; a layer 0.4335 m (half a 0.867 m cell): 1.73 m and 3.90 m.
// Short, by the game's own movement (the player harness steers with the keys; A* over the room's floors):
//   1  the levels against LBA2's (0.15 m), the steps comfortable (rise 0.20 m at most, tread 0.3 m at least)
//   2  walked by the keys: in by the mask's door, up the hall's stair and the dais's to the dais, to the study hall's door
//      and through it, back, up to the dais again, down to the hall and out; no fall on the way; the arrivals where
//      SCHOOL-1912 put them (0.5 m and 1.15 m off LBA2's spots)
//   3  every story spot on its floor (the floor under it at the level it stands at) and the people's reachable on foot
//   4  saves: an old save standing on the old, lower raised floor or dais lands on the new surface, free; a save on the
//      new dais loads there
//   5  the switch: ?s28heights=old has today's 0.8 m and 1.6 m, the old stairs, the same doors
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const PI = Math.PI;
const LAYER = 0.867 / 2, LBA2 = { raised: (8 - 4) * LAYER, dais: (13 - 4) * LAYER };   // (S28's layers 4, 8, 13)
const ORIG = { fromValley: ['schoolfoyer', 55, 21, PI], fromStudy: ['schoolfoyer', 56, 1, 0], fromFoyer: ['school', 57, 41, PI] };

const HELP = () => {
  const G = game, S = 0.89, W = 41 * S, D = 39 * S;
  const FR = { schoolfoyer: (i, j) => [(i - 41) * 0.867 - 9.6, j * 0.867 - 8.6], school: (i, j) => [(i - 22) * S - W / 2, (j - 3) * S - D / 2] };
  const r2 = (v) => +v.toFixed(2);
  window.TT = {
    onFloor: () => { const h = G.hero, R = G.room; return !!R && G.onRoomFloor(R, { x: h.pos.x, z: h.pos.z }) && Math.abs(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 1)) < 0.6; },
    free: () => { const h = G.hero; return !G.physics.blockedAt(h.pos.x, h.pos.z, h.pos.y, 0.15); },
    c: (id) => G.rooms[id].center,
    local: (id, x, z) => { const c = TT.c(id); return [r2(x - c.x), r2(z - c.z)]; },
    ground: (x, z) => { const c = TT.c('schoolfoyer'); return r2(G.physics.groundAt(c.x + x, c.z + z)); },
    here: () => { const h = G.hero, id = G.room?.id; const o = { room: id, x: r2(h.pos.x), z: r2(h.pos.z), y: r2(h.pos.y), a: r2(h.angle), on: TT.onFloor() }; if (G.rooms[id] && !G.room.outdoor) o.at = TT.local(id, h.pos.x, h.pos.z); return o; },
    vs: (o, want) => { const [id, i, j, a] = want; if (o.room !== id) return { ...o, d: 99, da: 9 }; const [wx, wz] = FR[id](i, j), c = TT.c(id); const da = Math.abs(Math.atan2(Math.sin(o.a - a), Math.cos(o.a - a))); return { ...o, d: r2(Math.hypot(o.x - c.x - wx, o.z - c.z - wz)), da: r2(da) }; },
    stay: () => { const o = TT.here(); for (let i = 0; i < 60; i++) G.step(1 / 30); o.stays = G.room?.id === o.room && !G.trans; o.free = TT.free(); return o; },
    out: (key) => { const e = G.room.exits.find((x) => x.room === key || x.to === key); if (!e) return { r: 'no exit to ' + key, ...TT.here() }; const r = P.through(e.x, e.z, { maxT: 240 }); P.settle(); return { r: r.r, ...TT.stay() }; },
    door: () => { const d = G.story.doors().find((q) => q.room === 'schoolfoyer' && q.region === 'desert'); if (!d) return { r: 'no door' };
      G.enterRoom('desert', { x: d.x, z: d.z - 3.0, a: 0 }, true); G.step(0.5); P.settle(); const r = P.through(d.x, d.z); P.settle(); return { r: r.r, ...TT.stay() }; },
    // walk (the keys) to a spot of the hall: arrived, on the floor; the lowest and highest he stood and any fall (a drop
    // of more than 0.6 m between two frames)
    walk: (x, z, tol = 0.6) => { if (G.room?.id !== 'schoolfoyer') P.enter('schoolfoyer'); const c = TT.c('schoolfoyer'), h = G.hero; let lo = h.pos.y, hi = h.pos.y, prev = h.pos.y, fall = 0;
      const r = P.go(c.x + x, c.z + z, { tol, maxT: 120, stopWhen: () => { const y = h.pos.y; lo = Math.min(lo, y); hi = Math.max(hi, y); fall = Math.max(fall, prev - y); prev = y; return false; } }); P.settle();
      const d = Math.hypot(h.pos.x - c.x - x, h.pos.z - c.z - z), g = TT.ground(h.pos.x - c.x, h.pos.z - c.z);
      return { to: [x, z], r: r.r, d: r2(d), y: r2(h.pos.y), g, lo: r2(lo), hi: r2(hi), fall: r2(fall), ok: d <= tol + 0.15 && TT.onFloor() && fall < 0.6 }; },
    load: (room, x, z, fy) => { G.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); s.room = room; s.hero.x = x; s.hero.z = z; delete s.hero.y; if (fy == null) delete s.hero.floor; else s.hero.floor = { x, z, y: fy };
      localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle(); return { ...TT.stay(), from: TT.local(room, x, z) }; },
  };
};
const fromSave = async (name, q) => {
  const v = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine' + q);
  await page.click('[data-act="continue"]', { timeout: 300000 }); await ev(() => { game.testFreeze = true; game.step(0.2); });
  await ev(HELP); await ev(() => { P.settle(); for (const id of ['desert', 'schoolfoyer', 'school']) game.regions?.ensure?.(id, 'test'); });
};
const near = (a, b, t = 0.15) => Math.abs(a - b) <= t;
// spots on the levels (room metres): the hall's floor, the raised floor, the dais
const LV = { hall: [[0.0, 5.0], [-6.0, 1.0], [5.0, 3.0]], raised: [[5.6, -5.0], [8.2, -6.8], [3.4, -7.2]], dais: [[-5.6, -5.4], [-7.6, -4.2], [-3.0, -6.5]] };

// ---------------------------------------------------------------- 1 the levels (chapter 5's save)
await fromSave('base-07.save.json', '');
let r = await ev((LV) => { TT.door(); const R = game.rooms.schoolfoyer; return { s28h: R.s28h || null, lv: Object.fromEntries(Object.entries(LV).map(([k, L]) => [k, L.map(([x, z]) => TT.ground(x, z))])) }; }, LV);
console.log('LEVELS', JSON.stringify(r));
check(`1 the raised floor at LBA2's ${LBA2.raised.toFixed(2)} m and the dais at its ${LBA2.dais.toFixed(2)} m (0.15 m), the hall at 0`,
  r.lv.hall.every((y) => near(y, 0, 0.05)) && r.lv.raised.every((y) => near(y, LBA2.raised)) && r.lv.dais.every((y) => near(y, LBA2.dais)), r.lv);
const H = r.s28h;
check('1 the steps comfortable: a rise of 0.20 m at most, a tread of 0.30 m at least, both flights',
  !!H && H.PH / 9 <= 0.2 && (H.DH - H.PH) / 11 <= 0.2 && H.hr >= 0.3 && H.dr >= 0.3, H && { hallRise: +(H.PH / 9).toFixed(3), hallTread: +H.hr.toFixed(3), daisRise: +((H.DH - H.PH) / 11).toFixed(3), daisTread: +H.dr.toFixed(3) });

// ---------------------------------------------------------------- 2 walked by the keys
r = await ev((O) => { const o = {};
  o.in = TT.vs(TT.door(), O.fromValley);
  o.up = TT.walk(-5.6, -5.4);            // (the hall's stair, the raised floor, the dais's stair, the dais)
  o.study = TT.vs(TT.out('school'), O.fromFoyer);
  o.back = TT.vs(TT.out('schoolfoyer'), O.fromStudy);
  o.up2 = TT.walk(-7.0, -6.6);
  o.down = TT.walk(0.0, 3.0);
  o.out = TT.out('school-out');
  return o; }, ORIG);
console.log('WALK', JSON.stringify(r));
check('2 in by the mask\'s door: the arrival 0.5 m from LBA2\'s (55, 21) at most, facing north, on the hall\'s floor', r.in.d <= 0.5 && r.in.da <= 0.5 && r.in.on && near(r.in.y, 0, 0.1), r.in);
check('2 up by the keys from the way in to the dais: arrived, on it, no fall', r.up.ok && near(r.up.y, LBA2.dais), r.up);
check('2 from the dais to the study hall\'s door and through it: in the study hall at its arrival (1 m)', r.study.room === 'school' && r.study.d <= 1.0 && r.study.on, r.study);
check('2 back into the entrance hall: 1.15 m from LBA2\'s (56, 1) at most, facing south, on the raised floor', r.back.room === 'schoolfoyer' && r.back.d <= 1.15 && r.back.da <= 0.5 && r.back.on && near(r.back.y, LBA2.raised), r.back);
check('2 up to the dais again, down both stairs to the hall, out by the way in onto the valley: no fall',
  r.up2.ok && near(r.up2.y, LBA2.dais) && r.down.ok && near(r.down.y, 0, 0.1) && r.out.room === 'desert' && r.out.on, { up2: r.up2, down: r.down, out: r.out });

// ---------------------------------------------------------------- 3 the story's spots on their floors
r = await ev(() => { const G = game, F = G.rooms.schoolfoyer, out = []; const H = F.s28h; TT.door();
  const [bx, bz] = TT.local('schoolfoyer', F.dp1Board.x, F.dp1Board.z);
  // [name, x, z, level]: the pieces' and people's spots (rooms161e.js, story/life165c.js)
  const S = [['teb', -7.75, -1.6, 0], ['tabata', -6.8, 0.3, 0], ['crate0', 0.0, 5.2, 0], ['crate1', -2.2, 4.4, 0], ['crate2', -5.0, 3.4, 0], ['crate3', -7.9, 2.7, 0],
    ['notice board (its front)', -8.2, 2.65, 0], ['waiting bench', -8.73, 0.5, 0], ['east bench', 8.55, 2.2, 0], ['east bench 2', 8.55, 5.4, 0], ['basin', -1.6, 6.4, 0],
    ['graduates\' board (its read spot)', bx, bz, H.PH], ['candle stand', -9.6 + 14.2 * 0.867, -7.4, H.PH], ['raised floor\'s bench', 8.55, -4.7, H.PH],
    ['lectern', -4.2, -4.1, H.DH], ['blowgun case', -7.4, -7.3, H.DH], ['dais candle', -8.5, -3.8, H.DH], ['dais candle 2', -3.3, -7.35, H.DH]];
  for (const [k, x, z, y] of S) out.push({ k, at: [x, z], want: y, g: TT.ground(x, z) });
  // the people as the story stands them (chapter 5), where present: on the floor under them
  for (const n of G.npcs || []) if (n.present !== false && P.sceneOf(n.pos.x, n.pos.z) === 'schoolfoyer') { const [x, z] = TT.local('schoolfoyer', n.pos.x, n.pos.z); out.push({ k: 'npc ' + n.def.id, at: [x, z], want: TT.ground(x, z), g: +n.pos.y.toFixed(2) }); }
  // on foot: the board, the crate's ends, Teb's and Tabata's spots, the lectern's front
  const reach = (x, z, tol = 1.0) => { const w = TT.walk(x, z, tol); return { to: [x, z], d: w.d, y: w.y, g: w.g, ok: w.ok && Math.abs(w.y - w.g) < 0.1 }; };
  const on = [reach(bx, bz), reach(1.0, 4.4), reach(-7.0, 1.5), reach(-7.0, -1.6), reach(-6.3, 0.3), reach(-4.2, -5.2)];
  return { spots: out, on }; });
console.log('SPOTS', JSON.stringify(r.spots));
check('3 every story spot on its floor: none floating, none buried (5 cm)', r.spots.length >= 18 && r.spots.every((s) => Math.abs(s.g - s.want) <= 0.05), r.spots.filter((s) => Math.abs(s.g - s.want) > 0.05).concat(r.spots.slice(0, 3)));
check('3 the board, the crate\'s way, Teb\'s and Tabata\'s spots and the lectern reached on foot, standing on the floor', r.on.every((q) => q.ok), r.on);

// ---------------------------------------------------------------- 4 saves
r = await ev(() => { const c = TT.c('schoolfoyer'), o = {};
  o.raised = TT.load('schoolfoyer', c.x + 5.6, c.z + -5.0, 0.8);    // (the old raised floor's height saved with the spot)
  o.dais = TT.load('schoolfoyer', c.x + -5.6, c.z + -5.4, 1.6);     // (the old dais's)
  o.oldStair = TT.load('schoolfoyer', c.x + -0.4, c.z + -5.0, 1.2);  // (on the old dais stair, from the hall)
  o.oldHallStair = TT.load('schoolfoyer', c.x + 4.0, c.z + -1.5, 0.4);
  TT.walk(-6.4, -6.0); o.saved = TT.here();
  o.own = (() => { game.save(false); game.startContinue(); for (let i = 0; i < 900 && (game.trans || game.state !== 'play'); i++) { if (game.state === 'dialog') game.input.taps.add('KeyE'); game.step(1 / 30); } P.settle(); return TT.stay(); })();
  return o; });
console.log('SAVES', JSON.stringify(r));
const okL = (q, y) => q.room === 'schoolfoyer' && q.on && q.free && q.stays && near(q.y, y);
check('4 an old save on the old raised floor (0.8 m) lands on the new one, free', okL(r.raised, LBA2.raised), r.raised);
check('4 an old save on the old dais (1.6 m) lands on the new one, free', okL(r.dais, LBA2.dais), r.dais);
check('4 old saves on the old stairs\' spots load on the new stairs or floors, free', [r.oldStair, r.oldHallStair].every((q) => q.room === 'schoolfoyer' && q.on && q.free && q.stays), { a: r.oldStair, b: r.oldHallStair });
check('4 a save made on the new dais loads on the dais (loading inside)', okL(r.own, LBA2.dais) && Math.hypot(r.own.x - r.saved.x, r.own.z - r.saved.z) < 0.3, { saved: r.saved, own: r.own });
const NEW = await ev(() => { const R = game.rooms.schoolfoyer; return { exits: R.exits.map((e) => [e.room || e.to, ...TT.local('schoolfoyer', e.x, e.z)]), entries: Object.entries(R.entries).map(([k, e]) => [k, ...TT.local('schoolfoyer', e.x, e.z)]), spawn: TT.local('schoolfoyer', R.spawn.x, R.spawn.z) }; });
await browser.close();

// ---------------------------------------------------------------- 5 the switch
({ browser, page } = await launch());
await fromSave('base-07.save.json', '&s28heights=old');
r = await ev((LV) => { const o = {}; o.in = TT.door(); const R = game.rooms.schoolfoyer;
  o.s28h = R.s28h || null; o.lv = { raised: LV.raised.map(([x, z]) => TT.ground(x, z)), dais: LV.dais.map(([x, z]) => TT.ground(x, z)), oldStair: TT.ground(-0.8, -5.0), oldHallStair: TT.ground(4.0, -0.6) };
  o.doors = { exits: R.exits.map((e) => [e.room || e.to, ...TT.local('schoolfoyer', e.x, e.z)]), entries: Object.entries(R.entries).map(([k, e]) => [k, ...TT.local('schoolfoyer', e.x, e.z)]), spawn: TT.local('schoolfoyer', R.spawn.x, R.spawn.z) };
  o.up = TT.walk(-5.6, -5.4); return o; }, LV);
console.log('OLD', JSON.stringify(r));
check('5 ?s28heights=old: today\'s raised floor 0.8 m and dais 1.6 m, the old stairs (the dais\'s from the hall)',
  !r.s28h && r.lv.raised.every((y) => near(y, 0.8, 0.02)) && r.lv.dais.every((y) => near(y, 1.6, 0.02)) && r.lv.oldStair > 0.2 && r.lv.oldStair < 1.6 && r.lv.oldHallStair > 0.1 && r.lv.oldHallStair < 0.8, r.lv);
check('5 ?s28heights=old: the same doors, arrivals and spawn as the new hall; the dais walked to', JSON.stringify(r.doors) === JSON.stringify(NEW) && r.up.ok && near(r.up.y, 1.6, 0.05), { old: r.doors, now: NEW, up: r.up });
await browser.close();
done();
