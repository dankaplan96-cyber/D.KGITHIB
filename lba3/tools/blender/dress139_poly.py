# ORDER-139 (docs/lba-maturity/DRESS-139.md): set dressing, what makes a place lived in. For each region of chapters 1-16,
# 12-13 pieces that are not in the game at all (checked against src/game: where the order's example already exists, such as
# the Hamalayi's woodpiles, sledges and prayer flags in props-mountain.js, another piece was made in its place). The props'
# budget (small 300, medium 600, large 1,200), in the kit language of 122/126/130-135/138 (kit122_poly.py's run()).
# One kit per region, named by the export (assets/poly/dress139_<region>.json). The cloud places them after the user
# approves the pictures; WHERE says where in the region each would sit.
#   blender -b --factory-startup -P tools/blender/dress139_poly.py -- assets/poly/dress139_<region>.json [<work .blend>]
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit122_poly import (BLEND, OUT, PI, Piece, T, box, cyl, disc, grid, lathe, run, shade, sweep, torus)  # noqa: E402
from props138_poly import (plank_box, leaf_tuft, flower, IRON, IRON_D, WOOD_C, WOOD_CD, STONE_C, STONE_CL, TERRA, TERRA_D,  # noqa: E402
                           LEAF, LEAF_D, FLOWERS, TEAL, TEAL_D, TEAL_L, BRASS, BRASS_D, D_WOOD, D_WOOD_D, D_WOOD_L, D_IRON,
                           ROPE, ROPE_D, D_RED, D_BLUE, PLANKS, PLANKS_D, Z_STONE, Z_STONE_D, CELADON, CELADON_D, BRONZE,
                           B_TIMBER, B_TIMBER_D, B_STONE, B_STONE_D, STRAW, STRAW_D)

SMALL, MEDIUM, LARGE = 300, 600, 1200
REGION = os.path.basename(OUT).replace('dress139_', '').replace('.json', '')
WHERE = {}      # piece -> where in its region it would sit (the report's table)
KITS = {}       # region -> ([(group, [makers])], {piece: limit})


def ball(slot, r, x, y, z, col, n=6, rows=3, M=None, sy=1.0, colfun=None):
    """A low ball (a lathe of rows rings): fruit, floats, buns."""
    prof = [(0.0, -r * sy)] + [(r * math.sin(PI * k / rows), -r * sy * math.cos(PI * k / rows)) for k in range(1, rows)] + [(0.0, r * sy)]
    lathe(slot, prof, n, col, M=(M if M is not None else T()) @ T(x, y + r * sy, z), colfun=colfun)


def sack(slot, x, z, w, h, col, ry=0.0, M=None):
    """A filled sack: a soft lathe, squared off by its ring count, tied at the neck."""
    prof = [(0.0, 0.0), (w * 0.42, 0.01), (w * 0.5, h * 0.3), (w * 0.46, h * 0.72), (w * 0.2, h * 0.9), (w * 0.12, h), (w * 0.16, h * 1.08), (0.0, h * 1.06)]
    lathe(slot, prof, 6, col, M=(M if M is not None else T()) @ T(x, 0, z, ry=ry),
          colfun=lambda j, k: shade(col, 0.8) if j in (4, 5) else (col if k % 2 else shade(col, 0.92)))


def legs4(slot, w, d, h, r, col, x=0, z=0, n=5, splay=0.0, M=None):
    """Four legs under a top at height h."""
    for sx in (-1, 1):
        for sz in (-1, 1):
            top = (x + sx * w / 2, h, z + sz * d / 2)
            bot = (x + sx * (w / 2 + splay), 0.0, z + sz * (d / 2 + splay))
            sweep(slot, [top, bot], r, n, col, M=M if M is not None else T())


def piece_set(region, groups, limits, where):
    KITS[region] = (groups, limits)
    WHERE.update(where)


def open_crate(slot, w, h, d, col, M, slats=2):
    """An open slatted crate: a board base, corner posts, two slats a side with gaps between."""
    box(slot, w, 0.02, d, 0, 0, 0, shade(col, 0.85), M=M)
    for sx in (-1, 1):
        for sz in (-1, 1):
            box(slot, 0.035, h, 0.035, sx * (w / 2 - 0.018), 0, sz * (d / 2 - 0.018), shade(col, 0.75), M=M)
    sh = h / (slats * 2)
    for k in range(slats):
        y = 0.02 + k * 2 * sh + sh * 0.3
        for sz in (-1, 1):
            box(slot, w, sh * 1.2, 0.012, 0, y, sz * (d / 2 + 0.002), col, M=M)
        for sx in (-1, 1):
            box(slot, 0.012, sh * 1.2, d - 0.04, sx * (w / 2 + 0.002), y, 0, col, M=M)


# ==================================================================== CITADEL (the home island and the Citadel's town)
C_FISH, C_FISH_D = '#b8c4cc', '#5a6a78'
ICE = '#e4f2f6'


def c_fish_ice():
    """A fishmonger's box of fish on crushed ice: a shallow wooden box, the ice heaped in it, four fish laid head to tail,
    a price card on a stick."""
    P = Piece('fishIce')
    M = T()
    W, D = 0.8, 0.5
    box(P.wood, W, 0.02, D, 0, 0, 0, '#8a5a34', M=M)
    for sz in (-1, 1):
        box(P.wood, W, 0.12, 0.02, 0, 0, sz * (D / 2 - 0.01), '#a06a3e', M=M)
    for sx in (-1, 1):
        box(P.wood, 0.02, 0.12, D - 0.04, sx * (W / 2 - 0.01), 0, 0, '#a06a3e', M=M)

    def ice(u, v):
        x, z = (u - 0.5) * (W - 0.05), (v - 0.5) * (D - 0.05)
        return (x, 0.07 + 0.025 * math.sin(u * 9.1) * math.sin(v * 7.3 + 1), z)
    grid(P.stone, 4, 3, ice, ICE, colfun=lambda u, v: ICE if (int(u * 4) + int(v * 3)) % 2 else '#cfe6ee', flip=True)
    prof = [(0.0, 0.0), (0.028, 0.03), (0.036, 0.1), (0.018, 0.2), (0.006, 0.23)]
    for i, (x, z, s) in enumerate([(-0.2, -0.12, 1.0), (0.12, -0.1, 1.1), (-0.12, 0.1, 0.95), (0.2, 0.12, 1.05)]):
        F = T(x + (0.11 if i % 2 else -0.11) * s, 0.1, z, rz=(PI / 2 if i % 2 else -PI / 2)) @ T(s=(s, s, s * 0.8))
        lathe(P.stone, prof, 5, C_FISH, M=F, colfun=lambda j, k: C_FISH_D if k in (0, 1) else C_FISH)

        def tail(u, v):
            return (0.0, 0.215 + v * 0.06, (u - 0.5) * 0.08 * (0.4 + v))
        grid(P.stone, 1, 1, tail, C_FISH_D, M=F)
        grid(P.stone, 1, 1, tail, C_FISH_D, M=F, flip=True)
    cyl(P.wood, 0.006, 0.006, 0.18, 0.3, 0.06, 0.2, 4, '#6a4a30')
    box(P.cloth, 0.1, 0.06, 0.006, 0.3, 0.22, 0.2, '#f4ecd8')
    box(P.cloth, 0.06, 0.012, 0.002, 0.3, 0.245, 0.204, '#c84a3a')
    P.col(0, 0, 0, W, 0.14, D)
    return P


def c_bread_tray():
    """A baker's board of the morning's bread: a rimmed tray with a cloth on it, three long loaves scored on top, three
    round buns, two thin sticks of bread."""
    P = Piece('breadTray')
    box(P.wood, 0.7, 0.025, 0.45, 0, 0, 0, '#b07a48')
    for sz in (-1, 1):
        box(P.wood, 0.7, 0.04, 0.015, 0, 0.0, sz * 0.218, '#8a5a34')
    box(P.cloth, 0.6, 0.006, 0.38, 0, 0.025, 0, '#f2e8d4')
    LOAF, LOAF_D = '#c98a48', '#a8662e'
    for x, z in ((-0.17, -0.09), (0.0, -0.1), (0.17, -0.08)):
        ball(P.stone, 0.055, 0, 0.03, 0, LOAF, n=6, rows=3, M=T(x, 0, z, ry=0.2) @ T(s=(1.0, 0.85, 2.0)),
             colfun=lambda j, k: LOAF_D if j == 2 and k % 2 else LOAF)
    for x, z in ((-0.16, 0.1), (-0.05, 0.12), (0.06, 0.09)):
        ball(P.stone, 0.045, x, 0.03, z, '#d89a58', n=5, rows=2, sy=0.75)
    for k in range(2):
        cyl(P.stone, 0.022, 0.018, 0.5, 0.25 - k * 0.05, 0.05, -0.2 + k * 0.03, 5, '#d8a868', rx=PI / 2)
    P.col(0, 0, 0, 0.7, 0.12, 0.45)
    return P


