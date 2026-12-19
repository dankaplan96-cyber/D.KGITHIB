// CH19 (docs/lba-maturity/CH19.md, CH19-PLAN.he.md): chapter 19's ember-born and their pieces. A leaf module (no story
// imports): story/ch19.js drives it.
//
//   THE RULE (one rule for every ember-born, the sparks and the Furnace's vents alike): HOT, nothing hurts it (the ball,
//   a fist, a blade, the lightning, the heat flask all hiss off: damage() itself is gated); the Cold Flask's spray turns
//   it to GLASS for EMBER.glass s (a spray on a vent that is firing boils off); while it is glass any blow SHATTERS it.
//   Then it is gone (a spark) or broken for good (a vent). Left alone, the glass warms back to hot.
//   - Spark: the game's crystal mite (enemies.js Mite), small, quick (its own clock EMBER.speed times the world's), its
//     crystals and shell glowing ember-orange. kind 'spark' (not 'mite': the pump lance pushes it, it never freezes it).
//     A spark given `fleeTo` runs there without biting and is let go (story: the first sparks, at the heat post).
//   - Vent: one of the Furnace's three plates: a still Mite with its body hidden and a plate in its place; the Furnace
//     tells it when to glow (the tell), fire (the jet) and rest.
//   - Furnace: the valve room's mini-boss, grown out of a heat column: three vents in turn (tell 1.2 s, a floor wedge
//     shows the jet; the jet 0.5 s, 2 life; rest), two sparks out of the column after each vent broken, three broken: it
//     cools to a column again. Nothing of a fight is saved (story/ch19.js).
//
//   ART: every piece by name through art19.js ch19Piece (the one place to swap in PART-B batch 2's export).
import * as THREE from 'three';
import { Mite } from './enemies.js';
import { ch19Piece } from './art19.js';

export const EMBER = { glass: 4.0, speed: 1.25, scale: 0.62 };
// (tuned on the bot's fight, tests/ch19.mjs: the jet's line follows him for its first 45 % only and no further than
//  0.75 rad off its vent's face, so each vent has its own side and a step aside in the held 55 % is always enough)
export const FURNACE = { tell: 1.2, fire: 0.5, rest: 1.6, reach: 4.2, half: 0.52, track: 0.45, swing: 0.75, dmg: 2, sparks: 2, rise: 1.6, r: 1.05 };
const HOT = new THREE.Color('#ff7a2a'), HOT_E = new THREE.Color('#ff5a10'), GLASS = new THREE.Color('#d8f4ff'), GLASS_E = new THREE.Color('#5aa8d0');

// ---------------------------------------------------------------- the rule, shared
// (the thing struck: hot, it hisses; glass, it shatters. `from`: where the blow came from)
function strike(e, from) {
  if (!e.alive) return 'hit';
  const g = e.game;
  if (e.glassT > 0) { e.shatter(from); return 'hit'; }
  e.rig.hitFlash?.();
  g.audio.play('tFizz', e.pos);
  g.particles.burst(e.pos.x, e.pos.y + (e.aimY ?? 0.4), e.pos.z, '#ffb070', 6, 1.6);
  e.mod?.hotHit?.(e);
  return 'blocked';
}

