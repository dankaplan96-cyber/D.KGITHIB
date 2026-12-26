// PUZZLES-205 (docs/lba-maturity/PUZZLES-205.md; ?puzzles205=1, src/game/puzzles205.js): the two errands replaced by
// puzzles, each solved with the switch on and its old route confirmed with it off, and saves crossing the switch.
//   A  chapter 4, Hesk's rope (story/dig.js). ON: once Hesk has asked, Doran dozes with his back against the coil on the
//      pier; talked to, he snores; a tug (Normal) only makes him grip it (his line, Twinsen's); a save there and Continue;
//      the second tug says to go gently and shows the Discreet key; in Discreet the prompt is "Ease Out" and the rope comes
//      out from under him, he sleeps on and dreams; Aggressive wakes him at once; a third tug wakes him too (the fallback
//      nobody can miss); Hesk then rides. OFF: Doran stands awake at his place, the coil is picked up at once. A save
//      taken mid-puzzle ON loads OFF (the coil picked up at once) and one taken OFF loads ON (Doran on the coil).
//   B  chapter 5, Brosk's jar (story/steam.js). ON: Brosk asks for cool water; the jar filled at the old spot on the rim
//      is warm (his line: something underneath heats it; poured back, no water); Brosk then says to catch it before it
//      gets in; the second warm fill says the bed is hot and the water coming in is not; a save there and Continue (the
//      count kept, the star on the rim by the pump's pipe); filled there it is cool; the shovel. The pour drawn: its
//      draws at the spot. OFF: the old line and the old fill. A save mid-puzzle ON loads OFF (filled at once) and one
//      OFF loads ON (warm at the old spot first).
// Staged (logged ISO): the chapter by its flags (as tests/puzzles-182.mjs and chapter5.mjs), the pump fixed by its
// flags, the walks between Kesh and the pier skipped (the hero put near the person or thing); each step is then played
// by input (tests/lib/player.js: walking, E, the behaviour keys). Automated runtime only (SwiftShader, headless Chromium).
// Run: SERVE=1 node tests/puzzles205.mjs   [ONLY=A|B]  [SHOTS=dir: the play-camera pictures for the sheet]
import { launch, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
const ONLY = process.env.ONLY || 'AB';
const SHOTS = process.env.SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
const { check, done } = checker({ info: 'always' });
const ev = (f, a) => page.evaluate(f, a);
const iso = (s) => console.log('ISO  ' + s);
const is = (label, v, ok) => { check(label, !!ok(v), v); return v; };
// a play-camera picture; `view` puts him off to one side so the camera sees past him (pier: landward of the coil by the
// far rail, looking out along the pier the way a player comes, the coil and Doran's back ahead on the left; pond: at the rim's old spot, looking
// across the pond, the pipe's end on the left), then back where he stood
const shot = async (n, view = null) => {
  if (!SHOTS) return;
  const back = await ev((view) => { const G = game, h = G.hero, was = { x: h.pos.x, z: h.pos.z, a: h.angle };
    if (view === 'pier') { const R = G.rooms.desert.rope; T.tp(R.x - 0.6, R.z + 3.4, R.x - 0.6, R.z - 5); }
    if (view === 'pond') { const D = G.rooms.desert, E = D.oasisEdge, O = D.oasis; T.tp(E.x, E.z, O.x, O.z); }
    G.camRig.lba && (G.camRig.lba.init = false); for (let i = 0; i < 8; i++) G.step(0.1); G.renderer.render(); return view ? was : null; }, view);
  await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 80, timeout: 240000 }).catch((e) => console.log('  shot failed ' + e.message));
  if (back) await ev((w) => { const h = game.hero; h.pos.set(w.x, game.physics.groundAt(w.x, w.z), w.z); h.angle = w.a; game.step(0.2); }, back);
};
const SAVE = 'lba3_save_v1';
const snap = () => ev((k) => localStorage.getItem(k), SAVE);
// boot with the switch on or off; 'new' or 'continue' (a saved game put back first, when given)
const boot = async (on, mode, saved = null) => {
  await page.goto((process.env.GAME_URL || 'http://localhost:8123/') + '?nocine' + (on ? '' : '&puzzles205=old'), { waitUntil: 'load', timeout: 240000 });
  if (saved != null) await ev(([k, v]) => localStorage.setItem(k, v), [SAVE, saved]);
  await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: 480000 });
  await ev(() => { game.testFreeze = true; });
  await page.click(`[data-act="${mode}"]`, { timeout: 180000 });
  if (mode === 'new' && await page.isVisible('#confirmnew [data-act="newyes"]')) await page.click('#confirmnew [data-act="newyes"]', { timeout: 60000 });
  await page.addScriptTag({ path: HARNESS });
  await ev(() => {
    const G = window.game; G.testFreeze = true;
    window.SAID = []; window.TOASTS = [];
    const say0 = G.say.bind(G), toast0 = G.hud.toast.bind(G.hud);
    G.say = (name, lines, ...rest) => { window.SAID.push(...[].concat(lines)); return say0(name, lines, ...rest); };
    G.hud.toast = (k, ...rest) => { window.TOASTS.push(k); return toast0(k, ...rest); };
    window.T = {
      said() { return window.SAID.splice(0); },
      toasts() { return window.TOASTS.splice(0); },
      // (ISO: the hero put down at a spot, facing a point: the walks between Kesh and the pier skipped)
      tp(x, z, fx, fz) { const h = G.hero; h.pos.set(x, G.physics.groundAt(x, z), z); h.angle = Math.atan2(fx - x, fz - z); h.onGround = true; h.vy = 0; h.vel?.set(0, 0); if (G.camRig.lba) G.camRig.lba.init = false; G.step(0.3); P.settle(); },
      beh(n) { P.tap('Digit' + n, 0.1); return G.hero.behaviour; },
      doran() { const d = P.npc('doran'), R = G.rooms.desert.rope; return d ? { present: !!d.present, anim: d.forceAnim, dRope: +Math.hypot(d.pos.x - R.x, d.pos.z - R.z).toFixed(2) } : null; },
      ropeSeen() { return !!G.rooms.desert.rope && G.flags.c4_rope !== true; },
      obj() { G.updateObjective(); return document.querySelector('#pause-objective')?.textContent || ''; },
      star() { const m = G.story.cur.markers?.() || []; const s = m.find((x) => x.kind === 'star'); return s ? { x: +s.x.toFixed(1), z: +s.z.toFixed(1) } : null; },
    };
    if (G.state === 'dialog') P.settle();
  });
};
const has = (l, re) => l.some((x) => re.test(x));

