// MAGIC-1 (docs/lba-maturity/MAGIC-613.md proposal 1, the owner's pick 10.12; MAGIC-613-BUILD.md): the town answers
// what Twinsen does. A minor resident (the Remarks rule: walkers.js Remarks.minor) near what he does reacts with the
// game's own flinch and a short line over its head (Remarks.show, the same bubble and voice as a remark):
//   - the magic ball bounces within BALL_R of it (actors.js MagicBall.bounce calls ball()): it flinches;
//   - he punches or kicks within STRIKE_R of it in Aggressive mode (combat.js HeroCombat.startMove calls strike()):
//     it recoils;
//   - he creeps up close behind it in Discreet mode (update): a start ("Hm?") and it turns to him.
// Never in a box, a menu, a film or a door (state 'play' only); never a person the story holds or controls, a chapter's
// cast, the objective's person (all three outside Remarks.minor), one already talking or engaged, or while another
// remark is up (show() would close it). One person at a time; each person answers again only after EACH_S, and anyone
// after ANY_S (one throw bounces four times). Nothing is damaged, no flag is set, nothing is saved.
// The flinch is the rig's own hit recoil ('hurt', rig.js) held for FLINCH_S by the resident's talk pose
// (walkers.js engagedTick, actors.js NPC.update read `flinchUntil613`); a seated one only starts (rig gesture 'start').
// Lines: text/magic613.js, by kind (a child, the old folk, the others: townbusy.js KIDS, OLD only, the sets the dub's
// shared rules read), rotated so a repeat is a different line. `?magic613a=old`: none of it.
import { t } from './i18n.js';
import { KIDS, OLD } from './townbusy.js';
import './text/magic613.js';

export const MAGIC613A = typeof location === 'undefined' || !/[?&]magic613a=old\b/.test(location.search);

const BALL_R = 1.5;      // m: a bounce this close (level) is "at" a resident
const STRIKE_R = 2.4;    // m: a punch or kick this close, in front of him (his reach and a step)
const SNEAK_R = 1.15;    // m: creeping this close behind one
const EACH_S = 20;       // s: one person reacts again only after this
const ANY_S = 1.5;       // s: anyone after this
const FLINCH_S = 0.55;   // s: the recoil held before the talk pose
const POOL = { ball: { kid: 3, old: 3, adult: 3 }, strike: { kid: 2, old: 2, adult: 3 }, sneak: { all: 3 } };

export class TownReact613 {
  constructor(game) {
    this.game = game; this.on = MAGIC613A;
    this.at = new Map(); this.any = -99; this.n = { ball: 0, strike: 0, sneak: 0 };
    this.log = [];   // (tests: { id, verb, key, t })
  }
  kind(n) {
    const id = n.def.id;
    return KIDS.has(id) ? 'kid' : OLD.has(id) ? 'old' : 'adult';   // (the bump barks' sets, which the dub's shared rules read: a line said is a line with a file)
  }
  // one rule for who may answer now
  ok(n) {
    const g = this.game, R = g.remarks;
    if (!n || !n.def || !n.pos || !R?.minor(n)) return false;
    if (!n.present || n.inside || n.away || n.talking || n.engaged || n.listenTo || n.rig?.root?.visible === false) return false;
    if (g.speakerHere && !g.speakerHere(n)) return false;
    return g.time >= (this.at.get(n.def.id) ?? -99);
  }
  ready() {
    const g = this.game;
    return this.on && g.state === 'play' && !g.trans && !g.cutscene && !g.cine && !g.remarks?.cur && g.time >= this.any;
  }
  // the nearest one who may answer within r of (x, z); test(n, d) narrows it
  nearest(x, z, r, test) {
    let best = null, bd = r;
    for (const n of this.game.npcs || []) {
      if (!n.def?.minor || !n.pos) continue;
      const d = Math.hypot(n.pos.x - x, n.pos.z - z);
      if (d >= bd || !this.ok(n) || (test && !test(n, d))) continue;
      best = n; bd = d;
    }
    return best;
  }
  // the magic ball's bounce at p (MagicBall.bounce)
  ball(p) {
    if (!this.ready() || !p) return false;
    const n = this.nearest(p.x, p.z, BALL_R, (m) => p.y > m.pos.y - 0.5 && p.y < m.pos.y + 2.6);
    return n ? this.react(n, 'ball', Math.atan2(p.x - n.pos.x, p.z - n.pos.z)) : false;
  }
  // a punch or kick begins (HeroCombat.startMove); Aggressive mode only
  strike(h) {
    if (!this.ready() || !h || h.behaviour !== 'aggressive') return false;
    const n = this.nearest(h.pos.x, h.pos.z, STRIKE_R, (m) => {
      const a = Math.atan2(m.pos.x - h.pos.x, m.pos.z - h.pos.z), rel = Math.atan2(Math.sin(a - h.angle), Math.cos(a - h.angle));
      return Math.abs(rel) < 1.6 && Math.abs(m.pos.y - h.pos.y) < 1.5;   // (in front of him, on his level)
    });
    return n ? this.react(n, 'strike', Math.atan2(h.pos.x - n.pos.x, h.pos.z - n.pos.z)) : false;
  }
  // each frame (main.js, beside the remarks): creeping up behind one in Discreet mode
  update() {
    const g = this.game, h = g.hero;
    if (!h || h.behaviour !== 'discreet' || !(h.speed > 0.2) || !h.onGround || !this.ready()) return;
    const n = this.nearest(h.pos.x, h.pos.z, SNEAK_R, (m) => {
      const a = Math.atan2(h.pos.x - m.pos.x, h.pos.z - m.pos.z), rel = Math.atan2(Math.sin(a - m.angle), Math.cos(a - m.angle));
      return Math.abs(rel) > 1.9 && Math.abs(m.pos.y - h.pos.y) < 1.2;   // (behind it: it did not see him come)
    });
    if (n) this.react(n, 'sneak', 0);
  }
  react(n, verb, from) {
    const g = this.game, R = g.remarks, id = n.def.id;
    const k = verb === 'sneak' ? 'all' : this.kind(n), size = POOL[verb][k];
    const key = verb === 'sneak' ? `mg_sneak_${this.n.sneak++ % size}` : `mg_${verb}_${k}_${this.n[verb]++ % size}`;
    this.at.set(id, g.time + EACH_S); this.any = g.time + ANY_S;
    const rig = n.rig, seated = n.st === 'seated' || n.st === 'sitin' || n.st === 'sitout' || n.forceAnim === 'sit' || rig?.anim === 'sit';
    if (verb !== 'sneak' && !seated && rig) {
      // (the recoil away from where it came from: rig.js 'hurt' reads hitDir, 0 = in front, as the body faces)
      rig.hitDir = Math.atan2(Math.sin(from - n.angle), Math.cos(from - n.angle));
      n.flinchUntil613 = g.time + FLINCH_S;
    } else rig?.doGesture?.('start');
    R.show(n, [n.def.name || 'n_' + id, [t(key)], null, n, n.def.color]);
    this.log.push({ id, verb, key, t: +g.time.toFixed(2) }); if (this.log.length > 40) this.log.shift();
    return true;
  }
}
