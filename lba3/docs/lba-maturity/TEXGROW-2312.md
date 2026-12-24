# TEXGROW-2312: the texture arrays grow on the graphics card (24.12.2026)

Registry row 490. From the count of textures stored twice (RTX 4060 desktop, 23.12).

## 1. What is wrong

The world's painted textures lie in texture arrays (`texarray.js`), so that one call draws pieces of many of them. An area
that brings a new picture makes its array anew, one layer bigger. For that the page kept a copy of every array's pictures
(81 MB after fourteen places on Low), and sent the whole array again each time: 282 MB in the arrivals of fourteen places,
for 19.5 MB of new pictures. The desktop's card takes that without a murmur; a weak one, or graphics built into the
processor, does not.

## 2. What changes

`src/engine/texgrow2312.js`, called from `texarray.js`; the end of an arrival in `main.js` (`prepStep`); one line in
`benchgpu.js`. `?texgrow=old` is the way before.

- The layers an array has are copied from the old one to the new one on the card. A new layer is copied from the picture's own
  plain texture, which the card is given anyway, for the pieces drawn on their own.
- The full size is copied and the card makes the small ones, as it always did. Copying every size as well gives the same
  bytes, but the driver then keeps a view for each size of each layer: after ten growths to 240 layers of 256 × 256 the
  graphics process had 437 MB of shared memory, 253 this way, 308 to 345 the way before.
- The old array goes as soon as its own layers are over, before the new pictures come, and the largest array grows first. So
  the most the card holds at once is no higher than before.
- The page keeps no copy.

## 3. When the card cannot

Decided by what the card does, never by its name. Once, behind the loading screen, two pictures of 4 × 4 are sent as an
array and copied into another, one from the array and one from a plain texture, in both formats (colour and plain numbers), and
every size is read back and compared. Later the card is asked once an arrival whether it reported an error, still behind
the black. If the pictures differ, if the copy is not there or if there was an error, the way before takes over for the rest of the
session: the pictures are read from their canvases, which the page still has, and sent.

The question stands at the arrival's very end (`checkArrays`). Its answer waits for all the graphics process has to do:
right after the arrays grew that is the area's shaders, 80 to 180 ms of it. At the end it takes 0 to 20 ms.

A lost graphics context needs no copy: the game holds the world still under the black and loads the page anew (P264,
CTX-512).

## 4. The four proofs

`tests/texgrow2312.mjs`, on the RTX 4060 desktop. Every layer in every size is compared byte for byte with the array the
way before makes from the same canvases.

| Asked | Result |
|---|---|
| Lost graphics (part 7) | `WEBGL_lose_context` outdoors, in a room and in the middle of a growth, the context given back 0.1 s later. Until the new page nothing is drawn, copied, sent to an array or read from a canvas (0 calls each). After it the game is back in the same chapter, every layer and the drawn picture right |
| The small sizes and the colour space (parts 1 and 5) | a growth where he stands: the array's 160 pictures (16 layers in 10 sizes) read before and after, none differs, and the drawn moment has no differing pixel. The same for an array of plain numbers, 81 pictures |
| A picture that comes while the array grows; two growths in one frame (part 6) | a new picture after each step of a growth, two growths in one frame, a growth inside another at each step, a growth dropped at each step: every layer right at the end. A picture painted over meanwhile: its layer is the new painting, whole |
| The fallback by what the card can do (part 3) | a card that copies nothing, one without the copy, one with an error while loading, one with an error on an arrival: the way before takes over each time, every layer and the drawn picture right, no error in the console |

## 5. Other checks

| Asked | Result |
|---|---|
| The same pixels in fourteen places (Citadel, the house, the office, the well, the pump room, the sewer, the terminal, Desert Island, the baths' court, the women's bath, Bu's hall and temple, the Hamalayi, Zeelich), Low and High | every layer in every size and every pixel the same; at Zeelich, the last, 10 arrays, 206 layers, 1771 pictures |
| Sent into the arrays, fourteen arrivals on Low | 281.8 MB before, 0.2 now; while the game loads 69.6 and 2.6. The plain textures are the same, 53.3 and 94.3 |
| The most the card holds in textures at once | Low 334.3 MB before, 332.3 now, and no higher at any of the fourteen; High 382.8 and 382.1. At the end the same, 324.4 on Low |
| The page's process after the journey, Low, six journeys each way, the last two with the final code | 1975 to 2014 MB before, 1862 to 1884 now |
| The graphics process and the card, as Windows counts them, the same journeys | higher after the journey, but it is room the driver holds and uses again (the table below). Low, the card: 1648 to 1718 MB, before 1569 to 1673; the graphics process: 3135 to 3210, before 3034 to 3149. High, two journeys each way: 1959 and 1959, before 1860 and 1876; 3454 and 3461, before 3343 and 3383 |
| Arrivals, Low, nothing else running, three journeys each way in turn, fourteen first arrivals each | the black of all fourteen together 12.10 to 12.18 s before, 11.85 to 11.90 now. The longest frame in view is the same (the middle of the differences 0 ms), and so is the longest behind the black (1 ms better), but for the women's bath: 31 to 35 ms before, 51 to 59 now |
| The software renderer (SwiftShader), Low | parts 1 (Citadel, the office, the terminal), 3, 5 and 6 pass |
| The benchmark's "anisotropic filtering off", on and off again (part 4) | the filtering is changed on the card itself, the arrays' pictures untouched |
| Other suites | `context-lost`, `ctx-loss`, `perf613-na`, `mergedrop2312` (parts 0 to 4), `module-parse` and the three desert tests of section 6 pass. `arrival-steps` failed once in the tavern, with other runs going on beside it (shaders and batches over 40 ms a slice, no texture layers among them), and passed when run again |

The same fourteen places on Low, two journeys each way, and then more textures put on the card. The room the driver
holds takes them in: with 80 and 160 MB more the figures are the lower ones now, with 320 the card's is at most 12 MB higher.
**Right after a journey, with nothing added, the card's figure does read higher:** by 160 and 193 MB in these two pairs, by 85 in
the mean of the six above. A card that is full, and another maker's driver, were not tried.

| MB, Low | after the journey | 80 more | 160 more | 320 more |
|---|---|---|---|---|
| the card, before | 1523, 1572 | 1688, 1736 | 1768, 1816 | 1827, 1827 |
| the card, now | 1716, 1732 | 1675, 1679 | 1755, 1759 | 1839, 1835 |
| the graphics process, before | 3004, 3067 | 3251, 3314 | 3332, 3394 | 3469, 3502 |
| the graphics process, now | 3187, 3225 | 3222, 3241 | 3281, 3305 | 3446, 3461 |

On this card the times gain next to nothing, 2 % of the black: it takes the 282 MB easily. What a weak card gains is not
measured. In memory the page's process is about 120 MB smaller.

Not measured: a PC with 8 GB, the owner's Acer, graphics built into the processor.

## 6. Seen on the way, not touched

- The faces' morph shapes are texture arrays of three's own: 89 of them, 41.5 MB, and 45 are second copies of a shape that is
  there already (22 sizes repeat).
- 101 plain textures on the card (22.6 MB after fourteen places) are drawn by nobody: their pieces read the arrays.
- `tests/breakwater2012.mjs` part 4 and `tests/bwrock2012.mjs` part 1 failed on the head without this change too: they read
  which picture a merged piece wears from its vertices' layer, which MERGEDROP-2312 (row 470) lets go of. `tests/desertown2112.mjs`
  reads the same and passed without seeing anything. All three open the game with `?mergedrop=old` now.
