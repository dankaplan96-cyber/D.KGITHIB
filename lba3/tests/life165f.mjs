// LIFE-165 phase B, Bersimon's tent (src/game/story/life165f.js): mini-boss B5, the loose cloud. Short, by the game's own
// movement (the player harness steers with the keys; the ball thrown with F, the lightning cast with its key):
//   - chapter 4: the rain-maker's white cloud as built, no storm, no crank;
//   - chapter 5 (the spell made): the storm sulks over the rain-maker (a bounded count of particles), the white cloud put
//     away; Bersimon: "It's my cloud…" / "Don't touch the crank." (l165_wt1), his refill as always; Tim and Lulu on it;
//   - the crank lets it out: the fight. Tim and Lulu duck behind the long table; Bersimon's refill waits ("After…");
//     standing in the ring, its bolt costs 2 life; out of the ring once it stops, none; by the trapdoor, the hearth or at
//     Bersimon it never strikes, and its ring never comes within reach of them; a ball outside its sag puffs through
//     (no hit); the lightning feeds it (its 3 magic once a visit, the rest given back); walking down the passage ends
//     the fight (the storm sulks back, no enemy left); a save made mid-fight loads with the storm sulking; a lost fight is
//     the game's Game Over → Retry (the tent's autosave, the storm back, nothing beaten);
//   - three balls in its sags: beaten (l165_b_cloud), it shrinks into the rain-maker; Bersimon refills and gives a flask
//     (l165_wt2); the white cloud drifts over the herbs and drizzles; the tent again: as after; the save holds only
//     l165_wt1, l165_wt2, l165_b_cloud;
//   - chapter 10 (throttle): no crank (Bersimon at the fortress shelter);
// then ?life165f=old and ?life165=old: none of it, and a save made inside the tent loads and walks out. Draw calls in the
// tent: sulking, mid-tell, and with the switch off (printed). SHOTS=dir writes play-camera pictures there.
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import { fileURLToPath } from 'node:url';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
const SHOTS = process.env.SHOTS || null;
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const shot = async (name) => { if (!SHOTS) return; await ev(() => { document.querySelectorAll('.toast').forEach((q) => q.remove()); game.frame?.(1 / 30, true); }); await page.screenshot({ path: `${SHOTS}/b5-${name}.png` }); };
const PRO = () => { game.step(0.2); P.settle(); const s = game.room?.searches?.[0]; if (s) P.use(s.x, s.z); const e = game.room?.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); game.flags.prologueDone = true; return { chapter: game.story.cur?.key }; };
// (people162's way to chapter 4, as tests/life165.mjs)
const CH1 = () => { const G = game; P.settle(); if (G.room) { const e = G.room.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); }
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_radio: true, c1_task: true, c1_water: true, c1_veskGone: true, c1_plan: true });
  if (G.story.cur?.key !== 'project') { G.story.nextChapter(); P.settle(); }
  return { chapter: G.story.cur?.key }; };
const CH = () => { const G = game; P.settle();
  if (G.room) { const e = G.room.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); }
  Object.assign(G.flags, { c1_done: true });
  G.hero.hasBall = true; for (let i = 0; i < 3 && !G.story.cur?.toShell; i++) { G.story.nextChapter(); P.settle(); }
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle();
  return { chapter: G.story.cur?.key }; };
