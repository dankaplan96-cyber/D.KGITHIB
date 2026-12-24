// PEOPLE-1 (the user: "every place has people"; docs/future/CLUTTER_AUDIT.md cards; ALIGNMENT.md phase A, island life by
// identity): the residents of Zeelich's islands, reached by the Esmer shuttles from chapter 4. Data in the style of
// storylife.js: who, what they do where, and in which state of the story; the machinery is walkers.js (Resident), the
// street's manager outdoors and the rooms' manager in Otringal's bar and hotel (roomlife.js ROOMS, from here).
//
//   Otringal       the city's townsfolk: a fruit seller and a cloth seller at their stalls, a sweeper round the fountain's
//                  benches, the hotel's porter between the shuttle and the hotel's door; in the bar its keeper behind the
//                  counter and its boss on the raised floor; in the hotel's lobby its clerk at the desk and a guest.
//   Knartas        the harbour: Quill the harbourmaster, a net-mender at the racks, a fishing family of three.
//   Mosquibee      Bzzra the hive keeper at the great hive and her stall, two hive tenders, a cargo flier.
//   The Orchard    Pello the press-master (the card's Pell: renamed, Citadel has a Mrs Pell) at the press house, two pickers, a Mosquibee carter.
//   Celebration    the festival crowd round the figure: a steward, two dancers, a lantern seller.
//   Under Celeb.   the Wannies' gas-works crew: a foreman, a fitter, a carrier, a gauge reader.
//   The Platform   the Wannies' village and mine: a foreman, two miners, two villagers, the chaplain.
//   The Lift Dock  the cargo crew: the lift's operator, the crane's driver, two loaders.
//   The Old Watch  Old Oumi at the telescope (the expansion's Sergeant Vael is not here), a mason at the tower, a sketcher, a child.
// At most 8 an island. Three states of the story (`phase`): 'ord' (chapters 4–7, the project's everyday), 'crisis'
// (chapters 8–9: the evacuation on Twinsun heard of, the council deciding), 'after' (chapter 10 on and the epilogue);
// before chapter 4 nobody is here (the islands cannot be reached). Lines are text/islandpeople.js, said by
// story/islandpeople.js (by the chapter in progress).
//
// The rules (storylife.js): talk wins (a resident spoken to stops and turns); nothing is saved (the state is read from the
// chapter); a change of state moves a resident only out of sight (story/citizens.js). A stop is given by what it is at (an
// anchor in the island's own frame, from the planner's numbers: zislands.js planOf) and resolved where the island is
// built: the first place on the planner's walkable ground at that distance, clear of the pad, the board, the doors, the
// givers, the searches and the prompts (tests/island-people.mjs checks them). Out of their island they sleep (no update).
// Defined only once their island is built (no rig before), so an island never visited costs nothing.
import * as THREE from 'three';
import { SLOTS, ISLE_AT } from './zislands.js';
import { WalkNav } from './walknav.js';
import { Walkers } from './walkers.js';
import { WATER_FLOOR } from '../engine/physics.js';
import { otrHotelDoors, otrHotelExit } from './otrhotel.js';
import { ROOMS161 } from './rooms161.js';
import { HOTEL161_LIFE, BAR161_LIFE, relayRoom } from './rooms161i.js';   // (ROOMS-161i: the rooms at LBA2's size)
import { otrBarDoors } from './otrbar.js';
import { Kit, MAT, rbox, cyl } from './props.js';
import { skiff as eSkiff } from './props-esmer.js';   // (PLACES-164 §13: the skiff that waits off Knartas' harbour)
import { PLACES164 } from './places164.js';   // (PLACES-164 §13: Knartas' boat comes in by the light; Mosquibee's shuttle shadow)
import { isle1912 } from './isles1912/common.js';
import { NEW1912 as LD1912 } from './isles1912/liftdock.js';   // (ISLES-1912 the Lift Dock: the goods out of the ways)
import { NEW1912 as UG1912, ANCHORS as UG_A } from './isles1912/undergas.js';   // (ISLES-1912 Under Celebration: the pump engine moved, the second one cut)
import { STRAIGHT } from './straight2412.js';   // (?straight2412=old)
import { NEW1912 as PF1912, ANCHORS as PF_A } from './isles1912/platform.js';   // (ISLES-1912 the Platform: the mine and the lift moved)
import { STRAIGHT } from './straight2412.js';   // (?straight2412=old)
// ISLESTOPS-2112: two residents' stops on the planner's ground again after the islands as the original's (ISLES-1912): the
// porter's knock at the hotel's moved door stood 1 m off it, Quill's "boats" stop over the clouds where Knartas' basin
// now is; ?islestops2112=old: as before
const ISLESTOPS2112 = typeof location === 'undefined' || !/[?&]islestops2112=old\b/.test(location.search);
const UG_PUMP = UG_A.pump, UG_BOARD = { x: -40.08, z: -34.82 };

const PI = Math.PI;
const idx = (S, key) => S.chapters.findIndex((c) => c.key === key);
// the island's state of the story (null before chapter 4: the shuttle does not fly there yet)
export function islePhase(S) {
  if (!S || S.index < idx(S, 'dig')) return null;
  const k = S.cur?.key;
  if (k === 'evacuation' || k === 'council') return 'crisis';
  if (k === 'network' || k === 'shell' || k === 'core' || k === 'home') return 'after';
  return 'ord';
}
// the finer state the lines follow
export function lineState(S) {
  const k = S?.cur?.key;
  return k === 'evacuation' ? 'evac' : k === 'council' ? 'council' : k === 'home' ? 'home' : (k === 'network' || k === 'shell' || k === 'core') ? 'net' : 'ord';
}

// ISLES-BAR: who is at home indoors in which state of the story (lineState), with a reason the lines give
// (story/isleslife.js places their indoor selves in their rooms, ihomes.js; out here they are not there then):
//   Ulla shuts her stall while the council argues (nobody buys) and counts her stock at home; Mr Tanek cuts blankets for
//   Twinsun in his cutting room through the evacuation and the council; Mila waits by the radio for letters from Twinsun;
//   Mother Pudd keeps her stove going all day ("worry needs feeding", Nib says); Rudd watches the gas works' gauges while
//   the needle jumps; in the epilogue Obo stays in his first warm room and Nessa takes a day off at home
export const ISLE_HOME = { ot_ulla: ['council'], ot_tanek: ['evac', 'council'], kn_mother: ['evac', 'council'], pf_vill1: ['evac', 'council'], ug_gauge: ['evac', 'council'], ot_sweep: ['home'], kn_nets: ['home'] };
export const atHome = (id, S) => !!ISLE_HOME[id]?.includes(lineState(S)) && islePhase(S) != null;

