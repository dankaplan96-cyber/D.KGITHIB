// STAIRBACK-613 in-page helpers (tests/stairback613.mjs): every flight of steps the game builds, found from the colliders
// (not a hand-picked list), and the hero walked into each from behind, from both sides and up its front.
//
// A flight: a run of 3 or more box bricks (stood on: not noStand/block/fill/tread), turned alike (to a quarter turn),
// each touching the next (gap <= 0.12 m) along one of its axes with at least 0.5 m of shared edge across, each top
// 0.08-0.5 m over the one before, all the same way, rising 0.8 m or more in all. Stepping stones (cylinders, or bricks
// with gaps between them) are jump routes and do not form one. Built per area from the bricks the area's build added.
(() => {
  const G = window.game, PH = G.physics, H = G.hero, I = G.input, keys = I.keys;
  const DT = 1 / 30;
  const axes = (c) => ({ x: [c.cos, -c.sin], z: [c.sin, c.cos] });   // a box's local x and z in world (physics.js _inside)
  const cand = (c) => c.type === 'box' && c.enabled && !c.noStand && !c.block && !c.fill && !c.tread && !c.lipGuard && Number.isFinite(c.top) && c.hw <= 14 && c.hd <= 14 && c.hw > 0.04 && c.hd > 0.04 && c.top - c.bottom > 0.05;
  // b seen from a: its centre in a's frame and its half sizes along a's axes (null unless turned alike to a quarter turn)
  const rel = (a, b) => {
    const d = Math.abs(Math.atan2(Math.sin(4 * ((b.rot || 0) - (a.rot || 0))), Math.cos(4 * ((b.rot || 0) - (a.rot || 0))))) / 4;
    if (d > 0.03) return null;
    const q = (((b.rot || 0) - (a.rot || 0)) % Math.PI + Math.PI) % Math.PI, quarter = Math.abs(q - Math.PI / 2) < 0.1;
    const dx = b.x - a.x, dz = b.z - a.z;
    return { lx: dx * a.cos - dz * a.sin, lz: dx * a.sin + dz * a.cos, bx: quarter ? b.hd : b.hw, bz: quarter ? b.hw : b.hd };
  };
  // does b follow a as the next step up? → its rising direction (world unit) or null
  const nextStep = (a, b) => {
    const rise = b.top - a.top; if (rise < 0.08 || rise > 0.5) return null;
    const r = rel(a, b); if (!r) return null;
    const ov = (c, e, ah) => Math.min(c + e, ah) - Math.max(c - e, -ah);
    const ox = ov(r.lx, r.bx, a.hw), oz = ov(r.lz, r.bz, a.hd);
    const gx = Math.abs(r.lx) - (a.hw + r.bx), gz = Math.abs(r.lz) - (a.hd + r.bz);
    const A = axes(a);
    // (one width: each side within 0.25 m of the step below's, so a stepped dais or a wider landing is no step of a
    //  flight; and the front 0.12-1.6 m on from the one below's, so a floor under the flight is not its first step)
    const same = (c, e, ah) => Math.abs((c - e) + ah) <= 0.25 && Math.abs((c + e) - ah) <= 0.25;
    const adv = (c, e, ah) => (c - e) + ah;
    if (ox >= 0.5 && gz <= 0.12 && Math.abs(r.lz) > 0.05 && Math.abs(r.lz) > Math.abs(r.lx) && same(r.lx, r.bx, a.hw)) { const s = Math.sign(r.lz), d = adv(s * r.lz, r.bz, a.hd); if (d < 0.12 || d > 1.6) return null; return [A.z[0] * s, A.z[1] * s]; }
    if (oz >= 0.5 && gx <= 0.12 && Math.abs(r.lx) > 0.05 && Math.abs(r.lx) > Math.abs(r.lz) && same(r.lz, r.bz, a.hd)) { const s = Math.sign(r.lx), d = adv(s * r.lx, r.bx, a.hw); if (d < 0.12 || d > 1.6) return null; return [A.x[0] * s, A.x[1] * s]; }
    return null;
  };
  const SB = {};
  SB.flights = (list) => {
    const C = list.filter(cand);
    // neighbours by a coarse grid
    const cell = 4, grid = new Map(), key = (i, j) => i * 100003 + j;
    for (const c of C) { const b = Math.hypot(c.hw, c.hd) + 0.2; for (let i = Math.floor((c.x - b) / cell); i <= Math.floor((c.x + b) / cell); i++) for (let j = Math.floor((c.z - b) / cell); j <= Math.floor((c.z + b) / cell); j++) { const k = key(i, j); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(c); } }
    const near = (c) => { const s = new Set(), b = Math.hypot(c.hw, c.hd) + 0.2; for (let i = Math.floor((c.x - b) / cell); i <= Math.floor((c.x + b) / cell); i++) for (let j = Math.floor((c.z - b) / cell); j <= Math.floor((c.z + b) / cell); j++) for (const o of grid.get(key(i, j)) || []) if (o !== c) s.add(o); return s; };
    const succ = new Map();
    for (const a of C) { const out = []; for (const b of near(a)) { const u = nextStep(a, b); if (u) out.push({ b, u }); } succ.set(a, out); }
    // longest run from each brick, all steps one way
    const memo = new Map();
    const longest = (a, u) => {
      const k = a; if (!u && memo.has(k)) return memo.get(k);
      let best = [a];
      for (const s of succ.get(a)) { if (u && s.u[0] * u[0] + s.u[1] * u[1] < 0.95) continue; const r = longest(s.b, s.u); if (r.length + 1 > best.length) best = [a, ...r]; }
      if (!u) memo.set(k, best);
      return best;
    };
    const runs = [];
    for (const a of C) { const r = longest(a, null); if (r.length >= 3 && r[r.length - 1].top - r[0].top + 0.0001 >= 0.8 - (r[1].top - r[0].top)) runs.push(r); }
    runs.sort((p, q) => q.length - p.length);
    const used = new Set(), out = [];
    for (const r of runs) {
      if (r.some((c) => used.has(c))) continue;
      const rise = r[r.length - 1].top - r[0].top + (r[1].top - r[0].top);   // (the first step's own riser, as its next)
      if (rise < 0.8) continue;
      r.forEach((c) => used.add(c));
      out.push(SB.shape(r));
    }
    return out;
  };
  // a run's frame: u its rising way, v across; s along u and t along v from the first brick's centre
  SB.shape = (run) => {
    const a = run[0], b = run[1];
    const u = nextStep(a, b), v = [u[1], -u[0]];
    const corners = (c) => { const A = axes(c), o = []; for (const sx of [-1, 1]) for (const sz of [-1, 1]) o.push([c.x + A.x[0] * c.hw * sx + A.z[0] * c.hd * sz, c.z + A.x[1] * c.hw * sx + A.z[1] * c.hd * sz]); return o; };
    const pr = (p) => [(p[0] - a.x) * u[0] + (p[1] - a.z) * u[1], (p[0] - a.x) * v[0] + (p[1] - a.z) * v[1]];
    let s0 = Infinity, s1 = -Infinity, t0 = Infinity, t1 = -Infinity;
    for (const c of run) for (const p of corners(c)) { const [s, t] = pr(p); s1 = Math.max(s1, s); if (c === a) { s0 = Math.min(s0, s); t0 = Math.min(t0, t); t1 = Math.max(t1, t); } }
    const fronts = run.map((c) => Math.min(...corners(c).map((p) => pr(p)[0])));
    const W = (s, t) => [a.x + u[0] * s + v[0] * t, a.z + u[1] * s + v[1] * t];
    const riser = b.top - a.top;
    const F = W(s0 - 0.9, (t0 + t1) / 2);
    const footY = PH.groundAt(F[0], F[1], a.top - 0.6);   // (the ground at the foot: under the first step's top)
    return { run, u, v, s0, s1, t0, t1, fronts, a, last: run[run.length - 1], n: run.length, riser, rise: run[run.length - 1].top - a.top + riser, W, foot: F, footY,
      at: [+a.x.toFixed(1), +a.z.toFixed(1)], stairFlag: run.some((c) => c.stair) };
  };
  // is the point on one of the flight's bricks (at its top) or on its head's level near the head?
  const onFlight = (f, x, z, y) => {
    for (const c of f.run) if (Math.abs(y - c.top) < 0.03 && PH._inside(c, x, z, 0.05)) return true;
    if (y >= f.last.top - 0.05) { const s = (x - f.a.x) * f.u[0] + (z - f.a.z) * f.u[1], t = (x - f.a.x) * f.v[0] + (z - f.a.z) * f.v[1]; if (s > f.s0 - 0.5 && s < f.s1 + 2.5 && t > f.t0 - 2.5 && t < f.t1 + 2.5) return true; }
    return false;
  };
  const place = (x, y, z, a) => {
    H.pos.set(x, y, z); H.onGround = true; H.vy = 0; H.gravity = null; H.sliding = false; H.resetMotion(); H.angle = a; H.airFrom = y; H._fall613 = null; H.coyote = 0; H.jumpBuf = 0;
    if (H.prevPos) H.prevPos.copy(H.pos);
    H.hp = H.maxHp; G.doorCool = 999;
  };
  const behave = (b) => { const k = { normal: 'F1', athletic: 'F2' }[b]; for (let i = 0; i < 3 && H.behaviour !== b; i++) { keys.add(k); I.taps.add(k); G.frame(DT, false); keys.delete(k); G.frame(DT, false); } return H.behaviour === b; };
  // a start beside the flight: ground he stands on there, lower than `top` by more than a step; free of solids
  const startAt = (x, z, top) => {
    const y = PH.groundAt(x, z, top - 0.65);
    if (!Number.isFinite(y) || y < -0.3 || top - y <= 0.6) return null;
    const gi = PH.groundInfo(x, z, y + 0.05); if (Math.abs(gi.h - y) > 0.02) return null;
    if (PH.overlapAt(x, z, y, H.radius) > 0.02 || PH._inStairWall?.(x, z, y) || PH.steepAt(x, z, y)) return null;
    return y;
  };
  // walk (or run and jump) from (x, y, z) heading a for secs; the most he stood on the flight over his start
  SB.walk = (f, x, y, z, a, { secs = 2.6, jump = false, dt = DT, steer = null, trace = null } = {}) => {
    if (!behave(jump ? 'athletic' : 'normal')) return { err: 'behaviour' };
    place(x, y, z, a); G.frame(dt, false); place(x, y, z, a);
    let up = 0, end = null, jumped = false, airMax = 0, room = G.room?.id;
    // the judge: (inside) standing with his middle in a flight brick that stands more than a step over his feet (in the
    // steps' solid: under or behind them); (mount) the rise from the ground he stood on off the flight to the flight, the first frame
    // on it; (inPlace) the most he rose on the flight within 0.3 m across (a climb with no treads crossed)
    let inside = 0, mount = 0, inPlace = 0, offY = y, on = false, px = x, pz = z, placed = 0; const hist = [];
    keys.add('ArrowUp');
    for (let t = 0; t < secs; t += dt) {
      if (steer) H.angle = steer();
      if (jump && !jumped && t > 0.25) { const s = (H.pos.x - f.a.x) * f.u[0] + (H.pos.z - f.a.z) * f.u[1], tt = (H.pos.x - f.a.x) * f.v[0] + (H.pos.z - f.a.z) * f.v[1]; const dd = Math.max(f.s0 - s, s - f.s1, f.t0 - tt, tt - f.t1, 0); if (dd < 1.0 || t > 1.2) { I.taps.add('Space'); keys.add('Space'); jumped = true; } }
      G.frame(dt, false); keys.delete('Space');
      if (trace) trace.push([+H.pos.x.toFixed(2), +H.pos.y.toFixed(2), +H.pos.z.toFixed(2), H.onGround ? 1 : 0]);
      if (!H.onGround) airMax = Math.max(airMax, H.pos.y - y);
      const fl = H.onGround && onFlight(f, H.pos.x, H.pos.z, H.pos.y);
      if (fl) up = Math.max(up, H.pos.y - y);
      if (H.onGround) for (const c of f.run) if (c.top > H.pos.y + 0.57 && c.bottom < H.pos.y + 1.7 && PH._inside(c, H.pos.x, H.pos.z)) { inside++; break; }   // (standing in it: in the air a jump's head may pass a slab's underside, which is no climb)
      // (put back by the game, more than a metre in a frame: a fall's rescue; what follows is no climb of his)
      if (Math.hypot(H.pos.x - px, H.pos.z - pz) > 1.0) { placed++; offY = H.pos.y; hist.length = 0; on = true; }
      px = H.pos.x; pz = H.pos.z;
      if (H.onGround) {
        if (fl && !on) mount = Math.max(mount, H.pos.y - offY);
        if (!fl) { offY = H.pos.y; hist.length = 0; }
        else { hist.push([H.pos.x, H.pos.y, H.pos.z]); for (let j = hist.length - 2; j >= 0 && j >= hist.length - 16; j--) { const h = hist[j]; if (Math.hypot(H.pos.x - h[0], H.pos.z - h[2]) < 0.3) inPlace = Math.max(inPlace, H.pos.y - h[1]); } }
        on = fl;
      }
      if (G.state !== 'play' || (G.room?.id) !== room) { end = 'state:' + G.state + '/' + (G.room?.id ?? 'citadel'); break; }
    }
    keys.delete('ArrowUp'); I.taps.delete('Space');
    if (!end) G.frame(dt, false);
    return { up: +up.toFixed(2), placed, inside, mount: +mount.toFixed(2), inPlace: +inPlace.toFixed(2), air: +airMax.toFixed(2), end, at: [+H.pos.x.toFixed(2), +H.pos.y.toFixed(2), +H.pos.z.toFixed(2)], jumped };
  };
  // every way in that is not the front: behind (3 points across, 3 headings) and both sides at each step (every
  // other step on a long flight), each walked and jumped
  SB.probe = (f, { jumps = true, fps60 = true } = {}) => {
    const res = [], ang = (dx, dz) => Math.atan2(dx, dz);
    const tries = [];
    const mid = (f.t0 + f.t1) / 2, half = (f.t1 - f.t0) / 2;
    for (const t of [mid, f.t0 + Math.min(0.5, half * 0.5), f.t1 - Math.min(0.5, half * 0.5)]) for (const turn of [0, 0.6, -0.6]) {
      const p = f.W(f.s1 + 0.9, t), d = [-f.u[0], -f.u[1]], c = Math.cos(turn), s = Math.sin(turn);
      tries.push({ way: 'behind', x: p[0], z: p[1], a: ang(d[0] * c - d[1] * s, d[0] * s + d[1] * c), top: f.last.top });
    }
    const step = f.n > 8 ? 2 : 1;
    for (let k = 0; k < f.n; k += step) {
      const c = f.run[k], s = f.fronts[k] + Math.min(0.25, (k + 1 < f.n ? f.fronts[k + 1] - f.fronts[k] : 0.5) / 2);
      for (const side of [-1, 1]) { const p = f.W(s, side < 0 ? f.t0 - 0.9 : f.t1 + 0.9); tries.push({ way: side < 0 ? 'side-' : 'side+', k, x: p[0], z: p[1], a: ang(-f.v[0] * side, -f.v[1] * side), top: c.top }); }
    }
    for (const T of tries) {
      const y = startAt(T.x, T.z, T.top);
      if (y == null) { res.push({ ...T, skip: true }); continue; }
      const settle = () => { if (G.state !== 'play') { P.settle(); keys.clear(); } };
      const pick = (w) => ({ up: w.up, placed: w.placed || undefined, inside: w.inside, mount: w.mount, inPlace: w.inPlace, end: w.end || undefined });
      const r = { way: T.way, k: T.k, x: +T.x.toFixed(2), z: +T.z.toFixed(2), y: +y.toFixed(2) };
      r.walk = pick(SB.walk(f, T.x, y, T.z, T.a)); settle();
      if (fps60 && T.way === 'behind') { r.walk60 = pick(SB.walk(f, T.x, y, T.z, T.a, { dt: 1 / 60 })); settle(); }
      if (jumps) { const j = SB.walk(f, T.x, y, T.z, T.a, { jump: true }); r.jump = { ...pick(j), air: j.air, jumped: j.jumped }; settle(); }
      res.push(r);
    }
    behave('normal');
    return res;
  };
  // the front: from the foot up the middle of the flight to its head, and back down to the foot
  // (b: 'athletic' runs it, 0.165 m a frame at the game's longest step: one move must not span two treads)
  SB.front = (f, b = 'normal') => {
    if (!behave(b)) return { err: 'behaviour' };
    const mid = (f.t0 + f.t1) / 2;
    let F = f.foot, y = f.footY, from = 'foot';
    const clear = (P, y) => Number.isFinite(y) && PH.overlapAt(P[0], P[1], y, H.radius) <= 0.02 && !PH._inStairWall?.(P[0], P[1], y);
    if (!(Number.isFinite(y) && f.a.top - y <= 0.6 && f.a.top - y >= 0.02 && clear(F, y))) {
      // (no clear ground at the foot, a floor that is the first step, a wall before it: from the first step's tread)
      F = f.W(f.fronts[0] + 0.2, mid); y = f.a.top; from = 'first step';
      if (!clear(F, y) || Math.abs(PH.groundAt(F[0], F[1], y + 0.05) - y) > 0.02) return { skip: 'no clear foot or first step' };
    }
    const T = f.W(f.s1 - 0.25, mid), len = f.s1 - f.s0 + 0.9;
    const steerTo = (P) => () => Math.atan2(P[0] - H.pos.x, P[1] - H.pos.z);
    const up = SB.walk(f, F[0], y, F[1], Math.atan2(f.u[0], f.u[1]), { secs: len / 1.6 + 2, steer: steerTo(T) });
    const top = H.onGround && H.pos.y >= f.last.top - 0.06;
    // and back down from where he is
    keys.add('ArrowUp'); let down = null;
    for (let t = 0; t < len / 1.6 + 2; t += DT) { H.angle = Math.atan2(F[0] - H.pos.x, F[1] - H.pos.z); if (Math.hypot(F[0] - H.pos.x, F[1] - H.pos.z) < 0.3) break; G.frame(DT, false); }
    keys.delete('ArrowUp'); G.frame(DT, false);
    down = H.pos.y <= y + 0.1 && Math.hypot(F[0] - H.pos.x, F[1] - H.pos.z) < 0.8;
    return { from, top, down, reached: up.at, end: up.end };
  };
  // stair-flagged bricks in no flight found here (a two-brick flight, a kerb, a reused flag): each, its height over the
  // ground 0.5 m out from each face (more than a step: that face is a wall to him now)
  SB.loose = (list, flights) => {
    const inF = new Set(flights.flatMap((f) => f.run));
    return list.filter((c) => c.stair && c.enabled && !c.noStand && !inF.has(c)).map((c) => {
      const A = axes(c); let face = -Infinity;
      for (const [ax, h] of [[A.x, c.hw], [A.z, c.hd]]) for (const s of [-1, 1]) {
        const x = c.x + ax[0] * (h + 0.5) * s, z = c.z + ax[1] * (h + 0.5) * s, g = PH.groundAt(x, z, c.top - 0.01);
        if (Number.isFinite(g)) face = Math.max(face, c.top - g);
      }
      return { at: [+c.x.toFixed(1), +c.z.toFixed(1)], top: +c.top.toFixed(2), h: +(c.top - c.bottom).toFixed(2), size: [+(2 * c.hw).toFixed(2), +(2 * c.hd).toFixed(2)], face: +face.toFixed(2) };
    });
  };
  SB.enter = (id) => {
    keys.clear();
    if (id === 'citadel') { if (G.room) G.exitRoom({ x: G.world.well.x + 4, z: G.world.well.z + 4 }, true, true); }
    else { G.regions.ensure(id, 'stairback613'); G.enterRoom(id, null, true, true); }
    G.doorCool = 999; G.step(0.2);
    return G.room?.id ?? 'citadel';
  };
  // a control jump on the flat where he stands now: does the jump leave the ground?
  SB.controlJump = () => { const x = H.pos.x, y = H.pos.y, z = H.pos.z; behave('athletic'); place(x, y, z, H.angle); I.taps.add('Space'); keys.add('Space'); let m = 0; for (let i = 0; i < 40; i++) { G.frame(DT, false); keys.delete('Space'); m = Math.max(m, H.pos.y - y); } behave('normal'); place(x, y, z, H.angle); return +m.toFixed(2); };
  window.SB = SB;
})();
