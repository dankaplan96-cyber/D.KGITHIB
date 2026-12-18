// LIFE-165 phase B, the two caves of ROOMS-161m (docs/lba-maturity/LIFE-165.md "### B6", "### B7"): a mini-boss in each,
// its lair, its reward and one line after it from someone who lives near. Not a chapter: hooked onto phase A's instance
// (story/life165.js) as life165f.js is: its answer first, then ours.
//   - B6, the old weaver (`spidercave`, Citadel, chapter 2 on): the game's mite grown old and big in the dark, eight-legged,
//     its lair a web funnel on the rock shelf between the gallery and the end chamber, out of his reach. It wakes when he
//     comes up the gallery, drops off its shelf and keeps its distance. Its tell: it rears and a pale line runs over the
//     floor from it to him (it follows him, then holds for the last 0.35 s); it spits a strand along the line. Caught, he
//     loses a life point and the web on his boots slows him for a moment. The weak point: after each spit it crouches and
//     reels the strand in, and the pale sac on its back glows: a ball or a blow then counts (one a reel). Any other time
//     its forelegs knock the ball away. Six hits, three phases: from the second, two young ones out of the old egg husks
//     and a quicker tell; from the fourth it spits three lines in a fan. Leashed to the gallery: the entrance chamber, the
//     door and the flight down stay out of its reach, and walking out of the gallery sends it back up to its shelf.
//     Reward: the Project surveyor's satchel, webbed to the alcove's ledge in the end chamber until it is beaten: a
//     clover leaf and 15 kashes in it. Hedda, once: the survey boy came out of that hole white as milk;
//   - B7, the sand-horn (`monsterroom`, Desert Island, chapter 4 on): a burrowing kin of the horned beast the statue in
//     the niche shows, its lair a sand crater in the low cavern (bones, its horn tip showing). It wakes when he climbs
//     into the monster room, dives and comes up there as a mound of sand that hunts him. Its tell: the mound stops and a
//     sand-coloured ring spreads round it (1.0 s); it bursts up out of it (2 life points, a heavy blow). The weak point:
//     after the burst its head stands out of the hole, dazed, for 1.6 s: a ball or a blow on it counts (one each time).
//     At any other time a ball only hits sand. Four hits, two phases: from the second it comes up twice, a quick feint
//     first (a smaller ring, 1 point) and then the real one; the tell quicker. Leashed to the monster room's floor, the
//     alcove, the niche, the flights and the west steps out of its reach; walking out sends it back to its crater.
//     Reward: the old offering jar on the alcove's ledge (the spell's, LBA2 kept there): a clover leaf and 15 kashes.
//     The Hacienda's owner, once: his bottles stopped rattling.
// Lost: the game's Game Over → Retry (each cave's entry autosave at its door), the boss back in its lair. Nothing of a
// fight is saved; only l165_b_spider / l165_b_horn (beaten), l165_g1 / l165_g2 (the satchel, Hedda's line) and l165_h1 /
// l165_h2 (the jar, the owner's line). `?life165g=old`, `?life165=old` or `?rooms161=old`: none of this (life165g.js).
// Cost: the lairs and rewards are a few pieces of the caves' own kit (webs, husks, bones, sand), made on the room's first
// visit; the bosses and their young exist only while their room is the scene in its window.
import * as THREE from 'three';
import { ChapterBase } from './base.js';
import { L165G_ON } from '../life165g.js';
import { Mite, Crawler, createEnemy } from '../enemies.js';
import { koGone } from '../death.js';
import { dampAngle } from '../../engine/math.js';
import { CAVE161M, caveWebMat } from '../rooms161m.js';
import { MAT, rbox, cyl, sphere } from '../props.js';
import '../text/life165g.js';

export { L165G_ON };
const PI = Math.PI, PAY = 15;
const S51 = CAVE161M.spidercave, S184 = CAVE161M.monsterroom;

// ================================================================ B6's numbers and places (S51's plan metres: x east, z south)
// the gallery's floor (y 1.3) where it sees and fights him; its own ground (the door, the entrance chamber and the flight
// down out of it); its shelf (the rock between the gallery and the end chamber, top 2.0) and where it drops to; the old
// egg husks its young come out of
const W6 = {
  field: { x0: 0.8, x1: 16.0, z0: 12.6, z1: 27.2 }, leash: { x0: 1.7, x1: 15.1, z0: 13.5, z1: 25.6 },
  lair: { x: 5.0, z: 11.5, y: 2.0 }, drop: { x: 5.0, z: 14.4 }, young: [[3.2, 14.0], [7.2, 13.8]],
  bag: { x: 9.4, z: 0.85 }, stand: { x: 9.4, z: 1.75 },
};
const B6 = { hits: 6, scale: 2.3, see: 9.5, tell: [1.0, 0.85, 0.85], lock: 0.35, reel: 1.5, keep: [3.6, 6.6], line: 0.55, fan: 0.55, webT: 1.6, webK: 0.45, young: 2, hint: 30 };
// ================================================================ B7's numbers and places (S184's plan metres)
// the monster room's floor (y 1.3); the mound's own ground (the alcove, the niche, the flights and the west steps out of
// it); its crater in the low cavern (y 0); where it comes up in the room
const W7 = {
  field: { x0: 9.1, x1: 24.0, z0: 2.4, z1: 16.8 }, leash: { x0: 10.1, x1: 23.1, z0: 3.3, z1: 15.9 },
  lair: { x: 13.2, z: 23.6 }, rise: { x: 18.0, z: 14.2 },
  jar: { x: 12.4, z: 0.8 }, stand: { x: 11.8, z: 1.6 },
};
const B7 = { hits: 4, tell: [1.0, 0.85], feint: 0.6, R: 1.7, feintR: 1.2, out: [1.6, 1.4], speed: [2.8, 3.3], close: 0.8, hunt: 4.0, hint: 30 };

