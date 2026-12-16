// PLACES-164 §6 (docs/lba-maturity/PLACES-164.md; the owner's brief PLACES-164-brief.he.md §6): the mills of Zeelich —
// what did we actually stop? The old (north) mill's work line, at its foot on the side of Oku's sack hoist (millhoist.js
// ANG): a short belt out of a hatch in the tower to a flour cart, and Dusa who loads it. Owned by Zeelich's street life
// (zeelife.js `mw`); one state, read from the chapter in progress and its own flags (state()):
//   work   the mill turns: a sack rides the belt and drops into the cart; Dusa at the cart
//   sit    braked in chapter 3 (and while it stays braked, chapters 4-8): the belt stops with a sack over its lip,
//          hanging in the air; she walks to the chair under the awning by the wall and sits. No blame
//   wait   braked, but its release is near (chapter 3 once the shield is open; the council): she stands at the cart
//   clear  the network on: the cart is pushed in against the wall and the hoist's landing is clear; she stands beside it
// Released (chapter2.freeMill, council.ballHit) the hung sack drops onto the cart in a puff of flour and she says it over
// her head, no box: "Could've warned me." if hers was the first mill let go, another line if she had seen the others
// go first. The other two mills: dust shaken off the sails, a creak, no words. No flag of its own; no collider; the hoist
// (built in the network chapter) is never shown early. `?places164=old`: none of it.
import * as THREE from 'three';
import { t } from '../i18n.js';
import { PLACES164 } from '../places164.js';
import { Kit, MAT, rbox, cyl, chair } from '../props.js';
import { Resident } from '../walkers.js';

export const MW_ID = 'zm_dusa';
const BELT_A = 4.45;                   // round the tower from the gearbox's side (millhoist.js ANG): the hoist's landing
const B0 = 2.7, B1 = 4.16;             // the belt's run (m from the tower's axis): the hatch to the lip
const BY0 = 1.12, BY1 = 0.98;          // its top there
const CART = { a: BELT_A, r: 4.82, ry: BELT_A };   // the cart under the lip (on the landing), its length across
const ASIDE = { a: 4.02, r: 3.42, ry: 4.02 };      // pushed in against the wall (the network on)
const BED = 0.42;                      // the cart bed's floor over the ground
const AWN = { a: 4.92, r: 3.38 };      // the chair under the awning
const CHAIR = { seatY: 0.4725, back: -0.19, front: 0.22 };   // (props.js chair, no cushion)
const STAND = { a: 4.74, r: 4.5 };     // at the cart (work, wait)
const STAND_C = { a: 3.84, r: 4.32 };  // beside the cart pushed aside (clear)
const RUN = 0.42;                      // m/s along the belt at full speed
const SACK = [0.42, 0.24, 0.3];        // a flour sack lying down

export class MillWork {
  constructor(life) { this.life = life; this.story = life.story; this.game = life.game; this.P = null; this.st = null; this.toSit = false; this.queue = []; this.log = []; }
  get f() { return this.game.flags; }
  get Z() { return this.game.regions?.built('zeelich'); }
  idx(k) { return this.story.chapters.findIndex((c) => c.key === k); }
  mill() { return this.Z?.mills?.[0]; }
  open() { return PLACES164 && this.life.open; }
  // the tower's foot: its axis (world) and the ground there
  frame() {
    const m = this.mill(); if (!m) return null;
    const P = this.game.physics, y = P.groundAt(m.x + Math.sin(BELT_A) * 5, m.z + Math.cos(BELT_A) * 5, m.brake.y - 2);
    return { x: m.x, z: m.z, y };
  }
  at(a, r) { const F = this.frame(); return { x: F.x + Math.sin(a) * r, z: F.z + Math.cos(a) * r }; }

