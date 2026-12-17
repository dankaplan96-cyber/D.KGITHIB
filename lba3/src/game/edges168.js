// EDGES-168 (the owner, 17.12: "make sure in the open world everything is in the right place and not just thrown
// around"; the scouts' world167a/world167b and the picture agent's dropped shots). Four edges that read unfinished:
//   1. Zeelich's isles: under each island the cloud sea met the ground on a stepped, hard line (the ground's ring of
//      grid points beside the land, held at the waterline (SHORE −0.5) over the clouds (CLOUD_Y −1.4), drew a pale
//      stepped skirt round the island; the cliffs went into the clouds on a hard edge). Now: the ring's points under a
//      cliff are drawn deep under the clouds, at a low shore just under them (only drawn: the walked heights stay; a
//      harbour's as walked), so the rock goes straight down into the sea; and the rock takes what the cloud sea shows
//      behind it (its two lower layers' own textures, read where the view's line crosses them) over its last ~1.5 m
//      above it (per pixel, by height: no line, no step), the same from the play camera and from the air.
//   2. The isles' steep faces: the rock's triplanar weights were read from the smooth vertex normal, and the ground's
//      own layers (soil, sand, grass) from above only, so on the cliffs the reads ran down the faces in long streaks.
//      On steep faces the rock's weights come from the face's own normal and the ground's layers are read from the
//      side the face looks to (the screen derivatives the shader already takes); flat ground reads as before.
//   3. Zeelich's hub: the gold puff trees by the deck's rim: each stepped inward until its crown keeps 3.5 m off the
//      rim (same trees, same count, their colliders with them).
//   4. Desert Island: the original's coast (its 1.7 m height grid's land cells) stair-stepped along the north and east
//      shores, and the sea bed held at −3.2 m to the patch's edge, where the view through the shallow water past the
//      last terrain cell showed the sky: a pale straight strip in the sea. The coast's land mask is blurred and cut
//      (rounding the steps, keeping inlets wider than ~2 m), the low banks beside it smoothed, and a low beach runs into
//      the water over its last metres, away from our places, tracks, the pier, the cove and the rill; the open sea's
//      bed deepens toward the patch's edge. coastDist (the dressing's) stays the original's.
// `?edges168=old`: all four as before (today's look exactly).
import * as THREE from 'three';

export const EDGES168 = typeof location === 'undefined' || !/[?&]edges168=old\b/.test(location.search);

// ------------------------------------------------------------------------------------------- 1. the isles' edge ring
// visY for the isle's Terrain: a sea grid point beside the land is drawn deep under the clouds unless one of its cells
// is a low shore (land under a step over SHORE: he may step there) or a harbour's; a low shore's is drawn just under
// the clouds' middle layer (lowDeep; null: as walked, where the clouds lie far under it), a harbour's as walked.
//   A: { cx, cz, gx, gz } of the data grid; L: { nx, nz, cell }; H heights (null: sea); low(top) → a low shore's cell
export function isleVisY({ A, L, H, shore, low, harbour, deep, lowDeep = null }) {
  if (!EDGES168) return null;
  const { nx, nz } = L, { cx, cz, gx, gz } = A;
  const drop = new Uint8Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i; if (H[k] != null || !shore[k]) continue;
    if (harbour(cx(i), cz(j))) continue;
    let keep = false;
    for (let b = -1; b <= 0 && !keep; b++) for (let a = -1; a <= 0; a++) {   // (the four cells round the point)
      const i0 = i + a, j0 = j + b; if (i0 < 0 || j0 < 0 || i0 + 1 >= nx || j0 + 1 >= nz) continue;
      const c = [H[j0 * nx + i0], H[j0 * nx + i0 + 1], H[(j0 + 1) * nx + i0], H[(j0 + 1) * nx + i0 + 1]].filter((v) => v != null);
      if (c.length && low(Math.max(...c))) { keep = true; break; }
    }
    drop[k] = keep ? 2 : 1;
  }
  let n = 0; for (let k = 0; k < drop.length; k++) n += drop[k] === 1;
  const f = (x, z, h) => {
    const i = Math.round(gx(x)), j = Math.round(gz(z));
    if (i < 0 || j < 0 || i >= nx || j >= nz) return h;
    const d = drop[j * nx + i];
    return d === 1 ? Math.min(h, deep) : d === 2 && lowDeep != null ? Math.min(h, lowDeep) : h;
  };
  f.dropped = n;
  return f;
}

