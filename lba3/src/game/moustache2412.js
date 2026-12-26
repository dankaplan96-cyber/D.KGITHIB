// BEARDS-2412 (row 541), the moustaches (the owner, 24.12: "go over everyone's beards and moustaches"). Twenty-one men wore two smooth horns that
// never met under the nose, three a string of six beads, and Fennick two flat cushions on his cheeks. Now: two halves that meet under
// the nose, thick beside it and thinner to the ends, three locks in each, on the skin, and clear of the mouth when it smiles or speaks. Three
// outlines, given out by person (WEARS), so that nobody wears the same as the man beside him. In the triangles, colour and bone of the
// moustache as loaded; the triangles it doesn't need are taken out of the model (240 for 512 or 640 a man).
import { lerp, line, smooth, num, ink, sheet, aoKey } from './hairkit2412.js';

// ---- the outlines. A half, from under the nose to its end: [how far along, side, height over the lip's line, half its breadth]
const HALF = {
  brush: [[0, 0, 0.004, 0.014], [0.2, 0.022, 0.0155, 0.019], [0.45, 0.047, 0.0235, 0.0205], [0.7, 0.07, 0.017, 0.0195], [0.88, 0.086, 0.006, 0.0165], [1, 0.094, -0.002, 0.0105]],
  droop: [[0, 0, 0.004, 0.014], [0.15, 0.024, 0.0175, 0.0185], [0.35, 0.056, 0.0235, 0.0195], [0.55, 0.084, 0.01, 0.0195], [0.75, 0.101, -0.018, 0.0165], [0.9, 0.1075, -0.043, 0.0105], [1, 0.109, -0.063, 0.0025]],
  handlebar: [[0, 0, 0.004, 0.014], [0.15, 0.024, 0.018, 0.0185], [0.35, 0.056, 0.022, 0.0175], [0.55, 0.084, 0.0085, 0.0145], [0.72, 0.106, -0.0005, 0.0105], [0.87, 0.124, 0.0085, 0.007], [1, 0.133, 0.027, 0.0015]],
};
const ALONG = [0, 0.1, 0.22, 0.34, 0.4, 0.51, 0.62, 0.68, 0.79, 0.9, 1];
// the lower edge, lock by lock: a little below the line where a lock ends, a little above it where the next one comes out
const CUT = line([[0, 0], [0.1, 0], [0.22, 0.04], [0.34, 0.1], [0.4, -0.08], [0.51, 0.02], [0.62, 0.13], [0.68, -0.09], [0.79, 0.02], [0.9, 0.04], [1, 0]]);
// across: [from the upper edge 1 to the lower -1, how thick, shade]: three locks with two furrows between them; and the thickness along
const ACROSS = [[1, -0.35, 0.8], [0.66, 0.8, 1], [0.32, 0.52, 0.6], [0, 1, 1], [-0.34, 0.56, 0.6], [-0.66, 0.78, 0.95], [-1, -0.35, 0.6]], THICK = line([[0, 0.013], [0.2, 0.019], [0.5, 0.018], [0.8, 0.011], [1, 0.002]]);

// ---- the models: the triangles of the moustache as loaded; the lip's line (over the reach of the mouth's corners, tests/beards2412.mjs);
// the model's own outline; `long`, `full`, `deep`, `up`: the droop's length, the breadth, how far the lower side comes down over a long lip and the upper one up beside the nose
export const MEN = {
  gilbert: { slot: [3040, 512], y: 1.777, z: 0.19, is: 'droop', long: 1.25, full: 1.15, deep: 0.5, up: 0.7 }, dallan: { slot: [2272, 640], y: 1.777, is: 'handlebar', deep: 0.35 }, p68Brannoc: { slot: [2744, 640], y: 1.779, is: 'droop' },
  lharMan: { slot: [2188, 512], y: 1.779, is: 'brush' }, lharMan_b: { slot: [1984, 512], y: 1.779, is: 'brush' }, farmerA_b: { slot: [2300, 512], y: 1.779, is: 'droop' }, worker_b: { slot: [2388, 512], y: 1.762, is: 'handlebar' },
};
// ---- who wears another outline than his model's own (chapters 1 to 4; then the later ones). Osk, Dallan, Gilbert, Brannoc, Ambo, Gideon
// and Tolli, Amos, Doval, Ollo, Ludo, Ottar, Brin, Tomas and Barnaby have their model's
export const WEARS = { luc: 'handlebar', dov: 'droop', carlo: 'droop', wim: 'brush', dg_surv: 'droop',
  lhar1: 'droop', lh_bero: 'handlebar', hl_bero: 'handlebar', p68_reg2: 'brush', qc_matto: 'brush' };

