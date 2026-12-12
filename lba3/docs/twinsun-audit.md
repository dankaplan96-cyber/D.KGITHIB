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
| Commerce: tavern, tavcellar, bazoo, pharmacy | Recognisable from the street; the inn has a cellar with a way back; a pharmacy with a counter | partial | All pass in and out, and tavcellar↔tavern both ways. **tavcellar is almost empty** (a dark stain, a stair and a rail). The pharmacy has a counter with the seller behind it; whether you can reach the counter without standing inside the seller is not verified. |
| Port: ticket, baggage, terminal | Local quay, baggage, spaceport told apart | partial | Three different interiors: a ticket hall with a counter, a baggage hall on two levels, a terminal with people waiting. Each window and its correct trip, including arriving the other way: not verified. |
| Plateau: asylum, wtent, tralucave | Three destinations; the gate leads to the hostel, not to the offices | works | Both asylum doors lead to the hostel (`room_asylum` = "Workers' Hostel (old asylum)", story/hostel.js). wtent is Bersimon's tent, with the sewer trapdoor (`sw_trap`). tralucave is a cave. |
| Under the city: sewer, sewervault, sewerglobe, well | Each opening goes somewhere; no story bypass | partial | sewer→wtent passes. sewervault and sewerglobe are small rooms with little in them. Where each sewer exit leads in every chapter, and a bypass of a story requirement: not verified. |
| Services: office, valves, projoffice, control | Four different spaces | partial | office (a counter and a waiting area), projoffice (a holo table), control (consoles). **valves is almost empty**: three gauges, two wheels and a crate in a big room, with no pipe going down to a technical level. |
| Lighthouse: lighttop | Understand from the base how to go up; see the area up top | works | A glazed lamp room with the light and a radio. The door passes in chapters 14 and 17. In the walk-in check all five starts were blocked by something in front of the door, but the door works. The light's reaction to each state: not verified. |
| Pump room: pumproom | (chapter 1: a new pipe with a fresh clamp behind a brick pillar; is it the room of `room_pumproom`) | partial | `room_pumproom` = "Mill Lane pump room", the brief's suspicion. **The room is dark and almost empty**: a door, two shelves, a box and a rail. The pipe with the clamp is not seen in the shot. |

### Chapters 1, 2, 8 and 10 (the brief's sequences)
These have not been checked against a continuous save yet. The door sweep sets the chapter by its flags, not by its chain of flags.

## Candidates to fix (Citadel)
No blocker, wrong load or doubled door was found. Following "no clutter", the candidates are only spaces whose brief asks for a use that is not seen:
1. **valves:** the pipe going down to the technical level that the brief asks for. Today it is an empty room with three gauges.
2. **pumproom:** light it, and show the new pipe with the fresh clamp behind the brick pillar (ch1, `hometap.js`).
3. **tavcellar:** a cellar with something stored in it (barrels, a rack), and the way back up made clear.
4. **Not verified, to check before building:** the windows at the port; the pharmacy counter; the lighthouse from the yard; the evacuation (ch8) with one family from home to a safe place; ch10's throttle in the shelter; the tap after returning from the cellar.

Not measured: frame timings (§ח.4). The owner set measurements aside on 10.12.
