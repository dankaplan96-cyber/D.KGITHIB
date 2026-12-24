// CH19 (docs/lba-maturity/CH19.md; the owner's plan CH19-PLAN.he.md): chapter 19, "The Boat That Comes Back". Free play
// after chapter 18's end card (c18_card), on Citadel. Owned by ch17entry.js (the epilogue asks it first, as it asks the
// trial and the celebration). `?ch19=old` (and `?ch18=old`, `?ch1718=old`): none of it; no c19_ flag is read or written.
//
//   0  HOME (c19_on): the next walk into the house after the card: the chapter's card; Arthur has mended his boat's
//      mast and wants the harbour; Zoé goes to the water office, Mira's needles read the harbour water warm.
//   1  THE BOAT (c19_boat): Arthur on the quay east of the ferry. Talked to, he lets the boat go: it sails out with
//      the current, turns, and comes back against it to the quay wall. The water is warm from underneath; Arthur sees the
//      bubbles going up the street (a line of steam from the drain seams, to the nearest heat post).
//   2  THE HEAT POST (c19_trail): at the post the steam comes from, three sparks crawl out of a crack at its foot and run
//      for the drain (a ball hisses off them: hot, nothing hurts them). Arthur: they all ran toward the water office.
//   3  THE WATER OFFICE (c19_flask): Zoé at the pipe map, Mira at her desk: three needles on the old heat main (the
//      square, the well, the quay). Mira's sample flask, Zoé's pump head: the Cold Flask (hero.arms.coldflask, 6 sprays).
//   4  THE YARD (c19_yard): one spark in Mira's sample can outside the door: spray it to glass, break it.
//   5  THREE PLACES, any order (c19_sq, c19_wl, c19_qy), each its own use of the flask: the square's heat post sings
//      too hot (cool the pipe: its sparks drop out); the well's drain grate blows steam over the winch (cool it to get
//      near; the bucket comes up with sparks in it; the well water is still cold); the quay (three sparks round
//      Arthur's boat: a fight). Arthur waits at the next one with what he noticed.
//   6  DOWN (c19_down): back to Zoé: every needle down but the valve room's. Her call: Twinsen goes down, Arthur holds
//      the ladder. The strongroom's hatch opens (rooms161b.js valveHatch).
//   7  THE FURNACE (c19_furnace): in the valve room a heat column grows into the Furnace (ember19.js). Saved on the way in
//      (a lost fight is the usual Game Over; Retry starts it again there); nothing of the fight is saved. Beaten, it
//      cools to a column and leaves a coupling ring (c19_ring).
//   8  THE STAMP (c19_done): Mira knows the mark, Kesh's furnace; Arthur sees the two stamps are the same to the chip;
//      Zoé starts the shipping ledger and decides on the next ferry to Kesh. "Next: Kesh" (chapter 20, not built).
//   Vesk, by the verdict, optional: repair, at the harbour's heat post under watch (the posts draw the shield's spare
//   heat through the old main; it ends in the valve room); prison or partial, his letter, through Mira.
// Every step saves; a save at any step loads to it; the spots' sparks, the vents and the fight are rebuilt from the flags.
import { BIG, bigCard, pageTitle } from '../bigchapters2412.js';
import { t } from '../i18n.js';
import { CH19, c18Verdict } from '../ch1718.js';
import { FLOW613 } from '../hint613.js';
import { whereOf } from '../journal613.js';
import { Spark, Furnace, EMBER } from '../ember19.js';
import { ch19Piece } from '../art19.js';
import { COLD, LANCE } from '../tools.js';
import '../text/ch19.js';
import { ITEMS } from '../items2312.js';   // (ITEMS-2312: Mira's flask goes on Bram's lance)

const VALVES = 'valves', OFFICE = 'office', HOUSE = 'house';
// the places (Citadel's own, read at runtime where the world has them; probed in tests/ch19.mjs)
const QUAY = { x: -103.0, z: 44.0 };       // the quay east of the ferry (a railed wall 2.3 m over the sea, no steps): Arthur lets the boat down on its string here
const BEACH = { x: -99.2, z: 46.3 };       // where the boat comes back to, against the current (on the water, 1.5 m out from the quay wall: in view over the rail)
const QSPOT = { x: -99.2, z: 45.3 };       // the quay's place (its sparks, its star, its fill): on the quay top above the boat
const DRAIN = { x: -96.8, z: 36.4 };       // where the first sparks run to (the street's drain, toward the water office)
const FURNACE_AT = { x: 5002.4, z: 0.4, face: -Math.PI / 2 };   // (the valve room's floor east of the middle, facing the ladder)
const COCK = { x: 5004.2, z: -3.25 };      // valve IV's drain cock (valveroom.js: its wheel at 5004.2, -3)
const TANK = { x: 1188.9, z: -15.6 };      // the strongroom's barrel and tank (rooms161b.js plan 8.4, 1.1)
const C = { arthur: '#ffe070' };
// the order of the three places, and their keys (literal keys: the text checks and the dub scan read them)
const SPOTS = ['sq', 'wl', 'qy'];
const SPOT_KEY = { sq: 'c19_s_sq', wl: 'c19_s_wl', qy: 'c19_s_qy' };
const SPOT_J = { sq: 'c19_j_sq', wl: 'c19_j_wl', qy: 'c19_j_qy' };

export class Ch19 {
  constructor(c17) { this.c17 = c17; this.epi = c17.epi; this.game = c17.game; this.story = c17.story; this.reset(); }
  reset() {
    this._busy = false; this._t = 0; this.boatAnim = null; this.trail = null; this.sparks = []; this.spot = null; this.F = null; this._fightT = 0;
    this._told = {}; this._ventCool = false; this._pipeCool = false; this._winched = false; this._ring = null; this._column = null; this._entry = 0; this._won = false; this._spotDone = false;
    this._later = [];
  }
  later(t, fn) { this._later.push({ t, fn }); }
  get f() { return this.game.flags; }
  // the chapter's window: after chapter 18's card, Twinsen himself
  open() { return CH19 && this.c17.on() && !!this.f.c18_card; }
  on() { return this.open() && !!this.f.c19_on; }
  live() { return this.on() && !this.f.c19_done; }
  able() { const b = this.game.hero.body; return !b || b === 'twinsen'; }
  room() { return this.game.room?.id || null; }
  W() { return this.game.world; }
  idle() { const g = this.game; return g.state === 'play' && !g.trans && !g.cine && !g.cutscene && !this._busy && !g.hero.dead; }
  three() { const f = this.f; return !!(f.c19_sq && f.c19_wl && f.c19_qy); }
  // the step, 0 .. 9 (9: done)
  stepOf() {
    const f = this.f;
    if (!f.c19_on) return 0;
    if (!f.c19_boat) return 1; if (!f.c19_trail) return 2; if (!f.c19_flask) return 3; if (!f.c19_yard) return 4;
    if (!this.three()) return 5; if (!f.c19_down) return 6; if (!f.c19_furnace) return 7; if (!f.c19_ring) return 7.5; if (!f.c19_done) return 8;
    return 9;
  }
  nextSpot() { return SPOTS.find((k) => !this.f['c19_' + k]) || null; }

