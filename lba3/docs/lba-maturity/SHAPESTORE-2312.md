# SHAPESTORE-2312: the kits let go of shapes nobody draws (24.12.2026)

Registry row 488. After row 470 about 110 MB of vertex arrays stayed in the page's memory for shapes that nothing in the scene
draws. This is what they were, and the largest part of the cure.

## 1. What is wrong

The kits (`props.js`, `kit.js`, `island.js`, `zeelich.js`) build everything from rounded boxes, cylinders, turned parts, rings,
balls and planes. Each keeps what it makes by its size, so the next piece of that size need not make it again. A rounded box is
420 vertices, 13 KB. When an area is built its pieces are copied into merged meshes and the boxes themselves are drawn by
nothing, but the stores kept every one for the whole game.

One run over 26 stops on Low, 24.12, counted from a snapshot of the page's memory:

| Held by | Shapes nothing draws | MB |
|---|---|---|
| `props.js`' store | 5348 | 48.6 (rounded boxes 38.0) |
| `kit.js`' store | 924 | 11.8 (rounded boxes 7.4) |
| `island.js`' and `zeelich.js`' stores | 685 | 8.7 (rounded boxes 5.8) |
| The sculpted things' and the plants' stores | 82 | 6.5 |
| Two terrains, their whole grid beside the drawn tiles (`terrain.js` `userData.full`) | 2 | 15.5 |
| The Blender kits, the desert's blending and houses, the rest | about 1300 | about 25 |

## 2. What changes

`src/engine/shapestore2312.js`; the makers of shapes by size in the four kits go through it (one word each), and two calls say
that a build has ended: the end of `Regions.finish` and, for Citadel, the end of the start (`main.js`). `?shapestore=old` is
the way before.

- **When an area's build has ended, the shapes made since the last one are let go.** The moment is fixed: it does not depend
  on when the browser cleans its memory, so two runs do the same.
- **Kept:** a shape something draws as it is, so the next piece shares it as before; and one a builder wrote into or marked.
  About 120 places lay their own texture coordinates over a stored box (`boxUV(bbox(…))`), and whoever asks for that size next
  gets it as written. That is seen from the arrays themselves (three counts an array's changes), not from a list of places.
- **Asked for again later:** the very call that made it first makes it again. Sizes are kept to a millimetre, so the second
  asker's own numbers could differ by a fraction of one; the first one's do not.
- Only shapes that are nothing but their size's. The kits' named pieces stay: some draw random numbers as they are made.

## 3. Checks

RTX 4060 desktop, 24.12, other tests running beside.

| Asked | Result |
|---|---|
| `tests/shapestore2312.mjs` part 1: nine areas and two of them again, Low | 4410 shapes let go, 39.9 MB; the page's arrays 848 MB, 886 with the old way, both after a forced collection; 308 made again (25 ms over ten builds) |
| Part 2: every mesh's numbers, the picture, draws and triangles in five places, two loads of the new and the old, and two of the old | Low and High: draws and triangles the same everywhere; not one pixel differs in the desert, on Zeelich and in two rooms; every mesh's numbers the same but for the pieces two loads of the old do not agree on either (built or ordered by chance: the desert's lamp pools, Zeelich's far batches, on Citadel the statue's figures, one harbour piece and the batches that hold them). On Citadel 951 and 1181 pixels differ, two loads of the old by 1139 and 876, in the same squares of the picture. Medium not run |
| Part 3: every shape's numbers noted as it is made, the same journey | 4315 let go, none written into since it was made; 282 made again, each with the first one's numbers; 324 kept because something draws them, 190 because they were changed (49 of those hold the same numbers after all) |
| The journey of row 470, the title and 24 stops, Low, after a forced collection | the page's arrays at the end 979 MB, 1033 with the old way; its script memory 328 and 341; at the title 659 and 682. The page's whole process 2127 and 2216, a rougher number |
| What it costs | the walk through the scene 0.1 to 2.3 ms at the end of a build, 18 ms over ten builds. Shapes made again: over 26 stops 978 inside later builds (93 ms over all of them, the most 19 in one), 20 under the black (1.6 ms), 24 in play (2.0 ms together, at most 2 in one frame) |
| `tests/module-parse.mjs` | every module parses |

## 4. Not changed

- The terrains' whole grids (15.5 MB): the seams' and the banks' passes read them, and `terrain.js` itself. A row of its own.
- The named pieces (about 25 MB): letting them go needs each looked at for random numbers.
- Not measured: a PC with 8 GB, the owner's Acer, graphics built into the processor.
