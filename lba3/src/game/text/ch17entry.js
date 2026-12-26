// CH17-ENTRY (CH17-30-PLAN.he.md "the island goes dark", 9.12; docs/lba-maturity/CH17-ENTRY.md): the way into chapter 17
// and the small hints in chapters 8–16. English is the source; the Hebrew is in he/ch17entry.js. `?ch1718=old`: none of
// these lines is said.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  n_c17_envoy: 'Envoy Zuri',
  // ---- the ending dinner: the lights flicker twice, then the flare from the window (story/ch17entry.js dinner)
  c17_zoe_see: 'Did you see that?',
  c17_ar_look: 'Look! Out the window!',
  c17_tw_flare: 'A distress flare. Out over the sea, toward Principal Island.',
  c17_zoe_morning: "The ferry won't cross in the dark. First thing tomorrow, we find out who fired it.",
  // ---- an old save past the ending: the flare, seen in the dark from the harbour or from home (no night words: two suns)
  c17_cap_later: 'Later, in the dark',
  c17_cap_later_sub: 'Citadel Island',
  c17_tw_morning: "Nothing crosses in the dark. I'll find out in the morning.",
  // ---- the next morning: a knock, the envoy, the letter
  c17_toast_knock: 'Morning. Someone is knocking at the door.',
  c17_env_1: "Forgive the puddle. The ferry's deck was more sea than deck this morning.",
  c17_zoe_1: 'Come in out of the wet. You came over from Principal Island?',
  c17_env_2: "From the embassy there. I carry a letter for Twinsen, under two seals: Citadel's and Zeelich's.",
  c17_letter: 'Inside, there\'s one line. "The council cannot sit in the cold. They ask for the one who was there."',
  c17_tw_1: "Yesterday's flare. That was the island?",
  c17_env_3: 'When the shield draws hard, every light on its line dips. Ours went out: the pipe to the island was never joined.',
  c17_zoe_2: 'Then go. And this time, be back for dinner.',
  c17_ar_1: 'Can I come?',
  c17_env_4: "The ferry waits at Citadel harbour. I'll be aboard, dripping.",
  c17_env_4_off: "I'll wait at Citadel harbour. The ferry went back for repairs, and it isn't running yet.",
  c17_env_wait: "Whenever you're ready. The ferry's at the quay, and I'm nearly dry.",
  c17_env_wait_off: "The ferry isn't running yet. I'll be here when it is.",
  c17_env_island: "Welcome to Principal Island. The council sits in the embassy's hall, at the east end of the quay.",   // (CH17-COUNCIL: was 'Keep your coat on; the council will send for you.')
  c17_toast_noferry: "The ferry to Principal Island isn't running yet.",
  // the objective's step (under the free roam's own headline) and the journal
  c17_obj_night: 'Go home. Morning will tell who fired that flare',
  c17_obj_door: 'Someone is at the door at home',
  c17_obj_ferry: 'Take the ferry from Citadel harbour to Principal Island',
  c17_obj_harbour: "Go to Citadel harbour (the ferry to Principal Island isn't running yet)",
  c17_j_flare: 'A red distress flare rose over the sea, toward Principal Island.',
  c17_j_letter: 'The embassy\'s envoy brought a letter under two seals: "The council cannot sit in the cold. They ask for the one who was there." The ferry leaves from Citadel harbour.',
  c17_j_letter_off: 'The embassy\'s envoy brought a letter under two seals: "The council cannot sit in the cold. They ask for the one who was there." The ferry to Principal Island isn\'t running yet.',
  // ---- the hints in chapters 9–16: talk of a council of both worlds (once each), and Amaru after the vote
  c17_h_joe: 'People say both worlds will sit at one council someday. I hope they have chairs for elves.',
  c17_h_xil: "My cousin's crew is building on Principal Island: an embassy, for a council of both worlds, they say. You can see the scaffolding from the pier.",
  c17_h_oma: "There's talk of a council of both worlds. Two sets of forms! I've ordered more ink.",
  c17_amaru_sit: 'Someday both worlds will sit at one table, and neither will vote against the other.',
  // ---- CH17-COUNCIL (docs/lba-maturity/CH17-COUNCIL.md): chapter 17's opening in the embassy's hall on Principal Island
  n_c17_mayor: 'Mayor Bertol',
  n_c17_esmer: 'Delegate Vatta',
  c17_title: 'The Joint Council',
  // the council in session (twelve turns: Citadel and Zeelich at odds, the chair, the Water Office, the embassy, Twinsen)
  c17_cn_1: "Citadel waited twelve years for warm pipes. I won't send our heat back into that shield.",
  c17_cn_2: "That shield is why Citadel still has pipes. Zeelich won't vote to thin it for anyone's bathwater.",
  c17_cn_3: 'My crews built the bore and the pipes both. Pick one for us to break our backs over, and we\'ll do it once.',
  c17_cn_4: "Twinsen. Good. We meant to hear Vesk's case, and we can't even agree who gets to be warm.",
  c17_cn_5: "We don't have to choose. The Water Office book puts the harbour row on this island's line, and the line just stops.",
  c17_cn_6: "Three joints between the Library's heat column and the harbour row. Until they're mended, the embassy's stove is a candle in a teapot.",
  c17_cn_7: "Then the heat comes first. Where's the first break?",
  c17_cn_8: "At the column itself, beside the Library. The pipe hangs open there; you can't miss it.",
  c17_cn_9: "And when we do hear Vesk, I want his plans explained. They're in his hand, but the figures start halfway through, as if he copied the first half.",
  c17_cn_10: "Then find out from where. Merrow keeps the Library's catalogue. Begin there, and quietly.",
  c17_cn_11: "Quietly, on this island? They'll know by lunch.",
  c17_cn_12: 'Heat first, then the hearing. This council sits until the room is warm enough to judge in.',
  // talked to again, in the hall (one line each)
  c17_rt_chair: "The pipe first, then Merrow's catalogue. We'll be here; it's too cold to stand up.",
  c17_rt_mira: "Start at the Library's heat column. The book says three breaks, and the book is usually right.",
  c17_rt_sela: 'Half a set of figures is still a trail. Ask Merrow what the catalogue says.',
  c17_rt_mayor: "Twelve years I've promised Citadel warm pipes. This island shouldn't have to wait as long.",
  c17_rt_esmer: "Find the breaks and my crews will make them last. We can't weld what nobody's found.",
  c17_rt_envoy: 'Forgive the draught. The embassy was built for speeches, not for warmth.',
  // the objective (a step under the free roam's headline until the council opens; then its own headline and two threads)
  c17_obj_hall: "The joint council sits in the embassy's hall, at the east end of the quay",
  c17_obj_head: 'Warm the joint council enough to judge',
  c17_obj_heat: "Get the heat to the harbour row: the copper pipe's first break is at the Library's heat column",
  c17_obj_cat: "Look in the Library's catalogue: Merrow keeps it",
  // the journal's section (titled "17. The Joint Council")
  c17_j_hall: "The joint council sits in the embassy's hall: Mira and Mayor Bertol for Citadel, Amaru and Sela for Zeelich, Envoy Zuri, and Delegate Vatta for the Esmer crews. Before they judge Vesk, they have to settle the shield and the heat.",
  c17_j_heat: "Restore: the copper pipe from the Library's heat column to the harbour row is broken in three places. The first is at the column.",
  c17_j_cat: "Evidence: Vesk's plans are in his own hand, but his figures start halfway through. Merrow keeps the Library's catalogue.",
});
