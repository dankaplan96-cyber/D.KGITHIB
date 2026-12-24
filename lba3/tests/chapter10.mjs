// Chapter 10 playthrough (Baldino's network; chapter 14 of the expanded campaign): jump to the end of chapter 9 → Baldino's
// workshop → Oku's mill (#27: his sack hoist ridden up, the shaft stalled by a pulse, the relay) → the spaceship to Citadel (PLANET-1: the planets are joined by spaceship
// only) → Mira's valve room (three valves) → the lighthouse (Zoé, Arthur, the dials) → Hesk's glider to Desert Island
// (Ilka, the relay on the bore, three drones) → the Hamalayi (Pim, Sefa's dome: the relay, the telescope) → the
// glider to Citadel, the walk into the station's yard → Baldino's code box at the bore (SHAFT-CITADEL) → chapter 11.
// Steps move by teleport (a LOGIC test), except the lamp room: from the stair top Zoé, each dial and the way back
// down are walked to by input (tests/lib/player.js), with Zoé and Arthur standing by (GATE-1 B-1).
// CAMPAIGN-8 (wave 6, story/netline.js): the chapter begins with the thread on (nextChapter → begin): the isolator off Kell's
// feed box on Mill Lane (Irsa takes the switch), Arthur's count on the radio from home (he is not in the lamp room), Mira's
// reading of her gauge, each friend taking the handle as he lets go (Mira, Zoé, Ilka, Yorna; Pim at a mirror, Dallan at
// the relay), and the code line's joint at the station: a try in a knock is thrown off, a try in the rest after the fourth
// holds. The takeovers are waited out (T.wait); the lamp room is still played by input.
// Verdict: CHAPTER 10 DONE only when every ball target (the three drones) fell to throws (#27: the mill is the hoist now); if any
// had to be beaten through its own rule (an ISO assist, logged), the run ends CHAPTER 10 ASSISTED with exit code 2.
// It plays the base campaign (exp_base): the expanded campaign's chapter 14 adds OG-6 at the mill (tests/oren-coils.mjs).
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
  await page.goto((process.env.GAME_URL || 'http://localhost:8123/') + '?nocine&nettwo=old' + (process.env.QUERY ? '&' + process.env.QUERY : ''), { waitUntil: 'load', timeout: 180000 });   // (QUERY=puzzles207=1: the suite once with a URL switch on)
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
      useAt(x, z, y = null) { T.tp(x + 0.9, z + 0.3, 0, y); G.hero.angle = Math.atan2(x - G.hero.pos.x, z - G.hero.pos.z); G.step(0.3); T.tap('KeyE'); if (G.closeup613) { P.cu(); P.cuClose(); } G.step(1.6); T.talkAll(); },   // (CLOSEUP-613 wave 3: E at a valve opens the valve room's close-up: that wheel turned there, then Esc)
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
// the player-input harness (window.P: keys, the game's own time step, A* over its collision): the lighthouse's dials
// are walked to by input (B-1), the rest of the chapter still moves between steps by teleport
await page.addScriptTag({ path: fileURLToPath(new URL('./lib/player.js', import.meta.url)) });
await ev(() => { T.useOn = (x, z) => { const G = game; T.tp(x, z); G.step(0.2); T.tap('KeyE'); G.step(1.4); T.talkAll(); };
  T.fly = (i) => { const G = game, n = T.npc('hesk'), h = G.hero; h.pos.set(n.pos.x + Math.sin(n.angle) * 1.4, n.pos.y, n.pos.z + Math.cos(n.angle) * 1.4); h.angle = Math.atan2(n.pos.x - h.pos.x, n.pos.z - h.pos.z); G.step(0.8); T.tap('KeyE'); G.step(0.05);
    for (let k = 0; k < 80 && G.state === 'dialog'; k++) { G.input.taps.add('KeyE'); G.step(0.05); } G.step(0.2); if (G.state !== 'shop') return ['no menu: ' + G.state, n.present, +n.pos.x.toFixed(1), +n.pos.z.toFixed(1), +h.pos.x.toFixed(1), +h.pos.z.toFixed(1), G.npcs.filter((m) => m.present && m.distTo(h) < 4).map((m) => m.def.id), G.story.cur.region(), G.room?.id]; document.querySelector(`#shop .item[data-i="${i}"]`).click(); for (let k = 0; k < 30; k++) { G.step(0.1); T.talkAll(); } return G.room?.id ?? 'out'; };
  // the spaceship between the planets (travel.js): stand by the pad, E, the menu's only stop
  T.ship = (pid) => { const G = game, p = G.travel.points[pid], L = p.landing; T.tp((p.x + L.x) / 2, (p.z + L.z) / 2); G.hero.angle = Math.atan2(p.x - G.hero.pos.x, p.z - G.hero.pos.z); G.step(0.3); const it = G.findInteractable(); T.tap('KeyE'); G.step(0.2); if (G.state !== 'shop') return ['no menu: ' + G.state, it?.kind]; const items = [...document.querySelectorAll('#shop .item')].map((b) => b.querySelector('span').textContent); document.querySelector('#shop .item[data-i="0"]').click(); for (let k = 0; k < 30; k++) { G.step(0.1); T.talkAll(); } return [G.room?.id ?? 'out', items]; }; });

