// CH17-EVIDENCE (docs/lba-maturity/CH17-EVIDENCE.md; CH17-30-PLAN.he.md chapter 17, B "evidence": the HQ chain moves here):
// thread B after the council, to the chapter's end. Owned by ch17entry.js (the epilogue asks it); `?ch1718=old` and
// `?principal68=old`: none of it (no flag below is read or written). The things it is played with: evidence17.js.
//
//   1  THE CATALOGUE (the Library). Merrow: FunFrock wrote in three books; look under F (c17_ev_mw). The catalogue names
//      them and where they stand (c17_ev_card). Each book: a slip of paper sticking out, FunFrock's note in its margin
//      (c17_ev_bk: bit 1 tides, 2 stones, 4 locks; any order, the catalogue first or not). The third note read: a survey,
//      a press with a two-part key, a small B: Brannoc's mark (HQ-613's gate line names it too).
//   2  BRANNOC. Told what is behind the press (a survey; the council needs it to hear Vesk fairly), he cuts the officer's
//      half (c17_ev_halfA) and says where the guard's half is and how it can be had. RECONCILING HQ-613: one locksmith,
//      one shop, one gate. On a save where the gate is not open and he has not given its key, he gives the gate's key in
//      the same talk (HQ-613's own flags: p68_hq_told, p68_hq_filed, p68_hq_key), so the gate unlocks as HQ-613 built it.
//      A save that already opened the gate (p68_hq_open) or holds its key gets only the half. Without the families'
//      chapter-8 story (p68_told, HQ-613's precondition) it works all the same.
//   3  TULL'S HALF (c17_ev_halfB), two ways, one flag: (a) the joint council's signed order (Amaru at the table:
//      c17_ev_order), given to Tull, who has waited twelve years for one; (b) Discreet, from the nail on the east side of
//      his sentry box: in any other mode he hears it (a line, and the Discreet tip once: c17_ev_heard), no harm done.
//      c17_ev_route: 'order' | 'sneak'.
//   4  THE PRESS (HQ-613's guardroom, behind the gate). Both halves unlock it (c17_ev_press): three taps over three gauges.
//      Each tap turns shut → half → full → shut (c17_ev_taps: left + 3 middle + 9 right). The outer gauges read their own
//      tap; the middle gauge reads all three added. Right: every needle in its green band (left 1, middle 2, right 1:
//      the outer taps at half, the middle shut). Past 2 on the middle gauge the press's safety lifts, a hiss, and all
//      three taps spin back to shut (the reset; c17_ev_blew: the line once). Right, once (c17_ev_solved): heat goes down
//      the old headquarters' line to the Library (Merrow notices), and the drawer slides out: the survey file
//      (c17_ev_file), read: what FunFrock knew twelve years ago, and the first half of Vesk's figures.
//   5  THE COUNCIL. Back in the hall with the file: if the restore thread is done (the heat, c17_heat_done, after Mira's
//      word; the water list, c17_wl_done; the market stall, c17_st_done: CH17-RESTORE, ch17restore.js) the end scene
//      plays: the file on the table, "Tomorrow we hear him." (c17_done, set at its last line). If not, Amaru names what is
//      left in one line, once per walk in (ch17restore.js leftKey; the heat alone: his old line); nobody is held. A save
//      already at c17_done stays done.
// c17_cat mirrors the step (1–6) as CH17-COUNCIL began it. Every change saves; a save at any step loads to it (the look
// from the flags at once). Nothing is timed. Chapter 18 starts from c17_done (not built).
import { P68 } from '../principal68.js';
import { CH1718 } from '../ch1718.js';
import { HQ613 } from '../hq613.js';
import { FLOW613 } from '../hint613.js';
import { PRESS_GOAL } from '../evidence17.js';
import '../text/ch17evidence.js';

const HALL = 'p68_embassy', LIB = 'p68_library', SHOP = 'p68_lock', HQ = 'p68_hq';
const BOOKS = { tides: 1, stones: 2, locks: 4 };
const END_LINES = [['hero', 'c17_ev_end1'], ['councilB', 'c17_ev_end2'], ['mira', 'c17_ev_end3'], ['c17_mayor', 'c17_ev_end4'], ['c17_esmer', 'c17_ev_end5'], ['chair', 'c17_ev_end6']];
const decode = (v) => { const n = Number.isFinite(v) ? v : 0; return [n % 3, Math.floor(n / 3) % 3, Math.floor(n / 9) % 3]; };
const encode = (t) => t[0] + t[1] * 3 + t[2] * 9;
const readings = (t) => [t[0], t[0] + t[1] + t[2], t[2]];

