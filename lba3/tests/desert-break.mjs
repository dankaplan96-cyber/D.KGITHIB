// DESERT-BREAK (docs/world-polish.md "Desert Island", FEEDBACK-REGISTRY row 343): the breaker's pass over the whole Desert
// Island after DESERT-POLISH-1…4, played as a hostile player would, by the game's own movement where a walk is meant (the
// player harness holds the keys) and by reading the built island where a look is meant. On by default; ?desertbreak=old.
//   A  the Hacienda bar's roof: the old wise man's feet on the deck he stands on (he read 0.53 m under the bar's one box
//      to its parapet's top); talked to from the path below; the parapet a wall of its own, a step from the deck
//   B  the School valley north of the cemetery: no sand face there steeper than he walks (it rose 1.55-1.7 a metre from
//      the low strip at x -5…-3, z -9…-8); walked up from the strip by held keys, no stuck point
//   C  the café and the bazaar: the follow camera by held keys along the café's front (east), out of the bazaar (south)
//      and out from the café's counter (south): it keeps its distance where nothing stands behind him; the bazaar's
//      canvases fade while they cut the line to him; the trestles' solid unchanged
//   D  every door into a room on the island, both ways, from just outside it: in, out on open ground he can walk from,
//      and straight back in (the post's cabins are the story's: the guard and the storm, not judged here)
//   E  the new things' old saves: every solid the polish passes added that a save could stand in is answered by the
//      island's saneSpot, or is a deck he stands on; Save & quit on the eased bank, under the café's awning, then
//      Continue through the real reload: there, on the floor, walking; E3 the ring beside every new solid: a save kept
//      where it was (no longer moved by a margin) is on the floor and walked off
//   F  death in the square, Retry: alive on the island, walking
//   G  second visits: the pump freed (chapter 4), chapter 5 (fixture base-07) and the late Desert (base-13-desert), the core chapter (base-15: Sefna steps to her line on the slope):
//      everyone present stands on the ground or floor under them, nobody inside a solid
//   H  ?desertbreak=old: as before (the sage 0.53 m under, the valley's faces, the bazaar's canvases in the batch)
// A stuck point is Up held with under 5 cm of progress in 0.5 s. Automated runtime only (SwiftShader).
import { launch, open, menu, done, checker, quitAndKeep } from './lib/boot.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { C19 } from '../src/game/desert1812/crater.js';
// (DESERTFIX-2012: the café, the bazaar and the square where DESERT-1812 D2 put them, read from the game's own layout: C, C2, E2,
//  F and H stood on the pre-D2 spots (x −82…−75), where nothing stands now, so C passed on open sand and C2/H failed)
import { CAFE, BAZAAR, FOUNTAIN, SQUARE } from '../src/game/desert1812/kesh.js';
const CF = { cx: (CAFE.x0 + CAFE.x1) / 2, x0: CAFE.x0, z1: CAFE.z1 }, BZ = { cx: (BAZAAR.x0 + BAZAAR.x1) / 2, x1: BAZAAR.x1, z1: BAZAAR.z1, top: (BAZAAR.y ?? SQUARE.y) + 1.9 };   // (CRATER-1912: the valley is the original's rock gap and lane: its sheer rock left out of B's faces, walked up the lane)
const { check } = checker();
let { browser, context, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dbrk-'));
const FIX = (n) => JSON.parse(fs.readFileSync(fileURLToPath(new URL(`./fixtures/campaign/${n}.save.json`, import.meta.url)), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
// (DESERTFIX-2012: the island entered where the game sets him down (R.spawn: D5's landing on the quay). The old (−104, 4)
//  was the old pier's end, sea since D5 (harbour.js OLD_PIER): he stood in the water there, hurt each second, and A's walk
//  to the wise man ended in a game over, so B's held keys moved nobody. An old save there goes to the landing (d5SaneSpot))
const CH4 = () => { const G = game; P.settle();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle();
  G.enterRoom('desert', (R) => R.spawn, true); for (let i = 0; i < 80 && G.trans; i++) G.step(0.05); G.step(1); P.settle(); };
const HELP = () => {
  const G = game, O = 3400, S = (window.__db = window.__db || { stuck: [], win: [] });
  if (!G.__dbstep) {
    const step0 = G.step.bind(G); G.__dbstep = true;
    G.step = (dt) => { step0(dt);
      const h = G.hero, up = G.input.keys.has('ArrowUp') && G.state === 'play' && !G.trans;
      if (!up) { S.win.length = 0; return; }
      S.win.push({ t: G.time, x: h.pos.x, z: h.pos.z });
      while (S.win.length > 1 && S.win[S.win.length - 1].t - S.win[0].t > 0.5) S.win.shift();
      const a = S.win[0], b = S.win[S.win.length - 1];
      if (b.t - a.t >= 0.48 && Math.hypot(b.x - a.x, b.z - a.z) < 0.05) { S.stuck.push({ room: G.room?.id, x: +(b.x - O).toFixed(1), z: +b.z.toFixed(1) }); S.win.length = 0; }
    };
  }
  window.db = {
    R: () => G.rooms.desert,
    at: () => [+(G.hero.pos.x - O).toFixed(2), +G.hero.pos.y.toFixed(2), +G.hero.pos.z.toFixed(2)],
    place: (x, z, a = 0) => { const h = G.hero; h.pos.set(O + x, G.physics.groundAt(O + x, z, 40), z); h.angle = a; h.vy = 0; h.onGround = true; G.step(0.3); P.settle(); },
    onFloor: () => { const h = G.hero; return Math.abs(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 1)) < 0.6; },
    // can he step away? 8 directions, 0.3 m each, by the game's own move rule from where he stands
    free: () => { const H = G.hero, p = H.pos.clone(); let ok = 0;
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, act = { pos: p.clone(), radius: H.radius || 0.35, onGround: true }; for (let s = 0; s < 3; s++) G.physics.move(act, Math.sin(a) * 0.1, Math.cos(a) * 0.1); if (Math.hypot(act.pos.x - p.x, act.pos.z - p.z) > 0.15) ok++; }
      return ok; },
    // a walk by held keys from (x, z) facing a for t s: the camera's distance to his head each frame
    camWalk: (x, z, a, t = 2.5) => { const H = G.hero, CR = G.camRig; db.place(x, z, a); CR.setMode?.('follow'); if (CR.lba) CR.lba.init = false; if (CR.ch) CR.ch.init = false;
      for (let i = 0; i < 25; i++) G.step(0.1);
      const dist = () => { const c = G.camera.position; return Math.hypot(c.x - H.pos.x, c.y - H.pos.y - 1.5, c.z - H.pos.z); };
      const settled = dist(); let min = 1e9, under = 0, n = 0, fadeMin = 1;
      const aws = [0, 1].map((i) => G.rooms.desert.group.getObjectByName('bazaar awning ' + i)).filter(Boolean);
      G.input.keys.add('ArrowUp'); for (let i = 0; i < t * 30; i++) { G.step(1 / 30); const d = dist(); min = Math.min(min, d); if (d < 5) under++; n++; for (const m of aws) fadeMin = Math.min(fadeMin, m.material.opacity ?? 1); } G.input.keys.delete('ArrowUp'); const end = dist();
      for (let i = 0; i < 10; i++) G.step(0.1);
      return { settled: +settled.toFixed(2), end: +end.toFixed(2), min: +min.toFixed(2), under: +(under / n).toFixed(2), fadeMin: aws.length ? +fadeMin.toFixed(2) : null }; },
    // the steepest rise between neighbouring points of the terrain's 1 m grid over a rect (desert-local)
    // (the terrain's slope over half a metre along x and z: inside a 1 m cell its triangles are steeper than the grid's nodes say)
    steep: (x0, x1, z0, z1, st = 0.5, sandOnly = false) => { const T = G.physics.terrain; let m = 0, at = null;
      for (let x = x0; x <= x1 + 1e-6; x += st) for (let z = z0; z <= z1 + 1e-6; z += st) { const h = T.heightAt(O + x, z); for (const [dx, dz] of [[st, 0], [0, st]]) { if (sandOnly && Math.max(G.rooms.desert.rockWeight(O + x, z), G.rooms.desert.rockWeight(O + x + dx, z + dz)) > 0.3) continue; const s = Math.abs(T.heightAt(O + x + dx, z + dz) - h) / st; if (s > m) { m = s; at = [+x.toFixed(2), +z.toFixed(2), dx ? 'x' : 'z']; } } }
      return { max: +m.toFixed(2), at }; },
    feet: () => { const out = [];
      for (const n of G.npcs) { if (!n.present || !n.pos || Math.abs(n.pos.x - O) > 160 || Math.abs(n.pos.z) > 160) continue;
        const g = G.physics.groundAt(n.pos.x, n.pos.z, n.pos.y + 1.2);
        out.push({ id: n.def.id, at: [+(n.pos.x - O).toFixed(1), +n.pos.z.toFixed(1)], feet: +(n.pos.y - g).toFixed(2), inside: G.physics.blockedAt(n.pos.x, n.pos.z, n.pos.y, 0.05) }); }
      return out; },
  };
};
// (DESERTFIX-2012: the island's kits fetched first, as play's region build awaits them (regions.js buildAsync): CH4's direct
//  enterRoom built the island at once without them, so the kit's granite house S36, Tarra's (ih_kesh_house2), had no door)
const kits = () => ev(async () => { const M = await import('/src/game/props613.js'); await M.kits613For('desert'); });
const boot = async (q = '') => { await open(page, '?nocine' + q); await menu(page, 'new'); await kits(); await ev(CH4); await ev(HELP); };
const fixture = async (name, q = '') => {
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), FIX(name)); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev(HELP);
  return ev(() => { const G = game; P.settle(); const from = G.room?.id;
    if (G.room?.id !== 'desert') { G.enterRoom('desert', (R) => R.spawn, true); for (let i = 0; i < 80 && G.trans; i++) G.step(0.05); }
    for (let i = 0; i < 30; i++) G.step(0.1); P.settle(); return { from, ch: G.flags.chapterKey, room: G.room?.id }; });
};
const badFeet = (list) => list.filter((q) => Math.abs(q.feet) > 0.08 || q.inside);

