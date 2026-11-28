// CITADEL-STANDS: Corla at the spaceport's kiosk, the street notice boards, the information stands, the fountains, the
// carts and the two harbour sheds (src/game/story/stands.js). English only.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  n_cs_corla: 'Corla',
  // ---- Corla, TICKETS · INFO (chapters 1–3: passenger flights grounded by the project)
  cs_corla_well: "Tickets and information. No flights to Zeelich: the Project has grounded them. Information I still have, plenty of it.",
  cs_corla_project: "Still grounded. Project ships come and go; passengers stay. I hand out timetables for ships that don't run.",
  cs_corla_project_ship: "Doran's out at the Project ship with a start code? Then someone's flying today. Not on one of my tickets.",
  cs_corla_zeelich: "Grounded until the Project says otherwise. Zeelich is right up there and I still can't sell you a seat.",
  cs_corla_grounded: "The Project says it's the tremors. A ticket kiosk with no flights is very restful. Too restful.",
  // (chapters 4–7, 9–12 and the epilogue: the spaceship flies; she sells the seat, then the menu)
  cs_corla_fly: "Flights are running: the spaceship to Zeelich Spaceport, pad one. I can sell you the seat here and save you the queue inside.",
  cs_corla_steam: "They say the Project took the ferry at Kesh. My spaceship still flies. Ferries aren't my department.",
  cs_corla_pass: "Someone from the north asked for a one-way seat today. The ice is melting, he said. I gave him a ticket and a blanket.",
  cs_corla_council: "Zeelich's council has guards at the arrivals gate now. Bring patience. I'd sell you some, but it's not on my list.",
  cs_corla_network: "Every other crate this week is addressed to Baldino on Zeelich. One of them hums. I keep it at the far end.",
  cs_corla_shell: "The fort's gates are shut and the ground hums. My board still says ON TIME. I'm keeping it that way.",
  cs_corla_core: "The fort's gates are shut and the ground hums. My board still says ON TIME. I'm keeping it that way.",
  cs_corla_home: "Return tickets again. Everyone's coming home. I like this kind of busy.",
  cs_corla_islands: "For Zeelich's islands, change at Zeelich Spaceport to an Esmer shuttle. The Esmers sell those, not me.",
  // (chapter 8: the project's ships go by its list; she sells nothing)
  cs_corla_evac: "No seats today. Project ships board by the Project's list at the terminal's gate. I hand out water and directions.",

  // ---- the street notice boards: the square's, the lane's by the harbour path
  cs_board_square_dry: "NOTICES · Water Office: the town well is shut for inspection. · Lost: a wind-up Meca-Penguin. Answers to nothing. · Choir practice moved to Chez Luc.",
  cs_board_square_hot: "NOTICES · Sunbridge Project: a heat post at every door this week, free. · Water back on. It runs warm; boil it anyway. · Meca-Penguin found, still walking.",
  cs_board_square_mid: "NOTICES · Spaceship to Zeelich: daily from pad one. · Tremors: the Project says stay calm. · Pictures fallen off walls: report to nobody, they'll fall again.",
  cs_board_square_evac: "EVACUATION · Project ships board by the list at the spaceport. · Not on the list? Ask at the Water Office. Nobody stays behind. · Water, warm clothes, one bag.",
  cs_board_square_late: "NOTICES · Back from the evacuation? Tell the Water Office you're home. · Heat posts stay dark until further notice. · Spaceship to Zeelich: daily.",
  cs_board_square_home: "NOTICES · Welcome home, everyone. · Choir practice is back at Chez Luc. · Spaceship to Zeelich: daily, return tickets on sale.",
  cs_board_lane_dry: "HARBOUR · Ferry to Desert Island: Project business only. · Fresh fish at the quay: ask Doran. Wake him first.",
  cs_board_lane_hot: "HARBOUR · Ferry to Desert Island: Project business only. · Hot water on the quay pump. Mind your hands.",
  cs_board_lane_mid: "HARBOUR · Ferry to Desert Island from the quay. · Spaceship to Zeelich from the spaceport, across the footbridge.",
  cs_board_lane_evac: "HARBOUR · Fishing boats to the lighthouse cliffs: ask Doran. · Keep the quay clear for the queue.",
  cs_board_lane_late: "HARBOUR · Ferry to Desert Island from the quay. · Boats back from the cliffs: thank Doran, he's pretending not to care.",
  cs_board_lane_home: "HARBOUR · Ferry to Desert Island from the quay. · Dinner at the Twinsens', they say. Bring a chair.",

  // ---- the information stands
  cs_info_town: "CITADEL ISLAND · You are here: the town square. Up the hill: the old fortress, now the Project's station. Down the lane: the harbour, the footbridge to the spaceport and the road to the lighthouse. Along the cliff path: the Whispering Cliffs.",
  cs_info_port: "ZEELICH · The spaceship lands at Zeelich Spaceport on the terminal island. From there Esmer shuttles fly to Otringal, Knartas, Celebration and the other islands.",

  // ---- the drinking fountains
  cs_fount_dry: "Dry. The tap coughs once and gives up, like the one at home.",
  cs_fount_warm: "Warm. Drinkable, if you like it like tea.",
  cs_fount_cool: "Cool water. That's better.",

  // ---- the carts
  cs_cart_flour: "A hand cart of flour sacks. The label says CHEZ LUC. DO NOT SIT ON.",
  cs_cart_quay: "A hand cart of crates for the ferry. The chalk on top says DESERT ISLAND.",
  cs_cart_port: "Crates on a hand cart, tagged ZEELICH SPACEPORT. The mechanic's chalk on top: CHECKED.",
  cs_cart_port_g: "Crates on a hand cart, tagged ZEELICH SPACEPORT and then, in red, HELD. They've been waiting a while.",

  // ---- the harbour sheds
  cs_shed_doran: "Doran's shed. Nets, oars and a padlock. He keeps the key on a string round his neck.",
  cs_shed_harbour: "The harbour master's shed: ropes, buoys, tide tables. Shut. Its key hangs in Odile's customs booth.",
  // VESK-176 (P176): Vesk carries both worlds: his mother a Quetch from Citadel, his father a Zeelich docker (docs/lba-maturity/VESK-176.md)
  vk_poster: "(Pinned beside them, a Sunbridge Project poster: ONE WARMTH, TWO WORLDS, over a portrait of the chief engineer. Someone has pencilled an arrow at his face: WHICH ONE IS HE FROM?)",
});
