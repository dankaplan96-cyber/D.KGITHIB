// FLOW-1612 (FLOW-613 wave 8, docs/lba-maturity/FLOW-613.md section 8): the steps of chapters 7, 9, 10, 12 and 13 that
// still had only the generic Hint (the objective's open step, a star, a solution only while a timed nudge held: the
// owner's rule G) get their own three tiers; chapter 15's shaft no longer lists the crew's optional test receiver
// (rule K) and the deep room's objective gets the valves' line the Hint already names; chapters 4, 5, 11 and 14 are
// read by the same table.
// Each state: a fresh set of flags (the first frame's, the campaign's flags up to that chapter, the step's), the
// chapter jumped to by its key, the room entered by G.enterRoom (or the open air at a place), then the Hint as the
// journal holds it (its id and keys) and the objective's first open line. TABLE=1 prints every row.
// Run: SERVE=1 node tests/flow1612.mjs   (QS='&flow1612=old': the same states, as before)
// Automated runtime only (SwiftShader): staged states, nobody has played them. SHOTS=1 writes before/after frames of the
// journal to captures/flow-1612/old|new/.
import { launch, open, checker } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const QS = process.env.QS || '';
const OLD = /flow1612=old/.test(QS);
const CAP = fileURLToPath(new URL('../captures/flow-1612/' + (OLD ? 'old/' : 'new/'), import.meta.url));
if (process.env.SHOTS) mkdirSync(CAP, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
page.setDefaultTimeout(1800000);
const errs = []; page.on('pageerror', (e) => errs.push(String(e.message || e)));
const ev = (f, a) => page.evaluate(f, a);
const pic = async (n) => { if (!process.env.SHOTS) return; await ev(() => { game.hud.toastEl?.replaceChildren(); game.renderer.render(); });   // (toasts left from earlier stages: cleared)
  await page.screenshot({ path: CAP + n + '.jpg', type: 'jpeg', quality: 84, timeout: 180000 }); };
await open(page, '?nocine' + QS);
await page.click('[data-act="new"]');
if (await page.evaluate(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });

// the campaign's flags up to each chapter (as tests/camscene613w2.mjs stages the expanded campaign)
const B = { c1_started: true, c1_water: true, c1_done: true, c1_plan: true, c2_shield: true, c2_mill_north: true, c2_mill_east: true, c2_mill_south: true,
  c5_dallanOK: true, c5_relief: true, c5_vent: true, c6_up: true, c6_sword: true, c6_trip2: true, c6_thawed: true, c7_vent: true, c8_home: true, c8_gilbert: true, c8_mira: true, c8_fort: true, c8_depot: true, c8_pippa: true, c8_zoeDone: true, c8_done: true };
const C9 = { c9_started: true, c9_form: true, c9_nara: true, c9_oku: true, c9_clerk: true, c9_heard: true, cn_v: 1 };
const C9D = { ...C9, c9_plans: true, c9_vote: true, ml_2: true, ml_3: true, cn_closed: true, cn_kell: true, cn_log: true, cn_stop: true, cn_isoGot: true, cn_isoA: true, cn_isoB: true, cn_iso: true, cn_lane: true };
const TH = { og_started: true, og_home: true, og_arrived: true, og_room: true, og_bleed: 3, og_steady: true, og_thanks: true, th_zoeGo: true, th_met: true, th_reg: true, th_cA: true, th_cC: true, th_cB: 2, th_b7: true,
  th_zoeDone: true, th_fitted: true, th_band: 3, th_set: true, th_push: true, th_lever: true, th_vesk: true, th_done: true };
const BL = { bl_cw: 1, bl_g1: 2, bl_g2: 1, bl_g3: 0, bl_silt: 3 }; for (const k of 'started arrived quHail quWeighed sign tessa1 crank hobb released n1 tessa2 seenArches maHail wenna1 gaugeU gaugeL gauges tapSeen tapShut bypassSeen bypass n2 n2seen float rafts2 plan compare chain chainSeen pawlSeen pawl spill dunn n3'.split(' ')) BL['bl_' + k] = true;
const BH = { bh_band0: 2, bh_band1: 1, bh_band2: 0 }; for (const k of 'started go fen1 book bench oren crates def fig rig1 test done'.split(' ')) BH['bh_' + k] = true;
const EXP = { exp: 1 };

await ev(async () => { const THREE = await import('three'); window.__ray = new THREE.Raycaster(); });
await ev(() => {
  const G = game; G.testFreeze = true;
  Object.assign(G.flags, { hasBall: true, wellSeen: true }); G.hero.hasBall = true;
  G.exitRoom?.(G.world.houses[0].door, true); for (let i = 0; i < 20; i++) G.step(0.05);
  window.F0 = { ...G.flags };
  const strip = (s) => s.replace(/<[^>]*>/g, '').replace(/^[\s◆•·-]+/, '').trim();
  window.U = {
    // a state: the flags from scratch, the chapter by its key, the room (null: the open air; at: a place there)
    stage(key, flags, room, at) {
      const f = G.flags;
      for (const k of Object.keys(f)) delete f[k];
      Object.assign(f, window.F0, { prologueDone: true, intro: true, chapterKey: key, chapter: G.story.chapters.findIndex((c) => c.key === key) }, flags);
      if (flags.exp) delete f.exp_base;
      G.hero.hasBall = true; G.hero.hasSword = true; P.settle();
      if (G.state === 'inventory') P.tap('KeyI', 0.2);
      G.story.applyFlags(); G.step(0.2); P.settle();
      if (room) { G.regions.ensure?.(room, 'test'); G.enterRoom(room, null, true, true); for (let i = 0; i < 10; i++) G.step(0.1); P.settle(); }
      else if (G.room) { G.exitRoom?.(G.world.houses[0].door, true); for (let i = 0; i < 6; i++) G.step(0.1); P.settle(); }
      G.story.cur?.applyRooms?.(); G.story.applyFlags(); Object.assign(f, flags); G.story.refreshCast?.();
      if (at) { const h = G.hero; h.pos.set(at.x, G.physics.groundAt(at.x, at.z), at.z); h.reanchor = true; }
      for (let i = 0; i < 6; i++) G.step(0.1); P.settle();
      const H = G.story.h613; H.rowSel.clear(); H.rowStick.clear(); H.rowLv.clear(); H.id = null; H.lv = 0;
      G.updateObjective(); G.step(0.1); P.settle();
      return U.read();
    },
    // the objective's headline and first open line, and the Hint (its keys and mark)
    read() {
      const html = G.story.objective?.() || '', goal = strip((html.match(/<b>([\s\S]*?)<\/b>/) || [])[1] || '');
      const spans = [...html.matchAll(/<span class="s( [^"]*)?">([\s\S]*?)<\/span>/g)], open = spans.find((m) => !/\bok\b/.test(m[1] || ''));
      const H = G.story.h613; H.sync(); const h = H.h, k = (l) => (l == null ? null : [].concat(l)[0]);
      return { cur: G.story.cur?.key, room: G.room?.id ?? null, goal, step: open ? strip(open[2]) : '', subs: spans.map((m) => (/\bok\b/.test(m[1] || '') ? '+' : '-') + strip(m[2])),
        id: h?.id ?? null, dir: k(h?.dir), place: k(h?.place ?? h?.places), sol: k(h?.sol), mark: h?.mark ? [+h.mark.x.toFixed(1), +h.mark.z.toFixed(1)] : null,
        // (the three tiers as the journal would print them: the level raised for the read only)
        text: (() => { const lv = H.lv; H.lv = 3; const x = H.html().replace(/<\/li>/g, ' | ').replace(/<[^>]*>/g, ''); H.lv = lv; return x; })() };
    },
    // the journal by I and Tab; Space for the direction and the place; "Show solution" clicked; its lines
    journal(keep) {
      const lines = () => [...document.querySelectorAll('#inventory .h613 li')].map((e) => e.textContent);
      P.settle(); P.tap('KeyI', 0.2); if (G.inventory.tab !== 'journal') P.tap('Tab', 0.2);
      const out = { open: G.state === 'inventory' };
      P.tap('Space', 0.2); out.l1 = lines(); P.tap('Space', 0.2); out.l2 = lines();
      const sb = document.querySelector('#inventory .h613-sol'); out.solBtn = !!sb; sb?.click(); out.l3 = lines();
      if (!keep) U.shut();
      return out;
    },
    shut() { if (G.state === 'inventory') P.tap('KeyI', 0.2); P.settle(); G.step(0.1); },
    run(s) { for (let i = 0; i < s * 20; i++) { G.step(0.05); if (G.state === 'dialog') P.settle(); } },
  };
});

// ============================================================ the table: every staged step of the chapters read
const C7 = { ...B, c7_vent: false, c7_started: true, rf_v: 1, ob_v: 1, ps_v: 1 };
const C7K = { ...C7, rf_shut: true, rf_roof: true, c7_keeper: true };
const C7S = { ...C7K, c7_ice: true, c7_lit: true, c7_sendell: true };
const T10 = { ...B, ...C9D, ...EXP, og_started: true, og_home: true, og_arrived: true };
const B12 = { ...B, ...C9D, ...TH, ...BL, ...EXP, bh_started: true, bh_go: true };
const W13 = { ...B, ...C9D, ...TH, ...BL, ...BH, ...EXP, wk_started: true };
const S15 = { c3_started: true, c3_deepSeen: true };
const FORT = { x: -50 + 2.0 * Math.cos(0.3), z: -71 - 2.0 * Math.sin(0.3) };   // (near the fortress shelter's door)
const B4 = Object.fromEntries(Object.entries(B).filter(([k]) => /^c[12]_/.test(k)));
const C4 = { ...B4, c4_started: true, c4_pumpTask: true, c4_listened: true, c4_gear1: true, c4_pump: true, c4_trust: true, c4_heskAsk: true, c4_rope: true, c4_rode: true, c4_ilka: true, c4_notebook: true };
const C5 = { ...C4, c4_digOpen: true, c4_bottom: true, c4_seal0: true, c4_seal1: true, c4_seal2: true, c4_seals3: true, c4_templeSeen: true, c4_carving: true, c4_done: true, c5_planned: true, c5_jar: true, c5_water: true, c5_shovel: true, c5_dug: true };
const L11 = { ...B, ...C9D, ...TH, ...EXP, bl_started: true, bl_arrived: true, bl_tessa1: true, bl_sign: true, bl_cw: 2 };
const W11 = { ...L11, bl_crank: true, bl_hobb: true, bl_released: true, bl_cw: 1, bl_n1: true, bl_tessa2: true, bl_seenArches: true, bl_g1: 0, bl_g2: 2, bl_g3: 2 };
const G11 = { ...W11, bl_gaugeU: true, bl_gaugeL: true, bl_gauges: true };
const T11 = { ...G11, bl_tapSeen: true };
const P11 = { ...T11, bl_bypassSeen: true, bl_bypass: true, bl_tapShut: true, fx_wl: 1, bl_g1: 2, bl_g2: 1, bl_g3: 0, bl_n2: true, bl_n2seen: true, bl_float: true, bl_plan: true, bl_compare: true };
const ROWS = [
  ['11 lift', 'ballastra', L11, 'ballastra'],
  ['11 gauges', 'ballastra', W11, 'bl_gardens'],
  ['11 where', 'ballastra', G11, 'bl_gardens'],
  ['11 share', 'ballastra', T11, 'bl_tunnel'],
  ['11 gate', 'ballastra', { ...T11, bl_bypassSeen: true, bl_bypass: true, bl_tapShut: true, fx_wl: 1 }, 'bl_tunnel'],
  ['11 spill', 'ballastra', P11, 'bl_pump'],
  ['11 spill-pawl', 'ballastra', { ...P11, bl_chainSeen: true, bl_chain: true }, 'bl_pump'],
  ['11 dunn', 'ballastra', { ...P11, bl_chain: true, bl_pawlSeen: true, bl_pawl: true, bl_spill: true, bl_silt: 1 }, 'bl_arches'],
  ['11 dunn-2', 'ballastra', { ...P11, bl_chain: true, bl_pawlSeen: true, bl_pawl: true, bl_spill: true, bl_silt: 2 }, 'bl_arches'],
  ['x4 gate', 'dig', C4, 'desert'],   // (staged without dt_v: chapter 4's own start sets it, so this is the dark keypad too)
  // (a game with the bore test, dt_v: the keypad dark from the notebook until the carbon is torn off; the test's own steps
  //  meanwhile: not the gate's Hint. After it, the keypad live: the gate's)
  ['x4 gate-dark', 'dig', { ...C4, dt_v: 1 }, 'desert'],
  ['x4 gate-test', 'dig', { ...C4, dt_v: 1, dt_hail: true }, 'desert'],
  ['4 gate-live', 'dig', { ...C4, dt_v: 1, dt_hail: true, dt_cut: true, dt_second: true, dt_again: true, dt_strip: true }, 'desert'],
  ['14 joint', 'network', { ...B, ...C9D, ...TH, ...EXP, c10_started: true, nw_v: 1, nw_irsa: 'past', c10_mill: true, c10_valves: true, c10_light: true, c10_bore: true, c10_dome: true, nw_jointTold: true }, null],
  ['4 bottom', 'dig', { ...C4, c4_digOpen: true }, 'desert'],
  ['4 seals', 'dig', { ...C4, c4_digOpen: true, c4_bottom: true }, 'desert'],
  ['4 seals-1', 'dig', { ...C4, c4_digOpen: true, c4_bottom: true, c4_seal0: true, c4_coldHits: 1 }, 'desert'],
  ['5 valves', 'steam', C5, 'condA'],
  ['5 valves-2', 'steam', { ...C5, c5_diagram: true, c5_valves: { 1: true } }, 'condA'],
  ['5 hatch', 'steam', { ...C5, c5_diagram: true, c5_valves: { 1: true, 3: true, 4: true }, c5_routed: true, c5_dallanOK: true, c5_relief: true, c5_vent: true, c5_radio: true, c5_glider: true }, 'condB'],
  ['7 ridge', 'observatory', C7, 'hamalayi'],
  ['7 shutter', 'observatory', { ...C7, rf_shut: true }, 'hamalayi'],
  ['7 in', 'observatory', { ...C7, rf_shut: true, rf_roof: true }, 'hamalayi'],
  ['7 mirrors', 'observatory', C7K, 'obsv'],
  ['7 mirrors-ice', 'observatory', { ...C7K, c7_ice: true }, 'obsv'],
  ['7 setting', 'observatory', C7S, 'obsv'],
  ['7 read', 'observatory', { ...C7S, ob_follow: true }, 'obsv'],
  ['7 scope', 'observatory', { ...C7S, ob_follow: true, ob_dir: true }, 'obsv'],
  ['7 drone', 'observatory', { ...C7S, ob_follow: true, ob_dir: true, c7_scope: true }, 'hamalayi'],
  ['7 seal', 'observatory', { ...C7S, ob_follow: true, ob_dir: true, c7_scope: true, c7_droneDown: true }, 'hamalayi'],
  ['7 ring', 'observatory', { ...C7S, ob_follow: true, ob_dir: true, c7_scope: true, c7_droneDown: true, c7_sealSeen: true }, 'hamalayi'],
  ['9 order', 'council', { ...B, ...C9 }, 'upper'],
  ['9 kell', 'council', { ...B, ...C9, cn_closed: true }, 'zeelich'],
  ['9 ride', 'council', { ...B, ...C9, cn_closed: true, cn_kellAsk: true }, 'zeelich'],
  ['9 door', 'council', { ...B, ...C9, cn_closed: true, cn_kellAsk: true, cn_kell: true }, 'zeelich'],
  ['9 cabinet', 'council', { ...B, ...C9, cn_closed: true, cn_kellAsk: true, cn_kell: true }, 'archive'],
  ['9 compare', 'council', { ...B, ...C9, cn_closed: true, cn_kellAsk: true, cn_kell: true, cn_drawer: true, dt_strip: true }, 'archive'],
  ['9 stop', 'council', { ...B, ...C9, cn_closed: true, cn_kell: true, cn_drawer: true, cn_log: true, c9_plans: true, c9_vote: true }, 'zeelich'],
  ['9 bench', 'council', { ...B, ...C9, cn_closed: true, cn_kell: true, cn_log: true, c9_plans: true, c9_vote: true, cn_stop: true }, 'workshop'],
  ['9 bench-iso', 'council', { ...B, ...C9, cn_closed: true, cn_kell: true, cn_log: true, c9_plans: true, c9_vote: true, cn_stop: true, cn_isoGot: true }, 'workshop'],
  ['9 bench-iso-a', 'council', { ...B, ...C9, cn_closed: true, cn_kell: true, cn_log: true, c9_plans: true, c9_vote: true, cn_stop: true, cn_isoGot: true, cn_isoA: true }, 'workshop'],
  ['9 lane', 'council', { ...B, ...C9, cn_closed: true, cn_kell: true, cn_log: true, c9_plans: true, c9_vote: true, cn_stop: true, cn_isoGot: true, cn_isoA: true, cn_isoB: true, cn_iso: true }, 'zeelich'],
  ['9 brum', 'council', { ...B, ...C9D, cn_bv: true }, 'zeelich'],
  ['10 office', 'throttle', T10, null],
  ['10 hammer', 'throttle', { ...T10, og_room: true }, 'valves'],
  ['10 hammer-1', 'throttle', { ...T10, og_room: true, og_bleed: 1 }, 'valves'],
  ['10 gilbert', 'throttle', { ...T10, og_room: true, og_bleed: 3, og_steady: true }, null],
  ['10 register', 'throttle', { ...T10, og_room: true, og_bleed: 3, og_steady: true, og_thanks: true, th_zoeGo: true, th_met: true }, 'projoffice'],
  ['10 crate', 'throttle', { ...T10, og_room: true, og_bleed: 3, og_steady: true, og_thanks: true, th_zoeGo: true, th_met: true, th_reg: true }, 'projoffice'],
  ['10 crate-B1', 'throttle', { ...T10, og_room: true, og_bleed: 3, og_steady: true, og_thanks: true, th_zoeGo: true, th_met: true, th_reg: true, th_cB: 1 }, 'projoffice'],
  ['10 crate-B2', 'throttle', { ...T10, og_room: true, og_bleed: 3, og_steady: true, og_thanks: true, th_zoeGo: true, th_met: true, th_reg: true, th_cB: 2 }, 'projoffice'],
  ['10 take', 'throttle', { ...T10, og_room: true, og_bleed: 3, og_steady: true, og_thanks: true, th_zoeGo: true, th_met: true, th_reg: true, th_cB: 2, th_b7: true }, null],
  ['10 feed', 'throttle', { ...T10, ...TH, th_fitted: false, th_band: 0, th_set: false, th_push: false, th_lever: false, th_vesk: false, th_done: false }, null, FORT],
  ['10 fit', 'throttle', { ...T10, ...TH, th_feedShut: true, th_fitted: false, th_band: 0, th_set: false, th_push: false, th_lever: false, th_vesk: false, th_done: false }, null, FORT],
  ['10 open', 'throttle', { ...T10, ...TH, th_feedShut: true, th_band: 5, th_set: false, th_push: false, th_lever: false, th_vesk: false, th_done: false }, null, FORT],
  ['10 band', 'throttle', { ...T10, ...TH, th_band: 5, th_set: false, th_push: false, th_lever: false, th_vesk: false, th_done: false }, null, FORT],
  ['10 hold', 'throttle', { ...T10, ...TH, th_lever: false, th_vesk: false, th_done: false }, null, FORT],
  ['12 gardens', 'balances', B12, 'bl_gardens'],
  ['12 fennick', 'balances', B12, 'bl_house'],
  ['12 book', 'balances', { ...B12, bh_fen1: true }, 'bl_house'],
  ['12 bench', 'balances', { ...B12, bh_fen1: true, bh_book: true }, 'bl_house'],
  ['12 show', 'balances', { ...B12, bh_fen1: true, bh_book: true, bh_bench: true }, 'bl_house'],
  ['12 rig', 'balances', { ...B12, bh_fen1: true, bh_book: true, bh_bench: true, bh_fig: true }, 'bl_gardens'],
  ['12 bands', 'balances', { ...B12, bh_fen1: true, bh_book: true, bh_bench: true, bh_fig: true, bh_rig1: true }, 'bl_gardens'],
  ['13 hall', 'survey', W13, 'bl_arches'],
  ['13 card', 'survey', { ...W13, wk_in: true, wk_door: true }, 'bl_cradles'],
  ['13 ledger', 'survey', { ...W13, wk_in: true, wk_door: true, wk_card: true }, 'bl_cradles'],
  ['13 oren', 'survey', { ...W13, wk_in: true, wk_door: true, wk_card: true, wk_ledger: true, wk_bay2: true }, 'bl_cradles'],
  ['13 ring', 'survey', { ...W13, wk_in: true, wk_door: true, wk_card: true, wk_ledger: true, wk_bay2: true, wk_ask: true }, 'bl_cradles'],
  ['13 lever', 'survey', { ...W13, wk_in: true, wk_door: true, wk_card: true, wk_ledger: true, wk_bay2: true, wk_ask: true, wk_ring: true }, 'bl_cradles'],
  ['13 bell', 'survey', { ...W13, wk_in: true, wk_door: true, wk_card: true, wk_ledger: true, wk_bay2: true, wk_ask: true, wk_ring: true, wk_solo: true }, 'bl_arches'],
  ['13 ring-bell', 'survey', { ...W13, wk_in: true, wk_door: true, wk_card: true, wk_ledger: true, wk_bay2: true, wk_ask: true, wk_ring: true, wk_solo: true, wk_bell: true }, 'bl_arches'],
  ['13 hands', 'survey', { ...W13, wk_in: true, wk_door: true, wk_card: true, wk_ledger: true, wk_bay2: true, wk_ask: true, wk_ring: true, wk_solo: true, wk_bell: true, wk_rung: true }, 'bl_cradles'],
  ['15 shaft', 'shell', { c3_started: true }, 'c3shaft'],
  ['15 deep-diagram', 'shell', S15, 'c3deep'],
  ['15 deep-stair', 'shell', { ...S15, c3_diagram: true }, 'c3deep'],
  ['15 deep-listen', 'shell', { ...S15, c3_diagram: true, c3_ladder: true }, 'c3deep'],
  ['15 deep-knock', 'shell', { ...S15, c3_diagram: true, c3_ladder: true, sh_knock: true }, 'c3deep'],
  ['15 deep-valves', 'shell', { ...S15, c3_diagram: true, c3_ladder: true, sh_knock: true, sh_reply: true }, 'c3deep'],
  ['15 deep-relay', 'shell', { ...S15, c3_diagram: true, c3_ladder: true, sh_knock: true, sh_reply: true, c3_cooled: true }, 'c3deep'],
];
const T = {};
for (const [name, key, flags, room, at] of ROWS) {
  T[name] = await ev(({ key, flags, room, at }) => U.stage(key, flags, room, at), { key, flags, room, at });
  if (process.env.TABLE) console.log('ROW', name.padEnd(16), JSON.stringify(T[name]));
}
const gen = (r) => !r?.id || /^gen:/.test(r.id);
const names = (re) => Object.keys(T).filter((n) => re.test(n));
const inCh = (n, key) => T[n].cur === key;
check('T0 every staged state reached its chapter (and its room where one was asked)', ROWS.every(([n, key, , room]) => T[n].cur === key && (room == null || T[n].room === room)),
  ROWS.filter(([n, key, , room]) => !(T[n].cur === key && (room == null || T[n].room === room))).map(([n]) => [n, T[n].cur, T[n].room]));
void inCh;

const W = names(/^(4|5|7|9|10|11|12|13|14) /);
if (!OLD) {
  check('A1 chapters 4, 5, 7, 9, 10, 11, 12, 13 and 14: no staged step falls to the generic Hint', W.every((n) => !gen(T[n])), W.filter((n) => gen(T[n])).map((n) => [n, T[n].id]));
  check('A2 ... and each has a direction, a place and a solution', W.every((n) => T[n].dir && T[n].place && T[n].sol), W.filter((n) => !(T[n].dir && T[n].place && T[n].sol)).map((n) => [n, T[n].id]));
} else {
  const g = W.filter((n) => gen(T[n]));
  check('A0 old: the generic Hint on these chapters\' steps (as before; counted)', g.length > 0, { generic: g.length, of: W.length, list: g });
}

if (!OLD) check('A3 every one of them prints as text (no key left unresolved, in English)', W.every((n) => !/f1612_|h613_/.test(T[n].text)), W.filter((n) => /f1612_|h613_/.test(T[n].text)).map((n) => [n, T[n].text]));
// a step's Hint stays the same while a counter in its objective climbs (the valve room's bleeds)
if (!OLD) check('A4 chapter 10, the valve room: one Hint before and after the first bleed (its level is kept)', T['10 hammer'].id === 'th:hammer' && T['10 hammer-1'].id === 'th:hammer' && /three kicks/.test(T['10 hammer'].text), [T['10 hammer'].id, T['10 hammer-1'].id]);
else check('A0b old: the valve room\'s Hint changes with the bleed counter, and has no solution after the first', T['10 hammer'].id !== T['10 hammer-1'].id && T['10 hammer-1'].sol == null, [T['10 hammer'].id, T['10 hammer-1'].sol]);

if (!OLD) check('A5 chapter 11, Dunn\'s door: one Hint while the silt\'s count climbs (its level is kept)', T['11 dunn'].id === 'bl:dunn' && T['11 dunn-2'].id === 'bl:dunn', [T['11 dunn'].id, T['11 dunn-2'].id]);
else check('A0c old: Dunn\'s door: the generic Hint changes with the silt\'s count', T['11 dunn'].id !== T['11 dunn-2'].id, [T['11 dunn'].id, T['11 dunn-2'].id]);

// chapter 4 with the bore test: the keypad's Hint only once the keypad is live
const dk = T['x4 gate-dark'], dtst = T['x4 gate-test'], lv4 = T['4 gate-live'];
if (!OLD) check('A7 chapter 4 with the bore test: no "press 4, 1, 7" while the keypad is dark (before the test and during it); the gate\'s Hint once it is live', dk.id !== 'c4:gate' && T['x4 gate'].id !== 'c4:gate' && dtst.id !== 'c4:gate' && lv4.id === 'c4:gate', [dk.id, dk.goal, dtst.id, dtst.goal, lv4.id, lv4.goal]);
// chapter 14: the joint's Hint, marked on the joint, its solution the rest after the fourth
if (!OLD) check('A8 chapter 14, the code line\'s joint: its own Hint, marked; the solution names the rest after the fourth knock', T['14 joint'].id === 'nw:joint' && !!T['14 joint'].mark && /after the fourth/.test(T['14 joint'].text), T['14 joint']);

// chapter 11's water: the objective's open line and the Hint's direction name the same step (rule K)
const agree11 = { 'bl:gauges': [/gauges/, /gauges/], 'bl:where': [/where the water goes/, /where the water goes/], 'bl:share': [/Share the water/, /Share the water/], 'bl:gate': [/gates/, /gates/] };
const W11n = names(/^11 (gauges|where|share|gate)$/);
if (!OLD) check('A6 chapter 11, the gardens\' water: each step\'s open objective line and its Hint\'s direction agree', W11n.every((n) => { const a = agree11[T[n].id]; return a && a[0].test(T[n].step) && a[1].test(T[n].text.split(' | ')[0]); }), W11n.map((n) => [n, T[n].id, T[n].step, T[n].text.split(' | ')[0]]));

// ============================================================ chapter 15: the shaft (rule K) and the deep room's valves
const sh = T['15 shaft'], dv = T['15 deep-valves'];
if (!OLD) {
  check('K1 chapter 15, the shaft: the objective no longer lists the crew\'s optional test receiver (no sub-line); the Hint is the way on', sh.subs.length === 0 && !/receiver/.test(sh.goal) && sh.id === 'c3:shaft', sh);
  check('K2 the deep room, the steam past: the first open line is the valves, as the Hint (and the relay\'s line after it)', dv.id === 'c3:valves' && dv.step === 'Set the valves as the diagram shows' && /relay/.test(dv.subs[dv.subs.length - 1]), dv);
} else {
  check('K0 old: the shaft lists the test receiver; the deep room\'s first open line is the relay while the Hint says the valves', /receiver/.test(sh.step) && dv.id === 'c3:valves' && /relay/.test(dv.step), { sh: sh.subs, dv: [dv.step, dv.id] });
}
// every deep step: the objective's first open line and the Hint agree on the step
const agree = { 'c3:diagram': /diagram/, 'c3:ladder': /catwalk/, 'sh:listen': /steam/, 'sh:knock': /steam/, 'c3:valves': /valves/, 'c3:relay:c3deep': /relay/ };
const deep = names(/^15 deep/);
if (!OLD) check('K3 the deep room, every step: the first open line names the step the Hint is about', deep.every((n) => agree[T[n].id]?.test(T[n].step)), deep.map((n) => [n, T[n].id, T[n].step]));
// the receiver still answers a ball (it is optional, not gone): the ball's hit through the chapter's own ballHit
const rc = await ev(() => {
  const G = game; U.stage('shell', { c3_started: true, sh_v: 1 }, 'c3shaft');
  const tg = (G.room?.ballTargets || []).find((t) => t.teach);
  const hit = tg ? G.story.cur.ballHit({ x: tg.x, y: tg.y, z: tg.z }) : null;
  for (let i = 0; i < 30; i++) { G.step(0.1); P.settle(); }
  G.updateObjective(); return { found: !!tg, hit, bank: G.flags.sh_bank, read: U.read() };
});
check('K4 the shaft\'s test receiver still answers a ball (sh_bank set by the chapter\'s own ballHit)' + (OLD ? ' (old: and its line ticks)' : '; the objective stays the way on'), rc.found && rc.hit === true && rc.bank === true && (OLD ? /^\+.*receiver/.test(rc.read.subs[0] || '') : rc.read.subs.length === 0), rc);

// ============================================================ chapter 13: the hands at the lever; the Hint holds while J-17 warms
const ro = await ev((F) => {
  const G = game, C = () => G.story.cur; U.stage('survey', F, 'bl_cradles');
  C().startRota(false); G.updateObjective();
  const ids = [], heads = [];
  for (let i = 0; i < 6; i++) { U.run(1.3); G.updateObjective(); const r = U.read(); ids.push(r.id); heads.push(r.goal); }
  const H = G.story.h613; H.sync(); const lv0 = H.lv; H.press('next'); const lv1 = H.lv; U.run(2.6); G.updateObjective(); H.sync(); const lv2 = H.lv;
  C().rota = null; G.updateObjective();
  return { ids, heads, lv: [lv0, lv1, lv2] };
}, { ...W13, wk_in: true, wk_door: true, wk_card: true, wk_ledger: true, wk_bay2: true, wk_ask: true, wk_ring: true, wk_solo: true, wk_bell: true, wk_rung: true });
if (!OLD) check('R1 chapter 13, hand to hand at J-17: the headline\'s warmth climbs, the Hint stays one step (its level kept)', new Set(ro.heads).size > 1 && ro.ids.every((x) => x === 'wk:hands') && ro.lv[1] === 1 && ro.lv[2] === 1, ro);
else check('R0 old: the Hint\'s id changes with the warmth (its level lost)', new Set(ro.ids).size > 1 && ro.lv[2] === 0, ro);

// ============================================================ the solutions, done through the chapters' own interact (new side)
if (!OLD) {
  // chapter 7: each floor mirror turned once (the ice broken): the crystal lit
  const mi = await ev((F) => {
    const G = game; U.stage('observatory', F, 'obsv');
    const O = G.regions.built('obsv'), C = G.story.cur;
    for (const m of O.mirrors) { C.interact({ kind: 'c7mirror', mirror: m }); for (let i = 0; i < 12; i++) { G.step(0.1); P.settle(); } }
    for (let i = 0; i < 40; i++) { G.step(0.1); P.settle(); }
    return { lit: !!G.flags.c7_lit, types: O.mirrors.map((m) => m.type) };
  }, { ...C7K, c7_ice: true });
  check('S1 chapter 7, the mirrors\' solution (each turned once) lights the crystal', mi.lit, mi);
  // chapter 12: the bands set as the solution says (each dial pressed until it reads so), the sluice opened: it repeats
  const bd = await ev((F) => {
    const G = game; U.stage('balances', F, 'bl_gardens');
    const C = G.story.cur, f = G.flags, want = [2, 1, 0];
    for (let i = 0; i < 3; i++) for (let k = 0; k < 3 && C.band(i) !== want[i]; k++) { C.interact({ kind: 'bh_dial', i }); for (let q = 0; q < 10; q++) { G.step(0.1); P.settle(); } }
    const bands = [0, 1, 2].map((i) => C.band(i));
    C.startRun(); for (let q = 0; q < 300 && !f.bh_test; q++) { G.step(0.1); P.settle(); }
    return { bands, test: !!f.bh_test };
  }, { ...B12, bh_fen1: true, bh_book: true, bh_bench: true, bh_fig: true, bh_rig1: true });
  check('S2 chapter 12, the bands\' solution (A high, B mid, C low) passes the rig twice', bd.bands.join() === '2,1,0' && bd.test, bd);
  // chapter 10: the band, two turns from where it starts: on green
  const bn = await ev((F) => {
    const G = game; U.stage('throttle', F, null, F.at); const C = G.story.cur, f = G.flags;
    f.th_band = 5; const said = [C.turnBand(), C.turnBand()];
    return { said, set: !!f.th_set, band: f.th_band };
  }, { ...T10, ...TH, th_band: 5, th_set: false, th_push: false, th_lever: false, th_vesk: false, th_done: false, at: FORT });
  check('S3 chapter 10, the band: two turns from where it starts sit the needle on green', bn.set && bn.band === 3 && bn.said[1] === 'th_gil_right', bn);
  // chapter 11: the lift as the solution says (the counterweight cranked to the middle, the ball on crane B's latch): level
  const li = await ev((F) => {
    const G = game; U.stage('ballastra', F, 'ballastra');
    const C = G.story.cur, H = C.H, f = G.flags;
    for (let k = 0; k < 4 && (f.bl_cw ?? 2) !== 1; k++) { C.crank(); for (let q = 0; q < 10; q++) { G.step(0.1); P.settle(); } }
    const cw = f.bl_cw, L = H.craneLatch, hit = C.ballHit({ x: L.x, y: L.y, z: L.z });
    for (let q = 0; q < 60; q++) { G.step(0.1); P.settle(); }
    return { cw, hit, n1: !!f.bl_n1 };
  }, ROWS.find((r) => r[0] === '11 lift')[2]);
  check('S6 chapter 11, the lift\'s solution (the weight in the middle, then the latch) brings the deck level', li.cw === 1 && li.hit && li.n1, li);
  // chapter 5: the valves as the solution says (1, 3 and 4 opened, 2 left shut), each by the hall's own turn: routed
  const va = await ev((F) => {
    const G = game; U.stage('steam', F, 'condA');
    const C = G.story.cur, A = C.A;
    for (const id of [1, 3, 4]) { const v = A.valves.find((w) => w.id === id); if (!v.open) C.turnValve(v); for (let q = 0; q < 6; q++) { G.step(0.1); P.settle(); } }
    C.checkRouting(); for (let q = 0; q < 40; q++) { G.step(0.1); P.settle(); }
    return { routed: !!G.flags.c5_routed, st: G.flags.c5_valves };
  }, ROWS.find((r) => r[0] === '5 valves')[2]);
  check('S4 chapter 5, the valves\' solution (1, 3 and 4 open, 2 shut) routes the steam', va.routed && !va.st[2], va);
  // chapter 4: the discs the solution names (the first, middle and last of the five, the crusted ones) open the door;
  // the room's own targets, left to right as built (desert.js SLOTS): seal, cold, seal, cold, seal
  const se = await ev((F) => {
    const G = game; U.stage('dig', F, 'desert');
    const C = G.story.cur, D = G.regions.built('desert');
    const T = G.room.ballTargets.filter((t) => t.seal != null || t.cold != null);
    const kinds = T.map((t) => (t.seal != null ? 'seal' : 'cold'));
    for (const i of [0, 1, 2]) { C.openSeal(i); for (let q = 0; q < 30; q++) { G.step(0.1); P.settle(); } }
    return { kinds, open: !!G.flags.c4_seals3, crusted: D.dig.seals.length };
  }, ROWS.find((r) => r[0] === '4 seals')[2]);
  check('S5 chapter 4, the discs: the warm ones are the 1st, 3rd and 5th of the five (as the solution says), and opening them opens the door', se.kinds.join() === 'seal,cold,seal,cold,seal' && se.open, se);
}

// ============================================================ chapter 16: the lock's bar at a knock, at the play camera
// he stands at the lock's grip (the last act, the branch set, Vesk at the key); the bar's tilt and its tip on screen read in
// the stillness and at a jolt's peak (0.125 s after her first knock), as tests/flow1512.mjs C5; the frame at the peak
const bar = await ev(() => {
  const G = game;
  U.stage('core', { c3_started: true, c3_cooled: true, c3_sendell: true, c3_pylon0: true, c3_pylon1: true, c3_pylon2: true, c3_fight: true, c3_overload: true, c3_bleed: true, c3_coil: 3, c3_turned: true, co_go: true, co_branch: true, co_irsa: true, co_vesk: true }, 'c3core');
  const C = G.rooms.c3core, sh = G.story._sh, g = C.lock.grip, h = G.hero;
  C.branch.set(true, true); C.lock.turn(true, true); G.updateObjective();
  h.pos.set(g.x + Math.sin(g.a) * 1.1, G.physics.groundAt(g.x, g.z), g.z + Math.cos(g.a) * 1.1); h.angle = g.a + Math.PI; h.reanchor = true;
  for (let i = 0; i < 30; i++) G.step(0.05);
  let B = null, bd = 1e9; const wp = new G.hero.pos.constructor();
  G.scene.traverse((o) => { if (!o.isGroup) return; o.getWorldPosition(wp); const d = Math.hypot(wp.x - g.x, wp.z - g.z); if (Math.abs(d - 0.42) < 0.1 && Math.abs(wp.y - g.y) < 0.5 && Math.abs(d - 0.42) < Math.abs(bd - 0.42)) { bd = d; B = o; } });
  const to = (lo, hi) => { for (let i = 0; i < 200 && !(sh.phase() >= lo && sh.phase() < hi); i++) G.step(0.05); };
  // the bar's tip (its red grip, 0.42 m out along the group's +z) on screen, and the first thing a ray from the camera to it meets
  const tip = () => { if (!B) return null; G.scene.updateMatrixWorld(true); G.camera.updateMatrixWorld(); const v = new wp.constructor(0, 0, 0.42).applyMatrix4(B.matrixWorld), w = v.clone().project(G.camera);
    const R = window.__ray; R.camera = G.camera; const dir = v.clone().sub(G.camera.position), L = dir.length(); R.set(G.camera.position, dir.normalize()); R.far = L + 0.05;
    const hit = R.intersectObjects(G.scene.children, true).find((r) => r.object.isMesh && r.object.visible !== false && !r.object.isSprite);
    let mine = false; for (let a = hit?.object; a; a = a.parent) if (a === B) mine = true;
    return { px: [+((w.x + 1) * 640).toFixed(1), +((1 - w.y) * 360).toFixed(1)], seen: !hit || mine || hit.distance > L - 0.06, by: hit && !mine ? (hit.object.name || hit.object.parent?.name || hit.object.type) : null }; };
  to(2.45, 2.55); const rest = B ? B.rotation.x : null, t0 = tip();
  to(1.355, 1.405); const peak = B ? B.rotation.x : null, t1 = tip();
  const move = t0 && t1 ? +Math.hypot(t1.px[0] - t0.px[0], t1.px[1] - t0.px[1]).toFixed(1) : null;
  return { act: !!sh.act(), found: !!B, rest: rest == null ? null : +rest.toFixed(3), peak: peak == null ? null : +peak.toFixed(3), at: +sh.phase().toFixed(3), tipRest: t0, tipPeak: t1, movePx: move };
});
console.log('BAR', JSON.stringify(bar));
await pic('e-ch16-lock-bar-at-knock');
// (recorded, not judged: FLOW-1612 tried a 0.6 rad jolt and the tip moved 2.3 px on screen at the play camera, the
//  bar turning mostly along the view; reverted. A jolt that reads needs the lock's geometry or the camera: left)

// ============================================================ the journal as a player opens it (I, Tab, Space, Space, Show solution): frames
const J = [['a-ch04-seals', '4 seals'], ['b-ch05-valves', '5 valves-2'], ['c-ch05-hatch', '5 hatch'], ['d-ch11-spill', '11 spill-pawl'], ['0-ch07-shutter', '7 shutter'], ['1-ch09-isolator', '9 bench-iso'], ['2-ch10-hammer', '10 hammer-1'], ['3-ch12-bands', '12 bands'], ['4-ch13-bell', '13 bell'], ['5-ch15-deep-valves', '15 deep-valves'], ['6-ch15-shaft', '15 shaft']];
const JR = {};
for (const [shot, n] of J) {
  const [, key, flags, room, at] = ROWS.find((r) => r[0] === n);
  JR[n] = await ev(({ key, flags, room, at }) => { U.stage(key, flags, room, at); return U.journal(true); }, { key, flags, room, at });
  await pic(shot);
  await ev(() => U.shut());
}
if (!OLD) check('J1 the journal, as opened: direction, then place (marked where the thing is in the room), then "Show solution"; for each frame', J.every(([, n]) => JR[n].open && JR[n].l1.length >= 1 && JR[n].l2.length > JR[n].l1.length && (n === '15 shaft' || (JR[n].solBtn && JR[n].l3.length > JR[n].l2.length))),
  Object.fromEntries(J.map(([, n]) => [n, JR[n]])));

await browser.close();
if (errs.length) check('no page errors', false, errs.slice(0, 5));
done();
