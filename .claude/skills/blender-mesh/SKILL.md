---
name: blender-mesh
description: Model game-ready 3D assets in Blender with the mesh method (bmesh, box modelling, lathe, loft, sweep, bevel, inset, boolean, mirror) and take them all the way into the game - checked, previewed and exported. Use it for every new or improved model for LBA3 or a game in its style - props, furniture, machines, vehicles, statues, building parts, doors, lamps, rocks, items - and whenever someone says Blender, bpy, .blend, mesh, topology, normals, low-poly, "make a model", "this looks like toy blocks", "looks flat", or in Hebrew בלנדר, מודל, מש, תלת ממד, גם אם לא ביקשו במפורש סקיל. Characters start here too, for the rules they add.
---

# Mesh modelling in Blender

A model is finished when it reads at a glance from the game's camera and has been seen in the game. A good render in
Blender proves neither. So the work goes from the silhouette inwards, and the pictures are looked at on the way.

## Run Blender

| Where | How |
|---|---|
| Cloud, or no Blender installed | `python3.13 -m venv v && v/bin/pip install bpy==5.3.1`, then `v/bin/python model.py` (the 5.3 of the owner's PC; a few minutes to install, 5.2.3 works too). `import bpy` comes before `bmesh` and `mathutils`. |
| The owner's PC | through the bridge (`lba3/tools/blender-bridge/README.md`): one job at a time, writes only under `lba3/art/blender/`. Bare: `blender -b --factory-startup --python-exit-code 1 -P model.py -- args`. Without `--python-exit-code 1` a crashed script exits 0 and looks fine. |

`scripts/meshkit.py` holds the modelling helpers, the checks, the preview pictures and the export. Read its docstrings
before writing your own. `scripts/example_chest.py` is a whole model in 50 lines; copy its shape. Both run as they are.

```
python example_chest.py OUTDIR                              # .blend, two pictures, the game's .json
python meshkit.py check|preview|export FILE.blend --name x  # a model made by hand in Blender's window
```

The script is the source of a scripted model; the .blend is written by it. For a model shaped by hand, the .blend is
the source. Say which in the script's or the kit's first lines, or the next person edits the wrong one.

## The method

1. **Know what it is for.** Who uses it, where it stands, what the player does with it. Look at its neighbours in the
   game and take their colours, sizes and wear. If the thing exists in LBA1 or LBA2, measure proportions from the
   reference and build your own shapes: no original mesh, texture or picture goes in the repo.
2. **Block out the silhouette** in as few pieces as read: `box` (with `taper`), `lathe` for anything turned, `loft`
   for anything whose cross-section changes, `sweep` for ropes, pipes and branches. Exaggerate what makes it itself:
   a heavy lid, a lean, a fat foot. LBA's objects are caricatures. Test: filled in black, is it still clear what it is? Stop and preview here. Proportions that do not
   convince in grey will not be saved by detail.
3. **Give it thickness and depth.** Panels are `inset` with a negative depth, openings are cut with `subtract`, and
   straps, frames and rims are real pieces that lie *on* the surface or sink into it. A sheet with no thickness and a
   piece hovering 1 cm off its neighbour are the two faults players notice first.
4. **Bevel the edges the light meets** (6 to 20 mm, one segment). This is what separates a made object from toy
   blocks, and it is cheap. Bevel big parts, skip feet and undersides: bevels are where triangles go.
5. **Paint the faces.** Two to four tones of one colour per material, darker in recesses and lower down, one accent.
   Colours are per face, no textures. `export` bakes the soft shade into the corners.
6. **Spend triangles where the player looks.** Guide: a small item 100-250, a prop 200-600, a large machine 600-1500.
   Match the facet size of what stands beside it: one smooth, dense thing among faceted ones
   looks like it came from another game. Cut segments on round parts first (8 to 10 sides read as round at 13 m).
7. **Check, look, fix, repeat.** `finish()` does all three outputs. Open both pictures: the row (front, side, back,
   three-quarter beside a 1.94 m figure) for the shape, and `-game` for how small it really is on screen. Name what
   looks wrong before going on; the first version always has something.
8. **Put it in the game and look again** (below).

## What the game needs

- **Frame:** metres; the foot at z = 0 with the origin at its middle; the front at Blender's -y. (Game x, y, z =
  Blender x, z, -y.) A door's origin is its hinge, a wall lamp's its bracket: pass `floor=False` or `--hung`.
- **Kinds, not materials:** name materials only `wood`, `stone`, `metal`, `cloth`, `glass`. They are the game's shared
  materials, so pieces merge into a few draw calls. A new material costs a draw call in every frame it is seen.
  `glass` glows as a lamp does.
- **Collider:** `box_collider(...)` for anything solid, as big as what he would bump into, not as big as the overhang.
- **Spots:** `spot('flame', ...)` for every point the code needs, so that no number is copied into the code by hand.
- **Moving parts** (a lid, a door, a wheel) are separate pieces with the origin on their axis.

```js
import { makeKit } from './kitpack.js';
const KIT = makeKit('assets/poly/mykit.json', 'mykit');   // await KIT.load() once, when its region is built
const g = KIT.piece('chest');                             // a THREE.Group; g.userData: colliders, spots, bounds, tris
```

Place it as the region's other pieces are placed, add the colliders from `userData`, and keep the thing it replaces
behind a `?name=old` switch. Then take the game's own picture at the gameplay camera, before and after, same spot and
light, and report its triangles and draw calls. Say plainly which of these was done: exported, loaded in the game,
looked at, measured. If the owner has to choose, send the pictures, not a description.

## Faults, and what they come from

| In the game | Cause | Fix |
|---|---|---|
| holes, or faces seen only from behind | faces look inward; a mirrored transform | `done()` turns closed parts outward; the check names what is left |
| flicker | two faces in one place | sink one piece 5 mm into the other; never leave them flush |
| dark smears on flat faces | smooth shading over a hard edge | bevel it, or lower the kind's angle in `SMOOTH` |
| soft, melted look | everything smooth | `done()` keeps edges sharper than about 35 degrees hard |
| toy blocks | no bevel, one flat tone, realistic thin proportions | steps 2, 4 and 5 |
| floats or sinks | the origin | foot at z = 0, and look at `-game` |
| a boolean fails or leaves holes | an open or inside-out cutter, or coplanar faces | close it, let it stick out past both sides |

Blender 5 differs from most example code: no `use_auto_smooth`, no `BLENDER_EEVEE_NEXT` (it is `BLENDER_EEVEE`), no
`action.fcurves`, `export_scene.obj` is now `wm.obj_export`. Prefer `bmesh` and `bpy.data` to `bpy.ops`, which needs a
context that headless runs lack. When a name fails, list the real ones with `dir()` instead of guessing.

## Characters

Characters are not kits. Read `lba3/docs/BLENDER_ASSET_WORKFLOW.md` (section A) and
`.claude/agents/lba-blender-character-and-prop-artist.md` first. In short: the source is
`lba3/tools/blender/<name>_poly.py`, the bones and their names never change (the game animates them by name), at most
4 weights a point, clothes baked in the exact colours of the look, and no more triangles than the model has now.
Twinsen's hair is not to be touched. The method above (silhouette, thickness, look, fix) is the same.
