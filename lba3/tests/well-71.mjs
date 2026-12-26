// WELL-71 (#71 / P159, the user's spec: docs/lba-maturity/WELL-71-SPEC.md, report: docs/lba-maturity/WELL-71.md):
// the well's bottom played by the game's own flow, from the well's prompt on the square down the rope, to chapter 2's
// first playable moment — keys through the player harness (tests/lib/player.js: P.go, P.use, P.tap), the game's own
// clock. What is set by hand, not played, is named "(set)" in its check: the town part of chapter 1 (its flags), the
// throw's facing (P.face), and the one low-health poke that makes the death check possible in a short run.
// Checks: the bucket's ride and the cycle seen in the water (no sound: the game muted); a missed crossing (lifted to the
// ledge, no damage); the wash room's puzzle in both orders (gate first, bucket first), from a save before it; save and
// reload after the bridge is down; up the rope and back down (return); a death in the encounter and its retry (full
// health, before the tick, the bridge still down); a missed clasp (the tick frees itself, the opening comes back); the
// clasp opened; the recess: the lean, the ball drawn to the wall and back, the three crystals, Sendell exactly once;
// the chapter's end, the surface well dry, chapter 2's first objective the same as an old save past the well gives; an
// old save inside the old well (from the ladder, the new way round); renderer.info in the well. Captures for the
// picture sheet: captures/well-71/*.png and shots.json (the sheet from them: python3 tools/well71-sheet.py).
// SERVE=1 node tests/well-71.mjs
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
const OUT = 'captures/well-71/';
fs.mkdirSync(OUT, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720, locale: 'en-US' });
const { check, done } = checker({ info: 'always' });
const ev = (f, a) => page.evaluate(f, a);
const is = (label, v, ok) => { check(label, !!ok(v), v); return v; };
const shots = [];
const shot = async (name, caption) => { await ev(() => { game.renderer.render(); }); const p = OUT + name + '.png'; await page.screenshot({ path: p, timeout: 180000 }); shots.push({ p, caption }); };
await open(page, '?nocine');
await menu(page, 'new');
// ---------------------------------------------------------------- muted, the record of lines, helpers
await ev(() => {
  const G = game;
  Object.assign(G.settings, { music: 0, sfx: 0, voice: 0 }); if (G.audio.vol) Object.assign(G.audio.vol, { music: 0, sfx: 0, voice: 0 });
  window.__lines = [];
  const say0 = G.say.bind(G);
  G.say = (name, lines, d, sp, color) => { window.__lines.push({ name, text: String([].concat(lines)[0]), t: +G.time.toFixed(2), room: G.room?.id ?? 'out' }); return say0(name, lines, d, sp, color); };
  window.W71 = {
    W: () => G.story.chapters[0].well,
    L: () => { const R = G.rooms.well, h = G.hero; return { x: +(h.pos.x - R.center.x).toFixed(2), z: +(h.pos.z - R.center.z).toFixed(2), y: +h.pos.y.toFixed(2) }; },
    at: (x, z) => { const R = G.rooms.well; return { x: R.center.x + x, z: R.center.z + z }; },
    ph: () => W71.W().pump().ph,
    // let the game run (in play) until cond() or maxT s; dialog lines read with E (as P.settle)
    until(cond, maxT = 30, read = true) { let t = 0; while (t < maxT && !cond()) { if (read && G.state === 'dialog') { P.tap('KeyE', 0.1); t += 0.12; continue; } G.step(0.1); t += 0.1; } return +t.toFixed(1); },
    // the lure: he goes to the far bank's patch of stone and waits there (re-reading lines; kept on his feet: set)
    lure(stop, maxN = 900) {
      const W = W71.W(), B = W.boss, h = G.hero, out = W71._lure ??= { charges: 0, states: [], last: '' };
      const patch = W71.at(6.6, 3.4);
      for (let i = 0; i < maxN && !stop.includes(B.state); i++) {
        if (G.state === 'dialog') { P.tap('KeyE', 0.1); continue; }
        const L = W71.L();
        // (as a player who has seen the knocks start the pump: off the landing to the stone when it knocks or pulls)
        const pm = W.pump(), go = pm.ph === 'knock' || pm.ph === 'pull' || (pm.ph === 'low' && pm.u < 5);
        if (Math.hypot(L.x - 6.6, L.z - 3.4) > 0.8 && go && G.state === 'play' && !(h.actT > 0)) P.go(patch.x, patch.z, { tol: 0.6, maxT: 3, run: true, stopWhen: () => stop.includes(B.state) });
        else if (P.threats(6).length && B.state !== 'pinned' && G.state === 'play') P.fight({ maxT: 6, threatsOnly: true });   // (the mites: beaten as they come)
        else G.step(0.1);
        if (B.state !== out.last) { out.states.push(B.state); if (B.state === 'charge') out.charges++; out.last = B.state; }
        if (h.hp <= 3) h.hp = 6;
      }
      return { ...out, state: B.state, ph: W71.ph(), at: W71.L(), boss: [+B.x.toFixed(2), +B.z.toFixed(2)], clasp: !W.tClasp.done, glint: B.st.userData.glint.visible };
    },
    // to the arch's east side (any time), then wait for low water and walk on through it
    viaArch(x, z, wayBack) {
      const W = W71.W(), side = wayBack ? W71.at(-13.2, -4.0) : null;
      if (side) P.go(side.x, side.z, { tol: 0.6, maxT: 30 }), P.settle();
      W71.until(() => !W.parts.archCol.enabled && W71.ph() === 'pull', 25, true);
      const a = W71.at(x, z); const r = P.go(a.x, a.z, { tol: 0.6, maxT: 20 }); P.settle(); return r.r;
    },
  };
});
await ev(async () => { const { t } = await import('./src/game/i18n.js'); window.__T = t; });
await ev(() => P.settle(60));   // (the intro)
// ---------------------------------------------------------------- chapter 1's town part (set: not under test), then down the well by its prompt
await ev(() => {
  const G = game;
  Object.assign(G.flags, { intro: true, opening: true, pr_v2: 1, pr_tap: true, pr_yard: true, pr_lane: true, pr_tut2: true, pr_pipe: true, pr_yardOk: true, pr_barrel: true, pr_kettle: true, pr_row: true, pr_miraNo: true, wellSeen: true, key: true, pr_lidStuck: true, pr_lidOpen: true, pr_bell: true, stamp: true, rope: true, metXil: true });
  G.hero.hasBall = true; G.hero.mp = Math.max(G.hero.mp, 4);
  G.story.chapters[0].steps?.applyFlags?.(); G.story.chapters[0].setLid?.('open'); G.story.refreshCast?.(); G.step(0.5);
});
const down = await ev(() => { const W = game.world.well; const u = P.use(W.x, W.z, { near: 1.8, kind: 'well' }); P.settle(); W71.until(() => game.room?.id === 'well' && game.state === 'play' && !game.trans, 20); return { u: u.r, room: game.room?.id, state: game.state, at: W71.L(), lines: window.__lines.map((l) => l.text.slice(0, 40)) }; });
is('down the well by its prompt (played): at the ladder\'s foot, on the dry ledge beside the warm water', down, (v) => v.room === 'well' && v.state === 'play' && v.at.x < -20.7 && Math.abs(v.at.y - 0.45) < 0.05);
// renderer.info in the well, High quality, the same spots as the old well's baseline (spawn, middle, east)
const info = await ev(() => { const G = game, rr = G.renderer.renderer; G.renderer.setQuality?.('high'); const out = {};
  const h = G.hero, p0 = h.pos.clone();
  for (const [n, x, z] of [['spawn', null, null], ['mid', 0, 0], ['east', 7.5, 2]]) { if (x != null) { const a = W71.at(x, z); h.pos.set(a.x, 0, a.z); } G.camRig.snap?.(); G.step(0.3); rr.info.autoReset = false; rr.info.reset(); G.renderer.render(); out[n] = { calls: rr.info.render.calls, tris: rr.info.render.triangles }; rr.info.autoReset = true; h.pos.copy(p0); }
  G.camRig.snap?.(); G.step(0.2); return out; });
