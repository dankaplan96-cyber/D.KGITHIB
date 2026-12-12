// SUITE-SWEEP-612 (docs/lba-maturity/SUITE-SWEEP-612.md): small defects the test suite found on v223, each fixed on by
// default behind its own switch (nothing here is saved; an old save loads into either way).
//   ?signread612=old  Marda's "reading the sign" stop as before DENSE-512's board move: she stood where the lane's HARBOUR
//                     board now stands (inside it) and looked at the pictogram post DENSE-512 took away (walkrounds.js).
const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || ''); } catch { return new URLSearchParams(''); } })();
export const SIGNREAD612 = Q.get('signread612') !== 'old';
//   ?ume612=old       Granny Ume's round with the bench by the lane's planter, which Zed and Brix already share and Pico
//                     walks past: bodies through each other there since she came back to Citadel (walkrounds.js).
export const UME612 = Q.get('ume612') !== 'old';
//   ?vrell612=old     Vrell (an Esmer traveller in Citadel's terminal) asked at the counter standing on the spot Twinsen
//                     uses the counter from (roomlife.js).
export const VRELL612 = Q.get('vrell612') !== 'old';
//   ?padring612=old   Zeelich Spaceport's travellers planned their ways round the shuttle pad (PORT-312) right along its
//                     14 cm edge, their bodies over it (Oshra, between the bridge and the clouds); now the pad's ring is
//                     kept clear by the deck's planner, as by those standing (roomlife.js).
export const PADRING612 = Q.get('padring612') !== 'old';
//   ?kidc612=old      Lhar's first child's dash stop at the monastery camp (k1_c) where it was before NPCS-179 put Colonel
//                     Kroptman's mark 1.5 m from it: the child dwelt at his elbow (storylife.js).
export const KIDC612 = Q.get('kidc612') !== 'old';
//   ?faceview612=old  FACE-ACT's "a face far from the camera writes no eye or mouth vertices" by the camera's distance
//                     alone: the rooms' fixed camera stands 90 m off with a narrow lens, so in every interior no face
//                     looked at anyone or changed its mouth's curve; now the distance is weighed by the lens (main.js).
export const FACEVIEW612 = Q.get('faceview612') !== 'old';

// SUITE-SWEEP-612b (docs/lba-maturity/SUITE-SWEEP-612.md, the items left open): the same rules, each on by default.
//   ?roundhero612b=old  A resident whose way Twinsen (or a story person standing where the chapter put them) blocked
//                       planned the same route again and again (the planner does not know where he stands) and in view
//                       gave its stop up: Dot beside him at his own door. Held up by him, it also never counted as
//                       stuck, so it could stand behind him for good. Now, held up a while, it plans its way round him
//                       (walkers.js unstick, walknav.js avoid).
export const ROUNDHERO612B = Q.get('roundhero612b') !== 'old';
//   ?passside612b=old   Round Twinsen, with the same room on both sides, a resident stepped to the right-hand side
//                       even when that was the side he stood on: it walked into him and stopped there (the council
//                       antechamber's courier). Now it steps to the side away from him, as WALK-298 does round another
//                       resident (walkers.js walkTick). Round a story person the rule is as before.
export const PASSSIDE612B = Q.get('passside612b') !== 'old';
//   ?safecompile612b=old  three's own compileAsync: a material disposed while it waited for the programs (a line's
//                       sprite, taken off) threw a page error every check and the wait never ended, so the hold after a
//                       settings change stayed on and Auto's quality stopped preparing (engine/renderer.js).
export const SAFECOMPILE612B = Q.get('safecompile612b') !== 'old';
//   ?softcast612b=old   A resident's route kept clear of the story's people standing about only on Citadel; on the
//                       other islands it was planned straight through them and the walker stepped round them live, off
//                       its route (Rezz's way to Zeelich's gate ran 0.1 m from a Mosquibee standing in the street). Now the
//                       island the hero is on, and off Citadel the smoothed route keeps that room too (walkers.js,
//                       walknav.js clearDiscs); Citadel's routes are as before.
export const SOFTCAST612B = Q.get('softcast612b') !== 'old';
//   ?caststops612b=old  Four cast stops in reach of a prompt (tests/cast-rounds.mjs): Hesk's runner 2.19 m from the
//                       yacht line's stop in chapter 5 (reach 2.2), Lhar 3 at the monastery's trough between wave 5's
//                       bucket and the trough's look, Yorna 1.13 m from the brazier's look (chapter 7), Lulu 1.61 m
//                       from the harbour flag's look (chapter 8's quay, reach 1.4). Each moved clear (castrounds.js).
export const CASTSTOPS612B = Q.get('caststops612b') !== 'old';
//   ?zdoors612b=old     The planner knew Citadel's house doors only: on Zeelich a route could run across a door's front
//                       (only the stops were moved off them, story/zeelife.js clearOfDoors): Rezz's way from the gate to
//                       the ship crossed house 3's. Now each Zeelich door's front costs a route a long way round to cross,
//                       once the island is built (walkers.js, walknav.js costOut).
export const ZDOORS612B = Q.get('zdoors612b') !== 'old';
