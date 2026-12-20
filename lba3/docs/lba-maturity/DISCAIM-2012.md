# DISCAIM-2012: a throw at a dig disc is answered by that disc

Base: `origin/ccr-c1c2c4b9-dep6ed` at 367525e55. Branch `cloud/discaim-2012`. Switch: `?discaim2012=old` (as before).
Evidence: automated runtime only (SwiftShader). Nobody played this; no real GPU.

## The report

`tests/chapter4.mjs` sometimes failed "two warm discs open (2/3)". Afterwards cold = 2 and `s = [false, true, false]`:
the throw meant for warm disc 0 had been answered by a cold disc (TALKFIX-2012, "Checks"). The test called it a known
flake, 1 run in 4. The local agent's probe (`origin/local/discaim-2012`, `tests/_discprobe.mjs`) threw 24 times from the
test's own spots, 2.6-3.2 m in front of each warm disc. Every throw hit the right disc, so it found no cause.

## What a player can do (the cause: a real fault)

The probe was widened to the whole floor: 122 spots on a 1 m grid, and each warm disc thrown at from every spot in front
of its face. Each throw was played as a player plays it: walk there, turn to the disc, tap F. That made 288 throws, with
the mites set aside.

On the base build, in 33 throws the game aimed the ball at the warm disc he faced, and a cold disc answered. In 10 more,
another warm disc answered. These were the floor's sides and its far side, 3 to 10 m from the discs: for example
(-1, -3) to disc 0, (2, -2) to disc 1, (-5, 2) to disc 2, and (5, 0) to disc 0. The game aimed right. The hit was wrong,
for two reasons:

- **The flight bent the ball onto the wrong disc.** For its first half second the ball curves toward the nearest target
  ahead of it (`MagicBall.assist`), not toward the disc it was thrown at. From the far side the five discs are only
  0.25-0.3 rad apart, so a cold disc a little nearer was often the one it curved to.
- **Every disc answered every ball.** `Dig.ballHit` asked each disc in turn, and each answers a ball within 0.85-0.95 m
  of its middle. The discs are 0.55 m wide and 2.2 m apart. A ball going past a cold disc, or released next to one,
  counted as a hit on it.

The chapter-4 test's own spots are clean in every run (the local probe, and here). So the flake there needs something
more: a fight throw at a mite during the walk (`P.go` fights the mites on the floor), or a walk cut short by a remark.
Both make a throw from a spot the test did not plan. A ball thrown at a mite that missed it bounced on among the discs
and could strike a cold one. That is the same fault, but it was not caught in the act in a chapter-4 run.

## The fix

`src/game/discaim2012.js` (the switch and `isDigDisc`), `src/game/actors.js` (`MagicBall.launch`, `assist`),
`src/game/story/dig.js` (`ballHit`).

- The ball keeps what the game aimed it at (`aimT`, the launch's target).
- A throw aimed at one of the dig's discs is answered by that disc alone, for the whole throw, bounces too. Its flight
  bends only toward that disc, as a bank shot's does toward its plate.
- A throw aimed at an enemy (a mite) is answered by no disc. It can still hit the mite.
- A throw with no target (aim assist off, or nothing in the cone) is as before: any disc it reaches answers it.

Not changed: the discs, their places, the rule (three warm ones open the door, a cold one shuts them), the front-face
check, the "only once he is down there" gate, the save and its flags. A throw aimed at a cold disc still thuds and
shuts the open ones. The auto-aim's choice (`Targeting.throwTarget`) is untouched: every chapter's fights rely on it.
So where a cold disc stands almost in line with a warm one and nearer, the game still aims at the cold one.

**Chapter 7.** The glacier seal's five discs are their own code (`hamalayi.js`, `story/observatory.js`). A wrong hit
there costs nothing: a warm disc only rings. They are not touched.

## Checks

| Check | Result |
|---|---|
| Probe, 288 throws over the floor, base | aimed at the warm disc he faced, answered by a cold one: 33; by another warm one: 10 |
| Probe, the same 288 throws, fixed | answered by a cold one after being aimed at the warm one: 0; by another warm one: 0. The 6 cold hits left were all aimed at that cold disc by the game (almost in line, nearer) |
| `tests/discaim2012.mjs` (new), default | PASS, 7 checks: 7 spots on the sides and far side, and 3 control spots in front of the discs, each opens the disc it was aimed at; a cold disc thrown at still thuds and shuts the open one; ISO: a ball aimed at a mite reaching a cold disc is not answered |
| `tests/discaim2012.mjs`, `?discaim2012=old` | PASS, 6 checks: the fault shows (6 of the 7 spots answered by a cold disc), the controls open, the cold disc thuds, the ISO mite ball shuts the seals |
| `tests/chapter4.mjs`, three runs | PASS, PASS, PASS (61 passed, 0 failed each), with "two warm discs open (2/3)" passing each time. Three runs cannot prove a 1-in-4 flake gone; they only show nothing broke |
| `tests/chapter7.mjs` | PASS (20 passed, 0 failed) |
| `tests/module-parse.mjs`, `tests/dialogue-check.mjs` | PASS, PASS |
| `tests/feedback-guard.mjs` (chapter 4) | not run: the machine's one browser slot stayed busy with another suite past the time limit |

`tests/chapter4.mjs` now shows, for each throw at a disc, where he threw from and what the game aimed at. If "two warm
discs open" fails again, the log names the throw.

No new text, so no Hebrew strings were needed.

## בעברית

בבור החפירה בפרק 4 יש חמש דסקיות: שלוש חמות פותחות את הדלת, וקרה סוגרת את כולן. כדור שהמשחק כיוון לדסקית
חמה נענה לפעמים על ידי דסקית קרה, וכל מה שנפתח נסגר.

- **הסיבה.** בחצי השנייה הראשונה הכדור מתעקל אל המטרה הקרובה ביותר לפניו, ולא אל הדסקית שאליה נזרק. בנוסף, כל
  דסקית ענתה לכל כדור שעבר לידה. מהצדדים של הרצפה ומהצד הרחוק זה קרה ב־33 מתוך 288 זריקות. מהנקודות של הבדיקה,
  מול כל דסקית, זה לא קרה אף פעם.
- **התיקון.** זריקה שהמשחק כיוון לדסקית נענית רק על ידי הדסקית הזאת, והכדור מתעקל רק אליה. זריקה שכוונה לקרדית לא
  נענית על ידי אף דסקית. זריקה בלי מטרה עובדת כמו קודם. החידה, הדסקיות והמקומות שלהן לא השתנו, וגם זריקה מכוונת
  לדסקית קרה עדיין סוגרת את הפתוחות.
- `?discaim2012=old` מחזיר את ההתנהגות הקודמת.
- הדסקיות של פרק 7 הן קוד נפרד, ולא נגעתי בהן.
