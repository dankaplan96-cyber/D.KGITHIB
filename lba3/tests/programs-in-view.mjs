// PERF-167 A (H1): no shader program may be compiled IN VIEW after loading. Each program three.js makes the first time
// something is drawn is a stall on a real GPU (Direct3D 11 compiles HLSL on the spot: tens to hundreds of ms on the
// user's GTX 1050 / UHD 630; the real-hardware hitches of ORDER-84 were 351–1340 ms frames). Counts only (program ids
// three.js keeps in renderer.info.programs), so the shared machine's load does not matter. Automated runtime only
// (SwiftShader, headless Chromium): it checks WHICH programs are made and WHEN, never how long they take on a GPU.
//
// The game is played as a player gets it: High chosen by hand, New Game, out of the house through the game's own scene
// change (its preparation behind the black, testFreeze off for each frame as tests/arrival-steps.mjs does), then:
//   1. the lane, the plateau (two spots), the depot yard and the station yard: Twinsen faces 8 headings at each (the
//      play camera behind him), frames drawn — programs first made there;
//   2. the depot fight: the watch turns hostile, a throw every 0.6 s for 6 s (drones' bolts, the "!" marks, hits,
//      knocked-out pieces) — programs first made in the fight;
//   3. an Auto rung change: Auto on, a step queued (High → Medium, then Medium → Medium-lean), idle play frames (Auto
//      prepares the queued rung there: autoapply.js prepare), then its commit point — a scene change (house and back)
//      and a menu (the pause screen) — and play again: programs made in view after each commit; the ones made at the
//      commit itself (behind the black / under the pause screen) are printed too (they lengthen that hold);
//   4. (PERF-200) without parallel compiling (nothing prepared): only the pause screen commits a queued step, never the
//      inventory or the map; nothing made in view after it;
//   5. (PERF-200) High picked with Settings' chip while Auto has a step queued: the governor off, the step dropped, and
//      slow frames, a scene change and the pause screen apply nothing of Auto's.
// PASS: 0 programs made in view in 1–4, and 5's checks.   node tests/programs-in-view.mjs   (SERVE=1 to serve from this checkout)
import { launch, open, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const { browser, page } = await launch({ width: 960, height: 540 });
await page.addInitScript(() => { try { if (!localStorage.getItem('piv_init')) { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qPicked: true, qv: 4, v: 2, fps: 'auto' })); localStorage.setItem('piv_init', '1'); } } catch {} });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine');
await ev(() => { document.querySelector('[data-act="new"]').click(); game.testFreeze = true; game.step(0.3); game.setState('play'); });
await page.waitForFunction(() => !game.gfxHold && !game.preparing, null, { timeout: 600000 }).catch(() => {});
const start = await ev(() => {
  const G = game, R = G.renderer.renderer;
  window.STEP = (dt = 1 / 30) => { G.testFreeze = false; try { G.advance(dt); } finally { G.testFreeze = true; } };
  G.benchTick = () => { G.doorCool = Math.max(G.doorCool || 0, 0.5); };
  window.__seen = new Set(R.info.programs.map((p) => p.id));
  window.__newProgs = () => { const out = []; for (const p of R.info.programs) if (!window.__seen.has(p.id)) { window.__seen.add(p.id); out.push(p.name + ' [' + String(p.cacheKey).length + ']'); } return out; };
  // a scene change as the player gets it: the game's own transition, a frame at a time (its holds wait for the driver)
  window.TRAVEL = async (go) => {
    const yieldNow = (ms = 0) => new Promise((res) => setTimeout(res, ms));
    go(); let frames = 0, waited = 0, hold = [], seen = 0;
    while (frames++ < 900) {
      if (G.trans?.building && waited < 240000) { frames--; await yieldNow(50); waited += 50; continue; }
      window.STEP();
      const black = (G._fadeOp ?? 0) >= 0.999 || !!G.trans?.hold;
      const n = window.__newProgs();
      if (black || G.trans) hold.push(...n); else if (n.length) return { hold, view: n, frames };
      if (!G.trans) { if (++seen > 4) break; }
      if (frames % 5 === 0) await yieldNow(G.trans?.hold ? 20 : 0);
    }
    return { hold, view: [], frames };
  };
  // Twinsen faces 8 headings, the play camera behind him; every frame drawn
  window.LOOK = (n = 4) => {
    const h = G.hero, L = [];
    G.bench.setCamera('follow'); G.bench.camera(); G.state = 'play';
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      h.angle = a; h.vel.set(0, 0); G.camRig.yaw = a + Math.PI; G.camRig.snap?.();
      for (let i = 0; i < n; i++) { h.angle = a; h.vel.set(0, 0); G.doorCool = 1; h.hp = h.maxHp; h.dead = false; G.frame(1 / 60, true); }
      const m = window.__newProgs(); if (m.length) L.push(`heading ${k * 45}°: ${m.join('; ')}`);
    }
    return L;
  };
  return { room: G.room?.id || 'citadel', programs: R.info.programs.length, quality: G.settings.quality, auto: !!G.settings.qualityAuto, parallelCompile: !!R.extensions.has('KHR_parallel_shader_compile') };
});
console.log('PIV after load + New Game:', JSON.stringify(start));

