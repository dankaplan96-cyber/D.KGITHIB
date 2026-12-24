// CH18-TRIAL (docs/lba-maturity/CH18-TRIAL.md; CH17-18-PLAN.he.md chapter 18, "The Judgement"): part 1, the hearing in
// the embassy's hall, from "Tomorrow we hear him." (c17_done) to the verdict (c18_done). Owned by ch17entry.js (the
// epilogue asks it, as it asks chapter 17's threads); `?ch18=old` and `?ch1718=old` (CH18) and `?principal68=old`: none
// of it (no c18_ flag is read or written: Vesk stays in his cell on Zeelich). The second row of benches: trial18.js.
//
//   0  THE REST. After the end of chapter 17, Envoy Zuri (at his chair in the hall) offers a bunk upstairs; talked to, a
//      menu: rest until the morning, or not yet (Cancel). Nothing else waits on it: chapter 17's coda stays open.
//   1  THE MORNING (c18_on). The chapter's card ("Chapter 18 / The Judgement"); the benches full (the second row shown,
//      its colliders on): Zoé and Arthur on the front left, Wenna and Jory on the front right where Jory woke (joryOn,
//      as chapter 17: wk_awake in the expanded campaign; else Grumm and Ondine there), Grumm and Ondine behind; Vesk inside
//      the door between two council guards (vc_guard, and c18_guard: keeper_b's own uniform). Zoé says why she came.
//   2  THE MORNING TALK (talk to Vesk): polite, a little vain; then Amaru opens the hearing on three matters and Vesk
//      walks to his place before the table (c18_open, set at the last line).
//   3  THREE TESTIMONIES, in any order (c18_t: 1 the drill, 2 who paid, 4 the figures); each witness talked to, once:
//      - the drill: VESK-CHOICE (c3_veskHelped). Pulled clear: Vesk himself (the shield's numbers matter to him now).
//        Left to the guards: the council guard; if Twinsen visited the cell (ep_vcell) the guard adds the note Vesk wrote
//        on the second coolant loop. c18_drill: vesk | note | guard (fixed when heard, for the journal);
//      - who paid: Wenna and Jory (the lower row: no regulators, the false 'failed' tag), where Jory woke; otherwise Zoé,
//        who saw the list at work in chapter 8 (in every campaign: nobody is stuck). c18_paid: jory | zoe;
//      - the figures: Councillor Sela with FunFrock's survey (c17_ev_file): page for page in his hand, and his copy stops
//        one line early, at 'Not both.' Without the file (a staged or damaged save only), some pages. c18_file: all | some.
//      After each, the council says what it makes of it (so the last word's weight can be read). Amaru, talked to, names
//      the next matter and who can speak to it.
//   4  THE LAST WORD. With three, Amaru asks for it (once per walk in; talked to again: the same); a menu: defend Vesk,
//      accuse him, ask that he repair. Cancel back to play (a star on Amaru). The pick is saved at once (c18_plea); a
//      save made there goes straight on to the verdict in the hall.
//   5  THE VERDICT (ch1718.js verdictOf: the file, the plea, whether Vesk minds the shield): 'repair' | 'prison' |
//      'partial', fixed in c18_verdict at its last line, and c18_done. Part 2 (the celebration, the end cards) reads
//      c18Verdict(flags) from ch1718.js.
// Who stands where after: in the hall until Twinsen leaves it (_keep); then Vesk by the verdict: repair at the water
// counter with the readings and the guard; partial by the envoy's office door; prison in his cell on Zeelich (the
// epilogue's own place). The audience goes home. Nothing is timed; every change saves; a save at any step loads to it.
import { storyChoice } from '../choice2412.js';   // (CHOICE-2412, row 530)
import { pleaShots } from '../choiceshots2412.js';
import { BIG, bigCard, pageTitle } from '../bigchapters2412.js';
import { t } from '../i18n.js';
import { VOICES } from '../../engine/voice.js';
import { P68 } from '../principal68.js';
import { CH18, verdictOf } from '../ch1718.js';
import { CP18 } from '../ch1718polish.js';   // (CH1718-POLISH: the guards' morning places clear of the benches; ?ch1718polish=old)
import { dampAngle } from '../../engine/math.js';
import { FLOW613 } from '../hint613.js';
import { Resident } from '../walkers.js';
import { whereOf } from '../journal613.js';
import { ROW2_Z } from '../trial18.js';
import { readyCast, castReady } from './ballastra.js';
import '../text/ch18trial.js';

