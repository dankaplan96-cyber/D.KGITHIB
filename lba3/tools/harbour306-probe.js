// WALL-306 probe (a function's source, for tools/harbour306-shots.mjs PROBE_FILE): 1, how far the terrain's bank before
// each of the harbour platform's sea walls stands out in front of the wall's battered face (as wallRun draws it on the
// line), mid-run and at the ends; 2, what a ray from the bay toward the south face (z 44) hits first; 3, the harbour's
// colliders, counted and hashed (the same in the old and the new build: a visual fix only).
async () => {
  const THREE = await import('three');
  const I = await import('/src/game/island.js');
  const P = I.HARBOUR_PLAT, d = I.SHIFT.harbour, QX = I.HARBOUR.quayX - d.x, QR = I.QUAY_R;
  const T = game.physics.terrain, qx1 = QX + 13, z1 = 7, QH = 1.8, WATER = -0.2;
  const runs = [
    ['quay S (z 54)', QX + QR, z1, qx1, z1, QH],
    ['quay E (x -107)', qx1, z1, qx1, P.zS - d.z, QH],
    ['platform S (z 44)', qx1, P.zS - d.z, P.x1 - d.x, P.zS - d.z, P.h],
    ['platform E (x -91.3)', P.x1 - d.x, P.zS - d.z, P.x1 - d.x, P.zSE - d.z, P.h],
    ['house ground S (z 51)', P.x1 - d.x, P.zSE - d.z, P.x2 - d.x, P.zSE - d.z, P.h],
  ];
  const banks = [];
  for (const [name, ax0, az0, bx0, bz0, top] of runs) {
    const ax = ax0 + d.x, az = az0 + d.z, bx = bx0 + d.x, bz = bz0 + d.z;
    const len = Math.hypot(bx - ax, bz - az), ry = Math.atan2(bx - ax, bz - az), nx = Math.cos(ry), nz = -Math.sin(ry);   // (n: toward the land)
    const wt = top - 0.18, face = (y) => -0.2 + 0.38 * (y + 3.6) / (wt + 3.6);   // (wallRun's face: its distance in from the line at height y)
    const part = (u0, u1) => {   // (u: metres along the run; mid leaves 1.5 m at each end, where other shores and faces meet)
      let upTo = null, need = 0;
      for (let s = u0; s <= u1 + 1e-6; s += 0.25) {
        const px = ax + (bx - ax) * s / len, pz = az + (bz - az) * s / len;
        for (let y = WATER; y <= wt + 1e-6; y += 0.05) {
          const uw = face(y);
          if (T.heightAt(px + nx * (uw - 0.01), pz + nz * (uw - 0.01)) <= y) continue;
          upTo = Math.max(upTo ?? -9, y);
          let u = uw; while (u > -1 && T.heightAt(px + nx * u, pz + nz * u) > y) u -= 0.005;
          need = Math.max(need, uw - u);
        }
      }
      return { bankOverFaceUpTo: upTo == null ? 'none' : +upTo.toFixed(2), needOut: +need.toFixed(3) };
    };
    banks.push({ name, from: [+ax.toFixed(2), +az.toFixed(2)], to: [+bx.toFixed(2), +bz.toFixed(2)], mid: part(1.5, len - 1.5), ends: [part(0, 1.5), part(len - 1.5, len)] });
  }
  const rc = new THREE.Raycaster(); rc.camera = game.camera;
  const rays = [];
  for (const x of [-106.9, -106.5, -103, -100, -95, -92, -91.5]) for (const y of [0.0, 0.6, 1.2, 2.0]) {
    rc.set(new THREE.Vector3(x, y, 49), new THREE.Vector3(0, 0, -1));
    const h = rc.intersectObject(game.scene, true).find((q) => q.object.visible && q.object.isMesh && !q.object.material?.transparent);
    rays.push([x, y, h ? (h.object.name || h.object.parent?.name || '?') : 'none', h ? +h.point.z.toFixed(3) : null]);
  }
  for (const z of [44.2, 44.35, 44.5, 44.6]) for (const y of [0.0, 0.8, 1.5]) {   // (toward the west corner's piece from the east)
    rc.set(new THREE.Vector3(-103, y, z), new THREE.Vector3(-1, 0, 0));
    const h = rc.intersectObject(game.scene, true).find((q) => q.object.visible && q.object.isMesh && !q.object.material?.transparent);
    rays.push(['x→west', z, y, h ? (h.object.name || h.object.parent?.name || '?') : 'none', h ? +h.point.x.toFixed(3) : null]);
  }
  const cols = game.physics.colliders.filter((q) => q.x > -125 && q.x < -75 && q.z > 30 && q.z < 62)
    .map((q) => [q.type, q.x, q.z, q.hw, q.hd, q.r, q.rot, q.top, q.bottom, !!q.seeThrough, !!q.noStand, !!q.harbourRail, !!q.lipGuard, !!q.fence305].map((v) => (typeof v === 'number' ? +v.toFixed(4) : v)).join(','))
    .sort();
  let hash = 0; for (const c of cols.join('|')) hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
  return { banks, rays, colliders: { n: cols.length, hash } };
}
