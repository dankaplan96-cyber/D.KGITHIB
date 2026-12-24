// FLOW-613 (the owner's design, docs/lba-maturity/QUEST-GUIDANCE.he.md; docs/lba-maturity/FLOW-613.md): the notebook's
// one Hint button, and the rules for when help is shown.
//
//   - Opening the journal shows only what Twinsen knows. Its "Now" block has one button, Hint. The first press gives a
//     direction (what the open thread is about), the second a place or a thing (where to look), and only a marked
//     "Show solution" gives the exact action. Any press can be the last: close the journal and try.
//   - A place asked for (the second press) is marked: a star on the maps, and for a thing in the scene the world's own
//     highlight (the opening's gold marker). Nothing else is marked by request; the destination stars the chapters
//     already draw stay as they are (OBJ-613, approved).
//   - Time alone is never read as being stuck. Only evidence is: the same thing tried again and again (a hand on it, a
//     ball thrown at it) with nothing changing. Then, once for that step, a toast offers the journal's hint; it never
//     gives the hint itself, and it waits out menus, talks, scenes and fights.
//   - Nothing is saved. The hint follows the step: when the step changes (its flags), the hint starts again from the top.
//
// Where the hint comes from: the current chapter's hint() (base.js: null), which returns
//   { id, dir, place, sol, mark, lit }
//   id     a stable name for the step (a new id = a new hint, from the first press)
//   dir    a line: a text key, or [key, vars]; place: a line (or places: a list of lines); sol: a line, or null (no
//          solution tier)
//   mark   { x, z, label? }: what the second press marks on the maps (optional)
//   lit    true: the step's thing has an in-world highlight the second press turns on (the chapter reads lit(id))
// With no hint() of its own, a generic one: the open step of the objective, then the objective's star, and the stuck
// player's line a chapter's nudge() holds for this moment (base.js), as the solution.
// ?flow613=old: no Hint button, no offer; everything as before.
import { t } from './i18n.js';
import './text/flow613.js';

