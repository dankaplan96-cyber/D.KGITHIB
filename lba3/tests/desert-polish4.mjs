// DESERT-POLISH-4 (docs/world-polish.md "Desert Island"): the town from the quay to Kesh, and the School's valley, read as
// Port Ludo twelve years on. Checks, by the game's own movement where a route is meant (the player harness steers with
// the keys) and by reading the built island where a look is meant:
//   A  chapter 4, the pump seized: the new places stand and read (the kerb under the arch, Baldino's letter box and
//      window, the fitter's hatch, the washing line, the School's own graves); the town's people at work (the café's
//      owner behind her counter, the bazaar's trader behind his trestles, the fitter at his open hatch, the washerwoman by
//      Hanna's lodging), none of them talks, their feet on the ground; Orbo in his own body; the warm paving west of the
//      kerb and Kesh's grey east of it
//   B  the first route, walked: from the quay up the street to the square (café, hatch, fountain), under the arch (the
//      kerb), across Kesh to Baldino's house (letter box, window), the bowls court, the washing line; back to the quay.
//      The perimeter: round the square and along the café's front; behind the counter is not reachable
//   C  the valley: from the School's door east to the second graves (read) and back; along the cemetery's north wall (+z)
//      outside it (the dune eased: no cut); the practice room (its pupil at work, the tallies read)
//   D  every doorway both ways: Brosk's store (S39: the old bar's counter, Dela), Bashir's home (S40: the ticket desk,
//      Leya), the School's door; in and out
//   E  a second visit after the pump is freed: the hatch shut (its solid off), sheets on the line, the bazaar's gears sold,
//      the fitter on the café's terrace and at the fountain, the washerwoman at the line; the hatch reads so
//   F  an old save inside a new solid (the open hatch, a grave, the letter box) loads on open ground, flags kept; Save &
//      quit, Continue: the same; death in the square and Retry: alive on the island, walking
//   G  chapter 5 (the campaign fixture): warm water in the pipe, the hatch open again, the sheets out, the gears back
//   H  ?desertpolish4=old: none of it; Orbo in Hougo's body; the café one solid
// A stuck point is input held with no progress for 0.5 s. Automated runtime only (SwiftShader).
import { launch, open, menu, done, checker, quitAndKeep } from './lib/boot.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GRAVES2 } from '../src/game/desert1812/crater.js';   // (DESERT-1812 D4b: the second graves' spot)
const { check } = checker();
let { browser, context, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dp4-'));
const CAP = fileURLToPath(new URL('../captures/desert-polish4/', import.meta.url));
const CH4 = () => { const G = game; P.settle();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle();
  G.enterRoom('desert', { x: 3400 - 104, z: 4, a: Math.PI / 2 }, true); for (let i = 0; i < 80 && G.trans; i++) G.step(0.05); G.step(1); P.settle(); };
const HELP = () => {
  const G = game, S = (window.__dp4 = window.__dp4 || { stuck: [], win: [], said: [] });
  if (!G.__dp4say) { const say0 = G.say.bind(G); G.__dp4say = true; G.say = (who, lines, ...r) => { window.__dp4.said.push([].concat(lines || []).join(' ')); return say0(who, lines, ...r); }; }
  if (!G.__dp4step) {
    const step0 = G.step.bind(G); G.__dp4step = true;
    G.step = (dt) => { step0(dt);
      const h = G.hero, up = G.input.keys.has('ArrowUp') && G.state === 'play' && !G.trans;
      if (!up) { S.win.length = 0; return; }
      S.win.push({ t: G.time, x: h.pos.x, z: h.pos.z });
      while (S.win.length > 1 && S.win[S.win.length - 1].t - S.win[0].t > 0.5) S.win.shift();
      const a = S.win[0], b = S.win[S.win.length - 1];
      if (b.t - a.t >= 0.48 && Math.hypot(b.x - a.x, b.z - a.z) < 0.05) { S.stuck.push({ room: G.room?.id, x: +(b.x - 3400).toFixed(1), z: +b.z.toFixed(1) }); S.win.length = 0; }
    };
  }
  window.dp = {
    R: () => G.rooms.desert,
    at: () => [+(G.hero.pos.x - 3400).toFixed(2), +G.hero.pos.y.toFixed(2), +G.hero.pos.z.toFixed(2)],
    place: (x, z, a = 0) => { const h = G.hero; h.pos.set(3400 + x, G.physics.groundAt(3400 + x, z, 40), z); h.angle = a; h.vy = 0; h.onGround = true; G.step(0.3); P.settle(); },
    // the play camera on him at a spot (Follow, settled 2 s): its distance to his head, its height over it, and the café
    // awning's opacity (null where the awning is part of the batch: the old build)
    cam: (x, z, a) => { const h = G.hero; dp.place(x, z, a); G.camRig.setMode?.('follow'); if (G.camRig.lba) G.camRig.lba.init = false; if (G.camRig.ch) G.camRig.ch.init = false;
      const aw = G.rooms.desert.group.getObjectByName('café awning'); let minOp = 1;
      for (let i = 0; i < 20; i++) { G.step(0.1); if (aw?.material) minOp = Math.min(minOp, aw.material.opacity ?? 1); }
      const c = G.camera.position, hx = h.pos.x, hy = h.pos.y + 1.5, hz = h.pos.z;
      return { d: +Math.hypot(c.x - hx, c.y - hy, c.z - hz).toFixed(2), up: +(c.y - hy).toFixed(2), op: aw?.material ? +minOp.toFixed(2) : null }; },
    go: (x, z, o = {}) => { const r = P.go(3400 + x, z, { tol: 0.7, ...o }); P.settle(); return { r: r.r, at: dp.at(), room: G.room?.id }; },
    read: (id) => { const q = G.rooms.desert.reads.find((r) => r.id === id); if (!q) return { r: 'none', said: '', id }; const n = S.said.length; const r = P.use(q.x, q.z, { near: 0.8, match: 2.0 }); P.settle(); return { r: r.r, said: S.said.slice(n).join(' | ').slice(0, 220), id }; },
    onFloor: () => { const h = G.hero; return Math.abs(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 1)) < 0.6; },
    // the town's people: present, where, their round, feet against the ground, no talk
    people: () => Object.fromEntries(['pl_cafe', 'pl_trader', 'pl_fitter', 'pl_wash', 'sc_master'].map((id) => { const n = G.npcs.find((q) => q.def.id === id); if (!n) return [id, null];
      const g = G.physics.groundAt(n.pos.x, n.pos.z, n.pos.y + 1.2);
      return [id, { present: !!n.present, at: [+(n.pos.x - 3400).toFixed(1), +n.pos.z.toFixed(1)], feet: +(n.pos.y - g).toFixed(2), round: n.phaseKey ?? null, stop: n.stop?.id ?? null, noTalk: !!n.def.noTalk, char: n.def.char }]; })),
    state: () => { const R = G.rooms.desert, o = (n) => R.group.getObjectByName(n);
      return { phase: R.dp4?.phase, hatchOpen: o('dp4 hatch open')?.visible, hatchShut: o('dp4 hatch shut')?.visible, sheets: o('dp4 sheets')?.visible, gears: R.dp1Gears?.visible,
        hatchSolid: G.physics.colliders.some((c) => c.enabled && c.block && Math.abs(c.x - (3400 - 80.75)) < 0.1 && Math.abs(c.z - 0.1) < 0.1) }; },
    // the ground's colour weight: the warm old paving (desertpolish4.js dp4Warm) west of the kerb, none east of it
    warm: async () => { const m = await import('/src/game/desertpolish4.js'); return { square: m.dp4Warm(-79, -3), quay: m.dp4Warm(-88, 4), west: m.dp4Warm(-75.2, 3.6), east: m.dp4Warm(-73.6, 3.6), plaza: m.dp4Warm(-55, 2) }; },
  };
};
// DESERT-1812 D2 moved Kesh's square, café, fountain, hatch and street onto the original's block; this suite's places
// are the square's before D2, so it runs on that island (?desert1812=old, D1's, the same to 1 mm: desert1812d0.mjs).
// D2's places of these pieces are tests/desert1812d2.mjs's (part 5). KD2=1: run it on D2's island (its numbers fail)
const NC = '?nocine' + (process.env.KD2 === '1' ? '' : '&desert1812=old');
const D4 = process.env.KD2 === '1';   // (DESERT-1812 D4b: on the island as it is (KD2=1) the second graves are not built; here, the old island, they are)
const boot = async (q) => { await open(page, NC + q); await menu(page, 'new'); await ev(CH4); await ev(HELP); };
const shot = async (name) => { fs.mkdirSync(path.join(CAP, 'run'), { recursive: true }); await page.screenshot({ path: path.join(CAP, 'run', name + '.png'), timeout: 240000 }); };

