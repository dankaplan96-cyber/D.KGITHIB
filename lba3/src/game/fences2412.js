// FENCES-2412 (docs/lba-maturity/FENCES-2412.md; the owner, 24.12: "do the fences reach the end and join as they
// should?", then "yes" to mending all the places found): a fence is one run on one line, its ends on something.
// One switch for the lot, on by default; ?fences2412=old: as before.
export const FENCES = typeof location === 'undefined' || !/[?&]fences2412=old\b/.test(location.search);

// ---------------------------------------------------------------- Zeelich's isles (zislands.js), island-local metres
// lengths that lead nowhere, left out [body, x, z]: Otringal's three rails standing out across the garden, Knartas's one panel past
// the flags' fence, the Platform's one panel in the grass
const OUT = {
  otringal: [[131, -7.7, 38.95], [127, -7.7, 41.52], [124, -7.7, 48.16]], knartas: [[44, 20.55, -15.84]], platform: [[105, 41.52, 33.39]],
};
// laid anew [body, x, z, new x, new z, new length, its foot's level]: the Platform's fence round the company's tower: its sides each
// on one line (the first two lengths stood 0.43 m in from the rest), its front carried to the corners; the way to the door in its
// middle stays. The paving drops 0.5 m at the east corner: the rails keep near one level, the posts go down to it (deep)
const LAID = { platform: [[22, 21.48, -40.02, 21.05, -40.59, 4.48, 4.93], [22, 21.48, -36.38, 21.05, -36.38, 3.34, 4.93], [22, 32.34, -40.02, 32.77, -40.59, 4.48, 4.86], [22, 32.34, -36.38, 32.77, -36.38, 3.34, 4.93],
  [22, 25.04, -42.83, 23.72, -42.83, 5.34, 4.93], [22, 28.9, -42.83, 30.0, -42.83, 5.54, 4.86]] };
// how wide a gap in a line is closed: 0.6 m, but the garden's rail (Otringal, 116 and 117) goes on behind its bushes; a gap a
// person walks through stays. How far a corner's two ends are carried to meet: 0.6 m, Knartas's quay 1.0
const GAP = { otringal: { 116: 1.55, 117: 1.55 } }, CORNER = { knartas: { 1: 1.0 } };
export function joinFences(name, decor) {
  if (!FENCES) return null;
  const near = (o, q) => o.shape === 'fence' && o.body === q[0] && Math.hypot(o.x - q[1], o.z - q[2]) < 0.15;
  for (const o of decor) {
    if (OUT[name]?.some((q) => near(o, q))) { o.shape = 'skip'; o.solid = false; continue; }
    const l = LAID[name]?.find((q) => near(o, q)); if (l) { const al = o.sx > o.sz; o.x = l[3]; o.z = l[4]; if (al) o.sx = l[5]; else o.sz = l[5]; o.fenceY = l[6]; }
  }
  const F = decor.filter((o) => o.shape === 'fence').map((o) => { const al = o.sx > o.sz, c = al ? o.x : o.z, h = (al ? o.sx : o.sz) / 2; return { o, al, v: al ? o.z : o.x, e: [c - h, c + h] }; });
  let n = 0;
  for (const a of F) for (const b of F) {
    if (a === b || Math.abs(a.o.y - b.o.y) > 0.3) continue;
    if (a.al === b.al) {   // (one line: a's far end to b's near one)
      const g = b.e[0] - a.e[1], most = Math.min(GAP[name]?.[a.o.body] ?? 0.6, GAP[name]?.[b.o.body] ?? 0.6);
      if (Math.abs(a.v - b.v) < 0.15 && g > 0.02 && g <= most) { a.e[1] = b.e[0] = (a.e[1] + b.e[0]) / 2; n++; }
    } else if (a.al) {   // (a corner: each carried to the other's line)
      const m = Math.min(CORNER[name]?.[a.o.body] ?? 0.6, CORNER[name]?.[b.o.body] ?? 0.6);
      for (const i of [0, 1]) for (const j of [0, 1]) {
        const da = (b.v - a.e[i]) * (i ? 1 : -1), db = (a.v - b.e[j]) * (j ? 1 : -1);
        if (da < -0.05 || db < -0.05 || da > m || db > m || (da < 0.02 && db < 0.02)) continue;
        a.e[i] = b.v; b.e[j] = a.v; n++;
      }
    }
  }
  for (const { o, al, e } of F) { const c = (e[0] + e[1]) / 2, l = e[1] - e[0]; if (al) { o.x = c; o.sx = l; } else { o.z = c; o.sz = l; } }
  return n;
}
// a post of these stands there already (else it is noted)
export function sharedWood(posts, x, y, z) {
  if (posts.some((p) => Math.hypot(p[0] - x, p[2] - z) < 0.08 && Math.abs(p[1] - y) < 0.3)) return true;
  posts.push([x, y, z]); return false;
}
