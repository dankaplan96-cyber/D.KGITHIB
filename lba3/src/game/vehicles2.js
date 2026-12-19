// VEHICLES-2 (P191 stage 2, the user 29.11; docs/lba-maturity/VEHICLES2-191.md, the plan VEHICLES-191.md 3.3 and 3.6):
// two lines on fixed stops, on the town cart's pattern (towncart.js, CART-191.md): a stop with a sign, E there lists the
// line's other open stops, the ride a short film around the scene change (travelfilm.js modes 'yacht' and 'boat', hold
// to skip), and travel.js travelTo moves him to the stop's landing and saves there.
//   Hesk's yacht line (Desert Island): Kesh (his berth, the YACHT STOP board), the buried hall (outside its door) and the
//     test stand (outside the post's gate). The craft is Hesk's own sand-yacht (desert.js R.yacht), at the helm Hesk.
//   Doran's boat (Citadel): the harbour (the leg of the pier beside her slip) and a small wooden stage in the cove under
//     the lighthouse's headland. The craft is Doran's fishing boat (island.js W.fishingBoat), at the helm Doran.
// The ways are skyferry.js smoothRoute's (makeRoute's way of laying a route: the berth's leg on its heading, the heading
// smoothed between): in to a stop, ending on its stand, and out of it. A craft's home berth is where it is parked: there
// its owner steps off with Twinsen; anywhere else it goes on home, its owner aboard (travelfilm.js).
// Every stop is on ground he can walk to whenever its line runs, and none is past a gate (VEHICLES-191.md section 5):
//   kesh     the sand west of the yacht's berth, on the village's side (the board's read and Hesk's talk keep their own spots)
//   hall     the sand before the buried hall's door, east of it: the door (dug out or not) and its way in stay the gate
//   stand    the sand before the post's gate, west of the test stand: outside the fence, never inside it
//   harbour  the pier's leg, by the boat's slip (the slip's quay side is railed)
//   light    the stage in the cove east of the lighthouse's headland: its north shore is a cliff; the cove's sand joins the
//            path to the lighthouse
// When the lines run: story/vehicles2.js.
//
// The switch: ?vehicles2=old turns both lines off (nothing of them is built: no sign, no stage, no collider, no prompt,
// no map label; the yacht is left where chapter 4 parked it). On by default.
//
// Draw calls: the yacht stops' two posts are built with Desert Island (its lazy group) and merged per material; the
// boat's stage, its two posts and the bollard are one group on Citadel merged per material (mergeStatic).
//
// CONTRACT
//   VEH2                         the switch (read once, at load)
//   YACHT_STOPS, BOAT_STOPS      [{ id, name, sign, at {x, z}, r, landing {x, z, a}, stand [x, z], in: [[x, z]…],
//                                   out: [[x, z]…], post {x, z} | null, home }]   (yacht: Desert-local metres; boat: world)
//   routeOf(pts)                 smoothRoute of a way, held on its first and last legs' headings
//   buildYachtStops({ group, col, H })   the hall's and the stand's posts (desert.js, in the area's build)
//   buildBoatStage(game)         the stage, its posts and colliders (once; nothing without the switch)
import * as THREE from 'three';
import { MAT, canvasTex } from './props.js';
import { mergeStatic } from '../engine/merge.js';
import { smoothRoute } from './skyferry.js';
import { signCol } from './signcol.js';   // (WORLD-SENSE P229: the stops' plates)
import { STAND_STOP } from './desert1812/extras.js';   // (DESERT-1812 D3: the stand's stop moves with the post; ?desert1812=old)

const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('vehicles2') || ''; } catch { return ''; } })();
export const VEH2 = Q !== 'old';
// BOAT-BYE (the owner, 14.12: Doran's boat could be called from the lighthouse while he stood in the harbour, and it
// does nothing for the story later: "if not, bye"): Doran's boat line is gone; its stage in the lighthouse cove stays as
// a plain jetty, without the two BOAT STOP posts. Hesk's yacht line is untouched. `?doranboat=old`: as before.
export const BOATBYE = VEH2 && !(() => { try { return /[?&]doranboat=old\b/.test(globalThis.location?.search || ''); } catch { return false; } })();

