# STUTTER-2212: what makes single frames long (22.12.2026)

The owner, 22.12: the game stutters at times, on a computer with a graphics card. He plays on an Acer Nitro 5 (GTX 1050 and
UHD 630), in Chrome, and names fights, the camera's turn and random places. Registry row 442.

## 1. The stutter recorder

`src/engine/stutterlog.js`, off by default. Settings, More settings, Picture, "Stutter Recorder"; or `?stutterlog=1`.

- **On:** a small sign at the bottom right. F8 marks "I felt one now" and keeps the 4 s before it. Every frame over 1.5
  refreshes is kept (the last 300, and the 40 longest in view): place, fight, camera turning, our own work before it, what
  the game already noted (`why`), the browser's long-frame data, an autosave, an area just built, a garbage collection near it,
  and what grew in the frame before: programs, textures, geometries, lamps lit, shadow draws, and the KB sent to the GPU.
  A line a minute: frame rate, late frames, heap, GPU resources, the browser's frame clock. Preset and clock changes are events.
- **Save** (the row under the switch): the results screen with the text, and `lba3-stutter-<date>.txt` in Downloads. From the
  title only the file. Nothing is sent. Nothing is written to storage in play; as the page goes away (Quit to title and Retry
  reload it) the record is put in the tab's session, and it goes on after the reload.
- **Garbage collections** are read from a FinalizationRegistry: a new object goes at any collection, one that has outlived
  three goes only at a full one. Against a Chrome trace of 6 minutes (desktop Chrome 159, headless): the trace's four full
  collections at 160.8, 218.1, 295.4 and 335.1 s; the recorder's at 160.9, 218.2, 295.4 and 335.2 s, no other in the window.
  Small ones: 372 in the trace; 386 by the recorder, which ran longer.
- **Cost** (CPU, this desktop, under load): 0.15-0.32 µs a frame on, about 12 µs for a late frame. Off: one null test a frame.
- **It cannot name the graphics driver**: it can only say that the time was outside our script with no collection near.
- Test: `tests/stutter2212.mjs`.

## 2. The browser's frame clock

Chrome on Windows waits for the screen's refresh; when the wait fails or returns within 1 ms it sleeps for the refresh interval
rounded up to whole milliseconds, 17 ms (Chromium, ui/gl/vsync_thread_win.cc, read 22.12). The Acer's 17.6-17.7 ms (56.5 Hz) on
10.12, and at the end of its run on 22.12, fit that, not the panel. On a 60 Hz panel a picture is then repeated about 3-4
times a second while every interval looks even. What makes the wait fail there is not known; a page cannot change it.

## 3. The fixes

Each has its own switch; `?stutter2212=old` turns all of them off. The numbers in this section are from a busy PC (RTX 4060,
other work running): good for before against now, not as times a player sees.

| Fix | What it was | Before | Now | Switch |
| --- | --- | --- | --- | --- |
| The item viewer made ready while the game loads (`src/engine/stagewarm.js`) | The first inventory, shop or found object of a session made a second small renderer and compiled its shader programs in that frame | 4 programs compiled at the first inventory | 0; all 13 ready at the title | `old-stage` |
| What fades has both its shader programs ready (`warmup.js` warmFade; one line each in awningfade, zeelich, hamalayi, townlife, ballastra/arches, zislands, skyferry) | A canvas, porch roof or mast that comes between the camera and Twinsen turns see-through, which needs another program: compiled in view the first time, once an area in a session. The desert: the camera's turn beside the bazaar | Every fade forced once: 1 program compiled in view on the desert (247 ms), 1 on Zeelich (320), 1 on Principal Island (286), 0 on Citadel and the Hamalayi. Played: arriving at the bazaar's awning 1 (260-372 ms), Knartas's gatehouse passage 1 (291-340), coming out of the air ferry's winch house 1 (296) | 0 in each; played, the longest frame there 62-64, 57-67 and 96 ms; about 1 program more prepared an area | `old-fade` |
| The aim asks only the fences on the throw's way (`combat.js` ballReaches, `physics.js` ballFencesAlong) | In every frame of aiming the ball's flight to each enemy in the cone was followed, and at each of hundreds of points every solid of that grid cell was asked whether it is a fence. Beside fences it was the largest part of a fight's longest frames | Mean of 7 000 random placements each: desert 0.34 ms, Zeelich 1.36, Citadel 1.71 | 0.11, 0.54, 0.46 ms | `old-aim` |
| The head's lift at a job found with less work (`workhands.js`) | When someone's hands go to a thing, up to ten lifts of his head were tried, two rays for each of some 60 points, each against every triangle gathered round the hands | The longest in one session: 47 ms; mean 2.8 | 9 ms; mean 0.4 | `old-hands` |
| A load builds no area that nobody asked for (`main.js` addActors; `story/council.js`, `network.js`, `observatory.js`, `pass.js`) | The first room after a load gathers the cast; the definitions read other areas for people's places, and each read built the area on the spot | One frame of 5.6 to 12.9 s at Continue | 0.05 to 0.3 s | `old-cast`, `old-hall` |
| A picture while a save loads (`main.js` ArriveCard, `css/style.css`) | The title stood still, or black, until play came | up to 13 s of a still title | the loading picture, only if the load lasts; it leaves once play is drawn | `old-loadpic` |
| The Temple's heat pipe looked at only in the Hamalayi (`story/temple163b.js`) | Citadel read the Hamalayi for the lens's heat line. The mark also never showed where it belongs | built 0.9 s into the first step in Citadel, once a load no longer built it | 0, and the lens shows the pipe's line in the Hamalayi | `old-pipe` |

