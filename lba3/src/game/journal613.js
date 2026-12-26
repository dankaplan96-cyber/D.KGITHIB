// JOURNAL-613 (the tester Peto's two ideas for the quest log, 9.12): 1. a finished section is struck through ("strike
// through the quests which have all items finished — like here, the well"); 2. every section says where it takes
// place ("a 'location' marker on the quests, so you know which quest is on which planet/location").
//
// Each journal section (story/index.js journal(), and the side stories' own journal()) carries `where`: its place keys
// joined by '+' ('citadel', 'zeelich+desert+hamalayi+citadel'), from the section's own place and the places its lines
// name (LINE below). The journal (inventory.js) shows it on the page's header as the planet and the place ("Twinsun ·
// Citadel Island", "Ballastra · several places", "Twinsun and Zeelich") and as a short dim tag in the list ("Citadel",
// "Two planets"). A section is finished when every line is done and it is not the chapter being played (the current
// chapter is never finished while it is current, even with every line ✓). Chapter sections also carry `chapter` (the
// key) and `cur` (the one being played), so the journal knows the current chapter by its tag, not by its position.
//
// Nothing is saved: it reads the flags only. `?journal613=old`: the journal looks exactly as before (no marks, no
// places, the old order).
import { t } from './i18n.js';
import './text/journal613.js';
import './text/journal613b.js';   // (JOURNAL-613b: the new journal's labels)
import './text/islands.js';   // (the planets' and the places' names it reuses: map_*, isle_*)
import './text/ballastra.js';
import './text/principal68.js';

export const JOURNAL613 = typeof location === 'undefined' || !/[?&]journal613=old\b/.test(location.search);

// a place: its planet, its name on the page's header, its short tag in the list (the game's own names where it has them)
export const PLACES = {
  citadel: ['twinsun', 'map_citadel', 'map_citadel_s'],
  desert: ['twinsun', 'map_desert', 'map_desert_s'],
  hamalayi: ['twinsun', 'map_hamalayi', 'map_hamalayi_s'],
  under: ['twinsun', 'jw_under', 'jw_s_under'],   // (the shaft from the Project's station, the shell, the galleries, the core)
  p68: ['twinsun', 'map_p68', 'map_p68_s'],
  zeelich: ['zeelich', 'jw_zeelich', 'map_zeelich'],   // (the spaceport island: the street, the mills, Baldino's workshop)
  otringal: ['zeelich', 'isle_otringal', 'isle_otringal'],
  knartas: ['zeelich', 'isle_knartas', 'jw_s_knartas'],
  mosquibee: ['zeelich', 'isle_mosquibee', 'jw_s_mosquibee'],
  celebration: ['zeelich', 'isle_celebration', 'jw_s_celebration'],
  platform: ['zeelich', 'isle_platform', 'jw_s_platform'],
  liftdock: ['zeelich', 'isle_liftdock', 'jw_s_liftdock'],
  orchard: ['zeelich', 'isle_orchard', 'jw_s_orchard'],
  oldwatch: ['zeelich', 'isle_oldwatch', 'jw_s_oldwatch'],
  bl_harbor: ['ballastra', 'map_bl_harbor', 'map_ballastra'],
  bl_arches: ['ballastra', 'map_bl_arches', 'map_ballastra'],
  bl_gardens: ['ballastra', 'map_bl_gardens', 'map_ballastra'],
};
const PLANETS = ['twinsun', 'zeelich', 'ballastra'];

// each chapter's setting (regions.js CHAPTER_AREAS, the rooms its steps use, and its journal lines)
export const CHAPTER_WHERE = {
  well: 'citadel', project: 'citadel', zeelich: 'zeelich', dig: 'desert', steam: 'desert', pass: 'hamalayi', observatory: 'hamalayi',
  evacuation: 'citadel', council: 'zeelich', throttle: 'citadel',
  ballastra: 'bl_harbor+bl_gardens+bl_arches', balances: 'bl_gardens+bl_arches', survey: 'bl_arches+bl_gardens',
  network: 'zeelich+citadel+desert+hamalayi',   // (Baldino's five stations: the mills, the fortress, the lighthouse, the dig, the monastery)
  shell: 'under', core: 'under', home: 'citadel',
};

