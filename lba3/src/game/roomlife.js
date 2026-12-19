// INTERIOR-LIFE (the user, 2.11: "In the tavern there are no people"; "characters should move, like Zoé: she just stands
// at home"; "the SPACEPORT is empty, no people"): who lives in Citadel's interiors and at the two spaceports, and the
// household rounds of the story's own people at home.
//
// 1. The rooms' people. Each room built after LBA2's scenes left a spot for its keeper (R.npcSpots); here the keeper
//    stands there and, where the room has seats, a few regulars sit and come and go. They are Residents
//    (src/game/walkers.js) with a manager of their own (game.roomWalkers, `indoor`), so they reuse the street's whole
//    routine: a round of stops, walking over a planned route (walknav.js, the rooms' floors: addFloor) round whoever is in
//    the way, sitting on a chair, a bar stool or a sofa by the street's bench code (a seat's shape: SEAT below), chatting
//    in pairs, carrying a crate or a case, talking when spoken to (story/citizens.js: their lines are text/interiors.js).
//    Every place is the room's own data: the stops are in the room's frame, read from the layout its builder uses (the
//    room's *_PLAN, BIGGER-1), turned into the world by its centre; nothing in the rooms' geometry changes.
//      tavern     Luc (LBA2's keeper, twelve years older) behind the bar, at the taps, serving a table; four harbour
//                 regulars: Hobb at the bar, Sanna at a table and the lone stool, Old Fenn on the sofa, Kip at the
//                 jukebox (Fenn and Kip meet before the sofa and talk), then at a table
//      bazoo      Mr Bazoo (LBA2's) at the till, the back shelves, the Zeelich goods; a customer, Mrs Pell, browsing
//      ticket     Ines at the till and setting out tickets; a traveller, Rollo, waiting on a chair with his case
//      pharmacy   the pharmacist (LBA2's) at the counter, the honey shelf, the jar shelves
//      nbrhouse   Hedda, the neighbour (the kettle of chapter 1), at her stove, her tap, her table, her desk
//      nellhouse  Wim, Nell's apprentice (Nell herself keeps her stall outside: story/life.js), at the workbench
//      baggage    Osk the baggage clerk upstairs: his table, the belt, the crates
//      terminal   (SPACEPORT-1, Citadel Spaceport's terminal: terminal.js TERMINAL_PLAN) Ama at the ticket counter, the
//                 printer and the forms; Tavi at the café's counter, its machine and shelf; chapters 1–3 the port guard
//                 by the shut gate and at the GROUNDED notice, Mrs Lomba on a seat with her case, asking at the counter,
//                 at the café's table; from chapter 4 Old Ressa (a seat, the café) and Ollo (a seat, his ticket, a coffee)
//      zterminal  (Zeelich Spaceport's: zterminal.js ZTERMINAL_PLAN) Velo at the departures counter; Pask the porter
//                 taking cases off the arrivals deck to the gate
//    The tavern's cellar is a store: nobody lives there (Luc's lines mention it).
//    The town's states: before the water (chapter 1, chapter 2 until the valves), with it, and the evacuation
//    (chapter 8), when the rooms empty except for Luc and Mr Bazoo packing and Osk at his held goods (story/interiors.js: place; WAVE7).
// 2. The spaceports' people (outdoors, the same manager: a resident of a place, simulated in full only near the hero).
//    SPACEPORT-1 moved the staff and the waiting passengers into the terminals (above); on the decks:
//    Citadel Spaceport (spaceport.js): chapters 1–3, passenger flights grounded by the project — a stranded traveller on
//    the bench watching the ship that will not go, a mechanic at the pad's far side; from chapter 4 flights run — an
//    Esmer visitor at the board, a family with a case on the bench, the mechanic. Gone in the evacuation (the project's
//    queue is on the bridge then: story/evacuation.js). Zeelich Spaceport (travel.js builds its deck): two Esmer
//    travellers, one with his case by the rail. Every stop keeps off the painted walkway from the bridge to the ship,
//    the pad's ring and the departures board's reading spot.
//    WC-4 (the spaceports per chapter, WORLD_CONSISTENCY.md work order 4): each spaceport's people follow the port's
//    state, read from the chapter (portPhase; nothing saved): 'grounded' (chapters 1–3: passenger flights grounded, a
//    few stranded travellers, staff with little to do, the GROUNDED notice), 'flying' (chapters 4–7, 9 on Citadel, 11–12:
//    the usual comings and goings), 'evac' (chapter 8: at Citadel's terminal the queue for the project's ships, people
//    with luggage, the port guard at the gate with the project's list, people on it and one turned away; Mrs Pell and
//    Rollo, out of their emptied rooms, wait in it; on the deck the mechanic readies the ships, a family and Dov wait;
//    Zeelich's terminal quieter: its staff only), 'council' (chapter 9: the council's guards in Zeelich's terminal, its
//    order on the notice) and 'after' (chapter 10 and the epilogue: back to normal, Mrs Lomba home from Zeelich, the
//    guards gone). A person's `when` names the phases they are there in (WHEN below); a stop's `stage` (the town's
//    state, walkers.js: 2 in the evacuation) keeps the queue's stops to the evacuation.
// 3. Household rounds (StoryRounds): the story's own people who stand all chapter at home or at work — Zoé and Arthur in
//    the house, Gilbert and Mira in the Water Office (chapter 2) — walk a small round when no scene needs them: Zoé from
//    the sink to the stove, the table, the window, the stairwell and her desk in the bedroom; Arthur from his boat to his
//    workbench and the window of his room; Gilbert from his counter to the pipes and the counter's far end; Mira from her desk to
//    the plant and the north wall. A round
//    runs only while the chapter's place for them is their usual mark (their own pose there, no scene's), the hero is in
//    the house and play is on; a talk, a conversation they are in, a cut-scene or a new place from the chapter wins at
//    once (refreshCast puts them where the chapter says; a placement that is still the mark leaves them on their way:
//    keeps()). Nothing of a round is saved: after a load they start on their mark.
// 4. WC-2, the cast's rounds (castrounds.js): the same machinery for the story's people of chapters 3–10, outdoors (the
//    street's planner, walkers.js) and in their rooms (the workshop, the observatory, the council's dais). A cast round
//    belongs to chapters and states (`ch`, `when`) and to an area; its mark is the person's usual spot (`mark`), its
//    stops are round it. It runs only with the hero in the area and within CAST_NEAR of the mark, in play, with no foe
//    near; talk, scenes and fights hold the person where they stand; the hero gone or the state moved on puts them back
//    on the mark (release), so a scene that needs them finds them there. The household rounds above are unchanged.
//
// Cost: a room's people are simulated only while the hero is in that room (elsewhere they are stepped twice a second
// with no physics and no animation: walkers.js abstract tier); a port's only near the hero and in view; the household
// rounds only while the hero is in the house (a cast round: in its area and near). tests/interior-life.mjs and
// tests/cast-rounds.mjs measure it.
import { POP } from './pop.js';
import { Walkers } from './walkers.js';
import { POPIN, inSight, live } from './popin240.js';   // (POPIN-240: back on the mark only out of sight)
import { CAST_ROUNDS, CAST_FLOORS } from './castrounds.js';
import { dampAngle, clamp, rng } from '../engine/math.js';
import { TAVERN_PLAN } from './tavern.js';
import { BAZOO_PLAN } from './bazoo.js';
import { TICKET_PLAN } from './ticket.js';
import { PHARMACY_PLAN } from './pharmacy.js';
import { NBRHOUSE_PLAN } from './nbrhouse.js';
import { NELLHOUSE_PLAN } from './nellhouse.js';
import { BAGGAGE_PLAN } from './baggage.js';
import { TERMINAL_PLAN, TERMINAL } from './terminal.js';
import { BLOOP } from './npcs179world.js';
import { ZTERMINAL_PLAN, ZTERMINAL, PORT312, PORT312_DZ } from './zterminal.js';
import { APRON } from './spaceport.js';
import { SCHOOL_ROOM, UPPER_ROOM, BENCH_SEAT, PRACTICE_ROOM } from './storylife.js';
import { CSCHOOL_PLAN } from './cschool.js';   // (CITADEL-72)
import { ROOMS161 } from './rooms161.js';
import { TICKET161, CSCHOOL161, PHARMACY161, BAZOO161 } from './rooms161c.js';   // (ROOMS-161c)
import { NBRHOUSE161, NELLHOUSE161 } from './rooms161d.js';   // (ROOMS-161d)
import { house161Rounds } from './rooms161g.js';   // (ROOMS-161g: Twinsen's house at LBA2's size)
import { C72 } from './citadel72.js';
import { VRELL612, PADRING612 } from './sweep612.js';   // (SUITE-SWEEP-612: Vrell asks at the counter off the spot Twinsen uses it from)
import { OTRBAR_ROOM, OTRHOTEL_ROOM } from './islandlife.js';
import { workSpot, workStep, storySig, standsAt } from './workhands.js';
import { DBRK } from './desertbreak.js';   // (DESERT-BREAK: the step up to a stop's work keeps the feet on the ground: stepTick)
import { HEAD613B, headSpot } from './head613.js';   // (HEAD-613 part 2: Gurt's check on the hull, GURT613B)
import { office161Rounds } from './rooms161b.js';   // (ROOMS-161b: Gilbert's and Mira's rounds on the Water Office's larger plan)

const A = (x0, z0, x1, z1) => Math.atan2(x1 - x0, z1 - z0);
// WC-4: the spaceports' state for the chapter in progress (story/index.js Story): derived, never saved
export const PORT_PHASES = ['grounded', 'flying', 'evac', 'council', 'after'];
export function portPhase(S) {
  const k = S?.cur?.key;
  if ((S?.index ?? 0) < 3) return 'grounded';
  if (k === 'evacuation') return 'evac';
  if (k === 'council') return 'council';
  if (k === 'network' || k === 'home') return 'after';
  return 'flying';
}
// a port person's `when`: the phases they are there in (a list, or one of these names); none: every phase but the
// evacuation (the rooms' own rule)
const WHEN = { grounded: ['grounded'], flying: ['flying', 'council', 'after'], always: PORT_PHASES };
export const whenPhases = (w) => (Array.isArray(w) ? w : (typeof w === 'string' && WHEN[w]) || null);
const EVAC = 2;              // (the town's state in the evacuation: walkers.js stageNow)
// the seats a person sits on, as walkers.js BENCH_RED: the seat's top over the floor, its back's front face and its front
// edge along the way the sitter faces (m, from the seat's middle)
export const SEAT = {
  chair: { seatY: 0.53, back: -0.21, front: 0.22 },          // props.js chair (its cushion's top; the back's rails at −0.19)
  barStool: { seatY: 0.82, back: -0.6, front: 0.2 },         // tavern.js stool (no back)
  lowStool: { seatY: 0.72, back: -0.6, front: 0.2 },         // ticket.js stool
  sofa: { seatY: 0.47, back: -0.17, front: 0.35 },           // tavern.js sofa (the back cushion's face)
  portBench: { seatY: 0.49, back: -0.24, front: 0.235 },     // props.js waitingBench
  termSeat: { seatY: 0.46, back: -0.21, front: 0.23 },       // terminal.js seatRow (a moulded seat: its middle, the plan's seats)
  cafeStool: { seatY: 0.75, back: -0.6, front: 0.2 },        // terminal.js café stool (no back)
};

// ------------------------------------------------------------------ the rooms
// each room: its walkable floors (its own frame; y the floor's height), and its people. A stop is walkrounds.js's
// { id, x, z, a, act, dur, seat?, pair?/mate?, carry?, stage?, gest?, spot? } in the room's frame.
// BIGGER-1 (the user 2.11, "make them bigger": every room 1.5 times the first cut, the furniture its own size; ROOMS-FULL,
// the user 3.11: Citadel's rooms 1.25 times and furnished further): every
// floor and stop is read from the room's own layout (its *_PLAN, the numbers its builder uses), so a change of the layout
// carries its people along; the keeper's first stop names the room's spot for them (`spot`: R.npcSpots), and is put on
// it as the room is built. Each stop keeps its own distance from the thing it is at (a counter's face, a shelf, a seat).
const S = (id, slot, seat, dur, o = {}) => ({ id, x: slot[0], z: slot[1], a: seat[2], act: 'stand', seat: { x: seat[0], z: seat[1], a: seat[2], spec: seat[3] }, dur, ...o });
const D = (id, x, z, a, act, dur, o = {}) => ({ id, x, z, a, act, dur, ...o });
const L = (id, x, z, tx, tz, act, dur, o = {}) => ({ id, x, z, a: A(x, z, tx, tz), act, dur, ...o });
const TEODOOR1712 = !(typeof location !== 'undefined' && /[?&]teodoor1712=old\b/.test(location.search));
const NOW = [0, 1];          // (the town's states 0 and 1: everything but the evacuation)
// a seat of the room's: [x, z, the way its sitter faces, its shape], and the place to stand by it (dx, dz from the seat)
const seatOf = (c, spec) => [c.x, c.z, c.a, spec];
const by = (c, dx, dz) => [c.x + dx, c.z + dz];
const hall = (P, y = 0) => ({ x0: -P.W / 2, x1: P.W / 2, z0: -P.D / 2, z1: P.D / 2, y });   // (a room's whole floor)