const HELP = () => {
  const G = game, S = G.story, L = S.l165f, r2 = (v) => +v.toFixed(2);
  window.SAID = [];
  for (const M of [L, S.l165]) { const f0 = M.chain.bind(M); M.chain = (a, ...r) => { window.SAID.push(...a.map((q) => q[1])); return f0(a, ...r); }; }
  const W = (x, z) => { const c = G.room.center; return { x: c.x + x, z: c.z + z }; };
  const loc = (p) => { const c = G.room?.center; if (!c) return null; return [r2(p.x - c.x), r2(p.z - c.z)]; };
  const onFloor = () => { const h = G.hero, R = G.room; return !!R && G.onRoomFloor(R, { x: h.pos.x, z: h.pos.z }); };
  const live = () => { const Q = G.particles; let n = 0; for (let i = 0; i < Q.n; i++) if (Q.life[i] > 0) n++; return n; };
  const play = (t, keep = true) => { for (let s = 0; s < t; s += 1 / 30) { if (keep) { G.hero.hp = G.hero.maxHp; G.hero.invuln = 0; } if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } };
  window.LF = {
    W, loc, live, play,
    outside: () => {
      if (G.room) { const e = G.room.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); }
      const d = S.doors().find((q) => q.room === 'wtent' && (q.region || 'citadel') === 'citadel');
      if (!d) return { r: 'no door' };
      const free = (x, z) => { const y = G.physics.groundAt(x, z, 50); return !G.physics.blockedAt?.(x, z, y + 0.3, 0.4); };
      let at = null;
      for (const r of [2.6, 3.4, 2.0]) for (let i = 0; i < 8 && !at; i++) { const a = i * Math.PI / 4, x = d.x + Math.sin(a) * r, z = d.z + Math.cos(a) * r; if (free(x, z)) at = { x, z, a: a + Math.PI }; }
      if (!at) at = { x: d.x + 2.6, z: d.z, a: -Math.PI / 2 };
      if (G.room) G.exitRoom(at, true, true); else P.go(at.x, at.z, { tol: 0.4 });
      G.step(0.5); P.settle();
      return { r: 'out' };
    },
    enter: () => { const o = LF.outside(); const e = P.enter('wtent'); P.settle(); return { o: o.r, r: e.r, room: G.room?.id, on: onFloor() }; },
    out: () => { const e = G.room?.exits?.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); return { room: G.room?.id ?? 'citadel' }; },
    to: (key) => { for (let i = 0; i < 10 && S.cur?.key !== key; i++) { S.nextChapter(); P.settle(); } return { chapter: S.cur?.key }; },
    st: () => { const E = L.E, R = G.room, cl = R?.rainCloud;
      return { room: R?.id, mode: L.body.mode, fight: L.fight, crank: LF.offered().includes('crank'),
        E: E ? { state: E.state, hits: E.hits, listed: G.enemies.includes(E), present: E.present, alive: E.alive, at: loc(E.pos), cy: r2(E.cy), s: r2(E.s) } : null,
        cloud: cl ? { vis: cl.visible, at: [r2(cl.position.x), r2(cl.position.z)] } : null, f: LF.flags(), hp: G.hero.hp, mp: G.hero.mp }; },
    offered: () => { const out = []; L.interactables((d, r, it) => out.push(it.id), () => 0); return out; },
    flags: () => Object.fromEntries(['l165_wt1', 'l165_wt2', 'l165_b_cloud'].map((k) => [k, G.flags[k] ?? null])),
    talk: (id) => { window.SAID.length = 0; const t = P.talk(id); P.settle(); return { r: t.r, keys: window.SAID.slice() }; },
    crank: () => { window.SAID.length = 0; const w = W(5.45, 4.1); const u = P.use(w.x, w.z, { kind: 'l165f' }); P.settle(); return { r: u.r, kind: u.target?.kind, keys: window.SAID.slice() }; },
    go: (x, z, o = {}) => { const w = W(x, z); const r = P.go(w.x, w.z, { tol: 0.4, fight: false, ...o }); return { r: r.r, at: loc(G.hero.pos) }; },
    // steps until the cloud is in `state` (his life kept full unless asked), at most t s
    until: (state, t = 12, keep = true) => { for (let s = 0; s < t; s += 1 / 30) { if (L.E?.state === state) return true; if (!L.fight) return false; play(1 / 30, keep); } return L.E?.state === state; },
    // a ball at the cloud (the harness's throw: facing it, F), stepped until it lands or 1.2 s
    // (a press the hero did not take — still in a step's recovery, say — is pressed again, as a player would, twice at most;
    //  `taps` and `why` say so)
    ball: () => { const E = L.E, B = G.ball, h = G.hero; const h0 = E.hits; P.face(E.pos.x, E.pos.z, 1.5); const b0 = B.state; let near = 99, taps = 0; const why = [];
      for (; taps < 3; ) { taps++; P.tap('KeyF', 0.15); if (B.state !== 'idle' || G.hero.combat.throwing) break; why.push({ hb: !!h.hasBall, busy: !!h.combat.busy, act: r2(h.actT || 0), hurt: r2(h.hurtT || 0), beh: h.behaviour, st: G.state, gr: !!h.onGround }); for (let w = 0; w < 1 && (h.actT || 0) > 0; w += 1 / 30) play(1 / 30); P.face(E.pos.x, E.pos.z, 0.5); }
      for (let s = 0; s < 1.2 && E.hits === h0; s += 1 / 30) { play(1 / 30); const d = Math.hypot(B.pos.x - E.pos.x, B.pos.z - E.pos.z); if (d < near) near = d; }
      return { hits: E.hits, state: E.state, b0, near: r2(near), w: G.hero.combat.weapon, taps, ...(why.length ? { why } : {}) }; },
    kids: () => ['l165_tim', 'l165_lulu'].map((id) => { const n = P.npc(id); return n?.present ? { id, at: loc(n.pos) } : { id, present: false }; }),
    // the weapon wheel (as tests/arsenal.mjs): hold G, push the arrows toward the slot, let go
    wheel: (dirs) => { const I = G.input; I.keys.add('KeyG'); G.step(0.1); for (const d of dirs) I.keys.add(d); G.step(0.15); for (const d of dirs) I.keys.delete(d); I.keys.delete('KeyG'); G.step(0.1); return G.hero.combat.weapon; },
    // (the same 60 renders of the scene as it stands before every count, the last one counted: caches warmed alike)
    calls: () => { const R = G.renderer.renderer; let c = 0; for (let i = 0; i < 60; i++) { R.info.reset(); G.renderer.render(); c = R.info.render.calls; } return c; },
    reload: () => { G.save(false); G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle(); return { room: G.room?.id }; },
    loadInside: () => {
      G.regions.ensure('wtent', 'test'); const c = G.regions.centreOf('wtent');
      G.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); s.room = 'wtent'; s.hero.x = c.x + 3.0; s.hero.z = c.z + 5.6; delete s.hero.floor; localStorage.setItem('lba3_save_v1', JSON.stringify(s));
      G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle();
      const r = { room: G.room?.id, on: onFloor(), enemy: G.enemies.some((e) => e.def?.id === 'l165f_cloud'), cloud: !!G.room?.rainCloud?.visible };
      const e = G.room?.exits?.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle();
      return { ...r, out: G.room?.id ?? 'citadel' };
    },
  };
};
const boot = async (q) => { await open(page, '?nocine' + q); await menu(page, 'new'); const c = await ev(PRO); await ev(HELP); return c; };
const reboot = async () => {
  await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing && window.game.state !== 'gameover', null, { timeout: 300000 });
  await ev(() => { game.testFreeze = true; });
  await page.addScriptTag({ path: HARNESS });
  await ev(() => { game.step(0.3); P.settle(); });
  await ev(HELP);
};
const DRAW = {};