is('chapter 10 (network) starts in Baldino\'s workshop, the relays objective set', await ev(() => { const G = game; T.talkAll(); Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 8, chapterKey: 'council', c1_water: true, c1_done: true, c1_plan: true, c2_shield: true, c2_mill_north: true, c2_mill_east: true, c2_mill_south: true,
    c5_dallanOK: true, c5_relief: true, c5_vent: true, c6_up: true, c6_trip2: true, c6_thawed: true, c7_vent: true, c8_mira: true, c8_fort: true, c8_depot: true, c8_zoeDone: true, c9_started: true, c9_vote: true,
    cn_v: 1, cn_closed: true, cn_kell: true, cn_log: true, cn_stop: true, cn_isoGot: true, cn_isoA: true, cn_isoB: true, cn_iso: true, cn_lane: true, exp_base: 1 }); delete G.flags.exp;   // (CAMPAIGN-7: chapter 9 ended with the isolator on Kell's feed box) (exp_base: the base campaign, the network straight after the council; the expanded campaign's chapter 10 has its own test, tests/exp-throttle.mjs)
  G.hero.hasBall = true; G.story.chapters.find((c) => c.key === 'council')?.thread?.applyFlags?.();   // (chapter 9's flags, put on as a load would: Mill Lane's lift up on the isolator)
  G.story.nextChapter(); G.step(0.5); T.talkAll(); return [G.flags.chapterKey, G.room?.id ?? 'out', G.flags.c10_started, T.obj()]; }), (v) => v[0] === 'network' && v[2] === true && v[3].length > 0);
await shot('C10-00-workshop.png');
// #27 PACE (story/millhoist.js): the old mill's second way up. Chapter 3 took the gearbox's cog, so the sails turn Oku's
// sack hoist: ridden with the sails turning, by the game's own interaction (E at the sling) and the ride's own steps (no
// teleport); on the gallery the turning shaft refuses the relay; one pulse (K) at the gearbox stalls it, and the relay
// goes on in the stall. The old way (brake, stones) is tests/playthrough/13-network.mjs's; here only its guard: held
// sails, a sling that won't budge.
is('Oku on Zeelich names his sack hoist (and to leave the brake alone)', await ev(() => { const G = game; window.__said = []; const s0 = G.say.bind(G); G.say = (n, t, ...r) => { window.__said.push(Array.isArray(t) ? t.join(' ') : t); return s0(n, t, ...r); };
  T.out(); T.talk('oku'); return [G.room?.id, G.flags.c10_okuAsk, window.__said.slice(-2)]; }), (v) => v[0] === 'zeelich' && v[1] === true && v[2].some((l) => /sack hoist/.test(l) && /brake/.test(l)));
