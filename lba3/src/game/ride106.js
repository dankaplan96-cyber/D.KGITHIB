// ORDER-106 (VEHICLES-191 §3.4, V3; the models: ORDER-94, mount94.js): the blue strider, ridden on Desert Island's low
// plain. On by default; `?ride106=old` (or =0): the game before (no strider, the Dino-Fly's flight in LBA2's tack).
//
// Where (the user, 3.12: Desert Island, as the design; Citadel has no open meadow): the low plain south-west of Kesh, from
// his spot on the beach below the village (RIDE.post). He goes only where the ground is the low plain's (RIDE.lowMin to
// RIDE.lowMax over the sea: Kesh, the dig's rim and the ridge stand higher), not too steep, clear of anything solid and of
// people, and never into the places the design keeps him out of (NOGO: the post, the dig, the camp, the condenser hall, the
// gateway, the old school, the oasis and the pump, the yacht's board, the Dino-Fly's perch). Where he may not go he stops
// short and stands; Twinsen gets off where he likes.
// When: once chapter 5 is behind (the oasis saved: "the village owes Twinsen"), in every later chapter and in free play.
//
// The ride (Game.heroHold, as the rope climb and Kell's lift: the body held while it runs):
//   E by him (on foot, on the ground, not as Zoé, no fight on)  he kneels, Twinsen gets on (RIDE.mountT)
//   up / the stick ahead     walk (1.5 m/s); with Space (the pad's A) held: gallop (6.2 m/s)
//   left / right             turn (Classic: as Twinsen turns; Modern: toward the stick's direction, then on)
//   down                     a few steps back
//   E                        he kneels, Twinsen gets off beside him (the left side, else the right, else behind)
// Twinsen's own position is the ground under the strider's middle all the while, so a save, the camera and the
// objective see him there; a save made riding loads him on foot at that spot and the strider back at his spot.
// Left somewhere, the strider stays until Twinsen is RIDE.far away, then is back at his spot (unseen).
//
// Cost: the strider is one skinned mesh on the shared LbaMaterial (mount94.js: one draw, no new program; its model is
// fetched when he is first built, not at startup), in Desert Island's group, so it is hidden with the region. Nothing on
// Twinsen changes: the riding pose is the rig's own 'sit' (as on the Dino-Fly's back).
import * as THREE from 'three';
import { loadStrider, buildStrider, STRIDER_GAITS } from './mount94.js';
import { PERCHES } from './dinofly206.js';
import { angleDiff } from '../engine/math.js';
import { PAD1412 } from '../engine/input.js';
import './text/ride106.js';

const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('ride106') || ''; } catch { return ''; } })();
export const RIDE106 = Q !== 'old' && Q !== '0';

const PI = Math.PI;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const GAIT_V = (g) => STRIDER_GAITS[g].hz * STRIDER_GAITS[g].stride;   // (m/s at the gait's own rate: walk 1.52, gallop 6.16)

export const RIDE = {
  post: { x: 3318, z: 30, a: 0.15 },        // his spot on the beach below Kesh, facing the plain (south)
  lowMin: 0.3, lowMax: 3.6,                 // m: the low plain's ground (the sea's edge .. below Kesh's 5 m plain)
  slope: 0.55,                              // the steepest ground he takes (rise per metre)
  bodyR: 0.55,                              // m: what must be clear round each of his three points (chest, middle, rump)
  reach: 2.6,                               // m: E reaches him from this far (his middle)
  back: 0.9,                                // m/s: his steps back
  accel: 3.2, brake: 6.0,                   // m/s²
  turn: { still: 1.9, walk: 1.6, gallop: 1.0 },   // rad/s
  far: 45,                                  // m: left this far behind, he is back at his spot
  mountT: 0.8, dismountT: 0.6,              // s
  sitDrop: 0.5,                             // m: Twinsen's rig below the saddle's top (the 'sit' pose's hips are at 0.48)
};

