# ORDER-134 (docs/lba-maturity/HANDS-134.md): the residents' hand props, for the work poses that hold nothing
# (workhands.js's acts; walkers.js's stop acts), gripped by the ball hands (HANDS-292). In the kit language of ORDER-122/
# 126/130-133 (kit122_poly.py's run()). Each piece is under 300 triangles.
#
# THE GRIP (every piece the same): the piece's origin is the middle of the fist, and the part the fist closes round
# runs along the piece's +z through it. So the piece goes on the right hand's bone (`handR` on the polygon residents,
# rig.j.armR.hand on the rig's own) with NO turn, at the palm: GRIP_HAND below (handik.js PALM, 2 cm into the curled
# fingers). In the hand bone's space the fingers point along -y and the palm faces +x (handik.js), so a fist's bar runs
# along z: a hanging arm holds a bail or a handle level, a work pose's forward arm holds it across. A piece that hangs
# (a basket, a bucket, a can, a lantern) hangs toward the fingers (-y), as walkers.js's CARRY kinds do.
# Each piece's spot `grip` says it again: { p: [0,0,0], bone: 'handR', axis: [0,0,1], hand: GRIP_HAND }.
#   blender -b --factory-startup -P tools/blender/props134_poly.py -- assets/poly/props134.json [art/blender/props134/props134.blend]
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit122_poly import (BLEND, OUT, PI, Piece, T, box, disc, grid, lathe, run, shade, sweep, torus)  # noqa: E402

GRIP_HAND = [0.028, -0.062, 0.012]
WOOD, WOOD_D, WOOD_L = '#a87a50', '#6a4a30', '#c89a68'
IRON, IRON_D, STEEL = '#5a5e64', '#3a3d42', '#9aa2aa'
STRAW, STRAW_D = '#d8b060', '#a8803a'
TIN, TIN_D = '#5a8ab8', '#3a5a80'   # walkers.js CARRY can's blue
BRASS = '#d8b060'
GLASS = '#ffe6b0'
LEATHER, PAPER = '#7a4a2a', '#f0e8d6'
RAG = '#c8bca0'
ZR = T(rx=PI / 2)   # a lathe's +y laid along +z


def rod(slot, z0, z1, r0, r1, n, col, x=0.0, y=0.0, caps=True):
    """A round handle along z from z0 to z1 (radii r0 → r1), n sides."""
    lathe(slot, [(r0, z0), (r1, z1)], n, col, M=T(x, y, 0) @ ZR, cap_top=caps, cap_bot=caps)


def grip_spot(P):
    P.spot('grip', (0, 0, 0), bone='handR', axis=[0, 0, 1], hand=GRIP_HAND)


# ================================================================ long handles
def k_broom():
    """A besom broom: a turned handle, the twigs bound at its foot with two cords and splaying out (the fist near the
    handle's top)."""
    P = Piece('broom')
    rod(P.wood, 0.22, -0.95, 0.017, 0.019, 6, WOOD)
    prof = [(0.03, -0.92), (0.05, -1.02), (0.05, -1.08), (0.085, -1.24), (0.11, -1.36), (0.105, -1.38)]
    lathe(P.cloth, prof, 8, STRAW, M=ZR, cap_top=False, cap_bot=False,
          colfun=lambda j, k: '#7a4a2a' if j in (1,) else (STRAW if k % 2 else STRAW_D))
    disc(P.cloth, 0.105, 8, STRAW_D, M=T(0, 0, -1.38))
    grip_spot(P)
    P.spot('tip', (0, 0, -1.38))
    return P


def k_rake():
    """A garden rake: a long handle, an iron head across its foot with ten teeth bent down."""
    P = Piece('rake')
    rod(P.wood, 0.2, -1.3, 0.016, 0.018, 6, WOOD)
    box(P.metal, 0.42, 0.03, 0.035, 0, -0.015, -1.32, IRON)
    box(P.metal, 0.025, 0.025, 0.08, 0, -0.01, -1.27, IRON_D)
    for i in range(10):
        x = -0.19 + i * 0.0422
        box(P.metal, 0.012, 0.07, 0.012, x, -0.08, -1.33, IRON_D, rx=0.25)
    grip_spot(P)
    P.spot('tip', (0, -0.08, -1.33))
    return P