// (ROOMS-161c: the shop, the ticket office, the pharmacy and the school at LBA2's size, rooms161c.js: their plans)
const TV = TAVERN_PLAN, BA = ROOMS161 ? BAZOO161 : BAZOO_PLAN, TK = ROOMS161 ? TICKET161 : TICKET_PLAN, PH = ROOMS161 ? PHARMACY161 : PHARMACY_PLAN, NB = ROOMS161 ? NBRHOUSE161 : NBRHOUSE_PLAN, NL = ROOMS161 ? NELLHOUSE161 : NELLHOUSE_PLAN, BG = BAGGAGE_PLAN;
// the tavern: the tables (TV.tables) with their chairs (TV.chairs: in front, behind, left, right of each)
const tvChair = (t, c) => ({ x: TV.tables[t][0] + TV.chairs[c][0], z: TV.tables[t][1] + TV.chairs[c][1], a: TV.chairs[c][2] });
const tvStool = TV.stools.reduce((b, s) => (Math.abs(s.z - TV.luc.z) < Math.abs(b.z - TV.luc.z) ? s : b));   // (the bar stool across from Luc)
const tvSanna = { x: TV.tables[0][0], z: TV.tables[0][1] }, tvJuke = TV.juke, tvSofa = TV.sofa;
// the shop: before a display table (its middle, d from it into the room), facing it: [x, z, a]
const bzAt = (k, d) => { const [x, z, ry] = BA.tables[k], ux = Math.sin(ry), uz = Math.cos(ry); return [x + ux * d, z + uz * d, Math.atan2(-ux, -uz)]; };
// the baggage claim's crates by the office's right wall: their middle
const bgCrates = { x: BG.crates[0].x, z: (BG.crates[0].z + BG.crates[1].z) / 2 };

// SPACEPORT-1: the two terminals (terminal.js, zterminal.js: TERMINAL_PLAN, ZTERMINAL_PLAN). A counter's keeper stays on
// its raised platform (its own floor: the step up to it is no floor of the planner's, so nobody else wanders up there);
// travellers sit on the first row of seats (the second row faces its back, closed at both ends by the planters), ask at
// the counter from the floor below its step and keep clear of the counter's and the board's spots where Twinsen stands
// (the travel menu, the departures), the door's and the gate's way.
const TM = TERMINAL_PLAN, ZT = ZTERMINAL_PLAN;
const deck = (x0, x1, z0, z1, y) => ({ x0: x0 + 0.02, x1: x1 - 0.02, z0: z0 + 0.02, z1: z1 - 0.02, y });   // (a raised floor's top)
const tmSeat = (i) => TM.seats[i];   // (row 1's seats: the first ROWN)
// at the ticket counter from the floor below its step (dx along it from its middle), facing the clerk's side
const ask = (id, dx, dur, o = {}) => L(id, TM.CX + dx, TM.PZ1 + 1.05, TM.CX + dx, TM.CZ, 'stand', dur, o);
// the place to stand beside a chair (s: which side, d from its middle), to sit down from
const beside = (c, s, d = 0.65) => [c.x + s * d * Math.cos(c.a), c.z - s * d * Math.sin(c.a)];
// WC-4, the evacuation's queue in Citadel's terminal (its frame): the guard with the project's list at the gate's right a
// step into the hall (SPACEPORT-3: the gate is in the back wall now, at its left end; the way to it down the hall's left
// side stays 2.4 m wide past the queue); the queue from him toward the front, a metre apart (clear of the board's reading
// spot and of the café's chairs); the one turned away by the gate's inner pillar, toward the café
const TQ = (() => {
  const GX = TM.GATEX, BZ = TM.BZ;
  const list = { x: GX + 1.5, z: BZ + 1.5 };
  const q = [{ x: GX + 1.0, z: BZ + 2.5 }, { x: GX + 0.8, z: BZ + 3.5 }, { x: GX + 0.9, z: BZ + 4.5 }];
  const refused = { x: GX + 2.4, z: BZ + 0.85 };
  // (a place in the queue, facing the one in front: the first faces the guard)
  const stop = (id, k, dur, o = {}) => { const a = k ? q[k - 1] : list; return L(id, q[k].x, q[k].z, a.x, a.z, 'stand', dur, { stage: EVAC, ...o }); };
  return { list, q, refused, stop };
})();
export const TERMINAL_QUEUE = { list: TQ.list, q: TQ.q, refused: TQ.refused };