// ---------------------------------------------------------------- the old weaver: the game's Mite, grown old (B6)
class Weaver extends Mite {
  constructor(game, def, mod) {
    super(game, def);
    this.mod = mod; this.hits = 0; this.state = 'nest'; this.stateT = 0; this.angle = 0; this.outT = 0; this.reeled = false; this.young = false;
    const s = B6.scale, R = this.rig, P = R.parts;
    R.root.scale.setScalar(s); this.shadow.scale.multiplyScalar(s * 0.9);
    this.radius = 0.32 * s; this.bodyR = 0.3 * s; this.hitR = 0.46 * s; this.hitH = 0.55 * s; this.aimY = 0.3 * s; this.markY = 0.8 * s;
    this.hp = this.maxHp = 99; this.material = 'flesh';
    // (old and dark: a dusty brown-grey shell; its crystals gone to a pale sac, amber when it glows)
    P.shellMat.color.set('#6a5c50');
    P.crystal.color.set('#efdcb4'); P.crystal.emissive.set('#c4762a');
    // eight legs: a pair more at the back, the same legs
    const g0 = P.legs[0].children[0].geometry;
    for (const side of [1, -1]) {
      const g = new THREE.Group(); g.position.set(side * 0.15, 0.37, -0.4); g.rotation.y = side > 0 ? -0.75 : PI + 0.75;
      const l = new THREE.Mesh(g0, P.shellMat); l.castShadow = true; g.add(l); P.body.add(g); P.legs.push(g);
    }
    // the pale line(s) of its tell on the floor, and the strand flying along them (the same planes)
    this.lines = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2).translate(0, 0, 0.5), new THREE.MeshBasicMaterial({ color: '#eee6d4', transparent: true, opacity: 0, depthWrite: false })); m.visible = false; m.renderOrder = 2; game.scene.add(m); return m; });
  }
  get phase() { return this.hits >= 4 ? 2 : this.hits >= 2 ? 1 : 0; }
  freeze() { return false; }
  forkRing() { return false; }
  alert() {}
  hear() { return false; }
  // a ball: only while it reels its strand in, and once a reel; any other time its forelegs knock it away
  ballHit(ball, p) { return this.struck(p, ball?.damage ?? 1); }
  melee() { return this.struck(this.game.hero.pos, 1); }
  struck(from) {
    if (!this.alive) return 'immune';
    if (this.state === 'nest' || this.state === 'hop') { this.mod.fended(this, 'nest'); return 'blocked'; }
    if (this.state !== 'reel' || this.reeled) { this.mod.fended(this, 'legs'); this.rig.hitFlash(); return 'blocked'; }
    this.reeled = true; this.hits++;
    const g = this.game;
    g.particles.burst(this.pos.x, this.pos.y + 0.9, this.pos.z, '#f2d8a0', 18, 4); g.audio.play('yelp', this.pos);
    if (this.hits >= B6.hits) { this.endLines(); this.hp = 1; Mite.prototype.damage.call(this, 1, from); return 'hit'; }
    this.rig.hitFlash(); this.hurtT = 0.55; this.stateT = Math.max(this.stateT, B6.reel - 0.6);
    if (from) { const a = Math.atan2(this.pos.x - from.x, this.pos.z - from.z); this.kb.set(Math.sin(a) * 3, Math.cos(a) * 3); }
    this.mod.hit(this);
    return 'hit';
  }
  endLines() { for (const m of this.lines) m.visible = false; }
  setPresent(on) { super.setPresent(on); if (!on) this.endLines(); }
  update(dt) {
    if (!this.alive) { this.endLines(); return super.update(dt); }   // (its knock-out: on its back, the legs curled)
    if (!this.present) return;
    const g = this.game, h = g.hero, M = this.mod, P = this.rig.parts, DF = g.combatDir?.diff || { windup: 1, cool: 1 };
    this.hurtT = Math.max(0, this.hurtT - dt); this.coolT = Math.max(0, this.coolT - dt); this.stateT += dt;
    const d = this.distTo(h), on = M.on6(h.pos);
    let sp = 0, side = 0, face = null, fall = true;
    switch (this.state) {
      case 'nest': {
        // (on its shelf: crouched in the funnel's mouth, still; it sees him come up the gallery)
        const w = M.P6(W6.lair); this.pos.set(w.x, W6.lair.y + M.y0, w.z); fall = false; this.angle = 0;
        this.rig.play('crouch');
        if (on && d < B6.see && h.visibility() > 0.2 && !h.dead && g.state === 'play') { this.state = 'hop'; this.stateT = 0; this.hop = { from: { ...w, y: this.pos.y }, to: M.P6(W6.drop), down: true }; g.audio.play('growl', this.pos); M.woke(); }
        break;
      }
      case 'hop': {
        // (off its shelf or back onto it, in one arc)
        const H = this.hop, u = Math.min(1, this.stateT / 0.7), y1 = H.down ? M.y0 + S51.UP : M.y0 + W6.lair.y, y0 = H.from.y;
        this.pos.x = H.from.x + (H.to.x - H.from.x) * u; this.pos.z = H.from.z + (H.to.z - H.from.z) * u;
        this.pos.y = y0 + (y1 - y0) * u + Math.sin(u * PI) * 0.9; fall = false;
        face = Math.atan2(H.to.x - H.from.x, H.to.z - H.from.z); this.rig.play('lunge');
        if (u >= 1) { if (H.down) { this.state = 'chase'; this.coolT = 0.6; g.particles.burst(this.pos.x, this.pos.y + 0.1, this.pos.z, '#b8ab98', 12, 2); } else { this.state = 'nest'; } this.stateT = 0; }
        break;
      }
      case 'chase': {
        this.rig.play('walk'); face = this.angleTo(h);
        this.outT = on ? 0 : this.outT + dt;
        if (this.outT > 1.5) { this.state = 'home'; this.stateT = 0; g.combatDir?.done(this); break; }
        // (it keeps its distance: closer than keep[0] it backs off, further than keep[1] it comes on, between it circles)
        if (d < B6.keep[0]) sp = -2.0; else if (d > B6.keep[1]) sp = 2.4; else { side = this.circle * 1.3; if (Math.random() < dt * 0.3) this.circle *= -1; }
        const level = Math.abs(this.pos.y - h.pos.y) < 1.2;
        if (on && level && d > 2.0 && d < 10 && this.coolT <= 0 && this.hurtT <= 0 && !h.dead && (g.combatDir?.canAttack(this) ?? true)
          && g.physics.lineOfSight(this.pos.x, this.pos.y + 0.5, this.pos.z, h.pos.x, h.pos.y + 0.5, h.pos.z)) {
          this.state = 'aim'; this.stateT = 0; this.aim = this.angleTo(h); this.len = 0; g.audio.play('zap', this.pos);
        }
        break;
      }
      case 'aim': {
        // the tell: it rears, its sac flares, and the pale line runs from it to him; it follows him, then holds
        const tell = B6.tell[this.phase] * DF.windup, k = Math.min(1, this.stateT / tell), locked = this.stateT > tell - B6.lock;
        if (!locked) { this.aim = dampAngle(this.aim, this.angleTo(h), 7, dt); this.len = M.reach(this, this.aim, Math.min(10.5, Math.max(4, d + 2.5))); }
        face = this.aim; this.rig.play('windup');
        this.fan().forEach((a, i) => { const m = this.lines[i]; m.visible = true; m.position.set(this.pos.x, this.pos.y + 0.04, this.pos.z); m.rotation.y = a; m.scale.set(0.42, 1, this.len * (0.3 + 0.7 * k)); m.material.opacity = 0.2 + 0.5 * k; m.material.color.set(locked ? '#fff4dc' : '#d8d0c0'); });
        if (this.stateT > tell) { this.state = 'spit'; this.stateT = 0; this.caught = false; g.audio.play('whoosh', this.pos); }
        break;
      }
      case 'spit': {
        // the strand along each line: raised off the floor, out to its end in 0.15 s; caught in it, a point and the web
        const u = Math.min(1, this.stateT / 0.15);
        this.rig.play('lunge');
        this.fan().forEach((a, i) => { const m = this.lines[i]; m.position.y = this.pos.y + 0.55; m.scale.set(0.12, 1, this.len * u); m.material.opacity = 0.95; m.material.color.set('#f6f1e6'); });
        if (!this.caught && u >= 1) { this.caught = true; if (this.fan().some((a) => M.onLine(this, a, this.len, h))) M.webbed(this); }
        if (this.stateT > 0.2) { this.state = 'reel'; this.stateT = 0; this.reeled = false; g.combatDir?.done(this); }
        break;
      }
      case 'reel': {
        // the opening: low, reeling the strand back in, its sac glowing
        this.rig.play('crouch'); face = this.aim;
        const u = Math.min(1, this.stateT / B6.reel);
        this.fan().forEach((a, i) => { const m = this.lines[i]; m.scale.z = this.len * (1 - u); m.material.opacity = 0.9 * (1 - u * 0.5); });
        if (Math.random() < dt * 8) g.particles.burst(this.pos.x, this.pos.y + 0.85, this.pos.z, '#f6d89a', 1, 0.8);
        if (this.stateT > B6.reel) { this.endLines(); this.state = 'chase'; this.stateT = 0; this.coolT = (this.phase === 2 ? 1.1 : 1.4) * DF.cool; }
        break;
      }
      case 'home': {
        // (he left the gallery: back to below its shelf and up onto it)
        this.rig.play('walk');
        const w = M.P6(W6.drop), dx = w.x - this.pos.x, dz = w.z - this.pos.z;
        if (on && d < B6.see - 2 && this.stateT > 0.6) { this.state = 'chase'; this.stateT = 0; this.outT = 0; break; }
        if (Math.hypot(dx, dz) < 0.4) { this.state = 'hop'; this.stateT = 0; this.hop = { from: { x: this.pos.x, y: this.pos.y, z: this.pos.z }, to: M.P6(W6.lair), down: false }; break; }
        face = Math.atan2(dx, dz); sp = 2.2;
        break;
      }
      default: this.state = 'chase';
    }
    if (this.state !== 'aim' && this.state !== 'spit' && this.state !== 'reel') this.endLines();
    if (this.hurtT > 0) { this.rig.play('crouch'); sp = 0; side = 0; }
    if (face != null) this.angle = dampAngle(this.angle, face, this.state === 'chase' ? 6 : 10, dt);
    if (sp || side) { const fx = Math.sin(this.angle), fz = Math.cos(this.angle); g.physics.move(this, (fx * sp + fz * side) * dt, (fz * sp - fx * side) * dt); }
    if (fall) { this.applyKnockback(dt); M.leash6(this); this.keepOffHero(dt); g.physics.fall(this, dt); }
    this.rig.update(dt, Math.abs(sp) + Math.abs(side) * 0.6);
    // (its sac: dim at rest, flaring in the tell, bright while it reels: the moment to hit it)
    P.crystal.emissiveIntensity = this.state === 'reel' && !this.reeled ? 3.0 + Math.sin(this.stateT * 18) * 0.6 : this.state === 'nest' ? 0.5 : P.crystal.emissiveIntensity;
    this.sync();
  }
  // its lines: one, or from its last phase three in a fan
  fan() { return this.phase === 2 ? [this.aim - B6.fan, this.aim, this.aim + B6.fan] : [this.aim]; }
}

