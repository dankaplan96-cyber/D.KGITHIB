// DESERTEDGE-2112 (registry row 415; docs/lba-maturity/DESERTEDGE-2112.md): the old Esmer base's round door on Bald
// Mountain. Its way out faces the landing's outer edge, and the rope there was only drawn: holding Up out of the door
// walked him under it, a 7 m fall. The drawn rope stops him now, along the whole climb (the owner, 22.12): between its own
// posts, from post 1 to post 13. Nothing new is drawn. The path is open at both ends: at the foot the first span (posts
// 0-1), where the sand beside it is as high as the path and people walk on; at the top the last one (posts 13-14): the
// top's concrete lies across the path's end there, too high to step onto before the last post, and the way up onto it
// goes round its corner, outside the rope. Closed, that span cut the top off from the climb. (Since DESERTLAST-2112 its
// two posts stand outside that way, and it is closed too.)
// `?desertedge2112=old`: as before. Read once, at load.
import { DLT2112 } from './desertlast2112.js';
export const DESERTEDGE2112 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desertedge2112') !== 'old'; } catch { return true; } })();

// the climb's posts (esmer202.js, 0…14) between which the rope stops him
// (DESERTLAST-2112: the last span too, its posts moved outside the way up onto the top)
export const ROPE_POSTS = [1, DLT2112.rope ? 15 : 13];
const HERO_R = 0.45;

// posts: the climb's rope posts [x, y, z, the path's height beside it], in the island's frame; col, W: desert.js's; centre: the mesa's middle
export function climbRope({ R, col, W, posts, centre }) {
  if (!DESERTEDGE2112) return null;
  const runs = [];
  for (let i = ROPE_POSTS[0]; i < ROPE_POSTS[1]; i++) {
    const [ax, ay, az, ap] = posts[i], [bx, by, bz, bp] = posts[i + 1], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
    // (the rope's own line, 0.9 m over the posts' feet; from under the path up, so nobody goes under it; the ball flies on)
    const c = col({ type: 'box', x: (ax + bx) / 2, z: (az + bz) / 2, hw: L / 2, hd: 0.06, rot: -Math.atan2(dz, dx), top: Math.max(ay, by, ap, bp) + 0.95, bottom: Math.min(ay, by) - 0.5, noStand: true, seeThrough: true, noBall: true });
    runs.push({ c, ax, az, dx, dz, L, ap, bp });
  }
  // a save made on the rope's line or just outside it, up at the path: in on the path beside where it stood
  const s0 = R.saneSpot;
  R.saneSpot = (at) => {
    const o = W(0, 0), x = at.x - o.x, z = at.z - o.z;
    for (const { ax, az, dx, dz, L, ap, bp } of runs) {
      const t = ((x - ax) * dx + (z - az) * dz) / (L * L); if (t < 0 || t > 1) continue;
      if (Number.isFinite(at.loadFloor) && at.loadFloor < ap + (bp - ap) * t - 2) continue;   // (the saved floor: a save on the sand below keeps its spot)
      const px = ax + dx * t, pz = az + dz * t, ix = centre.x - px, iz = centre.z - pz, il = Math.hypot(ix, iz);
      const inward = ((x - px) * ix + (z - pz) * iz) / il;   // (metres inside the rope; negative outside)
      if (inward < HERO_R + 0.06 && inward > -1.2) return { ...W(px + (ix / il) * 0.75, pz + (iz / il) * 0.75), a: at.a };
    }
    return s0 ? s0(at) : null;
  };
  return runs.map((r) => r.c);
}
