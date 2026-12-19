// PX-612 (docs/lba-maturity/PX-AUDIT-612.md): the chapters 1-16 player-experience audit's fixes, on by default behind one
// switch. `?px612=old`: the game as it was before them (text-only fixes are not switched). Read once, at load; nothing
// here is saved, so a save from either way loads into the other.
//   #1   chapter 8: the next step findable: Zoé and Arthur wait at their door until he is home, the hand pump named
//        (Twinsen's line and its own objective row) and given a spout and bucket, a painted board to the hill farms,
//        and an objective star that follows the step (story/evacuation.js)
//   #2   the lighthouse dials' one order, sun, wave, star, from chapter 3 on: chapters 14 and 16 ask for the order
//        chapter 3 taught (story/network.js, story/relays.js); a save that had already set star, sun, wave there
//        keeps it working
//   #4   chapter 9: Baldino's line at the first hearing comes over his radio while he is away in his workshop
//        (story/council.js), and the council thread's choice of radio or not asks whether he is really there
//        (story/cnline.js)
//   #5   Pippa's stall and her place moved 1.3 m out from the well (in every chapter: one stall), past the
//        project's tape ring round it from chapter 8 on (town.js)
//   #11  chapter 8: Vesk's broadcast in the control room is the screen's voice (veskwire), not his absent body
const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || ''); } catch { return new URLSearchParams(''); } })();
export const PX612 = Q.get('px612') !== 'old';
// #5: the stall's middle moved this far out from the well along its own line (town.js); Pippa's place in front of it, as
// the places kept clear of clutter list it (citydress.js, containers.js): before, (-46.2, -0.9), 5.2 m from the well
export const STALL_OUT612 = PX612 ? 1.3 : 0;
export const PIPPA_AT612 = PX612 ? [-47.26, -0.18] : [-46.2, -0.9];