// ============================================================ A: chapter 4, the pump seized
await boot('');
await ev(() => { for (let i = 0; i < 40; i++) game.step(0.1); P.settle(); });
const a = await ev(async () => { const R = dp.R(); return { reads: ['kerb', 'baldnote', 'baldwin', 'hatch', 'line', 'graves2'].filter((id) => R.reads.some((q) => q.id === id)), people: dp.people(), state: dp.state(), warm: await dp.warm() }; });
console.log('INFO A', JSON.stringify(a));
check('A1 the new places stand and are read from the island: the kerb, Baldino\'s letter box and window, the fitter\'s hatch, the washing line, the School\'s own graves', a.reads.length === (D4 ? 5 : 6) && a.reads.includes('graves2') === !D4, a.reads);   // (DESERT-1812 D4b: no second graves; ?desert1812=old: six)
const town = ['pl_cafe', 'pl_trader', 'pl_fitter', 'pl_wash'];
check('A2 the town\'s four at work, present in chapter 4 with the pump seized (the fitter at his hatch, the washerwoman in her dry round); none of them talks; feet on the ground (within 8 cm)', town.every((id) => a.people[id]?.present && a.people[id].noTalk && Math.abs(a.people[id].feet) < 0.08) && a.people.pl_fitter.round === 'hatch' && a.people.pl_wash.round === 'dry', a.people);
check('A3 the café\'s owner is behind her counter and the trader behind his trestles (not in the square)', a.people.pl_cafe.at[1] < -4.2 && a.people.pl_cafe.at[0] > -82.4 && a.people.pl_cafe.at[0] < -79.1 && a.people.pl_trader.at[1] < -5.0, { cafe: a.people.pl_cafe, trader: a.people.pl_trader });
check('A4 Orbo, the dorm master, in an old bunny\'s own body (not Rector Hougo\'s)', a.people.sc_master?.char === 'lharElder', a.people.sc_master);
check('A5 the pump seized: the hatch open (its solid on), no sheets on the line, the pump gears on the bazaar\'s trestle', a.state.phase === 'dry' && a.state.hatchOpen && !a.state.hatchShut && a.state.hatchSolid && !a.state.sheets && a.state.gears, a.state);
check('A6 warm old paving on the square and the quay street west of the arch\'s kerb; Kesh\'s grey east of it', a.warm.square > 0.95 && a.warm.quay > 0.9 && a.warm.west > 0.5 && a.warm.east === 0 && a.warm.plaza === 0, a.warm);

