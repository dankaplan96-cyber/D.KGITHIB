# FORTSTAIRS-139 (P139a: "the fort wall's stairs read too busy with the painted relief", DEPTH-LOOK e)

Evidence: **automated runtime only (SwiftShader, headless Chromium)**. Nobody played it. Nothing was checked on a real
GPU, so there are no GPU or frame-time numbers. The local agent saw the fault on the GTX 1050 (ORDER-73,
`captures/hw-73/02-fortwall-stairs-before-now-walking.jpg`).

**The user picked it on 27.11 (relayed by the coordinator): the calm steps are the default now.** `?fortstairs=old`
gives the look before. With `old`, `stepMat()` returns the material it was given and no extra texture is made. The
pictures and numbers below were taken while it was still the candidate `?fortstairs=calm`.

## What it does
- The walls keep their painted relief (DEPTH-LOOK e) and their normal maps (WALL-NORMALS f).
- A stair's treads and risers get their own material:
  - a calmer copy of the same texture: the relief painted at **0.3** of the wall's weight (`?fscalm=`);
  - the wall normal map at **0.35** of its weight (`?fsnorm=`);
  - the joints' ambient occlusion at half.
- Code:
  - `src/engine/textures.js`: `FORTSTAIRS`, `calmCopy` (taken before the wall's paint), `stepMat`.
  - Each stair builder asks for its material through `stepMat` (the sweep below).

## Cost (the switch on)
- **Textures:** one more canvas texture for each painted texture a stair uses, at the same size (256 or 512 px). On the
  first Citadel and Zeelich views that was five: `stone` ×3 (three tints), `rubble` and `plasterWall`.
- **Materials:** one more for each stair material.
- **Draws and triangles:** `renderer.info`, counted over the probe's whole run, five views of about 60 frames each:
  - draw calls 11011 → 11044: +33, under one per frame;
  - triangles 39 464 899 → 39 464 883: unchanged.
- **Shaders:** no new shader text.

## Results (High, 1366×768, Follow camera, Far)
Sheet: `captures/fortstairs-139/sheet.png` (before | after). Rows:
1. the fort wall's flight from the user's spot, with an enlarged crop;
2. the flight from the street;
3. the lighthouse's rubble steps, with an enlarged crop;
4. Zeelich's watch-house stair (plaster), enlarged.

Probe: `captures/fortstairs-139/fsshots.mjs`.

At the user's spot, fine detail is the mean |L − its 9×9 mean|, in levels of 255:

| | wall face | the flight's treads and risers |
|---|---|---|
| detail before → after | 6.38 → 6.37 (unchanged) | 15.24 → 12.80 (−16 %) |
| mean brightness before → after | 48.5 → 48.5 | 63.4 → 66.5 |

Enlarged crops, fine detail before → after:
- fort flight: 10.3 → 8.7;
- lighthouse steps: 8.4 → 8.0;
- watch-house stair: 7.31 → 7.20.

The plaster was painted at only 0.5, so the watch-house stair barely changes.

What the pictures show: each tread reads as one clean step with a light nosing and a dark riser. The broken pattern of
lit and shaded block edges, which looked like stacked bricks, is gone. The blocks' joints still show, faintly. The wall
beside the flight is unchanged.

## The sweep: every stair built from a painted texture
Wrapped in `stepMat`. A wrapped stair changes only if its texture carries the painted relief or a wall normal map. The
probe logs each material asked for (`FORTSTAIRS.log`).

**Changed (seen in the probe's log, with a calm copy):**
- Citadel:
  - the promenade's 20-step flight on the fort wall, the lawn steps and the square's plaza rings (`island.js`, `stone`
    with its normal map);
  - the plateau's flight to Tralu's cave (`island.js`, its `stone` treads; the `fortStone` cheeks are walls and stay);
  - the lighthouse's steps (`lighthouse.js`, `rubble`).
- Zeelich:
  - the watch house's guards' stair (`zeelife.js`, `plasterWall`);
  - the Cistern Rise's stair (`zlift.js`, `stone`).

**Wrapped, changed by the source, not in the probe's views:**
- the desert houses' roof stairs (`desert.js`, `stone`);
- Kesh's cool-room stair (`keshlife.js`, `plasterWall`);
- the wave-8 arch's steps in the Hamalayi (`wave8world.js`);
- the sewers' stairs (`sewers.js`).

These use painted textures or the sewers' own; untested.

**Left as it is:**
- The monastery porch's single step (`props-mountain.js`) was wrapped, then put back to be safe after the first
  worldfit run. That run reported two 0.62 m² coplanar overlaps in the Hamalayi; the Hamalayi is reported there, not
  judged.
- The final run still reports them, at local (61.8, −50.5), both in the same `stone` material.
  - So the porch step was not their cause.
  - They are far from every stair changed here (the wave-8 arch's steps are at x −30).
  - Not traced further; handed to the coordinator.

**Wrapped, no change (their textures carry no painted relief):**
- The interior stairs: house, tavern, tavern cellar, baggage claim, keys room, temple dais, Celestial Temple, Otringal
  bar and hotel, upper district, Wannie's mine, wizards' tent and walkway, Tralu's cave inside, the Zeelich terminal.
  Their materials are `props.js`'s own canvas textures (`MAT.*`), which DEPTH-LOOK's paint never touched.
- The asylum pit's steps (`lba1places.js`). Its log entry reads `other`, `calm: false`.

The asylum climb's own step textures are not painted either, so they were not wrapped.

**Not swept (another worker owns these files):**
- `zislands.js`: the isles' flights. There are 7 `stair: true` / `flights` sites, including `S.flights`.
- `src/game/ballastra/arches.js`, `gardens.js`, `harbor.js`, `look.js`: their steps.

Handed to the coordinator. The fix is one `stepMat(...)` round each step material.

## Tests (once each, SERVE=1)
- With `QUERY="zeelich29=new&fortstairs=calm"` while it was a candidate:
  - `walkers` PASS (37/0);
  - `residents` PASS (182/0);
  - `zeelich-doors` 21/3. The same three fail with both switches off (an A/B run on the same tree): the terminal's door
    leads out 7.84 m away, and Lissa's and Wenna's lines are not caught.
    - That A/B ran on this worktree's tree with both switches off, not on the base. The few edits that are not behind a
      switch only wrap materials, which is a no-op when off (source only).
    - Handed to the coordinator.
  - `worldfit`: the first run failed on #29's tile bands, which lay under the street's kerb stones 2.5 mm apart; they
    are fixed (ZEELICH-29.md). The monastery porch step was put back to its old material after that run.
- As the default: see ZEELICH-29.md §5 (`walkers`, `worldfit`, `zeelich-doors` on the final tree).

## For the user
It is the default now. If the steps are still too busy on the GTX 1050, try `?fsnorm=0` (no normal map on the steps).
To bring back a little relief, try `?fscalm=0.5`. A real-GPU look (the local agent) is the next step.
