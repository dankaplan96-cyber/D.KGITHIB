// CLEAR-4 (../clear4.js, docs/lba-maturity/CLEAR-4.md): chapter 4's steps say where and what. New keys only; under
// ?clear4=old the old ones are read. English only.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  // ---- Kesh and the wind-pump
  cl4_obj_pump: "Restart Kesh's wind-pump",
  cl4_sub_listen: 'Listen at its tower, or ask Brosk and Sani',
  cl4_sub_leak: 'Push the spraying pipe joint back in',
  cl4_obj_tarra: 'Tell Mother Tarra the pump runs',
  // ---- Hesk, the rope, Doran asleep on it
  cl4_sub_hesk: 'Ask Hesk in Kesh for a ride on his sand-yacht',
  cl4_sub_doran: "Doran sleeps on the pier's rope: Discreet ({k}), then ease it out",
  cl4_tw_asleep: "Doran's dozed off against Hesk's rope. Of course he has. I'll slip it out from under him, quietly.",
  cl4_toast_doran: '{k}: Discreet. Then {e} at the rope to ease it out',
  // ---- the bore test
  cl4_obj_test: "Help Dallan at the post's test stand",
  cl4_obj_again: "Run the test again at the stand's lever",
  // ---- the dig
  cl4_obj_bottom: "Go down the dig's ramps to the temple's door",
  cl4_obj_seals: "Open the door's seals: strike its discs with the ball ({n}/3)",
  // ---- the lightning detour: the ferry each way
  cl4_sub_ferry_cit: "Take the ferry from Desert Island's pier",
  cl4_sub_ferry_des: "Take the ferry from Citadel's harbour",
  cl4_obj_back: 'Take the ferry back to Desert Island',
  cl4_sub_back: "Board it at Citadel's harbour, then open the dig's gate",
  cl4_sub_harbour: "Board it at Citadel's harbour",
  cl4_tw_back: 'Lightning in my hand. Back to the ferry, then, and down to the dig.',
  // ---- the Hint's rows (the journal: direction, place, solution)
  cl4_h_rope_dir: 'Hesk needs the coil of rope from the pier.',
  cl4_h_rope_pl: 'The coil is on the pier, where Doran waits. He has dozed off against it.',
  cl4_h_rope_sol: 'Switch to Discreet ({b}), then press {k} at the rope: Ease Out.',
  cl4_h_pearl_dir: "The mites need Bersimon's lightning, and Bersimon needs a pearl.",
  cl4_h_pearl_pl: 'Rector Hougo has one, at the School of Magic on Desert Island.',
  cl4_h_pearl_sol: "Go into the School and talk to Rector Hougo ({k}) in its study hall.",
  cl4_h_ber_dir: 'Bersimon can make the lightning from the pearl.',
  cl4_h_ber_pl: "His tent is on Citadel's north plateau. The ferry leaves from Desert Island's pier.",
  cl4_h_ber_sol: 'Board the ferry at the pier ({k}), go up to the north plateau and talk to Bersimon in his tent.',
  cl4_h_back_dir: 'The lightning is yours. The dig is on Desert Island.',
  cl4_h_back_pl: "The ferry back leaves from Citadel's harbour.",
  cl4_h_back_sol: "Board the ferry at the harbour ({k}), then go to the dig's gate and enter Ilka's code.",
  cl4_h_post_dir: "Ilka's notebook is on the foreman's desk, inside the research post.",
  cl4_h_post_pl: 'The post is east of Kesh. In a sandstorm the drones go blind and the gate guard goes indoors.',
  cl4_h_post_sol: "Wait by the post's gate for a sandstorm, walk in through the open gate to the office, and Search the desk ({k}).",
  cl4_h_test_dir: "Dallan wants his bore test run at the stand by the post.",
  cl4_h_test_pl: "The cutoff lever is on the stand's board, beside the DRILL dial.",
  cl4_h_test_sol: 'At the lever ({k}): lever up runs the drill. Watch the DRILL needle and cut when it touches the red.',
  cl4_h_strip_dir: 'Dallan wants the carbon copy of the test.',
  cl4_h_strip_pl: "The recorder's paper sticks out at the front of the stand's desk.",
  cl4_h_strip_sol: 'Tear Off the paper ({k}).',
  // ---- CLEAR-4b: the Temple of Bù, steps 27-28 (story/temple163.js; ?clear4b=old: TEMPLE-163's own lines)
  cl4b_obj_door: 'Find the hidden door on the east floor',
  cl4b_sub_ticket: 'Turn the ticket on the route board',
  cl4b_sub_arch: 'Push the arch past the wheel and the jar',
  cl4b_obj_cata: 'Cross the catacombs to their far door',
  cl4b_sub_in: 'Go through the iron door',
  cl4b_sub_bell: 'Ring the bell ({ball}): the mites go to it',
  cl4b_obj_lens: 'Take the lens from its mount in the old room',
  cl4b_sub_turn: 'Turn it to the cracked wall first',
  nl_obj_lens: 'Find out what shakes the old room', nl_sub_turn: 'Turn Ilka\'s lens to the cracked wall ({k})', nl_h_lens_sol: 'Stand by the lens on its three legs and turn it to the cracked wall ({k}).',
  cl4b_h_door_dir: 'A hidden door leads on from the east floor.',
  cl4b_h_door_pl: "The route board is on the far platform. The arches stand against the floor's west wall, south of it.",
  cl4b_h_door_sol: 'Turn the ticket on the board ({k}) until a wheel, a jar and an arch show in a row. Then push the arch past the wheel and the jar ({k}).',
  cl4b_h_cata_dir: "The way on is the catacombs' far door, at their east end.",
  cl4b_h_cata_pl: 'Through the iron door on the east floor. Two crystal mites wait inside.',
  cl4b_h_cata_sol: 'A ball ({ball}) on the bell in the burial room draws the mites to it; it is in reach from the quiet sand walk. The planks knock under a careless step: Discreet ({d}) keeps them quiet.',
});
