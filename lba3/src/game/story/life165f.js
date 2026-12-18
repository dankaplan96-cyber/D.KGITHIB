// LIFE-165 phase B, Bersimon's tent (docs/lba-maturity/LIFE-165.md, `wtent` and "### B5: the loose cloud"): mini-boss B5.
// When Bersimon made the lightning spell (chapter 4), its spark went into his rain-maker, and the little cloud over it
// became a small storm. From chapter 5 it sulks over the rain-maker, dark and grumbling, harming nobody:
//   - Bersimon, the first time he is spoken to in that state: "It's my cloud. It's just having a day." / "Don't touch the
//     crank." His refill, his talk and the sewer trapdoor work as always until the player starts the fight. The crank
//     on the rain-maker, pressed before he has warned of it, gets the warning; pressed again, it lets the storm out;
//   - B5, the loose cloud: a body of the game's own soft particles (one shared draw), carried by the game's `Drone`
//     (its hover, the ball's aim at it, the targeting) with its own pattern. Over the hall's open middle a red ring
//     follows Twinsen on the floor (1.0 s), stops and flashes white (0.9 s), and the cloud's bolt drops into it: the
//     Guardian's dive marks and timings (bossmodels.js createSlamMarks, enemies.js SLAM), from the sky. After each strike
//     it sags low and rains (2 s): the one moment a ball through its middle shrinks it (one hit a sag). Three hits shrink
//     it back into the rain-maker. A ball at any other time puffs through it; fists go through it; the lightning feeds
//     it ("It eats lightning. Of course it does."): the first cast of a visit costs its 3 magic, the rest are given back.
//     The hearth, the trapdoor and Bersimon stay out of the ring's reach; the passage stays free, and walking down it
//     ends the fight (the storm sulks back over the rain-maker). During the fight Bersimon's refill waits ("After. I'm
//     busy being embarrassed."), Tim and Lulu (chapters 5–7) duck behind the long table. A lost fight is the game's own
//     Game Over → Retry: the tent's autosave at the passage door, the storm sulking again until the crank is turned;
//   - after it: the rain-maker's little white cloud comes out again and drifts over the hearth, watering the herbs on
//     the rack above the cauldron. Bersimon refills Twinsen's magic and gives him a flask (his rain-jar line follows
//     phase A's tarp, l165_rainjar). Tim and Lulu have a line about it.
// Window: chapter 5 (steam) on, the spell made (hero.arms.lightning), never in chapter 10 (Bersimon at the fortress
// shelter): the storm sulks there, but there is nobody to fight it in front of. Flags: only l165_wt1 (Bersimon's warning
// heard), l165_wt2 (the reward given) and l165_b_cloud (beaten). The fight's state is never saved.
// Not a chapter. Hooked as phase A's continuation (as life165c.js): the director (index.js) makes it beside phase A, and
// it chains its talk, things, update and room hooks onto phase A's instance (story/life165.js, unchanged: our answer
// first where the fight must hold Bersimon, else its own first, then ours).
// `?life165f=old`, `?life165=old` or `?rooms161=old`: none of this (the rain-maker's white cloud as ROOMS-161 built it).
// Cost: no mesh is added for the cloud: its body is up to ~60 of the game's soft particles at a time (one shared draw
// call, the pool's own), its rain shadow the drone's blob, its ring the slam marks (two meshes while a strike is told).
import * as THREE from 'three';
import { ChapterBase } from './base.js';
import { LIFE165_ON } from '../life165.js';
import { Drone } from '../enemies.js';
import { createSlamMarks } from '../bossmodels.js';
import { ARMS } from '../weapons.js';
import { TrackRunner } from '../../engine/scripts.js';
import { WTENT161 } from '../rooms161d.js';
import '../text/life165f.js';

export const L165F = typeof location === 'undefined' || !/[?&]life165f=old\b/.test(location.search);
export const L165F_ON = LIFE165_ON && L165F;