is('the sails held: the sling will not budge (nothing changed)', await ev(() => { const G = game, m = G.rooms.zeelich.mills[0], H = G.story.cur.hoist, h = G.hero, p = H.at(4.75);
  m.setSpinning(false); T.tp(p.x + 0.6, p.z); h.angle = Math.atan2(p.x - h.pos.x, p.z - h.pos.z); G.step(0.3); const it = G.findInteractable()?.kind; T.tap('KeyE'); G.step(0.3); T.talkAll();
  const r = [it, H.st.mode, window.__said.slice(-1)[0], !!G.flags.c10_millBraked]; m.setSpinning(true); for (let i = 0; i < 30; i++) G.step(0.1); return r; }), (v) => v[0] === 'c10hoist' && v[1] === 'rest' && /won't budge/.test(v[2]) && !v[3]);
{ const r0 = await ev(() => { const G = game, H = G.story.cur.hoist, h = G.hero, p = H.at(4.75);
    T.tp(p.x + 0.6, p.z); h.angle = Math.atan2(p.x - h.pos.x, p.z - h.pos.z); G.step(0.3); const it = G.findInteractable()?.kind; window.__t0 = G.time;
    T.tap('KeyE'); G.step(0.1); for (let k = 0; k < 40 && G.state === 'dialog'; k++) { G.input.taps.add('KeyE'); G.step(0.05); }
    for (let k = 0; k < 60 && !(H.st.mode === 'ride' && H.st.t > 1.6); k++) G.step(0.05);
    return { it, state: G.state, mode: H.st.mode, said: window.__said.slice(-1)[0] }; });
  check("the sling (E): Oku's word, and the ride starts with the sails turning", r0.it === 'c10hoist' && r0.mode === 'ride' && r0.state === 'cutscene' && /clouds/.test(r0.said), r0);
  await shot('C10-01a-hoist.png');
  const r1 = await ev(() => { const G = game, H = G.story.cur.hoist, h = G.hero, F = H.frame();
    for (let k = 0; k < 200 && (G.state !== 'play' || H.st.mode === 'ride'); k++) G.step(0.05);
    G.step(0.6); return { state: G.state, mode: H.st.mode, secs: +(G.time - window.__t0).toFixed(1), y: +(h.pos.y - F.y).toFixed(2), onGround: h.onGround, r: +Math.hypot(h.pos.x - F.x, h.pos.z - F.z).toFixed(2) }; });
  check('up the rope, along the jib, down onto the gallery: standing on its planks', r1.state === 'play' && Math.abs(r1.y) < 0.15 && r1.onGround && r1.r > 3.0 && r1.r < 3.95, r1);
  await shot('C10-01b-gallery.png'); }
{ const w = await ev(() => { const G = game, H = G.story.cur.hoist, F = H.frame(), h = G.hero, a = -0.3, x = F.x + Math.sin(a) * 3.45, z = F.z + Math.cos(a) * 3.45;
    const gw = P.go(x, z, { tol: 0.4, maxT: 20, fight: false }); P.settle(); let how = 'walked: ' + gw.r;
    if (Math.hypot(h.pos.x - x, h.pos.z - z) > 0.8 || Math.abs(h.pos.y - F.y) > 0.3) { T.tp(x, z, 0, F.y); how += ' (then placed)'; }
    P.face(F.mt.x, F.mt.z); G.step(0.3); const it = G.findInteractable()?.kind; T.tap('KeyE'); G.step(0.3); T.talkAll();
    return { how, it, said: window.__said.slice(-1)[0], mill: !!G.flags.c10_mill, y: +(h.pos.y - F.y).toFixed(2) }; });
  check('on the gallery, the sails turning: the relay will not go on (the shaft spins; the pulse is named)', w.it === 'c10millspin' && !w.mill && /pulse/.test(w.said), w);
  const p = await ev(() => { const G = game, H = G.story.cur.hoist, F = H.frame(), h = G.hero, m = G.rooms.zeelich.mills[0];
    h.combat.equip('pulse', true); P.settle(); P.face(F.mt.x, F.mt.z); P.tap('KeyK', 0.05); G.step(0.4); const stalled = H.stalled(); T.talkAll();
    const speed = +m.speed.toFixed(2), it = G.findInteractable()?.kind, said = window.__said.slice(-1)[0];
    T.tap('KeyE'); G.step(1.6); T.talkAll(); h.combat.equip('ball', true); P.settle();
    return { stalled, speed, it, said, mill: !!G.flags.c10_mill, spinning: m.spinning, braked: !!G.flags.c10_millBraked, obj: T.obj() }; });
  check("one pulse (K) at the gearbox stalls the shaft (Oku: she's stopped); the relay set in the stall (1/5); the sails turn again; the brake never thrown", p.stalled && p.speed < 0.2 && /stopped/.test(p.said) && p.it === 'c10mill' && p.mill && p.spinning && !p.braked && p.obj.length > 0, p); }
await shot('C10-01-mill.png');
is('Hesk is not on Zeelich (no glider to another planet)', await ev(() => [T.npc('hesk')?.present ?? null, game.story.cur.region()]), (v) => v[0] !== true && v[1] === 'zeelich');
is('CAMPAIGN-8 Mill Lane: the isolator off Kell\'s feed box; Irsa takes the switch as he lets go (her hands on it), the lift still up; the isolator in his pocket', await ev(() => { const G = game, L = G.rooms.zeelich.lift; T.tp(L.isoAt.front.x + 0.3, L.isoAt.front.z - 1.2); const r = P.use(L.isoAt.x, L.isoAt.z, { near: 0.6, kind: 'nw_unclip' }); T.wait(); const n = T.npc('zl_irsa');
  return [r.target?.kind, G.flags.nw_irsa, n.rig.anim, +Math.hypot(n.pos.x - L.feed.x, n.pos.z - L.feed.z).toFixed(2), G.story.items().some((i) => i.id === 'iso'), L.isoShown(), +(L.deckY - L.y0).toFixed(1), T.obj()]; }),
  (v) => v[0] === 'nw_unclip' && v[1] === true && v[2] === 'tinker' && v[3] < 0.9 && v[4] && v[5] === false && v[6] > 3);
await shot('C10-01b-irsa.png');
is('the spaceship to Citadel', await ev(() => T.ship('zeelich_port')), (v) => v[0] === 'out');
is('CAMPAIGN-8 on Citadel: Arthur on the radio from home counts the kitchen pipe (four now); his place is at home by the radio, not the lamp room', await ev(() => { T.wait(); const p = game.story.cur.thread.place('arthur'); return [game.flags.nw_arthur, p && +p.x.toFixed(1), p?.anim]; }), (v) => v[0] === true && v[1] > 990 && v[1] < 1010 && v[2] === 'tinker');
await shot('C10-02-citadel-landing.png');
is('Mira sends him to the valve room; CAMPAIGN-8: she reads the fortress gauge before anyone acts (the needle kicks four and rests)', await ev(() => { const o = game.world.houses.find((h) => h.id === 'water').door; const r = T.door(o); T.talk('mira'); game.step(1.5); T.talkAll(); T.wait();
  const T2 = game.story._nw; for (let t = 0; t < 4 && !(T2.phase() > 2.0 && T2.phase() < 2.1); t += 1 / 30) game.step(1 / 30);   // (one whole cycle from the rest)
  const V = game.rooms.valves, gs = V.gauges.set, rec = []; V.gauges.set = (vals) => { rec.push(vals[0]); gs.call(V.gauges, vals); }; for (let t = 0; t < 3.0; t += 1 / 30) game.step(1 / 30); V.gauges.set = gs;
  const base = Math.min(...rec); let peaks = 0, up = false; for (const x of rec) { const k = x > base + 0.1; if (k && !up) peaks++; up = k; }
  return [r, game.flags.c10_miraAsk, game.room?.id, game.flags.nw_gauge, peaks]; }), (v) => v[0] === 'office' && v[1] === true && v[2] === 'valves' && v[3] === true && v[4] === 4);
is("the valve room's relay: the three gauges level; CAMPAIGN-8: Mira takes the wheel he held as he lets go (her hands on it)", await ev(() => { const V = game.rooms.valves; for (const i of [0, 1, 2]) { const v = V.valves[i]; T.useAt(v.x, v.z); } T.wait(); const m = T.npc('mira'), w = V.valves[game.flags.nw_wheel ?? 0];
  return [game.story.cur.gaugeLevels(), game.flags.c10_valves, game.flags.nw_mira, m.rig.anim, +Math.hypot(m.pos.x - w.x, m.pos.z - (w.z - 0.72)).toFixed(2)]; }), (v) => v[0].every((x) => x === v[0][0]) && v[1] === true && v[2] === true && v[3] === 'use' && v[4] < 0.8);
await shot('C10-03-valves.png');
is('out of the valve room and the office', await ev(() => { const a = T.exit('valves-out'); const b = T.out(); return [a, b]; }), (v) => v[1] === 'out');
// REV-TY-5 T1 (for players): at a dial (a plain search until Zoé has asked) within her reach, facing Zoé, E is hers.
// (B-1: she now waits by the stair top, out of talk reach of every dial, so no dial's search can take her prompt;
// the check then records that.) Back at the stair top afterwards, where the stairs bring him up.
const facedZoe = await ev(() => { const G = game, h = G.hero, L = G.rooms.lighttop; T.door({ x: -107.5, z: 94.2 }); const z = T.npc('zoe');
  const [s, d] = L.searches.filter((x) => /^dial/.test(x.id)).map((x) => [x, Math.hypot(z.pos.x - x.x, z.pos.z - x.z)]).sort((a, b) => a[1] - b[1])[0];
  let e = 'out of reach';
  if (d < 2.2) { T.tp(s.x, s.z); h.angle = Math.atan2(z.pos.x - h.pos.x, z.pos.z - h.pos.z); const it = G.findInteractable(); e = it?.npc?.def.id || it?.spot?.id || it?.kind || null; T.tp(L.spawn.x, L.spawn.z, L.spawn.a); }
  return { nearest: s.id, d: +d.toFixed(2), e, room: G.room?.id, at: [+h.pos.x.toFixed(2), +h.pos.z.toFixed(2)] }; });
log('at the dial nearest Zoé, facing her, E is for', facedZoe);
// B-1 (GATE-1): from here on the lamp room is played by input (P: keys and the game's time step, no teleport)
is('Zoé at the lighthouse top asks for the dials (walked to from the stair top, by input)', await ev(() => { const r = game.room?.id ?? 'out'; const z = T.npc('zoe'); const before = [z.present, +z.pos.x.toFixed(1), +z.pos.z.toFixed(1), game.state]; const t = P.talk('zoe'); return [r, before, game.state, game.flags.c10_zoeAsk, t.r, t.to, +game.hero.pos.x.toFixed(1), +game.hero.pos.z.toFixed(1)]; }), (v) => v[0] === 'lighttop' && v[1][0] === true && v[2] === 'play' && v[3] === true && v[4] === 'talked');
// each of the three dials, walked to by input past Zoé and Arthur as they stand (both solid: SOLID-NPC) and turned
// once with E (B-1: they stood between the stairs and the dial bank, no dial was in reach)
const dialWalk = await ev(() => { const G = game, L = G.rooms.lighttop, h = G.hero, out = [];
  const people = ['zoe', 'arthur'].map((id) => { const n = T.npc(id); return [id, n.present, +n.pos.x.toFixed(2), +n.pos.z.toFixed(2)]; });
  for (const i of [1, 2, 3]) {
    const s = L.searches.find((x) => x.id === 'dial' + i), before = (G.flags.c10_dials || [0, 1, 2])[i - 1];
    const r = P.use(s.x, s.z, { near: 0.8, part: i - 1 });   // (CLOSEUP-613 wave 3: E opens the dials' close-up; this dial picked there and turned once)
    out.push({ cu: !!r.closeup, dial: i, r: r.r, target: r.target?.kind, from: +Math.hypot(h.pos.x - s.x, h.pos.z - s.z).toFixed(2), turned: (G.flags.c10_dials || [0, 1, 2])[i - 1] !== before });
  }
  return { people, out, trace: P.trace.slice(-6) }; });
check('B-1: every lighthouse dial is walked to from the stairs by input and turns (E), with Zoé and Arthur standing by', dialWalk.out.length === 3 && dialWalk.out.every((d) => d.r === 'used' && d.target === 'c10dial' && d.turned), dialWalk);
is('the lighthouse dials set by input, the relay (3/5); CAMPAIGN-8: Zoé comes round and takes the dial bank as he lets go (Arthur is at home)', await ev(() => { const L = game.rooms.lighttop; for (let pass = 0; pass < 3 && !game.flags.c10_light; pass++) for (const i of [1, 2, 3]) { if (game.flags.c10_light || game.story._nw?.busy) break; const s = L.searches.find((x) => x.id === 'dial' + i); P.use(s.x, s.z, { near: 0.8, part: i - 1 }); P.settle(); } T.wait(); const z = T.npc('zoe');
  return [game.flags.c10_dials, game.flags.c10_light, T.obj(), game.flags.nw_zoe, z.rig.anim, T.npc('arthur')?.present && game.room?.id === 'lighttop' && T.npc('arthur').pos.x > 1590 && T.npc('arthur').pos.x < 1610]; }), (v) => v[1] === true && v[2].length > 0 && v[3] === true && v[4] === 'tinker' && !v[5]);
await shot('C10-04-lighthouse.png');
// the cast is put back on its spots when the relay is done (Story.refreshCast): he must still get from the dial bank
// back down the stairs (B-1: it shut him in front of the cabinet)
is('B-1: after the relay, down the stairs from the dial bank by input', await ev(() => { const h = game.hero, from = [+h.pos.x.toFixed(2), +h.pos.z.toFixed(2)]; const r = P.exitTo('outdoor-lighthouse'); return [from, r.r, game.room?.id ?? 'out']; }), (v) => v[2] === 'out');
is("Hesk's glider to Desert Island", await ev(() => { if (game.room?.id === 'lighttop') T.exit('outdoor-lighthouse'); const L = game.story.cur.landing('citadel'); T.tp(L.x, L.z); return T.fly(1); }), (v) => v === 'desert');
await shot('C10-05-desert-landing.png');
is('Ilka; the bore relay set; CAMPAIGN-8: he opens the relief wheel, Ilka takes it as he lets go; the drones come', await ev(() => { T.talk('ilka'); const b = game.rooms.desert.bore; T.useAt(b.x, b.z); T.wait(); const n = T.npc('ilka'); return [game.flags.c10_ilka, game.flags.c10_boreRelay, game.story.cur.boreDrones().filter((e) => e.present).length, game.flags.nw_ilka, n.rig.anim]; }), (v) => v[0] === true && v[1] === true && v[2] > 0 && v[3] === true && v[4] === 'tinker');
// the bore fight, two waves (DIFFICULTY): the three drones first (they come one after another), then Vesk's clone, the Grobo
// guard and the sentry. Each by throws (the AI uses unseeded Math.random, so an enemy can dodge many throws in a row): each
// throw from a fresh side and distance, aimed again a moment before it leaves the hand (a charged one at an armoured guard,
// a sentry's shield: hold F); up to 120 throws per enemy. Only one still standing after that is beaten through its own damage
// rule, and that is logged as ISO.
await ev(() => { window.beat = (list, MAXT, charged) => { const G = game, h = G.hero, out = [], iso = [];
  for (const d of list) {
    let n = 0;
    for (; n < MAXT && d.alive; n++) {
      const a = Math.PI / 2 + n * 2.4, r = 2.8 + (n % 3) * 0.5, x = d.pos.x - Math.sin(a) * r, z = d.pos.z - Math.cos(a) * r;
      h.pos.set(x, G.physics.groundAt(x, z), z); h.onGround = true; h.vy = 0; h.hp = h.maxHp; h.mp = h.mpMax; G.ball.state = 'idle'; G.combatDir.grace = 0;
      h.angle = h.angleTo(d); G.step(0.05); h.angle = h.angleTo(d);
      if (charged) { G.input.keys.add('KeyF'); G.input.taps.add('KeyF'); G.step(1.3); G.input.keys.delete('KeyF'); G.step(1.0); } else { T.tap('KeyF'); G.step(1.0); }
      if (G.state === 'dialog') T.talkAll();
    }
    if (d.alive) { d.damage(99, null); G.step(0.5); out.push(d.def.id + ': ISO assist after ' + n + ' throws'); iso.push(d.def.id + ' killed by its damage rule after ' + n + ' throws'); } else out.push(d.def.id + ': thrown (' + n + ' throws)');
  }
  return [out, iso]; }; });
// (the heart and the flask of the break: noted as they fall. They come down 1.1 m from him, and hurt or short of magic he takes
//  them at once, so a look at what still lies there a few seconds later found none: 22.12, the same on v248)
await ev(() => { const G = game, sp = G.pickups.spawn; window.__fell = []; G.pickups.spawn = function (...q) { const p = sp.apply(this, q); if (p.loot) window.__fell.push(p.type + ':' + p.loot + ':' + Math.hypot(p.pos.x - G.hero.pos.x, p.pos.z - G.hero.pos.z).toFixed(1)); return p; }; });
const drones = await ev((MAXT) => { const G = game; const r = beat(G.story.cur.boreDrones(), MAXT, false);
  for (let i = 0; i < 20; i++) { G.step(0.2); T.talkAll(); }
  return [...r, G.story.cur.boreDrones().map((d) => d.alive), G.flags.c10_boreW2, G.flags.c10_bore]; }, MAX_THROWS);
is("wave 1 (the drones) beaten: wave 2 is on, the station is not done yet", drones, (v) => v[2].every((a) => a === false) && v[3] === true && !v[4]);
for (const a of drones[1]) { assists.push('drone ' + a); log('ISO  drone ' + a); }
is('the break: a heart and a flask fell by him, the clone is out of the cabin, the guard not yet, the sentry holds the gate', await ev(() => { const G = game, lk = window.__fell;
  G.step(0.5); const vis = Object.fromEntries(G.story.cur.boreGuards().map((e) => [e.def.id, e.present])); return { lk, vis, sentryAtGate: (() => { const e = G.enemies.find((e) => e.def.id === 'nsentry'), gt = G.rooms.desert.post.gate, off = (q) => Math.hypot(q.x - gt.x, q.z - gt.z); return off(e.home) < 6 && (off(e.pos) < 6 || !['idle', 'home'].includes(e.state)); })() }; }),   // (its post is the gate. The last throw's spot is 6 m from it, where it is just sure of him: some runs it is on him already, 22.12)
  (v) => ['heart:c10-bore-heart:', 'flask:c10-bore-flask:'].every((k) => v.lk.some((x) => x.startsWith(k) && +x.slice(k.length) < 2)) && v.vis.nclone === true && v.vis.nsentry === true && v.sentryAtGate);
const guards = await ev((MAXT) => { const G = game; const r = beat(G.story.cur.boreGuards(), MAXT, true);
  for (let i = 0; i < 20; i++) { G.step(0.2); T.talkAll(); }
  return [...r, G.story.cur.boreFoes().map((d) => d.alive), G.flags.c10_bore, T.obj()]; }, MAX_THROWS);
is("wave 2 (clone, guard, sentry) beaten, the bore relay done (4/5)", guards, (v) => v[2].every((a) => a === false) && v[3] === true && v[4].length > 0);
// STAND-DOWN (docs/campaign/CAMPAIGN_DIRECTOR.md): the Grobo guard is a man of Dallan's old roster. Dallan, at the bore, orders
// him to stand down; he walks back to his cabin, is not beaten (nothing drops for him) and stays gone. Only FunFrock's machines
// (the clone, the sentry) are fought.
is('wave 2: Dallan stood the guard down (not beaten, nothing dropped, gone); the clone and the sentry were fought', await ev(() => {
  const G = game, gd = G.enemies.find((e) => e.def?.id === 'nguard');
  const seen = [];
  for (let i = 0; i < 100 && gd && !gd.gone; i++) { if (!gd.rig.root.visible) seen.push(i); G.step(0.1); T.talkAll(); }   // (his walk back to the cabin's door takes up to 8 s; the two machines may fall sooner: GUARDWALK-2212, he is seen all the way)
  return { down: !!G.flags.c10_guardDown, state: gd?.state, gone: !!gd?.gone, hiddenOnTheWay: seen.length, visible: !!gd?.rig.root.visible, beaten: !!gd?.ko, foes: G.story.cur.boreFoes().map((e) => e.def.id) };
}), (v) => v.down && v.state === 'yield' && v.gone && !v.hiddenOnTheWay && !v.beaten && !v.visible && !v.foes.includes('nguard'));
for (const a of guards[1]) { assists.push('guard ' + a); log('ISO  guard ' + a); }
await shot('C10-06-bore.png');
is('the glider to the Hamalayi', await ev(() => { const L = game.story.cur.landing('desert'); T.tp(L.x, L.z); return T.fly(2); }), (v) => v === 'hamalayi');
await shot('C10-07-monastery.png');
is('Yorna and Pim', await ev(() => { T.talk('yorna'); return [game.flags.c10_pim]; }), (v) => v[0] === true);
is("the dome's relay (5/5), an objective set; CAMPAIGN-8: Pim at a mirror, the lever to SUNS, Yorna takes it as he lets go", await ev(() => { const r = T.door(game.rooms.hamalayi.observatory.door); T.talk('keeper'); const t = game.rooms.obsv.telescope; T.useAt(t.x, t.z); T.wait(); T.useAt(t.x, t.z); T.wait(); const y = T.npc('yorna'), p = T.npc('pim');
  return [r, game.flags.c10_keeper, game.flags.c10_domeRelay, game.flags.c10_dome, T.obj(), game.flags.nw_yorna, y.present && y.rig.anim, p.present && p.rig.anim, t.n]; }), (v) => v[1] === true && v[2] === true && v[3] === true && v[4].length > 0 && v[5] === true && v[6] === 'tinker' && v[7] === 'tinker' && v[8] === 2);
await shot('C10-08-dome.png');
// SHAFT-CITADEL: the shaft's top is the bore in Citadel's station (the user's decision, 2.11.2026): the code goes out there,
// reached by Twinsun's own routes (the glider to Citadel, then on foot up the plateau into the fort's yard)
is('the glider back to Citadel: Baldino waits at the bore in the station, the blast doors still shut', await ev(() => { T.out(); const L = game.story.cur.landing('hamalayi'); T.tp(L.x, L.z); const r = T.fly(0); const b = T.npc('baldino'), st = game.world.station; return [r, game.room?.id ?? null, b.present, +Math.hypot(b.pos.x - st.bore.x, b.pos.z - st.bore.z).toFixed(1), !!st.sealed, T.obj()]; }), (v) => v[1] === null && v[2] === true && v[3] < 6 && v[4] === true && /station/i.test(v[5]));
is('from the glider\'s landing on the plateau he walks into the station\'s yard to the bore (INPUT)', await ev(() => { const G = game, b = G.world.station.bore, J = G.story._nw.joint();
  // (ISO: this test came here by flags, not through chapter 1, whose water opens the station's gate; a load opens it from
  //  the same flag: chapter1.js applyFlags)
  if (G.flags.c1_water) G.world.gate.open = true; for (let i = 0; i < 40; i++) G.step(0.1);
  P.trace.length = 0; const r = P.go(J.touch.front.x, J.touch.front.z, { tol: 0.5, maxT: 120 }); P.face(J.x, J.z); return [r.r, G.findInteractable()?.kind, r.r === 'arrived' ? '' : P.trace.slice(-6), [+G.hero.pos.x.toFixed(1), +G.hero.pos.z.toFixed(1)]]; }), (v) => v[0] === 'arrived' && v[1] === 'nw_joint');
// CAMPAIGN-8: the joint. Baldino first; a try in a knock (just after the third) is thrown off by the fourth; one in the rest after the fourth holds
is('CAMPAIGN-8 the joint: Baldino says what it wants; clipped just after the third knock, the fourth throws it off (said once)', await ev(() => { const G = game, T2 = G.story._nw; T.tap('KeyE'); T.wait(); const J = T2.joint();
  // (on the touch point's own spot, facing it: the hand meets the clamp about half a second after the press, and the knock is
  //  read at that moment; a walk on the way first would carry a press just after the third knock into the rest)
  T.tp(J.touch.front.x, J.touch.front.z, J.touch.a);
  let t = 0; while (!(T2.phase() > 0.5 && T2.phase() < 0.6) && t < 4) { G.step(1 / 30); t += 1 / 30; } T.tap('KeyE'); T.wait(60); return [!!G.flags.nw_jointTold, T2.lastTry, !!G.flags.nw_joint, !!G.flags.nw_kick]; }), (v) => v[0] && v[1] && v[1].ok === false && !v[2] && v[3]);
await shot('C10-09-joint.png');
const fin = await ev(() => { const G = game, st = G.world.station, T2 = G.story._nw; let t = 0; while (!(T2.phase() > 1.48 && T2.phase() < 1.62) && t < 4) { G.step(1 / 30); t += 1 / 30; } T.tap('KeyE'); T.wait(60); const tr = T2.lastTry; for (let i = 0; i < 30; i++) { G.step(0.2); T.talkAll(); } return [G.flags.c10_done, G.flags.chapterKey, G.room?.id, !!st.sealed, tr, !!G.flags.nw_joint]; });
log('code box', fin);
{ const miss = await ev(() => T.miss); if (miss.length) log('talk prompt not theirs from any side:', miss); }
// the verdict (R7-VERDICTS: was CHAPTER 10 DONE / ASSISTED (exit 2, "not a pass") / NOT DONE, now one policy)
check('at a dial within Zoé\'s reach, facing her, E is for Zoé (none within her reach: no dial takes her prompt)', facedZoe.room === 'lighttop' && (facedZoe.e === 'zoe' || (facedZoe.e === 'out of reach' && facedZoe.d >= 2.2)), facedZoe);
check('chapter 10 done at the code line\'s joint by the bore in Citadel\'s station (CAMPAIGN-8: the isolator clipped on in the rest after the fourth knock): the blast doors open, the next chapter (shell) set, in the shaft', fin[0] === true && fin[1] === 'shell' && fin[3] === false && fin[2] === 'c3shaft' && fin[4]?.ok === true && fin[5], fin);
check('every ball target hit by a real throw (an ISO assist is not a pass)', !assists.length, assists);
const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);
