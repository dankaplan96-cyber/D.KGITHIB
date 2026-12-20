// DESERT-1812 b (src/game/desert1812.js, desert1812plan.js; docs/lba-maturity/DESERT-1812-TEMPLE.md): the Temple of Bù's
// way in from Temple-Park, at the park's head on the gate's axis. Short, by the game's own movement (the player harness
// steers with the keys):
//   1  chapter 4 (base-07-dig): the temple, its forecourt and obelisks there; what stood there cleared; the park's door
//      (D6, the owner 19.12: LBA2's, the low door at the stair's foot, the front 3.8 m west on the well's line) in the
//      story's door list, the board's read, Odo's lamp on the east newel's shelf, his broom by the low door's west jamb,
//      his spot outdoors on the forecourt's flags; the low door's grille open, the portal's sealed
//   2  from the park's gate by the keys: down the park's east side, into the forecourt, up the east flight onto the
//      terrace, back down to the low door, in to the hall, and out again by the hall's park exit onto LBA2's landing
//   3  before the temple is open (base-04, chapter 3, stood on the forecourt): the low door's grille shut, its collider
//      on, no door offered; he stops at it
//   4  old saves: one at the old front's door (inside the low door's block now) loads before it, clear; one inside the
//      old front's body (the block) onto a flight; one inside the new west pylon and one inside the portal's wall load out
//      on the forecourt or the terrace, clear
//   5  ?desert1812=old: none of it; the old front, its door at (49.7, −83.8), its grille; the hill as it was
// SERVE=1 answers this checkout.
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const save = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
// (at: desert-local x, z put into the save before it loads, as an old save standing there)
const fromSave = async (name, q, at = null) => {
  let v = save(name);
  if (at) { const s = JSON.parse(v); s.room = 'desert'; s.hero.x = 3400 + at[0]; s.hero.z = at[1]; s.hero.angle = 0; delete s.hero.y; delete s.hero.floor; delete s.hero.loadFloor; v = JSON.stringify(s); }
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev(() => { P.settle(); game.regions?.ensure?.('desert', 'test'); game.story.bu?.apply?.();
    const G = game, D = G.rooms.desert, o = D.group.position;
    window.TT = {
      o, L: (x, z) => ({ x: o.x + x, z: o.z + z }),
      here: () => ({ room: G.room?.id, x: +(G.hero.pos.x - (G.room === D ? o.x : 0)).toFixed(2), y: +G.hero.pos.y.toFixed(2), z: +(G.hero.pos.z - (G.room === D ? o.z : 0)).toFixed(2) }),
      start: () => { if (G.room !== D) G.enterRoom('desert', { ...TT.L(53.5, -45.5), a: Math.PI }, true); const h = G.hero, p = TT.L(53.5, -45.5); h.pos.set(p.x, G.physics.groundAt(p.x, p.z, 40), p.z); h.angle = Math.PI; h.vy = 0; h.onGround = true; P.settle(); },
      walk: (pts) => { let r = { r: 'none' }; for (const [x, z] of pts) { const w = TT.L(x, z); r = P.go(w.x, w.z, { tol: 0.6, maxT: 40 }); if (r.r !== 'arrived') return { r: r.r, at: TT.here(), to: [x, z] }; } P.settle(); return { r: r.r, at: TT.here() }; },
      clear: () => { const h = G.hero; return +G.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4).toFixed(3); },
    }; });
};