// ============================================================ A: the Hacienda bar's roof and its old wise man
await boot();
const a = await ev(() => { const G = game, O = 3400, w = G.npcs.find((n) => n.def.id === 'wiseman'), H = db.R().hacienda;
  const g = w ? G.physics.groundAt(w.pos.x, w.pos.z, w.pos.y + 1.2) : null;
  // the bar's solids under its roof: the deck and its four parapet walls
  const roofCols = G.physics.colliders.filter((c) => c.enabled && Math.abs(c.x - (O + 52.4)) < 2.4 && Math.abs(c.z + 118.2) < 3.9 && c.top > H.roofY - 0.2).map((c) => +(c.top - H.roofY).toFixed(2));
  const t = P.talk('wiseman');
  return { present: !!w?.present, feet: w ? +(w.pos.y - g).toFixed(2) : null, roofCols, talk: t.r, heroY: +(G.hero.pos.y - H.gy).toFixed(2) }; });
check('A the Hacienda bar\'s old wise man stands on the roof\'s deck (his feet on the support under him), the parapet its own walls a step over the deck; talked to from the path below', a.present && Math.abs(a.feet) < 0.05 && a.roofCols.filter((v) => Math.abs(v) < 0.02).length === 1 && a.roofCols.filter((v) => v > 0.45 && v < 0.55).length === 4 && a.talk === 'talked' && a.heroY < 1, a);

