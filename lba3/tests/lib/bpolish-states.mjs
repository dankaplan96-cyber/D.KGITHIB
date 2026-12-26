// BPOLISH: Ballastra's story states for tests/bpolish-tour.mjs and tests/bpolish-shots.mjs (flags laid over a chapter-10 end)
export const BASE = { prologueDone: true, intro: true, c1_started: true, c1_water: true, c1_done: true, c1_plan: true, c2_shield: true, c2_mill_north: true, c2_mill_east: true, c2_mill_south: true,
  c5_dallanOK: true, c5_relief: true, c5_vent: true, c6_up: true, c6_sword: true, c6_trip2: true, c6_thawed: true, c7_vent: true, c8_home: true, c8_gilbert: true, c8_mira: true, c8_fort: true, c8_depot: true, c8_pippa: true, c8_zoeDone: true, c8_done: true,
  c9_started: true, c9_form: true, c9_nara: true, c9_oku: true, c9_clerk: true, c9_heard: true, c9_plans: true, c9_vote: true, ml_2: true, ml_3: true,
  cn_v: 1, cn_closed: true, cn_kell: true, cn_log: true, cn_stop: true, cn_isoGot: true, cn_isoA: true, cn_isoB: true, cn_iso: true, cn_lane: true, exp: 1,
  og_started: true, og_home: true, og_arrived: true, og_room: true, og_bleed: 3, og_steady: true, og_thanks: true,
  th_zoeGo: true, th_met: true, th_reg: true, th_cA: true, th_cC: true, th_cB: 2, th_b7: true, th_zoeDone: true, th_fitted: true, th_band: 3, th_set: true, th_push: true, th_lever: true, th_vesk: true, th_done: true };
const bl = (s) => Object.fromEntries(s.split(' ').map((k) => ['bl_' + k, true]));
const N1 = bl('started arrived quHail quWeighed sign tessa1 crank hobb released n1');
const N2 = { ...N1, ...bl('tessa2 seenArches maHail wenna1 gaugeU gaugeL gauges tapSeen tapShut bypassSeen bypass n2 n2seen float rafts2'), bl_cw: 1, bl_g1: 2, bl_g2: 1, bl_g3: 0 };
const N3 = { ...N2, ...bl('plan compare chain chainSeen pawlSeen pawl spill dunn n3'), bl_silt: 3 };
const END = { ...N3, ...bl('endTalk done') };
const BH = { bh_started: true, bh_go: true, bh_fen1: true, bh_book: true, bh_bench: true, bh_oren: true, bh_crates: true, bh_def: true, bh_fig: true, bh_rig1: true, bh_band0: 2, bh_band1: 1, bh_band2: 0, bh_test: true, bh_done: true };
export const ALL_STATES = [
  ['arrive', 'ballastra', bl('started arrived')],
  ['n1', 'ballastra', N1],
  ['n2', 'ballastra', N2],
  ['n3', 'ballastra', N3],
  ['house', 'balances', { ...END, bh_started: true, bh_go: true }],
  ['asleep', 'survey', { ...END, ...BH, wk_started: true, wk_in: true, wk_door: true, wk_card: true, wk_ledger: true, wk_bay2: true }],
  ['awake', 'survey', { ...END, ...BH, wk_started: true, wk_in: true, wk_door: true, wk_card: true, wk_ledger: true, wk_bay2: true, wk_ask: true, wk_ring: true, wk_solo: true, wk_bell: true, wk_rung: true, wk_awake: true }],
  ['after', 'network', { ...END, ...BH, wk_started: true, wk_in: true, wk_door: true, wk_card: true, wk_ledger: true, wk_bay2: true, wk_ask: true, wk_ring: true, wk_solo: true, wk_bell: true, wk_rung: true, wk_awake: true, wk_food: true, wk_chair: true, wk_done: true }],
];
