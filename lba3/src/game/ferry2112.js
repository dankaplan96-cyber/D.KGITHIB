// DORANBOAT-2112 (docs/lba-maturity/DESERTOWN-2112.md "2"). The owner, 21.12, on the boat moored by the arm on Desert
// Island where Doran dozes (VEHICLES-141's ferrySmall: a flat plank deck, a white box, a flat roof, a green tin funnel):
// "too simple, too basic"; and "why do I sail from Desert Island on Doran's boat and arrive at Citadel on a different
// boat? There's no consistency in the vehicles". Every ferry route now uses this one model at both ends (Desert Island's
// berth, Citadel's pier, Port-Belooga's pier: the journey films fly the parked boat's twin, travelfilm.js stageCraft):
// Citadel's ferry (island.js buildFerry, the best of the three) made again in one piece, its sizes kept so its colliders
// and its gangway fit as before, and finished:
//   - the hull: a raked bow and a raised sheer, a transom stern; antifouling, a white waterline stripe, cream topsides,
//     a red sheer band (VEHICLES-2212; teal and brass before); a dark rubbing strake along it; four fenders a side on their lines; bitts at the bow and the
//     stern, cleats amidships; a planked deck;
//   - the cabin: brass-rimmed portholes, a framed door each side and one aft, a life ring each side, its roof
//     overhanging all round; the wheelhouse on it with framed windows and its own overhanging roof, a mast lamp;
//   - the funnel red with a cream band and a black cap (teal and red before); her name on boards round the cabin's roof; the roofs red (the harbour's boats' family); the bow hatch; the foremast with its lamp and yard; rails with
//     posts round the deck (the gangway's gap on the starboard side); the project's emblem on the bow, both sides.
// Our own model, from primitives (no original asset). One geometry in vertex colours on the game's shared vertex-colour
// material (kit.js VC, the props' own) and one for the emblems (kit.js emblemMaterial): two draws. (VEHICLES-2212: a third for the
// name boards' faces, nameBoards.)
// Frame: as buildFerry's group: the hull along x, the bow +x, the waterline at y 0, the deck at 1.73.
//   ferry2112(parent)       adds the two meshes to parent (its frame as above); returns { body, emblem }
//   mooredFerry2112(g, off) the same in an island's old ferry group (its frame: the sea at y 0.5), off m along its +z
//   FERRY2112               { L, B, H0, deckY } the sizes (for the callers' colliders and tests)
import * as THREE from 'three';
import { cached, VC, emblemMaterial, bbox } from './kit.js';
import { smoothstep, lerp } from '../engine/math.js';
import { V2212, nameSign, signFaces } from './vehicles2212.js';   // (VEHICLES-2212: the public line's paint and her name; ?vehicles2212=old-ferry)
import { FERRYTICKET, lineEmblemMat } from './ferrylivery.js';   // (FERRYTICKET-2112: the harbour line's own mark on her bow, not the Project's: she is not Vesk's; ?ferryticket=old)

