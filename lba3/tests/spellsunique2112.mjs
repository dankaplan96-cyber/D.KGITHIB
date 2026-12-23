// SPELLS-UNIQUE-2112 (registry row 406; src/game/spellsunique.js): each spell's own look, sound, pose and use.
//   Chapter 4: the dig's three crystal-shelled mites hold the head of the last ramp, their nest solid across it. A ball
//   bounces off them (a ping, a spark, a line the first time); he can't get down past them by any way round; the
//   lightning (a forked bolt from his raised hand, its own pose) chains through and kills them; the nest falls in and
//   the ramp is free. The five discs sit centred on their pillars' front faces, toward the ramp's foot; a throw at a
//   warm disc is answered by that disc (DISCAIM-2012).
//   The ward: its shell while it lasts, half the damage, and an ice mite's slide breaks on it (chapter 6).
//   The gust: its streaks and leaves while it blows; the ball at the shelter's straw and fan says why not; the gust
//   puts the straw out and turns the fan (chapter 10).
//   ?spellsunique=old: the game as before (no shells, no nest, the old bolt, ward and gust, the discs as they were).
// ISO (logged): chapters and their steps before ours are reached by setting their flags (as tests/spells613.mjs does);
// walking, throwing, casting, the inventory are by input (P harness). Draw calls: renderer.info on one frame with each
// effect shown and hidden. Pictures: SU_PICS (default the scratchpad's spells/). Evidence: automated runtime only
// (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
const { check, done } = checker();
let { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
const iso = (s) => console.log('ISO  ' + s);
const log = (...a) => console.log(...a);
const PICS = process.env.SU_PICS || 'captures/spellsunique2112/';
mkdirSync(PICS, { recursive: true });
const shot = async (n) => { await ev(() => game.renderer.render()); await page.screenshot({ path: PICS + n, timeout: 180000, type: n.endsWith('.jpg') ? 'jpeg' : 'png', ...(n.endsWith('.jpg') ? { quality: 88 } : {}) }); };
const PART = process.env.PART || '';

const helpers = () => ev(() => {
  window._said = [];
  if (!game._sus) { const s0 = game.say.bind(game); game.say = (n, l, ...r) => { window._said.push(...[].concat(l)); return s0(n, l, ...r); }; game._sus = true; }
  window._toasts = [];
  if (!game.hud._sut) { const t0 = game.hud.toast.bind(game.hud); game.hud.toast = (k, v, ms) => { window._toasts.push(k); return t0(k, v, ms); }; game.hud._sut = true; }
  window.T = {
    stage(key, flags, more) {
      const G = game, f = G.flags, i = G.story.chapters.findIndex((c) => c.key === key);
      f.chapter = i; f.chapterKey = key; Object.assign(f, flags); more?.(G);
      G.hud.toastEl?.replaceChildren(); G.story.applyFlags(); G.updateObjective(); G.step(0.2);
    },
    stand(x, z, tx, tz) { const G = game, h = G.hero; h.pos.set(x, G.physics.groundAt(x, z, h.pos.y + 3), z); h.vel?.set?.(0, 0, 0); h.angle = Math.atan2(tx - x, tz - z); G.step(0.3); },
    face(tx, tz) { const h = game.hero; h.angle = Math.atan2(tx - h.pos.x, tz - h.pos.z); game.step(0.05); },
    // the swap key until w is in hand
    cast() { const c = game.hero.combat; c.shotCool = 0; P.tap('KeyK', 0.05); },
    take(w) { const c = game.hero.combat; for (let i = 0; i < 18 && c.weapon !== w; i++) P.tap('KeyR', 0.12); return c.weapon; },
    // a draw-call count of one frame with the objects shown, then hidden (the same frame otherwise)
    calls(objs) { const G = game, R = G.renderer.renderer || G.renderer.r || G.renderer, inf = R.info; const vis = objs.map((o) => o.visible);
      const one = () => { inf.reset?.(); const ar = inf.autoReset; inf.autoReset = false; inf.reset(); G.renderer.render(); const n = inf.render.calls; inf.autoReset = ar; return n; };
      const on = one(); objs.forEach((o) => { o.visible = false; }); const off = one(); objs.forEach((o, i) => { o.visible = vis[i]; }); return { on, off, delta: on - off }; },
  };
});
const base = { prologueDone: true, intro: true, opening: true, c1_started: true, c1_done: true, c2_done: true, exp: 1 };
const C4 = { c4_started: true, c4_pumpTask: true, c4_pump: true, c4_trust: true, c4_rope: true, c4_ilka: true, c4_notebook: true, dt_v: 1, dt_hail: true, dt_cut: true, dt_second: true, dt_again: true, dt_strip: true };
const C6 = { c6_started: true, c6_bridge: true, c6_lhar: true, c6_yorna: true, c6_needFuse: true, c6_kiteAsk: true, c6_kite: true, c6_fuse: true, ps_v: 1, c6_heat: true, c6_thawed: true, c6_liftReady: true, c6_sword: true, c6_rope: true, ps_lamps: true, sp_c6ward: true };
const C10 = { og_started: true, og_home: true, og_arrived: true, og_room: true, og_bleed: 3, og_steady: true };

// ---- chapter 4 at the dig's gate, the code entered by the keypad (the lightning already his: the gate scene's errand is
//      tests/spells613.mjs's), then down the terraces by input
const toDig = async (query) => {
  await open(page, '?nocine&closeup613w1=old' + query); await menu(page, 'new'); await helpers();   // (ISO: the keypad as a menu, as tests/chapter4.mjs; its close-up: tests/closeup613w1.mjs)
  return ev(([b, c4]) => {
    const G = game, f = G.flags; P.settle(); Object.assign(f, b); G.hero.hasBall = true; G.hero.mp = G.hero.mpMax;   // (ISO: his magic full, as after Bersimon's errand)
    G.regions.ensure('desert', 'test'); T.stage('dig', c4, (G) => { G.hero.arms.lightning = true; });
    const gate = G.rooms.desert.dig.gate; G.enterRoom('desert', { x: gate.x - 2, z: gate.z + 1.5 }, true); P.settle();
    P.use(gate.x, gate.z, { kind: 'c4gate' }); const kp = G.state === 'shop'; const r = kp ? P.menuPick(1) : null; G.step(0.5); P.settle();
    return { kp, open: !!f.c4_digOpen, r: r?.r };
  }, [base, C4]);
};

if (PART !== 'old') {
try {
// ================================================================ chapter 4: the nest
const g0 = await toDig('');
check('ch4: the keypad opens the dig (USE, the code) with the lightning his', g0.kp && g0.open, g0);
const n0 = await ev(() => { const G = game, D = G.rooms.desert.dig, N = D.nest; G.story.refreshCast(); G.step(0.3);
  const m = G.enemies.filter((e) => /^dmite\d$/.test(e.id)); return { nest: !!N, up: N?.up, vis: N?.crust.visible, mites: m.map((e) => ({ id: e.id, shell: !!e.shelled, present: e.present, alive: e.alive, home: +Math.hypot(e.home.x - N.x, e.home.z - N.z).toFixed(1), shellMesh: !!e.shellM?.visible })), obj: document.querySelector('#objective')?.textContent || '' }; });
check('ch4: three crystal-shelled mites on the terrace before their nest across the last ramp; the objective says so', n0.nest && n0.up && n0.vis && n0.mites.length === 3 && n0.mites.every((m) => m.shell && m.shellMesh && m.alive && m.home < 3) && /crystal mites/i.test(n0.obj), n0);
const n0c = await ev(() => { const G = game, D = G.rooms.desert.dig, N = D.nest, h = G.hero, m = G.enemies.filter((e) => /^dmite\d$/.test(e.id));
  T.stand(N.x + (N.x - D.x) * 0.25, N.z + (N.z - D.z) * 0.25, N.x, N.z); return { nest: T.calls([N.crust]), shells: T.calls(m.map((e) => e.shellM)) }; });
log('draw calls, the nest (crust, with its shadow) and the three shells, on one frame:', JSON.stringify(n0c));

// walk round the rim and the terraces to the second terrace, a little before the nest (by input)
const w0 = await ev(() => { const G = game, D = G.rooms.desert.dig, N = D.nest, h = G.hero; _said.length = 0;
  const a = Math.atan2(N.z - D.z, N.x - D.x), ra = a - 0.75, x = D.x + Math.cos(ra) * 10.6, z = D.z + Math.sin(ra) * 10.6;
  h.invuln = 0; let r; for (let k = 0; k < 3 && Math.hypot(h.pos.x - x, h.pos.z - z) > 0.9; k++) { r = P.go(x, z, { tol: 0.8, maxT: 200, fight: false }); P.settle(); }   // (a line on the way: read, then on)
  return { r: r.r, y: +(h.pos.y - D.bottomY).toFixed(2), d: +Math.hypot(h.pos.x - N.x, h.pos.z - N.z).toFixed(1), said: _said.slice() }; });
check('ch4: down the first ramps to the second terrace on foot (WALK), the nest ahead', w0.y > 1.2 && w0.y < 2.0 && w0.d < 9, w0);

// the ball: it bounces off
const b1 = await ev(() => { const G = game, h = G.hero, c = h.combat; c.equip('ball'); G.step(0.1); _said.length = 0;
  const m = G.enemies.find((e) => e.id === 'dmite1'), N = G.rooms.desert.dig.nest; const hp0 = m.hp;
  P.go(m.pos.x + (h.pos.x - m.pos.x) * 0.5, m.pos.z + (h.pos.z - m.pos.z) * 0.5, { tol: 1.2, maxT: 20, fight: false, stopWhen: () => Math.hypot(m.pos.x - h.pos.x, m.pos.z - h.pos.z) < 5.5 });
  P.face(m.pos.x, m.pos.z, 1.5); h.invuln = 99;   // (ISO: no bite while the ball is watched)
  // (the shell hits of all three: the throw is aimed by the game and may take the one beside it)
  const MS = G.enemies.filter((e) => /^dmite\d$/.test(e.id)), SH = () => MS.reduce((n, e) => n + (e.shellHits || 0), 0); window._SH = SH;
  const sh0 = SH(), hps0 = MS.map((e) => e.hp); let bounced = null, throws = 0;
  for (let k = 0; k < 3 && SH() === sh0; k++) {   // (a mite on the move may be missed: thrown again, as a player would)
    if (k) { for (let w = 0; w < 120 && G.ball.state !== 'idle'; w++) G.step(1 / 30); const d = h.distTo(m); if (d < 3 || d > 6) P.go(m.pos.x + (h.pos.x - m.pos.x) / d * 4.2, m.pos.z + (h.pos.z - m.pos.z) / d * 4.2, { tol: 0.6, maxT: 6, fight: false }); P.face(m.pos.x, m.pos.z, 1.5); }
    P.tap('KeyF', 0.05); throws++;
    for (let i = 0; i < 50 && SH() === sh0; i++) G.step(1 / 30); }
  const hit = MS.find((e) => (e.shellHits || 0) > 0) || m;
  G.step(1 / 30); const v = G.ball.vel, toM = { x: hit.pos.x - G.ball.pos.x, z: hit.pos.z - G.ball.pos.z };
  bounced = { state: G.ball.state, away: v.x * toM.x + v.z * toM.z < 0, v: [v.x, v.y, v.z].map((q) => +q.toFixed(2)), toM: [toM.x, toM.z].map((q) => +q.toFixed(2)), hit: hit.id, hits: MS.map((e) => e.shellHits || 0) };
  window._m = m; return { hp: MS.every((e, i) => e.hp === hps0[i]), alive: MS.every((e) => e.alive), hits: SH() - sh0, throws, bounced, d: +Math.hypot(m.pos.x - h.pos.x, m.pos.z - h.pos.z).toFixed(1) }; });
await shot('ball-bounce.jpg');
const b1b = await ev(() => { const G = game; for (let i = 0; i < 30; i++) G.step(0.05); P.settle(); return { said: _said.slice(), toast: _toasts.includes('sp_c4_toast_mites') }; });
check('ch4: the ball (THROW, F) bounces off a shelled mite: unhurt, the ball flies back off it; the line once', b1.hp && b1.alive && b1.hits >= 1 && b1.bounced.away && b1.bounced.state !== 'idle' && b1b.said.includes('The ball just bounces off the crystal.'), { b1, b1b });
const b2 = await ev(() => { const G = game, h = G.hero, m = window._m, SH = window._SH; _said.length = 0; const hp0 = m.hp, sh0 = SH(); for (let w = 0; w < 120 && G.ball.state !== 'idle'; w++) G.step(1 / 30);
  const tries = [];
  for (let k = 0; k < 3 && SH() === sh0; k++) {   // (from 3-5 m: a mite at his feet is under the throw)
    const d = Math.hypot(h.pos.x - m.pos.x, h.pos.z - m.pos.z); if (d < 3) { m.coolT = 2; P.go(m.pos.x + (h.pos.x - m.pos.x) / d * 4.5, m.pos.z + (h.pos.z - m.pos.z) / d * 4.5, { tol: 0.6, maxT: 6, fight: false }); }
    for (let w = 0; w < 120 && G.ball.state !== 'idle'; w++) G.step(1 / 30);
    P.face(m.pos.x, m.pos.z, 1.5); P.tap('KeyF', 0.05); for (let i = 0; i < 40 && SH() === sh0; i++) G.step(1 / 30);
    tries.push(+Math.hypot(h.pos.x - m.pos.x, h.pos.z - m.pos.z).toFixed(1)); }
  for (let i = 0; i < 20; i++) G.step(0.05); P.settle();
  return { hp: m.hp === hp0, again: SH() > sh0, tries, said: _said.slice() }; });
check('ch4: a second throw bounces too, without the line again', b2.hp && b2.again && !b2.said.includes('The ball just bounces off the crystal.'), b2);

// a guard that chased him to the end of its ground goes home before it minds him again (ISO: he stands in its view just past it)
const gh = await ev(() => { const G = game, h = G.hero, m = G.enemies.find((e) => /^dmite/.test(e.id) && e.alive && e.shelled), was = { x: h.pos.x, y: h.pos.y, z: h.pos.z }, inv = h.invuln, play = G.audio.play; let alerts = 0, near = 99;
  const a = Math.atan2(h.pos.x - m.home.x, h.pos.z - m.home.z), r = m.def.guard.r, at = (k) => ({ x: m.home.x + Math.sin(a) * k, z: m.home.z + Math.cos(a) * k });
  G.audio.play = function (n, ...q) { if (n === 'alert') alerts++; return play.call(this, n, ...q); };
  const e0 = at(r + 0.3), h0 = at(r + 2.2); m.pos.x = e0.x; m.pos.z = e0.z; m.state = 'chase'; m.stateT = 0; m.coolT = 0;
  for (let i = 0; i < 120; i++) { h.invuln = 9; h.pos.x = h0.x; h.pos.z = h0.z; h.pos.y = was.y; h.vy = 0; G.step(1 / 30); near = Math.min(near, Math.hypot(m.pos.x - m.home.x, m.pos.z - m.home.z)); }
  G.audio.play = play; h.pos.set(was.x, was.y, was.z); h.invuln = inv; G.step(0.1); return { alerts, near: +near.toFixed(2), r, state: m.state }; });
check('ch4: a shelled guard past the end of its ground walks home (inside half of it) and does not take him up anew every frame', gh.near < gh.r * 0.5 && gh.alerts <= 3, gh);

// no way down past the nest while they live: the ramp's middle, both its edges, a jump at the crust, and the lip of the
// terrace all round the ring (by input: walking with Up held toward the bottom, a jump with Space)
const k1 = await ev(() => { const G = game, D = G.rooms.desert.dig, N = D.nest, h = G.hero; h.invuln = 999; for (const e of G.enemies) if (/^dmite/.test(e.id)) e.present = false;   // (ISO: the mites set aside, so only the ground answers)
  const a0 = Math.atan2(N.z - D.z, N.x - D.x), tries = [], low = () => h.pos.y < D.bottomY + 0.9 || Math.hypot(h.pos.x - D.x, h.pos.z - D.z) < 8.5;
  const push = (ang, r0, jump) => {
    const x = D.x + Math.cos(ang) * r0, z = D.z + Math.sin(ang) * r0; T.stand(x, z, D.x, D.z);
    if (jump && h.behaviour !== 'athletic') P.tap('F2', 0.05); else if (!jump && h.behaviour !== 'normal') P.tap('F1', 0.05);
    const y0 = h.pos.y; P.release(); G.input.keys.add('ArrowUp');
    for (let i = 0; i < 90; i++) { if (jump && i % 15 === 4) { G.input.keys.add('Space'); G.input.taps.add('Space'); } else G.input.keys.delete('Space'); T.face(D.x, D.z); G.step(1 / 30); }
    P.release(); G.step(0.6);
    tries.push({ a: +(ang - a0).toFixed(2), r0, jump: !!jump, y0: +(y0 - D.bottomY).toFixed(2), y: +(h.pos.y - D.bottomY).toFixed(2), r: +Math.hypot(h.pos.x - D.x, h.pos.z - D.z).toFixed(2), down: low() });
  };
  for (const d of [0, -0.3, 0.3, -0.36, 0.36, -0.4, 0.4, -0.44, 0.44, -0.48, 0.48]) push(a0 + d, 10.4, false);
  push(a0, 10.4, true); push(a0 - 0.33, 10.4, true); push(a0 + 0.33, 10.4, true); push(a0 - 0.44, 10.4, true); push(a0 + 0.44, 10.4, true);
  for (let k = 0; k < 16; k++) { const ang = a0 + 0.5 + k * (Math.PI * 2 - 1) / 15; push(ang, 9.6, k % 3 === 0); }
  if (h.behaviour !== 'normal') P.tap('F1', 0.05); for (const e of G.enemies) if (/^dmite/.test(e.id)) e.present = true;
  return { tries, any: tries.filter((t) => t.down) };
});
log('k1', JSON.stringify(k1.tries));
check('ch4: while the mites live there is no way down to the dig\'s floor (WALK, JUMP: the ramp, its edges, the crust, the terrace\'s lip all round)', k1.any.length === 0 && k1.tries.every((t) => t.y0 > 1.2), k1.any);

// NESTMAGIC-2312 (row 447): out of magic with the nest up: the step, the star, the toast and the Hint are Ilka at the rim; on
// foot to her and her water; then the mites again. And with some magic left she fills it up all the same
const nm = await ev(() => { const G = game, h = G.hero, sp = G.story.sp613, obj = () => document.querySelector('#objective')?.textContent || '', il = P.npc('ilka'); h.invuln = 999; _said.length = 0; _toasts.length = 0;
  const star = () => { const s = sp.markers(); return s && s.length === 1 ? +Math.hypot(s[0].x - il.pos.x, s[0].z - il.pos.z).toFixed(1) : null; };
  const o0 = obj(), N = G.rooms.desert.dig.nest, onNest = () => { const s = sp.markers(); return s?.length === 1 && Math.hypot(s[0].x - N.x, s[0].z - N.z) < 1; }, star0 = onNest(); h.mp = 2; G.step(0.5); const early = obj(); for (let i = 0; i < 35; i++) G.step(0.1); const dry = { obj: obj(), star: star(), toasts: _toasts.slice(), hint: sp.hint()?.id };
  const t0 = G.time, r = P.talk('ilka'); P.settle(); G.step(0.3); const after = { r: r?.r ?? r, t: +(G.time - t0).toFixed(1), mp: h.mp, max: h.mpMax, obj: obj(), nest: onNest(), hint: sp.hint()?.id, said: _said.slice() };
  h.mp = 4; for (let i = 0; i < 35; i++) G.step(0.1); const some = obj(); P.talk('ilka'); P.settle(); return { o0, star0, early, dry, after, some, mp4: h.mp, il: il.present }; });
check('ch4: out of magic before the nest: the step, its star, a toast and the Hint send him to Ilka at the rim', /crystal mites/i.test(nm.o0) && nm.star0 && nm.early === nm.o0 && /Ilka/.test(nm.dry.obj) && nm.dry.star === 0 && nm.dry.toasts.filter((k) => k === 'su_c4_mp_toast').length === 1 && nm.dry.hint === 'su:c4mp', nm);
check('ch4: on foot up to her (WALK, TALK): his magic full, her line, the mites the step again; with some left she fills it too', nm.after.mp === nm.after.max && nm.after.said.some((l) => /Crystal water/.test(l)) && /crystal mites/i.test(nm.after.obj) && nm.after.nest && nm.after.hint === 'su:c4nest' && /crystal mites/i.test(nm.some) && nm.mp4 === nm.after.max, nm);

// the lightning: the bolt from his raised hand, chained through them
const l1 = await ev(() => { const G = game, D = G.rooms.desert.dig, N = D.nest, h = G.hero; h.invuln = 99; _said.length = 0;
  const a0 = Math.atan2(N.z - D.z, N.x - D.x), x = D.x + Math.cos(a0 - 0.55) * 10.7, z = D.z + Math.sin(a0 - 0.55) * 10.7; T.stand(x, z, N.x, N.z);
  const w = T.take('lightning'); const mites = G.enemies.filter((e) => /^dmite\d$/.test(e.id)); const m = mites.find((e) => e.alive);
  P.face(m.pos.x, m.pos.z, 1.5); const mp0 = h.mp; T.cast(); G.step(0.04);
  const B = G.weapons.bolt; return { w, mp: +(mp0 - h.mp).toFixed(1), chain: G.weapons.lastChain, anim: h.rig.anim, bolt: !!B?.showing, legs: B?.stats.legs, segs: B?.stats.segs, flash: document.getElementById('su-flash')?.style.opacity, dead: mites.filter((e) => !e.alive).length }; });
await shot('lightning.jpg');
const l1c = await ev(() => { const B = game.weapons.bolt; return T.calls([B.core.mesh, B.glow.mesh, B.flash]); });
const l1b = await ev(() => { const G = game, h = G.hero, mites = G.enemies.filter((e) => /^dmite\d$/.test(e.id)); let casts = 1;
  const mp = [];
  for (let k = 0; k < 4 && mites.some((e) => e.alive); k++) { for (let w = 0; w < 60 && h.combat.shotCool > 0; w++) G.step(1 / 30); const m = mites.find((e) => e.alive);
    if (h.distTo(m) > 7) P.go(m.pos.x, m.pos.z, { tol: 5, maxT: 8, fight: false });   // (within the bolt's reach, 11 m, and its aim)
    if (h.mp < 3) { P.talk('ilka'); P.settle(); mp.push('ilka'); if (h.distTo(m) > 7) P.go(m.pos.x, m.pos.z, { tol: 5, maxT: 30, fight: false }); }   // (out of magic: Ilka at the rim tops it up)
    P.face(m.pos.x, m.pos.z, 1.5); T.cast(); casts++; }
  for (let i = 0; i < 30; i++) G.step(0.1); P.settle();
  const N = G.rooms.desert.dig.nest; return { casts, mp, dead: mites.filter((e) => !e.alive).length, clear: !!G.flags.sp_c4clear, up: N.up, vis: N.crust.visible, said: _said.slice(), obj: document.querySelector('#objective')?.textContent || '' }; });
check('ch4: the lightning (SWAP to it, ATTACK) in its own pose, from his raised hand, jumps through the mites; a flash', l1.w === 'lightning' && l1.anim === 'castBolt' && l1.bolt && l1.chain >= 2 && l1.legs >= 2 && l1.mp === 3 && l1.dead >= 2, l1);
log('the lightning at the three: casts and top-ups at Ilka', JSON.stringify({ casts: l1b.casts, mp: l1b.mp }));
check('ch4: the three dead (lightning only), the nest falls in and the line says the way is open', l1b.dead === 3 && l1b.clear && !l1b.up && !l1b.vis && l1b.said.some((l) => /way down is open/.test(l)), l1b);
log('draw calls, the lightning\'s bolt (core, glow, flashes) on one frame:', JSON.stringify(l1c));
check('draw calls measured with the bolt showing (more than 0)', l1c.delta > 0, l1c);

// the ramp free: down to the floor on foot
const r1 = await ev(() => { const G = game, D = G.rooms.desert.dig, h = G.hero; h.invuln = 0; _said.length = 0; let r;
  for (let k = 0; k < 3 && Math.abs(h.pos.y - D.bottomY) > 0.8; k++) { r = P.go(D.crack.x + (D.x - D.crack.x) * 0.3, D.crack.z + (D.z - D.crack.z) * 0.3, { tol: 0.8, maxT: 80 }); P.settle(); }
  return { r: r?.r, y: +(h.pos.y - D.bottomY).toFixed(2), crack: !!G.flags.c4_crack, said: _said.slice() }; });
check('ch4: the ramp is free: down to the floor on foot (WALK); the warm crack remarked on', Math.abs(r1.y) < 0.8 && r1.crack, r1);

// the discs: on their pillars' fronts, toward the ramp's foot; a throw at each warm disc answered by it
// (the ramp's foot: 6.6 m out from the middle along the last ramp, which runs 0.5 rad past the crack, desert.js)
const dz = await ev(() => { const G = game, D = G.rooms.desert.dig, h = G.hero, fa = Math.atan2(D.crack.z - D.z, D.crack.x - D.x) + 0.5;
  const at = (r) => ({ x: D.x + Math.cos(fa) * r, z: D.z + Math.sin(fa) * r });
  const all = [...D.seals.map((s, i) => ({ k: 'seal' + i, s })), ...D.cold.map((s, i) => ({ k: 'cold' + i, s }))];
  const pil = all.map(({ k, s }) => ({ k, x: s.x - s.face.x * 0.56, z: s.z - s.face.z * 0.56 }));
  // (a line of sight in plan: from a point to the disc, clear of every other pillar by more than its half-width)
  const clear = (P, s, k) => { let m = 99; for (const q of pil) { if (q.k === k) continue; const vx = s.x - P.x, vz = s.z - P.z, L = vx * vx + vz * vz, t = Math.max(0, Math.min(1, ((q.x - P.x) * vx + (q.z - P.z) * vz) / L)); m = Math.min(m, Math.hypot(P.x + vx * t - q.x, P.z + vz * t - q.z)); } return +m.toFixed(2); };
  const S = all.map(({ k, s }) => { const F = at(6.6), v = { x: F.x - s.x, z: F.z - s.z }, l = Math.hypot(v.x, v.z);
    return { k, face: +(s.face.x * v.x / l + s.face.z * v.z / l).toFixed(2), fromFoot: clear(F, s, k), fromRamp: clear(at(9.2), s, k) }; });
  // (Ilka's sample niche by the warm crack, story/kit2b.js: clear of the bottom wall's shoring (posts at 7.55 m) and of the pillars)
  const Nn = G.story.kit2b?.niche, niche = Nn ? { r: +Math.hypot(Nn.x - D.x, Nn.z - D.z).toFixed(2), pillar: +Math.min(...pil.map((q) => Math.hypot(q.x - Nn.x, q.z - Nn.z))).toFixed(2) } : null;
  const r = P.go(at(6.0).x, at(6.0).z, { tol: 0.8 }); P.settle(); return { r: r.r, S, niche, bottom: !!G.flags.c4_bottom }; });
await ev(() => { const G = game, D = G.rooms.desert.dig, fa = Math.atan2(D.crack.z - D.z, D.crack.x - D.x) + 0.5, x = D.x + Math.cos(fa) * 8.4, z = D.z + Math.sin(fa) * 8.4; for (const e of G.enemies) e.present = false; T.stand(x, z, D.x, D.z); G.step(1.5); });
await shot('discs-after.jpg');
check('ch4: every disc faces the ramp\'s foot, and each is in plain view from the foot and from the ramp (no pillar in front of it)', dz.S.every((s) => s.face > 0.97 && s.fromFoot > 0.75 && s.fromRamp > 0.75), dz);
check('ch4: Ilka\'s niche by the crack stands clear of the shoring and of the pillars', !dz.niche || (dz.niche.r < 6.3 && dz.niche.pillar > 1.3), dz.niche);
const ds = await ev(() => { const G = game, D = G.rooms.desert.dig, h = G.hero, f = G.flags; const out = []; for (const e of G.enemies) if (/^dmite/.test(e.id)) e.present = false;
  const name = (t) => !t ? null : t.pos ? 'enemy' : t.seal != null ? 'seal' + t.seal : t.cold != null ? 'cold' + t.cold : 'other';
  for (let i = 0; i < 3; i++) { const s = D.seals[i]; if (f['c4_seal' + i]) { out.push({ i, already: true }); continue; }
    const o = { i, tries: [] };
    for (const r of [2.6, 3.4]) { if (f['c4_seal' + i]) break;
      const x = s.x + s.face.x * r, z = s.z + s.face.z * r; P.go(x, z, { tol: 0.4, maxT: 30, fight: false }); P.settle(); P.face(s.x, s.z, 1.5);
      for (let w = 0; w < 120 && G.ball.state !== 'idle'; w++) G.step(1 / 30);
      const TG = (G.room?.ballTargets || D.ballTargets || []).find((t) => t.seal === i), done0 = TG?.done; const cold0 = f.c4_coldHits || 0; G.ball.aimT = undefined; const hl = []; G.ballHitTest = function (pp, b) { const rr = Object.getPrototypeOf(this).ballHitTest.call(this, pp, b); const dd = Math.hypot(pp.x - s.x, pp.y - s.y, pp.z - s.z); if (dd < 1.3 && hl.length < 12) hl.push([+dd.toFixed(2), +((pp.x - s.x) * s.face.x + (pp.z - s.z) * s.face.z).toFixed(2), rr ? (rr.result || 'y') : 0, G.ball.state, G.ball.aimT === TG, !!TG?.done, G.room?.id, G.story.cur?.key]); return rr; };
      P.tap('KeyF', 0.05); let minD = 99, aim = null, dot = null, st = [];
      for (let w = 0; w < 60; w++) { G.step(1 / 30); if (aim == null && G.ball.aimT !== undefined) aim = name(G.ball.aimT); if (!st.length || st[st.length - 1] !== G.ball.state) st.push(G.ball.state); if (G.ball.state === 'fly') { const dd = Math.hypot(G.ball.pos.x - s.x, G.ball.pos.y - s.y, G.ball.pos.z - s.z); if (dd < minD) { minD = dd; dot = +((G.ball.pos.x - s.x) * s.face.x + (G.ball.pos.z - s.z) * s.face.z).toFixed(2); } } }
      delete G.ballHitTest; P.settle(); o.tries.push({ r, at: [+(h.pos.x - x).toFixed(2), +(h.pos.z - z).toFixed(2)], aim, minD: +minD.toFixed(2), dot, done0, tgr: TG?.r, st: st.join('>'), hl, on: !!f['c4_seal' + i], cold: (f.c4_coldHits || 0) - cold0 }); }
    o.on = !!f['c4_seal' + i]; o.cold = o.tries.reduce((n, t) => n + t.cold, 0); out.push(o); }
  return { out, seals3: !!f.c4_seals3 }; });
check('ch4: a throw at each warm disc from before its face (THROW) opens that disc, never a cold one (DISCAIM)', ds.out.every((o) => o.already || (o.on && o.cold === 0)) && ds.seals3, ds);

} catch (e) { check('ch4: the section ran to its end', false, String(e?.stack || e).slice(0, 900)); }

try {
// ================================================================ the ward (chapter 6, the ice mites)
iso('chapter 6 staged after the winch\'s first trip (as tests/spells613.mjs): the ward his, the ice mites out of the gorge');
const p1 = await ev(([c6]) => { const G = game, f = G.flags, h = G.hero; G.regions.ensure('hamalayi', 'test'); h.hasSword = true; T.stage('pass', c6, (G) => { G.hero.arms.protect = true; });
  f.c6_trip1 = true; G.story.refreshCast(); const L = G.rooms.hamalayi.lift; G.enterRoom('hamalayi', { x: L.winch.x + 2, z: L.winch.z + 2 }, true); P.settle(); for (let i = 0; i < 10; i++) G.step(0.1); P.settle();
  const ms = G.enemies.filter((e) => /^imite/.test(e.def?.id || '') && e.present && e.alive); return { n: ms.length, at: ms.map((e) => +e.distTo(h).toFixed(1)) }; }, [C6]);
const p2 = await ev(() => { const G = game, h = G.hero; h.mp = h.mpMax; const mp0 = h.mp; h.hp = h.maxHp;
  P.tap('KeyI', 0.1); const items = G.inventory.items(), i = items.findIndex((x) => x.id === 'protect'), n = items.length, cur = G.inventory.sel ?? 0;
  for (let k = 0; k < (i - cur + n) % n; k++) P.tap('ArrowRight', 0.05); P.tap('KeyE', 0.1); P.settle(); G.step(0.05);
  const anim = h.rig.anim; G.step(0.4); const S = G.gadgets.shell;
  return { on: G.gadgets.protectT > 0, mp: +(mp0 - h.mp).toFixed(1), anim, vis: S.visible, shader: S.material.type, k: +S.material.uniforms?.uK.value.toFixed(2) }; });
const ms = await ev(() => { const G = game, h = G.hero, m = G.enemies.find((e) => /^imite/.test(e.def?.id || '') && e.present && e.alive); if (m) { const a = 0.6; T.stand(m.pos.x - Math.sin(a) * 3, m.pos.z - Math.cos(a) * 3, m.pos.x, m.pos.z); } G.step(0.4); return !!m; });
await shot('protect.jpg');
const p2c = await ev(() => T.calls([game.gadgets.shell]));
check('the ward cast (INVENTORY, E): its own pose, a faceted shell round him, 3 magic', p2.on && p2.mp === 3 && p2.anim === 'castWard' && p2.vis && p2.shader === 'ShaderMaterial' && p2.k > 0.5, p2);
log('draw calls, the ward\'s shell on one frame:', JSON.stringify(p2c));
check('draw calls measured with the shell showing (more than 0)', p2c.delta > 0, p2c);
iso('the ward halves damage: one blow of 2 with it and one without (hero.damage, the one entry every enemy uses)');
const p3 = await ev(() => { const G = game, h = G.hero, from = { x: h.pos.x + 1, y: h.pos.y, z: h.pos.z }; h.hp = h.maxHp; h.invuln = 0; const a0 = h.hp; h.damage(2, from); const withW = a0 - h.hp;
  const keep = G.gadgets.protectT; G.gadgets.protectT = 0; h.invuln = 0; const b0 = h.hp; h.damage(2, from); const without = b0 - h.hp; G.gadgets.protectT = keep; h.invuln = 0; h.hp = h.maxHp; G.step(1.5); return { withW, without }; });
check('the ward halves the damage taken (2 → 1)', p3.withW * 2 === p3.without && p3.without > 0, p3);
const p4 = await ev(() => { const G = game, h = G.hero, f = G.flags; _said.length = 0; let turned = 0, bit = null; const hp0 = h.hp;
  for (let t = 0; t < 40 && !turned; t += 0.1) { if (G.gadgets.protectT < 2) { h.mp = h.mpMax; G.gadgets.use('protect'); }
    const m = G.enemies.find((e) => /^imite/.test(e.def?.id || '') && e.present && e.alive); if (!m) break; if (h.distTo(m) > 6) { P.go(m.pos.x, m.pos.z, { tol: 3.5, maxT: 2, fight: false }); }
    T.face(m.pos.x, m.pos.z); G.step(0.05); turned = G.enemies.reduce((n, e) => n + (e.wardSpun || 0), 0); if (turned) bit = G.enemies.some((e) => e.wardSpun && e.bit); }
  for (let i = 0; i < 20; i++) G.step(0.05); P.settle(); return { turned, bit, hp: h.hp - hp0, line: !!f.su_wardTurn, said: _said.slice() }; });
check('an ice mite\'s frost slide breaks on the ward: it glances off and spins, he is not hurt by it, its next bite is ready again; a line once', p4.turned >= 1 && p4.line && p4.bit === false, p4);

} catch (e) { check('ch6: the section ran to its end', false, String(e?.stack || e).slice(0, 900)); }

try {
// ================================================================ the gust (chapter 10, the straw and the fan)
iso('chapter 10 staged (expanded campaign): the valve room steady; the gust taught (sp_c10learn, as tests/spells613.mjs plays it)');
const q1 = await ev(([c10]) => { const G = game, f = G.flags, h = G.hero; G.gadgets.protectT = 0; G.regions.ensure('citadel', 'test'); T.stage('throttle', { ...c10, sp_c10learn: true }, (G) => { G.hero.arms.wind = true; });
  G.exitRoom({ x: -46, z: -50, a: Math.PI }, true); P.settle(); const F = G.story.sp613.fort; h.mp = h.mpMax; h.combat.equip('ball'); G.step(0.1); _said.length = 0;
  const a = 0.3, x = F.fireAt.x + Math.sin(a) * 3.4, z = F.fireAt.z + Math.cos(a) * 3.4; P.go(x, z, { tol: 0.5 }); P.face(F.fireAt.x, F.fireAt.z, 1.5);
  P.tap('KeyF', 0.05); for (let i = 0; i < 40; i++) G.step(0.05); P.settle();
  return { fire: !!f.sp_c10fire, said: _said.slice(), told: !!f.su_c10ballFire }; }, [C10]);
check('ch10: the ball at the smouldering straw (THROW) only scatters sparks; the line says it needs blowing out', !q1.fire && q1.told && q1.said.some((l) => /blowing out/.test(l)), q1);
const q2 = await ev(() => { const G = game, f = G.flags, h = G.hero, F = G.story.sp613.fort; for (let w = 0; w < 120 && G.ball.state !== 'idle'; w++) G.step(1 / 30);
  const w = T.take('wind'); P.face(F.fireAt.x, F.fireAt.z, 1.5); const mp0 = h.mp; T.cast(); G.step(0.12); const W = G.wind.wfx;
  return { w, anim: h.rig.anim, streaks: !!W?.streaks.visible, leaves: !!W?.leaves.visible, bands: G.wind.bands.length, fire: !!f.sp_c10fire, mp: +(mp0 - h.mp).toFixed(1) }; });
await shot('wind.jpg');
const q2c = await ev(() => { const W = game.wind.wfx; return T.calls([W.streaks, W.leaves]); });
check('ch10: the gust (SWAP to it, ATTACK) in its own pose: streaks and leaves from his palms (no swirl bands); the straw out', q2.w === 'wind' && q2.anim === 'castWind' && q2.streaks && q2.leaves && q2.bands === 0 && q2.fire && q2.mp === 2, q2);
log('draw calls, the gust (streaks, leaves) on one frame:', JSON.stringify(q2c));
check('draw calls measured with the gust showing (more than 0)', q2c.delta > 0, q2c);
const q3 = await ev(() => { const G = game, f = G.flags, h = G.hero, S = G.wind.site('c10fan'); for (let i = 0; i < 20; i++) G.step(0.1); P.settle(); _said.length = 0;
  h.combat.equip('ball'); G.step(0.1); P.go(S.x + S.face.x * 3.4, S.z + S.face.z * 3.4, { tol: 0.5 }); P.face(S.x, S.z, 1.5); P.tap('KeyF', 0.05); for (let i = 0; i < 40; i++) G.step(0.05); P.settle();
  const ball = { fan: !!f.sp_c10fan, told: !!f.su_c10ballFan, said: _said.slice() }; for (let w = 0; w < 120 && G.ball.state !== 'idle'; w++) G.step(1 / 30);
  T.take('wind'); P.face(S.x, S.z, 1.5); T.cast(); G.step(1.0); P.settle(); return { ball, fan: !!f.sp_c10fan, done: !!f.sp_c10done }; });
check('ch10: the ball at the seized fan (THROW) only knocks it; the line says it wants a steady wind; the gust turns it', !q3.ball.fan && q3.ball.told && q3.ball.said.some((l) => /steady wind/.test(l)) && q3.fan && q3.done, q3);

} catch (e) { check('ch10: the section ran to its end', false, String(e?.stack || e).slice(0, 900)); }

try {
// the HUD: the spells' own icons
const hud = await ev(() => { const G = game, c = G.hero.combat; T.take('lightning'); const li = document.querySelector('#weapon .ico')?.innerHTML || ''; T.take('wind'); const wi = document.querySelector('#weapon .ico')?.innerHTML || ''; c.equip('ball'); G.step(0.1); const bi = document.querySelector('#weapon .ico')?.innerHTML || '';
  return { li: /<svg/.test(li) && /2a74d8/.test(li), wi: /<svg/.test(wi) && /eaf6ff/.test(wi), diff: li !== bi && wi !== bi && li !== wi }; });
check('the HUD: the lightning and the gust each have their own drawn icon, unlike the ball\'s', hud.li && hud.wi && hud.diff, hud);

// a save past the mites keeps the dig as it had it
iso('a chapter-4 save past the mites (sp_c4clear) and one already down there before this (c4_bottom): loaded, no nest, no shells');
const sv = await ev(() => { const G = game, f = G.flags; const i = G.story.chapters.findIndex((c) => c.key === 'dig'); f.chapter = i; f.chapterKey = 'dig'; delete f.sp_c4clear; delete f.sp_c4past; for (const k of ['c4_seals3', 'c4_seal0', 'c4_seal1', 'c4_seal2', 'c4_done']) delete f[k]; f.c4_bottom = true; G.killed = G.killed.filter((id) => !/^dmite/.test(id)); G.story.applyFlags(); G.story.refreshCast(); G.step(0.5);
  const N = G.rooms.desert.dig.nest, m = G.enemies.filter((e) => /^dmite\d$/.test(e.id)); return { past: !!f.sp_c4past, up: N.up, shells: m.filter((e) => e.shelled).length, n: m.length }; });
check('an old save already on the dig\'s floor: no nest, its mites without shells (as it had them)', sv.past && !sv.up && sv.shells === 0, sv);
// a save from before SPELLS-613: the dig's gate open, the lightning never his. The load gives it him (spells613.js catchUp),
// so the shelled guard has its answer: never a dig held by mites he has nothing for (here its mites are already dead:
// the nest falls, as it should)
iso('a chapter-4 save with the dig open and no lightning, not yet down (c4_digOpen, arms.lightning false): loaded');
const nl = await ev(() => { const G = game, f = G.flags, A = G.hero.arms; for (const k of ['sp_c4past', 'sp_c4clear', 'c4_bottom', 'c4_seals3', 'c4_done']) delete f[k]; f.c4_digOpen = true; A.lightning = false;
  G.killed = G.killed.filter((id) => !/^dmite/.test(id)); G.story.applyFlags(); G.story.refreshCast(); G.step(0.5);
  const N = G.rooms.desert.dig.nest, m = G.enemies.filter((e) => /^dmite\d$/.test(e.id) && e.alive); return { lightning: !!A.lightning, up: N.up, shells: m.filter((e) => e.shelled).length, n: m.length }; });
check('an old save with the dig open but no lightning: the lightning is his at the load; the nest stands only while a shelled guard lives (never stuck)', nl.lightning && (nl.up ? nl.n === 3 && nl.shells === 3 : nl.n === 0), nl);} catch (e) { check('hud+save: the section ran to its end', false, String(e?.stack || e).slice(0, 900)); }


}

// ================================================================ ?spellsunique=old
if (PART !== 'new') {
  if (PART !== 'old') { await browser.close(); ({ browser, page } = await launch({ width: 960, height: 540 })); }
  const o0 = await toDig('&spellsunique=old');
  const o1 = await ev(() => { const G = game, D = G.rooms.desert.dig, h = G.hero; G.story.refreshCast(); G.step(0.3);
    const m = G.enemies.filter((e) => /^dmite\d$/.test(e.id)); const hp0 = m[0].hp; m[0].damage(1, h.pos);
    return { open: !!G.flags.c4_digOpen, nest: D.nest, shells: m.filter((e) => e.shelled).length, hurt: m[0].hp < hp0, bolt: !!G.weapons.bolt, wfx: !!G.wind?.wfx, ward: G.gadgets.shell.material.type, icon: G.hud.wpIcon(h, 'lightning'), anim: G.weapons.castAnim?.('lightning') ?? 'pulse',
      seals: D.seals.map((s) => s.face) }; });
  await ev(() => { const G = game, D = G.rooms.desert.dig, a = Math.atan2(D.crack.z - D.z, D.crack.x - D.x) + 0.5, x = D.x + Math.cos(a) * 8.4, z = D.z + Math.sin(a) * 8.4; for (const e of G.enemies) e.present = false; T.stand(x, z, D.x, D.z); P.settle(); T.face(D.x, D.z); G.step(1.5); });
  await shot('discs-before.jpg');
  check('?spellsunique=old: as before (no nest, no shells: the ball hurts the dig\'s mites; the old arcs, ward and swirls; the ☇ glyph; the shooting pose; the discs as they were)', o0.open && o1.nest === null && o1.shells === 0 && o1.hurt && !o1.bolt && !o1.wfx && o1.ward === 'MeshBasicMaterial' && o1.icon === '☇' && o1.anim === 'pulse' && o1.seals.every((f) => f === null), { o0, o1 });
  // ?spells613=old with this change on: no lightning step, so no shells and no nest (enemies.js armShell needs SPELLS613)
  await browser.close(); ({ browser, page } = await launch({ width: 960, height: 540 }));
  const q0 = await toDig('&spells613=old');
  const q1 = await ev(() => { const G = game, D = G.rooms.desert.dig, h = G.hero; G.story.refreshCast(); G.step(0.3); const m = G.enemies.filter((e) => /^dmite\d$/.test(e.id));
    const hp0 = m[0]?.hp; m[0]?.damage(1, h.pos); return { open: !!G.flags.c4_digOpen, up: !!D.nest?.up, shells: m.filter((e) => e.shelled).length, n: m.length, hurt: m[0]?.hp < hp0, obj: (G.updateObjective(), document.querySelector('#objective')?.textContent || '') }; });
  check('?spells613=old (this change on): the dig opens without the lightning; no nest, no shells (the ball hurts its mites); the ramps as before', q0.open && !q1.up && q1.shells === 0 && q1.hurt && !/crystal mites at the last ramp/.test(q1.obj), { q0, q1 });
}
await browser.close();
done();
