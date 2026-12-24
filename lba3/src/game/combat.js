// Combat: every tunable number in one place, the input buffer, targeting (soft target + lock-on), the
// attack director (how many enemies may attack at once, the grace period after a scene change), and the
// hero's combat controller (melee moves with startup / active / recovery, the dodge, the ball throw and
// its charge, the pulse tool, weapon swapping).
//
// Rules worth knowing when balancing:
//  - Melee damage lands only during a move's active frames, along the swept arc of the strike; a target
//    is hit at most once per move. The forward step stops short of the target and goes through physics.
//  - One buffered press, kept for COMBAT.buffer seconds. Presses during dialogue, pause or a transition are
//    dropped (the buffer is cleared whenever play resumes).
//  - The dodge cancels recovery, never startup or active frames. Its invulnerability covers the middle of
//    the hop only; a short cooldown keeps it from being the only answer.
//  - The ball: see MagicBall in actors.js for the flight rules (substepped collision, ricochets, return).
import * as THREE from 'three';
import { angleDiff, clamp } from '../engine/math.js';
import { PAD1412 } from '../engine/input.js';
import { SPELLS613 } from './spells613.js';
import { TEMPLE163, NOLENS } from './temple161plan.js';
import { CH19 } from './ch1718.js';   // (CH19: the Cold Flask joins the tools)

// AIM-KEEP: the score margin (3 × rad + distance share) the marked target keeps over a new one (~2.3° of aim);
// AIM-AHEAD: how much more squarely (rad, ~10°) a switch or target must be aimed at than an enemy in the cone to take the ball
const KEEP_AIM = 0.12, AIM_AHEAD = 0.17;
// NODE-308 (found while looking into a report from the well's crystals, docs/lba-maturity/NODE-308.md): a ball-key press
// during a throw's follow-through (from the ball leaving the hand until the arm comes back, 0.2 s) was dropped without a
// sound: no throw at all. A throw at something close (a crystal 1.6 m off) comes home before the arm does, so a quick
// next press with the aim already on the next thing (the mouse, a stick, a lock) fell there; turning by the arrows
// usually outlasts it. The press is now kept, as the attack button's always has been (COMBAT.buffer), and throws once
// the arm is back and the ball is in hand; it never recalls. `?node308=old`: dropped, as before
const NODE308_OLD = typeof location !== 'undefined' && /[?&]node308=old\b/.test(location.search);
// LASSE-1512 (`?aimline=old`): the ball's guide hidden on leaving play (Targeting.hide); the same switch as actors.js AIMLINE
const AIMLINE = typeof location === 'undefined' || !/[?&]aimline=old\b/.test(location.search);
// STUTTER-2212 (docs/lba-maturity/STUTTER-2212.md; `?stutter2212=old` or `=old-aim`: as before): whether the ball can get to
// an enemy asks only the fences on its way (Targeting.ballReaches)
const AIMNEAR = typeof location === 'undefined' || !/[?&]stutter2212=(old(&|$)|[\w,-]*old-aim)/.test(location.search);
export const COMBAT = {
  buffer: 0.22,              // s an attack/dodge press is remembered
  comboWindow: 0.38,         // s after a move's recovery in which the next press continues the combo
  turnRate: 16,              // rad/s the hero may turn toward the target during startup
  turnLimit: 1.9,            // rad: targets further round than this are ignored by the melee turn
  softRange: 9,              // m: soft target range (ball)
  meleeAssist: 3.2,          // m: melee turn-to-target range
  lockRange: 14, lockBreak: 17, lockLosGrace: 1.5,
  assistCone: { off: 0, low: 0.22, normal: 0.42, high: 0.7 },   // rad half-angle for soft targeting
  // the dodge's distance (CONTROL-FEEL; the user: "the dodge takes him very far"; it was 3.1 m every way) is LBA2's,
  // by the way it goes from his facing (ANIM.HQR root motion, docs/LBA2_MEASUREMENTS.md "Jump and dodges"; H 2.065 m):
  // aside 1443 of 1238 units (1.17 H, the athletic dodges 78/79), back 1216 (0.98 H, 53), forward 868 (0.70 H, 52);
  // between them by the square of the cosine. Its timing and invulnerable window are as before (LBA2's take 0.62–0.68 s)
  dodge: { dur: 0.36, side: 2.41, back: 2.03, fwd: 1.45, iStart: 0.04, iEnd: 0.27, cooldown: 0.28, cancelFrom: 0.62 },
  // quickDur: the throw holds the controls only this long (the follow-through then blends out over walking or
  // idle on the rig's upper-body layer until ~0.62 s, without holding anything up)
  throw: { quickRelease: 0.16, quickDur: 0.36, windHold: 0.12, chargeAfter: 0.2, chargeFull: 0.75, moveK: 0.6, chargeMoveK: 0.42, // (charging: a slow aimed walk)
    releaseAfterCharge: 0.08 },
  hitStop: { light: 0.045, heavy: 0.085 },
  pulse: { range: 4.8, cone: 0.75, recharge: 5.0, stun: 2.6, shieldDown: 3.2 },
  tokens: { gentle: 1, normal: 2, hard: 3 },
  // COMBAT-2: s between two shooters starting their wind-ups (a drone, a guard: with another shooter still holding its
  // turn): two bolts never come closer together than the dodge can take one after the other (its 0.36 s + 0.28 s
  // cooldown). Measured at the Zeelich depot: two drones and a guard's rifle put bolts 0.2–0.6 s apart, a dodge for the
  // first left him in the second. (Biters keep their timing: the Citadel depot's watch and its stealth are tuned to it)
  stagger: { gentle: 1.0, normal: 0.7, hard: 0.45 },
  grace: 1.2,                // s after regaining control before any enemy may start an attack
  difficulty: {
    gentle: { dmg: 0.5, windup: 1.3, cool: 1.35 },
    normal: { dmg: 1, windup: 1, cool: 1 },
    hard: { dmg: 1.5, windup: 0.85, cool: 0.8 },
  },
};
// BEHAVIOUR-MODES (P125, the user's pick 24.11, proposal 8): in Aggressive his blows land harder: the damage of a melee
// move × AGGR (fists, kicks, the sword, the glove), the same moves and timing. Every mode can still fight with the
// attack key (no LBA1-style mode lock); Aggressive is the one that fights best. An armour's rule is unchanged: a jab
// (1.5) still braces off a Grobo's armour 2
export const AGGR = 1.5;
const AGGR_MOVES = new WeakMap();
function aggr(D, h) {
  if (h.behaviour !== 'aggressive' || !D) return D;
  let A = AGGR_MOVES.get(D);
  if (!A) { A = { ...D, dmg: D.dmg * AGGR, aggr: true }; AGGR_MOVES.set(D, A); }
  return A;
}
// the dodge's distance for a hop `rel` rad round from his facing (0 ahead, ±π behind): COMBAT.dodge side / back / fwd
export function dodgeDist(rel) {
  const D = COMBAT.dodge, c = Math.cos(rel), c2 = c * c;
  return D.side * (1 - c2) + (c < 0 ? D.back : D.fwd) * c2;
}

