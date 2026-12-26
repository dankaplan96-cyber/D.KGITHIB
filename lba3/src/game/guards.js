// Vesk's guards: the Joint Project's troopers in his uniform (looks 'vguard' and 'vguardG' in characters.js), the
// way LBA1 had FunFrock's Quetch and Grobo clones. Rules taken from LBA1's engine (2point21/lba1-classic,
// OBJECT.C HitObj, PERSO.C, EXTRA.C GiveExtraBonus):
//  - armour: a hit only hurts when its force is at least the guard's armour; a weaker hit is taken on the guard
//    ("encaisse": a brace, no damage). Quetch guards have armour 1, the Grobo guards 2 (a magic-level-1 ball
//    needs a charge, or a heavy strike).
//  - two hit reactions, picked at random each time (CHOC / CHOC2): a stagger back, or a half-turn.
//  - a beaten guard falls and drops one bonus of the kinds it carries (main.js onEnemyKilled → WhichBonus).
// Behaviour, every attack telegraphed like the other enemies:
//  patrol (a loop) → sees Twinsen (a cone, range, line of sight, his visibility) → barks and raises the stun
//  rifle: a violet aim line brightens (the tell) → fires a slow bolt → lowers the rifle (the opening); close in,
//  it swings its baton instead (arm raised high, then the strike). It gives up beyond its pursuit limit.
// Baldino's pulse jams the rifle (no shots for a while) but does not stun a person.
import * as THREE from 'three';
import { Actor, contactRadius } from './actors.js';
import { createCharacter } from './characters.js';
import { angleDiff, dampAngle } from '../engine/math.js';
import { KnockOut, koActive } from './death.js';
import { NEAR_K, suspect, calm as calmMark, seen as seenMark, draw as drawMark } from './noticemark.js';
import { f58, LINE_K, LINE_END } from './fight58.js';

function rifleProp() {
  const g = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({ color: '#22262c', roughness: 0.5, metalness: 0.4 });
  const brass = new THREE.MeshStandardMaterial({ color: '#c8a050', roughness: 0.4, metalness: 0.5 });
  const glow = new THREE.MeshStandardMaterial({ color: '#e090ff', emissive: '#b040ff', emissiveIntensity: 1.6 });
  const add = (geo, m, x, y, z, rx = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = true; g.add(o); return o; };
  add(new THREE.BoxGeometry(0.06, 0.08, 0.36), dark, 0, -0.05, 0.12);
  add(new THREE.CylinderGeometry(0.022, 0.026, 0.42, 8), brass, 0, -0.03, 0.46, Math.PI / 2);
  const tip = add(new THREE.SphereGeometry(0.035, 8, 6), glow, 0, -0.03, 0.68);
  g.userData.glow = glow; g.userData.tip = tip;
  return g;
}