const PI = Math.PI, T = WTENT161, HX = T.HX, HZ = T.HZ;
// the Guardian's dive (enemies.js SLAM, module-private there; its numbers but one): the ring follows for `rise`, holds
// and flashes for `lock`, the bolt drops in `drop`; R its size on the floor, reach the blow's (his body's edge counts).
// The hold is 1.3 s, not the Guardian's 0.9: in the tent's few metres he is under the ring's middle when it stops, and
// 0.9 + 0.2 s left a run out at 1.76 m, inside the reach (tests/life165f.mjs); 1.5 s lets a walk or a run clear it
const SLAM = { rise: 1.0, lock: 1.3, drop: 0.2, R: 1.8, reach: 2.0, dmg: 2 };
// B5's own: three hits; the sag after a strike (s) and how low; the rest before the next strike, quicker with each hit;
// its size after each hit (its body, its hit volume); its working and climbing heights (the cloud's middle, m). The sag
// is 2.6 s: he has stepped out of the ring, so he turns round before he throws (a half turn walking is near 1.8 s)
const B5 = { hits: 3, rain: 2.6, sag: 1.9, hover: 2.8, top: 3.6, cool: [1.5, 1.2, 0.95], size: [1, 0.8, 0.62], speed: 2.6, hint: 30 };
// where (the tent's own metres from its centre, rooms161d.js buildTent161): the ring's middle is kept to the hall's open
// middle (the weather table's dais to the south rim, the long table's east bench to the east rim) so its reach never
// touches the hearth, the trapdoor, Bersimon or the passage; he draws a strike only standing in FIELD (around it)
const RING = { x0: -0.6, x1: 6.8, z0: -2.8, z1: 5.2 };
const FIELD = { x0: -1.4, x1: 7.4, z0: -3.4, z1: 7.0 };
const OUT_Z = HZ + 1.0;   // (this far down the passage: the fight is off)
const FLY = { x0: -HX + 1.0, x1: HX - 1.0, z0: -HZ + 1.0, z1: HZ - 0.6 };   // (the cloud's own leash: the hall)
const SULK = { x: 4.3, y: 2.75, z: 4.3, s: 0.72 };    // (over the rain-maker: the builder's cloud's place; its size while it sulks)
const MOUTH = { x: 4.3, y: 2.0, z: 4.3 };    // (the rain-maker's funnel: where it shrinks back into)
const HERBS = { x: -5.6, z: -6.35 };         // (over the herb rack above the cauldron)
const CRANK = { x: 5.45, z: 4.1, r: 1.25 };  // (the crank on the rain-maker's east side, a step out from it)
// Tim and Lulu behind the long table while it storms (west of its west bench), and the way there round its south end
const HIDE = { l165_tim: [-4.2, 1.2], l165_lulu: [-4.2, 2.4] };
const WAY = [[-0.4, 4.6], [-4.2, 4.6]];
const LMP = ARMS.lightning?.mp ?? 3;