// ---------------------------------------------------------------- on
let r = await boot('');
check('chapter 1, out of the house', r.chapter === 'well', r);
await ev(CH1);
r = await ev(CH);
check('chapter 4 (dig)', r.chapter === 'dig', r);
await ev(() => { game.weapons.arms.lightning = true; });
r = await ev(() => { LF.enter(); return LF.st(); });
check('chapter 4: in the tent; the rain-maker\'s white cloud as built, no storm, no crank', r.room === 'wtent' && r.mode === 'none' && r.cloud?.vis && r.cloud.at.join() === '4.3,4.3' && !r.crank && !r.E, r);
r = await ev(() => { LF.out(); return LF.to('steam'); });
check('chapter 5 (steam)', r.chapter === 'steam', r);
r = await ev(() => { LF.enter(); LF.play(2); return { ...LF.st(), live: LF.live(), kids: LF.kids() }; });
check('chapter 5: the storm sulks over the rain-maker (the white cloud put away), the crank offered, no enemy', r.room === 'wtent' && r.mode === 'sulk' && r.cloud && !r.cloud.vis && r.crank && !r.E, r);
check('…its body a bounded count of the game\'s particles (under 60 live in the tent)', r.live > 5 && r.live < 60, r.live);
DRAW.sulk = await ev(() => { LF.go(3.0, 6.2); LF.play(1); return LF.calls(); });
await shot('sulk');
r = await ev(() => { game.hero.mp = 0; const t = LF.talk('bersimon'); return { t, mp: game.hero.mp, max: game.hero.mpMax, f: LF.flags() }; });
check('Bersimon: "It\'s my cloud. It\'s just having a day." / "Don\'t touch the crank." (l165_wt1), his refill as always', r.t.keys.includes('l165f_ber_day') && r.t.keys.includes('l165f_ber_crank') && r.f.l165_wt1 === true && r.mp === r.max, r);
r = await ev(() => LF.talk('l165_tim'));
check('Tim and Lulu on the storm', r.keys[0] === 'l165f_tim_storm' && r.keys[1] === 'l165f_lulu_storm', r);

