# ORDER-138 (docs/lba-maturity/PROPS-138.md): every prop kind in chapters 1-16 that still read as a code-built shape (a plain
# box, cylinder, sphere or wedge; a bare lathe), rebuilt in Blender with the props' budget (small 300, medium 600, large
# 1,200; a piece placed more than 20 times in a region at half), in the kit language of ORDER-122/126/130-135
# (kit122_poly.py's run(): the four shared materials, vertex colours with the soft AO, box colliders, named spots).
# One kit per region: the export's name says which (assets/poly/props138_<region>.json). Wired and placed by the cloud.
#   blender -b --factory-startup -P tools/blender/props138_poly.py -- assets/poly/props138_<region>.json [<work .blend>]
# The old makers each piece replaces, and their triangles, are in the report's table.
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit122_poly import (BLEND, OUT, PI, Piece, T, box, cyl, disc, grid, lathe, run, shade, sweep, torus)  # noqa: E402

SMALL, MEDIUM, LARGE = 300, 600, 1200
REGION = os.path.basename(OUT).replace('props138_', '').replace('.json', '')

# ---- palettes (each the old maker's own colours)
IRON, IRON_D = '#3a3d44', '#24262b'
WOOD_C, WOOD_CD = '#b07848', '#7a5030'          # town.js well's
STONE_C, STONE_CL = '#d8d4cc', '#ece8e0'        # Citadel's coping
TERRA, TERRA_D = '#c06a3a', '#8a4a2a'           # town.js pot
LEAF, LEAF_D = '#4f9a38', '#3a7a2a'
FLOWERS = ['#ff5a7a', '#ffd84a', '#ff8a3d', '#d06aff', '#ffffff']
TEAL, TEAL_D, TEAL_L = '#2c7f86', '#1f5a60', '#4aa0a6'
BRASS, BRASS_D = '#d8b060', '#a8803a'
D_WOOD, D_WOOD_D, D_WOOD_L = '#c8a070', '#6a4528', '#d8b888'   # desertdress.js
D_IRON, ROPE, ROPE_D = '#4a4440', '#d8c49a', '#b8a276'
D_RED, D_BLUE = '#c84a3a', '#2f6a9a'
PLANKS, PLANKS_D = '#d8b080', '#a88050'          # desertold.js crate
CANVAS = {'tentSand': ('#ecdcb4', '#cbb88e'), 'tentSage': ('#cfe3dc', '#a9c2b9')}
LINING = '#4a3a2c'
Z_STONE, Z_STONE_D = '#dcd8d4', '#b8b2ac'
CELADON, CELADON_D, BRONZE = '#78b0a6', '#5f9a86', '#b07a3a'
B_TIMBER, B_TIMBER_D, B_STONE, B_STONE_D = '#8a6a4a', '#6a4e36', '#cfc8bc', '#a8a094'
STRAW, STRAW_D = '#c8a878', '#9a7e54'


def plank_box(P, w, h, d, body, frame, x=0, y=0, z=0, ry=0.0, brace=True, grooves=2):
    """A plank crate: the body, battens up its four corners, bands round the top and the foot, a diagonal brace on the
    front and the back, the planks' grooves (thin dark strips)."""
    M = T(x, y, z, ry=ry)
    # the body's five faces as 2 x 2 grids (not one box): a middle vertex on each face that the battens do not shut in,
    # so the soft AO keeps the planks light (a box's only vertices sit inside the corner battens and go dark)
    hw, hd = w / 2, d / 2
    sides = [(lambda u, v: (-hw + u * w, v * h, hd), False), (lambda u, v: (-hw + u * w, v * h, -hd), True),
             (lambda u, v: (hw, v * h, hd - u * d), False), (lambda u, v: (-hw, v * h, hd - u * d), True),
             (lambda u, v: (-hw + u * w, h, hd - v * d), False)]
    for k, (fn, fl) in enumerate(sides):
        grid(P.wood, 2, 2, fn, body if k < 4 else shade(body, 1.08), M=M, flip=fl)
    t, e = 0.045, 0.012
    for sx in (-1, 1):
        for sz in (-1, 1):
            box(P.wood, t, h + 0.004, t, sx * (w / 2 - t / 2 + e / 2), -0.002, sz * (d / 2 - t / 2 + e / 2), frame, M=M)
    for yy in (0.0, h - t):
        for sz in (-1, 1):
            box(P.wood, w - 2 * t + 0.01, t, e, 0, yy, sz * (d / 2 + e / 2 - 0.002), frame, M=M)
        for sx in (-1, 1):
            box(P.wood, e, t, d - 2 * t + 0.01, sx * (w / 2 + e / 2 - 0.002), yy, 0, frame, M=M)
    if brace:
        L = math.hypot(w - 2 * t, h - 2 * t)
        a = math.atan2(h - 2 * t, w - 2 * t)
        for sz in (-1, 1):
            box(P.wood, L, t * 0.8, e, 0, h / 2 - t * 0.4, sz * (d / 2 + e / 2 - 0.002), frame, rz=a * sz, M=M)
    for k in range(grooves):
        yy = h * (k + 1) / (grooves + 1)
        for sz in (-1, 1):
            box(P.wood, w - 2 * t, 0.006, 0.004, 0, yy, sz * (d / 2 + 0.001), shade(body, 0.62), M=M)


def leaf_tuft(slot, x, y, z, s, col, n=4, seed=0):
    """A tuft of n leaves: each a thin bent blade (a grid one quad across, two along), both faces."""
    rng = random.Random(seed)
    for i in range(n):
        a = 2 * PI * i / n + rng.uniform(-0.3, 0.3)
        L, W, lean = s * rng.uniform(0.8, 1.1), s * 0.28, rng.uniform(0.5, 0.8)

        def f(u, v, a=a, L=L, W=W, lean=lean):
            r = v * L * lean
            hh = v * L * (1 - 0.35 * v)
            off = (u - 0.5) * W * math.sin(PI * min(1, v * 1.2 + 0.1))
            return (x + r * math.sin(a) + off * math.cos(a), y + hh, z + r * math.cos(a) - off * math.sin(a))
        grid(slot, 1, 2, f, col)
        grid(slot, 1, 2, f, shade(col, 0.8), flip=True)


def flower(slot, x, y, z, r, col, n=5):
    """A small flower head: a flat cup of petals round a darker heart (a three-row lathe)."""
    lathe(slot, [(0.0, -r * 0.3), (r, 0.0), (r * 0.7, r * 0.25), (0.0, r * 0.15)], n, col, M=T(x, y, z),
          colfun=lambda j, k: shade(col, 0.85) if j == 0 else (col if j == 1 else '#e8a020'))


# ==================================================================== CITADEL (town.js, island.js, architecture.js,
# towncart.js): the town's white stone, teal iron, terracotta, warm wood
def k_radio():
    """town.js radio (a box with a dial and two knobs, an aerial: ~120): a wireless set in a wooden case, a woven speaker
    cloth, a round tuning dial behind its glass, two knobs, a carrying handle, the aerial raised, four feet."""
    P = Piece('radio')
    W, H, D = 0.34, 0.22, 0.16
    box(P.wood, W, H, D, 0, 0.012, 0, '#8a3a2a', bev=0.014)
    box(P.cloth, 0.15, 0.13, 0.004, -0.07, 0.055, D / 2 + 0.001, '#d8c8a0')
    for k in range(3):
        box(P.wood, 0.15, 0.006, 0.006, -0.07, 0.075 + k * 0.035, D / 2 + 0.003, '#6a2a1e')
    torus(P.metal, 0.045, 0.006, 10, 3, BRASS, M=T(0.085, 0.13, D / 2 + 0.004))
    disc(P.stone, 0.042, 10, '#f0e6c8', M=T(0.085, 0.13, D / 2 + 0.002))
    box(P.metal, 0.004, 0.034, 0.002, 0.085, 0.115, D / 2 + 0.004, '#2a1a10', rz=0.5)
    for kx in (0.05, 0.12):
        cyl(P.metal, 0.016, 0.014, 0.02, kx, 0.05, D / 2, 6, '#2a2420', rx=PI / 2)
    sweep(P.metal, [(-0.1, H + 0.012, 0), (-0.09, H + 0.06, 0), (0.09, H + 0.06, 0), (0.1, H + 0.012, 0)], 0.008, 4, '#2a2420')
    sweep(P.metal, [(0.15, H + 0.01, -0.05), (0.2, H + 0.3, -0.07)], 0.004, 3, '#9a9aa0')
    for sx in (-1, 1):
        box(P.wood, 0.03, 0.012, D - 0.02, sx * 0.14, 0, 0, '#2a1a10')
    P.col(0, 0, 0, W, H + 0.02, D)
    return P


