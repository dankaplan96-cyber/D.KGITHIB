// LAZY-REGIONS: the areas away from Citadel are built the first time they are needed, not all at startup.
//
// Citadel (the title's backdrop) is built at startup, with Twinsen's house and the well (the new game's opening) and
// the area a saved game stands in. Every other area — the Zeelich islands, the interiors, Zeelich, Desert Island, the
// Hamalayi, the underground — is a GROUP here, built the first time something needs it and kept afterwards (nothing
// is released: docs/lba3-performance/LAZY_REGIONS.md has the heap figures).
//
// Lifecycle of a group: unloaded → loading → ready (built, hidden) → active (the scene on screen) → cached (left,
// kept). A build that throws is 'failed' (its rooms stay missing; the caller says so and keeps the player where he is).
//
// CONTRACT
//   regions.rooms              what game.rooms is: a room by id, built on first access ('access': a synchronous build,
//                              recorded in regions.log with where it came from); `id in rooms` is true for every known
//                              room, built or not; Object.keys/values/entries list the built ones only
//   regions.has(id)            a room that exists in this build (built or not), without building it
//   regions.built(id)          the room if built, else undefined (never builds)
//   regions.ensure(id, why)    builds the room's group now if needed; returns the room
//   regions.buildAsync(ids, why, step)   builds the groups the rooms need, awaiting step(i, n, group, estMs) before each
//                              one (the loading card paints there)
//   regions.peek(fn)           runs fn with unbuilt rooms reading as undefined (nothing is built)
//   regions.probe(fn)          as peek, and returns { value | error, misses: Set of the unbuilt room ids fn asked for }
//   regions.whenBuilt(id, fn)  fn(room) now if built, else right after its group is built (cleared by clearWaits)
//   regions.summary()          which groups were built at startup, which later (and why), which are not built
import { addSolids2612 } from './solid2612.js';
import { INTERIOR_BUILDERS } from './interiors.js';
import { buildCellar161 } from './rooms161d.js';   // (ROOMS-161d: the cellar at LBA2's size; ?rooms161=old: interiors.js's)
import { buildHouse161, buildTraluCave161 } from './rooms161g.js';
import { buildWardCave, WC } from './wardcave2212.js';   // (WARDCAVE-2212)
import { buildSpiderCave161, buildMonsterRoom161, CAVE161M } from './rooms161m.js';   // (ROOMS-161m: LBA2's spider cave and monster room, optional caves)   // (ROOMS-161g: Twinsen's house at LBA2's size; ?rooms161=old: interiors.js's)
import { buildZeelichSteps } from './zeelich.js';
import { buildUnderground } from './underground.js';
import { buildDesertSteps } from './desert.js';
import { buildCondenser } from './condenser.js';
import { buildTemple } from './temple.js';
import { WIZARD_ROOMS } from './wizards.js';
import { SCHOOL_FOYER_AT, SCHOOL_PRACTICE_AT } from './desertpolish1.js';
import { buildLba1Asylum, buildLba1Temple, hasLba1Room } from './lba1places.js';
import { buildHamalayiSteps } from './hamalayi.js';
import { buildObsRoom } from './obsroom.js';
import { buildUpper3 } from './upper.js';
import { buildValveRoom } from './valveroom.js';
import { buildArena } from './arena.js';
import { ISLES, SLOTS, hasIsland, buildIsle } from './zislands.js';
import { buildSewerRooms } from './sewers.js';
import { buildTavernRoom } from './tavern.js';
import { buildBazooRoom } from './bazoo.js';
import { buildTicketRoom } from './ticket.js';
import { buildPharmacyRoom } from './pharmacy.js';
import { buildNbrHouseRoom } from './nbrhouse.js';
import { occAuto } from './roomocc.js';
import { rocksOutOfBuilt } from './rocksettle.js';
import { bankMasonry } from '../engine/bank512.js';
import { layShades } from './aobake.js';   // (DESERTAO-2212: the baked shade; ?desertao2212=old)
import { retile } from '../engine/tex1712.js';   // (TEX-1712: the squashed textures; ?tex1712=old: as before)
import { ZHOMES, ZHOME_AT, buildZHome } from './zhomes.js';
import { IHOME_IDS, IHOME_AT, buildIHome, IH } from './ihomes.js';
import { DESERTROOMS2112, buildTarra2112 } from './desertrooms2112.js';   // (DESERTROOMS-2112: the desert's interiors pass)
import { HC_ROOMS, HC_AT, buildHacienda161, ROOMS161 } from './rooms161.js';   // (ROOMS-161: the Hacienda's courtyard, baths and the room under them)
import { MQ_ROOMS, MQ_AT, buildMosqIn } from './mosqin.js';   // (MOSQIN-2112: Mosquibee's inside, the Nest, the Queen's hall and the trial arena)
import { HAM_ROOMS, HAM_AT, buildHamRoom } from './hamrooms.js';
import { buildZTerminalRoom } from './zterminal.js';
import { ZCELL_AT, buildZCell } from './zcell.js';   // (VESK-CELL: the council house's holding room on Zeelich, after the ending)
import { buildTerminalRoom } from './terminal.js';
import { buildDomeRoom, DOME_ROOM_AT } from './dome209.js';
import { buildOtrBarRoom } from './otrbar.js';
import { buildOtrHotelRoom } from './otrhotel.js';
import { buildCelTempleRoom } from './celtemple.js';
import { buildWannieMine, WM_AT } from './wanniemine.js';   // (WAVE6 H-16: the Wannies' deep seam under the Platform)
import { KR_AT, buildKcTunnel, buildKcPump, buildKcGoats, buildKcMill } from './keyrooms.js';   // (KEYS-CLOVER: the rooms behind the small-key doors)
import { buildTraluCaveRoom } from './tralucave.js';
import { buildBaggageRoom } from './baggage.js';
import { buildTavCellarRoom } from './tavcellar.js';
import { buildNellHouseRoom } from './nellhouse.js';
import { CSCHOOL_AT, buildCSchoolRoom } from './cschool.js';   // (CITADEL-72: Citadel's school, LBA2's scene 37)
import { PUMPROOM_AT, buildPumpRoom } from './pumproom.js';
import { BUHALL_AT, buildBuHall } from './bu70.js';   // (BU-70: the Temple of Bù's upper hall)
import { buildTemple161, buildTemple161Side } from './temple161.js';   // (ROOMS-161 step 2: the Temple of Bù at LBA2's size)
import { T161_AT, TEMPLE163 } from './temple161plan.js';
import { EB as ESMER_EB, buildEsmerBase } from './esmer202.js';   // (ESMERBASE-202: the Esmers' old base under the mesa: its entrance hall, dormitory, lobby and hangar)
import { buildBallastra, buildBallastraSteps } from './ballastra/harbor.js';   // (EXPANSION W-1: Float Harbor, Ballastra)
import { buildArches, buildArchesSteps } from './ballastra/arches.js';   // (EXPANSION W-2: the Arch District, Ballastra)
import { buildGardens, buildGardensSteps } from './ballastra/gardens.js';
import { notch613 } from './notch613.js';   // (NOTCH-613: the slots judged to hold him, closed when the area is built)
import { LOADLIMIT, needed } from './loadlimit2312.js';   // (row 462: ?loadlimit=old)
import { kits613For, kitsNow613 } from './props613.js';   // (PROPS-613: the Blender kits an area's builders draw from, fetched before it is built)
import { endOfBuild } from '../engine/shapestore2312.js';   // (SHAPESTORE-2312: let go once their area is built; ?shapestore=old)
import { buildP68, P68_AT, P68_ROOMS } from './principal68.js';   // (#68, ORDER-89, ?principal68=1: Principal Island's blockout; registered always, so a save on it loads)   // (EXPANSION W-3: the Water Gardens, Ballastra)

