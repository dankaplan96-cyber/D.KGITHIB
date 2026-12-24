// STUCK-218 (the tester, 30.11, chapter 14 of the expanded campaign = the network): (1) the chapter saves as it opens, while
// Baldino's plan is still being told; a load (or a closed game) in that talk left c10_started unset: the objective stayed
// "Hear Baldino out", Baldino only said "Five relays, five friends", no relay could be set and Hesk never came. Talking to
// Baldino now plays the plan again. (2) Oku's old mill: the small-key door's trigger (KEYS-CLOVER) lay under the first
// stair-stones and took him inside from the second; a door with a floor height now fires from its own floor only.
// Automated runtime only (SwiftShader). SERVE=1 node tests/stuck218.mjs
// NETTWO-2412 (row 528): this suite plays the chapter's five stations (?nettwo=old, and every save from before it); the two-station way is
// tests/nettwo2412.mjs's.
import { launch, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const { browser, page, errs } = await launch({ width: 960, height: 540 });
const { check, done } = checker({ info: 'always' });
const ev = (f, a) => page.evaluate(f, a);
const log = (...a) => console.log(...a);
// a story step's end state, judged (R7-VERDICTS): PASS/FAIL with the values it read
const is = (label, v, ok) => { check(label, !!ok(v), v); return v; };
const assists = [];   // ball targets that did not fall to throws (REV-TY-3 N4)
const MAX_THROWS = +(process.env.C10_MAX_THROWS ?? 120);   // throws per drone before the assist (0 forces it: checks the verdict)
const shot = async (n) => { await ev(() => game.renderer.render()); await page.screenshot({ path: n, timeout: 180000 }); };
const boot = async (mode) => {
  await page.goto((process.env.GAME_URL || 'http://localhost:8123/') + '?nocine&nettwo=old' + (process.env.QUERY ? '&' + process.env.QUERY : ''), { waitUntil: 'load', timeout: 180000 });
  await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: 240000 });
  await page.evaluate(() => { game.testFreeze = true; });
  if (mode) await page.click(`[data-act="${mode}"]`, { timeout: 180000 });
  await ev(() => {
    const G = window.game; G.testFreeze = true;
    window.T = {
      tap(c) { G.input.taps.add(c); G.step(1 / 60); },
      talkAll(max = 80) { for (let i = 0; i < max && G.state !== 'play' && G.state !== 'ending'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } G.step(0.3); },
      tp(x, z, a = 0, y = null) { const h = G.hero; h.pos.set(x, y == null ? G.physics.groundAt(x, z) : G.physics.groundAt(x, z, y + 1), z); h.angle = a; h.onGround = true; h.vy = 0; h.vel?.set(0, 0); if (G.camRig.lba) G.camRig.lba.init = false; G.step(0.1); },
      npc(id) { return G.npcs.find((n) => n.def.id === id); },
      // stand 1.4 m from the NPC facing them and press E: in front of them first, then round them, on the first free
      // spot where the prompt is theirs (so the test does not hang on which way they happen to face; REV-TY-5 T1)
      talk(id) { const n = T.npc(id); const h = G.hero, P = G.physics;
        let spot = null;
        for (let k = 0; k < 12 && !spot; k++) {
          const a = n.angle + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 6, x = n.pos.x + Math.sin(a) * 1.4, z = n.pos.z + Math.cos(a) * 1.4;
          if (P.blockedAt(x, z, n.pos.y, 0.3)) continue;
          h.pos.set(x, n.pos.y, z); h.onGround = true; h.vy = 0; h.angle = Math.atan2(n.pos.x - x, n.pos.z - z);
          if (G.findInteractable()?.npc === n) spot = [x, z];
        }
        if (!spot) T.miss.push(id);
        G.step(0.8); h.angle = Math.atan2(n.pos.x - h.pos.x, n.pos.z - h.pos.z); T.tap('KeyE'); G.step(0.05); T.talkAll(); },
      miss: [],
      // (CAMPAIGN-8: a friend's takeover, Mira's reading, a radio call: scenes in play; wait them out, reading what is said)
      wait(max = 400) { for (let i = 0; i < max && (G.story._nw?.busy || G.state === 'dialog' || G.hero.actT > 0 || G.hero.steer || G.trans); i++) { if (G.state === 'dialog') T.talkAll(); else G.step(0.1); } G.step(0.2); },
      useAt(x, z, y = null) { T.tp(x + 0.9, z + 0.3, 0, y); G.hero.angle = Math.atan2(x - G.hero.pos.x, z - G.hero.pos.z); G.step(0.3); T.tap('KeyE'); G.step(1.6); T.talkAll(); },
      // walk onto an exit and let the room change happen
      exit(to) { const e = G.room.exits.find((x) => x.to === to); if (!e) return 'no exit ' + to; T.tp(e.x, e.z, 0, e.y ?? Math.max(G.hero.pos.y, G.room.deckY ?? -1e9) + 0.5); G.step(1.6); T.talkAll(); return G.room?.id ?? 'out'; },
      // throw at a ball target from a few metres away; fall back to applying the hit
      hit(tg) {
        const h = G.hero;
        for (let i = 0; i < 6 && !tg.done; i++) {
          const a = i * 1.05, r = 3.5;
          T.tp(tg.x - Math.sin(a) * r, tg.z - Math.cos(a) * r);
          h.angle = Math.atan2(tg.x - h.pos.x, tg.z - h.pos.z);
          G.ball.state = 'idle'; h.hp = h.maxHp ?? 10;
          T.tap('Digit1'); T.tap('KeyF'); G.step(1.4); T.talkAll();
        }
        if (tg.done) return 'thrown';
        G.story.ballHit({ x: tg.x, y: tg.y, z: tg.z }); G.step(0.2); T.talkAll();
        return tg.done ? 'forced' : 'FAILED';
      },
      door(d) { T.tp(d.x, d.z + 1.5); G.step(1.2); T.tp(d.x, d.z); G.step(1.2); T.talkAll(); return G.room?.id ?? 'out'; },
      out() { const e = G.room.exits[0]; T.tp(e.x, e.z); G.step(1.6); T.talkAll(); return G.room?.id ?? 'out'; },
      f() { return { ...G.flags }; },
      obj() { return document.querySelector('#pause-objective')?.textContent || ''; },
    };
  });
};


