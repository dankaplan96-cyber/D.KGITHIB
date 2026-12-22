// CLEAR-4 (docs/lba-maturity/CLEAR-4.md; src/game/clear4.js, ?clear4=old): chapter 4's steps say where and what.
//   A  Doran asleep on Hesk's rope: on the FIRST talk Twinsen's thought says the way (slip it out quietly) and the toast
//      shows the Discreet key and the use key; the objective's sub-line names Discreet with its key; a second talk does
//      not repeat the thought; a first tug (Normal) already shows the key; in Discreet the prompt is Ease Out and the
//      rope comes out; the Hint's row for the step names Discreet's key
//   B  each objective of the chapter up to the temple's door (staged by its flags, one state after another) names a place
//      and an action (the temple's own steps: TEMPLE-163's suites); the Hint's rows for the post and the bore test
//   C  the lightning detour, leg by leg: the pearl (Rector Hougo, the School of Magic); Bersimon's tent (Citadel's north
//      plateau) with the ferry from Desert Island's pier under it, and a star on that pier; on Citadel the ferry line
//      is gone; Bersimon's lightning ends with Twinsen's way back; on Citadel the headline is the ferry back, with a star
//      on Citadel's harbour; back on the island, the dig's gate; the Hint's rows for the three legs
//   D  the stars: the bore test's on the cutoff lever, then on the recorder's paper; at Ilka's camp, on Ilka
//   E  ?clear4=old: the old lines (the pump's headline, Doran's old thought, no ferry line, the bore test's star on the board)
// Staged (logged ISO): the chapter and each step by its flags, the walks between places skipped (the hero put down near
// the person or thing), the ferry crossings by travel.js travelTo; the talks, the tugs and the Discreet key are played by
// input (tests/lib/player.js). Automated runtime only (SwiftShader, headless Chromium).
// Run: SERVE=1 node tests/clear4.mjs   [SHOTS=dir: before/after pictures]
import { launch, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
const SHOTS = process.env.SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const { browser, page } = await launch({ width: 960, height: 540 });
const { check, done } = checker({ info: 'always' });
const ev = (f, a) => page.evaluate(f, a);
const iso = (s) => console.log('ISO  ' + s);
const is = (label, v, ok) => { check(label, !!ok(v), v); return v; };
const has = (l, re) => l.some((x) => re.test(x));
const shot = async (n) => {
  if (!SHOTS) return;
  await ev(() => game.renderer.render());
  await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 70, timeout: 240000 }).catch((e) => console.log('  shot failed ' + e.message));
};

