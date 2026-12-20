// DISCAIM-2012 (docs/lba-maturity/DISCAIM-2012.md): in chapter 4's dig a ball aimed at one of the five discs could be
// answered by another. The discs stand 2.2 m apart round the floor, and each answers a ball within 0.85-0.95 m of its
// middle. The flight's first half second also bent the ball onto whatever target lay nearest ahead (MagicBall.assist),
// not onto the disc it was launched at. From most of the floor, a throw the game had aimed at a warm disc could strike
// a cold one, and every open disc shut again (tests/discaim2012.mjs).
// Now (on by default):
//  - a throw the game aims at a disc (Targeting.throwTarget, the launch's target) is answered by that disc alone, for
//    the whole throw. The flight's assist bends it to that disc only (MagicBall.assist, as a bank shot's plate);
//  - a throw aimed at an enemy (a mite) is answered by no disc. It can still hit the mite;
//  - a throw with no target (aim assist off, nothing in the cone) is as before: any disc it reaches answers.
// The discs, their places and the rule (three warm, a cold one shuts them) are unchanged. Chapter 7's seal discs are
// their own code (hamalayi.js, story/observatory.js) and are not touched.
// `?discaim2012=old`: as before.
export const DISCAIM = typeof location === 'undefined' || !/[?&]discaim2012=old\b/.test(location.search);
// one of the dig's five discs (its ball targets, desert.js: {seal: i} the warm ones, {cold: i} the cold ones)
export const isDigDisc = (t) => !!t && !t.pos && !t.enemy && (t.seal != null || t.cold != null);
