// Desert Island (chapters 4–5). An outdoor region like Zeelich (a room flagged `outdoor`, its own sky), but
// with real ground: a heightfield patch registered on the shared terrain (Terrain.addPatch), so walking,
// sliding, the ball and the camera work as on Citadel. Beyond the shore the patch drops below the sea floor
// limit, which actors may not enter.
//
// CONTRACT used by src/game/story/dig.js (chapter 4) and steam.js (chapter 5). World coordinates.
//   R.dock {x,z,a}            arrival from the ferry; R.ferry {group, setVisible(b)}
//   R.npcSpots {hesk, tarra, ilka, dallan, guard, kid, trader, weaver} {x,z,a}
//   R.oasis {x,z,r, level, setLevel(0..1)}          the pond: dry (0) → full (1); palms green up with it
//   R.pump {x,z, gears:[{x,y,z,i,jam,turning,setTurning(b),kick()}], jam, state, setState('jammed'|'leak'|'running'),
//          setRunning(b), running, strain, onGust, gustNow(), joint:{x,z,y,loose,spraying,setLoose(b),setSpray(b)}}
//          wind-pump: the jammed gear is ball target `gear`, the two sound ones `gearOk`; the pipe's loose joint
//   R.yacht {x,z,a, ride(pathKey, done)}            Hesk's sand-yacht; paths: 'toCamp', 'toDig', 'toVillage'
//   R.camp {x,z}                                     Ilka's camp under the north mesa
//   R.post {x0,z0,x1,z1, gate:{x,z,open(),isOpen}, office:{x,z}, desk:{x,z}, patrol:[[x,z]...], cover:[{x,z,r}]}
//   R.storm {level, setLevel(0..1)}                 sandstorm: fog closes in, dust blows; drones see less
//   R.dig {x,z, gate:{x,z,open(),isOpen,flash(ok),keypad:{x,z,y}}, seals:[{x,y,z,on,setOn(b)}], carvings:{x,z}, door:{x,z}, bottomY, reveal()}
//        seals = the three warm discs (ball targets `seal`); cold:[{x,y,z}] the two cold ones (targets `cold`);
//        crack {x,z,y} the crystal-crusted crack beside the last ramp
//        the bottom of the excavation is the Temple of Bù's gate; reveal() slides its stone door away
//   R.ruins {x,z, door:{x,z}}                        FunFrock's buried condenser hall (chapter 5)
//   R.bore {x,z}                                     the project's test bore inside the post (chapter 5)
//   R.stand                                          the bore's test stand outside the post's gate, and the drill string
//                                                    (teststand.js, chapters 4–5: story/digtest.js); R.pump.drive the
//                                                    project's steam drive at the wind-pump's foot
//   R.kesh                                           Kesh twelve years on (keshlife.js): the cool room, Lumi's loom, poles
//   R.shutDoors [{id,x,y,z,ry}]  R.figures [{x,z}]  R.gateway {x,z}  R.school {x,z}   the original's old places (desertold.js)
// Heights (WORLD-80 step 3): the ground is the original island's heightfield (its low plain 0.3–3 m, its ridge up to
// 11 m) except within our places, which keep their own level: Kesh, the oasis, the pump, the pier road and the dig on
// the old plain's BASE = 5.0 (the dig steps down 1.6 m per terrace to bottomY = 0.2), the post's pad, the camp, the
// glider field and the condenser hall at the original's level there.
import { skyTinted } from '../engine/lightsky.js';
import * as THREE from 'three';
import { crystalMats, gemGeo } from './crystallook.js';
import { Terrain, ROCK_EDGE } from '../engine/terrain.js';
import { EDGES168 as EDGES168_ALL, blurGrid, seaDeep } from './edges168.js';   // (EDGES-168: the original's coast smoothed, the open sea's bed toward the patch's edge; ?edges168=old)
// (v244 held Desert Island's smoothed coast back for a stuck point at (30.5, -92.8), tests/desert-polish3.mjs 2f.
//  EDGES-168b: on again by default; ?edges168desert=old turns it off here alone, ?edges168=old everywhere)
const EDGES168 = EDGES168_ALL && (typeof location === 'undefined' || !/[?&]edges168desert=old\b/.test(location.search));
// (EDGES-168b: the smoothed coast leaves no step he cannot walk up where the original had none, groundGrid; ?edges168b=old
//  as before)
const E168B = EDGES168 && (typeof location === 'undefined' || !/[?&]edges168b=old\b/.test(location.search));
let beachCut = 0, bankLift = 0;   // (EDGES-168b: how far the last heightFn call's smoothed beach lowered its point and its
//  smoothed low banks raised it; groundGrid reads them)
import { quietRock } from './quietrock.js';
import { TEX2612, MEAN, low2612, area2612, tile2612, mat2612, clad2612 } from '../engine/tex2612.js';   // (TEX-2612: the rock faces as broken layers; ?tex2612=old)
import { texMean } from '../engine/terrain.js';
area2612('desert', ['strata', 'chisel', 'worn', 'crag', 'ashlar', 'slab']);
import { textures, cloneTex, stepMat } from '../engine/textures.js';
import { rng, smoothstep, distToSegment } from '../engine/math.js';
import { rockGeometry } from './vegetation.js';
import { shuttleTraffic } from './shuttle.js';
import { buildKesh, keshFlat, keshBank, keshDrift, keshClear, DRIFT_H, YACHT_ROUTES, routeDist } from './keshlife.js';
import { SHOAL2212, SHOAL_ROCKS, shoalGround, shoalRocks } from './desertshoal2212.js';   // (WARDSHOAL-2212: the way to the islet, under the water; ?wardshoal=old)
import { COVE2212, coveGround, coveSplat, coveShore } from './desertcove2212.js';   // (DESERTCOVE-2212: the islet's cove the sea, waded to the cave; ?desertcove2212=old: sand)
import { GREEN2112, greenClear, greenColor, greenSplat, greenLevel, buildGreen, greenSaneSpot } from './desertgreen2112.js';   // (DESERTGREEN-2112: the original's plants and grass; ?desertgreen2112=old)
import { PATHS2112, pathAt, pathClear } from './desertpaths2112.js';   // (DESERTPATHS-2112: the original's pale sand paths; ?desertpaths2112=old: the brown tracks)
import { POOLS2112, dryBasins, withBasins } from './desertpools2112.js';   // (DESERTPOOLS-2112: the original's sand paths at height 0 are land, not sea; ?desertpools2112=old)
import { CELL as OC, NX as ONX, NZ as ONZ, W as OW, D as OD, UNIT as OU, HEIGHTS as OHEIGHTS } from './desert-layout.js';
import { fitAdd, FIT } from './worldfit.js';
import { roomOcc } from './roomocc.js';
import { AWNING317, KNOB_IN, knobGeo, capGeo, capH, site } from './fittings.js';   // (AWNING-317: the poles' and posts' fittings)
import { POLE512_OLD } from './signface512.js';   // (POLE-512: the wind pump's legs end under its deck)
import { Plume } from '../engine/softfx.js';
import { dressCamp, dressPost, tinted, tintedBatch, Wd } from './desertdress.js';
import { buildPolish1, dp1Height, dp1Clear, dp1SaneSpot } from './desertpolish1.js';
import { buildPolish2, dp2SaneSpot } from './desertpolish2.js';
import { buildPark170, p170Ground } from './park170.js';   // (PARK-170: Odo's corner of Temple-Park; ?park170=old)
import { DBRK } from './desertbreak.js';
import { DF2012 } from './desertfix2012.js';   // (DESERTFIX-2012: the pass over the rock ridge west of the cemetery; ?desertfix2012=old)
import { mudUnder, roofClear } from './desertseam2112.js';   // (DESERTSEAM-2112; ?desertseam2112=old)
import { pipeTrestles, hallGround } from './desertplay2112.js';   // (DESERTPLAY-2112: faults seen from the play camera; ?desertplay2112=old)
import { awningFade as awningFadeShared } from './awningfade.js';   // (STALL-SPREAD: AWNING-1212's fade, shared)
const OLDSAVEIN = typeof location === 'undefined' || !/[?&]oldsavein=old\b/.test(location.search);   // (OLDSAVE-IN, row 352: below, by R.saneSpot)   // (DESERT-BREAK: the breaker's pass over the island, ?desertbreak=old)
import { DP4, buildPolish4, dp4SaneSpot, dp4Warm, dp4Height, dp4Clear } from './desertpolish4.js';   // (DESERT-POLISH-4: the town from the quay to Kesh read as Port Ludo twelve years on; ?desertpolish4=old)
import { DP3, offLimits, shrubPatch, buildPolish3, dp3SaneSpot } from './desertpolish3.js';   // (DESERT-POLISH-3: the island as a few clear masses; ?desertpolish3=old)   // (DESERT-POLISH-2: the dorm garden, the Hacienda's telescope and guest wing, Temple-Park's kiosk; ?desertpolish2=old)   // (DESERT-POLISH-1: the harbour square, the cemetery and the School's side path; ?desertpolish1=old)
import { buildOldPlaces, pavedAt, rillAt, coveAt, OLD_ROCKS, COURT, COURT_ROCKS, courtAt, courtClear, schoolDoorwayAt, SCHOOL_DOOR } from './desertold.js';
import { buildTestStand, buildSteamDrive } from './teststand.js';
import { D73, PORT_LUDO, BALDINO, pierSignTex, oldBoards } from './desert73.js';   // (DESERT-73, ?desert73=new: Port Ludo, the Hacienda)
import { P205 } from './puzzles205.js';   // (PUZZLES-205, ?puzzles205=1: the pump's pipe pours into the pond, chapter 5's cool water)
import { buildYachtStops } from './vehicles2.js';   // (VEHICLES-2, P191: Hesk's yacht line's posts at the hall and the stand; ?vehicles2=old: none)
import { W260 } from '../engine/water260.js';
import { OW as OW354, oasisWater } from './oldwater.js';   // (OLD-WATER: the oasis's water; ?oldwater=old the flat disc)
import { BU70, bu70Ground, bu70Clear, buildBu70Places } from './bu70.js';
import { D1812, d1812Clear, d1812Ground } from './desert1812plan.js';   // (DESERT-1812 b: the Temple of Bù's way in at Temple-Park's head; ?desert1812=old)
import { buildDesert1812 } from './desert1812.js';   // (BU-70, ?bu70=new: the Temple of Bù's upper hall, the old landing pad)
// (DESERT-1812 D0: each district's places in its own file, desert1812/*.js: the later district branches edit only theirs)
import { DOCK, PIER_KEEP, NET_ARRIVE, D5, LANDING, FERRY_MOOR, ROPE_D5, PORT_SIGN_D5, NET_ARRIVE_D5, ARM, ARM_RY } from './desert1812/harbour.js';
import { buildD5, d5Ground, d5Clear, d5SaneSpot } from './desertd5.js';   // (DESERT-1812 D5: the harbour and the breakwater on the original's spots; ?desert1812=old: none)
import { buildDesertCam2112 } from './desertcam2112.js';   // (DESERTCAM-2112: the follow camera's local hints, camera only; ?desertcam2112=old: none)
import { dt2Ground, dt2VisY, dt2Splat, dt2Color, dt2Clear, dt2SaneSpot } from './deserttown2.js';   // (DESERTTOWN2-2112: LBA2's lanes, lawns and apron round the harbour and in the town's south half; ?deserttown2=old)
import { ROPE_STOP, ROPE_KEEP, ropeSpot, FIX2312, ridgeRock, LANE_SLAB, laneVisY, laneGround, DIG_WALL, digWallOut, digWallSpot } from './desertfix2312.js';   // (DESERTFIX-2312; ?desertfix2312=old)
import { buildTown2, dt2H } from './deserttown2build.js';
import { rimGround, rimSplat, rimColor, rimClear, rimSaneSpot } from './desertrim2112.js';   // (DESERTRIM-2112: the north-west plain's rock ring and earth; ?desertrim2112=old)
import { bitsGround, bitsSaneSpot } from './desertbits2112.js';   // (DESERTBITS-2112: the bell deck, the lamp, the School's coffins; ?desertbits2112=old)
import { buildRim } from './desertrim2112build.js';
import { POUR2412, pumpPour } from './fix2412.js';   // (POUR-2412: the pump's stream from the moment it runs; ?pour2412=old)
import { greenMat, greenLeafMat, greenTint, greenPlain } from './green2612.js';   // (TEX-2612: the palms' bark and leaves; ?tex2612=old)
import { blendPalm, blendFar, BLEND, BLEND_KIT } from './desertblend2212.js';   // (DESERTBLEND-2212: rocks and palms from Blender; ?desertblend2212=old)
import { hacGround, hacVisY, hacSplat, hacColor, hacClear, hacSaneSpot } from './deserthac2112.js';   // (DESERTHAC-2112: the Hacienda's apron, courtyard and arched windows; ?deserthac2112=old)
import { buildHac } from './deserthac2112build.js';
import { aoGround } from './desertaoground.js';   // (DESERTAO-2212)
import { hfGround } from './desertflat.js';   // (HARBOURFLAT-2012: the harbour's sand and every paved area level, each one plane or one straight ramp; ?harbourflat=old: as before)
import { KB2412, kbGround, kbRock, kbSand, kbClear, kbBare } from './keshbeach2412.js';   // (KESHBEACH-2412: the beach before the bar and the ridge south of it as the original's; ?keshbeach=old)
import { buildKeshBeach } from './keshbeach2412build.js';
import { FINISH2112, QUAY2112, quayGround, quayNoWarm } from './finish2112.js';   // (FINISH-2112: the quay street's east end, level paving and a flight to the arch; ?finish2112=old)
import { buildFinishDesert } from './finish2112desert.js';
import { COUNTERWEST, BROSK_COUNTER, VILLAGE, KESH_KEEP, STALL, HOUSES, COOL_KEEP, BOARD_KEEP, STREET, KESH_SPOTS, CAFE_AT, WASH_AT, KESH_D2 as KD2, KESH_PLAZA, KESH_BLOCK, KESH_PAVED, KESH_EARTH, KESH_COURT, HOUSES_OLD, COOL_Y } from './desert1812/kesh.js';   // (DESERT-1812 D2: the town on the original's block; ?desert1812=old as before)
import { OASIS, PUMP, PUMP_JAM, PIPE_J, GEAR_S, GEAR_Y, PUMP_TANK, OASIS_KEEP, PUMP_KEEP, PIPE_OUT, OASIS_D1 as OD1, POOL_COL, POOL_BANK, POOL_PALMS, PUMP_PAD_Y, POOL_CUT, S36, OLD_POOL, OLD_PUMP, TORCH_GATE, poolSd, poolSdX, poolOut, poolRim } from './desert1812/oasis.js';
import { buildOasisD1, poolGeometry, s36DoorSpots } from './desert1812/oasisd1.js';
import { houseBody2212, baldino2212 } from './deserthouses2212.js';   // (DESERTHOUSES-2212: a village house's body from its own model; ?deserthouses2212=old)
import { buildKeshD2 } from './desert1812/keshd2.js';   // (DESERT-1812 D2: Kesh's lamps, lattice and the wire, the kit's)   // (DESERT-1812 D1: the oasis on the south shore, the granite house S36; ?desert1812=old as before)
import { buildParkD6, parkClearD6, parkSplatD6 } from './desert1812/parkd6.js';   // (DESERT-1812 D6: Temple-Park's balustrade, beds, tree, stall and billboard on the original's spots; ?desert1812=old as before)
import { POST, POST_PARTS, CAMP, CAMP_Y, CAMP_KEEP, EXTRA_SPOTS, DIG, DIG_KEEP, RUINS, RUINS_Y, RUINS_KEEP, D3, OLD_POST } from './desert1812/extras.js';   // (DESERT-1812 D3: the post on the free sand east of the rock, the camp trimmed; ?desert1812=old)
import { SPELLSUNIQUE, nestCrust } from './spellsunique.js';   // (SPELLS-UNIQUE-2112: the discs on their pillars' fronts; the shelled mites' nest on the last ramp; ?spellsunique=old)
import { SPELLS613 } from './spells613.js';
import { GLIDER, GLIDER_Y, GLIDER_KEEP } from './desert1812/glider.js';
import { TRACKS, YACHT, YACHT_ENDS } from './desert1812/paths.js';
import { VALLEY, SCHOOL_YARD, DORM, CRATER_CUT } from './desert1812/crater.js';
// (DESERTFIX-2012: the crossing over the rock ridge west of the cemetery, eased as VALLEY is)
const KESH_PASS = { x0: -38.5, x1: -28.5, z0: -20.0, z1: -13.0, k: 1.0, soft: 1.5 };
import { buildD4, d4Clear, d4SaneSpot } from './desertd4.js';   // (DESERT-1812 D4: the crater's kit pieces; ?desert1812=old: none)
import { CRATER1912, craterStrip, craterSurf, craterClear, crater1912SaneSpot } from './crater1912.js';   // (CRATER-1912: the crater as the original's; ?crater1912=old)
import { CELL as FC, I0 as FI0, J0 as FJ0, NI as FNI, NJ as FNJ, UNIT as FU, WINDOW as FWIN, HEIGHTS as FHEIGHTS } from './desert1812/craterfine.js';   // (CRATER-1912: the original's every height over the crater)
import { SOLID2612 } from './solid2612.js';
import { W167T, VENT167, hall167, hallDrift167, MASK167_ROCKS } from './world167t.js';   // (WORLD-167t: the condenser hall's door and vents, the saguaros' arms; ?world167=old)
import { E202, esmerGround, esmerClear, esmerTrack, buildEsmerPlaces } from './esmer202.js';   // (ESMERBASE-202, the default, ?esmer202=old turns it off: the mesa's climb, the top, the base's two ways in)
// (no scatter on BU-70's places, nor on ESMERBASE-202's: each filtered after the draws, so the rest keep their places)
const placeClear = (x, z, r = 0) => (CRATER1912 && craterClear(x, z, origH(x, z), r)) || bu70Clear(x, z, r) || esmerClear(x, z, r) || dp1Clear(x, z, r) || dp4Clear(x, z, r) || d1812Clear(x, z, r) || d4Clear(x, z, r) || d5Clear(x, z, r) || (OD1 && oasisClear(x, z, r)) || (KD2 && keshClearD2(x, z, r)) || parkClearD6(x, z, r) || dt2Clear(x, z, r) || pathClear(x, z, r) || rimClear(x, z, r) || hacClear(x, z, r) || greenClear(x, z, r) || kbClear(x, z, r);
// (DESERT-1812 D2: nothing scattered on the town's block, its paving, lane and terrace, nor round Safi's family's house
//  by the oasis: filtered after the draws, as D1's, so everything else on the island keeps its place)
const inRectD2 = (R, x, z, m = 0) => x > R.x0 - m && x < R.x1 + m && z > R.z0 - m && z < R.z1 + m;
function keshClearD2(x, z, r = 0) { return inRectD2(KESH_BLOCK, x, z, r) || Math.hypot(x - HOUSES[3].x, z - HOUSES[3].z) < 5.5 + r; }
import {
  tm, pm, ctex, cached, bbox, boxUV, cyl, lathe, tube, Batch, member, rod, mesh, instances, cullInstances, lodInstances, LodBatch, emblemMaterial, emq, mergeGeos, BATCH, brassM,
} from './kit.js';
import { parapetWalls } from '../engine/sweep318.js';   // (SWEEP-318: a parapet's corners)
import { geo613, mat613, geo142b, piece142Slot } from './props613.js';
import { N142B } from './nature142.js';   // (NATURE-142 part 2: ?nature142b=old)   // (PROPS-613: ORDER-130's cacti and the dig's buckets; ?props130=old: the code-built ones. NATURE-142 part 2: geo142b, the shrubs and palms)
import { KEY141 } from './vehicles141.js';   // (VEHICLES-141: the project ferry at the pier; ?vehicles141=old: the code-built one)
import { DORANBOAT2112 } from './desertown2112.js';   // (DORANBOAT-2112: the moored ferry the one model; ?doranboat2112=old)
import { mooredFerry2112 } from './ferry2112.js';

export const DESERT = { x: 3400, z: 0 };
const SIZE = 300, SEGS = 300;   // (the original's island reaches 141 m from our centre; 1 m points, as before, on whole metres: the dig's walls and discs sample as they did)
const BASE = 5.0;
// HEDGE-2312 (the owner, 23.12, row 448): the violet crystal hedge round the dig's second terrace thinned to under half,
// and the old FERRY TICKETS board off Bashir's house (Ines sells them at the harbour office). `?hedge2312=old`, `?ticketboard=old`
const HEDGE2312 = typeof location === 'undefined' || !/[?&]hedge2312=old\b/.test(location.search);
const TICKETBOARD_OLD = typeof location !== 'undefined' && /[?&]ticketboard=old\b/.test(location.search);
// DIGGATE-2112 (the owner, 21.12: "you could pass before I put in the code"): the dig's rim rope closes round to the gate (the dig, below); ?diggate2112=old: as before
const DIGGATE2112 = typeof location === 'undefined' || !/[?&]diggate2112=old\b/.test(location.search);
const SEA_Y = -0.2;

// ================================================================== layout (local coordinates)
// (DESERT-1812 D0: DOCK is desert1812/harbour.js's)
// (LAZY-REGIONS: where the ferry lands, known before the island is built: travel.js)
// (DESERT-1812 D5: on the original's inner quay, the basin's west arm; ?desert1812=old: the old pier's end)
export const DESERT_DOCK = D5 ? { x: DESERT.x + LANDING.x, z: DESERT.z + LANDING.z, a: LANDING.a } : { x: DESERT.x + DOCK.x - 2, z: DESERT.z + DOCK.z, a: Math.PI / 2 };
// (DESERT-1812 D0: VILLAGE, STALL, HOUSES are desert1812/kesh.js's)
// (STALL-1212 and AWNING-1212, the owner's play 12.12: below, at the stall)
const STALL1212 = typeof location === 'undefined' || !/[?&]stall1212=old\b/.test(location.search);
const AWNING1212 = typeof location === 'undefined' || !/[?&]awning1212=old\b/.test(location.search);
// (AWNING-HEAD-2212: at Kesh's stall the fade watches the head and the chest of whoever talks (awningfade.js `head`), not
//  1.5 m over his feet: Brosk's head is at 2.0 m, and the canvas turned solid over it while the camera went round to the
//  two of them. This canvas only. ?awninghead2212=old: 1.5 m)
const AWNINGHEAD2212 = typeof location === 'undefined' || !/[?&]awninghead2212=old\b/.test(location.search);
// KP-1912 (the owner, 19.12, chapter 4: "the code panel is unclear, it stands crooked and strange; it should be somewhere
// more prominent"): the dig gate's keypad post stood on the ground of the barrier's middle, not its own (on the rim's
// slope: sunk on one side, floating on the other), and its panel was a hand's width, at the hip. Now the post stands on
// its own ground, the panel is a big framed one at eye height (the rim rope's yellow round it, keys a finger wide, the 1-4-7
// column worn bright), and the lamp sits on a hood over it. Same batch and materials (no new draw call but the lamp's, as
// before). `?kp1912=old`: as before.
const KP1912 = typeof location === 'undefined' || !/[?&]kp1912=old\b/.test(location.search);
// AWNING-1212: the canvas `aw` faded to a quarter while it stands between the play camera and Twinsen's chest or head, or
// in a talk the speaker's head (the line's own length: a canvas behind him never fades); back up as soon as it doesn't.
// (STALL-SPREAD, row 355: the code is awningfade.js's now, shared with the other stalls; here exactly as before)
const awningFade = (aw, updaters, head = false) => awningFadeShared(aw, updaters, { room: 'desert', shoulders: DBRK, head });
// how far (x, z) is outside Baldino's house (negative inside)
function baldinoOut(x, z) {
  const B = BALDINO, c = Math.cos(B.ry), s = Math.sin(B.ry), dx = x - B.x, dz = z - B.z, lx = Math.abs(c * dx - s * dz) - B.w / 2, lz = Math.abs(s * dx + c * dz) - B.w / 2;
  return lx > 0 || lz > 0 ? Math.hypot(Math.max(lx, 0), Math.max(lz, 0)) : Math.max(lx, lz);
}
// (KESH-ORIG, MAP-ORIG: LBA2's Kesh has paved grey streets and a paved plaza, and a paved strip along the quay: the
//  plaza's core and the street west to the quay (the first track's stretch), 0..1)
function keshPave(x, z, m = 0) {   // (m: the paving grown by m metres, PATHS-140B: the shore's rock kept that far off it)
  if (KD2) {   // (DESERT-1812 D2: the original's paved plaza (its sand court left sand) and the quay street from the pier)
    let p = 0;
    for (const R of KESH_PAVED) p = Math.max(p, 1 - smoothstep(-0.6, 0.4, Math.max(R.x0 - m - x, x - R.x1 - m, R.z0 - m - z, z - R.z1 - m)));
    if (p > 0) p *= smoothstep(-0.5, 0.5, Math.max(KESH_COURT.x0 - x, x - KESH_COURT.x1, KESH_COURT.z0 - z, z - KESH_COURT.z1));
    if (!KB2412 && x > STREET.ax - m && x < (FINISH2112 ? QUAY2112.x0 : STREET.bx + 1)) { const ax = STREET.ax, az = STREET.az, bx = STREET.bx, bz = STREET.bz, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2))); p = Math.max(p, smoothstep(2.8 + m, 1.8 + m, Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)))); }
    return p;
  }
  const core = smoothstep(VILLAGE.r - 3 + m, VILLAGE.r - 7 + m, Math.hypot(x - VILLAGE.x, z - VILLAGE.z));
  let street = 0;
  if (x > STREET.ax - m && x < STREET.bx + 4) { const ax = STREET.ax, az = STREET.az, bx = STREET.bx, bz = STREET.bz, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2))); street = smoothstep(2.8 + m, 1.8 + m, Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az))); }
  return Math.max(core, street);
}
// (HARBOURFLAT-2012: how much the ground is paved here, as the terrain's splat draws it (splatFn's w[4]): the School's and
//  the harbour's paving, Kesh's, the post's pad; desertflat.js levels each paved area and the harbour's sand)
export const paveW = (x, z) => inPost(x, z) ? 1 : Math.max(pavedAt(x, z), keshPave(x, z));
// (DESERT-1812 D0: OASIS, PUMP and the pump's numbers are desert1812/oasis.js's; POST (its pad a metre over the
//  original's low ground, WORLD-80 step 3), DIG, CAMP, RUINS desert1812/extras.js's; GLIDER desert1812/glider.js's)
// (WORLD-80 step 3: the three invented mesas are gone — the original's ground stands there; the list stays so the
//  rubble's random draws below fall as they did)
const MESAS = [
  { x: -6, z: -70, rx: 24, rz: 13, h: 15, gone: true },
  { x: 38, z: 72, rx: 17, rz: 11, h: 13, gone: true },
  { x: 86, z: -26, rx: 9, rz: 15, h: 12, gone: true },
  { x: -70, z: 52, rx: 13, rz: 9, h: 11, gone: true },
  { x: 92, z: 46, rx: 7, rz: 7, h: 9, gone: true },
];
// (DESERT-1812 D0: TRACKS are desert1812/paths.js's)
// (DESERT-1812 D0: HOUSES are desert1812/kesh.js's)

const rr = rng(4141);
const angDiff = (a, b) => Math.abs(((a - b + Math.PI * 3) % (Math.PI * 2)) - Math.PI);

// ================================================================== the original's island (WORLD-SHAPE)
// The coast and the high ground follow the original LBA2 Desert Island (desert-layout.js: its height grid as numbers,
// 219 × 274 m), turned into our frame so every place of ours stands inland: ours = R(deg) · original + t. The turn and
// shift were searched over (every 5°, 2 m) for the largest margin between our places and the original's coast. Its
// inlets, the north lagoon, the round hill and the long south-east arm are the original's; our dunes, flats, tracks,
// the dig and the mesas by the camp and the School of Magic are ours, on top.
export const DESERT_FIT = { deg: 275, tx: -4, tz: -40 };
const FIT_C = Math.cos(DESERT_FIT.deg * Math.PI / 180), FIT_S = Math.sin(DESERT_FIT.deg * Math.PI / 180);
let OG = null;
// the original's height (m) under our (x, z); 0 is its sea
function origH(x, z) {
  OG ??= Uint8Array.from(atob(OHEIGHTS), (c) => c.charCodeAt(0));
  const qx = x - DESERT_FIT.tx, qz = z - DESERT_FIT.tz;
  const gx = (FIT_C * qx + FIT_S * qz + OW / 2) / OC, gz = (-FIT_S * qx + FIT_C * qz + OD / 2) / OC;
  if (gx < 0 || gz < 0 || gx >= ONX - 1 || gz >= ONZ - 1) return 0;
  const i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j, o = j * ONX + i;
  const h = ((OG[o] * (1 - fx) + OG[o + 1] * fx) * (1 - fz) + (OG[o + ONX] * (1 - fx) + OG[o + ONX + 1] * fx) * fz) * OU;
  return CRATER1912 ? origFine(x, z, qx, qz, h) : h;
}
// CRATER-1912: over the cemetery crater's window the original's every point (desert1812/craterfine.js, ≈ 0.86 m; the grid
// above is every 2nd, ≈ 1.71 m, which blurred its sheer walls into slopes and its narrow gaps shut), blended into the
// grid above over the window's outer 3 m
let FG = null;
function origFine(x, z, qx, qz, h) {
  const e = Math.min(x - FWIN.x0, FWIN.x1 - x, z - FWIN.z0, FWIN.z1 - z);
  if (e <= 0) return h;
  FG ??= Uint8Array.from(atob(FHEIGHTS), (c) => c.charCodeAt(0));
  const gx = (FIT_C * qx + FIT_S * qz + OW / 2) / FC - FI0, gz = (-FIT_S * qx + FIT_C * qz + OD / 2) / FC - FJ0;
  if (gx < 0 || gz < 0 || gx >= FNI - 1 || gz >= FNJ - 1) return h;
  const i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j, o = j * FNI + i;
  const f = ((FG[o] * (1 - fx) + FG[o + 1] * fx) * (1 - fz) + (FG[o + FNI] * (1 - fx) + FG[o + FNI + 1] * fx) * fz) * FU;
  return h + (f - h) * smoothstep(0, 3, e);
}
// our places (WORLD-80 step 3): [x, z, r, level] — each stays flat at its own level within r and blends into the
// original's ground over RELIEF_GAP m beyond it; the land mask keeps land at least r round it (the coast gives way
// where the original's is closer). Kesh, the oasis, the pump, Hesk's board, the pier road and the dig stay on our old
// 5 m plain; the camp, the glider field and the condenser hall stand at the original's ground there. (The School of
// Magic's mesa at (−70, 52) is gone: the School stands at the original's place, desertold.js.) The tracks and the
// yacht's routes are no longer keeps: they follow the original's ground, smoothed (origGround).
// (DESERT-1812 D0: CAMP_Y, RUINS_Y, GLIDER_Y and each keep [x, z, r] are their district's, desert1812/*.js)
// (DESERT-1812 D2: no keep for Kesh: the town stands on the original's ground; the cool room's small one at the beach's
//  level; the pier road at 2.6 m, 2.4 m lower, down to the beach)
const KEEP = [...(KESH_KEEP ? [[...KESH_KEEP, BASE]] : []), [...COOL_KEEP, COOL_Y ?? BASE], ...(OASIS_KEEP ? [[...OASIS_KEEP, BASE], [...PUMP_KEEP, BASE]] : []), [...DIG_KEEP, BASE], [...CAMP_KEEP, CAMP_Y],   // (DESERT-1812 D1: no keep for the oasis or the pump)
  [...RUINS_KEEP, RUINS_Y], [...GLIDER_KEEP, GLIDER_Y], [...BOARD_KEEP, BASE], [...PIER_KEEP, KD2 ? 2.6 : BASE]];
