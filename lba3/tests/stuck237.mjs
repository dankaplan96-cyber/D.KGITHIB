// STUCK-237 (the main tester again, 30.11): in the network chapter he had asked Mira once (she took him down to the valve
// room) and left it before setting the valves; she was cast down there from then on and the only way down is with her: no
// Mira in the Water Office and no door. Now she waits in the office until the valves are set and takes him down again.
// Built on STUCK-218's set-up (the tester, 30.11, chapter 14 of the expanded campaign = the network): (1) the chapter saves as it opens, while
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
  await page.goto((process.env.GAME_URL || 'http://localhost:8123/') + '?nocine&nettwo=old', { waitUntil: 'load', timeout: 180000 });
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

const r = await ev(() => {
  const G = game, f = G.flags; T.talkAll();
  Object.assign(f, { c10_started: true, c10_pulse: true, c10_mill: true, c10_light: true, c10_miraAsk: true, nw_gauge: true }); G.hero.hasPulse = true;
  // he went down with her once and came back up: the office now
  G.enterRoom('office', null, true); for (let i = 0; i < 40 && G.trans; i++) G.step(0.1); G.story.refreshCast(); G.step(0.5); T.talkAll();
  const m = T.npc('mira'), here = !!m && m.present !== false && m.group?.visible !== false && Math.hypot(m.pos.x - G.hero.pos.x, m.pos.z - G.hero.pos.z) < 30;
  const before = { room: G.room?.id, miraHere: here };
  T.talk('mira'); for (let i = 0; i < 60 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') T.talkAll(); G.step(0.1); } G.step(0.5); T.talkAll();
  const m2 = T.npc('mira');
  return { before, after: { room: G.room?.id, miraNear: !!m2 && Math.hypot(m2.pos.x - G.hero.pos.x, m2.pos.z - G.hero.pos.z) < 8, valves: (G.R?.valves || G.rooms?.valves)?.valves?.length ?? null }, miss: T.miss.slice() };
});
is('in the Water Office after leaving the valve room unset: Mira is there', r, (v) => v.before.room === 'office' && v.before.miraHere);
is('asked again, she takes him down to the valve room, and she is there with him', r, (v) => v.after.room === 'valves' && v.after.miraNear && !v.miss.length);
check('no page errors', errs.length === 0, errs.slice(0, 5));
const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);