  // ---------------------------------------------------------------- the state (one rule, as the chapter in progress has it)
  // braked: chapter 3's rule (c2_mill && !c2_free; Oku's errand or the council lets go); the council's own rule there
  // (its freeNow); past the council every mill turns (chapter2.heldNow)
  held() {
    const f = this.f, k = this.story.cur?.key, i = this.story.index, ci = this.idx('council');
    if (k === 'council') return !(f.c9_free_north || f.c2_free_north);
    if (ci >= 0 && i > ci) return false;
    return !!f.c2_mill_north && !f.c2_free_north && !f.c9_free_north;
  }
  freed() { return !!(this.f.c2_free_north || this.f.c9_free_north); }
  state() {
    const n = this.idx('network');
    if (n >= 0 && this.story.index >= n) return 'clear';
    if (!this.held()) return 'work';
    const k = this.story.cur?.key;
    return k === 'council' || (k === 'zeelich' && this.f.c2_shield) ? 'wait' : 'sit';
  }

  // ---------------------------------------------------------------- Dusa
  npcDefs() {
    if (!PLACES164) return [];
    const p = this.Z ? this.spot('work') : null;
    return [{ id: MW_ID, name: 'n_' + MW_ID, char: 'ztri4', color: '#e8d8a8', ...(p ? { x: p.x, z: p.z, angle: p.a } : { x: 0, z: 0, angle: 0, pending: true }) }];
  }
  face(p, q) { return Math.atan2(q.x - p.x, q.z - p.z); }
  spot(st) {
    const cart = this.at(CART.a, CART.r);
    if (st === 'clear') { const p = this.at(STAND_C.a, STAND_C.r), land = this.at(BELT_A, 4.75); return { ...p, a: this.face(p, land) }; }
    if (st === 'sit') return this.seat();
    const p = this.at(STAND.a, STAND.r);
    return { ...p, a: this.face(p, cart), anim: st === 'work' ? 'tinker' : null };
  }
  // on the chair (the body's own seated shape, as ch17entry.seat); before she is there, its front, to walk to
  seat() {
    const c = this.at(AWN.a, AWN.r), a = AWN.a, sx = Math.sin(a), sz = Math.cos(a), F = this.frame();
    const n = this.life.npc(MW_ID);
    if (this.toSit || !n?.rig) return { x: c.x + sx * 0.75, z: c.z + sz * 0.75, a };
    const sh = Resident.prototype.sitShape.call({ def: { char: n.def.char }, rig: n.rig, carryMesh: null, foldCoat: Resident.prototype.foldCoat });
    const zl = Math.max(CHAIR.back + 0.07 - sh.back, CHAIR.front + 0.015 - sh.shin);
    return { x: c.x + sx * zl, z: c.z + sz * zl, y: F.y + CHAIR.seatY + 0.008 - sh.bottom, a, anim: 'sit', pin: true, track: null };
  }
  place(id) {
    if (id !== MW_ID) return undefined;
    if (!this.open()) return null;
    if (!this.Z) return undefined;   // (Zeelich not built yet: she waits hidden)
    return this.spot(this.state());
  }
  talk(npc) {
    if (npc.def.id !== MW_ID || !this.open()) return false;
    const st = this.state(), key = st === 'work' ? (this.freed() ? 'mw_after' : 'mw_work') : 'mw_' + st;
    npc.talking = true;
    this.game.say('n_' + MW_ID, [t(key)], () => { npc.talking = false; }, npc);
    return true;
  }