def c_fruit_crates():
    """Two open crates of fruit, one set on the other askew: red apples in the lower, oranges heaped in the top one."""
    P = Piece('fruitCrates')
    for i, (y, ry, fc) in enumerate(((0.0, 0.0, ('#c8382a', '#e85a3a')), (0.3, 0.25, ('#f09030', '#ffb040')))):
        M = T(0.03 * i, y, 0.02 * i, ry=ry)
        open_crate(P.wood, 0.55, 0.28, 0.38, '#c8a070', M)
        rng = random.Random(3 + i)
        for k in range(6):
            x, z = -0.17 + (k % 3) * 0.17, -0.08 + (k // 3) * 0.16
            ball(P.stone, 0.045, x + rng.uniform(-0.02, 0.02), 0.2 + rng.uniform(0, 0.03), z, fc[k % 2], n=5, rows=2, M=M)
    P.col(0, 0, 0, 0.6, 0.58, 0.42)
    return P


def c_net_frame():
    """A fishing net hung to dry on a frame of two posts and a pole: the net sags in folds, its floats along the top edge,
    a stool with the mending needle in front."""
    P = Piece('netFrame')
    W, H = 2.4, 1.9
    for sx in (-1, 1):
        box(P.wood, 0.09, H, 0.09, sx * W / 2, 0, 0, '#7a5a3a')
        sweep(P.wood, [(sx * W / 2, 1.0, 0.0), (sx * W / 2, 0.0, 0.5)], 0.03, 4, '#6a4a30')
    cyl(P.wood, 0.035, 0.035, W + 0.3, -W / 2 - 0.15, H - 0.05, 0, 6, '#8a6a44', rz=-PI / 2)
    NET = '#8a7a58'

    def net(u, v):
        x = (u - 0.5) * (W - 0.2)
        return (x, H - 0.08 - v * 1.45 + 0.12 * math.sin(u * PI) * v, 0.06 * math.sin(u * 13) * v + 0.02)
    grid(P.cloth, 10, 5, net, NET, colfun=lambda u, v: NET if (int(u * 10) + int(v * 5)) % 2 else '#5e5038')
    grid(P.cloth, 10, 5, net, shade(NET, 0.75), flip=True)
    for k in range(5):
        ball(P.cloth, 0.04, -0.9 + k * 0.45, H - 0.14, 0.04, '#e8a030' if k % 2 else '#d84a30', n=5, rows=2)
    box(P.wood, 0.32, 0.04, 0.24, 0.5, 0.36, 0.7, '#8a6a44')
    legs4(P.wood, 0.24, 0.16, 0.36, 0.015, '#6a4a30', x=0.5, z=0.7, n=4)
    box(P.wood, 0.14, 0.012, 0.03, 0.5, 0.4, 0.7, '#d8c49a')
    P.col(-W / 2, 0, 0, 0.12, H, 0.12)
    P.col(W / 2, 0, 0, 0.12, H, 0.12)
    return P


def c_news_bench():
    """A slatted park bench on cast-iron ends with arms, a folded newspaper left on the seat and a coffee cup by it."""
    P = Piece('newsBench')
    L = 1.6
    for k in range(4):
        box(P.wood, L, 0.03, 0.09, 0, 0.42, -0.16 + k * 0.105, '#a8703e')
    for k in range(3):
        box(P.wood, L, 0.08, 0.025, 0, 0.55 + k * 0.12, -0.26 - k * 0.02, '#a8703e', rx=-0.15)
    for sx in (-1, 1):
        x = sx * (L / 2 - 0.12)
        sweep(P.metal, [(x, 0.0, 0.22), (x, 0.42, 0.18), (x, 0.42, -0.2), (x, 0.9, -0.3), (x, 0.0, -0.26)], 0.02, 4, IRON)
        sweep(P.metal, [(x, 0.42, 0.18), (x, 0.66, 0.16), (x, 0.66, -0.2)], 0.018, 4, IRON)
    PAPER, INK = '#ece6d6', '#8a8478'

    def page(u, v, lift=0.0):
        return (-0.35 + u * 0.3, 0.452 + lift * v * 0.04, -0.05 + v * 0.22)
    grid(P.cloth, 2, 1, page, PAPER, colfun=lambda u, v: PAPER if u < 0.5 else '#e0d8c4', flip=True)
    grid(P.cloth, 2, 1, lambda u, v: (-0.33 + u * 0.27, 0.458 + 0.03 * v, -0.04 + v * 0.18), INK,
         colfun=lambda u, v: INK if u < 0.5 else PAPER, flip=True)
    lathe(P.stone, [(0.0, 0.0), (0.035, 0.0), (0.04, 0.09), (0.036, 0.09)], 6, '#f4f0e8', M=T(0.2, 0.45, 0.02),
          colfun=lambda j, k: '#c84a3a' if j == 1 and k % 2 else '#f4f0e8')
    P.col(0, 0, -0.02, L, 0.9, 0.5)
    P.spot('seat', (0.3, 0.45, 0.0))
    return P


def c_milk_cans():
    """Three milk churns at the dairy's door, their carrying handles up, one with its lid off."""
    P = Piece('milkCans')
    prof = [(0.12, 0.0), (0.13, 0.02), (0.13, 0.36), (0.07, 0.48), (0.07, 0.56), (0.085, 0.58)]
    for i, (x, z, s) in enumerate(((-0.15, 0.0, 1.0), (0.15, 0.03, 0.95), (0.0, 0.26, 1.05))):
        lathe(P.metal, [(r * s, y * s) for r, y in prof], 6, '#c8ccd0', M=T(x, 0, z), cap_bot=True,
              colfun=lambda j, k: '#8a9096' if j in (0, 3) else '#c8ccd0')
        sweep(P.metal, [(x - 0.09 * s, 0.42 * s, z), (x, 0.5 * s, z), (x + 0.09 * s, 0.42 * s, z)], 0.008, 3, '#8a9096', caps=False)
    lathe(P.metal, [(0.09, 0.58), (0.08, 0.6), (0.0, 0.62)], 7, '#a8aeb4', M=T(-0.15, 0, 0))
    lathe(P.metal, [(0.085, 0.56), (0.075, 0.58), (0.0, 0.6)], 7, '#a8aeb4', M=T(0.15, 0, 0.03))
    P.col(0, 0, 0.1, 0.6, 0.6, 0.5)
    return P


def c_bottle_crate():
    """A wire crate of milk bottles left on a doorstep: six glass bottles with foil caps in a galvanised crate."""
    P = Piece('bottleCrate')
    W, D = 0.36, 0.24
    box(P.metal, W, 0.012, D, 0, 0, 0, '#9aa0a6')
    for sz in (-1, 1):
        box(P.metal, W, 0.06, 0.008, 0, 0.1, sz * D / 2, '#9aa0a6')
    for sx in (-1, 1):
        box(P.metal, 0.008, 0.16, D, sx * W / 2, 0, 0, '#9aa0a6')
    prof = [(0.03, 0.0), (0.032, 0.12), (0.016, 0.18), (0.016, 0.2)]
    for k in range(6):
        x, z = -0.11 + (k % 3) * 0.11, -0.055 + (k // 3) * 0.11
        lathe(P.stone, prof, 5, '#f4f4ee', M=T(x, 0.012, z), cap_top=True,
              colfun=lambda j, k2, k=k: ('#d84a30' if k % 2 else '#e8c040') if j == 2 else '#f4f4ee')
    P.col(0, 0, 0, W, 0.22, D)
    return P


def c_flower_buckets():
    """A florist's stand: three zinc buckets of cut flowers on a stepped wooden stand, the bunches in three colours."""
    P = Piece('flowerBuckets')
    box(P.wood, 0.9, 0.2, 0.35, 0, 0, 0, '#8a6a44')
    box(P.wood, 0.9, 0.42, 0.3, 0, 0, -0.32, '#7a5a3a')
    prof = [(0.1, 0.0), (0.12, 0.02), (0.14, 0.24), (0.145, 0.26)]
    for i, (x, y, z) in enumerate(((-0.28, 0.2, 0.0), (0.28, 0.2, 0.0), (0.0, 0.42, -0.32))):
        lathe(P.metal, prof, 8, '#a8b0b4', M=T(x, y, z), cap_bot=True, colfun=lambda j, k: '#8a9296' if j == 2 else '#a8b0b4')
        rng = random.Random(i)
        for k in range(3):
            a = k * 2.1 + i
            tip = (x + 0.06 * math.sin(a), y + 0.5 + rng.uniform(0, 0.08), z + 0.06 * math.cos(a))
            sweep(P.cloth, [(x, y + 0.1, z), tip], 0.008, 3, LEAF_D, caps=False)
            flower(P.cloth, tip[0], tip[1], tip[2], 0.05, FLOWERS[(i * 2 + k) % len(FLOWERS)], n=4)
    P.col(0, 0, -0.15, 0.9, 0.5, 0.65)
    return P


def c_broom_bucket():
    """A bucket, a broom and a dustpan left by a shop door: the broom leans on the wall, its bristles splayed."""
    P = Piece('broomBucket')
    lathe(P.metal, [(0.11, 0.0), (0.12, 0.02), (0.14, 0.24), (0.145, 0.26)], 8, '#7a9aa8', cap_bot=True,
          colfun=lambda j, k: '#5a7a88' if j == 2 else '#7a9aa8')
    sweep(P.metal, [(-0.14, 0.24, 0), (0.0, 0.36, 0), (0.14, 0.24, 0)], 0.005, 3, '#5a5a5a', caps=False)
    cyl(P.wood, 0.014, 0.014, 1.2, 0.3, 0.12, -0.1, 5, '#a8703e', rx=-0.2)
    lathe(P.cloth, [(0.0, 0.0), (0.09, 0.02), (0.07, 0.16), (0.02, 0.2)], 6, '#c8a060', M=T(0.3, 0.0, -0.04) @ T(s=(1.0, 1.0, 0.45)),
          colfun=lambda j, k: '#a8804a' if j == 2 else '#c8a060')
    box(P.metal, 0.22, 0.008, 0.2, -0.3, 0, 0.05, '#4a6a4a')
    box(P.metal, 0.22, 0.06, 0.008, -0.3, 0, -0.05, '#4a6a4a')
    cyl(P.metal, 0.01, 0.01, 0.18, -0.3, 0.04, -0.05, 4, '#2a2a2a', rx=-PI / 2 - 0.2)
    P.col(0, 0, 0, 0.3, 0.3, 0.3)
    P.spot('wall', (0.3, 1.2, -0.25))
    return P


def c_menu_board():
    """A café's A-frame chalkboard: two framed slates hinged at the top, the day's dishes chalked on them under a painted
    heading."""
    P = Piece('menuBoard')
    H, W = 0.95, 0.55
    for sz in (-1, 1):
        M = T(0, 0, sz * 0.19, rx=-sz * 0.2)
        box(P.wood, W, H, 0.03, 0, 0, sz * 0.0, '#6a4428', M=M)
        box(P.stone, W - 0.08, H - 0.12, 0.004, 0, 0.06, sz * 0.017, '#2a302c', M=M)
        box(P.cloth, W - 0.14, 0.07, 0.003, 0, H - 0.17, sz * 0.02, '#e8a030', M=M)
        for k in range(4):
            box(P.cloth, (W - 0.2) * (0.9 - 0.15 * (k % 2)), 0.018, 0.003, -0.02 * (k % 2), H - 0.3 - k * 0.12, sz * 0.02, '#e8e8e0', M=M)
    P.col(0, 0, 0, W, H, 0.4)
    return P


def c_cafe_table():
    """A café table outside a door: a round marble top on a cast-iron pedestal, two bistro chairs, a coffee cup on its
    saucer."""
    P = Piece('cafeTable')
    lathe(P.stone, [(0.33, 0.71), (0.35, 0.72), (0.34, 0.74), (0.0, 0.74)], 12, '#ece8e0', colfun=lambda j, k: '#d8d4cc' if j < 2 else '#ece8e0')
    cyl(P.metal, 0.03, 0.03, 0.66, 0, 0.05, 0, 6, IRON)
    lathe(P.metal, [(0.22, 0.0), (0.2, 0.03), (0.06, 0.07), (0.03, 0.08)], 8, IRON_D)
    for sx in (-1, 1):
        cx = sx * 0.6
        lathe(P.wood, [(0.0, 0.43), (0.21, 0.43), (0.2, 0.46), (0.0, 0.46)], 8, '#a8703e', M=T(cx, 0, 0))
        for k in range(4):
            a = k * PI / 2 + PI / 4
            sweep(P.metal, [(cx + 0.12 * math.sin(a), 0.43, 0.12 * math.cos(a)), (cx + 0.17 * math.sin(a), 0.0, 0.17 * math.cos(a))], 0.012, 4, IRON)
        bx = cx + sx * 0.18
        sweep(P.metal, [(bx, 0.45, -0.13), (bx + sx * 0.04, 0.85, -0.1), (bx + sx * 0.04, 0.85, 0.1), (bx, 0.45, 0.13)], 0.014, 4, IRON)
    lathe(P.stone, [(0.065, 0.755), (0.06, 0.745), (0.0, 0.745)], 8, '#f4f0e8')
    lathe(P.stone, [(0.0, 0.75), (0.032, 0.75), (0.036, 0.81), (0.033, 0.81)], 6, '#f4f0e8', M=T(0.0, 0.0, 0.0))
    P.col(0, 0, 0, 0.7, 0.74, 0.7)
    P.col(-0.6, 0, 0, 0.4, 0.46, 0.4)
    P.col(0.6, 0, 0, 0.4, 0.46, 0.4)
    return P


def c_wash_tub():
    """A wooden washtub on the step, a ribbed washboard standing in it, a bar of soap, the wet linen heaped in the water."""
    P = Piece('washTub')
    prof = [(0.3, 0.0), (0.32, 0.02), (0.36, 0.3), (0.37, 0.32), (0.34, 0.32), (0.31, 0.06)]
    lathe(P.wood, prof, 10, '#a07048', cap_bot=True, colfun=lambda j, k: IRON if j in (0, 2) else ('#a07048' if k % 2 else '#8a5e3a'))
    disc(P.stone, 0.33, 10, '#9ab8c4', M=T(0, 0.24, 0, rx=-PI / 2))

    def linen(u, v):
        a, r = u * 2 * PI, 0.06 + v * 0.22
        return (r * math.cos(a), 0.25 + 0.05 * math.sin(u * 11) * (1 - v), r * math.sin(a))
    grid(P.cloth, 5, 2, linen, '#f0ece0', colfun=lambda u, v: '#f0ece0' if int(u * 5) % 2 else '#c8d8e8')
    M = T(-0.12, 0.05, -0.12, rx=-0.35)
    box(P.wood, 0.34, 0.6, 0.03, 0, 0, 0, '#b88a58', M=M)
    grid(P.metal, 1, 6, lambda u, v: (-0.13 + u * 0.26, 0.12 + v * 0.36, 0.017 + 0.006 * (int(v * 12) % 2)), '#b8bcc0', M=M)
    box(P.stone, 0.08, 0.03, 0.05, 0.2, 0.32, 0.18, '#e8d8a8')
    P.col(0, 0, 0, 0.74, 0.32, 0.74)
    return P


def c_poster_column():
    """An advertising column on a corner: a stepped stone foot, the drum pasted with posters (a concert, a ferry
    timetable, a circus), a green iron dome and a finial."""
    P = Piece('posterColumn')
    lathe(P.stone, [(0.5, 0.0), (0.5, 0.12), (0.44, 0.16), (0.44, 0.24)], 12, STONE_C, cap_top=True,
          colfun=lambda j, k: shade(STONE_C, 0.85) if j == 1 else STONE_C)
    lathe(P.stone, [(0.42, 0.24), (0.42, 0.7), (0.42, 1.5), (0.42, 2.3)], 12, '#e0d8c8')
    lathe(P.metal, [(0.46, 2.3), (0.48, 2.36), (0.44, 2.4), (0.36, 2.58), (0.18, 2.72), (0.0, 2.76)], 12, '#3a6a54',
          colfun=lambda j, k: '#2a5040' if j in (1, 4) else '#3a6a54')
    lathe(P.metal, [(0.04, 2.74), (0.06, 2.8), (0.0, 2.95)], 6, BRASS)
    posters = [(0.0, 1.1, ['#d84a30', '#f4e6c8', '#2a2a2a']), (2.1, 0.9, ['#2f6a9a', '#ffffff', '#e8c040']), (4.2, 1.2, ['#e8a030', '#c84a3a', '#5a2a6a'])]
    for a0, hgt, cols in posters:
        def pst(u, v, a0=a0, hgt=hgt):
            a = a0 + (u - 0.5) * 1.3
            return (0.44 * math.sin(a), 0.7 + v * hgt, 0.44 * math.cos(a))
        grid(P.cloth, 4, 3, pst, cols[0], colfun=lambda u, v, c=cols: c[1] if v > 0.66 else (c[2] if (v < 0.33 and 0.25 < u < 0.75) else c[0]))
    P.col(0, 0, 0, 1.0, 2.9, 1.0)
    return P


piece_set('citadel',
          [('market', [c_fish_ice, c_bread_tray, c_fruit_crates, c_flower_buckets]),
           ('harbour', [c_net_frame]),
           ('street', [c_news_bench, c_cafe_table, c_menu_board, c_poster_column]),
           ('doorsteps', [c_milk_cans, c_bottle_crate, c_broom_bucket, c_wash_tub])],
          {'fishIce': SMALL, 'breadTray': SMALL, 'fruitCrates': MEDIUM, 'flowerBuckets': MEDIUM, 'netFrame': MEDIUM,
           'newsBench': MEDIUM, 'cafeTable': MEDIUM, 'menuBoard': SMALL, 'posterColumn': MEDIUM, 'milkCans': SMALL,
           'bottleCrate': SMALL, 'broomBucket': SMALL, 'washTub': SMALL},
          {'fishIce': 'the harbour market, on the fish stall\'s counter', 'breadTray': 'the bakery\'s window table and the market stalls',
           'fruitCrates': 'beside the market stalls, stacked by the grocer\'s door', 'flowerBuckets': 'the square by the town hall, a florist\'s corner',
           'netFrame': 'the harbour quay, by the fishermen\'s sheds', 'newsBench': 'the square and the harbour front, facing the water',
           'cafeTable': 'outside the bar and the café on the square', 'menuBoard': 'at the café\'s door', 'posterColumn': 'a street corner in the old town',
           'milkCans': 'the dairy\'s door on the farm road', 'bottleCrate': 'house doorsteps in the residential lanes',
           'broomBucket': 'shop doors (the broom leans on the wall: spot wall)', 'washTub': 'back yards and doorsteps of the houses'})


# ==================================================================== DESERT (the Desert Island's village and camp)
SAND, OCHRE, CLAY, CLAY_D = '#e0c89a', '#c8902e', '#c07a4a', '#8a5030'
RUG = ['#b83a2a', '#e8c070', '#2f5a8a', '#f2e6cc', '#6a2a2a']


def d_dried_mat():
    """Dried goods laid out on a woven mat in the sun: heaps of red chillies, dates, apricots and figs, a few strays."""
    P = Piece('driedMat')

    def mat(u, v):
        return ((u - 0.5) * 1.3, 0.006, (v - 0.5) * 0.9)
    grid(P.cloth, 3, 2, mat, '#d8b878', colfun=lambda u, v: '#d8b878' if int(u * 3) % 2 else '#b8904e', flip=True)
    heaps = [(-0.33, -0.18, '#c42a1a'), (0.3, -0.18, '#5a2a14'), (-0.33, 0.2, '#e88a2a'), (0.3, 0.2, '#7a4a5a')]
    for x, z, c in heaps:
        lathe(P.stone, [(0.24, 0.0), (0.18, 0.06), (0.06, 0.1), (0.0, 0.11)], 6, c, M=T(x, 0.006, z) @ T(s=(1.0, 1.0, 0.8)),
              colfun=lambda j, k, c=c: shade(c, 0.85) if (j + k) % 2 else c)
    rng = random.Random(5)
    for i in range(6):
        x, z, c = rng.uniform(-0.5, 0.5), rng.uniform(-0.35, 0.35), heaps[i % 4][2]
        if abs(x) < 0.08:
            x += 0.15
        ball(P.stone, 0.025, x, 0.006, z, c, n=4, rows=2, sy=0.6)
    P.col(0, 0, 0, 1.3, 0.12, 0.9)
    return P


def d_water_skins():
    """Goatskin water bags hung on a peg rail between two posts, sweating in the shade, their necks tied."""
    P = Piece('waterSkins')
    for sx in (-1, 1):
        box(P.wood, 0.08, 1.5, 0.08, sx * 0.55, 0, 0, D_WOOD_D)
    box(P.wood, 1.25, 0.07, 0.07, 0, 1.38, 0, D_WOOD)
    prof = [(0.0, 0.0), (0.13, 0.04), (0.16, 0.2), (0.12, 0.34), (0.04, 0.42), (0.035, 0.5)]
    for i, x in enumerate((-0.35, 0.0, 0.33)):
        s = (1.0, 0.85, 1.1)[i]
        col = ('#8a5a34', '#a06a3a', '#7a4a2a')[i]
        lathe(P.cloth, [(r * s, y * s) for r, y in prof], 6, col, M=T(x, 0.82 - 0.06 * i, 0.06) @ T(s=(1.0, 1.0, 0.7)),
              colfun=lambda j, k, c=col: shade(c, 0.78) if j in (0, 4) else c)
        sweep(P.cloth, [(x, 0.82 - 0.06 * i + 0.48 * s, 0.06), (x, 1.38, 0.04)], 0.01, 3, ROPE_D, caps=False)
        cyl(P.wood, 0.012, 0.012, 0.1, x, 1.4, 0.03, 4, D_WOOD_D, rx=PI / 2)
    P.col(0, 0, 0, 1.25, 1.45, 0.2)
    return P


def d_goat_gate():
    """A goat pen's gate between two posts, a stub of the pen's rail fence each side, a rope loop for a latch."""
    P = Piece('goatGate')
    W = 1.2
    for sx in (-1, 1):
        box(P.wood, 0.12, 1.25, 0.12, sx * (W / 2 + 0.08), 0, 0, D_WOOD_D, bev=0.01)
        for k, y in enumerate((0.35, 0.8)):
            box(P.wood, 1.0, 0.07, 0.05, sx * (W / 2 + 0.6), y, 0.0, D_WOOD, rz=sx * 0.04 * (k - 0.5))
        box(P.wood, 0.1, 1.05, 0.1, sx * (W / 2 + 1.1), 0, 0, D_WOOD_D)
    gx = -W / 2 + 0.02
    for x in (gx + 0.03, gx + W - 0.07):
        box(P.wood, 0.06, 1.0, 0.05, x, 0.08, 0.0, D_WOOD_L)
    for y in (0.15, 0.58, 1.0):
        box(P.wood, W - 0.06, 0.07, 0.04, 0, y, 0.0, D_WOOD_L)
    L = math.hypot(W - 0.2, 0.85)
    box(P.wood, L, 0.06, 0.035, 0, 0.18, 0.03, D_WOOD, rz=math.atan2(0.85, W - 0.2))
    for y in (0.22, 0.95):
        box(P.metal, 0.12, 0.04, 0.07, -W / 2 + 0.03, y, 0.0, D_IRON)
    torus(P.cloth, 0.07, 0.012, 8, 3, ROPE, M=T(W / 2 + 0.06, 0.9, 0.0, ry=PI / 2))
    P.col(0, 0, 0, W + 2.4, 1.2, 0.14)
    return P


def d_wind_chime():
    """Wind chimes on a crooked post with an arm: a turned wooden top, five copper tubes of different lengths on strings,
    the clapper and its sail. (For an eave, hang the chime from its hook: spot 'hook'.)"""
    P = Piece('windChime')
    box(P.wood, 0.07, 2.0, 0.07, 0, 0, 0, D_WOOD_D)
    box(P.wood, 0.5, 0.05, 0.05, 0.22, 1.95, 0, D_WOOD_D)
    hx, hy = 0.4, 1.95
    sweep(P.cloth, [(hx, hy, 0), (hx, hy - 0.12, 0)], 0.004, 3, ROPE_D, caps=False)
    lathe(P.wood, [(0.0, hy - 0.12), (0.08, hy - 0.14), (0.085, hy - 0.16), (0.0, hy - 0.17)], 6, '#8a5a34')
    for k in range(5):
        a = k * 2 * PI / 5
        x, z = hx + 0.06 * math.sin(a), 0.06 * math.cos(a)
        L = 0.22 + 0.06 * k
        sweep(P.cloth, [(x, hy - 0.17, z), (x, hy - 0.22, z)], 0.003, 3, ROPE_D, caps=False)
        cyl(P.metal, 0.012, 0.012, L, x, hy - 0.22 - L, z, 4, '#c87a3a')
    sweep(P.cloth, [(hx, hy - 0.17, 0), (hx, hy - 0.6, 0)], 0.003, 3, ROPE_D, caps=False)
    ball(P.wood, 0.025, hx, hy - 0.42, 0, '#8a5a34', n=4, rows=2)
    grid(P.wood, 1, 1, lambda u, v: (hx + (u - 0.5) * 0.08, hy - 0.72 + v * 0.12, 0), '#d8b888')
    grid(P.wood, 1, 1, lambda u, v: (hx + (u - 0.5) * 0.08, hy - 0.72 + v * 0.12, 0), '#d8b888', flip=True)
    P.col(0, 0, 0, 0.12, 2.0, 0.12)
    P.spot('hook', (hx, hy, 0))
    return P


def d_cart_wheel():
    """A spare cart wheel leaning on a wall: an iron-shod rim, eight turned spokes, the hub with its iron bands."""
    P = Piece('cartWheel')
    R = 0.5
    M = T(0, 0, 0, rx=-0.22) @ T(0, R, 0)
    torus(P.wood, R - 0.03, 0.04, 14, 4, D_WOOD, M=M, colfun=lambda i, j: D_IRON if j in (0,) else D_WOOD)
    lathe(P.wood, [(0.0, -0.1), (0.07, -0.09), (0.09, 0.0), (0.07, 0.09), (0.0, 0.1)], 6, D_WOOD_D, M=M @ T(rx=PI / 2),
          colfun=lambda j, k: D_IRON if j in (0, 3) else D_WOOD_D)
    for k in range(8):
        a = k * PI / 4
        cyl(P.wood, 0.018, 0.014, R - 0.1, 0.07 * math.sin(a), 0.07 * math.cos(a), 0, 4, D_WOOD_L, M=M @ T(rz=-a))
    P.col(0, 0, -0.1, 1.0, 1.0, 0.2)
    P.spot('wall', (0, 0.9, -0.22))
    return P


def d_clay_oven():
    """A beehive clay oven for flatbread on a stone base: the dome smoothed by hand, the mouth with a lintel stone, a
    short flue, sticks of firewood by it and the bread peel leaning on the dome."""
    P = Piece('clayOven')
    lathe(P.stone, [(0.85, 0.0), (0.85, 0.25), (0.8, 0.28), (0.0, 0.28)], 12, '#c8b090', colfun=lambda j, k: '#b09878' if j == 0 else '#c8b090')
    prof = [(0.7, 0.28), (0.72, 0.45), (0.66, 0.75), (0.5, 1.0), (0.26, 1.16), (0.12, 1.2)]
    lathe(P.stone, prof, 12, CLAY, colfun=lambda j, k: shade(CLAY, 0.9 if (j + k) % 3 else 1.06))
    cyl(P.stone, 0.12, 0.1, 0.22, 0, 1.15, 0, 6, CLAY_D)
    disc(P.stone, 0.26, 8, '#1a120c', M=T(0, 0.58, 0.72) @ T(s=(1.0, 1.25, 1.0)))
    box(P.stone, 0.66, 0.1, 0.14, 0, 0.88, 0.66, '#b09878')
    for k in range(3):
        cyl(P.wood, 0.04, 0.04, 0.7, -0.75 + k * 0.03, 0.04 + k * 0.07, 0.8 + k * 0.06, 5, '#7a5a3a', rz=-PI / 2 + 0.1 * k, ry=0.3)
    cyl(P.wood, 0.016, 0.016, 1.1, 0.55, 0.0, 0.85, 4, D_WOOD, rx=-0.3)
    box(P.wood, 0.24, 0.3, 0.02, 0.55, 1.05, 0.55, D_WOOD_L, rx=-0.3)
    P.col(0, 0, 0, 1.7, 1.2, 1.7)
    return P


def d_pottery_stack():
    """Pottery for sale stacked by a wall: three bowls nested on their sides of a board, two tall water jugs with handles."""
    P = Piece('potteryStack')
    bowl = [(0.0, 0.0), (0.1, 0.0), (0.17, 0.07), (0.19, 0.1)]
    for k in range(3):
        lathe(P.stone, bowl, 8, CLAY if k % 2 else '#d89a60', M=T(-0.3, 0.07 * k, 0.0),
              colfun=lambda j, k2: '#f2e6cc' if j == 2 and k2 % 2 else CLAY)
    jug = [(0.0, 0.0), (0.1, 0.0), (0.15, 0.14), (0.13, 0.3), (0.06, 0.4), (0.07, 0.46)]
    for i, (x, z, s) in enumerate(((0.05, 0.05, 1.0), (0.3, -0.05, 0.85))):
        lathe(P.stone, [(r * s, y * s) for r, y in jug], 6, CLAY_D if i else CLAY, M=T(x, 0, z),
              colfun=lambda j, k: '#2a2420' if j == 2 else (CLAY_D if i else CLAY))
        sweep(P.stone, [(x + 0.06 * s, 0.42 * s, z), (x + 0.16 * s, 0.4 * s, z), (x + 0.14 * s, 0.24 * s, z)], 0.012, 3, CLAY_D, caps=False)
    P.col(0, 0, 0, 0.8, 0.46, 0.4)
    return P


def d_quern():
    """A hand quern on a mat: the grinding stones, the upper one's wooden handle and feed hole, a heap of flour on the
    mat, the grain in its sack beside it."""
    P = Piece('quern')
    grid(P.cloth, 2, 2, lambda u, v: ((u - 0.5) * 1.0, 0.005, (v - 0.5) * 0.8), '#c8a868', colfun=lambda u, v: '#c8a868' if u < 0.5 else '#b8904e', flip=True)
    lathe(P.stone, [(0.3, 0.0), (0.31, 0.08), (0.28, 0.1), (0.0, 0.1)], 10, '#9a9088', M=T(-0.1, 0.005, 0))
    lathe(P.stone, [(0.27, 0.1), (0.28, 0.18), (0.25, 0.2), (0.05, 0.2), (0.04, 0.15)], 10, '#aaa098', M=T(-0.1, 0.005, 0))
    cyl(P.wood, 0.018, 0.016, 0.18, 0.1, 0.19, 0, 5, D_WOOD_D)
    lathe(P.stone, [(0.16, 0.0), (0.1, 0.04), (0.0, 0.06)], 6, '#f4ecd8', M=T(0.28, 0.005, 0.22))
    sack(P.cloth, 0.32, -0.18, 0.3, 0.42, '#c8b080', ry=0.4)
    P.col(0, 0, 0, 1.0, 0.45, 0.8)
    return P


def d_rug_rack():
    """Rugs for sale over a pole frame: three woven rugs draped over the bar, their stripes and fringes hanging."""
    P = Piece('rugRack')
    W, H = 2.2, 1.6
    for sx in (-1, 1):
        sweep(P.wood, [(sx * W / 2, 0.0, 0.3), (sx * W / 2, H, 0.0), (sx * W / 2, 0.0, -0.3)], 0.035, 5, D_WOOD_D)
    cyl(P.wood, 0.035, 0.035, W + 0.2, -W / 2 - 0.1, H + 0.02, 0, 6, D_WOOD, rz=-PI / 2)
    for i, (x0, w, drop) in enumerate(((-0.65, 0.62, 1.2), (0.05, 0.66, 1.35), (0.72, 0.56, 1.05))):
        c0, c1, c2 = RUG[i], RUG[(i + 1) % 5], RUG[(i + 3) % 5]

        def rug(u, v, x0=x0, w=w, drop=drop):
            t = (v - 0.5) * 2
            z = 0.06 * t + (0.04 if abs(t) > 0.12 else 0.06) * (1 if t >= 0 else -1)
            y = H + 0.06 - abs(t) * drop
            return (x0 + (u - 0.5) * w, y, z if abs(t) > 0.12 else 0.05 * t)
        cf = lambda u, v, a=c0, b=c1, c=c2: (b if int(v * 8) % 4 == 1 else (c if int(v * 8) % 4 == 3 else a)) if 0.05 < u < 0.95 else b  # noqa: E731
        grid(P.cloth, 2, 8, rug, c0, colfun=cf)
        grid(P.cloth, 2, 8, rug, shade(c0, 0.7), flip=True)
    P.col(0, 0, 0, W + 0.1, H, 0.6)
    return P


def d_saddle_bags():
    """A pair of striped saddle bags over a low wooden rest, joined by their leather strap, the flaps buckled."""
    P = Piece('saddleBags')
    for sx in (-1, 1):
        box(P.wood, 0.06, 0.5, 0.06, sx * 0.25, 0, 0, D_WOOD_D)
    box(P.wood, 0.6, 0.06, 0.08, 0, 0.5, 0, D_WOOD)
    for sz in (-1, 1):
        M = T(0, 0.12, sz * 0.12, rx=sz * 0.12)
        box(P.cloth, 0.46, 0.34, 0.12, 0, 0, 0, '#a83a2a', bev=0.02, M=M)
        for y in (0.08, 0.2):
            box(P.cloth, 0.47, 0.03, 0.125, 0, y, 0, '#e8c070', M=M)
        box(P.cloth, 0.46, 0.12, 0.01, 0, 0.24, sz * 0.065, '#6a2a1a', M=M)
        box(P.metal, 0.04, 0.03, 0.006, 0, 0.26, sz * 0.072, BRASS, M=M)

    def strap(u, v):
        return ((u - 0.5) * 0.36, 0.56 - 0.1 * abs(2 * v - 1) ** 2, (v - 0.5) * 0.3)
    grid(P.cloth, 1, 3, strap, '#6a3a1a', flip=True)
    P.col(0, 0, 0, 0.6, 0.56, 0.4)
    return P


def d_date_basket():
    """A tall palm-leaf basket heaped with dates, a few spilled on the ground, a palm frond laid over it."""
    P = Piece('dateBasket')
    prof = [(0.14, 0.0), (0.18, 0.06), (0.22, 0.24), (0.23, 0.36), (0.24, 0.4)]
    lathe(P.cloth, prof, 9, STRAW, cap_bot=True, colfun=lambda j, k: STRAW_D if (j + k) % 2 else STRAW)
    lathe(P.stone, [(0.23, 0.36), (0.16, 0.42), (0.0, 0.46)], 7, '#5a2a14', colfun=lambda j, k: '#6a3418' if k % 2 else '#4a2210')
    for x, z in ((0.3, 0.1), (0.34, -0.05), (0.27, 0.2), (-0.3, 0.12)):
        ball(P.stone, 0.022, x, 0.0, z, '#5a2a14', n=4, rows=2, sy=1.4)

    def frond(u, v):
        return (-0.1 + v * 0.6, 0.47 - 0.15 * v * v, (u - 0.5) * 0.16 * (1 - v * 0.6))
    grid(P.cloth, 1, 3, frond, '#6a8a3a')
    grid(P.cloth, 1, 3, frond, '#5a7a2a', flip=True)
    P.col(0, 0, 0, 0.5, 0.46, 0.5)
    return P


def d_ground_loom():
    """A ground loom pegged out in a courtyard: two beams on stakes, the warp threads stretched between them, a third of
    a rug already woven in its pattern, the shed stick and the beater lying on it."""
    P = Piece('groundLoom')
    L, W = 2.0, 0.9
    for sx in (-1, 1):
        cyl(P.wood, 0.03, 0.03, W + 0.2, sx * L / 2, 0.1, -W / 2 - 0.1, 6, D_WOOD_D, rx=PI / 2)
        for sz in (-1, 1):
            cyl(P.wood, 0.025, 0.02, 0.22, sx * (L / 2 + 0.06), -0.06, sz * (W / 2 + 0.05), 4, D_WOOD_D)
    WARP = '#ece2c8'
    grid(P.cloth, 1, 6, lambda u, v: (-L / 2 + 0.7 + u * (L - 0.7), 0.1, (v - 0.5) * W), WARP,
         colfun=lambda u, v: WARP if int(v * 12) % 2 else '#d8c8a0')
    grid(P.cloth, 1, 6, lambda u, v: (-L / 2 + 0.7 + u * (L - 0.7), 0.1, (v - 0.5) * W), WARP, flip=True)
    pat = lambda u, v: RUG[(int(u * 6) + abs(int(v * 6) - 3)) % 4]  # noqa: E731
    grid(P.cloth, 6, 3, lambda u, v: (-L / 2 + u * 0.7, 0.102, (v - 0.5) * W), RUG[0], colfun=pat, flip=True)
    grid(P.cloth, 6, 3, lambda u, v: (-L / 2 + u * 0.7, 0.098, (v - 0.5) * W), shade(RUG[0], 0.6))
    box(P.wood, 0.05, 0.03, W + 0.1, -L / 2 + 0.9, 0.1, 0, D_WOOD_L)
    box(P.wood, 0.12, 0.03, 0.5, -L / 2 + 0.8, 0.02, 0.7, D_WOOD, ry=0.3)
    P.col(0, 0, 0, L + 0.1, 0.14, W)
    return P


piece_set('desert',
          [('village', [d_dried_mat, d_water_skins, d_goat_gate, d_wind_chime, d_cart_wheel, d_clay_oven]),
           ('market', [d_pottery_stack, d_rug_rack, d_saddle_bags, d_date_basket]),
           ('courtyard', [d_quern, d_ground_loom])],
          {'driedMat': SMALL, 'waterSkins': SMALL, 'goatGate': MEDIUM, 'windChime': SMALL, 'cartWheel': SMALL, 'clayOven': MEDIUM,
           'potteryStack': SMALL, 'rugRack': MEDIUM, 'saddleBags': SMALL, 'dateBasket': SMALL, 'quern': SMALL, 'groundLoom': MEDIUM},
          {'driedMat': 'the village\'s flat roofs and the sunny side of the lanes', 'waterSkins': 'in the shade by the well and the camp\'s tents',
           'goatGate': 'the goat pen at the village\'s edge', 'windChime': 'house doors and the inn\'s porch (or an eave: spot hook)',
           'cartWheel': 'against a house wall by the cart track (spot wall)', 'clayOven': 'the village\'s back yards, one shared by two houses',
           'potteryStack': 'the potter\'s door and the market', 'rugRack': 'the market lane by the weaver\'s house',
           'saddleBags': 'the caravan halt and the camp', 'dateBasket': 'the market and the date palms\' grove',
           'quern': 'house courtyards, by the oven', 'groundLoom': 'a weaver\'s courtyard'})


# ==================================================================== HAMALAYI (the mountain villages, the pass, the monastery)
H_WOOD, H_WOOD_D, H_WOOD_L = '#6a4a32', '#4a3222', '#8a6a48'
WHITEWASH, H_STONE = '#ece6da', '#8a8680'
WOOL, YAK = '#e8dcc0', '#4a3426'
H_RED, H_OCHRE, H_BLUE, H_GREEN = '#9a2a24', '#c8902e', '#2f5a9a', '#3a7a4a'
SNOW = '#f2f6fa'


def h_snowshoes():
    """A pair of snowshoes leaning by a door: bent-wood frames, rawhide lacing across, the leather bindings."""
    P = Piece('snowshoes')
    for i, (x, ry) in enumerate(((-0.17, 0.1), (0.17, -0.12))):
        M = T(x, 0, 0, ry=ry, rx=-0.28)
        loop = [(0.17 * math.sin(2 * PI * k / 8), 0.32 + 0.3 * math.cos(2 * PI * k / 8) * (1.0 if k in (0, 1, 7) else 0.95), 0.0) for k in range(9)]
        loop = [(px, py if py > 0.05 else 0.05, pz) for px, py, pz in loop]
        sweep(P.wood, loop, 0.014, 3, H_WOOD_L, M=M, caps=False)

        def lace(u, v):
            w = 0.16 * math.sin(PI * (0.1 + 0.8 * v))
            return ((u - 0.5) * 2 * w, 0.08 + v * 0.48, 0.0)
        grid(P.cloth, 2, 3, lace, '#c8b088', M=M, colfun=lambda u, v: '#c8b088' if (int(u * 2) + int(v * 3)) % 2 else '#a88e66')
        grid(P.cloth, 2, 3, lace, '#a88e66', M=M, flip=True)
        box(P.cloth, 0.14, 0.04, 0.05, 0, 0.36, 0.0, '#5a3a22', M=M)
    P.col(0, 0, -0.1, 0.6, 0.6, 0.2)
    P.spot('wall', (0, 0.6, -0.18))
    return P


def h_wool_bundles():
    """Fleeces rolled and tied for the market, and a basket of spun yarn: cream, brown and the madder red."""
    P = Piece('woolBundles')
    for i, (x, z, c) in enumerate(((-0.25, 0.0, WOOL), (0.25, 0.04, '#b8a080'), (0.0, 0.3, YAK))):
        M = T(x, 0.16, z, ry=0.2 * i)
        cyl(P.cloth, 0.16, 0.16, 0.5, -0.25, 0, 0, 7, c, M=M @ T(rz=-PI / 2) @ T(y=0), caps=True)
        torus(P.cloth, 0.165, 0.012, 6, 3, ROPE_D, M=M @ T(ry=PI / 2))
    lathe(P.cloth, [(0.13, 0.0), (0.17, 0.04), (0.19, 0.14), (0.2, 0.16)], 8, STRAW, M=T(0.05, 0.0, -0.4), cap_bot=True,
          colfun=lambda j, k: STRAW_D if (j + k) % 2 else STRAW)
    for k, c in enumerate((H_RED, WOOL, H_OCHRE)):
        a = k * 2.1
        ball(P.cloth, 0.06, 0.05 + 0.07 * math.sin(a), 0.1, -0.4 + 0.07 * math.cos(a), c, n=5, rows=2)
    P.col(0, 0, 0.0, 0.9, 0.5, 0.9)
    return P


def h_butter_churn():
    """A tall wooden butter-tea churn bound with three hoops, its dasher standing in it, a wooden bowl on a low stool by
    it."""
    P = Piece('butterChurn')
    lathe(P.wood, [(0.12, 0.0), (0.12, 0.3), (0.115, 0.6), (0.11, 0.95)], 8, H_WOOD_L, cap_bot=True,
          colfun=lambda j, k: H_WOOD_L if k % 2 else shade(H_WOOD_L, 0.9))
    for y in (0.08, 0.5, 0.88):
        lathe(P.metal, [(0.125, y), (0.122, y + 0.035)], 8, '#a8885a')
    lathe(P.wood, [(0.115, 0.94), (0.1, 0.96), (0.0, 0.97)], 8, H_WOOD)
    cyl(P.wood, 0.014, 0.014, 0.45, 0, 0.9, 0, 4, H_WOOD_D)
    box(P.wood, 0.36, 0.035, 0.26, 0.38, 0.22, 0.05, H_WOOD)
    legs4(P.wood, 0.28, 0.18, 0.22, 0.014, H_WOOD_D, x=0.38, z=0.05, n=4)
    lathe(P.wood, [(0.0, 0.0), (0.06, 0.0), (0.11, 0.06), (0.12, 0.08)], 8, H_OCHRE, M=T(0.38, 0.255, 0.05))
    P.col(0, 0, 0, 0.26, 1.0, 0.26)
    return P


def h_chopping_block():
    """A chopping block of a sawn stump, its axe struck in the top, split logs by it and chips on the ground."""
    P = Piece('choppingBlock')
    lathe(P.wood, [(0.3, 0.0), (0.27, 0.05), (0.26, 0.4), (0.24, 0.42), (0.0, 0.43)], 9, '#5a3e28',
          colfun=lambda j, k: '#c8a070' if j == 3 else ('#5a3e28' if k % 2 else '#4a3220'))
    M = T(0.02, 0.43, 0.0, rz=0.5)
    cyl(P.wood, 0.016, 0.014, 0.62, 0, 0.0, 0, 5, H_WOOD_L, M=M)
    box(P.metal, 0.05, 0.12, 0.03, 0.0, -0.06, 0.0, '#5a5a5a', M=M @ T(rz=-0.5))
    for k, (x, z, ry) in enumerate(((0.45, 0.1, 0.3), (0.42, -0.2, -0.4), (-0.4, 0.2, 1.2))):
        lathe(P.wood, [(0.0, 0.0), (0.09, 0.0), (0.09, 0.4), (0.0, 0.4)], 5, '#6a4a32', M=T(x, 0.0, z, ry=ry, rz=PI / 2) @ T(y=-0.2),
              colfun=lambda j, k2: '#c8a070' if j in (0, 2) else '#6a4a32')
    rng = random.Random(9)
    for k in range(4):
        box(P.wood, 0.06, 0.012, 0.03, rng.uniform(-0.45, 0.45), 0.0, rng.uniform(-0.4, 0.4), '#c8a070', ry=rng.uniform(0, 3))
    P.col(0, 0, 0, 0.6, 0.43, 0.6)
    return P


def h_yoke_pails():
    """Two wooden pails set down with the carrying yoke laid across their handles, water to the brim."""
    P = Piece('yokePails')
    for sx in (-1, 1):
        x = sx * 0.45
        lathe(P.wood, [(0.13, 0.0), (0.14, 0.02), (0.16, 0.32), (0.165, 0.34)], 8, H_WOOD_L, M=T(x, 0, 0), cap_bot=True,
              colfun=lambda j, k: '#7a6a5a' if j in (0, 2) else (H_WOOD_L if k % 2 else shade(H_WOOD_L, 0.9)))
        disc(P.stone, 0.155, 8, '#6a8aa0', M=T(x, 0.31, 0, rx=-PI / 2))
        sweep(P.wood, [(x - 0.16, 0.32, 0), (x - 0.1, 0.5, 0), (x + 0.1, 0.5, 0), (x + 0.16, 0.32, 0)], 0.01, 3, H_WOOD_D, caps=False)
    sweep(P.wood, [(-0.75, 0.48, 0.02), (-0.4, 0.52, 0.0), (0.0, 0.58, -0.03), (0.4, 0.52, 0.0), (0.75, 0.48, 0.02)], 0.03, 4, H_WOOD)
    P.col(0, 0, 0, 1.3, 0.55, 0.35)
    return P


def h_ski_rack():
    """A rack by the guest house: three pairs of long wooden skis with turned-up tips, two pairs of poles with their
    baskets."""
    P = Piece('skiRack')
    for sx in (-1, 1):
        box(P.wood, 0.08, 1.6, 0.08, sx * 0.7, 0, 0, H_WOOD_D)
    box(P.wood, 1.5, 0.07, 0.06, 0, 1.45, 0, H_WOOD)
    box(P.wood, 1.5, 0.07, 0.06, 0, 0.25, 0.0, H_WOOD)
    for k in range(6):
        x = -0.5 + k * 0.2 - (0.02 if k % 2 else 0.0)
        c = (H_RED, H_RED, H_WOOD_L, H_WOOD_L, H_OCHRE, H_OCHRE)[k]

        def ski(u, v, x=x):
            y = v * 1.85
            return (x + (u - 0.5) * 0.08, y, 0.05 + 0.25 * (1 - v) * 0.0 + (0.08 * max(0.0, v - 0.85) / 0.15) ** 1.6 - 0.06 * v)
        grid(P.wood, 1, 4, ski, c)
        grid(P.wood, 1, 4, ski, shade(c, 0.7), flip=True)
    for k in range(4):
        x = 0.55 + (k % 2) * 0.06 - (k // 2) * 0.16
        cyl(P.metal, 0.01, 0.01, 1.3, x, 0.0, 0.1, 4, '#3a3a3a', rx=-0.06)
        disc(P.cloth, 0.06, 6, '#5a3a22', M=T(x, 0.12, 0.105, rx=-PI / 2))
    P.col(0, 0, 0, 1.5, 1.6, 0.25)
    return P


def h_pack_saddle():
    """A yak's pack saddle on its trestle: the felt blanket, two wooden cross-bucks joined by side boards, the lashing
    ropes coiled on it."""
    P = Piece('packSaddle')
    box(P.wood, 1.0, 0.07, 0.1, 0, 0.72, 0, H_WOOD)
    for sx in (-1, 1):
        for sz in (-1, 1):
            sweep(P.wood, [(sx * 0.42, 0.72, 0.0), (sx * 0.48, 0.0, sz * 0.28)], 0.025, 4, H_WOOD_D)

    def felt(u, v):
        t = (v - 0.5) * 2
        return ((u - 0.5) * 0.8, 0.8 - 0.32 * t * t, t * 0.38)
    grid(P.cloth, 2, 4, felt, H_RED, colfun=lambda u, v: H_OCHRE if v < 0.12 or v > 0.88 else H_RED, flip=True)
    grid(P.cloth, 2, 4, felt, shade(H_RED, 0.6))
    for sx in (-1, 1):
        x = sx * 0.28
        box(P.wood, 0.05, 0.3, 0.05, x, 0.72, 0.0, H_WOOD_L, rx=0.55)
        box(P.wood, 0.05, 0.3, 0.05, x, 0.72, 0.0, H_WOOD_L, rx=-0.55)
    for sz in (-1, 1):
        box(P.wood, 0.7, 0.16, 0.025, 0, 0.6, sz * 0.24, H_WOOD_L, rx=sz * 0.5)
    torus(P.cloth, 0.12, 0.02, 8, 3, ROPE_D, M=T(0.0, 0.94, 0.0, rx=PI / 2))
    P.col(0, 0, 0, 1.0, 0.95, 0.7)
    return P


def h_ice_blocks():
    """Blocks of lake ice stacked on straw at the monastery's cold store door, the ice saw and the tongs on top."""
    P = Piece('iceBlocks')
    grid(P.cloth, 2, 2, lambda u, v: ((u - 0.5) * 1.1, 0.01, (v - 0.5) * 0.8), STRAW, flip=True,
         colfun=lambda u, v: STRAW if (int(u * 2) + int(v * 2)) % 2 else STRAW_D)
    ICEB = ['#cfe6f0', '#b8d8e8', '#dceef4']
    for k, (x, y, z, ry) in enumerate(((-0.24, 0.01, -0.15, 0.05), (0.24, 0.01, -0.14, -0.04), (-0.22, 0.01, 0.17, 0.0),
                                       (0.25, 0.01, 0.16, 0.08), (0.0, 0.29, -0.02, 0.2), (0.05, 0.29, 0.2, -0.3))):
        box(P.stone, 0.42, 0.28, 0.3, x, y, z, ICEB[k % 3], ry=ry)
    box(P.metal, 0.6, 0.004, 0.1, -0.05, 0.57, 0.0, '#9aa0a6', ry=0.3)
    box(P.wood, 0.14, 0.04, 0.04, -0.36, 0.57, -0.1, H_WOOD, ry=0.3)
    for s in (-1, 1):
        sweep(P.metal, [(0.15, 0.6, 0.12 + s * 0.02), (0.3, 0.58, 0.16 + s * 0.08), (0.38, 0.57, 0.12 + s * 0.04)], 0.008, 3, '#3a3a3a', caps=False)
    P.col(0, 0, 0, 1.0, 0.58, 0.75)
    return P


def h_spinning_wheel():
    """A spinning wheel left on a porch: the great wheel on its spokes, the bench on three legs, the flyer and bobbin, a
    treadle, a hank of wool on the distaff."""
    P = Piece('spinningWheel')
    box(P.wood, 0.8, 0.06, 0.18, 0, 0.32, 0, H_WOOD)
    for x, z in ((-0.36, 0.0), (0.34, 0.12), (0.34, -0.12)):
        sweep(P.wood, [(x * 0.9, 0.32, z * 0.6), (x, 0.0, z)], 0.018, 4, H_WOOD_D)
    for z in (-0.05, 0.05):
        box(P.wood, 0.04, 0.48, 0.03, -0.12, 0.38, z, H_WOOD_D)
    R = 0.34
    M = T(-0.12, 0.38 + R + 0.06, 0.0)
    torus(P.wood, R, 0.02, 14, 3, H_WOOD_L, M=M)
    for k in range(6):
        cyl(P.wood, 0.008, 0.008, R - 0.03, 0, 0, 0, 3, H_WOOD_D, M=M @ T(rz=k * PI / 3))
    box(P.wood, 0.05, 0.18, 0.05, 0.28, 0.38, 0, H_WOOD_D)
    cyl(P.wood, 0.03, 0.03, 0.14, 0.21, 0.6, 0, 6, H_WOOD_L, rz=-PI / 2)
    cyl(P.cloth, 0.026, 0.026, 0.06, 0.25, 0.6, 0, 6, WOOL, rz=-PI / 2)
    box(P.wood, 0.36, 0.02, 0.14, -0.05, 0.06, 0.0, H_WOOD)
    cyl(P.wood, 0.01, 0.01, 0.7, 0.36, 0.38, 0.0, 4, H_WOOD_D, rz=0.2)
    ball(P.cloth, 0.07, 0.24, 0.92, 0.0, WOOL, n=5, rows=3, sy=1.4)
    P.col(0, 0, 0, 0.8, 1.1, 0.4)
    return P


def h_cheese_shelf():
    """An open shelf of drying yak cheese under the eaves: three boards between two sides, cheese wheels in two sizes,
    strings of dried cheese cubes hung on its side."""
    P = Piece('cheeseShelf')
    for sx in (-1, 1):
        box(P.wood, 0.05, 1.3, 0.35, sx * 0.6, 0, 0, H_WOOD_D)
    for y in (0.15, 0.6, 1.05):
        box(P.wood, 1.2, 0.035, 0.34, 0, y, 0, H_WOOD)
    wheel = [(0.0, 0.0), (0.13, 0.0), (0.145, 0.05), (0.13, 0.1), (0.0, 0.1)]
    spots = [(-0.38, 0.185, 1.0), (0.0, 0.185, 1.0), (0.38, 0.185, 0.85), (-0.3, 0.635, 0.85), (0.15, 0.635, 1.0), (0.0, 1.085, 0.85)]
    for x, y, s in spots:
        lathe(P.stone, [(r * s, yy * s) for r, yy in wheel], 7, '#e8d8a8', M=T(x, y, 0.0),
              colfun=lambda j, k: '#d8c088' if j in (1, 2) else '#efe2b8')
    for k in range(5):
        box(P.stone, 0.035, 0.035, 0.035, 0.64, 1.15 - k * 0.09, 0.0, '#f0e6c8', ry=0.4 * k)
    sweep(P.cloth, [(0.64, 1.25, 0.0), (0.64, 0.75, 0.0)], 0.004, 3, ROPE_D, caps=False)
    P.col(0, 0, 0, 1.25, 1.3, 0.36)
    return P


def h_snow_tools():
    """Snow tools by a door: a broad wooden snow shovel and a twig broom leaning on the wall, the snow swept into a heap."""
    P = Piece('snowTools')

    def blade(u, v):
        return ((u - 0.5) * 0.4, 0.02 + v * 0.45, 0.04 * (2 * u - 1) ** 2 - 0.02 * v)
    M = T(-0.25, 0, 0.12, rx=-0.25)
    grid(P.wood, 2, 2, blade, H_WOOD_L, M=M)
    grid(P.wood, 2, 2, blade, H_WOOD, M=M, flip=True)
    cyl(P.wood, 0.018, 0.018, 0.9, -0.25, 0.45, 0.0, 4, H_WOOD_D, M=M)
    box(P.wood, 0.14, 0.03, 0.03, -0.25, 1.34, 0.0, H_WOOD_D, M=M)
    M2 = T(0.2, 0, 0.1, rx=-0.22)
    cyl(P.wood, 0.016, 0.016, 1.1, 0, 0.25, 0, 4, H_WOOD_D, M=M2)
    lathe(P.cloth, [(0.0, 0.0), (0.1, 0.02), (0.07, 0.2), (0.02, 0.3)], 6, '#7a5a3a', M=M2)
    lathe(P.stone, [(0.34, 0.0), (0.22, 0.12), (0.06, 0.2), (0.0, 0.21)], 8, SNOW, M=T(0.1, 0, 0.5))
    P.col(0, 0, 0.2, 0.8, 0.3, 0.7)
    P.spot('wall', (0, 1.2, -0.15))
    return P


def h_incense_burner():
    """A whitewashed stone incense burner by the monastery gate: a stepped plinth, the burner's urn with its mouth, a
    painted band in the five colours, a bundle of juniper laid on top to smoulder."""
    P = Piece('incenseBurner')
    box(P.stone, 0.9, 0.2, 0.9, 0, 0, 0, '#d8d0c4')
    box(P.stone, 0.7, 0.3, 0.7, 0, 0.2, 0, WHITEWASH)
    box(P.stone, 0.71, 0.03, 0.71, 0, 0.42, 0, H_BLUE)
    for k, c in enumerate((H_BLUE, H_RED, H_GREEN, H_OCHRE)):
        box(P.stone, 0.12, 0.05, 0.005, -0.2 + k * 0.13, 0.32, 0.352, c)
    lathe(P.stone, [(0.28, 0.5), (0.3, 0.6), (0.3, 0.86), (0.22, 1.02), (0.16, 1.08), (0.2, 1.14), (0.17, 1.14), (0.12, 1.06)], 8, WHITEWASH,
          colfun=lambda j, k: '#c8c0b4' if j in (3, 4) else WHITEWASH)
    box(P.stone, 0.18, 0.18, 0.02, 0, 0.62, 0.29, '#2a1e16')
    for k in range(4):
        a = 0.6 * k
        sweep(P.cloth, [(-0.1 * math.cos(a), 1.14, -0.1 * math.sin(a)), (0.12 * math.cos(a), 1.2, 0.12 * math.sin(a))], 0.012, 3, '#3a5a2a', caps=False)
    P.col(0, 0, 0, 0.9, 1.14, 0.9)
    return P


piece_set('hamalayi',
          [('village', [h_snowshoes, h_wool_bundles, h_butter_churn, h_chopping_block, h_yoke_pails, h_snow_tools, h_cheese_shelf]),
           ('guesthouse', [h_ski_rack, h_pack_saddle, h_spinning_wheel]),
           ('monastery', [h_ice_blocks, h_incense_burner])],
          {'snowshoes': SMALL, 'woolBundles': SMALL, 'butterChurn': SMALL, 'choppingBlock': SMALL, 'yokePails': SMALL, 'snowTools': SMALL,
           'cheeseShelf': MEDIUM, 'skiRack': MEDIUM, 'packSaddle': MEDIUM, 'spinningWheel': MEDIUM, 'iceBlocks': SMALL, 'incenseBurner': MEDIUM},
          {'snowshoes': 'by the houses\' doors (spot wall)', 'woolBundles': 'the village\'s trading place and porches',
           'butterChurn': 'house porches and the guest house\'s kitchen door', 'choppingBlock': 'beside the existing woodpiles (props-mountain.js)',
           'yokePails': 'the path from the frozen trough and the spring', 'snowTools': 'house doors (spot wall)',
           'cheeseShelf': 'under a house\'s eaves', 'skiRack': 'the guest house and the pass\'s hut',
           'packSaddle': 'the fold by the hay rack, where the yaks are loaded', 'spinningWheel': 'a sunny porch in the village',
           'iceBlocks': 'the monastery\'s cold store door', 'incenseBurner': 'the monastery gate and the pass\'s high point'})


# ==================================================================== ZEELICH (the street, the Spaceport, the council quarter)
ZV, ZV_L, ZV_D = '#6a4a8a', '#9a7ac0', '#4a3266'
ALIEN, ALIEN_D, ALIEN_P, GLOW = '#5ac8a0', '#2f8a6a', '#e86aa0', '#a0f0ff'


def z_trade_crates():
    """Crates of the peoples' trade stacked by a warehouse door: two teal-painted crates, one on the other, stencilled
    with the traders' marks, a rope thrown over them."""
    P = Piece('tradeCrates')
    plank_box(P, 0.8, 0.6, 0.6, TEAL, TEAL_D, brace=False, grooves=0)
    plank_box(P, 0.6, 0.5, 0.5, '#c8a070', '#8a6a44', y=0.6, x=0.05, ry=0.3, brace=False, grooves=0)
    box(P.cloth, 0.3, 0.12, 0.004, -0.1, 0.25, 0.302, '#f2e6cc')
    box(P.cloth, 0.12, 0.12, 0.004, 0.22, 0.25, 0.302, ZV)
    sweep(P.cloth, [(-0.42, 0.0, 0.1), (-0.42, 0.6, 0.1), (0.0, 1.12, 0.05), (0.38, 0.62, 0.15)], 0.014, 3, ROPE, caps=False)
    P.col(0, 0, 0, 0.82, 1.1, 0.62)
    return P


def z_alien_pot():
    """A potted plant from another world: a celadon pot, a swollen stem rising out of it, curling tendrils and four
    pale-glowing buds."""
    P = Piece('alienPot')
    lathe(P.stone, [(0.14, 0.0), (0.18, 0.04), (0.22, 0.2), (0.2, 0.32), (0.22, 0.34), (0.19, 0.34)], 8, CELADON, cap_bot=True,
          colfun=lambda j, k: CELADON_D if j in (0, 3) else CELADON)
    lathe(P.cloth, [(0.08, 0.3), (0.12, 0.45), (0.09, 0.62), (0.04, 0.78), (0.0, 0.82)], 6, ALIEN,
          colfun=lambda j, k: ALIEN_D if k % 2 else ALIEN)
    for k in range(4):
        a = k * PI / 2 + 0.4
        c, s_ = math.cos(a), math.sin(a)
        pts = [(0.05 * c, 0.6, 0.05 * s_), (0.2 * c, 0.75, 0.2 * s_), (0.3 * c, 0.68, 0.3 * s_), (0.26 * c, 0.58, 0.26 * s_)]
        sweep(P.cloth, pts, 0.014, 3, ALIEN_D, rfun=lambda i: [1.0, 0.8, 0.6, 0.4][i])
        ball(P.cloth, 0.035, 0.26 * c, 0.52, 0.26 * s_, GLOW if k % 2 else ALIEN_P, n=4, rows=2)
    P.col(0, 0, 0, 0.44, 0.8, 0.44)
    return P


def z_hover_scooter():
    """A hover scooter parked at the kerb: a rounded body on a hover pad with its glowing ring, a padded seat, the
    steering column and bars, a headlamp and a tail fin."""
    P = Piece('hoverScooter')
    M = T(0, 0.38, 0, rz=-PI / 2) @ T(s=(1.0, 1.0, 0.75))
    lathe(P.metal, [(0.0, -0.6), (0.12, -0.55), (0.2, -0.3), (0.2, 0.25), (0.12, 0.5), (0.0, 0.58)], 8, ZV, M=M,
          colfun=lambda j, k: ZV_L if k in (2, 3) else (ZV_D if k in (6, 7) else ZV))
    lathe(P.metal, [(0.0, 0.12), (0.34, 0.12), (0.3, 0.05), (0.0, 0.05)], 10, '#3a3a44', M=T(0.0, 0.0, 0.0) @ T(s=(1.6, 1.0, 0.8)))
    torus(P.metal, 0.3, 0.02, 10, 3, GLOW, M=T(0, 0.06, 0, rx=PI / 2) @ T(s=(1.6, 0.8, 1.0)))
    box(P.cloth, 0.46, 0.06, 0.24, -0.15, 0.52, 0, '#2a2a30', bev=0.02)
    cyl(P.metal, 0.025, 0.025, 0.55, 0.42, 0.4, 0, 5, '#9a9aa8', rz=0.25)
    sweep(P.metal, [(0.55, 0.92, -0.25), (0.56, 0.95, 0.0), (0.55, 0.92, 0.25)], 0.016, 4, '#2a2a30')
    ball(P.stone, 0.06, 0.6, 0.48, 0, '#fff4c0', n=5, rows=2)
    grid(P.metal, 1, 1, lambda u, v: (-0.55 - 0.15 * u, 0.5 + v * 0.22 * (1 - u), 0.0), ZV_L)
    grid(P.metal, 1, 1, lambda u, v: (-0.55 - 0.15 * u, 0.5 + v * 0.22 * (1 - u), 0.0), ZV_L, flip=True)
    P.col(0, 0, 0, 1.3, 0.7, 0.5)
    return P


def z_mail_post():
    """A post box on a street corner: a round cast column in Zeelich violet, the letter slot under its brass-lipped cap,
    the collection plate, a stepped foot."""
    P = Piece('mailPost')
    lathe(P.metal, [(0.24, 0.0), (0.24, 0.06), (0.2, 0.1), (0.2, 1.1), (0.23, 1.14), (0.23, 1.2)], 8, ZV,
          colfun=lambda j, k: BRASS if j == 4 else (ZV_D if j in (0, 1) else ZV))
    lathe(P.metal, [(0.24, 1.2), (0.18, 1.34), (0.06, 1.42), (0.0, 1.44)], 8, ZV_D)
    lathe(P.metal, [(0.03, 1.42), (0.045, 1.48), (0.0, 1.54)], 6, BRASS)
    box(P.metal, 0.18, 0.03, 0.02, 0, 1.0, 0.198, '#1a1420')
    box(P.metal, 0.2, 0.04, 0.01, 0, 1.04, 0.2, BRASS)
    box(P.metal, 0.16, 0.12, 0.008, 0, 0.7, 0.2, '#f2e6cc')
    P.col(0, 0, 0, 0.48, 1.5, 0.48)
    return P


def z_alien_fruit_crate():
    """An open crate of fruit from the outer worlds: spiked violet globes, pale gourds, a bunch of pink pods."""
    P = Piece('alienFruitCrate')
    M = T()
    open_crate(P.wood, 0.55, 0.28, 0.4, '#b89870', M)
    rng = random.Random(11)
    fr = [(ZV_L, 0.055), ('#f2e6a8', 0.05), (ALIEN_P, 0.04), (ZV_L, 0.05), ('#f2e6a8', 0.055)]
    for k, (c, r) in enumerate(fr):
        x, z = -0.17 + (k % 3) * 0.17, -0.08 + (k // 3) * 0.16
        ball(P.stone, r, x + rng.uniform(-0.02, 0.02), 0.2, z, c, n=5, rows=2, sy=1.0 if c != '#f2e6a8' else 1.4,
             colfun=(lambda j, k2, c=c: shade(c, 0.7) if k2 % 2 else c) if c == ZV_L else None)
    P.col(0, 0, 0, 0.56, 0.34, 0.42)
    return P


def z_jar_stand():
    """A big water jar on a wrought tripod stand by a door, the brass dipper hanging on its rim."""
    P = Piece('jarStand')
    torus(P.metal, 0.2, 0.012, 8, 3, '#2a2a30', M=T(0, 0.45, 0, rx=PI / 2))
    for k in range(3):
        a = k * 2 * PI / 3
        sweep(P.metal, [(0.2 * math.sin(a), 0.45, 0.2 * math.cos(a)), (0.28 * math.sin(a), 0.0, 0.28 * math.cos(a))], 0.014, 3, '#2a2a30')
    lathe(P.stone, [(0.0, 0.32), (0.14, 0.34), (0.26, 0.5), (0.27, 0.68), (0.16, 0.86), (0.13, 0.92), (0.15, 0.95)], 8, Z_STONE,
          colfun=lambda j, k: TEAL if j == 3 else Z_STONE)
    lathe(P.metal, [(0.0, 0.0), (0.05, 0.0), (0.055, 0.05)], 5, BRASS, M=T(0.18, 0.78, 0.0))
    cyl(P.metal, 0.007, 0.007, 0.24, 0.18, 0.82, 0.0, 4, BRASS, rz=0.4)
    P.col(0, 0, 0, 0.6, 0.95, 0.6)
    return P


def z_sack_pile():
    """Three sacks of grain and spice heaped by a stall, one with its mouth rolled open on a cone of red spice."""
    P = Piece('sackPile')
    sack(P.cloth, -0.2, 0.0, 0.42, 0.55, '#c8b080', ry=0.2)
    sack(P.cloth, 0.22, 0.05, 0.4, 0.5, '#b89a68', ry=-0.5)
    sack(P.cloth, 0.0, 0.38, 0.36, 0.42, '#d8c090', ry=1.0)
    lathe(P.stone, [(0.12, 0.0), (0.06, 0.06), (0.0, 0.08)], 6, '#c84a2a', M=T(0.0, 0.36, 0.38))
    box(P.cloth, 0.14, 0.1, 0.004, -0.2, 0.25, 0.21, ZV)
    P.col(0, 0, 0.1, 0.9, 0.55, 0.8)
    return P


def z_tea_set():
    """A low round table set for tea outside a house: the teapot with its curved spout, two bowls, two floor cushions."""
    P = Piece('teaSet')
    lathe(P.wood, [(0.36, 0.28), (0.4, 0.3), (0.38, 0.32), (0.0, 0.32)], 10, '#8a5a3a')
    for k in range(3):
        a = k * 2 * PI / 3
        sweep(P.wood, [(0.26 * math.sin(a), 0.29, 0.26 * math.cos(a)), (0.3 * math.sin(a), 0.0, 0.3 * math.cos(a))], 0.022, 4, '#6a4428')
    lathe(P.stone, [(0.0, 0.32), (0.07, 0.32), (0.1, 0.38), (0.09, 0.44), (0.05, 0.46), (0.0, 0.5)], 7, TEAL_L,
          colfun=lambda j, k: BRASS if j == 3 else TEAL_L)
    sweep(P.stone, [(0.08, 0.38, 0.0), (0.15, 0.42, 0.0), (0.18, 0.47, 0.0)], 0.014, 3, TEAL_L, rfun=lambda i: [1.0, 0.8, 0.6][i])
    sweep(P.stone, [(-0.08, 0.44, 0.0), (-0.14, 0.42, 0.0), (-0.09, 0.36, 0.0)], 0.01, 3, TEAL_L, caps=False)
    for k, (x, z) in enumerate(((0.2, 0.18), (-0.18, 0.2))):
        lathe(P.stone, [(0.0, 0.32), (0.035, 0.32), (0.05, 0.37), (0.047, 0.37)], 6, '#f2ece0', M=T(x, 0, z))
    for sx in (-1, 1):
        lathe(P.cloth, [(0.0, 0.0), (0.26, 0.0), (0.3, 0.06), (0.24, 0.12), (0.0, 0.13)], 8, ZV if sx > 0 else '#c84a3a',
              M=T(sx * 0.72, 0, 0.1), colfun=lambda j, k, c=(ZV if sx > 0 else '#c84a3a'): BRASS if j == 1 and k % 2 else c)
    P.col(0, 0, 0, 0.8, 0.5, 0.8)
    return P


def z_drum_planter():
    """An old fuel drum cut down, painted and planted: a tuft of broad leaves and two blooms in Zeelich's colours."""
    P = Piece('drumPlanter')
    prof = [(0.27, 0.0), (0.28, 0.02), (0.28, 0.2), (0.29, 0.22), (0.28, 0.42), (0.26, 0.42)]
    lathe(P.metal, prof, 10, TEAL, colfun=lambda j, k: TEAL_D if j in (0, 2, 4) else (TEAL if k % 3 else '#c84a3a'))
    disc(P.stone, 0.27, 10, '#3a2a20', M=T(0, 0.38, 0, rx=-PI / 2))
    leaf_tuft(P.cloth, 0, 0.38, 0, 0.42, ALIEN, n=5, seed=4)
    for k, (x, z, c) in enumerate(((0.06, 0.05, ALIEN_P), (-0.07, -0.02, ZV_L))):
        sweep(P.cloth, [(0, 0.38, 0), (x, 0.8 + 0.06 * k, z)], 0.008, 3, ALIEN_D, caps=False)
        flower(P.cloth, x, 0.8 + 0.06 * k, z, 0.06, c, n=5)
    P.col(0, 0, 0, 0.58, 0.42, 0.58)
    return P


def z_globe_lamp():
    """A street lamp on a tripod: a glass globe in a brass cap on a short post, the three legs braced by a ring."""
    P = Piece('globeLamp')
    for k in range(3):
        a = k * 2 * PI / 3
        sweep(P.metal, [(0.0, 1.0, 0.0), (0.18 * math.sin(a), 0.5, 0.18 * math.cos(a)), (0.35 * math.sin(a), 0.0, 0.35 * math.cos(a))], 0.02, 4, '#2a2a30')
    torus(P.metal, 0.17, 0.012, 10, 3, BRASS, M=T(0, 0.5, 0, rx=PI / 2))
    cyl(P.metal, 0.035, 0.03, 0.8, 0, 0.95, 0, 6, '#2a2a30')
    lathe(P.stone, [(0.0, 1.72), (0.1, 1.74), (0.17, 1.84), (0.17, 1.96), (0.1, 2.05), (0.06, 2.07)], 10, '#fff0c0',
          colfun=lambda j, k: '#fff8e0' if j in (2, 3) else '#ffe8a8')
    lathe(P.metal, [(0.08, 2.06), (0.12, 2.1), (0.08, 2.16), (0.0, 2.2)], 8, BRASS)
    lathe(P.metal, [(0.05, 1.7), (0.1, 1.72), (0.04, 1.74)], 8, BRASS)
    P.col(0, 0, 0, 0.3, 2.2, 0.3)
    P.spot('lampFlame', (0, 1.88, 0))
    return P


def z_hand_pump():
    """A cast-iron hand pump over a stone basin: the fluted barrel, the long handle up, the spout dripping into the basin."""
    P = Piece('handPump')
    for sz in (-1, 1):
        box(P.stone, 0.7, 0.3, 0.06, 0.1, 0, sz * 0.22, Z_STONE_D)
    for sx in (-1, 1):
        box(P.stone, 0.06, 0.3, 0.38, 0.1 + sx * 0.32, 0, 0, Z_STONE_D)
    disc(P.stone, 0.2, 8, '#6a8aa0', M=T(0.12, 0.24, 0, rx=-PI / 2) @ T(s=(1.5, 1.0, 1.0)))
    lathe(P.metal, [(0.1, 0.0), (0.1, 0.06), (0.07, 0.1), (0.07, 0.8), (0.09, 0.84), (0.06, 0.9), (0.0, 0.92)], 8, TEAL_D,
          M=T(-0.28, 0, 0), colfun=lambda j, k: TEAL_D if j in (0, 1, 4) else TEAL)
    sweep(P.metal, [(-0.24, 0.62, 0), (-0.05, 0.6, 0), (0.02, 0.5, 0)], 0.022, 4, TEAL_D, rfun=lambda i: [1.0, 0.9, 0.75][i])
    sweep(P.metal, [(-0.3, 0.88, 0), (-0.5, 1.05, 0), (-0.75, 1.12, 0)], 0.016, 3, TEAL_D)
    ball(P.metal, 0.03, -0.77, 1.1, 0, BRASS, n=4, rows=2)
    P.col(0.0, 0, 0, 0.9, 0.95, 0.5)
    return P


def z_sack_truck():
    """A porter's two-wheeled sack truck standing up, a crate strapped on it: the bent frame, the toe plate, two rubber
    wheels."""
    P = Piece('sackTruck')
    M = T(0, 0, 0, rx=-0.12)
    for sx in (-1, 1):
        sweep(P.metal, [(sx * 0.2, 0.15, -0.05), (sx * 0.2, 1.1, -0.1), (sx * 0.16, 1.25, -0.16)], 0.016, 4, '#c84a3a', M=M)
    for y in (0.4, 0.75, 1.05):
        box(P.metal, 0.4, 0.025, 0.025, 0, y, -0.07, '#c84a3a', M=M)
    box(P.metal, 0.42, 0.015, 0.2, 0, 0.12, 0.05, '#3a3a40', M=M)
    for sx in (-1, 1):
        lathe(P.metal, [(0.0, -0.035), (0.12, -0.04), (0.13, 0.0), (0.12, 0.04), (0.0, 0.035)], 8, '#2a2a2a', M=T(sx * 0.28, 0.13, -0.06, rz=PI / 2),
              colfun=lambda j, k: '#9a9aa0' if j in (0, 3) else '#2a2a2a')
    cyl(P.metal, 0.012, 0.012, 0.56, -0.28, 0.13, -0.06, 4, '#5a5a60', rz=-PI / 2)
    box(P.wood, 0.36, 0.34, 0.3, 0, 0.135, 0.12, '#c8a070', M=M)
    box(P.cloth, 0.38, 0.03, 0.31, 0, 0.36, 0.12, '#3a3a40', M=M)
    P.col(0, 0, 0, 0.6, 1.25, 0.45)
    return P


piece_set('zeelich',
          [('street', [z_trade_crates, z_sack_pile, z_alien_fruit_crate, z_mail_post, z_globe_lamp, z_hand_pump]),
           ('homes', [z_alien_pot, z_drum_planter, z_tea_set, z_jar_stand]),
           ('spaceport', [z_hover_scooter, z_sack_truck])],
          {'tradeCrates': MEDIUM, 'sackPile': SMALL, 'alienFruitCrate': SMALL, 'mailPost': SMALL, 'globeLamp': MEDIUM, 'handPump': SMALL,
           'alienPot': SMALL, 'drumPlanter': SMALL, 'teaSet': MEDIUM, 'jarStand': SMALL, 'hoverScooter': MEDIUM, 'sackTruck': SMALL},
          {'tradeCrates': 'the street\'s warehouse doors and the Spaceport\'s cargo apron', 'sackPile': 'by the street\'s stalls',
           'alienFruitCrate': 'the fruit stall and the inn\'s kitchen door', 'mailPost': 'the street corner by the council steps',
           'globeLamp': 'the council square and the Spaceport\'s walk (spot lampFlame)', 'handPump': 'a small square off the street',
           'alienPot': 'house doors and balconies', 'drumPlanter': 'the street\'s poorer end, by the Wannies\' houses',
           'teaSet': 'outside a house in the residential lane', 'jarStand': 'house doors',
           'hoverScooter': 'parked at the kerb on the street and at the Spaceport', 'sackTruck': 'the Spaceport\'s cargo apron'})


# ==================================================================== THE ZEELICH ISLES (the Mosquibee, Platform, Undergas
# isles and the island harbours)
I_WOOD, I_WOOD_D = '#8a6a4a', '#5e4630'
HONEY = '#f2a428'


def i_fruit_basket():
    """A wide, shallow basket of island fruit with a bent handle: yellow, red and green fruit heaped in it."""
    P = Piece('fruitBasket')
    lathe(P.cloth, [(0.16, 0.0), (0.24, 0.03), (0.3, 0.1), (0.33, 0.15), (0.34, 0.17)], 10, STRAW, cap_bot=True,
          colfun=lambda j, k: STRAW_D if (j + k) % 2 else STRAW)
    sweep(P.wood, [(-0.33, 0.16, 0)] + [(-0.33 * math.cos(t), 0.17 + 0.25 * math.sin(t), 0) for t in (0.8, 1.57, 2.34)] + [(0.33, 0.16, 0)],
          0.012, 3, STRAW_D, caps=False)
    rng = random.Random(21)
    for k, c in enumerate(('#f2d040', '#d8402a', '#7ab040', '#f2d040', '#e88a2a', '#d8402a')):
        a = k * 1.05
        r = 0.0 if k == 0 else 0.17
        ball(P.stone, 0.06, r * math.sin(a), 0.08 + (0.05 if k == 0 else 0.0), r * math.cos(a), c, n=5, rows=2, sy=rng.uniform(0.9, 1.3))
    P.col(0, 0, 0, 0.68, 0.3, 0.68)
    return P


def i_hive_frames():
    """Honeycomb frames out of the hives, standing in a rack to be cut: six wooden frames filled with amber comb, the
    smoker can and the bellows on the rack's end."""
    P = Piece('hiveFrames')
    for sx in (-1, 1):
        box(P.wood, 0.06, 0.55, 0.4, sx * 0.4, 0, 0, I_WOOD_D)
    for sz in (-1, 1):
        box(P.wood, 0.86, 0.04, 0.04, 0, 0.5, sz * 0.15, I_WOOD)
    for k in range(6):
        x = -0.3 + k * 0.12
        box(P.wood, 0.025, 0.36, 0.34, x, 0.18, 0, I_WOOD if k % 2 else '#a07a54')
        box(P.stone, 0.04, 0.3, 0.28, x, 0.21, 0, HONEY if k % 3 else '#d88a18')   # (ZFIGHT-613: 7.5 mm proud of the frame; 0.03 was in its plane)
    lathe(P.metal, [(0.06, 0.0), (0.06, 0.16), (0.04, 0.2), (0.015, 0.26)], 6, '#9aa0a6', M=T(0.55, 0.0, 0.1), cap_bot=True)
    box(P.wood, 0.14, 0.02, 0.1, 0.56, 0.0, -0.12, '#6a4a30', ry=0.3)
    P.col(0, 0, 0, 0.9, 0.55, 0.42)
    return P


def i_rope_coil():
    """A coil of heavy mooring rope flaked down on the quay, its end trailing off."""
    P = Piece('ropeCoil')
    for k, (R, y) in enumerate(((0.32, 0.035), (0.26, 0.09), (0.2, 0.135))):
        torus(P.cloth, R, 0.035, 12, 3, ROPE if k % 2 else ROPE_D, M=T(0.0, y, 0.0, rx=PI / 2),
              colfun=lambda i, j: ROPE if (i + j) % 2 else ROPE_D)
    sweep(P.cloth, [(0.32, 0.035, 0.0), (0.5, 0.03, 0.15), (0.75, 0.03, 0.1), (0.95, 0.035, 0.25)], 0.033, 3, ROPE_D, caps=False)
    P.col(0, 0, 0, 0.72, 0.17, 0.72)
    return P


def i_buoy_pile():
    """Three marker buoys brought ashore for painting: round floats with their colour bands and the iron eye on top,
    one lying on its side."""
    P = Piece('buoyPile')
    prof = [(0.0, 0.0), (0.16, 0.04), (0.22, 0.2), (0.18, 0.36), (0.05, 0.42), (0.0, 0.42)]
    for i, (M, c) in enumerate(((T(-0.22, 0, 0), D_RED), (T(0.22, 0, 0.05), '#f2d040'), (T(0.0, 0.2, 0.36, rx=PI / 2 - 0.2) @ T(0, -0.2, 0), '#2f8a6a'))):
        lathe(P.metal, prof, 7, c, M=M, colfun=lambda j, k, c=c: '#f2f2ea' if j == 2 else (shade(c, 0.8) if j == 0 else c))
        cyl(P.metal, 0.03, 0.03, 0.06, 0, 0.42, 0, 4, '#3a3a3a', M=M, rx=PI / 2)
    P.col(0, 0, 0.1, 0.9, 0.45, 0.8)
    return P


def i_eel_traps():
    """Two wicker eel traps drying on the shingle: long cones of woven withy with their inner funnels, tied to a stake."""
    P = Piece('eelTraps')
    prof = [(0.0, 0.0), (0.07, 0.08), (0.14, 0.35), (0.18, 0.65), (0.19, 0.8)]
    for i, (x, z, ry) in enumerate(((0.0, -0.2, 0.15), (0.05, 0.22, -0.2))):
        M = T(x, 0.19, z, ry=ry, rz=PI / 2) @ T(0, -0.4, 0)
        lathe(P.cloth, prof, 8, STRAW, M=M, colfun=lambda j, k: STRAW_D if (j + k) % 2 else STRAW)
        lathe(P.cloth, [(0.17, 0.8), (0.1, 0.68), (0.04, 0.6)], 8, STRAW_D, M=M)
    cyl(P.wood, 0.02, 0.012, 0.5, -0.6, 0.0, 0.0, 4, I_WOOD_D)
    sweep(P.cloth, [(-0.6, 0.35, 0.0), (-0.4, 0.2, -0.15), (-0.4, 0.2, 0.2)], 0.008, 3, ROPE_D, caps=False)
    P.col(0, 0, 0, 1.0, 0.4, 0.8)
    return P


def i_floats_net():
    """Netting heaped on the quay with three glass fishing floats caught in it: green, blue and amber glass."""
    P = Piece('floatsNet')

    def heap(u, v):
        x, z = (u - 0.5) * 1.0, (v - 0.5) * 0.8
        h = max(0.0, 0.22 * (1 - (x / 0.5) ** 2) * (1 - (z / 0.4) ** 2)) + 0.02 * math.sin(u * 17 + v * 9)
        return (x, h + 0.01, z)
    grid(P.cloth, 4, 3, heap, '#7a6a4a', flip=True, colfun=lambda u, v: '#7a6a4a' if (int(u * 4) + int(v * 3)) % 2 else '#5e5038')
    grid(P.cloth, 4, 3, heap, '#5e5038')
    for k, (x, z, c) in enumerate(((-0.18, 0.05, '#4aa080'), (0.15, -0.08, '#4a7ac0'), (0.05, 0.2, '#d8a040'))):
        ball(P.stone, 0.1, x, 0.12, z, c, n=6, rows=3, colfun=lambda j, k2, c=c: '#e8f4f0' if j == 1 and k2 == 0 else c)
    P.col(0, 0, 0, 1.0, 0.32, 0.8)
    return P


def i_fish_rack():
    """A rack of fish split and hung to dry in the sea wind: two A-frame ends, the top pole and two rails, eight fish
    hanging by their tails."""
    P = Piece('fishRack')
    L, H = 2.0, 1.6
    for sx in (-1, 1):
        for sz in (-1, 1):
            sweep(P.wood, [(sx * L / 2, H, 0.0), (sx * L / 2, 0.0, sz * 0.45)], 0.03, 4, I_WOOD_D)
    cyl(P.wood, 0.03, 0.03, L + 0.2, -L / 2 - 0.1, H - 0.02, 0, 6, I_WOOD, rz=-PI / 2)
    for y in (1.15,):
        for sz in (-1, 1):
            cyl(P.wood, 0.022, 0.022, L, -L / 2, y, sz * 0.13, 5, I_WOOD, rz=-PI / 2)
    prof = [(0.0, 0.0), (0.03, 0.04), (0.05, 0.14), (0.02, 0.26), (0.0, 0.29)]
    for k in range(8):
        x = -0.78 + k * 0.22
        sz = -1 if k % 2 else 1
        y0 = (H - 0.04) if k % 3 == 0 else 1.13
        z0 = 0.0 if k % 3 == 0 else sz * 0.13
        lathe(P.stone, prof, 4, '#c8b89a', M=T(x, y0 - 0.32, z0, ry=0.4 * k) @ T(s=(1.0, 1.0, 0.35)),
              colfun=lambda j, k2: '#8a7a5a' if k2 == 0 else '#c8b89a')
    P.col(0, 0, 0, L, H, 0.9)
    return P


def i_lifebuoy_post():
    """A lifebuoy on its post at the quay's edge: a painted post with a little roof board, the ring in red and white
    on its hook, the line coiled under it."""
    P = Piece('lifebuoyPost')
    box(P.wood, 0.1, 1.6, 0.1, 0, 0, 0, '#e8e2d4')
    box(P.wood, 0.4, 0.03, 0.22, 0, 1.6, 0.06, TEAL_D, rx=0.2)
    box(P.metal, 0.03, 0.06, 0.1, 0, 1.38, 0.08, '#3a3a3a')
    torus(P.cloth, 0.22, 0.05, 12, 4, D_RED, M=T(0, 1.14, 0.12), colfun=lambda i, j: '#f2f2ea' if (i // 3) % 2 else D_RED)
    torus(P.cloth, 0.12, 0.012, 8, 3, ROPE, M=T(0, 0.6, 0.1))
    box(P.cloth, 0.24, 0.12, 0.006, 0, 0.3, 0.053, '#f2f2ea')
    P.col(0, 0, 0, 0.5, 1.6, 0.4)
    return P


def i_tar_pot():
    """A tar pot on three iron legs over a fire ring of stones, the brush left in it, for the boats' seams."""
    P = Piece('tarPot')
    lathe(P.stone, [(0.38, 0.0), (0.36, 0.08), (0.28, 0.1), (0.26, 0.04)], 8, '#7a7268', colfun=lambda j, k: '#6a625a' if k % 2 else '#8a8278')
    ball(P.stone, 0.08, 0, 0.0, 0, '#e8601a', n=5, rows=2, sy=0.6)
    for k in range(3):
        a = k * 2 * PI / 3
        sweep(P.metal, [(0.18 * math.sin(a), 0.35, 0.18 * math.cos(a)), (0.3 * math.sin(a), 0.0, 0.3 * math.cos(a))], 0.014, 3, '#2a2a2a')
    lathe(P.metal, [(0.08, 0.28), (0.18, 0.32), (0.22, 0.45), (0.21, 0.58), (0.23, 0.6)], 8, '#2a2a2e', cap_bot=True)
    disc(P.stone, 0.2, 8, '#0e0c0a', M=T(0, 0.56, 0, rx=-PI / 2))
    cyl(P.wood, 0.012, 0.012, 0.5, 0.05, 0.5, 0.0, 4, I_WOOD, rz=0.5)
    box(P.cloth, 0.06, 0.08, 0.04, 0.1, 0.45, 0.0, '#1a1410', rz=0.5)
    P.col(0, 0, 0, 0.6, 0.6, 0.6)
    return P


def i_sail_trestle():
    """A sail being mended on two trestles: the canvas rolled at one end and spread over the other, the patch, the
    sailmaker's palm and needle."""
    P = Piece('sailTrestle')
    for sx in (-1, 1):
        x = sx * 0.8
        box(P.wood, 0.1, 0.06, 0.8, x, 0.7, 0, I_WOOD)
        for sz in (-1, 1):
            for dx in (-1, 1):
                sweep(P.wood, [(x, 0.7, sz * 0.35), (x + dx * 0.15, 0.0, sz * 0.4)], 0.02, 4, I_WOOD_D)
    cyl(P.cloth, 0.12, 0.12, 0.9, -0.95, 0.88, -0.45, 8, '#ece2c8', rx=PI / 2)
    CANV = '#ece2c8'

    def sail(u, v):
        x = -0.85 + u * 1.9
        z = (v - 0.5) * 0.9
        y = 0.77 + 0.1 * (1 - u) + (-0.25 * (abs(z) - 0.4) / 0.05 if abs(z) > 0.4 else 0)
        return (x, max(0.4, y), z)
    grid(P.cloth, 4, 3, sail, CANV, flip=True, colfun=lambda u, v: '#c84a3a' if 0.5 < u < 0.75 and 0.33 < v < 0.66 else CANV)
    grid(P.cloth, 4, 3, sail, shade(CANV, 0.8))
    box(P.cloth, 0.06, 0.03, 0.08, 0.3, 0.78, 0.1, '#6a4a30')
    P.col(0, 0, 0, 1.9, 0.9, 1.0)
    return P


def i_water_butt():
    """A rain barrel at a house corner on its stand of two bricks, the downpipe coming into its lid, a brass tap."""
    P = Piece('waterButt')
    for sx in (-1, 1):
        box(P.stone, 0.18, 0.18, 0.4, sx * 0.15, 0, 0, '#a8604a')
    prof = [(0.28, 0.18), (0.31, 0.2), (0.34, 0.5), (0.34, 0.6), (0.31, 0.92), (0.29, 0.94)]
    lathe(P.wood, prof, 10, I_WOOD, cap_bot=True, colfun=lambda j, k: '#4a4a4a' if j in (0, 2, 4) else (I_WOOD if k % 2 else I_WOOD_D))
    disc(P.wood, 0.29, 10, I_WOOD_D, M=T(0, 0.93, 0, rx=-PI / 2))
    sweep(P.metal, [(0.15, 0.94, -0.1), (0.2, 1.2, -0.3), (0.2, 1.8, -0.32)], 0.04, 4, '#7a8a8a')
    cyl(P.metal, 0.018, 0.018, 0.08, 0.0, 0.3, 0.33, 4, BRASS, rx=PI / 2)
    P.col(0, 0, 0, 0.7, 0.94, 0.7)
    P.spot('wall', (0.2, 1.8, -0.36))
    return P


def i_smoker_barrel():
    """A fish smoker made from an old barrel: a door cut in its side, a stovepipe chimney with a cap, kindling by it."""
    P = Piece('smokerBarrel')
    prof = [(0.3, 0.0), (0.33, 0.04), (0.36, 0.4), (0.33, 0.78), (0.3, 0.82)]
    lathe(P.wood, prof, 9, '#6a4a30', cap_bot=True, cap_top=True,
          colfun=lambda j, k: '#3a3a3a' if j in (0, 3) else ('#6a4a30' if k % 2 else '#4a3220'))
    box(P.wood, 0.3, 0.32, 0.02, 0, 0.22, 0.355, '#2a1e14')
    box(P.metal, 0.04, 0.06, 0.02, 0.12, 0.36, 0.37, '#3a3a3a')
    cyl(P.metal, 0.06, 0.06, 0.6, 0.12, 0.8, -0.08, 6, '#3a3a3e')
    lathe(P.metal, [(0.05, 1.42), (0.12, 1.44), (0.0, 1.52)], 6, '#3a3a3e', M=T(0.12, 0.0, -0.08))
    for k in range(3):
        cyl(P.wood, 0.03, 0.03, 0.45, 0.38, 0.03 + 0.05 * k, 0.2 - 0.06 * k, 5, '#8a6a44', rx=PI / 2, ry=0.3 * k)
    P.col(0, 0, 0, 0.72, 0.82, 0.72)
    return P


piece_set('isles',
          [('harbour', [i_rope_coil, i_buoy_pile, i_floats_net, i_lifebuoy_post, i_tar_pot, i_sail_trestle]),
           ('fishing', [i_eel_traps, i_fish_rack, i_smoker_barrel]),
           ('homes', [i_fruit_basket, i_hive_frames, i_water_butt])],
          {'ropeCoil': SMALL, 'buoyPile': SMALL, 'floatsNet': SMALL, 'lifebuoyPost': SMALL, 'tarPot': SMALL, 'sailTrestle': MEDIUM,
           'eelTraps': SMALL, 'fishRack': MEDIUM, 'smokerBarrel': SMALL, 'fruitBasket': SMALL, 'hiveFrames': MEDIUM, 'waterButt': SMALL},
          {'ropeCoil': 'every island\'s quay, by the bollards', 'buoyPile': 'the Platform isle\'s slipway', 'floatsNet': 'the quays, by the fishing boats',
           'lifebuoyPost': 'quay ends and the ferry landing', 'tarPot': 'the slipway, by a boat drawn up', 'sailTrestle': 'the sail loft\'s door on Otringal\'s harbour',
           'eelTraps': 'the shingle beaches', 'fishRack': 'the islands\' fishing beaches', 'smokerBarrel': 'by the fishermen\'s huts',
           'fruitBasket': 'house doors and the islands\' market', 'hiveFrames': 'the Mosquibee isle, by the hives', 'waterButt': 'house corners (spot wall: the downpipe)'})


# ==================================================================== BALLASTRA (the harbour, the gardens, the arches, the
# House of Balances)
def b_scales():
    """A bronze balance on a stone pedestal, the kind the House of Balances checks: the column, the beam with its
    pointer, two pans on chains."""
    P = Piece('scales')
    box(P.stone, 0.5, 0.8, 0.4, 0, 0, 0, B_STONE)
    lathe(P.metal, [(0.12, 0.8), (0.12, 0.83), (0.06, 0.86), (0.04, 0.9)], 8, BRONZE, cap_top=True)
    cyl(P.metal, 0.02, 0.018, 0.45, 0, 0.9, 0, 6, BRONZE)
    box(P.metal, 0.62, 0.025, 0.025, 0, 1.33, 0, BRONZE)
    box(P.metal, 0.012, 0.14, 0.01, 0, 1.2, 0.02, '#2a2a2a')
    for sx in (-1, 1):
        x = sx * 0.3
        for k in range(3):
            a = k * 2 * PI / 3
            sweep(P.metal, [(x, 1.33, 0), (x + 0.09 * math.sin(a), 1.02, 0.09 * math.cos(a))], 0.003, 3, '#8a6a3a', caps=False)
        lathe(P.metal, [(0.0, 0.98), (0.07, 0.99), (0.11, 1.02)], 8, BRONZE, M=T(x, 0, 0))
    P.col(0, 0, 0, 0.5, 0.8, 0.4)
    return P


def b_weight_stack():
    """A tray of bronze weights in five sizes, stepped, each with its knob and stamped band."""
    P = Piece('weightStack')
    box(P.wood, 0.6, 0.03, 0.22, 0, 0, 0, B_TIMBER)
    for k, s in enumerate((1.0, 0.82, 0.66, 0.52, 0.4)):
        x = -0.22 + sum((1.0, 0.82, 0.66, 0.52, 0.4)[:k]) * 0.12 + s * 0.06
        h = 0.14 * s
        lathe(P.metal, [(0.07 * s, 0.03), (0.075 * s, 0.03 + h * 0.5), (0.06 * s, 0.03 + h), (0.02 * s, 0.03 + h * 1.25)], 8, BRONZE,
              M=T(x, 0, 0), colfun=lambda j, k2: '#8a5a2a' if j == 1 else BRONZE)
    P.col(0, 0, 0, 0.6, 0.2, 0.22)
    return P


def b_seed_trays():
    """Seed trays on a garden wall: three shallow wooden trays of seedlings, one stacked empty."""
    P = Piece('seedTrays')
    for k, (x, y, z, full) in enumerate(((-0.3, 0.0, 0.0, True), (0.3, 0.0, 0.02, True), (0.0, 0.0, 0.42, False))):
        box(P.wood, 0.5, 0.02, 0.35, x, y, z, B_TIMBER_D)
        for sz in (-1, 1):
            box(P.wood, 0.5, 0.07, 0.015, x, y, z + sz * 0.17, B_TIMBER)
        for sx in (-1, 1):
            box(P.wood, 0.015, 0.07, 0.32, x + sx * 0.243, y, z, B_TIMBER)
        if full:
            box(P.stone, 0.47, 0.03, 0.32, x, y + 0.02, z, '#4a3a2a')
            for j in range(3):
                leaf_tuft(P.cloth, x - 0.15 + j * 0.15, y + 0.05, z, 0.09, LEAF if j % 2 else '#7ab04a', n=2, seed=k * 3 + j)
    P.col(0, 0, 0.2, 1.1, 0.12, 0.8)
    return P


def b_garden_tools():
    """Garden tools leaning on a wall: a rake, a hoe and a spade with a bronze-shod blade, a pair of gloves on the ground."""
    P = Piece('gardenTools')
    for k, (x, rz) in enumerate(((-0.25, 0.06), (0.0, -0.04), (0.25, 0.03))):
        M = T(x, 0, 0.1, rx=-0.2, rz=rz)
        cyl(P.wood, 0.016, 0.016, 1.3, 0, 0.12 if k < 2 else 0.25, 0, 4, B_TIMBER, M=M)
        if k == 0:
            box(P.metal, 0.36, 0.03, 0.03, 0, 0.1, 0, '#5a5a5a', M=M)
            for j in range(6):
                box(P.metal, 0.012, 0.09, 0.012, -0.15 + j * 0.06, 0.02, 0.02, '#5a5a5a', M=M)
        elif k == 1:
            box(P.metal, 0.16, 0.12, 0.012, 0, 0.0, 0.02, '#6a6a6a', M=M)
        else:
            box(P.metal, 0.2, 0.26, 0.015, 0, 0.0, 0.0, BRONZE, M=M)
            box(P.wood, 0.14, 0.03, 0.03, 0, 1.55, 0, B_TIMBER_D, M=M)
    for k in range(2):
        box(P.cloth, 0.08, 0.02, 0.16, 0.45 + k * 0.1, 0, 0.3, '#c8a878', ry=0.4 + 0.3 * k)
    P.col(0, 0, 0, 0.7, 0.4, 0.3)
    P.spot('wall', (0, 1.4, -0.15))
    return P


def b_fish_basket():
    """A flat fish basket off the morning's boat: four fish laid in it on wet leaves."""
    P = Piece('fishBasket')
    lathe(P.cloth, [(0.28, 0.0), (0.34, 0.04), (0.38, 0.1), (0.39, 0.12)], 10, STRAW, cap_bot=True,
          colfun=lambda j, k: STRAW_D if (j + k) % 2 else STRAW)
    leaf_tuft(P.cloth, 0, 0.03, 0, 0.3, '#5a8a3a', n=3, seed=31)
    prof = [(0.0, 0.0), (0.035, 0.04), (0.045, 0.13), (0.02, 0.25), (0.0, 0.28)]
    for k, (x, z, rz) in enumerate(((-0.1, -0.12, PI / 2), (0.08, -0.05, -PI / 2), (-0.08, 0.08, PI / 2), (0.1, 0.15, -PI / 2))):
        F = T(x, 0.08, z, rz=rz, ry=0.2 * k) @ T(0, -0.14, 0) @ T(s=(1.0, 1.0, 0.7))
        lathe(P.stone, prof, 4, '#9aa8b0', M=F, colfun=lambda j, k2: '#4a5a68' if k2 == 0 else '#b8c4cc')
        grid(P.stone, 1, 1, lambda u, v: (0.0, 0.26 + v * 0.06, (u - 0.5) * 0.08 * (0.4 + v)), '#4a5a68', M=F)
        grid(P.stone, 1, 1, lambda u, v: (0.0, 0.26 + v * 0.06, (u - 0.5) * 0.08 * (0.4 + v)), '#4a5a68', M=F, flip=True)
    P.col(0, 0, 0, 0.78, 0.14, 0.78)
    return P


def b_amphora_rack():
    """A timber rack of three amphorae laid on their sides, the canal's oil and wine, their necks stoppered."""
    P = Piece('amphoraRack')
    for sx in (-1, 1):
        for sz in (-1, 1):
            box(P.wood, 0.07, 0.7, 0.07, sx * 0.55, 0, sz * 0.3, B_TIMBER_D)
        box(P.wood, 0.07, 0.06, 0.66, sx * 0.55, 0.3, 0, B_TIMBER)
    for sz in (-1, 1):
        box(P.wood, 1.18, 0.06, 0.06, 0, 0.3, sz * 0.3, B_TIMBER)
    prof = [(0.0, 0.0), (0.06, 0.04), (0.16, 0.25), (0.17, 0.42), (0.1, 0.62), (0.06, 0.68), (0.07, 0.74)]
    for k in range(3):
        x = -0.36 + k * 0.36
        M = T(x, 0.5, -0.38, rx=PI / 2)
        lathe(P.stone, prof, 8, TERRA if k != 1 else CELADON, M=M, colfun=lambda j, k2, c=(TERRA if k != 1 else CELADON): '#2a2420' if j == 3 else c)
        lathe(P.wood, [(0.06, 0.74), (0.05, 0.8), (0.0, 0.81)], 6, '#c8a070', M=M)
    P.col(0, 0, 0, 1.2, 0.7, 0.7)
    return P


def b_wash_basin():
    """A stone wash basin on its pedestal in a courtyard, the bronze spout above it, a linen towel over its rim."""
    P = Piece('washBasin')
    prof = [(0.22, 0.0), (0.22, 0.06), (0.12, 0.1), (0.1, 0.55), (0.3, 0.75), (0.38, 0.82), (0.38, 0.86), (0.3, 0.86), (0.24, 0.76)]
    lathe(P.stone, prof, 10, B_STONE, colfun=lambda j, k: B_STONE_D if j in (0, 5, 6) else B_STONE)
    disc(P.stone, 0.27, 10, '#7aa0b0', M=T(0, 0.8, 0, rx=-PI / 2))
    box(P.stone, 0.2, 1.2, 0.12, 0, 0, -0.52, B_STONE_D)
    sweep(P.metal, [(0, 1.05, -0.46), (0, 1.07, -0.28), (0, 1.0, -0.2)], 0.022, 4, BRONZE)

    grid(P.cloth, 1, 4, lambda u, v: (0.34 + 0.06 * min(1.0, v * 2), 0.88 - 0.35 * max(0.0, v - 0.4) / 0.6, (u - 0.5) * 0.22), '#f2ece0')
    grid(P.cloth, 1, 4, lambda u, v: (0.34 + 0.06 * min(1.0, v * 2), 0.88 - 0.35 * max(0.0, v - 0.4) / 0.6, (u - 0.5) * 0.22), '#d8d0c0', flip=True)
    P.col(0, 0, 0, 0.76, 0.86, 0.76)
    return P


def b_mooring_pole():
    """A canal mooring pole driven by a landing: striped in the house's colours, a bronze cap and ring, a boat's line
    made fast on it."""
    P = Piece('mooringPole')
    lathe(P.wood, [(0.09, -0.3), (0.085, 0.8), (0.08, 1.6), (0.075, 2.4)], 8, '#f2ece0',
          colfun=lambda j, k: ('#2f6a8a' if j == 1 else '#f2ece0') if j < 3 else '#c84a3a')
    lathe(P.metal, [(0.085, 2.4), (0.1, 2.44), (0.06, 2.52), (0.0, 2.56)], 8, BRONZE)
    torus(P.metal, 0.11, 0.014, 8, 3, BRONZE, M=T(0, 1.0, 0, rx=PI / 2))
    torus(P.cloth, 0.11, 0.022, 8, 3, '#c8a878', M=T(0, 0.85, 0, rx=PI / 2 - 0.2))
    sweep(P.cloth, [(0.1, 0.85, 0.0), (0.4, 0.5, 0.2), (0.8, 0.15, 0.3)], 0.02, 3, '#c8a878', caps=False)
    P.col(0, 0, 0, 0.2, 2.5, 0.2)
    P.spot('rope', (0.8, 0.15, 0.3))
    return P


def b_sundial():
    """A sundial in the gardens: a turned stone pedestal, the bronze dial with its hour marks and the gnomon."""
    P = Piece('sundial')
    lathe(P.stone, [(0.3, 0.0), (0.3, 0.08), (0.2, 0.12), (0.14, 0.3), (0.12, 0.7), (0.2, 0.84), (0.28, 0.9), (0.28, 0.95), (0.0, 0.95)], 10, B_STONE,
          colfun=lambda j, k: B_STONE_D if j in (0, 1, 6) else B_STONE)
    lathe(P.metal, [(0.25, 0.95), (0.26, 0.97), (0.0, 0.97)], 10, BRONZE, colfun=lambda j, k: '#8a5a2a' if j == 0 else BRONZE)
    for k in range(8):
        a = PI * (k / 7.0) - PI / 2
        box(P.metal, 0.01, 0.006, 0.05, 0.2 * math.sin(a), 0.97, 0.2 * math.cos(a) * -1 + 0.0, '#5a3a1a', ry=a)
    grid(P.metal, 1, 1, lambda u, v: (0.0, 0.97 + v * 0.16 * (1 - u), -0.18 + u * 0.36), BRONZE)
    grid(P.metal, 1, 1, lambda u, v: (0.0, 0.97 + v * 0.16 * (1 - u), -0.18 + u * 0.36), BRONZE, flip=True)
    P.col(0, 0, 0, 0.6, 0.97, 0.6)
    return P


def b_chime_pipes():
    """Celadon chime pipes on a bracket by a garden gate: a bronze ring, five glazed pipes on cords, the clapper."""
    P = Piece('chimePipes')
    box(P.wood, 0.1, 2.1, 0.1, 0, 0, 0, B_TIMBER_D)
    box(P.wood, 0.5, 0.06, 0.06, 0.24, 2.0, 0, B_TIMBER)
    hx, hy = 0.42, 2.0
    sweep(P.cloth, [(hx, hy, 0), (hx, hy - 0.12, 0)], 0.004, 3, '#5a4a3a', caps=False)
    torus(P.metal, 0.08, 0.008, 8, 3, BRONZE, M=T(hx, hy - 0.14, 0, rx=PI / 2))
    for k in range(5):
        a = k * 2 * PI / 5
        x, z = hx + 0.08 * math.sin(a), 0.08 * math.cos(a)
        L = 0.24 + 0.05 * k
        sweep(P.cloth, [(x, hy - 0.14, z), (x, hy - 0.2, z)], 0.003, 3, '#5a4a3a', caps=False)
        cyl(P.stone, 0.02, 0.02, L, x, hy - 0.2 - L, z, 5, CELADON)
    ball(P.wood, 0.03, hx, hy - 0.45, 0, BRONZE, n=4, rows=2)
    P.col(0, 0, 0, 0.12, 2.1, 0.12)
    P.spot('hook', (hx, hy, 0))
    return P


def b_reed_bundles():
    """Bundles of cut reeds standing to dry by the reed people's houses, each bound with a cord, the heads feathered."""
    P = Piece('reedBundles')
    for k, (x, z, h, lean) in enumerate(((-0.25, 0.0, 1.6, 0.06), (0.05, 0.08, 1.8, -0.04), (0.3, -0.05, 1.5, 0.1))):
        M = T(x, 0, z, rz=lean)
        cyl(P.cloth, 0.11, 0.09, h, 0, 0, 0, 7, '#c8b070', M=M)
        for j in range(4):
            a = j * PI / 2 + 0.3 * k
            sweep(P.cloth, [(0.0, h - 0.05, 0.0), (0.1 * math.sin(a), h + 0.2, 0.1 * math.cos(a)), (0.18 * math.sin(a), h + 0.3, 0.18 * math.cos(a))],
                  0.03, 3, '#c8b898' if j % 2 else '#a8987a', M=M, caps=False, rfun=lambda i: [1.0, 0.7, 0.15][i])
        cyl(P.cloth, 0.112, 0.108, 0.04, 0, h * 0.6, 0, 7, '#6a4a2a', M=M, caps=False)
    P.col(0, 0, 0, 0.8, 1.9, 0.4)
    return P


def b_pottery_wheel():
    """A potter's kick wheel in a workshop yard: the timber frame, the heavy flywheel at the foot, the wheel head with a
    pot half thrown on it, the potter's stool."""
    P = Piece('potteryWheel')
    for sx in (-1, 1):
        for sz in (-1, 1):
            box(P.wood, 0.06, 0.75, 0.06, sx * 0.3, 0, sz * 0.3, B_TIMBER_D)
    box(P.wood, 0.7, 0.04, 0.7, 0, 0.72, 0, B_TIMBER)
    lathe(P.stone, [(0.32, 0.06), (0.33, 0.14), (0.0, 0.14)], 12, B_STONE_D, M=T(0, 0, 0))
    cyl(P.metal, 0.02, 0.02, 0.7, 0, 0.14, 0, 4, '#3a3a3a')
    lathe(P.wood, [(0.16, 0.76), (0.17, 0.8), (0.0, 0.8)], 10, B_TIMBER_D)
    lathe(P.stone, [(0.0, 0.8), (0.07, 0.8), (0.1, 0.88), (0.08, 0.96), (0.05, 1.0), (0.055, 1.02)], 8, '#a8704a')
    box(P.wood, 0.3, 0.04, 0.3, 0.0, 0.42, 0.62, B_TIMBER)
    legs4(P.wood, 0.22, 0.22, 0.42, 0.016, B_TIMBER_D, z=0.62, n=4)
    P.col(0, 0, 0, 0.7, 0.8, 0.7)
    return P


piece_set('ballastra',
          [('balances', [b_scales, b_weight_stack]),
           ('gardens', [b_seed_trays, b_garden_tools, b_sundial, b_chime_pipes, b_wash_basin]),
           ('harbour', [b_fish_basket, b_amphora_rack, b_mooring_pole]),
           ('arches', [b_reed_bundles, b_pottery_wheel])],
          {'scales': MEDIUM, 'weightStack': SMALL, 'seedTrays': SMALL, 'gardenTools': SMALL, 'sundial': MEDIUM, 'chimePipes': SMALL,
           'washBasin': SMALL, 'fishBasket': SMALL, 'amphoraRack': MEDIUM, 'mooringPole': SMALL, 'reedBundles': SMALL, 'potteryWheel': MEDIUM},
          {'scales': 'the House of Balances\' entrance and the harbour\'s weigh-house', 'weightStack': 'beside the scales, on the weigh-house counter',
           'seedTrays': 'the gardens\' terraces, on a wall top', 'gardenTools': 'the gardens\' shed wall (spot wall)', 'sundial': 'the gardens\' middle lawn',
           'chimePipes': 'the gardens\' gate (or an eave: spot hook)', 'washBasin': 'the arch dwellers\' courtyards', 'fishBasket': 'the harbour\'s quay by the boats',
           'amphoraRack': 'the harbour\'s storehouse door', 'mooringPole': 'the canal landings (spot rope)', 'reedBundles': 'by the reed people\'s houses',
           'potteryWheel': 'a workshop yard under the arches'})


if __name__ == '__main__':
    groups, limits = KITS[REGION]
    run(groups, limits, OUT, BLEND, order='ORDER-139', tag='dress139_' + REGION)
