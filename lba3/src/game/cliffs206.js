// PUZZLES-206 B (docs/lba-maturity/PUZZLES-206A.md; ?puzzles206=1, src/game/puzzles206.js): the Whispering Cliffs' old
// targets. Today one target stands under the cliff and Mira says to hit it. With the switch three stand there, alike
// (the same board, the same dull hoop, still on their pins); Mira only passes on Doran's grandad's saying ("the right old
// target ... he never said which"). Only one is still tied to the stones: its rope runs taut from its post into the rock,
// the other two hang loose, rotted through. When the wind gets up (the cliffs "whisper"), something under the edge grinds,
// dust puffs where the stones lie buried and the live board jerks on its rope. Watch, then throw at that one.
//   - the live one is the old target (world.js W.target, main.js hitTarget): its hit raises the stones as before, its
//     flag (`target`) is the outcome, so a save from either mode loads in the other;
//   - a ball at an old one: a hollow knock; Twinsen's lines climb a ladder (hollow; rotted rope and "which one tugs when
//     the wind blows?"; the third: a gust at once, the live one jumps and its hoop lights as the old target's did);
//   - E by a post: Twinsen looks at its rope (taut into the rock, or loose and rotten): the clue at any time;
//   - a gust on arriving, every ~10 s while he is near, and soon after a miss: nobody waits long; after 90 s near it
//     unsolved, the live hoop lights (the floor); `p206_postMiss` counts the misses (only tries; ignored when off).
// Cost: the two old targets and the three ropes are one group, merged: two draws (plain parts, the painted faces).
import * as THREE from 'three';
import { P206 } from './puzzles206.js';
import { t } from './i18n.js';
import { mergeStatic } from '../engine/merge.js';
import './text/puzzles206.js';

// the two old targets, from the live one (POI.target, at the cliff's foot): on the same grass ledge, west of the
// stones' line (the nearest risen stone 3 m off), clear of the pipeline's legs (≥ 1.9 m); the hit spheres (1.0 m round an
// old board, 1.25 m round the live one) more than 1.4 m apart
export const OLD_POSTS = [{ dx: -3.8, dz: 1.0, tilt: 0.09 }, { dx: -2.4, dz: 4.4, tilt: -0.06 }];
const DUD_R = 1.0;
const NEAR = 24, ARRIVE = 15, GUST_EVERY = [9, 13], FLOOR_T = 90;
// the live rope runs from its board's pin toward the cliff (−z) and into a crack at the rock's foot: the first spot that
// way where the ground stands ROPE_RISE over the post's
const ROPE_DIR = { x: 0.08, z: -1 }, ROPE_RISE = 0.45, ROPE_MAX = 4;

