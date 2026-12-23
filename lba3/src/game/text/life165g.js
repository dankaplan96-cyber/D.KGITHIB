// LIFE-165 phase B, the two caves (src/game/story/life165g.js): mini-bosses B6 and B7. Our own words.
// English; the Hebrew is in he/life165g.js.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  room_spidercave: 'The spider cave', room_monsterroom: 'The monster cave',   // (ROOMNAMES-2312: a room without a name showed its id)
  // ---- B6, the spider cave
  l165g_spider_name: 'The old weaver',
  l165g_tw_spider: "That's not a web. That's a house.",
  l165g_toast_legs: 'Its forelegs knock the ball away. Hit it while it reels its strand in.',
  l165g_toast_nest: 'It sits safe up on its shelf.',
  l165g_toast_web: 'Web on your boots. It slows you.',
  l165g_spider_hint: 'Step off the pale line. Hit it while it reels in and its back glows.',
  l165g_tw_young: 'It brought the family.',
  l165g_tw_spider_won: 'That clears the cave.',
  p_l165g_web: 'Look at the web',
  p_l165g_bag: 'Open the satchel',
  l165g_tw_webbed: "Something's webbed to the rock. Not while its owner is watching.",
  l165g_tw_bag: "A Project satchel. 'SB 7'. Someone left in a hurry.",
  l165g_hedda: 'The hole on the headland? The survey boy came out of there white as milk. Never went back for his bag.',

  // ---- B7, the monster room
  l165g_horn_name: 'The sand-horn',
  l165g_tw_horn: "The statue's got a living cousin.",
  l165g_toast_sand: 'The ball only hits sand. Wait for its head.',
  l165g_horn_hint: 'Step out of the ring as it rises. Hit its head while it sticks out.',
  l165g_tw_twice: "It's coming up twice now.",
  l165g_tw_horn_won: 'And stay down there.',
  p_l165g_jar: 'Look in the jar',
  l165g_tw_jar_not: "Not with that thing under the floor.",
  l165g_tw_jar: 'Somebody left this for the statue. The statue won\'t mind.',
  l165g_owner: 'My bottles stopped rattling. Was that you, out at the rock?',
});