console.log('RENDERER.INFO new well', JSON.stringify(info));
// ---------------------------------------------------------------- 1. the ladder's foot: the cycle, the bucket's ride, a missed crossing
const W0 = await ev(() => ({ ph: W71.ph(), level: +W71.W().parts.water.A.mesh.position.y.toFixed(2), bucket: W71.W().bucketAt, f: { seen: !!game.flags.w71_seen } }));
is('before the bridge: the tick is a lump crouched at its feeding place (its body posed there, not at the room\'s origin)', await ev(() => { const B = W71.W().boss, p = B.rig.root.position; return { at: [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)], state: B.state, shown: B.rig.root.visible }; }), (v) => v.state === 'lump' && v.shown && Math.abs(v.at[0] - 7.2) < 0.1 && Math.abs(v.at[2] + 1.75) < 0.1 && v.at[1] < -0.4);
await shot('01-ladder', 'The ladder\'s foot: he lands on the dry ledge; warm water, the tin bucket, the arch beyond');
// wait, without moving, through the knocks and the pull: the bucket goes, the water recedes; stay: the return lifts him
const cyc = await ev(() => {
  const G = game, W = W71.W(), A = W.parts.water.A.mesh, b = W.parts.bucket, out = { knocks: 0, levels: [], bucket: [] };
  const knock0 = W.knock.bind(W); W.knock = (i) => { out.knocks++; knock0(i); };
  W71.until(() => W71.ph() === 'pull', 20, false);
  const b0 = b.position.clone();
  W71.until(() => W71.ph() === 'low', 5, false); out.levels.push(+A.position.y.toFixed(2)); out.archShut = W.parts.archCol.enabled;
  G.step(0.3);
  out.bucketMoved = +b.position.distanceTo(b0).toFixed(2);
  W.knock = knock0;
  return out; });