// ---------------------------------------------------------------- the cloud: the game's drone, as B5
// (its hull and aim line put away: its body is the module's particles. pos.y is the cloud's underside, so the game's
//  hit band, pos.y … pos.y + hitH, is its body, and pos.y + hover its middle: the ball, the lightning and the lock aim there)
class LooseCloud extends Drone {
  constructor(game, def, mod) {
    super(game, def);
    game.scene.remove(this.rig.root); game.scene.remove(this.aimLine);
    this.rig = { root: new THREE.Group(), anim: 'idle', actionT: 0, mood: 'alert', k: 0, _ac: null, play() {}, update() {}, hitFlash() {} };
    this.mod = mod; this.marks = createSlamMarks(game.scene);
    this.material = 'none'; this.bodyR = 0; this.group = 'l165f';
    this.shadow.scale.multiplyScalar(2.6); this.shadow.visible = false;
    this.reset(def.x, def.z, def.floor);
    this.setPresent(false);
  }
  reset(x, z, floor) {
    this.pos.x = x; this.pos.z = z; this.floor = floor;
    this.state = 'chase'; this.stateT = 0; this.coolT = 1.3; this.hits = 0; this.opened = false; this.swell = 0;
    this.cy = SULK.y; this.s = SULK.s; this.spot = null; this.waveT = 1; this.kb.set(0, 0);
    this.marks.hideAll(); this.sync5();
  }
  get size() { return B5.size[Math.min(this.hits, B5.size.length - 1)]; }
  get hover() { return 0.9 * this.s; }
  set hover(v) { /* (its height is cy: the Drone's own hover is not used) */ }
  get hitH() { return 1.8 * this.s; }
  get hitR() { return 1.25 * this.s; }
  get markY() { return this.hover + 0.9; }
  setPresent(on) { this.present = on; this.shadow.visible = on && this.alive; if (!on) this.marks?.hideAll(); }
  alert() {}
  sees() { return false; }
  pulse() {}
  squeal() { return false; }
  damage() {}
  // a ball (or a dart): in its sag, the first one through it shrinks it; any other time it puffs through. The lightning
  // (the arsenal's charged shot) feeds it
  ballHit(ball, p) {
    if (!this.alive) return 'immune';
    if (ball?.arsenal && ball.charged) return this.mod.ate(this, p);
    if (this.state !== 'stunned' || this.opened) { this.mod.puffed(this, p); return 'immune'; }
    this.opened = true; this.mod.struck(this, p);
    return 'hit';
  }
  melee() { this.mod.fists(this); return 'immune'; }
  update(dt) {
    if (!this.present || !this.alive) return;
    const g = this.game, h = g.hero, M = this.mod, S = SLAM, H = M.L(h.pos);
    this.stateT += dt; this.swell = Math.max(0, this.swell - dt);
    this.s += (this.size - this.s) * Math.min(1, dt * 2.5);
    let tx = null, tz = null, sp = B5.speed, cyTo = B5.hover;
    switch (this.state) {
      case 'chase':
        // near him, on the camera's far side and low enough for a ball to reach (it puffs through: the lesson that only its
        // sag counts); right over him it was out of a throw's reach and hid him. The next strike once it has rested and he
        // stands in the open middle
        tx = H.x; tz = H.z - 1.8; this.coolT -= dt;
        if (this.coolT <= 0 && !h.dead && M.inField(H) && (g.combatDir?.canAttack(this) ?? true)) {
          this.state = 'aim'; this.stateT = 0; g.audio.play('diveRise', this.pos); g.audio.play('growl', this.pos);
        }
        break;
      case 'aim': {
        // the ring follows him (kept to the open middle); the cloud climbs and drifts over it
        const k = Math.min(1, this.stateT / S.rise), c = M.ringAt(H);
        this.marks.target(c.x, h.pos.y, c.z, S.R, k, false, this.stateT);
        tx = c.lx; tz = c.lz; cyTo = B5.top; sp = 3.2;
        if (this.stateT > S.rise) { this.spot = { x: c.x, y: h.pos.y, z: c.z, lx: c.lx, lz: c.lz }; this.state = 'warn'; this.stateT = 0; g.audio.play('diveLock', this.pos); }
        break; }
      case 'warn': {
        // set: the ring holds where he stood and flashes; the cloud slides over it, crackling inside
        const s = this.spot; this.marks.target(s.x, s.y, s.z, S.R, 1, true, this.stateT);
        tx = s.lx; tz = s.lz; cyTo = B5.top; sp = 4.5;
        if (this.stateT > S.lock) { this.state = 'strike'; this.stateT = 0; g.audio.play('diveDrop', this.pos); }
        break; }
      case 'strike': {
        const s = this.spot; this.marks.target(s.x, s.y, s.z, S.R, 1, true, this.stateT);
        tx = s.lx; tz = s.lz; cyTo = B5.top - 0.3;
        if (this.stateT > S.drop) {
          this.marks.hide(); this.waveT = 0; this.waveAt = { x: s.x, y: s.y, z: s.z };
          M.bolt(this, s);
          if (!h.dead && Math.hypot(h.pos.x - s.x, h.pos.z - s.z) < S.reach && Math.abs(h.pos.y - s.y) < 1.5) h.damage(S.dmg, { x: s.x, y: s.y, z: s.z }, true);
          g.combatDir?.done?.(this);
          this.state = 'stunned'; this.stateT = 0; this.opened = false;
        }
        break; }
      case 'stunned':
        // spent: it sags low over the spot and rains (the opening), then climbs again
        tx = this.spot?.lx ?? null; tz = this.spot?.lz ?? null; cyTo = B5.sag; sp = 1.2;
        if (this.stateT > B5.rain) { this.state = 'chase'; this.stateT = 0; this.coolT = B5.cool[Math.min(this.hits, 2)] * (g.combatDir?.diff?.cool ?? 1); }
        break;
    }
    this.cy += (cyTo - this.cy) * Math.min(1, dt * (this.state === 'stunned' ? 2.2 : 1.6));
    if (tx != null) {
      const L = M.L(this.pos), dx = tx - L.x, dz = tz - L.z, d = Math.hypot(dx, dz), step = Math.min(d, sp * dt);
      if (d > 0.02) { this.pos.x += (dx / d) * step; this.pos.z += (dz / d) * step; }
    }
    const L = M.L(this.pos), c = M.c;
    this.pos.x = c.x + Math.min(FLY.x1, Math.max(FLY.x0, L.x)); this.pos.z = c.z + Math.min(FLY.z1, Math.max(FLY.z0, L.z));
    if (this.waveT < 1) { this.waveT = Math.min(1, this.waveT + dt / 0.4); const w = this.waveAt; this.marks.wave(w.x, w.y, w.z, 3.2, this.waveT); }
    this.sync5();
  }
  sync5() {
    const y0 = this.floor ?? 0;
    this.pos.y = y0 + this.cy - this.hover;
    this.shadow.position.set(this.pos.x, y0 + 0.03, this.pos.z);
  }
}

