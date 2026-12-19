import { launch, checker } from './lib/boot.mjs';
const { browser, page, errs } = await launch({ width: 1280, height: 720, locale: process.argv[2] || 'he-IL' });
const { check, done } = checker({ info: 'always' });
await page.goto((process.env.GAME_URL || 'http://localhost:8123/') + '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : ''), { waitUntil: 'load', timeout: 180000 });   // (QUERY=puzzles206=1: the suite once with a URL switch on)
// (PUZZLES-206, QUERY=puzzles206=1: the lid gives only at the hinge that squeaks: the kick from that side of the rim)
const P206 = !/puzzles206=old/.test(process.env.QUERY || '');   // (the default since APPROVALS-1, 1.12)
// (the title is up once the loading card is gone: a fixed wait was too short on a loaded machine)
await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing, null, { timeout: +process.env.BOOT_TIMEOUT || 300000 });
await page.screenshot({ path: 'P0-title.png', timeout: 180000 });
await page.click('[data-act="new"]', { timeout: 120000 });
const ev = (f, a) => page.evaluate(f, a);
const log = (...a) => console.log(...a);
// a story step's end state, judged (R7-VERDICTS): PASS/FAIL with the values it read
const is = (label, v, ok) => { check(label, !!ok(v), v); return v; };
const shot = async (n) => { await ev(() => { game.renderer.render(); game.behMenu.render(game.renderer.renderer, 1 / 60); }); await page.screenshot({ path: n, timeout: 180000 }); };
await ev(() => {
  const G = window.game; G.testFreeze = true;
  window.T = {
    tap(c) { G.input.taps.add(c); G.step(1 / 60); },
    hold(c, s) { G.input.keys.add(c); G.step(s); G.input.keys.delete(c); },
    tp(x, z, a = 0) { const h = G.hero; h.pos.set(x, G.physics.groundAt(x, z), z); h.angle = a; h.onGround = true; h.vy = 0; G.camRig.lba.init = false; G.step(0.1); },
    face(o) { const h = G.hero; h.angle = Math.atan2(o.x - h.pos.x, o.z - h.pos.z); },
    talkAll(max = 40) { for (let i = 0; i < max && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } G.step(0.8); },
    npc(id) { return G.npcs.find((n) => n.def.id === id); },
    near(id, d = 1.6) { const n = T.npc(id); const h = G.hero; const a = n.angle; h.pos.set(n.pos.x + Math.sin(a) * d, n.pos.y, n.pos.z + Math.cos(a) * d); h.onGround = true; T.face(n.pos); G.step(0.05); },
    talk(id) { T.near(id); T.tap('KeyE'); G.step(0.05); T.talkAll(); },
    p() { return G.hero.pos.toArray().map((v) => +v.toFixed(1)); },
    // by the well, its prompt up (a resident walking by can take it for a moment: WORLD-LIFE). A line of his own that
    // opens on the way is read first, as a player does (ORDER-70: the lane pipe's line waits until he has walked on
    // from the pipe, so after Zoé it can open as he reaches the well; E then closes it, it does not look at the well)
    atWell() { const w = G.world.well; for (let i = 0; i < 30; i++) { if (G.state === 'dialog') T.talkAll(); T.tp(w.x - 2.2, w.z, Math.PI / 2); if (G.state === 'play' && /^(well)$/.test(G.findInteractable()?.kind)) break; G.step(0.5); } },
  };
});
await shot('P1-intro.png');
await ev(() => T.talkAll(60));
is('the intro ends: in play in the house, no ball yet', await ev(() => [game.state, game.room?.id, game.flags.intro, game.hero.hasBall]), (v) => v[0] === 'play' && v[1] === 'house' && v[2] === true && v[3] === false);
await shot('P2-house.png');
// try to leave without the ball
await ev(() => { const e = game.room.exits[0]; game.step(1.2); T.tp(e.x, e.z, Math.PI); game.step(0.3); });
is('leaving without the ball: refused with a line, still in the house', await ev(() => [game.state, game.room?.id]), (v) => v[0] === 'dialog' && v[1] === 'house');
await ev(() => T.talkAll());
// cupboard
await ev(() => { const s = game.room.searches[0]; T.tp(s.x + 0.3, s.z, -Math.PI / 2); T.tap('KeyE'); game.step(0.05); T.talkAll(); });
is('the cupboard gives the ball', await ev(() => [game.hero.hasBall, game.state]), (v) => v[0] === true && v[1] === 'play');
// CAMPAIGN-1 (story/hometap.js), OPENING-TUT: the kitchen tap turned by hand (dry: the pipe knocks, Arthur heard it all
// morning); optional: the door waits only for the ball (Arthur's cup step is gone)
await ev(() => { const H = game.story.chapters[0].home.parts.house; T.tp(H.front.x, H.front.z + 0.25, Math.PI); T.tap('KeyE'); for (let i = 0; i < 300 && !game.flags.pr_tap; i++) { game.step(0.05); if (game.state === 'dialog') T.talkAll(); } });
is('the kitchen tap tried by hand: dry, the pipe knocks; the objective stays the well', await ev(() => [game.flags.pr_tap, game.state, game.story.objective()]), (v) => v[0] === true && v[1] === 'play' && /well/i.test(v[2]) && !/cup/i.test(v[2]));
await shot('P2b-tap.png');
// leave the house
await ev(() => { const e = game.room.exits[0]; T.tp(e.x, e.z + 1.6, Math.PI); game.step(1.6); T.tp(e.x, e.z, Math.PI); game.step(1.2); });
is('out of the house, in play', await ev(() => [game.state, game.room?.id ?? 'outdoor', T.p()]), (v) => v[0] === 'play' && v[1] === 'outdoor');
await shot('P3-outside.png');
// CAMPAIGN-1: the knocking followed outside: the garden standpipe tried by hand (OPENING-TUT), the pipe at the pump room's
// door up the lane as he passes it (the room is shut in this chapter); Zoé is in the yard, back from next door
await ev(() => {
  const hm = game.story.chapters[0].home, Y = hm.parts.yard, K = game.world.pumpKiosk, f = game.flags;
  T.tp(Y.front.x, Y.front.z, Y.hand.a); T.tap('KeyE'); for (let i = 0; i < 120 && !f.pr_yard; i++) { game.step(0.05); if (game.state === 'dialog') T.talkAll(); } game.step(0.5); T.talkAll();
  T.tp(K.pipe.x + 1.3, K.pipe.z + 0.7, 0); for (let i = 0; i < 80 && !f.pr_lane; i++) game.step(0.05); game.step(1.3); T.talkAll();
  T.tp(K.door.x + 0.6, K.door.z, -Math.PI / 2); T.tap('KeyE'); game.step(0.05); window.__kiosk = [game.state, game.room?.id ?? 'outdoor']; T.talkAll();
});
is('the knocking followed: the garden pipe by hand, the lane pipe (the pump room shut); Zoé in the yard by the door', await ev(() => { const f = game.flags, z = T.npc('zoe'), d = game.world.houses[0].door; return [!!f.pr_yard, !!f.pr_lane, window.__kiosk, +Math.hypot(z.pos.x - d.x, z.pos.z - d.z).toFixed(1)]; }), (v) => v[0] && v[1] && v[2][0] === 'dialog' && v[2][1] === 'outdoor' && v[3] < 7);
// Zoé first (CH1-LONGER: this order; tests/playthrough/01 meets Mira first): the kettle crystals from next door
// (from in front of her: she faces Twinsen's door)
await ev(() => { T.near('zoe', 1.5); T.tap('KeyE'); game.step(0.05); T.talkAll(); });
is("Zoé gives next door's kettle crystals (Mira's proof)", await ev(() => [game.flags.pr_kettle, game.flags.key]), (v) => v[0] === true && !v[1]);
// the well
await ev(() => { T.atWell(); T.tap('KeyE'); game.step(0.05); T.talkAll(); });
is('the well looked at', await ev(() => [game.flags.wellSeen, game.flags.key]), (v) => v[0] === true);
await ev(() => { T.near('gilbert', 1.8); game.step(0.2); });
await shot('P4-argument.png');
await ev(() => T.talk('gilbert'));
is('Gilbert and Mira: with the crystals, Mira gives the lid key', await ev(() => [game.flags.key, game.hero.hasKey, !!game.flags.pr_miraNo]), (v) => v[0] === true && v[1] === true && v[2] === false);
// the lid: rusted; the ball bounces off; a kick in Aggressive (E) opens it
await ev(() => { T.atWell(); T.tap('KeyE'); game.step(0.05); T.talkAll(); });
is('the lid: unlocked but rusted to the rim', await ev(() => [game.flags.pr_lidStuck, game.flags.pr_lidOpen, game.story.chapters[0].lid.lock.visible]), (v) => v[0] === true && !v[1] && v[2] === false);
await ev((P206) => { T.tap('Digit3'); game.step(0.1); if (P206) { const w = game.world.well; for (let i = 0; i < 30; i++) { T.tp(w.x + 0.3, w.z - 1.65, 0); T.face(w); if (game.findInteractable()?.kind === 'well') break; game.step(0.5); } } }, P206);
is('Aggressive: the well\'s prompt is a kick', await ev(() => game.findInteractable()?.label), (v) => v === 'p_kick');
await ev(() => { T.tap('KeyE'); game.step(1.2); T.talkAll(); T.tap('Digit1'); });
is('the kick opens the lid (it swings up)', await ev(() => [game.flags.pr_lidOpen, +game.story.chapters[0].lid.pivot.rotation.x.toFixed(2)]), (v) => v[0] === true && v[1] > 1.5);
// the harbour bell before Xil: Doran wakes, grumbles, no stamp yet
await ev(() => { const B = game.story.chapters[0].bell; T.tp(B.x + 5, B.z, -Math.PI / 2); T.face(B); game.ball.state = 'idle'; T.tap('KeyF'); game.step(2.5); T.talkAll(); });
is('the ball rings the bell: Doran awake, no stamp without Xil\'s errand', await ev(() => [game.flags.pr_bell, game.flags.stamp, T.npc('doran').forceAnim]), (v) => v[0] === true && !v[1] && v[2] == null);
await ev(() => T.talk('xil'));
is('Xil met at the pier', await ev(() => [game.flags.metXil, game.flags.rope]), (v) => v[0] === true);
await shot('P5-pier.png');
await ev(() => T.talk('doran'));
is("Doran's stamp", await ev(() => game.flags.stamp), (v) => v === true);
await ev(() => T.talk('xil'));
is("Xil's rope", await ev(() => game.flags.rope), (v) => v === true);
// kids
await ev(() => T.talk('tim'));
is('the kids asked', await ev(() => [game.flags.kidsAsked, game.flags.overheard]), (v) => v[0] === true);
await ev(() => { const t = T.npc('tim'); T.tp(t.pos.x - 6, t.pos.z, Math.PI / 2); T.tap('Digit4'); game.input.keys.add('ArrowUp'); for (let i = 0; i < 300 && game.state === 'play'; i++) game.step(1 / 60); game.input.keys.delete('ArrowUp'); });
is('the kids overheard (discreet)', await ev(() => [game.state, game.flags.overheard]), (v) => v[1] === true);
await shot('P6-overhear.png');
await ev(() => { T.talkAll(); T.tap('Digit1'); T.talk('tim'); game.step(1.5); const c = game.pickups.list.find((p) => p.type === 'clover' && !p.id); if (c) { game.hero.pos.set(c.pos.x, game.hero.pos.y, c.pos.z); game.step(0.3); } });
is('Tim confesses, his clover picked up', await ev(() => [game.flags.timConfessed, game.hero.clovers]), (v) => v[0] === true && v[1] > 0);
is('an objective is set (the well)', await ev(() => document.querySelector('#pause-objective').textContent), (v) => v.length > 0);
// the warm stones on top of the bay rocks (put on the top rock: the jumps are tests/playthrough/01's)
await ev(() => { const S = game.story.chapters[0].stones; T.tp(S.x + 0.6, S.z - 0.4, Math.atan2(-0.6, 0.4)); game.hero.pos.y = S.top; game.step(0.3); T.tap('KeyE'); game.step(0.05); T.talkAll(); });
is('the warm stones taken: kashes, the Warm Stone', await ev(() => [game.flags.pr_stones, game.hero.coins, game.story.items().some((i) => i.id === 'warmstone')]), (v) => v[0] === true && v[1] >= 10 && v[2] === true);
// down the well
await ev(() => { T.atWell(); T.tap('KeyE'); game.step(0.05); T.talkAll(); game.step(1); T.talkAll(); });
is('down the well', await ev(() => [game.state, game.room?.id, game.flags.inWell]), (v) => v[0] === 'play' && v[1] === 'well' && v[2] === true);
// FACE-ACT-1 (5.12): on landing his hand goes to the warm water (touchPool, 3.3 s), then his cave lines; they are read
// here before the bottom's flags, or they open mid-scene and hold Sendell's call (it waits for play)
log('cave lines', await ev(() => { const h = game.hero; for (let i = 0; i < 120 && (h.actT > 0 || game.state !== 'play'); i++) { if (game.state === 'dialog') T.talkAll(); else game.step(0.05); } return [game.state, +h.actT.toFixed(2)]; }));
await shot('P7-cave.png');
// WELL-71: the well's bottom is tests/well-71.mjs's (the bucket, the wash room, the strainer tick, played there); here its
// flags (set), and from the recess the ball readied: it pulls to the wall, Sendell's scene
await ev(() => { const G = game, R = G.rooms.well, W = G.story.chapters[0].well; Object.assign(G.flags, { w71_seen: true, w71_gate: true, w71_bucket: true, w71_bridge: true, w71_met: true, w71_boss: true, w71_recess: true, w71_lean: true }); W.applyFlags(); T.tp(R.center.x + 7.4, R.center.z - 4.4, Math.PI); [0, 1, 2].forEach((i) => W.wakeNode(i)); for (let i = 0; i < 30 && G.state !== 'cutscene'; i++) G.step(0.1); });
log('cutscene', await ev(() => game.state));
await ev(() => game.step(2.3));
await shot('P9-pull.png');
await ev(() => { game.step(1); T.tap('KeyE'); game.step(1.2); });
await shot('P10-sendell.png');
await ev(() => T.talkAll());
is("Sendell's words end the prologue", await ev(() => [game.state, game.flags.prologueDone]), (v) => v[1] === true);
await shot('P11-end.png');
// the prologue flows straight into chapter 1 (fade, title card, morning dialogue)
await ev(() => { game.step(1.2); T.talkAll(); game.step(0.5); });
is('chapter 1 reached and started', await ev(() => [game.flags.chapter, game.flags.c1_started]), (v) => v[0] === 1 && v[1] === true);
is("chapter 1's morning: in play, an objective set", await ev(() => [game.state, game.room?.id ?? 'outdoor', T.p(), document.querySelector('#pause-objective').textContent]), (v) => v[0] === 'play' && v[3].length > 0);
const save = await ev(() => JSON.parse(localStorage.getItem('lba3_save_v1')));
is('saved in chapter 1 with the ball', { room: save.room, flags: Object.keys(save.flags).length, ball: save.hero.hasBall, chapter: save.flags.chapter }, (v) => v.ball === true && v.chapter === 1);
const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);
