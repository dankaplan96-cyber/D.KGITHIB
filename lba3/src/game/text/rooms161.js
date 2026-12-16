// ROOMS-161 (src/game/rooms161.js): the Hacienda's rooms at LBA2's size: their names and what Twinsen says looking at
// their things. Our own words. English; the Hebrew is in he/rooms161.js.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  room_hc_court: 'The Hacienda, courtyard',
  room_hc_wbath: "The Hacienda, women's bath",
  room_hc_mbath: "The Hacienda, men's bath",
  room_hc_secret: 'Under the Hacienda',

  hc_hatch: 'The hatch to the roof. Bolted from above.',
  hc_fountain: 'The fountain is dry. Sand has filled the basin up to the first step.',
  hc_mdoor: "The men's bath. Its pool was drained for a repair.",
  hc_wdoor: "The women's bath. Somebody still keeps its pool filled.",
  hc_gate: 'The gate to the street, barred from this side. New planks are stacked by it.',
  hc_wpool: 'Still water. Somebody carries it up by the bucket to keep one bath filled.',
  hc_mpool: 'The pool is drained. In the middle of the dry floor, an iron plate with a rail round it. That is no drain.',
  hc_boat: 'A flat boat, tied up and dry. Its pole lies in it.',
  hc_passage: 'The passage runs on west, under the sand. A grille is chained across it, and the chain is new.',
});
