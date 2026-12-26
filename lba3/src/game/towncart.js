// TOWN-CART (P191, V1 stage 1; docs/lba-maturity/VEHICLES-191.md section 3.2, CART-191.md): the Project's town cart on
// Citadel, on fixed stops. The cart is chapter 8's list cart (lanegate.js: the Project's teal motor wagon), running
// earlier as the Project's public cart for the town: in chapter 2 it carries anyone, once the water is back. A stop is a
// sign (CART STOP · …) and a bench; E there opens the list of the other stops; the ride is a short film around the
// scene change (travelfilm.js, mode 'cart': the cart pulling away with Twinsen aboard and a Project driver on the
// driver's bench, the cart pulling up at the other stop, he steps off; hold to skip), and Citadel's branch of
// travel.js travelTo moves him and saves there.
// Ours (LBA2 has no such service). Five stops, each on ground he can already walk to whenever the service runs:
//   harbour   the harbour yard, east of the ferry board and the customs booth, on its south edge over the water
//   plaza     the town square (citadel-layout.js PLAZA: the well's square, not the fenced garden by the lane's road),
//             on the street down its west side
//   lane      the lane's cart landing by Twinsen's house (lanegate.js: its bench and CART STOP · LANE sign already stand)
//   bridge    the street past the spaceport's ticket kiosk, by the footbridge
//   station   the square's north side at the foot of the plateau's stair: a wheeled cart cannot climb to the station's
//             gate (the plateau is reached by stairs only), so the stop is where the stair starts
// The cart's ways out: the harbour's east along the yard; the square's on up its west side; the lane's chapter 8's turn
// (backed up with its tail swung west, then up the road: lanegate.js PATHS back and leave); the bridge's up the street
// to the square; at the stair it backs away (a dead end).
// The paths are the cart's in the films only (in: its way into the stop, ending at its stand; out: its way off, legs
// that may reverse). Nobody collides with it: it exists only while a film plays.
//
// The switch: ?cart191=old turns the service off (nothing of it is built: no mesh, no collider, no prompt, no map
// label). On by default (the user, P191 step 1).
//
// When it runs (story/towncart.js open): Citadel outdoors, the town's own state 1 (walkers.js stageNow: chapter 2 once
// the water is back, and every later chapter but the evacuation), Twinsen himself (not Zoé's segments). Closed in
// chapter 1, before the water, in Zoé's parts and in chapter 8, where the same cart is the Project's list cart and the
// chapter keeps its walking. No save field: the stops are open by the story's own state.
//
// Draw calls: the four new stops' signs and benches are one group merged per material and per 24 m cell (mergeStatic):
// about three a stop, drawn only where in view.
//
// CONTRACT
//   CART191                      the switch (read once, at load)
//   CART_STOPS                   [{ id, name, sign, at {x, z}, r, landing {x, z, a}, stand {x, z, a}, in: [[x, z]…],
//                                   out: [{ path: [[x, z]…], rev }], bench {x, z, ry} | null, post {x, z, ry} | null }]
//   buildCartStops(game)         the signs, benches and their colliders (once; nothing without the switch)
import * as THREE from 'three';
import { MAT, rbox, canvasTex } from './props.js';
import { mergeStatic } from '../engine/merge.js';
import { LANE } from './lanegate.js';
import { signCol } from './signcol.js';   // (WORLD-SENSE P229: the stops' plates)
import { SIGNS613 } from './signs613.js';   // (SIGNS-613: the harbour stop's plate is an arm of the quay's finger post)
import { geo613, mat613, K138 } from './props613.js';   // (PROPS-138B: ORDER-138's cart-stop bench and post; ?props138b=old: the code-built ones)

const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('cart191') || ''; } catch { return ''; } })();
export const CART191 = Q !== 'old';