// ============================================================ B: the first route and the perimeter
const b = await ev(() => { const out = {};
  dp.place(-100, 4, Math.PI / 2);
  out.up = dp.go(-86, 3.5, { maxT: 200 });
  out.cafe = dp.read('cafe'); out.hatch = dp.read('hatch'); out.fountain = dp.read('fountain');
  out.kerb = dp.read('kerb');
  out.baldnote = dp.read('baldnote'); out.baldwin = dp.read('baldwin');
  out.court = dp.go(-56.5, -14.6, { maxT: 200 });
  out.line = dp.read('line');
  out.back = dp.go(-90, 4, { maxT: 300 });
  // the perimeter: round the square, along the café's front, toward the counter's back (not reachable)
  out.round = [dp.go(-82.2, -0.6), dp.go(-82.3, -3.0), dp.go(-79.3, -3.1), dp.go(-75.9, -3.4), dp.go(-76.2, 0.6), dp.go(-82.0, 0.6)];
  const pr = P.go(3400 - 80.6, -4.9, { tol: 0.3, maxT: 6 }); P.settle(); out.behind = { r: pr.r, at: dp.at() };
  out.cam = { open: dp.cam(-78.5, 1.2, Math.PI), awning: dp.cam(-80.7, -3.0, Math.PI) };   // (the play camera in the open square and under the café's awning)
  // the trader's stall: from the square toward his place behind the trestles (closed: the gaps hold crates)
  dp.go(-77.0, -3.0, { tol: 0.4 }); const pb = P.go(3400 - 77.0, -5.6, { tol: 0.3, maxT: 6 }); P.settle(); out.stall = { r: pb.r, at: dp.at() };
  return out; });
