// The Hamalayi (chapters 6–7): the mountains in Twinsun's north, where the ice is melting from below. An
// outdoor region on its own terrain patch, like Desert Island: terraces of snow separated by rock cliffs,
// connected by trails; impassable peaks all around.
//
// South → north: the foothills where Hesk's glider comes down (a shepherd's hut) · a meltwater gorge (a dead
// tree knocked across it with the ball is the bridge) · the switchback trail · Lhar, a village of stone
// houses on a terrace under a frozen waterfall · the pass along a ledge, cut by a rockslide; a rope-and-
// pulley lift up the cliff instead, its winch frozen (the project's heat post beside it can thaw it) · the
// old monastery on the upper terrace (the refuge) · the observatory on the peak, and the glacier basin with
// the ice vent (chapter 7).
//
// CONTRACT used by src/game/story/pass.js (chapter 6) and observatory.js (chapter 7). World coordinates.
//   R.landing {x,z,a}; R.glider {x,z}; R.gliderObj (its Group); R.hut {x,z}
//   R.gorge {tree:{x,y,z, fallen, fell(instant?), rock()}, prop:{x,y,z, knock()}}  ballTargets entries {…, tree:true}, {…, prop:true}
//   R.lhar {x,z}; R.npcSpots {yorna, pim, v1, v2, v3, keeper, hesk} {x,z,a}
//   R.lift {bottom:{x,z}, top:{x,z}, y0, y1, frozen, thaw(), up, ride(up, riders, done), speed, y, halt(), jolt()};
//   R.line the line's pulse, lamps, cable, crank, gauge and upper brake (winchline.js); R.heatPost {x,z, on, setOn(b)}
//   R.slide {x,z}  (the rockslide that blocks the ledge)
//   R.monastery {gate:{x,z}, yard:{x,z}, hall:{x,z,y,ry,sill}}  (hall: the hall's door on its porch: story/hamlife.js)
//   R.chimney(doorId, on), R.lharWindows(on): a house's smoke, Lhar's window glow (story/hamlife.js, by the story's phase)
//   R.observatory {door:{x,z}, x,z}; R.vent {x,z, open, setOpen(b)}; R.basin {x,z}
//   R.ventDiscs [{i, x,y,z, warm, free, breathing, setFree(b)}] five carved discs round the vent's seal (three warm: they
//   steam once the cap is melted; two choked under ice: PUZZLES P-B); a choked one's ball target {…, disc:i} calls
//   R.onDisc(i) (story/observatory.js); R.ventPuff(i, s) jets a disc's steam for s seconds
//   R.ventRing (only with ?ch7stage=new, and then no discs: R.ventDiscs is empty) the seal's turning ring and its five
//   grooves (ventseal.js)
//   R.snow {setLevel(0..1)}
import * as THREE from 'three';
import { gemGeo, coreOfGem, linkedCore, asShell } from './crystallook.js';
import { Terrain } from '../engine/terrain.js';
import { V2212, onSkids, gliderRun } from './vehicles2212.js';
import { buildGlider } from './valveroom.js';
import { STUCK320_OLD } from '../engine/physics.js';
import { quietRock } from './quietrock.js';
import { ground2312 } from '../engine/texround2312.js';
import { textures } from '../engine/textures.js';
import { rng, smoothstep, distToSegment } from '../engine/math.js';
import { rockGeometry, treeGeometry } from './vegetation.js';
import { tm, pm, ctex, cached, bbox, cyl, lathe, tube, Batch, member, rod, mesh, instances, lodInstances, BATCH } from './kit.js';
import { viewCull } from '../engine/viewinst.js';
import { warmFade } from '../engine/warmup.js';
import { Plume } from '../engine/softfx.js';
import { Kit, MAT, barrel, crate, handCart } from './props.js';
import { oldGate, waystone } from './props-lba1hamalayi.js';
import { gridCapture, snowLips, iceTint, basinDress, ventDress, gorgeRiver } from './hamalayi-finish.js';
import { archLane } from './wave8world.js';   // (FEET-66: the arch's steps, a walk the snow lips keep off)
import { makeTree } from './hamalayi-tree.js';
import { CH7_NEW } from './ch7stage.js';
import { ventSeal } from './ventseal.js';
import { roomOcc, occCollider } from './roomocc.js';
import { CRITIC } from './critic2412.js';
import { buildWinchLine } from './winchline.js';
import { HP1, hp1SaneSpot } from './hamapolish1.js';   // (HAMA-POLISH-1: the lift's foot open while the platform is up; an old save on a roof or inside a solid loads on open ground; ?hamapolish1=old)
import { armCols, signCol } from './signcol.js';   // (WORLD-SENSE P229: the signposts' arms)
import { geo613, mat613 } from './props613.js';   // (PROPS-613: ORDER-131's shelter and Hesk's bedroll; ?props131=old: the code-built ones)
import { MM, TRIM, mountainHouse, mountainSign, noticeBoard, dryWall, fence, woodpile, sledge, trough, hayRack, dryingRack, lanternPost, firePit, markerFlag, windsock, bellPost, wheel, liftWinch, prayerWheels, monasteryHall, monasteryGate, observatory, heatCabinetDress, drift, logGeo } from './props-mountain.js';

export const HAMALAYI = { x: 4300, z: 0 };
const SIZE = 230, SEGS = 230;
const L0 = 3.0, L1 = 12.0, L3 = 22.0, L4 = 30.0, LB = 16.0; // foothills, Lhar, monastery, peak, glacier basin

// ================================================================== layout (local)
const LANDING = { x: 4, z: 86 };
// (LAZY-REGIONS: the glider field, known before the Hamalayi is built: travel.js)
export const HAMALAYI_FIELD = { landing: { x: HAMALAYI.x + LANDING.x, z: HAMALAYI.z + LANDING.z, a: Math.PI }, glider: { x: HAMALAYI.x + LANDING.x + 5, z: HAMALAYI.z + LANDING.z - 2 } };
const HUT = { x: -12, z: 80 };
const GORGE = { z0: 39, z1: 47, bridgeX: -6 };
const TRAIL = [[16, 34], [30, 25], [24, 15], [12, 9]];           // switchbacks L0 → L1
const LHAR = { x: -8, z: 12, r: 22 };
const LEDGE = [[22, 0], [38, -6], [50, -18]];                       // the pass (L1 rising), cut by the slide
const SLIDE = { x: 38, z: -6 };
const LIFT = { x: 24, z: -22.2, top: { x: 24, z: -28.5 } };        // platform on L1 at the cliff foot, rises to L3
const MONAST = { x: 34, z: -44 };
const RIDGE = [[18, -40], [6, -56], [-6, -66]];                     // monastery terrace → peak (L3 → L4)
const OBS = { x: -14, z: -72 };
// THE SECOND SHIFT (chapter 7, "The wrong roof"): Sefa's old signalling shutter on the peak's south lip, and the old house
// in Lhar it was aimed at (the goats' house now: its ridge clears the rock shelf, Lhar's other roofs do not)
const SHUT = { x: -12.6, z: -59.7 };
const GOATS = { x: -21, z: 27, ry: Math.PI };
const BASIN = { x: -48, z: -46, r: 20 };
const DESCENT = [[-22, -66], [-34, -58]];                            // peak → basin (L4 → LB)
const VENT = { x: -50, z: -48 };
// SD-3: the walks a player makes (painted as trodden paths; the dressing keeps clear of them) — [points, half-width]
const PATHS = [
  [[[4, 86], [-1, 74], [-5, 62], [-6, 54], [-6, 33]], 1.8],                    // landing → the tree bridge
  [[[-6, 36], [5, 35.5], [16, 34]], 1.8],                                      // the bridge → the trail
  [[[12, 9], [-8, 13]], 2.0],                                                  // the trail's top → the square
  [[[-8, 13], [4, 5], [12, -5], [19, -14], [24, -20]], 1.6],                   // the square → the lift
  [[[24, -31], [29, -33], [34, -33], [34, -40]], 1.6],                         // the lift's top → the gate → the yard
  [[[34, -32.4], [25, -32.4], [18, -40]], 1.8],                                // the gate → round the wall → the ridge path
  [[[-6, -66], [-14, -66], [-22, -66]], 1.8],                                  // the ridge's end → the door → the descent
];
// spots the story uses (NPCs, interactions, spawns, enemies, ball-throw rings): nothing solid is placed in them
const KEEP = [
  ['landing', 4, 86, 3], ['hesk', 5.5, 82, 1.6], ['glider', 9, 84, 5.5], ['tree', -5.4, 37.8, 5.5], ['bridgeS', -6, 50, 2.5],
  ['lharTest', -8, 20, 1.6], ['shrine', -8, 13, 2.2], ['yorna', -6, 6, 1.8], ['pim', -3, 7.5, 1.8], ['v1', -18, 8, 1.8], ['v2', -14, 1, 1.8], ['v3', 0, 2, 1.8],
  ['kite', -8.6, -13.4, 5], ['heatPost', 20.8, -19.8, 2.2], ['pad', 24, -22.2, 2.6], ['liftBottom', 24, -20, 2], ['winchUse', 26.4, -19.4, 1.2], ['rope', 27.8, -20.8, 1.0],
  ['yornaW', 24, -18.6, 1.2], ['mite0', 20, -17, 1.5], ['mite1', 27, -16, 1.5], ['mite2', 30, -19, 1.5],
  ['liftTop', 24, -29.5, 2.2], ['riders', 24, -31, 2.0], ['crank', 25.6, -29.5, 1.2], ['ramp', 24, -26, 2.4],
  ['gate', 34, -33, 2], ['hesk7', 36, -32, 1.2], ['yard', 34, -40, 2.2], ['y0', 31, -40, 1.2], ['y1', 32.5, -39, 1.2], ['y3', 35.5, -39, 1.2], ['y4', 37, -40, 1.2], ['c7spawn', 34, -38, 1.2], ['c10land', 36, -37, 1.5],
  ['obsDoor', -14, -66, 2], ['obsOut', -14, -63.8, 1.2], ['nmite0', -9.3, -61.4, 1.2], ['nmite0b', -5.3, -61.4, 1.2], ['nmite1', -11.2, -62.7, 1.2], ['nmite1b', -7.2, -62.7, 1.2], ['crawler', 10, -49.5, 1.5],
  ['basin', -48, -46, 21], ['slide', 38, -6, 4],
];

const r0 = rng(9191);
const MAT_WOOD = () => tm('wood', { color: '#6a4a30' });
const SPH = () => cached('hsack', () => new THREE.SphereGeometry(0.28, 10, 7));
const seg = (P, x, z) => { let d = 1e9; for (let i = 0; i < P.length - 1; i++) d = Math.min(d, distToSegment(x, z, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1])); return d; };
// position along a polyline (0..1) of the nearest point
function along(P, x, z) {
  let best = 1e9, tAt = 0, acc = 0; const L = [];
  let tot = 0; for (let i = 0; i < P.length - 1; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); L.push(l); tot += l; }
  for (let i = 0; i < P.length - 1; i++) {
    const [ax, az] = P[i], [bx, bz] = P[i + 1], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
    const d = Math.hypot(x - ax - dx * t, z - az - dz * t);
    if (d < best) { best = d; tAt = (acc + t * L[i]) / tot; }
    acc += L[i];
  }
  return tAt;
}

// WORLD-SHAPE: the terraces' edges wander (no straight cliff lines, no square wall of peaks), as LBA's rock does;
// they hold still where the story needs a cliff exactly (the lift at x 24, the tree bridge at x −6)
const wander = (t, a) => Math.sin(t * 0.071 + a) * 0.6 + Math.sin(t * 0.153 + a * 2.3) * 0.3 + Math.sin(t * 0.31 + a * 0.7) * 0.1;
const still = (v, at, r0, r1) => smoothstep(r0, r1, Math.abs(v - at));
// the gorge's line: a bend either side of the tree bridge
const GM = (x) => 3 * Math.sin(x * 0.045 + 0.8) * still(x, GORGE.bridgeX, 7, 22);
// terrace map: which level a point belongs to (before trails are cut in)
function level(x, z) {
  // the outer wall of peaks: a rounded ring with bays and spurs
  const a = Math.atan2(z - 5, x);
  const edge = Math.pow(Math.pow(Math.abs(x) / 100, 4) + Math.pow(Math.abs(z - 5) / 102, 4), 0.25) + Math.sin(a * 5 + 1) * 0.022 + Math.sin(a * 9 + 2) * 0.012 + Math.sin(a * 3) * 0.015;
  if (edge > 0.93) return 34 + (Math.min(edge, 1.17) - 0.93) * 300;   // (the corners no higher than the old square wall's)
  if (z > 31 + 2.6 * (0.5 + 0.5 * wander(x, 1)) * still(x, GORGE.bridgeX, 6, 16)) return L0;
  // the glacier basin west, the peak north-west, the monastery terrace north-east
  if (Math.hypot(x - BASIN.x, z - BASIN.z) < BASIN.r + 6 + Math.sin(Math.atan2(z - BASIN.z, x - BASIN.x) * 3) * 3) return LB;
  if (Math.hypot((x - OBS.x) / 1.2, z - OBS.z) < 14 + Math.sin(Math.atan2(z - OBS.z, x - OBS.x) * 4 + 1) * 1.2) return L4;
  const north = -26 + 3 * wander(x, 4) * still(x, LIFT.x, 6, 16);
  if (z < north && x > 3 * wander(z, 7)) return L3;
  if (z < north) return 26;                     // high rock between the terraces
  if (x > 46 + 3.5 * wander(z, 2) * still(z, -10, 11, 20)) return 24;   // the east wall above the pass (straight along the ledge)
  return L1;
}
function heightFn(x, z) {
  // blurred terrace levels: sample a small cross so the cliffs are steep but not knife-edged
  const e = 1.6;
  let h = (level(x, z) * 4 + level(x + e, z) + level(x - e, z) + level(x, z + e) + level(x, z - e)) / 8;
  // the meltwater gorge across the foothills
  const gz = z - GM(x);
  if (gz > GORGE.z0 && gz < GORGE.z1) h = Math.min(h, 0.4 + 2.6 * Math.pow(Math.abs(gz - (GORGE.z0 + GORGE.z1) / 2) / ((GORGE.z1 - GORGE.z0) / 2), 6));
  // a way back up out of the gorge at its east end
  if (x > 36 && gz > GORGE.z0 - 2 && gz < GORGE.z1 + 2) h = Math.max(h, L0 - 0.1 - Math.max(0, 46 - x) * 0.3);
  // trails: ramps that cut through the cliffs between levels
  const ramp = (P, y0, y1, w) => { const d = seg(P, x, z); if (d < w + 2) { const y = y0 + (y1 - y0) * along(P, x, z); const k = smoothstep(w + 2, w, d); h = h + (y - h) * k; } };
  ramp(TRAIL, L0, L1, 2.6);
  ramp(LEDGE, L1, L1 + 6, 1.8);
  ramp(RIDGE, L3, L4, 2.4);
  ramp(DESCENT, L4, LB, 2.4);
  // snowdrifts and lumps on the flats
  const lump = Math.sin(x * 0.21 + z * 0.13) * Math.sin(z * 0.17 - x * 0.07) * 0.35;
  return h + lump;
}