// the places the design keeps him out of ("it cannot enter the post, the dig or the hall"): [x, z, r] from the region's
// own marks, the post a box (+3 m)
function noGo(R) {
  const c = [], at = (o, r) => { if (o && o.x != null) c.push([o.x, o.z, r]); };
  at(R.dig, 26); at(R.camp, 11); at(R.ruins, 15); at(R.gateway, 9); at(R.school, 10); at(R.oasis, (R.oasis?.r || 8) + 4);
  at(R.pump, 7); at(R.yacht, 6); at(R.bore, 6); at(R.dock, 9);
  for (const p of PERCHES) if (p.region === 'desert') { at(p.spot, 6); if (p.post) at(p.post, 3); }
  const P = R.post, box = P ? [P.x0 - 3, P.z0 - 3, P.x1 + 3, P.z1 + 3] : null;
  return { c, box };
}

export class RideService {
  constructor(story) {
    this.story = story; this.game = story.game;
    this.on = RIDE106;
    this.S = null;            // the strider (mount94.js), built on Desert Island once the ride is open
    this.riding = false; this.phase = null; this.t = 0;
    this.x = RIDE.post.x; this.z = RIDE.post.z; this.yaw = RIDE.post.a; this.v = 0;
    this.bumpT = 0; this.sniffT = 6; this.toldNo = -99; this.rate = 1; this.pitch = 0; this.y = 0;
    this._hold = (dt, input) => this.hold(dt, input);
    this._circ = [[0, 0, 0, 0], [0, 0, 0, 0]];
    this._seat = new THREE.Vector3();
    this.rec = { mounts: 0, dismounts: 0, stops: 0, gallopT: 0, walkT: 0, maxV: 0 };   // (for tests)
  }
  get f() { return this.game.flags; }
  idx(key) { return this.story.chapters.findIndex((c) => c.key === key); }
  // chapter 5 behind (the oasis saved), in this campaign's order
  open() {
    if (!this.on) return false;
    const i = this.idx('steam');
    return i >= 0 && this.story.index > i;
  }
  inDesert() { return this.game.room?.id === 'desert'; }
  region() { return this.game.regions?.built?.('desert'); }

  // ---------------------------------------------------------------- building (Desert Island's group)
  ensure() {
    if (this.S || !this.open() || !this.inDesert()) return this.S;
    const R = this.region(); if (!R?.group) return null;
    this.R = R; this.ng = noGo(R);
    const o = R.group.position;
    this.S = buildStrider(R.group, { x: RIDE.post.x - o.x, y: this.game.physics.groundAt(RIDE.post.x, RIDE.post.z, 40) - o.y, z: RIDE.post.z - o.z, ry: RIDE.post.a });
    this.S.root.traverse?.((m) => { if (m.isMesh) m.castShadow = true; });
    this.home();
    R.updaters?.push((dt) => this.idle(dt));
    loadStrider();
    return this.S;
  }
  // back at his spot
  home() {
    this.x = RIDE.post.x; this.z = RIDE.post.z; this.yaw = RIDE.post.a; this.v = 0;
    this.place(0);
    this.S?.set('idle');
  }
  // the strider's root at (x, z), on the ground, pitched to the slope along his heading
  place(dt) {
    const S = this.S; if (!S) return;
    const P = this.game.physics, o = this.R.group.position, fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    const y = P.groundAt(this.x, this.z, 40), yf = P.groundAt(this.x + fx * 1.1, this.z + fz * 1.1, 40), yb = P.groundAt(this.x - fx * 1.1, this.z - fz * 1.1, 40);
    const pitch = clamp(Math.atan2(yb - yf, 2.2), -0.3, 0.3);
    this.pitch = dt ? this.pitch + (pitch - (this.pitch || 0)) * (1 - Math.exp(-8 * dt)) : pitch;
    S.root.position.set(this.x - o.x, Math.max(y, (yf + yb) / 2) - o.y, this.z - o.z);
    S.root.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    this.y = y;
  }