const PI = Math.PI, E = PI / 2, W_ = -PI / 2;
const LS = LANE.STOP, LP = LANE.PATHS, LL = LANE.LANDING;
// (world metres; a: an actor's facing, atan2(dx, dz): 0 south (+z), π/2 east, π north, −π/2 west)
export const CART_STOPS = [
  { id: 'harbour', name: 'tc_harbour', sign: 'HARBOUR',
    stand: { x: -99.0, z: 38.8, a: E }, in: [[-105.3, 38.8], [-99.0, 38.8]], out: [{ path: [[-99.0, 38.8], [-84.0, 38.9], [-80.0, 38.7]] }],
    landing: { x: -99.6, z: 41.2, a: 0 }, bench: { x: -102.0, z: 42.2, ry: E }, post: { x: -100.75, z: 42.3, ry: 0 } },
  { id: 'plaza', name: 'tc_plaza', sign: 'PLAZA',
    stand: { x: -58.75, z: 6.0, a: PI }, in: [[-58.7, 19.0], [-58.75, 6.0]], out: [{ path: [[-58.75, 6.0], [-58.7, 0.0], [-56.6, -3.4], [-54.2, -7.5], [-53.6, -13.0], [-50.5, -15.95], [-45.0, -15.95]] }],
    landing: { x: -56.6, z: 3.4, a: E }, bench: { x: -55.0, z: 6.4, ry: 0 }, post: { x: -56.5, z: 1.4, ry: E } },
  { id: 'lane', name: 'tc_lane', sign: null,
    stand: { x: LS.x, z: LS.z, a: 0 }, in: LP.come, out: [{ path: LP.back, rev: true }, { path: [...LP.leave, [-45.7, 31.3], [-52.0, 31.3]] }],
    landing: { x: -47.35, z: 62.9, a: W_ }, at: { x: LL.x + 0.4, z: LL.z }, bench: null, post: null },
  { id: 'bridge', name: 'tc_bridge', sign: 'BRIDGE',
    stand: { x: -38.3, z: 31.65, a: E }, in: [[-49.5, 31.65], [-38.3, 31.65]], out: [{ path: [[-38.3, 31.65], [-36.4, 31.5], [-35.05, 29.6], [-35.1, 12.5]] }],
    landing: { x: -37.8, z: 33.5, a: 0.8 }, bench: { x: -40.3, z: 35.2, ry: E }, post: { x: -38.7, z: 34.0, ry: 0 } },
  { id: 'station', name: 'tc_station', sign: 'STATION',
    stand: { x: -44.5, z: -15.95, a: E }, in: [[-53.5, -3.0], [-53.6, -13.0], [-50.5, -15.95], [-44.5, -15.95]], out: [{ path: [[-44.5, -15.95], [-52.5, -15.9]], rev: true }],
    landing: { x: -43.4, z: -18.0, a: E }, bench: { x: -47.6, z: -19.2, ry: E }, post: { x: -41.9, z: -18.9, ry: 0 } },
];
for (const s of CART_STOPS) { s.at ??= { x: s.landing.x, z: s.landing.z }; s.r ??= 2.6; }

// the signs' plates: one canvas, one plate a row (CART STOP · <name>, the lane landing's sign, lanegate.js, in its colours)
const SIGNS = CART_STOPS.filter((s) => s.sign).map((s) => s.sign);
const PW = 512, PH = 128;
let ATLAS = null;
const atlas = () => (ATLAS ??= canvasTex(PW, PH * SIGNS.length, (x) => {
  SIGNS.forEach((name, i) => {
    const y0 = i * PH, txt = 'CART STOP · ' + name;
    x.fillStyle = '#e8dcc0'; x.fillRect(0, y0, PW, PH); x.strokeStyle = '#2a1a10'; x.lineWidth = 5; x.strokeRect(6, y0 + 6, PW - 12, PH - 12);
    x.fillStyle = '#2a1a10'; x.textAlign = 'center'; x.textBaseline = 'middle';
    let f = 52; do { x.font = `bold ${f}px sans-serif`; f -= 2; } while (x.measureText(txt).width > PW - 40 && f > 24);
    x.fillText(txt, PW / 2, y0 + PH / 2 + 2);
    // (the Project's teal band along the plate's foot: the cart's own colour)
    x.fillStyle = '#2f6f74'; x.fillRect(12, y0 + PH - 22, PW - 24, 8);
  });
}));
function plate(i, w, h) {
  const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv, n = SIGNS.length;
  for (let k = 0; k < uv.count; k++) uv.setY(k, 1 - (i + 1 - uv.getY(k)) / n);
  return g;
}