const C = (c) => new THREE.Color(c);
const COL = { snow: C('#ffffff'), snowShade: C('#e0ecf3'), rock: C('#d8c8b8'), rockDark: C('#b8a898'), trail: C('#b8a088'), ice: C('#bcdcf0') };
// (HAMALAYI-POLISH: GRID holds the heights the terrain was built from; its rock weight is the steep vertices grown by a
// cell and blurred, so the snow/rock split falls on flat ground instead of in a comb of one-cell teeth: hamalayi-finish.js)
let GRID = null;
const _ice = new THREE.Color();
function colorFn(x, z, h, slope, c) {
  c.copy(COL.snow).lerp(COL.snowShade, 0.25 + Math.sin(x * 0.5 + z * 0.3) * 0.1);
  const rk = Math.max(smoothstep(0.75, 1.4, slope), GRID ? GRID.rock(x, z) : 0);
  if (rk > 0) c.lerp(COL.rock, rk);
  if (h > 32) c.lerp(COL.rockDark, 0.3);
  if (Math.hypot(x - BASIN.x, z - BASIN.z) < BASIN.r + 4 && Math.abs(h - LB) < 1.2) { iceTint(x, z, _ice, Math.hypot(x - VENT.x, z - VENT.z)); c.lerp(_ice, 0.88 * (1 - rk)); }   // (mottled glacier ice: patches of deep blue, teal, frost, wind-blown powder)
}
function splatFn(x, z, h, slope, w) {
  w[0] = 0; w[1] = 1; w[2] = 0; w[3] = 0; w[4] = 0;
  const tr = Math.min(seg(TRAIL, x, z), seg(LEDGE, x, z), seg(RIDGE, x, z), seg(DESCENT, x, z));
  const rk0 = smoothstep(0.7, 1.25, slope), rk = GRID && tr > 1.3 ? Math.max(rk0, GRID.rock(x, z) * smoothstep(1.3, 2.4, tr)) : rk0;   // (the trails keep their own edge)
  w[2] = rk; w[1] = 1 - rk;
  if (tr < 2.2) { w[3] = smoothstep(2.2, 1.0, tr) * 1.3; w[1] *= 0.6; }
  // trodden paths with a wandering edge (PATHS), a ragged paved square, the monastery's paved yard
  let pd = 1e9, pw = 0;
  for (const [P, hw] of PATHS) { const d = seg(P, x, z) - hw * (0.55 + 0.18 * Math.sin(x * 0.7 + z * 0.43) + 0.1 * Math.sin(z * 1.9 - x * 0.3)); if (d < pd) { pd = d; pw = hw; } }
  if (pd < 0.8 && slope < 0.9) { const k = smoothstep(0.8, -0.2, pd); w[3] = Math.max(w[3], k * 1.1); w[1] *= 1 - k * 0.45; }
  const a = Math.atan2(z - LHAR.z - 1, x - LHAR.x), rr = 8.6 + Math.sin(a * 3 + 1) * 1.1 + Math.sin(a * 7 + 2) * 0.45;
  // (P135: the trodden ways stop at the paving's edge: inside the square and the yard the paving wins over them. They
  //  crossed both as earth — the square a broken ring round its shrine, open on the east; the yard's flags stopped 3 m
  //  short of its gate — read as paving cut off)
  if (Math.abs(h - L1) < 1) { const k = smoothstep(rr + 0.6, rr - 0.6, Math.hypot(x - LHAR.x, z - LHAR.z - 1)); if (k > 0) { w[4] = Math.max(w[4], 0.95 * k); w[1] *= 1 - k * 0.5; w[3] *= 1 - k; } }
  if (x > MONAST.x - 8.6 && x < MONAST.x + 8.6 && z > MONAST.z - 1.4 && z < MONAST.z + 9.6) { const e = Math.min(x - MONAST.x + 8.6, MONAST.x + 8.6 - x, z - MONAST.z + 1.4, MONAST.z + 9.6 - z) + Math.sin(x * 1.3 + z) * 0.25; const k = smoothstep(0.0, 1.2, e); w[4] = Math.max(w[4], 0.95 * k); w[1] *= 1 - k * 0.6; w[3] *= 1 - k; }
}

