// SPELLS-613 (the user's decisions of 7.12, docs/lba-maturity/SPELLS-613.he.md): Twinsen's spells on the main path, and
// a new one of our own, the wind gust. This module is the gust itself; where each spell is given, the puzzles and the
// catch-up for old saves are story/spells613.js.
//
//   The switch: `?spells613=old` gives the game exactly as before (no gust, lightning and the ward optional again).
//
//   Wind gust (ARMS.wind in weapons.js: 2 magic, a cooldown of 1 s, as lightning's): a cone of air from Twinsen's hand,
//   7 m long and about 70 degrees wide. It
//     - pushes enemies back (their own knock-back, weighed: a mite flies, a guard staggers, a heavy drone barely moves)
//       and stops their charge for a moment; it never hurts;
//     - sends their bolts back the way they came (as the glove's punch does), harmless to him;
//     - acts on the wind sites the story places (`addSite`): a fire it puts out, a fan or a windmill it turns, a drift of
//       sand or leaves it blows away. Each site says what it does when the wind reaches it. A site with a face (a fan's
//       blades) turns only for a gust blown into that face; one blown across it rattles it (`glance`), costs nothing.
//   With nothing in reach the gust is a puff at the fingertips and costs no magic (as lightning with no target).
//   Cast with the attack key once it is in hand (the weapon cycle, the wheel, or E in the inventory), in the shooting
//   pose every spell uses (rig 'pulse': weapons.js fire plays it). Its look: pale swirling bands and dust carried
//   forward, all scene meshes (nothing parented to the character, no added bones or triangles on him).
//   Its sound: a rushing noise swept up and down (our own synthesis, as the other spells').
import * as THREE from 'three';
import { angleDiff } from '../engine/math.js';
import { SPELLSUNIQUE, WindFx } from './spellsunique.js';   // (SPELLS-UNIQUE-2112: streaks and leaves from his palms; ?spellsunique=old: the swirl bands)

const Q = (() => { try { return globalThis.location?.search || ''; } catch { return ''; } })();
export const SPELLS613 = !/[?&]spells613=old\b/.test(Q);

// how hard the gust throws an enemy back (m/s), by its build: a mite flies, a hovering drone drifts, a broad crawler or a
// sentry barely shifts, a guardian stands (read from the actor's own fields: no import of enemies.js here)
const push = (e) => {
  const k = e.def?.kind, r = typeof e.bodyR === 'object' ? e.bodyR?.r ?? 0.5 : e.bodyR ?? 0.5;
  if (k === 'sentry') return 0;                       // (bolted down: only its bolts go back)
  if (k === 'guardian' || r > 1.2) return 2;
  if (r > 0.75) return 5;                             // (a crawler, a hauler)
  if (k === 'guard' || k === 'guardG' || k === 'fclone') return 11;
  if (k === 'gdog') return 15;
  return 'hover' in e ? 12 : 20;                      // (a drone drifts; a mite flies: ~2.5 m, as knockback eases off at 8/s)
};

// the swirl: a thin open arc, shared by every gust
let ARC_GEO = null;
const arcGeo = () => (ARC_GEO ??= new THREE.TorusGeometry(0.55, 0.022, 3, 16, 2.1).rotateX(Math.PI / 2));