// the fight
r = await ev(() => { const c = LF.crank(); LF.play(0.3); return { c, ...LF.st() }; });
check('the crank: "Just a little turn." / "Now you\'ve done it.", and the storm is out: the fight', r.c.r === 'used' && r.c.keys.includes('l165f_tw_crank') && r.c.keys.includes('l165f_ber_loose') && r.fight && r.E?.listed && r.E.present && r.E.alive && r.E.hits === 0, r);
r = await ev(() => { LF.go(3.0, 2.0); LF.play(8); return { kids: LF.kids(), st: LF.st() }; });
check('Tim and Lulu duck behind the long table', r.kids.every((k) => k.present === false || (k.at[0] < -3.4 && k.at[1] > 0.4 && k.at[1] < 3.2)), r);
r = await ev(() => { const E = game.story.l165f.E; P.ignore.set(E, game.time + 60); game.hero.mp = 0; const t = LF.talk('bersimon'); P.ignore.delete(E); return { t, mp: game.hero.mp }; });
check('Bersimon mid-fight: "After. I\'m busy being embarrassed." (no refill)', r.t.keys[0] === 'l165f_ber_busy' && r.mp === 0, r);
// where it never strikes: by the trapdoor, by the hearth, at Bersimon (outside the open middle)
r = await ev(() => { const L = game.story.l165f, out = [];
  for (const [x, z] of [[0.45, -4.3], [-4.2, -4.6], [-2.3, -3.4]]) { LF.go(x, z); LF.until('chase', 4); let aims = 0; const h0 = game.hero.hp; for (let s = 0; s < 6; s += 1 / 30) { game.hero.invuln = 0; if (game.state === 'dialog') game.input.taps.add('KeyE'); game.step(1 / 30); if (['aim', 'warn', 'strike'].includes(L.E?.state)) aims++; } out.push({ at: LF.loc(game.hero.pos), aims, lost: h0 - game.hero.hp }); }
  return out; });
check('by the trapdoor, the hearth and Bersimon: no strike, no life lost', r.every((q) => q.aims === 0 && q.lost === 0), r);
// standing still in the ring: its bolt costs 2 life; its ring stays in the open middle, out of reach of the hearth,
// the trapdoor and Bersimon
r = await ev(() => { const L = game.story.l165f, E = L.E, h = game.hero; LF.go(1.0, 1.4); LF.play(0.5);
  if (!LF.until('aim', 12)) return { r: 'no aim', st: LF.st() };
  LF.until('warn', 3); const spot = E.spot ? [+(E.spot.lx).toFixed(2), +(E.spot.lz).toFixed(2)] : null; h.hp = h.maxHp; h.invuln = 0; const hp0 = h.hp;
  for (let s = 0; s < 2 && E.state !== 'stunned'; s += 1 / 30) game.step(1 / 30);
  const near = (x, z) => spot && Math.hypot(spot[0] - x, spot[1] - z);
  return { spot, lost: hp0 - h.hp, state: E.state, trap: near(0.45, -5.6), hearth: near(-5.6, -5.9), ber: near(-2.1, -4.3) }; });
