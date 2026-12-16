// ROCKDEPTH-1612 (FEEDBACK-REGISTRY; docs/lba-maturity/ROCKDEPTH-1612.md). The owner's photo from v238: by the Citadel
// square's south edge at the advert column, a rock in front of the camera, its texture stretched and blurry close up.
// The owner's pick after ROCKS-157's drafts: keep Citadel's own rocks (their shapes and places as in v239) and give
// them texture and depth. A shader change on the cliff rocks' one material (cliffs.js buildCliffRocks; shared with
// STONES-31's stones and the plateau's ring stones): no geometry, no collider, no texture and no draw call added.
// The owner on draft 2: "why does it look like 2 textures that have nothing to do with each other?" (the rock drew the
// tile at another scale than the terrain's rock face behind it). One surface, depth not required:
//   projection   the terrain rock's own (terrain.js: the tile by world position from the three axes, 0.14 repeats a
//                metre, heights × 1.25): a rock and the face behind it read as one stone, no facet stretched
//   blend        by the rock's smoothed normal (rockFoot below): the facets of one rock share their projections, the
//                pattern runs on across an edge
//   close relief the same tile at twice the scale, as relief only (no second pattern in the colour), faded in within
//                ~10 m of the eye; off on Low (world.js setDetail)
//   depth        the tile's dark lines a little deeper and its light planes a little lighter (the mean kept: a factor
//                from the tile's own pixels); a light bump from the tile's light and dark (three's screen-space bump);
//                a damp foot, darker within 0.9 m of gentle ground (each corner's height over it in its uv's x, which
//                the shader no longer reads as a texture coordinate: no new attribute)
// STONE-1512's warm grey (the material's colour) stays the mid tone at its brightness. Under `?stone1512=old` it is off
// with the rest of STONE-1512. `?rockdepth=old` gives v239's rocks exactly.
import * as THREE from 'three';
import { ST1512 } from './stone1512.js';

const ON = typeof location === 'undefined' || !/[?&]rockdepth=old\b/.test(location.search);
export const RD1612 = ST1512 && ON;

// the terrain's own rock (terrain.js: its cliffs' triplanar, 0.14 repeats a metre, heights × 1.25): the same scale and
// the same axes, so a rock and the rock face behind it read as one stone, the pattern running on from one to the other
const TEX = 0.14, TY = 1.25;
// the whole look's gain: the mean of the rock regions at the play camera kept within a few per cent of v239's (measured
// on the owner's spot, the garden and the lighthouse: captures/rockdepth-1612)
const GAIN = 0.95;
const U = { uRdDetail: { value: 1 }, uRdK: { value: 1 }, uRdMeanL: { value: 0.3 }, uRdGain: { value: GAIN } };
// the close octave and most of the bump: off on Low (world.js W.setDetail: the small detail's switch)
export const setRockDetail = (on) => { U.uRdDetail.value = on ? 1 : 0; };

const lin = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
// the crevice curve on a texel's luminance over the tile's mean (the shader's, the same numbers)
const curve = (r) => { const t = Math.min(1, Math.max(0, (r - 0.45) / 0.65)); return 0.7 + 0.4 * t * t * (3 - 2 * t); };
// the tile's mean luminance (linear) and the factor that keeps its mean under the curve; read once from its canvas
function tileStats(tex) {
  try {
    const img = tex.image, c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data, L = [];
    for (let i = 0; i < d.length; i += 16) L.push(0.2126 * lin(d[i] / 255) + 0.7152 * lin(d[i + 1] / 255) + 0.0722 * lin(d[i + 2] / 255));
    const m = L.reduce((a, v) => a + v, 0) / L.length;
    const k = L.reduce((a, v) => a + v * curve(v / m), 0) / L.length;
    return { mean: m, k: m / k };
  } catch { return { mean: 0.3, k: 1 }; }
}

