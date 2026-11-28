# PUZZLES-182: four puzzles a pilot tester could not solve

Branch `puzzles182`, base `6da7e243` (P182 assignment). A pilot tester played about four hours (chapters 1-5) and got
stuck on four things. Each puzzle is kept as it is. The fix is hints in LBA2's way: the world and the characters say
what to try. There is no tutorial pop-up. One real bug was found and fixed (the boat race, below).

All new text is in one new file, `src/game/text/puzzles182.js` (keys `p182_*`), with its Hebrew in
`src/game/text/he/puzzles182.js`. `he-text.js` was regenerated with `node tools/he-bundle.mjs`. No existing chapter 1-4
dialogue line was changed. The only existing line that changed is an item description; see "For the coordinator".

## 1. The cellar's "wooden secret": the boarded coal chute

**Intended solution.** Put on the Wannie glove and punch the boards. The glove lies in the old Wannie mine on Under
Celebration (by shuttle, from chapter 4), and you need a lit lantern to see it. Behind the boards: a purse of kashes.

**Hints before this change.**
- Looking (E) at the boards: "A punch might do it. A big one."
- A bare-fist punch only gave the toast "Thud. The boards don't care."
- The journal said: "It needs a heavy punch."
- The glove's description says it breaks old boards, but you only see that once you own the glove.

**Why it was missed.**
- Nothing in the cellar connects "a big punch" with a glove, or says where a glove could be.
- After the thud the player is left with nothing.
- The glove picked up in the mine came with no usage line. Only Gant's gift of the glove (in a later chapter) said how
  to put it on. So a player who owned the glove and punched with bare fists still got only "Thud".

**Changes** (`story/arsenal.js`):
- After the first bare-fist thud, Twinsen says: "Ow. My knuckles lose that one. The Wannie miners had gloves made for
  punching rock. One of those would do it." The line comes a moment after the punch, back in play.
  - "made for punching rock" is the same wording the mine's pickup line and the glove's description use, so the clue
    links up when the player finds the mine.
- The journal changes to "fists won't do. A Wannie miner's glove, made for punching rock, would". Once he owns the glove
  it reads "put the Wannie glove on and punch it".
- In the mine, the glove's line now comes first, then the found box, then the usage toast with the keys (the same
  toast Gant's gift shows).
- With the glove owned but not worn, a bare-fist punch says "Not with bare knuckles. That's what my Wannie glove is
  for." It also shows the same usage toast.

**Bug:** none, beyond the missing usage toast. New saved flag: `a_boardsFist`.

## 2. Arthur's boat race (the garden pond; the wind flags are at the harbour)

**Intended solution.**
1. Watch the first race.
2. Look at Lulu's boat on the pond rim. It has a lead keel weight.
3. Fit a keel weight to Arthur's boat (E on his boat).
4. Read the harbour pennants: the wind blows from the side across the pond.
5. Set the sail **half out** and race again.

**Hints before this change.**
- After the first race: "Yours leans over in every gust... Hers stays upright".
- Looking at Lulu's boat after that race shows the keel.
- Choosing "Fit a keel weight" too early: "I should look at hers".
- The flags line, and a reminder about them if a sail was set before they were read.
- One line after each losing setting: tight goes round in circles, all out flaps.

**Bug (fixed).** With the keel fitted and the sail never set, the race used the "no keel" result. The boat heeled over
on screen and Twinsen said "Still tipping. Lulu's has something under it that his hasn't." But the keel was already on,
and the keel option had gone from the menu. This tells the player the right fix is wrong. It is the likely point where
the tester gave up.

**Why it was missed.**
- The bug above.
- Nothing said to look at Lulu's boat again *after* the first race. A look before the race shows nothing.
- The step from the wind to the sail setting was never said plainly.
- (The tester thought the race was at the harbour. In fact only the flags are there.)

**Changes** (`story/wave4.js`):
- **The bug.** With the keel on and no sail set, the race has a new result: the boat stays upright, turns slowly and
  loses. Arthur: "It's not tipping! But it still won't go straight!" Twinsen: "The weight works. Now the sail. It's
  still set the way Arthur left it."
  - The result is worked out from the existing flags. No new `w4b_sail` value is stored.
- After the first race, Twinsen adds: "Her boat's up on the rim now. I want a closer look at what's under it."
- After a loss with the keel on:
  - if the flags are unread: the existing flags reminder;
  - from the second such loss: "Pulled in tight, it turns. Let all the way out, it flaps. Somewhere in between, then."
- New saved counter: `w4b_kLoss`. It is checked the same way as `w4b_tries`.

**Not changed.** The test logs who gets the E prompt when Twinsen faces Lulu's boat from the rim. Lulu stands about
0.7 m from her boat. Whether the box needs to grow depends on that probe; see Test results.

## 3. Tali's ball game, the third game (Desert Island, behind the School of Magic)

