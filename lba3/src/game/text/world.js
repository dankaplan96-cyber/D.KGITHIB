// Sign texts and other world-dressing strings for Citadel Island (island.js).
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  w_sign_town: 'Town Square · Citadel Island',
  // CITADEL-POLISH-1: the door plates of the public places (citadelpolish1.js)
  w_plate_tavern: 'Chez Luc · Tavern',
  w_plate_bazoo: "Mr Bazoo's Shop",
  w_plate_pharmacy: 'The Pharmacy',
  w_plate_cschool: 'Citadel School',
  w_plate_ticket: 'Harbour Office · Ferry tickets. Baggage claim: Bug Street, off the square.',
  w_plate_baggage: 'Baggage Claim · Ferry luggage and Zeelich parcels. Tickets: the harbour office on the quay.',
  w_sign_harbour: '← Harbour · Ferry to Desert Island',
  w_sign_quay: 'Citadel Harbour · Hands off the nets!',
  w_sign_lighthouse: '↑ Lighthouse',
  w_sign_cliffs: '→ Whispering Cliffs · Mind the drop!',
  w_sign_depot: 'Sunbridge Project Depot · Staff Only',
  w_sign_yard: 'Project yard past the yellow line · Staff only · Guarded',
  w_sign_station: '→ Sunbridge Project Station, the old fortress',
  w_sign_pipe: 'Sunbridge Project Water Main · No Climbing',
  w_sign_orchard: 'Old Orchard · Valve locked. Keep out.',
  w_door_shut: 'Locked.',
  // C-4: each locked door says why (story/prologue.js baseInteract; ids from town.js HOUSES and island.js shutDoor)
  w_door_nbr: "The neighbours are out.",
  w_door_stone: "Tibbo's house. A note on the door: 'At the counter by Pippa's stall. Darts, cells, spare parts.'",
  w_door_pink: "SEWER WORKS, says the plate. Locked. A note: 'Down below. Mind the hatch. F.'",
  w_door_water: "The water office. Closed for now.",
  w_door_water_dry: "The water office. A note on the door: 'Everyone's at the well. Yes, everyone.'",
  w_door_water_back: "The water office. A note on the door: 'Out reading meters. The water's back. So are the complaints.'",
  w_door_water_evac: "The water office. Shutters down, a chalk line on the door: 'Gone with everyone else.'",
  w_door_water_late: "The water office. A new note: 'Reopening soon. The pipes are fine. Please stop knocking.'",
  w_door_plateau: "An old door into the plateau, rusted shut.",
  w_door_passageN: "FunFrock's old passage. Barred. It ran under the fort to his asylum, where the Project posts guards now.",
  w_door_passageS: "A trapdoor into FunFrock's old passage. Bolted from below. The asylum's block-house is just past the fort's east wall.",
  // DOORS-613 (docs/lba-maturity/DEADENDS-613.md): the drawn doors and sealed openings that said nothing (doors613.js
  // quiet613, by the code that draws each). Only that it is shut and, where the game already says why, why.
  w_door_bl_row: "Somebody's house. The door is shut.",
  w_door_bl_terrace: "An old house, narrow and tall. Shut.",
  w_door_bl_plaza: "The house facing the bell. Shut.",
  w_door_bl_splitter: "The splitter house. Shut.",
  w_door_bl_hut: "A small hut on the quay. Its door is shut.",
  w_door_st_control: "The station's control room. Locked.",
  w_door_st_office: "The Sunbridge Project's office. Locked.",
  w_door_e202_bulkhead: "A bulkhead in the wall, welded shut all round.",
  w_door_tralu_gate: "A barred gate in the rock. Rusted shut.",
  w_door_asylum_breach: "Where the Project's diggers broke in. Rubble, a cable, and their sign: 'Survey cut 3. Keep out.'",
  w_door_otrbar_back: "The back door. Staff only.",
  w_door_p68_envoy_door: "The embassy's office. Shut.",
  w_door_c3_core: "The door to the core stays shut.",
});
