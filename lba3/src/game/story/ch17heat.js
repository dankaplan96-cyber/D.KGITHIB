// CH17-HEAT (docs/lba-maturity/CH17-HEAT.md; CH17-30-PLAN.he.md chapter 17, A.1): thread A's first task, the heat to the
// harbour row. The island's copper heat line (heat17.js, built with the island) is broken in three places; the council
// (ch17entry.js, CH17-COUNCIL) sends Twinsen to the first. Owned by ch17entry.js (the epilogue asks it); `?ch1718=old`
// and `?principal68=old`: none of it (no flag below is read or written).
//
//   1  the column's joint, out of line: a hand on it lines it up (c17_h1). The heat runs down to the junction.
//   2  the junction: the red wheel on the vent, the brass wheel on the line to the harbour (c17_hv: bit 1 the vent open,
//      bit 2 the harbour line open; as found: the vent open, the line shut). Each wheel turns either way, any time, so a
//      wrong setting is undone by the same hand. Heat at the junction with the vent open goes up the vent (a plume, a
//      hiss); with both shut it has nowhere to go (the gauge in the red, the pipes knock); vent shut and line open, on.
//   3  by the harbour row: a metre of pipe gone; the length lies on the quay at the end house's corner. Taken
//      (c17_hsec: in his pocket, the inventory's "Copper pipe length"), then fitted into the gap (c17_h3).
// The three may be done in any order (a sequence break does no harm: a wheel turned or the length fitted before the heat
// gets there waits for it; a cold pipe says so once). c17_heat is the first one not yet done along the line (1, 2, 3; 4
// when all are), for the step, the star and the Hint. When all three are done, once: c17_heat_done; the posts by the
// row's doors glow, its windows light warm, the two neighbours nearby say so, and the step sends him back to the
// council's hall, where Mira has a word (c17_heat_told). Nothing is timed: no toast, no clock.
// A save at any point loads to the same state (the flags are all of it; the look is set from them at once).
import { P68 } from '../principal68.js';
import { CH1718 } from '../ch1718.js';
import { FLOW613 } from '../hint613.js';
import { FETCH2612 } from '../fetch2612.js';
import '../text/ch17heat.js';
import { openCloseup, CLOSEUP_W2 } from '../closeup613.js';   // (CLOSEUP-613 wave 2: the junction's two wheels enlarged; ?closeup613w2=old: a prompt each)
import { paintWheel, CTRL_W1 } from '../closeup613w1.js';
import '../closeup613w2.js';
import { CP18 } from '../ch1718polish.js';   // (CH1718-POLISH: the column's joint enlarged; ?ch1718polish=old: the prompt alone)

const HALL = 'p68_embassy';
const VENT = 1, HARB = 2;
const NEIGHBOURS = [['p68_wash', 'c17_ht_wash'], ['p68_fish', 'c17_ht_fish']];

export class Ch17Heat {
  constructor(c17) { this.c17 = c17; this.epi = c17.epi; this.game = c17.game; this.story = c17.story; this._busy = false; }
  get f() { return this.game.flags; }
  // the thread is open: the council has sent him (c17_heat set with it)
  on() { return CH1718 && P68 && this.c17.on() && !!this.f.c17_council_open && !!this.f.c17_heat; }
  get L() { return this.game.regions?.built?.('p68')?.p68?.heat || null; }
  get done() { return !!this.f.c17_heat_done; }
  valves() { const v = this.f.c17_hv; return Number.isFinite(v) ? v : VENT; }
  // the junction set right: the vent shut, the line to the harbour open
  junctionOk() { const v = this.valves(); return !(v & VENT) && !!(v & HARB); }
  // the first break along the line not yet mended (1, 2, 3), or 4
  stepOf() { const f = this.f; return !f.c17_h1 ? 1 : !this.junctionOk() ? 2 : !f.c17_h3 ? 3 : 4; }
  state() { const v = this.valves(), f = this.f; return { on: this.on(), h1: !!f.c17_h1, vent: !!(v & VENT), harb: !!(v & HARB), h3: !!f.c17_h3, taken: !!f.c17_hsec }; }
  // the line's look from the flags (a load, the island built, each change)
  apply(now = false) { const L = this.L; if (L) L.set(this.state(), now); }
  applyFlags() { this._busy = false; this._tell = false; this.apply(true); }
  regionBuilt() { this.apply(true); }
  inHall() { return this.game.room?.id === HALL; }
  onIsland() { return this.game.room?.id === 'p68'; }

