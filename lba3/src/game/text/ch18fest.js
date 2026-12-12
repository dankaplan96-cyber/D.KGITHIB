// CH18-FEST (CH17-18-PLAN.he.md chapter 18, "the end"; docs/lba-maturity/CH18-FEST.md): the celebration after the
// verdict, the verdict's end card, and the lines that follow the verdict elsewhere (Vesk in his cell, Baldino, Tolli).
// English is the source; the Hebrew is in he/ch18fest.js. `?ch18=old`, `?ch1718=old` or `?principal68=old`: none of
// these is said or shown. No time-of-day words (two suns): the lanterns are lit for the celebration, by day.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  // ---- out of the hall after the verdict
  c18f_narr: '(Outside, the island has lit its lanterns. Stalls from both worlds fill the old grounds, and the Library is warm.)',
  // ---- the step, the journal, the Hint
  c18f_obj: 'The celebration: find Zoé and Arthur at the market on the old grounds',
  c18f_obj_ok: 'The celebration: the island celebrates with both worlds',
  c18f_j: 'The island is celebrating the end of the hearing. Zoé and Arthur are at the market on the old grounds.',
  c18f_j_done: 'We stayed for the celebration: the lanterns lit, the Library warm, and one market for both worlds.',
  h18f_z_dir: 'Principal Island is celebrating. Zoé and Arthur are waiting at the market.',
  h18f_z_place: 'The market is on the old grounds, inland from the embassy, around the stall Grumm and Ondine built.',
  h18f_z_place_off: "Zoé and Arthur went over to Principal Island's market. The ferry from Citadel's harbour goes there.",
  h18f_z_sol: 'Walk to the market on the old grounds and talk to Zoé or Arthur.',
  // ---- Zoé and Arthur at the market, then the end card
  c18f_zoe_1: 'There you are. Arthur has tried something from every stall.',
  c18f_ar_1: "Zeelich honey, Twinsun bread and one of Grumm's pickles. I'm still deciding about the pickle.",
  c18f_zoe_r: "Vesk mending the shield he cracked, with both worlds watching. I'd like to see that.",
  c18f_zoe_p: 'So he stays in his cell. I thought I would feel glad. Mostly I feel tired.',
  c18f_zoe_q: 'Released on conditions. The council will come back to it, and so will I.',
  c18f_tw: "Let's stay a while. For once, nothing needs mending.",
  c18f_zoe_again: "Arthur went back for another pickle. I'll be here when he regrets it.",
  c18f_ar_again: "Mr Pelleck says he has never sneezed. I'm watching him until he does.",
  // ---- the market's people, and Merrow in the warm Library
  c18f_gr: "Both colours held. Nobody's argued at this stall all day.",
  c18f_on: "Doran's twelve families are on the new list, every one. The children are warm.",
  c18f_es_r: "The crews will work beside Vesk on the shield. We'll see if he learns our names.",
  c18f_es_p: "The crews built his drill. Now we'll keep it as a shield, without him.",
  c18f_es_q: 'Vesk reports to the envoy each morning. The crews would like a report too.',
  c18f_bz: 'Zeelich honey for Twinsun bread. The ferry carries both ways now. I fly beside it.',
  c18f_pe: 'On Zeelich a market needs four forms. Here they just put up a stall. Remarkable.',
  c18f_mw: 'Warm floors, dry pages. Twelve years I read in my coat. Today I took it off.',
  // ---- the end card, by the verdict ({vesk}: one of the four below)
  c18_end_text: 'The bore still turns under the island, now as a shield run by both worlds. The heat posts glow at half heat, for every house, on the list or not. Kesh has its oasis and Lhar its village. On Principal Island the lanterns are lit, the Library is warm, and both worlds share one market. {vesk} The well runs cool.<br><br>Thanks for playing The Awakening.',
  c18_end_text_bl: 'The bore still turns under the island, now as a shield run by both worlds. The heat posts glow at half heat, for every house, on the list or not. Kesh has its oasis and Lhar its village. On Ballastra the lower row is home, and a sleeper wakes when the family asks. On Principal Island the lanterns are lit, the Library is warm, and both worlds share one market. {vesk} The well runs cool.<br><br>Thanks for playing The Awakening.',
  c18_end_v_repair: "By the Twin Council's judgement, Vesk works on the shield every day, under the eyes of both worlds, until it stands without him.",
  c18_end_v_prison: "By the Twin Council's judgement, Vesk stays in a cell in Zeelich's council house.",
  c18_end_v_prison_h: "By the Twin Council's judgement, Vesk stays in a cell in Zeelich's council house. He still reads the shield's numbers every day.",
  c18_end_v_partial: 'Vesk is free on conditions: he stays on Principal Island and reports to the envoy each morning. The Twin Council will come back to his case.',
  // ---- Vesk in his cell after a prison verdict (epilogue.js cellVerdict): what Twinsen asked of the council
  c18_vc_a1: 'Twinsen. You told them I hid what it would cost.',
  c18_vc_tw_a: 'You did. And you chose who would pay for it.',
  c18_vc_a2: "I'd have put it more politely. But you weren't wrong.",
  c18_vc_r1: 'You asked them to let me repair it. Generous of you.',
  c18_vc_tw_r: 'They needed to know you still mind the shield.',
  c18_vc_r2: "And I never once asked about it. Fair enough. I'm asking now.",
  c18_vc_h: 'The readings still come at ten past nine. Somebody has to read them properly.',
  c18_vc_h_again: "Sentenced, and the readings still come at ten past. Some things a council can't fix.",
  c18_vc_l_again: 'Sentenced, fed and bored. Mind the second loop, Twinsen.',
  c18_j_vcell: "The council sent Vesk back to his cell in Zeelich's council house, by the fountain. I could go and see him.",
  c18_j_vcell_h: 'After the verdict I visited Vesk in his cell. He took the sentence better than the soup, and still reads the shield\'s numbers every morning.',
  c18_j_vcell_l: 'After the verdict I visited Vesk in his cell. He took the sentence without a fuss, and he has written the crew a note: watch the second coolant loop.',
  // ---- Baldino (epilogue.js) and Tolli (deeplife.js) on Vesk, by the verdict
  c18_bal_r: 'Vesk works on my shield now, with a guard at his elbow. Two of his three corrections are right. I hate that.',
  c18_bal_q: 'Vesk sends corrections from Principal Island now, by ferry. He pays the postage, at least.',
  c18_tolli_r: 'Vesk checks the second coolant loop himself now, guard and all. Annoying man. He was right.',
  c18_tolli_q: 'Vesk sends notes from Principal Island: watch the second coolant loop. Annoying man. He was right.',
});
