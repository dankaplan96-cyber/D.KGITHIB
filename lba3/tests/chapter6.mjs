// Chapter 6 playthrough (the Hamalayi): jump to the end of chapter 5 → the glider's landing → the dead tree
// across the gorge (ball) → Lhar, Yorna → the heating station (no fuse) → Pim's kite on the icefall (ball) →
// the fuse, the winch thaws → two trips up the cliff with ice mites in between → the last ride → the
// monastery → the next chapter.
// CAMPAIGN-5 (story/passline.js): the line kicks three and a rest (the lamps swing, the gauge red in the surge, green in
// the quiet); the riders board and a kick comes as they stand there (read); a start too late is stopped by the next kick
// and the platform runs back down with them (the trip lost, nothing more); started in the green, it is up; Yorna cranks
// him up in a quiet; the monastery waits for the upper brake; locked, the last of Lhar ride up through a kick and it holds.
import { launch, checker } from './lib/boot.mjs';
const { browser, page, errs } = await launch({ width: 960, height: 540 });
const { check, done } = checker({ info: 'always' });
const ev = (f, a) => page.evaluate(f, a);
const log = (...a) => console.log(...a);
// a story step's end state, judged (R7-VERDICTS): PASS/FAIL with the values it read
const is = (label, v, ok) => { check(label, !!ok(v), v); return v; };
const shot = async (n) => { await ev(() => game.renderer.render()); await page.screenshot({ path: n, timeout: 180000 }); };
const boot = async (mode) => {
  await page.goto((process.env.GAME_URL || 'http://localhost:8123/') + '?nocine', { waitUntil: 'load', timeout: 180000 });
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
      talk(id) { const n = T.npc(id); const h = G.hero; h.pos.set(n.pos.x + Math.sin(n.angle) * 1.4, n.pos.y, n.pos.z + Math.cos(n.angle) * 1.4); h.onGround = true; h.angle = Math.atan2(n.pos.x - h.pos.x, n.pos.z - h.pos.z); G.step(0.8); T.tap('KeyE'); G.step(0.05); T.talkAll(); },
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
      f() { return { ...G.flags }; },
      obj() { return document.querySelector('#pause-objective')?.textContent || ''; },
    };
  });
};

await boot('new');
is('chapter 6 (pass) starts on the Hamalayi, in play, an objective set', await ev(() => { const G = game; T.talkAll(); Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 4, chapterKey: 'steam', c5_planned: true, c5_vent: true, c5_glider: true, c5_done: true });
  G.hero.hasBall = true; G.story.nextChapter(); G.step(0.5); T.talkAll(); return [G.flags.chapterKey, G.room?.id, G.state, T.obj()]; }), (v) => v[0] === 'pass' && v[1] === 'hamalayi' && v[2] === 'play' && v[3].length > 0);