// ============================================================ B: the School valley north of the cemetery
const b = await ev((C19) => { const G = game, out = {};
  out.strip = db.steep(-6, -1, -11, -6, 0.5, C19);     // (the low strip and the bank over it, west of the path; CRATER-1912: its sand only, the original's rock walls are cliffs)
  out.east = db.steep(-0.5, 3, -13, -9);    // (INFO: the rock mass under the S28 tower, east of the path: left as it was)
  out.face = db.steep(-5.5, -2.5, -9.5, -7.5, 0.5, C19);
  // walked up the bank from the strip, north, by held keys; then from the bank back down south to the path
  // (CRATER-1912: up the lane from the inner gate's way)
  db.place(C19 ? -2.66 : -4.0, C19 ? -10.6 : -9.6, 0); const n0 = window.__db.stuck.length;
  G.input.keys.add('ArrowUp'); G.step(2.5); G.input.keys.delete('ArrowUp'); G.step(0.3); out.up = db.at();
  G.hero.angle = Math.PI; G.input.keys.add('ArrowUp'); G.step(2.5); G.input.keys.delete('ArrowUp'); G.step(0.3); out.down = db.at();
  out.stuck = window.__db.stuck.slice(n0);
  return out; }, C19);
// (this frame's +z is the School's north (desertpolish1.js); "up the bank" is toward +z from the strip at z -9.6)
check('B the School valley north of the cemetery: no sand face over the walkable slope (1.1) on the strip and the bank over it; walked up the bank from the strip and back down by held keys, no stuck point', b.strip.max <= 1.1 && b.face.max <= 1.1 && b.up[2] > -8.6 && b.down[2] < b.up[2] - 1 && b.stuck.length === 0, b);

