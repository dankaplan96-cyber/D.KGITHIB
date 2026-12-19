// CHARS-276 (PLAN-NEXT stage 3 item 4, stage 6 item 7; the user's photos): three head close-up fixes, each on by default with
// its own `?…=old` escape. Every step works on a polygon model as loaded (characters.js preloadCharacters / polyCharacter),
// in the same skinned geometry, vertex colours and material: no new draw, no new program, no file in assets/poly changed.
//   neck246   P246 (a Franco on Citadel's quay in a talk close-up: "his head looks a bit detached"): the Francos' capsule
//             (`esmer`, CHARS-175 face175) has one long strip of skin between the collar's top and the face, its lower ring
//             carrying 43–68 % of the head below the head's pivot: a nod or a turn swung the collar's top edge against the face
//             and broke the column in one hard crease at the collar. Now the collar is the body's (torso only), the strip is cut
//             in three rows that pass from the torso to the head (a smooth bend instead of a crease), and the collar's top
//             edge stands a little out and up as a rolled lip with its inner side down to the neck, so the neck comes out of
//             the collar. Every Franco look (every look with face175). +160 triangles a model (2,120–2,536 before).
//   mouth247  P247 (Twinsen close, three-quarter from his left: the mouth runs toward the face's edge): his talking mouth, a
//             flat chevron laid in Blender, stood 5–11 mm in front of the faceted face, so from the side it slid toward and
//             past the face's outline (parallax). Each of its points is set back onto the face (SEAT_247, 2 mm, off the skin), on
//             the grid the rig keeps it on while it talks (characters.js mouthSurf, rig.js surfAt): depth only; seen from the
//             front the same mouth; its lens split 16 → 256 triangles so the open mouth follows the face (+240 triangles,
//             6,032 → 6,272). Nothing else of his (the hair, the head, the weights) is touched.
//   hood276   the user's photo in Zeelich: the hooded Wannie (zmole1_h, zmole2_h; CHARS-175 P177) wore a closed near-black
//             ball (#1e1a24) behind the head with the long snout poking out of its side. Now a cloth hood: a shell opened
//             round the face (its opening framing the brow, the eyes and the snout's root), a rolled rim, soft folds running
//             back to a slight point at the nape, the inside darker; a dark slate-violet cloth (HOOD_276), shaded by the
//             folds; the cowl in the same cloth. The face sits in the opening. The ball's 288 triangles out, 336 in:
//             +48 a model (zmole1_h 2,986 → 3,034, zmole2_h 2,950 → 2,998 with eyes and mouth).
// Without the switches (`?neck246=old`, `?mouth247=old`, `?hood276=old`) the models are exactly as loaded.
const Q = typeof location !== 'undefined' ? location.search : '';
export const H276 = {
  neck: !/[?&]neck246=old\b/.test(Q),
  mouth: !/[?&]mouth247=old\b/.test(Q),
  hood: !/[?&]hood276=old\b/.test(Q),
  stats: {},   // (per model: triangles before and after, for the tests)
};
if (typeof window !== 'undefined') window.__h276 = H276;

const copyP = (P) => ({ ...P, pos: Array.from(P.pos), nrm: Array.from(P.nrm), col: Array.from(P.col), si: Array.from(P.si), sw: Array.from(P.sw) });
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
// a vertex's weights as a Map bone → weight
const wOf = (P, v) => { const m = new Map(); for (let q = 0; q < 4; q++) { const w = P.sw[v * 4 + q]; if (w > 0) m.set(P.si[v * 4 + q], (m.get(P.si[v * 4 + q]) || 0) + w); } return m; };
const mixW = (a, b, s) => {
  const m = new Map();
  for (const [k, w] of a) m.set(k, (m.get(k) || 0) + w * (1 - s));
  for (const [k, w] of b) m.set(k, (m.get(k) || 0) + w * s);
  const top = [...m].filter((e) => e[1] > 1e-5).sort((x, y) => y[1] - x[1]).slice(0, 4), tot = top.reduce((t, e) => t + e[1], 0) || 1;
  return top.map(([k, w]) => [k, w / tot]);
};
// appending vertices to a model (triangle soup)
function out3(P) {
  return {
    push(p, n, c, w) {
      P.pos.push(p[0], p[1], p[2]); P.nrm.push(n[0], n[1], n[2]); P.col.push(c[0], c[1], c[2]);
      for (let q = 0; q < 4; q++) { P.si.push(w[q] ? w[q][0] : 0); P.sw.push(w[q] ? w[q][1] : 0); }
    },
  };
}
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const f32 = (x) => Math.fround(x);   // (positions as the GPU buffer holds them: corners shared by place weld in CHARS-168's close-up)

