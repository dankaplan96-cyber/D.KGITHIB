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