def k_well():
    """town.js well (a stone ring, two box posts, two roof slabs, a crank and bucket: ~560): a round well of dressed
    courses with a coping lip, two squared posts on stone pads, a shingled gable roof on its ridge beam, the windlass with
    the rope wound on it and its iron crank, the bucket hung on the rope. The water is its own piece (wellWater), so the
    game can still empty it (setWater). r 1.18, 2.9 m to the ridge."""
    P = Piece('well')
    R, Hw = 1.18, 0.78
    prof = [(R, 0.0), (R, 0.26), (R + 0.005, 0.27), (R, 0.52), (R + 0.005, 0.53), (R, Hw - 0.08), (R + 0.06, Hw - 0.06),
            (R + 0.06, Hw), (R - 0.2, Hw), (R - 0.2, Hw - 0.06), (R - 0.24, Hw - 0.08), (R - 0.24, 0.3)]
    lathe(P.stone, prof, 18, STONE_C, colfun=lambda j, k: (STONE_CL if j in (5, 6, 7) else
                                                           (shade(STONE_C, 0.9) if (j + k) % 2 else STONE_C)) if j < 8 else shade(STONE_C, 0.6))
    for sx in (-1, 1):
        box(P.stone, 0.3, 0.12, 0.3, sx * 0.98, Hw - 0.02, 0, STONE_CL, bev=0.02)
        box(P.wood, 0.14, 2.05, 0.14, sx * 0.98, Hw + 0.1, 0, WOOD_C, bev=0.015)
        box(P.wood, 0.05, 0.5, 0.05, sx * 0.98, Hw + 1.6, 0.1, WOOD_CD, rx=-0.55)
        box(P.wood, 0.05, 0.5, 0.05, sx * 0.98, Hw + 1.6, -0.1, WOOD_CD, rx=0.55)
    ridge = Hw + 2.15
    box(P.wood, 2.3, 0.1, 0.1, 0, ridge - 0.05, 0, WOOD_CD, bev=0.01)
    for sz in (-1, 1):
        for row in range(3):
            w_ = 0.36
            zz = sz * (0.16 + row * 0.27)
            yy = ridge + 0.02 - (0.16 + row * 0.27) * 0.72
            box(P.wood, 2.5, 0.05, w_, 0, yy, zz, '#a8442c' if row % 2 == 0 else '#8a3a24', bev=0.01, rx=sz * 0.62)
    cyl(P.wood, 0.03, 0.03, 0.12, 0, ridge + 0.02, 0, 6, '#6a2a1a')
    cyl(P.wood, 0.065, 0.065, 1.86, -0.93, Hw + 1.1, 0, 10, WOOD_CD, rz=-PI / 2)
    cyl(P.cloth, 0.085, 0.085, 0.42, -0.21, Hw + 1.1, 0, 10, '#d8c8a0', rz=-PI / 2)
    sweep(P.metal, [(1.05, Hw + 1.1, 0), (1.14, Hw + 1.1, 0), (1.14, Hw + 0.86, 0), (1.14, Hw + 0.86, 0.16)], 0.018, 5, IRON)
    cyl(P.cloth, 0.01, 0.01, 0.62, 0.1, Hw + 0.42, 0, 4, '#c8b890')
    lathe(P.wood, [(0.1, 0.0), (0.12, 0.2), (0.125, 0.2), (0.125, 0.17), (0.12, 0.17), (0.0, 0.02)], 10, WOOD_C,
          M=T(0.1, Hw + 0.2, 0), colfun=lambda j, k: IRON if j in (1, 2) else (WOOD_C if k % 2 else shade(WOOD_C, 0.85)))
    sweep(P.metal, [(-0.02, Hw + 0.4, 0), (0.1, Hw + 0.48, 0), (0.22, Hw + 0.4, 0)], 0.006, 4, IRON)
    P.col(0, 0, 0, 2.5, Hw, 2.5)
    P.spot('water', (0, 0.62, 0))
    P.spot('bucket', (0.1, Hw + 0.2, 0))
    return P


def k_well_water():
    P = Piece('wellWater')
    disc(P.stone, 0.92, 16, '#1a3a4a', M=T(0, 0.62, 0, rx=-PI / 2))
    return P


def k_flower_pot():
    """town.js pot (a 5-point lathe, a leaf blob, ball flowers): a terracotta pot with a rolled rim and a painted band,
    the soil, a tuft of leaves and three flowers on it."""
    P = Piece('flowerPot')
    prof = [(0.13, 0.0), (0.15, 0.015), (0.19, 0.24), (0.215, 0.25), (0.215, 0.32), (0.195, 0.32), (0.19, 0.29)]
    lathe(P.stone, prof, 9, TERRA, cap_bot=True, colfun=lambda j, k: '#e8d8b0' if j == 2 and k % 2 else (TERRA_D if j >= 4 else TERRA))
    disc(P.stone, 0.19, 8, '#4a3020', M=T(0, 0.28, 0, rx=-PI / 2))
    leaf_tuft(P.cloth, 0, 0.28, 0, 0.32, LEAF, n=5, seed=1)
    for i, (dx, dz, h) in enumerate([(0.05, 0.04, 0.5), (-0.06, 0.03, 0.44), (0.0, -0.07, 0.56)]):
        sweep(P.cloth, [(0, 0.28, 0), (dx, h, dz)], 0.006, 3, LEAF_D, caps=False)
        flower(P.cloth, dx, h, dz, 0.04, FLOWERS[i % len(FLOWERS)])
    P.col(0, 0, 0, 0.44, 0.34, 0.44)
    return P


def k_window_box():
    """architecture.js flowerBox (a plain wooden box, icosahedron leaves and flowers: ~290): a planked window box on two
    iron brackets, the soil, five tufts and five flowers. 1.0 m long: the cloud scales it along x to the window."""
    P = Piece('windowBox')
    L = 1.0
    box(P.wood, L, 0.16, 0.22, 0, 0, 0, '#9a6a40', bev=0.01)
    box(P.wood, L - 0.02, 0.005, 0.004, 0, 0.08, 0.111, '#6a4428')
    box(P.stone, L - 0.04, 0.02, 0.18, 0, 0.13, 0, '#4a3020')
    for sx in (-1, 1):
        sweep(P.metal, [(sx * 0.35, 0.0, 0.1), (sx * 0.35, 0.0, -0.11), (sx * 0.35, -0.12, -0.11)], 0.008, 3, IRON, caps=False)
    for i in range(5):
        x = -0.4 + i * 0.2
        leaf_tuft(P.cloth, x, 0.15, 0.0, 0.14, LEAF if i % 2 else LEAF_D, n=2, seed=10 + i)
        flower(P.cloth, x + 0.05, 0.27 + 0.03 * (i % 2), 0.03, 0.035, FLOWERS[i], n=4)
    P.spot('wall', (0, 0.08, -0.11))
    return P


def k_heat_post():
    """town.js heatPosts (8- and 10-sided cylinders, three plain collars, an open cup, the gem: ~300 + the gem): the warm
    stop's post: a stepped octagonal plinth, a fluted teal column, cast brass collars, the cup's open brazier grate round
    where the gem sits (the gem stays the game's own, it glows: spot 'gem'). 1.95 m, the old's size."""
    P = Piece('heatPost')
    lathe(P.metal, [(0.3, 0.0), (0.3, 0.08), (0.24, 0.1), (0.24, 0.2), (0.17, 0.24), (0.13, 0.3)], 8, TEAL_D, cap_top=True,
          colfun=lambda j, k: TEAL_D if j % 2 == 0 else TEAL)
    lathe(P.metal, [(0.1, 0.3), (0.085, 1.5)], 10, TEAL, colfun=lambda j, k: TEAL if k % 2 else TEAL_L)
    for yy, rr in ((0.32, 0.135), (0.9, 0.11), (1.48, 0.125)):
        lathe(P.metal, [(rr - 0.02, yy - 0.03), (rr, yy - 0.015), (rr, yy + 0.015), (rr - 0.02, yy + 0.03)], 10, BRASS,
              colfun=lambda j, k: BRASS if j == 1 else BRASS_D)
    cup = [(0.08, 1.5), (0.16, 1.62), (0.22, 1.72), (0.23, 1.76), (0.2, 1.76), (0.15, 1.66), (0.07, 1.58)]
    lathe(P.metal, cup, 10, BRASS, colfun=lambda j, k: BRASS_D if j >= 4 else BRASS)
    for k in range(6):
        a = k * PI / 3
        sweep(P.metal, [(0.2 * math.sin(a), 1.74, 0.2 * math.cos(a)), (0.13 * math.sin(a), 1.95, 0.13 * math.cos(a))], 0.012, 4, BRASS_D)
    P.col(0, 0, 0, 0.5, 1.8, 0.5)
    P.spot('gem', (0, 1.82, 0))
    return P