export const ROOMS = {
  tavern: {
    floors: [hall(TV)],
    people: [
      { id: 'luc', char: 'lharMan', tint: '#e6e2da', color: '#e8b070', speed: 0.9, start: 0, stays: true, stops: [
        D('luc_bar', TV.luc.x, TV.luc.z, TV.luc.a, 'browse', [14, 22], { spot: 'luc' }),          // (his spot: polishing a glass behind the bar)
        D('luc_tap', TV.luc.x, TV.tap.z, Math.PI / 2, 'reach', [6, 9], { stage: NOW }),            // (the tap barrel on the bar)
        L('luc_serve', tvSanna.x + 1.05, tvSanna.z - 0.9, tvSanna.x, tvSanna.z, 'put', [5, 7], { stage: NOW }),   // (Sanna's table, from its free corner)
        D('luc_shelf', TV.luc.x, TV.luc.z + 0.9, -Math.PI / 2, 'reachHigh', [6, 9], { stage: 2, carry: 'crate' }),   // (the evacuation: the good bottles boxed)
        D('luc_stack', TV.BARX + 1.5, TV.BZ1 - 0.5, 0, 'put', [5, 7], { stage: 2, carry: null }),   // (stacked by the bar's end, off the way in from the door)
      ] },
      { id: 'hobb', char: 'hesk_g', tint: '#d6e2f0', color: '#a8c8e8', speed: 0.95, start: 0, stops: [
        S('hobb_stool', by(tvStool, 0.65, 0), [tvStool.x, tvStool.z, -Math.PI / 2, SEAT.barStool], [40, 60]),
        S('hobb_table', by(tvChair(1, 2), -0.7, -0.65), seatOf(tvChair(1, 2), SEAT.chair), [25, 35]),   // (the table by the front wall)
      ] },
      { id: 'sanna', char: 'councilB', tint: '#dcefe6', color: '#90d0b0', speed: 1.05, start: 0, stops: [
        S('sanna_table', by(tvChair(0, 2), -0.5, -0.65), seatOf(tvChair(0, 2), SEAT.chair), [30, 45]),
        S('sanna_stool', by(TV.lone, 0.7, -0.2), [TV.lone.x, TV.lone.z, 0, SEAT.barStool], [20, 30]),
      ] },
      { id: 'fenn', char: 'weaver', tint: '#f2e8d6', color: '#d8c0a0', speed: 0.75, start: 0, stops: [
        S('fenn_sofa', by(tvSofa, 0.3, 0.78), [tvSofa.x, tvSofa.z, 0, SEAT.sofa], [40, 60]),
        // (Fenn and Kip meet before the sofa, off the ways from the door to the stair and the cellar's arched door)
        L('fenn_chat', tvSofa.x - 0.6, tvSofa.z + 1.6, tvSofa.x + 0.4, tvSofa.z + 1.6, 'stand', [22, 30], { pair: 'juke', mate: 'kip' }),
      ] },
      { id: 'kip', char: 'archivist', tint: '#fff2de', color: '#f0c070', speed: 1.15, start: 0, stops: [
        D('kip_juke', tvJuke.x, tvJuke.z + 0.85, Math.PI, 'reach', [8, 12]),                      // (choosing a tune at its glowing front)
        L('kip_chat', tvSofa.x + 0.4, tvSofa.z + 1.6, tvSofa.x - 0.6, tvSofa.z + 1.6, 'stand', [22, 30], { pair: 'juke', mate: 'fenn' }),
        S('kip_table', by(tvChair(2, 0), -0.9, -0.25), seatOf(tvChair(2, 0), SEAT.chair), [25, 35]),
      ] },
      // NPCS-179: Old Tim, LBA2's waiter at Luc's, fifty years at these tables (our Tim, the Quetch boy, is named after
      // him: story/npcs179.js): a table's free corner, the far table, a wait at the bar's end; his tray and bow tie.
      // Not in the evacuation (the room keeps Luc only)
      { id: 'oldtim', char: 'lharElder', colors: { tunic: '#f2eee4', tunicTrim: '#1e1e26', belt: '#1e1e26' }, kit: ['tray', 'bowTie'], tint: '#ffffff', color: '#e8e0c8', speed: 0.7, start: 0, stops: [
        L('otim_t3', TV.tables[3][0] - 1.05, TV.tables[3][1] - 0.9, TV.tables[3][0], TV.tables[3][1], 'put', [5, 8], { stage: NOW }),
        L('otim_t2', TV.tables[2][0] + 1.05, TV.tables[2][1] + 0.9, TV.tables[2][0], TV.tables[2][1], 'put', [5, 8], { stage: NOW }),
        D('otim_bar', TV.BARX + 1.35, TV.BZ1 + 0.65, -Math.PI / 2, 'stand', [12, 18], { stage: NOW, gest: ['sigh'] }),
      ] },
    ],
  },
  bazoo: {
    floors: [hall(BA)],
    people: [
      { id: 'mrbazoo', char: 'councilC', tint: '#f2eadc', color: '#e0c080', speed: 0.8, start: 0, stays: true, stops: [
        D('baz_till', BA.till.x, BA.till.z, BA.till.a, 'browse', [14, 20], { spot: 'bazoo' }),   // (his spot, at the till)
        D('baz_back', ...bzAt('fruit', 1.0), 'reach', [6, 9], { stage: NOW }),                   // (the fruit and the candle on the back table)
        D('baz_goods', ...bzAt('zeelich', 0.95), 'put', [5, 7], { stage: NOW, gest: ['nod'] }),   // (the Zeelich goods)
        D('baz_pack', ...bzAt('zeelich', 0.95), 'put', [5, 7], { stage: 2, carry: 'crate' }),
        D('baz_crates', ...bzAt('corner', 1.05), 'put', [5, 7], { stage: 2, carry: null }),     // (boxed, by the back corner's table)
      ] },
      { id: 'pell', char: 'lharWoman_b', tint: '#e6eeff', color: '#a8b8f0', speed: 0.9, start: 0, stops: [
        D('pell_counter', BA.CX - 0.7, BA.front + 0.58, Math.PI, 'browse', [10, 14]),            // (at the counter's front, by the till)
        D('pell_rabbit', ...bzAt('rabbit', 1.0), 'browse', [8, 12], { gest: ['shrug'] }),
        D('pell_corner', ...bzAt('corner', 1.05), 'browse', [6, 9]),
        D('pell_jars', ...bzAt('bowl', 0.95), 'browse', [8, 12]),
      ] },
      // NPCS-179: Miss Bloop, LBA2's museum keeper, in the corner she rents of the museum's old building (npcs179world.js
      // BLOOP: her case, the tunic, the bust): her case, a word with Mr Bazoo over the counter's end.
      // Not in the evacuation (the room keeps Mr Bazoo only)
      { id: 'missbloop', char: 'yorna', colors: { tunic: '#9a6ab8', tunicTrim: '#f2d8a0', belt: '#5a3a6a' }, kit: ['halfMoons', 'rosette'], tint: '#ffffff', color: '#c8a0e0', speed: 0.75, start: 0, stops: [
        // (standing, not a work act: a work step carried her into the case's plinth; nothing at the bust, which is by the door)
        L('bloop_case', BLOOP.case.x + 0.1, BLOOP.case.z - 0.95, BLOOP.case.x, BLOOP.case.z, 'stand', [16, 24], { stage: NOW, gest: ['nod'] }),
        D('bloop_bazoo', BA.CX - BA.CW / 2 - 0.55, BA.CZ - 0.2, Math.PI / 2, 'stand', [8, 12], { stage: NOW, gest: ['nod'] }),
      ] },
    ],
  },
  ticket: {
    floors: [hall(TK)],
    people: [
      { id: 'ines', char: 'tarra', tint: '#e6f2ee', color: '#a0d0c8', speed: 0.85, start: 0, stops: [
        // (the staff's side is a narrow lane between the counter and the two stools: she keeps to it)
        D('ines_till', TK.clerk.x, TK.clerk.z, TK.clerk.a, 'browse', [14, 20], { spot: 'clerk' }),   // (her spot, at the till)
        // (a ticket stamped and set out on the counter, beside the till: the lane past the stool toward the pile of tickets
        //  is narrower than the room's planner walks)
        D('ines_tickets', TK.clerk.x - 0.5, TK.clerk.z, 0, 'put', [5, 8], { gest: ['nod'] }),
      ] },
      { id: 'rollo', char: 'desertTrader', tint: '#f2e2d2', color: '#d8b090', speed: 0.85, start: 0, stops: [
        S('rollo_chair', by(TK.frontChairs[1], 0, -0.75), seatOf(TK.frontChairs[1], SEAT.chair), [40, 60], { carry: 'case' }),
        D('rollo_ask', TK.till.x + 0.5, TK.CZ + TK.CHD + 0.43, Math.PI, 'browse', [6, 9]),          // (across the counter from Ines)
        D('rollo_board', TK.LX + 1.3, TK.board.z - 0.3, -Math.PI / 2, 'stand', [6, 9], { gest: ['sigh'] }),   // (the timetable by the door)
      ] },
    ],
  },
  pharmacy: {
    floors: [hall(PH)],
    people: [
      { id: 'pharmacist', char: 'ilka', tint: '#e6f6f2', color: '#a0e0d0', speed: 0.75, start: 0, stops: [
        D('ph_counter', PH.spot.x, PH.spot.z, PH.spot.a, 'browse', [14, 20], { spot: 'pharmacist' }),   // (the spot: mixing at the counter)
        D('ph_honey', PH.honeyShelves[0], PH.backZ + 0.6, Math.PI, 'reachHigh', [6, 9]),        // (the Mosquibees' honey jars)
        D('ph_jars', PH.wallX + 0.7, PH.wallShelves[1], -Math.PI / 2, 'reach', [6, 9], { gest: ['nod'] }),   // (the left wall's jars)
      ] },
    ],
  },
  nbrhouse: {
    floors: [hall(NB)],
    people: [
      { id: 'hedda', char: 'farmerB', tint: '#fff2e4', color: '#f0b8a0', speed: 0.9, start: 0, stops: [
        D('hedda_stove', NB.spot.x, NB.spot.z, NB.spot.a, 'browse', [12, 18], { spot: 'neighbour' }),   // (the spot, at the stove with the kettle)
        D('hedda_tap', NB.basin.x - 0.6, NB.basin.z, Math.PI / 2, 'touchWater', [5, 8], { gest: ['shrug'] }),
        S('hedda_table', by(NB.chairs[0], -0.15, 0.9), seatOf(NB.chairs[0], SEAT.chair), [16, 24]),
        S('hedda_desk', by(NB.deskChair, -0.9, 0.25), seatOf(NB.deskChair, SEAT.chair), [14, 20]),
      ] },
    ],
  },
  nellhouse: {
    floors: [hall(NL)],
    people: [
      { id: 'wim', char: 'farmerA_b', tint: '#e6f0de', color: '#b8d890', speed: 1.0, start: 0, stops: [
        // (the spot is Nell's, before her workbench: Wim works there facing the bench)
        L('wim_bench', NL.spot.x, NL.spot.z, NL.bench.x, NL.bench.z, 'browse', [16, 24], { spot: 'nell' }),   // (the Esmer engine on the bench)
        L('wim_parts', NL.parts.x - 0.1, NL.parts.z - 0.75, NL.parts.x, NL.parts.z, 'put', [5, 7], { carry: 'crate' }),   // (the crate of spare parts)
        S('wim_table', by(NL.chairs[0], -0.1, 0.9), seatOf(NL.chairs[0], SEAT.chair), [14, 20], { carry: null }),
      ] },
    ],
  },
  baggage: {
    // (the upper level, BG.UY up, from the back wall to its edge; the front hall below it)
    floors: [{ ...hall(BG, BG.UY), z1: BG.UZ1 - 0.05 }, { ...hall(BG), z0: BG.UZ1 + 0.05 }],
    people: [
      { id: 'osk', char: 'dallan', tint: '#f0eee0', color: '#c8c090', speed: 0.9, start: 0, stays: true, stops: [   // (WAVE7 H-17: he stays in the evacuation, signing for held goods: story/wave7.js)
        D('osk_table', BG.spot.x, BG.spot.z, BG.spot.a, 'browse', [14, 20], { spot: 'clerk' }),   // (the spot: papers at the office table)
        D('osk_belt', BG.belt.x + 0.2, BG.belt.z + BG.belt.hd + 0.6, Math.PI, 'reach', [6, 9], { carry: 'crate' }),   // (a parcel off the belt)
        D('osk_crates', bgCrates.x - 0.8, bgCrates.z, Math.PI / 2, 'put', [5, 7], { carry: null }),
      ] },
    ],
  },
  // Citadel Spaceport's terminal (chapters 1–3 grounded, from chapter 4 flying). Ama sells the tickets (or does not);
  // Tavi keeps the café; the port guard keeps the gate while it is shut; Mrs Lomba waits it out, then Old Ressa and Ollo
  // wait for their flight. WC-4, the evacuation (chapter 8): the queue for the project's ships from the gate into the
  // hall (TQ), the guard at its head with the project's list; Mrs Lomba, Rollo and Mrs Pell in it with their luggage
  // (on the list), Old Ressa between her seat and the café, Ollo turned away at the list; Ama and Tavi at work. Chapter
  // 10 and the epilogue: Mrs Lomba home again, the travellers as usual.
  terminal: {
    floors: [deck(TM.PX0, TM.PX1, TM.BZ + 0.3, TM.PZ1, TM.PH), hall(TM)],
    people: [
      { id: 'ama', char: 'councilB', tint: '#e4ecff', color: '#a0b8f0', speed: 0.85, start: 0, when: 'always', stops: [
        D('ama_till', TM.clerk.x, TM.clerk.z, TM.clerk.a, 'browse', [14, 22], { spot: 'clerk' }),   // (her spot, at the till)
        D('ama_print', TM.printer.x, TM.clerk.z, 0, 'put', [5, 8], { gest: ['nod'] }),               // (the ticket printer)
        D('ama_forms', TM.cabinet.x, TM.cabinet.z + TM.cabinet.d / 2 + 0.5, Math.PI, 'reach', [6, 9]),   // (the cabinet of forms)
      ] },
      { id: 'tavi', char: 'farmerB_b', tint: '#fff0e0', color: '#e8a878', speed: 0.85, start: 0, when: 'always', stops: [
        D('tavi_counter', TM.cafe.x, TM.cafe.z, TM.cafe.a, 'browse', [14, 20], { spot: 'cafe' }),     // (behind the café's counter)
        D('tavi_machine', TM.machine.x, TM.cafe.z, 0, 'reach', [6, 9], { gest: ['nod'] }),           // (the coffee machine)
        D('tavi_shelf', TM.shelf.x + 0.35, TM.cafe.z, Math.PI, 'reachHigh', [5, 8]),                // (the shelf of bottles behind)
      ] },
      { id: 'bern', char: 'archivist', tint: '#d4dcee', color: '#90a8d0', speed: 0.85, start: 0, when: ['grounded', 'evac'], stops: [
        D('bern_gate', TM.guard.x, TM.guard.z, TM.guard.a, 'stand', [20, 30], { spot: 'guard', stage: NOW }),   // (by the shut gate)
        L('bern_notice', TM.notice.x + 1.3, TM.notice.z, TM.notice.x, TM.notice.z, 'stand', [8, 12], { gest: ['nod'], stage: NOW }),   // (the GROUNDED notice: "read it")
        // (WC-4, the evacuation: at the queue's head with the project's list, reading it, then calling the next name)
        L('bern_list', TQ.list.x, TQ.list.z, TQ.q[0].x, TQ.q[0].z, 'browse', [16, 24], { stage: EVAC }),
        L('bern_call', TQ.list.x, TQ.list.z, TQ.q[0].x, TQ.q[0].z, 'stand', [6, 9], { gest: ['nod'], stage: EVAC }),
      ] },
      { id: 'lomba', char: 'weaver', tint: '#fff0e6', color: '#e8b0c0', speed: 0.8, start: 0, when: ['grounded', 'evac', 'after'], stops: [
        S('lomba_seat', by(tmSeat(1), -0.75, 0), seatOf(tmSeat(1), SEAT.termSeat), [30, 45], { carry: 'case' }),
        ask('lomba_ask', 1.3, [8, 12], { gest: ['shrug', 'sigh'], stage: NOW }),                      // (at the counter, again)
        // (from the chair's wall side: its other side is half a metre from Old Ressa's place by the seats, where she stands
        //  — she does not sit —, and Mrs Lomba stepping round her walked into the chair)
        S('lomba_cafe', beside(TM.chairs[0], 1), seatOf(TM.chairs[0], SEAT.chair), [20, 30], { stage: NOW }),
        TQ.stop('lomba_queue', 0, [20, 30], { gest: ['nod'] }),                                         // (the evacuation: first in the queue, on the list)
      ] },
      { id: 'ressa', char: 'tarra', tint: '#f0e8ff', color: '#c8a8e8', speed: 0.7, start: 0, when: ['flying', 'council', 'after', 'evac'], stops: [
        S('ressa_seat', by(tmSeat(0), -0.75, 0), seatOf(tmSeat(0), SEAT.termSeat), [40, 60]),
        S('ressa_cafe', beside(TM.chairs[1], -1), seatOf(TM.chairs[1], SEAT.chair), [30, 45]),
      ] },
      { id: 'ollo', char: 'lharMan_b', tint: '#f4ecdc', color: '#d8c090', speed: 1.0, start: 0, when: ['flying', 'council', 'after', 'evac'], stops: [
        S('ollo_seat', by(tmSeat(3), -0.75, 0), seatOf(tmSeat(3), SEAT.termSeat), [30, 45], { stage: NOW }),
        ask('ollo_ticket', 1.3, [6, 9], { stage: NOW }),                                               // (his ticket)
        S('ollo_coffee', by(TM.stools[2], 0, 0.7), [TM.stools[2].x, TM.stools[2].z, Math.PI, SEAT.cafeStool], [20, 30]),
        // (the evacuation: not on the list; at the guard's elbow again, then back to his coffee)
        L('ollo_list', TQ.refused.x, TQ.refused.z, TQ.list.x, TQ.list.z, 'stand', [8, 12], { gest: ['shrug', 'sigh'], stage: EVAC }),
      ] },
      // WC-4, the evacuation only: two of the town's people whose rooms the evacuation empties (the ticket office's Rollo,
      // Mr Bazoo's customer Mrs Pell: story/interiors.js hides them there) wait in the queue with their luggage: the same
      // people (`as`: their names, text/interiors.js n_rollo_q, and their voices, voice.js ALIAS) with lines of their own
      // here (`lines`)
      { id: 'rollo_q', as: 'rollo', lines: 'rollo_q', char: 'desertTrader', tint: '#f2e2d2', color: '#d8b090', speed: 0.85, start: 0, when: ['evac'], stops: [
        TQ.stop('rq_queue', 1, [25, 35], { gest: ['sigh'], carry: 'case' }),
        S('rq_seat', by(tmSeat(4), -0.75, 0), seatOf(tmSeat(4), SEAT.termSeat), [20, 30], { carry: 'case', stage: EVAC }),
      ] },
      { id: 'pell_q', as: 'pell', lines: 'pell_q', char: 'lharWoman_b', tint: '#e6eeff', color: '#a8b8f0', speed: 0.9, start: 1, when: ['evac'], stops: [
        TQ.stop('pq_queue', 2, [20, 30], { gest: ['shrug'], carry: 'basket' }),
        S('pq_seat', by(tmSeat(2), -0.75, 0), seatOf(tmSeat(2), SEAT.termSeat), [20, 30], { carry: 'basket', stage: EVAC }),
      ] },
      // NPCS-179: Ferdi, the boy who wanted to be a spaceman (LBA2's class, taken by the Esmers' ship), the spaceship's
      // second pilot: grounded with the rest in chapters 1–3, flying from chapter 4. A seat in the back row, a coffee at the
      // café's end, a word at the ticket counter
      { id: 'ferdi', char: 'farmerC_b', colors: { tunic: '#3a5a8a', tunicTrim: '#d8b04a', belt: '#3a2a1a', pants: '#2a3048' }, kit: ['pilotCap', 'pilotScarf'], tint: '#ffffff', color: '#a8c0e8', speed: 0.95, start: 0, when: 'always', stops: [
        S('ferdi_seat', by(tmSeat(7), -0.75, 0), seatOf(tmSeat(7), SEAT.termSeat), [30, 45]),
        D('ferdi_coffee', TM.KX + 1.75, TM.KZ + 0.75, -Math.PI / 2, 'browse', [8, 12]),
        ask('ferdi_ask', -1.2, [6, 9], { stage: NOW, gest: ['shrug'] }),
      ] },
      // P184 (the pilot tester: some Zeelichians at Citadel Spaceport too): Vrell, an Esmer traveller (stuck on Twinsun
      // while the flights are grounded; going home and back once they fly); Maun, an Esmer of the ship's crew, while they
      // fly. Esmers stand (walkers.js canSit). Not in the evacuation (the project's ships carry Twinsunians)
      { id: 'zp_vrell', char: 'nara_b', colors: { tunic: '#3a8a7a', tunicTrim: '#f2d8a0', belt: '#f2d8a0' }, tint: '#ffffff', color: '#a0e0d0', speed: 0.8, start: 0, when: ['grounded', 'flying', 'after'], stops: [
        L('vrell_wall', TM.LX + 2.8, 3.4, TM.LX, 3.4, 'stand', [20, 30], { carry: 'case', gest: ['sigh'] }),
        // (SUITE-SWEEP-612, ?vrell612=old: at 0.2 she stood on the spot Twinsen buys his ticket from (tests/interior-life.mjs:
        //  no stop on the counter's spot); the platform's west end of the counter, 1.1 m past Ferdi's)
        ask('vrell_ask', VRELL612 ? -2.3 : 0.2, [6, 9], { stage: NOW }),
        L('vrell_trolley', TM.trolley.x + 0.8, TM.trolley.z + 0.9, TM.trolley.x, TM.trolley.z, 'put', [5, 8], { carry: null }),
      ] },
      { id: 'zp_maun', char: 'oku_b', colors: { tunic: '#e8e4f2', tunicTrim: '#4a6ab0', belt: '#4a6ab0' }, tint: '#ffffff', color: '#c0c8f0', speed: 0.85, start: 0, when: 'flying', stops: [
        L('maun_desk', TM.PX0 - 0.6, TM.PZ1 + 0.5, TM.PX0 + 1, TM.PZ1 + 0.5, 'stand', [10, 14], { gest: ['nod'] }),   // (by the ticket platform's west end, off the luggage scale and the counter's asking line)
        L('maun_seats', 0.1, 1.9, -1.2, 1.9, 'stand', [10, 16]),
      ] },
    ],
  },
  // Zeelich Spaceport's terminal: Velo at the departures counter, Pask the porter taking cases down from the arrivals
  // deck to the gate (the travellers wait outside on the deck: ZEELICH_PORT). Both in every chapter (WC-4: the
  // evacuation's quieter terminal is the two of them); chapter 9 adds two of the council's guards (below)
  zterminal: {
    floors: [deck(ZT.PX0, ZT.PX1, ZT.BZ + 0.3, ZT.PZ1, ZT.PH), deck(ZT.AX0, ZT.AX1, ZT.BZ + 0.3, ZT.AZ1, ZT.AH), hall(ZT)],
    people: [
      { id: 'velo', char: 'councilChair', tint: '#f2ecff', color: '#c0a8f0', speed: 0.8, start: 0, when: 'always', stops: [
        D('velo_till', ZT.clerk.x, ZT.clerk.z, ZT.clerk.a, 'browse', [14, 20], { spot: 'clerk' }),
        D('velo_print', ZT.printer.x, ZT.clerk.z, 0, 'put', [5, 8], { gest: ['nod'] }),
      ] },
      { id: 'pask', char: 'oku_b', tint: '#f6f0e6', color: '#d8c0a0', speed: 0.85, start: 0, when: 'always', stops: [
        D('pask_wait', ZT.porter.x, ZT.porter.z, ZT.porter.a, 'stand', [10, 16], { spot: 'porter' }),   // (at the arrivals stair's foot)
        D('pask_case', ZT.porter.x + 1.4, ZT.AZ1 + 0.6, Math.PI, 'reach', [4, 6], { carry: 'case' }),   // (a case off the arrivals deck's lip)
        L('pask_gate', ZT.GATEX + 0.95, ZT.BZ + 2.0, ZT.GATEX, ZT.BZ, 'put', [5, 7], { carry: null }),   // (set by the gate for the next ship; P83: the gate in the back wall)
      ] },
      // WC-4, chapter 9: the council's guards. One by the gate, where every departure is checked (on post, a step toward
      // the gate now and then); one between the door and the hall, watching who comes in. Clear of the gate's and the
      // door's ways, the counter's and the board's spots and Pask's round
      { id: 'zt_guard', char: 'keeper_b', tint: '#dde2ff', color: '#98a0e8', speed: 0.6, start: 0, when: ['council'], stops: [
        D('ztg_post', ZT.guard.x, ZT.guard.z, ZT.guard.a, 'stand', [30, 45], { spot: 'guard' }),
        D('ztg_look', ZT.LX + 0.9, ZT.BZ + 4.7, Math.PI / 2, 'stand', [8, 12], { gest: ['nod'] }),   // (a look down the hall: clear of Pask's cases and the gate's way)
      ] },
      { id: 'zt_guard2', char: 'keeper_b', tint: '#e6e0ff', color: '#a8a0e8', speed: 0.65, start: 1, when: ['council'], stops: [
        L('ztg2_door', ZT.DOORX - 1.5, ZT.D / 2 - 1.7, ZT.DOORX, ZT.D / 2, 'stand', [20, 30]),   // (P83: the door in the near wall)
        L('ztg2_hall', 0.2, 0.6, ZT.CX, ZT.CZ, 'stand', [12, 18], { gest: ['sigh'] }),
      ] },
    ],
  },
  // CITADEL-72 (?citadel72=new): Citadel's school, rebuilt (cschool.js CSCHOOL_PLAN). LBA2's teacher at her desk, the
  // board, among the desks and at the window counting ships; four pupils on the benches (one each, sat from the bench's
  // aisle end), each up now and then: the board, the globe, the ball basket, the drawings. Not in the evacuation
  ...(C72 ? { cschool: (() => {
    const SP = ROOMS161 ? CSCHOOL161 : CSCHOOL_PLAN, bz = (r, dz) => SP.rows[r] + dz;
    // a pupil on the bench of column c, row r, at dz along it, sat from the end at side (−1 / +1): the bench faces the board
    const pupil = (id, c, r, dz, side, dur) => ({ id, x: SP.bx(c), z: SP.rows[r] + side * 1.05, a: -Math.PI / 2, act: 'stand', seat: { x: SP.bx(c), z: bz(r, dz), a: -Math.PI / 2, spec: BENCH_SEAT }, dur, stage: NOW });
    return {
      floors: [hall(SP)],
      people: [
        { id: 'cs_teacher', char: 'mira', colors: { tunic: '#b8603a', tunicTrim: '#7a3a22', belt: '#4a2a1a', pants: '#5a4a6a' }, kit: ['notebook'], tint: '#ffffff', color: '#e8b090', speed: 0.8, start: 0, stops: [
          D('cst_desk', SP.spot.x, SP.spot.z, SP.spot.a, 'stand', [14, 20], { spot: 'teacher', stage: NOW, gest: ['nod'] }),
          D('cst_board', SP.LX + 0.7, SP.board.z - 0.7, -Math.PI / 2, 'reach', [8, 12], { stage: NOW }),          // (writing on the board)
          D('cst_aisle', (SP.bx(0) + SP.cols[1]) / 2, SP.rows[1] + 0.2, -Math.PI / 2, 'stand', [8, 12], { stage: NOW, gest: ['nod'] }),   // (between the desks, over Teo's slate)
          D('cst_window', SP.windows[0], SP.BZ + 0.55, Math.PI, 'stand', [6, 9], { stage: NOW, gest: ['sigh'] }),   // (counting the ships)
        ] },
        { id: 'cs_pim', char: 'tim', colors: { tunic: '#3a8a5a', tunicTrim: '#2a5a3a' }, tint: '#ffffff', color: '#a8e0a0', speed: 1.1, start: 0, stops: [
          pupil('csp_bench', 0, 0, 0.35, 1, [30, 45]),
          D('csp_board', SP.LX + 0.75, SP.desk.z + 1.15, -Math.PI / 2, 'reach', [6, 9], { stage: NOW }),
        ] },
        { id: 'cs_rosa', char: 'lulu', colors: { tunic: '#e8a030', tunicTrim: '#a8701a' }, tint: '#ffffff', color: '#f0c080', speed: 1.05, start: 0, stops: [
          pupil('csr_bench', 1, 0, -0.35, -1, [30, 45]),
          L('csr_globe', SP.globe.x, SP.globe.z + 0.75, SP.globe.x, SP.globe.z, 'stand', [6, 9], { stage: NOW }),
        ] },
        { id: 'cs_teo', char: 'desertkid', colors: { tunic: '#3a5a9a', tunicTrim: '#2a3a6a' }, tint: '#ffffff', color: '#a0b8f0', speed: 1.15, start: 0, stops: [
          pupil('cst_bench', 0, 1, 0.35, 1, [30, 45]),
          // (TEODOOR-1712: in the rebuilt school the ball basket is 2.5 m from the door: standing on its west side he was in
          //  the door's way and a step towards him took Twinsen out of the room; he plays on its north side, the desks' side;
          //  ?teodoor1712=old)
          (ROOMS161 && TEODOOR1712 ? L('cst_balls', SP.balls.x - 0.2, SP.balls.z - 0.8, SP.balls.x, SP.balls.z, 'reach', [5, 8], { stage: NOW }) : L('cst_balls', SP.balls.x - 0.8, SP.balls.z, SP.balls.x, SP.balls.z, 'reach', [5, 8], { stage: NOW })),
        ] },
        { id: 'cs_mina', char: 'desertkid_b', colors: { tunic: '#8a4ab0', tunicTrim: '#5a2a7a' }, tint: '#ffffff', color: '#d0a8f0', speed: 1.0, start: 0, stops: [
          pupil('csm_bench', 1, 1, -0.35, -1, [30, 45]),
          L('csm_drawings', SP.drawings.x, SP.BZ + 0.7, SP.drawings.x, SP.BZ, 'stand', [6, 9], { stage: NOW, gest: ['nod'] }),
        ] },
      ],
    };
  })() } : {}),
  // WC-3 (storylife.js): the School of Magic's classroom (from chapter 4) and the council's antechamber (chapter 9)
  school: SCHOOL_ROOM,
  ...(PRACTICE_ROOM.people.length ? { schoolpractice: PRACTICE_ROOM } : {}),   // (DESERT-POLISH-4: the practice room's pupil; ?desertpolish4=old: nobody)
  upper: UPPER_ROOM,
  otrbar: OTRBAR_ROOM,     // (PEOPLE-1: Otringal's bar and hotel lobby, islandlife.js)
  otrhotel: OTRHOTEL_ROOM,
};