// out of the house into Citadel, the real way
const out = await ev(async () => { const r = await window.TRAVEL(() => game.exitRoom({ x: -47.5, z: 62, a: 0 }, false, true)); return { ...r, room: game.room?.id || 'citadel' }; });
console.log(`PIV out of the house: ${out.hold.length} programs made behind the black, ${out.view.length} in view${out.view.length ? ': ' + out.view.join('; ') : ''}`);
const res = { exit: out.view.length };

// 1. the places
const PLACES = [['lane', -47.5, 62], ['plateau', -80, -78], ['plateau toward the town', -46, -57], ['depot yard', -75, -68.5], ['station yard', -40, -62]];
for (const [name, x, z] of PLACES) {
  const L = await ev(({ x, z }) => { game.exitRoom({ x, z, a: 0 }, true, true); game.state = 'play'; return window.LOOK(); }, { x, z });
  res[name] = L.length;
  console.log(`PIV ${name}: programs first made in view: ${L.length ? '\n    ' + L.join('\n    ') : 'none'}`);
}

// 2. the depot fight
const fight = await ev(async () => {
  const G = game, h = G.hero, L = [], NM = await import('/src/game/noticemark.js');
  let bolts = 0, marks = 0; const fire = G.bolts.fire; G.bolts.fire = function (...a) { bolts++; return fire.apply(this, a); };
  G.exitRoom({ x: -75, z: -68.5, a: 0 }, true, true); G.state = 'play';
  G.bench.setCamera('follow'); G.bench.camera();
  G.flags.c1_depotWarned = true;
  let t = 0, next = 0, throws = 0;
  for (let i = 0; i < 600; i++) {
    t += 1 / 60; h.hp = h.maxHp; h.dead = false; h.mp = h.mpMax;
    if (i === 20) G.story.depot?.goHostile?.();
    // (the enemies at 1 hit point, the throws aimed at the nearest standing one: knock-outs happen within the run)
    if (i === 20) for (const e of G.enemies) if (e.hp > 1) e.hp = 1;
    if (i > 20 && t > next && G.ball.ready) {
      next = t + 0.6; let tg = null, best = Infinity;
      for (const e of G.enemies) { if (e.alive === false || !e.pos) continue; const d = Math.hypot(e.pos.x - h.pos.x, e.pos.z - h.pos.z); if (d < best) { best = d; tg = e; } }
      const an = t * 1.3, ax = tg ? tg.pos.x - h.pos.x : Math.sin(an), az = tg ? tg.pos.z - h.pos.z : Math.cos(an), L = Math.hypot(ax, az) || 1;
      if (tg) h.angle = Math.atan2(ax, az);
      G.ball.launch(h, 'normal', h.magicLevel, { aim: { x: ax / L, z: az / L } }); throws++;
    }
    if (G.state !== 'play') G.state = 'play';
    const draw = i % 2 === 0 || i < 40;
    G.frame(1 / 60, draw);
    if (draw && NM.shown(G.enemies).some((m) => m.kind === '!')) marks++;
    const n = window.__newProgs(); if (n.length) L.push(`frame ${i}: ${n.join('; ')}`);
  }
  G.bolts.fire = fire;
  return { L, throws, bolts, marks, out: G.enemies.filter((e) => e.alive === false).length, enemies: G.enemies.length };
});
res.fight = fight.L.length;
console.log(`PIV depot fight (${fight.throws} throws, ${fight.bolts} bolts fired at him, "!" shown on ${fight.marks} drawn frames, ${fight.out} of ${fight.enemies} enemies knocked out): programs first made in the fight: ${fight.L.length ? '\n    ' + fight.L.join('\n    ') : 'none'}`);

