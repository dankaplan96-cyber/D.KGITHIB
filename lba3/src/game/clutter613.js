// CLUTTER-613 (the user, 8.12, after a picture of two signs side by side: "did you go over the whole game for the odd
// duplicates, things standing in odd places, double signs, things standing next to each other, visual overload?";
// docs/lba-maturity/CLUTTER-613.md): the pass over every area for props set into or against each other, doubled, in a
// doorway or in a wall (tests/clutter613.mjs lists them, the agent judged the pictures). Each fix is small — a piece moved
// apart, a duplicate left out, a doorway cleared — and all of them are behind this one switch: on by default,
// `?clutter613=old` gives every area exactly as before. Nothing is saved and no flag is added: an old save loads into
// either world. Sign against sign is SIGNS-613's, not here.
//
// The builders ask CLUTTER613 where the piece is made (the fix is written at its cause, beside the piece):
//   town.js        Citadel: the pink house's flower pot (it stood in the door's flower tub) and the tavern's (at the
//                  door's jamb, against the awning's pole) left out
//   citydress.js   Citadel, DRESS-139: the broom and bucket between the two tubs of the bug houses' doors left out; the
//                  dairy's churns set further along their wall, clear of the door's tub; the fruit crates between
//                  the info stand and the stall's heat post stand at the stall's other end
//   zeelich.js     the workshop's cart wheel leaning on the wall gets a collider: DRESS-139 had set a fruit crate into it
//                  (the crate now finds another wall)
//   zislands.js    Knartas: the big jar before a hut's door set beside the next jar; the lift dock: the crate that
//                  stood through the deck's corner rail set clear of it
// Part 2 (the rooms of the isles, the desert, the Hamalayi and Ballastra):
//   ihomes.js      the isle and Kesh homes' planner: a piece hung on the wall (ORDER-140's dish rack, its broom) is not
//                  set out before a pilaster (three dish racks hung in the air on Otringal: left out); a room's own piece
//                  whose drawn model reaches past its footprint by more than 0.1 m (the loom's bench) keeps that reach
//                  clear (Lumi's sleeping mat lay under the bench); IH[room].extras lists the corner pieces
//   rooms140.js    ihBox(name): the drawn footprint the planner asks for
//   hamrooms.js    Lhar's moving-day bundles keep clear of the corner pieces too (Bero's stood in the log basket); where
//                  the room has no floor for the bundles and the crate, the bundles alone
//   evacuation.js  chapter 11: the second farm's second bale stood half over the cliff; it stands west of the first
// Part 3 (the user's answers, 9.12):
//   ihomes.js      the seven Otringal homes each have their own set (OTR_HOME; they were furnished alike); a tall piece
//                  (shelf, bookcase, wardrobe…) does not stand within 0.6 m of a bed's long side (the goods shelf behind
//                  the bed in a Platform home and the net-mender's on Knartas), planned earlier where it found no wall
//   rooms140.js    ihCorners(names): ORDER-140's corner pieces by name, for an Otringal home's own set
//   hamrooms.js, story/hamlife.js   Bero's bundles at the wall: his moving-day look says "Sacks by the wall"
//                  (ih_ham_lhar3_pack_wall)
// Part 4 (every other chapter's state, chapters 2-16):
//   ihomes.js      ihClear(rid, x, z): whether a person may stand there by the room's plan (its colliders are off until
//                  Twinsen enters, so a spot chosen by physics was free everywhere)
//   story/isleslife.js, story/hamlife.js   an indoor person's spot is clear of the room's pieces by the plan: Sister Ione
//                  (Otringal's clinic, chapters 4-16) stood in a cot, Rudd (Under-gas, chapters 8-9) in his desk;
//                  where the room's middle (hamlife's last resort) is in a piece, the nearest clear floor to it; other spots unchanged
//   story/evacuation.js   chapters 8-16: the gather point's cart and bundles have a group of their own, shown near the
//                  point (they were in the plateau's, drawn only 160 m away: an invisible cart's collider on the beach),
//                  and the cart stands on the flat, not the beach's slope; the first farm's cart and bundle stand in the
//                  farm's yard, off the lane and off Tobb's rest stop (he stood pushed against the cart)
//   zislands.js    Mosquibee: the original's two thin jars by the giant flowers (pieces of a frame not drawn here), hung
//                  0.5 and 1.0 m over the ground, one over the edge: left out
// Part 5 (the fixture variants, the other isles, Ballastra):
//   zeelich.js     the cart wheel's collider is a block (a low solid never stood on): as a brick its top read as ground
//                  0.78 m over the workshop's plinth, and a jump could land on the wheel's rim
//   zislands.js    the lift dock's two jars on the upper deck's rail line (half over the edge) set 0.8 m in; Otringal's
//                  searched jar 0.17 m into the striped barrier's end set 0.65 m along; the Old Watch's second bench,
//                  0.26 m into a block of the old wall, set 0.35 m along
// Part 6 (Principal Island, p68 and its rooms):
//   principal68.js     the old grounds' lying tank: its collider lay across it (walked through its north half, a box
//                      standing clear of it on three sides); now its own size and direction
//   principal68s2.js   the library's sixth bedroll (chapters with the families in the hall) lay in the doorway, where
//                      Twinsen is put down on entering: between the reading tables and the back shelves
//   principal68s7.js   the west village's ladder leant across the side window's flower box: its foot 1.2 m along the wall
//   principal68s7b.js  the orchard's basket of picked fruit was buried whole (the kit's origin is its grip): on the ground
// The z-fights of part 5 (the dome118 perch's flagstones, Mosquibee's hive frames) are ZFIGHT-613's: zfight613.js,
// `?zfight613=old`.
const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('clutter613'); } catch { return null; } })();
export const CLUTTER613 = Q !== 'old';
