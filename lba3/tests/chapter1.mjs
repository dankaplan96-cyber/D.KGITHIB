// Chapter 1 playthrough: new game → skip to chapter 1 → every step through the real systems → end screen.
// Also: save mid-chapter, reload with Continue, check the state survived.
import { launch, checker } from './lib/boot.mjs';
const { browser, page, errs } = await launch({ width: 960, height: 540, locale: process.argv[2] || 'he-IL' });
const { check, done } = checker({ info: 'always' });
const ev = (f, a) => page.evaluate(f, a);
const log = (...a) => console.log(...a);
// a story step's end state, judged (R7-VERDICTS): PASS/FAIL with the values it read
const is = (label, v, ok) => { check(label, !!ok(v), v); return v; };
const shot = async (n) => { await ev(() => game.renderer.render()); await page.screenshot({ path: n, timeout: 180000 }); };
const boot = async (mode) => {
  await page.goto((process.env.GAME_URL || 'http://localhost:8123/') + '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : ''), { waitUntil: 'load', timeout: 180000 });   // (QUERY=puzzles206=1: the suite once with a URL switch on)
  await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: 240000 });
  await page.evaluate(() => { game.testFreeze = true; });
  if (mode) await page.click(`[data-act="${mode}"]`, { timeout: 180000 });
  await ev(() => {
    const G = window.game; G.testFreeze = true;
    window.T = {
      tap(c) { G.input.taps.add(c); G.step(1 / 60); },
      talkAll(max = 60) { for (let i = 0; i < max && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } G.step(0.3); },
      tp(x, z, a = 0) { const h = G.hero; h.pos.set(x, G.physics.groundAt(x, z), z); h.angle = a; h.onGround = true; h.vy = 0; h.vel?.set(0, 0); G.camRig.lba.init = false; G.step(0.1); },
      npc(id) { return G.npcs.find((n) => n.def.id === id); },
      talk(id) { const n = T.npc(id); const h = G.hero; h.pos.set(n.pos.x + Math.sin(n.angle) * 1.4, n.pos.y, n.pos.z + Math.cos(n.angle) * 1.4); h.onGround = true; h.angle = Math.atan2(n.pos.x - h.pos.x, n.pos.z - h.pos.z); G.step(0.05); T.tap('KeyE'); G.step(0.05); T.talkAll(); },
      useAt(x, z) { T.tp(x + 1.0, z + 0.4); G.hero.angle = Math.atan2(x - G.hero.pos.x, z - G.hero.pos.z); T.tap('KeyE'); G.step(2.0); T.talkAll(); },
      door(d) { T.tp(d.x, d.z + 1.5); G.step(1.2); T.tp(d.x, d.z); G.step(1.2); T.talkAll(); },
      f() { return { ...G.flags }; },
      obj() { return document.querySelector('#pause-objective')?.textContent || ''; },
    };
  });
};
await boot('new');
// jump straight to chapter 1 (the prologue has its own test, pro.mjs)
await ev(() => { const G = game; T.talkAll(); G.flags.prologueDone = true; G.flags.intro = true; G.hero.hasBall = true; G.story.nextChapter(); G.step(0.5); T.talkAll(); });
is('chapter 1 starts: chapter 1, started, in play', await ev(() => [game.flags.chapter, game.flags.c1_started, game.state, game.room?.id ?? 'out']), (v) => v[0] === 1 && v[1] === true && v[2] === 'play');
await shot('C1-00-start.png');
// home: Zoe + Arthur
await ev(() => { const d = game.world.houses[0].door; T.door(d); T.talk('zoe'); });
is('home: Zoé met in the house, the next objective set', await ev(() => [game.room?.id, game.flags.c1_home, T.obj()]), (v) => v[0] === 'house' && v[1] === true && v[2].length > 0);
await ev(() => { const e = game.room.exits[0]; T.door(e); });
// harbour: the ferry docks, Vesk arrives
await ev(() => { const ps = game.world.pierStart; T.tp(ps.x + 6, ps.z + 2); for (let i = 0; i < 30 * 60 && game.state !== 'dialog'; i++) game.step(1 / 60); });
await shot('C1-01-arrival.png');
await ev(() => T.talkAll());
is('the ferry docks: Vesk arrives and is on the pier', await ev(() => [game.flags.c1_arrived, T.npc('vesk').present, game.state]), (v) => v[0] === true && v[1] === true);
await ev(() => T.talk('vesk'));
is("Vesk's task given, the valves objective set", await ev(() => [game.flags.c1_task, T.obj()]), (v) => v[0] === true && v[1].length > 0);
await shot('C1-02-vesk.png');
// Water Office: pipe map
const hasOffice = await ev(() => !!game.rooms.office);
if (hasOffice) {
  await ev(() => { const h = game.world.houses.find((x) => x.id === 'water'); T.door(h.door); const s = game.room.searches.find((x) => x.id === 'pipemap'); T.tp(s.x, s.z); T.tap('KeyE'); game.step(0.1); T.talkAll(); const e = game.room.exits[0]; T.door(e); });
  is('the Water Office: the pipe map found, back outside', await ev(() => [game.flags.c1_map, game.room?.id ?? 'out']), (v) => v[0] === true && v[1] === 'out');
} else check('the Water Office room exists (the pipe map)', false, 'no office room');
// (PUZZLES-206, QUERY=puzzles206=1: three old targets under the cliffs; the objective asks for the right one. The valves
//  below are opened by their wheels here: the cliffs' own puzzle is tests/puzzles206.mjs's)
const P206 = !/puzzles206=old/.test(process.env.QUERY || '');   // (the default since APPROVALS-1, 1.12)
is(P206 ? 'the objective names the right old target at the cliffs (PUZZLES-206)' : 'the objective names the old target at the cliffs',
  await ev(async (P206) => { const { t } = await import('/src/game/i18n.js'); const o = T.obj(); return { ok: o.includes(t(P206 ? 'p206_valve_cliff' : 'c1_valve_cliff')), o }; }, P206), (v) => v.ok);