// ---------------------------------------------------------------- the sand-horn: the game's Crawler, under the sand (B7)
// (its ring and its slam are the Crawler's; its body is its own: a mound of sand, and a horned head and neck that come up
//  out of it, the statue's beast's own head, alive)
function hornRig() {
  const root = new THREE.Group(); root.name = 'l165g_horn';
  const hide = new THREE.MeshStandardMaterial({ color: '#8a6d52', roughness: 0.9, flatShading: true });
  const horn = MAT.paint('#e4d6bc', 0.7), sand = MAT.paint('#cdb48c', 1);
  const eye = new THREE.MeshStandardMaterial({ color: '#ffd08a', emissive: '#ff8a2a', emissiveIntensity: 1.6 });
  const mound = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 5, 0, PI * 2, 0, PI / 2), sand); mound.scale.set(0.95, 0.3, 1.15); mound.receiveShadow = true; root.add(mound);
  const head = new THREE.Group(); root.add(head);
  const add = (geo, mat, x, y, z, o = {}) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (o.rx) m.rotation.x = o.rx; if (o.rz) m.rotation.z = o.rz; m.castShadow = true; head.add(m); return m; };
  add(cyl(0.3, 0.42, 1.3, 9), hide, 0, 0.65, 0, { rx: 0.12 });                 // the neck, out of the sand
  add(rbox(0.66, 0.56, 0.78, 0.12), hide, 0, 1.45, 0.18, { rx: 0.15 });        // the head
  add(rbox(0.42, 0.36, 0.4, 0.08), hide, 0, 1.33, 0.66, { rx: 0.2 });          // the heavy snout
  for (const s of [-1, 1]) {
    add(cyl(0.001, 0.09, 0.6, 6), horn, s * 0.3, 1.86, -0.02, { rz: -s * 0.55, rx: -0.45 });   // the horns, swept back
    add(sphere(0.055, 8, 6), eye, s * 0.2, 1.5, 0.55);                                         // the eyes
  }
  const tip = add(cyl(0.001, 0.07, 0.34, 6), horn, 0.12, 0.1, 0.1, { rz: -0.4 }); tip.removeFromParent(); root.add(tip);   // (its horn tip in the sand while it waits)
  const rig = {
    root, anim: 'idle', actionT: 0, flash: 0, up: 0, want: 0, t: 0,
    play(a) { if (a !== this.anim) { this.anim = a; this.actionT = 0; } },
    hitFlash() { this.flash = 1; },
    update(dt) {
      this.t += dt; this.actionT += dt;
      // (how far out of the sand: 0 under it, 1 the head standing out of the hole)
      this.up += (this.want - this.up) * Math.min(1, dt * (this.want > this.up ? 14 : 5));
      head.position.y = -2.2 + this.up * 2.2; head.visible = this.up > 0.02;
      head.rotation.z = this.anim === 'dazed' ? Math.sin(this.t * 5) * 0.16 : 0;
      head.rotation.x = this.anim === 'dazed' ? 0.12 + Math.sin(this.t * 3.1) * 0.06 : 0;
      mound.scale.set(0.95 + this.up * 0.5, 0.3 * (1 - this.up * 0.6), 1.15 + this.up * 0.3);
      mound.position.y = this.anim === 'rise' ? Math.abs(Math.sin(this.actionT * 30)) * 0.05 : 0;
      this.flash = Math.max(0, this.flash - dt * 4);
      hide.emissive.setRGB(this.flash * 0.8, this.flash * 0.6, this.flash * 0.4);
      eye.emissiveIntensity = (this.anim === 'dazed' ? 3.2 : 1.6) + this.flash * 2;
    },
  };
  rig.parts = { body: head, crystal: eye, crystals: tip, legs: [], mound, tip, shellMat: hide };
  rig.j = {};
  return rig;
}
class SandHorn extends Crawler {
  constructor(game, def, mod) {
    super(game, def);
    game.scene.remove(this.rig.root);
    this.rig = hornRig(); game.scene.add(this.rig.root);
    this.mod = mod; this.hits = 0; this.state = 'nest'; this.stateT = 0; this.outT = 0; this.opened = false;
    this.radius = 0.6; this.bodyR = 0; this.hitR = 1.0; this.hitH = 2.2; this.aimY = 1.3; this.markY = 2.4;
    this.hp = this.maxHp = 99; this.material = 'stone';
    this.ring.material.color.set('#ffb35a'); this.slamR = B7.R;
    this.shadow.visible = false;
  }
  get phase() { return this.hits >= 2 ? 1 : 0; }
  freeze() { return false; }
  forkRing() { return false; }
  alert() {}
  hear() { return false; }
  sync() { this.rig.root.position.copy(this.pos); this.rig.root.rotation.y = this.angle; this.shadow.visible = false; }
  setPresent(on) { this.present = on; this.rig.root.visible = on && this.state !== 'gone'; this.shadow.visible = false; if (!on) this.ring.visible = false; }
  // a ball or a blow: on its head while it stands out of the hole, once each time; any other time it hits sand
  ballHit(ball, p) { return this.struck(p); }
  melee() { return this.struck(this.game.hero.pos); }
  damage() {}
  struck(p) {
    if (!this.alive) return 'immune';
    if (this.state !== 'out' || this.opened) { this.mod.sand(this, p); return 'immune'; }
    this.opened = true; this.hits++;
    const g = this.game;
    this.rig.hitFlash(); g.audio.play('growl', this.pos); g.camRig.shake(0.2);
    g.particles.burst(this.pos.x, this.pos.y + 1.5, this.pos.z, '#e8d2a8', 18, 4);
    if (this.hits >= B7.hits) { this.state = 'dying'; this.stateT = 0; this.ring.visible = false; g.combatDir?.done(this); this.mod.won7(this); return 'hit'; }
    this.stateT = Math.max(this.stateT, B7.out[this.phase] - 0.45);
    this.mod.hit(this);
    return 'hit';
  }
  get alive() { return this.state !== 'dead' && this.state !== 'dying' && this.state !== 'gone'; }
  update(dt) {
    const g = this.game, h = g.hero, M = this.mod, R = this.rig, DF = g.combatDir?.diff || { windup: 1, cool: 1 };
    if (this.state === 'dying') {
      // (beaten: a long groan, and down into the sand for good)
      this.stateT += dt; R.play('dazed'); R.want = Math.max(0, 1 - this.stateT / 1.6);
      if (Math.random() < dt * 20) g.particles.burst(this.pos.x, this.pos.y + 0.2, this.pos.z, '#cdb48c', 2, 2);
      if (this.stateT > 2.2) { this.state = 'gone'; this.rig.root.visible = false; }
      R.update(dt); this.sync(); return;
    }
    if (!this.present || !this.alive) return;
    this.stateT += dt; this.coolT = Math.max(0, this.coolT - dt);
    const on = M.on7(h.pos);
    let sp = 0, face = null;
    switch (this.state) {
      case 'nest': {
        // (in its crater in the cavern: its horn tip showing; it feels him come up into the room)
        const w = M.P7(W7.lair); this.pos.set(w.x, M.y0, w.z); R.want = 0; R.play('idle'); R.parts.tip.visible = true; R.parts.mound.visible = true;
        if (Math.random() < dt * 0.8) g.particles.burst(w.x, M.y0 + 0.2, w.z, '#cdb48c', 2, 0.6);
        if (on && !h.dead && g.state === 'play') { this.state = 'tunnel'; this.stateT = 0; g.particles.burst(w.x, M.y0 + 0.3, w.z, '#cdb48c', 24, 3); g.audio.play('rumble', w); M.woke(); }
        break;
      }
      case 'tunnel': {
        // (gone under: a moment, then its mound comes up in the room)
        R.parts.mound.visible = false; R.parts.tip.visible = false;
        if (this.stateT > 1.2) { const w = M.P7(W7.rise); this.pos.set(w.x, M.y0 + S184.UP, w.z); R.parts.mound.visible = true; this.state = 'hunt'; this.stateT = 0; this.coolT = 0.8; g.particles.burst(w.x, this.pos.y + 0.3, w.z, '#cdb48c', 20, 3); }
        break;
      }
      case 'hunt': {
        // the mound comes at him; close enough (or long enough), it stops and rises
        R.want = 0; R.play('idle'); R.parts.tip.visible = true;
        this.outT = on ? 0 : this.outT + dt;
        if (this.outT > 1.5) { this.state = 'home'; this.stateT = 0; g.combatDir?.done(this); break; }
        const d = this.distTo(h); face = this.angleTo(h); sp = d > B7.close ? B7.speed[this.phase] : 0;
        if (Math.random() < dt * 14) g.particles.burst(this.pos.x, this.pos.y + 0.15, this.pos.z, '#cdb48c', 1, 1.4);
        if (on && this.coolT <= 0 && (d <= B7.close + 0.2 || this.stateT > B7.hunt) && !h.dead && (g.combatDir?.canAttack(this) ?? true)) this.rise(this.phase === 1 && !this.feinted);
        break;
      }
      case 'rise': {
        // the tell: the mound shakes, the ring spreads round it
        R.play('rise');
        const tell = (this.feint ? B7.feint : B7.tell[this.phase]) * DF.windup, k = Math.min(1, this.stateT / tell), r = this.feint ? B7.feintR : B7.R;
        this.ring.visible = true; this.ring.position.set(this.pos.x, this.pos.y + 0.06, this.pos.z); this.ring.scale.setScalar(r * (0.3 + 0.7 * k)); this.ring.material.opacity = 0.3 + 0.5 * k;
        if (Math.random() < dt * 20) g.particles.burst(this.pos.x + (Math.random() - 0.5) * r, this.pos.y + 0.1, this.pos.z + (Math.random() - 0.5) * r, '#d8c098', 1, 1.6);
        if (this.stateT > tell) {
          // the burst
          this.state = 'burst'; this.stateT = 0; R.want = this.feint ? 0.6 : 1; R.play('up');
          g.audio.play('slam', this.pos); g.camRig.shake(this.feint ? 0.25 : 0.45); g.particles.burst(this.pos.x, this.pos.y + 0.4, this.pos.z, '#d8c098', this.feint ? 18 : 34, 5);
          const d = this.distTo(h);
          if (d < r + h.radius && Math.abs(h.pos.y - this.pos.y) < 1.2 && !h.dead) h.damage(this.feint ? 1 : 2, this.pos, !this.feint);
          this.ring.visible = false;
        }
        break;
      }
      case 'burst':
        if (this.stateT > 0.3) {
          if (this.feint) { this.feinted = true; this.feint = false; this.state = 'dive'; this.stateT = 0; this.quick = true; g.combatDir?.done(this); }
          else { this.state = 'out'; this.stateT = 0; this.opened = false; g.combatDir?.done(this); }
        }
        break;
      case 'out':
        // the opening: its head stuck out of the hole, dazed
        R.play('dazed'); R.want = 1; face = this.angleTo(h);
        if (this.stateT > B7.out[this.phase]) { this.state = 'dive'; this.stateT = 0; this.quick = false; }
        break;
      case 'dive':
        R.play('idle'); R.want = 0;
        if (this.stateT > (this.quick ? 0.25 : 0.5)) {
          this.state = 'hunt'; this.stateT = 0; this.coolT = this.quick ? 0 : 0.9 * DF.cool;
          if (!this.quick) this.feinted = false;
          // (after the feint it comes up again at once under him)
          if (this.quick) { this.pos.x = h.pos.x; this.pos.z = h.pos.z; M.leash7(this); this.rise(false); }
        }
        break;
      case 'home': {
        // (he left the room's floor: it goes under and back to its crater)
        R.want = 0; R.parts.mound.visible = false; R.parts.tip.visible = false;
        if (on && this.stateT > 0.6) { R.parts.mound.visible = true; this.state = 'hunt'; this.stateT = 0; this.outT = 0; this.coolT = 0.8; break; }
        if (this.stateT > 2.0) { this.state = 'nest'; this.stateT = 0; }
        break;
      }
      default: this.state = 'hunt';
    }
    if (face != null) this.angle = dampAngle(this.angle, face, 4, dt);
    if (sp) g.physics.move(this, Math.sin(this.angle) * sp * dt, Math.cos(this.angle) * sp * dt);
    if (this.state !== 'nest' && this.state !== 'tunnel' && this.state !== 'home') { M.leash7(this); this.pos.y = M.y0 + S184.UP; }
    R.update(dt); this.sync();
  }
  rise(feint) { this.state = 'rise'; this.stateT = 0; this.feint = !!feint; this.game.audio.play('rumble', this.pos); }
}

