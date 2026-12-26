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
import { WAYSIN2312, putWayIn } from './waysin2312.js';   // (DOORS-2312: a passage to see into, no flat dark sheet)
import * as THREE from 'three';
import { crystalGem, linkedCore, asShell } from './crystallook.js';
import { LAMP } from './desertbits2112.js';
import { PALM2412 } from './fix2412.js';
import { tm, pm, ctex, bbox, cyl, lathe, tube, cached, frame, scaleUV, TILE } from './kit.js';
import { fitAdd } from './worldfit.js';
import { PATHBITS } from './stone1412.js';   // (PATHBITS-2412: the School's face, lost behind a comment)
import { roomOcc, occCollider } from './roomocc.js';
import { DAO } from './aobake.js';   // (DESERTAO-2212: the Hacienda's two houses handed to deserthac2112build.js, which shades them)
import { HAC } from './deserthac2112.js';   // (DESERTHAC-2112: the yard's walls, the fountain for the well, the guest house's arched west windows: deserthac2112build.js)
import { D73, HACIENDA } from './desert73.js';   // (DESERT-73, ?desert73=new: the Hacienda)
import { DL2112 } from './desertleft2112.js';   // (DESERTLEFT-2112: the Hacienda's well on the yard's ground)
import { E613, EB } from './esmer202.js';   // (ESMER-613, ?esmer613=old: the yard's south wall whole)
import { rng, smoothstep } from '../engine/math.js';
import { SWEEP318, alt, FACE, parapetWalls } from '../engine/sweep318.js';
import { WEDGE613 } from './wedge613.js';   // (WEDGE-613: the bar's crates against its north wall)
import { WEDGE612 } from './wedge612.js';   // (WEDGE-612: the yard's crate square against the cart)
import { DP4 } from './desertpolish4.js';   // (DESERT-POLISH-4: that crate out of the cart's side)
import { geo613, mat613, K138 } from './props613.js';   // (PROPS-613: ORDER-130's jars, barrels, sacks and troughs; ?props130=old: the code-built ones. PROPS-138B: ORDER-138's crate; ?props138b=old)
import { KEY141 } from './vehicles141.js';
import { DP2 } from './desertpolish2.js';   // (DESERT-POLISH-2: the plain wall's collider at its face)
import { DBRK } from './desertbreak.js';
import { STAIR1812, stair1812 } from './stair1812.js';   // (STAIR-1812b: the forecourt's and the plaza's steps as one built stair; ?stair1812=old)
import { W167T, courtStores167, GEAR167 } from './world167t.js';   // (WORLD-167t: the court's stores, Hesk's gear at the camp stop; ?world167=old)
const R161 = typeof location === 'undefined' || !/[?&]rooms161=old\b/.test(location.search);   // (rooms161.js's switch, read here: no import cycle)   // (DESERT-BREAK: the Hacienda bar's roof deck)
import { DP1, DP1FIX, dp1Pave } from './desertpolish1.js';   // (DESERT-POLISH-1: one stone face; ?desertpolish1=old)   // (VEHICLES-141: the hand cart by house S40; ?vehicles141=old: the code-built one)
import { TEX2612, area2612, mat2612, clad2612 } from '../engine/tex2612.js';
import { maskCut, doorLeaf, bigStones } from './mask2612.js';
if (!WAYSIN2312) area2612('desert', ['door']);   // (the leaf shows only without the way in)   // (TEX-2612: carved and dressed stone; ?tex2612=old)
import { BUSY1812, B18 } from './busy1812.js';   // (BUSY-1812: the grey tower's and horned pillars' larger bricks; ?busy1812=old)
import { W1812, kitWater, stillWater } from './oldwater.js';   // (WATER-1812: the kit trough's water; ?water1812=old)
// (DESERT-1812 D0: the places are their districts' files now, desert1812/*.js; the names here as before)
import { SCHOOL_SITE, SCHOOL_DOOR, SCHOOL_DOORWAY, HALL, HALL_OLD, hallAt, BUNKHOUSE, COURT, COURT_YARD, D4, WALL_GROUND, SCHOOL_SIGN } from './desert1812/crater.js';
import { MASK_SITE, POOL, RILL, FORECOURT, PLAZA, HARBOUR_FIGURES, D5, GREEN_LH, RED_LH } from './desert1812/harbour.js';
import { DLT2112 } from './desertlast2112.js';
import { KESH_LIGHTS } from './desert1812/kesh.js';
import { CRATES2112, ODDSTEPS2112 } from './desertown2112.js';   // (DESERTOWN-2112: the crane's quay's cubes; the plaza's stair; ?crates2112=old, ?oddsteps2112=old)
import { DT2 } from './deserttown2.js';   // (DESERTTOWN2-2112: the plaza is LBA2's landing: no low wall across its two lanes; ?deserttown2=old)
import { HF, LV } from './desertflat.js';
import { WALLLINE } from './desertline2312.js';
import { FQB, FQ_LINES, fqTopAt } from './desertquay2112.js';   // (FERRYQUAY-2112b: the basin's quay ring: the parapet on its brink, the stair from its wall, no grey ring under it)   // (ODDSTEPS-2112: the levels the plaza's stair joins)
import { CORRAL, CAMP_GEAR, D3 } from './desert1812/extras.js';
import { OASIS_D1 } from './desert1812/oasis.js';   // (DESERT-1812 D1: the grove where the oasis is again)
import { DESERT1812K_KIT } from './desert1812plan.js';
import { bashir2212 } from './deserthouses2212.js';   // (DESERTHOUSES-2212: S40's body from its own model; ?deserthouses2212=old)
import { kitMaterial } from './kitpack.js';   // (DESERT-1812 D3: the spare gear in the camp, the corral's second trough cut, the Hacienda's lamps)
import { PARK_PILLARS, PARK_WALLS, PARK_D6, PARK_TROUGHS } from './desert1812/park.js';   // (DESERT-1812 D6: the corral's fences, gate and tank not built: the balustrade and the tree on the original's spots, desert1812/parkd6.js; its two troughs out of the gate's fence line)
export { SCHOOL_SITE, SCHOOL_DOOR, COURT };

// ------------------------------------------------------------------ the places (local metres, desert.js's frame)
// the School's mask (body 43): its centre, and the way it faces (east, +x: the hall and the plaza lie south and east of it)
// (SCHOOL-S28, the user, 15.11: LBA2's School of Magic is the stone face at S28 (scene 28's door), in the hollow under
//  the ridge that the original's heights make a canyon: high ground north, east and west, open to a valley south. The
//  School moves there, facing south down the valley; the mask (body 43) by the pool stays, a mask without a door)
// (SCHOOL_SITE; SCHOOL_DOOR: where he stands to go in, LBA2's own door zone for scene 28 (decoded): desert1812/crater.js)
// (P113's door-level rule, the School's mask: the ground before a door is level with its sill. The valley's floor before
//  the chin door is (1.2–3.6 m out), but a tongue of the hollow's east bank spilled into the doorway's west half, 0.2–0.5 m
//  over the sill 0.3–0.9 m out (worldfit: "door sill under the ground by 0.25 m"; the step's corner under the sand).
//  As every house's floor is levelled before its door (world.js houseFlats), the sand is cut back to the sill level over
//  the door's surround and 1.8 m out (never lower: desert.js heightFn); the mask is not moved)
// (SCHOOL_DOORWAY: desert1812/crater.js)
export function schoolDoorwayAt(x, z) { return rectW(SCHOOL_DOORWAY, x, z, 0.6); }
// (MASK_SITE, the mask by the pool, the School's place until 15.11; POOL, the sunken pool (the original's 0 m hollow) the
//  hall stands in, its rim walk round it: desert1812/harbour.js. HALL (body 48; its top 6.69 m over the pool's floor):
//  desert1812/crater.js)
const COVE = { x0: 113.5, x1: 119.3, z0: -124.6, z1: -119.4 };        // the islet's cove, the original's 0.2 m floor before its door (kept out of the water)
// (RILL, the water channel at the mask's foot; FORECOURT, the stone forecourt before the chin door (1.3 m, the terrace's
//  level); PLAZA, the paved plaza east of the channel (0.3 m, the original's level): desert1812/harbour.js)

// rocks of the old places, drawn by the island's LOD-instanced rock tiles (desert.js, with their colliders): the
// boulders flanking the mask's rock wall, and small rocks by S40, Hesk's berth and the south-west grove
export const OLD_ROCKS = [
  ...(D4 ? [] : [[-71.7, -77.7, 1.9, 0.4], [-72.0, -68.1, 2.2, 2.3], [-70.7, -72.3, 1.6, 1.1]]),   // (DESERT-1812 D4: they flanked the dormitory wall, cut with it)
  [-45.0, -33.0, 0.6, 1.0], [-29.4, -46.8, 0.7, 2.0], [-44.3, -48.2, 0.5, 0.5],
  [-7.5, -8.4, 0.8, 1.4], [-5.2, -7.2, 0.5, 2.2], [-2.8, -11.6, 0.9, 3.1], [-9.4, -14.0, 0.6, 0.7],
  [-64.0, 45.5, 0.9, 1.9], [-71.8, 41.2, 0.7, 0.3], [-60.5, 42.4, 0.55, 2.6], [-69.6, 51.6, 0.8, 1.2], [-75.6, 48.0, 0.6, 4.0],
];   // [x, z, scale, turn]