// ------------------------------------------------------------------ stops (in the island's frame)
// at an anchor: stand d m from it (toward `dir`, absolute, or toward the pad), facing it; o.local [lx, lz] with o.ry: a place
// in the anchor's own frame (a stall's keeper behind its counter), tried first
const at = (id, ax, az, act, dur, o = {}) => ({ id, ax, az, act, dur, ...o });
// in the open at (x, z), facing a
const op = (id, x, z, a, act, dur, o = {}) => ({ id, ax: x, az: z, a, open: true, act, dur, ...o });
// a house door it goes in at (the nearest of the island's doors to x, z), gone `dur` s inside
const dr = (id, x, z, dur, o = {}) => ({ id, ax: x, az: z, door: true, act: 'knock', dur, ...o });
// a stall's keeper: behind the counter (the stall's local −z), facing out over it
const keep = (id, x, z, ry, act, dur, o = {}) => at(id, x, z, act, dur, { local: [0, -0.35], ry, face: ry, d: 1.6, ...o });
// (NO-AIR 3) a stall's keeper at her goods from the buyers' side of the counter, setting them out: the stall has no room
// behind its counter (its crates stand there: props-esmer.js stall), so the keeper's place above was never free and she
// was put down a stall's length off with nothing before her
// (the stall itself is found where the island's planner put it — zislands.js R.items, the nearest to the anchor — so the
//  place follows the stall when the plan moves)
const front = (id, x, z, ry, act, dur, o = {}) => at(id, x, z, act, dur, { local: [0.45, 1.6], ry, face: ry + PI, d: 1.9, stall: true, ...o });
// behind a stall, at the crates that stand there (kneeling to them: they are knee high)
const behind = (id, x, z, ry, act, dur, o = {}) => at(id, x, z, act, dur, { local: [-0.6, -1.3], ry, face: ry, d: 1.9, stall: true, ...o });

