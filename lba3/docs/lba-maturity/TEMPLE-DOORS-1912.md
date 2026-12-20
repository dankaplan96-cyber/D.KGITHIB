# TEMPLE-DOORS-1912: the Temple of Bù's doors lead and land where LBA2's do

The owner, chapter 4: the way into the Temple of Bù is not where it is in the original game, and every door should be
checked: where it leads, and where it brings you in. The doors audit (`setup/lba2study/doors/temple-doors.jpg`) read
LBA2's door boxes and arrival spots from scenes S10, S11, S12, S114 and S127. The owner's decision: fix all of them to
match the original.

Cells are LBA2's, i, j = x, z / 512 of each scene's 64 × 64 grid, the same as our plan (`temple161plan.js`).
`?templedoors=old` gives back the links exactly as they were.

## What moved (`src/game/temple161.js`, `temple161plan.js`)

| link | LBA2 | before | now (measured after walking through) |
|---|---|---|---|
| park → upper hall (S10) | west door, south end; in at (1, 56) facing east | north-east (57.5, 3.6) | (1.4, 56.5) facing east, 0.57 m off |
| well's pit → upper hall | (5, 54) | north-east (57.5, 7.8) | (5.0, 54.3), 0.27 m off |
| upper hall's stair down | its top, cells 16–17, 19–22 | its foot (10.4, 20.5) | its top (16.5, 20.5) |
| S11 → upper hall | in at (18, 19) facing east | (16.6, 20.5) | (18.3, 19.6), 0.59 m off |
| upper hall → downstairs (S11) | north-east corner (62, 2) facing east; S11's stair up at (63, 2–5) | south-west (2.5, 58.8), its stair south-west | (62.13, 1.5), 0.45 m off; the stair up at the north passage's east end (63.2, 1.6) |
| steel doors, S11 side | cells 26–27, 29–33; back in at (25, 29) facing west | doors at 23.5, back in at (20.0, 30.5) | doors at 25.8 (exit 26.6); (24.8, 29.6), 0.56 m off |
| steel doors → ship hall (S12) | in at (38, 31) in the small east room, facing east; S12's doors at 36–37, 31–35 | walkway's east end (23.8, 35.5); doors (27, 35.5) | (38.3, 31.5), 0.54 m off; doors in the east room's west wall (37.0, 33.0), exit 36.5 |
| ship hall → craft (S114) | in at (11, 18.5) facing north; its way out in the south wall, 8–12, 20 | (13.2, 10.5); way out east (18.5, 10.5) | (11.0, 18.5), 0.02 m off; a doorway in the south wall, exit (10.0, 20.6) |
| craft → ship hall | (22, 21) facing east | (19.3, 15.0) | (23.3, 21.0), 1.1 m off: our plan has no floor at (22, 21), so he lands at the foot of the walkway beside it |

