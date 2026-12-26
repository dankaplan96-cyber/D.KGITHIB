// FACE-ATTACH (P151): in the page (lookdev.html, the game's own characters.js and rig.js), where each character's face parts
// sit against its head as drawn. window.FA.measure(rig) → per rigid face part (the eyes' meshes, the talking mouth: each on
// its own bone) the gap between each of its vertices and the skin in front of or behind it, read along the way the part
// faces (its triangles' mean normal): the skinned body posed exactly as the GPU draws it (SkinnedMesh.applyBoneTransform from the bones' world matrices
// and the morphs — the brows — as set), the rigid parts from their own world matrices.
//   hidden  the share of the part's vertices more than 0.5 mm behind the skin (the part sunk into the head there)
//   sunk    how deep the deepest of them lies (m)
//   gap     the part's nearest vertex in front of the skin (m): over a few mm, the part floats off the face
// window.FA.poses(rig, THREE, FACES) runs the poses: rest, every expression (rig.js FACES), the talking mouth wide and pursed and
// spread, the eyes' gaze to each side and up and down, the talk and listen animations, and returns the worst of each.
(() => {
  const A = new Float32Array(3);
  function skinTris(rig, V3) {
    const tris = [];
    rig.root.updateMatrixWorld(true);
    rig.root.traverse((o) => {
      if (!o.isSkinnedMesh || !o.visible) return;
      const g = o.geometry, P = g.attributes.position, I = g.index, n = P.count, W = new Float32Array(n * 3), v = new V3();
      for (let i = 0; i < n; i++) { o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld); W[i * 3] = v.x; W[i * 3 + 1] = v.y; W[i * 3 + 2] = v.z; }
      const m = I ? I.count : n;
      for (let k = 0; k < m; k += 3) { const a = I ? I.getX(k) : k, b = I ? I.getX(k + 1) : k + 1, c = I ? I.getX(k + 2) : k + 2; tris.push(W[a * 3], W[a * 3 + 1], W[a * 3 + 2], W[b * 3], W[b * 3 + 1], W[b * 3 + 2], W[c * 3], W[c * 3 + 1], W[c * 3 + 2]); }
    });
    return new Float32Array(tris);
  }
  // the nearest hit of the line o + t·d (both ways) with the triangles, t in [-r, r]: the t of the hit nearest to t = 0 on the
  // front side (largest t ≤ r of those in front... ) — we want the first skin met coming from in front: the largest t
  function firstFromFront(T, ox, oy, oz, dx, dy, dz, r, rf = r) {
    let best = null;
    for (let i = 0; i < T.length; i += 9) {
      const ax = T[i], ay = T[i + 1], az = T[i + 2];
      const e1x = T[i + 3] - ax, e1y = T[i + 4] - ay, e1z = T[i + 5] - az, e2x = T[i + 6] - ax, e2y = T[i + 7] - ay, e2z = T[i + 8] - az;
      const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz;
      if (Math.abs(det) < 1e-12) continue;
      const inv = 1 / det, sx = ox - ax, sy = oy - ay, sz = oz - az, u = (sx * px + sy * py + sz * pz) * inv;
      if (u < 0 || u > 1) continue;
      const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, w = (dx * qx + dy * qy + dz * qz) * inv;
      if (w < 0 || u + w > 1) continue;
      const t = (e2x * qx + e2y * qy + e2z * qz) * inv;
      if (t < -r || t > rf) continue;
      if (best == null || t > best) best = t;
    }
    return best;
  }
  function parts(rig) {
    const out = [];
    (rig.j.eyes || []).forEach((e, i) => out.push({ name: 'eye' + i, g: e }));
    if (rig.mouth) out.push({ name: 'mouth', g: rig.mouth });
    return out;
  }
  function measure(rig, V3) {
    const T = skinTris(rig, V3), res = {};
    for (const { name, g } of parts(rig)) {
      g.updateWorldMatrix(true, true);
      // (the way the part faces: its own triangles' mean normal, area-weighted — an eye on the side of a snout faces sideways)
      const pts = [], f = new V3(), a = new V3(), b = new V3(), c = new V3();
      g.traverse((m) => { if (!m.isMesh) return; const P = m.geometry.attributes.position, v = new V3(); const i0 = pts.length / 3; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); pts.push(v.x, v.y, v.z); }
        for (let i = 0; i + 2 < P.count; i += 3) { a.fromArray(pts, (i0 + i) * 3); b.fromArray(pts, (i0 + i + 1) * 3); c.fromArray(pts, (i0 + i + 2) * 3); b.sub(a); c.sub(a); f.add(b.cross(c)); } });
      const fz = new V3(0, 0, 1).transformDirection(g.parent.matrixWorld);
      if (f.lengthSq() < 1e-12) f.copy(fz); f.normalize(); if (f.dot(fz) < 0) f.negate();
      // the skin near the part only (its box ± 6 cm)
      let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
      for (let i = 0; i < pts.length; i += 3) { x0 = Math.min(x0, pts[i]); x1 = Math.max(x1, pts[i]); y0 = Math.min(y0, pts[i + 1]); y1 = Math.max(y1, pts[i + 1]); z0 = Math.min(z0, pts[i + 2]); z1 = Math.max(z1, pts[i + 2]); }
      const pad = 0.06, near = [];
      for (let i = 0; i < T.length; i += 9) {
        const mx = Math.min(T[i], T[i + 3], T[i + 6]), Mx = Math.max(T[i], T[i + 3], T[i + 6]), my = Math.min(T[i + 1], T[i + 4], T[i + 7]), My = Math.max(T[i + 1], T[i + 4], T[i + 7]), mz = Math.min(T[i + 2], T[i + 5], T[i + 8]), Mz = Math.max(T[i + 2], T[i + 5], T[i + 8]);
        if (Mx < x0 - pad || mx > x1 + pad || My < y0 - pad || my > y1 + pad || Mz < z0 - pad || mz > z1 + pad) continue;
        for (let k = 0; k < 9; k++) near.push(T[i + k]);
      }
      const NT = new Float32Array(near);
      let hid = 0, sunk = 0, gap = Infinity, n = 0;
      for (let i = 0; i < pts.length; i += 3) {
        // the skin along the forward axis through the vertex, within 6 cm either way: the front-most crossing
        // (the skin it sits on: a crossing up to 1.5 cm in front of it counts — sunk; further in front is another feature
        //  over it by design, a trunk, a visor, a nose: not this)
        const t = firstFromFront(NT, pts[i], pts[i + 1], pts[i + 2], f.x, f.y, f.z, 0.06, 0.015);
        n++;
        if (t == null) { gap = Math.min(gap, 0.06); continue; }   // (no skin behind it within 6 cm: in the air)
        if (t > 0.0005) { hid++; sunk = Math.max(sunk, t); } else gap = Math.min(gap, -t);
      }
      res[name] = { hidden: +(hid / n).toFixed(3), sunk: +sunk.toFixed(4), gap: gap === Infinity ? null : +gap.toFixed(4), n };
    }
    return res;
  }
  // the poses: each sets the rig and steps it (deterministic: blinks and fidgets held off)
  function poses(rig, THREE, FACES) {
    const V3 = THREE.Vector3, out = {}, step = (s) => { for (let i = 0; i < Math.round(s * 60); i++) rig.update(1 / 60, 0); };
    rig.blinkT = 99; rig.fidgetT = 99;
    const take = (k) => { out[k] = measure(rig, V3); };
    rig.play('idle'); rig.setFace('neutral'); step(1); take('rest');
    for (const name of Object.keys(FACES)) { rig.setFace(name, 1, Infinity); step(1); take('face:' + name); }
    rig.setFace('neutral'); step(1);
    for (const [k, o, r] of [['mouth:wide', 1, 0], ['mouth:o', 1, 1], ['mouth:e', 1, -1], ['mouth:half', 0.5, 0]]) {
      for (let i = 0; i < 40; i++) { rig.speakMouth(o, r); rig.update(1 / 60, 0); }
      take(k);
      for (const name of ['pleased', 'concerned', 'annoyed']) { rig.setFace(name, 1, Infinity); for (let i = 0; i < 60; i++) { rig.speakMouth(o, r); rig.update(1 / 60, 0); } take(k + '+' + name); }
      rig.setFace('neutral'); step(1);
    }
    const head = rig.j.head;
    if (head) for (const [k, dx, dy] of [['gaze:left', 2, 0], ['gaze:right', -2, 0], ['gaze:up', 0, 1.5], ['gaze:down', 0, -1.5]]) {
      const p = new V3(dx, 0.05 + dy, 2).applyMatrix4(head.matrixWorld);
      rig.gazeAt = p; rig.gazeT = 9; step(0.6); take(k);
    }
    rig.gazeAt = null; step(0.5);
    for (const a of ['talk', 'listen']) { rig.play(a); let at = 0; for (const t of [0.4, 0.9, 1.7, 2.6]) { step(t - at); at = t; rig.speakMouth(0.8, 0); rig.update(1 / 60, 0); take(a + '@' + t); } }
    // the worst of each part over the poses
    const worst = {};
    for (const [pose, r] of Object.entries(out)) for (const [p, m] of Object.entries(r)) {
      const w = (worst[p] ||= { hidden: 0, hiddenAt: null, sunk: 0, gap: 0, gapAt: null, rest: out.rest[p] || null });
      if (m.hidden > w.hidden) { w.hidden = m.hidden; w.hiddenAt = pose; w.sunk = m.sunk; }
      if (m.gap != null && m.gap > w.gap) { w.gap = m.gap; w.gapAt = pose; }
    }
    return { worst, poses: out };
  }
  window.FA = { measure, poses };
})();