// Reference build times (ms, the development container, SwiftShader, quiet machine): only the loading card's pace,
// scaled by how fast this computer built Citadel (Regions.speed). A wrong guess only makes the bar's pace uneven.
const REF = { house: 450, well: 80, office: 100, projoffice: 110, control: 90, workshop: 180, lighttop: 140, cellar: 70,
  zeelich: 800, underground: 400, desert: 700, condenser: 30, butemple: 30, wtent: 20, school: 30, asylum: 150, bumaze: 170,
  hamalayi: 600, obsv: 15, upper: 350, valves: 20, arena: 10, sewer: 160, tavern: 120, bazoo: 60, ticket: 50, pharmacy: 60, nbrhouse: 80, nellhouse: 80, tavcellar: 60, baggage: 90, tralucave: 120, terminal: 90, zterminal: 90, otrbar: 120, otrhotel: 120, celtemple: 120, zh_pelleck: 70, zh_nara: 70, zh_oku: 70, zh_bakery: 70, isle_otringal: 600, isle_knartas: 300, isle_mosquibee: 260,
  isle_celebration: 160, isle_undergas: 320, isle_platform: 180, isle_liftdock: 120,
  isle_orchard: 230, isle_oldwatch: 90, isle: 250, wanniemine: 260, ballastra: 420, bl_arches: 520, bl_gardens: 520 };   // (bl_arches: EXPANSION W-2; bl_gardens: W-3)
// Where each room stands (its group's origin; an interior's centre where it differs), known before it is built: for
// data-only questions such as "which scene is this point in" (regions.sceneOf; the tests' harness). Checked against
// the built room in regions.buildGroup (a mismatch is a console warning).
const AT = { house: [1000, 0], well: [1100, 0], office: [1200, 0], projoffice: [1300, 0], control: [1400, 0], workshop: [1500, 0],
  lighttop: [1600, 0], cellar: [1700, 0], c3shaft: [1799.2, -1], c3deep: [1899.4, -0.8], c3gallery: [1998, -2], c3sendell: [2100, 0],
  c3core: [2199, -1], condA: [3700, 0], condB: [3760, 0], butemple: [3830, 0], wtent: [5400, 0], school: [5600, 0], asylum: [7000, 0],
  bumaze: [7200, 0], obsv: [4600, 0], upper: [4800, 0], council: [4850, 0], archive: [4900, 0], valves: [5000, 0],
  arena: [6200, 0], sewer: [5800, 0], sewervault: [5880, 0], sewerglobe: [5960, 0], tavern: [6600, 0], bazoo: [6700, 0], ticket: [6800, 0], pharmacy: [6900, 0], nbrhouse: [7600, 0], nellhouse: [7800, 0], tavcellar: [8000, 0], baggage: [8200, 0], tralucave: [8400, 0], terminal: [8600, 0], zterminal: [8800, 0], otrbar: [9000, 0], otrhotel: [9400, 0], celtemple: [9600, 0], ...Object.fromEntries(Object.entries(ZHOME_AT).map(([k, v]) => [k, [v.x, v.z]])), ...Object.fromEntries(Object.entries(IHOME_AT).map(([k, v]) => [k, [v.x, v.z]])),
  bl_shed: [3800, -3000],   // (EXPANSION W-1's room)
  bl_oren: [3800, -3800], bl_mags: [3900, -3800], bl_pump: [4000, -3800],   // (bl_oren, bl_mags, bl_pump: EXPANSION W-2's rooms)
  bl_tunnel: [3800, -4600], bl_kiln: [3900, -4600], bl_house: [4000, -4600], bl_cradles: [4100, -3800] };   // (bl_house, bl_cradles: EXP-3)   // (bl_tunnel, bl_kiln: EXPANSION W-3's rooms)
