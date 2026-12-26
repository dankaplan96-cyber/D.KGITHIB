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
const Q = typeof location === 'undefined' ? '' : (/[?&]hair2512=([^&#]*)/.exec(location.search || '') || [])[1] || '';
export const HAIR2512 = { on: !/(^|,)old(,|$)/.test(Q), plaits: !/(^|,)old-plaits(,|$)/.test(Q), stats: {} };
if (typeof window !== 'undefined') window.__hair2512 = HAIR2512;

// the plaits' path, as people2412.js PLAIT gives it ([height, out, back, half its width] at the ribbon, where it is fullest, near
// the end, the tip), for the head of Lulu's size and place: the ribbon's ring hides inside the ball
const PLAIT5 = [[1.562, 0.152, -0.150, 0.03], [1.38, 0.163, -0.138, 0.052], [1.03, 0.149, -0.106, 0.025], [0.945, 0.145, -0.099, 0.004]];
export const PLAITS2512 = () => (HAIR2512.on && HAIR2512.plaits ? PLAIT5 : null);

// the heads whose hair comes down to the nape with people2412.js nape (as Dallan's does there): the triangles of the cap, its columns
export const nape2512 = (L) => (HAIR2512.on && HAIR2512.plaits && L.hairStyle === 'pigtails' && !L.hat ? [108, 13] : null);

// H: people2412.js's own tools ({ open, put, pieces, inked, solid, far, num, ink, span, round, norm })
export function hair2512(M, H) {
  if (!HAIR2512.on) return;
  const { L } = M;
  if (L.hairStyle === 'pigtails' && !L.hat && HAIR2512.plaits) plaitHead(M, H);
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
