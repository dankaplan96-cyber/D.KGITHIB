// HAMA-RIVER (docs/world-polish.md "Hamalayi: the gorge river's water"): the gorge river's water, chapters 6 and 7. The
// owner on the river as it was: "looks bad and cartoony"; asked what, the water itself — a flat blue ribbon, a darker flat
// band down its middle, white dashes sliding downstream, white strips along the shore. `?hamariver=old` gives that river
// exactly (hamalayi-finish.js gorgeRiver keeps its code); nothing here is built then. No flag, no save field.
//
// The water is the game's own kind (ballastra/sea.js and gardens.js waterMat: one unlit ShaderMaterial, shallow and deep
// colours by the depth over the bed, the haze mirrored by a Fresnel term, a sun glint, foam where it is shallow), in
// meltwater's green-blue, with what a narrow river in a gorge needs and a sea does not:
//   · the depth, the foam, the gorge's shade and the bed's kind are baked once, at the region's build, into one small
//     texture laid along the river (1024 × 32 RGBA, 0.22 m along, 0.26 m across; red the depth over the terrain's own
//     bed, green the foam, blue the shade of the gorge's walls from the region's fixed sun, alpha rock or ice under the
//     water): one read a pixel, no bed texture over the region
//   · the surface: two reads of the sea's ripple texture (water260.js: the caustics' web and the ripples' normal, shared,
//     not a new one), stretched along the stream and scrolled downstream at two speeds, so the shimmer runs with the flow
//   · foam only where the bake put it: round the stones and boulders (a wake downstream of each), along the ice shelves'
//     and the floes' edges, at the east shelf's front. No strip along the shore: the water thins to nothing there and
//     the bed shows (the shader's own bed colour: the mesh is opaque, see hamaRiverWater).
// The surface is where it was (y 0.7), over the same footprint; no collider, no height and no draw of the region's random
// stream changes. Cost: three opaque lit meshes and the foam mesh (4 draws, lit, shadowed) become one opaque unlit mesh
// (1 draw, 3 texture reads a pixel, no light or shadow read); +1 texture of 128 KB (+ mips) and the shared ripple
// texture if Citadel's sea has not made it; the bake timed in HR_STATS.bakeMs.
import * as THREE from 'three';
import { rippleTexture } from '../engine/water260.js';

export const HR = typeof location === 'undefined' || !/[?&]hamariver=old\b/.test(location.search);
export const HR_STATS = { bakeMs: 0, texels: 0 };
if (typeof window !== 'undefined' && HR) window.__hamariver = HR_STATS;

const LEVEL = 0.7, HALF = 4.2, DEPTH_FULL = 0.42;   // (the gorge's floor is 0.14–0.7, mostly 0.2–0.5: the red channel's 1 is 0.42 m of water or more)
const TW = 1024, TH = 32;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const sst = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

