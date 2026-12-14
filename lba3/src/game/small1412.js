// SMALL-1412 (FEEDBACK-REGISTRY row 359): a bundle of small leftovers, each fixed where the thing is built; this file holds
// only the switch. On by default; `?small1412=old` gives the build before it exactly.
//   · walkers.js stepTick: a resident's last step onto its stop's own slot never leaves its feet under the ground there (the
//     step kept them within 4 cm of it, and the snap onto the slot none: Corin at his greens stall stood 4.5 cm under the
//     slope); over the ground the 4 cm stay as before
//   · oldwater.js: the oasis's water takes the sun's shadow
//   · story/zliftcall.js: on the Cistern Rise lift's deck, a person Twinsen faces close by is talked to ("Go Up"/"Go Down"
//     had no point of its own and kept E whichever way he faced on the boards)
export const S1412 = typeof location === 'undefined' || !/[?&]small1412=old\b/.test(location.search);
