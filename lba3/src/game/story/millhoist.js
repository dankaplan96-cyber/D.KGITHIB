// #27 PACE (docs/lba-maturity/PACE-2627.md): Oku's sack hoist on the old mill, chapter 14 (the network, network.js).
// Chapter 3 braked the old mill, climbed its stair-stones and took the cog from its gearbox; since then the sails turn
// nothing but Oku's sack hoist. So the second visit goes the other way round: leave the sails turning and ride the
// hoist's sling up (a short seen ride: up the rope, along the jib, down onto the gallery). Up there the sail shaft spins
// too fast to clip the relay on; one pulse of Baldino's tool at the gearbox stalls it for a few seconds, long enough to
// set the relay (a miss costs a recharge). The old way still works: the brake (the ball, or the pulse from the ground)
// holds her still, the hoist stops with her, and the stones go up as in chapter 3; the hop-pack too.
// Built from the story's side off zeelich.js's millTop (the gearbox on the gallery, R.millTop: the tower's centre is 3.3 m
// back from it) and mills[0]; no colliders, 6 meshes, shown once the network chapter is reached (chapter 3's climb is
// untouched). Nothing is saved but the chapter's own flags (c10_okuAsk, c10_millBraked, c10_mill): the ride and the
// stall are transient (a load puts the sling at the foot and the sails turning, as the flags say).
import * as THREE from 'three';
import { cyl, torus, MAT } from '../props.js';
import { compose } from '../kit.js';

const ANG = 4.45;                   // round the tower (zeelich.js buildMill: 0 the gearbox, 0.9-3.73 the stones, -0.95 the sails)
const R_OUT = 4.75, R_IN = 3.45;    // the rope, outside the railing (4.1); the gallery's planks under the sling (3.45)
const JIB_Y = 2.55;                 // the jib over the gallery's planks, under the cap
const TOP_Y = 1.35;                 // the sling's plank at the top of its rise: clear of the railing (1.1)
const RISE = 2.4, ALONG = 1.45;     // m/s up the rope, along the jib (and back)
const LAND_S = 0.4;                 // s down onto the planks
export const STALL_S = 5;           // s the sail shaft stays stalled after a pulse at the gearbox

export class MillHoist {
  constructor(ch) { this.ch = ch; this.game = ch.game; this.st = { mode: 'rest', t: 0, ys: 0, rr: R_OUT }; this.stallT = 0; }
  get f() { return this.ch.f; }
  get Z() { return this.game.regions?.built('zeelich'); }
  mill() { return this.Z?.mills?.[0]; }
  // the tower's centre and the gallery's height (world), from the gearbox
  frame() { const mt = this.Z?.millTop; return mt ? { x: mt.x, z: mt.z - 3.3, y: mt.y, mt } : null; }
  at(r) { const F = this.frame(); return { x: F.x + Math.sin(ANG) * r, z: F.z + Math.cos(ANG) * r }; }
  turning() { const m = this.mill(); return !!m && m.spinning && !this.f.c10_millBraked; }
  onTop(y = this.game.hero.pos.y) { const F = this.frame(); return !!F && Math.abs(y - F.y) < 1.3; }
  active() { const f = this.f; return this.ch.isCur() && this.ch.room() === 'zeelich' && !!f.c10_okuAsk && !f.c10_mill; }