// ------------------------------------------------------------------------------------------------- P246: the Francos' neck
const NECK_ROWS = [1 / 3, 2 / 3];   // (the strip cut at these fractions of its height)
const LIP_UP = 0.010, LIP_OUT = 1.045, LIP_SHADE = 0.8;
export function neck246(P0, name = '') {
  if (P0.neck112) return P0;   // (ORDER-112: a model rebuilt with its own neck (cast_poly.py F112: the soft bend, the taller collar, the skin
  //  sleeve inside it) is joined already; this pass on it reopened the collar's top under the chin)
  const ti = P0.bones.indexOf('torso'), hi = P0.bones.indexOf('head');
  if (ti < 0 || hi < 0) return P0;
  const nv0 = P0.pos.length / 3;
  const r = (P, v) => Math.hypot(P.pos[v * 3], P.pos[v * 3 + 2]);
  // the column's ring levels near the face's foot: count, head weight
  const lev = new Map();
  for (let v = 0; v < nv0; v++) {
    const y = P0.pos[v * 3 + 1]; if (y < 1.2 || y > 1.62 || r(P0, v) < 0.12) continue;
    const k = Math.round(y * 1e4), o = lev.get(k) || { n: 0, h: 0 }; o.n++; o.h = Math.max(o.h, wOf(P0, v).get(hi) || 0); lev.set(k, o);
  }
  const rows = [...lev].filter(([, o]) => o.n >= 64).sort((a, b) => a[0] - b[0]);
  // B: the face's lowest full ring on the head alone; A: the ring under it (the collar's top); C: the collar's middle
  const iB = rows.findIndex(([k, o]) => k >= 14000 && o.h >= 0.999 && rows.some(([k2, o2]) => k2 < k && o2.h < 0.999));
  if (iB < 2) return P0;
  const yB = rows[iB][0] / 1e4, yA = rows[iB - 1][0] / 1e4, yC = rows[iB - 2][0] / 1e4;
  if (yB - yA < 0.06 || yB - yA > 0.25 || yA - yC > 0.06 || rows[iB - 1][1].h >= 0.999) return P0;
  const at = (P, v, y) => Math.abs(P.pos[v * 3 + 1] - y) < 5e-5 && r(P, v) > 0.12;
  // the strip's triangles: all corners on A or B, both present
  const strip = [];
  for (let t = 0; t < nv0; t += 3) {
    let a = 0, b = 0;
    for (let q = 0; q < 3; q++) { if (at(P0, t + q, yA)) a++; else if (at(P0, t + q, yB)) b++; }
    if (a + b === 3 && a && b) strip.push(t);
  }
  if (strip.length < 16) return P0;
  const P = copyP(P0);
  // the column's axis (the A ring's centre)
  let cx = 0, cz = 0, cn = 0;
  for (let v = 0; v < nv0; v++) if (at(P0, v, yA)) { cx += P0.pos[v * 3]; cz += P0.pos[v * 3 + 2]; cn++; }
  cx /= cn; cz /= cn;
  const T1 = [[ti, 1]];
  const setW = (v, w) => { for (let q = 0; q < 4; q++) { P.si[v * 4 + q] = w[q] ? w[q][0] : 0; P.sw[v * 4 + q] = w[q] ? w[q][1] : 0; } };
  // 1. the collar is the body's: every vertex of its two rings (C, A) on the torso alone
  const inStrip = new Uint8Array(nv0 / 3); for (const t of strip) inStrip[t / 3] = 1;
  const keep = new Set();   // (the collar's own vertices: characters.js faceSkin leaves them on the torso)
  for (let v = 0; v < nv0; v++) if (at(P0, v, yA) || at(P0, v, yC)) setW(v, T1);
  // 2. the collar's top edge (its band's corners on A, not the strip's) a rolled lip: out and up
  const lipOf = (p) => [f32(cx + (p[0] - cx) * LIP_OUT), f32(p[1] + LIP_UP), f32(cz + (p[2] - cz) * LIP_OUT)];
  for (let v = 0; v < nv0; v++) {
    if (inStrip[Math.floor(v / 3)]) continue;
    if (at(P0, v, yC)) keep.add(v);
    if (!at(P0, v, yA)) continue;
    const L = lipOf([P0.pos[v * 3], P0.pos[v * 3 + 1], P0.pos[v * 3 + 2]]);
    P.pos[v * 3] = L[0]; P.pos[v * 3 + 1] = L[1]; P.pos[v * 3 + 2] = L[2];
    keep.add(v);
  }
  // the AO the file gives a moved corner: its own as it was
  if (P0.aoMap) {
    P.aoMap = new Map(P0.aoMap);
    for (const v of keep) if (at(P0, v, yA)) { const f = P0.aoMap.get(P0.pos[v * 3] + ',' + P0.pos[v * 3 + 1] + ',' + P0.pos[v * 3 + 2]); if (f !== undefined) P.aoMap.set(P.pos[v * 3] + ',' + P.pos[v * 3 + 1] + ',' + P.pos[v * 3 + 2], f); }
  }
  // 3. the strip cut in rows: each triangle sliced at NECK_ROWS of its height, its new corners on its edges (always taken
  //    from the A end, so two triangles sharing an edge make the same points), their weights passing torso → head
  const O = out3(P), drop = new Set(strip);
  const aoK = (p) => p[0] + ',' + p[1] + ',' + p[2], ao = (p) => P0.aoMap?.get(aoK(p)) ?? 1;
  const corner = (v) => {
    const A = at(P0, v, yA);
    return { p: [P0.pos[v * 3], P0.pos[v * 3 + 1], P0.pos[v * 3 + 2]], n: [P0.nrm[v * 3], P0.nrm[v * 3 + 1], P0.nrm[v * 3 + 2]], c: [P0.col[v * 3], P0.col[v * 3 + 1], P0.col[v * 3 + 2]], w: A ? T1 : [...wOf(P0, v)], t: A ? 0 : 1 };
  };
  const onEdge = (a, b, t) => {   // a on A, b on B; t from A (always from the A end: an edge's points are the same for both its triangles)
    const p = a.p.map((x, k) => f32(x + (b.p[k] - x) * t));
    if (P.aoMap) P.aoMap.set(aoK(p), ao(a.p) + (ao(b.p) - ao(a.p)) * t);
    return { p, n: norm(a.n.map((x, k) => x + (b.n[k] - x) * t)), c: a.c.map((x, k) => Math.round(x + (b.c[k] - x) * t)), w: mixW(new Map(a.w), new Map(b.w), smooth(t)) };
  };
  const levels = [0, ...NECK_ROWS, 1];
  for (const t of strip) {
    const k = [corner(t), corner(t + 1), corner(t + 2)];
    // each band between two levels: the triangle clipped to it, walking its edges in their own order (the winding kept):
    // a corner inside the band, then the edge's cuts at the band's levels in the walk's direction; fanned
    for (let li = 0; li < levels.length - 1; li++) {
      const t0 = levels[li], t1 = levels[li + 1], poly = [];
      for (let e = 0; e < 3; e++) {
        const x = k[e], y = k[(e + 1) % 3];
        if (x.t >= t0 && x.t <= t1) poly.push(x);
        if (x.t !== y.t) {
          const cuts = [t0, t1].filter((c) => c > 0 && c < 1);
          const a = x.t === 0 ? x : y, b = x.t === 0 ? y : x;
          for (const c of x.t < y.t ? cuts : cuts.reverse()) poly.push(onEdge(a, b, c));
        }
      }
      for (let q = 1; q + 1 < poly.length; q++) for (const v of [poly[0], poly[q], poly[q + 1]]) O.push(v.p, v.n, v.c, v.w);
    }
  }
  // 4. the lip's inner side: from the collar's raised edge down to the neck's foot (the strip's A ring), the collar's colour
  //    a shade darker, facing up and in
  for (const t of strip) {
    const ks = [t, t + 1, t + 2].filter((v) => at(P0, v, yA));
    if (ks.length !== 2) continue;
    const [u, v] = ks, pu = [P0.pos[u * 3], P0.pos[u * 3 + 1], P0.pos[u * 3 + 2]], pv = [P0.pos[v * 3], P0.pos[v * 3 + 1], P0.pos[v * 3 + 2]];
    // the collar's colour: a band corner at this place
    let band = null;
    for (let x = 0; x < nv0 && !band; x++) if (!inStrip[Math.floor(x / 3)] && at(P0, x, yA) && Math.abs(P0.pos[x * 3] - pu[0]) < 1e-6 && Math.abs(P0.pos[x * 3 + 2] - pu[2]) < 1e-6) band = [P0.col[x * 3], P0.col[x * 3 + 1], P0.col[x * 3 + 2]];
    if (!band) continue;
    const c = band.map((x) => Math.round(x * LIP_SHADE));
    const nrmAt = (p) => norm([-(p[0] - cx) * 1.2, 1, -(p[2] - cz) * 1.2]);
    const W = [[ti, 1]];
    const a = { p: pu.map(f32), n: nrmAt(pu), c, w: W }, b = { p: pv.map(f32), n: nrmAt(pv), c, w: W }, la = { p: lipOf(pu), n: nrmAt(pu), c, w: W }, lb = { p: lipOf(pv), n: nrmAt(pv), c, w: W };
    const before = P.pos.length / 3;
    for (const [x, y, z] of [[a, b, lb], [a, lb, la]]) for (const k of [x, y, z]) O.push(k.p, k.n, k.c, k.w);
    // (the lip's raised corners stay with the collar, its foot with the neck: faceSkin decides the foot as it does the strip's)
    for (let i = before; i < P.pos.length / 3; i++) { const yy = P.pos[i * 3 + 1]; if (Math.abs(yy - f32(yA + LIP_UP)) < 1e-6) keep.add(i); }
  }
  // the strip's old triangles out (the slices replace them)
  const remove = [...drop].sort((x, y) => y - x);
  for (const t of remove) {
    P.pos.splice(t * 3, 9); P.nrm.splice(t * 3, 9); P.col.splice(t * 3, 9); P.si.splice(t * 4, 12); P.sw.splice(t * 4, 12);
    const moved = new Set(); for (const v of keep) moved.add(v > t + 2 ? v - 3 : v);   // (indices after it move down by 3)
    keep.clear(); for (const v of moved) keep.add(v);
  }
  P.fsKeep = keep;
  H276.stats['neck:' + name] = { before: nv0 / 3, after: P.pos.length / 9 };
  return P;
}