def k_fishing_rod():
    """A fishing rod: a cork grip under the fist, a small reel below it, the rod tapering away with two rings, the line
    hanging from its tip with a red float."""
    P = Piece('fishingRod')
    rod(P.cloth, -0.12, 0.12, 0.018, 0.018, 6, '#c8a878')
    rod(P.wood, 0.12, 2.3, 0.012, 0.004, 5, WOOD_D, caps=False)
    lathe(P.metal, [(0.0, -0.015), (0.035, -0.012), (0.035, 0.012), (0.0, 0.015)], 8, STEEL, M=T(0.0, -0.05, -0.06, rz=PI / 2))
    for z in (0.9, 1.7):
        torus(P.metal, 0.01, 0.0025, 6, 3, STEEL, M=T(0, -0.014, z, rx=PI / 2))
    sweep(P.cloth, [(0, 0, 2.3), (0, -0.6, 2.34), (0, -1.1, 2.36)], 0.002, 3, '#e8e8e8', caps=False)
    lathe(P.stone, [(0.0, -0.03), (0.02, 0.0), (0.0, 0.03)], 6, '#d83a2a', M=T(0, -1.1, 2.36))
    grip_spot(P)
    P.spot('tip', (0, 0, 2.3))
    P.spot('float', (0, -1.1, 2.36))
    return P


# ================================================================ short tools
def k_hammer():
    """A carpenter's hammer: the handle in the fist, the iron head across its end, a face on one side and the claw on
    the other."""
    P = Piece('hammer')
    rod(P.wood, -0.08, 0.2, 0.014, 0.012, 6, WOOD_L)
    lathe(P.metal, [(0.0, -0.06), (0.019, -0.058), (0.02, 0.0), (0.016, 0.03)], 6, IRON, M=T(0, 0, 0.22), cap_top=True)
    sweep(P.metal, [(0, 0.03, 0.22), (0, 0.065, 0.215), (0, 0.09, 0.19)], 0.012, 4, IRON_D, ry=0.006, caps=True,
          rfun=lambda i: 1.0 - 0.3 * i)
    grip_spot(P)
    P.spot('head', (0, -0.06, 0.22))
    return P


def k_trowel():
    """A garden trowel: a turned handle, a ferrule, the curved steel blade (for `tend`, kneeling at a bed)."""
    P = Piece('trowel')
    rod(P.wood, -0.06, 0.07, 0.016, 0.014, 6, WOOD_L)
    rod(P.metal, 0.07, 0.1, 0.012, 0.01, 6, BRASS)

    def blade(u, v):
        x = (u - 0.5) * 0.09 * (1 - v * 0.75)
        return (x, -0.008 * math.cos((u - 0.5) * PI) * 2 + 0.004, 0.1 + v * 0.17)
    grid(P.metal, 3, 3, blade, STEEL)
    grid(P.metal, 3, 3, lambda u, v: (lambda p: (p[0], p[1] - 0.004, p[2]))(blade(u, v)), shade(STEEL, 0.8), flip=True)
    grip_spot(P)
    P.spot('tip', (0, 0, 0.27))
    return P


def k_wrench():
    """A spanner: a flat iron shank in the fist, an open jaw at its end (for `use` at a machine, `tinker` at a pump)."""
    P = Piece('wrench')
    box(P.metal, 0.012, 0.03, 0.26, 0, -0.015, 0.05, IRON)
    lathe(P.metal, [(0.0, -0.006), (0.032, -0.006), (0.032, 0.006), (0.0, 0.006)], 8, IRON, M=T(0, 0, 0.19, rz=PI / 2))
    box(P.metal, 0.014, 0.02, 0.03, 0, -0.01, 0.215, IRON_D)
    lathe(P.metal, [(0.0, -0.006), (0.022, -0.006), (0.022, 0.006), (0.0, 0.006)], 6, IRON, M=T(0, 0, -0.085, rz=PI / 2))
    grip_spot(P)
    return P


