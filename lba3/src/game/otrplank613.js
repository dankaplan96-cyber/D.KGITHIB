// OTRPLANK-613 (docs/lba-maturity/DEADENDS-613.md C7, the user's pick 8.12 "Plank across the gap"): Otringal's two
// furnished rooms whose doors stand across the clouds (the quay's cargo store in the barges' yard, the dock worker's
// house on the west quay: ihomes.js; reached until now only on the Esmer line, by way of an old mooring rock, story/
// depth.js FARS / ISL-3) get a plank walk on foot: from the near shore's last level ground to the mooring rock, and on
// from the rock to the far patch (the quay's round the foot of the hill that shuts its patch in, over a pile). Otringal's
// own walkway pieces: a deck of planks (the island's plank texture, as its deck stairs: zislands.js), brass posts and
// two brass rails each side (props-esmer.js railRun), and brass rails round the rock's rim between the two planks' mouths.
// Built with the rock (depth.js buildFar, once the island is built), into the crossing's own Kit (measured from each
// near shore straight after a boot: no draw call more than under the switch; tests/deadends67.mjs). Collision: each plank a stair brick (the height under his feet decides, no push), rails as
// blocks the camera and the ball pass, a metre over the deck; the island's guards the deck crosses (zislands.js brink
// cells, a lip's thin guard) are cut back to the deck's edges. The Esmer line's rings stay as they were.
// ?otrplank613=old: none of it, and a save left across the gap without the line is put back on the near shore
// (depth.js farStranded)
import { cyl } from './props.js';
import { tm, bbox } from './kit.js';

export const OTRPLANK = typeof location === 'undefined' || !/[?&]otrplank613=old\b/.test(location.search);
const OTRWEDGE613 = typeof location === 'undefined' || !/[?&]otrwedge613=old\b/.test(location.search);   // (OTRWEDGE-613: below)
// world x, z: a, the near shore's end (its last level ground before the lip); b, the far end (on the far patch's level
// ground, past its lip). via: the bends between that end and the rock (each on a pile in the cloud). Measured 8.12 from
// the island's ground (tests/deadends67.mjs): the quay's patch is shut in on the rock's side by a hill (to 7 m) and a
// mound (3.7 m) under the house's overhang (4.43 m up); its walk comes in low from the south, round the mound's foot
export const PLANKS = {
  yard: { a: [1918.3, 1844.55], b: [1936.7, 1844.2] },
  quay: { a: [1878.6, 1851.45], b: [1855.4, 1856.3], via: { b: [[1861.2, 1856.5]] } },
};
// how far (x, z) is from a crossing's plank runs (their middle lines, shore end by the bends to the rock's middle M);
// Infinity for a crossing with none. Kept under ?otrplank613=old too: a save made on a plank is found by it
export function runDist(id, M, x, z) {
  const S = PLANKS[id]; if (!S || !M) return Infinity;
  let d = Infinity;
  for (const end of ['a', 'b']) {
    const pts = [S[end], ...(S.via?.[end] || []), [M.x, M.z]];
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
      const s = Math.max(0, Math.min(L, (x - ax) * ux + (z - az) * uz));
      d = Math.min(d, Math.hypot(x - (ax + ux * s), z - (az + uz * s)));
    }
  }
  return d;
}
const W = 1.2, PITCH = 0.42, SLAT = 0.36, TH = 0.07, RIM = 1.42, ROCK_IN = 1.2, RAIL = W / 2 + 0.08, MAXRISE = 0.22;