// Melee moves. s/a/r = startup, active, recovery (s). arc = blade sweep from → to (rad, relative to the
// facing; + is to Twinsen's left). reach = from his centre. poise = stagger power. step = forward step (m). land = when
// an enemy the sweep took is struck, as a fraction of the active frames (ACTION-FEEL: a punch or kick at its furthest out; none: as swept).
export const MOVES = {
  jab: { anim: 'punch', s: 0.07, a: 0.08, r: 0.17, reach: 1.35, arc: [0.5, -0.5], dmg: 1, poise: 1, step: 0.3, land: 0.5, sound: 'punch', mat: 'flesh' },
  jab2: { anim: 'punch2', s: 0.07, a: 0.08, r: 0.18, reach: 1.35, arc: [-0.5, 0.5], dmg: 1, poise: 1, step: 0.3, land: 0.5, sound: 'punch', mat: 'flesh' },
  kick: { anim: 'kick', s: 0.13, a: 0.1, r: 0.3, reach: 1.7, arc: [0.35, -0.35], dmg: 2, poise: 2, step: 0.45, land: 0.5, sound: 'kick', mat: 'flesh' },   // (ACTION-SOUND-2: its own, not the jab's)
  slash1: { anim: 'slash1', s: 0.11, a: 0.1, r: 0.22, reach: 2.05, arc: [1.25, -1.15], dmg: 2, poise: 1, step: 0.45, sound: 'swing' },
  slash2: { anim: 'slash2', s: 0.1, a: 0.1, r: 0.24, reach: 2.05, arc: [-1.2, 1.2], dmg: 2, poise: 1, step: 0.4, sound: 'swing' },
  slash3: { anim: 'slash3', s: 0.19, a: 0.09, r: 0.4, reach: 2.25, arc: [0.3, -0.3], dmg: 3, poise: 3, step: 0.6, sound: 'swingHeavy', heavy: true },
  heavy: { anim: 'heavy', s: 0.1, a: 0.1, r: 0.5, reach: 2.35, arc: [0.35, -0.35], dmg: 4, poise: 4, step: 0.7, sound: 'swingHeavy', heavy: true, guardBreak: true },
  // the Wannie glove (weapons.js): two slower, heavy punches; knock: how hard an enemy is thrown back (m/s);
  // deflect: an enemy bolt in front goes back the way it came; glove: it breaks weak boards (story/arsenal.js)
  glove1: { anim: 'punch', s: 0.13, a: 0.1, r: 0.28, reach: 1.6, arc: [0.5, -0.5], dmg: 2, poise: 3, step: 0.4, land: 0.5, sound: 'gloveJab', mat: 'flesh', knock: 11, deflect: true, glove: true },
  glove2: { anim: 'punch2', s: 0.16, a: 0.1, r: 0.42, reach: 1.7, arc: [-0.5, 0.5], dmg: 2, poise: 4, step: 0.5, land: 0.5, sound: 'gloveHeavy', mat: 'flesh', knock: 14, deflect: true, glove: true, heavy: true, guardBreak: true },
};
export const COMBOS = { fists: ['jab', 'jab2', 'kick'], sword: ['slash1', 'slash2', 'slash3'], glove: ['glove1', 'glove2'] };
export const HEAVY_HOLD = 0.72; // s from the press, holding attack with the sword through the first strike → a heavy strike on release

// (SPELLS-613: the wind gust joins after the lightning when its switch is on: spells613.js)
const W613 = SPELLS613 ? ['wind'] : [];
const L163 = TEMPLE163 && !NOLENS ? ['rlens'] : [];
const C19 = CH19 ? ['coldflask'] : [];   // (CH19: the Cold Flask, tools.js; ?ch19=old: none)   // (TEMPLE-163: Ilka's Resonance Lens, last of the tools; ?temple163=old: none)
export const WEAPONS = ['ball', 'sword', 'pulse', 'fists', 'blowgun', 'laser', 'glove', 'lightning', ...W613, 'pocketset', 'lance', 'fork', 'line', 'heatflask', ...L163, ...C19];
export const WEAPON_INFO = {
  fists: { icon: '✊' }, ball: { icon: '✦' }, sword: { icon: '⚔' }, pulse: { icon: '⌁' },
  blowgun: { icon: '➶' }, laser: { icon: '✺' }, glove: { icon: '✋' }, lightning: { icon: '☇' }, wind: { icon: '≋' },
  pocketset: { icon: '♫' }, lance: { icon: '≈' },   // (EQUIP-2a: tools.js)
  fork: { icon: 'Ψ' }, line: { icon: '⊸' }, heatflask: { icon: '♨' },   // (EQUIP-2b: tools.js)
  rlens: { icon: '◎' },
  coldflask: { icon: '❄' },   // (CH19: the Cold Flask, tools.js)   // (TEMPLE-163: the Resonance Lens, tools.js)
};
// WEAPON-SWITCH (the user, 17.11: "switching from the ball is not comfortable"): the swap key's cycle (R, LB on a pad, ⇄ on
// touch) goes through what he owns in this fixed order — the ball first, then the hands and the blades, the shooters,
// Baldino's pulse tool, the tools last — and wraps round to the ball; held, the key goes straight back to the ball
export const CYCLE = ['ball', 'fists', 'sword', 'glove', 'blowgun', 'laser', 'lightning', ...W613, 'pulse', 'pocketset', 'lance', 'fork', 'line', 'heatflask', ...L163, ...C19];
export const SWAP_HOLD = 0.4;   // s the swap key is held for "back to the ball" (a shorter press is a tap: the next weapon)
const MELEE = new Set(['fists', 'sword', 'glove']);
const SHOOT = new Set(['blowgun', 'laser', 'lightning', ...W613]);   // fired by weapons.js
const TOOLS = new Set(['pocketset', 'lance', 'fork', 'line', 'heatflask', ...L163, ...C19]);   // worked by tools.js (EQUIP-2a, 2b)

// ------------------------------------------------------------------ input buffer
export class InputBuffer {
  constructor() { this.a = null; this.t = 0; }
  press(action, now) { this.a = action; this.t = now; }
  peek(action, now) { return this.a === action && now - this.t <= COMBAT.buffer; }
  take(action, now) { if (this.peek(action, now)) { this.a = null; return true; } return false; }
  clear() { this.a = null; }
}

// ------------------------------------------------------------------ the attack director
export class CombatDirector {
  constructor(game) { this.game = game; this.holders = new Set(); this.grace = 0; this.lastShot = -1e9; }
  get diff() { return COMBAT.difficulty[this.game.settings.difficulty] || COMBAT.difficulty.normal; }
  update(dt) {
    this.grace = Math.max(0, this.grace - dt);
    for (const e of this.holders) if (!e.alive || !e.present) this.holders.delete(e);
  }
  // may this enemy start an attack now?
  canAttack(e) {
    if (this.grace > 0 || e.def?.passive) return false;
    if (this.holders.has(e)) return true;
    const max = COMBAT.tokens[this.game.settings.difficulty] ?? 2;
    if (this.holders.size >= max) return false;
    const now = this.game.time ?? 0, gap = COMBAT.stagger[this.game.settings.difficulty] ?? 0.7, shooter = !!e.aimLine;
    if (shooter && now - this.lastShot < gap) { for (const o of this.holders) if (o.aimLine) return false; }   // (another is aiming: wait a beat)
    this.holders.add(e); if (shooter) this.lastShot = now; return true;
  }
  done(e) { this.holders.delete(e); }
  calm(t = COMBAT.grace) { this.grace = Math.max(this.grace, t); }
  reset() { this.holders.clear(); this.calm(); }
}