// A guard's fight (TESTER-FIXES item 9): close: the baton's distance (m) — inside it he winds up; windup: its tell (s); windCue:
// a bark as the baton goes up; lunge: the strike's step (m/s, 0.35 s); strikeR: the strike's reach (m); shotMin..shotRange:
// where the rifle is used (m); tell: the aim line's time before the shot (s); boltV, boltDmg: the bolt's speed and damage;
// shotCool: the rest after a shot (s). (The baton's damage stays: 2 for a Grobo, 1 for a Quetch.)
// (#58: recover, the baton held down after a strike (s); strikeCool, the wait after it before the next wind-up (s);
//  lineK, lineEnd: the aim line's width and how bright it ends — fight58.js)
const GUARD_TUNE = { close: 1.9, windup: 0.55, windCue: false, lunge: 2.2, strikeR: 1.6, shotMin: 0, shotRange: 8, tell: 0.8, boltV: 8, boltDmg: 1, shotCool: 1.8, recover: 0.9, strikeCool: 1.2, lineK: 1, lineEnd: 0.75 };
export class Guard extends Actor {
  constructor(game, def) {
    // (kind 'fclone': one of LBA1's fat FunFrock troopers, bodies 18–20, reactivated by the project — the Grobo
    // guard's rules: armour 2, 5 HP)
    const fat = def.kind === 'fclone', grobo = def.kind === 'guardG' || fat;
    super(game, createCharacter(fat ? 'fclone' : grobo ? 'vguardG' : 'vguard'), def.x, def.z, grobo ? 0.7 : 0.45);
    this.def = def; this.id = def.id; this.group = def.group || 'guards';
    this.grobo = grobo;
    this.armour = def.armour ?? (grobo ? 2 : 1);
    this.hp = this.maxHp = def.hp || (grobo ? 5 : 3);
    this.patrol = def.patrol || [[def.x, def.z]];
    this.wp = def.wp || 0;
    this.home = { x: def.x, z: def.z };
    this.angle = def.angle ?? 0;
    this.state = 'patrol'; this.stateT = 0; this.coolT = 0; this.deadT = 0; this.hurtT = 0; this.jamT = 0; this.waitT = 0;
    this.present = true; this.material = 'flesh'; this.recentHitT = 0;
    this.hitR = grobo ? 0.8 : 0.5; this.hitH = grobo ? 2.2 : 1.9;
    // (TESTER-FIXES item 9, the user's pick 24.11: a guard can be told to fight softer by its definition, def.tune; every
    //  other guard keeps GUARD_TUNE, the values it always had. Today only the Zeelich depot's Grobo guard: chapter2.js)
    this.tune = { ...GUARD_TUNE, ...(def.tune || {}) };
    if (f58('a')) { this.tune.lineK = LINE_K; this.tune.lineEnd = LINE_END; }
    this.bodyR = contactRadius(fat ? 'fclone' : grobo ? 'vguardG' : 'vguard', this.rig.root.scale.x);   // (SOLID-ENEMY: the race's girth, as a resident's)
    this.rifle = rifleProp();
    const hand = this.rig.j?.armR?.hand;
    // (the hand bone's axis runs down the arm: the rifle lies along it, pointing down at rest and forward when aimed)
    if (hand) { this.rifle.scale.setScalar(1 / (this.rig.root.scale.x || 1)); this.rifle.rotation.x = Math.PI / 2; hand.add(this.rifle); }
    // (I-14: the FunFrock trooper's long arms hang the hand 0.47 m off the ground, and a rifle gripped at its stock
    // stood 0.2 m into the floor: it grips it nearer the middle, the stock up its sleeve, the muzzle clear)
    if (hand && fat) this.rifle.position.y = 0.26 / (this.rig.root.scale.x || 1);
    // the tell: a thin violet line toward Twinsen that brightens while the rifle comes up
    this.aimLine = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 4, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5),
      new THREE.MeshBasicMaterial({ color: '#d070ff', transparent: true, opacity: 0, depthWrite: false }));
    this.aimLine.visible = false; game.scene.add(this.aimLine);
    // (ANIM-POLISH-3: the walk's stance foot held, clean stops, stepping turns where they stand; visual only: Rig._plant. The FunFrock
    // trooper's short legs keep the unplanted walk: Rig.plantIfFits)
    this.rig.plantIfFits();
    this.sync();
  }
  // (STAND-DOWN: a guard who stands down is out of the fight from that moment: no target, no hits, not solid, not beaten)
  get alive() { return this.state !== 'dead' && this.state !== 'yield'; }
  get aimY() { return this.grobo ? 1.3 : 1.15; }
  get markY() { return this.grobo ? 2.6 : 2.25; }
  // (a guard going down finishes its fall whatever the story does with the cast meanwhile: death.js)
  // GUARD-CHARGE (the user's pick 26.11): the aim's own sound ('guardCharge', audio.js: the rifle powering up), as the
  // drone's wind-up has its own (enemies.js _chargeSync). Started once as the aim begins, as long as the tell (what is
  // left of it), following the guard; cut the moment the aim ends by any way (the shot, lost sight, jammed, no clear
  // shot, a hit, the pulse, beaten, stood down, sent away). Called where the state changes outside update() and at both
  // ends of update(), so a change made anywhere is heard within the step
  tellLen() { return this.tune.tell * (this.game.combatDir?.diff?.windup ?? 1); }
  _chargeSync() {
    const on = this.state === 'aim' && this.present && !this.gone && !koActive(this);
    if (on && !this._charging) { this._charging = true; this._chargeV = this.game.audio?.held?.('guardCharge', this.pos, { dur: Math.max(0.15, this.tellLen() - this.stateT), low: this.grobo }) || null; }
    else if (!on && this._charging) { this._charging = false; this._chargeV?.stop(); this._chargeV = null; }
    else if (on) this._chargeV?.place(this.pos);
  }
  setPresent(on) { this.present = on; this._chargeSync(); if (!on) this.aimLine.visible = false; if ((this.ko && this.state === 'dead') || this.gone) return; this.rig.root.visible = on && this.alive; this.shadow.visible = on && this.alive; }
  alert(pos) { if (this.def.calm?.()) return; if (this.alive && (this.state === 'patrol' || this.state === 'search')) { this.state = 'alerted'; this.stateT = 0; this.last = pos ? { x: pos.x, z: pos.z } : null; } }
  // P93 (the Zeelich depot, story/chapter2.js): a noise over there. From his calm round only: he turns to `to` and looks
  // for `look` s, then goes on with his round; walk: first he walks to `stand` (a place to look it over from), and after the
  // look he takes up his round again at its nearest point. It stays his round (state 'patrol'): anything he sees of
  // Twinsen meanwhile alerts him as on his round; a hit or a call from the others ends it. force: a walk may replace a look
  investigate(to, { walk = false, stand = null, look = 1.5, force = false } = {}) {
    if (!this.alive || !this.present || this.state !== 'patrol' || (this.inv && !(force && walk && !this.inv.walk))) return false;
    this.inv = { to: { x: to.x, z: to.z }, walk, stand: walk ? { x: (stand || to).x, z: (stand || to).z } : null, look, t: 0, goT: 0, at: !walk };
    return true;
  }
  // (P93: one frame of it; returns { face, sp, anim } and clears this.inv when he goes back to his round)
  stepInvestigate(dt) {
    const I = this.inv;
    if (!I.at) {
      const dx = I.stand.x - this.pos.x, dz = I.stand.z - this.pos.z;
      I.goT += dt;
      if (Math.hypot(dx, dz) > 0.4 && I.goT < 20) return { face: Math.atan2(dx, dz), sp: 1.4, anim: 'walk' };
      I.at = true;
    }
    I.t += dt;
    const face = Math.atan2(I.to.x - this.pos.x, I.to.z - this.pos.z);
    if (I.t > I.look) {
      this.inv = null; this.waitT = 0.5;
      if (I.walk) {   // (back into his round at its nearest point)
        let best = 0, bd = Infinity;
        this.patrol.forEach(([x, z], i) => { const d = Math.hypot(x - this.pos.x, z - this.pos.z); if (d < bd) { bd = d; best = i; } });
        this.wp = best;
      }
    }
    return { face, sp: 0, anim: I.t > 0.35 ? 'search' : 'idle' };
  }

  // ---- hits (LBA1's HitObj: armour, two reactions)
  melee(D, h) { return this.take(D.dmg + (D.heavy ? 1 : 0), h.pos); }
  ballHit(ball, p) { return this.take(ball.damage, p); }
  pulse(C) { if (!this.alive) return; this.jamT = C.stun || 2.6; this.rifle.userData.glow.emissiveIntensity = 0.1; if (this.state === 'aim') { this.state = 'chase'; this.stateT = 0; this.game.combatDir?.done(this); } this._chargeSync(); }
  take(force, from) {
    if (!this.alive) return 'hit';
    const g = this.game;
    this.recentHitT = 2.5;
    if (this.state === 'patrol' || this.state === 'search') { this.state = 'chase'; this.stateT = 0; }
    if (force < this.armour) {   // taken on the armour: a brace, no damage
      this.rig.play('listen'); this.hurtT = 0.25; this.rig.hitFlash?.();
      g.audio.play('clang', this.pos);
      // (COMBAT-2: the first time, what gets through: a charged throw or a heavier blow; once a game)
      if (!g.flags.hintArmour && g.hero?.combat) { g.flags.hintArmour = true; g.hud?.toast?.('hint_armour', { b: g.hud.kref('ball'), k: g.hud.kref('attack') }, 4200); }
      return 'blocked';
    }
    this.damage(force, from);
    return 'hit';
  }
  damage(n, from) {
    if (!this.alive) return;
    const g = this.game;
    this.hp -= n; this.rig.hitFlash?.(); this.hurtT = 0.45;
    this.react = Math.random() < 0.5 ? 'hurt' : 'turn';   // CHOC or CHOC2
    // (ACTION-FEEL: CHOC2 is a half-turn away from the blow. It only shuffled the feet on the spot — the head moved 1–3 cm,
    // the body not at all — so half the hits showed nothing but the push. Now the body is spun 0.9 rad away from the side
    // the blow came from, quickly, and the chase turns it back)
    if (this.react === 'turn') {
      const side = from ? Math.sign(angleDiff(this.angle, Math.atan2(from.x - this.pos.x, from.z - this.pos.z))) || (Math.random() < 0.5 ? 1 : -1) : 1;
      this.spinTo = this.angle - side * 0.9;
    }
    if (this.state === 'aim') g.combatDir?.done(this);
    this.aimLine.visible = false;
    if (from) { const a = Math.atan2(this.pos.x - from.x, this.pos.z - from.z), k = this.grobo ? 2.5 : 5; this.kb.set(Math.sin(a) * k, Math.cos(a) * k); }
    g.particles.burst(this.pos.x, this.pos.y + 1.6, this.pos.z, '#fff2b0', 8, 3);   // the star of the hit
    if (this.hp <= 0) {
      this.state = 'dead'; this.deadT = 0; g.combatDir?.done(this);
      this.rifle.userData.glow.emissiveIntensity = 0.2;
      g.audio.play('hit', this.pos); g.camRig.shake(0.15);
      new KnockOut(this, 'human', from);   // the fall (death.js); its bonus comes out when it hits the ground
      g.onEnemyKilled(this);   // (LBA1's GiveExtraBonus: one bonus where it fell)
      this._chargeSync();
      return;
    }
    this.state = 'hurt'; this.stateT = 0; this.coolT = Math.max(this.coolT, 0.6);
    this._chargeSync();
  }
  // COMBAT-2: would the rifle's bolt get to him? Not through a chain-link fence or a railing (Bolts.update; as his ball)
  clearShot(hero) { return !this.game.physics.ballFenceBetween(this.pos.x, this.pos.y + 1.35, this.pos.z, hero.pos.x, hero.pos.y + 0.9, hero.pos.z); }
  // can it see Twinsen? a cone, a range scaled by his visibility, line of sight (P9: a calm watch only looks: raw)
  // (k: the range stretched, for the "?" band: noticemark.js)
  sees(hero, raw = false, k = 1) {
    if (!raw && this.def.calm?.()) return false;
    const d = this.distTo(hero), vis = hero.visibility();
    if (hero.dead || (vis <= 0.15 && d > 1.5)) return false;
    if (d > 10 * vis * k) return false;
    if (d > 2 && Math.abs(angleDiff(this.angle, this.angleTo(hero))) > 0.85) return false;
    return this.game.physics.lineOfSight(this.pos.x, this.pos.y + 1.6, this.pos.z, hero.pos.x, hero.pos.y + 1.2, hero.pos.z);
  }

  // STAND-DOWN (the campaign): someone he answers to tells him to stand aside. He lowers the rifle, walks to `to` (his
  // cabin's door) and is gone. Nothing drops: he was not beaten. (A reload leaves him out: the story's `when` does.)
  standDown(to) {
    if (!this.alive) return;
    this.state = 'yield'; this.stateT = 0; this.yieldTo = to || this.home;
    this.aimLine.visible = false; this.rifle.userData.glow.emissiveIntensity = 0.2;
    this.game.combatDir?.done(this);
    this._chargeSync();
  }
  updateYield(dt) {
    const P = this.game.physics, to = this.yieldTo;
    this.stateT += dt;
    const dx = to.x - this.pos.x, dz = to.z - this.pos.z, far = Math.hypot(dx, dz) > 0.5;
    if (!far || this.stateT > 8) { this.gone = true; this.rig.root.visible = false; this.shadow.visible = false; return; }
    this.angle = dampAngle(this.angle, Math.atan2(dx, dz), 4, dt);
    const sp = this.stateT < 0.8 ? 0 : 1.3;   // (a beat with the rifle down, then he goes)
    if (sp) P.move(this, Math.sin(this.angle) * sp * dt, Math.cos(this.angle) * sp * dt);
    P.fall?.(this, dt);
    this.rig.play(sp ? 'walk' : 'idle');
    this.placeRig();
    this.rig.update(dt, sp);
    this.sync();
  }

  update(dt) {
    this._chargeSync();
    if (koActive(this)) { this.aimLine.visible = false; this.ko.update(dt); return; }   // (beaten: death.js; then gone)
    if (this.state === 'yield') { if (this.present && !this.gone) this.updateYield(dt); return; }
    if (!this.present || !this.alive) return;
    const g = this.game, hero = g.hero, P = g.physics, DF = g.combatDir?.diff || { windup: 1, cool: 1 };
    this.stateT += dt; this.coolT = Math.max(0, this.coolT - dt); this.hurtT = Math.max(0, this.hurtT - dt);
    this.recentHitT = Math.max(0, this.recentHitT - dt);
    if (this.jamT > 0) { this.jamT -= dt; if (this.jamT <= 0) this.rifle.userData.glow.emissiveIntensity = 1.6; }
    if (this.state !== 'aim') this.aimLine.visible = false;
    const d = this.distTo(hero);
    const sees = this.sees(hero);
    let sp = 0, face = null, anim = 'idle';
    switch (this.state) {
      case 'patrol': {
        const [tx, tz] = this.patrol[this.wp % this.patrol.length];
        const dd = Math.hypot(tx - this.pos.x, tz - this.pos.z);
        if (this.inv) ({ face, sp, anim } = this.stepInvestigate(dt));   // (P93: a noise to look at first)
        else if (this.waitT > 0) { this.waitT -= dt; anim = 'idle'; }
        else if (dd < 0.4 || this.patrol.length < 2) { this.wp = (this.wp + 1) % this.patrol.length; this.waitT = this.patrol.length < 2 ? 1e9 : 1.2; }
        else { face = Math.atan2(tx - this.pos.x, tz - this.pos.z); sp = 1.4; anim = 'walk'; }
        if (sees) { this.state = 'alerted'; this.stateT = 0; g.audio.play('alert', this.pos); seenMark(this); }   // (the "!": noticemark.js)
        break;
      }
      case 'alerted':   // a beat to turn and bark
        face = this.angleTo(hero); anim = 'idle';
        if (this.stateT > 0.5) { this.state = 'chase'; this.stateT = 0; }
        break;
      case 'chase': {
        face = this.angleTo(hero); anim = 'walk';
        const T = this.tune, close = d < T.close;
        if (close && this.coolT <= 0 && (g.combatDir?.canAttack(this) ?? true)) { this.state = 'windup'; this.stateT = 0; if (T.windCue) g.audio.play('alert', this.pos); break; }
        if (!close && d >= T.shotMin && d < T.shotRange && sees && this.coolT <= 0 && this.jamT <= 0 && this.clearShot(hero) && (g.combatDir?.canAttack(this) ?? true)) { this.state = 'aim'; this.stateT = 0; break; }   // (its sound: _chargeSync)
        // (a guard that keeps his rifle for range — shotMin — walks right into the baton's reach instead of standing off)
        const stop = T.shotMin > T.close ? T.close - 0.15 : T.close + 0.3;
        sp = d > 4.5 ? 2.4 : d > stop ? 1.6 : 0;
        if (!sp) anim = 'idle';   // (ANIM-POLISH-3: waiting in reach for its turn it stands, not frozen mid-stride on one foot)
        if (!sees && this.stateT > 4) { this.state = 'search'; this.stateT = 0; this.last = { x: hero.pos.x, z: hero.pos.z }; }
        if (Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z) > 16 || d > 18) { this.state = 'home'; this.stateT = 0; g.combatDir?.done(this); }
        break;
      }
      case 'aim': {   // the rifle comes up; the violet line brightens; then the shot
        face = this.angleTo(hero); anim = 'reach';
        const tell = this.tune.tell * DF.windup;
        const from = new THREE.Vector3(this.pos.x + Math.sin(this.angle) * 0.6, this.pos.y + 1.35, this.pos.z + Math.cos(this.angle) * 0.6);
        const to = new THREE.Vector3(hero.pos.x, hero.pos.y + 0.9, hero.pos.z);
        const L = this.aimLine, T = this.tune; L.visible = true; L.position.copy(from); L.lookAt(to); L.scale.set(T.lineK, T.lineK, from.distanceTo(to)); L.material.opacity = 0.15 + (T.lineEnd - 0.15) * Math.min(1, this.stateT / tell);
        this.rifle.userData.glow.emissiveIntensity = 1.6 + 2.5 * Math.min(1, this.stateT / tell);
        if (!this.sees(hero) || this.jamT > 0 || !this.clearShot(hero)) { this.state = 'chase'; this.stateT = 0; g.combatDir?.done(this); break; }
        if (this.stateT > tell) {
          g.bolts.fire(from, to.sub(from).normalize(), this.tune.boltV, this.tune.boltDmg);
          g.audio.play('zap', this.pos);
          this.rifle.userData.glow.emissiveIntensity = 1.6;
          this.state = 'recover'; this.stateT = 0; this.afterStrike = false; this.coolT = this.tune.shotCool * DF.cool; g.combatDir?.done(this);
        }
        break;
      }
      case 'recover':   // the opening: the rifle lowered, the guard steadies (after the baton: tune.recover)
        anim = 'idle';
        if (this.stateT > (this.afterStrike ? this.tune.recover : 0.9)) { this.state = 'chase'; this.stateT = 0; this.afterStrike = false; }
        break;
      case 'windup':   // the baton goes up (the tell)
        face = this.angleTo(hero); anim = 'heavyCharge';
        if (this.stateT > this.tune.windup * DF.windup) { this.state = 'strike'; this.stateT = 0; this.hitDone = false; }
        break;
      case 'strike':
        anim = 'heavy'; sp = this.tune.lunge;
        if (!this.hitDone && this.stateT > 0.12 && d < this.tune.strikeR && Math.abs(this.pos.y - hero.pos.y) < 1.6 && Math.abs(angleDiff(this.angle, this.angleTo(hero))) < 0.9) { this.hitDone = true; hero.damage(this.grobo ? 2 : 1, this.pos, true); g.audio.play('punch', this.pos); }
        if (this.stateT > 0.35) { this.state = 'recover'; this.stateT = 0; this.afterStrike = true; this.coolT = this.tune.strikeCool * DF.cool; g.combatDir?.done(this); }
        break;
      case 'hurt':
        anim = this.react === 'turn' ? 'turnL' : 'hurt';
        if (this.react === 'turn' && this.stateT < 0.3) face = this.spinTo;
        if (this.stateT > 0.5) { this.state = 'chase'; this.stateT = 0; }
        break;
      case 'search': {
        const tgt = this.last || this.home;
        const dd = Math.hypot(tgt.x - this.pos.x, tgt.z - this.pos.z);
        face = dd > 0.8 ? Math.atan2(tgt.x - this.pos.x, tgt.z - this.pos.z) : this.angle + dt * 1.2;
        sp = dd > 0.8 ? 1.6 : 0; anim = sp ? 'walk' : 'search';
        if (sees) { this.state = 'chase'; this.stateT = 0; seenMark(this); }
        else if (this.stateT > 5) { this.state = 'home'; this.stateT = 0; }
        break;
      }
      case 'home': {
        const dx = this.home.x - this.pos.x, dz = this.home.z - this.pos.z;
        if (Math.hypot(dx, dz) < 0.5) { this.state = 'patrol'; this.stateT = 0; this.hp = Math.min(this.maxHp, this.hp + 1); }
        else { face = Math.atan2(dx, dz); sp = 1.5; anim = 'walk'; }
        if (sees && d < 6) { this.state = 'chase'; this.stateT = 0; seenMark(this); }
        break;
      }
    }
    // BEHAVIOUR-MODES (P125): the "?" while he is nearly seen on his round, his search or his way home (a calm watch: only
    // where the watch minds him: def.cares, story/depotwatch.js), the "!" as he turns on him (above)
    if ((this.state === 'patrol' || this.state === 'search' || this.state === 'home') && (!this.def.calm?.() || this.def.cares?.())) { const nm = suspect(this, dt); if (nm) nm.near = this.sees(hero, true, NEAR_K); }
    else calmMark(this, dt);
    drawMark(this, this.markY + 0.5, dt);
    if (this.state !== 'patrol') this.inv = null;   // (P93: whatever took him off his round ends a look)
    if (this.hurtT > 0 && this.state !== 'hurt') sp = 0;
    if (face != null) this.angle = dampAngle(this.angle, face, this.state === 'strike' ? 1.5 : this.state === 'hurt' ? 16 : 4, dt);
    if (sp) P.move(this, Math.sin(this.angle) * sp * dt, Math.cos(this.angle) * sp * dt);
    this.applyKnockback(dt);
    this.keepOffHero(dt);
    P.fall?.(this, dt);
    this.rig.play(anim);
    this.placeRig();
    this.rig.update(dt, sp);
    this.sync();
    this._chargeSync();
  }
}
