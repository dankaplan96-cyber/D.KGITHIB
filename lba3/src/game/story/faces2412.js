// FACES-2412 (row 529; GAMECRITIC-2312.md P7, H1, A1; the owner 24.12, on the Core's pictures: "excellent, I approve all of
// it"): the talks in rooms that live on faces were one picture from the room's far corner. The same as CORECLOSE does for
// the last meeting (coreclose2412.js), for any talk of the chain() kind (base.js): each line is taken from beside the one
// who says it; the narrator's and the radio's lines keep the picture before them; the room's own view is back as the talk
// ends. Lines, flags and saves are as they were. A talk is here by the key of its first line:
//   Vesk's first talk with Twinsen (chapter 1, the water office); Jory wakes (chapter 13, the cradles); the hearing
//   (chapter 18: its opening, the three testimonies, the last word, the verdict); Vesk's cell (after the end, chapter 18)
// Off with ?nocine and in the tests' fixed stepping, as every beat. ?faces2412=old: as before.
import { revealBeat } from './revealcam.js';
import { CoreClose } from './coreclose2412.js';

export const FACES = typeof location === 'undefined' || !/[?&]faces2412=old\b/.test(location.search);
const CUT = 0.05;
// first line → { on: who a narrator's first line looks at, dist }
const TALKS = {
  c1_vesk_1: {},
  wk_wake: { on: 'bl_jory' },
  c18_tw_m1: {}, c18_tw_dh: {}, c18_tw_dg: {}, c18_tw_pj: {}, c18_tw_pz: {}, c18_tw_f: {}, c18_tw_fb: {},
  c18_ch_del1: {}, c18_ch_del2: {}, c18_tw_defend: {}, c18_tw_accuse: {}, c18_tw_repair: {},
  ep_vc_h1: {}, ep_vc_l1: {}, c18_vc_r1: {}, c18_vc_a1: {},
};

class FaceTalk extends CoreClose {
  constructor(ch, T, lines) { super(ch); this.T = T; this.cast = lines.map((l) => l[0]); this.shots = new Map(); }
  open(secs = 0.9) {
    if (!this.beat?.active) this.beat = this.started ? null : revealBeat(this.game, { room: this.game.room.id, in: secs });
    this.started = true;   // (ended by something else, a death or another beat: not taken up again in the same talk)
    return this.beat;
  }
  crowd(x, z, at, but) {
    const g = this.game, all = [g.hero, ...g.npcs.filter((n) => n.present && Math.hypot(n.pos.x - at.x, n.pos.z - at.z) < 6)];
    return all.some((o) => {
      if (but.includes(o)) return false;
      const dx = at.x - x, dz = at.z - z, l = Math.hypot(dx, dz) || 1, k = Math.max(0, Math.min(l, ((o.pos.x - x) * dx + (o.pos.z - z) * dz) / l));
      return k < l - 0.3 && Math.hypot(x + (dx / l) * k - o.pos.x, z + (dz / l) * k - o.pos.z) < 0.6;
    });
  }
  who(id) { if (id === 'narrator' || /radio$/.test(id)) return null; const a = this.ch.speaker(id); return a && (a === this.game.hero || (a.present && a.distTo?.(this.game.hero) < 14)) ? a : null; }
  // (one lens for each of them through a talk, so an answer comes back to the picture it left; somebody who has walked
  //  since gets a new one)
  shot(a) {
    const M = this.shots.get(a);
    if (M && Math.hypot(M.x - a.pos.x, M.z - a.pos.z) < 0.4) return M.fn;
    const fn = this.face(a, this.T); this.shots.set(a, { x: a.pos.x, z: a.pos.z, fn }); return fn;
  }
  say(i, id) { this.line(id === 'narrator' && !i && this.T.on ? this.T.on : id); }
}

// for chain(): null when the talk is not one of these, or its people are outdoors
export function faceTalk(ch, lines) {
  const T = FACES && lines.length ? TALKS[lines[0][1]] : null, R = ch.game.room;
  return T && R && !R.outdoor ? new FaceTalk(ch, T, lines) : null;
}
