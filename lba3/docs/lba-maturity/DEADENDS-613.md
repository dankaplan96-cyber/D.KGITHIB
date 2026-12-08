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

## DOORS-613 (built)

Every row of "Doors that say nothing" now has a prompt and one line, behind `?doors613=old` (as before, exactly).
No story is decided: a line says the thing is shut and, where the game already says why, why. No collider, geometry
or flag was added; old saves are untouched.

How: the builder marks the spot beside the code that draws the door, `quiet613(R, id, x, z, y, { look, r })`
(`src/game/doors613.js`, the list `R.quiet613`; not `R.shutDoors`, which three placement modules seed from).
`story/prologue.js` `baseInteractables` offers each mark as kind `'shut'` with its id unless a live door or exit of
the room stands within 2.2 m (so a door the story opens later takes over by itself); the `'shut'` case says
`w_door_<id>` (`text/world.js`, Hebrew in `text/he/world.js`). `look: true` is a sealed opening: the prompt is
"Inspect" and no lock rattles.

| # | id | Room | Line |
|---|---|---|---|
| D1 | `bl_row` (6: the row less Mags's and Dunn's) | `bl_arches` | Somebody's house. The door is shut. |
| D1 | `bl_terrace` | `bl_arches` | An old house, narrow and tall. Shut. |
| D1 | `bl_plaza` (until the story opens `toCradles`) | `bl_arches` | The house facing the bell. Shut. |
| D1 | `bl_splitter` | `bl_gardens` | The splitter house. Shut. |
| D1 | `bl_hut` (the quay hut's own door; not in the survey) | `ballastra` | A small hut on the quay. Its door is shut. |
| D1 | Tessa's shed while locked, the chalk already read (`story/ballastra.js` `bl_sign613`) | `ballastra` | the existing `bl_sign` chalk again |
| D2 | `st_control`, `st_office` (read live from `W.station`; only where no chapter door stands there) | Citadel | The station's control room. Locked. / The Sunbridge Project's office. Locked. |
| D3 | `e202_bulkhead` (look) | `esmerbase` | A bulkhead in the wall, welded shut all round. |
| D4 | `w_door_c3_core` from `chapter3.js` `canExit` (once a refusal: `main.js` `exitRefused`) | `c3sendell` | The door to the core stays shut. |
| D5 | `tralu_gate` | `tralucave` | A barred gate in the rock. Rusted shut. |
| D6 | `asylum_breach` (look; agrees with `hs_foreman`, `hs_plaque2` and the drawn sign) | `asylum` | Where the Project's diggers broke in. Rubble, a cable, and their sign: 'Survey cut 3. Keep out.' |
| D7 | `otrbar_back` | `otrbar` | The back door. Staff only. |
| D7 | `p68_envoy_door` | `p68_embassy` | The embassy's office. Shut. |
| D8 | a region's shut door passes its `id` | regions | no text added: "Locked." as before until a `w_door_<id>` is written |

Skipped: the upper-storey doors of Ballastra's houses (not reachable); Mags's, Dunn's, Oren's, the pump room's and the
kiln's doors (live). D4 can seldom be seen: the chamber's arrival scene sets `c3_sendell` before a player reaches the
door, and the line is held while the arch is growing shut.

The lines are narration (`g.say('', …)`), exempt from dubbing as the older `w_door_*` lines are
(`tools/voices/dub-lines.json`: the exemption's pattern now takes ids with digits and underscores).

Check: `SERVE=1 node tests/doors613.mjs` (each mark tried from a free spot of floor before it in its room; then the
same spots with `?doors613=old`). Automated runtime only (SwiftShader); nobody has looked at or played these doors.

## "Not clear what to do": the campaign's objectives, chapter by chapter (8.12; code read only)

The story code gives a concrete objective and a gold star at almost every step; the player rarely sees them.
- **The HUD (the main cause, V):** the on-screen panel shows only the headline, for 5 s (`hud.js:71,404-414`), and comes
  back only when the headline changes, not a sub-step; the sub-steps are in the pause menu and the Holomap only. The
  default HUD (`hud: 'lba'`, `main.js:410`) hides the minimap (`css/style.css:296`), so the stars are unseen unless the
  Holomap is opened. A nudge fires once a session after 30-120 s near the spot. **A design decision (HINTS-LESS): the user's.**
- **Headlines that do not say the next action (V), each with a proposed line:**

| # | Chapter, state | Seen | Proposed |
|---|---|---|---|
| O1 | Evacuation, `c8_home` | "Get the town to safety" (five tasks hidden) | "Open the shelters: start by asking Gilbert about the tunnels", then each open step |
| O2 | Zeelich, `zt_v` | "Find Irsa's pump works (ask at the dock)", no star on purpose (`chapter2.js:743`) | "Ask Brel the docker at the bridge where Irsa's pump works are", a star on Brel |
| O3 | Zeelich, `zt_kell`/`zt_hook` | "The water cart is stuck on the cistern lift" (a statement) | "Free the water cart: hook its chain from the lift's upper landing" |
| O4 | Dig, `c4_started` | "Find the professor…", the star on Mother Tarra | "Ask Mother Tarra in Kesh about the sacked professor" |
| O5 | Dig, the lightning step | a two-island errand in sub-steps; the tent "(Citadel, by the ferry)" (`text/spells613.js:28`) against Hougo's "Citadel's north plateau" (`:22`, `wizards.js:2`) | name the next place; make the two agree |
| O6 | Network, `c10_started` | "Set Baldino's relays at the five stations (n/5)" | name the nearest station left |
| O7 | Zeelich, `c2_plan` | "Collect the parts for the override key"; Oku's permission and the plan unmentioned, no star on the mill | "Get the code cylinder (and your plan) from the depot locker, then show Oku the plan" |
| O8 | Ballastra, before `bl_n2` | the bypass needs a blow; the nudge never names Aggressive | "The bypass wheel is rusted solid. Switch to Aggressive and kick it." |
| O9 | Council, `cn_kell` | generic "Find the master plans…"; `cn_obj_door`, `cn_obj_cab` exist in `text/cnline.js:40-41` and are never used (`cnline.js:96` returns null) | return them |
| O10 | Well, `wellSeen` / `pr_lidStuck` | "Climb down the well"; the key, the rope and the kick are sub-steps | "Get the lid key from Mira and a rope from Xil"; "Kick it open: Aggressive mode, then Action by the lid" |
| O11 | Dig, `c4_ilka` | the sandstorm only in a sub-step | "Slip into the research post during a sandstorm for Ilka's notebook" |
| O12 | Pass, the winch | the green rule only after the gauge is read | "Watch the gauge by the winch; crank only when it shows green" |
| O13 | Shell and Core | `chapter3.js` has no `markers()`: no stars; "Find the bore's machinery", "Go deeper" | markers on the room doors; a concrete place in each line |

Also: Steam `c5_vent` "Go back to Kesh" (the star on Tarra, unnamed); Throttle and Council: no star inside the rooms;
Network at 5/5: the line names Baldino, the star is on the joint; each chapter's objective is empty while its opening
talk plays. Side quests with weak direction: the Quiet Channel (`qc_j_tol`, `qc_j_matto`), Missing Deliveries
(`w7m_j_labels`), the Francos' dig (`fr_j_hook`), the keys and clover boxes (no journal). Every chapter ends in an
automatic transition with its own opening lines (traced for six, inferred for Dig, Pass, Observatory, Evacuation, Council).
