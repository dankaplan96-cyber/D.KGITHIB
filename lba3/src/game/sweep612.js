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