// ---------------------------------------------------------------- 1 the place, chapter 4
await fromSave('base-07-dig.save.json', '');
let r = await ev(() => { const G = game, D = G.rooms.desert, o = TT.o, d = D.d1812, L = (p) => p && { x: +(p.x - o.x).toFixed(2), z: +(p.z - o.z).toFixed(2) };
  const doors = G.story.doors().filter((q) => q.region === 'desert' && q.room === 'buhall').map(L);
  const read = (D.reads || []).find((q) => q.id === 'bu_parkgate');
  const gr = (p) => +G.physics.groundAt(p.x, p.z, 60).toFixed(2);
  const guide = d?.guide, blocked = guide ? G.physics.blockedAt(guide.x, guide.z, gr(guide), 0.45) : null;
  const glow = D.group.children.filter((m) => /^park170 (flame|glow)$/.test(m.name)).length;
  const broom = d?.pieces.find((p) => p.name === 'broom'), lamp = d?.pieces.find((p) => p.name === 'lamp');
  return { d: !!d, d6: !!D.parkD6, kit: d?.kit, cleared: d?.cleared, cols: d?.cols.length, doors, read: L(read), lamp: lamp && { ...lamp, rel: [+(lamp.x - 49.7).toFixed(2), +(lamp.y - 0.5).toFixed(2)] }, glow,
    broom: broom && { y: broom.y, ground: gr(TT.L(broom.x, broom.z)) }, guide: L(guide), guideY: guide && gr(guide), blocked, open: !!D.bu70.parkOpen, grille: d?.grille.visible, gcol: d?.gcol.enabled, sealed: d?.sealed?.visible, parkY: D.bu70.parkY }; });
check('1 the temple, forecourt and obelisks built from the kit; what stood there cleared (batch parts and colliders)', r.d && r.kit && r.cols >= 40 && r.cleared.parts > (r.d6 ? 4 : 10) && r.cleared.colliders > (r.d6 ? 1 : 3), r);   // (DESERT-1812 D6: the corral's fences, tank and lean-to are not built, so fewer to clear)
check('1 the park\'s door at the stair\'s foot (LBA2\'s (49.7, -83.9), within 1 m), the board\'s read on the forecourt', r.doors.some((q) => Math.abs(q.x - 49.7) < 0.05 && Math.abs(q.z + 83.9) < 1.0) && r.read && Math.abs(r.read.z + 80.8) < 1.5, { doors: r.doors, read: r.read });
check('1 Odo\'s lamp on the east newel\'s shelf (lit), his broom by the low door, his spot outdoors on the forecourt and free', r.lamp && Math.abs(r.lamp.rel[0] - 5.6) < 0.05 && Math.abs(r.lamp.rel[1] - 1.06) < 0.05 && r.glow === 2 && r.broom && Math.abs(r.broom.ground - r.parkY) < 0.05 && r.guide && Math.abs(r.guideY - 0.6) < 0.1 && !r.blocked, r);
check('1 chapter 4: the low door\'s grille open (hidden, its collider off); the portal\'s grille there for good', r.open && r.grille === false && r.gcol === false && r.sealed === true, r);

// ---------------------------------------------------------------- 2 the way in, by the keys
r = await ev(() => { const o = {};
  TT.start(); o.walk = TT.walk([[53.6, -55.5], [58.0, -60.0], [58.4, -72.6], [55.0, -77.5], [53.0, -82.5], [53.0, -86.5], [53.0, -90.6]]);
  o.top = TT.here(); o.clear = TT.clear();
  o.back = TT.walk([[53.0, -86.5], [52.6, -82.2], [49.7, -82.6]]);
  const e = P.enter('buhall'); o.in = { r: e.r, room: game.room?.id };
  const x = game.room.exits.find((q) => q.to === 'bu161-park'); if (x) { P.through(x.x, x.z); P.settle(); }
  o.out = TT.here(); o.outClear = TT.clear();
  return o; });
check('2 from the park\'s gate down its east side into the forecourt and up the east flight onto the terrace, by the keys', r.walk.r === 'arrived' && Math.abs(r.top.y - 3.0) < 0.15 && r.clear < 0.03, r);
check('2 down to the low door, in to the hall, and out by its park exit onto LBA2\'s landing (48.0, -80.1), clear', r.back.r === 'arrived' && r.in.room === 'buhall' && r.out.room === 'desert' && Math.hypot(r.out.x - 48.0, r.out.z + 80.1) < 0.9 && Math.abs(r.out.y - 0.5) < 0.3 && r.outClear < 0.03, r);
// back out: the forecourt, the park
r = await ev(() => { const o = {}; o.walk = TT.walk([[52.0, -78.0], [57.5, -74.0], [58.2, -62.0]]); o.at = TT.here(); return o; });
check('2 and back out into the park', r.walk.r === 'arrived' && Math.abs(r.at.y - 0.3) < 1.0, r);
await browser.close();

