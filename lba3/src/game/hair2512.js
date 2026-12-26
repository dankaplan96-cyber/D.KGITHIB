// HAIR-2512 (registry row 554; Dan, 25.12, v252: "go over all the hair in the game too, without Twinsen and Zoé: it looks like lumps
// now"; and the girl in the pink dress with the white sash: "her hair floats"). `?hair2512=old`: as before. A step on a model as the
// game's other steps leave it, called at the end of people2412.js; it moves corners the model has: no triangle, bone, weight,
// material or colour more. Twinsen and Zoé never come here (people2412.js PAIR).
//
// THE PLAITS (Lulu and those who wear her head). The hair was a cap that ended high on the back of the head, the skin showing under it
// down to the neck; each plait hung from a white ball that stood a centimetre off that cap, out behind the corner of the head, and the
// plaits came down 13 cm behind the back. Now:
//   - the cap comes down the back of the head to the nape, along the skull, as thick as it was; its front, the temples and over the
//     ears stay where they were;
//   - each ball sits on the hair behind the ear, a little sunk into it;
//   - each plait grows out of its ball (its top inside it) and hangs close behind the shoulders and the back.
//
// SHORT HAIR, TAILS AND BUNS (Amos, the farmers, the archivist, Tim, Oda …): the same cap, ending as high: a leaf laid on the skull. It
// comes down to the nape too, by the same step. Arthur's hair is his own.
//
// THE BALD MEN'S RING (Gilbert; Carlo, Beshir and those who wear their heads). Gilbert's was a band with eight separate balls stuck on
// it; the others' came to a point at the nape, a dark leaf laid into the head with the skin showing on both sides. Now it is a
// horseshoe, from before one ear round the back to the other, down to the nape, its low edge level behind; and Gilbert's eight balls are
// eight broad locks lying on it along the skull, each to its own tip.
const Q = typeof location === 'undefined' ? '' : (/[?&]hair2512=([^&#]*)/.exec(location.search || '') || [])[1] || '';
export const HAIR2512 = { on: !/(^|,)old(,|$)/.test(Q) && !(typeof location !== 'undefined' && /[?&]people5=old\b/.test(location.search || '')), plaits: !/(^|,)old-plaits(,|$)/.test(Q), ring: !/(^|,)old-ring(,|$)/.test(Q), nape: !/(^|,)old-nape(,|$)/.test(Q), stats: {} };
if (typeof window !== 'undefined') window.__hair2512 = HAIR2512;

// the plaits' path, as people2412.js PLAIT gives it ([height, out, back, half its width] at the ribbon, where it is fullest, near
// the end, the tip), for the head of Lulu's size and place: the ribbon's ring hides inside the ball
const PLAIT5 = [[1.562, 0.152, -0.150, 0.03], [1.38, 0.163, -0.138, 0.052], [1.03, 0.149, -0.106, 0.025], [0.945, 0.145, -0.099, 0.004]];
export const PLAITS2512 = () => (HAIR2512.on && HAIR2512.plaits ? PLAIT5 : null);

// the heads whose hair comes down to the nape with people2412.js nape (as Dallan's does there): the triangles of the cap, its columns
export const nape2512 = (L) => (!HAIR2512.on || L.hat || L.hardhat || L.race && L.race !== 'quetch' ? null : L.hairStyle === 'pigtails' ? (HAIR2512.plaits ? [108, 13] : null) : HAIR2512.nape && /^(tuft|tail|longtail|bun)$/.test(L.hairStyle) ? [108, 13] : null);

// H: people2412.js's own tools ({ open, put, pieces, inked, solid, far, num, ink, span, round, norm, clear })
export function hair2512(M, H) {
  if (!HAIR2512.on) return;
  const { L } = M;
  if (L.hairStyle === 'pigtails' && !L.hat && HAIR2512.plaits) plaitHead(M, H);
  if (L.hairStyle === 'bald' && L.hair && !L.hat && !L.hardhat && HAIR2512.ring) ring(M, H);
}

function plaitHead(M, H) {
  const { P, L, name } = M, hb = P.bones.indexOf('head'), onHead = (v) => P.si[v * 4] === hb, at = (v) => [P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]];
  const cap = H.pieces(P, H.inked(P, H.num(L.hair)).filter(onHead)).find((t) => t.length === 108); if (!cap) return;
  // the balls: on the hair behind the ear (45° from the back), sunk 8 mm into it
  const S = H.solid(P, cap), y = PLAIT5[0][0] + 0.006; let n = 0;
  for (const T of H.pieces(P, H.inked(P, H.num(L.belt || '#ffffff')).filter(onHead))) {
    const vs = T.flatMap((t) => [t, t + 1, t + 2]), c = [0, 1, 2].map((i) => { const [a, b] = H.span(P, T, i); return (a + b) / 2; }), r = (H.span(P, T, 1)[1] - H.span(P, T, 1)[0]) / 2;
    if (T.length < 48 || Math.abs(c[0]) < 0.05 || c[2] > 0) continue;
    const d = [Math.sign(c[0]) * Math.SQRT1_2, 0, -Math.SQRT1_2], h = H.far(S, 0, y, 0, ...d); if (!(h > 0)) continue;
    const by = [d[0] * (h + r - 0.008) - c[0], y - c[1], d[2] * (h + r - 0.008) - c[2]];
    for (const v of vs) H.put(M, v, at(v).map((x, i) => x + by[i]));
    n++;
  }
  HAIR2512.stats[name] = { balls: n };
}

// the ring's three rows from its middle at the nape (0) to its ends before the ears (1), in steps of a fifth: heights over the chin
// (on a head of 49 cm, all these people's), half its angle round the head, how far off the skin
const ROWS = [[0.118, 0.113, 0.122, 0.142, 0.158, 0.172], [0.235, 0.236, 0.24, 0.246, 0.25, 0.25], [0.338, 0.337, 0.332, 0.325, 0.318, 0.308]], WIDE = [1.36, 1.52, 1.5], OFF = [0.004, 0.014, 0.004];
// (a ring without balls: its low edge level, and cut: every second column a furrow, higher below and nearer the skin)
const LEVEL = [0.112, 0.113, 0.116, 0.124, 0.142, 0.18], CROWN = [0.338, 0.337, 0.333, 0.326, 0.316, 0.29], CUT = [0.02, 0, -0.008];   // (its ends round before the ear, no straight edge)
const facets = (M, H, T) => { const N = H.open(M).nrm, p = (v) => at2(M, v); for (const t of T) { const [a, b, c] = [p(t), p(t + 1), p(t + 2)], e = b.map((x, i) => x - a[i]), f = c.map((x, i) => x - a[i]), n = H.norm([e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]); for (let v = t; v < t + 3; v++) for (let i = 0; i < 3; i++) N[v * 3 + i] = n[i]; } };
const at2 = (M, v) => [M.P.pos[v * 3], M.P.pos[v * 3 + 1], M.P.pos[v * 3 + 2]];
const step = (R, a) => { const i = Math.min(4, Math.floor(a * 5)), t = a * 5 - i; return R[i] + (R[i + 1] - R[i]) * t; };
function ring(M, H) {
  const { P, L, name } = M, hb = P.bones.indexOf('head'), onHead = (v) => P.si[v * 4] === hb, HT = H.pieces(P, H.inked(P, H.num(L.hair)).filter(onHead)), band = HT.find((t) => t.length === 40); if (!band) return;
  const skinT = H.inked(P, H.num(L.skin)).filter(onHead), head = H.pieces(P, skinT).sort((a, b) => b.length - a.length)[0], skin = H.solid(P, skinT), chin = H.span(P, head, 1)[0], [z0, z1] = H.span(P, head, 2), zc = (z0 + z1) / 2 - 0.017;
  const on = (th, y, off) => { const d = [Math.sin(th), 0, -Math.cos(th)], r = H.far(skin, 0, y, zc, ...d); return { d, p: [d[0] * ((r > 0 ? r : 0.15) + off), y, zc + d[2] * ((r > 0 ? r : 0.15) + off)] }; };
  const balls = HT.some((t) => t.length === 120), G = new Map(), place = (r, i) => { const k = r * 16 + i; if (!G.has(k)) { const u = i / 5 - 1, a = Math.abs(u); const g = balls ? on(u * WIDE[r], chin + step(ROWS[r], a), OFF[r]) : on(u * [1.24, 1.5, 1.34][r], chin + step([LEVEL, ROWS[1], CROWN][r], a) + (i % 2 ? CUT[r] : 0), [0.006, 0.013, 0.004][r] + (i % 2 ? 0 : [0.007, 0.007, 0][r])); if (!balls) g.ao = [0.8, 0.95, 1][r] * (i % 2 ? 0.8 : 1); G.set(k, g); } return G.get(k); };   // (ao: open to the light, not the shade of the place the hair was in; the furrows darker)
  // (its triangles as cast_poly.py wrote them: ten squares a row, two to a square)
  const F = band.map((t, k) => { const q = k >> 1, r = Math.floor(q / 10), i = q % 10, c = [place(r + 1, i), place(r + 1, i + 1), place(r, i + 1), place(r, i)]; return { t, g: k & 1 ? [c[0], c[2], c[3]] : [c[0], c[1], c[2]] }; });
  H.clear(F.map((f) => f.g), skin, 0.003); for (const { t, g } of F) g.forEach((q, i) => H.put(M, t + i, q.p, q.ao));
  if (balls) H.round(M, band); else facets(M, H, F.map((f) => f.t));
  // Gilbert's balls: a lock each, by where the ball stands round the head
  const tufts = HT.filter((t) => t.length === 120).map((T) => { const c = [0, 1, 2].map((i) => { const [a, b] = H.span(M.P0, T, i); return [(a + b) / 2, (b - a) / 2]; }); return { T, c, th: Math.atan2(c[0][0], -(c[2][0] - zc)) }; }).sort((a, b) => a.th - b.th);
  tufts.forEach(({ T, c }, k) => {
    const n = tufts.length - 1, th = -1.42 + (2.84 * k) / n, side = Math.abs(th) / 1.42, t = [Math.cos(th), Math.sin(th)], d = [Math.sin(th), -Math.cos(th)], top = chin + 0.362 - 0.02 * side, len = 0.25 - 0.07 * side + (k % 2 ? 0.012 : -0.008);
    for (const a of T) for (let v = a; v < a + 3; v++) {
      const e = [0, 1, 2].map((i) => (M.P0.pos[v * 3 + i] - c[i][0]) / c[i][1]), x = e[0] * t[0] + e[2] * t[1], o = e[0] * d[0] + e[2] * d[1], q = Math.hypot(x, o), w = Math.min(1, Math.max(0, (1 - e[1]) / 2)), y = top - w * len;
      const wide = 0.079 * w ** 0.35 * (1 - w) ** 0.55, thick = 0.04 * w ** 0.4 * (1 - w) ** 0.5, s = q > 0.02 ? x / q : 0, up = q > 0.02 ? o / q : 0, at = th + (s * wide + 0.022 * w * w * Math.sign(th)) / 0.18;
      H.put(M, v, on(at, y, 0.004 + up * thick).p);
    }
    H.round(M, T);
  });
  HAIR2512.stats[name] = { ring: band.length, locks: tufts.length };
}