const HALL = 'p68_embassy', ENVOY = 'c17_envoy', GUARD = 'vc_guard', GUARD2 = 'c18_guard';
const ZOE = 'zoe', ARTHUR = 'arthur', WENNA = 'bl_wenna', JORY = 'bl_jory', GRUMM = 'zmole1', ONDINE = 'p68_hessa';
const T_D = 1, T_P = 2, T_F = 4;
VOICES[GUARD2] ??= VOICES.up_guard ? { ...VOICES.up_guard, seed: 1801 } : { race: 'quetch', seed: 1801, f0: 128, rate: 1.0, range: 3 };
// places in the hall's frame (x across, z from the table toward the door; principal68s2.js embassyRoom): [x, z, a]
// (toward the table's middle (0, -1.4) from his place (1.35, 0.5). CH18-POLISH: it was atan2(-0.2, -1), nearly straight
//  up the hall past the table's end, and from the aisle he read as facing the far door, not the council)
const FACE = Math.atan2(0 - 1.35, -1.4 - 0.5);
const SPOT = {
  // (CH1718-POLISH: the benches span x 1.7..3.7, the front row's seat and back z 2.68..3.14, the second row's 3.73..4.19
  //  (trial18.js). At (1.6, 3.05) the first guard stood 0.1 m from the front bench's end, his body in it; at (1.45, 3.7)
  //  the second's shoulder was in the back row's. Both now stand in the aisle's east side, a body's width clear of the
  //  ends, off the line from the door's spawn (0, 3.3) to the lectern and outside the exit's trigger (0, 4.3, r 0.7))
  heroM: [-0.6, 2.3, Math.PI / 2], veskM: [0.9, 2.5, -Math.PI / 2], guardM: CP18 ? [1.22, 3.3, -2.2] : [1.6, 3.05, -2.2], guard2M: CP18 ? [1.2, 4.08, -2.5] : [1.45, 3.7, -2.5],
  veskD: [1.35, 0.5, FACE], guardD: [2.0, 1.25, Math.PI], guard2D: [2.6, 0.45, Math.PI],
  veskR: [5.55, 0.6, -Math.PI / 2], guardR: [4.1, 2.0, Math.PI / 2],   // (repair: behind the water counter with the readings)
  veskQ: [3.7, -3.2, 0],                                                 // (partial: by the envoy's office door)
};
// the benches' seats (kit 126's bench, turned to the table: its seats at ±0.24, ±0.72; the front row at z 2.9, the
// second at ROW2_Z): Zoé and Arthur front left; the witnesses front right; Grumm and Ondine behind (front right without Jory)
const FRONT = 2.88, BACK = ROW2_Z - 0.02;
const BENCH = { seatY: 0.49, back: -0.18, front: 0.2 };

export class Ch18Trial {
  constructor(c17) { this.c17 = c17; this.epi = c17.epi; this.game = c17.game; this.story = c17.story; this._busy = false; this._keep = false; this._hallT = 0; this._asked = false; this._opening = false; }
  get f() { return this.game.flags; }
  built(id) { return this.game.regions?.built?.(id) || null; }
  get R() { return this.built('p68')?.p68 || null; }
  able() { const b = this.game.hero.body; return !b || b === 'twinsen'; }
  busy() { return this._busy; }
  inHall() { return this.c17.inHall(); }
  // open: chapter 17's end scene played (the switch on, the island on)
  open() { return CH18 && P68 && this.c17.on() && !!this.f.c17_council_open && !!this.f.c17_done; }
  active() { return this.open() && !!this.f.c18_on; }        // the morning has come
  live() { return this.active() && !this.f.c18_done; }       // the hearing in progress
  joryOn() { return this.c17.rs.joryOn(); }
  helped() { return !!this.f.c3_veskHelped; }
  paidBy() { return this.joryOn() ? [WENNA, JORY] : [ZOE]; }
  heard(b) { return !!((this.f.c18_t | 0) & b); }
  count() { return [T_D, T_P, T_F].filter((b) => this.heard(b)).length; }
  all() { return this.count() >= 3; }

