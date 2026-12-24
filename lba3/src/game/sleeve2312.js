// CHARROUND-2312, the sleeve's end (registry row 453; the owner, 23.12: start with the hands; then: fix the sleeves for
// everybody). On by default; `?charround2312=old` or `?charround2312=old-sleeve`: the models as loaded. A step on the
// townspeople's polygon models as loaded (characters.js), in the same skinned geometry, vertex colours and material, as
// hands292.js: no triangle, bone, material, draw or byte added, no file in assets/poly changed, every weight as it was.
//
// The cause. cast_poly.py closes a sleeve that reaches the wrist with a cuff that is a drum: a band round the sleeve's end,
// a lid over its top (inside the sleeve, never seen) and a lid across its opening, 16-23 cm wide, in the trim's light
// colour. The hand (5 x 8 cm) comes out through the middle of that lid. With the arm hanging the lid looks at the ground;
// raised toward the lens in a talk it is a flat pale plate with a tiny hand stuck on it.
//
// The step, per side:
//   1. opening  the band's rim and the sleeve's last rings drawn in round the wrist, to `fit` times the hand's own half
//               length (never under `least` of what it was; a Grobo's great hand fills his sleeve: his is left as wide),
//               easing to nothing at the elbow. The arm above keeps its fullness (CHARS-175).
//   2. hollow   the lid's middle point set back up the sleeve, onto the wrist: the flat plate becomes the inside of a
//               sleeve. The top lid goes up ahead of it. Its colour is a dark tone of the sleeve's own cloth as worn (so
//               every dress has its own), laid when the geometry is made (hollowTone), lighter at the rim.
//   3. wrist    the wrist's hidden inner end drawn up the sleeve after it, so that no end of it shows from any side.
// The hand itself, its size, place and every grip stay (HANDS-2, HANDS-292), and so do the rolled sleeves, whose cuffs
// sit at the elbow round a bare forearm.
const Q = typeof location !== 'undefined' ? location.search : '';
const qv = (/[?&]charround2312=([^&#]*)/.exec(Q) || [])[1] || '';
export const S2312 = {
  q: qv,
  on: !/(^|,)old(-sleeve)?(,|$)/.test(qv),
  fit: 1.45, least: 0.68, depth: 0.62,
  // (the inside as a share of the sleeve's lightness as seen, at the rim and at the wrist: [a dark sleeve, a light one])
  rim: [0.78, 0.5], deep: [0.56, 0.28],
  stats: {},   // (per model and side: the opening before and after, the hollow's depth, how far the wrist's end went up, cm; when, and the ms it took)
  ms: 0,       // (what the step has cost since the page opened)
};
if (typeof window !== 'undefined') window.__s2312 = S2312;

export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const at = (P, v) => [P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]];
// (a place as one number, to a tenth of a millimetre: half the cost of the step was text keys)
export const key = (p) => (Math.round(p[0] * 1e4) + 65536) * 68719476736 + (Math.round(p[1] * 1e4) + 65536) * 262144 + Math.round(p[2] * 1e4) + 65536;
export const keyAt = (P, v) => { const p = P.pos, i = v * 3; return (Math.round(p[i] * 1e4) + 65536) * 68719476736 + (Math.round(p[i + 1] * 1e4) + 65536) * 262144 + Math.round(p[i + 2] * 1e4) + 65536; };   // (key(at(P, v)))
export const aoKey = (p) => p[0] + ',' + p[1] + ',' + p[2];   // (characters.js aoKey)

// The flat lids on the forearm's bone: fans of 8 to 16 triangles round one middle point, their rim closed.
export function lids(P, eb) {
  const by = new Map(), out = [];
  for (let t = 0, n = P.pos.length / 9; t < n; t++) {
    let own = true;
    for (let v = t * 3; own && v < t * 3 + 3; v++) if (P.si[v * 4] !== eb || P.sw[v * 4] < 0.999) own = false;
    if (own) for (let v = t * 3; v < t * 3 + 3; v++) { const k = keyAt(P, v); let l = by.get(k); if (!l) by.set(k, (l = [])); l.push(v); }
  }
  for (const [k, mid] of by) {
    if (mid.length < 8 || mid.length > 16) continue;
    const rim = new Map();
    for (const m of mid) { const t = Math.floor(m / 3) * 3; for (let v = t; v < t + 3; v++) if (v !== m) { const q = keyAt(P, v); let l = rim.get(q); if (!l) rim.set(q, (l = [])); l.push(v); } }
    if (rim.has(k) || rim.size !== mid.length || [...rim.values()].some((l) => l.length !== 2)) continue;
    const pts = [...rim.values()].map((l) => at(P, l[0])), c = at(P, mid[0]);
    const m = [0, 1, 2].map((i) => pts.reduce((s, p) => s + p[i], 0) / pts.length);
    if (Math.hypot(...sub(m, c)) > 0.01) continue;
    const t = Math.floor(mid[0] / 3) * 3, n = norm(cross(sub(at(P, t + 1), at(P, t)), sub(at(P, t + 2), at(P, t))));
    out.push({ c, n, r: Math.max(...pts.map((p) => Math.hypot(...sub(p, c)))), mid, rim: [...rim.values()].flat() });
  }
  return out;
}

// One model as loaded. Returns a new model (the file's arrays untouched; the places it moves added to its occlusion map),
// or the same one if it has no such sleeve.
export function sleeve2312(P0, name, opt = S2312) {
  const at = performance.now(), P = step(P0, name, opt), ms = performance.now() - at;
  S2312.ms += ms;
  if (P !== P0) Object.assign(S2312.stats[name], { at: Math.round(at), ms: +ms.toFixed(2) });
  return P;
}
function step(P0, name, opt) {
  if (!P0?.si || !P0.bones || name === 'twinsen' || name === 'twinsen_fig' || name === 'zoe') return P0;
  let P = null;
  const st = {}, hands = { L: [], R: [] };
  // (both hands in one way through the corners: at the start this is every model)
  { const { si, sw, bones, pos } = P0, l = bones.indexOf('handL'), r = bones.indexOf('handR'), { L, R } = hands; for (let v = 0, i = 0, n = pos.length / 3; v < n; v++, i += 4) { const b = si[i]; if ((b === l || b === r) && sw[i] > 0.999) (b === l ? L : R).push(v); } }
  for (const s of ['L', 'R']) {
    const eb = P0.bones.indexOf('el' + s), hb = P0.bones.indexOf('hand' + s);
    if (eb < 0 || hb < 0) continue;
    const hand = hands[s];
    if (!hand.length) continue;
    const L = lids(P0, eb);
    // the opening: a lid looking down the arm, a second one looking up just above it, the hand coming out through it
    let end = null, top = null;
    for (const a of L) for (const b of L) {
      if (a === b || a.n[1] > -0.5 || b.n[1] < 0.5 || a.r < 0.05) continue;
      const g = Math.hypot(...sub(a.c, b.c));
      if (b.c[1] > a.c[1] && g < 0.06 && (!end || a.c[1] < end.c[1])) { end = a; top = b; }
    }
    if (!end) continue;
    const up = norm(sub(top.c, end.c)), O = end.c, R = end.r;
    const along = (p) => dot(sub(p, O), up), out = (p) => { const q = sub(p, O), a = dot(q, up); return [q[0] - up[0] * a, q[1] - up[1] * a, q[2] - up[2] * a]; };
    const hs = hand.map((v) => along(at(P0, v))), reach = Math.max(...hs);
    if (reach < 0.005 || Math.min(...hs) > -0.02) continue;   // (no hand through it: a rolled sleeve's, a glove's)
    // (the hand's half length across the sleeve: its fingers and palm, below the opening)
    const across = [[1, 0], [0, 1]].map(([x, z]) => { const l = hand.map((v) => P0.pos[v * 3] * x + P0.pos[v * 3 + 2] * z); return Math.max(...l) - Math.min(...l); });
    const narrow = Math.min(1, Math.max(opt.least, (Math.max(...across) / 2) * opt.fit / R));
    P ??= { ...P0, pos: P0.pos.slice(), nrm: P0.nrm.slice(), col: P0.col.slice(), hollow: [] };
    // (one place at a time: every corner there moves together, and takes its baked occlusion along)
    const seen = new Map();
    const put = (v, to) => {
      const p = at(P0, v), k = key(p);
      let q = seen.get(k);
      if (!q) {
        seen.set(k, (q = to(p).map(Math.fround)));
        const f = P0.aoMap?.get(aoKey(p));
        if (f !== undefined) P0.aoMap.set(aoKey(q), f);
      }
      for (let i = 0; i < 3; i++) P.pos[v * 3 + i] = q[i];
    };
    // the sleeve's cloth: its triangles on the forearm's bone round the opening's axis, its commonest colour
    const tris = [], tally = new Map();
    const isEnd = new Set([...end.mid, ...end.rim]), isTop = new Set([...top.mid, ...top.rim]);
    for (let t = 0, n = P0.pos.length / 9; t < n; t++) {
      const v = t * 3;
      let ok = false;
      for (let j = v; j < v + 3; j++) if (P0.si[j * 4] === eb && P0.sw[j * 4] > 0.5) ok = true;
      if (!ok || isEnd.has(v) || isTop.has(v)) continue;
      const far = Math.max(...[v, v + 1, v + 2].map((j) => Math.hypot(...out(at(P0, j)))));
      if (far > R * 1.25) continue;
      tris.push(t);
      if (along(at(P0, v)) > 0.05) { const c = P0.col.slice(t * 9, t * 9 + 3).join(','); tally.set(c, (tally.get(c) || 0) + 1); }
    }
    const cloth = [...tally].sort((a, b) => b[1] - a[1])[0]?.[0].split(',').map(Number) || P0.col.slice(end.mid[0] * 3, end.mid[0] * 3 + 3);
    // ---- 1. the opening: every ring drawn in toward the wrist, most at the rim, nothing by the elbow
    const elbow = Math.max(...tris.flatMap((t) => [0, 1, 2].map((j) => along(at(P0, t * 3 + j))))), len = Math.min(0.17, elbow * 0.8);
    const k = (a) => narrow + (1 - narrow) * smooth(0, len, a);
    const draw = (p) => { const a = along(p), q = out(p), f = k(Math.max(0, a)); return [0, 1, 2].map((i) => O[i] + up[i] * a + q[i] * f); };
    const wide = new Set();
    if (narrow < 1) for (const t of tris) for (let v = t * 3; v < t * 3 + 3; v++) { wide.add(v); put(v, draw); }
    // ---- 2. the hollow. Its depth is a share of the opening's own half width; its middle sits on the wrist's axis
    const r1 = R * narrow, D = r1 * opt.depth, W = [0, 0, 0];
    const inner = hand.filter((v, i) => hs[i] > reach - 0.004);
    for (const v of inner) { const p = out(at(P0, v)); for (let i = 0; i < 3; i++) W[i] += p[i] / inner.length; }
    const apex = [0, 1, 2].map((i) => O[i] + W[i] + up[i] * D), hat = [0, 1, 2].map((i) => O[i] + W[i] + up[i] * (D + 0.05));
    for (const v of [...end.rim, ...top.rim]) put(v, draw);
    for (const v of end.mid) for (let i = 0; i < 3; i++) P.pos[v * 3 + i] = Math.fround(apex[i]);
    for (const v of top.mid) for (let i = 0; i < 3; i++) P.pos[v * 3 + i] = Math.fround(hat[i]);
    for (const v of isEnd) for (let i = 0; i < 3; i++) P.col[v * 3 + i] = cloth[i];
    P.hollow.push({ mid: end.mid, rim: end.rim });
    // ---- 3. the wrist's inner end drawn up past the hollow's middle
    const need = D + 0.012 - reach;
    if (need > 0) for (const v of inner) put(v, (p) => [0, 1, 2].map((i) => p[i] + up[i] * need));
    // the normals, where the surface turned: the band and the sleeve welded by place, smoothed within 60 degrees; the hollow
    corners(P, tris.filter((t) => wide.has(t * 3)), 60);
    corners(P, [...new Set([...isEnd].map((v) => Math.floor(v / 3)))], 80);
    st[s] = { was: +(R * 200).toFixed(1), wide: +(r1 * 200).toFixed(1), deep: +(D * 100).toFixed(1), wrist: need > 0 ? +(need * 100).toFixed(1) : 0 };
  }
  if (!P) return P0;
  S2312.stats[name] = st;
  return P;
}

// The inside's tone (characters.js polyGeometry, after the dress and the occlusion): `c` the linear colours by corner. The
// hollow's middle still has the sleeve's cloth as worn; both ends are set from it, by how light that cloth is.
export function hollowTone(c, P) {
  for (const { mid, rim } of P.hollow) {
    const m = mid[0] * 3, C = [c[m], c[m + 1], c[m + 2]];
    const l = Math.pow(0.2126 * C[0] + 0.7152 * C[1] + 0.0722 * C[2], 1 / 2.2), t = smooth(0.2, 0.75, l);
    for (const [vs, [a, b]] of [[mid, S2312.deep], [rim, S2312.rim]]) {
      const f = Math.pow(a + (b - a) * t, 2.2);
      for (const v of vs) for (let i = 0; i < 3; i++) c[v * 3 + i] = C[i] * f;
    }
  }
}

// a normal for every corner of these triangles: the faces at the same place within `ang` degrees averaged (hands292.js)
export function corners(P, tris, ang) {
  const fn = new Map(), around = new Map(), lim = Math.cos((ang * Math.PI) / 180);
  for (const t of tris) {
    const n = cross(sub(at(P, t * 3 + 1), at(P, t * 3)), sub(at(P, t * 3 + 2), at(P, t * 3)));
    if (Math.hypot(...n) < 1e-12) continue;
    fn.set(t, norm(n));
    for (let v = t * 3; v < t * 3 + 3; v++) { const q = key(at(P, v)); let l = around.get(q); if (!l) around.set(q, (l = [])); l.push(t); }
  }
  for (const [t, n0] of fn) for (let v = t * 3; v < t * 3 + 3; v++) {
    const a = [0, 0, 0];
    for (const g of around.get(key(at(P, v)))) { const n = fn.get(g); if (dot(n, n0) >= lim) for (let i = 0; i < 3; i++) a[i] += n[i]; }
    const n = Math.hypot(...a) > 1e-9 ? norm(a) : n0;
    for (let i = 0; i < 3; i++) P.nrm[v * 3 + i] = n[i];
  }
}
