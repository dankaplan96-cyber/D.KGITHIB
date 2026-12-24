// LEFTOVERS-29 (P171: no test started in chapter 13): chapter 13 "The Cradles" of the expanded campaign (story/balances.js
// Cradles, key `survey`) on its own, from a save made at its start — not reached through chapter 12 as tests/exp-balances.mjs
// plays it —, by input wherever it is a player's step (tests/lib/player.js), with a Save & quit and Continue at the
// start, in the middle (after the lever has failed him alone, before the bell) and after the hand-off to chapter 14.
// Judged on the chapter's flags, its number and its room, not on its lines (the language may change them).
// Team-only content (docs/lba-maturity/EXP-3.md). Automated runtime only: the bot knows every step.
import { launch, open, menu, checker } from './lib/boot.mjs';
const { browser, page } = await launch({ width: 960, height: 540 });
const { check, done } = checker({ info: 'always' });
const ev = (f, a) => page.evaluate(f, a);

// the campaign up to chapter 12's end (the same flags as tests/exp-balances.mjs, chapter 12 done)
const BASE = { prologueDone: true, intro: true, c1_started: true, c1_water: true, c1_done: true, c1_plan: true, c2_shield: true, c2_mill_north: true, c2_mill_east: true, c2_mill_south: true,
  c5_dallanOK: true, c5_relief: true, c5_vent: true, c6_up: true, c6_sword: true, c6_trip2: true, c6_thawed: true, c7_vent: true, c8_home: true, c8_gilbert: true, c8_mira: true, c8_fort: true, c8_depot: true, c8_pippa: true, c8_zoeDone: true, c8_done: true,
  c9_started: true, c9_form: true, c9_nara: true, c9_oku: true, c9_clerk: true, c9_heard: true, c9_plans: true, c9_vote: true, ml_2: true, ml_3: true,
  cn_v: 1, cn_closed: true, cn_kell: true, cn_log: true, cn_stop: true, cn_isoGot: true, cn_isoA: true, cn_isoB: true, cn_iso: true, cn_lane: true };
const TH = { og_started: true, og_home: true, og_arrived: true, og_room: true, og_bleed: 3, og_steady: true, og_thanks: true, th_zoeGo: true, th_met: true, th_reg: true, th_cA: true, th_cC: true, th_cB: 2, th_b7: true,
  th_zoeDone: true, th_fitted: true, th_band: 3, th_set: true, th_push: true, th_lever: true, th_vesk: true, th_done: true };
const BL = {}; for (const k of 'started arrived quHail quWeighed sign tessa1 crank hobb released n1 tessa2 seenArches maHail wenna1 gaugeU gaugeL gauges tapSeen tapShut bypassSeen bypass n2 n2seen float rafts2 plan compare chain chainSeen pawlSeen pawl spill dunn n3'.split(' ')) BL['bl_' + k] = true;
Object.assign(BL, { bl_cw: 1, bl_g1: 2, bl_g2: 1, bl_g3: 0, bl_silt: 3 });
const BH = {}; for (const k of 'started go fen1 book bench oren crates def fig rig1 test done'.split(' ')) BH['bh_' + k] = true;
Object.assign(BH, { bh_band0: 2, bh_band1: 1, bh_band2: 0 });

