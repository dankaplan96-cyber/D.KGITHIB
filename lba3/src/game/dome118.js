// ORDER-118 (P209, docs/lba-maturity/DOME-118.md): the top of Citadel's west islet, the Dino-Fly's secret, built in Blender
// (tools/blender/dome118_poly.py → assets/poly/dome118.json): an old slate shrine with a sealed door toward the town, a
// perch with its landing ring on the east rim, a nook with a stone shelf for a prize in the south-west, slate outcrops,
// shrubs. The art, loaded at its spot. DOME-209 (7.12, dome209.js, story/dome209.js: the flight there, the puzzle, the
// prize) made it the default: `?dome209=old` builds none of it (the islet bare, as before). One vertex-coloured mesh on the shared VC material (one draw); its simple colliders; W.dome118 { spots } in the
// world's frame (landing, perchPost, prize, nookMouth, door: [x, y, z, a?]).
import * as THREE from 'three';
import { VC } from './kit.js';
import { grained } from './dometex.js';
import { dome118Plates } from './zfight613.js';   // (ZFIGHT-613: the perch's flagstones apart; ?zfight613=old as before)

// DOMEFEET-1712 (tests/feet-on-surface.mjs): his feet were in the islet's drawn stone. Two of the nook's slate outcrops'
// colliders stood 0.3 m under their drawn crowns (walked over, he sank to the knee), and the perch's flagstones lie
// 3-4 cm proud of the ground he stood on there. Each round outcrop's top is raised to its drawn crown (never lowered),
// and each flagstone gets a tread at its own top. ?domefeet1712=old as before
const DOMEFEET1712 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('domefeet1712') !== 'old'; } catch { return true; } })();
// DOME-118b (tests/feet-on-surface.mjs, citadel): the nook's three slate stacks and the capstone over them are drawn as
// stacked plates, but their colliders were three round columns. Off a column's middle his feet were 24-28 cm in the
// capstone (its moss and slate drawn at 2.2-2.3 m, the column's top at its stack's own crown, ~2.0), and the columns
// reached out past the stacks over the ground round them, so he stood on air there, 1.5-2.2 m over the floor. Here the
// three columns go, and the stacks and the capstone get the drawn rock's own shape: read from the asset's mesh at load
// (its triangles round the nook), a height field of 0.15 m cells, each at the drawn top over its middle. Where the
// capstone roofs the hollow, its cell is a slab (its bottom the drawn underside, ~1.8 m: he walks under it into the
// nook as before) and a piece drawn under it (the shelf, a stack's lower plates) has its own cell. Cells of a row
// at one height merged. The asset and its look are untouched. ?dome118b=old: the three columns, as before
const DOME118B = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('dome118b') !== 'old'; } catch { return true; } })();
const NOOK_CELL = 0.15, NOOK_R = 2.75, NOOK_COL = 2.0, NOOK_GAP = 1.0;   // (cell m; the nook's triangles within NOOK_R of its middle; its columns within NOOK_COL of the prize; plates closer than NOOK_GAP one solid)
// the nook's cells in the asset's frame: [{ x, z, hw, hd, top, bottom? }]
function nookCells(pos, n, mid) {
  const [mx, mz] = mid, T = [];
  // (the nook's triangles; not the low shrub by its east side: all its corners within 0.6 m of (-4.2, -10.0))
  for (let t = 0; t < n; t += 3) {
    const cx = (pos[3 * t] + pos[3 * t + 3] + pos[3 * t + 6]) / 3, cz = (pos[3 * t + 2] + pos[3 * t + 5] + pos[3 * t + 8]) / 3;
    if (Math.hypot(cx - mx, cz - mz) > NOOK_R) continue;
    let shrub = true; for (let k = 0; k < 3; k++) if (Math.hypot(pos[3 * (t + k)] + 4.2, pos[3 * (t + k) + 2] + 10.0) > 0.6) shrub = false;
    if (!shrub) T.push(t);
  }
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const t of T) for (let k = 0; k < 3; k++) { const x = pos[3 * (t + k)], z = pos[3 * (t + k) + 2]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  // (a vertical line's crossings: [y, +1 a face looking up (into the rock going down), -1 looking down], top first)
  const cross = (x, z) => {
    const out = [];
    for (const t of T) {
      const ax = pos[3 * t], ay = pos[3 * t + 1], az = pos[3 * t + 2], bx = pos[3 * t + 3], by = pos[3 * t + 4], bz = pos[3 * t + 5], cx = pos[3 * t + 6], cy = pos[3 * t + 7], cz = pos[3 * t + 8];
      if (x < Math.min(ax, bx, cx) || x > Math.max(ax, bx, cx) || z < Math.min(az, bz, cz) || z > Math.max(az, bz, cz)) continue;
      const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(d) < 1e-9) continue;
      const l1 = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, l2 = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, l3 = 1 - l1 - l2;
      if (l1 < 0 || l2 < 0 || l3 < 0) continue;
      out.push([l1 * ay + l2 * by + l3 * cy, (bz - az) * (cx - ax) - (bx - ax) * (cz - az) > 0 ? 1 : -1]);
    }
    return out.sort((a, b) => b[0] - a[0]);
  };
  // (the solids along it, top first, the plates of a stack (overlapping, or closer than NOOK_GAP) one: [top, bottom])
  const solids = (x, z) => {
    const S = []; let depth = 0, top = 0;
    for (const [y, s] of cross(x, z)) { if (s > 0) { if (depth++ === 0) top = y; } else if (depth > 0 && --depth === 0) S.push([top, y]); }
    if (depth > 0) S.push([top, 0]);
    const M = [];
    for (const v of S) { const L = M[M.length - 1]; if (L && L[1] - v[0] < NOOK_GAP) L[1] = Math.min(L[1], v[1]); else M.push([...v]); }
    return M;
  };
  const rows = new Map();   // (key: row j and layer; [i, top, bottom|null])
  const i0 = Math.floor(x0 / NOOK_CELL), i1 = Math.floor(x1 / NOOK_CELL), j0 = Math.floor(z0 / NOOK_CELL), j1 = Math.floor(z1 / NOOK_CELL);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const M = solids((i + 0.5) * NOOK_CELL, (j + 0.5) * NOOK_CELL);
    if (!M.length || M[0][0] < 0.04) continue;   // (none, or flush with the ground)
    const slab = M[0][1] > 0.3;   // (a roof over open floor: the capstone over the hollow)
    const add = (layer, top, bottom) => { const k = j * 2 + layer; if (!rows.has(k)) rows.set(k, []); rows.get(k).push([i, top, bottom]); };
    add(0, M[0][0], slab ? M[0][1] : null);
    if (slab && M[1] && M[1][0] >= 0.04) add(1, M[1][0], null);   // (the piece under the roof: the shelf, a stack's lower plates)
  }
  const out = [];
  for (const [k, list] of rows) {
    const j = Math.floor(k / 2);
    for (let s = 0; s < list.length;) {
      let e = s, hi = list[s][1], lo = list[s][2];
      while (e + 1 < list.length && list[e + 1][0] === list[e][0] + 1 && Math.abs(list[e + 1][1] - list[s][1]) <= 0.03 && (list[e + 1][2] == null) === (lo == null)) { e++; hi = Math.max(hi, list[e][1]); if (lo != null) lo = Math.max(lo, list[e][2]); }
      out.push({ x: (list[s][0] + list[e][0] + 1) / 2 * NOOK_CELL, z: (j + 0.5) * NOOK_CELL, hw: (list[e][0] - list[s][0] + 1) * NOOK_CELL / 2, hd: NOOK_CELL / 2, top: hi, bottom: lo });
      s = e + 1;
    }
  }
  return out;
}