export class Ch17Evidence {
  constructor(c17) { this.c17 = c17; this.epi = c17.epi; this.game = c17.game; this.story = c17.story; this._busy = false; this._blow = 0; }
  get f() { return this.game.flags; }
  // the thread is open: the council has sent him (c17_cat set with it)
  on() { return CH1718 && P68 && this.c17.on() && !!this.f.c17_council_open && !!this.f.c17_cat; }
  built(id) { return this.game.regions?.built?.(id) || null; }
  get R() { return this.built('p68')?.p68 || null; }
  get done() { return !!this.f.c17_done; }
  room() { return this.game.room?.id || null; }
  able() { const b = this.game.hero.body; return !b || b === 'twinsen'; }
  books() { return (this.f.c17_ev_bk | 0) & 7; }
  nBooks() { const b = this.books(); return (b & 1) + ((b >> 1) & 1) + ((b >> 2) & 1); }
  taps() { return decode(this.f.c17_ev_taps); }
  // the step: 1 the catalogue, 2 Brannoc, 3 Tull's half, 4 the press, 5 the council, 6 done
  stepOf() {
    const f = this.f;
    if (f.c17_done) return 6;
    if (f.c17_ev_file) return 5;
    if (f.c17_ev_halfA && f.c17_ev_halfB) return 4;
    if (f.c17_ev_halfA) return 3;
    if (this.books() === 7) return 2;
    return 1;
  }
  gateOpen() { return !!this.f.p68_hq_open; }

  // ---------------------------------------------------------------- the look from the flags
  apply(now = false) {
    if (!CH1718 || !P68) return;
    const f = this.f, on = this.on();
    this.R?.hook17?.setVisible(!(on && f.c17_ev_halfB));
    const P = this.built(HQ)?.ev17;
    if (P) {
      let t = this.taps();
      if (readings(t)[1] > 2 && !this._blow) t = [0, 0, 0];   // (a save caught mid-blow: the safety has lifted)
      const open = on && !!f.c17_ev_press;
      P.set({ open, taps: open ? t : [0, 0, 0], read: open ? readings(t) : [0, 0, 0], drawer: on && !!f.c17_ev_solved, file: on ? (!!f.c17_ev_solved && !f.c17_ev_file) : true }, now);   // (the file shows once the press lets the drawer go, not through the shut drawer before)
    }
    this.built(HALL)?.ev17file?.setVisible(on && (!!f.c17_done || !!this._ending));
    this._applied = true;
  }
  applyFlags() {
    this._busy = false; this._blow = 0; this._ending = false; this._hallT = 0; this._hallSaid = false;
    if (this.on() && readings(this.taps())[1] > 2) this.f.c17_ev_taps = 0;
    this.apply(true);
  }
  regionBuilt() { this.apply(true); }
  // after each change: c17_cat follows the step, the look, the objective, the save
  changed(then) {
    const g = this.game;
    this.f.c17_cat = this.stepOf();
    this.apply(); g.updateObjective(); g.save(false);
    then?.();
  }
  say(lines, done) { this.epi.chain(lines, done); }
  give(id, key, then) { this.game.found(id, key, then, { icon: id === 'c17order' ? 'permit' : id === 'c17file' ? 'plan' : 'key' }); }

