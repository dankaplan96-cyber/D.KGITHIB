// ZPOLISH (WORLD-POLISH 12.12, the owner's brief §5: "the lift must meet the floor at every level; reach the upper
// level first, call the lift from below, and come back after the mills change state"). The Cistern Rise's freight lift on
// Mill Lane (src/game/zlift.js) was driven by its story alone (story/zeelift.js: chapter 3's arrival and lunch, chapter 9's
// stop and Brum's lesson). Between those beats it stood at the top for good: nothing offered it, so a player who went up the
// stair and came back down could not call it, and the deck never served the lane again.
//
// Now, whenever no story beat holds the lift (its own look for this moment is the top, nobody's barrow on it, no walk or
// ride of the story's under way), it works by hand as the game's other lifts do (story/hamlift.js, lifts69.js): on the lane
// "Call" at the bay brings the deck down to the landing; standing on it, "Go Up" rides it to the terrace; standing on it at
// the top, "Go Down" rides it to the lane. The top is its resting stop (the story's look): left at the landing with nobody on
// it, it winds itself back up. A deck coming down waits while anybody stands under it. It runs whatever the mills do (the
// motor's line is the platform's or Kell's isolator, never a mill's own). A save made on it loads him at the landing he
// boarded from (Game.rideSafe, by 'zp'). Nothing saved of its own. `?zpolish=old`: as before (no prompt).
//
// CONTRACT: new ZLiftCall(story) .interactables(consider, dist) .interact(it) .update(dt) .debug()
import '../text/lifts69.js';   // (the prompts: p_l69_call, p_l69_up, p_l69_down, with their Hebrew)
import { ZPOLISH } from '../zpolish.js';
import { S1412 } from '../small1412.js';

const IDLE_UP = 4, IDLE_NEAR = 12, NEAR = 5, SECS = 3.4;

