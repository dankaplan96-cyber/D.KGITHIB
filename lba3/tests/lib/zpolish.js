// ZPOLISH helpers, installed in the page (window.ZP) by tests/zpolish*.mjs. Automated runtime only.
(() => {
  const G = () => window.game;
  const R2 = (v) => Math.round(v * 100) / 100;
  const ZP = (window.ZP = {
    Z: () => G().regions.built('zeelich'),
    L: () => G().regions.built('zeelich')?.lift,
    // every collider whose footprint is within r of (x, z), with what it is
    cols(x, z, r = 2) {
      return G().physics.colliders.filter((c) => c.enabled !== false && Math.hypot((c.x ?? 0) - x, (c.z ?? 0) - z) < r + Math.max(c.hw || 0, c.hd || 0, c.r || 0))
        .map((c) => ({ type: c.type, x: R2(c.x), z: R2(c.z), hw: R2(c.hw ?? c.r), hd: R2(c.hd ?? c.r), rot: R2(c.rot || 0), top: R2(c.top), bottom: c.bottom != null ? R2(c.bottom) : null, flags: ['noStand', 'seeThrough', 'stair', 'camOnly', 'walkOnly'].filter((k) => c[k]).join(',') }));
    },
    // what the story offers within reach of where he stands
    offers(r = 3) {
      const h = G().hero.pos, out = [];
      G().story.interactables((d, max, o) => { if (d < Math.max(max, r)) out.push({ kind: o.kind, d: R2(d), max }); }, (x, z) => Math.hypot(x - h.x, z - h.z));
      return out.sort((a, b) => a.d - b.d);
    },
    deck() {
      const L = ZP.L(); if (!L) return null; const ph = G().physics;
      return { deckY: R2(L.deckY), low: R2(L.low), half: R2(L.half), top: R2(L.top), y0: R2(L.y0), moving: !!L.moving, state: L.state,
        groundOnDeck: R2(ph.groundAt(L.deck.x, L.deck.z, L.deckY + 0.5)), groundUnder: R2(ph.groundAt(L.deck.x, L.deck.z, L.y0 + 0.3)),
        joint: R2(ph.groundAt(L.joint.x, L.joint.z, L.top + 0.5)), lane: R2(ph.groundAt(L.lane.x, L.lane.z, L.y0 + 0.5)) };
    },
    hero() { const h = G().hero; return { room: G().room?.id, x: R2(h.pos.x), y: R2(h.pos.y), z: R2(h.pos.z), a: R2(h.angle), ground: R2(G().physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.5)), state: G().state }; },
  });
})();
// ZP.blockers(roomId): colliders of an outdoor area (inside its bounds) with no drawn triangle crossing their volume
// (grown by 0.2 m): every drawn triangle of the area put once into a 2 m grid, then each collider's turned box tested
// against the triangles in its cells (triangle-box SAT). A suspicion list, each looked at before anything changes.
window.ZP.blockers = async (roomId, { minH = 0.3, grow = 0.2 } = {}) => {
  const THREE = await import('three');
  const G = window.game, R = G.regions.built(roomId); if (!R) return { err: 'not built' };
  const grp = R.group; grp.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(grp);
  const meshes = [];
  const shown = (o) => { let p = o; while (p) { if (p.visible === false) return false; p = p.parent; } return true; };
  G.scene.updateMatrixWorld(true);
  G.scene.traverse((o) => { if (!(o.isMesh || o.isInstancedMesh) || !o.geometry?.attributes?.position) return; if (o.material?.opacity === 0 || o.material?.colorWrite === false) return; if (!shown(o) && !o.userData?.keep) return; o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); if (bb.intersectsBox(b)) meshes.push(o); });
  const CELL = 2, grid = new Map(), tris = [];
  const key = (ix, iz) => ix * 100003 + iz;
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], m4 = new THREE.Matrix4(), mi = new THREE.Matrix4();
  for (const o of meshes) {
    const pos = o.geometry.attributes.position, idx = o.geometry.index, n = idx ? idx.count : pos.count;
    const inst = o.isInstancedMesh ? o.count : 1;
    for (let k = 0; k < inst; k++) {
      if (o.isInstancedMesh) { o.getMatrixAt(k, mi); m4.multiplyMatrices(o.matrixWorld, mi); } else m4.copy(o.matrixWorld);
      for (let t = 0; t + 2 < n; t += 3) {
        for (let j = 0; j < 3; j++) v[j].fromBufferAttribute(pos, idx ? idx.getX(t + j) : t + j).applyMatrix4(m4);
        const T = new Float32Array([v[0].x, v[0].y, v[0].z, v[1].x, v[1].y, v[1].z, v[2].x, v[2].y, v[2].z]);
        const id = tris.push(T) - 1;
        const x0 = Math.floor(Math.min(T[0], T[3], T[6]) / CELL), x1 = Math.floor(Math.max(T[0], T[3], T[6]) / CELL);
        const z0 = Math.floor(Math.min(T[2], T[5], T[8]) / CELL), z1 = Math.floor(Math.max(T[2], T[5], T[8]) / CELL);
        if ((x1 - x0 + 1) * (z1 - z0 + 1) > 400) continue;   // (the sea and the sky: no wall)
        for (let ix = x0; ix <= x1; ix++) for (let iz = z0; iz <= z1; iz++) { const kk = key(ix, iz); let a = grid.get(kk); if (!a) grid.set(kk, (a = [])); a.push(id); }
      }
    }
  }
  // triangle vs axis-aligned box at the origin with half sizes h (Akenine-Möller SAT)
  const triBox = (p, h) => {
    const e = [[p[3] - p[0], p[4] - p[1], p[5] - p[2]], [p[6] - p[3], p[7] - p[4], p[8] - p[5]], [p[0] - p[6], p[1] - p[7], p[2] - p[8]]];
    const V = [[p[0], p[1], p[2]], [p[3], p[4], p[5]], [p[6], p[7], p[8]]];
    for (let a = 0; a < 3; a++) { const mn = Math.min(V[0][a], V[1][a], V[2][a]), mx = Math.max(V[0][a], V[1][a], V[2][a]); if (mn > h[a] || mx < -h[a]) return false; }
    const nrm = [e[0][1] * e[1][2] - e[0][2] * e[1][1], e[0][2] * e[1][0] - e[0][0] * e[1][2], e[0][0] * e[1][1] - e[0][1] * e[1][0]];
    const d = nrm[0] * V[0][0] + nrm[1] * V[0][1] + nrm[2] * V[0][2], r = h[0] * Math.abs(nrm[0]) + h[1] * Math.abs(nrm[1]) + h[2] * Math.abs(nrm[2]);
    if (Math.abs(d) > r) return false;
    for (let i = 0; i < 3; i++) for (let a = 0; a < 3; a++) {
      const ax = [0, 0, 0]; const u = [0, 0, 0]; u[a] = 1; const ed = e[i];
      ax[0] = u[1] * ed[2] - u[2] * ed[1]; ax[1] = u[2] * ed[0] - u[0] * ed[2]; ax[2] = u[0] * ed[1] - u[1] * ed[0];
      const pr = V.map((q) => q[0] * ax[0] + q[1] * ax[1] + q[2] * ax[2]); const rr = h[0] * Math.abs(ax[0]) + h[1] * Math.abs(ax[1]) + h[2] * Math.abs(ax[2]);
      if (Math.min(...pr) > rr || Math.max(...pr) < -rr) return false;
    }
    return true;
  };
  const ph = G.physics, out = []; let tested = 0;
  for (const c of ph.colliders) {
    if (c.enabled === false || c.camOnly || c.fill || c.tread) continue;
    if (c.x < b.min.x - 1 || c.x > b.max.x + 1 || c.z < b.min.z - 1 || c.z > b.max.z + 1) continue;
    const g0 = ph.groundAt(c.x, c.z, (c.bottom > -40 ? c.bottom : c.top) + 0.05);
    const lo = Math.max(c.bottom ?? -50, Number.isFinite(g0) ? g0 : c.top - 2), hi = c.top;
    if (hi - lo < minH) continue;
    tested++;
    const hw = (c.type === 'box' ? c.hw : c.r) + grow, hd = (c.type === 'box' ? c.hd : c.r) + grow, cs = c.type === 'box' ? c.cos : 1, sn = c.type === 'box' ? c.sin : 0;
    const cy = (lo + hi) / 2, h = [hw, (hi - lo) / 2 + grow, hd];
    const bnd = Math.hypot(hw, hd), x0 = Math.floor((c.x - bnd) / CELL), x1 = Math.floor((c.x + bnd) / CELL), z0 = Math.floor((c.z - bnd) / CELL), z1 = Math.floor((c.z + bnd) / CELL);
    const seen = new Set(); let hit = false;
    for (let ix = x0; ix <= x1 && !hit; ix++) for (let iz = z0; iz <= z1 && !hit; iz++) for (const id of grid.get(key(ix, iz)) || []) {
      if (seen.has(id)) continue; seen.add(id); const T = tris[id], p = new Array(9);
      for (let j = 0; j < 3; j++) { const dx = T[j * 3] - c.x, dz = T[j * 3 + 2] - c.z; p[j * 3] = dx * cs - dz * sn; p[j * 3 + 1] = T[j * 3 + 1] - cy; p[j * 3 + 2] = dx * sn + dz * cs; }
      if (triBox(p, h)) { hit = true; break; }
    }
    if (!hit) out.push({ type: c.type, x: +c.x.toFixed(2), z: +c.z.toFixed(2), hw: +(hw - grow).toFixed(2), hd: +(hd - grow).toFixed(2), rot: +(c.rot || 0).toFixed(2), lo: +lo.toFixed(2), top: +hi.toFixed(2), local: [+(c.x - grp.position.x).toFixed(2), +(c.z - grp.position.z).toFixed(2)], flags: ['noStand', 'seeThrough', 'stair', 'block', 'brink', 'walkOnly'].filter((k) => c[k]).join(',') });
  }
  return { meshes: meshes.length, tris: tris.length, tested, blind: out };
};
