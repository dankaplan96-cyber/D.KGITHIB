# Tests known to fail for a reason that is not the game's change

The owner, 23.12: most of what the checks report is the checks' own fault, and that is wasted work. So:

1. **A test on this list isn't run before a release** and nobody looks into it, until it is mended. Whoever mends it takes it off here.
2. **A new failure is first run once on the last released version.** The same failure there: a line here, and no more time on it. Only what fails on the new code alone is looked into.
3. **Half an hour at most** on a failure that turns out to be the test's: mend it in that time, or put it here.
4. **One suite, one computer.** What passed on the same code on one machine isn't run again on another.
5. **Before a version:** the guard, and the suites of what changed in it. Not everything there is.
6. **A new test checks what a player meets** (he gets through, sees it, hears it, isn't stuck), not a count, a place in centimetres or a frame that the next change moves anyway.

If a failure listed here is the game's own old fault, it says so and has, or gets, a row in the registry.

| Test | What fails | Whose fault |
|---|---|---|
| camwalls | 36 checks, 35 of them on v249 too | the test's: it depends on how many frames the title draws |
| cast-rounds | 10 | the test's: it doesn't settle an open line first |
| world-consistency | 4 | the test's: outdated lists of people |
| wall512-arrival, occluders (5), controls, solidnpc | old, from before v249 | not sorted yet |
| lazyregions (last check), dinofly206 (H3), voice-161 (2), duball-271, tester-fixes (exitapp), perf613-shadow (2) | old, from before v249 | not sorted yet |
| saveslots (3: the slot picture) in the cloud | no picture taken | the software renderer's: the game drops the picture by design when taking it holds the page over 50 ms (237 there); on a real card it passes (RTX 4060, 24.12: 0.8 ms, on v250 0.9) |
| save-migration run by a queue | connection refused at port 8123 | the way it is run: it starts no server of its own, so one must stand at port 8123 |
| island-people (1: the Platform, Father Umber asks for the clapper) | `ask` false, the same on v249's code; the errand itself goes through (taken, the bell rung, 10 kashes) | looks like the test's: it reads the flag before it closes his lines; not looked into further |
| isles-bar (the high town's clinic by its door from the lane) | the walker is "stuck" before the door, so Sister Ione isn't met; the other 12 pass | old: word for word the same on v250 (619010b87), 23.12; not sorted yet whether the test's or the game's |
| voice-undubbed (2: `?voice302=old`) | no record of the line within 20 s | not sorted; the same on 8b3c28d8b (23.12). What players hear (part 1: silent) passes |
| talkdelay-268 | stops at once: no line of its speaker in the well's pack it names | the test's: it names packs by number, and they were made anew (23.12); no browser is reached |
| dub-170 (0, 0d) | 0: twelve things and guards with idle words but no voice; 0d: it says `c2_bal_sealed1` has no recording; looked at on 23.12: it has one (manifest, pack zeelich-2, 7.5 s), so the test's | 0: the test's list; 0d: the test's. Part 2a says a line of each of about 400 speakers, near half an hour: 25 of them were run on 23.12, and every other part passes |
| inventory-calm (3: the journal leads with the goal; the chapter's notes open first; 844×390 with its journal part) | the page's first block is `inv-now jb-now`, no list of sections; at 844×390 the goal scrolls in its box | the test's: the journal became one list on 11.12 (JOURNAL-613b, tests/journal613b.mjs), these three still ask for the page before it. Read from the code on 23.12, not run on v250. The bag's other 20 pass |
| peoples512 (2 of 3) | names Hedda, Tobin and Safi, who have got bodies of their own since | the test's: an outdated list; the same with and without row 495 (24.12) |
| room-cutaway (1: the picture shows him in every room) | five rooms where a piece hides him on more than 1 % of the floor: baggage 6 spots of 276 (the cage, a shelf unit), otrbar 50 of 1,917 (the stage's curtain, the bottle wall), celtemple 14 of 748 (columns), council 7 of 571 (three seats' backs), sewer 31 of 1,428 (the hut, the colonnade) | the game's, and old: the same pieces stand there on v250 (24.12). His outline shows there. The hut, the curtain and the bottle wall are row 506; the rest is left as it is |
| walkers (2: Kesh, every leg has a route; each walks 40 m) | no route found between any of the nine pairs of stops of Safi, Tamu and Bashir; Safi walks 0 m in 200 s, the other two 191 and 117 m | not sorted: perhaps the game's (Safi stands still); the same on f8fd8ba94 without row 503 (24.12) |
| stairs1712 (1: a planted sole at most 6 cm over the tread) | 6.0 to 6.2 cm on the flight at (-107, 95), one walk up | not sorted; the same on f8fd8ba94 without row 503 (24.12) |
| phys-graze (0: the stall is one box) | two boxes stand there with `?ch17gap=old`; the other 11 pass | looks like the test's: it counts boxes; the same on f8fd8ba94 without row 503 (24.12) |