  // ---------------------------------------------------------------- where everybody stands (ch17entry.js place, first)
  spot(name) {
    const sp = this.built(HALL)?.npcSpots?.speaker; if (!sp) return null;
    const [x, z, a] = SPOT[name];
    return { x: sp.x + x, z: sp.z - 1.85 + z, a, anim: null, pin: true, track: null };
  }
  // CH18-POLISH (the owner, on verdict-prison.jpg: "Vesk faces the door, not the council table"): his place's facing
  // (FACE) now aims at the table's middle; and after the verdict, while the hearing's scene holds, he is held at his
  // floor (pin with y: actors.js keeps a pinned person's facing), so a Twinsen within 3.2 m (actors.js NPC.update, a
  // passer-by; seen with Twinsen at the hall's door) no longer turns him away; a talk still turns him (after(), listenTo).
  held(name) {
    const p = this.spot(name); if (!p) return p;
    return { ...p, y: this.game.physics.groundAt(p.x, p.z, 0.3) };
  }
  seatAt(id) {
    if (id === ZOE) return [-2.46, FRONT];
    if (id === ARTHUR) return [-1.98, FRONT];
    if (id === WENNA) return [2.46, FRONT];
    if (id === JORY) return [2.94, FRONT];
    const j = this.joryOn();
    if (id === GRUMM) return j ? [-2.46, BACK] : [2.94, FRONT];
    if (id === ONDINE) return j ? [-2.94, BACK] : [2.46, FRONT];
    return null;
  }
  // seated where the body can sit (as the council's chairs, ch17entry.js seat), else standing at the seat's front
  seat(id) {
    const sp = this.built(HALL)?.npcSpots?.speaker, at = this.seatAt(id); if (!sp || !at) return null;
    const s = { x: sp.x + at[0], z: sp.z - 1.85 + at[1], a: Math.PI }, sx = Math.sin(s.a), sz = Math.cos(s.a);
    const n = this.epi.npc(id), char = n?.def?.char;
    if (n?.rig && Resident.prototype.canSit.call({ def: { char } })) {
      const sh = Resident.prototype.sitShape.call({ def: { char }, rig: n.rig, carryMesh: null, foldCoat: Resident.prototype.foldCoat });
      const zl = Math.max(BENCH.back + 0.07 - sh.back, BENCH.front + 0.015 - sh.shin);
      return { x: s.x + sx * zl, z: s.z + sz * zl, y: BENCH.seatY + 0.008 - sh.bottom, a: s.a, anim: 'sit', pin: true, track: null };
    }
    return { x: s.x + sx * 0.55, z: s.z + sz * 0.55, a: s.a, anim: null, pin: true, track: null };
  }
  place(id) {
    if (!this.active()) return id === GUARD2 ? (CH18 ? null : undefined) : undefined;
    const f = this.f, live = !f.c18_done, hall = this.inHall(), keep = live || (this._keep && hall), v = f.c18_verdict;
    const d = !!f.c18_open || this._opening;
    switch (id) {
      case 'vesk':
        if (keep && !live && d) return this.held('veskD');   // (CH18-POLISH: after the verdict he keeps facing the table)
        if (keep) return this.spot(d ? 'veskD' : 'veskM');
        return v === 'repair' ? this.spot('veskR') : v === 'partial' ? this.spot('veskQ') : undefined;   // (prison: his cell, the epilogue's)
      case GUARD:
        if (keep) return this.spot(d ? 'guardD' : 'guardM');
        return v === 'repair' ? this.spot('guardR') : undefined;                                          // (else at the cell's bars)
      case GUARD2: return keep ? this.spot(d ? 'guard2D' : 'guard2M') : null;
      case WENNA: case JORY:
        if (!this.joryOn()) return undefined;
      // falls through
      case ZOE: case ARTHUR: case GRUMM: case ONDINE:
        return (live || this._keep) && hall ? this.seat(id) : undefined;   // (with Twinsen out of the hall: their own places)
    }
    return undefined;
  }
  npcDefs() {
    if (!CH18 || !P68) return [];
    return [{ id: GUARD2, name: 'n_c18_guard', char: 'keeper_b', dress: 0, kit: [], color: '#9098e0', x: 0, z: 0, angle: 0, pending: true }];
  }