await boot('new');
await ev(() => { const G = game; T.talkAll(); Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 8, chapterKey: 'council', c1_water: true, c1_done: true, c1_plan: true, c2_shield: true, c2_mill_north: true, c2_mill_east: true, c2_mill_south: true,
    c5_dallanOK: true, c5_relief: true, c5_vent: true, c6_up: true, c6_trip2: true, c6_thawed: true, c7_vent: true, c8_mira: true, c8_fort: true, c8_depot: true, c8_zoeDone: true, c9_started: true, c9_vote: true,
    cn_v: 1, cn_closed: true, cn_kell: true, cn_log: true, cn_stop: true, cn_isoGot: true, cn_isoA: true, cn_isoB: true, cn_iso: true, cn_lane: true, exp_base: 1 }); delete G.flags.exp;   // (CAMPAIGN-7: chapter 9 ended with the isolator on Kell's feed box) (exp_base: the base campaign, the network straight after the council; the expanded campaign's chapter 10 has its own test, tests/exp-throttle.mjs)
  G.hero.hasBall = true; G.story.chapters.find((c) => c.key === 'council')?.thread?.applyFlags?.();   // (chapter 9's flags, put on as a load would: Mill Lane's lift up on the isolator)
  G.story.nextChapter(); G.step(0.5); });
// (1) the plan cut short: the chapter has saved as it opened (c10_started unset); reload that save and Continue
is('the chapter saved as it opened, the plan still being told', await ev(() => [game.flags.chapterKey, !!game.flags.c10_started, game.state]), (v) => v[0] === 'network' && v[1] === false);
await boot('continue');
// (GEN-323, scene323.js: the save made as the chapter opened holds the chapter before it, marked, so the load plays the
//  opening again by itself, the plan included; ?gen323=old (QUERY=gen323=old): the load stands in the chapter with the
//  plan untold, and STUCK-218's talk to Baldino is the way on)
const OLD323 = /gen323=old/.test(process.env.QUERY || '');
is(OLD323 ? 'after the load: still "Hear Baldino out", no relay, no pulse' : 'after the load: the opening plays again by itself, the plan with it (started, the pulse)', await ev(() => { const G = game; G.step(1.0);
  for (let k = 0; k < 900 && (G.trans || G.state !== 'play' || G.scene323?.live); k++) { if (G.state === 'dialog') { G.input.taps.add('KeyE'); G.step(0.05); } else G.step(0.1); }
  T.talkAll(); return [G.flags.chapterKey, !!G.flags.c10_started, T.obj(), !!G.hero.hasPulse, G.room?.id ?? 'out']; }), (v) => v[0] === 'network' && (OLD323 ? v[1] === false && !v[3] : v[1] === true && v[3]));