def k_cart_bench():
    """towncart.js cart-stop bench (a stone slab on two box legs): a stone seat with a rounded front on two cast-iron
    trestles with curled feet and a stretcher. 1.9 m."""
    P = Piece('cartBench')
    box(P.stone, 1.9, 0.07, 0.4, 0, 0.42, 0, '#d8ccb0', bev=0.025)
    for sx in (-1, 1):
        x = sx * 0.72
        sweep(P.metal, [(x, 0.42, 0.15), (x, 0.2, 0.12), (x, 0.03, 0.2), (x, 0.0, 0.24)], 0.022, 5, IRON)
        sweep(P.metal, [(x, 0.42, -0.15), (x, 0.2, -0.12), (x, 0.03, -0.2), (x, 0.0, -0.24)], 0.022, 5, IRON)
        box(P.metal, 0.05, 0.04, 0.36, x, 0.38, 0, IRON_D, bev=0.006)
    sweep(P.metal, [(-0.72, 0.16, 0), (0.72, 0.16, 0)], 0.015, 5, IRON_D)
    P.col(0, 0, 0, 1.9, 0.49, 0.42)
    P.spot('seat', (0, 0.49, 0))
    return P


def k_cart_post():
    """towncart.js cart-stop post (a 6-sided iron pole, two sign planes, a box cap): a cast-iron post on a fluted foot,
    collars, a frame for the stop's board (the game's own painted board planes go in it: spot 'board') and a finial."""
    P = Piece('cartPost')
    lathe(P.metal, [(0.11, 0.0), (0.11, 0.06), (0.08, 0.09), (0.065, 0.3), (0.05, 0.34)], 8, IRON, cap_top=True)
    cyl(P.metal, 0.04, 0.035, 1.9, 0, 0.32, 0, 8, IRON)
    for yy in (0.6, 1.62, 2.08):
        cyl(P.metal, 0.055, 0.055, 0.04, 0, yy, 0, 8, IRON_D)
    lathe(P.metal, [(0.05, 2.2), (0.06, 2.24), (0.035, 2.3), (0.045, 2.36), (0.0, 2.44)], 8, BRASS)
    for sz in (-1, 1):
        box(P.metal, 1.0, 0.03, 0.02, 0, 2.04, sz * 0.02, IRON_D)
        box(P.metal, 1.0, 0.03, 0.02, 0, 1.77, sz * 0.02, IRON_D)
    for sx in (-1, 1):
        box(P.metal, 0.03, 0.3, 0.06, sx * 0.5, 1.77, 0, IRON_D)
    sweep(P.metal, [(0.0, 1.66, 0), (0.25, 1.77, 0)], 0.01, 4, IRON)
    sweep(P.metal, [(0.0, 1.66, 0), (-0.25, 1.77, 0)], 0.01, 4, IRON)
    P.col(0, 0, 0, 0.22, 2.4, 0.22)
    P.spot('board', (0, 1.92, 0))
    return P


def k_awning_pole():
    """town.js awningCorner (an open 8-sided rod, a 10-sided foot, a knob, a ring): an iron awning pole on a turned foot,
    a collar, a ring at the top for the awning's corner and a ball finial. 2.0 m (the game scales it to the awning); the
    brace back to the wall stays the game's."""
    P = Piece('awningPole')
    lathe(P.metal, [(0.08, 0.0), (0.08, 0.03), (0.05, 0.06), (0.04, 0.16), (0.03, 0.2)], 10, IRON, cap_top=True)
    cyl(P.metal, 0.025, 0.025, 1.76, 0, 0.2, 0, 8, IRON)
    cyl(P.metal, 0.036, 0.036, 0.03, 0, 1.2, 0, 8, IRON_D)
    torus(P.metal, 0.06, 0.012, 10, 4, IRON_D, M=T(0, 1.9, 0, rx=PI / 2))
    lathe(P.metal, [(0.03, 1.96), (0.045, 2.0), (0.04, 2.04), (0.0, 2.08)], 8, BRASS)
    P.spot('corner', (0, 1.9, 0))
    return P


def k_fence_post():
    """island.js meshFence's post (three 8-sided cylinders): a teal fence post on a cast foot, collars where the rails
    meet it, a capped top. 2.2 m; the chain-link and the rails stay the game's."""
    P = Piece('fencePost')
    lathe(P.metal, [(0.2, 0.0), (0.2, 0.05), (0.13, 0.08), (0.09, 0.2), (0.07, 0.24)], 8, TEAL_D, cap_top=True)
    cyl(P.metal, 0.06, 0.055, 1.9, 0, 0.24, 0, 8, TEAL)
    for yy in (0.35, 2.0):
        cyl(P.metal, 0.075, 0.075, 0.06, 0, yy, 0, 8, TEAL_D)
    lathe(P.metal, [(0.075, 2.14), (0.085, 2.17), (0.05, 2.24), (0.0, 2.27)], 8, BRASS)
    return P


def k_bitt():
    """island.js mooringLine's bitt (one 8-sided cylinder, 0.3 m): a cast double bitt on a bolted plate, the two posts
    with flared heads and a crossbar, where the boat's line is made fast (spot 'rope')."""
    P = Piece('bitt')
    box(P.metal, 0.62, 0.04, 0.3, 0, 0, 0, IRON_D, bev=0.01)
    for sx in (-1, 1):
        lathe(P.metal, [(0.085, 0.04), (0.075, 0.1), (0.07, 0.25), (0.1, 0.29), (0.1, 0.33), (0.0, 0.34)], 8, IRON,
              M=T(sx * 0.18, 0, 0), colfun=lambda j, k: IRON_D if j >= 3 else IRON)
        for sz in (-1, 1):
            cyl(P.metal, 0.018, 0.018, 0.012, sx * 0.27, 0.04, sz * 0.1, 4, '#6a6a70')
    cyl(P.metal, 0.03, 0.03, 0.36, -0.18, 0.2, 0, 8, IRON_D, rz=-PI / 2)
    P.col(0, 0, 0, 0.62, 0.34, 0.3)
    P.spot('rope', (0.18, 0.22, 0))
    return P


# ==================================================================== DESERT (desertold.js, desertdress.js)
def k_old_crate():
    """desertold.js crate (a plain box: 44): a plank crate, its corner battens, top and foot bands, a brace, the planks'
    grooves. 0.8 m (the game's s 0.8; 0.7 scaled)."""
    P = Piece('oldCrate')
    plank_box(P, 0.8, 0.8, 0.8, PLANKS, PLANKS_D)
    P.col(0, 0, 0, 0.82, 0.8, 0.82)
    return P


def k_camp_crate():
    """desertdress.js crates (bevelled boxes 0.62 x 0.46 x 0.48, stacked in pairs): a supply crate with rope handles and a
    stencilled band. The game stacks them, as now."""
    P = Piece('campCrate')
    plank_box(P, 0.62, 0.46, 0.48, D_WOOD, D_WOOD_D, brace=False, grooves=1)
    for sx in (-1, 1):
        sweep(P.cloth, [(sx * 0.33, 0.3, -0.08), (sx * 0.36, 0.33, 0.0), (sx * 0.33, 0.3, 0.08)], 0.012, 4, ROPE, caps=False)
    box(P.cloth, 0.3, 0.07, 0.004, 0, 0.2, 0.248, D_RED)
    P.col(0, 0, 0, 0.62, 0.46, 0.48)
    return P


def k_stool():
    """desertdress.js stool (a 10-sided seat on three rods): a camp stool, a dished round seat with a rim, three splayed
    turned legs, a ring of stretchers."""
    P = Piece('stool')
    lathe(P.wood, [(0.0, 0.39), (0.2, 0.385), (0.205, 0.405), (0.18, 0.42), (0.0, 0.43)], 10, D_WOOD,
          colfun=lambda j, k: D_WOOD_L if j == 3 else D_WOOD_D)
    for k in range(3):
        a = k * 2 * PI / 3
        top = (0.12 * math.sin(a), 0.39, 0.12 * math.cos(a))
        bot = (0.21 * math.sin(a), 0.0, 0.21 * math.cos(a))
        sweep(P.wood, [top, bot], 0.02, 5, D_WOOD_D)
        a2 = a + 2 * PI / 3
        sweep(P.wood, [(0.17 * math.sin(a), 0.14, 0.17 * math.cos(a)), (0.17 * math.sin(a2), 0.14, 0.17 * math.cos(a2))], 0.01, 4, D_WOOD_D)
    P.col(0, 0, 0, 0.42, 0.43, 0.42)
    P.spot('seat', (0, 0.43, 0))
    return P


