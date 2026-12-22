// TEMPLEHALLS-2212 (row 441; the owner: "full of empty halls", "short of content"; his plan's lower hall): butemple by the player's own keys.
//   1-3  every place the story uses can be walked to, in the great hall, on the east floor and in the court (the built colliders)
//   4-6  the ball run: he can cross both lanes unhurt by waiting; standing in a lane costs one blow, not a string of them;
//        nothing moves or hurts while a line is up
//   7-10 the chest is barred until the lever; the lever holds the balls; the chest pays once; a load keeps it all
//   11   saves made where the west hall was, in a lane and on the platform load on floor he can walk from
//   12   the stair: his line by the rubble once; the maps' words follow the rubble; the line on the first way through
//        and the corridor from the stair walked both ways (12c)
//   13   ?templehalls=old: the hall as it was
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const { browser, page } = await launch(); const ev = (f, a) => page.evaluate(f, a);
const V = JSON.parse(fs.readFileSync('tests/fixtures/campaign/base-07.save.json', 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const boot = async (q = '') => { await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), V); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev(async () => { P.settle(); const m = await import('/src/game/temple161plan.js'); window.CW = (i, j, room = 'butemple') => m.cellWorld(room, i, j); game.save(false); window.__base = localStorage.getItem('lba3_save_v1'); game.regions?.ensure?.('butemple', 'test');
    window.SAID = []; const c = game.story.t163.halls; if (c) { const d = c.chain; c.chain = function (l, cb) { for (const x of l) SAID.push(x[1]); return d.call(this, l, cb); }; } }); };
// a save in chapter 4 at a cell, these flags; y: his height there
const into = (cell, flags = {}, chapter = 'dig', room = 'butemple') => ev(([cell, flags, chapter, room]) => { const G = game, s = JSON.parse(window.__base), f = s.flags; f.chapterKey = chapter; f.chapter = G.story.chapters.findIndex((k) => k.key === chapter);
  f.c4_seals3 = true; f.c4_templeSeen = true; if (chapter === 'dig') { delete f.c4_carving; delete f.c4_done; } else f.c4_carving = f.c4_done = true;
  for (const k of Object.keys(f)) if (/^t(163|441)_/.test(k)) delete f[k]; Object.assign(f, flags);
  const w = CW(cell[0], cell[1], room); s.room = room; s.hero.x = w.x; s.hero.z = w.z; delete s.hero.floor; delete s.hero.y; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue();
  for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } SAID.length = 0; const h = G.hero.pos; return { room: G.room?.id, off: +Math.hypot(h.x - w.x, h.z - w.z).toFixed(2), y: +h.y.toFixed(2) }; }, [cell, flags, chapter, room]);
const reach = (list) => ev((list) => { const out = {}; for (const [n, i, j, tol] of list) { const w = CW(i, j), p = P.plan(w.x, w.z, { tol: tol || 0.9 }); if (!p) out[n] = 'no way'; } return out; }, list);
await boot();
const ALL = { t163_brake: true, t163_lever: true, t163_fit: true, t163_ride: true, t163_ladder: true, t163_cart: 'S0', t441_seen: true };
let r = await into([12, 17.4], ALL);
let m = await reach([['the cut', 6.5, 1.6], ['the relief', 18.5, 2.8], ['Ilka', 15, 3.8], ['Dallan', 22.5, 4], ['the model', 26.3, 4.4], ['the cart', 14.5, 16.9], ['the call post', 13.6, 17.2], ['the box', 26.6, 17.4], ['the kiosk', 31, 5.2], ['the hoist', 23.9, 12.7], ['the ladder\'s top', 36.4, 17.5], ['the stair to the west', 12, 24], ['the steel doors', 24.4, 31], ['by the fall', 9.8, 31.2], ['the corridor', 42, 3], ['the map', 56.6, 2.5], ['the rubble', 59.6, 1.7]]);
check('1 the great hall: every place of the story can be walked to', r.room === 'butemple' && !Object.keys(m).length, { r, m });
r = await into([53.5, 17.6], { ...ALL, t441_held: true });
m = await reach([['the ladder\'s foot', 39.4, 17.6], ['the call post', 55, 17], ['the board', 51.5, 18.2], ['the ticket', 52.6, 18.2], ['the wheel', 53.2, 33], ['the jar', 46.4, 33.2], ['the door', 40.4, 33.3], ['the south arch', 40.4, 35.5], ['the north arch', 40.4, 31], ['the hatch', 55, 31.2], ['the lever', 42.4, 23], ['the chest', 41, 25], ['the way to the court', 40.5, 40]]);
check('2 the east floor: every place of the story, the lever and the chest', !Object.keys(m).length, { r, m });
r = await into([38.5, 53.5], { ...ALL, t163_door: true, t163_room: true }); m = await reach([['the altar', 35.5, 53.4], ['the pipe', 41.4, 50.7], ['the guardian', 37, 48.8], ['the way north', 41, 47], ['the stair down', 40.5, 53.2, 1.2]]);
check('3 the snakes\' court: the altar, the pipe, the guardian, the way north, the stair', !Object.keys(m).length, { r, m });