const helpers = () => ev(() => {
  const G = game;
  const run = (n = 30) => { for (let i = 0; i < n; i++) { G.step(0.1); if (G.state === 'dialog') P.settle(); } P.settle(); };
  window.T = {
    run,
    CH: () => G.story.chapters.find((c) => c.key === 'survey'),
    view: () => { const f = G.flags; return { key: f.chapterKey, n: G.story.number(f.chapterKey) ?? null, room: G.room?.id ?? 'citadel', state: G.state, obj: G.story.objective().replace(/<[^>]+>/g, ' ').trim(), wk: Object.fromEntries(Object.entries(f).filter(([k]) => k.startsWith('wk_'))) }; },
    use(p, kind, near = 0.8) { const r = P.use(p.x, p.z, { kind, near }); run(12); return { r: r.r, kind: r.target?.kind ?? null }; },
    talk(id) { const r = P.talk(id, { run: true }); run(8); return r.r; },
    through(e) { const from = G.room?.id ?? 'citadel'; let r = P.through(e.x, e.z); for (let k = 0; k < 2 && (G.room?.id ?? 'citadel') === from; k++) r = P.through(e.x, e.z); run(20); return { ...r, room: G.room?.id ?? 'citadel' }; },
  };
});
const reload = async () => { await open(page, '?nocine'); await helpers(); await page.click('#btn-continue', { timeout: 180000 }); await ev(() => { game.step(0.05); P.settle(); for (let i = 0; i < 10; i++) game.step(0.1); P.settle(); }); };
const saveQuit = async () => {
  await ev(() => { P.tap('Escape'); game.step(0.1); });
  await page.click('#pause [data-act="quit"]', { timeout: 60000 }).catch(async () => { await ev(() => game.act('quit')); });
  await page.waitForEvent('load', { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(1500);
  await reload();
};
const castIn = async (id) => { await page.waitForFunction((i) => game.npcs.some((n) => n.def.id === i), id, { timeout: 120000 }).catch(() => {}); await ev(() => { game.story.refreshCast(); game.step(0.1); }); };

// ---------------------------------------------------------------- a save at chapter 13's start (Wenna has said where the hall is)
await open(page, '?nocine');
await menu(page, 'new');
await helpers();
await ev((F) => {
  const G = game; P.settle();
  const i = G.story.chapters.findIndex((c) => c.key === 'survey');
  Object.assign(G.flags, F, { exp: 1, chapter: i, chapterKey: 'survey', wk_started: true }); delete G.flags.exp_base;
  G.hero.hasBall = true; G.hero.hasSword = true;
  G.story.applyFlags();
  const GD = G.rooms.bl_gardens.gardens; G.enterRoom('bl_gardens', GD.spawns.rig, true); G.step(0.5); P.settle();
  G.save(false);
}, { ...BASE, ...TH, ...BL, ...BH });
await reload();
await castIn('bl_wenna');
const s0 = await ev(() => { T.run(20); game.story.refreshCast(); P.settle(); return { ...T.view(), wenna: !!P.npc('bl_wenna')?.present }; });
console.log('start:', JSON.stringify(s0));
check('Continue from a chapter-13 save: chapter 13 (survey), Ballastra, Wenna present, an objective', s0.key === 'survey' && s0.n === 13 && /^bl_/.test(s0.room) && s0.wenna && s0.obj.length > 0 && s0.wk.wk_started, s0);

// ---------------------------------------------------------------- the Cradle Hall: the records, the ask, the ring, alone at the lever
const c1 = await ev(() => {
  const G = game, A = G.rooms.bl_arches.arches;
  if (G.room?.id !== 'bl_arches') T.through(G.rooms.bl_gardens.gardens.exits.toArches);
  const into = T.through(A.exits.toCradles); T.run(40);
  const H = T.CH().hall();
  if (!H) return { into: into.room, hall: false, ...T.view() };
  const steps = [T.use(H.card, 'wk_card', 0.6), T.use(H.ledger, 'wk_ledger', 0.8), T.use(H.plaque, 'wk_bay2', 0.8), T.use(H.rings, 'wk_rings', 1.2), T.use(H.ring, 'wk_ring', 0.6), T.use(H.lever, 'wk_lever', 0.6)].map((s) => s.kind);
  for (let i = 0; i < 200 && !G.flags.wk_solo; i++) { G.step(0.1); if (G.state === 'dialog') P.settle(); }
  T.run(20);
  return { into: into.room, hall: true, steps, ...T.view() };
});
console.log('the hall:', JSON.stringify(c1));
const w1 = c1.wk;
check("the keepers' door leads into the Cradle Hall; the card, the ledger, Bay 2 read; Wenna's ask; the ring shut", c1.into === 'bl_cradles' && w1.wk_door && w1.wk_card && w1.wk_ledger && w1.wk_bay2 && w1.wk_ask && w1.wk_ring, c1);
check('alone at the lever his hand tires and the cradle stays asleep (wk_solo, not awake)', w1.wk_solo && !w1.wk_awake, w1);

// ---------------------------------------------------------------- Save & quit in the middle of the chapter
await saveQuit(); await castIn('bl_wenna');
const m0 = await ev(() => { T.run(10); return T.view(); });
console.log('mid-chapter Continue:', JSON.stringify(m0));
check('Continue mid-chapter: still chapter 13, on Ballastra, the ring shut and the lone try kept; an objective (the bell next)', m0.key === 'survey' && /^bl_/.test(m0.room) && m0.wk.wk_ring && m0.wk.wk_solo && !m0.wk.wk_rung && m0.obj.length > 0, m0);

// ---------------------------------------------------------------- the flood bell, the hands, Jory, Tessa → chapter 14
const c2 = await ev(() => {
  const G = game, A = G.rooms.bl_arches.arches;
  if (G.room?.id === 'bl_cradles') T.through(G.rooms.bl_cradles.exits[0]);
  else if (G.room?.id !== 'bl_arches') T.through(G.rooms.bl_gardens.gardens.exits.toArches);
  for (let k = 0; k < 3; k++) T.use(A.spots.bellPull, 'wk_bell', 0.8);
  T.run(30);
  return { ...T.view(), tied: A.bell.tied };
});
console.log('the bell:', JSON.stringify(c2));
check('the flood bell untied and rung (wk_bell, wk_rung)', c2.wk.wk_bell && c2.wk.wk_rung && !c2.tied, c2);
const c3 = await ev(() => {
  const G = game, ch = T.CH();
  T.through(G.rooms.bl_arches.arches.exits.toCradles); T.run(20); G.story.refreshCast(); P.settle();
  const H = ch.hall();
  T.use(H.lever, 'wk_lever', 0.6);
  let hands = 0;
  for (let i = 0; i < 2000 && !G.flags.wk_awake; i++) {
    G.step(0.1); if (G.state === 'dialog') P.settle();
    const U = ch.rota; if (!U) continue;
    const ph = U.t % 3.6;
    if (U.grip < 3 && ph > 1.2 && ph < 3.2) { ch.handOver(); hands++; }
  }
  T.run(80);
  const tessa = T.talk('tessa');
  for (let i = 0; i < 400 && G.flags.chapterKey === 'survey'; i++) { G.step(0.1); if (G.state === 'dialog') P.settle(); }
  T.run(40);
  return { hands, tessa, ...T.view(), journal: G.story.journal().map((c) => c.title) };
});
console.log('the waking → 14:', JSON.stringify(c3));
check('hand to hand at the lever, J-17 warms and Jory wakes (wk_awake)', c3.hands >= 3 && c3.wk.wk_awake, { hands: c3.hands, wk: c3.wk });
check('Tessa at the hall: chapter 13 done, chapter 14 (the network) begins, numbered 14', c3.wk.wk_done && c3.key === 'network' && c3.n === 14, { key: c3.key, n: c3.n, tessa: c3.tessa });
check('the journal lists chapter 13', c3.journal.some((t) => /^4\. The Cradles/.test(t)), c3.journal);

// ---------------------------------------------------------------- Save & quit after the hand-off
await saveQuit();
const n0 = await ev(() => { T.run(10); return T.view(); });
console.log('after 13, Continue:', JSON.stringify(n0));
check('Continue after the hand-off: chapter 14 (network), chapter 13 kept done', n0.key === 'network' && n0.wk.wk_done && n0.wk.wk_awake, n0);

await browser.close();
done();
