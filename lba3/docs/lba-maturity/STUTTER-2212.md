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
| The notch pass's leftovers let go (`physics.js`) | Half a million small arrays stayed in memory for the session, and every full garbage collection walked them | Forced full collection, median of each of 2 runs: 109 and 133 ms; heap 313 and 323 MB | 90 and 92 ms; 304 and 292 MB | `old-notch` |
| The far-object list kept up a little each frame (`drawcull.js` hideFar) | About 15 000 objects walked, and every box worked out again, in one frame: every 120 frames and whenever a thing was added to the scene (a fight's sparks, drops and shots) | Longest single call, one run: desert turn 57.1 ms, desert fight 8.0, Citadel turn 76.6, Zeelich turn 3.9 | 0.3, 0.6, 4.3, 0.2 ms | `old-far` |
| What fades has both its shader programs ready (`warmup.js` warmFade; one line each in awningfade, zeelich, hamalayi, townlife, ballastra/arches) | A canvas, porch roof or mast that comes between the camera and Twinsen turns see-through, which needs another program: compiled in view the first time, once an area in a session. The desert: the camera's turn beside the bazaar | Every fade forced once: 1 program compiled in view on the desert (247 ms), 1 on Zeelich (320), 1 on Principal Island (286), 0 on Citadel and the Hamalayi. The real turn at the bazaar: 1 (275 ms) | 0 in each, and 0 in the real turn; about 1 program more prepared an area | `old-fade` |

Same result: the filled corners are identical (two sets of solids, by hash), and the far list was compared 73 times with one made
afresh by the old rule, never different. Tests: `tests/stutter2212b.mjs` (the item viewer),
`tests/stutter2212c.mjs` (the fades), `tests/doorcull.mjs`. A canvas that has not faded has the same material and program as
before; it still fades to a quarter in the turn and comes back solid.

**Not covered yet:** the isles' gatehouse passage (`zislands.js`; Knartas, reached straight from Citadel: 1 program, 221 ms) and the
air ferry's cabin and envelope on Zeelich (`skyferry.js`; 1 program, about 200 ms). Each needs an import and one line, passed to
the cloud, which keeps those files. Ballastra's hanging cloths are registered, but none was on show in the check, so they are not
measured. The opening film's sets (`story/opening.js`) switch the same way and were not looked at.