for (const [k, v] of Object.entries(HAM_AT)) AT[k] = [v.x, v.z];   // (HAMALAYI-LIFE)
AT.pumproom = [PUMPROOM_AT.x, PUMPROOM_AT.z];
for (const [k, v] of Object.entries(P68_ROOMS)) AT[k] = [v.x, v.z];   // (#68: the tavern and the Library, Principal Island's blockout)
AT.cschool = [CSCHOOL_AT.x, CSCHOOL_AT.z]; REF.cschool = 70;
AT.wardcave = [WC.AT.x, WC.AT.z]; REF.wardcave = 100;   // (WARDCAVE-2212)
for (const [k, v] of Object.entries(CAVE161M)) { AT[k] = [v.AT.x, v.AT.z]; REF[k] = 140; }   // (ROOMS-161m)
AT.schoolfoyer = [SCHOOL_FOYER_AT.x, SCHOOL_FOYER_AT.z]; AT.schoolpractice = [SCHOOL_PRACTICE_AT.x, SCHOOL_PRACTICE_AT.z]; REF.schoolfoyer = 30; REF.schoolpractice = 30;   // (DESERT-POLISH-1: the School's entrance hall and practice room)
AT.esmerbase = [ESMER_EB.baseAt.x, ESMER_EB.baseAt.z]; AT.esmerdorm = [ESMER_EB.dormAt.x, ESMER_EB.dormAt.z]; AT.esmerlobby = [ESMER_EB.lobbyAt.x, ESMER_EB.lobbyAt.z]; AT.esmerhangar = [ESMER_EB.hangarAt.x, ESMER_EB.hangarAt.z]; REF.esmerbase = 200;   // (ESMERBASE-202: registered with or without ?esmer202=old, so a save inside loads; only the doors need the switch on)
AT.dome209in = [DOME_ROOM_AT.x, DOME_ROOM_AT.z]; REF.dome209in = 60;   // (DOME-209: registered with or without ?dome209=old, so a save inside loads)
AT.zcell = [ZCELL_AT.x, ZCELL_AT.z]; REF.zcell = 60;   // (VESK-CELL)
AT.buhall = [BUHALL_AT.x, BUHALL_AT.z]; REF.buhall = 60;   // (BU-70: registered with or without ?bu70=new, so a save inside loads; only its door needs the switch)   // (CITADEL-72)   // (CAMPAIGN-2: the lane's pump room)
for (const [k, v] of Object.entries(WM_AT)) AT[k] = [v.x, v.z];   // (WAVE6 H-16: the deep seam's three rooms)
for (const [k, v] of Object.entries(KR_AT)) AT[k] = [v.x, v.z];   // (KEYS-CLOVER: the four rooms behind the small-key doors)
for (const [k, v] of Object.entries(HC_AT)) AT[k] = [v.x, v.z];   // (ROOMS-161: registered with or without ?rooms161=old, so a save inside loads; only the bar's door to them needs the switch)
REF.hacienda161 = 160;
for (const [k, v] of Object.entries(MQ_AT)) AT[k] = [v.x, v.z];   // (MOSQIN-2112: registered with or without ?mosqin=old, so a save inside loads; only the keepers' hall door needs the switch)
REF.mosqin = 200;
for (const id of ['bu_ship', 'bu_craft', 'bu_well']) AT[id] = [T161_AT[id].x, T161_AT[id].z];   // (ROOMS-161 step 2: registered with or without ?rooms161=old, so a save inside loads)
if (TEMPLE163) for (const id of ['bu_cata', 'bu_old']) AT[id] = [T161_AT[id].x, T161_AT[id].z];   // (TEMPLE-163; with the switch off a save inside one goes back outdoors, main.js load)
if (ROOMS161) REF.butemple = 400; REF.bu161 = 200;
const OUT_AT = { p68: [P68_AT.x, P68_AT.z], zeelich: [2400, 0], desert: [3400, 0], hamalayi: [4300, 0], ballastra: [3000, -3000], bl_arches: [3000, -3800], bl_gardens: [3000, -4600] };   // (ballastra, bl_arches, bl_gardens: EXPANSION W-1..W-3)
const isleAt = (id) => { const i = ISLES.includes(id.slice(5)) ? SLOTS.indexOf(id.slice(5)) : -1; return i >= 0 ? [1900 + i * 330, 1800] : null; };
export const CITADEL_REF = 5200;   // (Citadel's own build, the same machine)