await shot('02-receding', 'The pump pulls: the water drains toward the arch and drags the bucket (wet line, exposed floor)');
const lift = await ev(() => {
  const G = game, W = W71.W(), h = G.hero, hp0 = h.hp;
  // (he steps down into the water late, in the middle of the low water, and stops there: too late for the arch)
  const a = W71.at(-18.4, 0.6); const went = P.go(a.x, a.z, { tol: 0.5, maxT: 6 }).r; const inWater = W71.L();
  W71.until(() => W71.ph() === 'ret', 15, false);
  W71.until(() => !W.lift && W71.ph() !== 'ret' || G.state === 'dialog', 6, false);
  const at = W71.L(), hp1 = h.hp; P.settle();
  return { went, inWater, lifts: W.lifts || 0, at, onLedge: at.x < -20.7 && Math.abs(at.y - 0.45) < 0.1, hp: [hp0, hp1], bucket: W.bucketAt, seen: !!G.flags.w71_seen, lines: window.__lines.slice(-3).map((l) => l.text.slice(0, 50)) }; });
is('the first pull: three knocks (counted, sound muted), the water level drops, the arch opens; the bucket is already jammed in the wheel (BUCKET-1612; old: it rides off under it)', cyc, (v) => v.knocks === 3 && v.levels[0] < 0.1 && v.archShut === false && (/bucket1612=old/.test(process.env.QUERY || '') ? v.bucketMoved > 1 : v.bucketMoved === 0 && W0.bucket === 'jam' && W0.f.seen));   // (BUCKET-1612: jammed from the start)
is('a missed crossing: he stepped into the water too late and stopped there; the return lifted him onto the ledge, no damage; the bucket stayed beyond the arch (jammed)', lift, (v) => v.inWater.x > -20.6 && v.lifts === 1 && v.onLedge && v.hp[0] === v.hp[1] && v.bucket === 'jam' && v.seen);
// ---------------------------------------------------------------- the crossing: at the next pull, through the arch (he can go again at once)
const cross = await ev(() => {
  const G = game, W = W71.W();
  const wait = W71.until(() => !W.parts.archCol.enabled && W71.ph() !== 'ret', 12, true);
  const a = W71.at(-13.2, -4.0), r = P.go(a.x, a.z, { tol: 0.6, run: false, maxT: 20 });
  P.settle();
  return { wait, r: r.r, t: r.t, at: W71.L(), lifts: W.lifts || 0, ph: W71.ph(), wash: !!G.flags.w71_wash }; });
is('through the arch on the next low water by walking (Normal): in the wash room (his line there stops the walk), not lifted again', cross, (v) => v.wait < 6 && (v.r === 'arrived' || v.r === 'state:dialog') && v.at.x > -14.5 && v.lifts === 1 && v.wash);
// the wash room's save (before the puzzle), for the second order
await ev(() => { game.save(false); window.__washSave = localStorage.getItem('lba3_save_v1'); });
await shot('03-washroom', 'The wash room: the bucket jammed in the wheel, the wooden gate (red lever), the shaft to the raised bridge, the far ledge');
// ---------------------------------------------------------------- 2a. the puzzle, gate first
const gate = await ev(() => {
  const G = game, W = W71.W(), s = W71.at(-6.6, -3.55);
  const u = P.use(s.x, s.z, { near: 0.9, kind: 'w71_gate' });
  W71.until(() => !W.gateT && W.gateLevel > 0.9, 6);
  const a0 = W.parts.wheel.rotation.z; G.step(1.5);
  return { u: u.r, gate: !!G.flags.w71_gate, strain: +(W.strain || 0).toFixed(2), wheelMoved: +Math.abs(W.parts.wheel.rotation.z - a0).toFixed(3), lowering: W.lowerT != null, bridge: !!G.flags.w71_bridge }; });
is('gate first (played: E at its lever): the water rises onto the blades, the wheel strains against the bucket and the bucket rattles; the bridge stays up', gate, (v) => v.gate && v.strain > 0.5 && !v.lowering && !v.bridge);
const bucketShot = async () => ev(() => {
  const G = game, W = W71.W(), tg = W.tBucket, h = G.hero, s = W71.at(-9.0, -2.4);
  P.go(s.x, s.z, { tol: 0.4, maxT: 15 }); P.face(tg.x, tg.z);
  let tries = 0;
  for (; tries < 4 && !G.flags.w71_bucket; tries++) { G.ball.state === 'idle' || G.step(1); P.tap('KeyF', 0.05); W71.until(() => G.flags.w71_bucket || G.ball.state === 'idle', 4, false); }
  return { tries, bucket: !!G.flags.w71_bucket, mp: h.mp }; });