  // ---------------------------------------------------------------- the things to hand
  interactables(consider, dist) {
    const g = this.game, f = this.f, L = this.L, h = g.hero;
    if (!this.on() || this.done || !L || !this.onIsland() || this._busy || h.actT > 0) return;
    const S = L.sites;
    if (!f.c17_h1) consider(dist(S.joint.x, S.joint.z), 1.6, { kind: 'c17h_joint', x: S.jointAt.x, z: S.jointAt.z, label: 'p_valve' });
    consider(dist(S.vent.x, S.vent.z), 1.15, { kind: 'c17h_vent', x: S.ventAt.x, z: S.ventAt.z, label: 'p_valve' });
    consider(dist(S.harbour.x, S.harbour.z), 1.15, { kind: 'c17h_harb', x: S.harbourAt.x, z: S.harbourAt.z, label: 'p_valve' });
    if (!f.c17_hsec && !f.c17_h3) consider(dist(S.length.x, S.length.z), 1.4, { kind: 'c17h_take', x: S.length.x, z: S.length.z, label: 'p_take' });
    if (!f.c17_h3) consider(dist(S.gap.x, S.gap.z), 1.3, { kind: 'c17h_gap', x: S.gapAt.x, z: S.gapAt.z, label: f.c17_hsec ? 'p_fit' : 'p_look' });
  }
  interact(it) {
    if (!/^c17h_/.test(it?.kind || '') || !this.on()) return false;
    const g = this.game, f = this.f, h = g.hero, L = this.L;
    if (!L) return true;
    const S = L.sites;
    switch (it.kind) {
      case 'c17h_joint':
        // (CH1718-POLISH: the joint stands against the Library's wall, where the game's camera sees wall and tree: the
        //  collar enlarged first, as the junction's wheels are; its one turn is the hand on it below. ?ch1718polish=old)
        if (CP18 && CLOSEUP_W2 && !it.turned) { this.jointCloseup(); return true; }
        h.actAt(S.jointAt.x, S.jointAt.z, 'use', 0.9, () => {
          f.c17_h1 = true; g.audio.play('wheelJoint', S.jointAt); g.particles?.burst(S.jointAt.x, S.jointAt.y + 0.1, S.jointAt.z, '#f2f2f2', 6, 0.9);
          this.changed(() => this.say([['hero', 'c17_ht_1']]));
        }, 0.45);
        return true;
      case 'c17h_vent': case 'c17h_harb': {
        const bit = it.kind === 'c17h_vent' ? VENT : HARB, P = it.kind === 'c17h_vent' ? S.ventAt : S.harbourAt;
        if (CLOSEUP_W2) { this.junctionCloseup(bit === VENT ? 0 : 1); return true; }
        h.actAt(P.x, P.z, 'use', 0.6, () => {
          const lines = this.turnWheel(bit);
          this.changed(() => lines.length && this.say(lines));
        }, 0.3);
        return true;
      }
      case 'c17h_take':
        h.actAt(S.length.x, S.length.z, 'pickup', 0.95, () => {
          f.c17_hsec = true; g.audio.play('put', S.length);
          this.changed(() => this.say([['hero', 'c17_ht_take']]));
        }, 0.45);
        return true;
      case 'c17h_gap':
        if (!f.c17_hsec) { this.say([['hero', 'c17_ht_gap']]); return true; }
        h.actAt(S.gapAt.x, S.gapAt.z, 'use', 1.0, () => {
          f.c17_h3 = true; g.audio.play('clunk', S.gapAt);
          // (fitted before the heat came this far: it waits for it, a word for the cold pipe once)
          this.changed(() => { if (!this.done && !f.c17_h1 && !f.c17_hcold) { f.c17_hcold = true; this.say([['hero', 'c17_ht_cold']]); } });
        }, 0.5);
        return true;
    }
    return false;
  }
  // a junction wheel turned (the prompt's and the close-up's): the bit flipped; the lines it is news for (said by the caller)
  turnWheel(bit) {
    const g = this.game, f = this.f, S = this.L.sites, P = bit === VENT ? S.ventAt : S.harbourAt;
    const was = this.valves(), v = was ^ bit, open = !!(v & bit);
    f.c17_hv = v; g.audio.play(open ? 'valve' : 'valveShut', P);
    // (what the heat does at the junction now, said once each: up the vent, dammed, on its way; cold: nothing there yet)
    const hot = !!f.c17_h1, lines = [];
    if (!hot) { if (!f.c17_hcold) { f.c17_hcold = true; lines.push(['hero', 'c17_ht_cold']); } }
    else if (this.junctionOk()) lines.push(['hero', 'c17_ht_2']);
    else if (v & VENT) { if (!f.c17_hvent && (v & HARB)) { f.c17_hvent = true; lines.push(['hero', 'c17_ht_vent']); } else g.audio.play('steam', S.junction); }
    else { if (!f.c17_hdam) { f.c17_hdam = true; lines.push(['hero', 'c17_ht_dam']); } g.audio.play('pipeKnock', S.junction); }
    return lines;
  }
  // CLOSEUP-613 wave 2: the junction's two wheels enlarged (closeup613.js): 1 the red one on the vent, 2 the brass one on
  // the harbour line, each open or shut. A turn changes the world at once (the step, the save); what the heat does is the
  // caption. Set right (vent shut, line open), the screen closes and the line is said in play (with the heat at the row,
  // once, as before)
  // CH1718-POLISH: the column's joint enlarged (closeup613.js): one collar, out of line; turned, the screen closes and
  // Twinsen puts his hand to it in play (the prompt's own act: the sound, the flag, his line)
  jointCloseup() {
    if (!this.L || this.f.c17_h1) return;
    openCloseup(this.game, {
      title: 'c17_cu_joint_title', note: 'c17_cu_joint_note', ctrl: CTRL_W1, paint: paintWheel, steps: 2,
      angle: (val) => (val ? 0 : Math.PI / 5),
      parts: () => [{ value: this.f.c17_h1 ? 1 : 0, rim: '#b9773a' }],
      turn: () => ({ close: true, then: () => this.interact({ kind: 'c17h_joint', turned: true }) }),
    }, 0);
  }
  junctionCloseup(sel = 0) {
    const g = this.game, f = this.f;
    if (!this.L) return;
    const bits = [VENT, HARB], rims = ['#c8302a', '#c9a050'];
    openCloseup(g, {
      title: 'cuw2_c17_title', note: 'cuw2_c17_note', ctrl: CTRL_W1, paint: paintWheel, steps: 2,
      angle: (val) => (val ? Math.PI / 2 : 0),
      parts: () => bits.map((b, i) => { const open = !!(this.valves() & b); return { value: open ? 1 : 0, rim: rims[i], label: open ? 'c5_open' : 'c5_shut' }; }),
      turn: (i) => {
        if (this.done) return { close: true };
        const lines = this.turnWheel(bits[i]);
        if (this.junctionOk()) return { close: true, then: () => this.changed(() => lines.length && this.say(lines)) };
        this.changed();
        return lines[0] || null;
      },
    }, sel);
  }
  say(lines, done) { this.epi.chain(lines, done); }
  // after each change: the step (c17_heat), the look, the save; when all three are mended, once, the heat reaches the row
  changed(then) {
    const g = this.game, f = this.f, n = this.stepOf();
    this.apply();
    if (n >= 4 && !f.c17_heat_done) { f.c17_heat = 4; f.c17_heat_done = true; this.arrive(); return; }
    if (n < 4) f.c17_heat = n;
    g.updateObjective(); g.save(false);
    then?.();
  }
  // the heat at the row: the posts and the windows warm (heat17.js, as the front reaches them); the neighbours nearby
  arrive() {
    const g = this.game, h = g.hero.pos, lines = [];
    g.audio.play('shard');
    for (const [id, key] of NEIGHBOURS) { const n = this.epi.npc(id); if (n?.present && Math.hypot(n.pos.x - h.x, n.pos.z - h.z) < 32) lines.push([id, key]); }
    lines.push(['hero', 'c17_ht_done']);
    g.updateObjective(); g.save(false);
    this._busy = true;
    this.say(lines, () => { this._busy = false; g.updateObjective(); });
  }

