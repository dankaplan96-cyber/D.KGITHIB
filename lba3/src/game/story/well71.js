// WELL-71 (the user's spec of 28.11, docs/lba-maturity/WELL-71-SPEC.md): "Where Does the Water Go?" — the well's bottom
// as a small adventure between the rope ladder and Sendell. Owned by the prologue (as hometap.js is): it builds its
// creatures once the well is built, answers the prologue's hooks, and keeps every part on ONE pump clock:
//   knock (three knocks along the pipe) · pull (the water drains east, the current rises) · low (the arch is passable,
//   the pool's current runs hard) · return (the water comes back west) · rest.
// The water's level and flow, the knocks, the crystals' lean toward the riser and the strainer tick's opening all read
// this clock. It runs only in play in the well, so a talk or a pause never eats the low-water window; it is re-phased
// (never a second clock) to just before the knocks on arrival, after a lift, after a missed clasp and after a retry.
// Flags (saved; an old save has none of them, so the bridge is up and the tick is there): w71_v (this well),
// w71_seen (the bucket's first ride), w71_gate, w71_bucket (knocked free), w71_bridge, w71_met (the tick has stood up),
// w71_boss (it has gone), w71_recess, w71_lean, w71_lifted, w71_tick (his line as it first stands up to him).
// Text: text/well71.js.
import * as THREE from 'three';
import { WL, strainerMesh, CH1291_OLD } from '../wellworks.js';
import { createMiteRig, createEnemy } from '../enemies.js';
import { touch, handTo } from './reach.js';
import '../text/well71.js';

const WELL_NODES_OLD = typeof location !== 'undefined' && new URLSearchParams(location.search).get('wellnodes') === 'old';
// TICK-302 (a tester, 2.12: "how do I defeat the spider thing down the well?"): the fight's way told again while she
// struggles: the current, when no charge has ended in the water for a while (sooner after each fall); the clasp and the
// ball, when it is pinned and the clasp still unstruck. `?tick302=old`: only the first line, as before
const TICK302_OLD = typeof location !== 'undefined' && /[?&]tick302=old\b/.test(location.search);
// NODE-308 (a tester, 2.12: crystals 2 and 0 woke, the third did not, with no sign why; that run is not explained, this
// is one way to get it). (1) His line on the lean (w71_lean) opens at the first low water's middle wherever he is east
// of the stones; if he was throwing at the crystals then, the line took the next press (no throw). It now waits while he
// throws (the ball out, a throw on,
// or one less than 1.5 s ago), then is said as before. (2) A throw from the recess that comes home with no crystal woken
// makes the dark ones glint; after two such throws in a row, a short line on how. Not saved. `?node308=old`: as before
const NODE308_OLD = typeof location !== 'undefined' && /[?&]node308=old\b/.test(location.search);
// BUCKET-1612 (the owner, 16.12, a photo of the well: "the bucket isn't stuck from the start, only after Twinsen arrives"):
// the bucket is already jammed in the wheel when he climbs down (it was swept there long before him); no ride on the
// first pull. `?bucket1612=old`: it lies by the ladder and rides off on the first pull, as before
const BUCKET1612 = typeof location === 'undefined' || !/[?&]bucket1612=old\b/.test(location.search);
// the pump clock (s): three knocks, the pull, low water, the return, rest
export const PUMP = { knock: 1.5, pull: 1.4, low: 7.0, ret: 1.6, rest: 4.5 };
const T_PULL = PUMP.knock, T_LOW = T_PULL + PUMP.pull, T_RET = T_LOW + PUMP.low, T_REST = T_RET + PUMP.ret, PERIOD = T_REST + PUMP.rest;
const ease = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
export function pumpAt(t) {
  const u = ((t % PERIOD) + PERIOD) % PERIOD;
  if (u < T_PULL) return { ph: 'knock', u, level: 1, current: 0 };
  if (u < T_LOW) { const k = ease((u - T_PULL) / PUMP.pull); return { ph: 'pull', u, level: 1 - k, current: k }; }
  if (u < T_RET) return { ph: 'low', u, level: 0, current: 1 };
  if (u < T_REST) { const k = ease((u - T_RET) / PUMP.ret); return { ph: 'ret', u, level: k, current: 1 - k }; }
  return { ph: 'rest', u, level: 1, current: 0 };
}
// the encounter's numbers (the report quotes them: docs/lba-maturity/WELL-71.md)
export const TICK = { scale: 2.2, body: 1.0, see: 7.0, plant: 1.1, aimLock: 0.8, speed: 7.0, reach: 1.45, dmg: 2, recover: 1.0, cool: 0.8,
  walk: 2.2, swept: 4.0, pinMin: 3.5, pinCurrent: 0.35, sweepAt: 0.6, claspR: 1.05, bodyR: 1.2, pinX: 1.75,
  // the fight in three phases (the user, 28.11: longer, with a health bar): each clasp hit while pinned costs a third.
  // Per phase (1, 2, 3): its tell's length (× the difficulty's windup), a second charge straight after the first (its
  // own shorter tell), how long the current holds the rim at least and how strong it must stay, the mites that join
  hp: 3, tell: [1, 0.82, 0.75], double: [false, true, true], tell2: 0.7, pinMinP: [3.5, 3.0, 2.4], pinCurP: [0.35, 0.45, 0.55], mites: [0, 2, 3] };
// the strainer on its back: over the shell, its rim at its feet's height, tipped a little back
function mountStrainer(st) { st.position.set(0, 0.34, -0.1); st.rotation.set(-0.1, 0, 0); st.scale.setScalar(0.88); }
const _cw = new THREE.Vector3();

export class Well71 {
  constructor(ch) { this.ch = ch; this.t = 0; this.parts = null; this.knocked = 0; this.boss = null; this.little = null; }
  get game() { return this.ch.game; }
  get f() { return this.ch.f; }
  get R() { return this.game.rooms?.well; }
  here() { const g = this.game; return !!g.room && g.room === this.R && !!this.parts; }
  // the room's frame ↔ the world
  L(p) { const o = this.R.center; return { x: p.x - o.x, z: p.z - o.z }; }
  Wd(x, z) { const o = this.R.center; return { x: o.x + x, z: o.z + z }; }
  heroL() { return this.L(this.game.hero.pos); }
  pump() { return pumpAt(this.t); }
  // a new cycle's knocks `lead` s from now (the clock rests at the start of its rest phase for any lead longer than that)
  rephase(lead = 2.5) { if (lead <= PUMP.rest) { this.t = PERIOD - lead; this.hold = 0; } else { this.t = T_REST; this.hold = lead - PUMP.rest; } this.knocked = 0; }