  // ---------------------------------------------------------------- the places, from the world
  post() {
    // (the heat post nearest the quay: the wing's door post, town.js heatPosts)
    const P = this.W()?.heatPosts?.posts || []; let best = null, bd = 1e9;
    for (const p of P) { const d = Math.hypot(p.x - QUAY.x, p.z - QUAY.z); if (d < bd) { bd = d; best = p; } }
    return best;
  }
  crack() { const p = this.post(); if (!p) return null; const dx = QUAY.x - p.x, dz = QUAY.z - p.z, l = Math.hypot(dx, dz) || 1; return { x: p.x + (dx / l) * 1.0, z: p.z + (dz / l) * 1.0 }; }
  squarePost() {
    const W = this.W(), S = W?.stall, P = W?.heatPosts?.posts || []; if (!S) return null;
    let best = null, bd = 1e9; for (const p of P) { const d = Math.hypot(p.x - S.x, p.z - S.z); if (d < bd) { bd = d; best = p; } }
    return best && bd < 5 ? best : null;
  }
  grate() { const w = this.W()?.well; return w ? { x: w.x + 1.75, z: w.z } : null; }   // (the well's crank side, where one stands to wind it: town.js well, the crank at +1.18 m east; the well's ring is 1.25 m)
  officeDoor() { return this.W()?.houses?.find((h) => h.id === 'water')?.door || null; }
  yard() { const d = this.officeDoor(); return d ? { x: d.x + 3.6, z: d.z + 1.0 } : null; }
  ground(x, z, y = 30) { return this.game.physics.groundAt(x, z, y); }
  officeSpots() {
    const R = this.game.regions?.built?.(OFFICE); if (!R) return null;
    const H = R.valveHatch, M = R.npcSpots?.mira;
    return {
      zoe: { x: 1198.75, z: 12.9, a: -Math.PI / 2 },          // (at the pipe map on the south hall's west wall)
      arthur: { x: 1199.9, z: 14.3, a: -2.4 },
      mira: M ? { ...M } : null,
      board: { x: 1183.3, z: -16.0, a: Math.PI },              // (the strongroom's gauge board, north wall)
      hatchA: H ? { x: H.out.x + 0.95, z: H.out.z - 0.15, a: -Math.PI / 2 } : null,   // (Arthur holding the ladder)
      hatch: H || null,
    };
  }

  // ---------------------------------------------------------------- where people stand (ch17entry.js place, first)
  pendingTalk(id) { return id === 'arthur' && this.live(); }   // (wave4.js: Arthur at the pier after the ending waits for us)
  place(id) {
    if (!this.open()) return undefined;
    const f = this.f, s = this.stepOf();
    if (id === 'vesk' || id === 'vc_guard') {
      if (c18Verdict(f) !== 'repair' || !f.c19_trail || f.c19_done) return undefined;
      const p = this.post(); if (!p) return undefined;
      const at = id === 'vesk' ? { x: p.x + 1.9, z: p.z + 2.9 } : { x: p.x + 3.3, z: p.z + 3.6 };
      return { x: at.x, z: at.z, a: Math.atan2(p.x - at.x, p.z - at.z), anim: null, pin: true, track: null };
    }
    // (just after the end: Zoé, Arthur and Mira where they stood, until he leaves the office; then the epilogue's places)
    if (f.c19_done && this._stay && ['zoe', 'arthur', 'mira'].includes(id)) { const S = this.officeSpots(); const k = id === 'arthur' ? 'arthur' : id; return S?.[k] ? { ...S[k], anim: null, pin: true, track: null } : undefined; }
    if (!this.live() || s === 0) return undefined;
    const O = (k) => { const S = this.officeSpots(); return S ? (S[k] ? { ...S[k], anim: null, pin: true, track: null } : undefined) : null; };
    if (id === 'mira') return O('mira');
    if (id === 'zoe') return s >= 6.5 && f.c19_down && !f.c19_furnace ? O('board') : O('zoe');
    if (id !== 'arthur') return undefined;
    const pin = (p, a) => (p ? { x: p.x, z: p.z, a, anim: null, pin: true, track: null } : null);
    switch (s) {
      case 1: return pin({ x: QUAY.x - 0.6, z: QUAY.z - 0.5 }, 0.3);
      case 2: { const p = this.post(); return p ? pin({ x: p.x - 1.4, z: p.z + 3.6 }, Math.PI - 0.2) : null; }
      case 3: return O('arthur');
      case 4: { const d = this.officeDoor(); return d ? pin({ x: d.x + 1.5, z: d.z - 1.4 }, 1.2) : null; }
      case 5: { const k = this.spot && this.spot !== 'yard' ? this.spot : this.nextSpot(); return pin(this.watch(k), this.watchA(k)); }
      case 6: return O('arthur');
      default: return O('hatchA');
    }
  }
  watch(k) {
    if (k === 'sq') { const p = this.squarePost(); return p && { x: p.x + 2.2, z: p.z + 2.6 }; }
    if (k === 'wl') { const g = this.grate(); return g && { x: g.x + 1.6, z: g.z + 2.4 }; }
    if (k === 'qy') return { x: QUAY.x - 1.6, z: QUAY.z - 1.6 };
    return null;
  }
  watchA(k) { const w = this.watch(k), at = k === 'sq' ? this.squarePost() : k === 'wl' ? this.grate() : QSPOT; return w && at ? Math.atan2(at.x - w.x, at.z - w.z) : 0; }

