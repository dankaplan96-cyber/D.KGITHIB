# Twinsun audit (WORLD-POLISH stage 3, TWINSUN-CHAPTERS.he.md)

Base: `local/world-polish-c3` from `a5f89555b`. Local agent A, 12.12.2026.
All evidence is automated runtime only (local Chrome, SwiftShader); not played.
The pictures are not committed: they are in-game pictures past chapter 2. They are on the local machine, in `lba3-bench/polish-c3/`.

Marks:
- **works:** checked in the game, nothing found.
- **partial:** works, but something in the brief's check is missing.
- **not verified:** no check was made yet.
- **not applicable:** the item does not apply.

## A. Citadel

### Doors and passages (`tests/door-sweep.mjs`, chapters 1, 2, 8, 10, 14, 16, 17)
- **Doors:** 19 outdoor doors, 4/4 PASS. For each door:
  - Walking in from straight ahead and from 0.3 m to the side gets in.
  - Inside, he lands on the floor clear of the exits.
  - Outside, he lands on the ground, clear of door triggers, facing away from the door.
  - Standing still 2.5 s takes him nowhere.
- **Passages between rooms:** house↔cellar, tavern↔tavcellar and sewer→wtent all pass.
- **Doors offered per chapter** (`polish-c3/map.json`):
  - always: house, wtent, asylum (two doors), tavern, bazoo, ticket, pharmacy, nbrhouse, nellhouse, baggage, cschool, tralucave, terminal (two doors; the gate is one-way, by design);
  - office: from chapter 2 on, and not in chapter 16 (`core`);
  - control: from chapter 8 on, and not in 16;
  - pumproom: from chapter 8 on;
  - lighttop: chapters 14 and 17.
- **Exit landings are per chapter.** `docs/lba-maturity/door-map.md` lists (−40.2, −5.6) as the landing for the exits office, projoffice, control, workshop, lighttop and valves. That is only the default point. Each chapter places them itself (`Story.exitTo`: chapter1.js, network.js, epilogue.js). In the chapters swept, the landing was outside the right door.

### Rooms (`tests/rooms140-shots.mjs`, the rooms seen from their own camera, chapter 5's state)
| Area and keys | What the brief asks | Mark | Evidence and notes |
|---|---|---|---|
| House, cellar, yard: house, cellar, df_citadel | From the family room an understandable way to the yard; the lighthouse's light or silhouette seen from the yard | partial | The house, the cellar and both directions pass. The cellar is a reachable workroom: stairs, a lamp, a dummy, armchairs. The lighthouse from the yard: no shot from the yard yet. The tap after returning from the cellar (`pr_tap`): not verified. |
| Neighbourhood: nbrhouse, nellhouse, cschool | Distinct entrances; a local school | works | Three separate interiors. The school has pupils at desks and a teacher. The proposals (old height marks, a transport board) are not built. Who sits in class during the evacuation: not verified. |
| Commerce: tavern, tavcellar, bazoo, pharmacy | Recognisable from the street; the inn has a cellar with a way back; a pharmacy with a counter | partial | All pass in and out, and tavcellar↔tavern both ways. tavcellar: the first shot (the room's own camera from the door) did not reach the store; from wider out the store is full (crates, drums, bottle shelves, sacks, ROOMS-FULL). Not thin. The pharmacy has a counter with the seller behind it; whether you can reach the counter without standing inside the seller is not verified. |
| Port: ticket, baggage, terminal | Local quay, baggage, spaceport told apart | partial | Three different interiors: a ticket hall with a counter, a baggage hall on two levels, a terminal with people waiting. Each window and its correct trip, including arriving the other way: not verified. |
| Plateau: asylum, wtent, tralucave | Three destinations; the gate leads to the hostel, not to the offices | works | Both asylum doors lead to the hostel (`room_asylum` = "Workers' Hostel (old asylum)", story/hostel.js). wtent is Bersimon's tent, with the sewer trapdoor (`sw_trap`). tralucave is a cave. |
| Under the city: sewer, sewervault, sewerglobe, well | Each opening goes somewhere; no story bypass | partial | sewer→wtent passes. sewervault and sewerglobe are small rooms with little in them. Where each sewer exit leads in every chapter, and a bypass of a story requirement: not verified. |
| Services: office, valves, projoffice, control | Four different spaces | partial | office (a counter and a waiting area), projoffice (a holo table), control (consoles). valves had only its back wall; **fixed** (below). |
| Lighthouse: lighttop | Understand from the base how to go up; see the area up top | works | A glazed lamp room with the light and a radio. The door passes in chapters 14 and 17. In the walk-in check all five starts were blocked by something in front of the door, but the door works. The light's reaction to each state: not verified. |
| Pump room: pumproom | (chapter 1: a new pipe with a fresh clamp behind a brick pillar; is it the room of `room_pumproom`) | works | `room_pumproom` = "Mill Lane pump room", the brief's suspicion. The room is dressed (the fitters' bench, the diagram, three pipes, the bypass, the pump). The new copper pipe with its brass collars runs behind the brick pier. Its dark is the owner's own request (P166, PUMPROOM-277). Not thin. |