  // ---------------------------------------------------------------- the props (story side, as millhoist.js)
  build() {
    const Z = this.Z, m = this.mill();
    if (!PLACES164 || !Z?.group || !m || this.P?.Z === Z) return this.P;
    const F = this.frame(), o = Z.group.position, root = new THREE.Group(); root.name = 'zm_millwork';
    root.position.set(F.x - o.x, F.y - o.y, F.z - o.z); Z.group.add(root);
    const wood = MAT.wood('honey'), dark = MAT.wood('dark'), iron = MAT.iron(), belt = MAT.flat('#3a3632', 0.9);
    const sackM = MAT.cloth('#e6dcc6', '#cbbd9e'), canvas = MAT.cloth('#c89a4a', '#e8d6a8'), flour = MAT.flat('#f2ece0', 0.95);
    const polar = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];
    // the belt: out of a hatch in the tower, down to its lip over the cart (local +z: out along BELT_A)
    const B = new THREE.Group(); B.rotation.y = BELT_A; root.add(B);
    const kb = new Kit(B), L = B1 - B0, mid = (B0 + B1) / 2, tilt = Math.atan2(BY0 - BY1, L);
    kb.add(rbox(0.74, 0.62, 0.08, 0.02), dark, 0, 1.32, 2.48);                                     // the hatch's frame
    kb.add(rbox(0.58, 0.48, 0.04, 0.01), MAT.flat('#1c1a18', 0.95), 0, 1.32, 2.51);               // its dark mouth
    kb.add(rbox(0.5, 0.03, L, 0.01), belt, 0, (BY0 + BY1) / 2 - 0.02, mid, 0, { rx: tilt });       // the belt
    for (const sx of [-1, 1]) kb.add(rbox(0.05, 0.1, L + 0.1, 0.01), wood, sx * 0.29, (BY0 + BY1) / 2 - 0.04, mid, 0, { rx: tilt });   // its rails
    for (const [r, y] of [[B0 + 0.25, BY0], [B1 - 0.2, BY1]]) for (const sx of [-1, 1]) kb.add(rbox(0.05, y - 0.06, 0.05, 0.01), wood, sx * 0.27, (y - 0.06) / 2, r);   // legs
    kb.flush();
    const rollers = [B0 + 0.04, B1].map((r, k) => { const g = new THREE.Mesh(cyl(0.05, 0.05, 0.56, 10), iron); g.rotation.z = Math.PI / 2; g.position.set(0, (k ? BY1 : BY0) - 0.05, r); B.add(g); return g; });
    // the awning on two brackets from the wall, the chair under it
    const A = new THREE.Group(); A.rotation.y = AWN.a; root.add(A);
    const ka = new Kit(A);
    const aw = Math.atan2(2.35 - 2.08, 3.85 - 2.48), bl = Math.hypot(3.8 - 2.48, 2.08 - 1.55), ba = Math.atan2(3.8 - 2.48, 2.08 - 1.55);
    ka.add(rbox(1.5, 0.03, Math.hypot(3.85 - 2.48, 2.35 - 2.08), 0.01), canvas, 0, (2.35 + 2.08) / 2, (2.48 + 3.85) / 2, 0, { rx: aw });
    ka.add(rbox(1.56, 0.16, 0.03, 0.01), canvas, 0, 2.0, 3.86);                                   // its valance
    for (const sx of [-0.66, 0.66]) ka.add(cyl(0.025, 0.025, bl, 6), dark, sx, (1.55 + 2.08) / 2, (2.48 + 3.8) / 2, 0, { rx: ba });   // the brackets, wall to the valance
    ka.at(0, 0, AWN.r, 0, () => chair(ka, { pal: 'honey', cushion: null }));
    ka.flush();
    // the cart (moved as the state says): a low bed on four wheels, a push bar, two sacks in it
    const C = new THREE.Group(); root.add(C);
    const kc = new Kit(C);
    kc.add(rbox(1.1, 0.08, 0.7, 0.02), wood, 0, BED - 0.04, 0);
    for (const sz of [-1, 1]) kc.add(rbox(1.1, 0.22, 0.04, 0.01), wood, 0, BED + 0.07, sz * 0.33);
    for (const sx of [-1, 1]) kc.add(rbox(0.04, 0.22, 0.66, 0.01), wood, sx * 0.53, BED + 0.07, 0);
    for (const sx of [-0.38, 0.38]) for (const sz of [-1, 1]) kc.add(cyl(0.17, 0.17, 0.05, 12), dark, sx, 0.17, sz * 0.37, 0, { rx: Math.PI / 2 });
    kc.add(cyl(0.02, 0.02, 0.6, 6), iron, 0.74, BED + 0.28, 0, 0, { rx: Math.PI / 2 });
    for (const sz of [-0.26, 0.26]) kc.add(rbox(0.26, 0.03, 0.03, 0.01), iron, 0.62, BED + 0.2, sz, 0, { rz: -0.5 });
    for (const [x, ry] of [[-0.22, 0.2], [0.2, -0.15]]) kc.add(rbox(...SACK, 0.09), sackM, x, BED + SACK[1] / 2, 0, ry);
    kc.add(rbox(0.9, 0.012, 0.56, 0.004), flour, 0, BED + 0.006, 0);   // (spilt flour on the bed)
    kc.flush();
    // the sack on the belt (moved each frame)
    const S = new THREE.Group(); B.add(S);
    const ks = new Kit(S); ks.add(rbox(...SACK, 0.09), sackM, 0, SACK[1] / 2, 0); ks.add(cyl(0.035, 0.05, 0.08, 6), sackM, 0.24, SACK[1] / 2 + 0.02, 0, 0, { rz: Math.PI / 2 }); ks.flush();   // (lying across the belt, its neck tied)
    this.P = { Z, root, B, C, S, rollers, F, polar, u: 0, mode: 'loop', drop: null, wait: 0, roll: 0 };
    Z.updaters?.push?.((dt) => this.step(dt));
    this.st = null;
    this.apply();
    return this.P;
  }
  // the cart where the state has it; the sack's mode (a drop under way finishes first)
  apply() {
    const P = this.P; if (!P) return;
    const st = this.state(), c = st === 'clear' ? ASIDE : CART, [x, z] = P.polar(c.a, c.r);
    P.C.position.set(x, 0, z); P.C.rotation.y = c.ry;
    if (P.mode !== 'drop') {
      if (st === 'clear') { P.mode = 'none'; P.S.visible = false; }
      else if (st === 'work') { if (P.mode !== 'loop') { P.mode = 'loop'; P.u = 0; P.wait = 0; } P.S.visible = true; }
      else { if (this.st == null || P.mode === 'none') { P.mode = 'hang'; P.u = 1; } else if (P.mode === 'loop') { if (this.live) P.mode = 'coast'; else { P.mode = 'hang'; P.u = 1; } } P.S.visible = true; }
    }
    this.st = st;
    if (P.mode !== 'drop') this.poseSack(P.u, P.mode === 'hang' ? 1 : 0);
  }
  // the sack at u (0 the hatch, 1 the lip); `hang` 1: tipped over the lip, hanging in the air over the cart
  poseSack(u, hang = 0) {
    const P = this.P, v = Math.min(u, 1), r = B0 + 0.25 + (B1 - B0 - 0.25) * v + hang * 0.17, y = BY0 + (BY1 - BY0) * v + 0.015;
    P.S.position.set(0, y - hang * 0.05, r); P.S.rotation.set(hang * 0.5, 0, 0);
  }
  // the props, each frame in Zeelich (its room updaters)
  step(dt) {
    const P = this.P, m = this.mill();
    if (!P || !m || !dt || P.Z !== this.Z) return;
    dt = Math.min(dt, 0.05);
    const k = Math.max(0, m.speed / (m.full || 1)), run = B1 - B0 - 0.25;   // (the belt runs off the sails: their speed, winding down too)
    for (const R of P.rollers) R.rotation.x -= (k * RUN / 0.05) * dt;
    if (P.mode === 'loop') {
      if (P.wait > 0) { P.wait -= dt; if (P.wait <= 0) { P.S.visible = true; P.u = 0; this.poseSack(0); } }
      else { P.u += (k * RUN * dt) / run; if (P.u >= 1) this.startDrop(false); else this.poseSack(P.u); }
    } else if (P.mode === 'coast') {   // (braked as the sack rode: the belt runs down and leaves it over the lip)
      P.u = Math.min(1, P.u + (Math.max(k, 0.3) * RUN * dt) / run);
      if (P.u >= 1) P.mode = 'hang';
      this.poseSack(P.u, P.u >= 1 ? 1 : 0);
    } else if (P.mode === 'drop') this.stepDrop(dt);
  }
  // the story's side, each frame of play (zeelife.js update): the state, her walk to the chair, the story's next step
  tick() {
    const g = this.game;
    if (!this.open()) return;
    if (!this.P && this.Z) this.build();
    if (this.queue.length && (!this.say || g.time > this.say.t + 3.4 || (this.say.shown && !g.remarks?.cur))) { this.say = null; for (const fn of this.queue.splice(0)) fn(); }
    if (this.toSit) {   // (she walks to the chair's front, then sits)
      const n = this.life.npc(MW_ID), s = this.at(AWN.a, AWN.r + 0.75);
      if (!n?.present || Math.hypot(n.pos.x - s.x, n.pos.z - s.z) < 0.35 || !this.story.moving?.has(n)) { this.toSit = false; this.story.refreshCast(); }
    }
    if (this.P && this.state() !== this.st) { this.apply(); this.story.refreshCast(); }
  }
  startDrop(big) {
    const P = this.P, F = P.F, [cx, cz] = P.polar(CART.a, CART.r);
    // from the sack's place now to the top of the pile in the cart (in the belt's frame)
    P.mode = 'drop'; P.S.visible = true; P.drop = { t: 0, big, r0: P.S.position.z, y0: P.S.position.y, r1: CART.r, y1: BED + SACK[1] - 0.04, x: cx + F.x, z: cz + F.z };
  }
  stepDrop(dt) {
    const P = this.P, D = P.drop, g = this.game;
    D.t += dt;
    const u = Math.min(1, D.t / 0.38);
    P.S.position.set(0, D.y0 + (D.y1 - D.y0) * u * u, D.r0 + (D.r1 - D.r0) * u);
    P.S.rotation.set(0.5 * (1 - u) + (D.big ? 0.2 : 0) * u, 0, 0);
    if (u < 1) return;
    // (then the next sack: out of the hatch after a while; the one that fell lies on the pile until then)
    P.mode = 'loop'; P.u = 0; P.wait = D.big ? 2.4 : 1.2; P.S.visible = !!D.big;
    const y = P.F.y + BED + SACK[1];
    if (!D.big) { if (this.life.here()) g.particles.burst(D.x, y, D.z, '#f2ece0', 3, 0.6); return; }
    // the release: a puff of flour off the cart, toward her; her line over her head
    g.particles.burst(D.x, y, D.z, '#f4efe4', 26, 1.25);
    const n = this.life.npc(MW_ID);
    if (n?.present) g.particles.burst((D.x + n.pos.x) / 2, y + 0.3, (D.z + n.pos.z) / 2, '#f4efe4', 14, 1.1);
    g.audio.play('thump', { x: D.x, z: D.z });
    const key = D.first ? 'mw_warned' : 'mw_ready';
    this.log.push({ said: key, t: +g.time.toFixed(2) });
    if (n?.present && g.remarks) {
      this.say = { t: g.time, shown: true };
      n.rig?.doGesture?.('start');
      g.remarks.show(n, ['n_' + MW_ID, [t(key)], null, n, n.def.color], { away: 18 });
    }
  }

  // ---------------------------------------------------------------- the story's hooks
  // chapter 3's brake (chapter2.brakeMill): hers stops; she walks to the chair (the belt leaves the sack over its lip)
  braked(m, silent) {
    if (!this.open() || m.id !== 'north') return;
    this.live = true; this.apply(); this.live = false;   // (seen braking: the belt runs down; a chapter's change of state puts the sack on the lip at once)
    if (silent) return;
    this.toSit = this.state() === 'sit';
    this.story.refreshCast({ walk: true });
  }
  // a mill let go (chapter2.freeMill, council.ballHit). `first`: no mill was free before it. `then`: the story's own
  // next step, after her line (a box would close it)
  released(m, first, then) {
    if (!this.open()) return false;
    const g = this.game;
    this.build();
    this.log.push({ released: m.id, first, t: +g.time.toFixed(2) });
    if (m.id === 'north') {
      const P = this.P;
      if (P) {
        if (P.mode !== 'hang') { P.u = 1; this.poseSack(1, 1); }
        this.startDrop(true); P.drop.first = first;
        this.say = { t: g.time, shown: false };
      }
    } else if (m.hub) {
      // the other two: the dust of the days they stood shaken off the sails; a creak; no words
      g.particles.burst(m.hub.x, m.hub.y, m.hub.z, '#e2dacb', 16, 1.2);
      g.audio.play('ropeCreak', { x: m.hub.x, z: m.hub.z });
    }
    if (then) { if (this.P) this.queue.push(then); else then(); }
    return true;
  }
}
