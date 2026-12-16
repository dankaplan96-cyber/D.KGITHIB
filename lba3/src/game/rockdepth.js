// ROCKDEPTH-1612 (FEEDBACK-REGISTRY; docs/lba-maturity/ROCKDEPTH-1612.md). The owner's photo from v238: by the Citadel
// square's south edge at the advert column, a rock in front of the camera, its texture stretched and blurry close up.
// The owner's pick after ROCKS-157's drafts: keep Citadel's own rocks (their shapes and places as in v239) and give
// them texture and depth. A shader change on the cliff rocks' one material (cliffs.js buildCliffRocks; shared with
// STONES-31's stones and the plateau's ring stones): no geometry, no collider, no texture and no draw call added.
//   projection   the rock tile by world position from the three axes, blended by the facet's normal (a steep facet
//                no longer takes the tile stretched along its slope), at the same 0.32 repeats a metre
//   close detail a finer octave of the same tile (×3.7, on the facet's main axis), faded in within ~10 m of the eye;
//                off on Low (world.js setDetail)
//   depth        the tile's dark lines and pits deeper and its light planes a little lighter (the mean kept: a factor
//                from the tile's own pixels); facets turned up lighter, turned down darker; a bump from the tile's
//                light and dark (three's screen-space bump), so the sun catches the relief; a damp foot, darker within
//                0.8 m of the ground (each corner's height over the ground in its uv's x, which the shader no longer
//                reads as a texture coordinate: no new attribute)
// STONE-1512's warm grey (the material's colour) stays the mid tone at its brightness. Under `?stone1512=old` it is off
// with the rest of STONE-1512. `?rockdepth=old` gives v239's rocks exactly.
import * as THREE from 'three';
import { ST1512 } from './stone1512.js';

const ON = typeof location === 'undefined' || !/[?&]rockdepth=old\b/.test(location.search);
export const RD1612 = ST1512 && ON;

const TEX = 0.32;            // the tile's repeats a metre (cliffs.js TEX)
const DETAIL = 3.7;          // the close octave's scale
const U = { uRdDetail: { value: 1 }, uRdK: { value: 1 }, uRdMeanL: { value: 0.3 }, uRdDM: { value: 1 } };
// the close octave and most of the bump: off on Low (world.js W.setDetail: the small detail's switch)
export const setRockDetail = (on) => { U.uRdDetail.value = on ? 1 : 0; };

const lin = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
// the crevice curve on a texel's luminance over the tile's mean (the shader's, the same numbers)
const curve = (r) => { const t = Math.min(1, Math.max(0, (r - 0.45) / 0.65)); return 0.55 + 0.62 * t * t * (3 - 2 * t); };
// the tile's mean luminance (linear) and the factor that keeps its mean under the curve; read once from its canvas
function tileStats(tex) {
  try {
    const img = tex.image, c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data, L = [];
    for (let i = 0; i < d.length; i += 16) L.push(0.2126 * lin(d[i] / 255) + 0.7152 * lin(d[i + 1] / 255) + 0.0722 * lin(d[i + 2] / 255));
    const m = L.reduce((a, v) => a + v, 0) / L.length;
    const k = L.reduce((a, v) => a + v * curve(v / m), 0) / L.length;
    // (the close octave's mean, its luminance over the tile's clamped as the shader clamps it: divided out, so the octave
    //  adds grain, not light or dark)
    const dm = L.reduce((a, v) => a + Math.min(1.5, Math.max(0.5, v / m)), 0) / L.length;
    return { mean: m, k: m / k, dm };
  } catch { return { mean: 0.3, k: 1, dm: 1 }; }
}

