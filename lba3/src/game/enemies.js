// Enemies. Every attack is telegraphed (a visible wind-up the player can read
// and react to), every hit gets a reaction (flash, knockback, stagger).
//  - Crystal mite: wanders, rears up and glows, then lunges and bites.
//  - Warden drone (the Joint Project's security): patrols a loop, sees in a
//    cone (Discreet mode and hiding make Twinsen hard to spot), alerts,
//    charges its prongs and fires a slow zap; staggers when hit.
import * as THREE from 'three';
import { Actor } from './actors.js';
import { GuardDog } from './guarddog.js';
import { Guard } from './guards.js';
import { sculptRigid } from '../engine/sculpt.js';
import { angleDiff, dampAngle, clamp, damp } from '../engine/math.js';
import { KnockOut, koActive } from './death.js';
import { createGuardianRig, createHaulerRig, createFan, createSlamMarks } from './bossmodels.js';
import { solveHand, restoreJoints, PALM } from '../engine/handik.js';
import { NEAR_K, suspect, calm as calmMark, seen as seenMark, draw as drawMark } from './noticemark.js';
import { f58, LINE_K, LINE_END } from './fight58.js';
import { SPELLSUNIQUE, miteShell, ping, shatter } from './spellsunique.js';
import { SPELLS613 } from './spells613.js';   // (the shells need the lightning on the main path)   // (SPELLS-UNIQUE-2112: the crystal-shelled mites; ?spellsunique=old)
// BEHAVIOUR-MODES (P125): how far the creatures that notice by range alone notice Twinsen in Normal, Athletic and
// Aggressive (m); Discreet multiplies them by hero.sneak() (0.4 sneaking, 0.25 still), hiding blinds them as before
const MITE_SEE = 6, SENTRY_SEE = 9, SENTRY_SURE = 6, CRAWLER_SEE = 9;

// SOLID-ENEMY (the user, 29.10: "what LBA2 did"): how wide each enemy's body is to Twinsen, who stops at it and slides
// (Hero.keepApart; the enemy itself stops at him: Actor.keepOffHero). LBA2 makes every actor with a body solid to him
// (OBJECT.CPP CheckObjCol: his box against every body's box; 533 of the 557 killable actors in its scenes also carry
// CHECK_OBJ_COL themselves) and sizes the box from the body's own extents (FICHE.CPP InitBodyZV: the mean of its half
// width and half depth): its soldiers 0.33–0.43 m, its dog 0.40 m, Twinsen 0.42 m. Ours from our models the same way,
// trimmed of what sticks out (legs splayed, a shield arm, a rotor, the guardian's orbiting rings); the people's girth is
// SOLID-NPC's (actors.js contactRadius). A flyer's hull also has a height: lo / hi from its hover point.
export const BODY_R = {
  mite: 0.5, crawler: 1.05, sentry: 0.6,
  drone: { r: 0.5, lo: -0.49, hi: 0.65 }, hauler: { r: 0.9, lo: -0.61, hi: 0.5 }, guardian: { r: 1.4, lo: -1.5, hi: 1.75 },
};

const vmat = (rough = 0.6, metal = 0) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: metal });

// ------------------------------------------------------------------ crystal mite
function miteBodyGeo() {
  return sculptRigid({
    key: 'mite-body', groups: { b: 0.05, c: 0.0 }, joinK: 0.02,
    colors: { shell: '#3a4a5c', belly: '#6a7a88', crystal: '#8ff0ff' },
    prims: [
      { type: 'ell', c: [0, 0.42, -0.22], r: [0.3, 0.22, 0.34], mat: 'shell', group: 'b', bone: 'x', wobble: (x, y, z) => Math.sin(z * 40) * 0.006 },
      { type: 'ell', c: [0, 0.4, 0.12], r: [0.22, 0.17, 0.18], mat: 'shell', group: 'b', bone: 'x' },
      { type: 'ell', c: [0, 0.38, 0.32], r: [0.15, 0.12, 0.13], mat: 'shell', group: 'b', bone: 'x' },
      { type: 'ell', c: [0, 0.3, -0.15], r: [0.24, 0.1, 0.3], mat: 'belly', group: 'b', bone: 'x' },
      { type: 'cone', a: [0.06, 0.34, 0.4], b: [0.12, 0.3, 0.55], r1: 0.035, r2: 0.01, mat: 'belly', group: 'b', bone: 'x' },
      { type: 'cone', a: [-0.06, 0.34, 0.4], b: [-0.12, 0.3, 0.55], r1: 0.035, r2: 0.01, mat: 'belly', group: 'b', bone: 'x' },
    ],
    paint: (p, m, col) => { if (m === 'shell') col.offsetHSL(0, 0, Math.max(0, p.y - 0.45) * 0.6); },
    bounds: { min: [-0.4, 0.1, -0.65], max: [0.4, 0.7, 0.62] }, cell: 0.02,
  });
}
function miteCrystalGeo() {
  // a cluster of crystal spikes growing out of the back
  const prims = [];
  const spikes = [[0, 0.62, -0.25, 0.28, 0.07], [0.12, 0.58, -0.1, 0.2, 0.05], [-0.13, 0.58, -0.32, 0.22, 0.055], [0.08, 0.57, -0.42, 0.16, 0.045], [-0.08, 0.55, 0.05, 0.14, 0.04]];
  for (const [x, y, z, h, r] of spikes) prims.push({ type: 'cone', a: [x, y - 0.12, z], b: [x * 1.6, y + h, z * 1.1], r1: r, r2: 0.004, mat: 'c', group: 'c', bone: 'x' });
  return sculptRigid({ key: 'mite-crystals', prims, groups: { c: 0.0 }, joinK: 0.0, colors: { c: '#bff8ff' }, bounds: { min: [-0.3, 0.38, -0.6], max: [0.3, 1.0, 0.3] }, cell: 0.015 });
}
function miteLegGeo() {
  return sculptRigid({
    key: 'mite-leg', groups: { l: 0.02 }, joinK: 0.0, colors: { l: '#2c3846' },
    prims: [
      { type: 'cone', a: [0, 0, 0], b: [0.22, 0.12, 0], r1: 0.035, r2: 0.028, mat: 'l', group: 'l', bone: 'x' },
      { type: 'cone', a: [0.22, 0.12, 0], b: [0.36, -0.28, 0], r1: 0.028, r2: 0.01, mat: 'l', group: 'l', bone: 'x' },
    ],
    bounds: { min: [-0.06, -0.33, -0.06], max: [0.42, 0.18, 0.06] }, cell: 0.012,
  });
}

export function createMiteRig() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const shellMat = vmat(0.45, 0.1);
  const crystal = new THREE.MeshStandardMaterial({ color: '#bff8ff', emissive: '#30c8f0', emissiveIntensity: 1.1, roughness: 0.15, metalness: 0.1 });
  const b = new THREE.Mesh(miteBodyGeo(), shellMat); b.castShadow = true; body.add(b);
  const c = new THREE.Mesh(miteCrystalGeo(), crystal); c.castShadow = true; body.add(c);
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#ffb05a', emissive: '#ff7a1a', emissiveIntensity: 2 });
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), eyeMat); e.position.set(sx * 0.07, 0.44, 0.43); body.add(e); }
  const legs = [];
  const legGeo = miteLegGeo();
  for (let i = 0; i < 6; i++) {
    const side = i < 3 ? 1 : -1;
    const g = new THREE.Group();
    g.position.set(side * 0.16, 0.38, 0.18 - (i % 3) * 0.2);
    g.rotation.y = side > 0 ? -(i % 3 - 1) * 0.35 : Math.PI + (i % 3 - 1) * 0.35;
    const l = new THREE.Mesh(legGeo, shellMat); l.castShadow = true; g.add(l);
    body.add(g); legs.push(g);
  }
  const rig = {
    root, anim: 'idle', t: 0, flash: 0, rear: 0, actionT: 0,
    play(a) { if (a !== this.anim) { this.anim = a; this.actionT = 0; } }, hitFlash() { this.flash = 1; },
    update(dt, speed = 0) {
      this.t += dt * (2 + speed * 4);
      this.actionT += dt;
      if (this.anim === 'dead' && this.ko) { koMite(this, this.ko, dt); return; }
      // (an ice mite's slide: legs splayed out flat, still; COMBAT-2)
      legs.forEach((g, i) => { g.rotation.z = this.anim === 'slide' ? 0.5 : Math.sin(this.t * 3 + i * 1.7) * 0.35 * Math.min(1, speed + 0.1); });
      // rearing = the bite wind-up: front lifts, crystals flare. (COMBAT-2: an ice mite's slide is told apart: it crouches
      // nose down, flat to the snow — 'crouch', then 'slide' on its belly — its crystals flaring white the same way)
      const want = this.anim === 'windup' ? 1 : this.anim === 'lunge' ? 0.4 : this.anim === 'crouch' ? -0.55 : this.anim === 'slide' ? -0.3 : 0;
      this.rear += (want - this.rear) * (1 - Math.exp(-dt * 12));
      body.rotation.x = -this.rear * 0.55;
      body.position.y = Math.abs(Math.sin(this.t * 3)) * 0.03 + this.rear * 0.12;
      this.flash = Math.max(0, this.flash - dt * 4);
      crystal.emissiveIntensity = 1.1 + Math.abs(this.rear) * 2.5 + this.flash * 3 + (this.anim === 'windup' || this.anim === 'crouch' ? Math.sin(this.actionT * 40) * 0.8 : 0);
      const ig = this.iceGlow || 0;   // (an ice mite's shell: frosted pale, COMBAT-2)
      shellMat.emissive.setRGB(this.flash + ig, this.flash + ig * 1.25, this.flash + ig * 1.5);
    },
  };
  rig.parts = { body, legs, crystal, shellMat, crystals: c };
  rig.j = {};
  return rig;
}
// a mite knocked out (death.js): its crystals shatter (the kill's burst), the blow flips it over onto its back in a
// little hop, the legs curl up and
// twitch a few times after it lands, the glow goes out. (Rate-limited from whatever it was doing.)
function koMite(rig, K, dt) {
  const { body, legs, crystal, shellMat } = rig.parts, t = K.t, T = K.T, lim = 12 * dt;
  const to = (o, ax, v, r = 18) => { const c = o.rotation[ax]; o.rotation[ax] = c + clamp(damp(c, v, r, dt) - c, -lim, lim); };
  const u = clamp(t / T.roll, 0, 1), roll = u * u * (3 - 2 * u);
  to(body, 'z', K.side * Math.PI * roll, 60); to(body, 'x', 0, 14);
  body.position.y = damp(body.position.y, 0, 14, dt);
  rig.rear = damp(rig.rear, 0, 14, dt);
  const curl = -0.85 * clamp(t / 0.25, 0, 1);   // (tips in under the belly: up in the air once it is on its back)
  legs.forEach((g, i) => {
    const tw = K.impactT != null ? Math.sin(t * 26 + i * 1.7) * 0.4 * Math.exp(-(t - K.impactT) * 2.6) : Math.sin(t * 30 + i * 2.1) * 0.3;
    to(g, 'z', curl + tw, 30);
  });
  rig.flash = Math.max(0, rig.flash - dt * 4);
  crystal.emissiveIntensity = (1.1 + rig.flash * 3) * Math.max(0.08, 1 - t / 0.9);
  shellMat.emissive.setRGB(rig.flash, rig.flash, rig.flash);
}

// the ice mites' frost slide (COMBAT-2, chapter 6): taken from min–max m off; tell s of crouching (its streak holds still
// for the last `hold` s), along at `speed` m/s, then `skid` s spinning (the opening), not again for `again` s. And on the ice
// they skitter aside from a ball thrown from further than `hopFrom` m (not again for `hopCool` s; never while crouched,
// sliding or spinning): Yorna's "up close a blade is quicker than any ball" — close in, or catch them in their opening
export const ICE_SLIDE = { min: 2.6, max: 6.2, tell: 0.75, hold: 0.3, speed: 9, skid: 1.0, again: 2.6, hopFrom: 3.2, hopCool: 1.4 };