const b1 = await bucketShot();
const lower1 = await ev(() => { const G = game, W = W71.W(); const t = W71.until(() => G.flags.w71_bridge, 10); return { t, bridge: !!G.flags.w71_bridge, deck: W.parts.deck.enabled, mid: W.parts.cleftMid.enabled, latch: +W.parts.latch.rotation.x.toFixed(2), bucket: W.bucketAt }; });
is('…then the ball knocks the bucket free (played: a throw, its facing set): the wheel turns and lowers the bridge; the catch holds it', { b1, lower1 }, (v) => v.b1.bucket && v.lower1.bridge && v.lower1.deck && !v.lower1.mid && v.lower1.latch === 0);
await shot('04-bridge', 'Both done: the wheel turns, the bridge is down, the catch holds it');
// ---------------------------------------------------------------- save / reload after the bridge
const reload = await ev(() => { const G = game; G.save(false); const raw = localStorage.getItem('lba3_save_v1'); localStorage.setItem('lba3_save_v1', raw); G.startContinue('lba3_save_v1'); G.step(1); W71.until(() => G.state === 'play' && !G.trans, 20);
  const W = W71.W(); return { room: G.room?.id, bridge: !!G.flags.w71_bridge, deck: W.parts.deck.enabled, rot: +W.parts.bridge.rotation.z.toFixed(2), gate: +W.parts.gate.rotation.y.toFixed(2), bucket: W.bucketAt, at: W71.L() }; });
is('save and reload after the bridge is lowered: in the well, the bridge down and walkable, the gate turned, the bucket on the floor', reload, (v) => v.room === 'well' && v.bridge && v.deck && v.rot === 0 && v.gate === 0 && v.bucket === 'floor');
// ---------------------------------------------------------------- 2b. the other order, from the save before the puzzle: the bucket first
const order2 = await ev(() => { const G = game; localStorage.setItem('lba3_save_v1', window.__washSave); G.startContinue('lba3_save_v1'); G.step(1); W71.until(() => G.state === 'play' && !G.trans, 20);
  return { room: G.room?.id, gate: !!G.flags.w71_gate, bucket: !!G.flags.w71_bucket, bridge: !!G.flags.w71_bridge, at: W71.L() }; });
is('the save from before the puzzle loads: in the wash room, nothing done yet', order2, (v) => v.room === 'well' && !v.gate && !v.bucket && !v.bridge && v.at.x > -14.5);
const b2 = await bucketShot();
const still = await ev(() => { const G = game, W = W71.W(); W71.until(() => !W.bucketFall, 2, false); const a0 = W.parts.wheel.rotation.z; G.step(2.5); return { bucket: W.bucketAt, wheelMoved: +Math.abs(W.parts.wheel.rotation.z - a0).toFixed(3), lowering: W.lowerT != null, bridge: !!G.flags.w71_bridge }; });
is('bucket first (played): it lands on the floor with its clang; the free wheel stays still (the stream passes under it); no bridge', { b2, still }, (v) => v.b2.bucket && v.still.bucket === 'floor' && v.still.wheelMoved < 0.01 && !v.still.lowering && !v.still.bridge);
const gate2 = await ev(() => { const G = game, W = W71.W(), s = W71.at(-6.6, -3.55); const u = P.use(s.x, s.z, { near: 0.9, kind: 'w71_gate' }); const t = W71.until(() => G.flags.w71_bridge, 14); return { u: u.r, t, bridge: !!G.flags.w71_bridge, turning: +(W.wheelA || 0).toFixed(2) }; });
is('…then the gate: the wheel turns and lowers the bridge (both orders work)', gate2, (v) => v.bridge && v.turning > 1);
// ---------------------------------------------------------------- return: up the rope and back down, the bridge still down
const ret = await ev(() => {
  const G = game, W = W71.W(), out = {};
  const e = G.room.exits[0], R0 = G.rooms.well.center;
  out.back = W71.viaArch(e.x - R0.x + 0.9, e.z - R0.z - 0.6, true); out.lifts = W.lifts;
  const t = P.through ? P.through(e.x, e.z) : null; P.settle(); W71.until(() => !G.trans, 10);
  out.up = G.room?.id ?? 'outdoor';
  const w = G.world.well; P.use(w.x, w.z, { near: 1.8, kind: 'well' }); P.settle(); W71.until(() => G.room?.id === 'well' && !G.trans && G.state === 'play', 20);
  out.downAgain = G.room?.id; out.bridge = !!G.flags.w71_bridge; out.deck = W.parts.deck.enabled; out.t = t?.r;
  return out; });