const PI = Math.PI;
// (an object's rotation.y with its bow on +x, along a leg: the yacht's and the boat's, desert.js placeAt)
export const rotOf = (a, b) => -Math.atan2(b[1] - a[1], b[0] - a[0]);
export const routeOf = (pts) => smoothRoute(pts, rotOf(pts[0], pts[1]), rotOf(pts[pts.length - 2], pts[pts.length - 1]));

// ---------------------------------------------------------------- Hesk's yacht line (Desert-local metres)
// (a: an actor's facing, atan2(dx, dz). The yacht's berth at Kesh is desert.js YACHT (−24, 11), parked on the heading of
//  keshlife.js YACHT_ROUTES.toVillage's last leg: its way in ends on that leg. The ways keep 2.4 m from Hesk's poles,
//  keshlife.js POLE_CLEAR: they are not in YACHT_ROUTES, whose lines place the poles and the island's scatter)
export const YACHT_STOPS = [
  { id: 'kesh', name: 'yl_kesh', sign: null, home: true,
    stand: [-24, 11], in: [[6, 11], [-4, 10], [-20, 9], [-24, 11]],
    out: [[-24, 11], [-26.4, 12.2], [-28.6, 10.6], [-28.4, 8.2], [-25.8, 7.2], [-20.5, 7.6], [-12, 9], [-4, 10]],
    landing: { x: -24.8, z: 9.4, a: -2.678 }, post: null },
  { id: 'hall', name: 'yl_hall', sign: 'BURIED HALL',
    stand: [15, 56.4], in: [[0.5, 22], [2.8, 33], [4.0, 43], [5.5, 50.5], [9.0, 55.6], [15, 56.4]],
    out: [[15, 56.4], [19.5, 57.0], [22.0, 53.5], [22.5, 46], [21, 40], [17, 33], [10, 24], [2, 14]],
    landing: { x: 14.6, z: 54.0, a: -2.316 }, post: { x: 17.2, z: 53.3 } },
  { id: 'stand', name: 'yl_stand', sign: 'TEST STAND',
    stand: [...STAND_STOP.stand], in: STAND_STOP.in.map((p) => [...p]), out: STAND_STOP.out.map((p) => [...p]),
    landing: { ...STAND_STOP.landing }, post: { ...STAND_STOP.post } },
];
// ---------------------------------------------------------------- Doran's boat (world metres)
// The harbour's stand is the parked boat itself (island.js: in the slip between the pier's leg and the quay, her bow
// north), read when the line is first used; its ways are laid then (story/vehicles2.js). The stage: a plank deck 1.6 m
// wide from the cove's sand 6.4 m out into the water, the boat alongside its east face, her bow to the beach.
export const STAGE = { x: -86.5, z0: 84.4, z1: 90.8, hw: 0.8, top: 0.55 };
export const BOAT_STOPS = [
  { id: 'harbour', name: 'bt_harbour', sign: 'HARBOUR', home: true,
    landing: { x: -125.0, z: 52.75, a: -PI / 2 }, post: { x: -126.5, z: 53.95 },
    // (Doran steps off onto the leg's tip beside Twinsen and stands there by his boat; he is back at his own place by the
    //  pier's foot once neither spot is in view: the leg is crowded with the cargo lift's crates, no way for him to walk
    //  back round them, and the slip's quay side is railed)
    crewOff: { x: -126.2, z: 52.9, a: PI / 2, unseen: true } },
  { id: 'light', name: 'bt_light', sign: 'LIGHTHOUSE', home: false,
    stand: [-84.55, 86.0], landing: { x: -86.5, z: 86.0, a: -PI / 2 }, post: { x: -87.75, z: 90.5 } },
];
// the boat's ways, from the parked boat's place (bx, bz) in the slip: she backs out south, crosses the bay below the
// headland and comes in to the stage's east face; and back
export function boatWays(bx, bz) {
  const toLight = [[bx, bz], [bx + 0.03, bz + 5.8], [-118, 65], [-108, 72.5], [-96, 78.3], [-89, 80.2], [-84.55, 81.4], [-84.55, 86.0]];
  const toHarbour = [[-84.55, 86.0], [-84.55, 80.6], [-90, 78.3], [-102, 74.6], [-114, 67.6], [-120.4, 61.6], [bx + 0.03, bz + 5.6], [bx, bz]];
  return { toLight, toHarbour };
}