const RELIEF_GAP = 6;
// (D3: POST.margin: the compact post's pad holds its level 1 m past the fence, not 8: the rocks round it keep their ground)
const PM = POST.margin ?? 8;
const postDist = (x, z) => Math.max(POST.x0 - PM - x, x - POST.x1 - PM, POST.z0 - PM - z, z - POST.z1 - PM);
function keepDist(x, z) {   // metres outside the nearest keep (negative inside)
  let d = postDist(x, z);
  for (const [kx, kz, r] of KEEP) d = Math.min(d, Math.hypot(x - kx, z - kz) - r);
  return d;
}
// how much of our ground shows at (x, z) (1 inside a keep, 0 beyond the gap) and at which level (the keeps' levels,
// weighted by how near each is)
function keepMix(x, z) {
  let w = 1, sw = 0, sl = 0;
  const take = (d, level) => { const k = 1 - smoothstep(0, RELIEF_GAP, d); if (k <= 0) return; w *= 1 - k; sw += k; sl += k * level; };
  take(postDist(x, z), POST.y);
  for (const [kx, kz, r, level] of KEEP) take(Math.hypot(x - kx, z - kz) - r, level);
  return [1 - w, sw ? sl / sw : BASE];
}
// signed distance to the coast (m, + inland) on a 1 m grid over the patch, from the original's land plus our keeps
const CD_STEP = 1, CD_N = SIZE / CD_STEP + 1;
let CD = null, KD = null;
let CDE = null, OS = null, EH = null, ES = null, CDP = null;   // (EDGES-168: buildCoast below; CDP, DESERTPOOLS-2112: the coast with the basins the island shuts in dry)
function buildCoast() {
  const n = CD_N, h0 = SIZE / 2, land = new Uint8Array(n * n);
  KD = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = -h0 + i * CD_STEP, z = -h0 + j * CD_STEP, k = j * n + i;
    KD[k] = keepDist(x, z);
    land[k] = origH(x, z) > 0.05 || KD[k] < 0 ? 1 : 0;
  }
  // two chamfer passes (distance to the other kind), for the land and for the sea
  const dist = (want) => {
    const d = new Float32Array(n * n), BIG = 1e6, a = CD_STEP, b = CD_STEP * Math.SQRT2;
    for (let k = 0; k < n * n; k++) d[k] = land[k] === want ? BIG : 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const k = j * n + i; if (!d[k]) continue;
      let v = d[k];
      if (i > 0) v = Math.min(v, d[k - 1] + a);
      if (j > 0) { v = Math.min(v, d[k - n] + a); if (i > 0) v = Math.min(v, d[k - n - 1] + b); if (i < n - 1) v = Math.min(v, d[k - n + 1] + b); }
      d[k] = v;
    }
    for (let j = n - 1; j >= 0; j--) for (let i = n - 1; i >= 0; i--) {
      const k = j * n + i; if (!d[k]) continue;
      let v = d[k];
      if (i < n - 1) v = Math.min(v, d[k + 1] + a);
      if (j < n - 1) { v = Math.min(v, d[k + n] + a); if (i < n - 1) v = Math.min(v, d[k + n + 1] + b); if (i > 0) v = Math.min(v, d[k + n - 1] + b); }
      d[k] = v;
    }
    return d;
  };
  const din = dist(1), dout = dist(0);
  CD = new Float32Array(n * n);
  for (let k = 0; k < n * n; k++) CD[k] = land[k] ? din[k] - CD_STEP / 2 : -(dout[k] - CD_STEP / 2);
  // EDGES-168: the original's coast drawn smooth: its land/sea mask blurred (σ 1.5 m) and cut at half, which rounds the
  // 1.71 m grid's stair steps off and keeps every inlet, pool and point wider than ~2 m; only away from our places,
  // tracks, the pier, the cove and the rill (ES: the share, itself smoothed). The ground's own coast (CDE) follows it
  const dry = POOLS2112 ? dryBasins(land, n) : null;
  if (EDGES168) {
    const I = new Float32Array(n * n), W = new Float32Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, x = -h0 + i * CD_STEP, z = -h0 + j * CD_STEP; I[k] = land[k]; W[k] = coastSmoothW(x, z, KD[k], CD[k]); }
    const B = blurGrid(I, n, 1.5 / CD_STEP); ES = blurGrid(W, n, 1.5 / CD_STEP);
    for (let k = 0; k < n * n; k++) land[k] = KD[k] < 0 || I[k] + (B[k] - I[k]) * ES[k] > 0.5 ? 1 : 0;
    const di = dist(1), dd = dist(0);
    CDE = new Float32Array(n * n);
    for (let k = 0; k < n * n; k++) CDE[k] = land[k] ? di[k] - CD_STEP / 2 : -(dd[k] - CD_STEP / 2);
    if (POOLS2112) { const own = land.slice(); withBasins(land, dry, n); const pi = dist(1), pd = dist(0); CDP = pi.map((v, k) => (land[k] ? v - CD_STEP / 2 : CD_STEP / 2 - pd[k])); land.set(own); }
    // and the original's low banks along it (under ~3 m: sand, not the rock), their stair-stepped edges, smoothed
    // (σ 1.6 m) within ~6 m of that coast
    const H0 = new Float32Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, x = -h0 + i * CD_STEP, z = -h0 + j * CD_STEP; H0[k] = origH(x, z); W[k] = coastSmoothW(x, z, KD[k], CDE[k]) * (1 - smoothstep(4, 7, CDE[k])) * (1 - smoothstep(2, 3.5, H0[k])); }
    OS = blurGrid(H0, n, 1.6 / CD_STEP); EH = blurGrid(W, n, 1.5 / CD_STEP);
  }
}
// (EDGES-168: where the coast is smoothed: the original's own shores only; the cove and the rill as desertold.js's COVE
//  (116.4, −122) and RILL (−63.7, −74.3) have them)
function coastSmoothW(x, z, kd, cd) {
  return smoothstep(RELIEF_GAP + 3, RELIEF_GAP + 9, kd) * (1 - smoothstep(7, 11, Math.abs(cd))) * smoothstep(6, 10, trackDist(x, z))
    * smoothstep(30, 40, Math.hypot(x - DOCK.x, z - DOCK.z)) * smoothstep(16, 24, Math.hypot(x - 116.4, z + 122)) * smoothstep(10, 16, Math.hypot(x + 63.7, z + 74.3));
}
const gridE = (F, x, z) => {   // (bilinear on the coast's 1 m grid; off it: null)
  const gx = (x + SIZE / 2) / CD_STEP, gz = (z + SIZE / 2) / CD_STEP;
  if (gx < 0 || gz < 0 || gx >= CD_N - 1 || gz >= CD_N - 1) return null;
  const i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j, o = j * CD_N + i;
  return (F[o] * (1 - fx) + F[o + 1] * fx) * (1 - fz) + (F[o + CD_N] * (1 - fx) + F[o + CD_N + 1] * fx) * fz;
};
// the original's height, its banks by the coast smoothed as above (EDGES-168; else origH)
function origHE(x, z) {
  const O = origH(x, z); if (!EDGES168) return O;
  if (!CD) buildCoast();
  const w = gridE(EH, x, z); if (!(w > 0.001)) return O;
  return O + (gridE(OS, x, z) - O) * w;
}
// the ground's coast (EDGES-168: the smoothed one; coastDist, which the dressing reads, stays the original's)
function coastDistG(x, z) {
  if (!EDGES168) return coastDist(x, z);
  if (!CD) buildCoast();
  const v = gridE(CDE, x, z);
  return (v == null ? -40 : v) + Math.sin(x * 0.21 + z * 0.13) * Math.sin(z * 0.17 - x * 0.09) * 0.4;
}
function gridAt(kd, x, z, out) {
  if (!CD) buildCoast();
  const F = kd ? KD : CD;
  const gx = (x + SIZE / 2) / CD_STEP, gz = (z + SIZE / 2) / CD_STEP;
  if (gx < 0 || gz < 0 || gx >= CD_N - 1 || gz >= CD_N - 1) return out;
  const i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j, o = j * CD_N + i;
  return (F[o] * (1 - fx) + F[o + 1] * fx) * (1 - fz) + (F[o + CD_N] * (1 - fx) + F[o + CD_N + 1] * fx) * fz;
}
// distance inland from the shore (negative at sea), with a small wobble so the coast reads as sand and rock (WORLD-80
// step 3: 0.4 m, so the original's beach stays where its numbers put it)
export function coastDist(x, z) {
  return gridAt(false, x, z, -40) + Math.sin(x * 0.21 + z * 0.13) * Math.sin(z * 0.17 - x * 0.09) * 0.4;
}
// keepDist read from the same 2 m grid (the ground asks it twice per point)
const keepNear = (x, z) => gridAt(true, x, z, 99);
// (DESERT-1812 D1: the School's path from the plaza bends east of the granite house S36, past its door's corner, down the
//  original's low lane by the ridge; the scatter's draws still test the old line (trackDist(x, z, TRACKS)), so every rock, shrub and
//  cactus after them keeps its place, and the new line's are cleared after the draws: oasisClear)
const TRACK4_D1 = [[-46, -2], [-39.8, -10], [-39.6, -20], [-44.5, -27], [-45, -46], [-49, -58], [-49.5, -66.3], [-60, -67.3]];
const TRACKS_NOW = OD1 ? [...TRACKS.slice(0, 4), TRACK4_D1, ...TRACKS.slice(5)] : TRACKS;
export function trackDist(x, z, list = TRACKS_NOW) {   // (the sand tracks; also containers.js keeps off them)
  let d = 1e9;
  for (const p of list) for (let i = 0; i < p.length - 1; i++) d = Math.min(d, distToSegment(x, z, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]));
  return d;
}
// the tracks whose ground is smoothed (origGround): the old ones over the ridge; the School's path keeps the original's
// terraces (its rim walk and land bridge are narrow steps a smoothing would flatten)
const SMOOTH_TRACKS = TRACKS.slice(0, 4);
const inPost = (x, z, pad = 0) => x > POST.x0 - pad && x < POST.x1 + pad && z > POST.z0 - pad && z < POST.z1 + pad;

// --- dig terraces: rings 16→12→8→4 m, each 1.6 m lower; one ramp per ring boundary at its own angle
const DIG_RAMPS = [0.35, 2.55, 4.6];
function digHeight(x, z) {
  const dx = x - DIG.x, dz = z - DIG.z, r = Math.hypot(dx, dz), a = Math.atan2(dz, dx);
  if (r > DIG.r + 2) return null;
  const level = (k) => BASE - 1.6 * k;
  let h = BASE;
  for (let k = 0; k < 3; k++) {
    const rk = DIG.r - 4 * k;          // the wall of terrace k → k+1
    const da = Math.abs(((a - DIG_RAMPS[k] + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    const ramp = da < 0.32;
    const w = ramp ? 3.6 : 1.3;        // a long ramp, or a steep shored wall
    const t = smoothstep(rk + w / 2, rk - w / 2, r);
    h = h + (level(k + 1) - level(k)) * (ramp ? Math.min(1, Math.max(0, (rk + w / 2 - r) / w)) : t);
  }
  return h;
}

// the original's ground under (x, z), smoothed along our tracks and the yacht's routes (its terraces are steps of a
// metre or two: a sand track climbs them as a slope, not a kerb); only land is averaged, so a terrace by the water
// keeps its edge
function origGround(x, z) {
  const O = origHE(x, z), td = Math.min(trackDist(x, z, SMOOTH_TRACKS), routeDist(x, z));
  if (td > 6 || O <= 0.05) return O;
  let s = 0, n = 0;
  for (const dx of [-3, 0, 3]) for (const dz of [-3, 0, 3]) { const v = origH(x + dx, z + dz); if (v > 0.05) { s += v; n++; } }
  return O + ((n ? s / n : O) - O) * smoothstep(6, 2.5, td);
}

// DESERT-1812 D1: where our pool and pump stood, the original's ground again (blended over 5 m into Kesh's 5 m plain,
// and not at house 4: its walls and its door's front keep the plain, kesh.js HOUSES[4]); the granite house S36's floor
// at the original's 1.85 m (the plaza north to z −6.5 kept too: it is the town's, D2's); on the south shore the pump's pad at the original's level and the pool's hollow (under
// the water only, POOL_CUT at most). The original's own ground is origGround's
const H4 = HOUSES[4];
function s36Out(x, z) {   // metres outside S36's walls (the kit's bounds: ±4.17 along its length, −2.57…2.75 across)
  const dx = x - S36.x, dz = z - S36.z, cs = Math.cos(S36.ry), sn = Math.sin(S36.ry), u = dx * cs - dz * sn, v = dx * sn + dz * cs;
  return Math.max(Math.abs(u) - 4.17, v - 2.75, -2.57 - v);
}
function keshHold(x, z) {   // 0 at house 4 and before its door and on the plaza, 1 clear of them
  if (KD2) return 1;   // (DESERT-1812 D2: no plaza nor house 4 there now: the original's ground everywhere round S36)
  const dx = x - H4.x, dz = z - H4.z, cs = Math.cos(H4.ry), sn = Math.sin(H4.ry), u = dx * cs - dz * sn, v = dx * sn + dz * cs;
  const wall = Math.max(Math.abs(u) - H4.w / 2, Math.abs(v) - H4.d / 2), door = Math.hypot(u - 0.6, v - 3.3);
  const plaza = smoothstep(-9.5, -6.5, z) * smoothstep(-32, -35, x);   // (and Kesh's plaza north to z −6.5: Sani's pebble stone, his mark)
  // (and the plaza's flat west of S36, to its rim: the bowls' pitch at Port Ludo's mark sank 6–9 cm into a dip there)
  const west = smoothstep(19, 17, Math.hypot(x - VILLAGE.x, z - VILLAGE.z)) * smoothstep(-48.5, -50.5, x);
  return Math.min(smoothstep(1.0, 3.5, wall), smoothstep(2.0, 4.0, door), 1 - plaza, 1 - west);
}
function d1Ground(x, z, h) {
  let w = Math.max(smoothstep(OLD_POOL.r + 5, OLD_POOL.r, Math.hypot(x - OLD_POOL.x, z - OLD_POOL.z)), smoothstep(OLD_PUMP.r + 4, OLD_PUMP.r, Math.hypot(x - OLD_PUMP.x, z - OLD_PUMP.z)));
  const hb = s36Out(x, z);
  w = Math.max(w, smoothstep(5, 1.2, hb));
  if (w > 0) { w *= keshHold(x, z); if (w > 0) h += (origGround(x, z) - h) * w; }
  const f = smoothstep(0.6, 0.1, hb);   // (the floor under the walls only: round it the original's ground, its door's lane 1.7–1.9)
  if (f > 0) h += (S36.y - h) * f;
  const pd = Math.min(distToSegment(x, z, PUMP.x, PUMP.z, PUMP_TANK.x, PUMP_TANK.z), Math.hypot(x - PUMP.x - 2.45, z - PUMP.z - 0.5) + 1.0);   // (the drive's pad a metre smaller: the original falls away east of the pump)
  const pw = smoothstep(4.2, 2.4, pd);
  if (pw > 0) h += (PUMP_PAD_Y - h) * pw;
  const sd = poolSd(x, z);
  if (sd < 0.8) h -= POOL_CUT * smoothstep(0.8, -1.5, sd);
  return h;
}
// (DESERT-1812 D1: no scatter on the oasis's new places: the pool and 2 m of its bank, the pump's pad and pipe, the torch
//  posts, the granite house S36 and its door's way, the School's path's new line; filtered after the draws)
function oasisClear(x, z, r = 0) {
  if (poolSd(x, z) < 2 + r) return true;
  if (distToSegment(x, z, PUMP.x, PUMP.z, PUMP_TANK.x, PUMP_TANK.z) < 4 + r || Math.hypot(x - PUMP.x - 2.45, z - PUMP.z - 0.5) < 2 + r) return true;
  if (distToSegment(x, z, PUMP_TANK.x, PUMP_TANK.z, PIPE_OUT.x, PIPE_OUT.z) < 1.2 + r) return true;
  if (Math.abs(x - TORCH_GATE.x) < 2.5 + r && Math.abs(z - TORCH_GATE.z) < 1.5 + r) return true;
  const dx = x - S36.x, dz = z - S36.z, cs = Math.cos(S36.ry), sn = Math.sin(S36.ry), u = dx * cs - dz * sn, v = dx * sn + dz * cs;
  if (Math.abs(u) < 5.7 + r && v > -4.1 - r && v < 5.3 + r) return true;
  return trackDist(x, z, [TRACK4_D1.slice(0, 5)]) < 2.5 + r;
}

// (DESERT-1812 D1: the oasis's new places for the island's dressers, containers.js regionKeep: the pool and 3 m round it,
//  the pump, the torch posts, S36 and its door's way, the path's new line)
export function oasisKeep1812(x, z) { return OD1 && (poolSd(x, z) < 3 || Math.hypot(x - PUMP.x, z - PUMP.z) < 6 || oasisClear(x, z, 0.5)); }

// (DESERT-BREAK: the School valley's sand held under a walkable slope, groundGrid; desert-local metres)
// (DESERT-1812 D0: VALLEY is desert1812/crater.js's)
const schoolSill = { y: null, busy: false };   // (the School's sill level, worked out once: heightFn at its door zone)
function heightFn(x, z) {
  // our places: the old plain with its dunes (long crests across the wind, from the west, with a cross ripple), flat
  // where people live and drive, each place at its own level (keepMix)
  const crest = Math.max(0, Math.sin(x * 0.085 + z * 0.045 + Math.sin(z * 0.035) * 1.2));
  const dunes = crest * crest * 2.0 + Math.sin(x * 0.19 + z * 0.12) * 0.35 + Math.sin(x * 0.05 - z * 0.08) * 0.6;
  let flat = 0;
  if (!KD2) flat = Math.max(flat, smoothstep(VILLAGE.r + 8, VILLAGE.r, Math.hypot(x - VILLAGE.x, z - VILLAGE.z)));
  flat = Math.max(flat, smoothstep(5, 2, trackDist(x, z)));
  { const pb = POST.blend ?? 6; flat = Math.max(flat, inPost(x, z, pb) ? 1 - smoothstep(0, pb, Math.max(POST.x0 - x, x - POST.x1, POST.z0 - z, z - POST.z1, 0)) : 0); }
  flat = Math.max(flat, smoothstep(DIG.r + 8, DIG.r + 2, Math.hypot(x - DIG.x, z - DIG.z)));
  flat = Math.max(flat, smoothstep(CAMP.flat?.[0] ?? 12, CAMP.flat?.[1] ?? 6, Math.hypot(x - CAMP.x, z - CAMP.z)));
  flat = Math.max(flat, smoothstep(10, 5, Math.hypot(x - RUINS.x, z - RUINS.z)));
  flat = Math.max(flat, smoothstep(13, 7, Math.hypot(x - GLIDER.x, z - GLIDER.z)));
  flat = Math.max(flat, keshFlat(x, z));
  const [kw, level] = keepMix(x, z);
  let ours = level + dunes * (1 - flat);
  // Kesh's sand (keshlife.js): the dune against the cool room, sand banked on the screens, a drift over the yacht's track
  ours += keshBank(x, z) + DRIFT_H * keshDrift(x, z);
  // the post sits on a levelled concrete pad
  if (inPost(x, z)) ours = POST.y;
  // the oasis basin
  const od = Math.hypot(x - OASIS.x, z - OASIS.z);
  if (!OD1 && od < OASIS.r + 5) ours -= 1.5 * smoothstep(OASIS.r + 5, OASIS.r - 2, od);   // (DESERT-1812 D1: the pool's hollow is d1Ground's)
  // a place of ours by the sea runs down to a beach (the original's own shores keep their heights, cliffs and all)
  const cd = coastDistG(x, z);   // (EDGES-168)
  if (kw > 0) ours = Math.min(ours, 0.35 + 0.6 * Math.max(0, cd));
  // everywhere else the ground is the original island's (WORLD-80 step 3): its terraces, its ridge, its low plain and
  // its beaches as its numbers have them; our places blend into it over RELIEF_GAP m
  let h = kw >= 1 ? ours : kw <= 0 ? origGround(x, z) : origGround(x, z) * (1 - kw) + ours * kw;
  if (OD1) h = d1Ground(x, z, h);   // (DESERT-1812 D1: the original's ground where our oasis stood, S36's floor, the new oasis's)
  const lift = E168B && kw < 1 ? Math.max(0, origHE(x, z) - origH(x, z)) * (1 - Math.max(0, kw)) : 0;   // (EDGES-168b: what the smoothed low banks added here)
  const dg = digHeight(x, z);
  if (dg != null) h = Math.min(h, dg);
  // the School's water channel at the mask's foot (desertold.js)
  const rl = rillAt(x, z);
  if (rl > 0) h = Math.min(h, -0.5 + 1.6 * (1 - rl));
  // Tali's court on the School's back terrace (desertold.js COURT, P83): its yard held level
  const ca = courtAt(x, z);
  if (ca > 0) h += (COURT.g - h) * ca;
  // the School's doorway (desertold.js SCHOOL_DOORWAY, P113's door-level rule): sand over the chin door's sill is cut
  // back to it (the sill: the valley floor at LBA2's door zone, where he stands to go in, as desertold.js sets it)
  const sw = schoolDoorwayAt(x, z);
  if (sw > 0 && !schoolSill.busy) {
    if (schoolSill.y == null) { schoolSill.busy = true; schoolSill.y = heightFn(SCHOOL_DOOR.x, SCHOOL_DOOR.z); schoolSill.busy = false; }
    if (h > schoolSill.y) h -= (h - schoolSill.y) * sw;
  }
  // near the pier the beach slopes gently down to the deck (DESERT-1812 D5: no pier: the original's sea and beach)
  const dd = D5 ? Infinity : Math.hypot(x - (DOCK.x + 8), (z - DOCK.z) * 0.8);
  if (dd < 22) h = h + (DOCK.deck + 0.2 + (h - DOCK.deck - 0.2) * smoothstep(4, 22, dd) - h) * (1 - smoothstep(16, 22, dd));
  h = dp1Height(x, z, h);   // (DESERT-POLISH-1: the harbour square and the cemetery held level, the sand under the School's steps)
  h = dp4Height(x, z, h);   // (DESERT-POLISH-4: the dune north of the cemetery eased down to its wall, never raised)
  // the sea: beyond the shore (the original's, or one of our places') the ground drops under the water at once and
  // the sea bed falls away, faster off a high shore
  const kn = keepNear(x, z), sl = 0.45 + 0.6 * smoothstep(6, 0, kn) + smoothstep(0, 8, kn) * 0.2 * Math.max(0, origH(x, z) - 2);
  let cut = 0;
  if (EDGES168 && cd > 0 && cd < 4) {   // (EDGES-168: a stair's notch the smooth coast fills: low sand, the beach's own;
    //  and a low beach runs down into the water over its last metres, so the waterline is the smooth coast's, not the
    //  1 m grid's teeth along a sudden drop; high banks keep theirs)
    const h0 = h;
    if (h < 0.3 && coastDist(x, z) < 0.5) h = Math.max(h, 0.05 + 0.25 * smoothstep(0, 2.5, cd));
    const w = (gridE(ES, x, z) || 0) * (1 - smoothstep(1.0, 2.0, h));
    if (w > 0) h += (Math.min(h, -0.4 + 0.45 * cd) - h) * w;
    cut = Math.max(0, h0 - h);
  }
  let out = cd < 0 ? Math.max(-3.2, Math.min(h, -0.4 + sl * cd)) : h;
  out = seaDeep(x, z, out, cd, SIZE / 2);   // (EDGES-168: the open sea deepens to the patch's edge)
  // (DESERTPOOLS-2112: a basin of water the island shuts in is the original's sand path: dry, level with the paths' dry
  //  parts; raised only, and by the open sea no higher than its beach)
  if (CDP && out < 0.05) { const cp = gridE(CDP, x, z); if (cp > gridE(CDE, x, z) + 0.01) out = Math.max(out, Math.min(0.05, -0.4 + 0.45 * cp)); }
  // the islet's cove floor, held just above the water (the original's door there stands at the waterline: desertold.js)
  const cv = coveAt(x, z);
  if (cv > 0 && !COVE2212) out = Math.max(out, 0.75 * cv);
  out = shoalGround(x, z, out);   // (WARDSHOAL-2212)
  out = coveGround(x, z, out);   // (DESERTCOVE-2212: the original's sea there; he wades (WADE-1912))
  // the pier's landward end steps onto sand at the deck's height: after the shore blend, which would otherwise
  // pull the ground there down to the sea floor (below the water line: a gap nobody can walk across)
  const ex = x - (DOCK.x + 17), w = D5 ? 0 : (1 - smoothstep(3, 12, Math.abs(z - DOCK.z))) * smoothstep(-2.5, -1.0, ex) * (1 - smoothstep(4, 8, ex));   // (DESERT-1812 D5: no pier)
  const floor = DOCK.deck - 0.1;
  const fin = out < floor ? out + (floor - out) * w : out;
  const fin2 = BU70 ? bu70Ground(x, z, fin) : fin;   // (BU-70: the pad's rise, the sand before the hall's front)
  const fin3 = E202 ? esmerGround(x, z, fin2) : fin2;   // (ESMERBASE-202: the climb, the pad's top; inside groundGrid's walk-back flood)
  const fin4 = p170Ground(x, z, fin3, heightFn);   // (PARK-170: the swept ramp up to Temple-Park's front, park170.js; ?park170=old as before)
  beachCut = cut; bankLift = lift;   // (EDGES-168b: after p170Ground, whose own heightFn calls would set them for their points)
  const h5 = d5Ground(x, z, d1812Ground(x, z, fin4)), hf = quayGround(x, z, bitsGround(x, z, rimGround(x, z, hacGround(x, z, dt2Ground(x, z, hfGround(x, z, h5))))));   // (HARBOURFLAT-2012, last of all: desertflat.js)
  if (hf !== h5) { beachCut = 0; bankLift = 0; }   // (HARBOURFLAT-2012: a levelled point keeps its level: groundGrid's EDGES-168b pass gives back no smoothing there)
  if (KB2412) { const k = kbGround(x, z, hf, origH, keshBank); if (k !== hf) { beachCut = 0; bankLift = 0; return k; } }   // (KESHBEACH-2412: the beach, the sand up to the lane's end, the ridge)
  return laneGround(x, z, hallGround(x, z, hf, heightFn));   // (DESERTPLAY-2112: the dormitory's course clear of the dune; ?desertplay2112=old-hall)   // (DESERT-1812 D5, last: the harbour's quay, ramp, water and the breakwater's bed, desertd5.js)   // (DESERT-1812 b: the temple's forecourt level, the hill cut under its terrace; ?desert1812=old as before)
}

const C = (h) => new THREE.Color(h);
// (CLOUD_ORDERS 13: COL.rock tints the grey-violet cliff texture (TX.cliff, shared with Citadel's cliffs) to the
//  original's pale warm stone grey, #8c8782 from above; '#e0a080' made it a reddish brown. A shade over white, in the
//  linear values the vertex colours hold: the texture alone is darker than the original's stone under this light)
const COL = { path: new THREE.Color().setRGB(1.42, 1.5, 1.66), cobble: C('#d4d6de'), trench: C('#ecd8d4'), sand: C('#fff2dc'), sandDark: C('#ead0a8'), rock: new THREE.Color().setRGB(1.06, 1.1, 0.94), rockTop: C('#ecc0a0'), dirt: C('#d8b090'), pad: C('#d8d0c4'), pave: C('#e6dac6'), keshPave: C('#b8b4ac'), oldPave: C('#e8c49c'), grass: C('#c8d890'), wet: C('#a88a60'), sandCrest: C('#fff8ec'), sandLee: C('#e2b888'), sandRed: C('#e8b48c') };
// CLOUD_ORDERS 13 (WA-10's open point): grey rock outcrops. LBA2's Desert Island from above is about 20 % grey rock
// ground (23.5 % grey with its paving and track), a pale stony grey (k-means #c1b6b1, #8d8682, #605c57), on the steep
// faces (about 30 % of the ground steeper than 1.0) and spread over the high ground (15 % of the land under 2 m, 22 %
// at 2-4 m, 30 % at 4-7 m, 38 % above). Ours showed only the steepest faces (slope over ~1.0: a thin line from above).
// rockAt (0..1+, the splat's rock weight and the colour's): the old rule everywhere, and outside our places, tracks
// and paving a lower slope threshold plus outcrops: a fixed sine noise lifted by height and slope. No random draws.
const outcropNoise = (x, z) => 0.5 * Math.sin(x * 0.13 + z * 0.07 + Math.sin(z * 0.05) * 1.7) * Math.sin(z * 0.11 - x * 0.05 + 0.6)
  + 0.3 * Math.sin(x * 0.31 - z * 0.23) * Math.sin(z * 0.27 + x * 0.19) + 0.2 * Math.sin(x * 0.71 + z * 0.53) * Math.sin(z * 0.83 - x * 0.37);
// (DESERT-POLISH-3) the outcrops' broad terms only, and how much a rock mass is here: the original's high ground (from
// 4.5 m, full at 7 m), sampled at the point and 3 m round it (the rubble at a ridge's foot belongs to it)
const outcropBroad = (x, z) => 0.5 * Math.sin(x * 0.13 + z * 0.07 + Math.sin(z * 0.05) * 1.7) * Math.sin(z * 0.11 - x * 0.05 + 0.6)
  + 0.3 * Math.sin(x * 0.31 - z * 0.23) * Math.sin(z * 0.27 + x * 0.19);
function ridgeAt(x, z) {
  const o = Math.max(origH(x, z), origH(x + 3, z), origH(x - 3, z), origH(x, z + 3), origH(x, z - 3));
  return smoothstep(4.5, 7, o);
}
// (CLOUD_ORDERS 13: the island's rocks without Citadel's moss: vegetation.js's rock, cloned, its colours a dry stone
//  grey; the moss on its top was a dull olive in the desert light)
const DRY = new Map();
function dryRock(seed, lo = 0) {
  const k = seed * 2 + (lo ? 1 : 0); if (DRY.has(k)) return DRY.get(k);
  const g = rockGeometry(seed, lo).clone(), a = g.attributes.color;
  g.userData.rock = true;   // (P121: the overlap sweep's rock parts)
  if (a) for (let i = 0; i < a.count; i++) { const l = Math.max(0.27, 0.3 * a.getX(i) + 0.59 * a.getY(i) + 0.11 * a.getZ(i)); a.setXYZ(i, l * 1.06, l, l * 0.9); }
  DRY.set(k, g); return g;
}
// how far from our places, tracks, paving and the court a point is, for the outcrops (0 on them, 1 clear of them)
function clearW(x, z, h, unpaved) {
  return smoothstep(0, 6, keepNear(x, z)) * smoothstep(3, 7, trackDist(x, z)) * smoothstep(0.6, 1.4, h) * unpaved * (1 - courtAt(x, z)) * (E202 ? 1 - esmerTrack(x, z) : 1);   // (P83: Tali's court is sand; ESMERBASE-202: nor outcrops on the climb)
}
// CRATER-1912: in the cemetery crater the original's paint (crater1912.js craterSurf: rock on the whole ring, sand on
// its floor, cobbles, the ledge path's earth), blended into the rule below over its zone's edge
const craterAt = (x, z) => (CRATER1912 ? craterSurf(x, z, origH(x, z), trackDist(x, z)) : null);
// (TEXROUND-2312: the gully's sand goes on past the crater's zone, up to the plateau)
const gullyAt = (x, z) => (x > 3 && x < 18.5 && z > -15 && z < -3 ? craterStrip(x, z, origH(x, z)) : 0);
function rockAt(x, z, h, slope) {
  const cs = craterAt(x, z), r0 = cs && cs.w >= 1 ? 0 : rockAt0(x, z, h, slope) * (1 - gullyAt(x, z));
  return cs ? r0 + (Math.max(cs.rock, smoothstep(0.7, 1.0, slope) * (1 - cs.strip)) - r0) * cs.w : Math.max(r0, ridgeRock(x, z, h));   // (and any face near too steep to walk: rock, never sand)
}
// (KESHBEACH-2412: the paint's own: the ridge whole, the beach plain sand; what is scattered goes by the old rule, so the rest of the island keeps its places)
const rockPaint = (x, z, h, slope) => (KB2412 ? kbRock(x, z, h, origH, keshBank) : null) ?? rockAt(x, z, h, slope);
function rockAt0(x, z, h, slope) {
  const old = smoothstep(0.75, 1.3, slope) + (h > 10.5 ? 0.45 : 0);
  const unpaved = 1 - smoothstep(0, 0.2, Math.max(pavedAt(x, z), keshPave(x, z)));
  if (h < 0.6) return ROCK_EDGE ? old * (1 - smoothstep(0, 0.2, Math.max(pavedAt(x, z), keshPave(x, z, 1)))) : old;   // (PATHS-140B: by the water too, no slope's rock on the paving, nor within 1 m of it, as no outcrop: on the traced edge the shore's rock cut notches into the pier road's corners; ?rockedge=old as before)
  const clear = clearW(x, z, h, unpaved);   // (P83: Tali's court is sand; ESMERBASE-202: nor outcrops on the climb)
  if (clear <= 0) return old;
  // (near a place the outcrops shrink, their edge kept crisp, rather than fading: a half weight smeared the texture)
  if (DP3 && !offLimits(x, z)) {
    // (DESERT-POLISH-3: outcrops only where a rock mass is, the original's high ground or a steep slope; on flat sand the
    //  noise's crossings were one-point grey diamonds and triangles, and on a gentle walkable slope a grey tongue down
    //  the sand. Its finest term, one-metre blobs, is left out)
    const oh = origH(x, z), steep = smoothstep(0.45, 0.8, slope) * Math.max(smoothstep(2.5, 4, oh), smoothstep(0.95, 1.25, slope)), rg = ridgeAt(x, z), mass = Math.max(rg, steep);   // (a steep bank on the low plain only from a cliff's slope up)
    const o3 = outcropBroad(x, z) + 0.3 * smoothstep(1, 8, h) + 0.45 * smoothstep(0.15, 0.7, slope) - 0.35 - 1.5 * (1 - clear) - 1.2 * (1 - mass) - 0.6 * (1 - steep) * (1 - rg);
    // (and the original's rock masses whole, top and all, not a grey ring round a sandy dome nor sand holes inside the
    //  rock: above 6.5 m; inside its high ground (5 m and more at the point and 3 m round it); and the crown of a knoll of
    //  that high ground (4.5 m and more, 1 m over the ground 7 m round it in every direction, so a long crest is not one).
    //  Our places, which `clear` keeps out, stay)
    let low = Infinity; for (let k = 0; k < 8; k++) low = Math.min(low, oh - origH(x + 7 * Math.cos(k * 0.785), z + 7 * Math.sin(k * 0.785)));
    const inner = smoothstep(4.5, 5.5, Math.min(oh, origH(x + 3, z), origH(x - 3, z), origH(x, z + 3), origH(x, z - 3)));
    const knoll = smoothstep(0.7, 1.2, low) * smoothstep(4.0, 4.5, oh);
    // (a dip or gully in the high ground, its rim 5 m and more at 5 or 9 m in five of eight directions or more, is the mass's, not a sand hole in it)
    let rim = 0; for (let k = 0; k < 8; k++) { const c = Math.cos(k * 0.785), s = Math.sin(k * 0.785);
      rim += smoothstep(4.5, 5.2, Math.max(origH(x + 5 * c, z + 5 * s), origH(x + 9 * c, z + 9 * s))); }
    const hole = smoothstep(3.5, 5, rim) * smoothstep(3, 4, oh);
    // (a steep bank alone, on ground the original has gentle and low, is a sand crease, not rock: no grey line on it)
    const os = Math.hypot(origH(x + 3, z) - origH(x - 3, z), origH(x, z + 3) - origH(x, z - 3)) / 6;   // (over 6 m: a bank, not a crease)
    const bank = Math.max(rg, smoothstep(0.3, 0.55, os) * Math.max(smoothstep(2.5, 4, oh), smoothstep(0.95, 1.25, slope)));
    const old3 = smoothstep(0.75, 1.3, slope) * bank + (h > 10.5 ? 0.45 : 0);
    return Math.max(old3, clear * smoothstep(0.6, 1.0, slope) * bank, smoothstep(-0.08, 0.08, o3), clear * Math.max(smoothstep(5.5, 6.5, oh), inner, knoll, hole));
  }
  const out = outcropNoise(x, z) + 0.3 * smoothstep(1, 8, h) + 0.45 * smoothstep(0.15, 0.7, slope) - 0.35 - 1.5 * (1 - clear);
  return Math.max(old, clear * smoothstep(0.5, 0.95, slope), smoothstep(-0.06, 0.06, out));
}
const DT2C = {};   // (DESERTTOWN2-2112: its own colours, made once)
function colorFn(x, z, h, slope, c) {
  c.copy(COL.sand);
  const n = Math.sin(x * 0.7 + z * 0.4) * Math.sin(z * 0.6 - x * 0.2);
  c.lerp(COL.sandDark, 0.25 + n * 0.15 + smoothstep(3.5, 1.0, h) * 0.12);   // (the low plain a shade warmer than the terraces)
  // wind-sorted sand: pale crests, a warmer lee side behind each crest, and broad patches of
  // redder sand so the open ground reads at a distance (same crest phase as heightFn)
  const ph = x * 0.085 + z * 0.045 + Math.sin(z * 0.035) * 1.2;
  const crest = Math.max(0, Math.sin(ph)), lee = Math.max(0, -Math.cos(ph)) * smoothstep(0, 0.4, Math.sin(ph + 0.6));
  c.lerp(COL.sandCrest, crest * crest * 0.35);
  c.lerp(COL.sandLee, lee * 0.22);
  const big = Math.sin(x * 0.021 + 1.3) * Math.sin(z * 0.017 - 0.4) + Math.sin((x + z) * 0.011) * 0.5;
  c.lerp(COL.sandRed, smoothstep(0.35, 1.1, big) * 0.3);
  if (DP3 && !offLimits(x, z)) c.lerp(COL.rockTop, 0.6 * smoothstep(9.75, 11.25, h));   // (DESERT-POLISH-3: faded in, not a hard line at 10.5 m)
  else if (h > 10.5) c.lerp(COL.rockTop, 0.6);   // (the original's ridge top)
  const rk = rockPaint(x, z, h, slope);   // (CLOUD_ORDERS 13: the rock's colour where its texture is, so the outcrops read grey)
  if (DP3 && !offLimits(x, z)) { if (rk > 0.2) c.lerp(COL.rock, smoothstep(0.2, 0.7, rk)); }   // (DESERT-POLISH-3: a softer ramp, so a slope's patch does not end in a hard 1 m triangle)
  else if (rk > 0.3) c.lerp(COL.rock, smoothstep(0.3, 0.5, rk));   // (a short ramp: the texture's own edge is crisp, at ~0.45)
  const pv = pavedAt(x, z);
  if (pv > 0) c.lerp(COL.pave, pv * 0.85);   // (the School's plaza and rim walk, the compound's yard)
  { const cs = craterAt(x, z); if (cs) { if (cs.pave > 0) c.lerp(COL.cobble, cs.pave * cs.w * 0.85); if (cs.dirt > 0) c.lerp(COL.trench, cs.dirt * cs.w * 0.85); } }   // (CRATER-1912: the crater's grey cobbles, the ledge path's dark earth)
  const kp = keshPave(x, z);
  if (kp > 0) c.lerp(COL.keshPave, kp * 0.9);   // (KESH-ORIG: Kesh's grey stone paving)
  if (DP4) { const wm = quayNoWarm(x, z) ? 0 : dp4Warm(x, z); if (wm > 0) c.lerp(COL.oldPave, wm * 0.9); }   // (DESERT-POLISH-4: Port Ludo's warm old paving, the square and the quay street up to the arch's kerb)
  if (inPost(x, z)) c.copy(COL.pad);
  rimColor(x, z, h, c, COL, DT2C);   // (DESERTRIM-2112: the plain's earth, the ring's rock)
  hacColor(x, z, c);   // (DESERTHAC-2112: the Hacienda's courtyard, trodden earth)
  dt2Color(x, z, h, c, COL, DT2C);   // (DESERTTOWN2-2112: the lawns, the apron, the town's slabs on to the south quay)
  greenColor(x, z, h, c);   // (DESERTGREEN-2112: the grass by the pool and on the islet)
  if (h < 0.5) c.lerp(COL.wet, smoothstep(0.5, -0.5, h));   // (wet sand only at the waterline: the original's beaches lie at 0.3 m)
  { const pa = pathAt(x, z) * (1 - Math.max(pv, kp)) * smoothstep(-0.2, 0, h); if (pa > 0) c.lerp(COL.path, pa * (1 - 0.6 * keshDrift(x, z))); }   // (DESERTPATHS-2112: pale and dry, down at 0.05 m too)
  { const k = aoGround(x, z, h); if (k < 1) c.multiplyScalar(k); }   // (DESERTAO-2212: the shade at the foot of the quay's and the town's walls)
}
function splatFn(x, z, h, slope, w) {
  w[0] = 0; w[1] = 1; w[2] = 0; w[3] = 0; w[4] = 0;
  const rk = rockPaint(x, z, h, slope);   // (CLOUD_ORDERS 13)
  w[2] = rk; w[1] = Math.max(0, 1 - rk);
  const cs = craterAt(x, z), cpv = cs ? cs.pave * cs.w : 0;   // (CRATER-1912: the crater's cobbles; the ledge path's earth below)
  const pv = Math.max(pavedAt(x, z), keshPave(x, z), cpv);
  if (pv > 0) { w[4] = 2 * pv; w[1] *= 1 - pv; }
  const pa = pathAt(x, z) * (1 - pv);   // (DESERTPATHS-2112: a path is the sand itself, paler (colorFn): no rock's grey on it)
  if (pa > 0) { w[2] *= 1 - pa; w[1] = Math.max(w[1], (1 - pv) * (1 - w[2])); w[3] = 0.45 * pa; w[1] *= 1 - 0.3 * pa; }
  const td = PATHS2112 ? 1e9 : trackDist(x, z);   // (the brown tracks: ?desertpaths2112=old)
  if (td < 2.4) { const dr = 1 - keshDrift(x, z); w[3] = smoothstep(2.4, 1.2, td) * 1.6 * dr * (1 - pv); w[1] *= 0.5 + 0.5 * (1 - dr); }   // (the drift covers the track; P136: the paving wins over the track: it crossed Kesh's plaza as a dirt band)
  if (KD2) { if (!kbSand(x, z)) for (const R of KESH_EARTH) if (inRectD2(R, x, z, 0.8)) { w[3] += 0.6 * (1 - smoothstep(-0.8, 0.8, Math.max(R.x0 - x, x - R.x1, R.z0 - z, z - R.z1))) * (1 - pv); break; } }   // (DESERT-1812 D2: the lane's and the terrace's trodden earth, as the original's brown)
  else if (Math.hypot(x - VILLAGE.x, z - VILLAGE.z) < VILLAGE.r - 4) { w[3] += 0.8 * (1 - keshPave(x, z)); }   // (KESH-ORIG: paving, not trodden dirt, in the core)
  const od = Math.hypot(x - OASIS.x, z - OASIS.z), psd = OD1 ? poolSd(x, z) : 0;   // (DESERT-1812 D1: the wet ring round the pool's outline)
  if (OD1 ? psd > -1.8 && psd < 3.2 : od > OASIS.r - 1 && od < OASIS.r + 4) w[0] = 0.7 * (OD1 ? smoothstep(3.2, 0.2, psd) : smoothstep(OASIS.r + 4, OASIS.r + 1, od)) * (1 - pv);   // (P136: nor its wet ring over Kesh's paving: a bare tongue cut into the plaza by the palms)
  if (inPost(x, z)) { w[4] = 2; w[1] = 0; w[3] = 0; }
  if (cs && cs.dirt > 0) { const d = cs.dirt * cs.w; w[3] = Math.max(w[3], 1.2 * d); w[2] = Math.max(w[2] * (1 - d), 0.9 * d); w[1] *= 1 - d; }   // (the earth over grey rock: the original's ledge path is a dull mauve-grey)
  if (E202) { const et = esmerTrack(x, z); if (et > 0) { w[3] = Math.max(w[3], 1.6 * et); w[1] *= 1 - 0.5 * et; w[2] *= 1 - et; } }   // (ESMERBASE-202: the climb's trodden dirt)
  rimSplat(x, z, h, w);   // (DESERTRIM-2112)
  hacSplat(x, z, w);   // (DESERTHAC-2112)
  dt2Splat(x, z, h, w);   // (DESERTTOWN2-2112: the lawns, the apron, the town's slabs on to the south quay)
  coveSplat(x, z, h, w);   // (DESERTCOVE-2212)
  greenSplat(x, z, h, w);   // (DESERTGREEN-2112)
  parkSplatD6(x, z, w);   // (DESERT-1812 D6: Temple-Park's floor trodden earth inside its walls, the well's square sand)
}

// The ground on the terrain's own grid, checked for soft-locks as on Citadel (world.js fixTraps): every walkable
// point must be able to walk back to Kesh (drops are fine, climbs only up to the walkable slope). A pit the
// original's sea cliffs and our mesas leave (a strip of beach under a cliff, a hollow between rocks) is lifted
// into a ramp from its rim until none is left.
function groundGrid() {
  const n = SEGS + 1, step = SIZE / SEGS, x0 = -SIZE / 2, h = new Float32Array(n * n);
  const cut = E168B ? new Float32Array(n * n) : null, lift = E168B ? new Float32Array(n * n) : null;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { h[j * n + i] = heightFn(x0 + i * step, x0 + j * step); if (cut) { cut[j * n + i] = beachCut; lift[j * n + i] = bankLift; } }
  const climb = step * 0.95, SEA = -0.35;
  // EDGES-168b: the smoothed coast's own steps. The smoothed beach (heightFn's cd < 4 block) lowers low sand toward the
  // water and the smoothed low banks (origHE) pull a beach point up toward a bank beside it; either could leave two
  // neighbours a step apart he cannot walk up (MAX_SLOPE) where the original had none, and a shore strip so cut off was
  // then raised by the walk-back flood below into a ramp ending in a cliff over the water. Each such step is closed
  // from what the smoothing did there and no further: the lower point gets back what the beach took, else the higher
  // gives back what the banks added, until the step is walkable (never past the point's own unsmoothed height)
  if (cut) {
    const lim = climb * 0.9, nb = [1, -1, n, -n];
    for (let pass = 0, moved = 1; pass < 8 && moved; pass++) {
      moved = 0;
      for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) {
        const k = j * n + i; if (h[k] < SEA) continue;
        for (const d of nb) {
          const a = k + d; if (h[a] < SEA || h[a] - h[k] <= climb) continue;   // (k the lower of the two)
          const need = h[a] - h[k] - lim;
          const up = Math.min(cut[k], need); if (up > 0.005) { h[k] += up; cut[k] -= up; moved++; }
          const dn = Math.min(lift[a], h[a] - h[k] - lim); if (dn > 0.005) { h[a] -= dn; lift[a] -= dn; moved++; }
        }
      }
    }
  }
  // a sliver of wet sand at the foot of a sea cliff (one point wide) goes under the water: the cliff stands in the sea
  for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) {
    const k = j * n + i, v = h[k];
    if (v < SEA || v > 0.6) continue;
    const top = Math.max(h[k - 1], h[k + 1], h[k - n], h[k + n]), low = Math.min(h[k - 1], h[k + 1], h[k - n], h[k + n]);
    if (top - v > 3 && low < SEA) h[k] = -0.6;
  }
  // AUDIT-FIX (RELEASE-AUDIT-v96, cosmetic): a small hollow below the water line that no low ground joins to the sea (one
  // east of the survey's dune, by the dig, (79, 7)) showed the sea's flat sheet in the sand, cut straight along the grid:
  // lifted to damp sand. (The sea, and the beaches and cliff feet by it: every point under 0.3 m joined to the map's edge,
  // diagonals too; only pits of up to 80 points with their rims are lifted, none of the dig's or the oasis's ground)
  {
    const open = new Uint8Array(n * n), q2 = new Int32Array(n * n); let a0 = 0, a1 = 0;
    const low = (k) => h[k] < 0.3;
    for (let i = 0; i < n; i++) for (const k of [i, (n - 1) * n + i, i * n, i * n + n - 1]) if (!open[k] && low(k)) { open[k] = 1; q2[a1++] = k; }
    const nb8 = (c, f) => { const ci = c % n, cj = (c - ci) / n; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const ai = ci + di, aj = cj + dj; if ((di || dj) && ai >= 0 && aj >= 0 && ai < n && aj < n) f(aj * n + ai); } };
    while (a0 < a1) nb8(q2[a0++], (a) => { if (!open[a] && low(a)) { open[a] = 1; q2[a1++] = a; } });
    const done = new Uint8Array(n * n);
    for (let k = 0; k < n * n; k++) {
      if (h[k] >= SEA || open[k] || done[k]) continue;
      const pit = [k]; done[k] = 1;
      for (let p = 0; p < pit.length; p++) nb8(pit[p], (a) => { if (!done[a] && !open[a] && h[a] < 0.05) { done[a] = 1; pit.push(a); } });   // (and its wet rim under the sea's sheet)
      const c = pit[0], cx = x0 + (c % n) * step, cz = x0 + ((c - (c % n)) / n) * step;
      // (P136: not the School's water channel at the mask's foot, desertold.js RILL: lifted, it was a dry strip of sand
      //  between the forecourt and the plaza under the arched bridge, the two pavings almost meeting across it)
      if (pit.length > 80 || Math.hypot(cx - DIG.x, cz - DIG.z) < DIG.r + 4 || (OD1 ? poolSd(cx, cz) < 3.2 : Math.hypot(cx - OASIS.x, cz - OASIS.z) < OASIS.r + 4) || pit.some((a) => rillAt(x0 + (a % n) * step, x0 + ((a - (a % n)) / n) * step) > 0.5)) continue;
      for (const a of pit) h[a] = 0.05;
    }
  }
  // DESERT-POLISH-3: a small pool of sea water standing in the sand, cut off from the sea by dry ground (the sea's sheet
  // shows wherever the ground is under its level), read as a stray puddle with a foam rim in the dunes: lifted to damp
  // sand. Joined to the sea means by visible water (under SEA_Y), diagonals too; pools of over 600 points (the original's
  // long channels and ring pools) stay, as do the dig's, the oasis's, the School's channel, the islet's cove and every
  // place another agent owns
  const pits3 = [];
  if (DP3) {
    const wet = (k) => h[k] < SEA_Y, open = new Uint8Array(n * n), q3 = new Int32Array(n * n); let a0 = 0, a1 = 0;
    for (let i = 0; i < n; i++) for (const k of [i, (n - 1) * n + i, i * n, i * n + n - 1]) if (!open[k] && wet(k)) { open[k] = 1; q3[a1++] = k; }
    const nb8 = (c, f) => { const ci = c % n, cj = (c - ci) / n; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const ai = ci + di, aj = cj + dj; if ((di || dj) && ai >= 0 && aj >= 0 && ai < n && aj < n) f(aj * n + ai); } };
    while (a0 < a1) nb8(q3[a0++], (a) => { if (!open[a] && wet(a)) { open[a] = 1; q3[a1++] = a; } });
    const done = new Uint8Array(n * n), X = (k) => x0 + (k % n) * step, Z = (k) => x0 + ((k - (k % n)) / n) * step;
    for (let k = 0; k < n * n; k++) {
      if (!wet(k) || open[k] || done[k]) continue;
      const pit = [k]; done[k] = 1;
      for (let p = 0; p < pit.length; p++) nb8(pit[p], (a) => { if (!done[a] && !open[a] && wet(a)) { done[a] = 1; pit.push(a); } });
      const keep = pit.length > 600 || pit.some((a) => { const x = X(a), z = Z(a); return offLimits(x, z) || Math.hypot(x - DIG.x, z - DIG.z) < DIG.r + 4 || (OD1 ? poolSd(x, z) < 3.2 : Math.hypot(x - OASIS.x, z - OASIS.z) < OASIS.r + 4) || rillAt(x, z) > 0.2 || coveAt(x, z) > 0; });
      pits3.push([+X(k).toFixed(1), +Z(k).toFixed(1), pit.length, keep ? 1 : 0]);
      if (keep) continue;
      for (const a of pit) h[a] = 0.05;
      for (const a of pit) nb8(a, (b) => { if (h[b] < 0.05) h[b] = 0.05; });   // (and the rim's last wet points)
    }
  }
  // DESERT-BREAK (?desertbreak=old; DP4's open item): the School's valley north of the cemetery, along its flagged path:
  // the original's relief left one-metre steps of sand there (x -5…-3, z -9…-8: 0.95 → 2.51 over one point, slope 1.55-1.7;
  // the path's own bed cut, and the hump beside it), steeper than he stands on. Points there are lowered (never raised)
  // until no neighbour is lower by more than VALLEY.k a metre, the rule easing off over VALLEY.soft m at the edges so
  // nothing outside moves; the cemetery's floor, its walls' footing, the steps and the School's sill are outside it
  // DESERTFIX-2012 (?desertfix2012=old): the same rule over the rock ridge between the cemetery's valley and Kesh's
  // S36, where the way west from the cemetery crosses it (desert-polish1-break's stuck points at (-31, -15.8) and (-32,
  // -18.1): 0.5-0.7 m rock steps on the crossing he walked into). Lowered only, never more than CRATER_CUT under the
  // original's ground, so the ridge keeps its shape and its rock
  const ease = (V) => {
    const ix0 = Math.max(1, Math.floor((V.x0 - x0) / step)), ix1 = Math.min(n - 2, Math.ceil((V.x1 - x0) / step)), iz0 = Math.max(1, Math.floor((V.z0 - x0) / step)), iz1 = Math.min(n - 2, Math.ceil((V.z1 - x0) / step));
    const lim = (i, j) => { const x = x0 + i * step, z = x0 + j * step, e = Math.min(x - V.x0, V.x1 - x, z - V.z0, V.z1 - z); return e <= 0 ? Infinity : V.k * step + 6 * (1 - smoothstep(0, V.soft, e)); };
    const h0 = CRATER_CUT < Infinity ? h.slice() : null;
    for (let pass = 0, moved = 1; pass < 30 && moved; pass++) {
      moved = 0;
      for (let j = iz0; j <= iz1; j++) for (let i = ix0; i <= ix1; i++) {
        const k = j * n + i, L = lim(i, j); if (L === Infinity) continue;
        let m = Math.min(h[k - 1], h[k + 1], h[k - n], h[k + n]) + L;
        if (h0) m = Math.max(m, h0[k] - CRATER_CUT);
        if (h[k] > m + 1e-4) { h[k] = m; moved++; }
      }
    }
  };
  if (DBRK && DF2012) ease(KESH_PASS);
  if (DBRK) {
    const V = VALLEY, ix0 = Math.max(1, Math.floor((V.x0 - x0) / step)), ix1 = Math.min(n - 2, Math.ceil((V.x1 - x0) / step)), iz0 = Math.max(1, Math.floor((V.z0 - x0) / step)), iz1 = Math.min(n - 2, Math.ceil((V.z1 - x0) / step));
    const lim = (i, j) => { const x = x0 + i * step, z = x0 + j * step, e = Math.min(x - V.x0, V.x1 - x, z - V.z0, V.z1 - z); return e <= 0 ? Infinity : V.k * step + 6 * (1 - smoothstep(0, V.soft, e)); };
    // (DESERT-1812 D4: never more than CRATER_CUT under the ground as it was, the original's: the crater's floor within
    //  0.5 m of LBA2's; ?desert1812=old: no limit)
    const h0 = CRATER_CUT < Infinity ? h.slice() : null;
    for (let pass = 0, moved = 1; pass < 30 && moved; pass++) {
      moved = 0;
      for (let j = iz0; j <= iz1; j++) for (let i = ix0; i <= ix1; i++) {
        const k = j * n + i, L = lim(i, j); if (L === Infinity) continue;
        let m = Math.min(h[k - 1], h[k + 1], h[k - n], h[k + n]) + L;
        if (h0) m = Math.max(m, h0[k] - CRATER_CUT);
        if (h[k] > m + 1e-4) { h[k] = m; moved++; }
      }
    }
  }
  // one flood from Kesh: a neighbour joins if it can walk back up to the point it was reached from; those that
  // can't wait until the flood has gone everywhere it can, then each still left out is lifted to just under that
  // point (a step of the ramp) and the flood goes on from it
  const si = Math.round((VILLAGE.x - x0) / step), sj = Math.round((VILLAGE.z - x0) / step);
  let fixed = 0;
  const seen = new Uint8Array(n * n), q = new Int32Array(n * n);
  let qh = 0, qt = 0, wait = [];
  seen[sj * n + si] = 1; q[qt++] = sj * n + si;
  for (;;) {
    while (qh < qt) {
      const c = q[qh++], ci = c % n, cj = (c - ci) / n;
      for (let k = 0; k < 4; k++) {
        const ai = ci + (k === 0 ? 1 : k === 1 ? -1 : 0), aj = cj + (k === 2 ? 1 : k === 3 ? -1 : 0);
        if (ai < 0 || aj < 0 || ai >= n || aj >= n) continue;
        const a = aj * n + ai;
        if (seen[a] || h[a] < SEA) continue;
        if (h[c] - h[a] > climb) { wait.push(a, c); continue; }
        seen[a] = 1; q[qt++] = a;
      }
    }
    if (!wait.length) break;
    const w = wait; wait = [];
    for (let k = 0; k < w.length; k += 2) {
      const a = w[k], c = w[k + 1];
      if (seen[a]) continue;
      h[a] = h[c] - climb * 0.9; fixed++; seen[a] = 1; q[qt++] = a;
    }
  }
  return { fixed, pits3, at: (x, z) => h[Math.min(SEGS, Math.max(0, Math.round((z - x0) / step))) * n + Math.min(SEGS, Math.max(0, Math.round((x - x0) / step)))] };
}