// ------------------------------------------------------------------ the spaceports (outdoors)
// Citadel's: world coordinates (spaceport.js: the deck x −14…14, z 26…54, airside; SPACEPORT-2: the terminal stands on
// its west end, x −14…−7, z 34…46, its gate at (−7, 40); the walkway z 38.25…41.75 from the gate to the pad; the pad at
// (4.5, 41), its ring 5 m; the bench at (−4, 34.9) facing the pad; the fountain on the terminal's wall north of the gate,
// the Zeelich map at (−5.6, 44.2) south of it). The bridge and the kiosk are landside: none of these people go there.
// `when`: 'grounded' (chapters 1–3, before passenger flights run) or 'flying' (from chapter 4).
const CB = [-4.0], CBZ = 34.9;   // (the bench's middle: spaceport.js; SPACEPORT-2: one bench, by the gate)
const PAD = { x: 4.5, z: 41 };   // (the pad's middle: spaceport.js)
const SB = (id, bx, side, dur, o = {}) => S(id, [bx + side * 0.45, CBZ + 0.95], [bx + side * 0.45, CBZ, 0, SEAT.portBench], dur, o);
const MAP = { x: -5.6, z: 44.2 };   // (the Zeelich map's stand: read from its walkway side)
// SPACEPORT-3 (the user, 17.11: "the spaceship pad part is very empty and sad"): the apron's crew, each at a job with
// their hands on its things (spaceport.js APRON): Gurt loads the cargo (the stack on the cargo side → the loading pallet
// by the ship's north side → the hold's side of the hull), Rhun the technician walks the ship's checks with the
// checklist on the tool trolley (every chapter: grounded ships get checked too), Pema the fueller works the fuel cart,
// the hose's coupling at the ship's port and the hose on the deck (while ships fly: the hose is run out then); two
// travellers wait at the boarding line's rope by the walkway (while ships fly). In the grounded chapters the apron has
// Gurt and Rhun at work and Dov on his bench (chapter 2: and Doran at the fuel cart, story/chapter1.js)
const AP = APRON, front = (o, d) => ({ x: o.x + Math.sin(o.ry) * d, z: o.z + Math.cos(o.ry) * d, a: o.ry + Math.PI });   // (before a thing built facing +z, facing it)
const TOOLS = front(AP.tools, 0.78), PALLET = { x: AP.pallet.x, z: AP.pallet.z + 1.15 }, HOSE = { x: 0.81, z: 42.53 };
// (HEAD-613 part 2, row 323: at the hold's side of the hull (APRON.checks[2], 3.85 m from the ship's middle, square to it)
//  Gurt's trunk and ears were in the hull's rim, 3.55 m out at his head's height, whatever his lean. His check there is
//  0.6 m further out (4.45 m) and turned 0.4 rad, the hull at his right hand's reach on his left: the trunk and the
//  ears clear of the rim, the hand on it. `?head613b=old`: as before)
const GURT613B = HEAD613B ? { x: PAD.x + Math.sin(2.3) * 4.45, z: PAD.z + Math.cos(2.3) * 4.45, a: 2.3 + Math.PI + 0.4 } : AP.checks[2];
const CITADEL_PORT = [
  { id: 'gurt', char: 'hesk_g', tint: '#dfe6fb', color: '#e0a060', speed: 0.9, start: 1, when: 'always', stops: [
    L('gurt_crates', 9.0, 30.4, 10.45, 28.75, 'put', [5, 8], { carry: 'crate' }),          // (a crate off the cargo side's stack)
    L('gurt_pallet', PALLET.x, PALLET.z, AP.pallet.x, AP.pallet.z, 'put', [5, 7], { carry: null }),   // (set on the loading pallet)
    D('gurt_ship', GURT613B.x, GURT613B.z, GURT613B.a, 'reach', [6, 9]),        // (the hold's side of the hull)
    L('gurt_trolley', 9.6, 35.4, 10.4, 34.4, 'put', [5, 7]),
    L('gurt_cargo', 11.0, 46.3, 12.6, 45.6, 'browse', [10, 14]),
  ] },
  // NPCS-179 (P184): Tosk, an Esmer loader, with Gurt at the cargo: off the stack's far side, onto the trolley, the cargo
  // stacks (every phase: the cargo flies when the passengers do not); clear of the walkway and the pad's ring
  { id: 'zp_tosk', char: 'xil', colors: { tunic: '#c8783a', tunicTrim: '#5a3a2a', belt: '#5a3a2a' }, tint: '#ffffff', color: '#e8b080', speed: 0.9, start: 2, when: 'always', stops: [
    L('tosk_crates', 11.7, 30.5, 10.45, 28.75, 'put', [5, 8], { carry: 'crate' }),
    L('tosk_trolley', 11.3, 35.3, 10.4, 34.4, 'put', [5, 7], { carry: null }),
    L('tosk_cargo', 11.7, 44.1, 12.6, 45.6, 'browse', [8, 12]),
  ] },
  { id: 'rhun', char: 'worker', tint: '#e8ecf4', color: '#c8d0e0', speed: 0.85, start: 0, when: 'always', stops: [
    D('rhun_list', TOOLS.x, TOOLS.z, TOOLS.a, 'browse', [10, 14]),                            // (the checklist on the tool trolley)
    D('rhun_hull', AP.checks[0].x, AP.checks[0].z, AP.checks[0].a, 'reach', [6, 9]),         // (a seal on the hull's south side)
    D('rhun_list2', TOOLS.x, TOOLS.z, TOOLS.a, 'browse', [6, 9], { gest: ['nod'] }),          // (ticked off)
    D('rhun_hull2', AP.checks[1].x, AP.checks[1].z, AP.checks[1].a, 'reach', [6, 9]),        // (and the south-east one)
  ] },
  { id: 'pema', char: 'worker_b', tint: '#f4ecdc', color: '#e8c070', speed: 0.9, start: 0, when: ['flying', 'council', 'after', 'evac'], stops: [
    D('pema_panel', AP.fuel.stand.x, AP.fuel.stand.z, AP.fuel.stand.a, 'browse', [12, 18]),   // (the fuel cart's panel)
    D('pema_port', AP.port.stand.x, AP.port.stand.z, AP.port.stand.a, 'reach', [6, 9]),      // (the hose's coupling at the ship's port)
    L('pema_hose', HOSE.x - 0.2, HOSE.z - 0.5, HOSE.x, HOSE.z, 'kneelWork', [5, 8]),       // (the hose on the deck: no kinks)
  ] },
  { id: 'kesa', char: 'lharWoman', tint: '#fff0f0', color: '#e8a8a8', speed: 0.85, start: 0, when: 'flying', stops: [
    L('kesa_line', AP.rope.x1 - 0.6, AP.rope.z - 0.6, PAD.x, AP.rope.z - 0.6, 'stand', [30, 45], { carry: 'case', gest: ['shrug'] }),   // (first at the rope)
    L('kesa_rail', -2.5, 26.9, -2.5, 24, 'stand', [10, 14]),                                  // (the bay from the north rail)
  ] },
  { id: 'brin', char: 'farmerA_b', tint: '#eef2e0', color: '#c0d090', speed: 0.9, start: 0, when: 'flying', stops: [
    L('brin_line', AP.rope.x1 - 1.6, AP.rope.z - 0.6, PAD.x, AP.rope.z - 0.6, 'stand', [30, 45], { carry: 'case', gest: ['sigh'] }),   // (behind her)
    D('brin_fountain', -5.65, 37.4, -Math.PI / 2, 'reach', [5, 7]),                            // (a drink at the fountain on the terminal's wall)
  ] },
  // (SPACEPORT-1: the clerk, the port guard and Mrs Lomba went inside, to the terminal's counter, gate and seats; Dov
  //  stays out on the bench, watching the grounded ship)
  // (WC-4: and in the evacuation, not on the project's list: he waits where he always has)
  { id: 'dov', char: 'lharMan_b', tint: '#e6f6e6', color: '#b0d8a0', speed: 0.95, start: 0, when: ['grounded', 'evac'], stops: [
    SB('dov_bench', CB[0], 1, [30, 45]),
    L('dov_ship', -2.2, 37.0, 4.5, 41, 'stand', [12, 18], { gest: ['shrug'] }),
    L('dov_map', MAP.x + 0.5, MAP.z - 1.0, MAP.x, MAP.z, 'stand', [8, 12], { gest: ['sigh'] }),   // (SPACEPORT-2: the kiosk went landside)
  ] },
  { id: 'esren', char: 'keeper', tint: '#fff6ee', color: '#e8a8d0', speed: 0.8, start: 0, when: 'flying', stops: [
    L('esren_map', MAP.x - 0.5, MAP.z - 1.0, MAP.x, MAP.z, 'stand', [12, 18]),     // (SPACEPORT-2: the board went onto the terminal's landside face)
    L('esren_ship', -2.6, 44.6, 4.5, 41, 'stand', [8, 12]),
    L('esren_rail', -6.0, 52.7, -6.0, 56, 'stand', [8, 12]),                       // (the sea from the deck's south rail)
  ] },
  // (WC-4: the family waits for a project ship in the evacuation too: on the list)
  { id: 'gunda', char: 'councilC', tint: '#ece8f0', color: '#b8c890', speed: 0.8, start: 0, when: ['flying', 'council', 'after', 'evac'], stops: [
    SB('gunda_bench', CB[0], -1, [30, 45], { carry: 'case' }),
    L('gunda_kid', -1.0, 35.6, -0.1, 36.0, 'stand', [16, 24], { pair: 'family', mate: 'bibi' }),
  ] },
  { id: 'bibi', char: 'pim', tint: '#dfe9ff', color: '#a8c0ff', speed: 1.3, start: 0, when: ['flying', 'council', 'after', 'evac'], stops: [
    L('bibi_wait', -2.4, 34.3, CB[0], CBZ, 'stand', [14, 20]),
    L('bibi_parent', -0.1, 36.0, -1.0, 35.6, 'stand', [16, 24], { pair: 'family', mate: 'gunda' }),
  ] },
];
// Zeelich's: in the frame of travel.js ZPORT (the island's origin; the deck x −14…6, z 33…51 at 6 m; the bridge comes in
// at x −4 from z 26 to the terminal's door; P83: the terminal (zterminal.js ZPORT_TERMINAL) stands across the bridge's
// end, x −10…2, z 31…36, its gate at (−4, 36); the landing (−4, 37.4); the pad (−4, 44), its ring 5.8 m; PORT-312: the pad
// (−4, 48), the deck to z 55). Esmers do not
// sit (walkers.js canSit): they stand.
const ZPD = PORT312 ? PORT312_DZ : 0;   // (PORT-312: the pad and the deck's south rail moved this far south)
const ZEELICH_PORT = [
  // (SPACEPORT-1: Velo, the port agent, went inside to the terminal's counter: zterminal above)
  // (POPULATION, the user's pass 5.12: Ennu, the traveller with one case for a week on Twinsun, was the same body as Kell,
  //  who holds the lift 25 m away on Mill Lane, the first Zeelich face the player meets; he is a Sup now, his lines as they
  //  were: a triangle-headed traveller by the pad, a Franco at the rail, the two peoples apart at a glance. ?pop=old: as before)
  { id: 'ennu', char: POP ? 'ztri1' : 'oku_b', tint: POP ? '#f4f0ff' : '#eef8ff', color: '#a8d8f0', speed: 0.75, start: 0, stops: [
    D('ennu_wait', -11.5, 40.0, Math.PI / 2, 'stand', [20, 30], { carry: 'case', gest: ['sigh'] }),
    L('ennu_ship', -11.5, 47.0, -4, 44 + ZPD, 'stand', [14, 20]),
    L('ennu_board', -11.6, 36.6, -4, 36, 'stand', [8, 12]),   // (P83: a look at the gate; the board went landside)
  ] },
  { id: 'oshra', char: 'xil', tint: '#fff0f6', color: '#e0a8c8', speed: 0.85, start: 1, stops: [
    D('oshra_rail', -12.5, 44.0, Math.PI / 2, 'stand', [20, 30]),
    D('oshra_clouds', 1.5, 49.5 + ZPD, 0, 'stand', [14, 20], { gest: ['sigh'] }),
    D('oshra_bridge', -12.8, 37.0, Math.PI / 2, 'stand', [10, 14]),
  ] },
];
export const PORT_IDS = { citadel: CITADEL_PORT.map((p) => p.id), zeelich: ZEELICH_PORT.map((p) => p.id) };
export const ROOM_IDS = Object.fromEntries(Object.entries(ROOMS).map(([r, R]) => [r, R.people.map((p) => p.id)]));