await ev(() => { window.__dp4.stuck = window.__dp4.stuck.filter((s) => !(s.x < -78.8 && s.x > -82.6 && s.z < -2.8 && s.z > -4.2) && !(s.x < -75.4 && s.x > -79.0 && s.z < -3.0 && s.z > -4.6)); });   // (pushing at the counter and at the trestles is meant to stop him)
console.log('INFO B', JSON.stringify(b));
check('B1 the first route walked: up the quay street to the square, the café, the hatch and the fountain read; under the arch (the kerb read); Baldino\'s letter box and window read; the bowls court; the washing line read; back to the quay', b.up.r === 'arrived' && /café/i.test(b.cafe.said) && /hatch/i.test(b.hatch.said) && b.fountain.said && /kerb/i.test(b.kerb.said) && /ZEELICH/.test(b.baldnote.said) && /shutter/.test(b.baldwin.said) && b.court.r === 'arrived' && /washing line/i.test(b.line.said) && b.back.r === 'arrived', b);
check('B2 the perimeter of the square walked (each corner arrived); the café\'s room behind the counter and the trader\'s behind his trestles not reachable (he stops at the counter\'s front; the stall not entered from any side)', b.round.every((q) => q.r === 'arrived') && b.behind.r !== 'arrived' && b.behind.at[2] > -3.75 && b.stall.r !== 'arrived' && !(b.stall.at[0] > -78.95 && b.stall.at[0] < -75.47 && b.stall.at[2] > -6.4 && b.stall.at[2] < -4.18), { round: b.round, behind: b.behind, stall: b.stall });
await ev(() => { dp.place(-80.4, 1.6, Math.PI); for (let i = 0; i < 20; i++) game.step(0.1); P.settle(); });
await shot('square-dry');

// ============================================================ C: the valley, the graves, the practice room
const c = await ev(() => { const G = game, out = {};
  dp.place(4.1, 1.6, Math.PI);   // (before the School's door)
  out.toGraves = [dp.go(10.5, 2.5), dp.go(16.0, -9.5)];
  out.graves = dp.read('graves2');
  out.graveBack = dp.go(10.5, 2.5);
  // outside the cemetery's north wall (z −12.9; this frame's north is +z), along it from west to east, then north up the
  // eased dune and back down to the wall (the dune stood 3.2 m a metre off the apron: a sand cliff)
  dp.place(-10.4, -11.8, Math.PI / 2);
  out.north = [dp.go(-8.0, -11.7, { tol: 0.4 }), dp.go(-5.0, -11.7, { tol: 0.4 }), dp.go(-3.2, -11.7, { tol: 0.4 }), dp.go(-7.5, -10.0, { tol: 0.5 }), dp.go(-7.0, -11.8, { tol: 0.5 })];
  // the ground (terrain only) off the apron where the bank stood: its rise per metre over the first 3 m out, x −9.8…−5.6
  // (east of it the ground was already low: the flagged path's strip; the dune's own face further north is not this)
  const H = (x, z) => G.rooms.desert.H(3400 + x, z); let worst = 0, where = null;
  for (let x = -9.8; x <= -5.6; x += 0.4) for (let z = -12.3; z < -9.3; z += 0.25) { const g = Math.abs(H(x, z + 0.25) - H(x, z)) / 0.25; if (g > worst) { worst = g; where = [+x.toFixed(1), +z.toFixed(2)]; } }
  out.slope = +worst.toFixed(2); out.slopeAt = where;
  return out; });
