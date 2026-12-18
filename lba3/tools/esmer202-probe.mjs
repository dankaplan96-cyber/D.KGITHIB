// ESMERBASE-202: a pre-flight probe (not a suite) for the Esmers' base on Desert Island (the default): up the mesa's climb,
// in by the round door, the hall's guard post, the lobby, the lift both ways (each end's call button), the stair, the
// hangar, the dormitory, out by the round door; in again by the lid, out by the shaft's ladder onto the top; the beacon favour on the top; a death there → Retry; back
// down to the camp. Automated runtime only (SwiftShader, headless Chromium). Nobody played this. Chapter 4 by flags.
//   SERVE=1 node tools/esmer202-probe.mjs
// Walks and uses are by input (A* over the game's collision, the player harness steering, Classic controls, E to use),
// except the one placement at the start: Twinsen is put at the north edge of Ilka's camp, the end of the track from Kesh.
import { launch, open, menu, checker } from '../tests/lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const { browser, page } = await launch();
page.setDefaultTimeout(0);
const errs = []; page.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine');   // (ESMERBASE-202 is the default) await menu(page, 'new');
await ev(() => { const G = game;
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle();
  // helpers kept on the page: where he is, rounded; a use by input of the room's thing of that kind/id
  window.__at = () => { const h = G.hero, R = G.room; const o = R?.outdoor ? R.group.position : R?.center || { x: 0, z: 0 }; return [G.room?.id, +(h.pos.x - o.x).toFixed(1), +h.pos.y.toFixed(2), +(h.pos.z - o.z).toFixed(1)]; };
  window.__use = (kind, id) => { const R = G.room, e = R.e202; const p = kind === 'e202_read' ? (e.reads.find((r) => r.id === id) || e.reads.find((r) => r.id === id.replace('e202_', 'e613_'))) : kind === 'e613_console' ? e.console : kind === 'e202_call' ? e.lift.button : e.lift.car; const r = P.use(p.x, p.z, { kind, near: kind === 'e202_ride' ? 0.4 : 1.0 }); return { r: r.r, tg: r.target?.kind, at: window.__at() }; };
});

// ---------------------------------------------------------------- A: built; the ground; the ways in; the people
const A = await ev(() => { const G = game, D = G.rooms.desert, o = D.group.position, gA = (x, z) => +G.physics.groundAt(o.x + x, o.z + z, 40).toFixed(2);
  const rel = (p) => p && [+(p.x - o.x).toFixed(1), +(p.z - o.z).toFixed(1)];
  const route = [[-10, -50], [-9.5, -55], [-7, -59.5], [-5.5, -63.5], [-6.4, -66.5], [-8.9, -68.0], [-16.6, -69.3], [-21.4, -74.6], [-22.1, -77.7], [-20.7, -83.1], [-18.3, -85.5], [-7.6, -77.9], [-12.6, -79.9], [-12.6, -75.8]];
  const chan = [[-30, -80], [0, -58]];
  return { room: G.room?.id, ch: G.flags.chapterKey, e202: !!D.e202, door: rel(D.e202?.door), hatch: rel(D.e202?.hatch), pad: rel(D.bu70?.pad), reads: D.reads.map((r) => r.id).filter((r) => /^(bu_|e202)/.test(r)),
    doors: G.story.doors().filter((d) => /^esmer/.test(d.room)).map((d) => d.room), route: route.map(([x, z]) => [x, z, gA(x, z)]), chan: chan.map(([x, z]) => [x, z, gA(x, z)]),
    npc: ['bu_dunya', 'bu_tobi'].map((id) => { const n = P.npc(id); return n ? [id, n.present, ...rel(n.pos), +n.pos.y.toFixed(2)] : [id, null]; }) }; });
console.log('A', JSON.stringify(A));
check('chapter 4; the mesa\'s places built; both ways in offered (the round door, the lid)', A.room === 'desert' && A.ch === 'dig' && A.e202 && A.doors.join() === 'esmerbase,esmerhangar', A);
check('the family on the top (Dunya, Tobi), without the stage billboard\'s read; the lid\'s read', A.npc.every((n) => n[1] === true && n[4] > 10) && !A.reads.includes('bu_billboard') && A.reads.includes('e202_lid'), A);
check('the ground: the path dry, the landing 7 m, the top 10.5 m, the lid 9.5 m, the ramp between', A.route.every((r) => r[2] > 0.3) && Math.abs(A.route[8][2] - 7.0) < 0.3 && Math.abs(A.route[11][2] - 10.5) < 0.3 && Math.abs(A.route[12][2] - 9.5) < 0.2 && A.route[13][2] > 9.6 && A.route[13][2] < 10.4, A.route);

