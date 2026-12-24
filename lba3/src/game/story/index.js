// Story director: owns the chapter list and routes every story hook the game
// calls to the chapter in progress (flags.chapter). World props and NPCs for
// all chapters are created once at start; chapters decide who is where.
import { wizardDoors, wizardExit } from '../wizards.js';
import { recast512 } from '../peoples512.js';
import { keepDress } from '../wrongbody2412.js';
import { lba1Doors, lba1Exit } from '../lba1places.js';
import { sewerDoors, sewerExit } from '../sewers.js';
import { tavernDoors, tavernExit } from '../tavern.js';
import { bazooDoors, bazooExit } from '../bazoo.js';
import { ticketDoors, ticketExit } from '../ticket.js';
import { pharmacyDoors, pharmacyExit } from '../pharmacy.js';
import { nbrhouseDoors, nbrhouseExit } from '../nbrhouse.js';
import { zterminalDoors, zterminalExit } from '../zterminal.js';
import { terminalDoors, terminalExit } from '../terminal.js';
import { otrBarDoors, otrBarExit } from '../otrbar.js';
import { otrHotelDoors, otrHotelExit } from '../otrhotel.js';
import { celTempleDoors, celTempleExit } from '../celtemple.js';
import { traluCaveDoors, traluCaveExit } from '../tralucave.js';
import { WardCave } from './wardcave2212.js';   // (WARDCAVE-2212: the islet's cave)
import { cave161mDoors, cave161mExit } from '../rooms161m.js';   // (ROOMS-161m: the spider cave's and the monster room's mouths)
import { baggageDoors, baggageExit } from '../baggage.js';
import { nellhouseDoors, nellhouseExit } from '../nellhouse.js';
import { schoolDoors, schoolExit } from '../cschool.js';   // (CITADEL-72)
import * as THREE from 'three';
import { TrackRunner } from '../../engine/scripts.js';
import { t } from '../i18n.js';
import { CHAPTER_AREAS } from '../regions.js';
import { whereOf, CHAPTER_WHERE, markOptional } from '../journal613.js';   // (JOURNAL-613: where each journal section takes place)
import { regionOf } from '../travel.js';
import { Prologue } from './prologue.js';
import { Chapter1 } from './chapter1.js';
import { Chapter2 } from './chapter2.js';
import { Chapter3, ChapterCore } from './chapter3.js';
import { Dig } from './dig.js';
import { Steam } from './steam.js';
import { Pass } from './pass.js';
import { Observatory } from './observatory.js';
import { Evacuation } from './evacuation.js';
import { Council } from './council.js';
import { Network } from './network.js';
import { Throttle } from './throttle.js';   // (EXP-1: chapter 10 of the expanded campaign, "Borrowed Time")
import { Ballastra } from './ballastra.js';   // (EXP-2: chapter 11 of the expanded campaign, "Ballastra")
import { Balances, Cradles } from './balances.js';   // (EXP-3: chapters 12-13 of the expanded campaign, the House of Balances and the Cradles)
import { Epilogue } from './epilogue.js';
import { IslandShuttle } from './islands.js';
import { TownLife } from './life.js';
import { Citizens } from './citizens.js';
import { InteriorLife } from './interiors.js';
import { WorkshopLife } from './workshop.js';
import { KeshLife } from './kesh.js';
import { DesertLife } from './desertlife.js';
import { DesertPolish1 } from './desertpolish1.js';   // (DESERT-POLISH-1: the harbour fountain, the School's entrance hall and practice room)
import { ZeelichLife } from './zeelife.js';
import { Arsenal } from './arsenal.js';
import { Temple613 } from './temple613.js';   // (TEMPLE-613: the sealed door in the Temple of the Dark Monk, a secret; ?temple613=old: none)
import { Spells613 } from './spells613.js';   // (SPELLS-613: the spells on the main path, the wind gust; ?spells613=old: none)
import { Kit2 } from './kit2.js';
import { Kit2b } from './kit2b.js';
import { MagicLevels } from './magic.js';
import { SewerLife } from './sewers.js';
import { ChapterBase } from './base.js';
import { HostelLife } from './hostel.js';
import { Shops, KEEPER as SHOP_KEEPER } from './shops.js';
import { Purposes } from './purposes.js';
import { IslandPeople } from './islandpeople.js';
import { CitadelStands } from './stands.js';
import { IsleHomes } from './ihomes.js';
import { Life165 } from './life165.js';   // (LIFE-165 phase A: people and one thing to do in the enlarged rooms; ?life165=old: none)
import { Life165B } from './life165b.js';   // (LIFE-165 phase B: the Water Office's Refund Form and the meter drone, chapters 4–7; ?life165b=old: none)
import { Life165D } from './life165d.js';   // (LIFE-165 phase B: the Hacienda's "Who Rides the Plate" and the cistern tick, chapter 4 on; ?life165d=old: none)
import { Life165C } from './life165c.js';   // (LIFE-165 phase B: the School chain and mini-boss B4, chained onto phase A's hooks; ?life165c=old: none)
import { Life165E } from './life165e.js';   // (LIFE-165 phase B: the Temple of Bù's "Box Thirty-One" and mini-boss B2, chained onto phase A's hooks; ?life165e=old: none)
import { Life165F } from './life165f.js';   // (LIFE-165 phase B: mini-boss B5 in Bersimon's tent, chained onto phase A's hooks; ?life165f=old: none)
import { Life165G } from './life165g.js';   // (LIFE-165 phase B: mini-bosses B6 and B7 in the two caves of ROOMS-161m, chained onto phase A's hooks; ?life165g=old: none)
import { HamalayiLife } from './hamlife.js';
import { UndergroundLife } from './deeplife.js';
import { IslesLife } from './isleslife.js';
import { MosqIn } from './mosqin.js';   // (MOSQIN-2112: Mosquibee's inside, the Queen's trial)
import { Depth } from './depth.js';
import { LastFerry } from './ferry.js';
import { FerryTicket } from './ferryticket.js';   // (FERRYTICKET-2112: the harbour ferry by ticket, as in LBA2; ?ferryticket=old)
import { OnePlace } from './oneplace.js';
import { OffTheWall } from './offwall.js';
import { Cliffs206 } from '../cliffs206.js';   // (PUZZLES-206, ?puzzles206=1: the Whispering Cliffs' three old targets)
import { TwelveYears } from './yearslate.js';
import { QuietChannel } from './quietchannel.js';
import { Jukebox } from './jukebox.js';   // (WORLD-SENSE P233: Chez Luc's jukebox plays)
import { LiftBelow } from './liftbelow.js';
import { Wave4 } from './wave4.js';
import { Wave7 } from './wave7.js';
import { Wave8 } from './wave8.js';
import { Francos } from './francos.js';
import { KeysClover } from './keysclover.js';
import { Npcs179 } from './npcs179.js';
import { Lifts69 } from '../lifts69.js';   // (LIFTS-69, ?lifts69=new: more lifts and a cable platform)
import { Bu70 } from './bu70.js';
import { Temple163 } from './temple163.js';   // (TEMPLE-163, ORDER-163: the last tour, chapter 4 in the Temple of Bù; ?temple163=old)
import { P68Story } from './p68.js';   // (#68, ORDER-91, ?principal68=1: Principal Island's people and its chapter-8 beats)   // (BU-70, ?bu70=new: the Temple of Bù's upper hall, the old landing pad)
import { TownCart } from './towncart.js';   // (TOWN-CART, P191: the Project's town cart on Citadel; ?cart191=old turns it off)
import { Lines } from './vehicles2.js';   // (VEHICLES-2, P191: Hesk's yacht line, Doran's boat; ?vehicles2=old turns both off)
import { DinoFlyService } from './dinofly206.js';
import { storyGlider, gliderFree } from '../vehicles2212.js';   // (VEHICLES-2212: one glider in a region at a time; ?vehicles2212=old-twogliders)
import { DomeService } from './dome209.js';
import { RideService } from '../ride106.js';   // (ORDER-106: the blue strider ridden on Desert Island; ?ride106=old: none)   // (DINOFLY-206: the Dino-Fly's played flight; ?dinofly206=1 only)
import { esmerDoors, esmerExit, esmerInteractables, esmerInteract } from './esmer202.js';   // (ESMERBASE-202, the default; ?esmer202=old: the ways into the Esmers' old base under the mesa, its lift and reads)
import { POPIN, inSight, showing, ROOMSIGHT } from '../popin240.js';   // (POPIN-240: one rule for "can he see it"; a person shown in sight fades in; ?popin240=old as before)
import '../text/common.js';
import { headMark } from '../head613.js';   // (HEAD-SPREAD: ?headspread=old)
import { Hints, thingKey, ballKey } from '../hint613.js';   // (FLOW-613: the journal's Hint, a mark by request, the one offer on evidence)
import { BIG, bigCard, pageTitle } from '../bigchapters2412.js';   // (BIGCH-2412: seven big chapters, shown only)

