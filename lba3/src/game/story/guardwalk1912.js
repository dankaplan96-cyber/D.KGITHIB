// GUARD-WALK-1912 (the owner, 19.12, playing chapter 4: "when there's a storm the guard disappears"): the research post's
// gate guard no longer vanishes on the spot when a sandstorm starts. He walks, at everyone's walking pace, from his post
// outside the gate, through the gate (he opens it to pass and leaves it open), across the yard to the bunk cabin's door,
// and goes in at its threshold; when the storm passes he comes out of that door and walks back to his post, closing the
// gate behind him. Behaviour only: no new lines, no new people (story/dig.js keeps the chapter's state).
//   - the gate opens when he reaches it on his way in (about 2 s into the storm). The storm's clock waits for him until
//     then (at most HOLD s), so the time the gate stands open in a blowing storm is the whole STORM_LEN, as before
//   - the drones are blinded by the storm itself, from its start, as before (actors.js: the storm's level)
//   - "inside" (dig.js `stormy`: the bunk cabin shut with him in it, the crew's round off) from the moment he passes
//     the cabin's door
//   - the storm ends while he is still on his way in: he turns back from where he is (the gate, if he opened it, is
//     closed behind him); a storm that comes back while he walks out turns him in again
//   - Twinsen standing in the gate's way when it would close: it waits until he has stepped out of it
//   - out of view at both ends (where he is and where he is going: Story.seen), he is put there at once, as every story
//     walk is (Story.walkOn, stepMoves): Twinsen in Kesh never waits on him. Held up (stuck) for STUCK s out of sight,
//     he is put on the next point of his way
// The way is read from the post as D3 placed it (R.npcSpots.guard, R.post.gate, the bunk cabin's door
// 'post-cabin1'); with `?desert1812=old` (the old post) or `?guardwalk=old`: as before, gone at once.
import { TrackRunner } from '../../engine/scripts.js';
import { D3 } from '../desert1812/extras.js';

export const GUARDWALK = D3 && (typeof location === 'undefined' || !/[?&]guardwalk=old\b/.test(location.search));
const SPEED = 1;      // (TrackRunner's goto: 1.3 m/s, the walk of every person in the game)
const HOLD = 6;       // s: the longest the storm's clock waits for him to reach the gate
const STUCK = 4;      // s: held up this long out of sight, he is put on his next point
const NEAR = 0.55;    // m: a point of his way reached