// ---------------------------------------------------------------- B: camp → up the climb → in by the round door
const W1 = await ev(() => { const G = game, D = G.rooms.desert, o = D.group.position, h = G.hero;
  h.pos.set(o.x - 10, G.physics.groundAt(o.x - 10, o.z - 51, 40), o.z - 51); h.angle = Math.PI; h.onGround = true; h.vy = 0; G.lastSafe = { x: h.pos.x, z: h.pos.z }; G.step(0.5);
  const t0 = G.time, r = P.enter('esmerbase'); G.step(1); P.settle();
  return { r: r.r, secs: +(G.time - t0).toFixed(0), at: window.__at() }; });
check('walked from the camp up the climb and in by the round door (INPUT, A*)', W1.at[0] === 'esmerbase', W1);

// ---------------------------------------------------------------- C: the rooms: the hall, the lobby, the lift both ways, the stair, the hangar, the dormitory
const C1 = await ev(() => { const out = {};
  out.log = game.room.e202.console ? window.__use('e613_console') : window.__use('e202_read', 'e202_log'); if (game.state === 'shop') { P.tap('Escape', 0.1); P.settle(); }   // (ESMER-613: the console's keys, left)   // (on the guard post: up its rubble ramp)
  out.logY = +game.hero.pos.y.toFixed(2);
  P.enter('esmerlobby'); game.step(0.5); P.settle(); out.lobby = window.__at();
  out.down = window.__use('e202_ride'); game.step(1); P.settle(); out.downAt = window.__at(); out.flag = !!game.flags.e202_liftDown;
  return out; });
check('the hall: up the rubble ramp to the guard post, the console read; into the lobby; the lift down to the hangar (INPUT)', (C1.log.tg === 'e202_read' || C1.log.tg === 'e613_console') && C1.logY > 2.4 && C1.lobby[0] === 'esmerlobby' && C1.downAt[0] === 'esmerhangar' && C1.flag, C1);
const C2 = await ev(() => { const out = {};
  out.shuttle = window.__use('e202_read', 'e202_shuttle'); out.shaft = window.__use('e202_read', 'e202_shaft');
  P.enter('esmerlobby'); game.step(0.5); P.settle(); out.stairUp = window.__at();
  out.call = window.__use('e202_call'); for (let i = 0; i < 24; i++) game.step(0.25); out.ride = window.__use('e202_ride'); game.step(1); P.settle(); out.rideAt = window.__at();
  return out; });
check('the hangar: the shuttle and the shaft read; up the gallery\'s long stair to the lobby; its call button brings the car; down by lift (INPUT)', C2.shuttle.tg === 'e202_read' && C2.shaft.tg === 'e202_read' && C2.stairUp[0] === 'esmerlobby' && C2.call.tg === 'e202_call' && C2.rideAt[0] === 'esmerhangar', C2);
const C3 = await ev(() => { const out = {};
  out.up = window.__use('e202_ride'); game.step(1); P.settle(); out.upAt = window.__at();
  P.enter('esmerhangar'); game.step(0.5); P.settle(); out.stairDn = window.__at();
  out.call = window.__use('e202_call'); for (let i = 0; i < 24; i++) game.step(0.25); out.here = window.__at(); out.flag = !!game.flags.e202_liftDown;
  P.enter('esmerlobby'); game.step(0.5); P.settle(); out.back = window.__at();
  P.enter('esmerbase'); game.step(0.5); P.settle(); P.enter('esmerdorm'); game.step(0.5); P.settle(); out.dorm = window.__at();
  out.drawing = window.__use('e202_read', 'e202_drawing');
  P.enter('esmerbase'); game.step(0.5); P.settle(); out.hall = window.__at();
  return out; });
check('the lift up; down the stair to the gallery; the hangar\'s call button brings the car (saved: downstairs); up the stair; the dormitory, the drawing read; back in the hall (INPUT)', C3.upAt[0] === 'esmerlobby' && C3.stairDn[0] === 'esmerhangar' && C3.stairDn[2] > 5 && C3.call.tg === 'e202_call' && C3.flag && C3.back[0] === 'esmerlobby' && C3.dorm[0] === 'esmerdorm' && C3.drawing.tg === 'e202_read' && C3.hall[0] === 'esmerbase', C3);
const X1 = await ev(() => { const G = game, r = P.exitTo('e202-out'); G.step(0.5); P.settle();
  const D = G.rooms.desert, d = D.e202.door; return { r: r?.r, at: window.__at(), fromDoor: +Math.hypot(G.hero.pos.x - d.x, G.hero.pos.z - d.z).toFixed(2) }; });
check('out by the round door onto the landing, outside its zone (INPUT)', X1.at[0] === 'desert' && X1.fromDoor > 1.0 && X1.fromDoor < 2.6 && Math.abs(X1.at[2] - 7.0) < 0.5, X1);