- The ridge door by the dig (BU-70's, ours, outdoors at (35, 55.3)) now comes in by the upper hall's north-east door,
  which the park's door left. Before, it used the west door, which is LBA2's park door.
- Each arrival spot is set 0.7 m back from LBA2's, against its facing. He takes a step in when he arrives, so he stops
  on LBA2's spot. Downstairs' north-east arrival is set 1.3 m back: the corridor ends at the stair's trigger, and a
  shorter set-back left him standing inside it after his step, so he went straight back up.
- Downstairs' north-east corridor, where the stair now lands, steps down to the great hall's east landing one layer
  per cell (cells 34–36, rows 9–12, now 16, 15, 14, 13). The cart line's bed (TEMPLE-163) had left its foot two layers
  above the landing, a 0.87 m drop he could not climb back up. Before this change nobody arrived there. Without the
  step, the stair would have led into a dead end. `rooms161-temple` found it.
- The rubble that keeps the stair shut until chapter 4 lies on its top step now. In S11 the old south-west stair stays
  choked for good. The north-east way has its own rubble, a doorway and a lamp.
- No exit is left at an old spot. In S12, the walkway's old door spot is now the plain wall of the masonry behind it.
- Not touched: the outside doors (D6 moves the park door outdoors), the dig's cut (`bu-out`), the rope up the well,
  the catacombs, the old room, the maze, and the water way to S32 (still shut). Dialogue is not changed.

## Story spots moved more than 2 m

- `bu_stair` read (upper hall): (13.6, 20.5) → (18.9, 20.5), 4.6 m, before the rubble on the stair's top.
- `bu161_steel` read (ship hall): (25.3, 35.5) → (38.3, 33.0), 11.5 m, beside the doors in their new place.
- The ship hall's spawn, where a load with no spot lands: it moves with its arrival from S11, 11.7 m. The craft's
  spawn moves with its arrival, 8.1 m.
- The well shaft's collar and lamp (upper hall, decor) are now over the spot where the fall lands, by the west door.

Odo, Vera, the tour stations, the cart, the guardian, box 31 and the catacombs are where they were. The temple163 and
life165 tests pass.

## Tests

- `tests/templedoors1912.mjs` walks every link both ways with the arrow keys. It checks that each arrival is within
  1 m of LBA2's spot (1.3 m from the craft, see the table) and faces the same way, within 0.5 rad. After each
  arrival he stands still for 3 s and must still be in that room. It also checks the extras, old saves standing on
  the old arrival spots, and the switch both ways.
  It also walks from downstairs' north-east corner to the steel doors and back up the stair. Verdict: **PASS**.
- Also run on the final code (RTX 4060 desktop, SERVE=1):
  - PASS: module-parse, temple163-cart, temple163-ways, temple163-guard, life165, cutdance1912, stairback613.
    (temple163-ways and temple163-guard each timed out once on the title's Continue click while other agents'
    runs loaded the machine. Each passed when rerun.)
  - rooms161-temple: FAIL (3 functional). These are the same 3 failures as on HEAD's `temple161.js` without this
    change:
    - the park door's outdoor spot (DESERT-1812 moved it);
    - the maze stair (TEMPLE-163 sends it to `bu_old`);
    - three of butemple's walk spots with no path.
  - Its "downstairs ↔ the dig" and "steel doors / craft" chains failed before the corridor step and pass with it.

## Pictures (`captures/temple-doors-1912/`)

- `doors-sheet-1912.jpg`: the doors sheet again. Left is LBA2, right is ours as measured. Made with the audit's
  `sheet_temple.py`, copied as `sheet_temple_1912.py`.
- One picture for each new arrival, with the play camera, taken on the RTX 4060 at High, 1920×1080: `S10-*.jpg`,
  `S11-*.jpg`, `S12-*.jpg`, `S114-*.jpg`. Tool: `tests/lib/templedoors1912-shots.mjs`.

## בעברית

**מה תוקן:** כל דלת במקדש של בו מובילה עכשיו לאותו מקום כמו במשחק המקורי, ומכניסה למקום שבו נכנסים במקור.

- מהפארק נכנסים בדלת המערבית של האולם העליון, בקצה הדרומי, עם הפנים למזרח.
- הנפילה מהבאר נוחתת ליד הדלת הזאת.
- בירידה במדרגות עוברים בראש המדרגות, ומגיעים לפינה הצפון-מזרחית של הקומה התחתונה.
- דלתות הפלדה עומדות בקצה המעבר.
- בצד של אולם הספינה, דלתות הפלדה מובילות לחדר המזרחי הקטן.
- לחללית נכנסים מהקיר הדרומי.
- דלת הרכס שלנו (BU-70) עברה לדלת הצפון-מזרחית, שהתפנתה.
- המסדרון בפינה הצפון-מזרחית של הקומה התחתונה יורד עכשיו לאולם במדרגות נמוכות.
  קודם הייתה בסופו מדרגה של כמעט מטר, שאי אפשר לטפס עליה בחזרה, ולכן המדרגות היו מובילות למבוי סתום.

**מדידה:** כל כניסה נבדקה בהליכה עם המקשים, הלוך וחזור.
כל כניסה נמצאת עד מטר אחד מהמקום המקורי ופונה לאותו כיוון.
החריגה היחידה היא היציאה מהחללית: היא רחוקה 1.1 מטר, כי במפה שלנו אין רצפה בדיוק במקום המקורי.

**איך מחזירים את המצב הקודם:** `?templedoors=old` מחזיר את כל הדלתות בדיוק כמו שהיו.
