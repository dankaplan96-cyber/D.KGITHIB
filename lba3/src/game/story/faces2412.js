// FACES-2412 (row 529; GAMECRITIC-2312.md P7, H1, A1; the owner 24.12, on the Core's pictures: "excellent, I approve all of
// it"): the talks in rooms that live on faces were one picture from the room's far corner. The same as CORECLOSE does for
// the last meeting (coreclose2412.js), for any talk of the chain() kind (base.js): each line is taken from beside the one
// who says it; the narrator's and the radio's lines keep the picture before them; the room's own view is back as the talk
// ends. Lines, flags and saves are as they were. A talk is here by the key of its first line:
//   Vesk's first talks with Twinsen (chapter 1: on the pier; in the water office); Jory wakes (chapter 13, the cradles); the hearing
//   (chapter 18: its opening, the three testimonies, the last word, the verdict); Vesk's cell (after the end, chapter 18)
// Off with ?nocine and in the tests' fixed stepping, as every beat. ?faces2412=old: as before.
import { revealBeat } from './revealcam.js';
import { CoreClose } from './coreclose2412.js';
import { nearWalls } from '../nearwalls2412.js';

export const FACES = typeof location === 'undefined' || !/[?&]faces2412=old\b/.test(location.search);
const CUT = 0.05;
// first line → { on: who a narrator's first line looks at, dist, out: outdoors, bars: seen through a cell's bars }
const TALKS = {
  c1_vesk_1: { out: true }, c1_vesk_tour1: {},
  wk_wake: { on: 'bl_jory' },
  c18_tw_m1: {}, c18_tw_dh: {}, c18_tw_dg: {}, c18_tw_pj: {}, c18_tw_pz: {}, c18_tw_f: {}, c18_tw_fb: {},
  c18_ch_del1: {}, c18_ch_del2: {}, c18_tw_defend: {}, c18_tw_accuse: {}, c18_tw_repair: {},
  ep_vc_h1: { bars: true }, ep_vc_l1: { bars: true }, c18_vc_r1: { bars: true }, c18_vc_a1: { bars: true },
};

class FaceTalk extends CoreClose {
  constructor(ch, T, lines) { super(ch); this.T = T; this.cast = lines.map((l) => l[0]); this.shots = new Map(); }
  open(secs = 0.9) {
    if (!this.beat?.active) this.beat = this.started ? null : revealBeat(this.game, { room: this.game.room?.id ?? null, in: secs, set: nearWalls(this.game.room) });
    this.started = true;   // (ended by something else, a death or another beat: not taken up again in the same talk)
    return this.beat;
  }
  // (his cell: a face is seen through the bars; only the lens stands clear of them)
  blocked(x, y, z, lens) {
    if (!this.T.bars || lens) return super.blocked(x, y, z);
    const P = this.game.physics;
    for (const c of P.near(x, z)) if (c.enabled && !c.seeThrough && c.top > y && c.bottom < y && P._inside(c, x, z, 0.3)) return true;
    return false;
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
  //  or turned away since gets a new one)
  shot(a) {
    const M = this.shots.get(a);
    if (M && Math.hypot(M.x - a.pos.x, M.z - a.pos.z) < 0.4 && Math.cos(M.a - a.angle) > 0.55) return M.fn;
    const fn = this.face(a, { side: 0.85, ...this.T }); this.shots.set(a, { x: a.pos.x, z: a.pos.z, a: a.angle, fn }); return fn;
  }
  // (whom the first line is about may have come in with it, his model still on its way: looked for again for a moment)
  say(i, id, n = 0) {
    this.at = i; const on = id === 'narrator' && !i ? this.T.on : null;
    if (on && !this.who(on) && n < 12) { this.ch.after?.(0.15, () => { if (this.at === i && this.game.state === 'dialog') this.say(i, id, n + 1); }); return; }
    this.line(on || id);
  }
}

// for chain(): null when the talk is not one of these, or its people are not where it is told
export function faceTalk(ch, lines) {
  const T = FACES && lines.length ? TALKS[lines[0][1]] : null, R = ch.game.room;
  return T && (T.out ? !R || R.outdoor : R && !R.outdoor) ? new FaceTalk(ch, T, lines) : null;
}