**In the quiet window** (23.12, 08:54 to 09:31; no other test running, CPU 2 to 4 %, 24 GB free; a short updater came by, the runs beside it were repeated and agree; RTX 4060, Chrome 159, 1366x768,
the processor slowed 1.3 times for the played route; the same input on both sides; "before" is `?stutter2212=old`, for the
profiled turn, the gatehouse and the ferry `old-fade`). Longest frame, every run:

| Where | Before | Now |
| --- | --- | --- |
| Press Continue to the first frame of play, chapter "dig" | 4.61, 4.64, 4.65 s (v248: 4.64, 4.71, 4.91) | 0.33, 0.34, 0.34 s |
| Once play is on, chapter "well" | 6.70, 6.74, 6.87 s | 0.09 to 0.14 s, under the loading picture; then none over 60 ms |
| Once play is on, chapter "council" | 5.53, 5.63, 5.71 s | 0.27 to 0.28 s, under the loading picture; then none over 60 ms |
| JS heap after the load, "well" / "council" | 1 212-1 213 / 1 284-1 294 MB | 827 / 1 011-1 020 MB |
| Arriving and turning at the bazaar | 177 to 196 ms | 35 to 36 ms |
| The same, profiled | 189 to 227 ms, four fifths of it a program compiled | none over 60 ms in 5 runs |
| Knartas's gatehouse passage | 220 ms | 53, 53 ms |
| Coming out of the air ferry's winch house | 171 ms | 74, 54 ms |
| Turns beside people in Citadel | 19 to 36 ms | 19 to 36 ms: no late frame fewer |
| The fight beside the pump's fence | 70 to 72 ms, and in four runs of five a second of 35 | 70 to 89 ms, no second |

**Continue from chapter 17 on** (23.12, 11:52 to 12:03, `contlate.mjs`; not the quiet window: two or three other tests were running;
the same PC, 1366x768; two runs a side for the middle of chapter 17, one for the others; "before" is `?stutter2212=old`). Longest frame after the press:

| Save | Before | Now |
| --- | --- | --- |
| Chapter 17, in its middle (Principal Island) | 9.82, 10.02 s | 0.69 s, under the loading picture; 0.77 s, once play was on |
| Chapter 17, Citadel | 9.33 s, once play was on | 0.79 s, once play was on |
| Chapter 18, the festival's morning | 9.51 s | 0.98 s, under the loading picture |
| Chapter 19 | 12.40 s | 0.37 s, under the loading picture |
| Balances (Ballastra) | 12.18 s | 0.52 s, under the loading picture |

What is left on the island is its residents, whose models are only asked for after the load (row 461, CONTPEOPLE-2312); on Citadel in chapter 17 nobody is in that frame, and four later runs did not have it (their longest frame of play was 66 to 91 ms): seen once, most likely the busy computer standing still.

**Continue in every chapter** (23.12, 19:44 to 19:58, on aab0f7f5c; RTX 4060, 1366x768, one browser, a busy PC, one run each). Continue in real
time, then about ten seconds of play with three short walks. In none of the 22 saves was an area built on the spot; no errors.