// --------------------------------------------------------------------------------------------- P247: Twinsen's mouth seated
const SEAT_247 = 0.002;
// m: the model's mouth; grid: its face's surface (characters.js mouthSurf); surfAt: rig.js's reader. Depth only. The lens is
// two rows of points (its top and bottom edges): opened, it is 4.5 times as tall, and a flat triangle from edge to edge cut
// through the rounded face between them (it floated clear of it before). So each triangle is first split in four, twice
// (16 → 256 triangles, the same outline and colours): the rig then keeps every point of the open mouth on the face's curve.
const SPLITS_247 = 2;
export function seatMouth247(m, grid, surfAt) {
  let pos = m.pos, col = m.col;
  for (let s = 0; s < SPLITS_247; s++) {
    const P2 = [], C2 = [];
    const mid = (A, i, j) => [(A[i] + A[j]) / 2, (A[i + 1] + A[j + 1]) / 2, (A[i + 2] + A[j + 2]) / 2];
    for (let t = 0; t < pos.length; t += 9) {
      const p = [[pos[t], pos[t + 1], pos[t + 2]], [pos[t + 3], pos[t + 4], pos[t + 5]], [pos[t + 6], pos[t + 7], pos[t + 8]]];
      const c = [[col[t], col[t + 1], col[t + 2]], [col[t + 3], col[t + 4], col[t + 5]], [col[t + 6], col[t + 7], col[t + 8]]];
      const pab = mid(pos, t, t + 3), pbc = mid(pos, t + 3, t + 6), pca = mid(pos, t + 6, t);
      const cm = (a, b) => a.map((x, k) => Math.round((x + b[k]) / 2));
      const cab = cm(c[0], c[1]), cbc = cm(c[1], c[2]), cca = cm(c[2], c[0]);
      for (const [q, k] of [[[p[0], pab, pca], [c[0], cab, cca]], [[pab, p[1], pbc], [cab, c[1], cbc]], [[pca, pbc, p[2]], [cca, cbc, c[2]]], [[pab, pbc, pca], [cab, cbc, cca]]]) { for (const v of q) P2.push(...v); for (const v of k) C2.push(...v); }
    }
    pos = P2; col = C2;
  }
  pos = pos.slice();
  for (let i = 0; i < pos.length; i += 3) {
    const s = surfAt(grid, pos[i], pos[i + 1] * m.rest);
    if (s === s) pos[i + 2] = s + SEAT_247;
  }
  return { ...m, pos, col };
}