// k: the crossing's Kit (world frame), P: physics, C: the crossing (depth.js buildFar: C.M the rock {x, y, z}), brass: its
// brass. Returns what was built (for the tests)
export function buildPlanks(k, P, C, brass) {
  const S = PLANKS[C.id]; if (!OTRPLANK || !S || !C.M) return null;
  const M = C.M, plankM = tm('planks', { color: '#d8b080' });
  const ground = (x, z, top = 60) => P.groundAt(x, z, top);
  const out = { spans: [], cut: 0, kept: 0 };
  const mouths = [];
  for (const end of ['a', 'b']) {
    const starts = [], kept = [];   // (OTRWEDGE-613: this run's rail starts, the guard pieces kept by it)
    // the run: from the shore end by its bends to the rock (its deck onto the rock's paved top to ROCK_IN of its middle)
    const pts = [S[end], ...(S.via?.[end] || [])].map(([x, z]) => ({ x, z }));
    const last = pts[pts.length - 1], L0 = Math.hypot(M.x - last.x, M.z - last.z);
    pts.push({ x: last.x + (M.x - last.x) * (1 - ROCK_IN / L0), z: last.z + (M.z - last.z) * (1 - ROCK_IN / L0) });
    mouths.push(Math.atan2(last.x - M.x, last.z - M.z));
    const segs = [];
    let at = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const A = pts[i], B = pts[i + 1], L = Math.hypot(B.x - A.x, B.z - A.z), ux = (B.x - A.x) / L, uz = (B.z - A.z) / L;
      const n = Math.max(2, Math.round(L / PITCH));
      segs.push({ A, B, L, ux, uz, lx: -uz, lz: ux, ry: Math.atan2(ux, uz), s0: at, n, step: L / n, slats: [] }); at += L;
    }
    const Ltot = at;
    const ya = ground(pts[0].x, pts[0].z) + 0.04, yb = M.y + 0.04;
    const slats = [];
    for (const g of segs) for (let i = 0; i < g.n; i++) { const q = { g, s: (i + 0.5) * g.step }; g.slats.push(q); slats.push(q); }
    // each slat's top: the straight line from shore to rock, over the highest ground under it (up to a metre over that
    // line: anything higher is overhead), no rise between two slats over MAXRISE (a hump where the bank bulges is
    // raised gently from either side)
    const hiG = (g, s, cap) => { let m = -Infinity; for (const u of [-W / 2, 0, W / 2]) for (const v of [-SLAT / 2, SLAT / 2]) m = Math.max(m, ground(g.A.x + g.ux * (s + v) + g.lx * u, g.A.z + g.uz * (s + v) + g.lz * u, cap)); return m; };
    const N = slats.length;
    slats.forEach((q, i) => { const lin = ya + (yb - ya) * ((q.g.s0 + q.s) / Ltot); q.top = i === N - 1 ? yb : Math.max(lin, hiG(q.g, q.s, lin + 1.0) + 0.03); });
    for (let i = 1; i < N; i++) slats[i].top = Math.max(slats[i].top, slats[i - 1].top - MAXRISE);
    for (let i = N - 2; i >= 0; i--) slats[i].top = Math.max(slats[i].top, slats[i + 1].top - MAXRISE);
    const tops = slats.map((q) => q.top), lo = Math.min(...tops), hi = Math.max(...tops);
    // the slats (drawn), their bricks (each its own stretch, 4 cm onto its neighbours: no seam)
    for (const q of slats) {
      const { g, s } = q, x = g.A.x + g.ux * s, z = g.A.z + g.uz * s;
      k.add(bbox(W, TH, SLAT, 0, 1.4), plankM, x, q.top - TH / 2, z, g.ry);
      P.add({ type: 'box', x, z, hw: W / 2, hd: g.step / 2 + 0.04, rot: g.ry, top: q.top, bottom: q.top - 0.4, stair: true, plank613: true });
    }
    // at each bend: a square landing over a pile (the outer corner's wedge decked), the pile down into the cloud
    for (let i = 1; i < segs.length; i++) {
      const a = segs[i - 1], b = segs[i], V = b.A, ty = (a.slats[a.n - 1].top + b.slats[0].top) / 2, ry = Math.atan2(a.ux + b.ux, a.uz + b.uz);
      k.add(bbox(W + 0.1, TH, W + 0.1, 0, 1.4), plankM, V.x, ty - TH / 2 + 0.005, V.z, ry);
      k.add(cyl(0.13, 0.16, 4.2, 8), plankM, V.x, ty - TH - 2.1, V.z);
      P.add({ type: 'box', x: V.x, z: V.z, hw: W / 2 + 0.05, hd: W / 2 + 0.05, rot: ry, top: ty, bottom: ty - 0.4, stair: true, plank613: true });
    }
    // two stringers under each segment's slats, laid along the line between its end slats
    for (const g of segs) {
      const y0 = g.slats[0].top - TH, y1 = g.slats[g.n - 1].top - TH, th = Math.atan2(y0 - y1, g.L - g.step), len = Math.hypot(g.L - g.step, y0 - y1);
      for (const sd of [-1, 1]) k.add(bbox(0.1, 0.16, len, 0, 1.4), plankM, g.A.x + g.ux * (g.L / 2) + g.lx * sd * (W / 2 - 0.12), (y0 + y1) / 2 - 0.08, g.A.z + g.uz * (g.L / 2) + g.lz * sd * (W / 2 - 0.12), g.ry, { rx: th });
    }
    // rails: from the shore end to the rock's rim, brass posts about every 1.5 m (on the slat under each), two brass bars.
    // At a bend each side's rails meet where their lines cross: the outer side's run on past it, the inner's stop short
    const topAt = (g, s) => g.slats[Math.min(g.n - 1, Math.max(0, Math.floor(s / g.step)))].top;
    for (const sd of [-1, 1]) {
      const ext = segs.map(() => [0, 0]);
      for (let i = 1; i < segs.length; i++) {
        const a = segs[i - 1], b = segs[i], cross = a.ux * b.uz - a.uz * b.ux, half = Math.atan2(Math.abs(cross), a.ux * b.ux + a.uz * b.uz) / 2;
        const e = RAIL * Math.tan(half) * (Math.sign(cross) === -sd ? 1 : -1);   // (the run turns toward +l when cross > 0: that side is the inner)
        ext[i - 1][1] = e; ext[i][0] = -e;
      }
      // (on the shore end's segment a side's rail starts where the land under it falls away, 0.3 m before: over the land
      //  he steps onto the deck from the side as well, round a post or a davit by its end)
      let lip = 0.05;
      { const g = segs[0]; for (let s = 0.05; s < g.L; s += 0.1) { const x = g.A.x + g.ux * s + g.lx * sd * RAIL, z = g.A.z + g.uz * s + g.lz * sd * RAIL, t = topAt(g, s); if (!(ground(x, z, t + 0.5) > t - 0.35)) { lip = Math.max(0.05, s - 0.3); break; } } }
      { const g = segs[0]; starts.push({ x: g.A.x + g.ux * lip + g.lx * sd * RAIL, z: g.A.z + g.uz * lip + g.lz * sd * RAIL }); }
      segs.forEach((g, gi) => {
        const from = gi === 0 ? lip : ext[gi][0], to = gi === segs.length - 1 ? g.L - (RIM - ROCK_IN) + 0.02 : g.L + ext[gi][1];
        const R1 = to - from, np = Math.max(1, Math.round(R1 / 1.5));
        const px = (s) => g.A.x + g.ux * s + g.lx * sd * RAIL, pz = (s) => g.A.z + g.uz * s + g.lz * sd * RAIL;
        for (let q = 0; q <= np; q++) { const s = from + (q / np) * R1; k.add(cyl(0.045, 0.05, 1.08, 6), brass, px(s), topAt(g, s) + 0.5, pz(s)); }
        for (let q = 0; q < np; q++) {
          const s0 = from + (q / np) * R1, s1 = from + ((q + 1) / np) * R1, t0 = topAt(g, s0), t1 = topAt(g, s1), seg = Math.hypot(s1 - s0, t0 - t1), a = Math.PI / 2 + Math.atan2(t0 - t1, s1 - s0);
          for (const h of [0.5, 1.0]) k.add(cyl(0.03, 0.03, seg, 6), brass, px((s0 + s1) / 2), (t0 + t1) / 2 + h, pz((s0 + s1) / 2), g.ry, { rx: a });
        }
        // (the brick: one along the run, a metre over its highest slat, from 1.2 m under its lowest; the eye and the ball pass)
        P.add({ type: 'box', x: px(from + R1 / 2), z: pz(from + R1 / 2), hw: 0.06, hd: R1 / 2 + 0.03, rot: g.ry, top: hi + 1.0, bottom: lo - 1.2, noStand: true, block: true, seeThrough: true, noBall: true, plank613: 'rail' });
      });
    }
    // the island's guards under the deck's way (zislands.js: a brink cell of land and cloud, closed 0.6 m over the land;
    // a lip's thin guard): each one the deck crosses is cut back to its pieces outside the deck and its rails (pieces of
    // 0.43 m at most)
    const dist = (x, z) => { let d = Infinity; for (const g of segs) { const s = Math.max(0, Math.min(g.L, (x - g.A.x) * g.ux + (z - g.A.z) * g.uz)); d = Math.min(d, Math.hypot(x - (g.A.x + g.ux * s), z - (g.A.z + g.uz * s))); } return d; };
    const guard = (c) => c.type === 'box' && c.enabled && c.noStand && !c.block && !c.plank613 && (c.brink || (c.seeThrough && c.top < hi + 1.0 && c.top - c.bottom < 2.5));
    const seen = new Set();
    for (const g of segs) for (let s = 0; s <= g.L; s += 0.2) for (let u = -RAIL - 0.1; u <= RAIL + 0.1001; u += 0.2) {
      const x = g.A.x + g.ux * s + g.lx * u, z = g.A.z + g.uz * s + g.lz * u;
      for (const c of P.near(x, z)) {
        if (!guard(c) || seen.has(c) || !P._inside(c, x, z, 0)) continue;
        seen.add(c); c.enabled = false; out.cut++;
        const nx = Math.max(1, Math.ceil((c.hw * 2) / 0.43)), nz = Math.max(1, Math.ceil((c.hd * 2) / 0.43)), qx = c.hw / nx, qz = c.hd / nz;
        for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
          const li = -c.hw + qx * (2 * i + 1), lj = -c.hd + qz * (2 * j + 1);
          const bx = c.x + li * (c.cos ?? 1) + lj * (c.sin ?? 0), bz = c.z - li * (c.sin ?? 0) + lj * (c.cos ?? 1);
          if (dist(bx, bz) < RAIL + Math.hypot(qx, qz) + 0.02) continue;
          kept.push(P.add({ type: 'box', x: bx, z: bz, hw: qx, hd: qz, rot: c.rot || 0, top: c.top, bottom: c.bottom, noStand: true, seeThrough: true, block: false, brink: !!c.brink, plank613: 'guard' }));
          out.kept++;
        }
      }
    }
    // OTRWEDGE-613 (KNOWN-613 #11, tests/stuck-sweep.mjs): by a rail's shore start a round post of the island's (the
    // yard's near davit) stood less than his width from a kept guard piece at the land's lip: the chamfer the physics
    // laid between that piece and the rail made a 37° wedge with the post, held (1918.43, 1846). The slot between the post
    // and its nearest kept piece is closed (physics.js closeSlot: unseen, never stood on), so the post's side toward the
    // rail is a wall, not the wedge's other face. ?otrwedge613=old: as before
    if (OTRWEDGE613) for (const st of starts) for (const c of P.colliders) {
      if (c.type !== 'cyl' || !c.enabled || c.fill || c.plank613 || Math.hypot(c.x - st.x, c.z - st.z) > 1.5) continue;
      let best = null, bd = Infinity;
      for (const q of kept) { const d = Math.hypot(Math.max(0, Math.abs((c.x - q.x) * (q.cos ?? 1) - (c.z - q.z) * (q.sin ?? 0)) - q.hw), Math.max(0, Math.abs((c.x - q.x) * (q.sin ?? 0) + (c.z - q.z) * (q.cos ?? 1)) - q.hd)) - c.r; if (d < bd) { bd = d; best = q; } }
      if (best && P.closeSlot(c, best)) out.slots = (out.slots || 0) + 1;
    }
    const end1 = segs[segs.length - 1].B;
    out.spans.push({ a: { x: pts[0].x, y: tops[0], z: pts[0].z }, b: { x: end1.x, y: tops[N - 1], z: end1.z }, n: N, bends: segs.length - 1, tops: [lo, hi].map((v) => +v.toFixed(2)) });
  }
  // the rock's rim: brass posts and rails between the two planks' mouths, both ways round
  const mouth = Math.asin(Math.min(0.95, RAIL / RIM)), [A0, A1] = mouths;
  for (const [from, to] of [[A0, A1], [A1, A0]]) {
    let a0 = from + mouth, a1 = to - mouth; while (a1 <= a0) a1 += Math.PI * 2;
    const nseg = Math.max(1, Math.ceil((a1 - a0) / 0.42)), pt = (a) => [M.x + Math.sin(a) * RIM, M.z + Math.cos(a) * RIM];
    for (let q = 0; q <= nseg; q++) { const [x, z] = pt(a0 + (q / nseg) * (a1 - a0)); k.add(cyl(0.045, 0.05, 1.08, 6), brass, x, M.y + 0.5, z); }
    for (let q = 0; q < nseg; q++) {
      const [x0, z0] = pt(a0 + (q / nseg) * (a1 - a0)), [x1, z1] = pt(a0 + ((q + 1) / nseg) * (a1 - a0)), seg = Math.hypot(x1 - x0, z1 - z0), r = Math.atan2(x1 - x0, z1 - z0);
      for (const h of [0.5, 1.0]) k.add(cyl(0.03, 0.03, seg, 6), brass, (x0 + x1) / 2, M.y + h, (z0 + z1) / 2, r, { rx: Math.PI / 2 });
      P.add({ type: 'box', x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: 0.06, hd: seg / 2 + 0.04, rot: r, top: M.y + 1.0, bottom: M.y - 1.2, noStand: true, block: true, seeThrough: true, noBall: true, plank613: 'rail' });
    }
  }
  return out;
}