// A cautious close-range attacker: it circles at a safe distance until the director lets it attack, rears
// up (the tell), lunges, then sits low for a moment (the opening). Any hit staggers it (it's small).
export class Mite extends Actor {
  constructor(game, def) {
    super(game, createMiteRig(), def.x, def.z, 0.4);
    this.def = def;
    this.id = def.id;
    this.group = def.group || 'well';
    this.hp = this.maxHp = def.hp || 2;
    this.state = 'idle';
    this.home = { x: def.x, z: def.z };
    this.wanderT = Math.random() * 3; this.deadT = 0; this.hurtT = 0; this.stateT = 0; this.coolT = 0;
    this.angle = Math.random() * 6;
    this.circle = Math.random() < 0.5 ? 1 : -1;
    this.present = true;
    this.material = 'crystal'; this.aimY = 0.4; this.markY = 0.9; this.hitH = 1.0; this.recentHitT = 0;
    this.bodyR = BODY_R.mite;   // (SOLID-ENEMY: Actor.keepOffHero, Hero.keepApart)
    // COMBAT-2: the Hamalayi's ice mites (chapter 6, def.ice) have a second attack, the frost slide: from a few metres off
    // they crouch while a pale streak on the snow shows the line (ICE_SLIDE.tell; it follows him, then holds still for the
    // last moment), then they shoot along it on their bellies, committed; at its end they spin on the ice, open (ICE_SLIDE.skid)
    if (def.ice) {
      this.ice = true; this.slideCool = 0.8 + (def.wake || 0);
      const P = this.rig.parts; P.crystal.color.set('#f2fcff'); P.crystal.emissive.set('#8fd8ff'); this.rig.iceGlow = 0.16;
      this.streak = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5), new THREE.MeshBasicMaterial({ color: '#cfefff', transparent: true, opacity: 0, depthWrite: false }));
      this.streak.visible = false; this.streak.renderOrder = 2; game.scene.add(this.streak);
    }
    // SPELLS-UNIQUE-2112: a crystal-shelled mite (def.shell): the ball, blades, fists and darts glance off its shell with a
    // ping; the lightning runs through it and kills it (weapons.js marks its hits: _bolt). def.guard {x, z, r}: it holds
    // that ground (the dig's last ramp) and never chases further than r from it
    if (def.shell && SPELLSUNIQUE && SPELLS613) this.armShell();
  }
  armShell() { if (this.shelled) return; this.shelled = true; this.shellM ??= miteShell(); if (this.shellM.parent !== this.rig.parts.body) this.rig.parts.body.add(this.shellM); this.shellM.visible = true; }
  dropShell(fx = false) {
    if (!this.shelled) return; this.shelled = false; if (this.shellM) this.shellM.visible = false;
    if (fx) { const g = this.game; shatter(g.audio); g.particles.burst(this.pos.x, this.pos.y + 0.6, this.pos.z, '#e6f2ff', 22, 4.5); g.particles.burst(this.pos.x, this.pos.y + 0.5, this.pos.z, '#9a9cff', 10, 3); }
  }
  // something that isn't the lightning met the shell: a ping, a spark, a little push; the story says so once (spells613.js)
  shellBlock(src, p) {
    const g = this.game, q = p || g.hero.pos;
    ping(g.audio); this.rig.hitFlash();
    g.particles.burst(q.x ?? this.pos.x, (q.y ?? this.pos.y) + (p ? 0 : 0.6), q.z ?? this.pos.z, '#ffffff', 9, 4.5);
    g.particles.burst(this.pos.x, this.pos.y + 0.62, this.pos.z, '#bfe8ff', 5, 2);
    if (q) { const a = Math.atan2(this.pos.x - q.x, this.pos.z - q.z); this.kb.set(Math.sin(a) * 2.5, Math.cos(a) * 2.5); }
    if (this.state === 'idle' || this.state === 'heed') this.state = 'chase';
    this.shellHits = (this.shellHits || 0) + 1;
    g.story?.sp613?.shellBounce?.(this, src);
  }
  get alive() { return this.state !== 'dead'; }
  setPresent(on) { this.present = on; if (!on && this.streak) this.streak.visible = false; if ((this.ko && this.state === 'dead') || this.gone) return; this.rig.root.visible = on && this.alive; this.shadow.visible = on && this.alive; }
  // an ice mite skitters aside from a ball coming at it from afar (ICE_SLIDE.hopFrom): a quick sidestep across the ball's line
  skitter() {
    const g = this.game, b = g.ball, h = g.hero;
    if (this.hopCool > 0 || !(this.state === 'chase' || this.state === 'idle') || this.hurtT > 0 || this.frozenT > 0 || this.ringT > 0) return;
    if (!b || b.state !== 'fly' || b.hits?.has(this) || this.distTo(h) < ICE_SLIDE.hopFrom) return;
    const rx = this.pos.x - b.pos.x, rz = this.pos.z - b.pos.z, d = Math.hypot(rx, rz), sp = Math.hypot(b.vel.x, b.vel.z);
    if (d > 2.8 || sp < 1 || (rx * b.vel.x + rz * b.vel.z) <= 0) return;
    const px = -b.vel.z / sp, pz = b.vel.x / sp, side = (rx * px + rz * pz) >= 0 ? 1 : -1;   // (away from the ball's line, on its own side)
    this.kb.set(px * side * 12, pz * side * 12); this.hopCool = ICE_SLIDE.hopCool;
    g.particles.burst(this.pos.x, this.pos.y + 0.1, this.pos.z, '#f4fbff', 6, 2);
  }
  // (an ice mite's slide cut short — struck, frozen, rung — or done: the streak off, the spin straightened)
  endSlide() { if (this.streak) this.streak.visible = false; this.rig.parts.body.rotation.z = 0; this.rig.parts.body.rotation.y = 0; }
  alert() { if (this.alive && this.state === 'idle') this.state = 'chase'; }
  // TEMPLE-163 (story/temple163.js, the catacombs): a noise heard (a falling stone, a bell, a rocking plank): it turns
  // and goes to look for t seconds, head swinging, then wanders home. Only from idle (a chase goes on as it was); while
  // it looks it notices him as ever, a little sooner close by
  hear(p, t = 6) {
    if (!this.alive || !(this.state === 'idle' || this.state === 'heed')) return false;
    this.state = 'heed'; this.stateT = 0; this.heedAt = { x: p.x, z: p.z }; this.heedT = t; this.noticeT = 0;
    return true;
  }
  melee(D) { if (this.shelled) { this.shellBlock('melee', null); return 'blocked'; } this.damage(D.dmg, this.game.hero.pos); return 'hit'; }
  ballHit(ball, p) {
    if (this.shelled && !this._bolt) { if (!ball.arsenal && ball.vel) ball.bounceOff = this; this.shellBlock(ball.arsenal ? 'shot' : 'ball', p); return 'blocked'; }
    this.damage(ball.damage, p); return 'hit';
  }
  // Bram's pump lance (tools.js): cold water stiffens a crystal mite where it stands for a while (a bite cut short)
  freeze(t) {
    if (!this.alive) return false;
    if (this.state === 'windup' || this.state === 'lunge' || this.state === 'slidewind' || this.state === 'slide') { this.state = 'chase'; this.bit = false; this.game.combatDir?.done(this); this.endSlide(); }
    this.frozenT = t; this.kb.set(0, 0); this.rig.hitFlash();
    return true;
  }
  // Ilka's singing fork (tools.js, EQUIP-2b): its crystals ring with the note: it shudders where it stands, crystals
  // flaring, for a while (a bite or a slam cut short), then carries on; blows land as ever meanwhile
  forkRing(t) {
    if (!this.alive) return false;
    if (this.state === 'windup' || this.state === 'lunge' || this.state === 'slam' || this.state === 'slidewind' || this.state === 'slide') {
      this.state = 'chase'; this.bit = false; this.slammed = false; this.endSlide?.();
      if (this.ring?.isMesh) this.ring.visible = false;
      this.game.combatDir?.done(this);
    }
    this.ringT = t; this.kb.set(0, 0); this.rig.hitFlash();
    return true;
  }
  // a frame of that shudder (Mite and Crawler update): true while it lasts
  shudder(dt) {
    if (!(this.ringT > 0)) return false;
    const g = this.game, P = this.rig.parts;
    this.ringT = Math.max(0, this.ringT - dt);
    const k = Math.min(1, this.ringT * 2);
    P.body.rotation.z = Math.sin(g.time * 38) * 0.12 * k;
    P.crystal.emissiveIntensity = 1.1 + 2.5 * k + Math.sin(g.time * 30) * 0.6 * k;
    if (Math.random() < dt * 6) g.particles.burst(this.pos.x, this.pos.y + 0.6 * this.rig.root.scale.y, this.pos.z, '#bff8ff', 1, 1.2);
    if (this.ringT === 0) P.body.rotation.z = 0;
    this.applyKnockback(dt);
    g.physics.fall(this, dt); this.sync();
    return true;
  }
  damage(n, from) {
    if (!this.alive) return;
    const g = this.game;
    // (SPELLS-UNIQUE-2112: through the shell only the lightning: it shatters it and the charge in the crystal kills)
    if (this.shelled) { if (!this._bolt) { this.shellBlock('other', from); return; } this.dropShell(true); n = Math.max(n, this.hp); }
    this.hp -= n; this.rig.hitFlash(); this.hurtT = 0.35; this.recentHitT = 2.5;
    g.particles.burst(this.pos.x, this.pos.y + 0.5, this.pos.z, '#9ff4ff', 10, 4);
    if (from) { const a = Math.atan2(this.pos.x - from.x, this.pos.z - from.z); this.kb.set(Math.sin(a) * 8, Math.cos(a) * 8); }
    // a hit interrupts the bite or the slide (small: always staggers)
    if (this.state === 'windup' || this.state === 'lunge' || this.state === 'slidewind' || this.state === 'slide') g.combatDir?.done(this);
    if (this.ice) this.endSlide();
    this.state = 'chase'; this.coolT = 0.7;
    if (this.hp <= 0) { this.state = 'dead'; g.combatDir?.done(this); g.audio.play('break', this.pos); g.particles.burst(this.pos.x, this.pos.y + 0.4, this.pos.z, '#bff8ff', 30, 5); this.rig.parts.crystals.visible = false; new KnockOut(this, 'mite', from); g.onEnemyKilled(this); }
  }
  update(dt) {
    if (koActive(this)) { if (this.streak) this.streak.visible = false; this.ko.update(dt); return; }   // (knocked out: death.js; then gone)
    if (!this.present || !this.alive) return;
    const g = this.game, hero = g.hero, D = g.combatDir?.diff || { windup: 1, cool: 1 };
    if (this.ice) { this.slideCool = Math.max(0, this.slideCool - dt); this.hopCool = Math.max(0, (this.hopCool || 0) - dt); this.skitter(); }
    // frozen by the pump lance: still as a stone, its pose held, a little frost coming off it; it still falls
    if (this.frozenT > 0) {
      this.frozenT = Math.max(0, this.frozenT - dt);
      if (Math.random() < dt * 5) g.particles.burst(this.pos.x, this.pos.y + 0.45, this.pos.z, '#e8fbff', 1, 0.8);
      g.physics.fall(this, dt); this.sync();
      return;
    }
    if (this.shudder(dt)) return;   // (the singing fork: EQUIP-2b)
    this.hurtT = Math.max(0, this.hurtT - dt);
    this.coolT = Math.max(0, this.coolT - dt);
    this.recentHitT = Math.max(0, this.recentHitT - dt);
    const d = this.distTo(hero);
    let sp = 0, side = 0;
    this.stateT += dt;
    if (this.state === 'idle') {
      this.wanderT -= dt;
      if (this.wanderT < 0) { this.wanderT = 1.5 + Math.random() * 2; this.angle = Math.atan2(this.home.x - this.pos.x + (Math.random() - 0.5) * 4, this.home.z - this.pos.z + (Math.random() - 0.5) * 4); }
      sp = this.wanderT > 1 ? 1.2 : 0;
      // (def.wake: a mite that has noticed him stirs for that long before it comes: DIFFICULTY, the galleries' mites
      //  wake one after the other, not all with the first step into the room)
      // (BEHAVIOUR-MODES, P125: Discreet works on it too: 6 m × hero.sneak(), 2.4 m sneaking, 1.5 m still; was 6 m in every
      //  mode. A mite that stirs first (def.wake) shows a "?" while it stares: noticemark.js)
      // (a guard that reached the end of its ground walks home before it minds him again, 5 s at most: it stood at the edge and
      //  took him up anew every frame, squealing)
      if (this.homeT > 0) {
        const hx = this.home.x - this.pos.x, hz = this.home.z - this.pos.z; this.homeT = Math.hypot(hx, hz) < this.def.guard.r * 0.4 ? 0 : this.homeT - dt;
        if (this.homeT > 0) { this.angle = dampAngle(this.angle, Math.atan2(hx, hz), 6, dt); sp = 2.0; }
      }
      if (!(this.homeT > 0) && d < MITE_SEE * hero.sneak() && !hero.dead && hero.visibility() > 0.2) {
        this.noticeT = (this.noticeT || 0) + dt;
        if (this.def.wake) { this.angle = dampAngle(this.angle, this.angleTo(hero), 4, dt); sp = 0; const nm = suspect(this, dt); if (nm) nm.near = true; }
        if (this.noticeT >= (this.def.wake || 0)) { this.state = 'chase'; this.noticeT = 0; g.audio.play('alert', this.pos); }
      } else this.noticeT = 0;
      if (!(this.noticeT > 0)) calmMark(this, dt);
      this.rig.play('idle');
    } else if (this.state === 'heed') {
      // (TEMPLE-163: gone to look at a noise: there, it turns its head about; then home; he close by and seen: the chase)
      const H = this.heedAt, dh = Math.hypot(H.x - this.pos.x, H.z - this.pos.z);
      if (dh > 0.9 && this.stateT < this.heedT) { this.angle = dampAngle(this.angle, Math.atan2(H.x - this.pos.x, H.z - this.pos.z), 6, dt); sp = 2.0; this.rig.play('walk'); }
      else { this.angle += Math.sin(this.stateT * 2.2) * dt * 1.6; this.rig.play('idle'); }
      if (d < MITE_SEE * 0.6 * hero.sneak() && !hero.dead && hero.visibility() > 0.2) { this.state = 'chase'; g.audio.play('alert', this.pos); }
      else if (this.stateT > this.heedT + 2) { this.state = 'idle'; this.wanderT = 0; }
    } else if (this.state === 'chase') {
      this.angle = dampAngle(this.angle, this.angleTo(hero), 8, dt);
      this.rig.play('walk');
      // close in to striking distance; without permission to attack, circle at a wary distance
      // (DIFFICULTY: nothing bites across a drop: a mite that fell into the galleries' chasm cannot bite the hero on the shelf 3 m up)
      const level = Math.abs(this.pos.y - hero.pos.y) < 1.6;
      const may = d < 2.0 && level && this.coolT <= 0 && this.hurtT <= 0 && !hero.dead && (g.combatDir?.canAttack(this) ?? true);
      // (an ice mite a few metres off, a clear run to him: the frost slide)
      const slide = !may && this.ice && d > ICE_SLIDE.min && d < ICE_SLIDE.max && level && hero.onGround && this.coolT <= 0 && this.hurtT <= 0 && this.slideCool <= 0 && !hero.dead
        && g.physics.lineOfSight(this.pos.x, this.pos.y + 0.4, this.pos.z, hero.pos.x, hero.pos.y + 0.4, hero.pos.z) && (g.combatDir?.canAttack(this) ?? true);
      if (may) { this.state = 'windup'; this.stateT = 0; g.audio.play('zap', this.pos); }
      else if (slide) { this.state = 'slidewind'; this.stateT = 0; this.slideAng = this.angleTo(hero); g.audio.play('zap', this.pos); }
      // (SMOOTH-1: closing in, it keeps on until 2.4 m before it circles again — one threshold at 2.6 m flipped it between
      //  a frame of closing at 2.5 m/s and frames of circling while he strafed at about that distance: a stop-go buzz of
      //  2 cm on, 2 mm back, every 2-3 frames at 59.9 and 120 Hz; tests/smooth-routes.mjs combat, SMOOTH-1.md)
      else if (d > (this.closing ? 2.4 : 2.6)) { sp = 2.5; this.closing = true; }
      else { this.closing = false; side = this.circle * 1.4; sp = d < 2.0 ? -0.8 : 0; if (Math.random() < dt * 0.4) this.circle *= -1; }
      // too far from home, or he got away: go back
      if (d > 14 || Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z) > 20) { this.state = 'idle'; g.combatDir?.done(this); }
      // (SPELLS-UNIQUE-2112: a guard keeps to its ground: past its reach it turns back)
      else if (this.def.guard && Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z) > this.def.guard.r) { this.state = 'idle'; this.wanderT = 0; this.homeT = 5; g.combatDir?.done(this); }
    } else if (this.state === 'windup') {
      // rear up: the cue to dodge or strike first
      this.angle = dampAngle(this.angle, this.angleTo(hero), 5, dt);
      this.rig.play('windup');
      if (this.stateT > 0.5 * D.windup) { this.state = 'lunge'; this.stateT = 0; }
    } else if (this.state === 'lunge') {
      sp = 6;
      this.rig.play('lunge');
      if (d < 1.0 && !this.bit && Math.abs(this.pos.y - hero.pos.y) < 1.6) { this.bit = true; hero.damage(1, this.pos); }
      if (this.stateT > 0.18) { this.state = 'recover'; this.stateT = 0; this.bit = false; g.combatDir?.done(this); }
    } else if (this.state === 'recover') {
      // the opening: low and slow for a moment
      this.rig.play('idle');
      if (this.stateT > 0.6) { this.state = 'chase'; this.coolT = 1.0 * D.cool; }
    } else if (this.state === 'slidewind') {
      // the ice mite crouches, crystals white; the streak on the snow shows its line: it follows him, then holds for the last
      // ICE_SLIDE.hold s (a step aside then is safe), brightening
      const tell = ICE_SLIDE.tell * D.windup, k = Math.min(1, this.stateT / tell);
      if (this.stateT < tell - ICE_SLIDE.hold) this.slideAng = dampAngle(this.slideAng, this.angleTo(hero), 6, dt);
      this.angle = dampAngle(this.angle, this.slideAng, 10, dt);
      this.rig.play('crouch');
      if (this.stateT < tell - ICE_SLIDE.hold) this.slideLen = clamp(d + 1.6, ICE_SLIDE.min + 1, ICE_SLIDE.max + 1.4);
      const S = this.streak; S.visible = true; S.position.set(this.pos.x, this.pos.y + 0.05, this.pos.z); S.rotation.y = this.slideAng;
      S.scale.set(0.55, 1, this.slideLen * (0.35 + 0.65 * k)); S.material.opacity = 0.15 + 0.5 * k;
      S.material.color.set(this.stateT >= tell - ICE_SLIDE.hold ? '#2f9cff' : '#a8dcff');   // (blue, to read on snow; deep once it holds)
      if (this.stateT > tell) { this.state = 'slide'; this.stateT = 0; this.bit = false; this.slideLeft = this.slideLen; g.audio.play('swing', this.pos); }
    } else if (this.state === 'slide') {
      // committed: straight along the streak on its belly, snow spraying; a bite as it passes him (1)
      this.rig.play('slide');
      const fx = Math.sin(this.slideAng), fz = Math.cos(this.slideAng), step = ICE_SLIDE.speed * dt, P = g.physics;
      const ahead = P.groundAt(this.pos.x + fx * 0.6, this.pos.z + fz * 0.6, this.pos.y + 0.5);
      const x0 = this.pos.x, z0 = this.pos.z;
      if (ahead > this.pos.y - 0.5) P.move(this, fx * step, fz * step);
      const moved = Math.hypot(this.pos.x - x0, this.pos.z - z0);
      this.slideLeft -= Math.max(moved, step * 0.25);
      this.rig.parts.body.rotation.y = Math.sin(this.stateT * 30) * 0.12;
      if (Math.random() < dt * 30) g.particles.burst(this.pos.x, this.pos.y + 0.1, this.pos.z, '#f4fbff', 1, 1.5);
      this.streak.material.opacity *= 0.9;
      if (d < 1.0 && !this.bit && Math.abs(this.pos.y - hero.pos.y) < 1.2) {
        this.bit = true;
        // (SPELLS-UNIQUE-2112: the ward breaks the slide: the mite glances off the shell and spins there, open, and he is not
        //  touched; without it the slide knocks him off his feet. The story says so once: spells613.js wardTurned)
        if (SPELLSUNIQUE && g.gadgets?.warded && hero.invuln <= 0 && !hero.dead) {
          g.gadgets.wardStruck(); const a = Math.atan2(this.pos.x - hero.pos.x, this.pos.z - hero.pos.z); this.kb.set(Math.sin(a) * 9, Math.cos(a) * 9);
          this.state = 'skid'; this.stateT = -0.9; this.bit = false; this.streak.visible = false; g.combatDir?.done(this); this.wardSpun = (this.wardSpun || 0) + 1;
          g.story?.sp613?.wardTurned?.(this);
        } else { const hp0 = hero.hp; hero.damage(1, this.pos, SPELLSUNIQUE); if (SPELLSUNIQUE && hero.hp < hp0) g.story?.sp613?.slideHit?.(this); }
      }
      if (this.state === 'slide' && (this.slideLeft <= 0 || ahead <= this.pos.y - 0.5 || moved < step * 0.3)) { this.state = 'skid'; this.stateT = 0; this.bit = false; this.streak.visible = false; g.combatDir?.done(this); }
    } else if (this.state === 'skid') {
      // the opening: it spins to a stop on the ice, wobbling, a moment
      this.rig.play('idle');
      const u = Math.max(0, Math.min(1, this.stateT / ICE_SLIDE.skid));
      this.rig.parts.body.rotation.y = (1 - u) * 6 * this.stateT;
      this.rig.parts.body.rotation.z = Math.sin(this.stateT * 14) * 0.3 * (1 - u);
      if (this.stateT > ICE_SLIDE.skid) { this.endSlide(); this.state = 'chase'; this.coolT = 1.0 * D.cool; this.slideCool = ICE_SLIDE.again; }
    }
    if ((sp || side) && this.hurtT <= 0) {
      const P = g.physics, fx = Math.sin(this.angle), fz = Math.cos(this.angle);
      P.move(this, (fx * sp + fz * side) * dt, (fz * sp - fx * side) * dt);
    }
    if (this.state !== 'idle') calmMark(this, dt);
    drawMark(this, this.markY + 0.45, dt);
    this.applyKnockback(dt);
    this.keepOffHero(dt);
    g.physics.fall(this, dt);
    this.rig.update(dt, Math.abs(sp) + Math.abs(side) * 0.6);
    this.sync();
  }
}

