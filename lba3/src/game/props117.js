// ORDER-117 (docs/lba-maturity/PROPS-117.md): the first hour's weakest props, rebuilt in Blender
// (tools/blender/props117_poly.py → tools/blender/props117_pack.mjs → props117data.js). On by default; `?props117=old`
// gives the code-built props before.
//   P117                      the switch (read once)
//   geo117(kind, i, uv, idx)  the kind's slot i as a non-indexed (idx: indexed) BufferGeometry with UVs (cached), or null when off. `uv`: [su, sv] metres →
//                             UV (the box projection the game's own merge uses, props.js mergeEntries), so a texture keeps
//                             the density the code-built prop had ([1, 1] if omitted). Vertex-coloured slots
//                             carry `color` (linear, as the game's vertex colours)
//   tint117(geo, hex)         a copy of a vertex-coloured slot with its grey vertices (the cloth) tinted hex: the pegs keep
//                             their own colour
// Each slot is drawn with the material the code-built prop used, so nothing gets a new draw call or program.
import * as THREE from 'three';
import DATA from './props117data.js';

const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('props117') || ''; } catch { return ''; } })();
export const P117 = Q !== 'old' && Q !== '0';

const C = new Map();
const unb64 = (s, T) => { const b = typeof atob === 'function' ? Uint8Array.from(atob(s), (c) => c.charCodeAt(0)) : Uint8Array.from(Buffer.from(s, 'base64')); return new T(b.buffer, b.byteOffset, b.byteLength / T.BYTES_PER_ELEMENT); };
const _c = new THREE.Color();

export function geo117(kind, i, uv = null, indexed = false) {
  if (!P117) return null;
  const S = DATA[kind]?.[i]; if (!S) return null;
  uv = uv || [1, 1];   // (always UVs: a part merges with the code-built parts beside it only with the same attributes)
  const key = kind + i + uv.join(',') + (indexed ? 'i' : '');
  let g = C.get(key);
  if (g) return g;
  const P16 = unb64(S.p, Int16Array), N8 = unb64(S.q, Int8Array), I = unb64(S.i, Uint16Array), n = S.n;
  const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3);
  for (let k = 0; k < n * 3; k++) { pos[k] = P16[k] / 2000; nrm[k] = N8[k] / 127; }
  g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  {
    const U = new Float32Array(n * 2), [su, sv] = uv;
    for (let k = 0; k < n; k++) {
      const x = pos[3 * k], y = pos[3 * k + 1], z = pos[3 * k + 2], ax = Math.abs(nrm[3 * k]), ay = Math.abs(nrm[3 * k + 1]), az = Math.abs(nrm[3 * k + 2]);
      let u, w;
      if (ay >= ax && ay >= az) { u = x; w = -z; } else if (ax >= az) { u = z; w = y; } else { u = x; w = y; }
      U[2 * k] = u * su; U[2 * k + 1] = w * sv;
    }
    g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  }
  if (S.c) {
    const c8 = unb64(S.c, Uint8Array), col = new Float32Array(n * 3);
    for (let k = 0; k < n; k++) { _c.setRGB(c8[3 * k] / 255, c8[3 * k + 1] / 255, c8[3 * k + 2] / 255, THREE.SRGBColorSpace); col[3 * k] = _c.r; col[3 * k + 1] = _c.g; col[3 * k + 2] = _c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  }
  g.setIndex(new THREE.BufferAttribute(I, 1));
  if (!indexed) g = g.toNonIndexed();   // (`indexed`: beside primitives that are; otherwise as the code-built parts (ExtrudeGeometry, primitives): the same merge bucket, engine/merge.js, no draw of its own)
  g.computeBoundingSphere();
  g.userData.keepUV = true;   // (a Kit merge keeps these UVs)
  C.set(key, g);
  return g;
}

// the cloth's grey vertices tinted (each its own copy: one per cloth on the line)
export function tint117(geo, hex) {
  const g = geo.clone(), col = g.attributes.color; if (!col) return g;
  const t = new THREE.Color(hex), a = new Float32Array(col.array);
  for (let k = 0; k < col.count; k++) {
    const r = a[3 * k], gg = a[3 * k + 1], b = a[3 * k + 2];
    if (Math.abs(r - gg) < 1e-3 && Math.abs(gg - b) < 1e-3) { a[3 * k] = t.r * r; a[3 * k + 1] = t.g * r; a[3 * k + 2] = t.b * r; }
  }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