// ---------------------------------------------------------------- the tent
export class Life165F extends ChapterBase {
  constructor(story) {
    super(story);
    this.E = null; this.fight = false; this.visit = 0; this._n = {}; this._acc = 0; this._rain = 0; this._grumble = 4; this._told = {}; this._hintT = 0;
    this.body = { mode: 'none', x: 0, y: 0, z: 0, s: SULK.s, t: 0 }; this._cloud = null; this._bar = undefined; this._y0 = 0;
    if (!L165F_ON) return;
    // (phase A's hooks carry ours, as life165c.js: under the switches nothing is chained)
    const A = story.l165, me = this;
    const wrap = (name, fn) => { const own = A[name].bind(A); A[name] = (...a) => fn(own, ...a); };
    wrap('giftFirst', (own, npc) => me.talkHold(npc) || own(npc));
    wrap('talkFirst', (own, npc) => me.kidTalk(npc) || own(npc) || me.talkLate(npc));
    wrap('spotFor', (own, id) => me.kidSpot(id, own(id)));
    wrap('interactables', (own, c, d) => { own(c, d); me.interactables(c, d); });
    wrap('interact', (own, it) => me.interact(it) || own(it));
    wrap('update', (own, dt) => { own(dt); me.update(dt); });
    wrap('onEnterRoom', (own, id) => { own(id); me.onEnterRoom(id); });
    wrap('onExitRoom', (own, id) => { own(id); me.onExitRoom(id); });
    wrap('applyFlags', (own) => { own(); me.applyFlags(); });
  }
  get on() { return L165F_ON; }
  get A() { return this.story.l165; }
  get c() { return this.game.room?.center || { x: 0, z: 0 }; }
  ix(key) { return this.story.chapters.findIndex((c) => c.key === key); }
  from(key) { const i = this.ix(key); return i >= 0 && this.story.index >= i; }
  able() { const b = this.game.hero?.body; return !b || b === 'twinsen'; }
  R() { const R = this.game.room; return R?.id === 'wtent' && R.center ? R : null; }
  L(p) { const c = this.c; return { x: p.x - c.x, z: p.z - c.z }; }
  W(x, z) { const c = this.c; return { x: c.x + x, z: c.z + z }; }
  turn(id) { return (this._n[id] = (this._n[id] ?? -1) + 1); }
  beaten() { return !!this.f.l165_b_cloud; }
  // the storm sulks: chapter 5 on, the spell made, not beaten
  storm() { return this.on && this.from('steam') && !!this.game.hero?.arms?.lightning && !this.beaten(); }
  // and it can be fought: Bersimon in his tent (not chapter 10), Twinsen himself
  fightable() { return this.storm() && this.able() && this.story.cur?.key !== 'throttle' && !!this.ber(); }
  ber() { const b = this.npc('bersimon'); if (!b?.present || !this.R()) return null; const q = this.L(b.pos); return Math.abs(q.x) < HX && Math.abs(q.z) < HZ ? b : null; }
  inField(H) { return H.x > FIELD.x0 && H.x < FIELD.x1 && H.z > FIELD.z0 && H.z < FIELD.z1; }
  ringAt(H) { const lx = Math.min(RING.x1, Math.max(RING.x0, H.x)), lz = Math.min(RING.z1, Math.max(RING.z0, H.z)), w = this.W(lx, lz); return { lx, lz, x: w.x, z: w.z }; }
  floorY() { const R = this.R(), s = R?.spawn, y = s ? this.game.physics.groundAt(s.x, s.z, 3) : NaN; return Number.isFinite(y) ? y : 0; }

