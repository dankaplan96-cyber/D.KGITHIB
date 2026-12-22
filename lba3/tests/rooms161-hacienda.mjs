// ROOMS-161 (ORDER-161 step 1; src/game/rooms161.js): the Hacienda's five rooms at LBA2's size. Short, by the game's
// own movement (the player harness steers with the keys):
//   1  the bar from the desert by its street door; around it (the bar's front, the crates, the open half, the corners);
//      out by the east door and back; out by the south door
//   2  the bar → the courtyard → the women's bath → the courtyard → the men's bath → onto the lift → under the baths;
//      around each; the looks offered; the grille passage shut (no way out but the lift); back up and out to the desert
//   3  old saves inside the old small bar: one on its open floor stays, one inside the new furniture lands on the
//      spawn; a save inside the room under the baths loads there
//   4  ?rooms161=old: the old small bar exactly (its one exit, its size); a save inside the courtyard still loads,
//      and its way out leads to the bar
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const CH4 = () => { const G = game; P.settle();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle(); };
const HELP = () => {
  const G = game;
  window.HC = {
    onFloor: () => { const h = G.hero, R = G.room; return !!R && G.onRoomFloor(R, { x: h.pos.x, z: h.pos.z }) && Math.abs(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 1)) < 0.6; },
    // walk to a spot in the current room's own metres (from its centre); reached within 0.9 m
    go: (dx, dz) => { const c = G.room.center, r = P.go(c.x + dx, c.z + dz, { tol: 0.5, maxT: 60 }); P.settle(); const d = Math.hypot(G.hero.pos.x - c.x - dx, G.hero.pos.z - c.z - dz); const h = G.hero; return { to: [dx, dz], r: r.r, d: +d.toFixed(2), at: [+(h.pos.x - c.x).toFixed(2), +h.pos.y.toFixed(2), +(h.pos.z - c.z).toFixed(2)], ok: d < 0.9 && !!G.room?.id && HC.onFloor() }; },
    around: (spots) => spots.map(([x, z]) => HC.go(x, z)),
    // through the room's way to `id` (or, with dx/dz, the exit nearest that spot)
    to: (id) => { const e = G.room.exits.find((x) => x.room === id); if (!e) return { r: 'no exit to ' + id, room: G.room?.id }; const r = P.through(e.x, e.z); return { r: r.r, room: G.room?.id, on: HC.onFloor() }; },
    exitNear: (dx, dz) => { const c = G.room.center; return G.room.exits.slice().sort((p, q) => Math.hypot(p.x - c.x - dx, p.z - c.z - dz) - Math.hypot(q.x - c.x - dx, q.z - c.z - dz))[0]; },
    // (stand at dx, dz in the room's metres, face the thing at ax, az: the prompt offered there)
    look: (dx, dz, ax, az) => { HC.go(dx, dz); const c = G.room.center; P.face(c.x + ax, c.z + az); G.step(0.1); const it = G.findInteractable(); return it ? { kind: it.kind, key: it.key } : null; },
    size: () => { const b = G.room.bounds?.[0] || G.room.bounds; return b ? { w: +(b.x1 - b.x0).toFixed(2), d: +(b.z1 - b.z0).toFixed(2) } : null; },
    load: (room, x, z) => { G.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); s.room = room; s.hero.x = x; s.hero.z = z; delete s.hero.floor; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle(); const h = G.hero; return { room: G.room?.id, x: +h.pos.x.toFixed(2), z: +h.pos.z.toFixed(2), on: HC.onFloor() }; },
  };
};
const boot = async (q) => { await open(page, '?nocine' + q); await menu(page, 'new'); await ev(CH4); await ev(HELP); };
const toDesertDoor = () => ev(() => { const G = game, d = G.story.doors().find((q) => q.room === 'ih_hacienda' && q.region === 'desert'); G.enterRoom('desert', { x: d.x + 3, z: d.z, a: -Math.PI / 2 }, true); G.step(0.5); P.settle(); const r = P.enter('ih_hacienda'); return { r: r.r, room: G.room?.id, on: HC.onFloor() }; });

