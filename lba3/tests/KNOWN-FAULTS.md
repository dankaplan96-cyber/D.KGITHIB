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
| wall512-arrival, ownerplay1212 (4), occluders (5), controls, solidnpc | old, from before v249 | not sorted yet |
| lazyregions (last check), dinofly206 (H3), voice-161 (2), duball-271, tester-fixes (exitapp), perf613-shadow (2) | old, from before v249 | not sorted yet |
| any suite with `REFUSE=<file>` under fixed stepping | says `fetchretry.js` is missing | the harness's: Chrome names the script that asked, not the refused file (`tests/lib/boot.mjs`); the mend comes with the local agents' next row |
| saveslots (3: the slot picture) in the cloud | no picture taken | the software renderer's: the game drops the picture by design when taking it holds the page over 50 ms (237 there); to be judged on a real card |
| save-migration run by a queue | connection refused at port 8123 | the way it is run: it starts no server of its own, so one must stand at port 8123 |
| island-people (1: the Platform, Father Umber asks for the clapper) | `ask` false, the same on v249's code; the errand itself goes through (taken, the bell rung, 10 kashes) | looks like the test's: it reads the flag before it closes his lines; not looked into further |
| isles-bar (the high town's clinic by its door from the lane) | the walker is "stuck" before the door, so Sister Ione isn't met; the other 12 pass | old: word for word the same on v250 (619010b87), 23.12; not sorted yet whether the test's or the game's |