def k_drum(name, col):
    """desertdress.js drum (a 14-sided cylinder, three rims: ~220): a steel drum, rolled rims at the top and the foot, two
    rolling hoops, the lid's chime with its bung and vent, the paint worn at the rims."""
    P = Piece(name)
    prof = [(0.28, 0.0), (0.3, 0.02), (0.292, 0.04), (0.292, 0.28), (0.305, 0.3), (0.292, 0.32), (0.292, 0.56), (0.305, 0.58),
            (0.292, 0.6), (0.292, 0.84), (0.3, 0.86), (0.28, 0.88)]

    def cf(j, k):
        if j in (0, 1, 9, 10):
            return shade(col, 0.6)
        if j in (3, 4, 6, 7):
            return shade(col, 0.82)
        return col if k % 3 else shade(col, 0.93)
    lathe(P.metal, prof, 10, col, cap_bot=True, colfun=cf)
    disc(P.metal, 0.28, 10, shade(col, 0.9), M=T(0, 0.875, 0, rx=-PI / 2))
    cyl(P.metal, 0.03, 0.03, 0.015, 0.16, 0.87, 0.05, 6, '#8a8a8a')
    cyl(P.metal, 0.018, 0.018, 0.012, -0.15, 0.87, -0.06, 4, '#8a8a8a')
    P.col(0, 0, 0, 0.6, 0.88, 0.6)
    return P


def k_awning():
    """desertdress.js awn (one sloped quad on two rod posts): a striped canvas awning, sagging between its poles, a
    scalloped valance along the front, two poles with caps and their guy ropes pegged out. 2.5 x 1.45, 2.55 m high at the
    back (on the wall) to 2.1 m at the front. Red; the blue is the same piece recoloured (awningBlue)."""
    return _awning('awning', D_RED)


def k_awning_blue():
    return _awning('awningBlue', D_BLUE)


def _awning(name, stripe):
    P = Piece(name)
    W, D, yb, yf = 2.5, 1.45, 2.55, 2.1

    def cv(u, v):
        x = (u - 0.5) * W
        z = D * v
        y = yb + (yf - yb) * v - 0.06 * math.sin(PI * u) * math.sin(PI * v)
        return (x, y, z - D / 2)
    cols = lambda i, j: stripe if (i % 2 == 0) else '#f2e6cc'  # noqa: E731
    grid(P.cloth, 8, 3, cv, stripe, colfun=lambda u, v: stripe if int(u * 8 + 1e-6) % 2 == 0 else '#f2e6cc')
    grid(P.cloth, 8, 3, cv, shade(stripe, 0.7), flip=True, colfun=lambda u, v: shade(stripe, 0.7) if int(u * 8 + 1e-6) % 2 == 0 else '#c8bca2')
    del cols

    def val(u, v):
        x = (u - 0.5) * W
        drop = 0.16 + 0.06 * math.cos(u * PI * 16)
        return (x, yf - 0.005 - v * drop, D / 2 + 0.005)
    grid(P.cloth, 8, 1, val, stripe, colfun=lambda u, v: stripe if int(u * 8 + 1e-6) % 2 == 0 else '#f2e6cc')
    grid(P.cloth, 8, 1, val, shade(stripe, 0.7), flip=True)
    for sx in (-1, 1):
        x = sx * (W / 2 - 0.05)
        cyl(P.wood, 0.03, 0.026, yf + 0.06, x, 0, D / 2, 6, D_WOOD_D)
        cyl(P.wood, 0.045, 0.0, 0.08, x, yf + 0.06, D / 2, 6, D_IRON)
        sweep(P.cloth, [(x, yf + 0.02, D / 2), (x + sx * 0.3, 0.02, D / 2 + 0.9)], 0.007, 3, ROPE, caps=False)
        cyl(P.wood, 0.018, 0.012, 0.22, x + sx * 0.3, -0.05, D / 2 + 0.9, 4, D_WOOD_D, rx=0.3)
    P.col(-W / 2 + 0.05, 0, D / 2, 0.12, yf, 0.12)
    P.col(W / 2 - 0.05, 0, D / 2, 0.12, yf, 0.12)
    P.spot('wall', (0, yb, -D / 2))
    return P


def k_lantern_post():
    """desertdress.js lanternPost (a rod, an iron arm, a box lantern with a cone roof): a squared timber post on a foot,
    a scrolled iron bracket, the lantern hung from it: a pierced cap, four glass sides in an iron frame, a drip pan (its
    flame: spot 'lampFlame'). 2.1 m."""
    P = Piece('lanternPost')
    box(P.wood, 0.3, 0.1, 0.3, 0, 0, 0, D_WOOD_D, bev=0.02)
    box(P.wood, 0.1, 2.0, 0.1, 0, 0.1, 0, D_WOOD, bev=0.012)
    for sx in (-1, 1):
        box(P.wood, 0.05, 0.36, 0.05, sx * 0.1, 0.06, 0, D_WOOD_D, rz=sx * 0.6)
    cyl(P.wood, 0.07, 0.03, 0.08, 0, 2.1, 0, 4, D_WOOD_D, ry=PI / 4)
    sweep(P.metal, [(0.0, 1.95, 0.05), (0.0, 1.98, 0.35), (0.0, 1.94, 0.48)], 0.014, 4, D_IRON, caps=False)
    sweep(P.metal, [(0.0, 1.7, 0.05), (0.0, 1.8, 0.2), (0.0, 1.95, 0.3)], 0.01, 4, D_IRON, caps=False)
    hx, hy, hz = 0.0, 1.92, 0.48
    sweep(P.metal, [(hx, hy, hz), (hx, hy - 0.08, hz)], 0.006, 4, D_IRON, caps=False)
    cyl(P.metal, 0.11, 0.02, 0.1, hx, hy - 0.18, hz, 4, D_IRON, ry=PI / 4)
    box(P.stone, 0.14, 0.18, 0.14, hx, hy - 0.37, hz, '#ffe0a0')
    for sx in (-1, 1):
        for sz in (-1, 1):
            box(P.metal, 0.015, 0.2, 0.015, hx + sx * 0.07, hy - 0.38, hz + sz * 0.07, D_IRON)
    box(P.metal, 0.17, 0.02, 0.17, hx, hy - 0.4, hz, D_IRON)
    P.col(0, 0, 0, 0.3, 2.1, 0.3)
    P.spot('lampFlame', (hx, hy - 0.28, hz))
    return P


