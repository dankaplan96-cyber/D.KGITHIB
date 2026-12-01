// HAMALAYI-238 (P238, the main tester: "the glider left him at the bottom and he could not use the lift up to the
// monastery"). The rope lift up the cliff (hamalayi.js R.lift) was driven by chapter 6 alone (pass.js, passline.js): from
// chapter 7 on nothing offered it, every load put the platform at the top, and the glider field and the Dino-Fly's stop
// are at the cliff's foot. So a player who flew in after chapter 6 had no way up to the monastery and the observatory.
//
// From the chapter after The Pass on, the lift works by hand, as LIFTS-69's lifts do: at the foot "Call" at the winch
// (or by the empty pad) brings the platform down; standing on it, "Go Up" rides it to the top; standing on it at the top,
// "Go Down" rides it down. The top is its resting stop (a load puts it there, and the ramp at the top opens onto the drop
// when it is away): once he has stepped off it at the foot, or never boarded, it winds itself back up. While it moves
// with him aboard the game is in a scene of its own (no input); the scene ends when the platform stops, whatever ended
// the ride. A save made on the platform loads him at the landing he boarded from (Game.rideSafe, by 'ham238').
// Chapter 6 keeps its own lift (pass.js owns it). No saved flags.
//
// CONTRACT: new HamLift(story) .interactables(consider, dist) .interact(it) .update(dt) .debug()
import '../text/lifts69.js';   // (the prompts: p_l69_call, p_l69_up, p_l69_down, with their Hebrew)

const IDLE_UP = 3, IDLE_NEAR = 15, NEAR = 6;   // s at the foot with nobody on it before the platform winds back up (he gone
// further than NEAR m / still by it: the winch, where he calls it, is 3.3 m from the deck's middle)