const PARS_V = /* glsl */`
varying vec3 vRdW;
varying float vRdG;`;
const WORLD_V = /* glsl */`
vRdW = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
vRdG = uv.x;`;
const PARS_F = /* glsl */`
varying vec3 vRdW;
varying float vRdG;
uniform float uRdDetail, uRdK, uRdMeanL, uRdDM;
float rdLum( vec3 c ) { return dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ); }
vec3 rdPerturb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDir ) {
  vec3 vSigmaX = normalize( dFdx( surf_pos ) ), vSigmaY = normalize( dFdy( surf_pos ) ), vN = surf_norm;
  vec3 R1 = cross( vSigmaY, vN ), R2 = cross( vN, vSigmaX );
  float fDet = dot( vSigmaX, R1 ) * faceDir;
  vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
  return normalize( abs( fDet ) * surf_norm - vGrad );
}`;
const MAP_F = /* glsl */`
// (ROCKDEPTH-1612: the tile from the three axes by world position, blended by the facet's normal)
vec3 rdN = normalize( cross( dFdx( vRdW ), dFdy( vRdW ) ) );
vec3 rdB = pow( abs( rdN ), vec3( 4.0 ) ); rdB /= rdB.x + rdB.y + rdB.z;
vec2 rdUX = vRdW.zy * ${TEX}, rdUY = vRdW.xz * ${TEX}, rdUZ = vRdW.xy * ${TEX};
vec3 rdT = texture2D( map, rdUX ).rgb * rdB.x + texture2D( map, rdUY ).rgb * rdB.y + texture2D( map, rdUZ ).rgb * rdB.z;
// the close octave, on the facet's main axis, faded in near the eye
float rdFade = uRdDetail * ( 1.0 - smoothstep( 3.0, 10.0, length( vRdW - cameraPosition ) ) );
vec2 rdUD = rdB.x > rdB.y && rdB.x > rdB.z ? rdUX : ( rdB.y > rdB.z ? rdUY : rdUZ );
float rdD = rdLum( texture2D( map, rdUD * ${DETAIL} + vec2( 0.37, 0.71 ) ).rgb ) / uRdMeanL;
float rdL = rdLum( rdT ) / uRdMeanL;
// crevices deeper, light planes a little lighter (uRdK keeps the tile's mean); up lighter, down darker
vec3 rdC = rdT * ( 0.55 + 0.62 * smoothstep( 0.45, 1.1, rdL ) ) * uRdK;
rdC *= mix( 1.0, clamp( rdD, 0.5, 1.5 ) / uRdDM, 0.45 * rdFade );
rdC *= 1.0 + 0.16 * smoothstep( 0.45, 0.9, rdN.y ) - 0.12 * smoothstep( 0.3, 0.8, -rdN.y );
rdC *= 1.0 + 0.11 * rdFade;   // (near the eye the bump and the octave read ~10 % darker at 1.5 m: measured, given back)
rdC *= mix( 0.7, 1.0, smoothstep( 0.0, 0.8, vRdG ) );   // (the damp foot)
float rdH = rdL + ( rdD - 1.0 ) * 0.6 * rdFade;
diffuseColor.rgb *= rdC;`;
const BUMP_F = /* glsl */`
// (ROCKDEPTH-1612: the tile's light and dark as relief; most of it near the eye and above Low)
normal = rdPerturb( - vViewPosition, normal, vec2( dFdx( rdH ), dFdy( rdH ) ) * ( 0.02 + 0.035 * rdFade ), faceDirection );`;

// The rocks' material: its shader text changed once (one program, as before: its key gains '|rd1612').
export function rockDepth(mat, tex) {
  if (!RD1612 || !mat || !tex || mat.userData.rd1612) return false;
  const st = tileStats(tex);
  U.uRdK.value = st.k; U.uRdMeanL.value = st.mean; U.uRdDM.value = st.dm;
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

// the damp foot: each corner's height over the ground under it into its uv's x, for every mesh drawn with the rocks'
// material (the cliff rocks; STONES-31's stones and the plateau's ring stones: no foot, 99); once Citadel is built
export function rockFoot(root, mat, H) {
  if (!RD1612 || !mat?.userData?.rd1612) return 0;
  let n = 0;
  root.traverse((o) => {
    if (!o.isMesh || o.material !== mat) return;
    const P = o.geometry.attributes.position, UV = o.geometry.attributes.uv;
    if (!P || !UV) return;
    const rock = o.name === 'cliffRocks', v = new THREE.Vector3();
    o.updateMatrixWorld(true);
    for (let i = 0; i < P.count; i++) {
      if (rock) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); UV.setXY(i, v.y - H(v.x, v.z), 0); if (v.y - H(v.x, v.z) < 0.8) n++; } else UV.setXY(i, 99, 0);
    }
    UV.needsUpdate = true;
  });
  return n;
}