const inRect = (r, x, z, pad = 0) => x > r.x0 - pad && x < r.x1 + pad && z > r.z0 - pad && z < r.z1 + pad;
// 0..1 inside a rectangle, falling to 0 over `soft` m outside it
const rectW = (r, x, z, soft) => { const d = Math.max(r.x0 - x, x - r.x1, r.z0 - z, z - r.z1); return 1 - smoothstep(0, soft, d); };
// how much the ground is paved here (the School's plaza and forecourt, the rim walk round the pool)
export function pavedAt(x, z) {
  let p = Math.max(rectW(PLAZA, x, z, 0.8), rectW(FORECOURT, x, z, 0.6));
  if (WALL_GROUND) p = Math.max(p, rectW(WALL_GROUND, x, z, 0.6), rectW(RILL, x, z, 0.6));   // (DESERT-1812 D4: where the dormitory wall stood, the quay's paving; the filled channel, the plaza's)
  const d = Math.max(POOL.x0 - x, x - POOL.x1, POOL.z0 - z, z - POOL.z1);   // (+ outside the pool: the walk is its 2.6 m rim)
  if (d > -0.5 && d < 3.2 && !FQB) p = Math.max(p, 1 - smoothstep(2.4, 3.2, d));   // (FERRYQUAY-2112b: the built ring is the paving there)
  return DP1 ? Math.max(p, dp1Pave(x, z)) : p;   // (DESERT-POLISH-1: the harbour square, the cemetery's walks, the path to the School)
}
// how deep the water channel cuts here (0..1)
export function rillAt(x, z) { return D4 ? 0 : rectW(RILL, x, z, 0.7); }   // (DESERT-1812 D4: filled, its bridge cut)
// the islet's cove floor (0..1; its door is cut, the cove stays): held at 0.75 m, above the water and the cliff-foot rule (desert.js groundGrid)
export function coveAt(x, z) { return rectW(COVE, x, z, 1.0); }

