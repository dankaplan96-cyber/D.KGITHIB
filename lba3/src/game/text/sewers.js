// Under the Street: Citadel's old sewers (src/game/story/sewers.js). English only.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)
import { old613 } from '../text613.js';   // (TEXT-613: ?text613=old puts the old lines back)

Object.assign(STR.en, {
  sw_title: 'Under the street',
  p_sw_lift: 'Lift', p_sw_ease: 'Ease', p_sw_down: 'Go down', p_sw_up: 'Go up',
  it_sw_map: "Arthur's map", itd_sw_map: 'Drawn in crayon: the street, the hatch, a ladder, a big X. "A + L. KEEP OUT. (Not you, Lulu.)"',
  sw_toast_owed: 'The clover from the old chest: in your pocket',
  sw_toast_owed2: '{n} kashes from the cave: in your pocket',
  n_fosse: 'Fosse',
  p_sw_bolt: 'Draw catch', p_sw_unlock: 'Unlock', p_sw_shut: 'Shut',
  it_sw_key: "Bersimon's key", itd_sw_key: 'A small brass key with a star for a bow. For the little room under the town.',

  // ---- the street hatch
  sw_hatch1: "Something knocks down there. Clank... clank. Like a pipe with hiccups. And chalk on the rim: an arrow, \"A + L\". That's Arthur's writing.",
  sw_hatch2: '(The old sewers. I haven\'t been down there since FunFrock\'s days.)',

  // ---- the valve
  sw_valve1: "The Project's new valve. They bolted it straight onto the old gate winch, and its brace runs through the drum. No wonder it knocks.",
  sw_valve2: 'Eased shut. Quiet. And the winch turns again.',
  sw_valve_after: 'Quiet now. Someone at the Project will wonder why.',

  // ---- the chest
  sw_chest1: 'A rolled-up map, a stub of chalk... and under them, a few old kashes nobody came back for.',
  sw_chest2: 'The map has a big X on this room. And a boat drawn in the corner.',
  sw_chest_after: 'Empty, apart from chalk dust.',

  // ---- Arthur, afterwards
  sw_tw_ar1: 'I found your map. Under the street.',
  sw_ar1: 'You went down the drain? Does Mum know?',
  sw_tw_ar2: 'Does she know you did?',
  sw_ar2: "...We went before the new pipe. Lulu held the torch. Then the gate stuck and we couldn't get back in.",
  sw_tw_ar3: "It's open again. Next time, take me. I could use someone who knows the way.",
  sw_ar3: 'Deal. You hold the torch.',

  // ---- SEWERS-1: the other ways in
  sw_fall1: "Straight down into the old sewers. Fenn wasn't joking.",
  sw_bolt1: 'The catch is off. This lift goes up to the terrace behind the school.',
  sw_lid_shut: "The lid won't lift. Something holds it from below: a catch, by the feel of it.",
  sw_pink1: "The lift's lever has a padlock on it down here. It only goes one way.",
  sw_works_shut: "Padlocked. This lift won't take me up.",
  sw_works_shut2: 'Padlocked. Fosse has the key.',
  sw_gdoor_shut: 'A little blue door with a brass star on it. Locked.',
  sw_gdoor1: "Bersimon's key fits.",

  // ---- Bersimon
  sw_ber1: "Warm air, Twinsen. Rising under the town where it shouldn't. My knees feel it before I do.",
  sw_ber2: "I keep a weather globe down there, in a little room off the old water hall. If that air has got to it, it'll be blind as a fog.",
  sw_tw_ber: 'Down there? How do you get down there?',
  sw_ber3: "Under the rug. Every good tent has a trapdoor. Here's the key of the room. Go and have a look for me.",
  sw_ber_globe1: 'You cleared my globe! I felt the weather come back into my fingers.',
  sw_ber_globe2: "That's where I keep a little of it. Every time I top up your magic, that's the jar I dip into.",

  // ---- the globe
  sw_globe_fog: "Bersimon's globe. All fogged up inside. That pipe's puffing warm air right at it.",
  sw_cock1: 'Shut. The fog is thinning...',
  sw_globe2: "So this is how Bersimon reads the sky from his tent.",
  sw_sky_clear: 'Clear over Citadel. Both suns up, not a cloud.',
  sw_sky_haze: 'Hazy over Citadel. A soft morning sort of sky.',
  sw_sky_rain: 'Rain over Citadel. Light, but I\'d take a hood.',
  sw_sky_wind: 'Wind over Citadel. Leaves going round and round in there.',
  sw_sky_storm: 'A storm over Citadel. Little lightning flickers in the glass.',

  // ---- Fosse, the sewer man
  sw_fo1: 'Forty years I kept these drains. Twelve quiet ones. Then the Project ran a pipe down my well-house.',
  sw_fo2: "Clank. Clank. All day. It's their valve on the old winch, out on the island. The brace goes right through the drum.",
  sw_tw_fo: "I'll take a look.",
  sw_fo3: "Ease it shut and I'll take my padlock off the lift for you. Keeps the Project's men from coming up my way.",
  sw_fo_again: 'Still knocking. The valve, on the island. I can hear it in my teeth.',
  sw_fo_quiet1: 'Listen. Nothing. Quiet again, like before the pipe.', o613_sw_fo_quiet1: 'Listen. Nothing. Twelve years, and now a quiet day.',
  sw_fo_quiet2: "Padlock's off the lift for you now. Up it and you're in the lower town. Don't tell the Project.",
  sw_fo_after: 'Quiet. I could get used to it. I won\'t, mind. Something else will knock.',

  // ---- Tralu's cave
  sw_case: "A guitar case. 'RAPH' burned into the lid. The lighthouse keeper never came back for it.",
  sw_cache1: 'Under the lantern, a tin box. Someone\'s rainy-day stash: a few kashes.',

  // ---- the journal
  sw_j_knock: "Something knocks under the street hatch in the lower town. Arthur has been down there.",
  sw_j_gate: 'The Project\'s valve was jamming the sewer gate. It opens now.',
  sw_j_arthur: "Arthur's map was in the old chest. Ask him about it.",
  sw_j_fosse: "Fosse, the sewer man, wants the knocking stopped. He'll take his padlock off the lift to the street.",
  sw_j_globe: "Bersimon's weather globe is in a little room off the sewer hall. Warm air may have clouded it.",
  sw_j_ber: 'The globe is clear again. Tell Bersimon.',
});
old613();