// ------------------------------------------------------------------ targeting
const markerTex = (() => {
  let tex = null;
  return () => {
    if (tex) return tex;
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d');
    x.fillStyle = '#ffffff'; x.strokeStyle = '#2a1a00'; x.lineWidth = 5;
    x.beginPath(); x.moveTo(14, 16); x.lineTo(50, 16); x.lineTo(32, 46); x.closePath(); x.stroke(); x.fill();
    tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
  };
})();

export class Targeting {
  constructor(game) {
    this.game = game;
    this.lock = null; this.soft = null; this.losT = 0;
    this.marker = new THREE.Sprite(new THREE.SpriteMaterial({ map: markerTex(), color: '#ffd23a', depthTest: false, transparent: true }));
    this.marker.scale.setScalar(0.42); this.marker.renderOrder = 20; this.marker.visible = false;
    // a slim health bar under the marker, only for the target in focus
    const bc = document.createElement('canvas'); bc.width = 128; bc.height = 16; this.barCtx = bc.getContext('2d');
    this.barTex = new THREE.CanvasTexture(bc); this.barTex.colorSpace = THREE.SRGBColorSpace;
    this.bar = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.barTex, depthTest: false, transparent: true }));
    this.bar.scale.set(0.9, 0.11, 1); this.bar.renderOrder = 20; this.bar.visible = false;
    game.scene.add(this.marker, this.bar);
    this.barFor = null; this.barHp = -1;
  }
  cone() { return COMBAT.assistCone[this.game.settings.aimAssist || 'normal'] ?? 0.42; }
  // enemies Twinsen could reasonably mean: alive, here, not behind a wall
  visible(e, range) {
    const h = this.game.hero;
    if (!e.alive || !e.present || e.def?.noTarget) return false;
    const d = h.distTo(e);
    if (d > range) return false;
    const ey = e.pos.y + (e.aimY ?? 0.6);
    return this.game.physics.lineOfSight(h.pos.x, h.pos.y + 1.2, h.pos.z, e.pos.x, ey, e.pos.z);
  }
  // best enemy along a direction: angle matters most, then distance (ok: an extra test an enemy must pass)
  // (AIM-KEEP, lba3-controls 23.11: the one already marked keeps it until another is clearly better — KEEP_AIM in score,
  //  ~2.3° of aim. A mite 3 m off at 12° and another 8 m straight ahead traded the marker at 0.5° off the far one, and a
  //  stick's 1° of noise there flipped it 32 times in 60 frames: the throw went to whichever the release frame held)
  pick(dir, range, cone, ok = null) {
    const h = this.game.hero, keep = this.soft;
    let best = null, bs = 1e9;
    const da = Math.atan2(dir.x, dir.z);
    for (const e of this.game.enemies) {
      if (!this.visible(e, range)) continue;
      const a = Math.abs(angleDiff(da, h.angleTo(e)));
      const d = h.distTo(e);
      // close enemies get a slightly wider cone (they cover more of the view)
      const c = cone + Math.atan2(e.radius || 0.5, Math.max(d, 0.5)) * 0.8;
      if (a > c) continue;
      const s = a * 3 + d / range - (e === keep ? KEEP_AIM : 0);
      if (s < bs && (!ok || ok(e))) { bs = s; best = e; }
    }
    return best;
  }
  // can the ball get to this enemy? The throw's own arc at it (MagicBall.plan, as the launch computes it) is followed
  // from his hand: a see-through collider that stops the ball (a chain-link fence, a railing; Physics.ballFenceAt)
  // before the enemy's hit cylinder means every throw would hit the fence. Such an enemy is still seen (visible(),
  // lock-on): only the throw's aim leaves it out. An arc that clears a low railing keeps its enemy.
  ballReaches(e) {
    const g = this.game, h = g.hero, B = g.ball, P = g.physics;
    if (!B?.plan) return true;
    const from = { x: h.pos.x + Math.sin(h.angle) * 0.3, y: h.pos.y + 1.35, z: h.pos.z + Math.cos(h.angle) * 0.3 };
    const pl = B.plan(h, h.behaviour, null, e, false, from), v = pl.vel, R = 0.14;   // (R: the ball's radius, BALL_R)
    // (STUTTER-2212: this runs in every frame of aiming, for each enemy in the cone. The throw goes straight at the enemy
    //  as seen from above and is bent only towards him, so it never leaves the line from the hand to him, a step or two
    //  over at its end: only a fence on that line can stop it, and with none there the answer is yes)
    const F = AIMNEAR ? P.ballFencesAlong(from.x, from.z, e.pos.x, e.pos.z, Math.hypot(v.x, v.z) / 60 + 0.1, R) : null;
    if (F && !F.length) return true;
    const hr = e.hitR || 0.75, y0 = e.pos.y - 0.2, y1 = e.pos.y + (e.hitH || 2);
    // the flight's first half second bends the ball onto him (MagicBall.assist: toward his aim point, Game.ballAimTargets,
    // never along a line through a fence): followed here too, or a high arc over a fence onto a drone hovering just
    // behind it, which the assist brings down in the open but not through the wire, would count as a hit
    const ay = e.pos.y + (e.hover != null ? e.hover : 0.45), cosMax = Math.cos(this.cone() * 0.7);
    let x = from.x, y = from.y, z = from.z, vx = v.x, vz = v.z, vy = v.y, last = 1e9, over = false;
    for (let t = 0, dt = 1 / 120; t < 2.5; t += dt) {
      const sp = Math.hypot(vx, vz);
      if (t <= 0.5 && sp >= 1) {
        const hx = vx / sp, hz = vz / sp, dx = e.pos.x - x, dz = e.pos.z - z, d = Math.hypot(dx, dz);
        if (d >= 0.3 && d <= 9 && (dx * hx + dz * hz) / d >= cosMax && (F ? !P.ballFenceBetween(x, y, z, e.pos.x, ay, e.pos.z, hr, R, F) && P.clearTo(x, y, z, e.pos.x, ay, e.pos.z, 0.8) : P.clearTo(x, y, z, e.pos.x, ay, e.pos.z, 0.8) && !P.ballFenceBetween(x, y, z, e.pos.x, ay, e.pos.z, hr, R))) {   // (the cheaper question first)
          const k = Math.min(1, dt * 4), nx = hx + (dx / d - hx) * k, nz = hz + (dz / d - hz) * k, nl = Math.hypot(nx, nz);
          vx = (nx / nl) * sp; vz = (nz / nl) * sp;
          const tf = d / sp, want = (ay - y) / Math.max(tf, 0.12) + 0.5 * pl.grav * tf;
          vy += (want - vy) * Math.min(1, dt * 5);
        }
      }
      x += vx * dt; z += vz * dt; vy -= pl.grav * dt; y += vy * dt;
      const d = Math.hypot(e.pos.x - x, e.pos.z - z), gy = P.groundAt(x, z, y + 0.3);
      // (the fence first: the flight never moves the ball into a collider, so a spot inside the fence's reach is
      // never hit-tested there, even where an enemy pressed against the far side has his hit cylinder poke through.
      // The ball rides 0.17 m over the ground at the lowest — MagicBall.substep — so a collider flush with a floor
      // is never met)
      const yb = Math.max(y, gy + 0.17);
      if (P.ballFenceAt(x, z, yb, R, F)) return false;
      if (d < hr && yb > y0 && yb < y1) return true;
      // over: the arc has crossed above a fence taller than the point the assist steers to (so it couldn't bring
      // the ball down onto him there); a miss after that is the fence's doing. A miss over a low thing (a plate, a
      // console, a railing under a hovering guardian) is not
      if (!over && P.ballFenceAt(x, z, ay, R, F)) over = true;
      if (d > last + 1e-4 || y < gy) return !over;
      last = d;
    }
    return true;
  }
  get current() { return this.lock || this.soft; }
  // what a throw along `aim` means: the lock, an enemy in the cone, or a switch / target in the cone
  // (Aim Assist Off: only a deliberate lock; nothing is picked for you)
  throwTarget(aim) {
    if (this.lock && aim?.src !== 'plate') return this.lock;   // (#62: on a throw plate its line wins over the lock)
    const cone = this.cone();
    if (cone <= 0) return null;
    // (an enemy the ball can't get to, behind a chain-link fence, is not offered: the throw would only hit the fence)
    const e = this.pick(aim, COMBAT.softRange, cone, (x) => this.ballReaches(x));
    const g = this.game, h = g.hero, P = g.physics, da = Math.atan2(aim.x, aim.z), keep = this.soft;
    let best = null, bs = 1e9, ba = 9;
    for (const t of g.ballAimTargets()) {
      if (t.enemy) continue;
      const d = Math.hypot(t.x - h.pos.x, t.z - h.pos.z);
      if (d > 14 || d < 0.8) continue;
      const a = Math.abs(angleDiff(da, Math.atan2(t.x - h.pos.x, t.z - h.pos.z)));
      if (a > Math.max(cone, 0.3)) continue;
      if (!P.clearTo(h.pos.x, h.pos.y + 1.4, h.pos.z, t.x, t.y, t.z, 0.8)) continue;
      // (AIM-KEEP: the target already marked — the same spot — keeps it until another is clearly better)
      const sc = a * 3 + d / 14 - (keep && !keep.pos && keep.x === t.x && keep.z === t.z ? KEEP_AIM : 0);
      if (sc < bs) { bs = sc; best = t; ba = a; }
    }
    // an enemy in the cone first, as LBA2 — unless he aims squarely at a switch or target and the enemy stands well to
    // the side of it (AIM-AHEAD, lba3-controls 23.11: a target 3 m dead ahead lost to an enemy 7 m off at 20°: the ball
    // curved away from what he aimed at). "Well to the side": the target at least AIM_AHEAD more squarely ahead
    if (e && best && ba + AIM_AHEAD < Math.abs(angleDiff(da, h.angleTo(e)))) return best;
    // (BANK-1812: a plate offered for a bank shot, life165c.js, aimed at within its own face — 0.5 m to a side of its
    //  middle — or within 0.12 rad (a far plate's face is narrower than a turn's precision), and more squarely than
    //  the enemy: the plate. B4's examiner stands near that line by design)
    if (e && best?.bank && ba < Math.abs(angleDiff(da, h.angleTo(e))) && ba < Math.max(0.12, Math.atan2(0.5, Math.hypot(best.x - h.pos.x, best.z - h.pos.z)))) return best;
    return e || best;
  }
  toggleLock(dir) {
    if (this.lock) { this.release(); return; }
    this.lock = this.pick(dir, COMBAT.lockRange, 1.25) || this.nearest(COMBAT.lockRange);
    this.losT = 0;
    if (this.lock) this.game.audio.play('lockOn');
  }
  nearest(range) {
    const h = this.game.hero; let best = null, bd = range;
    for (const e of this.game.enemies) if (this.visible(e, range) && h.distTo(e) < bd) { bd = h.distTo(e); best = e; }
    return best;
  }
  // the next target to the left (-1) or right (+1) of the current one, as seen from Twinsen
  cycle(sign = 1) {
    const h = this.game.hero, cur = this.lock;
    if (!cur) return;
    const base = h.angleTo(cur);
    let best = null, bv = 1e9;
    for (const e of this.game.enemies) {
      if (e === cur || !this.visible(e, COMBAT.lockRange)) continue;
      let a = angleDiff(base, h.angleTo(e)) * -sign; // positive = in the asked direction
      if (a <= 0) a += Math.PI * 2;
      if (a < bv) { bv = a; best = e; }
    }
    if (best) { this.lock = best; this.losT = 0; this.game.audio.play('lockOn'); }
  }
  release() { this.lock = null; this.losT = 0; }
  update(dt, aimDir, showSoft) {
    const g = this.game, h = g.hero;
    const L = this.lock;
    if (L) {
      // let go at once of a target that is gone; give line of sight a moment
      if (!L.alive || !L.present || h.distTo(L) > COMBAT.lockBreak || h.dead) this.release();
      else if (!this.visible(L, COMBAT.lockBreak)) { this.losT += dt; if (this.losT > COMBAT.lockLosGrace) this.release(); }
      else this.losT = 0;
    }
    // the soft target is what an attack along the aim would mean right now: for the ball the very target the
    // throw will use (an enemy, a switch, the target), so the marker, the preview and the launch agree
    const ballOut = g.hero.combat?.weapon === 'ball';
    // (#62: on a throw plate with a lock held, the marker shows what the ball will go to along the plate's line; the
    //  lock stays, for a strike and for when he steps off)
    const plateBall = !!this.lock && ballOut && aimDir?.src === 'plate';
    this.soft = (this.lock && !plateBall) || this.cone() <= 0 ? null : ballOut ? this.throwTarget(aimDir) : this.pick(aimDir, COMBAT.softRange, this.cone());
    const t = plateBall ? this.soft : this.lock || (showSoft ? this.soft : null);
    const locked = !!t && t === this.lock;
    this.marker.visible = !!t;
    this.bar.visible = false;
    if (t) {
      const P = t.pos || t; // (an enemy, or a switch / target point)
      const top = (t.pos ? P.y + (t.markY ?? 1.4) : P.y + 0.45) + Math.sin(g.time * 5) * 0.05;
      this.marker.position.set(P.x, top + 0.35, P.z);
      this.marker.material.color.set(locked ? '#ffd23a' : '#fff4c8');
      this.marker.material.opacity = locked ? 1 : 0.55;
      if (t.maxHp && t.maxHp < 1e6 && (locked || t.recentHitT > 0)) {
        this.bar.visible = true; this.bar.position.set(t.pos.x, top + 0.08, t.pos.z);
        if (this.barFor !== t || this.barHp !== t.hp) this.drawBar(t);
      }
    }
  }
  drawBar(t) {
    const x = this.barCtx, f = clamp(t.hp / t.maxHp, 0, 1);
    x.clearRect(0, 0, 128, 16);
    x.fillStyle = 'rgba(20,10,0,0.75)'; x.fillRect(0, 2, 128, 12);
    x.fillStyle = f > 0.5 ? '#ffd23a' : f > 0.25 ? '#ff9a3a' : '#ff4a3a'; x.fillRect(3, 5, 122 * f, 6);
    this.barTex.needsUpdate = true; this.barFor = t; this.barHp = t.hp;
  }
  hide() { this.marker.visible = false; this.bar.visible = false; if (AIMLINE) this.game.ball?.preview?.(null); }   // (LASSE-1512: a charge cut by a dialogue leaves no dots)
}