// ---------------------------------------------------------------- the spark
export class Spark extends Mite {
  constructor(game, def, mod) {
    super(game, { ...def, kind: 'spark', hp: 1 });
    this.mod = mod; this.glassT = 0;
    const k = EMBER.scale;
    this.rig.root.scale.setScalar(k); this.shadow.scale.multiplyScalar(k);
    this.radius = 0.3; this.bodyR = 0.32; this.hitR = 0.7; this.hitH = 1.6;   // (hitH: the ball thrown from his hand at one close by still meets it; a 0.9 m cylinder let it fly over)
    this.aimY = 0.3; this.markY = 0.6;
    const P = this.rig.parts; P.crystal.color.copy(HOT); P.crystal.emissive.copy(HOT_E); P.crystal.emissiveIntensity = 1.6;
    // (PART-B batch 2's spark, when it is in: in place of the mite's body; the stand-in is the mite recoloured)
    const art = ch19Piece('spark'); if (art) { P.body.visible = false; this.rig.root.add(art); }
    this.fleeTo = def.fleeTo || null;
    if (def.chase) this.state = 'chase';
  }
  get hot() { return !(this.glassT > 0); }
  // the Cold Flask's spray (tools.js spray): glass for t s; a bite or a lunge cut short
  chill(t = EMBER.glass) {
    if (!this.alive || this.fleeTo) return false;
    if (this.state === 'windup' || this.state === 'lunge') { this.state = 'chase'; this.bit = false; this.game.combatDir?.done(this); }
    const was = this.glassT > 0;
    this.glassT = t; this.kb.set(0, 0);
    if (!was) { this.game.audio.play('tSteam', this.pos); this.game.particles.burst(this.pos.x, this.pos.y + 0.3, this.pos.z, '#e8fbff', 12, 1.4); }
    return true;
  }
  ballHit(ball, p) { return strike(this, p); }
  melee() { return strike(this, this.game.hero.pos); }
  damage(n, from) { strike(this, from); }
  freeze() { return false; }   // (no other cold stiffens an ember-born: the lance's water only pushes it)
  shatter() {
    const g = this.game;
    this.state = 'dead'; this.glassT = 0; this.fleeTo = null;
    g.combatDir?.done(this);
    g.audio.play('break', this.pos);
    g.particles.burst(this.pos.x, this.pos.y + 0.3, this.pos.z, '#e8fbff', 26, 4.5);
    g.particles.burst(this.pos.x, this.pos.y + 0.2, this.pos.z, '#9fd8f0', 10, 2.5);
    this.rig.root.visible = false; this.shadow.visible = false;
    this.mod?.shattered?.(this);
  }
  look() {
    const P = this.rig.parts, glass = this.glassT > 0;
    P.crystal.color.copy(glass ? GLASS : HOT); P.crystal.emissive.copy(glass ? GLASS_E : HOT_E);
    P.crystal.emissiveIntensity = glass ? 0.25 + (this.glassT < 1 ? (1 - this.glassT) * 1.2 : 0) : 1.4 + Math.sin(this.game.time * 9 + this.pos.x) * 0.35;
    const k = glass ? 0.05 : 0.32;
    P.shellMat.emissive.setRGB(k * 1.0 + this.rig.flash, k * 0.32 + this.rig.flash, k * 0.08 + this.rig.flash);
  }
  update(dt) {
    if (!this.present || !this.alive) return;
    const g = this.game;
    if (this.glassT > 0) {
      // glass: still where it stood; a shimmer; the warmth creeping back in its last second
      this.glassT = Math.max(0, this.glassT - dt);
      if (Math.random() < dt * 4) g.particles.burst(this.pos.x, this.pos.y + 0.35, this.pos.z, '#e8fbff', 1, 0.6);
      if (this.glassT === 0) { g.audio.play('tFizz', this.pos); g.particles.burst(this.pos.x, this.pos.y + 0.3, this.pos.z, '#ffb070', 8, 1.5); }
      this.rig.flash = Math.max(0, this.rig.flash - dt * 4);
      g.physics.fall(this, dt); this.look(); this.sync();
      return;
    }
    if (this.fleeTo) {
      // (the first sparks: they scatter and run for the drain; nothing bites)
      const F = this.fleeTo, dx = F.x - this.pos.x, dz = F.z - this.pos.z, d = Math.hypot(dx, dz);
      this.angle = Math.atan2(dx, dz);
      // (a beat where it crawled out, then off; a wall in the way: gone after a few seconds all the same)
      if ((this.fleeWait || 0) > 0) { this.fleeWait -= dt; this.rig.play('idle'); this.rig.update(dt, 0); this.look(); this.sync(); return; }
      this.fleeT = (this.fleeT || 0) + dt;
      if (d < 0.5 || this.fleeT > 7) { this.state = 'dead'; this.rig.root.visible = false; this.shadow.visible = false; g.particles.burst(this.pos.x, this.pos.y + 0.2, this.pos.z, '#ffb070', 8, 1.2); this.mod?.fled?.(this); return; }
      const sp = Math.min(d, (this.fleeSpeed || 5.2) * dt);
      g.physics.move(this, (dx / d) * sp, (dz / d) * sp);
      g.physics.fall(this, dt); this.rig.play('walk'); this.rig.update(dt, 2.5); this.look(); this.sync();
      if (Math.random() < dt * 6) g.particles.burst(this.pos.x, this.pos.y + 0.2, this.pos.z, '#ff9a4a', 1, 0.6);
      return;
    }
    super.update(dt * EMBER.speed);
    if (Math.random() < dt * 3) g.particles.burst(this.pos.x, this.pos.y + 0.35, this.pos.z, '#ff9a4a', 1, 0.5);
    this.look();
  }
}

