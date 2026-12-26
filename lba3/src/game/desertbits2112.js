// DESERTBITS-2112 (FEEDBACK-REGISTRY row 424; docs/lba-maturity/DESERTBITS-2112.md; the owner, 22.12: Desert Island as
// near LBA2 as we can): three things that stood in the original's spots as something else. Data only (no three.js):
// desert1812/crater.js, desert1812/kesh.js and desertrim2112.js read it, desertbits2112build.js draws.
//   DECK      the bell deck at (−126, −67): the original's wide deck on two fat piles, its gate on the shore, the bell in it
//             (desertpolish3.js calls buildDeck in place of its narrow jetty)
//   LAMP      the horned pillar at (−67, −90.6) is the original's double street lamp (kesh.js KESH_LIGHTS)
//   COFFINS   the School's two tubs are the original's two stone coffins, a figure on each lid (crater.js CRATER_KIT)
// `?desertbits2112=old`: all three as before; `=old-deck`, `=old-lamp`, `=old-coffins`: one of them.
const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desertbits2112') || ''; } catch { return ''; } })();
export const DECK = Q !== 'old' && Q !== 'old-deck', LAMP = Q !== 'old' && Q !== 'old-lamp', COFFINS = Q !== 'old' && Q !== 'old-coffins';
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// the deck: the original's (objects.csv 7: 5.85 × 3.42 m, centre −125.72, −66.98), its top 0.12 m lower, on our plain's
// 1.3 m; the piles (8); the gate (4, 5, 6) across its shore end
export const DK = { x0: -122.80, x1: -128.65, z: -66.98, w: 3.42, top: 1.31, pileX: -127.44, pileZ: 1.05, gate: { x: -122.41, z: -66.69 } };
// the ground at the gate: up to the deck's end, as the original's (ours fell 0.5 m in the last metre before it)
export function bitsGround(x, z, h) {
  if (!DECK || x < -124 || x > -121 || z < -69 || z > -65 || h >= 1.25) return h;
  return h + (1.25 - h) * smooth(-124, -123, x) * smooth(-69, -68, z) * (1 - smooth(-66, -65, z));
}
// beside the deck, where the bed is shallow enough to wade and the rock leaves no bank to come up by: shut to a rail's
// height, so he neither steps off into them nor wades in (further out the sea's own depth stops him). Each stands 0.32 m
// off the deck: with a body 0.4 m round he walks its whole width, to 0.08 m from the edge (nearer, and the boards would not
// carry him: a floor ends 0.05 m in)
export const EDGE = 0.32;
export const DECK_SLOTS = [{ x0: -127, x1: -122.9, z0: -70.0, z1: DK.z - DK.w / 2 - EDGE }, { x0: -127, x1: -122.9, z0: DK.z + DK.w / 2 + EDGE, z1: -64.0 }];
// a round of rock beside the deck, no nearer to it than that (the slots' boxes stand behind it)
export const offDeck = (s) => { if (!DECK || s.x > DK.x0 + 0.2 || s.x < DK.x1) return s; const d = Math.abs(s.z - DK.z) - DK.w / 2 - EDGE; return s.r <= d ? s : { ...s, r: Math.max(0.1, d) }; };
// an old save on the narrow jetty's head, 3 m further out than this deck reaches: onto the deck's end
export function bitsSaneSpot(at, ox, oz) {
  const x = at.x - ox, z = at.z - oz;
  if (!DECK || x > DK.x1 + 0.35 || x < -132.4 || Math.abs(z - DK.z) > 2.2) return null;
  return { x: ox + DK.x1 + 0.9, z: oz + DK.z, a: at.a };
}