// The story in order. Each chapter has a stable key; saves store the key (flags.chapterKey) as well as the
// position, so chapters can be inserted between existing ones without breaking saves. Chapter numbers shown
// to the player come from STORY_BIBLE.md's plan (the epilogue has no number). 'shell' and 'core' are the two halves
// of the final story (chapter3.js); saves before format 5 had them as one chapter (main.js migrateSave).
// EXP-PLAN §2.1 (save format 6): the expanded campaign (flags.exp) puts four chapters between the council and the
// network (EXP_KEYS). A save from before them that had already reached the network, the shell, the core or the end
// (flags.exp_base, main.js migrateSave) goes on as the base game: those four are not in its campaign and its chapters
// keep their old numbers (BASE_NUMBER). Until a new chapter is written it is an empty shell (ChapterShell) that the
// story passes straight through.
const BALLBACK613 = typeof location === 'undefined' || !/[?&]ballback613=old\b/.test(location.search);
export const ORDER = ['well', 'project', 'zeelich', 'dig', 'steam', 'pass', 'observatory', 'evacuation', 'council', 'throttle', 'ballastra', 'balances', 'survey', 'network', 'shell', 'core', 'home'];
export const EXP_KEYS = ['throttle', 'ballastra', 'balances', 'survey'];   // (EXP-PLAN-2: the well's chapter is the way home from Ballastra)
export const BASE_ORDER = ORDER.filter((k) => !EXP_KEYS.includes(k));
// the numbers shown: the expanded campaign's, and the base game's (a save on exp_base)
export const NUMBER = { well: 1, project: 2, zeelich: 3, dig: 4, steam: 5, pass: 6, observatory: 7, evacuation: 8, council: 9, throttle: 10, ballastra: 11, balances: 12, survey: 13, network: 14, shell: 15, core: 16 };
export const BASE_NUMBER = { well: 1, project: 2, zeelich: 3, dig: 4, steam: 5, pass: 6, observatory: 7, evacuation: 8, council: 9, network: 10, shell: 11, core: 12 };
// the campaign a set of flags plays: the base game's on exp_base, otherwise the expanded one
export const isBaseCampaign = (f) => !!f?.exp_base;
export const campaignOrder = (f) => (isBaseCampaign(f) ? BASE_ORDER : ORDER);
export const chapterNumber = (key, f) => (isBaseCampaign(f) ? BASE_NUMBER : NUMBER)[key];
// a chapter of the expanded campaign not written yet: no cast, no places, no lines; the story passes it straight on
// (Story.nextIndex skips it; a save standing in one, such as the expanded campaign's chapter-10 start, moves on at
// its first frame of play: Story.afterLoad)
export class ChapterShell extends ChapterBase {
  get passThrough() { return true; }
  update() { if (this.isCur() && this.game.state === 'play') this.story.afterLoad(); }
}
// the order saves before format 3 used (flags.chapter was a position in this list)
export const OLD_ORDER = ['well', 'project', 'zeelich', 'shell', 'home'];

// P83 / S-2: each chapter's "What we know" key, from its flags and whether the chapter is behind us (past)
const knowAt = (shown, key) => (f, past) => ((past || shown(f)) ? key : null);
const KNOW = {
  well: knowAt((f) => f.sendellHeard, 'know_well'),
  project: knowAt((f) => f.c1_plan, 'know_project'),
  zeelich: (f, past) => (past || f.c2_done ? 'know_zeelich_done' : f.c2_plan ? 'know_zeelich' : null),
  dig: knowAt((f) => f.c4_carving, 'know_dig'),
  steam: knowAt((f) => f.c5_planned, 'know_steam'),
  pass: knowAt((f) => f.c6_yorna, 'know_pass'),
  observatory: knowAt((f) => f.c7_sendell, 'know_observatory'),
  evacuation: knowAt((f) => f.c8_vesk, 'know_evacuation'),
  council: (f, past) => (f.cn_v ? (past || f.cn_stop ? 'know_council' : null) : (past || f.c9_vote ? 'know_council_b' : null)),
  throttle: knowAt((f) => f.th_lever, 'know_throttle'),
  ballastra: knowAt((f) => f.bl_endTalk, 'know_ballastra'),
  balances: knowAt((f) => f.bh_test, 'know_balances'),
  survey: knowAt((f) => f.wk_awake, 'know_survey'),
  network: knowAt((f) => f.c10_started, 'know_network'),
  shell: knowAt((f) => f.c3_sendell, 'know_shell'),
  core: knowAt((f) => f.c3_fight || f.c3_overload || f.c3_turned || f.c3_done, 'know_core'),
};

const MOVE_FAR = 150;   // (VISIBLE-MOVES: m; a longer move is a cut)
const _sv = new THREE.Vector3(), _sm = new THREE.Matrix4(), _sf = new THREE.Frustum(), _ss = new THREE.Sphere();

export class Story {
  constructor(game) {
    this.game = game;
    const make = { well: Prologue, project: Chapter1, zeelich: Chapter2, dig: Dig, steam: Steam, pass: Pass, observatory: Observatory, evacuation: Evacuation, council: Council, throttle: Throttle, survey: Cradles, ballastra: Ballastra, balances: Balances, network: Network, shell: Chapter3, core: ChapterCore, home: Epilogue };
    this.chapters = ORDER.map((k) => { const c = new make[k](this); c.key = k; return c; });
    this.depot = this.chapters.find((c) => c.key === 'project')?.watch;   // P9: the depot's watch, in every chapter it is there (story/depotwatch.js)
    this.isles = new IslandShuttle(this);
    this.life = new TownLife(this);   // Citadel twelve years on: its people and small stories (life.js)
    this.citizens = new Citizens(this);   // WORLD-LIFE: the residents who walk round Citadel (citizens.js)
    this.interiors = new InteriorLife(this);   // INTERIOR-LIFE: the interiors' and the spaceports' people, the household rounds (interiors.js)
    this.workshop = new WorkshopLife(this);   // Baldino's workshop years on: the test pair and the looks (workshop.js)
    this.kesh = new KeshLife(this);   // Kesh on Desert Island twelve years on: the cool room's wind-catcher (kesh.js)
    this.dp1 = new DesertPolish1(this);   // DESERT-POLISH-1 (desertpolish1.js)
    this.dlife = new DesertLife(this);   // DESERT-BAR: Desert Island's boards, signs and oasis do something (desertlife.js)
    this.zlife = new ZeelichLife(this);   // Zeelich's street twelve years on: the watch house bakery (zeelife.js)
    this.arsenal = new Arsenal(this);   // weapons and gadgets in the world: stalls, gifts, dark places (arsenal.js)
    this.t613 = new Temple613(this);   // TEMPLE-613: the Dark Monk's sealed door and its four fragments (temple613.js)
    this.sp613 = new Spells613(this);   // SPELLS-613: lightning (ch 4), the ward (ch 6), the wind gust (ch 10) on the main path (spells613.js)
    this.kit2 = new Kit2(this);   // EQUIP-2a: Arthur's pocket set and Bram's pump lance in the world (kit2.js; the tools: tools.js)
    this.kit2b = new Kit2b(this);   // EQUIP-2b: Ilka's singing fork, the Esmer line, the heat flask in the world (kit2b.js; the tools: tools.js)
    this.magic = new MagicLevels(this);   // MAGIC-LEVELS: the story's magic levels, never sold (magic.js)
    this.sewers = new SewerLife(this);   // WA-14: Citadel's old sewers under the lane by the pump (sewers.js)
    this.hostel = new HostelLife(this);   // ASYLUM-2: the workers' hostel in FunFrock's asylum, Vesk's store behind it (hostel.js)
    this.purposes = new Purposes(this);   // PURPOSES: what the kept places give the journey (purposes.js)
    this.ipeople = new IslandPeople(this);   // PEOPLE-1: the people of Zeelich's islands and what each island gives (islandpeople.js)
    this.shops = new Shops(this);   // SHOPS-1: Citadel's shops and the Esmer trading house: a keeper's talk opens the shop (shops.js)
    this.stands = new CitadelStands(this);   // CITADEL-STANDS: the spaceport's kiosk clerk, Citadel's boards, stands, fountains, carts, sheds (stands.js)
    this.wcave = new WardCave(this);   // (WARDCAVE-2212)
    this.l165b = new Life165B(this);   // (LIFE-165 phase B: the Water Office's quest and its mini-boss, life165b.js)
    this.l165d = new Life165D(this);   // (LIFE-165 phase B: the Hacienda's quest and the cistern tick, life165d.js)
    this.l165 = new Life165(this);   // LIFE-165: the enlarged rooms' people, their one thing to do, the island homes' small meanings (life165.js)
    this.l165c = new Life165C(this);   // LIFE-165 phase B: the School's chain "The New Examiner" and B4 (life165c.js; it hooks itself onto this.l165)
    this.l165e = new Life165E(this);   // LIFE-165 phase B: the Temple of Bù's quest and B2, the pad crawler (life165e.js; it hooks itself onto this.l165)
    this.l165f = new Life165F(this);   // LIFE-165 phase B: B5, the loose cloud in Bersimon's tent (life165f.js; it hooks itself onto this.l165)
    this.l165g = new Life165G(this);   // LIFE-165 phase B: B6 the old weaver (spidercave) and B7 the sand-horn (monsterroom) (life165g.js; it hooks itself onto this.l165)
    this.ihomes = new IsleHomes(this);   // ISLE-HOMES: the houses of Zeelich's islands and of Kesh inside, and their keepers (ihomes.js)
    this.ulife = new UndergroundLife(this);   // UNDER-BAR: the underground's things answer by phase; the shield crew after the ending (deeplife.js)
    this.hlife = new HamalayiLife(this);   // HAMALAYI-LIFE: the monastery's hall, Lhar's houses and their people by the story's phase (hamlife.js)
    this.islife = new IslesLife(this);   // ISLES-BAR: Zeelich's islands' usable pieces and their people at home (isleslife.js)
    this.mq = new MosqIn(this);   // MOSQIN-2112: the Nest, the Queen's hall, the trial arena (mosqin.js)
    this.depth = new Depth(this);   // DEPTH first wave: the twelve singing crystals, Old Jaspa's gems, the pilgrims' waystone (depth.js)
    this.ferry = new LastFerry(this);   // U-1 The Last Ferry: Captain Ossel's sky-ferry on Zeelich, from chapter 3 (ferry.js)
    this.fticket = new FerryTicket(this);   // FERRYTICKET-2112: the harbour ferry's ticket at the office, the board, Marlo at the gangway (ferryticket.js)
    this.oneplace = new OnePlace(this);   // U-2 One More Place: Old Brix's chair at the family table, his radio, meals at home, from chapter 2 (oneplace.js)
    this.cliffs206 = new Cliffs206(this);   // PUZZLES-206 B: the cliffs' old targets, a gust shows the live one (cliffs206.js; nothing without the switch)
    this.offwall = new OffTheWall(this);   // U-3 Off the Wall: Tali's ball game behind the School of Magic, Desert Island, from chapter 4 (offwall.js)
    this.tyl = new TwelveYears(this);   // U-4 Twelve Years Late: the postcard for Clinic Row, Ysel the photographer and her album, Zeelich, from chapter 3 (yearslate.js)
    this.qc = new QuietChannel(this);   // U-5 The Quiet Channel: the knocking riser at the shaft's bottom, Matto and Tolli, the control room's horn, chapter 11 on (quietchannel.js)
    this.juke = new Jukebox(this);   // WORLD-SENSE P233: Chez Luc's jukebox, its three tunes (jukebox.js)
    this.kc = new KeysClover(this);   // KEYS-CLOVER: LBA's small keys and clover boxes, four doors and four boxes (keysclover.js)
    this.lb = new LiftBelow(this);   // WAVE6 H-16 The Lift Below: the reserved lift's key, the ride down, the Wannies' deep seam and the Blow, chapter 4 on (liftbelow.js)
    this.w7 = new Wave7(this);   // WAVE7 H-17 Missing Deliveries, H-18 Dallan's Debt (wave7.js)
    this.w8 = new Wave8(this);   // WAVE8 H-19 four ways to walk, H-20 the world notices (wave8.js)
    this.w4 = new Wave4(this);   // WAVE4 H-9 Arthur's boat, H-10 the letters filed as cargo, H-11 Raph's guitar (wave4.js)
    this.n179 = new Npcs179(this);   // NPCS-179: LBA2's people twelve years on, and Gleb the Chronicler (npcs179.js)
    this.p68 = new P68Story(this);   // #68 (ORDER-91): Principal Island's people, behind ?principal68=1 (p68.js)
    this.t163 = new Temple163(this);   // TEMPLE-163 (ORDER-163): chapter 4's way through the Temple of Bù, the last tour (temple163.js; inert with ?temple163=old)
    this.bu = new Bu70(this);   // BU-70 (#70): the Temple of Bù's upper hall and the old landing pad, Desert Island, behind ?bu70=new (bu70.js)
    this.fr = new Francos(this);   // H-15 The Francos' dig, twelve years on: Knartas's diggers and their Great Waker, chapter 4 on (francos.js)
    this.l69 = new Lifts69(this.game);   // LIFTS-69: the harbour lift, the Project's hoist, Knartas's cable platform (lifts69.js; only with ?lifts69=new)
    this.l69.prebuild();   // (PERF-RESEARCH-613 §12: Citadel's two lifts now, before the town's draw and shadow batches are made)
    this.cart = new TownCart(this);   // TOWN-CART (P191): the town cart's stops on Citadel, chapter 2 from the water on (towncart.js)
    this.lines = new Lines(this);   // VEHICLES-2 (P191): Hesk's yacht line on Desert Island, Doran's boat on Citadel (vehicles2.js)
    this.ride106 = new RideService(this);   // ORDER-106: the strider on Desert Island's low plain (ride106.js); inert with ?ride106=old
    this.dome = new DomeService(this);   // DOME-209 (P209): the slate islet off Citadel, the Dino-Fly's secret (dome209.js); inert with ?dome209=old
    this.h613 = new Hints(this);   // FLOW-613 (hint613.js)
    { const gen = this.h613.generic.bind(this.h613); this.h613.generic = () => { this._noOpt = true; try { return gen(); } finally { this._noOpt = false; } }; }   // (JOURNAL-613b rule K: the generic Hint never reads an optional row)
    this.df = new DinoFlyService(this);   // DINOFLY-206: the flights between the perches and chapter 10's harness (dinofly206.js); inert without ?dinofly206=1
  }
  // position of the chapter in progress for a set of flags (by key when the save has one)
  indexOf(f = this.f) {
    if (f.chapterKey) { const i = ORDER.indexOf(f.chapterKey); if (i >= 0) return i; }
    return Math.min(f.chapter || 0, this.chapters.length - 1);
  }
  keyOf(i) { return ORDER[i]; }
  // later chapters are registered by their modules (keeps imports one-way)
  register(ch) { this.chapters.push(ch); }