console.log('INFO C', JSON.stringify(c));
// (DESERT-1812 D4b: the graves' spot is the kit's red trees': walked to and back, nothing to read there; ?desert1812=old: the graves read)
check(D4 ? 'C1 from the School\'s door east to where the second graves stood (the red trees now: no graves read) and back' : 'C1 from the School\'s door east to the School\'s own graves (read: masters and pupils) and back', c.toGraves.every((q) => q.r === 'arrived') && (D4 ? !/masters and pupils/.test(c.graves?.said || '') : /masters and pupils/.test(c.graves.said)) && c.graveBack.r === 'arrived', c);
check('C2 outside the cemetery\'s north wall: walked along it, up the dune and back (arrived each time); the dune rises no steeper than 0.65 per metre over the first 3 m off the apron (was 2.6: 3.2 m high a metre off it)', c.north.every((q) => q.r === 'arrived') && c.slope <= 0.65, { north: c.north, slope: c.slope, at: c.slopeAt });
const pr = await ev(() => { const G = game, out = {};
  out.enter = P.enter('schoolpractice').r; out.room = G.room?.id; for (let i = 0; i < 30; i++) G.step(0.1); P.settle();
  const n = G.npcs.find((q) => q.def.id === 'pl_pupil'); out.pupil = n ? { present: !!n.present, noTalk: !!n.def.noTalk, at: [+(n.pos.x - G.room.center.x).toFixed(1), +(n.pos.z - G.room.center.z).toFixed(1)], room: n.def.room } : null;
  const c0 = G.room.center, k = window.__dp4.said.length; const T = G.room.practice?.tally || { x: c0.x - 4.3, z: c0.z - 0.6 }; const r = P.use(T.x, T.z, { near: 0.7, match: 1.5 }); P.settle(); out.tally = window.__dp4.said.slice(k).join(' | ');   // (ROOMS-161: the tallies' own spot)
  out.foyer = P.enter('schoolfoyer').r; out.out = P.enter('desert').r; out.back = G.room?.id;   // (the practice room opens on the foyer)
  return out; });
console.log('INFO C3', JSON.stringify(pr));
check('C3 the practice room: Tiko, a pupil, at the line or the rack (no talk); the tallies on the wall read; out by the foyer to the valley', pr.room === 'schoolpractice' && pr.pupil?.present && pr.pupil.noTalk && /tallies/.test(pr.tally) && pr.back === 'desert', pr);

// ============================================================ D: every doorway both ways
const d = await ev(() => { const G = game, out = [];
  for (const [door, room, keeper] of [['kesh-house0', 'ih_kesh_house0', 'ih_dela'], ['house s40', 'ih_house_s40', 'ih_leya']]) {
    const sd = dp.R().shutDoors.find((q) => q.id === door);
    dp.place(sd.x - 3400 + Math.sin(sd.ry) * 2.5, sd.z + Math.cos(sd.ry) * 2.5, sd.ry + Math.PI);
    const e = P.enter(room); const inn = G.room?.id; for (let i = 0; i < 20; i++) G.step(0.1); P.settle();
    const k = G.npcs.find((q) => q.def.id === keeper), I = G.rooms[room];
    const inRoom = k && I && Math.abs(k.pos.x - I.center.x) < 10 && Math.abs(k.pos.z - I.center.z) < 10;   // (ROOMS-161: Brosk's store is 13 x 18 m now, Dela 7.9 m from the old spot)
    const x = P.enter('desert'); out.push({ door, e: e.r, inn, keeper: !!k?.present && inRoom, out: x.r, back: G.room?.id, onF: dp.onFloor() });
  }
  dp.place(4.1, 2.0, Math.PI); const s1 = P.enter('schoolfoyer'); const sIn = G.room?.id; const s2 = P.enter('desert');
  out.push({ door: 'school', e: s1.r, inn: sIn, out: s2.r, back: G.room?.id, onF: dp.onFloor(), keeper: true });
  return out; });
console.log('INFO D', JSON.stringify(d));
check('D1 the doorways both ways: Brosk\'s store (S39, Dela in it), Bashir\'s home (S40, Leya in it) and the School\'s door; in, out, on the ground', d.every((q) => q.inn && q.inn !== 'desert' && q.back === 'desert' && q.onF && q.keeper), d);
const looks = await ev(async () => { const ih = await import('/src/game/ihomes.js'); return ['ih_kesh_house0', 'ih_house_s40'].map((r) => ({ r, looks: (ih.IH[r]?.looks || []).map((l) => l.key) })); });
check('D2 their two looks kept (the rooms\' own lines and their kinds\')', looks.every((q) => q.looks.length >= 2), looks);

// ============================================================ E: a second visit after the pump is freed
const e = await ev(() => { const G = game, out = {};
  Object.assign(G.flags, { c4_pump: true }); G.story.refreshCast(); for (let i = 0; i < 10; i++) G.step(0.1);
  dp.place(-100, 4, Math.PI / 2);   // (in from the quay: the town's people change round while out of sight)
  for (let i = 0; i < 30; i++) G.step(0.1);
  out.go = dp.go(-79.5, 2.6, { maxT: 200 });
  out.state = dp.state(); out.hatch = dp.read('hatch'); out.bazaar = dp.read('bazaar');
  out.overHatch = dp.go(-80.7, 0.1, { tol: 0.4 });
  for (let i = 0; i < 120; i++) G.step(0.1); P.settle();
  out.people = dp.people();
  out.lineGo = dp.go(-58.8, -15.0, { maxT: 200 }); out.line = dp.read('line');
  return out; });
