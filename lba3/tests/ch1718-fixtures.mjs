// CH1718-POLISH (docs/world-polish/CH1718-AUDIT.he.md): the story states chapters 17-18 are toured in, written as
// campaign fixtures (tests/fixtures/campaign/staged-<name>.save.json) so the shared tools take them by SAVE=<name>
// (stuck-sweep, ch1718-scan, ch1718-polish). STAGED, not played: the last played fixture (new-15-last, the core's last
// act) with the ending's flags and each state's chapter 17-18 flags set over it (the flag sets are tests/ch18trial.mjs's
// BASE, cut back per state), Twinsen on Principal Island's ferry landing. No browser. Run: node tests/ch1718-fixtures.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures/campaign');
const src = JSON.parse(fs.readFileSync(path.join(DIR, 'new-15-last.save.json'), 'utf8'));
const kv = src.origins.flatMap((o) => o.localStorage).find((e) => e.name === 'lba3_save_v1');
const base = JSON.parse(kv.value);
const END = { chapter: 16, chapterKey: 'home', c3_turned: true, c3_done: true, c3_veskHelped: false, ep_dinner: true, ep_free: true };
const ARRIVE = { c17_flare: true, c17_morning: true, c17_letter: true, c17_arrived: true };
const OPEN = { ...ARRIVE, c17_council_open: true, c17_cat: 1, c17_heat: 1 };
const HEAT = { c17_h1: true, c17_hv: 2, c17_h3: true, c17_heat: 4, c17_heat_done: true, c17_heat_told: true };
const MID = { ...OPEN, ...HEAT, c17_wl_intro: true, c17_wl_t: 1, c17_cat: 4, c17_ev_mw: true, c17_ev_card: true, c17_ev_bk: 7, c17_ev_halfA: true, c17_ev_halfB: true, c17_ev_route: 'order', p68_hq_open: true };
const DONE = { ...MID, c17_cat: 6, c17_wl_t: 13, c17_wl_done: true, c17_wl_by: 'isolt', c17_st_heard: true, c17_st_pick: 'a', c17_st_done: true, c17_ev_press: true, c17_ev_solved: true, c17_ev_file: true, c17_done: true };
const HEARD = { c18_on: true, c18_open: true, c18_t: 7, c18_drill: 'guard', c18_paid: 'zoe', c18_file: 'all' };
const after = (plea, verdict, more = {}) => ({ ...DONE, ...HEARD, c18_plea: plea, c18_verdict: verdict, c18_done: true, c18_fest: true, c18_card: true, ...more });
export const STATES = {
  'c17-arrive': ARRIVE,                                   // off the ferry, the hall not entered
  'c17-open': OPEN,                                       // the council has opened: both threads at their first step
  'c17-mid': MID,                                         // the row warm, the list begun, both key halves, the gate open
  'c17-done': DONE,                                       // "Tomorrow we hear him."
  'c18-morning': { ...DONE, c18_on: true },               // the hearing's morning, Jory asleep, Vesk left to the guards
  // (Jory woke: only in the expanded campaign, story/ch17restore.js joryOn; the played fixture is the base campaign's, so
  //  these two are staged as the expanded one's, exp_base off, as tests/ch18trial.mjs stages wk_awake over a new game)
  'c18-morning-jory': { ...DONE, c17_wl_t: 7, c17_wl_by: 'jory', c18_on: true, wk_awake: true, c3_veskHelped: true, exp_base: false },
  'c18-heard': { ...DONE, ...HEARD },                     // three testimonies heard, no last word yet
  'c18-heard-jory': { ...DONE, c17_wl_t: 7, c17_wl_by: 'jory', ...HEARD, c18_drill: 'vesk', c18_paid: 'jory', wk_awake: true, c3_veskHelped: true, exp_base: false },
  'c18-repair': after('repair', 'repair', { ep_vcell: true }),
  'c18-prison': after('accuse', 'prison'),
  'c18-partial': after('defend', 'partial'),
  'c18-prison-new': { ...after('accuse', 'prison'), c18_fest: false, c18_card: false },   // the verdict given, the celebration not yet seen
};
for (const [name, add] of Object.entries(STATES)) {
  const s = structuredClone(base);
  for (const k of Object.keys(s.flags)) if (/^(c17_|c18_|p68_)/.test(k) || k === 'wk_awake' || k === 'ep_vcell') delete s.flags[k];
  Object.assign(s.flags, END, add);
  s.room = 'p68'; s.hero.x = 5194; s.hero.z = -2325; s.hero.hp = 5; delete s.at;
  const out = structuredClone(src);
  out.staged = 'tests/ch1718-fixtures.mjs: flags set over new-15-last, not played';
  for (const o of out.origins) o.localStorage = o.localStorage.filter((e) => e.name !== 'lba3.loadTimes').map((e) => (e.name === 'lba3_save_v1' ? { name: e.name, value: JSON.stringify(s) } : e));
  fs.writeFileSync(path.join(DIR, `staged-${name}.save.json`), JSON.stringify(out));
  console.log('wrote', `staged-${name}.save.json`, Object.keys(add).length, 'flags');
}