export class ZLiftCall {
  constructor(story) { this.story = story; this.game = story.game; this.ride = null; this.idle = 0; this.away = false; }
  get L() { return this.game.regions?.built?.('zeelich')?.lift; }
  get f() { return this.game.flags; }
  // the story's threads on the lift (story/zeelift.js): chapter 3's (LiftThread) and chapter 9's (KellThread)
  threads() {
    const S = this.story, z = S.chapters.find((c) => c.key === 'zeelich'), c = S.chapters.find((c2) => c2.key === 'council');
    return { lt: z?.lift, kt: c?.kell };
  }
  // no story beat holds the lift now: its look is the top, nothing of the story's is moving on the lane
  free(here = true) {
    if (!ZPOLISH) return false;
    const g = this.game, L = this.L;
    if ((here && g.room?.id !== 'zeelich') || !L) return false;
    const { lt, kt } = this.threads(), f = this.f;
    if (lt) {
      if (lt.open || lt.busy || lt.hold || lt.lunchPh || lt.walks?.length || lt.tweens?.length) return false;
      if (f.zt_v && lt.ch?.isCur?.() && f.zt_lunchCall && !f.zt_lunch) return false;
      if ((lt.lookFor?.() || {}).deck !== 'top') return false;
    }
    if (kt) {
      if (kt.busy || kt.walk || kt.walks?.length || kt.tripOn || kt.kellUp) return false;
      const s = kt.look?.(); if (s && s.deck !== 'top') return false;
    }
    if (L.state?.deck && L.state.deck !== 'top') return false;
    // (a barrow of the story's on its boards; one left on the terrace by the service door is not on the lift)
    const b = L.barrowAt?.(); if (b?.shown && Math.abs(b.x - L.deck.x) < L.deckHalf.hw + 0.5 && Math.abs(b.z - L.deck.z) < L.deckHalf.hd + 0.5) return false;
    return true;
  }
  atTop() { const L = this.L; return Math.abs(L.deckY - L.top) < 0.01; }
  atLow() { const L = this.L; return Math.abs(L.deckY - L.low) < 0.01; }
  // on the deck: inside its boards and standing at its height
  onDeck(p = this.game.hero.pos, m = 0.1) {
    const L = this.L, d = L.deck, s = L.deckHalf;
    return Math.abs(p.x - d.x) < s.hw - m && Math.abs(p.z - d.z) < s.hd - m && Math.abs(p.y - L.deckY) < 0.35;
  }
  // somebody standing under it on the lane (the deck waits for him or her to step out)
  under() {
    const L = this.L, d = L.deck, s = L.deckHalf, by = (p) => Math.abs(p.x - d.x) < s.hw + 0.1 && Math.abs(p.z - d.z) < s.hd + 0.1 && p.y < L.deckY - 0.5;
    if (by(this.game.hero.pos)) return true;
    return (this.game.npcs || []).some((n) => n.present !== false && n.pos && by(n.pos));
  }
  // SMALL-1412: on the deck, a person he faces squarely within talking reach (Brel on the terrace beside the deck at the
  // top) is talked to: the ride's offer has no point of its own, so it kept E from every way he faced on the boards, and
  // Talk came only off them. Turned away from the person, the ride is offered again (main.js: FACE_NPC, 39°)
  facesPerson() {
    const g = this.game, h = g.hero, fx = Math.sin(h.angle), fz = Math.cos(h.angle);
    return (g.npcs || []).some((n) => {
      if (!n.present || !n.pos || n.def?.noTalk || Math.abs(n.pos.y - h.pos.y) > 1.2) return false;
      const dx = n.pos.x - h.pos.x, dz = n.pos.z - h.pos.z, d = Math.hypot(dx, dz);
      return d > 0.3 && d < 2.0 && (dx * fx + dz * fz) / d >= 0.78;
    });
  }
  interactables(consider, dist) {
    const g = this.game;
    if (this.ride || g.state !== 'play' || !this.free()) return;
    const L = this.L, h = g.hero, moving = !!L.moving;
    if (moving) return;
    if (this.onDeck()) { if (!(S1412 && this.facesPerson())) consider(0.5, 1, { kind: 'zp_lift', act: this.atTop() ? 'down' : 'up', label: this.atTop() ? 'p_l69_down' : 'p_l69_up' }); return; }
    const low = Math.abs(h.pos.y - L.y0) < 1.0, high = Math.abs(h.pos.y - L.top) < 1.0;
    // on the lane, the deck up: call it at the bay's front (east of the deck) or by the motor house's handle
    if (low && !this.atLow()) {
      consider(dist(L.landLow.x, L.landLow.z), 1.7, { kind: 'zp_lift', act: 'call', label: 'p_l69_call' });
      consider(dist(L.handle.x, L.handle.z), 1.3, { kind: 'zp_lift', act: 'call', label: 'p_l69_call' });
    }
    // on the terrace, the deck down at the landing: call it at the bay's head
    if (high && !this.atTop()) consider(dist(L.landTop.x, L.landTop.z), 1.7, { kind: 'zp_lift', act: 'call', label: 'p_l69_call' });
  }
  interact(it) {
    if (it.kind !== 'zp_lift') return false;
    const g = this.game, L = this.L;
    if (!L || this.ride || L.moving || !this.free()) return true;
    if (it.act === 'call') {
      g.hero.act('use', 0.45, () => {
        if (this.ride || L.moving) return;
        const down = this.atTop();
        if (down && this.under()) { g.audio.play('rattle', L.deck); this.pending = { t: 0 }; return; }   // (somebody under it: the brake holds until the way is clear)
        this.move(down ? L.low : L.top, null);
      }, 0.2);
      return true;
    }
    this.start(it.act === 'up');
    return true;
  }
  move(to, riders, done) {
    const g = this.game, L = this.L;
    g.audio.play('lever', L.handle); g.audio.play('liftWinch', L.deck);
    this.away = to !== L.top; this.idle = 0;
    L.moveDeck(to, SECS, riders || [], () => { g.audio.play('clunk', L.deck); done?.(); });
  }
  // the ride with him aboard: held on the deck, the scene ends where the deck stops
  start(up) {
    const g = this.game, h = g.hero, L = this.L;
    if (this.ride || !this.onDeck(h.pos, 0) || h.dead) return;
    const from = up ? L.landLow : L.landTop, goal = up ? L.top : L.low;
    const R = (this.ride = { up, goal, t: 0 });
    h.actT = 0; h.actCb = null; h.actNext = null; h.steer = null; h.vel?.set?.(0, 0); h.vy = 0; h.onGround = true;
    g.rideSafe = { room: 'zeelich', x: from.x, z: from.z, by: 'zp' };
    // (eased in from the deck's edges over the first 0.3 s: the bail's legs and the open sides are near)
    const cl = (v, c, m) => Math.max(c - m, Math.min(c + m, v)), d = L.deck;
    R.off = { x: cl(h.pos.x, d.x, 0.55) - h.pos.x, z: cl(h.pos.z, d.z, 0.55) - h.pos.z };
    R.fn = (dt) => {
      if (R.t < 0.3) { const k = Math.min(dt, 0.3 - R.t) / 0.3; h.pos.x += R.off.x * k; h.pos.z += R.off.z * k; }
      R.t += dt;
      h.pos.y = L.deckY; h.vy = 0; h.onGround = true;
      h.rig.play('idle'); h.rig.update(dt, 0); h.sync?.();
      if ((!L.moving && Math.abs(L.deckY - R.goal) < 0.001) || R.t > 20) this.end();
    };
    g.setState('cutscene'); g.cutscene = R.fn;
    this.move(goal, [h], () => this.end());
  }
  end() {
    const g = this.game, R = this.ride;
    if (!R) return;
    this.ride = null; this.idle = 0;
    if (g.cutscene === R.fn) { g.cutscene = null; g.setState('play'); }
  }
  update(dt) {
    const g = this.game, L = this.L;
    if (g.rideSafe?.by === 'zp' && !this.ride && (g.room?.id !== 'zeelich' || !L || !this.onDeck(g.hero.pos, 0))) g.rideSafe = null;
    if (!L || this.ride) return;
    // (left down when he went elsewhere: back at its resting stop for the next visit, as the story's look has it)
    if (g.room?.id !== 'zeelich') { this.pending = null; if (this.away && !L.moving && this.free(false)) { L.setDeck(L.top); this.away = false; } return; }
    if (L.moving || !this.free()) { this.idle = 0; this.pending = null; return; }
    // (a call held while somebody stood under the deck: it comes down once the way is clear, or not at all after 12 s)
    if (this.pending) { if ((this.pending.t += dt) > 12) this.pending = null; else if (!this.under() && this.atTop()) { this.pending = null; this.move(L.low, null); return; } }
    // (standing on it at rest: a save loads him at the landing it stands at)
    if (this.onDeck(g.hero.pos, 0)) { const at = this.atTop() ? L.landTop : L.landLow; g.rideSafe = { room: 'zeelich', x: at.x, z: at.z, by: 'zp' }; this.idle = 0; return; }
    if (!this.away) { this.idle = 0; return; }
    // the top is its resting stop: down at the landing with nobody on it, it winds back up (soon once he has walked away,
    // later while he stands by it); never while somebody stands on its boards
    if (g.state !== 'play') return;
    const h = g.hero.pos, near = Math.hypot(h.x - L.deck.x, h.z - L.deck.z) < NEAR;
    if ((this.idle += dt) > (near ? IDLE_NEAR : IDLE_UP)) {
      this.idle = 0;
      const on = (g.npcs || []).some((n) => n.present !== false && n.pos && this.onDeck(n.pos, 0));
      if (!on) this.move(L.top, null);
    }
  }
  debug() {
    const L = this.L; if (!L) return null;
    return { free: this.free(), deckY: L.deckY, top: L.top, low: L.low, onDeck: this.onDeck(), riding: !!this.ride, away: this.away, rideSafe: this.game.rideSafe };
  }
}
