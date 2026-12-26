// TEMPLE-DOORS-1912 (src/game/temple161.js, temple161plan.js; ?templedoors=old: the links as they were): every door of
// the Temple of Bù leads where LBA2's does, and lands him where LBA2's does. LBA2's spots are the doors sheet's
// (setup/lba2study/doors/temple-doors.jpg), in plan cells (i, j = x, z / 512 of each scene's 64 × 64 grid).
// Short, by the game's own movement: from a spot a few metres before each door he walks into it by the keys (the
// player harness), and where he stands after the scene change is read.
//   1  every link both ways: the arrival within 1 m of LBA2's spot, facing as LBA2 faces him (0.5 rad), and he stays
//      there 3 s standing still (no door's trigger under him)
//        the park's door ↔ the upper hall's west door (S10); the pit from the well's shaft → beside it; the upper
//        hall's stair (its top) ↔ downstairs' north-east stair (S11); the steel doors S11 ↔ the ship hall's small east
//        room (S12); the ship hall ↔ the craft's south door (S114); downstairs' north-east corner walked to the steel
//        doors and back (its corridor steps down to the hall)
//   2  the extras kept: the ridge door (BU-70) now in the upper hall's north-east corner, in and out; the dig's cut;
//      the stair to the tour's old room; the rope up; the water way still shut; no exit left at a moved door's old spot
//   3  old saves standing on the old arrival spots load in their room on a free floor spot
//   4  the switch: ?templedoors=old has every exit and arrival as before, exactly
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);

// LBA2's spots (cells) and facing (0 looks to +z, π/2 to +x)
const PI = Math.PI;
const ORIG = {
  parkIn: ['buhall', 1, 56, PI / 2], pitIn: ['buhall', 5, 54, 0], fromS11: ['buhall', 18, 19, PI / 2],
  fromS10: ['butemple', 62, 2, PI / 2], fromS12: ['butemple', 25, 29, -PI / 2],
  fromS11b: ['bu_ship', 38, 31, PI / 2], fromCraft: ['bu_ship', 22, 21, PI / 2], craftIn: ['bu_craft', 11, 18.5, PI],
};
// the exits and arrivals as they were (?templedoors=old), in cells
// (bu_ship's way into the craft: 18.43 since OLDSHIP-2312, whose foot is longer; 16.9 before)
const OLD = {
  buhall: { exits: [['bu70-out', 0.35, 57.5], ['bu161-park', 57.5, 0.35], ['butemple', 10.4, 20.5]], entries: { park: [57.5, 2.8], bu_well: [57.5, 7.0], butemple: [15.8, 20.5] }, spawn: [2.3, 57.5] },
  butemple: { exits: [['buhall', 2.5, 63.4], ['bu_ship', 26.4, 30.5]], entries: { buhall: [2.5, 59.6], bu_ship: [20.8, 30.5] } },
  bu_ship: { exits: [['butemple', 26.95, 35.5], ['bu_craft', 18.43, 18.5]], entries: { butemple: [24.6, 35.5], bu_craft: [18.5, 15.0] } },
  bu_craft: { exits: [['bu_ship', 18.5, 10.5]], entries: { bu_ship: [14.0, 10.5] } },
};

