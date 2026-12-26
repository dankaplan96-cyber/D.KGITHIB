// ERRANDS-2412 (row 526; GAMECRITIC-2312.md P9; the owner 24.12: "yes, shorten"): Vesk is gone up the beam and the story
// is at its hottest. It sent Twinsen home for Arthur's radio, to Doran at the harbour, to Ama's counter for a form and
// back to Doran. Now the call reaches him where he stands, on the pad's radio, and Doran waits at the spaceport with the
// ship ready. Ama's form is still at her counter for whoever stops there; the gate does not ask for it.
//   A save from the middle of the old errands goes on from where it is: Arthur's radio at home and Doran at the harbour
//   still work, and lead straight to the ship. ?errands=old: as before.
import './text/errands2412.js';
export const ERRANDS = typeof location === 'undefined' || !/[?&]errands=old\b/.test(location.search);