// ------------------------------------------------------------------ the manager and the cast list
// the spots where Twinsen stands to use the terminals' counter and read their boards (terminal.js, zterminal.js: world
// positions once built): a resident getting up from a bench takes no place round it there (SHAREBENCH-512's stand spots)
// `?usespot612=old`: as before
const SHARE612 = !(typeof location !== 'undefined' && /[?&]usespot612=old\b/.test(location.search));
const USE_SPOTS = () => [TERMINAL, ZTERMINAL].flatMap((T) => [T.counter, T.board]).filter(Boolean);
export function roomWalkers(game) {
  const W = (game.roomWalkers ||= new Walkers(game, { indoor: true }));
  if (SHARE612) W.useSpotNear ||= (x, z) => USE_SPOTS().some((p) => Math.hypot(p.x - x, p.z - z) < 1.0);
  return W;
}
// a place's floors and doorways, once (the planner keeps out of doorways: an exit's trigger and a little more)
function register(game, key, floors, exits) {
  const W = roomWalkers(game), done = (W._places ||= new Set());
  if (done.has(key)) return;
  done.add(key);
  for (const f of floors) W.nav.addFloor(f);
  for (const e of exits || []) W.doors.push({ x: e.x, z: e.z, r: e.r || 0.75 });   // (the trigger's own reach: a room's ways pass close to its door)
  W.nav.cells.clear(); W.nav.cache.clear();
}
// (a stop that names the room's spot for its person, `spot`, stands on R.npcSpots[spot] as the room is built)
const toWorld = (s, ox, oz, spots) => {
  const m = s.spot && spots?.[s.spot];
  const o = { ...s, x: m ? m.x : s.x + ox, z: m ? m.z : s.z + oz };
  if (s.seat) o.seat = { ...s.seat, x: s.seat.x + ox, z: s.seat.z + oz };
  return o;
};
// every person's definition for the cast (story/interiors.js npcDefs). A place not built yet: hidden (pending), with no
// round; src/main.js addActors gives the round when it is built (nothing is built here: regions.built never builds).
export function placeDefs(game) {
  const out = [], G = game.regions;
  const add = (p, place, round, extra = {}) => {
    const s0 = round ? round[p.start % round.length] : null;
    out.push({ id: p.id, name: 'n_' + p.id, ...(p.lines ? { lines: p.lines } : {}), char: p.char, tint: p.tint, speed: p.speed, color: p.color, ...(p.colors ? { colors: p.colors, dress: 0 } : {}), ...(p.kit ? { kit: p.kit } : {}), ...(p.noTalk ? { noTalk: true } : {}), ambient: true, indoor: true, room: place,
      stays: !!p.stays, when: p.when || null, start: p.start || 0, ...(round ? { x: s0.x, z: s0.z, angle: s0.a ?? 0, round } : { x: 0, z: 0, angle: 0, pending: true }), ...extra });
  };
  for (const [rid, R] of Object.entries(ROOMS)) {
    const room = G?.built(rid);
    if (room) {
      const c = room.center;
      register(game, rid, R.floors.map((f) => ({ x0: f.x0 + c.x, x1: f.x1 + c.x, z0: f.z0 + c.z, z1: f.z1 + c.z, y: f.y })), room.exits);
    }
    for (const p of R.people) add(p, rid, room ? p.stops.map((s) => toWorld(s, room.center.x, room.center.z, room.npcSpots)) : null);
  }
  const sp = game.world?.spaceport;
  if (sp) {
    // (SPACEPORT-2: the deck only, airside: the terminal's walls keep the planner off its end; its gate a doorway)
    const d = sp.deck, gt = sp.gate;
    register(game, 'port_citadel', [{ x0: d.x0, x1: d.x1, z0: d.z0, z1: d.z1, y: d.y }], gt ? [{ x: gt.x + 0.35, z: gt.z, r: 0.9 }] : []);
  }
  for (const p of CITADEL_PORT) add(p, 'port_citadel', sp ? p.stops.map((s) => ({ ...s, seat: s.seat ? { ...s.seat } : undefined })) : null, { outdoor: true });
  const Z = G?.built('zeelich'), zs = Z?.spaceport;
  if (zs) {
    // (P83: the deck only, airside, as Citadel's: the terminal's walls keep the planner off its end; its gate a doorway)
    const d = zs.deck, gt = zs.gate;
    // (SUITE-SWEEP-612 ?padring612=old: the pad (travel.js, a 14 cm disc of r 5.68) is under the planner's step: the
    //  deck's ways went round it 4-7 cm off its edge, a traveller's body over it. Its ring, 6 m, kept out as a doorway is,
    //  the reach the test gives anyone standing; only with PORT-312's longer deck: the old one leaves 2 m by the terminal)
    const ring = PADRING612 && PORT312 && zs.pad ? [{ x: zs.pad.x, z: zs.pad.z, r: 6.0 }] : [];
    register(game, 'port_zeelich', [{ x0: d.x0, x1: d.x1, z0: d.z0, z1: d.z1, y: d.y }], [...(gt ? [{ x: gt.x, z: gt.z + 0.35, r: 0.9 }] : []), ...ring]);
  }
  const zo = Z?.group?.position;
  for (const p of ZEELICH_PORT) add(p, 'port_zeelich', zs && zo ? p.stops.map((s) => toWorld(s, zo.x, zo.z)) : null, { outdoor: true });
  return out;
}