  // ---------------------------------------------------------------- the look from the flags
  apply() { if (CH18 && P68) this.built(HALL)?.c18benches?.set(this.active()); }
  applyFlags() { this._busy = false; this._keep = false; this._hallT = 0; this._asked = false; this._opening = false; this._inHall = undefined; this.apply(); }
  regionBuilt() { this.apply(); }
  changed(then) { const g = this.game; this.apply(); g.updateObjective(); g.save(false); then?.(); }
  say(lines, done, onLine) { this.epi.chain(lines, done, onLine); }

  // ---------------------------------------------------------------- update: the hall's comings and goings; the last word
  update(dt) {
    const g = this.game, f = this.f;
    if (!this.open()) return;
    this.apply();
    if (!f.c18_on) return;
    this.faceTable(dt);
    // (the Ballastra cast's looks, for a save loaded straight onto the island: Wenna and Jory wait hidden until here)
    if (this.live() && this.joryOn() && !castReady() && !this._jp) this._jp = readyCast().then(() => { g.addActors?.(); this.story.refreshCast(); });
    const inHall = this.inHall();
    if (inHall !== this._inHall) {
      const was = this._inHall; this._inHall = inHall; this._hallT = 0; this._asked = false;
      if (!inHall) this._keep = false;
      if (was !== undefined) this.story.refreshCast();   // (the audience in and out with him, under the door's fade)
    }
    if (!inHall || !this.live() || g.state !== 'play' || g.trans || g.cine || this._busy || this.c17._busy || this.c17.rs.busy() || this.c17.ev._busy || this.c17.heat._tell || !this.able()) return;
    if ((this._hallT += dt) < 0.8) return;
    if (f.c18_plea) { this.verdict(); return; }   // (a pick saved before a load: straight on)
    if (this.all() && !this._asked && this.epi.npc('chair')?.present) { this._asked = true; this.deliberate(); }
  }

  // (CH18-POLISH: held after the verdict, Vesk turns back to the table once nobody speaks to him: a talk turns him to
  //  Twinsen, listenTo in after(); pinned, nothing else turns him)
  faceTable(dt) {
    if (!this._keep || this.f.c18_done !== true) return;
    const n = this.epi.npc('vesk');
    if (!n?.present || n.pinY == null || n.talking || n.listenTo || n.targetAngle == null) return;
    if (Math.abs(n.angle - n.targetAngle) > 1e-3) n.angle = dampAngle(n.angle, n.targetAngle, 5, dt);
  }

  // ---------------------------------------------------------------- 0, 1: the rest and the morning
  restMenu() {
    const g = this.game;
    g.setState('shop');
    g.hud.openMenu('c18_rest', [{ key: 'c18_opt_rest', id: 'rest' }], () => { g.setState('play'); this.morning(); }, () => { g.setState('play'); this._busy = false; });
  }
  morning() {
    const g = this.game, f = this.f, S = this.story, H = g.hero;
    if (f.c18_on) { this._busy = false; return; }
    this._busy = true;
    f.c18_on = true; this._inHall = this.inHall(); this._hallT = 0;
    this.apply();
    const p = this.spot('heroM');
    if (p) { H.pos.set(p.x, H.pos.y, p.z); H.prevPos?.copy?.(H.pos); H.angle = p.a; H.sync?.(); }
    S.refreshCast(); g.updateObjective(); g.save(false);
    const n = S.number('core');
    if (BIG) bigCard(g, 'c18'); else g.hud.chapterCard(n ? t('chapter_n', { n: n + 2 }) : '', t('c18_title'));
    // (the first line waits for the card, as chapter 17's council: Story.holdForCard)
    const held = [], own = Object.prototype.hasOwnProperty.call(g, 'say') ? g.say : null;
    g.say = (...a) => { held.push(a); };
    try { this.say([['narrator', 'c18_narr'], [ZOE, this.joryOn() ? 'c18_zoe_m' : 'c18_zoe_mb']], () => { this._busy = false; }); } finally { if (own) g.say = own; else delete g.say; }
    if (held.length) S.holdForCard(held);
  }

