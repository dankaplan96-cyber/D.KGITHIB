# EDGES-168: the open world's edges

The owner, 17.12: "make sure in the open world everything is in the right place and not just thrown around".
The scouts' world167a / world167b and the picture agent's dropped shots (Mosquibee, Celebration) named four
edges that looked unfinished. Code: `src/game/edges168.js` plus small hooks in `engine/terrain.js` (`visY`),
`game/zislands.js`, `game/zeelich.js` and `game/desert.js`. Switch: `?edges168=old` brings back today's look.

## 1. Zeelich isles: the cut into the cloud sea (done)

**Cause.** The ring of sea grid points next to the land is held at the waterline (SHORE −0.5 m), above the cloud
sea (CLOUD_Y −1.4 m). Each island therefore had a pale, stair-stepped skirt that followed the 1.7 m data grid,
and its cliffs met the clouds on a hard line.

**Fix.** These are drawing changes only. The heights the hero walks on (`heightAt`), the colliders, pads and spawns
stay the same.
- Ring points under a cliff are drawn 12 m under the clouds. Ring points at a low shore are drawn just under the
  middle cloud layer. Harbours, and the Platform (whose clouds lie 5 m lower), are drawn as walked.
- On the isle terrain's shader, over its last ~1.5 m above the clouds, the rock takes the colour the cloud sea
  shows behind it. The shader reads the bottom and middle layers' own textures where the view's line crosses
  them. The cost is two texture reads, only inside that band; there is no extra pass and no new texture. Rock
  below the middle layer is not drawn.
- The result is a soft, rounded meeting with the clouds, from the air and from the play camera. All 8 isles with
  terrain are covered. The Lift Dock is a deck and is skipped.

**Left as is.** From straight above, the land's own outline still follows the grid where a cliff rises from the
clouds (a silhouette, not the skirt). If the hero steps onto a low shore's outer ring, his feet stand in the cloud
layers, up to ~1.2 m above the drawn ground.

## 2. Otringal steep faces (done)

**Cause.** The rock's triplanar weights came from the smooth vertex normal. The ground's own layers (soil, sand,
grass) were read only from above. On the cliffs both stretched the texture down the faces into streaks (world167b
#6).

**Fix.** On steep faces, the rock's weights come from the face's own normal. Faces steeper than ~53° read the
ground layers from the side they face. Flat ground and gentler slopes are unchanged. This applies to the Zeelich
isles' terrain only.

**Left as is.** Seen from straight above, a near-vertical face still shows its side texture foreshortened. Where the
side reading switches, faint texture seams follow the triangle edges.

## 3. Zeelich hub: rim trees (done)

The puff trees by the deck's rim now step inward until each crown keeps 3.5 m inside the rim. Their colliders move
with them. There are still five trees, and their random draws are unchanged. (−46,12) moved 9.7 m, (−38,−21) 3.5 m,
(−28,22.5) 4.0 m and (28,20) 1.5 m. (12,−22) was already 7 m in and did not move.

## 4. Desert Island coast and sea (done, with one limit)

- The coast's land/sea mask (1.71 m original grid) is blurred (σ 1.5 m) and cut at half. This rounds off the stair
  steps and keeps inlets and pools wider than ~2 m. Narrower notches close.
- Low banks under ~3 m within ~6 m of the coast are smoothed (σ 1.6 m).
- A low beach runs down into the water over its last metres, so the waterline is smooth instead of 1 m grid teeth.
- All of this applies only away from our places, the tracks, the pier, the cove and the rill. `coastDist`, which
  the dressing reads, stays the original's.
- The open sea's bed deepens from −3.2 m to −10 m over the last ~25 m of the patch. This removes the pale straight
  strip, which was the sky seen through the shallow water past the last terrain cell.
- **Limit.** From a high camera the sea still shows its own wave texture repeating. That is in the water shader
  (not ours) and was not changed.

## Tests (short)

- `tests/module-parse.mjs`: PASS
- `tests/edges168.mjs` (new): PASS, 11 checks. Isles load both ways. The cut and fade are on, and off under `=old`.
  Walked heights, pads and spawns are identical both ways. The hub trees: still five, crowns ≥ 3 m inside, back in
  place under `=old`. Desert heights at our places and the pier are identical, and the sea edge is deeper.
- `tests/zislands.mjs`: PASS (13 passed, 0 failed, no errors).

## Pictures

`captures/edges-168/`, before | after (RTX 4060, Chromium d3d11, High, 1920×1080 each half, day, fresh profile).
- `1-clouds-*`: the isles, from the air, the side and the play camera.
- `2-otringal-*`: the cliffs.
- `3-hub-*`: the trees.
- `4-desert-*`: the coast and the sea strip.