// The areas a chapter's own code works in while it is the chapter in progress (its cast's spots, its doors, its
// updates): built behind the black of the scene change that starts the chapter, and behind the loading screen when a
// save in that chapter is loaded. (Anything else is built when the player goes there; a room read before it is built
// is built on the spot and recorded in regions.log with where it was read: tests/stability.mjs lists them.)
export const CHAPTER_AREAS = {
  well: ['house', 'well'],
  project: ['office', 'control', 'projoffice', 'pumproom'],
  zeelich: ['zeelich', 'workshop', 'lighttop'],
  shell: ['c3shaft'],
  core: ['c3core'],
  dig: ['desert', 'butemple'],
  steam: ['desert', 'condA'],
  pass: ['hamalayi'],
  observatory: ['hamalayi', 'obsv'],
  evacuation: [],
  council: ['zeelich', 'upper', 'workshop'],
  throttle: ['office', 'valves', 'projoffice'],   // (EXP-1: the Water Office, FunFrock's valve room, the project office)
  balances: ['bl_arches', 'bl_gardens'], survey: ['bl_arches', 'bl_gardens'],   // (EXP-3: chapters 12-13, on Ballastra)
  network: ['zeelich', 'desert', 'hamalayi', 'valves', 'lighttop', 'obsv', 'workshop'],
  home: ['house'],
};

