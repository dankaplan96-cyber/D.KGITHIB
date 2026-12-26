// Zeelich's other islands and travel between the regions (src/game/zislands.js, src/game/travel.js,
// src/game/story/islands.js). English only.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  p_shuttle: 'Board',
  p_ship: 'Board',
  p_ferry: 'Board',
  p_glider: 'Fly',
  isle_title: 'Esmer shuttle: where to?',
  tr_title_ship: 'Spaceship: where to?',
  tr_title_ferry: 'Ferry: where to?',
  tr_title_glider: 'Glider: where to?',
  isle_here: '(you are here)',
  // the places, as the menus and the arrival toasts name them
  tr_citadel_port: 'Twinsun: Citadel Spaceport',
  tr_zeelich_port: 'Zeelich Spaceport',
  tr_citadel_harbour: 'Citadel Island: the harbour',
  tr_citadel_field: 'Citadel Island: the glider field',
  tr_desert_pier: 'Desert Island: the pier',
  tr_desert_quay: 'Desert Island: the quay',   // (DESERT-1812 D5: the ferry lands on the harbour's inner quay)
  tr_desert_field: 'Desert Island: the glider field',
  tr_hamalayi_field: 'The Hamalayi: the foothills',
  isle_citadel: 'Twinsun: Citadel Spaceport',
  isle_zeelich: 'Zeelich: the spaceport island',
  isle_otringal: 'Otringal',
  isle_knartas: 'Knartas Island',
  isle_mosquibee: 'Mosquibee Island',
  isle_celebration: 'Celebration Island',
  isle_undergas: 'Under Celebration',
  isle_platform: 'The Platform',
  isle_liftdock: 'The Lift Dock',
  isle_orchard: 'The Nectar Orchard',
  isle_oldwatch: 'The Old Watch',
  // the Holomap (VP-9): the planet he is on
  map_holo: 'Holomap',
  map_twinsun: 'Twinsun',
  map_zeelich: 'Zeelich',
  map_citadel: 'Citadel Island',
  map_desert: 'Desert Island',
  map_hamalayi: 'The Hamalayi',
  map_citadel_s: 'Citadel',
  map_desert_s: 'Desert Is.',
  map_hamalayi_s: 'Hamalayi',
  map_zeelich_s: 'Spaceport',
  map_to_zeelich: 'spaceship to Zeelich',
  map_to_twinsun: 'spaceship to Twinsun',
  port_board: 'CITADEL SPACEPORT · Departures: Zeelich Spaceport, by spaceship. For Zeelich\'s islands, change there to an Esmer shuttle.',
  tr_ferry_closed_desert: 'The landing gate is chained shut. A slate hangs on it: NO FERRY. ASK HESK.',   // (FERRYCLOSED-2012: the desert's stop in chapter 5)
  port_grounded: 'A note on the ship\'s hatch: "All passenger flights grounded by order of the Sunbridge Project. Project crews only."',
  // SPACEPORT-1: the terminals' counters and boards
  p_tickets: 'Tickets',
  room_terminal: 'Citadel Spaceport', room_zterminal: 'Zeelich Spaceport',   // (the loading card's and a save's name for the halls)
  tm_grounded: "No passenger flights, I'm afraid. The Sunbridge Project has grounded them. Project ships only, until they say otherwise.",
  tm_gate_shut: 'The gate is shut. GROUNDED: passenger flights suspended by the Sunbridge Project.',
  tm_pilot: "Unless you're the one Doran's waiting for. He's by the Project ship, out through the gate.",
  zt_grounded: 'Passenger ships to Twinsun are held by the Project. When they fly again, this counter will be the first to know.',
  zt_board: 'ZEELICH SPACEPORT · Departures: Twinsun, Citadel Spaceport, by spaceship from pad one. Zeelich\'s islands: Esmer shuttles from the dock.',
  // (WC-4: the boards in the port's other states: the evacuation's project ships at Citadel, the council's checks on Zeelich)
  port_board_evac: "CITADEL SPACEPORT · Project ships to Zeelich: boarding by the Project's list at the gate. Passenger seats: ask at the counter.",
  zt_board_council: "ZEELICH SPACEPORT · Departures: Twinsun, Citadel Spaceport, by spaceship from pad one. By order of the council, every departure is checked at the gate.",
});