const HELP = () => {
  const G = game;
  window.TT = {
    onFloor: () => { const h = G.hero, R = G.room; return !!R && G.onRoomFloor(R, { x: h.pos.x, z: h.pos.z }) && Math.abs(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 1)) < 0.6; },
    // a room's cell frame: world of cell coordinates (i, j) and back
    frame: (id) => { const T = G.rooms[id].t161, c0 = T.cell(0, 0), c1 = T.cell(1, 1), C = c1.x - c0.x; return { C, x0: c0.x - C / 2, z0: c0.z - C / 2 }; },
    world: (id, i, j) => { const f = TT.frame(id); return { x: f.x0 + i * f.C, z: f.z0 + j * f.C }; },
    cellOf: (id, x, z) => { const f = TT.frame(id); return [+((x - f.x0) / f.C).toFixed(2), +((z - f.z0) / f.C).toFixed(2)]; },
    here: () => { const h = G.hero, id = G.room?.id; const o = { room: id, x: +h.pos.x.toFixed(2), z: +h.pos.z.toFixed(2), a: +h.angle.toFixed(2), on: TT.onFloor() }; if (G.room?.t161) o.cell = TT.cellOf(id, h.pos.x, h.pos.z); return o; },
    // how far from LBA2's spot (metres) and from its facing (radians)
    vs: (o, want) => { const [id, i, j, a] = want; if (o.room !== id) return { ...o, d: 99, da: 9 }; const w = TT.world(id, i, j); const da = Math.abs(Math.atan2(Math.sin(o.a - a), Math.cos(o.a - a))); return { ...o, d: +Math.hypot(o.x - w.x, o.z - w.z).toFixed(2), da: +da.toFixed(2) }; },
    // stand at cell (i, j) of a room, facing a
    put: (id, i, j, a = 0) => { const w = TT.world(id, i, j); G.enterRoom(id, { x: w.x, z: w.z, a }, true, true); G.step(0.3); P.settle(); return TT.here(); },
    exit: (key) => G.room.exits.find((x) => x.room === key || x.to === key),
    // through the current room's exit to (key) by the keys, then where he is
    // (first a remark is heard out: the first time by the stair between the floors he says where it leads, TEMPLEHALLS-2212)
    // (wait: stand 3 s after; not where the story's people speak to him as he comes in, the tour's old room)
    out: (key, wait = true) => { const e = TT.exit(key); if (!e) return { r: 'no exit to ' + key, ...TT.here() }; P.settle(); const r = P.through(e.x, e.z); P.settle(); return { r: r.r, ...(wait ? TT.stay() : TT.here()) }; },
    // where he stands after his step in; then he waits 3 s where he landed: still in that room (not sent straight back)
    stay: () => { const o = TT.here(); for (let i = 0; i < 90; i++) G.step(1 / 30); o.stays = G.room?.id === o.room && !G.trans; return o; },
    // in by a door outdoors, from dz metres on its outward side
    door: (room, which, dz = 3.0) => { const ds = G.story.doors().filter((q) => q.room === room && q.region === 'desert'); const d = which ? ds.find(which) : ds[0]; if (!d) return { r: 'no door' };
      G.enterRoom('desert', { x: d.x, z: d.z + dz, a: dz > 0 ? Math.PI : 0 }, true); G.step(0.5); P.settle(); const r = P.through(d.x, d.z); P.settle(); return { r: r.r, ...TT.stay() }; },
    exits: (id) => G.rooms[id].exits.map((e) => [e.room || e.to, ...TT.cellOf(id, e.x, e.z)]),
    entries: (id) => Object.fromEntries(Object.entries(G.rooms[id].entries || {}).map(([k, e]) => [k, TT.cellOf(id, e.x, e.z)])),
    load: (room, x, z) => { G.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); s.room = room; s.hero.x = x; s.hero.z = z; delete s.hero.floor; delete s.hero.y; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle();
      const h = G.hero, T = G.room?.t161; return { ...TT.here(), free: T ? T.free(h.pos.x, h.pos.z, h.pos.y) : null, from: TT.cellOf(room, x, z) }; },
  };
};
const fromSave = async (name, q) => {
  const v = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine' + q);
  // (the title's Continue by a real click; a loaded machine takes more than the helper's minute to build the save's world)
  await page.click('[data-act="continue"]', { timeout: 300000 }); await ev(() => { game.testFreeze = true; game.step(0.2); });
  await ev(HELP); await ev(() => { P.settle(); for (const id of ['desert', 'buhall', 'butemple', 'bu_ship', 'bu_craft', 'bu_well']) game.regions?.ensure?.(id, 'test'); game.story.bu?.apply?.(); });
};
const near = (a, b, t = 0.06) => Math.abs(a[0] - b[0]) < t && Math.abs(a[1] - b[1]) < t;
const sameLinks = (got, want) => want.exits.every(([k, i, j]) => got.exits.some((e) => e[0] === k && near([e[1], e[2]], [i, j]))) && Object.entries(want.entries).every(([k, c]) => got.entries[k] && near(got.entries[k], c));
const ok1 = (o, m = 1.0) => o.d <= m && o.da <= 0.5 && o.on && o.stays !== false;

// ---------------------------------------------------------------- 1 every link both ways (chapter 5: all open)
await fromSave('base-07.save.json', '');
let r = await ev(() => ({ open: game.story.bu?.open, down: game.story.bu?.down, steel: game.story.bu?.steel }));
check('0 base-07 (chapter 5): the temple open, the stair cleared, the steel doors open', r.open && r.down && r.steel, r);