// ------------------------------------------------------------------------------------------- the hooded Wannie's hood
// (tools/blender/cast_poly.py build_mole: the hood a 12 × 8 sphere about (0, 0.905 H, 0.02 H), radius 0.122 H, 0.92 deep,
// on the head; the cowl a loft on the body's weights. H from the hood's top: 1.027 H.)
export const HOOD_276 = [64, 54, 78];   // (a dark slate-violet cloth, a step under the Wannies' grey-violet robe #5a5068)
const HN = 16;                           // (points round the opening)
export function hood276(P0, name, hoodRGB) {
  const hi = P0.bones.indexOf('head');
  const isHood = (v) => P0.col[v * 3] === hoodRGB[0] && P0.col[v * 3 + 1] === hoodRGB[1] && P0.col[v * 3 + 2] === hoodRGB[2];
  const nv0 = P0.pos.length / 3;
  let top = -Infinity;
  for (let v = 0; v < nv0; v++) if (isHood(v)) top = Math.max(top, P0.pos[v * 3 + 1]);
  if (hi < 0 || !Number.isFinite(top)) return P0;
  const H = top / 1.027, sc = [0, 0.905 * H, 0.02 * H], sr = 0.122 * H;
  const onSphere = (v) => { const x = P0.pos[v * 3] - sc[0], y = P0.pos[v * 3 + 1] - sc[1], z = (P0.pos[v * 3 + 2] - sc[2]) / 0.92; return Math.abs(Math.hypot(x, y, z) - sr) < 0.004 * H; };
  // the old ball out (its triangles: the hood's colour, every corner on the sphere); the cowl in the new cloth
  const keepT = [];
  for (let t = 0; t < nv0; t += 3) if (!(isHood(t) && isHood(t + 1) && isHood(t + 2) && onSphere(t) && onSphere(t + 1) && onSphere(t + 2))) keepT.push(t);
  const Q = { ...P0, pos: [], nrm: [], col: [], si: [], sw: [] };
  for (const t of keepT) for (let v = t; v < t + 3; v++) {
    Q.pos.push(P0.pos[v * 3], P0.pos[v * 3 + 1], P0.pos[v * 3 + 2]); Q.nrm.push(P0.nrm[v * 3], P0.nrm[v * 3 + 1], P0.nrm[v * 3 + 2]);
    if (isHood(v)) { const k = 0.92 + 0.08 * Math.max(0, P0.nrm[v * 3 + 1]); Q.col.push(...HOOD_276.map((c) => Math.round(c * k))); }   // (the cowl: the cloth, its top a touch lighter)
    else Q.col.push(P0.col[v * 3], P0.col[v * 3 + 1], P0.col[v * 3 + 2]);
    for (let q = 0; q < 4; q++) { Q.si.push(P0.si[v * 4 + q]); Q.sw.push(P0.sw[v * 4 + q]); }
  }
  // the new hood: a shell about the skull whose pole faces forward, opened round the face (θ < TH0), folds along it to a
  // soft point at the nape; a rolled rim; a dark lining just inside the opening. All on the head, as the ball was.
  const C = [0, 0.904 * H, 0.026 * H], R = [0.127 * H, 0.132 * H, 0.14 * H], TH0 = (46 * Math.PI) / 180;
  const shell = (th, ps, inset = 0) => {
    const u = Math.min(1, Math.max(0, (th - TH0) / (Math.PI - TH0)));
    const fold = 1 + 0.05 * Math.sin(5 * ps + 0.6) * Math.sin(Math.PI * u);   // (folds, none at the rim)
    const peak = smooth((u - 0.45) / 0.55);                                    // (the nape's point)
    const k = fold * (1 - inset);
    return [C[0] + R[0] * k * Math.sin(th) * Math.cos(ps), C[1] + R[1] * k * Math.sin(th) * Math.sin(ps) + 0.035 * H * peak * peak, C[2] + R[2] * k * Math.cos(th) - 0.04 * H * peak * peak];
  };
  const ring = (f) => Array.from({ length: HN }, (_, i) => f((2 * Math.PI * i) / HN).map(f32));
  const nrmOf = (f, th, ps, sign) => {   // (the surface's normal by small steps; out of the shell for sign 1)
    const e = 1e-3, a = f(th + e, ps), b = f(th - e, ps), c = f(th, ps + e), d = f(th, ps - e);
    const t1 = a.map((x, k) => x - b[k]), t2 = c.map((x, k) => x - d[k]);
    let n = norm([t1[1] * t2[2] - t1[2] * t2[1], t1[2] * t2[0] - t1[0] * t2[2], t1[0] * t2[1] - t1[1] * t2[0]]);
    const p = f(th, ps), out = [p[0] - C[0], p[1] - C[1], p[2] - C[2]];
    if ((n[0] * out[0] + n[1] * out[1] + n[2] * out[2]) * sign < 0) n = n.map((x) => -x);
    return n;
  };
  const W = [[hi, 1]], O = out3(Q);
  const strip = (r0, r1, n0, n1, c0, c1) => {
    for (let i = 0; i < HN; i++) {
      const j = (i + 1) % HN;
      for (const [r, k] of [[0, i], [1, i], [1, j], [0, i], [1, j], [0, j]]) O.push(r ? r1[k] : r0[k], r ? n1[k] : n0[k], r ? c1[k] : c0[k], W);
    }
  };
  const tone = (k) => HOOD_276.map((c) => Math.max(0, Math.min(255, Math.round(c * k))));
  const foldTone = (ps, u) => 1 + 0.2 * Math.sin(5 * ps + 0.6) * Math.sin(Math.PI * u);   // (ridges lighter, the folds between darker)
  // the outer shell, rim to nape
  const THS = [0, 0.14, 0.3, 0.48, 0.66, 0.82].map((u) => TH0 + (Math.PI - TH0) * u);
  const rings = THS.map((th) => ring((ps) => shell(th, ps)));
  const nrms = THS.map((th) => Array.from({ length: HN }, (_, i) => nrmOf(shell, th, (2 * Math.PI * i) / HN, 1)));
  const cols = THS.map((th) => Array.from({ length: HN }, (_, i) => tone(foldTone((2 * Math.PI * i) / HN, (th - TH0) / (Math.PI - TH0)))));
  for (let r = 0; r + 1 < THS.length; r++) strip(rings[r], rings[r + 1], nrms[r], nrms[r + 1], cols[r], cols[r + 1]);
  // the nape's point closes it
  const L = rings.length - 1, tip = shell(Math.PI, 0).map(f32), tipN = norm([0, 0.45, -1]), tipC = tone(0.9);
  for (let i = 0; i < HN; i++) { const j = (i + 1) % HN; O.push(rings[L][i], nrms[L][i], cols[L][i], W); O.push(tip, tipN, tipC, W); O.push(rings[L][j], nrms[L][j], cols[L][j], W); }
  // the rim: rolled forward and out, then back in to the lining
  const about = (ps, k, dz) => { const p = shell(TH0, ps); return [C[0] + (p[0] - C[0]) * k, C[1] + (p[1] - C[1]) * k, p[2] + dz]; };
  const ringF = ring((ps) => about(ps, 1.055, 0.009 * H)), ringI = ring((ps) => about(ps, 0.965, -0.008 * H));
  const radial = (rg, s, fz) => rg.map((p) => norm([(p[0] - C[0]) * s, (p[1] - C[1]) * s, fz * 0.12 * H]));
  const lip = ringF.map(() => tone(1.2)), lipIn = ringI.map(() => tone(0.7));
  strip(rings[0], ringF, radial(rings[0], 1, 0.3), radial(ringF, 1, 1), rings[0].map(() => tone(1.05)), lip);
  strip(ringF, ringI, radial(ringF, 1, 1), radial(ringI, -1, 0.5), lip, lipIn);
  // the lining: inside the shell from the rim's inner edge back past the ears, facing in, dark
  const inner = (th, ps) => shell(th, ps, 0.035);
  const LTH = [TH0 + 0.3, TH0 + 0.62, TH0 + 0.95];
  const lr = [ringI, ...LTH.map((th) => ring((ps) => inner(th, ps)))];
  const ln = [radial(ringI, -1, 0.5), ...LTH.map((th) => Array.from({ length: HN }, (_, i) => nrmOf(inner, th, (2 * Math.PI * i) / HN, -1)))];
  const lc = lr.map((_, r) => lr[0].map(() => tone(r ? 0.42 : 0.6)));
  for (let r = 0; r + 1 < lr.length; r++) strip(lr[r], lr[r + 1], ln[r], ln[r + 1], lc[r], lc[r + 1]);
  H276.stats['hood:' + name] = { before: nv0 / 3, after: Q.pos.length / 9, removed: (nv0 - keepT.length * 3) / 3 };
  return Q;
}