**Intended solution.** Ring the bell **off Tali's blackboard**. Stand on the west side of the court, by the slope, with
the bell between you and the board. Throw just beside the bell at the board's flat side, so the ball bounces back onto
the bell.
- Her own way also counts first: from her ring, off the white wall, through the thin gap past the board's end.
- The prize (Rector Hougo's singing crystal) still needs the shot off the board.

**Hints before this change.**
- When the game is set up: "From my ring there's only one way. It took me a week."
- After 3 misses, and again after 6: the same line, "off the wall, just past the end of the board. It's thin."
- Only after her way succeeds does Twinsen ask "Could it come off your board?". From then on, after 3 and after 6
  misses, the same line: "stand where it faces the bell. Over by the slope."

**Why it was missed.**
- Her way is a narrow window (about 3.5-4.5° with the keyboard).
- The second hint repeated the first, so there was no plainer help.
- Nothing ever suggested the board can be used as a wall until her way was done. A player who could not hit the thin
  gap could never reach the board idea.

**Changes** (`story/offwall.js`):
- The hints are now spoken lines, and they can have more than one speaker.
- Game 3, second hint (after 6 misses): Tali says "Past the end of the board, off the wall. Joss gave up after a day."
  Then Twinsen thinks: "That gap is thinner than a kash. But her board stops a ball just as well as the wall does."
  - The surprise still feels like the player's own idea.
  - Talking to Tali while stuck repeats both lines.
- After her way, second hint: "Over by the slope, with the bell between you and my board. Aim just beside the bell, at
  the board."

**Bug:** none. Flags are unchanged (`dx_ow_hint` is still 0-2).

## 4. "The purple secrets in high places" and the tool bought on Zeelich

**Which puzzle this is (worked out from the code, not confirmed by the tester).** The "purple secrets" are taken to be
Baldino's three **lilac tins** on rock stacks one storey high:
- under the Whispering Cliffs on Citadel (there from chapter 1);
- by the School of Magic (chapter 4);
- under Lhar's falls (chapter 6).

The tool is the **Esmer line**, bought at Nara's case on Zeelich. Its reel is the same lilac colour as the tins. The
lilac mooring arches in `depth.js` are cloud crossings, not high places. The singing crystals are cyan. The test saves
a play-camera picture of the Citadel stack at `captures/p182/tin-citadel.jpg` so the tester can confirm.

**Intended solution.** The tins are for Baldino's **hop-pack**. You get it in chapter 10, from the peg by his workshop
door. In Athletic mode, jump and hold the jump key to rise one storey onto the rock, then take the tin (E). Before
chapter 10 they cannot be reached, by design. The Esmer line is for **cord rings**. Its first lesson is the old cloud
canal at the edge of Zeelich's island, near Nara's case.

**Hints before this change.**
- The tin from below: "Too high for a jump." With the pack: "a job for the hop-pack."
- The line, when bought: the toast "choose it on the weapon wheel or in the inventory; attack: cast it at a cord ring".
- Nara's tip about the cloud canal waited until the *next* visit to her case, and never came if she was away.
- The line's description began "An Esmer rope-maker's sticky cord...". How to use it was behind "More". It also says
  "a loose thing comes to you", so casting at a tin seemed reasonable.

**Why it was missed.**
- In chapters 1-5 the tins cannot be reached at all, and nothing said it was a "not yet".
- The lilac line looks like the answer. Cast at a tin, the cord just drooped with no message.
- The lesson location (the canal) was not given when the line was bought.

**Changes:**
- Tin from below, without the pack (`story/wave5.js`): "A lilac tin on top of the rock, in Baldino's colour. Too high to
  jump, and nothing up there for a line to hold. Baldino might know how it got up there."
- Baldino, after a tin has been seen and before the pack: "My lilac tins? Bits of my first flying prototype. Leave them
  up there till the new one's ready: then you can fetch them yourself." He says it once.
- The line cast at a tin (`wave5.js` and `kit2b.js`): the cord reaches it and slips off. The toast says "The cord slips
  off: the tin is wired down. Someone has to go up there." Nothing moves. The hop-pack stays the only way up.
- Line purchase (`kit2b.js`): right after the found box and the usage toast, Nara says the cloud-canal tip if she is by
  her case. Otherwise Twinsen reads her card by the jar. It is said once, using the existing `e2b_tip` flag.
- The line's description now begins with how to use it: "Use it here (or pick it on the weapon wheel) to take it in
  hand, then attack to cast it at a cord ring."
- Baldino's test step sign, read before the pack, adds: "No ladder, no handholds. Whatever Baldino is testing, it isn't
  my climbing."

New saved flags: `w5t_seen`, `w5t_balEarly`.

**Option for the coordinator, not done.** The line could also pull the tins down, since a tin is "a loose thing". That
would add a second way past a gate designed for the hop-pack. It would also raise the question of whether it should
work on Baldino's test step, the pack's own first lesson. I kept the tins hop-pack only.

## For the coordinator
- **Existing line edited:** `itd_line` (EN `text/kit2b.js`, HE `text/he/kit2b.js`): it now starts with how to use it,
  and the "14 m" figure is gone. No chapter 1-4 dialogue was touched.
- **Shared files touched:** `src/game/he-text.js` (generated; regenerate after merging with `dialogue181`). There were
  no edits to `main.js`, `depth.js`, `tools.js` or `inventory.js`.
- **Test edited:** `tests/equip2b.mjs`: the check for Nara's tip now accepts it at the purchase. It was not run, as
  instructed.
- **Save compatibility:** only new flags (`a_boardsFist`, `w4b_kLoss`, `w5t_seen`, `w5t_balEarly`). An old save has none
  of them, and every hint then appears as it would for a new player.

## Test results
See the end of this file (filled in after the single run).