await shot('C6-00-landing.png');
// (PUZZLES phase 2, 21.11: changed on purpose. The tree leans on an old prop: the ball on the tree rocks it back onto the
//  pole; the ball on the pole knocks it out and the tree falls)
is('the dead tree rocked by the ball settles back on its prop: no bridge yet', await ev(() => { const tg = game.room.ballTargets.find((t) => t.tree); const r = T.hit(tg); game.step(2); T.talkAll(); return [r, !!game.flags.c6_rocked, !!game.flags.c6_bridge]; }), (v) => v[0] !== 'FAILED' && v[1] === true && v[2] === false);
is('the prop knocked out by the ball: the tree falls, a bridge, an objective set', await ev(() => { const tg = game.room.ballTargets.find((t) => t.prop); const r = T.hit(tg); game.step(2); T.talkAll(); return [r, game.flags.c6_bridge, T.obj()]; }), (v) => v[0] !== 'FAILED' && v[1] === true && v[2].length > 0);
is('walking across the tree bridge reaches the far side', await ev(() => { const G = game, t = G.rooms.hamalayi.gorge.tree; const x = t.x - 0.6; let z = t.z + 10; T.tp(x, z); for (let i = 0; i < 80; i++) { G.physics.move(G.hero, 0, -0.2); G.step(0.02); } return [G.hero.pos.z.toFixed(1), G.hero.pos.y.toFixed(2), t.z.toFixed(1)]; }), (v) => +v[0] < +v[2] - 3);
is('Lhar reached', await ev(() => { const G = game, L = G.rooms.hamalayi.lhar; T.tp(L.x, L.z + 8); G.step(0.5); T.talkAll(); return [G.flags.c6_lhar, T.obj()]; }), (v) => v[0] === true && v[1].length > 0);
await shot('C6-01-lhar.png');
is('Yorna: switch on the heating', await ev(() => { T.talk('yorna'); return [game.flags.c6_yorna, T.obj()]; }), (v) => v[0] === true && v[1].length > 0);
is('the heating station needs a fuse', await ev(() => { const p = game.rooms.hamalayi.heatPost; T.useAt(p.x, p.z); return [game.flags.c6_needFuse, T.obj()]; }), (v) => v[0] === true && v[1].length > 0);
is('Pim asks for his kite', await ev(() => { T.talk('pim'); return [game.flags.c6_kiteAsk, T.obj()]; }), (v) => v[0] === true);
is('the kite freed by the ball', await ev(() => { const tg = game.room.ballTargets.find((t) => t.kite); return [T.hit(tg), game.flags.c6_kite]; }), (v) => v[0] !== 'FAILED' && v[1] === true);
is("Pim's fuse", await ev(() => { T.talk('pim'); return [game.flags.c6_fuse, T.obj()]; }), (v) => v[0] === true);
is('the heating on, the winch thawed, an objective set; the line kicks as he looks (the lamps swing, said)', await ev(() => { const p = game.rooms.hamalayi.heatPost, L = game.rooms.hamalayi.line; T.useAt(p.x, p.z); let sw = 0; const said = []; const s0 = game.say.bind(game); game.say = (n, l, ...r) => { said.push([].concat(l).join(' ')); return s0(n, l, ...r); };
  for (let i = 0; i < 120 && !game.flags.ps_lamps; i++) { game.step(0.05); sw = Math.max(sw, L.swing()); }
  for (let i = 0; i < 20; i++) { game.step(0.05); sw = Math.max(sw, L.swing()); if (game.state === 'dialog') { T.tap('KeyE'); } }
  T.talkAll(); game.say = s0; return [game.flags.c6_heat, game.flags.c6_thawed, T.obj(), !!game.flags.ps_v, L.active, +sw.toFixed(3), said.some((l) => /lamps/i.test(l))]; }),
  (v) => v[0] === true && v[1] === true && v[2].length > 0 && v[3] && v[4] && v[5] > 0.02 && v[6]);
// the pulse itself: three kicks in the surge, the needle in the red; in the quiet it drops to the green and climbs through amber
is('the line\'s gauge: red through the three kicks, green in the quiet while a whole trip fits, amber after', await ev(() => { const G = game, L = G.rooms.hamalayi.line; const seen = { red: 0, green: 0, amber: 0 }, kicks = []; const k0 = L.onKick; L.onKick = (i) => { kicks.push([+L.phase().toFixed(2), i]); k0?.(i); };
  for (let i = 0; i < 260; i++) { G.step(0.05); const v = L.needle(); if (L.surging()) { if (v > 0.8) seen.red++; } else if (L.green()) { if (v >= 0.1 && v <= L.vGreen + 0.01) seen.green++; } else if (v > L.vGreen) seen.amber++; if (G.state === 'dialog') T.talkAll(); }
  L.onKick = k0; return { seen, kicks: kicks.length, first3: kicks.slice(0, 3).map((k) => k[1]), period: L.period, greenEnd: +L.greenEnd.toFixed(2), ride: +L.ride.toFixed(2) }; }),
  (v) => v.seen.red > 0 && v.seen.green > 0 && v.seen.amber > 0 && v.kicks >= 3 && v.first3.join() === '0,1,2' && v.greenEnd > v.period * 0.3);
