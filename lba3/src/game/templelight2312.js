// TEMPLELIGHT-2312 (the owner, 23.12, in the Temple of Bù: "the light turns on and off when Twinsen comes near, it disturbs
// and strains the eye"). Each of the temple's grid rooms had 4 to 8 real lights for its many lamps, and every half second
// they were moved to the lamps nearest him, at full strength: the floor and the walls round him lit up and went dark in
// steps as he walked. Now every lamp of the room lights the masonry and the floors all the time:
//   - the light the lamps throw is worked out once, when the room is built, on a map of the grid, two texels a cell: the
//     floors in one half, the walls in the other; a wall between stops it. temple161.js cutaway() adds it in the materials
//     of the room (one texture fetch), and those materials take nothing from the room's own moving lights (known by their
//     fall, FALL), so nothing on them changes with his steps. The other lights (his lantern, a spell) light them as before
//   - people and loose things still take the few real lights, and those now go from lamp to lamp through dark: a light
//     fades out over FADE s, moves, and fades in, and keeps its lamp until another is clearly nearer
// `?templelight=old`: as it was.
import * as THREE from 'three';

export const TLIGHT = typeof location === 'undefined' || !/[?&]templelight=old\b/.test(location.search);
export const FALL = 2.0005;   // (the moving lights' decay: 2, marked)
const FADE = 0.7, KEEP = 0.8, TOP = 6, YTOP = 25.5, Q = 2;

// the map: rgb = sqrt(light / TOP), a = the floor beside / YTOP; rows 0 … the floors, rows NJ·Q … the walls
export function lampMap({ NI, NJ, CELL, LAYER, H, lit, X, Z, lamps, li, ld }) {
  const w = NI * Q, h = NJ * Q, F = new Float32Array(w * h * 3), V = new Float32Array(w * h * 3), ok = new Uint8Array(w * h), Y = new Float32Array(w * h);
  const s = CELL / Q, c = new THREE.Color();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (x / Q) | 0, j = (y / Q) | 0; if (lit(i, j)) { ok[y * w + x] = 1; Y[y * w + x] = H[j][i] * LAYER; } }
  for (const L of lamps) {
    c.set(L.c);
    const lx = (L.x - X(0)) / s, lz = (L.z - Z(0)) / s, R = ld / s;
    for (let y = Math.max(0, Math.floor(lz - R)); y <= Math.min(h - 1, lz + R); y++) for (let x = Math.max(0, Math.floor(lx - R)); x <= Math.min(w - 1, lx + R); x++) {
      const n = y * w + x; if (!ok[n]) continue;
      const dy = L.y - Y[n]; if (dy < 0.3) continue;
      const dx = x + 0.5 - lx, dz = y + 0.5 - lz, flat = Math.hypot(dx, dz) * s;
      const at = (hgt) => { const d2 = Math.max(0.6, flat * flat + hgt * hgt), d = Math.sqrt(d2), e = Math.max(0, 1 - Math.pow(d / ld, 4)); return [li * e * e / d2, d]; };
      if (flat > ld) continue;
      // (what stands between: a wall, the rock, a floor over the lamp)
      const steps = Math.ceil(Math.hypot(dx, dz) / 0.7); let shut = false;
      for (let q = 1; q < steps && !shut; q++) { const m = Math.floor(lz + dz * q / steps) * w + Math.floor(lx + dx * q / steps); if (!ok[m] || Y[m] > L.y) shut = true; }
      if (shut) continue;
      const [a, d] = at(dy), f = a * dy / d, [b, e] = at(Math.max(0, dy - 1.4)), g = b * Math.min(1, 0.35 + 0.65 * flat / e);
      F[n * 3] += c.r * f; F[n * 3 + 1] += c.g * f; F[n * 3 + 2] += c.b * f;
      V[n * 3] += c.r * g; V[n * 3 + 1] += c.g * g; V[n * 3 + 2] += c.b * g;
    }
  }
  // (the edges of what a corner hides softened, then carried two texels into the walls, for their faces and low tops)
  const soft = (A) => { const o = A.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const n = y * w + x; if (!ok[n]) continue; let r = 0, g = 0, b = 0, t = 0; for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const m = n + q * w + p; if (!ok[m] || Math.abs(Y[m] - Y[n]) > 1) continue; r += A[m * 3]; g += A[m * 3 + 1]; b += A[m * 3 + 2]; t++; } o[n * 3] = r / t; o[n * 3 + 1] = g / t; o[n * 3 + 2] = b / t; } return o; };
  let f2 = soft(soft(F)), v2 = soft(soft(V));
  for (let pass = 0; pass < 3; pass++) {
    const was = ok.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const n = y * w + x; if (was[n]) continue; let t = 0; const a = [0, 0, 0, 0, 0, 0, 0];
      for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const xx = x + p, yy = y + q; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const m = yy * w + xx; if (!was[m]) continue; t++; for (let z = 0; z < 3; z++) { a[z] += f2[m * 3 + z]; a[3 + z] += v2[m * 3 + z]; } a[6] += Y[m]; }
      if (!t) continue; ok[n] = 1; Y[n] = a[6] / t; for (let z = 0; z < 3; z++) { f2[n * 3 + z] = a[z] / t; v2[n * 3 + z] = a[3 + z] / t; }
    }
  }
  const D = new Uint8Array(w * h * 2 * 4), put = (A, o) => { for (let n = 0; n < w * h; n++) { for (let z = 0; z < 3; z++) D[(o + n) * 4 + z] = Math.round(255 * Math.sqrt(Math.min(1, A[n * 3 + z] / TOP))); D[(o + n) * 4 + 3] = Math.round(255 * Math.min(1, Y[n] / YTOP)); } };
  put(f2, 0); put(v2, w * h);
  return { D, w, h: h * 2 };
}
export function lampTexture(NI, NJ) {
  const t = new THREE.DataTexture(new Uint8Array(NI * Q * NJ * Q * 2 * 4), NI * Q, NJ * Q * 2, THREE.RGBAFormat);
  t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}
