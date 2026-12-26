# MEMVOICE-2312: voices nobody can hear are not unpacked, and the title's tune is let go (23.12.2026)

Registry row 468. Found by counting what one long game on Low keeps in memory (RTX 4060 desktop, 23.12).

## 1. What is wrong

The sounds held unpacked came to 281 MB at the title and 288 to 437 MB in play. An unpacked sound takes 4 bytes a sample and
channel, so a minute of music is 22 MB. Two parts of it do nothing:

- **The Expressive voices, 115 to 255 MB.** Once a second the game unpacks the phrase banks of Twinsen, Zoé, Arthur and
  everyone within 20 m (`voice.js` driveMouth). With English voices, the default, a line without a recording is silent since
  VOICE-302, so no bank is ever played. That holds for a recorded line whose file fails or comes late, too: both ways to a
  bank stand behind `quietUndubbed`.
- **The title's tune, 37 MB.** `game.titleMusic` (`main.js`), the promise the title screen waits on, kept it for the whole
  game. The music's own cache of three tracks had long dropped it.

## 2. What changes

`src/engine/voice.js` and `src/main.js`. `?memvoice=old` is the way before.

- With English voices no bank is unpacked. Their files are still fetched ahead, 6.7 MB for all 35.
- Chosen in play, Expressive voices are unpacked from the next frame on (a bank takes about 0.3 s), and a line waits up to
  2.5 s for its bank, as before. When English voices are chosen again, the banks are let go.
- Once the title is up, only the music's cache holds its tune. Going back to the title loads the page anew, tune included.

## 3. Not changed

- Which lines are heard, in either Voice Style, and how long a line waits for its file.
- The mouth: with a recorded line it moves by the recording's own envelope, never by a bank.
- The music's cache of three tracks (up to four for as long as one loads).
- `?voice302=old`, where an unrecorded line is heard in the Expressive voice: the banks are unpacked as before.

## 4. Checks

`tests/memvoice2312.mjs` in a browser (RTX 4060, 23.12, other programs running): **parts 0 to 5 PASS**.

| | Before (`?memvoice=old`) | Now |
|---|---|---|
| Banks unpacked, a new game after 6 s of play | 15 | 0 |
| All sounds held unpacked | 358 MB | 114 MB |
| A recorded line of Zoé's | heard, mouth 0.9 open | the same |
| The same with its file refused | silent | silent |
| The same with a file that never answers | silent after 2.5 s | silent after 2.6 s |
| A line without a recording | silent | silent |
| Expressive chosen in play, the next line | heard at once | heard after 0.3 s |
| English chosen again | 15 banks stay | none stays |
| The title's tune after other tracks have played | still held | let go |
| Back to the title by Save & Quit | | the tune is there and plays |

Four more starts, five recorded lines each: 16 to 35 ms from the line to its sound, 17 to 30 ms before.

What the player sees or hears is the same, so there is nothing to look at. The gain is memory; no frame got faster in these
runs. Not measured on a PC with 8 GB or on the owner's Acer.

The neighbours, on this branch (8b3c28d8b with row 468, 23.12):

- `music`: PASS. `dub-170`, with a line from 25 of its about 400 speakers: every part in the browser passes, among them a line
  whose file is not there and the change of Voice Style and back.
- `voice-161`: the parts that listen pass; 0 and 2e fail on a list of voices, known from before v249.
- `voice-undubbed` part 2 fails, and fails the same way on 8b3c28d8b without this row.
- `title-music`: PASS. Its part B failed on both at first: on this PC `register-gpu.mjs` put its own browser arguments in place
  of the test's. It now keeps the test's.
- `talkdelay-268` stops before it opens a browser, and `dub-170` parts 0 and 0d read files only: not this row's.

What still fails is in `tests/KNOWN-FAULTS.md`.