// ---------------------------------------------------------------- the module
export class Life165G extends ChapterBase {
  constructor(story) {
    super(story);
    this.visit = 0; this._n = {}; this._props = {}; this.E = null; this.young = []; this._bar = undefined; this._told = {}; this._hintT = 0; this._webT = 0;
    if (!L165G_ON) return;
    const A = story.l165, me = this;
    const wrap = (name, fn) => { const own = A[name].bind(A); A[name] = (...a) => fn(own, ...a); };
    wrap('giftFirst', (own, npc) => own(npc) || me.talkFirst(npc));
    wrap('interactables', (own, c, d) => { own(c, d); me.interactables(c, d); });
    wrap('interact', (own, it) => me.interact(it) || own(it));
    wrap('update', (own, dt) => { own(dt); me.update(dt); });
    wrap('onEnterRoom', (own, id) => { own(id); me.onEnterRoom(id); });
    wrap('onExitRoom', (own, id) => { own(id); me.onExitRoom(id); });
    wrap('applyFlags', (own) => { own(); me.applyFlags(); });
  }
  get on() { return L165G_ON; }
  get A() { return this.story.l165; }
  ix(key) { return this.story.chapters.findIndex((c) => c.key === key); }
  from(key) { const i = this.ix(key); return i >= 0 && this.story.index >= i; }
  able() { const b = this.game.hero?.body; return !b || b === 'twinsen'; }
  rid() { return this.game.room?.id || null; }
  get c() { return this.game.room?.center || { x: 0, z: 0 }; }
  get y0() { return this.game.room?.group?.position?.y || 0; }
  // plan metres → world, and back (each cave's plan: rooms161m.js CAVE161M)
  P6(p) { const c = this.c; return { x: c.x + p.x - S51.OX, z: c.z + p.z - S51.OZ }; }
  P7(p) { const c = this.c; return { x: c.x + p.x - S184.OX, z: c.z + p.z - S184.OZ }; }
  L6(w) { const c = this.c; return { x: w.x - c.x + S51.OX, z: w.z - c.z + S51.OZ }; }
  L7(w) { const c = this.c; return { x: w.x - c.x + S184.OX, z: w.z - c.z + S184.OZ }; }
  in(r, p) { return p.x > r.x0 && p.x < r.x1 && p.z > r.z0 && p.z < r.z1; }
  turn(id) { return (this._n[id] = (this._n[id] ?? -1) + 1); }
  // the windows: B6 from chapter 2 (the spider cave's mouth is open from chapter 1, its first fight the well's), B7 from
  // chapter 4 (Desert Island)
  live6() { return this.on && this.rid() === 'spidercave' && this.from('project') && !this.f.l165_b_spider && this.able(); }
  live7() { return this.on && this.rid() === 'monsterroom' && this.from('dig') && !this.f.l165_b_horn && this.able(); }
  // Twinsen on the gallery's floor (at its level) / on the monster room's floor
  on6(p) { const h = this.game.hero; return !h.dead && this.in(W6.field, this.L6(p)) && Math.abs(p.y - (this.y0 + S51.UP)) < 0.8; }
  on7(p) { const h = this.game.hero; return !h.dead && this.in(W7.field, this.L7(p)) && Math.abs(p.y - (this.y0 + S184.UP)) < 0.8; }
  clamp(E, r, toP, toL) {
    const q = toL(E.pos), x = Math.min(r.x1, Math.max(r.x0, q.x)), z = Math.min(r.z1, Math.max(r.z0, q.z));
    if (x !== q.x || z !== q.z) { const w = toP({ x, z }); E.pos.x = w.x; E.pos.z = w.z; E.kb?.set?.(0, 0); }
  }
  leash6(E) { this.clamp(E, W6.leash, (p) => this.P6(p), (w) => this.L6(w)); }
  leash7(E) { this.clamp(E, W7.leash, (p) => this.P7(p), (w) => this.L7(w)); }