is('Yorna: the lift ready', await ev(() => { T.talk('yorna'); return [game.flags.c6_liftReady, T.obj()]; }), (v) => v[0] === true && v[1].length > 0);
await shot('C6-02-lift.png');
is('the sword cuts the mooring rope', await ev(() => { const G = game, h = G.hero, R = G.story.cur.rope; const before = [h.hasSword, h.combat.weapon]; T.tp(R.x - 1.2, R.z); h.angle = Math.atan2(R.x - h.pos.x, R.z - h.pos.z); G.step(0.2); T.tap('KeyK'); G.step(0.8); T.talkAll(); return [before, G.flags.c6_rope, T.obj()]; }), (v) => v[0][0] === true && v[1] === true && v[2].length > 0);
// (the crank: he stands where his hand meets its grip, and presses E there)
const crankAt = `(() => { const G = game, L = G.rooms.hamalayi.line, p = L.crank.touch(); T.tp(p.front.x, p.front.z, p.a, G.rooms.hamalayi.lift.y0); G.step(0.2); T.tap('KeyE'); G.step(0.05); })()`;
const waitRun = `(() => { const G = game, Th = G.story._ps; for (let i = 0; i < 900 && (Th.run || Th.busy || G.state !== 'play'); i++) { G.step(0.05); if (G.state === 'dialog') T.talkAll(); } T.talkAll(); })()`;
// SPELLS-613 (story/spells613.js; ?spells613=old: as before): the first press on the crank brings Ker'aooc over with his
// ward against the ice mites (INPUT); the next press boards the riders, as before
is('SPELLS-613: the crank, first press: Ker\'aooc\'s ward against the ice mites; the riders not boarded yet', await ev((c) => { const G = game, Th = G.story._ps; if (!G.story.sp613?.on || G.hero.arms.protect) return ['skip']; eval(c);
  for (let i = 0; i < 80 && G.state === 'play'; i++) G.step(0.05); const st = G.state; T.talkAll(); for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.step(0.1); T.talkAll(); }
  return [G.hero.arms.protect, !!G.flags.sp_c6ward, Th.boarded, st]; }, crankAt), (v) => v[0] === 'skip' || (v[0] === true && v[1] && v[2] !== 1 && v[3] === 'dialog'));
is('the first trip: the riders board; a kick comes as they stand there and he reads it (the objective: by the gauge, on the green)', await ev((c) => { const G = game, Th = G.story._ps; eval(c); for (let i = 0; i < 80 && (G.trans || G.state !== 'dialog'); i++) G.step(0.05); T.talkAll(); const pad = G.rooms.hamalayi.lift.pad, n = T.npc('lhar1');
  return [Th.boarded, !!G.flags.ps_read, +Math.hypot(n.pos.x - pad.x, n.pos.z - pad.z).toFixed(1), T.obj(), !!G.flags.c6_trip1]; }, crankAt), (v) => v[0] === 1 && v[1] && v[2] < 1.5 && /between the kicks|watch the gauge/i.test(v[3]) && /green/i.test(v[3]) && !v[4]);
await shot('C6-02a-boarded.png');
is('a start too late (amber): the next kick stops the winch, the crank kicks back, the platform runs back down with them; only the trip is lost', await ev(([c, w]) => { const G = game, L = G.rooms.hamalayi.line, lift = G.rooms.hamalayi.lift, Th = G.story._ps; let t = 0; while (!(L.phase() > L.greenEnd + 0.8 && L.phase() < L.greenEnd + 1.6) && t < 15) { G.step(0.05); t += 0.05; }
  const ph = +L.phase().toFixed(2); eval(c); let top = 0; for (let i = 0; i < 400 && (Th.run || Th.busy || G.state !== 'play'); i++) { G.step(0.05); top = Math.max(top, lift.y - lift.y0); if (G.state === 'dialog') T.talkAll(); } T.talkAll();
  const n = T.npc('lhar1'); return { ph, top: +top.toFixed(1), miss: G.flags.ps_miss, trip1: !!G.flags.c6_trip1, boarded: Th.boarded, y: +(n.pos.y - lift.y0).toFixed(2), platY: +(lift.y - lift.y0).toFixed(2), state: G.state }; }, [crankAt, waitRun]),
  (v) => v.miss === 1 && !v.trip1 && v.boarded === 1 && v.top > 0.5 && v.top < 9 && Math.abs(v.y) < 0.3 && Math.abs(v.platY) < 0.05 && v.state === 'play');