// ============================================================ C: the café and the bazaar, the follow camera by held keys
// (FINISH-2112: the quay's flight starts in front of the counter. He steps onto its second tread from the side, 25 cm higher
//  than the sand was, so the 5 m come 0.4 s later in the 2.5 s walk: 72%, 55% with ?finish2112=old. The nearest it gets is
//  the same (2.73 m) and it is over 8 m off at the end: the limit is 75%, and the end is checked too)
const c = await ev(([CF, BZ]) => { const G = game;
  const out = { counterSouth: db.camWalk(CF.cx, CF.z1 + 0.4, 0), frontEast: db.camWalk(CF.x0 + 0.6, CF.z1 + 0.6, Math.PI / 2), bazaarSouth: db.camWalk(BZ.cx, BZ.z1 + 0.5, 0), frontWest: db.camWalk(BZ.x1 - 0.5, BZ.z1 + 0.7, -Math.PI / 2) };
  const R = db.R(); out.awnings = [0, 1].map((i) => !!R.group.getObjectByName('bazaar awning ' + i));
  out.trestles = G.physics.colliders.some((q) => q.enabled && q.noStand && q.seeThrough && q.camSkip && Math.abs(q.z - (BZ.z1 - 0.6)) < 0.05 && q.top > BZ.top && q.hw > 1.5);
  return out; }, [CF, BZ]);
console.log('INFO CAM', JSON.stringify(c));
check('C the follow camera at the café and the bazaar (by held keys): along the café\'s front and out of the bazaar it keeps 6 m or more from his head (it fell to 3.4 and 3.2 m); out from the café\'s counter, with the café behind him, the house itself behind him: under 5 m for at most 75% of the walk (it stayed in for 97%; measured 42-55%, and 72% since FINISH-2112), and over 6 m by its end', c.frontEast.min >= 6 && c.bazaarSouth.min >= 6 && c.frontWest.min >= 6 && c.counterSouth.under <= 0.75 && c.counterSouth.min >= 2.6 && c.counterSouth.end > 6, c);
// (C2: stood square before the bazaar's middle pole, back to the stalls: the line to his middle runs through the pole and
//  the 5 cm gap between the canvases, and the canvases are over his shoulders: they fade)
c.pole = await ev((BZ) => { const G = game, R = db.R(); db.place(BZ.cx, BZ.z1 + 0.8, 0); const CR = G.camRig; CR.setMode?.('follow'); if (CR.lba) CR.lba.init = false; if (CR.ch) CR.ch.init = false;
  for (let i = 0; i < 90; i++) G.step(1 / 60);
  return [0, 1].map((i) => +(R.group.getObjectByName('bazaar awning ' + i)?.material.opacity ?? 1).toFixed(2)); }, BZ);
check('C2 the bazaar\'s canvases their own meshes, fading while they hide his shoulders (stood before the middle pole); the trestles\' solid as before', c.awnings.every(Boolean) && c.trestles && c.pole.some((o) => o < 0.5), { awnings: c.awnings, trestles: c.trestles, pole: c.pole });

// ============================================================ D: every door into a room, both ways
// (DESERTFIX-2012: the Kesh houses' doors where DESERT-1812 D2 put them, a metre and a half out from each door's stand;
//  the crew's bunkhouse at its door's own out-point (R.shutDoors 's28'): D4 moved it out of the crater to the research
//  post's site (crater.js BUNKHOUSE), so the old (1.0, −17.5) was in the crater, 85 m from its door)
const DOORS = [['schoolfoyer', 4.1, -2.4], ['ih_house_s40', -41.8, -38.6], ['ih_s28', 's28'], ['ih_hacienda', 57.6, -119.7], ['ih_kesh_house0', -66.0, -7.65], ['ih_kesh_house1', -55.1, -6.8],
  ['ih_kesh_house2', -42.52, -20.9], ['ih_kesh_house3', -53.5, 45.8], ['ih_kesh_house4', -58.07, -23.0], ['buhall', 35.0, 53.1], ['esmerbase', -23.5, -77.3], ['esmerhangar', -14.0, -77.8]];
