// SIGNFACE-512 (GEN-323 plan P-E; FEEDBACK-REGISTRY row 101, Marek 2.12: "Nell's chalk board shows its back to the
// quay", fixed at that one spot by EASEL-304). The rule, for every board in the game (tests/signface512.mjs finds them):
//   - a board standing free on its own posts, with ground he walks on and ways in on both sides of it (a ferry quay and
//     the way from town, a terminal's door and the shore), carries its face on both sides: travel.js boardMesh, one
//     geometry for both faces, so no draw call is added;
//   - a one-sided board faces the way players come: the open room, not the wall or stair it hangs on (baggage.js).
// ?signface512=old: every board as it was (one face, the old turns).
export const SIGNFACE512_OLD = typeof location !== 'undefined' && /[?&]signface512=old\b/.test(location.search);
// POLE-512 (GEN-323 plan P-F; row 103, the poles through the awnings' cloth, swept by hand in AWNING-317). The rule: a
// pole, post or brace under a cover ends inside it or under its underside, never above its top (tests/pole512.mjs
// sends a ray up every pole in the game). ?pole512=old: every one as it was.
export const POLE512_OLD = typeof location !== 'undefined' && /[?&]pole512=old\b/.test(location.search);