  // ---------------------------------------------------------------- the things to hand
  interactables(consider, dist) {
    const g = this.game, f = this.f, h = g.hero, here = this.room();
    if (!this.on() || this.done || !this.able() || g.state !== 'play' || this._busy || h.actT > 0) return;
    const n = this.stepOf();
    if (here === LIB) {
      const L = g.room.ev17lib; if (!L) return;
      consider(dist(L.card.x, L.card.z), 1.2, { kind: 'c17e_card', label: 'p_hs_read' });
      for (const b of L.books) consider(dist(b.x, b.z), 0.9, { kind: 'c17e_book', key: b.key, label: 'p_hs_read' });
    }
    if (here === 'p68' && n === 3 && !f.c17_ev_halfB) {
      const k = this.R?.hook17; if (k) consider(dist(k.at.x, k.at.z), 1.1, { kind: 'c17e_hook', label: h.behaviour === 'discreet' ? 'c17_p_quiet' : 'p_take' });
    }
    if (here === HQ) {
      const P = g.room.ev17; if (!P || this._blow) return;
      if (!f.c17_ev_press) consider(dist(P.front.x, P.front.z), 1.4, { kind: 'c17e_press', label: n === 4 ? 'p_kc_unlock' : 'p_look' });
      else if (!f.c17_ev_solved) P.tapAt.forEach((p, i) => consider(dist(p.x, p.z), 0.9, { kind: 'c17e_tap', i, label: 'p_valve' }));
      else if (!f.c17_ev_file) consider(dist(P.drawerAt.x, P.drawerAt.z), 1.2, { kind: 'c17e_file', label: 'p_take' });
    }
  }
  interact(it) {
    if (!/^c17e_/.test(it?.kind || '') || !this.on()) return false;
    const g = this.game, f = this.f, h = g.hero;
    switch (it.kind) {
      case 'c17e_card':
        if (f.c17_ev_card) { this.say([['hero', 'c17_ev_card_again']]); return true; }
        g.audio.play('paper');
        this.say([['narrator', 'c17_ev_card1'], ['narrator', 'c17_ev_card2']], () => { f.c17_ev_card = true; this.changed(); });
        return true;
      case 'c17e_book': {
        const bit = BOOKS[it.key]; if (!bit) return true;
        if (this.books() & bit) { this.say([['hero', 'c17_ev_bk_again']]); return true; }
        g.audio.play('paper');
        this.say([['narrator', 'c17_ev_bk_' + it.key]], () => {
          if (this.books() & bit) return;
          f.c17_ev_bk = this.books() | bit;
          if (this.books() === 7) this.say([['hero', 'c17_ev_tw_bk']], () => this.changed());
          else this.changed();
        });
        return true;
      }
      case 'c17e_hook': {
        const k = this.R?.hook17; if (!k || f.c17_ev_halfB) return true;
        if (h.behaviour === 'discreet') {
          h.actAt(k.at.x, k.at.z, 'use', 1.1, () => {
            f.c17_ev_halfB = true; f.c17_ev_route = 'sneak'; g.audio.play('put', h.pos);
            this.changed(() => this.give('c17halfB', 'it_c17halfB', () => this.say([['hero', 'c17_ev_tw_sneak']])));
          }, 0.55);
          return true;
        }
        // (heard: no harm, a line from the box, and the Discreet tip once)
        h.act?.('use', 0.5, null, 0.3);
        const first = !f.c17_ev_heard; f.c17_ev_heard = true;
        const tull = this.epi.npc('p68_guard');
        const tip = () => { if (first) g.hud.toast('tut_discreet', { k: g.hud.key('b4') }, 4200); g.save(false); };
        if (tull?.present) this.say([['p68_guard', 'c17_ev_gd_hear']], tip); else tip();
        return true;
      }
      case 'c17e_press': {
        const P = g.room?.ev17; if (!P) return true;
        if (this.stepOf() !== 4) { this.say([['hero', 'c17_ev_press_look']]); return true; }
        h.actAt(P.front.x, P.front.z, 'use', 0.9, () => {
          f.c17_ev_press = true; g.audio.play('clunk', h.pos); g.audio.play('door', h.pos);
          this.changed(() => this.say([['hero', 'c17_ev_press_open'], ['hero', 'c17_ev_press_teach']]));
        }, 0.45);
        return true;
      }
      case 'c17e_tap': {
        const P = g.room?.ev17; if (!P || f.c17_ev_solved || this._blow) return true;
        const p = P.tapAt[it.i];
        h.actAt(p.x, p.z, 'use', 0.6, () => {
          const t = this.taps(); t[it.i] = (t[it.i] + 1) % 3;
          f.c17_ev_taps = encode(t); g.audio.play(t[it.i] ? 'valve' : 'valveShut', p);
          const r = readings(t);
          if (r[1] > 2) { this._blow = 0.8; this.apply(); return; }   // (the needle swings into the red; the safety lifts in update)
          if (r.every((v, i) => v === PRESS_GOAL[i])) { this.solve(); return; }
          this.apply(); g.save(false);
        }, 0.3);
        return true;
      }
      case 'c17e_file': {
        const P = g.room?.ev17; if (!P || f.c17_ev_file) return true;
        h.actAt(P.drawerAt.x, P.drawerAt.z, 'pickup', 0.9, () => {
          f.c17_ev_file = true; g.audio.play('paper', h.pos);
          this.changed(() => this.give('c17file', 'it_c17file', () => this.say([['narrator', 'c17_ev_file1'], ['narrator', 'c17_ev_file2'], ['narrator', 'c17_ev_file3'], ['hero', 'c17_ev_tw_file']])));
        }, 0.5);
        return true;
      }
    }
    return false;
  }
  // the safety lifts: a hiss, a puff, all three taps back to shut; the line once
  blow() {
    const g = this.game, f = this.f, P = this.built(HQ)?.ev17;
    this._blow = 0;
    f.c17_ev_taps = 0;
    g.audio.play('steam', P?.gaugeAt[1]); g.audio.play('clang', P?.gaugeAt[1]);
    if (P) { const q = P.gaugeAt[1]; g.particles?.burst(q.x + 0.25 * P.out, q.y + 0.5, q.z, '#f2f2f2', 10, 1.1); }
    this.apply(); g.save(false);
    if (!f.c17_ev_blew) { f.c17_ev_blew = true; this.say([['hero', 'c17_ev_blow']], () => g.save(false)); }
  }
  solve() {
    const g = this.game, f = this.f, P = this.built(HQ)?.ev17;
    if (f.c17_ev_solved) return;
    f.c17_ev_solved = true;
    g.audio.play('clunk', P?.drawerAt); g.audio.play('waterRun', P?.gaugeAt[1]);
    this.changed(() => this.say([['hero', 'c17_ev_solved']]));
  }

