# DESERTRIM-2112: the north-west plain's rock ring and earth, as LBA2 has them

The owner, 22.12 (approved from the compare sheets): the plain beyond the harbour gets back LBA2's rock rim and earth
ground. Registry row 420. Branch `local/desertrim-2112`, on DESERTTOWN2-2112 merged with 484bfc551. Switch
`?desertrim2112=old` (also off under `?desert1812=old` and `?harbourflat=old`). Positions are desert-local metres.

Files: `src/game/desertrim2112.js` (the plan, the ground, the paint), `src/game/desertrim2112build.js` (the crags and
colliders), one-line hooks in `desert.js`.

## What was built

- **The ring:** three runs of jagged rock, x −129 to −89, z −89 to −30, up to 3.1 m high. The ground itself rises there,
  steep on both sides and into the water on the sea side. Broken-faced crags stand in it, in the cliff's own texture at
  the terrain's scale and tint, so the ring and the big rock beside it read as one stone.
- **The gaps are the original's:** at the north end (z −92), at the bell deck (z −67), at x −101 by the breakwater's end,
  and by the arm's tip.
- **The plain:** trodden brown earth, the same as the town's beds (DESERTTOWN2-2112), painted into the terrain. It fades
  to sand at the shore, in the gaps and at the arm's foot. No second surface.
- **The big rock's foot:** its lower west and south slopes are painted rock out to the original's edge. They were sand
  over slopes of 2 to 5 m, with sand patches in the rock.

The outlines are rows of numbers read from the original's own ground every metre, and its peaks. Nothing of LBA2's
textures or models is in the repo.

## What did not change

- The plain keeps its levels: 0.5 m, and 1.3 m north of z −64 (HARBOURFLAT-2012). Only the ring rises.
- The glider's landing at (−89.5, −52.5): the ground 6 m round it is the same to the millimetre.
- The bell deck, the ferry's water, the lighthouses.
- The low mound at (−95, −45.6) stays, for a find (`story/depth.js`; a spoiler, so not named here). LBA2 has nothing
  there. On the brown earth it stood out as a lone yellow dome, so its foot takes the earth's tone and a little of its sand
  lies blown round it. Its shape, place and collider are as before.

## Different on purpose

- The first run's peaks are 0.3 m higher than the original's (2.4 to 3.3 m): our plain is 1.3 m there, and at the
  original's heights the ring would have read as a low hump.
- The sea side runs 1.4 m further into the water, so no strip of sand is left behind the ring.
- The two slots between the bell deck and the rock (0.6 to 0.8 m wide) are shut where the beach drops to the water, with
  colliders only; nothing is drawn. He could slide into the south one and not come back up. He steps off the deck's root
  on both sides, and reaches the shore by the three other gaps.
- The ring is solid: round colliders cover its outline, so nobody climbs onto it or falls between two crags.

## Tests

Automated runtime only (headless Chromium on the desktop's RTX 4060), one at a time, 22.12. The commits after the first
(ef0327b1f) change little: c6ae37a46 the mound's colours, e1920c60d the colliders in the two slots by the bell deck,
dd0767454 one test.

| Suite | Result | On |
|---|---|---|
| `desertrim2112` (new) | 12/12 | e1920c60d |
| `harbourflat2012` | 6/6 | dd0767454 |
| `feedback-guard`, chapter 4 | 13/13 | dd0767454 |
| `desert-polish3` | 25/25 | dd0767454 |
| `depth-wave2` | 39/39 | c6ae37a46 |
| `module-parse` | pass | e1920c60d |
| `breakwater2012` | 7/7 | ef0327b1f |
| `bwrock2012` | 5/5 | ef0327b1f |
| `desertown2112` | 17/17 | ef0327b1f |
| `deserttown2` | 11/11 | ef0327b1f |
| `chapter4` | 61/61 | ef0327b1f |
| `chapter10` | 31 pass, 2 fail, not from this work | e1920c60d |

`chapter10`: the glider's landing and its way on pass. The two failures are at the research post, on the island's other
side (the guard is not to be seen at the break and is not gone after he stands down). They are the same with
`?desertrim2112=old`, and with that and `?deserttown2=old` together.

**Older checks changed, and why**
- `harbourflat2012`: the areas `apron`, `apron-west` and `north-beach` are not sampled under the ring. Their level up to
  its foot is still checked. About 9 m² of `apron-west` stays open ground.
- `desert-polish3`, 4b2 and 4c: the spots beside the jetty's root moved into the ring's gap; stepping off it is read by
  his height (under 1.1 m, the deck is 1.15 m); the water's edge is tried by the gap at x −101, since rock stands where
  it was. The first run with the old spots failed, and showed the slot by the deck that he could not leave.

**Merging with DESERTPATHS-2112** (tried with `git merge-tree` against 794fc2039): one line of code conflicts, `placeClear`
in `desert.js`, where each side adds one term at the end; keep both (`rimClear` and `pathClear`). The registry's rows
conflict too; keep all. The paint hunks in `colorFn` and `splatFn` merge by themselves, and the two never paint the same
ground: the paths start at x −46, the plain ends at x −82.

Not checked: played by hand, chapters other than 4 and 10, Low and Medium quality, night light, frame rate or memory.

## Pictures

`lba3/captures/desertrim-2112/`, before on top, after below. The sheet with the original is study material only:
`C:\Users\danka\dev\setup\lba2study\desert\review\2212\12-desertrim-original-before-after.jpg`.