// ---------------------------------------------------------------- 3 before the temple is open
({ browser, page } = await launch());
await fromSave('base-04.save.json', '', [49.7, -81.5]);
r = await ev(() => { const D = game.rooms.desert, d = D.d1812, o = {};
  o.story = !!game.story.bu?.open; o.parkOpen = !!D.bu70.parkOpen; o.grille = d?.grille.visible; o.gcol = d?.gcol.enabled; o.sealed = d?.sealed?.visible; o.at = TT.here();
  o.doors = game.story.doors().filter((q) => q.region === 'desert' && q.room === 'buhall').length;
  const w = TT.L(49.7, -83.9); o.push = P.go(w.x, w.z, { tol: 0.3, maxT: 6 }).r; o.end = TT.here(); o.clear = TT.clear();
  return o; });
check('3 before the dig (base-04): the low door\'s grille shut, its collider on, no door offered; he does not pass it (sliding off onto a flight is fair)', !r.story && !r.parkOpen && r.grille === true && r.gcol === true && r.sealed === true && r.doors === 0 && r.end.room === 'desert' && !(Math.abs(r.end.x - 49.7) < 1.6 && r.end.z < -83.4 && r.end.y < 2.0) && r.clear < 0.03, r);
await browser.close();

// ---------------------------------------------------------------- 4 old saves
const OLD = { door: [49.7, -83.8], body: [49.7, -86.6], pylon: [40.1, -92.0], wall: [57.5, -93.6] };
const loaded = {};
({ browser, page } = await launch());
for (const [k, at] of Object.entries(OLD)) {
  await fromSave('base-07-dig.save.json', '', at);
  loaded[k] = await ev(() => ({ ...TT.here(), clear: TT.clear() }));
}
await browser.close();
const moved = (k) => Math.hypot(loaded[k].x - OLD[k][0], loaded[k].z - OLD[k][1]);
check('4 an old save at the old front\'s door (LBA2\'s: inside the low door\'s block now) loads just before it, clear', loaded.door.room === 'desert' && moved('door') < 2.0 && loaded.door.clear < 0.03, loaded.door);
check('4 one inside the old front\'s body (the low door\'s block) loads on a flight beside it, clear', loaded.body.room === 'desert' && moved('body') < 3.5 && loaded.body.clear < 0.03, loaded.body);
check('4 one inside the new west pylon and one inside the portal\'s wall: out on the forecourt or the terrace, clear', ['pylon', 'wall'].every((k) => loaded[k].room === 'desert' && loaded[k].clear < 0.03 && moved(k) > 0.5 && moved(k) < 16), loaded);

// ---------------------------------------------------------------- 5 ?desert1812=old
({ browser, page } = await launch());
await fromSave('base-07-dig.save.json', '&desert1812=old');
r = await ev(() => { const D = game.rooms.desert, o = TT.o;
  const doors = game.story.doors().filter((q) => q.region === 'desert' && q.room === 'buhall').map((q) => [+(q.x - o.x).toFixed(2), +(q.z - o.z).toFixed(2)]);
  const H = (x, z) => +game.physics.terrain.heightAt(o.x + x, o.z + z).toFixed(2);
  const front = game.physics.colliders.some((c) => c.enabled && Math.abs(c.x - o.x - 49.7) < 0.1 && Math.abs(c.z - o.z + 86.6) < 0.1);
  return { d: !!D.d1812, doors, front, grille: !!D.group.getObjectByName('rooms161 park grille'), hill: H(53.5, -93.0), court: H(53.5, -80.0), lamp: D.park170?.lamp && +(D.park170.lamp.x - o.x).toFixed(2) }; });
check('5 ?desert1812=old: no new temple; the old front (its body, grille, door at (49.7, -83.8)), Odo\'s lamp at its niche; the hill uncut', !r.d && r.front && r.grille && r.doors.some(([x, z]) => Math.abs(x - 49.7) < 0.05 && Math.abs(z + 83.8) < 0.05) && Math.abs(r.lamp - 51.42) < 0.05 && r.hill > 3.2, r);
await browser.close();
done();