is('started in the green: the trip goes up (Tashi and Dawa at the top); the ice mites come', await ev(([c, w]) => { const G = game, L = G.rooms.hamalayi.line; const T0 = G.hud.toast; window._toasts = []; G.hud.toast = function (k, ...a) { window._toasts.push(k); return T0.call(this, k, ...a); }; let t = 0; while (!(L.green() && L.phase() < L.surge + 0.6) && t < 15) { G.step(0.05); t += 0.05; } eval(c); eval(w); return [G.flags.c6_trip1, G.flags.ps_trip1, G.flags.ps_miss, T.obj()]; }, [crankAt, waitRun]),
  (v) => v[0] === true && v[1] === true && v[2] === 1 && v[3].length > 0);
// MITETOAST-2412 (?mitetoast=old): the mites and the winch tried with some left are said on the screen, no talk window
is('the ice mites, and the crank tried with them about: short messages, the game goes on', await ev((c) => { const G = game; const before = [G.state, window._toasts.includes('c6_mites')]; eval(c); G.step(0.3); return [...before, G.state, window._toasts.includes('c6_trip_wait')]; }, crankAt), (v) => v.join() === 'play,true,play,true');
// COMBAT-2: the ice mites' frost slide. One mite, the others held still: he stands 4.5 m off on open snow. It crouches and its
// streak shows the line (told), slides along it (committed) and bites him standing in it; the next one he steps out of the
// line once it holds still (the last 0.3 s): the slide misses and the mite spins on the ice (the opening)
// (pictures for a person to look at: the crouch with its streak, then the slide)
const shotAt = async (want) => ev((want) => { const G = game, h = G.hero, P = G.physics, m = G.enemies.find((e) => e.def?.id?.startsWith('imite') && e.alive);
  if (!m) return 'none';
  if (want === 'slidewind') { m.state = 'chase'; m.coolT = 0; m.slideCool = 0; h.invuln = 99;
    for (const a of [0, 1, 2, 3, 4, 5]) { const x = m.pos.x + 4.5 * Math.sin(a), z = m.pos.z + 4.5 * Math.cos(a), y = P.groundAt(x, z, m.pos.y + 1);
      if (Math.abs(y - m.pos.y) < 0.4 && !P.solidAt(x, z, y + 0.5, 0.45) && P.lineOfSight(x, y + 0.4, z, m.pos.x, m.pos.y + 0.4, m.pos.z)) { h.pos.set(x, y, z); h.angle = h.angleTo(m); h.onGround = true; if (G.camRig.lba) G.camRig.lba.init = false; break; } } }
  for (let i = 0; i < 150; i++) { for (const o of G.enemies) if (o !== m && o.def?.id?.startsWith('imite')) { o.state = 'idle'; o.noticeT = 0; } if (m.state === want && m.stateT > (want === 'slidewind' ? 0.6 : 0.12)) break; G.step(1 / 30); }
  return m.state; }, want);
