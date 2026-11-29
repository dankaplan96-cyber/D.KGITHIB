// LIGHTING-SPEC / P201, the user (29.11): "don't forget that the lamps should light up and affect their surroundings
// with their light at night". The real lights are few (the light pool's 8 / 4 / 2 slots, the nearest lamps), so every
// outdoor lamp also gets the cheap part of its light, which never runs out:
//   - a soft pool of its light on the ground under it (one merged additive mesh per area, the rooms' pool material);
//   - a halo round its bulb (one batch of camera-facing points per area, additive, depth-tested: a wall hides it).
// Both fade in at dusk and out by day with the sky state's lamp gain (lightsky.js), so by day nothing shows. The lamps
// are found from the drawn world itself (no builder lists them): the meshes whose material glows (an emissive colour of
// some strength, not a window pane), clustered into bulb-sized sites on a 1 m lattice, between 1.2 and 9 m over the
// ground. The nearest lamps still take the real light slots (walls, doors, people passing lit; their highlights on wet
// ground). Scanned once per area, the first frame it is shown (behind the scene change's black); one program each for
// the pools (the rooms' own) and the halos (made in the warm-up).
import * as THREE from 'three';

const SITE_MAX = 220, CELL = 1.0;
const WARM = new THREE.Color('#ffd49a');
let HALO_TEX = null;
function haloTex() {
  if (HALO_TEX) return HALO_TEX;
  const S = 64, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const x = cv.getContext('2d'), g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,0.55)'); g.addColorStop(0.5, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  HALO_TEX = new THREE.CanvasTexture(cv); HALO_TEX.colorSpace = THREE.SRGBColorSpace;
  return HALO_TEX;
}
export const HALO_MAT = new THREE.PointsMaterial({ size: 1.7, sizeAttenuation: true, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: true, opacity: 0 });
HALO_MAT.name = 'lightspec-halos';
// (the halos' program made with the scene's: a hidden stand-in shaped as the halos are — positions and colours, no uv:
//  three makes points with a uv attribute a different program, so warmup.js's generic stand-in would not do)
export function warmLamps(scene) {
  HALO_MAT.map = haloTex();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1000, 0], 3)); g.setAttribute('color', new THREE.Float32BufferAttribute([0, 0, 0], 3));
  const p = new THREE.Points(g, HALO_MAT); p.name = 'warm:lightspec-halos'; p.visible = false; p.frustumCulled = false; p.userData.keep = true; p.userData.lsSkip = true;
  scene.add(p);
}

// a glowing material that is a lamp's bulb or glass (not a window pane: those only glow; not a dim trim)
const isWindow = (m) => { const e = m.emissive; return e.r > 0.5 && e.g > 0.35 && e.b < e.r && (m.roughness ?? 1) <= 0.3 && (m.emissiveIntensity ?? 1) <= 0.4 && !(e.b > 0.6); };
function glowing(m) {
  if (!m || !m.emissive || m.emissiveMap || m.userData?.lsNoLamp || isWindow(m)) return false;   // (emissiveMap: a screen, a sign, a sea)
  const e = m.emissive, k = m.emissiveIntensity ?? 1;
  return (e.r + e.g + e.b) * k > 0.15 && !(m.transparent && m.opacity < 0.3);
}
const _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _c = new THREE.Color();