  // ---------------------------------------------------------------- update: the safety's timer; the hall
  update(dt) {
    const g = this.game, f = this.f;
    if (!this.on()) return;
    if (!this._applied) this.apply(true);
    if (this._blow > 0 && (this._blow -= dt) <= 0) { this.blow(); return; }
    if (!this.c17.inHall()) { this._hallT = 0; this._hallSaid = false; return; }
    if (this.stepOf() !== 5 || this._busy || this.c17._busy || this.c17.heat._tell || this.c17.rs.busy() || g.state !== 'play' || g.trans || g.cine) return;
    this._hallT = (this._hallT || 0) + dt;
    if (this._hallT < 0.6) return;
    // (CH17-RESTORE: the end needs the whole restore thread: the heat, after Mira's word for it, the list and the stall)
    if (this.c17.rs.complete()) { if (f.c17_heat_told || this._hallT > 8) this.end(); return; }
    if (!this._hallSaid && this.epi.npc('chair')?.present) { this._hallSaid = true; this.say([['chair', this.c17.rs.leftKey()]]); }
  }
  // the chapter's end: Twinsen behind the lectern, the file on the table, six turns; c17_done at the last line
  end() {
    const g = this.game, f = this.f, H = g.hero, sp = this.built(HALL)?.npcSpots?.speaker;
    this._busy = true;
    if (sp) { H.pos.set(sp.x, H.pos.y, sp.z); H.prevPos?.copy?.(H.pos); H.angle = sp.a; H.sync?.(); }
    this.epi.chain(END_LINES, () => {
      f.c17_done = true; this._busy = false; this._ending = false;
      this.changed();
    }, (i) => { if (i === 0) { this._ending = true; g.audio.play('paper'); this.apply(); } });
  }

