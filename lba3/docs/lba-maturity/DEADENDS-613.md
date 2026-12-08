# DEADENDS-613: places that read as unfinished, doors to nothing, caves without a reason

The user, 8.12: "go through the whole game: places that look unfinished, where the player has nowhere to go, is stuck,
walks into a wall, does not know what to do; every cave has a meaning, a fight, a reason to go; no doors that lead to
nothing; a secret can be closed later in the game." Then: "approved, at your discretion; pass it to the cloud to decide
who does what."

**Evidence: two read-only code surveys (8.12). Nothing was run in the game yet.** "V" = read in code, "I" = inferred.
Still owed: the runtime pass (stuck-sweep over every area, every door tried, room-by-room emptiness).

## What is sound
- No exit names a room that does not exist; every registered room (`regions.js` groupDefs 127-182) has a way in; every
  flag that opens a locked thing is set somewhere (V).
- 18 of 22 underground places have a reason and closed threads: the well, the pump room, the shaft and the deep, the
  Temple of Bù, the condenser hall, Ballastra's three rooms (required, with a fight or a puzzle); Twinsen's cellar, the
  old sewers, FunFrock's passage, the spiked maze, the Wannie mine (the Blow, a strongbox), the bricked arch, the dog's
  cellar hatch (optional, with a reward).

## Doors that say nothing (a line each would close them)
| # | Where | What | Evidence |
|---|---|---|---|
| D1 | Ballastra: Arch District, gardens, harbour | ~15-20 drawn house doors with no prompt or line (count I) | `ballastra/arches.js:320-321,436-456`, `gardens.js:339,583`; no shutDoors list |
| D2 | Citadel station | control-room and project-office doors silent outside their chapters | `island.js:2436`; not in `W.houses`/`W.shutDoors` |
| D3 | Esmer base | the welded bulkhead: no read, "(where it leads: open)" | `esmer202.js:388-391` |
| D4 | The core | Sendell's door refuses with no line while `c3_sendell` is unset | `chapter3.js:121-123` |
| D5 | Tralu's cave | the barred, rusted gate on the terrace: no prompt, no flag | `tralucave.js:214-221` |
| D6 | The asylum | the dig breach: a drawn hole, `R.wayIn.breach` never read (dialogue explains it) | `lba1places.js:891-922` |
| D7 | Otringal bar back door, the embassy's office door | no line found (I) | `otrbar.js:154`, `principal68s2.js:326` |
| D8 | Region shut doors | can only say the generic "Locked." | `story/prologue.js:521` |

## Built but leading nowhere (content decisions)
| # | Where | What | Evidence | Recommendation |
|---|---|---|---|---|
| C1 | Desert, the Hacienda yard | a sealed iron door into the Esmer base: "shut, drawn only, unexplained" | `esmer202.js:18-19,243-249` | make it the base's second way out, unbolted from inside |
| C2 | Celebration, the Temple of the Dark Monk | four prophecy murals and a lectern exported as reading spots, never imported; the "sealed door" open and dark with four empty fragment sockets, no line or flag | `celtemple.js:11-13,154-166,170` | wire the reads; four fragments found in places that exist, the door's secret closed late in the game |
| C3 | Desert, the Esmer base (4 rooms) | four reads only; the console's unreadable word and the fresh chalk drawing pay off nowhere | `esmer202.js`, `text/esmer202.js:12-16` | one console puzzle and a small reward; the word read by someone later |
| C4 | Principal Island | FunFrock's HQ gate never opens; Tull and Brannoc both point at its key | `story/p68.js:16`, `text/principal68.js:35,39` | a late key and a small room, or change the two lines |
| C5 | Citadel, `kc_tunnel` | the SHELTER door "left for chapter 8", never opens (a line explains it after the evacuation) | `keysclover.js:16,347` | leave, or open from the shelter side in chapter 8 |
| C6 | Zeelich | six new buildings with no door, each with a paved forecourt to its wall | `zeelich29.js:14,17` | shut doors with a sign each, or cut the forecourts |
| C7 | Otringal | two furnished rooms whose doors stand across cloud gaps | `story/ihomes.js:19-23` | a plank or a skiff, or leave as a look |
| C8 | Citadel | the water office says "Closed for now." in most chapters | `w_door_water` | a line per period |
| C9 | The council | the TUNNELS cabinet: "FunFrock's old tunnels on every island"; only Citadel's can be visited (I) | `text/ch9.js:55` | reword, or tie to C4/C5 |

## Not knowing what to do
- The HUD shows only the goal's headline; the sub-steps are in the pause menu, the holomap and the journal (`hud.js:404-411`).
  A player who never pauses sees the headline only. Not audited flag by flag.
- The epilogue's objective after the dinner is the generic `ep_obj_free`.

## Housekeeping
`main.js:3922` → `exitRoom(doorStep(null))` would throw if `exitTo` returned null (no trigger found); `network.js:245`
`lightBusy` is never assigned; `w_door_plateau` and `w_door_stone` can no longer show; `docs/lba-maturity/door-map.md` is stale.

## The runtime pass, part 1: stuck and wedged (8.12; automated runtime only, SwiftShader)

`SERVE=1 KITS=1 TAG=all613 node tests/stuck-sweep.mjs` (every area and room, each built with its kits; report
`captures/stuck-sweep/all613.json`): **167 areas, 0 trapped pockets** (nowhere a player walks, drops or jumps into and
cannot leave), 285 corners and gaps listed, **14 judged wedges not on the known list** (the test FAILS on them), and the
known list itself holds 155 entries all marked "open: measured, not yet fixed".

The 14 new (a gap narrower than him with floor beyond, or a corner under 60° that a 30° turn does not free him from):
c3gallery (2005, -0.3); condA (3697.94, 4.93), (3702.1, 4.6), (3692.75, 3.34); butemple (3840.9, -5.56); wtent (5401.61,
-4.6); asylum (6974.67, -1.72), (6975.43, 21.02), (6976.36, 21.03), (6983.92, 20.26), (7027.35, -1.7); sewer (5786.44,
7.26), (5812.99, -9.1), (5813.93, -11.07). Besides them the spiked maze (`bumaze`) alone has about 18 known through-gaps
between its wall ends, and NATURE-142's agent baselined three more as known: desert (3381.38, -76.54), (3451.52,
-122.21), hamalayi (4287.2, -22.91).

Not yet done: every door tried in the game; rooms with nothing in them; the wedges fixed.