// valves
const valves = await ev(() => (game.world.valves || []).map((v) => ({ id: v.id, kind: v.kind, x: v.x, y: v.y, z: v.z })));
is('three bypass valves to open', valves, (v) => v.length === 3);
// (G1-QUEST #4: count the scripted shots from here on — the water's return cuts to the square)
await ev(() => { const cr = game.camRig; let ov = cr.override; window.__shots = []; Object.defineProperty(cr, 'override', { configurable: true, get: () => ov, set: (v) => { if (v) window.__shots.push([+v.pos.x.toFixed(1), +v.pos.z.toFixed(1)]); ov = v; } }); window.__upd = game.world.updaters.length; });
for (const v of valves) {
  if (v.kind === 'use') {
    // (P9, story/depotwatch.js: seen in the depot's yard the first time, the guard turns him out at a gate; caught
    //  again, the watch fights while he turns the wheel: up to six goes, his health topped up (ISO, as the rest here))
    await ev((v) => { const G = game; for (let k = 0; k < 6 && !G.world.valves.find((w) => w.id === v.id).open; k++) { G.hero.hp = Math.max(G.hero.hp, 6); T.useAt(v.x, v.z); for (let i = 0; i < 20 && (G.state !== 'play' || G.trans); i++) { T.talkAll(); G.step(0.3); } } T.talkAll(); }, v);
  } else {
    // ball: from a spot 6 m away, facing the valve, throw (normal behaviour). The spots are fixed, on the cage's gate side
    // (east, the path's side, as island.js ORCHARD_SHOT): from a random bearing round the cage a third of the spots have
    // the bars or the main in the lob's way, which made this check intermittent (FIX-PASS 22.11). Probed: every throw
    // from a bearing of 1.15 … 2.1 rad at 6 m opened it (4 of 4 each); these five span 1.27 … 1.87
    await ev((v) => { const G = game; const spots = [0, 0.15, -0.15, 0.3, -0.3].map((d) => Math.PI / 2 + d); for (let k = 0; k < spots.length * 2 && !G.world.valves.find((w) => w.id === v.id).open; k++) { const aa = spots[k % spots.length]; T.tp(v.x + Math.sin(aa) * 6, v.z + Math.cos(aa) * 6); G.hero.angle = Math.atan2(v.x - G.hero.pos.x, v.z - G.hero.pos.z); T.tap('KeyF'); G.step(2.5); } }, v);
  }
  is(`valve ${v.id} (${v.kind}) opened`, await ev((id) => game.world.valves.find((w) => w.id === id).open, v.id), (o) => o === true);
}
await ev(() => { for (let i = 0; i < 120 && !game.flags.c1_water; i++) game.step(0.05); T.talkAll(); });
is("the water's return is shown at the square (a shot near the well), then handed back with nothing left running",
  await ev(() => { const W = game.world, s = window.__shots; return { water: game.flags.c1_water, shots: s, nearWell: s.some(([x, z]) => Math.hypot(x - W.well.x, z - W.well.z) < 12), back: game.camRig.override == null, updaters: W.updaters.length - window.__upd, state: game.state }; }),
  (v) => v.water && v.nearWell && v.back && v.updaters === 0 && v.state === 'play');
