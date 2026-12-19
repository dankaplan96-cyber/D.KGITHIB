// DOME-TEX (the user, 7.12: "the dome has no textures, for anything there"): the slate islet's shrine, its outcrops, its
// chime stones and its coffer were vertex colours only (ORDER-118's one mesh, DOME-209's parts), flat beside the islet's
// textured ground and cliffs. Their stone now carries a stone grain, read triplanar in the world's frame (no UVs: the
// asset and its colour bytes are unchanged, so dome209.js still finds the door's slab by them), on materials of their
// own (the shared VC and merge materials are not touched). The grain is divided by its own mean in linear light, so
// each surface keeps its colour on average; saturated colours (the shrubs' greens, the chalk's warm white is kept
// unsaturated enough) take less of it. One 512² canvas texture, no new draw. ?dometex=old: flat as before.
import * as THREE from 'three';
import { rng } from '../engine/math.js';
import { ctex, wrap9 } from './kit.js';

export const DOMETEX = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('dometex') !== 'old'; } catch { return true; } })();

// slate: thin layers along one axis (read across a wall they run level), flakes lifted off them, fine cracks, specks
export const slateTex = () => ctex('dome-slate', 512, 512, (x, S) => {
  const r = rng(209);
  x.fillStyle = '#8a8a8a'; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 46; i++) {   // the layers
    const y = r() * S, h = 3 + r() * 14, t = r();
    x.fillStyle = t < 0.45 ? 'rgba(170,170,170,0.35)' : t < 0.85 ? 'rgba(80,80,80,0.32)' : 'rgba(40,40,40,0.35)';
    wrap9(S, (ox, oy) => { x.beginPath(); x.moveTo(ox, y + oy); for (let k = 1; k <= 8; k++) x.lineTo(ox + k * S / 8, y + oy + (r() - 0.5) * 6); x.lineTo(ox + S, y + oy + h); x.lineTo(ox, y + oy + h); x.fill(); });
  }
  for (let i = 0; i < 120; i++) {   // flakes: a light top edge, a dark shadow under it
    const px = r() * S, py = r() * S, w = 20 + r() * 70, h = 4 + r() * 9;
    wrap9(S, (ox, oy) => {
      x.fillStyle = 'rgba(165,165,165,0.45)'; x.fillRect(px + ox, py + oy, w, h);
      x.fillStyle = 'rgba(45,45,45,0.45)'; x.fillRect(px + ox + 2, py + oy + h, w - 4, 2);
    });
  }
  x.strokeStyle = 'rgba(35,35,35,0.55)'; x.lineWidth = 1.3;
  for (let i = 0; i < 40; i++) {   // cracks across the layers
    let px = r() * S, py = r() * S; const pts = [[px, py]];
    for (let k = 0; k < 4; k++) { px += (r() - 0.5) * 12; py += 8 + r() * 16; pts.push([px, py]); }
    wrap9(S, (ox, oy) => { x.beginPath(); pts.forEach(([a, b], k) => (k ? x.lineTo(a + ox, b + oy) : x.moveTo(a + ox, b + oy))); x.stroke(); });
  }
  for (let i = 0; i < 3000; i++) { const t = r(); x.fillStyle = t < 0.5 ? '#b4b4b4' : '#4e4e4e'; x.fillRect(r() * S, r() * S, 1 + r() * 2, 1 + r() * 1.5); }
});

// the texture's mean in linear light (per channel), read once
const MEAN = new WeakMap();
function meanOf(t) {
  if (MEAN.has(t)) return MEAN.get(t);
  const c = t.image, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, m = [0, 0, 0];
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  for (let i = 0; i < d.length; i += 16) for (let k = 0; k < 3; k++) m[k] += lin(d[i + k]);   // (every fourth pixel is plenty)
  const n = d.length / 16, k = m.map((v) => n / v);
  MEAN.set(t, k);
  return k;
}

// a material's twin with the grain: scale (tiles per metre), amount (0..1)
const TWINS = new Map();
export function grained(m, { scale = 0.55, amount = 0.85 } = {}) {
  if (!DOMETEX || !m?.isMeshStandardMaterial || m.map || m.transparent || m.userData.dometex) return m;
  if (m.emissive && m.emissive.getHex() !== 0 && m.emissiveIntensity > 0.05) return m;   // (the crystals: they glow)
  const key = m.uuid + scale + amount;
  if (TWINS.has(key)) return TWINS.get(key);
  const t = slateTex(), k = meanOf(t), g = m.clone();
  g.name = (m.name || 'mat') + '+dometex'; g.userData.dometex = true;
  g.onBeforeCompile = (sh) => {
    sh.uniforms.uDT = { value: t };
    sh.uniforms.uDTk = { value: new THREE.Vector3(...k) };
    sh.uniforms.uDTs = { value: scale };
    sh.uniforms.uDTa = { value: amount };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vDTp;\nvarying vec3 vDTn;')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvDTp = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvDTn = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uDT;\nuniform vec3 uDTk;\nuniform float uDTs;\nuniform float uDTa;\nvarying vec3 vDTp;\nvarying vec3 vDTn;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      {
        vec3 w = pow(abs(normalize(vDTn)), vec3(4.0)); w /= (w.x + w.y + w.z);
        vec3 p = vDTp * uDTs;
        vec3 t = texture2D(uDT, p.zy).rgb * w.x + texture2D(uDT, p.xz).rgb * w.y + texture2D(uDT, vec2(p.x, p.y)).rgb * w.z;
        vec3 c = diffuseColor.rgb;
        float sat = (max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b))) / max(1e-3, max(c.r, max(c.g, c.b)));
        float a = uDTa * (1.0 - 0.75 * smoothstep(0.35, 0.7, sat));
        diffuseColor.rgb *= mix(vec3(1.0), t * uDTk, a);
      }`);
  };
  g.customProgramCacheKey = () => 'dometex';
  TWINS.set(key, g);
  return g;
}

// every mesh of a group (DOME-209's parts, after their merge) on its grained twin
export function grainGroup(G, o) {
  if (!DOMETEX || !G) return;
  G.traverse((m) => { if (m.isMesh && !Array.isArray(m.material)) m.material = grained(m.material, o); });
}
