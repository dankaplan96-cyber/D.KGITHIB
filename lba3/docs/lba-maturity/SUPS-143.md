# SUPS-143: the Sups (ORDER-143, corrected)

**Branch:** `local/order-143`, on `local/order-136b`.
**Blender:** `tools/blender/sups143_poly.py` (the ORDER-121 template's language: `lbapoly.py`), then `charlook.py` (soft
normals, baked AO). Built without Blender as the order's other people:
`PYTHONPATH=tools/blender/nobpy python tools/blender/sups143_poly.py art/characters/skeletons.json <dir> [names]`, then
`blender -b -P tools/blender/charlook.py -- <dir> assets/poly <names>`.

## The design
Built to the order's description of the user's picture, then (7.12, the user: "before you go on with the triangle-headed
people, look at how they are built in the second game") checked against LBA2's own Sups, measured from the user's GOG copy
(18 Sup entities: the agents, the clerks, the tourists, Mrs Sup...). Nothing of the original is in the repo: the reading
and the measurement pictures stay on the machine; the shapes here are our own, on the proportions measured there.

What the measurement changed (the first pass had a rounded dome on a long thin neck, long legs and short arms):
- **The head:** 0.32 of the height, as there. Seen from the front, a broad **flat top**, straight sides down to the
  widest point (the corners, level with the eyes and the small ears), then a V to a long pointed chin. Seen from the side
  a **wedge**: the back of the head straight, the face sloping forward and down to the chin, which juts out.
- **The chin hangs to the shoulder line**, in front of the chest, so the neck hardly shows (there: the chin at 0.68 of
  the height, the shoulders at 0.72; here 0.68 and 0.72).
- **The body:** a long narrow torso, short legs (the hips at 0.36), high shoulders as wide as the head, long thin arms
  hanging to mid-thigh.
- **As the order asks (where it differs from LBA2):** the skin pale or greenish (LBA2's are tan-brown), small ears close
  to the head (LBA2's stick out at the head's corners: ours sit at the same place, small and flat), our own hands
  (HANDS-2, below) where LBA2 has spikes.

| Look | Who | Clothes | Triangles |
|---|---|---|---|
| ztri1 (kept id) | a clerk | a green suit, a waistcoat, a cream shirt, a red tie | 2969 |
| ztri2 (kept id) | in shirtsleeves | a cream shirt rolled to the elbow, a blue tie, braces, blue trousers | 2847 |
| ztri3 | a woman | a long plum skirt, a fitted jacket with gold buttons over a blouse, gold drop earrings | 2952 |
| ztri4 | a woman at work | trousers, a mustard shirt rolled up, a brown work apron, a red headscarf tied at the nape, studs | 3220 |
| ztri5 | an elder | a long dark coat to the shin, a standing collar, a grey scarf, a slight stoop, age lines | 2996 |
| ztri6 | a boy | a mustard cap, a blue short-sleeved shirt, brown shorts, white socks | 3070 |
| ztri7 | a worker | blue overalls over a tan shirt, the sleeves rolled, a grey cap | 3008 |
| ztri8 | a Zeelich merchant | a rust robe to the ankle with a crossed front, wide sleeves, a gold sash, a satchel | 2840 |
| ztri9 | a girl | a rose dress with a flat white collar and buttons, white socks, studs | 2930 |

All under 3,900. The women have no hair: they are told apart by the face (lashes, a coloured lower lip, finer brows),
their clothes and earrings, or the headscarf.

## The rig, the face, the hands
- **The same rig and bones as the cast:** each look's own skeleton from `design()` (`tools/dump-skeletons.mjs`, in
  `art/characters/skeletons.json`). The LOOKS (`src/game/characters.js`): adults `legLen 0.7, torsoLen 1.33, armLen 1.45,
  headS 1.13`, children `legLen 0.6, torsoLen 1.1, armLen 1.48, headS 0.85, kid: true`.
- **The neck holds the head:** `neckAt` puts the neck bone inside the collar and the head bone inside the lower head,
  behind the jaw (adults 1.30 / 1.36), so a nod or a turn swings the face about the jaw, not about a point under the chin.
  A short neck (r 4.6-5 cm) runs from inside the collar up into the back of the skull. The pose strip shows walk, run, sit,
  alert, deny, talk, tinker, kneelWork, reachHigh and hurt: the head stays on in all of them. **One thing to watch:** in a
  deep nod (tinker, kneelWork) the jutting chin comes down onto the chest's top, as it would.
- **The face:** almond eyes with a lid, three brow morphs found by the face acting (`autoBrowIdx`: the brows within the
  0.095 m band), a talking mouth (`mouth_lens`). The brows are a fine ribbon of darker skin (no ridge). The five
  emotions act at the same strength as the accepted ORDER-121 people (checked side by side with arch2); the brows and
  the mouth made a little fuller than the first pass so they read at the dialogue camera.
- **The hands:** HANDS-2 hands from `handpass.py`, a new `tri` style (slim, slender fingers; k 0.94 adults, 0.82
  children), laid on the current skeleton's hand bone below the cuff (the HANDS-292 lesson: no stale hand bone). The old
  `tri` → None (the gauntlet) is gone from handpass.
- **Loading:** `ztri1` and `ztri2` stay in `assets/poly/index.json`, so every resident who wears them (`ih_ossa`,
  `ot_tanek`, `ce_steward`, `ld_crane`, `ow_mason`, `tibbo`, `lh_tam`) becomes a Sup with no other change. `ztri3`–`ztri9` are
  added to `ONDEMAND_POLYS` (fetched by `loadPolys` before a place that uses them is built, as ORDER-121's people).

## Pictures (`captures/sups143/`; lookdev, no place from the game)
- `lineup-front.jpg`, `lineup-side.jpg`, `lineup-34.jpg`: all nine beside Twinsen.
- `faces-five.jpg`: each one at the dialogue distance, neutral and the five emotions (pleased, concerned, surprised,
  annoyed, determined).
- `poses.jpg`: ztri1, ztri5 and ztri9 in ten animations.
- `contact-sheet.jpg`: each one front, three-quarter and side.
- Before: `captures/sups-today-613.jpg` (the cloud's, the old ztri1/ztri2).

## Checks
- `tests/face-attach.mjs` (`ONLY=` the nine, baldino for F4, nara for F5): **PASS** (F1-F5).
- `tests/faces.mjs`: **PASS** (7/7); `captures/faces/` put back as it was.
- No new OPEN line.
- **Not run:** the game in Zeelich, the suites, frame timings (no measurements, as asked).
- **Left for the cloud:** where ztri3–ztri9 stand (the places' residents) and their `loadPolys` call; their names and lines.