export const DOME209 = (() => { try { const v = new URLSearchParams(globalThis.location?.search || '').get('dome209') || ''; return v !== 'old' && v !== '0'; } catch { return true; } })();

const unb64 = (s, T) => { const b = Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); return new T(b.buffer, b.byteOffset, b.byteLength / T.BYTES_PER_ELEMENT); };
const _c = new THREE.Color();

export function loadDome118(W, root) {
  if (!DOME209 || typeof fetch === 'undefined') return;
  fetch('assets/poly/dome118.json').then((r) => (r.ok ? r.json() : null)).then((D) => {
    if (!D) return;
    const [ox, oy, oz] = D.frame.origin, n = D.n;
    const P = unb64(D.pos, Int16Array), N = unb64(D.nrm, Int8Array), C8 = unb64(D.col, Uint8Array);
    const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let k = 0; k < n * 3; k++) { pos[k] = P[k] / 2000; nrm[k] = N[k] / 127; }
    const plates = DOMEFEET1712 ? [] : null;
    dome118Plates(pos, D.spots?.landing, plates);
    for (let k = 0; k < n; k++) { _c.setRGB(C8[3 * k] / 255, C8[3 * k + 1] / 255, C8[3 * k + 2] / 255, THREE.SRGBColorSpace); col[3 * k] = _c.r; col[3 * k + 1] = _c.g; col[3 * k + 2] = _c.b; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, grained(VC())); m.name = 'dome118'; m.position.set(ox, oy, oz); m.castShadow = true; m.receiveShadow = true;
    root.add(m);
    // (DOMEFEET-1712: an outcrop's crown, the highest drawn point within 0.4 of its radius of its middle)
    const crown = (c) => { let y = -Infinity; const r2 = (c.r * 0.4) ** 2; for (let k = 0; k < n; k++) { const dx = pos[3 * k] - c.x, dz = pos[3 * k + 2] - c.z; if (dx * dx + dz * dz < r2 && pos[3 * k + 1] > y) y = pos[3 * k + 1]; } return y; };
    const pz = D.spots?.prize, nook = DOME118B && pz ? nookCells(pos, n, [pz[0], pz[2]]) : null;
    for (const c of D.colliders) {
      if (nook && c.type === 'cyl' && Math.hypot(c.x - pz[0], c.z - pz[2]) < NOOK_COL) continue;   // (DOME-118b: the nook's stacks, as cells below)
      const top = DOMEFEET1712 && c.type === 'cyl' && c.r > 0.5 && c.r < 2 ? Math.max(c.top, crown(c)) : c.top;
      W.physics.add({ ...c, x: c.x + ox, z: c.z + oz, top: top + oy, seeThrough: true });
    }
    for (const q of nook || []) W.physics.add({ type: 'box', x: q.x + ox, z: q.z + oz, hw: q.hw, hd: q.hd, rot: 0, top: q.top + oy, ...(q.bottom != null ? { bottom: q.bottom + oy } : {}), seeThrough: true, rockToe: true, nook118: true });
    for (const p of plates || []) W.physics.add({ type: 'cyl', x: p.cx + ox, z: p.cz + oz, r: p.r * 0.9, top: p.top + oy, tread: true, seeThrough: true });
    const spots = {};
    for (const [k, s] of Object.entries(D.spots)) spots[k] = [s[0] + ox, s[1] + oy, s[2] + oz, ...s.slice(3)];
    W.dome118 = { mesh: m, spots, tris: D.tris, origin: [ox, oy, oz], col8: C8 };   // (col8: the asset's own colour bytes, by which dome209.js finds the door's slab)
  }).catch(() => {});
}
