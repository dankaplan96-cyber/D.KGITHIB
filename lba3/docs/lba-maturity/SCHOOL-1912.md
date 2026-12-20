# SCHOOL-1912: the School of Magic's rooms in LBA2's chain

The owner, 19.12, chose "Rebuild like the original" for the School of Magic on Desert Island. In LBA2 the mask's chin
door leads into S28, the entrance hall. S28's back door leads into S27, the study hall. S27's west door, on the
rector's dais, leads into S33, the practice room. Ours had the practice room off the entrance hall's west wall, and
the study hall had one door. Desert Island is under the "identical to LBA2" rule, so the chain, the doors and the
arrivals follow the original. Our own models and textures only.

Cells are LBA2's, i, j = x, z / 512 of each scene's 64 × 64 grid. Door zones and arrival spots come from the original's
scene files (the private doors study, `links_orig.csv`). Each room has a frame from cells to its own metres
(`rooms161e.js` `S28()`, `buildSchool161`'s `X()`/`Z()`, `rooms161d.js` `PRACTICE161.S33()`).
`?school1912=old` gives back the rooms, doors and arrivals exactly as they were.

## What changed

Before and now are in each room's own metres (x east, z south, from the room's centre); the cell in brackets is
LBA2's grid. "Now" is where he stood after walking through and taking his step in.

| link | LBA2 | before | now |
|---|---|---|---|
| valley → S28 | in at (55, 21), facing north | spawn (1.95, 11.9) | (2.13, 9.54) = cell (54.5, 20.9), facing north, 0.41 m off |
| S28 → S27 | S28's back door (57.5, 0.5); in at S27 (57, 41), facing north | door (3.4, -8.7); in at (14.24, 15.66) | door (4.71, -8.2); (12.9, 15.89) = cell (57.0, 40.4), facing north, 0.58 m off |
| S27 → S28 | S27's door (58.5, 42.5); in at S28 (56, 1), facing south | door (14.24, 17.06); in at (3.4, -7.5) | door (14.24, 17.46); (3.4, -6.72) = cell (56.0, 2.2), facing south, 1.01 m off (LBA2's spot is on the wall's face) |
| S27 → S33 | S27's west door (21.5, 10.5), on the rector's dais; in at S33 (14, 8), facing west | none: S33 opened off S28's west wall, door (-8.7, 1.8) | door (-18.35, -10.68); (5.17, -3.85) = cell (14.0, 8.1), facing west, 0.07 m off |
| S33 → S27 | S33's door (15.5, 9.5); in at S27 (22, 9), facing east | door (6.65, -2.2), to S28 | door (6.49, -2.61); (-17.16, -11.77) = cell (23.2, 9.3), facing east, 1.11 m off (LBA2's spot is on the wall's face) |

- **Entrance hall (S28, `buildFoyer161`).** It is back to S28's depth, 15.6 m. FIXES-1712 had made it 18 m. With its
  way in it is 20.6 m, 99 % of S28's box. The west wall's door to the practice room is gone. The back door moved east
  to S28's cell 57.5. The one candle stand west of it stands at S28's candle. The notice board hangs on the west wall at
  S28's board (cells 42, 12–14). The waiting bench is one bench now. The graduates' board moved 0.7 m east, beside the
  new back door. The rug, the east benches and the plant moved up to 1 m to fit the shorter hall.
- **Study hall (S27, `buildSchool161`).** The west wall's blind arch on the rector's dais is now the door to the
  practice room, with a threshold. Its trigger is at the wall's face, so he reaches it. Its pillars stand 0.45 m further
  apart. The door to the entrance hall has its trigger at the doorway's line.
- **Practice room (S33, `buildSchoolPractice161`).** Its door opening is 2.2 m wide (was 1.8) and sits at S33's door
  cell. It leads to the study hall.
- **Every arrival** is set 0.7 m back from LBA2's spot, against its facing. He takes a step in when he arrives, so he
  stops on LBA2's spot. Two of LBA2's spots are on a wall's face: S28 from S27, and S27 from S33. He cannot stand
  there: he lands a body's width off it (0.35 m) and takes his step in (0.75 m), so he stops 1.01 m and 1.11 m away.
- **Story.** Nothing was removed. Hougo, the pearl, Ker'aooc, the graduates' board, the practice targets and lever,
  Tiko's stops, spells613, the life165c crate chain, Teb, Tabata and the examiner work as before. spells613's
  "leave the pearl's room" hint picks the study hall's door when the practice room has no door to the entrance hall.
  The crate's way (life165c) runs 1.2 m nearer the middle and ends at the waiting bench under the notice board,
  instead of beside the practice room's door. No dialogue was changed and nobody was added.