console.log('INFO E', JSON.stringify(e));
check('E1 the pump freed: the hatch shut (its solid off; walked over it), sheets on the line, the bazaar\'s gears sold; the hatch, the bazaar and the line read so', e.state.phase === 'wet' && !e.state.hatchOpen && e.state.hatchShut && !e.state.hatchSolid && e.state.sheets && e.state.gears === false && e.overHatch.r === 'arrived' && /shut again/.test(e.hatch.said) && /sold/.test(e.bazaar.said) && /dripping/.test(e.line.said), e);
check('E2 the fitter\'s work done: on the café\'s terrace or at the running fountain; the washerwoman at her line (rounds changed, out of sight)', e.people.pl_fitter.round === 'water' && e.people.pl_wash.round === 'wash', e.people);
await ev(() => { dp.place(-80.4, 2.2, Math.PI); for (let i = 0; i < 20; i++) game.step(0.1); P.settle(); });
await shot('square-wet');

// the hatch opening under him: on the shut slab when the pump seizes again (the flags put back), he is not shut in its solid
const pin = await ev(() => { const G = game, R = dp.R(), out = {};
  dp.place(-80.7, 0.1, Math.PI); out.before = { phase: R.dp4.phase, solid: R.dp4.hatch.solidOn };
  G.flags.c4_pump = false; for (let i = 0; i < 5; i++) G.step(0.1);
  out.onIt = { phase: R.dp4.phase, solid: R.dp4.hatch.solidOn };
  out.off = dp.go(-78.0, 2.2, { tol: 0.5 }); for (let i = 0; i < 5; i++) G.step(0.1);
  out.after = { solid: R.dp4.hatch.solidOn };
  G.flags.c4_pump = true; for (let i = 0; i < 5; i++) G.step(0.1);
  return out; });
console.log('INFO PIN', JSON.stringify(pin));
check('E3 the hatch opening while he stands on it: its solid waits (off) until he has walked off, then comes on', pin.before.solid === false && pin.onIt.phase === 'dry' && pin.onIt.solid === false && pin.off.r === 'arrived' && pin.after.solid === true, pin);

// ============================================================ F: old saves, Save & quit, death and Retry
const f = await ev(() => { const G = game, R = dp.R(), out = [];
  G.flags.c4_pump = false; G.step(0.3);   // (the hatch open again for its solid)
  const sol = (x, z) => R.dp4.solids.find((q) => Math.hypot(q.x - x, q.z - z) < 0.6);
  for (const [k, s] of [['hatch', sol(-80.75, 0.1)], ['grave', R.dp4.solids.find((q) => q.x > 14)], ['letterbox', R.dp4.solids.find((q) => q.x > -50 && q.x < -48 && q.z > -3)], ['stall', { x: -77.0, z: -5.6 }]]) {
    if (!s) { out.push({ k, missing: true }); continue; }
    const sn = G.snapshot(); sn.room = 'desert'; sn.hero.x = 3400 + s.x; sn.hero.z = s.z; sn.flags.dp4_marker = 7;
    G.applySave(sn); G.step(0.5); P.settle(); const h = G.hero, lx = h.pos.x - 3400, lz = h.pos.z;
    const inside = R.dp4.solids.some((q) => Math.abs(lx - q.x) < q.hw && Math.abs(lz - q.z) < q.hd);
    const inStall = lx > -78.95 && lx < -75.47 && lz > -6.4 && lz < -4.18;   // (the trader's closed stall, desertpolish1.js)
    out.push({ k, at: [+lx.toFixed(1), +lz.toFixed(1)], inside: inside || inStall, flag: G.flags.dp4_marker, onF: dp.onFloor(), room: G.room?.id });
  }
  return out; });
