// BREAKWATER-2012 (docs/lba-maturity/DESERT-1812-D5.md "BREAKWATER-2012"). The owner, 20.12, on HARBOURFLAT's
// breakwater: flat there is fine, "but not the way you did" — its slabs read as bricks (the dressed `stone` texture's
// block joints). The slabs stay as HARBOURFLAT laid them (desertflat.js hfSlabs: the same boxes on the same colliders,
// so his feet stay right); only their paving changes: large irregular stones of an old harbour mole, set close in a
// sandy joint, no straight joint line and no grid, calm tones with a little wear. One canvas texture (512 px for 6 m,
// the slabs' repeat), one material, made once. ?breakwater2012=old: HARBOURFLAT's flagstones.
//   BW2012          on (HARBOURFLAT on and not ?breakwater2012=old)
//   bwPaving()      the slabs' material
import * as THREE from 'three';
import { HF } from './desertflat.js';
import { BREAKWATER } from './desert1812/harbour.js';   // (BWROCK-2012: the revetment round its axis)

export const BW2012 = HF && (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('breakwater2012') !== 'old'; } catch { return true; } })();

const N = 512;   // (px for one repeat: 6 m, desertd5.js put's slab tile; 85 px a metre)
const rnd = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// the stones: sites spaced by their own sizes (0.55–1.3 m across), each one cell of the wrapped Voronoi diagram
function stones(r) {
  const S = [];
  for (let k = 0; k < 6000 && S.length < 70; k++) {
    const x = r() * N, y = r() * N, rad = 30 + r() * 34;
    let ok = true;
    for (const q of S) { let dx = Math.abs(q.x - x), dy = Math.abs(q.y - y); dx = Math.min(dx, N - dx); dy = Math.min(dy, N - dy); if (Math.hypot(dx, dy) < (rad + q.rad) * 0.82) { ok = false; break; } }
    if (ok) S.push({ x, y, rad });
  }
  const all = [];
  for (const q of S) for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) all.push([q.x + ox, q.y + oy]);
  for (const q of S) {
    let poly = [[q.x - 160, q.y - 160], [q.x + 160, q.y - 160], [q.x + 160, q.y + 160], [q.x - 160, q.y + 160]];
    for (const [px, py] of all) {
      if ((px === q.x && py === q.y) || Math.abs(px - q.x) > 200 || Math.abs(py - q.y) > 200) continue;
      const mx = (px + q.x) / 2, my = (py + q.y) / 2, nx = px - q.x, ny = py - q.y, side = (p) => (p[0] - mx) * nx + (p[1] - my) * ny;
      const out = [];
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length], sa = side(a), sb = side(b);
        if (sa <= 0) out.push(a);
        if ((sa < 0) !== (sb < 0) && sa !== sb) { const t = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
      }
      poly = out;
    }
    q.poly = poly;
  }
  return S;
}

