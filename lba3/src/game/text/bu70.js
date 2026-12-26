// BU-70 (?bu70=new; docs/lba-maturity/BU-70.md): the Temple of Bù's upper hall and the old landing pad, Desert Island,
// twelve years on. Odo, Vera, Dunya and Tobi are ours. Nothing here says whose ships landed on the pad, who keeps its
// beacon's power on, or who cleared the hall's stair from below: open on purpose. English only; short, plain lines; no
// time of day (two suns).
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  // the map and the rooms
  mp_bu70hall: 'Temple hall',
  mp_bu70pad: 'Old landing pad',
  room_buhall: 'Temple of Bù, upper hall',
  n_bu_odo: 'Odo', n_bu_vera: 'Vera', n_bu_dunya: 'Dunya', n_bu_tobi: 'Tobi',

  // outside (story/desertlife.js reads; _after: once the Project has gone)
  dl_bu_tours: 'TEMPLE OF BÙ · TOURS. The times are painted out. Chalked across them: CLOSED. Smaller, under it: NOT BY ME. ODO.',
  dl_bu_plate: 'CORE STORE · SUNBRIDGE PROJECT · KEEP COOL. A newer plate than the stone it is screwed to.',
  dl_bu_plate_after: 'CORE STORE · SUNBRIDGE PROJECT · KEEP COOL. Chalked under it: WHO FOR?',
  dl_bu_plate_evac: 'CORE STORE · SUNBRIDGE PROJECT · KEEP COOL. Chalked under it: WHO FOR?',
  dl_bu_plate_net: 'CORE STORE · SUNBRIDGE PROJECT · KEEP COOL. Chalked under it: WHO FOR?',
  dl_bu_plate_home: 'CORE STORE · SUNBRIDGE PROJECT · KEEP COOL. Chalked under it: WHO FOR?',
  dl_bu_billboard: 'An old billboard, bleached by the suns. A figure on a stage, arms up. The name has peeled away.',
  dl_bu_nolanding: 'NO LANDING, in Project paint. Older paint shows through it: a time, and a crowd drawn as dots.',

  // inside the hall (story/bu70.js reads)
  bu_map: 'The tour map, painted for visitors. A red dotted line runs from the door, round the hall, to the stair. There it stops, at a big question mark.',
  bu_chalk: 'CORE STORE. Box numbers, depths in metres, ticks. One box has a question mark beside it.',
  bu_stair: "A stair going down, all planks and rubble. Odo says there's only rock under it. He says there always was.",
  bu_stair_open: "The rubble's gone. Somebody cleared it, from below. And there's cool air coming up the steps.",
  bu_table: 'A note on the sorting table: GONE WITH THE FERRY. KEEP THE CORES COOL. DON\'T LET ANYONE SELL THEM. V.',

  // Odo, Port Ludo's old temple guide, at his ticket window
  bu_od_0: 'Welcome to the Temple of Bù. Tickets are free today. They have been free for three years.',
  bu_od_1: 'I gave the tour for nine years. Door, hall, friezes, stair. Then the Project fenced the park and dug its own way down.',
  bu_od_2: 'Long before the tours, a young man in a blue tunic walked through this hall. Half of Port Ludo says they saw him. You look a bit like him.',
  bu_od_open: 'Someone cleared my stair from below. Nine years I told people it ended in rock. It did. I think.',
  bu_od_beacon: 'Dunya\'s beacon is lit again, they say. Twelve years, and it still has power. Who pays for that?',
  bu_od_steam: 'The floor is warm under the hall now. Vera says the cores come up warmer too. She writes it down and frowns.',
  bu_od_evac: 'Citadel is leaving, the radio says. I stay. Somebody has to sell the tickets.',
  bu_od_net: 'The radio says the islands are talking to each other again. Good. I\'ve kept the tour lamp ready.',
  bu_od_home: 'When the ferries run again I\'ll paint the times back on the board. Bigger.',

  // Vera, the Project's core keeper
  bu_vr_0: 'Look, don\'t touch. Every box is a metre of the island, in order. Out of order it\'s just stones.',
  bu_vr_1: 'The hall stays cool. The post\'s huts bake. So the cores live here, with the old man and his tickets.',
  bu_vr_2: 'The deeper the box, the warmer the core when it comes up. That isn\'t in my brief. I write it down anyway.',
  bu_vr_steam: 'They want every box packed for the ferry. In this heat. I\'m counting slowly.',

  // Dunya, who dries dates on the pad
  bu_du_0: 'Dates dry best on stone, and this is the flattest stone on the island. Mind the mats.',
  bu_du_1: 'The surveyors buy water from me. I sell it dear. They can afford it.',
  bu_du_2: 'We came out here when the ferry stopped bringing visitors. Nobody minds where we live. Nobody lands here.',
  bu_du_lit: 'Tobi watches that lamp the way his gran did. I don\'t ask what for.',
  bu_du_thanks1: 'You lit it. He\'s been on at me about that lamp since he could talk.',
  bu_du_thanks2: 'Here. It\'s what the surveyors paid for water this week. Go on.',
  bu_du_steam: 'The sand stays warm in the shade now. The dates dry faster. I don\'t like it.',
  bu_du_evac: 'Citadel\'s leaving? Then who buys the dates? We\'ll stay with the pad.',
  bu_du_home: 'Ferries again soon, they say. Maybe visitors. Maybe they\'ll want dates.',
  bu_du_home_lit: 'Tobi says the lamp is for the ships. I say it\'s for the visitors. We\'ll see who comes.',

  // Tobi, her son
  bu_tb_ask1: 'That lamp up there used to light when a ship was coming. Gran told me.',
  bu_tb_ask2: 'It\'s broken. Or asleep. Can you wake it? I can\'t reach.',
  bu_tb_wait: 'Gran said nobody climbed up to it. You just had to knock.',
  bu_tb_hint: 'If I had a ball like yours, I\'d hit the pole. Right on the pole.',
  bu_tb_lit: 'It\'s on! It\'s on! Now something has to come.',
  bu_tb_lit_alone: 'You lit the lamp! How did you know it does that?',
  bu_tb_after: 'I\'m watching it. Nothing yet.',
  bu_tb_after2: 'When the ship comes, I\'ll wave first.',

  // the toasts and the journal
  bu70_toast_lit: 'The pad\'s beacon is lit',
  bu70_toast_paid: '+{n} kashes',
  bu70_j_title: 'The lamp on the pad',
  bu70_j_1: 'Light the beacon on the old landing pad for Tobi.',
  bu70_j_2: 'Tell Dunya the lamp is lit.',
});
