// TEX-2612 (row 548; the owner, 24.12: "a bit of colour and that's it"): real material for the pieces that had none. The
// tiles are reliefs modelled and rendered in Blender (tools/tex2612/tiles.py: cut stone, broken rock, ...), grey, small
// WebP files in assets/tex2612/. A tile is laid over the colours a piece has already, so the game's own colours stay: every
// tile's mean is the same grey (MEAN, as light), and up2612 lifts the piece's colour by as much as that takes away.
// `?tex2612=old`: nothing here is loaded or used, every surface as before.
//   load2612(names)      a promise: the pictures here and painted; an area waits for its own as for its kits (props613.js)
//   area2612(gid, names) the tiles an area's builders draw with (regions.js groups)
//   tile2612(name)       the tile as a texture (a canvas, so it is a layer of the world's texture arrays: no draw more), or
//                        null with the switch at old. Asked for before its picture is here (a test's build on the spot; a
//                        file that never came) it is the flat mean grey, which looks as the piece did, and is painted later
//   mat2612(name, color) the material for a piece that wears a tile, its colour lifted by up2612
//   clad2612(geo, m)     a copy of the geometry with the tile laid on in metres, m to the repeat, each face seen straight on
//   add2612(name, url)   a tile of another file's own list
import * as THREE from 'three';

const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('tex2612') || ''; } catch { return ''; } })();
export const TEX2612 = Q !== 'old';
export const MEAN = 0.56;   // (linear; #c5c5c5)
const FILES = new Map(), TEXES = new Map(), COMING = new Map(), AREAS = new Map();
export const add2612 = (name, url, px = 256) => { FILES.set(name, { url, px }); };
for (const [n, px] of [['strata', 512], ['chisel', 256], ['worn', 256], ['crag', 512], ['ashlar', 256], ['slab', 256], ['door', 256]]) add2612(n, `assets/tex2612/${n}.webp`, px);

export function tile2612(name) {
  if (!TEX2612) return null;
  let t = TEXES.get(name); if (t) return t;
  const px = FILES.get(name).px, c = document.createElement('canvas'), x = (c.width = c.height = px, c.getContext('2d')); x.fillStyle = '#c5c5c5'; x.fillRect(0, 0, px, px);
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.name = 'tex2612-' + name; TEXES.set(name, t);
  return t;
}
const picture = (url) => new Promise((ok, no) => { const im = new Image(), tm = setTimeout(() => no(new Error('late')), 20000); im.onload = () => { clearTimeout(tm); (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => ok(im)); }; im.onerror = () => { clearTimeout(tm); no(new Error('not there')); }; im.src = url; });
function one(name) {
  if (!COMING.has(name)) COMING.set(name, (async () => {
    const F = FILES.get(name);
    for (let i = 0; i < 3; i++) try { const im = await picture(F.url), t = tile2612(name); t.image.getContext('2d').drawImage(im, 0, 0, F.px, F.px); t.needsUpdate = true; return true; } catch (e) { if (i === 2) { console.warn('tex2612:', name, e.message); COMING.delete(name); } }
    return false;
  })());
  return COMING.get(name);
}
export const load2612 = (names) => (TEX2612 ? Promise.all(names.map(one)) : Promise.resolve([]));
export const area2612 = (gid, names) => { AREAS.set(gid, [...new Set([...(AREAS.get(gid) || []), ...names])]); };
export const tiles2612For = (gid) => load2612(AREAS.get(gid) || []);
export const up2612 = (color) => new THREE.Color(color).multiplyScalar(1 / MEAN);
// the material of a piece that wears a tile, one object for each look (vc: the piece's own vertex colours, under it)
const MATS = new Map();
export function mat2612(name, color = '#ffffff', rough = 0.9, extra = {}) {
  const k = [name, color.isColor ? color.toArray().join() : color, rough, JSON.stringify(extra)].join('|'); if (MATS.has(k)) return MATS.get(k);
  const m = new THREE.MeshStandardMaterial({ map: tile2612(name), color: up2612(color), roughness: rough, ...extra }); if (!extra.name) m.name = 'tex2612-' + name; MATS.set(k, m); return m;
}