export class Wind {
  constructor(game) {
    this.game = game;
    this.sites = [];     // { id, kind, x, y, z, r, h, room, hit(o) → bool, tick?(dt) }
    this.bands = [];     // the swirls in the air: { m, t, life, v }
    this.mat = new THREE.MeshBasicMaterial({ color: '#eef8ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    this.stats = { casts: 0, puffs: 0, pushed: 0, bolts: 0, sites: 0, lastHits: [] };
    if (SPELLSUNIQUE) this.wfx = new WindFx(game);
  }
  get h() { return this.game.hero; }
  def() { return this.game.weapons ? this.game.weapons.def('wind') : null; }

  // a site the gust acts on (the story's: story/spells613.js). Returns it.
  addSite(s) { this.sites = this.sites.filter((o) => o.id !== s.id); this.sites.push(s); return s; }
  removeSite(id) { this.sites = this.sites.filter((o) => o.id !== id); }
  site(id) { return this.sites.find((o) => o.id === id) || null; }

  // the scene the hero is in: a room's id, or null outdoors (a site names its room, or none)
  here() { return this.game.room?.id ?? null; }
  // is a point in the gust's cone from (ox, oz) facing (fx, fz)? Its reach grows by the thing's own radius
  inCone(ox, oz, fx, fz, x, z, r = 0) {
    const D = this.def(), dx = x - ox, dz = z - oz, d = Math.hypot(dx, dz);
    if (d > D.range + r) return false;
    if (d < 0.9 + r) return true;   // (right in front of his hand: always caught)
    const a = Math.atan2(dx, dz), f = Math.atan2(fx, fz);
    return Math.abs(angleDiff(f, a)) <= D.cone + Math.atan2(r, d);
  }
  // what a gust from here, this way, would reach (no magic spent: the tests and the HUD ask too)
  reach(aim) {
    const g = this.game, h = this.h, D = this.def();
    const fx = aim.x, fz = aim.z, l = Math.hypot(fx, fz) || 1;
    const o = { x: h.pos.x, y: h.pos.y + 1.1, z: h.pos.z, fx: fx / l, fz: fz / l };
    const enemies = [], bolts = [], sites = [], glance = [];
    for (const e of g.enemies) {
      if (!e.alive || !e.present) continue;
      if (Math.abs((e.pos.y ?? 0) - h.pos.y) > 3) continue;
      if (!this.inCone(o.x, o.z, o.fx, o.fz, e.pos.x, e.pos.z, e.radius || 0.5)) continue;
      if (!g.physics.lineOfSight(o.x, o.y, o.z, e.pos.x, e.pos.y + 0.8, e.pos.z)) continue;
      enemies.push(e);
    }
    for (const b of g.bolts?.list || []) {
      if (b.reflected) continue;
      const p = b.m.position;
      if (p.y < h.pos.y - 0.4 || p.y > h.pos.y + 3) continue;
      if (this.inCone(o.x, o.z, o.fx, o.fz, p.x, p.z, 0.3)) bolts.push(b);
    }
    const room = this.here();
    for (const s of this.sites) {
      if ((s.room ?? null) !== room || s.done?.()) continue;
      if (s.when && !s.when()) continue;
      if (Math.abs((s.y ?? h.pos.y) - (h.pos.y + 1)) > (s.h ?? 3)) continue;
      if (!this.inCone(o.x, o.z, o.fx, o.fz, s.x, s.z, s.r ?? 0.6)) continue;
      // (a faced site: the gust must blow into its face, within ~55 degrees of square on)
      if (s.face && -(o.fx * s.face.x + o.fz * s.face.z) < 0.57) { glance.push(s); continue; }
      sites.push(s);
    }
    return { o, enemies, bolts, sites, glance, any: enemies.length + bolts.length + sites.length > 0 };
  }
  // the spell (weapons.js fire calls this with the aim, after the pose; it checks the magic first): true when cast
  cast(aim) {
    const g = this.game, h = this.h, D = this.def();
    const R = this.reach(aim), { o } = R;
    h.angle = Math.atan2(o.fx, o.fz);
    if (!R.any) {
      // nothing to blow: a puff at the fingertips, no magic spent (a faced site blown across: it rattles, and says so)
      this.stats.puffs++;
      this.fx(o, 0.45);
      g.audio?.play?.('notReady');
      for (const s of R.glance) s.glance?.({ ...o, wind: this });
      return false;
    }
    h.mp -= D.mp;
    this.stats.casts++;
    this.fx(o, 1);
    this.sound();
    const hits = [];
    for (const e of R.enemies) {
      const k = push(e), a = Math.atan2(e.pos.x - o.x, e.pos.z - o.z);
      if (e.kb && k > 0) e.kb.set(Math.sin(a) * k, Math.cos(a) * k);
      // (a check in its stride: a wind-up is broken off and its next attack put off a little; never a stun, no damage)
      if (e.state === 'windup' && k >= 3) { e.state = 'chase'; e.stateT = 0; if (e.ring) e.ring.visible = false; g.combatDir?.done(e); }
      if (typeof e.coolT === 'number') e.coolT = Math.max(e.coolT, 0.6);
      g.particles.burst(e.pos.x, e.pos.y + 0.6, e.pos.z, '#e8f2ff', 5, 1.0);
      this.stats.pushed++; hits.push('enemy:' + (e.id || e.def?.id || '?'));
    }
    for (const b of R.bolts) {
      b.reflected = true;
      const sp = Math.max(12, b.v.length());
      b.v.set(o.fx, 0, o.fz).multiplyScalar(sp);
      b.life = 2.2; b.dmg = 0;
      b.m.lookAt(b.m.position.clone().add(b.v));
      this.stats.bolts++; hits.push('bolt');
    }
    for (const s of R.sites) {
      if (s.hit?.({ ...o, wind: this })) { this.stats.sites++; hits.push('site:' + s.id); }
    }
    this.stats.lastHits = hits;
    if (R.enemies.length) g.camRig?.shake?.(0.08);
    return true;
  }
  // the look: pale bands swirling forward, dust in the cone
  fx(o, k = 1) {
    const g = this.game, P = g.particles, D = this.def();
    // (SPELLS-UNIQUE-2112: from his palms, held out at the chest in the 'castWind' pose: streaks of air and leaves)
    if (this.wfx) this.wfx.emit({ x: o.x + o.fx * 0.45, y: o.y + 0.2, z: o.z + o.fz * 0.45, fx: o.fx, fz: o.fz }, D.range, k);
    const n = this.wfx ? 0 : k >= 1 ? 5 : 2;
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(arcGeo(), this.mat.clone());
      m.renderOrder = 6; m.frustumCulled = false;
      const side = (i - (n - 1) / 2) * 0.32;
      m.position.set(o.x + o.fx * 0.6 + o.fz * side, o.y + (i % 2 ? 0.25 : -0.15), o.z + o.fz * 0.6 - o.fx * side);
      m.rotation.set((Math.random() - 0.5) * 0.7, Math.atan2(o.fx, o.fz), (Math.random() - 0.5) * 0.9);
      m.scale.setScalar(0.5);
      g.scene.add(m);
      const sp = (k >= 1 ? D.range : 2.2) / 0.5;
      this.bands.push({ m, t: -i * 0.04, life: k >= 1 ? 0.5 : 0.3, v: new THREE.Vector3(o.fx * sp * (0.8 + Math.random() * 0.3), 0.3, o.fz * sp * (0.8 + Math.random() * 0.3)), grow: k >= 1 ? 3.2 : 1.4 });
    }
    if (!P?.spawn) return;
    const cnt = k >= 1 ? 22 : 6;
    for (let i = 0; i < cnt; i++) {
      const sp = (k >= 1 ? 9 : 3.5) * (0.6 + Math.random() * 0.5), s = (Math.random() - 0.5) * 1.3;
      const vx = (o.fx + o.fz * s * 0.6) * sp, vz = (o.fz - o.fx * s * 0.6) * sp;
      P.spawn({ x: o.x + o.fx * 0.4, y: o.y - 0.2 + Math.random() * 0.6, z: o.z + o.fz * 0.4, vx, vy: 0.2 + Math.random() * 0.5, vz,
        color: i % 3 ? '#f2f6fa' : '#d8cdb8', a: 0.32, s0: 0.12, s1: 0.55 + Math.random() * 0.3, life: 0.45 + Math.random() * 0.25, drag: 1.6, drift: 0.6, add: 0.15, cell: 1, fi: 0.1, fo: 0.35 });
    }
  }
  // a rush of air, swept up then down (ACTION-SOUND-2's way: our own voices)
  sound() {
    const au = this.game.audio;
    if (!au?.ctx || au.ctx.state !== 'running' || !au._burst) return;
    au._burst({ dur: 0.5, vol: 0.2, f: 420, f1: 1500, type: 'bandpass', q: 0.9, atk: 0.06 });
    au._burst({ dur: 0.38, vol: 0.12, f: 1600, f1: 380, type: 'bandpass', q: 1.2, at: 0.16, atk: 0.04 });
    au._tone({ type: 'sine', f0: 210, f1: 150, dur: 0.35, vol: 0.03, at: 0.02 });
  }
  update(dt) {
    this.wfx?.update(dt);
    for (let i = this.bands.length - 1; i >= 0; i--) {
      const B = this.bands[i]; B.t += dt;
      if (B.t < 0) { B.m.visible = false; continue; }
      B.m.visible = true;
      const u = B.t / B.life;
      if (u >= 1) { this.game.scene.remove(B.m); B.m.material.dispose(); this.bands.splice(i, 1); continue; }
      B.m.position.addScaledVector(B.v, dt);
      B.m.rotation.z += dt * 5;
      B.m.scale.setScalar(0.5 + u * B.grow);
      B.m.material.opacity = 0.55 * Math.sin(Math.PI * Math.min(1, u * 1.15));
    }
    const h = this.h, room = this.here();
    for (const s of this.sites) if (s.tick && (s.room ?? null) === room && Math.hypot(s.x - h.pos.x, s.z - h.pos.z) < (s.tickR ?? 70)) s.tick(dt);
  }
  // a scene change: the swirls go (the sites stay: they belong to their places)
  reset() { for (const B of this.bands) { this.game.scene.remove(B.m); B.m.material.dispose(); } this.bands = []; this.wfx?.reset(); }
}
