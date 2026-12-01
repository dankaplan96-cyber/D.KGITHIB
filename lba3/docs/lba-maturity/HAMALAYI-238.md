# HAMALAYI-238: the Hamalayi lift from the foot (P238) and the asylum's outer walk (P239)

Base `415a26cf` (ccr-c1c2c4b9-dep6ed). Evidence: **automated runtime only** (SwiftShader, headless Chromium); nobody played
these changes. *Source* = read in the code only.

## P238: "the glider left him at the bottom and he could not use the lift up to the monastery"

**Cause (found, reproduced in source; the tests show the fix).** Not P197. Only chapter 6 drove the rope lift
(`story/pass.js` `interactables` returns unless chapter 6 is current; `passline.js` the same). From chapter 7 on nothing
offered it, every load put the platform at the top (`pass.js applyHamalayi`, `snap(true)`), and the glider field
(`travel.js` `hamalayi_glider`, open from chapter 6) and the Dino-Fly's stop are at the cliff's foot, behind the rockslide.
So any arrival at the foot after the climb (chapter 6 once he is up, 7, 8, every later chapter) had no way up: in chapter 7
that blocks the observatory. Chapter 14's Hesk lands at the monastery's gate (`network.js`), which is why it worked there.

**Fix (on by default; no new text, no saved flag).** `src/game/story/hamlift.js`, asked by `story/hamlife.js`: past
chapter 6, and in chapter 6 once he is up (c6_up) whenever chapter 6's own line is not driving it, the lift works by hand,
as LIFTS-69's lifts: at the foot "Call" at the winch (or by the empty pad) brings the platform down; on it "Go Up" rides it
up; on it at the top "Go Down". The prompts are LIFTS-69's (`p_l69_call/up/down`, Hebrew in `text/he/lifts69.js`). The
top stays its resting stop (a load puts it there; the top's ramp opens onto the drop while it is away): off it at the foot
it winds back up, 3 s after he walks off (more than 6 m), 15 s while he stays by it. While it moves with him aboard the game
is in a scene of its own, ended when the platform stops (not only by the ride's callback). A save on the deck loads at the
landing he boarded from (`Game.rideSafe`, `by: 'ham238'`, cleared by the module itself).

**Tests: `tests/hamalayi-238.mjs`** (by keys: the harness's walks, E taps), all PASS:
A chapter 7 (base-10): on the deck at the top, Go Down, off it, it winds back up; Call at the winch, Go Up, on to the gate;
saves on and off the deck. B chapter 7, the glider network's arrival at the field (`isles.go('hamalayi_glider')`), walked
to the winch, called, ridden up, to the gate. C a late chapter (new-13-ham, the network chapter, from Desert Island).
D chapter 6 after the climb (new-09-top), flown back to the field. E chapter 6 before the climb (new-09-lift): the winch
keeps chapter 6's own prompt. Not covered: the Dino-Fly's Hamalayi stop as an arrival (it lands in the foothills too:
same state as B, *Source*).

Note (*Source*, left): the platform's collider has no bottom, so while it is up its footprint at the foot is solid to the
sky (an invisible block 3.0 × 2.6 m where the platform rests); the Call prompt is in front of it.

## P239 (reported by Peto, the new player, not the main tester): "I cannot jump back" — the asylum hostel, not the Hamalayi

**Where.** The photos are FunFrock's asylum, now the Project's hostel (LBA1's room 0, `lba1places.js`): the outer walk
east of the cell block (cells x 61–63, z 29–61) and its south side (z 62), with the foreman's office (the clone statues, the
red rug) at its north end.

**Cause.** In LBA1's layout (`assets/lba1/asylum.json`) the walk's last row (x 63; z 62) is a slab at the walk's height
(cells 3–4 over a hollow, top 5). The camera-side cut (`lba1room.js` `cut`) cuts a column next to the outside to two cells
over its *first* cell, so it cut the slab away: the walk ended in a ledge 1.74 m down, with the columns the cut had left
standing on it (pillars and solid columns, cut to 3) like merlons. A jump rises 1.19 m: from the ledge there was no way back
up but a two-step hop over a stump, which he found by chance. Reproduced with `EDGE=old`: a walk east off the walk took him down to the ledge, and back he stayed on it.

**Fix (on by default; a look change, sheet below).** `lba1room.js` `opts.edgeFloors` [x0, z0, x1, z1, y]: those columns are
cut at the walk's height y. The asylum sets x 63 z 29–61 and z 62 x 48–63 at 5, and the south-west corner's two columns
(46–47, 62) at 7, the strip beside them. The outer parapet (the footing's) now stands along them, drawn 0.87 m as before,
its collider 1.9 m (a run-jump cleared 0.87 m; this applies to every footing parapet). `?asylumedge=old` gives the ledge as
before. Sweep (the same fault anywhere in the room): a node replay of the cut over the whole layout (columns next to the
outside whose cut removed cells a neighbouring walk continues onto) found these 43 columns and two more pits of the same
cause at the upper walk's east end, x 36 (its outer wall cut to its own first cell, 2.6 m under the walk): by the coat stand
(z 4–6, open to the drop) and a one-cell hole at the front door portal's south post (z 15) into a pit (z 16–18) whose only
way out was a fall off the room (a life lost). Both are now cut at 16, a rim two cells over the walk like the cut rims beside
them (the door's back stays closed, as in LBA1). (Cut at the walk's height with the parapet, z 4–6 made two inner corners
with the wall's stumps that held him: stuck-sweep's new notches; so a rim.) The rest of the replay's
hits are walls beside wall tops. Only the asylum uses the cut (bumaze is `noCut`).

**Tests: `tests/asylum-239.mjs`**, all PASS: in by keys from the room's door to the east walk; at 13 places along the edge
(the east walk at seven, between and at the old stumps; the south at three; both corners; the north end under the office):
and the two old pits on the upper walk: walk, Athletic run, Athletic run + jump at the edge, in Classic and in Modern
controls: never below the walk, no fall, back the other way freely (31/31). With `EDGE=old` a walk east off the walk took him
down onto the ledge and back he stayed on it. Pictures: `captures/hamalayi-239/sheet.jpg` (before / after, three places, the
room's play camera).

## Regression (automated runtime, SERVE=1, once each)
`dialogue-check` PASS · `stuck-sweep` ONLY=asylum,hamalayi PASS (trapped 0, new notches 0) · `lifts-69` SHOTS=0 PASS ·
`chapter7` PASS 20/20 · `chapter6` 24/25: the known flaky "ice mites skitter from a 5 m throw" (combat timing, PLACE-3; not
this change) · `room-cutaway` FAIL as before: its "camera sees him" check fails in eight rooms; the asylum's sample (±6 m
round the room's middle, 14 of 348 spots) does not reach the outer walks. These ran before the x 36 pits were added;
`asylum-239` ran after.