// ================================================================== painted textures (desert only)
const carvingTex = () => ctex('carving', 1024, 256, (x, CW, H) => {
  // an old relief of the planet in its shell: two suns above, the shell's ring, seams and five vents, drawn in the
  // middle 512 px; a frieze of waves and sun glyphs runs out to either side (POLISH-AUDIT #5: the lintel is a long
  // panel, and the picture was squashed to a sliver; pale stone, dark lines, so the relief reads)
  const W = 512;
  x.fillStyle = '#e4cba0'; x.fillRect(0, 0, CW, H);
  const r = rng(77);
  for (let i = 0; i < 2800; i++) { x.fillStyle = `rgba(${90 + r() * 60},${50 + r() * 40},${30 + r() * 20},${0.15 + r() * 0.2})`; x.fillRect(r() * CW, r() * H, 2 + r() * 3, 2 + r() * 3); }
  const line = (w, a) => { x.lineWidth = w; x.strokeStyle = `rgba(74,34,16,${Math.min(1, a * 1.25)})`; };
  // the friezes: three rows of waves between two rules, a sun glyph at the outer end of each
  for (const s of [-1, 1]) {
    for (let row = 0; row < 3; row++) {
      line(3, 0.6); x.beginPath();
      const y0 = 62 + row * 56;
      for (let k = 0; k <= 200; k += 4) { const px = CW / 2 + s * (270 + k), py = y0 + Math.sin(k * 0.12 + row) * 8; k ? x.lineTo(px, py) : x.moveTo(px, py); }
      x.stroke();
    }
    line(5, 0.7); x.beginPath(); x.moveTo(CW / 2 + s * 262, 24); x.lineTo(CW / 2 + s * 480, 24); x.moveTo(CW / 2 + s * 262, 232); x.lineTo(CW / 2 + s * 480, 232); x.stroke();
    const sx = CW / 2 + s * 438, sy = 128; line(4, 0.7); x.beginPath(); x.arc(sx, sy, 20, 0, Math.PI * 2); x.stroke();
    for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; x.beginPath(); x.moveTo(sx + Math.cos(a) * 26, sy + Math.sin(a) * 26); x.lineTo(sx + Math.cos(a) * 38, sy + Math.sin(a) * 38); x.stroke(); }
  }
  x.save(); x.translate((CW - W) / 2, 0);
  line(6, 0.75); x.beginPath(); x.arc(W / 2, H * 0.62, 78, 0, Math.PI * 2); x.stroke();
  line(3, 0.6); x.beginPath(); x.arc(W / 2, H * 0.62, 96, 0, Math.PI * 2); x.stroke();
  for (const [sx, sy] of [[W * 0.3, 30], [W * 0.7, 30]]) { line(4, 0.7); x.beginPath(); x.arc(sx, sy, 16, 0, Math.PI * 2); x.stroke(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; x.beginPath(); x.moveTo(sx + Math.cos(a) * 20, sy + Math.sin(a) * 20); x.lineTo(sx + Math.cos(a) * 28, sy + Math.sin(a) * 28); x.stroke(); } }
  // seams in the shell and the vents breathing out
  line(2.5, 0.55);
  for (let k = 0; k < 5; k++) {
    const a = -Math.PI / 2 + (k - 2) * 0.62, cx = W / 2 + Math.cos(a) * 96, cy = H * 0.62 + Math.sin(a) * 96;
    x.beginPath(); x.moveTo(W / 2 + Math.cos(a) * 78, H * 0.62 + Math.sin(a) * 78); x.lineTo(cx, cy); x.stroke();
    for (let j = 0; j < 3; j++) { x.beginPath(); x.arc(cx + Math.cos(a) * (10 + j * 9), cy + Math.sin(a) * (10 + j * 9), 4 + j * 3, a - 1, a + 1); x.stroke(); }
  }
  // the sleeper inside, curled
  line(4, 0.65); x.beginPath(); x.arc(W / 2, H * 0.64, 36, 0.4, Math.PI * 1.8); x.stroke();
  x.beginPath(); x.arc(W / 2 + 10, H * 0.6, 12, 0, Math.PI * 2); x.stroke();
  x.restore();
  for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,230,190,0.18)'; x.fillRect(20 + r() * (CW - 40), 10 + r() * (H - 20), 3, 1); }
});
// the Temple of Bù's masonry: pale warm ashlar with fine mortar, light enough that the gate's shaded face still reads
const buStoneTex = () => ctex('buStone', 256, 256, (x, S) => {
  const r = rng(51);
  x.fillStyle = '#cdb690'; x.fillRect(0, 0, S, S);
  const rows = [0, 58, 118, 172, 226, 256];
  for (let j = 0; j < rows.length - 1; j++) {
    const y0 = rows[j], h = rows[j + 1] - y0;
    let xx = -r() * 50;
    while (xx < S) {
      const w = 56 + r() * 56, t = 226 + r() * 22;
      for (const ox of [-S, 0, S]) {
        const g = x.createLinearGradient(0, y0, 0, y0 + h);
        g.addColorStop(0, `rgb(${t + 6},${t - 6},${t - 30})`); g.addColorStop(1, `rgb(${t - 16},${t - 26},${t - 52})`);
        x.fillStyle = g; x.beginPath(); x.roundRect(xx + ox + 2, y0 + 2, w - 4, h - 4, 5); x.fill();
      }
      xx += w;
    }
  }
  for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${120 + r() * 60},${90 + r() * 40},${50 + r() * 30},${0.08 + r() * 0.14})`; x.fillRect(r() * S, r() * S, 1 + r() * 3, 1 + r() * 2); }
}, true);
// the passage behind the door once it opens: a glow that is hot in the middle and falls away to the jambs
const passageTex = () => ctex('buPassage', 128, 256, (x, W, H) => {
  const g = x.createRadialGradient(W / 2, H * 0.62, 4, W / 2, H * 0.62, H * 0.78);
  g.addColorStop(0, '#fff4d0'); g.addColorStop(0.35, '#ffc070'); g.addColorStop(0.75, '#d8661c'); g.addColorStop(1, '#6a2a0c');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
}, false);
// Hesk's sail: sun-bleached cloth in panels, an orange band along the foot and a sun on the middle panels
const sailTex = () => ctex('yachtSail', 128, 256, (x, W, H) => {
  x.fillStyle = '#f2e4c4'; x.fillRect(0, 0, W, H);
  for (let k = 0; k < 9; k++) { x.fillStyle = k % 2 ? 'rgba(210,160,90,0.10)' : 'rgba(255,250,235,0.10)'; x.fillRect(0, k * H / 9, W, H / 9); }
  x.fillStyle = 'rgba(120,88,48,0.45)'; for (let k = 1; k < 9; k++) x.fillRect(0, k * H / 9 - 1, W, 2);
  x.fillStyle = '#e8703a'; x.fillRect(0, H * 0.8, W, H * 0.07);
  x.fillStyle = '#c04a22'; x.fillRect(0, H * 0.8 - 3, W, 3); x.fillRect(0, H * 0.87, W, 3);
  x.strokeStyle = '#e8703a'; x.fillStyle = '#e8703a'; x.lineWidth = 3;
  x.beginPath(); x.arc(W * 0.42, H * 0.56, 15, 0, Math.PI * 2); x.fill();
  for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; x.beginPath(); x.moveTo(W * 0.42 + Math.cos(a) * 21, H * 0.56 + Math.sin(a) * 21); x.lineTo(W * 0.42 + Math.cos(a) * 32, H * 0.56 + Math.sin(a) * 32); x.stroke(); }
  x.fillStyle = 'rgba(90,60,30,0.5)'; x.fillRect(0, 0, 4, H);   // the luff's tabling
}, false);
const awningTex = (a, b) => ctex('aw' + a + b, 64, 64, (x, S) => { for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(i * S / 4, 0, S / 4, S); } });
const signTex = (text, bg = '#2f6a7a', w = 256) => ctex('sign' + text, w, 96, (x, W, H) => {   // (w: a longer text needs a wider board)
  x.fillStyle = bg; x.fillRect(0, 0, W, H); x.strokeStyle = '#f2e6c8'; x.lineWidth = 6; x.strokeRect(6, 6, W - 12, H - 12);
  // (SIGN-BACK: a text wider than the board inside its border is set smaller to fit: the research post's read
  //  "OINT PROJECT · RESEARCH POS", both ends cut off)
  x.font = 'bold 38px sans-serif'; const fit = Math.min(38, Math.floor(38 * (W - 36) / Math.max(1, x.measureText(text).width)));
  x.fillStyle = '#f2e6c8'; x.font = `bold ${fit}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, H / 2 + 2);
}, false);

// ================================================================== palms (the oasis's swaying ones, and still ones elsewhere)
const palmTrunkG = () => cached('palmTrunk', () => {
  const parts = [];
  for (let k = 0; k < 9; k++) parts.push([cyl(0.17 - k * 0.008, 0.2 - k * 0.008, 0.62, 8, 0), Math.sin(k * 0.25) * 0.25 * k * 0.12, 0.31 + k * 0.6, 0]);
  return parts;
});
const frondG = () => cached('frond', () => {
  const g = new THREE.BufferGeometry(); const pos = [], idx = [];
  const n = 8;
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = t * 2.6, y = Math.sin(t * Math.PI * 0.8) * 0.6 - t * t * 1.1, w = 0.42 * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.05));
    pos.push(x, y, -w, x, y - 0.06, 0, x, y, w);
    if (i < n) { const a = i * 3; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); }
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
});

// NATURE-142 part 2: ORDER-142's palm0-2 (a ringed, leaning trunk, seven folded fronds, dates) in place of the stacked
// cylinders and flat fans: the trunk and dates on the shared vertex-colour material, the fronds on one leaf material of
// their own that the oasis's level tints, as the old fronds' colour was (dry: a straw tint; full: their own green). The
// crown's pivot is the trunk's top (the oasis's crowns sway about it). 1.12 x: the three heights (5.0 / 5.6 / 4.4 m)
// average the old palm's 6 m crown top. null: the kit is not here or `?nature142b=old` (the old palm)
export const PALM142_K = 1.12;
// (DESERTBLEND-2212: the oasis's level recolours this material, and a draw batch lets go of a piece whose look changes: the
//  still palms' fronds, one mesh over the whole island, were then drawn in every view. Marked as the lamps' glass is
//  (drawbatch.js LOOK613), they are folded again with their new colour at the next arrival, each palm in its own cell)
// (TEX-2612: Blender's palms wear the plants' picture, in the shrubs' batch, whose clumps lie on its plain patch)
const GREEN2612 = TEX2612 && N142B && BLEND.palms, woodMat = (N) => (GREEN2612 && N.own ? greenMat() : mat613());
const PALM142_LEAF = () => { const m = GREEN2612 && BLEND_KIT.data() ? greenLeafMat() : pm('#ffffff', 0.8, { vertexColors: true, name: 'palm142leaf' }); if (BLEND.palms) m.userData.look613 = m.userData.steady613 = true; return m; };
const palm142 = (v, dry = false) => {
  if (N142B) { const N = blendPalm(v, dry); if (N) return N; }   // (DESERTBLEND-2212: the palms from Blender, green or dry; ?desertblend2212=old-palms: ORDER-142's)
  const t = geo142b('palm' + v), wood = t && piece142Slot('palm' + v, 'wood'), dates = t && piece142Slot('palm' + v, 'stone'), fronds = t && piece142Slot('palm' + v, 'cloth');
  if (!wood || !fronds) return null;
  return cached('palm142_' + v, () => {
    const P = wood.attributes.position; let top = -1e9; for (let i = 0; i < P.count; i++) top = Math.max(top, P.getY(i));
    const c = new THREE.Vector3(); let n = 0; for (let i = 0; i < P.count; i++) if (P.getY(i) > top - 0.15) { c.x += P.getX(i); c.y += P.getY(i); c.z += P.getZ(i); n++; }
    c.divideScalar(n || 1);
    const id = new THREE.Matrix4();
    return { trunk: mergeGeos([[wood, id], ...(dates ? [[dates, id]] : [])], true), fronds, crown: mergeGeos([[fronds, new THREE.Matrix4().makeTranslation(-c.x, -c.y, -c.z)]], true), pivot: c, top: Math.max(top, fronds.boundingBox?.max.y ?? (fronds.computeBoundingBox(), fronds.boundingBox.max.y)) };
  });
};

// (DESERTTOWN2-2112: a palm's fronds dried to straw: its own vertex colours toward a pale yellow, so the material and the batch are the others')
const dryFronds = (g) => cached('dt2-dry-' + g.uuid, () => { const c = g.clone(), A = c.attributes.color; for (let i = 0; i < A.count; i++) { const l = 0.3 * A.getX(i) + 0.59 * A.getY(i) + 0.11 * A.getZ(i); A.setXYZ(i, Math.min(1, l * 2.5), Math.min(1, l * 1.85), l * 0.72); } return c; });

// (TEX-2612: the flat rock as broken plates in the granite's colour, the faces' layers at 8 m a repeat, the three sides parted
//  sharply: a slope shows one side's rock, not two laid over each other)
// (the grey tiles themselves, tinted by the shader: the boulders and the ring wear the same two, no copy of either;
// 0.9: quietrock.js SCREEN, as the granite had; on Low the parting sharper still: one read a pixel almost everywhere)
const rock2612 = (TX) => { const f = (texMean(TX.cliff) || [0.25, 0.23, 0.29]).map((v) => v / MEAN); return { rock: tile2612('strata'), rockF: f, rockTop: tile2612('crag'), rockTopK: f.map((v) => v * 0.9), rockS: 0.125, rockP: low2612() ? 32 : 12 }; };