  // ================================================================ the director's hooks (through phase A's)
  onEnterRoom(id) {
    this.remove();
    if (!this.on) return;
    this.visit++; this._told = {}; this._hintT = 0;
    this.props(id);
    if (id === 'spidercave' || id === 'monsterroom') this.spawn();
  }
  onExitRoom() { this.remove(); }
  applyFlags() {
    if (!this.on) return;
    const rid = this.rid();
    if (rid) this.props(rid);
    if (!(this.live6() || this.live7())) this.remove(); else if (!this.E) this.spawn();
  }
  spawn() {
    const g = this.game;
    if (this.E) return;
    if (this.live6()) {
      if (g.killed?.includes('l165g_spider')) { this.win6(true); return; }   // (beaten, the flag not yet saved: kept as beaten)
      const w = this.P6(W6.lair);
      this.E = new Weaver(g, { id: 'l165g_spider', kind: 'mite', x: w.x, z: w.z, group: 'l165g' }, this);
      this.E.pos.y = this.y0 + W6.lair.y; this.E.sync();
    } else if (this.live7()) {
      if (g.killed?.includes('l165g_horn')) { this.win7(true); return; }
      const w = this.P7(W7.lair);
      this.E = new SandHorn(g, { id: 'l165g_horn', kind: 'crawler', x: w.x, z: w.z, group: 'l165g' }, this);
      this.E.pos.y = this.y0; this.E.sync();
    } else return;
    g.enemies.push(this.E);
    this._fightT = 0;
  }
  remove() {
    const g = this.game, E = this.E;
    this.clearYoung(); this.unweb();
    if (E) {
      E.setPresent(false); g.combatDir?.done?.(E); E.endLines?.();
      for (const m of E.lines || []) m.removeFromParent();
      koGone(E);
      const i = g.enemies.indexOf(E); if (i >= 0) g.enemies.splice(i, 1);
    }
    this.E = null; this.bar(null);
  }
  update(dt = 1 / 60) {
    if (!this.on) return;
    const g = this.game, E = this.E;
    if (this._webT > 0 && (this._webT -= dt) <= 0) this.unweb();
    else if (this._webT > 0 && Math.random() < dt * 6) { const h = g.hero.pos; g.particles.burst(h.x, h.y + 0.15, h.z, '#eee6d4', 1, 0.5); }
    if (!E) return;
    const six = E instanceof Weaver;
    if (!E.alive) {
      // (beaten: the weaver's knock-out plays on, the sand-horn sinks; their bodies go when he leaves)
      if (six && !this.f.l165_b_spider) this.win6(false);
      this.bar(null);
      return;
    }
    if (six ? !this.live6() : !this.live7()) { this.remove(); return; }
    if (g.state === 'play' && !g.trans) { this.youngStep(dt); this.hints(dt); }
    const fight = !['nest', 'home', 'hop', 'tunnel'].includes(E.state) && g.state === 'play';
    this.bar(fight ? Math.max(0, (six ? B6.hits : B7.hits) - E.hits) / (six ? B6.hits : B7.hits) : null);
  }
  bar(v) { if (v === this._bar) return; this._bar = v; this.game.hud.boss?.(v, this.E instanceof SandHorn ? 'l165g_horn_name' : 'l165g_spider_name'); }
  // the way told again while he struggles: half a minute of fighting with no hit
  hints(dt) {
    const g = this.game, E = this.E;
    if (!E || ['nest', 'home', 'hop', 'tunnel'].includes(E.state) || g.hero.dead) return;
    if ((this._hintT += dt) > (E instanceof Weaver ? B6.hint : B7.hint)) { this._hintT = -60; g.hud.toast(E instanceof Weaver ? 'l165g_spider_hint' : 'l165g_horn_hint', null, 7000); }
  }
  woke() {
    const E = this.E; if (this._woke === this.visit + ':' + (E instanceof Weaver)) return;
    this._woke = this.visit + ':' + (E instanceof Weaver);
    this.chain([['hero', E instanceof Weaver ? 'l165g_tw_spider' : 'l165g_tw_horn']]);
  }
  hit(E) {
    this._hintT = 0;
    if (E instanceof Weaver && E.hits >= 2 && !E.young) {
      // (its second phase: its young out of the old husks)
      E.young = true; this.spawnYoung(B6.young);
      this.chain([['hero', 'l165g_tw_young']]);
    }
    if (E instanceof SandHorn && E.hits === 2 && !this._told.twice) { this._told.twice = true; this.game.camRig.shake(0.3); this.chain([['hero', 'l165g_tw_twice']]); }
  }
  fended(E, why) {
    if (this._told.legs) return; this._told.legs = true;
    this.game.hud.toast(why === 'nest' ? 'l165g_toast_nest' : 'l165g_toast_legs', null, 4500);
  }
  sand(E, p) {
    const g = this.game; if (p) g.particles.burst(p.x, p.y, p.z, '#cdb48c', 8, 1.6);
    if (!this._told.sand) { this._told.sand = true; g.hud.toast('l165g_toast_sand', null, 4500); }
  }
  // B6's strand: where along its line it stops (a wall), and whether he is in it
  reach(E, a, len) {
    const P = this.game.physics, y = E.pos.y + 0.3;
    for (let s = 0.6; s < len; s += 0.25) if (P.blockedAt?.(E.pos.x + Math.sin(a) * s, E.pos.z + Math.cos(a) * s, y, 0.05)) return Math.max(1, s - 0.1);
    return len;
  }
  onLine(E, a, len, h) {
    if (Math.abs(h.pos.y - E.pos.y) > 1.2) return false;
    const dx = h.pos.x - E.pos.x, dz = h.pos.z - E.pos.z, t = dx * Math.sin(a) + dz * Math.cos(a), n = Math.abs(dx * Math.cos(a) - dz * Math.sin(a));
    return t > 0 && t < len + h.radius && n < B6.line + h.radius * 0.5;
  }
  // caught in the strand: a life point, and the web on his boots slows him a moment (hero.speedK: nothing else writes it,
  // and it is never saved)
  webbed(E) {
    const g = this.game, h = g.hero;
    if (h.invuln > 0 || h.dead || h.combat?.iframes?.()) return;
    h.damage(1, E.pos);
    if (h.dead || h.hp <= 0) return;
    h.speedK = B6.webK; this._webT = B6.webT;
    g.particles.burst(h.pos.x, h.pos.y + 0.6, h.pos.z, '#f2ecde', 14, 2);
    if (!this._told.web) { this._told.web = true; g.hud.toast('l165g_toast_web', null, 4000); }
  }
  unweb() { if (this._webT > 0 || this.game.hero?.speedK === B6.webK) { const h = this.game.hero; if (h) delete h.speedK; } this._webT = 0; }
  // its young: the game's own Mite, small and dark, out of the husks. Not saved: a load starts the fight without them
  spawnYoung(n) { for (let i = 0; i < n; i++) { const c = W6.young[i % W6.young.length]; this.young.push({ pending: 0.4 + i * 0.5, p: this.P6({ x: c[0], z: c[1] }), id: 'l165g_young' + (this._yn = (this._yn || 0) + 1) }); } }
  youngStep(dt) {
    const g = this.game;
    for (const m of this.young) {
      if (m.e || (m.pending -= dt) > 0) continue;
      const e = createEnemy(g, { id: m.id, kind: 'mite', x: m.p.x, z: m.p.z, group: 'l165g', hp: 1 });
      const P = e.rig.parts; P.shellMat.color.set('#6a5c50'); P.crystal.color.set('#efdcb4'); P.crystal.emissive.set('#c4762a');
      e.state = 'chase'; e.angle = Math.atan2(g.hero.pos.x - e.pos.x, g.hero.pos.z - e.pos.z); m.e = e;
      g.enemies.push(e);
      g.particles.burst(e.pos.x, e.pos.y + 0.3, e.pos.z, '#d8d0c0', 10, 2); g.audio.play('alert', e.pos);
    }
    // (their kills are the fight's, not the world's: never kept in the save's list of the beaten)
    if (g.killed?.some((k) => k.startsWith('l165g_young'))) g.killed = g.killed.filter((k) => !k.startsWith('l165g_young'));
  }
  clearYoung() {
    const g = this.game;
    for (const m of this.young) {
      const e = m.e; if (!e) continue;
      const i = g.enemies.indexOf(e); if (i >= 0) g.enemies.splice(i, 1);
      e.rig.root.removeFromParent(); e.shadow?.removeFromParent(); g.combatDir?.done?.(e);
    }
    this.young = [];
    if (g.killed?.some((k) => k.startsWith('l165g_young'))) g.killed = g.killed.filter((k) => !k.startsWith('l165g_young'));
  }
  // beaten: the flag (the only thing kept of the fight)
  win6(silent) {
    const g = this.game;
    this.f.l165_b_spider = true;
    g.killed = (g.killed || []).filter((k) => k !== 'l165g_spider' && !k.startsWith('l165g_young'));
    for (const m of this.young) if (m.e?.alive) g.particles.burst(m.e.pos.x, m.e.pos.y + 0.3, m.e.pos.z, '#d8d0c0', 8, 1.6);
    this.clearYoung(); this.unweb(); this.bar(null); this.showProps();
    g.save(false);
    if (!silent) this.chain([['hero', 'l165g_tw_spider_won']]);
  }
  won7() {
    const g = this.game;
    this.bar(null);
    g.audio.play('growl', this.E?.pos);
    this.chain([['hero', 'l165g_tw_horn_won']]);
    this.win7(true);
  }
  win7() {
    const g = this.game;
    this.f.l165_b_horn = true;
    g.killed = (g.killed || []).filter((k) => k !== 'l165g_horn');
    this.bar(null); this.showProps();
    g.save(false);
  }