// ------------------------------------------------------------------ Warden drone
function droneGeos() {
  const body = sculptRigid({
    key: 'drone-body', groups: { h: 0.04, t: 0.01 }, joinK: 0.015,
    colors: { brass: '#c8a050', teal: '#2f8a8a', dark: '#2a3036', glass: '#1a2a30' },
    prims: [
      { type: 'ell', c: [0, 0, 0], r: [0.42, 0.34, 0.44], mat: 'brass', group: 'h', bone: 'x' },
      { type: 'torus', c: [0, -0.04, 0], R: 0.42, r: 0.06, mat: 'teal', group: 't', bone: 'x' },
      { type: 'ell', c: [0, 0.3, -0.05], r: [0.16, 0.08, 0.16], mat: 'teal', group: 'h', bone: 'x' },
      { type: 'cone', a: [0, 0.34, -0.05], b: [0, 0.62, -0.08], r1: 0.02, r2: 0.012, mat: 'dark', group: 't', bone: 'x' },
      { type: 'ell', c: [0, 0.62, -0.08], r: [0.035, 0.035, 0.035], mat: 'teal', group: 't', bone: 'x' },
      // eye socket carved into the front
      { type: 'ell', c: [0, 0.04, 0.42], r: [0.15, 0.15, 0.1], sub: true, k: 0.03 },
      { type: 'ell', c: [0, -0.3, 0], r: [0.24, 0.12, 0.24], mat: 'dark', group: 'h', bone: 'x' },
      // side fins
      ...[-1, 1].map((sx) => ({ type: 'box', c: [sx * 0.46, 0.02, -0.12], h: [0.03, 0.12, 0.2], round: 0.025, mat: 'teal', group: 't', bone: 'x' })),
    ],
    paint: (p, m, col) => {
      if (m === 'brass') { const n = Math.sin(p.x * 30) * Math.sin(p.z * 30) * 0.03; col.offsetHSL(0, 0, n + (p.y > 0.15 ? 0.06 : -0.04)); }
      // rivet ring
      if (m === 'brass' && Math.abs(p.y - 0.12) < 0.02 && Math.sin(Math.atan2(p.x, p.z) * 18) > 0.7) col.multiplyScalar(0.6);
    },
    bounds: { min: [-0.56, -0.46, -0.52], max: [0.56, 0.7, 0.52] }, cell: 0.02,
  });
  const arm = sculptRigid({
    key: 'drone-arm', groups: { a: 0.02 }, joinK: 0.0, colors: { a: '#3a4048', tip: '#c8a050' },
    prims: [
      { type: 'cone', a: [0, 0, 0], b: [0, -0.18, 0.12], r1: 0.035, r2: 0.03, mat: 'a', group: 'a', bone: 'x' },
      { type: 'cone', a: [0, -0.18, 0.12], b: [0.04, -0.24, 0.3], r1: 0.025, r2: 0.012, mat: 'tip', group: 'a', bone: 'x' },
      { type: 'cone', a: [0, -0.18, 0.12], b: [-0.04, -0.24, 0.3], r1: 0.025, r2: 0.012, mat: 'tip', group: 'a', bone: 'x' },
    ],
    bounds: { min: [-0.1, -0.3, -0.06], max: [0.1, 0.05, 0.34] }, cell: 0.012,
  });
  return { body, arm };
}

function createDroneRig() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const G = droneGeos();
  const m = vmat(0.38, 0.45);
  const hull = new THREE.Mesh(G.body, m); hull.castShadow = true; body.add(hull);
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#9ff4ff', emissive: '#30d0ff', emissiveIntensity: 2.5, roughness: 0.1 });
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), eyeMat);
  eye.position.set(0, 0.04, 0.36); body.add(eye);
  const arms = [-1, 1].map((sx) => { const a = new THREE.Mesh(G.arm, m); a.position.set(sx * 0.26, -0.2, 0.18); a.castShadow = true; body.add(a); return a; });
  // rotor ring of blades under the hull
  const rotor = new THREE.Group(); rotor.position.y = -0.38; body.add(rotor);
  const bladeGeo = new THREE.BoxGeometry(0.34, 0.012, 0.06);
  const bladeMat = new THREE.MeshStandardMaterial({ color: '#4a5058', roughness: 0.4, metalness: 0.6 });
  for (let i = 0; i < 4; i++) { const bl = new THREE.Mesh(bladeGeo, bladeMat); bl.rotation.y = (i / 4) * Math.PI; rotor.add(bl); }
  // crackle between the prongs during the wind-up
  const spark = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: '#d8f8ff', transparent: true, opacity: 0 }));
  spark.position.set(0, -0.42, 0.44); body.add(spark);
  const rig = {
    root, anim: 'idle', t: 0, flash: 0, actionT: 0, mood: 'calm',
    play(a) { if (a !== this.anim) { this.anim = a; this.actionT = 0; } }, hitFlash() { this.flash = 1; },
    update(dt) {
      this.t += dt; this.actionT += dt;
      if (this.anim === 'dead' && this.ko) {
        // knocked out (death.js): the rotor runs down, the hull tumbles as it falls, the arms hang, the eye goes out
        const K = this.ko;
        rotor.rotation.y += dt * 30 * K.rotor;
        body.rotation.x = K.rx; body.rotation.z = K.rz;
        body.position.y = damp(body.position.y, 0, 10, dt);
        arms.forEach((a) => { a.rotation.x = damp(a.rotation.x, 0.65, 6, dt); });
        spark.material.opacity = 0;
        this.flash = Math.max(0, this.flash - dt * 4);
        eyeMat.emissiveIntensity = 2.2 * (1 - K.dim) + 0.05 + this.flash * 3;
        m.emissive.setRGB(this.flash * 0.8, this.flash * 0.8, this.flash * 0.8);
        return;
      }
      rotor.rotation.y += dt * 30;
      body.position.y = Math.sin(this.t * 2.2) * 0.06;
      const charging = this.anim === 'windup';
      arms.forEach((a, i) => { a.rotation.x = charging ? -0.9 : this.anim === 'fire' ? -1.2 : Math.sin(this.t * 1.5 + i) * 0.1; });
      spark.material.opacity = charging ? 0.5 + Math.sin(this.actionT * 50) * 0.4 : 0;
      spark.scale.setScalar(charging ? 0.6 + this.actionT * 1.2 : 1);
      body.rotation.z = Math.sin(this.t * 1.3) * 0.05 + (this.anim === 'hurt' ? Math.sin(this.actionT * 30) * 0.3 : 0);
      this.flash = Math.max(0, this.flash - dt * 4);
      const c = this.mood === 'alert' ? [1.0, 0.25, 0.15] : this.mood === 'search' ? [1.0, 0.75, 0.2] : [0.25, 0.85, 1.0];
      eyeMat.color.setRGB(...c); eyeMat.emissive.setRGB(c[0] * 0.8, c[1] * 0.8, c[2] * 0.8);
      eyeMat.emissiveIntensity = 2.2 + (charging ? 2 + Math.sin(this.actionT * 30) : 0) + this.flash * 3;
      m.emissive.setRGB(this.flash * 0.8, this.flash * 0.8, this.flash * 0.8);
    },
  };
  rig.j = {};
  return rig;
}