function groupDefs() {
  const G = [];
  // (TITLE-LOAD: `steps`, a builder in steps — a generator whose return value is the rooms — that buildAsync runs a step
  //  per task with a painted frame between; `build` runs it all at once)
  const add = (id, rooms, build, steps = null) => G.push({ id, rooms, build, steps, ref: REF[id] ?? (id.startsWith('isle_') ? REF.isle : id.startsWith('ih_') ? 70 : 200) });
  const whole = (gen) => (S, P) => { const it = gen(S, P); let r = it.next(); while (!r.done) r = it.next(); return r.value; };
  const one = (id, gen) => function* (S, P) { return { [id]: yield* gen(S, P) }; };
  for (const [id, fn0] of Object.entries(INTERIOR_BUILDERS)) { const fn = ROOMS161 && id === 'cellar' ? (S, P) => buildCellar161(S, P, { at: { x: 1700, z: 0 } }) : ROOMS161 && id === 'house' ? buildHouse161 : fn0; add(id, [id], (S, P) => ({ [id]: fn(S, P) })); }
  { const st = one('zeelich', buildZeelichSteps); add('zeelich', ['zeelich'], whole(st), st); }
  add('underground', ['c3shaft', 'c3deep', 'c3gallery', 'c3sendell', 'c3core'], buildUnderground);
  { const st = one('desert', buildDesertSteps); add('desert', ['desert'], whole(st), st); }
  add('condenser', ['condA', 'condB'], buildCondenser);
  // (ROOMS-161 step 2: the temple's five rooms one group, built together; ?rooms161=old: today's two rooms, and the three new
  //  ones only for a save made inside one)
  if (ROOMS161) add('butemple', ['butemple', 'buhall', 'bu_ship', 'bu_craft', 'bu_well', ...(TEMPLE163 ? ['bu_cata', 'bu_old'] : [])], buildTemple161);   // (TEMPLE-163: the catacombs, the old room)
  else {
    add('butemple', ['butemple'], buildTemple);
    add('buhall', ['buhall'], buildBuHall);   // (BU-70)
    add('bu161', ['bu_ship', 'bu_craft', 'bu_well'], buildTemple161Side);
  }
  add('esmerbase', ['esmerbase', 'esmerdorm', 'esmerlobby', 'esmerhangar'], buildEsmerBase);   // (ESMERBASE-202: its own lazy group, built when its door is used)
  for (const [id, fn] of Object.entries(WIZARD_ROOMS)) add(id, [id], (S, P) => ({ [id]: fn(S, P) }));
  if (LOADLIMIT || hasLba1Room('asylum')) add('asylum', ['asylum'], buildLba1Asylum);
  if (LOADLIMIT || hasLba1Room('bumaze')) add('bumaze', ['bumaze'], buildLba1Temple);   // (DECLUTTER: the dark halls are merged into the maze)
  { const st = one('hamalayi', buildHamalayiSteps); add('hamalayi', ['hamalayi'], whole(st), st); }
  add('obsv', ['obsv'], buildObsRoom);
  add('upper', ['upper', 'council', 'archive'], buildUpper3);
  add('valves', ['valves'], (S, P) => ({ valves: buildValveRoom(S, P) }));
  add('arena', ['arena'], (S, P) => ({ arena: buildArena(S, P) }));
  add('sewer', ['sewer', 'sewervault', 'sewerglobe'], buildSewerRooms);   // (WA-14: Citadel's old sewers and their treasure room)
  add('tavern', ['tavern'], buildTavernRoom);   // (LBA-CITADEL-1: Chez Luc, LBA2's scene 3, in the 'south' house)
  add('bazoo', ['bazoo'], buildBazooRoom);   // (LBA-CITADEL-2: Mr Bazoo's shop, LBA2's scene 14, in the 'museum' building)
  add('ticket', ['ticket'], buildTicketRoom);   // (LBA-CITADEL-3: the ticket office, LBA2's scene 8, in the 'baggage' building)
  add('pharmacy', ['pharmacy'], buildPharmacyRoom);   // (LBA-CITADEL-4: the pharmacy, LBA2's scene 22, in the 'bug2' house)
  add('nbrhouse', ['nbrhouse'], buildNbrHouseRoom);   // (LBA-CITADEL-5: the neighbours' house, LBA2's scene 9, in the 'nbr' house)
  add('pumproom', ['pumproom'], (S, P) => ({ pumproom: buildPumpRoom(S, P) }));   // (CAMPAIGN-2: the pump room under the lane by Twinsen's home, chapter 2's wrong pipe)
  add('nellhouse', ['nellhouse'], buildNellHouseRoom);   // (LBA-CITADEL-6: Paul's house of LBA2's scene 7, now Nell's, in the 'wing2' house)
  add('tavcellar', ['tavcellar'], buildTavCellarRoom);   // (LBA-CITADEL-7: Chez Luc's cellar, LBA2's scene 4, under the tavern)
  add('baggage', ROOMS161 ? ['baggage', 'bagdown'] : ['baggage'], buildBaggageRoom);   // (ROOMS-161j: + its downstairs, LBA2's scene 6)   // (LBA-CITADEL-8: the baggage claim, LBA2's scene 5, in the 'bug' house)
  add('tralucave', ['tralucave'], ROOMS161 ? buildTraluCave161 : buildTraluCaveRoom);   // (ROOMS-161g: LBA2's size)
  add('cschool', ['cschool'], buildCSchoolRoom);   // (CITADEL-72: Citadel's school, LBA2's scene 37, in the 'stone' house; its door opens with ?citadel72=new)   // (LBA-CITADEL-9: Tralu's cave, LBA2's scene 2, behind the plateau's door)
  add('zcell', ['zcell'], buildZCell);   // (VESK-CELL: where Vesk waits for the Twin Council's judgement; its door is the council house's, after the ending)
  add('zterminal', ['zterminal'], buildZTerminalRoom);   // (SPACEPORT-1: the terminal at Zeelich Spaceport, after LBA2's departure and arrival halls (scenes 78, 82))
  add('terminal', ['terminal'], buildTerminalRoom);   // (SPACEPORT-1: the terminal at Citadel Spaceport, after LBA2's departure hall (scene 78))
  for (const id of ZHOMES) add(id, [id], buildZHome(id));   // (ZEELICH-DOORS: the street's houses inside, zhomes.js)
  for (const id of IHOME_IDS) add(id, [id], DESERTROOMS2112 && ROOMS161 && id === 'ih_kesh_house2' ? (sc, ph) => buildTarra2112(sc, ph, { at: IHOME_AT[id], reg: IH }) : buildIHome(id));   // (DESERTROOMS-2112: Tarra's house at S36's size and plan; ?desertrooms2112=old the generic room)   // (ISLE-HOMES: the islands' and Kesh's houses inside, ihomes.js: a group each)
  for (const id of HAM_ROOMS) add(id, [id], buildHamRoom(id));   // (HAMALAYI-LIFE: the monastery's hall inside, hamrooms.js)
  add('hacienda161', HC_ROOMS, (S, P) => buildHacienda161(S, P, IH));   // (ROOMS-161: the Hacienda's four rooms behind its bar, rooms161.js: one lazy group)
  add('mosqin', MQ_ROOMS, buildMosqIn);   // (MOSQIN-2112: one lazy group, mosqin.js)
  add('ballastra', ['ballastra', 'bl_shed'], buildBallastra, buildBallastraSteps);   // (EXPANSION W-1: Float Harbor and Tessa's shed, src/game/ballastra/)
  add('bl_arches', ['bl_arches', 'bl_oren', 'bl_mags', 'bl_pump', 'bl_cradles'], buildArches, buildArchesSteps);   // (EXP-3: + the Cradle Hall)   // (EXPANSION W-2: the Arch District and its three rooms, src/game/ballastra/)
  add('bl_gardens', ['bl_gardens', 'bl_tunnel', 'bl_kiln', 'bl_house'], buildGardens, buildGardensSteps);   // (EXP-3: + the House of Balances)   // (EXPANSION W-3: the Water Gardens, the service tunnel and Corvin's kiln, src/game/ballastra/)
  add('p68', ['p68', 'p68_tavern', 'p68_library', 'p68_lock', 'p68_embassy', 'p68_hq'], buildP68);   // (#68, ORDER-89: Principal Island, twelve years on: the blockout; its ferry stop only with ?principal68=1)
  add('dome209in', ['dome209in'], (S, P) => ({ dome209in: buildDomeRoom(S, P) }));   // (DOME-209: the slate shrine's inside, on Citadel's west islet; nothing leads to it with ?dome209=old)
  add('otrbar', ['otrbar'], buildOtrBarRoom);   // (ZEELICH-1: Otringal's harbour bar, after LBA2's scene 136)
  add('otrhotel', ['otrhotel'], buildOtrHotelRoom);   // (ZEELICH-1: the Imperial Hotel's lobby at Otringal, after LBA2's scene 81)
  add('celtemple', ['celtemple'], buildCelTempleRoom);   // (ZEELICH-1: the Temple of the Dark Monk under Celebration's summit, after LBA2's scene 93)
  add('wanniemine', ['wm_landing', 'wm_gallery', 'wm_blow'], buildWannieMine);   // (WAVE6 H-16: the deep landing, the deep seam, the Blow)
  add('wardcave', ['wardcave'], buildWardCave);   // (WARDCAVE-2212: the islet's cave; registered with ?wardcave=old too, so a save inside loads)
  add('spidercave', ['spidercave'], buildSpiderCave161);   // (ROOMS-161m: S51, its mouth by the fort's headland; shut with ?rooms161=old, registered so a save inside loads)
  add('monsterroom', ['monsterroom'], buildMonsterRoom161);   // (ROOMS-161m: S184, its mouth in the dome rock behind the Hacienda)
  add('kc_tunnel', ['kc_tunnel'], buildKcTunnel);   // (KEYS-CLOVER K1: FunFrock's old passage under the fort)
  add('kc_pump', ['kc_pump'], buildKcPump);   // (KEYS-CLOVER K2: Otringal's fountain pump house)
  add('kc_goats', ['kc_goats'], buildKcGoats);   // (KEYS-CLOVER K3: Grandma's old house in Lhar)
  add('kc_mill', ['kc_mill'], buildKcMill);   // (KEYS-CLOVER K4: Baldino's old mill room on Zeelich)
  for (const n of ISLES) if (LOADLIMIT || hasIsland(n)) add('isle_' + n, ['isle_' + n], (S, P) => ({ ['isle_' + n]: buildIsle(S, P, n) }));
  return G;
}