  // ---------------------------------------------------------------- talk (ch17entry.js talk and story/p68.js talkFirst, first)
  talk(npc) {
    const id = npc?.def?.id, f = this.f;
    if (!id || !this.open() || !this.able() || this._busy) return false;
    const c = (lines, done) => { npc.engage?.(); this.say(lines.map((l) => (Array.isArray(l) ? l : [id, l])), () => { npc.release?.(); done?.(); }); return true; };
    if (!f.c18_on) {
      if (id !== ENVOY || !this.inHall()) return false;
      this._busy = true;
      return c(['c18_env_ask'], () => this.restMenu());
    }
    if (f.c18_done) return this.after(id, c);
    if (!f.c18_open) {
      if (id === 'vesk') { this.opening(npc); return true; }
      if (id === 'chair') return c(['c18_ch_wait']);
      return this.idle(id, c);
    }
    if (!this.heard(T_D) && id === (this.helped() ? 'vesk' : GUARD)) { this.drill(npc); return true; }
    if (!this.heard(T_P) && this.paidBy().includes(id)) { this.paid(npc); return true; }
    if (!this.heard(T_F) && id === 'councilB') { this.figures(npc); return true; }
    if (id === 'chair') { if (this.all()) this.deliberate(true); else c([this.leftKey()]); return true; }
    return this.idle(id, c);
  }
  // one line each while the hearing is on
  idle(id, c) {
    const k = {
      vesk: 'c18_vk_wait', [GUARD]: 'c18_gd_wait', [GUARD2]: 'c18_g2_wait', mira: this.f.c17_wl_done ? 'c18_mi_rt' : null,   // (an old save with the list not written: her own talk, the list)
      c17_mayor: 'c18_my_rt', c17_esmer: 'c18_es_rt',
      [ENVOY]: 'c18_env_rt', councilB: 'c18_se_rt', [GRUMM]: 'c18_gr_rt', [ONDINE]: 'c18_ond_rt',
      [ZOE]: this.joryOn() || !this.heard(T_P) ? 'c18_zoe_wait' : 'c18_zoe_after',
      [ARTHUR]: this.all() ? 'c18_ar_2' : 'c18_ar_1',
      [WENNA]: this.heard(T_P) ? 'c18_we_after' : 'c18_we_wait', [JORY]: this.heard(T_P) ? 'c18_jo_after' : 'c18_jo_wait',
    }[id];
    if (!k || (!COUNCIL.has(id) && this.place(id) === undefined)) return false;   // (the audience away from the hall: their own lines)
    return c([k]);
  }
  // after the verdict: in the hall until he leaves; then Vesk where the verdict put him; the guard at an empty cell
  after(id, c) {
    const f = this.f, v = f.c18_verdict, room = this.game.room?.id;
    if (id === 'chair') return c(['c18_ch_after_' + (v === 'repair' ? 'r' : v === 'prison' ? 'p' : 'q')]);
    if (id === 'vesk') {
      if (room === 'zcell') return false;   // (in his cell: the epilogue's own talk)
      const n = this._keep ? this.epi.npc('vesk') : null, h = this.game.hero;   // (CH18-POLISH: held facing the table, he turns to Twinsen to answer)
      if (n && n.pinY != null) n.listenTo = h;
      return c(['c18_vk_after_' + (v === 'repair' ? 'r' : v === 'prison' ? 'p' : 'q')], () => { if (n && n.listenTo === h) n.listenTo = null; });
    }
    if (id === GUARD) {
      if (room === 'zcell') return v === 'prison' ? false : c(['c18_gd_cell_out']);
      return c([v === 'repair' && !this._keep ? 'c18_gd_after_r' : 'c18_gd_wait']);
    }
    // (the rest of the council: a line only while the hearing's scene holds; then their own talk, so an old save's
    //  unfinished coda (Mira's list, ch17restore.js) is reachable again)
    if (COUNCIL.has(id)) return this._keep ? this.idle(id, c) : false;
    if (this.place(id) === undefined) return false;   // (the audience at home: their own lines)
    if (id === ZOE) return c([f.c18_paid === 'zoe' ? 'c18_zoe_after' : 'c18_zoe_done']);
    if (id === ARTHUR) return c(['c18_ar_after']);
    return this.idle(id, c);
  }
  leftKey() {
    if (!this.heard(T_D)) return this.helped() ? 'c18_ch_left_dh' : 'c18_ch_left_dg';
    if (!this.heard(T_P)) return this.joryOn() ? 'c18_ch_left_pj' : 'c18_ch_left_pz';
    return 'c18_ch_left_f';
  }