  // ================================================================ the rewards, and one line after
  interactables(consider, dist) {
    const g = this.game, h = g.hero, rid = this.rid();
    if (!this.on || !this.able() || g.state !== 'play') return;
    if (rid === 'spidercave' && !this.f.l165_g1) { const w = this.P6(W6.bag); if (Math.abs(h.pos.y - this.y0) < 0.8) consider(dist(w.x, w.z), 1.3, { kind: 'l165g', what: 'bag', x: w.x, z: w.z, label: this.f.l165_b_spider ? 'p_l165g_bag' : 'p_l165g_web' }); }
    if (rid === 'monsterroom' && !this.f.l165_h1) { const w = this.P7(W7.jar); if (Math.abs(h.pos.y - this.y0 - S184.UP) < 0.8) consider(dist(w.x, w.z), 1.3, { kind: 'l165g', what: 'jar', x: w.x, z: w.z, label: 'p_l165g_jar' }); }
  }
  interact(it) {
    if (!this.on || it?.kind !== 'l165g') return false;
    const g = this.game, f = this.f, h = g.hero;
    const give = (flag, key) => { h.act?.('pickup', 0.8, null, 0.4); g.audio.play('rummage'); this.chain([['hero', key]], () => { f[flag] = true; this.giveClover(); this.A.coins(PAY); this.showProps(); g.save(false); }); };
    if (it.what === 'bag') {
      if (!f.l165_b_spider) { g.audio.play('deny'); this.chain([['hero', 'l165g_tw_webbed']]); return true; }
      give('l165_g1', 'l165g_tw_bag'); return true;
    }
    if (it.what === 'jar') {
      if (!f.l165_b_horn) { g.audio.play('deny'); this.chain([['hero', 'l165g_tw_jar_not']]); return true; }
      give('l165_h1', 'l165g_tw_jar'); return true;
    }
    return false;
  }
  // Hedda (Citadel) after the weaver; the Hacienda's owner after the sand-horn: once each
  talkFirst(npc) {
    if (!this.on || !this.able()) return false;
    const id = npc?.def?.id, f = this.f, g = this.game;
    const once = (flag, key) => { if (this.ownFirst(npc)) return true; npc.engage?.(); this.chain([[id, key]], () => { npc.release?.(); f[flag] = true; g.save(false); }); return true; };
    if (id === 'hedda' && f.l165_b_spider && !f.l165_g2) return once('l165_g2', 'l165g_hedda');
    if (id === 'ih_hacowner' && f.l165_b_horn && !f.l165_h2) return once('l165_h2', 'l165g_owner');
    return false;
  }

