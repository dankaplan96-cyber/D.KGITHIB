// The arsenal: weapons and gadgets, the stalls that sell them and the people who give them (src/game/weapons.js,
// gadgets.js, story/arsenal.js). English only. Item descriptions follow LBA2's where it had the item.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)
import { old613 } from '../text613.js';   // (TEXT-613: ?text613=old puts the old lines back)

Object.assign(STR.en, {
  a_title: 'Odd jobs and gear',
  // ---- weapon names (HUD, wheel)
  wp_blowgun: 'Blowgun', wp_blowtron: 'Blowtron', wp_laser: 'Laser Pistol', wp_glove: 'Wannie Glove', wp_lightning: 'Lightning',
  // ---- inventory
  it_on: 'lit', it_use_hint: 'E: use',
  it_blowgun: 'Blowgun', itd_blowgun: "Fast, accurate darts, but light: a Grobo's armour shrugs them off. Darts: Pippa's stall or Nara's, three for 4 kashes.", o613_itd_blowgun: 'Use it here (or pick it on the weapon wheel) to take it in hand, then attack to fire. Fires darts fast and accurately. Light damage; a Grobo\'s armour shrugs it off. Darts: Pippa\'s stall or Nara\'s, three for 4 kashes.',
  it_blowtron: 'Blowtron', itd_blowtron: 'Darts twice as fast as the old blowgun, and harder. Mosquibee work.', o613_itd_blowtron: 'Use it here (or pick it on the weapon wheel) to take it in hand, then attack to fire. Mosquibee work. Fires darts twice as fast as the old blowgun, and harder.',
  it_laser: 'Laser Pistol', itd_laser: 'An Esmer pistol, accurate at range and hardest on machines. Five shots per crystal cell; without one, each shot costs 2 magic.', o613_itd_laser: 'Use it here (or pick it on the weapon wheel) to take it in hand, then attack to shoot. An Esmer pistol. Straight shots at distant targets, hardest on machines. Each crystal cell gives five shots; without one it burns 2 magic a shot.',
  it_glove: 'Wannie Glove', itd_glove: "Heavy punches that throw enemies back, break old boards and knock their shots back at them. A Wannie miner's glove, made for punching rock.", o613_itd_glove: 'Use it here (or pick it on the weapon wheel) to put it on, then attack to punch. A Wannie miner\'s glove, made for punching rock. Heavy punches that throw enemies back, break old boards, and knock their shots back at them.',
  it_lightning: 'Lightning', itd_lightning: "Strikes what you aim at, then jumps to two more nearby. Bersimon's spell, made with the pearl of incandescence. 3 magic.", o613_itd_lightning: 'Use it here (or pick it on the weapon wheel) to take it in hand, then attack to cast it. Bersimon\'s spell, made with the pearl of incandescence. Strikes what you aim at and jumps to two more nearby. 3 magic.',
  it_protect: 'Protection', itd_protect: "For fifteen seconds, blows land half as hard. Ker'aooc's ward, for when a fight gets hard. 3 magic.", o613_itd_protect: 'Use it here when a fight gets hard. Ker\'aooc\'s ward. For fifteen seconds, blows land half as hard. 3 magic.',
  it_penguin: 'Meca-Penguin', itd_penguin: 'A Nitro-Meca-Penguin: it waddles off, enemies go for it, and a few seconds later it goes bang. Set it down on level, open ground.', o613_itd_penguin: 'Use it here, standing on level, open ground, to set one down. A Nitro-Meca-Penguin: it waddles off, enemies go for it, and a few seconds later it goes bang.',
  it_conch: 'Arthur\'s Conch', itd_conch: 'Blow it near a guard dog and it cowers, so you can slip past. People look round, and on Citadel the Dino-Fly answers. Arthur found it on the beach.', o613_itd_conch: 'Use it here to blow it. Arthur found it on the beach. A deep call: guard dogs cower, people look round, and the Dino-Fly always answers.',
  it_lantern: 'Lantern', itd_lantern: 'A brass lantern that shows what dark corners hide. Use it again to put it out.', o613_itd_lantern: 'Use it here to light it or put it out. A brass lantern. Shows what dark corners hide.',
  it_pearl: 'Pearl of Incandescence', itd_pearl: 'From the School of Magic\'s jar. Bersimon needs it for his lightning spell.',

  // ---- toasts
  a_toast_nodarts: 'No darts left', a_toast_nocharge: 'No crystal charge, and not enough magic', a_toast_nomp: 'Not enough magic',
  a_toast_nopenguin: 'No penguins left', a_toast_onepenguin: 'One penguin at a time', a_toast_penguinroom: 'The penguin needs level, open ground',
  a_toast_protect: 'Protection: 15 seconds', a_toast_lanternon: 'Lantern lit', a_toast_lanternoff: 'Lantern out',
  a_toast_got: 'New: {n}', a_toast_darts: '+{n} darts', a_toast_kashes: '+{n} kashes',

  // ---- stalls
  a_shop_zeelich: "Nara's Stall",   // (C66: title case, as "Pippa's Stall" and the other shops' titles)
  a_sh_blowgun: 'Blowgun, with six darts', a_sh_darts: 'Three darts', a_sh_penguin: 'Nitro-Meca-Penguin', a_sh_lantern: 'Brass lantern',
  a_sh_laser: 'Esmer laser pistol, with a crystal cell', a_sh_cell: 'Crystal cell: five laser shots', a_sh_blowtron: 'Blowtron (Mosquibee work)',
  p_trade: 'Trade', p_take: 'Take', p_look2: 'Look',

  // ---- Nara's case on Zeelich's street
  a_nara_1: "Esmer goods. That pistol came off the shuttle yard's bench: it runs on a crystal cell, or on your own magic if it has to.",
  a_nara_2: 'Need anything?',
  a_nara_tron: "A Blowtron came in from Mosquibee Island. The Mosquibees don't sell to just anyone, but they owe me.",
  a_case_away: "Nara's case. A note on the lid: BACK SOON. PAY IN THE JAR.",

  // ---- Arthur's conch
  // CONCH-1712 (the owner: "it says press to use and it does nothing"): what the call did, said as it sounds (gadgets.js)
  a_conch_dogs: 'The guard dog cowers at the deep note. Slip past it now.',
  a_conch_calm: 'The guard dog trots home and lies down.',
  a_conch_dino: 'Far off, the Dino-Fly lifts his head and answers.',
  a_conch_folk: 'People look round at the deep note.',
  a_conch_none: 'A long, deep note, and nobody near to hear it. Guard dogs cower at it.',
  a_conch_look: "Arthur's conch, on the table by his radio.",
  a_ar_conch1: "That's my conch! I found it on the beach under the lighthouse.",
  a_ar_conch2: 'You can borrow it. Blow it outside. The Dino-Fly always answers.',
  a_tw_conch: "I'll bring it back.",
  a_ar_conch3: 'Without sand in it.',
  a_conch_note: 'A note under it, in Arthur\'s writing: DAD, YOU CAN BORROW IT. THE DINO-FLY ANSWERS.',

  // ---- the School of Magic and the wizards
  a_hougo_pearl: "Twinsen! If you pass Bersimon's tent, take him this. A pearl of incandescence. He's wanted one for his lightning spell since we were students.",
  a_hougo_pearl2: "Tell him the jar's empty now. Otherwise he'll want two.",
  a_hougo_pearl_asked: "Bersimon sent you? Of course he did. Here, a pearl of incandescence. Tell him the jar's empty now.",
  a_ber_ask: "I'm one pearl of incandescence short of a lightning spell. Twelve years short. The School of Magic keeps a jar of them, on Desert Island.",
  a_ber_pearl1: 'A pearl of incandescence! Stand back. Further.',
  a_ber_pearl2: '(The cauldron flashes white. Bersimon\'s eyebrows survive, just.)',
  a_ber_pearl3: "There. Point, and think of thunder. It eats magic, mind. And it jumps to whoever's standing close.",
  a_ker_offer: "I treat everybody for everything. This one's prevention: a ward against blows. Twenty kashes, for the school roof.",
  a_ker_learn: "Done. Three magic, and they hit you half as hard. For a while. Don't test it on purpose.",
  a_ker_poor: 'Twenty kashes. The roof leaks on my patients.',
  a_menu_ward: "Ker'aooc's ward", a_menu_learn: 'Learn the ward', a_note_20: '◆ 20',

  // ---- the dark places (the lantern) and the old boards (the glove)
  a_dark: 'Too dark to see in there. Something glints.',
  a_nook_cellar: 'An old tin box behind a loose stone. FunFrock\'s stamp on the lid; the house is built on older walls. Inside: darts and a few kashes.',
  a_nook_gal: 'A niche cut by hand, older than the Project. Someone left a clover in it.',
  a_nook_ug: "The old Wannie mine. On a crate inside: a miner's work glove, made for punching rock.",
  a_nook_empty: 'Nothing else in there.',
  a_adit_sign: 'WANNIE WORKS. CLOSED. (Someone has added: "DARK. BRING A LAMP.")',
  a_boards: 'The old coal chute, boarded up before we moved in. The boards are nailed tight. A punch might do it. A big one.',
  a_boards_thud: 'Thud. The boards don\'t care.',
  a_boards_cache: "Behind the boards, in the old chute: somebody's purse of kashes.",

  // ---- Baldino's hop-pack (EQ-1, src/game/jetpack.js)
  it_jetpack: 'Hop-Pack', it_worn: 'worn',
  itd_jetpack: 'Baldino\'s hop-pack. In Athletic mode, jump and hold the jump: it lifts you about one storey for a few seconds. It needs ground close below and open sky above, and refills on solid ground.',
  a_jet_hint: "One more thing. My hop-pack, on the peg by the door: take it. Hesk gets you between islands; this gets you up the last storey.",
  a_jet_look: 'Baldino\'s hop-pack. Copper, brass, and an antenna that doesn\'t seem to do anything.',
  a_jet_b1: 'It pushes against the ground, so it needs ground under it. Over a drop it just gives up.',
  a_jet_b2: 'One storey up, a few seconds of push, then it wants solid ground to recharge. Under a roof it won\'t light at all.',
  a_jet_tw: 'And the antenna?',
  a_jet_b3: 'Makes it look finished. In athletic mode, jump and keep holding. Try my test step outside.',
  a_jet_note: 'A label on the strap, in Baldino\'s hand: TWINSEN. JUMP AND HOLD. ONE STOREY ONLY. TRY THE TEST STEP. - B.',
  a_jet_sign: 'BALDINO\'S TEST STEP. No ladder. That is the test.',
  a_jet_tin: 'A tin on the deck, with a note: IT WORKS! Inside, twenty kashes.',
  a_toast_jethow: 'Hop-pack: in Athletic mode, jump and hold {k}',
  a_toast_jeton: 'Hop-pack on', a_toast_jetoff: 'Hop-pack off',
  a_toast_jetroof: 'The hop-pack needs open sky',

  // ---- journal
  a_j_jet: 'Baldino\'s hop-pack hangs on the peg by his workshop door',
  a_j_jetstep: 'Try the hop-pack on Baldino\'s test step, on the street outside his workshop',
  a_j_pearl: "Bersimon wants a pearl of incandescence (the School of Magic, Desert Island)",
  a_j_pearl_give: 'Take the pearl to Bersimon\'s tent on Citadel',
  a_j_dark: 'Something glints in the dark: a lantern would show it',
  a_j_boards: 'The coal chute in the cellar is boarded up. It needs a heavy punch',
});
old613();
