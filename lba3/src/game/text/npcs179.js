// NPCS-179 (docs/lba-maturity/NPCS-179.md; LBA2-NPCS.md §8): LBA2's people twelve years on, the first wave, and the
// Zeelichians at Citadel Spaceport (P184). Names and characters are a fan tribute; every line here is ours. English only;
// short, plain lines. No night, evening, tonight, sunset, dawn or dusk: two suns, no time of day.
// Keys: rs_<id>_… for the residents on rounds (story/citizens.js reads them by the town's state and the port's phase),
// ip_mb_astrid_… for the Queen (story/islandpeople.js), the rest said by story/npcs179.js.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)
import { old613 } from '../text613.js';   // (TEXT-613: ?text613=old puts the old lines back)

Object.assign(STR.en, {
  n_zed: 'Zed', n_felix: 'Felix', n_amos: 'Amos', n_missbloop: 'Miss Bloop', n_oldtim: 'Old Tim', n_ferdi: 'Ferdi',
  n_leone: 'Leone', n_tabata: 'Tabata', n_anatole: 'Anatole', n_carlo: 'Carlo', n_johnny: 'Johnny Rocket',
  n_mb_astrid: 'Queen Astrid', n_kroptman: 'Colonel Kroptman',
  n_zp_vrell: 'Vrell', n_zp_maun: 'Maun', n_zp_tosk: 'Tosk',

  // ================================================================ Citadel: Zed, the mushroom picker
  rs_zed_dry: "No rain for a month, and look: mushrooms. Warm ones. I'm not complaining.",
  rs_zed_hot: "They come up round the heat posts now. Mushrooms like the Project. I'm not sure the Project likes mushrooms.",
  rs_zed_0: "Don't swim off the headland. It gets deep all at once. Ask me how I know.",
  rs_zed_1: "Sun on my back, a basket on my arm. Some people want more from life. I've met them. They look tired.",
  rs_zed_work: "Shh. You have to sneak up on a mushroom.",
  rs_zed_evac: "Packed? I'm packed. The basket comes. The basket always comes.",
  rs_zed_home: "Back on my bench, back in the sun. The mushrooms waited for me. Good mushrooms.",

  // ================================================================ Citadel: Felix, who only catches crabs
  rs_felix_dry: "The well's dry and the harbour's full. The crabs won't share.", o613_rs_felix_dry: "No water in the well, plenty in the harbour. The crabs won't share it.",
  rs_felix_hot: "The water by the quay is warm now. The crabs come up to sit in it. So do I.",
  rs_felix_0: "Twelve years, and still nothing but crabs. Now the Esmers pay double for them. I don't understand money.",
  rs_felix_1: "Tralu Rock? They named an island after it? Then I'm staying on this one.",
  rs_felix_2: "I used to throw the crabs back. Now Neska buys them. The crabs liked it better before.",
  rs_felix_work: "Quiet, please. Something's nibbling. It's a crab. It's always a crab.",
  rs_felix_evac: "My boat holds six. Tell Zoé. Six, if they don't mind crabs.",
  rs_felix_home: "A whole fish today. A real one. I let it go. I didn't know what to do with it.",

  // ================================================================ Citadel: Amos, under the tree on the plateau
  am_0: "I bought cough drops today. I don't have a cough. I have a pharmacist.",
  am_1: "Every day I go in. Every day I buy something. I'm the most cured man on Citadel.",
  am_2: "Her brother plays that tune on Otringal now. The cliffs have been very quiet.",
  am_ask1: "Would you take her this? It's a note. A short note. I wrote it forty times.",
  am_ask2: "Don't read it. It's not interesting. It's very interesting. Don't read it.",
  am_wait: "Did she read it yet? Don't tell me. No, tell me.",
  am_after: "She said hello. I said cough drops. It's a start.",
  am_evac: "Everyone's at the depot. I'll go when she goes. I can carry jars.",
  am_home: "One day I'll just say hello. Today I said nothing, very bravely.",
  am_home_done: "We walked round the square twice. She talked. I nodded. I'm very good at nodding.",
  am_tw_give: "Amos asked me to give you this.",
  ph_note1: "From Amos? He was in this morning. For cough drops. Again.",
  ph_note2: "He could just say hello. He comes in every day. I'll tell him that. Myself.",
  w179_raph_note: "A note for my sister, from the cough-drop man? She's known for years. Go on. She'll laugh. Kindly.",
  it_n179_note: "Amos's note", itd_n179_note: 'A folded note for the pharmacist, written forty times. The last one was short.',
  n179_j_amos: 'The note under the tree',
  n179_j_amos1: 'Take Amos\'s note to the pharmacist.',
  n179_j_amos2: 'Tell Amos she read it.',

  // ================================================================ Citadel: Miss Bloop, in a corner of Mr Bazoo's shop
  rs_missbloop_0: "Admission is fifteen kashes. Not for you, of course. For you, ten.",
  rs_missbloop_1: "My old clerk retired. He still comes in and asks me for the fee.",
  rs_missbloop_2: "That bust is Twinsen. People say it looks like nobody. Nobody has complained.",
  rs_missbloop_home: "We reopen on Monday. Admission free. Don't tell anyone. They'd come.",
  mb179_ask1: "I'm opening a new case: The Project Years. All I need is one real thing from these years. Something that was there.",
  mb179_ask2: "Not a souvenir from the spaceport. They sell those by the crate. A real one.",
  mb179_wait: "Still nothing for my case? The label is ready. The label is lonely.",
  mb179_hint: "Ask Tibbo. He fixes half of Citadel and keeps the other half in his drawers.",
  mb179_give1: "A dead bulb! From the first heat post! Look at the soot. That soot is history.",
  mb179_give2: "Fifteen kashes, and your name on the label. Small print. Very small.",
  mb179_after: "Have you seen my new case? People stop to look at a bulb. That's a museum.",
  tb179_bulb1: "A souvenir for Miss Bloop? Here. The first heat-post bulb on Citadel to burn out. The Project said to throw it away.",
  tb179_bulb2: "I didn't. I never throw anything away. That's how you run a repair shop.",
  mb179_case: "THE PROJECT YEARS. One heat-post bulb, the first to burn out on Citadel. Lent by Tibbo. Found by Twinsen.",
  mb179_case_empty: "THE PROJECT YEARS. The case is empty. The label is ready.",
  mb179_tunic: "A tunic like the Hero's, on a stand. A card says COPY. A smaller card says SORRY.",
  p_n179_case: 'Read the label',
  mb179_toast: '{n} kashes from Miss Bloop',
  it_n179_bulb: 'A burnt-out bulb', itd_n179_bulb: "The first heat-post bulb to burn out on Citadel. Tibbo kept it. Miss Bloop wants it.",
  n179_j_bloop: 'The Project Years',
  n179_j_bloop1: 'Find one real thing from these years for Miss Bloop\'s new case.',
  n179_j_bloop2: 'Bring the bulb to Miss Bloop.',

  // ================================================================ Chez Luc: Old Tim, the waiter
  rs_oldtim_dry: "No water in the well. Luc's making the soup with lemonade. Don't order the soup.",
  rs_oldtim_0: "Fifty years at Luc's tables. The tables are newer. I'm not.",
  rs_oldtim_1: "There's a boy in town named after me. He's quicker with a tray. He's quicker with everything.",
  rs_oldtim_2: "Soup of the day is soup. It's been soup for fifty years. Nobody has asked for the menu.",
  rs_oldtim_work: "Mind the tray. Mind the glasses. Mind your elbows.",
  rs_oldtim_home: "A party in Bug Street, and they still come here after. Good. I'd miss them.",
  tim179_name: "Old Tim at Luc's? I'm named after him. He saves me the cherry off every glass.",

  // ================================================================ Citadel Spaceport: Ferdi, the second pilot
  rs_ferdi_g0: "Grounded. Project order. I've polished the same lever four times.",
  rs_ferdi_g1: "The last time I flew to Zeelich I was eight and nobody asked me. This time I'll be driving.",
  rs_ferdi_f0: "Daily to Zeelich. My old class flies free. Every one of them said no, thank you.",
  rs_ferdi_f1: "Second pilot. I sit on the right, and the first pilot tells me what I did wrong.",
  rs_ferdi_e0: "Project ships only. They let me carry the bags. I'm a very qualified bag carrier.",
  rs_ferdi_c0: "The council counts everyone on every flight now. I don't mind. Last year nobody counted me at all.", o613_rs_ferdi_c0: "The council counts everyone on every flight now. I don't mind. Somebody should.",
  rs_ferdi_a0: "Flights again. A window seat for anyone who asks. They all ask.",

  // ================================================================ Citadel Spaceport: the Zeelichians (P184)
  rs_zp_vrell_g0: "Stuck on Twinsun until the flights run. My family thinks I'm on holiday. I am, now.",
  rs_zp_vrell_g1: "Your suns are very loud. I mean bright. In Esmer it's the same word.",
  rs_zp_vrell_f0: "Home, then back next month. I've started buying your soap. Don't tell anyone above the clouds.",
  rs_zp_vrell_a0: "I came for a week, twelve years ago. I still have the return ticket somewhere.",
  rs_zp_maun_f0: "Ship crew. I check the seats, the belts and the faces. The faces are the hard part.",
  rs_zp_maun_f1: "Twinsunians always ask if we have rain on Zeelich. We have clouds. They're below us.",
  rs_zp_maun_a0: "Full ships both ways again. We count the cases twice. People bring presents.",
  rs_zp_tosk_g0: "No passengers, but the cargo still flies. Glaze, spice and someone's piano.",
  rs_zp_tosk_g1: "Gurt lifts with his back. I lift with my head. We both get there.",
  rs_zp_tosk_f0: "Twinsun crabs, packed in seaweed. Very fresh. Very angry.",
  rs_zp_tosk_e0: "Project cargo only, and people's bags. The bags are heavier. They're full of homes.",
  rs_zp_tosk_a0: "Cases on, cases off. I'd say I'm bored, but the piano came back.",

  // ================================================================ the School of Magic: Leone and Tabata
  le_0: "Mr Ker'aooc sees everybody for everything. The appointments are mine.",
  le_1: "This umbrella has been stolen once. Once.",
  le_2: "The bowls players come every week. Their backs are fine. They come for his tea.",
  le_crisis: "Half of Citadel is on the waiting list. I've put them in order of complaining.",
  le_after: "Mr Ker'aooc took a day off. He spent it treating me. I wasn't ill. He insisted.",
  rs_tabata_0: "The last time Zeelich offered wizards a free trip, I spent it inside a statue.",
  rs_tabata_1: "A plan that saves thirty in a hundred. I've seen a list like that before. I was on it.",
  rs_tabata_2: "I read every offer from Zeelich twice. The second time upside down. You'd be surprised.",
  rs_tabata_3: "I told Zoé about the kiss myself, years ago. We get on very well.",

  // ================================================================ Kesh: Anatole and Carlo, at the bowls, by the yacht stop
  an_0: "My back is perfect. Ker'aooc says so. Carlo says it's unsporting.",
  an_1: "Thirty years with the same partner. Spheros don't change partners. Or scores.",
  an_ferry: "Carlo is delighted. He's never been delighted before. It's unsettling.",
  an_evac: "Citadel's packing? We'll keep the pitch warm for when you're back.", o613_an_evac: "Citadel's packing? We'll keep the pitch warm. Somebody has to.",
  an_home: "Carlo gave me a point. I'm worried about him.",
  ca_0: "Mr Twinsen! Mind the jack. Last time, you stood on the jack.",
  ca_1: "Twelve years, and he still claims that point. The point is mine.",
  ca_ferry: "No ferry? Good. Fewer people walking through the game.",
  ca_evac: "They're moving a whole town, and nobody has touched the jack. That's civilisation.",
  ca_home: "One point. Out of kindness. Don't write it down.",

  // ================================================================ Otringal, the Imperial Hotel: Johnny Rocket
  jr_0: "Johnny Rocket. Yes, that one. First Zeelichian on Twinsun. Also the first to get sunburnt there.",
  jr_1: "The Project pays me to smile on its posters. One day I'll read what I'm smiling at.",
  jr_2: "Haskel went down a mine. I went to another planet. We don't discuss it.",
  jr_3: "My memoirs. Chapter one. Still chapter one. A lot happened before breakfast.",
  jr_crisis: "Everyone wants a word from me about Twinsun. For once, I'm listening first.",
  jr_after: "They've taken my poster down. I asked to keep it. It's in my room, smiling at me.",

  // ================================================================ Mosquibee Island: Queen Astrid
  ip_mb_astrid_0: "Everyone with a plan for Zeelich comes to this hive first. I listen. Then I count my bees.",
  ip_mb_astrid_1: "The last time Zeelich held a grand ceremony, I stayed home. They came and fetched me anyway.",
  ip_mb_astrid_crisis: "The bees won't land on the east side. They're never wrong. I'd like them to be.",
  ip_mb_astrid_after: "The bees land everywhere again. I've stopped counting them. Mostly.",

  // ================================================================ the Hamalayi: Colonel Kroptman (LBA1)
  kr_0: "Colonel Kroptman, retired. The last time I crossed this pass, I came back in a tank. You'll walk. Listen to Yorna.",
  kr_1: "FunFrock's fortress is ice to the roof now. Good. I never liked the wallpaper.",
  kr_mon: "A camp, a fire, a roll call. I've missed this. Don't tell my knees.",
  kr_mend: "Half of us go down to mend Lhar. I supervise. Somebody has to point.",
  kr_home: "Home in Lhar. I've hung up the beret. It keeps falling down again.",

  // ================================================================ Gleb the Chronicler (with thanks to Gleb, pilot tester)
  n_gleb: 'Gleb the Chronicler',
  gl_0: "Gleb, chronicler. I'm writing The Chronicle of Twinsun. Twelve years of it. I'm on page four.",
  gl_1: "I remember every face from twelve years ago. Some have new hats. I write the hats down too.",
  gl_2: "I've counted the purple tins. I haven't reached one either.",
  gl_bloop: "Miss Bloop? Bazoo's shop, the corner case. She'll talk your ear off.",
  gl_square: "Noted: the well. Everyone stands round it now, just to listen.",
  gl_kesh: "Two old friends by the yacht stop, arguing over one point. Twelve years. Still one point.",
  gl_zee: "Zeelich changes slower than Twinsun. Except the prices. I write those in pencil.",
  gl_zee2: "Noted: a Wannie lives up in the sun now, by the washing line. Hood on. She waves.",
  gl_crisis: "Everyone's packing, so I'm writing faster. Somebody should remember how it looked.",
  gl_nudge: "My notes say you're after this: {obj}",
  gl_nudge_lead: "My notes say you're after this:",   // (GLEB-299: the dubbed part of gl_nudge; never shown on its own)
  gl_nudge_none: "My notes say nothing pressing. Take a walk. I'll write it down.",
  ep_credit_gleb: 'Gleb the Chronicler — with thanks to Gleb, pilot tester',
});
old613();