def _tent(name):
    """desertdress.js tent (a custom ridge tent of ~20 triangles, the guy ropes and pegs): a ridge tent of sagging canvas
    over low walls, lined darker inside, the back closed, the door flaps rolled and tied at the front, its two poles, the
    guy ropes pegged out. L 3.4, W 2.8, walls 1.4, ridge 2.3. The inside (bedroll, pillow, box, lamp) stays the game's."""
    P = Piece(name)
    cloth, cloth_d = CANVAS[name]
    L, W, hw, hr = 3.4, 2.8, 1.4, 2.3

    def roof(sz):
        def f(u, v):
            x = (u - 0.5) * L
            z = sz * W / 2 * (1 - v)
            y = hw + (hr - hw) * v - 0.05 * math.sin(PI * u) * math.sin(PI * v) * 2
            return (x, y, z)
        return f

    def wall(sz):
        def f(u, v):
            x = (u - 0.5) * L
            return (x, hw * v, sz * (W / 2 + 0.03 * math.sin(PI * v)))
        return f
    for sz in (-1, 1):
        flip = sz < 0
        grid(P.cloth, 6, 3, roof(sz), cloth, flip=flip, colfun=lambda u, v: cloth if int(u * 6 + 1e-6) % 2 else shade(cloth, 0.95))
        grid(P.cloth, 6, 3, roof(sz), LINING, flip=not flip)
        grid(P.cloth, 6, 1, wall(sz), cloth_d, flip=flip)
        grid(P.cloth, 6, 1, wall(sz), LINING, flip=not flip)

    def back(u, v):
        z = (u - 0.5) * W
        top = hw + (hr - hw) * (1 - abs(2 * u - 1))
        return (-L / 2, top * v, z)
    grid(P.cloth, 4, 3, back, cloth_d)
    grid(P.cloth, 4, 3, back, LINING, flip=True)

    def gable(u, v):
        z = (u - 0.5) * W * (1 - v) * 0.999
        return (L / 2, hw + (hr - hw) * v, z)
    grid(P.cloth, 4, 2, gable, cloth_d, flip=True)
    grid(P.cloth, 4, 2, gable, LINING)
    for sz in (-1, 1):
        def side(u, v, sz=sz):
            return (L / 2, hw * v, sz * (W / 2 - 0.45 * u))
        grid(P.cloth, 1, 1, side, cloth_d, flip=sz < 0)
        grid(P.cloth, 1, 1, side, LINING, flip=sz > 0)
        cyl(P.cloth, 0.07, 0.07, hw, L / 2 + 0.02, 0.0, sz * (W / 2 - 0.5), 6, cloth)
        sweep(P.cloth, [(L / 2 + 0.03, 0.9, sz * (W / 2 - 0.5) - 0.08), (L / 2 + 0.03, 0.9, sz * (W / 2 - 0.5) + 0.08)], 0.009, 3, ROPE)
    for sx in (-1, 1):
        x = sx * (L / 2 + 0.02)
        cyl(P.wood, 0.035, 0.03, hr + 0.12, x, 0, 0, 6, D_WOOD_D)
        sweep(P.cloth, [(x, hr + 0.05, 0), (x + sx * 1.2, 0.02, 0)], 0.008, 3, ROPE_D, caps=False)
        cyl(P.wood, 0.02, 0.012, 0.24, x + sx * 1.2, -0.06, 0, 4, D_WOOD_D, rz=-sx * 0.3)
        for sz in (-1, 1):
            ex, ez = sx * L * 0.3, sz * (W / 2 + 0.02)
            sweep(P.cloth, [(ex, hw, ez), (ex, 0.02, ez + sz * 0.9)], 0.007, 3, ROPE_D, caps=False)
            cyl(P.wood, 0.02, 0.012, 0.24, ex, -0.06, ez + sz * 0.9, 4, D_WOOD_D, rx=sz * 0.3)
    box(P.cloth, L + 0.2, 0.01, W + 0.2, 0, 0, 0, '#6a5a44')
    for sz in (-1, 1):
        P.col(0, 0, sz * W / 2, L, hw, 0.1)
    P.col(-L / 2, 0, 0, 0.1, hw, W)
    P.spot('door', (L / 2, 0, 0))
    return P


def k_tent_sand():
    return _tent('tentSand')


def k_tent_sage():
    return _tent('tentSage')


def k_tarp_heap():
    """The camp's covered equipment pile (a wedge: 10): a canvas tarp thrown over a heap of boxes and gear, its folds
    over the corners, two ropes across it pegged down, a corner turned back showing a crate. 1.6 x 1.2, 0.8 high."""
    P = Piece('tarpHeap')
    bumps = [(-0.4, -0.2, 0.75, 0.42), (0.25, 0.1, 0.8, 0.45), (0.45, -0.3, 0.5, 0.3), (-0.2, 0.35, 0.55, 0.35)]

    def hgt(x, z):
        h = 0.0
        for bx, bz, bh, br in bumps:
            d = max(abs(x - bx), abs(z - bz)) / br
            h = max(h, bh * max(0.0, 1 - d ** 4) ** 0.5)
        return h

    def f(u, v):
        x, z = (u - 0.5) * 1.8, (v - 0.5) * 1.4
        return (x, max(0.01, hgt(x, z)) + 0.015 * math.sin(u * 17 + v * 11), z)
    grid(P.cloth, 9, 7, f, '#7a8a5a', colfun=lambda u, v: '#7a8a5a' if (int(u * 9) + int(v * 7)) % 3 else '#6a7a4e')
    grid(P.cloth, 9, 7, f, '#4a5636', flip=True)
    for x in (-0.35, 0.35):
        sweep(P.cloth, [(x, 0.0, -0.8)] + [(x, hgt(x, z) + 0.02, z) for z in (-0.5, -0.2, 0.1, 0.4)] + [(x, 0.0, 0.8)], 0.01, 3, ROPE_D, caps=False)
        for sz in (-1, 1):
            cyl(P.wood, 0.02, 0.012, 0.2, x, -0.05, sz * 0.82, 4, D_WOOD_D)
    plank_box(P, 0.36, 0.3, 0.36, D_WOOD, D_WOOD_D, x=0.72, z=0.5, ry=0.4, brace=False, grooves=0)
    P.col(0, 0, 0, 1.7, 0.75, 1.3)
    return P


def k_sample_tray():
    """desertdress.js sampleTray (a wooden box, three gems): a sorting tray with dividers and its three cyan crystal
    samples, each in its compartment on a scrap of cloth."""
    P = Piece('sampleTray')
    box(P.wood, 0.5, 0.02, 0.3, 0, 0, 0, D_WOOD, bev=0.004)
    for sz in (-1, 1):
        box(P.wood, 0.5, 0.06, 0.015, 0, 0.02, sz * 0.143, D_WOOD_D)
    for sx in (-1, -0.33, 0.33, 1):
        box(P.wood, 0.015, 0.06, 0.27, sx * 0.243, 0.02, 0, D_WOOD_D)
    for i, x in enumerate((-0.165, 0.0, 0.165)):
        box(P.cloth, 0.12, 0.004, 0.2, x, 0.02, 0, '#e8dcc0')
        h = 0.07 + 0.02 * i
        lathe(P.stone, [(0.0, 0.024), (0.035, 0.03), (0.03, 0.024 + h * 0.6), (0.0, 0.024 + h)], 6, '#7ad8e8', M=T(x, 0, 0.0, rz=0.15 * (i - 1)),
              colfun=lambda j, k: '#9ae8f4' if k % 2 else '#5ab8d0')
    P.col(0, 0, 0, 0.5, 0.08, 0.3)
    return P


def k_pickaxe():
    """desertdress.js pickaxe (a rod and a box head): a miner's pick, a curved iron head with a point and a chisel, the
    ash handle with its wedge and a worn grip. It lies on the ground (its middle at the origin)."""
    P = Piece('pickaxe')
    cyl(P.wood, 0.02, 0.018, 0.85, -0.42, 0.025, 0, 6, D_WOOD, rz=-PI / 2)
    cyl(P.cloth, 0.023, 0.023, 0.16, -0.42, 0.025, 0, 6, '#6a4a30', rz=-PI / 2)
    head = [(0.38, 0.025, -0.28), (0.42, 0.04, -0.12), (0.44, 0.045, 0.0), (0.42, 0.04, 0.12), (0.38, 0.025, 0.28)]
    sweep(P.metal, head, 0.022, 5, D_IRON, rfun=lambda i: [0.25, 0.8, 1.2, 0.8, 0.45][i])
    box(P.metal, 0.06, 0.05, 0.06, 0.44, 0.02, 0, '#5a5450')
    P.col(0, 0, 0, 0.9, 0.08, 0.6)
    return P


def k_shovel():
    """desertdress.js shovel (a rod and a blade box): a shovel with a dished, pointed blade, its socket, the shaft and a
    D grip. It lies on the ground."""
    P = Piece('shovel')
    cyl(P.wood, 0.018, 0.018, 0.8, -0.45, 0.02, 0, 6, D_WOOD, rz=-PI / 2)
    sweep(P.wood, [(-0.45, 0.02, -0.06), (-0.55, 0.02, -0.06), (-0.58, 0.02, 0.0), (-0.55, 0.02, 0.06), (-0.45, 0.02, 0.06)], 0.012, 4, D_WOOD_D)
    cyl(P.metal, 0.024, 0.03, 0.12, 0.35, 0.02, 0, 6, D_IRON, rz=-PI / 2)

    def blade(u, v):
        x = 0.47 + v * 0.3 * (1 - 0.35 * abs(2 * u - 1) ** 2 * v)
        z = (u - 0.5) * 0.22 * (1 - 0.5 * v ** 3)
        return (x, 0.012 + 0.03 * (2 * u - 1) ** 2, z)
    grid(P.metal, 4, 3, blade, '#7a7470')
    grid(P.metal, 4, 3, blade, '#5a5450', flip=True)
    P.col(0, 0, 0, 1.0, 0.06, 0.25)
    return P