// LOADLIMIT-2312 (row 462): the areas drawn from a layout file. They are known from the start, the file here or not (before,
// one that did not come was no area of this game: a save in it stood on Citadel, and the next autosave kept him there); an
// area whose file is not here is not built, and one who goes there waits for the file (buildAsync)
const layoutOf = (gid) => (gid.startsWith('isle_') ? { url: `assets/lba2/islands/${gid.slice(5)}.json`, here: () => hasIsland(gid.slice(5)) } : gid === 'asylum' || gid === 'bumaze' ? { url: `assets/lba1/${gid}.json`, here: () => hasLba1Room(gid) } : null);

export class Regions {
  // onBuilt(groupId, rooms, why): after a group is built (the game hooks the story, travel, actors… there); then the
  // whenBuilt waits run; then afterBuilt(groupId, rooms, why) (set by the game: the cast is placed again)
  constructor(scene, physics, onBuilt) {
    this.S = scene; this.P = physics; this.onBuilt = onBuilt;
    this.rooms_ = {};             // built rooms by id
    this.groups = new Map();      // group id → { id, rooms, build, ref, state, ms, why, phase, stack }
    this.of = new Map();          // room id → group id
    for (const d of groupDefs()) { this.groups.set(d.id, { ...d, state: 'unloaded', ms: 0, why: null, phase: null }); for (const r of d.rooms) this.of.set(r, d.id); }
    this.mode = 'auto';           // 'auto' builds on access; 'peek' and 'probe' read unbuilt rooms as undefined
    this.misses = null;
    this.waits = new Map();       // room id → [fn] (whenBuilt)
    this.log = [];                // every build: { group, ms, why, phase, at }
    this.phase = 'startup';       // 'startup' until the title shows, then 'play'
    this.speed = 1;               // this computer's build time against the reference (the loading card's pace)
    this.notch613 = notch613(physics, { citadel: 1 }).length;   // (NOTCH-613: Citadel's, built before this)
    this.active = null;
    const self = this;
    this.rooms = new Proxy(this.rooms_, {
      get(t, k) {
        if (typeof k !== 'string' || k in t || !self.of.has(k)) return t[k];
        if (self.mode !== 'auto') { self.misses?.add(k); return undefined; }
        self.ensure(k, 'access');
        return t[k];
      },
      has(t, k) { return k in t || self.of.has(k); },
    });
  }
  has(id) { return id in this.rooms_ || this.of.has(id); }
  built(id) { const r = this.rooms_[id]; if (!r && this.mode === 'probe' && this.of.has(id)) this.misses?.add(id); return r; }
  groupOf(id) { return this.of.get(id) ?? null; }
  stateOf(id) { return this.groups.get(this.of.get(id) ?? id)?.state ?? (id in this.rooms_ ? 'ready' : null); }
  // the groups the rooms need that are not built yet (in the order asked)
  missing(ids) {
    const out = [];
    for (const id of ids) { const g = this.of.get(id); if (g && !(id in this.rooms_) && this.groups.get(g).state === 'unloaded' && !out.includes(g)) out.push(g); }
    return out;
  }
  // (LOADLIMIT-2312: a room of this game that cannot be entered now: its area's layout is not here, or its build failed)
  lacks(id) {
    const g = LOADLIMIT && !(id in this.rooms_) && this.of.get(id), G = g && this.groups.get(g);
    return !!G && (G.state === 'failed' || (G.state === 'unloaded' && layoutOf(g)?.here() === false));
  }
  estimate(gid) { return Math.round((this.groups.get(gid)?.ref ?? 200) * this.speed); }

  peek(fn) { const m = this.mode; this.mode = this.mode === 'probe' ? 'probe' : 'peek'; try { return fn(); } finally { this.mode = m; } }
  probe(fn) {
    const m = this.mode, ms = this.misses, mine = new Set();
    this.mode = 'probe'; this.misses = mine;
    try { return { value: fn(), misses: mine }; } catch (error) { return { error, misses: mine }; } finally { this.mode = m; this.misses = ms; if (ms) for (const k of mine) ms.add(k); }
  }