  // ---------------------------------------------------------------- where he may stand
  okPoint(x, z) {
    const P = this.game.physics, h = P.groundAt(x, z, 40);
    if (!(h > RIDE.lowMin && h < RIDE.lowMax)) return false;
    const s = Math.max(Math.abs(P.groundAt(x + 0.6, z, 40) - h), Math.abs(P.groundAt(x, z + 0.6, 40) - h)) / 0.6;
    if (s > RIDE.slope) return false;
    if (P.blockedAt(x, z, h, RIDE.bodyR)) return false;
    const { c, box } = this.ng;
    if (box && x > box[0] && x < box[2] && z > box[1] && z < box[3]) return false;
    for (let i = 0; i < c.length; i++) { const q = c[i]; if ((x - q[0]) ** 2 + (z - q[1]) ** 2 < q[2] * q[2]) return false; }
    return true;
  }
  // his chest, middle and rump clear at (x, z) facing yaw, and no one standing in his way
  free(x, z, yaw) {
    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    if (!this.okPoint(x, z) || !this.okPoint(x + fx * 1.0, z + fz * 1.0) || !this.okPoint(x - fx * 0.9, z - fz * 0.9)) return false;
    const g = this.game;
    for (const n of g.npcs || []) {
      if (!n.present || n.away || !n.rig?.root?.visible) continue;
      const dx = n.pos.x - (x + fx * 0.5), dz = n.pos.z - (z + fz * 0.5);
      if (dx * dx + dz * dz < 1.6 * 1.6 && Math.abs(n.pos.y - this.y) < 2) return false;
    }
    for (const e of g.enemies || []) {
      if (!e.present || !e.alive || e.gone) continue;
      const dx = e.pos.x - x, dz = e.pos.z - z;
      if (dx * dx + dz * dz < 2.0 * 2.0) return false;
    }
    return true;
  }