# ==================================================================== HAMALAYI (story/depth.js, wave5world.js)
def k_tin():
    """wave5world.js tin (a 14-sided cylinder, a brass lid): a lilac tin with rolled rims and a pressed band, its brass
    lid with a knob, the wire bail. (Its bob and wire stay the game's: spot 'bob'.)"""
    P = Piece('tin')
    lil, lil_d = '#a88ac8', '#7a62a0'
    lathe(P.metal, [(0.1, 0.0), (0.11, 0.008), (0.11, 0.06), (0.104, 0.065), (0.104, 0.09), (0.11, 0.095), (0.11, 0.15), (0.103, 0.155)], 10,
          lil, cap_bot=True, colfun=lambda j, k: lil_d if j in (0, 2, 3, 4, 6) else lil)
    lathe(P.metal, [(0.113, 0.145), (0.116, 0.15), (0.116, 0.175), (0.105, 0.185), (0.03, 0.19), (0.0, 0.205)], 10,
          BRASS, colfun=lambda j, k: BRASS_D if j in (0, 2) else BRASS)
    sweep(P.metal, [(-0.112, 0.12, 0), (-0.09, 0.26, 0), (0.0, 0.3, 0), (0.09, 0.26, 0), (0.112, 0.12, 0)], 0.004, 3, '#9a9aa0', caps=False)
    P.col(0, 0, 0, 0.24, 0.2, 0.24)
    P.spot('bob', (0.0, 0.3, 0))
    return P


def k_pack():
    """story/depth.js buildPack's leather pack (boxes, a roll): a leather pack standing against its frame, a flap with two
    buckled straps, side pockets, the red blanket roll strapped on top, the tin cup hung from a strap."""
    P = Piece('pack')
    L_, L_D = '#7a4a2a', '#4e2e1a'
    box(P.cloth, 0.42, 0.55, 0.24, 0, 0, 0, L_, bev=0.05)

    def flap(u, v):
        return ((u - 0.5) * 0.44, 0.56 - v * 0.26 * (1 - 0.15 * (2 * u - 1) ** 2), 0.125 + 0.01 * math.sin(PI * u) + 0.02 * v)
    grid(P.cloth, 4, 2, flap, L_D)
    grid(P.cloth, 4, 2, flap, shade(L_D, 0.7), flip=True)
    for sx in (-1, 1):
        box(P.cloth, 0.04, 0.4, 0.012, sx * 0.11, 0.18, 0.13, L_D)
        box(P.metal, 0.05, 0.04, 0.01, sx * 0.11, 0.26, 0.138, BRASS)
        box(P.cloth, 0.07, 0.22, 0.12, sx * 0.24, 0.06, 0, L_D, bev=0.02)
    cyl(P.cloth, 0.1, 0.1, 0.5, -0.25, 0.66, 0, 10, '#b0402e', rz=-PI / 2)
    for x in (-0.14, 0.14):
        torus(P.cloth, 0.105, 0.01, 10, 3, L_D, M=T(x, 0.66, 0, ry=PI / 2))
    lathe(P.metal, [(0.035, 0.0), (0.045, 0.07), (0.045, 0.075), (0.0, 0.004)], 8, '#9a9aa0', M=T(0.24, 0.3, 0.1))
    P.col(0, 0, 0, 0.5, 0.76, 0.3)
    return P


# ==================================================================== ZEELICH (zeelich.js)
def _plank(name, h, top, seed):
    """zeelich.js plank (a plain box per palisade plank): a weathered palisade plank, its top cut (pointed, slanted or
    rounded), the grain in two shades, two nails at the rail's height. Placed many times: half the small budget."""
    P = Piece(name)
    rng = random.Random(seed)
    w, d = 0.34, 0.08
    shp = {'point': [(-0.5, 0.0), (0.5, 0.0), (0.5, 0.85), (0.0, 1.0), (-0.5, 0.85)],
           'slant': [(-0.5, 0.0), (0.5, 0.0), (0.5, 0.9), (-0.5, 1.0)],
           'round': [(-0.5, 0.0), (0.5, 0.0), (0.5, 0.92), (0.3, 0.98), (0.0, 1.0), (-0.3, 0.98), (-0.5, 0.92)]}[top]
    pts = [(x * w, y * h) for x, y in shp]
    n = len(pts)
    v = [(x, y, d / 2) for x, y in pts] + [(x, y, -d / 2) for x, y in pts]
    f = [list(range(n)), [n + k for k in range(n)][::-1]]
    cols = ['#7a5434', '#5a3c24']
    for k in range(n):
        a, b = k, (k + 1) % n
        f.append([a, b, n + b, n + a][::-1])
        cols.append('#5a3c24')
    P.wood.add(v, f, '#7a5434', None, cols)
    for k in range(2):
        x = (rng.uniform(-0.3, 0.3)) * w
        box(P.wood, 0.012, h * rng.uniform(0.5, 0.8), 0.004, x, 0.05, d / 2 + 0.001, '#5a3c24')
    for sx in (-1, 1):
        cyl(P.metal, 0.009, 0.009, 0.006, sx * 0.09, 0.62, d / 2, 6, '#3a3430', rx=PI / 2)
    return P


def k_plank0():
    return _plank('plank0', 1.25, 'point', 1)


def k_plank1():
    return _plank('plank1', 1.15, 'slant', 2)


def k_plank2():
    return _plank('plank2', 1.35, 'round', 3)


# ==================================================================== ISLES (props-esmer.js: the Zeelich islands, also in
# Zeelich and Citadel): pale stone, teal, brass
def k_bin():
    """props-esmer.js bin (an octagonal lathe, two brass tori, a lid lathe, a slot box: ~460): a street bin, eight raised
    panels on a footed body, two brass bands, a domed lid with a handle and the slot under its brim. Teal (the game's
    default colour)."""
    P = Piece('bin')
    prof = [(0.27, 0.0), (0.29, 0.04), (0.29, 0.07), (0.28, 0.08), (0.3, 0.12), (0.3, 0.82), (0.31, 0.86), (0.31, 0.9)]
    lathe(P.metal, prof, 8, TEAL, colfun=lambda j, k: TEAL_D if j < 3 else (TEAL if k % 2 else TEAL_L) if j == 4 else TEAL_D)
    for yy in (0.2, 0.76):
        torus(P.metal, 0.305, 0.014, 16, 4, BRASS, M=T(0, yy, 0, rx=PI / 2))
    lathe(P.metal, [(0.32, 0.9), (0.33, 0.92), (0.3, 0.96), (0.22, 1.02), (0.1, 1.05), (0.0, 1.06)], 8, TEAL_D,
          colfun=lambda j, k: BRASS if j == 0 else TEAL_D)
    sweep(P.metal, [(-0.06, 1.05, 0), (-0.05, 1.1, 0), (0.05, 1.1, 0), (0.06, 1.05, 0)], 0.01, 4, BRASS)
    box(P.metal, 0.22, 0.05, 0.02, 0, 0.82, 0.295, '#14181c')
    P.col(0, 0, 0, 0.64, 1.06, 0.64)
    return P


def k_post():
    """props-esmer.js post (a 9-point lathe: ~130): a brass post, a stepped foot, a fluted shaft between two rings, the
    head's ball."""
    P = Piece('post')
    lathe(P.metal, [(0.15, 0.0), (0.15, 0.04), (0.12, 0.06), (0.1, 0.12), (0.075, 0.16), (0.075, 0.95), (0.095, 0.98), (0.095, 1.02),
                    (0.07, 1.04)], 10, BRASS, colfun=lambda j, k: BRASS_D if j in (0, 2, 6) else (BRASS if j != 4 or k % 2 else '#e8c880'))
    lathe(P.metal, [(0.0, 1.03), (0.07, 1.06), (0.09, 1.11), (0.07, 1.17), (0.0, 1.2)], 10, BRASS)
    P.col(0, 0, 0, 0.3, 1.2, 0.3)
    return P


def k_bollard():
    """props-esmer.js bollard (a 7-point lathe and a rope torus: ~260): a brass mooring bollard with a flared head and a
    waist, a rope's eye dropped over it and its tail hanging."""
    P = Piece('bollard')
    lathe(P.metal, [(0.22, 0.0), (0.22, 0.05), (0.17, 0.08), (0.14, 0.3), (0.13, 0.5), (0.2, 0.6), (0.21, 0.66), (0.16, 0.72), (0.0, 0.73)], 10,
          BRASS, colfun=lambda j, k: BRASS_D if j in (0, 1, 6) else BRASS)
    torus(P.cloth, 0.15, 0.025, 10, 4, '#c8a878', M=T(0, 0.42, 0, rx=PI / 2 - 0.12))
    sweep(P.cloth, [(0.0, 0.42, 0.16), (0.03, 0.25, 0.3), (0.05, 0.02, 0.42)], 0.024, 4, '#c8a878', caps=False)
    P.col(0, 0, 0, 0.48, 0.72, 0.48)
    return P


