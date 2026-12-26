// BEARDS-2412 (row 541, the owner, 24.12: "his beard doesn't look good, go over everyone's beards and moustaches"; `?beards=old`:
// as before). A step on a model as loaded (characters.js round2312, the last one): the hair on a face is laid anew, as one body that
// grows out of the cheeks and the chin and falls in a few broad locks, in triangles the model has. No triangle, bone, material,
// draw call or byte more, on any preset; colours as they are; Twinsen and Zoé have none of it.
import { lerp, line, smooth, num, ink, list, over, cast, sheet, lay, aoKey, SEEK, seats } from './hairkit2412.js';
import { moustache2412, lipCast, lipOf, outlined2412 } from './moustache2412.js';
const Q = typeof location === 'undefined' ? '' : (/[?&]beards=([^&#]*)/.exec(location.search || '') || [])[1] || '';
export const BEARDS2412 = { on: !/(^|,)old(,|$)/.test(Q), ms: 0 };
if (typeof window !== 'undefined') window.__beards2412 = BEARDS2412;

// where each beard's edge (then Ker'aooc's moustache and mouth) lies on the face: hairkit2412.js seats
export const SEAT = { keraooc: [3564,3495,3465,3416,3240,3251,3289,3174,3028,3899,3899,3899,3899,3899,3899,3899,3931,3931,3931,3931,3931,3931,3931,3864,3864,3864,3864,3864,3864,3864,3671,3671,3671,3671,3671,3671,3671,3288,3288,3288,3288,3288,3288,3288,2990,2990,2990,2990,2990,2990,3045,3507,3507,3507,3507,3507,3507,3507,3959,3820,3940,3721,3899,3560,3827,3454,3739,3388,3663,3323,3596,3259,3471,3278], bersimon: [1815,1726,1367,1238,1038,1041,1147,1094], magus: [1815,1762,1648,1356,1117,1023,1028,1154,1094], joe: [1249,1245,1381,1418,1613,1591,1608] };

// ---- Ker'aooc: a tube and a cone (80 triangles) stood before his face, open on top, with a step between them. One long pointed beard
// with a round body now, from under the lower lip and up beside the mouth, five locks to one tip, and a moustache in two halves
// over the lip, its ends in the beard's sides. What it needs over the 80 comes from triangles of his nobody ever sees: the inside of
// the lids and eyes, and the robe under the hood (none of them in 420 views from all round, over seven poses).
// (the triangles of each beard as loaded: how many the model has, the first one of the beard, how many; then the first of a wizard's robe edge)
const HAIR = { keraooc: [5340, 3436, 80], bersimon: [3384, 2060, 544, 3360], magus: [3388, 2060, 544, 3360], joe: [2448, 1316, 168] };
export const SPARE = { keraooc: '3516-3527,3530,3532-3549,3558,3560-3569,3586,3588-3593,3612-3617,3636-3639,3641,3660-3663,3676-3679,3684-3696,3698-3715,3724,3726-3735,3750-3755,3774-3779,3798-3803,3822,3824-3827,3844-3847,2860-2865,2882-2889,2906-2913,2920-2921,2923,2930-2937,2939,2942-2968,2980,2982-2985,2990,3132,3134-3139,3158-3165,3180,3182-3189,3200-3201,3203,3206-3213,3222-3248,3252,3254-3257,3270,3018-3021,3034-3037,3048-3053,3055,3064-3071,3078-3081,3298-3301,3314-3317,3319,3330-3335,3344-3351,3358-3361,1742-1757,1759-1783,1785,1896-1919,2202-2219' };

// the body of a beard: from its edge on the face (`edge(s)`, s from the middle 0 to the side 1: [side, height, forward]) down to its tip
// or its blunt end (`end`), by its half width and how far forward its sides and its front lie at a height (`w`, `side`, `front`); the
// locks: where the furrows lie (`at`, `kind` 0 in one, 1 on a lock), which lock a place is of, how far down each reaches (`ends`)
function fall(M, o) {
  const pair = o.at.map((s, i) => [s, o.kind[i], o.lock[i]]), col = [...pair.map(([s, k, l]) => [-s, k, l]).reverse().slice(0, -1), ...pair], at = o.swell ?? 0.25, E = new Map(o.at.map((a) => [a, o.edge(a)]));
  const R = o.rows.map((t) => col.map(([s, k, l]) => {
    const a = Math.abs(s), sg = Math.sign(s), [x, y0, z0] = E.get(a), x0 = sg * x, phi = a * 1.62, y = lerp(lerp(y0, o.end, t), lerp(o.top, o.end, t), smooth(0, 0.6, t)), yy = Math.min(o.top, y);
    const deep = smooth(0.02, 0.4, t), out = l === 0 ? 1 : 1 - (o.step ?? 0.17) * smooth(o.ends[l] + 0.05, o.ends[l] - 0.05, y), W = o.w(yy), zs = o.side(yy), zf = o.front(yy), cut = (1 - (1 - k) * o.deep * deep) * out;
    const bx = sg * Math.sin(phi) * W * cut, bz = zs + (zf - zs) * Math.cos(phi) * cut, g = t >= at ? 1 : 1 - (1 - t / at) ** 2.4;   // (round at the top: it swells out of the skin)
    return [lerp(x0, bx, g) + (o.sway ?? 0.014) * Math.sin((o.top - 0.02 - y) * 9) * deep, y + (o.rag ?? 0) * (1 - k) * smooth(0.8, 1, t), lerp(z0, bz, g), 1 - 0.42 * (1 - k) * deep - (t === 0 ? 0.25 : 0)];
  }));
  sheet(M, R); M.front = M.f.length;
  // (its back: from edge to edge, close to the front's sides, seen from below only)
  sheet(M, R.map((r) => { const a = r[r.length - 1], b = r[0], m = [0, (a[1] + b[1]) / 2, Math.min(a[2], b[2]) - 0.004, 0.6]; return [a, m, b]; }));
}
const FIVE = { at: [0, 0.13, 0.2, 0.27, 0.44, 0.52, 0.6, 0.82, 1], kind: [1, 0.86, 0, 0.86, 1, 0, 0.86, 1, 0.4], lock: [0, 0, 0, 1, 1, 1, 2, 2, 2] };

function longBeard(seat, F, FS, FR) {
  const M = { v: [], f: [] };
  // the upper edge, from the chin under the lower lip and up beside the mouth
  const ex = line([[0, 0], [0.2, 0.06], [0.44, 0.128], [0.6, 0.167], [0.82, 0.208], [1, 0.24]]), ey = line([[0, 0.834], [0.2, 0.829], [0.44, 0.829], [0.6, 0.853], [0.82, 0.888], [1, 0.905]]);
  fall(M, { ...FIVE, top: 0.82, end: 0.25, ends: [0.25, 0.375, 0.53], deep: 0.25, rows: [0, 0.05, 0.13, 0.25, 0.4, 0.54, 0.66, 0.79, 0.9, 1],
    edge: (a) => { const x = ex(a), y = ey(a); return [x, y, seat(() => Math.max(FS(x, y) - 0.003, FR(x, y) + 0.01))]; },
    w: line([[0.25, 0.004], [0.32, 0.05], [0.42, 0.104], [0.52, 0.15], [0.62, 0.188], [0.72, 0.215], [0.82, 0.232]]),
    side: line([[0.25, 0.405], [0.32, 0.38], [0.42, 0.342], [0.52, 0.31], [0.62, 0.286], [0.72, 0.272], [0.82, 0.27]]),
    front: line([[0.25, 0.413], [0.32, 0.427], [0.42, 0.449], [0.52, 0.468], [0.62, 0.477], [0.72, 0.468], [0.82, 0.42]]) });
  const FB = SEEK.on && over({ pos: M.f.flatMap((f) => f.flatMap((i) => M.v[i].slice(0, 3))) }, Array.from({ length: M.front }, (_, i) => i));
  // the moustache: two halves parted under the nose, thick beside it, over the lip and thinner to the mouth's corner, its end in the beard's side; three locks
  const lip = []; for (const sg of [1, -1]) {   // (one side worked out, the other the same)
    let n = 0; const cx = line([[0, 0.034], [0.15, 0.07], [0.36, 0.116], [0.55, 0.162], [0.72, 0.21], [0.87, 0.226], [1, 0.192]]), cy = line([[0, 0.9], [0.16, 0.922], [0.36, 0.923], [0.55, 0.919], [0.72, 0.905], [0.87, 0.862], [1, 0.765]]), h = line([[0, 0.022], [0.16, 0.043], [0.36, 0.043], [0.55, 0.034], [0.72, 0.03], [0.87, 0.028], [1, 0.005]]), R2 = [];
    for (const t of [0, 0.15, 0.34, 0.54, 0.72, 0.87, 1]) { const e = 0.03, x = cx(t), y = cy(t), dx = cx(Math.min(1, t + e)) - cx(Math.max(0, t - e)), dy = cy(Math.min(1, t + e)) - cy(Math.max(0, t - e)), l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, r = [];
      const thick = Math.min(0.042, h(t) * 1.15) * line([[0, 0], [0.15, 0.96], [0.36, 1], [0.6, 0.95], [0.87, 0.6], [1, 0.1]])(t), lift = 0.006 * smooth(0.5, 0.75, t) * smooth(1, 0.85, t), split = smooth(0.12, 0.4, t) * smooth(1, 0.72, t), slant = 0.4 * smooth(0.4, 0.15, t);   // (its inner edge goes along the nose's side)
      for (const [u, v, f] of [[1, -0.35, 0.8], [0.66, 0.8, 1], [0.32, 0.6, 0.62], [0, 1, 1], [-0.34, 0.64, 0.62], [-0.66, 0.78, 0.95], [-1, -0.35, 0.6]]) { const full = 1 - 0.3 * u * u, py = y + ny * u * h(t), px = x + nx * u * h(t) + slant * (py - y), z = lip[n] ??= seat(() => Math.max(F(x, y), F(px, py) - 0.02, 0.27, t > 0.75 ? Math.max(FB(x, y), FB(px, py) - 0.02) : -1)); n++; r.push([sg * px, py, z + (v < 0 ? v : lerp(full, v, split)) * thick + lift - (t === 0 ? 0.008 : 0), lerp(1, f, split)]); } R2.push(sg > 0 ? r : r.reverse()); }
    sheet(M, R2.map((r) => [...r].reverse()));
  }
  return M;
}
function keraooc(P0, name, L) {
  const seat = seats(name, SEAT);
  let F, FS, FR; if (SEEK.on) { const skin = num(L.skin), robe = num(L.tunic), T = [[], []]; for (let t = 0; t < P0.pos.length / 9; t++) if (P0.pos[t * 9 + 2] > 0) { const k = ink(P0, t); if (k === skin) T[0].push(t); else if (k === robe) T[1].push(t); } F = over(P0, T.flat()); FS = over(P0, T[0]); FR = over(P0, T[1]); }
  const M = longBeard(seat, F, FS, FR), P = lay(P0, M, HAIR[name].slice(1), list(SPARE[name]), [0, 0.9, 0.1]);
  // his open mouth lay partly in the skin: on it
  if (P0.mouths?.[0]) { const m = P0.mouths[0], pos = [...m.pos], [px, py, pz] = m.pivot, Z = new Map(); for (let i = 0; i < pos.length; i += 3) { const x = Math.abs(pos[i]), y = pos[i + 1], k = Math.round(x * 1e4) * 1e5 + Math.round(y * 1e4); let z = Z.get(k); if (z === undefined) Z.set(k, (z = seat(() => Math.max(...[-0.05, -0.03, -0.015, 0, 0.03].map((d) => FS(x + px, y + py + d)), -1)))); if (z > -1) pos[i + 2] = z + 0.004 - pz; } P.mouths = [{ ...m, pos }, ...P0.mouths.slice(1)]; }
  return P;
}

// ---- the two wizards, Bersimon and Hougo: a square pipe as wide as the muzzle, open on top, with a cone in it, two sticks and two loose
// balls on the cheeks (544 triangles, 336 of them the balls). A beard each: it grows out of the chin and along the jaw up to the cheeks.
// Bersimon's is narrow, one long wedge to a point that hangs forward; Hougo's is wide, straight down, with a blunt end of locks.
const JAW_BUNNY = { skin: 'pants', from: 0.1, below: 1.76, turn: line([[0, 0], [0.2, 0.2], [0.45, 0.62], [0.66, 1.08], [0.84, 1.42], [1, 1.72]]), rim: line([[0, 1.629], [0.2, 1.631], [0.45, 1.648], [0.66, 1.662], [0.84, 1.682], [1, 1.692]]), hull: line([[0, 0], [0.2, 0.146], [0.42, 0.132], [0.8, 0.108], [1.1, 0.11], [1.42, 0.112], [1.72, 0.1]]) };
const JAW = {
  bersimon: { ...JAW_BUNNY, at: [0, 0.16, 0.26, 0.36, 0.5, 0.68, 0.84, 1], kind: [1, 0.84, 0, 0.84, 1, 0.8, 0.6, 0.3], lock: [0, 0, 0, 1, 1, 1, 1, 1], top: 1.62, end: 1.1, ends: [1.1, 1.27], deep: 0.24, swell: 0.2, sway: 0.01, rows: [0, 0.05, 0.12, 0.2, 0.31, 0.42, 0.53, 0.64, 0.75, 0.86, 0.94, 1],
    w: line([[1.1, 0.003], [1.18, 0.026], [1.3, 0.048], [1.44, 0.064], [1.55, 0.082], [1.62, 0.1]]), side: line([[1.1, 0.33], [1.18, 0.302], [1.3, 0.27], [1.44, 0.238], [1.55, 0.2], [1.62, 0.17]]), front: line([[1.1, 0.336], [1.18, 0.336], [1.3, 0.334], [1.44, 0.326], [1.55, 0.314], [1.62, 0.298]]) },
  magus: { ...JAW_BUNNY, ...FIVE, top: 1.62, end: 1.12, ends: [1.12, 1.12, 1.18], deep: 0.2, step: 0.1, swell: 0.2, sway: 0.004, rag: 0.035, rows: [0, 0.05, 0.12, 0.2, 0.32, 0.45, 0.58, 0.71, 0.82, 0.92, 1],
    w: line([[1.12, 0.056], [1.17, 0.085], [1.26, 0.103], [1.4, 0.109], [1.54, 0.112], [1.62, 0.116]]), side: line([[1.12, 0.303], [1.17, 0.288], [1.26, 0.27], [1.4, 0.242], [1.54, 0.203], [1.62, 0.17]]), front: line([[1.12, 0.307], [1.17, 0.326], [1.26, 0.336], [1.4, 0.333], [1.54, 0.318], [1.62, 0.298]]) },
  // ---- Joe the Elf: one smooth ball for a chin (168 triangles). Short and full, up to the ears, with an edge along the cheeks and three locks
  joe: { skin: 'skin', from: 0.02, below: 1.5, turn: line([[0, 0], [0.2, 0.32], [0.44, 0.74], [0.66, 1.06], [0.84, 1.3], [1, 1.5]]), rim: line([[0, 1.386], [0.2, 1.39], [0.44, 1.416], [0.66, 1.45], [0.84, 1.486], [1, 1.515]]), hull: () => 0, sink: 0.002,
    at: [0, 0.2, 0.32, 0.44, 0.66, 0.84, 1], kind: [1, 0.8, 0, 0.8, 1, 0.7, 0.5], lock: [0, 0, 0, 1, 1, 1, 1], top: 1.4, end: 1.235, ends: [1.235, 1.275], deep: 0.16, step: 0.12, swell: 0.25, sway: 0.004, rows: [0, 0.1, 0.27, 0.5, 0.72, 0.89, 1],
    w: line([[1.235, 0.004], [1.27, 0.07], [1.31, 0.115], [1.35, 0.14], [1.4, 0.156]]), side: line([[1.235, 0.13], [1.27, 0.08], [1.31, 0.05], [1.35, 0.035], [1.4, 0.03]]), front: line([[1.235, 0.136], [1.27, 0.165], [1.31, 0.183], [1.35, 0.186], [1.4, 0.178]]) },
};
// ---- the front edge of the wizards' robes, a strip in the trim's colour from the collar down (beside the middle, where the beard hangs),
// stood up to 18 mm off the cloth and bent where the cloth doesn't: a loose rod from the side. It lies on the cloth now, its rows where
// the chest bends, and is a little wider, as an edging. [as it was: height; now: height, how far forward]
const EDGING = [[1.41, 1.408, 0.121], [1.25, 1.36, 0.148], [1.09, 1.265, 0.181], [0.93, 0.93, 0.157]];
function edging(P, from) {
  const { pos, aoMap } = P; for (let i = from * 9; i < pos.length; i += 3) { const chest = pos[i + 1] > 0.9, d = pos[i] - (chest ? 0.13 : 0.15), side = Math.abs(d) > 0.004, f = aoMap?.get(aoKey([pos[i], pos[i + 1], pos[i + 2]])); pos[i] = Math.fround(pos[i] + d * 0.6);
    if (chest) { const r = EDGING.find((q) => Math.abs(q[0] - pos[i + 1]) < 0.02); if (r) { pos[i + 1] = Math.fround(r[1]); pos[i + 2] = Math.fround(r[2] + (side ? (d > 0 ? -0.002 : -0.001) : 0.0015)); } } else pos[i + 2] = Math.fround(pos[i + 2] - (side ? 0.0035 : 0.005));
    if (f !== undefined) aoMap.set(aoKey([pos[i], pos[i + 1], pos[i + 2]]), f); }
  return P;
}
function jaw(P0, name, L) {
  const o = JAW[name], seat = seats(name, SEAT);
  let near; if (SEEK.on) { const skin = num(L[o.skin]), hb = P0.bones.indexOf('head'), T = []; for (let t = 0, N = P0.pos.length / 9; t < N; t++) if (P0.si[t * 12] === hb && ink(P0, t) === skin && P0.pos[t * 9 + 1] < o.below + 0.1) T.push(t); near = cast(P0, T); }
  // the edge along the jaw, a quarter turn and more round the face from under the mouth, just inside the skin
  const M = { v: [], f: [] }; fall(M, { ...o, edge: (a) => { const f = o.turn(a), y = o.rim(a), dx = Math.sin(f), dz = Math.cos(f), r = seat(() => Math.max(near([0, y, o.from], [dx, 0, dz]) ?? 0, o.hull(f)) - (o.sink ?? 0.006)); return [dx * r, y, o.from + dz * r]; } });
  const P = lay(P0, M, HAIR[name].slice(1, 3)); return HAIR[name][3] ? edging(P, HAIR[name][3]) : P;
}

// ---- all of it
const WHO = { keraooc, bersimon: jaw, magus: jaw, joe: jaw };

export function beards2412(P0, name, L, on = BEARDS2412) {
  if (!on.on || !L || !P0?.si) return P0;
  const t0 = performance.now(), H = HAIR[name], P = !H ? moustache2412(P0, name, L) : L.beard && P0.pos.length === H[0] * 9 && ink(P0, H[1]) === num(L.beard) ? WHO[name](P0, name, L) : P0; on.ms += performance.now() - t0;   // (another model than the one this was drawn on: as it is)
  return P;
}
// the moustaches' outlines go by person (moustache2412.js): the people's list, last (peoples512.js); with `?beards=old` nobody has one
export const lips2412 = (list, dressVariant) => (BEARDS2412.on ? lipCast(list, dressVariant) : list);
export { lipOf, outlined2412 };