// (POLISH-AUDIT #3: the two bosses have bodies of their own, bossmodels.js; every other drone is the warden)
const droneRig = (def) => (def.kind === 'guardian' ? createGuardianRig() : def.model === 'hauler' ? createHaulerRig() : createDroneRig());

// a drone's shot: tell, its wind-up (s, × the difficulty's); cool, its rest after a shot (s, × the difficulty's)
const DRONE_TUNE = { tell: 0.75, cool: 1.6, lineK: 1, lineEnd: 0.75 };
export class Drone extends Actor {
  constructor(game, def) {
    super(game, droneRig(def), def.x, def.z, 0.5);
    this.def = def;
    this.id = def.id;
    this.group = def.group || 'depot';
    this.hp = this.maxHp = def.hp || 3;
    this.state = 'patrol';
    this.patrol = def.patrol || [[def.x, def.z]];
    this.wp = def.wp || 0;
    this.home = { x: def.x, z: def.z };
    this.stateT = 0; this.hurtT = 0; this.deadT = 0; this.coolT = 0; this.lostT = 0;
    this.hover = 1.3;
    this.present = true;
    this.shadow.scale.multiplyScalar(0.8);
    this.material = 'machine'; this.recentHitT = 0; this.staggers = []; this.steadyT = 0; this.stunT = 0;
    // (SOLID-ENEMY: its hull, round and from under the rotor to the antenna, at its hover height: Actor.bodySpan)
    const B = def.kind === 'guardian' ? BODY_R.guardian : def.model === 'hauler' ? BODY_R.hauler : BODY_R.drone;
    this.bodyR = B.r; this.hullLo = B.lo; this.hullHi = B.hi;
    // the firing tell: a thin line toward Twinsen that brightens through the wind-up
    this.aimLine = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 4, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5), new THREE.MeshBasicMaterial({ color: '#ff5a3a', transparent: true, opacity: 0, depthWrite: false }));
    this.aimLine.visible = false; game.scene.add(this.aimLine);
    // (#58: a drone can be told to fire slower by its definition, def.tune — the first two fights under ?fight58=a,
    //  fight58.js; every other drone keeps DRONE_TUNE. lineK, lineEnd: the aim line's width and how bright it ends)
    this.tune = { ...DRONE_TUNE, ...(def.tune || {}) };
    if (f58('a')) { this.tune.lineK = LINE_K; this.tune.lineEnd = LINE_END; }
  }
  get aimY() { return this.hover; }
  get bodyLo() { return this.hover + this.hullLo; }
  get bodyHi() { return this.hover + this.hullHi; }
  get markY() { return this.hover + 0.7; }
  melee(D) { this.damage(D.dmg, this.game.hero.pos, D.poise); return 'hit'; }
  ballHit(ball, p) { this.damage(ball.damage, p, ball.charged ? 3 : 1); return 'hit'; }
  // Baldino's pulse: the rotor stutters, it sags and can't fire for a while
  pulse(C) { if (!this.alive) return; this.state = 'stunned'; this.stateT = 0; this.stunT = C.stun; this.rig.hitFlash(); this.game.combatDir?.done(this); this.aimLine.visible = false; this._chargeSync(); this.game.particles.burst(this.pos.x, this.pos.y + this.hover, this.pos.z, '#9fe8ff', 14, 3); }
  // Arthur's pocket set (tools.js): its feedback squeal scrambles the drone's aim for a while — no wind-up, its head
  // wanders — but it keeps flying (the bore's guardian is too big to mind)
  squeal(t) {
    if (!this.alive || this.def.kind === 'guardian') return false;
    if (this.state === 'windup') { this.state = 'chase'; this.stateT = 0; this.game.combatDir?.done(this); }
    this.deafT = t; this.aimLine.visible = false; this._chargeSync();
    return true;
  }
  get alive() { return this.state !== 'dead'; }
  // DRONE-CHARGE (#58): the wind-up's own sound ('droneCharge', audio.js), no longer the shot's zap: started once as a
  // wind-up begins, as long as the tell (what is left of it), following the drone; cut the moment the wind-up ends by
  // any way (fired, aborted, staggered, stunned, squealed at, beaten, sent away). Called where the state changes
  // outside update() and at both ends of update(), so a change made anywhere is heard within the step
  tellLen() { return this.tune.tell * (this.game.combatDir?.diff?.windup ?? 1); }
  _chargeSync() {
    const on = this.state === 'windup' && this.present && !this.gone && !koActive(this);
    if (on && !this._charging) { this._charging = true; this._chargeV = this.game.audio?.held?.('droneCharge', this.pos, { dur: Math.max(0.15, this.tellLen() - this.stateT), low: this.def.kind === 'guardian' }) || null; }
    else if (!on && this._charging) { this._charging = false; this._chargeV?.stop(); this._chargeV = null; }
    else if (on) this._chargeV?.place(this.pos);
  }
  setPresent(on) { this.present = on; this._chargeSync(); if (!on) this.aimLine.visible = false; if ((this.ko && this.state === 'dead') || this.gone) return; this.rig.root.visible = on && this.alive; this.shadow.visible = on && this.alive; }
  // (P9: a watch the story keeps calm, story/depotwatch.js, takes no alarm from the others)
  alert(pos) { if (this.def.calm?.()) return; if (this.alive && (this.state === 'patrol' || this.state === 'search')) { this.state = 'alerted'; this.stateT = 0; this.last = pos ? { x: pos.x, z: pos.z } : null; } }
  damage(n, from, poise = 1) {
    if (!this.alive) return;
    const g = this.game;
    this.hp -= n; this.rig.hitFlash(); this.recentHitT = 2.5;
    this.rig.setHp?.(Math.max(0, this.hp) / this.maxHp);   // (the hauler's weak spot shows its health)
    g.particles.burst(this.pos.x, this.pos.y + this.hover, this.pos.z, '#ffd27a', 10, 4);
    if (from) { const a = Math.atan2(this.pos.x - from.x, this.pos.z - from.z); this.kb.set(Math.sin(a) * 7, Math.cos(a) * 7); }
    // stagger cancels a charging shot, but not endlessly: after two staggers in 2 s it steadies for a moment
    const now = g.time; this.staggers = this.staggers.filter((t) => now - t < 2);
    if (this.state === 'stunned') { /* already down */ }
    else if (this.steadyT > 0 && poise < 3) { /* shrugs it off: flashes, keeps its action */ }
    else {
      this.hurtT = 0.45; this.rig.play('hurt'); this.staggers.push(now);
      if (this.staggers.length >= 2) this.steadyT = 1.6;
      if (this.state === 'windup') g.combatDir?.done(this);
      if (this.state !== 'chase') { this.state = 'chase'; this.rig.mood = 'alert'; }
      this.coolT = Math.max(this.coolT, 0.8);
      this.aimLine.visible = false;
    }
    if (this.hp <= 0) {
      g.combatDir?.done(this); this.aimLine.visible = false;
      this.state = 'dead'; this.deadT = 0;
      g.audio.play('break', this.pos); g.camRig.shake(0.2);
      g.particles.burst(this.pos.x, this.pos.y + this.hover, this.pos.z, '#ff9a3a', 30, 6);
      new KnockOut(this, 'drone', from);
      g.onEnemyKilled(this);
    }
    this._chargeSync();
  }
  // can it see Twinsen? cone + range + line of sight, scaled by his visibility (P9: a calm watch looks without acting
  // on it: only the story's own look, raw, sees him then: story/depotwatch.js)
  // (k: the range stretched, for the "?" band: noticemark.js)
  sees(hero, raw = false, k = 1) {
    if (!raw && this.def.calm?.()) return false;
    const d = this.distTo(hero);
    const vis = hero.visibility();
    if (hero.dead || vis <= 0.15 && d > 1.5) return false;
    const range = 9 * vis * k;
    if (d > range) return false;
    if (d > 1.8 && Math.abs(angleDiff(this.angle, this.angleTo(hero))) > 0.75) return false;
    const P = this.game.physics;
    return P.lineOfSight(this.pos.x, this.pos.y + this.hover, this.pos.z, hero.pos.x, hero.pos.y + 1.2, hero.pos.z);
  }
  // COMBAT-2: would its bolt get to him? A chain-link fence or a railing it sees him through stops a bolt as it stops his
  // ball (Bolts.update): it does not shoot into one (the depot's drones shot him through the fence his ball can't pass)
  clearShot(hero) { return !this.game.physics.ballFenceBetween(this.pos.x, this.pos.y + this.hover - 0.4, this.pos.z, hero.pos.x, hero.pos.y + 0.9, hero.pos.z); }
  update(dt) {
    this._chargeSync();
    if (koActive(this)) { this.aimLine.visible = false; this.ko.update(dt); return; }   // (knocked out: death.js; then gone)
    if (!this.present || !this.alive) return;
    const g = this.game, hero = g.hero, P = g.physics, DF = g.combatDir?.diff || { windup: 1, cool: 1 };
    this.hurtT = Math.max(0, this.hurtT - dt);
    this.coolT = Math.max(0, this.coolT - dt);
    this.recentHitT = Math.max(0, this.recentHitT - dt);
    this.steadyT = Math.max(0, this.steadyT - dt);
    this.deafT = Math.max(0, (this.deafT || 0) - dt);
    this.stateT += dt;
    // the hauler's cracked weak spot spits sparks once the hull is half gone (bossmodels.js shows the glow; no effect on the fight)
    if (this.rig.setHp && this.hp < this.maxHp * 0.5 && Math.random() < dt * 5) g.particles.burst(this.pos.x, this.pos.y + this.hover + 0.55 * this.rig.root.scale.y, this.pos.z, '#ffb060', 2, 2);
    if (this.state !== 'windup' || !this.alive) this.aimLine.visible = false;
    if (this.state === 'stunned' && this.alive) {
      // sagging, sparking, harmless
      this.sagged = true; this.hover = Math.max(0.7, this.hover - dt * 2.5);
      this.rig.play('hurt'); this.rig.mood = 'search';
      if (Math.random() < dt * 8) g.particles.burst(this.pos.x, this.pos.y + this.hover + 0.3, this.pos.z, '#bff4ff', 2, 2);
      if (this.stateT > this.stunT) { this.state = 'chase'; this.stateT = 0; this.coolT = 0.6; }
      this.applyKnockback(dt); this.keepOffHero(dt); this.rig.update(dt); this.syncHover(); return;
    }
    // back up to its working height after a stun (whatever height the story gave it)
    if (this.alive && !(this instanceof Guardian)) { if (!this.sagged) this.baseHover = this.hover; else { this.hover = Math.min(this.baseHover, this.hover + dt * 1.5); if (this.hover >= this.baseHover) this.sagged = false; } }
    const sees = this.sees(hero);
    const d = this.distTo(hero);
    let sp = 0, face = null;
    if (this.state === 'patrol') {
      this.rig.mood = 'calm';
      const [tx, tz] = this.patrol[this.wp];
      const dd = Math.hypot(tx - this.pos.x, tz - this.pos.z);
      if (dd < 0.6) { this.wp = (this.wp + 1) % this.patrol.length; this.stateT = 0; }
      face = Math.atan2(tx - this.pos.x, tz - this.pos.z);
      sp = this.stateT < 0.8 ? 0 : 1.6; // pause and look at each waypoint
      if (sees) { this.state = 'alerted'; this.stateT = 0; }
    } else if (this.state === 'alerted') {
      // "!" — a beat to react before it starts hunting
      this.rig.mood = 'alert';
      face = this.angleTo(hero);
      if (this.stateT < dt * 1.5) { g.audio.play('alert', this.pos); seenMark(this); g.alertGroup(this.group, hero.pos, 0.6); }   // (the "!": noticemark.js)
      if (this.stateT > 0.6) { this.state = 'chase'; this.stateT = 0; }
    } else if (this.state === 'chase') {
      this.rig.mood = 'alert';
      face = this.angleTo(hero);
      if (sees) { this.lostT = 0; this.last = { x: hero.pos.x, z: hero.pos.z }; } else this.lostT += dt;
      // keep a firing distance of 4–6 m
      sp = d > 6 ? 2.2 : d < 3.5 ? -1.4 : 0;
      if (this.deafT > 0) face = this.angle + 2.6 * Math.sin(this.stateT * 3.1);   // (squealed at: its aim wanders)
      else if (sees && d < 8 && this.coolT <= 0 && this.hurtT <= 0 && this.clearShot(hero) && (g.combatDir?.canAttack(this) ?? true)) { this.state = 'windup'; this.stateT = 0; }   // (its sound: _chargeSync)
      if (this.lostT > 3) { this.state = 'search'; this.stateT = 0; g.combatDir?.done(this); }
      if (Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z) > 24) { this.state = 'search'; this.stateT = 0; }
    } else if (this.state === 'windup') {
      // 0.7 s charge: prongs crackle, eye pulses — the cue to dodge or hide
      face = this.angleTo(hero);
      this.rig.play('windup');
      const T = this.tune, tell = T.tell * DF.windup;
      // the aim line: where the shot will go, brightening until it fires
      const L = this.aimLine, from = new THREE.Vector3(this.pos.x, this.pos.y + this.hover - 0.4, this.pos.z), to = new THREE.Vector3(hero.pos.x, hero.pos.y + 0.9, hero.pos.z);
      L.visible = true; L.position.copy(from); L.lookAt(to); L.scale.set(T.lineK, T.lineK, from.distanceTo(to)); L.material.opacity = 0.15 + (T.lineEnd - 0.15) * Math.min(1, this.stateT / tell);
      // no clear shot: give up the attack rather than fire into a wall (or a fence: COMBAT-2)
      if (!this.sees(hero) || !this.clearShot(hero)) { this.state = 'chase'; this.stateT = 0; g.combatDir?.done(this); }
      else if (this.hurtT > 0) { this.state = 'chase'; this.stateT = 0; }
      else if (this.stateT > tell) {
        const from = new THREE.Vector3(this.pos.x + Math.sin(this.angle) * 0.5, this.pos.y + this.hover - 0.4, this.pos.z + Math.cos(this.angle) * 0.5);
        const to = new THREE.Vector3(hero.pos.x, hero.pos.y + 0.9, hero.pos.z);
        g.bolts.fire(from, to.sub(from).normalize(), 9, 1);
        g.audio.play('zap', this.pos);
        this.state = 'chase'; this.stateT = 0; this.coolT = this.tune.cool * DF.cool;
        this.rig.play('fire');
        g.combatDir?.done(this);
      }
    } else if (this.state === 'search') {
      this.rig.mood = 'search';
      const tgt = this.last || this.home;
      const dd = Math.hypot(tgt.x - this.pos.x, tgt.z - this.pos.z);
      face = dd > 0.8 ? Math.atan2(tgt.x - this.pos.x, tgt.z - this.pos.z) : this.angle + dt * 1.5;
      sp = dd > 0.8 ? 1.8 : 0;
      if (sees) { this.state = 'alerted'; this.stateT = 0; }
      else if (this.stateT > 5) { this.state = 'patrol'; this.stateT = 0; this.last = null; }
    }
    // BEHAVIOUR-MODES (P125): the "?" while he is nearly seen on its round or its search (a calm watch: only where the
    // watch minds him: def.cares, story/depotwatch.js), the "!" as it turns on him (above)
    if ((this.state === 'patrol' || this.state === 'search') && (!this.def.calm?.() || this.def.cares?.())) { const nm = suspect(this, dt); if (nm) nm.near = this.sees(hero, true, NEAR_K); }
    else calmMark(this, dt);
    drawMark(this, this.markY + 0.45, dt);
    if (face != null) this.angle = dampAngle(this.angle, face, this.state === 'windup' ? 6 : 4, dt);
    if (this.hurtT <= 0 && sp) P.move(this, Math.sin(this.angle) * sp * dt, Math.cos(this.angle) * sp * dt);
    else if (this.hurtT > 0) this.rig.play('hurt');
    else if (this.state !== 'windup' && this.rig.anim !== 'fire') this.rig.play('idle');
    if (this.rig.anim === 'fire' && this.rig.actionT > 0.3) this.rig.play('idle');
    this.applyKnockback(dt);
    this.keepOffHero(dt);
    this.rig.update(dt);
    this.syncHover();
    this._chargeSync();
  }
  syncHover() {
    const g = this.game;
    const gy = g.physics.groundAt(this.pos.x, this.pos.z);
    this.pos.y = gy;
    this.rig.root.position.set(this.pos.x, gy + this.hover, this.pos.z);
    this.rig.root.rotation.y = this.angle;
    this.shadow.visible = this.rig.root.visible;
    this.shadow.position.set(this.pos.x, gy + 0.03, this.pos.z);
  }
}

