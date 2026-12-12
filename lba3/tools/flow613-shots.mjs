// FLOW-613: the before/after pictures of a wave (the play camera, the objective panel up). One run per side:
//   SERVE=1 node tools/flow613-shots.mjs before   (?flow613=old)      SERVE=1 node tools/flow613-shots.mjs after
// then python3 tools/flow613-sheet.py <wave> to lay them out in captures/flow613/wave-<wave>.jpg.
// WAVE=1 (default): the yard's tap and barrels, the journal's Hint, the well locked and looked down, the stations.
// Automated runtime only (SwiftShader, headless Chromium): staged states, not a played route.
import { launch, open } from '../tests/lib/boot.mjs';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const SIDE = process.argv[2] === 'before' ? 'before' : 'after';
const WAVE = process.env.WAVE || '1';
const OUT = fileURLToPath(new URL(`../captures/flow613/w${WAVE}-${SIDE}/`, import.meta.url));
mkdirSync(OUT, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
const shot = async (n) => { await ev(() => { game.renderer.render(); }); await page.screenshot({ path: OUT + n + '.jpg', type: 'jpeg', quality: 82, timeout: 180000 }); console.log('shot', n); };
await open(page, '?nocine' + (SIDE === 'before' ? ({ 1: '&flow613=old', '1b': '&flow613a=old', 2: '&flow613b=old', 3: '&flow613c=old' }[WAVE] || '&flow613=old') : ''));
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await ev(() => { game.testFreeze = true; game.step(1.2); P.yardFirst = false; });
// (the objective panel shown, as after a new goal)
const panel = () => ev(() => { const H = game.hud; H._goal = null; game.updateObjective(); game.step(0.3); });
const journal = (n) => ev((n) => { P.settle(); P.tap('KeyI', 0.2); if (game.inventory.tab !== 'journal') P.tap('Tab', 0.2); for (let i = 0; i < n; i++) P.tap('Space', 0.2); }, n);
const shut = () => ev(() => { if (game.state === 'inventory') P.tap('KeyI', 0.2); P.settle(); game.step(0.3); });

if (WAVE === '1') {
  // 1 the yard, the tap step: out of the door, as a player comes out (Zoé's errand, the crystals looked at)
  await ev(() => {
    const sp = game.room.searches.find((x) => x.id === 'cupboard'); P.go(sp.x, sp.z, { tol: 1.2 }); P.use(sp.x, sp.z);
    for (let i = 0; i < 40 && game.state !== 'play'; i++) { if (game.state === 'found') P.tap('KeyE', 0.2); P.settle(); }
    game.step(1.2); const e = game.room.exits.find((x) => x.to === 'outdoor'); P.through(e.x, e.z); P.settle(); game.step(1.0);
    P.talk('zoe'); for (let i = 0; i < 40 && game.state !== 'play'; i++) { if (game.state === 'found') P.tap('KeyE', 0.2); P.settle(); }
    game.step(1.6); P.tap('KeyI', 0.3); P.tap('KeyI', 0.3); P.settle(); game.step(1.6);
    // (back at the door, facing out into the yard: the view a player has on stepping out)
    const d = game.world.houses[0].door; P.go(d.x + 1.2, d.z - 0.6, { tol: 0.4 }); P.settle(); P.face(d.x + 4, d.z - 1); game.step(1.5);
  });
  await panel(); await shot('1-yard-tap');
  // 2 the barrels step (the tap tried, the Dino-Fly petted)
  await ev(() => {
    const Y = game.story.cur.home.parts.yard; P.use(Y.x, Y.z, { near: 1.2, kind: 'h_yard' }); P.settle(); game.step(2.0);
    const D = game.world.pets.find((q) => q.id === 'dinofly'); if (game.hero.behaviour !== 'discreet') P.tap('F4', 0.1); P.use(D.x, D.z, { near: 2.0, kind: 'pet' }); P.settle(); game.step(0.4); P.tap('F1', 0.1); game.step(1.4);
    P.go(-45.3, 73.0, { tol: 0.4 }); P.settle(); const R = game.story.cur.home.parts.barrel; P.face(R.x0, R.z0); game.step(1.0);
  });
  await panel(); await shot('2-yard-barrels');
  if (SIDE === 'after') { await journal(2); await shot('3-journal-hint-barrels'); await shut(); await shot('3b-barrels-asked'); }
  // 4 the well, locked (staged: the yard let go, the well seen) — the square, the objective panel
  const stage = (flags) => ev((flags) => {
    const G = game, f = G.flags; Object.assign(f, { pr_yardOk: true, wellSeen: true }, flags);
    const W = G.world.well; if (Math.hypot(G.hero.pos.x - W.x, G.hero.pos.z - W.z) > 8) { for (let k = 0; k < 4; k++) { const r = P.go(W.x + 4, W.z + 3, { tol: 1.0, maxT: 200 }); P.settle(); if (r.r !== 'state:dialog') break; } } P.face(W.x, W.z); G.step(1.0); G.updateObjective(); G.step(0.3);
  }, flags);
  await stage({}); await panel(); await shot('4-well-locked');
  await stage({ key: true, pr_lidOpen: true, pr_deep: true }); await panel(); await shot('5-well-too-deep');
  if (SIDE === 'after') { await journal(2); await shot('5b-journal-hint-rope'); await shut(); }
  // 6 the stations, 3/5 on Citadel
  await ev(() => { const G = game, f = G.flags; Object.assign(f, { prologueDone: true, intro: true, chapterKey: 'network', chapter: 13, c10_started: true, c10_valves: true, c10_light: true, c10_mill: true }); G.updateObjective(); G.step(0.3); });
  await panel(); await shot('6-stations');
  if (SIDE === 'after') { await journal(2); await shot('6b-journal-hint-stations'); await shut(); }
}
if (WAVE === '1b') {
  // 1 the first view out of the front door, as a player steps out with the ball (the camera as the game puts it)
  await ev(() => {
    const sp = game.room.searches.find((x) => x.id === 'cupboard'); P.go(sp.x, sp.z, { tol: 1.2 }); P.use(sp.x, sp.z);
    for (let i = 0; i < 40 && game.state !== 'play'; i++) { if (game.state === 'found') P.tap('KeyE', 0.2); P.settle(); }
    game.step(1.2); const e = game.room.exits.find((x) => x.to === 'outdoor'); P.through(e.x, e.z); P.settle(); game.step(1.2);
  });
  await panel(); await shot('1-out-of-the-door');
  // 2 the tap step, at the door, turned to the tap's side (Zoé asked nothing yet)
  await ev(() => {
    P.talk('zoe'); for (let i = 0; i < 40 && game.state !== 'play'; i++) { if (game.state === 'found') P.tap('KeyE', 0.2); P.settle(); }
    game.step(1.6); P.tap('KeyI', 0.3); P.tap('KeyI', 0.3); P.settle(); game.step(1.6);
    const d = game.world.houses[0].door; P.go(d.x + 1.6, d.z - 0.4, { tol: 0.4 }); P.settle(); P.face(d.x + 1.0, d.z + 3); game.step(1.5);
  });
  await panel(); await shot('2-tap-step');
  // 2c his hand on the tap's handle, from where he stands for it (the bucket clear of his legs?)
  await ev(() => { const Y = game.story.cur.home.parts.yard, F = Y.hand.front; P.go(F.x, F.z, { tol: 0.3 }); P.settle(); P.face(Y.x, Y.z); game.step(0.3); P.tap('KeyE', 0.1); game.step(0.65); });
  await shot('2c-hand-on-tap');
  // 3 the Dino-Fly step (the tap tried)
  await ev(() => { const Y = game.story.cur.home.parts.yard; P.settle(); P.use(Y.x, Y.z, { near: 1.2, kind: 'h_yard' }); P.settle(); game.step(2.0); for (let i = 0; i < 20 && game.state !== 'play'; i++) { P.tap('KeyE', 0.2); P.settle(); } game.step(1.0);
    const D = game.world.pets.find((q) => q.id === 'dinofly'); P.go(D.x + 5, D.z + 2, { tol: 1.0 }); P.settle(); P.face(D.x, D.z); game.step(1.0); });
  await panel(); await shot('3-dino-step');
  // 4 the well looked down, the rope needed: Tobb with a coil of rope on his way from the stall to the quay
  const t4 = await ev(() => {
    const G = game, f = G.flags; Object.assign(f, { pr_yardOk: true, wellSeen: true, key: true, pr_lidOpen: true, pr_deep: true }); G.updateObjective();
    const W = G.world.well; for (let k = 0; k < 4; k++) { const r = P.go(W.x + 4, W.z + 3, { tol: 1.0, maxT: 200 }); P.settle(); if (r.r !== 'state:dialog') break; }
    const T = G.walkers?.res?.find((r) => r.def.id === 'tobb'); if (!T) return { tobb: false };
    let n = 0; for (; n < 2400 && !(T.carrying === 'rope' && Math.hypot(T.pos.x - W.x, T.pos.z - W.z) > 6); n++) G.step(0.25);
    for (let k = 0; k < 12; k++) G.step(0.25);
    G.hero.pos.x = T.pos.x + 4; G.hero.pos.z = T.pos.z + 3; P.settle(); P.face(T.pos.x, T.pos.z); G.step(0.4); G.updateObjective();
    return { tobb: true, carrying: T.carrying, t: n * 0.25 };
  });
  console.log('tobb', JSON.stringify(t4));
  await panel(); await shot('4-square-rope');
  // 5 25 s of play with nothing done: the goal panel and the arrow
  await ev(() => { P.settle(); for (let i = 0; i < 25 * 20; i++) game.step(0.05); });
  await shot('5-idle-25s');
}
if (WAVE === '2') {
  // 0 the stations again (wave 1's sheet was taken before the optional row stopped being "Next:")
  await ev(() => { const G = game, f = G.flags; Object.assign(f, { hasBall: true, pr_yardOk: true, wellSeen: true }); G.hero.hasBall = true; G.exitRoom?.(G.world.houses[0].door, true); for (let i = 0; i < 20; i++) G.step(0.05);
    const W = G.world.well; for (let k = 0; k < 4; k++) { const r = P.go(W.x + 4, W.z + 3, { tol: 1.0, maxT: 200 }); P.settle(); if (r.r !== 'state:dialog') break; } P.face(W.x, W.z); G.step(1.0);
    Object.assign(f, { prologueDone: true, intro: true, chapterKey: 'network', chapter: 13, c10_started: true, c10_valves: true, c10_light: true, c10_mill: true }); G.updateObjective(); G.step(0.3); });
  await panel(); await shot('0-stations');
  // the lift (chapter 3): Kell met, the chain not hooked; at the lift's foot, as a player arrives from the lane
  const lift = (flags, dial) => ev(({ flags, dial }) => {
    const G = game, f = G.flags;
    for (const k of Object.keys(f)) if (/^(c10_|zt_|c2_|c4_)/.test(k)) delete f[k];
    Object.assign(f, { chapterKey: 'zeelich', chapter: 2, c2_started: true, zt_v: 1, zt_brel: true }, flags);
    if (G.room?.id !== 'zeelich') { G.enterRoom('zeelich', null, true); G.step(0.5); }
    const C = G.story.chapters.find((c) => c.key === 'zeelich'); C.applyFlags?.(); G.story.refreshCast?.(); for (let i = 0; i < 6; i++) G.step(0.1);
    const L = G.regions.built('zeelich').lift; if (dial != null) { C.lift.dial = dial; L.setState({ ...L.state, dial }); }
    // (put at the lift's foot, as one arrives from the lane: the staged state, not a walk)
    const to = dial != null ? L.spots.irsa : L.spots.kell, h = G.hero, x = to.x + 1.2, z = to.z + 1.2, gy = G.physics.groundAt(x, z, L.y0 + 2);
    h.pos.set(x, Number.isFinite(gy) ? gy : L.y0, z); P.settle(); P.face(L.deck.x, L.deck.z); G.step(0.6); G.updateObjective(); G.step(0.3);
  }, { flags, dial });
  await lift({ zt_kell: true }); await panel(); await shot('1-lift-kell');
  await ev(() => { P.tap('KeyM', 0.4); game.step(0.3); }); await shot('1m-lift-map'); await ev(() => { if (game.state !== 'play') P.tap('KeyM', 0.3); P.settle(); });
  if (SIDE === 'after') { await journal(3); await shot('1b-journal-hint-lift'); await shut(); await shot('1c-lift-asked'); }
  await lift({ zt_kell: true, zt_hook: true }); await panel(); await shot('2-lift-hooked');
  // the bench: the dial at the right setting, not yet cranked
  await lift({ zt_kell: true, zt_hook: true, zt_bell: true, zt_feed: true, zt_ride: true, zt_shove: true, zt_water: true, zt_irsa: true, zt_irsa2: true }, 2); await panel(); await shot('3-bench-dial-right');
  if (SIDE === 'after') { await journal(2); await shot('3b-journal-hint-bench'); await shut(); }
  // the wind-pump (chapter 4): the gear freed, the joint spraying
  await ev(() => {
    const G = game, f = G.flags;
    for (const k of Object.keys(f)) if (/^(zt_|c2_)/.test(k)) delete f[k];
    Object.assign(f, { chapterKey: 'dig', chapter: 3, c4_started: true, c4_pumpTask: true, c4_gear1: true });
    G.enterRoom('desert', G.rooms.desert?.dock, true, true); G.step(0.5);
    const C = G.story.chapters.find((c) => c.key === 'dig'); C.applyFlags?.(); for (let i = 0; i < 6; i++) G.step(0.1);
    const D = G.regions.built('desert'); P.go(D.pump.joint.x + 5, D.pump.joint.z + 3, { tol: 2, maxT: 240 }); P.settle(); P.face(D.pump.joint.x, D.pump.joint.z); G.step(0.6); G.updateObjective(); G.step(0.3);
  });
  await panel(); await shot('4-pump-leak');
  if (SIDE === 'after') { await journal(2); await shot('4b-journal-hint-pump'); await shut(); }
}
if (WAVE === '3') {
  // chapters 5-8: no hint after a time alone. The toasts are read from the HUD's log and drawn on the shot as they were
  // (the toast lasts a few seconds; the shot is taken the moment the time runs out)
  const wait = (secs, re) => ev(({ secs, re }) => { const G = game; G.hud.toastLog = []; for (let i = 0; i < secs * 4; i++) { G.step(0.25); if (re && (G.hud.toastLog || []).some((x) => new RegExp(re).test(x))) break; } return G.hud.toastLog || []; }, { secs, re });
  // 1 the gorge: the tree rocked by the ball, still standing, 45 s (the pole's line came at 40 s)
  await ev(() => { const G = game, f = G.flags; G.exitRoom?.(G.world.houses[0].door, true); G.step(0.3);
    Object.assign(f, { prologueDone: true, intro: true, chapterKey: 'pass', chapter: 5, c6_started: true, c6_rocked: true });
    G.enterRoom('hamalayi', null, true); G.step(0.5); G.updateObjective(); G.step(0.1); P.settle();
    const T = G.regions.built('hamalayi').gorge.tree; P.go(T.x + 4, T.z + 3, { tol: 1.0, maxT: 120 }); P.settle(); P.face(T.x, T.z); G.step(0.5); });
  console.log('gorge toasts', JSON.stringify(await wait(46, 'old pole')));
  await shot('1-gorge-45s');
  // 2 three balls at the tree (staged: the identity the throws give the Hint): the one offer
  await ev(() => { const G = game, T = G.regions.built('hamalayi').gorge.tree; G.hud.toastLog = []; for (let i = 0; i < 3; i++) { G.story.h613.tried('ball:' + Math.round(T.x / 1.5) + ',' + Math.round(T.z / 1.5)); G.step(0.25); } for (let i = 0; i < 4; i++) G.step(0.25); });
  await shot('2-gorge-3-tries');
  await journal(3); await shot('3-gorge-hint-solution'); await shut();
  // 4 the depot's gap known, by the depot, 50 s (the "Tim and Lulu" line came at 45 s)
  await ev(() => { const G = game, f = G.flags; for (const k of Object.keys(f)) if (/^c6_/.test(k)) delete f[k];
    G.exitRoom?.(G.world.houses[0].door, true); G.step(0.3);
    Object.assign(f, { chapterKey: 'evacuation', chapter: 7, c8_started: true, c8_home: true, c8_gilbert: true, c8_gap: true }); G.updateObjective(); G.step(0.1); P.settle();
    const h = G.hero; h.pos.set(-84, G.physics.groundAt(-84, -70), -70); h.reanchor = true; G.step(0.2); P.face(-90, -72); G.step(0.8); });
  console.log('depot toasts', JSON.stringify(await wait(50, 'Tim and Lulu')));
  await shot('4-depot-50s');
  await journal(3); await shot('5-depot-hint-solution'); await shut();
}
await browser.close();