export class GuardWalk {
  constructor(ch) { this.ch = ch; this.st = 'post'; this.k = 0; this.dir = 1; this.closing = false; this.held = 0; this.log = []; }
  get game() { return this.ch.game; }
  npc() { return this.ch.npc('guard'); }
  // his way, post → threshold (world): his post, before the gate outside, inside it, the yard clear of the bore and the
  // lamp, the cabin's door spot, its threshold. GATE: the index of the point before the gate outside
  way(D) {
    const S = D?.npcSpots?.guard, g = D?.post?.gate, d = D?.shutDoors?.find((q) => q.id === 'post-cabin1');
    if (!S || !g || !d?.sill) return null;
    const O = { x: g.x - 0.4, z: g.z + 0.4 }, I = { x: g.x + 2.2, z: g.z + 0.4 }, M = { x: I.x + 1.2, z: I.z + 3.0 };
    return [{ x: S.x, z: S.z }, O, I, M, { x: d.x, z: d.z }, { x: d.sill.x, z: d.sill.z }];
  }
  get inside() { return this.st === 'inside'; }
  get walking() { return this.st === 'in' || this.st === 'out'; }
  // the storm's clock waits while he is on his way to the gate (dig.js update)
  holding() { return this.st === 'in' && !this.gateOpen && this.held < HOLD; }
  // dig.js place('guard'): his post, nothing while inside, where he is (with his next point) while he walks
  place(S) {
    if (this.st === 'post') return S;
    if (this.st === 'inside') return null;
    const n = this.npc(), t = this.path?.[this.k];
    if (!n || !t) return S;
    return { x: n.pos.x, z: n.pos.z, a: n.angle, anim: null, track: [{ op: 'goto', x: t.x, z: t.z, speed: SPEED, near: 0.05 }] };
  }
  // a load or the island built: straight to where the storm puts him (no walk behind a scene change)
  snap(want, D) {
    this.st = want ? 'inside' : 'post'; this.closing = false; this.held = 0; this.path = null;
    if (D?.post?.gate) { if (want) D.post.gate.open(); else if (!this.ch.f.c4_notebook) D.post.gate.close(); }
    this.gateOpen = !!D?.post?.gate?.isOpen;
  }
  note(what) { this.log.push({ t: +this.game.time.toFixed(2), what, st: this.st }); if (this.log.length > 40) this.log.shift(); }
  // per frame, while the chapter's storms blow or not (dig.js update); want: a storm blows now. Returns true when he went
  // in or came out (the chapter's `stormy` and the cast change)
  update(dt, want, D) {
    const g = this.game, n = this.npc(), gate = D.post?.gate;
    if (!gate) return false;
    this.gateOpen = gate.isOpen;
    if (this.st === 'in' && !this.gateOpen) this.held += dt;
    // a storm starts: on his way in (not there, or no way: in at once, as before)
    if (want && this.st === 'post') {
      this.path = this.way(D); this.held = 0; this.closing = false;
      if (!n?.present || !this.path) { this.snap(true, D); this.note('in at once'); return true; }
      this.st = 'in'; this.dir = 1; this.k = 1; this.go(n); this.note('walks in');
      return false;
    }
    // the storm has passed while he was inside: out of the door, on his way back
    if (!want && this.st === 'inside') {
      this.path = this.way(D);
      if (!this.path || !n) { this.snap(false, D); return true; }
      this.st = 'out'; this.dir = -1; this.k = this.path.length - 2;
      const s = this.path[this.path.length - 1], to = this.path[this.k];
      n.placeAt({ x: s.x, z: s.z, a: Math.atan2(to.x - s.x, to.z - s.z) }); this.last = null; this.stuckT = 0;
      this.note('comes out');
      return true;   // (the cast's recast shows him at the threshold: place() — where outAt puts him first)
    }
    // the storm ends on his way in: he turns back; one comes again on his way out: he turns in again
    if (!want && this.st === 'in') { this.st = 'out'; this.dir = -1; this.k = Math.max(0, this.k - 1); this.go(n); this.note('turns back'); }
    else if (want && this.st === 'out') { this.st = 'in'; this.dir = 1; this.k = Math.min(this.path.length - 1, this.k + 1); this.closing = false; this.go(n); this.note('turns in again'); }
    // the gate behind him (the old rule: open for good once the notebook is out), and not on Twinsen
    if (this.closing) {
      const h = g.hero.pos, inWay = (p) => Math.abs(p.x - (gate.x + 0.8)) < 1.1 && Math.abs(p.z - gate.z) < 2.4;
      if (want || this.ch.f.c4_notebook) this.closing = false;
      else if (!inWay(h) && !(n && inWay(n.pos))) { gate.close(); this.closing = false; this.note('gate shut'); }
    }
    if (!this.walking || !n) return false;
    if (!n.present) { this.snap(this.st === 'in', D); return true; }
    // (out of view where he is and where he is going: there at once)
    const end = this.dir > 0 ? this.path[this.path.length - 1] : this.path[0], seen = (p) => this.ch.story.seen(p);
    if (!seen(n.pos) && !seen(end)) {
      n.track = null;
      if (this.dir > 0) { n.placeAt({ x: end.x, z: end.z, a: n.angle }); if (!gate.isOpen) gate.open(); this.gateOpen = true; this.st = 'inside'; this.note('inside, unseen'); }
      else { const S = D.npcSpots.guard; n.placeAt(S); this.closing = gate.isOpen; this.st = 'post'; this.note('at his post, unseen'); }
      return true;
    }
    // along his way
    const t = this.path[this.k], d = Math.hypot(t.x - n.pos.x, t.z - n.pos.z);
    // (held up: he waits there; out of sight long enough, he is put on the point)
    this.stuckT = (this.stuckT ?? 0) + dt;
    if (this.last && Math.hypot(n.pos.x - this.last.x, n.pos.z - this.last.z) > 0.25) { this.stuckT = 0; this.last = { x: n.pos.x, z: n.pos.z }; }
    this.last ??= { x: n.pos.x, z: n.pos.z };
    const skip = this.stuckT > STUCK && n.distTo(g.hero) > 3.4 && !this.ch.story.seen(n.pos) && !this.ch.story.seen(t);
    // (his goto gave up short of the point — something in the way —: near enough counts, else he tries again)
    const gaveUp = this.track && n.track === this.track && !this.track.cmds[this.track.pc];
    if (gaveUp && d >= 1.2 && this.stuckT > 1) this.go(n);
    if (d < NEAR || (gaveUp && d < 1.2) || skip) {
      if (skip) { n.placeAt({ x: t.x, z: t.z, a: n.angle }); this.stuckT = 0; this.last = null; this.note('put on ' + this.k); }
      // the gate: open as he reaches it on the way in; shut behind him (when it can be) once he is back out at it
      if (this.k === 1 && this.dir > 0 && !gate.isOpen) { gate.open(); this.gateOpen = true; this.note('gate open'); }
      if (this.k === 1 && this.dir < 0 && gate.isOpen) this.closing = true;
      this.k += this.dir;
      if (this.k >= this.path.length) { this.st = 'inside'; n.track = null; this.note('inside'); return true; }
      if (this.k < 0) { this.st = 'post'; n.track = null; this.note('at his post'); return true; }
      this.go(n);
      return false;
    }
    if (!n.track || n.track !== this.track) this.go(n);
    return false;
  }
  go(n) {
    const t = this.path?.[this.k]; if (!n || !t) return;
    this.track = new TrackRunner([{ op: 'goto', x: t.x, z: t.z, speed: SPEED, near: 0.05 }]);
    n.forceAnim = null; n.track = this.track;
  }
}