// ================================================================== the islands
// (each: its people { id, char, tint, color, speed, scale?, start, rounds: { ord, crisis?, after? } } and what its people
//  keep clear of besides the island's own handles: `avoid` [[x, z, r]] in its frame)
export const ISLE_PEOPLE = {
  // ---------------------------------------------------------------- Otringal: the plaza (fountain −5, 6.6; stalls; the pad 2.8, 17.8)
  otringal: { people: [
    { id: 'ot_ulla', char: 'nara', tint: '#fff2ea', color: '#f0a080', speed: 0.85, rounds: {
      ord: [front('ul_stall', -18.2, 11.3, 1.91, 'browse', [18, 26], { gest: ['nod'] }), behind('ul_crates', -18.2, 11.3, 1.91, 'tend', [5, 7], { carry: 'basket' }), front('ul_back', -18.2, 11.3, 1.91, 'put', [5, 8], { carry: null })],
      crisis: [front('ul_stall', -18.2, 11.3, 1.91, 'browse', [16, 22]), at('ul_post', 1.3, 6.7, 'stand', [6, 9], { gest: ['sigh'], d: 1.2 }), front('ul_back', -18.2, 11.3, 1.91, 'put', [5, 8])],
      // (the chat first: Mr Tanek starts at his second stop, so both begin there)
      after: [at('ul_chat', -7.5, 1.0, 'stand', [14, 20], { pair: 'otstall', mate: 'ot_tanek', dir: -PI / 2, d: 0.8 }), front('ul_stall', -18.2, 11.3, 1.91, 'browse', [18, 26], { gest: ['nod'] })],
    } },
    { id: 'ot_tanek', char: 'ztri2', tint: '#f6f2ff', color: '#b8b0f0', speed: 0.9, start: 1, rounds: {
      ord: [front('ta_stall', -14.2, 1.8, 1.09, 'browse', [18, 26]), at('ta_bench', -3.2, -4.7, 'rest', [5, 8], { d: 1.0 }), front('ta_cloth', -14.2, 1.8, 1.09, 'put', [6, 9], { gest: ['shrug'] })],
      crisis: [front('ta_stall', -14.2, 1.8, 1.09, 'browse', [14, 20]), at('ta_board', -1.7, 13.6, 'stand', [8, 12], { gest: ['sigh'], d: 1.7 })],
      after: [front('ta_stall', -14.2, 1.8, 1.09, 'browse', [18, 26]), at('ta_chat', -7.5, 1.0, 'stand', [14, 20], { pair: 'otstall', mate: 'ot_ulla', dir: PI / 2, d: 0.8 })],
    } },
    { id: 'ot_sweep', char: 'oku', tint: '#eef6ff', color: '#a8c8e8', speed: 0.75, rounds: {
      ord: [at('sw_b1', -8, 9.4, 'rest', [8, 12]), at('sw_fount', -5, 6.6, 'dip', [5, 7], { d: 2.2 }), at('sw_b2', 9.8, 7.8, 'rest', [8, 12]), at('sw_b3', -11.7, 1.3, 'rest', [8, 12], { gest: ['sigh'] })],
    } },
    { id: 'ot_porter', char: 'xil', tint: '#fff6e0', color: '#e8c070', speed: 1.1, rounds: {
      ord: [at('po_pad', 2.8, 17.8, 'stand', [8, 12], { carry: 'case', d: 4.2, dir: -PI / 2 }), dr('po_hotel', -15.4, -5.4, [6, 10], { carry: null }), at('po_fount', -5, 6.6, 'stand', [4, 6], { d: 2.4 })],
      crisis: [at('po_pad', 2.8, 17.8, 'stand', [14, 20], { d: 4.2, dir: -PI / 2, gest: ['shrug'] }), dr('po_hotel', -15.4, -5.4, [8, 12])],
    } },
  ] },
  // ---------------------------------------------------------------- Knartas: the harbour (pad −23.8, −41.8; HARBOUR −15.8, −16.8)
  knartas: { people: [
    // (ISLESTOPS-2112: Quill's boats stop on the quay by the skiff's tie, facing it)
    { id: 'kn_quill', char: 'oku', tint: '#e8f4ff', color: '#90b8e0', speed: 0.8, rounds: {
      ord: [at('qu_boats', -20.6, -30.4, 'stand', [12, 18], ISLESTOPS2112 && isle1912('knartas') ? { d: 4.6, dir: PI / 2, gest: ['nod'] } : { d: 2.6, gest: ['nod'] }), at('qu_light', -15.8, -16.8, 'stand', [10, 14], { d: 1.0, gest: ['sigh'] }), at('qu_bench', -14.3, -35.8, 'stand', [6, 9])],
    } },
    { id: 'kn_nets', char: 'nara_c', tint: '#f0fff4', color: '#a0e0b8', speed: 0.85, rounds: {
      ord: [at('ne_rack1', -29.8, -38.3, 'browse', [18, 26], { d: 1.0 }), at('ne_crate', -17.3, -40.3, 'put', [5, 7], { carry: 'basket', d: 1.0, dir: PI }), at('ne_rack2', -11.8, -41.8, 'browse', [16, 22], { d: 1.0, carry: null })],
    } },
    { id: 'kn_fisher', char: 'keeper', tint: '#f4eadc', color: '#d0b088', speed: 0.9, start: 1, rounds: {
      ord: [at('fi_skiff', -12.5, -48.8, 'tend', [12, 18], { d: 2.4 }), at('fi_barrel', -11.2, -19.7, 'dip', [5, 7], { carry: 'can', d: 0.9, dir: -PI / 2 }), at('fi_crates', -13.3, -16.8, 'put', [5, 7], { carry: null, d: 1.0, dir: PI / 2 })],
    } },
    { id: 'kn_mother', char: 'nara_b', tint: '#fff0f6', color: '#f0b0d0', speed: 0.85, rounds: {
      ord: [at('mo_crates', -9.1, -22.3, 'tend', [6, 9], { carry: 'basket', d: 1.2, dir: PI }), dr('mo_home', 18.7, -17.5, [10, 14], { carry: null }), at('mo_bench', 9.7, -16.8, 'stand', [8, 12], { d: 1.0 })],
    } },
    { id: 'kn_kid', char: 'xil', scale: 0.72, tint: '#fff8e8', color: '#f0d890', speed: 1.35, rounds: {
      ord: [at('ki_boats', -20.6, -30.4, 'stand', [6, 9], { d: 3.4, dir: PI / 2 }), at('ki_dad', -12.5, -48.8, 'stand', [5, 8], { d: 3.6 }), at('ki_bench', -15.8, -13.3, 'stand', [5, 7], { d: 1.0 })],
    } },
  ], avoid: [[-17.3, -20.6, 1.6]] },   // (the quay light: its prompt)
  // ---------------------------------------------------------------- Mosquibee Island: the meadow (great hive 27.3, −11.4; Bzzra's stall 31.7, −13.8)
  mosquibee: { people: [
    { id: 'mb_bzzra', char: 'zbee2', tint: '#fff4d8', color: '#f0c050', speed: 0.8, rounds: {
      ord: [at('bz_great', 27.3, -11.4, 'browse', [14, 20], { d: 2.2, dir: PI }), keep('bz_stall', 31.7, -13.8, -2.68, 'put', [10, 14]), at('bz_hive', 29.7, -19.8, 'tend', [8, 12], { d: 1.0, gest: ['shrug'] })],
    } },
    { id: 'mb_tend1', char: 'zbee1_b', tint: '#fff8e0', color: '#e8c060', speed: 0.95, rounds: {
      ord: [at('t1_hive', 17.7, -13.8, 'tend', [10, 14], { d: 1.0 }), at('t1_bed', 26.2, -17.3, 'tend', [6, 9], { carry: 'can', d: 1.0 }), at('t1_honey', 21.7, -6.3, 'put', [5, 7], { carry: null, d: 1.0 })],
    } },
    { id: 'mb_tend2', char: 'zbee1', tint: '#f0ffe8', color: '#b0e090', speed: 0.95, start: 1, rounds: {
      ord: [at('t2_hive', 21.2, -15.3, 'tend', [10, 14], { d: 1.0 }), at('t2_bed', 28.2, -23.3, 'tend', [6, 9], { carry: 'can', d: 1.0 }), at('t2_hive2', 31.2, -16.3, 'tend', [8, 12], { d: 1.0, carry: null })],
    } },
    // NPCS-179: Queen Astrid, LBA2's Mosquibee queen, who kept her people free of the Emperor: by her great hive, then a
    // look at the hives Bzzra's tenders keep (her lines move with the islands' states: story/islandpeople.js)
    { id: 'mb_astrid', char: 'zbee2', colors: { tunic: '#7a2a7a', tunicTrim: '#7a2a7a' }, kit: ['bigCrown'], tint: '#ffffff', color: '#d0a0e0', speed: 0.6, rounds: {
      ord: [at('as_great', 27.3, -11.4, 'stand', [24, 36], { d: 2.8, dir: 0, gest: ['nod'] }), at('as_hives', 29.7, -19.8, 'stand', [12, 18], { d: 1.8, dir: PI / 2 })],
    } },
    { id: 'mb_flier', char: 'zbee1', tint: '#e8f0ff', color: '#a0b8f0', speed: 1.1, rounds: {
      ord: [at('fl_crates', 33.2, -35.8, 'put', [5, 7], { carry: 'crate', d: 1.0 }), at('fl_stall', 31.7, -13.8, 'put', [5, 7], { carry: null, d: 2.0, dir: -PI / 2 }), at('fl_view', 26.3, -29.8, 'stand', [6, 9], { d: 1.2 })],
    } },
  ] },
  // ---------------------------------------------------------------- the Mosquibee Orchard (cloud catcher 0, 0; press house door 8.1, 27.5)
  orchard: { people: [
    { id: 'or_pell', char: 'oku', tint: '#fff0dc', color: '#e8b070', speed: 0.8, rounds: {
      // (his round keeps to the press yard's west side: the press house's giver, by its door, stays out of talk reach)
      ord: [at('pe_crates', -0.4, 15.6, 'tend', [16, 22], { d: 1.0, dir: -PI / 2, gest: ['nod'] }), at('pe_crates2', -4.4, 18.1, 'tend', [6, 9], { d: 1.0 }), at('pe_bed', -1.4, 13.1, 'tend', [6, 9], { d: 1.4, dir: -PI / 2 })],
    } },
    { id: 'or_pick1', char: 'nara_c', tint: '#fffbe6', color: '#f0d880', speed: 0.9, rounds: {
      ord: [at('p1_bed', -3.9, 7.6, 'tend', [10, 14], { d: 1.4 }), at('p1_bed2', 4.6, 7.6, 'tend', [10, 14], { d: 1.4, carry: 'basket' }), at('p1_crates', -4.4, 18.1, 'tend', [5, 7], { carry: null, d: 1.0 })],
    } },
    { id: 'or_pick2', char: 'xil', tint: '#f2ffee', color: '#a8e0a0', speed: 0.9, start: 1, rounds: {
      ord: [at('p2_bed', -1.4, 13.1, 'tend', [10, 14], { d: 1.4 }), at('p2_bed2', -7.9, 14.1, 'tend', [10, 14], { d: 1.4, carry: 'basket' }), at('p2_honey', 1.6, 15.6, 'tend', [5, 7], { carry: null, d: 1.0 })],
    } },
    { id: 'or_carter', char: 'zbee2_b', tint: '#e8f4ff', color: '#a0c0f0', speed: 1.05, rounds: {
      ord: [at('ca_crates', -0.4, 15.6, 'put', [5, 7], { carry: 'crate', d: 1.6, dir: -PI / 2 }), at('ca_pad', -21.9, 2.1, 'stand', [5, 7], { carry: null, d: 4.2, dir: PI / 2, gest: ['shrug'] }), at('ca_bench', -9.9, -4.9, 'stand', [6, 9], { d: 1.0 })],
    } },
  ] },
  // ---------------------------------------------------------------- Celebration: the plaza round the figure (2.2, 0.6; base 3.6 m)
  celebration: { people: [
    { id: 'ce_steward', char: 'ztri1', tint: '#fff0f6', color: '#f0a8c8', speed: 0.85, rounds: {
      ord: [at('st_post', 3, 9.1, 'stand', [12, 18], { d: 1.0, gest: ['nod'] }), op('st_figure', -2.8, -4.6, 0.9, 'stand', [8, 12]), at('st_pole', -6.9, -0.9, 'stand', [6, 9], { d: 1.0 })],
    } },
    { id: 'ce_dancer1', char: 'nara', tint: '#ffe8f4', color: '#f0a0c8', speed: 1.0, rounds: {
      ord: [op('d1_dance', -3.6, 4.6, 2.3, 'stand', [16, 22], { pair: 'celdance', mate: 'ce_dancer2' }), op('d1_look', 7.4, -5.6, -0.8, 'stand', [6, 9])],
    } },
    { id: 'ce_dancer2', char: 'xil', tint: '#f0ecff', color: '#c0b0f0', speed: 1.0, rounds: {
      ord: [op('d2_dance', -2.4, 3.6, -0.9, 'stand', [16, 22], { pair: 'celdance', mate: 'ce_dancer1' }), op('d2_bench', -6.6, -5.4, 0.7, 'stand', [6, 9])],
    } },
    { id: 'ce_lanterns', char: 'zbee2_b', tint: '#fff6e0', color: '#f0c070', speed: 0.8, rounds: {
      ord: [at('la_stand', -4.45, 2.55, 'browse', [18, 26], { d: 1.0, dir: 2.0 + PI }), at('la_pole', -4.93, 1.81, 'reachHigh', [5, 8], { d: 0.6, dir: -2.57 })],
    } },
  ], avoid: [[2.2, 0.6, 5.0]] },   // (the figure's base)
  // ---------------------------------------------------------------- Under Celebration: the gas works (GAS WORKS −18.8, −24.3; PUMP HOUSE −16.8, −32.8)
  // (ISLES-1912: the fitter tends the pump engine where it now stands (isles1912/undergas.js ANCHORS.pump); the second
  //  engine, by which the foreman browsed, is cut: he reads the departures board by the shuttle instead (zislands.js's
  //  board, at (-40.08, -34.82)); ?isles1912undergas=old: as before)
  undergas: { people: [
    { id: 'ug_foreman', char: 'zmole1', tint: '#f0f0ff', color: '#b0b0e0', speed: 0.75, rounds: {
      ord: [at('uf_works', -18.8, -24.3, 'stand', [12, 18], { d: 1.0, gest: ['nod'] }), UG1912 ? at('uf_board', UG_BOARD.x, UG_BOARD.z, 'browse', [8, 12], { d: 1.4 }) : at('uf_pump', -30.3, -34.3, 'browse', [8, 12], { d: 1.4 }), at('uf_sign', -22.3, -26.3, 'stand', [5, 8], { d: 1.2 })],
    } },
    { id: 'ug_fitter', char: 'zmole1_b', tint: '#fff0e6', color: '#e0b090', speed: 0.8, start: 1, rounds: {
      ord: [at('fi_pump', UG_PUMP.x, UG_PUMP.z, 'tend', [14, 20], { d: 1.6 }), at('fi_holder', -12.5, -33, 'tend', [8, 12], { d: 3.2 })],
    } },
    { id: 'ug_carrier', char: 'zmole2_b', tint: '#fff8f0', color: '#f0c0a0', speed: 0.8, rounds: {
      ord: [at('ca_a', -29.3, -31.3, 'put', [5, 7], { carry: 'crate', d: 1.0 }), at('ca_b', -14.8, -23.3, 'put', [5, 7], { carry: null, d: 1.0 }), at('ca_barrel', -24.3, -30.8, 'dip', [5, 7], { d: 0.9 })],
    } },
    { id: 'ug_gauge', char: 'zmole2_b', tint: '#eef8ff', color: '#a0c8e0', speed: 0.8, rounds: {
      ord: [at('ga_holder', -24, -41, 'stand', [10, 14], { d: 3.2, gest: ['nod'] }), at('ga_holder2', -12.5, -33, 'draw', [10, 14], { d: 3.2, dir: 0, hold: null }), at('ga_crates', -18.3, -41.8, 'stand', [5, 7], { d: 1.0 })],
    } },
  ] },
  // ---------------------------------------------------------------- the Platform: the Wannies' village and mine (spots: zislands.js R.wannie.npcSpots)
  // (ISLES-1912: the miners and the foreman work where the mine, the lift and their goods now stand (isles1912/platform.js);
  //  ?isles1912platform=old: as before)
  platform: { people: [
    { id: 'pf_foreman', char: 'zmole1', tint: '#f8f0e0', color: '#d8c090', speed: 0.75, rounds: {
      ord: [op('pfo_yard', 29.2, -25.0, PI, 'stand', [12, 18], { gest: ['nod'] }), ...(PF1912 ? [at('pfo_crates', 16.3, -24.0, 'browse', [6, 9], { d: 1.2, dir: PI / 2 }), at('pfo_lift', PF_A.lift.x, PF_A.lift.z, 'stand', [6, 9], { d: 2.8, dir: 0 })] : [at('pfo_crates', 18.2, -22.8, 'browse', [6, 9], { d: 1.0, dir: PI }), at('pfo_lift', 27.3, -21.9, 'stand', [6, 9], { d: 2.6, dir: -PI / 2 })])],
    } },
    { id: 'pf_miner1', char: 'zmole1_b', tint: '#e6e2f0', color: '#a8a0c8', speed: 0.85, rounds: {
      ord: PF1912 ? [at('m1_mine', PF_A.mine.x, PF_A.mine.z, 'tend', [12, 18], { d: 3.8, dir: PI / 2 + 0.4, carry: 'crate' }), at('m1_crates', 16.3, -30.6, 'put', [5, 7], { carry: null, d: 1.2, dir: PI / 2 })]
        : [at('m1_mine', 27.5, -9.5, 'tend', [12, 18], { d: 3.6, dir: -PI / 2 + 0.4, carry: 'crate' }), at('m1_crates', 18.2, -22.8, 'put', [5, 7], { carry: null, d: 1.0, dir: 0 })],
    } },
    { id: 'pf_miner2', char: 'zmole1_b', tint: '#f0e6dc', color: '#c8a888', speed: 0.85, start: 1, rounds: {
      ord: PF1912 ? [at('m2_mine', PF_A.mine.x + 3.9, PF_A.mine.z, 'tend', [12, 18], { d: 1.4, dir: PI / 2 }), at('m2_barrel', 16.5, -38.9, 'dip', [5, 7], { d: 1.4, dir: PI / 2 })]
        : [at('m2_mine', 27.5, -9.5, 'tend', [12, 18], { d: 3.6, dir: -PI / 2 - 0.5 }), at('m2_barrel', 31.5, -15.6, 'dip', [5, 7], { d: 0.9, dir: 0 })],
    } },
    { id: 'pf_vill1', char: 'zmole2', tint: '#fff4ec', color: '#f0c8a8', speed: 0.8, rounds: {
      ord: [at('v1_bench', 32.2, 8.2, 'stand', [10, 14], { d: 1.0 }), dr('v1_home', 27.3, 7.9, [10, 14]), at('v1_barrel', 30.2, 15.7, 'tend', [5, 7], { d: 1.2 })],
    } },
    { id: 'pf_vill2', char: 'zmole2', tint: '#eefcff', color: '#a8e0e8', speed: 0.8, start: 1, rounds: {
      ord: [op('v2_door', 40.7, 14.5, PI / 2, 'stand', [8, 12]), at('v2_crates', 43.7, 12.7, 'tend', [5, 7], { carry: 'basket', d: 1.0 }), at('v2_bench', 32.2, 8.2, 'stand', [5, 7], { carry: null, d: 1.6, gest: ['nod'] })],
    } },
    { id: 'pf_chaplain', char: 'zmole1', tint: '#fffaf0', color: '#e8e0c8', speed: 0.7, rounds: {
      ord: [op('ch_terrace', 36.6, 28.0, PI / 2, 'stand', [14, 20], { gest: ['sigh'] }), at('ch_bell', 38.3, 29.8, 'stand', [8, 12], { d: 1.3, gest: ['sigh'] })],
    } },
  ] },
  // ---------------------------------------------------------------- the Lift Dock (LIFT −4.9, 12.1; CARGO DOCK 9.6, 6.6; the pad −17.4, 14.6)
  // (ISLES-1912: at the goods where they now stand (isles1912/liftdock.js), out of the ways; the lift's operator between the
  //  two ways over the long deck; ?isles1912liftdock=old: as before)
  liftdock: { people: [
    { id: 'ld_op', char: 'keeper', tint: '#f0f6ff', color: '#a8c0e8', speed: 0.75, rounds: {
      ord: [...(LD1912 ? [op('op_lift', -7.0, 13.3, 2.7, 'stand', [14, 20], { gest: ['sigh'] }), at('op_crates', 0.78, 10.62, 'browse', [6, 9], { d: 1.0, dir: 0 })] : [at('op_lift', -4.9, 12.1, 'stand', [14, 20], { d: 0.6, gest: ['sigh'] }), at('op_crates', -0.4, 13.6, 'browse', [6, 9], { d: 1.0 })])],
    } },
    { id: 'ld_crane', char: 'ztri1', tint: '#f6fff0', color: '#b8e0a0', speed: 0.85, rounds: {
      ord: [at('cr_dock', 9.4, 3.3, 'tend', [14, 20], { d: 2.0, dir: 0 }), ...(LD1912 ? [at('cr_crates', 8.21, 10.38, 'stand', [6, 9], { d: 1.7, dir: PI })] : [at('cr_crates', 7.6, 14.6, 'stand', [6, 9], { d: 1.2 })])],
    } },
    { id: 'ld_load1', char: 'oku', tint: '#fff4e8', color: '#e8c0a0', speed: 0.95, rounds: {
      ord: [...(LD1912 ? [at('l1_a', 10.15, 14.9, 'put', [4, 6], { carry: 'crate', d: 1.3, dir: -PI / 2 }), at('l1_b', -2.5, 17.1, 'draw', [4, 6], { carry: null, d: 1.0, dir: PI, hold: null }), at('l1_rest', 3.7, 12.9, 'stand', [5, 7], { d: 1.4, dir: PI / 2 })] : [at('l1_a', 7.6, 14.6, 'put', [4, 6], { carry: 'crate', d: 1.0 }), at('l1_b', -2.4, 16.1, 'draw', [4, 6], { carry: null, d: 1.0, hold: null }), at('l1_rest', 3.6, 14.6, 'stand', [5, 7], { d: 1.4 })])],
    } },
    { id: 'ld_load2', char: 'zbee1_b', tint: '#fff0f0', color: '#f0a8a8', speed: 1.05, start: 1, rounds: {
      ord: [...(LD1912 ? [at('l2_a', 3.7, 12.9, 'put', [4, 6], { carry: 'crate', d: 1.2, dir: -PI / 2 }), at('l2_b', -10.3, 13.2, 'put', [4, 6], { carry: null, d: 1.1, dir: -PI / 2 })] : [at('l2_a', 3.6, 14.6, 'put', [4, 6], { carry: 'crate', d: 1.0 }), at('l2_b', -11.9, 13.6, 'put', [4, 6], { carry: null, d: 1.0 })])],
    } },
  ] },
  // ---------------------------------------------------------------- the Old Watch (tower 9.9, −18; telescope 9.4, 15.8)
  oldwatch: { people: [
    { id: 'ow_oumi', char: 'oku', tint: '#f6f0ff', color: '#c8b8f0', speed: 0.7, rounds: {
      ord: [at('va_scope', 9.4, 15.8, 'stand', [16, 22], { d: 2.6, dir: PI, gest: ['nod'] }), at('va_bench', 0.8, 14.3, 'stand', [10, 14], { d: 1.0 })],
    } },
    { id: 'ow_mason', char: 'ztri2', tint: '#fff0e0', color: '#e0b890', speed: 0.85, rounds: {
      ord: [at('ma_tower', 9.9, -18, 'tend', [14, 20], { d: 3.4 }), at('ma_dome', 14.6, -12.9, 'tend', [8, 12], { d: 1.6, dir: -PI / 2, carry: 'crate' }), at('ma_back', 9.9, -18, 'put', [5, 7], { d: 3.6, carry: null })],
    } },
    { id: 'ow_sketch', char: 'nara_c', tint: '#eefcf4', color: '#a8e0c8', speed: 0.85, rounds: {
      ord: [at('sk_post', 11.5, -11.7, 'stand', [16, 22], { d: 1.0 }), at('sk_bench', -3.2, 5.8, 'stand', [10, 14], { d: 1.0 })],
    } },
    { id: 'ow_kid', char: 'xil', scale: 0.72, tint: '#fff4f0', color: '#f0c0b0', speed: 1.4, rounds: {
      ord: [at('kd_tower', 9.9, -18, 'stand', [5, 8], { d: 4.4, dir: PI }), at('kd_scope', 9.4, 15.8, 'stand', [5, 8], { d: 3.0, dir: -PI / 2 }), at('kd_bench', -3.2, 5.8, 'stand', [4, 6], { d: 1.4 })],
    } },
  ], avoid: [[8.8, 13.3, 1.7]] },   // (the telescope's prompt: its TELESCOPE spot)
};
export const ISLE_IDS = Object.fromEntries(Object.entries(ISLE_PEOPLE).map(([n, I]) => ['isle_' + n, I.people.map((p) => p.id)]));
// the islands' own handles for the story (world coordinates, filled as each is built): the quay light, the beacon, the
// clapper, the cache the telescope shows
export const ISLE_THINGS = {};