  // ---------------------------------------------------------------- talk
  // Merrow, Brannoc and Tull (asked first by story/p68.js talkFirst); false: their own lines (#68, HQ-613)
  talkIsland(npc) {
    const id = npc?.def?.id, f = this.f, g = this.game;
    if (!this.on() || !this.able()) return false;
    const n = this.stepOf();
    const c = (lines, done) => { npc.engage?.(); this.say(lines.map((l) => (Array.isArray(l) ? l : [id, l])), () => { npc.release?.(); done?.(); }); return true; };
    switch (id) {
      case 'p68_merrow':
        if (n === 1 && !f.c17_ev_mw) return c([['hero', 'c17_ev_tw_mw'], 'c17_ev_mw1', 'c17_ev_mw2'], () => { f.c17_ev_mw = true; this.changed(); });
        if (n === 1 && !f.c17_ev_card) return c(['c17_ev_mw_again']);
        if (f.c17_ev_solved && !f.c17_ev_mw_warm) return c(['c17_ev_mw_warm'], () => { f.c17_ev_mw_warm = true; g.save(false); });
        return false;
      case 'p68_lock':
        if (n === 2) {
          const gate = HQ613 && !f.p68_hq_open && !f.p68_hq_key;
          return c([['hero', 'c17_ev_tw_lk1'], 'c17_ev_lk1', 'c17_ev_lk2', ['hero', 'c17_ev_tw_lk2'], 'c17_ev_lk3', ...(gate ? ['c17_ev_lk_gate'] : []), 'c17_ev_lk4'], () => {
            if (f.c17_ev_halfA) return;
            f.c17_ev_halfA = true;
            if (gate) { f.p68_hq_told = true; f.p68_hq_filed = true; f.p68_hq_key = true; }   // (HQ-613's own key, so its gate unlocks as built)
            this.changed(() => this.give('c17halfA', 'it_c17halfA', gate ? () => this.game.found('p68_hq_key', 'it_p68_hq_key', () => g.save(false), { icon: 'key' }) : null));
          });
        }
        if (n === 3 || (n === 4 && !f.c17_ev_press)) return c(['c17_ev_lk_again']);
        return false;
      case 'p68_guard':
        if (n === 3 && !f.c17_ev_halfB) {
          if (f.c17_ev_order) return c([['hero', 'c17_ev_tw_order'], 'c17_ev_gd_o1', 'c17_ev_gd_o2', 'c17_ev_gd_o3'], () => {
            if (f.c17_ev_halfB) return;
            f.c17_ev_halfB = true; f.c17_ev_route = 'order';
            this.changed(() => this.give('c17halfB', 'it_c17halfB'));
          });
          return c(['c17_ev_gd1', 'c17_ev_gd2']);
        }
        if (f.c17_ev_route === 'sneak' && !f.c17_ev_gd_after) return c(['c17_ev_gd_after'], () => { f.c17_ev_gd_after = true; g.save(false); });
        return false;
    }
    return false;
  }
  // at the council's table (ch17entry.js talk, the council open): Amaru's order, the heat first, after the end
  talkCouncil(npc) {
    const id = npc?.def?.id, f = this.f;
    if (!this.on() || id !== 'chair') return false;
    const n = this.stepOf();
    if (n === 3 && !f.c17_ev_halfB) {
      if (f.c17_ev_order) { this.say([['chair', 'c17_ev_ch_o_again']]); return true; }
      this.say([['hero', 'c17_ev_tw_ask'], ['chair', 'c17_ev_ch_o1'], ['councilB', 'c17_ev_se_o'], ['c17_mayor', 'c17_ev_my_o']], () => {
        if (f.c17_ev_order) return;
        f.c17_ev_order = true; this.game.audio.play('paper');
        this.changed(() => this.give('c17order', 'it_c17order'));
      });
      return true;
    }
    if (n === 5 && !this.c17.rs.complete()) { this.say([['chair', this.c17.rs.leftKey()]]); return true; }   // (CH17-RESTORE: what is left)
    if (n === 6) { this.say([['chair', 'c17_ev_rt_done']]); return true; }
    return false;
  }

