// Desert Island: the original's old places (WORLD-80 step 3, docs/WORLD_SIMILARITY.md "Desert Island"). Where the
// original island has a building, a figure or a door we had not built, built here in Kesh's adobe and the island's
// stone from the original's numbers only (tools/worldscore/ref/desert.json turned into our frame: desert.js
// DESERT_FIT): their places, footprints and heights; nothing of the original's graphics.
//
//   - The School of Magic (the user's decision, 26.10.2026): the "high façade" (body 43: 6.7 × 3.3 m, 8.6 m tall) is a
//     giant grey stone mask set in a rock wall, deep brows, glowing orange-red eyes, the School's door carved in its
//     chin; beside it the great hall (body 48: 10.2 × 7.0 m, 6.7 m tall) stands in the sunken pool the original has
//     there, a squat stone block with a crenellated roof and a Moorish arched doorway (blue tiled surround, orange
//     edge) opening onto the pool's rim walk; a paved plaza below the mask with a palm, low tiled walls and a wooden
//     signpost; the white blocks (bodies 46) and the fallen cubes (45) on the mask's terrace, horned stone pillars
//     (body 32 and two of ours), a water channel at the mask's foot with an arched stone bridge in front of the door.
//   - Around Kesh: the big house S40 with its stoop, garden wall, palm and pillar; the tall building at S28 (a tower in
//     its hollow under the ridge); two 5.2 m standing figures on the knolls west of the village.
//   - North of the research post: the twin 5.2 m pillars, the old corral's post-and-rail fences on the original's
//     lines (bodies 78), its gate, troughs, water tank and lean-to.
//   - The gateway over the track to the dig (body 64: two posts under a 9 m lintel).
//   DECLUTTER (the user, 3.11.2026): six of the nine shut doors are cut with their buildings (the house of body 49, the
//   walled compound S24 with its two houses and gate, the hut S113, the islet's door with its figure and pillar). The
//   three kept have a use (story/purposes.js): S40 is Bashir's home in Kesh, S28 the dig crew's bunkhouse, the great
//   hall the School's dormitory.
// Every door that leads nowhere is shut: R.shutDoors (the base interactions answer "Locked.", story/prologue.js).
// Every building is registered (worldfit.js fitAdd) and every figure kept as a spot, so tools/worldscore.mjs can
// match them to the original's landmarks (tools/worldscore/landmarks.json). All geometry goes into the island's one
// draw batch per material (desert.js B), so the island's draw calls grow only by the few new materials.
import * as THREE from 'three';
import { crystalGem, linkedCore, asShell } from './crystallook.js';
import { tm, pm, ctex, bbox, cyl, lathe, tube, cached, frame, scaleUV, TILE } from './kit.js';
import { fitAdd } from './worldfit.js';
import { roomOcc, occCollider } from './roomocc.js';
import { D73, HACIENDA } from './desert73.js';   // (DESERT-73, ?desert73=new: the Hacienda)
import { E613, EB } from './esmer202.js';   // (ESMER-613, ?esmer613=old: the yard's south wall whole)
import { rng, smoothstep } from '../engine/math.js';
import { SWEEP318, alt, FACE, parapetWalls } from '../engine/sweep318.js';
import { WEDGE613 } from './wedge613.js';   // (WEDGE-613: the bar's crates against its north wall)
import { WEDGE612 } from './wedge612.js';   // (WEDGE-612: the yard's crate square against the cart)
import { geo613, mat613, K138 } from './props613.js';   // (PROPS-613: ORDER-130's jars, barrels, sacks and troughs; ?props130=old: the code-built ones. PROPS-138B: ORDER-138's crate; ?props138b=old)
import { KEY141 } from './vehicles141.js';   // (VEHICLES-141: the hand cart by house S40; ?vehicles141=old: the code-built one)
import { WP4B } from './wp4b.js';   // (WORLD-POLISH 0ב: ?wp4face=old, ?wp4cem=old, ?wp4town=old)

// ------------------------------------------------------------------ the places (local metres, desert.js's frame)
// the School's mask (body 43): its centre, and the way it faces (east, +x: the hall and the plaza lie south and east of it)
// (SCHOOL-S28, the user, 15.11: LBA2's School of Magic is the stone face at S28 (scene 28's door), in the hollow under
//  the ridge that the original's heights make a canyon: high ground north, east and west, open to a valley south. The
//  School moves there, facing south down the valley; the mask (body 43) by the pool stays, a mask without a door)
export const SCHOOL_SITE = { x: 4.1, z: 2.9, ry: Math.PI, w: 6.69, d: 3.34, h: 8.64 };
export const SCHOOL_DOOR = { x: 4.1, z: -0.2 };                    // where he stands to go in: LBA2's own door zone for scene 28 (decoded)
// (P113's door-level rule, the School's mask: the ground before a door is level with its sill. The valley's floor before
//  the chin door is (1.2–3.6 m out), but a tongue of the hollow's east bank spilled into the doorway's west half, 0.2–0.5 m
//  over the sill 0.3–0.9 m out (worldfit: "door sill under the ground by 0.25 m"; the step's corner under the sand).
//  As every house's floor is levelled before its door (world.js houseFlats), the sand is cut back to the sill level over
//  the door's surround and 1.8 m out (never lower: desert.js heightFn); the mask is not moved)
const SCHOOL_DOORWAY = { x0: 2.8, x1: 5.4, z0: -0.6, z1: 1.6 };
export function schoolDoorwayAt(x, z) { return rectW(SCHOOL_DOORWAY, x, z, 0.6); }
const MASK_SITE = { x: -69.1, z: -72.7, ry: Math.PI / 2, w: 6.69, d: 3.34, h: 8.64 };   // (the mask by the pool: the School's place until 15.11)
const HALL = { x: -67.8, z: -61.7, w: 10.19, d: 7.02, top: 6.69 };  // (body 48; its top 6.69 m over the pool's floor)
const POOL = { x0: -78.5, x1: -50.6, z0: -66.0, z1: -50.5 };       // the sunken pool (the original's 0 m hollow) the hall stands in; its rim walk runs round it
const COVE = { x0: 113.5, x1: 119.3, z0: -124.6, z1: -119.4 };        // the islet's cove, the original's 0.2 m floor before its door (kept out of the water)
const RILL = { x0: -65.0, x1: -62.4, z0: -80.0, z1: -68.6 };        // the water channel at the mask's foot
const FORECOURT = { x0: -67.4, x1: -65.0, z0: -76.2, z1: -69.2 };   // the stone forecourt before the chin door (1.3 m, the terrace's level)
const PLAZA = { x0: -62.4, x1: -54.5, z0: -80.5, z1: -68.3 };       // the paved plaza east of the channel (0.3 m, the original's level)

// rocks of the old places, drawn by the island's LOD-instanced rock tiles (desert.js, with their colliders): the
// boulders flanking the mask's rock wall, and small rocks by S40, Hesk's berth and the south-west grove
export const OLD_ROCKS = [
  [-71.7, -77.7, 1.9, 0.4], [-72.0, -68.1, 2.2, 2.3], [-70.7, -72.3, 1.6, 1.1],
  [-45.0, -33.0, 0.6, 1.0], [-29.4, -46.8, 0.7, 2.0], [-44.3, -48.2, 0.5, 0.5],
  [-7.5, -8.4, 0.8, 1.4], [-5.2, -7.2, 0.5, 2.2], [-2.8, -11.6, 0.9, 3.1], [-9.4, -14.0, 0.6, 0.7],
  [-64.0, 45.5, 0.9, 1.9], [-71.8, 41.2, 0.7, 0.3], [-60.5, 42.4, 0.55, 2.6], [-69.6, 51.6, 0.8, 1.2], [-75.6, 48.0, 0.6, 4.0],
].filter(([x, z]) => !(WP4B.cem && x === -2.8 && z === -11.6));   // [x, z, scale, turn]
// (WORLD-POLISH 0ב, the cemetery: the rock at (−2.8, −11.6) stood in the opening of the cemetery's north gateway, where the
//  original's gate is (its posts at x −0.7 and −4.6): the gateway stands there now. ?wp4cem=old)

const inRect = (r, x, z, pad = 0) => x > r.x0 - pad && x < r.x1 + pad && z > r.z0 - pad && z < r.z1 + pad;
// 0..1 inside a rectangle, falling to 0 over `soft` m outside it
const rectW = (r, x, z, soft) => { const d = Math.max(r.x0 - x, x - r.x1, r.z0 - z, z - r.z1); return 1 - smoothstep(0, soft, d); };
// how much the ground is paved here (the School's plaza and forecourt, the rim walk round the pool)
export function pavedAt(x, z) {
  let p = Math.max(rectW(PLAZA, x, z, 0.8), rectW(FORECOURT, x, z, 0.6));
  const d = Math.max(POOL.x0 - x, x - POOL.x1, POOL.z0 - z, z - POOL.z1);   // (+ outside the pool: the walk is its 2.6 m rim)
  if (d > -0.5 && d < 3.2) p = Math.max(p, 1 - smoothstep(2.4, 3.2, d));
  return p;
}
// how deep the water channel cuts here (0..1)
export function rillAt(x, z) { return rectW(RILL, x, z, 0.7); }
// the islet's cove floor (0..1; its door is cut, the cove stays): held at 0.75 m, above the water and the cliff-foot rule (desert.js groundGrid)
export function coveAt(x, z) { return rectW(COVE, x, z, 1.0); }

// Tali's court (U-3, offwall.js) on the School's back terrace (P83, the user, 20.11: "the court moves with the School").
// It stood on the sandy terrace behind the pool mask (the School's place until 15.11), against the two white blocks; it
// moves as one piece, unturned, (dx, dz) to the terrace behind S28's ridge, north-west of the mask, off the sand tracks
// and the yacht's line. Everything of the court keeps its place relative to the others (the blocks, the rock on its
// east side and the boulder at its corner are built here as they stood there), so every throw flies as it did. The
// island's ground is held level at g over the yard (courtAt, desert.js heightFn) and kept clear of rocks and plants.
export const COURT = { dx: 70.6, dz: 98.4, g: 4.6 };
const YARD = { x0: -10.6, x1: 0.6, z0: 13.2, z1: 30.6 };            // the levelled yard: the court, its two blocks and the rock (local, as built)
export function courtAt(x, z) { return rectW(YARD, x, z, 2.0); }
export function courtClear(x, z, r = 0) { return inRect(YARD, x, z, r + 0.4); }
export const COURT_ROCKS = [[-71.7 + COURT.dx, -77.7 + COURT.dz, 1.9, 0.4]];   // (the boulder at the court's south-east corner: the old court's, moved)

// the sides of a building, in worldfit's convention: the front is local +z; (u along the wall from its middle, v out)
const SIDE = {
  front: { at: (b, u, v) => [u, b.d / 2 + v], yaw: 0, half: (b) => b.w / 2 },
  back: { at: (b, u, v) => [-u, -b.d / 2 - v], yaw: Math.PI, half: (b) => b.w / 2 },
  left: { at: (b, u, v) => [-b.w / 2 - v, u], yaw: -Math.PI / 2, half: (b) => b.d / 2 },
  right: { at: (b, u, v) => [b.w / 2 + v, -u], yaw: Math.PI / 2, half: (b) => b.d / 2 },
};
function extrude(shape, depth, tile = 1) { return scaleUV(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 10 }), tile); }
// a horseshoe (Moorish) arch opening: hw its half-width, sp the springing height, the arc running `over` rad past the half
function horseshoe(hw, sp, over = 0.3) {
  const s = new THREE.Shape(), c = Math.cos(over), q = Math.sin(over);
  s.moveTo(-hw * c, 0); s.lineTo(-hw * c, sp - hw * q); s.absarc(0, sp, hw, Math.PI + over, -over, true); s.lineTo(hw * c, 0); s.closePath();
  return s;
}
function ringOf(hwIn, hwOut, sp, over = 0.3) {   // the surround between two horseshoes (as a shape with a hole)
  const o = horseshoe(hwOut, sp, over), i = horseshoe(hwIn, sp, over);
  o.holes.push(new THREE.Path(i.getPoints(24).reverse()));
  return o;
}

