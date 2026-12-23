// HANDS-292 (the user in chapter 1, 2.12: "Mira's hands are really small"). On by default; `?hands292=old` the models as
// loaded. A step on the Rabbibunnies' polygon models as loaded (characters.js preloadCharacters), in the same skinned
// geometry, vertex colours and material: no new draw, no new program, no triangle added, no file in assets/poly changed;
// the skeleton, its names, hierarchy and bind pose and every weight as they were.
//
// The cause. HANDS-2's hands (tools/blender/handpass.py, run on every export) are laid on the hand bone of
// art/characters/skeletons.json. When CHARS-175 rebuilt the Rabbibunnies (bigger heads, fuller bodies, limbS 1.55, the
// shoulders out ×1.2, shorter legs), that file still held the skeletons from before: eight of the eleven models got their
// new body and arms on the new skeleton, and their hands on the old hand bone, 9.5 cm higher and 3.4–4.0 cm nearer the body.
// Bind pose draws a vertex where it was made, so in play the hand hung inside the sleeve: of Mira's 14 cm hand 0.5 cm
// showed below the cuff (Odile's, rebuilt later on the right skeleton: 10 cm). Mira, Ilka, Weaver, the second farmer,
// Bersimon and Magus (sleeves); Pippa and the farmer (sleeves rolled: handpass's taper of the bare forearm down to the
// wrist was cut at the old hand too — a forearm narrowing to a stick 10 cm above the hand, the stick running on through it).
// And all eleven: the hands kept the size HANDS-2 gave a pre-CHARS-175 build (k 1.12, a palm 8 cm across), under sleeves
// 1.55× as thick: small at the end of the arm even where they showed (Odile, Hesk, the Lhar elder).
//
// The step, per side:
//   1. place   (the eight, only while the hand sits above its bone: a rebuild with the current skeleton is left alone)
//              the hand's triangles (those riding the hand bone alone) moved by (current hand bone − the stale one): the
//              same hand handpass builds on the current skeleton (checked: Mira's then equals Odile's to 1e-5).
//   2. forearm (Pippa, the farmer) the bare forearm's last rings, which the stale taper pulled in to a wrist at the old
//              place, put back on the arm's loft (cast_poly.py's rolled forearm: each point snapped to its ring and angle,
//              checked by replaying the stale taper on it), then tapered as handpass does for the hand where it now is.
//   3. size    every one of the eleven: the hand scaled by SCALE about its wrist's crease (1.2 cm up the forearm from the
//              bone) — the hand handpass builds with k × SCALE (its lengths are linear in k about the crease): a hand for
//              the fuller arm, the same on every Rabbibunny.
// The moved vertices keep their weights. Ambient occlusion (CHARS-SOFT, baked by place) follows each moved vertex; a hand
// that hung in the sleeve takes the occlusion of the same vertex of Odile's hand (it was baked dark inside the cloth).
// The forearm's normals made again where it changed (welded by place, smoothed within 60°, as handpass does).
const Q = typeof location !== 'undefined' ? location.search : '';
const qv = (/[?&]hands292=([^&#]*)/.exec(Q) || [])[1];
export const SCALE_292 = 1.4;
export const H292 = {
  on: qv !== 'old',
  // (`?hands292=<n>`: another size for a comparison, 0.6–2)
  scale: qv && +qv >= 0.6 && +qv <= 2 ? +qv : SCALE_292,
  stats: {},   // (per model: how far each hand moved, the forearm's points rebuilt, the hand's reach below the sleeve)
};
if (typeof window !== 'undefined') window.__h292 = H292;

// the Rabbibunnies (characters.js B175: CHARS-175's row 2 + 3)
export const MODELS_292 = ['mira', 'pippa', 'odile', 'farmerB', 'farmerB_b', 'weaver', 'ilka', 'lharElder', 'bersimon', 'magus', 'hesk'];
// CHARROUND-2312 (the owner, 23.12): the Rabbibunnies made later (ORDER-119, 122, 124, 137, 144) get the same hands. Built on
// the current skeleton, so only their size is done. `?charround2312=old` or `old-hands`: as loaded
export const LATER_2312 = /[?&]charround2312=([^&#]*,)?old(-hands)?(,|&|#|$)/.test(Q) ? [] : ['farmerB_c', 'ilka_c', 'lharElder_c', 'bunnyKid1', 'bunnyKid2', 'p68Merrow', 'p68Corvel'];
const HANDS = [...MODELS_292, ...LATER_2312];
// the hand bone (the left's; the right mirrored in x) of skeletons.json before CHARS-175, where handpass laid their hands
const STALE = { mira: 0.242, ilka: 0.242, pippa: 0.27, farmerB: 0.27, farmerB_b: 0.27, weaver: 0.27, bersimon: 0.27, magus: 0.27 };
const STALE_Y = 0.91, STALE_Z = 0.03;
const ROLLED = new Set(['pippa', 'farmerB']);
const AO_REF = 'odile';
// handpass.py spec() for a Rabbibunny with handS 1: k = 1.12, the wrist's crease 1.2 cm up the forearm from the bone
// (-0.012 × hr / 0.05); forearm()'s wrist (BUNNY scaled 1.22 / 1.12: its first wrist section's half sizes × k × 1.08)
const K = 1.12, CREASE = -0.012, WRIST = [0.0185 * 1.22 * K * 1.08, 0.0150 * 1.12 * K * 1.08];
// cast_poly.py's rolled forearm: rings at t along elbow → hand, radius f0 × k, flattened 0.85 across past t 0.6, 10 sides
const FORE_RINGS = [[0.12, 1.0], [0.3, 1.06], [0.5, 0.98], [0.75, 0.86], [1.0, 0.76]];

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const f32 = (x) => Math.fround(x);   // (positions as the GPU buffer holds them)
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const aoKey = (x, y, z) => x + ',' + y + ',' + z;   // (characters.js aoKey)

// the hand's frame at rest (handpass.py frame): down the forearm, toward the palm (the thigh), toward the thumb (front)
export function frame(hd, el, sx) {
  const d = norm(sub(hd, el));
  let pv = [-sx, 0, 0]; const k = dot(pv, d); pv = norm([pv[0] - d[0] * k, pv[1] - d[1] * k, pv[2] - d[2] * k]);
  let wv = norm(cross(pv, d)); if (wv[2] < 0) wv = [-wv[0], -wv[1], -wv[2]];
  return { O: hd, d, pv, wv };
}
const toF = (F, p) => { const q = sub(p, F.O); return [dot(q, F.d), dot(q, F.wv), dot(q, F.pv)]; };
const fromF = (F, a, w, p) => [0, 1, 2].map((i) => F.O[i] + F.d[i] * a + F.wv[i] * w + F.pv[i] * p);

// handpass.py forearm(): the bare forearm's last 3.5 cm pulled in to the wrist (pts: [a, w, p] in the hand's frame);
// returns the clamp as a function of a point, and the parameters (null: nothing to taper)
export function taper(pts, crease, wrist) {
  if (!pts.length) return null;
  const end = Math.max(...pts.map((p) => p[0]));
  if (end < crease - 0.08) return null;
  const z1 = Math.round(Math.min(end, crease - 0.008) * 1e4) / 1e4, z0 = z1 - 0.035;
  const above = pts.filter((p) => p[0] <= z0).map((p) => p[0]);
  if (!above.length) return null;
  const top = Math.max(...above), ref = pts.filter((p) => top - 0.01 <= p[0] && p[0] <= z0);
  const ws = ref.map((p) => p[1]), ps = ref.map((p) => p[2]);
  const cw = (Math.max(...ws) + Math.min(...ws)) / 2, cp = (Math.max(...ps) + Math.min(...ps)) / 2;
  const rw = (Math.max(...ws) - Math.min(...ws)) / 2, rp = (Math.max(...ps) - Math.min(...ps)) / 2;
  const ww = Math.min(rw, wrist[0] * 0.85), wp = Math.min(rp, wrist[1] * 0.85);
  return ([a, w_, p_]) => {
    if (a <= z0) return [a, w_, p_];
    const f = smooth(z0, z1, a), tw = rw + (ww - rw) * f, tp = rp + (wp - rp) * f, ow = cw * (1 - f), op = cp * (1 - f);
    const x = (w_ - ow) / tw, y = (p_ - op) / tp, r = Math.hypot(x, y);
    return r > 1 + 1e-3 ? [a, ow + (w_ - ow) / r, op + (p_ - op) / r] : [a, w_, p_];
  };
}

// a corner normal per vertex of these triangles: welded by place, the faces within `ang` degrees averaged (lbapoly.corner_normals)
function cornerNormals(P, tris, ang) {
  const key = (v) => P.pos[v * 3].toFixed(5) + ',' + P.pos[v * 3 + 1].toFixed(5) + ',' + P.pos[v * 3 + 2].toFixed(5);
  const fn = tris.map((t) => { const a = P.pos.slice(t * 9, t * 9 + 3), b = P.pos.slice(t * 9 + 3, t * 9 + 6), c = P.pos.slice(t * 9 + 6, t * 9 + 9); return norm(cross(sub(b, a), sub(c, a))); });
  const around = new Map();
  tris.forEach((t, i) => { for (let j = 0; j < 3; j++) { const k = key(t * 3 + j); if (!around.has(k)) around.set(k, []); around.get(k).push(i); } });
  const lim = Math.cos((ang * Math.PI) / 180);
  tris.forEach((t, i) => {
    for (let j = 0; j < 3; j++) {
      const v = t * 3 + j, acc = [0, 0, 0];
      for (const g of around.get(key(v))) if (dot(fn[g], fn[i]) >= lim) { acc[0] += fn[g][0]; acc[1] += fn[g][1]; acc[2] += fn[g][2]; }
      const n = Math.hypot(...acc) > 1e-9 ? norm(acc) : fn[i];
      P.nrm[v * 3] = n[0]; P.nrm[v * 3 + 1] = n[1]; P.nrm[v * 3 + 2] = n[2];
    }
  });
}

// the vertices of the hand (riding the hand bone alone), in file order
function handVerts(P, hb) {
  const out = [];
  for (let v = 0, n = P.pos.length / 3; v < n; v++) if (P.si[v * 4] === hb && P.sw[v * 4] > 0.999) out.push(v);
  return out;
}
const aoOf = (P, v) => P.aoMap?.get(aoKey(P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]));

// One model. bones: the current skeleton (characters.js design(): name → { pos }); ref: Odile's model as loaded (the
// occlusion of a hand hanging free). Returns a new model (the file's arrays untouched) or the same one.
export function hands292(P0, name, bones, ref = null, scale = H292.scale) {
  if (!HANDS.includes(name) || !P0?.si) return P0;
  const P = { ...P0, pos: Array.from(P0.pos), nrm: Array.from(P0.nrm) };
  const moved = new Map();   // vertex → its place before (for the occlusion)
  const st = { tris: P0.tris };
  for (const [s, sx] of [['L', 1], ['R', -1]]) {
    const hb = P.bones.indexOf('hand' + s), eb = P.bones.indexOf('el' + s);
    if (hb < 0 || eb < 0 || !bones['hand' + s] || !bones['el' + s]) continue;
    const hd = bones['hand' + s].pos, el = bones['el' + s].pos, F = frame(hd, el, sx);
    const H = handVerts(P, hb);
    if (!H.length) continue;
    const was = (v) => { if (!moved.has(v)) moved.set(v, [P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]]); };
    // ---- 1. place: only while the hand's middle is above its bone (the old place); a model built right is not moved
    let ca = 0; for (const v of H) ca += toF(F, [P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]])[0];
    ca /= H.length;
    let T = null;
    if (STALE[name] !== undefined && ca < 0) {
      T = sub(hd, [sx * STALE[name], STALE_Y, STALE_Z]);
      // the hand's colour, and (rolled sleeves) the bare forearm in it, before the hand moves
      const base = P.col.slice(H[0] * 3, H[0] * 3 + 3).join(',');
      for (const v of H) { was(v); for (let i = 0; i < 3; i++) P.pos[v * 3 + i] += T[i]; }
      if (aoRefs?.[s]?.length === H.length) H.forEach((v, i) => { moved.get(v).ao = aoRefs[s][i]; });
      // ---- 2. the rolled forearm: the stale taper undone (each point back on its ring), the taper for the hand here
      if (ROLLED.has(name)) st['fore' + s] = forearm292(P, F, T, hb, eb, base, scale, was);
    }
    // ---- 3. size: about the wrist's crease (the hand handpass builds with k × scale)
    const C = fromF(F, CREASE, 0, 0);
    if (scale !== 1) for (const v of H) { was(v); for (let i = 0; i < 3; i++) P.pos[v * 3 + i] = C[i] + (P.pos[v * 3 + i] - C[i]) * scale; }
    for (const v of H) for (let i = 0; i < 3; i++) P.pos[v * 3 + i] = f32(P.pos[v * 3 + i]);
    st['moved' + s] = T ? T.map((x) => +x.toFixed(4)) : null;
    // the hand's reach below its bone after (along the forearm), for the tests
    let lo = -Infinity; for (const v of H) lo = Math.max(lo, toF(F, [P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]])[0]);
    st['tip' + s] = +lo.toFixed(4);
  }
  if (!moved.size) return P0;
  // the occlusion follows each moved vertex (a hand that hung in the sleeve: Odile's, vertex for vertex)
  if (P0.aoMap) {
    const m = new Map(P0.aoMap);
    for (const [v, p] of moved) {
      const k0 = aoKey(p[0], p[1], p[2]), f = p.ao !== undefined ? p.ao : P0.aoMap.get(k0);
      if (f !== undefined) m.set(aoKey(P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]), f);
    }
    P.aoMap = m;
  }
  st.scale = scale; st.verts = moved.size;
  H292.stats[name] = st;
  P._h292 = true;
  return P;
}
let aoRefs = null;   // (Odile's hand's occlusion per vertex, both sides, read from her model as loaded before any step)

