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
