// HUD-310 (ORDER-101's playthrough, PLAY-101.md items 5 and 6; docs/lba-maturity/HUD-310.md):
//  1. The goal panel reads over dark rooms (the pump room, the Project office, the archive): its words carry the LBA
//     black edge, and on the way in they come up with the box, not inside it (css/style.css, body.hud310). The way out
//     is as it was (the words first, then the box), and so is when it shows (hud.js OBJ_SHOW).
//  2. Quick Setup: the language switch in its corner (MENU-296) is a small toggle, not one of the questions: a click on
//     it, or the pointer over it, leaves the selection where it was (Start / Done stays lit, in either language).
//     Reached with the keys or the pad it is selected as before (setup248.js pick).
// `?hud310=old`: the game before it (hud.js adds body.hud310 when it is on).
const SEARCH = typeof location !== 'undefined' ? location.search : '';
export const HUD310 = !/[?&]hud310=old\b/.test(SEARCH);
