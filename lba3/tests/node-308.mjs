// NODE-308 (ORDER-110's report, docs/lba-maturity/CH1-HAND-110.md on local/order-110; this fix: docs/lba-maturity/
// NODE-308.md): the well's three dark crystals thrown at in the order 2 → 0 → 1 from the recess's spot (7.4, -4.6), each
// press as soon as the ball is back in his hand (the crystal loop of tests/well-71.mjs: P.face by the arrow keys, F tapped).
//   L. his line on the lean (w71_lean, not yet said) falls due at the first low water's middle. Started so that it falls
//      due between the second and the third press: before the fix it opened then and the third press threw nothing (2/3,
//      the report's result, though not shown to be the report's cause); now it waits while he throws and is said once he stops (once, as before).
//   B. a ball-key press in the last throw's follow-through (here: tapped again as the ball comes home, before the arm is
//      back): before the fix it was dropped; now it throws once the ball is in hand. One tap is still one throw; a press
//      held from the follow-through still charges.
//   M. a throw from the recess that wakes nothing: the dark crystals glint; after two in a row, a short line.
//   and: the order's regression, a save between the second and third crystal, Sendell exactly once; `?node308=old`.
// What is set by hand, not played, is named "(set)": chapter 1's town flags, the well's flags past the tick, his spot,
// and the pump's phase waited for. The throws, the turns, the lines read and the reloads are the game's own (keys
// through tests/lib/player.js, game time stepped at 1/30 s).
// SERVE=1 node tests/node-308.mjs            (SHOTS=1: also captures/node-308/*.png, automated runtime only, SwiftShader)
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
const OUT = 'captures/node-308/';
const SHOTS = !!process.env.SHOTS;
const { check, done } = checker({ info: 'always' });
const is = (label, v, ok) => { check(label, !!ok(v), v); return v; };

