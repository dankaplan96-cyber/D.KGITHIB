// HANDJOINT-2412 (registry row 533; `?handjoint=old`: as loaded). Five bodies of the later chapters had their hands away from
// their arms. Unlike the Wannies' (row 532) their joints and sleeves are right: the hand itself was drawn at another body's.
// The two arch dwellers' and the two reed people's children have a grown-up's hand at the grown-up's height, 20 to 27 cm up their
// own forearm, whose end hung bare below it. Ker'aooc, a Sphero since the owner's choice of 28.11, has the Spheros' body and
// sleeves and still the hands of the small gnome he was, half a metre in from them.
// A step on the model as loaded, the first one (characters.js round2312; the sleeve's end is then drawn round the hand):
//   the hand   from the joint it was drawn for to the body's own, whole. Ker'aooc's 1.6 times as big about the wrist and that much
//              lower, for a Sphero's arm (the others' are three times as wide), its wrist slim inside the sleeve;
//   the arm    a bare forearm ends round the wrist, as the grown-ups' do (it had been drawn out to where the hand was).
// Corners of the same triangles only: no triangle, bone, weight, colour, material, draw or byte added, no file in assets/poly
// changed. What the game holds in a hand and puts on it is at the joint, where it was. The hand's baked shading, taken inside
// the forearm, is left behind (the grown-ups' hands have next to none).
import { at, sub, norm, corners } from './sleeve2312.js';
const FROM = { archKid1: [0.25, 0.939, 0.03], archKid2: [0.238, 0.932, 0.03], reedKid1: [0.234, 0.748, 0.03], reedKid2: [0.238, 0.756, 0.03], keraooc: [0.26, 0.702, 0.03] };
const SIZE = { keraooc: 1.6 }, WRIST = 0.0115, STUB = 16;   // (the forearm's half width at the wrist, m; the triangles of the wrist, the hand's first)
export const HANDJOINT = { on: typeof location === 'undefined' || !/[?&]handjoint=old\b/.test(location.search || '') };
export function handjoint2412(P0, name, bonesOf) {
  const from = FROM[name]; if (!from || !HANDJOINT.on || !P0?.si) return P0;
  const P = { ...P0, pos: P0.pos.slice(), nrm: P0.nrm.slice() }, bones = bonesOf(name), N = P.pos.length / 3, k = SIZE[name] || 1, ink = (v) => (P.col[v * 3] << 16) | (P.col[v * 3 + 1] << 8) | P.col[v * 3 + 2];
  const set = (v, q) => { for (let i = 0; i < 3; i++) P.pos[v * 3 + i] = Math.fround(q[i]); };
  for (const [s, sx] of [['L', 1], ['R', -1]]) {
    const hb = P.bones.indexOf('hand' + s), eb = P.bones.indexOf('el' + s), to = bones['hand' + s].pos, f = [sx * from[0], from[1], from[2]], hand = [], arm = [];
    for (let v = 0; v < N; v += 3) { const b = P.si[v * 4]; if ((b === hb || b === eb) && P.sw[v * 4] > 0.99) (b === hb ? hand : arm).push(v); }
    const skin = ink(hand[0]);
    hand.forEach((t, i) => { const z = i < STUB ? 0 : 1; for (let v = t; v < t + 3; v++) { const d = sub(at(P, v), f), g = z ? k : 1 / Math.sqrt(k); set(v, [to[0] + d[0] * g, to[1] + d[1] * (z ? k : 1) - (z ? (k - 1) * 0.1 : 0), to[2] + d[2] * g]); } });
    // (the forearm: of the arm's bare triangles those joined to a corner at the wrist's height)
    const low = (v) => P.pos[v * 3 + 1] < to[1] + 0.02, T = arm.filter((t) => ink(t) === skin && (low(t) || low(t + 1) || low(t + 2))), key = (v) => at(P, v).join(), ring = new Map(), top = new Map();
    for (const t of T) for (let v = t; v < t + 3; v++) if (low(v)) { const q = key(v); if (!ring.has(q)) ring.set(q, new Set()); for (let u = t; u < t + 3; u++) if (!low(u)) { ring.get(q).add(key(u)); top.set(key(u), at(P, u)); } }
    if (!top.size) continue;
    const c = [0, 1, 2].map((i) => [...top.values()].reduce((a, p) => a + p[i], 0) / top.size), out = new Map();
    for (const [q, U] of ring) { const d = [0, 0]; for (const u of U) { const e = sub(top.get(u), c), l = Math.hypot(e[0], e[2]) || 1; d[0] += e[0] / l; d[1] += e[2] / l; } const l = Math.hypot(...d) || 1; out.set(q, [to[0] + (d[0] / l) * WRIST, to[1], to[2] + (d[1] / l) * WRIST]); }
    for (const t of T) for (let v = t; v < t + 3; v++) { const q = out.get(key(v)); if (q) set(v, q); }
    corners(P, T.map((t) => t / 3), 45);
  }
  return P;
}