// ---------------------------------------------------------------- 1 the bar
await boot('');
let r = await toDesertDoor();
check('1 the bar: in from the desert by its street door, on its floor', r.room === 'ih_hacienda' && r.on, r);
r = await ev(() => ({ size: HC.size(), exits: game.room.exits.map((e) => e.room || e.to), keeper: !!game.story.npcs?.ih_hacowner || null }));
check('1 the bar: LBA2 scene 24 size (18.2 × 17.4 m of floor), courtyard door and two street doors', r.size && r.size.w > 17.5 && r.size.d > 16.8 && r.exits.includes('hc_court') && r.exits.filter((x) => x === 'ih_hacienda-out').length === 2, r);
r = await ev(() => HC.around([[-3.5, -2.8], [-1.6, -6.5], [4.2, -4.8], [7.6, -4.2], [6.5, 6.5], [-7.8, -1.0], [-7.2, 6.8], [1.5, 7.0], [0.0, -1.5]]));
check('1 the bar: walked around (the bar front, behind the drinkers, by the crates and the rack, the corners, the open half)', r.every((s) => s.ok), r);
r = await ev(() => { const e = HC.exitNear(9, 5.13); const o = P.through(e.x, e.z); const out = { r: o.r, room: game.room?.id }; const i = P.enter('ih_hacienda'); return { out, back: { r: i.r, room: game.room?.id, on: HC.onFloor() } }; });
check('1 the bar: out by the east door to the desert, and back in', r.out.room === 'desert' && r.back.room === 'ih_hacienda' && r.back.on, r);
r = await ev(() => { HC.go(3.94, 6.6); const e = HC.exitNear(3.94, 8.7); const o = P.through(e.x, e.z); return { r: o.r, room: game.room?.id, y: +game.hero.pos.y.toFixed(2) }; });
check('1 the bar: out by the south door to the desert', r.room === 'desert', r);

// ---------------------------------------------------------------- 2 the courtyard, the baths, under the baths
r = await ev(() => { const i = P.enter('ih_hacienda'); return { i: i.r, room: game.room?.id, look: HC.look(-6.2, -3.1, -6.3, -4.2) }; });
check('2 the guest book on the counter still offered (ih_hacienda look)', r.room === 'ih_hacienda' && r.look?.kind === 'ihlook' && r.look.key === 'ih_hacienda', r);
r = await ev(() => HC.to('hc_court'));
check('2 the bar → the courtyard, on its floor', r.room === 'hc_court' && r.on, r);
r = await ev(() => ({ size: HC.size(), walk: HC.around([[4.5, 0.6], [-0.2, 4.2], [-4.0, 0.6], [-0.2, -3.0], [-7.6, -5.8], [-7.6, 1.2], [6.0, 5.5], [-6.0, 6.0], [8.0, -4.5]]), look: HC.look(3.2, 1.6, -0.21, 0.59), mdoor: HC.look(-7.2, -2.66, -9.1, -2.66), wdoor: HC.look(-7.2, 5.24, -9.1, 5.24) }));
check('2 the courtyard: 18.2 × 15.6 m; walked round the fountain, the west walk between the baths, the corners; the fountain and both baths\' doorways looked at', r.size && r.size.w > 17.5 && r.walk.every((s) => s.ok) && r.look?.key === 'hc_fountain' && r.mdoor?.key === 'hc_mdoor' && r.wdoor?.key === 'hc_wdoor', r);
r = await ev(() => { const a = HC.to('hc_wbath'); const walk = HC.around([[0.4, -2.8], [3.0, -3.0], [-3.9, -2.9], [-3.5, 3.0], [3.0, 3.4]]); const look = HC.look(2.8, -1.0, 0.4, 0.0); const b = HC.to('hc_court'); return { a, walk, look, b, size: null }; });
check("2 the women's bath: in from the courtyard, walked round its pool, the pool looked at, back out", r.a.room === 'hc_wbath' && r.a.on && r.walk.every((s) => s.ok) && r.look?.key === 'hc_wpool' && r.b.room === 'hc_court' && r.b.on, r);
r = await ev(() => { const a = HC.to('hc_mbath'); const walk = HC.around([[3.0, -3.0], [-3.9, -2.9], [-3.5, 3.0], [3.0, 3.4], [-1.0, -1.0]]); const look = HC.look(0.96, 1.4, -0.34, 0.9); return { a, walk, look }; });
check("2 the men's bath: in from the courtyard, walked round and into the dry pool, the lift plate looked at", r.a.room === 'hc_mbath' && r.a.on && r.walk.every((s) => s.ok) && r.look?.key === 'hc_mpool', r);
// (DESERTTESTS-2112: LIFE-165 B1, 18.12, after this suite, put the cistern tick under the baths for chapter 4 on (story/
//  life165d.js): coming down, Twinsen's two lines about it opened a dialog, and the walk round the floor stopped there.
//  The fight is tests/life165d.mjs's; this walk is the room's, so it is walked as after the fight: the tick beaten)
r = await ev(() => { game.flags.l165_b_tick = true; return HC.to('hc_secret'); });
check('2 onto the lift: down under the baths, on its floor', r.room === 'hc_secret' && r.on, r);
r = await ev(() => ({ walk: HC.around([[-6.5, -6.0], [3.3, -7.5], [3.2, 5.5], [-2.0, 8.0], [-8.3, 9.2], [-8.3, 5.0], [2.0, 0.5], [0.3, -2.5]]), boat: HC.look(3.3, 1.0, 5.3, 1.0), grille: HC.look(-8.3, 6.4, -9.1, 5.65), wet: (() => { const c = game.room.center; P.go(c.x + 6.5, c.z - 4, { tol: 0.5, maxT: 8 }); P.settle(); return { at: [+(game.hero.pos.x - c.x).toFixed(1), +(game.hero.pos.z - c.z).toFixed(1)], y: +game.hero.pos.y.toFixed(2) }; })(), exits: game.room.exits.map((e) => e.room || e.to) }));
check('2 under the baths: walked its floor, the landing, the corners, to the grille passage and back; the boat and the grille looked at; he never walks onto the water; the lift the one way out', r.walk.every((s) => s.ok) && r.boat?.key === 'hc_boat' && r.grille?.key === 'hc_passage' && r.wet.y > 0.2 && r.exits.length === 1 && r.exits[0] === 'hc_mbath', r);
r = await ev(() => { const a = HC.to('hc_mbath'); const b = HC.to('hc_court'); const c = HC.to('ih_hacienda'); const e = HC.exitNear(9, 5.13); const o = P.through(e.x, e.z); return { a, b, c, out: game.room?.id }; });
check('2 back up the lift, the courtyard, the bar, out to the desert', r.a.room === 'hc_mbath' && r.a.on && r.b.room === 'hc_court' && r.c.room === 'ih_hacienda' && r.c.on && r.out === 'desert', r);