  // ---------------------------------------------------------------- 2: the morning talk, the hearing opened
  opening(npc) {
    const f = this.f;
    this._busy = true; npc.engage?.();
    const lines = [['hero', 'c18_tw_m1'], ['vesk', this.helped() ? 'c18_vk_m1h' : 'c18_vk_m1l'], ['hero', 'c18_tw_m2'], ['vesk', 'c18_vk_m2'],
      ['chair', 'c18_ch_o1'], ['chair', 'c18_ch_o2'], ['councilB', f.c17_ev_file ? 'c18_se_o' : 'c18_se_ob']];
    this.say(lines, () => {
      npc.release?.(); this._busy = false; this._opening = false;
      if (f.c18_open) return;
      f.c18_open = true; this.story.refreshCast(); this.changed();
    }, (i) => { if (i === 4 && !this._opening) { this._opening = true; npc.release?.(); this.story.refreshCast({ walk: true }); } });   // (Vesk and his guards to his place as Amaru speaks)
  }

  // ---------------------------------------------------------------- 3: the three testimonies
  drill(npc) {
    const v = !!this.f.ep_vcell;
    const lines = this.helped() ? [['hero', 'c18_tw_dh'], ['vesk', 'c18_vk_d1'], ['vesk', 'c18_vk_d2'], ['chair', 'c18_ch_dh']]
      : [['hero', 'c18_tw_dg'], [GUARD, 'c18_gd_d1'], [GUARD, v ? 'c18_gd_d2v' : 'c18_gd_d2'], v ? ['mira', 'c18_mi_dv'] : ['councilB', 'c18_se_dg']];
    this.testify(npc, lines, T_D, () => { this.f.c18_drill = this.helped() ? 'vesk' : v ? 'note' : 'guard'; });
  }
  paid(npc) {
    const lines = this.joryOn() ? [['hero', 'c18_tw_pj'], [WENNA, 'c18_we_p1'], [JORY, 'c18_jo_p1'], ['vesk', 'c18_vk_pj'], ['councilB', 'c18_se_pj']]
      : [['hero', 'c18_tw_pz'], [ZOE, 'c18_zoe_p1'], [ZOE, 'c18_zoe_p2'], ['vesk', 'c18_vk_pz'], ['councilB', 'c18_se_pz']];
    this.testify(npc, lines, T_P, () => { this.f.c18_paid = this.joryOn() ? 'jory' : 'zoe'; });
  }
  figures(npc) {
    const file = !!this.f.c17_ev_file;
    const lines = file ? [['hero', 'c18_tw_f'], ['councilB', 'c18_se_f1'], ['councilB', 'c18_se_f2'], ['vesk', 'c18_vk_f'], ['mira', 'c18_mi_f']]
      : [['hero', 'c18_tw_fb'], ['councilB', 'c18_se_fb'], ['chair', 'c18_ch_fb']];
    this.testify(npc, lines, T_F, () => { this.f.c18_file = file ? 'all' : 'some'; }, (i) => { if (i === 1) this.game.audio.play('paper'); });
  }
  // a testimony: its lines, then its bit (and what it was, fixed for the journal) at the last line; with three, the
  // council confers and asks for the last word
  testify(npc, lines, bit, fix, onLine) {
    const f = this.f;
    this._busy = true; npc?.engage?.();
    this.say(lines, () => {
      npc?.release?.(); this._busy = false;
      if (this.heard(bit)) return;
      fix(); f.c18_t = (f.c18_t | 0) | bit;
      this.changed(() => { if (this.all() && this.inHall()) { this._asked = true; this.deliberate(); } });
    }, onLine);
  }