export const FERRY2112 = { L: 12.5, B: 4.4, H0: 1.95, deckY: 1.73 };
const { L, B: BM, H0, deckY } = FERRY2112;
// (VEHICLES-2212: cream and red with navy trim, warm lamps: the ticket office's poster of her. The Project's teal and brass with
//  ?vehicles2212=old-ferry, and with ?ferryticket=old, where she is the Project's)
export const PUBLIC = V2212.ferry && FERRYTICKET;
const C = {
  anti: '#7a3c32', boot: '#ece6d6', topside: '#2f7c7a', band: '#c89a48', bandTop: '#e2bd68', inner: '#6a7480', strake: '#3a3632',
  deck: '#b8966c', white: '#f2eee4', plinth: '#2f7c7a', roof: '#c25a44', roofEdge: '#94463a', glass: '#2c4c5e', porthole: '#9ad0dc',
  brass: '#c89a48', frame: '#2a5f60', door: '#3c6e6c', iron: '#2e3238', fender: '#2f3c48', rope: '#c8b08a', lamp: '#bff6ff', black: '#2a2a2a',
  ringRed: '#c8473a', ringWhite: '#f2eee4', hatchTop: '#e3d6b6', red: '#c25a44', redEdge: '#94463a',
  funnel: '#2f7c7a', funnelBand: '#c25a44', hatch: '#2f7c7a', topRail: '#c89a48', mast: '#c89a48', yard: '#c89a48',
  ...(PUBLIC ? { topside: '#f1ebdc', boot: '#24406a', band: '#b0302c', plinth: '#24406a', frame: '#24406a', door: '#8a4a34', funnel: '#b0302c', funnelBand: '#f1ebdc', hatch: '#24406a', topRail: '#f1ebdc', mast: '#f1ebdc', yard: '#24406a', lamp: '#fff2d0' } : {}),
};
// the hull's half-breadth, depth and sheer along it (u 0 the transom, 1 the stem): island.js hullGeometry's, the bow raked
const hb = (u) => (u < 0.55 ? (BM / 2) * lerp(0.82, 1, smoothstep(0, 0.45, u)) : (BM / 2) * Math.pow(Math.max(0, Math.cos(((u - 0.55) / 0.45) * Math.PI / 2)), 0.75));
const dep = (u) => 2.9 * (0.82 + 0.18 * Math.sin(Math.PI * Math.min(1, u * 1.1))) * (u > 0.85 ? lerp(1, 0.72, (u - 0.85) / 0.15) : 1);
const sheer = (u) => 0.55 * Math.pow(Math.abs(2 * u - 1), 2) * (u > 0.5 ? 1.6 : 0.5);

// ---------------------------------------------------------------- parts: each a non-indexed geometry with a colour
const col3 = new THREE.Color();
function part(src, m, color) {
  const g = src.index ? src.toNonIndexed() : src.clone();
  if (m) g.applyMatrix4(m);
  if (!g.attributes.normal) g.computeVertexNormals();
  const n = g.attributes.position.count, c = new Float32Array(n * 3), P = g.attributes.position;
  for (let i = 0; i < n; i++) { if (typeof color === 'function') color(col3, P.getX(i), P.getY(i), P.getZ(i)); else col3.set(color); c[i * 3] = col3.r; c[i * 3 + 1] = col3.g; c[i * 3 + 2] = col3.b; }
  return { p: g.attributes.position.array, n: g.attributes.normal.array, c };
}
const M = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));
function merge(parts) {
  let n = 0; for (const q of parts) n += q.p.length;
  const P = new Float32Array(n), N = new Float32Array(n), Cc = new Float32Array(n); let o = 0;
  for (const q of parts) { P.set(q.p, o); N.set(q.n, o); Cc.set(q.c, o); o += q.p.length; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(Cc, 3));
  g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}
// a bar from a to b (a box w × w along it)
const _ux = new THREE.Vector3(1, 0, 0);
function bar(out, a, b, w, color, h = w) {
  const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), d = Bv.clone().sub(A), len = d.length();
  const m = new THREE.Matrix4().compose(A.add(Bv).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(_ux, d.normalize()), new THREE.Vector3(len, h, w));
  out.push(part(cached('f2112-box', () => new THREE.BoxGeometry(1, 1, 1)), m, color));
}
const box = (out, w, h, d, x, y, z, color, ry = 0, r = 0.03) => out.push(part(bbox(w, h, d, r, 1), M(x, y, z, 0, ry, 0), color));