### The six checks that were open (12.12, second round)
Scripts (not committed): `lba3-bench/polish-c3/checks3.mjs`, `pharm2.mjs`, `evacload.mjs`.

| Check | Mark | Evidence |
|---|---|---|
| The tap after the cellar (`pr_tap`) | works | New game. The kitchen tap is tried (`h_tap`): `pr_tap` is set and the pipe stops knocking. Then down to the cellar and back: `pr_tap` stays set, and the tap again gives the "already tried" line (`prh_tap_2`), not the first. Nothing in the code clears `pr_tap`. |
| The port windows, each its own trip, both ways | works | **Code:** `travel.js` edges. The terminal's counter sells only the ship (Zeelich, Ballastra). The ferry leaves only from the quay (`citadel_ferry` ↔ `desert_ferry` / `p68_pier`). The ticket office sells a cabin ticket, taken on any ferry crossing, in either direction (`shops.js`). The way in from the deck by the gate is always open (arrivals). **Run:** `tests/spaceport-3.mjs` PASS (15): ch2's form at the counter, the gate, Save & quit at both ends, and the older save's second way in. |
| The pharmacy counter | works | The pharmacist answers (`p_shop`) from in front of the counter (40 floor cells) and from the staff side behind it. Walking straight at her from either side, he stops 0.85 m from her: never inside her. Seen: she steps 0.7–1 m when he walks into her. |
| The lighthouse from the yard | **partial** | Four ground spots in the yard and on its path toward the lighthouse, in the default (follow) camera, facing it. The lighthouse is above the frame's top edge in all four (NDC y 1.65–2.2), about 60 m off, and the house stands in the line from the door. It shows only from higher up (from the roof, in a misplaced shot). The pictures are in `polish-c3/checks/yardg*.jpg`. |
| Ch8 evacuation, one family home → safe place | works (the main chain) | `tests/chapter8.mjs` PASS (22): Zoé's three hill farms to the lighthouse. Bram, Hedda and Tobin from the lane are told, walk to the landing and board the list cart. The pump room's culvert. Vesk in the control room. The ship. **Loads in the middle:** five ch8 saves (`base-11`, `base-11-town`, `base-11-relay`, `new-11-town`, `new-11-landing`) continue in play with their objective and 0 page errors. **Early control room:** the scene there runs only after the relay (`c8_relay`), so going in early skips nothing. **Not checked:** followers lost across a region change; a door blocked. |
| Ch10, the regulator in the shelter | works (the chain) | `tests/exp-throttle.mjs` PASS (29): the register explains crate 212/3 and the B-7. The wrong attempt at the flange. The band turned to green by the gauge's notch (no colour needed). Oren's lever, and Gilbert takes the hand (he stands at the riser while he speaks). **Not checked by eye:** the pipe shaking over the bunks. |

## Candidates to fix (Citadel)
No blocker, wrong load or doubled door was found. Of the three rooms first thought thin, two were not:
- **tavcellar:** the first shot did not reach its store.
- **pumproom:** its dark is the owner's own request.

1. **valves:** done (`valveroom.js`, `?wpvalves=old` = as it was).
   - The town main comes down through the ceiling from the Water Office into the manifold's east end.
   - The outlet runs low along the east wall to a railed shaft in the floor: "TO THE MAINS", a ladder, its cover chained back.
   - The wheels, the board, Mira's place and the relay are untouched.
   - `tests/stuck-sweep.mjs` ONLY=valves passed both ways (new and `?wpvalves=old`): 594 cells, 0 trapped, 0 notches.
2. **The lighthouse from the yard:** not seen in the play camera. Possible ways, for the owner or the cloud to choose:
   - the lamp's beam reaching into the frame at dusk;
   - a clear line from the yard's south corner;
   - leave it as it is.

   Nothing built.

Not measured: frame timings (§ח.4). The owner set measurements aside on 10.12.