// FIX-195 (P198, a pilot tester's wish): snow on the Hamalayi's pines. A copy of the shared pine (vegetation.js caches it
// for every island) with the tops of its needle tiers painted white in its vertex colours: the same triangles, the same
// draws, no texture. Both LODs, so a pine keeps its snow as it switches. Upward faces only (normal.y), above the trunk.
const SNOWCAP = new Map();
function snowCapped(geo) {
  if (SNOWCAP.has(geo)) return SNOWCAP.get(geo);
  const g = geo.clone(), P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color;
  if (C && N) {
    const col = C.array.slice(), snow = [0.95, 0.97, 1.0];
    for (let i = 0; i < P.count; i++) {
      const y = P.getY(i);
      if (y < 1.35) continue;
      // (vegetation.js: tier i spans y 1.375 + i … 1.925 + i: its height within the tier, 0 at the skirt, 1 at the top;
      //  its sides face up too (normal.y ≈ 0.9), so the white fades out down each tier, a cap and a green skirt)
      const u = Math.min(1, ((y - 1.375) - Math.floor(y - 1.375)) / 0.55);
      const k = smoothstep(0.55, 0.85, N.getY(i)) * smoothstep(0.3, 0.75, u) * (0.85 + 0.15 * Math.sin(P.getX(i) * 9 + P.getZ(i) * 7));
      if (k <= 0) continue;
      for (let c = 0; c < 3; c++) col[i * 3 + c] += (snow[c] - col[i * 3 + c]) * Math.min(1, k);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  }
  g.userData = { ...geo.userData };
  SNOWCAP.set(geo, g);
  return g;
}

// powder snow: soft drifts and a sparkle of blue-white grains
const snowTex = () => ctex('hsnow', 256, 256, (x, S) => {
  const r = rng(23);
  x.fillStyle = '#f0f7fb'; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 60; i++) {
    const cx = r() * S, cy = r() * S, rad = 20 + r() * 50;
    for (const [ox, oy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) { const g = x.createRadialGradient(cx + ox, cy + oy, 2, cx + ox, cy + oy, rad); g.addColorStop(0, r() < 0.5 ? 'rgba(205,225,236,0.35)' : 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(228,240,247,0)'); x.fillStyle = g; x.fillRect(cx + ox - rad, cy + oy - rad, rad * 2, rad * 2); }
  }
  for (let i = 0; i < 900; i++) { x.fillStyle = r() < 0.5 ? 'rgba(165,195,213,0.35)' : 'rgba(255,255,255,0.9)'; x.fillRect(r() * S, r() * S, 1.5, 1.5); }
});
const flagTex = () => ctex('hflags', 128, 32, (x, W, H) => { const cols = ['#d8302a', '#e8c030', '#2f8a3a', '#2a6ad8', '#f4f4f4']; for (let i = 0; i < 5; i++) { x.fillStyle = cols[i]; x.fillRect(i * W / 5 + 2, 0, W / 5 - 4, H); } }, true);

// ================================================================== build
export function* buildHamalayiSteps(scene, physics) {
  const ox = HAMALAYI.x, oz = HAMALAYI.z;
  const group = new THREE.Group(); group.name = 'hamalayi'; group.visible = false; group.position.set(ox, 0, oz); scene.add(group);
  const W = (x, z) => ({ x: ox + x, z: oz + z });
  const col = (c) => physics.add({ ...c, x: c.x + ox, z: c.z + oz });
  const updaters = [];
  const TX = textures();
  GRID = gridCapture(heightFn, SIZE, SEGS);
  const terrain = new Terrain({ size: SIZE, segs: SEGS, tile: Math.ceil(SEGS / 2), squares: BATCH.on ? 25 : 0, heightFn: GRID.fn, colorFn, splatFn, textures: { ...TX, rock: TX.cliff, ...quietRock(TX.cliff, 'hamalayi'), sand: snowTex(), cobble: TX.cobble }, t2312: ground2312('hamalayi') });   // (TEXROUND-2312: the rock's edge wanders)   // (QUIET-ROCK: the flat rock by the cliffs the quiet granite, in the cliff tile's colour)
  group.add(terrain.mesh);
  physics.terrain.addPatch(terrain, ox, oz);
  yield;   // (TITLE-LOAD: a step of the build: the loading card paints between steps, regions.js buildAsync)
  GRID = null;   // (the finish below reads the terrain itself)
  // (FEET-66: and the wave-8 arch's steps down the bank to the gorge: the lip over the ledge's rim lay over their top
  //  treads, 20 cm of drawn snow over his feet there)
  const AL = archLane(), ARCH_STEPS = [[AL.a.x - ox, AL.a.z - oz], [AL.b.x - ox, AL.b.z - oz]];
  const lips = snowLips(terrain, group, { levels: [L0, L1, LB, L3, 24, 26, L4],
    // (no lip where a trail or a walk crosses the rim)
    fade: (x, z) => smoothstep(1.4, 3.4, Math.min(seg(TRAIL, x, z), seg(LEDGE, x, z), seg(RIDGE, x, z), seg(DESCENT, x, z))) * smoothstep(0.4, 2.4, Math.min(seg(ARCH_STEPS, x, z) - AL.hw, ...PATHS.map(([P, hw]) => seg(P, x, z) - hw))),
    // (FEET-66B: beside the arch's steps the lip tapers out, ending 0.8 m off the steps' edge, as the user asked)
    taper: (x, z) => seg(ARCH_STEPS, x, z) - AL.hw < 2.6 });
  const H = (x, z) => terrain.heightAt(x, z);
  const R = {
    id: 'hamalayi', outdoor: true, grade: 1.0, gradeTint: null,   // (WA-13b: no frame grade; the snow and the sky light are cyan at the source, as LBA1's ice)
    group, lights: [], exits: [], searches: [], ballTargets: [], updaters, music: 'hamalayi',
    env: { fog: '#dfe8f2', sun: '#fff6ec', hemiSky: '#eef5fd', hemiGround: '#bcc2cb', sunI: 2.6, hemiI: 1.6, fogRange: [70, 250] },
    terrain,
  };
  R.env.fogColor = new THREE.Color(R.env.fog);
  const B = new Batch(group);
  const stone = (c = '#b8b0a4') => tm('stone', { color: c });
  const slate = tm('slate', { color: '#7a8090' });
  const wood = tm('wood', { color: '#8a6040' });
  const darkWood = tm('wood', { color: '#5a3a24' });
  const iron = pm('#4a4c54', 0.5, { metalness: 0.5 });
  const rope = pm('#c8b08a', 0.9);
  const snowM = pm('#f6faff', 0.9);
  const ice = pm('#bfe4ff', 0.15, { transparent: true, opacity: 0.85, metalness: 0.1 });
  const teal = tm('teal', { rough: 0.55, metal: 0.3 });

  // ---- SD-3 dressing: one Kit per area (merged per material, culled per area); every placed piece is checked
  // against the story's spots and the walking routes (R.dress.log lists any piece that intrudes), and gets a collider
  const KITS = {}, kitOf = (a) => (KITS[a] ??= new Kit(group));
  const dress = { log: [], placed: [] }, keep = KEEP.slice();
  const footR = (fp) => (fp.r != null ? fp.r : Math.hypot(fp.hw, fp.hd));
  const check = (name, x, z, rad) => {
    for (const [k, kx, kz, kr] of keep) { const d = Math.hypot(x - kx, z - kz); if (d < kr + rad * 0.8) dress.log.push(`${name} @${x.toFixed(1)},${z.toFixed(1)} in ${k} (${d.toFixed(1)} < ${(kr + rad * 0.8).toFixed(1)})`); }
    for (const [P, hw] of PATHS) { const d = seg(P, x, z); if (d < hw + rad * 0.8) dress.log.push(`${name} @${x.toFixed(1)},${z.toFixed(1)} on a path (${d.toFixed(1)} < ${(hw + rad * 0.8).toFixed(1)})`); }
  };
  // put(area, name, x, z, ry, build(k) → footprint, opts): builds at the ground there, adds the collider
  //   opts: y (absolute base), col: 'box' | 'cyl' | false, stand (may be stood on), see (camera looks over), nocheck
  const put = (area, name, x, z, ry, fn, o = {}) => {
    const k = kitOf(area), gy = o.y ?? H(x, z);
    if (globalThis.__PLACE_REC) globalThis.__PLACE_REC.next = { name };   // (PLACE-3: the piece's name for tests/place-scan.mjs)
    let fp = k.at(x, gy, z, ry, () => fn(k)) || {};
    if (fp instanceof Kit) fp = {};
    const rad = footR(fp.hw != null || fp.r != null ? fp : { r: 0.3 });
    if (!o.nocheck) check(name, x, z, rad);
    if (o.col !== false && (fp.hw != null || fp.r != null)) {
      const top = gy + (fp.top ?? 1);
      const c = fp.r != null && o.col !== 'box' ? { type: 'cyl', x, z, r: fp.r, top } : { type: 'box', x, z, hw: fp.hw ?? fp.r, hd: fp.hd ?? fp.r, rot: ry, top };
      if (!o.stand) { c.noStand = true; c.block = true; }   // (FEET-66B: block, as SOLID-NPC's props: a low one, a trough, a sledge, within a step, was walked through)
      if (o.see) c.seeThrough = true;
      col(c);
    }
    // (WORLD-SENSE P229: a signpost's arrows at his head's height, and the rocks piled round its foot, 1.2 m across: the
    //  post's collider is 0.22 m round)
    if (fp.arms) { armCols(col, x, z, gy, fp.arms, ry); if (fp.foot) signCol(col, x, z, fp.foot, fp.foot, 0, gy + 0.36); }
    dress.placed.push({ name, x, z, r: +rad.toFixed(2) });
    return { ...fp, gy };
  };
  // region-local point of a piece's local (lx, lz) placed at (x, z) turned ry
  const loc = (x, z, ry, lx, lz) => [x + Math.cos(ry) * lx + Math.sin(ry) * lz, z - Math.sin(ry) * lx + Math.cos(ry) * lz];
  // prayer flags: every quad of every line in one mesh (they were a draw call each)
  const flagPos = [], flagUV = [];
  const flagLine = (a, b, sag, step = 0.62) => {
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(2, Math.floor(L / step)), ry = -Math.atan2(b[2] - a[2], b[0] - a[0]);
    B.add(tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag, (a[2] + b[2]) / 2], b], 0.015, 4, 1), rope, 0, 0, 0);
    const cs = Math.cos(ry), sn = Math.sin(ry);
    for (let k = 1; k < n; k++) {
      const t = k / n, x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t, y = a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, u = (k % 5) / 5;
      const q = [[-0.17, 0], [0.17, 0], [0.17, -0.42], [-0.17, -0.42]].map(([lx, ly]) => [x + lx * cs, y + ly, z - lx * sn]);
      for (const i of [0, 3, 1, 1, 3, 2]) flagPos.push(...q[i]);
      for (const i of [0, 3, 1, 1, 3, 2]) flagUV.push(u + (i === 1 || i === 2 ? 0.2 : 0), i < 2 ? 1 : 0);
    }
  };

  // ---- the backdrop: far peaks all round (scenery beyond the walkable patch)
  {
    const peakG = cached('hpeak', () => new THREE.ConeGeometry(1, 1, 7, 3));
    const list = [];
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * Math.PI * 2, r = 135 + r0() * 40;
      list.push({ x: Math.cos(a) * r, y: -5, z: Math.sin(a) * r, ry: r0() * 6, sx: 28 + r0() * 22, sy: 50 + r0() * 45, sz: 28 + r0() * 22 });
    }
    // (HEADING-LOAD-2: culled to the view per square, viewinst.js: a ring round the whole area, drawn in full at every heading)
    viewCull(instances(group, peakG, pm('#c8d0dc', 0.9, { flatShading: true }), list, { cast: false }), { cell: 40 });
    const caps = list.map((p) => ({ ...p, y: p.y + p.sy * 0.55, sx: p.sx * 0.46, sy: p.sy * 0.46, sz: p.sz * 0.46 }));
    viewCull(instances(group, peakG, pm('#ffffff', 0.85, { flatShading: true }), caps, { cast: false }), { cell: 40 });
  }

  // ---- the glider's landing and the shepherd's hut
  // (P65-2 OVERLAP-SWEEP: the group 0.06 m under the snow, was 0.2 m over it: the fuselage's belly hung 25 cm over the
  //  snow at its lowest; now it rests in it)
  const glider = new THREE.Group(); glider.position.set(LANDING.x + 5, H(LANDING.x + 5, LANDING.z - 2) - 0.06, LANDING.z - 2); glider.rotation.set(0.05, 0.6, 0.12); group.add(glider);
  let gliderCol;
  if (V2212.hamglider) {
    // (VEHICLES-2212: Hesk's own glider, the one of Citadel's field and the Desert's, on its skids on the slope, its nose where
    //  the films fly it; its collider the fuselage, the wing walked under, as theirs (travel.js). ?vehicles2212=old-hamglider)
    const GB = new Batch(glider), x = LANDING.x + 5, z = LANDING.z - 2;
    for (const o of buildGlider().children) { o.updateMatrix(); GB.addM(o.geometry, o.material, o.matrix.clone()); }
    GB.build(); onSkids(glider, H, x, z, 0.6);
    gliderCol = col({ type: 'box', x, z, hw: 0.9, hd: 2.9, rot: 0.6, top: glider.position.y + 1.7, noStand: true });
  } else {
    const GB = new Batch(glider), body = pm('#c8b890', 0.55), trim = pm('#7a2a1a', 0.5);
    GB.add(cyl(0.7, 0.45, 5.0, 14, 0), body, 0, 1.0, 0, Math.PI / 2, 0, 0);
    GB.add(bbox(9.5, 0.12, 1.5, 0.04, 1), body, 0, 1.85, -0.3);
    GB.add(bbox(9.6, 0.05, 0.25, 0.01, 1), trim, 0, 1.92, -0.95);
    GB.add(bbox(2.6, 0.08, 0.8, 0.02, 1), body, 0, 1.3, 2.4);
    GB.build();
    // (rot as the glider's own turn, 0.6: a box's rot is its mesh's rotation.y, as the houses' below. It was -0.6, the
    //  mirror image: the wing was walked through on one side and an unseen wall stood across the snow on the other,
    //  with Hesk's mark inside it)
    gliderCol = col({ type: 'box', x: LANDING.x + 5, z: LANDING.z - 2, hw: 4.8, hd: 1.4, rot: 0.6, top: H(LANDING.x + 5, LANDING.z - 2) + 2, noStand: true });
  }
  // (CRITIC-2412 S4: the wing is over his head and no collider, and the first talk of the land was framed from behind it, its
  //  cloth over both of them: the camera's own volume, as the bridge's trestles are, island.js CAM-FIXTOP)
  if (CRITIC && V2212.hamglider) { const w = W(LANDING.x + 5, LANDING.z - 2); roomOcc(R, physics.terrain).add({ kind: 'box', camOnly: true, x: w.x, z: w.z, hw: 5.0, hd: 1.1, rot: 0.6, y0: glider.position.y + 1.0, y1: glider.position.y + 2.4, name: 'glider wing' }); }
  R.landing = { ...W(LANDING.x, LANDING.z), a: Math.PI };
  R.glider = W(LANDING.x + 5, LANDING.z - 2);
  R.gliderObj = glider;   // (TRAVEL-1: the journey film flies its twin)
  R.gliderCol = gliderCol;   // (VEHICLES-2212: off with it while the story's own glider stands in the Hamalayi)
  // a stone house (props-mountain.js): placed on the lowest ground under its footprint; door spot as before
  // (door·w − w/2 + 0.5 along the front, 0.9 m out), so R.hut and the village's doors don't move
  const smokes = [], houses = [];
  const stoneHouse = (area, x, z, ry, w, d, h, o = {}) => {
    let gy = 1e9; for (const [lx, lz] of [[0, 0], [-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]]) { const [px, pz] = loc(x, z, ry, lx, lz); gy = Math.min(gy, H(px, pz)); }
    gy = Math.min(gy, H(x, z) - 0.3);
    const fp = put(area, 'house', x, z, ry, (k) => mountainHouse(k, { w, d, h, ...o }), { y: gy, nocheck: true, col: false });
    col({ type: 'box', x, z, hw: fp.hw, hd: fp.hd, rot: ry, top: gy + fp.top });
    if (fp.lean) { const [lx, lz] = loc(x, z, ry, fp.lean.lx, fp.lean.lz); col({ type: 'box', x: lx, z: lz, hw: fp.lean.hw, hd: fp.lean.hd, rot: ry, top: gy + fp.lean.top }); }
    let smoke = null;
    if (fp.smoke) { const [sx, sz] = loc(x, z, ry, fp.smoke[0], fp.smoke[2]); smokes.push((smoke = { x: sx, y: gy + fp.smoke[1], z: sz })); }
    const ridge = (s) => { const [px, pz] = loc(x, z, ry, s * (fp.ridge.hx - 0.1), 0); return [px, gy + fp.ridge.y + 0.05, pz]; };
    const cs = Math.cos(ry), sn = Math.sin(ry), dx = w * (o.door ?? 0.4) - w / 2 + 0.5;
    const hs = { x, z, ry, w, d, hw: fp.hw ?? w / 2, hd: fp.hd ?? d / 2, gy, ridge, door: { x: ox + x + cs * dx + sn * (d / 2 + 0.9), z: oz + z - sn * dx + cs * (d / 2 + 0.9) } };
    houses.push(hs); keep.push(['door', hs.door.x - ox, hs.door.z - oz, 1.1]);
    // (DOOR-SWEEP: each house's door, for ihomes.js — the landing's hut, Lhar's five houses, the observatory keeper's:
    //  they were drawn doors that did and said nothing. id 'ham-<area><n>', the sill on the front's face)
    const n = houses.filter((q) => q.area === area).length; hs.area = area;
    (R.shutDoors ||= []).push({ id: `ham-${area}${n}`, x: hs.door.x, y: gy, z: hs.door.z, ry, sill: { x: ox + x + cs * dx + sn * (d / 2), z: oz + z - sn * dx + cs * (d / 2) } });
    // (HAMALAYI-LIFE: a house's chimney smokes while somebody is home: story/hamlife.js R.chimney(id, on))
    if (smoke) (R.chimneys ||= {})[`ham-${area}${n}`] = smoke;
    return hs;
  };
  R.hut = stoneHouse('landing', HUT.x, HUT.z, 0.4, 4.4, 3.6, 2.4, { lean: -1, seed: 5, trim: TRIM.green, doorC: TRIM.ochre, pots: true }).door;
  // the landing field: two rows of marker flags along the glider's run, a windsock at its end; the shepherd's yard:
  // a dry-stone fold with a hay rack, a frozen trough, a woodpile, a sledge, a drying rack; a sign to Lhar
  {
    // the field's edge: an arc of marker flags east and north of the glider, the windsock at its far end
    [[15.5, 90], [16.5, 85.5], [16.8, 81], [16, 76.5], [14, 72.5], [10.8, 69.5], [7, 68]].forEach(([x, z], i) => put('landing', 'marker', x, z, -0.6, (k) => markerFlag(k, { color: i % 2 ? '#f4efe2' : '#e8642a' }), { see: true }));
    put('landing', 'windsock', 13.5, 66.5, -0.6, (k) => windsock(k));
    // Hesk's kit by the glider: a crate, a bedroll, a lantern on the snow
    put('landing', 'heskKit', 12.6, 89.5, 0.5, (k) => { crate(k, 0.6); k.at(0.75, 0, 0.15, -0.3, () => crate(k, 0.45, { pal: 'honey' })); const br = geo613(131, 'bedroll'); if (br) k.add(br, mat613(), -0.1, 0.6, 0.0); else k.add(cyl(0.2, 0.2, 0.9, 10, 0), MM.cloth(), -0.1, 0.8, 0.0, 0, { rz: Math.PI / 2 }); return { hw: 0.75, hd: 0.4, top: 1.0 }; });   // (PROPS-613: ORDER-131's bedroll, rolled and strapped)
    put('landing', 'signLanding', -1.5, 82, 0, (k) => mountainSign(k, [{ text: 'LHAR', a: -3.01 }, { text: 'MONASTERY', a: -3.01 }]));
    const fold = [];
    for (let a = 0.75; a <= 5.6; a += 0.42) { const rr = 4.2 + Math.sin(a * 3 + 1) * 0.5, x = -22 + Math.cos(a) * rr * 1.15, z = 80 + Math.sin(a) * rr; fold.push([x, H(x, z), z]); }
    for (const c of dryWall(kitOf('landing'), fold, { h: 0.95, seed: 7 })) { check('fold', c.x, c.z, 0.5); col({ type: 'box', ...c, seeThrough: true }); }
    put('landing', 'foldHay', -23.2, 79.6, 1.4, (k) => hayRack(k, { w: 1.4 }));
    put('landing', 'foldTrough', -20.2, 83.0, 0.2, (k) => trough(k, { len: 1.3, spout: false }));
    const [wx, wz] = loc(HUT.x, HUT.z, 0.4, 2.2 + 0.62, -0.3);   // (PLACE-3: 0.2 m off the gable: its lid was in the window's shutters)
    put('landing', 'hutWood', wx, wz, 0.4 + Math.PI / 2, (k) => woodpile(k, { w: 1.6, h: 1.0 }), { nocheck: true });
    put('landing', 'hutTrough', -7.6, 83.4, 0.4, (k) => trough(k, { len: 1.6 }));
    put('landing', 'hutSledge', -15.2, 85.6, 0.9, (k) => sledge(k, { seed: 2 }), { stand: true });
    put('landing', 'hutRack', -18.4, 88.6, 0.35, (k) => dryingRack(k, { w: 2.4, seed: 4 }));
    put('landing', 'hutLantern', -10.0, 84.6, 0.4 + Math.PI, (k) => lanternPost(k, { h: 2.2 }));
    for (const [x, z, l, h, d, ry, sd] of [[-25.5, 76.5, 3.4, 0.6, 1.4, 1.2, 1], [-14.5, 77.2, 3.0, 0.6, 1.4, 0.4, 2], [21, 70, 4, 0.7, 2.0, 0.3, 3], [-28, 91, 4.4, 0.8, 2.2, 1.0, 0], [30, 92, 3.6, 0.6, 1.8, 2.0, 2], [-30, 55, 5, 0.8, 2.4, 0.5, 1]]) put('landing', 'drift', x, z, ry, (k) => { drift(k, 0, -0.1, 0, l, h, d, 0, sd); }, { col: false, nocheck: true });
    // the gorge's north bank: a sign at the end of the tree bridge; cairns at both ends
    put('landing', 'signGorge', 3, 38.4, 0, (k) => mountainSign(k, [{ text: 'LHAR', a: 1.9 }, { text: 'FOOTHILLS', a: -0.66 }]));
  }

  // ---- the gorge: a river of meltwater between stone and ice banks (hamalayi-finish.js), a dead tree on the north bank
  // (hamalayi-tree.js: bark, a root plate, three broken stubs; it falls on a pendulum, lands with a thud, a bounce and a snow puff)
  gorgeRiver({ group, H, GM, GORGE, updaters, col, burn: (n) => { for (let i = 0; i < n; i++) r0(); } });
  yield;   // (TITLE-LOAD: a step of the build: the loading card paints between steps, regions.js buildAsync)
  const TREE = { x: GORGE.bridgeX, z: GORGE.z0 - 1.5 };
  const T = makeTree({ group, ox, oz, TREE, H, L0, updaters, snowM });
  const treeCol = col({ type: 'cyl', x: TREE.x, z: TREE.z, r: 0.45, top: H(TREE.x, TREE.z) + 11 });
  const bridgeCol = col({ type: 'box', x: TREE.x, z: (GORGE.z0 + GORGE.z1) / 2, hw: 0.55, hd: (GORGE.z1 - GORGE.z0) / 2 + 2.5, top: L0 - 0.2, enabled: false });
  bridgeCol.enabled = false;
  // (PUZZLES phase 2: the tree leans out over the gorge on an old prop, a pole wedged under its trunk on the gorge side.
  //  The ball on the tree rocks it and it settles back on the pole; the ball on the pole knocks it out, and the tree falls)
  const PROP = { x: TREE.x + 0.15, z: TREE.z + 1.15, top: 2.7 };
  const propG = new THREE.Group(); propG.position.set(PROP.x, H(PROP.x, PROP.z), PROP.z); group.add(propG);
  {
    const poleM = pm('#c8b088', 0.85), lashM = pm('#7a4a2a', 0.9);
    const len = Math.hypot(PROP.top, 0.62);
    const pole = mesh(propG, cyl(0.12, 0.15, len, 8, 0), poleM, 0, PROP.top / 2, -0.31, 0, { rx: -Math.atan2(0.62, PROP.top) });
    void pole;
    mesh(propG, cyl(0.16, 0.16, 0.2, 8, 0), lashM, 0, PROP.top - 0.25, -0.56, 0, { rx: -Math.atan2(0.62, PROP.top) });
    mesh(propG, new THREE.SphereGeometry(0.22, 7, 5).scale(1, 0.5, 1), snowM, 0, 0.06, 0, 0, { cast: false });
  }
  let propT = -1;
  R.gorge = {
    tree: {
      x: ox + TREE.x + 0.6, y: H(TREE.x, TREE.z) + 8.2, z: oz + TREE.z + 1.1, fallen: false,
      fell(instant = false) {
        this.fallen = true; treeCol.enabled = false; bridgeCol.enabled = true;
        if (instant) propG.visible = false;
        T.fell(instant);
      },
      rock() { T.rock(); },
    },
    // the prop: knocked out, it kicks away into the gorge (out of sight in under a second)
    prop: {
      x: ox + PROP.x, y: H(PROP.x, PROP.z) + 2.2, z: oz + PROP.z - 0.45, y0: H(PROP.x, PROP.z),
      knock() {
        if (propT >= 0 || !propG.visible) return;
        propT = 0;
        updaters.push(function kick(dt) {
          propT += dt; propG.rotation.x = Math.min(1.4, propT * 3.2); propG.position.z = PROP.z + propT * 1.6; propG.position.y = H(PROP.x, PROP.z) - propT * propT * 4;
          if (propT > 0.8) { propG.visible = false; updaters.splice(updaters.indexOf(kick), 1); }
        });
      },
    },
  };
  R.ballTargets.push({ x: R.gorge.tree.x, y: R.gorge.tree.y, z: R.gorge.tree.z, r: 1.2, tree: true });
  // (the pole is a target the ball curves to only once the tree has been seen to rock back onto it: story/pass.js; before
  //  that the tree's own target, nearer the throw's line, takes the ball's help)
  R.ballTargets.push({ x: R.gorge.prop.x, y: R.gorge.prop.y, z: R.gorge.prop.z, r: 0.8, prop: true, done: true });

  // ---- the trail: cairns and a rope rail on posts along its open (lower) side
  {
    const KT = kitOf('trail');
    for (let i = 0; i < TRAIL.length - 1; i++) {
      const [ax, az] = TRAIL[i], [bx, bz] = TRAIL[i + 1], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
      let prev = null;
      // (REV-HAM: one open side for the whole leg, the side most of its posts read as the lower one: near a switchback
      //  the reading flipped from one post to the next, and the rope zigzagged across the trail at chest height)
      const sideAt = (d) => { const cx = ax + ux * d, cz = az + uz * d; return H(cx - uz * 3.4, cz + ux * 3.4) < H(cx + uz * 3.4, cz - ux * 3.4) ? 1 : -1; };
      let vote = 0; for (let d = 1.5; d < L - 1.0; d += 2.6) vote += sideAt(d);
      for (let d = 1.5; d < L - 1.0; d += 2.6) {
        const cx = ax + ux * d, cz = az + uz * d, side = sideAt(d);
        if (vote && side !== Math.sign(vote)) continue;   // (a post on the other side: none there; the rope runs on to the next)
        // (REV-HAM: a post on rock too steep to stand on, or at the foot of such rock sloping down onto it — at the
        //  switchback the "open side" lands on the cliff face above the trail —, is moved in toward the trail, at most
        //  1.5 m, until it is clear of it: on the face its rope crossed the rock, and Twinsen sliding down the face from
        //  the terrace above stuck against it and was put back with a life lost, actors.js respawnFromFall. Still on it
        //  there: no post)
        const grad = (px, pz) => [(H(px + 0.25, pz) - H(px - 0.25, pz)) / 0.5, (H(px, pz + 0.25) - H(px, pz - 0.25)) / 0.5];
        const STEEP = 1.1 * 1.35, R = 0.6;
        const onSlide = (px, pz) => {
          if (Math.hypot(...grad(px, pz)) > STEEP) return true;
          for (let a = 0; a < 8; a++) { const ex = Math.sin(a * Math.PI / 4) * R, ez = Math.cos(a * Math.PI / 4) * R, [gx, gz] = grad(px + ex, pz + ez), s = Math.hypot(gx, gz); if (s > STEEP && (gx * ex + gz * ez) / (s * R) > 0.5) return true; }   // (downhill there, −grad, points at the post)
          return false;
        };
        let x = cx - side * uz * 3.4, z = cz + side * ux * 3.4, k = 0;
        for (; k < 5 && onSlide(x, z); k++) { x += side * uz * 0.3; z -= side * ux * 0.3; }
        if (onSlide(x, z)) { prev = null; continue; }
        const y = H(x, z);
        KT.add(cyl(0.07, 0.09, 1.25, 6, 0), MAT_WOOD(), x, y + 0.55, z);
        KT.add(new THREE.SphereGeometry(0.09, 6, 3), snowM, x, y + 1.18, z, 0, { sy: 0.5 });
        col({ type: 'cyl', x, z, r: 0.12, top: y + 1.2, noStand: true, seeThrough: true });
        if (prev) B.add(tube([[prev[0], prev[1] + 1.05, prev[2]], [(prev[0] + x) / 2, (prev[1] + y) / 2 + 0.82, (prev[2] + z) / 2], [x, y + 1.05, z]], 0.022, 4, 1), rope, 0, 0, 0);
        prev = [x, y, z];
      }
    }
  }
  for (let i = 0; i < TRAIL.length - 1; i++) {
    const [ax, az] = TRAIL[i], [bx, bz] = TRAIL[i + 1];
    // (REVIEW-HAMALAYI: the cairns 2.9 m out from the trail's line, square to it, on the side they stood before (+x): a fixed
    //  +2.6 m in x lay along the two westward runs and stood them 1.2–2.2 m from the middle, in the walk)
    const L = Math.hypot(bx - ax, bz - az), sg = -(bz - az) >= 0 ? 1 : -1, nx = sg * -(bz - az) / L, nz = sg * (bx - ax) / L;
    for (let t = 0.15; t < 1; t += 0.35) { const x = ax + (bx - ax) * t + nx * 2.9, z = az + (bz - az) * t + nz * 2.9; B.add(new THREE.DodecahedronGeometry(0.4, 0), stone('#9a9488'), x, H(x, z) + 0.3, z); B.add(new THREE.DodecahedronGeometry(0.25, 0), stone('#a8a296'), x, H(x, z) + 0.75, z); }
  }

  // ---- Lhar: the same five houses on the same spots, now stone houses with slate roofs (one with an upper floor
  // and a balcony, two with woodsheds), prayer flags strung from ridge to ridge
  const HOUSES = [[-22, 4, 0.3, 5.5, 4.4, 2.6], [-12, -4, 0.0, 6.2, 4.6, 2.8], [2, -3, -0.2, 5.0, 4.2, 2.5], [-24, 20, 0.5, 4.8, 4.0, 2.4], [6, 18, -0.6, 5.2, 4.2, 2.6]];
  const HOPT = [
    { lean: -1, seed: 1, trim: TRIM.green, doorC: TRIM.red, pots: true },
    { h: 4.8, balcony: true, seed: 2, trim: TRIM.blue, doorC: TRIM.red, wall: '#ecdcc4' },
    { lean: -1, seed: 3, trim: TRIM.red, doorC: TRIM.blue, wall: '#dcd0c0' },
    { seed: 4, trim: TRIM.ochre, doorC: TRIM.green, wall: '#e4d4bc' },
    { lean: 1, seed: 6, trim: TRIM.plum, doorC: TRIM.ochre, pots: true },
  ];
  const doors = [];
  // (HAMALAYI-LIFE: the village's windows share a glow of their own: lit while Lhar is lived in, dark while it camps up at the
  //  monastery: R.lharWindows, story/hamlife.js)
  const lharGlow = MM.glow().clone();
  HOUSES.forEach(([x, z, ry, w, d, h], i) => { const o = HOPT[i]; doors.push(stoneHouse('lhar', x, z, ry, w, d, o.h ?? h, { ...o, glow: lharGlow }).door); });
  R.lharWindows = (on) => { lharGlow.emissiveIntensity = on ? 1.25 : 0.06; lharGlow.color.set(on ? '#ffe2a8' : '#5a5650'); };
  yield;   // (TITLE-LOAD: a step of the build: the loading card paints between steps, regions.js buildAsync)
  R.lharDoors = doors;
  const LH = houses.slice(1);   // (houses[0] is the hut)
  {
    const near = (A, B2) => { const p = A.ridge(1), q = A.ridge(-1); return Math.hypot(p[0] - B2.x, p[2] - B2.z) < Math.hypot(q[0] - B2.x, q[2] - B2.z) ? p : q; };
    for (const [a, b] of [[0, 1], [1, 2], [0, 3], [2, 4]]) flagLine(near(LH[a], LH[b]), near(LH[b], LH[a]), 0.8);
  }
  // the village square: the stepped stone shrine with its flag pole (where everyone meets), a ragged paved
  // floor (the splat), two short dry-stone walls with gaps for the paths, lanterns, a fire with a pot over it, the
  // village trough, a notice board, woodpiles, carts and sledges by the houses — the walks between doors stay open
  {
    const cx = LHAR.x, cz = LHAR.z + 1, gy = H(cx, cz);
    for (const [r, h, y] of [[1.25, 0.35, 0], [0.95, 0.3, 0.35], [0.65, 0.28, 0.65]]) B.add(cyl(r, r * 1.04, h, 12, 0), stone('#b4aca0'), cx, gy + y + h / 2, cz);
    B.add(new THREE.SphereGeometry(0.42, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), stone('#d8d0c0'), cx, gy + 0.93, cz);
    B.add(cyl(0.05, 0.06, 4.2, 6, 0), wood, cx, gy + 2.9, cz);
    B.add(new THREE.SphereGeometry(0.11, 8, 6), pm('#e8b84a', 0.4, { metalness: 0.5 }), cx, gy + 5.05, cz);
    col({ type: 'cyl', x: cx, z: cz, r: 1.35, top: gy + 1.1, noStand: true });
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + 0.4, sx = cx + Math.cos(a) * 6.5, sz = cz + Math.sin(a) * 6.5, sy = H(sx, sz);
      B.add(cyl(0.04, 0.05, 1.2, 5, 0), wood, sx, sy + 0.6, sz);
      flagLine([cx, gy + 5.0, cz], [sx, sy + 1.2, sz], 0.35, 0.75);
    }
    // two short walls closing the square's corners (not across a path or a door's walk)
    const arc = (a0, a1, rr, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n, r = rr + Math.sin(a * 5) * 0.5, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; return [x, H(x, z), z]; });
    for (const [a0, a1, sd] of [[1.68, 2.25, 3], [0.62, 1.22, 4]]) for (const c of dryWall(kitOf('lhar'), arc(a0, a1, 11, 4), { h: 0.75, bw: 0.62, tw: 0.42, seed: sd })) { check('lharWall', c.x, c.z, 0.6); col({ type: 'box', ...c, seeThrough: true }); }
    for (const [x, z] of [[LHAR.x - 4.5, LHAR.z - 6.5], [LHAR.x + 5.5, LHAR.z + 5.5]]) put('lhar', 'lantern', x, z, x < LHAR.x ? 0.5 : 2.6, (k) => lanternPost(k));
    put('lhar', 'firePit', -4, 17.2, 0.3, (k) => firePit(k, { seed: 2 }), { stand: true });
    for (const [x, z, ry] of [[-5.7, 17.6, 1.4], [-3.6, 19.0, 0.15]]) put('lhar', 'logSeat', x, z, ry, (k) => { for (const sx of [-0.45, 0.45]) k.add(cyl(0.13, 0.15, 0.26, 7, 0), MAT_WOOD(), sx, 0.13, 0); k.add(logGeo(0.17, 1.4), MM.logs(), 0, 0.42, 0, Math.PI / 2); k.add(bbox(1.0, 0.05, 0.2, 0.02, 1), snowM, 0.1, 0.6, 0); return { hw: 0.7, hd: 0.2, top: 0.58 }; }, { stand: true });
    put('lhar', 'trough', -17, 12.3, Math.PI / 2 + 0.3, (k) => trough(k, { len: 1.9 }));
    put('lhar', 'notice', -8.2, -0.75, 0, (k) => noticeBoard(k));
    put('lhar', 'woodpileH1', -15.8, -4.4, -Math.PI / 2, (k) => woodpile(k, { w: 1.9, h: 1.1 }));
    put('lhar', 'woodpileH4', 7.5, 15.9, -0.6 + Math.PI, (k) => woodpile(k, { w: 1.4, h: 0.9, lid: false }));
    // (P65-2 OVERLAP-SWEEP: on the lowest ground under its four splayed feet, not at its middle: on the slope the
    //  downhill legs stood 8 cm over the snow)
    put('lhar', 'dryingRack', -5.6, -6.2, 0, (k) => dryingRack(k, { seed: 2 }), { y: Math.min(...[[-1.3, -0.5], [1.3, -0.5], [-1.3, 0.5], [1.3, 0.5]].map(([a, b]) => H(-5.6 + a, -6.2 + b))) });
    put('lhar', 'cart', -17.3, 2.4, 0.3 + Math.PI / 2, (k) => handCart(k, { load: 'sacks', seed: 4 }));
    put('lhar', 'sledge', -24.6, 8.6, 0.3 + 1.4, (k) => sledge(k, { seed: 1 }), { stand: true });
    put('lhar', 'sledge2', 10.6, 13.6, 2.2, (k) => sledge(k, { seed: 2, load: false }), { stand: true });
    // (PLACE-3: the crate was in house 2's corner, 51 cm into it: now on the barrels' other side, the three 0.2 m off the front)
    put('lhar', 'barrels', 3.43, 0.0, -0.2, (k) => { barrel(k, { r: 0.3, h: 0.8 }); k.at(0.62, 0, 0.1, 0.4, () => barrel(k, { r: 0.28, h: 0.75, pal: 'dark' })); k.at(-0.64, 0, 0.05, 0.2, () => crate(k, 0.55)); return { hw: 0.95, hd: 0.4, top: 0.85 }; });
    put('lhar', 'crates', -26.3, 0.3, 0.3, (k) => { crate(k, 0.6); k.at(0.05, 0.6, 0.02, 0.3, () => crate(k, 0.5, { pal: 'honey' })); k.at(0.7, 0, 0.1, -0.2, () => barrel(k, { r: 0.28, h: 0.78 })); return { hw: 0.7, hd: 0.4, top: 1.1 }; });
    // the goat pen beyond the west houses: a fence with a gate, a hay rack, a shelter roof on posts, a trough
    {
      const P = [[-28.5, 7.0], [-28.6, 4.2], [-31.4, 3.4], [-34.6, 4.0], [-35.6, 7.6], [-35.0, 11.4], [-32.0, 12.6], [-29.0, 11.8], [-28.4, 9.6]].map(([x, z]) => [x, H(x, z), z]);
      for (const c of fence(kitOf('lhar'), P, { gap: P.length - 1 })) { check('pen', c.x, c.z, 0.3); col({ type: 'box', ...c }); }
      put('lhar', 'hayRack', -32.2, 10.6, 0.15, (k) => hayRack(k));
      put('lhar', 'penTrough', -31.0, 5.2, 0.1, (k) => trough(k, { len: 1.4, spout: false }));
      put('lhar', 'shelter', -34.0, 7.6, Math.PI / 2, (k) => {
        // (PROPS-613: ORDER-131's shelter: four posts, planks on beams with the snow on them, a plank back wall, hay under it)
        const ks = geo613(131, 'shelter');
        if (ks) { k.add(ks, mat613(), 0, 0, 0); return { hw: 1.4, hd: 0.8, top: 2 }; }
        const wd = MAT_WOOD();
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.add(cyl(0.08, 0.09, sz < 0 ? 1.9 : 1.5, 6, 0), wd, sx * 1.3, (sz < 0 ? 1.9 : 1.5) / 2, sz * 0.7);
        k.add(bbox(3.1, 0.12, 2.0, 0.03, 1), tm('planks', { color: '#b88a5a' }), 0, 1.75, 0, 0, { rx: 0.2 });
        k.add(bbox(2.9, 0.12, 1.8, 0.05, 1), MM.snow(), 0, 1.86, 0, 0, { rx: 0.2 });
        k.add(bbox(2.6, 1.1, 0.08, 0.02, 1), tm('planks', { color: '#9a7050' }), 0, 0.55, -0.7);
        return { hw: 1.4, hd: 0.8, top: 2 };
      }, { see: true });
    }
    // THE SECOND SHIFT (P109 part 2, chapter 7 "The wrong roof", story/observatory.js RoofThread): Pim's grandmother's
    // old house on the village's south rim, two storeys under a steep slate roof: the goats' house now (goats below, hay
    // in the loft), its windows dark. Its ridge is the one roof in Lhar the dome's peak can see over the rock shelf
    // (physics.lineOfSight from the signalling shutter, below: Lhar's ground and its other roofs are hidden by it).
    // Not one of the village's doors (DOOR-SWEEP: no 'ham-lhar' id of its own; its door is shut and only looked at)
    {
      const x = GOATS.x, z = GOATS.z, ry = GOATS.ry, w = 4.2, d = 3.6, h = 4.8;
      let gy = 1e9; for (const [lx, lz] of [[0, 0], [-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]]) { const [px, pz] = loc(x, z, ry, lx, lz); gy = Math.min(gy, H(px, pz)); }
      gy = Math.min(gy, H(x, z) - 0.3);
      const fp = put('lhar', 'goatHouse', x, z, ry, (k) => mountainHouse(k, { w, d, h, seed: 11, wall: '#d2c4ae', trim: TRIM.ochre, doorC: '#7a5a3a', chimney: false, glow: MM.dark() }), { y: gy, nocheck: true, col: false });
      col({ type: 'box', x, z, hw: fp.hw, hd: fp.hd, rot: ry, top: gy + fp.top });
      const [hx, hz] = loc(x, z, ry, -1.25, d / 2 + 0.75);
      put('lhar', 'goatHay', hx, hz, ry, (k) => hayRack(k, { w: 1.2 }));
      const [dx, dz] = loc(x, z, ry, w * 0.4 - w / 2 + 0.5, d / 2 + 0.9);
      R.goatHouse = { ...W(x, z), door: W(dx, dz), ridgeY: gy + fp.ridge.y };
    }
    // drifts round the square's edge and against the walls
    for (const [x, z, l, h, d, ry, sd] of [[-19.5, 18, 2.6, 0.5, 1.4, 0.8, 1], [6.5, 13.4, 2.2, 0.45, 1.2, 2.4, 2], [-1.5, -8.2, 2.4, 0.5, 1.3, 0.1, 3], [-27, 14.5, 3, 0.6, 1.6, 0.4, 0], [11, 17, 3.4, 0.55, 1.6, 1.2, 1]]) put('lhar', 'drift', x, z, ry, (k) => { drift(k, 0, -0.08, 0, l, h, d, 0, sd); }, { col: false, nocheck: true });
  }
  // the frozen waterfall behind the village and the meltwater pond under it
  {
    const fx = -10, fz = -14, gy = H(fx, fz);
    B.add(cyl(1.2, 2.2, 9, 10, 0, true), ice, fx, gy + 4.5, fz - 1.5);
    // (REVIEW-HAMALAYI: the icefall stood free in the snow 8–12 m in front of the cliff, walked through: now it pours off
    //  the nose of a rock spur that runs back to the cliff, and both are solid. Fixed sizes, no draw from r0: every
    //  random piece placed after it stays where it was)
    { const rmS = pm('#ffffff', 0.95, { vertexColors: true });
      for (const [x, y, z, sx, sy, sz, sd, ry] of [[fx, gy - 0.6, fz - 6.2, 2.7, 8.4, 4.4, 2, 0.3], [fx - 0.6, gy + 4.6, fz - 8.6, 2.5, 7.4, 3.8, 3, 1.7], [fx + 0.7, gy + 8.8, fz - 10.8, 2.4, 6.2, 3.2, 1, 2.6], [fx + 2.2, gy - 0.5, fz - 7.6, 1.6, 4.2, 2.4, 3, 0.9]]) B.add(rockGeometry(sd), rmS, x, y, z, 0, ry, 0, sx, sy, sz);
      col({ type: 'box', x: fx, z: fz - 8.1, hw: 2.4, hd: 4.4, top: gy + 8, seeThrough: true });   // (the Follow camera passes it as it passes the pines: solid to the camera, it pulled in to 2 m behind him west of the ice)
      col({ type: 'cyl', x: fx, z: fz - 1.5, r: 1.8, top: gy + 9, noStand: true, seeThrough: true }); }   // (the camera may pass the clear ice)
    for (let i = 0; i < 9; i++) B.add(new THREE.ConeGeometry(0.25 + r0() * 0.2, 1.4 + r0() * 1.4, 6).rotateX(Math.PI), ice, fx - 2 + r0() * 4, gy + 7.2 - r0() * 2, fz - 0.8);
  }
  // Pim's kite, frozen fast to the icefall (a ball knocks it free)
  {
    const kx = -8.6, kz = -13.4, ky = H(-10, -14) + 5.6;
    const kite = new THREE.Group(); kite.position.set(kx, ky, kz); kite.rotation.set(0.2, 0.3, 0.5); group.add(kite);
    const km = new THREE.MeshStandardMaterial({ map: flagTex(), side: THREE.DoubleSide, roughness: 0.8 });
    const kg = new THREE.BufferGeometry(); kg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.6, 0, 0.4, 0, 0, 0, -0.9, 0, -0.4, 0, 0], 3)); kg.setAttribute('uv', new THREE.Float32BufferAttribute([0.5, 1, 1, 0.5, 0.5, 0, 0, 0.5], 2)); kg.setIndex([0, 1, 2, 0, 2, 3]); kg.computeVertexNormals();
    kite.add(new THREE.Mesh(kg, km));
    const tail = new THREE.Mesh(cyl(0.01, 0.01, 1.2, 4, 0), rope); tail.position.set(0, -1.4, 0); kite.add(tail);
    R.kite = { x: ox + kx, y: ky, z: oz + kz, setVisible(b) { kite.visible = !!b; } };
    R.ballTargets.push({ x: R.kite.x, y: R.kite.y, z: R.kite.z, r: 0.8, kite: true });
  }
  // the project's heat station at the foot of the lift: a teal shed, a pipe, a heat post
  const HP = { x: LIFT.x - 3.2, z: LIFT.z + 2.4 };
  // (REV-HAM: the shed stood 1.2 m from the post, so a player at the post with his back to it had the Follow camera
  //  over the shed's roof, 3 m from him, showing him through it as a silhouette. It stands 3.6 m off now, out of the
  //  KEEP round the post; the pipe runs low along the snow from its wall to the post's foot)
  const SH = { x: HP.x - 4.8, z: HP.z + 0.6 };
  {
    const gy = H(HP.x, HP.z), gs = H(SH.x, SH.z);
    B.add(bbox(2.4, 2.2, 1.8, 0.06, 2), teal, SH.x, gs + 1.1, SH.z);
    B.add(cyl(0.12, 0.12, 2.2, 8, 0), pm('#c8a050', 0.4, { metalness: 0.6 }), HP.x, gy + 1.1, HP.z);
    B.add(tube([[SH.x + 1.15, gs + 0.55, SH.z - 0.35], [SH.x + 1.55, gs + 0.14, SH.z - 0.4], [HP.x - 0.6, gy + 0.14, HP.z + 0.05], [HP.x - 0.08, gy + 0.5, HP.z]], 0.08, 6, 1), iron, 0, 0, 0);
    col({ type: 'box', x: SH.x, z: SH.z, hw: 1.2, hd: 0.9, top: gs + 2.2, noStand: true });   // (a wall, not a step: like the winch beside it, nobody stands on the shed's roof)
    col({ type: 'cyl', x: HP.x, z: HP.z, r: 0.25, top: gy + 2.4, noStand: true });
    put('lift', 'heatCabinet', SH.x, SH.z, 0, (k) => heatCabinetDress(k), { y: gs, col: false, nocheck: true });
  }
  // (CRYSTALS-ONE-LOOK: the well's faceted crystal, a shell over a core that warms with it; the project's warm tint: crystallook.js)
  const hpM = asShell(new THREE.MeshStandardMaterial({ color: '#6a4a3a', roughness: 0.25, emissive: '#ff9a3c', emissiveIntensity: 0 }), 0.88);
  const crystalHP = mesh(group, gemGeo(0, 0.33, 0.14), hpM, HP.x, H(HP.x, HP.z) + 2.5, HP.z, 0, { cast: false });
  crystalHP.add(coreOfGem(hpM, linkedCore(hpM), { v: 0, hs: 0.33, rr: 0.14 }));
  R.heatPost = { ...W(HP.x, HP.z), on: false, setOn(b) { this.on = !!b; crystalHP.material.emissiveIntensity = b ? 1.6 : 0; } };

  // ---- the ledge and the rockslide
  {
    const gy = H(SLIDE.x, SLIDE.z);
    for (let i = 0; i < 8; i++) B.add(new THREE.DodecahedronGeometry(0.8 + r0() * 0.9, 0), stone('#8a8478'), SLIDE.x - 2 + r0() * 4, gy + 0.6 + r0() * 1.4, SLIDE.z - 1.5 + r0() * 3, r0(), r0(), r0());
    col({ type: 'cyl', x: SLIDE.x, z: SLIDE.z, r: 3.2, top: gy + 3.5, noStand: true });
  }
  R.slide = W(SLIDE.x, SLIDE.z);

  // ---- the rope lift up the cliff: frame at the top, a platform on four ropes, a winch at the bottom
  const plat = new THREE.Group(); group.add(plat);
  const liftY0 = H(LIFT.x, LIFT.z), liftY1 = L3;
  const winchIce = mesh(group, new THREE.IcosahedronGeometry(1.0, 1).scale(1.35, 0.95, 0.9), ice, LIFT.x + 2.4, liftY0 + 0.95, LIFT.z + 1.2, 0, { cast: false });
  {
    const LB = new Batch(group);
    const tx = LIFT.x, tz = LIFT.top.z + 1.0;
    for (const [dx, dz] of [[-1.4, -1.0], [1.4, -1.0], [-1.4, 1.0], [1.4, 1.0]]) member(LB, [tx + dx, L3, tz + dz], [tx + dx * 0.6, L3 + 4.2, tz + dz * 0.6], 0.16, darkWood);
    member(LB, [tx - 1.0, L3 + 4.0, tz], [tx + 1.0, L3 + 4.0, tz], 0.2, darkWood);
    for (const [dx, dz] of [[-1.4, -1.0], [1.4, -1.0]]) member(LB, [tx + dx, L3 + 0.2, tz + dz], [tx, L3 + 3.9, tz + dz], 0.1, darkWood);
    LB.add(bbox(2.4, 0.12, 0.5, 0.04, 1), snowM, tx, L3 + 4.17, tz);
    LB.build();
    // the winch at the bottom: a drum wound with rope between trestles, a gear and a crank (props-mountain.js)
    put('lift', 'winch', LIFT.x + 2.4, LIFT.z + 1.2, 0, (k) => liftWinch(k), { y: liftY0, col: false, nocheck: true });
    col({ type: 'box', x: LIFT.x + 2.4, z: LIFT.z + 1.2, hw: 1.1, hd: 0.65, top: liftY0 + 1.2, noStand: true });
    const KL = kitOf('lift');
    wheel(KL, 0.55, MAT.iron(), tx, L3 + 3.7, tz + 0.2, { spokes: 6 });
    // guide rails up the cliff behind the platform, tied across every 1.5 m
    for (const gx of [LIFT.x - 1.75, LIFT.x + 1.75]) { KL.add(bbox(0.2, L3 - liftY0 + 0.6, 0.2, 0.03, 1), darkWood, gx, (L3 + liftY0 + 0.6) / 2, LIFT.z - 1.55); col({ type: 'cyl', x: gx, z: LIFT.z - 1.55, r: 0.16, top: L3 + 0.6, noStand: true }); }
    for (let y = liftY0 + 1.2; y < L3; y += 1.5) KL.add(bbox(3.7, 0.12, 0.12, 0.02, 1), darkWood, LIFT.x, y, LIFT.z - 1.7);
    const PB = new Batch(plat);
    PB.add(bbox(3.0, 0.16, 2.6, 0.04, 1), tm('planks', { color: '#b88a5a' }), 0, 0, 0);
    for (const [dx, dz] of [[-1.4, -1.2], [1.4, -1.2], [-1.4, 1.2], [1.4, 1.2]]) PB.add(cyl(0.025, 0.025, 1.2, 4, 0), rope, dx, 0.6, dz);
    PB.add(bbox(3.0, 0.08, 0.08, 0.01, 1), darkWood, 0, 1.0, 1.25);
    PB.build();
  }
  const ropeLine = new THREE.Mesh(cyl(0.03, 0.03, 1, 5, 0), rope); group.add(ropeLine);
  const platCol = col({ type: 'box', x: LIFT.x, z: LIFT.z, hw: 1.5, hd: 1.3, top: liftY0 + 0.08 });
  let platY = liftY0, platGoal = liftY0, riders = [], liftDone = null;
  let joltT = null;   // (CAMPAIGN-5: a surge shakes the platform on its ropes)
  const placePlat = () => {
    const jx = joltT == null ? 0 : Math.exp(-joltT * 5) * Math.sin(joltT * 40) * 0.06;
    plat.position.set(LIFT.x + jx, platY, LIFT.z);
    platCol.top = platY + 0.08;
    // (HAMA-POLISH-1: the platform's solid had no bottom: up at the cliff's top, a pillar 22 m tall stood under it in the
    //  empty frame at the foot, walked into and nothing there. Now it reaches 2.2 m under the platform: up there the foot
    //  is open ground; coming down, from a head over the foot it fills it again, as the whole pillar did. ?hamapolish1=old)
    if (HP1) platCol.bottom = platY - 2.2;
    ropeLine.position.set(LIFT.x, (platY + L3 + 3.7) / 2, LIFT.z); ropeLine.scale.y = Math.max(0.1, L3 + 3.7 - platY);
  };
  placePlat();
  yield;   // (TITLE-LOAD: a step of the build: the loading card paints between steps, regions.js buildAsync)
  R.lift = {
    bottom: W(LIFT.x, LIFT.z + 2.2), top: W(LIFT.top.x, LIFT.top.z - 1.0), y0: liftY0, y1: liftY1, frozen: true, up: false,
    thaw() { this.frozen = false; winchIce.visible = false; },
    // move the platform (with the actors standing on it); x/z of riders are kept, their y follows
    ride(up, list, done) { this.up = !!up; platGoal = up ? liftY1 : liftY0; riders = list || []; liftDone = done || null; },
    // (the lift's platform sits at the cliff foot; at the top it docks beside the frame)
    atTop() { return platY > liftY1 - 0.1; },
    pad: W(LIFT.x, LIFT.z),
    winch: W(LIFT.x + 2.4, LIFT.z + 2.2), crank: W(LIFT.top.x + 1.6, LIFT.top.z - 1.0),
    // CAMPAIGN-5 (story/passline.js): the platform's speed on a trip (m/s; null: as it always rode), where it is, a
    // halt where it is, a jolt on its ropes
    speed: null,
    get y() { return platY; },
    halt() { platGoal = platY; liftDone = null; riders = []; },
    // (where a load finds it: at once, so a save made on it at the top is stood on there, not under it: pass.js)
    snap(up) { this.up = !!up; platY = platGoal = up ? liftY1 : liftY0; liftDone = null; riders = []; placePlat(); },
    jolt() { joltT = 0; },
  };
  // CAMPAIGN-5: the line carries the pulse (winchline.js: the lamps, the cable, the crank, the gauge, the upper brake)
  R.line = buildWinchLine({ group, col, W, H, kit: kitOf('lift'), updaters, lift: { x: LIFT.x, z: LIFT.z, y0: liftY0, y1: liftY1 }, winch: { x: LIFT.x + 2.4, z: LIFT.z + 1.2, y: liftY0 }, top: { x: LIFT.top.x, z: LIFT.top.z, y: L3 }, rope });
  updaters.push((dt) => {
    if (globalThis.game?.state === 'pause') return;   // (LIFTS-69: the platform and its riders wait under the pause menu)
    if (joltT != null) { joltT += dt; if (joltT > 1.0) joltT = null; placePlat(); }
    if (Math.abs(platGoal - platY) < 0.001) return;
    const d = Math.sign(platGoal - platY) * Math.min(Math.abs(platGoal - platY), dt * (R.lift.speed || 1.6));
    platY += d; placePlat();
    for (const a of riders) { a.pos.y = platY + 0.08; a.vy = 0; a.onGround = true; a.sync?.(); }
    if (Math.abs(platGoal - platY) < 0.001) { const cb = liftDone; liftDone = null; riders = []; cb?.(); }
  });
  // at the top the platform swings to the terrace edge: a plank ramp joins it to L3
  // (FEET-66: the ramp was only its collider: at the terrace's edge he stood up to 0.8 m over the drawn ground. Its
  //  planks now drawn at the collider's top, on two bearers; where the terrace stands higher it hides them)
  col({ type: 'box', x: LIFT.x, z: -26.0, hw: 1.4, hd: 2.4, top: L3, seeThrough: true });
  { const RB = new Batch(group), pl = tm('planks', { color: '#b88a5a' });
    RB.add(bbox(2.8, 0.08, 4.8, 0.02, 1), pl, LIFT.x, L3 - 0.04, -26.0);
    for (const dx of [-1.1, 1.1]) RB.add(bbox(0.16, 0.18, 4.8, 0.02, 1), darkWood, LIFT.x + dx, L3 - 0.17, -26.0);
    RB.build(); }
  // a working station: the bell to call it, a lantern, freight waiting to go up, a crank at the top, signs
  put('lift', 'bell', 21.2, -23.6, 0.2, (k) => bellPost(k));
  put('lift', 'liftLantern', 18.6, -22.4, 0.3, (k) => lanternPost(k));
  put('lift', 'freight', 30.6, -22.9, -0.15, (k) => {
    crate(k, 0.7); k.at(0.05, 0.7, 0.0, 0.25, () => crate(k, 0.55, { pal: 'honey' }));
    k.at(0.95, 0, 0.15, 0.1, () => barrel(k, { r: 0.3, h: 0.82 })); k.at(-0.85, 0, 0.2, -0.3, () => crate(k, 0.6, { pal: 'honey' }));
    for (const [x, z] of [[0.6, 0.75], [-0.2, 0.8]]) k.add(SPH(), MM.cloth(), x, 0.25, z, 0, { sx: 1.0, sy: 0.75, sz: 1.2 });
    return { hw: 1.4, hd: 0.7, top: 1.3 };
  });
  put('lift', 'freightSledge', 32.6, -21.4, 0.9, (k) => sledge(k, { seed: 3 }), { stand: true });
  put('lift', 'signLift', 13.5, -12, 0, (k) => mountainSign(k, [{ text: 'LIFT', a: 2.22 }, { text: 'MONASTERY', a: 2.22 }, { text: 'LHAR', a: -0.71 }]));
  put('lift', 'crankTop', 27.2, -29.5, 0, (k) => {
    const wd = MAT.wood('dark');
    for (const sx of [-1, 1]) k.add(bbox(0.14, 1.4, 0.5, 0.02, 1), wd, sx * 0.3, 0.7, 0);
    wheel(k, 0.5, MAT.iron(), 0.0, 1.2, 0, { spokes: 6 });
    k.add(cyl(0.035, 0.035, 0.4, 6, 0), wd, -0.5, 1.6, 0, 0, { rz: Math.PI / 2 });
    return { r: 0.55, top: 1.7 };
  }, { nocheck: true });   // (PLACE-3: on the ground there, not at L3: it stood 20 cm over the terrace's snow)
  put('lift', 'signTop', 20.5, -32.5, 0, (k) => mountainSign(k, [{ text: 'MONASTERY', a: 1.61 }, { text: 'OBSERVATORY', a: -2.82 }, { text: 'LIFT', a: 0.86 }]));
  put('lift', 'woodTop', 29.0, -27.2, Math.PI, (k) => woodpile(k, { w: 1.6, h: 0.9 }));
  put('lift', 'driftTop', 19.5, -27.8, 0.2, (k) => drift(k, 0, -0.1, 0, 3, 0.6, 1.6, 0, 2), { col: false, nocheck: true });
  yield;   // (TITLE-LOAD: a step of the build: the loading card paints between steps, regions.js buildAsync)

  // ---- the monastery: a whitewashed hall on a stone plinth under two tiers of flared golden roofs, a pillared
  // porch with steps, prayer wheels under lean-to roofs either side, a gate with a little golden roof, dry-stone
  // courtyard walls (the colliders are the old straight walls), the villagers' belongings in the yard's corners
  {
    const mx = MONAST.x, mz = MONAST.z, gy = H(mx, mz);
    const hall = put('monastery', 'hall', mx, mz - 6, 0, (k) => monasteryHall(k), { y: gy, col: false, nocheck: true });
    const hallC = col({ type: 'box', x: mx, z: mz - 6, hw: 7, hd: 4.5, top: gy + 9 });
    // (HAMALAYI-LIFE, VP-10: the hall's own shapes for the camera, not its collider's box: the walls to the eaves, the
    //  lower roof's flared overhang, the upper hall and its roof, and the porch's little roof, which he walks under. Out
    //  of the hall's door, facing the yard, the camera had stood in the lower roof's overhang, its tiles filling the
    //  bottom of the frame and Twinsen seen through them)
    { const occ = roomOcc(R, physics.terrain), X = ox + mx, Z = oz + mz - 6;
      hallC.camSkip = true;
      occ.add({ kind: 'box', x: X, z: Z, hw: 7.4, hd: 4.9, y0: gy - 1, y1: gy + 7.0, name: 'hall walls' });
      occ.add({ kind: 'box', x: X, z: Z, hw: 8.2, hd: 5.7, y0: gy + 6.9, y1: gy + 9.9, name: 'hall roof' });
      occ.add({ kind: 'box', x: X, z: Z, hw: 3.9, hd: 2.9, y0: gy + 9.8, y1: gy + 12.8, name: 'hall upper' });
      occ.add({ kind: 'box', x: X, z: Z + 5.6, hw: 3.6, hd: 1.65, y0: gy + 4.3, y1: gy + 5.8, walkUnder: true, name: 'hall porch' });
      // (WORLD-POLISH 3: and the porch's beam and roof fade while he stands under it — the camera passes through them
      //  then, walkUnder: standing out of the door the view swung round through the solid red beam and golden roof)
      if (hall.porchRoof) {
        const mats = new Map();
        hall.porchRoof.traverse((q) => { if (q.isMesh) q.material = [q.material].flat().map((mm) => { if (!mats.has(mm)) mats.set(mm, mm.clone()); return mats.get(mm); })[0]; });
        const A = { mats: [...mats.values()], f: 1 };
        warmFade(A.mats);   // (STUTTER-2212: its see-through state's program prepared while the screen is black)
        let snap = false;
        const prevReset = R.resetCut;
        R.resetCut = () => { snap = true; prevReset?.(); };
        updaters.push((dt) => {
          const Gm = globalThis.game;
          if (!Gm || Gm.room !== R) return;
          if (snap) { snap = false; dt = 10; }
          const h = Gm.hero.pos, under = Math.abs(h.x - X) < 3.6 && Math.abs(h.z - (Z + 5.6)) < 1.65 && h.y < gy + 4.3;
          A.f += ((under ? 0.2 : 1) - A.f) * (1 - Math.exp(-dt * 8));
          const see = A.f < 0.98;
          for (const m of A.mats) { if (m.transparent !== see) { m.transparent = see; m.needsUpdate = true; } m.opacity = see ? A.f : 1; m.depthWrite = !see; }
        });
      } }
    col({ type: 'box', x: mx, z: mz - 6 + hall.porch.lz, hw: hall.porch.hw, hd: hall.porch.hd, top: gy + hall.porch.top });
    // (WORLD-POLISH 3: the porch's two red pillars give the camera their shape — 0.44 m thick, 3.5 m to the beam: no
    //  post the view sees past. Standing out of the door, the follow camera's look round him for a clear view swung 80°
    //  along the hall's front and settled with a pillar filling the left of the frame)
    for (const [px, pz] of hall.pillars) {
      const occ = roomOcc(R, physics.terrain), cy = gy + hall.porch.top + 3.4;
      occCollider(occ, col({ type: 'cyl', x: mx + px, z: mz - 6 + pz, r: 0.26, top: gy + 4.5, noStand: true }), { y0: gy + hall.porch.top - 0.3, top: gy + hall.porch.top + 4.2, name: 'hall porch pillar' });
      occ.add({ kind: 'rev', x: ox + mx + px, z: oz + mz - 6 + pz, y0: cy, base: cy, profile: [[0.55, 0.6]], name: 'hall porch capital' });   // (its painted capital, 0.95 m across)
    }
    smokes.push({ x: mx + hall.smoke[0], y: gy + hall.smoke[1], z: mz - 6 + hall.smoke[2] });
    for (const sx of [-1, 1]) put('monastery', 'wheels', mx + sx * 5.05, mz - 1.05, 0, (k) => prayerWheels(k), { y: gy + 0.05 });
    // (YARD-GAPS: the side walls stopped 2 m short of the hall, at its front corners — the yard read open there and the
    //  camera squeezed through the gap. They now run on past the hall's front and turn in to meet its side wall, 0.9 m
    //  behind the front face; the turn's end is buried in the hall's wall)
    for (const [ax, az, bx, bz] of [[mx - 9, mz - 2.4, mx - 9, mz + 10], [mx + 9, mz - 2.4, mx + 9, mz + 10], [mx - 9, mz + 10, mx - 2, mz + 10], [mx + 2, mz + 10, mx + 9, mz + 10],
      [mx - 6.85, mz - 2.4, mx - 9, mz - 2.4], [mx + 9, mz - 2.4, mx + 6.85, mz - 2.4]]) {
      const L = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(L / 2.4));
      dryWall(kitOf('monastery'), Array.from({ length: n + 1 }, (_, i) => { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; return [x, Math.min(gy, H(x, z)), z]; }), { h: 2.15, bw: 0.82, tw: 0.6, coping: 'slate', step: 2.4, seed: Math.round(ax + az), mat: MM.rubble('#e0d4c0') });
      col({ type: 'box', x: (ax + bx) / 2, z: (az + bz) / 2, hw: 0.35, hd: L / 2, rot: Math.atan2(bx - ax, bz - az), top: gy + 2.2 });
    }
    for (const [x, z] of [[mx - 9, mz + 10], [mx + 9, mz + 10]]) { kitOf('monastery').add(bbox(1.1, 2.9, 1.1, 0.05, 1), stone('#c8bca8'), x, gy + 1.15, z); kitOf('monastery').add(bbox(1.3, 0.14, 1.3, 0.03, 1), slate, x, gy + 2.65, z); col({ type: 'box', x, z, hw: 0.55, hd: 0.55, top: gy + 2.7 }); }
    const gt = put('monastery', 'gate', mx, mz + 10, 0, (k) => monasteryGate(k, { gap: 4 }), { y: H(mx, mz + 10), col: false, nocheck: true });
    for (const [px, pz] of gt.pillars) col({ type: 'box', x: mx + px, z: mz + 10 + pz, hw: 0.45, hd: 0.45, top: gy + 3.2 });
    // (CAM-SHAPES, PLAYTHROUGH PT-7: each gate pillar and its little golden roof give the camera their shape — the pillar's
    //  collider is too slight for a volume of its own (occAuto), and talking to Pim and Yorna just inside the gate the
    //  camera stood behind a roof, the gold tiles over half the frame and him an outline through them)
    { const occ = roomOcc(R, physics.terrain), g0 = H(mx, mz + 10);
      for (const [px, pz] of gt.pillars) occ.add({ kind: 'rev', x: ox + mx + px, z: oz + mz + 10 + pz, y0: g0 - 0.2, base: g0, profile: [[0.12, 4.3], [0.85, 3.3]], name: 'gate pillar roof' }); }
    for (const [lx, lz, ln] of gt.leaves) col({ type: 'box', x: mx + lx, z: mz + 10 + lz, hw: 0.07, hd: ln / 2, top: gy + 2.7, noStand: true });
    // the yard's west corner: the villagers' cart, bundles and crates, a fire with a pot, a woodpile on the wall
    put('monastery', 'yardCart', mx - 6.5, mz + 6.6, Math.PI / 2 + 0.1, (k) => handCart(k, { load: 'crates', seed: 5 }));
    put('monastery', 'yardCrates', mx - 7.7, mz + 3.4, 0.15, (k) => { crate(k, 0.65); k.at(0.0, 0.65, 0.0, 0.3, () => crate(k, 0.5, { pal: 'honey' })); k.at(0.1, 0, 0.75, -0.2, () => barrel(k, { r: 0.3, h: 0.8 })); for (const [x, z] of [[0.75, 0.1], [0.7, 0.75]]) k.add(SPH(), MM.cloth(), x, 0.24, z, 0, { sx: 1.1, sy: 0.75, sz: 1.2 }); return { hw: 0.55, hd: 0.95, top: 1.2 }; });
    put('monastery', 'yardFire', mx - 6.0, mz + 2.4, 0.2, (k) => firePit(k, { seed: 4 }), { stand: true });
    put('monastery', 'yardWood', mx - 8.15, mz + 8.0, Math.PI / 2, (k) => woodpile(k, { w: 1.8, h: 1.1 }));
    put('monastery', 'yardSledge', mx - 5.8, mz + 8.3, 1.5, (k) => sledge(k, { seed: 1 }), { stand: true });
    // the east side by the hall: the trough, a bench by the wall; lanterns inside the gate
    put('monastery', 'yardTrough', mx + 7.6, mz + 1.6, -Math.PI / 2, (k) => trough(k, { len: 1.8 }));
    put('monastery', 'yardBench', mx + 8.1, mz + 5.0, -Math.PI / 2, (k) => { const wd = MAT.wood('honey'); k.add(bbox(1.8, 0.08, 0.4, 0.02, 1), wd, 0, 0.45, 0); for (const sx of [-1, 1]) k.add(bbox(0.1, 0.45, 0.36, 0.02, 1), MAT.wood('dark'), sx * 0.75, 0.22, 0); k.add(bbox(1.6, 0.06, 0.3, 0.03, 1), MM.snow(), 0.1, 0.52, 0); return { hw: 0.9, hd: 0.22, top: 0.5 }; }, { stand: true });
    // (STUCK-320: 0.25 m further into the yard. At mz + 8.7 each post stood 0.70 m off its gate pillar's inner corner and
    //  0.75 m off the front wall, both narrower than Twinsen: a gap he was wedged in, at both posts (4331.2 and 4336.7,
    //  -34.8). Now 0.94 m off the pillar, 1.0 m off the wall and 0.95 m off the open gate leaf; ?stuck320=old: as it was)
    for (const sx of [-1, 1]) put('monastery', 'gateLantern', mx + sx * 3.1, mz + (STUCK320_OLD ? 8.7 : 8.45), sx < 0 ? 0 : Math.PI, (k) => lanternPost(k, { h: 2.3 }));
    put('monastery', 'signGate', mx + 4.5, mz + 12.5, 0, (k) => mountainSign(k, [{ text: 'OBSERVATORY', a: -1.96 }, { text: 'LIFT', a: -1.43 }]));
    // snow drifts in the yard's corners and against the walls outside
    for (const [x, z, l, h, d, ry, sd] of [[mx - 8.0, mz - 0.4, 2.2, 0.55, 1.4, 0, 1], [mx + 8.0, mz - 0.3, 2.0, 0.5, 1.3, 0, 2], [mx + 8.2, mz + 9.2, 2.0, 0.5, 1.2, 0.7, 3], [mx - 10.1, mz + 4, 4.0, 0.7, 1.4, Math.PI / 2, 0], [mx + 10.1, mz + 2, 4.5, 0.75, 1.5, Math.PI / 2, 1], [mx + 6.5, mz + 10.9, 3.2, 0.5, 1.2, 0, 3]]) put('monastery', 'drift', x, z, ry, (k) => { drift(k, 0, -0.08, 0, l, h, d, 0, sd); }, { col: false, nocheck: true });
  }
  R.monastery = { gate: W(MONAST.x, MONAST.z + 11), yard: W(MONAST.x, MONAST.z + 4) };
  // (HAMALAYI-LIFE: the hall's red double door, on the porch's deck 0.4 m up, its front to the yard: hamrooms.js ham_hall)
  { const gy = H(MONAST.x, MONAST.z), fz = MONAST.z - 6 + 4.5; R.monastery.hall = { id: 'ham-hall', ...W(MONAST.x, fz + 0.55), y: gy + 0.4, ry: 0, sill: W(MONAST.x, fz) }; }

  // ---- the observatory on the peak: a stone drum with buttresses and windows on a plinth, a balcony round the
  // ribbed verdigris dome, the open slit with the telescope's barrel in it, a framed door under a canopy,
  // a storehouse at the back, supplies by the wall, a sign where the ridge path arrives
  {
    const gy = H(OBS.x, OBS.z);
    const ob = put('obs', 'observatory', OBS.x, OBS.z, 0, (k) => observatory(k, { R: 5.2, H: 5.5, skip: [-2.09] }), { y: gy, col: false, nocheck: true });
    col({ type: 'cyl', x: OBS.x, z: OBS.z, r: 5.3, top: gy + 9 });
    for (const [bx, bz, a] of ob.buttresses) col({ type: 'box', x: OBS.x + bx, z: OBS.z + bz, hw: 0.36, hd: 0.62, rot: a, top: gy + 4.2, noStand: true });
    const sa = -2.09, sr = 7.3;
    stoneHouse('obs', OBS.x + Math.sin(sa) * sr, OBS.z + Math.cos(sa) * sr, sa, 3.2, 2.4, 2.2, { seed: 7, trim: TRIM.teal, doorC: TRIM.blue, chimney: false, door: 0.5 });
    put('obs', 'obsSupplies', OBS.x - 5.68, OBS.z + 2.95, -1.1,   // (PLACE-3: 0.3 m out: the crate was against the plinth's batter)
      (k) => { crate(k, 0.6); k.at(0.7, 0, 0.05, 0.3, () => barrel(k, { r: 0.3, h: 0.8 })); k.at(0.1, 0.6, 0.0, -0.2, () => crate(k, 0.45, { pal: 'honey' })); return { hw: 0.75, hd: 0.4, top: 1.1 }; });
    put('obs', 'signObs', -2.3, -66.8, 0, (k) => mountainSign(k, [{ text: 'OBSERVATORY', a: -1.5 }, { text: 'MONASTERY', a: 0.66 }]));
  }
  R.observatory = { ...W(OBS.x, OBS.z), door: W(OBS.x, OBS.z + 6.0) };
  // THE SECOND SHIFT (P109 part 2, chapter 7): the observatory's old signalling shutter (a heliograph) on a stone post on the
  // peak's south lip: a round mirror on a yoke that turns (az: the game's heading, 0 = +z) and tips (el: up), four slats in
  // front of it that open and shut, a sighting tube along its top. story/observatory.js RoofThread works it:
  //   R.shutter { x, z, y (its ground), eye {x,y,z} (the mirror's middle, world), stand {x,z,a} (where one works it, behind
  //     it, for the aim az0), az0/el0 (Sefa's old aim: the goats' house ridge), aim(az, el), open(0..1) }
  {
    const gy = H(SHUT.x, SHUT.z), brass = MAT.brass(), iron = MAT.iron();
    const sh = new THREE.Group(); sh.name = 'shutter'; sh.position.set(SHUT.x, gy, SHUT.z); group.add(sh);
    const add = (parent, geo, mat, x, y, z, o = {}) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (o.rx) m.rotation.x = o.rx; if (o.rz) m.rotation.z = o.rz; m.castShadow = true; parent.add(m); return m; };
    add(sh, cyl(0.2, 0.26, 1.0, 10), stone('#b8ae9e'), 0, 0.5, 0);
    add(sh, cyl(0.24, 0.24, 0.08, 10), stone('#cfc6b6'), 0, 1.04, 0);
    const yaw = new THREE.Group(); yaw.position.y = 1.08; sh.add(yaw);
    for (const sx of [-1, 1]) add(yaw, bbox(0.05, 0.46, 0.06, 0.01), brass, sx * 0.37, 0.23, 0);
    add(yaw, bbox(0.8, 0.05, 0.08, 0.01), brass, 0, 0.02, 0);
    const tilt = new THREE.Group(); tilt.position.y = 0.34; yaw.add(tilt);
    add(tilt, cyl(0.3, 0.3, 0.05, 20), pm('#e8f2f6', 0.08, { metalness: 0.95 }), 0, 0, -0.04, { rx: Math.PI / 2 });
    add(tilt, new THREE.TorusGeometry(0.31, 0.025, 6, 24), brass, 0, 0, -0.03);
    add(tilt, cyl(0.035, 0.04, 0.55, 8), brass, 0, 0.37, -0.05, { rx: Math.PI / 2 });   // (the sighting tube)
    const slats = [];
    for (let i = 0; i < 4; i++) { const pv = new THREE.Group(); pv.position.set(0, -0.24 + i * 0.16, 0.09); tilt.add(pv); add(pv, bbox(0.66, 0.15, 0.02, 0.005), iron, 0, 0, 0); slats.push(pv); }
    col({ type: 'cyl', x: SHUT.x, z: SHUT.z, r: 0.42, top: gy + 1.45, noStand: true });
    const eyeY = gy + 1.42, G = R.goatHouse;
    const az0 = Math.atan2(G.x - ox - SHUT.x, G.z - oz - SHUT.z), el0 = Math.atan2(G.ridgeY + 0.4 - eyeY, Math.hypot(G.x - ox - SHUT.x, G.z - oz - SHUT.z));
    R.shutter = {
      ...W(SHUT.x, SHUT.z), y: gy, eye: { ...W(SHUT.x, SHUT.z), y: eyeY }, az0, el0, az: az0, el: el0,
      stand: { ...W(SHUT.x - Math.sin(az0) * 0.95, SHUT.z - Math.cos(az0) * 0.95), a: az0 },
      // who stands where for it (chapter 7): Sefa working it, Sefa stepped aside, Pim beside it; and the one who answers:
      // the lift's top landing, by its crank, facing the peak (Tashi minds the upper brake while the line still kicks)
      sefa: { ...W(SHUT.x - Math.sin(az0) * 0.95, SHUT.z - Math.cos(az0) * 0.95), a: az0 },
      aside: { ...W(SHUT.x - 1.9, SHUT.z - 0.4), a: az0 + 0.6 },
      pim: { ...W(SHUT.x + 1.7, SHUT.z - 0.2), a: az0 - 0.45 },
      station: { ...W(26.3, -31.0), a: Math.atan2(SHUT.x - 26.3, SHUT.z + 31.0) },
      aim(az, el) { this.az = az; this.el = el; yaw.rotation.y = az; tilt.rotation.x = -el; },
      open(k) { for (const s of slats) s.rotation.x = Math.max(0, Math.min(1, k)) * 1.35; },
    };
    R.shutter.aim(az0, el0); R.shutter.open(0);
  }

  // ---- the glacier basin and the ice vent
  // (HAMALAYI-POLISH: the vent's plug is a heaved cap of cracked ice with meltwater pooled round it; the basin has seracs,
  //  crevasses and wind-blown drifts, its ice is mottled. The old 16 random ice cones drew 112 numbers from r0: kept, so
  //  every pine and rock placed after it stays where it was)
  for (let i = 0; i < 112; i++) r0();
  const ventCap = ventDress({ group, H, VENT, ventMat: pm('#ffffff', 0.32, { vertexColors: true, metalness: 0.08 }) }).cap;
  basinDress({ group, H, col, BASIN, VENT, descent: DESCENT[DESCENT.length - 1], kitOf });
  yield;   // (TITLE-LOAD: a step of the build: the loading card paints between steps, regions.js buildAsync)
  // (FX-SOFT: the vent's steam was a hard white open cone: now a billowing column of soft puffs, from the game's particle
  //  system, which the room's updaters get as their third argument)
  const steamPl = new Plume({ rate: 15, rise: 3.2, h: 15, w0: 1.4, w1: 6.4, a: 0.5, add: 0.08, drift: 1.6, spread: 0.6, color: '#eef6ff' });
  let steamLevel = 0;
  updaters.push((dt, t, fx) => { if (steamLevel > 0 && fx) steamPl.tick(fx, dt, ox + VENT.x, H(VENT.x, VENT.z) + 0.9, oz + VENT.z, steamLevel); });
  const seal = mesh(group, cyl(1.6, 1.6, 0.3, 18, 0), tm('stone', { color: '#b8a898' }), VENT.x, H(VENT.x, VENT.z) + 0.15, VENT.z, 0);
  R.vent = {
    ...W(VENT.x, VENT.z), open: false, melted: false,
    melt(instant = false) { this.melted = true; if (instant) { ventCap.visible = false; return; } let t = 0; updaters.push(function m(dt) { t += dt; ventCap.scale.y = Math.max(0.01, 1 - t / 4); ventCap.position.y = H(VENT.x, VENT.z) + 0.4 - t * 0.2; if (t > 4) { ventCap.visible = false; updaters.splice(updaters.indexOf(m), 1); } }); },
    setOpen(b) { this.open = !!b; if (b) { ventCap.visible = false; seal.rotation.y = 1.2; seal.position.y -= 0.4; } steamLevel = b ? 1 : 0; },
  };
  // (CHAPTER-BALANCE, 7.11.2026) the seal is carved like the dig's (chapter 4): five discs round its rim, each over a
  // channel from the vent. PUZZLES P-B (20.11): three are warm and steam once the dome's light has melted the cap: they
  // are breathing already. Two are choked: a lump of clear ice over each, no steam. The seal stays frozen until all five
  // breathe. The ice breaks to the ball (the dome's frozen slit taught it) or to a blow; a ball on a breathing disc only
  // rings (story/observatory.js says so). Each on bare ice just outside the vent's collider.
  // (#18/#28, ?ch7stage=new: no discs; the seal sits in a turning ring, five grooves round it: ventseal.js, story/ventring.js)
  if (CH7_NEW) { R.ventDiscs = []; R.ventRing = ventSeal({ group, H, col, VENT, descent: DESCENT[DESCENT.length - 1], updaters, W }); }
  else {
    const WARM = [0, 2, 3], discs = [], stoneM = tm('stone', { color: '#a89c8c' });
    const iceM = new THREE.MeshStandardMaterial({ color: '#d4ecf8', roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.86, emissive: '#7ab8e0', emissiveIntensity: 0.18 });
    const steams = [];
    for (let i = 0; i < 5; i++) {
      const a = 0.35 + (i * Math.PI * 2) / 5, lx = VENT.x + Math.sin(a) * 4.0, lz = VENT.z + Math.cos(a) * 4.0, gy = H(lx, lz);
      const glowM = new THREE.MeshStandardMaterial({ color: '#6a5a48', roughness: 0.6, emissive: '#ff9a40', emissiveIntensity: 0 });   // (its own: pm() caches by colour)
      const d = mesh(group, cyl(0.5, 0.55, 0.16, 16, 0), stoneM, lx, gy + 0.06, lz, a);
      const ring = mesh(group, cyl(0.3, 0.3, 0.02, 14, 0), glowM, lx, gy + 0.15, lz, a);
      void d; void ring;
      const warm = WARM.includes(i);
      // the ice over a choked one: a heaved lump, wider than the disc, clear blue-white (it reads apart from the stone)
      const cap = warm ? null : mesh(group, new THREE.IcosahedronGeometry(0.62, 0).scale(1, 0.62, 1), iceM, lx, gy + 0.32, lz, a * 1.7);
      const D = { i, ...W(lx, lz), y: gy + 0.25, warm, lit: false, free: false,
        get breathing() { return this.warm || this.free; },
        setLit(b) { this.lit = !!b; },   // (kept for a save's old c7_discN flags: nothing reads it now)
        setFree(b) { this.free = !!b; if (cap) cap.visible = !this.free; } };
      discs.push(D);
      steams.push({ D, glowM, pl: new Plume({ rate: 6, rise: 1.4, h: 2.6, w0: 0.6, w1: 1.6, a: 0.55, add: 0.08, drift: 0.4, spread: 0.3, color: '#f2f6ff' }) });
      // (a choked one is a ball target until freed; a breathing one is not one the ball curves to: its ring is the
      //  story's, Observatory.ballHit)
      if (!warm) R.ballTargets.push({ x: D.x, y: D.y, z: D.z, r: 0.85, disc: i, material: 'crystal', result: 'break', get done() { return D.free || !R.vent.melted || R.vent.open || !R.onDisc; }, onHit() { R.onDisc?.(i); } });
    }
    // the breathing ones puff a thread of steam and glow warm once the cap is gone (until the vent is open); a freed one
    // jets harder for a few seconds (R.ventPuff)
    const jet = new Map();
    R.ventPuff = (i, s = 3) => { jet.set(i, s); };
    updaters.push((dt, t, fx) => {
      const on = R.vent.melted && !R.vent.open;
      for (const s of steams) {
        s.glowM.emissiveIntensity = on && s.D.breathing ? 1.1 : 0;
        if (!fx || !on || !s.D.breathing) continue;
        const j = jet.get(s.D.i) || 0;
        if (j > 0) jet.set(s.D.i, j - dt);
        s.pl.tick(fx, dt, s.D.x, s.D.y, s.D.z, j > 0 ? 2.5 : 1);
      }
    });
    R.ventDiscs = discs;
  }
  R.ventPatrol = [[VENT.x - 8, VENT.z - 4], [VENT.x + 6, VENT.z - 6], [VENT.x + 7, VENT.z + 6], [VENT.x - 6, VENT.z + 7]].map(([x, z]) => [ox + x, oz + z]);
  R.basin = W(BASIN.x, BASIN.z);
  col({ type: 'cyl', x: VENT.x, z: VENT.z, r: 3.4, top: H(VENT.x, VENT.z) + 1.2, noStand: true });

  // ---- two places of LBA1's Hamalayi, rebuilt from the numbers of its scenes in our style (props-lba1hamalayi.js; the
  // user's decision of 26.10.2026, docs/WORLD_SIMILARITY.md; DECLUTTER cut the gantry and the rebels' camp, 3.11.2026):
  // the old gate (scene 69) across the walk from the landing to the gorge, the waystone (scenes 9, 65) on the monastery terrace. Nothing the story uses is moved: they stand
  // on bare snow clear of every walk and spot (checked below), the pines and rocks keep out of them, and each is one Kit
  // (a few merged meshes, the materials the village already uses).
  const lba1 = { zones: [], places: {}, within(x, z, pad = 0) { return this.zones.some((q) => { const dx = x - q.x, dz = z - q.z, c = Math.cos(q.ry), s = Math.sin(q.ry); return Math.abs(dx * c - dz * s) < q.hw + pad && Math.abs(dx * s + dz * c) < q.hd + pad; }); } };
  R.lba1 = lba1;
  {
    const place = (id, x, z, ry, builder, probe, area = 'lba1') => {
      let gy = 1e9;
      for (const [lx, lz] of probe) { const [px, pz] = loc(x, z, ry, lx, lz); gy = Math.min(gy, H(px, pz)); }
      const info = kitOf(area).at(x, gy, z, ry, () => builder(kitOf(area)));   // (one kit for the gate and the stone)
      for (const c of info.colliders) {
        const [px, pz] = loc(x, z, ry, c.x, c.z);
        if (c.bottom == null && c.top > 1) check(id, px, pz, Math.max(c.hw, c.hd) * 1.4);
        col({ type: 'box', x: px, z: pz, hw: c.hw, hd: c.hd, rot: ry + (c.rot ?? 0), top: gy + c.top, bottom: c.bottom != null ? gy + c.bottom : undefined, noStand: c.noStand, seeThrough: c.see });
      }
      for (const q of info.zones) { const [px, pz] = loc(x, z, ry, q.x, q.z); lba1.zones.push({ x: px, z: pz, hw: q.hw, hd: q.hd, ry }); }
      dress.placed.push({ name: id, x, z, r: 1 });
      const at = (lx, ly, lz) => { const [px, pz] = loc(x, z, ry, lx, lz); return [px, gy + ly, pz]; };
      return (lba1.places[id] = { ...info, ...W(x, z), ry, gy, at, world: (lx, lz) => { const [px, pz] = loc(x, z, ry, lx, lz); return W(px, pz); } });
    };
    // (DECLUTTER, 3.11.2026: the gantry's causeway that led nowhere and the rebels' empty camp are cut; the gate and the stone stay)
    // the old gate, centred on the walk (the landing → the tree bridge), its opening across it
    place('lba1-gate', -5.5, 58, 0, (k) => oldGate(k), [[-2.6, 0], [0, 0], [2.6, 0]]);
    place('lba1-waystone', 62, -50, 0.5, (k) => waystone(k), [[-2.1, -1.5], [2.1, -1.5], [-2.1, 1.5], [2.1, 1.5], [0, 0]]);
  }

  // ---- pines on the lower slopes, rocks everywhere
  {
    const pine = snowCapped(treeGeometry('pine', 1)), pm2 = pm('#ffffff', 0.85, { vertexColors: true });
    const list = [];
    for (let i = 0; i < 260 && list.length < 70; i++) {
      const x = (r0() - 0.5) * 190, z = (r0() - 0.5) * 190;
      const h = H(x, z);
      if (h > L1 + 2 || terrain.slopeAt(x, z) > 0.5 || seg(TRAIL, x, z) < 4 || Math.hypot(x - LHAR.x, z - LHAR.z) < LHAR.r || (z - GM(x) > GORGE.z0 - 3 && z - GM(x) < GORGE.z1 + 3)) continue;
      if (Math.hypot(x - LANDING.x, z - LANDING.z) < 9) continue;
      list.push({ x, y: h - 0.1, z, ry: r0() * 6, s: 0.8 + r0() * 0.5, color: '#d8e4dc' });
    }
    // (the random pines keep off the walks and out of the lift station's yard: filtered, so the stream of the
    // random sequence — and every rock placed after it — stays as it was)
    for (let i = list.length - 1; i >= 0; i--) { const t = list[i]; if (Math.hypot(t.x - 26, t.z + 20.5) < 8 || PATHS.some(([P, hw]) => seg(P, t.x, t.z) < hw + 0.9)) list.splice(i, 1); }
    for (const [x, z, s] of [[-4, 94, 1.1], [-0.5, 97.5, 0.85], [-8, 96, 0.95], [18, 66, 1.15], [21.5, 64, 0.9], [-24, 66, 1.0], [-27.5, 63, 1.2], [-21, 94, 1.0], [27, 58, 1.05], [-31, -1, 1.1], [-34.5, 19, 1.0], [15, 24, 0.95], [12, -31, 1.0], [9, -34, 0.85], [44.5, -28.5, 1.0], [20, -50, 1.1], [23, -53, 0.9], [46, -52, 1.0]]) {
      if (terrain.slopeAt(x, z) > 0.5) { dress.log.push(`pine @${x},${z} on a slope`); continue; }
      check('pine', x, z, 0.5 * s);
      list.push({ x, y: H(x, z) - 0.1, z, ry: (x * 7.3 + z) % 6, s, color: '#d8e4dc' });
    }
    for (let i = list.length - 1; i >= 0; i--) if (lba1.within(list[i].x, list[i].z, 1.2)) list.splice(i, 1);   // (the four places of LBA1's Hamalayi stand clear)
    // TREES-1: no pine with its boughs through a house's walls (one stood 1.5 m off Lhar's third house, its lowest tiers
    // half a metre into the wall): its trunk at least its widest tier's reach (1.67 m at scale 1, vegetation.js) from the
    // house's eaves. Filtered like the two above: no random draw moves.
    const eaves = (h, x, z) => { const dx = x - h.x, dz = z - h.z, c = Math.cos(h.ry), s = Math.sin(h.ry), ax = Math.abs(dx * c - dz * s) - h.hw, az = Math.abs(dx * s + dz * c) - h.hd; return ax > 0 || az > 0 ? Math.hypot(Math.max(ax, 0), Math.max(az, 0)) : Math.max(ax, az); };
    for (let i = list.length - 1; i >= 0; i--) if (houses.some((h) => eaves(h, list[i].x, list[i].z) < 1.67 * list[i].s)) list.splice(i, 1);
    // REVIEW-HAMALAYI (order 18): no pine with its boughs over a walk (the walks, the ledge to the slide), nor in the
    // icefall's spur: kept 0.9 m off a walk's edge by the trunk, their lower tiers (1.67 m × scale) hung over it, and
    // the Follow camera, a few metres behind him on the walk, stood inside them at the old gate, at the ledge and at
    // the lift's foot. Filtered like the ones above: no random draw moves.
    const WALKS = [...PATHS, [LEDGE, 1.8]];
    for (let i = list.length - 1; i >= 0; i--) { const t = list[i]; if (WALKS.some(([P, hw]) => seg(P, t.x, t.z) < hw + 0.3 + 1.5 * t.s) || (Math.abs(t.x + 10) < 3.6 && t.z < -15.5 && t.z > -27)) list.splice(i, 1); }
    // (REV-HAM: none on the monks' slope east of the gate, the gliders' ground — chapter 7's take-off, chapter 10's
    //  parked glider (story/network.js): a pine at (44.5, −28.5) stood through the wing)
    for (let i = list.length - 1; i >= 0; i--) if (list[i].x > MONAST.x && list[i].x < MONAST.x + 13 && list[i].z > MONAST.z + 10.5 && list[i].z < MONAST.z + 19) list.splice(i, 1);
    // (THE SECOND SHIFT: none through the goats' house in Lhar nor at the peak's signalling shutter; filtered, no draw moves)
    for (let i = list.length - 1; i >= 0; i--) if (Math.hypot(list[i].x - GOATS.x, list[i].z - GOATS.z) < 3.0 + 1.67 * list[i].s || Math.hypot(list[i].x - SHUT.x, list[i].z - SHUT.z) < 1.2 + 1.67 * list[i].s) list.splice(i, 1);
    lodInstances(group, pine, snowCapped(treeGeometry('pine', 1, 1)), pm2, list);
    // (CAM-COVER, release audit v75 F-8: their crowns count for the play camera's sight lines as Citadel's pines do —
    //  world.js SIGHT, camera.js _line: by Lhar's door a pine filled the view while the sight test read him as seen)
    for (const t of list) col({ type: 'cyl', x: t.x, z: t.z, r: 0.4 * t.s, top: t.y + 6, seeThrough: true, sight: { r: 0.85 * t.s, y0: t.y + 1.0 * t.s, y1: t.y + 4.6 * t.s } });
    const rocks = [];
    for (let i = 0; i < 120; i++) {
      const x = (r0() - 0.5) * 190, z = (r0() - 0.5) * 190;
      if (Math.abs(x) > 90 || Math.abs(z - 5) > 92 || Math.hypot(x - LHAR.x, z - LHAR.z) < LHAR.r - 4 || seg(TRAIL, x, z) < 3 || seg(LEDGE, x, z) < 2.5 || seg(RIDGE, x, z) < 3) continue;
      rocks.push({ x, y: H(x, z) - 0.1, z, ry: r0() * 6, s: 0.3 + r0() * 0.9, color: '#c8c8d0' });
    }
    // (REVIEW-HAMALAYI: none on a walk or in the icefall's spur — one stood him on top of it at the tree bridge's north end;
    //  marked after the draws, kept in the list, so nothing else moves or changes its shape)
    for (const q of rocks) q.off = PATHS.some(([P, hw]) => seg(P, q.x, q.z) < hw + q.s) || (Math.abs(q.x + 10) < 3.6 && q.z < -15.5 && q.z > -27)
      || Math.hypot(q.x - GOATS.x, q.z - GOATS.z) < 3.4 + q.s || Math.hypot(q.x - SHUT.x, q.z - SHUT.z) < 1.4 + q.s   // (THE SECOND SHIFT: the goats' house, the shutter)
      || (V2212.hamglider && gliderRun(q.x - LANDING.x - 5, q.z - LANDING.z + 2, 0.6, q.s));   // (VEHICLES-2212: a boulder stood in the glider's nose, on its run)
    const rm = pm('#ffffff', 0.95, { vertexColors: true });
    for (let v = 0; v < 3; v++) lodInstances(group, rockGeometry(v + 1), rockGeometry(v + 1, 1), rm, rocks.filter((r, i) => i % 3 === v && !r.off && !lba1.within(r.x, r.z, 0.8)));
    // (FEET-66B: every stone an obstacle (block): a boulder's flat top held him up to 0.5 m over its dome, and the small ones, with no collider, he walked through; as drawn, neither is stood on)
    for (const r of rocks) if (!r.off && !lba1.within(r.x, r.z, 0.8)) col({ type: 'cyl', x: r.x, z: r.z, r: r.s, top: r.y + r.s * 0.9, seeThrough: true, block: true });
  }

  // ---- chimney smoke and falling snow
  {
    const puffs = [];
    const pmat = new THREE.SpriteMaterial({ map: ctex('hsmoke', 64, 64, (x, S) => { const g = x.createRadialGradient(S / 2, S / 2, 2, S / 2, S / 2, S / 2); g.addColorStop(0, 'rgba(240,240,245,0.8)'); g.addColorStop(1, 'rgba(240,240,245,0)'); x.fillStyle = g; x.fillRect(0, 0, S, S); }, false), transparent: true, depthWrite: false });
    for (const s of smokes) for (let k = 0; k < 4; k++) { const sp = new THREE.Sprite(pmat); sp.position.set(s.x, s.y, s.z); group.add(sp); puffs.push({ sp, s, ph: k / 4 }); }
    const N = 400, pos = new Float32Array(N * 3), seed = [];
    for (let i = 0; i < N; i++) seed.push([(r0() - 0.5) * 60, r0() * 20, (r0() - 0.5) * 60, 0.6 + r0() * 0.8]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const flakes = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 0.16, transparent: true, opacity: 0.85, depthWrite: false }));
    flakes.frustumCulled = false; group.add(flakes);
    let snowLevel = 0.5, snowPlaced = false;
    const wrapC = (v, L) => v - L * Math.floor(v / L + 0.5), wrap0 = (v, L) => v - L * Math.floor(v / L);   // (into −L/2…L/2, 0…L)
    R.snow = { setLevel(k) { snowLevel = k; }, focus: null };
    updaters.push((dt, t) => {
      for (const p of puffs) { p.sp.visible = !p.s.off; if (p.s.off) continue; const k = (t * 0.25 + p.ph) % 1; p.sp.position.set(p.s.x + k * 1.5, p.s.y + k * 3, p.s.z); p.sp.scale.setScalar(0.6 + k * 1.8); p.sp.material.opacity = (1 - k) * 0.7; }
      flakes.visible = snowLevel > 0.02; flakes.material.opacity = snowLevel * 0.9;
      const f = R.snow.focus; if (!f) return;
      // (FIX-195 / P198, a pilot tester: the flakes jumped with Twinsen — each was drawn at his position plus its offset.
      //  Now each flake keeps its own place in the world and falls; only a flake that leaves the 60 × 22 × 60 m box round
      //  him wraps to its far side, so a jump, a lift ride or a teleport moves none on screen and re-seats them at once)
      const fx = f.x - ox, fy = f.y - 6, fz = f.z - oz;
      if (!snowPlaced) { snowPlaced = true; for (const s of seed) { s[0] += fx; s[1] += fy; s[2] += fz; } }
      for (let i = 0; i < N; i++) {
        const s = seed[i]; s[1] -= dt * 1.4 * s[3]; s[0] += Math.sin(t + i) * dt * 0.3;
        s[0] = fx + wrapC(s[0] - fx, 60); s[1] = fy + wrap0(s[1] - fy, 22); s[2] = fz + wrapC(s[2] - fz, 60);
        pos[i * 3] = s[0]; pos[i * 3 + 1] = s[1]; pos[i * 3 + 2] = s[2];
      }
      g.attributes.position.needsUpdate = true;
    });
  }

  B.build();
  for (const [name, k] of Object.entries(KITS)) { const n0 = group.children.length; k.flush(); for (const m of group.children.slice(n0)) m.name = 'sd3-' + name; }
  {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(flagPos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(flagUV, 2)); g.computeVertexNormals();
    const fm = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: flagTex(), side: THREE.DoubleSide, roughness: 0.9 })); fm.name = 'hflags'; group.add(fm);
  }
  R.dress = dress; dress.keep = keep; dress.walks = [...PATHS, [TRAIL, 2.6], [LEDGE, 1.8], [RIDGE, 1.8], [DESCENT, 1.8]];   // (NATURE-142: the kept places and the walks, for nature142world.js's snow rocks)
  const at = (x, z, a) => ({ ...W(x, z), a });
  R.npcSpots = {
    yorna: at(-6, 6, Math.PI * 0.8), pim: at(-3, 7.5, Math.PI * 0.9), v1: at(-18, 8, 0.6), v2: at(-14, 1, 0.2), v3: at(0, 2, -0.4),
    hesk: at(LANDING.x + 1.5, LANDING.z - 4, 0.4), keeper: at(OBS.x + 2, OBS.z + 7.5, Math.PI),
  };
  R.chimney = (id, on) => { const s = R.chimneys?.[id]; if (s) s.off = !on; };
  R.lhar = W(LHAR.x, LHAR.z);
  R.spawn = { ...R.landing };
  R.levels = { L0, L1, L3, L4, LB };
  R.saneSpot = (at) => hp1SaneSpot(physics, H, at, ox, oz, (x, z) => Math.abs(x - ox - LIFT.x) < 1.7 && Math.abs(z - oz - LIFT.z) < 1.5);   // (HAMA-POLISH-1: Game.applySave; null keeps the spot; the lift's platform kept)
  return R;
}
// (the whole build at once: a step at a time, without pauses)
export function buildHamalayi(scene, physics) { const it = buildHamalayiSteps(scene, physics); let r = it.next(); while (!r.done) r = it.next(); return r.value; }