// the hull: an outer and an inner skin, the rims between them at the gunwale, the transom closed
function hull(out) {
  // (the outside in colour zones down from the sheer: the band, the topsides, the boot stripe, the antifouling; each zone
  //  its own rows, a seam of doubled vertices between them, so every colour edge is sharp and follows its line)
  const nu = 36, nv = 44, t = 0.1, P = [], I = [], col = [], cz = [];
  const aAt = (yT, y0, d) => Math.acos(Math.pow(Math.min(1, Math.max(0, (y0 - yT) / d)), 1 / 0.85));
  const ZN = [[3, 'band'], [12, 'topside'], [3, 'boot'], [16, 'anti'], [3, 'boot'], [12, 'topside'], [3, 'band']];
  const skin = (inner) => {
    const base = P.length / 3; let rows = 0;
    for (let i = 0; i <= nu; i++) {
      const u = i / nu, w = Math.max(0.001, hb(u) - (inner ? t : 0)), d = Math.max(0.001, dep(u) - (inner ? t : 0)), y0 = sheer(u);
      const as = [];   // (the column's angles from one gunwale (−π/2) round the keel to the other, with each one's colour)
      if (inner) for (let j = 0; j <= nv; j++) as.push([(-1 + (2 * j) / nv) * Math.PI / 2, C.inner]);
      else {
        const a1 = aAt(-0.02 - H0, y0, d), a2 = Math.max(a1, aAt(0.24 - H0, y0, d)), a3 = Math.max(a2, aAt(y0 - 0.25, y0, d)), H = Math.PI / 2;
        const ed = [-H, -a3, -a2, -a1, a1, a2, a3, H];
        ZN.forEach(([n, c], k) => { for (let q = 0; q <= n; q++) as.push([lerp(ed[k], ed[k + 1], q / n), C[c]]); });
      }
      rows = as.length;
      for (const [a, c] of as) {
        const x = L * (u - 0.5) - (u > 0.8 ? ((u - 0.8) / 0.2) ** 2 * 1.1 * Math.cos(a) : 0), y = y0 - d * Math.pow(Math.cos(a), 0.85), z = w * Math.sin(a);   // (the stem raked: its foot drawn aft)
        P.push(x, y, z); col3.set(c); col.push(col3.r, col3.g, col3.b); if (i === 0) cz.push(c);
      }
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < rows - 1; j++) { const a = base + i * rows + j, b = a + rows; if (inner) I.push(a, a + 1, b, b, a + 1, b + 1); else I.push(a, b, a + 1, b, b + 1, a + 1); }
    return { base, rows };
  };
  const o = skin(false), czO = cz.splice(0), n = skin(true);
  for (const top of [true, false]) for (let i = 0; i < nu; i++) {
    const jo = top ? 0 : o.rows - 1, jn = top ? 0 : n.rows - 1;
    const a = o.base + i * o.rows + jo, b = a + o.rows, c = n.base + i * n.rows + jn, d = c + n.rows;
    if (top) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c);
  }
  for (const [S, flip, zc] of [[o, false, czO], [n, true, null]]) {
    // (the transom: level strips between its two sides, each one colour (its zone's): the bands sharp)
    // (VEHICLES-2212: the inside's strips lay in the outside's plane and came through it, dark streaks on the cream: a plank's
    //  thickness in now, the rim between them)
    const ix = flip && PUBLIC ? t : 0;
    for (let j = 0; j < (S.rows - 1) / 2; j++) {
      const a = S.base + j, b = a + 1, c = S.base + S.rows - j - 2, d = c + 1;
      col3.set(zc ? zc[j + 1] : C.inner);
      const k = P.length / 3; for (const q of [a, b, c, d]) { P.push(P[q * 3] + ix, P[q * 3 + 1], P[q * 3 + 2]); col.push(col3.r, col3.g, col3.b); }
      if (flip) I.push(k, k + 2, k + 1, k, k + 3, k + 2); else I.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
  }
  if (PUBLIC) {
    const k = P.length / 3, w = hb(0), y = sheer(0); col3.set(C.band);
    for (const [x, z] of [[0, -w], [0, w], [t, w - t], [t, t - w]]) { P.push(x - L / 2, y, z); col.push(col3.r, col3.g, col3.b); }
    I.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(I);
  g.computeVertexNormals();
  const ng = g.toNonIndexed(); ng.translate(0, H0, 0);
  out.push({ p: ng.attributes.position.array, n: ng.attributes.normal.array, c: ng.attributes.color.array });
}
// the hull's outside at u (its half-breadth and gunwale height, in the boat's frame)
const side = (u) => ({ x: L * (u - 0.5), w: hb(u), top: H0 + sheer(u) });

function buildBody() {
  const out = [];
  hull(out);
  // the deck (the hull's inner outline at the deck's height, planked), and the rubbing strake along the sheer
  {
    const s = new THREE.Shape(), n = 28, pts = [];
    // (forward the deck ends where the raked stem is at its height: the stem's foot drawn aft by (u-0.8)/0.2)^2 * 1.1 * cos a)
    const rakeAt = (u) => { if (u <= 0.8) return 0; const k = Math.min(1, Math.max(0, (sheer(u) - (deckY - H0)) / dep(u)) ** (1 / 0.85)); return ((u - 0.8) / 0.2) ** 2 * 1.1 * k + 0.12; };
    for (let i = 0; i <= n; i++) { const u = i / n; pts.push([L * (u - 0.5) * 0.994 - rakeAt(u), Math.max(0.02, hb(u) - 0.12)]); }
    pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b)));
    for (let i = n; i >= 0; i--) s.lineTo(pts[i][0], -pts[i][1]);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }); g.rotateX(Math.PI / 2);
    out.push(part(g, M(0, deckY + 0.1, 0), (c, x) => c.set(C.deck).multiplyScalar(Math.abs(((x + 20) * 2.2) % 1 - 0.5) < 0.04 ? 0.82 : 1)));   // (a darker seam every 0.45 m)
    for (const sg of [-1, 1]) {
      const p = []; for (let i = 1; i <= 26; i++) { const u = 0.02 + (i / 27) * 0.95, q = side(u); p.push(new THREE.Vector3(q.x, q.top - 0.55, sg * (q.w + 0.035))); }
      out.push(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 60, 0.07, 6), null, C.strake));
    }
  }
  // fenders on their lines, four a side; bitts at the bow and the stern, cleats amidships
  for (const sg of [-1, 1]) for (const u of [0.22, 0.38, 0.54, 0.68]) {
    const q = side(u), fz = sg * (q.w + 0.15);
    out.push(part(cached('f2112-fender', () => new THREE.CapsuleGeometry(0.14, 0.42, 4, 10)), M(q.x, q.top - 0.95, fz), C.fender));
    bar(out, [q.x, q.top - 0.62, fz], [q.x, q.top + 0.05, sg * (q.w - 0.05)], 0.025, C.rope);
  }
  const bitt = cached('f2112-bitt', () => { const g = new THREE.LatheGeometry([[0, 0], [0.1, 0], [0.085, 0.05], [0.07, 0.26], [0.11, 0.3], [0.11, 0.35], [0, 0.36]].map(([a, b]) => new THREE.Vector2(Math.max(1e-4, a), b)), 10); return g; });
  for (const [x, z] of [[4.9, 0.32], [4.9, -0.32], [-5.45, 1.25], [-5.45, -1.25], [-5.45, 0.6], [-5.45, -0.6]]) out.push(part(bitt, M(x, deckY + 0.1, z), C.iron));
  for (const sg of [-1, 1]) { box(out, 0.5, 0.06, 0.1, 1.6, deckY + 0.2, sg * 1.85, C.iron, 0, 0.02); for (const k of [-1, 1]) box(out, 0.07, 0.1, 0.08, 1.6 + k * 0.14, deckY + 0.13, sg * 1.85, C.iron, 0, 0.01); }
  // the cabin: plinth, walls, portholes, doors with their frames, the life rings; its roof overhanging
  {
    const cx = -1.6, cl = 5.2, ch = 2.0, cw = 3.0, x0 = cx - cl / 2, x1 = cx + cl / 2;
    box(out, cl + 0.06, 0.3, cw + 0.06, cx, deckY + 0.25, 0, C.plinth, 0, 0.02);
    box(out, cl, ch, cw, cx, deckY + 0.1 + ch / 2, 0, C.white, 0, 0.08);
    const ring = cached('f2112-port', () => new THREE.TorusGeometry(0.2, 0.05, 6, 16)), disc = cached('f2112-disc', () => new THREE.CircleGeometry(0.18, 14));
    for (const sg of [-1, 1]) {
      for (const px of [-3.55, -2.45, -1.35]) { out.push(part(ring, M(px, deckY + 1.25, sg * (cw / 2 + 0.01)), C.brass)); out.push(part(disc, M(px, deckY + 1.25, sg * (cw / 2 + 0.015), 0, sg > 0 ? 0 : Math.PI), C.porthole)); }
      // a side door (its frame proud of the wall, the leaf set in), and a life ring on its forward side
      const dx = -0.3, fz = sg * (cw / 2 + 0.03);
      box(out, 0.96, 1.78, 0.06, dx, deckY + 0.1 + 0.89, fz, C.frame, 0, 0.02);
      box(out, 0.78, 1.66, 0.06, dx, deckY + 0.1 + 0.83, fz + sg * 0.012, C.door, 0, 0.01);
      box(out, 0.06, 0.06, 0.05, dx + 0.27, deckY + 0.95, fz + sg * 0.05, C.brass, 0, 0.01);
      out.push(part(cached('f2112-ring', () => new THREE.TorusGeometry(0.28, 0.08, 8, 20)), M(0.55, deckY + 1.2, sg * (cw / 2 + 0.09), 0, sg > 0 ? 0 : Math.PI), (c, x, y, z) => { const a = Math.atan2(y - deckY - 1.2, x - 0.55); c.set(Math.floor(((a + Math.PI) / (Math.PI * 2)) * 8) % 2 ? C.ringRed : C.ringWhite); }));
    }
    // the aft door (to the stern deck) and two windows forward
    box(out, 0.06, 1.78, 0.96, x0 - 0.03, deckY + 0.1 + 0.89, 0, C.frame, 0, 0.02);
    box(out, 0.06, 1.66, 0.78, x0 - 0.042, deckY + 0.1 + 0.83, 0, C.door, 0, 0.01);
    for (const sz of [-0.75, 0.75]) { box(out, 0.06, 0.68, 0.92, x1 + 0.03, deckY + 1.25, sz, C.frame, 0, 0.02); box(out, 0.06, 0.54, 0.78, x1 + 0.042, deckY + 1.25, sz, C.glass, 0, 0.01); }
    // the roof: a slab overhanging 0.2 m all round, its edge a darker band
    box(out, cl + 0.4, 0.14, cw + 0.4, cx, deckY + 0.1 + ch + 0.07, 0, C.roof, 0, 0.03);
    box(out, cl + 0.44, 0.06, cw + 0.44, cx, deckY + 0.1 + ch + 0.01, 0, C.roofEdge, 0, 0.02);
  }
  // the wheelhouse on the cabin's roof: framed windows all round, its own roof overhanging, the mast lamp on it
  {
    const wx = -0.4, y0 = deckY + 2.24, wh = 1.5, ww = 2.4;
    box(out, ww, wh, ww, wx, y0 + wh / 2, 0, C.white, 0, 0.06);
    // the windows: forward one wide pane in three, each side two, aft one (a frame, the glass set in, the mullions)
    box(out, 0.06, 0.72, 2.12, wx + ww / 2 + 0.02, y0 + 0.95, 0, C.frame, 0, 0.02); box(out, 0.06, 0.6, 2.0, wx + ww / 2 + 0.035, y0 + 0.95, 0, C.glass, 0, 0.01);
    for (const mz of [-0.34, 0.34]) box(out, 0.06, 0.62, 0.06, wx + ww / 2 + 0.05, y0 + 0.95, mz, C.white, 0, 0.01);
    for (const sg of [-1, 1]) for (const mx of [-0.5, 0.5]) { box(out, 0.9, 0.62, 0.06, wx + mx, y0 + 0.95, sg * (ww / 2 + 0.02), C.frame, 0, 0.02); box(out, 0.78, 0.5, 0.06, wx + mx, y0 + 0.95, sg * (ww / 2 + 0.035), C.glass, 0, 0.01); }
    box(out, 0.06, 0.55, 1.0, wx - ww / 2 - 0.02, y0 + 0.95, 0, C.frame, 0, 0.02); box(out, 0.06, 0.43, 0.88, wx - ww / 2 - 0.035, y0 + 0.95, 0, C.glass, 0, 0.01);
    box(out, ww + 0.5, 0.1, ww + 0.5, wx, y0 + wh + 0.05, 0, C.red, 0, 0.03);   // (red and hipped, as the harbour's boats)
    box(out, ww + 0.54, 0.05, ww + 0.54, wx, y0 + wh + 0.0, 0, C.redEdge, 0, 0.02);
    out.push(part(cached('f2112-hip', () => new THREE.ConeGeometry(1, 1, 4, 1).rotateY(Math.PI / 4)), new THREE.Matrix4().compose(new THREE.Vector3(wx, y0 + wh + 0.1 + 0.25, 0), new THREE.Quaternion(), new THREE.Vector3((ww + 0.5) / Math.SQRT2, 0.5, (ww + 0.5) / Math.SQRT2)), C.red));
    out.push(part(cached('f2112-pole', () => new THREE.CylinderGeometry(0.04, 0.05, 1.1, 6)), M(wx - 0.6, y0 + wh + 0.65, 0), C.mast));
    out.push(part(cached('f2112-lamp', () => new THREE.SphereGeometry(0.12, 10, 7)), M(wx - 0.6, y0 + wh + 1.25, 0), C.lamp));
  }
  // the funnel: its stack, its band, a black cap; on the cabin's roof aft
  out.push(part(cached('f2112-funnel', () => new THREE.LatheGeometry([[0.56, 0], [0.56, 0.14], [0.47, 0.19], [0.47, 0.2], [0.48, 0.88], [0.48, 0.9], [0.49, 1.3], [0.49, 1.32], [0.5, 1.8], [0.5, 1.82], [0.57, 1.88], [0.57, 2.02], [0.44, 2.02], [0.42, 1.86]].map(([a, b]) => new THREE.Vector2(a, b)), 18)), M(-3.4, deckY + 2.2, 0),
    (c, x, y) => { const h = y - deckY - 2.2; c.set(h < 0.195 ? C.iron : h > 1.81 ? C.black : h > 0.89 && h < 1.31 ? C.funnelBand : C.funnel); }));
  // the bow: the hatch (its pale lid), the foremast with its yard and lamp
  box(out, 1.4, 0.35, 1.4, 2.6, deckY + 0.27, 0, C.hatch, 0, 0.05);
  box(out, 1.5, 0.08, 1.5, 2.6, deckY + 0.48, 0, C.hatchTop, 0, 0.03);
  out.push(part(cached('f2112-mast', () => new THREE.CylinderGeometry(0.06, 0.09, 3.2, 8)), M(4.4, deckY + 1.7, 0), C.mast));
  bar(out, [4.4, deckY + 2.7, -0.7], [4.4, deckY + 2.7, 0.7], 0.05, C.yard);
  out.push(part(cached('f2112-lamp2', () => new THREE.SphereGeometry(0.14, 10, 7)), M(4.4, deckY + 3.38, 0), C.lamp));
  // the rails round the deck: posts, a top rail, a middle one; the gangway's gap starboard (x −0.3 … 1.3)
  for (const sg of [-1, 1]) {
    const runs = sg > 0 ? [[0.04, 0.455], [0.585, 0.94]] : [[0.04, 0.94]];
    for (const [ua, ub] of runs) {
      const top = [], mid = [], n = Math.max(2, Math.round((ub - ua) * 26));
      for (let i = 0; i <= n; i++) {
        const u = ua + ((ub - ua) * i) / n, q = side(u), pz = sg * (q.w - 0.16), py = q.top - 0.22 + 0.1;
        top.push(new THREE.Vector3(q.x, py + 0.95, pz)); mid.push(new THREE.Vector3(q.x, py + 0.5, pz));
        if (i % 2 === 0 || i === n) out.push(part(cached('f2112-post', () => new THREE.CylinderGeometry(0.03, 0.03, 0.95, 5).translate(0, 0.475, 0)), M(q.x, py, pz), C.frame));
      }
      out.push(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(top), n * 2, 0.04, 5), null, C.topRail));
      out.push(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(mid), n * 2, 0.025, 5), null, C.frame));
    }
  }
  // a life ring on the stern rail
  out.push(part(cached('f2112-ring', () => new THREE.TorusGeometry(0.28, 0.08, 8, 20)), M(side(0.04).x - 0.02, deckY + 0.75, 0, 0, Math.PI / 2), (c, x, y, z) => { const a = Math.atan2(y - deckY - 0.75, z); c.set(Math.floor(((a + Math.PI) / (Math.PI * 2)) * 8) % 2 ? C.ringRed : C.ringWhite); }));
  // (VEHICLES-2212: the name boards' own wood, round the cabin's roof under the wheelhouse's windows)
  if (PUBLIC) for (const { x, y, z, ry, w, h } of BOARDS) box(out, w, h, 0.07, x, y, z, C.plinth, ry, 0.015);
  return merge(out);
}
// VEHICLES-2212: CITADEL FERRY, a board along each side of the cabin's roof and one across each end of it, read from the
// quay, from the stop astern of her at Desert Island, and as she comes in. Their faces: one quad each, facing out
const BOARDS = [[-1.6, 1.62, 0, 4.7, 0.58], [-1.6, -1.62, Math.PI, 4.7, 0.58], [1.08, 0, Math.PI / 2, 2.9, 0.52], [-4.28, 0, -Math.PI / 2, 2.9, 0.52]].map(([x, z, ry, w, h]) => ({ x, y: deckY + 2.27 + h / 2, z, ry, w, h }));
let board = null;
function nameBoards() {
  if (board) return board;
  const S = nameSign([{ w: 4.7, h: 0.58, text: 'CITADEL FERRY' }, { w: 2.9, h: 0.52, text: 'CITADEL FERRY' }], { bg: '#24406a', ink: '#f7f2e4', rule: '#f1ebdc' });
  return (board = { mat: S.mat, geo: signFaces(BOARDS.map(({ x, y, z, ry, w, h }) => ({ w, h, uv: S.uv[w > 4 ? 0 : 1], m: M(x, y, z, 0, ry).multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.05)) }))) });
}
// the emblems on the bow, both sides (one quad each, facing out)
function buildEmblems() {
  const q = side(0.79), out = [];
  for (const sg of [-1, 1]) { const g = new THREE.PlaneGeometry(0.95, 0.95); g.applyMatrix4(M(3.6, H0 - 0.95, sg * (q.w + 0.06), 0, sg > 0 ? 0.32 : Math.PI - 0.32)); out.push(g); }
  const P = [], N = [], U = [];
  for (const g of out) { const ng = g.toNonIndexed(); P.push(...ng.attributes.position.array); N.push(...ng.attributes.normal.array); U.push(...ng.attributes.uv.array); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  return g;
}

export function ferry2112(parent) {
  const body = new THREE.Mesh(cached('ferry2112-body', buildBody), VC());
  body.name = 'ferry2112'; body.castShadow = true; body.receiveShadow = true; body.userData.keep = true; parent.add(body);   // (keep: not folded into an island's merge, so every berth draws the one geometry)
  const emblem = new THREE.Mesh(cached('ferry2112-emblem', buildEmblems), FERRYTICKET ? lineEmblemMat() : emblemMaterial());
  emblem.name = 'ferry2112-emblem'; emblem.castShadow = false; emblem.userData.keep = true; parent.add(emblem);
  if (PUBLIC) { const { geo, mat } = nameBoards(), b = new THREE.Mesh(geo, mat); b.name = 'ferry2112-board'; b.castShadow = false; b.receiveShadow = true; b.userData.keep = true; parent.add(b); }
  return { body, emblem };
}
// a moored ferry in an island's old ferry group (desert.js, principal68.js: the group at the sea − 0.5 m, the old hull's
// keel at its 0): the model's waterline at the sea, `off` m across (its +z) to keep its fenders off the quay's face
export function mooredFerry2112(group, off = 0) {
  const m = new THREE.Group(); m.name = 'ferry2112-moored'; m.position.set(0, 0.5, off); group.add(m);
  ferry2112(m);
  return m;
}