// a tile in one colour, as a texture of its own, for what reads a coloured picture (the ground's rock): `mean` its mean, linear [r, g, b]
export function tinted2612(name, mean) {
  const g = tile2612(name).image, N = g.width, c = document.createElement('canvas'), x = (c.width = c.height = N, c.getContext('2d')), d = g.getContext('2d').getImageData(0, 0, N, N), p = d.data;
  const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), srgb = (v) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055), L = mean.map((m) => Uint8ClampedArray.from({ length: 256 }, (_, i) => Math.round(srgb(Math.min(1, lin(i / 255) / MEAN * m)))));
  for (let i = 0; i < p.length; i += 4) { const v = p[i]; p[i] = L[0][v]; p[i + 1] = L[1][v]; p[i + 2] = L[2][v]; }
  x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.name = 'tex2612-' + name + '-tinted'; return t;
}

// a copy of the geometry with the tile laid on by a rule of its own, corner by corner: at(x, y, z) → [u, v] in repeats
export function lay2612(geo, at, tint = null) {
  const o = new THREE.BufferGeometry(), p = geo.attributes.position, uv = new Float32Array(p.count * 2);
  for (const [k, a] of Object.entries(geo.attributes)) if (k !== 'uv') o.setAttribute(k, a);
  for (let i = 0; i < p.count; i++) uv.set(at(p.getX(i), p.getY(i), p.getZ(i)), i * 2);
  o.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); if (geo.index) o.setIndex(geo.index); return tint ? shade2612(o, tint) : o;
}
// a shade for each corner as its colour (a grey 0..1 and over), for the materials that read the piece's own colours
export function shade2612(geo, f) {
  const p = geo.attributes.position, n = geo.attributes.normal, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) c.fill(f(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i)), i * 3, i * 3 + 3);
  const o = geo.clone(); o.setAttribute('color', new THREE.BufferAttribute(c, 3)); return o;
}
const CLAD = new Map();   // (geometry → its clad copies: a shared shape stays shared)
export function clad2612(geo, m = 2.4, { sx = 1, sy = 1, sz = 1 } = {}) {   // (sx..: the scale the piece is set down with)
  const key = [m, sx, sy, sz].join(); let C = CLAD.get(geo); if (!C) CLAD.set(geo, (C = new Map())); if (C.has(key)) return C.get(key);
  const p = geo.attributes.position, I = geo.index, n = I ? I.count : p.count, src = [], uv = [], idx = [], at = new Map(), S = [sx, sy, sz], P = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], N = new THREE.Vector3(), e = new THREE.Vector3();
  for (let t = 0; t < n; t += 3) {
    const V = [0, 1, 2].map((k) => (I ? I.getX(t + k) : t + k)); V.forEach((v, k) => P[k].set(p.getX(v) * sx, p.getY(v) * sy, p.getZ(v) * sz));
    N.subVectors(P[1], P[0]).cross(e.subVectors(P[2], P[0])); const a = Math.abs(N.x), b = Math.abs(N.y), c = Math.abs(N.z), ax = b > a * 1.05 && b > c * 1.05 ? 1 : a > c ? 0 : 2;
    for (const [k, v] of V.entries()) {
      const id = v * 3 + ax; let q = at.get(id);
      if (q === undefined) { at.set(id, (q = src.length)); src.push(v); const w = P[k]; uv.push((ax === 0 ? -w.z * Math.sign(N.x || 1) : ax === 2 ? w.x * Math.sign(N.z || 1) : w.x) / m, (ax === 1 ? w.z : w.y) / m); }
      idx.push(q);
    }
  }
  const o = new THREE.BufferGeometry();
  for (const [k, a] of Object.entries(geo.attributes)) { if (k === 'uv') continue; const A = new a.array.constructor(src.length * a.itemSize); src.forEach((v, i) => { for (let j = 0; j < a.itemSize; j++) A[i * a.itemSize + j] = a.array[v * a.itemSize + j]; }); o.setAttribute(k, new THREE.BufferAttribute(A, a.itemSize, a.normalized)); }
  o.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); o.setIndex(idx); C.set(key, o); return o;
}
