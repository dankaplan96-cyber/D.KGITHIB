# DESERTLEFT-2112: the three faults DESERTWALK-2112 left on Desert Island

21.12. DESERTWALK-2112 (`docs/lba-maturity/DESERTWALK-2112.md` on `local/desertwalk-2112`, "Left") walked the island and
left three faults for the owner. This pass fixes them at their cause. Chapter 4, the island built as in play
(`regions.buildAsync`). Registry row 408.

Switch: `?desertleft2112=old` (all), or `?desertleft2112=old-kerb`, `old-mud`, `old-well` (several joined by commas):
`src/game/desertleft2112.js`. Evidence: Automated runtime (headless Chromium) and screenshots; not played by hand.

## Fixed

| Where (desert-local) | Fault | Cause | Fix | Pictures |
|---|---|---|---|---|
| The KESH / PORT LUDO arch (−60.5, −1.6 … 3.4) | The red kerb lay in the sand 2.5 m past the quay street's paving; its read says "Port Ludo's paving ends here; Kesh's grey begins." The warm paving tint ran on over the sand to it | DESERT-1812 D2 put `KERB` under the moved arch (`kesh.js`), but `desert.js keshPave` cuts the street's paving at `STREET.bx + 1` (x −63). LBA2's map has its line between the beach and the town's grey paving there too (study map 14, x ≈ −63) | `desert1812/kesh.js` `KERB`: on the paving's end (x −63.15, z −1.25 … 2.85, across the paving's width there). `desertpolish4.js`: each of its eight stones laid in the ground's slope (the street climbs the way up at about 1 in 3), 4 cm proud along its whole width. The read moves with it (0.8 m east of it, same words); the warm tint ends at it (`dp4Warm` reads `KERB`). The paving is not extended: LBA2 has beach sand there | stack-kerb.jpg, stack-kerb-back.jpg |
| The oasis (−71.6, 46.1) | The dry pool's mud was one flat, untextured brown | `desert.js` drew it with `pm('#8a6a48', 1)`, a plain colour, uv constant | `desert1812/oasisd1.js` `mudLook` (from `buildOasisD1`, so `desert.js` is not edited): its own material with the island's trodden-dirt texture (`textures().dirt`, 3 m tile) on world-metre UVs, divided by its mean colour and mixed in at 45 %, so only its grain shows; a vertex shading (up to 20 % darker toward the middle, where the water stood last; a paler 1 m crust along the rim; a faint 2.6 m and 1.1 m mottle, ±5 %). The story's colour is untouched: `R.oasis.setLevel` still sets dry `#9a7a52`, wet `#6a5a3a`, and the water as before. The mud now takes shadows like the sand round it | stack-mud-on.jpg, stack-oasis-dry.jpg, stack-oasis-wet.jpg, stack-mud-shore.jpg |
| The Hacienda's well (45.9, −119.0) | Its base stood 7 cm over the yard's ground | `desertold.js` set it on the guest house's floor level (1.77 m); the yard is level at 1.70 m | `desertold.js`: its base on the lowest ground under its 1.1 m ring (1.70 m); its collider follows | stack-well.jpg |

## For FINISH-2112 (paths; not fixed here)

- The quay street's paving climbs the way up to the arch at about 1 in 3 (x −66 … −63: 0.81 → 1.79 m at z 0.8): paving on
  a ramp, where the rule is level paving with steps or a ramp edge. The kerb now marks its top end.

## Tests

`tests/desertleft2112.mjs`: (1) the kerb on the paving's end, across its width, 2.5 m short of the arch, the warm tint
ending at it, every stone 2–6 cm proud at three points across it (rays down), its read's words, the walk over it and back;
(2) the mud's own material, texture and UVs, its shading's spread, its shader compiled, the dry and wet colours and the
water as before; (3) the well's base on the ground; (4) `?desertleft2112=old` brings each back, `old-mud` only the mud.
`tests/desert1812d2.mjs` part 5 now checks the kerb on the paving's end (under the arch with the switch).
`tests/lib/desertleft2112-shots.mjs` takes the pictures.

Runs (Automated runtime, headless Chromium, 21–22.12, one at a time): desertleft2112 13/13 (the kerb's stones 3.8–4.5 cm
proud at every ray, was 0–8.3 cm; the mud's shading 0.82–1.13; the well 0 cm off the ground, was 6.9 cm);
desert-polish4 25/25; desert1812d2 part 5 (ONLY=5) 12/12; desert-polish1-break 16/16; desert1812d4 15/15 (a first run
lost its page to a renderer crash in part 3, the old saves; the rerun passed); feedback-guard chapter 4 12/12 (TROUGH
N/A); module-parse PASS. desert1812d1 14/15: "the ground at the old pool's place" (−1.26 m at (−38, −22)) fails the same
on the base 05362c191 with this change stashed, so it is older than this pass and not in its lane (the town's ground on
the old pool's site).

Pictures (`captures/desertleft-2112/`, chapter 4, before above, after below): stack-kerb.jpg and stack-kerb-back.jpg (the
kerb from the quay street and from under the arch), stack-mud-on.jpg (the dry bed close, DESERTWALK's view),
stack-oasis-dry.jpg, stack-oasis-wet.jpg, stack-mud-shore.jpg (from the shore), stack-well.jpg (`tests/lib/desertleft2112-shots.mjs`;
the oasis's level set to 0.15 and 1 for the dry and wet views).
