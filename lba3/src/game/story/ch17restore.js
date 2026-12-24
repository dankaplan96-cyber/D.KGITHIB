// CH17-RESTORE (docs/lba-maturity/CH17-RESTORE.md; CH17-30-PLAN.he.md chapter 17, A.2 "the water list" and A.3 "the
// peoples together"): the restore thread's last two tasks, after the heat to the harbour row (ch17heat.js, A.1). Owned
// by ch17entry.js (the epilogue asks it); `?ch1718=old` and `?principal68=old`: none of it (no flag below is read or
// written). The things it is played with: restore17.js.
//
//   A.2 THE WATER LIST (open once the harbour row is warm and Mira has said so; or on a save already at c17_done).
//     In the hall, Mira says once what the Water Office's book is (c17_wl_intro; also on talk) and whom to ask. Three
//     families the book left out, heard in any order (c17_wl_t: bit 1 Old Grumm, 2 Jory, 4 Ondine, 8 Granny Isolt):
//       - Zeelich: Old Grumm (zmole1), the west end's Wannie, come over for the council: on a bench in the hall;
//       - Ballastra: Jory (bl_jory), only where he woke (wk_awake, the expanded campaign): on the other bench. Where he
//         did not, the fair source on the island instead: Granny Isolt by the old well (the old town's dry square);
//       - the island: Ondine (p68_hessa), who speaks for Doran's twelve families (in the Library, or on the quay where
//         the chapter-8 story was not played).
//     With three, Mira at the table writes the new first line, "For every house, on the list or not." (the end card's
//     words; c17_wl_done, and c17_wl_by: who was the third). The book lies open before her from then on.
//   A.3 THE STALL (open with the list). On the old grounds the Esmer crews left a market stall half built; Grumm and
//     Ondine stand at it, arguing over the awning's colour (heard once: c17_st_heard). Talked to (either), or the stall
//     looked at: a choice (c17_st_pick 'a' stripes | 'b' blue on top, brown under), saved at the pick; both settle it.
//     Twinsen lends a hand and the stall stands, in the colours picked (c17_st_done); the two behind its counter.
//   The end (ch17evidence.js): "Tomorrow we hear him." needs the heat, the list, the stall and the survey file. In the
//   hall with the file and part of the restore left, Amaru names what is left in one line (leftKey); with the restore
//   done and no file yet, once per walk in, that only the file is left. Nobody is held. A save at c17_done stays done.
// Who stands where (place, asked first by ch17entry.js): Grumm in the hall from the landing until the list is written,
// then at the stall until the chapter is done (then home on Zeelich); Jory in the hall from the landing until the list
// is written (then home); Ondine at the stall from the list until the chapter is done. (Leaving the hall after the list,
// not during it: _keep.) With Twinsen off the island (Zeelich, Ballastra), Grumm and Jory are left to their own
// chapters' places (away). Nothing is timed. Every change saves; a save at any step loads to it.
import { storyChoice } from '../choice2412.js';   // (CHOICE-2412, row 530)
import { awningShots } from '../choiceshots2412.js';
import { P68, P68_AT } from '../principal68.js';
import { CH1718 } from '../ch1718.js';
import { FLOW613 } from '../hint613.js';
import { Resident } from '../walkers.js';
import { readyCast, castReady } from './ballastra.js';
import '../text/ch17restore.js';