// ---- the ball run
r = await into([51.5, 18.4], { ...ALL, t441_seen: true });
let x = await ev(() => { const G = game, H = G.story.t163.halls, T = H.T, h = G.hero, hp0 = (h.hp = h.maxHp); let waits = 0;
  // (a player's crossing: stand short of the lane till its ball has gone by, then walk over)
  for (const [n, j] of [[0, 25], [1, 31]]) { const l = T.lanes[n], w = CW(51.5, j), stop = CW(51.5, n ? 26.2 : 20.2); P.go(stop.x, stop.z, { tol: 0.3, fight: false });
    for (let q = 0; q < 400; q++) { const ql = l.q ?? -1; if (ql > 1.2 && ql < 1.6) break; G.step(1 / 30); waits++; } P.go(w.x, w.z, { tol: 0.5, fight: false }); }
  return { hp0, hp: h.hp, waits, z: +(h.pos.z - CW(51.5, 31).z).toFixed(2), ran: T.lanes.some((l) => l.g.visible) }; });
check('4 he waits for a ball to pass and crosses, both lanes, unhurt', x.hp === x.hp0 && Math.abs(x.z) < 0.8 && x.waits > 0, x);
r = await into([51.5, 24.9], { ...ALL, t441_seen: true });
x = await ev(() => { const G = game, H = G.story.t163.halls, h = G.hero, w = CW(51.5, 22), hits = []; h.hp = h.maxHp; const d = h.damage; h.damage = function (n, a, b) { const was = this.hp; const o = d.call(this, n, a, b); if (this.hp < was) hits.push(+G.time.toFixed(2)); return o; };
  const t0 = G.time; for (let q = 0; q < 300; q++) { if (!hits.length) { h.pos.x = w.x; h.pos.z = w.z; } G.step(1 / 30); } delete h.damage; return { max: h.maxHp, hp: h.hp, hits: hits.map((t) => +(t - t0).toFixed(1)), state: G.state }; });
check('5 standing in a lane: a light blow (1), and at least 2.4 s to get clear before the next', x.hits.length >= 1 && x.max - x.hp === x.hits.length && x.hits.every((t, n) => !n || t - x.hits[n - 1] >= 2.4), x);
r = await into([51.5, 24.9], ALL);
x = await ev(() => { const G = game, H = G.story.t163.halls, h = G.hero, w = CW(51.5, 22); h.hp = h.maxHp; for (let q = 0; q < 200 && !H.T.lanes[0].g.visible; q++) G.step(1 / 30); H.chain([['hero', 't441_tw_run']]); h.pos.x = w.x; h.pos.z = w.z; const a = H.T.lanes[0].g.position.x; for (let q = 0; q < 60; q++) G.step(1 / 30); const s = G.state, b = H.T.lanes[0].g.position.x; const hp = h.hp; P.settle(); return { state: s, moved: +(b - a).toFixed(2), hp, max: h.maxHp }; });
check('6 while a line is up nothing rolls and nothing hurts', x.state === 'dialog' && Math.abs(x.moved) < 0.2 && x.hp === x.max, x);

// ---- the lever and the chest
r = await into([44.5, 25], ALL);
const use = (k) => ev((k) => { const T = game.story.t163.halls.T, p = T[k]; const u = P.use(p.x, p.z, { kind: 't163' }); for (let i = 0; i < 40; i++) game.step(1 / 30); P.settle(); return u; }, k);
await ev(() => { SAID.length = 0; }); await use('chest'); x = await ev(() => ({ said: [...SAID], chest: !!game.flags.t441_chest }));
check('7 the chest first: barred, and he says where the rod goes', x.said.includes('t441_tw_barred') && !x.chest, x);
await use('lever'); x = await ev(() => { const G = game, T = G.story.t163.halls.T; const a = T.lanes.map((l) => l.g.position.x); G.step(5); return { held: !!G.flags.t441_held, still: T.lanes.every((l, n) => l.g.visible && Math.abs(l.g.position.x - a[n]) < 1e-6), bar: +T.chest.bar.rotation.z.toFixed(2) }; });
check('8 the lever: both balls held for good, the bar off the chest', x.held && x.still && x.bar < -1, x);
x = await ev(() => ({ coins: game.hero.coins, cl: game.hero.clovers })); await use('chest'); let y = await ev(() => ({ coins: game.hero.coins, cl: game.hero.clovers, f: !!game.flags.t441_chest }));
await use('chest'); let z = await ev(() => ({ coins: game.hero.coins, cl: game.hero.clovers }));
check('9 the chest pays 30 kashes and a leaf (or its kashes), once', y.f && y.coins - x.coins >= 30 && (y.cl - x.cl === 1 || y.coins - x.coins === 40) && z.coins === y.coins && z.cl === y.cl, { x, y, z });
x = await ev(() => { const G = game; G.save(false); G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) G.step(1 / 30); const T = G.story.t163.halls.T; return { held: !!G.flags.t441_held, bar: T.chest.bar.rotation.z, lid: T.chest.lid.rotation.x, balls: T.lanes.every((l) => l.g.visible) }; });
check('10 after a load: the balls held, the chest open and empty', x.held && x.bar < -1 && x.lid < -1 && x.balls, x);