def k_jars():
    """props-esmer.js jars (three 8 x 10 lathes in the tile texture: ~480): three glazed jars of three sizes, each with a
    painted band, a rolled lip and a cloth or lid cover."""
    P = Piece('jars')
    glazes = [('#2f7f86', '#e8d8a8'), ('#c8763a', '#2f7f86'), ('#e8dcc0', '#c84a3a')]
    for i, ((x, z, s), (g, band)) in enumerate(zip([(-0.17, 0.02, 1.0), (0.15, -0.06, 0.8), (0.04, 0.17, 0.62)], glazes)):
        prof = [(0.11, 0.0), (0.16, 0.06), (0.18, 0.2), (0.16, 0.34), (0.1, 0.42), (0.09, 0.46), (0.11, 0.48), (0.1, 0.5)]
        lathe(P.stone, [(r * s, y * s) for r, y in prof], 9, g, M=T(x, 0, z), cap_bot=True,
              colfun=lambda j, k, b=band, g=g: b if j == 2 else (shade(g, 0.8) if j >= 5 else g))
        disc(P.cloth if i == 0 else P.stone, 0.1 * s, 9, '#f4e6c8' if i == 0 else shade(g, 0.7), M=T(x, 0.5 * s, z, rx=-PI / 2))
    P.col(0, 0, 0, 0.6, 0.5, 0.6)
    return P


def k_honey_jars():
    """props-esmer.js honeyJars (four 7 x 10 lathes with cloth caps): three amber honey jars, each with a cloth cap tied
    down with string (the string a band of the cap's edge)."""
    P = Piece('honeyJars')
    for i, (x, z, s) in enumerate([(-0.1, 0.05, 1.0), (0.1, 0.06, 0.9), (0.02, -0.1, 1.05)]):
        prof = [(0.06, 0.0), (0.08, 0.03), (0.08, 0.15), (0.06, 0.21)]
        lathe(P.stone, [(r * s, y * s) for r, y in prof], 7, '#f2a428', M=T(x, 0, z), cap_bot=True,
              colfun=lambda j, k: '#d88a18' if j in (0, 2) else '#f2a428')
        lathe(P.cloth, [(0.08 * s, 0.18 * s), (0.075 * s, 0.215 * s), (0.0, 0.25 * s)], 7, '#f4e6c8', M=T(x, 0, z),
              colfun=lambda j, k: '#f4e6c8' if j == 1 else '#8a6a42')
    P.col(0, 0, 0, 0.42, 0.27, 0.36)
    return P


def k_broken_col():
    """props-esmer.js brokenCol (a 5 x 10 lathe, the top cut on a slant): an old fluted column on its square plinth,
    broken off in a jagged edge, a fallen drum lying at its foot."""
    P = Piece('brokenCol')
    box(P.stone, 1.0, 0.24, 1.0, 0, 0, 0, Z_STONE_D, bev=0.03)
    lathe(P.stone, [(0.5, 0.24), (0.5, 0.3), (0.44, 0.34)], 16, Z_STONE)
    rng = random.Random(7)
    top = [1.98 + 0.16 * math.sin(k * 2 * PI / 16) + rng.uniform(-0.06, 0.06) for k in range(16)]
    lathe(P.stone, [(0.4, 0.34), (0.36, 1.0), (0.35, 1.76)], 16, Z_STONE, rfun=lambda a, r, y: r * (0.94 if int(a / (2 * PI) * 16 + 0.5) % 2 else 1.0),
          colfun=lambda j, k: Z_STONE if k % 2 else shade(Z_STONE, 0.9))
    verts = [(0.35 * math.sin(2 * PI * k / 16) * (0.94 if k % 2 else 1), 1.76, 0.35 * math.cos(2 * PI * k / 16) * (0.94 if k % 2 else 1)) for k in range(16)]
    vt = [(x, top[k], z) for k, (x, _, z) in enumerate(verts)]
    faces, cols = [], []
    for k in range(16):
        a, b = k, (k + 1) % 16
        faces.append([a, b, 16 + b, 16 + a])
        cols.append(Z_STONE if k % 2 else shade(Z_STONE, 0.9))
    faces.append(list(range(32, 48)))
    cols.append(shade(Z_STONE, 0.82))
    P.stone.add(verts + vt + vt, faces, Z_STONE, None, cols)  # the cap on its own vertices (the soft AO reads shared ones as shut in)
    lathe(P.stone, [(0.0, -0.3), (0.34, -0.3), (0.34, 0.3), (0.0, 0.3)], 12, Z_STONE, M=T(0.95, 0.34, 0.55, rz=PI / 2, ry=0.5),
          colfun=lambda j, k: shade(Z_STONE, 0.82) if j != 1 else (Z_STONE if k % 2 else shade(Z_STONE, 0.9)))
    P.col(0, 0, 0, 1.0, 2.2, 1.0)
    return P


def k_gas_bottles():
    """props-esmer.js gasBottles (four 10-sided cylinders with half spheres, a rust rack): four gas bottles standing in a
    rust-red rack, their shoulders and collars, valves with their hand wheels, a chain across."""
    P = Piece('gasBottles')
    RUST, RUST_D = '#8a6a5a', '#5e463a'
    for i in range(4):
        x = (i - 1.5) * 0.3
        c = '#d8c040' if i % 3 == 2 else '#c84a3a'
        lathe(P.metal, [(0.11, 0.0), (0.12, 0.03), (0.12, 0.88), (0.08, 1.0), (0.035, 1.05), (0.035, 1.1)], 8, c,
              M=T(x, 0, 0), cap_bot=True, colfun=lambda j, k, c=c: shade(c, 0.7) if j in (0, 4) else c)
        cyl(P.metal, 0.02, 0.02, 0.1, x, 1.1, 0, 4, BRASS)
        box(P.metal, 0.09, 0.012, 0.09, x, 1.2, 0, '#2a2a2a', ry=PI / 4)
    for yy in (0.3, 0.8):
        for sz in (-1, 1):
            box(P.metal, 1.3, 0.04, 0.03, 0, yy, sz * 0.14, RUST)
    for sx in (-1, 1):
        for sz in (-1, 1):
            box(P.metal, 0.04, 1.0, 0.04, sx * 0.63, 0, sz * 0.14, RUST_D)
    sweep(P.metal, [(-0.6, 0.6, 0.15), (0.0, 0.55, 0.16), (0.6, 0.6, 0.15)], 0.008, 3, '#6a6a70', caps=False)
    P.col(0, 0, 0, 1.32, 1.24, 0.32)
    return P


def k_rail_post():
    """props-esmer.js railRun's post (6-sided brass cylinders, every ~1.5 m): a brass rail post with a foot flange, a
    collar where each rail meets it and a ball on top. h 1.0; placed many times: half the small budget."""
    P = Piece('railPost')
    lathe(P.metal, [(0.07, 0.0), (0.07, 0.02), (0.035, 0.04), (0.03, 0.06)], 8, BRASS_D, cap_top=True)
    cyl(P.metal, 0.025, 0.025, 0.94, 0, 0.05, 0, 6, BRASS)
    for yy in (0.48, 0.98):
        cyl(P.metal, 0.036, 0.036, 0.04, 0, yy, 0, 6, BRASS_D)
    lathe(P.metal, [(0.0, 1.02), (0.035, 1.04), (0.04, 1.07), (0.0, 1.11)], 6, BRASS)
    return P


def k_railing_bay():
    """props-esmer.js railing (stone lathe posts with teal bands, two teal bevelled rails: one bay 1.7 m): a stone
    baluster post with its teal band and cap, and the bay's two rails to the next post. Placed many times (141 on
    Otringal): half the medium budget. The game's run puts one per bay and closes the last with a post."""
    P = Piece('railingBay')
    h = 1.3
    lathe(P.stone, [(0.12, 0.0), (0.12, 0.06), (0.09, 0.1), (0.075, 0.2), (0.07, h - 0.14), (0.09, h - 0.1), (0.11, h - 0.08), (0.11, h)],
          8, Z_STONE, cap_top=True, colfun=lambda j, k: TEAL if j == 5 else (Z_STONE_D if j in (0, 1) else Z_STONE))
    for yy in (0.42, 0.84):
        box(P.metal, 1.7, 0.05, 0.05, 0.85, yy * h, 0, TEAL, bev=0.012)
    box(P.metal, 1.7, 0.04, 0.09, 0.85, h - 0.02, 0, TEAL_D, bev=0.012)
    P.col(0.85, 0, 0, 1.7, h, 0.12)
    return P