  ensure(id, why = 'ensure') {
    if (id in this.rooms_) return this.rooms_[id];
    const g = this.of.get(id);
    if (g && this.groups.get(g).it) this.finishSteps(g);   // (TITLE-LOAD: a build in steps in progress: the rest of it now)
    else if (g) this.buildGroup(g, why);
    return this.rooms_[id];
  }
  ensureAll(why = 'all') { for (const g of this.groups.keys()) this.buildGroup(g, why); }
  async buildAsync(ids, why, step) {
    const list = this.missing(ids);
    for (let i = 0; i < list.length; i++) {
      if (this.groups.get(list[i]).state !== 'unloaded') continue;   // (built meanwhile)
      await step?.(i, list.length, list[i], this.estimate(list[i]));
      // (LOADLIMIT-2312: its layout asked for until it comes, as long as a card may stay; the start itself has waited already)
      if (this.lacks(this.groups.get(list[i]).rooms[0])) { const L = layoutOf(list[i]); if (!L || why === 'startup' || !(await needed(L.url, L.here))) throw new Error(`no layout yet: ${list[i]}`); }
      await kits613For(list[i]);   // (PROPS-613: its kits here before its builders ask for them; a build on the spot that cannot wait draws the old pieces)
      const G = this.groups.get(list[i]);
      if (G.state !== 'unloaded') continue;
      if (!G.steps || this.stepped === false) { this.buildGroup(list[i], why); continue; }
      // TITLE-LOAD: an area built in steps, one task each with a painted frame between (the loading card's bar and art
      // keep moving): Zeelich, the desert and the Hamalayi were one task each of 554–1 107 ms here, 810–1 471 ms on the
      // laptop. Each step's ms is kept (G.steps_ms). Something that needs the area meanwhile gets the rest at once (ensure)
      this.startSteps(list[i], why);
      while (G.it) { await (this.paint ? this.paint() : Promise.resolve()); if (G.it) this.stepOnce(list[i]); }
    }
    return list;
  }
  startSteps(gid, why) {
    const G = this.groups.get(gid);
    G.state = 'loading'; G.c0 = this.P.colliders.length; G.it = G.steps(this.S, this.P); G.stepsMs = []; G.t0 = performance.now(); G.n0 = this.S.children.length; G.whyS = why; G.busy = 0;
    this.stepOnce(gid);
  }
  // one step of an area's build in steps (and its end: the same as buildGroup's)
  stepOnce(gid) {
    const G = this.groups.get(gid), m = this.mode, t = performance.now();
    this.mode = 'peek';
    let r;
    try { r = G.it.next(); }
    catch (e) { G.it = null; G.state = 'failed'; G.error = String(e?.message || e); this.mode = m; console.warn('region build failed', gid, e); throw e; }
    finally { this.mode = m; }
    const ms = performance.now() - t; G.stepsMs.push(Math.round(ms)); G.busy += ms;
    if (r.done) { G.it = null; this.finish(G, gid, r.value || {}, G.whyS, G.t0, G.n0, G.busy); }
  }
  finishSteps(gid) { const G = this.groups.get(gid); while (G.it) this.stepOnce(gid); }
  buildGroup(gid, why) {
    const G = this.groups.get(gid);
    if (!G || G.state !== 'unloaded' || this.lacks(G.rooms[0])) return false;
    G.state = 'loading'; G.c0 = this.P.colliders.length;
    // KITWAIT-2312: Desert Island never without its files. In play the card waits for them (buildAsync). Under the tests'
    // fixed stepping it is built on the spot, before they were asked for, and stood without Tarra's house, the street lamps,
    // the breakwater, which no code draws in their place, and the town without its soft shade (aobake.js: "a block changed")
    // (OLDSHIP-2312: the temple's old transport the same: its fallback is the old hull)
    if ((gid === 'desert' || gid === 'butemple' || gid === 'bu161') && globalThis.game?.testFreeze) kitsNow613(gid);
    const t0 = performance.now(), S = this.S, n0 = S.children.length, m = this.mode;
    this.mode = 'peek';   // (a builder never builds another area)
    let rooms;
    try { rooms = G.build(S, this.P) || {}; }
    catch (e) { G.state = 'failed'; G.error = String(e?.message || e); this.mode = m; console.warn('region build failed', gid, e); throw e; }
    this.mode = m;
    G.stepsMs = null;
    return this.finish(G, gid, rooms, why, t0, n0, performance.now() - t0);
  }
  // (an area's build done: its rooms in, its time logged — `busy`, the build's own time; a build in steps also waited
  //  for paints between — the story's part, the waits)
  finish(G, gid, rooms, why, t0, n0, busy) {
    const S = this.S;
    for (let i = n0; i < S.children.length; i++) S.children[i].userData.src ??= gid;   // (tests/drawcalls.mjs: what each builder added)
    Object.assign(this.rooms_, rooms);
    // (ROCKS-MASONRY: no rock left cut by what the area built after it — a machine, a crate, a deck, a floor; P121's rule
    //  for every area: rocksettle.js rocksOutOfBuilt)
    // (BANK-512: an outdoor area's steep banks of ground in front of a wall face drawn as that wall's masonry: engine/bank512.js)
    for (const [id, R] of Object.entries(rooms)) if (R?.outdoor && R.group) R.bank512 = bankMasonry(R.group, { area: id });
    { const cols = this.P.colliders.slice(G.c0 ?? 0); for (const [id, R] of Object.entries(rooms)) if (R?.group) R.rocksMasonry = rocksOutOfBuilt(R.group, { colliders: cols, area: id });
      // (BRIDGES: a deck of separate planks is walked as one floor, in every area: physics.js bridgeTreads)
      G.treads = this.P.bridgeTreads(cols).length;
      // (NOTCH-613: the slots and corners judged to hold him, closed unseen: notch613.js)
      G.notch613 = notch613(this.P, rooms).length;
      // (NOTCHES-275: sharp inner corners and slots narrower than him chamfered, unseen; LBA1's maze keeps its corridors;
      //  no chamfer by an exit: physics.js smoothNotches)
      const avoid = Object.values(rooms).flatMap((R) => R?.exits || []).map((e) => ({ x: e.x, z: e.z, r: e.r || 0.7 }));
      const t = performance.now(); G.fills = this.P.smoothNotches(cols, { keepGaps: gid === 'bumaze', avoid }).length; G.fillsMs = Math.round(performance.now() - t); }
    for (const [id, R] of Object.entries(rooms)) { const c = this.centreOf(id), r = R.center || R.group?.position; if (c && r && Math.hypot(c.x - r.x, c.z - r.z) > 0.5) console.warn('regions.js AT is out of date for', id, [r.x, r.z]); }
    G.ms = Math.round(busy); G.state = 'ready'; G.why = why; G.phase = this.phase;
    if (why === 'access' && this.phase === 'play') {
      // (built where something read it, not ahead: correct, but the build ran wherever that was — listed for the tests)
      G.stack = (new Error().stack || '').split('\n').slice(3, 9).map((l) => l.trim().replace(/^at /, '').replace(/\(?https?:\/\/[^/]+\//, '').replace(/\)$/, '')).join(' < ');
      console.info('[regions] built on first access:', gid, G.ms + ' ms', G.stack);
    }
    this.log.push({ group: gid, ms: G.ms, why, phase: this.phase, at: Math.round(t0), ...(G.stepsMs ? { steps: G.stepsMs.slice(), longest: Math.max(...G.stepsMs) } : {}) });
    this.onBuilt?.(gid, rooms, why);
    G.solid2612 = addSolids2612(this.P, Object.keys(rooms)).length;   // (SOLID-2612: the standing things that had no body: solid2612data.js)
    G.notch613 += notch613(this.P, rooms, true).length;   // (NOTCH-613: those between set dressing the game's hook put)
    // (TEX-1712: every textured face of the area at its texture's usual scale both ways, in the uv numbers, before the
    //  area is first drawn: engine/tex1712.js; the dressing the game's hook just put included)
    //  (and what the builder put on Citadel's ground beside them — a cave's crag over its door: only what no pass has seen)
    { const t = performance.now(); G.tex1712 = Object.entries(rooms).map(([id, R]) => R?.group && retile(R.group, id)).filter(Boolean); if (this.citadelRoot) retile(this.citadelRoot, 'citadel', { fresh: true }); for (const R of Object.values(rooms)) if (R?.group) R.aoMs = layShades(R.group); G.tex1712Ms = Math.round(performance.now() - t); }
    for (const R of Object.values(rooms)) R?.blendFar?.settle();   // (DESERTBLEND-2212: Desert Island's rock ring into its own batch, after every pass that reads or mends its mesh: desertblend2212.js)
    for (const id of Object.keys(rooms)) {
      const q = this.waits.get(id);
      if (q) { this.waits.delete(id); for (const fn of q) fn(rooms[id]); }
    }
    // (VP-10 in the outdoor rooms: the solids this build added, and what the game's hooks put on the area just now — its
    //  travel stops: travel.js —, give the camera their shapes, as Citadel's do: roomocc.js)
    for (const R of Object.values(rooms)) if (R?.outdoor) occAuto(R, this.P.colliders.slice(G.c0 ?? 0), { terrain: this.P.terrain });
    this.afterBuilt?.(gid, rooms, why);
    endOfBuild(S);
    return true;
  }
  // where a room stands, built or not: { x, z, outdoor } (an interior's centre; an outdoor area's origin)
  centreOf(id) {
    const R = this.rooms_[id];
    if (R) { const c = R.center || R.group.position; return { x: c.x, z: c.z, outdoor: !!R.outdoor }; }
    const a = AT[id] || OUT_AT[id] || (id.startsWith('isle_') && this.of.has(id) ? isleAt(id) : null);
    return a ? { x: a[0], z: a[1], outdoor: !AT[id] } : null;
  }
  // the scene a point belongs to, built or not: a room within 60 m of its centre, an outdoor area within 400 m of its
  // origin, else Citadel ('citadel')
  sceneOf(x, z) {
    let best = null, bd = 60;
    for (const id of this.of.keys()) { const c = this.centreOf(id); if (!c || c.outdoor) continue; const d = Math.hypot(x - c.x, z - c.z); if (d < bd) { bd = d; best = id; } }
    if (best) return best;
    for (const id of this.of.keys()) { const c = this.centreOf(id); if (c?.outdoor && Math.hypot(x - c.x, z - c.z) < 400) return id; }
    return 'citadel';
  }
  whenBuilt(id, fn) {
    if (id in this.rooms_) { fn(this.rooms_[id]); return; }
    if (!this.of.has(id)) return;
    let q = this.waits.get(id); if (!q) this.waits.set(id, (q = []));
    q.push(fn);
  }
  clearWaits() { this.waits.clear(); }
  // the scene on screen: its group is 'active', the one left 'cached'
  activate(id) {
    const g = id ? this.of.get(id) : null;
    if (this.active && this.active !== g) { const A = this.groups.get(this.active); if (A?.state === 'active') A.state = 'cached'; }
    this.active = g;
    if (g) { const G = this.groups.get(g); if (G && (G.state === 'ready' || G.state === 'cached')) G.state = 'active'; }
  }
  summary() {
    const startup = [], later = [], deferred = [];
    for (const G of this.groups.values()) {
      if (G.state === 'unloaded' || G.state === 'failed') deferred.push(G.id);
      else (G.phase === 'startup' ? startup : later).push({ group: G.id, ms: G.ms, why: G.why, ...(G.stack ? { from: G.stack } : {}) });
    }
    return { startup, later, deferred, speed: +this.speed.toFixed(2) };
  }
}