  // ---------------------------------------------------------------- props
  build() {
    const Z = this.Z, F = this.frame();
    if (this.G || !Z?.group || !F) return;
    const P = Z.group.position, G = new THREE.Group(); G.name = 'c10_hoist';
    G.position.set(F.x - P.x, F.y - P.y, F.z - P.z); G.rotation.y = ANG; Z.group.add(G);   // (local +z: out along ANG; y 0: the planks)
    const foot = this.at(R_OUT); this.y0 = this.game.physics.groundAt(foot.x, foot.z) - F.y;
    const wood = MAT.wood('dark'), iron = MAT.iron(), rope = MAT.flat('#c8b48a', 0.9);
    const mesh = (parent, mat, parts, shadow = true) => { const m = new THREE.Mesh(compose(parts), mat); m.castShadow = shadow; parent.add(m); return m; };
    // the jib out of the tower wall over the gallery, and its brace (tower radius ~2.05 m up there)
    const j0 = 1.95, j1 = R_OUT + 0.35, b0 = [2.1, JIB_Y - 1.45], b1 = [3.7, JIB_Y - 0.08];
    const bl = Math.hypot(b1[0] - b0[0], b1[1] - b0[1]), ba = Math.atan2(b1[0] - b0[0], b1[1] - b0[1]);
    mesh(G, wood, [[new THREE.BoxGeometry(0.16, 0.2, j1 - j0), 0, JIB_Y, (j0 + j1) / 2], [cyl(0.05, 0.05, bl, 6), 0, (b0[1] + b1[1]) / 2, (b0[0] + b1[0]) / 2, ba]]);
    // the pulley at the jib's end
    mesh(G, iron, [[torus(0.13, 0.03, 6, 14), 0, JIB_Y - 0.14, R_OUT, 0, Math.PI / 2], [cyl(0.02, 0.02, 0.2, 5), 0, JIB_Y - 0.14, R_OUT, 0, 0, Math.PI / 2]]);
    // moving: the trolley on the jib, the rope (a unit length, scaled), the sling (a plank on two short ropes to a hook)
    this.trolley = mesh(G, iron, [[new THREE.BoxGeometry(0.22, 0.12, 0.26), 0, 0, 0]], false);
    this.rope = mesh(G, rope, [[cyl(0.04, 0.04, 1, 6), 0, 0.5, 0]], false);
    this.sling = new THREE.Group(); G.add(this.sling);
    mesh(this.sling, wood, [[new THREE.BoxGeometry(0.62, 0.05, 0.36), 0, 0.025, 0]]);
    mesh(this.sling, rope, [[cyl(0.025, 0.025, 1.1, 4), -0.29, 0.58, 0, 0, 0, -0.27], [cyl(0.025, 0.025, 1.1, 4), 0.29, 0.58, 0, 0, 0, 0.27], [torus(0.06, 0.014, 5, 10), 0, 1.16, 0]], false);
    this.G = G;
    this.rest();
    this.show();
  }
  show() { if (this.G) this.G.visible = this.ch.reached(); }
  rest() { const S = this.st; S.mode = 'rest'; S.ys = this.y0 + 0.35; S.rr = R_OUT; this.pose(); }
  pose() {
    if (!this.G) return;
    const S = this.st, top = S.ys + 1.2, len = Math.max(0.05, JIB_Y - 0.06 - top);
    this.sling.position.set(0, S.ys, S.rr);
    this.trolley.position.set(0, JIB_Y - 0.12, S.rr);
    this.rope.position.set(0, top, S.rr); this.rope.scale.set(1, len, 1);
  }