  // ---------------------------------------------------------------- the step, the stars, the journal, the Hint, the pocket
  subKey() {
    const f = this.f, n = this.stepOf();
    switch (n) {
      case 1: return f.c17_ev_card || f.c17_ev_mw || this.books() ? ['c17_obj_ev1b', { n: this.nBooks() }] : ['c17_obj_cat'];
      case 2: return ['c17_obj_ev2'];
      case 3: return [f.c17_ev_order ? 'c17_obj_ev3o' : 'c17_obj_ev3'];
      case 4: return [HQ613 && !this.gateOpen() ? 'c17_obj_ev4g' : !f.c17_ev_press ? 'c17_obj_ev4' : !f.c17_ev_solved ? 'c17_obj_ev4p' : 'c17_obj_ev4f'];
      case 5: return [!f.c17_heat_done ? 'c17_obj_ev5h' : !f.c17_wl_done ? 'c17_obj_ev5l' : !f.c17_st_done ? 'c17_obj_ev5s' : 'c17_obj_ev5'];   // (CH17-RESTORE: the next of the restore first)
      default: return ['c17_obj_ev6'];
    }
  }
  sub(e) {
    if (!this.on()) return e.sub(false, 'c17_obj_cat');
    const [k, p] = this.subKey();
    return e.sub(this.done, k, p);
  }
  // where the stars stand in the room he is in (world points); [] when the thread has none here
  targets() {
    const g = this.game, f = this.f, R = this.R, here = this.room(), n = this.stepOf(), star = (id) => this.epi.starNpc(id);
    if (!this.on() || this.done || !R) return [];
    if (here === LIB) {
      if (n !== 1) return [];
      const L = g.room.ev17lib; if (!L) return [];
      if (!f.c17_ev_mw) return [star('p68_merrow')];
      if (!f.c17_ev_card) return [L.card];
      return L.books.filter((b) => !(this.books() & BOOKS[b.key]));
    }
    if (here === SHOP) return n === 2 ? [star('p68_lock')] : [];
    if (here === HQ) {
      const P = g.room.ev17; if (!P || n !== 4) return [];
      return [!f.c17_ev_press ? P.front : !f.c17_ev_solved ? P.taps[1] : P.drawer];
    }
    if (here === HALL) return n === 3 && !f.c17_ev_halfB && !f.c17_ev_order ? [star('chair')] : [];
    if (here !== 'p68') return [];
    switch (n) {
      case 1: return [R.libDoor];
      case 2: return [R.lockDoor];
      case 3: return f.c17_ev_order ? [star('p68_guard')] : [R.hook17?.at, R.embDoor];
      case 4: return [R.hqDoor];
      case 5: return [R.embDoor];
    }
    return [];
  }
  journal() {
    const f = this.f, n = this.on() ? this.stepOf() : 1;
    const out = [{ key: 'c17_j_cat', done: n >= 2 }];
    if (n >= 2) out.push({ key: 'c17_j_ev2', done: n >= 3 });
    if (n >= 3) out.push({ key: 'c17_j_ev3', done: n >= 4 });
    if (n >= 4) out.push({ key: 'c17_j_ev4', done: !!f.c17_ev_solved });
    if (n >= 5) out.push({ key: 'c17_j_ev5', done: n >= 6 });
    if (n >= 6) out.push({ key: 'c17_j_ev6', done: true });
    return out;
  }
  items() {
    const f = this.f;
    if (!this.on()) return [];
    const out = [];
    if (f.c17_ev_halfA && !f.c17_ev_press) out.push({ id: 'c17halfA', icon: 'key' });
    if (f.c17_ev_halfB && !f.c17_ev_press) out.push({ id: 'c17halfB', icon: 'key' });
    if (f.c17_ev_order && !f.c17_ev_halfB) out.push({ id: 'c17order', icon: 'permit' });
    if (f.c17_ev_file && !f.c17_done) out.push({ id: 'c17file', icon: 'plan' });
    return out;
  }
  // FLOW-613: the journal's Hint for each step (a direction, the place marked, the exact action)
  hintKey() {
    const f = this.f, n = this.stepOf();
    if (n === 1) return f.c17_ev_card ? '1b' : '1';
    if (n === 3) return f.c17_ev_order ? '3o' : '3';
    if (n === 4) return HQ613 && !this.gateOpen() ? '4g' : !f.c17_ev_press ? '4' : !f.c17_ev_solved ? '4p' : '4f';
    return String(n);
  }
  hint() {
    if (!FLOW613 || !this.on() || this.done || !this.R) return null;
    const k = this.hintKey(), R = this.R, f = this.f, n = this.stepOf();
    const dir = { '3o': 'h17e_3_dir', '4': 'h17e_4g_dir' }[k] || 'h17e_' + k + '_dir';
    const place = { '3o': 'h17e_3_place' }[k] || 'h17e_' + k + '_place';
    // (the mark: outdoors, where the step is done or the door to it)
    const mark = n === 1 ? R.libDoor : n === 2 ? R.lockDoor : n === 3 ? (f.c17_ev_order ? R.hqGate : R.hook17?.at) : n === 4 ? R.hqDoor : R.embDoor;
    return { id: 'c17ev:' + k, dir, place, sol: 'h17e_' + k + '_sol', mark: mark ? { x: mark.x, z: mark.z } : null };
  }
}