// lines that happen somewhere other than their section's own place (a section gathered from many places has no place of
// its own: its lines say where). A function reads the flags.
export const LINE = {
  // the epilogue: the visit to Vesk in the council house's cell on Zeelich
  ep_j_vcell: 'zeelich', ep_j_vcell_h: 'zeelich', ep_j_vcell_l: 'zeelich',
  // Odd jobs and gear (arsenal.js, spells613.js, kit2.js, kit2b.js)
  a_j_pearl: 'desert', a_j_pearl_give: 'citadel', a_j_boards: 'citadel', p182_j_boards: 'citadel', p182_j_boards_glove: 'citadel',
  a_j_dark: (f) => [f.a_dark_cellar && !f.a_nook_cellar && 'citadel', f.a_dark_gal && !f.a_nook_gal && 'under', f.a_dark_ug && !f.a_nook_ug && 'celebration'],
  a_j_jet: 'zeelich', a_j_jetstep: 'zeelich',
  sp_j_c4: 'desert', sp_j_c6: 'hamalayi', sp_j_c10: 'citadel', sp_j_l_drift: 'desert', sp_j_l_wheel: 'hamalayi',
  e2_j_tube: 'citadel', e2_j_set: 'citadel', e2_j_set2: 'citadel', e2_j_valve: 'citadel',
  e2b_j_niche: 'desert', e2b_j_wheel: 'under', e2b_j_crate: 'zeelich', e2b_j_winch: 'hamalayi', e2b_j_chest: 'hamalayi',
  // Around the islands (purposes.js): the School's dormitory, Ker'aooc, Marl's yard on Zeelich, Anko's sketch at the dig
  pp_j_lamp: 'desert', pp_j_ward: 'desert', pp_j_call: 'zeelich', pp_j_survey: 'desert',
  // Zeelich's islands (islandpeople.js)
  ip_j_light: 'knartas', ip_j_beacon: 'orchard', ip_j_comb: 'mosquibee', ip_j_bell: 'platform',
  // the singing crystals and the favours that give them (depth.js; crystals.js: five on Citadel and one on Zeelich's old
  // mill lie in the world, the rest are favours on both planets)
  dx_j_crystals: ['citadel', 'zeelich'],
  dx_j_jaspa: 'knartas', dx_j_jaspa_rule: 'knartas', dx_j_way: 'hamalayi', dx_j_pack: 'hamalayi', dx_j_pack_give: 'hamalayi',
  dx_j_gaze: 'desert', dx_j_gaze_fig: 'desert', dx_j_gaze_fig_lh: 'desert', dx_j_gaze_shovel: 'desert', dx_j_src: 'under',
  dx_j_heat: 'zeelich', dx_j_heat_clue: 'zeelich', dx_j_heat_spanner: 'zeelich', dx_j_store: 'zeelich', dx_j_ledger: 'zeelich',
  dx_j_kite: ['hamalayi', 'desert'], dx_j_goat: 'hamalayi', dx_j_arch: 'hamalayi',
  dx_j_far_yard: 'otringal', dx_j_far_quay: 'otringal', dx_j_far_yard_plank: 'otringal', dx_j_far_quay_plank: 'otringal', dx_j_far_honey: 'mosquibee',
  // The Lift Below (liftbelow.js): the Wannies' deep seam under the Platform
  zo_j_shift: 'platform', zo_j_key: 'otringal', zo_j_down: 'liftdock', zo_j_gant: 'platform', zo_j_bill: 'platform',
  zo_j_murals: 'celebration', zo_j_way: 'platform', zo_j_blow: 'platform',
  // Twelve Years Late (yearslate.js): Ysel's album was shot on Clinic Row, the West Pier and Citadel's harbour
  tyl_j_card: 'zeelich', tyl_j_found: 'zeelich', tyl_j_pages_n: ['zeelich', 'citadel'],
  // Four ways to walk, Open favours (wave8.js)
  w8j_quiet: 'citadel', w8j_dog: 'zeelich', w8j_arch: 'hamalayi', w8j_ledge: 'desert',
  w8o_light: 'knartas', w8o_beacon: 'orchard', w8o_bell: 'platform', w8o_jaspa: 'knartas', w8o_way: 'hamalayi', w8o_pack: 'hamalayi',
  w8o_gaze: 'desert', w8o_heat: 'zeelich', w8o_store: 'zeelich', w8o_kite: ['hamalayi', 'desert'], w8o_ferry: 'zeelich', w8o_tali: 'desert',
  w8o_card: 'zeelich', w8o_lift: 'platform', w8o_matto: 'under', w8o_boat: 'citadel', w8o_letters: ['citadel', 'knartas'],
  w8o_raph: ['otringal', 'citadel'], w8o_cistern: 'hamalayi', w8o_breath: 'desert', w8o_pippa: 'citadel', w8o_sail: 'desert',
  w8o_waker: 'knartas', w8o_brix: 'citadel',
  // Letters home, Raph's guitar (wave4.js): Tellem at the hostel, Odile's customs, Mila on Knartas; Raph on Otringal, his
  // case in Tralu's cave on Citadel
  w4l_j_ask: 'citadel', w4l_j_form: 'citadel', w4l_j_carry: 'knartas', w4l_j_reply: 'citadel',
  w4r_j_find: 'otringal', w4r_j_case: ['citadel', 'otringal'], w211_j_wait: 'otringal',
  // The Sealed Door (temple613.js): four fragments on four islands of both planets, the door on Celebration
  t6_j_watch: 'oldwatch', t6_j_hotel: 'otringal', t6_j_hall: 'hamalayi', t6_j_cave: 'citadel', t6_j_door: 'celebration',
};

// the places of a section: its own (`base`, a place or places joined by '+'), then those its lines name; `fallback`
// when neither says (a section whose lines are all general). Returns the places joined by '+'.
export function whereOf(base, lines = [], f = {}, fallback = '') {
  const out = [];
  const add = (w) => { for (const p of [w].flat(2)) for (const q of String(p || '').split('+')) if (q && PLACES[q] && !out.includes(q)) out.push(q); };
  add(base);
  for (const l of lines || []) { const w = LINE[l.key]; add(typeof w === 'function' ? w(f || {}) : w); }
  if (!out.length) add(fallback);
  return out.join('+');
}