export const FLOW613 = typeof location === 'undefined' || !/[?&]flow613=old\b/.test(location.search);
// (wave 2, chapters 3-4: the lift's and the wind-pump's stars on the place, not each thing; the bench's dial row not ticked
//  by the right setting; their Hints. Off with ?flow613b=old, or with everything under ?flow613=old)
// (wave 1b, the owner's answers of 10.12: the opening's other steps marked only when asked, the bucket under the garden
//  tap turned to the door, a harbour hand carrying a coil of rope to the quay, and no arrow or panel on a timer.
//  ?flow613a=old, or everything under ?flow613=old)
export const FLOW613A = FLOW613 && (typeof location === 'undefined' || !/[?&]flow613a=old\b/.test(location.search));
export const FLOW613B = FLOW613 && (typeof location === 'undefined' || !/[?&]flow613b=old\b/.test(location.search));
// (wave 3, chapters 5-8: their timed nudges no longer toast after a time alone; ?flow613c=old)
// (waves 4-5, chapters 9-16 the same, the core fight's three instructions kept; ?flow613d=old)
export const FLOW613D = FLOW613 && (typeof location === 'undefined' || !/[?&]flow613d=old\b/.test(location.search));
export const FLOW613C = FLOW613 && (typeof location === 'undefined' || !/[?&]flow613c=old\b/.test(location.search));
// A chapter's timed nudge (base.js nudge()) under the design: 'quiet' = no toast, its line stays the Hint's solution
// while its stuck condition holds; 'offer' = at its time the one offer instead of the line (none use it now: the owner,
// 10.12, "nothing on a timer; help on request or after 3 tries": a tree rocked, a dry lever, a relay in the wrong
// bracket count as tries through Story.ballHit / interact like anything else). null = as before (key tips, the core
// fight's instructions)
const NUDGE_C = { quiet: ['c5_gauges', 'c5_route', 'c5_hatch1', 'c5_hatch2', 'c7_steam', 'c7_ice', 'c7r_watch', 'c7r_arrow', 'c8gap', 'c6prop', 'c8pump'], offer: [] };
// chapters 9-16: 10 the dam's bleed wheels; 11 Ballastra's latch, bypass and pawl; 12-13 the House's book and bands, the
// Cradles' card and bell; 14 the valve room's needles; 15 the shell's knock and mirror, a red relay lamp, the deep room's
// drain. Kept as they were: the core fight's pylons / bleed / coil and the allies' feeds at the deck ring (fd0..; P258:
// said in the fight, no time for the journal), the well's lid kick and the ball's key tips (keys, not answers)
const NUDGE_D = { quiet: ['og_bleed', 'latch', 'bypass', 'pawl', 'bh_turn', 'bh_bands', 'wk_card', 'wk_bell', 'c10_valves2', 'c10_valves3', 'sh_knock', 'sh_mirror', 'c3drain', 'rl_red'], offer: [] };
// (the owner, 10.12, of the timed tips left: "take them off, except the fight": the well's lid kick, the harbour bell's
//  ball tip and well 71's ball tip no longer toast; each stays the Hint's solution while it holds. ?flow613e=old)
export const FLOW613E = FLOW613 && (typeof location === 'undefined' || !/[?&]flow613e=old\b/.test(location.search));
// (FLOW-613 wave 6, the per-task Hints of chapters 8, 9, 11 and 14, one for each open task, and Ballastra's latch stars on
//  their gates: checked in the browser (tests/flow613.mjs F1-F15, automated runtime only), so on by default with wave 5;
//  ?flow613f=old turns them off (the chapters' hints as before), as does ?flow613e=old)
export const FLOW613F = FLOW613E && (typeof location === 'undefined' || !/[?&]flow613f=old\b/.test(location.search));
// (FLOW-613 wave 7, FLOW-1512, the owner's goal of 15.12: chapters 3-16 as clear as 1-2. The late chapters' mechanical
//  steps that fell to the generic hint with no solution (rule G: no room or device where the hint is empty) get their own
//  three tiers: chapter 8's culvert cock, chapter 15's cooling, knocker and galleries, chapter 16's last act; and
//  the last act's lock and cock show the knocks they wait out (rule A: the cue seen, not only heard). ?flow1512=old)
// FIGHT-1812 (PLAY-1812, the local agent's play of the new fights: "Stuck? The journal has a hint" popped up after a
// won fight): hits in a fight are not "the same thing tried again"; an offer earned in one is dropped. ?fight1812=old
const FIGHT1812 = typeof location === 'undefined' || !/[?&]fight1812=old\b/.test(location.search);
// GOES-2312 (the whole-game tester, 23.12: "Stuck? The journal has a hint" at the very moment of success): a goal that moved,
// or its count (2/3), starts the tries again, and the offer waits two seconds for the last try's effect. ?goes=old
const GOES2312 = typeof location === 'undefined' || !/[?&]goes=old\b/.test(location.search);
export const FLOW1512 = FLOW613 && (typeof location === 'undefined' || !/[?&]flow1512=old\b/.test(location.search));
// (FLOW-613 wave 8, FLOW-1612, the same goal: the steps of chapters 7, 9, 10, 12 and 13 still on the generic hint get their
//  own three tiers (one id per step, kept while a counter in the objective climbs: the bleeds, the warmth); chapter 15's
//  shaft no longer lists the crew's optional test receiver (rule K), and its deep room lists the valves the Hint names.
//  ?flow1612=old)
export const FLOW1612 = FLOW613 && (typeof location === 'undefined' || !/[?&]flow1612=old\b/.test(location.search));
const NUDGE_E = ['lid', 'bell', 'w71ball'];
export function nudgePolicy(id) {
  if (FLOW613E && NUDGE_E.includes(id)) return 'quiet';
  if (FLOW613C) { if (NUDGE_C.offer.includes(id)) return 'offer'; if (NUDGE_C.quiet.includes(id)) return 'quiet'; }
  if (FLOW613D) { if (NUDGE_D.offer.includes(id)) return 'offer'; if (NUDGE_D.quiet.includes(id)) return 'quiet'; }
  return null;
}
const TRIES = 3;      // the same thing tried this many times with the step unchanged: the offer
// (wave 6, the owner's 11.12: a chapter's parallel tasks each get their own Hint; pickRow() chooses which one the journal
//  helps with. A row is { key, id, dir, place|places, sol, mark, rooms?, at?, atRoom? }: key the task (stable while it is
//  open), id its step (a new id: its hint from the top), rooms the rooms (or regions) where he is at that task, at the
//  task's place outdoors (atRoom: the room `at` is in, default the open air). Under ?flow613e=old the chapters ask for no
//  rows: their hints are as before)
// the lamp rooms' dial words (chapter 3's and 14's dials: 0 sun, 1 wave, 2 star), for their Hints
export const DIAL_WORDS = ['h613_c10_sym0', 'h613_c10_sym1', 'h613_c10_sym2'];
const NEAR = 18;     // m from a task's place: he is at that task

