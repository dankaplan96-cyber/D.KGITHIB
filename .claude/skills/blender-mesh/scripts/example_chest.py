"""A worked example of the mesh method: a keepers' chest, 0.9 x 0.55 x 0.62 m.
    python example_chest.py OUTDIR        (or: blender -b --factory-startup --python-exit-code 1 -P example_chest.py -- OUTDIR)
"""
import math
import os
import sys

import bpy  # noqa: F401
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from meshkit import Mesh, box_collider, finish, reset, shade, spot  # noqa: E402

OUT = (sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])[0]
WOOD, IRON, BRASS = '#8a5a34', '#4a4d52', '#c8a050'
W, D, H, LID = 0.9, 0.55, 0.36, 0.24
reset()

# 1 the big shapes, in as few pieces as read from 13 m: a body a little wider at the top, a rounded lid
m = Mesh('wood')
body = m.box((W * 0.94, D * 0.94, H), at=(0, 0, 0.04), taper=1.06)
front = [f for f in body if f.normal.y < -0.9]
m.paint(body, WOOD)
m.paint(m.inset(front, 0.05, -0.018), shade(WOOD, 0.82))   # 2 depth where the eye goes: a sunk front panel
m.bevel(0.012)                                              # 3 the hard edges catch the light
arc = [(D * 0.52 * math.cos(math.pi * k / 6), LID * math.sin(math.pi * k / 6)) for k in range(7)]
lid = m.loft([[(x, y, H + 0.055 + z) for y, z in arc] for x in (-W / 2, W / 2)])
m.paint(lid, shade(WOOD, 1.1))
m.done('wood', WOOD)

# 4 the second material, only where it says something: straps, a lock
i = Mesh('metal')
for x in (-0.3, 0.3):
    i.paint(i.loft([[(xx, y * 1.03, H + 0.05 + z * 1.06) for y, z in arc] for xx in (x - 0.035, x + 0.035)]), IRON)
    # (the lower strap leans with the body's front, so it lies on it: a strap standing off reads as floating)
    i.paint(i.loft([[(x + sx, -D * f - sy, z) for sx, sy in ((-0.035, -0.01), (0.035, -0.01), (0.035, 0.014), (-0.035, 0.014))] for f, z in ((0.471, 0.05), (0.497, H + 0.03))]), IRON)
i.paint(i.box((0.13, 0.05, 0.15), at=(0, -D * 0.53, H - 0.055)), BRASS)
i.bevel(0.006)
for x in (-1, 1):
    for y in (-1, 1):
        i.paint(i.box((0.09, 0.09, 0.05), at=(x * W * 0.42, y * D * 0.4, 0)), IRON)
i.done('iron', IRON)

# 5 what the game needs beside the mesh
box_collider((W, D, H + LID), at=(0, 0, 0))
spot('lock', (0, -D * 0.56, H))
finish('example_chest', out=OUT + '/example_chest.json', blend=OUT + '/example_chest.blend', png=OUT + '/example_chest.png', budget=450)