def k_pole():
    """props-esmer.js pole (a stone lathe base, an 8-sided brass pole, a ball): a pole on a stepped stone base, brass rings
    up the shaft, a cleat for the halyard, a gilt ball on top (its pennant, when it has one, stays the game's: spot
    'flag'). 4.2 m."""
    P = Piece('pole')
    lathe(P.stone, [(0.3, 0.0), (0.3, 0.12), (0.24, 0.14), (0.24, 0.28), (0.16, 0.32), (0.1, 0.36)], 10, Z_STONE, cap_top=True,
          colfun=lambda j, k: Z_STONE_D if j % 2 == 0 else Z_STONE)
    cyl(P.metal, 0.05, 0.035, 3.85, 0, 0.35, 0, 8, BRASS)
    for yy in (0.4, 1.5, 3.0):
        cyl(P.metal, 0.06, 0.06, 0.04, 0, yy, 0, 8, BRASS_D)
    box(P.metal, 0.03, 0.12, 0.03, 0.06, 1.2, 0, BRASS_D)
    lathe(P.metal, [(0.0, 4.18), (0.08, 4.22), (0.09, 4.3), (0.07, 4.37), (0.0, 4.4)], 10, '#f0c860')
    P.col(0, 0, 0, 0.6, 4.2, 0.6)
    P.spot('flag', (0, 3.9, 0))
    return P


# ==================================================================== BALLASTRA (ballastra/look.js, gardens.js): pale
# stone, celadon glaze, terracotta, bronze, weathered timber
def k_bl_bollard():
    """look.js bollard (a 7 x 10 stone lathe and a rope torus: ~260): a stone bollard with a domed cap, a bronze band
    round its neck, a rope coiled at its foot."""
    P = Piece('blBollard')
    lathe(P.stone, [(0.2, 0.0), (0.2, 0.06), (0.16, 0.1), (0.15, 0.48), (0.17, 0.52), (0.18, 0.58), (0.14, 0.65), (0.0, 0.68)], 12,
          B_STONE, colfun=lambda j, k: BRONZE if j == 3 else (B_STONE_D if j in (0, 1) else B_STONE))
    torus(P.cloth, 0.21, 0.035, 12, 4, '#c8a878', M=T(0, 0.06, 0, rx=PI / 2))
    P.col(0, 0, 0, 0.46, 0.68, 0.46)
    return P


def k_bl_rail_bay():
    """look.js railRun's timber kind (box posts with caps, two box rails: one post every 1.6 m): a weathered post with a
    chamfered cap and its two rails, pegged, to the next post. Placed many times (81 in Ballastra's three places): half
    the medium budget."""
    P = Piece('blRailBay')
    box(P.wood, 0.12, 1.0, 0.12, 0, 0, 0, B_TIMBER, bev=0.012)
    lathe(P.wood, [(0.1, 1.0), (0.1, 1.03), (0.0, 1.1)], 4, B_TIMBER_D, M=T(ry=PI / 4))
    for yy in (0.45, 0.92):
        box(P.wood, 1.6, 0.07, 0.05, 0.8, yy, 0.07, B_TIMBER if yy > 0.5 else B_TIMBER_D, bev=0.01)
        cyl(P.wood, 0.012, 0.012, 0.02, 0.0, yy + 0.035, 0.095, 6, '#4a3a2a', rx=PI / 2)
    P.col(0.8, 0, 0.04, 1.6, 1.0, 0.16)
    return P


def k_bl_basket():
    """gardens.js basket (a 5 x 10 lathe, a half torus: ~120): a woven basket, its weave in alternating strands, a
    rolled rim, a bent handle, a few vegetables in it."""
    P = Piece('blBasket')
    prof = [(0.2, 0.0), (0.24, 0.04), (0.29, 0.12), (0.31, 0.2), (0.32, 0.28), (0.34, 0.33), (0.33, 0.35), (0.31, 0.34), (0.3, 0.29)]
    lathe(P.cloth, prof, 10, STRAW, cap_bot=True, colfun=lambda j, k: STRAW_D if j >= 5 else (STRAW if (j + k) % 2 else STRAW_D))
    sweep(P.wood, [(-0.31, 0.32, 0)] + [(-0.31 * math.cos(t), 0.33 + 0.28 * math.sin(t), 0) for t in (0.5, 1.0, 1.57, 2.14, 2.64)] + [(0.31, 0.32, 0)],
          0.014, 3, '#8a6a4a', caps=False)
    for i, (x, z, c) in enumerate([(-0.1, 0.05, '#c6684c'), (0.08, -0.06, '#e6b866'), (0.05, 0.12, '#7aa05a')]):
        lathe(P.stone, [(0.0, 0.0), (0.06, 0.02), (0.065, 0.06), (0.0, 0.1)], 5, c, M=T(x, 0.24, z))
    P.col(0, 0, 0, 0.66, 0.36, 0.66)
    return P


def k_ballast_pot():
    """look.js ballastPot (an 8 x 12 lathe, a bronze band and lug: ~200): a celadon storage pot with a crackled glaze,
    its shoulder band in bronze with two lugs, the rim, the ballast stones heaped inside."""
    P = Piece('ballastPot')
    prof = [(0.26, 0.0), (0.3, 0.03), (0.42, 0.24), (0.46, 0.42), (0.44, 0.56), (0.33, 0.73), (0.32, 0.8), (0.31, 0.82), (0.28, 0.8)]
    lathe(P.stone, prof, 10, CELADON, cap_bot=True, colfun=lambda j, k: BRONZE if j == 4 else (CELADON if (j * 3 + k) % 4 else CELADON_D))
    disc(P.stone, 0.29, 8, '#5a5048', M=T(0, 0.74, 0, rx=-PI / 2))
    rng = random.Random(4)
    for k in range(3):
        a = k * 2.1
        lathe(P.stone, [(0.0, 0.0), (0.08, 0.02), (0.07, 0.06), (0.0, 0.09)], 4, '#8a8278', M=T(0.14 * math.sin(a), 0.72, 0.14 * math.cos(a), ry=rng.uniform(0, 3)))
    for sx in (-1, 1):
        box(P.metal, 0.05, 0.08, 0.1, sx * 0.47, 0.46, 0, BRONZE)
    P.col(0, 0, 0, 0.92, 0.82, 0.92)
    return P


KITS = {
    'citadel': ([('town', [k_radio, k_well, k_well_water, k_flower_pot, k_window_box, k_heat_post, k_awning_pole]),
                 ('cart', [k_cart_bench, k_cart_post]),
                 ('harbour', [k_fence_post, k_bitt])],
                {'radio': SMALL, 'well': LARGE, 'wellWater': SMALL, 'flowerPot': SMALL, 'windowBox': SMALL, 'heatPost': MEDIUM,
                 'awningPole': SMALL, 'cartBench': MEDIUM, 'cartPost': MEDIUM, 'fencePost': SMALL, 'bitt': SMALL}),
    'desert': ([('village', [k_old_crate]),
                ('camp', [k_camp_crate, k_stool, lambda: k_drum('drumRed', D_RED), lambda: k_drum('drumBlue', D_BLUE),
                          k_awning, k_awning_blue, k_lantern_post, k_tent_sand, k_tent_sage, k_tarp_heap]),
                ('tools', [k_sample_tray, k_pickaxe, k_shovel])],
               {'oldCrate': SMALL, 'campCrate': SMALL, 'stool': SMALL, 'drumRed': SMALL, 'drumBlue': SMALL, 'awning': MEDIUM,
                'awningBlue': MEDIUM, 'lanternPost': MEDIUM, 'tentSand': LARGE, 'tentSage': LARGE, 'tarpHeap': MEDIUM,
                'sampleTray': SMALL, 'pickaxe': SMALL, 'shovel': SMALL}),
    'hamalayi': ([('pass', [k_tin, k_pack])], {'tin': SMALL, 'pack': MEDIUM}),
    'zeelich': ([('palisade', [k_plank0, k_plank1, k_plank2])], {'plank0': SMALL // 2, 'plank1': SMALL // 2, 'plank2': SMALL // 2}),
    'isles': ([('street', [k_bin, k_post, k_bollard, k_pole, k_rail_post, k_railing_bay]),
               ('goods', [k_jars, k_honey_jars, k_gas_bottles]),
               ('ruins', [k_broken_col])],
              {'bin': MEDIUM, 'post': SMALL, 'bollard': SMALL, 'pole': MEDIUM, 'railPost': SMALL // 2, 'railingBay': MEDIUM // 2,
               'jars': MEDIUM, 'honeyJars': SMALL, 'gasBottles': MEDIUM, 'brokenCol': MEDIUM}),
    'ballastra': ([('harbour', [k_bl_bollard, k_bl_rail_bay, k_ballast_pot]), ('gardens', [k_bl_basket])],
                  {'blBollard': SMALL, 'blRailBay': MEDIUM // 2, 'ballastPot': SMALL, 'blBasket': SMALL}),
}

if __name__ == '__main__':
    pieces, limit = KITS[REGION]
    run(pieces, limit, OUT, BLEND, order='ORDER-138', tag='props138_' + REGION)