// a page in the recess, past the tick: window.__snap (his line on the lean said) and window.__snapL (not yet said)
async function recess(page, query) {
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, query);
  await menu(page, 'new');
  await ev(() => P.settle(60));
  await ev(async () => { const { PUMP } = await import('./src/game/story/well71.js'); window.__PUMP = PUMP; });
  await ev(() => {
    const G = game;
    Object.assign(G.settings, { music: 0, sfx: 0, voice: 0 }); if (G.audio.vol) Object.assign(G.audio.vol, { music: 0, sfx: 0, voice: 0 });
    // (set) chapter 1's town part, as tests/well-71.mjs sets it
    Object.assign(G.flags, { intro: true, opening: true, pr_v2: 1, pr_tap: true, pr_yard: true, pr_lane: true, pr_tut2: true, pr_pipe: true, pr_yardOk: true, pr_barrel: true, pr_kettle: true, pr_row: true, pr_miraNo: true, wellSeen: true, key: true, pr_lidStuck: true, pr_lidOpen: true, pr_bell: true, stamp: true, rope: true, metXil: true });
    G.hero.hasBall = true; G.hero.mp = Math.max(G.hero.mp, 8);
    G.story.chapters[0].steps?.applyFlags?.(); G.story.chapters[0].setLid?.('open'); G.story.refreshCast?.(); G.step(0.5);
    window.__toasts = []; const t0 = G.hud.toast.bind(G.hud); G.hud.toast = (k, v, ms) => { window.__toasts.push(k); return t0(k, v, ms); };
    window.__launch = 0; const l0 = G.ball.launch.bind(G.ball); G.ball.launch = (...a) => { window.__launch++; return l0(...a); };
    const ch = G.story.chapters[0]; window.__sendell = 0; const s0 = ch.startSendell.bind(ch); ch.startSendell = (...a) => { window.__sendell++; return s0(...a); };
    window.__said = []; const say0 = G.say.bind(G); G.say = (name, lines, ...r) => { window.__said.push(String([].concat(lines)[0])); return say0(name, lines, ...r); };
    const R = () => G.rooms.well, W = () => ch.well;
    window.N308 = {
      L: () => { const h = G.hero, c = R().center; return [+(h.pos.x - c.x).toFixed(2), +(h.pos.z - c.z).toFixed(2)]; },
      lit: () => R().nodes.map((n) => (n.lit ? 1 : 0)).join(''),
      u: () => +W().pump().u.toFixed(2),
      leanSaid: () => window.__said.filter((s) => s.startsWith('(Every crystal down here leans')).length,
      // until play (lines read with E)
      play(maxT = 20) { let t = 0; while (t < maxT && !(G.state === 'play' && !G.trans)) { if (G.state === 'dialog') P.tap('KeyE', 0.1); else G.step(0.1); t += 0.1; } },
      // face crystal i (or a point) by the arrows and tap F; then step until the ball is back in his hand (never longer).
      // `at`: the game's state and the pump's time at the press
      throwAt(i, x, z) {
        const n = i == null ? { x: R().center.x + x, z: R().center.z + z } : R().nodes[i], B = G.ball, l0 = window.__launch;
        P.face(n.x, n.z); const at = [G.state, N308.u()]; P.tap('KeyF', 1 / 30);
        for (let k = 0; k < 150 && G.state !== 'cutscene' && (B.state !== 'idle' || k < 3); k++) G.step(1 / 30);
        return { lit: N308.lit(), launched: window.__launch - l0, at };
      },
      // (set) wait, standing, for the pump's time u (in its period) to reach `u` (lines read: none are due here)
      waitU(u, maxT = 40) { let t = 0; while (t < maxT && !(W().pump().u >= u && W().pump().u < u + 0.1)) { G.step(1 / 30); t += 1 / 30; } return +t.toFixed(2); },
    };
  });
  const down = await ev(() => { const W = game.world.well; P.use(W.x, W.z, { near: 1.8, kind: 'well' }); P.settle(); N308.play(); return { room: game.room?.id, state: game.state }; });
  await ev(() => {
    const G = game, W = G.story.chapters[0].well, R = G.rooms.well;
    // (set) the well past the tick: the bucket, the gate, the bridge, the fight won, the recess seen
    Object.assign(G.flags, { w71_v: 1, w71_seen: true, w71_wash: true, w71_lifted: true, w71_gate: true, w71_bucket: true, w71_bridge: true, w71_far: true, w71_met: true, w71_tick: true, w71_boss: true, w71_recess: true, w71_lean: false });
    W.applyFlags(); G.step(0.2);
    G.hero.pos.set(R.center.x + 7.4, 0, R.center.z - 4.6); G.step(0.2);
    G.save(false); window.__snapL = localStorage.getItem('lba3_save_v1');
    G.flags.w71_lean = true; G.flags.pr_growth = true; G.save(false); window.__snap = localStorage.getItem('lba3_save_v1');
  });
  return { down, ev };
}
// load a snapshot, stand at (x, z) (set)
const fresh = (ev, x = 7.1, z = -4.6, snap = '__snap') => ev(([x, z, snap]) => {
  const G = game, R = G.rooms.well;
  // (the scene after Sendell, and the chapter's change it leads to, played out first: a load in the middle of it is
  //  not what a player can do)
  N308.play(120);
  localStorage.setItem('lba3_save_v1', window[snap]); G.startContinue('lba3_save_v1'); G.step(1); N308.play();
  G.hero.pos.set(R.center.x + x, G.hero.pos.y, R.center.z + z); G.hero.mp = Math.max(G.hero.mp, 8); G.step(0.3); P.settle();
  window.__toasts.length = 0; window.__sendell = 0; window.__said.length = 0;
  return { at: N308.L(), lit: N308.lit(), room: G.room?.id, heard: !!G.flags.sendellHeard, lean: !!G.flags.w71_lean, state: G.state };
}, [x, z, snap]);
// L: the time two throws take from the spot (a dry run), then the start that puts the line's moment between the second
// and the third press: the line is due at u = T_LOW + 0.8 of the first low water
async function leanRun(ev, order) {
  await fresh(ev, 7.4, -4.6, '__snapL');
  const d2 = await ev(() => { const G = game; N308.waitU(0.2); const t0 = G.time; N308.throwAt(2); N308.throwAt(0); return +(G.time - t0).toFixed(2); });
  const f = await fresh(ev, 7.4, -4.6, '__snapL');
  return ev(([order, d2, f]) => {
    const G = game, due = window.__PUMP.knock + window.__PUMP.pull + 0.8;
    const wait = N308.waitU(due - d2 - 0.05);   // (due 0.05 s after the second throw's ball is home: as he turns to the third)
    const throws = order.map((i) => N308.throwAt(i));
    return { f, d2, due: +due.toFixed(2), wait, throws, said: N308.leanSaid(), flag: !!G.flags.w71_lean, state: G.state };
  }, [order, d2, f]);
}