check('standing in the ring: its bolt drops into it and costs him 2 life', r.lost === 2 && r.state === 'stunned', r);
check('…its ring in the open middle, never within reach of the trapdoor, the hearth or Bersimon', r.trap > 2.4 && r.hearth > 4 && r.ber > 2.05, r);
r = await ev(() => { const L = game.story.l165f; let trap = 99, hearth = 99, ber = 99, pass = -99;
  for (let x = -7; x <= 7; x += 0.25) for (let z = -7; z <= 9; z += 0.25) { const c = L.ringAt({ x, z }); trap = Math.min(trap, Math.hypot(c.lx - 0.45, c.lz + 5.6)); hearth = Math.min(hearth, Math.hypot(c.lx + 5.6, c.lz + 5.9)); ber = Math.min(ber, Math.hypot(c.lx + 2.1, c.lz + 4.3)); pass = Math.max(pass, c.lz); }
  return { trap: +trap.toFixed(2), hearth: +hearth.toFixed(2), ber: +ber.toFixed(2), reachZ: +(pass + 2.0).toFixed(2) }; });
check('wherever he stands, the ring\'s reach (2 m) stays off the trapdoor\'s rug, the hearth\'s platform and Bersimon, and ends at the passage\'s mouth', r.trap - 2.0 > 0.6 && r.hearth - 2.0 > 1.6 && r.ber > 2.05 && r.reachZ <= 7.25, r);
await shot('rain');
// a ball outside its sag: it puffs through. Played (a throw at it while it waits), and at its middle through the
// game's own hit test (the ball's entry, main.js ballHitTest), which a played throw may pass under
r = await ev(() => { const G = game, E = G.story.l165f.E; LF.go(3.2, 3.6); LF.until('chase', 8); LF.play(0.5);
  const b = E.state === 'chase' || E.state === 'aim' ? LF.ball() : { r: 'not waiting', state: E.state };
  if (E.state === 'stunned') LF.until('chase', 6);
  const p = E.pos.clone(); p.y += E.hover; const st = E.state, res = G.ballHitTest(p, { hits: new Set(), damage: 1 });
  return { b, direct: { st, res: res?.result, mat: res?.material }, hits: E.hits, toasts: (G.hud.toastLog || []).slice(-4) }; });
check('a ball outside its sag puffs through it: no hit', r.b?.taps && r.direct.st !== 'stunned' && r.direct.res === 'immune' && r.hits === 0 && r.toasts.some((q) => /puffs/.test(q)), r);
// the lightning: fed, not hurt; the lesson's 3 magic once (a cast with nothing in its reach strikes nothing and costs
// nothing: tried again while it waits, three times at most)
r = await ev(() => { const G = game, h = G.hero, E = G.story.l165f.E; LF.go(3.5, 4.0); const w = LF.wheel(['ArrowUp', 'ArrowLeft']); h.mp = h.mpMax;
  const cast = () => { let d = 0, k = 0; for (; k < 3; k++) { LF.until('chase', 8); P.face(E.pos.x, E.pos.z, 1.5); const m0 = h.mp, s0 = E.swell; P.tap('KeyK', 0.05); const fed = E.swell > s0; LF.play(1.2); d = +(m0 - h.mp).toFixed(2); if (fed) break; } return { d, tries: k + 1 }; };
  const a = cast(); const b = cast(); const w2 = LF.wheel(['ArrowUp']); return { w, w2, a, b, hits: E.hits }; });