await ev(() => { delete game.camRig.override; game.camRig.override = null; });
// G1-QUEST #3: the journal keeps what has happened, never the step ahead
is('the journal lists only steps that happened (no open line in the past tense)',
  await ev(() => game.story.journal().find((c) => c.lines.some((l) => l.key.startsWith('c1_')))?.lines.map((l) => l.key + (l.done ? '+' : ''))),
  (j) => j && j.every((k) => k.endsWith('+')) && j.includes('c1_j_valves+') && !j.some((k) => k.startsWith('c1_j_station')));
// G1-QUEST #19: Mira and the pipe map once the water is back (no more "open those valves")
is('after the water: Mira talks about the water, the pipe map says the valves are open',
  await ev(async () => { const { t } = await import(new URL('src/game/i18n.js', location.href).href);
    const said = [], own = game.say; game.say = function (n, l, d, s, c) { said.push(l.join(' ')); return own.call(this, n, l, d, s, c); };
    try { game.story.cur.talk(T.npc('mira')); T.talkAll(); game.story.cur.interact({ kind: 'pipemap' }); T.talkAll(); } finally { delete game.say; }
    return { said, want: [t('c1_mira_water'), t('c1_map_after')] }; }),
  (r) => r.said.length === 2 && r.said[0] === r.want[0] && r.said[1] === r.want[1]);