// ------------------------------------------------------------- 1 + 2. the isle terrain's look (one shader variant)
const STEEP = `
            { vec3 fN = normalize(cross(dPx, dPy)); float fS = 1.0 - smoothstep(0.45, 0.72, abs(fN.y));   // (EDGES-168: on a steep face, the face's own normal)
              if (fS > 0.0) { vec3 fW = pow(abs(fN), vec3(4.0)); fW /= (fW.x + fW.y + fW.z); bw = mix(bw, fW, fS); } }`;
// and the ground's own layers (soil, sand, grass, paving: read from above, vWPos.xz) on a steep face (its own normal
// under 0.6 from level, ~53°) read from the side the face looks to, along its height: on Otringal's cliffs the read
// from above stretched each texel down the face into long streaks. Flat ground and slopes up to ~50° read as before
const SIDE = `
          { vec3 fN = normalize(cross(dPx, dPy));   // (EDGES-168: a steep face's ground, read from its side)
            if (abs(fN.y) < 0.6) { bool sX = abs(fN.x) > abs(fN.z);
              tuv = (sX ? vWPos.zy : vWPos.xy) * 0.22; gx = (sX ? dPx.zy : dPx.xy) * 0.22; gy = (sX ? dPy.zy : dPy.xy) * 0.22; } }`;
// The rock over the cloud sea, toward it, takes what the view would meet behind it: the sea's two lower layers where
// the view's line, carried on past the rock, crosses each (its texture as the layer draws it there: tint × billow, the
// middle one over the bottom one by its opacity × alpha); under the middle layer nothing of the rock is drawn (its
// gaps show the layer under it, as everywhere). At the layer the rock is what the layer shows: no line, no step.
// (Two texture reads, only on the rock within the band over the clouds.)
const SEE = `
  float e168 = 1.0 - smoothstep(uE168Y.x, uE168Y.y, vWPos.y);
  vec3 e168d = normalize(vWPos - cameraPosition); float e168v = min(e168d.y, -0.04);
  vec3 e168h0 = vWPos + e168d * ((uE168L.x - vWPos.y) / e168v), e168h1 = vWPos + e168d * ((uE168L.y - vWPos.y) / e168v);
  vec2 e168q0 = vec2(e168h0.x - uE168O.x, uE168O.y - e168h0.z) / uE168O.z + 0.5, e168q1 = vec2(e168h1.x - uE168O.x, uE168O.y - e168h1.z) / uE168O.z + 0.5;
  e168q0 = e168q0 * uE168M0.xy + uE168M0.zw; e168q1 = e168q1 * uE168M1.xy + uE168M1.zw;
  vec2 e168g0x = dFdx(e168q0), e168g0y = dFdy(e168q0), e168g1x = dFdx(e168q1), e168g1y = dFdy(e168q1);
  if (e168 > 0.0) {   // (EDGES-168: into the cloud sea)
    vec4 e168t0 = textureGrad(uE168T0, e168q0, e168g0x, e168g0y), e168t1 = textureGrad(uE168T1, e168q1, e168g1x, e168g1y);
    vec3 e168s = mix(uE168C0 * e168t0.rgb, uE168C1 * e168t1.rgb, clamp(uE168L.z * e168t1.a, 0.0, 1.0));
    outgoingLight = mix(outgoingLight, e168s, e168);
  }
`;
// terrain: the isle's Terrain; clouds: the sea's bottom and middle layers [{ m, op, y, map }] (the top one draws itself
// over the band); at: the layers' centre (world x, z), size: their side (m); y0..y1: the band over which the rock goes
// into them (whole at y0, none from y1); cut: nothing of the rock drawn under it. Returns an updater (dt, t).
export function isleLook(terrain, { clouds, at, size, y0, y1, cut }) {
  if (!EDGES168 || clouds.length < 2) return null;
  let mat = null; terrain.mesh.traverse((o) => { if (!mat && o.material) mat = o.material; });
  if (!mat || !mat.onBeforeCompile) return null;
  const [c0, c1] = clouds;
  const U = {
    uE168Y: { value: new THREE.Vector3(y0, y1, cut) }, uE168L: { value: new THREE.Vector3(c0.y, c1.y, c1.op) }, uE168O: { value: new THREE.Vector3(at[0], at[1], size) },
    uE168T0: { value: c0.map }, uE168T1: { value: c1.map }, uE168M0: { value: new THREE.Vector4() }, uE168M1: { value: new THREE.Vector4() },
    uE168C0: { value: c0.m.color }, uE168C1: { value: c1.m.color },   // (the layers' own colours: the sky's tint follows)
  };
  const prev = mat.onBeforeCompile, prevKey = mat.customProgramCacheKey;
  mat.onBeforeCompile = (sh, r) => {
    prev(sh, r);
    Object.assign(sh.uniforms, U);
    let f = sh.fragmentShader;
    if (f.includes('vec3 dPx = dFdx(vWPos)')) f = f.replace('bw /= (bw.x + bw.y + bw.z);', 'bw /= (bw.x + bw.y + bw.z);' + STEEP).replace('vec2 gx = dPx.xz * 0.22, gy = dPy.xz * 0.22;', 'vec2 gx = dPx.xz * 0.22, gy = dPy.xz * 0.22;' + SIDE);
    f = 'uniform vec3 uE168Y, uE168L, uE168O, uE168C0, uE168C1; uniform vec4 uE168M0, uE168M1; uniform sampler2D uE168T0, uE168T1;\n'
      + f.replace('void main() {', 'void main() {\n  if (vWPos.y < uE168Y.z) discard;   // (EDGES-168)').replace('#include <opaque_fragment>', SEE + '#include <opaque_fragment>');
    sh.fragmentShader = f;
  };
  mat.customProgramCacheKey = () => (prevKey ? prevKey.call(mat) : '') + '-e168';
  mat.needsUpdate = true;
  const update = () => {   // (the layers' drift: their maps' repeat and offset, as the layers read them)
    U.uE168M0.value.set(c0.map.repeat.x, c0.map.repeat.y, c0.map.offset.x, c0.map.offset.y);
    U.uE168M1.value.set(c1.map.repeat.x, c1.map.repeat.y, c1.map.offset.x, c1.map.offset.y);
  };
  update();
  return update;
}