r = await ev((O) => { const o = {};
  o.in = TT.vs(TT.door('buhall', (d) => !!d.spawn), O.parkIn);
  o.back = TT.out('bu161-park');
  return o; }, ORIG);
check('1 the park\'s door into the upper hall: by its west door, south end, facing east (LBA2 cell 1, 56); out by it to the park', ok1(r.in) && r.back.room === 'desert' && r.back.on, r);

r = await ev((O) => { const o = {};
  o.well = TT.door('bu_well'); o.pit = TT.vs(TT.out('buhall'), O.pitIn);
  return o; }, ORIG);
check('1 the well\'s shaft: its pit drops him beside the upper hall\'s west door (LBA2 cell 5, 54)', r.well.room === 'bu_well' && ok1(r.pit), r);

r = await ev((O) => { const o = {};
  TT.put('buhall', 21.5, 20.5, -Math.PI / 2); o.downAt = TT.exits('buhall').find((e) => e[0] === 'butemple');
  o.down = TT.vs(TT.out('butemple'), O.fromS10);
  o.up = TT.vs(TT.out('buhall'), O.fromS11);
  return o; }, ORIG);
check('1 the upper hall\'s stair (its top, LBA2 cells 16–17, 19–22) down to downstairs\' north-east corner (LBA2 cell 62, 2), facing east', !!r.downAt && r.downAt[1] > 15.8 && r.downAt[1] < 17.2 && ok1(r.down), r);
check('1 downstairs\' north-east stair up: at the upper hall\'s stair top, facing east (LBA2 cell 18, 19)', ok1(r.up), r);

r = await ev((O) => { const o = {};
  TT.put('butemple', 22.5, 30.5, Math.PI / 2); o.ship = TT.vs(TT.out('bu_ship'), O.fromS11b);
  o.back = TT.vs(TT.out('butemple'), O.fromS12);
  return o; }, ORIG);
check('1 the steel doors downstairs into the ship hall\'s small east room, facing east (LBA2 cell 38, 31)', ok1(r.ship), r);
check('1 the ship hall\'s steel doors (LBA2 cells 36–37, 31–35) back downstairs before its steel doors, facing west (LBA2 cell 25, 29)', ok1(r.back), r);

r = await ev((O) => { const o = {};
  TT.put('bu_ship', 19.5, 21.0, -Math.PI / 2); o.craft = TT.vs(TT.out('bu_craft'), O.craftIn);
  o.back = TT.vs(TT.out('bu_ship'), O.fromCraft);
  return o; }, ORIG);
check('1 the ship hall into the craft: by its south door, facing north (LBA2 cell 11, 18.5)', ok1(r.craft), r);
// (LBA2's spot (22, 21) is in the gap between the craft's pad and the walkway in our plan: the pad's edge beside it)
check('1 the craft\'s south door back to the ship hall: beside its hatch, facing east (LBA2 cell 22, 21; our plan has no floor there: 1.3 m)', ok1(r.back, 1.3), r);

r = await ev(() => { const o = {};
  // the ship hall's small east room to the craft by the keys: the hall's two halves are one floor
  TT.put('bu_ship', 39.5, 33.0, -Math.PI / 2); const e = TT.exit('bu_craft');
  const t = P.through(e.x, e.z, { maxT: 240 }); o.walk = { r: t.r, ...TT.here() };
  return o; });
check('1 from the ship hall\'s east room to the craft by the keys (the guardian\'s hall between: one floor)', r.walk.room === 'bu_craft', r);

r = await ev(() => { const o = {};
  // downstairs' north-east corner, where the stair from the upper hall lands, is joined to the rest: from the stair's
  // foot by the keys down the corridor to the steel doors, and from before the steel doors back up the stair
  TT.put('buhall', 21.5, 20.5, -Math.PI / 2); TT.out('butemple');
  const e = TT.exit('bu_ship'); let t = P.through(e.x, e.z, { maxT: 240 }); o.toSteel = { r: t.r, ...TT.here() };
  TT.put('butemple', 22.5, 29.5, 0); const u = TT.exit('buhall'); t = P.through(u.x, u.z, { maxT: 240 }); o.toStair = { r: t.r, ...TT.here() };
  return o; });
check('1 downstairs\' north-east corner joined to the hall: from the stair\'s foot to the steel doors and back up the stair, by the keys', r.toSteel.room === 'bu_ship' && r.toStair.room === 'buhall', r);