const d = await ev((DOORS) => { const G = game, out = [];
  for (const [room, x0, z0] of DOORS) {
    if (G.room?.id !== 'desert') P.enter('desert');
    const sd = typeof x0 === 'string' && db.R().shutDoors.find((q) => q.id === x0), x = sd ? sd.x - 3400 : x0, z = sd ? sd.z : z0;
    db.place(x, z, 0);
    const r = { room }; P.enter(room); r.in = G.room?.id === room; r.inFree = db.free();
    P.enter('desert'); r.out = G.room?.id === 'desert'; r.outAt = db.at(); r.outFree = db.free(); r.outFloor = db.onFloor();
    // (DESERTTESTS-2112: "straight back in" as a player does it: Up held, steering at the door he came out of (Classic:
    //  Left/Right while he walks). P.enter's planner, from the bunkhouse's landing (83.1-83.6, -13.7..-13.9), 2 m before
    //  its door and 0.7 m from the post cabin's porch post (82.9, -13.14), set off west round the door's stoop and walked
    //  into the cabin's door (ih_post_cabin1, its ring 2.2 m from the landing); a turn on the spot and then Up grazed
    //  the post and slid him into the same ring)
    { const dd = G.story.doors().filter((q) => q.room === room && q.region === 'desert').sort((p, q) => Math.hypot(p.x - G.hero.pos.x, p.z - G.hero.pos.z) - Math.hypot(q.x - G.hero.pos.x, q.z - G.hero.pos.z))[0];
      const K = G.input.keys, h = G.hero, nrm = (a) => Math.atan2(Math.sin(a), Math.cos(a));
      for (let i = 0; dd && i < 180 && G.room?.id === 'desert' && !G.trans; i++) {
        const diff = nrm(Math.atan2(dd.x - h.pos.x, dd.z - h.pos.z) - h.angle);
        K.delete('ArrowLeft'); K.delete('ArrowRight'); if (Math.abs(diff) > 0.12) K.add(diff > 0 ? 'ArrowLeft' : 'ArrowRight');
        if (Math.abs(diff) < 0.8) K.add('ArrowUp'); else K.delete('ArrowUp');
        G.step(1 / 30);
      }
      K.delete('ArrowUp'); K.delete('ArrowLeft'); K.delete('ArrowRight'); for (let i = 0; i < 90 && G.trans; i++) G.step(1 / 30); P.settle(); }
    r.again = G.room?.id === room; if (!r.again) r.back = { st: G.state, room: G.room?.id, at: db.at(), near: G.npcs.filter((n) => n.present !== false && n.pos && Math.hypot(n.pos.x - G.hero.pos.x, n.pos.z - G.hero.pos.z) < 4).map((n) => n.def?.id) };
    if (G.room?.id !== 'desert') P.enter('desert');
    out.push(r);
  }
  return out; }, DOORS);
const dBad = d.filter((q) => !q.in || !q.out || !q.again || q.inFree < 5 || q.outFree < 5 || !q.outFloor);
check(`D every door into a room on the island (${DOORS.length}), from just outside it: in, out on open ground he walks from, straight back in`, dBad.length === 0, dBad.length ? dBad : d.map((q) => q.room));

// ============================================================ E: old saves; Save & quit, Continue
const e1 = await ev(() => { const G = game, O = 3400, R = db.R(), out = [];
  // the solids the polish passes added (each pass's own list) and the new places' bodies: an old save standing where one
  // stands now is answered by the island's saneSpot with open ground
  const pts = [...(R.dp1?.solids || []), ...(R.dp2?.solids || []), ...(R.dp3?.solids || []), ...(R.dp4?.solids || [])].map((s) => [s.x, s.z]);
  for (const [x, z] of pts) {
    const s = R.saneSpot({ x: O + x, z, a: 0 });
    const p = s || { x: O + x, z };
    const clear = !!s && G.onRoomFloor(R, p) && !G.physics.blockedAt(p.x, p.z, G.physics.groundAt(p.x, p.z), 0.3);
    out.push({ at: [+x.toFixed(1), +z.toFixed(1)], answered: !!s, clear });
  }
  return { n: out.length, bad: out.filter((q) => !q.clear) }; });