// ------------------------------------------------------------------ the bore's guardian (chapter 3 boss)
// A big maintenance drone that defends the conversion pylons. The ball can't break it: a hit stuns it
// for a few seconds (the window to line up a bank shot on a pylon). Its attack is readable: it stops,
// glows and hums for over a second, then fires a fan of three bolts — step sideways or duck behind a
// pylon. Each converted pylon makes it a little quicker; when the third is converted it loses power.
// BOSS-SHAPE (8.11.2026, chapter-balance.md: chapter 12 was the shortest core chapter, its second phase the first one
// again). Overloaded by Vesk (level 4) it has a second attack, taken in turn with the fan: the dive. It climbs and a red
// ring on the deck follows Twinsen (SLAM.rise); the ring stops and flashes white (the dive is set, SLAM.lock); it drops
// onto the ring (SLAM.drop): inside it, a heavy blow (2, knocked down), and a shock ring runs out. Run or dodge out of
// the ring once it stops (walking out only just makes it). Then it sits stuck in the deck, venting, unable to fight
// (SLAM.ground): the opening to turn the bleed valve or throw at Vesk's coil. A ball hit while it climbs knocks it out
// of the dive (stunned, as ever); once it drops it is committed. The fan is kept, quicker, between dives.
const FAN_OFFS = [-0.32, 0, 0.32];
const SLAM = { rise: 1.0, lock: 0.9, drop: 0.2, ground: 3.0, R: 1.8, reach: 2.0, top: 4.2, rest: 1.5, dmg: 2, after: 1.2 };
export class Guardian extends Drone {
  constructor(game, def) {
    super(game, def);
    // (its own model, bossmodels.js: built at the size it is drawn, no longer the warden scaled by 2.1)
    this.shadow.scale.multiplyScalar(2.2);
    this.fan = createFan(game.scene);   // the bolt fan's floor markers, shown through the wind-up
    this.marks = createSlamMarks(game.scene);   // the dive's ring and its shock ring (BOSS-SHAPE)
    this.hover = 2.6; this.hitR = 1.4; this.hitH = 4.2;
    this.arena = def.arena || null;
    this.level = 0; this.stunT = 0;
    this.hp = this.maxHp = 1e9;
    this.group = def.group || 'core';
    this.state = 'chase';
    this.nextDive = false; this.dives = 0; this.waveT = 1;
  }
  get diving() { return this.state === 'rise' || this.state === 'lock' || this.state === 'drop'; }
  setLevel(n) {
    const was = this.level; this.level = n; this.rig.setLevel?.(n);
    // a ring comes off for each converted pylon: a clank and a burst of sparks off the body
    if (n !== was && n > was && n <= 3 && this.alive) { const g = this.game; g.audio.play('clunk', this.pos); g.particles.burst(this.pos.x, this.pos.y + this.hover, this.pos.z, '#ffd27a', 26, 5); }
    if (n >= 4 && was < 4) this.nextDive = true;   // (the overload opens with a dive: the new attack is seen at once)
  }
  setPresent(on) { super.setPresent(on); if (!on) { this.marks.hideAll(); if (this.diving || this.state === 'ground') { this.state = 'chase'; this.stateT = 0; } } }
  // (BOSS-SHAPE) overloaded, the ball and the blade glance off it (violet sparks, a clang) except while it climbs into a
  // dive or hangs over the ring (its underside open) and while it sits stuck in the deck; a stun is not drawn out by more
  // hits. So the dive is the way in: hit it as it climbs, or step out and use the time it is stuck. Before the overload
  // every hit stuns it, as ever.
  shrugs() { return this.level >= 4 && !(this.state === 'rise' || this.state === 'lock' || this.state === 'ground'); }
  glance() {
    const g = this.game;
    this.rig.hitFlash(); g.audio.play('clang', this.pos);
    g.particles.burst(this.pos.x, this.pos.y + this.hover, this.pos.z, '#d8a0ff', 12, 3);
    if (!this.toldGlance && this.state !== 'stunned' && this.state !== 'drop') { this.toldGlance = true; g.hud?.toast?.('c3_toast_overload'); }
    return 'blocked';
  }
  ballHit(ball, p) { if (this.shrugs()) return this.glance(); return super.ballHit(ball, p); }
  melee(D) { if (this.shrugs()) return this.glance(); return super.melee(D); }
  damage(n, from) {
    if (!this.alive) return;
    const g = this.game;
    this.rig.hitFlash();
    g.audio.play('hit', this.pos);
    g.particles.burst(this.pos.x, this.pos.y + this.hover, this.pos.z, '#9fe8ff', 22, 4);
    if (this.state === 'drop') return;   // (committed: it lands whatever hits it)
    this.marks.hide();
    this.state = 'stunned'; this.stateT = 0; this.stunT = 2.6; this._chargeSync();
    if (from) { const a = Math.atan2(this.pos.x - from.x, this.pos.z - from.z); this.kb.set(Math.sin(a) * 5, Math.cos(a) * 5); }
  }
  // the dive (BOSS-SHAPE): rise → lock → drop → ground; returns the facing it wants, or null
  dive(dt, hero, P) {
    const g = this.game, A = this.arena, S = SLAM;
    const clampX = (x) => (A ? Math.min(A.x1 - 1, Math.max(A.x0 + 1, x)) : x), clampZ = (z) => (A ? Math.min(A.z1 - 1, Math.max(A.z0 + 1, z)) : z);
    if (this.state === 'rise') {
      // climbs, drifting over him; the ring follows him
      this.hover = Math.min(S.top, this.hover + dt * 2.2);
      const d = this.distTo(hero), sp = Math.min(3.2, d * 2);
      if (d > 0.3) P.move(this, Math.sin(this.angle) * sp * dt, Math.cos(this.angle) * sp * dt);
      const k = Math.min(1, this.stateT / S.rise);
      this.rig.play('windup'); this.rig.k = k;
      this.marks.target(clampX(hero.pos.x), hero.pos.y, clampZ(hero.pos.z), S.R, k, false, this.stateT);
      if (this.stateT > S.rise) {
        this.spot = { x: clampX(hero.pos.x), y: hero.pos.y, z: clampZ(hero.pos.z), from: { x: this.pos.x, z: this.pos.z }, h: this.hover };
        this.state = 'lock'; this.stateT = 0; g.audio.play('diveLock', this.pos);   // (ACTION-SOUND: its own warning, not the hero's charge)
      }
      return this.angleTo(hero);
    }
    const s = this.spot;
    if (this.state === 'lock') {
      // set: the ring stays where he stood and flashes; it slides over the spot
      const u = Math.min(1, this.stateT / S.lock), e = u * u * (3 - 2 * u);
      this.pos.x = s.from.x + (s.x - s.from.x) * e * 0.85; this.pos.z = s.from.z + (s.z - s.from.z) * e * 0.85;
      this.hover = Math.min(S.top, this.hover + dt * 2.2);
      this.rig.play('windup'); this.rig.k = 1;
      this.marks.target(s.x, s.y, s.z, S.R, 1, true, this.stateT);
      if (Math.random() < dt * 20) g.particles.burst(this.pos.x, this.pos.y + this.hover - 1.2, this.pos.z, '#d8a0ff', 1, 1.5);
      if (this.stateT > S.lock) { this.state = 'drop'; this.stateT = 0; s.h = this.hover; s.from = { x: this.pos.x, z: this.pos.z }; g.audio.play('diveDrop', this.pos); }
      return null;
    }
    if (this.state === 'drop') {
      const u = Math.min(1, this.stateT / S.drop);
      this.pos.x = s.from.x + (s.x - s.from.x) * u; this.pos.z = s.from.z + (s.z - s.from.z) * u;
      this.hover = s.h + (S.rest - s.h) * u * u;
      this.marks.target(s.x, s.y, s.z, S.R, 1, true, this.stateT);
      if (u >= 1) {
        // the blow: inside the ring (his body's edge counts), a heavy hit; the shock ring runs out from it
        this.marks.hide(); this.waveT = 0; this.waveAt = { x: s.x, y: s.y, z: s.z };
        g.audio.play('diveImpact', s); g.camRig.shake(0.5);
        g.particles.burst(s.x, s.y + 0.2, s.z, '#d8a0ff', 30, 6); g.particles.burst(s.x, s.y + 0.1, s.z, '#bbb', 20, 5);
        if (!hero.dead && Math.hypot(hero.pos.x - s.x, hero.pos.z - s.z) < S.reach && Math.abs(hero.pos.y - s.y) < 1.5) {
          const hp0 = hero.hp; hero.damage(S.dmg, { x: s.x, y: s.y, z: s.z }, true);
          if (hero.hp < hp0) { this.slamHits = (this.slamHits || 0) + 1; if (this.slamHits === 1) g.hud?.toast?.('c3_toast_slam'); }
        }
        this.dives++; this.state = 'ground'; this.stateT = 0;
      }
      return null;
    }
    // ground: stuck in the deck, venting; harmless
    this.hover = S.rest + Math.sin(this.stateT * 37) * 0.02;
    this.rig.play('hurt'); this.rig.k = 0;
    if (Math.random() < dt * 12) g.particles.burst(this.pos.x + (Math.random() - 0.5) * 2.2, this.pos.y + 0.4, this.pos.z + (Math.random() - 0.5) * 2.2, Math.random() < 0.5 ? '#d8d8e0' : '#d8a0ff', 2, 2);
    if (this.stateT > S.ground) { this.state = 'chase'; this.stateT = 0; this.coolT = S.after; }
    return null;
  }
  powerDown() {
    if (!this.alive) return;
    const g = this.game;
    this.state = 'dead'; this.deadT = 0; this.fan.hide(); this.marks.hideAll();
    g.audio.play('break', this.pos); g.camRig.shake(0.35);
    g.particles.burst(this.pos.x, this.pos.y + this.hover, this.pos.z, '#9fe8ff', 40, 6);
    new KnockOut(this, 'guardian', null);
    this.ko.noBonus = true;   // (the boss was never "killed": no bonus, as before)
  }
  // keep circling the hero at a firing distance, inside the arena
  // (its tell: 1.35 s, quicker with each converted pylon; DRONE-CHARGE plays the charge, a fourth lower, over its alert)
  tellLen() { return 1.35 - this.level * 0.15; }
  update(dt) {
    this._chargeSync();
    if (koActive(this)) { this.fan.hide(); super.update(dt); return; }
    if (!this.present || !this.alive) { this.fan.hide(); return; }
    const g = this.game, hero = g.hero, P = g.physics;
    this.stateT += dt;
    let face = this.angleTo(hero), sp = 0;
    this.rig.k = 0;
    if (this.state !== 'windup') this.fan.hide();
    if (!this.diving) this.marks.hide();
    const d = this.distTo(hero);
    if (this.state === 'stunned') {
      // sags, sparks, can't attack
      this.hover = Math.max(1.4, this.hover - dt * 2.5);
      this.rig.play('hurt');
      if (Math.random() < dt * 10) g.particles.burst(this.pos.x, this.pos.y + this.hover + 0.6, this.pos.z, '#bff4ff', 2, 2);
      // (sparks spitting off the dead rings and the loose plates)
      if (Math.random() < dt * 7) g.particles.burst(this.pos.x + (Math.random() - 0.5) * 2.4, this.pos.y + this.hover + (Math.random() - 0.3) * 1.4, this.pos.z + (Math.random() - 0.5) * 2.4, '#ffc870', 3, 3);
      face = null;
      if (this.stateT > this.stunT) { this.state = 'chase'; this.stateT = 0; this.coolT = 0.8; }
    } else if (this.diving || this.state === 'ground') {
      this.rig.mood = 'alert';
      face = this.dive(dt, hero, P);   // (BOSS-SHAPE)
    } else {
      this.hover = Math.min(2.6, this.hover + dt * 1.5);
      this.rig.mood = 'alert';
      if (this.state === 'chase') {
        sp = d > 7 ? 2.3 : d < 4.5 ? -1.6 : 0;
        // strafe a little so it doesn't sit in one place
        const side = Math.sin(this.stateT * 0.9) * 1.2;
        P.move(this, Math.cos(this.angle) * side * dt, -Math.sin(this.angle) * side * dt);
        this.coolT = Math.max(0, this.coolT - dt);
        // (overloaded: the dive and the fan in turn, BOSS-SHAPE)
        if (this.coolT <= 0 && d < 12 && !hero.dead) {
          if (this.level >= 4 && this.nextDive) { this.nextDive = false; this.state = 'rise'; this.stateT = 0; g.audio.play('diveRise', this.pos); g.audio.play('alert', this.pos); }
          else { this.state = 'windup'; this.stateT = 0; g.audio.play('alert', this.pos); if (this.level >= 4) this.nextDive = true; }
        }
        this.rig.play('idle');
      } else if (this.state === 'windup') {
        // the tell: stops, glows, hums
        this.rig.play('windup');
        const tell = this.tellLen();
        const k = Math.min(1, this.stateT / tell);
        this.rig.k = k;
        if (Math.random() < dt * 14) g.particles.burst(this.pos.x + Math.sin(this.angle) * 1.1, this.pos.y + this.hover - 0.6, this.pos.z + Math.cos(this.angle) * 1.1, '#ffb070', 1, 1);
        // the fan's floor markers: where the three bolts will run if he stays put (the same aim the shot below takes)
        {
          const mx = this.pos.x + Math.sin(this.angle) * 1.1, mz = this.pos.z + Math.cos(this.angle) * 1.1;
          const dd = Math.hypot(hero.pos.x - mx, hero.pos.z - mz);
          this.fan.set(mx, mz, hero.pos.y + 0.05, Math.atan2(hero.pos.x - mx, hero.pos.z - mz), FAN_OFFS, Math.min(15, dd + 2.5), k, this.stateT);
        }
        if (this.stateT > tell) {
          const from = new THREE.Vector3(this.pos.x + Math.sin(this.angle) * 1.1, this.pos.y + this.hover - 0.8, this.pos.z + Math.cos(this.angle) * 1.1);
          const to = new THREE.Vector3(hero.pos.x, hero.pos.y + 0.9, hero.pos.z);
          const dir = to.sub(from).normalize();
          for (const off of FAN_OFFS) g.bolts.fire(from.clone(), dir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), off), 8.5, 1);
          g.audio.play('zap', this.pos);
          this.rig.play('fire');
          this.state = 'chase'; this.stateT = 0; this.coolT = 2.8 - this.level * 0.5;
        }
      }
    }
    if (face != null) this.angle = dampAngle(this.angle, face, 3, dt);
    if (sp) P.move(this, Math.sin(this.angle) * sp * dt, Math.cos(this.angle) * sp * dt);
    if (this.waveT < 1) { this.waveT = Math.min(1, this.waveT + dt / 0.4); const w = this.waveAt; this.marks.wave(w.x, w.y, w.z, 3.2, this.waveT); }
    if (this.arena) {
      const A = this.arena;
      this.pos.x = Math.min(A.x1 - 1, Math.max(A.x0 + 1, this.pos.x));
      this.pos.z = Math.min(A.z1 - 1, Math.max(A.z0 + 1, this.pos.z));
    }
    this.applyKnockback(dt);
    this.keepOffHero(dt);
    this.rig.update(dt);
    this.syncHover();
    this._chargeSync();
  }
}