// ------------------------------------------------------------------ the hero's combat controller
export class HeroCombat {
  constructor(hero) {
    this.hero = hero;
    this.game = hero.game;
    this.buf = new InputBuffer();
    this.move = null;         // the melee move in progress {def, t, hit:Set, phase}
    this.combo = 0; this.comboT = 0; this.comboOf = null;
    this.dodgeT = 0; this.dodgeCool = 0; this.dodgeDir = { x: 0, z: 1 }; this.dodgeDist = COMBAT.dodge.back;
    this.throwT = 0; this.throwing = null; // {charged, released, t}
    this.holdT = 0; this.holding = null;    // what the held attack button is preparing ('ball' | 'heavy')
    this.pulseCool = 0; this.pulseT = 0; this.shotCool = 0;
    this.now = 0;
  }
  get g() { return this.game; }
  get busy() { return !!this.move || this.dodgeT > 0 || !!this.throwing || this.pulseT > 0; }
  iframes() { const D = COMBAT.dodge; const t = D.dur - this.dodgeT; return this.dodgeT > 0 && t >= D.iStart && t <= D.iEnd; }
  // drop everything: dialogue, pause, scene change, load
  reset() {
    this.buf.clear(); this.ballAgain = null; this.quick = null; this.move = null; this.dodgeT = 0; this.dodgeCool = 0; this.throwing = null; this.holding = null; this.holdT = 0; this.pulseT = 0; this.combo = 0; this.comboT = 0;
    const h = this.hero; if (h.rig.atk) h.rig.atk = null;
    // (a throw cut short never plays on: no whip or follow-through of a ball that was not thrown)
    h.rig.over = null; h.rig.chargeFull = false;
    if (this.g.ball?.state === 'inhand') this.g.ball.cancelHold?.();
  }