check('E1 an old save standing where any polish pass\'s new solid stands now is moved to open ground (the island\'s saneSpot)', e1.n > 10 && e1.bad.length === 0, e1);
// E3: the ring round every solid (0.12-0.4 m off its box, 8 ways): where the island now keeps a save where it was
// (the pass's margin used to move it), he stands on the floor there and walks off it at least 5 ways of 8
const e3 = await ev(() => { const G = game, O = 3400, R = db.R(), P_ = G.physics, H = G.hero;
  const sol = [R.dp1, R.dp2, R.dp3, R.dp4].flatMap((L, i) => (L?.solids || []).map((s) => ({ ...s, L: i + 1 })));
  const ways = (x, z) => { const y = P_.groundAt(x, z); let ok = 0; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, act = { pos: new H.pos.constructor(x, y, z), radius: H.radius || 0.35, onGround: true, vy: 0 }; for (let s = 0; s < 4; s++) P_.move(act, Math.sin(a) * 0.1, Math.cos(a) * 0.1); if (Math.hypot(act.pos.x - x, act.pos.z - z) > 0.2) ok++; } return ok; };
  let kept = 0; const bad = [];
  for (const s of sol) for (const m of [0.12, 0.25, 0.4]) for (const [ux, uz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const x = s.x + ux * (s.hw + m), z = s.z + uz * (s.hd + m);
    if (!sol.some((q) => Math.abs(x - q.x) < q.hw + (q.L === 1 ? 0.5 : 0.45) && Math.abs(z - q.z) < q.hd + (q.L === 1 ? 0.5 : 0.45))) continue;   // (outside every margin: as before)
    if (R.saneSpot({ x: O + x, z, a: 0 })) continue;
    kept++; const w = ways(O + x, z), onF = G.onRoomFloor(R, { x: O + x, z });
    if (w < 5 || !onF) bad.push({ L: s.L, at: [+x.toFixed(2), +z.toFixed(2)], w, onF });
  }
  return { solids: sol.length, kept, bad }; });
check('E3 a save beside a new solid that the island now keeps where it was saved: on the floor there, and he walks off it', e3.solids > 10 && e3.bad.length === 0, e3);
const e2 = [];
for (const [x, z, a] of [C19 ? [-1.0, -7.0, Math.PI] : [-4.0, -8.0, Math.PI], [CF.cx, CF.z1 + 1.0, Math.PI]]) {   // (CRATER-1912: no eased bank: the original's lane below the inner gate)
  await ev(([x, z, a]) => db.place(x, z, a), [x, z, a]);
  await quitAndKeep(page, context, path.join(TMP, 'k.json')); await open(page, '?nocine'); await menu(page, 'continue'); await ev(HELP);
  e2.push(await ev(([x, z]) => { const G = game; P.settle(); for (let i = 0; i < 20; i++) G.step(0.1); P.settle(); const at = db.at();
    return { room: G.room?.id, at, off: +Math.hypot(at[0] - x, at[2] - z).toFixed(2), onF: db.onFloor(), free: db.free() }; }, [x, z]));
}
check('E2 Save & quit on the eased bank and under the café\'s awning, then Continue (the real reload): there, on the floor, free to walk', e2.every((q) => q.room === 'desert' && q.off < 1.0 && q.onF && q.free >= 6), e2);

// ============================================================ F: death in the square, Retry
await ev((F) => { db.place(F.x + 0.6, F.z + 3.9, Math.PI); const G = game; G.save(false); const h = G.hero; h.clovers = 0; h.invuln = 0; h.damage(99); for (let i = 0; i < 120 && G.state === 'play'; i++) G.step(1 / 30); }, FOUNTAIN);
const dead = await ev(() => game.state);
{ const reloaded = page.waitForEvent('load', { timeout: 300000 });
  await page.click('#gameover [data-act="retry"]', { timeout: 60000 }); await reloaded;
  await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing && window.game.state === 'play', null, { timeout: 300000 });
  await page.evaluate(() => { game.testFreeze = true; });
  await page.addScriptTag({ path: fileURLToPath(new URL('./lib/player.js', import.meta.url)) }); await ev(HELP); }
const f = await ev((F) => { const G = game; P.settle(); const r = P.go(3400 + F.x + 0.6, F.z + 4.7, { tol: 0.7 }); return { dead: G.hero.dead, room: G.room?.id, onF: db.onFloor(), walk: r.r }; }, FOUNTAIN).catch((err) => ({ err: String(err) }));
check('F death in the square, then Retry: back on the island, alive, walking', dead === 'gameover' && f.room === 'desert' && !f.dead && f.onF && f.walk === 'arrived', { dead, f });
const stuck = await ev(() => window.__db.stuck);
check('no stuck point on any held-key walk', stuck.length === 0, { stuck });

