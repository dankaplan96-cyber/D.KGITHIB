// NETTWO-2412 (row 528; GAMECRITIC-2312.md Y1–Y3; the owner 24.12): chapter 14 with two stations.
//   A  Baldino's plan names who has a relay already; the goal is his two (the bore, the dome); no star on Zeelich, no
//      Mill Lane; the Hint never sends him to the mill, the valve room or the lighthouse
//   B  on Citadel: Arthur's count, and Mira by radio with hers: her relay lit (1), she holds a wheel in the valve room
//      with the gauges on two, reached by the office's hatch
//   C  the desert: Oku calls at the landing (2); Ilka, the wheel, the fight's end (3)
//   D  the Hamalayi: Zoé and Arthur call at the landing (4), the dials left on the channel; the dome is the fifth, his own
//   E  the joint, the roll call (Irsa in it), the shaft open, the next chapter
//   F  a save from before it, in the middle: its five stations as they were
//   G  he goes to Oku and to Zoé before they call: the news face to face, once
//   H  both of his done and the calls lost to loads: they come in one after another, and Baldino's word after the fifth
// SHOTS=dir: pictures. Run: SERVE=1 node tests/nettwo2412.mjs   (ONLY=A,F,G,H; A plays on to E)
// The stations' walks are staged (chapter10.mjs plays them); automated runtime only (headless Chromium, SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import { mkdirSync, readFileSync } from 'node:fs';
const { check, done } = checker();
const SHOTS = process.env.SHOTS || ''; if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const on = (k) => !process.env.ONLY || process.env.ONLY.includes(k);
const { browser, page } = await launch({ width: 1280, height: 720 });
const errs = []; page.on('pageerror', (e) => errs.push(String(e.message || e)));
const ev = (f, a) => page.evaluate(f, a);
const pic = async (n) => { if (!SHOTS) return; await ev(() => { game.hud.update?.(0); game.renderer.render(); }); await page.screenshot({ path: `${SHOTS}/${n}.png` }); };
const helpers = () => ev(async () => {
  const { t } = await import('/src/game/i18n.js'); window._said = []; const sv = game.say; game.say = function (n, lines, ...a) { window._said.push(...[].concat(lines).map((l) => `${/^n_/.test(n) ? t(n) : n}: ${l}`)); return sv.call(this, n, lines, ...a); };
  window.N = {
    // (scenes in play: a radio call, a takeover; read through)
    wait(n = 400) { const G = game; for (let i = 0; i < n && (G.story._nw?.busy || G.story._nw?.callT != null || G.state === 'dialog' || G.hero.actT > 0 || G.hero.steer || G.trans); i++) { if (G.state === 'dialog') P.settle(); else G.step(0.1); } P.settle(); },
    f(...ks) { return Object.fromEntries(ks.map((k) => [k, game.flags[k] ?? null])); },
    n() { return game.story.cur.done?.(); },
    said(n) { return window._said.slice(n); },
    goal() { game.updateObjective(); return document.querySelector('#pause-objective').textContent.trim(); },
    fly(r) { game.story.cur.flyTo(r); for (let i = 0; i < 80 && (game.trans || (game.room?.id ?? 'citadel') !== r); i++) game.step(0.1); N.wait(); },
    foes() { const G = game, ch = G.story.cur; for (let i = 0; i < 900 && G.flags.c10_bore !== true; i++) { G.hero.hp = G.hero.maxHp; for (const e of ch.boreFoes()) if (e.present && e.alive) { e.hp = 0; e.alive = false; } G.step(0.1); if (G.state === 'dialog') P.settle(); } N.wait(); },
  };
});
const CH9 = { prologueDone: true, intro: true, chapter: 8, chapterKey: 'council', c1_water: true, c1_done: true, c1_plan: true, c2_shield: true, c2_mill_north: true, c2_mill_south: true, c2_done: true, c5_dallanOK: true, c5_relief: true, c5_vent: true, c6_up: true, c6_trip2: true, c6_thawed: true, c7_vent: true, c8_mira: true, c8_fort: true, c8_depot: true, c8_zoeDone: true, c9_started: true, c9_vote: true,
  cn_v: 1, cn_closed: true, cn_kell: true, cn_log: true, cn_stop: true, cn_isoGot: true, cn_isoA: true, cn_isoB: true, cn_iso: true, cn_lane: true, exp_base: 1 };
