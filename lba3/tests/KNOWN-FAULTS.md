# Tests known to fail for a reason that is not the game's change

The owner, 23.12: most of what the checks report is the checks' own fault, and that is wasted work. So:

1. **A test on this list isn't run before a release** and nobody looks into it, until it is mended. Whoever mends it takes it off here.
2. **A new failure is first run once on the last released version.** The same failure there: a line here, and no more time on it. Only what fails on the new code alone is looked into.
3. **Half an hour at most** on a failure that turns out to be the test's: mend it in that time, or put it here.
4. **One suite, one computer.** What passed on the same code on one machine isn't run again on another.
5. **Before a version:** the guard, and the suites of what changed in it. Not everything there is.
6. **A new test checks what a player meets** (he gets through, sees it, hears it, isn't stuck), not a count, a place in centimetres or a frame that the next change moves anyway.

If a failure listed here is the game's own old fault, it says so and has, or gets, a row in the registry.

**Long frames, when other programs run beside the measurement (24.12).** A lone frame of 100 ms and more counts against the game only when the game's own thread had the processor for it. The clock alone (`performance.now`, a frame's `ms`, a `readPixels` loop) can't tell. On the shared PC (RTX 4060, i5-12400F, two other test browsers) two traced tours met 49 frames of 100 to 751 ms in play, and in none of them had our thread used more than 51 ms of processor time. So:
- read the thread's processor time beside the clock: in a trace, `tdur` beside `dur` on `CrRendererMain`; and note the PC's load at that moment;
- or measure in a quiet window, or with the measuring browser alone set to a higher priority (`os.setPriority` on its own processes only): the same tour then had none over 100 ms;
- a long frame that doesn't come back in a second run isn't a finding yet, unless the trace names its cause (a garbage collection comes anywhere).

| Test | What fails | Whose fault |
|---|---|---|
| camwalls | 36 checks, 35 of them on v249 too | the test's: it depends on how many frames the title draws |
| cast-rounds | 10 | the test's: it doesn't settle an open line first |
| world-consistency | 4 | the test's: outdated lists of people |
| wall512-arrival, occluders (5), controls, solidnpc | old, from before v249 | not sorted yet |
| lazyregions (last check), dinofly206 (H3), voice-161 (2), duball-271, tester-fixes (exitapp), perf613-shadow (2) | old, from before v249 | not sorted yet |
| saveslots (3: the slot picture) in the cloud | no picture taken | the software renderer's: the game drops the picture by design when taking it holds the page over 50 ms (237 there); on a real card it passes (RTX 4060, 24.12: 0.8 ms, on v250 0.9) |
| save-migration run by a queue | connection refused at port 8123 | the way it is run: it starts no server of its own, so one must stand at port 8123 |
| isles-bar (the high town's clinic by its door from the lane) | the walker is "stuck" before the door, so Sister Ione isn't met; the other 12 pass | old: word for word the same on v250 (619010b87), 23.12; not sorted yet whether the test's or the game's |
| voice-undubbed (2: `?voice302=old`) | no record of the line within 20 s | not sorted; the same on 8b3c28d8b (23.12). What players hear (part 1: silent) passes |
| talkdelay-268 | stops at once: no line of its speaker in the well's pack it names | the test's: it names packs by number, and they were made anew (23.12); no browser is reached |
| dub-170 (0, 0d) | 0: twelve things and guards with idle words but no voice; 0d: it says `c2_bal_sealed1` has no recording; looked at on 23.12: it has one (manifest, pack zeelich-2, 7.5 s), so the test's | 0: the test's list; 0d: the test's. Part 2a says a line of each of about 400 speakers, near half an hour: 25 of them were run on 23.12, and every other part passes |
| wave6-mine with parts A and B in one page (the default run) | stops at part B's hotel register: "Cannot read properties of undefined (reading 'x')" | the same on 30e881028 (23.12); `ONLY=B` alone passes 8/8. Run it part by part (`ONLY=A`, `ONLY=B`, ...); not sorted whether the test's or the game's |
| inventory-calm (3: the journal leads with the goal; the chapter's notes open first; 844×390 with its journal part) | the page's first block is `inv-now jb-now`, no list of sections; at 844×390 the goal scrolls in its box | the test's: the journal became one list on 11.12 (JOURNAL-613b, tests/journal613b.mjs), these three still ask for the page before it. Read from the code on 23.12, not run on v250. The bag's other 20 pass |
| peoples512 (2 of 3) | names Hedda, Tobin and Safi, who have got bodies of their own since | the test's: an outdated list; the same with and without row 495 (24.12) |
| room-cutaway (1: the picture shows him in every room) | three rooms where a piece hides him on more than 1 % of the floor: baggage 6 spots of 276 (the cage, a shelf unit), celtemple 14 of 748 (columns; one run of four counted 15, 24.12, which spot it was isn't known), council 7 of 571 (three seats' backs) | the game's, and old: the same pieces stand there on v250 (24.12). His outline shows there; left as it is. (The sewer and the harbour bar were cured by row 506) |
| gar613 (1: the sweep, `tobb@tobb_coil`) | a stop that is newer than the test's list of 7.12 | the test's: an outdated list, noted on 13.12 already |
| opening (1: R5) | Zoé's hand is 3 to 5 cm off the tap's handle in the first 6 frames in which she turns the water off (98.8 s) | the film's, on v237, v246, v250 and the head without part 2 alike: v237 is the oldest version tried. The first film every player sees |
| head-spread (7: `rollo_ask` 2, `m2_mine` 4, `bz_hive` 1) | a head 9, 63 and 17 cm inside what its owner works at; the second miner never gets to his stop | passes on v243, fails on v248 and on 225ff96c1, before row 498; not sorted yet whether the test's or the game's |
| no-air (hands: `pl_trader@baz_gears` 77 and 80 cm, `pl_cafe@cafe_counter` 37 cm) | the gear trader and the cafe's keeper of the new desert market (chapter 5 on) work on air | the game's, from the state `observatory` on; the same on 225ff96c1, before row 498. For a round after row 532 |
| no-air (hands: `pl_pupil@tk_rack` 6 to 6.5 cm; feet: `tobb@tobb_stall`, `tobb@tobb_coil` 11.5 to 12.2 cm) | a hand a little off a rack; Tobb stands down with one sole off the ground | the same on 225ff96c1, before row 498 |
| no-air (`mrbazoo@baz_pack` 10.0 and 5.6 cm, once) | Mr Bazoo's hand off what he packs | seen in one run over all states on 24.12; four shorter runs, with and without row 498's part 2, do not show it |
| `arm-clear` (every part) | 23 look and pose pairs over 3 cm, most 3 to 5; kneelWork deep: weaver 25, ilka_c 19, bunnyKid2 12, lharElder 6 | the game's, and old: the same 23 on v250 (24.12). Kneeling, the skirt's front stands up past the hands; of those four only lharElder kneels in play (chapter 6) |
| `equip2` "home in chapter 2" | Arthur's "I made you something" not yet said when the test looks | the test's: it looks for about 5 s while three other lines are being said, and his call waits for them (`kit2.js` canUse); the same on v250 (24.12) |
| `dub-all` check 3, "every key in a speaking file placed" | 346 keys not placed, all of them goals' directions, titles, notes and buttons | the list's (`silent` in `tools/voices/dub-lines.json`), not the game's: 352 before SPOKEN-2612 (26.12), none new after it; every spoken line has its file (the same check, its other parts) |
