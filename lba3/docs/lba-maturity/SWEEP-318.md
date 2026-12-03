# SWEEP-318: surfaces drawn on top of each other, the whole game

Status: IN PROGRESS (skeleton; numbers filled as runs finish). Evidence: automated runtime only (SwiftShader,
headless Chromium), never a GPU or a person.

Branch base: `ccr-c1c2c4b9-dep6ed` at 19521330 (v217). The worktree branch was fast-forwarded to it (it was on the
repository's first commit).

## Baseline (19521330, before any change; extended tools)

| run | areas | failing clusters (≥ 0.02 m²) | seen flickering in the render check |
|---|---|---|---|
| interior-flicker, rooms | 148 of 148 | 17 | 4 |
| interior-flicker OUTDOOR=1 | 20 of 20 (Citadel in quarters) | 480 | 40 |

## Next actions (if this session stops)

1. Outdoor attribution: `OUTDOOR=1 ATTR=1 ATTR_DEPTH=7 node tests/interior-flicker.mjs` on the pristine copy.
2. Fix by maker, then run old (`QUERY=&sweep318=old`) and new over all areas.