// ------------------------------------------------------------------ staging
// chapter 4 by its flags (as tests/puzzles-182.mjs), the pump fixed and Tarra's trust by theirs
const toCh4 = () => ev(() => {
  const G = game;
  Object.assign(G.flags, { prologueDone: true, intro: true, opening: true, c1_started: true, c1_radio: true, c1_veskGone: true, c1_done: true, c1_plan: true, c2_shield: true, c2_done: true, chapter: 2, chapterKey: 'zeelich' });
  G.hero.hasBall = true; G.story.nextChapter(); G.step(0.5); P.settle();
  Object.assign(G.flags, { c4_started: true, c4_pumpTask: true, c4_gear1: true, c4_joint: true, c4_pump: true, c4_trust: true });
  G.story.applyFlags(); G.story.refreshCast(); G.step(0.5); P.settle();
  return { ch: G.flags.chapterKey, room: G.room?.id, pump: G.rooms.desert?.pump?.state };
});
// Hesk asked, by input (the hero put down by him)
const askHesk = () => ev(() => {
  const G = game, n = P.npc('hesk'); T.tp(n.pos.x + Math.sin(n.angle) * 2.2, n.pos.z + Math.cos(n.angle) * 2.2, n.pos.x, n.pos.z); T.said();
  const k = P.talk('hesk'); G.step(0.5); P.settle();
  return { k: k.r, ask: !!G.flags.c4_heskAsk, said: T.said() };
});
// the hero put down on the pier, 2.4 m along it from the coil, facing it. (ACER-2612: the coil stands on the pier's east edge;
// east of it is the water 4 m below, where the old spot R.x + 2.4 put him, so every walk from there was go:stuck, on v251 too)
const toPier = () => ev(() => { const R = game.rooms.desert.rope, [x, z] = [R.x - 0.4, R.z + 2.4]; T.tp(x, z, R.x, R.z); return T.doran(); });
const useRope = () => ev(() => { const G = game, R = G.rooms.desert.rope; T.said(); T.toasts(); const u = P.use(R.x, R.z, { kind: 'c4rope', near: 1.0 }); for (let i = 0; i < 20 && G.state === 'play' && G.hero.actT > 0; i++) G.step(0.1); P.settle();
  return { u: u.r, prompt: u.target?.kind, label: u.target?.label, rope: !!G.flags.c4_rope, tug: G.flags.p205_tug || 0, woke: !!G.flags.p205_woke, sneak: !!G.flags.p205_sneak, beh: G.hero.behaviour, doran: T.doran(), said: T.said(), toasts: T.toasts(), item: G.story.cur.items().some((x) => x.id === 'ropecoil') }; });
