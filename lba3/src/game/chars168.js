// CHARS-168 (docs/lba-maturity/CHARS-168.md; pilot feedback P168, P169), behind `?chars168=new` until the user approves.
// Without the switch this module changes nothing: no attribute, no shader text, no geometry, no per-frame work.
//
// P168 "the characters look like plastic": the people's material (characters.js LbaMaterial, LBA2's colour ramp) gave
// every surface the same lit top — the colour × 1.5 mixed 30 % towards white — a pale, desaturated sheen over skin,
// cloth and fur alike (Zoé's red top went pink-white on the chest, Twinsen's blue cape pale on the shoulders), and one
// flat fill with nothing on it. Bloom is not the cause (captured: the people's pixels are the same with it on and off).
// With the switch: each vertex of a polygon model carries its material (`lbaMat`, from the look's own colours: skin,
// cloth, fur; anything unknown keeps the old ramp), and the ramp per material keeps the colour's hue at its top (no white
// sheen), warms skin's shaded side, and gives cloth and fur a soft light edge at grazing angles (fabric fuzz, where
// plastic would show a hard highlight). At High only, a faint grain in the model's own space (a few % of the colour, a
// coarse mottle and a fine weave; fur streaked along its length) — faded out wherever a grain cell would be smaller than
// a pixel, so it never shimmers at the play camera. Twinsen's and Zoé's hair (their spline locks and ties; the scalp
// painted round them counts as skin) and every colour of theirs not matched to their skin or clothes keep the old ramp exactly;
// a triangle has one material (no ramp switch inside it).
//
// P169 "blocky in close cutscenes": while a dialogue's or a cinematic's camera holds a person large on the screen, that
// person's model is drawn with smoothed shading normals (lodGeometry below): the facets of cheeks, jaws and hands shade
// round. The same triangles and buffers, the same program and draw calls; the play camera never shows it.
import * as THREE from 'three';
import { GARBAGE2412 } from '../engine/garbage2412.js';   // (GARBAGE-2412: ?garbage=old)
import { fullExtras } from '../engine/quality294.js';   // (QUALITY-294: Balanced keeps High's grain: a few operations on the characters' pixels)

const Q = typeof location !== 'undefined' ? location.search : '';
export const C168 = {
  on: !/[?&]chars168=old\b/.test(Q),   // (approved 29.11: the default; ?chars168=old)
  soft: !/[?&]charsoft=old\b/.test(Q),     // (CHARS-SOFT, the user 29.11: the soft ramp; ?charsoft=old: CHARS-168's)
  force: /[?&]c168lod=1\b/.test(Q),        // (the close-up geometry from the start: the face-attach run, the shots)
  grain: { value: 0 },                      // High's grain: 0 / 1 (set each frame: frame())
  stats: { built: 0, buildMs: 0, inUse: 0, cached: 0 },
};
if (typeof window !== 'undefined') window.__c168 = C168;