// ---- Fennick's sideburns (docker3; chapter 12): out of the hair before the ear, down the cheek and forward along the jaw, two locks each:
// [how far down, depth, height, half the breadth]; across: [from the front edge 1 to the back -1, how thick, shade]
const BURN = { slot: [3060, 128], thick: 0.014, at: [[0, 0.014, 1.29, 0.027], [0.25, 0.017, 1.235, 0.029], [0.5, 0.025, 1.185, 0.034], [0.75, 0.04, 1.143, 0.036], [0.92, 0.06, 1.122, 0.027], [1, 0.076, 1.117, 0.012]], across: [[1, -0.35, 0.7], [0.5, 0.95, 1], [0, 0.35, 0.62], [-0.5, 0.95, 1], [-1, -0.35, 0.7]], along: [0, 0.14, 0.28, 0.42, 0.56, 0.7, 0.82, 0.92, 1] };
export function burn() {
  const cz = line(BURN.at.map((k) => [k[0], k[1]])), cy = line(BURN.at.map((k) => [k[0], k[2]])), h = line(BURN.at.map((k) => [k[0], k[3]]));
  return BURN.along.map((t) => { const e = 0.03, a = Math.max(0, t - e), b = Math.min(1, t + e), dz = cz(b) - cz(a), dy = cy(b) - cy(a), l = Math.hypot(dz, dy), nz = -dy / l, ny = dz / l, k = BURN.thick * lerp(1, 0.25, smooth(0.8, 1, t)) * lerp(0.3, 1, smooth(0, 0.2, t));
    return BURN.across.map(([u, v, s]) => [cz(t) + nz * u * h(t), cy(t) + ny * u * h(t), v * k, s]); });
}

// ---- the seat: how far forward the skin lies under each place of one half, in tenths of a millimetre over 0.1 m (Gilbert's over 0.19), two signs in base 36 each
// (found offline by a search over the skin, tools: tests/beards2412.mjs searches again and compares)
const SEAT = {
  'gilbert droop': 'yayfykyoyuz0z9x1wkw4vqvbuuu5ssspsiscs7s1rrocosoyp3p6pbpjlemdn3nko0olpdhjiuk0kvlwn5osfkg2hmiwkdm7ooejf7glhvjdkzn0cddeeefcgihuji7o9ca8b0bwctdw4k505c5o616d6q',
  'dallan handlebar': 'yayfykyoytyzz7wywiw3vpvbuuu8shshsescsbsas7onouozp4p7pdpklxmmn7nmo2ompaj8jwkil1lnmdn9h2hli2ihixjhk6g2gdgngvh4hehrelece2dtdjd7ctcabwbib6asae9y9w9s9o9k9g9d99',
  'p68Brannoc droop': 'y8ydyiymyryvz0wuwgw2vovbv0uosqsmsgsbs6s2ryolosoxp2p6p7pcltmin3nknxo9ooi9j9k4kulmmdn7fkgmhviwjyl0m8ejfmgshviyjukpddeefggfh8i1ivaubkcacydoecf28t979e9k9r9xa3',
  'lharMan brush': 'y8ydyiymyryvz0xpxbwxwlw9vyvmvcuyuluatztqtgt1sqses5rvrnrcrbrcr7r4r1qyqvo5omp1pdppq0qdm3mon8npo7orpflalumbmsn8nqo7j2jqkel1lsmhn8hei6iwjjk8kxlogqhahtibiujajs',
  'lharMan handlebar': 'y8ydyiymyryvz0wwwgw2vovauyulsfsfsdsbs9s9s8olosoyp3p7p9pelvmln6nmo0odorj8jwkhl0lkm3mnh2hki2igivjajrg1gcgngvh3hahiekebe1dsdjd9d0cabwbib5araea09v9r9n9j9f9c98',
  'worker_b brush': 'v4v9vdvivmvrvvulu7tttgt5stsis7rurhr5qvqmqbpvplpap0oroio7o5o7o3o0nwnunql1lilwm9mlmvn8izjkk4kll2lmmai6ipj7jnk4kll2fxglhahwinjck4e1eufogdh2hqihdddzejf1fkg3gl',
  'worker_b droop': 'v4v9vdvivmvrvvtqtbsysks7rvrjplphpbp6p2oyotlgloltlxm1m3m7ipjejzkfksl4ljf4g4h0hqihj8k2cbd9ekfngrhuj2b9cbdielfpgnhja3b4c6cydsekff6q808q9ea4atbk3m404e4r555i5w',
  'worker_b handlebar': 'v4v9vdvivmvrvvtrtcsysks6rurhpapbp9p7p5p4p3lhlolulym2m4m9irjgk2khkvl8lmg3grhdhvifiyjidqe8erf6fmg3glcpczdadkdte0e7b8ayapaga69x9n8x8k867t7f72606f6b675z5o5e53',
  'docker3': 'tatsubutuiuhuzvgvxvnuvvbvrw6vwuauqv4vfv2snt3tathtbqhrgr3qqq9p2pcomn5l1o0n2lljcg3kejkinh6fp',
};
for (const [k, o] of [['lharMan droop', 'p68Brannoc droop'], ['lharMan_b brush', 'lharMan brush'], ['lharMan_b droop', 'p68Brannoc droop'], ['farmerA_b brush', 'lharMan brush'], ['farmerA_b droop', 'p68Brannoc droop']]) SEAT[k] = SEAT[o];   // (the same head)
export const seatOf = (name, is) => SEAT[is ? name + ' ' + is : name];