check('F1 an old save inside a new solid (the open hatch, a grave, the letter box, behind the trader\'s trestles) loads on open ground nearby, its flags kept', f.length === 4 && f.every((q) => !q.missing && !q.inside && q.flag === 7 && q.onF && q.room === 'desert'), f);
await ev(() => { dp.place(-78.0, 2.6, Math.PI); });
await quitAndKeep(page, context, path.join(TMP, 'k.json')); await open(page, NC); await menu(page, 'continue');
await ev(HELP);
const f2 = await ev(() => { const G = game; P.settle(); for (let i = 0; i < 30; i++) G.step(0.1); P.settle();
  return { room: G.room?.id, at: dp.at(), onF: dp.onFloor(), people: dp.people(), state: dp.state(), walk: dp.go(-77.0, 3.4).r }; });
check('F2 Save & quit, Continue: back in the square, the town\'s people at work and the hatch as the flags have it', f2.room === 'desert' && f2.onF && f2.walk === 'arrived' && town.every((id) => f2.people[id]?.present) && f2.state.hatchOpen === true, f2);
await ev(() => { const G = game; G.save(false); const h = G.hero; h.clovers = 0; h.invuln = 0; h.damage(99); for (let i = 0; i < 120 && G.state === 'play'; i++) G.step(1 / 30); });
const dead = await ev(() => game.state);
const reloaded = page.waitForEvent('load', { timeout: 300000 });
await page.click('#gameover [data-act="retry"]', { timeout: 60000 }); await reloaded;
await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing && window.game.state === 'play', null, { timeout: 300000 });
await page.evaluate(() => { game.testFreeze = true; });
await page.addScriptTag({ path: fileURLToPath(new URL('./lib/player.js', import.meta.url)) });
await ev(HELP);
const f3 = await ev(() => { const G = game; P.settle(); const h = G.hero; return { dead: h.dead, room: G.room?.id, onF: dp.onFloor(), walk: dp.go(-78.0, 3.0).r }; }).catch((err) => ({ err: String(err) }));
check('F3 death in the square, then Retry: back on the island, alive, walking', dead === 'gameover' && f3.room === 'desert' && !f3.dead && f3.onF && f3.walk === 'arrived', { dead, f3 });
const stuck = await ev(() => window.__dp4.stuck);
check('no stuck point on any walk (Up held, under 5 cm of progress in 0.5 s)', stuck.length === 0, { stuck });
await browser.close();