// ------------------------------------------------------------------ household rounds (the story's own people)
// A round: its person, the room, the chapter's mark it belongs to (the person's usual place: house npcSpots) and the
// poses that count as being on it, and its stops (the room's frame). The mark is the round's first stop.
export const HOUSE_ROUNDS = [
  { id: 'zoe', room: 'house', speed: 1.0, markAnims: [null, 'idle'], stops: [
    { id: 'sink', mark: true, act: 'touchWater', dur: [6, 9], gest: ['nod'] },                    // (her mark, at the sink)
    { id: 'stove', x: -3.2, z: -2.2, a: Math.PI, act: 'tinker', dur: [7, 10], gest: ['nod'] },  // (stirring at the range)
    { id: 'table', x: -1.45, z: 1.45, a: A(-1.45, 1.45, -0.45, 0.55), act: 'setDown', dur: [4, 6], gest: ['shrug'] },
    { id: 'window', x: 2.8, z: -2.7, a: Math.PI, act: 'stand', dur: [5, 8], gest: ['sigh'] },     // (the village window)
    { id: 'stairs', x: -3.45, z: 6.8, a: 0, act: 'stand', dur: [4, 6], gest: ['shrug'] },         // (the stairwell's head: a word down to the cellar)
    { id: 'desk', x: -12.1, z: -1.55, a: A(-12.1, -1.55, -13.18, -2.45), act: 'tinker', dur: [8, 12], gest: ['nod'] },   // (her register)
  ] },
  { id: 'arthur', room: 'house', speed: 1.15, markAnims: [null, 'idle', 'kneelWork'], stops: [
    { id: 'boat', mark: true, act: 'kneelWork', dur: [18, 26] },
    { id: 'bench', x: -11.55, z: 7.4, a: -Math.PI / 2, act: 'tinker', dur: [12, 18], gest: ['nod'] },   // (his workbench, the paddle boat)
    { id: 'window', x: -12.4, z: 9.3, a: -Math.PI / 2, act: 'stand', dur: [5, 8], gest: ['shrug'] },    // (his room's harbour window)
  ] },
  // the Water Office (chapter 2 until the water is back, Gilbert; all chapter 2, Mira: story/chapter1.js place)
  { id: 'gilbert', room: 'office', speed: 0.85, markAnims: [null, 'idle'], stops: [
    { id: 'counter', mark: true, act: 'browse', dur: [12, 18] },
    // (every stop keeps 2 m and more from the pipe map's reading place, LX + 1.05 by the left wall, and out of the lane
    //  from the door)
    { id: 'pipes', x: 0.3, z: -2.3, a: Math.PI, act: 'stand', dur: [5, 8], gest: ['shrug'] },
    { id: 'counterEnd', x: 1.5, z: 2.75, a: Math.PI, act: 'browse', dur: [6, 9] },   // (the counter's far end: the ledgers)
  ] },
  { id: 'mira', room: 'office', speed: 0.9, markAnims: [null, 'idle'], stops: [
    { id: 'desk', mark: true, act: 'browse', dur: [14, 20] },
    { id: 'plant', x: 2.6, z: 2.4, a: A(2.6, 2.4, 3.6, 2.8), act: 'potting', dur: [6, 9] },
    { id: 'board', x: -1.0, z: -2.3, a: Math.PI, act: 'stand', dur: [5, 8], gest: ['nod'] },
  ] },
];
// the rooms' floors the rounds walk (the room's frame)
export const ROUND_FLOORS = { house: { x0: -13.5, x1: 4.5, z0: -3.5, z1: 11.5, y: 0 }, office: { x0: -4, x1: 4, z0: -3.5, z1: 3.5, y: 0 } };
office161Rounds(HOUSE_ROUNDS, ROUND_FLOORS);   // (ROOMS-161b)
house161Rounds(HOUSE_ROUNDS, ROUND_FLOORS);    // (ROOMS-161g: the house's south rooms 2.4 m south)