  // ================================================================ the lairs and the rewards (made on the room's first visit)
  props(rid) {
    if (rid !== 'spidercave' && rid !== 'monsterroom') return;
    const R = this.game.regions?.built?.(rid);
    if (!R?.group || this._props[rid]?._g === R.group) return;
    const G = R.group, gp = G.position, c = R.center || this.c, P = (this._props[rid] = { _g: G });
    const o = new THREE.Group(); o.name = 'l165g_' + rid; G.add(o);
    // (pieces placed in plan metres: the room's frame is its centre)
    const C = rid === 'spidercave' ? S51 : S184;
    const at = (m, px, y, pz, ry = 0) => { m.position.set(c.x + px - C.OX - gp.x, y, c.z + pz - C.OZ - gp.z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; o.add(m); return m; };
    const web = webMat(), bone = MAT.paint('#cdbfa2', 0.85);
    if (rid === 'spidercave') {
      // the lair: a funnel of web on the shelf, its mouth to the gallery; bones and husks round it, a skein down the face
      const L = W6.lair;
      for (const [dx, dz, ry, s, rx, y] of [[-1.2, 0.2, 0.9, 2.2, -0.2, 0.9], [1.3, 0.2, -0.9, 2.2, -0.2, 0.9], [0, -0.7, 0, 2.6, 0.1, 1.1], [-0.4, 0.4, 0.3, 1.6, -1.2, 0.35], [0.5, 0.4, -0.3, 1.6, -1.25, 0.35], [0, 1.05, 0, 1.6, 0.25, -0.15]])
        { const m = at(new THREE.Mesh(new THREE.PlaneGeometry(s, s), web), L.x + dx, L.y + y, L.z + dz, ry); m.rotation.x = rx; m.castShadow = false; }
      at(new THREE.Mesh(new THREE.CircleGeometry(1.5, 12).rotateX(-PI / 2), web), L.x, L.y + 0.03, L.z).castShadow = false;
      for (const [dx, dz, ry] of [[-1.8, 0.1, 0.4], [1.9, -0.2, 2.1], [-0.9, -0.6, 1.2]]) { const b = at(new THREE.Mesh(cyl(0.028, 0.024, 0.42, 6), bone), L.x + dx, L.y + 0.05, L.z + dz, ry); b.rotation.z = PI / 2; }
      at(new THREE.Mesh(sphere(0.12, 10, 8), bone), L.x + 1.4, L.y + 0.1, L.z + 0.3).scale.set(0.95, 0.85, 1.15);
      // the satchel on the alcove's ledge: webbed into a lump until the weaver is beaten
      const sh = S51.alcove.shelf, bag = new THREE.Group();
      const canvas = MAT.paint('#3f7e8a', 0.85), strap = MAT.paint('#2a2520', 0.8);
      bag.add(Object.assign(new THREE.Mesh(rbox(0.42, 0.28, 0.16, 0.05), canvas), { position: new THREE.Vector3(0, 0.14, 0) }));
      bag.add(Object.assign(new THREE.Mesh(rbox(0.44, 0.1, 0.18, 0.03), canvas), { position: new THREE.Vector3(0, 0.27, 0.01) }));
      const st = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.014, 4, 12, PI), strap); st.position.set(0, 0.28, 0); bag.add(st);
      at(bag, W6.bag.x, sh.y, W6.bag.z + 0.05, 0.25);
      const lump = at(new THREE.Mesh(sphere(0.36, 9, 7), web), W6.bag.x, sh.y + 0.18, W6.bag.z + 0.05); lump.scale.set(1.1, 0.8, 0.7); lump.castShadow = false;
      P.bag = bag; P.lump = lump;
    } else {
      // the lair: a sand crater in the low cavern, a rim of drifts, bones in it and a shed horn
      const L = W7.lair, sand = MAT.paint('#c9ad84', 1);
      for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2, r = 1.25; const m = at(new THREE.Mesh(new THREE.SphereGeometry(1, 10, 4, 0, PI * 2, 0, PI / 2), sand), L.x + Math.cos(a) * r, 0, L.z + Math.sin(a) * r, a); m.scale.set(0.55, 0.22, 0.4); }
      at(new THREE.Mesh(new THREE.CircleGeometry(1.15, 14).rotateX(-PI / 2), MAT.paint('#8f7658', 1)), L.x, 0.015, L.z).castShadow = false;
      for (const [dx, dz, ry] of [[-0.5, 0.3, 0.5], [0.4, -0.4, 1.9], [0.2, 0.6, 2.8]]) { const b = at(new THREE.Mesh(cyl(0.03, 0.026, 0.46, 6), bone), L.x + dx, 0.05, L.z + dz, ry); b.rotation.z = PI / 2; }
      const shed = at(new THREE.Mesh(cyl(0.001, 0.09, 0.62, 6), MAT.paint('#e4d6bc', 0.7)), L.x + 1.9, 0.1, L.z - 0.9, 0.6); shed.rotation.z = 1.45;
      // the offering jar on the alcove's ledge
      const sh = S184.alcove.shelf, jar = new THREE.Group(), clay = MAT.paint('#a0583a', 0.85);
      jar.add(Object.assign(new THREE.Mesh(sphere(0.17, 10, 8), clay), { position: new THREE.Vector3(0, 0.16, 0) }));
      jar.add(Object.assign(new THREE.Mesh(cyl(0.08, 0.1, 0.12, 10), clay), { position: new THREE.Vector3(0, 0.33, 0) }));
      jar.add(Object.assign(new THREE.Mesh(cyl(0.09, 0.09, 0.03, 10), MAT.paint('#6b4a2e', 0.9)), { position: new THREE.Vector3(0, 0.4, 0) }));
      at(jar, W7.jar.x, sh.y, W7.jar.z);
      P.jar = jar;
    }
    this.showProps();
  }
  showProps() {
    const P = this._props, f = this.f;
    if (P.spidercave?.bag) { P.spidercave.bag.visible = !f.l165_g1; P.spidercave.lump.visible = !f.l165_b_spider; }
    if (P.monsterroom?.jar) P.monsterroom.jar.visible = !f.l165_h1;
  }
}

// the caves' own web (rooms161m.js webM: its torn grey web texture, drawn once)
const webMat = () => caveWebMat();