// ============================================================ G: chapter 5 (the campaign fixture base-07)
({ browser, context, page } = await launch());
{ const v = JSON.parse(fs.readFileSync(fileURLToPath(new URL('./fixtures/campaign/base-07.save.json', import.meta.url)), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
  await open(page, '?nocine'); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, NC); await menu(page, 'continue'); }
await ev(HELP);
const g = await ev(() => { const G = game; P.settle(); if (G.room?.id !== 'desert') { G.enterRoom('desert', { x: 3400 - 100, z: 4, a: Math.PI / 2 }, true); for (let i = 0; i < 80 && G.trans; i++) G.step(0.05); }
  for (let i = 0; i < 30; i++) G.step(0.1); P.settle();
  const out = { chapter: G.story.cur?.key, phase: G.story.kesh.lifePhase(), state: dp.state(), people: dp.people() };
  out.go = dp.go(-79.5, 2.6, { maxT: 300 }); out.hatch = dp.read('hatch');
  return out; });
console.log('INFO G', JSON.stringify(g));
check('G1 chapter 5: the town\'s people at work; the hatch as Kesh\'s phase has it (steam: open again, warm water; after: shut, the pipe cleared); sheets on the line; the gears back on the trestle', town.every((id) => g.people[id]?.present) && g.state.sheets && g.state.gears === true && (g.phase === 'steam' ? g.state.hatchOpen && /WARM WATER/.test(g.hatch.said) : !g.state.hatchOpen && /CLEARED|shut/.test(g.hatch.said)), g);
// the later chapters (Kesh's evac / net / home: chapter 8, 10, the epilogue), Kesh's phase put to each for a moment: the
// hatch shut, the sheets out, the reads on their _after lines (not the drought's), the fitter and the washerwoman in the
// rounds that go with them
const late = await ev(() => { const G = game, R = dp.R(), K = G.story.kesh, lp = K.lifePhase, out = [];
  dp.place(4.1, 1.6, 0);   // (away by the School: the town's rounds change out of sight)
  for (const p of ['evac', 'net', 'home']) {
    K.lifePhase = () => p; G.story.refreshCast(); for (let i = 0; i < 30; i++) G.step(0.1);
    const people = dp.people();
    out.push({ p, phase: R.dp4.phase, solid: R.dp4.hatch.solidOn, sheets: !!R.group.getObjectByName('dp4 sheets')?.visible,
      hatchKey: G.story.dlife.keyFor('dl_hatch', true), lineKey: G.story.dlife.keyFor('dl_line', true), fitter: people.pl_fitter?.round, wash: people.pl_wash?.round });
  }
  K.lifePhase = lp; G.story.refreshCast(); for (let i = 0; i < 10; i++) G.step(0.1);
  return out; });
console.log('INFO LATE', JSON.stringify(late));
check('G2 chapters 8 on (evac, net, home): the hatch shut, the sheets out, the hatch and the line read their _after lines; the fitter at the water, the washerwoman washing', late.length === 3 && late.every((q) => q.phase === q.p && q.solid === false && q.sheets && q.hatchKey === 'dl_hatch_after' && q.lineKey === 'dl_line_after' && q.fitter === 'water' && q.wash === 'wash'), late);
await browser.close();

// ============================================================ H: ?desertpolish4=old
({ browser, context, page } = await launch());
await boot('&desertpolish4=old');
const h = await ev(() => { const G = game, R = dp.R(); for (let i = 0; i < 20; i++) G.step(0.1);
  const cam = { open: dp.cam(-78.5, 1.2, Math.PI), awning: dp.cam(-80.7, -3.0, Math.PI) };
  const near = G.physics.colliders.filter((c) => c.camSkip && Math.abs(c.x - (3400 - 80.75)) < 2.2 && c.z < -3 && c.z > -6.6);
  const cafeCols = { whole: near.filter((c) => c.hw > 1.5 && c.hd > 1).length, counter: near.filter((c) => c.noStand && c.seeThrough && c.hd < 0.4).length };   // (the old café one solid, with DP1-BREAK's counter in front; the new one split into walls and its counter, no whole solid)
  return { dp4: !!R.dp4, reads: R.reads.filter((q) => ['kerb', 'baldnote', 'hatch', 'line', 'graves2'].includes(q.id)).length, people: dp.people(), gears: R.dp1Gears ?? null, awning: !!R.group.getObjectByName('café awning'), cafeCols, cam }; });
check('?desertpolish4=old: none of it (no kerb, letter box, hatch, line or graves, no town people); Orbo in Hougo\'s body; the café one solid and its awning in the batch', !h.dp4 && h.reads === 0 && ['pl_cafe', 'pl_trader', 'pl_fitter', 'pl_wash'].every((id) => !h.people[id]) && h.people.sc_master?.char === 'magus' && h.gears === null && !h.awning && h.cafeCols.whole === 1, h);
// the café camera (DP1-BREAK left: "before the café the camera comes in close under the awning"): the camera's distance
// to his head under the awning against its distance in the open square, new and old; the awning fading while it cuts
const camR = (q) => +(q.awning.d / q.open.d).toFixed(2);
console.log('INFO CAM', JSON.stringify({ new: b.cam, old: h.cam, ratio: { new: camR(b.cam), old: camR(h.cam) } }));
check('I the café camera measured (Follow, facing the café from under its awning): it keeps 80% or more of its open-square distance (DP1-BREAK noted it coming in close here; in this measurement neither build pulls in, and the awning does not cut the line)', camR(b.cam) >= 0.8, { new: b.cam, old: h.cam });
await browser.close();
// ============================================================ D4b: the island as it is, no second graves (DESERT-1812 D4b)
({ browser, context, page } = await launch());
await open(page, '?nocine'); await menu(page, 'new'); await ev(CH4);
const g4 = await ev(([gx, gz]) => { const G = game, R = G.rooms.desert, o = R.group.position;
  return { read: R.reads.some((q) => q.id === 'graves2'), dp4: !!R.dp4, graves: R.dp4?.graves ?? null,
    cols: G.physics.colliders.filter((c) => c.enabled !== false && Math.hypot(c.x - o.x - gx, c.z - o.z - gz) < 3.2 && c.type === 'box' && Math.abs((c.hw || 0) - 0.3) < 0.01 && Math.abs((c.hd || 0) - 0.12) < 0.01).length }; }, [GRAVES2.x, GRAVES2.z]);
check('D4b the island as it is: the second graves (17.2, -13.0) not built: no stones\' colliders, no graves2 read (the original\'s bodies 59/60 are the red trees)', g4.dp4 && !g4.read && g4.graves === null && g4.cols === 0, g4);
await browser.close();

done();