const begin = async () => {
  await open(page, '?nocine'); await menu(page, 'new'); await helpers();
  return ev((F) => { const G = game; P.settle(); Object.assign(G.flags, F); delete G.flags.exp; G.hero.hasBall = true; G.story.chapters.find((c) => c.key === 'council')?.thread?.applyFlags?.(); window._said.length = 0;
    G.story.nextChapter(); G.step(0.5); for (let i = 0; i < 60 && !G.flags.c10_started; i++) { P.settle(); G.step(0.1); } P.settle();
    return { ...N.f('chapterKey', 'c10_started', 'nw_two', 'nw_irsa'), n: N.n(), goal: N.goal(), said: N.said(0), items: G.story.items().filter((i) => i.id === 'relay' || i.id === 'iso') }; }, CH9);
};

if (on('A')) {
  const a = await begin();
  check('A the plan: three have their relays, two are his; no word of the isolator or Mill Lane', a.c10_started && a.nw_two && a.said.some((s) => /Mira, Oku and Zoé have their relays already/.test(s)) && a.said.some((s) => /two are mine/.test(s)) && !a.said.some((s) => /isolator|Irsa/.test(s)), a);
  check('A the goal names his two, nothing else to list but the way there; two relays in his bag', /^Set two relays: the bore and the dome/.test(a.goal) && /Desert Island/.test(a.goal) && /Hamalayi/.test(a.goal) && !/mill|valve room|lighthouse|Irsa|\/5/.test(a.goal) && a.items.length === 1 && a.items[0].n === 2, { goal: a.goal, items: a.items });
  const z = await ev(() => { const G = game; P.enter('zeelich'); P.settle(); const H = G.story.cur.hint(), rows = []; for (let k = 0; k < 4; k++) rows.push(JSON.stringify(G.story.cur.stationHint?.()?.id ?? null));
    const O = G.rooms.zeelich.group.position; return { stars: (G.story.cur.markers() || []).filter((m) => Math.hypot((m.x ?? m.pos?.x) - O.x, (m.z ?? m.pos?.z) - O.z) < 700).length, all: JSON.stringify(G.story.cur.markers()).slice(0, 200), hint: H?.id ?? null, rows, irsa: P.npc('zl_irsa')?.placed?.anim ?? P.npc('zl_irsa')?.rig?.anim, iso: G.rooms.zeelich.lift.isoShown(), lift: +(G.rooms.zeelich.lift.deckY - G.rooms.zeelich.lift.y0).toFixed(1) }; });
  check('A on Zeelich: no star, the Hint is about the bore or the dome; Irsa holds the lane by hand, the lift still up', z.stars === 0 && /c10:(bore|dome):/.test(z.hint) && !z.rows.some((r) => /mill|valves|light/.test(r)) && z.iso === false && z.lift > 3 && z.irsa === 'tinker', z);
  await pic('a-goal');

  const b = await ev(() => { const G = game; window._said.length = 0; const l = G.story.cur.landing('citadel'); G.exitRoom(l, true, true); P.settle(); for (let i = 0; i < 60 && !G.flags.c10_valves; i++) { G.step(0.1); N.wait(); }
    return { ...N.f('nw_arthur', 'c10_valves', 'nw_mira', 'nw_gauge'), n: N.n(), said: N.said(0) }; });
  check("B on Citadel: Arthur's count, then Mira by radio; her relay is the first", b.nw_arthur === true && b.c10_valves === true && b.n === 1 && b.said.findIndex((s) => /now there's four/.test(s)) >= 0 && b.said.some((s) => /Mira/.test(s) && /Four on my needle too/.test(s)), b);
  const v = await ev(() => { const G = game; G.enterRoom('office', null, true); P.settle(); G.step(0.5); const H = G.rooms.office.valveHatch; G.hero.pos.x = H.x; G.hero.pos.z = H.z + 0.6; G.hero.angle = Math.PI; G.step(0.2); const it = G.findInteractable()?.kind; if (it) G.story.cur.interact({ kind: it }); for (let i = 0; i < 40 && G.room?.id !== 'valves'; i++) G.step(0.1); N.wait(); for (let i = 0; i < 40; i++) G.step(0.1);
    const m = P.npc('mira'), w = G.story._nw.wheel(0); return { it, room: G.room?.id, lv: G.story.cur.gaugeLevels(), open: G.rooms.valves.valves.map((x) => x.open), mira: m?.present && [m.rig.anim, +Math.hypot(m.pos.x - w.x, m.pos.z - w.z).toFixed(2)], relay: G.story.cur.relays.valves.visible, use: G.findInteractable()?.kind ?? null }; });
  check('B down the hatch: the gauges on two, the relay on, Mira at a wheel, nothing asked of him', v.room === 'valves' && v.lv.every((x) => x === 2) && v.open.join() === 'true,true,true,false' && v.mira && ['tinker', 'use'].includes(v.mira[0]) && v.mira[1] < 0.9 && v.relay && !/c10valve/.test(v.use || ''), v);
  await pic('b-mira');

  const c = await ev(() => { const G = game; G.exitRoom(G.story.cur.landing('citadel'), true, true); P.settle(); window._said.length = 0; N.fly('desert'); return { room: G.room?.id, ...N.f('c10_mill', 'c10_light', 'c10_okuAsk'), n: N.n(), said: N.said(0) }; });
  check("C at the desert's landing: Hesk's word, then Oku by radio, and only Oku (2)", c.room === 'desert' && c.c10_mill === true && !c.c10_light && c.n === 2 && c.said.findIndex((s) => /Mind the step/.test(s)) < c.said.findIndex((s) => /Oku/.test(s) && /old mill/.test(s)), c);
  const c2 = await ev(() => { const G = game; P.talk('ilka'); const w = G.story._nw.reliefTouch?.(); const b = G.rooms.desert.bore; G.story.cur.interact({ kind: 'c10bore' }); N.wait(); N.foes(); return { ...N.f('c10_ilka', 'c10_boreRelay', 'c10_bore', 'nw_ilka', 'c10_light'), n: N.n(), goal: N.goal(), w2: G.flags.c10_boreW2, down: G.flags.c10_guardDown, foes: G.story.cur.boreFoes().map((e) => [e.def.id, e.present, e.alive]), state: G.state, busy: !!G.story._nw?.busy }; });
  check('C the bore, his: Ilka on the wheel, the fight over (3)', c2.c10_bore === true && c2.nw_ilka === true && c2.n === 3 && !c2.c10_light, c2);
  const d = await ev(() => { const G = game; window._said.length = 0; N.fly('hamalayi'); return { room: G.room?.id, ...N.f('c10_light', 'nw_zoe', 'c10_dials', 'px612_dial'), n: N.n(), said: N.said(0) }; });
  check('D at the monastery\'s landing: Zoé by radio, and Arthur\'s "Station ready!" (4); the dials left on the channel', d.room === 'hamalayi' && d.c10_light === true && d.nw_zoe === true && d.n === 4 && String(d.c10_dials) === '0,1,2' && d.px612_dial === true && d.said.some((s) => /Zoé/.test(s) && /lighthouse is on the channel/.test(s)) && d.said.some((s) => /Station ready/.test(s)), d);
  const e = await ev(() => { const G = game; window._said.length = 0; G.story.refreshCast(); P.talk('yorna'); P.settle(); for (const x of G.story.cur.ridgeMites()) { x.hp = 0; x.alive = false; } G.enterRoom('obsv', null, true); P.settle(); G.step(0.5); P.talk('keeper'); P.settle();
    G.story.cur.interact({ kind: 'c10domeRelay' }); for (let i = 0; i < 40 && !G.flags.c10_domeRelay; i++) G.step(0.1); N.wait(); G.story.cur.interact({ kind: 'c10scope' }); for (let i = 0; i < 300 && !G.flags.c10_dome; i++) { G.step(0.1); if (G.state === 'dialog') P.settle(); } N.wait();
    return { ...N.f('c10_pim', 'c10_keeper', 'c10_dome', 'nw_yorna'), n: N.n(), goal: N.goal(), said: N.said(0).slice(-4), journal: G.story.cur.journal().map((l) => l.key) }; });
  check('D the dome, his: the fifth lamp, and Baldino\'s word', e.c10_dome === true && e.nw_yorna === true && e.n === 5 && e.said.some((s) => /Five lamps/.test(s)) && /Meet Baldino/.test(e.goal), e);

  const f = await ev(() => { const G = game; window._said.length = 0; N.fly('citadel'); const T = G.story._nw, J = T.joint(); G.hero.pos.set(J.x, G.physics.groundAt(J.x, J.z + 0.9), J.z + 0.9); G.step(0.3); T.tellJoint(); N.wait();
    for (let i = 0; i < 6 && !G.flags.nw_joint; i++) { for (let k = 0; k < 120 && !(T.phase() > 0.9 && T.phase() < 1.0); k++) G.step(1 / 30); T.clipJoint(); for (let k = 0; k < 60 && T.busy && !G.flags.nw_joint; k++) { G.step(1 / 30); if (G.state === 'dialog') P.settle(); } }
    const j = G.story.cur.journal().map((l) => l.key);
    for (let i = 0; i < 600 && G.flags.chapterKey === 'network'; i++) { G.step(0.1); if (G.state === 'dialog') P.settle(); } P.settle();
    return { ...N.f('nw_joint', 'c10_done', 'chapterKey'), said: N.said(0), j, held: G.story.chapters.find((c) => c.key === 'network').thread.journal().map((l) => l.key), tries: T.lastTry }; });
  check('E the joint holds, the roll call goes round with Irsa in it, the shaft opens, the next chapter begins', f.nw_joint === true && f.c10_done === true && f.chapterKey === 'shell' && f.said.some((s) => /Irsa sent my isolator over/.test(s)) && f.said.some((s) => /Irsa/.test(s) && /lane is holding/.test(s)) && ['Mains steady', 'The sails are turning', 'holding the mirror'].every((w) => f.said.some((s) => s.includes(w))), f);
  check("E the notebook: they lit their own and called, two took the handle from him", f.held.includes('nt_j_held') && !f.held.includes('nw_j_held'), f.held);
}

if (on('F')) {
  const save = JSON.parse(readFileSync(new URL('./fixtures/campaign/new-13-cit.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
  await open(page, '?nocine'); await ev((v) => localStorage.setItem('lba3_save_v1', v), save); await open(page, '?nocine'); await menu(page, 'continue'); await helpers();
  const o = await ev(() => { const G = game; for (let i = 0; i < 30; i++) { G.step(0.1); if (G.state === 'dialog') P.settle(); } return { ...N.f('chapterKey', 'c10_started', 'nw_two', 'c10_mill'), goal: N.goal(), stars: G.story.cur.markers()?.length ?? 0 }; });
  check('F a save from the middle of the old way: five stations, the valve room and the lighthouse still his', o.chapterKey === 'network' && o.c10_started && !o.nw_two && /five stations \(1\/5\)/.test(o.goal) && /valve room/.test(o.goal) && /lighthouse/.test(o.goal) && o.stars >= 2, o);
}

if (on('G')) {
  await begin();
  const g = await ev(() => { const G = game; window._said.length = 0; P.enter('zeelich'); P.settle(); P.talk('oku'); N.wait(); const a = { ...N.f('c10_mill'), n: N.n(), said: N.said(0) }; window._said.length = 0; P.talk('oku'); N.wait(); const again = N.said(0);
    G.exitRoom(G.story.cur.landing('citadel'), true, true); for (let i = 0; i < 60 && !G.flags.c10_valves; i++) { G.step(0.1); N.wait(); }
    G.enterRoom('lighttop', null, true); P.settle(); window._said.length = 0; P.talk('zoe'); N.wait(); for (let i = 0; i < 60; i++) G.step(0.1);
    const zoe = P.npc('zoe'); const b = { ...N.f('c10_light', 'nw_zoe'), n: N.n(), said: N.said(0), anim: zoe.rig.anim, dials: G.rooms.lighttop.dials.map((x) => x.value) };
    G.exitRoom(G.story.cur.landing('citadel'), true, true); P.settle(); window._said.length = 0; N.fly('desert'); return { a, again, b, land: N.said(0) }; });
  check('G Oku, asked in the village: his relay is on already (1), and no errand to the mill; asked again, his usual word', g.a.c10_mill === true && g.a.n === 1 && g.a.said.some((s) => /relay is on the old mill/.test(s)) && !g.again.some((s) => /relay is on the old mill/.test(s)), { a: g.a, again: g.again });
  check('G Zoé, asked in the lamp room: hers too, her hands on the dials; no friend calls twice at the next landing', g.b.c10_light === true && g.b.n === 3 && g.b.anim === 'tinker' && String(g.b.dials) === '0,1,2' && !g.land.some((s) => /radio/i.test(s)), { b: g.b, land: g.land });
  await pic('g-zoe');
}

if (on('H')) {
  await begin();
  const h = await ev(() => { const G = game; window._said.length = 0; Object.assign(G.flags, { c10_ilka: true, c10_boreRelay: true, nw_ilka: true, c10_bore: true, c10_pim: true, c10_keeper: true, c10_domeRelay: true, c10_dome: true, nw_yorna: true }); G.enterRoom('hamalayi', G.story.cur.landing('hamalayi'), true); P.settle();
    for (let i = 0; i < 200 && N.n() < 5; i++) { G.step(0.1); N.wait(40); } N.wait(); return { n: N.n(), goal: N.goal(), said: N.said(0) }; });
  check('H both of his done, no call heard: Arthur, Mira, Oku and Zoé one after another, then Baldino', h.n === 5 && /Meet Baldino/.test(h.goal) && ["there's four", 'Four on my needle', 'old mill', 'on the channel', 'Five lamps'].every((w, i, A) => { const at = (x) => h.said.findIndex((s) => s.includes(x)); return at(w) >= 0 && (i === 0 || at(A[i - 1]) < at(w)); }), h);
}
check('no page errors', errs.length === 0, errs.slice(0, 4));
await browser.close(); done();