const line = (l) => (l == null ? '' : Array.isArray(l) ? t(l[0], l[1]) : t(l));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// the text of an objective's headline and its first open step (the HUD reads them the same way)
function objParts(html) {
  if (!html) return { goal: '', step: '' };
  const strip = (s) => s.replace(/<[^>]*>/g, '').replace(/^[\s◆•·-]+/, '').trim();
  const goal = strip((html.match(/<b>([\s\S]*?)<\/b>/) || [])[1] || '');
  const spans = [...html.matchAll(/<span class="s( [^"]*)?">([\s\S]*?)<\/span>/g)];
  const open = spans.find((m) => !/\bok\b/.test(m[1] || ''));
  return { goal, step: open ? strip(open[2]) : '' };
}

// (the block's look, beside the journal's own buttons: css/style.css .inv-more; added once, here, with the feature)
let styled = false;
function addStyle() {
  if (styled || typeof document === 'undefined') return;
  styled = true;
  const st = document.createElement('style');
  st.textContent = `.h613 { margin-top: 6px; }
.h613 ul { margin: 0 0 6px; padding: 0; list-style: none; font-size: 14px; line-height: 1.4; }
.h613 li { padding-inline-start: 14px; position: relative; color: #e8eef6; }
.h613 li::before { content: '?'; position: absolute; inset-inline-start: 0; color: var(--accent, #ffcf4a); font-weight: 800; }
.h613 li.h3::before { content: '!'; }
.h613 li.h0 { padding-inline-start: 0; color: #c9d4e2; font-size: 13px; }
.h613 li.h0::before { content: none; }
.h613 li.hm { color: var(--accent, #ffcf4a); }
.h613-btn { padding: 4px 12px; border-radius: 0; border: 1px solid rgba(255, 255, 255, 0.85); background: rgba(0, 0, 0, 0.6); color: #fff; font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; text-shadow: 1px 1px 0 #000; }
@media (pointer: coarse) { .h613-btn { min-height: 34px; } }   /* (HUD-2412: a finger's size) */
.h613-btn:hover, .h613-btn:focus-visible { background: rgba(255, 255, 255, 0.16); outline: none; }
.h613-btn.h613-sol { border-style: dashed; border-color: #ffb36b; color: #ffd9a8; }
.h613-btn kbd { margin-inline-start: 6px; }
body.big-text .h613 ul { font-size: 16px; }`;
  document.head.appendChild(st);
}