// ------------------------------------------------------------------ resolving the stops where the island is built
const origin = (name) => ISLE_AT(SLOTS.indexOf(name));
function avoidList(R, name, o) {
  const out = [];
  if (R.pad) out.push({ x: R.pad.x, z: R.pad.z, r: 3.7 });
  if (R.board) out.push({ x: R.board.x, z: R.board.z, r: 2.0 });
  for (const d of R.shutDoors || []) out.push({ x: d.x, z: d.z, r: 1.5 });
  for (const g of R.givers || []) out.push({ x: g.x, z: g.z, r: 3.6 });   // (well out of talk reach, 2.6 m: a hop by a giver is not taken for a talk)
  for (const s of R.searches || []) if (s.x != null) out.push({ x: s.x, z: s.z, r: 1.6 });
  for (const [x, z, r] of ISLE_PEOPLE[name]?.avoid || []) out.push({ x: o.x + x, z: o.z + z, r });
  for (const t of Object.values(ISLE_THINGS[name] || {})) if (t?.x != null && t.prompt) out.push({ x: t.x, z: t.z, r: 1.6 });
  return out;
}
let NAV = null;
const navOf = (game) => (NAV && NAV.game === game ? NAV : (NAV = new WalkNav(game)));
function resolveStop(game, R, s, o, avoid) {
  const nav = navOf(game); let ax = o.x + s.ax, az = o.z + s.az;
  // (a stall's keeper: the stall where the island's planner put it, the nearest within 6 m of the anchor, and its heading)
  if (s.stall) { let best = null; for (const it of R.items || []) if (it.kind === 'stall') { const d = Math.hypot(it.x - ax, it.z - az); if (d < 6 && (!best || d < best.d)) best = { it, d }; } if (best) { ax = best.it.x; az = best.it.z; s = { ...s, ry: best.it.ry, face: s.face === s.ry ? best.it.ry : best.it.ry + PI }; } }
  const ok = (x, z) => nav.walkable(x, z) && avoid.every((q) => Math.hypot(q.x - x, q.z - z) > q.r);
  const out = { id: s.id, act: s.act, dur: s.dur };
  for (const k of ['carry', 'gest', 'pair', 'mate', 'hold']) if (s[k] !== undefined) out[k] = s[k];   // (hold: GAR-613, props613.js)
  if (s.door) {
    // the nearest of the island's doors: the slot in front of it (as storylife.js DOOR)
    let best = null; for (const d of R.shutDoors || []) { const dd = Math.hypot(d.x - ax, d.z - az); if (!best || dd < best.dd) best = { d, dd }; }
    if (best && best.dd < 6) { const d = best.d; return { ...out, x: d.x + Math.sin(d.ry) * 1.05, z: d.z + Math.cos(d.ry) * 1.05, a: d.ry + PI, door: { x: d.x, z: d.z } }; }
    return { ...out, act: 'stand', ...near(nav, ok, ax, az, 0, 0.0) };
  }
  if (s.open) { const p = near(nav, ok, ax, az, 0, 0); return { ...out, x: p.x, z: p.z, a: s.a }; }
  const towardPad = R.pad ? Math.atan2(R.pad.x - ax, R.pad.z - az) : 0;
  const base = s.dir ?? towardPad, d0 = s.d ?? 1.1;
  if (s.local) {
    const [lx, lz] = s.local, c = Math.cos(s.ry), sn = Math.sin(s.ry);
    const x = ax + lx * c + lz * sn, z = az - lx * sn + lz * c;
    if (ok(x, z)) return { ...out, x, z, a: s.face ?? s.ry };
  }
  for (const d of [d0, d0 + 0.4, d0 + 0.9, d0 + 1.5]) for (let k = 0; k < 12; k++) {
    const a = base + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (PI / 6), x = ax + Math.sin(a) * d, z = az + Math.cos(a) * d;
    if (ok(x, z)) return { ...out, x, z, a: Math.atan2(ax - x, az - z) };
  }
  const p = near(nav, ok, ax, az, 0, 0);
  return { ...out, x: p.x, z: p.z, a: Math.atan2(ax - p.x, az - p.z), unresolved: true };
}
// the nearest acceptable point to (x, z): rings out to 4 m
function near(nav, ok, x, z) {
  if (ok(x, z)) return { x, z };
  for (let r = 0.5; r <= 4; r += 0.5) for (let k = 0; k < 16; k++) { const a = (k / 16) * PI * 2, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; if (ok(px, pz)) return { x: px, z: pz }; }
  return { x, z, unresolved: true };
}
// the hotel's door (its house on the plaza) and the slot outside it; the bar's door (the harbour house)
function hotelDoor() { const d = otrHotelDoors()?.[0], e = otrHotelExit('otrhotel-out'); return d && e ? { x: d.x, z: d.z, out: e } : null; }
function barDoor() { const d = otrBarDoors()?.[0]; return d ? { x: d.x, z: d.z } : null; }

