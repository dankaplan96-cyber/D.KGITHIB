// POLE-512, page side (GEN-323 plan P-F, FEEDBACK-REGISTRY row 103): a pole, post, rod or brace that runs up through
// the cover over it (a canvas, an awning, a canopy, a roof) and shows above it. Needs tests/lib/placerec.js (installed
// before the game loads, three's module handed to it) and tests/lib/placeout.js (PLACE.makerOf).
// PLACE.poles(ids) → { poles, covered, hits: [...], counts }
//   part     every drawn part with its geometry and world matrix: Kit parts (placerec.js keeps the geometry), Batch
//            parts, meshes merged by mergeStatic, meshes and instances still in the scene
//   pole     a part (a box, a rounded box, a cylinder; not a turned or bent one) at least 0.6 m long, at most 0.16 m thick, its long axis rising at least 20° (a brace too)
//   cover    any other part spread level: its two least upright axes both at least 0.5 m (an awning 0.9 m out, a stall's
//            canopy), at most 30 m (not the ground), and either an open sheet (a plane, a shape, a part of a tube or a
//            ball) or flatter than it is wide (a slab, a roof)
//   overhead the cover at least 1.5 m over the floor under the pole's foot; an upright pole (under 20°) stands on that
//            floor (a window's bar, a rail's baluster: not a pole under a cover); rails and ropes (a torus, a tube) are no cover
//   through  a ray up the pole's axis, from its foot to its top: the last time it leaves a cover (crosses an open sheet,
//            or leaves a closed part through a face turned up the ray) in the pole's upper half, its top inside no closed part, its top stands
//            more than TOL above that point, and no fitting (a small part: a knob, a collar, a cap) holds the top
(() => {
const G = game, PLACE = window.PLACE;
const TOL = 0.02;
PLACE.poles = (ids, opt = {}) => {
  const REC = globalThis.__PLACE_REC, T = REC.T, off0 = REC.off; REC.off = true;
  G.scene.updateMatrixWorld(true);
  const roots = new Map();
  for (const id of ids) { if (id === 'citadel') { if (G.world?.root) roots.set(G.world.root, id); } else { const R = G.rooms[id]; if (R?.group) roots.set(R.group, id); } }
  // (a group a merge emptied and dropped: followed up the parents it had, as placecollect.js PLACE.recover)
  const up = (p) => p.parent || REC.parents?.get(p) || null;
  const areaOf = (o) => { for (let p = o; p; p = up(p)) if (roots.has(p)) return roots.get(p); return null; };
  const live = (o) => { for (let p = o; p; p = p.parent) if (roots.has(p)) return true; return false; };
  const shown = (o) => { for (let p = o; p && !roots.has(p); p = up(p)) if (p.visible === false) return false; return true; };
  const worldOf = (o) => {
    if (live(o)) return o.matrixWorld;
    const chain = []; let p = o; while (p && !live(p)) { chain.push(p); p = up(p); }
    const M = p ? p.matrixWorld.clone() : new T.Matrix4();
    for (let i = chain.length - 1; i >= 0; i--) { chain[i].updateMatrix(); M.multiply(chain[i].matrix); }
    return M;
  };
  const nameOf = (site, tag) => { if (tag?.tag) return tag.tag; const mk = PLACE.makerOf?.(site || ''); return mk && !mk.skip ? mk.short : (site || '').split(' < ').slice(0, 2).join(' < '); };
  const parts = [];
  const put = (area, geo, M, name, site = '') => { if (geo && geo.attributes?.position) parts.push({ area, geo, M, name, site }); };
  // 1. Kit parts (a frame's src names its builder; with kitSites set, where it was placed)
  const kitName = (f) => {
    const s = (f.src || '').replace(/\s+/g, ' ');
    const fn = /^put:/.test(s) ? s.slice(4, 60) : (s.match(/^(?:function\s+)?([\w$]+)\s*\(/) || [])[1] || s.slice(0, 60);
    const at = (f.site || '').split(' < ').find((x) => !/@(props|kit|placerec)\.js/.test(x)) || '';
    return 'kit:' + fn + (at ? ' @' + at.replace(/^.*@/, '') : '');
  };
  for (const f of REC.frames) {
    if (!f.parts.length) continue;
    const id = areaOf(f.kit.group); if (!id || !shown(f.kit.group)) continue;
    const W0 = worldOf(f.kit.group), nm = kitName(f);
    for (const p of f.parts) put(id, p[8], W0.clone().multiply(p[0]), nm, f.site || '');
  }
  for (const [kit, p, site] of REC.loose) { const id = areaOf(kit.group); if (id && shown(kit.group)) put(id, p[8], worldOf(kit.group).clone().multiply(p[0]), 'kit:loose' + (site ? ' @' + ((site.split(' < ').find((x) => !/@(props|kit|placerec|interiors)\.js/.test(x)) || site.split(' < ')[0]).replace(/^.*@/, '')) : ''), site || ''); }
  // 2. Batch parts, 3. merged meshes
  for (const p of REC.bparts) { const id = areaOf(p.parent); if (!id || !shown(p.parent)) continue; put(id, p.geo, worldOf(p.parent).clone().multiply(p.m), nameOf(p.site, p.tag), p.site); }
  for (const p of REC.mergedParts) { const id = areaOf(p.root); if (!id || !p.vis || !shown(p.root)) continue; put(id, p.geo, p.m, nameOf(p.site, p.tag), p.site); }
  // 4. meshes and instances still in the scene
  const IM = new T.Matrix4();
  for (const [root, id] of roots) root.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh || o.isBatchedMesh || REC.built.has(o) || REC.geos.has(o.geometry)) return;
    if (/^(shadowBatch|drawBatch|smallPool|spriteBatch|merged)$/.test(o.name) || !shown(o)) return;
    const s = REC.sites.get(o); const nm = s ? nameOf(s.site, s.tag) : 'mesh:' + (o.name || '?');
    if (o.isInstancedMesh) { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, IM); if (Math.abs(IM.determinant()) < 1e-9) continue; put(id, o.geometry, IM.clone().premultiply(o.matrixWorld), nm + '#' + i, s?.site); } return; }
    put(id, o.geometry, o.matrixWorld, nm, s?.site);
  });

  // ---- each part's shape in the world: its local box's three axes, scaled and turned
  const v = new T.Vector3();
  const poles = [], covers = [], smalls = [];
  const isOpen = (g) => {
    const t = g.type, q = g.parameters || {};
    if (/^(PlaneGeometry|ShapeGeometry|CircleGeometry|RingGeometry)$/.test(t)) return true;
    if (t === 'CylinderGeometry' || t === 'ConeGeometry') return !!q.openEnded || (q.thetaLength ?? 7) < 6.28;
    if (t === 'SphereGeometry') return (q.phiLength ?? 7) < 6.28 || (q.thetaLength ?? 4) < 3.14;
    return false;
  };
  // a cylinder's end rings (CylinderGeometry: the first row of its side is its top ring, the last its bottom): their middles, and its radius
  const cylAxis = (g) => {
    const q = g.parameters || {}, n = (q.radialSegments || 8) + 1, rows = (q.heightSegments || 1), pos = g.attributes.position;
    if (!pos || pos.count < n * (rows + 1)) return null;
    const mid = (row) => { const c = new T.Vector3(); for (let i = 0; i < n - 1; i++) c.x += pos.getX(row * n + i), c.y += pos.getY(row * n + i), c.z += pos.getZ(row * n + i); return c.multiplyScalar(1 / (n - 1)); };
    return [mid(rows), mid(0), Math.max(q.radiusTop ?? 0, q.radiusBottom ?? 0)];
  };
  for (const P of parts) {
    const g = P.geo; if (!g.boundingBox) g.computeBoundingBox();
    const b = g.boundingBox; if (!b || !Number.isFinite(b.min.x)) continue;
    const e = P.M.elements;
    const ax = [0, 1, 2].map((i) => { const L = b.max.getComponent(i) - b.min.getComponent(i); const x = e[i * 4] * L, y = e[i * 4 + 1] * L, z = e[i * 4 + 2] * L; const len = Math.hypot(x, y, z); return { i, len, up: len ? Math.abs(y) / len : 0, w: [x, y, z] }; });
    // the world box
    const wb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    for (let c = 0; c < 8; c++) {
      v.set(c & 1 ? b.max.x : b.min.x, c & 2 ? b.max.y : b.min.y, c & 4 ? b.max.z : b.min.z).applyMatrix4(P.M);
      if (v.x < wb[0]) wb[0] = v.x; if (v.y < wb[1]) wb[1] = v.y; if (v.z < wb[2]) wb[2] = v.z; if (v.x > wb[3]) wb[3] = v.x; if (v.y > wb[4]) wb[4] = v.y; if (v.z > wb[5]) wb[5] = v.z;
    }
    P.wb = wb;
    const byLen = [...ax].sort((p, q) => q.len - p.len);
    // (a cylinder, also one turned or moved inside its own geometry (fittings.js rodGeo): its axis from its end rings)
    const cyl = g.type === 'CylinderGeometry' ? cylAxis(g) : null;
    if (cyl) {
      let A = cyl[0].clone().applyMatrix4(P.M), B = cyl[1].clone().applyMatrix4(P.M);
      if (A.y > B.y) [A, B] = [B, A];
      const len = A.distanceTo(B), sc = Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])), th = 2 * cyl[2] * sc;
      if (len >= 0.6 && th <= 0.16 && len >= 5 * th) { if ((B.y - A.y) / len >= 0.34) poles.push({ ...P, A, B, len, r: th / 2 }); continue; }
    } else if (!/^(TorusGeometry|TubeGeometry|LatheGeometry|SphereGeometry)$/.test(g.type) && byLen[0].len >= 0.6 && byLen[1].len <= 0.16 && byLen[0].len >= 5 * byLen[1].len) {
      const L = byLen[0], c = [(b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2];
      const lo = [...c], hi = [...c]; lo[L.i] = b.min.getComponent(L.i); hi[L.i] = b.max.getComponent(L.i);
      let A = new T.Vector3(...lo).applyMatrix4(P.M), B = new T.Vector3(...hi).applyMatrix4(P.M);
      if (A.y > B.y) [A, B] = [B, A];
      const len = A.distanceTo(B);
      if ((B.y - A.y) / len >= 0.34) { poles.push({ ...P, A, B, len, r: byLen[1].len / 2 }); continue; }
    }
    const lev = [...ax].sort((p, q) => p.up - q.up), h1 = lev[0].len, h2 = lev[1].len, vert = lev[2].len;
    const open = isOpen(g);
    if (!/^(TorusGeometry|TubeGeometry)$/.test(g.type) && Math.min(h1, h2) >= 0.5 && Math.max(h1, h2) <= 30 && (open || vert <= 0.6 * Math.min(h1, h2))) { covers.push({ ...P, open: open || vert < 0.006 }); continue; }
    if (byLen[0].len <= 0.45) smalls.push(P);
  }
  // ---- a grid of covers and fittings, 4 m cells
  const CELL = 4, grid = new Map(), sgrid = new Map();
  const cells = (wb, f) => { for (let i = Math.floor(wb[0] / CELL); i <= Math.floor(wb[3] / CELL); i++) for (let j = Math.floor(wb[2] / CELL); j <= Math.floor(wb[5] / CELL); j++) f(i + ',' + j); };
  covers.forEach((c, k) => cells(c.wb, (key) => { if (!grid.has(key)) grid.set(key, []); grid.get(key).push(k); }));
  smalls.forEach((c, k) => cells(c.wb, (key) => { if (!sgrid.has(key)) sgrid.set(key, []); sgrid.get(key).push(k); }));
  const ray = new T.Raycaster(), mat = new T.MeshBasicMaterial({ side: T.DoubleSide }), mesh = new T.Mesh(undefined, mat);
  mesh.matrixAutoUpdate = false;
  const nW = new T.Vector3(), N3 = new T.Matrix3();
  const hits = [], exempt = [], skipped = { stand: 0, low: 0, stale: 0, inside: 0, held: 0 }; let covered = 0;
  for (const p of poles) {
    const seen = new Set(), list = [];
    const pb = [Math.min(p.A.x, p.B.x) - 0.05, (p.A.y + p.B.y) / 2, Math.min(p.A.z, p.B.z) - 0.05, Math.max(p.A.x, p.B.x) + 0.05, p.B.y + 0.05, Math.max(p.A.z, p.B.z) + 0.05];
    cells(pb, (key) => { for (const k of grid.get(key) || []) if (!seen.has(k)) { seen.add(k); const c = covers[k].wb; if (c[0] <= pb[3] && c[3] >= pb[0] && c[2] <= pb[5] && c[5] >= pb[2] && c[4] >= pb[1] && c[1] <= pb[4]) list.push(covers[k]); } });
    if (!list.length) continue;
    const dir = p.B.clone().sub(p.A).normalize();
    ray.set(p.A, dir); ray.far = p.len + 0.001; ray.near = 0;
    let exit = null, any = false, inside = false;
    for (const c of list) {
      mesh.geometry = c.geo; mesh.matrixWorld.copy(c.M);
      if (!c.geo.boundingSphere) c.geo.computeBoundingSphere();
      const xs = ray.intersectObject(mesh, false);
      if (xs.length) any = true;
      N3.getNormalMatrix(c.M);
      let lastC = null;
      for (const x of xs) {
        const leaving = c.open || (x.face && nW.copy(x.face.normal).applyMatrix3(N3).dot(dir) > 0);
        if (!lastC || x.distance > lastC.d) lastC = { d: x.distance, leaving };
        if (x.distance < p.len * 0.5) continue;
        if (leaving && (!exit || x.distance > exit.d)) exit = { d: x.distance, c, y: x.point.y, pt: x.point };
      }
      // (its top inside a closed part: the last crossing of that part goes into it (a deck laid on its frame))
      if (lastC && !lastC.leaving && !c.open) inside = true;
    }
    const exit0 = exit; if (inside) exit = null;
    // (overhead only: the cover at least 1.5 m over the floor under the pole's foot; an upright pole stands on that floor
    //  (a window's bar, a rail's baluster does not); a brace may start on a wall)
    // (a part far from its area's middle was recorded before its group was placed (a merge's input at the origin): no pole there)
    const ctr = p.area === 'citadel' ? { x: 0, z: 0 } : G.regions.centreOf(p.area) || G.rooms[p.area]?.center;
    if (ctr && Math.hypot(p.B.x - ctr.x, p.B.z - ctr.z) > 900) { skipped.stale++; continue; }
    const gy = G.physics.groundAt(p.A.x, p.A.z, p.A.y + 0.4), tilt = Math.acos(Math.min(1, (p.B.y - p.A.y) / p.len)) * 180 / Math.PI;
    if (!Number.isFinite(gy) || (tilt < 20 && (p.A.y - gy > 0.4 || p.A.y - gy < -1.0))) { if (any) skipped.stand++; continue; }
    if (any) covered++;
    const ex = exit || (inside ? exit0 : null);
    if (!ex) continue;
    if (ex.y - gy < 1.5) { skipped.low++; continue; }
    const over = p.len - ex.d;
    if (over <= TOL) continue;
    const r3 = (q) => Math.round(q * 1000) / 1000;
    const rec = { area: p.area, pole: p.name, cover: ex.c.name, site: (p.site || '').split(' < ').slice(0, 7).join(' < '), coverGeo: ex.c.geo.type + (ex.c.open ? ' (open)' : ''), top: [r3(p.B.x), r3(p.B.y), r3(p.B.z)], over: r3(over), len: r3(p.len), tilt: Math.round(tilt), foot: r3(p.A.y - gy) };
    // (the two exemptions, each counted and listed: its top inside a closed part; a fitting holds its top (a small
    //  part whose box holds it: a knob, a collar, a cap))
    if (inside) { skipped.inside++; exempt.push({ why: 'inside a closed part', ...rec }); continue; }
    let held = null;
    cells([p.B.x, 0, p.B.z, p.B.x, 0, p.B.z], (key) => { for (const k of sgrid.get(key) || []) { const s = smalls[k].wb; if (p.B.x >= s[0] - 0.01 && p.B.x <= s[3] + 0.01 && p.B.y >= s[1] - 0.01 && p.B.y <= s[4] + 0.01 && p.B.z >= s[2] - 0.01 && p.B.z <= s[5] + 0.01) held = smalls[k]; } });
    if (held) { skipped.held++; exempt.push({ why: 'held by ' + held.geo.type + ' ' + held.name, ...rec }); continue; }
    hits.push(rec);
  }
  mat.dispose();
  REC.off = off0;
  const byArea = {}; for (const p of poles) byArea[p.area] = (byArea[p.area] || 0) + 1;
  return { poles: poles.length, covers: covers.length, covered, hits, exempt, byArea, parts: parts.length, skipped };
};
})();