// 3. an Auto rung change at a scene change, then at a menu
const auto = [];
for (const [id, via] of [['medium', 'scene change'], ['lean', 'menu']]) {
  const r = await ev(async ({ id, via }) => {
    const G = game, A = G.autoQ, Q = await import('/src/engine/autoquality.js'), yieldNow = (ms = 0) => new Promise((res) => setTimeout(res, ms));
    if (!G.settings.qualityAuto) { G.settings.qualityAuto = true; A.gov.setProfile(0, 'test: Auto at High', { phase: 'evaluate', commitNow: true, t: performance.now() }); A.applyAll(); G.syncLamps?.(); G.warmGraphics(); for (let i = 0; i < 4; i++) G.frame(1 / 60, true); window.__newProgs(); }
    A.prepAny = true;   // (prepared in idle play even without KHR_parallel_shader_compile, so the test exercises it everywhere)
    const p0 = A.gov.applied;
    G.exitRoom({ x: -42, z: 2, a: 0 }, true, true); G.state = 'play';
    A.gov.setProfile(Q.indexOfId(id), 'test: a step queued', { phase: 'evaluate', t: performance.now() });
    // idle play: Auto prepares the queued rung here (where it does)
    const idle = []; let k = 0;
    for (; k < 400 && typeof A.prepare === 'function'; k++) { window.STEP(); idle.push(...window.__newProgs()); if (A.prep?.ready) break; if (k % 4 === 3) await yieldNow(10); }
    const ready = !!A.prep?.ready;
    let at = [], view = [];
    if (via === 'scene change') {
      const a = await window.TRAVEL(() => G.enterRoom('house', null, false, true));
      const b = await window.TRAVEL(() => G.exitRoom({ x: -42, z: 2, a: 0 }, false, true));
      at = a.hold.concat(b.hold); view = a.view.concat(b.view);
    } else {
      // the pause screen: the commit point autoapply.frame() uses (its governor is off under the tests)
      G.state = 'pause'; if (A.commit('pause')) G.warmGraphics();
      for (let i = 0; i < 3; i++) await yieldNow(30);
      at = window.__newProgs(); G.state = 'play';
    }
    const look = window.LOOK(4);
    for (let i = 0; i < 20; i++) window.STEP();
    view.push(...look, ...window.__newProgs());
    return { from: Q.PROFILES[p0].id, to: Q.PROFILES[A.gov.applied].id, ready, idleFrames: k, idle: idle.length, at: at.length, atNames: at.slice(0, 6), view };
  }, { id, via });
  auto.push(r);
  console.log(`PIV Auto ${r.from} → ${r.to} at a ${via}: prepared in idle play ${r.ready ? `yes (${r.idleFrames} frames, ${r.idle} programs made there)` : 'no'} · made at the commit (behind the black / pause screen): ${r.at}${r.at ? ' — ' + r.atNames.join('; ') : ''} · in view after it: ${r.view.length}${r.view.length ? '\n    ' + r.view.join('\n    ') : ''}`);
}
res.auto = auto.map((r) => r.view.length);

