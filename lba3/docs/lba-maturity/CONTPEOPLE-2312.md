# CONTPEOPLE-2312: Continue on Principal Island builds its people under the picture (23.12.2026)

Registry row 461. Found while looking at the chapter 17 freeze (row 442 cured that one: no area is built in play any more).

## 1. What is wrong

About a second after the loading picture has gone, one frame of 0.39 to 0.77 s (RTX 4060 desktop, other programs running). In
it 43 residents of Principal Island are built at once; 53 to 58 people in all come in view.

Their models are fetched only for that island, and only by its stories, once he is in play: `story/p68.js` fetchCast (11),
`story/ch17entry.js` fetch (3 of the same), `principal68s3.js` with `principal68s7.js` (14). Other islands' people wear models
fetched at startup and are built with their area, under the picture. Ballastra's have been waited for there since row EXP-2.
That is from reading the code; section 4 has the run that has to confirm it.

## 2. What changes

`src/game/contpeople2312.js`, and lines in `src/main.js` (startContinue, whenDrawn, buildAreas' paint, frame, act).
`?contpeople=old` is the way before.

- A load that puts him in a room of Principal Island fetches the same 22 models under the picture, beside the areas and the
  Ballastra cast. The picture then stays for three drawn frames instead of one: the stories find the models there, and the
  people are built in the first of them. No story file changes.
- **Never for good.** The wait for the models ends after 8 s, whatever they do (on this island the Ballastra cast's too). Then
  he is let in and the people come later, as before. After that the picture waits at most 6 s for its frames, as in row 442.
- **The tab in the background.** The browser paints nothing there, so the load stood still until he came back. Now it goes
  on. The picture waits for his return and its three frames; the time away does not count against the 6 s.
- **Keys.** While a load's picture is up no key, button, click or stick does anything, on every island. Until the save was
  applied they worked the title's menu under it, and in the frames after that Twinsen. One held as the picture goes does
  nothing until it is let go. So the pause menu cannot be opened under it either, and leaving means pausing once it is gone.

## 3. Not changed

- Continue on Ballastra waits for its cast without a limit of its own. One request that never answers can hold the picture
  there for about three minutes (`engine/fetchretry.js`: 20, 40, 60 and 60 s). A limit would let a slow connection in to an
  island without its people, and none of them come until the last model is there. That is a choice for a row of its own.
- Arriving on Principal Island by ship is not a load of a save; whether the same frame falls into the arrival is not measured.
- `?stutter2212=old-loadpic` (no picture at all) keeps the old way.

## 4. Checks

Without a browser, 23.12:

| | |
|---|---|
| The list against what the stories ask for, and who else fetches people | 22 of 22; nobody else (part 0 of the test) |
| Keys, pad, sticks and mouse held over, the 8 s, the background paint: the real `input.js` with a made-up page | 23 of 23 |
| `tests/module-parse.mjs` | PASS, 855 files |

`tests/contpeople2312.mjs` in a browser (RTX 4060, 23.12, other programs running), on the version before the final base and
again on it (ed629a3be, 14:07 to 14:11): **parts 0 to 5 PASS** both times. All 302 people are there as the picture leaves; with `?contpeople=old` 250, the
others after it. With a model that never answers he was in after 8.06 s, and its people came once it did.

The frames after Continue, one run each, the same day and PC (times from a busy computer: who comes when is what they show):

| Save | People who come in after the picture | Longest frame in play |
|---|---|---|
| Principal Island, chapter 17 | none; the 43 are built in one frame of 0.86 s under the picture | 0.18 s, the processor idle |
| Citadel | none | 0.14 s |
| Desert Island | none | 0.53 s, no people in it: see below |
| Zeelich | none | 0.05 s, and 0.13 s as the picture goes |
| The Hamalayi | none | 0.04 s |

So the frame of row 461 is on Principal Island alone. The desert's 0.53 s was the clock standing still inside one person's
step that has no loop in it, on a full computer; it has not been seen twice.

Row 442's table (`STUTTER-2212.md`, Continue from chapter 17 on) against this row, by reading:

- Chapter 17 on the island and chapter 18's morning stand on Principal Island: this row is for them.
- Chapter 17 on Citadel (0.79 s in play), chapter 19 (Citadel's office) and Balances (Ballastra) are not, and are left as
  they were. The 0.79 s on Citadel had no residents in it, and it has not come back: in four later runs of the same save
  the two batches it was first laid to were drawn at no cost, and the longest frame of play was 66 to 91 ms. It was seen once,
  and most likely the computer, busy with other work, stood still. What Citadel does have is one program built under the
  picture, 175 to 217 ms (row 463).

**Press to play on a quiet computer** (23.12, 15:11 to 15:15, chapter 17 on the island, four pairs in turn, Chrome, no errors):

| | With | `?contpeople=old` |
|---|---|---|
| From the press on Continue until the picture leaves | 1027, 998, 935, 993 ms | 506, 491, 499, 503 ms |
| People there as it leaves | 302 of 302 | 250 |
| Longest frame in the 7 s after it | 25 to 29 ms | 263 to 404 ms |

The picture stays 0.49 s longer by the middle of the four; pair by pair 0.52, 0.51, 0.44 and 0.49 s. The limit was 0.5 s: met by the
middle, over by 7 and 21 ms in two pairs. On a slower machine the difference will probably be larger: it is processor work.

Not run yet: the saves of row 442's table past chapter 17 on the island, and Ballastra, on the final base; the desktop app; a slower machine.