// Tali's court (U-3, offwall.js) on the School's back terrace (P83, the user, 20.11: "the court moves with the School").
// It stood on the sandy terrace behind the pool mask (the School's place until 15.11), against the two white blocks; it
// moves as one piece, unturned, (dx, dz) to the terrace behind S28's ridge, north-west of the mask, off the sand tracks
// and the yacht's line. Everything of the court keeps its place relative to the others (the blocks, the rock on its
// east side and the boulder at its corner are built here as they stood there), so every throw flies as it did. The
// island's ground is held level at g over the yard (courtAt, desert.js heightFn) and kept clear of rocks and plants.
// (COURT; YARD, the levelled yard: the court, its two blocks and the rock (local, as built): desert1812/crater.js)
const YARD = COURT_YARD;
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
  R.faces = [];   // (DESERT-POLISH-1: every stone face built, one entry each: tests/desert-polish1.mjs)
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
    const held = o.hold ? { o, gy, parts: [] } : null; if (held) o.hold.push(held);   // (DESERTAO-2212: its pieces kept for deserthac2112build.js, which lays them all in the batch)
    const add = (geo, mat, lx, y, lz, yaw = 0, as = '') => { const [x, z] = at(lx, lz); if (held) held.parts.push({ geo, mat, at: [x, y, z, 0, o.ry + yaw, 0], as }); else B.add(geo, mat, x, y, z, 0, o.ry + yaw, 0); };
    const piece = (side, u, v, geo, mat, y) => { const S = SIDE[side], [lx, lz] = S.at(b, u, v); add(geo, mat, lx, y, lz, S.yaw); };   // (add's last, `as`: 'loose', what stands off the wall and gives it no shade)
    const s40 = o.name === 'house s40' && bashir2212(B, o.x, gy, o.z, o.ry);   // (DESERTHOUSES-2212: drawn from its model; its stoop, colliders and doors as before)
    if (!s40) {
    add(bbox(o.w, gy + o.h - low, o.d, 0.22, 2.2), wall, 0, (gy + o.h + low) / 2, 0, 0, 'body');
    for (const [px, pz, pw, pd] of parapetWalls(o.w, o.d)) add(bbox(pw, 0.55, pd, 0.1, 2.2), wall, px, gy + o.h + 0.25, pz, 0, 'parapet');
    add(bbox(o.w - 0.4, 0.1, o.d - 0.4, 0, 2), M.roof, 0, gy + o.h + 0.02, 0, 0, 'roof');
    // (DESERT-ART 1, CURATOR-27a: no Pueblo roof beams; S40 (body 24) carries two small five-sided domes on its front
    //  parapet, as the original's; in the wall's plaster, so no draw call is added)
    for (const u of o.domes || []) { const [lx, lz] = SIDE[o.door.side].at(b, u, -0.12); add(cached('w80d-pdome5', () => lathe([[0, 0], [0.5, 0], [0.56, 0.16], [0.42, 0.42], [0.2, 0.6], [0, 0.66]], 5, 0)), wall, lx, gy + o.h + 0.52, lz); }
    if (two) for (const side of ['front', 'back', 'left', 'right']) piece(side, 0, 0.06, bbox(SIDE[side].half(b) * 2 - 0.3, 0.16, 0.12, 0, 1), M.roof, gy + o.h * 0.52);   // (a string course between the storeys)
    // the door: recessed, framed in wood, its leaf closed when shut or ajar when it is lived in
    }
    const D = o.door;
    if (!s40) {
    piece(D.side, D.u, -0.05, bbox(1.25, 2.15, 0.3, 0.04, 1), M.dark, gy + 1.08);
    piece(D.side, D.u, 0.02, bbox(1.45, 0.16, 0.38, 0, 1), M.wood, gy + 2.2);
    for (const s of [-1, 1]) piece(D.side, D.u + s * 0.68, 0.02, bbox(0.14, 2.2, 0.36, 0, 1), M.wood, gy + 1.1);
    if (o.shut && !o.lived) piece(D.side, D.u, 0.04, bbox(1.2, 2.1, 0.08, 0, 0.6), M.plank, gy + 1.05);   // (DESERT-BAR: `lived`, a door that leads in: ajar)
    else { const S = SIDE[D.side], [lx, lz] = S.at(b, D.u - 0.15, 0.28); add(bbox(0.95, 1.95, 0.08, 0, 0.6), M.plank, lx, gy + 1.0, lz, S.yaw - 0.55, 'loose'); }
    piece(D.side, D.u, 0.32, bbox(1.7, 0.16, 0.6, 0, 1), M.stone, gy + 0.02);   // the sill's step
    }
    { const S = SIDE[D.side], [lx, lz] = S.at(b, D.u, 0.32), [sx, sz] = at(lx, lz); col({ type: 'box', x: sx, z: sz, hw: 0.85, hd: 0.3, rot: o.ry + S.yaw, top: gy + 0.1, seeThrough: true, deck: true }); }   // (FEET-66B: its top a floor: 5-10 cm into it; deck, as the stoop)
    // windows: small, deep, with a wooden sill and one open shutter; the upper storey's higher
    if (!s40) for (const w of o.windows || []) {
      const y = gy + (w.up ? o.h * 0.52 + 1.3 : 2.0);
      piece(w.side, w.u, -0.05, bbox(0.7, 0.8, 0.3, 0, 1), M.dark, y);
      piece(w.side, w.u, 0.03, bbox(0.86, 0.1, 0.34, 0, 1), M.wood, y - 0.45);
      { const S = SIDE[w.side], [lx, lz] = S.at(b, w.u - 0.6, 0.12); add(bbox(0.38, 0.8, 0.05, 0, 0.6), pm(o.shutter || '#3a7a9a', 0.7), lx, y, lz, S.yaw + 0.5, 'loose'); }
    }
    if (!s40) for (let k = 0; k < 3; k++) add(lathe([[0.01, 0], [0.22, 0.04], [0.3, 0.3], [0.18, 0.55], [0.15, 0.62], [0.17, 0.66]], 12, 0), pm(['#c86a3a', '#d8a050', '#a85030'][k], 0.85), -o.w / 2 + 0.7 + k * 0.6, gy + o.h + 0.07, -o.d / 2 + 0.7, 0, 'loose');
    // a paved stoop before the door (S40's: body 28, a 3 m slab)
    if (o.stoop) { const S = SIDE[D.side], [lx, lz] = S.at(b, D.u, o.stoop / 2 + 0.1); add(bbox(o.stoop, 0.3, o.stoop, 0, 1.5), M.stone, lx, gy - 0.1, lz, S.yaw);
      const [sx, sz] = at(lx, lz); col({ type: 'box', x: sx, z: sz, hw: o.stoop / 2, hd: o.stoop / 2, rot: o.ry + S.yaw, top: gy + 0.05, seeThrough: true, deck: true }); }   // (FEET-66B: the stoop's top a floor: he walked up to 33 cm into it; deck: the residents stand on it, walknav deckAt)
    const [cx, cz] = at(0, 0);
    // (DESERT-BREAK, ?desertbreak=old: a roof somebody stands on (the Hacienda bar's, its old wise man) is solid to its
    //  deck, 0.07 m over the walls' top, with its parapet's four walls standing 0.53 m over it: one box to the parapet's
    //  top read him 0.53 m under the ground he stands on. The parapet is a step (under STEP_UP) from the deck: nobody up
    //  there is held in the ring)
    if (o.roofDeck && DBRK) {
      col({ type: 'box', x: cx, z: cz, hw: o.w / 2, hd: o.d / 2, rot: o.ry, top: gy + o.h + 0.07, walkTop: true });   // (OLDSAVE-IN: walkTop, a roof somebody stands on: an old save on it stays there)
      for (const [px, pz, pw, pd] of parapetWalls(o.w, o.d)) { const [qx, qz] = at(px, pz); col({ type: 'box', x: qx, z: qz, hw: pw / 2, hd: pd / 2, rot: o.ry, top: gy + o.h + 0.6 }); }
    } else col({ type: 'box', x: cx, z: cz, hw: o.w / 2, hd: o.d / 2, rot: o.ry, top: gy + o.h + 0.6 });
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
  // (DESERT-POLISH-1) the wall of dressed stone where the pool's face stood: as deep as the face and its chin, a little
  // lower; a cornice, a blind horseshoe arch in a darker course, the School's eight-point star over it. In the island's
  // batch, the island's own stone materials: no draw call added
  const poolWall = (S, f, g) => {
    const hgt = S.h - 0.7, ry = S.ry, darker = tm('stone', { color: '#c9c2b8' });
    { const [cx, cz] = f(0, 0.2); B.add(bbox(S.w, hgt + 0.4, 2.6, 0.12, 2.2), M.grey, cx, g - 0.4 + (hgt + 0.4) / 2, cz, 0, ry, 0); }
    { const [cx, cz] = f(0, 0.25); B.add(bbox(S.w + 0.4, 0.45, 2.9, 0.08, 1.5), M.stone, cx, g + hgt - 0.1, cz, 0, ry, 0); }   // the cornice
    for (const k of [0.6, 2.4]) { const [cx, cz] = f(0, 1.52); B.add(bbox(S.w - 0.2, 0.12, 0.1, 0.02, 1), M.stone, cx, g + k, cz, 0, ry, 0); }   // two courses
    { const [cx, cz] = f(0, 1.5); B.add(cached('dp1-blind-arch', () => extrude(horseshoe(1.25, 3.4, 0.3), 0.08, 0.6)), darker, cx, g + 0.62, cz, 0, ry, 0); }
    { const [cx, cz] = f(0, 1.52); B.add(cached('dp1-star', () => { const sh = new THREE.Shape(); for (let k = 0; k <= 16; k++) { const a = k * Math.PI / 8, r = k % 2 ? 0.32 : 0.78; const x = Math.sin(a) * r, y = Math.cos(a) * r; if (k) sh.lineTo(x, y); else sh.moveTo(x, y); } return extrude(sh, 0.1, 1); }), M.blue, cx, g + hgt - 1.6, cz, 0, ry, 0); }
  };
  const hornedPillar = (x, z, ry, h) => {
    const fg = H(x, z), w = 0.3 + h * 0.12;
    B.add(bbox(w + 0.5, 0.5, w + 0.5, 0.04, BUSY1812 ? B18.desertTile : 1), M.grey, x, fg + 0.1, z, 0, ry, 0);   // (BUSY-1812: larger bricks)
    col({ type: 'box', x, z, hw: (w + 0.5) / 2, hd: (w + 0.5) / 2, rot: ry, top: fg + 0.35, seeThrough: true });   // (FEET-66B: the plinth's top a floor, a step round the shaft: he walked through its corners)
    B.add(lathe([[0, 0], [w / 2, 0], [w / 2 * 0.78, h - 1.1], [w / 2 * 0.95, h - 0.95], [w / 2 * 0.95, h - 0.7], [0, h - 0.7]], 4, BUSY1812 ? B18.desertTile : TILE.stone), M.stone, x, fg + 0.3, z, 0, ry + Math.PI / 4, 0);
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
      // (WATER-1812: the kit's water triangles are out of its slot (kitpack.js); its still surface laid in their place)
      const kw = W1812 && kitWater('props130', 'trough'), wg = kw && kw.surfaces()[0]?.geometry;
      if (wg) B.add(wg, stillWater('dark'), x, g, z, 0, ry, 0, len / 3.2, 1, 1);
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
    // (DESERT-1812 D4: the wall, its rock slab, its body and its boulders are cut: the original's cargo crane stands
    //  here (D5); the ground they stood on is the quay's paving, level with the forecourt (WALL_GROUND))
    if (!D4) { const [bx, bz] = f(0, -2.3); B.add(bbox(S.w + 2.6, S.h + 1.4, 2.6, 0.5, TILE.cliff), M.cliff, bx, base + (S.h + 1.4) / 2 - 0.2, bz, 0, S.ry, 0); camVol(col({ type: 'box', x: bx, z: bz, hw: (S.w + 2.6) / 2, hd: 1.3, rot: S.ry, top: top + 0.9, camSkip: true }), 'school rock wall'); }
    // (the boulders at its ends: OLD_ROCKS, drawn by the island's rock tiles)
    // (DESERT-POLISH-1: one stone face on the island, the School's at S28; this one, kept when the School moved on 15.11,
    //  read as a second School beside the dormitory. A plain wall of dressed stone in the face's place now, the
    //  dormitory yard's back: a blind arch, a cornice, the School's star cut in it. ?desertpolish1=old: the face)
    if (D4) { /* (DESERT-1812 D4: cut) */ } else if (DP1) poolWall(S, f, g);
    else {
    R.faces.push({ id: 'pool mask', ...W(S.x, S.z) });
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
    }
    // (SCHOOL-S28: no door in this mask's chin now: the School's door is at S28; a plain stone chin. The forecourt, the
    //  bridge and the plaza before it stay, the pool's own)
    const g0 = g;
    // (DESERT-1812 D4: the forecourt's block, the bridge over the channel and the stair down to the plaza are cut with the
    //  dormitory wall they led to: a stair to nowhere. The channel is filled (rillAt) and the strip between the quay's foot
    //  and the plaza is paved at the plaza's level (pavedAt), the original's ground there)
    if (!D4) { const F = FORECOURT, cx = (F.x0 + F.x1) / 2, cz = (F.z0 + F.z1) / 2; B.add(bbox(F.x1 - F.x0, 1.3, F.z1 - F.z0, 0.04, 1.5), M.stone, cx, g - 0.62, cz); col({ type: 'box', x: cx, z: cz, hw: (F.x1 - F.x0) / 2, hd: (F.z1 - F.z0) / 2, top: g + 0.03 }); }
    // the mask's body is solid; the forecourt is stood on
    // (DESERT-POLISH-2: with the plain wall in the face's place, its body ends at the wall's face (v 1.5) and its top:
    //  the old face's 1.7 m reached 0.5 m out past the new face, an invisible wall on the dorm garden's shelf)
    if (D4) { /* (DESERT-1812 D4: no wall, no body) */ }
    else if (DP1 && DP2) { const [cx, cz] = f(0, 0.05); camVol(col({ type: 'box', x: cx, z: cz, hw: S.w / 2 + 0.1, hd: 1.45, rot: S.ry, top: g + S.h - 0.57, camSkip: true }), 'school face'); }
    else { const [cx, cz] = f(0, 0.3); camVol(col({ type: 'box', x: cx, z: cz, hw: S.w / 2 + 0.1, hd: 1.7, rot: S.ry, top: top, camSkip: true }), 'school face'); }
    if (!D4) fitAdd({ region: 'desert', name: 'the pool mask', x: W(S.x, S.z).x, z: W(S.x, S.z).z, ry: S.ry, oy: g, w: S.w, d: S.d, base: -0.4, plinth: 0.2, floor: 0, steps: 0.6, openings: [] });
    // the white blocks (bodies 46) and the fallen cubes (45) on the terrace, the horned pillar (body 32) to the north
    for (const [bx, bz] of [[-74.7, -72.4], [-78.2, -72.7]]) { const bg = H(bx, bz); B.add(bbox(2.95, 2.95, 3.93, 0.08, 1.5), M.white, bx, bg + 1.2, bz); B.add(bbox(3.15, 0.2, 4.13, 0.04, 1), FQB ? M.white : M.stone, bx, bg + 2.75, bz);   // (FERRYQUAY-2112b: their caps plain, as the blocks: in the quay's paving they read as more paving on top)
      col({ type: 'box', x: bx, z: bz, hw: 1.5, hd: 2.0, top: bg + 2.85 }); }
    // (FEET-66B: each fallen cube's top tilts 0.08 rad: its collider four strips across the tilt, each at the top's height
    //  at its middle (within 1.7 cm of it); the one box at 1.5 m stood 3.5 cm under its middle and 10 cm off its high edge)
    // (CRATES-2112: D5's three crates stand on these spots, the original's; the cubes went through them: not built, nor their colliders. ?crates2112=old)
    if (!(CRATES2112 && D5)) for (const [bx, bz, ry] of [[-71.6, -75.6, 0.3], [-68.2, -77.0, 1.2], [-69.8, -78.7, 2.4]]) { const bg = H(bx, bz); B.add(bbox(1.67, 1.67, 1.67, 0.06, 1), M.stone, bx, bg + 0.7, bz, 0, ry, 0.08);
      for (let k = 0; k < 4; k++) { const u = (k - 1.5) * 0.4175; col({ type: 'box', x: bx + Math.cos(ry) * u, z: bz - Math.sin(ry) * u, hw: 0.26, hd: 0.85, rot: ry, top: bg + 0.7 + 0.835 * Math.cos(0.08) + u * Math.sin(0.08) }); } }
    if (!LAMP) hornedPillar(-67.0, -90.6, 0, 4.25);   // (DESERTBITS-2112: the original's double street lamp, desert1812/kesh.js KESH_LIGHTS)
    // the water channel at the mask's foot (the ground is cut by desert.js rillAt) and the arched stone bridge over it
    // before the door, from the forecourt (1.3 m) down two steps onto the plaza (0.3 m)
    if (!D4) {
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
      // (STAIR-1812b, the owner 18.12: "no textures of this kind in the whole game": a brick per step in the small dressed
      //  stone, each on its own UVs; now one built stair in the same sandstone, between the same side walls; the
      //  colliders as they were. ?stair1812=old: the bricks)
      const S1812 = STAIR1812 ? [] : null;
      for (let k = 0; k < 5; k++) { const sy = y - ((k + 1) * (y - pg)) / 6, sx = x1 + 0.1 + 0.21 + k * 0.42; if (S1812) S1812.push({ k, va: 0.1 + k * 0.42, vb: 0.1 + (k + 1) * 0.42, top: sy, bot: pg - 0.3, ul: -1.3, ur: 1.3 }); else B.add(bbox(0.42, sy - pg + 0.3, 2.6, 0, 1), M.stone, sx, (sy + pg - 0.3) / 2, cz); col({ type: 'box', x: sx, z: cz, hw: 0.28, hd: 1.3, top: sy }); }
      if (S1812) { const at = (v, u) => [x1 + v, cz + u]; stair1812(B, { at, ground: (v, u) => H(...at(v, u)), dir: [1, 0], pieces: S1812, cheek: false, landing: false, seed: 77, world: (a, b) => { const w = W(a, b); return [w.x, w.z]; }, island: 'desert-forecourt', stone: '#d6c9b2', shade: 0.7 }); }   // (the colliders overlap by 0.14 m: the ground under the feet is read 5 cm inside a brick's edge, and touching bricks left a crack he fell into)
      // (SWEEP-318: the stair's side walls had their outer faces in the deck's, the steps' and the parapets' side planes; 3 mm out)
      { const e = SWEEP318 ? FACE : 0; B.add(bbox(2.4, 0.5, 0.26, 0, 1), M.stone, x1 + 1.0, y - 0.1, cz + 1.17 + e); B.add(bbox(2.4, 0.5, 0.26, 0, 1), M.stone, x1 + 1.0, y - 0.1, cz - 1.17 - e); }
    }
    // the plaza: low tiled walls along its east edge, a palm, the signpost; two horned pillars flanking the bridge's foot
    if (!DT2) { const P = PLAZA; for (let z = P.z0 + 1.4; z < P.z1 - 1.0; z += 2.8) { const g2 = H(P.x1, z); B.add(bbox(0.3, 0.9, 2.6, 0.04, 1.5), M.stone, P.x1, g2 + 0.3, z); B.add(bbox(0.42, 0.1, 2.7, 0, 1), M.blue, P.x1, g2 + 0.78, z); col({ type: 'box', x: P.x1, z, hw: 0.2, hd: 1.3, top: g2 + 0.8, noStand: true, seeThrough: true }); } }
    C.palm(-58.6, -77.4, 1.05, 0.7);
    if (!D4) { hornedPillar(RILL.x1 + 2.2, S.z - 2.4, 0, 3.4); hornedPillar(RILL.x1 + 2.2, S.z + 2.4, 0, 3.4); }   // (DESERT-1812 D4: the pair at the rill cut; the crater has the original's four statues)
    // a stone stair from the plaza (0.3) up to the rim walk (2.3) at the plaza's south-east corner
    // (OVERLAP-SWEEP: each step at least 2 cm over the highest sand under its tread, never lower than the one before: on the
    //  slope's bulge the even rise left three treads up to 24 cm under the sand)
    // (STAIR-1812b: one built stair, as the forecourt's; the colliders as they were. ?stair1812=old: the bricks)
    // (ODDSTEPS-2112, the owner 21.12: "weird": HARBOURFLAT made the bank under this stair one plane (0.8 a metre, as
    //  steep as the stair), so its five treads, each 2 cm over the bank at its back, lay half buried in what reads as flat
    //  paving. Now one proper flight between the two levels it joins: from the plaza (0.3) at the bank's foot to the rim
    //  walk (2.3) at its top (desertflat.js NB), ten even rises of 0.2 m on 0.33 m treads, standing on the bank; 1 m
    //  west, so its foot keeps a way 1.3 m wide past the plaza wall's end to the gap by the basin. ?oddsteps2112=old)
    if (ODDSTEPS2112 && HF) { const sx = -57.2, zh = FQB ? FQ_LINES.zO : -67.4,   // (FERRYQUAY-2112b: down from the ring's north wall onto the plaza)
      d = 0.33, lo = LV.plaza, hi = LV.quay, n = Math.round((hi - lo) / 0.2), r = (hi - lo) / n, S1812 = STAIR1812 ? [] : null;
      for (let i = 0; i < n; i++) { const top = hi - i * r, zz = zh - (i + 0.5) * d; if (S1812) S1812.push({ k: i, va: i * d, vb: (i + 1) * d, top, bot: lo - 0.4, ul: -1.2, ur: 1.2 }); else B.add(bbox(2.4, top - lo + 0.4, d, 0, 1), M.stone, sx, (top + lo - 0.4) / 2, zz, 0, 0, 0, alt(i, 2.4), 1, 1); col({ type: 'box', x: sx, z: zz, hw: 1.2, hd: d / 2 + 0.07, top }); }
      if (S1812) { const at = (v, u) => [sx + u, zh - v]; stair1812(B, { at, ground: (v, u) => H(...at(v, u)), dir: [0, -1], pieces: S1812, cheek: false, landing: false, seed: 78, world: (a, b) => { const w = W(a, b); return [w.x, w.z]; }, island: 'desert-plaza', stone: '#d6c9b2', shade: 0.7 }); } }
    else { const sx = -56.2, z0 = PLAZA.z1, top0 = H(sx, z0 + 2.6), bot = H(sx, z0 - 1.2), n = 5, S1812 = STAIR1812 ? [] : null; let prev = bot; for (let k = 0; k < n; k++) { const zz = z0 - 0.3 + k * 0.5; let gm = -Infinity; for (const dx of [-1.15, 0, 1.15]) for (const dz of [-0.25, 0.25]) gm = Math.max(gm, H(sx + dx, zz + dz)); const y = prev = Math.max(prev, bot + (top0 - bot) * (k + 1) / n, gm + 0.02); if (S1812) S1812.push({ k: n - 1 - k, va: (n - 1 - k) * 0.5, vb: (n - k) * 0.5, top: y, bot: bot - 0.4, ul: -1.2, ur: 1.2 }); else B.add(bbox(2.4, y - bot + 0.4, 0.52, 0, 1), M.stone, sx, (y + bot - 0.4) / 2, zz, 0, 0, 0, alt(k, 2.4), 1, 1); col({ type: 'box', x: sx, z: zz, hw: 1.2, hd: 0.26, top: y }); }
      if (S1812) { const zh = z0 - 0.3 + (n - 1) * 0.5 + 0.26, at = (v, u) => [sx + u, zh - v]; stair1812(B, { at, ground: (v, u) => H(...at(v, u)), dir: [0, -1], pieces: S1812, cheek: false, landing: false, seed: 78, world: (a, b) => { const w = W(a, b); return [w.x, w.z]; }, island: 'desert-plaza', stone: '#d6c9b2', shade: 0.7 }); } }

    // ---- the great hall in the pool: a stepped plinth rising out of the water, stone walls, a crenellated roof, the
    //      Moorish arched doorway on the north side opening onto the rim walk (shut), slit windows, a corner stair turret
    // (DESERT-1812 D4: the dormitory stands on free ground west of Tali's court, turned a quarter (HALL.ry: its door opens
    //  west onto the yacht stop's lane), its plinth a footing on the ground; the same hall, the same door 'hall', the
    //  same crystal beside it. Everything is placed in the hall's own frame A(lx, lz) (lx along the door's face, lz out
    //  of it to the −; ?desert1812=old: the frame is the old axes, every number as before). The pool's parapets stay the
    //  harbour's: from the old hall's east end)
    {
      const Hh = HALL, ry = Hh.ry || 0, A = (lx, lz) => hallAt(lx, lz), dz0 = -Hh.d / 2;
      const put = (geo, mat, lx, y, lz, yaw = 0) => { const [x, z] = A(lx, lz); B.add(geo, mat, x, y, z, 0, ry + yaw, 0); };
      let sill = H(...A(0, dz0 - 1.2)) + 0.05, low = Infinity;
      if (Hh.ground) {   // (on the ground: the sill over the highest sand under the threshold, the footing down to the lowest round the walls)
        for (const u of [-1.6, 0, 1.6]) for (const v of [-0.2, -0.8, -1.4]) sill = Math.max(sill, H(...A(u, dz0 + v)) + 0.05);
        for (let i = 0; i <= 6; i++) for (let j = 0; j <= 4; j++) low = Math.min(low, H(...A(-Hh.w / 2 - 0.5 + i * (Hh.w + 1) / 6, -Hh.d / 2 - 0.5 + j * (Hh.d + 1) / 4)));
      }
      const wallTop = sill + Hh.top - 2.3 - 0.8, roofTop = wallTop + 0.8;
      if (Hh.ground) put(bbox(Hh.w + 1.0, sill - 0.3 - low + 0.35, Hh.d + 1.0, 0.1, TILE.stone), M.grey, 0, (sill - 0.3 + low - 0.35) / 2, 0);   // (the footing, its top under the course)
      else B.add(bbox(Hh.w + 1.0, sill + 3.6, Hh.d + 1.0, 0.1, TILE.stone), M.grey, Hh.x, sill - 1.8 - 0.2, Hh.z);         // the plinth, down into the pool
      put(bbox(Hh.w + 0.5, 0.3, Hh.d + 0.5, 0.04, TILE.stone), M.stone, 0, sill - 0.15, 0);
      put(bbox(Hh.w, wallTop - sill, Hh.d, 0.12, TILE.stone), M.stone, 0, (wallTop + sill) / 2, 0);
      put(bbox(Hh.w + 0.3, 0.3, Hh.d + 0.3, 0.04, 1), M.grey, 0, wallTop + 0.1, 0);                            // the cornice
      put(bbox(Hh.w - 0.6, 0.1, Hh.d - 0.6, 0, 2), M.roof, 0, wallTop + 0.3, 0);
      // merlons round the roof
      for (const [side, n] of [['front', 6], ['back', 6], ['left', 4], ['right', 4]]) {
        const S2 = SIDE[side], half = S2.half(Hh);
        for (let i = 0; i < n; i++) { const u = -half + 0.45 + (i / (n - 1)) * (2 * half - 0.9), [lx, lz] = S2.at(Hh, u, -0.2); const k = side === 'left' || side === 'right' ? 1 : 0; const [mx, mz] = A(lx, lz); B.add(bbox(0.8, 0.8, 0.4, 0.05, 1), M.stone, mx, roofTop - 0.4 + 0.25, mz, 0, ry + S2.yaw, 0, alt(k, 0.8), alt(k, 0.8), alt(k, 0.4)); }   // (SWEEP-318: the corner merlons of two sides cross; the side ones 3 mm proud every way)
      }
      // the doorway: the dark reveal, the shut leaf, the blue tiled surround with its orange edge; a star window over it
      const hw = 1.0, sp = 2.1;
      { const sh = horseshoe(hw, sp); put(extrude(sh, 0.5, 1), M.dark, 0, sill, dz0 - 0.45); put(extrude(sh, 0.08, TILE.planks), M.darkWood, 0, sill, dz0 - 0.1); }
      put(extrude(ringOf(hw, hw + 0.42, sp), 0.1, 1), M.blue, 0, sill, dz0 - 0.12);
      put(extrude(ringOf(hw + 0.42, hw + 0.52, sp), 0.12, 1), M.orange, 0, sill, dz0 - 0.12);
      for (const hy of [0.7, 1.7]) put(bbox(1.9, 0.07, 0.03, 0, 1), M.iron, 0, sill + hy, dz0 - 0.02);
      put(cached('w80d-star8', () => new THREE.CircleGeometry(0.42, 8)), M.blue, 0, wallTop - 0.9, dz0 - 0.02);
      put(cached('w80d-star', () => new THREE.CircleGeometry(0.22, 5)), pm('#bff4ff', 0.4, { emissive: '#40a0d0', emissiveIntensity: 1.0 }), 0, wallTop - 0.9, dz0 - 0.04);
      // slit windows on the east and west faces, blue-edged
      for (const s of [-1, 1]) for (const dzz of [-1.8, 1.8]) { const wx = s * (Hh.w / 2 + 0.02); put(bbox(0.06, 1.3, 0.34, 0, 1), M.dark, wx, sill + 2.6, dzz); put(bbox(0.05, 1.5, 0.54, 0, 1), M.blue, wx - s * 0.01, sill + 2.6, dzz); }
      // the threshold slab between the rim walk and the door, stood on; the hall itself is solid
      { const [tx, tz] = A(0, dz0 - 0.7); put(bbox(3.4, 0.5, 1.6, 0.04, 1.5), M.stone, 0, sill - 0.25, dz0 - 0.7); col({ type: 'box', x: tx, z: tz, hw: 1.7, hd: 0.8, ...(ry ? { rot: ry } : {}), top: sill }); }
      camVol(col({ type: 'box', x: Hh.x, z: Hh.z, hw: Hh.w / 2 + 0.5, hd: Hh.d / 2 + 0.5, ...(ry ? { rot: ry } : {}), top: roofTop, camSkip: true }), 'great hall');
      { const [sx, sz] = A(0, dz0); shut('hall', sx, sill, sz, Math.PI + ry, 1.2); }
      // PURPOSES: the pupils' study crystal on an iron bracket beside the doorway: asleep (dim) until a pure note wakes it
      // (story/purposes.js, the singing fork). Its glow is the material's own: no light.
      {
        const [lx, lz] = A(1.75, dz0 - 0.32), ly = sill + 2.55;
        put(bbox(0.08, 0.08, 0.42, 0, 1), M.iron, 1.75, ly - 0.32, dz0 - 0.2);
        // (CRYSTALS-ONE-LOOK: the well's faceted crystal, a translucent shell over a core that wakes with it: crystallook.js)
        const mat = asShell(new THREE.MeshStandardMaterial({ color: '#9fb0bc', roughness: 0.35, emissive: '#22303a', emissiveIntensity: 0.5 }), 0.84);
        const gem = crystalGem(mat, linkedCore(mat), { v: 0, hs: 0.34, rr: 0.14 });
        gem.position.set(lx, ly, lz); C.group?.add(gem);
        R.studyLamp = { ...W(lx, lz), y: ly, mesh: gem,
          wake(on) { mat.color.set(on ? '#e8fcff' : '#9fb0bc'); mat.emissive.set(on ? '#7fd8ff' : '#22303a'); mat.emissiveIntensity = on ? 1.8 : 0.5; } };
      }
      if (Hh.ground) R.dormSill = sill;   // (DESERT-1812 D4: the name board's height, desertpolish1.js)
      fitAdd({ region: 'desert', name: 'the school hall', x: W(Hh.x, Hh.z).x, z: W(Hh.x, Hh.z).z, ry, oy: sill, w: Hh.w, d: Hh.d, base: Hh.ground ? low - 0.35 - sill : -3.6, plinth: 0.0, floor: 0.0, steps: 0.6, openings: [{ side: 'back', kind: 'door', x0: -1.6, x1: 1.6, y0: 0, y1: 3.4 }] });
      // the rim walk's parapet along the pool, east of the hall and down the east rim (a low tiled wall; he keeps dry)
      const par = (x, z, len, ry) => { const g2 = (FQB && fqTopAt(x, z)) || H(x, z); B.add(bbox(len, 0.75, 0.3, 0.04, 1.5), M.stone, x, g2 + 0.2, z, 0, ry, 0); B.add(bbox(len + 0.04, 0.1, 0.42, 0, 1), M.blue, x, g2 + 0.62, z, 0, ry, 0); col({ type: 'box', x, z, hw: len / 2, hd: 0.2, rot: ry, top: g2 + 0.7, noStand: true, seeThrough: true }); };
      // (WALLLINE-2312: one run along each side, its cap's edge over the wall's face, the two joined at the corner)
      if (WALLLINE && FQB) {
        const top = FQ_LINES.top, run = (x0, x1, z0, z1, c) => {
          const lx = x1 - x0 > z1 - z0, len = lx ? x1 - x0 : z1 - z0, x = (x0 + x1) / 2, z = (z0 + z1) / 2, ry = lx ? 0 : Math.PI / 2;
          B.add(bbox(len, 0.75, 0.3, 0.04, 1.5), M.stone, x, top + 0.2, z, 0, ry, 0);
          B.add(bbox(len + c, 0.1, 0.42, 0, 1), M.blue, x + (lx ? 0.06 - c / 2 : 0), top + 0.62, z + (lx ? 0 : c / 2), 0, ry, 0);
          col({ type: 'box', x, z, hw: len / 2, hd: 0.2, rot: ry, top: top + 0.7, noStand: true, seeThrough: true });
        };
        const zP = FQ_LINES.zN - 0.21, xP = FQ_LINES.xE + 0.21, x0 = HALL_OLD.x + HALL_OLD.w / 2 + 0.25;
        run(x0, xP + 0.15, zP - 0.15, zP + 0.15, 0.12);
        run(xP - 0.15, xP + 0.15, zP + 0.15, POOL.z1 - 0.6, 0);
      } else for (let x = HALL_OLD.x + HALL_OLD.w / 2 + 1.4; x < POOL.x1 - 0.2; x += 2.4) par(x, FQB ? FQ_LINES.zN - 0.25 : POOL.z0 + 0.15, 2.3, 0);   // (on the brink: the walk behind it stays free)
      if (!(WALLLINE && FQB)) for (let z = POOL.z0 + 1.6; z < POOL.z1 - 0.6; z += 2.4) par(FQB ? FQ_LINES.xE + 0.25 : POOL.x1 - 0.25, z, 2.3, Math.PI / 2);   // (FERRYQUAY-2112b: on the ring's coping, behind its faces)
      C.palm(-39.5, -61.1, 0.95, 2.1);   // (body 11/12: the tree east of the pool)
    }
  }

  // ================================================================ around Kesh
  // the big house S40 (body 24), its stoop (28), garden wall (31), the horned pillar (32), the palm (9/10), a hand cart (16/17)
  // (DESERT-ART 1: the original's peach, and its two parapet domes)
  adobe({ name: 'house s40', x: -35.5, z: -38.9, w: 6.08, d: 7.6, h: 5.07, ry: -Math.PI / 2, tint: '#eab496', shutter: '#c84a3a', door: { side: 'front', u: 0.3 }, stoop: 3.0, shut: true, lived: true, domes: [-1.55, 1.55],
    windows: [{ side: 'front', u: -2.0 }, { side: 'front', u: -1.6, up: true }, { side: 'front', u: 1.8, up: true }, { side: 'left', u: -1.2 }, { side: 'left', u: 1.0, up: true }, { side: 'right', u: 1.2, up: true }] });
  for (const [x, z, ry] of [[-33.4, -44.9, 0], [-35.5, -45.1, 0], [-37.7, -45.3, 0], [-39.8, -45.5, 0], [-42.0, -45.7, 0], [-48.3, -46.2, 0], [-50.5, -46.4, 0], [-32.2, -43.6, Math.PI / 2]]) if (!(WALLLINE && KESH_LIGHTS)) lowWall(x, z, 2.12, ry);   // (WALLLINE-2312: the lattice's own foot is the wall)
  if (!(DLT2112.pillar && KESH_LIGHTS && DESERT1812K_KIT.data()?.pieces?.streetLampDouble)) hornedPillar(-43.0, -41.3, 0, 4.25);   // (DESERTLAST-2112: the original's double street lamp stands there, keshd2.js; ?desertlast2112=old-pillar: both)
  C.palm(-46.9, -36.3, 1.1, 2.6);
  if (PALM2412 && KESH_LIGHTS) {   // (PALM-2412, the owner on v251: it grew straight out of the paving: a square of earth in a kerb of stone round its foot)
    const px = -46.9, pz = -36.3, y = C.H(px, pz), k = tm('stone', { color: '#d8ccb4' });
    C.B.add(bbox(1.5, 0.06, 1.5, 0.01, 1), pm('#7d5c3c', 0.98), px, y + 0.005, pz);
    for (const s of [-1, 1]) { C.B.add(bbox(1.9, 0.14, 0.2, 0.03, 1), k, px, y + 0.01, pz + s * 0.85); C.B.add(bbox(0.2, 0.14, 1.5, 0.03, 1), k, px + s * 0.85, y + 0.01, pz); }
  }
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
    const T = BUNKHOUSE;   // (DESERT-1812 D0: desert1812/crater.js)
    let gy = -Infinity; for (const o of [0.1, 0.3, 0.5, 0.7, 0.9]) for (const dz of [-0.8, 0, 0.8]) gy = Math.max(gy, H(T.x - T.w / 2 - o, T.z - 1.5 + dz));
    let low = gy - 0.6; for (const sx of [-1, 0, 1]) for (const sz of [-1, -0.5, 0, 0.5, 1]) low = Math.min(low, H(T.x + sx * (T.w / 2 + 0.3), T.z + sz * (T.d / 2 + 0.3)) - 0.15);   // (its foot under the lowest ground round it, now it stands on the door's)
    // (DESERT-ART 2: the tower is the island's grey stone; it was stone under adobe. Its face is gone: FACE-OFF below)
    const TT = BUSY1812 ? B18.desertTile : TILE.stone;   // (BUSY-1812: fewer, larger bricks; ?busy1812=old the dressed brick's own size)
    B.add(bbox(T.w, gy + T.h * 0.55 - low, T.d, 0.1, TT), M.grey, T.x, (gy + T.h * 0.55 + low) / 2, T.z);
    B.add(bbox(T.w - 0.2, T.h * 0.45, T.d - 0.2, 0.1, TT), M.grey, T.x, gy + T.h * 0.55 + T.h * 0.225, T.z);
    B.add(bbox(T.w + 0.2, 0.25, T.d + 0.2, 0.04, BUSY1812 ? TT : 1), M.grey, T.x, gy + T.h * 0.55 + 0.05, T.z);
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
    R.faces.push({ id: 'school mask', ...W(S.x, S.z) });
    const mask = TEX2612 ? mat2612('chisel', '#cdc6da', 0.85, { vertexColors: true, userData: { noBank: true } }) : pm('#cdc6da', 0.7, { emissive: '#2e2a3a', emissiveIntensity: 0.55 });
    const cut = TEX2612 ? maskCut(S, B, mask, f, g) : { form: (n, g0) => g0, cracks: () => {} };   // (TEX-2612: mask2612.js: the chisel's strokes along each of its forms, the shade where they meet, its few cracks)
    const lava = new THREE.MeshStandardMaterial({ roughness: 0.95, emissive: new THREE.Color('#7a2406'), emissiveIntensity: 0.9,
      map: ctex('w80d-lava', 64, 64, (x, Q) => { x.fillStyle = '#c4501c'; x.fillRect(0, 0, Q, Q); const r = rng(77); for (let i = 0; i < 260; i++) { x.fillStyle = ['#e07a2c', '#8e2e10', '#f0a040', '#a83a14'][i % 4]; const w = 2 + r() * 5; x.fillRect(r() * Q, r() * Q, w, w * (0.5 + r())); } }) });
    const sph = () => cached('w80d-sphere', () => new THREE.SphereGeometry(1, 18, 14));
    // (behind the mask, the ridge's rock filled in down to the hollow's floor, so no gap shows between face and slope)
    { const [bx, bz] = f(0, -2.2), hh = S.h * 0.55; B.add(TEX2612 ? clad2612(bbox(S.w + 1.6, hh, 2.8, 0.6, TILE.cliff), 4) : bbox(S.w + 1.6, hh, 2.8, 0.6, TILE.cliff), TEX2612 ? mat2612('worn', '#8f8780', 0.95) : tm('cliff', { color: '#c4c0c8' }), bx, g - 0.4 + hh / 2, bz, 0, S.ry, 0); }   // (low: only the gap at the slope's foot, the ridge's own grey above)
    // (PATHBITS-2412: the face itself, between the brow, the cheeks and the chin: lost behind the note above since SCHOOL-S28,
    //  so that the cheeks and the nose hung in the air; ?pathbits=old)
    if (PATHBITS) { const [cx, cz] = f(0, -0.35); B.add(cut.form('face', sph(), S.w / 2 - 0.65, 4.0, 1.45), mask, cx, g + 4.3, cz, 0, S.ry, 0, S.w / 2 - 0.65, 4.0, 1.45); }
    { const [cx, cz] = f(0, -0.15); B.add(cut.form('brow', sph(), S.w / 2 + 0.15, 1.7, 1.3), mask, cx, g + 6.4, cz, 0, S.ry, 0, S.w / 2 + 0.15, 1.7, 1.3); }
    { const [cx, cz] = f(0, 0.55); B.add(cut.form('chin', bbox(2.7, 3.0, 1.6, 0.45, 1)), mask, cx, g + 1.4, cz, 0, S.ry, 0); }   // the chin
    for (const s2 of [-1, 1]) {
      { const [bx, bz] = f(s2 * 1.95, 1.0); B.add(cut.form('ridge', bbox(3.6, 0.75, 1.15, 0.25, 1), 1, 1, 1, s2), mask, bx, g + 6.75, bz, 0, S.ry - s2 * 0.18, s2 * 0.42); }
      { const [tx, tz] = f(s2 * 3.75, 0.75); B.add(cut.form('tip', cached('w80d-tip', () => new THREE.ConeGeometry(0.42, 1.5, 6))), mask, tx, g + 7.75, tz, 0, S.ry, -s2 * 0.75); }
      { const [ex, ez] = f(s2 * 1.5, 0.82); B.add(sph(), M.dark, ex, g + 5.75, ez, 0, S.ry, s2 * 0.5, 1.25, 0.72, 0.42); }
      { const [ex, ez] = f(s2 * 1.5, 1.0); B.add(sph(), lava, ex, g + 5.75, ez, 0, S.ry, s2 * 0.5, 1.02, 0.52, 0.3); }
      { const [kx, kz] = f(s2 * 1.75, 0.75); B.add(cut.form('cheek', sph(), 0.9, 1.25, 0.55, s2), mask, kx, g + 3.9, kz, 0, S.ry, -s2 * 0.2, 0.9, 1.25, 0.55); }
    }
    { const [nx, nz] = f(0, 1.15); B.add(cut.form('nose', cached('w80d-nose', () => new THREE.ConeGeometry(0.55, 2.2, 4))), mask, nx, g + 4.85, nz, -0.22, S.ry + Math.PI / 4, 0); }
    cut.cracks();
    // the door in the chin: a stone frame, a dark reveal, a wooden leaf, the star over it; a worn step before it
    const [dx, dz] = f(0, 1.36), stones = TEX2612 ? mat2612('ashlar', '#b8a685', 0.9) : M.stone;   // (TEX-2612: the frame and the step in large stones)
    const planks = TEX2612 && !WAYSIN2312;   // (TEX-2612: with the leaf, its planks on the reveal's front: the leaf stands 2 cm behind it)
    B.add(planks ? doorLeaf(bbox(1.6, 2.3, 0.4, 0.04, 1)) : bbox(1.6, 2.3, 0.4, 0.04, 1), planks ? mat2612('door', '#8a5a34', 0.8) : M.dark, dx, g + 1.15, dz, 0, S.ry, 0);
    B.add(bigStones(bbox(2.0, 0.26, 0.5, 0, 1), true), stones, dx, g + 2.42, dz, 0, S.ry, 0);
    for (const s2 of [-1, 1]) { const [jx, jz] = f(s2 * 0.92, 1.4); B.add(bigStones(bbox(0.26, 2.4, 0.46, 0, 1)), stones, jx, g + 1.2, jz, 0, S.ry, 0); }
    // (DOORS-2312: the leaf stood 2 cm inside the dark reveal, so a flat brown sheet was all that showed: the School's own
    //  lamplit passage now, and the star on the lintel, not afloat in the doorway)
    if (WAYSIN2312) { const [lx, lz] = f(0, 1.57); putWayIn(C.group, { w: 1.6, h: 2.3, wall: '#a29a8a', floor: '#aca597', lamp: '#ffc27a' }, lx, g + 0.02, lz, S.ry); }
    else { const [lx, lz] = f(0, 1.5); B.add(bbox(1.5, 2.2, 0.08, 0, TILE.planks), M.darkWood, lx, g + 1.1, lz, 0, S.ry, 0); }
    { const [sx, sz] = f(0, WAYSIN2312 ? 1.625 : SWEEP318 ? 1.56 + FACE : 1.56); B.add(cached('w80d-star', () => new THREE.CircleGeometry(0.22, 5)), pm('#bff4ff', 0.4, { emissive: '#40a0d0', emissiveIntensity: 1.0 }), sx, g + (WAYSIN2312 ? 2.42 : 1.75), sz, 0, S.ry, 0, ...(WAYSIN2312 ? [0.75, 0.75, 1] : [])); }
    // (P113's door sweep, tests/door-levels.mjs: the step's top stood 0.17 m over the door's foot, the leaf's lowest 17 cm
    //  inside it; its top now 2 cm over the door's foot and the ground before it)
    { const [px, pz] = f(0, 2.1); B.add(TEX2612 ? clad2612(bbox(2.6, 0.3, 1.4, 0.06, 1.5), 3) : bbox(2.6, 0.3, 1.4, 0.06, 1.5), stones, px, g - 0.13, pz, 0, S.ry, 0); col({ type: 'box', x: px, z: pz, hw: 1.3, hd: 0.7, rot: S.ry, top: g + 0.02 }); }
    // LBA2's white blocks either side of the door, worn: twelve years of pupils sitting on them
    // (DESERT-1812 D4: the original has its two stone tubs here, desertd4.js: the blocks are cut)
    if (!D4) for (const u of [-2.3, 2.3]) { const [bx, bz] = f(u, 2.4), bg = g;   // (on the hollow's floor, at the door's level)
      B.add(bbox(1.0, 0.95, 1.9, 0.1, 1.5), M.white, bx, bg + 0.47, bz, 0, S.ry, 0); B.add(bbox(1.1, 0.12, 2.0, 0.04, 1), M.stone, bx, bg + 1.0, bz, 0, S.ry, 0); col({ type: 'box', x: bx, z: bz, hw: 0.5, hd: 0.95, rot: S.ry, top: bg + 1.05 }); }
    // the mask's body is solid
    // (DESERT-1812 D4, from D3's ground: with the original's ridge back behind the mask, its flat top could be walked onto
    //  and he stood 0.34–0.70 m over the drawn crown, ONLY=desert feet-on-surface. Its top at the drawn crown, the horns'
    //  tips (g + 8.30, the dome g + 8.1), and never stood on: a wall to him from the ridge, as the head is)
    { const [cx, cz] = f(0, 0.3); camVol(col({ type: 'box', x: cx, z: cz, hw: S.w / 2 + 0.1, hd: 1.7, rot: S.ry, top: D4 ? g + 8.3 : top, ...(D4 ? { noStand: true } : {}), camSkip: true }), 'school face'); }
    fitAdd({ region: 'desert', name: 'the school mask', x: W(S.x, S.z).x, z: W(S.x, S.z).z, ry: S.ry, oy: g, w: S.w, d: S.d, base: -0.4, plinth: 0.2, floor: 0, steps: 0.6, openings: [{ side: 'front', kind: 'door', x0: -1.05, x1: 1.05, y0: 0, y1: 2.6 }] });
    C.schoolSpot = { x: dx, z: dz };
    // twelve years on: the School's board at the valley's mouth, where the way up from the coast comes in
    // (DP1-BREAK: 1.6 m further south with the cemetery: its south wall stood 0.9 m behind the board, a 0.75 m slot between
    //  them that he squeezed into and stuck in)
    // (DESERT-1812 D4: the one board stands at the mask: desert1812/crater.js SCHOOL_SIGN; this one and the steps' are cut)
    if (D4) C.signAt('SCHOOL OF MAGIC', SCHOOL_SIGN.x, SCHOOL_SIGN.z, SCHOOL_SIGN.ry, '#6a4a2a', SCHOOL_SIGN.y);
    else C.signAt('SCHOOL OF MAGIC', -7.2, DP1FIX ? -22.6 : -21.0, Math.PI, '#6a4a2a');   // (on the valley's west side: the floor stays clear)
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
    if (W167T) courtStores167(B, M, [at(-74.7, -72.4), at(-78.2, -72.7)], g, R, W);   // (WORLD-167t: the pupils' stores, doors on their backs)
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
  // (DESERT-1812 D5: they are the original's two lighthouses, the kit's, on the breakwater's tip and the quay's
  //  (desertd5.js); the story's two "stone people" (story/depth.js DES-1) are those towers: their eyes on the shafts)
  if (D5) for (const L of [GREEN_LH, RED_LH]) R.figures.push({ ...W(L.x, L.z), base: L.y, ry: L.ry, band: 2.6 });
  else { const [a, b] = HARBOUR_FIGURES; domeFigure(a[0], a[1], a[2], 5.18, M.red); domeFigure(b[0], b[1], b[2], 5.18, M.green); }   // (desert1812/harbour.js)

  // ================================================================ north of the post: the twin pillars and the old corral
  {
    // (DESERT-1812 D0: the park's gate, desert1812/park.js; the corral, desert1812/extras.js)
    for (const [x, z, ry, h] of PARK_PILLARS) ballPillar(x, z, ry, h);
    for (const [x, z] of PARK_PILLARS) figure(x, z);
    for (const [x, z, ry] of PARK_WALLS) lowWall(x, z, 2.12, ry, 1.4, M.stone);
    // the fences (bodies 78) on the original's lines: along z (turn 0/180) and along x (90/270), the gate (84) left open
    const NS = CORRAL.ns;
    const EW = CORRAL.ew;
    if (!PARK_D6) for (const [x, z] of NS) rail(x, z, 3.24, Math.PI / 2);
    if (!PARK_D6) for (const [x, z] of EW) rail(x, z, 3.24, 0);
    if (!PARK_D6) { const G = CORRAL.gate, g = H(G.x, G.z); for (const s of [-1, 1]) { B.add(cyl(0.08, 0.09, 1.5, 7), M.darkWood, G.x, g + 0.7, G.z + s * 1.5); } B.add(bbox(0.08, 0.08, 2.84, 0, 1), M.wood, G.x - 0.7, g + 1.0, G.z, 0, 0, 0.35); }   // the gate, swung open
    for (const t of PARK_D6 ? PARK_TROUGHS : CORRAL.troughs) trough(...t);   // (PLACE-3: the first two along the ridges they stood across: one end of each hung 0.8–1 m over the slope; the third, by the tank, as it was)
    // the water tank on posts (body 83) and the lean-to (85–90)
    if (!PARK_D6) { const { x, z } = CORRAL.tank, g = H(x, z); for (const [dx, dz] of [[-0.9, -1.1], [0.9, -1.1], [0.9, 1.1], [-0.9, 1.1]]) B.add(cyl(0.09, 0.1, 3.0, 6), M.darkWood, x + dx, g + 1.5, z + dz); B.add(cyl(1.1, 1.1, 1.7, 16, 1.5, false), tm('planks', { color: '#b88a5a' }), x, g + 3.85, z); for (const y of [3.2, 4.5]) B.add(new THREE.TorusGeometry(1.12, 0.04, 6, 24).rotateX(Math.PI / 2), M.iron, x, g + y, z); col({ type: 'box', x, z, hw: 1.2, hd: 1.3, top: g + 5.0, noStand: true, seeThrough: true }); }
    if (!PARK_D6) { const { x, z } = CORRAL.leanTo, g = H(x, z); for (const [dx, dz] of [[-1.7, -1.0], [1.7, -1.0], [-1.7, 1.0], [1.7, 1.0]]) B.add(cyl(0.08, 0.09, 2.4, 6), M.darkWood, x + dx, g + 1.2, z + dz); B.add(bbox(4.1, 0.1, 2.6, 0, 1), M.plank, x, g + 2.42, z, 0.12, 0, 0); B.add(bbox(4.3, 2.3, 0.25, 0.05, 2.2), M.adobe('#e6b07e'), x, g + 1.15, z + 1.15); col({ type: 'box', x, z: z + 1.15, hw: 2.15, hd: 0.15, top: g + 2.3, noStand: true, seeThrough: true }); }
    C.palm(56.1, -80.9, 1.0, 1.4); C.palm(60.4, -82.9, 0.9, 3.1); C.palm(R161 ? 46.4 : 49.2, R161 ? -73.6 : -74.4, 1.05, 0.2);   // (ROOMS-161, the review 17.12: off the temple door's way and the camera's line to it; ?rooms161=old where it stood)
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
  // (DESERT-POLISH-4: 10 cm further from the cart: it stood 8 cm into the cart's side (place-scan); a 2 cm gap, no slot he fits)
  if (WEDGE612) { crate(DP4 ? -30.7 : -30.6, -41.35, 0); crate(-31.3, -40.6, 0, 0.7); }   // (the pair touching, square to each other and the cart)
  else { crate(-31.2, -41.6, 0.3); crate(-31.3, -40.6, 0.3, 0.7); } barrel(-31.0, -36.8); sack(-33.0, -35.2, 0.4); sack(-33.85, -35.3, 1.2);   // (PLACE-3: the second 0.3 m off the house: 23 cm in its wall)
  // Hesk's berth: spare gear east of the yacht's stop (clear of its lines, the board and the poles)
  // (PLACE-3: on the ridge's gentler foot south of the sail: on its crest the crates and the barrels stood 20–65 cm over
  //  one side)
  // (WORLD-167t: the yacht has berthed at (−24, 11) since; its gear stood stranded in the open, the sail across a ridge.
  //  Now stacked at its camp stop (Hesk's deliveries to Ilka's camp), the sail gone with the yacht; ?world167=old as here)
  if (W167T) { const G = CAMP_GEAR || GEAR167; for (const [x, z] of G.barrels) barrel(x, z); for (const [x, z, ry, s] of G.crates) crate(x, z, ry, s); sack(...G.sack); }
  else {
  for (const [x, z] of [[-14.0, 4.5], [-13.4, 5.1]]) barrel(x, z);
  crate(-15.7, 4.3, 0.2); crate(-15.0, 5.1, 0.2, 0.7); sack(-15.6, 5.9, 0.9);
  }
  if (!W167T) { const g = H(-12.6, 0.2); B.add(cyl(0.22, 0.22, 3.6, 8, 1), tm('planks', { color: '#e8d8b8' }), -12.6, g + 0.25, 0.2, 0, 0, Math.PI / 2); col({ type: 'box', x: -12.6, z: 0.2, hw: 1.8, hd: 0.25, top: g + 0.45, seeThrough: true }); }   // (a rolled sail; all of it south of the track and the yacht's lines)
  // the south-west shore where the School's mesa stood: a grove of palms among rocks (the original has its trees there)
  // (DESERT-1812 D1: the oasis is on that shore again, with the original's three palms on their spots, desert.js: these
  //  five, two of them in its water now, are not planted; each still counts, so every palm after it keeps its kind)
  for (const [x, z, s, ry] of [[-70.5, 38.5, 1.0, 0.4], [-66.2, 42.8, 1.1, 2.2], [-73.4, 44.6, 0.9, 1.1], [-68.0, 48.2, 1.0, 3.5], [-62.8, 38.0, 0.95, 5.0]]) C.palm(x, z, s, ry, OASIS_D1);
  // the corral: barrels and sacks by the troughs
  if (!D3 && !PARK_D6) { barrel(50.8, -56.6); barrel(51.6, -57.0); sack(47.2, -57.4, 0.3); sack(48.0, -58.1, 1.5); crate(57.4, -58.2, 0.4); crate(58.3, -58.2, 0.4, 0.7); }   // (DESERT-1812 D3: on the park's main axis inside its gate, where the original has none: cut; D6: off the beds too)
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
    const hold = DAO && HAC ? (R.hacParts = []) : null;
    const guest = adobe({ hold, name: 'hacienda guest', x: Hg.x, z: Hg.z, w: Hg.w, d: Hg.d, h: Hg.h, ry: 0, tint: '#eab496', shutter: '#c84a3a', door: { side: 'front', u: -0.8 }, shut: true,
      windows: [{ side: 'front', u: 1.8 }, { side: 'front', u: 1.8, up: true }, { side: 'front', u: -2.2, up: true }, ...(HAC ? [] : [{ side: 'left', u: 1.4 }, { side: 'left', u: -1.6, up: true }]), { side: 'right', u: 2.0, up: true }, { side: 'back', u: 1.2, up: true }] });
    const bar = adobe({ hold, name: 'hacienda', x: Hb.x, z: Hb.z, w: Hb.w, d: Hb.d, h: Hb.h, ry: 0, tint: '#eab496', shutter: '#c84a3a', door: { side: 'right', u: 1.5 }, shut: true, lived: true, domes: [], roofDeck: true,
      windows: [{ side: 'right', u: -2.6 }, { side: 'front', u: 0.8 }, { side: 'back', u: -0.9 }] });
    // the yard walls joining the two houses (bodies 98, 99) and the well in the yard (100)
    // (ESMER-613, ?esmer613=old: both whole, the yard shut in: the south wall has its old gate's gap back, a plank leaf
    //  swung open flat against it, so the yard and its iron door, the Esmer base's second way out, are reached on foot:
    //  esmer202.js EB.yard.gate)
    if (HAC) { /* (DESERTHAC-2112: deserthac2112build.js) */ }
    else if (!E613) for (const z of [Y.z0, Y.z1]) lowWall((Y.x0 + Y.x1) / 2, z, Y.x1 - Y.x0 - 0.1, 0, 2.6, M.peach);
    else {
      const a = Y.x0 + 0.05, b = Y.x1 - 0.05, { x0: g0, x1: g1 } = EB.yard.gate, z = Y.z1;
      lowWall((Y.x0 + Y.x1) / 2, Y.z0, Y.x1 - Y.x0 - 0.1, 0, 2.6, M.peach);
      lowWall((a + g0) / 2, z, g0 - a, 0, 2.6, M.peach); lowWall((g1 + b) / 2, z, b - g1, 0, 2.6, M.peach);
      for (const x of [g0 - 0.12, g1 + 0.12]) { const g = H(x, z); B.add(bbox(0.36, 3.0, 0.5, 0.04, 1), M.stone, x, g + 1.5, z); col({ type: 'box', x, z, hw: 0.18, hd: 0.25, top: g + 3.0, noStand: true }); }
      { const g = H(g1 + 0.9, z + 0.3); B.add(bbox(1.4, 1.9, 0.07, 0.01, 0.6), M.plank, g1 + 0.95, g + 1.05, z + 0.29); for (const y of [0.45, 1.65]) B.add(bbox(1.42, 0.12, 0.04, 0, 0.5), M.darkWood, g1 + 0.95, g + y, z + 0.34); col({ type: 'box', x: g1 + 0.95, z: z + 0.3, hw: 0.72, hd: 0.07, top: g + 2.0, noStand: true }); }
    }
    // (DESERTLEFT-2112: on the yard's ground, the lowest under its 1.1 m ring (the yard is level at 1.70 m), not on the
    //  guest house's floor level (1.77 m), which stood its base 7 cm over the sand. ?desertleft2112=old(-well): as before)
    if (!HAC) { const { x, z } = Wl, g = DL2112.well ? Math.min(...Array.from({ length: 12 }, (_, k) => H(x + Math.cos(k * Math.PI / 6) * 1.1, z + Math.sin(k * Math.PI / 6) * 1.1)), H(x, z)) : guest.gy; B.add(cyl(1.0, 1.1, 0.9, 14, 1.5), M.stone, x, g + 0.45, z); B.add(cyl(0.72, 0.72, 0.2, 14, 0), M.dark, x, g + 0.85, z); for (const s of [-1, 1]) B.add(cyl(0.07, 0.07, 2.2, 6), M.darkWood, x + s * 0.9, g + 1.1, z); B.add(bbox(2.1, 0.12, 0.3, 0, 1), M.darkWood, x, g + 2.2, z); col({ type: 'cyl', x, z, r: 1.1, top: g + 0.9, noStand: true }); }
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
    // (DESERT-1812 D3: the original's two double street lamps (body 32) on their spots, the D-1812 kit's streetLampDouble,
    //  where the two horned pillars stood: its glass lit by the hour, lightlamps.js. Without the kit, the pillars)
    const SL = D3 ? DESERT1812K_KIT.data()?.pieces?.streetLampDouble : null;
    if (SL) for (const [x, z] of [[36.52, -124.97], [55.2, -112.59]]) {
      const g = H(x, z);
      for (const kind of Object.keys(SL.slots)) B.add(DESERT1812K_KIT.geometry('streetLampDouble', kind), kitMaterial(kind), x, g, z);
      for (const k of SL.colliders) col({ type: 'box', x: x + k.x, z: z + k.z, hw: k.w / 2, hd: k.d / 2, rot: k.ry || 0, top: g + k.y + k.h, bottom: g + k.y, ...(k.noStand ? { noStand: true } : {}), seeThrough: true });
      (R.haciendaLamps ||= []).push(W(x, z));
    }
    else for (const [x, z, ry] of [[36.5, -125.0, 0], [55.2, -112.6, 0]]) hornedPillar(x, z, ry, 4.25);
    C.palm(47.0, -126.8, 1.0, 0.9); C.palm(43.2, -112.0, 1.05, 2.0); C.palm(59.0, -122.5, 0.95, 4.1); C.palm(41.4, -127.1, 0.9, 1.6); C.palm(49.7, -108.5, 1.0, 5.0);
    R.hacienda = { door: own('hacienda'), guest: own('hacienda guest'), gy: bar.gy, roofY: bar.gy + Hb.h + 0.07, sage: W(sage.x, sage.z),
      sign: { x: Hb.x + Hb.w / 2, z: -117.6, y: bar.gy + 2.0 } };
  }

  // PURPOSES (3.11.2026): the three old doors kept are lived in; their doors are story/purposes.js's (d.own: no "Locked.")
  R.oldHomes = { s40: own('house s40'), s28: own('s28'), hall: own('hall') };
  R.school = W(SCHOOL_SITE.x, SCHOOL_SITE.z);
}