// ---------------------------------------------------------------- 2 the extras
r = await ev(() => { const o = {};
  o.ridgeIn = TT.door('buhall', (d) => !d.spawn, -3.0); o.ridgeExit = TT.exits('buhall').find((e) => e[0] === 'bu70-out'); o.ridgeOut = TT.out('bu70-out');
  return o; });
check('2 the ridge door (BU-70) into the upper hall\'s north-east corner (the park\'s old door) and out by it', r.ridgeIn.room === 'buhall' && r.ridgeIn.on && r.ridgeIn.cell[0] > 55 && r.ridgeIn.cell[1] < 5 && r.ridgeExit && r.ridgeExit[1] > 56 && r.ridgeExit[2] < 1 && r.ridgeOut.room === 'desert' && r.ridgeOut.on, r);
r = await ev(() => { const o = {};
  TT.put('butemple', 6.5, 3.5, Math.PI); o.dig = TT.out('bu-out'); o.back = P.enter('butemple'); o.backAt = TT.here();
  const old = TT.exit('bu_old') || TT.exit('bumaze'); o.oldKey = old?.room; TT.put('butemple', 40.5, 51.5, 0); o.old = TT.out(o.oldKey, false);
  o.oldBack = TT.out('butemple', false);
  return o; });
check('2 downstairs\' cut to the dig, out and in again; the stair to the tour\'s old room and back', r.dig.room === 'desert' && r.backAt.room === 'butemple' && r.backAt.on && r.old.room === r.oldKey && r.oldBack.room === 'butemple', r);
r = await ev(() => { const o = {}; TT.put('bu_well', 1.5, 3.0, Math.PI); o.rope = TT.out('bu161-well');
  o.ship = TT.exits('bu_ship').map((e) => e[0]); o.S11 = TT.exits('butemple'); o.S12 = TT.exits('bu_ship'); o.craft = TT.exits('bu_craft'); o.S10 = TT.exits('buhall');
  return o; });
check('2 the rope up the well to the park', r.rope.room === 'desert', r.rope);
check('2 the ship hall\'s water way still shut (its only exits downstairs and the craft)', r.ship.length === 2 && r.ship.includes('butemple') && r.ship.includes('bu_craft'), r.ship);
check('2 no exit left at a moved door\'s old spot (S11 south-west stair, S12 west steel doors, the craft\'s east door)',
  !r.S11.some((e) => Math.hypot(e[1] - 2.5, e[2] - 63.4) < 3) && !r.S12.some((e) => Math.hypot(e[1] - 26.95, e[2] - 35.5) < 3) && !r.craft.some((e) => Math.hypot(e[1] - 18.5, e[2] - 10.5) < 3), { S10: r.S10, S11: r.S11, S12: r.S12, craft: r.craft });

// ---------------------------------------------------------------- 3 old saves on the old arrivals
r = await ev((OLD) => { const out = [];
  for (const [id, o] of Object.entries(OLD)) for (const [i, j] of [...Object.values(o.entries), ...(o.spawn ? [o.spawn] : [])]) { const w = TT.world(id, i, j); out.push({ id, ...TT.load(id, w.x, w.z) }); }
  return out; }, OLD);
check('3 old saves standing on the old arrival spots: each loads in its room on a free floor spot', r.length >= 8 && r.every((q) => q.room === q.id && q.on && q.free !== false), r);
await browser.close();

// ---------------------------------------------------------------- 4 the switch
({ browser, page } = await launch());
await fromSave('base-07.save.json', '&templedoors=old');
r = await ev((ids) => Object.fromEntries(ids.map((id) => [id, { exits: TT.exits(id), entries: TT.entries(id), spawn: TT.cellOf(id, game.rooms[id].spawn.x, game.rooms[id].spawn.z) }])), Object.keys(OLD));
const same = Object.entries(OLD).every(([id, o]) => sameLinks(r[id], o)) && near(r.buhall.spawn, OLD.buhall.spawn);
check('4 ?templedoors=old: every exit and arrival as before', same, r);
r = await ev((O) => { const o = {}; o.in = TT.vs(TT.door('buhall', (d) => !!d.spawn), [O, 57.5, 2.8, 0]); return o; }, 'buhall');
check('4 ?templedoors=old: the park\'s door lands him in the north-east as before (its spot, and the step in)', r.in.d < 0.9 && r.in.on, r);
await browser.close();
done();