| Chapter | Save | The picture goes after | Longest frame under it |
| --- | --- | --- | --- |
| 1 | the well | 0.21 s | 0.15 s |
| 2 | Citadel | 0.18 s | 0.12 s |
| 3 | Zeelich | 0.66 s | 0.54 s |
| 4 | Desert Island | 0.63 s | 0.54 s |
| 5 | Desert Island | 0.65 s | 0.52 s |
| 6 | the Hamalayi | 0.35 s | 0.25 s |
| 7 | the Hamalayi | 0.48 s | 0.37 s |
| 8 | Citadel | 0.45 s | 0.33 s |
| 9 | Zeelich | 0.51 s | 0.40 s |
| 10 | Citadel | 0.51 s | 0.37 s |
| 11 | Ballastra | 3.3 s | 0.26 s |
| 12 | Ballastra | 2.8 s | 0.33 s |
| 13 | the Cradle Hall | 4.2 s | 0.33 s |
| 14 | the workshop; Citadel | 10.9 s; 7.7 s | 0.79 s; 0.30 s |
| 15 | the shaft | 4.7 s | 1.33 s |
| 16 | the core | 3.1 s | 0.28 s |
| 17 | Citadel, Ballastra's people not fetched; Principal Island | 0.29 s; 8.8 s | 0.19 s; not over 0.41 s |
| 18 | Principal Island; the same, Ballastra's people not fetched | 4.8 s; 2.8 s | 0.72 s; 0.48 s |
| 19 | the Water Office; Citadel | 1.6 s; 5.6 s | 0.22 s; 0.26 s |

The long pictures from chapter 11 on are loads that also fetch Ballastra's 28 people; that this is their cause is taken from the code,
not measured apart. In play many of these saves had one frame of 0.2 to 0.6 s, mostly at the first step. Three were run again with a
profile: chapter 6 had none over 34 ms, chapter 1 one of 76, chapter 16 three of about 0.2 s, two of them only waiting. So most of it looks
like the busy PC; not settled without a quiet one.

Most in any one frame: the hands 21 to 34 ms before, 2 to 12 now (bazaar); the aim 9 to 13 before, 1 to 2 now (fight).
One frame of 0.46 to 0.57 s while the save is prepared, behind the title, is there on both sides.

**The fight's one long frame is not fixed.** It comes once in every run, on both sides. Traced (23.12, on a busy
PC: for the cause, not the time), it is neither our script nor a garbage collection: the weapon's label (`#weapon`, hud.js) shows
its strip with the fist sign and flashes for the first time. The page lays it out in 21 ms (89 objects), then Chrome's graphics
process waits 102 ms for a program it builds to draw it (98 ms on its worker thread), and the game's picture waits behind it.
Not separated yet: whether the sign's emoji font or the flash asks for that program. A row of its own follows.
In the same fight the game throws away about 54 MB a second: 31 small collections in 14.7 s, the longest 3 ms, no full one until
the recording was closed. By place (sampled): `terrain.js` heightAt 14 %, the renderer's draw calls 11 %, `physics.js` get 8 %,
`walknav.js` _run 8 %, `physics.js` lineOfSight 4 %. Not the cause of a late frame here.

**Same result.** The aim: 21 000 random placements and some 39 000 questions in the game's own tests, asked both ways, none
different; `tests/aimwind2212.mjs` throws 40 times while the target dies or a door shuts or opens. The hands: 7 200 poses in the
game, 594 of them lifted, asked both ways: the same lift and the same joints left behind, bit for bit. The cast: compared from saves of
every chapter and a new game, the same people on the same spots; chapter network's people in Citadel (Mira, Pim, Dallan and
others), who waited hidden after a load until Zeelich had been visited, now stand there at once. A canvas that has not faded has
the same material and program as before. Tests: `stutter2212b` (item viewer), `stutter2212c` (fades), `stutter2212d` (the load,
its picture, the cast), `placereads2212` (nobody waits for an area they do not stand in), `aimwind2212` (the aim), `gearaim2212`.

**A page does not keep growing.** Ten loads of one save, then two rounds of Zeelich, Citadel, Hamalayi and Desert in one page
(JS heap, one run each): 1 083 to 1 090 MB over the loads and 1 333 at the end; before, 1 413 to 1 418 and 1 574. Areas are kept
once built, so the first round adds and the second does not.

**Tried and left out** (branch local/stutter-2212): letting go of the notch pass's half a million small arrays (`old-notch`) and
keeping the far-object list up a little each frame (`old-far`). Both are correct and help on a busy PC, but neither changed a
frame one would feel in the quiet windows, so they are not worth their risk.

**Not covered.** The Acer's own 511, 178 and 244 ms stalls were not reproduced here: no cause is proven for them, and this work ran
on an RTX 4060. Ballastra's hanging cloths are registered, but none was on show in the check; nor could
the air ferry's envelope be reached by play (her deck is not open at that point of the story). The opening film's sets
(`story/opening.js`) switch the same way and were not looked at.

**Still long: the first arrival on Desert Island** (23.12, 13:36 to 13:56, `counts/stall2.mjs`; Balanced, from Zeelich, headless Chrome
on the same PC, other tests running, six runs; in brackets three runs with the processor slowed six times). All of it is behind the loading
card, but the card stands still for as long as a step lasts. Build steps in the order they run, the median:

