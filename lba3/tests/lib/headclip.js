// GAR-613: does a person's head (a snout, a beak, a Grobo's trunk, a hat's brim) go into what is drawn in front of it?
// Loaded into the page (page.addScriptTag) after tests/lib/contact.js's rules: window.HC.
//   HC.points(rig, cap)      the head's points in the world: every vertex of the skinned body weighted (≥ 0.5) to the
//                            head bone or a trunk bone (trunk0..2), sampled to at most `cap`; for a rig of rigid parts,
//                            the vertices of the meshes under its head joint. With { o }: the head bone's own place
//   HC.reach(rig)            how far the head reaches forward of the head bone (m, the furthest head point along the
//                            way the person faces, the head as it is posed now) and down from it
//   HC.tris(actor, r)        the drawn triangles (world) within r m of the head: rigid visible meshes, not a body (no
//                            skinned mesh, nothing under a rig's root), not a glow, a shadow blob or a light shaft — the
//                            surfaces tests/lib/contact.js measures hands against
//   HC.clip(actor, T)        for each head point, the way from the head bone to it against those triangles (both faces):
//                            the deepest a head point lies past the first surface it crosses ({ d: m, n: points past,
//                            of: all }); d 0: nothing crossed
//   HC.inCollider(actor)     the head points inside an enabled physics collider (its footprint, between its bottom and
//                            top): a coarse second sign only (a collider is a box or a cylinder ROUND the thing)
// Measurements only: nothing in the game is changed. Automated runtime only.
(() => {
  const G = window.game, V3 = G.hero.pos.constructor;
  const HC = (window.HC = {});
  const BONES = /^(head|trunk\d)$/;
  const _v = new V3(), _o = new V3();
  HC.points = (rig, cap = 360) => {
    const out = [], m = rig.mesh, head = rig.j.head;
    if (!head) return { o: null, pts: out };
    rig.root.updateMatrixWorld(true);
    head.getWorldPosition(_o);
    if (m?.isSkinnedMesh) {
      m.skeleton.update();
      const B = m.skeleton.bones, ids = new Set(B.map((b, i) => (BONES.test(b.name) ? i : -1)).filter((i) => i >= 0));
      const g = m.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight;
      const sel = [];
      for (let i = 0; i < P.count; i++) { let w = 0; for (let k = 0; k < 4; k++) if (ids.has(SI.getComponent(i, k))) w += SW.getComponent(i, k); if (w >= 0.5) sel.push(i); }
      const st = Math.max(1, Math.ceil(sel.length / cap));
      for (let k = 0; k < sel.length; k += st) { _v.fromBufferAttribute(P, sel[k]); m.applyBoneTransform(sel[k], _v); out.push(_v.clone().applyMatrix4(m.matrixWorld)); }
    } else {
      const list = [];
      head.traverse((o) => { if (o.isMesh && o.geometry?.attributes?.position && o.visible) list.push(o); });
      let n = 0; for (const o of list) n += o.geometry.attributes.position.count;
      const st = Math.max(1, Math.ceil(n / cap));
      for (const o of list) { const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i += st) out.push(new V3().fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld)); }
    }
    return { o: _o.clone(), pts: out };
  };
  HC.reach = (rig) => {
    const { o, pts } = HC.points(rig, 2000), y = rig.root.rotation.y, fx = Math.sin(y), fz = Math.cos(y);
    let f = 0, d = 0;
    for (const p of pts) { f = Math.max(f, (p.x - o.x) * fx + (p.z - o.z) * fz); d = Math.max(d, o.y - p.y); }
    return { fwd: +f.toFixed(3), down: +d.toFixed(3), n: pts.length };
  };
  const solid = (o) => {
    if (!o.isMesh || o.isSkinnedMesh || !o.geometry?.attributes?.position) return false;
    if (o.name === 'hand613') return false;
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!m || m.visible === false) return false;
    if (m.transparent && m.depthWrite === false && (m.opacity ?? 1) < 0.9) return false;
    if (m.blending && m.blending !== 1) return false;
    return true;
  };
  const M4 = G.camera.matrixWorld.constructor;
  const mi = new M4(), mw = new M4(), inv = new M4(), _c = new V3(), _l = new V3(), _s = new V3(), _a = new V3(), _b = new V3(), _d = new V3();
  HC.tris = (actor, r = 1.6) => {
    const rig = actor.rig, out = [], own = rig.root, who = [];
    rig.j.head.getWorldPosition(_c);
    const add = (o, M) => {
      const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
      _s.setFromMatrixScale(M); const sc = Math.max(_s.x, _s.y, _s.z);
      _l.copy(g.boundingSphere.center).applyMatrix4(M);
      if (_l.distanceTo(_c) > g.boundingSphere.radius * sc + r) return;
      inv.copy(M).invert(); const lc = _c.clone().applyMatrix4(inv), lr = r / Math.max(1e-6, Math.min(_s.x, _s.y, _s.z));
      const P = g.attributes.position, ix = g.index ? g.index.array : null, n = ix ? ix.length : P.count;
      const il = P.isInterleavedBufferAttribute, stride = il ? P.data.stride : 3, off = il ? P.offset : 0, src = il ? P.data.array : P.array;
      const dr = g.drawRange || { start: 0, count: Infinity }, i0 = Math.max(0, dr.start || 0), i1 = Math.min(n, i0 + (dr.count ?? Infinity));
      for (let i = i0; i + 2 < i1; i += 3) {
        const ia = (ix ? ix[i] : i) * stride + off, ib = (ix ? ix[i + 1] : i + 1) * stride + off, ic = (ix ? ix[i + 2] : i + 2) * stride + off;
        const x0 = Math.min(src[ia], src[ib], src[ic]), x1 = Math.max(src[ia], src[ib], src[ic]); if (x0 > lc.x + lr || x1 < lc.x - lr) continue;
        const y0 = Math.min(src[ia + 1], src[ib + 1], src[ic + 1]), y1 = Math.max(src[ia + 1], src[ib + 1], src[ic + 1]); if (y0 > lc.y + lr || y1 < lc.y - lr) continue;
        const z0 = Math.min(src[ia + 2], src[ib + 2], src[ic + 2]), z1 = Math.max(src[ia + 2], src[ib + 2], src[ic + 2]); if (z0 > lc.z + lr || z1 < lc.z - lr) continue;
        for (const q of [ia, ib, ic]) { _a.set(src[q], src[q + 1], src[q + 2]).applyMatrix4(M); out.push(_a.x, _a.y, _a.z); }
        who.push(o);
      }
    };
    const walk = (o) => {
      if (!o.visible || o === own || o.userData?.rig) return;
      if (solid(o)) {
        if (o.isInstancedMesh) { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, mi); mw.multiplyMatrices(o.matrixWorld, mi); add(o, mw); } }
        else add(o, o.matrixWorld);
      }
      for (const c of o.children) walk(c);
    };
    G.scene.updateMatrixWorld();
    walk(G.scene);
    const T = new Float32Array(out); T.who = who;
    return T;
  };
  // the first crossing of a→b with the triangles, as a fraction of the way (2: none); either face
  const seg = (T, a, b) => {
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
    const lx = Math.min(a.x, b.x) - 1e-4, hx = Math.max(a.x, b.x) + 1e-4, ly = Math.min(a.y, b.y) - 1e-4, hy = Math.max(a.y, b.y) + 1e-4, lz = Math.min(a.z, b.z) - 1e-4, hz = Math.max(a.z, b.z) + 1e-4;
    let best = 2; seg.k = -1;
    for (let k = 0; k < T.length; k += 9) {
      const ax = T[k], bx = T[k + 3], cx = T[k + 6]; if ((ax > hx && bx > hx && cx > hx) || (ax < lx && bx < lx && cx < lx)) continue;
      const ay = T[k + 1], by = T[k + 4], cy = T[k + 7]; if ((ay > hy && by > hy && cy > hy) || (ay < ly && by < ly && cy < ly)) continue;
      const az = T[k + 2], bz = T[k + 5], cz = T[k + 8]; if ((az > hz && bz > hz && cz > hz) || (az < lz && bz < lz && cz < lz)) continue;
      const e1x = bx - ax, e1y = by - ay, e1z = bz - az, e2x = cx - ax, e2y = cy - ay, e2z = cz - az;
      const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz;
      if (det > -1e-12 && det < 1e-12) continue;
      const id = 1 / det, tx = a.x - ax, ty = a.y - ay, tz = a.z - az, u = (tx * px + ty * py + tz * pz) * id; if (u < 0 || u > 1) continue;
      const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (dx * qx + dy * qy + dz * qz) * id; if (v < 0 || u + v > 1) continue;
      const t = (e2x * qx + e2y * qy + e2z * qz) * id; if (t >= 0 && t < best) { best = t; seg.k = k; }
    }
    return best;
  };
  // how far b lies past the first surface on the way a→b (0: none crossed)
  HC.past = (T, a, b) => { const t = seg(T, a, b); return t > 1 ? 0 : a.distanceTo(b) * (1 - t); };
  HC.clip = (actor, T) => {
    const { o, pts } = HC.points(actor.rig);
    if (!o) return { d: 0, n: 0, of: 0 };
    const R = actor.rig.root, y = R.rotation.y, fx = Math.sin(y), fz = Math.cos(y);
    let d = 0, n = 0, at = null;
    for (const p of pts) {
      // (out from the head bone to the point; and level from the point back to the body's line: a snout down a well's
      //  shaft or among the flowers crosses nothing on its way out, but lies behind the rim, the flower heads)
      const t = seg(T, o, p), f = (p.x - R.position.x) * fx + (p.z - R.position.z) * fz;
      let past = t > 1 ? 0 : p.distanceTo(o) * (1 - t), k1 = seg.k;
      if (f > 0.05) { _b.set(p.x - fx * f, p.y, p.z - fz * f); const b = seg(T, p, _b); if (b <= 1 && f * b > past) { past = f * b; k1 = seg.k; } }
      seg.k = k1;
      if (past <= 0) continue;
      if (past > 0.005) n++;
      if (past > d) { d = past; at = p; const o = T.who?.[seg.k / 9]; HC.whatObj = o; HC.what = o && { name: o.name || o.parent?.name || o.type, batch: !!o.userData?.drawBatch, inst: !!o.isInstancedMesh, mat: o.material?.type, side: o.material?.side, ud: Object.keys(o.userData || {}).join(',') }; }
    }
    return { d: +d.toFixed(3), n, of: pts.length, at: at && [+at.x.toFixed(2), +at.y.toFixed(2), +at.z.toFixed(2)], what: d > 0 ? HC.what : null };
  };
  HC.inCollider = (actor) => {
    const { pts } = HC.points(actor.rig, 200), Ph = G.physics, hit = new Set();
    for (const p of pts) for (const c of Ph.near(p.x, p.z)) if (c.enabled && p.y > c.bottom && p.y < c.top && Ph._inside(c, p.x, p.z, 0)) hit.add(c);
    return hit.size;
  };
})();