// ------------------------------------------------------------------ the sentry automaton (protected)
// A squat brass automaton of the Joint Project with a round shield. From the front its shield turns the
// ball and the sword away (a clang, sparks, Twinsen is pushed back). Its attack is a shield bash: it pulls
// the shield back and its eye flares (the tell), lunges, then stands open for a second (the opening). A
// heavy sword strike, a charged ball or the pulse tool breaks its guard; so does a hit from behind.
function createSentryRig() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const brass = new THREE.MeshStandardMaterial({ color: '#c8a050', metalness: 0.55, roughness: 0.38 });
  const teal = new THREE.MeshStandardMaterial({ color: '#2f7a84', metalness: 0.3, roughness: 0.5 });
  const dark = new THREE.MeshStandardMaterial({ color: '#2a3036', metalness: 0.4, roughness: 0.55 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#9ff4ff', emissive: '#30d0ff', emissiveIntensity: 2.2 });
  const add = (parent, geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; };
  const lathe = (pts, n = 18) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n);
  // barrel torso, a domed head with one eye, a skirt of plates
  add(body, lathe([[0.001, 0.55], [0.38, 0.6], [0.46, 0.85], [0.44, 1.2], [0.34, 1.38], [0.001, 1.42]]), brass, 0, 0, 0);
  add(body, new THREE.TorusGeometry(0.45, 0.04, 6, 24).rotateX(Math.PI / 2), teal, 0, 0.9, 0);
  const head = new THREE.Group(); head.position.y = 1.42; body.add(head);
  add(head, new THREE.SphereGeometry(0.24, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), teal, 0, 0, 0);
  add(head, new THREE.CylinderGeometry(0.25, 0.25, 0.08, 18), dark, 0, 0.02, 0);
  const eye = add(head, new THREE.SphereGeometry(0.07, 10, 8), eyeMat, 0, 0.1, 0.2);
  // legs: two short pistons with round feet
  const legs = [-1, 1].map((sx) => { const g = new THREE.Group(); g.position.set(sx * 0.2, 0.6, 0); body.add(g); add(g, new THREE.CylinderGeometry(0.08, 0.1, 0.5, 8), dark, 0, -0.27, 0); add(g, new THREE.SphereGeometry(0.13, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), brass, 0, -0.55, 0.04); return g; });
  // the shield arm (left) and the club arm (right)
  const shieldArm = new THREE.Group(); shieldArm.position.set(0.5, 1.15, 0.05); body.add(shieldArm);
  add(shieldArm, new THREE.CylinderGeometry(0.06, 0.06, 0.4, 8), dark, 0, -0.18, 0);
  const shield = new THREE.Group(); shield.position.set(-0.05, -0.32, 0.42); shieldArm.add(shield);
  add(shield, new THREE.CylinderGeometry(0.52, 0.52, 0.06, 28).rotateX(Math.PI / 2), brass, 0, 0, 0);
  add(shield, new THREE.TorusGeometry(0.52, 0.035, 6, 28), teal, 0, 0, 0.03);
  add(shield, new THREE.SphereGeometry(0.1, 10, 8), teal, 0, 0, 0.05);
  const clubArm = new THREE.Group(); clubArm.position.set(-0.5, 1.15, 0); body.add(clubArm);
  add(clubArm, new THREE.CylinderGeometry(0.06, 0.06, 0.45, 8), dark, 0, -0.2, 0);
  add(clubArm, new THREE.CylinderGeometry(0.07, 0.05, 0.6, 8), teal, 0, -0.45, 0.22).rotation.x = 1.3;
  const rig = {
    root, anim: 'idle', t: 0, flash: 0, actionT: 0, guard: 1,
    play(a) { if (a !== this.anim) { this.anim = a; this.actionT = 0; } }, hitFlash() { this.flash = 1; },
    update(dt, speed = 0) {
      this.t += dt; this.actionT += dt;
      if (this.anim === 'dead' && this.ko) {
        // knocked out (death.js): a wobble, then it tips over stiffly like a barrel (accelerating), lands with a
        // clang and a small rock; the shield arm swings out, the eye goes out
        const K = this.ko, t = K.t, imp = K.T.impact, lim = 10 * dt;
        const to = (o, ax, v, r = 14) => { const c = o.rotation[ax]; o.rotation[ax] = c + clamp(damp(c, v, r, dt) - c, -lim, lim); };
        const u = clamp((t - 0.14) / (imp - 0.14), 0, 1);
        let th = u * u; if (t > imp && t < imp + 0.24) th = 1 - 0.06 * Math.sin(Math.PI * (t - imp) / 0.24);
        to(body, 'x', K.fdir * 1.52 * th, 60);
        to(body, 'z', Math.sin(t * 18) * 0.07 * Math.max(0, 1 - t / 0.3), 30);
        body.position.y = damp(body.position.y, 0, 12, dt);
        legs.forEach((l) => to(l, 'x', 0.15 * th));
        to(shieldArm, 'x', 0.9 * th - 0.3 * (1 - th)); to(shieldArm, 'y', 0);
        to(clubArm, 'x', -0.6 * th);
        this.flash = Math.max(0, this.flash - dt * 4);
        eyeMat.color.set('#7a8a90'); eyeMat.emissive.copy(eyeMat.color).multiplyScalar(0.8);
        eyeMat.emissiveIntensity = Math.max(0.05, 2 * (1 - t / 0.8)) + this.flash * 2;
        brass.emissive.setRGB(this.flash * 0.6, this.flash * 0.6, this.flash * 0.6);
        return;
      }
      const a = this.anim, w = Math.sin(this.t * 9) * Math.min(1, speed);
      legs[0].rotation.x = w * 0.5; legs[1].rotation.x = -w * 0.5;
      body.position.y = Math.abs(w) * 0.04 + (a === 'stagger' ? -0.1 : 0);
      // shield: up in front (guard), pulled back (wind-up), swung (bash), dropped (open/stagger/stunned)
      const sh = a === 'windup' ? -0.9 : a === 'bash' ? 0.5 : a === 'open' || a === 'stagger' || a === 'stunned' ? 0.9 : 0;
      shieldArm.rotation.y += ((a === 'bash' ? -0.5 : 0) - shieldArm.rotation.y) * Math.min(1, dt * 14);
      shieldArm.rotation.x += (sh * 0.7 - shieldArm.rotation.x) * Math.min(1, dt * 12);
      shield.position.x += ((a === 'open' || a === 'stagger' || a === 'stunned' ? 0.25 : -0.05) - shield.position.x) * Math.min(1, dt * 10);
      clubArm.rotation.x += ((a === 'windup' ? -1.6 : a === 'bash' ? -0.4 : 0) - clubArm.rotation.x) * Math.min(1, dt * 12);
      body.rotation.z = a === 'stagger' || a === 'stunned' ? Math.sin(this.actionT * 18) * 0.08 : 0;
      this.flash = Math.max(0, this.flash - dt * 4);
      eyeMat.color.set(a === 'windup' || a === 'bash' ? '#ff5a3a' : a === 'stunned' ? '#7a8a90' : '#9ff4ff');
      eyeMat.emissive.copy(eyeMat.color).multiplyScalar(0.8);
      eyeMat.emissiveIntensity = (a === 'windup' ? 3 + Math.sin(this.actionT * 30) : a === 'stunned' ? 0.2 : 2) + this.flash * 2;
      brass.emissive.setRGB(this.flash * 0.6, this.flash * 0.6, this.flash * 0.6);
    },
  };
  void eye; rig.j = {};
  return rig;
}

