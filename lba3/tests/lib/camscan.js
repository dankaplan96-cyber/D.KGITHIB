// CAM-30, page side (tests/camwalls.mjs loads it after tests/lib/player.js and tests/lib/camwalk.js). camwalk.js records
// every camera update (CW.F: the arm, what solid the lens stands in, the nearest drawn surface, behind a face, the
// near-plane cut, his sight by colliders and volumes); this file adds, on the same frames:
//   np    the camera's near plane itself: five points of its rectangle (the middle, the four corners) at cam.near in
//         front of the lens — the least distance from them to a drawn surface, and whether one of them stands behind
//         a one-sided face (the near plane inside a closed mesh: the inside of a wall shows); with its piece's name and
//         size (the largest side of the mesh's box: an eave's rim or a post is small, a wall or a cliff large)
//   cov   a drawn surface covers him: the lines from the lens to his head (1.5 m) and to his chest (1.0 m) both cut by a
//         drawn opaque triangle beyond the near plane (what NEAR-CUT leaves out is not drawn) and short of him (0.35 m)
//   sil   the silhouette pass draws him (characters.js) at that frame
// CS.seeds(area)  the area's walks, from the game's own data (frozen by the runner into a fixture on the first run):
//   legs   each resident's round, stop to stop (walkers.js), Twinsen walked along it by input (P.go)
//   doors  every door the story offers into the area (any chapter): out of its room by input (P.through), recorded from
//          the first frame outside, then a walk away, a whole turn on the spot (his back to the house), a stand
//   loops  round every building (the area's scenery volumes made into footprints, pieces that touch as one): its
//          corners 1.0 m off its walls walked round by input, a whole turn at the first corner
(() => {
  const G = window.game, C = G.camRig, cam = G.camera, PH = G.physics, CW = window.CW;
  const V3 = cam.position.constructor;
  const CS = (window.CS = {});
  const _a = new V3(), _b = new V3(), _d = new V3(), _e1 = new V3(), _e2 = new V3(), _p = new V3(), _q = new V3(), _t = new V3();

  // ------------------------------------------------------------------ areas
  CS.areas = () => ['citadel', ...Object.entries(G.rooms).filter(([, R]) => R.outdoor).map(([id]) => id)];
  const spawnOf = (id) => (id === 'citadel' ? { x: -42, z: 8 } : G.rooms[id].spawn || G.rooms[id].center);
  CS.areaOf = (x, z) => { if (Math.abs(x) < 300 && Math.abs(z) < 300) return 'citadel'; let best = null, bd = 260; for (const id of CS.areas()) { if (id === 'citadel') continue; const s = spawnOf(id); const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; best = id; } } return best; };
  CS.enter = (id, at = null) => { const s = at || spawnOf(id); return CW.place({ room: id === 'citadel' ? undefined : id, x: s.x, z: s.z, a: s.a ?? 0 }); };
  const occOf = (id) => (id === 'citadel' ? G.world.occ : G.rooms[id]?.occ) || null;
  const standable = (x, z, ref = null) => {
    const g = ref == null ? PH.groundAt(x, z) : PH.groundAt(x, z, ref + 1.2);
    if (!Number.isFinite(g) || g < -0.3 || PH.blockedAt(x, z, g + 0.3, 0.35) || PH.steepAt?.(x, z, g)) return null;
    if (ref != null && Math.abs(g - ref) > 1.6) return null;
    return g;
  };

  // ------------------------------------------------------------------ seeds
  // every door the story offers in each chapter (by its flags, as door-sweep.mjs sets them), then the flags as they were
  CS.collectDoors = () => {
    const S = G.story, f = G.flags, keep = { chapter: f.chapter, chapterKey: f.chapterKey }, out = [];
    for (let ci = 0; ci < S.chapters.length; ci++) {
      Object.assign(f, { chapter: ci, chapterKey: S.chapters[ci].key });
      try { S.refreshCast?.(); out.push(...S.doors()); } catch (e) { /* a chapter that needs more of its flags */ }
    }
    Object.assign(f, keep); S.refreshCast?.(); P.settle();
    CS.allDoors = out.filter((d) => d && Number.isFinite(d.x));
    return CS.allDoors.length;
  };
  CS.seeds = (id) => {
    const out = { legs: [], doors: [], loops: [] };
    // residents' rounds
    for (const r of G.walkers.res) {
      const st = (r.stops || []).filter((s) => Number.isFinite(s.x) && CS.areaOf(s.x, s.z) === id);
      for (let i = 0; i < st.length; i++) { const a = st[i], b = st[(i + 1) % st.length]; if (st.length < 2 || Math.hypot(a.x - b.x, a.z - b.z) < 3) continue; out.legs.push({ who: r.def.id, from: [+a.x.toFixed(2), +a.z.toFixed(2)], to: [+b.x.toFixed(2), +b.z.toFixed(2)] }); }
    }
    // the story's doors (every chapter's, the town's), once per room and spot
    const S = G.story, seen = new Set();
    const all = [...(CS.allDoors || [])];
    G.regions.peek?.(() => { for (const f of [() => S.doors(), () => S.townDoors?.() || [], ...S.chapters.map((c) => () => c.doors()), ...[S.life, S.workshop, S.kesh, S.zlife].filter(Boolean).map((c) => () => c.doors?.() || [])]) { try { all.push(...f()); } catch (e) { /* needs its flags */ } } });
    if (!all.length) for (const f of [() => S.doors(), () => S.townDoors?.() || [], ...S.chapters.map((c) => () => c.doors())]) { try { all.push(...f()); } catch (e) { /* */ } }
    for (const d of all) {
      if (!d || !Number.isFinite(d.x) || (d.region || 'citadel') !== id || !d.room) continue;
      const k = d.room + '@' + Math.round(d.x) + ',' + Math.round(d.z); if (seen.has(k)) continue; seen.add(k);
      out.doors.push({ room: d.room, x: +d.x.toFixed(2), z: +d.z.toFixed(2), r: d.r || 0.9 });
    }
    // an outdoor room's own exits (Ballastra's doors and its districts' gates: { x, z, r, room })
    for (const e of (id === 'citadel' ? [] : G.rooms[id].exits || [])) {
      if (!e?.room || !Number.isFinite(e.x)) continue;
      const k = e.room + '@' + Math.round(e.x) + ',' + Math.round(e.z); if (seen.has(k)) continue; seen.add(k);
      out.doors.push({ room: e.room, x: +e.x.toFixed(2), z: +e.z.toFixed(2), r: e.r || 0.9 });
    }
    // an area with few residents: its paths between its doors and its arrival (nearest next, up to 45 m a leg)
    if (out.legs.length < 6) {
      const sp = spawnOf(id), pts = [[sp.x, sp.z], ...out.doors.map((d) => [d.x, d.z])], left = pts.slice(1);
      let cur = pts[0];
      while (left.length) { left.sort((a, b) => Math.hypot(a[0] - cur[0], a[1] - cur[1]) - Math.hypot(b[0] - cur[0], b[1] - cur[1])); const nx = left.shift();
        const L = Math.hypot(nx[0] - cur[0], nx[1] - cur[1]);
        if (L <= 45 && L > 5) { const ux = (nx[0] - cur[0]) / L, uz = (nx[1] - cur[1]) / L, a0 = cur === pts[0] ? 0 : 2, a = [cur[0] + ux * a0, cur[1] + uz * a0], b = [nx[0] - ux * 2, nx[1] - uz * 2];   // (2 m short of a door: not into it)
          out.legs.push({ who: 'path', from: a.map((u) => +u.toFixed(2)), to: b.map((u) => +u.toFixed(2)) }); }
        cur = nx; }
    }
    // buildings: the scenery volumes' footprints (pieces whose boxes touch, as one), at least 2.5 m tall over the ground
    const occ = occOf(id), T = G.world.terrain, fp = [];
    if (occ) for (const v of occ.list) {
      if (v.camOnly) continue;
      let pts;
      if (v.kind === 'rev') { if (v.R < 1.2) continue; pts = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [v.x + Math.sin(k * Math.PI / 4) * v.R, v.z + Math.cos(k * Math.PI / 4) * v.R]); }
      else { if (Math.max(v.hw, v.hd) < 1.2 || Math.min(v.hw, v.hd) < 0.4) continue; const c = Math.cos(v.rot || 0), s = Math.sin(v.rot || 0); pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, w]) => { const lx = u * v.hw, lz = w * v.hd; return [v.x + lx * c + lz * s, v.z - lx * s + lz * c]; }); }
      const cx0 = pts.reduce((a, q) => a + q[0], 0) / pts.length, cz0 = pts.reduce((a, q) => a + q[1], 0) / pts.length;
      // (the ground at its foot: a floor he can stand on just outside it, at least 2.5 m under its top — not a neighbour's
      //  higher roof; a volume whose base reaches far down, a district's on its brick floor, the same)
      const gs = pts.map(([x, z]) => { const px = x + Math.sign(x - cx0) * 1.2, pz = z + Math.sign(z - cz0) * 1.2, f = PH.groundAt(px, pz, v.top - 2.5 + 0.01); return Number.isFinite(f) && f > -0.3 && !PH.blockedAt(px, pz, f + 0.3, 0.35) ? f : null; }).filter((f) => f != null);
      if (!gs.length) continue;
      const g = Math.min(...gs);
      fp.push({ g, pts, x0: Math.min(...pts.map((p) => p[0])), x1: Math.max(...pts.map((p) => p[0])), z0: Math.min(...pts.map((p) => p[1])), z1: Math.max(...pts.map((p) => p[1])), y: v.top, rot: v.kind === 'box' ? v.rot || 0 : null, n: 1 });
    }
    // (merge the touching ones into one building: its box)
    let merged = true;
    while (merged) { merged = false;
      for (let i = 0; i < fp.length && !merged; i++) for (let j = i + 1; j < fp.length; j++) { const a = fp[i], b = fp[j];
        if (a.x0 - 0.15 > b.x1 || b.x0 - 0.15 > a.x1 || a.z0 - 0.15 > b.z1 || b.z0 - 0.15 > a.z1) continue;
        const x0 = Math.min(a.x0, b.x0), x1 = Math.max(a.x1, b.x1), z0 = Math.min(a.z0, b.z0), z1 = Math.max(a.z1, b.z1);
        if ((x1 - x0) + (z1 - z0) > 60) continue;   // (a fortress wall's run, a terrace of houses: kept in its pieces)
        fp[i] = { pts: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], x0, x1, z0, z1, g: Math.min(a.g, b.g), y: Math.max(a.y, b.y), rot: null, n: a.n + b.n }; fp.splice(j, 1); merged = true; break; }
    }
    for (const b of fp) {
      // the corners 1.0 m out (along the diagonal from the middle; a tower: its eight points)
      const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
      const ring = b.pts.map(([x, z]) => { const dx = x - cx, dz = z - cz, L = Math.hypot(dx, dz) || 1; return [x + dx / L * 1.0 * Math.SQRT2, z + dz / L * 1.0 * Math.SQRT2]; });
      const ok = ring.map(([x, z]) => [x, z, standable(x, z, b.g)]).filter((p) => p[2] != null).map(([x, z]) => [+x.toFixed(2), +z.toFixed(2)]);
      if (ok.length < 2) continue;
      out.loops.push({ at: [+cx.toFixed(1), +cz.toFixed(1)], size: [+(b.x1 - b.x0).toFixed(1), +(b.z1 - b.z0).toFixed(1)], pts: ok, parts: b.n });
    }
    return out;
  };

  // ------------------------------------------------------------------ the per-frame additions
  const FOV = () => (cam.fov * Math.PI) / 360;
  // CW.tris, with each triangle's piece size (the box of every triangle of that name: the largest side, m)
  CS.tris = (box) => {
    const r = CW.tris(box), B = new Map();
    for (const T of CW.tri.tris) { let b = B.get(T.name); if (!b) B.set(T.name, (b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9])); b[0] = Math.min(b[0], T.mx); b[1] = Math.min(b[1], T.my); b[2] = Math.min(b[2], T.mz); b[3] = Math.max(b[3], T.Mx); b[4] = Math.max(b[4], T.My); b[5] = Math.max(b[5], T.Mz); }
    for (const [k, b] of B) CS.sizes.set(k, +Math.max(b[3] - b[0], b[4] - b[1], b[5] - b[2]).toFixed(1));
    return r;
  };
  // segment a→b against the drawn triangles (CW.tri's grid); the first hit's [t (m from a), name] beyond tMin, short of b by tEnd
  const segHit = (a, b, tMin, tEnd) => {
    const D = CW.tri; if (!D) return null;
    _d.subVectors(b, a); const L = _d.length(); if (L < 1e-3) return null; _d.divideScalar(L);
    const seen = new Set(), n = Math.ceil(L / (D.cell * 0.5));
    let best = null;
    for (let s = 0; s <= n; s++) {
      const x = a.x + _d.x * L * s / n, z = a.z + _d.z * L * s / n;
      const k = D.key(Math.floor(x / D.cell), Math.floor(z / D.cell));
      for (const ti of D.grid.get(k) || []) {
        if (seen.has(ti)) continue; seen.add(ti);
        const T = D.tris[ti]; if (T.mat.transparent && T.mat.opacity < 0.9) continue;
        _e1.subVectors(T.b, T.a); _e2.subVectors(T.c, T.a); _p.crossVectors(_d, _e2); const det = _e1.dot(_p);
        if (Math.abs(det) < 1e-9) continue; const inv = 1 / det; _t.subVectors(a, T.a); const u = _t.dot(_p) * inv; if (u < 0 || u > 1) continue;
        _q.crossVectors(_t, _e1); const v = _d.dot(_q) * inv; if (v < 0 || u + v > 1) continue; const t = _e2.dot(_q) * inv;
        if (t > tMin && t < L - tEnd && (!best || t < best[0])) best = [t, T.name, T.size];
      }
    }
    return best;
  };
  CS.cover = () => {
    const h = G.hero, c = cam.position, near = cam.near;
    _a.set(h.pos.x, h.pos.y + 1.5, h.pos.z); const hh = segHit(c, _a, near, 0.35);
    if (!hh) return null;
    _b.set(h.pos.x, h.pos.y + 1.0, h.pos.z); const hc = segHit(c, _b, near, 0.35);
    if (!hc) return null;
    _d.subVectors(_a, c).normalize(); const pin = c.clone().addScaledVector(_d, hh[0] + 0.05), E = CS.extent(pin);
    return [hh[0], hh[1], wallLike(E), E];
  };
  // the near plane's five points; the least distance to a drawn surface, behind a face, the piece
  // the nearest drawn surface to p within R: { d, who, back (p behind that one-sided face), q (its closest point), n (its normal) }
  const closest = (p, T, q) => {
    const a = T.a, b = T.b, c = T.c;
    const abx = b.x - a.x, aby = b.y - a.y, abz = b.z - a.z, acx = c.x - a.x, acy = c.y - a.y, acz = c.z - a.z, apx = p.x - a.x, apy = p.y - a.y, apz = p.z - a.z;
    const d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz; if (d1 <= 0 && d2 <= 0) return q.copy(a);
    const bpx = p.x - b.x, bpy = p.y - b.y, bpz = p.z - b.z, d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz; if (d3 >= 0 && d4 <= d3) return q.copy(b);
    const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); return q.set(a.x + abx * v, a.y + aby * v, a.z + abz * v); }
    const cpx = p.x - c.x, cpy = p.y - c.y, cpz = p.z - c.z, d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz; if (d6 >= 0 && d5 <= d6) return q.copy(c);
    const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); return q.set(a.x + acx * w, a.y + acy * w, a.z + acz * w); }
    const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + (d5 - d6)); return q.set(b.x + (c.x - b.x) * w, b.y + (c.y - b.y) * w, b.z + (c.z - b.z) * w); }
    const den = 1 / (va + vb + vc), v = vb * den, w = vc * den; return q.set(a.x + abx * v + acx * w, a.y + aby * v + acy * w, a.z + abz * v + acz * w);
  };
  const _cq = new V3(), _bq = new V3();
  CS.nearest = (p, R = 0.6) => {
    const D = CW.tri; if (!D) return { d: 99, who: '', back: false };
    let best = R, bt = null;
    const i0 = Math.floor((p.x - R) / D.cell), i1 = Math.floor((p.x + R) / D.cell), j0 = Math.floor((p.z - R) / D.cell), j1 = Math.floor((p.z + R) / D.cell), seen = new Set();
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const ti of D.grid.get(D.key(i, j)) || []) {
      if (seen.has(ti)) continue; seen.add(ti);
      const T = D.tris[ti]; if (T.mat.transparent && T.mat.opacity < 0.9) continue;
      if (p.x < T.mx - best || p.x > T.Mx + best || p.z < T.mz - best || p.z > T.Mz + best || p.y < T.my - best || p.y > T.My + best) continue;
      closest(p, T, _cq); const d = _cq.distanceTo(p); if (d < best - 1e-6) { best = d; bt = T; _bq.copy(_cq); }
    }
    if (!bt) return { d: 99, who: '', back: false };
    const back = bt.side !== 2 && (p.x - _bq.x) * bt.n.x + (p.y - _bq.y) * bt.n.y + (p.z - _bq.z) * bt.n.z < -1e-4;
    return { d: best, who: bt.name, back, q: _bq.clone(), n: bt.n };
  };
  // the solid round a point inside it: its extents along x, y and z (rays out to the first drawn face, 3 m each way at
  // most), largest first. A wall, a roof or a rock face has two large ones (≥ 1.5 m); an eave's rim, a post, a branch one
  const _x0 = new V3(), _x1 = new V3();
  CS.extent = (pin) => {
    const E = [];
    for (const [dx, dy, dz] of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) {
      let t = 0;
      for (const s of [1, -1]) { _x1.set(pin.x + dx * 3 * s, pin.y + dy * 3 * s, pin.z + dz * 3 * s); const h = segHit(pin, _x1, 0.005, 0); t += h ? h[0] : 3; }
      E.push(+t.toFixed(2));
    }
    return E.sort((a, b) => b - a);
  };
  const wallLike = (E) => E[1] >= 1.5 && E[2] < 6;   // (no face round it at all along any axis: a lone sheet — a gull, a leaf card —, not inside a solid)
  // the near plane's five points (its middle and corners at cam.near in front of the lens): the worst of them — inside a
  // mesh first, else the nearest surface — with that solid's extents when it is inside or within 0.15 m
  CS.nearPlane = () => {
    cam.updateMatrixWorld();
    const n = cam.near, hy = Math.tan(FOV()) * n, hx = hy * cam.aspect, e = cam.matrixWorld.elements;
    const X = [e[0], e[1], e[2]], Y = [e[4], e[5], e[6]], Z = [-e[8], -e[9], -e[10]], c = cam.position;
    let W = null, Wp = null;
    for (const [u, w] of [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      _p.set(c.x + Z[0] * n + X[0] * hx * u + Y[0] * hy * w, c.y + Z[1] * n + X[1] * hx * u + Y[1] * hy * w, c.z + Z[2] * n + X[2] * hx * u + Y[2] * hy * w);
      const r = CS.nearest(_p, 0.6), inn = r.back && r.d < 0.6;
      if (!W || (inn && !W.inn) || (inn === W.inn && r.d < W.d)) { W = { ...r, inn }; Wp = _p.clone(); }
    }
    if (!W || (!W.inn && W.d >= 0.15)) return { d: W?.d ?? 99, who: W?.who || '', back: false };
    const pin = W.inn ? Wp : W.q.clone().addScaledVector(W.n, -0.04);
    const E = CS.extent(pin);
    return { d: W.d, who: W.who, back: W.inn, ext: E, wall: wallLike(E) };
  };
  // the piece sizes: the mesh's box (by name: the largest of that name)
  CS.sizes = new Map();
  // (the cost of the near plane's choice, camera.js _lens: ms over calls, while recording)
  CS.lensT = { ms: 0, n: 0, max: 0 };
  if (C._lens) { const L0 = C._lens.bind(C); C._lens = (...a) => { if (!CW.on) return L0(...a); const t0 = performance.now(); const r = L0(...a); const dt = performance.now() - t0; CS.lensT.ms += dt; CS.lensT.n++; if (dt > CS.lensT.max) CS.lensT.max = dt; return r; }; }
  const up0 = C.update.bind(C);
  C.update = (...args) => {
    up0(...args);
    if (!CW.on || C.cine || C.override || C.iso || (G.room && !G.room.outdoor)) return;
    const f = CW.F[CW.F.length - 1]; if (!f || f._cs) return; f._cs = 1;
    const np = CS.nearPlane(); f.npd = np.d; f.npWho = np.who; f.npBack = np.back; f.npWall = !!np.wall; f.npExt = np.ext || null;
    if (f.back && f.nd < 0.6) { const E = CS.extent(cam.position); f.lensExt = E; f.lensWall = wallLike(E); f.lensIn = f.lensWall; }
    if (f.nd < 0.15 && !f.back) { const r = CS.nearest(cam.position, 0.2); if (r.q) { const E = CS.extent(r.q.clone().addScaledVector(r.n, -0.04)); f.lensExt = E; f.lensWall = wallLike(E); } }
    // (how far the camera's own solids — the terrain, the colliders, its scenery volumes — stand from the lens there: the
    //  drawn surface lies that much outside what the camera knows)
    if (f.lensWall) { f.known = 9; for (let g = 0; g <= 1.5; g += 0.05) if (C._solidAt(cam.position, g)) { f.known = +g.toFixed(2); break; } }
    const cv = CS.cover(); f.cov = cv ? cv[1] + (cv[2] ? ' (wall-like ' : ' (small ') + cv[3].join('/') + ')' : ''; f.covWall = !!cv?.[2];
    f.sil = !!G.hero.rig.silhouette && G.hero.rig.silhouette.visible !== false;
    f.cn = cam.near;
  };
  // a walk's numbers (CW.stats plus the near plane, the drawn cover, the lens within 0.15 m)
  CS.stats = (F) => {
    const s = CW.stats(F), r = (u, k = 2) => +u.toFixed(k);
    let lensNear = 0, cwRun = 0, cwMax = 0, cwAt = -1, cwWho = '', npWall = 0, npWallAt = -1, np15Wall = 0, np15WallAt = -1, lensWall = 0, lensWallAt = -1, lensWallWho = '', lens15 = 0, lensMin = 99, lensWho = '', lensAt = -1, npIn = 0, npInWho = {}, np15 = 0, np15Who = {}, cov = 0, covRun = 0, covMax = 0, covAt = -1, covWho = '', covRunWho = '';
    const ev = [];
    for (let i = 0; i < F.length; i++) {
      const f = F[i], dt = i ? Math.max(1e-4, F[i].t - F[i - 1].t) : 1 / 60;
      if (f.nd < 0.15) { lens15++; if (f.nd < lensMin) { lensMin = f.nd; lensWho = f.nwho; lensAt = i; } }
      const tag = f.npWho + (f.npWall ? ' (wall-like)' : f.npExt ? ' (small)' : '');
      if (f.npBack) { npIn++; npInWho[tag] = (npInWho[tag] || 0) + 1; if (f.npWall) { npWall++; if (npWallAt < 0) npWallAt = i; } }
      else if (f.npd < 0.15) { np15++; np15Who[tag] = (np15Who[tag] || 0) + 1; if (f.npWall) { np15Wall++; if (np15WallAt < 0) np15WallAt = i; } }
      if (f.lensWall && !f.lensIn) lensNear++;
      if (f.lensIn) { lensWall++; if (lensWallAt < 0) lensWallAt = i; lensWallWho = f.nwho + ' ' + f.lensExt.join('/') + ' (the camera\'s own solids ' + f.known + ' m off)'; }
      if (f.cov) { cov++; covRun += dt; if (!covRunWho) covRunWho = f.cov; if (covRun > covMax) { covMax = covRun; covAt = i; covWho = covRunWho; } } else { covRun = 0; covRunWho = ''; }
      if (f.covWall) { cwRun += dt; if (cwRun > cwMax) { cwMax = cwRun; cwAt = i - Math.round(cwRun * 30); cwWho = f.cov; } } else cwRun = 0;
      if (f.ins || f.nd < 0.15 || (f.back && f.nd < 0.6) || f.npBack) ev.push(i);
    }
    // (the near plane's own motion: its largest change a frame, and its reversals — in, out, in — of more than 5 cm)
    let nStep = 0, nRev = 0, lastD = 0;
    for (let i = 1; i < F.length; i++) { const d = (F[i].cn ?? 0) - (F[i - 1].cn ?? 0); nStep = Math.max(nStep, Math.abs(d)); if (Math.abs(d) > 0.05) { if (lastD && Math.sign(d) !== Math.sign(lastD)) nRev++; lastD = d; } }
    const at = (i) => (i >= 0 && F[i] ? { c: F[i].c.map((u) => r(u)), h: F[i].h.map((u) => r(u)), t: r(F[i].t), i } : null);
    return { ...s, lensNear, nearStep: r(nStep, 3), nearRev: nRev, covWallMax: r(cwMax), covWallAt: at(Math.max(0, cwAt)), covWallWho: cwWho, npWall, npWallAt: at(npWallAt), np15Wall, np15WallAt: at(np15WallAt), lensWall, lensWallAt: at(lensWallAt), lensWallWho, lens15, lensMin: r(lensMin, 3), lensWho, lensAt: at(lensAt), npIn, npInWho, np15, np15Who, cov, covMax: r(covMax), covWho, covAt: at(covAt), covIdx: covAt, insAt2: at(s.insAt), backAt2: at(s.backAt), evIdx: ev.slice(0, 1)[0] ?? -1, ev: ev.length };
  };

  // ------------------------------------------------------------------ the walks
  const hold = (codes, s) => { for (const k of codes) G.input.keys.add(k); CW.step(s, 60); for (const k of codes) G.input.keys.delete(k); };
  const keepAlive = () => { const h = G.hero; h.hp = h.maxHp ?? h.hp; h.dead = false; };
  CS.leg = (w) => {
    const [x0, z0] = w.from, [x1, z1] = w.to;
    const g = standable(x0, z0); if (g == null) return { skip: 'start not standable' };
    CW.place({ x: x0, z: z0, a: Math.atan2(x1 - x0, z1 - z0), room: w.room });
    keepAlive(); CW.start();
    const r = P.go(x1, z1, { tol: 0.8, maxT: Math.min(40, 4 + Math.hypot(x1 - x0, z1 - z0) / 1.2), fight: false });
    hold([], 0.5);
    return { r: r.r };
  };
  CS.door = (w, area) => {
    const R = G.regions.ensure(w.room, 'cam30'); if (!R) return { skip: 'no room' };
    // its exit that leads back out to this door (a story exit, or one between two rooms / districts: { room })
    let best = null;
    for (const e of R.exits || []) {
      let to = null;
      if (e.room) { if (e.room !== area) continue; const A = G.rooms[area]; to = { room: area, ...(A?.entries?.[w.room] || A?.spawn || {}) }; }
      else { try { const pr = G.regions.probe(() => G.story.exitTo(e.to)); for (const m of pr.misses || []) G.regions.ensure(m, 'cam30'); to = G.story.exitTo(e.to); } catch (err) { continue; } }
      if (!to || !Number.isFinite(to.x)) continue;
      const reg = to.room || 'citadel'; if (reg !== area) continue;
      const d = Math.hypot(to.x - w.x, to.z - w.z); if (d < 12 && (!best || d < best.d)) best = { e, d };
    }
    if (!best) return { skip: 'no exit back to it' };
    for (const k of [...G.input.keys]) G.input.keys.delete(k);
    for (let i = 0; i < 100 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); else if (G.state !== 'play' && G.state !== 'cinematic') G.setState('play'); G.step(0.1); }
    G.enterRoom(w.room, null, true, true); G.step(0.3);
    const h = G.hero, e = best.e;
    // 1.4 m inside the exit, facing it (the room's spawn side)
    const cx = R.center?.x ?? R.spawn?.x ?? e.x, cz = R.center?.z ?? R.spawn?.z ?? e.z, dx = cx - e.x, dz = cz - e.z, L = Math.hypot(dx, dz) || 1;
    let sx = e.x + dx / L * (e.r + 1.0), sz = e.z + dz / L * (e.r + 1.0);
    const gy = PH.groundAt(sx, sz, (e.y ?? h.pos.y) + 1);
    if (PH.blockedAt(sx, sz, gy + 0.3, 0.3)) { sx = R.spawn?.x ?? sx; sz = R.spawn?.z ?? sz; }
    h.pos.set(sx, PH.groundAt(sx, sz, (e.y ?? h.pos.y) + 1), sz); h.angle = Math.atan2(e.x - sx, e.z - sz); h.resetMotion?.(); G.doorCool = 0;
    G.step(0.2);
    keepAlive(); CW.start();
    const r = P.through(e.x, e.z, { fight: false });
    if ((G.room?.id ?? 'citadel') !== area || G.room && !G.room.outdoor && area !== 'citadel') { CW.on = false; return { skip: 'did not come out here: ' + (G.room?.id ?? 'citadel') + ' ' + (r?.r || '') }; }
    hold(['ArrowUp'], 2.5); hold(['ArrowLeft'], 3.6); hold([], 0.8);
    return { r: 'out' };
  };
  CS.loop = (w) => {
    const p = w.pts; if (p.length < 2) return { skip: 'short' };
    CW.place({ x: p[0][0], z: p[0][1], a: Math.atan2(p[1][0] - p[0][0], p[1][1] - p[0][1]), room: w.room });
    keepAlive(); CW.start();
    hold(['ArrowLeft'], 3.6);
    const res = [];
    for (let i = 1; i <= p.length; i++) { const q = p[i % p.length]; const r = P.go(q[0], q[1], { tol: 0.7, maxT: 14, fight: false }); res.push(r.r); keepAlive(); }
    hold([], 0.6);
    return { r: res.join(',') };
  };
})();
