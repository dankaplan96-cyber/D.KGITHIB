# MERGEDROP-2312: the merged copies let go of what the card already has (23.12.2026)

Registry row 470. From the list of who holds the page's memory (RTX 4060 desktop, 23.12): the merged copies held 488 MB of a
long game on Low.

## 1. What is wrong

To draw an area with few calls the game merges its standing pieces: into draw batches and far batches (`drawbatch.js`) and
shadow batches (`shadowcull.js`). A merged copy's vertices are sent to the graphics card once and never again, but the page
kept them too, for every area visited. The pieces themselves are kept as well, since the copies are made anew from them.

## 2. What changes

`src/engine/mergedrop2312.js`, one line each in `drawbatch.js` and `shadowcull.js`. `?mergedrop=old` is the way before.

- A copy's array is let go in the upload itself, when the card has just taken it. There is no step of its own, and a copy
  that was never sent keeps everything.
- A draw or far batch keeps its positions and its index. A shadow batch keeps nothing.

## 3. Who reads a merged copy

| Reader | What it reads | |
|---|---|---|
| The talk camera's rays (`camera.js` segHit512, TALKRAY-512) | positions, index | kept |
| three's rays. A batched piece is off the rays' layer, so its batch answers for it: the years' card (`yearslate.js`) | positions, index | kept |
| The search for lamps (`lightlamps.js`) | positions, index | kept |
| The boxes for culling (`drawcull.js`), the far batches, the shadow batches' tests | box and sphere | kept; a shadow batch's are worked out as it is built, a draw batch's from its positions |
| A piece that leaves or comes back | the pieces' own arrays | never the copy |
| The warm-up's stand-ins (`warmup.js`) | an array's type | an empty array of the same type stands there |
| Travel films, the hands' props, the texture and bank passes | nothing: they skip merged copies | |
| Pictures for saves and the camera mode | nothing: they are read from the drawn frame | |
| A lost graphics context | nothing: the game saves and loads the page anew (P264, CTX-512) | |

So not all of the 488 MB goes: positions and index stay for the talk camera, which asks the merged walls in every talk. Asking
the pieces instead would be a change to `camera.js`, and three's rays over those took it 50 ms.

## 4. Checks

All on the RTX 4060 desktop, 23.12, with other tests running beside most of them; the arrivals of part 5 alone on the PC (24.12).

| Asked | Result |
|---|---|
| Memory on the same journey: the title and 25 stops, 19 areas built, Low, after a forced collection | arrays 1426 MB before, 1033 now; the page's process 2637 MB before, 2232 now. The merged copies: 488 MB before, 96 now. The card's buffers are the same (706 MB), and so is the graphics process (3078 and 3077 MB) |
| The first area after Continue (Desert Island) | arrays 855 MB before, 727 now; the page's process 2006 and 1938 |
| `tests/mergedrop2312.mjs` part 0 | the talk camera's code reads a merged copy's positions and index and nothing else of it |
| Part 1, four areas on Low | the copies hold 48 MB of 257 |
| Part 2, Low, Balanced and High | no pixel, draw or triangle differs on Desert Island and Citadel, also with a piece taken out and put back |
| Part 3 | rays through merged walls hit at the same distances (11 on Desert Island, 31 on Citadel); the talk camera gets the same answers |
| Part 4 | 1107 arrays let go and watched over five places with a talk in each: nobody read one. The watch sees a read made on purpose |
| Part 5, the longest frame in view after an arrival | nothing else running, Low, five journeys each way in turn, twenty first arrivals each: the middle 35 ms, the worst 48; before 33 and 45. The twenty differences run from 4 ms better to 9 worse, their middle is 1 ms. The black between: the middle 87 ms, before 89. An earlier round on Low, Balanced and High beside other tests had a middle difference of 0 |
| `tests/context-lost.mjs` | the context lost in play: the page loads anew and the game is back from the save |
| `tests/module-parse.mjs` | every module parses |

Not measured: a PC with 8 GB, the owner's Acer, graphics built into the processor.