// mid-chapter save/load
await ev(() => game.save(false));
const before = await ev(() => JSON.stringify(Object.keys(game.flags).filter((k) => k.startsWith('c1')).sort()));
await boot('continue');
await ev(() => game.step(0.5));
const after = await ev(() => JSON.stringify(Object.keys(game.flags).filter((k) => k.startsWith('c1')).sort()));
is('save → Continue: the chapter-1 flags and the open valves survive', [before === after, await ev(() => (game.world.valves || []).map((v) => v.open).join(','))], (v) => v[0] && /^true(,true)*$/.test(v[1]));
await ev(() => { for (let i = 0; i < 120 && game.state !== 'play'; i++) game.step(0.05); T.talkAll(); });
is('after Continue: the water flows, the station gate opens, an objective set', await ev(() => [game.flags.c1_water, game.world.gate.open, T.obj()]), (v) => v[0] === true && v[1] === true && v[2].length > 0);
// CAMPAIGN-2 (story/pumpline.js): the square has water, the lane has none — the station waits until the wrong pipe is
// found in the pump room on the lane (the steps by the E key at each thing; the walk between them by T.tp)
// (DIALOGUE-2, 19.11: the objective sends him home to Zoé, who tells him the tap is dry — ct_obj_home; it named the tap before)
is("the lane is still dry: the station's door waits, the objective sends him home to Zoé", await ev(() => { const L = game.story.cur.line; return [L.on, L.open, game.story.doors().some((d) => d.room === 'control'), T.obj()]; }), (v) => v[0] === true && v[1] === true && v[2] === false && /home/i.test(v[3]) && /Zoé/.test(v[3]));
// PUMPROOM-277 (a sequence break): the pump room waits for Zoé — no door, the worker not yet at it (`?pump277=old`: open)
const pumpAt = () => ev(() => { const K = game.world.pumpKiosk, w = T.npc('worker'); return [/pump277=old/.test(location.search), game.story.doors().some((d) => d.room === 'pumproom'), w && K ? +Math.hypot(w.pos.x - K.x, w.pos.z - K.z).toFixed(1) : null]; });
is('PUMPROOM-277: before Zoé, the pump room is shut and the worker not at its door', await pumpAt(), (v) => (v[0] ? v[1] === true : v[1] === false && !(v[2] < 5)));
await ev(() => {
  const G = game, h = G.hero;
  // (a remark that starts as he arrives — the bypass seen behind the pier, an object's box — is heard out first)
  // (he is put squarely before the thing, 0.8 m off it, facing it: its prompt is then the nearest; the game walks him to his place for the hand)
  T.use = (p, wait = 0.3) => { const a = p.a ?? Math.atan2(p.x - p.front.x, p.z - p.front.z), sx = p.x - Math.sin(a) * 0.8, sz = p.z - Math.cos(a) * 0.8; T.tp(sx, sz, a); G.step(0.4); T.talkAll(); T.tp(sx, sz, a); T.tap('KeyE'); for (let i = 0; i < 200 && (h.steer || h.actT > 0); i++) G.step(0.05);
    if (G.state === 'closeup') { G.step(0.3); T.tap('KeyE'); G.step(0.1); for (let i = 0; i < 200 && (h.steer || h.actT > 0); i++) G.step(0.05); }   // (CLOSEUP-613: a cock's prompt opens both, the one before him picked; E again turns it)
    G.step(wait); T.talkAll(); };
  T.door(G.world.houses[0].door); T.talk('zoe');
});
is('home: the tap is dry, Zoé will knock on the pipe when it runs', await ev(() => [game.room?.id, game.flags.ct_dry, T.obj()]), (v) => v[0] === 'house' && v[1] === true && /pump room/i.test(v[2]));
is('PUMPROOM-277: after Zoé, the door is open and the worker at it', await pumpAt(), (v) => v[1] === true && v[2] < 5);
await ev(() => { const G = game, K = G.world.pumpKiosk; G.exitRoom(G.story.exitTo('outdoor'), true); G.step(0.3); T.talk('worker'); T.door(K.door); });
is('the worker has opened "two pipes"; down in the pump room', await ev(() => [game.flags.ct_worker, game.room?.id, game.flags.ct_roomIn]), (v) => v[0] === true && v[1] === 'pumproom' && v[2] === true);
await ev(() => { const U = game.room.pump; T.use(U.diagram); T.use(U.feel.upper); T.use(U.feel.lower); T.use(U.feel.copper); });
is('the diagram shows two pipes; the third, copper, shivers under his hand', await ev(() => [game.flags.ct_diagram, game.flags.ct_felt]), (v) => v[0] === true && v[1] === true);
await ev(() => { const U = game.room.pump; T.use(U.cocks.upper, 3.6); });
is('the wrong cock: the square again, it springs back, nothing is broken', await ev(() => { const U = game.room.pump; return [game.flags.ct_wrong, !!game.flags.ct_bypass, U.cocks.upper.open, U.cocks.lower.open]; }), (v) => v[0] === 1 && v[1] === false && v[2] === false && v[3] === false);
await ev(() => { const U = game.room.pump; T.use(U.cocks.lower, 3.8); });
is("the right cock: the houses' line runs, the copper pipe is shut out", await ev(() => { const U = game.room.pump; return [game.flags.ct_bypass, U.cocks.lower.open, U.bypass, game.story.cur.line.done]; }), (v) => v[0] === true && v[1] === true && v[2] === true && v[3] === false);
is('the way out waits for the strip and the plate', await ev(() => { const r = game.story.canExit(game.room, 'pump-out'); T.talkAll(); return [r, game.room?.id]; }), (v) => v[0] === false && v[1] === 'pumproom');
await ev(() => { const U = game.room.pump; T.use(U.gauge, 3.2); for (let i = 0; i < 80 && game.state !== 'play'; i++) { game.step(0.1); T.talkAll(); } game.step(1.5); T.talkAll(); T.use(U.plate); });
is("the gauge's strip taken, the maker's plate read: Irsa's Pump Works, Zeelich", await ev(() => { const L = game.story.cur.line; return [game.flags.ct_strip, game.flags.ct_plate, L.done, game.story.items().some((i) => i.id === 'pstrip'), game.story.doors().some((d) => d.room === 'control')]; }), (v) => v.every((x) => x === true));
await ev(() => { const G = game; G.exitRoom(G.story.exitTo('pump-out'), true); G.step(0.5); T.talkAll(); });
is('up in the street: the garden tap runs, the shopkeeper washes her counter', await ev(() => { const Y = game.story.chapters[0].home.parts.yard; return [game.room?.id ?? 'out', Y.stream.visible, T.npc('pippa').placed?.anim]; }), (v) => v[0] === 'out' && v[1] === true && v[2] === 'wipe');
// station: Vesk's tour
await ev(() => T.talk('vesk'));
is("Vesk's tour done; Zoé is needed", await ev(() => [game.flags.c1_tour, game.flags.c1_needZoe]), (v) => v[0] === true && v[1] === true);
await ev(() => { T.talk('zoe'); for (let i = 0; i < 300 && game.room?.id !== 'projoffice'; i++) game.step(1 / 30); T.talkAll(); });
is("Zoé's segment starts: playing Zoé in the project office", await ev(() => [game.flags.c1_zoeStart, game.hero.body, game.room?.id]), (v) => v[0] === true && v[1] === 'zoe' && v[2] === 'projoffice');
await shot('C1-03-zoe.png');
// G1-QUEST #7, #21: the guard's sight is drawn the way he looks and stays inside the office; no weapon pill over Zoé
is("the guard's drawn sight points where he looks and stays in the office; no weapon pill as Zoé goes in",
  await ev(() => {
    const ch = game.story.cur, w = ch.watcher, n = w.npc, cone = w.cone, B = game.room.bounds, out = { dirs: [], outside: 0, pill: document.querySelector('#weapon')?.classList.contains('show') };
    const v = new cone.position.constructor();
    for (let k = 0; k < 8; k++) {
      for (let i = 0; i < 20; i++) { game.step(1 / 30); w.suspicion = 0; }   // (a measurement: Zoé is not to be caught meanwhile)
      if (!w.active) continue;
      cone.updateMatrixWorld(true);
      const p = cone.geometry.attributes.position; let fx = 0, fz = 0;
      for (let j = 1; j < p.count; j++) { v.fromBufferAttribute(p, j).applyMatrix4(cone.matrixWorld); fx += v.x - n.pos.x; fz += v.z - n.pos.z; if (v.x < B.x0 - 0.02 || v.x > B.x1 + 0.02 || v.z < B.z0 - 0.02 || v.z > B.z1 + 0.02) out.outside++; }
      const l = Math.hypot(fx, fz) || 1; out.dirs.push(+((fx / l) * Math.sin(n.angle) + (fz / l) * Math.cos(n.angle)).toFixed(2));
    }
    return out;
  }),
  (r) => r.dirs.length >= 4 && r.dirs.every((d) => d > 0.8) && r.outside === 0 && !r.pill);