  // the equipped weapon (fists when nothing better is allowed)
  get weapon() { const h = this.hero, w = h.weapon; return this.has(w) ? w : (h.hasBall ? 'ball' : 'fists'); }
  // PAD-1412: what the attack press uses: the weapon in hand, or the fists when it is the ball and the press came from the pad
  meleeOf() { const w = this.weapon; return w === 'ball' && this.padFist ? 'fists' : w; }
  has(w) { const h = this.hero; return w === 'fists' || (w === 'ball' && h.hasBall) || (w === 'sword' && h.hasSword) || (w === 'pulse' && h.hasPulse) || (SHOOT.has(w) || w === 'glove' || TOOLS.has(w)) && !!this.g.weapons?.owns(w); }
  owned() { return WEAPONS.filter((w) => this.has(w)); }
  equip(w, silent = false) {
    const h = this.hero;
    if (!this.has(w) || w === this.weapon) return;
    h.prevWeapon = this.weapon; h.weapon = w;
    this.combo = 0;
    if (!silent) { this.equipSound(h.prevWeapon, w); this.g.hud.weapon?.(h); }
    h.showSword?.(w === 'sword');
  }
  // ACTION-SOUND-2: what is taken in hand says what it is: the sword drawn (and put away when something else is taken), the
  // ball's glint, the fists, the glove; the rest (the shooters, the tools) the common 'equip'. Using it is its own sound
  equipSound(from, to) {
    const A = this.g.audio, own = { sword: 'swordDraw', ball: 'equipBall', fists: 'equipFists', glove: 'equipGlove' }[to];
    if (from === 'sword' && to !== 'sword') A.play('swordSheathe');
    A.play(own || 'equip');
  }
  // WEAPON-SWITCH: what the swap key's cycle goes through (CYCLE order), the one after `w` (dir −1: before), a step of
  // it, and back to the ball (already in hand: the pill shows it again, no sound of a change)
  cycleList() { return CYCLE.filter((w) => this.has(w)); }
  nextOf(w = this.weapon, dir = 1) { const L = this.cycleList(); if (L.length < 2) return null; const i = Math.max(0, L.indexOf(w)); return L[(i + (dir < 0 ? L.length - 1 : 1)) % L.length]; }
  cycle(dir = 1) { const n = this.nextOf(this.weapon, dir); if (n) { this.equip(n); return n; } this.g.audio.play('deny'); return null; }
  toBall() {
    if (!this.has('ball')) { this.g.audio.play('deny'); return null; }
    if (this.weapon !== 'ball') this.equip('ball'); else this.g.hud.weaponFlash?.();
    return 'ball';
  }
  swap() { const h = this.hero, p = h.prevWeapon; if (p && this.has(p) && p !== this.weapon) this.equip(p); else { const o = this.owned().find((w) => w !== this.weapon); if (o) this.equip(o); else this.g.audio.play('deny'); } }

  // where Twinsen means to attack: the lock, the mouse cursor, the stick, or straight ahead
  aimDir(mvDir) {
    const h = this.hero, T = this.g.targeting;
    // (AIM-PLATE: standing on a throw plate, lined up by it, a throw goes along the plate's line, in Modern as in Classic;
    //  not the mouse's point or the camera's way: main.js aimPlate. #62, 25.11: before a held lock too — a player locked
    //  on the Core's guardian who stepped on a plate threw at the guardian, never along the bank shot's line. The plate's
    //  line is the ball's only: `melee` carries the lock's way for a strike, a shot, the pulse or a tool (mAim, below))
    const pl = this.g.aimPlate?.();
    if (pl) {
      const out = { x: Math.sin(pl.a), z: Math.cos(pl.a), src: 'plate' };
      if (T?.lock) { const a = h.angleTo(T.lock); out.melee = { x: Math.sin(a), z: Math.cos(a), src: 'lock' }; }
      return out;
    }
    if (T?.lock) { const a = h.angleTo(T.lock); return { x: Math.sin(a), z: Math.cos(a), src: 'lock' }; }
    // Classic (LBA2): Twinsen throws and strikes the way he faces; the arrows turn him (no mouse aim)
    if (this.g.settings?.controls === 'classic') return { x: Math.sin(h.angle), z: Math.cos(h.angle), src: 'facing' };
    const m = this.g.mouseAim?.();
    if (m) { const dx = m.x - h.pos.x, dz = m.z - h.pos.z, d = Math.hypot(dx, dz); if (d > 0.3) return { x: dx / d, z: dz / d, src: 'mouse' }; }
    // the cursor is still the aim device (on Twinsen himself, or the ray missed): keep the mouse aim it gave last,
    // never the walking direction (moving sideways must not redirect a throw)
    if (this.g.input?.mouseAiming?.() && this.lastAim?.src === 'mouse') return this.lastAim;
    if (mvDir && Math.hypot(mvDir.x, mvDir.z) > 0.2) { const d = Math.hypot(mvDir.x, mvDir.z); return { x: mvDir.x / d, z: mvDir.z / d, src: 'stick' }; }
    return { x: Math.sin(h.angle), z: Math.cos(h.angle), src: 'facing' };
  }

