# DESERTHAC-2112: the Hacienda outside, as LBA2's

22.12, approved by the owner the same day: outside, the Hacienda gets what LBA2's has and ours lacked. Registry row 422.
Switch: `?deserthac2112=old` (it also goes with the Hacienda's, DESERTTOWN2's and DESERT-1812's own old switches).

Code: `src/game/deserthac2112.js` (the plan and the ground's rules), `src/game/deserthac2112build.js` (what is built).
Small hunks: `desert.js` (the ground, paint, clear and save hooks), `desertold.js` (the well, the two low walls and two
square windows behind the switch), `deserttown2build.js` (its lane, kerb and coping functions exported),
`dress139world.js` (the island's set dressing pinned where it stood).

## Built, after the original's plan (S72; positions in desert.js's local metres)

| What | The original | Ours |
|---|---|---|
| Courtyard walls | bodies 98 and 99, 2.97 m, three arched windows each | 2.97 m at z −122.2 and −115.2, arched openings with an iron lattice one sees through, one calm course of the town's coping |
| Way in | none from outside (its courtyard opened from the house) | an arched gateway in the south wall, 1.5 m, where the old gate gap was: the Esmer base's second way out comes up in the yard. It takes the first of that wall's three windows |
| Fountain planter | body 100, 2.23 m square, in the middle | 2.1 m square, 0.74 m high: a pale plastered basin (the original's is pale) with a plain foot and a dressed rim, still water, a planter with a low shrub. 15 cm east of the original's spot, so the iron door keeps its way |
| Courtyard floor | brown | the terrain's trodden earth, brown |
| House windows | four arched windows on the guest house's west side | four, over its string course, in place of two square ones |
| Cobbled apron | round the house, short of the bar's door, at 1.71 m | the same outline squared up to our houses (the original's is turned 5°), level at 1.70 m, in DESERTTOWN2's stones and kerb |

**The well** had no read, quest, story or water use (checked in the code: no read, no `waterNear`, no line names it), so
the fountain takes its place.

**One floor:** he walks on the terrain, held level under the apron, the houses and the courtyard and eased to the sand
over 3.2 m. The cobbles are drawn at its height and the terrain under them is drawn 0.25 m lower.

**The set dressing** (`dress139world.js`) looks for free walls in turn, so one wall changed here moved the oven away and
other pieces all over the island. Its eight pieces are pinned where they stood.

## Left out

- The original's arched doorways: two in the guest house's and one in the bar's courtyard side, one in the bar's north
  side. They would look like doors that open; the owner's rule is one door only. Its roof hatch: none added (the closed
  lid drawn on the bar's roof since DESERT-73 stays as it was).
- The six patterned tiles in the original's courtyard floor, its striped roof bands and humped parapets: not asked for.
- The cactus against the guest house's front, by the old wall opening: it stood where the apron is, and the original has
  none there (its only cactus by the Hacienda is out on the sand to the east, at (64.9, −116.1)).

## Tests

`tests/deserthac2112.mjs` 14/14 (Automated runtime, chapter 4): the level ground, the shut courtyard, the walk in, round the fountain and round the whole house by the keys, the iron door's and the guest wing's lines, the bar's door and its landing (the same spot as before), every read, lamp and solid in its place, the follow camera in the courtyard, six saves, the old switch. The cobbles outside the houses measure 128 m². Pictures: `captures/deserthac-2112/` (`tests/lib/deserthac2112-shots.mjs`).

Other suites (Automated runtime, 22.12, one at a time):

| Suite | Commit | Result |
|---|---|---|
| `desertpaths2112` | 5fffd942b (the fountain's and frames' look changed while it ran) | 10/10 |
| `desertpools2112` | f23c89b77 | 12/12 |
| `rooms161-hacienda` | f23c89b77 | 18/18 |
| `desert-polish2` | f23c89b77 | 17/17 |
| `chapter4` | f23c89b77 | 61/61 |
| `module-parse`, `deserthac2112`, `desertrooms2112`, `esmer613` | d799784e2 (with DESERTPATHS' final head) | PASS (817 files), 14/14, 40/40, 27/27 |