  // ---------------------------------------------------------------- the director's hooks (through phase A's)
  onEnterRoom(id) {
    this.stop(true);
    this.visit++; this._told = {}; this._hintT = 0;
    if (id !== 'wtent' || !this.R()) return;
    this.setup();
  }
  onExitRoom() { this.stop(true); }
  applyFlags() { if (this.R()) { this.stop(true); this.setup(); } }
  // flags → the room: the storm over the rain-maker (or the white cloud over the herbs, or as built)
  setup() {
    const R = this.R(); if (!R) return;
    if (!R._l165f) { R._l165f = true; R.updaters.push((dt) => this.draw(dt)); }   // (its body is drawn every frame, a dialog too)
    const B = this.body, cl = R.rainCloud;
    this._cloud = cl || null; this._y0 = this.floorY();
    if (this.storm()) { B.mode = 'sulk'; const w = this.W(SULK.x, SULK.z); B.x = w.x; B.z = w.z; B.y = this._y0 + SULK.y; B.s = SULK.s; if (cl) cl.visible = false; }
    else if (this.on && this.beaten()) { B.mode = 'after'; this._fly = null; if (cl) { cl.visible = true; cl.position.x = HERBS.x; cl.position.z = HERBS.z; } }
    else { B.mode = 'none'; if (cl) { cl.visible = true; cl.position.x = SULK.x; cl.position.z = SULK.z; } }
  }
  update(dt) {
    const g = this.game;
    if (!this.fight) return;
    const E = this.E, R = this.R();
    if (!R || !E || !g.enemies.includes(E)) { this.stop(true); if (R) this.setup(); return; }   // (a load: the list made again)
    if (g.state !== 'play' || g.trans) return;
    // walked down the passage: the fight is off, the storm sulks back over the rain-maker
    if (this.L(g.hero.pos).z > OUT_Z) { this.stop(false); return; }
    if ((this._hintT += dt) > B5.hint && !g.hero.dead) { this._hintT = -60; g.hud.toast('l165f_hint', null, 7000); }
    this.bar(Math.max(0, B5.hits - E.hits) / B5.hits);
  }
  // ---------------------------------------------------------------- the fight
  start() {
    const g = this.game, R = this.R(); if (!R || this.fight || !this.fightable()) return;
    const B = this.body, y0 = this._y0 ?? this.floorY();
    if (!this.E) this.E = new LooseCloud(g, { id: 'l165f_cloud', kind: 'drone', x: B.x, z: B.z, hp: B5.hits, group: 'l165f', floor: y0 }, this);
    const E = this.E;
    E.reset(B.x, B.z, y0); E.cy = B.y - y0; E.s = B.s;
    E.setPresent(true);
    if (!g.enemies.includes(E)) g.enemies.push(E);
    this.fight = true; this._hintT = 0; B.mode = 'fight';
    g.audio.play('thunder', E.pos); g.camRig.shake(0.3);
    g.particles.burst(E.pos.x, E.pos.y + E.hover, E.pos.z, '#dfe8ff', 14, 3.5);
    this.kids(true);
  }
  // the fight put away: quiet (a way out, a load) or he walked out (the storm drifts back over the rain-maker)
  stop(quiet) {
    const g = this.game, E = this.E, was = this.fight;
    this.fight = false; this.bar(null);
    if (E) {
      E.setPresent(false); E.marks.hideAll(); g.combatDir?.done?.(E);
      const i = g.enemies.indexOf(E); if (i >= 0) g.enemies.splice(i, 1);
    }
    if (!was) return;
    if (!quiet && this.R()) { const B = this.body; B.mode = 'home'; B.t = 0; B.from = { x: B.x, y: B.y, z: B.z, s: B.s }; this.kids(false); }
  }
  // the strike: its bolt from the cloud into the ring, the shock ring, thunder
  bolt(E, s) {
    const g = this.game, from = new THREE.Vector3(E.pos.x, E.pos.y + 0.2, E.pos.z), to = new THREE.Vector3(s.x, s.y + 0.05, s.z);
    g.weapons?.arc?.(from, to);
    g.audio.play('diveImpact', s); g.audio.play('thunder', s); g.camRig.shake(0.45);
    g.particles.burst(s.x, s.y + 0.2, s.z, '#dff6ff', 22, 5); g.particles.burst(s.x, s.y + 0.1, s.z, '#9aa4b0', 10, 1.0);
  }
  // a ball through it in its sag: it shrinks; the third sends it back into the rain-maker
  struck(E, p) {
    const g = this.game;
    E.hits++; E.swell = 0; this._hintT = 0;
    g.particles.burst(p.x, p.y, p.z, '#eef4ff', 16, 3); g.audio.play('steam', p);
    if (E.hits >= B5.hits) this.won(); else g.camRig.shake(0.15);
  }
  puffed(E, p) {
    const g = this.game; g.particles.burst(p.x, p.y, p.z, '#8a94a2', 6, 1.0);
    if (!this._told.rain) { this._told.rain = true; g.hud.toast('l165f_toast_rain', null, 4000); }
  }
  fists(E) {
    const g = this.game, h = g.hero; g.particles.burst(h.pos.x, h.pos.y + 1.4, h.pos.z, '#8a94a2', 6, 1.0);
    if (!this._told.fists) { this._told.fists = true; g.hud.toast('l165f_toast_fists', null, 4000); }
  }
  // the lightning feeds it: the lesson's 3 magic once a visit, the rest given back
  ate(E, p) {
    const g = this.game, h = g.hero;
    E.swell = 0.8;
    g.particles.burst(p.x, p.y, p.z, '#dff6ff', 10, 2.5); g.audio.play('growl', p);
    if (this._told.lightning) { h.mp = Math.min(h.mpMax, h.mp + LMP); g.hud.stats?.(h); }
    else { this._told.lightning = true; g.hud.toast('l165f_toast_lightning', null, 4000); }
    return 'immune';
  }
  won() {
    const g = this.game, f = this.f, E = this.E, B = this.body;
    f.l165_b_cloud = true;
    E.state = 'dead';
    this.stop(true);
    B.mode = 'shrink'; B.t = 0; B.from = { x: E.pos.x, y: E.pos.y + E.hover, z: E.pos.z, s: E.s };
    g.audio.play('waterRun', E.pos);
    this.kids(false);
    g.save(false);
    const ber = this.ber();
    if (ber && this.able()) this.chain([['hero', 'l165f_tw_won'], ['bersimon', 'l165f_ber_after']], () => this.reward());
    else this.chain([['hero', 'l165f_tw_won']]);
  }
  // Bersimon's thanks: his refill and one flask (once)
  reward() {
    const g = this.game, f = this.f, h = g.hero, b = this.ber();
    if (f.l165_wt2 || !b) return;
    this.chain([['bersimon', f.l165_rainjar ? 'l165f_ber_flask_jar' : 'l165f_ber_flask']], () => {
      f.l165_wt2 = true;
      h.mp = h.mpMax; g.audio.play('heal'); g.hud.toast('wz_toast_magic'); g.hud.stats?.(h);
      const a = Math.atan2(h.pos.x - b.pos.x, h.pos.z - b.pos.z);
      g.audio.play('bonus');
      g.pickups.spawn('flask', b.pos.x + Math.sin(a) * 0.4, b.pos.y + 1.2, b.pos.z + Math.cos(a) * 0.4, { fly: { vx: Math.sin(a) * 1.13, vy: 3.15, vz: Math.cos(a) * 1.13 }, value: 1, life: Infinity, loot: 'l165f_flask', where: g.where?.() });
      g.save(false);
    });
  }
  bar(v) { if (v === this._bar) return; this._bar = v; this.game.hud.boss?.(v, 'l165f_boss_name'); }