// built by world.js beside the live target (with the switch only): the two old ones, the ropes. `face` is the live
// target's painted face material (shared: no new texture), `wood` its post's.
export function buildOldPosts206(W, { scene, physics, H, T, face, wood }) {
  const grp = new THREE.Group(); scene.add(grp);
  const dull = new THREE.MeshStandardMaterial({ color: '#6e4e34', roughness: 0.8 });
  const straw = new THREE.MeshStandardMaterial({ color: '#c8a464', roughness: 0.9 });
  const rope = new THREE.MeshStandardMaterial({ color: '#9c8458', roughness: 0.95 });
  const put = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; grp.add(o); return o; };
  // a rope from a to b (a straight piece: taut, or one of the pieces of a slack one)
  const ropeSeg = (a, b, r = 0.022) => {
    const d = new THREE.Vector3(b.x - a.x, b.y - a.y, b.z - a.z), len = d.length();
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 5), rope);
    o.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); o.castShadow = true; grp.add(o);
  };
  const posts = [];
  for (const P of OLD_POSTS) {
    const x = T.x + P.dx, z = T.z + P.dz, g = H(x, z), ty = g + 1.9, foot = ty - 0.6;
    put(new THREE.CylinderGeometry(0.07, 0.12, foot - g, 8), wood, x, (g + foot) / 2, z);
    for (const s of [-1, 1]) put(new THREE.CylinderGeometry(0.045, 0.055, 1.18, 6), wood, x, g + 0.55, z + s * 0.27, -s * Math.atan2(0.42, 1.1));
    // the board on its pin, a little askew (the live one hangs straight until the wind pulls it)
    const b = new THREE.Group(); b.position.set(x, foot, z); b.rotation.order = 'ZYX'; b.rotation.y = Math.PI / 2; b.rotation.z = P.tilt; grp.add(b);
    const part = (geo, m, py, pz, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(0, py + 0.6, pz); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; b.add(o); };
    part(new THREE.CylinderGeometry(0.56, 0.56, 0.11, 28).rotateX(Math.PI / 2), straw, 0, 0);
    part(new THREE.CircleGeometry(0.52, 32), face, 0, 0.062); part(new THREE.CircleGeometry(0.52, 32), face, 0, -0.062, Math.PI);
    part(new THREE.TorusGeometry(0.575, 0.045, 8, 36), dull, 0, 0);
    part(new THREE.BoxGeometry(0.1, 0.2, 0.18), wood, -0.62, 0);
    // its rope: tied on at the post's middle, rotted through, a short end hanging and a piece lying in the grass
    const knot = { x: x + 0.08, y: g + 1.22, z: z - 0.06 }, end = { x: x + 0.16, y: g + 0.5, z: z - 0.2 };
    ropeSeg(knot, end);
    ropeSeg({ x: x + 0.5, y: H(x + 0.5, z - 0.9) + 0.03, z: z - 0.9 }, { x: x + 0.1, y: H(x + 0.1, z - 1.6) + 0.03, z: z - 1.6 });
    physics.add({ type: 'cyl', x, z, r: 0.25, top: g + 2.4, seeThrough: true });
    posts.push({ x, y: ty, z, live: false });
  }
  // the live one's rope: from its post into a crack in the cliff, taut
  const g0 = H(T.x, T.z), a = { x: T.x + 0.08, y: g0 + 1.22, z: T.z - 0.06 };
  let k = 0.8; while (k < ROPE_MAX && H(T.x + ROPE_DIR.x * k, T.z + ROPE_DIR.z * k) < g0 + ROPE_RISE) k += 0.1;
  const into = { x: T.x + ROPE_DIR.x * k, z: T.z + ROPE_DIR.z * k }; into.y = H(into.x, into.z) + 0.12;
  ropeSeg(a, into, 0.026);
  put(new THREE.TorusGeometry(0.07, 0.02, 5, 10), dull, into.x, into.y, into.z + 0.03);   // (the iron ring it is tied to)
  mergeStatic(grp, { recolor: true, retex: true });
  posts.push({ x: T.x, y: T.y, z: T.z, live: true });
  W.posts206 = { posts, into, grp };
  return W.posts206;
}

// the puzzle's play (story/index.js: interactables, interact, update; main.js: ballHit, aimTargets)
export class Cliffs206 {
  constructor(story) { this.story = story; this.game = story.game; this.gustT = 3; this.nearT = 0; this.tw = null; this.g = null; this.arrived = false; this.gustSaid = false; }
  get on() { return P206 && !!this.game.world?.posts206 && !!this.game.world.target; }
  live() { const W = this.game.world; return this.on && !W.target.hit; }
  heroNear(r) { const g = this.game, T = g.world.target, h = g.hero; return !g.room && Math.hypot(h.pos.x - T.x, h.pos.z - T.z) < r; }
  // (a line as [speaker, key], as the chapters' chains: tools/voices/dub.mjs finds the keys to dub by that form)
  say([, key], done = null) { const g = this.game; g.say('n_hero', t(key), done, g.hero); }

