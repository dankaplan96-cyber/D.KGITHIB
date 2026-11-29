// ESMERBASE-202: a pre-flight probe (not a suite) for ?esmer202=1 on Desert Island: the walk up the mound, into the base,
// round its chambers, back out, up to the pad, the beacon favour there, a death on the pad → Retry, and back down.
// Automated runtime only (SwiftShader, headless Chromium). Nobody played this. Chapter 4 by flags (as bu70-probe.mjs).
//   SERVE=1 node tools/esmer202-probe.mjs
// Walks are by input (A* over the game's collision, the player harness steering, Classic controls), except the one
// placement at the start: Twinsen is put at the north edge of Ilka's camp, the end of the existing track from Kesh.
import { launch, open, menu, checker } from '../tests/lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const { browser, page } = await launch();
page.setDefaultTimeout(0);
const errs = []; page.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine&esmer202=1'); await menu(page, 'new');
await ev(() => { const G = game;
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle(); });

// ---------------------------------------------------------------- A: built; the ground along the way; the people
const A = await ev(() => { const G = game, D = G.rooms.desert, o = D.group.position, gA = (x, z) => +G.physics.groundAt(o.x + x, o.z + z, 40).toFixed(2);
  const rel = (p) => p && [+(p.x - o.x).toFixed(1), +(p.z - o.z).toFixed(1)];
  const route = [[-10, -50], [-9.5, -55], [-7, -59.5], [-5.5, -63.5], [-6.4, -66.5], [-7.8, -68.1], [-15.5, -69.4], [-20.3, -74.7], [-21.0, -77.8], [-20.9, -79.6], [-19.6, -83.2], [-17.2, -85.6], [-11.5, -80]];
  const chan = [[-30, -80], [-26, -66], [0, -58], [2, -85]];   // (the original's level-0 ground round the mound: sea in our island?)
  const blk = G.physics.colliders.filter((c) => c.type === 'cyl' && c.block && Math.hypot(c.x - o.x + 11.5, c.z - o.z + 80) < 20).map((c) => [+(c.x - o.x).toFixed(1), +(c.z - o.z).toFixed(1), +c.r.toFixed(2)]);
  return { room: G.room?.id, ch: G.flags.chapterKey, e202: !!D.e202, door: rel(D.e202?.door), pad: rel(D.bu70?.pad), padY: D.bu70?.padY,
    doors: G.story.doors().filter((d) => d.room === 'esmerbase').length, reads: D.reads.map((r) => r.id).filter((r) => /^bu_/.test(r)),
    route: route.map(([x, z]) => [x, z, gA(x, z)]), chan: chan.map(([x, z]) => [x, z, gA(x, z)]), stonesNear: blk,
    npc: ['bu_dunya', 'bu_tobi'].map((id) => { const n = P.npc(id); return n ? [id, n.present, ...rel(n.pos), +n.pos.y.toFixed(2)] : [id, null]; }) }; });
console.log('A', JSON.stringify(A));
check('chapter 4 on Desert Island; the mound\'s places built; the base\'s door offered', A.room === 'desert' && A.ch === 'dig' && A.e202 && A.doors === 1, A);
check('BU-70\'s pad is on the mound\'s top, without the stage billboard\'s read; Dunya and Tobi on it', A.pad?.[0] === -11.5 && A.pad?.[1] === -80 && !A.reads.includes('bu_billboard') && A.npc.every((n) => n[1] === true && n[4] > 10), A);
check('the path\'s ground: dry all the way, the landing at 7 m, the top at 10.4 m', A.route.every((r) => r[2] > 0.3) && Math.abs(A.route[8][2] - 7.0) < 0.3 && Math.abs(A.route[12][2] - 10.5) < 0.3, A.route);

// ---------------------------------------------------------------- B: camp → up the climb → in by the base's door
const W1 = await ev(() => { const G = game, D = G.rooms.desert, o = D.group.position, h = G.hero;
  h.pos.set(o.x - 10, G.physics.groundAt(o.x - 10, o.z - 51, 40), o.z - 51); h.angle = Math.PI; h.onGround = true; h.vy = 0; G.lastSafe = { x: h.pos.x, z: h.pos.z }; G.step(0.5);
  const t0 = G.time, r = P.enter('esmerbase'); G.step(1); P.settle();
  return { r: r.r, secs: +(G.time - t0).toFixed(0), room: G.room?.id, y: +G.hero.pos.y.toFixed(2), trace: P.trace.slice(-6) }; });
check('walked from the camp up the climb and in by the base\'s door (INPUT, A*)', W1.room === 'esmerbase' && Math.abs(W1.y) < 0.3, W1);

// ---------------------------------------------------------------- C: round the four chambers; out by the same door
const C1 = await ev(() => { const G = game, c = G.room.center, out = {};
  for (const [name, x, z] of [['watch', 3.4, -1.2], ['store', 6.0, 3.6], ['bunks', -5.6, 3.0], ['airlock', -6.4, -3.0]]) {
    const r = P.go(c.x + x, c.z + z, { tol: 0.6, maxT: 90 }); out[name] = [r?.r ?? r, +Math.hypot(G.hero.pos.x - c.x - x, G.hero.pos.z - c.z - z).toFixed(2)];
  }
  out.lights = G.room.lights?.length; return out; });