const places = (w) => String(w || '').split('+').filter((p) => PLACES[p]);
const planetsOf = (ps) => PLANETS.filter((pl) => ps.some((p) => PLACES[p][0] === pl));
// "A and B", "A, B and C"
const and = (names) => (names.length < 2 ? names[0] || '' : t('jw_and', { a: names.slice(0, -1).join(', '), b: names[names.length - 1] }));

// the page's header: "Twinsun · Citadel Island", "Twinsun · Citadel Island and Desert Island", "Ballastra · several
// places", "Twinsun and Zeelich"
export function whereLabel(w) {
  const ps = places(w), pl = planetsOf(ps);
  if (!ps.length) return '';
  if (pl.length > 1) return and(pl.map((p) => t('map_' + p)));
  return t('map_' + pl[0]) + ' · ' + (ps.length > 2 ? t('jw_several') : and(ps.map((p) => t(PLACES[p][1]))));
}
// the list's tag: the place's short name; its planet for several places on one planet; "Two planets"
export function whereTag(w) {
  const ps = places(w), pl = planetsOf(ps);
  if (!ps.length) return '';
  if (pl.length > 1) return t(pl.length === 2 ? 'jw_s_two' : 'jw_s_three');
  return ps.length === 1 ? t(PLACES[ps[0]][2]) : t('map_' + pl[0]);
}
// finished: every line done, and not the chapter being played
export const finished = (s) => !!s && !s.cur && !!s.lines?.length && s.lines.every((l) => l.done);

// JOURNAL-613b (the owner at chapter 3: "hard to find what to do now", "the order is confusing", "far too much text",
// "a task's parts are scattered"). The journal is one list under the goal: the current chapter, the side tasks (each one
// group: its title, its place, its parts together), the earlier chapters (latest first). A chapter's lines are its
// story so far, folded away; a done side task is one line until opened. Nothing saved; the content is the story's own.
// `?journal613b=old`: the journal as JOURNAL-613 left it (list and page).
export const JOURNAL613B = JOURNAL613 && (typeof location === 'undefined' || !/[?&]journal613b=old\b/.test(location.search));

// the sections in the new order: { cur, side, past }. A chapter is known by its tag; chapters 17 and 18 come from the
// epilogue untagged, so a section titled "17. …" is a chapter too (and from the council's opening on, the latest of
// them is the one being played, not the epilogue). Side tasks: the open ones first, then the done ones, each in the
// story's order. Earlier chapters: latest first.
export function journalGroups(all = [], num = () => 0) {
  const ch = [], side = [];
  for (const s of all || []) {
    if (!s) continue;
    const m = /^(\d+)\.\s/.exec(s.title || '');
    if (s.chapter || m) ch.push({ ...s, cur: !!s.cur, n: (s.chapter && num(s.chapter)) || (m ? +m[1] : 0) });
    else if (s.lines?.length) side.push(s);
  }
  let c = ch.findIndex((s) => s.cur);
  if (c >= 0 && ch[c].chapter === 'home' && ch.slice(c + 1).some((s) => !s.chapter)) c = ch.length - 1;
  if (c < 0) c = ch.length - 1;
  const cur = ch[c] ? { ...ch[c], cur: true } : null;
  const past = ch.filter((s, k) => k !== c && s.lines?.length).map((s) => ({ ...s, cur: false })).reverse();
  return { cur, side: [...side.filter((s) => !finished(s)), ...side.filter((s) => finished(s))], past };
}

// JOURNAL-613b, the owner's rule K: optional tasks are "extra, the game's secret": not in the journal (no side task, no
// optional part in Now, no optional line in a story so far), not the objective panel's "Next:", not the journal's Hint.
// The optional parts of a chapter's goal (their words say "Optional:") and the chapters' lines about them:
export const OPTIONAL_SUBS = ['c2_sub_free', 'pr_obj_stones', 'pr_obj_tim', 'df_sub'];   // (letting the mills turn again; the warm stones; Baldino's harness)
export const OPTIONAL_LINES = new Set(['c2_j_free', 'pr_j_tim', 'pr_j_stones']);
const tpl = (k) => new RegExp('^' + String(t(k)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\{\w+\\\}/g, '.*?') + '$');
// an objective's optional rows marked `any opt` (the HUD gives an .any row no "Next:"), or dropped (`drop`: the Hint's
// reading). ?journal613b=old: the objective as it was.
export function markOptional(html, drop = false) {
  if (!html || !JOURNAL613B) return html;
  const res = OPTIONAL_SUBS.map(tpl);
  return html.replace(/<span class="s([^"]*)">([\s\S]*?)<\/span>/g, (m, cls, body) => {
    const txt = body.replace(/<[^>]*>/g, '').replace(/^[\s◆•·-]+/, '').trim();
    if (!res.some((r) => r.test(txt))) return m;
    return drop ? '' : `<span class="s${cls} any opt">${body}</span>`;
  });
}