for (const s of [...YACHT_STOPS, ...BOAT_STOPS]) { s.at ??= { x: s.landing.x, z: s.landing.z }; s.r ??= 2.2; }

// ---------------------------------------------------------------- the signs
// one canvas, a plate a row: YACHT STOP · … in Hesk's board's colours (keshlife.js: teal and cream), BOAT STOP · … in the
// harbour's (Doran's boat's blue band)
const PLATES = [...YACHT_STOPS.filter((s) => s.sign).map((s) => ['YACHT STOP · ' + s.sign, '#2f6a7a', '#f2e6c8']),
  ...BOAT_STOPS.map((s) => ['BOAT STOP · ' + s.sign, '#2a6aa8', '#f2ece0'])];
const PW = 512, PH = 128;
let ATLAS = null;
const atlas = () => (ATLAS ??= canvasTex(PW, PH * PLATES.length, (x) => {
  PLATES.forEach(([txt, band, bg], i) => {
    const y0 = i * PH;
    x.fillStyle = bg; x.fillRect(0, y0, PW, PH); x.strokeStyle = '#2a1a10'; x.lineWidth = 5; x.strokeRect(6, y0 + 6, PW - 12, PH - 12);
    x.fillStyle = '#2a1a10'; x.textAlign = 'center'; x.textBaseline = 'middle';
    let f = 50; do { x.font = `bold ${f}px sans-serif`; f -= 2; } while (x.measureText(txt).width > PW - 40 && f > 22);
    x.fillText(txt, PW / 2, y0 + PH / 2 + 2);
    x.fillStyle = band; x.fillRect(12, y0 + PH - 22, PW - 24, 8);
  });
}));
function plate(txt, w, h) {
  const i = PLATES.findIndex((p) => p[0] === txt), g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv, n = PLATES.length;
  for (let k = 0; k < uv.count; k++) uv.setY(k, 1 - (i + 1 - uv.getY(k)) / n);
  return g;
}
let RAG = null;   // (the rag's cloth: Hesk's poles' orange, both sides)
// a wooden post with the plate on both faces, turned to face `to`; with a rag at its top as Hesk's flag poles have
// (keshlife.js: the rags stream downwind, east)
function signPost(root, gy, x, z, to, txt, rag) {
  const wood = MAT.wood('dark'), signM = MAT.map(atlas(), 0.8), out = [];
  const put = (geo, m, px, py, pz, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); o.rotation.y = ry; o.castShadow = true; o.receiveShadow = true; root.add(o); out.push(o); return o; };
  const y = gy(x, z), ry = Math.atan2(to.x - x, to.z - z), fx = Math.sin(ry), fz = Math.cos(ry);
  put(new THREE.CylinderGeometry(0.045, 0.055, rag ? 2.7 : 2.2, 6), wood, x, y + (rag ? 1.35 : 1.1), z);
  put(plate(txt, 1.04, 0.26), signM, x + fx * 0.06, y + 1.75, z + fz * 0.06, ry);
  put(plate(txt, 1.04, 0.26), signM, x - fx * 0.06, y + 1.75, z - fz * 0.06, ry + PI);
  put(new THREE.BoxGeometry(1.1, 0.3, 0.06), wood, x, y + 1.75, z, ry);   // (the plate's board)
  if (rag) {
    const g = new THREE.PlaneGeometry(0.8, 0.36, 3, 1); g.translate(0.4, 0, 0);
    const p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getX(k) * 4) * 0.06);
    g.computeVertexNormals();
    put(g, (RAG ??= new THREE.MeshStandardMaterial({ color: '#d84a2a', side: THREE.DoubleSide, roughness: 0.85 })), x, y + 2.5, z, 0);
  }
  return out;
}

