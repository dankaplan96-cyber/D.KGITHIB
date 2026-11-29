# ESMERBASE-202 (P202): the Esmers' old landing pad and the volcano's abandoned base, Desert Island

The user's correction (29.11, status.md P202): BU-70's "singer's landing pad" was a typo. He meant **the Esmers' landing
pad in the desert**: in LBA2, Desert Island had a volcano mound with the Esmers' secret base. This is a **blockout for the
user's approval**, not the finished place. Our own design, twelve years after LBA2.

**Switch:** `?esmer202=1` (src/game/esmer202.js `E202`), **off by default**. With the switch off the island, BU-70's
pad on the east shore, chapter 4 and every save play exactly as before. Always on (harmless, as BU-70's `buhall`): the
base's room is registered (`esmerbase`, built only if its door is used or a save stands in it), its way out answers,
and its one name string.

Evidence label for everything here: **Automated runtime only (SwiftShader, headless Chromium)** where a run is named;
**Source only** otherwise. Nobody played it. No real-GPU timings.

## Evidence used, and its limits
- **The user's map of LBA2's Desert Island** (a reference outside the repository; never committed). It shows the pad, a
  crossed square, on top of a rocky round mound in the island's middle, between the Hacienda's walled compound, a rocky
  hill with a building beside the Hacienda, and Port Ludo's quay with its harbour basin.
- **The original's height numbers** (`tools/worldscore/ref/desert.json`, `src/game/desert-layout.js`), already our
  island's ground through `desert.js DESERT_FIT` (the original turned 275°, shifted (−4, −40)). In them there is **one**
  round, flat-topped hill between the harbour basin and the Hacienda: the original's (39, −13), up to 10.8 m. In our frame
  it stands at **(−11.5, −80)**: a top about 15 × 14 m at 9.5–10.8 m, its foot about 27 × 24 m. The rocky hill beside the
  Hacienda is the original's (61, 36), ours (37, −98); the harbour basin is the original's (14, −60), ours (−62, −59);
  the Hacienda is ours (53, −119). Mound → Hacienda and mound → harbour point in opposite directions, as on the map.
  **This is our reading of the numbers plus the map; ORDER-88 (the local agent's measurements) is to confirm it.**
  `tools/testlab/ref-esmerbase.json` had not arrived when this was written (29.11).
- Compass words differ between the map and our frame (ours is the original turned 275°), so places are named here by
  their neighbours, not by north and south. In our frame (x east, z south): the Hacienda is north-east of the mound,
  the harbour basin and the School of Magic west-south-west, Ilka's survey camp (−10, −46) south, the research post
  south-east.
- The mound was already in our island, unused: nobody walks there and no story goes there. Its flanks are 1.1–1.3 rise
  per run: partly walkable, nowhere a path.
- **Source only (to confirm in the overview):** the original's level-0 ground round the mound (the sand paths on the
  user's map) is read as sea by `desert-layout.js` (0 is the sea there; the original has −6 m for its sea and 0 for low
  ground). So narrow water channels ring the mound on our island, open only toward the north and where Ilka's camp's
  keep holds the ground (its south side). Fixing that island-wide is a separate task (a question below).
- STORY_BIBLE.md: the Esmers' shuttles cross Desert Island's sky "through Bald Mountain as they always did"; twelve
  years on Esmers are trade partners. Nothing in the repository says what the Esmers did on Desert Island in LBA2 beyond
  the user's words; we invent nothing about it.

## Where it goes, and how it fits what is there
- **The mound** is the original's round hill at (−11.5, −80): 30 m north of Ilka's survey camp, 45 m west of the research
  post's north corner, 75 m south-west of the Hacienda, 55 m east of the School of Magic's path. No building, walker
  round or story spot is within 20 m.
- **The way to it** starts at Ilka's camp, the end of the track from Kesh (−22, 7) → (−12, −38). A short sand path runs
  north from the camp's edge, east of the small 4.7 m knoll in front of the mound, to the mound's foot. The camp's keep
  already holds that ground dry; the path is held at least 0.6 m over the water so it can never be cut.
- **BU-70's pad moves** (switch on): the family, the dates, the lean-to, the washing line, the beacon and its favour now
  stand on the mound's top. The round concrete disc with the star and the stage billboard (both from the "singer" reading)
  are not built; the lean-to keeps its plank back wall. The east-shore rise goes back to the original's ground.
  Dunya's and Tobi's lines already fit Esmer ships ("used to light when a ship was coming"). Without the switch BU-70 is
  unchanged.
- **Paths and walkers:** no Kesh walker, yacht route or chapter route passes here; the pad's two people stand on it as on
  the east shore. Odo's, Dunya's and Tobi's lines are unchanged.

## The climb
- From the mound's foot by the knoll (y ≈ 2.4) a path 2.6 m wide winds up round the flank facing the camp and the
  School, about 150° of a turn, 25 m long, to the top's corner (y 10.4). Grade about 0.30 below the landing, 0.40
  above it (the game walks up to 1.1). No jump. The path is cut into the flank (the hill above it on the inner side) and
  marked by rope on posts on the outer side.
- **Halfway, a landing** (y 7.0, about 3 m long) before **the base's way in**, set into the cut face.
- Falling off the outer edge lands on the walkable flank or at its foot; the path is reachable from there. The island's
  own walk-back-to-Kesh flood (desert.js `groundGrid`) includes the new ground.

## The pad on top
- A **square concrete pad, 12 m**, level at 10.4 m on the mound's top, faded paint in **a cross corner to corner** (the
  map's crossed square), a steel edge, four Esmer landing posts at the corners (one knocked over), all dark.
- Twelve years on (BU-70's family, moved): Dunya dries dates on mats on the pad, the lean-to on its west side, the
  washing line to the beacon mast, Tobi by the mast. The NO LANDING board in Project paint stays.
- Esmer remnants outside the pad: **a fallen dish antenna** on the mound's north-east shoulder.

## The base: the way in and its rooms
- **The way in:** a round Esmer doorway in the cut face at the path's landing, its round door slid half open, sand
  drifted over the sill. In by its door, out by the same door (a room of its own, far away, as every interior).
- **Inside** (room `esmerbase`, 18 × 13 m, one cut-away cube in LBA2's way, divided by low walls so the camera sees over
  them; every chamber opens to the next, nothing locks):
  1. **The airlock** (by the door): the slid door's inner face, suit hooks with one suit left on them, a drift of sand.
  2. **The watch room**: a dead round screen on the far wall, a horseshoe of consoles and two stools; one console still
     glows faintly.
  3. **The bunk room**: four bunks stripped to the frames, one still made; tall lockers, a mug left on a shelf.
  4. **The store and the shaft**: crates, some opened and emptied; a curved hull plate; a ladder up a dark shaft toward
     the pad (closed above).
- Dusty, quiet, cool light; nothing alive.

## What the player finds (story-light; not built in the blockout)
For the next stage, after the user's approval. Optional, no reward needed to go on, nothing becomes mandatory:
- **The glowing console** (watch room): its last entry blinks, a date twelve years old and one word nobody here can read.
  Who left last, and why one console was left on, stays open.
- **The made bunk and a child's drawing** (bunk room): a drawing pinned to a locker, a round ship over a square pad and a
  lamp, lit; fresh chalk. Someone small has been in here. A tin under the bunk (a giver: a few kashes, once).
- **Optional shortcut:** the ladder in the shaft ends under a hatch in the pad, packed with sand from above. Pushed open
  from below once, it becomes a second way in and out on the pad (one new flag, off by default). Tobi notices it.
- Questions left open on purpose: why the Esmers left the base; who still comes in (the chalk); whether the beacon ever
  answered a ship.

## Which chapters, gated by what
- The island is reached from chapter 4 on (the ferry; the glider later): `travel.js`. The mound, the path, the pad and the
  base's door are built with the island and need **no flag**; every chapter that visits Desert Island has them.
- Dunya and Tobi are there from chapter 4 on, as BU-70 already has them (`story/bu70.js open`). The beacon favour is
  unchanged.
- Nothing on the main path reads anything here; the base is optional in every chapter.

## Performance budget
- **Outdoors:** every piece goes into the island's static batch (`desert.js B`, merged per material) with the island's
  own materials (stone, concrete, iron, plank, the teal and the red); no new texture; no new light. Target: under +10 main
  draws at the pad, under +3 anywhere else; shadows flat. (BU-70's pad measured +14 at the pad, +4 at the busiest spot.)
- **The base:** its own lazy group in `regions.js` (`esmerbase`), built the first time its door is used (or a save stands
  in it), merged per material by the room kit (`RoomBuilder.finish`). Three lights. Not built when the switch is off and
  nobody stands in it.
- No measurement yet: the screenshot run records draws at the spots it shoots (below).

## Constants (one place: src/game/esmer202.js `EB`)
| Constant | Value (desert.js's local frame) | What |
|---|---|---|
| `EB.mound` | (−11.5, −80) | the round hill's centre (the original's ground) |
| `EB.pad` | (−11.5, −80), y 10.4, half 6.0 | the square pad, level |
| `EB.lead` | (−9.5, −55) → (−7, −59.5) → (−5.5, −63.5) → (−6.6, −66.8) | the sand path from the camp to the foot (held dry only) |
| `EB.spiral` | centre the mound, angle 0.30 → −2.35 rad, radius 12.5 → 8.0 | the climb |
| `EB.climb` | [u, y]: [0, 2.4], [0.55, 7.0], [0.69, 7.0], [1, 10.4] | its heights; the landing between 0.55 and 0.69 |
| `EB.door` | u 0.62 on the climb | the base's way in, on the landing's inner side |
| `EB.base` | room at (13100, 0), 18 × 13 × 4.2 m | the interior |
When ORDER-88's numbers arrive, these move in one file.

## Saves and old games
- No new flag in the blockout. A save made inside the base loads with the switch; without it, it loads in the room and
  its way out puts him at Desert Island's pier landing (the climb is not there without the switch).
- BU-70's flags (`bu70_ask`, `bu70_lit`, `bu70_paid`) keep their meaning; the beacon simply stands elsewhere.

## Not done in this stage
The discoveries, reads, the tin, the hatch, Hebrew for any new line (only the room's name is new), sounds, a curator's
resemblance score, any suite. The interior and the pieces are simple shapes.

## Questions for the user
See the report (2–4 at most): where the base's way in should be; whether BU-70's pad moves to the mound (as built) or
both stay; whether the water channels round the mound should become the original's dry sand paths island-wide.