const HALL = 'p68_embassy', LIB = 'p68_library';
const GRUMM = 'zmole1', JORY = 'bl_jory', ONDINE = 'p68_hessa', ISOLT = 'p68_isolt';
const BIT = { [GRUMM]: 1, [JORY]: 2, [ONDINE]: 4, [ISOLT]: 8 };
const KEY = { [GRUMM]: 'gr', [JORY]: 'jo', [ONDINE]: 'on', [ISOLT]: 'is' };
const HINT = { [GRUMM]: 'g', [JORY]: 'j', [ONDINE]: 'o', [ISOLT]: 'i' };
// the hall's two public benches (principal68s2.js embassyRoom: at x ±2.7, z 2.9, turned to face the table): the outer
// seat of each, in the hall's frame (its middle: the speaker's spot, 1.85 m south of it). Kit 126's bench: seat 0.49 m
// up, its back's face 0.18 m behind the seat's middle, its front edge 0.20 m ahead
const BENCH_AT = { [GRUMM]: [-3.42, 2.88], [JORY]: [3.42, 2.88] };
const BENCH = { seatY: 0.49, back: -0.18, front: 0.2 };

export class Ch17Restore {
  constructor(c17) { this.c17 = c17; this.epi = c17.epi; this.game = c17.game; this.story = c17.story; this._busy = false; this._keep = false; this._hallT = 0; this._said = false; }
  get f() { return this.game.flags; }
  get R() { return this.game.regions?.built?.('p68')?.p68 || null; }
  stall() { return this.R?.stall17 || null; }
  able() { const b = this.game.hero.body; return !b || b === 'twinsen'; }
  busy() { return this._busy; }
  // the council has opened (both threads given)
  base() { return CH1718 && P68 && this.c17.on() && !!this.f.c17_council_open; }
  // A.2 open: the harbour row warm, and Mira has said so (or the chapter was done before this was built)
  wlOn() { const f = this.f; return this.base() && !!f.c17_heat_done && (!!f.c17_heat_told || !!f.c17_done); }
  // A.3 open: with the new list
  stOn() { return this.wlOn() && !!this.f.c17_wl_done; }
  // the island's restore done: the heat, the list, the stall (the end needs these and the file)
  complete() { const f = this.f; return !!f.c17_heat_done && !!f.c17_wl_done && !!f.c17_st_done; }
  // what is left of it, as the key of Amaru's one line (the file in Twinsen's hand)
  leftKey() {
    const f = this.f, h = !f.c17_heat_done, l = !f.c17_wl_done, s = !f.c17_st_done;
    if (h) return l || s ? 'c17_rs_left_hls' : 'c17_ev_heatfirst';
    return l && s ? 'c17_rs_left_ls' : l ? 'c17_rs_left_l' : 'c17_rs_left_s';
  }
  // the witnesses: Grumm, Jory where he woke (else Granny Isolt), Ondine
  joryOn() { return !!this.f.wk_awake && !!this.story.inCampaign?.('survey'); }
  third() { return this.joryOn() ? JORY : ISOLT; }
  need() { return [GRUMM, this.third(), ONDINE]; }
  got(id) { return !!((this.f.c17_wl_t | 0) & BIT[id]); }
  // Twinsen off Principal Island: in a room of another place, or outdoors far from the island (the regions stand 450 m+
  // apart, story/index.js regionAt)
  away() { const g = this.game, r = g.room?.id; if (r) return !r.startsWith('p68'); const h = g.hero?.pos; return !!h && Math.hypot(h.x - P68_AT.x, h.z - P68_AT.z) > 450; }
  count() { return this.need().filter((id) => this.got(id)).length; }
  all() { return this.count() >= 3; }