function paint() {
  const c = document.createElement('canvas'); c.width = c.height = N;
  const x = c.getContext('2d'), r = rnd(2012);
  const wrap = (fn) => { for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) fn(ox, oy); };
  // the joints: packed sand and grit, darker than the stones
  x.fillStyle = '#7f7664'; x.fillRect(0, 0, N, N);
  for (let i = 0; i < 1400; i++) { x.fillStyle = r() < 0.5 ? 'rgba(150,136,108,0.35)' : 'rgba(70,62,50,0.3)'; x.fillRect(r() * N, r() * N, 2, 2); }
  const TONES = ['#b4a891', '#aa9e88', '#bdb19b', '#a2967f', '#b0a48a', '#a69c8c', '#b8ab92', '#9e9584'];
  for (const q of stones(r)) {
    // each stone: its cell drawn in, the joint 3–7 px wide, its corners worn round and its edges a little irregular
    const P = q.poly; if (P.length < 3) continue;
    let cx = 0, cy = 0; for (const p of P) { cx += p[0]; cy += p[1]; } cx /= P.length; cy /= P.length;
    const pts = [];
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      const ex = b[0] - a[0], ey = b[1] - a[1], el = Math.hypot(ex, ey) || 1;
      for (const t of [0.0, 0.33, 0.66]) {
        const j = t ? (r() - 0.5) * Math.min(8, el * 0.12) : 0;   // (the edge's middle points pushed a little across it: no straight joint)
        const px = a[0] + ex * t - ey / el * j, py = a[1] + ey * t + ex / el * j, d = Math.hypot(px - cx, py - cy) || 1, g = 2.0 + r() * 2.2;
        pts.push([px - (px - cx) / d * g, py - (py - cy) / d * g]);
      }
    }
    const tone = TONES[(r() * TONES.length) | 0];
    const path = (ox, oy) => {
      x.beginPath();
      const m = (i) => { const a = pts[i % pts.length], b = pts[(i + 1) % pts.length]; return [(a[0] + b[0]) / 2 + ox, (a[1] + b[1]) / 2 + oy]; };
      const s = m(0); x.moveTo(s[0], s[1]);
      for (let i = 1; i <= pts.length; i++) { const p = pts[i % pts.length], e = m(i); x.quadraticCurveTo(p[0] + ox, p[1] + oy, e[0], e[1]); }
      x.closePath();
    };
    wrap((ox, oy) => {
      path(ox, oy); x.fillStyle = tone; x.fill();
      // worn: a lighter middle where feet pass, a soft darker rim
      const gr = x.createRadialGradient(cx + ox - q.rad * 0.2, cy + oy - q.rad * 0.25, 2, cx + ox, cy + oy, q.rad * 1.3);
      gr.addColorStop(0, 'rgba(236,226,204,0.07)'); gr.addColorStop(0.8, 'rgba(236,226,204,0)'); gr.addColorStop(1, 'rgba(40,34,26,0.10)');
      x.fillStyle = gr; x.fill();
      x.strokeStyle = 'rgba(52,46,38,0.25)'; x.lineWidth = 1.0; x.stroke();
    });
    // its own mottling: two or three soft patches inside it
    for (let k = 0; k < 3; k++) { const px = cx + (r() - 0.5) * q.rad, py = cy + (r() - 0.5) * q.rad, rr = q.rad * (0.3 + r() * 0.35), dark = r() < 0.5;
      wrap((ox, oy) => { path(ox, oy); x.save(); x.clip(); const g = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, rr); g.addColorStop(0, dark ? 'rgba(80,70,56,0.12)' : 'rgba(232,222,200,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px + ox - rr, py + oy - rr, rr * 2, rr * 2); x.restore(); }); }
    // a fine crack across one stone in four, along its long way
    if (r() < 0.25) {
      const a = r() * Math.PI, L = q.rad * 0.7; let px = cx - Math.cos(a) * L, py = cy - Math.sin(a) * L; const seg = [[px, py]];
      for (let k = 0; k < 5; k++) { px += Math.cos(a) * L * 0.4 + (r() - 0.5) * 6; py += Math.sin(a) * L * 0.4 + (r() - 0.5) * 6; seg.push([px, py]); }
      wrap((ox, oy) => { x.beginPath(); seg.forEach(([u, v], k) => (k ? x.lineTo(u + ox, v + oy) : x.moveTo(u + ox, v + oy))); x.strokeStyle = 'rgba(60,52,42,0.4)'; x.lineWidth = 1.1; x.stroke(); });
    }
  }
  // weathering over the whole: a few broad soft patches and a fine grain, low contrast
  for (let i = 0; i < 14; i++) { const px = r() * N, py = r() * N, rr = 40 + r() * 90, dark = r() < 0.5;
    wrap((ox, oy) => { const g = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, rr); g.addColorStop(0, dark ? 'rgba(70,62,50,0.10)' : 'rgba(230,220,196,0.09)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px + ox - rr, py + oy - rr, rr * 2, rr * 2); }); }
  for (let i = 0; i < 2600; i++) { x.fillStyle = r() < 0.5 ? 'rgba(220,210,188,0.18)' : 'rgba(60,52,40,0.16)'; x.fillRect(r() * N, r() * N, 1, 1); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.name = 'bwPaving';
  return t;
}

let MAT = null;
export function bwPaving() {
  if (MAT) return MAT;
  MAT = new THREE.MeshStandardMaterial({ map: paint(), color: '#ffffff', roughness: 0.9 });
  MAT.name = 'bwPaving';
  return MAT;
}

// the breakwater's rubble (the kit's crest pieces under the slabs, as hfCrest left them): the island's calm cliff stone
// over its baked colours, so the flanks read as rough stone, not flat colour. A box projection in world metres (the
// texture's 4.5 m, TILE.cliff); the colours divided by the texture's mean tone (calmCliff's #8e8796), so the rock keeps
// the kit's tone. One material; each placed copy once (hfCrest's copy, cached per placement)
const CREST = new Set(['bwCorner', 'bwRun', 'bwEnd']), DONE = new WeakSet();
const MEAN = [0.270, 0.242, 0.305], TILE = 4.5;
export const bwRough = (name) => BW2012 && CREST.has(name);
export function bwRock(g, at) {
  if (!g || DONE.has(g)) return g;
  const P = g.attributes.position, Nn = g.attributes.normal, C = g.attributes.color, uv = new Float32Array(P.count * 2);
  const cs = Math.cos(at.ry), sn = Math.sin(at.ry);
  for (let i = 0; i < P.count; i++) {
    const lx = P.getX(i), y = P.getY(i), lz = P.getZ(i), x = at.x + cs * lx + sn * lz, z = at.z - sn * lx + cs * lz;
    const nx = cs * Nn.getX(i) + sn * Nn.getZ(i), ny = Nn.getY(i), nz = -sn * Nn.getX(i) + cs * Nn.getZ(i);
    const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
    let u, v;
    if (ay > ax && ay > az) { u = x; v = z; } else if (ax > az) { u = z; v = y; } else { u = x; v = y; }
    uv[i * 2] = u / TILE; uv[i * 2 + 1] = v / TILE;
    if (C) C.setXYZ(i, Math.min(1, C.getX(i) / MEAN[0] * 0.92), Math.min(1, C.getY(i) / MEAN[1] * 0.92), Math.min(1, C.getZ(i) / MEAN[2] * 0.92));
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  if (C) C.needsUpdate = true;
  DONE.add(g);
  return g;
}
let ROCK = null;
export function bwRockMat(textures) {
  if (ROCK) return ROCK;
  ROCK = new THREE.MeshStandardMaterial({ map: textures().cliff, color: '#ffffff', roughness: 0.92, vertexColors: true });
  ROCK.name = 'bwRock';
  return ROCK;
}

// BWROCK-2012 (docs/lba-maturity/BWROCK-2012.md). The owner, 20.12, on the breakwater: "make the sides rock, not sand".
// Under HARBOURFLAT the kit's flanks lie under the ground (hfCrest), and the ground's slope from the crest's bed (2.35)
// down to the water is the island's sand. Here a rock revetment is laid over that slope on every side: one strip round
// the whole breakwater (the arm's south side from the root's sand ramp, the corner, the leg's west side, round the
// green lighthouse's pad, the leg's east side, the corner's inner side, the arm's north side and round its east end),
// each row from under the slabs' edge out to where the ground goes under -0.45 m (the sea -0.2), or flattens on a dry
// beach. It follows the drawn ground (H, terrain.heightAt) 5 cm up (more where the ground bulges), with rounded boulders up to 0.18 m over it (cells of a
// world-space Voronoi pattern, 1.4 m), flat facets, the cliff texture and the desert's dark grey-brown rock, wetter
// tones at the waterline. The ground, the colliders and the walk stay as they were: he walks the same slope, at most
// 0.23 m into a boulder's top. bwRockMat (the rubble's material): no new material, no new texture, no new draw.
// ?bwrock2012=old: the sand slopes as before
//   BWROCK              on (BREAKWATER-2012 on and not ?bwrock2012=old)
//   bwRevetment(H)      the revetment's geometry, room-local (desertd5.js adds it to the batch with bwRockMat)
//   BWR                 its numbers, for tests/bwrock2012.mjs
export const BWROCK = BW2012 && (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('bwrock2012') !== 'old'; } catch { return true; } })();
export const BWR = { lift: 0.05, bump: 0.18, cell: 1.4, sea: -0.2, toe: -0.45, rays: 0, tris: 0, S0: 17 };
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (i, k, n) => { let h = Math.imul(i * 374761393 + k * 668265263 + n * 2147483647, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// the boulders: the nearest two cells' distances (f1, f2), the nearest's tone and height
function cellAt(x, z) {
  const C = BWR.cell, i0 = Math.floor(x / C), k0 = Math.floor(z / C);
  let f1 = Infinity, f2 = Infinity, id = null;
  for (let i = i0 - 1; i <= i0 + 1; i++) for (let k = k0 - 1; k <= k0 + 1; k++) {
    const sx = (i + 0.15 + 0.7 * hash(i, k, 1)) * C, sz = (k + 0.15 + 0.7 * hash(i, k, 2)) * C, d = Math.hypot(x - sx, z - sz);
    if (d < f1) { f2 = f1; f1 = d; id = [i, k]; } else if (d < f2) f2 = d;
  }
  return { f1, f2, tone: hash(id[0], id[1], 3), hi: 0.55 + 0.45 * hash(id[0], id[1], 4) };
}
// the desert's dark rock (the kit's breakwater: dark grey-brown), sRGB; the joints and the wet foot darker
const TONES = ['#6c6258', '#776b5e', '#62594f', '#807365', '#5d554c', '#71685d'].map((h) => new THREE.Color(h));
const JOINT = new THREE.Color('#3f3832');
// the rays round the breakwater, in order: { ox, oz, nx, nz, din (0.4 m inside the slabs' edge), max, cap (4 cm under
// the slabs' underside: the runs' 2.64 - 0.16, the pad's 2.88 - 0.16) }
const S_RUN = 2.44, S_PAD = 2.68;
function rays() {
  const { pivot: [px, pz], phi: f, runs } = BREAKWATER, c = Math.cos(f), s = Math.sin(f), L = 6 * runs, STEP = 0.4, IN = 1.9, QE = 7.9;
  const B = [px + 5 * c, pz + 5 * s], A = [px + 5 * s, pz - 5 * c], K = [px + 5 * c + 5 * s, pz + 5 * s - 5 * c];
  const R = [], add = (ox, oz, nx, nz, din, max = 7, pad = false, full = false) => R.push({ ox, oz, nx, nz, din, max, cap: pad ? S_PAD : S_RUN, full });
  const along = (from, to, fn) => { const n = Math.max(1, Math.ceil(Math.abs(to - from) / STEP)); for (let k = 0; k < n; k++) fn(from + (to - from) * k / n); };
  const arc = (t0, t1, r, fn) => { const n = Math.max(2, Math.ceil(Math.abs(t1 - t0) * r / STEP)); for (let k = 0; k < n; k++) fn(t0 + (t1 - t0) * k / n); };
  const sq = (half, phi) => half / Math.max(Math.abs(Math.cos(phi)), Math.abs(Math.sin(phi))) - 0.4;   // (a square pad's edge along a ray, 0.4 m in)
  const south = Math.atan2(c, -s), west = south + Math.PI / 2, north = west + Math.PI / 2, east = north + Math.PI / 2;   // (as atan2(z, x))
  along(BWR.S0, 0, (t) => add(B[0] + c * t, B[1] + s * t, -s, c, IN, Math.min(7, 0.9 + (BWR.S0 - t) * 2.4)));       // the arm's south side, from the root's ramp west (its end a slant, not a cut)
  arc(south, west, 10, (th) => add(K[0] + 5 * Math.cos(th), K[1] + 5 * Math.sin(th), Math.cos(th), Math.sin(th), IN));   // the corner's outer side
  along(0, QE, (q) => add(A[0] + s * q, A[1] - c * q, -c, -s, IN, 7, q > 5.8));                                               // the leg's west side
  arc(west, east, 7, (th) => add(A[0] + s * QE, A[1] - c * QE, Math.cos(th), Math.sin(th), sq(2.2, th - north), 7, true));  // round the green lighthouse's pad
  along(QE, 0, (q) => add(A[0] + s * q, A[1] - c * q, c, s, IN, Math.min(7, 5.05 + q - IN), q > 5.8, q < 3));   // the leg's east side (to the inner corner's bisector)
  arc(west, south, 5, (th) => add(K[0] + 5 * Math.cos(th), K[1] + 5 * Math.sin(th), -Math.cos(th), -Math.sin(th), IN, 4.95 - IN, false, true));   // the corner's inner side (to its centre)
  along(0, L - 2.3, (t) => add(B[0] + c * t, B[1] + s * t, s, -c, IN, Math.min(7, 5.05 + t - IN), false, t < 3));                   // the arm's north side (from the bisector)
  arc(north - 2 * Math.PI, east - 2 * Math.PI, 7, (th) => add(B[0] + c * (L - 2.3), B[1] + s * (L - 2.3), Math.cos(th), Math.sin(th), sq(2.3, th - east)));   // round its east end, to the root's ramp
  { const th = east - 2 * Math.PI; add(B[0] + c * (L - 2.3), B[1] + s * (L - 2.3), Math.cos(th), Math.sin(th), sq(2.3, 0)); }
  return R;
}
export function bwRevetment(H) {
  const R = rays(), N = 12, S = BWR, col = new THREE.Color();
  // each ray's reach: out to where the ground goes under the toe's level, or where it flattens on a dry beach
  for (const r of R) {
    let d = r.din + 0.6, end = r.din + r.max;
    for (; d < r.din + r.max; d += 0.2) {
      const h = H(r.ox + r.nx * d, r.oz + r.nz * d), hb = H(r.ox + r.nx * (d - 0.6), r.oz + r.nz * (d - 0.6));
      if (h < S.toe) { end = d + 0.2; break; }
      if (d > r.din + 1.2 && h > 0.15 && h < 0.7 && hb - h < 0.12) { end = d; break; }   // (a dry beach; a wet flat at the waterline is covered on to the toe)
    }
    r.out = r.full ? r.din + r.max : Math.min(r.din + r.max, end);   // (the inner corner whole, to its centre and the bisector: no shallow sand wedge between its sides)
  }
  // the toe's line smoothed along the strip (no spikes from one ray to the next), a little irregular
  const o = R.map((r) => r.out);
  R.forEach((r, i) => { if (r.full) return; let a = 0, w = 0; for (let k = -3; k <= 3; k++) { const q = o[i + k]; if (q != null) { a += q; w++; } } r.out = Math.max(r.din + 0.8, Math.min(r.din + r.max, Math.max(o[i], a / w) + 0.15 + 0.09 * Math.sin(i * 0.37) + 0.06 * Math.sin(i * 1.13))); });   // (never short of its own toe)
  // the grid: P[i][j]. Its first two rows under the slabs' edge, just under their underside (the ground under the crest
  // lies up to 0.7 m under the slabs: the sand showed through that gap), then from 0.1 m past the edge down the slope
  // to the toe (j N-1)
  const V = R.map((r) => { const row = [];
    for (let j = 0; j < N; j++) {
      const d = j === 0 ? r.din - 0.2 : j === 1 ? r.din + 0.35 : r.din + 0.5 + (r.out - r.din - 0.5) * Math.pow((j - 2) / (N - 3), 1.1);
      const x = r.ox + r.nx * d, z = r.oz + r.nz * d, g = H(x, z), cl = cellAt(x, z);
      const joint = smooth(0.02, 0.25, cl.f2 - cl.f1), taper = smooth(r.din + 0.5, r.din + 1.1, d);
      // (where the drawn ground bulges between this vertex and the next ones, a ridge or a knoll on its 1 m grid, the
      //  revetment's flat facets would cut under it: lifted by the bulge, measured half way to points 0.5 and 1 m off in eight ways)
      let sag = 0; for (let k = 0; k < 8; k++) { const ux = Math.cos(k * Math.PI / 4), uz = Math.sin(k * Math.PI / 4); for (const e of [0.25, 0.5]) sag = Math.max(sag, H(x + ux * e, z + uz * e) - (g + H(x + ux * 2 * e, z + uz * 2 * e)) / 2); }
      let y = g + S.lift + Math.min(0.3, sag) + S.bump * cl.hi * joint * (1 - 0.45 * (cl.f1 / S.cell) ** 2) * taper;
      y = j < 2 ? Math.max(g + S.lift + Math.min(0.3, sag), r.cap) : Math.min(y, Math.max(r.cap, g + S.lift + Math.min(0.3, sag)));   // (under the slabs' edge: up to their underside; past it no higher)
      col.copy(TONES[(cl.tone * TONES.length) | 0]).lerp(JOINT, (1 - joint) * 0.5);
      const wet = 1 - smooth(S.sea - 0.05, S.sea + 0.45, y); col.multiplyScalar(1 - 0.28 * wet);
      row.push([x, y, z, col.r / MEAN[0] * 0.92, col.g / MEAN[1] * 0.92, col.b / MEAN[2] * 0.92]);
    }
    return row; });
  // flat facets (one normal a triangle), the cliff texture laid from above in world metres (TILE, as the rubble's)
  const tris = [];
  for (let i = 0; i + 1 < V.length; i++) for (let j = 0; j + 1 < N; j++) {
    const a = V[i][j], b = V[i][j + 1], c = V[i + 1][j + 1], d = V[i + 1][j];
    if ((i + j) & 1) tris.push(a, b, c, a, c, d); else tris.push(a, b, d, b, c, d);
  }
  const n = tris.length, pos = new Float32Array(n * 3), clr = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  tris.forEach((p, k) => { pos.set(p.slice(0, 3), k * 3); clr.set(p.slice(3, 6).map((v) => Math.min(1, v)), k * 3); uv[k * 2] = p[0] / TILE; uv[k * 2 + 1] = p[2] / TILE; });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(clr, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  // (each triangle facing up: the winding by its normal, so the strip's sides, turned either way round, all face the sky)
  for (let k = 0; k < n; k += 3) {
    const ax = pos[k * 3], ay = pos[k * 3 + 1], az = pos[k * 3 + 2], bx = pos[k * 3 + 3] - ax, by = pos[k * 3 + 4] - ay, bz = pos[k * 3 + 5] - az, cx = pos[k * 3 + 6] - ax, cy = pos[k * 3 + 7] - ay, cz = pos[k * 3 + 8] - az;
    if (bz * cx - bx * cz < 0) for (const A of [pos, clr]) for (let e = 0; e < 3; e++) { const t = A[(k + 1) * 3 + e]; A[(k + 1) * 3 + e] = A[(k + 2) * 3 + e]; A[(k + 2) * 3 + e] = t; }
    if (bz * cx - bx * cz < 0) for (let e = 0; e < 2; e++) { const t = uv[(k + 1) * 2 + e]; uv[(k + 1) * 2 + e] = uv[(k + 2) * 2 + e]; uv[(k + 2) * 2 + e] = t; }
  }
  g.computeVertexNormals(); g.computeBoundingSphere();
  g.name = 'bwRevetment';
  BWR.rays = R.length; BWR.tris = n / 3;
  BWR.reach = R.map((r) => [+r.ox.toFixed(2), +r.oz.toFixed(2), +r.nx.toFixed(4), +r.nz.toFixed(4), +r.din.toFixed(2), +r.out.toFixed(2)]);
  return g;
}