  get f() { return this.game.flags; }
  get index() { return this.indexOf(this.f); }
  get cur() { return this.chapters[this.index]; }

  // ---- construction
  npcDefs() {
    const seen = new Map();
    // P116 (walkers.js Remarks): the minor residents — a person from the residents' modules (the streets', rooms' and
    // islands' walkers, Zeelich's, the islands' and the Hamalayi's people at home, the shield crew, the hostel), never a
    // chapter's cast (asked first: a chapter's own person keeps its definition), a side story's person, Citadel's
    // errand people (life), Corla's kiosk (stands) or a shopkeeper; `minor` names the module (tests count by it)
    const MINOR = new Map([[this.citizens, 'citizens'], [this.interiors, 'interiors'], [this.hostel, 'hostel'], [this.zlife, 'zlife'], [this.ihomes, 'ihomes'], [this.hlife, 'hlife'], [this.ulife, 'ulife'], [this.islife, 'islife']]);
    for (const c of [...this.chapters, this.life, this.citizens, this.interiors, this.hostel, this.zlife, this.stands, this.ihomes, this.hlife, this.ulife, this.islife, this.mq, this.ferry, this.fticket, this.oneplace, this.offwall, this.tyl, this.qc, this.lb, this.w4, this.fr, this.n179, this.bu, this.p68, this.l165]) for (const d of c.npcDefs()) {
      if (seen.has(d.id)) continue;
      seen.set(d.id, d);
      const m = MINOR.get(c);
      if (m && !SHOP_KEEPER[d.id] && d.id !== 'osk') d.minor = m; else delete d.minor;
    }
    const list = [...seen.values()];
    // DRESS-1 (characters.js): people who share a model each get their own dress; the one the model is named after (or
    // else the first) keeps the model's. Worked out from the whole cast every time, so a person's dress never depends on
    // which areas are built yet or on the save
    keepDress(list);   // (WRONGBODY-2412)
    const owner = new Set(list.filter((d) => d.char && d.id === d.char).map((d) => d.char)), n = {};
    for (const d of list) {
      if (!d.char || d.dress != null) continue;
      if (d.id === d.char) { d.dress = 0; continue; }
      n[d.char] ??= owner.has(d.char) ? 0 : -1;
      d.dress = ++n[d.char];
    }
    for (const d of list) if (d.dressOf) d.dress = list.find((o) => o.id === d.dressOf)?.dress ?? d.dress;   // (HAMALAYI-LIFE: one person indoors and out, one dress)
    return recast512(list);   // (PEOPLES-512: a few residents of the other planet's peoples, peoples512.js)
  }
  enemyDefs() { return this.chapters.flatMap((c) => c.enemyDefs()); }
  decorate() { for (const c of this.chapters) c.decorate(); this.n179.decorate(); this.arsenal.decorate(); this.sp613.decorate(); this.t613.decorate(); this.kit2.decorate(); this.kit2b.decorate(); this.citizens.decorate(); this.depth.decorate(); this.interiors.decorate(); this.ferry.decorate(); this.oneplace.decorate(); this.offwall.decorate(); this.tyl.decorate(); this.qc.decorate(); this.lb.decorate(); this.kc.decorate(); this.w4.decorate(); this.w7.decorate(); this.fr.decorate(); this.w8.decorate(); this.bu.decorate(); this.t163.decorate(); this.p68.decorate(); }