// every island resident's definition (story/citizens.js npcDefs): only for an island that is built (its rig is made then)
export function isleDefs(game) {
  const out = [];
  for (const [name, I] of Object.entries(ISLE_PEOPLE)) {
    const area = 'isle_' + name, R = game.regions?.built(area);
    if (!R) continue;
    // (an island whose walks are decks over the clouds, as the Lift Dock's and Knartas's quay: the level people walk at,
    //  as Zeelich's floor bricks: storylife.js; the street's planner and the stops' own)
    if (R._isleLevel === undefined) { const P = game.physics, th = R.pad ? P.terrain.heightAt(R.pad.x, R.pad.z) : 0, o = origin(name); R._isleLevel = R.pad && th < WATER_FLOOR - 1 ? { x0: o.x - 75, x1: o.x + 75, y: R.pad.y } : null; }
    if (R._isleLevel) { const L = R._isleLevel; for (const nv of [navOf(game), (game.walkers ||= new Walkers(game)).nav]) nv.addLevel(L.x0, L.x1, L.y); }
    if (!R._isleStops) {
      dressIsle(game, name);   // (its things first: their prompts are kept clear of)
      const o = origin(name), avoid = avoidList(R, name, o), hd = name === 'otringal' ? hotelDoor() : null, bd = name === 'otringal' ? barDoor() : null;
      if (hd) avoid.push({ x: hd.x, z: hd.z, r: 1.5, door: true });
      if (bd) avoid.push({ x: bd.x, z: bd.z, r: 1.5, door: true });
      R._isleStops = {};
      for (const p of I.people) {
        R._isleStops[p.id] = Object.fromEntries(Object.entries(p.rounds).map(([k, st]) => [k, st.map((s) => {
          // (the porter goes in at the hotel's own door)
          if (s.door && hd && s.id === 'po_hotel') {
            let x = hd.out.x, z = hd.out.z, a = hd.out.a + PI;
            // (ISLESTOPS-2112: the slot outside the door off the planner's ground: the nearest of it, facing the door)
            if (ISLESTOPS2112) { const nv = navOf(game); if (!nv.walkable(x, z)) { const q = near(nv, (px, pz) => nv.walkable(px, pz), x, z); if (!q.unresolved) { x = q.x; z = q.z; a = Math.atan2(hd.x - x, hd.z - z); } } }
            return { id: s.id, act: 'knock', dur: s.dur, ...(s.carry !== undefined ? { carry: s.carry } : {}), x, z, a, door: { x: hd.x, z: hd.z } };
          }
          return resolveStop(game, R, s, o, avoid);
        })]));
      }
    }
    for (const p of I.people) {
      const rounds = R._isleStops[p.id];
      const full = { ord: rounds.ord, crisis: rounds.crisis || rounds.ord, after: rounds.after || rounds.ord };
      const s0 = full.ord[(p.start || 0) % full.ord.length];
      out.push({ id: p.id, name: 'n_' + p.id, char: p.char, tint: p.tint, speed: p.speed, color: p.color, scale: p.scale, ...(p.colors ? { colors: p.colors, dress: 0 } : {}), ...(p.kit ? { kit: p.kit } : {}), ambient: true, story: true, isle: name, area, start: p.start || 0,
        phase: (f, S) => (atHome(p.id, S) ? null : islePhase(S)), rounds: full, round: full.ord, x: s0.x, z: s0.z, angle: s0.a ?? 0 });
    }
  }
  return out;
}
// (the key the cast list is rebuilt on: which islands are built)
export const islesKey = (game) => Object.keys(ISLE_PEOPLE).map((n) => (game.regions?.built('isle_' + n) ? 1 : 0)).join('');

