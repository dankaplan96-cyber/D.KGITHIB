// ZFIGHT-613 (CLUTTER-613 part 5, docs/lba-maturity/CLUTTER-613.md): two faces in one plane that flicker, found by
// tests/worldfit.mjs (3) in two Blender pieces. Each fix moves the one face apart from the other, in the piece's own
// frame as it loads, and is what its Blender script now builds (so a rebuilt asset needs none of it: each fix does
// nothing where the faces are already apart). On by default; `?zfight613=old` draws both pieces as before. Geometry
// only: no collider, spot or saved state changes.
//   dome118.js     the west islet's perch (Citadel, the Dino-Fly's secret): its 26 flagstones were all cut to one top,
//                  0.03 m, and overlap; where two overlap, two slate tones fought. A stone laid over an earlier one now
//                  lies 4 mm higher than it (at most 3 steps, 12 mm; the landing's chalk ring stays above them all)
//   props613.js    DRESS-139's hive frames (Mosquibee, by the house the hives stand at): each frame's comb was 3 cm thick
//                  in a 2.5 cm frame, its faces 2.5 mm proud of the wood (in one plane at any distance). The comb is
//                  4 cm thick: 7.5 mm proud on each side
const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('zfight613'); } catch { return null; } })();
export const ZFIGHT613 = Q !== 'old';

const TOP = 0.03, STEP = 0.004, EPS = 0.0006;
// dome118's perch plates (dome118_poly.py `plate`: a 6-sided prism, 20 triangles: bottom fan 4, top fan 4, sides 12),
// found by their top fans at TOP within 3.2 m of the landing; pos is the asset's local positions (non-indexed), changed
// in place. Returns how many plates were lifted.
export function dome118Plates(pos, landing, out = null) {   // (out: every plate found, { cx, cz, r, top }, for DOMEFEET-1712's treads)
  if (!ZFIGHT613 || !landing) return 0;
  const nt = pos.length / 9, y = (t, v) => pos[t * 9 + v * 3 + 1];
  const flatTop = (t) => t >= 0 && t < nt && y(t, 0) > TOP - EPS && y(t, 0) < TOP + EPS && Math.abs(y(t, 1) - y(t, 0)) < EPS && Math.abs(y(t, 2) - y(t, 0)) < EPS;
  const same = (a, b) => Math.abs(pos[a * 9] - pos[b * 9]) < 1e-4 && Math.abs(pos[a * 9 + 2] - pos[b * 9 + 2]) < 1e-4;
  const plates = [];
  for (let t = 4; t + 16 <= nt; t++) {
    if (![0, 1, 2, 3].every((k) => flatTop(t + k) && same(t, t + k))) continue;
    let cx = 0, cz = 0;
    for (let k = 0; k < 12; k++) { cx += pos[t * 9 + k * 3]; cz += pos[t * 9 + k * 3 + 2]; }
    cx /= 12; cz /= 12;
    if (Math.hypot(cx - landing[0], cz - landing[2]) > 3.2) continue;
    let r = 0; for (let k = 0; k < 12; k++) r = Math.max(r, Math.hypot(pos[t * 9 + k * 3] - cx, pos[t * 9 + k * 3 + 2] - cz));
    // (the whole prism round the same middle, else it is not one of these plates)
    let ok = true; for (let k = -12; k < 48 && ok; k++) { const i = t * 9 + k * 3; ok = Math.hypot(pos[i] - cx, pos[i + 2] - cz) < r + 0.05; }
    if (ok) plates.push({ t, cx, cz, r });
    t += 3;
  }
  // (laid in order: a plate over an earlier one lies a step above it; the circles round them stand in for their shapes,
  //  so a step may be taken where the corners only nearly meet)
  let n = 0;
  for (let i = 0; i < plates.length; i++) {
    const p = plates[i]; p.lv = 0;
    for (let j = 0; j < i; j++) { const o = plates[j]; if (Math.hypot(p.cx - o.cx, p.cz - o.cz) < p.r + o.r) p.lv = Math.max(p.lv, o.lv + 1); }
    if (!p.lv) continue;
    n++;
    for (let k = -12; k < 48; k++) { const i3 = p.t * 9 + k * 3 + 1; if (Math.abs(pos[i3] - TOP) < EPS) pos[i3] = TOP + p.lv * STEP; }
  }
  if (out) for (const p of plates) out.push({ cx: p.cx, cz: p.cz, r: p.r, top: TOP + p.lv * STEP });
  return n;
}

// a kit piece's slot positions (metres, the piece's frame) as drawn: the hive frames' comb 4 cm thick, each about its
// frame's middle (-0.3 + 0.12 k along x). A copy where changed; the same array otherwise.
export function kitSlot613(name, kind, arr) {
  if (!ZFIGHT613 || name !== 'hiveFrames' || kind !== 'stone') return arr;
  const out = new Float32Array(arr);
  for (let i = 0; i < out.length; i += 3) {
    const c = Math.round((out[i] + 0.3) / 0.12) * 0.12 - 0.3, d = out[i] - c;
    if (Math.abs(Math.abs(d) - 0.015) < 0.001) out[i] = c + Math.sign(d) * 0.02;
  }
  return out;
}