  // called by Hero.update. Returns how the body may move this frame.
  update(dt, input, mvDir, opts = {}) {
    const g = this.g, h = this.hero;
    this.now += dt;
    this.dodgeCool = Math.max(0, this.dodgeCool - dt);
    this.pulseCool = Math.max(0, this.pulseCool - dt);
    this.shotCool = Math.max(0, this.shotCool - dt);
    this.comboT = Math.max(0, this.comboT - dt);
    const out = { lock: false, speedK: 1, drive: null, anim: null };
    const blocked = opts.blocked; // acting, hurt, hiding, behaviour wheel: presses are dropped, not stored
    const aim = this.aimDir(mvDir);
    this.lastAim = aim;
    const mAim = aim.melee || aim;   // (#62: a strike, a shot, the pulse, a tool keep the lock's way on a throw plate)

    // presses go into the buffer
    if (!blocked) {
      // (PAD-1412: an attack pressed on the pad — X, or Aggressive's A — with the ball in hand is the fists' strike; the
      //  ball is Y's alone. The keyboard's attack key and the mouse still throw it, as before)
      if (input.pressed('attack') || opts.actionAttack) { this.buf.press('attack', this.now); this.padFist = PAD1412 && input.lastDevice === 'pad'; }
      if (input.pressed('dodge')) this.buf.press('dodge', this.now);
      // (NODE-308: the ball key in the follow-through: kept apart from the one-press buffer, which it must not overwrite)
      if (!NODE308_OLD && this.throwing?.released && input.pressed('ball')) this.ballAgain = this.now;
    } else { this.buf.clear(); this.ballAgain = null; }

    // the held attack button: charging the ball, or a heavy sword strike
    const attackDown = !blocked && (input.down('attack') || (opts.actionAttack && input.down('action')));
    const ballDown = !blocked && input.down('ball');
    this.attackDown = attackDown;

    // ---- dodge: from neutral, or cancelling recovery
    if (!blocked && this.buf.peek('dodge', this.now) && this.canDodge()) { this.buf.take('dodge', this.now); this.startDodge(mvDir, aim); }
    if (this.dodgeT > 0) {
      const D = COMBAT.dodge, t = D.dur - this.dodgeT;
      this.dodgeT -= dt;
      // fast out, ease in: most of the distance early (speed 2·dist/dur·(1 − t/dur); per frame, the ground that
      // speed covers over the frame, so the hop is its distance at any frame rate)
      const F = (u) => { u = clamp(u, 0, 1); return u * (2 - u); };
      const v = (this.dodgeDist * (F((t + dt) / D.dur) - F(t / D.dur))) / Math.max(dt, 1e-4);
      out.lock = true; out.drive = { x: this.dodgeDir.x * v, z: this.dodgeDir.z * v };
      out.anim = 'dodge';
      if (this.dodgeT <= 0) { this.dodgeCool = D.cooldown; h.rig.atk = null; }
      return out;
    }

    // ---- melee move in progress
    if (this.move) { this.stepMove(dt, out); if (this.move) return out; }

    // ---- ball throw in progress (released or charging)
    if (this.throwing) {
      // only the button that started the throw decides tap or hold
      this.stepThrow(dt, out, this.throwing.button === 'ball' ? ballDown : attackDown, aim);
      return out;
    }
    if (this.pulseT > 0) { this.pulseT -= dt; out.speedK = 0.3; out.anim = this.pulseAnim || 'pulse'; return out; }   // (SPELLS-UNIQUE-2112: a spell's own cast pose, weapons.js castAnim)

    // ---- start something new
    if (blocked) { this.holding = null; this.holdT = 0; return out; }
    // the ball key: throw (tap) / charge (hold) whatever is equipped; while the ball is out: recall
    // (NODE-308: a press kept from the last throw's follow-through throws as soon as the ball is in hand, within
    //  COMBAT.buffer of the press; held, it charges as any press does)
    if (this.ballAgain != null && !input.pressed('ball')) {
      if (this.now - this.ballAgain > COMBAT.buffer || !h.hasBall) this.ballAgain = null;
      else if (g.ball.state === 'idle') { this.ballAgain = null; this.startThrow(aim, 'ball'); }
    } else if (input.pressed('ball')) {
      this.ballAgain = null;
      if (!h.hasBall) { /* nothing */ }
      else if (g.ball.state === 'idle') this.startThrow(aim, 'ball');
      else if (g.ball.canRecall()) { g.ball.recall(); }
      else this.notReady();
    }
    if (this.throwing) return out;
    // (HUD-2412: a spell cast from its place on the screen, quickbar2412.js: aimed, paid for and cooled as with the attack key,
    //  what he holds stays in his hand)
    if (this.quick && this.holding !== 'heavy') {
      const q = this.quick;
      if (g.time > q.t || !this.has(q.w)) { this.quick = null; q.miss?.(true); }   // (kept from a moment he was busy, and too late now)
      else if (this.shotCool <= 0) { this.quick = null; if (!this.shoot(q.w, mAim)) q.miss?.(); return out; }
    }
    // the attack button with what is equipped (PAD-1412: on the pad, with the ball in hand, the fists)
    const w = this.meleeOf();
    if (w === 'sword' && attackDown && this.holding === 'heavy') {
      this.holdT += dt; out.speedK = 0.35; out.anim = 'heavyCharge';
      if (this.holdT > HEAVY_HOLD && !this.heavyReady) { this.heavyReady = true; g.audio.play('chargeFull'); }
      h.rig.chargeFull = this.heavyReady;
      return out;
    }
    if (this.holding === 'heavy' && !attackDown) {
      const ready = this.heavyReady; this.holding = null; this.heavyReady = false;
      if (ready) this.startMove('heavy', mAim);
      return out;
    }
    if (this.buf.peek('attack', this.now)) {
      if (w === 'ball') {
        if (g.ball.state === 'idle') { this.buf.take('attack', this.now); this.startThrow(aim, 'attack'); }
        else if (input.pressed('attack')) { this.buf.take('attack', this.now); this.notReady(); }
      } else if (w === 'pulse') {
        this.buf.take('attack', this.now);
        if (this.pulseCool > 0) this.notReady(); else this.firePulse(mAim);
      } else if (SHOOT.has(w)) {
        // the blowgun, the laser pistol, the lightning spell (weapons.js): a short planted shot
        this.buf.take('attack', this.now);
        if (this.shotCool > 0) { if (input.pressed('attack')) this.notReady(); }
        else this.shoot(w, mAim);
      } else if (TOOLS.has(w)) {
        // Arthur's pocket set (a squeal), Bram's pump lance (a jet), Ilka's fork (a note), the Esmer line (a cast), the heat
        // flask (a blast): tools.js keeps their cooldowns, the tank and the heat
        this.buf.take('attack', this.now);
        const T = g.gadgets?.tools;
        if (T?.fire(w, mAim)) { this.pulseT = w === 'lance' ? 0.3 : 0.35; this.pulseAnim = null; }
        else if (input.pressed('attack')) this.notReady();
      } else {
        this.buf.take('attack', this.now);
        this.pressT = this.now;
        this.startMove(this.nextCombo(w), mAim);
      }
    }
    return out;
  }

  shoot(w, aim) {
    const W = this.g.weapons;
    if (!W?.fire(w, aim)) { this.notReady(); return false; }
    const D = W.def(w); this.shotCool = D.cool; this.pulseT = D.lock; this.pulseAnim = W.castAnim(w);
    return true;
  }
  quickCast(w, keep, miss = null) { this.quick = { w, t: this.g.time + keep, miss }; }   // (miss(late): nothing came of it: too late, or the lightning with nobody in reach)

