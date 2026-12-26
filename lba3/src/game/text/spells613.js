// SPELLS-613: Twinsen's spells on the main path (story/spells613.js) and the wind gust (../spells613.js). English only.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)
import { old613 } from '../text613.js';   // (TEXT-613: ?text613=old puts the old lines back)

Object.assign(STR.en, {
  // ---- the wind gust: its name, the inventory's line, how to use it
  wp_wind: 'Wind Gust',
  it_wind: 'Wind Gust', itd_wind: "Blows out small fires, turns fans and mills, and shoves back whatever is light enough. Bersimon's weather, in your palm. 2 magic.", o613_itd_wind: 'Use it here (or pick it on the weapon wheel) to take it in hand, then attack to cast it. Bersimon\'s weather, in your palm. Blows out small fires, turns fans and mills, shoves back what is light enough. 2 magic.',
  sp_how_wind: 'Wind Gust: {r} until it is in your hand (or hold {w}: the wheel). {k}: blow at whatever is in front of you',
  sp_toast_catch: 'Learned along the way: {what}.',

  // ---- chapter 4: the lightning (the dig's gate, the School of Magic, Bersimon's tent)
  sp_c4_look: "Something's glittering, down on the terraces. And now it's moving. There's more than one.",
  sp_c4_ilka1: 'Crystal mites. They nest wherever the ground runs warm. Hit one and the rest come running.',
  sp_c4_tw1: 'Then I want something that hits them all at once.',
  sp_c4_ilka2: 'Bersimon\'s lightning jumps from one to the next, if he ever finished it. Ask Rector Hougo at the School of Magic, here on the island.',
  sp_c4_alone: 'Too many to fight one at a time. Bersimon used to talk about a lightning spell. Rector Hougo at the School would know.',
  sp_c4_toast_where: 'The School of Magic is on this island. Its star is on your map.',
  sp_c4_gate_again: 'Not with that nest down there. The School of Magic first.',
  sp_c4_gate_ber: 'Not yet. Bersimon has a pearl to turn into lightning.',
  sp_c4_hougo1: 'Mites in the dig? Then you want Bersimon, not me. He\'s been one pearl short of a lightning spell since we were students.',
  sp_c4_hougo2: 'Here, a pearl of incandescence. His tent is on Citadel\'s north plateau. The ferry\'s at the dock.',
  sp_c4_ber_ask: 'Mites, is it? Lightning would sort them out, but I\'m one pearl of incandescence short. The School of Magic keeps a jar, on Desert Island.',
  sp_c4_ber3: 'There. Point and think of thunder: it jumps from one mite to the next, so let them bunch up. Three magic a go.',
  sp_c4_toast_mites: 'Lightning: {r} until it is in your hand, then {k} at a mite. It jumps to two more nearby.',
  sp_c4_obj: 'Get Bersimon\'s lightning for the dig\'s mites',
  sp_c4_sub_pearl: 'A pearl from Rector Hougo (School of Magic, Desert Island)',
  sp_c4_sub_ber: 'Bring it to Bersimon\'s tent (Citadel, by the ferry)',
  sp_j_c4: 'Crystal mites nest in the dig. Bersimon made his lightning from Rector Hougo\'s pearl: it jumps from one to the next',

  // ---- chapter 6: the protection ward (Ker'aooc in Lhar, at the lift)
  sp_c6_ker_hi: 'The School sent me north to see Lhar through the move. Chilblains, coughs, one goat bite. Hold still.',
  sp_c6_ker_after: 'Mind the ward. It holds for a while, not for ever.',
  sp_c6_ker1: 'Twinsen, before you crank that. The gorge under this lift is where the ice mites sleep, and nothing wakes them like a winch.',
  sp_c6_tw1: 'And you\'d like me harder to bite.',
  sp_c6_ker2: 'I\'d like you to be less work for me. Hold still: a ward. While it holds, their bites land half as hard.',
  sp_c6_ker3: 'It runs on your own magic, so I\'ve topped that up. Cast it when they crowd you, not before.',
  sp_c6_toast_ward: 'Mites! Protection: {i}, then use it. Blows land half as hard for 15 seconds.',
  sp_c7_ker: 'The monks feed me better than the School does. Don\'t tell Hougo.',
  sp_j_c6: 'Ker\'aooc came north with Lhar and warded me against the ice mites before the first trip',

  // ---- chapter 10: the wind gust (the fortress shelter)
  sp_c10_ber1: 'Twinsen, over here! The hammering in the pipes tipped their stove over. The straw\'s smouldering in the doorway and the vent fan\'s seized.',
  sp_c10_gil1: 'Forty people in there and the air\'s going grey. A bucket chain\'s too slow, and the cistern\'s for drinking.',
  sp_c10_ber2: 'Then we use air: weather is my trade. Hold your hand out flat, like that, and push from the shoulder.',
  sp_c10_ber3: 'That\'s a gust. It blows out small fires, turns fans and mills, and shoves anything light out of your way, mites included. Two magic a go.',
  sp_c10_ber4: 'The straw first, then the fan on the stack round the side. Face it squarely and give it a good push.',
  sp_c10_ber_fire: 'The straw, Twinsen. Stand close, face it, and push.',
  sp_c10_ber_fan: 'Now the fan. It only needs a shove to get going.',
  sp_c10_gil_wait: 'Smoke first. Thanks later. I\'ll have both ready.',
  sp_c10_fire_look: 'Smouldering straw, right where people come out. A gust would do it.',
  sp_c10_fire_look0: 'Smouldering straw, right where people come out. Too near the door for a bucket chain.',
  sp_c10_fan_look: 'The vent\'s fan, seized with soot. Not broken. It needs a push to get turning.',
  sp_c10_fan_look0: 'The vent\'s fan, seized with soot. Not broken, just stuck.',
  sp_c10_fire_out: 'Out. Only smoke now.',
  sp_c10_fan_on: 'It\'s turning. The smoke\'s going up the stack.',
  sp_c10_fan_side: 'It rattles, but the gust goes across it. I need to blow straight into the blades, from the side of the shelter.',
  sp_c10_tw_both: 'Fire out, fan turning. I could get used to this.',
  sp_c10_ber_done: 'Don\'t. Weather goes to people\'s heads. Go on, Gilbert\'s been waiting to thank somebody.',
  sp_c10_obj: 'Clear the smoke from the fortress shelter with the gust',
  sp_c10_sub_fire: 'Blow out the smouldering straw',
  sp_c10_sub_fan: 'Get the vent fan turning',
  sp_j_c10: 'Bersimon taught me a gust at the fortress shelter. It blew out the straw and got the vent fan going',

  // ---- the gust's later uses (optional)
  sp_l_drift_look0: 'Sand banked up against the wall, and something metal under it. Too much to dig out by hand.',
  sp_l_drift_look: 'Sand banked up against the wall, and something metal under it. A good gust would shift this.',
  sp_l_drift_half: 'Half of it gone. One more.',
  sp_l_drift_done: 'An old tool locker, lid rusted open. Somebody\'s wages never got collected.',
  sp_j_l_drift: 'Behind the condenser hall on Desert Island, a sand drift hid an old tool locker',
  sp_l_wheel_look0: 'A wind wheel, its cloth vanes frozen stiff. A little offering box on the post, iced shut.',
  sp_l_wheel_look: 'A wind wheel, its cloth vanes frozen stiff. A gust into the vanes might get it going.',
  sp_l_wheel_side: 'It creaks, but the gust slides past. Into the vanes, from in front.',
  sp_l_wheel_done: 'It\'s turning, and the bell\'s ringing. The ice on the box cracked off. A clover leaf inside.',
  sp_j_l_wheel: 'The monks\' wind wheel on the Hamalayi\'s glider field turned again for a gust',
  sp_l_toast_ridge: 'A narrow ridge, and mites on it. Wind Gust ({r}, then {k}) pushes them back.',
});
old613();
