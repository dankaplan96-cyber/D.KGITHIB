# CONTQUICK-2412: Continue on a busy or slow PC (24.12.2026)

Registry row 489. On a PC with four loaded processors, Continue on Principal Island showed the loading picture for 6 to 10
seconds and then one frame of 0.47 to 0.68 s in view.

## 1. What is wrong

Two things, one leading to the other.

1. **The world behind the picture went on.** While a load's picture hides everything, `Game.frame` still moved the title's
   world and people and drew it: 54 to 62 % of what the page did in that time (a profile of each run). Every step of an area's
   build also waits for a frame, so the build waited for those drawings too.
2. **The picture has a limit.** On Principal Island it waits for the models of the island's people, 8 s at most (row 461), so that
   a model that never comes does not hold him for ever. With half the time lost, 8 s were not enough: the picture went, the
   models came after it, and 43 to 53 people were built in one frame, in view.

## 2. What changes

`src/game/contquick2412.js`, `src/game/latepeople2412.js`; hooks in `src/main.js`; an optional list for `refreshCast` in
`src/game/story/index.js`. `?contquick2412=old` is the way before; `old-title` and `old-people` take back one step each.

- **Step 1.** While a load's picture, or the benchmark's, hides everything, the frame reads the keys and the clock and leaves the
  world out: nothing is moved, nothing is drawn. Not while the picture fades in or clears, and not in the first three frames
  of play under it. Music and sounds have a clock of their own and go on. The rule asks the picture itself, each frame, whether
  it covers everything, so whatever takes it away brings the drawing back with the next frame.
- **Step 2.** People whose models come late all the same (a slow line, a slow PC) wait in a line and are built one or two a frame, each
  whole and on its place: those in view first, the nearest first; one who comes in sight fades in as anyone the story shows
  does. Whoever a story, a talk or a scene asks for by name is built at once. Under a picture, a scene change's black or an
  area's own build everybody is built at once, as before.

## 3. Checks

RTX 4060 desktop, 24.12. The branch holds row 462 and v250.1 (7dad39864), whose row 472 already took a wait out of the same load.

Chapter 17's save on Principal Island, from the press to the picture's going, each load a fresh browser, new and old in turn:

| | New | `?contquick2412=old` |
|---|---|---|
| A calm PC, six each | 1.55 to 1.68 s, middle 1.58 | 1.57 to 1.60 s and one 2.28, middle 1.58 |
| The page's processor slowed to a quarter, two each | 6.84, 6.87 s | 9.37, 8.44 s |
| Four processors, all four loaded, three each | 3.24, 3.50, 5.08 s | 4.94, 4.87, 4.43 s |
| The same before v250.1 was joined, one each | 2.84 s | 7.85 s (6 to 10 s in five runs of 24.12, 1:39 to 1:57) |

**On a calm, fast PC nothing is gained:** a frame of the title is drawn there while the load would wait anyway. The gain is a slow or busy
PC's. The longest frame seen after the picture, loaded: 170, 43 and 41 ms new; 375, 393 and 43 old.

| Asked | Result |
|---|---|
| `tests/contquick2412.mjs` part 1: the same save, one model 2.5 s late | 78 frames of the title behind the full picture, none drawn, none moved (before, 17 of 17 drawn and moved); the title goes on while the picture fades in; three frames of play under it, as before |
| Part 1: what the title's drawing prepared by the way | 112 programs, 574 textures and 1954 shapes on the card as the picture goes, with it and without; none made after it, either way |
| Part 2: the benchmark's preparation | nothing drawn behind its picture, the title goes on after it |
| Part 3: one of the island's models held back for 12 s | 60 people came, one or two a frame, the longest frame 35 ms; before, 43 of them in one frame, 265 ms. The same 325 people in the end, there or not |
| Where that time goes (a profile of both) | one person 6 ms on average, 19 at most, the same work as before; the boxes the draw list measures at first sight went from 64 ms in one frame to 6 at most, so they need no cure of their own |
| Part 3: one asked for while the line stands; the rest under a scene change's black | built at once, alone; the rest together |
| Part 4: a load that comes to nothing; an island whose layout never comes (row 462: back to the menu); a save that fails as it is read | the title, or the new game, is drawn from the very next frame |
| Part 4: the graphics lost while nothing is drawn | noticed, and the page comes back |
| `tests/loadlimit2312.mjs` part 2, `tests/contpeople2312.mjs` | PASS, PASS |
| The 22 saves, chapters 1 to 19, new and old in turn | no save differs: the same room, place, areas, enemies and people, there or not, nobody of the story elsewhere, nobody left in the line; the picture 1.16 s in the middle, 1.22 before. |
| Frames over 200 ms after the picture, both counts | **others' tests running:** in 6 of the 22 saves new, in 2 old. **Nothing else running**, those eight saves again, new and old in turn, three times each (24 loads each way), the first 10 s of play: none new, one old (335 ms, 52 of them the game's). The difference was what else ran on the PC, not the way of loading |
| The same quiet loads, the rest | A longest frame over 34 ms: one load new (55 ms), seven old. The game's work in the 10 s 3.00 s new, 2.99 old; in the first 2 s 0.78 and 0.76: nothing has moved to after the picture. With others' tests running, the long frames of either way held 4 to 14 ms of the game's own work, the rest waited for the display |

## 4. Not the same line

- **An arrival's card** (a door to an area not built yet): the game already draws nothing under it.
- **A new game:** it starts at once, no picture stands over a build.

## 5. Open

- **The one frame of 995 ms in a function of three lines** (the people's agent, chapter 18's save, a loaded PC). Frames of that kind came again, in the old
  way: 375 ms, of which the game's thread was given 18 ms of a processor. The PC held it; the function it stood in means nothing. With both
  steps on, four loaded runs showed none over 170 ms.
- Not measured: the owner's Acer, graphics built into the processor.