// ---------------------------------------------------------------- a vent of the Furnace
export class Vent extends Mite {
  constructor(game, def, mod, at) {
    super(game, { ...def, kind: 'vent', hp: 1 });
    this.mod = mod; this.glassT = 0; this.state = 'rest'; this.broken = false;
    this.rig.parts.body.visible = false; this.shadow.visible = false; this.shadow.scale.setScalar(0.001);
    this.pos.set(at.x, at.y, at.z); this.angle = at.a;
    this.radius = 0.2; this.bodyR = 0; this.hitR = 0.62; this.hitH = 1.3; this.aimY = 0.65; this.markY = 1.0;
    const plate = ch19Piece('furnaceVent'); plate.position.set(0, 0.65, 0); this.rig.root.add(plate);
    this.plate = plate; this.mat = plate.userData.mat || null;
    this.heat = 0.6;
  }
  get alive() { return !this.broken && this.state !== 'dead'; }
  setPresent(on) { this.present = on; this.rig.root.visible = on; this.shadow.visible = false; }
  chill(t = EMBER.glass) {
    if (!this.alive) return false;
    if (this.state === 'tell' || this.state === 'fire') { this.mod?.boiled?.(this); this.game.particles.burst(this.pos.x, this.pos.y + 0.65, this.pos.z, '#ffffff', 10, 2.2); this.game.audio.play('tSteam', this.pos); return false; }
    const was = this.glassT > 0;
    this.glassT = t;
    if (!was) { this.game.audio.play('tSteam', this.pos); this.game.particles.burst(this.pos.x, this.pos.y + 0.65, this.pos.z, '#e8fbff', 14, 1.6); }
    return true;
  }
  ballHit(ball, p) { return strike(this, p); }
  melee() { return strike(this, this.game.hero.pos); }
  damage(n, from) { strike(this, from); }
  freeze() { return false; }
  forkRing() { return false; }
  shatter() {
    const g = this.game;
    this.broken = true; this.state = 'dead'; this.glassT = 0;
    g.combatDir?.done(this);
    g.audio.play('break', this.pos); g.camRig?.shake?.(0.3);
    g.particles.burst(this.pos.x, this.pos.y + 0.65, this.pos.z, '#e8fbff', 30, 5);
    if (this.mat) { this.mat.emissive.setRGB(0.05, 0.02, 0.01); this.mat.emissiveIntensity = 0.2; this.mat.color.set('#2a2220'); }
    this.plate.rotation.z = 0.5; this.plate.position.y = 0.5;
    this.mod?.ventBroken?.(this);
  }
  update(dt) {
    if (!this.present) return;
    const g = this.game;
    if (this.glassT > 0) {
      this.glassT = Math.max(0, this.glassT - dt);
      if (this.glassT === 0) { g.audio.play('tFizz', this.pos); g.particles.burst(this.pos.x, this.pos.y + 0.65, this.pos.z, '#ffb070', 8, 1.5); }
    }
    this.rig.flash = Math.max(0, (this.rig.flash || 0) - dt * 4);
    const M = this.mat;
    if (M && this.alive) {
      const glass = this.glassT > 0, tell = this.state === 'tell', fire = this.state === 'fire';
      M.color.copy(glass ? GLASS : HOT); M.emissive.copy(glass ? GLASS_E : HOT_E);
      M.emissiveIntensity = glass ? 0.3 : fire ? 3.2 : tell ? 1.2 + this.tellK * 2.2 + Math.sin(g.time * 30) * 0.3 * this.tellK : 0.55 + Math.sin(g.time * 3 + this.pos.x) * 0.15;
      M.emissiveIntensity += this.rig.flash;
    }
    this.rig.root.position.copy(this.pos); this.rig.root.rotation.y = this.angle;
  }
}

