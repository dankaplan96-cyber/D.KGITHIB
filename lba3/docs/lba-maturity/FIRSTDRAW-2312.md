# FIRSTDRAW-2312: Continue does not wait for programs built on the spot (23.12.2026)

Registry row 463. Found while looking for what the loading picture of Continue stands for (rows 442 and 461).

## 1. What is wrong

A graphics program that nobody asked for ahead is built by the frame that first draws with it, and the game stands still for
that long. Under Continue's loading picture that happened to:

- **Citadel: one program, 174 to 214 ms.** Citadel's merged pieces are made after the start's programs are asked for. One of
  them has a material that nothing else wears and that the title's view does not show.
- **Principal Island: four, about 80 ms each, 317 to 598 ms in all.** Its butterflies, hens, buoys and smoke are made in the
  island's first frame of play (`principal68s4.js`, `s5`, `s6`), after its programs.

## 2. What changes

`src/engine/firstdraw2312.js`, with a line or two in `src/engine/warmup.js` and `src/main.js`. `?firstdraw2312=old` is the way
before.

- After Citadel's merged pieces have been made at the start, the programs still missing are asked for: four, made beside the
  game while the start goes on.
- As Principal Island is built, one hidden triangle of each of its four late kinds joins the stand-ins that every preparation
  already covers (`warmup.js`). They are never drawn. No story file changes.

## 3. Not changed

- Nothing in play. No program was built in view in 104 arrivals that were looked at (23.12), so this shortens the loading only.
- The islands' other kinds, and the first drawing itself: the draw behind the picture stays as it was.

## 4. Checks

`tests/firstdraw2312.mjs` in a browser (RTX 4060, 23.12, other programs running): **parts 1 to 3 PASS**. Four pairs more, in turn:

| | Now | `?firstdraw2312=old` |
|---|---|---|
| Citadel: programs built under the picture | 0 | 1 (174 to 214 ms) |
| Citadel: from the press on Continue until the picture is gone | 241, 253, 266, 317 ms | 422, 471, 413, 572 ms |
| Principal Island: programs built under the picture | 0 | 4 (317 to 598 ms) |
| Principal Island: from the press until the picture is gone | 2074, 1854, 2432, 1747 ms | 1997, 3459, 1910, 2719 ms |
| Until the title, in Citadel's four | 8.8 to 11.5 s | 8.9 to 10.9 s |

So Citadel's Continue is 0.15 to 0.26 s shorter in every pair. On Principal Island the programs are gone, but the loads varied by
more than a second with the other programs running: the middle is 0.4 s shorter, and two single loads before were as short.
The start takes as long as before, as far as these runs can tell.

The test's first run counted a material worn for the first time as "built on the spot" even when its program was ready. That
was the test's fault (0 to 4 ms each) and is mended; the programs themselves were already gone in that run.

On the RTX 4060 only. A slower processor should save more, for these programs are its work; that has not been measured.