  // ---------------------------------------------------------------- where the visitors stand (ch17entry.js place)
  place(id) {
    if (id !== GRUMM && id !== JORY && id !== ONDINE) return undefined;
    if (!CH1718 || !P68 || !this.c17.councilOn()) return undefined;
    if (id !== ONDINE && this.away()) return undefined;   // (Grumm home on Zeelich, Jory on Ballastra, while Twinsen is there)
    const f = this.f, gone = !!f.c17_st_done && !!f.c17_done, hall = !f.c17_wl_done || (this._keep && this.c17.inHall());
    if (id === JORY) return this.joryOn() && hall ? this.bench(JORY) : undefined;
    if (id === GRUMM) { if (gone) return undefined; if (hall) return this.bench(GRUMM); }
    if (id === ONDINE && (gone || !f.c17_wl_done)) return undefined;   // (her own place: the Library, or the quay)
    const S = this.stall(); if (!S) return undefined;
    const p = S.spots[f.c17_st_done ? 'after' : 'before'][id];
    return { x: p.x, z: p.z, a: p.a, anim: null, track: null };
  }
  // on a bench in the hall: seated where the body can sit (as the council's own chairs, ch17entry.js seat), else
  // standing at the bench's outer end. Read from the hall: not built, he waits hidden
  bench(id) {
    const sp = this.game.regions?.built?.(HALL)?.npcSpots?.speaker; if (!sp) return null;
    const [lx, lz] = BENCH_AT[id], s = { x: sp.x + lx, z: sp.z - 1.85 + lz, a: Math.PI };
    const n = this.epi.npc(id), char = n?.def?.char, sx = Math.sin(s.a), sz = Math.cos(s.a);
    if (n?.rig && Resident.prototype.canSit.call({ def: { char } })) {
      const sh = Resident.prototype.sitShape.call({ def: { char }, rig: n.rig, carryMesh: null, foldCoat: Resident.prototype.foldCoat });
      const zl = Math.max(BENCH.back + 0.07 - sh.back, BENCH.front + 0.015 - sh.shin);
      return { x: s.x + sx * zl, z: s.z + sz * zl, y: BENCH.seatY + 0.008 - sh.bottom, a: s.a, anim: 'sit', pin: true, track: null };
    }
    return { x: s.x + (lx < 0 ? -0.8 : 0.8), z: s.z, a: s.a, anim: null, pin: true, track: null };
  }

  // ---------------------------------------------------------------- the look from the flags
  apply() {
    if (!CH1718 || !P68) return;
    const f = this.f, on = this.base();
    this.stall()?.set({ on, built: !!f.c17_st_done, pick: f.c17_st_pick === 'b' ? 'b' : 'a' });
    this.game.regions?.built?.(HALL)?.rs17list?.setVisible(on && (!!f.c17_wl_done || !!this._writing));
    this.game.regions?.built?.(LIB)?.p68lib?.setBeds?.(!!f.p68_shelter, !!f.c17_wl_done);   // (CH1718-POLISH: the list written, the Library's bedrolls give way to their marks at once, not at the next load)
  }
  applyFlags() { this._busy = false; this._keep = false; this._writing = false; this._hallT = 0; this._said = false; this._inHall = undefined; this.apply(); }
  regionBuilt() { this.apply(); }
  changed(then) { const g = this.game; this.apply(); g.updateObjective(); g.save(false); then?.(); }
  say(lines, done) { this.epi.chain(lines, done); }

  // ---------------------------------------------------------------- update: Jory's look; the hall's words
  update(dt) {
    const g = this.game, f = this.f;
    if (!CH1718 || !P68) return;
    // (the Ballastra cast's looks, for a save loaded straight onto the island: Jory waits hidden until they are here)
    if (this.c17.councilOn() && this.joryOn() && !f.c17_wl_done && !castReady() && !this._jp) this._jp = readyCast().then(() => { g.addActors?.(); this.story.refreshCast(); });
    // (on and off the island: Grumm and Jory between the council and their own places)
    if (this.c17.councilOn()) { const away = this.away(); if (away !== this._away) { const was = this._away; this._away = away; if (was !== undefined) this.story.refreshCast(); } }
    if (!this.base()) return;
    const inHall = this.c17.inHall();
    if (inHall !== this._inHall) {
      this._inHall = inHall; this._hallT = 0; this._said = false;
      if (!inHall && this._keep) { this._keep = false; this.story.refreshCast(); }   // (out of the hall after the list: Grumm to the stall, Jory home)
    }
    if (!inHall || g.state !== 'play' || g.trans || g.cine || this._busy || this.c17._busy || this.c17.heat._tell || this.c17.ev._busy || !this.able()) return;
    if ((f.c18_on && (!f.c18_done || this.c17.c18?._keep)) || this.c17.c18?.busy()) return;   // (CH18-TRIAL: during the hearing the coda's words wait; after it they come back)
    if ((this._hallT += dt) < 0.6) return;
    // Mira's word about the book, once (after her word about the heat)
    if (this.wlOn() && !f.c17_wl_intro && !f.c17_wl_done && this.epi.npc('mira')?.present) { this.intro(); return; }
    // the restore done and no file yet: the council says so, once per walk in
    if (!this._said && !f.c17_done && !f.c17_ev_file && this.complete() && this.epi.npc('chair')?.present) { this._said = true; this.say([['chair', 'c17_rs_left_f']]); }
  }
  intro(done) {
    this._busy = true;
    this.say([['mira', 'c17_rs_mi1'], ['mira', this.joryOn() ? 'c17_rs_mi2' : 'c17_rs_mi2b']], () => { this._busy = false; this.f.c17_wl_intro = true; this.changed(done); });
  }