  canDodge() {
    if (this.dodgeCool > 0 || !this.hero.onGround) return false;
    const m = this.move;
    if (m) { const D = m.def, t = m.t; return t >= D.s + D.a + D.r * (1 - COMBAT.dodge.cancelFrom); }
    if (this.throwing) return this.throwing.released;
    return true;
  }
  startDodge(mvDir, aim) {
    const g = this.g, h = this.hero;
    let dx = mvDir?.x || 0, dz = mvDir?.z || 0;
    if (Math.hypot(dx, dz) < 0.2) { dx = -Math.sin(h.angle); dz = -Math.cos(h.angle); } // no direction: a backstep
    const d = Math.hypot(dx, dz); dx /= d; dz /= d;
    this.dodgeDir = { x: dx, z: dz };
    this.move = null; this.holding = null;
    if (this.throwing && !this.throwing.released) { g.ball.cancelHold?.(); }
    this.throwing = null;
    this.dodgeT = COMBAT.dodge.dur;
    // the body keeps facing its target (or where it faced); the hop goes the asked way
    const rel = angleDiff(h.angle, Math.atan2(dx, dz));
    this.dodgeDist = dodgeDist(rel);
    h.rig.atk = { kind: 'dodge', rel };
    h.rig.play('dodge'); h.rig.actionT = 0;
    g.audio.play('dodge');
    g.particles.burst(h.pos.x, h.pos.y + 0.1, h.pos.z, '#cbb994', 6, 1.5);
    void aim;
  }

  nextCombo(w) {
    const list = COMBOS[w] || COMBOS.fists;
    if (this.comboOf !== w || this.comboT <= 0) this.combo = 0; else this.combo = (this.combo + 1) % list.length;
    this.comboOf = w;
    return list[this.combo];
  }
  startMove(key, aim) {
    const g = this.g, h = this.hero, def = MOVES[key];
    if (!def) return;
    // the target this strike means: the lock, or whoever is close along the aim
    const T = g.targeting;
    let tgt = T?.lock && h.distTo(T.lock) < COMBAT.meleeAssist + 1 ? T.lock : T && T.cone() > 0 ? T.pick(aim, COMBAT.meleeAssist, 0.9) : null;
    const want = tgt ? h.angleTo(tgt) : Math.atan2(aim.x, aim.z);
    if (tgt && Math.abs(angleDiff(h.angle, want)) > COMBAT.turnLimit && aim.src !== 'lock' && aim.src !== 'mouse') tgt = null;
    this.move = { key, def, t: 0, hit: new Set(), want: tgt || aim.src !== 'facing' ? want : h.angle, tgt, stepLeft: def.step, prevArc: null };
    h.rig.atk = { kind: key, s: def.s, a: def.a, r: def.r };
    h.rig.play(def.anim); h.rig.actionT = 0;
    h.vel.set(0, 0);
    g.townReact?.strike(h);   // (MAGIC-1: a resident close in front recoils and says so: townreact613.js)
  }
  stepMove(dt, out) {
    const g = this.g, h = this.hero, m = this.move, D = m.def;
    m.t += dt;
    out.lock = true; out.anim = D.anim;
    // controlled turn toward the intended target during startup (and a little into the swing)
    if (m.t < D.s + D.a * 0.5) {
      if (m.tgt?.alive) m.want = h.angleTo(m.tgt);
      const d = angleDiff(h.angle, m.want), mx = COMBAT.turnRate * dt;
      h.angle += clamp(d, -mx, mx);
    }
    // a short readable step, stopping short of the target
    // (ONE-SHOT-30: at an even pace over the whole frames that startup + active begin in — what is left of the step
    //  shared among the frames still to come — so it is the step's full length at any frame rate. It was taken at
    //  step / (s + a) only on frames ending before the end, and a 33 ms frame dropped the last of it: a jab stepped
    //  0.27 m at 30 fps against 0.30 at 60 and 120. The pace stays even, as before: eased in like the dodge's hop, the
    //  step lost the coast it ends on and was 10–14 % shorter at every frame rate)
    const T = D.s + D.a, t0 = m.t - dt;
    if (m.stepLeft > 0 && t0 < T - 1e-6) {
      const near = m.tgt?.alive ? h.distTo(m.tgt) - (m.tgt.radius || 0.5) : 99;
      if (near > D.reach * 0.55) {
        const s = m.stepLeft / Math.max(1, Math.ceil((T - t0) / Math.max(dt, 1e-4) - 1e-6));
        m.stepLeft -= s;
        out.drive = { x: Math.sin(h.angle) * (s / dt), z: Math.cos(h.angle) * (s / dt) };
      } else m.stepLeft = 0;
    }
    // active frames: sweep the arc
    if (m.t >= D.s && m.t <= D.s + D.a + dt) {
      const k = clamp((m.t - D.s) / D.a, 0, 1);
      const arcNow = D.arc[0] + (D.arc[1] - D.arc[0]) * k;
      const from = m.prevArc ?? D.arc[0];
      this.sweep(m, Math.min(from, arcNow) - 0.12, Math.max(from, arcNow) + 0.12);
      m.prevArc = arcNow;
      if (!m.swung) { m.swung = true; g.audio.play(D.sound); }
    }
    // (ACTION-FEEL) a punch or a kick lands with the visible contact: the fist or foot is furthest out in the middle of
    // the active frames (`land`, ANIM-COMBAT's keying), and an enemy the sweep has already taken (the arc picks up a body
    // near him from its edge as soon as the active frames begin) is struck then, not 2–3 frames before the fist arrives.
    // A blade's sweep reaches a body when the arc does: it lands as it is swept
    if (m.pending?.length && m.t >= D.s + D.a * (D.land ?? 0) - 1e-6) this.land(m);
    // recovery: the next press continues the combo once recovery is half done
    const end = D.s + D.a + D.r;
    if (m.t >= D.s + D.a + D.r * 0.45 && this.buf.peek('attack', this.now) && MELEE.has(this.meleeOf()) && !D.heavy) {
      const w = this.meleeOf();
      this.buf.take('attack', this.now);
      this.comboT = COMBAT.comboWindow;
      this.move = null;
      this.startMove(this.nextCombo(w), this.lastAim?.melee || this.lastAim || { x: Math.sin(h.angle), z: Math.cos(h.angle), src: 'facing' });
      return;
    }
    // late recovery: walking away cancels the last of it
    if (m.t >= D.s + D.a + D.r * 0.75 && this.hero.wantsMove) { this.finishMove(); return; }
    if (m.t >= end) this.finishMove();
  }
  finishMove() {
    const D = this.move?.def;
    this.move = null; this.hero.rig.atk = null;
    this.comboT = D?.heavy ? 0 : COMBAT.comboWindow;
    if (D?.heavy) this.combo = 0;
    // the sword: keep holding through the first strike → wind up a heavy one (release to strike)
    if (D && !D.heavy && this.weapon === 'sword' && this.attackDown && this.combo === 0) {
      this.holding = 'heavy'; this.holdT = this.now - (this.pressT ?? this.now); this.heavyReady = false; this.comboT = 0;
    }
  }
  // hit everything inside the swept sector [a0, a1] (relative to the facing) within reach: each enemy found is struck
  // when the strike reaches it (land)
  sweep(m, a0, a1) {
    const g = this.g, h = this.hero, D = m.def, P = g.physics;
    let any = false;
    for (const e of g.enemies) {
      if (!e.alive || !e.present || m.hit.has(e)) continue;
      const d = h.distTo(e);
      if (d > D.reach + (e.radius || 0.5)) continue;
      const ey = e.pos.y + (e.hover ?? 0);
      if (ey > h.pos.y + 2.4 || ey + (e.hitH ?? 1.2) < h.pos.y - 0.4) continue;
      const rel = angleDiff(h.angle, h.angleTo(e));   // + is left
      const pad = Math.atan2(e.radius || 0.5, Math.max(d, 0.3));
      if (rel < a0 - pad || rel > a1 + pad) continue;
      if (!P.lineOfSight(h.pos.x, h.pos.y + 1.1, h.pos.z, e.pos.x, ey + 0.5, e.pos.z)) continue;
      m.hit.add(e);
      (m.pending ??= []).push(e);
    }
    // crates, ropes, and anything else a chapter wants cut
    if (g.meleeWorld?.(h, D, a0, a1, m.hit)) any = true;
    // the glove's punch sends an enemy bolt in front of it back (once per move)
    if (D.deflect && !m.deflected && g.weapons?.deflect(D.reach + 0.8)) { m.deflected = true; any = true; }
    if (any) g.hitStop = Math.max(g.hitStop || 0, COMBAT.hitStop.light);
  }
  // the enemies the sweep took are struck: damage, their reaction, the impact, the hit-stop
  land(m) {
    const g = this.g, h = this.hero, D = aggr(m.def, h);
    let any = false;
    for (const e of m.pending) {
      if (!e.alive || !e.present) continue;
      const ey = e.pos.y + (e.hover ?? 0);
      const res = e.melee ? e.melee(D, h) : (e.damage(D.dmg, h.pos), 'hit');
      any = true;
      g.impact(e.pos.x, ey + 0.6, e.pos.z, res === 'blocked' ? 'armor' : (e.material || 'flesh'), res, 1, D.mat === 'flesh' ? 'fist' : 'blade');   // (ACTION-SOUND-2: a blade through flesh is not a fist's thud)
      // the glove throws them back (after their own reaction, which set a softer knock-back)
      if (D.knock && res !== 'blocked' && e.kb) { const ka = h.angleTo(e); e.kb.set(Math.sin(ka) * D.knock, Math.cos(ka) * D.knock); }
      if (res === 'blocked') { h.kb.set(-Math.sin(h.angle) * 4, -Math.cos(h.angle) * 4); m.t = Math.max(m.t, D.s + D.a); }
    }
    m.pending.length = 0;
    if (any) g.hitStop = Math.max(g.hitStop || 0, D.heavy ? COMBAT.hitStop.heavy : COMBAT.hitStop.light);
  }