// Pippa's and the farmer's bare forearms (rolled sleeves): see 2. above. Returns the points rebuilt and the worst miss of
// the replayed stale taper (m: it should be ~0).
function forearm292(P, F, T, hb, eb, base, scale, was) {
  // the forearm's triangles (handpass forearm(): the hand's colour, every corner on the elbow or hand bone, one on the elbow)
  const tl = [], vs = new Set();
  for (let t = 0, n = P.pos.length / 9; t < n; t++) {
    if (P.col.slice(t * 9, t * 9 + 3).join(',') !== base) continue;
    let ok = true, anyE = false;
    for (let v = t * 3; v < t * 3 + 3; v++) { const b = P.si[v * 4]; if (b !== eb && b !== hb) ok = false; if (b === eb) anyE = true; if (b === hb && P.sw[v * 4] > 0.999) ok = false; }
    if (ok && anyE) { tl.push(t); for (let v = t * 3; v < t * 3 + 3; v++) vs.add(v); }
  }
  if (!tl.length) return null;
  // the loft: its axis elbow → hand (the hand bone F.O, back along d by L), the ring's axes as cast_poly.py makes them
  const L = FORE_L(F, P, vs);
  const E = [F.O[0] - F.d[0] * L, F.O[1] - F.d[1] * L, F.O[2] - F.d[2] * L];
  const ux = norm(cross(F.d, Math.abs(F.d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), wz = cross(F.d, ux);
  // f0 from the top ring (t 0.12, never tapered): its corners are on the circle f0
  let f0 = 0;
  for (const v of vs) { const p = P.pos.slice(v * 3, v * 3 + 3), a = dot(sub(p, E), F.d) / L; if (Math.abs(a - 0.12) < 0.01) { const c = [E[0] + F.d[0] * a * L, E[1] + F.d[1] * a * L, E[2] + F.d[2] * a * L]; f0 = Math.max(f0, Math.hypot(...sub(p, c))); } }
  if (!f0) return null;
  const ring = (t, k, q) => { const c = Math.cos((2 * Math.PI * q) / 10), s = Math.sin((2 * Math.PI * q) / 10), R = f0 * k, fl = t > 0.6 ? 0.85 : 1; return [0, 1, 2].map((i) => E[i] + F.d[i] * t * L + ux[i] * c * R + wz[i] * s * R * fl); };
  // every point the loft can have: the rings' corners and the two caps' middles
  const cand = [];
  for (const [t, k] of FORE_RINGS) for (let q = 0; q < 10; q++) cand.push(ring(t, k, q));
  for (const t of [0.12, 1.0]) cand.push([0, 1, 2].map((i) => E[i] + F.d[i] * t * L));
  // the stale taper, replayed: the frame where the hand was (the same axes, the bone T back), on the loft as built
  const Fo = { ...F, O: sub(F.O, T) };
  const stale = taper(cand.map((p) => toF(Fo, p)), CREASE, WRIST);
  if (!stale) return null;
  const as = cand.map((p) => { const [a, w, pp] = stale(toF(Fo, p)); return fromF(Fo, a, w, pp); });
  // each forearm point: the loft's point the stale taper made it
  let miss = 0;
  const orig = new Map();
  for (const v of vs) {
    const p = [P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]];
    let best = -1, bd = Infinity;
    as.forEach((q, i) => { const dd = Math.hypot(...sub(p, q)); if (dd < bd) { bd = dd; best = i; } });
    miss = Math.max(miss, bd);
    orig.set(v, cand[best]);
  }
  if (miss > 0.002) return { skipped: +miss.toFixed(4) };   // (not the loft this step knows: left as it is)
  // the taper for the hand where it is now, its size × scale (handpass forearm() with k × scale)
  const now = taper([...orig.values()].map((p) => toF(F, p)), CREASE, [WRIST[0] * scale, WRIST[1] * scale]);
  let n = 0;
  for (const [v, p] of orig) {
    const [a, w, pp] = now ? now(toF(F, p)) : toF(F, p), q = fromF(F, a, w, pp);
    if (Math.hypot(...sub(q, [P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]])) < 1e-6) continue;
    was(v); n++;
    for (let i = 0; i < 3; i++) P.pos[v * 3 + i] = f32(q[i]);
  }
  cornerNormals(P, tl, 60);
  return { rebuilt: n, miss: +miss.toFixed(5) };
}
// the forearm's length (elbow → hand bone) from its rings: the farthest point up d of the bare forearm is the top ring at
// t 0.12 (and its cap), so L = −a(top) / 0.88
function FORE_L(F, P, vs) {
  let top = 0;
  for (const v of vs) top = Math.min(top, toF(F, [P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]])[0]);
  return -top / 0.88;
}

// every Rabbibunny loaded (POLY: name → model), on the current skeletons (bonesOf(name) → design()'s bones)
export function hands292All(POLY, bonesOf) {
  if (!H292.on) return;
  const R = POLY[AO_REF];
  aoRefs = null;
  if (R?.aoMap) {
    aoRefs = {};
    for (const s of ['L', 'R']) { const hb = R.bones.indexOf('hand' + s); aoRefs[s] = hb < 0 ? [] : handVerts(R, hb).map((v) => aoOf(R, v)); }
  }
  for (const n of HANDS) if (POLY[n]) POLY[n] = hands292(POLY[n], n, bonesOf(n));
}