  // ---------------------------------------------------------------- talk
  // the witnesses and the two at the stall (ch17entry.js talk, story/p68.js talkFirst for Ondine); false: their own lines
  talk(npc) {
    const id = npc?.def?.id, f = this.f;
    if (!(id in BIT) || !this.base() || !this.able() || this._busy) return false;
    const c = (lines, done) => { npc.engage?.(); this.say(lines.map((l) => (Array.isArray(l) ? l : [id, l])), () => { npc.release?.(); done?.(); }); return true; };
    // the stall (Grumm and Ondine there from the list on; Grumm still on his bench while Twinsen is in the hall: a pointer)
    if ((id === GRUMM || id === ONDINE) && this.stOn() && this.game.room?.id !== 'p68') return id === GRUMM && this.place(id) && !f.c17_st_done ? c(['c17_rs_gr_go']) : false;
    if ((id === GRUMM || id === ONDINE) && this.stOn()) {
      if (!f.c17_st_done) { this.dispute(); return true; }
      if (this.place(id)) return c([id === GRUMM ? 'c17_rs_gr_after' : 'c17_rs_on_after']);
      return false;
    }
    // the list: each witness once; again, a line (Ondine: her own lines after, the families' chapter-8 story among them)
    if (this.wlOn() && !f.c17_wl_done && this.need().includes(id)) {
      if (!this.got(id)) {
        return c([['hero', 'c17_rs_ask'], 'c17_rs_' + KEY[id] + '1', 'c17_rs_' + KEY[id] + '2'], () => {
          if (this.got(id)) return;
          f.c17_wl_t = (f.c17_wl_t | 0) | BIT[id];
          this.changed(() => { if (this.all()) this.say([['hero', 'c17_rs_tw_three']]); });
        });
      }
      return id === ONDINE ? false : c(['c17_rs_' + KEY[id] + '_again']);
    }
    // in the hall, before the list is open or after it is written
    if (id === GRUMM && this.place(id)) return c(['c17_rs_gr_wait']);
    if (id === JORY && this.place(id)) return c([f.c17_wl_done || this.got(JORY) ? 'c17_rs_jo_again' : 'c17_rs_jo_wait']);
    return false;
  }
  // Mira at the council's table (ch17entry.js talk, before the evidence thread's)
  talkCouncil(npc) {
    const f = this.f;
    if (npc?.def?.id !== 'mira' || !this.wlOn() || this._busy) return false;
    if (f.c17_wl_done) { this.say([['mira', 'c17_rs_mi_after']]); return true; }
    if (this.all()) { this.list(); return true; }
    if (!f.c17_wl_intro) { this.intro(); return true; }
    this.say([['mira', 'c17_rs_mi_wait']]);
    return true;
  }
  // the new list: Mira writes it (the book open before her from the third line), the mayor, Mira, the delegate
  list() {
    const g = this.game, f = this.f, jory = this.third() === JORY;
    this._busy = true;
    this.epi.chain([['hero', 'c17_rs_tw_give'], ['mira', jory ? 'c17_rs_mi_l1' : 'c17_rs_mi_l1b'], ['mira', 'c17_rs_mi_l2'], ['c17_mayor', 'c17_rs_my_l'], ['mira', 'c17_rs_mi_l3'], ['c17_esmer', 'c17_rs_es_l']], () => {
      this._busy = false; this._writing = false;
      if (f.c17_wl_done) return;
      f.c17_wl_done = true; f.c17_wl_by = jory ? 'jory' : 'isolt'; f.c17_wl_intro = true;
      this._keep = this.c17.inHall();   // (Grumm and Jory leave with the door, not before his eyes)
      this.story.refreshCast(); this.changed();
    }, (i) => { if (i === 2) { this._writing = true; g.audio.play('paper'); this.apply(); } });
  }
  // the stall: the argument (once in full, then its last word), the choice; a pick saved before a load goes straight on
  dispute() {
    const f = this.f, g = this.game;
    if (f.c17_st_done) return;
    if (f.c17_st_pick) { this.build(); return; }
    this._busy = true;
    const lines = f.c17_st_heard ? [[GRUMM, 'c17_rs_gr_st_again']]
      : [['hero', 'c17_rs_tw_st'], [ONDINE, 'c17_rs_on_st1'], [GRUMM, 'c17_rs_gr_st1'], [ONDINE, 'c17_rs_on_st2'], [GRUMM, 'c17_rs_gr_st2']];
    this.say(lines, () => { if (!f.c17_st_heard) { f.c17_st_heard = true; g.save(false); } this.choose(); });
  }
  // the choice (the shared menu, as VESK-CHOICE's): both answers settle it; Cancel leaves it as it was
  choose() {
    const g = this.game, f = this.f;
    const items = [{ key: 'c17_rs_opt_a', id: 'a' }, { key: 'c17_rs_opt_b', id: 'b' }];
    const pick = (it) => {
      g.setState('play');
      f.c17_st_pick = it.id === 'b' ? 'b' : 'a'; g.save(false);
      this.say(f.c17_st_pick === 'b' ? [[GRUMM, 'c17_rs_gr_b'], [ONDINE, 'c17_rs_on_b']] : [[ONDINE, 'c17_rs_on_a'], [GRUMM, 'c17_rs_gr_a']], () => this.build());
    };
    storyChoice(g, { title: 'c17_rs_choice', items, shots: () => awningShots(g, this.stall()), onPick: pick, onClose: () => { g.setState('play'); this._busy = false; } });
  }
  // Twinsen lends a hand: the stall stands, the two behind its counter
  build() {
    const g = this.game, f = this.f, S = this.stall();
    if (!S || f.c17_st_done || g.room?.id !== 'p68') { this._busy = false; return; }   // (only at the stall, outdoors)
    this._busy = true;
    g.hero.actAt(S.site.x, S.site.z, 'use', 1.0, () => {
      f.c17_st_done = true;
      g.audio.play('clunk', S.site); g.audio.play('put', S.site);
      g.particles?.burst(S.site.x, S.site.y + 1.2, S.site.z, '#e8d8b0', 14, 1.4);
      this.story.refreshCast();
      this.changed(() => this.say([['hero', 'c17_rs_tw_built']], () => { this._busy = false; }));
    }, 0.5);
  }