// 4. (PERF-200) without parallel compiling (SwiftShader has none; prepAny off): a queued step is committed by the pause
// screen only — never by the inventory or the map (opened mid-play) — and its programs are made under the pause screen
const noExt = await ev(async () => {
  const G = game, A = G.autoQ, Q = await import('/src/engine/autoquality.js'), yieldNow = (ms = 0) => new Promise((res) => setTimeout(res, ms));
  A.prepAny = false; A.prep = null;
  const p0 = A.gov.applied;
  A.gov.setProfile(Q.indexOfId('medium'), 'test: a step queued (no parallel compiling)', { phase: 'evaluate', t: performance.now() });
  for (let i = 0; i < 30; i++) window.STEP();
  const madeIdle = window.__newProgs().length;
  const r = { canPrepare: A.canPrepare(), madeIdle };
  G.state = 'inventory'; r.inventory = A.commit('inventory'); G.state = 'map'; r.map = A.commit('map'); G.state = 'play';
  r.stillQueued = A.gov.p !== A.gov.applied;
  G.state = 'pause'; r.pause = A.commit('pause'); if (r.pause) G.warmGraphics();
  for (let i = 0; i < 3; i++) await yieldNow(30);
  r.atPause = window.__newProgs().length; G.state = 'play';
  const look = window.LOOK(4); for (let i = 0; i < 20; i++) window.STEP();
  r.view = [...look, ...window.__newProgs()];
  r.from = Q.PROFILES[p0].id; r.to = Q.PROFILES[A.gov.applied].id;
  return r;
});
console.log(`PIV no parallel compiling: prepared ${noExt.canPrepare ? 'yes?!' : 'no'} (${noExt.madeIdle} programs in idle play) · inventory commits ${noExt.inventory}, map ${noExt.map} (still queued: ${noExt.stillQueued}) · pause commits ${noExt.pause} (${noExt.from} → ${noExt.to}, ${noExt.atPause} programs under the pause screen) · in view after it: ${noExt.view.length}${noExt.view.length ? '\n    ' + noExt.view.join('\n    ') : ''}`);

// 5. (PERF-200) a quality picked by hand turns the governor off: Auto with a step queued, then High picked with Settings'
// own chip (its click handler); the governor as on real hardware (A.test off); then slow play frames, a scene change and
// the pause screen — nothing of Auto's may apply (no commit, no knobs, the preset still High with its bloom)
const hand = await ev(async () => {
  const G = game, A = G.autoQ, R = G.renderer, Q = await import('/src/engine/autoquality.js');
  const test0 = A.test; A.test = false;
  try {
    A.gov.setProfile(Q.indexOfId('low'), 'test: a step queued before the hand pick', { phase: 'evaluate', t: performance.now() });
    const before = { auto: !!G.settings.qualityAuto, queued: A.gov.p !== A.gov.applied };
    document.querySelector('.seg[data-setting="quality"] button[data-v="high"]').click();
    const n0 = A.log.length;
    const after = { auto: !!G.settings.qualityAuto, quality: G.settings.quality, governing: A.governing(), queued: A.gov.p !== A.gov.applied, knobs: R.knobs, report: A.report()[0] };
    // slow frames in play: the governor would step down on these (60 ms, GPU-bound)
    for (let i = 0; i < 300; i++) A.frame(0.06, 5);
    await window.TRAVEL(() => G.exitRoom({ x: -80, z: -78, a: 0 }, false, true));
    G.state = 'pause'; for (let i = 0; i < 5; i++) A.frame(1 / 60, 2); G.state = 'play';
    for (let i = 0; i < 10; i++) window.STEP();
    const steps = A.log.slice(n0).filter((e) => e.kind === 'commit' || e.kind === 'down' || e.kind === 'up');
    const end = { quality: G.settings.quality, auto: !!G.settings.qualityAuto, knobs: R.knobs, rQuality: R.quality, bloom: !!R.bloom?.enabled, governing: A.governing() };
    // Auto picked again with its chip: the governor back on, its profile in force, nothing pending
    document.querySelector('.seg[data-setting="quality"] button[data-v="auto"]').click();
    const back = { auto: !!G.settings.qualityAuto, governing: A.governing(), knobs: !!R.knobs, pending: A.gov.p !== A.gov.applied, profile: Q.PROFILES[A.gov.applied].id };
    return { before, after, end, back, steps: steps.map((e) => `${e.kind}: ${e.what || ''} (${e.why || ''})`) };
  } finally { A.test = test0; }
});
console.log(`PIV hand pick: before ${JSON.stringify(hand.before)} · after the chip ${JSON.stringify(hand.after)} · after slow frames, a scene change and the pause ${JSON.stringify(hand.end)} · Auto's steps after the pick: ${hand.steps.length ? hand.steps.join('; ') : 'none'} · Auto picked again ${JSON.stringify(hand.back)}`);