// ------------------------------------------------------------------------------------------------ P168: materials
// 0 the old ramp (kept), 1 skin, 2 cloth (leather and shoes with it), 3 fur (and other looks' hair)
const ROLE = { skin: 1, lip: 1, fur: 3, furDark: 3, hair: 3, tunic: 2, tunicTrim: 2, pants: 2, apron: 2, hat: 2, robe: 2, scarf: 2, coat: 2, cape: 2, vest: 2, dress: 2, shirt: 2, jacket: 2, sash: 2, hood: 2, collarColor: 2, belt: 2, shoes: 2 };
const STRICT = new Set(['twinsen', 'zoe']);   // (the user's approved pair: only what is surely skin or cloth changes)
const hex3 = (h) => { const n = parseInt(String(h).slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
// per vertex, from the look's colours (L: the look; P: the model as built, with lookModel's marks)
export function classify(L, P, name) {
  const n = P.pos.length / 3, out = new Float32Array(n), strict = STRICT.has(name);
  const pal = [];
  for (const k in ROLE) if (typeof L[k] === 'string' && L[k][0] === '#') pal.push([ROLE[k] === 3 && k === 'hair' && strict ? 0 : ROLE[k], hex3(L[k])]);
  if (name === 'twinsen') pal.push([1, [0xe2, 0xbc, 0x90]]);   // (his baked skin: characters.js SKIN_RGB)
  const memo = new Map();
  const cls = (r, g, b) => {
    const key = (r << 16) | (g << 8) | b;
    let c = memo.get(key);
    if (c !== undefined) return c;
    let best = 1e9; c = -1;
    for (const [k, p] of pal) { const d = Math.abs(p[0] - r) + Math.abs(p[1] - g) + Math.abs(p[2] - b); if (d < best) { best = d; c = d <= 24 ? k : -1; } }
    if (c < 0 && !strict) {
      // a shade of a palette colour (the faces' baked tones): the same chromaticity, another brightness
      const s = r + g + b + 1;
      for (const [k, p] of pal) {
        if (k !== 1 && k !== 3) continue;
        const sp = p[0] + p[1] + p[2] + 1, dc = Math.abs(r / s - p[0] / sp) + Math.abs(g / s - p[1] / sp) + Math.abs(b / s - p[2] / sp);
        if (dc < 0.05 && s / sp > 0.6 && s / sp < 1.35) { c = k; break; }
      }
      if (c < 0) {
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0;
        const hue = mx === mn ? 0 : mx === r ? (60 * (g - b)) / (mx - mn) : mx === g ? 120 + (60 * (b - r)) / (mx - mn) : 240 + (60 * (r - g)) / (mx - mn);
        c = sat > 0.42 && mx > 130 && hue > 28 && hue < 62 ? 0 : 2;   // (brass and gold keep their sheen; the rest is cloth)
      }
    }
    if (c < 0) c = 0;
    memo.set(key, c);
    return c;
  };
  for (let v = 0; v < n; v++) out[v] = cls(P.col[v * 3], P.col[v * 3 + 1], P.col[v * 3 + 2]);
  // (the scalp painted round the lock — paintScalp: skin with the hair's shade, levelled normals — is skin, so the bare
  //  skull has no seam; the lock and its tie keep the old ramp: characters.js swapHair, hairBand)
  if (P.c168paint) for (const v of P.c168paint) out[v] = 1;
  if (P.c168keep != null) out.fill(0, P.c168keep);
  // one material a triangle (a varying mixing two would switch ramps inside it): any corner kept → kept; else the most
  // corners' (a tie: the lower)
  for (let v = 0; v < n; v += 3) {
    const a = out[v], b = out[v + 1], c = out[v + 2];
    if (a === b && b === c) continue;
    const m = !a || !b || !c ? 0 : a === b || a === c ? a : b === c ? b : Math.min(a, b, c);
    out[v] = out[v + 1] = out[v + 2] = m;
  }
  return out;
}

// the material's shader: the vertex's material and its place on the model; the ramp per material; High's grain
const VERT_PARS = '\nattribute float lbaMat;\nvarying float vLbaMat;\nvarying vec3 vLbaP;\n';
const VERT_MAIN = '\n\tvLbaMat = lbaMat;\n\tvLbaP = position;\n';
const FRAG_PARS = `
varying float vLbaMat;
varying vec3 vLbaP;
uniform float uLbaGrain;
float lbaHash( vec3 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float lbaNoise( vec3 x ) {
	vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f );
	return mix( mix( mix( lbaHash( i ), lbaHash( i + vec3( 1, 0, 0 ) ), f.x ), mix( lbaHash( i + vec3( 0, 1, 0 ) ), lbaHash( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
		mix( mix( lbaHash( i + vec3( 0, 0, 1 ) ), lbaHash( i + vec3( 1, 0, 1 ) ), f.x ), mix( lbaHash( i + vec3( 0, 1, 1 ) ), lbaHash( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z );
}
`;
// (the grain on the colour itself, so the lamps of ?light=new see it too; in uniform control flow: fwidth is defined)
const FRAG_GRAIN = `
	if ( uLbaGrain > 0.0 ) {
		vec3 lbaFw = fwidth( vLbaP );
		float lbaPx = max( max( lbaFw.x, lbaFw.y ), lbaFw.z );
		float lbaSkin = 1.0 - step( 1.5, vLbaMat ), lbaFur = step( 2.5, vLbaMat ), lbaOn = step( 0.5, vLbaMat );
		float lbaG1 = lbaNoise( vLbaP * 26.0 ) - 0.5;
		float lbaG2 = lbaNoise( vLbaP * mix( vec3( 120.0 ), vec3( 150.0, 34.0, 150.0 ), lbaFur ) ) - 0.5;
		float lbaA1 = mix( 0.05, 0.03, lbaSkin ) * ( 1.0 - smoothstep( 0.008, 0.02, lbaPx ) );
		float lbaA2 = mix( mix( 0.07, 0.11, lbaFur ), 0.0, lbaSkin ) * ( 1.0 - smoothstep( 0.0025, 0.006, lbaPx ) );
		diffuseColor.rgb *= 1.0 + 2.0 * uLbaGrain * lbaOn * ( lbaA1 * lbaG1 + lbaA2 * lbaG2 );
	}
`;
// CHARS-SOFT (the user 29.11: "less plastic, fewer sharp lines"): skin, cloth and fur only (material 0 — hair, brass,
// eyes' paint — keeps the old ramp). The light wraps round the body (the shade begins past the side, not at it), the
// shaded side is lifted (no near-black), and both bends of the ramp are smooth curves: the old ramp's corner at 0.6 drew
// a line along every rounded limb. The top a little lower: matte. (?charsoft=old: CHARS-168's ramp as merged)
const SOFT_RAMP = `float w = clamp((dot(n, uLbaLight) + 0.2) / 1.2, 0.0, 1.0);   // (gentle, the user 29.11: a little wrap, not much)
    // (CHARS-SOFT 3: the shade of cloth and fur goes cool — a touch of the sky's blue — not grey: painters' and Team
    //  Fortress 2's way out of plastic; skin's shade stays warm, the light through it)
    if (vLbaMat < 1.5) { lo = base * 0.26 + lum * vec3(0.06, 0.016, 0.0); hi = base * 1.3 + lum * vec3(0.06, 0.03, 0.0); }
    else if (vLbaMat < 2.5) { lo = base * vec3(0.22, 0.235, 0.27) + vec3(0.0, 0.003, 0.01); hi = base * 1.26 + lum * 0.04; }
    else { lo = base * vec3(0.24, 0.255, 0.29) + vec3(0.0, 0.003, 0.01); hi = base * 1.28 + lum * 0.05; }   // (gentle: the shade near CHARS-168's, only a touch cool)
    vec3 c = mix(lo, base, smoothstep(0.0, 0.72, w));
    return (mix(c, hi, smoothstep(0.6, 1.0, w) * 0.85) + base * rim * 0.8) * uLbaLevel;`;
// the ramp (characters.js LbaMaterial's lbaRamp) with the switch: material 0 exactly the old one
export const RAMP168 = `
vec3 lbaRamp(vec3 base, vec3 n) {
  float t = clamp(dot(n, uLbaLight), 0.1, 1.0);
  vec3 lo = base * 0.12;
  vec3 hi = mix(base * 1.5, vec3(1.0), 0.3); // (the top of a ramp stays the colour's hue: pale blue, not white)
  if (vLbaMat > 0.5) {
    // CHARS-168: matte. The top keeps the colour's hue (no white sheen); skin's shaded side warm; cloth and fur a soft
    // light edge at grazing angles on their lit side (fuzz)
    float lum = dot(base, vec3(0.2126, 0.7152, 0.0722));
    vec3 V = inverseTransformDirection(normalize(vViewPosition), viewMatrix);
    float rim = pow(1.0 - saturate(dot(n, V)), 3.0) * smoothstep(0.15, 0.55, t);
    if (vLbaMat < 1.5) { hi = base * 1.36 + lum * vec3(0.06, 0.03, 0.0); lo = base * 0.13 + lum * vec3(0.05, 0.016, 0.0); rim *= 0.05; }
    else if (vLbaMat < 2.5) { hi = base * 1.3 + lum * 0.04; rim *= 0.16; }
    else { hi = base * 1.32 + lum * 0.06; rim *= 0.3; }
    ${C168.soft ? SOFT_RAMP : 'return ((t < 0.6 ? mix(lo, base, t / 0.6) : mix(base, hi, (t - 0.6) / 0.4)) + base * rim) * uLbaLevel;'}
  }
  return (t < 0.6 ? mix(lo, base, t / 0.6) : mix(base, hi, (t - 0.6) / 0.4)) * uLbaLevel;
}`;
// onBeforeCompile's part (after LbaMaterial's own replacements, before lightspec's)
export function shader168(sh) {
  sh.uniforms.uLbaGrain = C168.grain;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>' + VERT_PARS).replace('#include <begin_vertex>', '#include <begin_vertex>' + VERT_MAIN);
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + FRAG_PARS).replace('#include <color_fragment>', '#include <color_fragment>' + FRAG_GRAIN);
}

// ------------------------------------------------------------------------------------------------ P169: close-ups
// The close-up copy of a model's geometry: the same triangles, positions, colours, weights, materials and morphs (the
// very same buffers, shared), only its shading normals smoothed — each corner's normal averaged with the corners at the
// same place whose normals lie within 55° of its own, so the faceted cheeks, jaws, hands and sleeves shade round while
// real creases (a hem, a collar's fold, a hat's brim) stay. Twinsen's and Zoé's hair and the scalp painted round it keep
// their own levelled normals. Nothing moves: the rigid face parts, the clothes' layered pieces and the outline are
// exactly the model's. (Rounder outlines — each triangle split in four, the new points on the curved surface the normals
// describe: PN triangles — were tried and left out: a layered piece such as a Grobo's inner ear or a trim moves against
// the shell under it and the shell shows through; docs/lba-maturity/CHARS-168.md.)
const SOFT = Math.cos((55 * Math.PI) / 180);
const hash3 = (b, i) => (Math.imul(b[i], 73856093) ^ Math.imul(b[i + 1], 19349663) ^ Math.imul(b[i + 2], 83492791)) | 0;
// a generator: a slice of the work per next() (frame() runs it within a time budget); returns the geometry
export function* lodGeometry(geo, P) {
  const t0 = performance.now();
  let ms = 0, t1 = t0;
  const A = geo.attributes, pos = A.position.array, nrm = A.normal.array, n = A.position.count;
  const keep = new Uint8Array(n);
  if (P.c168keep != null) keep.fill(1, P.c168keep);
  if (P.c168paint) for (const v of P.c168paint) keep[v] = 1;
  // welded by place (a vertex's corners share exact coordinates in the models): a hash of the float bits, then checked
  const bits = new Uint32Array(pos.buffer, pos.byteOffset, pos.length), head = new Map(), next = new Int32Array(n).fill(-1);
  for (let v = 0; v < n; v++) {
    const h = hash3(bits, v * 3), f = head.get(h);
    if (f !== undefined) next[v] = f;
    head.set(h, v);
  }
  ms += performance.now() - t1; yield; t1 = performance.now();
  const out = new Float32Array(n * 3);
  for (let v = 0; v < n; v++) {
    const i = v * 3;
    if (keep[v]) { out[i] = nrm[i]; out[i + 1] = nrm[i + 1]; out[i + 2] = nrm[i + 2]; continue; }
    let a = 0, b = 0, c = 0;
    for (let w = head.get(hash3(bits, i)); w >= 0; w = next[w]) {
      const j = w * 3;
      if (pos[j] !== pos[i] || pos[j + 1] !== pos[i + 1] || pos[j + 2] !== pos[i + 2]) continue;
      if (nrm[i] * nrm[j] + nrm[i + 1] * nrm[j + 1] + nrm[i + 2] * nrm[j + 2] < SOFT) continue;
      a += nrm[j]; b += nrm[j + 1]; c += nrm[j + 2];
    }
    const l = Math.hypot(a, b, c) || 1;
    out[i] = a / l; out[i + 1] = b / l; out[i + 2] = c / l;
    if ((v & 4095) === 4095) { ms += performance.now() - t1; yield; t1 = performance.now(); }
  }
  const g = new THREE.BufferGeometry();
  for (const k in A) g.setAttribute(k, k === 'normal' ? new THREE.BufferAttribute(out, 3) : A[k]);
  if (geo.morphAttributes.position) { g.morphAttributes.position = geo.morphAttributes.position; g.morphTargetsRelative = geo.morphTargetsRelative; }
  g.userData = { ...geo.userData, c168lod: true };
  g.boundingSphere = geo.boundingSphere?.clone() || null;
  ms += performance.now() - t1;
  C168.stats.built++; C168.stats.buildMs = +ms.toFixed(1); C168.stats.spanMs = +(performance.now() - t0).toFixed(1);
  return g;
}

// the people drawn with a model (characters.js polyCharacter)
const PEOPLE = [];
const LOD = new Map();     // cache key → its close-up geometry (kept: its own buffer is the normals only, 12 B a vertex)
let job = null;            // the one being built: { key, it }
const BUDGET_MS = 2;       // (a frame's share of a build)
const build = (e) => { const it = lodGeometry(e.base, e.P); let r; do r = it.next(); while (!r.done); LOD.set(e.key, r.value); };
export function register(mesh, base, key, P, rig) {
  if (!C168.on) return;
  const e = { ref: new WeakRef(mesh), rigRef: new WeakRef(rig), base, key, P, close: false };
  PEOPLE.push(e);
  if (C168.force) { if (!LOD.has(key)) build(e); mesh.geometry = LOD.get(key); e.close = true; }
}
// a build's slices within the budget (one build at a time: another look's, already started, is carried on first, even if
// its person has gone); true once e's geometry is ready
function work(e) {
  if (LOD.has(e.key)) return true;
  if (!job) job = { key: e.key, it: lodGeometry(e.base, e.P) };
  const t0 = performance.now();
  for (;;) {
    const r = job.it.next();
    if (r.done) { LOD.set(job.key, r.value); job = null; return LOD.has(e.key); }
    if (performance.now() - t0 > BUDGET_MS) return false;
  }
}
const _p = new THREE.Vector3();
// each drawn frame (main.js, before the render): High's grain on or off; in a dialogue or a cinematic, the close-up
// geometry for whoever the camera holds large (taller than CLOSE_IN of the frame; back under CLOSE_OUT). `now`: every
// build at once (the shots tool, which draws single frames)
const CLOSE_IN = 0.34, CLOSE_OUT = 0.27;
let _quiet = 0;
export function frame(G, forceTalk = false, now = false) {
  if (!C168.on || !G) return;
  const R = G.renderer;
  C168.grain.value = R && !R.retro && (R.knobs ? !!R.knobs.bloom : fullExtras(R.quality)) ? 1 : 0;
  const talk = forceTalk || G.state === 'dialog' || G.state === 'cinematic' || !!G.cutscene || (G.camRig?.why?.talk ?? 0) > 0;
  // (GARBAGE-2412: no talk and nobody drawn close: nothing to change, so the people are not asked for. A weak reference that is
  //  read is noted by the browser until the frame ends: 20 KB a frame for the town. Every 64th frame looks, for those gone)
  if (GARBAGE2412.on && !talk && !C168.force && !C168.stats.inUse && ++_quiet & 63) { C168.stats.cached = LOD.size; return; }
  const cam = G.camera, P11 = cam?.projectionMatrix?.elements[5] || 2;
  let inUse = 0;
  for (let i = PEOPLE.length - 1; i >= 0; i--) {
    const e = PEOPLE[i], mesh = e.ref.deref(), rig = e.rigRef.deref();
    if (!mesh || !rig) { PEOPLE.splice(i, 1); continue; }
    if (C168.force) { if (e.close) inUse++; continue; }
    let want = false;
    if (talk && rig.root.parent && rig.root.visible) {
      rig.root.getWorldPosition(_p);
      const h = (rig.height || 1.8) * rig.root.scale.y;
      _p.y += h * 0.6;
      const d = Math.max(0.3, _p.distanceTo(cam.position)), f = (P11 * h) / d / 2;
      want = f > (e.close ? CLOSE_OUT : CLOSE_IN);
    }
    if (want && !e.close && (now && !LOD.has(e.key) ? (build(e), true) : work(e))) { mesh.geometry = LOD.get(e.key); e.close = true; }
    else if (!want && e.close) { mesh.geometry = e.base; e.close = false; }
    if (e.close) inUse++;
  }
  C168.stats.inUse = inUse; C168.stats.cached = LOD.size;
}
C168.frame = frame;
C168.info = () => ({ on: C168.on, grain: C168.grain.value, ...C168.stats });