// ================================================================== Otringal's rooms (roomlife.js ROOMS: the room's own frame)
// the bar (otrbar.js: 20 × 14 m; the raised floor at the back left 0.6 m up, x −10…−1.4, z −7…−3; the L-shaped counter at
// the front left, its long arm x −7.4…−2.8 at z 4.6 with the stools before it at z 5.4: the keeper's side is the room's);
// the hotel's lobby (otrhotel.js: 22 × 16 m; the back strip 0.9 m up to z −2.8 with the members' desks at z −5.8, the
// clerk behind them; the lounge and the pool on the floor below)
const ROOM_WHEN = (f, S) => islePhase(S) != null;
const RD = (id, x, z, a, act, dur, o = {}) => ({ id, x, z, a, act, dur, ...o });
export const OTRBAR_ROOM = {
  floors: [{ x0: -9.7, x1: -1.5, z0: -6.9, z1: -3.1, y: 0.6 }, { x0: -9.7, x1: 9.7, z0: -6.7, z1: 6.7, y: 0 }],   // (the raised floor first: a point is on the first floor that holds it)
  people: [
    { id: 'ot_keep', char: 'clerk_b', tint: '#eafff2', color: '#a8e0c0', speed: 0.8, start: 0, stays: true, when: ROOM_WHEN, stops: [
      RD('bk_counter', -5.6, 3.5, 0, 'browse', [14, 20], { gest: ['nod'] }), RD('bk_urns', -3.9, 3.5, 0, 'put', [6, 9]),
    ] },
    { id: 'ot_boss', char: 'councilChair', tint: '#ffe6ea', color: '#f0a0b0', speed: 0.7, start: 0, stays: true, when: ROOM_WHEN, stops: [
      RD('bo_rail', -4.1, -3.9, 0, 'stand', [16, 24], { gest: ['shrug'] }), RD('bo_corner', -7.0, -3.9, 0, 'stand', [10, 14]),
    ] },
  ],
};
export const OTRHOTEL_ROOM = {
  floors: [{ x0: -10.7, x1: 10.7, z0: -7.7, z1: -2.95, y: 0.9 }, { x0: -10.7, x1: -5.1, z0: -2.95, z1: 2.5, y: 0.9 }, { x0: -10.7, x1: 10.7, z0: -7.7, z1: 7.7, y: 0 }],
  people: [
    { id: 'ot_clerk', char: 'clerk', tint: '#fff2fa', color: '#e8b8d8', speed: 0.8, start: 0, stays: true, when: ROOM_WHEN, stops: [
      RD('hc_desk', 1.2, -6.9, 0, 'browse', [16, 22]), RD('hc_desk2', -2.6, -6.9, 0, 'put', [6, 9], { gest: ['nod'] }),
    ] },
    { id: 'ot_guest', char: 'zbee2', tint: '#fff6e4', color: '#f0c890', speed: 0.8, start: 0, stays: true, when: ROOM_WHEN, stops: [
      RD('hg_pool', 2.4, 2.2, 0, 'stand', [14, 20], { gest: ['sigh'] }), RD('hg_lounge', -1.6, 1.4, PI, 'stand', [10, 14]),
    ] },
  ],
};
if (ROOMS161) { relayRoom(OTRHOTEL_ROOM, HOTEL161_LIFE); relayRoom(OTRBAR_ROOM, BAR161_LIFE); }   // (ROOMS-161i: the rooms' floors and stops at their new size)
export const ISLE_ROOM_IDS =['ot_keep', 'ot_boss', 'ot_clerk', 'ot_guest'];