// ============================================================ G: second visits
const g = {};
g.wet = await ev((CF) => { const G = game; Object.assign(G.flags, { c4_pump: true, c4_gear1: true, c4_brosk: true }); G.story.applyFlags?.(); for (let i = 0; i < 20; i++) G.step(0.1); P.settle();
  return { phase: db.R().dp4?.phase, bad: db.feet().filter((q) => Math.abs(q.feet) > 0.08 || q.inside), n: db.feet().length, cam: db.camWalk(CF.x0 + 0.6, CF.z1 + 0.6, Math.PI / 2) }; }, CF);
await browser.close();
({ browser, context, page } = await launch());
for (const fx of ['base-07', 'base-13-desert']) {
  const s = await fixture(fx);
  const r = await ev(() => { const l = db.feet(); return { n: l.length, bad: l.filter((q) => Math.abs(q.feet) > 0.08 || q.inside), sage: l.find((q) => q.id === 'wiseman') ?? null }; });
  g[fx] = { ...s, ...r };
}
{ // the core chapter's Kesh (base-15): Sefna at her washing line steps to the sheet on the slope, seen from close by
  const s = await fixture('base-15');
  const r = await ev(() => { const G = game, O = 3400, n = G.npcs.find((q) => q.def.id === 'pl_wash'); const H = G.hero; H.pos.set(O - 64, G.physics.groundAt(O - 64, -18.7, 40), -18.7); H.angle = Math.PI / 2; H.onGround = true;
    let worst = 0; for (let i = 0; i < 24; i++) { G.step(0.25); if (n?.present) worst = Math.max(worst, Math.abs(n.pos.y - G.physics.groundAt(n.pos.x, n.pos.z, n.pos.y + 1.2))); }
    const l = db.feet(); return { n: l.length, bad: l.filter((q) => Math.abs(q.feet) > 0.08 || q.inside), sefna: n ? { stop: n.stop?.id, at: [+(n.pos.x - O).toFixed(2), +n.pos.z.toFixed(2)], worst: +worst.toFixed(3) } : null }; });
  g['base-15'] = { ...s, ...r };
}
console.log('INFO G', JSON.stringify(g));
check('G second visits (the pump freed; chapter 5, base-07; the late Desert, base-13-desert; the core chapter, base-15, Sefna stepping to her line on the slope): everyone present on the island stands on the ground or floor under them, nobody inside a solid; the café\'s front keeps its camera', g.wet.phase && g.wet.bad.length === 0 && g.wet.cam.min >= 6 && (g['base-15'].sefna?.worst ?? 1) < 0.05 && ['base-07', 'base-13-desert', 'base-15'].every((k) => g[k].room === 'desert' && g[k].n > 0 && badFeet(g[k].bad).length === 0), g);
await browser.close();

// ============================================================ H: ?desertbreak=old
({ browser, context, page } = await launch());
await boot('&desertbreak=old&bazaar2412=old');   // (ACER-2612: row 546's stall replaces the bazaar these checks knew, with or without
// ?desertbreak=old; its own switch brings the two old stalls back, and with them the batch's canvases and the pulled-in camera)
const h = await ev((BZ) => { const G = game, w = G.npcs.find((n) => n.def.id === 'wiseman'), g = G.physics.groundAt(w.pos.x, w.pos.z, w.pos.y + 1.2), R = db.R();
  return { feet: +(w.pos.y - g).toFixed(2), face: db.steep(-5.5, -2.5, -9.5, -7.5), awnings: [0, 1].map((i) => !!R.group.getObjectByName('bazaar awning ' + i)), bazaarSouth: db.camWalk(BZ.cx, BZ.z1 + 0.5, 0) }; }, BZ);
check('H ?desertbreak=old: as before (the sage 0.53 m under the bar\'s box, the valley\'s face over 1.5 a metre, the bazaar\'s canvases in the batch, its camera pulled in)', Math.abs(h.feet + 0.53) < 0.03 && h.face.max > 1.5 && h.awnings.every((v) => !v) && h.bazaarSouth.min < 5, h);
await browser.close();
done();
