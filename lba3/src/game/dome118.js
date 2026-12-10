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
    dome118Plates(pos, D.spots?.landing);
    for (let k = 0; k < n; k++) { _c.setRGB(C8[3 * k] / 255, C8[3 * k + 1] / 255, C8[3 * k + 2] / 255, THREE.SRGBColorSpace); col[3 * k] = _c.r; col[3 * k + 1] = _c.g; col[3 * k + 2] = _c.b; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, grained(VC())); m.name = 'dome118'; m.position.set(ox, oy, oz); m.castShadow = true; m.receiveShadow = true;
    root.add(m);
    for (const c of D.colliders) W.physics.add({ ...c, x: c.x + ox, z: c.z + oz, top: c.top + oy, seeThrough: true });
    const spots = {};
    for (const [k, s] of Object.entries(D.spots)) spots[k] = [s[0] + ox, s[1] + oy, s[2] + oz, ...s.slice(3)];
    W.dome118 = { mesh: m, spots, tris: D.tris, origin: [ox, oy, oz], col8: C8 };   // (col8: the asset's own colour bytes, by which dome209.js finds the door's slab)
  }).catch(() => {});
}