  // ---------------------------------------------------------------- build (once the well is built: decorate)
  build() {
    const g = this.game, R = g.regions?.built?.('well');
    if (this.parts || !R?.w71) return;
    const W = R.w71;
    this.parts = W;
    // the two ticks: the game's crystal mite, the big one grown into half a rusty strainer
    const mk = (s) => { const rig = createMiteRig(); rig.root.scale.setScalar(s); rig.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); R.group.add(rig.root); return rig; };
    const big = mk(TICK.scale), st = strainerMesh();
    big.parts.body.add(st); mountStrainer(st);
    this.boss = { rig: big, st, x: WL.feed.x, z: WL.feed.z, a: Math.PI * 0.8, state: 'lump', t: 0, cool: 0, hit: false, pinT: 0, off: null, gone: false };
    const lit = mk(1.0);
    this.little = { rig: lit, x: WL.little.x, z: WL.little.z, a: -Math.PI / 2, state: 'nibble', t: 0, gone: false };
    // the ball's targets in the room: the jammed bucket, the strainer's body (a tin glance), the clasp (once pinned)
    const tg = (o) => { const t2 = { r: 0.8, material: 'armor', result: 'hit', ...o, done: true }; R.ballTargets.push(t2); return t2; };
    this.tBucket = tg({ ...this.Wd(WL.jam.x, WL.jam.z), y: WL.jam.y + 0.05, r: 0.85, onHit: () => this.knockBucket() });
    this.tClasp = tg({ x: 0, y: 1.3, z: 0, r: TICK.claspR, result: 'switch', onHit: () => this.openClasp() });
    this.tBody = tg({ x: 0, y: 1.0, z: 0, r: TICK.bodyR, result: 'blocked', onHit: () => this.glance() });
    // (WELL-NODES, the user, 30.11: "I just stood by the crystals and the ball's pull and Sendell happened; not intuitive.
    //  The ball doesn't wake the crystals as in the earlier versions": each dark crystal in the recess wakes to a ball hit
    //  (1/3, 2/3, 3/3, as before WELL-71); the third calls Sendell, who pulls the ball into the vein. Live once the tick
    //  has gone. ?wellnodes=old: any throw in the recess calls her, as WELL-71 built it)
    this.tNodes = (R.nodes || []).map((n, i) => tg({ x: n.x, y: n.y, z: n.z, r: 0.85, material: 'crystal', result: 'switch', node: n, onHit: () => this.wakeNode(i) }));
    // the room's own updater draws from the clock (water, flow, lean); it only reads, never advances
    R.updaters.push((dt) => this.draw(dt));
    this.applyFlags();
  }

  // ---------------------------------------------------------------- saved state → the room
  applyFlags() {
    const W = this.parts, f = this.f;
    if (!W) return;
    this._aim = null;
    this.lift = null; this.bucketRide = null; this.gateT = null; this.lowerT = null; this.bucketFall = null; this.leaving = null; this.pressT = 0; this.squeeze = false; this.shoving = false;
    if (this.game.heroHold === this._hold) this.game.heroHold = null;
    if (BUCKET1612 && !f.w71_seen) f.w71_seen = true;
    this.setBucket(f.w71_bucket ? 'floor' : f.w71_seen ? 'jam' : 'ladder');
    W.gate.rotation.y = f.w71_gate ? 0 : Math.PI / 2; W.gateCol.enabled = !!f.w71_gate;
    this.setBridge(f.w71_bridge ? 1 : 0);
    W.latch.rotation.x = f.w71_bridge ? 0 : -1.1;
    this.gateLevel = f.w71_gate ? 1 : 0;
    const B = this.boss, Lt = this.little;
    B.state = f.w71_boss ? 'gone' : f.w71_met ? 'guard' : 'lump'; B.x = WL.feed.x; B.z = WL.feed.z; B.a = Math.PI * 0.8; B.t = 0; B.cool = 1; B.pinT = 0;
    B.hp = TICK.hp; B.phase = 1; B.second = false; B.st.userData.clasp.rotation.x = 0; B.rig.parts.crystal.emissive.set('#30c8f0');
    this.clearMites(); this._bar = undefined; this.game.hud?.boss?.(null);
    B.st.visible = true; mountStrainer(B.st); B.rig.root.scale.setScalar(TICK.scale);
    B.st.userData.clasp.rotation.z = 0;
    this.loose?.removeFromParent(); this.loose = null;
    if (f.w71_boss) this.dropStrainer(true);
    Lt.rig.root.scale.setScalar(1); Lt.path = null;
    Lt.state = f.w71_boss ? 'gone' : f.w71_met ? 'wait' : 'nibble'; Lt.x = f.w71_met ? WL.crack.x - 0.9 : WL.little.x; Lt.z = f.w71_met ? WL.crack.z + 0.4 : WL.little.z;
    this.show();
    if (B.state !== 'gone') this.poseBoss(0, B.state === 'guard' ? 'walk' : 'idle', 0);   // (posed where it stands, at once)
    Lt.rig.root.position.set(Lt.x, 0, Lt.z); Lt.rig.root.rotation.y = Lt.a;
  }
  // the creatures are there only for the story's own visit (the opening film enters this room quietly: nothing of this)
  show() {
    const f = this.f, on = !!f.inWell && !f.prologueDone;
    this.boss.rig.root.visible = on && !f.w71_boss && this.boss.state !== 'gone';
    this.little.rig.root.visible = on && !f.w71_boss && this.little.state !== 'gone';
    if (this.loose) this.loose.visible = !!f.w71_boss;
    this.tBucket.done = !(on && f.w71_seen && !f.w71_bucket);
  }

  // ---------------------------------------------------------------- the bucket
  setBucket(where) {
    const b = this.parts.bucket; this.bucketAt = where;
    b.visible = true;
    if (where === 'ladder') { b.position.set(WL.bucket0.x, 0.2, WL.bucket0.z); b.rotation.set(0, 0.6, Math.PI / 2); }
    else if (where === 'jam') { b.position.set(WL.jam.x, WL.jam.y - 0.12, WL.jam.z); b.rotation.set(0.25, 0.3, 1.25); }
    else { b.position.set(WL.jam.x + 0.55, 0.2, WL.chB.z1 + 0.75); b.rotation.set(0, 2.2, Math.PI / 2); }
  }
  knockBucket() {
    const g = this.game, f = this.f;
    if (f.w71_bucket || !f.w71_seen) return;
    f.w71_bucket = true; this.tBucket.done = true;
    // (out of the blades in a hop, onto the floor south of the channel: the same clang as when it jammed)
    const b = this.parts.bucket;
    this.bucketFall = { t: 0, from: b.position.clone(), to: new THREE.Vector3(WL.jam.x + 0.55, 0.2, WL.chB.z1 + 0.75), r0: b.rotation.clone() };
    this.checkBridge(); g.save(false);
  }

  // ---------------------------------------------------------------- the gate
  interactables(consider, dist) {
    const f = this.f;
    if (!this.here() || f.w71_gate || !f.inWell) return;
    const s = WL.gate.stand, w = this.Wd(s.x, s.z);
    consider(dist(w.x, w.z), 1.25, { kind: 'w71_gate', label: 'p_dial' });
  }
  interact(it) {
    if (it.kind !== 'w71_gate') return false;
    const g = this.game, f = this.f, h = g.hero;
    if (f.w71_gate) return true;
    const p = this.Wd(WL.gate.x + 0.25, WL.gate.z + 0.45);
    handTo(h, touch(p.x, p.z, Math.PI, 'reach'), () => this.turnGate());
    return true;
  }
  turnGate() {
    const g = this.game, f = this.f;
    if (f.w71_gate) return;
    f.w71_gate = true; this.gateT = 0;
    g.audio.play('wheelJoint', this.Wd(WL.gate.x, WL.gate.z));
    this.checkBridge(); g.save(false);
  }
  // both done: the wheel turns and winds the bridge down (whichever came first)
  checkBridge() { const f = this.f; if (f.w71_gate && f.w71_bucket && !f.w71_bridge && this.lowerT == null) this.lowerT = 0; }
  setBridge(k) {
    const W = this.parts, CL = WL.cleft, BR = WL.bridge;
    this.bridgeK = k;
    W.bridge.rotation.z = (Math.PI / 2) * (1 - k);
    const down = k >= 1;
    W.deck.enabled = down; W.cleftMid.enabled = !down;
    // the chain: from the drum's top to the bridge's far end
    const len = CL.x1 - CL.x0 + 0.25, a = (Math.PI / 2) * (1 - k);
    const tip = new THREE.Vector3(CL.x0 + Math.cos(a) * len, BR.y + Math.sin(a) * len, BR.z), top = new THREE.Vector3(WL.drum.x, WL.drum.y + 0.4, WL.drum.z);
    const d = tip.clone().sub(top), L = d.length();
    W.chain.position.copy(top).addScaledVector(d, 0.5); W.chain.scale.set(1, L, 1);
    W.chain.quaternion.setFromUnitVectors(_up, d.normalize());
  }

  // ---------------------------------------------------------------- the strainer tick
  glance() {
    const g = this.game, B = this.boss;
    if (!B || B.state === 'gone') return;
    g.particles.burst(this.R.center.x + B.x, 1.2, this.R.center.z + B.z, '#ffd9a0', 8, 3);
    B.flinch = 0.25;
  }
  // the clasp struck while the current holds the rim: a third of its strength; it wrenches free, angrier (the next phase:
  // a quicker tell, a second charge, mites from the crack, the current holding it less long). The last blow opens it
  openClasp() {
    const g = this.game, B = this.boss;
    if (B.state !== 'pinned') return;
    B.hp = Math.max(0, (B.hp ?? TICK.hp) - 1); this.hits = (this.hits || 0) + 1;
    if (B.hp > 0) {
      B.state = 'wrench'; B.t = 0; this.tClasp.done = true;
      B.phase = TICK.hp - B.hp + 1;
      g.audio.play('clang', this.Wd(B.x, B.z)); g.audio.play('growl', this.Wd(B.x, B.z)); g.camRig.shake(0.25);
      g.particles.burst(this.R.center.x + WL.grate.x - 0.6, 1.3, this.R.center.z + WL.chC.z, '#ffcf8a', 12, 3.5);
      B.st.userData.clasp.rotation.x = -0.35 * (TICK.hp - B.hp);   // (bent further each time)
      B.rig.parts.crystal.emissive.set(B.phase >= 3 ? '#ff7a3a' : '#ffb04a');
      this.spawnMites(TICK.mites[B.phase - 1] - this.mitesAlive());
      // (HEARTS-243: life between the phases, popped up where he stands at the clasp, so none falls in the channel:
      //  game.phaseHearts, by the difficulty)
      g.phaseHearts?.('w71-heart-' + B.phase, g.hero.pos.x, g.hero.pos.y + 1.0, g.hero.pos.z, null);
      return;
    }
    B.state = 'freed'; B.t = 0; this.tClasp.done = true; this.tBody.done = true;
    g.audio.play('clunk', this.Wd(B.x, B.z)); g.camRig.shake(0.2);
    g.particles.burst(this.R.center.x + WL.grate.x - 0.6, 1.3, this.R.center.z + WL.chC.z, '#ffcf8a', 14, 3.5);
    this.dropStrainer(false);
  }
  // the small mites that join it (the well's old crystal mites, the game's own Mite: tell, lunge, beaten by the ball or a
  // blow) out of the crack, one after another. Not saved: a load or a retry starts the fight again without them
  mitesAlive() { return (this.mites || []).filter((m) => !m.e || m.e.alive).length; }
  spawnMites(n) {
    const g = this.game;
    this.mites ??= [];
    for (let i = 0; i < n; i++) {
      const p = this.Wd(WL.crack.x - 0.7 - (i % 2) * 0.5, WL.crack.z + 0.6 + i * 0.5);
      this.mites.push({ pending: 0.6 + i * 0.7, p, id: 'w71mite' + (this._mn = (this._mn || 0) + 1) });
    }
    void g;
  }
  mitesStep(dt) {
    const g = this.game;
    for (const m of this.mites || []) {
      if (m.e || (m.pending -= dt) > 0) continue;
      const e = createEnemy(g, { id: m.id, kind: 'mite', x: m.p.x, z: m.p.z, group: 'well71', hp: 2 });
      e.state = 'chase'; e.angle = Math.atan2(g.hero.pos.x - e.pos.x, g.hero.pos.z - e.pos.z); m.e = e;
      g.enemies.push(e);
      g.particles.burst(e.pos.x, 0.3, e.pos.z, '#bfae95', 10, 2); g.audio.play('alert', e.pos);
    }
  }
  clearMites() {
    const g = this.game;
    for (const m of this.mites || []) {
      const e = m.e; if (!e) continue;
      const i = g.enemies.indexOf(e); if (i >= 0) g.enemies.splice(i, 1);
      e.rig.root.removeFromParent(); e.shadow?.removeFromParent(); g.combatDir?.done?.(e);
    }
    this.mites = [];
  }
  // the boss bar (the game's own: hud.js boss, its name the tick's), only while the fight is on and the game in play
  bar() {
    const g = this.game, B = this.boss, f = this.f;
    const on = this.here() && g.state === 'play' && !g.trans && !!f.w71_bridge && !f.w71_boss && !!B && !['lump', 'stir', 'gone', 'leave'].includes(B.state);
    const v = on ? Math.max(0, (B.hp ?? TICK.hp) / TICK.hp) : null;
    if (v === this._bar) return;
    this._bar = v; g.hud.boss?.(v, 'w71_boss_name');
  }
  // the empty strainer stays against the grate
  dropStrainer(silent) {
    const B = this.boss, R = this.R;
    B.st.visible = false;
    if (!this.loose) {
      const s = strainerMesh(); s.scale.setScalar(TICK.scale * 0.88); R.group.add(s); this.loose = s;
      s.position.set(WL.grate.x - 0.2, 1.25, WL.chC.z); s.rotation.set(0.15, 0, Math.PI / 2 - 0.12);
      s.userData.clasp.rotation.z = -1.2;
    }
    this.loose.visible = true;
    if (!silent) this.game.audio.play('clang', this.Wd(WL.grate.x, WL.chC.z));
  }
  bossStep(dt) {
    const g = this.game, f = this.f, B = this.boss, h = g.hero, H = this.heroL(), pm = this.pump();
    if (!B || B.state === 'gone') return;
    if (!f.w71_bridge) { this.poseBoss(dt, 'idle', 0); return; }   // (a lump at its feeding place until the bridge is down)
    const D = g.combatDir?.diff || { windup: 1, cool: 1 };
    B.t += dt; B.cool = Math.max(0, B.cool - dt); B.flinch = Math.max(0, (B.flinch || 0) - dt);
    const dx = H.x - B.x, dz = H.z - B.z, d = Math.hypot(dx, dz), toHero = Math.atan2(dx, dz);
    const fromHome = Math.hypot(B.x - WL.feed.x, B.z - WL.feed.z), heroHome = Math.hypot(H.x - WL.feed.x, H.z - WL.feed.z);
    const inChan = (z) => z > WL.chC.z0 - 0.35 && z < WL.chC.z1 + 0.35 && B.x > WL.chC.x0 && B.x < WL.grate.x - 0.9;
    const turn = (want, rate) => { let q = want - B.a; q = Math.atan2(Math.sin(q), Math.cos(q)); B.a += Math.max(-rate * dt, Math.min(rate * dt, q)); };
    let sp = 0, anim = 'idle', dir = B.a;
    const crossed = H.x > WL.cleft.x1 - 0.2;
    switch (B.state) {
      case 'lump':
        // (it looks like a lump of crystal in a rusty bowl, until he steps off the bridge onto its side)
        if (crossed && !h.dead) { B.state = 'stir'; B.t = 0; this.little.state = 'scurry'; this.little.t = 0; }
        break;
      case 'stir': if (B.t > 1.6) { B.state = 'rise'; B.t = 0; g.audio.play('growl', this.Wd(B.x, B.z)); g.camRig.shake(0.15); } break;
      case 'rise':
        anim = 'windup'; turn(toHero, 2);
        if (B.t > 1.4) { B.state = 'guard'; B.t = 0; B.cool = 0.6; f.w71_met = true; }
        break;
      case 'guard':
        anim = 'walk'; turn(toHero, 3.2);
        if (h.dead) break;
        if (heroHome < TICK.see && B.cool <= 0 && Math.abs(Math.atan2(Math.sin(toHero - B.a), Math.cos(toHero - B.a))) < 0.35) { B.state = 'plant'; B.t = 0; g.audio.play('grind', this.Wd(B.x, B.z)); }
        else if (fromHome > 1.2 && heroHome > TICK.see + 1) { B.state = 'home'; B.t = 0; }
        break;
      case 'plant': {
        // the tell: front legs planted, the rim dragged back over the stone (a scrape, sparks), aim kept until aimLock
        anim = 'crouch';
        const T = (B.second ? TICK.tell2 : TICK.plant * TICK.tell[(B.phase || 1) - 1]) * D.windup;
        if (B.t < T * TICK.aimLock) { turn(toHero, 4); B.aim = B.a; B.len = Math.min(11, d + 2.2); }
        if (Math.random() < dt * 9) { const w = this.Wd(B.x - Math.sin(B.a) * 1.0, B.z - Math.cos(B.a) * 1.0); g.particles.burst(w.x, 0.15, w.z, '#ffd27a', 2, 2.2); }
        if (B.t > T) { B.state = 'charge'; B.t = 0; B.hit = false; B.run = 0; g.audio.play('swingHeavy', this.Wd(B.x, B.z)); }
        break; }
      case 'charge': {
        anim = 'lunge'; dir = B.aim; sp = TICK.speed;
        if (!B.hit && d < TICK.reach && !h.dead) { B.hit = true; h.damage(TICK.dmg, new THREE.Vector3(this.R.center.x + B.x, 0, this.R.center.z + B.z), true); }
        if (inChan(B.z) && pm.current >= TICK.sweepAt) { B.state = 'swept'; B.t = 0; g.audio.play('gurgle', this.Wd(B.x, B.z)); break; }
        if (B.run >= B.len || B.t > 2.2) {
          // (phases 2 and 3: it plants again at once for a second charge — its own tell, a little shorter)
          if (TICK.double[(B.phase || 1) - 1] && !B.second && !h.dead) { B.second = true; B.state = 'plant'; B.t = 0; g.audio.play('grind', this.Wd(B.x, B.z)); }
          else { B.second = false; B.state = 'recover'; B.t = 0; }
        }
        break; }
      case 'recover': anim = 'idle'; if (B.t > TICK.recover) { B.state = fromHome > 1.5 && d > 6 ? 'home' : 'guard'; B.t = 0; B.cool = TICK.cool * D.cool; } break;
      case 'home': {
        anim = 'walk'; dir = Math.atan2(WL.feed.x - B.x, WL.feed.z - B.z); sp = TICK.walk; turn(dir, 4);
        if (inChan(B.z) && pm.current >= TICK.sweepAt) { B.state = 'swept'; B.t = 0; g.audio.play('gurgle', this.Wd(B.x, B.z)); break; }
        if (fromHome < 0.4) { B.state = 'guard'; B.t = 0; }
        else if (heroHome < TICK.see - 2 && B.cool <= 0 && d < 7) { B.state = 'guard'; B.t = 0; }
        break; }
      case 'swept': {
        // the current takes the broad rim: down the channel to the grate, the rim pinned against its bars
        anim = 'walk'; turn(-Math.PI / 2, 5);
        const tx = WL.grate.x - TICK.pinX;
        B.x = Math.min(tx, B.x + TICK.swept * dt); B.z += (WL.chC.z - B.z) * Math.min(1, dt * 3);
        if (Math.random() < dt * 20) { const w = this.Wd(B.x, B.z); g.particles.burst(w.x, 0.2, w.z, '#d8f6ff', 2, 2.5); }
        if (B.x >= tx - 0.01) { B.state = 'pinned'; B.t = 0; B.pinT = 0; g.audio.play('clang', this.Wd(WL.grate.x, WL.chC.z)); g.camRig.shake(0.15); }
        break; }
      case 'pinned':
        // it keeps pushing against the water: the bent clasp on the rim, up against the bars, is in the open
        anim = 'walk'; B.pinT += dt; turn(-Math.PI / 2, 5);
        if (Math.random() < dt * 12) { const w = this.Wd(B.x + 0.6, B.z); g.particles.burst(w.x, 0.25, w.z, '#d8f6ff', 2, 2); }
        if (B.pinT > TICK.pinMinP[(B.phase || 1) - 1] && pm.current < TICK.pinCurP[(B.phase || 1) - 1]) { B.state = 'climb'; B.t = 0; g.audio.play('grind', this.Wd(B.x, B.z)); }
        break;
      case 'climb':
        // missed: it shoves free and out of the channel onto its own bank; the next pump comes soon (re-phased)
        anim = 'walk'; B.x -= dt * 0.8; B.z += (WL.chC.z0 - 0.9 - B.z) * Math.min(1, dt * 2.5); turn(Math.PI, 3);
        if (B.t > 1.2) { B.state = 'recover'; B.t = 0; this.rephase(4.0); }
        break;
      case 'wrench':
        // a blow on the clasp: it tears the rim off the bars and scrambles out onto its own bank, crystals flaring
        anim = 'windup'; B.x -= dt * 1.4; B.z += (WL.chC.z0 - 1.0 - B.z) * Math.min(1, dt * 3); turn(toHero, 3);
        if (B.t > 1.3) { B.state = 'recover'; B.t = 0; B.second = false; this.rephase(4.0); }
        break;
      case 'freed': {
        // out of the strainer: it backs off the grate, rears as if to charge, then turns and follows the little one
        anim = B.t < 0.9 ? 'walk' : B.t < 2.5 ? 'windup' : 'idle';
        if (B.t < 0.9) { B.x -= dt * 1.1; turn(toHero, 3); }
        else if (B.t < 2.5) { turn(toHero, 3); if (!B.reared) { B.reared = true; g.audio.play('growl', this.Wd(B.x, B.z)); } }
        else { B.state = 'leave'; B.t = 0; B.path = [{ x: B.x - 0.4, z: WL.chC.z0 - 1.3 }, { x: 3.4, z: -2.0 }, { x: 3.4, z: WL.crack.z + 0.3 }, { x: WL.crack.x + 0.2, z: WL.crack.z }]; this.little.state = 'leave'; this.little.t = 0;
          for (const m of this.mites || []) if (m.e?.alive) { const c = this.Wd(WL.crack.x - 0.3, WL.crack.z); Object.assign(m.e, { state: 'idle', home: c, wanderT: 0 }); m.e.def.wake = 1e9; } }
        break; }
      case 'leave': {
        const q = B.path[0];
        if (!q) { B.state = 'gone'; B.rig.root.visible = false; this.bossDone(); break; }
        anim = 'walk'; dir = Math.atan2(q.x - B.x, q.z - B.z); turn(dir, 4);
        const r = Math.hypot(q.x - B.x, q.z - B.z), step = Math.min(r, TICK.walk * dt);
        B.x += Math.sin(dir) * step; B.z += Math.cos(dir) * step;
        if (r < 0.15) B.path.shift();
        // (into the crack: it shrinks into the dark split as it goes)
        if (B.path.length === 1 && r < 1.2) B.rig.root.scale.setScalar(TICK.scale * Math.max(0.05, r / 1.2));
        break; }
    }
    // moving: through the room's physics (walls, the grate, the cleft); the charge counts the way it really went
    if (sp > 0) {
      const o = this.R.center, P = g.physics, pr = (this._probe ??= { pos: new THREE.Vector3(), radius: TICK.body, onGround: true, vy: 0 });
      pr.pos.set(o.x + B.x, 0, o.z + B.z);
      const x0 = pr.pos.x, z0 = pr.pos.z;
      P.move(pr, Math.sin(dir) * sp * dt, Math.cos(dir) * sp * dt);
      const moved = Math.hypot(pr.pos.x - x0, pr.pos.z - z0);
      B.x = pr.pos.x - o.x; B.z = pr.pos.z - o.z;
      if (B.state === 'charge') { B.run += moved; if (moved < sp * dt * 0.3 && B.t > 0.1) { B.state = 'recover'; B.t = 0; g.audio.play('thump', this.Wd(B.x, B.z)); g.camRig.shake(0.2); } }
    }
    // he cannot walk through it (solid while it is there)
    if (B.state !== 'leave' && B.state !== 'gone' && !h.dead) {
      const R0 = TICK.body + 0.4, ex = H.x - B.x, ez = H.z - B.z, e = Math.hypot(ex, ez);
      // (STUCK-SWEEP: in a pocket — the wall, a crystal plinth, the tick across its mouth — he pressed against the tick and
      //  could not get out until it charged. Pressing on it, hardly moving, for 0.4 s, he shoves it aside the way he walks,
      //  at a walk's pace, through its physics, for as long as he keeps walking into it; where it cannot go either, he
      //  squeezes past it, until clear of its body)
      const free = B.state !== 'pinned' && B.state !== 'swept';
      const pressing = free && h.wantsMove && (h.speed ?? 0) < 0.6 && e < R0 + 0.06;
      this.pressT = pressing ? (this.pressT || 0) + dt : 0;
      if (this.pressT > 0.4) this.shoving = true;
      if (this.shoving && !(free && h.wantsMove && e < R0 + 0.15)) this.shoving = false;
      if (this.shoving && e > 1e-3) {
        const o = this.R.center, pr = (this._probe ??= { pos: new THREE.Vector3(), radius: TICK.body, onGround: true, vy: 0 });
        pr.pos.set(o.x + B.x, 0, o.z + B.z);
        const x0 = pr.pos.x, z0 = pr.pos.z, step = 2.0 * dt;
        g.physics.move(pr, (-ex / e) * step, (-ez / e) * step);
        B.x = pr.pos.x - o.x; B.z = pr.pos.z - o.z;
        if (Math.hypot(pr.pos.x - x0, pr.pos.z - z0) < step * 0.3) this.squeeze = true;
      }
      if (this.squeeze && e > R0 + 0.2) this.squeeze = false;
      if (e < R0 && e > 1e-3 && !this.squeeze && !this.shoving) {
        const want = Math.min(R0 - e, 6 * dt + 0.02), hx = h.pos.x, hz = h.pos.z;
        g.physics.move(h, (ex / e) * want, (ez / e) * want);
        // STUCK-SWEEP (P234's second report, a new player wedged at the well's bottom "with a blue creature in a nest" until
        // he "clipped through"; docs/lba-maturity/STUCK-SWEEP.md): against a wall, a pillar or the riser the push could not
        // move him, and the tick, parked on him (guard, plant, recover), held him pinned there: 30 of 74 spots in the recess
        // and on the far bank, no way out over 1.2 m in 8 tries of 1 s. Now what the push could not do, the tick does:
        // it gives way by the rest, through the room's physics as its own moves (never into a wall). Held by the current at
        // the grate (swept, pinned) it cannot give way: then he is not pushed into the wall at all and walks off
        const left = want - Math.hypot(h.pos.x - hx, h.pos.z - hz);
        if (left > 0.005) {
          if (B.state === 'pinned' || B.state === 'swept') { h.pos.x = hx; h.pos.z = hz; }
          else {
            const o = this.R.center, pr = (this._probe ??= { pos: new THREE.Vector3(), radius: TICK.body, onGround: true, vy: 0 });
            pr.pos.set(o.x + B.x, 0, o.z + B.z);
            g.physics.move(pr, (-ex / e) * left, (-ez / e) * left);
            B.x = pr.pos.x - o.x; B.z = pr.pos.z - o.z;
          }
        }
      }
    }
    this.poseBoss(dt, anim, sp);
  }
  poseBoss(dt, anim, sp) {
    const B = this.boss, rig = B.rig, o = rig.root;
    rig.play(anim); rig.update(dt, B.state === 'pinned' ? 2.2 : sp > 0 ? Math.min(1.5, sp / 3) : B.state === 'guard' ? 0.25 : 0);
    const low = B.state === 'lump' || B.state === 'stir' ? 1 : B.state === 'rise' ? 1 - ease(B.t / 1.4) : 0;
    o.position.set(B.x, -0.55 * low + (B.state === 'pinned' ? Math.sin(B.t * 18) * 0.03 : 0), B.z);
    o.rotation.y = B.a + (B.flinch > 0 ? Math.sin(B.flinch * 40) * 0.08 : 0) + (B.state === 'stir' ? Math.sin(B.t * 11) * 0.05 : 0);
    // the tell: the rim dragged backward over the stone
    const drag = B.state === 'plant' ? ease(B.t / (TICK.plant * 0.5)) : 0;
    B.st.position.z = -0.12 - 0.12 * drag;
    // the ball's targets follow it (world): the body glances while it is loose; the clasp, up on the rim, once pinned
    const w = this.Wd(B.x, B.z), live = B.state !== 'gone' && B.state !== 'leave' && B.state !== 'freed' && this.f.w71_bridge;
    this.tBody.x = w.x; this.tBody.z = w.z; this.tBody.y = 0.9; this.tBody.done = !live || B.state === 'pinned' || B.state === 'swept';
    // (the clasp's own place on the rim, wherever the creature has it; a generous sphere round it)
    const c = B.st.userData.clasp; o.updateMatrixWorld(true); c.getWorldPosition(_cw);
    this.tClasp.x = _cw.x; this.tClasp.z = _cw.z; this.tClasp.y = _cw.y + 0.15; this.tClasp.done = B.state !== 'pinned';
    c.userData.glint ??= B.st.userData.glint;
    B.st.userData.glint.visible = B.state === 'pinned';
    if (B.state === 'pinned') { c.rotation.z = Math.sin(B.t * 7) * 0.08; B.st.userData.glint.material.opacity = 0.55 + 0.45 * Math.sin(B.t * 6); }
  }
  littleStep(dt) {
    const Lt = this.little, f = this.f;
    if (!Lt || Lt.state === 'gone') return;
    Lt.t += dt;
    let sp = 0, anim = 'idle', want = Lt.a;
    const go = (q, speed) => { const r = Math.hypot(q.x - Lt.x, q.z - Lt.z); want = Math.atan2(q.x - Lt.x, q.z - Lt.z); const s = Math.min(r, speed * dt); Lt.x += Math.sin(want) * s; Lt.z += Math.cos(want) * s; sp = speed; anim = 'walk'; return r; };
    if (Lt.state === 'nibble') { anim = 'idle'; Lt.a += Math.sin(Lt.t * 1.3) * dt * 0.6; }
    else if (Lt.state === 'scurry') {
      // out of the recess, past the lump, to the foot of the wall by the crack
      Lt.path ??= [{ x: 8.4, z: -2.4 }, { x: 5.6, z: -2.1 }, { x: 3.4, z: -2.3 }, { x: WL.crack.x - 0.9, z: WL.crack.z + 0.4 }];
      if (go(Lt.path[0], 3.6) < 0.12) Lt.path.shift();
      if (!Lt.path.length) { Lt.state = 'wait'; Lt.t = 0; }
    } else if (Lt.state === 'wait') { anim = 'idle'; want = Math.atan2(WL.feed.x - Lt.x, WL.feed.z - Lt.z); }
    else if (Lt.state === 'leave') {
      const r = go({ x: WL.crack.x + 0.25, z: WL.crack.z }, 1.6);
      Lt.rig.root.scale.setScalar(Math.max(0.05, Math.min(1, r / 0.9)));
      if (r < 0.1) { Lt.state = 'gone'; Lt.rig.root.visible = false; }
    }
    let q = want - Lt.a; q = Math.atan2(Math.sin(q), Math.cos(q)); Lt.a += Math.max(-8 * dt, Math.min(8 * dt, q));
    Lt.rig.play(anim); Lt.rig.update(dt, sp ? 1 : 0);
    Lt.rig.root.position.set(Lt.x, 0, Lt.z); Lt.rig.root.rotation.y = Lt.a;
    void f;
  }
  bossDone() {
    const g = this.game, f = this.f;
    f.w71_boss = true; f.w71_met = true;
    for (const m of this.mites || []) if (m.e?.alive) this.game.particles.burst(m.e.pos.x, 0.3, m.e.pos.z, '#bfae95', 8, 1.6);
    this.clearMites();
    this.show(); g.updateObjective(); g.save(false);
  }
  // on his death in the encounter: straight back to the far ledge before it, full health; the bridge stays down
  catchDeath(h) {
    const g = this.game, f = this.f;
    if (!this.here() || !f.w71_bridge || f.w71_boss || this.heroL().x < WL.cleft.x1 - 0.4 || this.retrying) return false;
    this.retrying = true;
    h.hp = 0; h.invuln = 99; g.audio.play('die');
    h.act('knockdown', 1.2, null, 0);
    g.startTransition(() => this.retry());
    return true;
  }
  retry() {
    const g = this.game, h = g.hero, B = this.boss, p = this.Wd(WL.landing.x, WL.landing.z);
    this.retrying = false;
    h.pos.set(p.x, g.physics.groundAt(p.x, p.z), p.z); h.angle = Math.PI / 2; h.vy = 0; h.onGround = true; h.vel?.set(0, 0); h.kb?.set(0, 0);
    h.hp = h.maxHp; h.invuln = 1.5; h.actT = 0; h.actCb = null; h.actNext = null; h.combat?.reset();
    g.ball?.reset?.();
    g.lastSafe = { x: p.x, z: p.z };
    Object.assign(B, { state: 'guard', x: WL.feed.x, z: WL.feed.z, a: Math.PI * 0.8, t: 0, cool: 1.5, pinT: 0, hit: false, hp: TICK.hp, phase: 1, second: false });
    B.st.userData.clasp.rotation.x = 0; B.rig.parts.crystal.emissive.set('#30c8f0');
    this.clearMites();
    this.rephase(3.0);
    g.hud.stats?.(h);
    this.retries = (this.retries || 0) + 1;
  }

  // ---------------------------------------------------------------- the throw at the recess: the ball pulls to the wall
  inRecess() { const H = this.heroL(), RC = WL.recess; return H.x > RC.x0 - 0.1 && H.z < RC.z1 + 0.6; }
  // a dark crystal struck: it wakes (the prologue's flash, toast and count); the third calls Sendell once the ball is back
  wakeNode(i) {
    const f = this.f, R = this.game.rooms.well, n = R?.nodes?.[i];
    if (!n || n.lit || f.sendellHeard) return;
    f.w71_nodes = (f.w71_nodes || 0) | (1 << i);
    this.ch.lightNode(n);
    if (R.nodes.every((m) => m.lit)) { f.pr_growth = true; f.pr_pool = true; this.callSendell(); }
    else this.game.save(false);
  }
  // the third awake: Sendell's call 1.3 s on (in play). CH1-291: only while he is still down here (out of the well, the
  // call waits for him: update arms it again)
  callSendell() {
    const f = this.f;
    this.ch.pending = { t: 1.3, fn: () => { if (!f.sendellHeard && (CH1291_OLD || this.here())) this.ch.startSendell(); } };
  }
  throwHook() {
    const f = this.f;
    if (!WELL_NODES_OLD) return false;
    if (!this.here() || !f.w71_boss || f.sendellHeard || !this.inRecess()) return false;
    f.pr_growth = true; f.pr_pool = true;   // (the journal's pump line, as the old well always set it before Sendell)
    this.ch.startSendell();
    return true;
  }

  // ---------------------------------------------------------------- NODE-308: a throw in the recess that woke nothing
  aimStep() {
    const g = this.game, f = this.f, B = g.ball, R = this.R;
    const A = (this._aim ||= { was: B.state, on: false, lit: 0, misses: 0, told: -1e9 });
    const dark = R.nodes?.filter((n) => !n.lit) || [], lit = (R.nodes?.length || 0) - dark.length;
    if (!f.w71_boss || f.sendellHeard || !dark.length || !this.inRecess()) { A.on = false; A.misses = 0; A.was = B.state; return; }
    if (A.was !== 'fly' && B.state === 'fly') { A.on = true; A.lit = lit; }   // (a throw from here: what was awake as it left)
    if (lit > A.lit) { A.misses = 0; A.lit = lit; }
    if (A.on && B.state === 'idle') {
      A.on = false;
      if (lit === A.lit) {
        A.misses++;
        for (const n of dark) g.particles.burst(n.x, n.y + 0.25, n.z, '#7fefff', 5, 0.7);
        if (A.misses >= 2 && g.state === 'play' && g.time - A.told > 25) { A.told = g.time; A.misses = 0; g.hud.toast('w71_aim_hint', { ball: g.hud.kref('ball') }); }
      }
    }
    A.was = B.state;
  }

  // ---------------------------------------------------------------- TICK-302: the way, told again while she struggles
  tickHints(dt) {
    const g = this.game, f = this.f, B = this.boss, h = g.hero;
    const T = (this._tk ||= { t: 0, falls: 0, dead: false, pinTold: false });
    const fight = !!B && !!f.w71_bridge && !!f.w71_met && !f.w71_boss && !['lump', 'stir', 'gone', 'leave', 'freed'].includes(B.state);
    if (h.dead && !T.dead && fight) { T.falls++; T.t = 0; }
    T.dead = !!h.dead;
    if (!fight || !this.here() || g.state !== 'play' || g.trans || h.dead || this.ch.busy) return;
    // the current: no charge ended in the water for 30 s (12 s after a fall); then again a minute later if still none
    if (B.state === 'swept' || B.state === 'pinned') T.t = 0;
    else if ((T.t += dt) > (T.falls ? 12 : 30)) { T.t = -60; g.hud.toast('w71_hint_current', null, 7000); }
    // the clasp: pinned for 1.2 s and not struck (each time it is pinned, while she has not yet struck it twice)
    if (B.state !== 'pinned') T.pinTold = false;
    else if (!T.pinTold && B.pinT > 1.2 && (this.hits || 0) < 2) { T.pinTold = true; g.hud.toast('w71_hint_clasp', { ball: g.hud.kref('ball') }, 5000); }
  }

  // ---------------------------------------------------------------- melee at the tick: the metal turns it
  meleeHit(o) {
    const B = this.boss;
    if (!this.here() || !B || !this.f.w71_bridge || B.state === 'gone' || B.state === 'leave') return false;
    const w = this.Wd(B.x, B.z);
    if (o.hitSet.has(B) || !o.inArc(w.x, w.z, TICK.body + 0.3)) return false;
    o.hitSet.add(B);
    const g = this.game, h = g.hero;
    g.impact(w.x, 1.0, w.z, 'armor', 'blocked');
    const a = Math.atan2(h.pos.x - w.x, h.pos.z - w.z); h.kb?.set(Math.sin(a) * 5, Math.cos(a) * 5);
    B.flinch = 0.25;
    return true;
  }

  // ---------------------------------------------------------------- entering the room
  onEnter(first) {
    const f = this.f;
    if (!this.parts) return;
    if (first) f.w71_v = 1;
    this.applyFlags();
    this.rephase(first ? 6.5 : 3.0);   // (the first time: after his opening lines, the knocks)
    this.wasIn = null;
  }

  // ---------------------------------------------------------------- the clock and the story (play only)
  update(dt) {
    const g = this.game, f = this.f, h = g.hero;
    if (!this.here() || !f.inWell || f.prologueDone) return;
    // (a save from the old well, inside it: from the ladder's foot, the new way round)
    if (!f.w71_v) { f.w71_v = 1; const s = this.R.spawn; h.pos.set(s.x, g.physics.groundAt(s.x, s.z), s.z); h.angle = s.a ?? 0; this.applyFlags(); this.rephase(4); }
    const prev = this.pump();
    if (this.hold > 0) this.hold = Math.max(0, this.hold - dt); else this.t += dt;
    const pm = this.pump(), W = this.parts, H = this.heroL();
    // the three knocks, along the pipe (seen: the pipe jumps and dust puffs off it, one place after the other)
    if (pm.ph === 'knock') { const n = Math.min(3, Math.floor(pm.u / 0.5) + 1); while (this.knocked < n) { this.knock(this.knocked); this.knocked++; } }
    else this.knocked = 0;
    if (prev.ph !== 'pull' && pm.ph === 'pull') g.audio.play('gurgle', this.Wd(WL.wallA.x, WL.arch.z));
    if (prev.ph !== 'ret' && pm.ph === 'ret') { g.audio.play('waterRun', this.Wd(WL.wallA.x, WL.arch.z)); this.onReturn(); }
    // the arch: deep water stops him except at low water (never shut on him: the return lifts him out first)
    const archOpen = pm.level < 0.45, inArch = H.x > WL.wallA.x0 - 0.5 && H.x < WL.wallA.x1 + 0.5 && H.z > WL.arch.z0 - 0.5 && H.z < WL.arch.z1 + 0.5;
    W.archCol.enabled = !archOpen && !inArch && !this.lift;
    // the bucket's first ride: dragged under the arch on the first pull, jammed in the wheel (a clang beyond the arch)
    if (!f.w71_seen && !this.bucketRide && pm.ph === 'pull') this.bucketRide = { t: 0 };
    if (this.bucketRide) this.rideStep(dt);
    if (this.bucketFall) this.fallStep(dt);
    // the first look at the wash room once he is through
    if (f.w71_seen && !f.w71_wash && H.x > WL.wallA.x1 + 0.6 && H.x < WL.cleft.x0 && g.state === 'play') { f.w71_wash = true; if (!f.w71_bucket) this.ch.chain([['hero', 'w71_wheel']], () => g.save(false)); else g.save(false); }
    // the gate's swing, the wheel and the bridge
    this.worksStep(dt, pm);
    // across the bridge: the far ledge is the encounter's checkpoint (saved there, once)
    if (f.w71_bridge && !f.w71_boss && !f.w71_far && H.x > WL.cleft.x1 + 0.3) { f.w71_far = true; g.save(false); }
    this.bossStep(dt); this.littleStep(dt); this.mitesStep(dt);
    // (TICK-290, the user: the fight began with no reason given. As the tick first stands guard, once (its own flag, so a
    //  save already past its rise still hears it): why he must get by, and how — the current, then the ball. The tick
    //  waits a moment after the box)
    { const B = this.boss;
      if (B && B.state === 'guard' && f.w71_bridge && !f.w71_boss && !f.w71_tick && H.x > WL.cleft.x1 - 0.2 && !h.dead && g.state === 'play' && !g.trans) {
        f.w71_tick = true; B.cool = Math.max(B.cool, 0.6);
        this.ch.chain([['hero', 'w71_tick']], () => g.save(false));
      } }
    if (!TICK302_OLD) this.tickHints(dt);
    if (!NODE308_OLD && !WELL_NODES_OLD) this.aimStep();
    // after it has gone: the recess, the crystals leaning to the pipe while the pump draws, the ball
    for (const t2 of this.tNodes || []) t2.done = WELL_NODES_OLD || !f.w71_boss || !!f.sendellHeard || t2.node.lit;
    if (f.w71_boss && !f.sendellHeard) {
      if (this.inRecess() && !f.w71_recess && g.state === 'play') { f.w71_recess = true; this.ch.chain([['hero', 'pr_cave_2']], () => { if (pm.ph === 'rest' || pm.ph === 'knock') return; this.rephase(1.5); }); }
      if (g.ball.state !== 'idle' || h.combat?.throwing) this._ballT = g.time;
      const throwing = !NODE308_OLD && g.time - (this._ballT ?? -1e9) < 1.5;
      if (!f.w71_lean && H.x > 2.5 && pm.ph === 'low' && pm.u > T_LOW + 0.8 && g.state === 'play' && !throwing) { f.w71_lean = true; f.pr_growth = true; this.ch.chain([['hero', 'w71_lean']], () => { g.updateObjective(); g.save(false); }); }
      this.ch.nudge(dt, 'w71ball', this.inRecess(), 22, 'w71_nudge_ball', { ball: g.hud.kref('ball') });
      // CH1-291: the three awake and no call on its way (a save made in the second before it, loaded; a load clears the
      // chapter's pending call): it is made again, or the woken crystals stood with nothing left to strike
      if (!CH1291_OLD && !this.ch.pending && g.state === 'play' && this.R.nodes?.length && this.R.nodes.every((n) => n.lit)) this.callSendell();
    }
    if (pm.ph === 'low') { f.pr_pool = true; }
  }
  knock(i) {
    const g = this.game, W = this.parts, p = W.pipe.pts[i];
    g.audio.play('pipeKnock', p);
    g.particles.burst(p.x, p.y + 0.1, p.z + 0.15, '#bfae95', 6, 1.2);
    this.pipeShake = 0.25;
  }
  // the water comes back: anyone in the basin or the arch is lifted onto the ledge by the ladder (no harm), and the next
  // knocks come soon
  onReturn() {
    const g = this.game, f = this.f, H = this.heroL(), h = g.hero;
    const inBasin = H.x > WL.basin.x0 + 0.05 && H.x < WL.wallA.x1 + 0.45 && (H.x < WL.wallA.x0 || (H.z > WL.arch.z0 - 0.4 && H.z < WL.arch.z1 + 0.4));
    if (!inBasin || h.dead || g.state !== 'play' || this.lift) return;
    const to = this.Wd(WL.liftTo.x, WL.liftTo.z);
    this.lift = { t: 0, from: h.pos.clone(), to: new THREE.Vector3(to.x, WL.ledge.top, to.z) };
    g.audio.play('ballSplash', h.pos); g.particles.burst(h.pos.x, 0.4, h.pos.z, '#d8f6ff', 18, 3);
    this._hold ??= (dt2) => this.liftStep(dt2);
    h.combat?.reset(); h.actT = 0; h.vel?.set(0, 0);
    g.heroHold = this._hold;
  }
  liftStep(dt) {
    const g = this.game, h = g.hero, Lf = this.lift;
    if (!Lf || !this.here()) { if (g.heroHold === this._hold) g.heroHold = null; this.lift = null; return false; }
    Lf.t += dt;
    const k = ease(Lf.t / 1.3);
    h.pos.lerpVectors(Lf.from, Lf.to, k); h.pos.y = Lf.from.y + (Lf.to.y - Lf.from.y) * k + Math.sin(k * Math.PI) * 0.35;
    h.angle = Math.atan2(Lf.to.x - Lf.from.x, Lf.to.z - Lf.from.z) + Math.PI;
    h.vy = 0; h.onGround = false; h.vel?.set(0, 0);
    h.rig.play('fall'); h.rig.update(dt, 0); h.sync();
    if (Math.random() < dt * 14) g.particles.burst(h.pos.x, 0.35, h.pos.z, '#d8f6ff', 2, 1.6);
    if (Lf.t >= 1.3) {
      g.heroHold = null; this.lift = null; h.onGround = true; h.pos.y = g.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.5);
      this.lifts = (this.lifts || 0) + 1;
      this.rephase(2.2);   // (he can go again at once: the next knocks are close)
      if (!this.f.w71_lifted) { this.f.w71_lifted = true; this.ch.chain([['hero', 'w71_lifted']]); }
    }
    return true;
  }
  // the bucket's ride: along the basin under the arch and down the channel into the wheel's blades
  rideStep(dt) {
    const g = this.game, f = this.f, b = this.parts.bucket, Rd = this.bucketRide;
    Rd.t += dt;
    const path = (this._path ??= [[WL.bucket0.x, WL.bucket0.z], [-17.0, -0.6], [-16.0, -4.2], [WL.wallA.x, WL.arch.z], [-12.6, WL.chB.z], [WL.jam.x - 0.2, WL.jam.z]]);
    const T = 3.4, k = Math.min(1, Rd.t / T), s = k * (path.length - 1), i = Math.min(path.length - 2, Math.floor(s)), u = s - i;
    const [x0, z0] = path[i], [x1, z1] = path[i + 1];
    b.position.set(x0 + (x1 - x0) * u, 0.18 + Math.abs(Math.sin(Rd.t * 5)) * 0.05, z0 + (z1 - z0) * u);
    b.rotation.set(Math.sin(Rd.t * 3) * 0.3, Rd.t * 2.2, Math.PI / 2);
    if (k >= 1) {
      this.bucketRide = null; f.w71_seen = true; this.setBucket('jam'); this.show();
      g.audio.play('clang', this.Wd(WL.jam.x, WL.jam.z));
      // (a metallic knock beyond the arch; when the water is back and he is still by the ladder, his thought)
      this.pendingBucketLine = true;
      g.save(false);
    }
  }
  fallStep(dt) {
    const g = this.game, Fb = this.bucketFall, b = this.parts.bucket;
    Fb.t += dt;
    const k = Math.min(1, Fb.t / 0.55);
    b.position.lerpVectors(Fb.from, Fb.to, k); b.position.y += Math.sin(k * Math.PI) * 0.7;
    b.rotation.set(Fb.r0.x + k * 3, Fb.r0.y + k * 2, Fb.r0.z);
    if (k >= 1) { this.bucketFall = null; this.setBucket('floor'); g.audio.play('clang', this.Wd(WL.jam.x, WL.chB.z1 + 0.7)); g.particles.burst(this.R.center.x + b.position.x, 0.2, this.R.center.z + b.position.z, '#cfd8dc', 6, 1.4); }
  }
  worksStep(dt, pm) {
    const g = this.game, f = this.f, W = this.parts;
    if (this.gateT != null) {
      this.gateT += dt; const k = ease(this.gateT / 1.1);
      W.gate.rotation.y = (Math.PI / 2) * (1 - k);
      if (k >= 1) { this.gateT = null; W.gate.rotation.y = 0; W.gateCol.enabled = true; g.audio.play('thump', this.Wd(WL.gate.x, WL.gate.z)); }
    }
    this.gateLevel = Math.min(1, (this.gateLevel || 0) + (f.w71_gate && this.gateT == null ? dt / 1.6 : 0));
    // the wheel: still until the water reaches its blades; straining against the bucket; turning once it is free
    const water = this.gateLevel > 0.6, jammed = f.w71_seen && !f.w71_bucket, rate = 1.3 + 1.1 * pm.current;
    this.wheelA = this.wheelA || 0;
    if (water && !jammed) { this.wheelA += rate * dt; this.strain = 0; }
    else if (water && jammed) {
      this.strain = (this.strain || 0) + dt;
      W.wheel.rotation.z = -(Math.sin(this.strain * 9) * 0.05 + 0.04) * (0.6 + 0.4 * pm.current);
      W.bucket.position.y = WL.jam.y - 0.12 + Math.abs(Math.sin(this.strain * 23)) * 0.025;
      if ((this.rattleT = (this.rattleT || 0) - dt) <= 0) { this.rattleT = 1.1; g.audio.play('rattle', this.Wd(WL.jam.x, WL.jam.z)); }
    }
    if (!(water && jammed)) W.wheel.rotation.z = -this.wheelA;
    // the bridge winds down while the wheel turns (the shaft and the drum turn with it); the catch drops at the end
    if (this.lowerT != null) {
      this.lowerT += dt;
      const k = Math.min(1, this.lowerT / 4.2);
      this.setBridge(ease(k));
      W.shaft.rotation.x = this.wheelA * 1.6; W.drum.rotation.x = -this.lowerT * 2.2;
      W.pawl.rotation.x = Math.sin(this.lowerT * 25) * 0.15;
      if ((this.clackT = (this.clackT || 0) - dt) <= 0) { this.clackT = 0.3; g.audio.play('gearClack', this.Wd(WL.drum.x, WL.drum.z)); }
      if (k >= 1) {
        this.lowerT = null; f.w71_bridge = true; W.pawl.rotation.x = 0; W.latch.rotation.x = 0;
        g.audio.play('clunk', this.Wd(WL.cleft.x1, WL.bridge.z)); g.audio.play('catch', this.Wd(WL.cleft.x1, WL.bridge.z)); g.camRig.shake(0.15);
        g.updateObjective(); g.save(false);
      }
    } else if (water && !jammed && !f.w71_bridge) this.checkBridge();
  }

  // ---------------------------------------------------------------- drawing from the clock (the room's updater, every state)
  draw(dt) {
    const W = this.parts, f = this.f;
    if (!W) return;
    this.bar();   // (shown in play during the fight, hidden in a talk, a pause, a menu or out of the room)
    const live = !!f.inWell && !f.prologueDone && this.here();
    const pm = live ? this.pump() : { ph: 'rest', level: 1, current: 0 };
    const A = W.water.A;
    A.mesh.position.y = 0.04 + 0.32 * pm.level; A.mesh.material.opacity = 0.18 + 0.6 * pm.level;   // (low: the wet floor shows)
    A.flow(dt, pm.ph === 'ret' ? -1.2 : 0.15 + 1.6 * pm.current);
    const gl = this.gateLevel || 0;
    W.water.B1.mesh.position.y = 0.07 + 0.28 * gl; W.water.B1.flow(dt, 0.6 + 1.2 * pm.current);
    W.water.B2.mesh.position.y = 0.07 - 0.04 * gl; W.water.B2.flow(dt, (0.6 + 1.2 * pm.current) * (1 - 0.7 * gl));
    W.water.spill.mesh.visible = gl > 0.3; W.water.spill.flow(dt, 0.8 + pm.current);
    W.water.sump.flow(dt, 0.5 + 1.5 * pm.current); W.water.fall.flow(dt, 1.6 + pm.current);
    W.water.C.flow(dt, 0.35 + 3.2 * pm.current);
    // the growth leans to the riser while the pump draws (eased, never a jump)
    this.lean = (this.lean || 0) + ((live ? pm.current : 0) - (this.lean || 0)) * Math.min(1, dt * 2.2);
    for (const c of W.growth) { c.g.rotation.set(Math.cos(c.ax) * 0.3 * this.lean, 0, -Math.sin(c.ax) * 0.3 * this.lean); }
    W.growthMat.emissiveIntensity = 0.45 + 0.6 * this.lean;
    // the knocking pipe's jump
    if (this.pipeShake > 0) { this.pipeShake = Math.max(0, this.pipeShake - dt); W.pipe.g.position.y = Math.sin(this.pipeShake * 90) * 0.02 * (this.pipeShake / 0.25); }
    if (this.pendingBucketLine && live && pm.ph === 'rest' && this.game.state === 'play') {
      this.pendingBucketLine = false;
      if (this.heroL().x < WL.wallA.x0) this.ch.chain([['hero', 'w71_bucket']]);
    }
  }
}
const _up = new THREE.Vector3(0, 1, 0);