log('ice slide pictures:', await shotAt('slidewind')); await shot('C6-02b-ice-crouch.png'); log(await shotAt('slide')); await shot('C6-02c-ice-slide.png');
await ev(() => { const h = game.hero; h.invuln = 0; h.hp = h.maxHp; game.step(1.5); });
const slide = await ev(() => { const G = game, h = G.hero, P = G.physics, ms = G.enemies.filter((e) => e.def?.id?.startsWith('imite') && e.alive);
  const m = ms[0], others = ms.slice(1), out = { ice: !!m?.ice };
  if (!m) return out;
  const hold = () => { for (const o of others) { o.state = 'idle'; o.noticeT = 0; o.pos.set(o.home.x, o.pos.y, o.home.z); } };
  const place = () => { for (const a of [0, 1, 2, 3, 4, 5]) { const x = m.pos.x + 4.5 * Math.sin(a), z = m.pos.z + 4.5 * Math.cos(a), y = P.groundAt(x, z, m.pos.y + 1);
    if (Math.abs(y - m.pos.y) < 0.4 && !P.solidAt(x, z, y + 0.5, 0.45) && P.lineOfSight(x, y + 0.4, z, m.pos.x, m.pos.y + 0.4, m.pos.z)) { h.pos.set(x, y, z); h.angle = h.angleTo(m); h.onGround = true; return true; } } return false; };
  const watch = (sidestep) => { m.state = 'chase'; m.coolT = 0; m.slideCool = 0; m.stateT = 0; h.hp = h.maxHp; h.invuln = 0; if (!place()) return { placed: false };
    const r = { placed: true, told: false, streak: false, slid: false, skid: false, hp0: h.hp };
    for (let i = 0; i < 160; i++) { hold();
      if (m.state === 'slidewind') { r.told = true; r.streak ||= m.streak.visible && m.streak.material.opacity > 0.3; m.pos.y = m.pos.y; }
      if (sidestep && m.state === 'slidewind' && m.stateT > 0.55) { const a = m.slideAng + Math.PI / 2; for (let k = 0; k < 8; k++) P.move(h, Math.sin(a) * 0.2, Math.cos(a) * 0.2); }
      if (m.state === 'slide') r.slid = true;
      if (m.state === 'skid') { r.skid = true; break; }
      G.step(1 / 30); }
    r.hp1 = h.hp; return r; };
  out.stand = watch(false); G.step(0.5); out.step = watch(true);
  // the skitter: a ball thrown at it from 5 m (it is not attacking): it hops aside, unhurt; from 3 m the ball lands
  const throwFrom = (r) => { m.endSlide(); m.state = 'chase'; m.stateT = 0; m.slideCool = 9; m.coolT = 9; m.hopCool = 0; m.kb.set(0, 0); h.invuln = 99;
    for (const a of [0, 1, 2, 3, 4, 5]) { const x = m.pos.x + r * Math.sin(a), z = m.pos.z + r * Math.cos(a), y = P.groundAt(x, z, m.pos.y + 1);
      if (Math.abs(y - m.pos.y) < 0.4 && !P.solidAt(x, z, y + 0.5, 0.45) && P.lineOfSight(x, y + 1.2, z, m.pos.x, m.pos.y + 0.6, m.pos.z)) { h.pos.set(x, y, z); break; } }
    h.angle = h.angleTo(m); G.ball.state = 'idle'; const hp0 = m.hp, x0 = m.pos.x, z0 = m.pos.z;
    T.tap('KeyF'); for (let i = 0; i < 45; i++) { hold(); m.slideCool = 9; m.coolT = 9; G.step(1 / 30); }
    h.invuln = 0; return { hp0, hp1: m.hp, moved: +Math.hypot(m.pos.x - x0, m.pos.z - z0).toFixed(2) }; };
  out.far = throwFrom(5); out.near = m.alive ? throwFrom(3) : null;
  h.hp = h.maxHp; return out; });
is('the ice mites: the frost slide is told (crouch, streak), committed, and bites one who stands in its line; a step aside after the line holds avoids it', slide,
  (v) => v.ice && v.stand?.told && v.stand.streak && v.stand.slid && v.stand.hp1 < v.stand.hp0 && v.step?.told && v.step.slid && v.step.skid && v.step.hp1 === v.step.hp0);
is('the ice mites skitter aside from a ball thrown from 5 m (unhurt); from 3 m it lands', slide, (v) => v.far?.hp1 === v.far.hp0 && v.far.moved > 0.8 && v.near && v.near.hp1 < v.near.hp0);
// (the hero stands 3 m from the mite, west of it when that is open. A mite chases him, so by the third one it may
//  stand against the heat shed's east wall, and "3 m west" is then inside the shed or behind it: the shed is a wall
//  to the ball and to the lock-on, so no throw from there could ever reach it. As in play, he steps to a spot with
//  clear ground and a clear line to the mite: the same 3 m, the next bearing round the mite that is open)
is('the ice mites driven off', await ev(() => { const G = game, h = G.hero, P = G.physics; const ms = G.enemies.filter((e) => e.def?.id?.startsWith('imite'));
  const spot = (m) => { for (const a of [0, 0.8, -0.8, 1.6, -1.6, 2.4, -2.4, 3.14]) { const x = m.pos.x - 3 * Math.cos(a), z = m.pos.z + 3 * Math.sin(a), y = P.groundAt(x, z, m.pos.y + 1);
      if (Math.abs(y - m.pos.y) < 0.6 && !P.solidAt(x, z, y + 0.5, 0.4) && P.lineOfSight(x, y + 1.2, z, m.pos.x, m.pos.y + 0.6, m.pos.z)) return { x, y, z }; }
    return { x: m.pos.x - 3, y: P.groundAt(m.pos.x - 3, m.pos.z), z: m.pos.z }; };
  for (const m of ms) for (let i = 0; i < 30 && m.alive; i++) { const s = spot(m); h.pos.set(s.x, s.y, s.z); h.angle = h.angleTo(m); h.hp = h.maxHp; G.ball.state = 'idle'; T.tap('KeyF'); G.step(1.0); } return [ms.length, ms.filter((m) => m.alive).length, T.obj()]; }), (v) => v[0] > 0 && v[1] === 0);
