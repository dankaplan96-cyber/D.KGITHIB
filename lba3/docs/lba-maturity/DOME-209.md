# DOME-209: the slate islet off Citadel, the Dino-Fly's secret (P209)

**The user's design (29.11):** "the Dino-Fly's secret: a perch reached only by air; a small place to explore on the top,
a secret and a prize". The art is ORDER-118's (`DOME-118.md`). This is the play, built 7.12.2026.
**The switch:** ON by default. `?dome209=old`: none of it (no art, no list entry, nothing on the top), as before.
**Evidence:** automated runtime only (SwiftShader). Nobody has played it.

## What the player meets
1. **The secret seen from the air.** Once he has flown at least once (`df_first`), the next time he calls the Dino-Fly
   in the garden Twinsen says one line: "From the air I saw a landing ring on the slate islet off the harbour. Nobody
   gets up there on foot." From then the garden's list has a fourth entry, "Citadel: the slate islet". The islet is
   offered only from the garden, never from the far perches, and no gate is skipped (it is on Citadel).
2. **The hop.** A short flight inside Citadel (`dinofly206.js` `hopFlight`): under the scene change he is moved to the
   chalk ring on the top and saved there; the Dino-Fly comes down onto the ring, he steps off, the Dino-Fly flies home.
   No sky part and no score on a hop.
3. **The top.** The shrine with its sealed door, the nook with a small slate coffer under the same crystal sign, and
   three slate chime stones with a crystal each, ringed with one, two and three chalk rings.
4. **The puzzle.** The stones are struck with the magic ball in the order of their rings. A stone in turn lights and
   stays lit (a chime); a stone out of turn puts them all out (a dull knock). The third rolls the door's slab aside: the
   crystal heart behind it wakes, and the coffer's sign lights. Nothing on screen explains it; the rings are the clue.
   At the door Twinsen has one line, once: "No handle, no keyhole. Only the crystal."
5. **The prize.** The coffer in the nook, once the shrine is awake: **60 kashes**, once. Before that E on it gives a
   dull knock and nothing.
6. **Inside the shrine** (the user, 7.12: "no way into the building? nothing to do in it?"). Once the slab has rolled
   aside, E at the door goes in: a small slate chamber (a room of its own), the crystal heart on a plinth in a ring of
   chalk stones, the three signs (one, two, three rings) on the far wall. E at the heart makes his life and magic
   whole, as often as he likes. E at the passage goes out again, before the door.
7. **The way back.** E in the chalk ring calls the Dino-Fly: a hop to the garden.

## Why 60 kashes
Useful everywhere (the shops, the ferry cabin, the healers) and bounded. It changes no rule of a fight: no life, no
magic level, no weapon, and no clover leaf (the user's CLOVER-BALANCE choice of 25.11 moved the side stories' leaves to
kashes so that a death stays meaningful; the same here). For scale: a perfect flight pays 25, a side job 15–40.

## Why the heart heals
It gives the open door something to do and a reason to come back, and it costs a flight each time (the islet is
reached only from the garden), so it is no shortcut in a fight or a chapter: the same as walking home to rest.

## Nobody stuck
- A save made inside the shrine loads inside; its way out works whatever the switch says (with `?dome209=old` it
  leads to the garden, since the top is bare then).
- The way back is offered whenever he stands on the top, whatever the chapter, the flags or the body say. With the
  flights switched off (`?dinofly206=old`) it is a plain scene change to the garden.
- A slide off the top's rim (below 10.5 m within the islet) puts him back in the ring after 0.6 s.
- A save made on the top loads on the top, with the way back. The same save under `?dome209=old` (no perch there) is
  stood in the garden once, on load.
- The order struck so far is not saved: a load starts the three again (the door, once open, stays open).

## The save
Flags, all absent in older saves (which load as "not seen yet"): `dome_seen`, `dome_look`, `dome_door`, `dome_prize`.
No new save field.

## The code
- `src/game/dome118.js`: the switch is now default-on; the asset's colour bytes are kept for the door's cut.
- `src/game/dome209.js` (new): the door's slab, its bands and its sign (248 triangles) cut out of the asset's one mesh
  so they can roll; the heart; the three stones; the coffer. The static parts are one merged mesh.
- `src/game/dome209.js` `buildDomeRoom` + `regions.js`: the shrine's inside, room `dome209in` (registered always, so
  a save inside loads).
- `src/game/story/dome209.js` (new): `DomeService` (the line and the list entry, the hop, the stones, the door, the
  coffer, the way back, the rim).
- `src/game/dinofly206.js`: `hopFlight` (new, exported); nothing else changed. `src/game/story/dinofly206.js`: the
  list asks the service for the entry. `src/game/story/index.js`: the service's hooks.
- `src/game/text/dome209.js`, `src/game/text/he/dome209.js`: six strings, English and Hebrew.
- Not touched: `island.js`, `walkers.js`, `workhands.js`, `props613.js`, `walkrounds.js`, the engine's renderer,
  `drawcull.js`, `drawbatch.js`, `principal68*`. No file from LBA1/LBA2.

## Cost
The parts are 8 small draws on the islet's top (the door, the heart, three crystals, the lid, the sign, the merged
rest), none of them in the town's streets' view; the art's one draw and its 242 KB file are now loaded with Citadel.
On the top, with the puzzle solved, the play camera draws 32 main calls (93k triangles). Frame time is not measured.

## Checks
See the registry's row 210 for the runs and their results.

## Pictures
`captures/dome209/sheet.jpg` (before = `?dome209=old`); the single pictures in `after/`, `before/` and the test's own
in `raw/`.

## Left
- The chamber inside is plain: flat slate colours, no texture and no furniture beyond the plinth, the ring and the
  signs. It is a square room, not a round one.
- The take-off is under the scene change: there is no film of the Dino-Fly leaving the garden or the ring, only of his
  arrival.
- The map does not mark the islet.
- The statue on the north rim says nothing yet (the user's 29.11 note: "the statue tells something").