// the lamp sites of an area: [{ x, y, z, col }] in world space
function scan(root, groundAt, [lo, hi] = [1.2, 9]) {
  const cells = new Map();
  let strength = 0;
  const add = (x, y, z, col) => {
    const k = Math.round(x / CELL) + ',' + Math.round(y / CELL) + ',' + Math.round(z / CELL);
    let c = cells.get(k); if (!c) cells.set(k, (c = { x: 0, y: 0, z: 0, n: 0, lo: [x, y, z], hi: [x, y, z], col: col.clone(), str: strength }));
    c.str = Math.max(c.str, strength);
    c.x += x; c.y += y; c.z += z; c.n++;
    c.lo[0] = Math.min(c.lo[0], x); c.lo[1] = Math.min(c.lo[1], y); c.lo[2] = Math.min(c.lo[2], z);
    c.hi[0] = Math.max(c.hi[0], x); c.hi[1] = Math.max(c.hi[1], y); c.hi[2] = Math.max(c.hi[2], z);
  };
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!o.isMesh || o.isBatchedMesh || o.isSkinnedMesh || !o.geometry?.attributes?.position || o.userData.lsSkip) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    if (!mats.some(glowing)) return;
    const P = o.geometry.attributes.position, idx = o.geometry.index, groups = Array.isArray(o.material) && o.geometry.groups.length ? o.geometry.groups : [{ start: 0, count: idx ? idx.count : P.count, materialIndex: 0 }];
    const each = (M) => {
      for (const g of groups) {
        const m = mats[g.materialIndex ?? 0]; if (!glowing(m)) continue;
        _c.copy(m.emissive); strength = (m.emissive.r + m.emissive.g + m.emissive.b) * (m.emissiveIntensity ?? 1);
        const step = Math.max(1, Math.floor(g.count / 600));   // (a sample of the vertices: a site needs a few)
        for (let i = g.start; i < g.start + g.count; i += step) {
          const vi = idx ? idx.getX(i) : i;
          _v.fromBufferAttribute(P, vi).applyMatrix4(M);
          add(_v.x, _v.y, _v.z, _c);
        }
      }
    };
    if (o.isInstancedMesh) for (let i = 0; i < Math.min(o.count, 400); i++) { o.getMatrixAt(i, _m); _m.premultiply(o.matrixWorld); each(_m); }
    else each(o.matrixWorld);
  });
  // cells → sites: bulb-sized, up a post or a wall (not a glowing crystal on the ground), merged when close
  const sites = [];
  for (const c of cells.values()) {
    const w = Math.max(c.hi[0] - c.lo[0], c.hi[2] - c.lo[2]);
    if (w > 1.4) continue;
    const x = c.x / c.n, y = c.y / c.n, z = c.z / c.n, gy = groundAt(x, z);
    if (!(y - gy > lo && y - gy < hi)) continue;
    if (sites.some((s) => Math.hypot(s.x - x, s.z - z) < 1.6 && Math.abs(s.y - y) < 1.5)) continue;
    sites.push({ x, y, z, gy, col: c.col.clone(), dim: c.str < 0.5 });
    if (sites.length >= SITE_MAX) break;
  }
  return sites;
}

// one area's pools and halos (added to its root; hidden with it)
function build(root, sites, poolMat, inside = false) {
  const pos = [], uv = [], col = [], idx = [], hp = [], hc = [];
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  for (const s of sites) {
    // the light's colour: the bulb's hue drawn towards a lamp's warm white (a blue glass globe still throws warm light)
    _c.copy(s.col); const mx = Math.max(_c.r, _c.g, _c.b, 1e-3); _c.multiplyScalar(1 / mx).lerp(WARM, 0.6);
    const h = s.y - s.gy, r = inside ? Math.min(2.2, 0.9 + h * 0.5) : Math.min(3.8, 1.7 + h * 0.6), k = s.k ?? (inside ? 0.45 : 0.72);
    const v = pos.length / 3;
    for (const [a, b, u, t] of [[-r, -r, 0, 0], [r, -r, 0.5, 0], [r, r, 0.5, 1], [-r, r, 0, 1]]) {
      _v.set(s.x + a, s.gy + 0.06, s.z + b).applyMatrix4(inv); pos.push(_v.x, _v.y, _v.z); uv.push(u, t); col.push(_c.r * k, _c.g * k, _c.b * k);
    }
    idx.push(v, v + 2, v + 1, v, v + 3, v + 2);
    if (s.noHalo) continue;
    _v.set(s.x, s.y, s.z).applyMatrix4(inv); hp.push(_v.x, _v.y, _v.z);
    _c.copy(s.col); _c.multiplyScalar(1 / Math.max(_c.r, _c.g, _c.b, 1e-3)).lerp(WARM, 0.35); hc.push(_c.r * 0.8, _c.g * 0.8, _c.b * 0.8);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeBoundingSphere();
  const pools = new THREE.Mesh(g, poolMat); pools.name = 'lampPools'; pools.renderOrder = 2; pools.castShadow = pools.receiveShadow = false; pools.userData.keep = true; pools.userData.noShadow = true; pools.userData.lsSkip = true;
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3)); hg.setAttribute('color', new THREE.Float32BufferAttribute(hc, 3)); hg.computeBoundingSphere();
  const halos = new THREE.Points(hg, HALO_MAT); halos.name = 'lampHalos'; halos.renderOrder = 3; halos.userData.keep = true; halos.userData.lsSkip = true;
  root.add(pools, halos);
  return { pools, halos, n: sites.length };
}