  // ---------------------------------------------------------------- 4, 5: the last word and the verdict
  deliberate(again = false) {
    const f = this.f;
    if (f.c18_plea || f.c18_done || this._busy) return;
    this._busy = true;
    this.say([['chair', again ? 'c18_ch_del2' : 'c18_ch_del1']], () => this.pleaMenu());
  }
  pleaMenu() {
    const g = this.game, f = this.f;
    const items = [{ key: 'c18_opt_defend', id: 'defend' }, { key: 'c18_opt_accuse', id: 'accuse' }, { key: 'c18_opt_repair', id: 'repair' }];
    storyChoice(g, { title: 'c18_plea', items, shots: () => pleaShots(g, this), onPick: (it) => {
      g.setState('play');
      if (!f.c18_plea) { f.c18_plea = it.id; g.updateObjective(); g.save(false); }
      this._busy = false; this.verdict();
    }, onClose: () => { g.setState('play'); this._busy = false; } });
  }
  verdict() {
    const f = this.f, plea = f.c18_plea;
    if (!plea || f.c18_done || this._busy) return;
    const v = verdictOf(f, plea), proof = !!f.c17_ev_file;
    this._busy = true;
    const L = [['hero', 'c18_tw_' + plea]];
    if (v === 'repair') L.push(['councilB', 'c18_se_vr'], ['mira', 'c18_mi_vr'], ['chair', 'c18_ch_vr'], ['vesk', 'c18_vk_vr']);
    else if (v === 'prison') L.push(['councilB', plea === 'repair' ? 'c18_se_vpr' : 'c18_se_vp'], ['chair', plea === 'repair' ? 'c18_ch_vpr' : 'c18_ch_vp'], ['c17_mayor', 'c18_my_vp'], ['vesk', 'c18_vk_vp']);
    else L.push(...(proof ? [['c17_esmer', 'c18_es_vq'], ['chair', 'c18_ch_vq']] : [['chair', 'c18_ch_vqb']]), ['chair', 'c18_ch_vq2'], [ENVOY, 'c18_env_vq'], ['vesk', 'c18_vk_vq']);
    this.say(L, () => {
      this._busy = false;
      if (f.c18_done) return;
      f.c18_verdict = v; f.c18_done = true;
      this._keep = this.inHall();   // (they leave with the door, not before his eyes)
      const vk = this.epi.npc('vesk'), a0 = vk?.angle;
      this.story.refreshCast(); this.changed();
      if (vk?.pinY != null && a0 != null) vk.angle = a0;   // (CH18-POLISH: held from here; turned back to the table by faceTable, not snapped)
    });
  }