  // ---------------------------------------------------------------- update
  update(dt) {
    if (!CH19) return;
    const g = this.game, f = this.f;
    this.look();
    if (!this.open()) return;
    // (the beats after a thing happens, in game time: they wait with the game in a menu, and go with a load)
    if (this._later.length) { for (const L of this._later.slice()) if ((L.t -= dt) <= 0) { this._later.splice(this._later.indexOf(L), 1); L.fn(); } }
    this.stepBoat(dt);
    this.stepTrail(dt);
    this.stepSparks(dt);
    this.stepFight(dt);
    if (!this.idle() || !this.able()) return;
    const room = this.room(), h = g.hero.pos;
    // 0. the next walk into the house after the card (a beat in, once the room has settled)
    if (!f.c19_on) { if (room === HOUSE) { if ((this._entry += dt) > 0.8) this.opening(); } else this._entry = 0; return; }
    if (f.c19_done) { if (this._stay && room !== OFFICE) { this._stay = false; this.story.refreshCast(); } return; }
    // 2. at the heat post the bubbles lead to
    if (!room && f.c19_boat && !f.c19_trail && !this.trail?.run) { const c = this.crack(); if (c && Math.hypot(h.x - c.x, h.z - c.z) < 3.4) this.sparksOut(); }
    // 4 / 5. the yard's spark and the three places, while he is near
    if (!room && f.c19_flask) { this.spots(); this.stepPlaces(dt); }
    else this.clearSpot();
    // 7. the valve room
    if (room === VALVES && f.c19_down) this.valves(dt); else this.leaveValves();
  }
  // the look from the flags (every frame: cheap): the hatch open from c19_down until done; the harbour's boat
  look() {
    const g = this.game, f = this.f, on = this.on();
    const O = g.regions?.built?.(OFFICE)?.valveHatch, hatch = on && !!f.c19_down && !f.c19_done;
    if (O && hatch && !O.open) { O.setOpen(true); this._hatchMine = true; }
    if (O && !hatch && this._hatchMine) { O.setOpen(false); this._hatchMine = false; }
    // the harbour's boat: on the quay before it sails, under the quay wall after, gone once Arthur has it back
    const want = on && !f.c19_qy && !g.room;
    if (want && !this.boat) {
      this.boat = ch19Piece('toyBoat19'); this.boat.name = 'c19_boat'; this.boat.scale.setScalar(1.5); g.scene.add(this.boat);
      this.placeBoat();
    }
    if (!want && this.boat) { this.boat.removeFromParent(); this.boat = null; this.boatAnim = null; }
  }
  placeBoat() {
    const B = this.boat; if (!B || this.boatAnim) return;
    if (!this.f.c19_boat) { B.position.set(QUAY.x + 0.2, this.ground(QUAY.x + 0.2, QUAY.z + 0.1) + 0.02, QUAY.z + 0.1); B.rotation.set(0, 0.4, 0); }
    else { B.position.set(BEACH.x, 0.02, BEACH.z); B.rotation.set(0, -Math.PI / 2, 0.08); }
  }
  applyFlags() { this.dropShot(); this.clearSparks(); this.removeFight(); this.reset(); this.placeBoat(); }
  dropShot() { const R = this.game.camRig, S = this._shot; this._shot = null; if (!R || !S || R.override !== S) return; if (!R.handBack?.(S)) R.override = null; }
  regionBuilt() {}

  // ---------------------------------------------------------------- 0. home: the card and the morning's plan
  opening() {
    const g = this.game, f = this.f, S = this.story;
    this._busy = true;
    const n = S.number('core');
    if (BIG) bigCard(g, 'c19'); else g.hud.chapterCard(n ? t('chapter_n', { n: n + 3 }) : '', t('c19_title'));
    const held = [], own = Object.prototype.hasOwnProperty.call(g, 'say') ? g.say : null;
    g.say = (...a) => { held.push(a); };
    try {
      this.epi.chain([['narrator', 'c19_narr'], ['arthur', 'c19_ar_1'], ['zoe', 'c19_zoe_1'], ['hero', 'c19_tw_1'], ['zoe', 'c19_zoe_2'], ['arthur', 'c19_ar_2']], () => {
        f.c19_on = true; this._busy = false;
        S.refreshCast({ walk: true }); g.updateObjective(); g.save(false);
      });
    } finally { if (own) g.say = own; else delete g.say; }
    if (held.length) S.holdForCard(held);
  }

  // ---------------------------------------------------------------- 1. the boat that comes back
  sail(npc) {
    const g = this.game;
    this._busy = true; npc?.engage?.();
    this.epi.chain([['arthur', 'c19_ar_q1']], () => {
      npc?.release?.();
      if (!this.boat) this.look();
      const B = this.boat;
      // out with the current (south, away from the quay), a slow turn, then back against it, along the quay to under the wall
      const a = { x: QUAY.x + 0.2, z: QUAY.z + 1.4 }, b = { x: QUAY.x + 0.6, z: QUAY.z + 6.2 }, c = { x: BEACH.x - 1.2, z: QUAY.z + 4.0 };
      this.boatAnim = { t: 0, pts: [a, b, c, BEACH], T: [1.0, 3.2, 2.8, 2.6] };
      // (the shot: from behind the quay rail, down over the water where the boat goes and comes back; the game's own
      //  camera keeps the sea under the frame from where Arthur stands. Eased back after the bubbles' talk)
      const P0 = g.camera.position;
      this._shot = { pos: P0.clone().set(QUAY.x - 2.0, 10.0, QUAY.z - 2.0), look: P0.clone().set(QUAY.x + 2.0, 0.1, QUAY.z + 3.5) };   // (high: the quay's 2.3 m wall and its rail would hide the water from lower down)
      g.camRig.override = this._shot;
      if (B) { B.position.set(a.x, 0.02, a.z); }
      g.audio.play('tFill', { x: a.x, y: 0, z: a.z });
    });
  }
  stepBoat(dt) {
    const A = this.boatAnim, B = this.boat, g = this.game;
    if (!A || !B) return;
    A.t += dt;
    let t = A.t, i = 0;
    while (i < A.T.length && t > A.T[i]) { t -= A.T[i]; i++; }
    if (i >= A.T.length) {
      this.boatAnim = null; B.position.set(BEACH.x, 0.02, BEACH.z); B.rotation.set(0, -Math.PI / 2, 0.08);
      this.epi.chain([['arthur', 'c19_ar_q2'], ['hero', 'c19_tw_q1'], ['arthur', 'c19_ar_q3'], ['hero', 'c19_tw_q2']], () => {
        this.dropShot();
        this.f.c19_boat = true; this._busy = false;
        this.story.refreshCast({ walk: true }); g.updateObjective(); g.save(false);
      });
      return;
    }
    const p0 = i === 0 ? { x: B.position.x, z: B.position.z } : A.pts[i - 1], p1 = A.pts[i], k = i === 0 ? 1 : t / A.T[i], e = k * k * (3 - 2 * k);
    if (i > 0) {
      const x = p0.x + (p1.x - p0.x) * e, z = p0.z + (p1.z - p0.z) * e;
      B.rotation.y = Math.atan2(p1.x - p0.x, p1.z - p0.z) - Math.PI / 2;
      B.position.set(x, 0.02 + Math.sin(A.t * 3) * 0.015, z); B.rotation.z = Math.sin(A.t * 2.2) * 0.08;
      // (on the way back, against the current: bubbles rising round it, a wisp of steam)
      if (i >= 2 && Math.random() < dt * 14) g.particles.spawn({ x: x + (Math.random() - 0.5) * 0.8, y: 0.05, z: z + (Math.random() - 0.5) * 0.8, vy: 0.6, color: '#e8f4ff', a: 0.4, s0: 0.12, s1: 0.5, life: 1.0, add: 0.3, cell: 0, fi: 0.1, fo: 0.5, drift: 0.1 });
    }
  }

