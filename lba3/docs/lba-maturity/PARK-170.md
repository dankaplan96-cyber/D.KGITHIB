# PARK-170: Odo's corner of Temple-Park (Desert Island)

Switch: `?park170=old` gives the old park, with Odo's old three-line cycle. A fingerprint of the island compared it
with the build before PARK-170. The colliders, the ground (1 m grid), the reads and the front's height match exactly.
The mesh and vertex counts matched in 3 of 4 runs; the other run showed 3 fewer meshes, a runtime transient.

## Why the park is neglected and the corner is not

Twelve years on, the Project fenced Temple-Park and dug its own way down to the Temple of Bù. The tours stopped, and the
upper hall (`buhall`) became the Project's core store. Odo, Port Ludo's old temple guide, still sits at his ticket
window. The owner chose this answer: Odo tends one corner, by the old door, and the rest of the park drifts and dries.
The corner is the only kept place in the park, so it reads as one man's habit, not as a working park.

## What was built (src/game/park170.js; desert-local metres)

- **The swept way up to the door.** The front stands about 1.4 m above the sand before it. Before this change its
  threshold stones hung in the air, and the sand sloped half a metre up into the doorway (see sheet 05, "before").
  - `p170Ground` (called last in desert.js's `heightFn`) lays a ramp of packed sand from the threshold down to the path,
    level across, with its sides banked into the dune. The doorway is swept down to the lowest sand that bu70.js reads
    for the front's base, so the threshold lies on the sand.
  - Because of that, the front's foot sits 5 cm lower than before (parkY 1.566 instead of 1.618).
- **Swept flags.** 25 pale flags in running bond lie on the ramp, each tilted to the sand under it. They replace the
  first 7 stepping stones. The far 5 stones are kept and half-drifted, which marks where the broom stops.
- **The lamp.** A clay oil lamp sits on a shelf in a darkened niche east of the door, 1.05 m up the front. It is lit
  day and night (`keep315`) and has a small glow.
- **The offering.** A stone slab below the niche holds a clay bowl, seven dates and a pink flower.
- **The broom.** It leans on the west jamb, standing on the threshold.
- **The bed.** A tended bed sits south of the well; the well's rope and its read are on the north side.
  - It has dark soil, a pebble kerb, herbs at the back and flowers in front.
  - A watering can stands at its west end.
  - It has one low collider (`block`, see-through, no ball), the only collider PARK-170 adds.
- **The rest of the park.** Soft sand drifts sit against the fence and the trough, plus 4 dry shrubs with no
  colliders. The drifts are lathe mounds with a (1 − r²)² profile, so they rise out of the sand with no visible edge.

Nothing stands in a door's ring, on the well's rope side, at the kiosk or on the walks. Odo is not moved. No LBA2
landmark is moved.

Hooks: desert.js (1 import, the `heightFn` tail, 1 builder call), bu70.js (skips the first 7 stepping stones),
story/bu70.js (Odo's cycle). None overlaps the hunks of `local/world-167t` or `local/edges-168`.

## Odo's new line (3rd in his cycle: chapter 4 on, outside the evac, home and net phases)

- EN `bu_od_sweep`: "Every morning I sweep the corner by the old door and light the lamp. So Bù knows someone still comes."
- HE: "כל בוקר אני מטאטא את הפינה ליד הדלת הישנה ומדליק את המנורה. שבו יידע שמישהו עוד בא."
- Files: `src/game/text/park170.js`, `src/game/text/he/park170.js`. `he-text.js` was regenerated with hebundle-lf.mjs.
- **Voice, for the cloud:** the line has no recording. In Voice Style Real it plays silent with its words on screen.
  Record it with `tools/voices/dub-all.mjs` (ElevenLabs, voice "liam", as for `bu_od_0..2`).

## Tests (short)

- `tests/module-parse.mjs`: PASS (711 files).
- `tests/park170.mjs` (base-07-dig, chapter 4): 13 passed, 0 failed. It checks:
  - the pieces are present and grounded, and the threshold lies on the sand;
  - the keyboard walks reach the kiosk read, the well (and down its rope), and the front (in at its door and out again);
  - nothing of the corner is in a door's ring;
  - Odo's line appears in English and Hebrew;
  - `?park170=old` gives no corner and the old cycle, and the ground and colliders match outside the corner.

## Pictures (RTX 4060, High, 1920×1080, fresh profile, chapter-4 save)

`captures/park-170/`:

- 01-front-before-after
- 02-well-before-after
- 03-wide-before-after
- 04-dusk (sky pinned to sunset, the lamp lit)
- 05-close-before-after
- full-size after-front-full and dusk-front-full