  // ---------------------------------------------------------------- play
  interactables(consider, dist) {
    const h = this.game.hero, F = this.frame();
    if (!this.G || !F || !this.active()) return;
    if (this.st.mode === 'rest' && h.pos.y < F.y + this.y0 + 1.0) { const p = this.at(R_OUT); consider(dist(p.x, p.z), 1.3, { kind: 'c10hoist', label: 'p_c10_hoist' }); }
    // on the gallery with the shaft turning: the relay can't go on yet (network.js offers 'c10mill' once she is still)
    if (this.onTop() && !this.f.c10_millBraked && this.stallT <= 0) consider(dist(F.mt.x, F.mt.z), 1.8, { kind: 'c10millspin', label: 'p_relay' });
  }
  interact(it) {
    if (it.kind === 'c10hoist') { this.ride(); return true; }
    if (it.kind === 'c10millspin') { this.ch.chain([['hero', 'c10_mill_spin']]); return true; }
    return false;
  }
  // the sling: braked, it doesn't move; turning, Oku's word and up he goes
  ride() {
    const ch = this.ch;
    if (!this.turning()) { ch.chain([['hero', 'c10_hoist_still']]); return; }
    // (Oku's word on the first ride only: a second ride after a fall goes straight up)
    if (this.saidUp) { this.lift(); return; }
    this.saidUp = true;
    ch.chain([['oku', 'c10_hoist_up']], () => this.lift());
  }
  lift() {
    const g = this.game, h = g.hero, S = this.st, F = this.frame();
    if (!F || S.mode !== 'rest') return;
    S.mode = 'ride'; S.t = 0;
    const y1 = S.ys, d1 = Math.max(0.5, (TOP_Y - y1) / RISE), d2 = (R_OUT - R_IN) / ALONG, face = ANG + Math.PI;
    g.setState('cutscene');
    g.audio.play('liftWinch', this.at(R_OUT));
    g.cutscene = (dt) => {
      S.t += dt;
      const t = S.t;
      if (t < d1) { S.ys = y1 + (TOP_Y - y1) * (t / d1); S.rr = R_OUT; }
      else if (t < d1 + d2) { S.ys = TOP_Y; S.rr = R_OUT - (R_OUT - R_IN) * ((t - d1) / d2); }
      else { S.rr = R_IN; S.ys = TOP_Y * Math.max(0, 1 - (t - d1 - d2) / LAND_S); }
      this.pose();
      const p = this.at(S.rr);
      h.pos.set(p.x, F.y + S.ys + 0.05, p.z); h.angle = face; h.vy = 0; h.vel?.set(0, 0);
      h.rig.play('idle'); h.rig.update(dt, 0); h.sync();
      if (t >= d1 + d2 + LAND_S) {
        g.cutscene = null; g.setState('play');
        h.pos.y = F.y; h.onGround = true;
        g.audio.play('clunk', p);
        S.mode = 'return'; S.t = 0;
      }
    };
  }
  // a pulse from the gallery at the gearbox: the shaft stalls for a few seconds (true: the pulse was taken)
  pulse(o) {
    const F = this.frame(), m = this.mill(), f = this.f;
    if (!F || !m || !this.active() || f.c10_millBraked || !this.onTop(o.y - 1.1)) return false;
    const dx = F.mt.x - o.x, dz = F.mt.z - o.z, d = Math.hypot(dx, dz);
    if (d > o.range + 1.0) return false;
    if (d > 2.5 && (dx * o.fx + dz * o.fz) / d < Math.cos(o.cone + 0.3)) return false;   // (close to it, any facing)
    const first = this.stallT <= 0;
    this.stallT = STALL_S; m.setSpinning(false); m.speed = Math.min(m.speed, 0.05);
    this.game.particles.burst(F.mt.x, F.mt.y + 0.6, F.mt.z, '#9fe8ff', 12, 2);
    if (first) this.ch.chain([['oku', 'c10_mill_stall']]);
    return true;
  }
  // every frame of the chapter: the stall runs out (in play only: a line does not eat it), the empty sling goes home
  update(dt) {
    const g = this.game, S = this.st;
    if (this.stallT > 0 && g.state === 'play') {
      this.stallT -= dt;
      if (this.stallT <= 0) {
        this.stallT = 0;
        const f = this.f, m = this.mill();
        if (m && !f.c10_mill && !f.c10_millBraked) { m.setSpinning(true); if (this.ch.isCur() && this.ch.room() === 'zeelich') this.ch.chain([['oku', 'c10_mill_go']]); }
      }
    }
    if (S.mode === 'return' && this.G) {
      if (S.rr < R_OUT) S.rr = Math.min(R_OUT, S.rr + ALONG * dt);
      else if (S.ys > this.y0 + 0.35) S.ys = Math.max(this.y0 + 0.35, S.ys - RISE * dt);
      else S.mode = 'rest';
      this.pose();
    }
  }
  stalled() { return this.stallT > 0; }
  // a load or a scene change: the sling at the foot, no stall
  reset() { this.stallT = 0; if (this.G && this.st.mode !== 'ride') this.rest(); }
}