// ---------------------------------------------------------------- the Furnace
// at: { x, z, y (the floor), face (the angle it faces: toward the room's middle) }; mod: the story's callbacks
//   (hotHit, boiled, ventBroken, spawnSpark(at), won, fired). Make with new Furnace(game, mod, at); add() puts its parts
//   and vents in the world; update(dt) runs it; remove() takes it all out.
export class Furnace {
  constructor(game, mod, at) {
    this.game = game; this.mod = mod; this.at = at;
    this.state = 'rise'; this.t = 0; this.turn = 0; this.cur = null; this.phase = 'rest'; this.phaseT = 0.6; this.aim = 0;
    const g = (this.group = new THREE.Group()); g.name = 'c19_furnace'; g.position.set(at.x, at.y, at.z); g.rotation.y = at.face;
    this.column = ch19Piece('heatColumn'); g.add(this.column);
    this.body = ch19Piece('furnaceBody'); this.body.scale.set(1, 0.05, 1); g.add(this.body);
    // the tell: a flat wedge on the floor along the coming jet (one mesh, shown only in a tell)
    const W = FURNACE;
    this.wedge = new THREE.Mesh(new THREE.CircleGeometry(W.reach, 18, Math.PI / 2 - W.half, W.half * 2).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: '#ff8a3a', transparent: true, opacity: 0, depthWrite: false }));
    this.wedge.name = 'c19_wedge'; this.wedge.renderOrder = 3; this.wedge.visible = false;
    this.vents = [];
    this.collider = null;
  }
  // the three vents round the body, facing out: left, front, right of where it faces
  ventSpots() {
    const A = this.at, out = [];
    for (const [da, h] of [[-0.95, 0.35], [0, 0.75], [0.95, 0.35]]) {
      const a = A.face + da, r = FURNACE.r + 0.04;
      out.push({ x: A.x + Math.sin(a) * r, z: A.z + Math.cos(a) * r, y: A.y + h, a });
    }
    return out;
  }
  add() {
    const g = this.game;
    g.scene.add(this.group); g.scene.add(this.wedge);
    this.ventSpots().forEach((s, i) => { const v = new Vent(g, { id: 'c19_vent' + i, x: s.x, z: s.z, group: 'c19' }, this.mod, s); v.tellK = 0; v.setPresent(false); this.vents.push(v); g.enemies.push(v); });
    this.collider = g.physics.add({ type: 'cyl', x: this.at.x, z: this.at.z, r: FURNACE.r * 0.95, top: this.at.y + 2.0, noStand: true });
  }
  remove() {
    const g = this.game;
    for (const v of this.vents) { const i = g.enemies.indexOf(v); if (i >= 0) g.enemies.splice(i, 1); v.rig.root.removeFromParent(); v.shadow?.removeFromParent(); g.combatDir?.done?.(v); }
    this.vents = [];
    this.group.removeFromParent(); this.wedge.removeFromParent();
    if (this.collider) { g.physics.remove(this.collider); this.collider = null; }
  }
  get left() { return this.vents.filter((v) => !v.broken).length; }
  // the vents that may take a turn: not broken, not glass
  next() {
    const n = this.vents.length;
    for (let k = 0; k < n; k++) { const v = this.vents[(this.turn + k) % n]; if (!v.broken && !(v.glassT > 0)) { this.turn = (this.turn + k + 1) % n; return v; } }
    return null;
  }
  update(dt) {
    const g = this.game, h = g.hero, W = FURNACE;
    this.t += dt;
    const bm = this.body.userData.mat;
    if (this.state === 'rise') {
      const k = Math.min(1, this.t / W.rise);
      this.body.scale.set(1, 0.05 + 0.95 * (1 - (1 - k) ** 2), 1);
      if (Math.random() < dt * 20) g.particles.burst(this.at.x, this.at.y + 0.4, this.at.z, '#ff9a4a', 2, 2);
      if (k >= 1) { this.state = 'fight'; for (const v of this.vents) v.setPresent(true); this.mod.risen?.(); }
      return;
    }
    if (this.state === 'dead') {
      const k = Math.min(1, this.t / 1.6);
      this.body.scale.set(1, Math.max(0.05, 1 - k * 0.95), 1);
      if (bm) bm.emissiveIntensity = 0.35 * (1 - k);
      if (this.column.userData.glow) this.column.userData.glow.emissiveIntensity = 1.2 * (1 - k) + 0.2;
      return;
    }
    if (bm) bm.emissiveIntensity = 0.35 + (this.phase === 'tell' ? 0.25 : 0) + Math.sin(this.t * 2.4) * 0.08;
    if (h.dead) { this.endTurn(); return; }
    // the turn: a vent glows (the wedge shows its jet, following him, then holding), fires, rests
    this.phaseT -= dt;
    const v = this.cur;
    if (this.phase === 'rest') {
      if (this.phaseT <= 0) {
        const n = this.next();
        if (n) { this.cur = n; this.phase = 'tell'; this.phaseT = W.tell * (g.combatDir?.diff?.windup || 1); n.state = 'tell'; n.tellK = 0; g.audio.play('zap', n.pos); }
        else this.phaseT = 0.4;
      }
    } else if (this.phase === 'tell') {
      if (!v || !v.alive || v.glassT > 0) { this.endTurn(); return; }
      const tell = W.tell * (g.combatDir?.diff?.windup || 1), k = 1 - Math.max(0, this.phaseT) / tell;
      v.tellK = k;
      // (the jet's line: toward him for the first part of the tell (W.track), then held, deeper red: a step aside is safe)
      const want = Math.atan2(h.pos.x - v.pos.x, h.pos.z - v.pos.z);
      if (k < W.track || this.aim == null) this.aim = clampTo(want, v.angle, W.swing);
      const Wd = this.wedge; Wd.visible = true; Wd.position.set(v.pos.x, this.at.y + 0.04, v.pos.z); Wd.rotation.y = this.aim + Math.PI;   // (the circle sector, laid flat, opens toward -z: turned so it opens along the aim, sin/cos)
      Wd.material.opacity = 0.12 + 0.4 * k; Wd.material.color.set(k >= W.track ? '#ff4a10' : '#ffa050');
      if (this.phaseT <= 0) { this.phase = 'fire'; this.phaseT = W.fire; v.state = 'fire'; this.hit = false; g.audio.play('tBlast', v.pos); }
    } else if (this.phase === 'fire') {
      if (!v || !v.alive) { this.endTurn(); return; }
      this.wedge.material.opacity *= 0.85;
      // the jet: hot puffs along its line; him in the wedge, near the floor: hit once
      for (let i = 0; i < 3; i++) {
        const j = (Math.random() - 0.5) * W.half * 1.6, sp = 6 + Math.random() * 3;
        g.particles.spawn({ x: v.pos.x, y: v.pos.y + 0.65, z: v.pos.z, vx: Math.sin(this.aim + j) * sp, vy: 0.3 + Math.random() * 0.6, vz: Math.cos(this.aim + j) * sp, color: i % 2 ? '#ffb060' : '#ff6a20', a: 0.75, s0: 0.25, s1: 1.1, life: 0.55, drag: 2.0, add: 0.8, cell: 0, fi: 0.02, fo: 0.25 });
      }
      if (!this.hit && !h.dead) {
        const dx = h.pos.x - v.pos.x, dz = h.pos.z - v.pos.z, d = Math.hypot(dx, dz), off = Math.abs(angDiff(Math.atan2(dx, dz), this.aim));
        if (d < W.reach + h.radius && off < W.half && Math.abs(h.pos.y - this.at.y) < 1.6) { this.hit = true; h.damage(W.dmg, v.pos); this.mod.fired?.(true); }
      }
      if (this.phaseT <= 0) { if (!this.hit) this.mod.fired?.(false); this.endTurn(); }
    }
  }
  endTurn() {
    if (this.cur && this.cur.alive) { this.cur.state = 'rest'; this.cur.tellK = 0; }
    this.cur = null; this.phase = 'rest'; this.phaseT = FURNACE.rest * (this.game.combatDir?.diff?.cool || 1); this.aim = null;
    this.wedge.visible = false;
  }
  // (a vent broken: story/ch19.js calls this from its ventBroken; the last one: it cools)
  broke(v) {
    if (this.cur === v) this.endTurn();
    if (this.left > 0) return false;
    this.state = 'dead'; this.t = 0; this.wedge.visible = false;
    if (this.collider) { this.game.physics.remove(this.collider); this.collider = null; }
    return true;
  }
}
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const clampTo = (a, c, lim) => { const d = angDiff(a, c); return c + Math.max(-lim, Math.min(lim, d)); };