// ------------------------------------------------------------------ build
// C: { R, B, col, H, W, palm(x, z, s, ry), signAt(text, x, z, ry, bg) } from desert.js (B the island's batch; H the ground)
export function buildOldPlaces(C) {
  const { R, B, col, H, W } = C;   // (C.group: the region's group, local frame)
  // (DESERT-BAR, VP-10: the School's rock wall, its stone face and the great hall are camera volumes: the next shot rises
  //  over them, as over every other tall solid of the island (roomocc.js). Their colliders were camSkip and nothing stood
  //  for them in R.occ, so the camera went through them: walking up to the dormitory's door from the face's side, the
  //  view stood inside the face and showed him as a see-through outline)
  const camVol = (c, name) => occCollider(roomOcc(R, C.terrain), c, { name });   // (C.terrain: the shared world terrain, as regions.js occAuto's)
  R.shutDoors = [];
  R.figures = [];
  // materials: the island's own (kit.js caches by name and options: the same objects desert.js draws with), plus a
  // few of stone for the School, the pillars and the figures
  const M = {
    adobe: (c) => tm('plasterWall', { color: c, rough: 0.95 }), roof: tm('plaster', { color: '#d8a878' }),
    wood: tm('wood', { color: '#9a6a40' }), darkWood: tm('wood', { color: '#6a4528' }), plank: tm('planks', { color: '#d8b080' }),
    iron: pm('#4a4440', 0.55, { metalness: 0.5 }), dark: pm('#2a1c14', 0.95), concrete: tm('concrete', { color: '#d8d0c0' }),
    stone: tm('stone', { color: '#d6c9b2' }), grey: tm('stone', { color: '#dedae2' }), cliff: tm('cliff', { color: '#c9b096' }),
    white: tm('plaster', { color: '#f2eee4' }), blue: pm('#2a62a8', 0.45), orange: pm('#e07a2a', 0.6),
    eye: pm('#ff5a1a', 0.3, { emissive: '#d82a00', emissiveIntensity: 1.4 }),
    // (DESERT-ART 2, CURATOR-27a: the island's old landmarks in LBA2's colours: the peach is S40's own wall (one material,
    //  no draw call added), the figures' teal caps and red / green bands, the gateway's chequered beam)
    peach: tm('plasterWall', { color: '#eab496', rough: 0.95 }), teal: pm('#3f7e8a', 0.55), red: pm('#c4584a', 0.8), green: pm('#6b8656', 0.8),
  };
  M.checker = new THREE.MeshStandardMaterial({ roughness: 0.7, map: ctex('w80d-checker', 64, 64, (x, S) => { x.fillStyle = '#f2efe6'; x.fillRect(0, 0, S, S); x.fillStyle = '#1e1d1c'; x.fillRect(0, 0, S / 2, S / 2); x.fillRect(S / 2, S / 2, S / 2, S / 2); }) });
  const r = rng(4949);
  // (DESERT-BAR: with its sill, the door's own face, so a door that leads in (S28, the hall: ihomes.js) has its room's way
  //  in and out)
  const shut = (id, x, y, z, ry, out = 0.9) => R.shutDoors.push({ id, ...W(x + Math.sin(ry) * out, z + Math.cos(ry) * out), y, ry, sill: W(x, z) });
  const figure = (x, z) => R.figures.push(W(x, z));

  // ---------------------------------------------------------------- a house of Kesh's adobe (two storeys when tall)
  // o: { name, x, z, w, d, h, ry, tint, door: { side, u }, shut, windows: [{ side, u }], stoop }
  const adobe = (o) => {
    const b = { w: o.w, d: o.d }, f = frame(o.x, o.z, o.ry), at = (lx, lz) => f(lx, lz);
    // the ground under its corners: the floor sits on the highest, the plinth reaches the lowest
    const gs = [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]].map(([sx, sz]) => { const [x, z] = at(sx * o.w / 2, sz * o.d / 2); return H(x, z); });
    const gy = o.gy ?? Math.max(...gs), low = Math.min(...gs, gy) - 0.6, wall = M.adobe(o.tint), two = o.h > 4.2;
    const add = (geo, mat, lx, y, lz, yaw = 0) => { const [x, z] = at(lx, lz); B.add(geo, mat, x, y, z, 0, o.ry + yaw, 0); };
    const piece = (side, u, v, geo, mat, y) => { const S = SIDE[side], [lx, lz] = S.at(b, u, v); add(geo, mat, lx, y, lz, S.yaw); };
    add(bbox(o.w, gy + o.h - low, o.d, 0.22, 2.2), wall, 0, (gy + o.h + low) / 2, 0);
    for (const [px, pz, pw, pd] of parapetWalls(o.w, o.d)) add(bbox(pw, 0.55, pd, 0.1, 2.2), wall, px, gy + o.h + 0.25, pz);
    add(bbox(o.w - 0.4, 0.1, o.d - 0.4, 0, 2), M.roof, 0, gy + o.h + 0.02, 0);
    // (DESERT-ART 1, CURATOR-27a: no Pueblo roof beams; S40 (body 24) carries two small five-sided domes on its front
    //  parapet, as the original's; in the wall's plaster, so no draw call is added)
    for (const u of o.domes || []) { const [lx, lz] = SIDE[o.door.side].at(b, u, -0.12); add(cached('w80d-pdome5', () => lathe([[0, 0], [0.5, 0], [0.56, 0.16], [0.42, 0.42], [0.2, 0.6], [0, 0.66]], 5, 0)), wall, lx, gy + o.h + 0.52, lz); }
    if (two) for (const side of ['front', 'back', 'left', 'right']) piece(side, 0, 0.06, bbox(SIDE[side].half(b) * 2 - 0.3, 0.16, 0.12, 0, 1), M.roof, gy + o.h * 0.52);   // (a string course between the storeys)
    // the door: recessed, framed in wood, its leaf closed when shut or ajar when it is lived in
    const D = o.door;
    piece(D.side, D.u, -0.05, bbox(1.25, 2.15, 0.3, 0.04, 1), M.dark, gy + 1.08);
    piece(D.side, D.u, 0.02, bbox(1.45, 0.16, 0.38, 0, 1), M.wood, gy + 2.2);
    for (const s of [-1, 1]) piece(D.side, D.u + s * 0.68, 0.02, bbox(0.14, 2.2, 0.36, 0, 1), M.wood, gy + 1.1);
    if (o.shut && !o.lived) piece(D.side, D.u, 0.04, bbox(1.2, 2.1, 0.08, 0, 0.6), M.plank, gy + 1.05);   // (DESERT-BAR: `lived`, a door that leads in: ajar)
    else { const S = SIDE[D.side], [lx, lz] = S.at(b, D.u - 0.15, 0.28); add(bbox(0.95, 1.95, 0.08, 0, 0.6), M.plank, lx, gy + 1.0, lz, S.yaw - 0.55); }
    piece(D.side, D.u, 0.32, bbox(1.7, 0.16, 0.6, 0, 1), M.stone, gy + 0.02);   // the sill's step
    { const S = SIDE[D.side], [lx, lz] = S.at(b, D.u, 0.32), [sx, sz] = at(lx, lz); col({ type: 'box', x: sx, z: sz, hw: 0.85, hd: 0.3, rot: o.ry + S.yaw, top: gy + 0.1, seeThrough: true, deck: true }); }   // (FEET-66B: its top a floor: 5-10 cm into it; deck, as the stoop)
    // windows: small, deep, with a wooden sill and one open shutter; the upper storey's higher
    for (const w of o.windows || []) {
      const y = gy + (w.up ? o.h * 0.52 + 1.3 : 2.0);
      piece(w.side, w.u, -0.05, bbox(0.7, 0.8, 0.3, 0, 1), M.dark, y);
      piece(w.side, w.u, 0.03, bbox(0.86, 0.1, 0.34, 0, 1), M.wood, y - 0.45);
      { const S = SIDE[w.side], [lx, lz] = S.at(b, w.u - 0.6, 0.12); add(bbox(0.38, 0.8, 0.05, 0, 0.6), pm(o.shutter || '#3a7a9a', 0.7), lx, y, lz, S.yaw + 0.5); }
    }
    for (let k = 0; k < 3; k++) add(lathe([[0.01, 0], [0.22, 0.04], [0.3, 0.3], [0.18, 0.55], [0.15, 0.62], [0.17, 0.66]], 12, 0), pm(['#c86a3a', '#d8a050', '#a85030'][k], 0.85), -o.w / 2 + 0.7 + k * 0.6, gy + o.h + 0.07, -o.d / 2 + 0.7);
    // a paved stoop before the door (S40's: body 28, a 3 m slab)
    if (o.stoop) { const S = SIDE[D.side], [lx, lz] = S.at(b, D.u, o.stoop / 2 + 0.1); add(bbox(o.stoop, 0.3, o.stoop, 0, 1.5), M.stone, lx, gy - 0.1, lz, S.yaw);
      const [sx, sz] = at(lx, lz); col({ type: 'box', x: sx, z: sz, hw: o.stoop / 2, hd: o.stoop / 2, rot: o.ry + S.yaw, top: gy + 0.05, seeThrough: true, deck: true }); }   // (FEET-66B: the stoop's top a floor: he walked up to 33 cm into it; deck: the residents stand on it, walknav deckAt)
    const [cx, cz] = at(0, 0);
    col({ type: 'box', x: cx, z: cz, hw: o.w / 2, hd: o.d / 2, rot: o.ry, top: gy + o.h + 0.6 });
    fitAdd({ region: 'desert', name: o.name, x: W(cx, cz).x, z: W(cx, cz).z, ry: o.ry, oy: gy, w: o.w, d: o.d, base: low - gy, plinth: 0.1, floor: 0.02, steps: 0.6,
      openings: [{ side: D.side, kind: 'door', x0: D.u - 0.75, x1: D.u + 0.75, y0: 0, y1: 2.3 }, ...(o.windows || []).map((w) => ({ side: w.side, kind: 'window', x0: w.u - 0.8, x1: w.u + 0.45, y0: (w.up ? o.h * 0.52 + 1.3 : 2.0) - 0.5, y1: (w.up ? o.h * 0.52 + 1.3 : 2.0) + 0.45 }))] });
    if (o.shut) { const S = SIDE[D.side], [lx, lz] = S.at(b, D.u, 0.05), [x, z] = at(lx, lz); shut(o.name, x, gy, z, o.ry + S.yaw); }
    return { gy, at };
  };

  // ---------------------------------------------------------------- a standing figure (bodies 0 and 33)
  // (DESERT-ART 2: LBA2's figures are peach columns: a shaft narrowing to a waist, flaring to a drum, a coloured band
  //  (body 0 red, body 33 green) and a pointed teal cap, eight-sided as the original's; they were dark hooded statues.
  //  The collider and the spot are the statues' own)
  const domeFigure = (x, z, ry, h, band) => {
    const fg = H(x, z), ph = Math.min(0.9, h * 0.17), k = (h - ph) / 3.5, q = h / 5.18;
    B.add(cached('w80d-fig-shaft', () => lathe([[0, -0.4], [0.86, -0.4], [0.84, 0], [0.67, 2.73], [1.05, 3.12], [1.13, 3.27], [1.13, 3.7], [0, 3.7]], 8, 0)), M.peach, x, fg, z, 0, ry, 0, q);
    B.add(cached('w80d-fig-band', () => new THREE.CylinderGeometry(1.15, 1.15, 0.7, 8).translate(0, 4.04, 0)), band, x, fg, z, 0, ry, 0, q);
    B.add(cached('w80d-fig-cap', () => lathe([[0, 0], [1.17, 0], [0.98, 0.33], [0.58, 0.64], [0, 0.8]], 8, 0).translate(0, 4.38, 0)), M.teal, x, fg, z, 0, ry, 0, q);
    col({ type: 'box', x, z, hw: 0.65 * k + 0.2, hd: 0.65 * k + 0.2, rot: ry, top: fg + h });
    figure(x, z);
  };
  // a ball-topped peach pillar (bodies 80 and 81): a slender square shaft, a buttress at its foot, an iron ball on top
  // (DESERT-ART 2: they were horned stone pillars; the collider is the horned pillar's own)
  const ballPillar = (x, z, ry, h) => {
    const fg = H(x, z), w = 0.3 + h * 0.12, f = frame(x, z, ry), top = fg + h - 0.55;
    B.add(bbox(0.62, 0.3, 0.72, 0.04, 1), M.grey, x, fg + 0.05, z, 0, ry, 0);
    B.add(bbox(0.46, top - fg + 0.3, 0.56, 0.06, 1), M.peach, x, (top + fg - 0.3) / 2, z, 0, ry, 0);
    { const sh = new THREE.Shape(); sh.moveTo(0.22, 0); sh.lineTo(0.62, 0); sh.lineTo(0.62, 0.95); sh.lineTo(0.22, 1.65); sh.closePath();
      const [bx, bz] = f(0.17, 0); B.add(cached('w80d-buttress', () => extrude(sh, 0.34, 1)), M.peach, bx, fg - 0.05, bz, 0, ry - Math.PI / 2, 0); }
    { const [kx, kz] = f(0, -0.36); B.add(bbox(0.2, 0.16, 0.22, 0.02, 1), M.darkWood, kx, top - 0.35, kz, 0, ry, 0); }
    B.add(cached('w80d-ball', () => new THREE.SphereGeometry(0.3, 7, 5)), M.iron, x, top + 0.27, z);
    B.add(cached('w80d-spike', () => new THREE.ConeGeometry(0.06, 0.24, 5)), M.iron, x, top + 0.64, z);
    col({ type: 'cyl', x, z, r: w / 2 + 0.15, top: fg + h, seeThrough: true });
  };
  // a horned stone pillar: a tapered square shaft, a capital, two horns curving out (the reference's horned pillars)
  const hornedPillar = (x, z, ry, h) => {
    const fg = H(x, z), w = 0.3 + h * 0.12;
    B.add(bbox(w + 0.5, 0.5, w + 0.5, 0.04, 1), M.grey, x, fg + 0.1, z, 0, ry, 0);
    col({ type: 'box', x, z, hw: (w + 0.5) / 2, hd: (w + 0.5) / 2, rot: ry, top: fg + 0.35, seeThrough: true });   // (FEET-66B: the plinth's top a floor, a step round the shaft: he walked through its corners)
    B.add(lathe([[0, 0], [w / 2, 0], [w / 2 * 0.78, h - 1.1], [w / 2 * 0.95, h - 0.95], [w / 2 * 0.95, h - 0.7], [0, h - 0.7]], 4, TILE.stone), M.stone, x, fg + 0.3, z, 0, ry + Math.PI / 4, 0);
    const f = frame(x, z, ry);
    for (const s of [-1, 1]) { const [hx, hz] = f(s * w * 0.42, 0); B.add(cached('w80d-horn', () => new THREE.ConeGeometry(0.17, 1.1, 7)), M.stone, hx, fg + h - 0.25, hz, 0, 0, -s * 0.55); }
    col({ type: 'cyl', x, z, r: w / 2 + 0.15, top: fg + h, seeThrough: true });
    return fg;
  };
  // a post-and-rail fence piece (the original's 3.24 m sections, 1 m tall) with its collider
  const rail = (x, z, len, ry, h = 1.0) => {
    const g = H(x, z), f = frame(x, z, ry);
    for (const s of [-1, 1]) { const [px, pz] = f(s * (len / 2 - 0.12), 0); B.add(cyl(0.06, 0.07, h + 0.2, 6), M.darkWood, px, H(px, pz) + (h + 0.2) / 2 - 0.1, pz); }
    for (const y of [h - 0.08, h * 0.55]) B.add(bbox(len - 0.1, 0.08, 0.06, 0, 1), M.wood, x, g + y, z, 0, ry, 0);
    col({ type: 'box', x, z, hw: len / 2, hd: 0.24, rot: ry, top: g + h, noStand: true, seeThrough: true });
  };
  // a low adobe garden wall piece (S40's), its collider
  const lowWall = (x, z, len, ry, h = 1.2, mat = M.adobe('#e6b07e')) => { const g = H(x, z); B.add(bbox(len, h + 0.3, 0.32, 0.05, 2.2), mat, x, g + (h - 0.3) / 2, z, 0, ry, 0); B.add(bbox(len + 0.06, 0.12, 0.42, 0, 1), M.stone, x, g + h + 0.04, z, 0, ry, 0); col({ type: 'box', x, z, hw: len / 2, hd: 0.2, rot: ry, top: g + h, noStand: true, seeThrough: true }); };
  // a wooden trough on legs
  // (PURPOSES: the corral's troughs still hold water: Bram's lance fills at them, story/kit2.js waterNear)
  // (PLACE-3: each leg stands on the ground under it, the box level over the highest of them less 0.15 m: on the corral's
  //  ridges a leg's foot hung up to a metre over the sand)
  const trough = (x, z, ry, len = 3.2) => {
    const f = frame(x, z, ry), legs = [];
    for (const s of [-1, 1]) for (const t of [-1, 1]) { const [px, pz] = f(s * (len / 2 - 0.3), t * 0.3); legs.push([px, pz, H(px, pz)]); }
    const g = Math.max(H(x, z), ...legs.map((q) => q[2] - 0.15));
    (R.troughs ||= []).push({ ...W(x, z), y: g, ry, len });   // (ry, len: STUCK-190, the lance fills along its side)
    // (PROPS-613: ORDER-130's open trough on two trestles, its water a hand under the rim (its spot `water` 0.88 m up, the
    //  old box's top 1.0); stretched to the shorter one's length; a trestle's foot over lower sand gets the old leg under it)
    const kt = geo613(130, 'trough');
    if (kt) {
      B.add(kt, mat613(), x, g, z, 0, ry, 0, len / 3.2, 1, 1);
      for (const [px, pz, h] of legs) if (g - h > 0.03) { const L = g - h + 0.06; B.add(cyl(0.05, 0.05, L, 6), M.darkWood, px, h + L / 2 - 0.03, pz); }
    } else {
      B.add(bbox(len, 0.5, 0.8, 0.04, 1), M.plank, x, g + 0.75, z, 0, ry, 0);
      for (const [px, pz, h] of legs) { const L = g + 0.52 - h; B.add(cyl(0.05, 0.05, L, 6), M.darkWood, px, h + L / 2 - 0.02, pz); }
    }
    col({ type: 'box', x, z, hw: len / 2, hd: 0.45, rot: ry, top: g + 1.0, noStand: true, seeThrough: true });
  };

  // ================================================================ the School of Magic
  {
    const S = MASK_SITE, f = frame(S.x, S.z, S.ry);   // (local +z faces east: f(u, v): u along the face (north −), v out of it)
    const g = H(S.x, S.z), base = g - 0.4, top = g + S.h;
    // the canyon wall the mask is set in: a slab of the terrace's rock behind the face, boulders at its ends and over it
    { const [bx, bz] = f(0, -2.3); B.add(bbox(S.w + 2.6, S.h + 1.4, 2.6, 0.5, TILE.cliff), M.cliff, bx, base + (S.h + 1.4) / 2 - 0.2, bz, 0, S.ry, 0); camVol(col({ type: 'box', x: bx, z: bz, hw: (S.w + 2.6) / 2, hd: 1.3, rot: S.ry, top: top + 0.9, camSkip: true }), 'school rock wall'); }
    // (the boulders at its ends: OLD_ROCKS, drawn by the island's rock tiles)
    if (!WP4B.face) {
    // the face: a broad stone egg, its chin pushed forward
    { const [cx, cz] = f(0, -0.35); B.add(cached('w80d-sphere', () => new THREE.SphereGeometry(1, 18, 14)), M.grey, cx, g + 4.5, cz, 0, S.ry, 0, S.w / 2 - 0.1, 4.15, 1.45); }
    { const [cx, cz] = f(0, 0.55); B.add(bbox(3.4, 3.0, 1.6, 0.45, 1), M.grey, cx, g + 1.4, cz, 0, S.ry, 0); }   // the chin
    // the brows, slanting down to the nose; the eyes glowing in their sockets; the long nose
    for (const s of [-1, 1]) {
      { const [bx, bz] = f(s * 1.5, 1.05); B.add(bbox(2.6, 0.7, 1.1, 0.2, 1), M.grey, bx, g + 6.55, bz, 0, S.ry - s * 0.22, s * 0.3); }
      { const [ex, ez] = f(s * 1.45, 1.0); B.add(cached('w80d-sphere', () => new THREE.SphereGeometry(1, 18, 14)), M.eye, ex, g + 5.85, ez, 0, S.ry, s * 0.28, 0.75, 0.34, 0.3); }
      { const [ex, ez] = f(s * 1.45, 0.85); B.add(cached('w80d-sphere', () => new THREE.SphereGeometry(1, 18, 14)), M.dark, ex, g + 5.85, ez, 0, S.ry, s * 0.28, 1.0, 0.55, 0.4); }
    }
    { const [nx, nz] = f(0, 1.1); B.add(cached('w80d-nose', () => new THREE.ConeGeometry(0.55, 2.2, 4)), M.grey, nx, g + 4.9, nz, -0.22, S.ry + Math.PI / 4, 0); }
    } else {
    // (WORLD-POLISH 0ב §4, the face seen twice: this was the School's face until the School moved to S28 (15.11), kept as
    //  "a mask without a door": the same face on the island twice, 75 m apart, this one with pupils before it and no way
    //  in. LBA2's body 43 here is a high façade, not a face: a plain stone front now, in the same footprint, with pilasters,
    //  a cornice, a blind arch and the dormitory's blue star roundel (the great hall's: whose yard this is). The collider,
    //  the forecourt, the bridge and the plaza stay as they were. ?wp4face=old)
    { const [cx, cz] = f(0, -0.2); B.add(bbox(S.w, S.h - 0.4, 1.8, 0.12, TILE.stone), M.grey, cx, g - 0.4 + (S.h - 0.4) / 2, cz, 0, S.ry, 0); }
    { const [cx, cz] = f(0, -0.15); B.add(bbox(S.w + 0.4, 0.35, 2.0, 0.05, 1), M.stone, cx, g + S.h - 0.6, cz, 0, S.ry, 0); }   // the cornice
    for (const s of [-1, 1]) { const [px, pz] = f(s * (S.w / 2 - 0.45), 0.85); B.add(bbox(0.9, S.h - 1.2, 0.5, 0.06, 1), M.stone, px, g - 0.4 + (S.h - 1.2) / 2, pz, 0, S.ry, 0); }   // the pilasters
    { const [ax, az] = f(0, 0.68); B.add(extrude(horseshoe(1.15, 2.6), 0.08, 1), M.stone, ax, g, az, 0, S.ry, 0); B.add(extrude(ringOf(1.15, 1.45, 2.6), 0.16, 1), M.blue, ax, g, az, 0, S.ry, 0); }   // the blind arch (filled with stone: no door is promised)
    { const [sx, sz] = f(0, 0.72); B.add(cached('w80d-star8', () => new THREE.CircleGeometry(0.42, 8)), M.blue, sx, g + 5.9, sz, 0, S.ry, 0, 1.6, 1.6, 1);
      const [tx, tz] = f(0, 0.75); B.add(cached('w80d-star', () => new THREE.CircleGeometry(0.22, 5)), pm('#bff4ff', 0.4, { emissive: '#40a0d0', emissiveIntensity: 1.0 }), tx, g + 5.9, tz, 0, S.ry, 0, 1.6, 1.6, 1); }
    }
    // (SCHOOL-S28: no door in this mask's chin now: the School's door is at S28; a plain stone chin. The forecourt, the
    //  bridge and the plaza before it stay, the pool's own)
    const g0 = g;
    { const F = FORECOURT, cx = (F.x0 + F.x1) / 2, cz = (F.z0 + F.z1) / 2; B.add(bbox(F.x1 - F.x0, 1.3, F.z1 - F.z0, 0.04, 1.5), M.stone, cx, g - 0.62, cz); col({ type: 'box', x: cx, z: cz, hw: (F.x1 - F.x0) / 2, hd: (F.z1 - F.z0) / 2, top: g + 0.03 }); }
    // the mask's body is solid; the forecourt is stood on
    { const [cx, cz] = f(0, 0.3); camVol(col({ type: 'box', x: cx, z: cz, hw: S.w / 2 + 0.1, hd: 1.7, rot: S.ry, top: top, camSkip: true }), 'school face'); }
    fitAdd({ region: 'desert', name: 'the pool mask', x: W(S.x, S.z).x, z: W(S.x, S.z).z, ry: S.ry, oy: g, w: S.w, d: S.d, base: -0.4, plinth: 0.2, floor: 0, steps: 0.6, openings: [] });
    // the white blocks (bodies 46) and the fallen cubes (45) on the terrace, the horned pillar (body 32) to the north
    for (const [bx, bz] of [[-74.7, -72.4], [-78.2, -72.7]]) { const bg = H(bx, bz); B.add(bbox(2.95, 2.95, 3.93, 0.08, 1.5), M.white, bx, bg + 1.2, bz); B.add(bbox(3.15, 0.2, 4.13, 0.04, 1), M.stone, bx, bg + 2.75, bz); col({ type: 'box', x: bx, z: bz, hw: 1.5, hd: 2.0, top: bg + 2.85 }); }
    // (FEET-66B: each fallen cube's top tilts 0.08 rad: its collider four strips across the tilt, each at the top's height
    //  at its middle (within 1.7 cm of it); the one box at 1.5 m stood 3.5 cm under its middle and 10 cm off its high edge)
    for (const [bx, bz, ry] of [[-71.6, -75.6, 0.3], [-68.2, -77.0, 1.2], [-69.8, -78.7, 2.4]]) { const bg = H(bx, bz); B.add(bbox(1.67, 1.67, 1.67, 0.06, 1), M.stone, bx, bg + 0.7, bz, 0, ry, 0.08);
      for (let k = 0; k < 4; k++) { const u = (k - 1.5) * 0.4175; col({ type: 'box', x: bx + Math.cos(ry) * u, z: bz - Math.sin(ry) * u, hw: 0.26, hd: 0.85, rot: ry, top: bg + 0.7 + 0.835 * Math.cos(0.08) + u * Math.sin(0.08) }); } }
    hornedPillar(-67.0, -90.6, 0, 4.25);
    // the water channel at the mask's foot (the ground is cut by desert.js rillAt) and the arched stone bridge over it
    // before the door, from the forecourt (1.3 m) down two steps onto the plaza (0.3 m)
    {
      const x0 = FORECOURT.x1, x1 = RILL.x1 + 0.5, cz = S.z, L = x1 - x0, y = g + 0.02;
      B.add(bbox(L + 0.2, 0.34, 2.6, 0.04, 1.5), M.stone, (x0 + x1) / 2, y - 0.17, cz);
      // the arch's barrel under the deck (FEET-66B: its top 1 cm under the deck's: at y − 0.9 it stood 0.35 m out of the
      //  deck as a hump along the bridge's middle, walked through; a look change, the hump gone)
      B.add(cyl(1.25, 1.25, 2.4, 14, TILE.stone, true), M.stone, (x0 + x1) / 2, y - 1.26, cz, 0, 0, Math.PI / 2);
      for (const s of [-1, 1]) { B.add(bbox(L + 0.2, 0.5, 0.26, 0, 1), M.stone, (x0 + x1) / 2, y + 0.25, cz + s * 1.17); col({ type: 'box', x: (x0 + x1) / 2, z: cz + s * 1.17, hw: L / 2 + 0.1, hd: 0.13, top: y + 0.5, noStand: true, seeThrough: true }); }
      col({ type: 'box', x: (x0 + x1) / 2, z: cz, hw: L / 2 + 0.1, hd: 1.05, top: y });
      const pg = H(x1 + 1.2, cz);   // the plaza's ground east of the bridge
      // (P136: the two steps stood 1 m apart, 0.52 m deep, ground between them and 0.34 m rises: from the plaza he climbed
      //  the first, dropped into the gap and met the second 0.68 m up; the bridge was one-way, down only. Now five
      //  touching steps of 0.42 m, six rises of ~0.17 m from the plaza up to the deck, between the stair's side walls)
      for (let k = 0; k < 5; k++) { const sy = y - ((k + 1) * (y - pg)) / 6, sx = x1 + 0.1 + 0.21 + k * 0.42; B.add(bbox(0.42, sy - pg + 0.3, 2.6, 0, 1), M.stone, sx, (sy + pg - 0.3) / 2, cz); col({ type: 'box', x: sx, z: cz, hw: 0.28, hd: 1.3, top: sy }); }   // (the colliders overlap by 0.14 m: the ground under the feet is read 5 cm inside a brick's edge, and touching bricks left a crack he fell into)
      // (SWEEP-318: the stair's side walls had their outer faces in the deck's, the steps' and the parapets' side planes; 3 mm out)
      { const e = SWEEP318 ? FACE : 0; B.add(bbox(2.4, 0.5, 0.26, 0, 1), M.stone, x1 + 1.0, y - 0.1, cz + 1.17 + e); B.add(bbox(2.4, 0.5, 0.26, 0, 1), M.stone, x1 + 1.0, y - 0.1, cz - 1.17 - e); }
    }
    // the plaza: low tiled walls along its east edge, a palm, the signpost; two horned pillars flanking the bridge's foot
    { const P = PLAZA; for (let z = P.z0 + 1.4; z < P.z1 - 1.0; z += 2.8) { const g2 = H(P.x1, z); B.add(bbox(0.3, 0.9, 2.6, 0.04, 1.5), M.stone, P.x1, g2 + 0.3, z); B.add(bbox(0.42, 0.1, 2.7, 0, 1), M.blue, P.x1, g2 + 0.78, z); col({ type: 'box', x: P.x1, z, hw: 0.2, hd: 1.3, top: g2 + 0.8, noStand: true, seeThrough: true }); } }
    C.palm(-58.6, -77.4, 1.05, 0.7);
    hornedPillar(RILL.x1 + 2.2, S.z - 2.4, 0, 3.4); hornedPillar(RILL.x1 + 2.2, S.z + 2.4, 0, 3.4);
    // a stone stair from the plaza (0.3) up to the rim walk (2.3) at the plaza's south-east corner
    // (OVERLAP-SWEEP: each step at least 2 cm over the highest sand under its tread, never lower than the one before: on the
    //  slope's bulge the even rise left three treads up to 24 cm under the sand)
    { const sx = -56.2, z0 = PLAZA.z1, top0 = H(sx, z0 + 2.6), bot = H(sx, z0 - 1.2), n = 5; let prev = bot; for (let k = 0; k < n; k++) { const zz = z0 - 0.3 + k * 0.5; let gm = -Infinity; for (const dx of [-1.15, 0, 1.15]) for (const dz of [-0.25, 0.25]) gm = Math.max(gm, H(sx + dx, zz + dz)); const y = prev = Math.max(prev, bot + (top0 - bot) * (k + 1) / n, gm + 0.02); B.add(bbox(2.4, y - bot + 0.4, 0.52, 0, 1), M.stone, sx, (y + bot - 0.4) / 2, zz, 0, 0, 0, alt(k, 2.4), 1, 1); col({ type: 'box', x: sx, z: zz, hw: 1.2, hd: 0.26, top: y }); } }

    // ---- the great hall in the pool: a stepped plinth rising out of the water, stone walls, a crenellated roof, the
    //      Moorish arched doorway on the north side opening onto the rim walk (shut), slit windows, a corner stair turret
    {
      const Hh = HALL, sill = H(Hh.x, Hh.z - Hh.d / 2 - 1.2) + 0.05, wallTop = sill + Hh.top - 2.3 - 0.8, roofTop = wallTop + 0.8;
      B.add(bbox(Hh.w + 1.0, sill + 3.6, Hh.d + 1.0, 0.1, TILE.stone), M.grey, Hh.x, sill - 1.8 - 0.2, Hh.z);         // the plinth, down into the pool
      B.add(bbox(Hh.w + 0.5, 0.3, Hh.d + 0.5, 0.04, TILE.stone), M.stone, Hh.x, sill - 0.15, Hh.z);
      B.add(bbox(Hh.w, wallTop - sill, Hh.d, 0.12, TILE.stone), M.stone, Hh.x, (wallTop + sill) / 2, Hh.z);
      B.add(bbox(Hh.w + 0.3, 0.3, Hh.d + 0.3, 0.04, 1), M.grey, Hh.x, wallTop + 0.1, Hh.z);                            // the cornice
      B.add(bbox(Hh.w - 0.6, 0.1, Hh.d - 0.6, 0, 2), M.roof, Hh.x, wallTop + 0.3, Hh.z);
      // merlons round the roof
      for (const [side, n] of [['front', 6], ['back', 6], ['left', 4], ['right', 4]]) {
        const S2 = SIDE[side], half = S2.half(Hh);
        for (let i = 0; i < n; i++) { const u = -half + 0.45 + (i / (n - 1)) * (2 * half - 0.9), [lx, lz] = S2.at(Hh, u, -0.2); const k = side === 'left' || side === 'right' ? 1 : 0; B.add(bbox(0.8, 0.8, 0.4, 0.05, 1), M.stone, Hh.x + lx, roofTop - 0.4 + 0.25, Hh.z + lz, 0, S2.yaw, 0, alt(k, 0.8), alt(k, 0.8), alt(k, 0.4)); }   // (SWEEP-318: the corner merlons of two sides cross; the side ones 3 mm proud every way)
      }
      // the doorway: the dark reveal, the shut leaf, the blue tiled surround with its orange edge; a star window over it
      const hw = 1.0, sp = 2.1, dz0 = Hh.z - Hh.d / 2;
      { const sh = horseshoe(hw, sp); B.add(extrude(sh, 0.5, 1), M.dark, Hh.x, sill, dz0 - 0.45); B.add(extrude(sh, 0.08, TILE.planks), M.darkWood, Hh.x, sill, dz0 - 0.1); }
      B.add(extrude(ringOf(hw, hw + 0.42, sp), 0.1, 1), M.blue, Hh.x, sill, dz0 - 0.12);
      B.add(extrude(ringOf(hw + 0.42, hw + 0.52, sp), 0.12, 1), M.orange, Hh.x, sill, dz0 - 0.12);
      for (const hy of [0.7, 1.7]) B.add(bbox(1.9, 0.07, 0.03, 0, 1), M.iron, Hh.x, sill + hy, dz0 - 0.02);
      B.add(cached('w80d-star8', () => new THREE.CircleGeometry(0.42, 8)), M.blue, Hh.x, wallTop - 0.9, dz0 - 0.02);
      B.add(cached('w80d-star', () => new THREE.CircleGeometry(0.22, 5)), pm('#bff4ff', 0.4, { emissive: '#40a0d0', emissiveIntensity: 1.0 }), Hh.x, wallTop - 0.9, dz0 - 0.04);
      // slit windows on the east and west faces, blue-edged
      for (const s of [-1, 1]) for (const dzz of [-1.8, 1.8]) { const wx = Hh.x + s * (Hh.w / 2 + 0.02); B.add(bbox(0.06, 1.3, 0.34, 0, 1), M.dark, wx, sill + 2.6, Hh.z + dzz); B.add(bbox(0.05, 1.5, 0.54, 0, 1), M.blue, wx - s * 0.01, sill + 2.6, Hh.z + dzz); }
      // the threshold slab between the rim walk and the door, stood on; the hall itself is solid
      B.add(bbox(3.4, 0.5, 1.6, 0.04, 1.5), M.stone, Hh.x, sill - 0.25, dz0 - 0.7); col({ type: 'box', x: Hh.x, z: dz0 - 0.7, hw: 1.7, hd: 0.8, top: sill });
      camVol(col({ type: 'box', x: Hh.x, z: Hh.z, hw: Hh.w / 2 + 0.5, hd: Hh.d / 2 + 0.5, top: roofTop, camSkip: true }), 'great hall');
      shut('hall', Hh.x, sill, dz0, Math.PI, 1.2);
      // PURPOSES: the pupils' study crystal on an iron bracket beside the doorway: asleep (dim) until a pure note wakes it
      // (story/purposes.js, the singing fork). Its glow is the material's own: no light.
      {
        const lx = Hh.x + 1.75, lz = dz0 - 0.32, ly = sill + 2.55;
        B.add(bbox(0.08, 0.08, 0.42, 0, 1), M.iron, lx, ly - 0.32, dz0 - 0.2);
        // (CRYSTALS-ONE-LOOK: the well's faceted crystal, a translucent shell over a core that wakes with it: crystallook.js)
        const mat = asShell(new THREE.MeshStandardMaterial({ color: '#9fb0bc', roughness: 0.35, emissive: '#22303a', emissiveIntensity: 0.5 }), 0.84);
        const gem = crystalGem(mat, linkedCore(mat), { v: 0, hs: 0.34, rr: 0.14 });
        gem.position.set(lx, ly, lz); C.group?.add(gem);
        R.studyLamp = { ...W(lx, lz), y: ly, mesh: gem,
          wake(on) { mat.color.set(on ? '#e8fcff' : '#9fb0bc'); mat.emissive.set(on ? '#7fd8ff' : '#22303a'); mat.emissiveIntensity = on ? 1.8 : 0.5; } };
      }
      fitAdd({ region: 'desert', name: 'the school hall', x: W(Hh.x, Hh.z).x, z: W(Hh.x, Hh.z).z, ry: 0, oy: sill, w: Hh.w, d: Hh.d, base: -3.6, plinth: 0.0, floor: 0.0, steps: 0.6, openings: [{ side: 'back', kind: 'door', x0: -1.6, x1: 1.6, y0: 0, y1: 3.4 }] });
      // the rim walk's parapet along the pool, east of the hall and down the east rim (a low tiled wall; he keeps dry)
      const par = (x, z, len, ry) => { const g2 = H(x, z); B.add(bbox(len, 0.75, 0.3, 0.04, 1.5), M.stone, x, g2 + 0.2, z, 0, ry, 0); B.add(bbox(len + 0.04, 0.1, 0.42, 0, 1), M.blue, x, g2 + 0.62, z, 0, ry, 0); col({ type: 'box', x, z, hw: len / 2, hd: 0.2, rot: ry, top: g2 + 0.7, noStand: true, seeThrough: true }); };
      for (let x = Hh.x + Hh.w / 2 + 1.4; x < POOL.x1 - 0.2; x += 2.4) par(x, POOL.z0 + 0.15, 2.3, 0);   // (on the brink: the walk behind it stays free)
      for (let z = POOL.z0 + 1.6; z < POOL.z1 - 0.6; z += 2.4) par(POOL.x1 - 0.25, z, 2.3, Math.PI / 2);
      C.palm(-39.5, -61.1, 0.95, 2.1);   // (body 11/12: the tree east of the pool)
    }
  }

  // ================================================================ around Kesh
  // the big house S40 (body 24), its stoop (28), garden wall (31), the horned pillar (32), the palm (9/10), a hand cart (16/17)
  // (DESERT-ART 1: the original's peach, and its two parapet domes)
  adobe({ name: 'house s40', x: -35.5, z: -38.9, w: 6.08, d: 7.6, h: 5.07, ry: -Math.PI / 2, tint: '#eab496', shutter: '#c84a3a', door: { side: 'front', u: 0.3 }, stoop: 3.0, shut: true, lived: true, domes: [-1.55, 1.55],
    windows: [{ side: 'front', u: -2.0 }, { side: 'front', u: -1.6, up: true }, { side: 'front', u: 1.8, up: true }, { side: 'left', u: -1.2 }, { side: 'left', u: 1.0, up: true }, { side: 'right', u: 1.2, up: true }] });
  for (const [x, z, ry] of [[-33.4, -44.9, 0], [-35.5, -45.1, 0], [-37.7, -45.3, 0], [-39.8, -45.5, 0], [-42.0, -45.7, 0], [-48.3, -46.2, 0], [-50.5, -46.4, 0], [-32.2, -43.6, Math.PI / 2]]) lowWall(x, z, 2.12, ry);
  hornedPillar(-43.0, -41.3, 0, 4.25);
  C.palm(-46.9, -36.3, 1.1, 2.6);
  // (P65-2 OVERLAP-SWEEP: the hand cart 4.9 m north-west of where it stood across the dune's flank, one wheel 46 cm in
  //  the sand and the other 83 cm over it: here the ground under both wheels is level (1 cm), under its bed within 16 cm;
  //  set on its wheels' ground; the wheels against the bed's back edge, 10 cm behind it they held nothing up)
  // (VEHICLES-141: ORDER-141's desertCart, its wheels on an axle along x as a cart's turn, their hubs on the old wheels'
  //  level line 0.55 m behind the bed's middle; the old collider's box round the new bed. ?vehicles141=old: the box, the discs and the rod)
  { const cx = -28.9, cz = -41.7, g = Math.min(H(cx - 1.1, cz - 0.55), H(cx + 1.1, cz - 0.55)), kc = geo613(KEY141, 'desertCart'); if (kc) { B.add(kc, mat613(), cx, g, cz - 0.35); col({ type: 'box', x: cx, z: cz - 0.35, hw: 1.3, hd: 0.8, top: g + 1.1, noStand: true, seeThrough: true }); } else { B.add(bbox(2.4, 0.5, 1.2, 0.04, 1), M.plank, cx, g + 0.85, cz); for (const s of [-1, 1]) B.add(cyl(0.55, 0.55, 0.14, 12, 0), M.darkWood, cx + s * 1.1, g + 0.55, cz - 0.55, Math.PI / 2, 0, 0); B.add(cyl(0.05, 0.05, 2.6, 6), M.darkWood, cx, g + 0.75, cz + 1.3, Math.PI / 2, 0, 0); col({ type: 'box', x: cx, z: cz, hw: 1.3, hd: 0.8, top: g + 1.1, noStand: true, seeThrough: true }); } }
  // the crew's bunkhouse: a grey tower. (SCHOOL-S28: it stood in S28's hollow, where LBA2's School is; now on the
  // valley's east side south of it, its door to the west onto the valley's floor, the way to the School)
  {
    // (P113's door sweep, tests/door-levels.mjs: its level was the ground 0.5 m before the door, and the sand rises to the
    //  wall: 0.25 m over the sill at the wall's foot, through the step. The highest ground under the step, 0.1–0.9 m out)
    const T = { x: 4.7, z: -16.0, w: 2.47, d: 7.19, h: 8.36 };
    let gy = -Infinity; for (const o of [0.1, 0.3, 0.5, 0.7, 0.9]) for (const dz of [-0.8, 0, 0.8]) gy = Math.max(gy, H(T.x - T.w / 2 - o, T.z - 1.5 + dz));
    let low = gy - 0.6; for (const sx of [-1, 0, 1]) for (const sz of [-1, -0.5, 0, 0.5, 1]) low = Math.min(low, H(T.x + sx * (T.w / 2 + 0.3), T.z + sz * (T.d / 2 + 0.3)) - 0.15);   // (its foot under the lowest ground round it, now it stands on the door's)
    // (DESERT-ART 2: the tower is the island's grey stone; it was stone under adobe. Its face is gone: FACE-OFF below)
    B.add(bbox(T.w, gy + T.h * 0.55 - low, T.d, 0.1, TILE.stone), M.grey, T.x, (gy + T.h * 0.55 + low) / 2, T.z);
    B.add(bbox(T.w - 0.2, T.h * 0.45, T.d - 0.2, 0.1, TILE.stone), M.grey, T.x, gy + T.h * 0.55 + T.h * 0.225, T.z);
    B.add(bbox(T.w + 0.2, 0.25, T.d + 0.2, 0.04, 1), M.grey, T.x, gy + T.h * 0.55 + 0.05, T.z);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { B.add(bbox(0.5, 0.6, 0.3, 0.04, 1), M.stone, T.x + s * (T.w / 2 - 0.2), gy + T.h + 0.1, T.z - T.d / 2 + 0.6 + i * (T.d - 1.2) / 3); }
    for (const s of [-1, 1]) B.add(bbox(0.5, 0.6, 0.3, 0.04, 1), M.stone, T.x, gy + T.h + 0.1, T.z + s * (T.d / 2 - 0.2));
    B.add(bbox(T.w - 0.5, 0.1, T.d - 0.5, 0, 2), M.roof, T.x, gy + T.h - 0.15, T.z);
    for (const zz of [-2.2, 0, 2.2]) B.add(bbox(0.08, 1.1, 0.3, 0, 1), M.dark, T.x + T.w / 2 + 0.01, gy + T.h * 0.55 + 1.9, T.z + zz);   // (the east wall's; the west's below, FACE-OFF)
    // (FACE-OFF, the user, 15.11: LBA2's stone face is the School of Magic, and ours stands at the School's mask (26.10):
    //  the face DESERT-ART 2 carved here made the crew's bunkhouse read as the School. A plain grey tower again: the
    //  west wall gets the east wall's slit windows instead)
    for (const zz of [-2.2, 0, 2.2]) B.add(bbox(0.08, 1.1, 0.3, 0, 1), M.dark, T.x - T.w / 2 - 0.01, gy + T.h * 0.55 + 1.9, T.z + zz);
    B.add(bbox(0.3, 2.1, 1.2, 0, 1), M.dark, T.x - T.w / 2 + 0.1, gy + 1.05, T.z - 1.5);
    B.add(bbox(0.08, 2.0, 1.1, 0, TILE.planks), M.darkWood, T.x - T.w / 2 - 0.02, gy + 1.0, T.z - 1.5);
    B.add(bbox(0.3, 0.26, 1.6, 0, 1), M.grey, T.x - T.w / 2 - 0.05, gy + 2.22, T.z - 1.5, 0, 0, 0, SWEEP318 ? (0.3 + 2 * FACE) / 0.3 : 1, 1, 1);   // (SWEEP-318: the lintel's faces were in the jambs' faces: FACE proud)
    for (const s of [-1, 1]) B.add(bbox(0.3, 2.3, 0.26, 0, 1), M.grey, T.x - T.w / 2 - 0.05, gy + 1.1, T.z - 1.5 + s * 0.72);
    B.add(bbox(0.9, 0.5, 1.9, 0, 1), M.stone, T.x - T.w / 2 - 0.4, gy - 0.23, T.z - 1.5);   // (P113 sweep: its top at the door's foot, 2 cm up — it stood 11 cm over the leaf's foot — and its own foot 0.48 m down, the sand falls away before it)
    col({ type: 'box', x: T.x - T.w / 2 - 0.4, z: T.z - 1.5, hw: 0.45, hd: 0.95, top: gy + 0.02, seeThrough: true });   // (and walked on: the sand under it up to 0.3 m lower)
    col({ type: 'box', x: T.x, z: T.z, hw: T.w / 2, hd: T.d / 2, top: gy + T.h + 0.5 });
    shut('s28', T.x - T.w / 2, gy, T.z - 1.5, -Math.PI / 2, 1.0);
    // (DESERT-BAR: the crew's board on the wall north of the door, now that the door leads in: Anko's sketch is read there,
    //  story/purposes.js; a cork board in a frame with three pinned sheets)
    {
      const bx = T.x - T.w / 2 - 0.05, bz = T.z - 1.5 + 1.55, by = gy + 1.45;
      B.add(bbox(0.08, 0.95, 1.1, 0.01, 1), M.darkWood, bx, by, bz);
      B.add(bbox(0.04, 0.8, 0.95, 0, 1), pm('#b88a5a', 0.95), bx - 0.04, by, bz);
      for (const [dy, dz, c] of [[0.15, -0.25, '#f2ead6'], [-0.1, 0.2, '#e8dcc0'], [0.2, 0.25, '#dfe8ee']]) B.add(bbox(0.01, 0.28, 0.22, 0, 1), pm(c, 0.9), bx - 0.07, by + dy, bz + dz);
      R.s28board = W(bx - 0.9, bz);
    }
    fitAdd({ region: 'desert', name: 'tower s28', x: W(T.x, T.z).x, z: W(T.x, T.z).z, ry: 0, oy: gy, w: T.w, d: T.d, base: low - gy, plinth: 0.1, floor: 0.02, steps: 0.6, openings: [{ side: 'left', kind: 'door', x0: -2.3, x1: -0.7, y0: 0, y1: 2.4 }] });
  }
  // ================================================================ the School of Magic (SCHOOL-S28)
  // LBA2's School: a pale mask carved into the canyon's end, swept-up pointed brows, deep sockets with big rough orange
  // eyes, a narrow chin with the door in it. Here the original's own heights are the canyon (the ridge behind it and on
  // either side, the valley in front): the mask is set into the hollow's north wall, facing south down the valley
  {
    const S = SCHOOL_SITE, f = frame(S.x, S.z, S.ry), d0 = SCHOOL_DOOR, g = H(d0.x, d0.z), top = g + S.h;   // (f(u, v): u along the face, v out of it, south)
    const mask = pm('#cdc6da', 0.7, { emissive: '#2e2a3a', emissiveIntensity: 0.55 });
    const lava = new THREE.MeshStandardMaterial({ roughness: 0.95, emissive: new THREE.Color('#7a2406'), emissiveIntensity: 0.9,
      map: ctex('w80d-lava', 64, 64, (x, Q) => { x.fillStyle = '#c4501c'; x.fillRect(0, 0, Q, Q); const r = rng(77); for (let i = 0; i < 260; i++) { x.fillStyle = ['#e07a2c', '#8e2e10', '#f0a040', '#a83a14'][i % 4]; const w = 2 + r() * 5; x.fillRect(r() * Q, r() * Q, w, w * (0.5 + r())); } }) });
    const sph = () => cached('w80d-sphere', () => new THREE.SphereGeometry(1, 18, 14));
    // (behind the mask, the ridge's rock filled in down to the hollow's floor, so no gap shows between face and slope)
    { const [bx, bz] = f(0, -2.2), hh = S.h * 0.55; B.add(bbox(S.w + 1.6, hh, 2.8, 0.6, TILE.cliff), tm('cliff', { color: '#c4c0c8' }), bx, g - 0.4 + hh / 2, bz, 0, S.ry, 0); }   // (low: only the gap at the slope's foot, the ridge's own grey above)
    { const [cx, cz] = f(0, -0.35); B.add(sph(), mask, cx, g + 4.3, cz, 0, S.ry, 0, S.w / 2 - 0.65, 4.0, 1.45); }
    { const [cx, cz] = f(0, -0.15); B.add(sph(), mask, cx, g + 6.4, cz, 0, S.ry, 0, S.w / 2 + 0.15, 1.7, 1.3); }
    { const [cx, cz] = f(0, 0.55); B.add(bbox(2.7, 3.0, 1.6, 0.45, 1), mask, cx, g + 1.4, cz, 0, S.ry, 0); }   // the chin
    for (const s2 of [-1, 1]) {
      { const [bx, bz] = f(s2 * 1.95, 1.0); B.add(bbox(3.6, 0.75, 1.15, 0.25, 1), mask, bx, g + 6.75, bz, 0, S.ry - s2 * 0.18, s2 * 0.42); }
      { const [tx, tz] = f(s2 * 3.75, 0.75); B.add(cached('w80d-tip', () => new THREE.ConeGeometry(0.42, 1.5, 6)), mask, tx, g + 7.75, tz, 0, S.ry, -s2 * 0.75); }
      { const [ex, ez] = f(s2 * 1.5, 0.82); B.add(sph(), M.dark, ex, g + 5.75, ez, 0, S.ry, s2 * 0.5, 1.25, 0.72, 0.42); }
      { const [ex, ez] = f(s2 * 1.5, 1.0); B.add(sph(), lava, ex, g + 5.75, ez, 0, S.ry, s2 * 0.5, 1.02, 0.52, 0.3); }
      { const [kx, kz] = f(s2 * 1.75, 0.75); B.add(sph(), mask, kx, g + 3.9, kz, 0, S.ry, -s2 * 0.2, 0.9, 1.25, 0.55); }
    }
    { const [nx, nz] = f(0, 1.15); B.add(cached('w80d-nose', () => new THREE.ConeGeometry(0.55, 2.2, 4)), mask, nx, g + 4.85, nz, -0.22, S.ry + Math.PI / 4, 0); }
    // the door in the chin: a stone frame, a dark reveal, a wooden leaf, the star over it; a worn step before it
    const [dx, dz] = f(0, 1.36);
    B.add(bbox(1.6, 2.3, 0.4, 0.04, 1), M.dark, dx, g + 1.15, dz, 0, S.ry, 0);
    B.add(bbox(2.0, 0.26, 0.5, 0, 1), M.stone, dx, g + 2.42, dz, 0, S.ry, 0);
    for (const s2 of [-1, 1]) { const [jx, jz] = f(s2 * 0.92, 1.4); B.add(bbox(0.26, 2.4, 0.46, 0, 1), M.stone, jx, g + 1.2, jz, 0, S.ry, 0); }
    { const [lx, lz] = f(0, 1.5); B.add(bbox(1.5, 2.2, 0.08, 0, TILE.planks), M.darkWood, lx, g + 1.1, lz, 0, S.ry, 0); }
    { const [sx, sz] = f(0, SWEEP318 ? 1.56 + FACE : 1.56); B.add(cached('w80d-star', () => new THREE.CircleGeometry(0.22, 5)), pm('#bff4ff', 0.4, { emissive: '#40a0d0', emissiveIntensity: 1.0 }), sx, g + 1.75, sz, 0, S.ry, 0); }
    // (P113's door sweep, tests/door-levels.mjs: the step's top stood 0.17 m over the door's foot, the leaf's lowest 17 cm
    //  inside it; its top now 2 cm over the door's foot and the ground before it)
    { const [px, pz] = f(0, 2.1); B.add(bbox(2.6, 0.3, 1.4, 0.06, 1.5), M.stone, px, g - 0.13, pz, 0, S.ry, 0); col({ type: 'box', x: px, z: pz, hw: 1.3, hd: 0.7, rot: S.ry, top: g + 0.02 }); }
    // LBA2's white blocks either side of the door, worn: twelve years of pupils sitting on them
    for (const u of [-2.3, 2.3]) { const [bx, bz] = f(u, 2.4), bg = g;   // (on the hollow's floor, at the door's level)
      B.add(bbox(1.0, 0.95, 1.9, 0.1, 1.5), M.white, bx, bg + 0.47, bz, 0, S.ry, 0); B.add(bbox(1.1, 0.12, 2.0, 0.04, 1), M.stone, bx, bg + 1.0, bz, 0, S.ry, 0); col({ type: 'box', x: bx, z: bz, hw: 0.5, hd: 0.95, rot: S.ry, top: bg + 1.05 }); }
    // the mask's body is solid
    { const [cx, cz] = f(0, 0.3); camVol(col({ type: 'box', x: cx, z: cz, hw: S.w / 2 + 0.1, hd: 1.7, rot: S.ry, top: top, camSkip: true }), 'school face'); }
    fitAdd({ region: 'desert', name: 'the school mask', x: W(S.x, S.z).x, z: W(S.x, S.z).z, ry: S.ry, oy: g, w: S.w, d: S.d, base: -0.4, plinth: 0.2, floor: 0, steps: 0.6, openings: [{ side: 'front', kind: 'door', x0: -1.05, x1: 1.05, y0: 0, y1: 2.6 }] });
    C.schoolSpot = { x: dx, z: dz };
    // twelve years on: the School's board at the valley's mouth, where the way up from the coast comes in
    C.signAt('SCHOOL OF MAGIC', -7.2, -21.0, Math.PI, '#6a4a2a');   // (on the valley's west side: the floor stays clear)
  }
  // ================================================================ Port Ludo: the quay's ticket window, the square's fountain
  // (WORLD-POLISH 0ב, DESERT-CH4-REPAIR's route table: at the ferry quay "a ticket office with a service window", on Port
  //  Ludo's square "a fountain as the landmark; in the drought it serves as a table for the bowls' score". Two pieces, no
  //  more: the town's houses, boards and people are DESERT-73's. The window stands south of the quay street where the pier
  //  meets the sand, its counter to the street; the fountain in the square's open south-west corner, clear of the bowls'
  //  pitch (x −59.4…−53.6 along z −12.6), of kesh4's west wall (x −56) and of the slope west, a 3 m way left past it.
  //  Each is read (desertlife.js dl_wp4kiosk, dl_wp4fountain). Our own shapes. ?wp4town=old)
  if (WP4B.town) {
    // the ticket window: a small stone booth on a plinth that takes the slope, its window and counter facing the street
    { const kx = -85.6, kz = -0.4, w = 2.4, d = 1.8, hs = [H(kx - w / 2, kz - d / 2), H(kx + w / 2, kz - d / 2), H(kx - w / 2, kz + d / 2), H(kx + w / 2, kz + d / 2)];
      const g = Math.max(...hs), lo = Math.min(...hs) - 0.15, wall = M.adobe('#e6d2b2');
      B.add(bbox(w + 0.3, g - lo + 0.12, d + 0.3, 0.04, 1), M.stone, kx, (g + 0.12 + lo) / 2, kz);
      B.add(bbox(w, 2.45, d, 0.05, 1), wall, kx, g + 0.12 + 1.225, kz);
      B.add(bbox(w + 0.4, 0.16, d + 0.5, 0.04, 1), M.roof, kx, g + 2.65, kz + 0.1);
      B.add(bbox(1.3, 0.85, 0.08, 0.02, 1), M.dark, kx, g + 1.45, kz + d / 2 + 0.005);   // (the window, open: its dark)
      for (const s of [-1, 1]) B.add(bbox(0.1, 0.95, 0.12, 0.02, 1), M.darkWood, kx + s * 0.7, g + 1.45, kz + d / 2 + 0.03);
      B.add(bbox(1.6, 0.08, 0.42, 0.02, 1), M.darkWood, kx, g + 1.0, kz + d / 2 + 0.18);   // (its counter)
      B.add(bbox(1.9, 0.05, 0.8, 0.02, 1), M.teal, kx, g + 2.12, kz + d / 2 + 0.36, 0.32, 0, 0);   // (the awning, falling to the street)
      const sign = new THREE.MeshStandardMaterial({ roughness: 0.8, map: ctex('wp4-kiosk', 256, 64, (x, W2, H2) => {
        x.fillStyle = '#2f6a7a'; x.fillRect(0, 0, W2, H2); x.strokeStyle = '#f2e6c8'; x.lineWidth = 4; x.strokeRect(4, 4, W2 - 8, H2 - 8);
        x.fillStyle = '#f2e6c8'; x.font = 'bold 30px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('FERRY TICKETS', W2 / 2, H2 / 2 + 1);
      }, false) });
      B.add(new THREE.PlaneGeometry(1.7, 0.42), sign, kx, g + 2.38, kz + d / 2 + 0.012);
      col({ type: 'box', x: kx, z: kz, hw: w / 2 + 0.15, hd: d / 2 + 0.15, top: g + 2.75, noStand: true });
      R.reads.push({ id: 'wp4kiosk', ...W(kx, kz + d / 2 + 1.0), r: 1.1 });
    }
    // the dry fountain: a round basin, a column and its bowl; the bowls' slate laid across the rim, toward the pitch
    { const fx = -60.4, fz = -15.3, g = Math.min(H(fx - 1.5, fz), H(fx + 1.5, fz), H(fx, fz - 1.5), H(fx, fz + 1.5)) - 0.05;
      B.add(cyl(1.5, 1.6, 0.62, 18, 1.5), M.stone, fx, g + 0.31, fz);
      B.add(cyl(1.22, 1.22, 0.04, 18, 0), pm('#cdb08a', 0.95), fx, g + 0.5, fz);   // (its floor: dry, sand blown in)
      B.add(cyl(0.2, 0.28, 1.2, 10, 1), M.grey, fx, g + 1.1, fz);
      B.add(cyl(0.62, 0.24, 0.26, 14, 1), M.grey, fx, g + 1.82, fz);
      B.add(cyl(0.06, 0.1, 0.36, 8, 0), M.grey, fx, g + 2.12, fz);
      const slate = new THREE.MeshStandardMaterial({ roughness: 0.9, map: ctex('wp4-slate', 128, 96, (x, W2, H2) => {
        x.fillStyle = '#34383a'; x.fillRect(0, 0, W2, H2); x.strokeStyle = 'rgba(240,236,224,0.85)'; x.lineWidth = 2;
        x.beginPath(); x.moveTo(W2 / 2, 8); x.lineTo(W2 / 2, H2 - 8); x.stroke();
        const tally = (x0, y0, n) => { for (let k = 0; k < n; k++) { const gx = x0 + (k % 5) * 7 + Math.floor(k / 5) * 32; x.beginPath(); if (k % 5 === 4) { x.moveTo(gx - 30, y0 + 16); x.lineTo(gx + 2, y0 + 2); } else { x.moveTo(gx, y0); x.lineTo(gx, y0 + 18); } x.stroke(); } };
        tally(10, 20, 9); tally(72, 20, 7); tally(10, 56, 4); tally(72, 56, 6);
      }, false) });
      B.add(bbox(0.95, 0.04, 0.62, 0.01, 1), slate, fx + 0.2, g + 0.64, fz + 1.18);
      B.add(bbox(0.08, 0.03, 0.03, 0.005, 1), M.white, fx + 0.75, g + 0.65, fz + 1.05);   // (a stub of chalk)
      col({ type: 'cyl', x: fx, z: fz, r: 1.6, top: g + 0.62 });
      col({ type: 'cyl', x: fx, z: fz, r: 0.4, top: g + 2.3, noStand: true });
      R.reads.push({ id: 'wp4fountain', ...W(fx + 2.3, fz - 0.2), r: 1.1 });
    }
  }

  // ================================================================ the cemetery before the School (WORLD-POLISH 0ב)
  // (the owner's brief, DESERT-CH4-REPAIR §3: "the way should start at the cemetery, not at a School door in the middle of
  //  town". LBA2's scene 61 is the cemetery and the School together: the valley south of the face, between two gateways.
  //  From the original's numbers (tools/worldscore/ref/desert.json, in our frame): the north gateway (posts 61/62 at x −0.7
  //  and −4.6, z −11; its wall 54 and crest 63) at the valley's narrow before the School, the south one (x −0.4…3.4,
  //  z −29.5) in its mouth from the coast; between them three gravestones (58), a tomb (57), an obelisk (56) and the
  //  leaning red tree (59/60: its crown 2.7 m off its foot). The original's second red tree stood where the crew's tower is
  //  now (S28 moved there 15.11): not built. A low wall closes the north narrow either side of its gateway, up the slopes,
  //  so the gateway is the way through and not a frame in open sand. All in the island's batch, its own stone and two
  //  materials of its own (the tree's bark and leaves). ?wp4cem=old)
  if (WP4B.cem) {
    const ston = M.stone, grey = M.grey;
    const gateway = (x0, x1, z) => {   // posts at x0 and x1 (their middles), across z
      const g0 = H(x0, z), g1 = H(x1, z), top = Math.max(g0, g1) + 3.0, cx = (x0 + x1) / 2;
      for (const [px, pg] of [[x0, g0], [x1, g1]]) {
        B.add(bbox(1.0, top - pg + 0.4, 0.9, 0.06, TILE.stone), grey, px, pg - 0.4 + (top - pg + 0.4) / 2, z);
        B.add(bbox(1.2, 0.2, 1.1, 0.03, 1), ston, px, pg + 0.05, z);   // (its foot)
        col({ type: 'box', x: px, z, hw: 0.5, hd: 0.45, top: top + 0.5 });
      }
      B.add(bbox(Math.abs(x1 - x0) + 1.3, 0.45, 1.0, 0.05, TILE.stone), ston, cx, top + 0.22, z);   // the lintel
      B.add(bbox(1.7, 0.35, 0.8, 0.05, 1), grey, cx, top + 0.62, z); B.add(bbox(0.9, 0.45, 0.6, 0.08, 1), grey, cx, top + 1.0, z);   // the crest
      B.add(cached('w80d-star', () => new THREE.CircleGeometry(0.22, 5)), pm('#bff4ff', 0.4, { emissive: '#40a0d0', emissiveIntensity: 1.0 }), cx, top + 0.95, z - 0.31, 0, Math.PI, 0);   // (the School's star, toward the coast)
      // (the lintel a camera volume: walking through, the follow camera rises over it, as over the island's other tall solids)
      occCollider(roomOcc(R, C.terrain), { type: 'box', ...W(cx, z), hw: Math.abs(x1 - x0) / 2 + 0.65, hd: 0.5, rot: 0, bottom: top, top: top + 1.25 }, { name: 'cemetery gateway' });   // (not a collider: the opening stays open)
    };
    gateway(-4.6, -0.7, -11.05);
    gateway(-0.4, 3.4, -29.6);
    // the north narrow's low wall either side of its gateway, up to where the slopes close it
    for (let x = -12.7; x < -5.3; x += 2.1) lowWall(x + 1.05, -11.05, 2.12, 0, 1.0, ston);
    for (let x = -0.1; x < 3.0; x += 2.1) lowWall(x + 1.05, -11.05, 2.12, 0, 1.0, ston);
    // and the south gateway's, over the bumps either side of the valley's mouth (a way round its west post otherwise)
    for (const x of [-4.05, -1.95, 4.95]) lowWall(x, -29.6, 2.12, 0, 1.0, ston);
    // the graves: [x, z, width, height, depth, turn]
    const stone = (x, z, w, h, d, ry) => { const g = H(x, z); B.add(bbox(w, h + 0.3, d, Math.min(0.12, w * 0.2), 1), grey, x, g - 0.3 + (h + 0.3) / 2, z, 0, ry, 0); B.add(bbox(w + 0.25, 0.12, d + 0.5, 0.03, 1), ston, x, g + 0.03, z + 0, 0, ry, 0); col({ type: 'box', x, z, hw: w / 2 + 0.05, hd: d / 2 + 0.05, rot: ry, top: g + h, noStand: true, seeThrough: true }); };
    stone(-7.1, -18.9, 1.18, 1.3, 0.3, Math.PI / 2);
    stone(-4.9, -14.7, 1.18, 1.3, 0.3, 0);
    stone(-1.8, -20.5, 1.18, 1.3, 0.3, 0);
    stone(-6.4, -16.4, 0.8, 0.9, 0.25, 0.08); stone(-3.6, -15.2, 0.8, 0.85, 0.25, -0.06);   // (two small ones of ours in the row)
    { const x = -6.9, z = -22.8, g = H(x, z); B.add(bbox(0.9, 0.7, 2.0, 0.05, 1), grey, x, g + 0.2, z); B.add(bbox(1.05, 0.12, 2.15, 0.03, 1), ston, x, g + 0.6, z); col({ type: 'box', x, z, hw: 0.5, hd: 1.05, top: g + 0.66 }); }   // the tomb
    { const x = -1.3, z = -17.0, g = H(x, z);   // the obelisk on its plinth
      B.add(bbox(1.1, 0.5, 1.1, 0.04, 1), ston, x, g + 0.1, z); B.add(cached('wp4-obelisk', () => new THREE.CylinderGeometry(0.22, 0.36, 2.5, 4, 1).rotateY(Math.PI / 4).translate(0, 1.25, 0)), grey, x, g + 0.35, z);
      B.add(cached('wp4-pyr', () => new THREE.ConeGeometry(0.25, 0.35, 4).rotateY(Math.PI / 4)), grey, x, g + 3.02, z); col({ type: 'box', x, z, hw: 0.55, hd: 0.55, top: g + 3.2, noStand: true }); }
    { const x = -3.8, z = -19.8, g = H(x, z), dx = -1.2, dy = 4.6, dz = -2.4, L = Math.hypot(dx, dy, dz);   // the red tree, leaning south-west
      const bark = tm('wood', { color: '#7a4a32' }), leaf = pm('#b25a3c', 0.9);
      B.add(cached('wp4-trunk', () => new THREE.CylinderGeometry(0.16, 0.3, 1, 7).translate(0, 0.5, 0)), bark, x, g - 0.2, z, Math.atan2(dz, dy), 0, -Math.asin(dx / L), 1, L + 0.2, 1);
      const cx = x + dx, cy = g + dy, cz = z + dz;
      for (const [ox, oy, oz, s] of [[0, 0.35, 0, 1.05], [0.75, 0.05, 0.4, 0.75], [-0.7, 0.1, -0.35, 0.8], [0.15, 0.8, -0.25, 0.7]]) B.add(cached('w80d-sphere', () => new THREE.SphereGeometry(1, 18, 14)), leaf, cx + ox, cy + oy, cz + oz, 0, 0, 0, s, s * 0.62, s);
      col({ type: 'cyl', x, z, r: 0.35, top: g + 2.0, noStand: true }); }
    R.cemetery = { north: W(-2.65, -11.05), south: W(1.5, -29.6) };
  }
  // ================================================================ the pupils' yard behind the School: Tali's court (P83)
  // (COURT above: the old court's walls, moved with it. Two whitewashed blocks as the pool mask's (bodies 46, which stay
  //  there), their faces the court's wall; on its east side a rock in the School's old rock wall's stone, where that
  //  wall closed the old court, and the boulder at its corner (COURT_ROCKS, drawn with the island's rocks). In the
  //  island's batch, with its own materials: no draw call added)
  {
    const at = (x, z) => [x + COURT.dx, z + COURT.dz], g = COURT.g, rock = M.cliff;   // (the old School rock wall's own material: no new draw call)
    for (const [x0, z0] of [[-74.7, -72.4], [-78.2, -72.7]]) {
      const [bx, bz] = at(x0, z0);
      B.add(bbox(2.95, 2.95, 3.93, 0.08, 1.5), M.white, bx, g + 1.2, bz); B.add(bbox(3.15, 0.2, 4.13, 0.04, 1), M.stone, bx, g + 2.75, bz);
      col({ type: 'box', x: bx, z: bz, hw: 1.5, hd: 2.0, top: g + 2.85 });
    }
    { const [x0, z0] = at(-72.7, -77.345), [x1, z1] = at(-70.1, -68.055), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;   // (the old rock wall's face on the court, x −72.7)
      B.add(bbox(x1 - x0 + 0.06, 4.0, z1 - z0, 0.2, TILE.cliff), rock, cx - 0.03, g + 1.6, cz);
      // (its top stepped and turned a little: a rock, not a box)
      B.add(bbox(1.8, 1.5, 4.6, 0.25, TILE.cliff), rock, cx + 0.35, g + 3.9, cz + 1.4, 0.05, 0.1, -0.06);
      B.add(bbox(1.5, 1.0, 2.6, 0.2, TILE.cliff), rock, cx + 0.2, g + 3.7, cz - 2.6, -0.04, -0.15, 0.05);
      col({ type: 'box', x: cx, z: cz, hw: (x1 - x0) / 2, hd: (z1 - z0) / 2, top: g + 3.6 }); }
  }
  for (const [x, z] of [[-55.45, -73.9], [-58.1, -74.1]]) {   // (PLACE-3: the first 0.25 m east: it stood 9 cm in the planter's box)
    const g = H(x, z); B.add(lathe([[0.01, 0], [0.26, 0.05], [0.34, 0.4], [0.2, 0.75], [0.17, 0.86], [0.2, 0.92]], 12, 0), pm('#c86a3a', 0.85), x, g, z); col({ type: 'cyl', x, z, r: 0.35, top: g + 0.9, noStand: true, seeThrough: true }); }
  // the two standing figures on the knolls west of the village (bodies 0 and 33), looking out over the beach
  domeFigure(-117.8, -31.9, Math.PI / 2, 5.18, M.red);
  domeFigure(-83.3, -31.9, Math.PI * 0.75, 5.18, M.green);

  // ================================================================ north of the post: the twin pillars and the old corral
  {
    ballPillar(55.7, -54.1, Math.PI / 2, 5.15);
    ballPillar(51.4, -54.5, Math.PI / 2, 5.15);
    figure(55.7, -54.1); figure(51.4, -54.5);
    for (const [x, z, ry] of [[55.3, -52.6, 0], [54.0, -51.4, Math.PI / 2], [51.8, -51.6, Math.PI / 2]]) lowWall(x, z, 2.12, ry, 1.4, M.stone);
    // the fences (bodies 78) on the original's lines: along z (turn 0/180) and along x (90/270), the gate (84) left open
    const NS = [[43.6, -57.0], [60.6, -55.6], [43.9, -60.3], [44.2, -63.5], [44.4, -66.8], [44.7, -70.0], [45.0, -73.3], [45.3, -76.5], [45.6, -79.8], [64.1, -58.6], [64.4, -61.8], [64.6, -65.1], [64.9, -68.3], [61.9, -71.9], [62.2, -75.1], [62.5, -78.4], [62.8, -81.6], [63.1, -84.9], [54.5, -68.7], [54.2, -65.4], [53.9, -62.2]];
    const EW = [[44.8, -55.0], [62.5, -56.8], [63.2, -69.9], [46.7, -71.2], [50.0, -70.9], [53.2, -70.7], [51.9, -60.9], [48.7, -61.2]];
    for (const [x, z] of NS) rail(x, z, 3.24, Math.PI / 2);
    for (const [x, z] of EW) rail(x, z, 3.24, 0);
    { const g = H(45.7, -61.5); for (const s of [-1, 1]) { B.add(cyl(0.08, 0.09, 1.5, 7), M.darkWood, 45.7, g + 0.7, -61.5 + s * 1.5); } B.add(bbox(0.08, 0.08, 2.84, 0, 1), M.wood, 45.0, g + 1.0, -61.5, 0, 0, 0.35); }   // the gate, swung open
    trough(46.9, -54.0, 0); trough(58.8, -53.2, 0); trough(49.6, -67.5, 0, 2.6);   // (PLACE-3: the first two along the ridges they stood across: one end of each hung 0.8–1 m over the slope; the third, by the tank, as it was)
    // the water tank on posts (body 83) and the lean-to (85–90)
    { const x = 49.4, z = -65.0, g = H(x, z); for (const [dx, dz] of [[-0.9, -1.1], [0.9, -1.1], [0.9, 1.1], [-0.9, 1.1]]) B.add(cyl(0.09, 0.1, 3.0, 6), M.darkWood, x + dx, g + 1.5, z + dz); B.add(cyl(1.1, 1.1, 1.7, 16, 1.5, false), tm('planks', { color: '#b88a5a' }), x, g + 3.85, z); for (const y of [3.2, 4.5]) B.add(new THREE.TorusGeometry(1.12, 0.04, 6, 24).rotateX(Math.PI / 2), M.iron, x, g + y, z); col({ type: 'box', x, z, hw: 1.2, hd: 1.3, top: g + 5.0, noStand: true, seeThrough: true }); }
    { const x = 60.0, z = -75.2, g = H(x, z); for (const [dx, dz] of [[-1.7, -1.0], [1.7, -1.0], [-1.7, 1.0], [1.7, 1.0]]) B.add(cyl(0.08, 0.09, 2.4, 6), M.darkWood, x + dx, g + 1.2, z + dz); B.add(bbox(4.1, 0.1, 2.6, 0, 1), M.plank, x, g + 2.42, z, 0.12, 0, 0); B.add(bbox(4.3, 2.3, 0.25, 0.05, 2.2), M.adobe('#e6b07e'), x, g + 1.15, z + 1.15); col({ type: 'box', x, z: z + 1.15, hw: 2.15, hd: 0.15, top: g + 2.3, noStand: true, seeThrough: true }); }
    C.palm(56.1, -80.9, 1.0, 1.4); C.palm(60.4, -82.9, 0.9, 3.1); C.palm(49.2, -74.4, 1.05, 0.2);
  }

  // ================================================================ the gateway over the track to the dig (body 64)
  {
    // centred on the track's last leg ((36, 22) → (44, 25)): two stone posts 4.5 m either side of its line, the lintel over
    const ax = 36, az = 22, bx = 44, bz = 25, L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
    const t = ((43.0 - ax) * ux + (26.3 - az) * uz), cx = ax + ux * t, cz = az + uz * t, ry = -Math.atan2(uz, ux);
    const ph = 7.0, g = Math.max(H(cx + uz * 4.5, cz - ux * 4.5), H(cx - uz * 4.5, cz + ux * 4.5));
    for (const s of [-1, 1]) {
      const px = cx - uz * s * 4.5, pz = cz + ux * s * 4.5, pg = H(px, pz);
      // (P65-2 OVERLAP-SWEEP: the post ends 5 cm inside its cap: its top lay in the cap's top face round the beam's foot,
      //  peach and grey fighting there)
      B.add(bbox(1.1, ph + 0.35 + (g - pg), 1.1, 0.06, TILE.stone), M.peach, px, pg - 0.4 + (ph + 0.35 + (g - pg)) / 2, pz, 0, ry, 0);   // (DESERT-ART 2: peach posts)
      B.add(bbox(1.4, 0.3, 1.4, 0.04, 1), M.grey, px, pg + 0.1, pz, 0, ry, 0);
      B.add(bbox(1.35, 0.4, 1.35, 0.04, 1), M.grey, px, g + ph - 0.2, pz, 0, ry, 0);
      col({ type: 'box', x: px, z: pz, hw: 0.6, hd: 0.6, rot: ry, top: g + ph + 1.4 });
    }
    // (DESERT-ART 2: LBA2's beam is chequered black and white, two squares deep (body 64); it was plain stone under a
    //  grey cap with seven discs)
    B.add(bbox(8.99 + 1.4, 1.42, 0.6, 0.12, 1.42), M.checker, cx, g + ph + 0.71, cz, 0, ry + Math.PI / 2, 0);
    R.gateway = W(cx, cz);
  }

  // ================================================================ small things where the original's cells are fuller than ours
  // (docs/WORLD_SIMILARITY.md, the objects part): water jars at the big houses' doors,
  // Hesk's spare gear by his berth, a palm grove with its rocks on the south-west shore where the School's mesa stood,
  // barrels and sacks in the corral, jars by Kesh's south houses. Each a collider of its kind (a jar or a crate stops
  // him; a sack is stepped over).
  // (PLACE-3: each on the lowest ground under its footprint, not the ground at its middle: on a slope one side stood
  //  16–65 cm in the air; rather a little sunk in the sand than floating)
  const gLow = (x, z, r) => { let g = H(x, z); for (let k = 0; k < 8; k++) g = Math.min(g, H(x + Math.cos(k * Math.PI / 4) * r * 0.8, z + Math.sin(k * Math.PI / 4) * r * 0.8)); return g; };
  // (PROPS-613: ORDER-130's jars in the game's three glazes, barrel and grain sack, on the game's shared vertex-colour
  //  material: the glazes' and the sack's own materials go; the same colliders)
  const JAR613 = { '#c86a3a': 'jarTerracotta', '#d8a050': 'jarOchre', '#a85030': 'jarRust' };
  const jar = (x, z, c = '#c86a3a', k = 1) => { const g = gLow(x, z, 0.34 * k), kg = geo613(130, JAR613[c] || 'jarTerracotta'); if (kg) B.add(kg, mat613(), x, g, z, 0, 0, 0, k); else B.add(lathe([[0.01, 0], [0.26, 0.05], [0.34, 0.4], [0.2, 0.75], [0.17, 0.86], [0.2, 0.92]], 12, 0), pm(c, 0.85), x, g, z, 0, 0, 0, k); col({ type: 'cyl', x, z, r: 0.35 * k, top: g + 0.9 * k, noStand: true, seeThrough: true }); };
  // (PROPS-138B: ORDER-138's crate, boards with a frame, corner irons and a lid, 0.8 m: to the old crate's size)
  const crate = (x, z, ry, s = 0.8) => { const g = gLow(x, z, s * 0.7), kc = geo613(K138.desert, 'oldCrate'); if (kc) B.add(kc, mat613(), x, g, z, 0, ry, 0, s / 0.8); else B.add(bbox(s, s, s, 0, 1), M.plank, x, g + s / 2, z, 0, ry, 0); col({ type: 'box', x, z, hw: s / 2, hd: s / 2, rot: ry, top: g + s }); };
  const barrel = (x, z) => { const g = gLow(x, z, 0.3), kg = geo613(130, 'barrel'); if (kg) B.add(kg, mat613(), x, g, z); else { B.add(cyl(0.3, 0.27, 0.86, 12, 1), M.wood, x, g + 0.43, z); for (const hy of [0.16, 0.7]) B.add(cyl(0.305, 0.305, 0.05, 12, 0), M.iron, x, g + hy, z); } col({ type: 'cyl', x, z, r: 0.31, top: g + 0.88 }); };
  const sack = (x, z, ry) => { const g = gLow(x, z, 0.4), kg = geo613(130, 'sack'); if (kg) B.add(kg, mat613(), x, g, z, 0, ry, 0); else B.add(cached('w80d-sack', () => new THREE.SphereGeometry(0.42, 10, 7).scale(1, 0.62, 0.8)), pm('#d8c49a', 0.95), x, g + 0.24, z, 0, ry, 0); col({ type: 'cyl', x, z, r: 0.4, top: g + 0.45, seeThrough: true }); };
  // S40: jars by its door and along its garden wall, a woodpile and crates in the yard
  for (const [x, z, c] of [[-40.6, -41.2, '#c86a3a'], [-40.6, -36.3, '#d8a050'], [-34.4, -44.2, '#a85030'], [-36.2, -44.3, '#c86a3a'], [-38.0, -44.4, '#d8a050']]) jar(x, z, c);
  // (WEDGE-612: the first crate 0.5 m from the cart, turned 17° to it, made a wedge that held him; now square against its side, the second square on it)
  if (WEDGE612) { crate(-30.6, -41.35, 0); crate(-31.3, -40.6, 0, 0.7); }   // (the pair touching, square to each other and the cart)
  else { crate(-31.2, -41.6, 0.3); crate(-31.3, -40.6, 0.3, 0.7); } barrel(-31.0, -36.8); sack(-33.0, -35.2, 0.4); sack(-33.85, -35.3, 1.2);   // (PLACE-3: the second 0.3 m off the house: 23 cm in its wall)
  // Hesk's berth: spare gear east of the yacht's stop (clear of its lines, the board and the poles)
  // (PLACE-3: on the ridge's gentler foot south of the sail: on its crest the crates and the barrels stood 20–65 cm over
  //  one side)
  for (const [x, z] of [[-14.0, 4.5], [-13.4, 5.1]]) barrel(x, z);
  crate(-15.7, 4.3, 0.2); crate(-15.0, 5.1, 0.2, 0.7); sack(-15.6, 5.9, 0.9);
  { const g = H(-12.6, 0.2); B.add(cyl(0.22, 0.22, 3.6, 8, 1), tm('planks', { color: '#e8d8b8' }), -12.6, g + 0.25, 0.2, 0, 0, Math.PI / 2); col({ type: 'box', x: -12.6, z: 0.2, hw: 1.8, hd: 0.25, top: g + 0.45, seeThrough: true }); }   // (a rolled sail; all of it south of the track and the yacht's lines)
  // the south-west shore where the School's mesa stood: a grove of palms among rocks (the original has its trees there)
  for (const [x, z, s, ry] of [[-70.5, 38.5, 1.0, 0.4], [-66.2, 42.8, 1.1, 2.2], [-73.4, 44.6, 0.9, 1.1], [-68.0, 48.2, 1.0, 3.5], [-62.8, 38.0, 0.95, 5.0]]) C.palm(x, z, s, ry);
  // the corral: barrels and sacks by the troughs
  barrel(50.8, -56.6); barrel(51.6, -57.0); sack(47.2, -57.4, 0.3); sack(48.0, -58.1, 1.5); crate(57.4, -58.2, 0.4); crate(58.3, -58.2, 0.4, 0.7);
  // Kesh's south houses: jars at their corners (clear of their doors, the containers and the people's places)
  for (const [x, z, c] of [[-33.0, 12.4, '#d8a050'], [-32.4, 13.2, '#c86a3a'], [-39.4, 18.2, '#a85030'], [-46.6, 19.4, '#d8a050'], [-47.6, 19.15, '#c86a3a']]) jar(x, z, c, 0.9);   // (PLACE-3: the last one out of the house's back wall: 41 cm in it)

  const own = (id) => { const d = R.shutDoors.find((e) => e.id === id); if (d) d.own = true; return d || null; };
  // ================================================================ DESERT-73 (?desert73=new): the Hacienda, LBA2's scene 24
  // (the walled block DECLUTTER cut on 3.11, back with a use: desert73.js HACIENDA). The original's numbers put the bar
  // house (body 95) 4.46 m along x and 7.43 m along z, the guest house (body 94) 6.69 × 7.43, both on the 1.71 m terrace;
  // the cut code had them turned a quarter. All three of scene 24's door zones are the bar's: its east door leads in
  // (ihomes.js 'hacienda': the owner behind the counter), the roof's hatch and the north door stay as they are. The guest
  // house is shut (its sign and line: ihomes.js EXCEPT). Only materials the island already draws with (no draw call added).
  if (D73) {
    const { bar: Hb, guest: Hg, yard: Y, well: Wl, sage } = HACIENDA;
    const guest = adobe({ name: 'hacienda guest', x: Hg.x, z: Hg.z, w: Hg.w, d: Hg.d, h: Hg.h, ry: 0, tint: '#eab496', shutter: '#c84a3a', door: { side: 'front', u: -0.8 }, shut: true,
      windows: [{ side: 'front', u: 1.8 }, { side: 'front', u: 1.8, up: true }, { side: 'front', u: -2.2, up: true }, { side: 'left', u: 1.4 }, { side: 'left', u: -1.6, up: true }, { side: 'right', u: 2.0, up: true }, { side: 'back', u: 1.2, up: true }] });
    const bar = adobe({ name: 'hacienda', x: Hb.x, z: Hb.z, w: Hb.w, d: Hb.d, h: Hb.h, ry: 0, tint: '#eab496', shutter: '#c84a3a', door: { side: 'right', u: 1.5 }, shut: true, lived: true, domes: [],
      windows: [{ side: 'right', u: -2.6 }, { side: 'front', u: 0.8 }, { side: 'back', u: -0.9 }] });
    // the yard walls joining the two houses (bodies 98, 99) and the well in the yard (100)
    // (ESMER-613, ?esmer613=old: both whole, the yard shut in: the south wall has its old gate's gap back, a plank leaf
    //  swung open flat against it, so the yard and its iron door, the Esmer base's second way out, are reached on foot:
    //  esmer202.js EB.yard.gate)
    if (!E613) for (const z of [Y.z0, Y.z1]) lowWall((Y.x0 + Y.x1) / 2, z, Y.x1 - Y.x0 - 0.1, 0, 2.6, M.peach);
    else {
      const a = Y.x0 + 0.05, b = Y.x1 - 0.05, { x0: g0, x1: g1 } = EB.yard.gate, z = Y.z1;
      lowWall((Y.x0 + Y.x1) / 2, Y.z0, Y.x1 - Y.x0 - 0.1, 0, 2.6, M.peach);
      lowWall((a + g0) / 2, z, g0 - a, 0, 2.6, M.peach); lowWall((g1 + b) / 2, z, b - g1, 0, 2.6, M.peach);
      for (const x of [g0 - 0.12, g1 + 0.12]) { const g = H(x, z); B.add(bbox(0.36, 3.0, 0.5, 0.04, 1), M.stone, x, g + 1.5, z); col({ type: 'box', x, z, hw: 0.18, hd: 0.25, top: g + 3.0, noStand: true }); }
      { const g = H(g1 + 0.9, z + 0.3); B.add(bbox(1.4, 1.9, 0.07, 0.01, 0.6), M.plank, g1 + 0.95, g + 1.05, z + 0.29); for (const y of [0.45, 1.65]) B.add(bbox(1.42, 0.12, 0.04, 0, 0.5), M.darkWood, g1 + 0.95, g + y, z + 0.34); col({ type: 'box', x: g1 + 0.95, z: z + 0.3, hw: 0.72, hd: 0.07, top: g + 2.0, noStand: true }); }
    }
    { const { x, z } = Wl, g = guest.gy; B.add(cyl(1.0, 1.1, 0.9, 14, 1.5), M.stone, x, g + 0.45, z); B.add(cyl(0.72, 0.72, 0.2, 14, 0), M.dark, x, g + 0.85, z); for (const s of [-1, 1]) B.add(cyl(0.07, 0.07, 2.2, 6), M.darkWood, x + s * 0.9, g + 1.1, z); B.add(bbox(2.1, 0.12, 0.3, 0, 1), M.darkWood, x, g + 2.2, z); col({ type: 'cyl', x, z, r: 1.1, top: g + 0.9, noStand: true }); }
    // the roof's hatch (scene 24's door zone at 5.42 m, the roof's south-west corner): a low wooden lid on a kerb
    { const g = bar.gy + Hb.h; B.add(bbox(1.1, 0.3, 1.1, 0.03, 1), M.stone, 51.0, g + 0.2, -115.6); B.add(bbox(0.95, 0.08, 0.95, 0, 0.6), M.plank, 51.0, g + 0.38, -115.6, 0, 0.12, 0); }
    // twelve years: the bar's crates by its north wall (body 39), a cart's load by the east path (body 36), jars under the
    // yard walls, the guest house's ground-floor window boarded
    // (WEDGE-613: the two crates stood 0.6 m off the bar's north wall, turned, the first 0.5 m from the yard wall's end: he
    //  was held between them (3450.8-3451.5, -122.2). They stand square against the bar's wall now, the first against the
    //  yard wall's end, the second against the first. ?wedge613=old)
    if (WEDGE613) { const n = Hb.z - Hb.d / 2; crate(Y.x1 + 0.35, n - 0.4, 0); crate(Y.x1 + 1.1, n - 0.35, 0, 0.7); }
    else { crate(51.4, -123.0, 0.2); crate(52.3, -123.1, 0.5, 0.7); }
    crate(56.4, -115.6, 0.3); crate(56.5, -114.7, 0.3, 0.7);
    for (const [x, z, c] of [[44.6, -121.4, '#c86a3a'], [45.4, -121.5, '#d8a050'], [48.8, -115.9, '#a85030'], [49.6, -116.0, '#c86a3a']]) jar(x, z, c, 0.9);
    { const [x, z] = [Hg.x + 1.8, Hg.z + Hg.d / 2 + 0.2], g = guest.gy; for (const t of [-0.22, 0.22]) B.add(bbox(1.0, 0.12, 0.06, 0, 0.6), M.plank, x, g + 2.0 + t, z, 0, 0, t * 0.7); }
    // (WORLD-POLISH stage 2, ?wphac=old: the guest wing is being mended, not left dead beside a bar whose board says OPEN:
    //  a stack of new planks on the ground west of its door, clear of the way in; its sign and line: ihomes.js)
    if (WP4B.hac) { const x = Hg.x - 2.8, z = Hg.z + Hg.d / 2 + 0.55, g = Math.min(H(x - 1.1, z), H(x + 1.1, z));
      for (let i = 0; i < 5; i++) B.add(bbox(2.2, 0.06, 0.22, 0.01, 1), M.plank, x + (i % 2) * 0.05, g + 0.04 + i * 0.065, z + (i - 2) * 0.03, 0, (i - 2) * 0.02, 0);
      for (const dx of [-0.8, 0.8]) B.add(bbox(0.1, 0.08, 0.4, 0.01, 1), M.darkWood, x + dx, g + 0.36, z);
      col({ type: 'box', x, z, hw: 1.15, hd: 0.25, top: g + 0.4 }); }
    for (const [x, z, ry] of [[36.5, -125.0, 0], [55.2, -112.6, 0]]) hornedPillar(x, z, ry, 4.25);
    C.palm(47.0, -126.8, 1.0, 0.9); C.palm(43.2, -112.0, 1.05, 2.0); C.palm(59.0, -122.5, 0.95, 4.1); C.palm(41.4, -127.1, 0.9, 1.6); C.palm(49.7, -108.5, 1.0, 5.0);
    R.hacienda = { door: own('hacienda'), guest: own('hacienda guest'), gy: bar.gy, roofY: bar.gy + Hb.h + 0.07, sage: W(sage.x, sage.z),
      sign: { x: Hb.x + Hb.w / 2, z: -117.6, y: bar.gy + 2.0 } };
  }

  // ================================================================ the condenser hall's door: Kesh's patch (WORLD-POLISH stage 2)
  // (Appendix B §B: "at the entrance old metal, and on it a new patch of Kesh's". desert.js builds the hall and its rusted
  //  leaf; once chapter 5's dig has cleared the drift (steam.js: setDrift(false), from c5_dug on), Kesh's repair shows: a
  //  sheet painted Kesh's blue bolted over the leaf and a fresh plank post beside the door. Three meshes in a group of
  //  their own (they come and go with the drift). ?wpcond=old)
  if (WP4B.cond && R.ruins?.setDrift) {
    const o = W(0, 0), rx = R.ruins.x - o.x, rz = R.ruins.z - o.z, gy = H(rx, rz), a = 0.6, nx = Math.sin(a), nz = Math.cos(a);
    const patch = new THREE.Group(); patch.visible = false; C.group.add(patch);
    const put = (geo, mat, x, y, z, ry) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; patch.add(m); };
    const lx = rx - 0.6 + nx * 0.08, lz = rz + 1.3 + nz * 0.08;   // (the leaf: desert.js, (−0.6, +1.3) off the hall's middle, turned 0.6)
    put(bbox(1.0, 1.15, 0.03, 0.01, 1), pm('#2f7a9a', 0.6, { metalness: 0.3 }), lx, gy + 1.3, lz, a);
    for (const dy of [0.3, 2.3]) put(bbox(1.08, 0.05, 0.04, 0.005, 1), M.iron, lx, gy + dy, lz + nz * 0.01, a);
    put(bbox(0.2, 2.3, 0.1, 0.01, 1), M.plank, rx + 1.4, gy + 1.15, rz + 1.32, 0);
    const s0 = R.ruins.setDrift.bind(R.ruins);
    R.ruins.setDrift = (b) => { s0(b); patch.visible = !b; };
  }

  // PURPOSES (3.11.2026): the three old doors kept are lived in; their doors are story/purposes.js's (d.own: no "Locked.")
  R.oldHomes = { s40: own('house s40'), s28: own('s28'), hall: own('hall') };
  R.school = W(SCHOOL_SITE.x, SCHOOL_SITE.z);
}