// ---------------------------------------------------------------- now
{
  const { browser, page } = await launch({ width: 960, height: 540, locale: 'en-US' });
  const { down, ev } = await recess(page, '?nocine');
  is('(set) in the well\'s recess past the tick, down by the well\'s prompt (played)', down, (v) => v.room === 'well' && v.state === 'play');
  // L: the line falls due between the second and the third press
  const L1 = await leanRun(ev, [2, 0, 1]);
  is('L. his line on the lean falls due between the 2nd and 3rd press (order 2 → 0 → 1): it waits; every press is made in play and throws; all three wake', L1,
    (v) => v.throws.every((t) => t.at[0] === 'play' && t.launched === 1) && v.throws.map((t) => t.lit).join() === '001,101,111' && v.throws[2].at[1] > v.due);
  const L1b = await ev(() => { const G = game; for (let k = 0; k < 90 && G.state !== 'cutscene'; k++) G.step(1 / 30); const st = G.state; N308.play(60); return { state: st, sendell: window.__sendell, said: N308.leanSaid(), heard: !!G.flags.sendellHeard }; });
  is('…then Sendell is called exactly once (the line, never said before her, is not said over her scene: as before)', L1b, (v) => v.state === 'cutscene' && v.sendell === 1 && v.said === 0);
  // L: he stops after two: the line is said once, at once (it was due), then the third wakes
  const L2 = await leanRun(ev, [2, 0]);
  const L2b = await ev(() => { const G = game; let t = 0; while (t < 20 && !G.flags.w71_lean) { G.step(1 / 30); t += 1 / 30; } const t1 = +t.toFixed(2); N308.play(); G.step(2); N308.play(); const third = N308.throwAt(1); return { after: t1, said: N308.leanSaid(), third }; });
  is('L. he stops after two: the line, held while he threw, is said once within 2 s of the ball\'s return (the same low water); then the third wakes', { L2, L2b },
    (v) => v.L2.throws.every((t) => t.at[0] === 'play' && t.launched === 1) && v.L2b.after < 2 && v.L2b.said === 1 && v.L2b.third.lit === '111');
  // B: a second tap in the follow-through, no turn (a crystal 1.6 m off: the ball is home before the arm)
  await fresh(ev);
  const B1 = await ev(() => {
    const G = game, B = G.ball, cb = G.hero.combat, n = G.rooms.well.nodes[0], l0 = window.__launch; P.face(n.x, n.z);
    P.tap('KeyF', 1 / 30); let k = 0; while (k < 60 && cb.throwing && !(cb.throwing.released && B.state === 'idle')) { G.step(1 / 60); k++; }
    const tail = !!cb.throwing?.released && B.state === 'idle';
    P.tap('KeyF', 1 / 30); for (let j = 0; j < 75; j++) G.step(1 / 30);
    return { tail, launched: window.__launch - l0, lit: N308.lit() };
  });
  is('B. F tapped again as the ball comes home, before the arm is back: it throws once the ball is in hand (two taps, two throws)', B1, (v) => v.tail && v.launched === 2 && v.lit === '100');
  // the order's regression from the spot that the follow-through could catch (the press right after each return)
  await fresh(ev);
  const run = await ev(() => { const out = { throws: [] }; for (const i of [2, 0, 1]) out.throws.push(N308.throwAt(i)); for (let k = 0; k < 90 && game.state !== 'cutscene'; k++) game.step(1 / 30); out.state = game.state; out.sendell = window.__sendell; return out; });
  is('order 2 → 0 → 1 from (7.1, -4.6), F pressed as soon as the ball is back (regression): one launch a press, each crystal wakes, Sendell is called once', run,
    (v) => v.throws.map((t) => t.lit).join() === '001,101,111' && v.throws.every((t) => t.launched === 1) && v.state === 'cutscene' && v.sendell === 1);
  // one tap is one throw (nothing kept from a tap that already threw)
  await fresh(ev);
  const one = await ev(() => { const G = game, B = G.ball, l0 = window.__launch; P.face(G.rooms.well.nodes[2].x, G.rooms.well.nodes[2].z); P.tap('KeyF', 1 / 30); for (let k = 0; k < 90; k++) G.step(1 / 30); return { launched: window.__launch - l0, ball: B.state, lit: N308.lit() }; });
  is('B. one tap of F is one throw (three seconds on: no second launch)', one, (v) => v.launched === 1 && v.ball === 'idle' && v.lit === '001');
  // F pressed again in the follow-through and held: it charges, as a held press does
  const held = await ev(() => {
    const G = game, B = G.ball, cb = G.hero.combat, n = G.rooms.well.nodes[0], keys = G.input.keys; P.face(n.x, n.z);
    P.tap('KeyF', 1 / 30); let k = 0; while (k < 60 && cb.throwing && !(cb.throwing.released && B.state === 'idle')) { G.step(1 / 60); k++; }
    const tail = !!cb.throwing?.released;
    keys.add('KeyF'); G.input.taps.add('KeyF'); G.step(1 / 60);
    let charging = false; for (let j = 0; j < 60 && !charging; j++) { G.step(1 / 60); charging = !!cb.throwing?.charging; }
    keys.delete('KeyF'); for (let j = 0; j < 90 && (B.state !== 'idle' || cb.throwing); j++) G.step(1 / 30);
    return { tail, charging, lit: N308.lit() };
  });
  is('B. F pressed again during the follow-through and held: once the ball is back it becomes a charge (and the charged throw wakes the crystal)', held, (v) => v.tail && v.charging && v.lit === '101');
  // a save between the second and the third crystal (the game's own, after the second): the third wakes on the first throw
  await fresh(ev);
  const sv = await ev(() => { const G = game; N308.throwAt(2); N308.throwAt(0); const nodes = G.flags.nodes; G.startContinue('lba3_save_v1'); G.step(1); N308.play(); G.step(0.3); P.settle();
    const after = { lit: N308.lit(), nodes: G.flags.nodes, at: N308.L() }; window.__sendell = 0; const t = N308.throwAt(1); for (let k = 0; k < 90 && G.state !== 'cutscene'; k++) G.step(1 / 30);
    return { nodes, after, third: t, state: G.state, sendell: window.__sendell }; });
  is('the game\'s save after the second crystal, loaded: two awake, the count 2, then the third wakes on the first throw and Sendell is called once', sv, (v) => v.nodes === 2 && v.after.lit === '101' && v.after.nodes === 2 && v.third.lit === '111' && v.third.launched === 1 && v.state === 'cutscene' && v.sendell === 1);
  // M: a throw from the recess that wakes nothing: the dark crystals glint; after two in a row, the line (once in a while)
  const f2 = await fresh(ev);
  const miss = await ev((f2) => {
    const G = game, out = { glints: [], toasts: [] }, P0 = G.particles.burst.bind(G.particles); let n = 0;
    G.particles.burst = (x, y, z, c, ...r) => { if (c === '#7fefff') n++; return P0(x, y, z, c, ...r); };
    for (let k = 0; k < 2; k++) { n = 0; const t = N308.throwAt(null, 7.6, -1.0); out.glints.push(n); out.toasts.push(window.__toasts.filter((x) => x === 'w71_aim_hint').length); out.lit = t.lit; out.launched = (out.launched || 0) + t.launched; }
    G.step(0.4); out.text = G.hud.toastEl?.textContent || '';
    for (let k = 0; k < 2; k++) N308.throwAt(null, 7.6, -1.0);
    out.again = window.__toasts.filter((x) => x === 'w71_aim_hint').length;
    G.particles.burst = P0; out.f2 = f2; return out; }, f2);
  is('M. two throws from the recess away from the crystals: both thrown, none woken; each makes the three dark crystals glint; the line comes after the second, and not again straight after', miss,
    (v) => v.launched === 2 && v.lit === '000' && v.glints.join() === '3,3' && v.toasts.join() === '0,1' && v.again === 1 && /dark crystal/.test(v.text));
  if (SHOTS) {
    fs.mkdirSync(OUT, { recursive: true });
    // (the toasts of the earlier runs cleared: the game's clock is stepped, a toast's own timer is the page's)
    await ev(() => { const G = game; G.hud.toastEl?.replaceChildren(); N308.throwAt(null, 7.6, -1.0); const A = G.story.chapters[0].well._aim; if (A) A.told = -1e9; N308.throwAt(null, 7.6, -1.0); G.step(0.05); G.renderer.render(); });
    await page.screenshot({ path: OUT + 'miss-hint.png', timeout: 600000 });
    console.log('SHOT ' + OUT + 'miss-hint.png (automated runtime only, SwiftShader)');
  }
  await browser.close();
}
// ---------------------------------------------------------------- ?node308=old (a browser of its own: a fresh profile)
{
  const { browser, page } = await launch({ width: 960, height: 540, locale: 'en-US' });
  const { ev } = await recess(page, '?nocine&node308=old');
  const L0 = await leanRun(ev, [2, 0, 1]);
  is('?node308=old, L: the same start: the line opens at the third press, which throws nothing; crystals 2 and 0 awake, 1 dark (2/3, the report\'s result)', L0,
    (v) => v.throws[0].at[0] === 'play' && v.throws[1].at[0] === 'play' && v.throws[2].at[0] === 'dialog' && v.throws.map((t) => t.lit + '/' + t.launched).join(' ') === '001/1 101/1 101/0');
  await fresh(ev);
  const B0 = await ev(() => {
    const G = game, B = G.ball, cb = G.hero.combat, n = G.rooms.well.nodes[0], l0 = window.__launch; P.face(n.x, n.z);
    P.tap('KeyF', 1 / 30); let k = 0; while (k < 60 && cb.throwing && !(cb.throwing.released && B.state === 'idle')) { G.step(1 / 60); k++; }
    const tail = !!cb.throwing?.released && B.state === 'idle';
    P.tap('KeyF', 1 / 30); for (let j = 0; j < 75; j++) G.step(1 / 30);
    const out = { tail, launched: window.__launch - l0 };
    for (let j = 0; j < 2; j++) N308.throwAt(null, 7.6, -1.0);
    out.hint = window.__toasts.filter((x) => x === 'w71_aim_hint').length;
    return out;
  });
  is('?node308=old, B and M: the second tap in the follow-through throws nothing (two taps, one throw); no line after two misses', B0, (v) => v.tail && v.launched === 1 && v.hint === 0);
  await browser.close();
}
const fails = done();
process.exit(fails ? 1 : 0);