check('no program made in view after the scene change out of the house', res.exit === 0, res.exit);
for (const [name] of PLACES) check(`no program made in view at the ${name} (8 headings)`, res[name] === 0, res[name]);
check('no program made in view in the depot fight (hostile watch, throws, bolts, "!" marks)', res.fight === 0, res.fight);
check('the fight happened and was drawn (throws, a bolt fired at him, a "!" shown, an enemy knocked out)', fight.throws >= 5 && fight.bolts > 0 && fight.marks > 0 && fight.out > 0, { throws: fight.throws, bolts: fight.bolts, marks: fight.marks, out: fight.out, enemies: fight.enemies });
check('Auto rung changes took effect (High → Medium → Medium-lean)', auto[0].to === 'medium' && auto[1].to === 'lean', auto.map((r) => `${r.from}→${r.to}`));
check('no program made in view after an Auto rung change (scene change, menu)', auto.every((r) => r.view.length === 0), res.auto);
check('Auto prepared each queued rung in idle play before its commit', auto.every((r) => r.ready), auto.map((r) => r.ready));
check('the commit itself made no program (all ready before it)', auto.every((r) => r.at === 0), auto.map((r) => r.at));
check('stored settings with a hand-picked High (qPicked, qv 4) load as chosen by hand, not Auto', start.auto === false && start.quality === 'high', start);
check('no parallel compiling: the inventory and the map do not commit a step; the pause screen does', !noExt.canPrepare && !noExt.inventory && !noExt.map && noExt.stillQueued && noExt.pause && noExt.to === 'medium', noExt);
check('no parallel compiling: no program made in view after the pause screen\'s commit', noExt.view.length === 0, noExt.view);
check('a hand pick turns the governor off and drops Auto\'s queued step (report says so)', hand.before.auto && hand.before.queued && !hand.after.auto && hand.after.quality === 'high' && !hand.after.governing && !hand.after.queued && hand.after.knobs === null && /governor off/.test(hand.after.report), hand.after);
check('Auto picked again with its chip: the governor back on, Auto\'s knobs in force, nothing pending', hand.back.auto && hand.back.governing && hand.back.knobs && !hand.back.pending, hand.back);
check('after a hand pick, slow frames, a scene change and the pause screen apply nothing of Auto\'s (High, its bloom, no knobs, no step)', !hand.steps.length && hand.end.quality === 'high' && hand.end.rQuality === 'high' && hand.end.bloom && hand.end.knobs === null && !hand.end.auto, { end: hand.end, steps: hand.steps });
const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);
