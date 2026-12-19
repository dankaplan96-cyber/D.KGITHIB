// STUCK-SWEEP (the user, 30.11: "make sure nobody gets stuck in places like this in the WHOLE game"; docs/lba-maturity/
// STUCK-SWEEP.md): the in-page half of tests/stuck-sweep.mjs. Loaded into the page; window.SW.
//   SW.area(id, opts)  one area (an outdoor area or a room; 'citadel' for Citadel outdoors):
//     1. reach: a flood fill over a grid (0.35 m in rooms, 0.5 m outdoors) from where a player comes in (the area's spawn,
//        a step inside each of its exits), with the moves a player has: a walk (the hero's own physics.move, in 0.1 m
//        sub-steps, up to a step and never up a slope too steep to stand), a drop (down up to 3 m, one way) and an
//        Athletic jump onto something up to 1.1 m higher (0.7–1.05 m on, one way). Door and exit triggers are not crossed.
//     2. samples: every reached cell within 0.85 m of a solid (or where a walk to a neighbour failed).
//     3. the walk-out, fast: the hero put there (on the ground) and walked by his own Hero.update with a fake input (the
//        Classic stick forward, his facing set to each of 8 ways, 0.7 s each; then an Athletic jump each way): free when
//        any try takes him more than 1 m away. Hero.update is the same code the game runs per frame (the move, the
//        slope's foot, the slide and its rescue, people kept apart), without the rest of the frame.
//     4. confirm, by keys: each spot left is tried again in the running game (G.step), keys held: P.face to each of 8
//        ways and Up for 0.8 s; F2 and Space with Up. Left after that: trapped.
//   The answer is small: counts, ms, and each trapped spot (world and the area's own frame, how it was reached, what
//   he touches there).
(() => {
  const G = window.game, PH = G.physics, H = G.hero;
  const DT = 1 / 30;
  const STEP_UP = 0.55;
  const probe = { pos: new (H.pos.constructor)(), radius: H.radius, onGround: true, vy: 0 };
  // can he walk from (x, y, z) to (nx, nz)? the new height, or null
  const walk = (x, y, z, nx, nz) => {
    probe.radius = H.radius; probe.pos.set(x, y, z); probe.onGround = true;
    const n = Math.max(1, Math.ceil(Math.hypot(nx - x, nz - z) / 0.1));
    for (let i = 1; i <= n; i++) {
      const px = x + (nx - x) * i / n, pz = z + (nz - z) * i / n;
      PH.move(probe, px - probe.pos.x, pz - probe.pos.z);
      if (Math.hypot(probe.pos.x - px, probe.pos.z - pz) > 0.04) return null;
      probe.pos.y = PH.groundAt(px, pz, probe.pos.y);
    }
    const ny = probe.pos.y;
    if (PH.steepAt(nx, nz, ny)) return null;
    return ny;
  };
  const near = (x, z, y, r) => PH.blockedAt(x, z, y, r);
  const touching = (x, z, y) => {
    const out = [];
    for (const c of PH.near(x, z)) if (PH.stops(c, y) && PH._inside(c, x, z, H.radius + 0.06)) out.push(c.type === 'box' ? `box ${c.hw.toFixed(2)}x${c.hd.toFixed(2)} @${c.x.toFixed(2)},${c.z.toFixed(2)} top+${(c.top - y).toFixed(2)}` : `cyl r${c.r.toFixed(2)} @${c.x.toFixed(2)},${c.z.toFixed(2)} top+${(c.top - y).toFixed(2)}`);
    return out;
  };
  const fake = { mv: { x: 0, y: 1 }, act: false, move() { return this.mv; }, down() { return false; }, pressed(k) { return k === 'action' && this.act; }, padAction: false, lastDevice: 'keyboard' };
  // the hero at (x, y, z), standing, facing a, nothing under way
  const place = (x, y, z, a) => {
    if (H.dead) { H.dead = false; H.deathT = 0; } H.hp = Math.max(H.hp, 4); G.heroHold = null; H.knock = null;
    H.pos.set(x, y, z); H.prevPos.copy(H.pos); H.angle = a; H.resetMotion(); H.vy = 0; H.onGround = true; H.gravity = null;
    H.rescue = null; H.slideAnchor = null; H.slideSide = 0; H.sliding = false; H.slideT = 0; H.actT = 0; H.actCb = null; H.actNext = null; H.steer = null; H.coyote = 0; H.jumpBuf = 0; H.hurtT = 0; H.passing = null;
  };
  const tryOut = (s) => {
    const beh = H.behaviour;
    try {
      for (const jump of [false, true]) {
        H.behaviour = jump ? 'athletic' : 'normal';
        for (let k = 0; k < 8; k++) {
          place(s.x, s.y, s.z, k * Math.PI / 4);
          for (let t = 0; t < (jump ? 1.1 : 0.7); t += DT) {
            fake.act = jump && t > 0.05 && t < 0.15;
            H.update(DT, fake);
            const d = Math.hypot(H.pos.x - s.x, H.pos.z - s.z);
            if (d > 8 || H.pos.y < s.y - 6) break;   // (a fall out of the area, the game's respawn: not a way out)
            if (d > 1.0 && H.onGround) return { free: true, k, jump };
          }
        }
      }
      return { free: false };
    } finally { H.behaviour = beh; fake.act = false; }
  };
  // NOTCH: walked into from here each of 8 ways for 0.5 s; where he stops dead between solids that push him out more
  // than 105° apart (an inner corner sharper than 75°: sharper than a room's corner; v182's Dino-Fly tail was 52°, a slot
  // narrower than him is ~0°), the stop is a notch he wedges in. Returns the notches found from this spot
  const sdOf = (c, x, z) => {
    if (c.type === 'cyl') return Math.hypot(x - c.x, z - c.z) - c.r;
    const dx = x - c.x, dz = z - c.z, ex = Math.abs(dx * c.cos - dz * c.sin) - c.hw, ez = Math.abs(dx * c.sin + dz * c.cos) - c.hd;
    return ex > 0 || ez > 0 ? Math.hypot(Math.max(ex, 0), Math.max(ez, 0)) : Math.max(ex, ez);
  };
  const freeAngle = (x, z, y) => {
    const n = [], e = 1e-3, cs = [];
    // (NOTCHES-275: within 4 cm of his circle by true distance — _inside widens a box square, so a box's corner up to
    //  0.18 m off counted as touching him and its radial normal made a square corner read as 50°)
    for (const c of PH.near(x, z)) if (PH.stops(c, y) && sdOf(c, x, z) < H.radius + 0.04) {
      const gx = sdOf(c, x + e, z) - sdOf(c, x - e, z), gz = sdOf(c, x, z + e) - sdOf(c, x, z - e), L = Math.hypot(gx, gz) || 1;
      n.push([gx / L, gz / L]); cs.push(c);
    }
    let a = 0, pair = null;
    for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) { const q = Math.acos(Math.max(-1, Math.min(1, n[i][0] * n[j][0] + n[i][1] * n[j][1]))) * 180 / Math.PI; if (q > a) { a = q; pair = [cs[i], cs[j]]; } }
    return { free: 180 - a, pair };
  };
  let reached = null;
  const notchesFrom = (s, dirs = [0, 1, 2, 3, 4, 5, 6, 7]) => {
    const out = [], beh = H.behaviour;
    H.behaviour = 'normal';
    try {
      for (const k of dirs) {
        place(s.x, s.y, s.z, k * Math.PI / 4);
        let px = H.pos.x, pz = H.pos.z, still = 0;
        for (let t = 0; t < 0.6; t += DT) {
          H.update(DT, fake);
          const v = Math.hypot(H.pos.x - px, H.pos.z - pz) / DT; px = H.pos.x; pz = H.pos.z;
          still = v < 0.15 && t > 0.15 ? still + DT : 0;
          if (still > 0.2) {
            const f = freeAngle(H.pos.x, H.pos.z, H.pos.y);
            if (f.free >= 75) break;
            const sx = H.pos.x, sy = H.pos.y, sz = H.pos.z, a = k * Math.PI / 4;
            // held: a little turn (30° either way) and Up for 0.8 s gets him under 0.3 m (v182's Dino-Fly gap and pocket:
            // 0.00 m; every harmless stop 0.8-2 m)
            let esc = 0;
            for (const da of [0.52, -0.52]) { place(sx, sy, sz, a + da); for (let t2 = 0; t2 < 0.8; t2 += DT) H.update(DT, fake); esc = Math.max(esc, Math.hypot(H.pos.x - sx, H.pos.z - sz)); }
            // a through-gap: a gap narrower than him (under 40°: between two round things the stop is at its mouth; v182 boulder gap 33°) with walkable floor reached beyond it
            let through = false;
            if (f.free < 40 && reached) for (const d of [0.8, 1.2, 1.6]) { const bx = sx + Math.sin(a) * d, bz = sz + Math.cos(a) * d; if (reached(bx, bz, sy)) { through = true; break; } }
            out.push({ x: +sx.toFixed(2), z: +sz.toFixed(2), y: +sy.toFixed(2), angle: Math.round(f.free), dir: k, esc: +esc.toFixed(2), held: esc < 0.3, through, pair: f.pair.map((c) => (c.type === 'box' ? `box ${c.hw.toFixed(2)}x${c.hd.toFixed(2)}` : `cyl r${c.r.toFixed(2)}`) + ` @${c.x.toFixed(2)},${c.z.toFixed(2)} top+${(c.top - sy).toFixed(2)}${c.fill ? ' (chamfer)' : ''}`) });   // (NOTCHES-275: the tops from where he stopped; a chamfer named)
            break;
          }
        }
      }
    } finally { H.behaviour = beh; }
    return out;
  };
  // (VALIDATE: v182's Dino-Fly shape and the boulder back in the running game, as tests/dinofly-stuck.mjs BEFORE=1)
  const v182 = () => {
    const D = G.world.dinofly, ry = D.rotation.y, x = D.position.x, z = D.position.z, y = D.position.y + 0.03;
    for (const c of PH.colliders) if (c.dinofly) c.enabled = false;
    const at = (lx, lz) => ({ x: x + Math.cos(ry) * lx + Math.sin(ry) * lz, z: z - Math.sin(ry) * lx + Math.cos(ry) * lz });
    const bc = at(0, -0.3), tc = at(0.75, -2.5);
    PH.add({ type: 'box', x: bc.x, z: bc.z, hw: 0.9, hd: 1.25, rot: ry, top: y + 1.3, noStand: true });
    PH.add({ type: 'cyl', x: tc.x, z: tc.z, r: 0.5, top: y + 0.6, noStand: true });
    PH.add({ type: 'cyl', x: -56.41, z: 68.01, r: 0.8753, top: 3.01, noStand: true, block: true, seeThrough: true });
  };
  window.SW = {
    v182,
    // NOTCHES-275: the known notches only, fast. For each [x, z] he is walked straight at it from 0.4 and 0.8 m off in
    // each of the sweep's 8 ways (on the ground at its level); every stop within 0.6 m of it that the sweep would list
    // is returned. off: the chamfers switched off (the A/B: the same spots as they were)
    probe(id, pts, { off = false } = {}) {
      const where = SW.enter(id);
      if (where !== id) return { id, err: 'not entered: ' + where };
      const fills = PH.colliders.filter((c) => c.fill);
      for (const f of fills) f.off = !!off;
      reached = null;
      const y0 = H.pos.y, out = [];
      try {
        for (const [x, z] of pts) {
          const ys = [...new Set([PH.groundAt(x, z, PH.terrain.heightAt(x, z) + 1.5), PH.groundAt(x, z, y0 + 2.5)].filter(Number.isFinite).map((v) => +v.toFixed(2)))];
          const hit = [];
          for (const y of ys) for (let k = 0; k < 8; k++) for (const d of [0.4, 0.8]) {
            const a = k * Math.PI / 4, sx = x - Math.sin(a) * d, sz = z - Math.cos(a) * d, sy = PH.groundAt(sx, sz, y + 0.6);
            if (!Number.isFinite(sy) || Math.abs(sy - y) > 0.6 || near(sx, sz, sy, H.radius)) continue;
            for (const n of notchesFrom({ x: sx, y: sy, z: sz }, [k])) if (Math.hypot(n.x - x, n.z - z) < 0.6) hit.push(n);
          }
          const f = fills.filter((c) => Math.hypot(c.x - x, c.z - z) < 1.2).length;
          out.push({ x, z, n: hit.length, angle: hit.length ? Math.min(...hit.map((h) => h.angle)) : null, held: hit.some((h) => h.held), fills: f, pair: hit[0]?.pair || null, at: hit[0] ? [hit[0].x, hit[0].z, hit[0].y] : null });
        }
      } finally { for (const f of fills) f.off = false; }
      return { id, fills: fills.length, pts: out };
    },
    // the areas the game builds: outdoor areas and rooms (regions.js), and Citadel
    areas() { return ['citadel', ...[...G.regions.of.keys()]].map((id) => { const c = id === 'citadel' ? { outdoor: true } : G.regions.centreOf(id); return { id, outdoor: !!c?.outdoor }; }); },
    enter(id) {
      P.release();
      if (id === 'citadel') { if (G.room) G.exitRoom({ x: G.world.well.x + 4, z: G.world.well.z + 4 }, true, true); }
      else { G.regions.ensure(id, 'stuck-sweep'); G.enterRoom(id, null, true, true); }
      G.doorCool = 999; G.step(0.2);
      return G.room?.id ?? 'citadel';
    },
    area(id, { cell, maxNodes = 160000, maxMs = 60000, maxR = 60, confirm = 25, samplesMax = 6000, notch = true, at = null } = {}) {
      const t0 = performance.now();
      const where = SW.enter(id);
      if (where !== id) return { id, err: 'not entered: ' + where };
      const R = G.room, outdoor = !R || R.outdoor;
      cell = cell || (outdoor ? 0.5 : 0.35);
      const exits = R ? R.exits || [] : [];
      const doors = [...exits.map((e) => ({ x: e.x, z: e.z, r: (e.r || 0.7) + 0.2 })), ...((!R || R.outdoor) ? G.story.doors().filter((d) => (d.region || undefined) === R?.id).map((d) => ({ x: d.x, z: d.z, r: (d.r || 0.7) + 0.2 })) : [])];
      const inDoor = (x, z) => doors.some((d) => Math.hypot(x - d.x, z - d.z) < d.r);
      const C = R?.center || R?.group?.position || { x: H.pos.x, z: H.pos.z };
      // the seeds: where he lands, and a step in from each exit
      const seeds = [{ x: H.pos.x, z: H.pos.z, y: H.pos.y }];
      for (const e of exits) {
        const dx = C.x - e.x, dz = C.z - e.z, L = Math.hypot(dx, dz) || 1;
        for (const k of [1.2, 1.8]) { const x = e.x + dx / L * k, z = e.z + dz / L * k, y = PH.groundAt(x, z, H.pos.y + 3); if (Number.isFinite(y) && Math.abs(y - H.pos.y) < 3 && !near(x, z, y, H.radius) && !inDoor(x, z)) { seeds.push({ x, z, y }); break; } }
      }
      if (at) { const y = PH.groundAt(at.x, at.z, (at.y ?? PH.terrain.heightAt(at.x, at.z)) + 1.5); seeds.length = 0; seeds.push({ x: at.x, z: at.z, y }); }
      // outdoors also a step out of every house door the story offers here (a player comes out of each)
      if (outdoor && !at) for (const d of doors) {
        for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, x = d.x + Math.sin(a) * (d.r + 0.9), z = d.z + Math.cos(a) * (d.r + 0.9), y = PH.groundAt(x, z, (d.y ?? PH.terrain.heightAt(x, z)) + 1.5); if (Number.isFinite(y) && y > 0.2 && !near(x, z, y, H.radius) && !inDoor(x, z) && !PH.steepAt(x, z, y)) { seeds.push({ x, z, y }); break; } }
      }
      // in a room also its open floor (1 m clear all round, on its ground level): parts a story state opens (the well's
      // far caves behind the low-water arch and the bridge) are swept too
      if (R && !R.outdoor && R.bounds?.length) {
        const y0 = H.pos.y;
        for (const b of R.bounds) for (let x = b.x0 + 1; x < b.x1 - 1; x += 2) for (let z = b.z0 + 1; z < b.z1 - 1; z += 2) {
          const y = PH.groundAt(x, z, y0 + 2.5);
          if (Number.isFinite(y) && Math.abs(y - y0) < 3 && !near(x, z, y, 1.0) && !inDoor(x, z) && !PH.steepAt(x, z, y)) seeds.push({ x, z, y, open: true });
        }
      }
      const bounds = R?.bounds?.length ? R.bounds.map((b) => ({ x0: b.x0 - 1, x1: b.x1 + 1, z0: b.z0 - 1, z1: b.z1 + 1 })) : null;
      const inB = (x, z) => bounds ? bounds.some((b) => x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1) : seeds.some((s) => Math.hypot(x - s.x, z - s.z) < maxR);
      const ox = seeds[0].x, oz = seeds[0].z;
      const key = (i, j, y) => i + ',' + j + ',' + Math.round(y * 2);
      const node = new Map(), q = [];
      for (const s of seeds) { const i = Math.round((s.x - ox) / cell), j = Math.round((s.z - oz) / cell), x = ox + i * cell, z = oz + j * cell, y = PH.groundAt(x, z, s.y + 0.6); if (!Number.isFinite(y) || near(x, z, y, H.radius)) continue; const k = key(i, j, y); if (!node.has(k)) { node.set(k, { i, j, x, z, y, how: 'walk', blockedNb: 0, src: s.open ? 'open floor' : 'entry' }); q.push(k); } }
      let qi = 0, capped = false;
      const D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
      while (qi < q.length) {
        if (node.size > maxNodes || performance.now() - t0 > maxMs * 0.6) { capped = true; break; }
        const c = node.get(q[qi++]);
        for (const [di, dj] of D8) {
          const ni = c.i + di, nj = c.j + dj, nx = ox + ni * cell, nz = oz + nj * cell;
          if (!inB(nx, nz)) continue;
          if (inDoor(nx, nz)) continue;
          let ny = walk(c.x, c.y, c.z, nx, nz), how = c.how === 'walk' ? 'walk' : c.how;
          if (ny == null) {
            c.blockedNb++;
            continue;
          }
          if (ny < c.y - 0.6) { if (ny < c.y - 3) continue; how = 'drop'; }
          const k = key(ni, nj, ny);
          if (node.has(k)) continue;
          node.set(k, { i: ni, j: nj, x: nx, z: nz, y: ny, how, blockedNb: 0, src: c.src });
          q.push(k);
        }
        // an Athletic jump onto something up to 1.1 m higher, 0.7–1.05 m on (one way)
        for (const [di, dj] of D8) for (const m of [2, 3]) {
          const ni = c.i + di * m, nj = c.j + dj * m, nx = ox + ni * cell, nz = oz + nj * cell;
          if (Math.hypot(nx - c.x, nz - c.z) > 1.1 || !inB(nx, nz) || inDoor(nx, nz)) continue;
          const gy = PH.groundAt(nx, nz, c.y + 1.15);
          if (!(gy > c.y + STEP_UP - 0.05 && gy <= c.y + 1.1)) continue;
          if (near(nx, nz, gy, H.radius) || PH.steepAt(nx, nz, gy)) continue;
          const mx = (c.x + nx) / 2, mz = (c.z + nz) / 2;
          if (near(mx, mz, c.y + 1.1, H.radius * 0.8)) continue;
          const k = key(ni, nj, gy);
          if (node.has(k)) continue;
          node.set(k, { i: ni, j: nj, x: nx, z: nz, y: gy, how: 'jump', blockedNb: 0, src: c.src });
          q.push(k);
        }
      }
      const tFill = performance.now() - t0;
      { const cellsXZ = new Map(); for (const c of node.values()) { const k = c.i + ',' + c.j; (cellsXZ.get(k) || cellsXZ.set(k, []).get(k)).push(c.y); }
        reached = (x, z, y) => { const i = Math.round((x - ox) / cell), j = Math.round((z - oz) / cell), ys = cellsXZ.get(i + ',' + j); return !!ys && ys.some((q) => Math.abs(q - y) < 0.6); }; }
      // the control: from where he lands (open floor) he must walk out; if not, the hero is in some held state (a
      // machine's handle, a zip line, dead, a scripted walk) and nothing here would mean anything
      const diag = () => ({ dead: !!H.dead, hp: H.hp, hold: !!G.heroHold, zip: !!G.gadgets?.tools?.zip, state: G.state, beh: H.behaviour, actT: +(H.actT || 0).toFixed(2), steer: !!H.steer, busy: !!H.combat?.busy, noBeh: !!H.noBehaviours, rescue: !!H.rescue });
      const ctl = [...node.values()].find((c) => !c.blockedNb && !near(c.x, c.z, c.y, 1.2));
      if (ctl && !tryOut(ctl).free) return { id, err: 'control spot not walked out of', diag: diag(), ctl: [ctl.x, ctl.z] };
      // samples: by a solid, or where a walk on failed
      let samples = [];
      for (const c of node.values()) if (c.blockedNb > 0 || near(c.x, c.z, c.y, H.radius + 0.45)) samples.push(c);
      const nSamples = samples.length;
      if (samples.length > samplesMax) { const st = samples.length / samplesMax; samples = samples.filter((_, i) => Math.floor(i % st) === 0); }
      const cand = [], notchAll = [];
      for (const s of samples) {
        if (performance.now() - t0 > maxMs) { capped = true; break; }
        const r = tryOut(s);
        if (!r.free) cand.push(s);
        else if (notch) for (const n of notchesFrom(s)) notchAll.push(n);
      }
      // the notches, one per 0.6 m
      const notches = [];
      for (const n of notchAll) { const o = notches.find((m) => Math.hypot(m.x - n.x, m.z - n.z) < 0.6 && Math.abs(m.y - n.y) < 0.5); if (o) { o.hits++; o.angle = Math.min(o.angle, n.angle); o.held = o.held || n.held; o.through = o.through || n.through; o.esc = Math.min(o.esc, n.esc); } else notches.push({ ...n, hits: 1, local: R ? [+(n.x - C.x).toFixed(2), +(n.z - C.z).toFixed(2)] : null }); }
      const tFast = performance.now() - t0 - tFill;
      // confirm by keys in the running game
      const trapped = [];
      for (const s of cand.slice(0, confirm)) {
        let free = false;
        for (const run of [false, true]) {
          for (let k = 0; k < 8 && !free; k++) {
            place(s.x, s.y, s.z, 0); P.release(); G.step(0.05);
            if (run) { if (H.behaviour !== 'athletic') P.tap('F2', 0.05); } else if (H.behaviour !== 'normal') P.tap('F1', 0.05);
            place(s.x, s.y, s.z, H.angle);
            const a = k * Math.PI / 4; P.face(s.x + Math.sin(a) * 5, s.z + Math.cos(a) * 5, 2);
            G.input.keys.add('ArrowUp');
            for (let t = 0; t < 2.6 && !free; t += DT) {   // (2.6 s: a player keeps at it; the game's last net acts after 2 s)
              if (run && t > 0.05 && t < 0.1) { G.input.keys.add('Space'); G.input.taps.add('Space'); }
              G.step(DT);
              G.input.keys.delete('Space');
              const d = Math.hypot(H.pos.x - s.x, H.pos.z - s.z);
              if (d > 1.0 && d < 8 && H.onGround) free = true;
              if (G.room?.id !== R?.id || G.state !== 'play') break;
            }
            P.release(); G.step(0.05);
            if ((G.room?.id ?? 'citadel') !== id || G.state !== 'play') { P.settle(); SW.enter(id); }
          }
          if (free) break;
        }
        if (H.behaviour !== 'normal') P.tap('F1', 0.05);
        if (!free) trapped.push({ x: +s.x.toFixed(2), y: +s.y.toFixed(2), z: +s.z.toFixed(2), local: R ? [+(s.x - C.x).toFixed(2), +(s.z - C.z).toFixed(2)] : null, how: s.how, src: s.src, touch: touching(s.x, s.z, s.y) });
      }
      place(seeds[0].x, seeds[0].y, seeds[0].z, 0); G.step(0.1);
      return { id, outdoor, cell, seeds: seeds.length, cells: node.size, samples: nSamples, tried: samples.length, candidates: cand.length, confirmed: Math.min(cand.length, confirm), trapped, notches, capped, ms: { fill: Math.round(tFill), fast: Math.round(tFast), all: Math.round(performance.now() - t0) } };
    },
  };
})();
