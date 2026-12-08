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
const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('clutter613'); } catch { return null; } })();
export const CLUTTER613 = Q !== 'old';
