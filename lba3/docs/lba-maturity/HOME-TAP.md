# HOME-TAP: the garden standpipe moved out of the path (the user, 3.12)

**The user (3.12):** there is clutter by Twinsen's house. The tap stands in the middle of it, and might be better somewhere
more sensible.

**Branch:** `local/home-tap`, on `ccr-c1c2c4b9-dep6ed` at 9d12dce30.
**The switch:** on by default. `?hometap=old` puts the standpipe back where it stood.

## What was there
- **The garden standpipe** (`story/hometap.js` YARD; chapter 1's "Try Tap") stood at (-43.9, 74.7).
- **Its neighbours** in the 4.5 m strip between the house's front wall (x -46.9) and the field's fence (x -41.5), the way to
  the door:
  - 0.9 m from it, the street sign "Bug St." (-44.6, 75.0);
  - 1.9 m from it, Zoé's spot in the yard (-42.05, 74.35);
  - the "Lighthouse / Square" signpost.
- **What a player saw:** coming from the square, Twinsen met a sign, a tap with its bucket, Zoé and the fence's corner in
  three metres. The tap's prompt and Zoé's competed: before, walking up from the east gave Zoé's "Talk", not the tap's.

## Now
- **Where it stands:** against the house's front wall by its south corner, beside the door, at (-46.6, 75.45). North of the door are the
  house's heat post (the Project's crystal post) and the garden's fence, so there is no room there. The door's
  yellow pot is to one side and the barrels round the corner to the other.
- **A supply pipe** with a collar runs from the wall into its foot. It is the house's water, beside the house's joint behind
  the barrel.
- **The prompt and the hand:** as before. He comes from the path and faces the wall, and the hand comes down on the handle
  at 1.06 m.
- **Nothing else moved:** the street sign, the signpost and Zoé stay where they were. The path to the door is clear of
  the tap now.
- **The same parts** (a stone foot, the brass riser, the tap, the bucket) plus the short pipe, in the group's same
  materials: no new draw.

## Giving way to the barrel
- **The problem:** the near barrel of chapter 1's puzzle (TUT-MYSTERY: knock it aside with the ball to show the joint)
  stands 1.9 m from the new spot.
- **The rule:** once the tap has been tried (`pr_yard`), its prompt gives way to the barrel's whenever he is about as near
  the barrel (within 0.6 m of the tap's distance). The barrels step is then the barrel's.
- **Before the tap is tried:** it answers as before.
- **`?hometap=old`:** no giving way.

## Checked
- **By input, a new game** (`lba3-bench/hometap/tap.mjs`):
  - out of the door, walked up from the path: the prompt was the tap's ("Try Tap", `h_yard`);
  - E: the hand on the handle, the line, then the flag `pr_yard`.
  - **With `?hometap=old`:** the same walk got Zoé's "Talk" first, which is the clutter the user saw.
- **`tests/tutor-targets.mjs`** (the yard by input, in three routes): 27 PASS and 1 FAIL, the same on this branch and on
  the unchanged head (9d12dce30).
  - **The FAIL is R1.13** ("a shove by hand"). The line that shows there is the lane pipe's ("And here, where the
    Project's pipe goes into the ground…", `prh_lane`), which opens by the pump room's pipe as he passes.
  - **So it is test drift,** not the tap. The checks of the tap's step, the knock from behind the barrels, the ball
    knocking the barrel aside, the joint, the pipe and the reload all PASS.
- **Not run:** the other suites (chapter1, campaign-hands, interact-pick).

## Pictures
`captures/home-tap/before-after.jpg`, before (`?hometap=old`) and after:
- the tap from the path;
- the yard from the play camera, with the prompt.
