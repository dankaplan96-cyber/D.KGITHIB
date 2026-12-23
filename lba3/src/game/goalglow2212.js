// GOALGLOW-2212 (the owner, 22.12, looking for the tour cart's lever: "make sure in the whole game that the things the
// player needs are marked and clear, well but not too much"): the goal's own thing glints softly where it lies.
//   - what: the nearest star of the goal (story.markers(), every chapter's own; never a quiet one, which a step keeps back
//     until he asks the Hint), and only when E does something there, or the ball: a thing to take, turn, open, use or hit. Not people, not
//     signs and looks, not a bare place on the map
//   - when: he plays, within FAR m of it and not yet at it (there E's prompt says it); it fades in and out, nothing jumps
//     never in a fight (nothing is looked for then: no work and no memory taken while he fights)
//   - how: one warm glow and one small glint, two sprites for the whole game; no light, no arrow, no sound
// Whether E does something there is asked of the game itself (Game.findInteractable, read as if he stood by the star),
// once for a star and again every few seconds. `?goalglow=old`: none.
import * as THREE from 'three';
import { glowSprite } from './interiors.js';
export const GOALGLOW = typeof location === 'undefined' || !/[?&]goalglow=old\b/.test(location.search);
const FAR = 14, NEAR = 1.7, ON = 1.0, ASK = 3, LOOK = 0.4;

// (its own soft disc: the shared glow's rim showed as a ball in a dark room, the lane's pump room; this one runs out to
//  nothing well before its edge)
let SOFT = null;
function soft() {
  if (SOFT) return SOFT;
  const n = 64, px = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) { const r = Math.min(1, Math.hypot((i % n) - 31.5, Math.floor(i / n) - 31.5) / 31), v = 0.5 + 0.5 * Math.cos(Math.PI * r); px[i * 4] = px[i * 4 + 1] = px[i * 4 + 2] = 255; px[i * 4 + 3] = Math.round(255 * v ** 2.6); }
  SOFT = new THREE.DataTexture(px, n, n); SOFT.magFilter = SOFT.minFilter = THREE.LinearFilter; SOFT.needsUpdate = true;
  return SOFT;
}

export class GoalGlow {
  constructor(game) { this.g = game; this.k = 0; this.t = 0; this.look = 0; this.at = null; this.known = new Map(); this.shown = 0; }
  // what the ball has to hit at a star (a bell, a latch, a plate): its point, or null
  target(m) {
    let best = null, bd = ON;
    for (const t of this.g.ballAimTargets()) { if (t.enemy || t.done || !Number.isFinite(t.y)) continue; const d = Math.hypot(t.x - m.x, t.z - m.z); if (d < bd) { bd = d; best = t; } }
    return best && { x: best.x, y: best.y - 0.5, z: best.z, what: 'ball' };
  }
  // the thing E would use at a star: its point, or null
  thing(m) {
    const hit = this.target(m); if (hit) return hit;
    if (m.glint) return m.glint;   // (PUMPSTAR-2212: the star says itself where its glint stands: the middle of a board, the place between two things to choose from)
    const g = this.g, h = g.hero, key = `${g.room?.id || ''}:${m.x.toFixed(1)},${m.z.toFixed(1)}`, was = this.known.get(key);
    if (was && g.time - was.t < ASK && g.time >= was.t) return was.p;
    const ox = h.pos.x, oy = h.pos.y, oz = h.pos.z, oa = h.angle, d = Math.hypot(ox - m.x, oz - m.z) || 1; let p = null;
    try {
      const x = m.x + (ox - m.x) / d * 0.4, z = m.z + (oz - m.z) / d * 0.4, y = Number.isFinite(m.y) ? m.y : g.physics.groundAt(x, z, oy + 1.2);
      h.pos.x = x; h.pos.z = z; h.pos.y = Number.isFinite(y) && Math.abs(y - oy) < 4 ? y : oy; h.angle = Math.atan2(m.x - x, m.z - z);
      g.findInteractable();
      const C = g._pick; let bd = ON;
      for (let i = 0; i < C.n; i++) { const o = C.o[i]; if (!o || o.kind === 'npc' || g.notGoalKind(o.kind) || !(C.x[i] === C.x[i])) continue; const e = Math.hypot(C.x[i] - m.x, C.z[i] - m.z); if (e < bd) { bd = e; p = { x: C.x[i], z: C.z[i], y: h.pos.y, what: o.what || o.kind }; } }
      if (p && m.glintAt) Object.assign(p, m.glintAt);   // (GLINTAT-2312: the star knows where on the thing it shows, once E does something there: the brake's knob, the console's screen, the ticket, the arch over the wall before it. y: 0.5 m under it, as a floor's)
    } finally { h.pos.x = ox; h.pos.y = oy; h.pos.z = oz; h.angle = oa; }
    if (this.known.size > 60) this.known.clear();
    this.known.set(key, { t: g.time, p });
    return p;
  }
  find() {
    const g = this.g, h = g.hero; let best = null, bd = FAR;
    for (const m of g.story?.markers?.() || []) { if (!m || m.kind !== 'star' || m.quiet || !Number.isFinite(m.x) || !Number.isFinite(m.z)) continue; const d = Math.hypot(m.x - h.pos.x, m.z - h.pos.z); if (d < bd) { bd = d; best = m; } }
    return best && this.thing(best);
  }
  update(dt) {
    const g = this.g, h = g.hero, play = g.state === 'play' && !g.cine && !g.heroHold && !h?.dead && !g.benching;
    this.t += dt;
    if (play && (this.look -= dt) <= 0) { this.look = LOOK; const p = g.inFight?.() ? null : this.find(); if (!p) this.to = null; else if (!this.to || Math.hypot(p.x - this.to.x, p.z - this.to.z) > 0.05) this.to = p; }
    const same = this.at && this.to && Math.hypot(this.at.x - this.to.x, this.at.z - this.to.z) < 0.1 && this.room === g.room;
    const want = play && same && Math.hypot(h.pos.x - this.at.x, h.pos.z - this.at.z) > NEAR ? 1 : 0;
    this.k += Math.max(-dt * 3, Math.min(dt * 1.4, want - this.k));
    if (this.k < 0.01) { this.k = 0; if (this.to && !same) { this.at = this.to; this.room = g.room; } }
    if (!this.k) { if (this.a?.visible) this.a.visible = this.b.visible = false; return; }
    if (!this.a) { this.a = glowSprite('#ffcf7a', 1.25, 0); this.b = glowSprite('#fff6dc', 0.3, 0); this.a.renderOrder = this.b.renderOrder = 3; this.a.material.map = soft(); g.scene.add(this.a, this.b); }
    const c = g.camera.position, dx = c.x - this.at.x, dy = c.y - this.at.y, dz = c.z - this.at.z, l = Math.hypot(dx, dy, dz) || 1, o = 0.5;
    // (a little toward the camera, so the thing itself does not cut it in half)
    for (let n = 0; n < 2; n++) { const s = n ? this.b : this.a; s.visible = true; s.position.set(this.at.x + dx / l * o, this.at.y + 0.5 + dy / l * o, this.at.z + dz / l * o); }
    this.a.material.opacity = this.k * (0.3 + 0.1 * Math.sin(this.t * 2.4));
    const w = Math.max(0, Math.sin(this.t * 1.9)); this.b.material.opacity = this.k * 0.85 * w ** 6; this.b.scale.setScalar(0.2 + 0.25 * w ** 6);
    this.shown++;
  }
}
