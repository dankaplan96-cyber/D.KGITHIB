// TEMPLE-163 (ORDER-163 phase 1; docs/lba-maturity/TEMPLE-163-brief.he.md, TEMPLE-163.md): "the last tour", chapter 4's
// way through the Temple of Bù from the first step in to the relief. The places: src/game/temple163.js. Not a chapter:
// the director (index.js) asks it beside the chapter in progress; dig.js hands it the temple's part of chapter 4
// (enemies, the objective, the star, the hint) while the switch is on. ?temple163=old: nothing here; dig.js as before.
//
// The way (each step its flag; a load puts everything where the flags say):
//   א the station: the cart's brake (t163_brake) rolls it to the stop and shows the switch's lever under its wheel
//     (t163_lever, carried); the ticket on its seat (t163_ticket, optional); Odo's lines in the upper hall (t163_odo)
//   ב the lever into the split's box (t163_fit): a ball on the plate throws the points to the main line for a few
//     seconds. The ride: from the station along the trench past the split stop; the points on the loop: round and back
//     to the split stop, where the cart waits (aim, roll on, or get off); on the main line: under the fallen lintel
//     (duck) and down the trestle to the far platform on the east floor (t163_ride). The Project's ladder from the east
//     floor up to the landing (t163_ladder). A call post on each platform brings the cart (f.t163_cart: where it stands)
//   ג the route board's ticket, turned a quarter at a time, shows a wheel, a jar and an arch in a row (t163_read); the
//     service door in the arch behind the jar (t163_door; it can be found and opened without the board)
//   ד the catacombs (bu_cata): a stone falls (t163_cata), two crystal mites hear the planks and the bell; the Project's
//     ladder up to the hatch on the east floor, unbolted from below (t163_short)
//   ה the tour's old last room (bu_old; t163_room): "I remember this room." (t163_rem); Ilka's lens on its mount turned
//     to the cracked wall (t163_demo; "That's new."), then taken: the Resonance Lens (hero.arms.rlens: the inventory is
//     the truth); the fallen shelf (t163_shelf)
//   ו the snakes' court: the stone guardian charges at noise; it broke the first buttress (t163_guardA), the second
//     (t163_guardB: the chime on it, or him in front of it); the ball on the clamp's latch frees it (t163_guard): it goes
//     to hold up the cracked arch, and the court's way north opens
//   ז Ilka's model by the relief: its lever closes the vents (the drill as it is), then opens them again; "It's still
//     shaking." (t163_model), then dig.js readCarving() as ever: c4_carving, Dallan, c4_done, the next chapter
// Old saves: before c4_seals3 nothing changes; inside the temple from before, the walk starts at the station; between
// c4_carving and c4_done the relief plays Dallan's end (dig.js endTalk); after c4_done everything stands open (the
// ladder down, the doors, the guardian holding the arch) and the lens still lies on its mount.
import { t } from '../i18n.js';
import { ChapterBase } from './base.js';
import { TEMPLE163, P163, paintBoard, OLD_SIGNS } from '../temple163.js';
import { cellWorld, TLEVER, NOLENS } from '../temple161plan.js';
import { openCloseup } from '../closeup613.js';
import { glowSprite } from '../interiors.js';
import '../text/temple163.js';
import { CLEAR4B } from '../clear4.js';   // (CLEAR-4b, ?clear4b=old: steps 27-28 say where and what; the star on the ticket's frame)
import '../text/clear4.js';
import { Side163 } from './temple163b.js';   // (TEMPLE-163 phase 2: the secrets and return visits; ?temple163b=old: none)
import { TempleHalls } from './templehalls2212.js';
import { HEROACT } from '../tools.js';
import * as THREE from 'three';

import { GUARDIAN, Guardian2312 } from './guardian2312.js';   // (GUARDIAN-2312, ?guardian=old: the guardian's walk and his fight)

const ROOMS = ['butemple', 'bu_cata', 'bu_old'];
const CART = { v: 3.2, vDown: 3.8, acc: 2.2, brake: 2.6, mainT: 6.0, bumpT: 1.2, bumpV: 0.9, boardT: 0.5, alightT: 0.45 };
const PULSE = { every: 16, beats: [0, 0.45, 0.9] };
// (FIX-163: the guardian half as big again, temple163.js GUARD_S: its reach, its nose ahead of it, the noise's spot off a
//  buttress's face and the body it keeps while holding the arch (r: kneeling and charging; rHold: under the arch, the
//  way west of it clear))
const GUARD = { hear: 9, tell: 1.2, charge: 7, back: 1.6, cool: 4, hitR: 1.45, nose: 0.75, breakR: 2.3, off: 1.3, r: 0.85, rHold: 0.6 };
const LENS = { reach: 10, keep: 12 };
// the ticket's three holes over the board (board pixels from its middle, 512 × 384), turned the right way (quarter 0)
const HOLES = [[-128, 46], [0, -38], [128, 46]];
const rot = ([x, y], q) => { for (let i = 0; i < q; i++) [x, y] = [-y, x]; return [x, y]; };
const sm = (k) => k * k * (3 - 2 * k);

export class Temple163 extends ChapterBase {
  get on() { return TEMPLE163; }
  get side() { return (this._side ??= new Side163(this)); }
  get halls() { return (this._halls ??= new TempleHalls(this)); }   // (TEMPLEHALLS-2212: the lower hall's ball run, the stair's maps)
  get dig() { return this.story.chapters.find((c) => c.key === 'dig'); }
  ix(key) { return this.story.chapters.findIndex((c) => c.key === key); }
  // chapter 4's temple part in hand: the temple open, the carving not yet read
  live(f = this.f) { return this.on && !!this.dig?.isCur(f) && !!f.c4_seals3 && !f.c4_carving; }
  // chapter 4 behind us: everything stands open
  past(f = this.f) { return this.on && this.story.indexOf(f) > this.ix('dig'); }
  R(id) { return this.game.regions?.built?.(id) || null; }
  get T() { return this.R('butemple')?.t163 || null; }
  get C() { return this.R('bu_cata')?.t163 || null; }
  get O() { return this.R('bu_old')?.t163 || null; }
  here(id) { return this.game.room?.id === id; }
  able() { const b = this.game.hero?.body; return !b || b === 'twinsen'; }
  key(a) { return this.game.hud?.key?.(a) ?? a; }

  // ================================================================ the world from the flags
  decorate() { this.apply(); }
  regionBuilt() { this.apply(); }
  applyFlags() { this.dropRide(); this.guard = null; this.model = null; this._q = []; this.mainT = 0; this.T?.split.setMain(false); this.apply(); }   // (a load: no beat left over from before it)
  apply() {
    if (!this.on) return;
    this.side.apply(); this.halls.apply();
    const f = this.f, past = this.past(), T = this.T, C = this.C, O = this.O, g = this.game;
    if (T && !T._wired) { T._wired = true; this.wire(); }
    if (C && !C._wired) { C._wired = true; this.wireCata(); }
    if (T) {
      const C0 = T.cart;
      if (!this.ride) {
        const at = f.t163_cart || (f.t163_brake || past ? 'S0' : 'cart0');
        this.cartAt(at);
      }
      C0.ticket.visible = !f.t163_ticket;
      T.leverLying.visible = !f.t163_brake ? true : !f.t163_lever && !f.t163_fit && !past;
      if (T.leverGlow) T.leverGlow.visible = !!f.t163_brake;   // (TEMPLELEVER-2212)
      T.split.setFitted(!!f.t163_fit || past);
      T.ladder.setOpen(!!f.t163_ladder || past);
      T.service.setOpen(!!f.t163_door || past);
      T.hatch.setOpen(!!f.t163_short || past);
      T.frame.set(f.t163_read || past ? 0 : (f.t163_q ?? 1));
      const A = !!f.t163_guardA || past, B = !!f.t163_guardB || past, free = !!f.t163_guard || past;
      T.arena.A.setBroken(A); T.arena.B.setBroken(B); if (GUARDIAN) T.arena.B.setHalf(!B && !!f.t163_guardB1);
      T.arena.latch.visible = B; T.arena.setOpen(free);
      T.archway.setOpen(free);
      if (!this.guard) this.guardPose(free ? 'hold' : 'kneel');
    }
    if (C) C.ladder.setOpen(!!f.t163_short || past);
    if (O) { O.mount.setTaken(!NOLENS && !!g.hero?.arms?.rlens); O.mount.setDemo(!!f.t163_demo); O.shelf.setMoved(!!f.t163_shelf); }
  }
  // the ball's marks: their tests and what they do
  wire() {
    const T = this.T, me = this, f = () => this.f;
    T.plateTarget.onHit = () => me.plate();
    Object.defineProperty(T.plateTarget, 'done', { get: () => !me.on || (!me.live() && !me.past()) || !me.able(), configurable: true });
    T.latchTarget.onHit = () => me.latch();
    Object.defineProperty(T.latchTarget, 'done', { get: () => !me.live() || !f().t163_guardA || !f().t163_guardB || !!f().t163_guard, configurable: true });
    // the chime on the second buttress: its noise brings the guardian
    const B = T.arena.B;
    T.chimeTarget = { x: B.x - 0.2, z: B.z, y: B.y + 4.45, r: 0.6, material: 'machine', result: 'switch', t163: 'chime', onHit: () => me.noise({ x: B.x - GUARD.off, z: B.z }, 'chime') };
    Object.defineProperty(T.chimeTarget, 'done', { get: () => !me.live() || !!f().t163_guardB || !f().t163_guardA, configurable: true });
    this.R('butemple').ballTargets.push(T.chimeTarget);
  }
  wireCata() {
    const C = this.C;
    C.bellTarget.onHit = () => this.cataBell();
    Object.defineProperty(C.bellTarget, 'done', { get: () => !this.live() && !this.side.bellOpen(), configurable: true });   // (phase 2: rung for the knocks while Vera is shut in)
  }