  // ---------------------------------------------------------------- 2. the bubbles up the street; the first sparks
  // (the steam out of the drain seams between the quay and the post, from the boat's return until the post's sparks
  //  have run; faint after: the old main is still warm until the valve room)
  stepTrail(dt) {
    const g = this.game, f = this.f;
    if (g.room || !f.c19_boat || f.c19_furnace || !this.on()) return;
    const c = this.crack(); if (!c) return;
    const h = g.hero.pos; if (Math.hypot(h.x - c.x, h.z - c.z) > 60) return;
    this._trailAcc = (this._trailAcc || 0) + dt * (f.c19_trail ? 2 : 9);
    while (this._trailAcc >= 1) {
      this._trailAcc -= 1;
      const k = Math.random(), x = QUAY.x + 0.4 + (c.x - QUAY.x - 0.4) * k, z = QUAY.z - 0.6 + (c.z - QUAY.z + 0.6) * k, y = this.ground(x, z);
      g.particles.spawn({ x: x + (Math.random() - 0.5) * 0.4, y: y + 0.05, z: z + (Math.random() - 0.5) * 0.4, vy: 0.5, vx: 0, color: '#eef6ff', a: 0.3, s0: 0.15, s1: 0.7, life: 1.4, add: 0.25, cell: 0, fi: 0.2, fo: 0.6, drift: 0.15 });
    }
  }
  sparksOut() {
    const g = this.game, c = this.crack();
    this.trail = { run: true, t: 0, fled: 0 };
    g.audio.play('tFizz', { x: c.x, y: 1.5, z: c.z }); g.particles.burst(c.x, this.ground(c.x, c.z) + 0.2, c.z, '#ffb070', 18, 2.4);
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1, x = c.x + Math.sin(a) * 0.5, z = c.z + Math.cos(a) * 0.5;
      const s = new Spark(g, { id: 'c19_first' + i, x, z, group: 'c19', fleeTo: { x: DRAIN.x + (i - 1) * 0.4, z: DRAIN.z }, flee: 2.2 }, this);
      s.fleeSpeed = 2.0 + i * 0.35; s.fleeWait = 0.6 + i * 0.45;
      this.sparks.push(s); g.enemies.push(s);
    }
    this.epi.chain([['hero', 'c19_tw_t1']]);
  }
  fled() {
    const T = this.trail; if (!T) return;
    if (++T.fled < 3) return;
    T.run = false;
    const g = this.game;
    this._busy = true;
    this.later(0.5, () => {
      this.clearSparks();
      this.epi.chain([['arthur', 'c19_ar_t1'], ['hero', 'c19_tw_t2'], ['arthur', 'c19_ar_t2'], ['hero', 'c19_tw_t3']], () => {
        this.f.c19_trail = true; this._busy = false; this.trail = null;
        this.story.refreshCast({ walk: true }); g.updateObjective(); g.save(false);
      });
    });
  }
  // (hot: a blow hisses off. Told once a visit)
  hotHit() { if (!this._told.hot) { this._told.hot = true; this.game.hud.toast(this.game.hero.arms?.coldflask ? (ITEMS ? 'it23_toast_hot2' : 'c19_toast_hot2') : 'c19_toast_hot'); } }

  // ---------------------------------------------------------------- 4 / 5. the yard and the three places
  // Each place's sparks are made when he comes within reach, and taken away when he leaves it (or a load); only the
  // flag is kept. Its thing to cool (the square's pipe, the well's grate) is hot again on a load before it is done.
  spotOf() {
    const f = this.f, h = this.game.hero.pos, near = (p, r) => p && Math.hypot(h.x - p.x, h.z - p.z) < r;
    if (!f.c19_yard) return near(this.yard(), 26) ? 'yard' : null;
    if (f.c19_down) return null;
    // (the square's post and the well's grate are 6.6 m apart: the nearer one not done within 6 m is the place; out
    //  of every reach, the place he was at stays his until he is well away from it)
    const P = [['sq', !f.c19_sq && this.squarePost(), 6, 12], ['wl', !f.c19_wl && this.grate(), 6, 12], ['qy', !f.c19_qy && QSPOT, 20, 26]];
    let best = null, bd = Infinity;
    for (const [k, p, r] of P) { if (!p) continue; const d = Math.hypot(h.x - p.x, h.z - p.z); if (d < r && d < bd) { bd = d; best = k; } }
    if (best) return best;
    const cur = P.find(([k]) => k === this.spot);
    return cur && near(cur[1], cur[3]) ? cur[0] : null;
  }
  spots() {
    const k = this.spotOf();
    if (k !== this.spot) { this.clearSpot(); if (k) this.enterSpot(k); }
  }
  enterSpot(k) {
    const g = this.game;
    this.spot = k; this._spotDone = false;
    if (k === 'yard') { const y = this.yard(); this.spawnSpark('c19_yard0', y.x, y.z, false); if (!this._told.yard) { this._told.yard = true; g.hud.toast('c19_toast_yard', { k: g.hud.kref?.('attack') ?? '', b: g.hud.kref?.('ball') ?? '' }); } }
    if (k === 'sq') this._pipeCool = false;
    if (k === 'wl') { this._ventCool = false; this._winched = false; }
    if (k !== 'yard') this.story.refreshCast({ walk: true });   // (Arthur comes over to the place he is at)
    if (k === 'qy') for (let i = 0; i < 3; i++) { const a = 0.6 + i * 1.3; this.spawnSpark('c19_qy' + i, QSPOT.x + Math.sin(a) * 1.6 - 0.4, QSPOT.z - 1.2 - Math.abs(Math.cos(a)) * 0.6, false); }
  }
  clearSpot() { if (!this.spot) return; this.spot = null; this.clearSparks(); }
  spawnSpark(id, x, z, chase = true, delay = 0) {
    const g = this.game;
    const s = new Spark(g, { id, x, z, group: 'c19', chase }, this);
    if (delay) { s.setPresent(false); s._wait = delay; }
    this.sparks.push(s); g.enemies.push(s);
    g.particles.burst(x, s.pos.y + 0.3, z, '#ffb070', 10, 2.0);
    return s;
  }
  clearSparks() {
    const g = this.game;
    for (const s of this.sparks) { const i = g.enemies.indexOf(s); if (i >= 0) g.enemies.splice(i, 1); s.rig.root.removeFromParent(); s.shadow?.removeFromParent(); g.combatDir?.done?.(s); }
    this.sparks = [];
  }
  stepSparks(dt) {
    for (const s of this.sparks) if (s._wait > 0 && (s._wait -= dt) <= 0) { s.setPresent(true); s.state = 'chase'; this.game.audio.play('alert', s.pos); }
    // (a spark knocked off the quay into the sea: gone, as if broken)
    for (const s of this.sparks) if (s.alive && s.present && s.pos.y < -0.6) s.shatter();
  }
  // a spark broken (ember19.js Spark.shatter): the place done when its last one is
  shattered() {
    if (this.F || !this.spot || this._spotDone) return;   // (the Furnace's own sparks: nothing hangs on them)
    if (this.sparks.some((x) => x.alive)) return;          // (one still about, or still to come out)
    if ((this.spot === 'sq' && !this._pipeCool) || (this.spot === 'wl' && !this._winched)) return;
    this._spotDone = true;
    const k = this.spot;
    this.later(0.7, () => this.spotDone(k));
  }
  spotDone(k) {
    const g = this.game, f = this.f;
    this._busy = true;
    const L = { yard: [['arthur', 'c19_ar_y1'], ['hero', 'c19_tw_y1'], ['arthur', 'c19_ar_y2']], sq: [['arthur', 'c19_ar_s2']], wl: [['arthur', 'c19_ar_w2']], qy: [['arthur', 'c19_ar_k1'], ['hero', 'c19_tw_k1']] }[k];
    const done = () => {
      if (k === 'yard') f.c19_yard = true; else f['c19_' + k] = true;
      this._busy = false; this.clearSpot();
      if (k !== 'yard' && this.three()) g.hud.toast('c19_toast_three');
      this.story.refreshCast({ walk: true }); g.updateObjective(); g.save(false);
    };
    const a = this.epi.npc('arthur');
    if (a?.present && Math.hypot(a.pos.x - g.hero.pos.x, a.pos.z - g.hero.pos.z) < 30) this.epi.chain(L, done); else { g.hud.toast('c19_toast_spot'); done(); }
  }
  // the square's pipe and the well's grate: cooled by the flask's spray (tools.js spray → story.coldHit)
  coldHit(o) {
    if (!this.live()) return false;
    const g = this.game, inCone = (p) => {
      if (!p) return false;
      const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz);
      if (d > o.r + 0.6) return false;
      const off = Math.atan2(dx, dz) - Math.atan2(o.fx, o.fz);
      return d < 1.0 || Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) < (o.half || 0.6) + 0.25;
    };
    if (this.spot === 'sq' && !this._pipeCool) {
      const p = this.squarePost();
      if (inCone(p)) {
        this._pipeCool = true;
        const y = this.ground(p.x, p.z);
        g.particles.burst(p.x, y + 1.0, p.z, '#ffffff', 26, 2.6); g.audio.play('tSteam', { x: p.x, y, z: p.z });
        for (let i = 0; i < 2; i++) this.spawnSpark('c19_sq' + i, p.x + (i ? 1.0 : -0.9), p.z + 1.1, true, 0.5 + i * 0.5);
        g.hud.toast('c19_toast_pipe');
        return true;
      }
    }
    if (this.spot === 'wl' && !this._ventCool) {
      const p = this.grate();
      if (inCone(p)) {
        this._ventCool = true;
        const y = this.ground(p.x, p.z);
        g.particles.burst(p.x, y + 0.4, p.z, '#ffffff', 26, 2.6); g.audio.play('tSteam', { x: p.x, y, z: p.z });
        g.hud.toast('c19_toast_grate', { e: g.hud.kref?.('interact') ?? '' });
        return true;
      }
    }
    return false;
  }
  // the hot things' look and push, each frame while he is at their place
  stepPlaces(dt) {
    const g = this.game, h = g.hero;
    if (this.spot === 'sq' && !this._pipeCool) {
      const p = this.squarePost(); if (!p) return;
      const y = this.ground(p.x, p.z);
      if (Math.random() < dt * 6) g.particles.spawn({ x: p.x + (Math.random() - 0.5) * 0.3, y: y + 0.4 + Math.random() * 1.6, z: p.z + (Math.random() - 0.5) * 0.3, vy: 0.5, color: Math.random() < 0.3 ? '#ff9a4a' : '#f4f4f4', a: 0.35, s0: 0.1, s1: 0.45, life: 0.9, add: 0.5, cell: 0, fi: 0.1, fo: 0.4, drift: 0.1 });
    }
    if (this.spot === 'wl' && !this._ventCool) {
      const p = this.grate(); if (!p) return;
      const y = this.ground(p.x, p.z);
      // (the grate's steam, in pulses; too close while it blows: pushed back off it, told once)
      const blow = Math.sin(g.time * 2.4) > -0.3;
      if (blow && Math.random() < dt * 22) g.particles.spawn({ x: p.x + (Math.random() - 0.5) * 0.6, y: y + 0.1, z: p.z + (Math.random() - 0.5) * 0.6, vy: 2.6 + Math.random(), color: '#f6f8ff', a: 0.5, s0: 0.2, s1: 1.1, life: 1.0, add: 0.3, cell: 0, fi: 0.05, fo: 0.5, drift: 0.2 });
      const dx = h.pos.x - p.x, dz = h.pos.z - p.z, d = Math.hypot(dx, dz);
      if (d < 1.35 && !h.dead) {   // (the push all the time it is hot: the pulses are only its look)
        const k = (1.45 - d) / (d || 1);
        g.physics.move(h, dx * k * Math.min(1, dt * 10), dz * k * Math.min(1, dt * 10));
        if (!this._told.steam) { this._told.steam = true; g.hud.toast('c19_toast_steam'); g.audio.play('tSteam', h.pos); }
      }
    }
  }
  winch() {
    const g = this.game, p = this.grate();
    this._winched = true;
    g.audio.play('chest', { x: p.x, y: 1, z: p.z });
    const w = this.W().well;
    for (let i = 0; i < 2; i++) this.spawnSpark('c19_wl' + i, w.x + (i ? 1.1 : -1.1), w.z + 1.4, true, 0.6 + i * 0.4);
    this.epi.chain([['arthur', 'c19_ar_w1b']]);
  }

  // ---------------------------------------------------------------- 7. the valve room and the Furnace
  valves(dt) {
    const g = this.game, f = this.f;
    if (f.c19_furnace) {
      // (after: the column cooled, and the ring at its foot until it is taken)
      if (!this._column) { this._column = ch19Piece('heatColumn'); this._column.position.set(FURNACE_AT.x, 0, FURNACE_AT.z); if (this._column.userData.glow) this._column.userData.glow.emissiveIntensity = 0.2; g.scene.add(this._column); }
      if (!f.c19_ring && !this._ring) this.dropRing();
      return;
    }
    if (!this.F) this.startFight();
  }
  // the flask full (ITEMS-2312: the lance's own tank, with the flask on it)
  fullFlask() { const A = this.game.hero.arms; if (!A?.coldflask) return; A.cold = COLD.tank; if (ITEMS) { A.lance = true; A.water = LANCE.tank; } }
  startFight() {
    const g = this.game, h = g.hero;
    // (a full flask, and the save made here: a fight lost is the usual Game Over, and Retry starts it again at the ladder)
    this.fullFlask();
    g.save(false);
    const mod = {
      hotHit: (e) => this.hotHit(e),
      boiled: () => { if (!this._told.boil) { this._told.boil = true; g.hud.toast('c19_toast_boil'); } },
      ventBroken: (v) => this.ventBroken(v),
      shattered: (s) => this.shattered(s),
      risen: () => { g.hud.toast('c19_toast_vents', { e: g.hud.kref?.('interact') ?? '' }); },
      fired: () => {},
    };
    this.F = new Furnace(g, mod, { ...FURNACE_AT, y: 0 });
    this.F.wait = 1.4; this._fightT = 0; this._told.boil = false;
    this.F.add();
    // (it starts as a heat column only: the rise waits for his line)
    this.F.body.scale.set(1, 0.05, 1);
    this.epi.chain([['hero', 'c19_tw_v1']], () => { if (this.F) { this.F.t = 0; this.F.go = true; } });
  }
  stepFight(dt) {
    const g = this.game, F = this.F;
    if (!F) return;
    if (g.state !== 'play' || g.trans) return;
    if (!F.go) return;
    F.update(dt);
    if (F.state === 'fight') {
      this._fightT += dt;
      const frac = F.left / 3;
      g.hud.boss?.(frac, 'c19_boss');
      if (this._fightT > 28 && !this._told.tell && F.left === 3) { this._told.tell = true; g.hud.toast('c19_toast_tell'); }
    }
    if (F.state === 'dead' && F.t > 1.7 && !this._won) this.won();
  }
  ventBroken(v) {
    const g = this.game, F = this.F; if (!F) return;
    this._fightT = 0;
    if (F.broke(v)) {
      // the last one: it cools; the sparks out of it go with it
      for (const s of this.sparks) if (s.alive) s.shatter();
      g.hud.boss?.(null); g.audio.play('rumble');
      return;
    }
    // two sparks out of the column after each vent broken (FURNACE.sparks), round its other side
    for (let i = 0; i < 2; i++) { const a = FURNACE_AT.face + Math.PI + (i ? 0.7 : -0.7); this.spawnSpark('c19_fs' + (this._fsN = (this._fsN || 0) + 1), FURNACE_AT.x + Math.sin(a) * 1.5, FURNACE_AT.z + Math.cos(a) * 1.5, true, 0.4 + i * 0.5); }
  }
  won() {
    const g = this.game, f = this.f;
    this._won = true;
    f.c19_furnace = true;
    this.clearSparks();
    if (this.F) { this.F.remove(); this.F = null; }
    g.hud.boss?.(null);
    g.save(false);
    this.valves(0);
    this.epi.chain([['hero', 'c19_tw_v2'], ['narrator', 'c19_n_v1']], () => { g.updateObjective(); });
  }
  dropRing() {
    const g = this.game;
    this._ring = ch19Piece('couplingRing'); this._ring.name = 'c19_ring';
    const a = FURNACE_AT.face; this._ring.position.set(FURNACE_AT.x + Math.sin(a) * 0.95, 0.01, FURNACE_AT.z + Math.cos(a) * 0.95);
    g.scene.add(this._ring);
  }
  ringAt() { const r = this._ring; return r ? { x: r.position.x, z: r.position.z } : null; }
  removeFight() {
    const g = this.game;
    if (this.F) { this.F.remove(); this.F = null; g.hud.boss?.(null); }
    this._won = false;
  }
  leaveValves() {
    if (this.F || this._column || this._ring) {
      this.removeFight(); this.clearSparks();
      this._column?.removeFromParent(); this._column = null; this._ring?.removeFromParent(); this._ring = null;
    }
  }

  // ---------------------------------------------------------------- interactables (epilogue.js)
  interactables(consider, dist) {
    if (!this.live() || !this.able()) return;
    const g = this.game, f = this.f, room = this.room(), A = g.hero.arms || {};
    // the flask filled: at any water kit2.js knows, and at the chapter's own (the quay, the strongroom's tank,
    // valve IV's drain cock)
    if (A.coldflask && (ITEMS ? A.water < LANCE.tank : A.cold < COLD.tank)) {
      const w = this.story.kit2?.waterNear?.();
      const own = room === VALVES ? COCK : room === OFFICE ? TANK : !room ? (dist(QUAY.x, QUAY.z) < dist(QSPOT.x, QSPOT.z) ? QUAY : { x: QSPOT.x, z: QSPOT.z - 1.0 }) : null;
      if (w) consider(Math.max(0.05, dist(w.x, w.z) - 0.8), 1.6, { kind: 'c19_fill', label: 'p_fill' });
      else if (own) consider(dist(own.x, own.z), room === VALVES ? 1.3 : 1.5, { kind: 'c19_fill', label: 'p_fill' });
    }
    if (!room && this.spot === 'sq' && !this._pipeCool) { const p = this.squarePost(); if (p) consider(dist(p.x, p.z), 1.6, { kind: 'c19_pipe', label: 'p_look' }); }
    if (!room && this.spot === 'wl' && !this._winched) { const p = this.grate(); if (p) consider(dist(p.x, p.z), 2.0, { kind: 'c19_winch', label: 'c19_p_winch' }); }
    if (room === OFFICE && f.c19_down && !f.c19_done) { const H = g.room.valveHatch; if (H?.open) consider(dist(H.x, H.z), 1.3, { kind: 'c19_hatch', label: 'p_down' }); }
    if (room === VALVES && f.c19_furnace && !f.c19_ring) { const r = this.ringAt(); if (r) consider(dist(r.x, r.z), 1.2, { kind: 'c19_ring', label: 'p_take' }); }
  }
  interact(it) {
    const g = this.game, f = this.f;
    switch (it.kind) {
      case 'c19_fill': { const T = g.gadgets?.tools; if (T?.coldFill()) { g.hud.toast(ITEMS ? 'it23_toast_filled' : 'c19_toast_filled', { n: LANCE.tank }); if (!this.F) g.save(false); } T?.fill?.(); return true; }   // (the lance too, if he carries it)
      case 'c19_pipe': this.epi.chain([['hero', 'c19_tw_pipe']]); return true;
      case 'c19_winch':
        if (!this._ventCool) { this.epi.chain([['hero', 'c19_tw_steam']]); return true; }
        this.winch(); return true;
      case 'c19_hatch': g.audio.play('door'); g.startTransition(() => { g.enterRoom(VALVES, null, true); }); return true;
      case 'c19_ring':
        f.c19_ring = true; this._ring?.removeFromParent(); this._ring = null;
        g.save(false);
        g.found('c19ring', 'it_c19ring', () => this.epi.chain([['hero', 'c19_tw_v3']], () => g.updateObjective()), { icon: 'ring19' });
        return true;
    }
    return false;
  }
  exitTo(to) {
    if (!this.on() || to !== 'valves-out') return null;
    const O = this.game.rooms?.office; if (!O) return null;
    return { room: OFFICE, ...(O.valveHatch ? O.valveHatch.out : O.spawn) };
  }

  // ---------------------------------------------------------------- talk (ch17entry.js talk, first)
  talk(npc) {
    const id = npc?.def?.id;
    if (!id || !this.open() || !this.able() || this._busy) return false;
    const f = this.f, s = this.stepOf(), v = c18Verdict(f);
    const say = (lines, done) => { npc.engage?.(); this.epi.chain(lines.map((l) => (Array.isArray(l) ? l : [id, l])), () => { npc.release?.(); done?.(); }); return true; };
    if (!f.c19_on) return false;
    // Vesk at the harbour's heat post (a repair verdict), and his guard
    if (id === 'vesk' && this.place('vesk')) {
      if (f.c19_furnace) return say(['c19_vk_after']);
      if (f.c19_vesk) return say(['c19_vk_again']);
      return say([['vesk', 'c19_vk_1'], ['vc_guard', 'c19_gd_1'], ['vesk', 'c19_vk_2'], ['hero', 'c19_tw_vk1'], ['vesk', 'c19_vk_3'], ['vesk', 'c19_vk_4']], () => { f.c19_vesk = true; this.game.save(false); });
    }
    if (id === 'vc_guard' && this.place('vc_guard')) return say(['c19_gd_again']);
    if (f.c19_done) {
      if (id === 'arthur') return say(['c19_ar_after']);
      if (id === 'zoe') return say(['c19_zoe_after']);
      return false;
    }
    if (!['zoe', 'arthur', 'mira'].includes(id) || !this.place(id)) return false;
    // (Mira, any time from the flask on, with a prison or partial verdict: Vesk's letter, once)
    if (id === 'mira' && f.c19_flask && !f.c19_ring && v && v !== 'repair' && !f.c19_letter) {
      return say([['mira', 'c19_mi_letter'], ['narrator', 'c19_letter'], ['hero', 'c19_tw_letter'], ['mira', 'c19_mi_letter2']], () => { f.c19_letter = true; this.game.save(false); });
    }
    switch (s) {
      case 1:
        if (id === 'arthur') { this.sail(npc); return true; }
        return say([id === 'zoe' ? 'c19_zoe_early' : 'c19_mi_early']);
      case 2:
        return say([id === 'arthur' ? 'c19_ar_t0' : id === 'zoe' ? 'c19_zoe_early2' : 'c19_mi_early']);
      case 3: { const n = npc; this.office(n); return true; }
      case 4:
        return say([id === 'arthur' ? 'c19_ar_y0' : id === 'zoe' ? 'c19_zoe_y0' : 'c19_mi_y0']);
      case 5: {
        if (id === 'arthur') { const k = this.nextSpot(); return say([{ sq: 'c19_ar_s1', wl: 'c19_ar_w1', qy: 'c19_ar_k0' }[k]]); }
        return say([id === 'zoe' ? 'c19_zoe_w' : 'c19_mi_w']);
      }
      case 6: if (id === 'zoe' || id === 'mira') { this.down(npc); return true; } return say(['c19_ar_d0']);
      case 7: return say([id === 'arthur' ? 'c19_ar_dn' : id === 'zoe' ? 'c19_zoe_dn' : 'c19_mi_dn']);
      case 7.5: return say([id === 'arthur' ? 'c19_ar_up' : id === 'zoe' ? 'c19_zoe_up' : 'c19_mi_up']);
      case 8: if (id === 'mira' || id === 'zoe') { this.stamp(npc); return true; } return say(['c19_ar_up']);
    }
    return false;
  }
  // 3. the water office: the needles, the flask
  office(npc) {
    const g = this.game, f = this.f;
    this._busy = true; npc?.engage?.();
    this.epi.chain([['zoe', 'c19_zoe_o1'], ['hero', 'c19_tw_o1'], ['arthur', 'c19_ar_o1'], ['mira', 'c19_mi_o1'], ['mira', 'c19_mi_o2'], ...(ITEMS ? [['zoe', 'it23_zoe_o2'], ['narrator', 'it23_n_o1'], ['zoe', 'it23_zoe_o3']] : [['zoe', 'c19_zoe_o2'], ['narrator', 'c19_n_o1'], ['zoe', 'c19_zoe_o3']]), ['mira', 'c19_mi_o3']], () => {
      npc?.release?.();
      g.hero.arms.coldflask = true; this.fullFlask();
      f.c19_flask = true; this._busy = false;
      g.save(false);
      g.found(ITEMS ? 'coldlance' : 'coldflask', ITEMS ? 'it_coldlance' : 'it_coldflask', () => g.hud.toast(ITEMS ? 'it23_toast_how' : 'c19_toast_how', { i: g.hud.kref?.('inventory') ?? '', r: g.hud.kref?.('swap') ?? '', k: g.hud.kref?.('attack') ?? '' }));
      this.story.refreshCast({ walk: true }); g.updateObjective();
    });
  }
  // 6. Zoé's call: down the hatch, Arthur on the ladder
  down(npc) {
    const g = this.game, f = this.f;
    this._busy = true; npc?.engage?.();
    this.epi.chain([['zoe', 'c19_zoe_d1'], ['mira', 'c19_mi_d1'], ['arthur', 'c19_ar_d1'], ['zoe', 'c19_zoe_d2'], ['arthur', 'c19_ar_d2'], ['hero', 'c19_tw_d1'], ['arthur', 'c19_ar_d3'], ['zoe', 'c19_zoe_d3']], () => {
      npc?.release?.();
      this.fullFlask();
      f.c19_down = true; this._busy = false;
      this.look();
      this.story.refreshCast({ walk: true }); g.updateObjective(); g.save(false);
    });
  }
  // 8. the stamp: Kesh's furnace mark, twice the same; the ledger; the next ferry
  stamp(npc) {
    const g = this.game, f = this.f;
    this._busy = true; npc?.engage?.();
    this.epi.chain([['mira', 'c19_mi_e1'], ['hero', 'c19_tw_e1'], ['mira', 'c19_mi_e2'], ['arthur', 'c19_ar_e1'], ['hero', 'c19_tw_e2'], ['arthur', 'c19_ar_e2'], ['zoe', 'c19_zoe_e1'], ['zoe', 'c19_zoe_e2'], ['arthur', 'c19_ar_e3'], ['zoe', 'c19_zoe_e3']], () => {
      npc?.release?.();
      f.c19_done = true; this._busy = false; this._stay = true;   // (the three stay in the office until he leaves it)
      g.save(false);
      g.found('c19ledger', 'it_c19ledger', () => g.hud.toast('c19_toast_next'), { icon: 'ledger19' });
      this.look(); this.story.refreshCast({ walk: true }); g.updateObjective();
    });
  }

  // ---------------------------------------------------------------- the objective, the stars, the journal, the Hint
  head() {
    if (!this.open()) return '';
    const e = this.epi, f = this.f, s = this.stepOf();
    if (s === 0) return e.goal('c19_obj_pre');
    if (s === 9) return e.goal('c19_obj_next') + e.sub(false, BIG ? 'bc_c19_s_next' : 'c19_s_next');
    const sub = (k) => e.sub(false, k);
    let out = e.goal(BIG ? 'bc_c19_obj' : 'c19_obj');
    if (s === 1) out += sub('c19_s_boat');
    else if (s === 2) out += sub('c19_s_trail');
    else if (s === 3) out += sub('c19_s_office');
    else if (s === 4) out += sub('c19_s_yard');
    else if (s === 5) out += SPOTS.map((k) => e.sub(!!f['c19_' + k], SPOT_KEY[k])).join('');
    else if (s === 6) out += sub('c19_s_zoe');
    else if (s === 7) out += sub('c19_s_valves');
    else if (s === 7.5) out += sub('c19_s_ring');
    else if (s === 8) out += sub('c19_s_mira');
    return out;
  }
  markers() {
    if (!this.open()) return null;
    const e = this.epi, f = this.f, s = this.stepOf(), room = this.room(), door = this.officeDoor();
    if (s === 9) return null;
    if (s === 0) { const hd = this.W()?.houses?.[0]?.door; return !room && hd ? e.stars(hd) : []; }
    const inOffice = (id) => (room === OFFICE ? e.stars(e.starNpc(id)) : !room && door ? e.stars(door) : []);
    switch (s) {
      case 1: return !room ? e.stars(e.starNpc('arthur') || QUAY) : [];
      case 2: return !room ? e.stars(this.crack()) : [];
      case 3: return inOffice('zoe');
      case 4: { const sp = this.sparks.find((x) => x.alive && x.present); return !room ? e.stars(sp ? sp.pos : this.yard()) : room === OFFICE ? [] : []; }
      case 5: {
        if (room) return [];
        const P = { sq: this.squarePost(), wl: this.grate(), qy: QSPOT };
        return e.stars(...SPOTS.filter((k) => !f['c19_' + k]).map((k) => P[k]));
      }
      case 6: return inOffice('zoe');
      case 7: { if (room === VALVES) return []; if (room === OFFICE) { const H = this.game.room.valveHatch; return H ? e.stars(H) : []; } return !room && door ? e.stars(door) : []; }
      case 7.5: return room === VALVES ? e.stars(this.ringAt()) : [];
      case 8: return inOffice('mira');
    }
    return [];
  }
  journal() {
    if (!this.on()) return [];
    const f = this.f, out = [{ key: 'c19_j_boat', done: !!f.c19_boat }];
    if (f.c19_boat) out.push({ key: 'c19_j_trail', done: !!f.c19_trail });
    if (f.c19_trail) out.push({ key: ITEMS ? 'it23_j_flask' : 'c19_j_flask', done: !!f.c19_flask });
    if (f.c19_flask) out.push({ key: 'c19_j_yard', done: !!f.c19_yard });
    if (f.c19_yard) for (const k of SPOTS) out.push({ key: SPOT_J[k], done: !!f['c19_' + k] });
    if (this.three()) out.push({ key: 'c19_j_down', done: !!f.c19_down });
    if (f.c19_down) out.push({ key: 'c19_j_furnace', done: !!f.c19_furnace });
    if (f.c19_furnace) out.push({ key: 'c19_j_ring', done: !!f.c19_done });
    if (f.c19_vesk) out.push({ key: 'c19_j_vesk', done: true });
    if (f.c19_letter) out.push({ key: 'c19_j_letter', done: true });
    if (f.c19_done) out.push({ key: 'c19_j_next', done: false });
    return out;
  }
  section() {
    if (!this.on()) return [];
    const n = this.story.number('core');
    return [{ title: BIG ? pageTitle('c19', this.f) : (n ? n + 3 + '. ' : '') + t('c19_title'), lines: this.journal(), where: whereOf('citadel') }];
  }
  items() {
    if (!this.on()) return [];
    const f = this.f, out = [];
    if (f.c19_ring) out.push({ id: 'c19ring', icon: 'ring19' });
    if (f.c19_done) out.push({ id: 'c19ledger', icon: 'ledger19' });
    return out;
  }
  hint() {
    if (!FLOW613 || !this.open()) return null;
    const s = this.stepOf(), room = this.room(), m = (p) => (p ? { x: p.x, z: p.z } : null);
    const H = (k, mark) => ({ id: 'c19:' + k, dir: 'h19_' + k + '_dir', place: 'h19_' + k + '_place', sol: ITEMS && (k === 'yard' || k === 'sq') ? 'it23_' + k + '_sol' : 'h19_' + k + '_sol', mark });
    switch (s) {
      case 0: return H('home', m(this.W()?.houses?.[0]?.door));
      case 1: return H('boat', m(QUAY));
      case 2: return H('trail', m(this.crack()));
      case 3: return H('office', m(this.officeDoor()));
      case 4: return H('yard', m(this.yard()));
      case 5: { const k = this.nextSpot(); return H(k, m(k === 'sq' ? this.squarePost() : k === 'wl' ? this.grate() : QSPOT)); }
      case 6: return H('zoe', m(this.officeDoor()));
      case 7: return H(room === VALVES ? 'fight' : 'valves', room === VALVES ? null : m(this.officeDoor()));
      case 7.5: return H('ring', null);
      case 8: return H('mira', m(this.officeDoor()));
      case 9: return BIG ? { ...H('next', null), place: 'bc_h19_next_place' } : H('next', null);
    }
    return null;
  }
}
// (EMBER: the glass time, for the docs and tests)
export const CH19_EMBER = EMBER;