// ================================================================== the islands' things (built once with the island)
// Knartas's quay light (a post and its lamp house, the lens missing until it is fitted), the beacon clamped on the
// Orchard's cloud catcher (a ball target), the Platform's bell clapper by the ore cart, the crate on the Orchard's far side
// that the Old Watch's telescope shows. Small own meshes (each lamp its own material: it lights), shared geometry.
const geo = {};
const G = (k, f) => (geo[k] ||= f());
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
function lampHouse(group, x, y, z, { post = 3.2, color = '#fff0b0' } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); group.add(g);
  const iron = mat('#4a4c54', { metalness: 0.5, roughness: 0.5 });
  const p = new THREE.Mesh(G('lpost', () => new THREE.CylinderGeometry(0.07, 0.1, post, 8)), iron); p.position.y = post / 2; g.add(p);
  const cap = new THREE.Mesh(G('lcap', () => new THREE.ConeGeometry(0.34, 0.3, 8)), mat('#2f6a72')); cap.position.y = post + 0.62; g.add(cap);
  const lensM = mat('#5a5a60', { emissive: '#000000', emissiveIntensity: 1.4, transparent: true, opacity: 0.85 }); lensM.userData.keep315 = true;   // (LAMPS-315: a state shown by its glow, not a lamp: not put out by day)
  const lens = new THREE.Mesh(G('llens', () => new THREE.CylinderGeometry(0.24, 0.24, 0.42, 10)), lensM); lens.position.y = post + 0.26; g.add(lens);
  const base = new THREE.Mesh(G('lbase', () => new THREE.CylinderGeometry(0.28, 0.28, 0.08, 10)), iron); base.position.y = post + 0.02; g.add(base);
  return { g, set(on) { lensM.color.set(on ? color : '#5a5a60'); lensM.emissive.set(on ? color : '#000000'); }, top: y + post + 0.26 };
}
// (NO-AIR 3) the islands' small things their people's hands were missing: one Kit an island (merged per material, flat
// colours in one vertex-coloured mesh), each with a low solid collider. In the island's own frame.
const FLAT = (c) => MAT.flat(c, 0.85), BOX = (w, h, d) => rbox(w, h, d, 0);
// the lantern seller's stand: a plank on two trestles, paper lanterns set out on it, a string of two on a pole at its end
const lanternStand = (k) => {
  const wood = MAT.wood('dark');
  k.add(BOX(1.3, 0.05, 0.55), MAT.planks('honey'), 0, 0.78, 0);
  for (const sx of [-1, 1]) { k.add(BOX(0.06, 0.76, 0.5), wood, sx * 0.5, 0.38, 0); }
  const cols = ['#f0c040', '#e8608a', '#3fa8b8', '#f0a050', '#9a5ac8'];
  for (let i = 0; i < 5; i++) { const x = -0.5 + i * 0.25, z = i % 2 ? 0.12 : -0.1, h = 0.2 + (i % 3) * 0.04; k.add(cyl(0.075, 0.075, h, 8), FLAT(cols[i]), x, 0.805 + h / 2, z); k.add(cyl(0.05, 0.05, 0.03, 8), wood, x, 0.82 + h, z); }
  k.add(cyl(0.025, 0.03, 1.9, 6), wood, 0.72, 0.95, -0.2);
  k.add(BOX(0.5, 0.03, 0.03), wood, 0.5, 1.86, -0.2);
  for (let i = 0; i < 2; i++) { k.add(cyl(0.07, 0.07, 0.2, 8), FLAT(cols[i + 1]), 0.36 + i * 0.22, 1.7, -0.2); k.add(BOX(0.01, 0.07, 0.01), wood, 0.36 + i * 0.22, 1.83, -0.2); }
  return { hw: 0.78, hd: 0.3, top: 0.8 };
};
const ISLE_PROPS = {
  celebration: [[-4.45, 2.55, 2.0, lanternStand]],
};
function isleProps(game, R, name, o) {
  const list = ISLE_PROPS[name]; if (!list?.length) return;
  const P = game.physics, gp = R.group.position, k = new Kit(new THREE.Group());
  for (const [lx, lz, ry, fn] of list) {
    const x = o.x + lx, z = o.z + lz, y = P.groundAt(x, z);
    const fp = k.at(x - gp.x, y - gp.y, z - gp.z, ry, () => fn(k)) || {};
    if (fp.r != null) P.add({ type: 'cyl', x, z, r: fp.r, top: y + (fp.top ?? 1), block: true });
    else if (fp.hw != null) P.add({ type: 'box', x, z, hw: fp.hw, hd: fp.hd, rot: ry, top: y + (fp.top ?? 1), block: true });
  }
  k.flush(); k.group.name = 'isleprops'; R.group.add(k.group);
}
export function dressIsle(game, name) {
  const R = game.regions?.built('isle_' + name);
  if (!R?.group || R._isleDress) return;
  R._isleDress = true;
  const o = origin(name), P = game.physics, gy = (x, z) => P.groundAt(x, z), T = (ISLE_THINGS[name] ||= {});
  const grp = new THREE.Group(); grp.name = 'islandlife'; R.group.add(grp);
  isleProps(game, R, name, o);
  if (name === 'knartas') {
    // the quay light, on the quay's edge by the basin (its prompt on the quay side)
    const x = o.x - 17.3, z = o.z - 22.4, y = gy(x, z);
    const L = lampHouse(grp, x, y, z, { color: '#ffe6a0' });
    P.add({ type: 'cyl', x, z, r: 0.18, top: y + 3.2, block: true });
    T.light = { x, z, y, prompt: { x: o.x - 17.3, z: o.z - 20.6 }, set: L.set };
    T.light.x = x; T.light.prompt.y = gy(o.x - 17.3, o.z - 20.6);
    // PLACES-164 §13 (the owner's brief): a skiff that waited in the harbour's open (west) mouth, past the quay arms' ends, while the quay light
    // was dark; once the lens is fitted (pp_light) it comes in by the light, slowly, to a berth inside the basin, and
    // stays moored there on every later visit. No price, no discount changes; nothing to do with it.
    // (the moored skiffs' water: the harbour's -0.12, the hull 0.28 under; world = the island's origin + local, as the light)
    if (PLACES164) {
      const gp = R.group.position, wy = -0.12 - 0.28 - gp.y, OUT = [STRAIGHT ? -43.4 : -40.6, -27.5], IN = [-27.0, -27.4];   // (off the quay arms' ends, on the basin's water; the berth between the moored four)
      const b = eSkiff(grp, 0, wy, 0, PI / 2, '#2f7f86'); b.name = 'p164-knartas-skiff';
      const B = T.boat = { g: b, run: -1, at(u) { const x = OUT[0] + (IN[0] - OUT[0]) * u, z = OUT[1] + (IN[1] - OUT[1]) * u; b.position.x = o.x + x - gp.x; b.position.z = o.z + z - gp.z; B.u = u; },
        set(lit) { if (B.run >= 0) return; B.at(lit ? 1 : 0); },
        comeIn() { if (B.u < 1 && B.run < 0) B.run = 0; },
        step(dt, t) {
          if (B.run >= 0) { B.run += dt; const k = Math.min(1, B.run / 11), e = k * k * (3 - 2 * k); B.at(e); if (k >= 1) B.run = -1; }
          b.position.y = wy + Math.sin(t * 0.9) * (B.u < 1 ? 0.1 : 0.03); b.rotation.z = Math.sin(t * 0.7) * (B.u < 1 ? 0.04 : 0.012);
        } };
      B.at(0);
    }
  } else if (name === 'orchard') {
    // the beacon on the cloud catcher's pole toward the pad (a ball target, 3.4 m up)
    const a = (5 / 6) * PI * 2, r = 4.5, x = o.x + Math.sin(a) * r, z = o.z + Math.cos(a) * r, y = gy(o.x, o.z) + 3.0;
    const g = new THREE.Group(); g.position.set(x, y, z); grp.add(g);
    const bm = mat('#6a5040', { emissive: '#000000', emissiveIntensity: 1.6 }); bm.userData.keep315 = true;   // (LAMPS-315: a state shown by its glow, not a lamp: not put out by day)
    const box = new THREE.Mesh(G('bbox', () => new THREE.BoxGeometry(0.36, 0.42, 0.36)), mat('#c89a40', { metalness: 0.5 })); g.add(box);
    const glass = new THREE.Mesh(G('bglass', () => new THREE.SphereGeometry(0.2, 10, 8)), bm); glass.position.y = 0.32; g.add(glass);
    T.beacon = { x, y: y + 0.3, z, set(on) { bm.color.set(on ? '#ffd860' : '#6a5040'); bm.emissive.set(on ? '#ffb020' : '#000000'); } };
    // the crate the Old Watch's telescope shows: the walkable point furthest from the pad on the island's main area
    let far = null; for (const p of R.sample || []) { const d = Math.hypot(p.x - R.pad.x, p.z - R.pad.z); if (!far || d > far.d) far = { ...p, d }; }
    if (far) {
      const cy = gy(far.x, far.z);
      const c = new THREE.Mesh(G('ccrate', () => new THREE.BoxGeometry(0.55, 0.45, 0.45)), mat('#b07a40')); c.position.set(far.x + 0.9, cy + 0.22, far.z); c.rotation.y = 0.5; grp.add(c);
      T.cache = { x: far.x, z: far.z, y: cy, mesh: c, prompt: true };
    }
  } else if (name === 'platform') {
    // the bell's clapper, dropped by the ore cart at the mine's mouth
    const M = R.wannie?.mine; if (M) {
      const x = M.x + Math.cos(M.a) * 1.6, z = M.z - Math.sin(M.a) * 1.6, y = gy(x, z);
      const c = new THREE.Mesh(G('clap', () => new THREE.CylinderGeometry(0.05, 0.12, 0.5, 8).rotateZ(PI / 2)), mat('#6a6a72', { metalness: 0.6 })); c.position.set(x, y + 0.1, z); grp.add(c);
      T.clapper = { x, z, y, mesh: c, prompt: true };
    }
    const B = R.wannie?.chapelDoor; if (B) T.bell = { x: o.x + 38.3, z: o.z + 29.8 - 1.4, y: gy(o.x + 38.3, o.z + 28.4) };
  } else if (name === 'otringal') {
    // (the hotel's machines are the lobby's: otrhotel.js HOTEL.machines)
  } else if (name === 'mosquibee' && PLACES164) {
    // PLACES-164 §13 (the owner's brief): a shuttle's shadow now and then. While the beacon on the Orchard is dark it
    // cuts low over the hives (big and dark, the hives' bees up); once it is lit (pp_beacon) the shuttles swing wide:
    // a paler shadow along the meadow's far side, the hives left quiet. No craft drawn: the shadow is the sign.
    const gp = R.group.position, tex = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 4, 32, 32, 31); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c; })());
    const sm = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, color: '#20180c' });
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), sm); sh.name = 'p164-shuttle-shadow'; sh.scale.set(4.2, 1, 2.2); sh.renderOrder = 2; sh.visible = false; grp.add(sh);
    const LOW = [[6, -15.5], [42, -16.5]], WIDE = [[2, 6.5], [44, 9.5]];
    const S = T.shadow = { mesh: sh, wide: false, t: 4, n: 0, set(on) { S.wide = !!on; },
      step(dt, bees) {
        S.t += dt; const per = 26, dur = 5, ph = S.t % per;
        if (ph > dur) { sh.visible = false; S.over = false; return; }
        const k = ph / dur, L = S.wide ? WIDE : LOW, lx = L[0][0] + (L[1][0] - L[0][0]) * k, lz = L[0][1] + (L[1][1] - L[0][1]) * k, x = o.x + lx, z = o.z + lz;
        sh.visible = true; sh.position.set(x - gp.x, gy(x, z) + 0.06 - gp.y, z - gp.z); sh.rotation.y = Math.atan2(-(L[1][1] - L[0][1]), L[1][0] - L[0][0]);
        const s = S.wide ? 0.8 : 1.25; sh.scale.set(4.2 * s, 1, 2.2 * s); sm.opacity = Math.min(1, Math.sin(k * PI) * 1.6) * (S.wide ? 0.22 : 0.42);
        // (low over the hives: the bees up from the nearest hive as it passes; wide: none)
        if (!S.wide && bees && !S.over && Math.hypot(lx - 27.3, lz + 11.4) < 6) { S.over = true; bees(o.x + 27.3, gy(o.x + 27.3, o.z - 11.4) + 1.2, o.z - 11.4); }
      } };
  }
}