  // ---------------------------------------------------------------- update: Mira's word back at the table
  update() {
    const g = this.game, f = this.f;
    if (!this.on() || !this.done || f.c17_heat_told || this._tell) return;
    if (!this.inHall() || g.state !== 'play' || g.trans || g.cine || this.c17._busy) return;
    if (!this.epi.npc('mira')?.present) return;
    this._tell = true;
    this.say([['mira', 'c17_ht_mira']], () => { f.c17_heat_told = true; this._tell = false; g.updateObjective(); g.save(false); });
  }
  // talked to: Mira's line at the table follows the thread; the two neighbours, once it is warm
  talk(npc) {
    const id = npc?.def?.id;
    if (!this.on()) return false;
    if (this.done) for (const [nid, key] of NEIGHBOURS) if (id === nid) { npc.engage?.(); this.say([[id, key]], () => npc.release?.()); return true; }
    return false;
  }
  miraLine() { return !this.on() ? null : this.done ? 'c17_rt_mira3' : this.f.c17_h1 ? 'c17_rt_mira2' : null; }
  chairLine() { return this.on() && this.done ? 'c17_rt_chair2' : null; }

  // ---------------------------------------------------------------- the step, the star, the journal, the Hint, the pocket
  sub(e) {
    if (!this.on()) return e.sub(false, 'c17_obj_heat');
    if (this.done) return e.sub(!!this.f.c17_heat_told, this.f.c17_heat_told ? 'c17_obj_heat_ok' : 'c17_obj_heat_tell');
    const n = this.stepOf();
    return e.sub(false, n === 1 ? 'c17_obj_heat' : n === 2 ? 'c17_obj_heat2' : FETCH2612 ? (this.f.c17_hsec ? 'fe_c17_fit' : 'fe_c17_find') : 'c17_obj_heat3');
  }
  // where the star stands: the first break not mended (the length first, while it is not in his pocket); after, the hall
  target() {
    const L = this.L, f = this.f, R = this.game.regions?.built?.('p68')?.p68;
    if (!this.on() || !L) return R?.break1 || null;
    if (this.done) return f.c17_heat_told ? null : R?.embDoor || null;
    const n = this.stepOf(), S = L.sites;
    return n === 1 ? S.jointAt : n === 2 ? S.junction : f.c17_hsec ? S.gap : S.length;
  }
  journal() {
    const f = this.f;
    return [{ key: 'c17_j_heat', done: this.done }, ...(this.done ? [{ key: 'c17_j_heat_done', done: true }] : [])];
  }
  items() { return this.on() && this.f.c17_hsec && !this.f.c17_h3 ? [{ id: 'c17pipe', icon: 'part' }] : []; }
  // FLOW-613: the journal's Hint for each break (a direction, the place marked, the exact action)
  hint() {
    if (!FLOW613 || !this.on() || this.done || !this.L) return null;
    const n = this.stepOf(), p = this.target();
    const k = n === 3 && this.f.c17_hsec ? '3b' : String(n);
    return { id: 'c17heat:' + k, dir: 'h17_' + n + '_dir', place: 'h17_' + k + '_place', sol: 'h17_' + k + '_sol', mark: p ? { x: p.x, z: p.z } : null };
  }
}