check('round the four chambers: watch room, store, bunk room, airlock (INPUT, A*)', Object.values(C1).filter(Array.isArray).every((v) => v[1] < 1.0), C1);
const X1 = await ev(() => { const G = game, r = P.exitTo('e202-out'); G.step(0.5); P.settle();
  const D = G.rooms.desert, o = D.group.position, d = D.e202.door; return { r: r?.r, room: G.room?.id, fromDoor: +Math.hypot(G.hero.pos.x - d.x, G.hero.pos.z - d.z).toFixed(2), y: +G.hero.pos.y.toFixed(2), at: [+(G.hero.pos.x - o.x).toFixed(1), +(G.hero.pos.z - o.z).toFixed(1)] }; });
check('out by the same door onto the landing, outside its zone (INPUT)', X1.room === 'desert' && X1.fromDoor > 1.0 && X1.fromDoor < 2.5 && Math.abs(X1.y - 7.0) < 0.4, X1);

// ---------------------------------------------------------------- D: up to the pad; the beacon favour there; death → Retry
const W2 = await ev(() => { const G = game, D = G.rooms.desert, o = D.group.position, p = D.bu70.pad, t0 = G.time;
  const r = P.go(p.x - 1.5, p.z + 1.0, { tol: 0.8, maxT: 300 });
  return { r: r?.r ?? r, secs: +(G.time - t0).toFixed(0), at: [+(G.hero.pos.x - o.x).toFixed(1), +G.hero.pos.y.toFixed(2), +(G.hero.pos.z - o.z).toFixed(1)], d: +Math.hypot(G.hero.pos.x - p.x + 1.5, G.hero.pos.z - p.z - 1.0).toFixed(2) }; });
check('walked from the door up the rest of the climb onto the pad (INPUT, A*)', W2.d < 1.2 && W2.at[1] > 10.3, W2);
const T2 = await ev(() => { const r = P.talk('bu_tobi'); return { r: r?.r, ask: !!game.flags.bu70_ask }; });
check('Tobi asks for the beacon (INPUT)', T2.r === 'talked' && T2.ask, T2);
const B1 = await ev(() => { const G = game, b = G.rooms.desert.bu70.beacon; const out = [];
  for (let i = 0; i < 4 && !G.flags.bu70_lit; i++) { P.go(b.x - 3.0, b.z + 1.5 + i * 0.4, { tol: 0.4, maxT: 60 }); P.throwAt(b.x, b.z); G.step(1.5); P.settle(); out.push(!!G.flags.bu70_lit); }
  return { tries: out, lit: !!G.flags.bu70_lit, on: G.rooms.desert.bu70.beaconOn }; });
check('the ball at the beacon\'s mast lights it, on the mound (INPUT)', B1.lit && B1.on, B1);
const T3 = await ev(() => { const c0 = game.hero.coins; const r = P.talk('bu_dunya'); P.settle(); return { r: r?.r, paid: !!game.flags.bu70_paid, coins: game.hero.coins - c0 }; });
check('Dunya thanks him (INPUT)', T3.r === 'talked' && T3.paid && T3.coins === 10, T3);
await ev(() => { game.save(false); });
await ev(() => { const h = game.hero; h.clovers = 0; h.invuln = 0; h.hp = 1; h.damage(5, null); for (let i = 0; i < 200 && game.state !== 'gameover'; i++) game.step(1 / 30); });
const reloaded = page.waitForEvent('load', { timeout: 300000 }).catch(() => null);
await page.click('#gameover [data-act="retry"]', { timeout: 60000 });
await Promise.race([reloaded, page.waitForTimeout(8000)]);
await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing && window.game.state !== 'gameover', null, { timeout: 300000 });
await page.addScriptTag({ path: new URL('../tests/lib/player.js', import.meta.url).pathname }).catch(() => {});
await ev(() => { game.testFreeze = true; game.step(1); P.settle(); });
const D1 = await ev(() => { const G = game, D = G.rooms.desert, o = D.group.position;
  return { state: G.state, room: G.room?.id, lit: !!G.flags.bu70_lit, on: D?.bu70?.beaconOn, paid: !!G.flags.bu70_paid, hp: G.hero.hp, at: [+(G.hero.pos.x - o.x).toFixed(1), +G.hero.pos.y.toFixed(2), +(G.hero.pos.z - o.z).toFixed(1)] }; });
check('death on the pad → Retry: back from the save on the mound\'s top, the lamp lit, the thanks kept', D1.state === 'play' && D1.room === 'desert' && D1.lit && D1.on && D1.paid && D1.hp > 0 && D1.at[1] > 10, D1);

// ---------------------------------------------------------------- E: back down the climb to the camp
const W3 = await ev(() => { const G = game, D = G.rooms.desert, o = D.group.position, t0 = G.time;
  const r = P.go(o.x - 10, o.z - 51, { tol: 0.8, maxT: 300 });
  return { r: r?.r ?? r, secs: +(G.time - t0).toFixed(0), at: [+(G.hero.pos.x - o.x).toFixed(1), +G.hero.pos.y.toFixed(2), +(G.hero.pos.z - o.z).toFixed(1)] }; });
check('back down to the camp (INPUT, A*)', Math.hypot(W3.at[0] + 10, W3.at[2] + 51) < 1.2, W3);
check('no page error', !errs.length, errs);
await done();
await browser.close();
