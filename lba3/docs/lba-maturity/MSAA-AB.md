# MSAA A/B (task #5, 7.12.2026)

**The switch.** `?msaa=0|2|4` sets the scene target's sample count at every preset (`src/engine/renderer.js`, `resize()`);
without it nothing changes (Balanced 2x, High 4x or 2x by pixel ratio, Medium 2x or none, Low none). At 0 the edges are
smoothed in the output pass, as Low's are.

**The routes** (the game's benchmark, Balanced, 1280x720): `street` (Citadel's square), `p68` (Principal Island) and
`zstreet` (Zeelich's street; new, opt-in). `SERVE=1 QS='&msaa=N' ROUTES=street,p68,zstreet node tools/p68-s6-bench.mjs`;
reports `captures/msaa-ab/bench-msaaN.txt`. Automated runtime only (SwiftShader):

| route | msaa | frame p50 / p95 ms | frames measured | calls | triangles |
|---|---|---|---|---|---|
| street | 0 | 816.6 / 2783.2 | 4 | 249 | 954k |
| p68 | 0 | 550 / 1549.9 | 11 | 274 | 893k |
| zstreet | 0 | 266.6 / 433.2 | 22 | 106 | 247k |
| street | 2 | 766.6 / 2300 | 4 | 256 | 961k |
| p68 | 2 | 633.3 / 983.3 | 9 | 274 | 875k |
| zstreet | 2 | 333.4 / 1849.9 | 17 | 106 | 257k |
| street | 4 | 916.6 / 2766.6 | 4 | 248 | 950k |
| p68 | 4 | 583.4 / 900 | 10 | 274 | 892k |
| zstreet | 4 | 333.4 / 1766.6 | 17 | 103 | 294k |

**These frame times do not answer the question.** SwiftShader draws on the CPU: a route gets 4–22 frames, the first of
them a shadow cache rebuild, and multisampling costs a CPU rasteriser nothing like what it costs a GPU's memory
bandwidth. The differences between the rows are noise. What the repository does hold is the user's Vega 8 (Direct3D 11):
MSAA 2x measured about 10 ms of GPU a frame on the street (renderer.js, RENDER-INV), and on battery "no MSAA" saved
5.3 ms of 37. A UHD 620 is a slower GPU of the same kind, so the cost there is likely as large or larger: not measured.

**The edges** (`captures/msaa-ab/sheet.jpg`: three views, a crop of each enlarged 4x; `tools/msaa-ab-shots.mjs`,
`tools/msaa-ab-sheet.py`):

- 0: roof lines and the hull's edge are stepped, softened by the output pass; thin lines break up (the bunting's string
  is a row of dots, the chimney's edges blur);
- 2: the steps are halved, the string is whole;
- 4: a little smoother than 2 on long diagonals; hard to tell apart at 1x.

**Recommendation for a UHD 620 on Balanced: keep 2x for now, and decide on the machine.** 4x buys little that is seen and
costs the most. 0 is the only setting likely to give frame time back, and its price is the thin lines. The measurement
that decides it takes two runs on the user's machine: Settings → Display → Advanced → Benchmark with `?msaa=0` in the
address, and again with `?msaa=2`; if the street's p50 falls by 4 ms or more at 0, Balanced without MSAA (edges in the
output pass) is worth it on that machine. Nothing is changed by default.
