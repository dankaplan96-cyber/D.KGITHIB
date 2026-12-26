// KESHBEACH-2412: what stands on the beach before the bar (keshbeach2412.js): the original's low green seats round the
// café's table, the palm against the bar's wall and the two rocks on the pier's ramp, all in the island's one batch; each solid, none stood on; and where an
// old save wakes whose ground is another now (the quay street, the flight, the café's old place). ?keshbeach=old: none
//   buildKeshBeach({ R, B, col, H, W, physics, palm })   desert.js, after every other palm (so the rest keep their kinds)
import { KB2412, KB_SEATS, KB_PALM, KB_TABLE, KB_ROCKS } from './keshbeach2412.js';
import { CAFE } from './desert1812/kesh.js';
import { cyl, pm } from './kit.js';
import { blendStones } from './desertblend2212.js';
import { ringRock, RING_TILE, RING_TINT } from './desertrim2112build.js';

// an old save on this ground as it was: the same spot if it is free and no rock stands there now, else the nearest free
// sand. A save made on this ground since stays; so does one from before 18.12, when the town stood here on a plain at
// 5 m: desert.js's older rules send it to the plaza
function saneSpot(R, P, at, ox, oz) {
  const x = at.x - ox, z = at.z - oz, fl = at.loadFloor;
  if (x < -95 || x > -61 || z < (x < -84 ? -14 : -8) || z > 12 || !Number.isFinite(fl) || fl > 4) return null;   // (x -84: the ramp with its two rocks)
  const stall = (wx, wz) => wx - ox > CAFE.x0 - 0.4 && wx - ox < CAFE.x1 + 0.4 && wz - oz > CAFE.z0 - 0.4 && wz - oz < CAFE.z1 + 0.4;   // (its room behind the counter has no way out)
  const free = (wx, wz, r) => { if (stall(wx, wz)) return false; const g = P.groundAt(wx, wz, 40); return g > 0.3 && !P.blockedAt(wx, wz, g, r) && !(R.rockWeight?.(wx, wz) > 0.3); };
  if (free(at.x, at.z, 0.3)) return Math.abs(fl - P.groundAt(at.x, at.z, 40)) > 0.5 ? { x: at.x, z: at.z, a: at.a } : null;
  for (let r = 0.5; r <= 14; r += 0.5) for (let k = 0; k < 16; k++) {
    const a = Math.PI + k * Math.PI / 8, wx = at.x + Math.sin(a) * r, wz = at.z + Math.cos(a) * r;   // (north first: the beach)
    if (wz - oz < 2 && free(wx, wz, 0.45)) return { x: wx, z: wz, a: at.a };
  }
  return null;
}

let rock = null;
export function buildKeshBeach({ R, B, col, H, W, physics, palm }) {
  if (!KB2412) return;
  const body = pm('#2f8a74', 0.75), top = pm('#46a88e', 0.75), solids = [];
  for (const [x, z] of KB_SEATS) {
    const y = H(x, z);
    B.add(cyl(0.27, 0.22, 0.42, 10), body, x, y + 0.15, z); B.add(cyl(0.25, 0.27, 0.06, 10), top, x, y + 0.39, z);
    col({ type: 'cyl', x, z, r: 0.27, top: y + 0.42, noStand: true, seeThrough: true, block: true }); solids.push({ x, z, hw: 0.27, hd: 0.27 });   // (block: lower than a step, and still an obstacle: FEET-66B)
  }
  palm(...KB_PALM);
  // the two stones on the old pier's ramp: the harbour ring's rock, darker toward the sand
  const stones = blendStones(KB_ROCKS.map((r) => r.stone), H, RING_TILE, RING_TINT);
  if (stones) {
    const p = stones.attributes.position, c = stones.attributes.color;
    for (let i = 0; i < p.count; i++) { const t = Math.max(0, Math.min(1, (p.getY(i) - H(p.getX(i), p.getZ(i))) / 0.45)), k = 0.8 + 0.2 * t * (2 - t); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); }
    // (a material of its own on the same picture: the ring's one mesh is taken apart for its light versions by its material, desertblend2212.js blendFar)
    if (!rock) { rock = ringRock().clone(); rock.name = 'kbRock'; }
    stones.userData.rock = true; B.add(stones, rock);
    for (const { x, z, r } of KB_ROCKS) { let top = H(x, z); for (let i = 0; i < p.count; i++) if (Math.hypot(p.getX(i) - x, p.getZ(i) - z) < r + 0.2) top = Math.max(top, p.getY(i)); col({ type: 'cyl', x, z, r, top, seeThrough: true, block: true }); }
  }
  R.keshbeach = { solids, stones: stones && Array.from(stones.attributes.position.array), table: W(KB_TABLE.x, KB_TABLE.z) };
  const { x: ox, z: oz } = R.group.position, s0 = R.saneSpot;
  R.saneSpot = (at) => saneSpot(R, physics, at, ox, oz) || s0(at);   // (Game.applySave)
}