is('return: back through the arch at low water, up the rope to the square, down again: the bridge still down', ret, (v) => v.up === 'outdoor' && v.downAgain === 'well' && v.bridge && v.deck);
// to the wash room again (a low water) and over the bridge onto the far ledge: the encounter's checkpoint
const far = await ev(() => {
  const G = game, W = W71.W();
  const r1 = { r: W71.viaArch(-13.2, -4.0, false) };
  const b = W71.at(-0.6, -3.85); const r2 = P.go(b.x, b.z, { tol: 0.5, maxT: 30 }); P.settle();
  W71.until(() => W.boss.state === 'guard', 8);
  return { r1: r1.r, r2: r2.r, at: W71.L(), far: !!G.flags.w71_far, boss: W.boss.state, little: W.little.state, met: !!G.flags.w71_met, lifts: W.lifts }; });
is('over the bridge to the far ledge (played): the checkpoint saved there; the little tick scurried past and the lump stood up', far, (v) => v.r2 === 'arrived' && v.far && v.at.x > -1.6 && v.boss === 'guard' && (v.little === 'wait' || v.little === 'scurry') && v.met);
// TICK-290: as it first stands guard, Twinsen says why he must get by and how (once; its own flag), before any charge
const tickLine = await ev(() => { const G = game, W = W71.W(), want = window.__T('w71_tick'); W71.until(() => !!G.flags.w71_tick && G.state === 'play', 4);
  const said = window.__lines.filter((l) => l.text === want);
  return { said: said.length, room: said[0]?.room, flag: !!G.flags.w71_tick, state: W.boss.state, len: want.length, seq: (window.__bs || []).slice() }; });
is('TICK-290: as the tick first stands guard, Twinsen\'s line (why he must get by, and how) is said once, in the well, before it charges', tickLine, (v) => v.said === 1 && v.room === 'well' && v.flag && v.len <= 90 && ['guard', 'plant'].includes(v.state));
// ---------------------------------------------------------------- 3. the encounter: three phases, the boss bar, a death and its retry
// (every state the tick goes through, as it happens: its own update wrapped; and the boss bar as the HUD shows it)
await ev(() => {
  const W = W71.W(), f0 = W.bossStep.bind(W); window.__bs = []; W.bossStep = (dt) => { f0(dt); const s = W.boss.state + (W.boss.phase || 1); if (window.__bs[window.__bs.length - 1] !== s) window.__bs.push(s); };
  W71.bar = () => { const b = document.querySelector('#bossbar'); return { shown: !b.classList.contains('hidden'), name: b.querySelector('span').textContent, w: parseFloat(b.querySelector('i').style.width) }; };
  // when pinned: face the clasp and throw (a player aiming at the glint), until it is struck or the opening passes
  W71.hitClasp = () => { const G = game, W = W71.W(), B = W.boss, tg = W.tClasp; let tries = 0, h0 = B.hp;
    for (; tries < 5 && B.state === 'pinned'; tries++) { W71.until(() => G.ball.state === 'idle', 4, false); P.face(tg.x, tg.z); P.tap('KeyF', 0.05); W71.until(() => B.state !== 'pinned' || G.ball.state === 'idle', 4, false); }
    return { tries, hit: B.hp < h0 || B.state === 'freed', hp: B.hp, phase: B.phase, state: B.state }; };
});
const charge = await ev(() => W71.lure(['charge', 'pinned']));
if (charge.state === 'charge') { await ev(() => game.step(0.3)); await shot('05-charging', 'The tick charges (after its tell: front legs planted, the rim dragged back over the stone)'); }
const pin1 = await ev(() => W71.lure(['pinned']));
pin1.seq = await ev(() => window.__bs.slice()); pin1.bar = await ev(() => W71.bar());
is('the lure (played: he waits on the far bank\'s stone): its tell, its charge across the channel during a pull — the current takes the rim to the grate and pins it; the clasp opens to the ball', pin1, (v) => v.state === 'pinned' && v.clasp && v.glint && v.seq.includes('plant1') && v.seq.includes('charge1') && v.seq.includes('swept1'));
is('the boss bar, the game\'s own, shows during the fight: "Strainer Tick", full', pin1.bar, (v) => v.shown && v.name === 'Strainer Tick' && v.w === 100);
await shot('06-pinned', 'Pinned: the current holds the strainer\'s rim to the grate; the bent clasp glints (a generous target)');
// a missed clasp shot: he throws away from it; the tick frees itself when the current fades, the opening comes back
const miss = await ev(() => {
  const G = game, W = W71.W(), B = W.boss, h = G.hero;
  // (set: no magic left, so the ball comes home at its first contact instead of bouncing round the pool: a clean miss;
  //  the clasp shots after it are thrown with no magic too — the clasp needs none)
  h.mp = 0;
  const away = W71.at(2, 6.5); P.face(away.x, away.z); P.tap('KeyF', 0.05); W71.until(() => G.ball.state === 'idle', 6, false);
  const missed = B.state === 'pinned' && B.hp === 3;
  const t1 = W71.until(() => B.state === 'climb' || B.state === 'recover', 25, true);
  return { missed, t1, state: B.state, hp: B.hp };
});
const pin2 = await ev(() => W71.lure(['pinned']));
is('a missed clasp shot: the tick frees itself as the current fades (no harm to it), and the opening comes back (pinned again)', { miss, pin2 }, (v) => v.miss.missed && v.miss.t1 < 25 && v.miss.hp === 3 && v.pin2.state === 'pinned');
const hit1 = await ev(() => { const r = W71.hitClasp(); game.step(0.2); return { ...r, bar: W71.bar() }; });
is('phase 1 → 2: the clasp struck while pinned costs it a third — the bar drops to two thirds; it wrenches free, angrier', hit1, (v) => v.hit && v.hp === 2 && v.phase === 2 && v.bar.shown && Math.abs(v.bar.w - 66.7) < 1);
// the bar hides in a talk and in the pause menu, and comes back after
const hide = await ev(() => { const G = game, out = {};
  G.say('n_hero', ['(test line)'], null, G.hero); G.step(0.1); out.dialog = [G.state, W71.bar().shown]; P.settle(); G.step(0.1); out.after = W71.bar().shown;
  G.pause(); G.step(0.1); out.pause = [G.state, W71.bar().shown]; G.act?.('resume'); G.step(0.2); out.resumed = [G.state, W71.bar().shown]; return out; });