is('the second trip: boarded, cranked in the green, up', await ev(([c, w]) => { const G = game, L = G.rooms.hamalayi.line, Th = G.story._ps; eval(c); for (let i = 0; i < 80 && (G.trans || Th.busy); i++) { G.step(0.05); if (G.state === 'dialog') T.talkAll(); } T.talkAll(); const b = Th.boarded;
  let t = 0; while (!(L.green() && L.phase() < L.surge + 0.6) && t < 15) { G.step(0.05); t += 0.05; } eval(c); eval(w); return [b, G.flags.c6_trip2, G.flags.ps_trip2, T.obj()]; }, [crankAt, waitRun]), (v) => v[0] === 2 && v[1] === true && v[2] === true && v[3].length > 0);
is('Twinsen rides the platform up (Yorna cranks in a quiet); she tells him of the upper brake', await ev(() => { const G = game, p = G.rooms.hamalayi.lift.pad, L = G.rooms.hamalayi.line; let t = 0; while (!L.surging() && t < 15) { G.step(0.05); t += 0.05; } T.tp(p.x, p.z); G.step(0.1); const startedInSurge = G.state === 'cutscene';
  for (let i = 0; i < 600 && !G.flags.c6_up; i++) { G.step(0.05); if (G.state === 'dialog') T.talkAll(); } T.talkAll(); return [G.flags.c6_up, startedInSurge, G.hero.pos.y.toFixed(1), T.obj()]; }), (v) => v[0] === true && v[1] === false && /brake/i.test(v[3]));
await shot('C6-03-top.png');
is('the monastery waits: the chapter does not end before the brake is locked', await ev(() => { const G = game, M = G.rooms.hamalayi.monastery.yard; T.tp(M.x, M.z, 0, 30); for (let i = 0; i < 40; i++) G.step(0.05); T.talkAll(); return [G.flags.c6_done, G.flags.chapterKey, T.obj()]; }), (v) => !v[0] && v[1] === 'pass' && /brake/i.test(v[2]));
is('the upper brake locked by hand: the last of Lhar (Tam, Bodo) ride up through a kick and the platform holds; then the monastery', await ev(() => { const G = game, L = G.rooms.hamalayi.line, Th = G.story._ps, b = L.brake.touch(); T.tp(b.front.x, b.front.z, b.a, 30); G.step(0.2); T.tap('KeyE'); G.step(0.05);
  for (let i = 0; i < 900 && (Th.busy || Th.run || G.state !== 'play'); i++) { G.step(0.05); if (G.state === 'dialog') T.talkAll(); } T.talkAll(); G.step(1);
  const ph = (id) => T.npc(id)?.phaseKey; return { safe: !!G.flags.ps_safe, brake: L.brake.on, held: !!Th.restHeld, tam: ph('lh_tam'), bodo: ph('lh_grum'), obj: T.obj(), j: G.story.cur.journal().some((l) => l.key === 'ps_j_line') }; }),
  (v) => v.safe && v.brake && v.held && v.tam === 'mon' && v.bodo === 'mon' && /monastery/i.test(v.obj) && v.j);
is('chapter 6 ends at the monastery: the next chapter (observatory)', await ev(() => { const G = game, M = G.rooms.hamalayi.monastery.yard, L = G.rooms.hamalayi.lift.top; T.tp(L.x, L.z - 2, 0, 30); G.step(0.3); const h = G.hero; for (let i = 0; i < 300 && !G.flags.c6_done; i++) { const a = Math.atan2(M.x - h.pos.x, M.z - h.pos.z); G.physics.move(h, Math.sin(a) * 0.15, Math.cos(a) * 0.15); G.step(0.02); } T.talkAll(); G.step(1.5); T.talkAll(); return [G.flags.c6_done, G.flags.chapterKey, Math.round(h.pos.x), Math.round(h.pos.z), Math.round(h.pos.y)]; }), (v) => v[0] === true && v[1] === 'observatory');
const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);