def k_ladle():
    """A kitchen ladle: the long handle with its hook, the deep bowl at its foot turned down (for `tinker` at a range,
    stirring)."""
    P = Piece('ladle')
    sweep(P.metal, [(0, 0.02, 0.12), (0, 0.0, 0.06), (0, 0.0, -0.2), (0, -0.04, -0.3)], 0.007, 4, STEEL, caps=True)
    sweep(P.metal, [(0, 0.02, 0.12), (0, 0.045, 0.13), (0, 0.05, 0.105)], 0.005, 4, STEEL, caps=False)
    lathe(P.metal, [(0.001, -0.05), (0.035, -0.045), (0.05, -0.02), (0.052, 0.0), (0.048, 0.004)], 10, STEEL,
          M=T(0, -0.05, -0.33), cap_top=False, colfun=lambda j, k: STEEL if k % 2 else shade(STEEL, 0.9))
    disc(P.metal, 0.046, 10, shade(STEEL, 0.55), M=T(0, -0.05 + 0.003, -0.33, rx=-PI / 2))
    grip_spot(P)
    P.spot('bowl', (0, -0.08, -0.33))
    return P


# ================================================================ things carried by a bail (hanging toward the fingers)
def k_bucket():
    """A wooden bucket on an iron bail: staves in two shades, two iron hoops, the water inside (for `dip`, `draw`)."""
    P = Piece('bucket')
    torus(P.metal, 0.12, 0.006, 10, 3, IRON_D, M=T(0, -0.12, 0))   # the bail: a half ring, the fist at its top
    y0, y1 = -0.42, -0.14
    lathe(P.wood, [(0.1, y0), (0.11, y0 + 0.02), (0.125, y1 - 0.04), (0.13, y1), (0.12, y1)], 10, WOOD,
          cap_bot=True, colfun=lambda j, k: IRON if j in (1, 3) else (WOOD if k % 2 else WOOD_L))
    disc(P.stone, 0.12, 8, '#5a8aa8', M=T(0, y1 - 0.03, 0, rx=-PI / 2))
    grip_spot(P)
    P.spot('base', (0, y0, 0))
    return P


def k_watering_can():
    """A tin watering can: the body, the long spout forward (+z) with its rose, the top handle the fist holds (for
    `water`: the plants)."""
    P = Piece('wateringCan')
    yb, yt = -0.3, -0.1
    lathe(P.metal, [(0.0, yb), (0.1, yb), (0.105, yb + 0.02), (0.1, yt - 0.02), (0.07, yt), (0.0, yt + 0.005)], 10, TIN,
          colfun=lambda j, k: TIN_D if j == 1 else (TIN if k % 2 else shade(TIN, 1.08)))
    sweep(P.metal, [(0, yb + 0.06, 0.09), (0, yb + 0.14, 0.2), (0, yb + 0.25, 0.3)], 0.016, 5, TIN, caps=False,
          rfun=lambda i: 1.0 - 0.25 * i)
    lathe(P.metal, [(0.012, 0.0), (0.03, 0.03), (0.0, 0.035)], 6, BRASS, M=T(0, yb + 0.25, 0.3, rx=1.0))
    sweep(P.metal, [(0, yt + 0.0, -0.06), (0, 0.0, -0.04), (0, 0.0, 0.04), (0, yt + 0.0, 0.06)], 0.009, 4, TIN_D, caps=False)
    grip_spot(P)
    P.spot('rose', (0, yb + 0.27, 0.32))
    P.spot('base', (0, yb, 0))
    return P


def k_basket():
    """A woven basket on its arched handle: the weave in light and dark bands, a cloth over its load (for `put`, market
    rounds; walkers.js's CARRY basket)."""
    P = Piece('basket')
    torus(P.wood, 0.14, 0.01, 10, 3, STRAW_D, M=T(0, -0.15, 0, ry=PI / 2))   # the arch, across the basket
    y0, y1 = -0.37, -0.16
    lathe(P.wood, [(0.11, y0), (0.13, y0 + 0.03), (0.15, y1 - 0.02), (0.155, y1)], 10, STRAW, cap_bot=True,
          colfun=lambda j, k: STRAW if (j + k) % 2 else STRAW_D)

    def cloth(u, v):
        a = u * 2 * PI
        r = 0.15 * v
        return (math.cos(a) * r, y1 + 0.03 * (1 - v * v) + 0.01, math.sin(a) * r)
    grid(P.cloth, 8, 2, cloth, '#c8503a', flip=True, colfun=lambda u, v: '#c8503a' if int(u * 8) % 2 else '#e8e0d0')
    grip_spot(P)
    P.spot('base', (0, y0, 0))
    return P


