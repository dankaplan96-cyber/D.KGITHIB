// SEWERS-231 (docs/lba-maturity/SEWERS-231.md; src/game/story/sewers231.js; ?sewers231=old: none of it): Fosse's job, the sluice.
// English only (the Hebrew: he/sewers231.js).
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  p_s231_fit: 'Fit crank', p_s231_turn: 'Turn', p_s231_take: 'Take',
  it_s231_crank: 'Sluice crank', itd_s231_crank: 'Heavy iron with a square socket. "PIRATE SWORD" is chalked on the handle.',
  it_s231_bkey: "Fosse's box key", itd_s231_bkey: "A little key on a string. For the Water Works' key box on Fosse's office, the pink house by the street hatch.",
  it_s231_skey: 'Sluice key', itd_s231_skey: 'A big iron key on a Water Works tag: SLUICE.',
  it_s231_draw: "Ruddle's drawing", itd_s231_draw: "The old sluice in pencil: the wheel on the island, its chain to the culvert, and the culvert's latch ringed twice. By the west walkway, a tiny R and an arrow pointing down.",
  s231_toast_pay: '{n} kashes from Fosse',
  s231_toast_locker: '{n} kashes: the flood money',
  s231_toast_tea: "Fosse's tea: your life is full",

  // ---- Fosse's job (after the Project's valve)
  s231_fo_job1: "Now listen under the quiet. That gurgle's my drains, backing up. The water's a hand higher than it should be.",
  s231_fo_job2: "The old sluice lets it out to the sea. Its wheel's on the island, up on the railed platform. Nobody's turned it in twelve years.",
  s231_tw_job: "I'll turn it for you.",
  s231_fo_job3: "Not without its crank, you won't. I lent it to two little pirates years ago. It'll be with their treasure, behind the gate.",
  s231_tw_pirates: 'Two little pirates, signing "A + L"? I think I know them.',
  s231_fo_job4: "And it's chained. Works' rule, since the street flooded. The key's in the box on my office wall, the side facing the hatch, top of the street lift. Here's the box key.",
  s231_fo_box: "The wheel's chained. Its key's in the box on my office wall, the side facing the hatch, top of the street lift. The pink house.",
  s231_fo_crank: "The crank. Behind the gate, with the pirates' treasure. Then the wheel, up on the platform.",
  s231_fo_wheel: 'Fit the crank and give that wheel a good turn. Up on the platform.',
  s231_fo_latch: "Jammed? Then the culvert's latch has dropped again. Under the north walkway, across the water. I used to knock it off with a thrown boot.",
  s231_fo_paid1: "The water's down! I can see the bottom steps again. Twelve years, and there they are.",
  s231_fo_paid2: "The Water Works still owe me back pay. Here's your share. Don't spend it all at Luc's.",
  s231_fo_tea1: "And come down whenever you're knocked about. There's always tea on at the foot of this lift. Ruddle's recipe.",
  s231_fo_tea: "Sit. Drink. Ruddle's recipe. There, that's the colour back in you.",
  s231_fo_after: "Water's at the old mark. Drains running. Now something else will go wrong, you watch.",
  s231_tw_cup: "There was a locker under the west walkway. Twenty kashes and a note: \"Flood money. For whoever gets the water down again. Don't tell Fosse.\"",
  s231_fo_cup1: '"Don\'t tell Fosse"! Old Ruddle. Forty years I worked beside that man.',
  s231_fo_cup2: "Keep it. He'd want it spent. Carefully. He'd want it spent carefully.",

  // ---- the crank (the treasure room)
  s231_crank1: 'An iron crank, with "PIRATE SWORD" chalked on the handle.',
  s231_crank2: "It's too heavy for a sword. About right for a sluice wheel, though.",
  s231_crank2j: "So this is Fosse's crank. Two little pirates indeed.",

  // ---- the key box (Fosse's office wall, the street)
  s231_box_shut: 'A Water Works key box. Locked. Someone has scratched an F on the plate.',
  s231_box_shut2: "Fosse's key box. Locked. He'll have the key.",
  s231_box1: 'The sluice key on its tag, and a drawing rolled round it.',
  s231_box2: "Ruddle drew the sluice. He's ringed the latch on the culvert, twice. And there's a little R by the west walkway, with an arrow pointing down...",
  s231_box_after: "Fosse's key box. Spare keys, and one empty hook.",

  // ---- the wheel (the island's platform)
  s231_wheel_bare: 'A sluice wheel, and no crank on it. Just a square spindle.',
  s231_wheel_chained: 'Chained and padlocked. The tag says: WATER WORKS. KEY AT THE OFFICE.',
  s231_unlock: "The sluice key turns. The chain's off.",
  s231_fit: 'It fits.',
  s231_jam1: "It won't budge. Something's holding the gate at the other end of the chain.",
  s231_jam2: 'There: a latch on the culvert under the north walkway. Too far to reach... but not too far to throw at.',
  s231_jam2b: "There: a latch on the culvert under the north walkway. Too far to reach. If I had something to throw...",
  s231_jam2d: "The latch on the culvert, just as Ruddle drew it. Too far to reach... but not too far to throw at.",
  s231_jam2bd: 'The latch on the culvert, just as Ruddle drew it. Too far to reach. If I had something to throw...',
  s231_jam_again: 'Still jammed. That latch on the culvert is holding it.',
  s231_latch: 'Clank! The latch is off the gate.',
  s231_drain1: "It turns! The gate's going up...",
  s231_drain2: "Listen to it go. The water's dropping.",
  s231_wheel_after: "Wound open. The water's down to the old mark.",

  // ---- the footing, the locker, the spurt
  s231_hot: "Hot water from the Project's pipe. I'll time my steps.",
  s231_locker_look: 'An iron locker in the wall, rusted shut. A good kick might do it.',
  s231_locker_look_r: "An iron locker in the wall, rusted shut. There's an R scratched on it. A good kick might do it.",
  s231_locker1: 'A tin box inside. "FLOOD MONEY. For whoever gets the water down again. R."',
  s231_locker2: 'And under the kashes: "Don\'t tell Fosse."',
  s231_locker_after: 'Empty now. Ruddle had a sense of humour.',

  // ---- the journal
  s231_j_job: "Fosse wants the hall's water let down. The old sluice wheel is on the island's railed platform.",
  s231_j_key: "The sluice wheel is chained. Its key is in the Water Works' key box on Fosse's office, the pink house at the top of the street lift: on the wall facing the hatch.",
  s231_j_crank: 'The wheel needs its crank. Fosse lent it to two little pirates: it will be with their treasure, behind the gate.',
  s231_j_latch: 'A latch on the culvert under the north walkway holds the sluice gate. It is across the water.',
  s231_j_fosse: 'The water is down. Tell Fosse.',
});
