# MUSICKEEP-2412: the same music, unpacked once (24.12.2026)

Registry row 497. Asked by the coordinator after row 489's ten longest frames: the first cause there was a piece of music being unpacked.

## 1. What is wrong

A piece is a file of 1 to 2.5 MB and 34 to 69 MB once unpacked. The browser unpacks it beside the game, but hands the samples over on
the page's own thread: 13 to 22 ms on this PC, at whatever moment it is ready. The player kept three pieces. Four seconds into any piece it
unpacked the next one of the place's list and the fight's: with the piece itself that is all three. So the piece of the place he
came from was always thrown out, and each crossing between Citadel's town and the open island unpacked everything again.

## 2. What changes

`src/engine/music.js`; `?musickeep=old` is the way before.

- A list's next piece is only fetched ahead (the file). It is unpacked 15 s before it is due: before the end of the one that plays
  indoors, before the end of the silence outdoors, and in a fight or a scene that lasts longer than a piece is resumed (150 s).
- The place that frees keeps the piece of the place he came from, for as long as going back would resume it (150 s, as before).
- What nobody can come back to is let go within a second, the title's tune as soon as a game has begun; room is made before a piece is
  unpacked, not after.
- The fight's music, and what follows a place with a single piece, are unpacked ahead as before. A piece the opening or the ending
  asks for is kept until it has played.
- A piece that is not there yet never leaves a silence: at a crossing the old one plays on until it comes (as before), and indoors a
  loop at its end goes round on until the next one is there.

Nothing else about the music has changed: which piece plays, the bar lines, the fades, the silences outdoors.

In the same row, `src/main.js`: the size of the script memory (`performance.memory`) is read once a second and at a frame over 33.4 ms, not
twice a frame. It feeds one note, "GC −… MB" beside a long frame in the benchmark's list. Asked for more often than every 50 ms
the browser gives the last answer; a new one took up to 116 ms on a busy PC. The note now misses a small collection when as much was
made anew since the last reading; the stutter recorder finds collections in its own way and is not touched.

## 3. Numbers

RTX 4060 PC, other tests running beside it. "Held" is what is unpacked at one time, the pieces that sound included.

| Measure | Before | Now |
|---|---|---|
| Three laps of Citadel at a run, 97 s, on **Low**: pieces unpacked | 16 (821 MB) | 1 (39 MB) |
| The same, held at most / on average | 176 / 143 MB | 115 / 113 MB |
| The page's own thread for each piece unpacked | 13 to 22 ms | the same, but once |
| Between the town's music and the open island's: pieces unpacked | 8 in 4 crossings | 1 in 10 crossings |
| The same, held at most / on average | 176 / 154 MB | 113 / 113 MB |
| A fight's music after the first threat, right after a crossing | 1.15 s | 1.15 s |
| Indoors: a loop's end to the next piece | 0.08 s | 0.08 s, unpacked 21 s before |
| Indoors: a piece with an ending to the next one | -0.16 s | -0.16 s, unpacked 15 s before |
| Outdoors: the end of the silence to the next piece | 0.03 s | 0.03 s, unpacked 14 s before |
| A piece held back 5 s at a crossing | | the old one at full loudness until it came |
| A piece held back 22 s at a loop's end indoors | | the loop went on 8.4 s longer, then the change as always |

**On Low** the music's memory is the same as on every preset (the player knows no presets): on the laps 176 MB at most before, 115 now;
139 at most while one piece of a list follows another (the test's parts 3 and 4).

Unpacking took 0.13 to 0.29 s with four processors loaded and nothing else running, 0.12 to 0.49 s on the walks with others' tests
beside them, and 0.75 s at the longest ever seen. It is started at least 14 s before it is needed.

With nothing else running, no frame of a lap on Low was over 25 ms the old way either: on this PC one unpacking fits into a frame. On a
PC half as fast it takes 26 to 44 ms and does not.

`tests/musickeep2412.mjs`: part 1 the crossings and a fight right after them, 2 a fight longer than a piece is resumed, 3 two pieces
to their ends indoors, 4 one outdoors, 5 a piece that is late, 6 how often the size of the script memory is read. Not a listening test.
PASS beside it: music, music-places, title-music, memvoice2312 part 5 (the title's tune is let go in play). audio fails its slider check
with the change and without it.
