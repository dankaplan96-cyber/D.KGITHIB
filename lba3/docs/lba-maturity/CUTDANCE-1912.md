# CUTDANCE-1912: the Temple of Bù's walls stop dancing

The owner, chapter 4, inside the Temple of Bù (release v245): "the walls go down and up and dance; it is really strange
and not comfortable to use".

## Cause

`src/game/temple161.js` cuts the walls on the camera's side down to a low wall under a stone top, whole cells at a
time. The cut was decided by Twinsen's own cell: every cell whose `i + j` was his or more (`t161In`,
`c.x + c.y > uT161.x - 0.5`) was cut. The camera looks from +x +z, so `i + j` is a diagonal band across the screen.
Each time he stepped into a cell with another `i + j` (every step or two, with a 0.75-cell hold), a whole diagonal band
of walls snapped from full height to low, or back. The band's edge is a staircase across the grid, so a straight wall
run was cut on part of its length and stood full on the rest: the notches in the photo. Masses beside him, one
diagonal behind, stood full while nearer walls were cut.

All the temple's rooms use this one cut (`gridRoom`: buhall, butemple, bu_ship, bu_craft, bu_well, and TEMPLE-163's
bu_cata and bu_old), so one fix covers them. `rooms161d.js` (Hedda's and Nell's houses) has no cut of this kind. Its
houses use RoomBuilder's fixed low rims, which never move, so they do not dance. CUT-1812 (`interiors.js` CutSet,
dividers 0.9–1.4 m) is a separate mechanism with its own hysteresis, per piece. It does not touch the temple's cut.
The two agree: both cut only what stands in front of the place he is in, and both hold their state until he has
clearly moved on.

## Fix (`?cutdance=old` gives the old cut exactly)

1. **The cut belongs to the hall, not to his cell.** When the room is built, its floor is parted once into spaces
   (`halls1912`). A hall is the floor a 5 × 5 square of cells fits in, split with a watershed where it narrows. A
   corridor is each run of floor left over. A nook of 12 cells or fewer (a doorway's depth, an alcove) belongs to the
   space beside it. The cut of a space is every cell within 8 cells toward the camera (+x, +z) of any of its own cells,
   plus everything wholly in front of it (`i + j` past its nearest cell's by 2). Its edges run along whole cells in
   straight lines. While he walks inside one hall, nothing changes.
2. **Hysteresis at the doorways.** The hall he is in changes only once he is 0.6 of a cell into another space.
3. **Walls stand up again only out of the picture.** Entering a new space adds its cut. A wall cut before stays cut
   while it is within 22 cells (19 m) of him, so walls rise only out of view at a later doorway.
4. **Smooth.** Each cell has a state from 0 (whole) to 1 (cut), in a small texture (`uT161S`). A changed cell moves over
   0.25 s, eased. The wall's cut height slides from its full height to its low one, and its stone low top (the mode-2
   geometry) rides on it in the vertex shader. There is no dithering, and the cut lines stay straight.
5. **Beside him.** A few cells toward the camera from his own cell are always cut: a doorway's jambs. Inside a hall
   they are already part of its cut.
6. **No tall mass over his head.** A wall between two floors more than 1.2 m apart is now cut to knee height over the
   lower floor, not the higher one. Before, it stood more than 2 m over him on the lower side. The higher floor's edge
   shows its cut face.

Floors are never cut. Pillars on a hall's floor are cut to drums with the hall, as before.

## Tests

`tests/cutdance1912.mjs` (SwiftShader, short). It runs the game twice, new and `?cutdance=old`, and tours every hall
and corridor of the upper temple (11 legs, 341 cells) and downstairs (8 legs, 159 cells) with the arrow keys.

| | buhall new | buhall old | butemple new | butemple old |
|---|---|---|---|---|
| frames with a cut change | 24 | 289 | 9 | 114 |
| cells flipped within 14 m of him | 561 | 1588 | 103 | 665 |
| cells flipped anywhere (mostly out of view) | 2665 | 3247 | 5457 | 1744 |
| flips while on one hall's own floor | **0** (8614 frames) | 3029 | **0** (5992 frames) | 1732 |
| rays camera → chest/head hitting the temple's walls | 0 / 946 | 0 / 946 | 0 / 638 | 0 / 638 |

In the new build, the "anywhere" count in butemple is higher than the old one. Each doorway now moves a whole hall's
cut at once, and most of those cells stand up again out of the picture, 19 m and more away. What the player sees is
the row above it: changes about a tenth as often, a third of the cells or fewer in view, and none inside a hall.

Also run: temple163-cart PASS, temple163-ways PASS, temple163-guard PASS, life165 PASS, rooms161d PASS,
stairback613 PASS, module-parse PASS (757 files). rooms161-temple FAIL (3 functional), the same three as on the
branch without this change (run there too): the park door's spot (DESERT-1812's, not 49.7, −83.8), the maze's stair
(TEMPLE-163 leads it to the old room), three spots downstairs its walk finds no path to.

## Pictures (`captures/cutdance-1912/`, RTX 4060, High, 1920×1080, fresh profile)

- `ne-blocks-*.jpg`: the entrance hall's corridor between the raised blocks, by Odo's table
- `ne-hall-*.jpg`: the entrance hall
- `mid-hall-*.jpg`: the middle hall of the upper temple
- `great-hall-*.jpg`: downstairs, the great hall
- `walk-sheet.jpg`: six frames 0.3 s apart of a walk in the east hall. Above: before (the cut's shape changes in
  every frame). Below: after (still).

Tool: `tests/lib/cutdance1912-shots.mjs`.

## בעברית

**הבעיה:** בתוך מקדש בו, הקירות שבצד המצלמה נחתכו לפי המשבצת שבה טווינסן עומד (האלכסון i+j).
בכל צעד או שניים עבר אלכסון, ופס שלם של קירות קפץ בבת אחת מגובה מלא לנמוך או בחזרה.
זה ה"ריקוד".
קצה הפס היה מדרגות, ולכן נשארו חריצים לאורך הקירות.

**התיקון:**
- החיתוך שייך עכשיו לאולם שבו הוא נמצא, ולא למשבצת.
- כל עוד הוא הולך בתוך אולם אחד, שום קיר לא זז (נבדק: 0 שינויים).
- האולם מתחלף רק כשהוא עובר 0.6 משבצת לתוך מעבר או אולם אחר.
- קיר שמשתנה גולש למטה או למעלה במשך רבע שנייה, עם אבן הכותרת שלו, ולא קופץ.
- קיר שכבר נחתך נשאר חתוך כל עוד הוא בתמונה, ועולה בחזרה רק מחוץ לתמונה.
- קיר בין שתי רצפות בגבהים שונים נחתך לגובה הברך מעל הרצפה הנמוכה, כך שלא נשאר מעל הראש שלו.

**המספרים:** השינויים קורים בערך פי עשרה פחות פעמים.
בתוך התמונה זז בערך שליש מהמשבצות, או פחות.
בתוך אולם אחד אין אף שינוי.
טווינסן אף פעם לא מוסתר על ידי קיר.

**איך מחזירים את המצב הקודם:** `?cutdance=old` מחזיר את החיתוך הישן בדיוק.
