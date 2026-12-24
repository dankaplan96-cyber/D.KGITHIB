// WRONGBODY-2412 (registry row 495; `?wrongbody=old`: as before): Zeelich's residents Aven and Kira stood on the plaza in somebody
// else's body. Everybody is built at the page's start; whoever's island is not built yet waits hidden, on a stand-by definition
// (walkrounds.js ambientDefs), and main.js addActorsNow then gives them their rounds, not another body. The stand-by list still named
// the bodies from before their own were made (CAST-VARIANTS-1 and -2), so only a page that started with a save on Zeelich showed Aven's
// headcloth and Kira's straw hat and apron.
//   KEPT  the dress (DRESS-1's number, story/index.js npcDefs) of those who were counted after these two on the bodies they leave:
//         they wear what they wore, whichever save lies in storage when the page starts. Aven too: the clothes he was seen in, now on
//         his own body. (Kesa, the blue dress; the council's, the upper town's and Otringal's clerks, Corla; Otringal's keeper)
export const WRONGBODY = typeof location === 'undefined' || !/[?&]wrongbody=old\b/.test(location.search);
export const KEPT = { aven: 1, zc_clerk: 2, up_clerk: 3, ot_clerk: 4, cs_corla: 5, ot_keep: 0, kesa: 3 };
export function keepDress(list) { if (WRONGBODY) for (const d of list) if (d.char && d.dress == null && d.id in KEPT) d.dress = KEPT[d.id]; }