check('the lightning feeds it (no hit): the first cast costs its 3 magic, the next is given back', r.w === 'lightning' && r.hits === 0 && r.a.d === 3 && r.b.d === 0, r);
// out of the ring once it stops: no life lost, walking (Normal) and running (Athletic); then a ball in its sag shrinks
// it (one a sag). As a player does it: he stands in the open middle facing the open hall (east), the ring follows and
// stops on him, and a quarter second later (his reaction) he walks or runs straight on, the key held, until it strikes.
// (Not by the harness's walk to a point: started from wherever its last walk left him, its route and the time already
// gone in the tell were the run's own, not the fight's: after the merge past v245, 2.07 m and hit)
r = await ev(() => { const G = game, E = G.story.l165f.E, h = G.hero, I = G.input, out = [];
  for (const [how, key] of [['walking', 'F1'], ['running', 'F2']]) {
    LF.go(1.0, 2.0); if (E.state !== 'chase') LF.until('chase', 8);
    if (h.behaviour !== (how === 'walking' ? 'normal' : 'athletic')) P.tap(key);
    const e = LF.W(6.5, 2.0); P.face(e.x, e.z, 3);
    if (E.state !== 'chase') LF.until('chase', 8);
    if (!LF.until('warn', 14)) { out.push({ how, r: 'no warn', st: LF.st() }); continue; }
    const s = E.spot, st0 = +E.stateT.toFixed(2), at0 = LF.loc(h.pos); h.hp = h.maxHp; h.invuln = 0; const hp0 = h.hp;
    for (let t = 0; t < 0.25; t += 1 / 30) G.step(1 / 30);
    I.keys.add('ArrowUp'); let atHit = null;
    for (let t = 0; t < 2.5 && E.state !== 'stunned'; t += 1 / 30) { G.step(1 / 30); if (E.state === 'stunned') atHit = LF.loc(h.pos); }
    I.keys.delete('ArrowUp'); G.step(0.1);
    const d = atHit && +Math.hypot(atHit[0] - s.lx, atHit[1] - s.lz).toFixed(2);
    out.push({ how, beh: h.behaviour, spot: [+s.lx.toFixed(2), +s.lz.toFixed(2)], st0, at0, atHit, d, lost: hp0 - h.hp });
  }
  const b1 = E.state === 'stunned' ? LF.ball() : null, b2 = E.state === 'stunned' ? LF.ball() : null;
  if (h.behaviour !== 'normal') P.tap('F1');
  return { out, lost: out.reduce((a, q) => a + (q.lost ?? 99), 0), b1, b2, hits: E.hits }; });
check('out of the ring once it stops (walking, then running): no life lost', r.lost === 0, r);
check('a ball through it in its sag shrinks it (one hit a sag)', r.b1?.hits === 1 && r.hits === 1, r);
// the draw calls mid-tell, from the same spot as the sulking and switched-off counts (the passage's mouth)
r = await ev(() => { LF.go(3.0, 6.2); const ok = LF.until('warn', 14); return { ok, calls: LF.calls(), st: game.story.l165f.E?.state }; });
DRAW.tell = r.ok ? r.calls : 'no tell: ' + JSON.stringify(r);
await shot('warn-before-walkout');
// walked down the passage: the fight is off, the storm sulks back
r = await ev(() => { LF.go(3.1, 9.5, { maxT: 20 }); LF.play(2.5, true); return { ...LF.st(), kids: LF.kids() }; });
check('walked down the passage: the fight is off, no enemy left, the storm back over the rain-maker', !r.fight && !r.E?.listed && r.mode === 'sulk' && r.room === 'wtent', r);
r = await ev(() => { LF.go(3.0, 2.0); LF.play(8); return LF.kids(); });
check('…and Tim and Lulu back by the rain-maker', r.every((k) => k.present === false || k.at[0] > 2), r);
// (sulking again, later in the same visit: the first count came soon after he came in)
DRAW.sulk2 = await ev(() => { LF.go(3.0, 6.2); LF.play(1); return LF.calls(); });
// a save made mid-fight: the storm sulks again
r = await ev(() => { LF.crank(); LF.play(1); const a = LF.st(); LF.reload(); return { a, b: LF.st() }; });
check('a save made mid-fight loads with the storm sulking, no enemy, nothing beaten', r.a.fight && r.b.room === 'wtent' && !r.b.fight && r.b.mode === 'sulk' && !r.b.E?.listed && !r.b.f.l165_b_cloud && r.b.crank, r);