// the places of one half: [side, height, thickness there, shade]
export function half(name, is) {
  const W = MEN[name], K = HALF[is], cx = line(K.map((k) => [k[0], k[1]])), cy = line(K.map((k) => [k[0], k[2] < 0 ? k[2] * (W.long || 1) : k[2]])), h = line(K.map((k) => [k[0], k[3]]));
  return ALONG.map((t) => {
    const e = 0.03, x = cx(t), y = W.y + cy(t), dx = t === 0 ? 1 : cx(Math.min(1, t + e)) - cx(t - e), dy = t === 0 ? 0 : cy(Math.min(1, t + e)) - cy(t - e), l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
    const H = h(t) * lerp(1, W.full || 1, smooth(0.35, 0.6, t)), split = smooth(0.08, 0.34, t) * smooth(1, 0.8, t), k = THICK(t), deep = (W.deep || 0) * smooth(1, 0.7, t), up = (W.up || 0.35) * smooth(0, 0.22, t) * smooth(0.72, 0.36, t);
    return ACROSS.map(([w, v, s]) => { const u = w < 0 ? w * (1 - (CUT(t) + deep) * w) : w * (1 + up * w); return [x + nx * u * H, y + ny * u * H, (v < 0 ? v : lerp(1 - 0.2 * w * w, v, split)) * k, lerp(1, s, v < 0 ? 1 : split), x, y]; });
  });
}
function burns(seat) {
  const M = { v: [], f: [] }, n = BURN.across.length, R = burn();
  for (const sg of [1, -1]) sheet(M, R.map((r, i) => { const q = r.map(([z, y, k, s], j) => [sg * (seat(i * n + j) + k), y, z, s]); return sg > 0 ? q : q.reverse(); }));
  return M;
}
function moustache(name, is) {
  const M = { v: [], f: [] }, R = half(name, is), n = ACROSS.length, seat = table(SEAT[name + ' ' + is], MEN[name].z);
  for (const sg of [1, -1]) sheet(M, R.map((r, i) => { const q = r.map(([x, y, k, s], j) => [sg * x, y, seat(i * n + j) + k, s]); return sg > 0 ? q : q.reverse(); }));
  M.twin = Array.from({ length: n }, (_, j) => [j, R.length * n + n - 1 - j]);   // (the row under the nose is both halves')
  return M;
}
const table = (s, z = 0.1) => (i) => z + parseInt(s.slice(i * 2, i * 2 + 2), 36) / 1e4;

