# ORDER-113: Twinsen's mouth seen from the side (P247)

Branch `local/order-113`, from `ccr-c1c2c4b9-dep6ed` at bc305050. Real GPU (GTX 1050, Chrome).

## What was wrong
- **Before this:** CHARS-276's `mouth247` (in code) already set the mouth back onto the face, a matter of depth.
- **Still, from 60°:** the mouth's far corner lay on the cheek's outline, and with the chin's facets under it, it read as
  sliding toward the edge and the chin.
- **Why:** the mouth is 9.0 cm wide on a face whose front turns away fast below the nose.

## The change (`tools/blender/twinsen_mouth113.py`, on the shipped `assets/poly/twinsen.json`)
- **Narrower:** the talking mouth is narrowed about its own middle (×0.8: 9.0 → 7.2 cm).
- **On the skin:** each corner is eased forward by the depth the face's curve loses. The game's `mouth247` still seats it on
  the face's surface grid.
- **Kept as it was:** the lens, its pinch, tilt and rest; triangles, draws and program.
- **Never applied twice:** the file is marked `mouth113`.
- **Nothing else of the model is touched:** not the head, the weights, the hair or the ponytail. It was not rebuilt; the
  script edits only `mouths[0]`.
- **No `?old` switch:** that would need `characters.js`. The script is the record, and `git show` the old file.

## Pictures
- **`captures/mouth-113/turntable.jpg`:** 0°, 30°, 60°, 90° from his left, head height. Top row the current build, bottom
  row this one.
- **`captures/mouth-113/zoom.jpg`:** 60° and 30°, close. Top row before, bottom row after.
- **The result:** the mouth stays under the nose on the front of the face. At 90° it is the profile's own line.