const DONE = new WeakMap();
export const AUDIT = new Map();   // (tests: per area — the sites, the lights, the lights without a bulb, the dim bulbs)
// each frame (lightspec.js): the area shown now scanned once. inside: a room (its lamps are lit day and night: pools
// at the rung's strength, small halos); otherwise the open air (pools and halos at the night's share).
// sources: the light pool's lamp markers; a marker with no glowing bulb near it (a light from a fire, a window, a hidden
// bulb) gets a pool too, never a halo
export function lampsFor(G, root, poolMat, k, { inside = false, id = '' } = {}) {
  if (!root) return 0;
  let A = DONE.get(root);
  if (!A) {
    const gy = (x, z) => { try { const y = G.physics?.groundAt?.(x, z, 60); return Number.isFinite(y) ? y : 0; } catch { return 0; } };
    const sites = scan(root, gy, inside ? [0.5, 3.6] : [1.2, 9]);
    let lights = 0, noBulb = 0, unfixed = 0;
    for (const L of G.lightPool?.sources ?? []) {
      let p = L, inRoot = false; for (; p; p = p.parent) if (p === root) { inRoot = true; break; }
      if (!inRoot || !(L.userData.base > 0 || L.intensity > 0) || L.userData.lsPri) continue;
      lights++;
      L.getWorldPosition(_v);
      if (sites.some((s) => Math.hypot(s.x - _v.x, s.z - _v.z) < 1.8 && Math.abs(s.y - _v.y) < 2)) continue;
      noBulb++;
      let g = gy(_v.x, _v.z);
      if (!(_v.y - g > 0.3 && _v.y - g < 9)) g = _v.y - 1.6;   // (no floor found under it — water, a ledge: the pool 1.6 m under the light)
      if (Number.isFinite(g)) sites.push({ x: _v.x, y: _v.y, z: _v.z, gy: g, col: L.color.clone(), noHalo: true, k: 0.5 }); else unfixed++;
    }
    A = sites.length ? build(root, sites, poolMat, inside) : { n: 0 };
    A.lights = lights; A.noBulb = noBulb; A.dim = sites.filter((s) => s.dim).length; A.inside = inside;
    DONE.set(root, A);
    AUDIT.set(id || root.name || root.uuid, { inside, unfixed, sites: sites.length, bulbs: sites.length - (noBulb - unfixed), lights, noBulb, dim: A.dim, pools: A.pools ? sites.length : 0, halos: A.halos ? sites.filter((s) => !s.noHalo).length : 0 });
  }
  poolMat.opacity = k; HALO_MAT.opacity = inside ? k * 0.45 : k; HALO_MAT.size = inside ? 0.8 : 1.7;
  if (A.pools) A.pools.visible = A.halos.visible = k > 0.003;
  return A.n;
}