// a lost fight: the game's Game Over → Retry
r = await ev(() => { const h = game.hero; LF.crank(); LF.go(1.0, 1.4); h.clovers = 0;
  for (let i = 0; i < 2400 && game.state !== 'gameover'; i++) { if (game.state === 'play' && !h.dead) { h.hp = Math.min(h.hp, 1); h.invuln = 0; } if (game.state === 'dialog') game.input.taps.add('KeyE'); game.step(1 / 30); }
  return { state: game.state }; });
check('a lost fight: Game Over', r.state === 'gameover', r);
{ const reloaded = page.waitForEvent('load', { timeout: 300000 }); await page.click('#gameover [data-act="retry"]', { timeout: 60000 }); await reloaded; }
await reboot();
r = await ev(() => { LF.play(1); return { ...LF.st(), max: game.hero.maxHp }; });
check('Retry: in the tent, the storm sulking again, the crank offered, his life full, nothing beaten', r.room === 'wtent' && r.mode === 'sulk' && !r.fight && r.crank && r.hp === r.max && !r.f.l165_b_cloud, r);

// after the Retry (a load straight into the tent): a ball at it while it waits answers as before, no exception
r = await ev(() => { const G = game, L = G.story.l165f; LF.crank(); LF.until('chase', 8); const E = L.E; let res = null, err = null;
  try { const p = E.pos.clone(); p.y += E.hover; res = G.ballHitTest(p, { hits: new Set(), damage: 1 })?.result; } catch (e) { err = String(e); }
  return { st: E.state, res, err, hits: E.hits, fight: L.fight }; });
check('after the Retry: a ball at it while it waits puffs through (no hit, no error)', r.fight && r.st !== 'stunned' && r.res === 'immune' && !r.err && r.hits === 0, r);
// the fight to its end
r = await ev(() => { const L = game.story.l165f, h = game.hero; const log = [];
  for (let k = 0; k < 10 && L.fight; k++) {
    LF.go(1.5 + (k % 2) * 2.5, 2.2); if (!LF.until('warn', 14)) { log.push('no warn'); continue; }
    const s = L.E.spot, away = s.lx > 3 ? -1 : 1; LF.go(s.lx + away * 3.4, s.lz, { run: true, maxT: 1.6 });
    if (!LF.until('stunned', 3)) { log.push('no sag'); continue; }
    const b = LF.ball(); log.push(b);
  }
  return { log, st: LF.st() }; });