is('the boss bar hides in a talk and in the pause menu, and shows again in play', hide, (v) => v.dialog[0] === 'dialog' && !v.dialog[1] && v.after && v.pause[0] === 'pause' && !v.pause[1] && v.resumed[0] === 'play' && v.resumed[1]);
// phase 2: mites out of the crack; its charge doubled
const ph2 = await ev(() => { const G = game, W = W71.W(); W71.until(() => (W.mites || []).filter((m) => m.e).length >= 2, 6, true); return { mites: (W.mites || []).filter((m) => m.e?.alive).length, inEnemies: (W.mites || []).every((m) => G.enemies.includes(m.e)) }; });
is('phase 2: two small crystal mites come out of the crack to join it (the game\'s own mites)', ph2, (v) => v.mites === 2 && v.inEnemies);
// a death in the middle of the fight: back on the far ledge, full health, the tick at full strength in phase 1, no mites
const death = await ev(() => {
  const G = game, W = W71.W(), h = G.hero, B = W.boss;
  h.hp = 1; h.clovers = 0;   // (set: one blow from death, no clover)
  const p = W71.at(4.6, -1.0); P.go(p.x, p.z, { tol: 0.6, maxT: 10, fight: false });
  const t = W71.until(() => W.retrying || h.dead || G.trans, 30, false);
  W71.until(() => !G.trans && !W.retrying && G.state === 'play', 10, false); G.step(0.3);
  return { t, dead: h.dead, retries: W.retries || 0, hp: h.hp, max: h.maxHp, at: W71.L(), boss: B.state, bossHp: B.hp, phase: B.phase, mites: (W.mites || []).length, home: +Math.hypot(B.x - 7.2, B.z + 1.75).toFixed(2), bridge: !!G.flags.w71_bridge, gameover: G.state === 'gameover', bar: W71.bar() }; });