// ---------------------------------------------------------------- D: up to the top; in by the lid; out by the shaft's ladder
const W2 = await ev(() => { const G = game, t0 = G.time, r = P.enter('esmerhangar'); G.step(1); P.settle(); return { r: r.r, secs: +(G.time - t0).toFixed(0), at: window.__at() }; });
check('up the rest of the climb, down the ramp into the lid, in by its broken quarter: the hangar at the ladder (INPUT, A*)', W2.at[0] === 'esmerhangar' && W2.at[3] < -5, W2);
const X2 = await ev(() => { const G = game, r = P.exitTo('e202-hatch-out'); G.step(0.5); P.settle(); return { r: r?.r, at: window.__at() }; });
check('out by the shaft\'s ladder onto the lid, on the top (INPUT)', X2.at[0] === 'desert' && Math.abs(X2.at[2] - 9.5) < 0.3, X2);

// ---------------------------------------------------------------- E: the family on the top; the beacon; death → Retry
const W3 = await ev(() => { const G = game, D = G.rooms.desert, p = D.bu70.pad, t0 = G.time; const r = P.go(p.x - 0.5, p.z + 1.0, { tol: 0.8, maxT: 200 }); return { r: r?.r ?? r, secs: +(G.time - t0).toFixed(0), at: window.__at() }; });
check('up the ramp out of the lid to the family\'s mats (INPUT, A*)', W3.r === 'arrived' && W3.at[2] > 10.3, W3);
const T2 = await ev(() => { const r = P.talk('bu_tobi'); return { r: r?.r, ask: !!game.flags.bu70_ask }; });
check('Tobi asks for the beacon (INPUT)', T2.r === 'talked' && T2.ask, T2);
const B1 = await ev(() => { const G = game, b = G.rooms.desert.bu70.beacon; const out = [];
  for (let i = 0; i < 4 && !G.flags.bu70_lit; i++) { P.go(b.x - 0.8, b.z + 2.8 + i * 0.3, { tol: 0.4, maxT: 60 }); P.throwAt(b.x, b.z); G.step(1.5); P.settle(); out.push(!!G.flags.bu70_lit); }
  return { tries: out, lit: !!G.flags.bu70_lit, on: G.rooms.desert.bu70.beaconOn }; });
check('the ball at the beacon\'s mast lights it, on the mesa (INPUT)', B1.lit && B1.on, B1);
const T3 = await ev(() => { const c0 = game.hero.coins; const r = P.talk('bu_dunya'); P.settle(); return { r: r?.r, paid: !!game.flags.bu70_paid, coins: game.hero.coins - c0 }; });
check('Dunya thanks him (INPUT)', T3.r === 'talked' && T3.paid && T3.coins === 10, T3);
await ev(() => { game.save(false); });
await ev(() => { const h = game.hero; h.clovers = 0; h.invuln = 0; h.hp = 1; h.damage(5, null); for (let i = 0; i < 200 && game.state !== 'gameover'; i++) game.step(1 / 30); });
const reloaded = page.waitForEvent('load', { timeout: 300000 }).catch(() => null);
await page.click('#gameover [data-act="retry"]', { timeout: 60000 });
await Promise.race([reloaded, page.waitForTimeout(8000)]);
await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing && window.game.state !== 'gameover', null, { timeout: 300000 });
await page.addScriptTag({ path: fileURLToPath(new URL('../tests/lib/player.js', import.meta.url)) }).catch(() => {});
await ev(() => { game.testFreeze = true; game.step(1); P.settle(); });
const D1 = await ev(() => { const G = game, D = G.rooms.desert, o = D.group.position;
  return { state: G.state, room: G.room?.id, liftDown: !!G.flags.e202_liftDown, lit: !!G.flags.bu70_lit, on: D?.bu70?.beaconOn, paid: !!G.flags.bu70_paid, hp: G.hero.hp, at: [+(G.hero.pos.x - o.x).toFixed(1), +G.hero.pos.y.toFixed(2), +(G.hero.pos.z - o.z).toFixed(1)] }; });
check('death on the top → Retry: back from the save on the mesa, the lamp lit, the thanks kept, the lift still downstairs (its save field)', D1.state === 'play' && D1.room === 'desert' && D1.lit && D1.on && D1.paid && D1.hp > 0 && D1.at[1] > 10 && D1.liftDown, D1);
const W4 = await ev(() => { const G = game, D = G.rooms.desert, o = D.group.position, t0 = G.time;
  const r = P.go(o.x - 10, o.z - 51, { tol: 0.8, maxT: 300 });
  return { r: r?.r ?? r, secs: +(G.time - t0).toFixed(0), at: [+(G.hero.pos.x - o.x).toFixed(1), +G.hero.pos.y.toFixed(2), +(G.hero.pos.z - o.z).toFixed(1)] }; });
check('back down to the camp (INPUT, A*)', Math.hypot(W4.at[0] + 10, W4.at[2] + 51) < 1.2, W4);
check('no page error', !errs.length, errs);
await done();
await browser.close();