| Step | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ms | 1 302 (8 679) | 157 (1 149) | 58 (569) | 88 (700) | 16 (124) | 244 (1 822) | 318 (2 352) |

- **Step 1, 0.99 to 1.50 s (8.3 to 9.5 slowed): the next thing to cut on this island.** It is the ground alone. Profiled (one run, slowed):
  `groundGrid` (desert.js) 49 %, the terrain's mesh from it (`terrain.js` _build) 48 %; in both the time goes to `heightFn`, `splatFn`, `colorFn`
  and what they ask at every point (rock, track, crater, coast). To try: split it with a `yield` between the two and by rows, then bake
  the grid, if it proves the same on every start (not checked).
- **The longest frame of the arrival, 1.21 to 2.00 s (10.4 to 11.4 slowed),** is the last step with what follows it at once in
  `regions.js` finish: what the game and the story add to the built island 41 % (`regionBuilt`; sculpted stones, `rockGeometry`, are 22 % of the whole), the step itself 22 %,
  `retile` 20 %, the reading of the Blender kits 8 to 9 %.
- From the way in to play: 5.2 to 7.5 s (36 slowed).

## The Acer's report of 22.12, and what memory rules out (read 23.12)

The owner's benchmark there (build 0.51.0, Chrome 159, plugged in, 1536x864 at 1.25, 16:37):

- Chrome drew on the GTX 1050, not on the built-in Intel card.
- On Balanced seven of the eight routes held 60 fps, the arrival 58.4. No frame was over 33.4 ms in them. The longest of the
  whole report, 244 ms, came in the last run (Medium, 55.4 fps); there the screen itself came every 17.6 ms.
- The processor worked 9.1 ms (median) and 13.7 (95th percentile) of the 16.7 a frame has in the street, 10.1 and 13 in the
  sweep. The card needed 9.5 and 10.3. So the processor has little to spare.
- The report's speed check of the processor read 4.1 to 4.5 ms in all runs but two: 10.8 in the first (the street, which held
  60 fps all the same) and 6.0 in the last. That is a short slowdown each time, not one that lasts; what made it is not known.

The card's memory is not it: at 1920x1080 on the RTX 4060 Chrome's use of the card came to 1.5 GB on High after ten places, of
the 4 GB the GTX 1050 has. No more is concluded here before the owner's recording of a stutter.

## The long frames of play at the Acer's speed (24.12)

**How much slower than this PC.** The game's own benchmark, v248 on Balanced, was run here with the game's thread slowed 1, 1.5 and 2 times
(Chrome's own processor brake) and set beside the owner's report of 22.12. At 1 the street's work took 7.5 / 13.8 ms (median / 95th
percentile) and the sweep's 8.3 / 12.4; the Acer's 9.1 / 13.7 and 10.1 / 13.0: 1.21 and 1.22 times the medians. So 1.25 is used. At 2, first
taken for the Acer's speed, the street needs 15.4 / 21.1 ms: that is a much weaker machine, and nothing measured there is said of his. The
brake slows the game's thread only; the GTX 1050's own work is not in any number here.

**Two tours at 1.25, Balanced, traced, 9.9 minutes in all** (town, then Desert Island: a walk, full turns of the camera, a fight, menus, rooms).
A frame's work, median / 90th / 99th percentile: the town's walk 8.8 / 11.6 / 15.9 ms, its turns 8.9 / 11.9 / 15.5, its fight 5.7 / 7.0 / 8.5; the
desert's fight 7.8 / 10.0 / 12.9, its walk 6.7 / 8.9 / 11.5. Outside of one stretch in which other programs held 71 to 81 % of the PC, at most
0.1 % of the frames took two of the screen's turns. What is left are single long frames of the game's own:

| Work in the frame | What ran | How often in ten minutes |
| --- | --- | --- |
| 67 to 89 ms | a talk opens: the search for its shot (`camera.js` _favPose, _postProps), row 537 | every talk; 24 talks: 11 to 89 ms, a new speaker up to 62 |
| 81 ms, 50 of it the collection | the browser clears the game's memory (283 to 156 MB) | 2 |
| 66 to 67 ms at twice slower | Tali's practice throw, row 535 | near her court only |
| 64 ms | the first shop opens: seven pictures drawn and packed, row 538 | once a session |
| 33 ms | the holomap opens (`_drawHolo` 12.5) | each opening |
| 33 ms | a step of the graphics ladder (`tiers`) as a fight begins | 1 |
| 28 ms | who sees him in a fight (`_sees`) | 1 |