def k_lantern():
    """A hand lantern on its ring: the brass cap, the warm glass in four iron posts, the drip base (for the evening
    rounds and `reachHigh` at a hook)."""
    P = Piece('lantern')
    torus(P.metal, 0.03, 0.005, 8, 3, IRON_D, M=T(0, -0.02, 0, ry=PI / 2))
    lathe(P.metal, [(0.0, -0.035), (0.03, -0.06), (0.08, -0.1), (0.085, -0.11)], 8, BRASS)
    lathe(P.stone, [(0.065, -0.11), (0.07, -0.2), (0.065, -0.27)], 8, GLASS)
    for k in range(4):
        a = PI / 4 + k * PI / 2
        box(P.metal, 0.01, 0.17, 0.01, math.cos(a) * 0.072, -0.275, math.sin(a) * 0.072, IRON_D)
    lathe(P.metal, [(0.08, -0.27), (0.08, -0.29), (0.0, -0.3)], 8, BRASS)
    grip_spot(P)
    P.spot('flame', (0, -0.19, 0), light='#ffc870')
    return P


# ================================================================ held in the hand
def k_ledger():
    """A ledger held by its spine: leather boards with darker corners, the pages' edge, a ribbon (for `browse` at a
    shelf, `tinker` at a desk or register, a clerk's round)."""
    P = Piece('ledger')
    w, h, d = 0.17, 0.24, 0.035
    # the spine along z through the fist, the book toward the fingers
    box(P.cloth, d, 0.012, w, 0, -0.006, 0, shade(LEATHER, 0.8))
    for s in (-1, 1):
        box(P.cloth, 0.006, h, w, s * (d / 2 - 0.003), -h, 0, LEATHER)
    box(P.stone, d - 0.012, h - 0.012, w - 0.008, 0, -h + 0.004, 0.0, PAPER)
    for s in (-1, 1):
        box(P.cloth, d + 0.002, 0.03, 0.03, 0, -h, s * (w / 2 - 0.015), shade(LEATHER, 0.6))
    box(P.cloth, 0.004, 0.08, 0.008, 0, -h - 0.06, 0.03, '#c83a3a')
    grip_spot(P)
    return P


def k_rag():
    """A cloth bunched in the fist, hanging in folds (for `rest`'s wipe: a table, a counter, a brow)."""
    P = Piece('rag')
    lathe(P.cloth, [(0.0, 0.03), (0.03, 0.02), (0.035, -0.02), (0.02, -0.04)], 6, RAG)

    def hang(u, v):
        x = (u - 0.5) * 0.16 * (0.5 + v)
        return (x, -0.03 - v * 0.2, 0.02 * math.sin(u * PI * 3) + 0.015 * v)
    grid(P.cloth, 3, 3, hang, RAG, colfun=lambda u, v: RAG if int(u * 3) % 2 else shade(RAG, 0.88))
    grid(P.cloth, 3, 3, lambda u, v: (lambda p: (p[0], p[1], p[2] - 0.004))(hang(u, v)), shade(RAG, 0.8), flip=True)
    grip_spot(P)
    return P


PIECES = [
    ('long', [k_broom, k_rake, k_fishing_rod]),
    ('short', [k_hammer, k_trowel, k_wrench, k_ladle]),
    ('bail', [k_bucket, k_watering_can, k_basket, k_lantern]),
    ('held', [k_ledger, k_rag]),
]
LIMIT = {k: 299 for k in ['broom', 'rake', 'fishingRod', 'hammer', 'trowel', 'wrench', 'ladle', 'bucket', 'wateringCan',
                          'basket', 'lantern', 'ledger', 'rag']}

if __name__ == '__main__':
    run(PIECES, LIMIT, OUT, BLEND, order='ORDER-134', tag='props134')