is('talking to Baldino plays the plan again: started, the pulse, the relays objective', await ev(() => { const G = game; if (G.room?.id !== 'workshop' && G.R?.workshop) G.enterRoom('workshop', null, true); G.step(1.0); T.talk('baldino'); T.wait(); T.talkAll(); return [!!G.flags.c10_started, !!G.hero.hasPulse, T.obj(), T.miss.slice()]; }), (v) => v[0] && v[1] && /relay/i.test(v[2]) && !v[3].length);
is('Baldino after that: his usual line, the plan not replayed', await ev(() => { const G = game; const said = []; const s0 = G.say.bind(G); G.say = (n, t, ...r) => { said.push(Array.isArray(t) ? t.join(' ') : String(t)); return s0(n, t, ...r); }; T.talk('baldino'); T.talkAll(); G.say = s0; return said; }), (v) => v.length >= 1 && v.length <= 2 && !v.some((s) => /Five stations, five friends, one minute|Five stations: the mains under Citadel/.test(s)));   // (TEXT-613: the plan's first line, either wording)

// (3) the tester's own way on from there: Oku asked, the mill braked with the ball, the small-key door open; up the
// stair-stones by input (jumps), the relay on the gallery by E
await page.addScriptTag({ path: fileURLToPath(new URL('./lib/player.js', import.meta.url)) });
is('braked, the small-key door open: up the stair-stones by input to the gallery, not into the mill; the relay set', await ev(() => { const G = game;
  Object.assign(G.flags, { c10_okuAsk: true, c10_millBraked: true, kc_door_mill: true, kc_key_mill: true });
  if (P.here() !== 'zeelich') P.enter('zeelich'); P.settle(); G.story.kc.buildZeelich?.(); G.story.applyFlags?.(); G.step(0.5); P.settle();
  const m = G.rooms.zeelich.mills[0]; m.setSpinning?.(false);
  const rooms = []; const e0 = G.enterRoom.bind(G); G.enterRoom = (id, ...r) => { rooms.push(id); return e0(id, ...r); };
  const r = P.climbOldMill(); P.settle();
  const mt = G.rooms.zeelich.millTop; let u = null;
  for (let k = 0; k < 3 && !G.flags.c10_mill; k++) { u = P.use(mt.x, mt.z, { near: 1.2 }); P.settle(); }
  G.enterRoom = e0;
  return { top: r.top, rooms, inMill: rooms.includes('kc_mill'), mill: !!G.flags.c10_mill, room: G.room?.id, obj: T.obj() }; }), (v) => v.top && !v.inMill && v.mill);

// (2) the old mill's small-key door against its stair-stones
is('the mill door fires from the ground only (not from the stair-stones over it)', await ev(() => { const G = game;
  G.flags.kc_door_mill = true; G.regions.ensure('zeelich', 'test'); G.enterRoom('zeelich', null, true); G.step(0.5); G.story.kc.buildZeelich?.();
  const d = G.story.doors().find((q) => q.room === 'kc_mill'); if (!d) return ['no door'];
  const h = G.hero, res = [];
  for (const dy of [2.19, 1.09, 0]) { if (G.room?.id !== 'zeelich') G.enterRoom('zeelich', null, true); G.doorCool = 0; G.trans = null; h.pos.set(d.x, d.y + dy, d.z); h.onGround = true; const dd = Math.hypot(h.pos.x - d.x, h.pos.z - d.z); G.checkDoors(); for (let k = 0; k < 60 && G.trans; k++) G.step(0.05); res.push([dy, G.room?.id, +dd.toFixed(2), +h.pos.y.toFixed(2), !!G.room?.outdoor, G.doorCool, !!G.trans]); }
  return [d.y, d.yTol, res]; }), (v) => Array.isArray(v[2]) && v[2][0][1] === 'zeelich' && v[2][1][1] === 'zeelich' && v[2][2][1] === 'kc_mill');

check('no page errors', errs.length === 0, errs.slice(0, 5));
const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);