  interactables(consider, dist) {
    if (!this.live() || this.game.room) return;
    for (const p of this.game.world.posts206.posts) consider(dist(p.x, p.z), 1.9, { kind: 'oldpost206', label: 'p_look', post: p, x: p.x, z: p.z });
  }
  interact(it) {
    if (it.kind !== 'oldpost206') return false;
    this.say(['hero', it.post.live ? 'p206_cl_look_live' : 'p206_cl_look_dead']);
    return true;
  }
  // the old ones curve the ball as the live one does (main.js ballAimTargets): the ball does not pick for him
  aimTargets() { return this.live() ? this.game.world.posts206.posts.filter((p) => !p.live) : []; }
  // a ball at an old one (main.js ballHitTest, before the live target's own test)
  ballHit(p) {
    if (!this.on || this.game.room) return null;
    for (const q of this.game.world.posts206.posts) {
      if (q.live || Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) >= DUD_R) continue;
      if (!this.game.world.target.hit) this.miss();
      return { material: 'wood', result: 'hit' };   // (a hollow knock: no switch's 'pling')
    }
    return null;
  }
  miss() {
    const g = this.game, f = g.flags, n = f.p206_postMiss = (f.p206_postMiss || 0) + 1;
    if (n >= 3) { this.lit = true; this.gustT = 0.6; this.strong = true; }
    else this.gustT = Math.min(this.gustT, 3.2);
    this.pendingLine = { t: 0.5, line: ['hero', n >= 3 ? 'p206_cl_dud3' : n === 2 ? 'p206_cl_dud2' : 'p206_cl_dud1'] };
    g.save(false);
  }
  // the gust: the whistle and the dust blown in from the sea; a moment later the grind under the edge, dust where the
  // stones lie buried, and the live board jerks on its rope
  gust() {
    const g = this.game;
    g.audio.play('gust');
    this.g = { t: 0, n: 0, pulled: false };
  }
  update(dt) {
    if (!this.on) return;
    const g = this.game, W = g.world, T = W.target, f = g.flags;
    const D = T.disc;
    // the live board: still on its pin until the rope pulls it (world.js leaves its rocking to this with the switch)
    if (this.tw != null) {
      this.tw += dt; const A = this.strong ? 0.5 : 0.32;
      D.rotation.z = -A * Math.sin(this.tw * 13) * Math.exp(-this.tw * 2.6);
      if (this.tw > 2.2) { this.tw = null; this.strong = false; D.rotation.z = 0; }
    } else if (!T.hit && D.rotation.z !== 0) D.rotation.z = 0;
    // its hoop lit (the floor: the third miss, or 90 s near it unsolved): as the old target's glowed before it was hit
    if (!T.hit && (this.lit || (f.p206_postMiss || 0) >= 3) && T.ringMat.emissive.getHex() === 0) { T.ringMat.color.set('#ff8a2a'); T.ringMat.emissive.set('#ff6a00'); }
    if (T.hit) { this.g = null; return; }
    if (g.state !== 'play' || g.trans || g.room) return;
    if (this.pendingLine && (this.pendingLine.t -= dt) <= 0) { const l = this.pendingLine.line; this.pendingLine = null; this.say(l); return; }
    // the gust's running parts
    if (this.g) {
      const G = this.g; G.t += dt;
      const x0 = T.x - 9, gr = W.physics.groundAt(T.x, T.z);
      while (G.n < 30 && G.t > G.n * 0.014) {
        G.n++;
        const leaf = G.n % 4 === 0, z = T.z + (Math.random() - 0.3) * 9, y = gr + 0.3 + Math.random() * 2.4;
        g.particles.spawn({ x: x0 + Math.random() * 2, y, z, vx: 7 + Math.random() * 3, vy: (Math.random() - 0.4) * 0.8, vz: (Math.random() - 0.5) * 1.2,
          color: leaf ? '#7fa052' : '#d9cfae', a: leaf ? 0.95 : 0.55, s0: leaf ? 0.09 : 0.07, s1: leaf ? 0.08 : 0.16, life: 2.0 + Math.random() * 0.6, drag: 0.25, drift: 0.8, add: 0, cell: 1, fi: 0.1, fo: 0.4 });
      }
      if (!G.pulled && G.t > 0.5) {
        G.pulled = true;
        const S = W.stones || [], s1 = S[1] || S[0];
        if (s1) g.audio.play('grind', { x: s1.c.x, z: s1.c.z });
        for (const s of S.slice(0, 3)) g.particles.burst(s.c.x, s.ground + 0.35, s.c.z, '#8a7458', 6, 0.9);
        g.audio.play('ropeCreak', T);
        this.tw = 0;
      }
      if (G.t > 2.4) {
        this.g = null;
        if (!this.gustSaid && this.heroNear(ARRIVE + 3)) { this.gustSaid = true; this.say(['hero', 'p206_cl_gust']); }
      }
    }
    // near the targets: the first gust soon after arriving (his line first, once Mira's saying is known), then every ~10 s
    if (!this.heroNear(NEAR)) { this.arrived = this.arrived && this.heroNear(NEAR + 10); return; }
    this.nearT += dt;
    if (this.nearT > FLOOR_T) this.lit = true;
    if (!this.arrived && this.heroNear(ARRIVE)) {
      this.arrived = true; this.gustT = Math.min(this.gustT, 2.2);
      if (!this.arriveSaid && (f.c1_map || f.c1_task)) { this.arriveSaid = true; this.say(['hero', 'p206_cl_arrive']); return; }
    }
    if (!this.g && (this.gustT -= dt) <= 0) { this.gustT = GUST_EVERY[0] + Math.random() * (GUST_EVERY[1] - GUST_EVERY[0]); this.gust(); }
  }
}