  // ---------------------------------------------------------------- the stall's prompt
  interactables(consider, dist) {
    const g = this.game, S = this.stall();
    if (!S || !this.stOn() || this.f.c17_st_done || this._busy || g.room?.id !== 'p68' || g.hero.actT > 0 || !this.able()) return;
    consider(dist(S.site.x, S.site.z), 2.0, { kind: 'c17r_stall', x: S.site.x, z: S.site.z, label: 'p_look' });
  }
  interact(it) {
    if (it?.kind !== 'c17r_stall') return false;
    if (this.stOn() && !this._busy) this.dispute();
    return true;
  }

  // ---------------------------------------------------------------- the steps, the stars, the journal, the pocket, the Hint
  sub(e) {
    if (!this.wlOn()) return '';
    const f = this.f;
    if (!f.c17_wl_done) return e.sub(false, this.all() ? 'c17_obj_wl2' : 'c17_obj_wl', { n: this.count() });
    return e.sub(true, 'c17_obj_wl_ok') + e.sub(!!f.c17_st_done, f.c17_st_done ? 'c17_obj_st_ok' : 'c17_obj_st');
  }
  // where Ondine is when she is not at the stall (story/p68.js place: the Library once the families are in, else the quay)
  ondineIn() { return this.f.p68_shelter ? LIB : 'p68'; }
  // the stars in the room he is in (world points; one per place)
  targets() {
    const g = this.game, f = this.f, R = this.R, here = g.room?.id || 'citadel';
    if (!this.wlOn() || !R) return [];
    const out = [], star = (id) => this.epi.starNpc(id), at = (room, inside, door) => (here === room ? inside : here === 'p68' ? door : null);
    if (!f.c17_wl_done) {
      if (this.all()) out.push(at(HALL, star('mira'), R.embDoor));
      else for (const id of this.need()) {
        if (this.got(id)) continue;
        if (id === GRUMM || id === JORY) out.push(at(HALL, star(id), R.embDoor));
        else if (id === ONDINE) out.push(this.ondineIn() === LIB ? at(LIB, star(id), R.libDoor) : here === 'p68' ? star(id) : null);
        else out.push(here === 'p68' ? star(id) : null);
      }
    } else if (!f.c17_st_done && here === 'p68') out.push(this.stall()?.site);
    const seen = new Set();
    return out.filter((p) => { if (!p) return false; const k = Math.round(p.x * 10) + ',' + Math.round(p.z * 10); if (seen.has(k)) return false; seen.add(k); return true; });
  }
  journal() {
    if (!this.wlOn()) return [];
    const f = this.f, out = [{ key: 'c17_j_wl', done: !!f.c17_wl_done }];
    if (f.c17_wl_done) out.push({ key: (f.c17_wl_by || (this.joryOn() ? 'jory' : 'isolt')) === 'jory' ? 'c17_j_wl_done' : 'c17_j_wl_doneb', done: true }, { key: 'c17_j_st', done: !!f.c17_st_done });
    if (f.c17_st_done) out.push({ key: f.c17_st_pick === 'b' ? 'c17_j_st_doneb' : 'c17_j_st_done', done: true });
    return out;
  }
  items() { return this.wlOn() && !this.f.c17_wl_done && this.count() > 0 ? [{ id: 'c17wl', icon: 'plan' }] : []; }
  hintKey() {
    const f = this.f;
    if (f.c17_wl_done) return 's';
    if (this.all()) return 'm';
    const id = this.need().find((i) => !this.got(i));
    return id === ONDINE && this.ondineIn() !== LIB ? 'q' : HINT[id];
  }
  hint() {
    if (!FLOW613 || !this.wlOn() || this.f.c17_st_done || !this.R) return null;
    const k = this.hintKey(), R = this.R, npcAt = (id) => { const n = this.epi.npc(id); return n?.present ? n.pos : null; };
    const mark = { g: R.embDoor, j: R.embDoor, m: R.embDoor, o: R.libDoor, q: npcAt(ONDINE), i: npcAt(ISOLT), s: this.stall()?.site }[k];
    return { id: 'c17rs:' + k, dir: k === 'q' ? 'h17r_o_dir' : 'h17r_' + k + '_dir', place: 'h17r_' + k + '_place', sol: k === 'q' ? 'h17r_o_sol' : 'h17r_' + k + '_sol', mark: mark ? { x: mark.x, z: mark.z } : null };
  }
}