export class HamLift {
  constructor(story) { this.story = story; this.game = story.game; this.ride = null; this.idle = 0; }
  get M() { return this.game.regions?.built('hamalayi'); }
  get L() { return this.M?.lift; }
  // past chapter 6 (the expanded campaign's order and the base game's: the director's own index); and in chapter 6 once he
  // is up (c6_up: the glider field is open from that chapter, so he can fly out and land at the foot again), whenever
  // chapter 6's own line is not driving the platform (passline.js: the last of Lhar's ride; pass.js: his own last ride)
  open() {
    const s = this.story, i = s.chapters.findIndex((c) => c.key === 'pass');
    if (i < 0) return false;
    if (s.index > i) return true;
    const ps = s._ps, ch = s.cur;
    return s.index === i && !!this.game.flags.c6_up && !ps?.busy && !ps?.run && !ch?.riding;
  }
  here() { const g = this.game; return g.room?.id === 'hamalayi' && this.open() && !!this.L && !this.L.frozen; }
  atBottom() { const L = this.L; return L.y < L.y0 + 0.01; }
  atTop() { const L = this.L; return L.y > L.y1 - 0.01; }
  moving() { return !this.atBottom() && !this.atTop(); }
  // on the platform: inside its deck (3.0 × 2.6 m) and standing at its height
  onDeck(p = this.game.hero.pos, m = 0.1) {
    const L = this.L, P = L.pad;
    return Math.abs(p.x - P.x) < 1.5 - m && Math.abs(p.z - P.z) < 1.3 - m && Math.abs(p.y - (L.y + 0.08)) < 0.35;
  }
  interactables(consider, dist) {
    const g = this.game;
    if (this.ride || !this.here() || g.state !== 'play') return;
    const L = this.L, h = g.hero, P = L.pad;
    if (this.moving()) return;
    if (this.onDeck()) { consider(0.5, 1, { kind: 'ham238', act: this.atTop() ? 'down' : 'up', label: this.atTop() ? 'p_l69_down' : 'p_l69_up' }); return; }
    const low = Math.abs(h.pos.y - L.y0) < 1.2, high = Math.abs(h.pos.y - L.y1) < 1.2;
    // at the foot, the platform up: call it at the winch, or by the empty pad's front
    if (low && this.atTop()) {
      consider(dist(L.winch.x, L.winch.z), 1.8, { kind: 'ham238', act: 'call', label: 'p_l69_call' });
      consider(dist(P.x, P.z + 1.6), 1.6, { kind: 'ham238', act: 'call', label: 'p_l69_call' });
    }
    // at the top, the platform down (it should not rest there: a safeguard): call it at the crank or the ramp's end
    if (high && this.atBottom()) {
      consider(dist(L.crank.x, L.crank.z), 1.8, { kind: 'ham238', act: 'call', label: 'p_l69_call' });
      consider(dist(L.top.x, L.top.z), 2.0, { kind: 'ham238', act: 'call', label: 'p_l69_call' });
    }
  }
  interact(it) {
    if (it.kind !== 'ham238') return false;
    const g = this.game, L = this.L;
    if (!L || this.ride || this.moving()) return true;
    if (it.act === 'call') {
      g.hero.act('use', 0.45, () => {
        if (this.ride || this.moving()) return;
        g.audio.play('liftWinch', L.winch); g.audio.play('rattle', L.pad);
        L.ride(this.atTop() ? false : true, [], () => { g.audio.play('clunk', L.pad); });
        this.idle = 0;
      }, 0.2);
      return true;
    }
    this.start(it.act === 'up');
    return true;
  }
  // the ride with him aboard: held on the deck, the scene ends where the platform stops
  start(up) {
    const g = this.game, h = g.hero, L = this.L;
    if (this.ride || !this.onDeck(h.pos, 0) || h.dead) return;
    const from = up ? L.bottom : L.top, goal = up ? L.y1 : L.y0;
    const R = (this.ride = { up, goal, t: 0 });
    h.actT = 0; h.actCb = null; h.actNext = null; h.steer = null; h.vel?.set(0, 0); h.vy = 0; h.onGround = true;
    g.rideSafe = { room: 'hamalayi', x: from.x, z: from.z, by: 'ham238' };
    // (eased off the deck's edges, 0.45 m inside them, over the first 0.3 s: the ropes and the frame are near)
    const cl = (v, c, m) => Math.max(c - m, Math.min(c + m, v));
    R.off = { x: cl(h.pos.x, L.pad.x, 1.05) - h.pos.x, z: cl(h.pos.z, L.pad.z, 0.85) - h.pos.z };
    g.audio.play('liftWinch', L.winch); g.audio.play('rattle', L.pad);
    R.fn = (dt) => {
      if (R.t < 0.3) { const k = Math.min(dt, 0.3 - R.t) / 0.3; h.pos.x += R.off.x * k; h.pos.z += R.off.z * k; }
      R.t += dt;
      h.pos.y = L.y + 0.08; h.vy = 0; h.onGround = true;
      h.rig.play('idle'); h.rig.update(dt, 0); h.sync?.();
      // (the platform stopped, by the ride's end or anything else: the scene is his again)
      if (Math.abs(L.y - R.goal) < 0.001 || R.t > 30) this.end();
    };
    g.setState('cutscene'); g.cutscene = R.fn;
    L.ride(up, [h], () => this.end());
  }
  end() {
    const g = this.game, R = this.ride;
    if (!R) return;
    this.ride = null; this.idle = 0;
    g.audio.play('clunk', this.L?.pad);
    if (g.cutscene === R.fn) { g.cutscene = null; g.setState('play'); }
  }
  update(dt) {
    const g = this.game;
    // (past chapter 6 the winch is thawed whatever the flags say: pass.js thaws it by c6_thawed only)
    if (g.room?.id === 'hamalayi' && this.L?.frozen && this.open()) this.L.thaw();
    // (a save on the platform: the landing he boarded from, or the one it rests at; off it, no such landing)
    if (g.rideSafe?.by === 'ham238' && !this.ride && (!this.here() || !this.onDeck(g.hero.pos, 0))) g.rideSafe = null;
    if (!this.here() || this.ride) return;
    const L = this.L;
    if (!this.ride && this.onDeck(g.hero.pos, 0) && !this.moving()) g.rideSafe = { room: 'hamalayi', x: (this.atTop() ? L.top : L.bottom).x, z: (this.atTop() ? L.top : L.bottom).z, by: 'ham238' };
    // the top is its resting stop: at the foot with nobody on it, it winds back up
    //  (soon once he has walked away from it, later while he stands by it)
    const h = g.hero.pos, near = Math.hypot(h.x - L.pad.x, h.z - L.pad.z) < NEAR && Math.abs(h.y - L.y0) < 1.5;
    if (this.atBottom() && g.state === 'play' && !this.onDeck(h, -0.4)) {
      if ((this.idle += dt) > (near ? IDLE_NEAR : IDLE_UP)) { this.idle = 0; L.ride(true, [], null); g.audio.play('liftWinch', L.winch); }
    } else this.idle = 0;
  }
  debug() {
    const L = this.L; if (!L) return null;
    return { open: this.open(), here: this.here(), y: L.y, y0: L.y0, y1: L.y1, onDeck: this.onDeck(), riding: !!this.ride, rideSafe: this.game.rideSafe };
  }
}