export class Sentry extends Actor {
  constructor(game, def) {
    super(game, createSentryRig(), def.x, def.z, 0.6);
    this.def = def; this.id = def.id; this.group = def.group || 'sentry';
    this.hp = this.maxHp = def.hp || 6;
    this.state = 'idle'; this.stateT = 0; this.coolT = 0; this.deadT = 0; this.hurtT = 0;
    this.home = { x: def.x, z: def.z };
    this.angle = def.angle ?? 0;
    this.present = true;
    this.material = 'armor'; this.aimY = 1.0; this.markY = 1.75; this.hitR = 0.85; this.hitH = 1.9; this.recentHitT = 0;
    this.bodyR = BODY_R.sentry;   // (SOLID-ENEMY)
  }
  get alive() { return this.state !== 'dead'; }
  setPresent(on) { this.present = on; if ((this.ko && this.state === 'dead') || this.gone) return; this.rig.root.visible = on && this.alive; this.shadow.visible = on && this.alive; }
  alert() { if (this.alive && this.state === 'idle') { this.state = 'chase'; this.stateT = 0; } }
  guarding() { return this.state === 'idle' || this.state === 'chase' || this.state === 'windup'; }
  // is the hit coming at the shield? (a cone in front)
  facesShield(from) { return this.guarding() && Math.abs(angleDiff(this.angle, Math.atan2(from.x - this.pos.x, from.z - this.pos.z))) < 1.15; }
  melee(D, h) {
    if (this.facesShield(h.pos)) {
      if (D.guardBreak) { this.breakGuard(); this.damage(Math.ceil(D.dmg / 2), h.pos); return 'hit'; }
      this.blocked(h.pos); return 'blocked';
    }
    this.damage(D.dmg, h.pos); return 'hit';
  }
  ballHit(ball, p) {
    if (this.facesShield(this.game.hero.pos)) {
      if (ball.charged) { this.breakGuard(); this.damage(1, p); return 'hit'; }
      this.blocked(p); return 'blocked';
    }
    this.damage(ball.damage, p); return 'hit';
  }
  pulse(C) { if (!this.alive) return; this.state = 'stunned'; this.stateT = 0; this.stunT = C.shieldDown; this.rig.hitFlash(); this.game.combatDir?.done(this); }
  // EQUIP-2b (tools.js). The singing fork: the crystal cells in its armour ring, and the shield arm drops — open for
  // one hit (or 2.5 s), then the guard comes back up. The Esmer line: the cord yanks the shield aside (the opening a
  // bash leaves, 1.4 s). Neither while it is already open or knocked about.
  forkRing() {
    if (!this.alive || !this.guarding()) return false;
    this.state = 'open'; this.stateT = 0; this.openFor = 2.5; this.rung = true;
    this.rig.hitFlash(); this.game.combatDir?.done(this);
    this.game.particles.burst(this.pos.x, this.pos.y + 1.55, this.pos.z, '#9ff4ff', 8, 1.6);
    return true;
  }
  yank() {
    if (!this.alive || !this.guarding()) return false;
    this.state = 'open'; this.stateT = 0; this.openFor = 1.4; this.rung = false;
    this.rig.hitFlash(); this.game.combatDir?.done(this);
    return true;
  }
  blocked(from) {
    this.rig.hitFlash(); this.recentHitT = 2;
    if (this.state === 'idle') { this.state = 'chase'; this.stateT = 0; }
    void from;
  }
  breakGuard() { const g = this.game; this.state = 'stagger'; this.stateT = 0; g.combatDir?.done(this); g.audio.play('clang', this.pos); g.camRig.shake(0.15); }
  damage(n, from) {
    if (!this.alive) return;
    const g = this.game;
    this.hp -= n; this.rig.hitFlash(); this.recentHitT = 2.5; this.hurtT = 0.2;
    if (from) { const a = Math.atan2(this.pos.x - from.x, this.pos.z - from.z); this.kb.set(Math.sin(a) * 3, Math.cos(a) * 3); } // heavy: barely moves
    // (opened by the singing fork: that was its one hit; the guard comes back up)
    if (this.rung && this.state === 'open') { this.rung = false; this.openFor = 0; this.state = 'chase'; this.stateT = 0; this.coolT = Math.max(this.coolT, 0.6); }
    if (this.state === 'idle') { this.state = 'chase'; this.stateT = 0; }
    if (this.hp <= 0) { this.state = 'dead'; this.deadT = 0; g.combatDir?.done(this); g.audio.play('break', this.pos); g.camRig.shake(0.25); g.particles.burst(this.pos.x, this.pos.y + 1, this.pos.z, '#ffd27a', 30, 5); new KnockOut(this, 'sentry', from); g.onEnemyKilled(this); }
  }
  // its sight (BEHAVIOUR-MODES): within SENTRY_SEE × hero.sneak() (× k: the "?" band), his visibility over 0.2, a clear line
  seeAt(hero, d, sn, k) { return !hero.dead && d < SENTRY_SEE * sn * k && hero.visibility() > 0.2 && this.game.physics.lineOfSight(this.pos.x, this.pos.y + 1.4, this.pos.z, hero.pos.x, hero.pos.y + 1.1, hero.pos.z); }
  update(dt) {
    if (koActive(this)) { this.ko.update(dt); return; }   // (knocked out: death.js; then gone)
    if (!this.present || !this.alive) return;
    const g = this.game, hero = g.hero, P = g.physics, DF = g.combatDir?.diff || { windup: 1, cool: 1 };
    this.stateT += dt; this.coolT = Math.max(0, this.coolT - dt); this.recentHitT = Math.max(0, this.recentHitT - dt); this.hurtT = Math.max(0, this.hurtT - dt);
    const d = this.distTo(hero);
    let sp = 0, face = null;
    // (BEHAVIOUR-MODES, P125: Discreet works on it too: its sight 9 m and its sure 6 m × hero.sneak(); was 9 / 6 m in every mode)
    const sn = hero.sneak(), sees = this.seeAt(hero, d, sn, 1);
    switch (this.state) {
      case 'idle':
        this.rig.play('idle');
        if (sees && (d < SENTRY_SURE * sn || Math.abs(angleDiff(this.angle, this.angleTo(hero))) < 1)) { this.state = 'chase'; this.stateT = 0; g.audio.play('alert', this.pos); seenMark(this); }
        // (the "?": in its sight but not yet sure of him, or nearly in it: noticemark.js)
        else { const nm = suspect(this, dt); if (nm) nm.near = sees || this.seeAt(hero, d, sn, NEAR_K); }
        break;
      case 'chase':
        face = this.angleTo(hero); this.rig.play('walk');
        sp = d > 1.9 ? 1.7 : 0;
        if (d < 2.4 && this.coolT <= 0 && this.stateT > 0.4 && (g.combatDir?.canAttack(this) ?? true)) { this.state = 'windup'; this.stateT = 0; g.audio.play('alert', this.pos); }
        // it won't follow far from its post
        if (Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z) > 14 || d > 16) { this.state = 'home'; this.stateT = 0; g.combatDir?.done(this); }
        break;
      case 'windup':
        face = this.angleTo(hero); this.rig.play('windup');
        if (this.stateT > 0.7 * DF.windup) { this.state = 'bash'; this.stateT = 0; this.hitDone = false; }
        break;
      case 'bash':
        this.rig.play('bash'); sp = 4.2;
        if (!this.hitDone && d < 1.5 && Math.abs(this.pos.y - hero.pos.y) < 1.6 && Math.abs(angleDiff(this.angle, this.angleTo(hero))) < 0.9) { this.hitDone = true; hero.damage(2, this.pos, true); g.audio.play('clang', this.pos); }
        if (this.stateT > 0.28) { this.state = 'open'; this.stateT = 0; g.combatDir?.done(this); }
        break;
      case 'open':
        // the opening: shield down, panting steam
        this.rig.play('open');
        if (Math.random() < dt * 6) g.particles.burst(this.pos.x, this.pos.y + 1.5, this.pos.z, '#e8e8e8', 1, 1);
        if (this.stateT > (this.openFor || 1.1)) { this.state = 'chase'; this.stateT = 0; this.coolT = 1.4 * DF.cool; this.openFor = 0; this.rung = false; }
        break;
      case 'stagger':
        this.rig.play('stagger');
        if (this.stateT > 1.3) { this.state = 'chase'; this.stateT = 0; this.coolT = 0.8; }
        break;
      case 'stunned':
        this.rig.play('stunned');
        if (Math.random() < dt * 8) g.particles.burst(this.pos.x, this.pos.y + 1.5, this.pos.z, '#bff4ff', 2, 2);
        if (this.stateT > this.stunT) { this.state = 'chase'; this.stateT = 0; this.coolT = 0.6; }
        break;
      case 'home': {
        const dx = this.home.x - this.pos.x, dz = this.home.z - this.pos.z;
        this.rig.play('walk');
        if (Math.hypot(dx, dz) < 0.5) { this.state = 'idle'; this.stateT = 0; this.hp = Math.min(this.maxHp, this.hp + 2); }
        else { face = Math.atan2(dx, dz); sp = 1.5; }
        if (sees && d < 5) { this.state = 'chase'; this.stateT = 0; }
        break;
      }
    }
    if (this.state !== 'idle') calmMark(this, dt);
    drawMark(this, this.markY + 0.45, dt);
    if (face != null) this.angle = dampAngle(this.angle, face, this.state === 'bash' ? 1 : 3.5, dt);
    if (sp) P.move(this, Math.sin(this.angle) * sp * dt, Math.cos(this.angle) * sp * dt);
    this.applyKnockback(dt);
    this.keepOffHero(dt);
    P.fall(this, dt);
    this.rig.update(dt, sp);
    this.sync();
  }
}

// ------------------------------------------------------------------ the crystal crawler (heavy)
// A mite grown huge. Slow; it controls space with a ground slam: it rears up and a ring spreads on the
// ground around it (the tell, a full second), then crashes down — anyone inside the ring and on the ground
// is knocked over. After a slam it sits stunned for a moment, crystals dim (the opening). Light hits only
// flash it; heavy strikes and charged throws stagger it briefly.
export class Crawler extends Mite {
  constructor(game, def) {
    super(game, def);
    this.radius = 0.9;
    this.rig.root.scale.setScalar(2.1);
    this.shadow.scale.multiplyScalar(2.2);
    this.hp = this.maxHp = def.hp || 12;
    this.material = 'stone'; this.aimY = 0.9; this.markY = 2.0; this.hitR = 1.2; this.hitH = 2.0;
    this.bodyR = BODY_R.crawler;   // (SOLID-ENEMY)
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff8a5a', transparent: true, opacity: 0, depthWrite: false }));
    ring.visible = false; game.scene.add(ring); this.ring = ring;
    this.slamR = 3.0;
  }
  melee(D) { this.damage(D.dmg, this.game.hero.pos, D.poise); return 'hit'; }
  ballHit(ball, p) { this.damage(ball.damage, p, ball.charged ? 4 : 1); return 'hit'; }
  damage(n, from, poise = 1) {
    if (!this.alive) return;
    const g = this.game;
    this.hp -= n; this.rig.hitFlash(); this.recentHitT = 2.5;
    g.particles.burst(this.pos.x, this.pos.y + 1, this.pos.z, '#bff8ff', 8, 4);
    // heavy: only big hits stagger it, and never during a slam already falling
    if (poise >= 3 && this.state !== 'slam') { this.hurtT = 0.5; if (this.state === 'windup') { this.state = 'chase'; this.ring.visible = false; g.combatDir?.done(this); } this.coolT = Math.max(this.coolT, 0.8); }
    if (this.hp <= 0) { this.state = 'dead'; this.ring.visible = false; g.combatDir?.done(this); g.audio.play('break', this.pos); g.camRig.shake(0.35); g.particles.burst(this.pos.x, this.pos.y + 0.8, this.pos.z, '#bff8ff', 50, 6); this.rig.parts.crystals.visible = false; new KnockOut(this, 'crawler', from); g.onEnemyKilled(this); }
  }
  update(dt) {
    if (koActive(this)) { this.ring.visible = false; this.ko.update(dt); return; }   // (knocked out: death.js; then gone)
    if (!this.present || !this.alive) return;
    const g = this.game, hero = g.hero, DF = g.combatDir?.diff || { windup: 1, cool: 1 };
    if (this.shudder(dt)) return;   // (the singing fork: EQUIP-2b)
    this.hurtT = Math.max(0, this.hurtT - dt); this.coolT = Math.max(0, this.coolT - dt); this.recentHitT = Math.max(0, this.recentHitT - dt);
    const d = this.distTo(hero);
    this.stateT += dt;
    let sp = 0;
    if (this.state === 'idle') {
      this.rig.play('idle');
      // (BEHAVIOUR-MODES, P125: Discreet works on it too: 9 m × hero.sneak(); was 9 m in every mode)
      if (d < CRAWLER_SEE * hero.sneak() && !hero.dead && hero.visibility() > 0.2) { this.state = 'chase'; this.stateT = 0; g.audio.play('alert', this.pos); }
    } else if (this.state === 'chase') {
      this.angle = dampAngle(this.angle, this.angleTo(hero), 3, dt);
      this.rig.play('walk');
      sp = d > 2.2 ? 1.6 : 0;
      if (d < this.slamR + 0.3 && this.coolT <= 0 && this.hurtT <= 0 && (g.combatDir?.canAttack(this) ?? true)) { this.state = 'windup'; this.stateT = 0; g.audio.play('zap', this.pos); }
      if (Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z) > 16 || d > 18) { this.state = 'idle'; g.combatDir?.done(this); }
    } else if (this.state === 'windup') {
      this.rig.play('windup');
      const tell = 1.0 * DF.windup, k = Math.min(1, this.stateT / tell);
      this.ring.visible = true; this.ring.position.set(this.pos.x, this.pos.y + 0.06, this.pos.z);
      this.ring.scale.setScalar(this.slamR * (0.3 + 0.7 * k)); this.ring.material.opacity = 0.25 + 0.5 * k;
      if (this.stateT > tell) { this.state = 'slam'; this.stateT = 0; }
    } else if (this.state === 'slam') {
      this.rig.play('lunge');
      if (!this.slammed) {
        this.slammed = true; g.audio.play('slam', this.pos); g.camRig.shake(0.4);
        g.particles.burst(this.pos.x, this.pos.y + 0.2, this.pos.z, '#d8ccb0', 30, 5);
        if (d < this.slamR + hero.radius && hero.onGround) hero.damage(2, this.pos, true);
      }
      this.ring.material.opacity *= 0.8;
      if (this.stateT > 0.25) { this.state = 'recover'; this.stateT = 0; this.slammed = false; this.ring.visible = false; g.combatDir?.done(this); }
    } else if (this.state === 'recover') {
      this.rig.play('idle');
      if (this.stateT > 1.3) { this.state = 'chase'; this.stateT = 0; this.coolT = 1.2 * DF.cool; }
    } else this.state = 'chase';
    if (sp && this.hurtT <= 0) g.physics.move(this, Math.sin(this.angle) * sp * dt, Math.cos(this.angle) * sp * dt);
    this.applyKnockback(dt);
    this.keepOffHero(dt);
    g.physics.fall(this, dt);
    this.rig.update(dt, sp * 0.5);
    this.sync();
  }
}