// ------------------------------------------------------------------------------------------- 3. the hub's rim trees
// (x, z) a tree that stands; s its scale; ok(x, z, need) its spot is clear for it with need m to the rim; dist(x, z)
// the distance to the rim (m, + inside). Returns [x, z]: the same spot, or the nearest one inward where the crown
// (≈ 1.75 m × s from the trunk) keeps 3.5 m off the rim: from any side the crown stands over the deck, not by its edge.
export const CROWN = 1.75;
export function rimTree(x, z, s, ok, dist) {
  if (!EDGES168) return [x, z];
  const need = CROWN * s + 3.5;
  if (dist(x, z) >= need) return [x, z];
  const e = 0.3, gxd = dist(x + e, z) - dist(x - e, z), gzd = dist(x, z + e) - dist(x, z - e), g = Math.hypot(gxd, gzd) || 1;
  const a0 = Math.atan2(gzd / g, gxd / g);
  for (let d = 0.25; d <= 10; d += 0.25) for (const da of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05]) {
    const nx = x + Math.cos(a0 + da) * d, nz = z + Math.sin(a0 + da) * d;
    if (dist(nx, nz) >= need && ok(nx, nz, need)) return [+nx.toFixed(2), +nz.toFixed(2)];
  }
  return [x, z];
}

// ----------------------------------------------------------------------------------------------- 4. Desert's coast
// a separable Gaussian over an n × n grid (σ in cells)
export function blurGrid(F, n, sg) {
  const rad = Math.ceil(sg * 2.5), W = []; let ws = 0;
  for (let q = -rad; q <= rad; q++) { const w = Math.exp(-(q * q) / (2 * sg * sg)); W.push(w); ws += w; }
  for (let q = 0; q < W.length; q++) W[q] /= ws;
  const T = new Float32Array(n * n), B = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let a = 0; for (let q = -rad; q <= rad; q++) a += W[q + rad] * F[j * n + Math.max(0, Math.min(n - 1, i + q))]; T[j * n + i] = a; }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let a = 0; for (let q = -rad; q <= rad; q++) a += W[q + rad] * T[Math.max(0, Math.min(n - 1, j + q)) * n + i]; B[j * n + i] = a; }
  return B;
}
// the open sea's bed toward a square patch's edge (half: its half size, m): from −3.2 at 24 m in to −10 at its edge
// (the water shader's own depth off the map), only well off the shore (cd: m inland, − at sea)
export function seaDeep(x, z, out, cd, half) {
  if (!EDGES168) return out;
  const e = Math.max(Math.abs(x), Math.abs(z)), k = smooth(half - 26, half - 1, e) * smooth(-6, -16, cd);
  return k > 0 ? Math.min(out, out + (-10 - out) * k) : out;
}
const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
