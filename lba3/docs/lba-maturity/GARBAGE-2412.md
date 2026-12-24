# GARBAGE-2412: fewer full collections of the script's memory (24.12.2026)

Registry row 503. `?garbage=old` is the way before. Asked by the coordinator: the collector's pauses were the last own cause of long
frames on the list without a cure. Only what gives the same result by using an object or a list again; no value, order or picture changes.

## 1. What is wrong

The browser collects unused script objects in two ways. A small collection takes about 0.8 ms and comes every 40 to 70 frames; nobody
sees it. A full one takes 9 to 12 ms alone on this PC and 13 to 46 ms beside other work, and is what a player feels. How often the full
one comes depends only on what outlives the small ones. Five habits fed it:

1. **A long-lived `Set` or `Map` that is emptied and filled again.** Once it is old, every table it grows is put straight into the old
   memory. The camera emptied one for each sight line, the shadow pass one twice a frame: together over half of what got there.
2. **Decimals handed to or returned from a function that is too big to be written into its caller.** Each becomes an object of 12 bytes.
   The ground's height and the sight lines did this thousands of times a frame in a fight.
3. **A decimal field read at a place that sees things of many shapes** (the solids, the walls of sight). Each reading makes a copy.
4. **`WeakRef.deref()` each frame,** in which every asked thing is noted until the frame ends: about 20 KB a frame, also outside talks.
5. **New lists for each search or each geometry:** the walkers' routes, the mooring rope's tube 30 times a second, `subarray` for each tuft.

## 2. What changes

| Commit | File | The same result by |
|---|---|---|
| 1 | `engine/garbage2412.js`, `physics.js`, `occlude.js`, `terrain.js` | `boxOnce`: a filed solid's numbers are stored once as objects, so a reading makes no copy. The values are untouched, and a later change of `r` or `top` counts at once, as before |
| 2 | `engine/terrain.js` | `heightAt` is a thin cover that hands its numbers over in one shared array |
| 3 | `engine/physics.js` | the same for the ground under a figure, the sight lines and the fence; a filler's "is it on" asked last, not first |
| 4 | `game/walknav.js` | one table and one heap, kept and used by the next search; two searches at once have one each |
| 5 | `engine/camera.js`, `physics.js`, `occlude.js` | "seen already" is a number on the thing instead of a `Set` |
| 6 | `engine/shadowcache.js` | the walk asks the parents directly, no `Map` |
| 7 | `game/chars168.js` | outside a talk, with nobody in use, the list is looked at every 64th frame |
| 8 | `game/ropetube2412.js`, `island.js` | the rope's tube is written into its own two lists |
| 9 | `game/world.js`, `engine/viewinst.js` | the lists are copied number by number |

**The camera's mark cannot clash with the other queries'.** It is a field of its own, `_seg`; `_cam` belongs to the others and is never
written here. Each gathering takes the next number of one counter for the whole page, so two cameras, a second world or a test's own
camera never share a number. A gathering calls nothing that starts another; the test counts the depth in play.

## 3. Numbers

RTX 4060 PC, Medium, a page of 1366 by 768 without a window, other tests running beside it, so single pauses vary a lot. From the browser's own trace,
on real play: the walk is a lap of Citadel with the key held, the fight the guard on the desert with a throw at a time.

**Twelve minutes of each, each way:** the walk in three runs of four minutes, the fight in one of four and one of eight.

| Measure | Walk, before | Walk, now | Fight, before | Fight, now |
|---|---|---|---|---|
| Made anew a frame | 616 KB | 377 KB (-39 %) | 517 KB | 250 KB (-52 %) |
| Full collections | 21 (7, 7, 7) | 12 (4, 4, 4) | 11 (2, 9) | 9 (2, 7) |
| Their time in all | 448 ms | 373 ms | 196 ms | 168 ms |
| The longest | 56 ms | 72 ms | 46 ms | 36 ms |
| Of them longer than 33 ms | 4 | 3 | 2 | 1 |
| Frames over 33 ms, whatever the cause | 373 of 39,092 | 448 of 38,808 | 208 of 39,495 | 182 of 39,724 |

What reaches the old memory in the walk, by sampling: 34.9 KB a frame before, 5.1 now.

**The aim** was a third less, shown by the pauses' count. The walk reaches it (-43 %, the same in each of three runs). The fight does not:
half the garbage, but nine pauses against eleven, which chance alone can make.

**What did not get better:**

- **The pauses are fewer, not shorter.** When little garbage comes, the browser tidies up of its own accord, about 100 s after the last full
  collection, and that kind also packs the memory. Four of the walk's twelve were of that kind and took 33 to 72 ms, the others 11 to 33. Before it was
  one of 21 (42 ms). Below this rate the game's own garbage no longer decides.
- **Long frames did not get fewer** in these runs. The full collections are a small part of them, and the count swings from 66 to 191 between two runs
  of the same code, with what else the PC does.
- **A tour that jumps between four places** for six minutes had seven full collections both ways: there the places' loading decides.

Not measured: the owner's Acer, or any slow processor. There each pause is longer, so fewer of them should count for more; that is a guess.

## 4. The five largest, before (KB a frame, by sampling)

| Fight | | Walk | |
|---|---|---|---|
| three.js, drawing | 127 | three.js, drawing | 119 |
| the ground's height | 109 | the ground's height | 62 |
| the sight lines | 106 | the walkers' routes | 44 |
| the fence on a throw's way (two functions) | 144 | the mooring rope | 36 |
| the walkers' routes | 48 | the fillers' "is it on" | 33 |

## 5. Left as it is

- **three.js:** 90 to 145 KB a frame, in setting the shaders' values. The library's own.
- **The figures' bones** (`rig.js`), 15 to 30 KB: many small places, and others work in that file.
- **The rest of the camera** (`_line`, `_groundNeed`, `_clearance`, `occluded`): 2 to 30 KB each in the walk or a turn. Outside the two functions
  allowed. `occluded` asks each filler's "is it on" first; asked last it would cost nothing.
- `input.js` empties three Sets a frame (0.2 KB a frame into the old memory), `voice.js` `dubAhead` 4 to 7 KB, the doors' lists (`ihomes.js`,
  `story/index.js`) about 14 KB, `combat.js`'s picks. Named only.

## 6. Checks

`tests/garbage2412.mjs`, 14 of 14 on the RTX 4060: in one page, in real play (a walk with all three cameras, a talk on the street and one in a room, a fight),
every call of the changed functions is asked both ways in the same frame. Of some 247,000 heights under a figure, 15,300 sight lines, 15,700 fence
questions, 30,000 lists of the camera and 640 walks of the shadow pass not one differs, nor does any list's order. Beside it 40,000 heights, 60 routes (the same
cells opened, also with two searches interleaved), 302,400 numbers of the rope's tube against three.js's own, the tufts' lists and 3,900 changes of a filler's solids.
`module-parse`, `aimwind2212`, `gearaim2212`, `perf613-settle` and `camcover` pass. `walkers`, `stairs1712` and `phys-graze` fail the same without this row
(`tests/KNOWN-FAULTS.md`).