export function createEnemy(game, def) {
  if (def.kind === 'guard' || def.kind === 'guardG' || def.kind === 'fclone') return new Guard(game, def);
  if (def.kind === 'gdog') return new GuardDog(game, def);
  if (def.kind === 'guardian') return new Guardian(game, def);
  if (def.kind === 'sentry') return new Sentry(game, def);
  if (def.kind === 'crawler') return new Crawler(game, def);
  if (def.kind === 'drone') return new Drone(game, def);
  return new Mite(game, def);
}

// ------------------------------------------------------------------ watcher (stealth)
// A patrolling person who can't hurt anyone but raises the alarm when they
// see the player: used for Zoe's infiltration of the project office.
// Shows a vision cone on the floor so the player can read it.
//
// P12 (the user, 11.11.2026: "the elephant in Zoé's part doesn't hold a torch" — the yellow patch on the floor read as a
// torch's beam from empty hands): he holds a hand torch. A small rigid prop in his right fist, its barrel along the hand
// (as the guards' rifles lie), a pale lit lens, a faint beam from the lens down to the floor before him; no light, no
// shadow. The arm is held by the hand solver (engine/handik.js) as a layer over his walk and his idle: the fist before
// his right hip at waist height, the lens the way he faces (so it turns with him as he looks back), tipped down at the
// floor; as his suspicion grows the arm comes up and the torch points at whoever he has seen. His sight is unchanged.
// Stopped (spotted: he speaks; the scene over), the cone and the beam go and the arm comes down, the torch in his hand
// at his side; once the scene lets go of him (npc.controlled off) the torch is put away.
const TORCH = { fwd: 0.7, down: 0.42, in: 0, tip: 0.62, apex: 0.55, size: 1.45 };   // the fist from the shoulder (× the arm's length), the barrel's tilt down (rad), the floor patch's apex before his feet (m), the prop's size (a watchman's big torch: it has to read from the room's high camera)
const _tS = new THREE.Vector3(), _tE = new THREE.Vector3(), _tH = new THREE.Vector3(), _tP = new THREE.Vector3(), _tD = new THREE.Vector3(), _tN = new THREE.Vector3(), _tQ = new THREE.Vector3();
const _tT = { palm: _tP, fingers: _tD, normal: _tN };
function torchProp() {
  const g = new THREE.Group(); g.name = 'torch';
  // (the hand bone's −y runs down the arm to the fingertips, its +x is the right palm's face: the barrel lies in the palm)
  const body = new THREE.CylinderGeometry(0.027, 0.027, 0.2, 10).translate(0, -0.07, 0), head = new THREE.CylinderGeometry(0.036, 0.046, 0.065, 12).translate(0, -0.2, 0);
  const pos = new Float32Array([...body.toNonIndexed().attributes.position.array, ...head.toNonIndexed().attributes.position.array]);
  const nor = new Float32Array([...body.toNonIndexed().attributes.normal.array, ...head.toNonIndexed().attributes.normal.array]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  const barrel = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#23262c', roughness: 0.45, metalness: 0.5 }));
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.04, 12).rotateX(Math.PI / 2).translate(0, -0.2335, 0), new THREE.MeshBasicMaterial({ color: '#fff3c4' }));
  // the beam: a faint cone from the lens (its apex) along the barrel; its length is set each frame to the floor
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1, 14, 1, true).rotateX(Math.PI).translate(0, -0.5, 0),
    new THREE.MeshBasicMaterial({ color: '#ffe9a0', transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }));
  beam.position.y = -0.235; beam.renderOrder = 3;
  for (const m of [barrel, lens, beam]) { m.castShadow = false; m.receiveShadow = false; g.add(m); }
  g.userData = { lens, beam, barrel };
  return g;
}
export class Watcher {
  constructor(game, npc, patrol, opts = {}) {
    this.game = game;
    this.npc = npc;
    this.patrol = patrol;
    this.wp = 0;
    this.waitT = 1;
    this.range = opts.range ?? 6.5;
    this.fov = opts.fov ?? 0.75;
    this.onSpot = opts.onSpot;
    // (the user, 5.11, Zoé's office: "too easy": how fast he notices, how slowly he calms, his pace, and whether he
    //  stops on his round to look back over his shoulder)
    this.notice = opts.notice ?? 1; this.cool = opts.cool ?? 0.6; this.speed = opts.speed ?? 1.2; this.glance = !!opts.glance;
    this.glanceT = 4 + Math.random() * 3; this.lookBackT = 0;
    this.suspicion = 0;
    this.active = false;
    const geo = new THREE.CircleGeometry(this.range, 24, -this.fov, this.fov * 2);
    geo.rotateX(-Math.PI / 2); geo.rotateY(-Math.PI / 2);   // (G1-QUEST: the arc's middle on local +z, where the guard faces once turned by his angle; it was drawn behind him)
    this.cone = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#ffe080', transparent: true, opacity: 0.16, depthWrite: false }));
    this.cone.visible = false;
    game.scene.add(this.cone);
    // (P12) the patch's apex where the torch throws it, a step before his feet (the sight itself is from his eyes: unchanged)
    this.apex = TORCH.apex; geo.attributes.position.setZ(0, geo.attributes.position.getZ(0) + this.apex);
    // (P12) the torch in his right fist
    const hand = npc.rig?.j?.armR?.hand;
    if (hand) {
      const T = (this.torch = torchProp());
      npc.rig.root.updateMatrixWorld(true);
      const hs = hand.getWorldScale(_tS).x || 1;
      T.scale.setScalar(TORCH.size / hs); T.position.set(PALM.x + 0.027 * TORCH.size / hs, 0, PALM.z);   // (its own size whatever the body's; the barrel's side against the palm)
      T.visible = false; hand.add(T);
      // (put away once the scene has let go of him: nothing updates a stopped watcher)
      T.userData.barrel.onBeforeRender = () => { if (!this.active && !this.npc.controlled) T.visible = false; };
    }
    this.aim = 0;
  }
  // (BEHAVIOUR-MODES: game.watching, the watchers on their round: tutorial.js's 'cover' tip)
  start() { (this.game.watching ??= new Set()).add(this); this.active = true; this.wp = 0; this.waitT = 1; this.suspicion = 0; this.aim = 0; const [x, z] = this.patrol[0]; this.npc.placeAt({ x, z, a: 0, track: null }); this.cone.visible = true; if (this.torch) { this.torch.visible = true; this.torch.userData.beam.visible = true; } }
  stop() { this.game.watching?.delete(this); this.active = false; this.cone.visible = false; if (this.torch) this.torch.userData.beam.visible = false; }
  // (P12) the arm that holds the torch: solved for the fist's place each frame, on top of the walk's or the idle's own arm
  // (what it turns is put back before the rig's next update: rig._ov, as the hands-on-things layer's)
  holdTorch(dt) {
    const n = this.npc, rig = n.rig, arm = rig.j?.armR, T = this.torch;
    if (!T || !T.visible || !arm?.hand) return;
    const store = rig._ov || (rig._ov = []);
    if (store.length) restoreJoints(store);   // (a frame the rig skipped: its joints are still ours)
    rig.root.updateMatrixWorld(true);
    arm.sh.getWorldPosition(_tS); arm.el.getWorldPosition(_tE); arm.hand.getWorldPosition(_tH);
    const L = _tS.distanceTo(_tE) + _tE.distanceTo(_tH), fx = Math.sin(n.angle), fz = Math.cos(n.angle), rx = -fz, rz = fx;   // (his right: −x when he faces +z)
    // on his round: before the right hip, the barrel the way he faces and tipped down at the floor
    _tP.set(_tS.x + (fx * TORCH.fwd - rx * TORCH.in) * L, _tS.y - TORCH.down * L, _tS.z + (fz * TORCH.fwd - rz * TORCH.in) * L);
    _tD.set(fx * Math.cos(TORCH.tip), -Math.sin(TORCH.tip), fz * Math.cos(TORCH.tip));
    // something has caught his eye: the arm comes up, the torch at them
    this.aim = damp(this.aim, this.suspicion > 0.35 ? 1 : 0, 5, dt);
    if (this.aim > 0.01) {
      const h = this.game.hero, k = this.aim * this.aim * (3 - 2 * this.aim);
      _tQ.set(h.pos.x - _tS.x, h.pos.y + (h.hiding ? 0.5 : 1.0) - _tS.y, h.pos.z - _tS.z).normalize();
      _tP.x += (_tS.x + _tQ.x * 0.8 * L - _tP.x) * k; _tP.y += (_tS.y + _tQ.y * 0.8 * L - 0.12 * L - _tP.y) * k; _tP.z += (_tS.z + _tQ.z * 0.8 * L - _tP.z) * k;
      _tD.lerp(_tQ, k).normalize();
    }
    _tN.set(-rx, 0, -rz);   // (the palm faces in, the thumb up)
    solveHand(arm, 'R', _tT, 1, store);
    // the beam's length: from the lens to the floor along the barrel (to 2.6 m: lifted at someone it ends in the air before them)
    const ly = _tP.y + _tD.y * 0.17 * TORCH.size - n.pos.y;
    T.userData.beam.scale.y = (_tD.y < -0.2 ? Math.min(2.6, Math.max(0.2, ly / -_tD.y)) : 2.6) / TORCH.size;
  }
  update(dt) {
    if (!this.active) return;
    const g = this.game, n = this.npc, hero = g.hero, P = g.physics;
    const [tx, tz] = this.patrol[this.wp];
    const d = Math.hypot(tx - n.pos.x, tz - n.pos.z);
    let moving = false;
    if (this.glance && this.lookBackT <= 0 && d >= 0.4 && (this.glanceT -= dt) <= 0) { this.lookBackT = 1.4; this.backA = n.angle + Math.PI; this.glanceT = 4 + Math.random() * 3; }
    if (this.suspicion > 0.35) {
      // something caught their eye: stop and stare toward it
      n.angle = dampAngle(n.angle, n.angleTo(hero), 4, dt);
    } else if (this.lookBackT > 0) {
      // a look back over his shoulder on his round
      this.lookBackT -= dt;
      n.angle = dampAngle(n.angle, this.backA, 5, dt);
    } else if (d < 0.4) {
      this.waitT -= dt;
      n.angle = dampAngle(n.angle, n.angle + 1.2 * Math.sin(g.time * 0.8), 2, dt); // look around
      if (this.waitT <= 0) { this.wp = (this.wp + 1) % this.patrol.length; this.waitT = 1.5 + Math.random(); }
    } else {
      n.angle = dampAngle(n.angle, Math.atan2(tx - n.pos.x, tz - n.pos.z), 5, dt);
      P.move(n, Math.sin(n.angle) * this.speed * dt, Math.cos(n.angle) * this.speed * dt);
      moving = true;
    }
    // vision: cone + line of sight, slower to notice a sneaking or hidden player
    const hd = n.distTo(hero);
    // (the user, 7.11, Zoé's office: "he sees her even when she crouches behind the desk": a desk is lower than his eyes, so
    //  the line of sight alone never hid her; crouched (discreet + action) at one of the room's cover spots (R.cover: the
    //  desks, crates, cabinets) she is out of sight unless he is right on top of her)
    const covered = hero.hiding && hd > 1.5 && (g.room?.cover ?? []).some((c) => Math.hypot(hero.pos.x - c.x, hero.pos.z - c.z) < c.r + 0.35);
    const inCone = !covered && hd < this.range && Math.abs(angleDiff(n.angle, n.angleTo(hero))) < this.fov
      && P.lineOfSight(n.pos.x, n.pos.y + 1.6, n.pos.z, hero.pos.x, hero.pos.y + (hero.hiding ? 0.6 : 1.2), hero.pos.z);
    const vis = hero.visibility();
    const rate = inCone ? (hd < 2 ? 3 : 1.3) * this.notice * Math.max(0.15, vis) * (1.2 - hd / this.range) : -this.cool;
    this.suspicion = clamp(this.suspicion + rate * dt, 0, 1);
    // BEHAVIOUR-MODES (P125): the same "?" / "!" as the guards' over the watcher's head (noticemark.js): "?" once his
    // suspicion has his torch coming up, "!" as he spots her
    if (this.suspicion > 0.35) { const nm = suspect(n, dt); if (nm) nm.near = true; } else calmMark(n, dt);
    if (this.suspicion >= 1) { this.suspicion = 0; seenMark(n); this.onSpot?.(); }
    if (n._markY == null) { const b = new THREE.Box3().setFromObject(n.rig.root); n._markY = Math.max(1.6, b.max.y - n.pos.y) + 0.4; }
    drawMark(n, n._markY, dt);
    n.rig.play(moving ? 'walk' : 'idle');
    n.rig.update(dt, moving ? this.speed : 0);
    n.sync();
    this.holdTorch(dt);
    this.cone.position.set(n.pos.x, n.pos.y + 0.04, n.pos.z);
    this.cone.rotation.y = n.angle;
    this.cone.material.color.setRGB(1, 1 - this.suspicion * 0.7, 0.5 - this.suspicion * 0.4);
    this.cone.material.opacity = 0.14 + this.suspicion * 0.2;
  }
}