  // ================================================================ the cart
  // where it stands: 'cart0' (braked, its wheel on the lever), 'S0', 'SS', 'FP'
  stopOf(at) {
    const T = this.T, Rt = T.routes;
    if (at === 'cart0') return { route: 'spur', s: this.sAt(Rt.spur, P163.cart0) };
    if (at === 'S0') return { route: 'spur', s: 0 };
    if (at === 'SS') return { route: 'spur', s: this.sAt(Rt.spur, P163.SS) };
    return { route: 'main', s: Rt.main[Rt.main.length - 1].s };
  }
  // the distance along a route nearest a cell
  sAt(pts, c) {
    const T = this.T, W = cellWorld('butemple', c[0], c[1]), cx = W.x - T.cx, cz = W.z - T.cz;
    let bd = 1e9, s = 0;
    for (const p of pts) { const d = Math.hypot(p.x - cx, p.z - cz); if (d < bd) { bd = d; s = p.s; } }
    return s;
  }
  // a point along a route (local), its heading and slope
  along(name, s) {
    const pts = this.T.routes[name], L = pts[pts.length - 1].s;
    s = Math.max(0, Math.min(L, s));
    let i = 1; while (i < pts.length - 1 && pts[i].s < s) i++;
    const a = pts[i - 1], b = pts[i], k = b.s > a.s ? (s - a.s) / (b.s - a.s) : 0;
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k, yaw: Math.atan2(b.x - a.x, b.z - a.z), pitch: -Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z)) };
  }
  len(name) { const p = this.T.routes[name]; return p[p.length - 1].s; }
  cartAt(at) {
    const T = this.T; if (!T) return;
    const st = this.stopOf(at), p = this.along(st.route, st.s);
    this.cart = { route: st.route, s: st.s, dir: 1, v: 0, at, plan: null, x: p.x, y: p.y, z: p.z, yaw: p.yaw };
    this.placeCart(p, 1);
  }
  placeCart(p, dir) {
    // (the cart keeps its nose along the line's way out; run back, it rolls backward, and he sits the other way round)
    const T = this.T, yaw = p.yaw;
    T.cart.set(p.x, p.y, p.z, yaw, p.pitch);
    T.cart.moveCol(p.x, p.z, p.y, yaw);
    Object.assign(this.cart, { x: p.x, y: p.y, z: p.z, yaw, face: dir < 0 ? yaw + Math.PI : yaw, wx: T.cx + p.x, wz: T.cz + p.z });
  }
  // a run: [{ route, to, dir }…] and the stop it ends at
  plan(from, to) {
    const L = (n) => this.len(n), sSS = this.stopOf('SS').s, out = [];
    const east = (s0) => { out.push({ route: 'spur', from: s0, to: L('spur') }); out.push({ split: true }); };
    if (from === 'S0' && to === 'go') east(0);
    else if (from === 'SS' && to === 'go') east(sSS);
    else if (from === 'FP' && (to === 'go' || to === 'S0')) { out.push({ route: 'main', from: L('main'), to: 0 }); out.push({ route: 'spur', from: L('spur'), to: 0, stop: 'S0' }); }
    else if (to === 'S0') out.push({ route: 'spur', from: from === 'SS' ? sSS : 0, to: 0, stop: 'S0' });
    else if (to === 'FP') { out.push({ route: 'spur', from: from === 'SS' ? sSS : 0, to: L('spur') }); out.push({ route: 'main', from: 0, to: L('main'), stop: 'FP' }); }
    return out;
  }
  // set it rolling: with him in it (ride) or empty (called)
  roll(to) {
    const c = this.cart; if (!c || c.plan) return;
    const from = c.at === 'cart0' ? 'S0' : c.at;
    c.plan = this.plan(from, to); c.leg = -1; c.at = null; this.nextLeg();
    this.game.audio.play('clunk', { x: c.wx, y: c.y, z: c.wz });
  }
  nextLeg() {
    const c = this.cart; c.leg++;
    let L = c.plan[c.leg];
    if (L?.split) {   // (at the points: the main line while they are thrown, the loop back to the split stop if not)
      const main = this.T.split.main || this._callMain;
      L = c.plan[c.leg] = main ? { route: 'main', from: 0, to: this.len('main'), stop: 'FP' } : { route: 'loop', from: 0, to: this.len('loop'), stop: 'SS' };
      if (!main && this.ride) this.ride.missed = (this.ride.missed || 0) + 1;
    }
    if (!L) return this.arrive();
    c.route = L.route; c.s = L.from; c.dir = L.to >= L.from ? 1 : -1; c.to = L.to; c.stop = L.stop || null;
  }
  arrive() {
    const c = this.cart, f = this.f, g = this.game, stop = c.stop || 'S0';
    c.plan = null; c.v = 0; c._callMain = false; this._callMain = false;
    if (c.route === 'loop') { c.route = 'spur'; c.s = this.stopOf('SS').s; }
    c.at = stop; f.t163_cart = stop;
    g.audio.play('clang', { x: c.wx, y: c.y, z: c.wz });
    this.ringCartBell(0.6);
    if (this.ride) {
      if (stop === 'SS') {   // (the split stop: he stays in, to aim; roll on or get off)
        this.ride.wait = true;
        if (!f.t163_ssTold) { f.t163_ssTold = true; g.hud.toast('t163_toast_ss', { k: this.key('interact'), b: this.key('action'), f: this.key('ball') }, 6500); }
      } else this.alight();
    }
    if (stop === 'FP' && !f.t163_ride) { f.t163_ride = true; this.afterAlight = () => this.chain([['hero', 't163_tw_far']], () => { g.updateObjective(); g.save(false); }); }
    g.updateObjective();
  }
  // per frame
  stepCart(dt) {
    const c = this.cart; if (!c?.plan) return;
    const T = this.T, L = Math.abs(c.to - c.s);
    let vmax = c.route === 'main' ? CART.vDown : CART.v;
    if (this.bumpT > 0) { this.bumpT -= dt; vmax = CART.bumpV; }
    const stopping = !!c.stop || (c.plan[c.leg + 1] == null);
    const want = stopping ? Math.min(vmax, Math.sqrt(2 * CART.brake * L) + 0.25) : vmax;
    c.v += Math.max(-CART.brake * dt * 2, Math.min(CART.acc * dt, want - c.v));
    const step = c.v * dt;
    if (step >= L) { c.s = c.to; const p = this.along(c.route, c.s); this.placeCart(p, c.dir); this.nextLeg(); return; }
    c.s += step * c.dir;
    const p = this.along(c.route, c.s);
    this.placeCart(p, c.dir);
    // the fallen lintel on the main line: duck, or bump it
    if (this.ride && c.route === 'main') {
      const lx = T.lintel.x, d = Math.abs(p.x - lx);
      if (d < 3.2 && !this.ride.ducked0 && !this.f.t163_duckTold) { this.f.t163_duckTold = true; this.game.hud.toast('t163_toast_duck', { k: this.key('action') }, 3200); }
      if (d < 0.5 && !this.ride.passed) {
        this.ride.passed = true;
        if (!this.ride.duck) this.bump();
      }
      if (d > 1.0) this.ride.passed = false;
    }
  }
  bump() {
    const g = this.game, c = this.cart;
    this.bumpT = CART.bumpT; c.v = CART.bumpV;
    g.audio.play('hitStone', { x: c.wx, y: c.y + 1.4, z: c.wz }); this.ringCartBell(1);
    g.particles.burst(c.wx, c.y + 1.5, c.wz, '#c8b89a', 10, 1.4);
    this.ride.bumps = (this.ride.bumps || 0) + 1;
  }

  // ---------------------------------------------------------------- riding (Game.heroHold, as ride106.js)
  board() {
    const g = this.game, h = g.hero, c = this.cart;
    if (this.ride || !c || c.plan || g.inFight?.()) return;
    const from = c.at === 'cart0' ? 'S0' : c.at;
    this.ride = { phase: 'board', t: 0, from: { x: h.pos.x, y: h.pos.y, z: h.pos.z }, stopFrom: from };
    const sp = this.safeOf(from);
    g.rideSafe = { room: 'butemple', x: sp.x, z: sp.z, by: 't163' };
    h.vel?.set(0, 0); h.vy = 0;
    this._hold ??= (dt, input) => this.hold(dt, input);
    g.heroHold = this._hold;
    this.T.cart.col.enabled = false;
    if (!this.f.t163_boarded) this.f.t163_boarded = true;
  }
  // the platform's floor beside each stop (a save during a ride loads there)
  safeOf(stop) {
    const W = (c) => cellWorld('butemple', c[0], c[1]);
    if (stop === 'FP') return W([P163.fdeck[0] - 0.5, P163.fdeck[1] + 0.2]);
    if (stop === 'SS') return W([P163.SS[0], 17.5]);
    return W([P163.deck[0], P163.deck[1]]);
  }
  alight() {
    const r = this.ride, c = this.cart; if (!r) return;
    const s = this.safeOf(c.at || 'S0');
    r.phase = 'alight'; r.t = 0; r.wait = false;
    r.from = { x: s.x, z: s.z, y: this.game.physics.groundAt(s.x, s.z, c.y + 2.5) };   // (where he steps down to)
  }
  release() {
    const g = this.game, h = g.hero, c = this.cart, P = g.physics, stop = c.at || 'S0';
    if (g.heroHold === this._hold) g.heroHold = null;
    this.ride = null;
    const s = this.safeOf(stop), y = P.groundAt(s.x, s.z, c.y + 2.5);
    h.pos.set(s.x, y, s.z); h.prevPos?.copy(h.pos);
    h.angle = Math.atan2(c.wx - s.x, c.wz - s.z); h.vel?.set(0, 0); h.vy = 0; h.onGround = true; h.speed = 0;
    h.rig.root.quaternion.identity(); h.rig.root.position.copy(h.pos); h.rig.root.rotation.set(0, h.angle, 0);
    h.rig.play('idle'); h.rig.noFidget = false; if (h.shadow) h.shadow.visible = true;
    h.sync?.();
    g.lastSafe = { x: s.x, z: s.z };
    if (g.rideSafe?.by === 't163') g.rideSafe = null;
    this.T.cart.col.enabled = true;
    const then = this.afterAlight; this.afterAlight = null;
    g.save(false);
    then?.();
  }
  dropRide() {
    const g = this.game, h = g.hero;
    if (g.heroHold && g.heroHold === this._hold) g.heroHold = null;
    if (this.ride && h) { h.rig.noFidget = false; h.rig.root.quaternion.identity(); h.rig.root.position.copy(h.pos); h.rig.root.rotation.set(0, h.angle, 0); if (h.shadow) h.shadow.visible = true; }
    this.ride = null; this.afterAlight = null;
    if (g.rideSafe?.by === 't163') g.rideSafe = null;
    if (this.T) this.T.cart.col.enabled = true;
  }
  hold(dt, input) {
    const g = this.game, h = g.hero, r = this.ride, c = this.cart;
    if (!r || !this.here('butemple') || h.dead || !c) { this.dropRide(); return false; }
    r.t += dt;
    if (r.phase === 'board') { if (r.t >= CART.boardT) { r.phase = 'ride'; if (r.stopFrom !== 'SS') this.roll('go'); else r.wait = true; } }
    else if (r.phase === 'alight') { if (r.t >= CART.alightT) { this.release(); return true; } }
    else {
      r.duck = input.down('action') && !r.wait;
      if (r.wait) {   // (stopped at the split stop: roll on, or get off)
        if (input.pressed('interact')) { r.wait = false; this.cart.at = 'SS'; this.roll('go'); }
        else if (input.pressed('action')) { this.cart.at = 'SS'; this.alight(); }
      }
      // the ball from the seat: Twinsen faces the way the cart runs; the aim's lock and the soft aim as on foot
      h.combat?.update(dt, input, { x: 0, z: 0 }, { blocked: false });
    }
    // Twinsen's own place: the cart's middle (the camera, a save and the objective see him there)
    h.prevPos?.copy(h.pos);
    h.pos.set(c.wx, c.y, c.wz); h.angle = c.face ?? c.yaw;
    h.vel?.set(Math.sin(h.angle) * c.v, Math.cos(h.angle) * c.v); h.vy = 0; h.onGround = true; h.speed = c.v;
    this.seat(dt);
    return true;
  }
  seat(dt) {
    const h = this.game.hero, r = this.ride, c = this.cart;
    h.rig.noFidget = true; h.rig.plantFrame = false;
    if (h.shadow) h.shadow.visible = false;
    const duck = r.phase === 'ride' && r.duck;
    h.rig.play(duck ? 'hide' : 'sit'); h.rig.update(dt, 0);
    const back = -0.2, sx = c.wx + Math.sin(c.yaw) * back, sz = c.wz + Math.cos(c.yaw) * back, sy = c.y + (duck ? 0.35 : 0.62), face = c.face ?? c.yaw;
    let k = 1;
    if (r.phase === 'board') k = sm(Math.min(1, r.t / CART.boardT));
    else if (r.phase === 'alight') k = 1 - sm(Math.min(1, r.t / CART.alightT));
    const f = r.from || h.pos;
    h.rig.root.position.set(f.x + (sx - f.x) * k, f.y + (sy - f.y) * k + Math.sin(k * Math.PI) * 0.35, f.z + (sz - f.z) * k);
    h.rig.root.rotation.set(0, face, 0);
  }
  ringCartBell(k = 1) { const T = this.T; if (!T) return; this._cb = Math.max(this._cb || 0, k); }

  // the plate struck (on foot or from the seat): the points to the main line for a few seconds, the arrow over, a click
  plate() {
    const g = this.game, f = this.f, T = this.T, P = T.plateTarget;
    g.audio.play('clang', { x: P.x, y: P.y, z: P.z });
    if (!f.t163_fit) {
      if (!f.t163_plateNo) { f.t163_plateNo = true; this.chain([['hero', 't163_tw_plate_no']], () => g.save(false)); }
      return;
    }
    T.split.setMain(true); this.mainT = CART.mainT;
    g.audio.play('lever', { x: T.split.box.x, y: P.y - 1.5, z: T.split.box.z }); g.audio.play('tClick');
    if (!f.t163_plate) { f.t163_plate = true; g.updateObjective(); }
    // (from the split stop, struck: the cart rolls on by itself — he sees the points go over)
    if (this.ride?.wait) { this.ride.wait = false; this.cart.at = 'SS'; this.later(0.3, () => { if (this.ride && !this.cart.plan) this.roll('go'); }); }
  }

  // ================================================================ the guardian (ו)
  guardPose(pose) {
    const G = this.T?.guardian; if (!G) return;
    this.guard ??= { st: pose === 'hold' ? 'hold' : 'kneel', t: 0, x: 0, z: 0, yaw: 0 };
    const T = this.T, post = pose === 'hold' ? T.arena.hold : T.arena.post;
    Object.assign(this.guard, { st: pose, t: 0, x: post.x, z: post.z, yaw: pose === 'hold' ? Math.PI : Math.atan2(T.arena.pipe.x - post.x, T.arena.pipe.z - post.z) });
    this.poseGuard(0);
  }
  get fight() { return (this._fight ??= new Guardian2312(this)); }
  poseGuard(dt) {
    if (GUARDIAN) return this.fight.pose(dt);
    const G = this.T.guardian, S = this.guard, T = this.T;
    G.root.position.set(S.x - T.cx, T.arena.y, S.z - T.cz);   // (the court's floor is flat round its rim)
    G.root.rotation.y = S.yaw;
    const cr = S.st === 'hold' ? GUARD.rHold : GUARD.r, rc = T.guardianCol.r !== cr;
    T.guardianCol.r = cr;
    if (rc || Math.hypot(T.guardianCol.x - S.x, T.guardianCol.z - S.z) > 0.01) T.moveGuardCol(S.x, S.z);
    void dt;
    const st = S.st, tt = this.game.time || 0;
    // the pose: kneeling (one knee down, hands to the crack), up and leaning (the tell, the charge), arms raised (holding)
    const kneel = st === 'kneel' ? 1 : st === 'return' ? 0.3 : 0;
    G.hips.position.y = 1.0 - kneel * 0.45;
    G.legs[0].rotation.x = -kneel * 1.2; G.legs[1].rotation.x = kneel * 0.4;
    G.torso.rotation.x = st === 'charge' ? 0.45 : st === 'tell' ? 0.25 : kneel * 0.5;
    const up = st === 'hold' ? -2.45 : st === 'tell' ? -1.2 : st === 'charge' ? -0.4 : kneel * -0.9;   // (holding: forward and up, its fists under the lintel)
    G.arms[0].rotation.x = up; G.arms[1].rotation.x = up;
    if (st === 'charge') { G.legs[0].rotation.x = Math.sin(tt * 14) * 0.6; G.legs[1].rotation.x = -Math.sin(tt * 14) * 0.6; }
    if (st === 'stun') G.head.rotation.z = Math.sin(tt * 9) * 0.15; else G.head.rotation.z = 0;
    const lit = Math.max(this._glow || 0, st === 'tell' || st === 'charge' ? 1 : st === 'hold' ? 0.5 : 0);   // (holding: straining, half lit)
    G.glow.emissiveIntensity = 0.45 + lit * 2.4;
  }
  // a noise in the court (his steps, the chime, a stone): the guardian turns to it
  noise(p, why) {
    if (GUARDIAN) return this.fight.noise(p, why);
    const S = this.guard, f = this.f;
    if (!this.live() || !S || f.t163_guard || !(S.st === 'kneel' || S.st === 'return')) return false;
    if (why === 'chime') { { const B = this.T.arena.B; this.game.audio.play('tRing', { x: B.x - 0.2, y: this.T.arena.y + 4.45, z: B.z }); } this._ch = 1.4; }
    if (Math.hypot(p.x - S.x, p.z - S.z) > GUARD.hear + 3 && why === 'step') return false;
    S.st = 'tell'; S.t = 0; S.to = { x: p.x, z: p.z }; S.why = why;
    this.game.audio.play('rumble', { x: S.x, y: this.T.arena.y + 1, z: S.z });
    return true;
  }
  stepGuard(dt) {
    const g = this.game, S = this.guard, T = this.T, f = this.f, h = g.hero; if (!S || !T) return;
    if (GUARDIAN) return this.fight.step(dt);
    S.t += dt; this._glow = Math.max(0, (this._glow || 0) - dt * 1.5);
    const inCourt = this.here('butemple') && this.zone() === 'court';
    // his steps, when he is not careful (Discreet is careful)
    if (inCourt && S.st === 'kneel' && this.live() && !f.t163_guard && f.t163_guardA) {
      const d = Math.hypot(h.pos.x - S.x, h.pos.z - S.z);
      if (d < GUARD.hear && h.behaviour !== 'discreet' && (h.speed || 0) > 1.2 && S.t > 1.5) this.noise({ x: h.pos.x, z: h.pos.z }, 'step');
    }
    // the first time he is in the court: a stone falls by the first buttress, and it goes for the noise
    if (inCourt && this.live() && !f.t163_guardA && S.st === 'kneel') {
      this._courtT = (this._courtT || 0) + dt;
      if (this._courtT > 1.4) { const A = T.arena.A; g.particles.burst(A.x - 0.6, A.y + 3.5, A.z, '#c8b89a', 18, 1.6); g.audio.play('hitStone', { x: A.x, y: A.y + 1, z: A.z }); this.noise({ x: A.x - GUARD.off, z: A.z }, 'stone'); this._courtT = -99; }
    }
    if (S.st === 'tell') {
      S.yaw = this.turn(S.yaw, Math.atan2(S.to.x - S.x, S.to.z - S.z), 6, dt);
      if (S.t > GUARD.tell) { S.st = 'charge'; S.t = 0; T.guardianCol.enabled = false; g.audio.play('whoosh', { x: S.x, y: T.arena.y + 1, z: S.z }); }
    } else if (S.st === 'charge') {
      const dx = S.to.x - S.x, dz = S.to.z - S.z, d = Math.hypot(dx, dz), step = GUARD.charge * dt;
      S.yaw = Math.atan2(dx, dz);
      const nx = S.x + (dx / (d || 1)) * Math.min(step, d), nz = S.z + (dz / (d || 1)) * Math.min(step, d);
      const blocked = g.physics.blockedAt(nx + Math.sin(S.yaw) * GUARD.nose, nz + Math.cos(S.yaw) * GUARD.nose, T.arena.y, 0.35);
      if (!blocked) { S.x = nx; S.z = nz; }
      // him in the way: one blow, then a long pause (never twice in a row)
      if (Math.hypot(h.pos.x - S.x, h.pos.z - S.z) < GUARD.hitR && !h.dead && Math.abs(h.pos.y - T.arena.y) < 1.5) {
        h.damage(2, { x: S.x, y: T.arena.y, z: S.z }); S.st = 'stun'; S.t = -GUARD.cool + 1.5;
      } else if (blocked || d < 0.2 || S.t > 2.5) this.hitWall();
    } else if (S.st === 'stun') {
      if (S.t > 1.5) { S.st = 'return'; S.t = 0; }
    } else if (S.st === 'return') {
      const p = T.arena.post, dx = p.x - S.x, dz = p.z - S.z, d = Math.hypot(dx, dz);
      if (d < 0.1) { S.st = 'kneel'; S.t = 0; S.yaw = Math.atan2(T.arena.pipe.x - S.x, T.arena.pipe.z - S.z); T.guardianCol.enabled = true; }
      else { S.yaw = this.turn(S.yaw, Math.atan2(dx, dz), 4, dt); const st = Math.min(d, GUARD.back * dt); S.x += (dx / d) * st; S.z += (dz / d) * st; }
    } else if (S.st === 'free') {
      const p = T.arena.hold, dx = p.x - S.x, dz = p.z - S.z, d = Math.hypot(dx, dz);
      T.guardianCol.enabled = false;
      if (d < 0.1) { S.st = 'hold'; S.yaw = Math.PI; T.archway.setOpen(true); g.audio.play('rumble'); g.camRig?.shake?.(0.1); T.guardianCol.enabled = true; this.afterFree?.(); this.afterFree = null; }
      else { S.yaw = this.turn(S.yaw, Math.atan2(dx, dz), 4, dt); const st = Math.min(d, GUARD.back * dt); S.x += (dx / d) * st; S.z += (dz / d) * st; }
    }
    this.poseGuard(dt);
  }
  turn(a, b, k, dt) { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * Math.min(1, k * dt); }
  // the charge stops: against a buttress, it breaks
  hitWall() {
    const g = this.game, S = this.guard, T = this.T, f = this.f;
    S.st = 'stun'; S.t = 0;
    g.audio.play('slam', { x: S.x, y: T.arena.y + 1, z: S.z }); g.camRig?.shake?.(0.15);
    g.particles.burst(S.x + Math.sin(S.yaw) * 0.8, T.arena.y + 1.6, S.z + Math.cos(S.yaw) * 0.8, '#c8b89a', 24, 2.4);
    for (const [k, B] of [['A', T.arena.A], ['B', T.arena.B]]) {
      if (B.isBroken || Math.hypot(B.x - S.x, B.z - S.z) > GUARD.breakR) continue;
      // (GUARDIAN-2312: the second takes two charges; the first cracks it)
      if (GUARDIAN && k === 'B' && !f.t163_guardB1) { f.t163_guardB1 = true; B.setHalf(true); g.audio.play('break', { x: B.x, y: B.y + 1, z: B.z }); g.updateObjective(); g.save(false); continue; }
      B.setBroken(true); g.audio.play('break', { x: B.x, y: B.y + 1, z: B.z });
      f['t163_guard' + k] = true;
      if (k === 'B') T.arena.latch.visible = true;
      const lines = k === 'A' ? [['hero', 't163_tw_guardA']] : [['hero', 't163_tw_guardB']];
      this.later(0.9, () => this.chain(lines, () => { g.updateObjective(); g.save(false); }));
    }
  }
  // the ball on the clamp's latch: the ring opens, the guardian is free; it goes to hold up the cracked arch
  latch() {
    const g = this.game, f = this.f, T = this.T, S = this.guard;
    if (f.t163_guard) return;
    f.t163_guard = true;
    T.arena.setOpen(true); g.audio.play('clunk'); g.audio.play('lever');
    if (S) { S.st = 'free'; S.t = 0; }
    this.afterFree = () => this.chain([['hero', 't163_tw_free']], () => { g.updateObjective(); g.save(false); });
    if (!S || !this.here('butemple')) { T.archway.setOpen(true); this.guardPose('hold'); this.afterFree(); this.afterFree = null; }
  }

  // ================================================================ the catacombs (ד)
  cataBell() {
    const g = this.game, C = this.C; if (!C) return;
    this._bell = 1.2; g.audio.play('tRing', { x: C.bell.x, y: C.bell.y, z: C.bell.z });
    this.hearAll({ x: C.bell.x, z: C.bell.z }, 14, 8);
    if (!this.f.t163_bellRung) { this.f.t163_bellRung = true; g.save(false); }
    this.side.onCataBell();
  }
  hearAll(p, r, t) { for (const e of this.game.enemies || []) if (/^t163m/.test(e.def?.id || '') && e.alive && e.present && Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < r) e.hear?.(p, t); }
  stepCata(dt) {
    const g = this.game, C = this.C, h = g.hero, f = this.f; if (!C || !this.here('bu_cata')) return;
    // the first steps in: a stone falls in the plank walk; the creature there turns to it
    if (!f.t163_cata && this.live()) {
      const into = h.pos.x > C.fall.x - 9;
      if (into) { f.t163_cata = true; const p = C.fall; g.particles.burst(p.x, p.y + 3.2, p.z, '#bfb2a0', 24, 1.8); g.audio.play('hitStone', { x: p.x, y: p.y, z: p.z }); this.hearAll(p, 14, 6); g.save(false); }
    }
    // the planks rock and knock under a careless step; the sand is quiet
    const B = C.plankBox, on = h.pos.x > B.x0 && h.pos.x < B.x1 && h.pos.z > B.z0 && h.pos.z < B.z1;
    if (on && h.behaviour !== 'discreet' && (h.speed || 0) > 1.0) {
      this._plank = (this._plank || 0) - dt;
      if (this._plank <= 0) {
        this._plank = 0.6; g.audio.play('hitWood', h.pos);
        const pl = C.planks.reduce((a, b) => (Math.hypot(b.x - h.pos.x, b.z - h.pos.z) < Math.hypot(a.x - h.pos.x, a.z - h.pos.z) ? b : a));
        pl.kick = 1;
        if (this.live()) this.hearAll({ x: h.pos.x, z: h.pos.z }, 9, 4);
      }
    }
    for (const pl of C.planks) if (pl.kick > 0) { pl.kick = Math.max(0, pl.kick - dt * 3); pl.g.rotation.z = Math.sin(pl.kick * 18) * 0.05 * pl.kick; }
    if (this._bell > 0) { this._bell = Math.max(0, this._bell - dt); C.bell.g.rotation.z = Math.sin(this._bell * 12) * 0.35 * this._bell; }
  }

  // ================================================================ the pulse of the drill (every few seconds, three kicks)
  stepPulse(dt) {
    const g = this.game, id = g.room?.id;
    if (!this.live() || !ROOMS.includes(id)) return;
    this._pt = (this._pt ?? 4) + dt;
    if (this._pt >= PULSE.every) this._pt -= PULSE.every;
    const beat = PULSE.beats.findIndex((b) => this._pl < b && this._pt >= b);
    this._pl = this._pt;
    if (beat < 0) return;
    this.beat(beat);
  }
  beat(n) {
    const g = this.game, id = g.room?.id, R = this.R(id), Q = R?.t163;
    if (!Q) return;
    if (!this.ride) g.camRig?.shake?.(n === 2 ? 0.05 : 0.025);   // (riding: no shake forced on the camera, the brief's §ב)
    // (dust from the arch nearest him, the room's own points: world places)
    if (n === 0 && Q.dust?.length) { const h = g.hero.pos, p = Q.dust.reduce((a, b) => (Math.hypot(b.x - h.x, b.z - h.z) < Math.hypot(a.x - h.x, a.z - h.z) ? b : a)); g.particles.burst(p.x, p.y, p.z, '#cbbd9c', 12, 0.9); }
    if (id === 'butemple') { this.ringCartBell(0.7); this._sb = 1; if (n === 0) g.audio.play('tRing', { x: g.hero.pos.x, y: g.hero.pos.y, z: g.hero.pos.z }); this._glow = 1; }
    if (id === 'bu_old') this._crack = 1;
  }
  stepBells(dt) {
    const T = this.T; if (!T) return;
    if (this._cb > 0) { this._cb = Math.max(0, this._cb - dt * 0.9); T.cart.bell.rotation.z = Math.sin(this._cb * 16) * 0.4 * this._cb; }
    if (this._sb > 0) { this._sb = Math.max(0, this._sb - dt * 0.7); T.stationBell.rotation.x = Math.sin(this._sb * 12) * 0.3 * this._sb; }
    if (this._ch > 0) { this._ch = Math.max(0, this._ch - dt); T.arena.B.chime.rotation.x = Math.sin(this._ch * 14) * 0.45 * this._ch; }
    if (this.mainT > 0 && (this.mainT -= dt) <= 0) { T.split.setMain(false); this.game.audio.play('tClick'); }
    const O = this.O;
    if (O) {
      const shown = (this._lensT > 0 && this.here('bu_old')) || this._demoT > 0 || (NOLENS && !!this.f.t163_demo);   // (NOLENS-2312: the stand keeps its light on the crack)
      this._crack = Math.max(0, (this._crack || 0) - dt * 1.6);
      // (CRACKGLOW-2312: eased in and out, and lit all the while the lens shows it, brighter at each kick)
      this._ckOn = GUARDIAN ? (this._ckOn || 0) + ((shown ? 1 : 0) - (this._ckOn || 0)) * Math.min(1, dt * 5) : shown ? 1 : 0;
      O.crack.pulse.material.opacity = GUARDIAN ? this._ckOn * (0.45 + 0.55 * this._crack) : shown ? 0.08 + 0.55 * this._crack : 0;
      if (this._demoT > 0) this._demoT -= dt;
    }
  }

  // ================================================================ the lens (ה, the tool: tools.js fire → lensFire)
  lensFire() {
    const g = this.game, h = g.hero, R = g.room, Q = R?.t163;
    g.audio.play('heal');
    this._lensT = LENS.keep;
    const fx = Math.sin(h.angle), fz = Math.cos(h.angle);
    let n = 0;
    for (const m of Q?.marks || []) {
      const dx = m.x - h.pos.x, dz = m.z - h.pos.z, d = Math.hypot(dx, dz);
      if (d > LENS.reach || (dx * fx + dz * fz) / (d || 1) < 0.2) continue;
      this.showMark(R, m); n++;
    }
    n += this.side.lens(R, h, fx, fz, (m) => this.showMark(R || { id: undefined }, m));   // (phase 2: the engraving; outside, the seal and the pipe)
    if (!n && !this.f.t163_lensNone) { this.f.t163_lensNone = true; g.hud.toast('t163_toast_lensnone'); }
    return true;
  }
  showMark(R, m) {
    const k = '_mk_' + m.id;
    let s = this[k];
    if (!s) {
      s = this[k] = new THREE.Group();
      const sp = glowSprite('#9fe8ff', 1.1, 0.9); s.add(sp);
      if (m.to) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 6, 1, true), new THREE.MeshBasicMaterial({ color: '#9fe8ff', transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })); const h = m.to.y - m.y; l.scale.y = h; l.position.set(m.to.x - m.x, h / 2, m.to.z - m.z); s.add(l); }
      this.game.scene.add(s);
    }
    s.position.set(m.x, m.y, m.z); s.visible = true; s.userData.t = LENS.keep; s.userData.room = R.id;
    (this._shown ||= new Set()).add(s);
  }
  stepMarks(dt) {
    if (this._lensT > 0) this._lensT -= dt;
    for (const s of this._shown || []) {
      s.userData.t -= dt;
      const on = s.userData.t > 0 && this.game.room?.id === s.userData.room;
      s.visible = on;
      if (on) s.children[0].material.opacity = 0.45 + 0.45 * Math.abs(Math.sin((this.game.time || 0) * 3));
    }
  }

  // ================================================================ the model (ז)
  stepModel(dt) {
    const T = this.T; if (!T) return;
    const M = T.model, m = (this.model ??= { k: 0, want: 0, spin: 1 });
    m.k += Math.max(-dt / 1.6, Math.min(dt / 3.0, m.want - m.k));
    const k = sm(Math.max(0, Math.min(1, m.k)));
    M.vents.forEach((v) => { v.scale.y = 1 + k * 2.5; v.position.y = 0.32 - k * 0.04; });
    m.spin = 1 - k;
    M.vanes.forEach((v, i) => { v.rotation.y += dt * (4 + i * 0.7) * m.spin; });
    M.crM.emissiveIntensity = 0.2 + k * 2.6;
    const fp = 0.3 + (this.f.t163_model || m.want === 0 && m.k > 0.02 || this.past() ? 1.2 * Math.abs(Math.sin((this.game.time || 0) * 2.4)) : 0) + k * 1.8;
    M.faultM.emissiveIntensity = fp;
    M.arm.rotation.z = 0.5 - 1.0 * (m.want ? 1 : 0);
    if (k > 0.3 && this.here('butemple') && Math.random() < dt * 6 * k) this.game.camRig?.shake?.(0.02 * k);
  }

  // ================================================================ where he is in the great temple
  zone() {
    const R = this.R('butemple'), h = this.game.hero; if (!R || !this.here('butemple')) return null;
    const i = (h.pos.x - R.t163.cx) / 0.8672 + R.t161.NI / 2, j = (h.pos.z - R.t163.cz) / 0.8672 + R.t161.NJ / 2;
    if (j >= 44.2 && i >= 29 && i <= 44) return 'court';
    if (i >= 38 && j >= 12.5 && j < 44.2 && h.pos.y < 3.5) return 'low';
    return 'hall';
  }

  // ================================================================ interaction
  interactables(consider, dist) {
    const g = this.game, f = this.f, h = g.hero;
    if (!this.on || !this.able() || g.state !== 'play') return;
    this.side.interactables(consider, dist);
    if (g.room?.id === 'butemple' && !this.ride && (this.live() || this.past())) this.halls.interactables((p, r, it) => { if (Math.abs(h.pos.y - p.y) < 1.2) consider(dist(p.x, p.z), r, { ...it, x: p.x, z: p.z }); });   // (TEMPLEHALLS-2212)
    const id = g.room?.id;
    if (this.ride) { return; }
    const live = this.live(), past = this.past(), open = live || past;
    if (id === 'butemple' && this.T && open) {
      const T = this.T, c = this.cart;
      const near = (p, r, it) => { if (p && Math.abs(h.pos.y - (p.y ?? h.pos.y)) < 1.6) consider(dist(p.x, p.z), r, { ...it, x: p.x, z: p.z }); };   // (x, z: he turns to it)
      // the cart: its brake; the ticket; get in
      if (c && !c.plan) {
        const cp = { x: c.wx, y: c.y, z: c.wz };
        if (c.at === 'cart0' && !f.t163_brake && live) near(cp, 1.9, { kind: 't163', what: 'brake', label: 't163_p_brake' });
        else if (c.at && c.at !== 'cart0') {
          if (!f.t163_ticket && c.at === 'S0') near(cp, 1.7, { kind: 't163', what: 'ticket', label: 't163_p_ticket' });
          if (!g.inFight()) near(cp, 1.9, { kind: 't163', what: 'board', label: 't163_p_board' });   // (not in a fight: board() would refuse)
        }
      }
      if (f.t163_brake && !f.t163_lever && !f.t163_fit && live) { const l = T.leverLying, wp = { x: T.cx + l.position.x, y: l.position.y, z: T.cz + l.position.z }; near(wp, 1.4, { kind: 't163', what: 'lever', label: 't163_p_lever' }); }
      if (!f.t163_fit && live) near({ ...T.split.box, y: h.pos.y }, 1.5, { kind: 't163', what: 'box', label: f.t163_lever ? 't163_p_fit' : 't163_p_look' });
      // the call posts
      for (const [k, p] of [['S0', P163.callS], ['FP', P163.callF]]) { const w = cellWorld('butemple', p[0], p[1]); if (c && !c.plan && c.at !== k && c.at !== 'cart0') near({ ...w, y: h.pos.y }, 1.3, { kind: 't163', what: 'call', to: k, label: 't163_p_call' }); }
      // the Project's ladder: up from the east floor, down from the landing
      const L = T.ladder;
      near({ ...L.foot, y: L.yFoot }, 1.3, { kind: 't163', what: 'ladderUp', label: L.open ? 't163_p_climb' : 't163_p_ladder' });
      if (L.open) near({ ...L.top, y: L.yTop }, 1.2, { kind: 't163', what: 'ladderDown', label: 't163_p_climbdown' });
      // the route board's ticket; the service door and the other arches
      near(T.frame, 1.6, { kind: 't163', what: 'frame', label: 't163_p_frame' });
      if (!T.service.open) near(T.service, 1.5, { kind: 't163', what: 'door', label: 't163_p_door' });
      for (const j of [P163.arches[0], P163.arches[2]]) { const w = cellWorld('butemple', P163.door[0] + 1.2, j); near({ ...w, y: T.service.y }, 1.3, { kind: 't163', what: 'arch', label: 't163_p_door' }); }
      // the hatch down to the catacombs
      near(T.hatch, 1.2, { kind: 't163', what: 'hatch', label: T.hatch.open ? 't163_p_climbdown' : 't163_p_hatch' });
      // the model's lever; the relief (dig.js's own prompt is off while the switch is on)
      near({ ...T.model.lever, y: T.model.y }, 1.4, { kind: 't163', what: 'model', label: 't163_p_model' });
    }
    if (id === 'butemple' && this.T && this.on && this.dig?.isCur() && f.c4_seals3 && !f.c4_done) {
      const R = this.R('butemple');
      consider(dist(R.carving.x, R.carving.z), 2.2, { kind: 't163', what: 'relief', label: 'p_carving', x: R.carving.x, z: R.carving.z });
    }
    if (id === 'bu_cata' && this.C) {
      const C = this.C;
      consider(dist(C.ladder.x, C.ladder.z), 1.3, { kind: 't163', what: 'cataLadder', label: C.ladder.open ? 't163_p_climb' : 't163_p_unbolt', x: C.ladder.x, z: C.ladder.z });
    }
    if (id === 'bu_old' && this.O) {
      const O = this.O;
      if (NOLENS ? !f.t163_demo : !h.arms?.rlens) consider(dist(O.mount.x, O.mount.z), 1.4, { kind: 't163', what: 'mount', label: f.t163_demo ? 't163_p_take' : 't163_p_turn', x: O.mount.x, z: O.mount.z });
      if (!f.t163_shelf) consider(dist(O.shelf.x, O.shelf.z), 1.5, { kind: 't163', what: 'shelf', label: 't163_p_shelf', x: O.shelf.x, z: O.shelf.z });
      consider(dist(O.marksPillar.x, O.marksPillar.z), 1.3, { kind: 't163', what: 'marks', label: 'p_read', x: O.marksPillar.x, z: O.marksPillar.z });
    }
  }
  interact(it) {
    if (it?.kind === 't163b') return this.side.interact(it);
    if (it?.kind !== 't163') return false;
    if (this.halls.interact(it)) return true;   // (TEMPLEHALLS-2212: the ball run's lever, the chest)
    const g = this.game, f = this.f, T = this.T, h = g.hero;
    const say = (lines, done) => this.chain(lines, () => { done?.(); g.updateObjective(); g.save(false); });
    switch (it.what) {
      case 'brake': {   // the brake off: it rolls down to the stop, and the lever lies where its wheel stood
        f.t163_brake = true;
        h.act?.('use', 0.6, null, 0.3);
        g.audio.play('lever');
        this.cart.at = 'cart0';
        this.cart.plan = [{ route: 'spur', from: this.cart.s, to: 0, stop: 'S0' }]; this.cart.leg = -1; this.cart.at = null; this.nextLeg();
        T.leverLying.visible = true; if (T.leverGlow) T.leverGlow.visible = true;
        say([['hero', 't163_tw_brake']]);
        return true;
      }
      case 'lever':
        f.t163_lever = true; T.leverLying.visible = false;
        g.found('t163lever', 'it_t163lever', () => g.updateObjective());
        g.save(false);
        return true;
      case 'box':
        if (!f.t163_lever) { say([['hero', TLEVER ? (f.t163_brake ? 't163_tw_box_b' : 't163_tw_box_a') : 't163_tw_box']]); return true; }
        f.t163_fit = true; T.split.setFitted(true);
        g.audio.play('clunk'); g.audio.play('tClick');
        h.act?.('use', 0.8, null, 0.4);
        say([['hero', 't163_tw_fit']]);
        return true;
      case 'ticket':
        f.t163_ticket = true; T.cart.ticket.visible = false;
        g.audio.play('paper');
        g.found('t163ticket', 'it_t163ticket', () => this.chain([['hero', 't163_tw_ticket']], () => g.save(false)));
        g.save(false);
        return true;
      case 'board': this.board(); return true;
      case 'call':
        g.audio.play('tRing'); this._callMain = it.to === 'FP';
        this.roll(it.to);
        if (!f.t163_called) { f.t163_called = true; g.hud.toast('t163_toast_call'); }
        return true;
      case 'ladderUp': {
        const L = T.ladder;
        if (!L.open) { f.t163_ladder = true; L.setOpen(true); g.audio.play('winch'); say([['hero', 't163_tw_ladder']]); return true; }
        this.climb({ x: L.top.x, z: L.top.z, y: L.yTop }, Math.PI / 2 + Math.PI);
        return true;
      }
      case 'ladderDown': { const L = T.ladder; this.climb({ x: L.foot.x, z: L.foot.z, y: L.yFoot }, Math.PI / 2); return true; }
      case 'frame': this.frameCloseup(); return true;
      case 'door':
        f.t163_door = true; T.service.setOpen(true); g.audio.play('door');
        say([['hero', f.t163_read ? 't163_tw_door' : 't163_tw_door_early']]);
        return true;
      case 'arch': say([['hero', 't163_tw_arch']]); return true;
      case 'hatch':
        if (!T.hatch.open) { say([['hero', 't163_tw_hatch']]); return true; }
        this.climbRoom('bu_cata', this.R('bu_cata')?.t163?.ladder?.stand);
        return true;
      case 'cataLadder': {
        const C = this.C;
        if (!C.ladder.open) { f.t163_short = true; C.ladder.setOpen(true); g.audio.play('clunk'); this.T?.hatch?.setOpen(true); }
        this.climbRoom('butemple', this.R('butemple')?.t163?.hatch?.stand);
        return true;
      }
      case 'model': this.modelLever(); return true;
      case 'relief': this.relief(); return true;
      case 'mount': {
        const O = this.O;
        if (!f.t163_demo) {
          f.t163_demo = true; const turn = () => { O.mount.setDemo(true); this._demoT = 8; this._crack = 1; g.audio.play('tRing'); if (NOLENS) { g.updateObjective(); g.save(false); } };
          // (HEROACT-2312: his hand turns the ring to the wall; it turned by itself)
          if (HEROACT) h.actAt(O.mount.x, O.mount.z - 0.8, 'tapTurn', 0.9, () => { turn(); say([['hero', 't163_tw_demo'], ...(f.t163_rem ? [['hero', 't163_tw_new']] : [])]); }, 0.35); else turn();
          if (!HEROACT) say([['hero', 't163_tw_demo'], ...(f.t163_rem ? [['hero', 't163_tw_new']] : [])]);
          return true;
        }
        h.arms.rlens = true; O.mount.setTaken(true);
        g.found('rlens', 'it_rlens', () => g.hud.toast('t163_toast_lenshow', { w: g.hud.kref?.('weapons') ?? '', k: g.hud.kref?.('attack') ?? '' }));
        g.hud.stats?.(h); g.updateObjective(); g.save(false);
        return true;
      }
      case 'shelf': f.t163_shelf = true; this.O.shelf.setMoved(true); g.audio.play('hitWood'); say([['hero', 't163_tw_shelf']]); return true;
      case 'marks': g.audio.play('paper'); g.say('', [t('t163_marks')]); return true;
    }
    return false;
  }
  // up or down a ladder in the same room: a short black
  climb(to, a) {
    const g = this.game, h = g.hero;
    g.audio.play('winch');
    g.startTransition(() => { h.pos.set(to.x, g.physics.groundAt(to.x, to.z, to.y + 1), to.z); h.prevPos?.copy(h.pos); h.angle = a; h.vel?.set(0, 0); h.vy = 0; g.lastSafe = { x: to.x, z: to.z }; g.save(false); });
  }
  climbRoom(room, spot) {
    const g = this.game;
    if (!spot) return;
    g.audio.play('winch');
    g.enterRoom(room, spot);   // (its own black; it saves)
  }

  // ---------------------------------------------------------------- the route board (ג)
  frameCloseup() {
    const g = this.game, f = this.f, T = this.T, me = this;
    if (f.t163_read || this.past()) { this.chain([['hero', 't163_tw_board_done']]); return; }
    const board = (this._boardCv ??= (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 384; paintBoard(c.getContext('2d'), 512, 384); return c; })());
    openCloseup(g, {
      title: 't163_cu_title', note: 't163_cu_note', steps: 4, ctrl: 't163_cu_ctrl_',
      angle: (v) => (v || 4) * Math.PI / 2,   // (always turned the same way round: the last quarter to a full turn)
      parts: () => [{ value: f.t163_q ?? 1, num: '', label: t('t163_cu_quarter') }],
      paint: (x, p, R, ang) => {
        const w = R * 2.6, hh = w * 0.75;
        x.drawImage(board, -w / 2, -hh / 2, w, hh);
        // the ticket over its middle, turned; the board through its three holes
        x.save(); x.rotate(ang);
        const tw = w * 0.62, th = tw * 0.42, sc = w / 512;
        x.beginPath(); x.rect(-tw / 2, -th / 2, tw, th);
        const hr = 17 * sc; for (const [hx, hy] of HOLES) { x.moveTo(hx * sc + hr, hy * sc); x.arc(hx * sc, hy * sc, hr, 0, Math.PI * 2); }
        x.fillStyle = '#efe4c4'; x.fill('evenodd');
        x.strokeStyle = '#8a6a3a'; x.lineWidth = 2; x.strokeRect(-tw / 2, -th / 2, tw, th);
        // the torn corner (top left as it lies the right way) and the tour's print
        x.fillStyle = '#2a2018'; x.beginPath(); x.moveTo(-tw / 2, -th / 2); x.lineTo(-tw / 2 + tw * 0.12, -th / 2); x.lineTo(-tw / 2, -th / 2 + th * 0.28); x.fill();
        x.fillStyle = '#2f6a7a'; x.font = `700 ${Math.round(th * 0.13)}px system-ui, sans-serif`; x.textAlign = 'center'; x.fillText('TOUR · ADMIT ONE', 0, th / 2 - th * 0.12);
        x.restore();
      },
      turn() {
        f.t163_q = ((f.t163_q ?? 1) + 1) % 4; T.frame.set(f.t163_q); g.audio.play('tick');
        if (f.t163_q === 0) {
          f.t163_read = true;
          return { close: true, then: () => me.chain([['hero', 't163_tw_board']], () => { g.updateObjective(); g.save(false); }) };
        }
        return null;
      },
    });
  }

  // ---------------------------------------------------------------- the model and the relief (ז)
  modelLever() {
    const g = this.game, f = this.f, m = (this.model ??= { k: 0, want: 0, spin: 1 });
    this._leverAt = { x: g.hero.pos.x, y: g.hero.pos.y, z: g.hero.pos.z };
    if (this.live() && !f.t163_guard) { this.chain([['hero', 't163_tw_model_stuck']], () => g.save(false)); return; }
    g.audio.play('lever');
    if (!m.want) {
      m.want = 1; g.audio.play('rumble');
      if (this.live() && !f.t163_model) this.later(3.2, () => this.chain([['ilka', 't163_ilka_open']], () => g.updateObjective()));
      return;
    }
    m.want = 0;
    if (this.live() && !f.t163_model) {
      this.later(1.7, () => this.chain([['hero', 't163_tw_open']], () => {
        this._sb = 1; this.ringCartBell(1); g.audio.play('tRing');
        this.later(1.5, () => this.chain([['ilka', 't163_ilka_shaking']], () => { f.t163_model = true; g.save(false); this.withIlka(() => this.dig?.readCarving()); }));
      }));
    }
  }
  // (ROOMTALK-2312, the owner's photo, 23.12: he had walked on, and heard Ilka's scene from behind a stall across the hall:
  //  a short fade puts him back at the lever beside her, facing her)
  withIlka(then) {
    const g = this.game, h = g.hero, n = this.story.npcs?.ilka ?? g.npcs?.find?.((q) => q.def?.id === 'ilka'), L = this._leverAt, p = n?.pos;
    if (!GUARDIAN || !L || !p || g.trans || !this.here('butemple') || Math.hypot(h.pos.x - p.x, h.pos.z - p.z) < 3.6) { then(); return; }
    g.startTransition(() => { h.pos.set(L.x, g.physics.groundAt(L.x, L.z, L.y + 0.3), L.z); h.vy = 0; h.onGround = true; h.resetMotion?.(); h.angle = Math.atan2(p.x - L.x, p.z - L.z); g.camRig.snap(); this.later(0.05, then); });
  }
  relief() {
    const g = this.game, f = this.f, dig = this.dig;
    if (f.c4_carving && !f.c4_done) { dig.endTalk(); return; }
    if (f.t163_model) { dig.readCarving(); return; }
    const key = !f.t163_ride ? 't163_tw_relief_1' : !f.t163_guard ? 't163_tw_relief_2' : 't163_tw_relief_3';
    this.chain([['hero', key]], () => g.save(false));
  }

  // ================================================================ talk (the upper hall's Odo)
  talkFirst(npc) {
    const id = npc?.def?.id, f = this.f, g = this.game;
    if (this.on && id !== 'bu_odo' && this.side.talkFirst(npc)) return true;   // (phase 2: Tobi and Dunya on Odo's tour)
    if (!this.on || id !== 'bu_odo' || !this.able() || this.story.index < this.ix('dig')) return false;
    if (!f.t163_odo) { npc.engage?.(); this.chain([['bu_odo', 't163_od_1'], ['hero', 't163_tw_od_1'], ['bu_odo', 't163_od_2'], ['hero', 't163_tw_od_2'], ['bu_odo', 't163_od_3']], () => { npc.release?.(); f.t163_odo = true; g.save(false); }); return true; }
    if (f.t163_ticket && !f.t163_odoT) { npc.engage?.(); this.chain([['bu_odo', 't163_od_ticket']], () => { npc.release?.(); f.t163_odoT = true; g.save(false); }); return true; }
    return this.side.talkFirst(npc);   // (phase 2: the last tour, after his first talk)
  }

  // ================================================================ enemies (dig.js asks)
  enemyDefs(isCur) {
    if (!this.on) return [];
    const W = (i, j) => cellWorld('bu_cata', i, j);
    const a = W(16.5, 12.4), b = W(27.6, 8.2);
    const when = (f) => isCur(f) && !!f.c4_seals3 && !f.c4_done;
    return [
      // (SPELLS-UNIQUE-2112: crystal-shelled, as the dig's above: the lightning, not the ball; enemies.js Mite)
      { id: 't163m0', kind: 'mite', group: 'bu_cata', x: a.x, z: a.z, wake: 0.8, shell: true, when },
      { id: 't163m1', kind: 'mite', group: 'bu_cata', x: b.x, z: b.z, wake: 0.8, shell: true, when },
    ];
  }

  // ================================================================ per frame
  // a beat later, in game time (a pause holds it; only in play, so never over a conversation or a fade)
  later(t, fn) { (this._q ||= []).push({ t, fn }); }
  update(dt) {
    if (!this.on) return;
    const g = this.game, T = this.T;
    if (this._q?.length && g.state === 'play' && !g.trans) {
      for (const q of this._q) q.t -= dt;
      const due = this._q.filter((q) => q.t <= 0); this._q = this._q.filter((q) => q.t > 0);
      for (const q of due) q.fn();
    }
    if (T && !T._wired) this.apply();
    if (T) {
      if (!this.cart) this.apply();
      this.stepCart(dt);
      if (!this.guard) this.guardPose(this.f.t163_guard || this.past() ? 'hold' : 'kneel');
      this.stepGuard(dt);
    // (WAYBACK-2312: the goal's own line follows him from part to part of the temple)
    if (GUARDIAN && this.live() && this.T) { const M = this.T.model, k = this.game.room?.id + '|' + this.zone() + '|' + (Math.hypot(this.game.hero.pos.x - M.x, this.game.hero.pos.z - M.z) < 9); if (k !== this._objAt) { this._objAt = k; if (['guard', 'model'].includes(this.step())) this.game.updateObjective(); } }
      this.stepModel(dt);
      this.stepBells(dt);
    }
    this.stepCata(dt);
    this.stepPulse(dt);
    this.stepMarks(dt);
    this.side.update(dt);
    this.halls.update(dt);
    // the old room: a few quiet seconds, then he remembers it
    if (this.here('bu_old') && this.O) {
      const f = this.f;
      if (!f.t163_room) { f.t163_room = true; g.updateObjective(); g.save(false); }
      if (!f.t163_rem && g.state === 'play') { this._remT = (this._remT || 0) + dt; if (this._remT > 3) { f.t163_rem = true; this.chain([['hero', 't163_tw_remember']], () => g.save(false)); } }
    }
  }
  onEnterRoom(id) { if (id !== 'butemple') this.dropRide(); this._courtT = 0; this.side.onEnterRoom?.(id); this.halls.onEnterRoom(id); if (CLEAR4B && this.live()) this.game.updateObjective(); }   // (CLEAR-4b: the catacombs' sub-line is the room's own)

  // ================================================================ the objective, the star, the hint (dig.js asks)
  step() {
    const f = this.f, h = this.game.hero;
    if (!f.t163_fit) return 'fit';
    if (!f.t163_ride) return 'ride';
    if (!f.t163_door) return 'door';
    if (!f.t163_room) return 'cata';
    if (NOLENS ? !(f.t163_demo || h?.arms?.rlens || f.t163_guard) : !h?.arms?.rlens) return 'lens';   // (NOLENS-2312: turned to the wall, that is all)
    if (!f.t163_guard) return 'guard';
    if (!f.t163_model) return 'model';
    return 'relief';
  }
  objective() {
    const s = this.step(), f = this.f;
    // (TEMPLELEVER-2212: one step at a time, each with its place)
    if (TLEVER && s === 'fit') return this.goal('t163_obj_fit') + this.sub(!!f.t163_brake, 't163_sub_brake2', { k: this.key('interact') }) + (f.t163_brake ? this.sub(!!f.t163_lever, 't163_sub_lever2') : '') + (f.t163_lever ? this.sub(false, 't163_sub_box2') : '');
    // (the owner in the snakes' court, 22.12: "what is he supposed to do?": the way there, then the bell, then the latch)
    if (TLEVER && s === 'guard') {
      const ball = this.key('ball'), in1 = this.here('butemple') && this.zone() === 'court';
      // (WAYBACK-2312, the owner in the ship hall, 23.12: "I don't understand where the pipe is": once the bell's step was
      //  done, the line spoke of the pipe wherever he was. Away from the court it says the way back to it first)
      if (GUARDIAN && !in1) { const far = !this.here('bu_cata') && !this.here('bu_old') && this.zone() !== 'low'; return this.goal('t163_obj_guard') + this.sub(false, far && f.t163_room ? 't163_sub_back' : 't163_sub_court'); }
      if (GUARDIAN && f.t163_guardB1 && !f.t163_guardB) return this.goal('t163_obj_guard') + this.sub(false, 't163_sub_chime2', { ball });
      return this.goal('t163_obj_guard') + (!in1 && !f.t163_guardB ? this.sub(false, 't163_sub_court') : this.sub(!!f.t163_guardB, 't163_sub_chime', { ball })) + (f.t163_guardB ? this.sub(false, 't163_sub_latch', { ball }) : '');
    }
    // (WAYBACK-2312, the owner, 23.12, at "Try Ilka's model by the relief": "What? I didn't understand": the place, then
    //  the lever, once and again)
    if (GUARDIAN && s === 'model') {
      const by = this.here('butemple') && this.zone() === 'hall' && Math.hypot(this.game.hero.pos.x - this.T.model.x, this.game.hero.pos.z - this.T.model.z) < 9;
      return this.goal('t163_obj_model2') + (this.model?.want ? this.sub(false, 't163_sub_model3', { k: this.key('interact') }) : by ? this.sub(false, 't163_sub_model2', { k: this.key('interact') }) : this.sub(false, 't163_sub_model1'));
    }
    const b = CLEAR4B ? this.objective4b(s) : null; if (b) return b;
    const sub = s === 'fit' ? this.sub(!!f.t163_brake, 't163_sub_brake') + this.sub(!!f.t163_lever, 't163_sub_lever')
      : s === 'ride' ? this.sub(!!f.t163_plate, 't163_sub_plate')
      : s === 'door' ? this.sub(!!f.t163_read, 't163_sub_board')
      : s === 'guard' ? this.sub(!!f.t163_guardA && !!f.t163_guardB, 't163_sub_buttress')
      : '';
    return this.goal('t163_obj_' + s) + sub;
  }
  // CLEAR-4b: the east floor's hidden door, the catacombs and the lens each name the place and the action; the sub-line
  // the HUD shows ("Next:") is the next thing to do (the arch only once the board has been read: before, it would give
  // the ticket's answer away), in the catacombs the threat and the way TEMPLE-163 made for it (the ball on the bell; not
  // ticked once rung: the mites come back, and the line stays good advice)
  objective4b(s) {
    const f = this.f, inCata = this.here('bu_cata');
    if (s === 'door') return this.goal('cl4b_obj_door') + this.sub(!!f.t163_read, 'cl4b_sub_ticket') + (f.t163_read ? this.sub(false, 'cl4b_sub_arch') : '');
    if (s === 'cata') return this.goal('cl4b_obj_cata') + (inCata ? this.sub(false, 'cl4b_sub_bell', { ball: this.key('ball') }) : this.sub(false, 'cl4b_sub_in'));
    if (s === 'lens') return NOLENS ? this.goal('nl_obj_lens') + this.sub(false, 'nl_sub_turn', { k: this.key('interact') }) : this.goal('cl4b_obj_lens') + this.sub(!!f.t163_demo, 'cl4b_sub_turn');
    return null;
  }
  // the star: the next thing, or the way toward it from where he is
  mark() {
    const g = this.game, s = this.step(), T = this.T, f = this.f, id = g.room?.id;
    if (id === 'bu_cata') { const R = this.R('bu_cata'); const e = R?.exits.find((x) => x.room === (['fit', 'ride', 'door', 'model', 'relief'].includes(s) ? 'butemple' : 'bu_old')); return e; }
    if (id === 'bu_old') { const R = this.R('bu_old'); if (s === 'lens' && this.O) return this.O.mount; const e = R?.exits.find((x) => x.room === (s === 'cata' ? 'bu_old' : ['guard', 'model', 'relief'].includes(s) ? 'butemple' : 'bu_cata')); return e; }
    // (WAYBACK-2312: from the temple's other rooms, the way back)
    const WAY = GUARDIAN && { bu_ship: 'butemple', bu_craft: 'bu_ship', bu_well: 'buhall', buhall: 'butemple' }[id]; if (WAY) return this.R(id)?.exits.find((x) => x.room === WAY) || null;
    if (id !== 'butemple' || !T) return null;
    const z = this.zone(), c = this.cart;
    const cartP = c ? { x: c.wx, z: c.wz } : null;
    // (GLINTAT-2312: the glint on the cart: the brake's red knob while it is on, over the bench after; it lay inside the body)
    if (cartP) { if (c.at === 'cart0' && !f.t163_brake) { const v = T.cart.brake.localToWorld((this._bv ??= new THREE.Vector3()).set(0, 0.8, 0)); cartP.glintAt = { x: v.x, y: v.y - 0.5, z: v.z }; } else cartP.glintAt = { x: c.wx, y: (c.y ?? g.hero.pos.y) + 0.75, z: c.wz }; }
    const toLow = () => (T.ladder.open && (z === 'hall') ? T.ladder.top : cartP);
    const toHall = () => (T.ladder.open ? T.ladder.foot : cartP);
    switch (s) {
      case 'fit': return !f.t163_brake ? cartP : !f.t163_lever ? { x: T.cx + T.leverLying.position.x, z: T.cz + T.leverLying.position.z } : T.split.box;
      case 'ride': return z === 'low' ? null : cartP;
      case 'door': return z === 'low' ? (f.t163_read ? T.service : CLEAR4B ? T.frame : T.board) : z === 'court' ? null : toLow();   // (CLEAR-4b: on the ticket's frame, where its prompt is)
      case 'cata': case 'lens': return z === 'low' ? T.service : z === 'court' ? this.R('butemple').exits.find((e) => e.room === 'bu_old') : toLow();
      case 'guard': return z === 'court' ? (f.t163_guardA && f.t163_guardB ? T.arena.pipe : T.arena.B) : z === 'low' ? T.service : toLow();
      case 'model': case 'relief': return z === 'hall' ? (s === 'model' ? T.model.lever : this.R('butemple').carving) : z === 'low' ? toHall() : T.archway;
    }
    return null;
  }
  markers() { const m = this.mark(); return m ? this.stars(m) : []; }
  hint() {
    const s = this.step(), K = { k: this.key('interact'), ball: this.key('ball'), b: this.key('action'), d: this.key('b4') }, m = this.mark();
    if (CLEAR4B && (s === 'door' || s === 'cata')) return { id: 't163:' + s, dir: `cl4b_h_${s}_dir`, place: `cl4b_h_${s}_pl`, sol: [`cl4b_h_${s}_sol`, K], mark: m ? { x: m.x, z: m.z } : null };   // (CLEAR-4b: the keys; the same id, so a level asked is kept)
    return { id: 't163:' + s, dir: `t163_h_${s}_dir`, place: `t163_h_${s}_pl`, sol: [NOLENS && s === 'lens' ? 'nl_h_lens_sol' : `t163_h_${s}_sol`, K], mark: m ? { x: m.x, z: m.z } : null };
  }
  items() {
    const f = this.f, out = [];
    if (!this.on) return out;
    if (f.t163_lever && !f.t163_fit) out.push({ id: 't163lever', icon: 'part' });
    if (f.t163_ticket) out.push({ id: 't163ticket', icon: 'ticket' });
    out.push(...this.side.items());   // (phase 2: the kiosk's toy, till Arthur has it)
    return out;
  }
}
// (the board's old signs, for a test: what shows through the ticket's holes at each quarter)
export function holesAt(q) { return HOLES.map((p) => { const [x, y] = rot(p, q); const u = (256 + x) / 512, v = (192 + y) / 384; return OLD_SIGNS.find((s) => Math.hypot(s[1] - u, s[2] - v) < 0.03)?.[0] ?? null; }); }