is('death mid-fight: straight back to the far ledge before it with full health (no game over); the tick at its place at full strength, phase 1, the mites gone, the bridge still down', death, (v) => v.retries === 1 && !v.dead && v.hp === v.max && v.at.x < 0.2 && v.home < 0.5 && v.bossHp === 3 && v.phase === 1 && v.mites === 0 && v.bridge && !v.gameover && v.bar.w === 100);
await ev(() => { game.hero.clovers = 2; window.__bs = []; });
// the whole fight again: three pins, three blows
const f1 = await ev(() => { W71.lure(['pinned']); return W71.hitClasp(); });
await ev(() => game.step(0.6));
await shot('06b-bar', 'The fight\'s bar ("Strainer Tick"): one blow on the clasp, a third gone; mites are coming out of the crack');
const f2 = await ev(() => { W71.lure(['pinned']); const r = W71.hitClasp(); return { ...r, seq: window.__bs.slice() }; });
const ph3 = await ev(() => { const G = game, W = W71.W(); W71.until(() => (W.mites || []).filter((m) => m.e).length >= 3, 8, true); return { alive: W71.W().mitesAlive(), spawned: (W.mites || []).filter((m) => m.e).length, bar: W71.bar() }; });
await shot('06c-phase3', 'Phase 3: a third of its strength left, crystals flaring orange, mites in the fight; the current holds it less long');
const f3 = await ev(() => { W71.lure(['pinned']); const r = W71.hitClasp(); return { ...r, seq: window.__bs.slice() }; });
const seq2 = f2.seq.join(' ');
is('the fight in three phases: three pins and three blows; phase 2 doubles the charge (a second tell and charge straight after the first); phase 3 brings the third mite; the bar 3/3 → 2/3 → 1/3 → open', { f1, f2, ph3, f3, double: /charge2 plant2 charge2/.test(seq2) }, (v) => v.f1.hit && v.f1.phase === 2 && v.f2.hit && v.f2.phase === 3 && v.ph3.spawned >= 3 && Math.abs(v.ph3.bar.w - 33.3) < 1 && v.f3.state === 'freed' && v.double);
await ev(() => game.step(1.2));
await shot('07-freed', 'The clasp open at last: the empty strainer stays against the grate; the tick rears as if to charge');
const gone = await ev(() => { const G = game, W = W71.W(), B = W.boss; const t = W71.until(() => G.flags.w71_boss, 20); G.step(0.2); return { t, boss: !!G.flags.w71_boss, state: B.state, little: W.little.state, loose: !!W.loose?.visible, vis: B.rig.root.visible, mites: (W.mites || []).length, bar: W71.bar().shown }; });
is('the last blow opens the clasp; the tick rears, then follows the little one into the crack (the mites go too); the bar is gone; the empty strainer stays at the grate', gone, (v) => v.boss && v.state === 'gone' && v.little === 'gone' && v.loose && !v.vis && v.mites === 0 && !v.bar);
// ---------------------------------------------------------------- 4. the recess: the lean, the ball, Sendell
const recess = await ev(() => {
  const G = game, W = W71.W(), h = G.hero;
  const p = W71.at(7.4, -4.6); const r = P.go(p.x, p.z, { tol: 0.6, maxT: 20 }); P.settle();
  const t = W71.until(() => G.flags.w71_lean, 30, true); P.settle();
  W71.until(() => W71.ph() === 'low', 20, false);
  const lean = +(W.lean || 0).toFixed(2);
  return { r: r.r, recess: !!G.flags.w71_recess, leanSaid: !!G.flags.w71_lean, t, lean, at: W71.L() }; });
is('the recess: his "trembling ball" thought, then the pump runs and every crystal leans to the riser — his line that someone up there is drawing the water', recess, (v) => v.recess && v.leanSaid && v.lean > 0.5);
await shot('08-lean', 'Behind the strainer: the three dark crystals, the vein, the riser pipe; the growth leans to the pipe while the pump draws');
await ev(() => { window.__lines.length = 0; window.__ballStates = []; });
const pull0 = await ev(() => {
  const G = game, B = G.ball, R = G.rooms.well, ch = G.story.chapters[0], out = { states: [], woke: [], toasts: [] };
  // (WELL-NODES: a throw that misses the crystals is an ordinary throw; each crystal struck wakes, the third calls Sendell)
  out.miss = (() => { P.face(R.vein.x, R.vein.z + 6); P.tap('KeyF', 0.05); for (let i = 0; i < 60 && B.state !== 'idle'; i++) G.step(1 / 30); return [G.state, R.nodes.filter((n) => n.lit).length]; })();
  for (const n of R.nodes) {
    P.face(n.x, n.z); P.tap('KeyF', 0.05);
    for (let i = 0; i < 75 && G.state !== 'cutscene' && (B.state !== 'idle' || i < 3); i++) G.step(1 / 30);
    out.woke.push(R.nodes.filter((m) => m.lit).length); out.toasts.push(G.flags.nodes);
  }
  for (let i = 0; i < 90 && G.state !== 'cutscene'; i++) G.step(1 / 30);
  out.cut = G.state; window.__pullOut = out;
  let t = 0, last = '';
  while (t < 1.25 && G.state === 'cutscene') { G.step(1 / 30); t += 1 / 30; if (B.state !== last) { out.states.push(B.state); last = B.state; } }
  out.released = !!ch.released; return out; });
await shot('09-pulled', 'The ball pulls toward the wall on its own (every throw before went where he aimed)');
const pull = await ev(() => {
  const G = game, B = G.ball, R = G.rooms.well, out = window.__pullOut;
  let t = 0, last = out.states[out.states.length - 1] || '';
  while (t < 15 && G.state === 'cutscene') { G.step(1 / 30); t += 1 / 30; if (B.state !== last) { out.states.push(B.state); last = B.state; } }
  out.lit = R.nodes.filter((n) => n.lit).length; out.ball = B.state; out.state = G.state; out.t = +t.toFixed(1);
  return out; });