// talk to Doran from in front of him (west: his back is to the coil)
const talkDoran = () => ev(() => { const G = game, d = P.npc('doran'); T.tp(d.pos.x - 2.0, d.pos.z + 0.4, d.pos.x, d.pos.z); T.said(); const k = P.talk('doran'); P.settle(); return { k: k.r, said: T.said(), doran: T.doran() }; });

// chapter 5 by its flags (as tests/chapter5.mjs)
const toCh5 = () => ev(() => {
  const G = game; P.settle();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 3, chapterKey: 'dig', c4_started: true, c4_done: true, c4_pump: true, c4_trust: true, c4_carving: true, dt_v: 1, dt_hail: true, dt_cut: true, dt_second: true, dt_again: true, dt_strip: true });
  G.hero.hasBall = true; G.story.nextChapter(); G.step(0.5); P.settle();
  G.story.applyFlags(); G.step(0.3); P.settle();   // (the pump as its flag has it, as a load does: running)
  return { ch: G.flags.chapterKey, room: G.room?.id, pump: G.rooms.desert?.pump?.state, running: !!G.rooms.desert?.pump?.running };
});
const talkBrosk = () => ev(() => { const G = game, n = P.npc('dtrader'); T.tp(n.pos.x + Math.sin(n.angle) * 2.0, n.pos.z + Math.cos(n.angle) * 2.0, n.pos.x, n.pos.z); T.said(); T.toasts(); const k = P.talk('dtrader'); P.settle(); for (let i = 0; i < 20; i++) G.step(0.1); P.settle(); return { k: k.r, jar: !!G.flags.c5_jar, shovel: !!G.flags.c5_shovel, said: T.said(), toasts: T.toasts(), obj: T.obj() }; });
// the jar filled by input (E on the rim); with `pic`, the picture is taken while his line is up, then it plays out
const fillAt = async (where, pic = null) => {
  const r0 = await ev(([where, hold]) => {
    const G = game, D = G.rooms.desert, S = G.story.cur, p = where === 'pour' ? S.pourSpot() : D.oasisEdge;
    T.said(); T.toasts();
    if (!hold) { const u = P.use(p.x, p.z, { kind: 'c5fill', near: 1.0 }); P.settle(); return { u: u.r, prompt: u.target?.kind }; }
    P.go(p.x, p.z, { tol: 1.0, stopWhen: () => P.target()?.kind === 'c5fill' && Math.hypot(G.hero.pos.x - p.x, G.hero.pos.z - p.z) < 2.0 }); P.face(D.oasis.x, D.oasis.z);
    const tg = P.target(); P.tap('KeyE', 0.1); for (let i = 0; i < 40 && G.state !== 'dialog'; i++) G.step(0.1); G.step(0.5);
    return { u: 'used', prompt: tg?.kind };
  }, [where, !!pic]);
  if (pic) await shot(pic);
  return ev((r0) => { const G = game, D = G.rooms.desert; P.settle(); const h = G.hero.pos, P0 = D.oasisPipe;
    return { ...r0, water: !!G.flags.c5_water, warm: G.flags.p205_warm || 0, dPipe: +Math.hypot(h.x - P0.x, h.z - P0.z).toFixed(2), said: T.said(), star: T.star(), obj: T.obj() }; }, r0);
};