- **Saves.** A save made in any of the three rooms loads on the floor under both settings. An old save standing on a
  spot that the new rooms no longer have, such as the old side door, loads at the room's spawn.

## Story spots moved more than 2 m

None of the story's spots moved more than 2 m. These moved less:
- the crate's way: 1.2 m;
- the graduates' board: 1.4 m;
- the spawns, where a load with no spot lands: the entrance hall's 1.7 m, the study hall's 1.6 m, the practice room's 1.7 m.

The foyer's notice board (decor, nothing to read) moved 3.6 m to S28's board on the west wall.

## For the cloud: lines and hooks that name the old layout

- Teb's line about where the crate goes and the crate quest's goal still say "beside the practice room's door". The
  entrance hall no longer has that door. The crate now ends at the waiting bench under the notice board
  (`text/life165c.js`, `l165c_teb_crate` and the goal; the comment in `story/life165c.js`).
- Tabata is placed "by the practice room's door" (life165c's comment and the life165c test's wording). She stands
  where she stood, by the west wall.
- S28's heights: the original's raised floor is about 1.7 m above the hall and its dais about 4 m. Ours are 0.8 m and
  1.6 m, unchanged here.

## Tests

- `tests/school1912.mjs`: from base-07, it walks the chain by the keys both ways. Valley → S28 → S27 → S33 → S27 →
  S28 → valley, twice. It checks:
  - each arrival is within 1 m of LBA2's spot (1.15 m on a wall's face) and faces the same way, within 0.5 rad;
  - he stays 3 s in each room;
  - every door is within 1 m of LBA2's zone, and the entrance hall has no door to the practice room;
  - every story spot is reachable on foot;
  - old saves on the old rooms' spots load;
  - the switch restores the old exits and arrivals exactly, and saves made in the new rooms load under it.
  Verdict: **PASS** (14 checks).
- Existing tests updated for the chain (each checks the old layout under `?school1912=old`):
  - `rooms161e.mjs`: the foyer's size and its walk spots; the study hall's east spot 0.4 m off a bench (from the new
    spawn's way he stopped 0.28 m from its 0.47 m top, inside the floor check's 0.3 m margin);
  - `life165c.mjs`: the crate's end and the doors in the examiner chain;
  - `desert-polish1.mjs` and `desert-polish1-break.mjs`: the rooms' door pairs.
- `tests/lib/player.js`: `P.enter` now finds its way through a room in between (the practice room through the
  study hall). It stays inside the same building.
- Results on the final code (RTX 4060 desktop, SERVE=1, SwiftShader pages):
  - PASS: module-parse, school1912, rooms161e (schoolfoyer, school), rooms161d (schoolpractice), life165c,
    desert-polish1, desert-polish4, places164-school, chapter4, life165, feedback-guard (chapters 4 and 5).
  - desert-polish1-break: FAIL (2 functional), both outdoors: B1, the cemetery's trees and a tread (no ground found
    under them), and stuck points behind the café. HEAD without this change fails the same two. Its D check (the
    School's doors at a run) passes.

## Pictures (`captures/school-1912/`)

One play-camera picture of each arrival spot (where the door puts him, before his step in) and one view of each
room, taken on the RTX 4060 at High, 1920×1080 (`S28-*.jpg`, `S27-*.jpg`, `S33-*.jpg`, 3.1 MB). Tool: `tests/lib/school1912-shots.mjs`. The doors sheet comparing with the
original stays in the private study folder.

## בעברית

**מה תוקן:** בית הספר לקסמים בנוי עכשיו כמו במשחק המקורי, שלושה חדרים בשרשרת.

- מהדלת שבסנטר של המסכה נכנסים לאולם הכניסה.
- מהדלת האחורית של אולם הכניסה נכנסים לאולם הלימוד.
- מהדלת המערבית של אולם הלימוד, על הבמה של ראש בית הספר, נכנסים לחדר האימונים.
- קודם נכנסו לחדר האימונים מהקיר המערבי של אולם הכניסה. הדלת הזאת הוסרה.
- אולם הכניסה חזר לעומק של המקורי, 15.6 מטר.
- כל הדמויות, המשימות והחפצים נשארו. לא שונה אף משפט.
- הארגז של תב מגיע עכשיו לספסל ההמתנה מתחת ללוח המודעות, ולא ליד הדלת של חדר האימונים.

**מדידה:** כל מעבר נבדק בהליכה עם המקשים, הלוך וחזור.
כל כניסה נמצאת עד מטר אחד מהמקום המקורי ופונה לאותו כיוון.
בשתי כניסות המקום המקורי צמוד לקיר, ולכן הן רחוקות ממנו 1.0 ו-1.1 מטר.

**איך מחזירים את המצב הקודם:** `?school1912=old` מחזיר את החדרים בדיוק כמו שהיו.
