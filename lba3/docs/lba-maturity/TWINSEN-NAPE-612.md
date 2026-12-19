# Twinsen's nape: head and neck as one piece (6.12)

The user saw a seam at the back of Twinsen's neck in conversations: the skull's underside and the neck's flared top
lay within 1-2 mm of each other, crossed and re-crossed in a jagged line, each with its own shading and occlusion, and
the skull overhung the neck by about 3 cm, so the back read as a head set on a post.

The fix, `tools/blender/twinsen_nape612.py` (run on `assets/poly/twinsen.json` and `twinsen_act0.json`; marked
`nape612`, skips if applied):

1. **The neck's top**: its last two rings drawn in (x0.84, and the top x0.78 raised to y 1.86) so no flare shows.
2. **The skull laid onto the neck**: skull places behind the neck's middle, between y 1.77 and 1.90, are pulled in onto
   the neck's surface (never pushed out), their weights blended with the neck's so they bend with it in talk poses.
3. **One shading field**: the nape's normals and occlusion blend from the neck's (below) to the head's (above), so no
   colour step is left where they meet.

Unchanged: the triangle count and order (4,928; the sleeve deltas still apply), the face, the front and three-quarter
views, hair and ponytail (not touched). The occlusion list grew from 1,061 to 1,123 places (the moved ones).

Pictures: `captures/nape612/before-after.jpg` (back views), `captures/nape612/front-side-after.jpg`.
Check run: `tests/faces.mjs` 7/7. Not run: the other suites.