// ---------------------------------------------------------------- 3 saves
r = await ev(() => ({ open: HC.load('ih_hacienda', 10449.3, -1097.98), table: HC.load('ih_hacienda', 10449.64, -1099.57), under: HC.load('hc_secret', 11295, 1402) }));
check('3 an old save on the old bar\'s floor loads there, on a free spot', r.open.room === 'ih_hacienda' && r.open.on && Math.hypot(r.open.x - 10449.3, r.open.z + 1097.98) < 0.3, r.open);
check('3 an old save where a table stands now loads at the bar\'s spawn, on its floor', r.table.room === 'ih_hacienda' && r.table.on && Math.hypot(r.table.x - 10457.5, r.table.z + 1094.87) < 0.6, r.table);
check('3 a save under the baths loads there', r.under.room === 'hc_secret' && r.under.on, r.under);
await browser.close();

// ---------------------------------------------------------------- 4 ?rooms161=old
({ browser, page } = await launch());
await boot('&rooms161=old');
r = await toDesertDoor();
const old = await ev(() => ({ size: HC.size(), exits: game.room.exits.map((e) => [e.room || e.to, +e.x.toFixed(2), +e.z.toFixed(2)]), spawn: [+game.room.spawn.x.toFixed(2), +game.room.spawn.z.toFixed(2)] }));
check('4 ?rooms161=old: the old small bar (4.2 × 6.7 m), its one exit at (10448.35, -1097.98), its spawn', r.room === 'ih_hacienda' && old.size.w < 4.5 && old.size.d < 7.0 && old.exits.length === 1 && old.exits[0][0] === 'ih_hacienda-out' && old.exits[0][1] === 10448.35 && old.exits[0][2] === -1097.98 && old.spawn[0] === 10449.3, { r, old });
r = await ev(() => { const l = HC.load('hc_court', 11003, 1403); const a = HC.to('ih_hacienda'); return { l, a }; });
check('4 ?rooms161=old: a save in the courtyard still loads; its door leads to the (old) bar', r.l.room === 'hc_court' && r.l.on && r.a.room === 'ih_hacienda' && r.a.on, r);
await browser.close();
done();