const boot = async (query) => {
  await page.goto((process.env.GAME_URL || 'http://localhost:8123/') + '?nocine' + (query ? '&' + query : ''), { waitUntil: 'load', timeout: 240000 });
  await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: 480000 });
  await ev(() => { game.testFreeze = true; });
  await page.click('[data-act="new"]', { timeout: 180000 });
  if (await page.isVisible('#confirmnew [data-act="newyes"]')) await page.click('#confirmnew [data-act="newyes"]', { timeout: 60000 });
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
      tp(x, z, fx, fz) { const h = G.hero; h.pos.set(x, G.physics.groundAt(x, z), z); h.angle = Math.atan2(fx - x, fz - z); h.onGround = true; h.vy = 0; h.vel?.set(0, 0); if (G.camRig.lba) G.camRig.lba.init = false; G.step(0.3); P.settle(); },
      obj() { G.updateObjective(); return (G.story.objective() || '').replace(/<[^>]+>/g, ' | ').replace(/\s+/g, ' ').trim(); },
      stars() { return (G.story.markers() || []).filter((m) => m.kind === 'star').map((s) => ({ x: +s.x.toFixed(1), z: +s.z.toFixed(1), way: !!s.way, label: s.label || null, quiet: !!s.quiet })); },
      hint() { const h = G.story.h613?.current?.(); return h ? { id: h.id, sol: h.sol } : null; },
      set(fl) { Object.assign(G.flags, fl); G.story.applyFlags(); G.story.refreshCast(); G.step(0.3); P.settle(); G.updateObjective(); },
      async ferry(id) { const p = G.travel.points[id]; window.travelToHook(p); let here = null; for (let i = 0; i < 600; i++) { G.step(0.1); await new Promise((r) => setTimeout(r, 0)); here = G.room ? G.room.id : 'citadel'; if (here === p.region && G.state === 'play') break; } P.settle(); return here; },
    };
    if (G.state === 'dialog') P.settle();
  });
  // (travel.js travelTo, the module the game already loaded)
  await ev(async () => { const m = await import('./src/game/travel.js'); window.travelToHook = (p) => m.travelTo(game, p); });
};
// chapter 4 by its flags, the pump fixed and Tarra's trust by theirs (as tests/puzzles205.mjs)
const toCh4 = () => ev(() => {
  const G = game;
  Object.assign(G.flags, { prologueDone: true, intro: true, opening: true, c1_started: true, c1_radio: true, c1_veskGone: true, c1_done: true, c1_plan: true, c2_shield: true, c2_done: true, chapter: 2, chapterKey: 'zeelich' });
  G.hero.hasBall = true; G.story.nextChapter(); G.step(0.5); P.settle();
  return { ch: G.flags.chapterKey, room: G.room?.id, obj: T.obj() };
});
const talkTo = (id, d = 2.0) => ev(([id, d]) => { const G = game, n = P.npc(id); T.tp(n.pos.x + Math.sin(n.angle) * d, n.pos.z + Math.cos(n.angle) * d, n.pos.x, n.pos.z); T.said(); T.toasts(); const k = P.talk(id); P.settle(); return { k: k.r, said: T.said(), toasts: T.toasts(), obj: T.obj() }; }, [id, d]);
const talkDoran = () => ev(() => { const G = game, d = P.npc('doran'); T.tp(d.pos.x - 2.0, d.pos.z + 0.4, d.pos.x, d.pos.z); T.said(); T.toasts(); const k = P.talk('doran'); P.settle(); return { k: k.r, said: T.said(), toasts: T.toasts(), obj: T.obj(), hint: T.hint() }; });
const useRope = () => ev(() => { const G = game, R = G.rooms.desert.rope; T.said(); T.toasts(); const u = P.use(R.x, R.z, { kind: 'c4rope', near: 1.0 }); for (let i = 0; i < 20 && G.state === 'play' && G.hero.actT > 0; i++) G.step(0.1); P.settle();
  return { u: u.r, label: u.target?.label, rope: !!G.flags.c4_rope, tug: G.flags.p205_tug || 0, sneak: !!G.flags.p205_sneak, said: T.said(), toasts: T.toasts() }; });
// (DESERT-1812 D5: the rope is on the new quay's arm by the landing: set down on the landing, walked to it from there)
const toPier = () => ev(() => { const D = game.rooms.desert, R = D.rope; if (D.d5 && D.dock) T.tp(D.dock.x, D.dock.z, R.x, R.z); else T.tp(R.x + 2.4, R.z + 0.6, R.x, R.z); });

// ================================================================ ON
await boot('');
is('setup: chapter 4 reached', await toCh4(), (v) => v.ch === 'dig');
iso('chapter 4 by its flags; each step below staged by its flags');