// Zoe: search the lockers (watcher may spot her; retry)
await ev(() => { const G = game; for (const id of ['locker1', 'locker2', 'locker3']) { const s = G.room?.searches?.find((x) => x.id === id); if (!s) continue; T.tp(s.x, s.z); G.hero.behaviour = 'discreet'; T.tap('KeyE'); G.step(1.4); T.talkAll(); if (G.flags.c1_plan) break; } });
is('Zoé finds the plan in the lockers', await ev(() => game.flags.c1_plan), (v) => v === true);
await ev(() => { const e = game.room?.exits?.[0]; if (e) T.door(e); T.talkAll(); });
is("Zoé's segment ends: back to Twinsen", await ev(() => [game.flags.c1_zoeDone, game.hero.body, game.room?.id ?? 'out']), (v) => v[0] === true && v[1] === 'twinsen');
// confrontation
await ev(() => { T.talk('vesk'); for (let i = 0; i < 400 && game.state !== 'play'; i++) game.step(1 / 30); T.talkAll(); });
is('the confrontation: Vesk leaves', await ev(() => [game.flags.c1_veskGone, T.npc('vesk').present]), (v) => v[0] === true && v[1] === false);
await shot('C1-04-after.png');
// home: Arthur's radio
// (the user, 17.11: after "Let's go home, Zoé" the scene cuts home — no walk across town)
await ev(() => { for (let i = 0; i < 90 && (game.trans || game.room?.id !== 'house'); i++) { T.talkAll(); game.step(1 / 15); } });
is('after "let\'s go home", the cut: Twinsen in the house, Zoé home too', await ev(() => [game.room?.id ?? 'out', T.npc('zoe')?.present ?? false]), (v) => v[0] === 'house' && v[1] === true);
await ev(() => { if (game.room?.id !== 'house') { const d = game.world.houses[0].door; T.door(d); } T.talk('arthur'); const e = game.room.exits[0]; T.door(e); });
is("Arthur's radio heard, an objective set", await ev(() => [game.flags.c1_radio, T.obj()]), (v) => v[0] === true && v[1].length > 0);
// Doran at the harbour, then the project's ship at Citadel Spaceport (PLANET-1)
await ev(() => { T.talk('doran'); game.step(1.5); });
is('Doran sends him to the spaceport, an objective set', await ev(() => [game.flags.c1_ship, T.obj(), T.npc('doran').pos.x.toFixed(1), T.npc('doran').pos.z.toFixed(1)]), (v) => v[0] === true && v[1].length > 0);
await ev(() => { const p = game.world.spaceport.pad; T.tp(p.x - 4.2, p.z); game.hero.angle = Math.PI / 2; game.step(0.1); T.tap('KeyE'); game.step(1.5); T.talkAll(); game.step(1.5); T.talkAll(); });
is('chapter 1 ends: the ship lands on Zeelich, chapter 2 (zeelich) in play', await ev(() => [game.state, game.flags.chapterKey, game.room?.id]), (v) => v[0] === 'play' && v[1] === 'zeelich' && v[2] === 'zeelich');
await shot('C1-05-end.png');
const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);