export class Hints {
  constructor(story) {
    this.story = story; this.game = story.game;
    this.id = null; this.lv = 0; this.tries = new Map(); this.offered = new Set(); this.live = new Map(); this.pendingOffer = false;
    this.rowSel = new Map(); this.rowStick = new Set(); this.rowLv = new Map();   // (wave 6: nothing saved)
  }
  // ---------------------------------------------------------------- wave 6: parallel tasks, one Hint each
  // Which open task the Hint is about: one he picked or asked about (held until it is done or he picks another); else
  // the one whose room he is in or whose place he is near (remembered: the last he was at); else the nearest place in
  // the same space; else the chapter's own choice (fallback, a key); else the first. The hint carries the task's name
  // (task) and how many are open (alts), for the journal's "Other task" button. (wave 6f: lead, a key: the task the
  // headline names first, chosen before the nearest far-off one while he is at none, so the Hint and the headline agree)
  pickRow(group, rows, fallback = null, lead = null) {
    rows = (rows || []).filter(Boolean);
    if (!rows.length) return null;
    const g = this.game, h = g.hero?.pos, room = g.room?.id ?? null, keys = rows.map((r) => r.key);
    let sel = this.rowSel.get(group);
    if (sel != null && !keys.includes(sel)) { sel = null; this.rowSel.delete(group); this.rowStick.delete(group); }
    if (!this.rowStick.has(group)) {
      const dist = (r) => (r.at && h && (r.atRoom ?? null) === room ? Math.hypot(r.at.x - h.x, r.at.z - h.z) : Infinity);
      let here = rows.find((r) => r.rooms?.includes(room));
      if (!here) { const n = rows.reduce((b, r) => (dist(r) < dist(b) ? r : b), rows[0]); if (dist(n) < NEAR) here = n; }
      if (here) { sel = here.key; this.rowSel.set(group, sel); }
      if (sel == null && lead != null && keys.includes(lead)) sel = lead;
      if (sel == null) {
        const n = rows.reduce((b, r) => (dist(r) < dist(b) ? r : b), rows[0]);
        sel = Number.isFinite(dist(n)) ? n.key : keys.includes(fallback) ? fallback : keys[0];
      }
    }
    const row = rows.find((r) => r.key === sel) || rows[0];
    return { ...row, group, task: row.task ?? null, alts: rows.length, keys };
  }
  get on() { return FLOW613; }
  // ---------------------------------------------------------------- the current hint
  // (the chapter's own, a side step's (SPELLS-613's), else the generic one)
  current() {
    const s = this.story;
    let h = null;
    try { h = s.sp613?.hint?.() || s.cur?.hint?.() || null; } catch (e) { h = null; }
    return h || this.generic();
  }
  generic() {
    const s = this.story, g = this.game, html = s.objective?.() || '';
    const { goal, step } = objParts(html);
    if (!goal && !step) return null;
    const star = (s.markers?.() || []).find((m) => m.kind === 'star' && !m.way && !m.quiet);   // (a quiet star is not on the map)
    const n = this.nudgeLine();
    const mapKey = g.hud?.key?.('map') ?? 'M';
    return {
      id: 'gen:' + goal + '|' + step,
      dir: step ? ['h613_gen_dir', { step }] : ['h613_gen_goal', { goal }],
      place: star ? ['h613_gen_star', { k: mapKey }] : 'h613_gen_ask',
      sol: n,
      mark: null,
    };
  }
  // a chapter's nudge (base.js) whose stuck condition holds right now: its line, for the generic hint's solution
  nudgeLive(id, key, vars) { this.live.set(id, { key, vars, at: this.game.time ?? 0 }); }
  nudgeLine() {
    const now = this.game.time ?? 0;
    let best = null;
    // (read in the journal, the game stands still: the lines live at its last frame of play stay live)
    const paused = this.game.state !== 'play';
    const own = this.story.cur?.hintNudges || [];   // (a chapter's own hint gives these lines: not borrowed for another step)
    for (const [id, v] of this.live) { if (!paused && now - v.at > 0.6) { this.live.delete(id); continue; } if (!own.includes(id)) best = v; }
    if (!best) return null;
    // (a key named by kref in the line reads as the key's name in the notebook)
    const vars = best.vars ? Object.fromEntries(Object.entries(best.vars).map(([k, v]) => [k, String(v)])) : undefined;
    return [best.key, vars];
  }
  // the hint for this moment, its level reset when the step changed
  sync() {
    const h = this.current();
    const id = h?.id ?? null;
    if (id !== this.id) {
      if (this.h?.group && this.id != null) this.rowLv.set(this.id, this.lv);   // (wave 6: back to a task, its hint where he left it)
      this.id = id; this.lv = h?.group ? this.rowLv.get(id) || 0 : 0; this.tries.clear(); this.pendingOffer = false;
    }
    this.h = h;
    return h;
  }
  // the level asked for on this step: 0 nothing, 1 direction, 2 place, 3 solution
  level(id) { return id === this.id ? this.lv : 0; }
  // the step's in-world highlight, asked for (the second press, or a person asked again: ask())
  lit(id) { return FLOW613 && id === this.id && this.lv >= 2; }
  // a person nearby asked again: the same as the notebook's next press, up to the place (never the solution)
  ask(id, to = 2) { if (!FLOW613) return; this.sync(); if (id === this.id) this.lv = Math.max(this.lv, to); }
  // ---------------------------------------------------------------- the journal's block (inventory.js)
  press(what = 'next') {
    if (!FLOW613) return false;
    const h = this.sync();
    if (!h) return false;
    const max = h.sol ? 3 : h.place || h.places ? 2 : 1;
    if (what === 'row') {   // (wave 6: the next open task, held until it is done or he picks again)
      if (!h.group || !(h.alts > 1)) return false;
      const k = h.keys[(h.keys.indexOf(h.key) + 1) % h.keys.length];
      this.rowSel.set(h.group, k); this.rowStick.add(h.group);
      this.sync(); this.game.updateObjective?.();
      return true;
    }
    if (what === 'sol') { if (!h.sol) return false; this.lv = 3; }
    else { if (this.lv >= Math.min(2, max)) return false; this.lv++; }
    if (h.group) { this.rowSel.set(h.group, h.key); this.rowStick.add(h.group); }   // (asked: this task's hint stays while he walks)
    this.game.updateObjective?.();
    return true;
  }
  html(kb = '') {
    if (!FLOW613) return '';
    addStyle();
    const h = this.sync();
    if (!h) return '';
    const out = [];
    if (h.group && h.alts > 1 && h.task) out.push(`<li class="h0">${esc(t('h613_task', { task: line(h.task), n: h.alts }))}</li>`);   // (wave 6: which task)
    if (this.lv >= 1) out.push(`<li class="h1">${esc(line(h.dir))}</li>`);
    if (this.lv >= 2) for (const p of h.places || (h.place ? [h.place] : [])) out.push(`<li class="h2">${esc(line(p))}</li>`);
    if (this.lv >= 2 && h.mark) out.push(`<li class="h2 hm">${esc(t('h613_marked'))}</li>`);
    if (this.lv >= 3 && h.sol) out.push(`<li class="h3">${esc(line(h.sol))}</li>`);
    const max = h.sol ? 3 : h.place || h.places ? 2 : 1;
    let btn = '';
    if (this.lv < Math.min(2, max)) btn = `<button type="button" class="h613-btn" data-h613="next">${esc(t(this.lv ? 'h613_more' : 'h613_btn'))}${kb}</button>`;
    else if (this.lv < 3 && h.sol) btn = `<button type="button" class="h613-btn h613-sol" data-h613="sol">${esc(t('h613_sol'))}</button>`;
    if (h.group && h.alts > 1) btn += `${btn ? ' ' : ''}<button type="button" class="h613-btn h613-row" data-h613="row">${esc(t('h613_other'))}${this.lv >= max ? kb : ''}</button>`;   // (wave 6)
    return `<div class="h613">${out.length ? `<ul>${out.join('')}</ul>` : ''}${btn}</div>`;
  }
  // the keyboard / pad's press in the journal: the next hint, or the solution when only it is left
  // (wave 6: this task's hint all shown and other tasks open: the key goes on to the next task)
  key() {
    if (!FLOW613) return false;
    const h = this.sync(); if (!h) return false;
    const max = h.sol ? 3 : h.place || h.places ? 2 : 1;
    if (this.lv >= max && h.group && h.alts > 1) return this.press('row');
    return this.press(this.lv >= 2 && h.sol ? 'sol' : 'next');
  }
  // ---------------------------------------------------------------- the map's mark, by request only
  markers() {
    // (the step done since: its mark goes at once, not at the next re-read; the generic hint reads the story's markers,
    //  which ask here again: once only)
    if (FLOW613 && this.lv >= 2 && !this._inSync) { this._inSync = true; try { this.sync(); } finally { this._inSync = false; } }
    if (!FLOW613 || this.lv < 2 || !this.h?.mark) return [];
    const m = this.h.mark;
    return Number.isFinite(m.x) && Number.isFinite(m.z) ? [{ x: m.x, z: m.z, kind: 'star', color: '#ffcf4a', r: 6, edge: true, asked: true, ...(m.label ? { label: t(m.label) } : {}) }] : [];
  }
  // a nudge whose stuck condition is evidence (base.js, nudgePolicy 'offer'): the one offer, as three tries would
  offer() { if (!FLOW613) return; this.sync(); if (this.id && !this.offered.has(this.id) && this.lv === 0) this.pendingOffer = true; }
  // ---------------------------------------------------------------- evidence: the same thing tried again and again
  // (Story.interact / ballHit call it with the thing's identity; nothing for a talk: asking a person again is help)
  tried(key) {
    if (!FLOW613 || key == null) return;
    if (FIGHT1812 && this.game.inFight?.()) return;
    this.sync();
    if (GOES2312) { const s = this.stand(); if (s !== this.stood) { this.stood = s; this.tries.clear(); this.pendingOffer = false; } }
    const n = (this.tries.get(key) || 0) + 1;
    this.tries.set(key, n);
    if (n >= TRIES && this.id && !this.offered.has(this.id) && this.lv === 0) { this.pendingOffer = true; this.offerIn = 2; }
  }
  // what the goal says now, its counts too: anything that moves it is no sign of being stuck
  stand() { try { return this.story.objective() || ''; } catch { return ''; } }
  update(dt = 0) {
    if (!FLOW613) return;
    // (a nudge's line goes stale in play once its condition stops holding: the journal then has none to show)
    if (this.live.size && this.game.state === 'play') { const now = this.game.time ?? 0; for (const [id, v] of this.live) if (now - v.at > 0.6) this.live.delete(id); }
    // (the step is read again a few times a second while a mark or an offer hangs on it: a step done drops both)
    if ((this.lv >= 2 || this.pendingOffer) && (this.syncT = (this.syncT || 0) - dt) <= 0) { this.syncT = 0.4; this.sync(); }
    if (!this.pendingOffer) return;
    const g = this.game;
    // (it waits out the dialogue box, menus, scenes and fights; the step changed meanwhile: sync() dropped it)
    if (FIGHT1812 && g.inFight?.()) { this.pendingOffer = false; return; }
    if (g.state !== 'play' || g.cine || g.trans || g.inFight?.()) return;
    this.sync();
    if (GOES2312 && this.pendingOffer && this.offerIn > 0) { this.offerIn -= dt; return; }   // (the third try may be the one that works: its effect first)
    if (GOES2312 && this.pendingOffer && this.stood != null && this.stand() !== this.stood) { this.pendingOffer = false; this.tries.clear(); return; }
    if (!this.pendingOffer || !this.id) return;
    this.pendingOffer = false;
    this.offered.add(this.id);
    g.hud?.toast?.('h613_offer', { k: g.input?.lastDevice === 'pad' ? (g.hud.kref?.('inventory') ?? '') : 'J' }, 4200);
  }
}
// a thing's identity for tried(): its kind and where it stands (a 1.5 m grid)
export function thingKey(it) {
  if (!it) return null;
  const p = it.pos || it.at || it;
  const x = Number.isFinite(p?.x) ? Math.round(p.x / 1.5) : '', z = Number.isFinite(p?.z) ? Math.round(p.z / 1.5) : '';
  return (it.kind || it.id || 'thing') + ':' + (it.id ?? it.spot?.id ?? '') + ':' + x + ',' + z;
}
export function ballKey(p) { return p ? 'ball:' + Math.round(p.x / 1.5) + ',' + Math.round(p.z / 1.5) : null; }
