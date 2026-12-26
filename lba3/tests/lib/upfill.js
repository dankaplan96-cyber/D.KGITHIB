// SOFTLOCK-VK613: a flood fill of where he can go in a room, with the moves a player has (tests/lib/stucksweep.js's walk,
// drop and Athletic jump), and the question it is for: from each place he can fall to, can he get back up?
// Loaded into the page; window.UF.
//   UF.fill(seeds, { cell, box, drop, jump })  every cell reached from the seeds: Map key → {i, j, x, y, z, from}
//   UF.groups(nodes, pred)  the cells pred keeps, joined where a walk goes between them (both ways): their groups
//   UF.upFrom(seed, goal, opts)  a fill from one cell: the first cell goal() accepts, or null
(() => {
  const G = window.game, PH = G.physics, H = G.hero, STEP_UP = 0.55;
  const probe = { pos: new (H.pos.constructor)(), radius: H.radius, onGround: true, vy: 0 };
  // (a walk off an edge: once the ground under him drops more than a step he is falling, and the cliff's own push takes
  //  him off its face as he goes down (physics.move does so in the air too): the landing is where that leaves him, which
  //  `landed` gives; a walk on the level must follow the line to within 4 cm)
  let landed = null;
  const walk = (x, y, z, nx, nz) => {
    probe.radius = H.radius; probe.pos.set(x, y, z); probe.onGround = true; landed = null;
    const n = Math.max(1, Math.ceil(Math.hypot(nx - x, nz - z) / 0.1));
    for (let i = 1; i <= n; i++) {
      const px = x + (nx - x) * i / n, pz = z + (nz - z) * i / n, y0 = probe.pos.y;
      PH.move(probe, px - probe.pos.x, pz - probe.pos.z);
      if (Math.hypot(probe.pos.x - px, probe.pos.z - pz) > 0.04) return null;
      probe.pos.y = PH.groundAt(px, pz, probe.pos.y);
      if (probe.pos.y < y0 - 0.6) {   // off the edge: the fall's pushes, then where he lands
        probe.onGround = false;
        for (let k = 0; k < 4; k++) { PH.move(probe, 0, 0); probe.pos.y = PH.groundAt(probe.pos.x, probe.pos.z, y0); }
        probe.onGround = true; PH.move(probe, 0, 0);
        const ly = PH.groundAt(probe.pos.x, probe.pos.z, probe.pos.y + 0.05);
        if (PH.blockedAt(probe.pos.x, probe.pos.z, ly, H.radius - 0.05) || PH.steepAt(probe.pos.x, probe.pos.z, ly)) return null;
        landed = { x: probe.pos.x, y: ly, z: probe.pos.z };
        return ly;
      }
    }
    if (PH.steepAt(nx, nz, probe.pos.y)) return null;
    return probe.pos.y;
  };
  const near = (x, z, y, r) => PH.blockedAt(x, z, y, r);
  const D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const UF = window.UF = {
    walk,
    fill(seeds, { cell = 0.35, box = null, drop = true, jump = true, ox = null, oz = null, max = 120000, goal = null } = {}) {
      ox ??= seeds[0].x; oz ??= seeds[0].z;
      const inB = (x, z) => !box || (x >= box.x0 && x <= box.x1 && z >= box.z0 && z <= box.z1);
      const key = (i, j, y) => i + ',' + j + ',' + Math.round(y * 2);
      const node = new Map(), q = [];
      for (const s of seeds) {
        const i = Math.round((s.x - ox) / cell), j = Math.round((s.z - oz) / cell), x = ox + i * cell, z = oz + j * cell, y = PH.groundAt(x, z, s.y + 0.6);
        if (!Number.isFinite(y) || near(x, z, y, H.radius)) continue;
        const k = key(i, j, y); if (!node.has(k)) { node.set(k, { i, j, x, y, z, from: null, how: 'seed' }); q.push(k); }
      }
      let qi = 0;
      while (qi < q.length && node.size < max) {
        const ck = q[qi++], c = node.get(ck);
        if (goal && goal(c)) return { node, hit: c };
        for (const [di, dj] of D8) {
          const ni = c.i + di, nj = c.j + dj, nx = ox + ni * cell, nz = oz + nj * cell;
          if (!inB(nx, nz)) continue;
          let ny = walk(c.x, c.y, c.z, nx, nz), ti = ni, tj = nj, tx = nx, tz = nz;
          if (ny == null) continue;
          let how = 'walk';
          if (ny < c.y - 0.6) {
            if (!drop || ny < c.y - 6 || !landed) continue;
            how = 'drop';
            // (the landing's own cell, where the fall's push left him)
            ti = Math.round((landed.x - ox) / cell); tj = Math.round((landed.z - oz) / cell); tx = ox + ti * cell; tz = oz + tj * cell;
            ny = PH.groundAt(tx, tz, landed.y + 0.3);
            if (Math.abs(ny - landed.y) > 0.3 || near(tx, tz, ny, H.radius - 0.05)) { tx = landed.x; tz = landed.z; ny = landed.y; }   // (its cell's key, his own spot)
          }
          const k = key(ti, tj, ny);
          if (node.has(k)) continue;
          node.set(k, { i: ti, j: tj, x: tx, y: ny, z: tz, from: ck, how }); q.push(k);
        }
        if (jump) for (const [di, dj] of D8) for (const m of [2, 3]) {
          const ni = c.i + di * m, nj = c.j + dj * m, nx = ox + ni * cell, nz = oz + nj * cell;
          if (Math.hypot(nx - c.x, nz - c.z) > 1.1 || !inB(nx, nz)) continue;
          const gy = PH.groundAt(nx, nz, c.y + 1.15);
          if (!(gy > c.y + STEP_UP - 0.05 && gy <= c.y + 1.1)) continue;
          if (near(nx, nz, gy, H.radius) || PH.steepAt(nx, nz, gy)) continue;
          if (near((c.x + nx) / 2, (c.z + nz) / 2, c.y + 1.1, H.radius * 0.8)) continue;
          const k = key(ni, nj, gy);
          if (node.has(k)) continue;
          node.set(k, { i: ni, j: nj, x: nx, y: gy, z: nz, from: ck, how: 'jump' }); q.push(k);
        }
      }
      return { node, hit: null };
    },
    // the cells pred keeps, grouped by walks between them (at their own level, either way)
    groups(node, pred) {
      const cells = [...node.values()].filter(pred), at = new Map();
      for (const c of cells) at.set(c.i + ',' + c.j, c);
      const seen = new Set(), out = [];
      for (const c of cells) {
        const k0 = c.i + ',' + c.j; if (seen.has(k0)) continue;
        const g = [], q = [c]; seen.add(k0);
        while (q.length) {
          const a = q.pop(); g.push(a);
          for (const [di, dj] of D8) {
            const k = (a.i + di) + ',' + (a.j + dj), b = at.get(k);
            if (!b || seen.has(k) || Math.abs(b.y - a.y) > 0.6) continue;
            if (walk(a.x, a.y, a.z, b.x, b.z) == null && walk(b.x, b.y, b.z, a.x, a.z) == null) continue;
            seen.add(k); q.push(b);
          }
        }
        out.push(g);
      }
      return out;
    },
    // the path (cells) from the fill's seed to a cell
    path(node, c) { const out = []; for (let k = c; k; ) { const n = typeof k === 'string' ? node.get(k) : k; out.push(n); k = n.from; } return out.reverse(); },
  };
})();
