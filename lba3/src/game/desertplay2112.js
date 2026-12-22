// DESERTPLAY-2112 (docs/lba-maturity/DESERTPLAY-2112.md): faults found walking chapter 4's route on Desert Island from
// the play camera, fixed at their cause. Each one is a flag here; `?desertplay2112=old` brings back every one as before,
// and `?desertplay2112=old-<name>` (several joined by commas) only that one. Read once, at load.
//   hall   The pupils' dormitory west of Tali's court (desertold.js, HALL on the ground): its sill is set from the sand
//          at its door, but on the dune's side (south) the sand stood up to 0.25 m over the stone course round its foot
//          and a rock-painted strip of ground ran up over it. The ground round the hall (not before its door, where the
//          sill is read) now stays under the course and rises from it at a walkable slope; the hall is where it was.
//   pipe   The wind-pump's pipe to the oasis (desert.js): 14 m of iron tube from the tank's side, up to 3 m over the
//          sand, held by nothing between the tank and the outlet. Two timber trestles (the tank's own wood) now carry it,
//          clear of the joint he pushes home; each with a thin collider.
import * as THREE from 'three';
import { bbox, cyl } from './kit.js';
import { HALL, hallAt } from './desert1812/crater.js';

const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desertplay2112') || ''; } catch { return ''; } })();
const off = (name) => Q === 'old' || Q.split(',').includes('old-' + name);

export const DPL2112 = { hall: !off('hall'), pipe: !off('pipe') };

// the dormitory's ground (desert.js heightFn, last): round the hall, never over its course's underside (the sill as
// desertold.js sets it, from the sand at the door, less 0.35 m), rising 0.8 m a metre away from the course up to 2.5 m
// out; inside the walls as well (unseen). The threshold's patch, where desertold.js reads the sand for the sill, is
// left as it is, so the sill stays the same. `fn` is heightFn (the sill read once, with this rule off meanwhile).
const HOLD = { out: 2.5, slope: 0.8, under: 0.35 };
let hallSill0 = null, busy = false;
export function hallGround(x, z, h, fn) {
  if (!DPL2112.hall || !HALL.ground || busy) return h;
  const r = HALL.ry || 0, c = Math.cos(r), s = Math.sin(r), dx = x - HALL.x, dz = z - HALL.z;
  if (Math.abs(dx) > 12 || Math.abs(dz) > 12) return h;
  const lx = c * dx - s * dz, lz = s * dx + c * dz, hw = HALL.w / 2 + 0.25, hd = HALL.d / 2 + 0.25, dz0 = -HALL.d / 2;
  const d = Math.max(Math.abs(lx) - hw, Math.abs(lz) - hd);
  if (d > HOLD.out) return h;
  if (Math.abs(lx) < 2.7 && lz < dz0 + 1.0 && lz > dz0 - 2.5) return h;   // (the threshold's patch, wide enough that the 1 m grid under desertold.js's samples is untouched)
  if (hallSill0 == null) {
    busy = true;
    const H = (a, b) => { const [wx, wz] = hallAt(a, b); return fn(wx, wz); };
    let sill = H(0, dz0 - 1.2) + 0.05;
    for (const u of [-1.6, 0, 1.6]) for (const v of [-0.2, -0.8, -1.4]) sill = Math.max(sill, H(u, dz0 + v) + 0.05);
    hallSill0 = sill; busy = false;
  }
  const cap = hallSill0 - HOLD.under + Math.max(0, d) * HOLD.slope;
  return Math.min(h, cap);
}

// trestles under the pump's pipe: `pts` the tube's three points (desert.js), `keep` [x, z, r] places to stay clear of
// (the joint). A trestle where the pipe is 1.2 m or more over the sand, 3 m apart at least; each two splayed legs across
// the pipe, a cross bar under it and a saddle. The pipe is the same curve as kit.js tube's.
export function pipeTrestles({ B, col, H, wood, pts, keep = [] }) {
  if (!DPL2112.pipe) return [];
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.1), R = 0.09;
  const out = [];
  let last = null;
  for (let i = 1; i < 40; i++) {
    const u = i / 40, p = curve.getPointAt(u), g = H(p.x, p.z), gap = p.y - R - g;
    if (gap < 1.2) continue;
    if (keep.some(([kx, kz, kr]) => Math.hypot(p.x - kx, p.z - kz) < kr)) continue;
    if (last && Math.hypot(p.x - last.x, p.z - last.z) < 3.0) continue;
    if (Math.hypot(p.x - pts[0][0], p.z - pts[0][2]) < 2.6) continue;   // (by the tank its own stilts are near)
    const t = curve.getTangentAt(u), yaw = Math.atan2(t.x, t.z), cx = Math.cos(yaw), sx = Math.sin(yaw);   // (across the pipe: (cx, −sx))
    const top = p.y - R, spread = 0.45 + 0.12 * gap, feet = [];
    for (const s of [-1, 1]) {
      const fx = p.x + s * spread * cx, fz = p.z - s * spread * sx, fg = Math.min(g, H(fx, fz)) - 0.15;
      const hx = p.x + s * 0.2 * cx, hz = p.z - s * 0.2 * sx, len = Math.hypot(hx - fx, top - 0.12 - fg, hz - fz);
      const leg = cyl(0.055, 0.065, len, 6, 0);
      const m = new THREE.Mesh(leg); m.position.set((fx + hx) / 2, (fg + top - 0.12) / 2, (fz + hz) / 2);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(hx - fx, top - 0.12 - fg, hz - fz).normalize());
      const e = new THREE.Euler().setFromQuaternion(m.quaternion);
      B.add(leg, wood, m.position.x, m.position.y, m.position.z, e.x, e.y, e.z);
      col({ type: 'cyl', x: fx, z: fz, r: 0.12, top: H(fx, fz) + 1.0, noStand: true, seeThrough: true });
      feet.push({ x: fx, z: fz, y: fg });
    }
    B.add(bbox(0.62, 0.1, 0.14, 0.01, 1), wood, p.x, top - 0.08, p.z, 0, yaw, 0);   // (the cross bar, the pipe on it)
    B.add(bbox(0.08, 0.1, 0.22, 0.01, 1), wood, p.x + 0.13 * cx, top - 0.0, p.z - 0.13 * sx, 0, yaw, 0);
    B.add(bbox(0.08, 0.1, 0.22, 0.01, 1), wood, p.x - 0.13 * cx, top - 0.0, p.z + 0.13 * sx, 0, yaw, 0);
    last = p; out.push({ x: p.x, z: p.z, y: p.y, gap: +gap.toFixed(2), feet });
  }
  return out;
}