  // ---------------------------------------------------------------- Tim and Lulu (phase A's indoor selves, chapters 2–7)
  kidSpot(id, s) {
    if (!s || !HIDE[id] || !this.fight || !this.R()) return s;
    const w = this.W(...HIDE[id]);
    return { ...s, x: w.x, z: w.z, a: PI / 2 };
  }
  // they walk round the long table's south end: behind it while it storms, back to the rain-maker after
  kids(hide) {
    for (const id of Object.keys(HIDE)) {
      const n = this.npc(id); if (!n?.present) continue;
      const to = hide ? this.W(...HIDE[id]) : this.A.spotFor(id);
      if (!to) continue;
      const pts = (hide ? WAY : [...WAY].reverse()).map(([x, z]) => this.W(x, z));
      // (a walk of the story's, as ballastra.js: 'walk' keeps them on it with Twinsen close by, who would otherwise have
      //  them stand and turn to him; let go at its end. Quick: it is a storm)
      n.forceAnim = 'walk';
      n.track = new TrackRunner([...pts.map((p) => ({ op: 'goto', x: p.x, z: p.z, speed: 1.6, near: 0.4 })), { op: 'goto', x: to.x, z: to.z, speed: 1.6, near: 0.3 }, { op: 'face', a: hide ? PI / 2 : (to.a ?? 0) }, { op: 'call', fn: (q) => { if (q.forceAnim === 'walk') q.forceAnim = null; } }]);
    }
  }
  kidTalk(npc) {
    if (!this.on || !this.able() || !this.R()) return false;
    const id = npc?.def?.id;
    if (!HIDE[id] || this.fight) return false;
    const after = this.beaten(), now = this.storm();
    if (!after && !now) return false;
    const o = this.npc(id === 'l165_tim' ? 'l165_lulu' : 'l165_tim');
    if (!o?.present || this.turn('kids') % 2) return false;
    const k = after ? 'after' : 'storm';
    this.chain([['l165_tim', 'l165f_tim_' + k], ['l165_lulu', 'l165f_lulu_' + k]]);
    return true;
  }