const VS = /* glsl */`
varying vec3 vWorld; varying vec2 vUv; varying vec2 vLoc;
#include <fog_pars_vertex>
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz; vUv = uv; vLoc = position.xz;
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;
// (fogColor is the region's haze as the sky's hours leave it: the water mirrors it and darkens with it, no uniform of its own)
const FS = /* glsl */`
uniform vec4 uScroll; uniform vec3 uSunDir, uDeep, uShallow, uSunC, uBedRock, uBedIce; uniform sampler2D uMap, uRip;
varying vec3 vWorld; varying vec2 vUv; varying vec2 vLoc;
#include <fog_pars_fragment>
void main(){
  vec4 m = texture2D(uMap, vUv);
  float depth = m.r, shade = m.b;
  // the surface: the ripples stretched along the stream (x), two layers running downstream at two speeds
  vec2 rp = vLoc * vec2(0.055, 0.21);
  vec4 r1 = texture2D(uRip, rp - uScroll.xy);
  vec4 r2 = texture2D(uRip, rp * vec2(2.1, 1.7) + 0.37 - uScroll.zw);
  vec2 rip = (r1.gb - 0.5) + (r2.gb - 0.5) * 0.7;
  vec3 nrm = normalize(vec3(rip.x * 0.48, 1.0, rip.y * 0.48));
  vec3 V = normalize(cameraPosition - vWorld);
  float day = clamp(dot(fogColor, vec3(0.3, 0.6, 0.1)) * 1.3, 0.12, 1.0);
  float lit = 1.0 - 0.42 * shade;
  // the colour deepens smoothly with the depth (no band); the web of light on the bed where it is shallow
  float deep = smoothstep(0.03, 0.85, depth);
  vec3 col = mix(uShallow, uDeep, deep);
  float web = r1.r * r2.r;
  col += uSunC * web * (1.0 - deep) * 0.1 * (1.0 - shade);
  col *= (1.0 + dot(rip, vec2(0.55, 0.4))) * lit * day;
  // the haze in the water, by the view's angle and the ripples' tilt
  float fres = pow(1.0 - max(dot(nrm, V), 0.0), 3.0);
  col = mix(col, fogColor, clamp(0.03 + fres * 0.8, 0.0, 0.6));
  // the sun on the ripples
  float spec = pow(max(dot(reflect(-uSunDir, nrm), V), 0.0), 90.0) * (1.0 - shade) * day;
  col += uSunC * spec * 0.9;
  // foam: only where the bake put it, torn by the drifting ripples
  float foam = smoothstep(0.42, 0.8, m.g * (0.95 + 1.5 * (r2.g - 0.5) + 1.1 * (r1.b - 0.5)));
  col = mix(col, vec3(0.97, 0.99, 1.0) * lit * day, foam * 0.85);
  // how much of the bed shows: all of it at the shore line, little in the stream's middle. The bed is drawn here (wet
  // rock under the gorge's walls, ice where the bank is gentle: the bake's alpha), the web of light running over it
  float alpha = mix(0.32, 0.95, smoothstep(0.0, 0.75, depth)) * smoothstep(0.0, 0.09, depth);
  alpha = max(alpha, foam * 0.9 * smoothstep(0.0, 0.03, depth));
  alpha = max(alpha, clamp(fres * 1.1 + spec, 0.0, 0.9) * smoothstep(0.0, 0.05, depth));
  vec3 bed = mix(uBedRock, uBedIce, m.a) * (lit * day) * (1.0 + 0.2 * web * (1.0 - shade));
  gl_FragColor = vec4(mix(bed, col, alpha), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;

// the river's strip: the centre line zc(x), HALF to each side along the line's normal (the old ribbon's footprint)
function frame(zc, x) {
  const dz = (zc(x + 1) - zc(x - 1)) / 2, l = Math.hypot(1, dz);
  return { cz: zc(x), nx: -dz / l, nz: 1 / l };
}

// The bake. H: the terrain's height (region metres); solids: what stands in the water —
//   { type: 'cyl', x, z, r, wake }                a stone or a boulder (wake: metres of foam downstream, +x)
//   { type: 'box', x, z, hw, hd, rot, k, reach }  a shelf or a floe (k: the foam's strength, reach: its width)
function bake(H, zc, X0, X1, solids, sun) {
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  const data = new Uint8Array(TW * TH * 4), L = X1 - X0;
  // the solids by 4 m bins along x
  const BIN = 4, bins = new Map();
  for (const s of solids) { const ext = (s.type === 'cyl' ? s.r + (s.wake || 0) : Math.hypot(s.hw, s.hd)) + 1.2; for (let b = Math.floor((s.x - ext) / BIN); b <= Math.floor((s.x + ext) / BIN); b++) { let a = bins.get(b); if (!a) bins.set(b, a = []); a.push(s); } }
  // the shade: the gorge's walls between the water and the sun (a march up the sun's ray over the terrain; soft at its edge)
  const sh = Math.hypot(sun.x, sun.z) || 1, sx = sun.x / sh, sz = sun.z / sh, rise = sun.y / sh;
  const shadeAt = (x, z) => { let m = 0; for (let d = 0.8; d < 14; d += 0.8) { const over = H(x + sx * d, z + sz * d) - (LEVEL + rise * d); if (over > m) m = over; if (m > 0.5) break; } return clamp01(m / 0.5); };
  // depth and shade on a coarse grid (they change slowly), read smooth; the foam at every texel
  const CW = TW / 4, CH = TH / 2, dep = new Float32Array(CW * CH), shd = new Float32Array(CW * CH), ice = new Float32Array(CW * CH);
  for (let i = 0; i < CW; i++) { const x = X0 + (i + 0.5) / CW * L, f = frame(zc, x);
    for (let j = 0; j < CH; j++) { const v = ((j + 0.5) / CH * 2 - 1) * HALF, px = x + f.nx * v, pz = f.cz + f.nz * v;
      dep[j * CW + i] = clamp01((LEVEL - H(px, pz)) / DEPTH_FULL); shd[j * CW + i] = shadeAt(px, pz);
      // (the bed's kind: the terrain is rock where it is steep, snow and ice where it is gentle and the water thin)
      ice[j * CW + i] = (1 - sst(0.2, 0.55, dep[j * CW + i])) * (1 - sst(0.3, 0.8, Math.hypot(H(px + 0.5, pz) - H(px - 0.5, pz), H(px, pz + 0.5) - H(px, pz - 0.5)))); } }
  const coarse = (a, i, j) => { const u = clamp01((i + 0.5) / TW) * CW - 0.5, w = clamp01((j + 0.5) / TH) * CH - 0.5, i0 = Math.max(0, Math.min(CW - 2, Math.floor(u))), j0 = Math.max(0, Math.min(CH - 2, Math.floor(w))), fu = clamp01(u - i0), fw = clamp01(w - j0);
    return (a[j0 * CW + i0] * (1 - fu) + a[j0 * CW + i0 + 1] * fu) * (1 - fw) + (a[(j0 + 1) * CW + i0] * (1 - fu) + a[(j0 + 1) * CW + i0 + 1] * fu) * fw; };
  for (let i = 0; i < TW; i++) { const x = X0 + (i + 0.5) / TW * L, f = frame(zc, x), near = bins.get(Math.floor(x / BIN)) || [];
    for (let j = 0; j < TH; j++) { const v = ((j + 0.5) / TH * 2 - 1) * HALF, px = x + f.nx * v, pz = f.cz + f.nz * v;
      let foam = 0;
      for (const s of near) {
        let d, k = 1, reach = 0.34;
        if (s.type === 'cyl') {
          let dx = px - s.x; const dzz = pz - s.z;
          // (downstream of it the foam trails off: the distance along the stream counted short, the trail narrowing)
          if (s.wake && dx > 0) { const t = clamp01(dx / s.wake); d = Math.hypot(dx * (s.r / (s.r + s.wake)), dzz * (1 + 1.2 * t)) - s.r; k = 1 - 0.7 * t; reach = 0.34 + 0.12 * (1 - t); }
          else d = Math.hypot(dx, dzz) - s.r;
          if (s.wake == null) reach = 0.22 + s.r * 0.35;
        } else {
          const c = Math.cos(s.rot || 0), sn = Math.sin(s.rot || 0), dx = px - s.x, dzz = pz - s.z, lx = Math.abs(dx * c - dzz * sn) - s.hw, lz = Math.abs(dx * sn + dzz * c) - s.hd;
          d = Math.hypot(Math.max(lx, 0), Math.max(lz, 0)) + Math.min(Math.max(lx, lz), 0); k = s.k ?? 0.8; reach = s.reach ?? 0.26;
        }
        if (d < reach) { const a = k * (d <= 0 ? 1 : 1 - sst(0, reach, d)); if (a > foam) foam = a; }
      }
      const d0 = coarse(dep, i, j);
      const o = (j * TW + i) * 4;
      data[o] = Math.round(255 * d0); data[o + 1] = Math.round(255 * clamp01(foam) * sst(0, 0.06, d0)); data[o + 2] = Math.round(255 * coarse(shd, i, j)); data[o + 3] = Math.round(255 * coarse(ice, i, j));
    } }
  const t = new THREE.DataTexture(data, TW, TH, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  HR_STATS.bakeMs = typeof performance !== 'undefined' ? +(performance.now() - t0).toFixed(1) : 0; HR_STATS.texels = TW * TH; HR_STATS.solids = solids.length;
  return t;
}

// the mesh: 1 m along, 4 strips across (the footprint is the old ribbon's; its uv runs along and across the bake)
function stripGeo(zc, X0, X1) {
  const NX = Math.round(X1 - X0), NV = 4, P = [], UV = [], I = [];
  for (let i = 0; i <= NX; i++) { const x = X0 + i, f = frame(zc, x);
    for (let j = 0; j <= NV; j++) { const v = (j / NV * 2 - 1) * HALF; P.push(x + f.nx * v, LEVEL, f.cz + f.nz * v); UV.push(i / NX, j / NV); } }
  for (let i = 0; i < NX; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I);
  g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
}

// → { water (the mesh, named 'hriver', added to the group), update(dt) }
export function hamaRiverWater({ group, H, zc, X0, X1, solids, sunDir = [-0.5, 0.8, -0.35] }) {
  const sun = new THREE.Vector3(...sunDir).normalize();
  const U = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    uScroll: { value: new THREE.Vector4(0, 0, 0, 0) }, uSunDir: { value: sun },
    uDeep: { value: new THREE.Color('#1b6781') }, uShallow: { value: new THREE.Color('#7fc8cf') }, uSunC: { value: new THREE.Color('#fff6ec') },
    uBedRock: { value: new THREE.Color('#625a70') }, uBedIce: { value: new THREE.Color('#c4e2ea') },
    uMap: { value: null }, uRip: { value: null },
  }]);
  U.uMap.value = bake(H, zc, X0, X1, solids, sun); U.uRip.value = rippleTexture();
  // (opaque, as the old water was: measured on the gorge route (SwiftShader), the same shader drawn see-through cost a
  //  sixth of the frame — a trivial one-colour shader drawn see-through cost the same, so it is the see-through pass over
  //  the terrain, not the water's arithmetic. The bed that shows at the banks is therefore the shader's own: `bed`)
  const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: FS, fog: true });
  mat.userData.noShadow = true;
  const water = new THREE.Mesh(stripGeo(zc, X0, X1), mat);
  water.name = 'hriver'; water.castShadow = false; water.receiveShadow = false; group.add(water);
  // the stream runs east (+x): the scroll kept in [0, 1) on the CPU (four numbers a frame; nothing allocated)
  const S = U.uScroll.value;
  const update = (dt) => { S.x = (S.x + dt * 0.085) % 1; S.y = (S.y + dt * 0.006) % 1; S.z = (S.z + dt * 0.19) % 1; S.w = (S.w - dt * 0.011 + 1) % 1; };
  return { water, update };
}