// ---------------------------------------------------------------- B: the objectives, step by step
const STEPS = [
  ['arrival: Mother Tarra in Kesh', { c4_started: true }, /Mother Tarra in Kesh/],
  ['the pump: Kesh\'s wind-pump; listen at its tower', { c4_pumpTask: true }, /Restart Kesh's wind-pump.*Listen at its tower/],
  ['the pump, a clue heard: the gear that grinds', { c4_sani: true }, /Kesh's wind-pump.*Find the gear that grinds/],
  ['the leak: push the spraying pipe joint back in', { c4_gear1: true }, /Push the spraying pipe joint back in/],
  ['the pump runs: tell Mother Tarra', { c4_joint: true, c4_pump: true }, /Tell Mother Tarra the pump runs/],
  ['trust: Ilka\'s camp under the north mesa; ask Hesk in Kesh for a ride', { c4_trust: true }, /Ilka's camp under the north mesa.*Ask Hesk in Kesh/],
];
for (const [label, fl, re] of STEPS) { const o = await ev((fl) => { T.set(fl); return T.obj(); }, fl); is('B objective, ' + label, o, (v) => re.test(v)); }

// ---------------------------------------------------------------- A: Doran asleep on the rope
const a1 = await talkTo('hesk', 2.2);
is('A INPUT: Hesk asks for the rope from the pier (TALK)', a1, (v) => has(v.said, /coil of good rope on the pier/));
await toPier();
const a2 = await talkDoran();
await shot('on-doran-talk');
const key4 = await ev(() => game.hud.key('b4'));
is('A INPUT: Doran, first talk: he snores; Twinsen: dozed off against Hesk\'s rope, slip it out quietly; the toast shows Discreet\'s key and the use key', a2, (v) => v.k === 'talked' && has(v.said, /no boat\.\.\. no business/) && has(v.said, /dozed off against Hesk's rope/) && has(v.said, /slip it out from under him, quietly/) && v.toasts.includes('cl4_toast_doran'));
is('A the objective\'s first sub-line (the one the HUD shows) names the pier\'s rope and Discreet with its key', { o: a2.obj, key4 }, (v) => /Doran sleeps on the pier's rope: Discreet \(/.test(v.o) && v.o.includes('Discreet (' + v.key4 + ')') && !/Bring Hesk the rope/.test(v.o));   // (the first sub-line: the HUD shows that one)
is('A the Hint has the rope\'s own row (Discreet\'s key in its solution)', a2.hint, (v) => v?.id === 'c4:rope' && Array.isArray(v.sol) && v.sol[0] === 'cl4_h_rope_sol');
const a3 = await talkDoran();
is('A INPUT: a second talk: he snores; the thought not repeated; the key toasted again', a3, (v) => has(v.said, /no boat/) && !has(v.said, /slip it out/) && v.toasts.includes('cl4_toast_doran'));
await ev(() => P.tap('Digit1', 0.1));
const a4 = await useRope();
is('A INPUT: a first tug (Normal): he grips it; the key already shown (not only after the second tug)', a4, (v) => !v.rope && v.tug === 1 && has(v.said, /Five more minutes/) && v.toasts.includes('cl4_toast_doran'));
const b4 = await ev(() => { P.tap('Digit4', 0.1); return game.hero.behaviour; });
const a5 = await useRope();
is('A INPUT: Discreet (key 4): the prompt is Ease Out; the rope comes out from under him', { b4, a5 }, (v) => v.b4 === 'discreet' && v.a5.label === 'p205_p_ease' && v.a5.rope && v.a5.sneak);
await ev(() => P.tap('Digit1', 0.1));
// a tug first, then a talk: the way is still said (staged back: the rope under him again, the talk not yet had)
await ev(() => { const G = game; Object.assign(G.flags, { c4_rope: false, p205_sneak: false, p205_woke: false, p205_tug: 0 }); G.rooms.desert.rope.setVisible(true); G.story.cur._cl4Asleep = false; G.story.refreshCast(); G.step(0.3); P.settle(); });
iso('the rope put back under the sleeping Doran by its flags, the talk not had');
await toPier();
const a6 = await useRope();
const a7 = await talkDoran();
is('A INPUT: a tug first (no talk yet), then a talk: Twinsen still says the way once', { a6, a7 }, (v) => v.a6.tug === 1 && !v.a6.rope && has(v.a7.said, /slip it out from under him, quietly/));
await ev(() => { P.tap('Digit4', 0.1); }); const a8 = await useRope(); await ev(() => P.tap('Digit1', 0.1));
is('A INPUT: then Discreet: the rope out', a8, (v) => v.rope && v.sneak);

// ---------------------------------------------------------------- D: Ilka at her camp
const d1 = await ev(() => { T.set({ c4_yacht: 'camp', c4_rode: true }); const n = P.npc('ilka'); return { stars: T.stars(), ilka: n ? { x: +n.pos.x.toFixed(1), z: +n.pos.z.toFixed(1) } : null }; });
is('D the yacht at the camp: the star on Ilka (it stood on Hesk)', d1, (v) => v.ilka && v.stars.some((s) => !s.way && Math.hypot(s.x - v.ilka.x, s.z - v.ilka.z) < 0.6));

// ---------------------------------------------------------------- B (cont.): the post, the bore test, the dig
const STEPS2 = [
  ['Ilka: the research post in a sandstorm', { c4_ilka: true }, /research post.*sandstorm|sandstorm.*research post/],
  ['the notebook: the dig\'s gate, the code from Ilka\'s notebook', { c4_notebook: true, c4_yacht: 'village' }, /dig's gate.*code from Ilka's notebook/],
];
const h0 = await ev(() => { T.set({ c4_ilka: true }); return T.hint(); });
is('the Hint has the post\'s own row (the storm, the desk)', h0, (v) => v?.id === 'c4:post' && v.sol[0] === 'cl4_h_post_sol');
for (const [label, fl, re] of STEPS2) { const o = await ev((fl) => { T.set(fl); return T.obj(); }, fl); is('B objective, ' + label, o, (v) => re.test(v)); }
const t1 = await ev(() => {
  T.set({ dt_hail: true });
  const S = game.regions.built('desert').stand, c = S.cut.touch(), o = T.obj(), st = T.stars();
  const near = (p) => st.some((s) => !s.way && Math.hypot(s.x - p.x, s.z - p.z) < 0.3);
  const r = { o, lever: near(c), board: near(S.board), h1: T.hint()?.id };
  T.set({ dt_cut: true, dt_second: true }); r.o2 = T.obj(); r.h2 = T.hint()?.id; r.lever2 = near(S.cut.touch()) || T.stars().some((s) => Math.hypot(s.x - S.cut.touch().x, s.z - S.cut.touch().z) < 0.3);
  T.set({ dt_again: true }); r.o3 = T.obj(); r.h3 = T.hint()?.id; r.strip = T.stars().some((s) => Math.hypot(s.x - S.strip.x, s.z - S.strip.z) < 0.3);
  return r;
});
is('B+D the bore test: the post\'s test stand and the cutoff; the star on the lever', t1, (v) => /post's test stand/.test(v.o) && /cutoff/.test(v.o) && v.lever);
is('B+D the second run: the stand\'s lever; the star on the lever', t1, (v) => /again at the stand's lever/.test(v.o2) && v.lever2);
is('the Hint has the bore test\'s rows: the lever, the second run, the paper', t1, (v) => v.h1 === 'c4:test' && v.h2 === 'c4:test2' && v.h3 === 'c4:strip');
is('B+D the carbon: the recorder\'s paper at the front of the stand\'s desk; the star on the paper', t1, (v) => /recorder's paper.*stand's desk/.test(v.o3) && v.strip);

// ---------------------------------------------------------------- C: the lightning detour
const c0 = await ev(() => { T.set({ dt_strip: true }); return { on: !!game.story.sp613?.on, light: !!game.hero.arms?.lightning }; });
iso('the bore test done by its flags; the gate scene (the mites) by its flag sp_c4ask: ' + JSON.stringify(c0));
if (c0.on && !c0.light) {
  const c1 = await ev(() => { T.set({ sp_c4ask: true }); return { o: T.obj(), hint: T.hint(), stars: T.stars() }; });
  is('C leg 1: a pearl from Rector Hougo at the School of Magic on Desert Island (no ferry line: he is on the island)', c1, (v) => /Rector Hougo at the School of Magic on Desert Island/.test(v.o) && !/ferry/.test(v.o) && v.hint?.id === 'sp:c4pearl');
  const c2 = await ev(() => { T.set({ a_pearl: true }); return { o: T.obj(), hint: T.hint(), stars: T.stars(), ferry: (() => { const p = game.travel.points.desert_ferry; return { x: p.x, z: p.z }; })() }; });
  await shot('on-ber-leg');
  is('C leg 2: Bersimon\'s tent on Citadel\'s north plateau; under it, the ferry from Desert Island\'s pier', c2, (v) => /Bersimon's tent on Citadel's north plateau/.test(v.o) && /Take the ferry from Desert Island's pier/.test(v.o) && v.hint?.id === 'sp:c4ber');
  is('C leg 2: a star on the pier\'s ferry stop, "To Citadel"', c2, (v) => v.stars.some((s) => s.way && Math.hypot(s.x - v.ferry.x, s.z - v.ferry.z) < 1 && /Citadel/.test(s.label || '')));
  const at = await ev(() => T.ferry('citadel_ferry'));
  iso('the ferry to Citadel by travel.js travelTo (the crossing): ' + at);
  const c3 = await ev(() => ({ o: T.obj(), room: game.room?.id ?? 'citadel' }));
  is('C on Citadel with the pearl: Bersimon\'s tent, the ferry line gone', c3, (v) => v.room === 'citadel' && /Bersimon's tent/.test(v.o) && !/ferry/.test(v.o));
  const c4 = await ev(() => { T.said(); game.story.sp613.talkFirst({ def: { id: 'bersimon' } }); P.settle(); for (let i = 0; i < 30; i++) game.step(0.1); P.settle(); return { said: T.said(), light: !!game.hero.arms.lightning, o: T.obj(), hint: T.hint(), stars: T.stars(), harbour: (() => { const p = game.travel.points.citadel_ferry; return { x: p.x, z: p.z }; })() }; });
  iso('Bersimon\'s scene called directly (the tent\'s walk skipped)');
  is('C Bersimon: the lightning; Twinsen says the way back (the ferry, the dig)', c4, (v) => v.light && has(v.said, /Back to the ferry, then, and down to the dig/));
  await shot('on-back-leg');
  is('C leg 3 on Citadel: the headline is the ferry back to Desert Island, from Citadel\'s harbour, then the dig\'s gate; the Hint\'s row', c4, (v) => /Take the ferry back to Desert Island/.test(v.o) && /Citadel's harbour, then open the dig's gate/.test(v.o) && v.hint?.id === 'c4:back');
  is('C leg 3: a star on Citadel\'s ferry stop, "To Desert Island"', c4, (v) => v.stars.some((s) => s.way && Math.hypot(s.x - v.harbour.x, s.z - v.harbour.z) < 1 && /Desert/.test(s.label || '')));
  const back = await ev(() => T.ferry('desert_ferry'));
  iso('the ferry back by travel.js travelTo: ' + back);
  const c5 = await ev(() => ({ o: T.obj(), room: game.room?.id }));
  is('C back on the island: the dig\'s gate with the code from Ilka\'s notebook', c5, (v) => v.room === 'desert' && /dig's gate.*code from Ilka's notebook/.test(v.o));
} else check('C the lightning detour is open in this build (SPELLS-613 on, no lightning yet)', false, c0);

const STEPS3 = [
  // (SPELLS-UNIQUE-2112: the dig open, its shelled mites hold the last ramp first (story/spells613.js); then the ramps)
  ['the dig open: the crystal mites at the last ramp (the lightning)', { c4_digOpen: true }, /Break the crystal mites at the last ramp.*the lightning/],
  ['the mites broken: down the dig\'s ramps to the temple\'s door', { sp_c4clear: true }, /dig's ramps to the temple's door/],
  ['the bottom: the door\'s seals, its discs, the ball (0/3)', { c4_bottom: true, c4_digSeen: true, c4_crack: true }, /door's seals: strike its discs with the ball \(0\/3\)/],
  ['the seals open: enter the Temple of Bù', { c4_seal0: true, c4_seal1: true, c4_seal2: true, c4_seals3: true }, /Enter the Temple of Bù/],
];
for (const [label, fl, re] of STEPS3) { const o = await ev((fl) => { T.set(fl); return T.obj(); }, fl); is('B objective, ' + label, o, (v) => re.test(v)); }

// ================================================================ E: ?clear4=old
await boot('clear4=old');
await toCh4();
const e1 = await ev(() => { T.set({ c4_started: true, c4_pumpTask: true }); return T.obj(); });
is('E OLD: the pump\'s headline as before, no sub-line', e1, (v) => v === '| Restart the wind-pump |');
await ev(() => T.set({ c4_gear1: true, c4_joint: true, c4_pump: true, c4_trust: true }));
await talkTo('hesk', 2.2);
await toPier();
const e2 = await talkDoran();
await shot('old-doran-talk');
is('E OLD: Doran\'s first talk: the old thought ("Of course he has."), no key toast; no Discreet line in the objective', e2, (v) => has(v.said, /Of course he has\.$/) && !v.toasts.includes('cl4_toast_doran') && !/Discreet/.test(v.obj));
const e3 = await ev(() => {
  T.set({ c4_rope: true, c4_rode: true, c4_ilka: true, c4_notebook: true, dt_hail: true });
  const S = game.regions.built('desert').stand, st = T.stars();
  const r = { board: st.some((s) => Math.hypot(s.x - S.board.x, s.z - S.board.z) < 0.3), o: T.obj() };
  T.set({ dt_cut: true, dt_second: true, dt_again: true, dt_strip: true, sp_c4ask: true, a_pearl: true }); r.ber = T.obj();
  return r;
});
is('E OLD: the bore test\'s star on the board, its old headline', e3, (v) => v.board && /Help Dallan with the bore test/.test(v.o));
is('E OLD: Bersimon\'s leg without the ferry line', e3, (v) => /Bersimon's tent/.test(v.ber) && !/ferry/.test(v.ber));

await browser.close();
done();