// ---- old saves
const bad = [];
for (const c of [[9.5, 45.5], [2.5, 40.5], [2.5, 61.5], [9.5, 56.5], [6, 30.5], [8.6, 33.6], [51.5, 22], [54.5, 28], [39.7, 25], [40.4, 24.5], [10, 8.4], [16.7, 8.4], [31.6, 48.4]]) { const s = await into(c, ALL); const u = await ev(() => { const G = game, h = G.hero.pos, y0 = h.y; let n = 0; for (const a of [['the hall', 12, 17.4], ['the east floor', 53, 18.4], ['the court', 38.5, 53.5]]) { const w = CW(a[1], a[2]); if (P.plan(w.x, w.z, { tol: 0.9 })) n++; } G.step(2); return { ways: n, fell: +(h.y - y0).toFixed(2), net: G.room.t161?.net?.count }; }); if (!u.ways || Math.abs(u.fell) > 0.6) bad.push([c, s, u]); }
check('11 saves made in the west hall, in the lanes, on the platform and where things stand now: on floor he can walk from', !bad.length, bad);

// ---- the stair between the floors
r = await into([55, 2.6], ALL); await ev(() => { const w = CW(59.0, 1.9); P.go(w.x, w.z, { tol: 0.6 }); P.settle(); });
x = await ev(() => { const a = SAID.filter((k) => k === 't441_tw_shut').length; const b = CW(55, 2.6), c = CW(59, 1.9); P.go(b.x, b.z); P.go(c.x, c.z, { tol: 0.6 }); P.settle(); return { a, b: SAID.filter((k) => k === 't441_tw_shut').length, map: game.story.t163.halls.readKey('t441_floors'), read: (game.room.reads || []).some((q) => q.id === 't441_floors') }; });
check('12a by the rubble he says it once; the map says the stair is blocked', x.a === 1 && x.b === 1 && x.map === 't441_floors' && x.read, x);
r = await into([58, 2.4], { ...ALL, t441_shut: true }, 'steam'); await ev(() => { const w = CW(63, 1.6); P.go(w.x, w.z, { tol: 0.3, maxT: 20 }); for (let i = 0; i < 200 && (game.trans || game.room?.id !== 'buhall'); i++) game.step(1 / 30); for (let i = 0; i < 90; i++) game.step(1 / 30); });
x = await ev(() => { P.settle(); return { room: game.room?.id, said: [...SAID], map: game.story.t163.halls.readKey('t441_floors'), read: (game.room.reads || []).some((q) => q.id === 't441_floors'), f: !!game.flags.t441_through }; });
check('12b after the dig the stair is open: up to Odo\'s hall, his line, and the map there says the way is clear', x.room === 'buhall' && x.said.includes('t441_tw_up') && x.map === 't441_floors_open' && x.read && x.f, x);
// (walked with the keys the length of the corridor: at its east end it is one cell wide, and the board once stood across it)
r = await into([61.3, 1.5], { ...ALL, t441_shut: true, t441_through: true }, 'steam');
x = await ev(() => { const h = game.hero, go = (list) => list.map(([i, j]) => { const w = CW(i, j); let q = P.go(w.x, w.z, { tol: 0.6, maxT: 25 }); if (q.r === 'state:dialog') { P.settle(); q = P.go(w.x, w.z, { tol: 0.6, maxT: 25 }); } return [i, j, q.r, +Math.hypot(h.pos.x - w.x, h.pos.z - w.z).toFixed(2)]; });
  const down = go([[57, 1.5], [52, 3], [40, 3], [35.5, 9], [35, 15], [20, 17.4]]), back = go([[35, 15], [35.5, 9], [40, 3], [52, 3], [57, 1.5], [60, 1.5]]); return { down, back, room: game.room?.id }; });
check('12c on foot from the stair along the corridor into the great hall, and back to the stair', x.room === 'butemple' && [...x.down, ...x.back].every((q) => q[2] === 'arrived'), x);
await boot('&templehalls=old'); r = await into([9.5, 52.5], ALL);   // (beside the old basin, not in it)
x = await ev(() => ({ t: !!game.room.t2212, balls: (game.room.reads || []).some((q) => q.id === 'bu161_balls') }));
check('13 ?templehalls=old: the west hall and the still balls as they were', r.off < 0.6 && !x.t && x.balls, { r, x });
await browser.close(); done();