  // ---------------------------------------------------------------- Bersimon
  // (asked first: while the storm is loose his refill waits; once it is beaten, his thanks)
  talkHold(npc) {
    if (!this.on || npc?.def?.id !== 'bersimon' || !this.R() || !this.able()) return false;
    if (this.fight) { if (this.ownFirst(npc)) return true; this.chain([['bersimon', 'l165f_ber_busy']]); return true; }
    if (this.beaten() && !this.f.l165_wt2 && this.ber()) { if (this.ownFirst(npc)) return true; this.chain([['bersimon', 'l165f_ber_after']], () => this.reward()); return true; }
    return false;
  }
  // (after everyone else's: the storm's lines, his refill as always with them)
  talkLate(npc) {
    if (!this.on || npc?.def?.id !== 'bersimon' || !this.R() || !this.able()) return false;
    const g = this.game, f = this.f, h = g.hero;
    const refill = () => { if (h.mp < h.mpMax) { h.mp = h.mpMax; g.audio.play('heal'); g.hud.toast('wz_toast_magic'); g.hud.stats?.(h); } };
    if (this.fightable() && !f.l165_wt1) { if (this.ownFirst(npc)) return true; refill(); this.chain([['bersimon', 'l165f_ber_day'], ['bersimon', 'l165f_ber_crank']], () => { f.l165_wt1 = true; g.save(false); }); return true; }
    if (this.beaten() && f.l165_wt2 && this.turn('ber') % 2 === 0) { if (this.ownFirst(npc)) return true; refill(); this.chain([['bersimon', 'l165f_ber_herbs']]); return true; }
    return false;
  }

  // ---------------------------------------------------------------- the crank
  interactables(consider, dist) {
    if (!this.R() || this.fight || !this.fightable()) return;
    const w = this.W(CRANK.x, CRANK.z);
    consider(dist(w.x, w.z), CRANK.r, { kind: 'l165f', id: 'crank', x: w.x, z: w.z, label: 'p_crank' });
  }
  interact(it) {
    if (!this.on || it?.kind !== 'l165f') return false;
    const g = this.game, f = this.f, h = g.hero;
    if (it.id !== 'crank' || this.fight || !this.fightable()) return true;
    if (!f.l165_wt1) { g.audio.play('clunk'); this.chain([['bersimon', 'l165f_ber_crank']], () => { f.l165_wt1 = true; g.save(false); }); return true; }
    h.act?.('use', 0.8, null, 0.4); g.audio.play('lever');
    this.chain([['hero', 'l165f_tw_crank'], ['bersimon', 'l165f_ber_loose']], () => this.start());
    return true;
  }

