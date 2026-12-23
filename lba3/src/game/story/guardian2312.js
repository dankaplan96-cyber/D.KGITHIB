// GUARDIAN-2312 (the owner in the snakes' court, 23.12, a photo of the stone guardian: "the enemy's animation isn't smooth,
// and one can get past easily without any effort"; `?guardian=old`: story/temple163.js as it was). He jumped from pose to
// pose, slid back to his post without moving his legs, and after each of his two charges knelt down again and waited.
//   - the figure: every joint eases to its pose (none jumps), he turns at a heavy thing's pace, and he walks: the foot on
//     the ground stays where it stands, the other is lifted past it, his weight comes down on each step (a thud, dust, the
//     floor shaking when he is near). The charge is the same walk, long and leaning
//   - the fight: once the first buttress is down he stays up. He walks toward what he hears, aims (following him first, then
//     fixed: that is the moment to step aside) and charges straight on until something stops him; close by he raises his fists and
//     brings them down. Careful steps (Discreet) lose him. The tour bell still calls him to the second buttress, which
//     takes two charges: the first cracks it. Then the latch, with him still about
//   - fair: every blow is shown before it falls, none comes twice in a row, each hit gives a longer pause (more after three),
//     nothing moves while someone talks, and leaving the court ends it (he goes back to his post; what is broken stays so)
// Flags: temple163.js's own (t163_guardA, t163_guardB, t163_guard) and t163_guardB1 (the second buttress cracked).
export const GUARDIAN = typeof location === 'undefined' || !/[?&]guardian=old\b/.test(location.search);
// (speeds in m/s, times in s; near: he hears a careless step from there, sight: he sees even a careful one before him)
export const FIGHT = { walk: 1.7, charge: 8.6, home: 1.7, seek: 2.8, near: 11, sight: 3.2, aim: 0.85, fix: 0.5, rest: [2.0, 1.5], stun: 2.1, pain: 2.6, smash: 2.5, smashT: 0.75, hitR: 1.5, run: 11 };
const LEG = 0.97, SCALE = 1.5, AREA = { i0: 30.9, i1: 41.4, j0: 46.7, j1: 56.0 }, PIT = [40.5, 54.7, 1.5];
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), lim = (v, m) => Math.max(-m, Math.min(m, v)), soft = (k, dt) => 1 - Math.exp(-k * dt);

export class Guardian2312 {
  constructor(t163) { this.t = t163; this.j = null; this.sp = 0; this.ph = 0; this.foot = 0; this.hits = 0; }
  get A() { return this.t.T.arena; }
  w(i, j) { const T = this.t.T, t1 = this.t.R('butemple').t161; return { x: T.cx + (i - t1.NI / 2) * 0.8672, z: T.cz + (j - t1.NJ / 2) * 0.8672 }; }
  play(n) { const S = this.t.guard; this.t.game.audio.play(n, { x: S.x, y: this.A.y + 1, z: S.z }); }
  set(st) { const S = this.t.guard; S.st = st; S.t = 0; }
  // can he stand there: the court's own floor, off the stair down, nothing in the way
  free(x, z, ahead = 0.55) {
    const a = this.w(AREA.i0, AREA.j0), b = this.w(AREA.i1, AREA.j1), p = this.w(PIT[0], PIT[1]);
    if (x < a.x || x > b.x || z < a.z || z > b.z || Math.hypot(x - p.x, z - p.z) < PIT[2]) return false;
    return !this.t.game.physics.blockedAt(x, z, this.A.y, ahead) && Math.abs(this.t.game.physics.groundAt(x, z, this.A.y + 0.5) - this.A.y) < 0.12;
  }
  // a step toward (x, z), round what stands between; true when there
  walkTo(x, z, speed, dt, near = 0.12) {
    const S = this.t.guard, dx = x - S.x, dz = z - S.z, d = Math.hypot(dx, dz);
    if (d <= near) { this.sp += (0 - this.sp) * soft(6, dt); return this.sp < 0.15; }
    let want = Math.atan2(dx, dz);
    if (d > 0.7) for (const o of [0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6, 2.3, -2.3]) { const a = want + o * (this.side ?? 1); if (this.free(S.x + Math.sin(a) * 0.75, S.z + Math.cos(a) * 0.75)) { if (o && Math.abs(o) > 0.6) this.side = Math.sign(o * (this.side ?? 1)) || 1; want = a; break; } }
    const off = this.turn(want, 2.4, dt), v = Math.abs(off) > 1.1 ? 0 : speed * Math.min(1, 0.35 + d / 1.2) * Math.cos(off);
    this.sp += lim(v - this.sp, 3.2 * dt);
    const st = Math.min(d, this.sp * dt), nx = S.x + Math.sin(S.yaw) * st, nz = S.z + Math.cos(S.yaw) * st;
    if (d < 0.7) { S.x += dx / d * st; S.z += dz / d * st; } else if (this.free(nx, nz, 0.3)) { S.x = nx; S.z = nz; } else this.sp *= 0.8;
    return false;
  }
  // turns at a heavy thing's pace (rad/s), eased at the end; returns what is left
  turn(a, rate, dt) { const S = this.t.guard, d = wrap(a - S.yaw), k = lim(d * 5, rate); this.yv = (this.yv || 0) + lim(k - (this.yv || 0), 9 * dt); S.yaw += Math.abs(this.yv * dt) > Math.abs(d) ? d : this.yv * dt; return d; }