  // ---- flow
  // (#24, the local agent's ask 26.11: the play time (game.played, s) at each chapter's start, set once and kept in the save,
  //  so a real playthrough's minutes per chapter can be read from the save; no UI. Old saves have none, and a game loaded
  //  from a save that did not count time (played null) records nothing)
  stampChapter(key) { const p = this.game.played; if (p == null || !key) return; const T = (this.f.ch_t ||= {}); if (T[key] == null) T[key] = Math.round(p); }
  start() {
    this.f.chapter = 0; this.f.chapterKey = ORDER[0];
    this.stampChapter(ORDER[0]);
    this.f.exp = 1; delete this.f.exp_base;   // (a new game plays the expanded campaign)
    this.refreshCast();
    this.chapters[0].start();
  }
  // move on to the next chapter: title card, the chapter sets up the world
  // LAZY-REGIONS: the areas the next chapter works in (src/game/regions.js CHAPTER_AREAS): a scene change into it
  // builds them behind its black, under the loading card (startTransition's need)
  nextAreas() { return CHAPTER_AREAS[ORDER[this.nextIndex()]] || null; }
  // is this key part of the campaign the save plays (the base game's on exp_base)
  inCampaign(key, f = this.f) { return campaignOrder(f).includes(key); }
  // the chapter number shown for a key in this save's campaign (none for the epilogue)
  number(key, f = this.f) { return chapterNumber(key, f); }
  // the position of the chapter after `from`: the next one in this save's campaign that has something to play (an
  // empty shell completes at once: the story goes straight on to the chapter after it)
  nextIndex(from = this.index) {
    const last = this.chapters.length - 1;
    for (let i = from + 1; i <= last; i++) { const c = this.chapters[i]; if (this.inCampaign(c.key) && !c.passThrough) return i; }
    return Math.min(from + 1, last);
  }
  // a save standing in an empty shell (the expanded campaign's chapter-10 start, a key moved back to by the loader)
  // goes on to the chapter after it, behind a scene change as a chapter's end does (ChapterShell.update)
  afterLoad() {
    const g = this.game;
    if (!this.cur?.passThrough || g.trans) return false;
    g.startTransition(() => this.nextChapter(), this.nextAreas());
    return true;
  }
  nextChapter() {
    const g = this.game;
    // (P194: a chapter never starts with Twinsen dead. Play cannot get here from the game-over screen, but a chapter
    //  moved on by hand behind it did: chapter 10 began in Baldino's workshop with him lying there, its exit "stuck",
    //  the game-over screen still up. Up with full life, the screen gone, before the chapter's scene and its save)
    this.liveHero();
    // (GEN-323, scene323.js: the chapter's opening is a scene from here, before the chapter changes: a save made during
    //  it holds the game as it stood now, marked, and a load of it starts the chapter again; no opening, no scene)
    const S = g.scene323, own323 = !!S?.begin('open:' + ORDER[this.nextIndex()], { exact: true, mark: { gen323_open: 1 } });
    delete this.f.gen323_open;
    const i = this.nextIndex();
    this.f.chapter = i; this.f.chapterKey = ORDER[i];
    this.stampChapter(ORDER[i]);
    const c = this.cur;
    for (const id of CHAPTER_AREAS[c.key] || []) g.regions?.ensure(id, 'chapter');   // (built already when a scene change led here)
    this.magic.catchUp();   // (MAGIC-LEVELS: a step behind him that he hasn't had — normally none)
    this.sp613.onChapter();   // (SPELLS-613: a spell of a chapter behind him that he hasn't had — normally none)
    this.noWalk = true;   // (the chapter's scene is set under its card: everyone straight to their places)
    try { this.refreshCast(); } finally { this.noWalk = false; }
    // (the epilogue's card shows only its title)
    const n = this.number(c.key);
    if (BIG) bigCard(g, c.key); else g.hud.chapterCard(n ? t('chapter_n', { n }) : '', t('chapter_' + c.key));   // (BIGCH-2412)
    // the chapter sets up its scene now (under the fade); its first line waits for the card (below)
    // (say is put back exactly as it was: a wrapper someone set on the game, e.g. a test recording lines, stays)
    const held = [], own = Object.prototype.hasOwnProperty.call(g, 'say') ? g.say : null;
    g.say = (...a) => { held.push(a); };
    this.noWalk = true;
    try { c.begin(); } finally { if (own) g.say = own; else delete g.say; }
    try { this.refreshCast(); } finally { this.noWalk = false; }
    g.updateObjective();
    if (own323 && !held.length && !g.cine && !g.cutscene && !['dialog', 'cutscene', 'cinematic'].includes(g.state)) S.cancel();
    g.save(false);
    if (held.length) this.holdForCard(held);
  }
  liveHero() {
    const g = this.game, h = g.hero;
    if (!h || (!h.dead && h.hp > 0)) return;
    h.dead = false; h.deathT = 0; h.hp = h.maxHp; h.invuln = Math.max(h.invuln || 0, 1);
    if (g.screen === 'gameover') g.hideScreens();
    if (g.state === 'gameover') g.setState('play');
    g.hud?.show(true); g.hud?.stats?.(h);
  }
  // The title card is read on its own: the opening line (and its speech bubble) starts once the card has faded,
  // instead of over it. Twinsen stands while the card shows (no control, as through the fade before it); E / Space
  // / a click after the first second cuts the card short. Game time, so a pause or a slow frame can't overlap them.
  // (then: what follows the card when it is not the held lines: a new game's first goal, prologue.js)
  holdForCard(held, then = null) {
    const g = this.game, h = g.hero;
    const CARD = g.hud.cardPart ? 2.2 : 3.2, FADE = 0.9, SKIP_AFTER = 1.0, SKIP_FADE = 0.4;   // s (the card's CSS fade-out is 0.9 s)
    // (the lines, in the order the chapter said them — as before, a later say replaces an earlier one)
    const lines = () => { for (const a of held) g.say(...a); then?.(); };
    if (g.cutscene || g.state === 'dialog') { g.hud.chapterCardHide(); lines(); return; }   // (a scene of its own: as before)
    let t = 0, end = null;
    g.hud.chapterCardHold();
    g.setState('cutscene');
    g.cutscene = (dt) => {
      t += dt;
      h.rig.play('idle'); h.rig.update(dt, 0); h.sync();
      const I = g.input;
      if (end == null && (t >= CARD || (t >= SKIP_AFTER && (I.pressed('interact') || I.pressed('action') || I.pressed('click'))))) {
        end = t + (t >= CARD ? FADE : SKIP_FADE);
        g.hud.chapterCardHide();
      }
      if (end != null && t >= end) {
        g.cutscene = null;
        g.setState('play');   // (forgets the key that cut the card short, so it can't also skip the first line)
        lines();
      }
    };
  }

  // place/hide NPCs for the current chapter
  // (walk: the later chapters' own calls, in play — a person on screen walks to a new place: walkOn below)
  // (only: these people alone, CONTQUICK-2412: those who have just been built)
  refreshCast({ walk = false, only = null } = {}) {
    const g = this.game, R = g.regions;
    for (const n of only || g.npcs) {
      let p, wait = false;
      // every chapter is asked: a later chapter hides its own cast before it begins
      // (returns null), and the latest chapter that has an opinion wins
      // (LAZY-REGIONS: a place read from an area not built yet — his spot is there — is not known yet: he waits
      //  hidden, and is placed when that area is built: regionBuilt calls this again. Nothing is built here.)
      // (WAVE4: Arthur and Lulu at the pond while their race is on, Arthur at the pier for the ending's signals: wave4.js)
      let pre = this.sp613.placeFirst(n.def.id, n);   // (SPELLS-613: Ker'aooc in the Hamalayi (6-7), Bersimon at the fortress shelter (10))
      if (pre === undefined) pre = this.w4.placeFirst(n.def.id);
      if (pre === undefined) pre = this.w7.placeFirst(n.def.id);   // (WAVE7 H-18: Dallan at Lumi's sail with the canvas)
      if (pre !== undefined) p = pre;
      else for (let i = 0; i < this.chapters.length; i++) {
        const pr = R ? R.probe(() => this.chapters[i].place(n.def.id)) : { value: this.chapters[i].place(n.def.id), misses: new Set() };
        // (each chapter reads an area only for its own cast: a read of an area not built means his spot is there)
        if (pr.misses.size) { if (i <= this.index) { p = undefined; wait = true; } continue; }
        if (pr.error) throw pr.error;
        const r = pr.value;
        if (r !== undefined && (i <= this.index || r === null)) { p = r; wait = false; }
      }
      if (wait) { n.setPresent(false); continue; }
      if (p === undefined) p = this.mq.place(n.def.id);   // (MOSQIN-2112: the Queen, her guards, the Nest's workers, Bzzra in the stands; Astrid and Bzzra away outdoors while he is inside. Before the pending skip: theirs are pending until their room is built, and mq.place reads that)
      if (n.def.pending && p === undefined) continue;   // (his own area not built yet: he stays hidden: Game.addActors)
      if (p === undefined) p = this.ferry.place(n.def.id);   // (U-1: the ferry's people; Oshra off the spaceport's rail once the line runs)
      if (p === undefined) p = this.fticket.place(n.def.id);   // (FERRYTICKET-2112: Marlo by the harbour ferry's gangway, wherever she lies)
      if (p === undefined) p = this.oneplace.place(n.def.id);   // (U-2: Brix at the family table; off his bench meanwhile)
      if (p === undefined) p = this.offwall.place(n.def.id);   // (U-3: Tali at her bell behind the School)
      if (p === undefined) p = this.tyl.place(n.def.id);   // (U-4: Ysel in the flower house, later at her camera by its door)
      if (p === undefined) p = this.lb.place(n.def.id);   // (WAVE6 H-16: the deep shift, Lys on the bar's stage, Old Haskel in the hotel)
      if (p === undefined) p = this.w4.place(n.def.id);   // (WAVE4 H-11: Raph outside Otringal's bar, at the lighthouse after the ending)
      if (p === undefined) p = this.fr.place(n.def.id);
      if (p === undefined) p = this.t163.side.place(n.def.id);   // (TEMPLE-163 phase 2: Odo, Dunya and Tobi on the tour at the station)
      if (p === undefined) p = this.bu.place(n.def.id);
      if (p === undefined) p = this.l165.place(n.def.id);   // (LIFE-165: ours, in their room while it is the scene)
      if (p === undefined) p = this.p68.place(n.def.id);   // (#68: Principal Island's people)   // (BU-70: Odo and Sefa in the temple's upper hall, Dunya and Tobi on the old pad)
      if (p === undefined) p = this.n179.place(n.def.id);   // (NPCS-179: the returning people who stay at one place)   // (H-15: the Francos at their dig on Knartas, at the shrine after)
      if (p === undefined) p = this.qc.place(n.def.id);   // (U-5: Tolli by the control room's horn in chapter 11; Matto on shift after the ending)
      if (p === undefined) p = this.hostel.place(n.def.id);   // (ASYLUM-2: the hostel's people, by the chapter)
      if (p === undefined) p = this.zlife.place(n.def.id);   // (ZEELICH-DOORS: the people in the street's houses, zhomes.js)
      if (p === undefined) p = this.stands.place(n.def.id);   // (CITADEL-STANDS: Corla at the spaceport's kiosk)
      if (p === undefined) p = this.ihomes.place(n.def.id);   // (ISLE-HOMES: the keepers inside the islands' houses)
      if (p === undefined) p = this.hlife.place(n.def.id);   // (HAMALAYI-LIFE: Brother Tenpa, Lhar's people at home)
      if (p === undefined) p = this.ulife.place(n.def.id);   // (UNDER-BAR: the shield crew after the ending)
      if (p === undefined) p = this.islife.place(n.def.id);   // (ISLES-BAR: the islands' people at home)
      if (p === undefined) p = this.life.place(n.def.id);
      if (p === undefined) p = this.interiors.place(n.def.id);   // (INTERIOR-LIFE: a room's or a port's people out of their chapter, or back)
      if (p === undefined) p = this.citizens.place(n.def.id);   // (WORLD-LIFE: a resident the story takes off the streets, or gives them back)
      if (p === undefined) continue;
      p = headMark(n.def.id, p, this.cur?.key);   // (HEAD-SPREAD: a mark whose head was in the thing, a moved copy: head613.js)
      // (a walk to an earlier place, below, is over: this placement decides)
      const mv = this.moving?.get(n);
      // (P152: a recast that gives him the very place he is walking to — OnePlace's on a scene change, any refreshCast()
      //  from a side story — lets the walk go on; it put him straight on it, so Gilbert and Mira, set off from the well
      //  to the water office in sight, were cut there on the first frame of play. A load or a chapter's card still puts
      //  everyone on their places: noWalk)
      if (mv && p && !this.noWalk && n.present && Math.hypot(p.x - mv.p.x, p.z - mv.p.z) < 0.05 && (p.y ?? null) === (mv.p.y ?? null)) { mv.p = p; n.placed = p; continue; }
      if (mv) { this.moving.delete(n); if (n.track === mv.track) n.track = null; }
      const was = n.present;
      n.setPresent(!!p);
      // (INTERIOR-LIFE: the place the story gave is remembered; a household round's person whose place is still their
      //  usual mark carries on with the round instead of being put back on it: roomlife.js StoryRounds.keeps)
      const keep = !!p && this.interiors.keeps(n, p);
      n.placed = p;
      if (p && !keep && !(walk && this.walkOn(n, p, was))) n.placeAt(p);
      // (POPIN-240: someone who was not there, put where the player sees them, in play: they fade in, not pop)
      if (p && !was && !this.noWalk) showing(n);
    }
    for (const e of g.enemies) if (e.def?.when) e.setPresent(!!e.def.when(this.f));
  }