if (ONLY.includes('A')) {
  // ================================================================ A ON
  await boot(true, 'new');
  const a0 = await toCh4(); iso('chapter 4 by its flags, the pump fixed and Tarra\'s trust by theirs: ' + JSON.stringify(a0));
  const pre = await toPier();
  is('A ON: before Hesk asks, Doran is not on the coil', pre, (v) => v && v.anim !== 'doze');
  const a1 = await askHesk();
  const d1 = await toPier();
  is('A ON INPUT: Hesk asks for the rope from the pier (TALK); Doran now dozes with his back against the coil', { a1, d1 }, (v) => v.a1.ask && has(v.a1.said, /coil of good rope on the pier/) && v.d1.present && v.d1.anim === 'doze' && v.d1.dRope < 0.8);
  await shot('a-on-1-asleep', 'pier');
  const a2 = await talkDoran();
  is('A ON INPUT: Doran talked to (TALK): he snores; Twinsen sees he has dozed off against the rope', a2, (v) => v.k === 'talked' && has(v.said, /no boat\.\.\. no business/) && has(v.said, /dozed off against Hesk's rope/));
  await ev(() => T.beh(1));
  const a3 = await useRope();
  is('A ON INPUT: the coil (E) in Normal: not taken; Doran grips it in his sleep; Twinsen: yank it and he wakes up grumpy', a3, (v) => v.prompt === 'c4rope' && !v.rope && v.tug === 1 && has(v.said, /Five more minutes/) && has(v.said, /wake up grumpy/));
  await ev(() => game.save(false));
  const S1 = await snap();
  await boot(true, 'continue', S1);
  const a4 = await ev(() => { const R = game.rooms.desert.rope; T.tp(R.x - 0.4, R.z + 2.4, R.x, R.z); return { tug: game.flags.p205_tug, ask: !!game.flags.c4_heskAsk, rope: !!game.flags.c4_rope, doran: T.doran(), obj: T.obj() }; });
  is('A ON: save mid-puzzle → Continue: one tug counted, the rope still there, Doran still asleep against it', a4, (v) => v.tug === 1 && v.ask && !v.rope && v.doran.anim === 'doze' && v.doran.dRope < 0.8);
  const a5 = await useRope();
  is('A ON INPUT: a second tug: Doran mumbles of the bell; Twinsen: gently, on tiptoe; the Discreet key shown (toast)', a5, (v) => !v.rope && v.tug === 2 && has(v.said, /the bell/) && has(v.said, /On tiptoe/) && (v.toasts.includes('tut_discreet') || v.toasts.includes('cl4_toast_doran')));   // (CLEAR-4: its own toast, the Discreet key and the use key)
  const a6b = await ev(() => { const b = T.beh(4); const R = game.rooms.desert.rope; P.go(R.x - 0.3, R.z + 1.0, { tol: 0.4 }); P.face(R.x, R.z); return { b, tg: P.target() }; });
  await shot('a-on-2-ease');
  const a6 = await useRope();
  is('A ON INPUT: in Discreet (key 4) the prompt reads Ease Out; E: the rope comes out from under him, he sleeps on, the rope carried', { a6b, a6 }, (v) => v.a6b.b === 'discreet' && v.a6b.tg?.label === 'p205_p_ease' && v.a6.rope && v.a6.sneak && !v.a6.woke && v.a6.doran.anim === 'doze' && has(v.a6.said, /Sleep well, Doran/) && has(v.a6.said, /Hesk will be pleased/) && v.a6.item);
  await shot('a-on-3-taken', 'pier');
  const a7 = await talkDoran();
  is('A ON INPUT: Doran talked to after (TALK): still asleep, he dreams he was a sail', a7, (v) => v.k === 'talked' && has(v.said, /dreamt I was a sail/));
  // the other ways: Aggressive wakes him at once; a third tug wakes him (staged back: the rope put back under him)
  const reset = (tug) => ev((tug) => { const G = game, f = G.flags; Object.assign(f, { c4_rope: false, p205_sneak: false, p205_woke: false, p205_tug: tug }); G.rooms.desert.rope.setVisible(true); G.story.refreshCast(); G.step(0.3); P.settle(); return T.doran(); }, tug);
  iso('the rope put back under the sleeping Doran by its flags (twice), for the other two ways');
  await reset(0); await ev(() => { const R = game.rooms.desert.rope; T.tp(R.x - 0.4, R.z + 2.4, R.x, R.z); T.beh(3); });
  const a8 = await useRope();
  is('A ON INPUT: in Aggressive (key 3) a yank wakes him at once: "I was only using it as a pillow"; the rope taken; he gets up', a8, (v) => v.beh === 'aggressive' && v.rope && v.woke && has(v.said, /only using it as a pillow/) && v.doran.anim !== 'doze');
  await reset(2); await ev(() => { const R = game.rooms.desert.rope; T.tp(R.x - 0.4, R.z + 2.4, R.x, R.z); T.beh(1); });
  const a9 = await useRope();
  is('A ON INPUT: in Normal a third tug wakes him too (no one can be stuck here): the rope taken', a9, (v) => v.beh === 'normal' && v.rope && v.woke && v.tug === 3 && has(v.said, /only using it as a pillow/));
  const a10 = await talkDoran();
  is('A ON INPUT: Doran woken, talked to (TALK): "Next time, ask"', a10, (v) => v.k === 'talked' && has(v.said, /Next time, ask/));
  const a11 = await ev(() => { const G = game, n = P.npc('hesk'); T.tp(n.pos.x + Math.sin(n.angle) * 2.2, n.pos.z + Math.cos(n.angle) * 2.2, n.pos.x, n.pos.z); P.talk('hesk'); for (let i = 0; i < 600 && G.state !== 'play'; i++) G.step(0.05); P.settle(); return { yacht: G.flags.c4_yacht, rode: !!G.flags.c4_rode, state: G.state }; });
  is('A ON INPUT: with the rope Hesk rides (TALK): the yacht at the camp', a11, (v) => v.rode && v.yacht === 'camp');

  // ================================================================ A: the ON mid-puzzle save, OFF
  await boot(false, 'continue', S1);
  const x1 = await ev(() => { const R = game.rooms.desert.rope; T.tp(R.x - 0.4, R.z + 2.4, R.x, R.z); return { tug: game.flags.p205_tug, doran: T.doran() }; });
  const x1u = await useRope();
  is('A: the save taken mid-puzzle ON, loaded OFF: Doran awake off the coil; the coil (E) picked up at once, the old line', { x1, x1u }, (v) => v.x1.doran.anim !== 'doze' && v.x1.doran.dRope > 1.5 && v.x1u.rope && has(v.x1u.said, /Hesk will be pleased/) && !has(v.x1u.said, /Five more minutes/));

  // ================================================================ A OFF (the game as before)
  await boot(false, 'new');
  await toCh4();
  const o1 = await askHesk();
  const od = await toPier();
  is('A OFF INPUT: Hesk asks (TALK); Doran stays awake at his place on the pier, off the coil', { o1, od }, (v) => v.o1.ask && v.od.anim !== 'doze' && v.od.dRope > 1.5);
  await shot('a-off-1-pier', 'pier');
  await ev(() => game.save(false));
  const S2 = await snap();
  const o2 = await useRope();
  is('A OFF INPUT: the coil (E) picked up at once: "Hesk will be pleased"', o2, (v) => v.rope && v.tug === 0 && has(v.said, /Hesk will be pleased/));
  await boot(true, 'continue', S2);
  const x2 = await toPier();
  is('A: a save taken OFF after Hesk asked, loaded ON: Doran dozes against the coil (the new puzzle from there)', x2, (v) => v.anim === 'doze' && v.dRope < 0.8);
}

if (ONLY.includes('B')) {
  // ================================================================ B ON
  await boot(true, 'new');
  const b0 = await toCh5(); iso('chapter 5 by its flags (as tests/chapter5.mjs): ' + JSON.stringify(b0));
  const b1 = await talkBrosk();
  is('B ON INPUT: Brosk (TALK): water first, and cool, not soup; the jar given; the objective says cool water; the jar\'s how-to no longer says "anywhere along its edge"', b1, (v) => v.jar && has(v.said, /cool, mind, not soup/) && /cool water/.test(v.obj) && v.toasts.includes('p205_how_jar') && !v.toasts.includes('p190_how_jar'));
  const b2 = await fillAt('edge', 'b-on-1-warm');
  is('B ON INPUT: the jar filled (E) at the old spot on the rim: warm, something underneath heats it; poured back, no water', b2, (v) => v.prompt === 'c5fill' && !v.water && v.warm === 1 && has(v.said, /Something underneath is heating it/) && has(v.said, /pour it back/));
  const b3 = await talkBrosk();
  is('B ON INPUT: Brosk asked meanwhile (TALK): catch the water before it gets in', b3, (v) => !v.shovel && has(v.said, /before it gets in/));
  const b4 = await fillAt('edge');
  is('B ON INPUT: a second warm fill: the bed is hot, the water coming in has not touched it; the star moves to the rim by the pipe', b4, (v) => !v.water && v.warm === 2 && has(v.said, /pond's bed that's hot/));
  const sp = await ev(() => { const p = game.story.cur.pourSpot(); return { x: +p.x.toFixed(1), z: +p.z.toFixed(1) }; });
  check('B ON: the star is on the rim by the pump\'s pipe', b4.star && Math.hypot(b4.star.x - sp.x, b4.star.z - sp.z) < 0.3, { star: b4.star, sp });
  await ev(() => game.save(false));
  const S3 = await snap();
  await boot(true, 'continue', S3);
  const b5 = await ev(() => ({ warm: game.flags.p205_warm, jar: !!game.flags.c5_jar, water: !!game.flags.c5_water, star: T.star(), running: !!game.rooms.desert.pump.running }));
  is('B ON: save mid-puzzle → Continue: two warm fills counted, the jar empty, the star by the pipe', b5, (v) => v.warm === 2 && v.jar && !v.water && v.star && Math.hypot(v.star.x - sp.x, v.star.z - sp.z) < 0.3);
  // the pour: drawn while the pump runs; its draws at the spot (2 at most)
  const dr = await ev(() => { const G = game, S = G.story.cur, p = S.pourSpot(), D = G.rooms.desert, Q = D.oasisPour; T.tp(p.x, p.z, D.oasisPipe.x, D.oasisPipe.z); G.step(0.3);
    const R = G.renderer.renderer, calls = (on) => { Q.stream.visible = Q.ring.visible = on; let c = 0; for (let i = 0; i < 3; i++) { R.info.reset(); G.renderer.render(); c = R.info.render.calls; } return c; };
    const vis = Q.stream.visible; const on = calls(true), off = calls(false); Q.stream.visible = Q.ring.visible = vis; return { vis, on, off, d: on - off }; });
  is('B ON: the pour at the pipe drawn (the pump running): +2 draws at the spot at most', dr, (v) => v.vis && v.d >= 0 && v.d <= 2);
  await shot('b-on-2-pour', 'pond');
  const b6 = await fillAt('pour', 'b-on-3-cool');
  is('B ON INPUT: the jar filled (E) on the rim by the pipe, under its pour: cool; the jar of water', b6, (v) => v.prompt === 'c5fill' && v.water && v.dPipe < 3.0 && has(v.said, /Straight from the pipe/));
  const b7 = await talkBrosk();
  is('B ON INPUT: Brosk (TALK): the shovel for the jar', b7, (v) => v.shovel && has(v.said, /A fair trade/));

  // ================================================================ B: the ON mid-puzzle save, OFF
  await boot(false, 'continue', S3);
  const x3 = await fillAt('edge');
  is('B: the save taken mid-puzzle ON (two warm fills), loaded OFF: the jar filled at once at the old spot, the old line', x3, (v) => v.water && has(v.said, /Cool, clean water/) && !has(v.said, /pour it back/));

  // ================================================================ B OFF (the game as before)
  await boot(false, 'new');
  await toCh5();
  const o3 = await talkBrosk();
  is('B OFF INPUT: Brosk (TALK): the old line, "Business is business"; the old objective', o3, (v) => v.jar && has(v.said, /Business is business/) && !/cool water/.test(v.obj) && v.toasts.includes('p190_how_jar'));
  await shot('b-off-1-oasis', 'pond');
  await ev(() => game.save(false));
  const S4 = await snap();
  const o4 = await fillAt('edge');
  is('B OFF INPUT: the jar filled (E) at the old spot at once: "Cool, clean water"', o4, (v) => v.water && v.warm === 0 && has(v.said, /Cool, clean water/));
  await boot(true, 'continue', S4);
  const x4 = await fillAt('edge');
  is('B: a save taken OFF with the jar given, loaded ON: the old spot gives warm water first (the new puzzle from there)', x4, (v) => !v.water && v.warm === 1 && has(v.said, /pour it back/));
}

await browser.close();
done();
