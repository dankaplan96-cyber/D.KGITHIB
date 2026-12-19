// PLACES-164 §4 (the owner's brief, "the Whispering Cliffs: know the way by its motion"): a rising stone gives itself away
// a moment before it moves: sand runs off its rim (two small puffs, no sound needed). The cliffs' stepping stones
// (world.js) and the crystal gallery's (underground.js) start PRE seconds earlier so the sign comes first; the same sign
// both places, bigger in the gallery. ?places164=old: no sign, the old timing.
import { PLACES164 } from './places164.js';
export const SAND_PRE = PLACES164 ? 0.6 : 0;
// s: a stone with its clock s.t (< 0: not moving yet); x, y, z: its rim's centre where the sand shows; r: its radius
export function sandCue(s, x, y, z, r, color = '#cdb98a', n = 5) {
  if (!PLACES164 || s.t >= 0 || s.t < -SAND_PRE) return;
  const P = globalThis.game?.particles; if (!P) return;
  const k = s.t < -SAND_PRE / 2 ? 1 : 2;   // (two puffs: as the window opens, and halfway)
  if ((s.sand || 0) >= k) return; s.sand = k;
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + k * 0.7; P.burst(x + Math.cos(a) * r, y, z + Math.sin(a) * r, color, n, 1.1); }
}