is('WELL-NODES: a throw past the crystals wakes none and calls nobody; each crystal struck wakes (1, 2, 3, counted)', pull, (v) => v.miss[0] === 'play' && v.miss[1] === 0 && v.woke.join() === '1,2,3' && v.toasts.join() === '1,2,3');
is('after the third crystal: the ball pulls toward the wall on its own (a cutscene), the three crystals wake, and the ball comes home through its own return', pull, (v) => v.cut === 'cutscene' && v.states.indexOf('return') >= 0 && v.states.indexOf('idle') > v.states.indexOf('return') && v.lit === 3);
await ev(() => game.step(1.4));
await shot('10-crystals', 'The three crystals awake; Sendell speaks');
// ---------------------------------------------------------------- the chapter's end → chapter 2's first playable moment
const end = await ev(() => {
  const G = game, out = {};
  let setW = []; const sw = G.world.well.setWater; G.world.well.setWater = (on) => { setW.push(!!on); return sw(on); };
  out.sendellLine = window.__lines.map((l) => [l.name, l.text]);
  W71.until(() => G.flags.c1_started && G.state === 'play' && !G.trans, 90, true);
  out.lines = window.__lines.map((l) => [l.name, l.text.slice(0, 60)]);
  { const i = window.__lines.findIndex((l) => l.name === 'n_sendell'); out.after = window.__lines.slice(i + 1).map((l) => l.room); }
  out.sendell = window.__lines.filter((l) => /Sendell/i.test(l.name) || l.name === 'n_sendell').map((l) => l.text);
  out.key = G.flags.chapterKey; out.started = !!G.flags.c1_started; out.state = G.state; out.room = G.room?.id ?? 'outdoor';
  out.obj = G.story.objective().replace(/<[^>]+>/g, '|');
  out.water = !!G.flags.c1_water; out.setWater = setW; out.ball = G.hero.hasBall && G.ball.state === 'idle';
  return out; });
const sendellText = await ev(() => window.__T('pr_sendell_2'));
is('Sendell speaks exactly once, her line exactly "Twinsen. Someone has reached her.", and nothing is said after it in the well', { end, sendellText }, (v) => v.end.sendell.length === 1 && v.end.sendell[0] === v.sendellText && v.sendellText === 'Twinsen. Someone has reached her.' && v.end.after.every((r) => r !== 'well'));
is('chapter 2 starts (its first playable moment): chapter "project", in play, an objective; the ball in hand; the surface well still dry', end, (v) => v.key === 'project' && v.started && v.state === 'play' && v.obj.length > 3 && v.ball && !v.water && !v.setWater.includes(true));
await ev(() => { window.__played = localStorage.getItem('lba3_save_v1'); });
// an old save past the well (the old build's flags: nodes 3, no well-71 fields): the same chapter 2 start
const old = await ev(() => {
  const G = game, s = JSON.parse(window.__played);
  for (const k of Object.keys(s.flags)) if (k.startsWith('w71_')) delete s.flags[k];
  Object.assign(s.flags, { nodes: 3, sendellHeard: true, prologueDone: true });
  localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue('lba3_save_v1'); G.step(1); W71.until(() => G.state === 'play' && !G.trans, 30, true);
  return { key: G.flags.chapterKey, started: !!G.flags.c1_started, room: G.room?.id ?? 'outdoor', obj: G.story.objective().replace(/<[^>]+>/g, '|'), water: !!G.flags.c1_water }; });
is('an older save already past the well loads straight into chapter 2, with the same objective as the played run', { old, played: end.obj }, (v) => v.old.key === 'project' && v.old.started && v.old.obj === v.played && !v.old.water);
// an old save inside the old well (its node count, a spot in the old last chamber): from the ladder, the new way round
const oldIn = await ev(() => {
  const G = game, s = JSON.parse(window.__washSave);
  for (const k of Object.keys(s.flags)) if (k.startsWith('w71_')) delete s.flags[k];
  Object.assign(s.flags, { nodes: 2 }); s.room = 'well'; const R = G.rooms.well; s.hero.x = R.center.x + 7.5; s.hero.z = R.center.z + 2;
  localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue('lba3_save_v1'); G.step(1); W71.until(() => G.state === 'play' && !G.trans, 30, true); G.step(0.5);
  const W = W71.W(); return { room: G.room?.id, at: W71.L(), bridge: W.parts.deck.enabled, boss: W.boss.state, v: G.flags.w71_v, lit: R.nodes.filter((n) => n.lit).length }; });
is('an old save inside the old well: loads at the ladder\'s foot, the bridge up, the tick there, the crystals dark', oldIn, (v) => v.room === 'well' && v.at.x < -17 && !v.bridge && v.boss === 'lump' && v.v === 1 && v.lit === 0);
is('the game-wide guard: no line said with an absent speaker', await ev(() => game.absentTalks || []), (v) => v.length === 0);
fs.writeFileSync(OUT + 'shots.json', JSON.stringify(shots, null, 1));
const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);
