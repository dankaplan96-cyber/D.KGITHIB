// EQUIP-2b: Ilka's singing fork, the Esmer line, the heat flask (src/game/tools.js, story/kit2b.js). English only.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  // ---- names (HUD, wheel, inventory)
  wp_fork: 'Singing Fork', wp_line: 'Esmer Line', wp_heatflask: 'Heat Flask',
  it_fork: "Ilka's Singing Fork", itd_fork: "The dig's tool for finding crystals. Attack: strike it. Warm crystal within reach rings: a crust cracks, a sleeping crystal wakes and glows, a stuck crystal wheel turns. Crystal mites and crawlers within 6 m stagger for 1.5 s; a sentry's crystal-celled guard drops for one hit. 5 s to fall quiet. Crystal only.",
<<<<<<< HEAD
  it_line: 'Esmer Line', itd_line: "An Esmer rope-maker's sticky cord on a hand reel. Attack: cast it, 14 m at most. A cord ring reels you across a gap or up to a ledge; a loose thing comes to you; a light enemy is hauled in; a sentry's shield is yanked aside. It holds only to rings, loose things and light enemies.",
  it_heatflask: 'Heat Flask', itd_heatflask: "Baldino's drawing, Tashi's smithing, a Project heat cell inside. {e} at a heat post, a steam vent or a fire draws its heat. Attack: let it out in front. It thaws and melts, and burns enemies within 2.5 m for 2 (ice creatures 4). One charge; the heat fades in 90 s.",
=======
  it_line: 'Esmer Line', itd_line: "Use it here (or pick it on the weapon wheel) to take it in hand, then attack to cast it at a cord ring. A ring reels you across a gap or up to a ledge; a loose thing comes to you; a light enemy is hauled in; a sentry's shield is yanked aside. An Esmer rope-maker's sticky cord on a hand reel: it holds only to rings, loose things and light enemies.",
  it_heatflask: 'Heat Flask', itd_heatflask: "Baldino's drawing, Tashi's smithing, a project heat cell inside. {e} at a heat post, a steam vent or a fire draws its heat. Attack: let it out in front. It thaws and melts, and burns enemies within 2.5 m for 2 (ice creatures 4). One charge; the heat fades in 90 s.",
>>>>>>> puzzles182
  p_draw: 'Draw heat',
  a_sh_line: 'Esmer line: a sticky cord on a hand reel',
  // ---- the singing fork (chapter 4)
  e2b_ilka_f1: 'You got my notebook back. Then you can have this too.',
  e2b_ilka_f2: 'A singing fork. Every digger here carried one, before they sacked us.',
  e2b_ilka_f3: "Strike it. Warm crystal sings back. Dead stone doesn't.",
  e2b_tw_f1: 'And when it sings?',
  e2b_ilka_f4: 'A crust cracks. A sleeping crystal wakes up. And mites hate the note.',
  e2b_ilka_f5: 'My old sample niche is by the warm crack at the bottom. It crusted over. Try it there.',
  e2b_toast_forkhow: 'Singing Fork: choose it on the weapon wheel ({w}) or in the inventory. {k}: strike it',
  e2b_crust_look: 'A hollow in the rock, crusted over with warm crystal. It hums.',
  e2b_crust_look2: "A crust of warm crystal over a hollow. Ilka's niche. The fork should crack it.",
  e2b_crust_crack: 'The crust sings and falls apart. There is a dark niche behind it.',
  e2b_niche_dark: 'Too dark to see in. A dull crystal sits on the ledge, asleep.',
  e2b_lamp: 'The sleeping crystal wakes and glows. There is a tin on the ledge.',
  e2b_dtin_clover: "Ilka's old sample tin. Inside, a clover in a label: FOR LUCK. I.",
  e2b_dtin_kashes: "Ilka's old sample tin. Inside, some kashes in a label: FOR LUCK. I.",
  e2b_j_niche: "Ilka's old sample niche by the warm crack is crusted over.",
  e2b_wheel_look: 'A stone slab with a wheel of crystal set in it. The crystals are warm, but the wheel is stuck fast.',
  e2b_wheel_turn: 'The crystal wheel sings and turns. The slab sinks into the floor.',
  e2b_gal_cache: "Supplies Vesk's crew left behind. Twenty kashes in a tin.",
  e2b_j_wheel: 'A crystal wheel in the galleries is stuck fast.',
  // ---- the Esmer line (chapter 3; chapter 9)
  e2b_nara_tip: 'That line is rope-makers\' work. Try it at the old cloud canal. The rings there still hold.',
  e2b_nara_g1: 'You stood up for us at the council. Take this, from my case.',
  e2b_nara_g2: 'An Esmer line. It sticks to a cord ring and reels you in. Try the rings at the old cloud canal.',
  e2b_toast_linehow: 'Esmer Line: choose it on the weapon wheel ({w}) or in the inventory. {k}: cast it at a cord ring',
  e2b_canal_sign: 'CLOUD CANAL. The cloud-boats tied up here once. The rings still hold. The boats are gone.',
  e2b_canal_first: 'Across! The cord holds like a hand.',
  e2b_crate: 'An old crate off a cloud-boat. It cracks open at my feet.',
  e2b_j_crate: 'A crate sits on a rock past the cloud canal, out of reach.',
  e2b_mill_up: 'Up in one pull. Quicker than the stair-stones.',
  e2_toast_noroute: "The cord holds, but the way there isn't clear",
  e2_toast_heavy: 'Too heavy to haul. The line only takes light ones',
  // ---- the heat flask (chapter 6)
  e2b_tashi_1: 'You are Twinsen? Your friend Baldino spoke on the monastery radio. He talked me through a drawing.',
  e2b_tashi_2: "I'm the smith here. I built it round a Project heat cell. A heat flask.",
  e2b_tashi_3: 'Hold it to anything hot and it drinks the heat. Let it out where you need it.',
  e2b_tw_tashi: 'On a frozen winch, say?',
  e2b_tashi_4: 'Just so. The crack by the falls steams all winter now. Be quick: the heat fades in a minute and a half.',
  e2b_toast_flaskhow: 'Heat Flask: {e} at something hot draws its heat. Choose it on the wheel ({w}); {k}: let it out',
  e2b_crack_look: "Warm air hisses out of a crack in the rock. The mountain's own heat.",
  e2b_toast_drawn: 'The flask is full of heat: {n} s before it fades',
  e2_toast_cold: 'The flask is cold. Draw heat at a heat post, a steam vent or a fire',
  e2_toast_faded: 'The heat flask has gone cold',
  e2b_toast_thaw: 'The ice on the winch hisses and runs off',
  e2b_brazier_look: 'Coals glow in an iron brazier. The monks keep it lit.',
  e2b_chest_look: "An old chest, frozen into the ice by the wall. The monks' stores, from before the melt.",
  e2b_chest_look2: 'Frozen solid. Some heat would free it.',
  e2b_chest_free: 'The ice slumps and runs off. The lid is free.',
  e2b_chest_open: 'Blankets, a lamp wick, and at the bottom a purse of kashes.',
  e2b_j_winch: 'Tashi says the heat flask can thaw the frozen winch.',
  e2b_j_chest: 'A chest is frozen into the ice by the monastery wall.',
});