  // ---------------------------------------------------------------- the solid body, parked (actors.js contacts)
  circles() {
    if (!this.S || this.riding || !this.inDesert() || !this.S.M) return null;
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw), c = this._circ;
    c[0][0] = this.x + fx * 0.55; c[0][1] = this.z + fz * 0.55; c[0][2] = 0.6; c[0][3] = this.y;
    c[1][0] = this.x - fx * 0.55; c[1][1] = this.z - fz * 0.55; c[1][2] = 0.6; c[1][3] = this.y;
    return c;
  }

  // ---------------------------------------------------------------- parked: his idle, and home when left far behind
  idle(dt) {
    const S = this.S, h = this.game.hero; if (!S) return;
    if (this.riding) { if (h?.dead) this.drop(); return; }   // (Hero.update's death skips the hold: let go here)
    if (h && Math.hypot(h.pos.x - this.x, h.pos.z - this.z) > RIDE.far && (this.x !== RIDE.post.x || this.z !== RIDE.post.z)) this.home();
    // now and then his head goes down to sniff the sand
    this.sniffT -= dt;
    if (this.sniffT < 0) { if (S.gait === 'stop') { S.set('idle'); this.sniffT = 7 + Math.random() * 6; } else { S.set('stop'); this.sniffT = 2.2; } }
    S.update(dt);
  }

  // ---------------------------------------------------------------- E
  interactables(consider, dist) {
    if (!this.on || !this.inDesert()) return;
    if (!this.ensure()) return;
    const g = this.game, h = g.hero;
    if (this.riding) { if (this.phase === 'ride') consider(0, 99, { kind: 'ride106', off: true, label: 'p_rideoff' }); return; }
    if (!h || h.body === 'zoe' || !h.onGround || !this.S.M) return;
    consider(dist(this.x, this.z), RIDE.reach, { kind: 'ride106', label: 'p_ride' });
  }
  interact(it) {
    if (it.kind !== 'ride106') return false;
    if (it.off) this.dismount(); else this.mount();
    return true;
  }

  mount() {
    const g = this.game, h = g.hero;
    if (this.riding || !this.S?.M) return;
    if (g.inFight?.()) { g.hud.toast('rd_busy'); return; }
    this.riding = true; this.phase = 'mount'; this.t = 0; this.v = 0;
    this.from = { x: h.pos.x, y: h.pos.y, z: h.pos.z };
    this.S.set('kneel');
    h.vel?.set(0, 0); h.vy = 0;
    if (h.shadow) h.shadow.visible = false;
    g.heroHold = this._hold;
    this.rec.mounts++;
    if (!this.f.rd_how) {
      this.f.rd_how = true;
      const I = g.input, lab = (a) => I?.label?.(a) || a, pad = I?.lastDevice === 'pad';
      g.hud.toast('rd_how', { up: pad ? lab('move') || 'L' : lab('up'), lr: pad ? lab('move') || 'L' : lab('left') + ' ' + lab('right'), run: lab('action'), off: lab('interact') }, 6000);
    }
  }
  dismount() {
    if (!this.riding || this.phase !== 'ride') return;
    this.phase = 'dismount'; this.t = 0; this.v = 0;
    this.S.set('kneel');
  }
  // Twinsen off, beside him (the left side, else the right, else behind, else in front, else where he sits)
  release() {
    const g = this.game, h = g.hero, P = g.physics;
    if (g.heroHold === this._hold) g.heroHold = null;
    this.riding = false; this.phase = null;
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    const tries = [[fz * 1.5, -fx * 1.5], [-fz * 1.5, fx * 1.5], [-fx * 2.2, -fz * 2.2], [fx * 2.2, fz * 2.2]];
    let px = this.x, pz = this.z;
    for (const [dx, dz] of tries) {
      const x = this.x + dx, z = this.z + dz, y = P.groundAt(x, z, this.y + 3);
      if (!P.blockedAt(x, z, y, h.radius || 0.4) && Math.abs(y - this.y) < 1.2 && y > -0.2) { px = x; pz = z; break; }
    }
    h.pos.set(px, P.groundAt(px, pz, this.y + 3), pz); h.prevPos?.copy(h.pos);
    h.angle = this.yaw; h.vel?.set(0, 0); h.vy = 0; h.onGround = true; h.speed = 0; h.fwdSpeed = 0;
    h.rig.root.quaternion.identity(); h.rig.root.position.copy(h.pos); h.rig.root.rotation.set(0, h.angle, 0);
    h.rig.play('idle'); h.rig.noFidget = false;
    if (h.shadow) h.shadow.visible = true;
    h.sync();
    g.lastSafe = { x: px, z: pz };
    this.S.set('idle'); this.sniffT = 5;
    this.rec.dismounts++;
  }

  // let go without moving Twinsen (he is somewhere else already: another scene, a load, a death); the strider goes home
  drop() {
    const g = this.game, h = g.hero;
    if (g.heroHold === this._hold) g.heroHold = null;
    const was = this.riding;
    this.riding = false; this.phase = null; this.v = 0;
    if (was && h) { h.rig.noFidget = false; h.rig.root.quaternion.identity(); h.rig.root.position.copy(h.pos); h.rig.root.rotation.set(0, h.angle, 0); if (h.shadow) h.shadow.visible = true; }
    if (this.S) this.home();
  }

  // ---------------------------------------------------------------- the ride (Game.heroHold: Hero.update hands him over)
  hold(dt, input) {
    const g = this.game, h = g.hero, S = this.S;
    // (the scene changed under him, or he was put somewhere else — a load, a respawn —: let go where he is now)
    if (!S || !this.inDesert() || h.dead || (this.phase === 'ride' && Math.hypot(h.pos.x - this.x, h.pos.z - this.z) > 3)) { this.drop(); return false; }
    this.t += dt;
    if (this.phase === 'mount') {
      // he kneels; at the middle Twinsen is up on the saddle; then he stands
      if (this.t > RIDE.mountT * 0.45 && S.gait === 'kneel') S.set('idle');
      if (this.t >= RIDE.mountT) this.phase = 'ride';
    } else if (this.phase === 'dismount') {
      if (this.t >= RIDE.dismountT) { S.update(dt); this.release(); return true; }
    } else this.steer(dt, input);
    S.update(dt * (this.phase === 'ride' ? this.rate : 1));
    this.seatHero(dt);
    return true;
  }
  steer(dt, input) {
    const g = this.game, h = g.hero, S = this.S;
    const mv = input.move(), classic = g.settings.controls === 'classic';
    let fwd = 0, turn = 0;
    if (classic) {
      fwd = mv.y > 0.3 ? 1 : mv.y < -0.3 ? -1 : 0;
      turn = Math.abs(mv.x) > 0.3 ? Math.sign(mv.x) : 0;
    } else if (Math.hypot(mv.x, mv.y) > 0.3) {
      const d = h.moveDir(mv, g), want = Math.atan2(d.x, d.z), diff = angleDiff(this.yaw, want);
      turn = clamp(-diff * 2.5, -1, 1);
      fwd = Math.abs(diff) < 1.1 ? 1 : 0;
    }
    // E (the prompt's 'Get off'); on the pad A is also the gallop's button: there it gets him off only with the stick at rest
    if (input.pressed('interact') && !(!PAD1412 && input.lastDevice === 'pad' && fwd > 0)) { this.dismount(); return; }   // (PAD-1412: B gets off; A is only the gallop)
    const gallop = fwd > 0 && input.down('action');
    const want = fwd > 0 ? (gallop ? GAIT_V('gallop') : GAIT_V('walk')) : fwd < 0 ? -RIDE.back : 0;
    const a = Math.abs(want) > Math.abs(this.v) && Math.sign(want || 1) === Math.sign(this.v || want || 1) ? RIDE.accel : RIDE.brake;
    this.v += clamp(want - this.v, -a * dt, a * dt);
    const sp = Math.abs(this.v);
    const rate = sp > 3 ? RIDE.turn.gallop : sp > 0.2 ? RIDE.turn.walk : RIDE.turn.still;
    const yaw1 = this.yaw - turn * rate * dt;
    // a step: straight on; else along x or along z only (sliding round a rock); else he stops short and stands
    const nx = this.x + Math.sin(yaw1) * this.v * dt, nz = this.z + Math.cos(yaw1) * this.v * dt;
    if (this.free(nx, nz, yaw1)) { this.x = nx; this.z = nz; this.yaw = yaw1; }
    else if (sp > 0.05 && this.free(nx, this.z, yaw1)) { this.x = nx; this.yaw = yaw1; this.v *= 0.85; }
    else if (sp > 0.05 && this.free(this.x, nz, yaw1)) { this.z = nz; this.yaw = yaw1; this.v *= 0.85; }
    else {
      if (this.free(this.x, this.z, yaw1)) this.yaw = yaw1;   // (a turn on the spot is still his)
      if (sp > 0.6) { this.bumpT = 0.9; this.rec.stops++; if (g.time - this.toldNo > 8) { this.toldNo = g.time; g.hud.toast('rd_no'); } }
      this.v = 0;
    }
    this.bumpT = Math.max(0, this.bumpT - dt);
    this.place(dt);
    // the gait from the speed, its cycle run at the speed's share of the gait's own (feet on the ground, no skating)
    const v = Math.abs(this.v), gait = this.bumpT > 0 && v < 0.2 ? 'stop' : v < 0.15 ? 'idle' : v < 2.6 ? 'walk' : 'gallop';
    S.set(gait, { turn: -turn });
    this.rate = gait === 'walk' ? clamp(v / GAIT_V('walk'), 0.35, 1.3) : gait === 'gallop' ? clamp(v / GAIT_V('gallop'), 0.5, 1.15) : 1;
    if (gait === 'gallop') this.rec.gallopT += dt; else if (gait === 'walk') this.rec.walkT += dt;
    this.rec.maxV = Math.max(this.rec.maxV, v);
    // Twinsen's own place: the ground under the strider's middle (the camera, a save and the objective see him there)
    h.prevPos?.copy(h.pos);
    h.pos.set(this.x, this.y, this.z); h.angle = this.yaw;
    h.vel?.set(Math.sin(this.yaw) * this.v, Math.cos(this.yaw) * this.v); h.vy = 0; h.onGround = true;
    h.speed = v; h.fwdSpeed = this.v;
  }
  // his rig on the saddle (the 'sit' pose), turned and pitched with the strider; in the mount, a hop up from where he stood
  seatHero(dt) {
    const h = this.game.hero, S = this.S;
    h.rig.noFidget = true; h.rig.plantFrame = false;
    if (h.shadow) h.shadow.visible = false;   // (the strider casts the shadow; his blob would hang under the saddle)
    h.rig.play('sit'); h.rig.update(dt, 0);
    const seat = S.seat(this._seat);
    seat.y -= RIDE.sitDrop;   // (S.seat is in world space: the body bone's matrixWorld)
    if (this.phase === 'mount' || this.phase === 'dismount') {
      const k = this.phase === 'mount' ? clamp((this.t - RIDE.mountT * 0.2) / (RIDE.mountT * 0.5), 0, 1) : 0;
      const kk = k * k * (3 - 2 * k);
      if (this.phase === 'mount') {
        h.rig.root.position.set(this.from.x + (seat.x - this.from.x) * kk, this.from.y + (seat.y - this.from.y) * kk + Math.sin(kk * PI) * 0.5, this.from.z + (seat.z - this.from.z) * kk);
        if (k <= 0) h.rig.play('idle');
      } else h.rig.root.position.copy(seat);
    } else h.rig.root.position.copy(seat);
    h.rig.root.quaternion.copy(S.root.quaternion);
  }
}