// the yacht's two new stops' posts (the hall's, the stand's), in Desert Island's own build: col and H in its local metres
export function buildYachtStops({ group, col, H }) {
  if (!VEH2) return null;
  const root = new THREE.Group(); root.name = 'yachtStops'; group.add(root);
  for (const s of YACHT_STOPS) {
    if (!s.post || !s.sign) continue;
    signPost(root, (x, z) => H(x, z), s.post.x, s.post.z, s.landing, 'YACHT STOP · ' + s.sign, true);
    col({ type: 'cyl', x: s.post.x, z: s.post.z, r: 0.09, top: H(s.post.x, s.post.z) + 2.7, noStand: true, seeThrough: true, camR: -0.3 });
    signCol(col, s.post.x, s.post.z, 0.56, 0.06, Math.atan2(s.landing.x - s.post.x, s.landing.z - s.post.z), H(s.post.x, s.post.z) + 1.92, { bottom: H(s.post.x, s.post.z) + 1.55 });   // (WORLD-SENSE P229: the 1.1 m plate at his head)
  }
  mergeStatic(root);
  return root;
}

// the boat's stage in the cove, and the two stops' posts (Citadel: once)
export function buildBoatStage(game) {
  const W = game.world, PHY = game.physics;
  if (!VEH2 || W.boatStage) return W.boatStage || null;
  const root = new THREE.Group(); root.name = 'boatStage'; W.root.add(root);
  const S = STAGE, len = S.z1 - S.z0, cz = (S.z0 + S.z1) / 2;
  const deck = MAT.planks('honey'), wood = MAT.wood('dark'), iron = MAT.iron();
  const put = (geo, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = true; o.receiveShadow = true; root.add(o); return o; };
  // the deck (planks across it), its two stringers, the piles down into the water and the sand
  put(new THREE.BoxGeometry(S.hw * 2, 0.1, len), deck, S.x, S.top - 0.05, cz);
  for (const sx of [-1, 1]) put(new THREE.BoxGeometry(0.12, 0.16, len), wood, S.x + sx * (S.hw - 0.08), S.top - 0.18, cz);
  for (let k = 0; k <= 3; k++) {
    const z = S.z0 + 0.25 + k * (len - 0.5) / 3;
    for (const sx of [-1, 1]) { const x = S.x + sx * (S.hw - 0.05), gy = Math.min(PHY.groundAt(x, z), -0.4); const h = S.top - 0.1 - (gy - 0.6); put(new THREE.CylinderGeometry(0.09, 0.1, h, 7), wood, x, S.top - 0.1 - h / 2, z); }
  }
  // a bollard at its water end, on the boat's side
  put(new THREE.CylinderGeometry(0.11, 0.13, 0.34, 8), iron, S.x + S.hw - 0.25, S.top + 0.17, S.z0 + 0.45);
  put(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 8), iron, S.x + S.hw - 0.25, S.top + 0.36, S.z0 + 0.45);
  // its walkable top (as the pier's deck: a box he stands on over the water), the bollard solid
  PHY.add({ type: 'box', x: S.x, z: cz, hw: S.hw, hd: len / 2, rot: 0, top: S.top, seeThrough: true });
  PHY.add({ type: 'cyl', x: S.x + S.hw - 0.25, z: S.z0 + 0.45, r: 0.16, top: S.top + 0.4, noStand: true, seeThrough: true });
  // the two stops' posts: the stage's, at its land end; the harbour's, on the pier's leg by the slip
  const gy = (x, z) => PHY.groundAt(x, z, 4);
  for (const s of BOATBYE ? [] : BOAT_STOPS) {
    signPost(root, gy, s.post.x, s.post.z, s.landing, 'BOAT STOP · ' + s.sign, false);
    PHY.add({ type: 'cyl', x: s.post.x, z: s.post.z, r: 0.09, top: gy(s.post.x, s.post.z) + 2.2, noStand: true, seeThrough: true });
    signCol((c) => PHY.add(c), s.post.x, s.post.z, 0.56, 0.06, Math.atan2(s.landing.x - s.post.x, s.landing.z - s.post.z), gy(s.post.x, s.post.z) + 1.92, { bottom: gy(s.post.x, s.post.z) + 1.55 });   // (WORLD-SENSE P229: the 1.1 m plate at his head)
  }
  W.clearSmallUnder?.(root);   // (no grass tuft through the stage's piles or a post)
  mergeStatic(root, { cell: 48 });
  return (W.boatStage = { root });
}