export function buildCartStops(game) {
  const W = game.world, PHY = game.physics;
  if (!CART191 || W.cartStops) return W.cartStops || null;
  const root = new THREE.Group(); root.name = 'cartStops'; W.root.add(root);
  const stone = MAT.stone('sand', 1.4), iron = MAT.iron(), signM = MAT.map(atlas(), 0.8);
  const gy = (x, z) => PHY.groundAt(x, z);
  const put = (geo, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = true; o.receiveShadow = true; root.add(o); return o; };
  let si = 0;
  for (const s of CART_STOPS) {
    if (s.bench) {
      // a stone seat on two iron legs, as the lane landing's (its long side along the bench's local z)
      const { x, z, ry } = s.bench, c = Math.cos(ry), sn = Math.sin(ry);
      const y = Math.max(gy(x, z), gy(x + sn * 0.9, z + c * 0.9), gy(x - sn * 0.9, z - c * 0.9));
      // (PROPS-138B: ORDER-138's stone seat with a bevelled edge on two scrolled iron legs; its length along its own x: a
      //  quarter turn puts it along the old seat's)
      const kb = geo613(K138.citadel, 'cartBench');
      if (kb) put(kb, mat613(), x, y, z, ry + PI / 2);
      else {
      put(rbox(0.38, 0.06, 1.9, 0.02), stone, x, y + 0.45, z, ry);
      for (const d of [-0.75, 0.75]) put(new THREE.BoxGeometry(0.3, 0.45, 0.06), iron, x + sn * d, y + 0.22, z + c * d, ry);
      }
      PHY.add({ type: 'box', x, z, hw: 0.2, hd: 0.95, rot: ry, top: y + 0.5, noStand: true, block: true });   // (block, as the town's benches)
    }
    // (SIGNS-613: the harbour's plate post stood 4.9 m from the quay's PIER · SQUARE · SPACEPORT finger post: that post
    //  carries a CART STOP arm pointing here, citydress.js; no plate post, no colliders. ?signs613=old: as before)
    if (s.post && s.sign && !(SIGNS613 && s.id === 'harbour')) {
      // an iron post with the plate on both faces
      const { x, z, ry } = s.post, y = gy(x, z), i = SIGNS.indexOf(s.sign);
      const fx = Math.sin(ry), fz = Math.cos(ry);
      // (PROPS-138B: ORDER-138's post on a foot, a frame for the plate and a finial; the painted plates are the game's, at the
      //  piece's `board` spot (1.92 m), one on each face of the frame's back board. Its solid to the finial, the plate's
      //  thin collider round the frame)
      const kp = geo613(K138.citadel, 'cartPost');
      if (kp) {
        put(kp, mat613(), x, y, z, ry);
        put(plate(i, 0.96, 0.24), signM, x + fx * 0.04, y + 1.92, z + fz * 0.04, ry);
        put(plate(i, 0.96, 0.24), signM, x - fx * 0.04, y + 1.92, z - fz * 0.04, ry + PI);
        PHY.add({ type: 'cyl', x, z, r: 0.08, top: y + 2.44, noStand: true, seeThrough: true, p138: true });
        signCol((c) => PHY.add(c), x, z, 0.52, 0.06, ry, y + 2.06, { bottom: y + 1.78 });
        si++;
        continue;
      }
      put(new THREE.CylinderGeometry(0.04, 0.05, 2.2, 6), iron, x, y + 1.0, z);
      put(plate(i, 0.96, 0.24), signM, x + fx * 0.05, y + 1.84, z + fz * 0.05, ry);
      put(plate(i, 0.96, 0.24), signM, x - fx * 0.05, y + 1.84, z - fz * 0.05, ry + PI);
      put(new THREE.BoxGeometry(1.0, 0.04, 0.06), iron, x, y + 1.98, z, ry);   // (the plate's iron cap)
      PHY.add({ type: 'cyl', x, z, r: 0.08, top: y + 2.0, noStand: true, seeThrough: true });
      signCol((c) => PHY.add(c), x, z, 0.5, 0.06, ry, y + 2.0, { bottom: y + 1.67 });   // (WORLD-SENSE P229: the 1 m plate at his head)
      si++;
    }
  }
  void si;
  W.clearSmallUnder?.(root);   // (no grass tuft through a bench's foot or the post)
  mergeStatic(root, { cell: 24 });
  return (W.cartStops = { root, stops: CART_STOPS });
}