  // ---------------------------------------------------------------- the objective, the stars, the journal, the Hint
  step(e) { return this.open() && !this.f.c18_on ? e.sub(false, 'c18_obj_rest') : ''; }
  head(e) {
    const f = this.f;
    if (!this.active()) return '';
    if (f.c18_done) return e.goal('c18_obj_head_done') + e.sub(true, 'c18_obj_v_' + f.c18_verdict);
    const out = e.goal('c18_obj_head');
    if (!f.c18_open) return out + e.sub(false, 'c18_obj_vesk');
    return out + e.sub(this.heard(T_D), this.helped() ? 'c18_obj_dh' : 'c18_obj_dg') + e.sub(this.heard(T_P), this.joryOn() ? 'c18_obj_pj' : 'c18_obj_pz')
      + e.sub(this.heard(T_F), 'c18_obj_f') + (this.all() ? e.sub(false, 'c18_obj_plea') : '');
  }
  // the stars (world points): in the hall the one to talk to; on the island the hall's door; none once done
  targets() {
    const g = this.game, f = this.f, R = this.R, here = g.room?.id || null, star = (id) => this.epi.starNpc(id);
    if (!this.open() || f.c18_done || !R) return [];
    if (here === HALL) {
      if (!f.c18_on) return [star(ENVOY)];
      if (!f.c18_open) return [star('vesk')];
      if (this.all()) return f.c18_plea ? [] : [star('chair')];
      const out = [];
      if (!this.heard(T_D)) out.push(star(this.helped() ? 'vesk' : GUARD));
      if (!this.heard(T_P)) out.push(star(this.paidBy().find((id) => this.epi.npc(id)?.present) || this.paidBy()[0]));
      if (!this.heard(T_F)) out.push(star('councilB'));
      return out.filter(Boolean);
    }
    return here === 'p68' && R.embDoor ? [R.embDoor] : [];
  }
  verdictKey() {
    const f = this.f, v = f.c18_verdict;
    if (v === 'repair') return 'c18_j_v_repair';
    if (v === 'prison') return f.c18_plea === 'repair' ? 'c18_j_v_prisonr' : 'c18_j_v_prison';
    return f.c18_file === 'some' || !f.c17_ev_file ? 'c18_j_v_partialb' : 'c18_j_v_partial';
  }
  section() {
    const f = this.f;
    if (!this.open()) return [];
    const lines = [{ key: 'c18_j_rest', done: !!f.c18_on }];
    if (f.c18_on && f.c18_open) {
      lines.push({ key: 'c18_j_open', done: this.all() });
      if (this.heard(T_D)) lines.push({ key: { vesk: 'c18_j_dh', note: 'c18_j_dgv' }[f.c18_drill] || 'c18_j_dg', done: true });
      if (this.heard(T_P)) lines.push({ key: f.c18_paid === 'jory' ? 'c18_j_pj' : 'c18_j_pz', done: true });
      if (this.heard(T_F)) lines.push({ key: f.c18_file === 'some' ? 'c18_j_fb' : 'c18_j_f', done: true });
      if (this.all()) lines.push({ key: 'c18_j_plea', done: !!f.c18_done });
      if (f.c18_done) lines.push({ key: this.verdictKey(), done: true }, ...this.c17.fest.journal());   // (CH18-FEST: the celebration)
    }
    const n = this.story.number('core');
    return [{ title: BIG ? pageTitle('c18', this.f) : (n ? n + 2 + '. ' : '') + t('c18_title'), lines, where: whereOf('p68') }];
  }
  hintKey() {
    const f = this.f;
    if (!f.c18_on) return 'z';
    if (!f.c18_open) return 'v';
    if (!this.heard(T_D)) return this.helped() ? 'dh' : 'dg';
    if (!this.heard(T_P)) return this.joryOn() ? 'pj' : 'pz';
    if (!this.heard(T_F)) return 'f';
    return 'l';
  }
  hint() {
    if (!FLOW613 || !this.open() || this.f.c18_done || !this.R) return null;
    const k = this.hintKey(), d = this.R.embDoor;
    return { id: 'c18:' + k, dir: 'h18_' + k + '_dir', place: 'h18_' + k + '_place', sol: 'h18_' + k + '_sol', mark: d ? { x: d.x, z: d.z } : null };
  }
  // after the verdict, when chapter 17's coda has nothing left either: where Vesk is now (epilogue.js hint(), last)
  endHint() {
    const v = FLOW613 && this.active() && this.f.c18_done ? this.f.c18_verdict : null;
    if (!END_PLACE[v]) return null;
    return { id: 'c18:e' + v, dir: 'h18_e_dir', place: END_PLACE[v], sol: 'h18_e_sol', mark: null };
  }
}
const END_PLACE = { repair: 'h18_er_place', partial: 'h18_ep_place', prison: 'h18_ej_place' };
const COUNCIL = new Set(['mira', 'c17_mayor', 'c17_esmer', ENVOY, 'councilB', 'chair', 'vesk', GUARD, GUARD2]);
