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
//      commit itself (behind the black / under the pause screen) are printed too (they lengthen that hold).
// PASS: 0 programs made in view in 1–3.   node tests/programs-in-view.mjs   (SERVE=1 to serve from this checkout)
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

check('no program made in view after the scene change out of the house', res.exit === 0, res.exit);
for (const [name] of PLACES) check(`no program made in view at the ${name} (8 headings)`, res[name] === 0, res[name]);
check('no program made in view in the depot fight (hostile watch, throws, bolts, "!" marks)', res.fight === 0, res.fight);
check('the fight happened and was drawn (throws, a bolt fired at him, a "!" shown, an enemy knocked out)', fight.throws >= 5 && fight.bolts > 0 && fight.marks > 0 && fight.out > 0, { throws: fight.throws, bolts: fight.bolts, marks: fight.marks, out: fight.out, enemies: fight.enemies });
check('Auto rung changes took effect (High → Medium → Medium-lean)', auto[0].to === 'medium' && auto[1].to === 'lean', auto.map((r) => `${r.from}→${r.to}`));
check('no program made in view after an Auto rung change (scene change, menu)', auto.every((r) => r.view.length === 0), res.auto);
check('Auto prepared each queued rung in idle play before its commit', auto.every((r) => r.ready), auto.map((r) => r.ready));
check('the commit itself made no program (all ready before it)', auto.every((r) => r.at === 0), auto.map((r) => r.at));
const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);