const FREE = 0.3;   // m: a placement within this of the mark is the mark
// WC-2 (cast rounds, castrounds.js)
const SAME = 0.05;       // m: the chapter's place is still the mark the round started from
const CAST_NEAR = 40;    // m: outdoors a round runs only with the hero this near its mark (farther: back on the mark, unseen)
const FIGHT_R = 25;      // m: no round with a foe this near that is after someone (not on its calm patrol)
const PATROL_R = 12;     // m: nor with any foe this near (a watch, a patrol: the sneaks)
const CALM = new Set(['patrol', 'idle', 'guard', 'home', 'return', 'dead', 'dormant', 'yield']);   // (enemies.js states with no one chased)
const DOOR_CLEAR = 1.0;  // m: a stop keeps this clear of a door's trigger (its reach and this)
const samePlace = (p, m) => !!p && !!m && Math.hypot(p.x - m.x, p.z - m.z) < SAME;
// a cast round's stops in the world: the mark (the chapter's place: its pose, its angle) and the others round it (dx, dz
// from the mark; facing `a`, or the point `face` [dx, dz] from the mark, or the mark's way). A stop that is no way for
// the planner moves to the nearest that is (within 0.75 m) or is left out; one in a door's reach is left out.
export function castStops(g, D, m, nav, others = null) {
  const doors = [...(g.story?.doors?.() || []), ...(g.room?.exits || [])].filter((d) => Math.abs(d.x - m.x) < 15 && Math.abs(d.z - m.z) < 15);
  const out = [];
  for (const s of D.stops) {
    if (s.mark) { out.push({ ...s, x: m.x, z: m.z, a: m.a ?? 0, act: m.anim || s.act || 'stand' }); continue; }
    let x = m.x + s.dx, z = m.z + s.dz;
    if (!nav.walkable(x, z)) { const c = nav.nearest(x, z, 0.75); if (!c) continue; x = c.x; z = c.z; }
    if (doors.some((d) => Math.hypot(d.x - x, d.z - z) < (d.r || 0.9) + DOOR_CLEAR)) continue;
    const fa = s.faceAt ? s.faceAt(g) : null;   // (DESERT-1812 D1: a look at a place the room carries, R.pump, R.oasis: it follows the place)
    const a = s.a ?? (fa ? Math.atan2(fa.x - x, fa.z - z) : s.face ? Math.atan2(m.x + s.face[0] - x, m.z + s.face[1] - z) : (m.a ?? 0));
    // (NO-AIR: a stop worked at with the hands is stood at an arm's length from its thing: workhands.js)
    const ws = s.act && s.act !== 'stand' ? workSpot(g, x, z, a, s.act, { y: g.physics.groundAt(x, z, (m.y ?? g.physics.groundAt(m.x, m.z)) + 0.3) }) : null;
    // (and only where a route still ends: a place the grid calls walkable can lie in a pocket behind the thing)
    // (nor nearer to where somebody else stands than a body's berth and a step: the yard's trough has Pim's mark by it)
    const near = (q) => !!q && Math.hypot(q.x - ws.x, q.z - ws.z) < 1.2 && Math.hypot(q.x - ws.x, q.z - ws.z) < Math.hypot(q.x - x, q.z - z);   // (where they are now, and their own mark: they come back to it)
    const by = (q) => Math.hypot(q.x - x, q.z - z) < 1.2;   // (a neighbour at the same thing: both stay as they were set)
    // (nor to a stop of somebody else's round: two who use one trough from its two sides stand a body apart)
    const crowds = ws && (g.npcs.some((o) => o.def?.id !== D.id && o.present !== false && !o.dead && (near(o.pos) || near(o.placed))) || (others || []).some(by));
    if (ws && !crowds && nav.walkable(ws.x, ws.z) && !doors.some((d) => Math.hypot(d.x - ws.x, d.z - ws.z) < (d.r || 0.9) + DOOR_CLEAR) && (!nav.planSync || nav.planSync({ x, z }, { x: ws.x, z: ws.z }).ok)) { x = ws.x; z = ws.z; }
    out.push(headSpot(D.id, s.id, { ...s, x, z, a }, (px, pz) => nav.walkable(px, pz) && !doors.some((d) => Math.hypot(d.x - px, d.z - pz) < (d.r || 0.9) + DOOR_CLEAR)));   // (HEAD-SPREAD: a stop whose head was in the thing, moved: head613.js)
  }
  return out;
}
export class StoryRounds {
  constructor(game) {
    this.game = game;
    this.st = new Map();   // id → state
    this.stats = { frames: 0, ms: 0 };
    // WC-2: every round of a person: the cast rounds of the later chapters first (castrounds.js), then the household one
    this.byId = new Map();
    for (const D of [...CAST_ROUNDS, ...HOUSE_ROUNDS]) { if (!this.byId.has(D.id)) this.byId.set(D.id, []); this.byId.get(D.id).push(D); }
  }
  def(id) { return HOUSE_ROUNDS.find((r) => r.id === id) || null; }
  // the round this person walks now: a cast round of the chapter in progress, in the area or room the hero is in, whose
  // state holds (castrounds.js `ch`, `room`, `when`), else their household round, else none
  defFor(n) {
    const L = this.byId.get(n.def.id);
    if (!L) return null;
    const g = this.game, key = g.story?.cur?.key, room = g.room?.id ?? 'citadel';
    for (const D of L) {
      if (!D.ch) return D;
      if (D.room === room && D.ch.includes(key) && (!D.when || D.when(g.flags, g))) return D;
    }
    return null;
  }
  // the round's mark (world) for the room as built, or null
  mark(D, R) { const s = R?.npcSpots?.[D.id]; return s ? { x: s.x, z: s.z, a: s.a } : null; }
  // refreshCast: does a placement leave this person on their round (the mark, in the mark's own pose)? Then they are not
  // put back on it (they carry on where they are); otherwise the placement wins. (A cast round's mark is the place the
  // chapter gave when the round started: the same place again leaves them on their way.)
  keeps(n, p) {
    const S = this.st.get(n.def.id);
    // (POPIN-240: one waiting in sight to be put back on the mark, the same mark again, is left where they stand too —
    //  in play only: a chapter's card or a load puts them on it)
    const wait = !!S?.waitMark && live(this.game) && !this.game.story?.noWalk;
    if (S?.def?.ch) return !!((S.active || wait) && p && n.present && samePlace(p, S.mark));
    const D = this.def(n.def.id);
    if (!D || !S?.active || !p || !n.present) return false;
    return this.onMark(D, p);
  }
  onMark(D, p) {
    const R = this.game.regions?.built(D.room), m = this.mark(D, R);
    return !!m && Math.hypot(p.x - m.x, p.z - m.z) < FREE && D.markAnims.includes(p.anim ?? null);
  }
  // the stops in the world (the mark's from the chapter's own place)
  stops(D, R) {
    const c = R.center, m = this.mark(D, R);
    return D.stops.map((s) => {
      if (s.mark) return { ...s, x: m.x, z: m.z, a: m.a };
      const o = { ...s, x: s.x + c.x, z: s.z + c.z }, ws = s.act && s.act !== 'stand' ? workSpot(this.game, o.x, o.z, o.a, s.act, { y: this.game.physics.groundAt(o.x, o.z, (ROUND_FLOORS[D.room]?.y ?? 0) + 0.3) }) : null;   // (NO-AIR: at an arm's length from the thing worked at)
      if (ws) { o.x = ws.x; o.z = ws.z; }
      return headSpot(D.id, s.id, o);   // (HEAD-SPREAD: head613.js)
    });
  }
  update(dt) {
    const g = this.game;
    // (each person's update is wrapped once; the cast is looked over again twice a second, for anyone added since)
    if ((this.scanT = (this.scanT ?? 0) - dt) > 0 && g.npcs?.length === this.scanN) return;
    this.scanT = 0.5; this.scanN = g.npcs?.length;
    for (const id of this.byId.keys()) {
      const n = g.npcs?.find((x) => x.def.id === id);
      if (!n) continue;
      if (n._round !== this) { const base = n.update; n._round = this; n.update = (d) => { if (!this.drive(n, d)) base.call(n, d); }; }
    }
  }
  // may the round run now? (the chapter's place for them is their mark; the hero is in their room; play is on)
  allowed(n, D) {
    const g = this.game, p = n.placed;
    if (!n.present || n.controlled || !p || g.state !== 'play' || g.cutscene || g.trans || g.reveal?.on) return false;
    // (a track someone gave them since: a scene, or a test walking them, drives them; the round waits)
    if (n.track && n.track.cmds[n.track.pc]) return false;
    if (g.room?.id !== D.room || g.hero?.body === D.id) return false;
    return this.onMark(D, p);
  }
  // WC-2: why a cast round may not run this frame: null (it may), 'pause' (they stand where they are: a talk, a
  // conversation, a scene, a fight near) or 'away' (the hero is not about: they go back to their mark, unseen)
  castBlock(n, D) {
    const g = this.game, p = n.placed, h = g.hero;
    if (!n.present || !p) return 'away';
    if (D.room === 'citadel' ? !!g.room : g.room?.id !== D.room) return 'away';
    // (the chapter's place for them is their usual mark — castrounds.js `mark`, read from the chapter's own spots — not a
    //  scene's: a round never starts round a place a scene gave)
    const mk = D.mark(g);
    if (!mk || Math.hypot(p.x - mk.x, p.z - mk.z) > FREE) return 'away';
    if (!D.indoor && Math.hypot(h.pos.x - p.x, h.pos.z - p.z) > (D.near || CAST_NEAR)) return 'away';
    if (n.controlled || g.state !== 'play' || g.cutscene || g.trans || g.reveal?.on || h.body === D.id || n.talking || n.listenTo) return 'pause';
    // (no round in a fight or near a watch: a foe up and about within FIGHT_R of them that is after someone, or one on
    //  its patrol within PATROL_R)
    for (const e of g.enemies || []) {
      if (!e.present || e.alive === false) continue;
      const d = Math.hypot(e.pos.x - n.pos.x, e.pos.z - n.pos.z);
      if (d < PATROL_R || (d < FIGHT_R && !CALM.has(e.state))) { this.blockedBy = e.def?.id || e.id || '?'; return 'pause'; }
    }
    return null;
  }
  // a cast round ends (the hero has gone, the chapter's state moved on): back on the mark the chapter gave, if that is
  // still their place (a new place is given by refreshCast itself)
  release(n, S, away = false) {
    S.active = false;
    // (a person the chapter drives itself — a farmer marching off — is the chapter's: left where it takes them from)
    if (!S.def?.ch || !S.mark || n.controlled || !n.placed || !samePlace(n.placed, S.mark)) return;
    if (Math.hypot(n.pos.x - S.mark.x, n.pos.z - S.mark.z) > SAME || n.forceAnim !== (n.placed.anim ?? null)) {
      // (POPIN-240: the hero 40 m off can still see them: they stay where they stand until neither they nor the mark
      //  is in sight — release is asked again every frame while they are 'away'; a round ended for good, as before)
      const g = this.game;
      if (POPIN.on && away && live(g) && Math.hypot(n.pos.x - S.mark.x, n.pos.z - S.mark.z) > SAME && (inSight(g, n.pos.x, n.pos.y, n.pos.z) || inSight(g, S.mark.x, n.pos.y, S.mark.z))) { S.waitMark = true; return; }
      S.waitMark = false;
      n.placeAt(n.placed); n.gait = 0;
      S.log.push(`${this.game.time.toFixed(1)} back on the mark`); if (S.log.length > 30) S.log.shift();
    }
  }
  // one frame of the person: true when the round moved and drew them (else their own NPC update runs)
  drive(n, dt) {
    const g = this.game, D = this.defFor(n);
    let S = this.st.get(n.def.id);
    if (S && S.def && S.def !== D) { this.release(n, S); this.st.delete(n.def.id); S = null; }   // (another round, or none, from now)
    if (!D) return false;
    if (D.ch) return this.driveCast(n, dt, D, S);
    if (!this.allowed(n, D)) { if (S) S.active = false; return false; }
    if (n.talking || n.listenTo) return false;   // (a talk or a conversation: he turns to them and stops: NPC.update)
    const t0 = this.measure ? performance.now() : 0;
    const R = g.regions.built(D.room);
    if (!S || !S.active) {
      // starting (or starting again): from the stop it stands nearest, at the stop
      const stops = this.stops(D, R);
      const W = roomWalkers(g), F = ROUND_FLOORS[D.room]; register(g, D.room, [{ x0: F.x0 + R.center.x, x1: F.x1 + R.center.x, z0: F.z0 + R.center.z, z1: F.z1 + R.center.z, y: F.y }], R.exits);
      let ri = 0, bd = 1e9; stops.forEach((s, i) => { const d = Math.hypot(s.x - n.pos.x, s.z - n.pos.z); if (d < bd) { bd = d; ri = i; } });
      S = { def: D, active: true, rnd: S?.rnd || rng([...D.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)), stops, ri, st: bd < 0.8 ? 'dwell' : 'walk', tmr: 0, path: null, wi: 0, vel: 0, gait: 0, gestT: 2, stuckT: 0, replans: 0, visits: (S?.visits || 0), log: S?.log || [], nav: W.nav };
      if (S.st === 'dwell') this.arrive(n, S, true); else this.plan(n, S);
      this.st.set(D.id, S);
    }
    if (S.st === 'dwell') this.dwell(n, S, dt);
    else this.walk(n, S, dt, D);
    n.rig.update(dt, S.st === 'walk' && S.gait > 0.12 ? S.gait : S.stepV || 0);
    n.sync();
    if (this.measure) { this.stats.ms += performance.now() - t0; this.stats.frames++; }
    return true;
  }
  // WC-2: a cast round (castrounds.js). Its mark is the place the chapter gives them now (n.placed); its stops are round
  // that mark, on the street's planner outdoors or the room's indoors; a stop that is no way for the planner, or too near
  // a door, is left out (castStops). Talk, scenes and fights hold them where they are; the hero gone (out of the area,
  // or CAST_NEAR off), or the chapter's state moved on, puts them back on the mark.
  driveCast(n, dt, D, S) {
    const g = this.game, why = this.castBlock(n, D);
    if (S && S.mark && (!n.placed || !samePlace(n.placed, S.mark))) { S.active = false; S.none = false; S.mark = null; }   // (placed elsewhere by refreshCast)
    if (why === 'away') { if (S) this.release(n, S, true); return false; }
    if (why) { if (S) S.active = false; return false; }
    if (!S || !S.active) {
      const m = n.placed;
      if (S?.none && S.mark && samePlace(m, S.mark)) return false;   // (no round fits round this mark: they stand)
      const t0 = this.measure ? performance.now() : 0;
      // (the other people's stops as their rounds set them, from their marks: a stop is not moved toward one of those)
      const others = [];
      for (const o of g.npcs) { if (o === n || o.stops || !o.present || !o.placed) continue; let Do = null; try { Do = this.defFor(o); } catch { Do = null; } if (Do?.ch) for (const q of Do.stops) if (!q.mark && q.dx != null) others.push({ x: o.placed.x + q.dx, z: o.placed.z + q.dz }); }
      const nav = this.castNav(D), stops = castStops(g, D, m, nav, others);
      const rnd = S?.rnd || rng([...D.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)), log = S?.log || [];
      if (stops.length < 2) {
        log.push(`${g.time.toFixed(1)} no round here (${stops.length} stop)`);
        this.st.set(D.id, { def: D, active: false, none: true, mark: { x: m.x, z: m.z }, rnd, visits: S?.visits || 0, log });
        return false;
      }
      let ri = 0, bd = 1e9; stops.forEach((s, i) => { const d = Math.hypot(s.x - n.pos.x, s.z - n.pos.z); if (d < bd) { bd = d; ri = i; } });
      S = { def: D, mark: { x: m.x, z: m.z }, active: true, rnd, stops, ri, st: bd < 0.8 ? 'dwell' : 'walk', tmr: 0, path: null, wi: 0, vel: 0, gait: 0, gestT: 2, stuckT: 0, replans: 0, visits: S?.visits || 0, log, nav };
      if (S.st === 'dwell') this.arrive(n, S, true); else this.plan(n, S);
      this.st.set(D.id, S);
      if (this.measure) this.stats.ms += performance.now() - t0;
    }
    const t0 = this.measure ? performance.now() : 0;
    if (S.st === 'dwell') this.dwell(n, S, dt);
    else this.walk(n, S, dt, D);
    n.rig.update(dt, S.st === 'walk' && S.gait > 0.12 ? S.gait : S.stepV || 0);
    n.sync();
    if (this.measure) { this.stats.ms += performance.now() - t0; this.stats.frames++; this.stats.cast = (this.stats.cast || 0) + 1; }
    return true;
  }
  // the planner a cast round walks with: a room's (the interiors' manager, the floors castrounds.js gives the room) or the
  // street's (outdoors: walkers.js, with Zeelich's floor level as its residents have it)
  castNav(D) {
    const g = this.game;
    if (D.indoor) {
      const R = g.regions.built(D.room), F = CAST_FLOORS[D.room] || [];
      register(g, D.room, F.map((f) => ({ x0: f.x0 + R.center.x, x1: f.x1 + R.center.x, z0: f.z0 + R.center.z, z1: f.z1 + R.center.z, y: f.y })), R.exits);
      return roomWalkers(g).nav;
    }
    const W = (g.walkers ||= new Walkers(g)), nav = W.nav;
    if (D.room === 'zeelich') { const ox = g.regions.built('zeelich')?.group?.position.x ?? 2400; nav.addLevel(ox - 62, ox + 66, 6.0); }
    return nav;
  }
  arrive(n, S, first = false) {
    const s = S.stops[S.ri], d = s.dur;
    S.st = 'dwell'; S.path = null; S.vel = 0; S.stuckT = 0; S.replans = 0;
    S.wk = undefined; S.stepV = 0;   // (NO-AIR: the last step up to the stop's thing is still to take: stepTick)
    S.tmr = d[0] + (d[1] - d[0]) * S.rnd() * (first ? 0.6 : 1);
    S.gestT = 1 + S.rnd() * 2;
    n.targetAngle = s.a; n.forceAnim = s.act === 'stand' || standsAt(n.def.id, s.id) ? null : s.act;
    S.visits++; S.log.push(`${this.game.time.toFixed(1)} at ${s.id}`); if (S.log.length > 30) S.log.shift();
  }
  plan(n, S) {
    const s = S.stops[S.ri], j = S.nav.planSync(n.pos, s, { key: `${n.def.id}:${S.ri}:${Math.round(n.pos.x * 2)},${Math.round(n.pos.z * 2)}` });
    S.st = 'walk'; S.wi = 0; S.stuckT = 0;
    S.path = j.ok && j.pts?.length ? j.pts : [{ x: s.x, z: s.z }];
    if (S.path.length > 1 && Math.hypot(S.path[0].x - n.pos.x, S.path[0].z - n.pos.z) < 0.4) S.wi = 1;
    n.forceAnim = null;
  }
  // NO-AIR: the last step up to the thing a stop works at, and back to the stop before the round goes on (as the
  // residents', walkers.js stepTick; workhands.js workStep): taken where the hands find nothing in reach from the stop
  // itself (the hands' layer has stood the action down), at once the next time. Never from the mark (the chapter's own
  // place and pose), not into a door's reach, not by anybody else or where the chapter puts them: then the stop is
  // worked, or stood at, where it is.
  stepFor(n, s) {
    if (s.mark || s.noStep || !s.act || s.act === 'stand' || standsAt(n.def.id, s.id)) return null;
    const g = this.game, sig = storySig(g);
    if (s._st && s._st.sig === sig) return s._st.m;
    const doors = [...(g.story?.doors?.() || []), ...(g.room?.exits || [])];
    const ok = (x, z) => !doors.some((d) => Math.hypot(d.x - x, d.z - z) < (d.r || 0.9) + DOOR_CLEAR);
    const m = workStep(g, s.x, s.z, s.a, s.act, { y: g.physics.groundAt(s.x, s.z, n.pos.y + 0.3), ok, girth: n.bodyR || 0.45, scale: n.rig.root.scale.y || 1 });
    s._st = { sig, m };
    return m;
  }
  stepFree(n, m) {
    const g = this.game;
    if (Math.hypot(g.hero.pos.x - m.x, g.hero.pos.z - m.z) < 0.9) return false;
    for (const o of g.npcs) if (o !== n && o.present && !o.away && !o.inside && (Math.hypot(o.pos.x - m.x, o.pos.z - m.z) < 1.0 || (o.placed && o.placed.x != null && !o.stops && Math.hypot(o.placed.x - m.x, o.placed.z - m.z) < 1.0))) return false;
    return true;
  }
  stepNeed(n, s, need) { if (s._st) (this.needs ||= new Map()).set(n.def.id + '@' + s.id, { sig: s._st.sig, need, m: s._st.m }); }
  stepTick(n, S, s, dt) {
    let K = S.wk;
    if (K === undefined) {
      K = S.wk = null; S.wkTry = false;
      // (where to, is looked for only once they are seen stood down at the stop — dwell: what is drawn there is read, and a
      //  place nobody looks at is not drawn. Known from an earlier visit, this session: at once)
      const known = (this.needs ||= new Map()).get(n.def.id + '@' + s.id), T = known && known.sig === storySig(this.game) ? known : null;
      if (!T && Math.hypot(s.x - n.pos.x, s.z - n.pos.z) < 1.2 && !s.mark && s.act && s.act !== 'stand') S.wkTry = true;
      else if (T && T.need && T.m && Math.hypot(s.x - n.pos.x, s.z - n.pos.z) < 1.2 && this.stepFree(n, T.m)) K = S.wk = { x: T.m.x, z: T.m.z, in: 0, go: true, back: false };
    }
    if (!K || !(K.go || K.back)) { S.stepV = 0; return false; }
    const tx = K.back ? s.x : K.x, tz = K.back ? s.z : K.z, dx = tx - n.pos.x, dz = tz - n.pos.z, d = Math.hypot(dx, dz);
    const sp = Math.min(S.def.speed || 0.9, 1.0) * clamp(d / 0.5, 0.4, 1), step = Math.min(d, sp * dt);
    if (d > 1e-4) { n.pos.x += dx / d * step; n.pos.z += dz / d * step; if (DBRK) { const y = this.game.physics.groundAt(n.pos.x, n.pos.z, n.pos.y + 0.3); if (Math.abs(y - n.pos.y) <= 0.3) n.pos.y = clamp(n.pos.y, y - 0.04, y + 0.04); } }   // (DESERT-BREAK: as walkers.js stepFeet)
    if (d > 0.08) n.angle = dampAngle(n.angle, Math.atan2(dx, dz), 9, dt);
    S.stepV = Math.max(0.3, sp);
    n.forceAnim = null; n.rig.play('walk'); n.placeRig();
    if (d - step < 0.02) {
      n.pos.x = tx; n.pos.z = tz; S.stepV = 0;
      if (K.back) { S.wk = null; S.ri = (S.ri + 1) % S.stops.length; this.plan(n, S); }
      else { K.go = false; K.in = Math.hypot(K.x - s.x, K.z - s.z); n.forceAnim = s.act; }
    }
    return true;
  }
  dwell(n, S, dt) {
    const g = this.game, s = S.stops[S.ri], h = g.hero;
    if (this.stepTick(n, S, s, dt)) return;
    // standing about (not busy with her hands), she turns to Twinsen when he comes close, as the story's people do
    const near = Math.hypot(h.pos.x - n.pos.x, h.pos.z - n.pos.z) < 2.6 && s.act === 'stand';
    n.angle = dampAngle(n.angle, near ? n.angleTo(h) : s.a, 4, dt);
    if (s.gest && (S.gestT -= dt) <= 0) { n.rig.doGesture(s.gest[Math.floor(S.rnd() * s.gest.length)]); S.gestT = 4 + S.rnd() * 4; }
    // (NO-AIR: stood down — nothing in reach from here. From the stop: the last step up to the thing, now and at once the
    //  next time. From the stepped place too: they keep to the stop the next time)
    if (n.rig.standFor) {
      if (S.wkTry) { S.wkTry = false; const m = this.stepFor(n, s); if (m && this.stepFree(n, m)) { this.stepNeed(n, s, true); S.wk = { x: m.x, z: m.z, in: 0, go: true, back: false }; } }
      else if (S.wk && !S.wk.go && !S.wk.back && S.wk.in > 0.01) this.stepNeed(n, s, false);
    }
    // (NO-AIR 3: the work begins once they face their thing — begun while still turning, the hands' layer looked along
    //  the wrong line, found nothing and stood the action down for the whole stop: walkers.js dwellTick)
    const off = Math.abs(Math.atan2(Math.sin(s.a - n.angle), Math.cos(s.a - n.angle))), faced = off < 0.04;   // (within two degrees, and then exactly: the hands are placed along the stop's own line)
    if (faced && off > 0 && !near) n.angle = s.a;
    n.rig.play(s.act === 'stand' || standsAt(n.def.id, s.id) || (!faced && !s.mark) ? 'idle' : s.act);
    n.placeRig();
    if ((S.tmr -= dt) <= 0) { if (S.wk && S.wk.in > 0.01) { S.wk.back = true; S.tmr = 0; } else { S.ri = (S.ri + 1) % S.stops.length; this.plan(n, S); } }   // (stepped up to its thing: first back to the stop, stepTick)
  }
  // along the route at a walk, round whoever is in the way (the hero, the people near): the walkers' right-hand step
  // aside, slowing and waiting when someone stands in the way; moved by the physics (never through a wall or furniture)
  walk(n, S, dt, D) {
    const g = this.game, P = g.physics, s = S.stops[S.ri], path = S.path;
    while (S.wi < path.length - 1 && Math.hypot(path[S.wi].x - n.pos.x, path[S.wi].z - n.pos.z) < 0.35) S.wi++;
    const last = S.wi >= path.length - 1, tx = last ? s.x : path[S.wi].x, tz = last ? s.z : path[S.wi].z;
    const gx = tx - n.pos.x, gz = tz - n.pos.z, d = Math.hypot(gx, gz);
    // (there; or held a step short of it by the furniture it stands at — a stove's front, a counter: that is the stop)
    if (last && (d < 0.12 || (d < 0.6 && S.stuckT > 0.6))) { if (d < 0.04) { n.pos.x = s.x; n.pos.z = s.z; } this.arrive(n, S); n.rig.play(s.act === 'stand' ? 'idle' : s.act); return; }
    let ux = gx / (d || 1), uz = gz / (d || 1), slow = 1;
    // (two on their rounds who meet head on in a narrow way would each wait for the other: after a moment the one whose
    //  name comes first in the alphabet goes on past, the other keeps waiting; for the hero it waits, and in the end takes
    //  the stop where it stands, below)
    const passing = (S.blockT || 0) > 1.0;
    const others = [g.hero, ...g.npcs.filter((o) => o !== n && o.present && !o.away && Math.abs(o.pos.x - n.pos.x) < 3 && Math.abs(o.pos.z - n.pos.z) < 3 && !(passing && this.st.get(o.def.id)?.active && n.def.id < o.def.id))];
    let ax = 0, az = 0;
    for (const b of others) {
      const rx = n.pos.x - b.pos.x, rz = n.pos.z - b.pos.z, dd = Math.hypot(rx, rz), rr = (n.bodyR || 0.45) + (b.bodyR ?? b.radius ?? 0.45) + 0.25;
      if (dd > rr + 1.0 || dd < 1e-3) continue;
      const ahead = (-rx * ux - rz * uz) / dd;
      if (ahead > 0.3) {
        const w = (rr + 1.0 - dd) / (rr + 1.0);
        ax += -uz * w * 1.2; az += ux * w * 1.2;
        if (ahead > 0.6) slow = Math.min(slow, clamp((dd - rr) / 0.8, 0, 1));
      }
    }
    // (the step aside is taken only where the way to the side is clear: a room's ways are narrow)
    if (ax || az) { const vx = ux + ax, vz = uz + az, l = Math.hypot(vx, vz) || 1, nx = n.pos.x + vx / l * 0.5, nz = n.pos.z + vz / l * 0.5; if (S.nav.walkable(nx, nz)) { ux = vx / l; uz = vz / l; } }
    const sp = D.speed * slow * (last ? clamp(d / 0.8, 0.3, 1) : 1);
    S.vel += (sp - S.vel) * Math.min(1, dt * 4);
    const want = Math.atan2(ux, uz);
    n.angle = dampAngle(n.angle, want, 7, dt);
    const dAng = Math.abs(Math.atan2(Math.sin(want - n.angle), Math.cos(want - n.angle)));
    const step = Math.min(S.vel * dt * Math.max(0.15, Math.cos(Math.min(1.4, dAng))), d);
    const x0 = n.pos.x, z0 = n.pos.z;
    if (step > 1e-4) P.move(n, Math.sin(n.angle) * step, Math.cos(n.angle) * step);
    P.fall(n, dt);
    const v = dt > 0 ? Math.hypot(n.pos.x - x0, n.pos.z - z0) / dt : 0;
    S.gait += (v - S.gait) * Math.min(1, dt * 8);
    n.rig.play(S.gait > 0.12 ? 'walk' : 'idle');
    n.placeRig();
    // stuck (not held up by someone): plan again; again and again: take up the stop where it stands
    if (slow > 0.5 && v < 0.2 * Math.max(sp, 0.3)) S.stuckT += dt; else S.stuckT = Math.max(0, S.stuckT - dt);
    if (slow <= 0.5) { S.blockT = (S.blockT || 0) + dt; if (S.blockT > 6) { S.blockT = 0; S.stuckT = 0; S.log.push(`${g.time.toFixed(1)} held up: takes the stop here`); S.stops[S.ri] = { ...s, x: n.pos.x, z: n.pos.z }; this.arrive(n, S); return; } } else S.blockT = 0;
    if (S.stuckT > 1.5) {
      S.stuckT = 0; S.replans++;
      S.log.push(`${g.time.toFixed(1)} stuck at ${n.pos.x.toFixed(1)},${n.pos.z.toFixed(1)}`);
      if (S.replans > 3) { S.stops[S.ri] = { ...s, x: n.pos.x, z: n.pos.z }; this.arrive(n, S); } else this.plan(n, S);
    }
  }
}
