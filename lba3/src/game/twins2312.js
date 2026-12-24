// CHARROUND-2312, the look-alikes (the owner, 23.12, chose from the trial's pairs; ?charround2312=old-twins: as before).
// Fifteen residents of chapters 1 to 4 wore the same body as another in the same place, in other colours. Each takes the shape
// ORDER-137 made for them (characters.js V137, docs/lba-maturity/SHAPES-137.md), a lighter model on the same rig. Their ids,
// names, voices, rounds, lines and saves stay (nothing of a look is saved).
//   Nine take the shape with its clothes: Gurt, Tilde, Tosk, Yarra, Tuppa, the old wise man, Joss, Tali, Bibi.
//   Six only the shape, in the clothes' colours they wear today: Gleb (with his spectacles, notebook and satchel), Brask, Dunya,
//   Kesa, Imre (dg_clerk), Odo. What the shape put on over them (an apron, a waistcoat, a satchel, gloves) is left off its model.
//   A hat is part of the clothes: Dunya keeps her straw hat (kit), Odo and Imre theirs, which are parts of today's bodies: their
//   triangles are taken over (hat2312 below), for as many the hat hides on the head.
// Anatole, Kroptman, Leone and Carlo stay as they are (the owner; Kroptman was never shown).
import { aoKey } from './sleeve2312.js';
const Q = typeof location === 'undefined' ? '' : (/[?&]charround2312=([^&#]*)/.exec(location.search || '') || [])[1] || '';
export const TWINS2312 = { on: !/(^|,)old(-twins)?(,|$)/.test(decodeURIComponent(Q)) };

// id → the shape; `today`: in the colours of today's clothes; `kit`: the pieces of today's kit that stay; `colors`: a colour today's body has no role for
export const TWIN = {
  gurt: { char: 'hesk_g_c' }, tilde: { char: 'ilka_c' }, zp_tosk: { char: 'xil_c' }, zr_yarra: { char: 'nara_d' }, zr_tuppa: { char: 'zmole2_c' },
  wiseman: { char: 'lharElder_c', kit: ['stick'] }, sc_pupb: { char: 'tim_c' }, ow_tali: { char: 'lulu_d' }, bibi: { char: 'groboKid2' },
  gleb: { char: 'sphero2_c', today: true, kit: ['roundSpecs', 'notebook', 'satchel'] },
  zr_brask: { char: 'oku_d', today: true },
  bu_dunya: { char: 'lharWoman_d', today: true, kit: ['strawHat'], colors: { hair: '#1a1210', shoes: '#3a2a1b' } },   // (her straw hat, over her own dark hair; her shoes named, or they would be taken for a shade of the hair)
  kesa: { char: 'lharWoman_c', today: true },   // (the shape's headscarf, in the blue of her dress: WEAR)
  dg_clerk: { char: 'archivist_c', today: true },   // (his turquoise hat)
  bu_odo: { char: 'farmerA_d', today: true, colors: { hair: '#a39c90', shoes: '#3a2a1b' } },   // (the straw hat; what shows of the hair is grey, "the old man and his tickets"; the shoes named, as Dunya's)
};
// their models: everybody's body is built at the game's start, hidden until their place is there, so these come with the start's list
export const TWIN_POLYS = TWINS2312.on ? [...new Set(Object.values(TWIN).map((t) => t.char))] : [];

// the people's list (story.npcDefs, after peoples512.js): `dressOf`: the same person in a second place (Odo in his shop)
export function twinCast(list, dressVariant) {
  if (!TWINS2312.on) return list;
  for (const d of list) {
    const t = TWIN[d.dressOf] || TWIN[d.id]; if (!t || !d.char) continue;
    const c = t.today ? { ...(d.colors || dressVariant(d.char, d.dress || 0)), ...t.colors } : null, kit = (d.kit || []).filter((k) => t.kit?.includes(k));
    d.char = t.char; d.dress = 0;
    if (c) d.colors = c; else delete d.colors;
    if (kit.length) d.kit = kit; else delete d.kit;
  }
  return list;
}

// what the six shapes put on over today's clothes: pieces of their own on a closed body, `off`. `ink`: a colour and its shades in
// another colour of the model. `bare`: without the tail (it would come through the hat's brim). `part`: a part that shares its colour with another, in one of its own, so that it can be dressed
// (characters.js LOOKS has the same colours)
const WEAR = {
  lharWoman_c: { off: ['ece4d0', 'd4cdbb', 'cfc8b7', 'bcb6a6'], ink: [['c84a3a', '2f4d86']] },   // the apron, its straps, pocket and hem; the headscarf in her dress's blue
  farmerA_d: { hat: 'farmerA', bare: true, off: ['e8dcc0', 'd0c6ac', 'ccc1a8', 'b9b099'],       // the apron
    part: [['5a3a1a', '5a3a1c', (b) => /^(head|tail\d)$/.test(b)], ['5a3a1a', '5a3a18', (b, y) => /^(hips|torso)$/.test(b) && y > 0.95 && y < 1.06]] },   // the hair; the belt
  archivist_c: { hat: 'archivist_b', off: ['6a5a3a', '3f3622'] },                       // the waistcoat and its buttons
  oku_d: { off: ['372b1f', '4a3a2a'], ink: [['6a5a4a', 'd97c38']] },   // the satchel and its strap; the gloves: bare hands
  lharWoman_d: { ink: [['3a6a8a', '6a4a2a']] },                     // the knit cap: hair, under the straw hat
  sphero2_c: { seat: { of: '5a4a3a', below: 1.35, on: '3a6a9a' } },   // the flat cap: its lowest ring down onto the coat (the crown falls away under it, 4-5 cm of air)
};
const num = (h) => parseInt(h, 16), rgb = (n) => [n >> 16, (n >> 8) & 255, n & 255], PER = { pos: 9, nrm: 9, col: 9, si: 12, sw: 12 };
const shade = (c, of) => { const k = (c[0] + c[1] + c[2]) / (of[0] + of[1] + of[2]); return k > 0.7 && k < 1.02 && c.every((x, i) => Math.abs(x - of[i] * k) < 1.7) ? k : 0; };
// (the sleeves' dark insides, sleeve2312.js, are kept by corner: they go with their triangles)
const moved = (H, keep) => { const to = new Map(keep.map((t, i) => [t, i])), at = (L) => L.filter((v) => to.has(Math.floor(v / 3))).map((v) => to.get(Math.floor(v / 3)) * 3 + (v % 3)); return H.map((h) => ({ mid: at(h.mid), rim: at(h.rim) })).filter((h) => h.mid.length); };
const only = (P, keep) => { for (const k in PER) { const n = PER[k], from = P[k], out = new Array(keep.length * n).fill(0); let o = 0; for (const t of keep) for (let i = t * n; i < t * n + n; i++) out[o++] = from[i]; P[k] = out; } if (P.hollow) P.hollow = moved(P.hollow, keep); return P; };
// the height of the cloth under each point of a hat's lowest ring
function seat(P, { of, below, on }) {
  const pos = P.pos.slice(), hat = num(of), cloth = num(on), ink = (t) => (P.col[t * 9] << 16) | (P.col[t * 9 + 1] << 8) | P.col[t * 9 + 2], T = [];
  for (let t = 0; t < pos.length / 9; t++) if (ink(t) === cloth) { const q = P.pos.slice(t * 9, t * 9 + 9); if (Math.max(q[1], q[4], q[7]) > below - 0.3) T.push(q); }
  const top = (x, z) => { let y = -Infinity; for (const q of T) { const d = (q[5] - q[8]) * (q[0] - q[6]) + (q[6] - q[3]) * (q[2] - q[8]); if (Math.abs(d) < 1e-10) continue; const a = ((q[5] - q[8]) * (x - q[6]) + (q[6] - q[3]) * (z - q[8])) / d, b = ((q[8] - q[2]) * (x - q[6]) + (q[0] - q[6]) * (z - q[8])) / d; if (a < -1e-6 || b < -1e-6 || a + b > 1 + 1e-6) continue; y = Math.max(y, a * q[1] + b * q[4] + (1 - a - b) * q[7]); } return y; };
  for (let v = 0; v < pos.length / 3; v++) { if (ink(Math.floor(v / 3)) !== hat || pos[v * 3 + 1] > below) continue; const y = top(pos[v * 3], pos[v * 3 + 2]); if (y > below - 0.2 && y - 0.01 < pos[v * 3 + 1]) pos[v * 3 + 1] = y - 0.01; }
  return pos;
}
// ---- a hat that is a part of today's body, taken over to the shape's head. The two heads are the same, corner for corner (cast_poly.py),
// so it sits as it does today, with the shade it throws on the brow. Never seen under it, from anywhere, and left out: the skull
// above the band, and the crown's lower end inside the head (tests/twins2312.mjs T6 looks).
export const HATS = { farmerA: ['e8d090', '7f724f'], archivist_b: ['d8c490', '766b4f'] };   // (the hat; its band)
// (STRAWHATS-2412: a hat that stands on its brim has no lower end, and hides the skull over the brim's own tipped plane)
const HAT = { skull: 1.98, end: 1.93, over: 0.003 };
function hat2312(P, name, donor) {
  const inks = HATS[donor.name].map(num), D = donor.P, ink = (Q, t) => (Q.col[t * 9] << 16) | (Q.col[t * 9 + 1] << 8) | Q.col[t * 9 + 2], y = (Q, t) => [1, 4, 7].map((k) => Q.pos[t * 9 + k]);
  const head = P.bones.indexOf('head'), own = D.bones.indexOf('head'), from = [], keep = [];
  for (let t = 0; t < D.pos.length / 9; t++) if (D.si[t * 12] === own && inks.indexOf(ink(D, t)) >= 0 && Math.min(...y(D, t)) > 1.85) {
    const [a, b, c] = [0, 3, 6].map((k) => D.pos.slice(t * 9 + k, t * 9 + k + 3)), down = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    if (D.straw || !(Math.max(...y(D, t)) < HAT.end && down < 0)) from.push(t);
  }
  if (from.length < (D.straw ? 200 : 300)) return P;
  const S = D.straw, seen = S ? (t) => [0, 3, 6].some((k) => P.pos[t * 9 + k + 1] < S.brim + (P.pos[t * 9 + k + 2] + S.back) * Math.tan(S.tilt) + HAT.over) : (t) => Math.min(...y(P, t)) < HAT.skull;
  for (let t = 0; t < P.pos.length / 9; t++) if (P.si[t * 12] !== head || P.sw[t * 12] < 0.99 || seen(t)) keep.push(t);
  const Q = only({ ...P }, keep);
  for (const k of ['pos', 'nrm', 'col', 'sw']) for (const t of from) for (let i = t * PER[k]; i < (t + 1) * PER[k]; i++) Q[k].push(D[k][i]);
  for (const t of from) for (let i = t * 12; i < t * 12 + 12; i++) Q.si.push(D.sw[i] ? P.bones.indexOf(D.bones[D.si[i]]) : 0);
  if (D.aoMap && P.aoMap) { Q.aoMap = new Map(P.aoMap); for (const Z of [D, Q]) for (let v = 0; v < Z.pos.length / 3; v++) { if (Z.pos[v * 3 + 1] < 1.6) continue; const q = aoKey([Z.pos[v * 3], Z.pos[v * 3 + 1], Z.pos[v * 3 + 2]]), f = D.aoMap.get(q); if (f !== undefined) Q.aoMap.set(q, f); } }
  return Q;
}
export function wear2312(P0, name, POLY = {}, on = TWINS2312.on) {
  const W = on && WEAR[name]; if (!W || !P0?.pos) return P0;
  const off = new Set((W.off || []).map(num)), P = { ...P0, col: P0.col.slice() }, keep = [], bare = P0.bones.map((b) => !!W.bare && /^tail/.test(b));
  const part = (W.part || []).map(([a, b, at]) => [num(a), rgb(num(b)), at]), inked = (W.ink || []).map(([a, b]) => [rgb(num(a)), rgb(num(b))]);
  if (W.seat) P.pos = seat(P0, W.seat);
  // (a body has a dozen or two colours: what becomes of each is worked out once)
  const inks = new Map(), of = (c) => { let r = inks.get(c); if (!r) { const q = [c >> 16, (c >> 8) & 255, c & 255]; r = { off: off.has(c), part: part.filter(([a]) => a === c), to: null }; for (const [a, b] of inked) { const k = shade(q, a); if (k) r.to = b.map((x) => Math.round(x * k)); } inks.set(c, r); } return r; };
  const col = P0.col, si = P0.si, some = bare.includes(true); let c = -1, r = null;
  for (let t = 0, T = P0.pos.length / 9; t < T; t++) {
    const i = t * 9, now = (col[i] << 16) | (col[i + 1] << 8) | col[i + 2]; if (now !== c) r = of(c = now);
    if (r.off || (some && bare[si[t * 12]])) continue; keep.push(t);
    let to = r.to; if (!to) for (const [, b, at] of r.part) if (at(P0.bones[si[t * 12]], P0.pos[i + 1])) to = b;
    if (to) for (let k = 0; k < 9; k++) P.col[i + k] = to[k % 3];
  }
  const Q = keep.length < P0.pos.length / 9 ? only(P, keep) : P;
  return W.hat && POLY[W.hat] ? hat2312(Q, name, { name: W.hat, P: POLY[W.hat] }) : Q;   // (that body is in the start's list before the shapes; late: hatOn)
}
// the hat is the last of the steps: a shape made while that body had not come (a slow line, LOADLIMIT-2312) is given it when it does (characters.js lateModel)
export const hatless = (name, POLY) => !!(TWINS2312.on && WEAR[name]?.hat && !POLY[WEAR[name].hat]);
export const hatOn = (P, name, POLY) => hat2312(P, name, { name: WEAR[name].hat, P: POLY[WEAR[name].hat] });
// Gleb: today's body has its eyes as parts of their own (ORDER-145: they blink, and his spectacles hang on them); in the shape they
// are in the head, the same triangles at the same places: taken out of it, as in his body
const EYES = { sphero2_c: ['2787a7', '101820'] };
export function eyes2312(P0, name, on = TWINS2312.on) {
  const E = on && EYES[name]?.map(num); if (!E || !P0?.pos || P0.eyes?.length) return P0;
  const keep = [], side = [[], []];
  for (let t = 0, T = P0.pos.length / 9; t < T; t++) { const i = t * 9; if (E.includes((P0.col[i] << 16) | (P0.col[i + 1] << 8) | P0.col[i + 2])) side[P0.pos[i] + P0.pos[i + 3] + P0.pos[i + 6] > 0 ? 0 : 1].push(t); else keep.push(t); }
  const r3 = (x) => +x.toFixed(5), eyes = side.map((l) => {
    const e = only({ ...P0 }, l), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; e.pos.forEach((x, i) => { lo[i % 3] = Math.min(lo[i % 3], x); hi[i % 3] = Math.max(hi[i % 3], x); });
    const pivot = lo.map((x, k) => r3((x + hi[k]) / 2)); return { bone: P0.bones[e.si[0]], pivot, pos: e.pos.map((x, i) => r3(x - pivot[i % 3])), col: e.col, nrm: e.nrm };
  });
  return { ...only({ ...P0 }, keep), eyes };
}
