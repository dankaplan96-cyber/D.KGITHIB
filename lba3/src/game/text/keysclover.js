// KEYS-CLOVER (story/keysclover.js; the rooms: keyrooms.js; docs/lba-maturity/KEYS-CLOVER.md): LBA's small keys and
// clover boxes. English only. No night, evening, tonight, sunset, dawn or dusk: two suns, no time of day. Lines in
// brackets are Twinsen's own thoughts, as elsewhere.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  room_kc_tunnel: "FunFrock's Old Passage", room_kc_pump: 'The Pump House', room_kc_goats: "Grandma's Old House", room_kc_mill: "Baldino's Mill Room",
  // ---- the two things themselves
  it_kc_key: 'Small key', itd_kc_key: 'Opens one small lock, near where it was found. It stays with you until it does.',
  p_kc_unlock: 'Unlock', p_kc_bolt: 'Draw the bolt', p_kc_down: 'Climb down', p_kc_box: 'Open the clover box', p_kc_valve: 'Turn the valve', p_kc_take: 'Take the key', p_kc_tin: 'Open the tin',
  kc_unlock: 'It fits. Click.',
  kc_box_open: 'An old clover box, with a leaf still in it. So now I can carry one more.',
  toast_kc_box: 'Clover box: you can carry {n} clover leaves now',
  toast_kc_kashes: '+{n} kashes',
  // ---- K1 · Citadel: FunFrock's old passage (the north face) and the fort's yard
  kc_fort_locked: "FunFrock's old passage. The bars have a small lock, newer than the rest. A tag on it: WATCH KEY · POWDER CHEST, YARD.",
  kc_fort_chest: 'The old powder chest. Dust, a pair of watch gloves... and a small brass key.',
  kc_fort_chest_empty: 'The old powder chest. Only dust now, and the gloves.',
  kc_fort_bolt: "That's the bolt. Now the trapdoor opens onto the fort's yard.",
  kc_fort_shelter: 'A side door marked "Shelter". Barred, and rusted solid. Wherever it goes, I\'m not going there today.',
  kc_fort_shelter_after: '"Shelter." So this is where the old tunnels went. This side\'s still rusted shut.',
  kc_fort_roster: 'The watch\'s old roster. And somebody\'s added, in big letters: "Whoever has the yard key: the tea tin is empty AGAIN."',
  // ---- K2 · Otringal: the fountain's pump house and its high jet
  kc_pump_locked: "The fountain's pump house. A small lock, and a note: KEY ON THE FOUNTAIN TOP. OUT OF REACH OF CHILDREN AND BIRDS.",
  kc_pump_fall: "Clink. It fell off the top bowl. It's down by the basin.",
  kc_pump_take: "A small brass key, still wet. The tag says it's the pump house's.",
  kc_pump_plate: 'High jet. Festivals only.',
  kc_pump_valve: "It's stiff... there it goes. And something's roaring, out on the plaza!",
  kc_pump_valve_on: "The high jet's valve. It's open, and it can stay open.",
  kc_pump_small: '"Basin" and "Spout". They work. I\'d best leave them alone.',
  kc_sweep_jet: 'Somebody opened the high jet! Twice the sweeping. Twice the rainbows. I\'ll take it.',
  kc_ulla_jet: 'The high jet again! My grandmother danced under that when she was a girl. Now I want to.',
  // ---- K3 · Lhar: Grandma's old house, the goats' now
  kc_goat_locked: "Grandma's old house, the goats' now. A small lock on the door. The goats keep nosing at their hay rack.",
  kc_goat_find: "There's something hard in the hay, right where the goats keep nosing. A small key. Warm, and a little chewed.",
  kc_goat_hay: "Easy, goat. I'm not here for your hay.",
  kc_goat_stall: "The goats are out. Their smell isn't.",
  kc_goat_trunk: 'Grandma\'s trunk. Knitting, buttons sorted by colour, and a cheese recipe marked "Not for Pim".',
  kc_goat_window: 'I can see the observatory from here. A small bright dome, right on the peak.',
  kc_goat_window2: 'The observatory, straight across. All those flashes at this roof, and Grandma had moved out years ago.',
  // ---- K4 · Zeelich: Baldino's old mill room (chapter 14 on)
  kc_mill_locked: "Baldino's old mill room. A small lock. Scratched into the frame: SPARE KEY UP TOP · B.",
  kc_mill_shut: "The old mill's door. Locked.",
  kc_mill_find: 'A small key, on a nail by the railing. And a tag, in Baldino\'s writing: "Mill room."',
  kc_mill_bench: 'Baldino\'s first workbench. A toaster that butters its own toast, marked "Do not use". A fan run by a bicycle. And a bicycle run by a fan.',
  kc_mill_photo: 'Is that Baldino? And Oku! So young, both covered in flour, and very pleased with themselves.',
  kc_mill_stone: 'The mill\'s first stone, cracked right through. Somebody\'s chalked "Retired" on it.',
  kc_mill_tin: '"For whoever climbed up for the key. Buy Oku a drink. B."',
  kc_mill_tin_empty: 'The biscuit tin. Just crumbs now, and the note.',
});