  // a noise (his steps, the bell, a stone). The bell calls him from anything but a charge or the floor
  noise(p, why) {
    const t = this.t, S = t.guard, f = t.f;
    if (!t.live() || !S || f.t163_guard || !(['kneel', 'rise', 'hunt', 'return', 'smash'].includes(S.st) || (S.st === 'tell' && why === 'chime'))) return false;
    if (why === 'chime') { const B = this.A.B; t.game.audio.play('tRing', { x: B.x - 0.2, y: this.A.y + 4.45, z: B.z }); t._ch = 1.4; }
    S.to = { x: p.x, z: p.z }; S.why = why; S.fixed = S.down = false;
    // (the bell while the pipe stands between them: round it first, then the charge; a ring is never wasted)
    this.set(why === 'chime' && !this.lane(S.x, S.z, p.x, p.z) ? 'seek' : 'tell'); this.play('rumble'); return true;
  }
  step(dt) {
    const t = this.t, g = t.game, S = t.guard, T = t.T, f = t.f, h = g.hero, A = this.A;
    t._glow = Math.max(0, (t._glow || 0) - dt * 1.5);
    const court = t.here('butemple') && t.zone() === 'court', play = g.state === 'play' && !g.trans, live = t.live() && !f.t163_guard;
    if (!t.here('butemple')) { if (!['kneel', 'hold'].includes(S.st)) { if (S.st === 'free') T.archway.setOpen(true); t.guardPose(f.t163_guard || t.past() ? 'hold' : 'kneel'); } return; }
    if (S.st === 'free') { S.t += dt; this.freeStep(dt); }
    else if (play) { S.t += dt; this.think(dt, court, live, h, A, g, f, T, S); }
    else this.sp += (0 - this.sp) * soft(6, dt);
    T.guardianCol.enabled = S.st === 'kneel' || S.st === 'hold' || S.st === 'stun';
    this.pose(dt);
  }
  think(dt, court, live, h, A, g, f, T, S) {
    const t = this.t, dx = h.pos.x - S.x, dz = h.pos.z - S.z, d = Math.hypot(dx, dz), to = Math.atan2(dx, dz), level = Math.abs(h.pos.y - A.y) < 1.5 && !h.dead;
    const loud = h.behaviour !== 'discreet' && (h.speed || 0) > 1.0, seen = d < FIGHT.sight && Math.abs(wrap(to - S.yaw)) < 1.2, aware = court && live && level && ((d < FIGHT.near && loud) || seen);
    if (aware) { this.last = { x: h.pos.x, z: h.pos.z }; this.lost = 0; } else this.lost = (this.lost || 0) + dt;
    this.wait = Math.max(0, (this.wait || 0) - dt);
    const st = S.st;
    if (st === 'kneel') {
      this.sp = 0;
      if (!court || !live) { t._courtT = 0; return; }
      t._courtT = (t._courtT || 0) + dt;
      // the first time: a stone falls by the first buttress, and he goes for the noise
      if (!f.t163_guardA) { if (t._courtT > 1.4) { t._courtT = -99; g.particles.burst(A.A.x - 0.6, A.A.y + 3.5, A.A.z, '#c8b89a', 18, 1.6); g.audio.play('hitStone', { x: A.A.x, y: A.A.y + 1, z: A.A.z }); this.noise({ x: A.A.x - 1.3, z: A.A.z }, 'stone'); } }
      else if (t._courtT > 1.2 && S.t > 0.8) { this.set('rise'); this.play('grind'); this.wait = 1.6; }
    } else if (st === 'rise') { if (S.t > 1.3) this.set('hunt'); }
    else if (st === 'hunt') {
      if (!court || !live) { this.away = (this.away || 0) + dt; if (this.away > 1.2) { this.away = 0; this.set('return'); } }
      else this.away = 0;
      // close by: both fists; farther off: a charge; else toward what he last heard, or round the pipe, listening
      if (aware && !this.wait && d < FIGHT.smash) { S.why = 'step'; this.set('smash'); this.play('grind'); }
      else if (aware && !this.wait && d > 3 && this.clear(S.x, S.z, h.pos.x, h.pos.z)) this.noise({ x: h.pos.x, z: h.pos.z }, 'step');
      else if (this.last && this.lost < 3.5) { if (d > 2.1) this.walkTo(this.last.x, this.last.z, FIGHT.walk, dt, 1.0); else { this.turn(to, 2.4, dt); this.sp += (0 - this.sp) * soft(6, dt); } }
      else { const R = [[38.6, 47.4], [32.0, 47.2], [31.6, 53.6], [37.5, 53.8]], p = this.w(...R[(this.leg ??= 0)]); if (this.walkTo(p.x, p.z, FIGHT.walk * 0.7, dt, 0.4)) this.leg = (this.leg + 1) % R.length; }
    } else if (st === 'seek') {
      const p = A.post, there = this.walkTo(p.x, p.z, FIGHT.seek, dt, 0.3);
      if (there || S.t > 9 || (S.t > 0.3 && this.lane(S.x, S.z, S.to.x, S.to.z))) { this.set('tell'); this.play('rumble'); }
    } else if (st === 'tell') {
      this.sp += (0 - this.sp) * soft(8, dt);
      if (S.why === 'step' && S.t < FIGHT.aim && level) S.to = { x: h.pos.x, z: h.pos.z };
      this.turn(Math.atan2(S.to.x - S.x, S.to.z - S.z), 4.2, dt);
      if (S.t > FIGHT.aim && !S.fixed) { S.fixed = true; g.particles.burst(S.x, A.y + 0.15, S.z, '#c8b89a', 12, 1.4); }
      if (S.t > FIGHT.aim + FIGHT.fix) { S.fixed = false; S.dir = S.why === 'step' ? S.yaw : Math.atan2(S.to.x - S.x, S.to.z - S.z); S.x0 = S.x; S.z0 = S.z; this.set('charge'); this.play('whoosh'); }
    } else if (st === 'charge') {
      const w = wrap(S.dir - S.yaw); S.yaw += lim(w, 8 * dt);
      this.sp += lim(FIGHT.charge - this.sp, 24 * dt);
      const stp = this.sp * dt, nx = S.x + Math.sin(S.dir) * stp, nz = S.z + Math.cos(S.dir) * stp, gone = Math.hypot(S.x - S.x0, S.z - S.z0);
      const bell = S.why !== 'step' && Math.hypot(S.to.x - S.x, S.to.z - S.z) < 0.3 + stp;
      const wall = bell || g.physics.blockedAt(nx + Math.sin(S.dir) * 0.75, nz + Math.cos(S.dir) * 0.75, A.y, 0.35) || !this.free(nx, nz, 0.2);
      if (!wall) { S.x = nx; S.z = nz; }
      if (level && Math.hypot(h.pos.x - S.x, h.pos.z - S.z) < FIGHT.hitR) this.blow(2, true);
      else if (wall) { this.sp = 0; t.hitWall(); this.wait = this.rest(); }
      else if (gone > FIGHT.run || S.t > 2.4) { this.set('hunt'); this.wait = this.rest(); }
    } else if (st === 'smash') {
      this.sp += (0 - this.sp) * soft(8, dt);
      if (S.t < FIGHT.smashT * 0.6) this.turn(to, 3, dt);
      if (S.t > FIGHT.smashT && !S.down) {
        S.down = true; this.play('slam'); g.camRig?.shake?.(0.16);
        const fx = S.x + Math.sin(S.yaw) * 1.3, fz = S.z + Math.cos(S.yaw) * 1.3; g.particles.burst(fx, A.y + 0.15, fz, '#c8b89a', 22, 2.6);
        if (level && Math.hypot(h.pos.x - fx, h.pos.z - fz) < 1.7) this.blow(1, false);
      }
      if (S.t > FIGHT.smashT + 0.9 && S.st === 'smash') { S.down = false; this.set('hunt'); this.wait = this.rest(); }
    } else if (st === 'stun') { this.sp = 0; if (S.t > (S.long || FIGHT.stun)) { S.long = 0; this.set(live && f.t163_guardA ? 'hunt' : 'return'); this.wait = Math.max(this.wait, 0.7); } }
    else if (st === 'return') {
      if (court && live && f.t163_guardA && aware) { this.set('hunt'); this.wait = 1; return; }
      const p = A.post; if (this.walkTo(p.x, p.z, FIGHT.home, dt) && Math.abs(this.turn(Math.atan2(A.pipe.x - S.x, A.pipe.z - S.z), 2.4, dt)) < 0.06) { this.set('kneel'); this.play('rumble'); }
    }
  }
  rest() { return FIGHT.rest[this.t.f.t163_guardB ? 1 : 0] + (this.hits >= 3 ? 1.2 : 0); }
  // nothing between the two (a charge into the step beside him tells the player nothing)
  clear(x0, z0, x1, z1) { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.5); for (let q = 1; q < n; q++) if (this.t.game.physics.blockedAt(x0 + (x1 - x0) * q / n, z0 + (z1 - z0) * q / n, this.A.y, 0.2)) return false; return true; }
  // a charge from the one place to the other meets nothing before its last step (charge's own tests)
  lane(x0, z0, x1, z1) {
    const d = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / d, uz = (z1 - z0) / d;
    for (let q = 0.2; q < d - 0.6; q += 0.25) { const x = x0 + ux * q, z = z0 + uz * q; if (!this.free(x, z, 0.2) || (q < d - 1.4 && this.t.game.physics.blockedAt(x + ux * 0.75, z + uz * 0.75, this.A.y, 0.35))) return false; }
    return true;
  }
  // he is hit: once, then a pause long enough to get well away
  blow(n, heavy) {
    const g = this.t.game, S = this.t.guard, h = g.hero, hp = h.hp; h.damage(n, { x: S.x, y: this.A.y, z: S.z }, heavy);
    if (h.hp === hp && heavy) return;   // (dodged: the charge goes on)
    this.hits++; S.down = false; if (heavy) { S.long = FIGHT.pain; this.set('stun'); this.sp = 0; } this.wait = this.rest() + 1.2;
  }
  // the latch struck: to the arch, turned to it, and the lintel up on his hands
  freeStep(dt) {
    const t = this.t, S = t.guard, T = t.T, p = this.A.hold, g = t.game;
    if (!S.there) { if (S.t > 0.9) { const d = Math.hypot(p.x - S.x, p.z - S.z); if (d > 0.7 ? this.walkTo(p.x, p.z, FIGHT.walk * 1.15, dt) : this.last5(p, d, dt)) { S.there = true; S.t = 1; } else if (S.t > 14) { S.x = p.x; S.z = p.z; S.there = true; S.t = 1; } } else this.sp += (0 - this.sp) * soft(6, dt); return; }
    this.sp += (0 - this.sp) * soft(6, dt);
    if (Math.abs(this.turn(Math.PI, 2.4, dt)) < 0.05 && S.t > 1.3) { S.yaw = Math.PI; S.there = false; this.set('hold'); this.openT = 0.75; this.play('grind'); }
    void g; void T;
  }
  last5(p, d, dt) { const S = this.t.guard; if (d < 0.06) { S.x = p.x; S.z = p.z; return true; } const st = Math.min(d, 1.1 * dt); this.sp = 1.1; S.x += (p.x - S.x) / d * st; S.z += (p.z - S.z) / d * st; this.turn(Math.atan2(p.x - S.x, p.z - S.z), 2.4, dt); return false; }

  // ---- the figure: the pose wanted now, every joint eased to it
  pose(dt) {
    const t = this.t, T = t.T, G = T.guardian, S = t.guard, g = t.game, st = S.st, tt = g.time || 0, snap = !this.j || dt === 0;
    if (this.openT > 0 && (this.openT -= dt) <= 0) { T.archway.setOpen(true); g.audio.play('rumble'); g.camRig?.shake?.(0.1); t.afterFree?.(); t.afterFree = null; }
    G.root.position.set(S.x - T.cx, this.A.y, S.z - T.cz); G.root.rotation.y = S.yaw;
    const cr = st === 'hold' ? 0.6 : 0.85, col = T.guardianCol; if (col.r !== cr || Math.hypot(col.x - S.x, col.z - S.z) > 0.01) { col.r = cr; T.moveGuardCol(S.x, S.z); }
    // the walk: its phase from the ground covered (and from turning on the spot)
    const sp = st === 'kneel' || st === 'hold' || st === 'stun' ? 0 : this.sp, turning = ['kneel', 'hold', 'stun', 'charge'].includes(st) ? 0 : Math.max(0, Math.abs(this.yv || 0) - 0.35) * 0.45, run = Math.min(1, Math.max(0, (sp - 2) / 5));
    const amp = 0.4 + run * 0.32, sa = Math.sin(amp), stride = 2 * LEG * SCALE * sa, go = Math.min(1, Math.max(sp / 0.7, turning / 0.4)), was = Math.floor(this.ph);
    this.ph += Math.max(sp, turning) * dt / stride; this.go = (this.go ?? 0) + (go - (this.go ?? 0)) * soft(9, dt);
    const u = this.ph - Math.floor(this.ph), side = Math.floor(this.ph) % 2, front = sp > turning ? 1 : 0.35, k = this.go * front;
    if (Math.floor(this.ph) !== was && go > 0.3) this.thud(1 - side, run);
    const down = Math.asin(lim(sa * (2 * u - 1), 0.99)) * k, e = u * u * (3 - 2 * u), swing = amp * (1 - 2 * e) * k, lift = Math.sin(Math.PI * u) * (0.17 + run * 0.1) * this.go;
    const kneel = st === 'kneel' ? 1 : 0, W = { hy: 1.0 - LEG * (1 - Math.cos(down)) - 0.03 * run, l0: side ? swing : down, l1: side ? down : swing, y0: side ? lift : 0, y1: side ? 0 : lift, tx: 0.06 + 0.03 * this.go, ty: 0, tz: 0, hx: 0, hz: 0, a0: 0, a1: 0, o: 0.08 };
    // (his shoulders against his hips, the arms with them, his weight over the foot on the ground)
    const sw = (side ? 1 : -1) * Math.cos(Math.PI * u) * this.go; W.ty = -0.12 * sw; W.tz = (side ? 1 : -1) * Math.sin(Math.PI * u) * 0.05 * this.go; W.a0 = 0.34 * sw; W.a1 = -0.34 * sw;
    let rate = 14, legs = 40;
    if (kneel) { Object.assign(W, { hy: 0.55, l0: -1.2, l1: 0.4, y0: 0, y1: 0, tx: 0.5 + Math.sin(tt * 1.1) * 0.012, a0: -0.9, a1: -0.9, hx: 0.15 }); rate = 4; legs = 4; }
    else if (st === 'rise') { const q = Math.min(1, S.t / 1.3); W.tx = 0.5 * (1 - q); W.a0 = W.a1 = -0.6 * (1 - q); rate = 4; legs = 4; }
    else if (st === 'hunt' || st === 'return' || st === 'seek') { W.hy2 = 0; if (this.lost > 1.2 && st === 'hunt') W.hyaw = Math.sin(tt * 1.3) * 0.5; W.o = 0.14; }
    else if (st === 'tell') { const q = Math.min(1, S.t / FIGHT.aim); W.tx = 0.12 + 0.34 * q; W.a0 = W.a1 = 0.55 * q; W.o = 0.3 * q; W.hx = -0.25 * q; W.hy -= 0.09 * q; W.l0 = -0.28 * q; W.l1 = 0.3 * q; W.y0 = W.y1 = 0; if (S.fixed) W.tz = Math.sin(tt * 34) * 0.012; rate = 9; legs = 9; }
    else if (st === 'charge') { W.tx = 0.52; W.hx = -0.35; W.a0 = 0.5 + 0.35 * sw; W.a1 = 0.5 - 0.35 * sw; W.o = 0.28; }
    else if (st === 'smash') { const q = S.t / FIGHT.smashT; if (q < 1) { const dr = Math.max(0, (q - 0.82) / 0.18) ** 2; W.a0 = W.a1 = -2.7 * Math.min(1, q * 1.6) + 1.75 * dr; W.tx = -0.16 + 0.7 * dr; W.hx = 0.2 * (1 - dr); rate = dr ? 30 : 9; } else { const b = Math.min(1, (S.t - FIGHT.smashT) / 0.9); W.a0 = W.a1 = -0.95 * (1 - b * b); W.tx = 0.62 * (1 - b * b); W.hy -= 0.12 * (1 - b); rate = 26; } }
    else if (st === 'stun') { const q = Math.max(0, 1 - S.t / (S.long || FIGHT.stun)); W.tx = 0.3 * q; W.tz = Math.sin(tt * 3.1) * 0.07 * q; W.hz = Math.sin(tt * 5) * 0.2 * q; W.hx = 0.3 * q; W.a0 = 0.15 * q; W.a1 = -0.1 * q; W.hy -= 0.05 * q; rate = 9; legs = 8; }
    else if (st === 'free' && !S.there && S.t < 0.9) { W.tx = -0.1; W.hx = -0.2; rate = 5; }
    else if (st === 'hold') { W.a0 = W.a1 = -2.45; W.tx = 0; W.hx = -0.1; W.o = 0; W.l0 = -0.12; W.l1 = 0.14; W.y0 = W.y1 = 0; W.hy = 0.985; W.tz = Math.sin(tt * 0.9) * 0.006; rate = 4; legs = 6; }
    const J = snap ? (this.j = { ...W, hyaw: W.hyaw || 0 }) : this.j, kr = soft(rate, dt), kl = soft(legs, dt);
    if (!snap) for (const n of ['hy', 'l0', 'l1', 'y0', 'y1', 'tx', 'ty', 'tz', 'hx', 'hz', 'a0', 'a1', 'o', 'hyaw']) J[n] += ((W[n] || 0) - J[n]) * (/^(hy|l|y)[01]?$/.test(n) ? kl : kr);
    G.hips.position.y = J.hy; G.legs[0].rotation.x = J.l0; G.legs[1].rotation.x = J.l1; G.legs[0].position.y = -0.1 + J.y0; G.legs[1].position.y = -0.1 + J.y1;
    G.torso.rotation.set(J.tx, J.ty, J.tz); G.head.rotation.set(J.hx - J.tx * 0.4, J.hyaw, J.hz); G.arms[0].rotation.set(J.a0, 0, -J.o); G.arms[1].rotation.set(J.a1, 0, J.o);
    const lit = Math.max(t._glow || 0, st === 'charge' || S.fixed ? 1 : st === 'tell' || st === 'smash' ? 0.75 : st === 'hunt' ? 0.35 : st === 'hold' ? 0.5 : 0);
    this.lit = snap ? lit : (this.lit ?? 0) + (lit - (this.lit ?? 0)) * soft(10, dt); G.glow.emissiveIntensity = 0.45 + this.lit * 2.4;
  }
  // a foot comes down
  thud(side, run) {
    const t = this.t, g = t.game, S = t.guard, s = side ? 0.42 : -0.42, x = S.x + Math.cos(S.yaw) * s + Math.sin(S.yaw) * 0.5, z = S.z - Math.sin(S.yaw) * s + Math.cos(S.yaw) * 0.5;
    if (t.zone() !== 'court') return;
    g.audio.play('gStep', { x: S.x, y: this.A.y, z: S.z }); g.particles.burst(x, this.A.y + 0.08, z, '#c8b89a', run > 0.3 ? 7 : 4, 0.7);
    const d = Math.hypot(g.hero.pos.x - S.x, g.hero.pos.z - S.z); if (d < 6) g.camRig?.shake?.(0.05 * (1 - d / 6) + 0.03 * run);
  }
}