  // ---- routed hooks
  objective() { return markOptional(this.sp613.objective() ?? this.cur.objective(), this._noOpt); }   // (SPELLS-613: its step, while one is open. JOURNAL-613b rule K: optional rows marked, out of the Hint's reading)
  markers() { const ms = this.sp613.markers() ?? this.cur.markers(); const w = this.wayStar(ms), out = w ? ms.concat(w) : ms; const d = this.df.markers(), a = this.h613.markers(); return d.length || a.length ? out.concat(d, a) : out; }   // (FLOW-613: the place the journal's hint was asked for, after the chapter's own)   // (DINOFLY-206: Baldino in the garden, after the way-star (an optional star never takes it); nothing without the switch)
  // CITADEL-3-9 (the campaign): back on Citadel (or anywhere) while the objective's star is in another region, the map
  // had no star at all; now a star stands on the travel stop here that leads toward it (the ferry, the glider field,
  // the spaceport, a shuttle pad), by the routes open in this chapter. Reads only built regions; nothing is saved.
  wayStar(ms) {
    const g = this.game, T = g.travel, R = g.regions;
    const stars = ms.filter((m) => m.kind === 'star');
    if (!T || !stars.length || g.state === 'title') return null;
    const here = regionOf(g);
    // which region each star is in: the nearest built region's centre (they lie kilometres apart)
    const centres = [['citadel', 0, 0]];
    for (const id of new Set(Object.values(T.points).map((p) => p.region))) { const B = id !== 'citadel' && R?.built(id); if (B?.group) centres.push([id, B.group.position.x, B.group.position.z]); }
    // (a star in an interior — rooms stand apart from every region, the lamp room 800 m from Zeelich — is no one's: no
    //  way-star for it, rather than one that points to the wrong planet)
    const regionAt = (m) => { const c = centres.reduce((a, q) => (Math.hypot(m.x - q[1], m.z - q[2]) < Math.hypot(m.x - a[1], m.z - a[2]) ? q : a)); return Math.hypot(m.x - c[1], m.z - c[2]) < 450 ? c[0] : null; };
    const want = new Set(stars.map(regionAt));
    if (want.has(null)) return null;
    if (want.has(here)) return null;
    const key = here + '|' + [...want].join(',') + '|' + this.index;
    if (this._way?.key === key) return this._way.star;
    // the open routes, breadth first from this region's stops (by region names only: no unbuilt region is read)
    const open = T.routes.filter((r) => r.gate(this));
    const reg = (pid) => T.points[pid]?.region;
    let star = null;
    const start = Object.values(T.points).filter((p) => p.region === here).map((p) => p.id);
    const seen = new Set([here]), queue = start.map((id) => ({ id, first: id }));
    while (queue.length && !star) {
      const { id, first } = queue.shift();
      for (const r of open) {
        const o = r.a === id ? r.b : r.b === id ? r.a : null;
        if (!o) continue;
        const rg = reg(o);
        if (want.has(rg)) { const p = T.points[first], to = T.points[o]; star = { x: p.x, z: p.z, kind: 'star', color: '#ffcf4a', r: 7, edge: true, label: t('way_to', { where: String(t(to.name)).split(':')[0].replace(/^The (?=[A-Z])/, 'the ') }), way: true }; break; }
        if (!seen.has(rg)) { seen.add(rg); for (const q of Object.values(T.points)) if (q.region === rg) queue.push({ id: q.id, first }); }
      }
    }
    this._way = { key, star };
    return star;
  }
  // P83 / S-2: a chapter's "What we know" line (text/common.js know_*), at the top of its page once the chapter has shown
  // its mechanism; a chapter behind us always has it
  knows(c) {
    const k = KNOW[c.key]?.(this.f, this.chapters.indexOf(c) < this.index);
    return k ? [{ key: k, done: true }] : [];
  }
  journal() {
    // (an empty shell, and a chapter not in this save's campaign, have no page)
    // (JOURNAL-613: every section says where it takes place, `where` (journal613.js); a chapter's page carries its key
    //  and whether it is the one being played, `cur`: the journal knows the current chapter, and the finished ones, by it)
    const f = this.f, W = (base, lines, fallback) => whereOf(base, lines, f, fallback);
    const out = this.chapters.slice(0, this.index + 1).filter((c) => !c.passThrough && this.inCampaign(c.key)).map((c) => { const n = this.number(c.key), lines = [...this.knows(c), ...c.journal()]; return { title: BIG ? pageTitle(c.key, f) : (n ? n + '. ' : '') + t('chapter_' + c.key), lines, where: W(CHAPTER_WHERE[c.key], lines), chapter: c.key, cur: c === this.cur }; });
    out.push(...this.w8.journal());   // (WAVE8: four ways to walk; the open favours, ahead of the other side stories)
    const life = this.life.journal();
    if (life.length) out.push({ title: t('life_title'), lines: life, where: W('citadel', life) });   // (the Old Pump, the harbour's customs)
    const ws = this.workshop.journal();
    if (ws.length) out.push({ title: t('w_title'), lines: ws, where: W('zeelich', ws) });
    const kl = this.kesh.journal();
    if (kl.length) out.push({ title: t('k_title'), lines: kl, where: W('desert', kl) });
    const zl = this.zlife.journal();
    if (zl.length) out.push({ title: t('zl_title'), lines: zl, where: W('zeelich', zl) });
    const ar = [...this.arsenal.journal(), ...this.sp613.journal()];
    const k2 = [...this.kit2.journal(), ...this.kit2b.journal()];
    if (ar.length || k2.length) out.push({ title: t('a_title'), lines: [...ar, ...k2], where: W('', [...ar, ...k2], 'citadel+zeelich') });   // (gear on both planets: its lines say where)
    const sw = this.sewers.journal();
    if (sw.length) out.push({ title: t('sw_title'), lines: sw, where: W('citadel', sw) });   // (under the lower town's street)
    const hs = this.hostel.journal();
    if (hs.length) out.push({ title: t('hs_title'), lines: hs, where: W('citadel', hs) });
    const sh = this.shops.journal();
    if (sh.length) out.push({ title: t('sh_j_title'), lines: sh, where: W('citadel', sh) });   // (the Esmer trading house on Citadel's harbour front)
    const pp = this.purposes.journal();
    if (pp.length) out.push({ title: t('pp_title'), lines: pp, where: W('', pp, 'desert') });
    const ip = this.ipeople.journal();
    if (ip.length) out.push({ title: t('ip_title'), lines: ip, where: W('', ip, 'knartas+orchard+platform') });
    const lf = this.ferry.journal();
    if (lf.length) out.push({ title: t('lf_title'), lines: lf, where: W('zeelich', lf) });   // (the sky pier and Mill Lane)
    const om = this.oneplace.journal();
    if (om.length) out.push({ title: t('om_title'), lines: om, where: W('citadel', om) });   // (home)
    const ow = this.offwall.journal();
    if (ow.length) out.push({ title: t('ow_title'), lines: ow, where: W('desert', ow) });   // (behind the School of Magic)
    const ty = this.tyl.journal();
    if (ty.length) out.push({ title: t('tyl_title'), lines: ty, where: W('zeelich', ty) });
    const qc = this.qc.journal();
    if (qc.length) out.push({ title: t('qc_title'), lines: qc, where: W('under', qc) });   // (the shaft's bottom)
    const lb = this.lb.journal();
    if (lb.length) out.push({ title: this.lb.journalTitle(), lines: lb, where: W('', lb, 'platform') });
    const dx = this.depth.journal();
    if (dx.length) out.push({ title: this.depth.journalTitle(), lines: dx, where: W('', dx, 'citadel+zeelich') });   // (the crystals lie on both planets: journal613.js)
    out.push(...(this.chapters.find((c) => c.key === 'home')?.c17Section?.() ?? []));   // (CH17-COUNCIL: chapter 17's section, from the council's opening)
    out.push(...this.w4.journal());
    out.push(...this.fr.journal());
    out.push(...this.bu.journal());   // (BU-70)
    out.push(...this.p68.journal());   // (#68)
    out.push(...this.n179.journal());   // (NPCS-179)   // (H-15)
    out.push(...this.t613.journal());   // (TEMPLE-613: only once the lectern is read)
    out.push(...this.t163.side.journal());   // (TEMPLE-163 phase 2: the temple's secrets, once one is found)
    out.push(...this.mq.journal());   // (MOSQIN-2112)
    out.push(...this.w7.journal());   // (WAVE7)   // (WAVE4: one section a story)
    return out;
  }
  items() { return [...this.chapters.slice(0, this.index + 1).flatMap((c) => c.items()), ...this.life.items(), ...this.n179.items(), ...this.kesh.items(), ...this.arsenal.items(), ...this.sewers.items(), ...this.hostel.items(), ...this.shops.items(), ...this.fticket.items(), ...this.purposes.items(), ...this.ipeople.items(), ...this.tyl.items(), ...this.depth.items(), ...this.lb.items(), ...this.kc.items(), ...this.w4.items(), ...this.w7.items(), ...this.fr.items(), ...this.t613.items(), ...this.t163.items(), ...this.p68.items(), ...this.l165.items(), ...this.l165b.items()]; }
  // (the wizards' doors are open in every chapter: src/game/wizards.js)
  // WORLD-AUDIT: Twinsen's own front door opens in every chapter. The chapters set elsewhere (4–7, 9; 3, 11, 12) offer
  // no door of their own on Citadel, so on a visit home by ferry or ship it had no prompt at all while Zoé and Arthur
  // were inside on their marks.
  doors() { const cur = this.cur.doors(), h0 = this.game.world?.houses?.[0]; if (h0?.door && !cur.some((d) => d.room === 'house')) cur.push({ house: h0.id, x: h0.door.x, z: h0.door.z, r: 0.9, room: 'house' }); return this.tyl.filterDoors([...cur, ...this.qc.doors(), ...this.lb.doors(), ...this.kc.doors(), ...this.w7.doors(), ...wizardDoors(), ...lba1Doors(), ...sewerDoors(this.game.world, this.game.flags), ...tavernDoors(this.game.world), ...bazooDoors(this.game.world), ...ticketDoors(this.game.world), ...pharmacyDoors(this.game.world), ...nbrhouseDoors(this.game.world, this.game.flags), ...nellhouseDoors(this.game.world), ...baggageDoors(this.game.world), ...schoolDoors(this.game.world), ...traluCaveDoors(this.game.world), ...cave161mDoors(this.game), ...terminalDoors(this.game.world), ...zterminalDoors(this.game.world), ...otrBarDoors(this.game.world), ...otrHotelDoors(this.game.world), ...celTempleDoors(this.game.world), ...this.zlife.doors(), ...this.ihomes.doors(), ...this.hlife.doors(), ...this.dlife.doors(), ...this.bu.doors(), ...this.p68.doors(), ...this.l165b.doors(), ...this.wcave.doors(), ...esmerDoors(this.game)]); }   // (U-4: tyl.filterDoors, the door he knocks at holds while his hand is on it)
  // where an exit leads: the current chapter first, then the earlier ones (their rooms are still there)
  exitTo(to) { const w = wizardExit(to) || lba1Exit(to) || sewerExit(to, this.game.world) || tavernExit(to, this.game.world) || bazooExit(to, this.game.world) || ticketExit(to, this.game.world) || pharmacyExit(to, this.game.world) || nbrhouseExit(to, this.game.world) || nellhouseExit(to, this.game.world) || baggageExit(to, this.game.world) || schoolExit(to, this.game.world) || traluCaveExit(to, this.game.world) || cave161mExit(to, this.game) || this.wcave.exitTo(to) || terminalExit(to, this.game.world) || zterminalExit(to, this.game.world) || otrBarExit(to, this.game.world) || otrHotelExit(to, this.game.world) || celTempleExit(to, this.game.world) || this.zlife.exitTo(to) || this.ihomes.exitTo(to) || this.hlife.exitTo(to) || this.lb.exitTo(to) || this.kc.exitTo(to) || this.w7.exitTo(to) || this.bu.exitTo(to) || esmerExit(to, this.game); if (w) return w; for (let i = this.index; i >= 0; i--) { const r = this.chapters[i].exitTo(to); if (r) return r; } return null; }
  // the town's doors on Citadel (house, water office, control room) for chapters set there after chapter 2
  // (chapter 2 offers the control room only until Zoé's office segment; later chapters need it again — ch. 8's relay)
  townDoors() {
    const out = (this.chapters.find((c) => c.key === 'project')?.doors() || []).filter((d) => d.room !== 'projoffice');
    const st = this.game.world.station;
    if (st && this.game.regions.has('control') && !out.some((d) => d.room === 'control')) out.push({ x: st.control.door.x, z: st.control.door.z, r: 0.9, room: 'control' });
    return out;
  }
  canExit(room, to) { return this.isles.canExit(room, to) && this.cur.canExit(room, to); }   // (SPACEPORT-2: Citadel's gate first)
  interactables(consider, dist) { this.sp613.interactables(consider, dist); this.t613.interactables(consider, dist); this.juke.interactables(consider, dist); this.cliffs206.interactables(consider, dist); this.l69.interactables(consider, dist); this.cart.interactables(consider, dist); this.lines.interactables(consider, dist); this.df.interactables(consider, dist); this.dome.interactables(consider, dist); this.ride106.interactables(consider, dist); this.t163.interactables(consider, dist); this.cur.interactables(consider, dist); this.n179.interactables(consider, dist); this.purposes.interactables(consider, dist); this.ipeople.interactables(consider, dist); this.isles.interactables(consider, dist); this.life.interactables(consider, dist); this.workshop.interactables(consider, dist); this.kesh.interactables(consider, dist); this.zlife.interactables(consider, dist); this.arsenal.interactables(consider, dist); this.kit2.interactables(consider, dist); this.kit2b.interactables(consider, dist); this.sewers.interactables(consider, dist); this.hostel.interactables(consider, dist); this.shops.interactables(consider, dist); this.stands.interactables(consider, dist); this.ihomes.interactables(consider, dist); this.hlife.interactables(consider, dist); this.dlife.interactables(consider, dist); this.dp1.interactables(consider, dist); this.ulife.interactables(consider, dist); this.islife.interactables(consider, dist); this.mq.interactables(consider, dist); this.depth.interactables(consider, dist); this.ferry.interactables(consider, dist); this.fticket.interactables(consider, dist); this.oneplace.interactables(consider, dist); this.offwall.interactables(consider, dist); this.tyl.interactables(consider, dist); this.qc.interactables(consider, dist); this.lb.interactables(consider, dist); this.kc.interactables(consider, dist); this.w4.interactables(consider, dist); this.w7.interactables(consider, dist); this.fr.interactables(consider, dist); this.w8.interactables(consider, dist); this.bu.interactables(consider, dist); this.p68.interactables(consider, dist); this.l165.interactables(consider, dist); this.l165b.interactables(consider, dist); this.wcave.interactables(consider, dist); esmerInteractables(this.game, consider, dist); }
  interact(it) { this.h613.tried(thingKey(it)); return this.interactRest(it); }   // (FLOW-613: the same thing tried again and again is evidence)
  interactRest(it) { return this.fticket.interact(it) || this.l165.interact(it) || this.l165b.interact(it) || this.wcave.interact(it) || this.sp613.interact(it) || this.t613.interact(it) || this.juke.interact(it) || this.cliffs206.interact(it) || this.l69.interact(it) || this.cart.interact(it) || this.lines.interact(it) || this.df.interact(it) || this.dome.interact(it) || this.ride106.interact(it) || this.t163.interact(it) || this.n179.interact(it) || this.bu.interact(it) || this.p68.interact(it) || esmerInteract(this.game, it) || this.kc.interact(it) || this.lb.interact(it) || this.w4.interact(it) || this.w7.interact(it) || this.fr.interact(it) || this.w8.interact(it) || this.ferry.interact(it) || this.oneplace.interact(it) || this.offwall.interact(it) || this.tyl.interact(it) || this.qc.interact(it) || this.depth.interact(it) || this.shops.interact(it) || this.cur.interact(it) || this.purposes.interact(it) || this.ipeople.interact(it) || this.isles.interact(it) || this.life.interact(it) || this.workshop.interact(it) || this.kesh.interact(it) || this.zlife.interact(it) || this.arsenal.interact(it) || this.kit2.interact(it) || this.kit2b.interact(it) || this.sewers.interact(it) || this.hostel.interact(it) || this.stands.interact(it) || this.hlife.interact(it) || this.dlife.interact(it) || this.dp1.interact(it) || this.ulife.interact(it) || this.islife.interact(it) || this.mq.interact(it) || this.ihomes.interact(it) || this.chapters[0].baseInteract(it); }
  talk(npc) { if (!this.l165.giftFirst(npc) && !this.l165b.talkFirst(npc) && !this.l165d.talkFirst(npc) && !this.sp613.talkFirst(npc) && !this.df.talkFirst(npc) && !this.n179.talkFirst(npc) && !this.ferry.talkFirst(npc) && !this.fticket.talkFirst(npc) && !this.oneplace.talkFirst(npc) && !this.offwall.talkFirst(npc) && !this.tyl.talkFirst(npc) && !this.qc.talkFirst(npc) && !this.lb.talkFirst(npc) && !this.w7.talkFirst(npc) && !this.w4.talkFirst(npc) && !this.fr.talkFirst(npc) && !this.kc.talkFirst(npc) && !this.depth.talkFirst(npc) && !this.w8.talkFirst(npc) && !this.t163.talkFirst(npc) && !this.bu.talkFirst(npc) && !this.p68.talkFirst(npc)) this.talkRest(npc); }
  // (the talk chain without depth.js: depth.js's hooks add their lines after a person's own, Depth.after; a chapter's own
  //  talkFirst, where it has one, before the town's stories: CAMPAIGN-6's lane in chapter 8)
  talkRest(npc) { if (this.cur.talkFirst?.(npc) || this.l165.talkFirst(npc) || this.shops.talkFirst(npc) || this.stands.talkFirst(npc) || this.mq.talkFirst(npc) || this.ihomes.talkFirst(npc) || this.hlife.talkFirst(npc) || this.ulife.talkFirst(npc) || this.islife.talkFirst(npc) || this.purposes.talkFirst(npc) || this.ipeople.talkFirst(npc) || this.citizens.talkFirst(npc) || this.kit2b.talkFirst(npc) || this.life.talkFirst(npc) || this.workshop.talkFirst(npc) || this.kesh.talkFirst(npc) || this.zlife.talkFirst(npc) || this.arsenal.talkFirst(npc) || this.kit2.talkFirst(npc) || this.sewers.talkFirst(npc) || this.hostel.talkFirst(npc) || this.magic.talkFirst(npc)) return true; if (!this.cur.talk(npc) && !this.chapters.find((c) => c.key === 'survey')?.talkLater?.(npc) && !this.life.talk(npc)) this.chapters[0].baseTalk(npc); return true; }   // (EXP-3: Ballastra's people on a return visit)
  // TALK-ORDER (the user, 24.11; maturity's "gifts before a chapter's own talk"): a gift, thank-you or payment from a side
  // story (the talkFirst hooks above run before the chapter's talk) played first even when the person had the chapter's
  // urgent line to say — chapter 14's Ilka thanked him for her notebook before "Dallan said you'd come". Its hook asks
  // here first: when the chapter has a talk with this person still to be had (ChapterBase.pendingTalk), that talk plays
  // and the gift waits, unchanged, for the next talk. Nothing is saved; the gift's own condition still holds.
  ownTalkFirst(npc) {
    const cur = this.cur, id = npc?.def?.id;
    if (!id || this._ownTalk || !cur?.pendingTalk?.(id)) return false;
    this._ownTalk = true;
    try { return !!(cur.talkFirst?.(npc) || cur.talk(npc)); } finally { this._ownTalk = false; }
  }
  ballHit(p) { this.h613.tried(ballKey(p)); return this.dome.ballHit(p) || this.lb.ballHit(p) || this.sp613.ballHit(p) || this.cur.ballHit(p); }   // (SPELLS-UNIQUE-2112: the shelter's straw and fan say why not)   // (DOME-209: the islet's chime stones)
  meleeHit(o) { return this.cur.meleeHit?.(o) || this.lb.meleeHit(o) || this.w7.meleeHit(o) || this.w8.meleeHit(o) || this.arsenal.meleeHit(o) || this.l165d.meleeHit(o); }
  pulseHit(o) { return this.cur.pulseHit?.(o) || this.depth.pulseHit(o) || false; }   // (WAVE3: the project store's motor, depth.js)
  jetHit(o) { return this.cur.jetHit?.(o) || this.kit2.jetHit(o); }   // (EQUIP-2a: the pump lance's jet, tools.js)
  // EQUIP-2b (tools.js): the singing fork's note, the heat flask's blast, what the Esmer line can catch here
  // (WAVE2: the fork's note answers everything warm in reach: depth.js is asked as well, not only when nothing else took it —
  //  the galleries' crusted pocket stands within a strike of Ilka's wheel)
  forkHit(o) { const a = this.cur.forkHit?.(o) || this.kit2b.forkHit(o) || this.purposes.forkHit(o); return this.depth.forkHit(o) || a; }
  heatHit(o) { return this.cur.heatHit?.(o) || this.kit2b.heatHit(o) || this.depth.heatHit(o); }
  coldHit(o) { return !!this.cur.coldHit?.(o); }   // (CH19: the Cold Flask's spray, tools.js; story/ch19.js)
  lineTargets() { const a = this.kit2b.lineTargets(), b = this.depth.lineTargets(); return b.length ? [...a, ...b] : a; }   // (WAVE3: the far doors' and the gorge's rings, depth.js)
  ballTargets() { const d = this.dome.aim(); return d.length ? this.cur.ballTargets().concat(d) : this.cur.ballTargets(); }
  // (WELL-71: a throw the story takes over — the well's recess pulls the ball to the wall — and a death it turns into an
  //  immediate retry before the strainer tick: story/well71.js)
  throwHook(h) { return !!this.cur.throwHook?.(h); }
  catchDeath(h) { return !!this.cur.catchDeath?.(h); }
  // (REVIEW-DESERT, the same on Citadel: the plateau's parked glider stood in its field from chapter 1, though the glider
  //  routes to Citadel open only with the evacuation (travel.js edges); before that it is not there — on a change only,
  //  so a journey film that hides the parked craft while it flies its twin is left alone; its collider with it)
  citadelGlider() {
    const v = this.game.travel?.vehicles?.citadel_glider; if (!v) return;
    const show = this.index >= ORDER.indexOf('evacuation') && !storyGlider(this, 'citadel');   // (VEHICLES-2212: one glider here at a time)
    if (show === this._cgShow || (show && this._cgShow === false && !gliderFree(this.game, v))) return;
    this._cgShow = show; v.visible = show;
    const p = v.getWorldPosition(v.position.clone());
    const c = this.game.physics.near(p.x, p.z).find((k) => k.type === 'box' && Math.abs(k.x - p.x) < 0.01 && Math.abs(k.z - p.z) < 0.01);
    if (c) c.enabled = show;
  }
  // (VEHICLES-2212: the Hamalayi's field glider away while the story's own stands on the monks' slope, the network chapter)
  hamalayiGlider() {
    const M = this.game.regions?.built('hamalayi'); if (!M?.gliderObj) return;
    const show = !storyGlider(this, 'hamalayi');
    if (show === (M.gliderShown ?? true) || (show && !gliderFree(this.game, M.gliderObj))) return;
    M.gliderShown = M.gliderObj.visible = show; if (M.gliderCol) M.gliderCol.enabled = show;
  }
  update(dt) {
    // (END-RESUME, base.js: once, at the first frame of play after a load — Story.update runs only in play, never in a fade)
    // (GEN-323, scene323.js: a save made during a chapter's opening: the chapter starts again, as its way in did; one
    //  hook with END-RESUME, so only one of them leads on)
    if (this.endCheck && this.f.gen323_open) { this.endCheck = false; delete this.f.gen323_open; if (!this.game.trans) { this.game.startTransition(() => this.nextChapter(), this.nextAreas()); return; } }
    if (this.endCheck) { this.endCheck = false; const c = this.cur; if (c?.endSaved() && !this.game.cine && !this.game.cutscene) { c.resumeEnd(); return; } }
    this.dome.update(dt); this.citadelGlider(); this.hamalayiGlider(); this.isles.portLook(); this.stepMoves(dt); this.l69.update(dt); this.cur.update(dt); this._dt?.ambient(dt); this.depot?.update(dt); this.life.update(dt); this.interiors.update(dt); this.workshop.update(dt); this.kesh.update(dt); this.dp1.update(dt); this.zlife.update(dt); this.arsenal.update(dt); this.sp613.update(dt); this.t613.update(dt); this.kit2.update(dt); this.kit2b.update(dt); this.sewers.update(dt); this.shops.update(dt); this.ipeople.update(dt); this.mq.update(dt); this.citizens.update(dt); this.hlife.update(dt); this.ulife.update(dt); this.depth.update(dt); this.ferry.update(dt); this.fticket.update(dt); this.oneplace.update(dt); this.offwall.update(dt); this.tyl.update(dt); this.qc.update(dt); this.lb.update(dt); this.kc.update(dt); this.w4.update(dt); this.w7.update(dt); this.fr.update(dt); this.w8.update(dt); this.n179.update(dt); this.bu.update(dt); this.t163.update(dt); this.p68.update(dt); this.l165.update(dt); this.l165b.update(dt); this.wcave.update(dt); this.l165d.update(dt); this.cliffs206.update(dt); this.h613.update(dt); }
  onEnterRoom(id) { this.cur.onEnterRoom(id); this.sewers.onEnterRoom(id); this.hostel.onEnterRoom(id); this.oneplace.onEnterRoom(id); this.lb.onEnterRoom(id); this.w4.onEnterRoom(id); this.kc.onEnterRoom(id); this.t613.onEnterRoom(id); this.t163.onEnterRoom(id); this.p68.onEnterRoom(id); this.dp1.onEnterRoom(id); this.l165.onEnterRoom(id); this.l165b.onEnterRoom(id); this.wcave.onEnterRoom(id); this.l165d.onEnterRoom(id); this.mq.onEnterRoom(id); }   // (SEWERS-1: arrivals by the other ways)
  onExitRoom(id) { this.cur.onExitRoom(id); this.sewers.onExitRoom(id); this.lb.onExitRoom(id); this.w4.onExitRoom(id); this.l165.onExitRoom(id); this.l165b.onExitRoom(id); this.l165d.onExitRoom(id); }   // (SEWER-LIFT: up the shaft onto the deck)
  applyFlags() {
    // (BALLBACK-613, an itch tester 10.12: "In Zeelich I removed the shield and then my magic ball disappeared from
    //  inventory". A save taken while Twinsen's ball is put away for someone else's body (Zoé at the lighthouse, the
    //  worker's coat) loads him as himself with no ball: the segment is undone on a load, the ball was not given back
    //  (chapter 1's own segment did it, chapter 2's and the others' did not). Past the first chapter Twinsen always has
    //  it; a chapter that puts him back into such a segment takes it again in its own applyFlags, which runs after this.
    //  ?ballback613=old: as before)
    if (BALLBACK613 && this.index > 0 && this.game.hero && !this.game.hero.hasBall) { this.game.hero.hasBall = true; this.game.hero.noBehaviours = false; }
    this.endCheck = true;   // (END-RESUME, base.js: a load; the first frame of play looks whether its chapter's end was saved)
    for (let i = 0; i < this.chapters.length; i++) this.chapters[i].applyFlags(i < this.index, i === this.index);
    this.life.applyFlags();
    this.dome.applyFlags();   // (DOME-209: the islet's door and coffer as the save has them)
    this.lines.applyFlags();   // (VEHICLES-2: the yacht at Hesk's berth from chapter 5 on)
    this.workshop.applyFlags();
    this.kesh.applyFlags();
    this.zlife.applyFlags();
    this.arsenal.applyFlags();
    this.kit2.applyFlags();
    this.kit2b.applyFlags();
    this.sewers.applyFlags();
    this.hostel.applyFlags();
    this.purposes.applyFlags();
    this.ipeople.applyFlags();
    this.mq.applyFlags();
    this.ihomes.applyFlags();
    this.l165.applyFlags();
    this.l165b.applyFlags(); this.wcave.applyFlags();
    this.l165d.applyFlags();
    this.hlife.applyFlags();
    this.ulife.applyFlags();
    this.depth.applyFlags();
    this.ferry.applyFlags();
    this.fticket.applyFlags();
    this.oneplace.applyFlags();
    this.offwall.applyFlags();
    this.tyl.applyFlags();
    this.qc.applyFlags();
    this.lb.applyFlags();
    this.w4.applyFlags();
    this.n179.applyFlags();
    this.bu.applyFlags();
    this.t163.applyFlags();   // (TEMPLE-163)
    this.p68.applyFlags();
    this.w7.applyFlags();
    this.w8.applyFlags();
    this.fr.applyFlags();
    this.kc.applyFlags();
    this.magic.catchUp();   // (MAGIC-LEVELS: a save from before: the levels its chapter has given; never lowered)
    this.sp613.applyFlags();   // (SPELLS-613: a save past a spell's chapter has the spell)
    this.t613.applyFlags();   // (TEMPLE-613: the sealed door, its sockets and the fragments as the save has them)
    this.noWalk = true;   // (a load: everyone on their places)
    try { this.refreshCast(); } finally { this.noWalk = false; }
  }
  // VISIBLE-MOVES (polish; the user: "characters that teleport without reason"): a new place from the story, in the
  // scene the hero is in, when the person or the place is in the camera's view, is walked to instead of jumped to
  // (chapter 5's meeting round the plaza ended with all six popping to their posts in front of him). He is put on the
  // place once there, or as soon as neither he nor the place is in view (never in view: blocked, he stops and waits).
  // Taken at once as before: behind a fade or a scene, at a chapter's start, on a load, a place with a floor (y), a pin
  // or a walk of its own, someone held by a scene (controlled), or a place in another scene. Nothing is saved: a load
  // puts everyone on their places.
  // Opt-in: the calls of chapters 3–12 and the epilogue pass { walk: true }; chapters 1–2's, the life modules' and the
  // tests' calls place at once as before (the coordinator may extend it to them).
  // A place may name `from`, a way in on the hero's scene (a door): someone arriving from elsewhere (another scene, or
  // not shown before) while the place or that way in is in view comes out of it and walks over, instead of appearing;
  // and `via`, a way out (a door) for someone the camera sees whose new place is in another scene: he walks to it and
  // goes, instead of vanishing.
  walkOn(n, p, was = n.present) {
    const g = this.game;
    if (this.noWalk || !n.present || n.controlled || n.pinY != null || p.y != null || p.pin || p.track) return false;
    if ((g.state !== 'play' && g.state !== 'dialog') || g.trans || g.cutscene || g.reveal?.on || g.preparing) return false;
    const R = g.regions, sc = R?.sceneOf(g.hero.pos.x, g.hero.pos.z);
    if (!R) return false;
    let arrive = false, to = p;
    if (R.sceneOf(p.x, p.z) !== sc) {
      // (to another scene: with a way out named (`via`, a door on this one) he walks to it, then goes)
      if (!p.via || !was || R.sceneOf(n.pos.x, n.pos.z) !== sc || !this.seen(n.pos)) return false;
      to = p.via;
    } else if (p.from && (!was || R.sceneOf(n.pos.x, n.pos.z) !== sc)) {
      if (!this.seen(p) && !this.seen(p.from)) return false;
      n.placeAt({ x: p.from.x, z: p.from.z, a: Math.atan2(p.x - p.from.x, p.z - p.from.z) });
      arrive = true;
    } else if (!was) return false;
    const d = Math.hypot(to.x - n.pos.x, to.z - n.pos.z);
    if (d < 0.8 || d > MOVE_FAR) return false;
    // (either end in view: he walks; out of view at both, he is put there at once. A place in view for someone out of
    //  view — Yorna sent from Lhar to the winch beside him — had him appear there)
    if (!arrive && (R.sceneOf(n.pos.x, n.pos.z) !== sc || (!this.seen(n.pos) && !this.seen(to)))) return false;
    const track = new TrackRunner([{ op: 'goto', x: to.x, z: to.z, speed: 1 }]);
    n.forceAnim = null; n.track = track;
    (this.moving ??= new Map()).set(n, { p, to, t: 0, track, arrive });
    return true;
  }
  stepMoves(dt) {
    if (!this.moving?.size) return;
    for (const [n, M] of this.moving) {
      M.t += dt;
      if (!n.present || n.placed !== M.p || (!M.stuck && n.track !== M.track)) { this.moving.delete(n); continue; }   // (decided otherwise since)
      const there = Math.hypot(M.to.x - n.pos.x, M.to.z - n.pos.z) < 0.6;
      if (there || (!this.seen(n.pos) && !this.seen(M.p))) { this.moving.delete(n); n.track = null; n.placeAt(M.p); continue; }
      // (a straight walk that something blocks: he stops and waits there, not walking on the spot into it; he is put on
      //  the place once out of view. Time beside the hero does not count: he stops to face him then, NPC.update)
      M.last ??= { x: n.pos.x, z: n.pos.z };
      if (M.stuck || n.distTo(this.game.hero) < 3.4) { M.chk = 0; M.last.x = n.pos.x; M.last.z = n.pos.z; continue; }
      if ((M.chk = (M.chk ?? 0) + dt) >= 1.5) {
        if (Math.hypot(n.pos.x - M.last.x, n.pos.z - M.last.z) < 0.5) { M.stuck = true; n.track = null; }
        M.chk = 0; M.last.x = n.pos.x; M.last.z = n.pos.z;
      }
    }
  }
  // is a point in the camera's view (a sphere round a person standing there, within 70 m)?
  seen(p) {
    const c = this.game.camera; if (!c) return false;
    const y = p.y ?? this.game.physics.groundAt(p.x, p.z);
    // (ROOMSIGHT-1412: a room's camera looks in from about 90 m with a long lens, so the 70 m cap had no one in a room ever
    //  seen: Arthur's walk to the front door after his hook talk was cut and he stood at the pond at once. In a room, no cap)
    const room = ROOMSIGHT && this.game.room && !this.game.room.outdoor;
    if (POPIN.on) return inSight(this.game, p.x, y, p.z, 1.2, room ? Infinity : 70);   // (POPIN-240: the one rule, with the story walks' 70 m kept: behind cover is out of sight too)
    _sv.set(p.x, y + 0.9, p.z);
    if (c.position.distanceTo(_sv) > 70) return false;
    c.updateMatrixWorld(); _sm.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); _sf.setFromProjectionMatrix(_sm);
    _ss.center.copy(_sv); _ss.radius = 1.2;
    return _sf.intersectsSphere(_ss);
  }
  afterEnding() { this.cur.afterEnding?.(); }
  // LAZY-REGIONS: after an area's build (src/main.js regionBuilt): what each part of the story keeps on it
  regionBuilt(ids) { for (const c of [...this.chapters, this.workshop, this.kesh, this.dp1, this.zlife, this.arsenal, this.sp613, this.kit2, this.kit2b, this.sewers, this.hostel, this.purposes, this.ipeople, this.mq, this.ihomes, this.hlife, this.ulife, this.depth, this.ferry, this.oneplace, this.offwall, this.tyl, this.qc, this.lb, this.w4, this.w7, this.kc, this.fr, this.w8, this.n179, this.bu, this.t163, this.p68, this.t613]) c.regionBuilt?.(ids); }
}