// the materials' side (fragment; vT161W, vT161N and uT161O are the cutaway's)
export const LIGHT_F = (NI, NJ, CELL) => `uniform sampler2D uT161L;
vec3 t161Light(vec3 p, vec3 n) {
  float up = step(0.5, n.y); vec2 c = clamp((p.xz + n.xz * 0.45 - uT161O.xz) / ${CELL.toFixed(4)} / vec2(${NI}.0, ${NJ}.0), 0.002, 0.998);
  vec4 t = texture2D(uT161L, vec2(c.x, c.y * 0.5 + 0.5 * (1.0 - up))); float h = p.y - t.a * ${YTOP.toFixed(1)};
  return n.y < -0.5 ? vec3(0.0) : t.rgb * t.rgb * ${TOP.toFixed(1)} * mix(1.0 - smoothstep(2.4, 4.6, h), 1.0 - smoothstep(1.4, 2.6, h), up);
}
`;
export function lightIn(frag) {
  // (renderer.js asks whether a lamp reaches the pixel first: the marked ones are left out there, so they cost nothing
  //  here; without that question, their light is put out)
  const ask = 'if ( scLampReaches( pointLight, geometryPosition ) ) {', from = 'getPointLightInfo( pointLight, geometryPosition, directLight );', mark = `abs( pointLight.decay - ${FALL.toFixed(4)} ) `;
  const C = THREE.ShaderChunk.lights_fragment_begin;
  const own = C.includes(ask) ? C.replace(ask, `if ( ${mark}> 0.0002 && scLampReaches( pointLight, geometryPosition ) ) {`) : C.replace(from, from + `\n\t\tif ( ${mark}< 0.0002 ) directLight.color = vec3( 0.0 );`);
  return frag.replace('#include <lights_fragment_begin>', own)
    .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse += t161Light( vT161W, vT161N ) * BRDF_Lambert( material.diffuseColor );');
}
// the few real lights, for people and loose things: each keeps its lamp, and goes to another through dark
export class Rovers {
  constructor(lights, lamps, li) { this.lights = lights; this.lamps = lamps; this.li = li; this.s = lights.map(() => ({ p: null, w: 0 })); this.t = null; this.tl = 0; this.want = []; for (const l of lights) { l.userData.ld = FALL; l.intensity = 0; } }
  // x, y, z in the room; time: the game's clock
  step(x, y, z, dt, time) {
    const snap = this.t == null || !(Math.abs(time - this.t) < 0.5), S = this.s; this.t = time;
    if (snap || (this.tl -= dt) <= 0) {
      this.tl = 0.25;
      this.want = this.lamps.map((p) => [(Math.hypot(p.x - x, p.z - z) + Math.abs(p.y - y) * 2) * (S.some((q) => q.p === p) ? KEEP : 1), p]).sort((a, b) => a[0] - b[0]).slice(0, S.length).map((a) => a[1]);
    }
    const k = snap ? 1 : dt / FADE, take = this.want.filter((p) => !S.some((q) => q.p === p));
    S.forEach((q, n) => {
      const keep = q.p && this.want.includes(q.p);
      q.w = keep ? Math.min(1, q.w + k) : Math.max(0, q.w - k);
      if (!keep && q.w <= 0) { q.p = take.shift() || null; if (snap && q.p) q.w = 1; }
      const l = this.lights[n]; l.intensity = q.p ? this.li * q.w * q.w * (3 - 2 * q.w) : 0;
      if (q.p) { l.position.set(q.p.x, q.p.y, q.p.z); l.color.set(q.p.c); }
    });
  }
}