  // ---- the ball
  startThrow(aim, button) {
    const g = this.g, h = this.hero;
    if (!h.hasBall || g.ball.state !== 'idle') return;
    if (g.story?.throwHook?.(h)) return;   // (WELL-71: in the well's recess the ball pulls toward the wall on its own)
    // t: since the press; at: the throw animation's clock (it waits at the wind-up while the press may become a hold);
    // let: the starting button has been released (latched: pressing again does not turn it back into a hold)
    this.throwing = { t: 0, at: 0, let: false, released: false, button, aim };
    g.ball.holdIn(h);
    h.rig.atk = { kind: 'throw' }; h.rig.chargeFull = false;
    h.rig.play('throwQuick'); h.rig.actionT = 0;
  }
  // Tap: the quick throw, released at quickRelease on the animation's clock. Hold past chargeAfter: charge, and
  // release with a short whip when the button comes up. While it is still undecided (held, before chargeAfter)
  // the animation waits at the wind-up, so a hold never throws early.
  stepThrow(dt, out, held, aim) {
    const g = this.g, h = this.hero, T = this.throwing, C = COMBAT.throw;
    T.t += dt;
    if (!held) T.let = true;
    // face the aim (gently) while preparing
    const want = Math.atan2(aim.x, aim.z);
    if (!T.released) { const d = angleDiff(h.angle, want), mx = 14 * dt; h.angle += clamp(d, -mx, mx); }
    if (!T.released) {
      if (!T.let && T.t >= C.chargeAfter) {
        if (!T.charging) { T.charging = true; T.chargeT = 0; h.rig.play('charge'); h.rig.actionT = 0; g.audio.play('charge'); }
        T.chargeT += dt;
        if (T.chargeT >= C.chargeFull && !T.full) { T.full = true; g.audio.play('chargeFull'); g.particles.burst(h.pos.x, h.pos.y + 2.0, h.pos.z, '#ffe27a', 8, 1.5); }
        g.ball.setCharge?.(Math.min(1, T.chargeT / C.chargeFull));
        h.rig.chargeFull = !!T.full;
        out.speedK = C.chargeMoveK; out.anim = 'charge'; out.upper = { kind: 'charge', t: T.chargeT }; out.face = want;
        g.ball.preview?.(h, aim, T.full);
        return;
      }
      if (T.charging && !T.whip) { T.whip = true; h.rig.play('throwQuick'); T.at = C.quickRelease - C.releaseAfterCharge; }
      else { T.at += dt; if (!T.let) T.at = Math.min(T.at, C.windHold); }
      h.rig.actionT = T.at;
      out.speedK = C.moveK; out.anim = 'throwQuick'; out.upper = { kind: 'throw', t: T.at }; out.face = want;
      if (T.at >= C.quickRelease) {
        T.released = true; T.relAt = T.t; h.rig.chargeFull = false;
        const full = !!T.full && h.mp >= 1;
        if (T.full && !full) g.hud.toast('toast_nomp');
        g.ball.preview?.(null);
        g.ball.launch(h, h.behaviour, h.magicLevel, { charged: full, aim: this.lastAim || aim, target: g.targeting?.throwTarget(this.lastAim || aim) });
        // (ACTION-SOUND-2: a throw with no magic left is heard as one: the air only, a falling note; it will not bounce)
        g.audio.play(full ? 'throwHeavy' : g.ball.magic ? 'throw' : 'throwDud');
      }
      return;
    }
    T.at += dt;
    h.rig.actionT = T.at;
    out.speedK = C.moveK; out.anim = 'throwQuick'; out.upper = { kind: 'throw', t: T.at };
    if (T.at >= C.quickDur) { this.throwing = null; h.rig.atk = null; }
  }
  notReady() { const g = this.g; g.audio.play('notReady'); g.hud.weaponFlash?.(); }

  // ---- Baldino's pulse tool
  firePulse(aim) {
    const g = this.g, h = this.hero, C = COMBAT.pulse;
    this.pulseCool = C.recharge; this.pulseT = 0.32; this.pulseAnim = null;
    h.angle = Math.atan2(aim.x, aim.z);
    h.rig.play('pulse'); h.rig.actionT = 0;
    g.audio.play('pulse');
    const fx = Math.sin(h.angle), fz = Math.cos(h.angle);
    for (let i = 0; i < 18; i++) { const r = 0.6 + (i % 6) * 0.7, s = ((i % 3) - 1) * 0.35; g.particles.burst(h.pos.x + (fx + fz * s) * r, h.pos.y + 1.1, h.pos.z + (fz - fx * s) * r, '#9fe8ff', 1, 1); }
    let any = false;
    for (const e of g.enemies) {
      if (!e.alive || !e.present) continue;
      const d = h.distTo(e);
      if (d > C.range + (e.radius || 0.5)) continue;
      if (Math.abs(angleDiff(h.angle, h.angleTo(e))) > C.cone + 0.2) continue;
      if (!g.physics.lineOfSight(h.pos.x, h.pos.y + 1.1, h.pos.z, e.pos.x, e.pos.y + 0.8, e.pos.z)) continue;
      if (e.pulse) { e.pulse(C); any = true; } else g.impact(e.pos.x, e.pos.y + 0.6, e.pos.z, 'none', 'immune');
    }
    if (g.story.pulseHit?.({ x: h.pos.x, y: h.pos.y + 1.1, z: h.pos.z, fx, fz, range: C.range, cone: C.cone })) any = true;
    if (any) g.camRig.shake(0.12);
  }
}
