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

  // ROOMS-161 people (the owner, 16.12: characters with lines in the enlarged rooms; no new quest). Keepers (ihomes.js
  // KEEPERS, phase 'kesh'): their line follows Kesh's state (dry, wet, after; any other state says `after`), `_2` every
  // other talk. Placed by the RTX agent (ORDER-162); the room under the baths stays empty.
  n_ih_hctomas: 'Tomas, a Kesh miner',
  ih_hctomas_dry: "I came up for a cold drink. I'm staying for the warm one. Same price.",
  ih_hctomas_wet: "Water in Kesh again! I'd drink to that. With what, I don't know yet.",
  ih_hctomas_after: 'Down in the mine you hear the sea. Up here you hear the owner. I prefer the sea.',
  ih_hctomas_2: "The far table wobbles. I've sat at it eleven years. We understand each other.",
  n_ih_hcsabi: 'Sabi, a peddler',
  ih_hcsabi_dry: 'Sand-proof goggles! Sand-proof hats! Sand-proof sand! ...Nobody laughs any more.',
  ih_hcsabi_wet: 'Now that the pump turns, I sell buckets. Yesterday I sold shade.',
  ih_hcsabi_after: 'I walk from Port Ludo to Kesh and back. The sand moves the road, and I move with it.',
  ih_hcsabi_2: "The owner lets me sit here if I don't sell to his customers. He has two. I sell to the third.",
  n_ih_hcfenn: 'Old Fennet',
  ih_hcfenn_dry: 'Every morning I sweep the sand out of the fountain. By noon the wind has brought it back. We are old friends.',
  ih_hcfenn_wet: "If Kesh has water, maybe this fountain runs again. I'll keep sweeping, just in case.",
  ih_hcfenn_after: 'Somebody stacked new planks by the gate. Nobody told me. Nobody tells the sweeper anything.',
  ih_hcfenn_2: "Men's bath, the north door. Women's, the south. The men's is shut for a repair. A long repair.",
  n_ih_hcmirra: 'Tamsin',
  ih_hcmirra_dry: 'I carry the water up myself, a bucket at a time. A bath with no water is a hole with tiles.',
  ih_hcmirra_wet: "Kesh's pump turns? Then my arms can rest. Tomorrow. Maybe.",
  ih_hcmirra_after: 'Keep one bath full, and the whole house smells less of sand. That is my work.',
  ih_hcmirra_2: "This is the women's bath. You look lost, so I'll pretend you are.",
  n_ih_hcdov: 'Doval, the fitter',
  ih_hcdov_dry: 'The owner says I am fixing the drain. Funny drain. It has a lever.',
  ih_hcdov_wet: "Water's back in Kesh, and still the owner says: don't fill this pool. Fine. He pays.",
  ih_hcdov_after: "Somebody rides that plate when I'm not here. The rail is polished, and it wasn't me who polished it.",
  ih_hcdov_2: "Don't stand on the plate unless you want to go down. It goes down. That's all it does.",
});
