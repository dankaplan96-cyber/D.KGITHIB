# MODELS-94: the riding animal and the Dino-Fly's harness and flight (ORDER-94)

The user, 29.11: "move work to the local agent: it has a GPU and Blender". This covers VEHICLES-191 §7, V3 (the blue
riding animal) and V4 (the Dino-Fly flies again with Baldino's harness). It provides the models and their animations
only. The ridden and flown controllers, the sky scene, the strength bar and the score are the cloud's to build from
these. Branch `vehicles/models-94`; nothing is merged before the user approves.

## (a) The strider: the blue riding animal of Desert Island
- **The design (ours, in LBA's spirit):**
  - A placid Twinsun beast: long legs, broad padded feet for the sand, a blue-grey coat with a paler belly, a short dark
    mane, two long ears, and a long, gentle head.
  - It wears a Kesh-striped saddle blanket, a saddle with a pommel and cantle, stirrups, a girth, a bridle and reins.
  - Nothing comes from the original's files.
- **Where it is built:**
  - The model: `tools/blender/mount_poly.py`, run in Blender 5.3. It writes `assets/poly/strider.json`.
  - The skeleton is stored in the file (`skel`), together with the seat point (`seat`).
  - The work file and the bridge's four previews are in `art/blender/vehicles/strider/`.
- **Budget:**
  - 2720 triangles: the game's people are 3300–3900, and the Dino-Fly is 1240.
  - 22 bones: a person's rig has 17–20, the Dino-Fly 26.
  - One material (vertex colours), so one draw call. No texture. No new shader program (`LbaMaterial`, as the cast).
  - It is fetched on demand (`loadStrider`), not at startup.
- **The gaits are procedural** (`src/game/mount94.js`), as the Dino-Fly's poses are:
  - `idle`: the breath, a glance, ear flicks, the tail swaying.
  - `walk`: a four-beat walk at 1.5 m/s.
  - `trot`: diagonal pairs at 3.4 m/s.
  - `gallop`: 6.2 m/s.
  - `stop`: the head lowers to sniff.
  - `kneel`: the body lowers 0.45 m for mounting and dismounting.
  - A `turn` input leans the body and turns the neck into the turn.
  - Gaits blend over 0.35 s.
  - `STRIDER_GAITS` gives each gait's cycle rate and stride, so the controller can match foot speed to ground speed.
  - `S.seat()` gives the rider's seat point in world space.

## (b) The Dino-Fly flies again: Baldino's harness and the flight's poses
- **The harness:** auxiliary wings made from the glider's spare parts.
  - On each side: a wooden spar over the wing's leading edge on two clamps, a strut from the saddle to the spar, and a
    canvas panel over the membrane with a hem.
  - A chest strap, a buckle, and side straps to the pommel.
  - Built by `tools/blender/dinofly_harness_poly.py` (Blender) on the Dino-Fly's own skeleton → `assets/poly/dinofly_harness.json`.
  - About 400 triangles, merged into the Dino-Fly's mesh at load (`polyrig94.js` `extra`): one mesh and one draw call,
    as the Dino-Fly alone (1240 → 1632 triangles). No new bones; the garden's sleeping Dino-Fly is unchanged.
- **The flight's poses** (`src/game/dinoflight94.js`):
  - `perch` (standing, wings half folded).
  - `takeoff` (1.6 s: a crouch, a push, big beats).
  - `beat` with `strength` 0..1: strong is ~2.2 beats a second at ±48°; tired is ~1.4 a second at ±26° with the wings
    drooping. The shoulder leads and the arm and hand follow.
  - `glide` (wings spread, the tips lifted).
  - `bank` −1..1: a roll of up to 24°, the wings differential, the head and tail into the turn.
  - `land` (1.4 s: the wings flare forward, nose up, legs reaching).
  - In the air the legs tuck back and the neck reaches forward.
- **The rider:** `F.seat()` gives the seat point. `RIDER_POSE` is Twinsen's riding pose for the cast's skeleton:
  astride, leaning forward, hands on the straps. In the pictures it is used on both mounts.

## Evidence
- Everything was in the game's own renderer on the GTX 1050 (headed Chrome, High), on Desert Island's sand.
- `captures/models-94/`:
  - `sheet.jpg`;
  - a still of every gait and flight state;
  - the strider's Blender views;
  - `models94-clips.webm` (960×540, every gait and state in turn, and a turntable of each), with `clips-marks.json`
    giving each clip's start in seconds.
- No page error. The script is the local agent's `hw94/models94.mjs`.
- **Not measured:** frame time at the busy Citadel square and on the UHD 630 (ORDER-93a asks for it before a merge).
  Both models are within a walker's budget by the static counts above. They are not in play yet, since no controller
  places them.

## Not done
- **(c) The Esmer shuttle in the hangar:** left for a later round. The order said "if time allows".