  // ---------------------------------------------------------------- the cloud's body (a room updater: every frame)
  draw(dt) {
    const g = this.game, B = this.body, P = g.particles;
    if (!this.R() || !P || dt <= 0) return;
    B.t += dt;
    const E = this.E;
    let rain = false, tell = 0, dark = 1;
    switch (B.mode) {
      case 'none': return;
      case 'after': return this.after(dt);
      case 'sulk': { const w = this.W(SULK.x, SULK.z), y = this._y0 + SULK.y + Math.sin(B.t * 0.7) * 0.08; B.x += (w.x - B.x) * Math.min(1, dt * 2); B.z += (w.z - B.z) * Math.min(1, dt * 2); B.y += (y - B.y) * Math.min(1, dt * 2); B.s += (SULK.s - B.s) * Math.min(1, dt * 2); break; }
      case 'fight': {
        if (!E) { B.mode = 'sulk'; break; }
        B.x = E.pos.x; B.y = E.pos.y + E.hover; B.z = E.pos.z; B.s = E.s * (1 + 0.25 * Math.min(1, E.swell));
        rain = E.state === 'stunned'; tell = E.state === 'aim' ? Math.min(1, E.stateT / SLAM.rise) : E.state === 'warn' || E.state === 'strike' ? 1 : 0;
        break; }
      case 'home': case 'shrink': {
        // (back over the rain-maker after a walk-out; or, beaten, down into its funnel)
        const k = Math.min(1, B.t / (B.mode === 'home' ? 1.6 : 1.3)), e = k * k * (3 - 2 * k), F = B.from, to = B.mode === 'home' ? SULK : MOUTH, w = this.W(to.x, to.z), y = this._y0 + to.y;
        B.x = F.x + (w.x - F.x) * e; B.z = F.z + (w.z - F.z) * e; B.y = F.y + (y - F.y) * e;
        B.s = F.s + ((B.mode === 'home' ? SULK.s : 0.08) - F.s) * e;
        if (B.mode === 'shrink') dark = 1 - e;
        if (k >= 1) { if (B.mode === 'home') B.mode = 'sulk'; else { B.mode = 'after'; this._fly = { t: 0 }; if (this._cloud) { this._cloud.visible = true; this._cloud.position.x = SULK.x; this._cloud.position.z = SULK.z; } return; } }
        break; }
    }
    // its body: soft dark puffs in a flattened ball round its middle, each living about a second, carried with it (a
    // bounded count: the rate × their life, about 50 at full size). Big, long-lived and overlapping, so it reads as one
    // dark mass and not as steam (the first pictures, small short puffs: a grey wisp)
    const s = B.s, rate = 45 * Math.max(0.35, s);
    this._acc = Math.min(6, this._acc + rate * dt);
    const vx = (B.x - (B._px ?? B.x)) / dt, vz = (B.z - (B._pz ?? B.z)) / dt; B._px = B.x; B._pz = B.z;
    for (; this._acc >= 1; this._acc--) {
      const u = Math.random() * 2 * PI, v = Math.acos(2 * Math.random() - 1), r = Math.cbrt(Math.random());
      const ox = Math.sin(v) * Math.cos(u) * r * 1.05 * s, oy = Math.cos(v) * r * 0.42 * s, oz = Math.sin(v) * Math.sin(u) * r * 1.05 * s;
      const lit = 0.5 + oy / Math.max(0.1, 0.84 * s);   // (lighter on top)
      const base = [0.02 + 0.05 * lit, 0.025 + 0.05 * lit, 0.04 + 0.07 * lit].map((q) => q * (1 + 1.4 * (1 - dark)));
      P.spawn({ x: B.x + ox, y: B.y + oy, z: B.z + oz, vx: vx * 0.9 + (Math.random() - 0.5) * 0.2, vy: (Math.random() - 0.5) * 0.1, vz: vz * 0.9 + (Math.random() - 0.5) * 0.2,
        color: base, a: 0.7 * dark + 0.15, s0: (0.7 + Math.random() * 0.3) * s + 0.1, s1: (0.95 + Math.random() * 0.35) * s + 0.12, life: 0.9 + Math.random() * 0.4, drag: 2, add: 0, cell: 1, fi: 0.2, fo: 0.6 });
    }
    // its tell: lightning flickering inside, quicker as the ring fills; while it sulks, now and then, with a grumble
    const flick = tell > 0 ? 4 + 14 * tell : B.mode === 'sulk' ? 0.6 : 0;
    if (flick && Math.random() < flick * dt) P.spawn({ x: B.x + (Math.random() - 0.5) * s, y: B.y + (Math.random() - 0.5) * 0.4 * s, z: B.z + (Math.random() - 0.5) * s, color: '#e4f0ff', a: 0.9, s0: 0.5 * s + 0.2, s1: 0.2, life: 0.12, add: 1, cell: 0 });
    if (B.mode === 'sulk' && g.state === 'play' && (this._grumble -= dt) <= 0) { this._grumble = 7 + Math.random() * 5; g.audio.play('growl', { x: B.x, z: B.z }); }
    // the rain in its sag (the opening)
    if (rain) {
      this._rain = Math.min(4, this._rain + 40 * dt);
      for (; this._rain >= 1; this._rain--) {
        const a = Math.random() * 2 * PI, r = Math.sqrt(Math.random()) * 0.95 * s;
        P.spawn({ x: B.x + Math.cos(a) * r, y: B.y - 0.3 * s, z: B.z + Math.sin(a) * r, vy: -5, color: '#a8c8ea', a: 0.7, s0: 0.07, s1: 0.05, life: 0.3, grav: 6, add: 0.5, cell: 0 });
      }
    }
  }
  // beaten: the rain-maker's own white cloud drifts from its funnel over the hearth and waters the herbs
  after(dt) {
    const cl = this._cloud, P = this.game.particles; if (!cl) return;
    if (this._fly) {
      const k = Math.min(1, (this._fly.t += dt) / 5), e = k * k * (3 - 2 * k);
      cl.position.x = SULK.x + (HERBS.x - SULK.x) * e; cl.position.z = SULK.z + (HERBS.z - SULK.z) * e;
      if (k >= 1) this._fly = null;
      return;
    }
    // (a thin drizzle onto the rack: a few drops at a time)
    if (Math.random() < dt * 9) {
      const w = this.W(cl.position.x + (Math.random() - 0.5) * 0.6, cl.position.z + (Math.random() - 0.5) * 0.3);
      P.spawn({ x: w.x, y: this._y0 + cl.position.y - 0.2, z: w.z, vy: -2.6, color: '#b4d4f0', a: 0.6, s0: 0.05, s1: 0.04, life: 0.26, grav: 5, add: 0.4, cell: 0 });
    }
  }
}