const PARS_V = /* glsl */`
varying vec3 vRdW, vRdS;
varying float vRdG;`;
const WORLD_V = /* glsl */`
vRdW = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
vRdS = ( modelMatrix * vec4( objectNormal, 0.0 ) ).xyz;
vRdG = uv.x;`;
const PARS_F = /* glsl */`
varying vec3 vRdW, vRdS;
varying float vRdG;
uniform float uRdDetail, uRdK, uRdMeanL, uRdGain;
float rdLum( vec3 c ) { return dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ); }
vec3 rdPerturb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDir ) {
  vec3 vSigmaX = normalize( dFdx( surf_pos ) ), vSigmaY = normalize( dFdy( surf_pos ) ), vN = surf_norm;
  vec3 R1 = cross( vSigmaY, vN ), R2 = cross( vN, vSigmaX );
  float fDet = dot( vSigmaX, R1 ) * faceDir;
  vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
  return normalize( abs( fDet ) * surf_norm - vGrad );
}`;
const MAP_F = /* glsl */`
// (ROCKDEPTH-1612: the tile from the three axes by world position, blended by the rock's smoothed normal, so the
//  facets of one rock share their projections and the pattern runs on across an edge)
vec3 rdB = pow( abs( normalize( vRdS ) ), vec3( 6.0 ) ); rdB /= rdB.x + rdB.y + rdB.z;
vec2 rdUX = vec2( vRdW.z, vRdW.y * ${TY} ) * ${TEX}, rdUY = vRdW.xz * ${TEX}, rdUZ = vec2( vRdW.x, vRdW.y * ${TY} ) * ${TEX};
vec3 rdT = texture2D( map, rdUX ).rgb * rdB.x + texture2D( map, rdUY ).rgb * rdB.y + texture2D( map, rdUZ ).rgb * rdB.z;
float rdL = rdLum( rdT ) / uRdMeanL;
// the close relief: the same tile at twice the scale, as relief only (no second pattern in the colour), near the eye
float rdFade = uRdDetail * ( 1.0 - smoothstep( 3.0, 10.0, length( vRdW - cameraPosition ) ) );
float rdD = 1.0;
if ( rdFade > 0.001 ) {
  vec3 rdK = vec3( 2.0, 2.0 * ${TY}, 2.0 ), rdPx = dFdx( vRdW ) * rdK, rdPy = dFdy( vRdW ) * rdK, rdW2 = vRdW * rdK;
  rdD = rdLum( textureGrad( map, rdW2.zy * ${TEX}, rdPx.zy * ${TEX}, rdPy.zy * ${TEX} ).rgb * rdB.x + textureGrad( map, rdW2.xz * ${TEX}, rdPx.xz * ${TEX}, rdPy.xz * ${TEX} ).rgb * rdB.y
             + textureGrad( map, rdW2.xy * ${TEX}, rdPx.xy * ${TEX}, rdPy.xy * ${TEX} ).rgb * rdB.z ) / uRdMeanL;
}
// the tile's dark lines and pits a little deeper, its light planes a little lighter (uRdK keeps the tile's mean)
vec3 rdC = rdT * ( 0.7 + 0.4 * smoothstep( 0.45, 1.1, rdL ) ) * uRdK;
rdC *= mix( 0.74, 1.0, smoothstep( 0.0, 0.9, vRdG ) );   // (the damp foot: 0.9 m)
rdC *= uRdGain;
float rdH = rdL + ( rdD - 1.0 ) * 0.8 * rdFade;
diffuseColor.rgb *= rdC;`;
const BUMP_F = /* glsl */`
// (ROCKDEPTH-1612: the tile's light and dark as relief; the finer half near the eye and above Low)
normal = rdPerturb( - vViewPosition, normal, vec2( dFdx( rdH ), dFdy( rdH ) ) * ( 0.025 + 0.03 * rdFade ), faceDirection );`;

// The rocks' material: its shader text changed once (one program, as before: its key gains '|rd1612').
export function rockDepth(mat, tex) {
  if (!RD1612 || !mat || !tex || mat.userData.rd1612) return false;
  const st = tileStats(tex);
  U.uRdK.value = st.k; U.uRdMeanL.value = st.mean;
  const P = THREE.Material.prototype;
  mat.onBeforeCompile = function (sh, r) {
    P.onBeforeCompile.call(this, sh, r);
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>' + PARS_V).replace('#include <worldpos_vertex>', '#include <worldpos_vertex>' + WORLD_V);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + PARS_F).replace('#include <map_fragment>', MAP_F).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>' + BUMP_F);
  };
  mat.customProgramCacheKey = function () { return P.customProgramCacheKey.call(this) + '|rd1612'; };
  mat.userData.rd1612 = st; mat.userData.rd1612u = U;
  mat.userData.batchSafe = true;   // (its shader reads world space only: drawbatch.js may batch it per cell, as before)
  mat.needsUpdate = true;
  return true;
}

// once Citadel is built, for every mesh drawn with the rocks' material: the damp foot, each corner's height over the
// ground under it into its uv's x (the cliff rocks; STONES-31's stones and the plateau's ring stones: no foot, 99); and
// the cliff rocks' normals smoothed (each corner the area-weighted mean of the facets that meet there), which the
// shader blends its projections by. The light keeps the flat facets (flatShading: the normal attribute is not lit)
export function rockFoot(root, mat, H) {
  if (!RD1612 || !mat?.userData?.rd1612) return 0;
  let n = 0;
  root.traverse((o) => {
    if (!o.isMesh || o.material !== mat) return;
    const P = o.geometry.attributes.position, UV = o.geometry.attributes.uv, N = o.geometry.attributes.normal;
    if (!P || !UV) return;
    const rock = o.name === 'cliffRocks', v = new THREE.Vector3();
    o.updateMatrixWorld(true);
    for (let i = 0; i < P.count; i++) {
      if (!rock) { UV.setXY(i, 99, 0); continue; }
      v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld);
      // (over gentle ground only: a rock on a cliff stands on the cliff's own rock, which has no damp foot either)
      const gx = H(v.x + 0.5, v.z) - H(v.x - 0.5, v.z), gz = H(v.x, v.z + 0.5) - H(v.x, v.z - 0.5), f = Math.hypot(gx, gz) < 0.7 ? v.y - H(v.x, v.z) : 99;
      UV.setXY(i, f, 0); if (f < 0.9) n++;
    }
    UV.needsUpdate = true;
    if (rock && N && !o.geometry.index) {
      const key = (i) => Math.round(P.getX(i) * 1000) + ',' + Math.round(P.getY(i) * 1000) + ',' + Math.round(P.getZ(i) * 1000);
      const S = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
      for (let t = 0; t < P.count; t += 3) {
        a.fromBufferAttribute(P, t); b.fromBufferAttribute(P, t + 1).sub(a); c.fromBufferAttribute(P, t + 2).sub(a); b.cross(c);   // (area-weighted)
        for (let k = 0; k < 3; k++) { const q = key(t + k), s = S.get(q); if (s) { s[0] += b.x; s[1] += b.y; s[2] += b.z; } else S.set(q, [b.x, b.y, b.z]); }
      }
      for (let i = 0; i < P.count; i++) { const s = S.get(key(i)); v.set(s[0], s[1], s[2]).normalize(); N.setXYZ(i, v.x, v.y, v.z); }
      N.needsUpdate = true;
    }
  });
  return n;
}