// ================================================================== build
export function* buildDesertSteps(scene, physics) {
  const ox = DESERT.x, oz = DESERT.z;
  const group = new THREE.Group();
  group.name = 'desert';
  group.userData.wideCut = true;   // (WIDECUT-208, engine/drawbatch.js: its per-colour merges span the area; a wide one is cut by cell. `?widecut=old`)
  group.visible = false;
  group.position.set(ox, 0, oz);
  scene.add(group);
  const W = (x, z) => ({ x: ox + x, z: oz + z });
  const col = (c) => physics.add({ ...c, x: c.x + ox, z: c.z + oz });
  const updaters = [];
  const TX = textures();

  // --- ground
  const R0 = {};
  const ground = groundGrid();
  const terrain = new Terrain({ size: SIZE, segs: SEGS, tile: Math.ceil(SEGS / 2), squares: BATCH.on ? 25 : 0, heightFn: ground.at, visY: (x, z, h) => laneVisY(x, z, hacVisY(x, z, dt2VisY(x, z, h))), colorFn, splatFn, textures: { ...TX, rock: TX.cliff, ...(TEX2612 ? rock2612(TX) : quietRock(TX.cliff, 'desert')), cobble: TX.concrete }, t2312: true });   // (QUIET-ROCK: the outcrops' flat rock the quiet granite, in the cliff tile's colour)
  R0.trapFixes = ground.fixed; R0.pits3 = ground.pits3;   // (DESERT-POLISH-3: the stray pools found, [x, z, points, kept])
  group.add(terrain.mesh);
  physics.terrain.addPatch(terrain, ox, oz);
  yield;   // (TITLE-LOAD: a step of the build: the loading card paints between steps, regions.js buildAsync)
  const H = (x, z) => terrain.heightAt(x, z);

  const R = {
    ...R0, id: 'desert', outdoor: true, group, lights: [], exits: [], searches: [], ballTargets: [], updaters,
    music: 'desert',
    env: { fog: '#eadcc6', sun: '#fff6ea', hemiSky: '#f2ece2', hemiGround: '#a68a72', sunI: 2.9, hemiI: 1.25, fogRange: [80, 280] },   // (WORLD-ART-10: a less orange light; LBA2's sand is a pale pinkish beige, #d0aa83 from above)
    terrain, H: (x, z) => H(x - ox, z - oz),
  };
  // (DESERT-POLISH-3, for tests/desert-polish3.mjs: the rock weight the ground is painted with, and the original's height, at a world point)
  R.rockWeight = (x, z) => { const lx = x - ox, lz = z - oz; return rockPaint(lx, lz, H(lx, lz), terrain.slopeAt(lx, lz)); };
  R.origHeight = (x, z) => origH(x - ox, z - oz);
  R.clearOfPlaces = (x, z) => { const lx = x - ox, lz = z - oz; return clearW(lx, lz, H(lx, lz), 1 - smoothstep(0, 0.2, Math.max(pavedAt(lx, lz), keshPave(lx, lz)))); };
  R.offLimits = (x, z) => offLimits(x - ox, z - oz);
  R.env.fogColor = new THREE.Color(R.env.fog);

  // --- the sea around it
  {
    const t = cloneTex(TX.sea); t.repeat.set(70, 70); t.wrapS = t.wrapT = THREE.RepeatWrapping;
    // (CITADEL-ORIG-2, the user 16.11: LBA2's bright turquoise sea on every Twinsun island: #7ac4e0 lit only → a paler
    //  tint lit, and the same texture glowing turquoise (its own map as the emissive map: no new texture, no new draw).
    //  From above, (59, 108, 151) on screen → (95, 169, 204); LBA2's (72, 167, 207))
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(1000, 1000), skyTinted(new THREE.MeshStandardMaterial({ map: t, color: '#d0fff0', emissive: '#70b8b8', emissiveMap: t, roughness: 0.25, metalness: 0.05 }), { emissive: true }));   // (P201: its glow follows the sky's hour)
    sea.rotation.x = -Math.PI / 2; sea.position.y = SEA_Y; sea.receiveShadow = true; group.add(sea);
    updaters.push((dt, time) => { t.offset.set(time * 0.006, time * 0.004); });
    const clear = W260.addSea({ R, terrain, ox, oz, level: SEA_Y, old: sea }); if (clear) coveShore(clear.U.uHeight.value, terrain, SEA_Y, THREE.DataUtils.toHalfFloat, THREE.DataUtils.fromHalfFloat);   // (DESERTCOVE-2212)
       // (WATER-265: Citadel's clear water round the island on High/Medium; this plane on Low)
  }

  const B = new Batch(group);
  const adobe = (tint) => tm('plasterWall', { color: tint, rough: 0.95 });
  const wood = tm('wood', { color: '#9a6a40' });
  const darkWood = tm('wood', { color: '#6a4528' });
  const plank = tm('planks', { color: '#d8b080' });
  const rope = pm('#c8b08a', 0.9);
  const iron = pm('#4a4440', 0.55, { metalness: 0.5 });
  const rust = pm('#8a5038', 0.8, { metalness: 0.3 });
  const teal = tm('teal', { rough: 0.55, metal: 0.3 });
  const concrete = tm('concrete', { color: '#d8d0c0' });
  const canvas = (c) => pm(c, 0.9, { side: THREE.DoubleSide });
  const dark = pm('#2a1c14', 0.95);

  // ================================================================ dock and pier
  // (DESERT-1812 D5: the original has open sea here: no wooden pier. The ferry lands on the inner quay, the basin's west
  //  arm (desertd5.js); the PORT LUDO board stands on the arm's west edge, read from the quay)
  if (D5) {
    const S = PORT_SIGN_D5, y = ARM.top, ry = Math.PI / 2 + ARM_RY, fx = Math.sin(ry), fz = Math.cos(ry), lx = Math.cos(ry), lz = -Math.sin(ry);
    const sg = new THREE.Mesh(emq(), new THREE.MeshStandardMaterial({ map: D73 ? pierSignTex() : signTex('KESH'), roughness: 0.8 }));
    sg.scale.set(1.6, 0.6, 1); sg.position.set(S.x, y + 2.1, S.z); sg.rotation.y = ry; group.add(sg);
    for (const k of [-0.6, 0.6]) rod(B, [S.x - fx * 0.05 + lx * k, y, S.z - fz * 0.05 + lz * k], [S.x - fx * 0.05 + lx * k, y + 2.4, S.z - fz * 0.05 + lz * k], 0.05, darkWood);
    R.reads = [{ id: D73 ? 'portludo' : 'kesh', ...W(S.x + fx * 1.1, S.z + fz * 1.1), r: 1.6 }];
  } else {
    const y = DOCK.deck, x0 = DOCK.x - 12, x1 = DOCK.x + 17, z = DOCK.z;
    for (let x = x0; x < x1; x += 1.1) B.add(bbox(1.05, 0.12, 3.6, 0.02, 1), plank, x + 0.55, y - 0.06, z, 0, 0, 0);
    for (let x = x0 + 0.5; x < x1; x += 3.2) for (const s of [-1, 1]) B.add(cyl(0.16, 0.18, 4.5, 8, 1), darkWood, x, y - 2.2, z + s * 1.7);
    for (const s of [-1, 1]) for (let x = x0 + 0.5; x < x1 - 1; x += 3.2) rod(B, [x, y, z + s * 1.75], [x, y + 0.9, z + s * 1.75], 0.05, darkWood);
    for (const s of [-1, 1]) B.add(tube([[x0 + 0.5, y + 0.85, z + s * 1.75], [(x0 + x1) / 2, y + 0.75, z + s * 1.75], [x1 - 2, y + 0.85, z + s * 1.75]], 0.03, 6, 1), rope, 0, 0, 0);
    { const xe = x0 + Math.ceil((x1 - x0) / 1.1 - 1e-9) * 1.1;   // (FEET-66B: to the last plank's end, 0.6 m past x1 over the sand: he walked 4 cm into it)
      col({ type: 'box', x: (x0 + xe) / 2, z, hw: (xe - x0) / 2, hd: 1.8, top: y, seeThrough: true }); }
    for (const s of [-1, 1]) col({ type: 'box', x: (x0 + x1) / 2, z: z + s * 1.85, hw: (x1 - x0) / 2, hd: 0.08, top: y + 1, noStand: true, seeThrough: true });
    // a sign
    const sg = new THREE.Mesh(emq(), new THREE.MeshStandardMaterial({ map: D73 ? pierSignTex() : signTex('KESH'), roughness: 0.8 }));   // (DESERT-73: PORT LUDO, Kesh under it)
    sg.scale.set(1.6, 0.6, 1); sg.position.set(x1 + 2, H(x1 + 2, z + 3.2) + 2.1, z + 3.2); sg.rotation.y = -Math.PI / 2; group.add(sg);
    rod(B, [x1 + 2.05, H(x1 + 2, z + 3.2), z + 2.6], [x1 + 2.05, H(x1 + 2, z + 3.2) + 2.4, z + 2.6], 0.05, darkWood);
    rod(B, [x1 + 2.05, H(x1 + 2, z + 3.2), z + 3.8], [x1 + 2.05, H(x1 + 2, z + 3.2) + 2.4, z + 3.8], 0.05, darkWood);
    // (DESERT-BAR: the island's boards and signs are read: story/desertlife.js. Each: where to stand, how near)
    R.reads = [{ id: D73 ? 'portludo' : 'kesh', ...W(x1 + 0.9, z + 3.2), r: 1.6 }];
  }
  R.dock = D5 ? { ...W(LANDING.x, LANDING.z), a: LANDING.a } : { ...W(DOCK.x - 2, DOCK.z), a: Math.PI / 2 };
  // a coil of rope on the pier (chapter 4: for Hesk's sand-yacht)
  {
    const rx = D5 ? ROPE_D5.x : DOCK.x + 6, rz = D5 ? ROPE_D5.z : DOCK.z - 1.2;   // (DESERT-1812 D5: on the quay, south of the landing)
    const coil = new THREE.Group(); coil.position.set(rx, D5 ? ARM.top : DOCK.deck, rz); group.add(coil);
    for (let k = 0; k < 4; k++) mesh(coil, new THREE.TorusGeometry(0.32 - k * 0.02, 0.05, 6, 18).rotateX(Math.PI / 2), rope, 0, 0.05 + k * 0.08, 0);
    R.rope = { ...W(rx, rz), setVisible(b) { coil.visible = !!b; } };
  }
  // the project ferry tied up at the pier (a simple hull; the full ferry model lives on Citadel)
  // (REVIEW-DESERT-ART b: the hull closed by its deck, sitting in the water; the cabin on the deck; the glowing disc
  //  under the hull gone — the hull was an open bowl seen as a white sliver under a floating box)
  const ferry = new THREE.Group(); ferry.position.set(DOCK.x - 6, SEA_Y - 0.5, DOCK.z - 4.2); group.add(ferry);
  if (D5) { ferry.position.set(FERRY_MOOR.x, SEA_Y - 0.5, FERRY_MOOR.z); ferry.rotation.y = FERRY_MOOR.ry; }   // (DESERT-1812 D5: along the arm's east face, her bow south to the harbour's mouth)
  // (VEHICLES-141: ORDER-141's ferrySmall in the old hull's frame: keel at y 0, along x, the cabin in the middle; its
  //  white hull, teal strake and red boot-top, the wheelhouse, rails and life rings. ?vehicles141=old: the old hull)
  const kf = geo613(KEY141, 'ferrySmall');
  if (DORANBOAT2112) mooredFerry2112(ferry, -0.5);   // (DORANBOAT-2112: Citadel's ferry, the one model of every route; 0.5 m off the arm's face for its fenders. ?doranboat2112=old)
  else if (kf) { const m = new THREE.Mesh(kf, mat613()); m.castShadow = true; m.receiveShadow = true; m.name = 'ferry141'; ferry.add(m); }
  else {
    const FB = new Batch(ferry);
    FB.add(lathe([[0.01, 0], [1.4, 0.15], [1.7, 0.9], [1.75, 1.6], [1.6, 1.66], [0.01, 1.66]], 20, 1), pm('#e8eef2', 0.4), 0, 0, 0, 0, 0, 0, 3.6, 1, 1);
    FB.add(cyl(1.62, 1.62, 0.06, 20, 1), plank, 0, 1.69, 0, 0, 0, 0, 3.55, 1, 1);   // the deck
    FB.add(cyl(1.78, 1.76, 0.16, 20, 1), teal, 0, 1.55, 0, 0, 0, 0, 3.6, 1, 1);     // the rubbing strake round the sheer
    FB.add(bbox(6.2, 1.3, 2.2, 0.15, 1), teal, 0, 2.37, 0);
    FB.add(bbox(5.8, 0.12, 2.6, 0.04, 1), pm('#2a3a44', 0.5), 0, 3.07, 0);
    FB.build();
  }
  R.ferry = { group: ferry, setVisible(b) { ferry.visible = !!b; } };

  // ================================================================ the village of Kesh
  const houseDoors = [];
  for (const [i, hd] of HOUSES.entries()) {
    // (DESERT-1812 D2: Tarra's house is the granite house S36, the kit's (desert1812/oasisd1.js builds it): its door here,
    //  the kit's door face, 0.9 m out for where he stands, as the others')
    if (hd.s36) {
      const sp = s36DoorSpots();
      if (sp) { const fx = Math.sin(hd.ry), fz = Math.cos(hd.ry); houseDoors.push({ x: sp.face.x + fx * 0.9, z: sp.face.z + fz * 0.9, house: i, tarra: !!hd.tarra, sill: { x: sp.face.x, z: sp.face.z }, ry: hd.ry }); }
      continue;
    }
    const du = hd.du ?? 0.6;   // (D2: the door's place along the front, as the original's door)
    const g = new THREE.Group(); const gy = (hd.y ?? H(hd.x, hd.z)) - 0.3;
    g.position.set(hd.x, gy, hd.z); g.rotation.y = hd.ry; group.add(g);
    const HB = new Batch(g);
    const body22 = houseBody2212(HB, i, 0.3);   // (DESERTHOUSES-2212: the house's own model, everything drawn from here down to the colliders; those, the door and its landing as before)
    if (!body22) {
    const wall = tm('stone', { color: hd.tint, rough: 0.92 });   // (KESH-ORIG: grey stone, as LBA2's)
    HB.add(bbox(hd.w, hd.h + 0.3, hd.d, 0.22, 2.2), wall, 0, (hd.h + 0.3) / 2, 0);
    // parapet with soft rounded corners, and the roof slab inside it
    for (const [px, pz, pw, pd] of parapetWalls(hd.w, hd.d)) HB.add(bbox(pw, 0.55, pd, 0.1, 2.2), wall, px, hd.h + 0.55, pz);
    HB.add(bbox(hd.w - 0.4, 0.1, hd.d - 0.4, 0.02, 2), tm('stone', { color: '#bcb8b0' }), 0, hd.h + 0.32, 0);   // (the flat roof: grey stone)
    // (DESERT-ART 1, CURATOR-27a: LBA2's village houses carry low round domes on their parapets (bodies 94-97), not
    //  Pueblo roof beams: two on the front parapet, one on the back's far half (clear of the rooftop jars), in the wall's
    //  own plaster: no draw call added. Faceted, as the original's)
    {
      const dome = cached('kesh-pdome', () => new THREE.SphereGeometry(1, 10, 3, 0, Math.PI * 2, 0, Math.PI / 2));
      const ring = cached('kesh-pdring', () => new THREE.CylinderGeometry(1, 1, 1, 10));
      for (const [u, s] of [[-hd.w / 4, 1], [hd.w / 4, 1], [hd.w / 4, -1]]) {
        const dz = s * (hd.d / 2 - 0.12), y = hd.h + 0.82;
        HB.add(ring, wall, u, y + 0.05, dz, 0, 0, 0, 0.72, 0.1, 0.36);
        HB.add(dome, wall, u, y + 0.1, dz, 0, 0, 0, 0.62, 0.5, 0.34);
      }
    }
    // (KESH-ORIG: LBA2's Kesh has one house under a gold ribbed dome: the big house on the plaza's north side, Tarra's)
    if (hd.tarra) {
      const gold = pm('#d8a838', 0.35, { metalness: 0.7 }), R0 = 1.9, y0 = hd.h + 0.37;
      HB.add(cyl(R0 + 0.12, R0 + 0.18, 0.5, 16, 1), wall, 0.4, y0 + 0.25, 0);   // the drum
      HB.add(cached('kesh-gdome', () => new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2)), gold, 0.4, y0 + 0.5, 0, 0, 0, 0, R0, R0 * 0.95, R0);
      for (let k = 0; k < 8; k++) HB.add(cached('kesh-grib', () => new THREE.TorusGeometry(1, 0.035, 4, 12, Math.PI / 2)), gold, 0.4, y0 + 0.5, 0, 0, k * Math.PI / 4, Math.PI / 2, R0 + 0.03, R0 * 0.95 + 0.03, R0 + 0.03);
      HB.add(cyl(0.06, 0.12, 0.6, 8, 0), gold, 0.4, y0 + 0.5 + R0 * 0.95 + 0.3, 0);   // the finial
    }
    // door: recessed, framed in wood, a plank leaf ajar
    HB.add(bbox(1.25, 2.15, 0.3, 0.04, 1), dark, du, 1.08, hd.d / 2 - 0.05);
    HB.add(bbox(1.45, 0.16, 0.38, 0.03, 1), wood, du, 2.2, hd.d / 2 + 0.02);
    for (const s of [-1, 1]) HB.add(bbox(0.14, 2.2, 0.36, 0.03, 1), wood, du + s * 0.68, 1.1, hd.d / 2 + 0.02);
    HB.add(bbox(0.95, 1.95, 0.08, 0.02, 0.6), plank, du - 0.15, 1.0, hd.d / 2 + 0.28, 0, -0.55, 0);
    // windows: small, deep, with wooden shutters (D2: a house's own list, [u] or [u, y], none within 1.25 m of its door)
    for (const wv of hd.win ?? [-hd.w / 2 + 1.1, -hd.w / 2 + 2.4]) {
      const [wx, wy] = Array.isArray(wv) ? wv : [wv, 2.0];
      if (hd.win ? Math.abs(wx - du) < 1.25 && wy < 3 : wx > 0.1) continue;
      HB.add(bbox(0.7, 0.8, 0.3, 0.03, 1), dark, wx, wy, hd.d / 2 - 0.05);
      HB.add(bbox(0.86, 0.1, 0.34, 0.02, 1), wood, wx, wy - 0.45, hd.d / 2 + 0.03);
      HB.add(bbox(0.38, 0.8, 0.05, 0.01, 0.6), pm(hd.awning || '#3a7a9a', 0.7), wx - 0.6, wy, hd.d / 2 + 0.12, 0, 0.5, 0);
    }
    // outside stair to the roof (steps you can climb)
    if (hd.stair) {
      const s = hd.stair, n = 6, sx = s * (hd.w / 2 + 0.55);
      for (let k = 0; k < n; k++) {
        const y = (k + 1) * (hd.h + 0.3) / n, zz = hd.d / 2 - 0.5 - k * (hd.d - 1.0) / n;
        HB.add(bbox(1.0, y, (hd.d - 1.0) / n + 0.02, 0.05, 2.2), stepMat(wall), sx, y / 2, zz);   // (P139a: ?fortstairs=calm)
      }
    }
    // rooftop: jars, a ladder top, a clothesline
    for (let k = 0; k < 3; k++) HB.add(lathe([[0.01, 0], [0.22, 0.04], [0.3, 0.3], [0.18, 0.55], [0.15, 0.62], [0.17, 0.66]], 12, 0), pm(['#c86a3a', '#d8a050', '#a85030'][k], 0.85), -hd.w / 2 + 0.7 + k * 0.6, hd.h + 0.37, -hd.d / 2 + 0.7);
    // an awning over the door on striped cloth
    if (hd.awning) {
      const aw = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.4), new THREE.MeshStandardMaterial({ map: awningTex(hd.awning, '#f4e8d0'), side: THREE.DoubleSide, roughness: 0.9 }));
      aw.position.set(du, 2.75, hd.d / 2 + 0.65); aw.rotation.x = -Math.PI / 2 + 0.35; aw.castShadow = true; g.add(aw);
      // (AWNING-317: the rods ran 4 cm up through the cloth's front edge (2.513 there): each now ends in a turned knob whose
      //  collar takes the edge, the ball over it)
      if (AWNING317) for (const s of [-1, 1]) {
        const kx = du + s * 1.15, kz = hd.d / 2 + 1.3, ky = 2.505;
        rod(HB, [kx, 0, kz], [kx, ky + KNOB_IN * 0.06, kz], 0.04, wood);
        HB.add(knobGeo(0.04, 0.06), wood, kx, ky, kz);
        site('desert', 'Kesh house awning ' + i, [kx, ky, kz], g);
      }
      else for (const s of [-1, 1]) rod(HB, [du + s * 1.15, 0, hd.d / 2 + 1.3], [du + s * 1.15, 2.55, hd.d / 2 + 1.3], 0.04, wood);
    }
    }
    HB.build();
    // colliders (body, stair)
    const cs = Math.cos(hd.ry), sn = Math.sin(hd.ry);
    const wpos = (lx, lz) => ({ x: hd.x + cs * lx + sn * lz, z: hd.z - sn * lx + cs * lz });
    col({ type: 'box', ...wpos(0, 0), hw: hd.w / 2, hd: hd.d / 2, rot: hd.ry, top: gy + hd.h + 0.87, ...(hd.noRoof ? { noStand: true } : {}) });   // (D2 noRoof: no one on its roof; FEET-66B: at the parapet's drawn top: 7 cm under it, where the stair's roof lets him onto it)
    if (hd.stair) {
      const s = hd.stair, n = 6;
      for (let k = 0; k < n; k++) {
        const y = (k + 1) * (hd.h + 0.3) / n, zz = hd.d / 2 - 0.5 - k * (hd.d - 1.0) / n;
        col({ type: 'box', ...wpos(s * (hd.w / 2 + 0.55), zz), hw: 0.5, hd: (hd.d - 1.0) / n / 2 + 0.01, rot: hd.ry, top: gy + y });
      }
      col({ type: 'box', ...wpos(0, 0), hw: hd.w / 2 - 0.25, hd: hd.d / 2 - 0.25, rot: hd.ry, top: gy + hd.h + 0.37 });
    }
    houseDoors.push({ ...wpos(du, hd.d / 2 + 0.9), house: i, tarra: !!hd.tarra, sill: wpos(du, hd.d / 2), ry: hd.ry });   // (ISLE-HOMES: the door's own place and facing: its room, ihomes.js)
    // (WORLD-80: registered, so tools/worldscore.mjs can match the original's village houses to ours; the door's sill
    //  is 0.3 m under the ground, as the house stands 0.3 m into the sand)
    fitAdd({ region: 'desert', name: 'house kesh' + i, x: ox + hd.x, z: oz + hd.z, ry: hd.ry, oy: gy, w: hd.w, d: hd.d, base: 0, plinth: 0.35, floor: 0.3, steps: 0.6, openings: [{ side: 'front', kind: 'door', x0: du - 0.75, x1: du + 0.75, y0: 0, y1: 2.6 }] });
  }
  roofClear(R, physics.terrain, { house: HOUSES.find((d) => d.noRoof && d.d < 2), ox, oz });   // (DESERTSEAM-2112: the camera off S39's roof)
  R.houseDoors = houseDoors.map((d) => ({ ...W(d.x, d.z), house: d.house, tarra: d.tarra, sill: W(d.sill.x, d.sill.z), ry: d.ry }));

  // market stall on the plaza
  {
    const sx = STALL.x, sz = STALL.z, gy = H(sx, sz);
    const SB = new Batch(group);
    SB.add(bbox(2.8, 0.9, 1.0, 0.04, 1), wood, sx, gy + 0.45, sz);
    // (AWNING-317: the canvas below runs 2.45 − 0.121 z over the posts: the back ones stopped 10 cm under it. Each post
    //  now ends in a turned capital set to the canvas's slope, its top 8 mm under the cloth)
    if (AWNING317) for (const [dx, dz] of [[-1.3, -0.45], [1.3, -0.45], [-1.3, 0.45], [1.3, 0.45]]) {
      const yt = 2.45 - 0.1206 * dz - 0.008, ch = capH(0.05), a = 0.12, ph = yt - 0.03;
      SB.add(cyl(0.05, 0.05, ph, 6, 0), darkWood, sx + dx, gy + ph / 2, sz + dz);
      SB.add(capGeo(0.05), darkWood, sx + dx, gy + yt - ch * Math.cos(a), sz + dz - ch * Math.sin(a), a, 0, 0);
      site('desert', 'Kesh market stall post', [sx + dx, gy + yt, sz + dz], group);
    }
    else for (const [dx, dz] of [[-1.3, -0.45], [1.3, -0.45], [-1.3, 0.45], [1.3, 0.45]]) SB.add(cyl(0.05, 0.05, 2.4, 6, 0), darkWood, sx + dx, gy + 1.2, sz + dz);
    for (let k = 0; k < 7; k++) SB.add(lathe([[0.01, 0], [0.12, 0.02], [0.16, 0.18], [0.08, 0.3], [0.09, 0.34]], 10, 0), pm(['#c86a3a', '#3a7a9a', '#d8a050'][k % 3], 0.7), sx - 1.1 + k * 0.36, gy + 0.9, sz - 0.15);
    SB.build();
    const aw = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshStandardMaterial({ map: awningTex('#2f7a9a', '#f4e8d0'), side: THREE.DoubleSide }));
    aw.position.set(sx, gy + 2.45, sz); aw.rotation.x = -Math.PI / 2 + 0.12; aw.castShadow = true; aw.name = 'stall awning'; group.add(aw);
    // (STALL-1212, the owner's play 12.12, a photo: Twinsen stood inside the counter beside Brosk, his head through the
    //  canvas, and no key moved him. The counter's box stopped at 0.95 m, so a jump at it carried him over its edge and
    //  he came down inside it; there the counter pushed him out behind, into Brosk (0.77 m wide, 0.08 m from its back),
    //  and Brosk pushed him back in. The stall is one solid now, up to just under its canvas: no jump lands in it.
    //  ?stall1212=old: the counter's height as before)
    col({ type: 'box', x: sx, z: sz, hw: 1.45, hd: 0.55, top: gy + (STALL1212 ? 2.2 : 0.95), noStand: true, seeThrough: true });
    // (AWNING-1212, owner's rule J: the canvas never hides Twinsen or the one talking to him. It fades to a quarter while
    //  the line from the lens to his chest or head (or, in a talk, to the speaker's head) passes through it, as the
    //  Zeelich derrick and porches fade. ?awning1212=old: always opaque)
    if (AWNING1212) { aw.userData.keep = true; awningFade(aw, updaters, AWNINGHEAD2212); }
    // (CAM-COVER, release audit v75 F-8: the awning is a scenery volume for the play camera, as the research post's are —
    //  passed through while he stands under it: by the trader the camera stood over it, the cloth between it and him)
    roomOcc(R, physics.terrain).add({ kind: 'box', x: ox + sx, z: oz + sz, hw: 1.65, hd: 0.85, y0: gy + 2.25, y1: gy + 2.7, walkUnder: true, name: 'stall awning' });
  }

  // ================================================================ S38, Baldino's tall house (desert73.js BALDINO)
  // A narrow two-storey house of Kesh's grey stone on the plaza's north-west corner: a string course between the storeys,
  // the parapet's low domes, small deep windows (the upper storey's shutters closed: nobody lives there now), the door
  // to the plaza shut (its board and line: ihomes.js EXCEPT 'kesh-baldino'), and on the roof Baldino's telescope on a
  // stone drum, its brass tube raised to the sky. Everything in the island's batch B (one merge per material); one solid
  // box to the parapet's top (no roof to stand on), the door's step a floor.
  {
    const { x: bx, z: bz, w, h, ry } = BALDINO, d = w, cs = Math.cos(ry), sn = Math.sin(ry);
    const at = (lx, lz) => [bx + cs * lx + sn * lz, bz - sn * lx + cs * lz];
    const gs = [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]].map(([a, b]) => { const [x, z] = at(a * w / 2, b * d / 2); return H(x, z); });
    const gy = Math.max(...gs), low = Math.min(...gs) - 0.6;
    const wall = tm('stone', { color: '#d4d0c8', rough: 0.92 }), roofStone = tm('stone', { color: '#bcb8b0' }), shutter = pm('#2f7a9a', 0.7), brass = brassM();
    const add = (geo, mat, lx, y, lz, yaw = 0, sx = 1, sy = sx, sz = sx) => { const [x, z] = at(lx, lz); B.add(geo, mat, x, y, z, 0, ry + yaw, 0, sx, sy, sz); };
    // a face's point: u along it (left to right seen from outside), v out of it
    const FACE = { front: [0, (u, v) => [u, d / 2 + v]], back: [Math.PI, (u, v) => [-u, -d / 2 - v]], right: [Math.PI / 2, (u, v) => [w / 2 + v, -u]], left: [-Math.PI / 2, (u, v) => [-w / 2 - v, u]] };
    const onFace = (side, u, v, geo, mat, y) => { const [yaw, p] = FACE[side], [lx, lz] = p(u, v); add(geo, mat, lx, y, lz, yaw); };
    const s38 = baldino2212(B, bx, gy, bz, ry);   // (DESERTHOUSES-2212: its body, windows, door and jars from its own model; the dome, the telescope, the colliders as before)
    if (!s38) {
    add(bbox(w, gy + h - low, d, 0.22, 2.2), wall, 0, (gy + h + low) / 2, 0);
    add(bbox(w + 0.14, 0.18, d + 0.14, 0.03, 1), roofStone, 0, gy + h * 0.52, 0);   // the string course
    for (const [px, pz, pw, pd] of parapetWalls(w, d)) add(bbox(pw, 0.55, pd, 0.1, 2.2), wall, px, gy + h + 0.25, pz);
    add(bbox(w - 0.4, 0.1, d - 0.4, 0.02, 2), roofStone, 0, gy + h + 0.02, 0);
    // the parapet's low domes (Kesh's, desert.js HOUSES): two on the front, one on the back's west half
    const dome = cached('kesh-pdome', () => new THREE.SphereGeometry(1, 10, 3, 0, Math.PI * 2, 0, Math.PI / 2));
    const ring = cached('kesh-pdring', () => new THREE.CylinderGeometry(1, 1, 1, 10));
    for (const [u, sgn] of [[-w / 4, 1], [w / 4, 1], [-w / 4, -1]]) {
      const lz = sgn * (d / 2 - 0.12), y = gy + h + 0.52;
      add(ring, wall, u, y + 0.05, lz, 0, 0.72, 0.1, 0.36);
      add(dome, wall, u, y + 0.1, lz, 0, 0.62, 0.5, 0.34);
    }
    // the door: recessed, framed in wood, its leaf shut; the sill's step before it
    onFace('front', 0, -0.05, bbox(1.25, 2.15, 0.3, 0.04, 1), dark, gy + 1.08);
    onFace('front', 0, 0.02, bbox(1.45, 0.16, 0.38, 0.03, 1), wood, gy + 2.2);
    for (const s of [-1, 1]) onFace('front', s * 0.68, 0.02, bbox(0.14, 2.2, 0.36, 0.03, 1), wood, gy + 1.1);
    onFace('front', 0, 0.04, bbox(1.2, 2.1, 0.08, 0.02, 0.6), plank, gy + 1.05);
    onFace('front', 0, 0.32, bbox(1.7, 0.16, 0.6, 0.02, 1), roofStone, gy + 0.02);
    }
    { const [sx, sz] = at(0, d / 2 + 0.32); col({ type: 'box', x: sx, z: sz, hw: 0.85, hd: 0.3, rot: ry, top: gy + 0.1, seeThrough: true, deck: true }); }
    // windows: small and deep; on the ground floor beside the door one shutter open, the upper storey's shut
    const win = (side, u, y, open) => { if (s38) return;
      onFace(side, u, -0.05, bbox(0.7, 0.8, 0.3, 0.03, 1), dark, y);
      onFace(side, u, 0.03, bbox(0.86, 0.1, 0.34, 0.02, 1), wood, y - 0.45);
      if (open) { const [yaw, p] = FACE[side], [lx, lz] = p(u - 0.6, 0.12); add(bbox(0.38, 0.8, 0.05, 0.01, 0.6), shutter, lx, y, lz, yaw + 0.5); }
      else onFace(side, u, 0.11, bbox(0.74, 0.84, 0.06, 0.01, 0.6), shutter, y);
    };
    const y1 = gy + 2.0, y2 = gy + h * 0.52 + 1.4;
    win('front', -1.9, y1, true); win('front', 1.9, y1, false);
    for (const u of [-1.4, 1.4]) win('front', u, y2, false);
    for (const side of ['left', 'right', 'back']) { win(side, 0.9, y1, false); win(side, -0.6, y2, false); }
    // the roof: jars by the front parapet; the telescope on its drum at the back's east corner, its tube raised to the
    // north-east sky (pivot 0.4 of the way up the tube; its top at 7.9 m)
    if (!s38) for (let k = 0; k < 2; k++) add(lathe([[0.01, 0], [0.22, 0.04], [0.3, 0.3], [0.18, 0.55], [0.15, 0.62], [0.17, 0.66]], 12, 0), pm(['#c86a3a', '#d8a050'][k], 0.85), -w / 2 + 0.8 + k * 0.62, gy + h + 0.07, d / 2 - 0.7);
    // (DESERT-1812 D2: the domed house (19): Kesh's gold ribbed dome is this one's now, on the roof's middle, as the
    //  original's; the telescope in the roof's back corner beside it)
    if (BALDINO.dome) {
      const gold = pm('#d8a838', 0.35, { metalness: 0.7 }), R0 = 1.6, y0 = gy + h + 0.07, [cx, cz] = at(0, 0);
      B.add(cyl(R0 + 0.12, R0 + 0.18, 0.5, 16, s38 ? 4.4 : 1), s38 || wall, cx, y0 + 0.25, cz);   // the drum
      B.add(cached('kesh-gdome', () => new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2)), gold, cx, y0 + 0.5, cz, 0, 0, 0, R0, R0 * 0.95, R0);
      for (let k = 0; k < 8; k++) B.add(cached('kesh-grib', () => new THREE.TorusGeometry(1, 0.035, 4, 12, Math.PI / 2)), gold, cx, y0 + 0.5, cz, 0, k * Math.PI / 4, Math.PI / 2, R0 + 0.03, R0 * 0.95 + 0.03, R0 + 0.03);
      B.add(cyl(0.06, 0.12, 0.6, 8, 0), gold, cx, y0 + 0.5 + R0 * 0.95 + 0.3, cz);   // the finial
    }
    {
      const [tx, tz] = BALDINO.dome ? [2.05, -2.05] : [1.2, -1.2], top = gy + h + 0.07, piv = top + 0.7, tilt = 0.9, yaw = -0.7, L = 2.0;
      add(cyl(0.55, 0.62, 0.25, 12, 1), roofStone, tx, top + 0.125, tz);
      add(cyl(0.08, 0.11, 0.45, 8, 0), iron, tx, top + 0.475, tz);
      for (const s of [-1, 1]) add(bbox(0.05, 0.36, 0.08, 0, 1), iron, tx + s * 0.19, piv - 0.05, tz, 0);
      // the tube's axis: up and toward the house's north-east (local), turned with the house
      const ax = -Math.sin(tilt) * Math.sin(yaw), ay = Math.cos(tilt), az = -Math.sin(tilt) * Math.cos(yaw), off = L / 2 - 0.4 * L;
      const [cx, cz] = at(tx + ax * off, tz + az * off), [ox2, oz2] = at(tx + ax * (L * 0.6 - 0.12), tz + az * (L * 0.6 - 0.12)), [ex, ez] = at(tx - ax * (L * 0.4 + 0.08), tz - az * (L * 0.4 + 0.08));
      B.add(cyl(0.13, 0.17, L, 10, 0), brass, cx, piv + ay * off, cz, -tilt, ry + yaw, 0);
      B.add(cyl(0.2, 0.2, 0.22, 10, 0), brass, ox2, piv + ay * (L * 0.6 - 0.12), oz2, -tilt, ry + yaw, 0);   // the objective's hood
      B.add(cyl(0.05, 0.05, 0.18, 6, 0), iron, ex, piv - ay * (L * 0.4 + 0.08), ez, -tilt, ry + yaw, 0);   // the eyepiece
    }
    // (to the parapet's top; noStand: no roof to stand on, and a save made on this ground before the house stood here
    //  loads him on the sand in it, not on its roof: main.js unwedge puts him out beside it, jetpack.js afterLoad back
    //  at the island's spawn from its middle)
    col({ type: 'box', x: bx, z: bz, hw: w / 2, hd: d / 2, rot: ry, top: gy + h + 0.52, noStand: true });
    R.baldino = { ...W(bx, bz), gy, door: { ...W(...at(0, d / 2 + 0.9)), sill: W(...at(0, d / 2 + 0.05)), y: gy, ry } };
    fitAdd({ region: 'desert', name: 'house baldino', x: ox + bx, z: oz + bz, ry, oy: gy, w, d, base: low - gy, plinth: 0.1, floor: 0.02, steps: 0.6,
      openings: [{ side: 'front', kind: 'door', x0: -0.75, x1: 0.75, y0: 0, y1: 2.3 }, ...[-1.9, 1.9].map((u) => ({ side: 'front', kind: 'window', x0: u - 0.45, x1: u + 0.45, y0: 1.5, y1: 2.45 }))] });
  }

  // ================================================================ the oasis: pond, palms, reeds
  const oasisY = H(OASIS.x, OASIS.z);
  // (OLD-WATER: the pond's water in the gorge river's kind, see-through over the bed, oldwater.js; `?oldwater=old` the
  //  flat blue disc. The disc, its levels and everything else here as they were)
  // (DESERT-1812 D1: the pool the original's outline, not a disc: its water and its mud are meshes of it (oasisd1.js
  //  poolGeometry), flat in the ground's plane; the water's bed the ground, the mud's level over it inside its outline)
  const bedH = OD1 ? (x, z) => (poolSdX(x, z) < 0.7 ? Math.max(H(x, z), oasisY + 0.04) : H(x, z)) : H;
  const ow = OW354 ? (OD1 ? oasisWater(bedH, OASIS, 12.5, { y: oasisY + 0.04, r: 0 }, W(0, 0)) : oasisWater(H, OASIS, OASIS.r + 2.5, { y: oasisY + 0.04, r: OASIS.r + 1.5 }, W(0, 0))) : null;
  const pond = new THREE.Mesh(OD1 ? poolGeometry(0, true) : new THREE.CircleGeometry(OASIS.r + 0.8, 40), ow ? ow.mat : new THREE.MeshStandardMaterial({ color: '#3a9ab8', roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.88 }));
  if (!OD1) pond.rotation.x = -Math.PI / 2;
  pond.position.set(OASIS.x, oasisY + 0.15, OASIS.z); pond.receiveShadow = !ow || !!ow.shadow; pond.name = 'oasis pond'; group.add(pond);
  if (ow) updaters.push(ow.update);
  const mud = new THREE.Mesh(OD1 ? poolGeometry(0.7, false) : new THREE.CircleGeometry(OASIS.r + 1.5, 40), pm('#8a6a48', 1));
  if (!OD1) mud.rotation.x = -Math.PI / 2;
  else {   // (D1: the mud laid on the ground where the ground is just under its level, 1.5 cm over it; where the ground falls
    //  away from it (the pool's south tip, the beach) under the sand: a sheet over a falling beach stood up to 6 cm over
    //  his feet between the terrain's triangles)
    const ps = mud.geometry.attributes.position, lv = oasisY + 0.04;
    for (let i = 0; i < ps.count; i++) { const h = H(OASIS.x + ps.getX(i), OASIS.z + ps.getZ(i)); ps.setY(i, (h > lv - 0.06 ? Math.min(lv, h + 0.015) : h - 0.04) - lv); }
    mudUnder(ps, { ox: OASIS.x, oz: OASIS.z, lv, H, sd: poolSdX });   // (DESERTSEAM-2112: no slivers past the pool's outline)
    ps.needsUpdate = true; mud.geometry.computeBoundingSphere();
  }
  mud.position.set(OASIS.x, oasisY + 0.04, OASIS.z); group.add(mud);
  if (OD1) for (const [cx, cz, r] of POOL_COL) col({ type: 'cyl', x: cx, z: cz, r, top: oasisY + 2.2, noStand: true, seeThrough: true });   // (D1: circles over the water, 0.6 m in from its edge)
  else col({ type: 'cyl', x: OASIS.x, z: OASIS.z, r: OASIS.r + 0.2, top: oasisY + 2.2, noStand: true, seeThrough: true });
  const palms = [];
  {
    const trunkG = palmTrunkG(), frond = frondG();
    const trunkM = pm('#b89068', 0.9);
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * Math.PI * 2 + rr() * 0.4, d = OASIS.r + 2.2 + rr() * 2.5;
      let px = OASIS.x + Math.cos(a) * d, pz = OASIS.z + Math.sin(a) * d; const s = 0.85 + rr() * 0.35;
      // (DESERT-1812 D1: the original's three palms on their spots, the first three; the other six are drawn and not
      //  planted, so everything placed after them keeps its place)
      if (OD1) { if (i >= POOL_PALMS.length) { rr(); for (let k = 0; k < 8; k++) rr(); rr(); continue; } [px, pz] = POOL_PALMS[i]; }
      const N = palm142(i % 3);   // (NATURE-142 part 2: ORDER-142's palm, the variant by its number; null: the old one)
      const g = new THREE.Group(); g.position.set(px, H(px, pz) - 0.1, pz); g.rotation.y = rr() * 6; g.scale.setScalar(N ? s * PALM142_K : s); group.add(g);
      const PB = new Batch(g);
      if (N) PB.add(N.trunk, woodMat(N)); else for (const [geo, x, y] of trunkG) PB.add(geo, trunkM, x, y, 0, 0, 0, -0.06);
      const [trunk] = PB.build();
      const crown = new THREE.Group(); if (N) crown.position.copy(N.pivot); else crown.position.set(0.55, 5.6, 0); g.add(crown);
      const leafMat = N ? PALM142_LEAF() : pm('#5a8a3a', 0.8, { side: THREE.DoubleSide });
      // (PERF-CALLS: the crown's 8 fronds in one mesh in the crown's space — they only ever move with the crown (its sway
      //  below): 8 draws → 1 per palm, the same triangles where they were; the crown is a moving part (keep))
      const fl = [];
      for (let k = 0; k < 8; k++) fl.push([frond, new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, k / 8 * Math.PI * 2 + rr() * 0.3, 0.15))]);   // (drawn either way: the rest keep their places)
      const f = new THREE.Mesh(N ? N.crown : mergeGeos(fl, false), leafMat); f.castShadow = true; crown.add(f); crown.userData.keep = true;
      palms.push({ g, crown, trunk, head: f, n2212: N?.own ? { v: i % 3 } : null, leafMat, ph: rr() * 6, n142: !!N, top: N ? N.top * s * PALM142_K : 6 });
      // (ADV-2: the one palm in front of the pump's gearbox is left out, so the ball and the eye reach the gears from
      // the village side; its random draws still happen, so everything placed after it stays where it was)
      if (px < PUMP.x - 1.5 && px > PUMP.x - 7 && Math.abs(pz - PUMP.z) < 2.6) { g.visible = false; continue; }
      // (BALDINO-HOUSE: likewise the one on the track north, 0.8 m off Baldino's east wall: a trunk there left a gap he
      //  could catch in)
      if (baldinoOut(px, pz) < 1.5 + 0.3 * s) { g.visible = false; continue; }
      const P = palms[palms.length - 1];
      col({ type: 'cyl', x: px, z: pz, r: P.n142 ? 0.24 * s * PALM142_K : 0.3 * s, top: P.n142 ? H(px, pz) - 0.1 + P.top : H(px, pz) + 6, seeThrough: true });   // (NATURE-142 part 2: the new trunk's foot, 0.21 m, and its crown's top)
    }
    updaters.push((dt, t) => { for (const p of palms) p.crown.rotation.x = Math.sin(t * 0.9 + p.ph) * 0.04; });
  }
  // (DESERT-1812 D1: the pool's edge is its outline: rimPt(dx, dz, k) the point on the water's edge toward (dx, dz) from
  //  its middle at this level, k m out (story/steam.js's jar); sani, Sani's place at the full pool (story/dig.js); pour,
  //  beside the pipe's end (PUZZLES-205))
  const d1Oasis = OD1 ? {
    rimPt(dx, dz, k = 0) { const a = Math.atan2(dz, dx), e = poolRim(a, 0), s = 0.25 + 0.75 * (this.level || 0), t = Math.hypot(e.x - OASIS.x, e.z - OASIS.z) * s + k;
      return W(OASIS.x + Math.cos(a) * t, OASIS.z + Math.sin(a) * t); },
    sani: { ...W(POOL_BANK.sani[0], POOL_BANK.sani[1]), a: POOL_BANK.sani[2] },
    pour: W(POOL_BANK.pour[0], POOL_BANK.pour[1]),
  } : {};
  R.oasis = {
    ...W(OASIS.x, OASIS.z), r: OASIS.r, level: 0, ...d1Oasis,
    setLevel(k) {
      this.level = k;
      pond.scale.setScalar(0.25 + 0.75 * k); pond.position.y = oasisY + 0.05 + 0.25 * k; pond.visible = k > 0.02;
      mud.material.color.set(k > 0.5 ? '#6a5a3a' : '#9a7a52');
      for (const p of palms) if (!p.n142) p.leafMat.color.set(k > 0.5 ? '#4a8a34' : '#8a8a4a');
      if (N142B) greenTint(PALM142_LEAF(), k > 0.5 ? '#ffffff' : '#e8d49a');   // (NATURE-142 part 2: every new palm's fronds, the old ones' rule: green with water)
      R.blendFar?.tint(new THREE.Color(k > 0.5 ? '#ffffff' : '#e8d49a'));   // (DESERTBLEND-2212: those in the shrubs' batch)
      greenLevel(terrain.mesh, k);   // (DESERTGREEN-2112: the grass round it, straw to green)
    },
  };
  R.oasis.setLevel(0.15);
  // PUZZLES-205 (story/steam.js): where the pump's pipe ends over the pond, 6.4 m out from its middle (the tube below): the
  // water it pours in has not yet lain on the pond's warm bed. With the switch on, the pour is drawn while the pump runs:
  // a short stream and a ring spreading on the water, one material (2 draws, only with ?puzzles205=1)
  R.oasisPipe = { ...W(PIPE_OUT.x, PIPE_OUT.z), y: oasisY + 0.6 };
  if (P205) {
    const wm = new THREE.MeshBasicMaterial({ color: '#d8f4ff', transparent: true, opacity: 0.7, depthWrite: false });
    const pd = OD1 ? Math.hypot(PIPE_OUT.x - PIPE_J.x, PIPE_OUT.z - PIPE_J.z) : 1;
    const sx = OD1 ? PIPE_OUT.x + (PIPE_OUT.x - PIPE_J.x) / pd * 0.06 : OASIS.x + 5.05, sz = OD1 ? PIPE_OUT.z + (PIPE_OUT.z - PIPE_J.z) / pd * 0.06 : OASIS.z + 4.04, top = oasisY + 0.6, low = oasisY + 0.28;
    const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, top - low, 8, 1, true), wm);
    stream.position.set(sx, (top + low) / 2, sz); group.add(stream);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.3, 20), wm);
    ring.rotation.x = -Math.PI / 2; ring.position.set(sx, low + 0.03, sz); group.add(ring);
    stream.visible = ring.visible = false;
    if (POUR2412 && OD1) {
      stream.removeFromParent(); ring.removeFromParent();
      const pour = pumpPour(group, PIPE_OUT.x, top, PIPE_OUT.z, sx - PIPE_OUT.x, sz - PIPE_OUT.z, () => Math.max(pond.position.y, H(sx, sz)));
      R.oasisPour = pour; updaters.push((dt, t) => pour.update(dt, t, !!R.pump?.running, R.oasis.level > 0.8));
    } else {
    R.oasisPour = { stream, ring };   // (for the test's draw count)
    updaters.push((dt, t) => {
      const on = !!R.pump?.running && R.oasis.level > 0.8;
      stream.visible = ring.visible = on;
      if (!on) return;
      const u = (t * 0.9) % 1; ring.scale.setScalar(0.6 + 1.6 * u); wm.opacity = 0.75 - 0.25 * u;
    });
    }
  }

  // ================================================================ the wind-pump (three seized gears)
  const pumpGy = H(PUMP.x, PUMP.z);
  yield;   // (TITLE-LOAD: a step of the build: the loading card paints between steps, regions.js buildAsync)
  const wheel = new THREE.Group();
  const gears = [];
  {
    const PB = new Batch(group);
    const h = 9.5, b = 1.6;
    const legs = [[-b, -b], [b, -b], [b, b], [-b, b]];
    // (POLE-512: the deck below is at h - 0.3, 12 cm thick. The four legs ran on to h, 24 cm up through it beside the pump's
    //  head; now each stops on its own line at the deck's underside, h - 0.36, 0.45 m out from its middle (0.25 m in from its edge). ?pole512=old: to h)
    const legTop = POLE512_OLD ? 1 : (h - 0.36) / h;
    for (const [lx, lz] of legs) member(PB, [PUMP.x + lx, pumpGy, PUMP.z + lz], [PUMP.x + lx * (1 - 0.75 * legTop), pumpGy + h * legTop, PUMP.z + lz * (1 - 0.75 * legTop)], 0.12, rust);
    for (let k = 1; k < 5; k++) {
      const y = pumpGy + k * 1.9, f = 1 - (k * 1.9) / h * 0.75;
      for (let i = 0; i < 4; i++) { const [ax, az] = legs[i], [bx, bz] = legs[(i + 1) % 4]; member(PB, [PUMP.x + ax * f, y, PUMP.z + az * f], [PUMP.x + bx * f, y, PUMP.z + bz * f], 0.07, rust); }
    }
    PB.add(bbox(1.4, 0.12, 1.4, 0.02, 1), plank, PUMP.x, pumpGy + h - 0.3, PUMP.z);
    PB.add(bbox(0.7, 0.6, 1.1, 0.06, 1), iron, PUMP.x, pumpGy + h + 0.1, PUMP.z);
    // the tail vane
    PB.add(bbox(2.4, 0.08, 0.08, 0.01, 1), iron, PUMP.x + 1.4, pumpGy + h + 0.15, PUMP.z);
    PB.add(bbox(0.05, 1.0, 1.4, 0.01, 1), pm('#c84a3a', 0.7), PUMP.x + 2.6, pumpGy + h + 0.2, PUMP.z);
    // the pump rod, the tank on stilts, a pipe to the pond
    PB.add(cyl(0.05, 0.05, h - 0.4, 6, 0), iron, PUMP.x, pumpGy + (h - 0.4) / 2, PUMP.z);
    const tk = PUMP_TANK;   // (south-east of the tower: out of the line from the village side to the gearbox)
    for (const [dx, dz] of [[-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [-0.9, 0.9]]) PB.add(cyl(0.1, 0.1, 3.4, 6, 0), darkWood, tk.x + dx, pumpGy + 1.7, tk.z + dz);
    PB.add(cyl(1.25, 1.25, 1.8, 18, 1.5, false), tm('planks', { color: '#b88a5a' }), tk.x, pumpGy + 4.3, tk.z);
    for (const y of [3.6, 5.0]) PB.add(new THREE.TorusGeometry(1.27, 0.04, 6, 24).rotateX(Math.PI / 2), iron, tk.x, pumpGy + y, tk.z);
    // (down to a joint at hand height on the flat east of the oasis basin, then into the basin: PIPE_J, ADV-2)
    const pipePts = [[tk.x - 0.6, pumpGy + 3.5, tk.z - 0.6], [PIPE_J.x, H(PIPE_J.x, PIPE_J.z) + 0.9, PIPE_J.z], [PIPE_OUT.x, oasisY + 0.6, PIPE_OUT.z]];
    PB.add(tube(pipePts, 0.09, 6, 1), iron, 0, 0, 0);
    R.pipeTrestles = pipeTrestles({ B: PB, col, H, wood: darkWood, pts: pipePts, keep: [[PIPE_J.x, PIPE_J.z, 1.8]] });   // (DESERTPLAY-2112: the pipe on two trestles, not in the air; ?desertplay2112=old-pipe)
    PB.build();
    col({ type: 'box', x: PUMP.x, z: PUMP.z, hw: b, hd: b, top: pumpGy + 9, noStand: true, seeThrough: true });
    col({ type: 'cyl', x: tk.x, z: tk.z, r: 1.3, top: pumpGy + 5.2, noStand: true, seeThrough: true });
    // (REVIEW-DESERT-ART e: the pipe where it runs low enough to walk into — from about 2 m up on its way down from the
    //  tank, through the joint, to the basin — is solid, a thin rail: he was walked through it at the joint. Under its
    //  high end by the tank he still passes; the joint stays at hand height to push home)
    {
      const jy = H(PIPE_J.x, PIPE_J.z), ax = tk.x - 0.6, az = tk.z - 0.6, t = 0.55;
      const seg = (x0, z0, x1, z1, top) => col({ type: 'box', x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: Math.hypot(x1 - x0, z1 - z0) / 2, hd: 0.12, rot: Math.atan2(-(z1 - z0), x1 - x0), top, noStand: true, seeThrough: true });
      seg(ax + (PIPE_J.x - ax) * t, az + (PIPE_J.z - az) * t, PIPE_J.x, PIPE_J.z, jy + 2.0);
      seg(PIPE_J.x, PIPE_J.z, PIPE_J.x + (PIPE_OUT.x - PIPE_J.x) * 0.7, PIPE_J.z + (PIPE_OUT.z - PIPE_J.z) * 0.7, jy + 1.0);
    }
    // the wheel: 14 sheet-metal sails on a ring
    wheel.position.set(PUMP.x - 0.6, pumpGy + h + 0.15, PUMP.z); wheel.rotation.y = Math.PI / 2; group.add(wheel);
    const WB = new Batch(wheel);
    WB.add(new THREE.TorusGeometry(1.75, 0.04, 6, 32), iron, 0, 0, 0);
    WB.add(new THREE.TorusGeometry(0.7, 0.03, 6, 20), iron, 0, 0, 0);
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; WB.add(bbox(1.25, 0.34, 0.03, 0.01, 1), pm('#d8d0c0', 0.5, { metalness: 0.4 }), Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0, 0.4, 0, a); }
    WB.add(cyl(0.18, 0.18, 0.3, 10, 0), iron, 0, 0, 0, Math.PI / 2, 0, 0);
    WB.build();
    // three gears in the tower's gearbox (ADV-2). Since the test bore's tremors began, sand has packed into
    // one of them (PUMP_JAM): at each gust the wheel tugs at the train; the two sound gears rock a little and clack,
    // the jammed one stays put, shudders and spits sand (story/dig.js adds the sand, sparks and sounds: R.pump.onGust).
    // Close up, sand is caked in its teeth. The ball knocks it loose; a sound gear struck only rings and swings back.
    const gearG = cached('gear', () => {
      const s = new THREE.Shape();
      for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? 0.42 : 0.5; s.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      const hole = new THREE.Path(); hole.absarc(0, 0, 0.12, 0, Math.PI * 2, true); s.holes.push(hole);
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }); g.translate(0, 0, -0.06); return g;
    });
    const gearM = pm('#b88a3a', 0.4, { metalness: 0.7 });
    // sand packed into the lower teeth of the jammed gear (an arc of lumps on its rim)
    const cakeG = cached('gearSand', () => new THREE.TorusGeometry(0.46, 0.085, 5, 14, Math.PI * 0.8).rotateZ(Math.PI * 1.1));
    // a gearbox across the tower's west face, facing the way Kesh comes (and the play camera looks) from: three gears
    // in a row on a beam at the height a thrown ball reaches (~2 m by the tower; the first version's 3.6 and 5 m gears
    // were out of its reach), 1.35 m apart so the ball's aim, which goes by direction, picks each one
    B.add(bbox(0.14, 0.16, 3.6, 0.02, 1), rust, PUMP.x - 1.6, pumpGy + GEAR_Y, PUMP.z);
    for (const i of [0, 1, 2]) {
      const jam = i === PUMP_JAM, dir = i % 2 ? -1 : 1;
      const gx = PUMP.x - 1.75, gy = pumpGy + GEAR_Y, gz = PUMP.z + 1.35 * (i - 1);
      const m = mesh(group, gearG, gearM, gx, gy, gz, -Math.PI / 2); m.scale.setScalar(GEAR_S);
      const rustSpot = mesh(group, cached('rustdisc', () => new THREE.CircleGeometry(0.22, 12)), pm('#a85a2a', 0.9), gx - 0.07 * GEAR_S, gy, gz, -Math.PI / 2, { cast: false });
      rustSpot.scale.setScalar(GEAR_S);
      const cake = jam ? mesh(group, cakeG, pm('#d2b07a', 1), gx - 0.02, gy, gz, -Math.PI / 2, { cast: false }) : null;
      cake?.scale.setScalar(GEAR_S);
      const G = {
        x: ox + gx, y: gy, z: oz + gz, nx: -1, nz: 0, i, jam, mesh: m, turning: false, ring: 0,   // (n: the way its face looks)
        setTurning(b) { this.turning = !!b; rustSpot.visible = !b; if (cake) cake.visible = !b; },
        // struck by the ball while the train is held: a sound gear rings and swings back
        kick() { this.ring = 1; },
      };
      updaters.push((dt, t) => {
        const P = R.pump;
        if (G.turning) { m.rotation.z += dt * dir * 2.2 * (P.running ? 1.6 : 1); m.position.set(gx, gy, gz); return; }
        G.ring = Math.max(0, G.ring - dt * 0.7);
        const s = P.strain;
        if (jam) {   // held fast: it shudders against its seat and does not turn
          const j = 0.04 * s;
          m.position.set(gx, gy + Math.sin(t * 47) * j, gz + Math.sin(t * 61) * j);
          m.rotation.z = Math.sin(t * 53) * 0.03 * s;
          if (cake) cake.position.set(m.position.x - 0.02, m.position.y, m.position.z);
        } else m.rotation.z = dir * (0.28 * s + Math.sin(t * 9) * 0.5 * G.ring * G.ring);
      });
      gears.push(G);
      // the jammed gear is the pump's `gear` target; the sound ones `gearOk` (they ring, nothing more)
      R.ballTargets.push(jam ? { x: G.x, y: G.y, z: G.z, r: 0.7, gear: i } : { x: G.x, y: G.y, z: G.z, r: 0.7, gearOk: i });
    }
  }
  // CAMPAIGN-4: the project's steam drive at the tower's east foot, its pipe under the sand toward the post's gate: cold
  // until the bore's heat line is thrown over to Kesh (teststand.js; story/digtest.js)
  const drive = buildSteamDrive({ group, col, W, H, x: PUMP.x + 2.45, z: PUMP.z + 0.5, px: PUMP.x, pz: PUMP.z, tx: POST.x0, tz: POST.gateZ });
  // the pipe from the tank to the pond: the tremors shook its low joint apart. Once the gear is free the pump lifts
  // water and it sprays out there, short of the pond; pushing the collar home sends it on (story/dig.js)
  const joint = (() => {
    const tk = PUMP_TANK;
    const jp = new THREE.Vector3(PIPE_J.x, H(PIPE_J.x, PIPE_J.z) + 0.9, PIPE_J.z);
    const tan = new THREE.Vector3(PIPE_OUT.x - (tk.x - 0.6), oasisY + 0.6 - (pumpGy + 3.5), PIPE_OUT.z - (tk.z - 0.6)).normalize();
    const side = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
    const collar = new THREE.Group(); collar.position.copy(jp); group.add(collar);
    mesh(collar, cyl(0.15, 0.15, 0.36, 10, 0), pm('#9a6a3a', 0.45, { metalness: 0.6 }), 0, 0, 0, 0);
    for (const y of [0.17, -0.17]) mesh(collar, cyl(0.17, 0.17, 0.05, 10, 0), iron, 0, y, 0, 0);
    const qHome = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
    const qLoose = new THREE.Quaternion().setFromAxisAngle(side, 0.32).multiply(qHome);
    // the spray: droplets thrown out sideways and up, and a dark wet patch on the sand under it
    const N = 60, sp = new Float32Array(N * 3), sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const spray = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#d8f2ff', size: 0.13, transparent: true, opacity: 0.9, depthWrite: false }));
    spray.frustumCulled = false; spray.visible = false; group.add(spray);
    const wet = mesh(group, cached('wetdisc', () => new THREE.CircleGeometry(1.1, 16)), pm('#9a7448', 1, { transparent: true, opacity: 0.7 }), jp.x + side.x * 1.2, H(jp.x + side.x * 1.2, jp.z + side.z * 1.2) + 0.03, jp.z + side.z * 1.2, 0, { cast: false, rx: -Math.PI / 2 });
    wet.visible = false;
    const jr = rng(4747);   // (its own sequence: rr's draws place the scenery after this)
    const drops = Array.from({ length: N }, (_, k) => ({ ph: k / N, a: (jr() - 0.5) * 0.9, v: 2.2 + jr() * 1.4 }));
    updaters.push((dt, t) => {
      if (!spray.visible) return;
      drops.forEach((d, k) => {
        const u = (t * 1.3 + d.ph) % 1, tt = u * 0.75, c = Math.cos(d.a), s = Math.sin(d.a);
        const hx = side.x * c - side.z * s, hz = side.z * c + side.x * s;   // (the side direction turned by d.a)
        sp[k * 3] = jp.x + hx * d.v * tt; sp[k * 3 + 1] = jp.y + 0.15 + 2.4 * tt - 4.9 * tt * tt; sp[k * 3 + 2] = jp.z + hz * d.v * tt;
      });
      sg.attributes.position.needsUpdate = true;
    });
    const J = {
      ...W(jp.x, jp.z), y: jp.y, loose: true, spraying: false,
      setLoose(b) { this.loose = !!b; collar.quaternion.copy(b ? qLoose : qHome); collar.position.copy(jp).addScaledVector(tan, b ? 0.14 : 0); },
      setSpray(b) { this.spraying = !!b; spray.visible = !!b; wet.visible = !!b; },
    };
    J.setLoose(true);
    return J;
  })();
  // the pump's state: 'jammed' (the wheel tugs at each gust and stops) → 'leak' (the train turns, the water sprays at
  // the joint) → 'running' (water into the pond)
  const GUST = 3.4;   // seconds from one gust to the next
  R.pump = {
    ...W(PUMP.x, PUMP.z), gears, jam: PUMP_JAM, joint, drive, running: false, state: 'jammed', strain: 0, gustT: 0, onGust: null, _cyc: 0,
    setState(s) {
      this.state = s; this.running = s === 'running';
      for (const G of gears) G.setTurning(s !== 'jammed');
      for (const t of R.ballTargets) if (t.gear != null || t.gearOk != null) t.done = s !== 'jammed';   // (no more aim at a turning train)
      joint.setLoose(s !== 'running'); joint.setSpray(s === 'leak');
    },
    setRunning(b) { this.setState(b ? 'running' : 'jammed'); },   // (older callers)
    gustNow() { this.gustT = (Math.floor(this.gustT / GUST) + 1) * GUST - 0.02; },   // (the next gust at once: after he listens)
  };
  updaters.push((dt) => {
    const P = R.pump;
    if (P.state !== 'jammed') { P.strain = 0; wheel.rotation.z += dt * (P.running ? 2.4 : 2.0); return; }
    P.gustT += dt;
    const u = P.gustT % GUST, cyc = Math.floor(P.gustT / GUST);
    P.strain = u < 0.9 ? Math.sin(Math.PI * u / 0.9) : 0;
    if (u > 0.3 && P._cyc !== cyc) { P._cyc = cyc; P.onGust?.(); }
    // the wheel swings round with the gust and is pulled back by the held train
    wheel.rotation.z = (P.wheelRest ??= wheel.rotation.z) + 0.3 * P.strain;
  });

  // ================================================================ mesas: rock rubble at their feet
  let placeRocks = null;   // (CLOUD_ORDERS 13: drawn after the old places, below)
  {
    const rocks = [];
    for (const m of MESAS) for (let i = 0; i < 18; i++) {
      const a = rr() * Math.PI * 2, q = 1.05 + rr() * 0.25;
      const x = m.x + Math.cos(a) * m.rx * q, z = m.z + Math.sin(a) * m.rz * q;
      if (m.gone || coastDist(x, z) < 4) continue;
      rocks.push({ x, y: H(x, z) - 0.15, z, ry: rr() * 6, s: 0.5 + rr() * 1.1 });
    }
    for (let i = 0; i < 70; i++) {
      const x = (rr() - 0.5) * 170, z = (rr() - 0.5) * 170;
      if (coastDist(x, z) < 6 || trackDist(x, z, TRACKS) < 5 || inPost(x, z, 4) || Math.hypot(x - VILLAGE.x, z - VILLAGE.z) < VILLAGE.r + 3 || Math.hypot(x - DIG.x, z - DIG.z) < DIG.r + 3) continue;
      rocks.push({ x, y: H(x, z) - 0.1, z, ry: rr() * 6, s: 0.25 + rr() * 0.5, loose: true });
    }
    // the original's land beyond the old island's (WORLD-SHAPE): its own draws, so the stream above is untouched
    const r2 = rng(4243), wide = () => (r2() - 0.5) * 280;
    for (let i = 0; i < 170; i++) {
      const x = wide(), z = wide(), ry = r2() * 6, sz = r2();
      if (Math.hypot(x, z) < 80 || coastDist(x, z) < 6 || trackDist(x, z) < 5 || keepNear(x, z) < 2) continue;
      rocks.push({ x, y: H(x, z) - 0.1, z, ry, s: sz < 0.15 ? 0.7 + sz * 4 : 0.25 + sz * 0.5, loose: true });
    }
    // the old places' rocks (WORLD-80 step 3, desertold.js): the boulders at the School's rock wall and a few by the houses
    for (const [x, z, s, ry] of OLD_ROCKS) rocks.push({ x, y: H(x, z) - 0.15 * s, z, ry, s });
    const rm = TEX2612 ? mat2612('crag', '#ffffff', 0.95, { vertexColors: true }) : pm('#ffffff', 0.95, { vertexColors: true });   // (TEX-2612: broken plates on the boulders)
    // (Kesh's places stay clear: filtered after the draw, so the island's other rocks keep their places)
    // (DESERT-POLISH-3: a loose rock on open sand, with no ridge or slope under it or 3 m round it, is dropped: noise,
    //  not a rock mass. After the draws, so the rest keep their places)
    const loose0 = rocks.filter((r) => r.loose).length;
    if (DP3) for (let i = rocks.length - 1; i >= 0; i--) { const r = rocks[i]; if (r.loose && !offLimits(r.x, r.z) && ridgeAt(r.x, r.z) < 0.5 && terrain.slopeAt(r.x, r.z) < 0.35) rocks.splice(i, 1); }
    R.dp3Clean = { looseDrawn: loose0, looseKept: rocks.filter((r) => r.loose).length };
    for (let i = rocks.length - 1; i >= 0; i--) if (kbBare(rocks[i].x, rocks[i].z, rocks[i].y, origH, keshBank) || keshClear(rocks[i].x, rocks[i].z, rocks[i].s) || courtClear(rocks[i].x, rocks[i].z, rocks[i].s) || placeClear(rocks[i].x, rocks[i].z, rocks[i].s)) rocks.splice(i, 1);
    // (FEET-66B: every stone an obstacle (block): a boulder's flat top held him up to 0.5 m over its dome, and the small ones, with no collider, he walked through; as drawn, neither is stood on)
    for (const r of rocks) col({ type: 'cyl', x: r.x, z: r.z, r: r.s * 1.0, top: r.y + r.s * 0.9, seeThrough: true, block: true });
    // CLOUD_ORDERS 13: scree on the steep grey slopes (rockAt's outcrops, outside our places and off the tracks), from
    // its own draws after every other (rng 4313), so nothing else moves. Drawn with the rocks above, in the same three
    // batches, once the old places stand (none in a house's walls: inBuilding, as the shrubs); the larger ones block
    // as the others do (a cylinder, seen through by the camera)
    const r5 = rng(4313), scree = [];
    for (let i = 0; i < 2000; i++) {
      const x = (r5() - 0.5) * 280, z = (r5() - 0.5) * 280, ry = r5() * 6, sz = r5();
      const h = H(x, z); if (h < 0.8) continue;
      const sl = terrain.slopeAt(x, z);
      if (sl < 0.55 || coastDist(x, z) < 3 || trackDist(x, z) < 5 || keepNear(x, z) < 3 || pavedAt(x, z) > 0 || rockAt(x, z, h, sl) < 0.6 || keshClear(x, z, 1)) continue;
      const s = 0.3 + sz * sz * 0.8;
      scree.push({ x, y: h - 0.25 * s, z, ry, s, scree: true });
    }
    placeRocks = () => {
      const more = scree.filter((r) => !kbBare(r.x, r.z, r.y, origH, keshBank) && !inBuilding(r.x, r.z, r.s) && !courtClear(r.x, r.z, r.s) && !placeClear(r.x, r.z, r.s));
      // (P83: the boulder at Tali's court, after every other, so none of them changes its variant)
      const yard = COURT_ROCKS.map(([x, z, s, ry]) => ({ x, y: H(x, z) - 0.15 * s, z, ry, s }));
      // (WORLD-167t: the boulders behind the School's mask, after the yard's: world167t.js MASK167_ROCKS; ?world167=old none)
      const mask = W167T ? MASK167_ROCKS.map(([x, z, s, ry]) => ({ x, y: H(x, z) - 0.1, z, ry, s })) : [];
      const all = rocks.concat(more, yard, mask);   // (the old rocks keep their variants: the new ones come after them)
      for (let v = 0; v < 3; v++) {
        const list = all.filter((_, i) => i % 3 === v).map((r) => ({ ...r, color: '#ece6de' }));   // (was '#e8a888', a pink)
        const [hi, lo] = [dryRock(v + 1), dryRock(v + 1, 1)].map((g) => (TEX2612 ? clad2612(g, 3.2) : g));
        if (!BATCH.on) { lodInstances(group, hi, lo, rm, list); continue; }
        // (one batch, as lodInstances makes it; the scree under 1 m always in the coarse sculpt: ~870 triangles, not
        //  ~6 100, for a stone a metre or two across)
        const B = new LodBatch(group, rm), o = new THREE.Object3D(), c = new THREE.Color();
        for (const r of list) {
          o.position.set(r.x, r.y, r.z); o.rotation.set(0, r.ry, 0, 'YXZ'); o.scale.setScalar(r.s); o.updateMatrix();
          const small = r.scree && r.s < 1.0;
          B.add(small ? lo : hi, small ? null : lo, o.matrix, c.set(r.color));
        }
        B.build();
      }
      for (const r of more.concat(yard, mask)) col({ type: 'cyl', x: r.x, z: r.z, r: r.s * 1.0, top: r.y + r.s * 0.9, seeThrough: true, block: true });   // (FEET-66B: the scree and the yard's stones obstacles too, as the rocks above)
      R.rockCount = { old: rocks.length, scree: more.length };   // (for the Test Lab's measurements)
    };
  }
  // dry shrubs and cacti
  // TREES-1 (the user, 4.11.2026: no plant may grow in a house): a dry shrub stood in two of Kesh's houses, in the big
  // house S40 and at the condenser hall's wall. The shrubs keep out of every building the island registers (worldfit.js
  // FIT: Kesh's houses, the post's cabins, the original's old places, built further on) and the hall: their instances
  // are made once the old places stand (plantShrubs, after buildOldPlaces). The random draws are made as before.
  let shrubBatch = null;   // (DESERTBLEND-2212: blendFar, below)
  let plantShrubs = null;
  const inBuilding = (x, z, r) => {
    if (Math.abs(x - RUINS.x) < 3.5 + r && Math.abs(z - (RUINS.z - 1.0)) < 2.0 + r) return true;   // (the condenser hall's block, below)
    return FIT.some((b) => {
      if (b.region !== 'desert') return false;
      const dx = x + ox - b.x, dz = z + oz - b.z, c = Math.cos(b.ry), sn = Math.sin(b.ry);
      return Math.abs(dx * c - dz * sn) < b.w / 2 + r && Math.abs(dx * sn + dz * c) < b.d / 2 + r;
    });
  };
  {
    const shrubG = cached('shrub', () => new THREE.IcosahedronGeometry(0.5, 0).scale(1, 0.55, 1));
    // (NATURE-142 part 2: ORDER-142's shrub0-2, a low clump of leaf domes and dry twigs, the variant by the draw's number
    //  (i % 3), in the same one batch (one draw); the same places, turns, sizes (the foot as wide as the old one's where it
    //  met the sand) and colliders, their tops at the clump's (0.5 s); the old olive / khaki as a light and a drier tint
    //  on the piece's own colours; ?nature142b=old: the icosahedra)
    const S142 = [0, 1, 2].map((v) => geo142b('shrub' + v)), NS = S142.every(Boolean); if (NS && GREEN2612) S142.forEach((g, v) => { S142[v] = greenPlain(g); });
    const shrubAt = (i, x, h, z, ry, s, dry) => (NS ? { x, y: h - 0.04, z, ry, s, geo: S142[i % 3], color: dry ? '#ffffff' : '#e4dcc2' } : { x, y: h + 0.1, z, ry, s, color: dry ? '#9a8a4a' : '#7a7a3a' });
    const list = [];
    // (DESERT-POLISH-3: the shrubs in patches, by places and ridges and in a few broad drifts, not sprinkled evenly over
    //  the open sand; a shrub left out takes its collider with it. The draws are made as before)
    const patchy = (x, z) => !DP3 || offLimits(x, z) || keepNear(x, z) < 10 || ridgeAt(x, z) > 0.3 || shrubPatch(x, z) > 0.25;
    let shrubsOut = 0;
    for (let i = 0; i < 220; i++) {
      const x = (rr() - 0.5) * 170, z = (rr() - 0.5) * 170;
      if (coastDist(x, z) < 5 || trackDist(x, z, TRACKS) < 2.5 || inPost(x, z, 2) || Math.hypot(x - DIG.x, z - DIG.z) < DIG.r + 1) continue;
      const h = H(x, z); if (h > BASE + 4) continue;
      const it = shrubAt(i, x, h, z, rr() * 6, 0.5 + rr() * 0.8, rr() < 0.5);
      if (!keshClear(x, z) && !placeClear(x, z, 0.5) && !patchy(x, z)) shrubsOut++;
      if (!keshClear(x, z) && !placeClear(x, z, 0.5) && patchy(x, z)) { list.push(it); col({ type: 'cyl', x, z, r: 0.45 * it.s, top: NS ? h + 0.5 * it.s : it.y + 0.275 * it.s, seeThrough: true, block: true }); }   // (FEET-66B: a shrub an obstacle, as Citadel's bushes: he walked through them, 24-46 cm)
    }
    const r3 = rng(4244), wide = () => (r3() - 0.5) * 280;
    for (let i = 0; i < 520; i++) {
      const x = wide(), z = wide(), ry = r3() * 6, sz = r3(), c = r3();
      if (Math.hypot(x, z) < 82 || coastDist(x, z) < 5 || trackDist(x, z) < 2.5 || keepNear(x, z) < 0) continue;
      const h = H(x, z); if (h > BASE + 4) continue;
      const it = shrubAt(i, x, h, z, ry, 0.5 + sz * 0.8, c < 0.5); if (patchy(x, z)) list.push(DF2012 ? { ...it, wide: h } : it); else shrubsOut++;
    }
    R.dp3Clean.shrubsKept = list.length; R.dp3Clean.shrubsOut = shrubsOut;
    // (TREES-1: drawn once every building of the island stands, below: none in a house's walls)
    // (DESERTFIX-2012, ?desertfix2012=old: the shrubs on the original's land beyond the old island's (the wide draws) were
    //  drawn with no collider, so he walked through a 0.4 m clump (feet-on-surface class B at (100.0, -22.3)): each one
    //  planted gets the collider the island's other shrubs have (FEET-66B), once it is known to stand)
    plantShrubs = () => { const keep = list.filter((t) => !inBuilding(t.x, t.z, 0.5 * t.s - 0.05) && !courtClear(t.x, t.z, 0.5 * t.s) && !placeClear(t.x, t.z, 0.5 * t.s));
      shrubBatch = cullInstances(group, shrubG, NS ? (GREEN2612 ? greenMat() : mat613()) : pm('#ffffff', 0.95, { flatShading: true }), keep, { cast: true }); shrubBatch.userData.gpuGroup = 'trees';
      for (const t of keep) if (t.wide != null) col({ type: 'cyl', x: t.x, z: t.z, r: 0.45 * t.s, top: NS ? t.wide + 0.5 * t.s : t.y + 0.275 * t.s, seeThrough: true, block: true }); };   // (benchgpu.js; HEADING-LOAD-2: culled per instance in each pass, kit.js)
    const cactM = pm('#5a8a4a', 0.75);
    const CB = new Batch(group);
    // (PROPS-613: ORDER-130's saguaro, by its arms (none, one, two: the arm to the side the old one had), stretched to
    //  the old height (its 2.4 m piece by h / 2.4, its girth by the root of that); the same colliders, the same draws of
    //  the island's random numbers, so everything after it keeps its place)
    const cact613 = (x, y, z, h, arms) => {
      const g = geo613(130, 'cactus' + arms.length);
      if (!g) return false;
      const sy = h / 2.4, sw = Math.sqrt(sy);
      CB.add(g, mat613(), x, y, z, 0, arms.length === 1 && arms[0] < 0 ? Math.PI : 0, 0, sw, sy, sw);
      return true;
    };
    for (let i = 0; i < 26; i++) {
      const x = (rr() - 0.5) * 160, z = (rr() - 0.5) * 160;
      if (coastDist(x, z) < 8 || trackDist(x, z, TRACKS) < 3 || inPost(x, z, 3) || Math.hypot(x - VILLAGE.x, z - VILLAGE.z) < VILLAGE.r || Math.hypot(x - DIG.x, z - DIG.z) < DIG.r + 2) continue;
      const y = H(x, z), h = 1.6 + rr() * 1.6, keep = !keshClear(x, z) && !courtClear(x, z, 0.5) && !placeClear(x, z, 0.5);   // (the draws happen either way: the rest keep their places)
      const arms = [];
      for (const s of [-1, 1]) if (rr() < 0.7) arms.push([s, y + h * (0.4 + rr() * 0.25)]);
      if (W167T && !arms.length) arms.push([x < 0 ? 1 : -1, y + h * 0.5]);   // (WORLD-167t: no bare pole of a saguaro: one arm, after the draws)
      if (keep && !cact613(x, y, z, h, arms.map((a) => a[0]))) {
        CB.add(cyl(0.2, 0.24, h, 8, 0), cactM, x, y + h / 2, z);
        CB.add(new THREE.SphereGeometry(0.2, 8, 6), cactM, x, y + h, z);
        for (const [s, ay] of arms) {
          CB.add(cyl(0.13, 0.13, 0.5, 7, 0), cactM, x + s * 0.4, ay, z, 0, 0, Math.PI / 2);
          CB.add(cyl(0.13, 0.13, 0.7, 7, 0), cactM, x + s * 0.62, ay + 0.35, z);
        }
      }
      if (keep) col({ type: 'cyl', x, z, r: 0.35, top: y + h, seeThrough: true });
    }
    // and a few on the original's land beyond the old island's
    const r4 = rng(4245);
    for (let i = 0; i < 60; i++) {
      const x = (r4() - 0.5) * 280, z = (r4() - 0.5) * 280, h = 1.6 + r4() * 1.6, arms = [r4(), r4(), r4(), r4()];
      if (W167T && arms[0] >= 0.7 && arms[2] >= 0.7) arms[2] = 0.5;   // (WORLD-167t: one arm at least, after the draws)
      if (Math.hypot(x, z) < 78 || coastDist(x, z) < 8 || trackDist(x, z) < 3 || keepNear(x, z) < 0) continue;
      const y = H(x, z); if (y > BASE + 4 || terrain.slopeAt(x, z) > 0.5 || courtClear(x, z, 0.5) || placeClear(x, z, 0.5)) continue;
      if (!cact613(x, y, z, h, [-1, 1].filter((sd, k) => arms[k * 2] < 0.7))) {
        CB.add(cyl(0.2, 0.24, h, 8, 0), cactM, x, y + h / 2, z);
        CB.add(new THREE.SphereGeometry(0.2, 8, 6), cactM, x, y + h, z);
        [-1, 1].forEach((sd, k) => { if (arms[k * 2] < 0.7) { const ay = y + h * (0.4 + arms[k * 2 + 1] * 0.25); CB.add(cyl(0.13, 0.13, 0.5, 7, 0), cactM, x + sd * 0.4, ay, z, 0, 0, Math.PI / 2); CB.add(cyl(0.13, 0.13, 0.7, 7, 0), cactM, x + sd * 0.62, ay + 0.35, z); } });
      }
      col({ type: 'cyl', x, z, r: 0.35, top: y + h, seeThrough: true });
    }
    CB.build();
  }

  // ================================================================ Ilka's camp (POLISH-AUDIT #15: desertdress.js)
  dressCamp({ group, H, col, ox, oz, updaters }, CAMP);
  { const e = CAMP.fit?.easel ?? [6.5, 3.0]; R.reads.push({ id: 'survey', ...W(CAMP.x + e[0], CAMP.z + e[1] + 1.1), r: 1.4 }); }   // (Ilka's survey board on its easel: desertdress.js, read from its face)
  yield;   // (TITLE-LOAD: a step of the build: the loading card paints between steps, regions.js buildAsync)
  R.camp = W(CAMP.x, CAMP.z);

  // ================================================================ the project's research post
  const postY = POST.y;
  const gateParts = [];
  const cover = [];
  {
    const PB = new Batch(group);
    // chain-link fence on concrete posts
    const fenceMat = new THREE.MeshStandardMaterial({ map: ctex('chain', 64, 64, (x, S) => { x.clearRect(0, 0, S, S); x.strokeStyle = '#9aa4aa'; x.lineWidth = 3; for (let i = -S; i < S * 2; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + S, S); x.stroke(); x.beginPath(); x.moveTo(i + S, 0); x.lineTo(i, S); x.stroke(); } }), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.4 });
    const fH = 2.6;
    // (PERF-CALLS: the chain-link panels in one mesh — 36 see-through two-sided panels were 72 draws a frame; they never
    //  move (the gate's two leaves, which slide, stay on their own). Same material, same place, no shadow as before)
    const FB = new Batch(group, { cast: false, receive: false });
    const fence = (ax, az, bx, bz, gap) => {
      const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 3);
      for (let i = 0; i <= n; i++) { const t = i / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t; PB.add(bbox(0.16, fH + 0.3, 0.16, 0.02, 1), concrete, x, postY + (fH + 0.3) / 2, z); }
      for (let i = 0; i < n; i++) {
        const t0 = i / n, t1 = (i + 1) / n, mx = ax + (bx - ax) * (t0 + t1) / 2, mz = az + (bz - az) * (t0 + t1) / 2;
        if (gap && Math.abs(mz - gap[1]) < 2.2 && Math.abs(mx - gap[0]) < 2.2) continue;
        fenceMat.map.repeat.set(L / n / 0.5, fH / 0.5);
        FB.add(new THREE.PlaneGeometry(L / n, fH), fenceMat, mx, postY + fH / 2 + 0.1, mz, 0, -Math.atan2(bz - az, bx - ax));
        col({ type: 'box', x: mx, z: mz, hw: L / n / 2, hd: 0.08, rot: -Math.atan2(bz - az, bx - ax), top: postY + fH, noStand: true, seeThrough: true });
      }
    };
    fence(POST.x0, POST.z0, POST.x1, POST.z0);
    fence(POST.x1, POST.z0, POST.x1, POST.z1);
    fence(POST.x1, POST.z1, POST.x0, POST.z1);
    fence(POST.x0, POST.z1, POST.x0, POST.z0, [POST.x0, POST.gateZ]);
    FB.build();
    // the gate: two leaves that slide aside
    for (const s of [-1, 1]) {
      const leaf = new THREE.Mesh(new THREE.PlaneGeometry(2.0, fH), fenceMat);
      // (P65-2 OVERLAP-SWEEP: the leaves run 12 cm outside the fence's line, past its posts: in the line itself each leaf
      //  shared the plane of the next panel, two chain-links flickering into each other where they overlap — 0.56 m
      //  shut, the whole leaf when slid open)
      leaf.position.set(POST.x0 - 0.12, postY + fH / 2 + 0.1, POST.gateZ + s * 1.0); leaf.rotation.y = Math.PI / 2; group.add(leaf);
      gateParts.push({ leaf, s, c: col({ type: 'box', x: POST.x0, z: POST.gateZ + s * 1.0, hw: 0.08, hd: 1.0, top: postY + fH, noStand: true, seeThrough: true }) });
    }
    // cabins: teal prefab units with the project emblem
    const cabins = POST_PARTS.cabins;   // (DESERT-1812 D0: the post's pieces from its fence's corner, desert1812/extras.js)
    for (const [ci, cb] of cabins.entries()) {
      // (WORLD-80: registered for tools/worldscore.mjs; the east cabin is named for the original's house at S10 / S127, 13 m off)
      fitAdd({ region: 'desert', name: 'post cabin ' + ci, x: ox + cb.x, z: oz + cb.z, ry: cb.ry || 0, oy: postY, w: cb.w, d: cb.d, base: 0.15, plinth: 0.2, floor: 0.15, steps: 0.6, openings: [{ side: 'front', kind: 'door', x0: cb.w / 2 - 1.4, x1: cb.w / 2 - 0.4, y0: 0.15, y1: 2.3 }] });
      PB.add(bbox(cb.w, 2.7, cb.d, 0.08, 2.2), teal, cb.x, postY + 1.35 + 0.15, cb.z);
      PB.add(bbox(cb.w + 0.3, 0.14, cb.d + 0.3, 0.03, 2), pm('#e8eef0', 0.5), cb.x, postY + 2.9, cb.z);
      for (let k = 0; k < 2; k++) PB.add(bbox(0.9, 0.7, 0.05, 0.01, 1), pm('#8ad0e0', 0.2, { emissive: '#2a6a7a', emissiveIntensity: 0.4 }), cb.x - cb.w / 4 + k * cb.w / 2, postY + 1.8, cb.z + (cb.ry ? -1 : 1) * (cb.d / 2 + 0.02));
      PB.add(bbox(0.9, 2.0, 0.06, 0.01, 1), pm('#2a3a44', 0.5), cb.x + cb.w / 2 - 0.9, postY + 1.15, cb.z + (cb.ry ? -1 : 1) * (cb.d / 2 + 0.03));
      const em = new THREE.Mesh(emq(), emblemMaterial()); em.scale.setScalar(0.9);
      em.position.set(cb.x, postY + 2.1, cb.z + (cb.ry ? -1 : 1) * (cb.d / 2 + 0.06)); if (cb.ry) em.rotation.y = Math.PI; group.add(em);
      col({ type: 'box', x: cb.x, z: cb.z, hw: cb.w / 2, hd: cb.d / 2, top: postY + 3 });
      (R.postDoors ||= []).push({ id: 'post-cabin' + ci, ...W(cb.x + cb.w / 2 - 0.9, cb.z + (cb.ry ? -1 : 1) * (cb.d / 2 + 0.8)), y: postY, sill: W(cb.x + cb.w / 2 - 0.9, cb.z + (cb.ry ? -1 : 1) * (cb.d / 2)), ry: cb.ry ? Math.PI : 0 });
      cover.push({ x: ox + cb.x, z: oz + cb.z, r: Math.max(cb.w, cb.d) / 2 });
    }
    R.post = {
      x0: ox + POST.x0, z0: oz + POST.z0, x1: ox + POST.x1, z1: oz + POST.z1,
      gate: { ...W(POST.x0 - 0.8, POST.gateZ), isOpen: false, open() { this.isOpen = true; for (const p of gateParts) { p.leaf.position.z = POST.gateZ + p.s * 2.9; p.c.enabled = false; } }, close() { this.isOpen = false; for (const p of gateParts) { p.leaf.position.z = POST.gateZ + p.s * 1.0; p.c.enabled = true; } } },
      office: W(cabins[0].x + cabins[0].w / 2 - 0.9, cabins[0].z + cabins[0].d / 2 + 0.8),
      desk: W(cabins[0].x + cabins[0].w / 2 - 0.9, cabins[0].z + cabins[0].d / 2 + 0.8),
      patrol: POST_PARTS.patrol.map(([x, z]) => [ox + x, oz + z]),
      cover,
      // (D3: chapter 10's bore fight on the compact post, story/network.js: the drones' ring and their way in, the doors)
      ...(POST.net ? { net: { R: POST.net.R, drones: POST.net.drones.map(([x, z]) => W(x, z)), clone: W(...POST.net.clone), guard: W(...POST.net.guard) } } : {}),
    };
    // the test bore: a derrick over a capped well-head, pipes and a pressure tank (chapter 5's problem)
    const bx = POST_PARTS.bore.x, bz = POST_PARTS.bore.z;
    const h = 11, b = 1.5;
    for (const [lx, lz] of [[-b, -b], [b, -b], [b, b], [-b, b]]) member(PB, [bx + lx, postY, bz + lz], [bx + lx * 0.2, postY + h, bz + lz * 0.2], 0.14, pm('#d8a030', 0.5, { metalness: 0.4 }));
    for (let k = 1; k < 5; k++) { const y = postY + k * 2.2, f = 1 - (k * 2.2) / h * 0.8; for (let i = 0; i < 4; i++) { const L = [[-b, -b], [b, -b], [b, b], [-b, b]]; const [ax, az] = L[i], [cx2, cz2] = L[(i + 1) % 4]; member(PB, [bx + ax * f, y, bz + az * f], [bx + cx2 * f, y, bz + cz2 * f], 0.08, pm('#d8a030', 0.5, { metalness: 0.4 })); } }
    PB.add(cyl(0.7, 0.9, 1.2, 16, 1), pm('#5a6066', 0.4, { metalness: 0.6 }), bx, postY + 0.6, bz);
    PB.add(cyl(0.35, 0.35, 0.5, 12, 0), pm('#c84a3a', 0.5, { metalness: 0.4 }), bx, postY + 1.45, bz);
    // (DESERT-1812 D3: the tank and the pipe to it from the bore, POST_PARTS.tank and .pipe: on the compact post along the west half of the office's front, the pipe over head height)
    const [tdx, tdz] = POST_PARTS.tank;
    PB.add(cyl(1.0, 1.0, 3.2, 18, 1), pm('#d8dde0', 0.4, { metalness: 0.5 }), bx + tdx, postY + 1.6, bz + tdz, 0, 0, Math.PI / 2);
    PB.add(tube(POST_PARTS.pipe.map(([dx, dz, dy]) => [bx + dx, postY + dy, bz + dz]), 0.12, 8, 1), iron, 0, 0, 0);
    // (CAMPAIGN-8: the derrick's box stops at the relief wheel's plane, the two west legs on their own: the wheel on the
    //  well-head's west side is taken by hand from the west, story/netline.js; it stood 0.55 m inside the box)
    col({ type: 'box', x: bx + (b - 0.95) / 2, z: bz, hw: (b + 0.95) / 2, hd: b, top: postY + h, noStand: true, seeThrough: true });
    for (const s of [-1, 1]) col({ type: 'cyl', x: bx - b, z: bz + s * b, r: 0.2, top: postY + h, noStand: true, seeThrough: true });
    col({ type: 'box', x: bx + tdx, z: bz + tdz, hw: 1.7, hd: 1.0, top: postY + 2.6, noStand: true });
    cover.push({ x: ox + bx + tdx, z: oz + bz + tdz, r: 1.7 });
    R.bore = { ...W(bx, bz), valve: W(bx - 1.9, bz + 0.2), y: postY };
    // CAMPAIGN-4: the bore's test stand outside the fence, south of the gate, and the drill string on the derrick
    // (teststand.js; story/digtest.js)
    R.stand = buildTestStand({ group, col, W, H, updaters, postY, bore: { x: bx, z: bz }, post: POST });   // (DESERT-1812 D3: south of the gate, from POST)
    // the relief valve on the well-head: a big red wheel
    PB.add(new THREE.TorusGeometry(0.42, 0.06, 6, 20), pm('#c84a3a', 0.5, { metalness: 0.3 }), bx - 1.0, postY + 1.15, bz + 0.2, 0, Math.PI / 2, 0);
    PB.add(cyl(0.08, 0.08, 1.0, 8, 0), iron, bx - 0.6, postY + 1.15, bz + 0.2, 0, 0, Math.PI / 2);
    // crates, a generator, a floodlight mast
    const crateM = tm('planks', { color: '#c8a070' });
    for (const [x, z, s] of POST_PARTS.crates) {
      PB.add(bbox(s, s, s, 0.04, 1), crateM, x, postY + s / 2, z);
      col({ type: 'box', x, z, hw: s / 2, hd: s / 2, top: postY + s });
      cover.push({ x: ox + x, z: oz + z, r: s * 0.7 });
    }
    { const { gen: G, mast: M, lamp: L } = POST_PARTS;
      PB.add(bbox(2.0, 1.4, 1.2, 0.08, 1), pm('#c8a030', 0.5, { metalness: 0.3 }), G.x, postY + 0.7, G.z);
      col({ type: 'box', x: G.x, z: G.z, hw: 1.0, hd: 0.6, top: postY + 1.4 });
      PB.add(cyl(0.12, 0.16, 8, 8, 0), iron, M.x, postY + 4, M.z);
      if (FIX2312('mast')) col({ type: 'cyl', x: M.x, z: M.z, r: 0.16, top: postY + 8, noStand: true, seeThrough: true });   // (DESERTFIX-2312: as wide as the pole)
      PB.add(bbox(1.1, 0.6, 0.4, 0.05, 1), pm('#fff4d0', 0.3, { emissive: '#ffe0a0', emissiveIntensity: 1.2 }), L.x, postY + 8, L.z, 0.4, 0.6, 0); }
    PB.build();
    // a sign on the gate
    // (SIGN-BACK, release audit v75: one double-sided plane read mirrored from inside the post; two planes back to
    //  back in one geometry, each drawn from its front only, read the right way round from both sides: still one draw)
    const both = cached('emqBoth', () => mergeGeos([[emq(), new THREE.Matrix4()], [emq(), new THREE.Matrix4().makeRotationY(Math.PI)]]));
    const sg = new THREE.Mesh(both, new THREE.MeshStandardMaterial({ map: signTex('SUNBRIDGE PROJECT · RESEARCH POST', '#2a5a6a', 640), roughness: 0.8 }));
    sg.scale.set(3.4, 0.9, 1); sg.position.set(POST.x0 - 0.1, postY + 3.3, POST.gateZ); sg.rotation.y = -Math.PI / 2; group.add(sg);
    R.reads.push({ id: 'post', ...W(POST.x0 - 2.2, POST.gateZ), r: 1.8 });   // (read from before the gate)
    dressPost({ group, H, col, ox, oz, updaters, occ: () => roomOcc(R, physics.terrain) }, POST);   // (POLISH-AUDIT #15: awnings, a break corner, the equipment of the job)
  }

  // ================================================================ the dig
  const seals = [];
  const digGate = [];
  {
    const DB = new Batch(group);
    // scaffold posts and a hoist on the rim, tarps, buckets, ladders down the terrace walls
    const rimY = BASE;
    // (DESERTFIX-2312 part 11: a second stop over a rope's own, so no jump clears it before the code; nothing to the ball, the camera or the look; gone with the gate)
    const over = [], stopOver = (c, own = !ROPE_KEEP) => { const o2 = ROPE_STOP && DIGGATE2112 ? col({ type: 'box', x: c.x - ox, z: c.z - oz, hw: c.hw, hd: c.hd, rot: c.rot || 0, bottom: c.top, top: rimY + ROPE_STOP, block: true, noStand: true, seeThrough: true, noBall: true, camSkip: true, noCamOcc: true }) : null; if (o2 && own) over.push(o2); return c; };   // (ROPEKEEP-2312, the owner, 23.12: "one can still jump over the rope", with the code in and the barrier up: the rope's stops stay, only the barrier's own goes with it; ?desertfix2312=old-ropekeep)
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2 + 0.2, x = DIG.x + Math.cos(a) * (DIG.r + 1.5), z = DIG.z + Math.sin(a) * (DIG.r + 1.5);
      if (Math.abs(((a - 3.6 + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.35) continue; // (the gate side)
      DB.add(cyl(0.07, 0.07, 1.3, 6, 0), darkWood, x, H(x, z) + 0.65, z);
    }
    for (let i = 0; i < 10; i++) {
      const a0 = i / 10 * Math.PI * 2 + 0.2, a1 = (i + 1) / 10 * Math.PI * 2 + 0.2;
      if (Math.abs(((a0 + 0.31 - 3.6 + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.4) continue;
      const p0 = [DIG.x + Math.cos(a0) * (DIG.r + 1.5), 0, DIG.z + Math.sin(a0) * (DIG.r + 1.5)], p1 = [DIG.x + Math.cos(a1) * (DIG.r + 1.5), 0, DIG.z + Math.sin(a1) * (DIG.r + 1.5)];
      p0[1] = H(p0[0], p0[2]) + 1.1; p1[1] = H(p1[0], p1[2]) + 1.1;
      DB.add(tube([p0, [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 - 0.15, (p0[2] + p1[2]) / 2], p1], 0.025, 5, 1), pm('#e8c040', 0.7), 0, 0, 0);
      // rope barrier blocks the rim except at the gate
      const mx = (p0[0] + p1[0]) / 2, mz = (p0[2] + p1[2]) / 2;
      stopOver(col({ type: 'box', x: mx, z: mz, hw: Math.hypot(p1[0] - p0[0], p1[2] - p0[2]) / 2, hd: 0.1, rot: -Math.atan2(p1[2] - p0[2], p1[0] - p0[0]), top: rimY + 1.3, noStand: true, seeThrough: true }));
    }
    // the dig gate: a barrier pole across the rim path (west side, toward the track)
    const ga = 3.6, gx = DIG.x + Math.cos(ga) * (DIG.r + 1.5), gz = DIG.z + Math.sin(ga) * (DIG.r + 1.5);
    const pole = new THREE.Group(); pole.position.set(gx, H(gx, gz) + 1.0, gz); group.add(pole);
    const PB2 = new Batch(pole);
    PB2.add(bbox(0.12, 0.12, 4.2, 0.03, 0.5), tm('hazard'), 0, 0, 0);
    PB2.build();
    // (KP-1912: the post on its own ground, lowest of its four corners, so no side floats; before, the barrier's middle)
    const kpG = KP1912 ? Math.min(...[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([dx, dz]) => H(gx + dx, gz - 2.2 + dz))) : H(gx, gz);
    const kpPostH = KP1912 ? 1.55 : 1.2;
    DB.add(bbox(0.4, kpPostH, 0.4, 0.04, 1), concrete, gx, kpG + kpPostH / 2, gz - 2.2);
    // the keypad on the post's outer face (ADV-2): nine keys, three of them (1, 4, 7: the left column) worn shiny; a
    // lamp over it flashes red for a wrong code and stays green once open (story/dig.js)
    const kpY = kpG + (KP1912 ? 1.3 : 1.0), kpX = gx - 0.22, kpZ = gz - 2.2;
    if (KP1912) {
      // a yellow frame, the panel in it, big keys (the left column worn bright), a hood with the lamp on it
      DB.add(bbox(0.04, 0.62, 0.5, 0.01, 1), pm('#e8c040', 0.7), kpX + 0.005, kpY, kpZ);   // (the rim rope's yellow: the batch's own material)
      DB.add(bbox(0.06, 0.5, 0.38, 0.01, 1), pm('#33302c', 0.6, { metalness: 0.4 }), kpX - 0.02, kpY, kpZ);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        DB.add(bbox(0.04, 0.1, 0.1, 0.012, 1), c === 0 ? pm('#e6dcc0', 0.25, { metalness: 0.8 }) : pm('#6a645c', 0.8), kpX - 0.06, kpY + 0.13 - r * 0.13, kpZ - 0.12 + c * 0.12);
      }
      DB.add(bbox(0.2, 0.04, 0.5, 0.01, 1), concrete, kpX - 0.06, kpY + 0.33, kpZ);
    } else {
      DB.add(bbox(0.05, 0.36, 0.28, 0.01, 1), pm('#33302c', 0.6, { metalness: 0.4 }), kpX, kpY, kpZ);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        DB.add(bbox(0.03, 0.06, 0.06, 0.008, 1), c === 0 ? pm('#e6dcc0', 0.25, { metalness: 0.8 }) : pm('#6a645c', 0.8), kpX - 0.035, kpY + 0.09 - r * 0.085, kpZ - 0.08 + c * 0.08);
      }
    }
    const kpLampM = new THREE.MeshStandardMaterial({ color: '#402020', emissive: '#000000', roughness: 0.4 });
    if (KP1912) mesh(group, cached('kpLamp2', () => new THREE.SphereGeometry(0.07, 10, 8)), kpLampM, kpX - 0.06, kpY + 0.42, kpZ, 0, { cast: false });
    else mesh(group, cached('kpLamp', () => new THREE.SphereGeometry(0.035, 8, 6)), kpLampM, kpX - 0.03, kpY + 0.22, kpZ, 0, { cast: false });
    let kpFlash = 0;
    updaters.push((dt) => { if (kpFlash > 0) { kpFlash -= dt; if (kpFlash <= 0) kpLampM.emissive.set(digGate.open ? '#30ff60' : '#000000'); } });
    digGate.lamp = (ok) => { kpLampM.emissive.set(ok ? '#30ff60' : '#ff2a1a'); kpFlash = ok ? 0 : 1.2; if (ok) digGate.open = true; };
    R.digKeypad = { ...W(kpX - 0.4, kpZ), y: kpY };
    const gc = stopOver(col({ type: 'box', x: gx, z: gz, hw: 0.2, hd: 2.1, top: H(gx, gz) + 1.6, noStand: true, seeThrough: true }), true);
    digGate.push(pole, gc); digGate.over = over;
    // (DIGGATE-2112: the rope stopped 0.63 rad short of the gate on its north side and its last post was missing, and
    //  the pole spans only 4.2 m of the 11 m gap: he walked in around either end of the barrier before the code. Now a
    //  post at the rope's loose end and a rope from it to the pole's north end, and from the pole's south end to the
    //  next post; ?diggate2112=old: as before)
    if (DIGGATE2112) {
      const at = (a) => [DIG.x + Math.cos(a) * (DIG.r + 1.5), DIG.z + Math.sin(a) * (DIG.r + 1.5)];
      const aN = 4 / 10 * Math.PI * 2 + 0.2 + Math.PI * 2 / 10, aS = 6 / 10 * Math.PI * 2 + 0.2;   // the rope's loose end; the next post
      const [nx, nz] = at(aN), [sx, sz] = at(aS);
      DB.add(cyl(0.07, 0.07, 1.3, 6, 0), darkWood, nx, H(nx, nz) + 0.65, nz);
      DB.add(cyl(0.07, 0.07, 1.3, 6, 0), darkWood, gx, H(gx, gz + 2.1) + 0.65, gz + 2.1);
      for (const [ax, az, bx, bz] of [[nx, nz, gx, gz + 2.1], [gx, gz - 2.3, sx, sz]]) {   // (south: from the keypad's post)
        const p0 = [ax, H(ax, az) + 1.1, az], p1 = [bx, H(bx, bz) + 1.1, bz];
        DB.add(tube([p0, [(ax + bx) / 2, (p0[1] + p1[1]) / 2 - 0.15, (az + bz) / 2], p1], 0.025, 5, 1), pm('#e8c040', 0.7), 0, 0, 0);
        stopOver(col({ type: 'box', x: (ax + bx) / 2, z: (az + bz) / 2, hw: Math.hypot(bx - ax, bz - az) / 2 + 0.15, hd: 0.1, rot: -Math.atan2(bz - az, bx - ax), top: Math.max(rimY + 1.3, p0[1] + 0.25, p1[1] + 0.25), noStand: true, seeThrough: true }));
      }
    }
    R.digGateSpot = W(gx - 1.5, gz);
    // tarps, buckets, sieves on terrace 1
    for (let k = 0; k < 6; k++) {
      const a = k * 1.05 + 0.5, x = DIG.x + Math.cos(a) * 13.8, z = DIG.z + Math.sin(a) * 13.8;
      const kb = geo613(130, 'bucket');   // (PROPS-613: ORDER-130's beaten iron bucket, earth heaped in it, its bail; ?props130=old: the open lathe)
      if (kb) DB.add(kb, mat613(), x, H(x, z), z, 0, -a, 0);
      else DB.add(lathe([[0.01, 0], [0.18, 0.01], [0.22, 0.32], [0.24, 0.34]], 10, 0), pm('#7a8a9a', 0.6, { metalness: 0.3 }), x, H(x, z), z);
    }
    // ladders down each terrace wall, beside the ramps (a quicker way down)
    for (let k = 0; k < 3; k++) {
      const a = DIG_RAMPS[k] + 0.9, rk = DIG.r - 4 * k;
      const x = DIG.x + Math.cos(a) * (rk - 0.25), z = DIG.z + Math.sin(a) * (rk - 0.25);
      const ytop = BASE - 1.6 * k, ybot = ytop - 1.6;
      for (const s of [-1, 1]) DB.add(cyl(0.035, 0.035, 2.0, 5, 0), wood, x + Math.sin(a) * s * 0.25, (ytop + ybot) / 2 + 0.2, z - Math.cos(a) * s * 0.25);
      for (let r = 0; r < 5; r++) DB.add(cyl(0.025, 0.025, 0.5, 5, 0), wood, x, ybot + 0.3 + r * 0.38, z, 0, -a, Math.PI / 2);
    }
    // timber shoring along the steep terrace walls (the ramps stay open)
    for (let k = 0; k < 3; k++) {
      const rk = DIG.r - 4 * k, ytop = BASE - 1.6 * k, ybot = ytop - 1.6;
      const n = Math.round(rk * Math.PI * 2 / 1.3);
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2;
        if (angDiff(a, DIG_RAMPS[k]) < 0.42) continue;
        const r0 = rk - 0.35, x = DIG.x + Math.cos(a) * r0, z = DIG.z + Math.sin(a) * r0;
        // (DESERTFIX-2312: the boards solid, above a jump's reach; seeThrough and noBall: the drones see and the ball flies as before)
        if (DIG_WALL && k >= DIG_WALL.from) { const wo = digWallOut(H, DIG, a, Math.PI / n, rk), q = rk + (wo - DIG_WALL.in) / 2; col({ type: 'box', x: DIG.x + Math.cos(a) * q, z: DIG.z + Math.sin(a) * q, hw: rk * Math.PI / n + 0.04, hd: (DIG_WALL.in + wo) / 2, rot: -a + Math.PI / 2, top: ytop + 1.4, bottom: ybot - 0.3, noStand: true, seeThrough: true, noBall: true, block: true }); }
        DB.add(bbox(1.32, 1.75, 0.1, 0.02, 0.8), plank, x, (ytop + ybot) / 2 + 0.05, z, 0, -a + Math.PI / 2, 0);
        if (i % 3 === 0) DB.add(cyl(0.07, 0.07, 1.9, 6, 0), darkWood, DIG.x + Math.cos(a) * (r0 - 0.1), (ytop + ybot) / 2 + 0.1, DIG.z + Math.sin(a) * (r0 - 0.1));
      }
    }
    // the bottom: a stone face with the carving, and three seals (old stone discs that slide when struck)
    const bottomY = BASE - 1.6 * 3;
    const wallA = DIG_RAMPS[2] + Math.PI;
    const cxw = DIG.x + Math.cos(wallA) * 3.2, czw = DIG.z + Math.sin(wallA) * 3.2;
    const face = new THREE.Group(); face.position.set(cxw, bottomY, czw); face.rotation.y = -wallA - Math.PI / 2; group.add(face);
    // the Temple of Bù's gate (Temple-Park, under Bald Mountain), POLISH-AUDIT #5: a free-standing pale sandstone
    // pylon. Local +z faces the pit's middle (the carved lintel, the stone door the three seals hold shut, the way in);
    // local -z is the outer face, the one the play camera sees from the rim: a big sun medallion with the five vents of
    // the carving in relief (the three warm ones light as their discs open), pilasters with inlays, lamps, a stepped
    // crest. Everything is merged geometry in a handful of materials; the glow is emissive, so there is no light to
    // add and no program to compile after loading. The door sinks into its groove on reveal() with a burst of warm
    // light and dust (src/game/story/dig.js calls it; its positions are untouched).
    const BU = cached('buVC', () => new THREE.MeshStandardMaterial({ map: buStoneTex(), color: '#ffffff', vertexColors: true, roughness: 0.92, emissive: '#4a3418', emissiveIntensity: 0.32 }));
    const buBatch = (parent) => { const b0 = new Batch(parent), b = { add(geo, m, ...a) { if (typeof m === 'string') b0.add(tinted(geo, m), BU, ...a); else b0.add(geo, m, ...a); return b; }, build: () => b0.build() }; return b; };
    const stL = '#fff8ea', stM = '#ecd0a4', stD = '#c29c70', terra = '#b9583c', recessM = pm('#1c120d', 1);
    const glowMat = (c, e, i) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, emissive: e, emissiveIntensity: i });
    const trimM = glowMat('#ffe2b0', '#ff9a3a', 0.55), lampM = glowMat('#ffd9a0', '#ff9a30', 1.15), innerM = new THREE.MeshStandardMaterial({ color: '#000000', roughness: 1, emissive: '#ffffff', emissiveMap: passageTex(), emissiveIntensity: 0 });
    const ventM = [0, 1, 2].map(() => glowMat('#ffe2b0', '#ff9a3a', 0.12));
    for (const m of [trimM, innerM, ...ventM]) m.userData.keep315 = true;   // (LAMPS-315: a state shown by its glow, not a lamp: not put out by day)
    const FB = buBatch(face);
    const HP = Math.PI / 2;
    // the body: plinth, wall, terracotta band, cornice and a stepped crest with a small sun on both faces
    FB.add(bbox(6.8, 0.35, 1.4, 0.05, 1.8), stM, 0, 0.175, -0.3);
    FB.add(bbox(6.2, 3.05, 0.95, 0.05, 1.8), stL, 0, 1.875, -0.325);
    FB.add(bbox(6.3, 0.28, 1.0, 0.03, 1.8), terra, 0, 3.2, -0.325);
    FB.add(bbox(6.7, 0.28, 1.4, 0.04, 1.8), stM, 0, 3.54, -0.3);
    FB.add(bbox(2.6, 0.3, 0.9, 0.04, 1.8), stL, 0, 3.83, -0.3);
    // the outer face (toward the camera): the medallion in layers, the five vents, pilasters with lit inlays
    FB.add(cyl(1.12, 1.12, 0.1, 28, 1.8), stM, 0, 1.75, -0.85, HP, 0, 0);
    FB.add(cyl(0.96, 0.96, 0.08, 28, 1.8), stD, 0, 1.75, -0.9, HP, 0, 0);
    FB.add(new THREE.TorusGeometry(0.82, 0.045, 5, 36), trimM, 0, 1.75, -0.955);
    FB.add(cyl(0.7, 0.7, 0.1, 28, 1.8), stL, 0, 1.75, -0.97, HP, 0, 0);
    FB.add(cyl(0.28, 0.34, 0.16, 16, 1.8), stM, 0, 1.75, -1.04, HP, 0, 0);
    for (let k = 0; k < 5; k++) {
      const a = HP + (k - 2) * 0.5, ex = Math.cos(a) * 1.42, ey = 1.75 + Math.sin(a) * 1.42;
      FB.add(bbox(0.16, 0.5, 0.1, 0.02, 1), k % 2 ? stD : ventM[k / 2], ex, ey, -0.86, 0, 0, a - HP);
    }
    for (const s of [-1, 1]) {
      FB.add(bbox(0.5, 2.75, 0.16, 0.03, 1.8), stM, s * 2.5, 1.75, -0.88);
      FB.add(bbox(0.07, 2.3, 0.04, 0.01, 1), trimM, s * 2.5, 1.75, -0.97);
      FB.add(bbox(0.5, 2.75, 0.16, 0.03, 1.8), stM, s * 2.5, 1.75, 0.23);
    }
    // the inner face (toward the pit): jambs, a carved header, the dark passage behind the door, lamps on pedestals
    for (const s of [-1, 1]) FB.add(bbox(0.6, 2.25, 0.26, 0.04, 1.8), stM, s * 1.5, 1.475, 0.28);
    FB.add(bbox(4.0, 0.8, 0.26, 0.04, 1.8), stL, 0, 3.0, 0.28);
    FB.add(bbox(3.5, 0.07, 0.05, 0.01, 1), stD, 0, 3.43, 0.4);
    FB.add(bbox(3.5, 0.07, 0.05, 0.01, 1), stD, 0, 2.57, 0.4);
    FB.add(bbox(2.4, 2.25, 0.06, 0.01, 1), recessM, 0, 1.475, 0.2);
    FB.add(bbox(2.2, 2.1, 0.02, 0.005, 1), innerM, 0, 1.45, 0.235);
    for (const [lx, lz, s] of [[-3.65, -0.7, -1], [3.65, -0.7, 1], [-2.6, 0.22, -1], [2.6, 0.22, 1]]) {
      FB.add(bbox(0.34, 1.35, 0.34, 0.04, 1.8), stM, lx, 0.675, lz);
      FB.add(bbox(0.42, 0.1, 0.42, 0.02, 1.8), stL, lx, 1.4, lz);
      FB.add(bbox(0.28, 0.42, 0.28, 0.04, 1), lampM, lx, 1.66, lz);
      FB.add(cyl(0.02, 0.26, 0.22, 4, 0), stD, lx, 2.0, lz, 0, Math.PI / 4, 0);
    }
    FB.build();
    // the stone door, until the seals open: its own group, so it can sink into the floor
    const doorG = new THREE.Group(); face.add(doorG);
    {
      const DG = buBatch(doorG);
      DG.add(bbox(2.3, 2.22, 0.2, 0.03, 1.8), stM, 0, 1.46, 0.31);
      DG.add(cyl(0.72, 0.72, 0.07, 26, 1.8), stL, 0, 1.5, 0.42, HP, 0, 0);
      DG.add(cyl(0.5, 0.5, 0.09, 22, 1.8), stD, 0, 1.5, 0.43, HP, 0, 0);
      DG.add(cyl(0.18, 0.22, 0.12, 14, 1.8), stL, 0, 1.5, 0.46, HP, 0, 0);
      for (const y of [0.72, 2.28]) DG.add(bbox(2.3, 0.12, 0.06, 0.015, 1.8), stD, 0, y, 0.43);
      DG.build();
    }
    const carv = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshStandardMaterial({ map: carvingTex(), roughness: 0.95 }));
    carv.position.set(0, 3.0, 0.415); face.add(carv);
    col({ type: 'box', x: cxw + Math.cos(wallA) * 0.3, z: czw + Math.sin(wallA) * 0.3, hw: 3.1, hd: 0.7, rot: wallA + Math.PI / 2, top: bottomY + 3.6, noStand: true });
    // reveal(): the door sinks, the passage and the sun ring light, a plume of dust and warm light rises (the room's
    // updaters get the particle system as their third argument). Called while the room has not yet run (a save
    // restored with the seals open) it jumps to the end without the show.
    let roomT = 0, rvT = -1, revealed = false, rvBurst = false, breathAcc = 0;
    const warmOpen = [false, false, false];
    const ease = (u) => u * u * (3 - 2 * u);
    const setReveal = (k) => {
      doorG.position.y = -2.6 * k;
      innerM.emissiveIntensity = 1.5 * k;
      trimM.emissiveIntensity = 0.55 + 1.1 * k;
      for (let i = 0; i < 3; i++) ventM[i].emissiveIntensity = Math.max(warmOpen[i] ? 1.3 : 0.12, 1.3 * k);
    };
    const doorSpot = new THREE.Vector3();
    updaters.push((dt, t, fx) => {
      roomT += dt;
      if (!fx) return;
      if (rvT < 0) {
        if (!revealed) return;
        // afterwards: a little warm air still breathes out of the open passage
        breathAcc += dt * 3;
        while (breathAcc >= 1) { breathAcc -= 1; face.localToWorld(doorSpot.set((Math.random() - 0.5) * 1.6, 0.4, 0.55)); fx.spawn({ x: doorSpot.x, y: doorSpot.y, z: doorSpot.z, vy: 0.5, vx: (Math.random() - 0.5) * 0.2, color: '#ffd9a0', a: 0.28, s0: 0.3, s1: 1.1, life: 2.2, add: 0.7, cell: 0, fi: 0.2, fo: 0.5, drift: 0.2 }); }
        return;
      }
      rvT += dt;
      const k = Math.min(1, rvT / 1.8);
      setReveal(ease(k));
      trimM.emissiveIntensity += 1.4 * Math.max(0, 1 - Math.abs(rvT - 1.2) / 0.6);   // a flash as the door clears
      if (!rvBurst) {
        rvBurst = true;
        face.localToWorld(doorSpot.set(0, 0.3, 0.7)); fx.burst(doorSpot.x, doorSpot.y, doorSpot.z, '#e8cfa0', 26, 1.1);
        fx.spawn({ x: doorSpot.x, y: doorSpot.y + 1.2, z: doorSpot.z, color: '#ffd490', a: 0.6, s0: 1.5, s1: 7, life: 1.4, add: 1, cell: 0, fi: 0.08, fo: 0.5, spin: 0 });
      }
      if (rvT < 2.6) {
        breathAcc += dt * 26;
        while (breathAcc >= 1) {
          breathAcc -= 1;
          face.localToWorld(doorSpot.set((Math.random() - 0.5) * 2.4, 0.2 + Math.random() * 0.5, 0.5 + Math.random() * 0.7));
          fx.spawn({ x: doorSpot.x, y: doorSpot.y, z: doorSpot.z, vx: (Math.random() - 0.5) * 0.5, vy: 1.4 + Math.random() * 1.2, vz: (Math.random() - 0.5) * 0.5, color: Math.random() < 0.5 ? '#e8cfa0' : '#ffd9a0', a: 0.5, s0: 0.4, s1: 1.8, life: 1.8 + Math.random() * 0.8, add: Math.random() < 0.5 ? 0.05 : 0.8, cell: Math.random() < 0.5 ? 1 : 0, drag: 0.4, grav: -0.2, drift: 0.4 });
        }
      } else if (rvT > 4) { rvT = -1; revealed = true; setReveal(1); }
    });
    // Five discs on pillars, like the five vents carved over the door. Bù's builders tied the door to the planet's
    // breath: only a disc with live heat behind it slides. Three are warm (pale crystals crust them and dust rises
    // off them: crystals grow where heat leaks, as Ilka says); two are cold and bare, their vents already closing.
    // Warm ones are ball targets with `seal` 0–2 (old saves' c4_seal0–2), cold ones carry `cold` 0–1 (story/dig.js).
    const sealM = tm('fortStone', { color: '#d8b090' });
    // (CRYSTALS-ONE-LOOK: the well's faceted crystals, shell + core, where octahedra were: crystallook.js)
    const cryP = crystalMats('cyan');
    // a crust of crystals around (x,y,z) (one batch for all) and dust motes drifting up out of it (one point cloud)
    const CB = new Batch(group, { cast: false }), motes = [];
    const breath = (x, y, z, n, s, seed, big = 1) => {
      const r = rng(seed);
      for (let i = 0; i < n; i++) {
        const k = (0.09 + r() * 0.12) * big, px = x + (r() - 0.5) * s, py = y + (r() - 0.3) * s * 0.4, pz = z + (r() - 0.5) * s, rx = (r() - 0.5) * 0.9, ry = r() * 3, rz = (r() - 0.5) * 0.9;
        CB.add(gemGeo(i, 1, 0.34), cryP.shell, px, py, pz, rx, ry, rz, k, k, k);
        CB.add(gemGeo(i, 1, 0.34, true, cryP.shell.userData.coreTint), cryP.core, px, py, pz, rx, ry, rz, k, k, k);
      }
      for (let i = 0; i < 6; i++) motes.push({ x, y, z, ph: i / 6 + r() * 0.1, dx: (r() - 0.5) * s, dz: (r() - 0.5) * s });
    };
    const SLOTS = [['seal', 0], ['cold', 0], ['seal', 1], ['cold', 1], ['seal', 2]];   // left to right, as the carving's vents
    const cold = [];
    // (SPELLS-UNIQUE-2112, the owner: "Why are the discs on the side?": each disc and its glow were turned with lookAt toward
    //  the dig's middle given in the region's own frame, but lookAt reads world space: the region stands 3.4 km east, so all
    //  five faced due west, edge-on or sideways on pillars set square to the world. Now each pillar is turned to face the
    //  last ramp's foot, the way he comes down, and its disc sits centred on that front face; the pillars stand in a fan round
    //  the foot, a little wider than the disc. ?spellsunique=old: as before)
    const footA = DIG_RAMPS[2], foot = { x: DIG.x + Math.cos(footA) * 6.6, z: DIG.z + Math.sin(footA) * 6.6 };
    const SU_DISCS = SPELLSUNIQUE;
    SLOTS.forEach(([kind, idx], k) => {
      const a = wallA + Math.PI + (k - 2) * 0.62;
      let sx = DIG.x + Math.cos(a) * 3.6, sz = DIG.z + Math.sin(a) * 3.6;
      let px = sx + Math.cos(a) * 0.55, pz = sz + Math.sin(a) * 0.55;
      let nx = 0, nz = 0;
      if (SU_DISCS) {
        // (a fan round the foot, 4.8 m from it, 26 degrees apart: on the old ring the outer two stood straight behind their
        //  neighbours as seen from the ramp; on the fan each has its own line of sight from the ramp and its foot)
        const th = (k - 2) * 0.454, ix = -Math.cos(footA), iz = -Math.sin(footA), lx = -Math.sin(footA), lz = Math.cos(footA);
        px = foot.x + (Math.cos(th) * ix + Math.sin(th) * lx) * 4.8; pz = foot.z + (Math.cos(th) * iz + Math.sin(th) * lz) * 4.8;
        const dx = foot.x - px, dz = foot.z - pz, l = Math.hypot(dx, dz) || 1; nx = dx / l; nz = dz / l;
        sx = px + nx * 0.56; sz = pz + nz * 0.56;   // (the front face at 0.45 from the pillar's middle; the disc 0.2 thick)
      }
      const disc = mesh(group, cached('seal', () => cyl(0.55, 0.55, 0.2, 18, 0)), sealM, sx, bottomY + 1.6, sz, 0);
      if (SU_DISCS) disc.lookAt(ox + sx + nx, bottomY + 1.6, oz + sz + nz); else disc.lookAt(DIG.x, bottomY + 1.6, DIG.z);
      disc.rotateX(Math.PI / 2);
      const glow = mesh(group, cached('sealGlow', () => new THREE.CircleGeometry(0.32, 16)), pm('#ffd890', 0.4, { emissive: '#ffb040', emissiveIntensity: 0 }).clone(), sx, bottomY + 1.6, sz, 0, { cast: false });
      glow.material.userData.keep315 = true;   // (LAMPS-315: the seal's state, not a lamp: not put out by day)
      if (SU_DISCS) glow.lookAt(ox + sx + nx, bottomY + 1.6, oz + sz + nz); else glow.lookAt(DIG.x, bottomY + 1.6, DIG.z);
      glow.translateZ(0.12);
      const pillarM = tm('fortStone', { color: kind === 'seal' ? '#b88a68' : '#9a8676' });
      if (SU_DISCS) {
        const ry = -Math.atan2(-nx, nz);   // (its width across the facing: its front face toward the ramp's foot)
        DB.add(bbox(1.3, 3.0, 0.9, 0.08, 1.5), pillarM, px, bottomY + 1.1, pz, 0, ry, 0);
        col({ type: 'box', x: px, z: pz, hw: 0.66, hd: 0.47, rot: ry, top: bottomY + 2.6, noStand: true });
      } else {
        DB.add(bbox(0.9, 3.0, 0.9, 0.08, 1.5), pillarM, px, bottomY + 1.1, pz);
        col({ type: 'cyl', x: px, z: pz, r: 0.6, top: bottomY + 2.6, noStand: true });
      }
      const S = { x: ox + sx, y: bottomY + 1.6, z: oz + sz, slot: k, on: false, face: SU_DISCS ? { x: nx, z: nz } : null, setOn(b) { this.on = !!b; glow.material.emissiveIntensity = b ? 2.2 : 0; if (kind === 'seal') { warmOpen[idx] = !!b; ventM[idx].emissiveIntensity = b || revealed ? 1.3 : 0.12; } } };
      if (kind === 'seal') {
        breath(px, bottomY + 2.62, pz, 7, 0.7, 300 + k);                                                        // on the pillar's top
        if (SU_DISCS) breath(sx + nx * 0.05, bottomY + 2.1, sz + nz * 0.05, 4, 0.5, 320 + k);                   // round the disc's rim
        else breath(sx - Math.cos(a) * 0.12, bottomY + 2.1, sz - Math.sin(a) * 0.12, 4, 0.5, 320 + k);          // round the disc's rim
        seals[idx] = S;
        R.ballTargets.push({ x: S.x, y: S.y, z: S.z, r: 0.8, seal: idx, ...(S.face ? { face: S.face } : {}) });
      } else {
        cold[idx] = S;
        R.ballTargets.push({ x: S.x, y: S.y, z: S.z, r: 0.7, cold: idx, ...(S.face ? { face: S.face } : {}) });
      }
    });
    // a crack beside the last ramp, crusted with the same crystals and breathing warm air: the rule shown safely
    // before the discs ask for it (story/dig.js: Twinsen remarks on it on his way down)
    // (on the side of the ramp he comes down from: the way round from the gate reaches it from lower angles)
    const crA = DIG_RAMPS[2] - 0.5, crR = DIG.r - 8 - 0.6;
    const crx = DIG.x + Math.cos(crA) * crR, crz = DIG.z + Math.sin(crA) * crR;
    DB.add(bbox(0.22, 1.6, 0.7, 0.02, 1), pm('#2a1c14', 1), DIG.x + Math.cos(crA) * (crR + 0.12), bottomY + 0.8, DIG.z + Math.sin(crA) * (crR + 0.12), 0, -crA, 0);
    breath(crx, bottomY + 0.2, crz, 10, 0.9, 340, 2.0);
    breath(crx, bottomY + 0.95, crz, 6, 0.55, 341, 1.4);
    CB.build();
    {
      const mp = new Float32Array(motes.length * 3), mg = new THREE.BufferGeometry();
      mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
      const pts = new THREE.Points(mg, new THREE.PointsMaterial({ color: '#fff0d0', size: 0.07, transparent: true, opacity: 0.8, depthWrite: false }));
      pts.frustumCulled = false; group.add(pts);
      updaters.push((dt, t) => {
        motes.forEach((p, i) => { const u = (t * 0.35 + p.ph) % 1; mp[i * 3] = p.x + p.dx * (1 + u); mp[i * 3 + 1] = p.y + 0.1 + u * 1.6; mp[i * 3 + 2] = p.z + p.dz * (1 + u); });
        mg.attributes.position.needsUpdate = true;
      });
    }
    DB.build();
    // SPELLS-UNIQUE-2112: the crystal-shelled mites' nest across the head of the last ramp, a heap of the glassy plates
    // their shells are made of; solid while one of them lives (story/spells613.js clears it as the last one dies). The
    // three hold the terrace before it (their homes); a ball or a blade glances off them, the lightning goes through.
    let nest = null;
    if (SPELLSUNIQUE && SPELLS613) {
      const nA = DIG_RAMPS[2], nR = DIG.r - 8 + 1.5, y2 = BASE - 3.2, r9 = rng(377), parts = [], cols = [];
      // (the game's own crystals (crystallook.js, CRYSTALS-ONE-LOOK) in the mites' violet: [x, y, z, yaw, tilt, h, r, v],
      //  each leaning toward (dx, dz))
      const gem = (x, z, dx, dz, h, r, tilt) => parts.push([x, H(x, z) - 0.06, z, Math.atan2(dx, dz) + (r9() - 0.5) * 0.9, tilt, h, r, (r9() * 4) | 0]);
      for (let i = 0; i < 34; i++) {
        const u = i / 33, b = nA + (u - 0.5) * 0.78, rr = nR + (r9() - 0.5) * 0.7, x = DIG.x + Math.cos(b) * rr, z = DIG.z + Math.sin(b) * rr;
        const big = Math.abs(u - 0.5) < 0.35 ? 1 : 0.75;
        for (let j = 0; j < 3; j++) { const t = r9() * 6.28; gem(x + Math.cos(t) * 0.18, z + Math.sin(t) * 0.18, Math.cos(t), Math.sin(t), (0.7 + r9() * 0.75) * big, 0.2 + r9() * 0.1, 0.15 + r9() * 0.45); }
      }
      // (and their crystal crept along the whole lip of the second terrace: the shored wall to the floor is 1.6 m he could
      //  drop anywhere, so a low hedge of it runs right round, leaning out over the drop)
      const lipR = DIG.r - 8 + 0.85, lip0 = nA + 0.39, lipN = HEDGE2312 ? 70 : 120;   // (HEDGE-2312: 0.8 m apart, about 0.4 m clear between two: he sees sand through it and still that he does not fit)
      for (let i = 0; i < lipN; i++) {
        const b = lip0 + (i + 0.5) / lipN * (Math.PI * 2 - 0.78), rr = lipR + (r9() - 0.5) * 0.3, x = DIG.x + Math.cos(b) * rr, z = DIG.z + Math.sin(b) * rr;
        gem(x, z, -Math.cos(b), -Math.sin(b), 0.55 + r9() * 0.5, 0.16 + r9() * 0.07, 0.25 + r9() * 0.35);
        if (!HEDGE2312 || i % 2) gem(x + Math.cos(b) * 0.2, z + Math.sin(b) * 0.2, Math.cos(b + 1.4), Math.sin(b + 1.4), 0.4 + r9() * 0.35, 0.13 + r9() * 0.05, 0.2 + r9() * 0.3);
      }
      const crust = nestCrust(parts, 'violet'); group.add(crust);
      const boxAt = (b, rr, hw, hd) => cols.push(col({ type: 'box', x: DIG.x + Math.cos(b) * rr, z: DIG.z + Math.sin(b) * rr, hw, hd, rot: -Math.atan2(Math.cos(b), -Math.sin(b)), top: y2 + 3.0, noStand: true, seeThrough: true }));   // (above a jump's reach)
      for (let k = 0; k < 6; k++) boxAt(nA + (k / 5 - 0.5) * 0.72, nR, 0.82, 0.4);
      const lipK = 26, lipSpan = Math.PI * 2 - 0.7;
      for (let k = 0; k < lipK; k++) boxAt(nA + 0.35 + (k + 0.5) / lipK * lipSpan, lipR, lipR * lipSpan / lipK / 2 + 0.12, 0.3);
      const homes = [-0.21, 0.0, 0.21].map((d) => { const b = nA + d, x = DIG.x + Math.cos(b) * (nR + 1.2), z = DIG.z + Math.sin(b) * (nR + 1.2); return { ...W(x, z), y: y2 }; });
      const mid = { ...W(DIG.x + Math.cos(nA) * nR, DIG.z + Math.sin(nA) * nR), y: y2 };
      nest = { ...mid, homes, up: true, crust,
        // up: the crust there and solid; down: gone (fx: it cracks, goes dull and falls in, with dust and shards)
        set(up, fx = false) {
          this.up = !!up; crust.visible = this.up; for (const c of cols) c.enabled = this.up;
          if (!up && fx && this.fx) this.fx(mid);
        } };
    }
    R.dig = {
      ...W(DIG.x, DIG.z), bottomY, seals, cold, crack: { ...W(crx, crz), y: bottomY }, nest,
      gate: { ...R.digGateSpot, isOpen: false, open() { if (this.isOpen) return; this.isOpen = true; digGate[0].rotation.x = -1.4; digGate[0].position.y += 1.2; digGate[1].enabled = false; for (const c of digGate.over) c.enabled = false; digGate.lamp(true); }, flash(ok) { digGate.lamp(ok); }, keypad: R.digKeypad },
      carvings: W(DIG.x + Math.cos(wallA) * 2.0, DIG.z + Math.sin(wallA) * 2.0),
      door: W(DIG.x + Math.cos(wallA) * 2.7, DIG.z + Math.sin(wallA) * 2.7),   // the temple's gate (enter here)
      reveal() {
        if (revealed || rvT >= 0) return;
        if (roomT < 0.3) { revealed = true; setReveal(1); return; }   // (a restored save: no show)
        rvT = 0; rvBurst = false;
      },
    };
  }

  // the Esmers' shuttles come and go through Bald Mountain (LBA2): two circling over Temple-Park
  shuttleTraffic(group, updaters, { cx: DIG.x, cz: DIG.z, y: 30, r: 60, n: 2, speed: 0.05 });
  yield;   // (TITLE-LOAD: a step of the build: the loading card paints between steps, regions.js buildAsync)

  // ================================================================ FunFrock's buried condenser hall
  let hall167door = null;
  {
    const gy = H(RUINS.x, RUINS.z);
    const UB = new Batch(group);
    UB.add(bbox(7, 3.6, 4, 0.3, 2.6), concrete, RUINS.x, gy + 1.2, RUINS.z - 1.0);
    if (!W167T) {   // (WORLD-167t: the door shut until the dig, the vents upright: world167t.js hall167)
      UB.add(bbox(2.6, 2.6, 0.5, 0.05, 1), pm('#1a1612', 0.95), RUINS.x, gy + 1.3, RUINS.z + 1.0);
      UB.add(bbox(1.2, 2.4, 0.12, 0.02, 1), rust, RUINS.x - 0.6, gy + 1.2, RUINS.z + 1.3, 0, 0.6, 0);
    }
    UB.add(bbox(3.2, 0.4, 0.8, 0.06, 1), concrete, RUINS.x, gy + 2.75, RUINS.z + 1.1);
    if (!W167T) for (const s of [-1, 1]) UB.add(cyl(0.3, 0.35, 3.0, 10, 1), rust, RUINS.x + s * 4.2, gy + 0.8, RUINS.z - 2.2, 0.3, 0, s * 0.4);
    UB.build();
    if (W167T) hall167door = hall167({ group, H, col, RU: RUINS, gy, rust });
    const hc = col({ type: 'box', x: RUINS.x, z: RUINS.z - 1.0, hw: 3.5, hd: 2.0, top: gy + 3 });
    // (CAM-ROOFEDGE, PLAYTHROUGH PT-3: the hall's shape for the play camera, the lintel slab over the door included — it
    //  stands 0.5 m proud of the collider: out of the door the camera looked over the collider's edge and the slab hid
    //  him from the waist down, standing, for as long as he stood. The hall is half buried: too low over the dune for a
    //  volume of its own, occAuto)
    hc.camSkip = true;
    roomOcc(R, physics.terrain).add({ kind: 'box', x: ox + RUINS.x, z: oz + RUINS.z - 0.75, hw: 3.6, hd: 2.3, y0: gy - 0.7, y1: gy + 3.05, name: 'condenser hall' });
  }
  // sand drifted against the door (chapter 5 digs it out), and the plume once the steam runs through
  const drift = W167T ? hallDrift167(group, tm('sand', { color: '#f6deb0' }), RUINS, H)
    : mesh(group, new THREE.SphereGeometry(1.8, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.2, 0.75, 0.7), tm('sand', { color: '#f6deb0' }), RUINS.x, H(RUINS.x, RUINS.z + 1.6) - 0.1, RUINS.z + 1.6);
  // (SOLID-2612: the heap stops him where it stands higher than his ankle; gone once it is dug out)
  const heapCol = SOLID2612 && col({ type: 'cyl', x: RUINS.x, z: RUINS.z + 1.0, r: 2.3, top: drift.position.y + 1.35, bottom: drift.position.y - 1.5, block: true, seeThrough: true });
  // (FX-SOFT: the two plumes were hard white open cylinders: now soft puffs that rise from the pipes' tops, swell, wander
  //  and thin out, from the game's particle system, which the room's updaters get as their third argument)
  const plumes = [-1, 1].map((sx) => ({ sx, pl: new Plume({ rate: 11, rise: 2.5, h: 9.5, w0: 0.8, w1: 3.8, a: 0.6, add: 0.08, drift: 1.1 }) }));
  let plumeLevel = 0;
  updaters.push((dt, t, fx) => {
    if (plumeLevel <= 0 || !fx) return;
    const gy = H(RUINS.x, RUINS.z) + VENT167.top;   // (WORLD-167t: from the upright vents' tops; ?world167=old 2.4 m, 4.2 m out)
    for (const p of plumes) p.pl.tick(fx, dt, ox + RUINS.x + p.sx * VENT167.x, gy, oz + RUINS.z - 2.2, plumeLevel);
  });
  R.ruins = {
    ...W(RUINS.x, RUINS.z), door: W(RUINS.x, RUINS.z + 1.6), stand: W(RUINS.x, RUINS.z + 3.6),
    setDrift(b) { drift.visible = !!b; if (heapCol) heapCol.enabled = !!b; hall167door?.setShut(!!b); },   // (WORLD-167t: the door shut while the drift buries it; dug out, it is open)
    setPlume(v) { plumeLevel = v; },
  };

  // ================================================================ Hesk's sand-yacht (POLISH-AUDIT #7)
  // A land-yacht: a planked hull with a coaming and a bench, a keel, an outrigger axle with two spoked wheels (rubber
  // tyres, brass hubs), a single steering wheel in a fork under the bow with a tiller, a tapering mast with a boom, a
  // double-sided cloth sail with some belly, stays, shrouds and a sheet, and a pennant. The hull sits where the old
  // plank did (deck 0.72 m up, where the rider stands), the wheels keep the old track, and the parts are merged into
  // five meshes plus the sail. Local +x is forward.
  const yacht = new THREE.Group();
  {
    const hullPts = () => {   // plan outline, x forward, (shape y = -z in the world)
      const s = new THREE.Shape();
      s.moveTo(1.3, 0);
      s.bezierCurveTo(1.05, 0.26, 0.5, 0.62, -0.1, 0.64);
      s.lineTo(-1.1, 0.6);
      s.quadraticCurveTo(-1.8, 0.52, -1.8, 0);
      s.quadraticCurveTo(-1.8, -0.52, -1.1, -0.6);
      s.lineTo(-0.1, -0.64);
      s.bezierCurveTo(0.5, -0.62, 1.05, -0.26, 1.3, 0);
      return s;
    };
    const hullG = cached('yHull', () => {   // the planked body, 0.38 .. 0.72 m
      const g = new THREE.ExtrudeGeometry(hullPts(), { depth: 0.34, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2, curveSegments: 10 });
      g.rotateX(-Math.PI / 2); g.translate(0, 0.38, 0);
      return boxUV(g, 1.2);
    });
    const coamingG = cached('yCoaming', () => {   // the rim round the cockpit, 0.72 .. 0.92 m
      const s = hullPts(), pts = s.getPoints(36), hole = new THREE.Path();
      pts.forEach((p, i) => { const x = -0.2 + (p.x + 0.2) * 0.8, y = p.y * 0.62; if (i) hole.lineTo(x, y); else hole.moveTo(x, y); });
      s.holes.push(hole);
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 1, curveSegments: 10 });
      g.rotateX(-Math.PI / 2); g.translate(0, 0.72, 0);
      return boxUV(g, 1.2);
    });
    const tyreG = cached('yTyre', () => new THREE.TorusGeometry(0.25, 0.085, 8, 18));
    const tyre = '#2a2522', hub = '#c8a050', ropeM = '#d8c49a', iron = '#4a4440', darkWood = Wd('#6a4528');
    const YB = tintedBatch(yacht);
    YB.add(hullG, Wd('#f6dcae'), 0, 0, 0);
    YB.add(coamingG, Wd('#d4693c'), 0, 0, 0);   // (a painted rim: Hesk's orange)
    YB.add(bbox(3.4, 0.14, 0.16, 0.04, 1), darkWood, -0.15, 0.31, 0);                // the keel
    YB.add(bbox(0.2, 0.06, 0.9, 0.02, 1), darkWood, 1.12, 0.78, 0);                  // the foredeck beam
    // the bench and its backrest, behind the rider
    YB.add(bbox(0.5, 0.12, 0.95, 0.03, 1), Wd('#d8b080'), -1.0, 0.86, 0);
    YB.add(bbox(0.1, 0.46, 0.95, 0.03, 1), Wd('#d8b080'), -1.3, 1.1, 0, 0, 0, -0.12);
    // the rear axle: one beam through the hull, a brace to each wheel, a fork on each side of the wheel
    YB.add(bbox(0.14, 0.12, 3.15, 0.03, 1), darkWood, -0.9, 0.55, 0);
    for (const s of [-1, 1]) {
      rod(YB, [-0.9, 0.55, s * 0.6], [-1.15, 0.9, s * 0.62], 0.025, darkWood);
      rod(YB, [-0.9, 0.55, s * 1.5], [-0.5, 0.82, s * 0.62], 0.03, darkWood);
      for (const k of [-1, 1]) YB.add(bbox(0.05, 0.34, 0.04, 0.01, 1), iron, -0.9, 0.46, s * 1.5 + k * 0.14);
    }
    // the wheels: tyre, hub and three crossed spokes each; the front one sits in a fork on a bowsprit
    const wheel = (x, z) => {
      YB.add(tyreG, tyre, x, 0.335, z);
      YB.add(cyl(0.07, 0.07, 0.2, 10, 0), hub, x, 0.335, z, Math.PI / 2, 0, 0);
      for (let k = 0; k < 3; k++) YB.add(bbox(0.5, 0.03, 0.03, 0.005, 1), iron, x, 0.335, z, 0, 0, k * Math.PI / 3);
    };
    wheel(-0.9, 1.5); wheel(-0.9, -1.5); wheel(1.62, 0);
    YB.add(bbox(0.7, 0.1, 0.12, 0.02, 1), darkWood, 1.28, 0.7, 0);                  // the bowsprit
    for (const k of [-1, 1]) YB.add(bbox(0.05, 0.42, 0.04, 0.01, 1), iron, 1.62, 0.55, k * 0.14);
    YB.add(bbox(0.1, 0.05, 0.36, 0.01, 1), iron, 1.62, 0.76, 0);
    rod(YB, [1.5, 0.78, 0], [0.45, 1.0, 0], 0.025, darkWood);                          // the tiller, a pole back to the rider
    // the mast (tapering) with a masthead block, and the stays
    YB.add(cyl(0.035, 0.07, 4.4, 8, 0), darkWood, 0.35, 2.92, 0);
    YB.add(cyl(0.09, 0.09, 0.1, 8, 0), iron, 0.35, 5.12, 0);
    const MH = [0.35, 5.08, 0];
    rod(YB, MH, [1.28, 0.74, 0], 0.012, ropeM, 4);                                     // forestay to the bow
    rod(YB, MH, [-1.75, 0.82, 0], 0.012, ropeM, 4);                                    // backstay to the stern
    for (const s of [-1, 1]) { rod(YB, [0.35, 3.7, 0], [0.05, 0.9, s * 0.64], 0.012, ropeM, 4); rod(YB, [0.35, 3.7, 0], [0.75, 0.9, s * 0.62], 0.012, ropeM, 4); }
    YB.build();
    // the rig that swings out: boom, sheet and the sail (it is turned a little off the keel, as if sheeted in)
    const rig = new THREE.Group(); rig.position.set(0.35, 0, 0); rig.rotation.y = 0.1; yacht.add(rig);
    {
      const RB = tintedBatch(rig);
      rod(RB, [0, 1.15, 0], [-2.3, 1.06, 0], 0.04, darkWood);                          // the boom
      rod(RB, [-2.0, 1.08, 0], [-1.85, 0.86, 0.02], 0.012, ropeM, 4);   // the sheet down to a cleat
      RB.add(bbox(0.1, 0.06, 0.1, 0.01, 1), iron, -1.85, 0.84, 0.02);
      RB.build();
      const sail = new THREE.Mesh(cached('sailGrid', () => {
        // a triangular sail, luff on the mast (x 0), foot on the boom, head at the masthead; a belly of 0.28 m
        const NU = 6, NV = 10, pos = [], uv = [], idx = [];
        for (let j = 0; j <= NV; j++) {
          const v = j / NV, chord = 2.25 * (1 - v) + 0.05, y = 1.2 + v * 3.75;
          for (let i = 0; i <= NU; i++) {
            const u = i / NU, belly = Math.sin(Math.PI * u) * chord * 0.12 * (1 - v * 0.35);
            pos.push(-u * chord - 0.04, y - u * 0.1 * (1 - v), belly); uv.push(u, v);
          }
        }
        for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
        return g;
      }), new THREE.MeshStandardMaterial({ map: sailTex(), side: THREE.DoubleSide, roughness: 0.92 }));
      sail.castShadow = true; rig.add(sail);
    }
    // a pennant at the masthead
    const flag = new THREE.Mesh(cached('yFlag', () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0.3, 0, -0.75, 0.15, 0.05], 3)); g.setIndex([0, 1, 2]); g.computeVertexNormals(); return g; }), canvas('#2f7a9a'));
    flag.position.set(0.35, 5.0, 0); yacht.add(flag);
  }
  // (DESERT-1812 D0: YACHT and its ends are desert1812/paths.js's)
  // (PLACE-3: parked, the yacht stands on its three wheels: tipped to the ground under them (pitch and roll in its own
  //  frame, then its heading). Set where it stops, not while it rides: at the village one rear wheel stood 26 cm in the
  //  sand slope)
  yacht.rotation.order = 'YXZ';
  const seat = () => {
    const ry = yacht.rotation.y, c = Math.cos(ry), s = Math.sin(ry), x0 = yacht.position.x, z0 = yacht.position.z;
    const at = (lx, lz) => H(x0 + lx * c + lz * s, z0 - lx * s + lz * c);
    const hA = at(-0.9, 1.5), hB = at(-0.9, -1.5), hF = at(1.62, 0), hR = (hA + hB) / 2, k = (hF - hR) / 2.52;
    yacht.rotation.z = Math.atan(k); yacht.rotation.x = -Math.atan((hA - hB) / 3);
    yacht.position.y = hR + 0.9 * k;
  };
  yacht.position.set(YACHT.x, H(YACHT.x, YACHT.z), YACHT.z); group.add(yacht); seat();
  const yachtCol = col({ type: 'box', x: YACHT.x, z: YACHT.z, hw: 1.8, hd: 0.7, top: H(YACHT.x, YACHT.z) + 0.8, noStand: true });
  yield;   // (TITLE-LOAD: a step of the build: the loading card paints between steps, regions.js buildAsync)
  const YPATHS = YACHT_ROUTES;   // (keshlife.js: Hesk's poles keep clear of them)
  const ENDS = { village: [YACHT.x, YACHT.z, YPATHS.toVillage], camp: [...YACHT_ENDS.camp, YPATHS.toCamp], dig: [...YACHT_ENDS.dig, YPATHS.toDig] };
  R.yacht = {
    ...W(YACHT.x, YACHT.z), a: YACHT.a, riding: null,
    group: yacht,   // (VEHICLES-2, P191: Hesk's yacht line's films fly its twin and hide it meanwhile: story/vehicles2.js)
    // where the yacht is parked: 'village', 'camp' or 'dig' (for saves)
    placeAt(key) {
      const e = ENDS[key]; if (!e) return;
      const P = e[2], a = P[P.length - 2], b = P[P.length - 1];
      yacht.position.set(e[0], H(e[0], e[1]), e[1]); yacht.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); seat();
      yachtCol.x = ox + e[0]; yachtCol.z = oz + e[1]; yachtCol.top = H(e[0], e[1]) + 0.8; yachtCol.rot = yacht.rotation.y; physics.update(yachtCol);   // (turned with the hull: it stayed east-west)
      this.x = ox + e[0]; this.z = oz + e[1];
    },
    spot(key) { const e = ENDS[key]; return e ? W(e[0], e[1]) : null; },
    // carry the hero along a path (a short ride, then done(); the yacht stays at the end)
    ride(key, hero, done) {
      const P = YPATHS[key]; if (!P) { done?.(); return; }
      const L = []; let tot = 0; for (let i = 0; i < P.length - 1; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); L.push(l); tot += l; }
      this.riding = { P, L, tot, d: 0, hero, done };
      yachtCol.enabled = false;
    },
  };
  R.yachtStops = buildYachtStops({ group, col, H });   // (VEHICLES-2: the line's posts, with the area: its lazy group)
  updaters.push((dt) => {
    const Y = R.yacht.riding; if (!Y) return;
    Y.d = Math.min(Y.tot, Y.d + dt * 11);
    let d = Y.d, i = 0; while (i < Y.L.length - 1 && d > Y.L[i]) { d -= Y.L[i]; i++; }
    const t = Math.min(1, d / Y.L[i]), a = Y.P[i], b = Y.P[i + 1];
    const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
    yacht.position.set(x, H(x, z), z); yacht.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    yacht.rotation.z = Math.sin(Y.d * 0.7) * 0.03; yacht.rotation.x = 0;
    if (Y.hero) { Y.hero.pos.set(ox + x, H(x, z) + 0.75, oz + z); Y.hero.angle = Math.atan2(b[0] - a[0], b[1] - a[1]); Y.hero.vy = 0; Y.hero.onGround = true; }
    if (Y.d >= Y.tot) {
      R.yacht.riding = null; seat();
      yachtCol.x = ox + x; yachtCol.z = oz + z; yachtCol.top = H(x, z) + 0.8; yachtCol.rot = yacht.rotation.y; physics.update(yachtCol); yachtCol.enabled = true;
      R.yacht.x = ox + x; R.yacht.z = oz + z;
      if (Y.hero) { const side = -Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2; const hx = x + Math.cos(side) * 1.8, hz = z - Math.sin(side) * 1.8; Y.hero.pos.set(ox + hx, H(hx, hz), oz + hz); }
      Y.done?.();
    }
  });

  // ================================================================ the sandstorm
  {
    const N = 260, pos = new Float32Array(N * 3), seed = [];
    for (let i = 0; i < N; i++) seed.push([(rr() - 0.5) * 80, rr() * 10, (rr() - 0.5) * 80, 0.6 + rr()]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dust = new THREE.Points(g, new THREE.PointsMaterial({ color: '#e8c890', size: 1.6, transparent: true, opacity: 0, depthWrite: false, map: ctex('dustp', 64, 64, (x, S) => { const gr = x.createRadialGradient(S / 2, S / 2, 1, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(255,240,210,0.9)'); gr.addColorStop(1, 'rgba(255,240,210,0)'); x.fillStyle = gr; x.fillRect(0, 0, S, S); }, false) }));
    dust.frustumCulled = false; group.add(dust);
    const clear = new THREE.Color('#f0d2a2'), storm = new THREE.Color('#d8a868');
    let level = 0, t = 0, dustPlaced = false;
    R.storm = {
      level: 0,
      setLevel(k) { this.level = Math.max(0, Math.min(1, k)); },
      focus: null,
    };
    updaters.push((dt) => {
      t += dt;
      level += (R.storm.level - level) * Math.min(1, dt * 0.8);
      R.env.fogRange[0] = 80 - level * 70; R.env.fogRange[1] = 280 - level * 235;
      R.env.fogColor.copy(clear).lerp(storm, level);
      dust.material.opacity = level * 0.55; dust.visible = level > 0.02;
      if (!dust.visible) return;
      const f = R.storm.focus || { x: ox, z: oz };
      // (FIX-195 / P198: each grain keeps its own place in the world, wrapped in an 80 m square round him — they were drawn
      //  at his position plus an offset, so the storm walked with him; each rides the ground under itself)
      const fx = f.x - ox, fz = f.z - oz;
      if (!dustPlaced) { dustPlaced = true; for (const s of seed) { s[0] += fx; s[2] += fz; } }
      for (let i = 0; i < N; i++) {
        const s = seed[i];
        s[0] += dt * 14 * s[3];
        s[0] = fx + (s[0] - fx) - 80 * Math.floor((s[0] - fx) / 80 + 0.5); s[2] = fz + (s[2] - fz) - 80 * Math.floor((s[2] - fz) / 80 + 0.5);
        pos[i * 3] = s[0]; pos[i * 3 + 1] = H(s[0], s[2]) + s[1] + Math.sin(t * 2 + i) * 0.4; pos[i * 3 + 2] = s[2];
      }
      g.attributes.position.needsUpdate = true;
    });
  }

  // Kesh twelve years on: the cool room, Lumi's loom and sail, the sand screens, Hesk's poles and yacht stop
  R.kesh = buildKesh({ group, col, H, W, updaters, ox, oz });

  // ================================================================ the original's old places (WORLD-80 step 3)
  // a still palm (no sway), its trunk and fronds in the island's batch, for the plaza, the compound and the corral
  let palmN = 0;
  const staticPalm = (px, pz, s, ry, off = false, dry = false) => {   // (DESERTTOWN2-2112: dry, its fronds straw, as the original's two on the harbour's lawn)
    if (off) { palmN++; return; }   // (DESERT-1812 D1: a palm not planted still counts, so the rest keep their kinds)
    const N = palm142(palmN++ % 3, dry);   // (NATURE-142 part 2: ORDER-142's palm, the variant by the palm's number: the trunk and the crown each in the island's batch; null: the old one)
    if (N) {
      const y = H(px, pz) - 0.1, k = s * PALM142_K;
      B.add(N.trunk, woodMat(N), px, y, pz, 0, ry, 0, k); B.add(dry && !N.own ? dryFronds(N.fronds) : N.fronds, PALM142_LEAF(), px, y, pz, 0, ry, 0, k);
      col({ type: 'cyl', x: px, z: pz, r: 0.24 * k, top: y + N.top * k, seeThrough: true });
      return;
    }
    const y = H(px, pz) - 0.1, c = Math.cos(ry), sn = Math.sin(ry), trunkM = pm('#b89068', 0.9), leafM = pm('#5a8a3a', 0.8, { side: THREE.DoubleSide });
    for (const [geo, lx, ly] of palmTrunkG()) B.add(geo, trunkM, px + c * lx * s, y + ly * s, pz - sn * lx * s, 0, ry, -0.06, s);
    const cx = px + c * 0.55 * s, cz = pz - sn * 0.55 * s, cy = y + 5.6 * s;
    for (let k = 0; k < 8; k++) B.add(frondG(), leafM, cx, cy, cz, 0, ry + k / 8 * Math.PI * 2 + Math.sin(k * 2.3 + px) * 0.15, 0.15, s);
    col({ type: 'cyl', x: px, z: pz, r: 0.3 * s, top: y + 6 * s, seeThrough: true });
  };
  // a wooden signpost: the board on two posts, facing ry
  const signAt = (text, x, z, ry, bg, y = H(x, z)) => {
    const c = Math.cos(ry), s = Math.sin(ry);
    // (REVIEW-DESERT-ART a: a board with a painted face on each side, each reading the right way round; one
    //  double-sided face read mirrored from behind, from the bridge and on the way out)
    const sm = new THREE.MeshStandardMaterial({ map: signTex(text, bg, 384), roughness: 0.8 });
    B.add(bbox(2.46, 0.66, 0.06, 0.01, 1), darkWood, x, y + 1.55, z, 0, ry, 0);
    for (const k of [1, -1]) { const sg = new THREE.Mesh(emq(), sm); sg.scale.set(2.4, 0.6, 1); sg.position.set(x + s * 0.035 * k, y + 1.55, z + c * 0.035 * k); sg.rotation.y = ry + (k < 0 ? Math.PI : 0); group.add(sg); }
    for (const k of [-1.25, 1.25]) rod(B, [x + c * k, y, z - s * k], [x + c * k, y + 1.95, z - s * k], 0.05, darkWood);
    col({ type: 'box', x, z, hw: 1.3, hd: 0.15, rot: ry, top: y + 1.9, noStand: true, seeThrough: true });
    if (text === 'SCHOOL OF MAGIC') R.reads.push({ id: 'school', ...W(x + s * 1.1, z + c * 1.1), r: 1.5 });   // (from its painted east face)
  };
  buildOldPlaces({ R, B, col, H: dt2H(H), W, palm: staticPalm, signAt, group, terrain: physics.terrain });   // (DESERTTOWN2-2112 dt2H: what stands on a wall's top stands on it)
  buildPolish1({ R, B, col, H, W, palm: staticPalm, signAt, group, terrain: physics.terrain, awningFade: AWNING1212 ? (m) => awningFade(m, updaters) : null });   // (DESERT-POLISH-1, desertpolish1.js; DESERT-POLISH-4: the café's awning fades as the stall's does)
  if (R.dp1Reads) R.reads.push(...R.dp1Reads);
  R.saneSpot = (at) => dp1SaneSpot(R, at, ox, oz);   // (DESERT-POLISH-1: an old save standing where the square's or the cemetery's things stand now: Game.applySave)
  if (BU70) { buildBu70Places({ R, B, col, H, W, group, terrain: physics.terrain }); R.reads.push(...R.bu70.reads); }   // (BU-70: the temple's upper hall, the old landing pad)
  if (E202) { buildEsmerPlaces({ group, R, B, col, H, W }); R.reads.push(...R.e202.reads); }   // (ESMERBASE-202, ?esmer202=old turns it off: the mesa's top, the climb, the base's ways in)
  buildPolish2({ R, B, col, H, W, group });   // (DESERT-POLISH-2, desertpolish2.js: after every other place, so nothing else moves)
  buildPolish3({ R, B, col, H, W, group });   // (DESERT-POLISH-3, desertpolish3.js: Temple Park's gate and well in section 67, the dig's gate board)
  buildPark170({ R, B, col, H, W, group });   // (PARK-170, park170.js: the corner of Temple-Park Odo still tends; ?park170=old none)
  { const s1 = R.saneSpot; R.saneSpot = (at) => s1(at) || dp2SaneSpot(R, at, ox, oz); }
  { const s2 = R.saneSpot; R.saneSpot = (at) => s2(at) || dp3SaneSpot(R, at, ox, oz); }
  buildPolish4({ R, B, col, H, W, group });   // (DESERT-POLISH-4, desertpolish4.js: the kerb, Baldino's letter box, the hatch, the washing line, the School's graves)
  buildFinishDesert({ B, col, H, W });   // (FINISH-2112: the flight from the quay street up to the Port Ludo arch; ?finish2112=old none)
  buildD4({ R, B, col, H, W, physics });   // (DESERT-1812 D4, desertd4.js: the crater's kit pieces on the original's spots)
  buildD5({ R, B, col, H, W, group, physics });   // (DESERT-1812 D5, desertd5.js: the quay, the breakwater, the lighthouses, the boat, the crane, the shuttle)
  { const s3 = R.saneSpot; R.saneSpot = (at) => s3(at) || dp4SaneSpot(R, at, ox, oz); }
  { const s6 = R.saneSpot; R.saneSpot = (at) => s6(at) || d4SaneSpot(R, at, ox, oz); }
  { const s7 = R.saneSpot; R.saneSpot = (at) => d5SaneSpot(R, at, ox, oz) || s7(at); }   // (DESERT-1812 D5: on the old pier (the landing now), inside a harbour piece (clear of it))   // (DESERT-1812 D4: inside a crater piece, the moved hall or tower)
  // DESERT-BREAK (FEEDBACK-REGISTRY row 343): each pass moves an old save that stands within 0.45-0.5 m of one of its
  // solids to that pass's nearest open spot, and the island has four of those for DP1: a save a metre in front of the
  // café's counter, by a table, loaded 7.2 m away in the square. A spot outside every solid's own box, on the ground
  // with nothing stood on it, room for him there and ways off it, is kept where it was saved. Inside a box (behind the bazaar's
  // trestles, in a wall), as before. `?desertbreak=old`: the margin alone decides.
  if (DBRK) { const s4 = R.saneSpot, lists = () => [R.dp1, R.dp2, R.dp3, R.dp4].flatMap((L) => L?.solids || []);
    R.saneSpot = (at) => { const s = s4(at); if (!s) return s;
      const x = at.x - ox, z = at.z - oz;
      if (lists().some((q) => Math.abs(x - q.x) < q.hw + 0.05 && Math.abs(z - q.z) < q.hd + 0.05)) return s;
      // (where the load puts him: Game.onRoomFloor, the highest surface there; on the sand itself, not on a thing's top)
      const lo = physics.groundAt(at.x, at.z), terr = physics.terrain.heightAt(at.x, at.z);
      if (Math.abs(lo - terr) > 0.3 || physics.blockedAt(at.x, at.z, lo, 0.45)) return s;
      // (and he walks off it: of 8 ways, 6 or more take him 0.2 m in four short steps; a corner between two solids is answered)
      let ways = 0; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, act = { pos: new THREE.Vector3(at.x, lo, at.z), radius: globalThis.game?.hero?.radius ?? 0.45, onGround: true, vy: 0 };
        for (let i = 0; i < 4; i++) physics.move(act, Math.sin(a) * 0.1, Math.cos(a) * 0.1); if (Math.hypot(act.pos.x - at.x, act.pos.z - at.z) > 0.2) ways++; }
      return ways >= 6 ? null : s; }; }
  // OLDSAVE-IN (FEEDBACK-REGISTRY row 352, `?oldsavein=old`; the owner's brief, appendix A §7: "an old save that turns up
  // inside a building that has moved: back to a passable spot nearby in the same area, without resetting quests"): a save
  // from before LOAD-ROOF (no floor kept: at.loadFloor unset) standing inside one of the island's buildings (a solid box
  // the camera treats as a building, camSkip; not a floor anyone walks on: deck, walkTop) loaded him on its roof, 2 m and
  // more over every ground round it. Now: the nearest open spot on the ground round that building (dry, on the ground,
  // room for him, 6 of 8 ways off: as DESERT-BREAK's). A save with its floor (he stood up there) is left as it was.
  if (OLDSAVEIN) { const s5 = R.saneSpot;
    const inBox = (c, x, z, m = 0) => { const dx = x - c.x, dz = z - c.z; return Math.abs(dx * c.cos - dz * c.sin) < c.hw + m && Math.abs(dx * c.sin + dz * c.cos) < c.hd + m; };
    const groundOK = (x, z) => { const lo = physics.groundAt(x, z), terr = physics.terrain.heightAt(x, z);
      if (!(lo > SEA_Y + 0.1) || lo - terr > 0.5 || lo - terr < -0.1 || physics.blockedAt(x, z, lo, 0.45)) return false;
      let ways = 0; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, act = { pos: new THREE.Vector3(x, lo, z), radius: globalThis.game?.hero?.radius ?? 0.45, onGround: true, vy: 0 };
        for (let i = 0; i < 4; i++) physics.move(act, Math.sin(a) * 0.1, Math.cos(a) * 0.1); if (Math.hypot(act.pos.x - x, act.pos.z - z) > 0.2) ways++; }
      return ways >= 6; };
    R.oldSaveIn = (at) => {
      const top = physics.groundAt(at.x, at.z);
      const c = physics.colliders.find((q) => q.enabled && q.type === 'box' && q.camSkip && !q.deck && !q.walkTop && !q.noStand && Math.abs(q.top - top) < 0.05 && inBox(q, at.x, at.z));
      if (!c) return null;
      // (a roof he could step or jump onto from the ground beside it is a floor: the highest ground 1 m round it)
      let ring = -Infinity; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, r = Math.hypot(c.hw, c.hd) + 1; ring = Math.max(ring, physics.terrain.heightAt(c.x + Math.sin(a) * r, c.z + Math.cos(a) * r)); }
      if (top - ring < 2) return null;
      for (let r = 0.6; r <= 12; r += 0.5) { let best = null, bd = Infinity;
        for (let k = 0; k < 32; k++) { const a = k * Math.PI / 16, lx = (c.hw + r) * Math.sin(a), lz = (c.hd + r) * Math.cos(a);
          const x = c.x + lx * c.cos + lz * c.sin, z = c.z - lx * c.sin + lz * c.cos;
          if (inBox(c, x, z, 0.3) || !groundOK(x, z)) continue;
          const d = Math.hypot(x - at.x, z - at.z); if (d < bd) { bd = d; best = { x, z, a: at.a }; } }
        if (best) return best; }
      return null; };
    R.saneSpot = (at) => { const s = s5(at); if (s || at.loadFloor != null) return s; return R.oldSaveIn(at); }; }
  // DESERT-1812 D3: a save standing on the post's old ground (its pad at 1.6 m, x 26…58, z −34…−8, 3 m round it): the
  // post has gone east of the rock; he is put before its new gate, on the sand, facing it. A save from this build there
  // (its floor the original's ground now, not the old pad's level) is left where it is.
  if (D3) { const s6 = R.saneSpot, O = OLD_POST;
    R.oldPostSpot = (at) => {
      const lx = at.x - ox, lz = at.z - oz;
      if (!(lx > O.x0 && lx < O.x1 && lz > O.z0 && lz < O.z1)) return null;
      if (at.loadFloor != null && (Math.abs(at.loadFloor - O.y) > 0.06 || Math.abs(H(lx, lz) - O.y) < 0.15)) return null;
      return { ...W(POST.x0 - 2.2, POST.gateZ - 0.4), a: Math.PI / 2 };
    };
    R.saneSpot = (at) => R.oldPostSpot(at) || s6(at); }
  // CRATER-1912: a save left standing where the crater's ground now rises too steeply to walk (the old cemetery steps'
  // cut, the dune cut by the inner gate): the nearest level open ground; last, so no pass above keeps it there
  if (CRATER1912) { const s7 = R.saneSpot; R.saneSpot = (at) => s7(at) || crater1912SaneSpot(R, at, ox, oz); }
  plantShrubs();   // (TREES-1: every building registered now)
  placeRocks();   // (CLOUD_ORDERS 13: the rocks and the new scree, likewise)
  // (DOORS-1: Kesh's houses and the post's cabins say "Locked." where they lead nowhere; Tarra's door and the
  //  post's office are the story's doors in their chapters, offered instead there: story/prologue.js)
  for (const d of R.houseDoors) R.shutDoors.push({ id: 'kesh-house' + d.house, x: d.x, z: d.z, y: H(d.x - ox, d.z - oz), sill: d.sill, ry: d.ry });
  { const d = R.baldino.door; R.shutDoors.push({ id: 'kesh-baldino', x: d.x, z: d.z, y: d.y, sill: d.sill, ry: d.ry }); }   // (BALDINO-HOUSE: shut, its board and line: ihomes.js EXCEPT)
  for (const d of R.postDoors || []) R.shutDoors.push(d);
  // DESERT-73 (?desert73=new): Port Ludo's old houses keep LBA2's painted boards, faded: the beach bar's over S39's door
  // (our kesh0, Brosk's store now) and, with ?ticketboard=old, the ferry ticket office's over S40's (Bashir's home now); read from before each
  // door, off its way in (desertlife.js reads). The Hacienda's name board beside its door.
  if (D73) {
    const k0 = houseDoors[0], s40 = R.oldHomes?.s40, sp = [];
    // (S39's over its door, above the awning, under the roof's edge; read from 1.6 m before the door, beside its way in)
    if (k0) { const a = k0.ry, fx = Math.sin(a), fz = Math.cos(a), lx = Math.cos(a), lz = -Math.sin(a), bx = k0.sill.x, bz = k0.sill.z;
      sp.push([bx + fx * 0.1, H(k0.sill.x, k0.sill.z) + 3.12, bz + fz * 0.1, a, 1.3, 0]); R.reads.push({ id: 'bar73', ...W(bx + fx * 1.6 + lx * 1.2, bz + fz * 1.6 + lz * 1.2), r: 1.0 }); }
    if (TICKETBOARD_OLD && s40?.sill) { const a = s40.ry, fx = Math.sin(a), fz = Math.cos(a), bx = s40.sill.x - ox, bz = s40.sill.z - oz, lx = Math.cos(a), lz = -Math.sin(a), sx = bx + lx * 1.6, sz = bz + lz * 1.6;
      sp.push([sx + fx * 0.16, s40.y + 3.1, sz + fz * 0.16, a, 1.5, 1]); R.reads.push({ id: 'tickets73', ...W(sx + fx * 1.2, sz + fz * 1.2), r: 1.0 }); }   // (over the string course)
    const hs = R.hacienda?.sign;
    if (hs) sp.push([hs.x + 0.04, hs.y, hs.z, Math.PI / 2, 1.0, 2]);
    if (sp.length) oldBoards(group, sp);
    if (hs) R.reads.push({ id: 'hacienda', ...W(hs.x + 1.1, hs.z), r: 1.0 });
    R.portLudo = W(PORT_LUDO.x, PORT_LUDO.z);
  }
  yield;   // (TITLE-LOAD: a step of the build: the loading card paints between steps, regions.js buildAsync)

  if (D1812) buildDesert1812({ R, B, col, H, W, group, physics, ox, oz });   // (DESERT-1812 b: the temple's way in from the park, last before the merge: desert1812.js)
  // (DESERT-1812 D1: the oasis's torch posts, the granite house S36 and its shut door, an old save where they stand now:
  //  desert1812/oasisd1.js; the island's batch merges them)
  if (OD1) { const d1 = buildOasisD1({ R, B, col, H, W, group, physics, ox, oz }); const s0 = R.saneSpot; R.saneSpot = (at) => d1.saneSpot(at) || (s0 ? s0(at) : null); }
  if (KD2) buildKeshD2({ R, B, col, H: dt2H(H), W });
  buildParkD6({ R, B, col, H, W, group, physics, ox, oz, palm: staticPalm });   // (DESERT-1812 D6: after the temple's clearing, desert1812/parkd6.js; ?desert1812=old none)
  // (DESERT-1812 D2: a save made on the old round plaza (its floor 5 m) or in one of the five houses where they stood: the
  //  town's ground is the original's now, 1–3 m lower, or the ridge's rock: on the new plaza by the fountain, or before
  //  that house's door where it stands now. A save whose floor is this ground's (made since) stays where it is)
  if (KD2) {
    const s6 = R.saneSpot, inOld = (lx, lz) => HOUSES_OLD.findIndex(([x, z, w, d, ry]) => { const dx = lx - x, dz = lz - z, c = Math.cos(ry), sn = Math.sin(ry); return Math.abs(dx * c - dz * sn) < w / 2 + 0.6 && Math.abs(dx * sn + dz * c) < d / 2 + 0.6; });
    R.saneSpot = (at) => {
      const lx = at.x - ox, lz = at.z - oz, g = H(lx, lz), fl = at.loadFloor;
      const off = !Number.isFinite(fl) || Math.abs(fl - g) > 0.5;   // (a floor not this ground's, or none saved: an old build's)
      if (off) {
        const k = inOld(lx, lz), d = k >= 0 ? R.houseDoors.find((q) => q.house === k) : null;
        if (d) return { x: d.x, z: d.z, a: (d.ry ?? 0) + Math.PI };   // (before its door, facing it)
        if (Math.hypot(lx - VILLAGE.x, lz - VILLAGE.z) < VILLAGE.r + 3 && Math.hypot(lx - OLD_POOL.x, lz - OLD_POOL.z) >= 10.5) return { x: R.plaza.x, z: R.plaza.z, a: at.a ?? 0 };   // (the old pool's ground: D1's rule, to the new pool's bank)
      }
      return s6 ? s6(at) : null;
    };
  }
  // (WARDCAVE-2212: an old save in the sand where the cave's mouth stands: before it, in the cove)
  if (COVE2212) { const s9 = R.saneSpot; R.saneSpot = (at) => Math.abs(at.x - ox - 118.95) < 1.6 && Math.abs(at.z - oz + 120.8) < 2.2 && !(at.loadFloor > 1.5) ? { x: ox + 115.8, z: oz - 120.8, a: Math.PI / 2 } : s9(at); }
  buildTown2({ R, B, col, H, W, physics, palm: staticPalm });   // (DESERTTOWN2-2112, deserttown2build.js: the paving, the kerbs, the walls, the lawn's palms; after every other palm, so the rest keep their kinds; ?deserttown2=old none)
  if (LANE_SLAB) { const L = LANE_SLAB, g = new THREE.BufferGeometry(), I = THREE.ShapeUtils.triangulateShape(L.pts.map(([x, z]) => new THREE.Vector2(x, -z)), []).flat(); g.setAttribute('position', new THREE.Float32BufferAttribute(I.flatMap((i) => [L.pts[i][0], L.y, L.pts[i][1]]), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(I.flatMap(() => [0, 1, 0]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(I.flatMap((i) => [L.pts[i][0] / 4, -L.pts[i][1] / 4]), 2)); B.add(g, TEX2612 ? mat2612('slab', '#a29b90', 0.92) : tm('concrete', { color: '#cfd0d4' })); }   // (DESERTFIX-2312: the School's lane, one level slab)
  buildRim({ R, B, col, H, physics });   // (DESERTRIM-2112, desertrim2112build.js: the ring's crags and colliders)
  if (SHOAL2212) { const m = new THREE.Mesh(shoalRocks(THREE, H), mat613()); m.name = 'shoalRocks'; m.receiveShadow = true; m.userData.keep = true; group.add(m); for (const [x, z, r, y] of SHOAL_ROCKS) col({ type: 'cyl', x, z, r, top: y + r * 0.9, seeThrough: true, block: true }); }   // (WARDSHOAL-2212: beside the bar, a mesh of their own: in the island's batches they drew a whole cell of it, 2,287 triangles, from the shore)
  if (GREEN2112) R.green = buildGreen({ THREE, B, H, col, palm: staticPalm, cactus: geo613(130, 'cactus2'), kitMat: mat613(), agaveMat: pm('#ffffff', 0.85, { vertexColors: true, flatShading: true, name: 'agave2112' }) });   // (DESERTGREEN-2112)
  buildKeshBeach({ R, B, col, H, W, physics, palm: staticPalm });   // (KESHBEACH-2412, keshbeach2412build.js: the seats and the palm before the bar; after every other palm; ?keshbeach=old none)
  { const s8 = R.saneSpot; R.saneSpot = (at) => greenSaneSpot(R.green, at, ox, oz) || bitsSaneSpot(at, ox, oz) || rimSaneSpot(R, at, ox, oz) || dt2SaneSpot(R, at, ox, oz) || s8(at); }   // (an old save where its walls or rocks stand now)
  buildHac({ R, B, col });   // (DESERTHAC-2112, deserthac2112build.js: the Hacienda's apron, courtyard walls, fountain and windows; ?deserthac2112=old none)
  const digLine = [0, 1, 2, 3, 4, 5].map((i) => { const a = i / 10 * Math.PI * 2 + 0.2; return [DIG.x + Math.cos(a) * (DIG.r + 1.5), DIG.z + Math.sin(a) * (DIG.r + 1.5)]; });
  { const gx = DIG.x + Math.cos(3.6) * (DIG.r + 1.5), gz = DIG.z + Math.sin(3.6) * (DIG.r + 1.5); digLine.push([gx, gz + 2.1], [gx, gz - 2.3]); for (let i = 6; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.2; digLine.push([DIG.x + Math.cos(a) * (DIG.r + 1.5), DIG.z + Math.sin(a) * (DIG.r + 1.5)]); } }
  { const s9 = R.saneSpot; R.saneSpot = (at) => hacSaneSpot(at, ox, oz) || (DIGGATE2112 && ropeSpot(at, digLine, R.dig?.gate.isOpen, R.digGateSpot, ox, oz)) || digWallSpot(at, DIG, ox, oz, (a, k) => angDiff(a, DIG_RAMPS[k]) < 0.36) || s9(at); }
  R.blendFar = blendFar({ B, group, shrubs: shrubBatch, crowns: palms, leaf: PALM142_LEAF(), mat: mat613(), green: GREEN2612 ? greenMat() : null, tint: new THREE.Color(R.oasis.level > 0.5 ? '#ffffff' : '#e8d49a') });   // (DESERTBLEND-2212: the ring and the palms in batches of their own, light from far off and on Low; ?desertblend2212=old-ringfar, old-palmfar)
  R.blendFar.made(B.build());

  // ================================================================ people
  const at = (x, z, a) => ({ ...W(x, z), a });
  // (DESERT-1812 D0: each mark from its place, desert1812/kesh.js KESH_SPOTS and extras.js EXTRA_SPOTS: a mark moves with
  //  its house, its camp or its post)
  const spot = (s) => at(s.x, s.z, s.a);
  const KS = KESH_SPOTS, XS = EXTRA_SPOTS;
  R.npcSpots = {
    hesk: spot(KS.hesk),
    tarra: spot(KS.tarra),
    ilka: spot(XS.ilka),
    dallan: spot(XS.dallan),
    guard: spot(XS.guard),
    kid: spot(KS.kid),
    trader: spot(KS.trader),   // (behind the stall's counter)
    weaver: R.kesh.lumi,   // (at her loom, in the sail's shade: keshlife.js)
  };
  if (COUNTERWEST) R.counter = { ...BROSK_COUNTER, ...W(BROSK_COUNTER.x, BROSK_COUNTER.z) };   // (COUNTERWEST-2312)
  R.spawn = { ...R.dock };
  R.plaza = W(KESH_PLAZA.x, KESH_PLAZA.z);   // (DESERT-1812 D2: the new plaza by the fountain; ?desert1812=old the round plaza's middle)
  R.oasisEdge = OD1 ? { ...W(POOL_BANK.edge[0], POOL_BANK.edge[1]), a: Math.atan2(OASIS.x - POOL_BANK.edge[0], OASIS.z - POOL_BANK.edge[1]) } : W(OASIS.x + OASIS.r + 1.6, OASIS.z + 2.0);
  // (DESERT-1812 D1: the oasis's drinking place, story/desertlife.js; Ilka's stake by it, story/wave5.js)
  if (OD1) { R.oasisDrink = W(POOL_BANK.drink[0], POOL_BANK.drink[1]); R.oasisStake = W(POOL_BANK.stake[0], POOL_BANK.stake[1]); }
  // (DESERT-1812 D0: the anchors the story's rounds and landings read, each from its district's file: the café
  //  (storylife.js pl_cafe, pl_trader, pl_fitter), the washing line (pl_wash), the School group's yard, the dormitory's
  //  door (oni), chapter 10's landing past the pier (story/network.js))
  R.cafe = W(CAFE_AT.x, CAFE_AT.z);
  if (R.kesh) R.kesh.wash = W(WASH_AT.x, WASH_AT.z);
  R.schoolYard = W(SCHOOL_YARD.x, SCHOOL_YARD.z);
  R.dorm = W(DORM.x, DORM.z);
  R.netArrive = D5 ? { ...W(NET_ARRIVE_D5.x, NET_ARRIVE_D5.z), a: NET_ARRIVE_D5.a } : { x: R.dock.x + NET_ARRIVE.dx, z: R.dock.z + NET_ARRIVE.dz, a: NET_ARRIVE.a };   // (DESERT-1812 D5: the apron west of the quay, below the landing)
  R.digTerraceY = [BASE, BASE - 1.6, BASE - 3.2, BASE - 4.8];
  buildDesertCam2112({ R, group, updaters, physics });   // (DESERTCAM-2112, desertcam2112.js: before the draw merges, so the post's sign stays its own)
  return R;
}
// (the whole build at once: a step at a time, without pauses)
export function buildDesert(scene, physics) { const it = buildDesertSteps(scene, physics); let r = it.next(); while (!r.done) r = it.next(); return r.value; }
