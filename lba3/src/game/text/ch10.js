// Chapter 10 — "Baldino's Network" (all five islands). English only.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)
import { old613 } from '../text613.js';   // (TEXT-613: ?text613=old puts the old lines back)

Object.assign(STR.en, {
  n_ilkaradio: 'Ilka (radio)', n_yornaradio: 'Yorna (radio)', n_heskradio: 'Hesk (radio)', n_pimradio: 'Pim (radio)',
  p_relay: 'Set relay', p_fly: 'Fly', p_station: 'Use', p_c10_hoist: 'Ride Up',
  fly_title: "Hesk's glider: where to?",
  fly_citadel: 'Citadel Island', fly_desert: 'Desert Island', fly_hamalayi: 'The Hamalayi',
  fly_done: '(done)', fly_here: '(you are here)',

  c10_narr: "Baldino's workshop, hours later. Every bench is covered in wire.",
  c10_narr_exp: "Baldino's workshop again. Every bench is covered in wire.",   // (EXP-1: after chapter 10 "Borrowed Time" of the expanded campaign)
  c10_bal_1: "Five stations: the mains under Citadel, the lighthouse, Oku's old mill on Zeelich, the bore on Desert Island, and Sefa's dome.", o613_c10_bal_1: "Five stations, five friends, one minute. The mains under Citadel, the lighthouse, Oku's old mill on Zeelich, the bore on Desert Island, and Sefa's dome.",
  c10_bal_2: "A relay on each station's old machine, running on what it has: water, wind, steam, light. When all five talk at once, the shaft's blast doors hear them too.", o613_c10_bal_2: "My relays hook into each station's old machine and talk through it. When all five talk at once, the shaft's blast doors hear them too.",
  c10_bal_3: "For one minute. A relay won't hold on its own, so every station needs a friend standing by it.", o613_c10_bal_3: 'Each one runs on what its station has: water, wind, steam, light. Together they hold the signal for one minute, so every station needs a friend standing by it.',
  c10_tw_b1: 'How do I reach all five?', o613_c10_tw_b1: "Then we need friends at five stations, and a way to reach them all.",
  c10_bal_pulse1: "And take this: my pulse tool. A little thunder in a box. It stops anything with gears or wires for a few seconds.",
  c10_bal_pulse2: "Nothing alive, mind, and it needs a moment to recharge. Don't wave it at mites and expect miracles.",
  c10_toast_pulse: 'Pulse Tool: hold {k} to choose it',
  c10_bal_4: "The way is already here. Listen.",
  c10_hesk_1: "Hesk here! Got the council's message. Take the ship to Citadel and find me on the plateau by the station. I'll fly you anywhere on Twinsun with a flat bit of ground. Not into space, mind. She's a glider.",
  c10_bal_after: "The relays are delicate, Twinsen. Don't throw the ball at them.", o613_c10_bal_after: "Five relays, five friends. And Twinsen, the relays are delicate. Don't throw the ball at them.",

  c10_hesk_fly: 'Where to?',
  c10_hesk_land: 'Down we go. Mind the step.',
  c10_hesk_idle: "She's light, she's fast, and she lands anywhere flat. Just say where.",

  // Zeelich: Oku's mill
  c10_oku_1: "Baldino's relay on the old mill? Since you took my cog, her sails only turn my sack hoist. Ride the sling up, and leave the brake alone this time: no sails, no lift.",
  c10_oku_brake: "Habit, eh? She's still now, and so is my hoist. The steps, then, like last time.",
  c10_oku_again: 'Sit in the sling and let the wind do the work. My grandmother rode it every harvest.',
  c10_hoist_up: "Hold the rope, and don't look at the clouds.",
  c10_hoist_still: "The sling won't budge. No sails, no hoist.",
  c10_mill_spin: "The shaft's spinning too fast to clip on to. One pulse at the gearbox should stop her for a breath.",
  c10_mill_stall: "She's stopped! Quick, before the wind notices.",
  c10_mill_go: "And she's off again.",
  // (PUZZLES phase 2: the second climb is a choice: the stones, or the hop-pack every other stone)
  c10_oku_2hop: "Up in four hops. My grandmother would have called that cheating. I'll stay by her, in case the wind drops.",
  c10_relay_mill: "Twinsen sets the relay on the mill's balcony and runs its wire to the sail shaft. The little lamp glows as the sails take up the wind again.",
  c10_oku_2: "I'll stay by her. If the wind drops, I'll turn the sails by hand. My grandmother did it once, in the year of the long calm.",

  // Citadel: Mira's valves
  c10_mira_1: "You still have my key. Good. The valve room is under this floor. The mains run to the fortress, the depot and the lighthouse: the oldest pipes on the island, and still the best.",
  // (PLOT-CONSISTENCY: where chapter 10 "Borrowed Time" was played, she took him down there already: og_room)
  c10_mira_1x: "The valve room again. The mains run to the fortress, the depot and the lighthouse: the oldest pipes on the island, and still the best.",
  c10_mira_2: "The relay needs pressure, two marks on every gauge. Each valve feeds two of the mains. Except the fourth. That one's FunFrock's own, and it only floods the fortress. Come down, I'll show you.",
  c10_valves_in: 'FunFrock\'s valve room. Four wheels, three gauges. Mira watches from the stairs with her arms folded.',
  c10_valve_hint: 'So every gauge has to rest on the green mark. Two.',
  c10_valves_ok: 'All three needles settle on the green mark. The pipes hum, and Baldino\'s relay on the manifold blinks awake.',
  c10_mira_3: "Steady as a heartbeat. I'll stay down here and keep it that way. Nobody touches my valves.",

  // Citadel: the lighthouse
  c10_zoe_1: "There you are. The transmitter's warm, and Arthur's been reading the needle for an hour.",
  c10_ar_1: "It's on the wrong channel, Dad! I can tell. When it's right, the needle sits still.",
  c10_zoe_2: "Baldino's network channel is my old warning, with the star moved to the front. Set the dials, and Arthur will tell you if it's right. I'll hold the frequency.",
  c10_zoe_again: "Star, sun, wave, Twinsen. Arthur's watching the needle.",
  // (PX-612 #2: one order for the lighthouse's dials, chapter 3's: sun, wave, star)
  c10_zoe_2_612: "Baldino's network channel is my old warning from the lighthouse. Set the dials the same way, and Arthur will tell you if it's right. I'll hold the frequency.",
  c10_zoe_again_612: "Sun, wave, star, Twinsen. Arthur's watching the needle.",
  c10_ar_wrong: 'The needle is jumping. Not that one!',
  c10_ar_close: "Closer! It's only wobbling now!",
  c10_ar_right: "It's still! It's sitting completely still!",
  c10_ar_mic: "Can I say it? Please? ...This is Arthur, at the lighthouse of Citadel Island. Station ready!",
  c10_zoe_3: "Station ready. Go on, Twinsen. We'll hold the lighthouse.",
  c10_zoe_after: "Arthur hasn't taken his eyes off that needle. Neither will I.",

  // Desert Island: the bore
  c10_ilka_1: "Twinsen! Dallan said you'd come. The bore vent is still breathing since you opened it. Steam without a pause. If your relay wants power, there's plenty.",
  c10_ilka_2: "Set it on the bore's frame. And keep your ball handy. The Project's drones don't like anything they didn't build.",
  c10_relay_bore: 'The relay clicks onto the bore\'s frame. Steam rattles through its little pipe, and the lamp lights up.',
  c10_drones: 'Drones! Three of them, coming in low over the post.',
  c10_ilka_w2: "Drones down! But one of FunFrock's old clone soldiers is out by the cabins, and his sentry's awake at the gate. They take orders from nobody alive. Catch your breath, then one at a time.",
  c10_ilka_3: "That's the last of them. Dallan and I will keep the vent clear. Go, go!",
  c10_ilka_water: "You look like the desert chewed you up. Here, my canteen: the vent's water, clean and warm.",
  c10_toast_water: "Ilka's canteen: life restored",
  c10_dallan_1: "I spent a year running this bore for the Project. I can guard it a little longer for everyone else.",
  c10_dallan_stand: "Bren! Rifle down. The council speaks for the Project now, and you were on my roster for a year. Back inside.",
  c10_guard_stand: "The guard looks from Dallan to the bore. He lowers his rifle and walks back to his cabin.",
  c10_tw_stand: "The clone and the sentry won't listen, though. They're FunFrock's machines. They still keep the old orders.",

  // The Hamalayi: the dome
  c10_yorna_1: "Back again, and with a box on your back. Sefa's dome?",
  c10_yorna_broth: "You look half frozen and half beaten. Drink this first: monastery broth.",
  c10_toast_broth: "Yorna's broth: life restored",
  c10_pim_1: "I'm coming! The big mirror's chain needs someone light to hold it, and I'm the lightest one here. Mum said so.",
  c10_yorna_2: "He's right, and he'll be careful. Won't you, Pim. Go on, both of you. Up the ridge.",
  c10_keeper_1: "The relay wants light? Then it shall have the dome's. Set it beside the telescope, and turn the dome to the sun.",
  c10_relay_dome: 'The relay sits beside the telescope. Pim takes the big mirror\'s chain in both hands.',
  c10_scope: 'The dome swings round, and the mirror pours light straight into the relay. Its lamp burns like a little sun.',
  c10_pim_2: "I've got it! I'm holding it! ...It's not even heavy!",
  c10_keeper_2: "The light will hold as long as the boy does. And I suspect he'll hold it for a very long time.",
  c10_mites: 'Ice mites, on the ridge!',

  // all five
  c10_toast_station: 'Relay lit ({n}/5)',
  c10_all_1: "Five lamps! All five! I'm taking the next ship to Citadel. Meet me at the station, by the bore in the old fort.",
  c10_bal_p1: "This is the Project's own code line into the shaft. I've hooked my box onto it. Ours goes out on all five relays at once, and everyone has to hold for one minute.",
  c10_tw_p1: 'Then everyone hold on.',
  c10_radio_mira: 'Mains steady. The fortress gauge hasn\'t moved a hair.',
  c10_radio_zoe: 'Lighthouse holding. Arthur says the needle is perfectly still.',
  c10_radio_oku: 'The sails are turning. My grandmother would be proud.',
  c10_radio_ilka: 'The steam is pouring. Dallan is guarding the frame like it\'s a crown.',
  c10_radio_pim: "I'm holding the mirror! I'm still holding it!",
  c10_bal_p2: "Sending now. Five voices, one signal...",
  c10_shaft: 'Under the derrick, something enormous groans. The blast doors over the collar draw back, and below them the rest grind open, one after another, all the way down.',
  c10_bal_p3: "It worked. It actually worked! Every one of them held. Twinsen, Vesk is at the bottom of that shaft, with the only console that can turn the bore around. Go and change his mind.",
  c10_bal_needle: "And Twinsen, my bore needle just moved. He's started the drill again, down where the council's stop can't reach.",
  c10_tw_p2: "I'll turn it around. And I'll bring Vesk up, if he lets me.",

  c10_obj_bal: 'Hear Baldino out',
  c10_obj_stations: "Set Baldino's relays at the five stations ({n}/5)",
  c10_sub_mill: "Zeelich: the old mill (Oku)",
  c10_sub_valves: "Citadel: the valve room (Mira)",
  c10_sub_light: 'Citadel: the lighthouse (Zoé and Arthur)',
  c10_sub_bore: 'Desert Island: the bore (Ilka and Dallan)',
  c10_sub_dome: 'The Hamalayi: the dome (Yorna, Pim and Sefa)',
  c10_sub_fly: "(the spaceship to Citadel, then Hesk's glider)",
  c10_obj_platform: 'Meet Baldino at the bore in the station on Citadel',
  c10_j_plan: "Baldino's plan: a relay at each of five stations (the mains under Citadel, the lighthouse, Oku's mill, the Desert Island bore, Sefa's dome), each held by a friend for one minute, all sending at once.", o613_c10_j_plan: "Baldino's plan: five relays at five stations, each powered by what is there (water, wind, steam, light) and each held by a friend, to send one signal at once.",
  c10_j_fly: "Hesk offered to fly me anywhere on Twinsun in his glider. Between the planets I take the spaceship.",
  c10_j_all: "Oku, Mira, Zoé and Arthur, Ilka and Dallan, and Pim and Sefa held their stations for a minute, and the shaft's blast doors ground open. Vesk is at the bottom with the only console that can turn the bore around.",
  it_relay: 'Relay', itd_relay: "Baldino's relays: a box, a mast, a bit of genius.",
});
old613();