// ---- a model without its triangles [from, from + n)
const cut = (A, a, b) => { if (Array.isArray(A)) return [...A.slice(0, a), ...A.slice(b)]; const o = new A.constructor(A.length - (b - a)); o.set(A.subarray(0, a)); o.set(A.subarray(b), a); return o; };
function without(P, from, n) {
  const Q = { ...P }, move = (L) => L.filter((v) => v < from * 3 || v >= (from + n) * 3).map((v) => (v < from * 3 ? v : v - n * 3));
  for (const [k, per] of [['pos', 9], ['nrm', 9], ['col', 9], ['si', 12], ['sw', 12]]) Q[k] = cut(P[k], from * per, (from + n) * per);
  if (P.hollow) Q.hollow = P.hollow.map((h) => ({ ...h, mid: move(h.mid), rim: move(h.rim) }));   // (sleeve2312.js: the corners of a sleeve's dark inside)
  if (typeof P.tris === 'number') Q.tris = P.tris - n;
  return Q;
}
// the sheet M in the triangles from `from` on of a copy whose places and normals are its own: they are the moustache's already, in its
// colour and on the head. Lit as one round surface; the furrows' shade goes the way of the baked one
function put(Q, M, from) {
  const N = M.v.map(() => [0, 0, 0]), { pos, nrm, aoMap, aoAt } = Q;
  for (const f of M.f) { const [a, b, c] = f.map((i) => M.v[i]), ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; for (const i of f) for (let e = 0; e < 3; e++) N[i][e] += n[e]; }
  for (const [a, b] of M.twin || []) for (let e = 0; e < 3; e++) N[a][e] = N[b][e] = N[a][e] + N[b][e];
  const V = M.v.map((q) => [Math.fround(q[0]), Math.fround(q[1]), Math.fround(q[2])]);
  for (const n of N) { const l = Math.hypot(...n) || 1; n[0] /= l; n[1] /= l; n[2] /= l; }
  let o = from * 9; for (const f of M.f) for (const i of f) { for (let e = 0; e < 3; e++, o++) { pos[o] = V[i][e]; nrm[o] = N[i][e]; } if (aoAt) aoAt[o / 3 - 1] = M.v[i][3]; }
  if (aoMap) V.forEach((q, i) => aoMap.set(aoKey(q), M.v[i][3]));
  return Q;
}
const own = (P) => ({ ...P, pos: P.pos.slice(), nrm: P.nrm.slice(), ...(P.aoAt ? { aoAt: P.aoAt.slice() } : {}) });

export function moustache2412(P, name, L) {
  const fen = name === 'docker3', W = fen ? BURN : MEN[name]; if (!W || !L?.hair || !P?.pos) return P;
  const c = num(L.hair), [from, n] = W.slot; if (ink(P, from) !== c || ink(P, from + n - 1) !== c) return P;   // (another model than the one this was drawn on)
  const M = fen ? burns(table(SEAT.docker3, 0.05)) : moustache(name, W.is), k = M.f.length, Q = put(k < n ? without(P, from + k, n - k) : own(P), M, from);
  if (!fen) Q.lip2412 = W.is; return Q;
}
// ---- the same model in another outline (characters.js polyGeometry, for that one geometry only: nothing of it is kept)
export function outlined2412(P, name, is) {
  if (!is || !P?.lip2412 || P.lip2412 === is || !SEAT[name + ' ' + is]) return P;
  const Q = put(own(P), moustache(name, is), MEN[name].slot[0]); Q.lip2412 = is; return Q;
}
// ---- the people's list (peoples512.js, last): whose clothes go with which outline
const LIPS = new WeakMap();
export function lipCast(list, dressVariant) {
  for (const d of list) { const is = WEARS[d.dressOf] || WEARS[d.id]; if (!is || !MEN[d.char] || MEN[d.char].is === is) continue; LIPS.set(d.colors ||= dressVariant(d.char, d.dress || 0), is); }
  return list;
}
export const lipOf = (colors) => LIPS.get(colors);
