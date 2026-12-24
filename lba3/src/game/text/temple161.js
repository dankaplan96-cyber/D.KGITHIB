// ROOMS-161 (src/game/temple161.js): the Temple of Bù at LBA2's size: the new rooms' names and what Twinsen reads or
// sees there. Our own words. English; the Hebrew is in he/temple161.js.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  room_bu_ship: 'Temple of Bù, the ship hall',
  room_bu_craft: 'Temple of Bù, the old craft',
  room_bu_well: 'Temple of Bù, under the well',
  room_bu_cata: 'Temple of Bù, the catacombs', room_bu_old: 'Temple of Bù, the old room',   // (ROOMNAMES-2312: a room without a name showed its id)

  // outdoors (story/desertlife.js reads)
  dl_bu_parkgate: 'TEMPLE OF BÙ · THE WAY IN, carved over the arch. The tours started here once. Steps go down into the cool.',
  dl_well_open: 'Someone has pried the planks off. A rope ladder hangs down into the dark.',

  // inside (story/bu70.js reads)
  bu161_switch: 'A switch for the old ride, its arrow painted red. The cart has not moved in years.',
  bu161_statue: 'A stone hero with a ball held high. The tour guides told everyone it was lucky to touch it.',
  bu161_steel: 'Steel doors, bolted from the other side.',
  bu161_steel_open: 'Steel doors, standing open. The bolts are drawn back.',
  bu161_balls: 'Stone balls lie where they rolled to a stop. The grooves in the floor show where they ran.',
  bu161_altar: 'A small brass bird on the altar. A wind-up key sticks out of its back.',
  bu161_water: 'Water runs in under the arch, past a grille chained shut. The way goes on west, toward the Hacienda.',
  bu161_bridge: 'The bridge\'s switch box. Its lamp still burns red, but the bridge is cold.',
  bu161_safe: 'An iron box, empty. Its lock was forced long ago.',
  bu161_panel: 'Rows of little lamps, some of them still lit. None of the labels is in a language I know.',
  bu161_crystal: 'A door of crystal. It hums when I come close, and it doesn\'t open.',
  bu161_rope: 'The rope ladder goes back up to the park.',
  bu161_pit: 'The pit in the floor goes down into the temple. No way back up from there.',
  t161_pit: 'No way up from there. Back on the floor.',
});
