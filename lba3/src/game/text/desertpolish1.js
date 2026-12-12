// DESERT-POLISH-1 (docs/world-polish.md "Desert Island"): Port Ludo's harbour square (the fountain, the café, the
// bazaar), the old cemetery on the School's side path, the School's entrance hall and practice room. Read lines only
// (no voice). The Kesh phases (story/kesh.js lifePhase) pick the _dry / _wet / _steam / _after variant where there is one.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  room_schoolfoyer: 'School of Magic, entrance hall',
  room_schoolpractice: 'School of Magic, practice room',
  dl_fountain: "The harbour fountain, cut from one stone. The bowls players chalk their scores on its rim.",
  dl_fountain_dry: "The fountain is dry. Sand in the basin, and the bowls scores chalked on the rim.",
  dl_fountain_wet: "Water runs from the spout again. Someone has already rinsed the chalk off the rim.",
  dl_fountain_steam: "The water in the basin is warm and smells of eggs. Nobody drinks it.",
  dl_cafe: "CAFÉ. The slate: MINT TEA, ONE KASH. NO CREDIT.",
  dl_cafe_dry: "CAFÉ. The slate: NO WATER, NO TEA. ASK THE PUMP.",
  dl_cafe_wet: "CAFÉ. The slate: MINT TEA AGAIN. FIRST CUP FREE FOR WHOEVER FREED THE PUMP.",
  dl_cafe_steam: "CAFÉ. The slate: TEA FROM BOTTLED WATER ONLY. DON'T ASK.",
  dl_bazaar: "Pump gears, leather seals and clay pots. A note: SPARES BY WEIGHT. NO RETURNS.",
  dl_bazaar_dry: "Pump gears and seals, none of them the right size. A note: STILL WAITING FOR THE RIGHT GEAR.",
  dl_bazaar_wet: "The gears have sold. A note: PUMP RUNNING. SEALS HALF PRICE.",
  dl_graves: "Port Ludo's first families. The stones are weeded and swept: the School's pupils keep them.",
  dp1_board: "GRADUATES OF THE SCHOOL OF MAGIC. Near the bottom, in older paint: TWINSEN. Someone has chalked a small star beside it.",
  dp1_practice: "A worn line on the floor, three clay targets on posts. Chalk tallies on the wall: the best pupil broke all three twelve times.",
  dp1_practice_done: "All three broken. A lever by the door sets up new ones.",
  dp1_lever: "Fresh targets roll out of the rack onto the posts.",
});
