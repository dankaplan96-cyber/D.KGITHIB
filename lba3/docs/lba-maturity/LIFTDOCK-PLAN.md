# The Lift Dock (registry row 469): plan, paused

23.12.2026, cloud, branch `cloud/liftdock-2312` (on `1d864c9c3`). Paused by the coordinator for something more urgent.
**No game code is changed.** The original was read. Our own island has not been walked or looked at yet: what is said about
it below comes from the island's plan (computed in Node) and the code. When finished, the results go into `ISLES-1912.md` as
for the other islands, and this file can go.

All places are island-local metres (x, z); world = (4210, 1800) + local.

## Measured: the original's door

Read from lba2remake.net as Under Celebration's was (`ISLES-1912.md`), scene 120, the island's only outdoor scene in its
list. x = r.z x 1.3697 + 27.39, z = 83.04 - r.x x 1.3697 (the zone's middle plus the scene's node), fitted on the lift tower,
object 0 (-3.83, 3.33). Numbers only; nothing of it is in the repo.

| zone | (x, z) | height | what it is |
|---|---|---|---|
| to scene 98 (the Platform) | (-3.86, 6.10), 6.0 m wide, 0.9 m deep | 6.74 m, the upper deck | the way into the lift, across the front of its tower |

It is the only TELEPORT zone of the scene. So the "missing door" S98 of the 19.12 audit is the lift itself. Ours is there:
the lift's front spot (`R.lift.front`) is (-3.83, 6.13) by the code, 0.04 m from it.

## Decided from that

- **No SHUT door for S98.** The audit planned one at (-3.9, 6.1). It would stand across the working lift
  (`story/liftbelow.js`). This departs from the approved list, so it goes in the final report to the owner.
- The lift, its lever (-1.38, 4.83), the pad (-17.40, 14.60) and the arrival (-10.81, 11.02) stay.

## Open: the second airship

The audit's approved plan adds "the second airship east of the dock (reuse the hull)". The original's object list holds
**one** ship there: body 31 at (20.24, 3.93), 8.5 x 14.6 m, 8.9 m high, the one we draw as our barge. Its other object there
(body 35) is a flat pad under it. It may be one object that looks like two hulls. Look at a render of the original first.
Add nothing unless there really are two.

## The giver (the owner: yes)

By the plan it is at (-3.90, 11.10) on the main deck, at the deck's own height (5.48 m), 1.4 m from the lift operator's
anchor (-4.9, 12.1), on ground the planner counts as reachable from the pad. That looks as decided already. Still to check
in the game: his real standing place within 2 m of it, and the walk there by keys.

## To check in the game (suspicions from the plan, none seen yet)

1. The jar at (2.35, 7.6), 1.34 m wide, by the head of the east stair (7.0, 7.3) -> (3.2, 7.3): it may block the way up.
2. The small crate at the head of the west stair (-6.2, 11.4) -> (-6.2, 8.1): WEDGE-612 moves it to (-7.1, 6.5); see that
   the head is clear.
3. The crate (8.2, 10.4) on the 4 m wide link between the south-east and east decks: the room left beside it.
4. The gangway (13.2 to 15.9, 3.96): where it ends before the ship, and whether that end is railed.
5. Every deck edge and both stairs' sides: the rails (`zislands.js` draws them where the next deck differs by more than
   0.6 m); push against each by keys.
6. Goods on the main deck ((-3.4, 13.1), (-0.4, 13.6), (-2.4, 16.1), (-6.4, 14.1)) and the crates stacked by the lift's
   east leg: things through things, and the way from the pad to the stair.
7. The crane's jib and load over the east deck, and the crane driver's stop.

## Next, in this order

1. Run the two waiting scripts (below): pictures of ours, and the original's ship.
2. The walk by keys, pad to each deck, stair, lever and person; list what is really wrong. If little is, change little.
3. Mend behind `NEW1912` in `isles1912/liftdock.js` (`?isles1912=old`, `?isles1912liftdock=old`), moving pieces after the
   deal by `S.settle1912`, as Under Celebration does. The original's own objects are moved in `zislands.js` (W612B, C613),
   which the Platform's branch edits too: keep that hunk small.
4. Pictures before and after, 4 to 6, 2x, into the scratchpad's `liftdock-pics/`.
5. `tests/isles1912liftdock.mjs`, then only the suites of what changed: likely `wave6-mine` (the ride, also with the
   switch off), `zislands`, `island-people`, `isles1912i0` with `I0CHANGED=liftdock`, `world167z`, `module-parse`,
   `dialogue-check`.
6. `ISLES-1912.md`, registry row 469, the report. Not merged before the owner has seen the pictures.

## Working files (this session's scratchpad, `ld/`; not in the repo)

`orig.mjs` (the original's zones, done), `plan.mjs` with `hook.mjs` and `map.py` (our plan as a list and a map, done),
`look.mjs` with `lib.mjs` (pictures of ours, not run), `os.json` (cameras for the original's render, not run), `lk.sh` (the
browser lock per run). If the scratchpad is gone, the numbers above are enough to go on.

No test has been run on this branch, and no pictures have been taken.