check('three balls in its sags: beaten (l165_b_cloud)', r.st.f.l165_b_cloud === true && !r.st.fight && !r.st.E?.listed, r);
r = await ev(() => { LF.play(0.8); const keys = window.SAID.slice(); const mid = LF.st(); P.settle(); window.SAID.length = 0; game.hero.mp = 0; LF.play(0.2); return { keys, mid, st: LF.st(), flask: game.pickups.list.some((p) => p.type === 'flask' && p.loot === 'l165f_flask') }; });
check('it shrinks back into the rain-maker; "Back in your drum." Bersimon: "Look at it…"', r.keys.includes('l165f_tw_won') && r.keys.includes('l165f_ber_after'), r);
check('Bersimon\'s thanks: his refill and a flask (l165_wt2)', r.st.f.l165_wt2 === true && r.flask, r);
r = await ev(() => { LF.play(7); return { ...LF.st(), live: LF.live() }; });
check('the white cloud out again, over the herbs above the cauldron (drizzling), the storm gone, no crank', r.mode === 'after' && r.cloud?.vis && r.cloud.at[0] < -5 && r.cloud.at[1] < -6 && !r.crank && r.live < 12, r);
await ev(() => { LF.go(-3.6, -3.4); LF.play(1); });
await shot('after');
r = await ev(() => { const has = () => game.pickups.list.some((p) => p.type === 'flask' && p.loot === 'l165f_flask'); const pre = has(); LF.out(); LF.enter(); LF.play(1); const s = LF.st(); const flask = !pre ||  game.pickups.list.some((p) => p.type === 'flask' && p.loot === 'l165f_flask'); const a = LF.talk('bersimon'), b = LF.talk('bersimon'), k = LF.talk('l165_tim'); return { s, pre, flask, ber: [...a.keys, ...b.keys], kids: k.keys }; });
check('…his flask, if not yet taken, still on the floor after going out and in', r.flask, { pre: r.pre, flask: r.flask });
check('the tent again: the cloud over the herbs at once, no storm, no crank', r.s.mode === 'after' && r.s.cloud.at.join() === '-5.6,-6.35' && !r.s.crank && !r.s.E?.listed, r.s);
check('…Bersimon on wet herbs (every other talk); Tim and Lulu on it', r.ber.includes('l165f_ber_herbs') && r.kids[0] === 'l165f_tim_after', r);
r = await ev(() => { game.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); return { f: Object.fromEntries(Object.entries(s.flags).filter(([k]) => /^l165_(wt|b_cloud)/.test(k))), killed: (s.killed || []).filter((k) => /l165f/.test(k)) }; });
check('the save holds only l165_wt1, l165_wt2 and l165_b_cloud of it', Object.keys(r.f).sort().join() === 'l165_b_cloud,l165_wt1,l165_wt2' && r.killed.length === 0, r);
// chapter 10: Bersimon at the fortress shelter: no crank, even unbeaten
r = await ev(() => { delete game.flags.l165_b_cloud; LF.out(); const c = LF.to('throttle'); const e = LF.enter(); LF.play(1); return { c, e, st: LF.st() }; });
check('chapter 10 (throttle): the storm sulks, but there is no crank to turn (Bersimon away)', r.c.chapter === 'throttle' && r.st.room === 'wtent' && !r.st.crank && !r.st.fight, r);
await browser.close();

// ---------------------------------------------------------------- ?life165f=old
({ browser, page } = await launch());
await boot('&life165f=old');
await ev(CH1);
await ev(CH);
r = await ev(() => { game.weapons.arms.lightning = true; LF.to('steam'); LF.enter(); LF.play(1); return { ch: game.story.cur?.key, on: game.story.l165f.on, a: game.story.l165.on, ...LF.st() }; });
check('?life165f=old: chapter 5, B5 off (phase A on): the white cloud over the rain-maker, no storm, no crank', r.ch === 'steam' && !r.on && r.a && r.cloud?.vis && r.cloud.at.join() === '4.3,4.3' && r.mode === 'none' && !r.crank, r);
DRAW.off = await ev(() => { LF.go(3.0, 6.2); LF.play(1); return LF.calls(); });
DRAW.off2 = await ev(() => { LF.play(20); LF.go(3.0, 6.2); LF.play(1); return LF.calls(); });
r = await ev(() => LF.talk('bersimon'));
check('?life165f=old: Bersimon has none of its lines', !r.keys.some((k) => /^l165f_/.test(k)), r);
r = await ev(() => LF.loadInside());
check('?life165f=old: a save made inside the tent loads on its floor, and its door lets him out', r.room === 'wtent' && r.on && !r.enemy && r.out === 'citadel', r);
await browser.close();

// ---------------------------------------------------------------- ?life165=old (all of LIFE-165 off: this too)
({ browser, page } = await launch());
await boot('&life165=old');
await ev(CH1);
await ev(CH);
r = await ev(() => { game.weapons.arms.lightning = true; LF.to('steam'); LF.enter(); LF.play(1); return { on: game.story.l165f.on, ...LF.st(), t: LF.talk('bersimon') }; });
check('?life165=old: B5 off too: the white cloud, no storm, no crank, none of its lines', !r.on && r.cloud?.vis && r.mode === 'none' && !r.crank && !r.t.keys.some((k) => /^l165f_/.test(k)), r);
await browser.close();
console.log('draw calls in the tent (the passage mouth, facing north):', JSON.stringify(DRAW));
done();
