// DESERTEDGE-2112 (registry row 415; docs/lba-maturity/DESERTEDGE-2112.md): the old Esmer base's round door on Bald
// Mountain. Its way out faces the landing's outer edge, and the rope there was only drawn: holding Up out of the door
// walked him under it, a 7 m fall. The drawn rope on the landing, between its own four posts, stops him now. Nothing new
// is drawn; the path stays open both ways, and the rope along the rest of it is as before.
// `?desertedge2112=old`: as before. Read once, at load.
export const DESERTEDGE2112 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desertedge2112') !== 'old'; } catch { return true; } })();

// the climb's posts (esmer202.js, 0…14) between which the rope runs along the landing (EB.climb: u 0.55…0.69)
export const LANDING_POSTS = [7, 10];
const HERO_R = 0.45;

// posts: the climb's rope posts [x, y, z], in the island's frame; col, W: desert.js's; centre: the mesa's middle
export function landingRope({ R, col, W, posts, centre }) {
  if (!DESERTEDGE2112) return null;
  const runs = [];
  for (let i = LANDING_POSTS[0]; i < LANDING_POSTS[1]; i++) {
    const [ax, ay, az] = posts[i], [bx, by, bz] = posts[i + 1], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
    // (the rope's own line, 0.9 m over the posts' feet; from under the landing up, so nobody goes under it; the ball flies on)
    const c = col({ type: 'box', x: (ax + bx) / 2, z: (az + bz) / 2, hw: L / 2, hd: 0.06, rot: -Math.atan2(dz, dx), top: Math.max(ay, by, 7) + 0.95, bottom: Math.min(ay, by) - 0.5, noStand: true, seeThrough: true, noBall: true });
    runs.push({ c, ax, az, dx, dz, L });
  }
  // a save made on the rope's line or just outside it, up here: in on the landing beside where it stood
  const s0 = R.saneSpot;
  R.saneSpot = (at) => {
    if (!Number.isFinite(at.loadFloor) || at.loadFloor > 5) {   // (the saved floor; a save on the sand below keeps its spot)
      const o = W(0, 0), x = at.x - o.x, z = at.z - o.z;
      for (const { ax, az, dx, dz, L } of runs) {
        const t = ((x - ax) * dx + (z - az) * dz) / (L * L); if (t < 0 || t > 1) continue;
        const px = ax + dx * t, pz = az + dz * t, ix = centre.x - px, iz = centre.z - pz, il = Math.hypot(ix, iz);
        const inward = ((x - px) * ix + (z - pz) * iz) / il;   // (metres inside the rope; negative outside)
        if (inward < HERO_R + 0.06 && inward > -1.2) return { ...W(px + (ix / il) * 0.75, pz + (iz / il) * 0.75), a: at.a };
      }
    }
    return s0 ? s0(at) : null;
  };
  return runs.map((r) => r.c);
}
