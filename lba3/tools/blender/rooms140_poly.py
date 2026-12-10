# ORDER-140 (docs/lba-maturity/ROOMS-140.md): the rooms a player enters. A survey of the rooms from their own cameras found
# the shared furniture makers (props.js bed, table, chair, desk, counter, bookcase, chest, stove ...) already at medium
# detail; what still reads as code-built is drawn inline in the room files: the island homes' planner pieces (ihomes.js P:
# bunk, lectern, altar, honeycomb rack, wash tubs, fish rack, press, loom, water jars, sleeping mats), the monastery
# hall's altar (hamrooms.js) and the House of Balances' counter, test bench, order-book stand and coil shelves
# (ballastra/gardenrooms.js). Those are rebuilt here at their old footprints, with the clutter the empty corners lacked:
# books, dishes, a log basket, a broom, a plant, a rug, a picture, a candle stand, a tool rack, a scroll stand and an
# armillary sphere. The props' budget (small 300, medium 600, large 1,200), in the kit language of 122/126/130-139.
#   blender -b --factory-startup -P tools/blender/rooms140_poly.py -- assets/poly/rooms140.json [art/blender/rooms140/rooms140.blend]
# The game side: src/game/rooms140.js (off unless a page turns it on: nothing changes in play until the cloud wires it).
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit122_poly import (BLEND, OUT, PI, Piece, T, box, cyl, disc, grid, lathe, run, shade, sheet2, sweep, torus, BOOKS)  # noqa: E402

SMALL, MEDIUM, LARGE = 300, 600, 1200
LIMIT = {}
WHERE = {}

# the game's wood palettes (props.js TEX.wood: light, mid, dark)
HONEY = ('#d29a5c', '#b07a42', '#7a4a22')
DARK = ('#8a5a36', '#6a4026', '#3e2414')
PALE = ('#e2c08e', '#c8a06a', '#94683c')
IRON, BRASS, BRASS_D = '#3a3d44', '#d8b060', '#a8803a'
SAND, SAND_D = '#d8c8a4', '#b8a680'
TERRA = ['#c86a3a', '#d8a050', '#a85030', '#c87a4a']
PAPER = '#efe6d0'


def lim(name, n, where):
    LIMIT[name] = n
    WHERE[name] = where


def book(slot, w, th, d, x, y, z, col, ry=0.0, M=None):
    """A closed book lying flat: two boards and the page block between (its fore edge pale)."""
    M = M if M is not None else T()
    B = M @ T(x, y, z, ry=ry)
    box(slot, w, th * 0.18, d, 0, 0, 0, col, M=B)
    box(slot, w - 0.012, th * 0.64, d - 0.012, 0.004, th * 0.18, 0, PAPER, M=B)
    box(slot, w, th * 0.18, d, 0, th * 0.82, 0, col, M=B)
    box(slot, 0.012, th, d, -w / 2 + 0.006, 0, 0, shade(col, 0.8), M=B)   # the spine


def stave_col(base, k, n=2):
    return base if k % n else shade(base, 0.88)


# ==================================================================== the island homes' planner pieces (ihomes.js P)
BUNK_C = ['#a8582a', '#3a6a8a', '#6a7a4a']


def bunk(v):
    def make():
        """Bunk beds: four square posts with capped tops, two frames of side and end rails, a mattress on each with a wool
        blanket folded back and a pillow, a ladder at the foot. (ihomes.js bunk: two slabs, two cloth slabs, four rods)"""
        P = Piece('bunk%d' % v)
        m, md, ml = DARK[1], DARK[2], DARK[0]
        c = BUNK_C[v]
        for sx in (-1, 1):
            for sz in (-1, 1):
                box(P.wood, 0.08, 1.74, 0.08, sx * 0.45, 0, sz * 0.96, m)
                box(P.wood, 0.1, 0.06, 0.1, sx * 0.45, 1.74, sz * 0.96, ml)
        for y in (0.3, 1.3):
            for sx in (-1, 1):
                box(P.wood, 0.05, 0.14, 1.84, sx * 0.45, y, 0, md)          # the side rails
            for sz in (-1, 1):
                box(P.wood, 0.82, 0.22 if sz < 0 else 0.14, 0.04, 0, y, sz * 0.96, m)   # the head (taller) and foot boards
            box(P.cloth, 0.84, 0.12, 1.86, 0, y + 0.12, 0, '#e8dcc0', bev=0.03)        # the mattress
            # the blanket: from the foot over the mattress to two thirds, the top third folded back, a hem at each end
            grid(P.cloth, 2, 4, lambda u, vv, y=y: (-0.44 + u * 0.88, y + 0.25 + 0.012 * math.sin(u * PI), 0.95 - vv * 1.25), c,
                 flip=False, colfun=lambda u, vv: shade(c, 0.85) if vv > 0.8 else c)
            grid(P.cloth, 2, 1, lambda u, vv, y=y: (-0.44 + u * 0.88, y + 0.26 + 0.03 * vv, -0.3 + vv * 0.22), shade(c, 1.15), flip=True)
            for sx in (-1, 1):   # the blanket's sides down over the mattress' edge
                grid(P.cloth, 1, 2, lambda u, vv, y=y, sx=sx: (sx * 0.445, y + 0.25 - u * 0.1, 0.95 - vv * 1.25), shade(c, 0.8), flip=(sx < 0))
            box(P.cloth, 0.5, 0.09, 0.3, 0, y + 0.24, -0.75, '#f2ead6', bev=0.035)    # the pillow
        # the ladder at the foot, on the open side
        for sx in (-1, 1):
            box(P.wood, 0.045, 1.5, 0.045, 0.25 + sx * 0.17, 0, 1.0, ml)
        for k in range(4):
            cyl(P.wood, 0.016, 0.016, 0.34, 0.08, 0.32 + k * 0.32, 1.0, n=6, col=md, rz=-PI / 2)
        P.col(0, 0, 0, 1.0, 1.8, 2.0)
        P.spot('lower', (0, 0.42, 0.2))
        P.spot('upper', (0, 1.42, 0.2))
        return P
    return make


def lectern():
    """A reading lectern: a cross foot, an eight-sided turned column, a slanted desk with a ledge, an open book of forms.
    (ihomes.js lectern: a block, a slanted slab and the game's papers)"""
    P = Piece('lectern')
    m, md, ml = DARK[1], DARK[2], HONEY[1]
    for ry in (0, PI / 2):
        box(P.wood, 0.62, 0.08, 0.09, 0, 0, 0, md, ry=ry, bev=0.012)
    lathe(P.wood, [(0.0, 0.08), (0.09, 0.08), (0.09, 0.14), (0.055, 0.2), (0.05, 0.5), (0.065, 0.56), (0.05, 0.62), (0.05, 0.9),
                   (0.08, 0.96), (0.0, 0.98)], 8, m, colfun=lambda j, k: md if j in (1, 5, 8) else m)
    D = T(0, 1.0, 0.02, rx=0.38)
    box(P.wood, 0.72, 0.04, 0.5, 0, 0, 0, ml, M=D, bev=0.01)
    box(P.wood, 0.72, 0.05, 0.025, 0, 0.04, 0.24, md, M=D)   # the ledge
    box(P.wood, 0.3, 0.06, 0.3, 0, -0.05, 0, m, M=D)          # the block it sits on
    # the open book: two pages bowed up from the gutter, a cover under them
    box(P.cloth, 0.5, 0.012, 0.34, 0, 0.04, 0.0, '#5a2a2a', M=D)
    for s in (-1, 1):
        grid(P.cloth, 3, 2, lambda u, v, s=s: (s * (0.005 + u * 0.235), 0.055 + 0.022 * math.sin(u * PI * 0.9), -0.16 + v * 0.32),
             PAPER, M=D, flip=(s > 0), colfun=lambda u, v: '#d8ccb2' if 0.3 < v < 0.75 and 0.2 < u < 0.85 and int(v * 9) % 2 else PAPER)
    P.col(0, 0, 0, 0.7, 1.15, 0.5)
    return P


def ih_altar():
    """A chapel altar: a stone block on a plinth with a moulded top, a pale cloth over it hanging down the front with a gold
    band, two brass candlesticks (the game keeps its glowing flames on them: spots flame0, flame1).
    (ihomes.js altar: a block, a cloth slab, two cylinders)"""
    P = Piece('ihAltar')
    box(P.stone, 1.36, 0.1, 0.66, 0, 0, 0, SAND_D, bev=0.02)
    box(P.stone, 1.24, 0.76, 0.56, 0, 0.1, 0, SAND, bev=0.02)
    box(P.stone, 1.18, 0.62, 0.02, 0, 0.17, 0.285, shade(SAND, 0.92))   # a sunk panel on the front
    box(P.stone, 1.34, 0.08, 0.64, 0, 0.86, 0, shade(SAND, 1.05), bev=0.025)
    # the cloth: over the top and down the front to a hem
    grid(P.cloth, 4, 1, lambda u, v: (-0.69 + u * 1.38, 0.945, -0.33 + v * 0.66), '#e8dcc0', flip=True)
    grid(P.cloth, 4, 2, lambda u, v: (-0.5 + u * 1.0, 0.945 - v * 0.42, 0.335 + 0.01 * math.sin(u * PI * 4)), '#e8dcc0', flip=True,
         colfun=lambda u, v: '#c8a050' if v > 0.7 else '#e8dcc0')
    for s in (-1, 1):
        lathe(P.metal, [(0.0, 0.945), (0.07, 0.945), (0.07, 0.96), (0.03, 0.99), (0.018, 1.08), (0.03, 1.12), (0.018, 1.2),
                        (0.035, 1.24), (0.0, 1.25)], 8, BRASS, M=T(s * 0.45, 0, 0), colfun=lambda j, k: BRASS_D if j in (2, 5) else BRASS)
        cyl(P.cloth, 0.02, 0.02, 0.06, s * 0.45, 1.24, 0, n=6, col='#f4ecd8')
        P.spot('flame%d' % (s > 0), (s * 0.45, 1.35, 0))
    P.col(0, 0, 0, 1.36, 1.0, 0.66)
    return P


def comb():
    """A rack of honeycomb frames: a wooden case with a top, its back boarded, three columns of hexagonal comb cells
    stacked in it, each a wax hexagon with its honey sunk in. (ihomes.js comb: twelve plain six-sided cylinders)"""
    P = Piece('comb')
    m, md = HONEY[1], HONEY[2]
    for sx in (-1, 1):
        box(P.wood, 0.05, 1.4, 0.4, sx * 0.67, 0, -0.05, md)
    box(P.wood, 1.39, 0.05, 0.42, 0, 1.38, -0.05, m, bev=0.012)
    box(P.wood, 1.3, 1.36, 0.02, 0, 0.02, -0.24, md)
    box(P.wood, 1.3, 0.06, 0.38, 0, 0.0, -0.05, m)
    wax, honey = '#e8c060', '#c88a20'
    for i in range(3):
        for j in range(4):
            x, y = -0.42 + i * 0.42 + (j % 2) * 0.12 - 0.06, 0.24 + j * 0.3
            cyl(P.stone, 0.15, 0.15, 0.3, x, y, -0.2, n=6, col=wax, rx=PI / 2, caps=False)
            disc(P.stone, 0.12, 6, honey, M=T(x, y, 0.095), colfun=lambda k: honey if k % 2 else shade(honey, 1.12))
    P.col(0, 0, -0.05, 1.4, 1.42, 0.42)
    return P


def washtubs():
    """Laundry: two coopered tubs on low stands with grey soapy water and a washboard leaning in one, a line on two posts
    behind with four pieces of linen pegged on it. (ihomes.js washtubs: two cylinders, a floating rod, four flat boxes)"""
    P = Piece('washtubs')
    m, md = HONEY[1], HONEY[2]
    for s in (-1, 1):
        B = T(s * 0.45, 0, 0)
        lathe(P.wood, [(0.0, 0.0), (0.3, 0.0), (0.33, 0.1), (0.37, 0.48), (0.35, 0.5), (0.32, 0.44), (0.0, 0.44)], 10, m, M=B,
              colfun=lambda j, k: '#b8c4c8' if j == 5 else (IRON if j in (1, 3) else stave_col(m, k)))
        # the water's suds: a pale ring round a grey middle (the disc of the last profile step is the water)
        disc(P.cloth, 0.2, 8, '#e8eef0', M=B @ T(0.05 * s, 0.445, 0.04, rx=-PI / 2))
    WB = T(-0.45, 0.25, 0.02, rx=-0.35, ry=0.3)   # the washboard in the left tub
    box(P.wood, 0.36, 0.55, 0.03, 0, 0, 0, PALE[1], M=WB)
    for k in range(5):
        box(P.metal, 0.3, 0.025, 0.018, 0, 0.12 + k * 0.07, 0.02, '#a8acb0', M=WB)
    for s in (-1, 1):   # the line's posts
        box(P.wood, 0.06, 1.9, 0.06, s * 0.85, 0, -0.3, md)
    sweep(P.metal, [(-0.85, 1.8, -0.3), (0, 1.74, -0.3), (0.85, 1.8, -0.3)], 0.008, 4, '#d8d0b8')
    cols = ['#f4f0e6', '#dfe8ee', '#f4f0e6', '#e8d8c8']
    for i in range(4):
        x0 = -0.62 + i * 0.36
        sheet2(P.cloth, 2, 3, lambda u, v, x0=x0, i=i: (x0 - 0.14 + u * 0.28, 1.76 - v * (0.48 + 0.06 * (i % 2)), -0.3 + 0.03 * math.sin(u * PI * 2 + i) * v),
               cols[i], th=-0.008)
        box(P.wood, 0.02, 0.05, 0.025, x0 - 0.1, 1.74, -0.3, PALE[0])   # the pegs
        box(P.wood, 0.02, 0.05, 0.025, x0 + 0.1, 1.74, -0.3, PALE[0])
    P.col(0, 0, 0, 1.6, 0.55, 0.76)
    return P


def fishrack():
    """A smokehouse rack: two A-trestles, two poles across, twelve split fish hung by the tail, gold-brown from the smoke.
    (ihomes.js fishrack: two rods, two cylinders, twelve stretched spheres)"""
    P = Piece('fishrack')
    md = DARK[1]
    for s in (-1, 1):
        for sz in (-1, 1):
            sweep(P.wood, [(s * 0.76, 1.92, 0), (s * 0.76, 0, sz * 0.26)], 0.03, 5, md)
        box(P.wood, 0.05, 0.05, 0.5, s * 0.76, 0.5, 0, DARK[2])
    for y in (1.2, 1.72):
        cyl(P.wood, 0.025, 0.025, 1.6, -0.8, y, 0, n=6, col=md, rz=-PI / 2)
        for i in range(6):
            x = -0.6 + i * 0.24
            c = ['#c89a5a', '#b8823a', '#d8a868'][(i + int(y * 10)) % 3]
            F = T(x, y - 0.03, 0, rz=PI) @ T(s=(1, 1, 0.42))
            lathe(P.cloth, [(0.0, 0.03), (0.05, 0.1), (0.045, 0.22), (0.0, 0.3)], 5, c, M=F,
                  colfun=lambda j, k, c=c: shade(c, 0.8) if k in (0, 1) else c)
            P.cloth.add([(x - 0.045, y - 0.02, 0), (x + 0.045, y - 0.02, 0), (x, y - 0.06, 0)], [[0, 1, 2], [0, 2, 1]], shade(c, 0.7))  # the tail
    P.col(0, 0, 0, 1.6, 1.9, 0.6)
    return P


def press():
    """A press house's basket press: a stone base with a spout, a slatted basket bound with iron hoops, two posts, a beam,
    the iron screw and its lever bar, a bucket under the spout. (ihomes.js press: two cylinders, two posts, a beam)"""
    P = Piece('press')
    m, md = DARK[1], DARK[2]
    lathe(P.stone, [(0.0, 0.0), (0.82, 0.0), (0.86, 0.3), (0.84, 0.34), (0.74, 0.3), (0.0, 0.3)], 18, '#a8a094',
          colfun=lambda j, k: shade('#a8a094', 0.85) if j == 1 else '#a8a094')
    box(P.stone, 0.18, 0.08, 0.4, 0, 0.2, 0.92, '#a8a094')   # the spout
    lathe(P.wood, [(0.0, 0.3), (0.62, 0.3), (0.62, 0.95), (0.58, 0.95), (0.58, 0.36), (0.0, 0.36)], 16, m,
          colfun=lambda j, k: md if k % 2 else m)
    for y in (0.42, 0.85):
        cyl(P.metal, 0.635, 0.635, 0.05, 0, y, 0, n=16, col=IRON, caps=False)
    lathe(P.cloth, [(0.57, 0.36), (0.5, 0.7), (0.0, 0.78)], 12, '#6a2a4a')   # the crushed fruit in it
    box(P.wood, 0.9, 0.12, 0.9, 0, 0.8, 0, m, bev=0.02)                       # the pressing board
    for s in (-1, 1):
        box(P.wood, 0.16, 2.1, 0.16, s * 0.9, 0, 0, md, bev=0.02)
    box(P.wood, 2.1, 0.22, 0.2, 0, 1.9, 0, m, bev=0.025)
    sweep(P.metal, [(0, 0.92, 0), (0, 1.9, 0)], 0.05, 8, IRON, colfun=lambda i, k: shade(IRON, 1.3) if k % 2 else IRON)
    cyl(P.metal, 0.1, 0.1, 0.12, 0, 1.25, 0, n=8, col=IRON)
    sweep(P.wood, [(-0.75, 1.31, 0), (0.75, 1.31, 0)], 0.03, 6, PALE[1])      # the lever bar
    lathe(P.wood, [(0.0, 0.0), (0.14, 0.0), (0.16, 0.22), (0.14, 0.22), (0.0, 0.03)], 10, HONEY[1], M=T(0, 0, 1.12),
          colfun=lambda j, k: IRON if j == 1 and k % 5 == 0 else HONEY[1])
    P.col(0, 0, 0, 1.8, 1.0, 1.8)
    P.col(-0.9, 0, 0, 0.2, 2.1, 0.2)
    P.col(0.9, 0, 0, 0.2, 2.1, 0.2)
    return P


def loom():
    """A floor loom: four posts with stretchers, the cloth beam at the front and the warp beam behind, the warp threads
    running between them through the heddle frame, a length of red and cream cloth woven on the front beam, the bench.
    (ihomes.js loom: four rods, two cylinders, a flat cloth and a slab)"""
    P = Piece('loom')
    m, md = HONEY[1], HONEY[2]
    for sx in (-1, 1):
        for sz in (-1, 1):
            box(P.wood, 0.08, 1.6, 0.08, sx * 0.75, 0, sz * 0.4, m)
        box(P.wood, 0.06, 0.06, 0.8, sx * 0.75, 0.25, 0, md)
        box(P.wood, 0.06, 0.06, 0.8, sx * 0.75, 1.52, 0, md)
    for z, y in ((0.4, 0.78), (-0.4, 1.0)):
        cyl(P.wood, 0.06, 0.06, 1.5, -0.75, y, z, n=8, col=md, rz=-PI / 2)
    # the warp: a sheet of threads (stripes) from the warp beam over to the cloth
    grid(P.cloth, 12, 1, lambda u, v: (-0.62 + u * 1.24, 1.0 + (0.86 - 1.0) * v, -0.4 + 0.7 * v), '#e8dcc0',
         colfun=lambda u, v: '#f2ead6' if int(u * 12) % 2 else '#c8b898')
    grid(P.cloth, 12, 1, lambda u, v: (-0.62 + u * 1.24, 1.0 + (0.86 - 1.0) * v, -0.4 + 0.7 * v), '#e8dcc0', flip=True,
         colfun=lambda u, v: '#d8c8a8')
    # the heddle frame across the warp
    box(P.wood, 1.42, 0.05, 0.04, 0, 1.22, -0.02, md)
    box(P.wood, 1.42, 0.05, 0.04, 0, 0.86, -0.02, md)
    for sx in (-1, 1):
        box(P.wood, 0.04, 0.4, 0.04, sx * 0.69, 0.86, -0.02, md)
    # the woven cloth on the front beam: down its front in red and cream bands
    grid(P.cloth, 2, 5, lambda u, v: (-0.6 + u * 1.2, 0.86 - v * 0.5, 0.47 + 0.02 * math.sin(v * PI)), '#c8452f', flip=True,
         colfun=lambda u, v: ['#c8452f', '#e8dcc0', '#c8452f', '#2f6a9a', '#c8452f'][min(4, int(v * 5))])
    cyl(P.cloth, 0.085, 0.085, 1.3, -0.65, 0.78, 0.4, n=8, col='#c8452f', rz=-PI / 2)   # the roll on the beam
    # the weaver's bench
    box(P.wood, 1.1, 0.06, 0.3, 0, 0.5, 0.78, m, bev=0.01)
    for sx in (-1, 1):
        box(P.wood, 0.05, 0.5, 0.26, sx * 0.45, 0, 0.78, md)
    # the shuttle on the bench
    lathe(P.wood, [(0.0, -0.14), (0.025, -0.08), (0.03, 0.08), (0.0, 0.14)], 6, PALE[0], M=T(0.2, 0.58, 0.78, rz=PI / 2))
    P.col(0, 0, 0, 1.6, 1.6, 0.9)
    return P


def water_jars():
    """Four big clay water jars: round bodies with a shoulder, a neck and a rolled lip, painted bands, one covered with a
    wooden lid and a gourd ladle on it. (ihomes.js jars: four plain tapered cylinders)"""
    P = Piece('waterJars')
    prof = lambda s: [(0.0, 0.0), (0.13 * s, 0.0), (0.21 * s, 0.14 * s), (0.22 * s, 0.32 * s), (0.15 * s, 0.5 * s), (0.11 * s, 0.56 * s),
                      (0.13 * s, 0.6 * s), (0.1 * s, 0.6 * s), (0.08 * s, 0.52 * s)]
    for i in range(4):
        s = (1.0, 0.92, 1.05, 0.88)[i]
        x, z = -0.45 + i * 0.3, (i % 2) * 0.15 - 0.07
        c = TERRA[i]
        lathe(P.stone, prof(s), 8, c, M=T(x, 0, z, ry=i * 0.7), colfun=lambda j, k, c=c: shade(c, 0.78) if j == 3 else (shade(c, 1.1) if j == 5 else c))
        if i == 1:
            lathe(P.wood, [(0.13 * s, 0.6 * s), (0.08, 0.63 * s), (0.0, 0.64 * s)], 9, DARK[1], M=T(x, 0, z))
            sweep(P.wood, [(x - 0.04, 0.65 * s, z), (x + 0.2, 0.7 * s, z + 0.04)], 0.012, 4, PALE[1])
            lathe(P.wood, [(0.0, -0.04), (0.045, -0.035), (0.055, 0.0), (0.0, 0.0)], 6, '#c8a060', M=T(x - 0.08, 0.68 * s, z))
    P.col(0, 0, 0, 1.25, 0.6, 0.56)
    return P


MAT_C = ['#c8452f', '#2f7a9a', '#e8b84a']


def sleep_mat(v):
    def make():
        """A sleeping mat on the floor: a woven reed mat with a coloured border, a thin quilted pad on it, a blanket rolled
        at the foot, a pillow. (ihomes.js mats: a soft slab and a pillow block)"""
        P = Piece('sleepMat%d' % v)
        c = MAT_C[v]
        grid(P.cloth, 4, 6, lambda u, w: (-0.46 + u * 0.92, 0.012, -0.96 + w * 1.92), '#c8b07a', flip=True,
             colfun=lambda u, w: '#8a6a3a' if (u < 0.25 or u > 0.75 or w < 0.12 or w > 0.88) else ('#c8b07a' if int(w * 12) % 2 else '#b89a68'))
        box(P.cloth, 0.7, 0.06, 1.5, 0, 0.012, 0.0, c, bev=0.025)
        sweep(P.cloth, [(-0.34, 0.11, 0.72), (0.34, 0.11, 0.72)], 0.1, 7, '#f2e6d0', colfun=lambda i, k: c if k % 3 == 0 else '#f2e6d0')
        box(P.cloth, 0.46, 0.1, 0.28, 0, 0.06, -0.62, '#f2e6d0', bev=0.04)
        P.col(0, 0, 0, 0.92, 0.2, 1.92)
        return P
    return make


# ==================================================================== named rooms' inline pieces
def ham_altar():
    """The monastery hall's altar (hamrooms.js hall): a two-step stone dais, a dark table with turned legs and a carved
    apron, a red cloth on its top and its gold-and-red front hanging. The bowl, the lamps and the blue stone stay the
    game's (on top at y 0.995). Origin: the table's middle on the floor; the dais runs 0.2 m further back... forward."""
    P = Piece('hamAltar')
    st = '#d8c8a4'
    box(P.stone, 4.0, 0.13, 1.4, 0, 0, 0.2, shade(st, 0.92), bev=0.02)
    box(P.stone, 3.6, 0.12, 1.15, 0, 0.13, 0.12, st, bev=0.02)
    m, md = DARK[1], DARK[2]
    for sx in (-1, 1):
        for sz in (-1, 1):
            lathe(P.wood, [(0.0, 0.25), (0.06, 0.25), (0.05, 0.32), (0.035, 0.5), (0.045, 0.62), (0.035, 0.8), (0.0, 0.8)], 6, m,
                  M=T(sx * 1.4, 0, sz * 0.3), colfun=lambda j, k: md if j in (1, 4) else m)
    for sz in (-1, 1):
        box(P.wood, 2.9, 0.14, 0.04, 0, 0.8, sz * 0.32, md)
    for sx in (-1, 1):
        box(P.wood, 0.04, 0.14, 0.62, sx * 1.42, 0.8, 0, md)
    box(P.wood, 3.0, 0.05, 0.75, 0, 0.92, 0, m, bev=0.012)
    grid(P.cloth, 6, 2, lambda u, v: (-1.55 + u * 3.1, 0.972, -0.42 + v * 0.85), '#c8452f', flip=True,
         colfun=lambda u, v: '#d8b048' if (u < 0.04 or u > 0.96) else '#c8452f')
    # the front hanging: gold with a red border and a red wheel in its middle, a fringe
    grid(P.cloth, 8, 3, lambda u, v: (-1.56 + u * 3.12, 0.972 - v * 0.44, 0.43 + 0.008 * math.sin(u * PI * 10)), '#d8b048', flip=True,
         colfun=lambda u, v: '#c8452f' if (v > 0.8 or u < 0.06 or u > 0.94 or (0.44 < u < 0.56 and v < 0.75)) else '#d8b048')
    P.col(0, 0, 0.2, 4.0, 0.25, 1.4)
    P.col(0, 0, 0, 3.1, 1.0, 0.85)
    return P


def bl_counter():
    """The House of Balances' counter (gardenrooms.js): a dark panelled carcass on a plinth, pilasters between the panels,
    a slate top with a rounded front edge. The cloth bundles and the bronze bowl on it stay the game's. Public side +z."""
    P = Piece('blCounter')
    m, md, ml = DARK[1], DARK[2], DARK[0]
    box(P.wood, 4.1, 0.12, 0.72, 0, 0, -0.02, md)
    box(P.wood, 4.16, 0.92, 0.76, 0, 0.12, 0, m)
    n = 5
    pw = 4.0 / n
    for i in range(n):
        x = -2.0 + pw * (i + 0.5)
        box(P.wood, pw - 0.2, 0.66, 0.03, x, 0.25, 0.385, md)
        box(P.wood, pw - 0.34, 0.52, 0.03, x, 0.32, 0.4, ml, bev=0.01)
    for i in range(n + 1):
        box(P.wood, 0.08, 0.9, 0.06, -2.0 + pw * i, 0.13, 0.39, md)
    box(P.wood, 4.24, 0.04, 0.84, 0, 1.0, 0.0, md)
    box(P.stone, 4.4, 0.08, 0.95, 0, 1.04, 0.0, '#5a6068', bev=0.03)
    P.col(0, 0, 0, 4.4, 1.12, 0.95)
    return P


def bl_bench():
    """The test bench: a thick honey top on four dark square legs with stretchers, a shelf under it with a crate and a
    coiled cable. (gardenrooms.js: a slab on four box legs; the coil, the dial and the hammer stay the game's)"""
    P = Piece('blBench')
    m, md = HONEY[1], DARK[1]
    box(P.wood, 2.8, 0.08, 0.9, 0, 0.88, 0, m, bev=0.015)
    box(P.wood, 2.6, 0.06, 0.04, 0, 0.82, 0.42, HONEY[2])
    for sx in (-1, 1):
        for sz in (-1, 1):
            box(P.wood, 0.08, 0.88, 0.08, sx * 1.3, 0, sz * 0.38, md)
        box(P.wood, 0.06, 0.06, 0.7, sx * 1.3, 0.18, 0, md)
    box(P.wood, 2.56, 0.03, 0.7, 0, 0.21, 0, HONEY[0])   # the shelf
    box(P.wood, 0.5, 0.3, 0.4, -0.7, 0.24, -0.05, PALE[1], bev=0.012)
    torus(P.metal, 0.16, 0.04, 10, 4, '#b8743a', M=T(0.6, 0.28, 0, rx=PI / 2))
    torus(P.metal, 0.14, 0.04, 10, 4, '#a8643a', M=T(0.62, 0.34, 0.02, rx=PI / 2))
    P.col(0, 0, 0, 2.8, 0.96, 0.9)
    return P


def bl_stand():
    """The order book's stand: a turned post on three feet, a slanted desk with a ledge (the game keeps the book's page on
    it at y 1.1). (gardenrooms.js: a square rod and a slanted slab)"""
    P = Piece('blStand')
    m, md = DARK[1], DARK[2]
    for k in range(3):
        a = k * 2 * PI / 3 + PI / 6
        sweep(P.wood, [(0, 0.16, 0), (math.sin(a) * 0.3, 0.0, math.cos(a) * 0.3)], 0.025, 5, md)
    lathe(P.wood, [(0.0, 0.0), (0.06, 0.04), (0.06, 0.2), (0.04, 0.26), (0.035, 0.85), (0.06, 0.92), (0.0, 0.98)], 8, m,
          colfun=lambda j, k: md if j in (1, 4) else m)
    D = T(0, 1.02, 0, rx=0.45)
    box(P.wood, 0.7, 0.04, 0.5, 0, 0, 0, m, M=D, bev=0.01)
    box(P.wood, 0.7, 0.04, 0.025, 0, 0.03, 0.24, md, M=D)
    P.col(0, 0, 0, 0.6, 1.1, 0.5)
    return P


def bl_coil_shelf():
    """The shelves of coils on the House's left wall: dark sides with a cornice, a boarded back, three honey shelves and on
    each four celadon coil boxes with lids and a bronze band. (gardenrooms.js: two side slabs, three boards, twelve lathes)"""
    P = Piece('blCoilShelf')
    m, md = DARK[1], DARK[2]
    for s in (-1, 1):
        box(P.wood, 0.06, 2.2, 0.4, s * 1.1, 0, 0, m)
    box(P.wood, 2.28, 0.08, 0.44, 0, 2.2, 0.01, md, bev=0.015)
    box(P.wood, 2.14, 2.18, 0.02, 0, 0.02, -0.19, md)
    for y in (0.4, 1.1, 1.8):
        box(P.wood, 2.14, 0.05, 0.4, 0, y - 0.05, 0, HONEY[1])
        for i in range(4):
            x = -0.8 + i * 0.52
            lathe(P.stone, [(0.0, y), (0.13, y), (0.13, y + 0.26), (0.0, y + 0.26)], 8, '#78b0a6', M=T(x, 0, 0),
                  colfun=lambda j, k: '#b07a3a' if (j == 1 and k % 4 == 0) else '#78b0a6')
            cyl(P.stone, 0.138, 0.138, 0.06, x, y + 0.26, 0, n=8, col='#5f9a86')
    P.col(0, 0, 0, 2.28, 2.2, 0.44)
    return P


# ==================================================================== the clutter
def book_stack():
    """Five books in a pile, each turned a little, a ribbon from the top one. Floor or table."""
    P = Piece('bookStack')
    rng = random.Random(140)
    y = 0.0
    for k in range(5):
        w, d, th = rng.uniform(0.2, 0.28), rng.uniform(0.15, 0.2), rng.uniform(0.035, 0.06)
        book(P.cloth, w, th, d, rng.uniform(-0.02, 0.02), y, rng.uniform(-0.02, 0.02), BOOKS[(k * 3) % len(BOOKS)], ry=rng.uniform(-0.3, 0.3))
        y += th
    sheet2(P.cloth, 1, 2, lambda u, v: (0.05 + u * 0.012, y - v * 0.12, 0.09 + 0.01 * v), '#c8452f', th=0.0)
    P.col(0, 0, 0, 0.3, y, 0.24)
    return P


def dish_rack():
    """A wall plate rack: two shelves on brackets with a rail, four plates standing on the upper one, three bowls and two
    cups on hooks below. A wall piece (origin on the wall's face at the floor; it hangs at 1.3-1.9 m)."""
    P = Piece('dishRack')
    m, md = HONEY[1], HONEY[2]
    for s in (-1, 1):
        box(P.wood, 0.03, 0.6, 0.2, s * 0.5, 1.3, 0.1, md)
    for y in (1.3, 1.62):
        box(P.wood, 1.04, 0.025, 0.2, 0, y, 0.1, m)
    box(P.wood, 1.0, 0.03, 0.015, 0, 1.73, 0.19, md)   # the rail the plates lean on
    for i in range(4):
        x = -0.36 + i * 0.24
        c = ['#f2ead6', '#2f6a9a', '#f2ead6', '#c8452f'][i]
        R = T(x, 1.75, 0.09, rx=-0.25)
        lathe(P.stone, [(0.0, -0.008), (0.11, -0.008), (0.12, 0.0), (0.11, 0.004), (0.0, 0.004)], 8, '#f2ead6', M=R @ T(rx=PI / 2),
              colfun=lambda j, k, c=c: c if j in (1, 2) else '#f2ead6')
    for i in range(2):
        lathe(P.stone, [(0.0, 0.0), (0.04, 0.0), (0.075, 0.05), (0.0, 0.012)], 8, ['#e8dcc0', '#3a8a7a'][i],
              M=T(-0.3 + i * 0.2, 1.325, 0.1))
    for i in range(2):
        x = 0.25 + i * 0.18
        lathe(P.stone, [(0.0, 0.0), (0.035, 0.0), (0.04, 0.08), (0.0, 0.012)], 8, '#2f6a9a', M=T(x, 1.17, 0.1))
        box(P.metal, 0.01, 0.06, 0.01, x, 1.25, 0.1, IRON)
    P.col(0, 1.3, 0.1, 1.04, 0.45, 0.2)
    return P


def log_basket():
    """A woven log basket by a stove: a stave-woven lathe with a rim, split logs standing in it, a bundle of kindling."""
    P = Piece('logBasket')
    c = '#b8925a'
    lathe(P.wood, [(0.0, 0.0), (0.22, 0.0), (0.27, 0.32), (0.29, 0.34), (0.26, 0.34), (0.21, 0.04), (0.0, 0.04)], 8, c,
          colfun=lambda j, k: shade(c, 0.82) if (j == 1 and k % 2) else (shade(c, 1.1) if j in (2, 3) else c))
    rng = random.Random(14)
    for i in range(6):
        a = i * 2 * PI / 6
        x, z = math.sin(a) * 0.12, math.cos(a) * 0.12
        h = rng.uniform(0.42, 0.55)
        cyl(P.wood, 0.05, 0.05, h, x, 0.04, z, n=5, col='#8a6a48', rx=-z * 0.6, rz=x * 0.6)
        disc(P.wood, 0.05, 5, '#d8b888', M=T(x - x * 0.6 * 0.0, 0.04 + h, z) @ T(rx=-PI / 2 - z * 0.6, rz=x * 0.6))
    for k in range(3):
        sweep(P.wood, [(0.3 + k * 0.02, 0.03, -0.1), (0.25 + k * 0.025, 0.05, 0.18)], 0.012, 4, '#a8845a')
    sweep(P.cloth, [(0.25, 0.08, 0.04), (0.36, 0.08, 0.04)], 0.035, 5, '#c8a878')
    P.col(0, 0, 0, 0.6, 0.4, 0.6)
    return P


def broom():
    """A broom and a dust pan leaning on a wall: a straw head bound with cord on a long handle, a tin pan on the floor."""
    P = Piece('broom')
    B = T(0, 0, 0.12, rx=-0.2)
    cyl(P.wood, 0.016, 0.016, 1.3, 0, 0.3, 0, n=6, col=PALE[1], M=B)
    lathe(P.cloth, [(0.0, 0.0), (0.12, 0.0), (0.1, 0.12), (0.05, 0.3), (0.035, 0.34), (0.0, 0.34)], 8, '#d8b868', M=B @ T(s=(1, 1, 0.45)),
          colfun=lambda j, k: '#a8401a' if j == 3 else ('#c8a858' if k % 2 else '#d8b868'))
    lathe(P.metal, [(0.0, 0.0), (0.12, 0.0), (0.12, 0.05), (0.115, 0.05), (0.0, 0.005)], 4, '#8a9aa4', M=T(0.3, 0, 0.18, ry=PI / 4))
    cyl(P.metal, 0.012, 0.012, 0.16, 0.3, 0.03, 0.08, n=5, col='#8a9aa4', rx=PI / 2)
    P.col(0.1, 0, 0.12, 0.5, 1.6, 0.3)
    return P


def floor_plant():
    """A tall house plant in a woven pot: a few long arching leaves from a heart, two shoots taller."""
    P = Piece('floorPlant')
    c = '#c8a878'
    lathe(P.cloth, [(0.0, 0.0), (0.17, 0.0), (0.22, 0.38), (0.24, 0.4), (0.21, 0.4), (0.2, 0.37)], 10, c,
          colfun=lambda j, k: shade(c, 0.85) if (j == 1 and k % 2) else c)
    lathe(P.stone, [(0.2, 0.37), (0.0, 0.38)], 10, '#5a4030')   # the soil
    rng = random.Random(7)
    for i in range(9):
        a = i * 2 * PI / 9 + rng.uniform(-0.2, 0.2)
        L = rng.uniform(0.55, 0.95)
        lift = rng.uniform(0.6, 1.1)
        col = ['#3f8a3a', '#4f9a38', '#357a32'][i % 3]
        def leaf(u, v, a=a, L=L, lift=lift):
            r = u * L * 0.7
            y = 0.38 + math.sin(u * PI * 0.85) * L * lift * 0.8
            w = 0.07 * math.sin(u * PI) * (v * 2 - 1)
            return (math.sin(a) * r + math.cos(a) * w, y, math.cos(a) * r - math.sin(a) * w)
        grid(P.cloth, 4, 1, leaf, col, colfun=lambda u, v, col=col: shade(col, 1.15) if v > 0.5 else col)
        grid(P.cloth, 4, 1, leaf, shade(col, 0.8), flip=True)
    P.col(0, 0, 0, 0.48, 1.2, 0.48)
    return P


def braided_rug():
    """An oval braided rug: rings of red, cream, blue and ochre braid, flat on the floor (a lathe from the rim in, so it faces
    up), 1.6 x 1.0 m."""
    P = Piece('braidedRug')
    cols = ['#8a3a2a', '#e8dcc0', '#2f5a8a', '#c8902a', '#8a3a2a', '#e8dcc0', '#2f5a8a']
    n = len(cols)
    prof = [((n - j) / n, 0.008 + 0.002 * (j % 2)) for j in range(n)] + [(0.0, 0.01)]
    prof = [(1.0, 0.0)] + prof
    lathe(P.cloth, prof, 18, cols[0], M=T(s=(0.8, 1, 0.5)), colfun=lambda j, k: shade(cols[max(0, j - 1)], 0.92 if k % 2 else 1.0))
    return P


def picture_frame():
    """A framed painting for a wall: a carved honey frame and a landscape in oils (a lake under hills at evening), 0.7 x 0.5
    m; a wall piece (origin on the wall's face at its middle bottom; the game hangs it at its own height)."""
    P = Piece('pictureFrame')
    W, H = 0.7, 0.5
    fr, frd = '#c8902a', '#8a5a20'
    for (w, h, x, y) in ((W + 0.08, 0.06, 0, -0.03), (W + 0.08, 0.06, 0, H - 0.03), (0.06, H, -W / 2 - 0.01, 0), (0.06, H, W / 2 + 0.01, 0)):
        box(P.wood, w, h, 0.04, x, y, 0.02, fr)
    box(P.wood, W, H, 0.012, 0, 0, 0.006, frd)

    def paint(u, v):
        if v > 0.62:
            return '#f0c890' if v < 0.75 else ('#d89870' if v < 0.86 else '#8a7aa8')
        hill = 0.46 + 0.12 * math.sin(u * 7.0 + 1) + 0.06 * math.sin(u * 17)
        if v > hill:
            return '#5a6a8a' if v < hill + 0.06 else '#6a7aa0'
        if v > 0.3:
            return '#3a6a4a' if (u * 9) % 2 > 1 else '#4a7a52'
        return '#5a8aa8' if v > 0.12 else '#d8a868'
    grid(P.cloth, 10, 8, lambda u, v: (-W / 2 + u * W, v * H, 0.013), '#4a7a52', colfun=paint)
    return P


def candle_stand():
    """A tall iron candle stand: three feet, a twisted shaft, a dish and three candles of beeswax (the game may hang a
    small light above: spot flame)."""
    P = Piece('candleStand')
    for k in range(3):
        a = k * 2 * PI / 3
        sweep(P.metal, [(0, 0.18, 0), (math.sin(a) * 0.18, 0.06, math.cos(a) * 0.18), (math.sin(a) * 0.24, 0.0, math.cos(a) * 0.24)], 0.014, 4, IRON)
    sweep(P.metal, [(0, 0.12, 0), (0, 1.3, 0)], 0.02, 4, IRON, colfun=lambda i, k: shade(IRON, 1.4) if k % 2 else IRON)
    lathe(P.metal, [(0.0, 1.28), (0.16, 1.3), (0.18, 1.34), (0.16, 1.335), (0.0, 1.31)], 10, IRON)
    for k in range(3):
        a = k * 2 * PI / 3
        x, z = math.sin(a) * 0.09, math.cos(a) * 0.09
        cyl(P.cloth, 0.024, 0.024, 0.14 + 0.04 * k, x, 1.31, z, n=6, col='#f0e0b0')
        lathe(P.cloth, [(0.0, 0.0), (0.012, 0.015), (0.0, 0.05)], 4, '#ffd870', M=T(x, 1.45 + 0.04 * k, z))
    P.spot('flame', (0, 1.55, 0))
    P.col(0, 0, 0, 0.4, 1.5, 0.4)
    return P


def tool_rack():
    """A wall tool rack: a board on the wall with pegs, a saw, a hammer, pincers, a square and a coil of wire. A wall piece
    (origin on the wall's face at the floor; it hangs at 1.2-1.8 m)."""
    P = Piece('toolRack')
    box(P.wood, 1.2, 0.6, 0.03, 0, 1.2, 0.015, PALE[1], bev=0.008)
    for x in (-0.45, -0.15, 0.15, 0.45):
        cyl(P.wood, 0.012, 0.012, 0.06, x, 1.68, 0.03, n=5, col=DARK[1], rx=PI / 2)
    # the saw: a steel blade (teeth down), a wooden handle
    P.metal.add([(-0.55, 1.58, 0.05), (-0.18, 1.52, 0.05), (-0.18, 1.62, 0.05), (-0.55, 1.62, 0.05)], [[0, 1, 2, 3]], '#b8c0c8')
    box(P.wood, 0.1, 0.1, 0.03, -0.14, 1.55, 0.05, HONEY[1])
    # the hammer
    box(P.wood, 0.025, 0.3, 0.025, -0.05, 1.3, 0.05, HONEY[0])
    box(P.metal, 0.12, 0.04, 0.04, -0.05, 1.6, 0.05, IRON)
    # the pincers
    for s in (-1, 1):
        sweep(P.metal, [(0.15, 1.6, 0.05), (0.15 + s * 0.04, 1.36, 0.05)], 0.008, 4, IRON)
    # the square
    box(P.metal, 0.02, 0.3, 0.01, 0.3, 1.3, 0.04, '#a8acb0')
    box(P.metal, 0.18, 0.02, 0.01, 0.38, 1.3, 0.04, '#a8acb0')
    torus(P.metal, 0.07, 0.012, 10, 3, '#b8743a', M=T(0.47, 1.58, 0.05))
    return P


def scroll_stand():
    """A stand of star charts: a dark cabinet of square cubbies, a rolled chart in most, two leaning out with their ribbons,
    one half unrolled over the top. For the observatory."""
    P = Piece('scrollStand')
    m, md = DARK[1], DARK[2]
    W, H, D = 1.0, 1.2, 0.4
    for s in (-1, 1):
        box(P.wood, 0.04, H, D, s * (W / 2 - 0.02), 0, 0, m)
    box(P.wood, W + 0.04, 0.04, D + 0.02, 0, H, 0, md, bev=0.01)
    box(P.wood, W - 0.08, H, 0.02, 0, 0, -D / 2 + 0.01, md)
    for y in (0.0, 0.3, 0.6, 0.9):
        box(P.wood, W - 0.08, 0.025, D, 0, y, 0, m)
    for x in (-0.16, 0.16):
        box(P.wood, 0.02, H, D - 0.02, x, 0, 0, m)
    rng = random.Random(41)
    for r in range(4):
        for c in range(3):
            if rng.random() < 0.2:
                continue
            x0 = -0.32 + c * 0.32
            for k in range(2):
                cx, cy = x0 + (k - 1) * 0.07, r * 0.3 + 0.07 + (k % 2) * 0.06
                col = ['#efe6d0', '#e8d8b0', '#d8c8a0'][(r + c + k) % 3]
                cyl(P.cloth, 0.035, 0.035, 0.36, cx, cy, -D / 2 + 0.03, n=5, col=col, rx=PI / 2)
    # the chart over the top, half unrolled (both faces: its back pale, its face the night)
    grid(P.cloth, 4, 2, lambda u, v: (-0.4 + u * 0.6, H + 0.045 + 0.005 * math.sin(u * 7), -0.16 + v * 0.32), '#1a2040', flip=True,
         colfun=lambda u, v: '#e8c860' if (int(u * 4 + v * 2) % 3 == 0) else '#1a2040')
    cyl(P.cloth, 0.04, 0.04, 0.34, 0.22, H + 0.045, -0.17, n=6, col='#e8d8b0', rx=PI / 2)
    P.col(0, 0, 0, W + 0.04, H + 0.1, D)
    return P


def armillary():
    """An armillary sphere on a turned stand: a brass horizon ring, the meridian ring, the tilted ecliptic band and a small
    globe at the heart, on a pedestal of dark wood."""
    P = Piece('armillary')
    m, md = DARK[1], DARK[2]
    lathe(P.wood, [(0.0, 0.0), (0.28, 0.0), (0.28, 0.06), (0.2, 0.1), (0.07, 0.16), (0.05, 0.6), (0.08, 0.66), (0.12, 0.72), (0.0, 0.74)], 8, m,
          colfun=lambda j, k: md if j in (1, 3, 6) else m)
    C = T(0, 1.08, 0)
    torus(P.metal, 0.34, 0.016, 16, 3, BRASS, M=C @ T(rx=PI / 2))                      # the horizon
    torus(P.metal, 0.33, 0.014, 16, 3, BRASS_D, M=C)                                     # the meridian
    torus(P.metal, 0.32, 0.03, 16, 2, BRASS, M=C @ T(rx=PI / 2 - 0.41))                  # the ecliptic band
    torus(P.metal, 0.3, 0.012, 12, 3, BRASS_D, M=C @ T(ry=PI / 2))
    lathe(P.stone, [(0.0, -0.08), (0.06, -0.06), (0.08, 0.0), (0.06, 0.06), (0.0, 0.08)], 8, '#2f6a9a', M=C,
          colfun=lambda j, k: '#3a8a4a' if (j + k) % 3 == 0 else '#2f6a9a')
    sweep(P.metal, [(0, 0.72, 0), (0, 1.44, 0)], 0.01, 4, BRASS_D)                       # the axis
    for s in (-1, 1):   # the arms that hold the horizon ring
        sweep(P.metal, [(0, 0.74, 0), (s * 0.22, 0.86, 0), (s * 0.34, 1.08, 0)], 0.012, 4, BRASS_D)
    P.col(0, 0, 0, 0.56, 1.44, 0.56)
    return P


GROUPS = [
    ('ihomes', [bunk(0), bunk(1), bunk(2), lectern, ih_altar, comb, washtubs, fishrack, press, loom, water_jars,
                sleep_mat(0), sleep_mat(1), sleep_mat(2)]),
    ('rooms', [ham_altar, bl_counter, bl_bench, bl_stand, bl_coil_shelf]),
    ('clutter', [book_stack, dish_rack, log_basket, broom, floor_plant, braided_rug, picture_frame, candle_stand, tool_rack,
                 scroll_stand, armillary]),
]
for n in ('bunk0', 'bunk1', 'bunk2', 'lectern', 'ihAltar', 'comb', 'washtubs', 'fishrack', 'waterJars', 'hamAltar', 'blBench',
          'floorPlant', 'scrollStand', 'armillary', 'dishRack', 'toolRack'):
    LIMIT[n] = MEDIUM
for n in ('press', 'loom', 'blCounter', 'blCoilShelf'):
    LIMIT[n] = LARGE
for n in ('sleepMat0', 'sleepMat1', 'sleepMat2', 'blStand', 'bookStack', 'logBasket', 'broom', 'braidedRug', 'pictureFrame',
          'candleStand'):
    LIMIT[n] = SMALL

if __name__ == '__main__':
    run(GROUPS, LIMIT, OUT, BLEND, order='ORDER-140', tag='rooms140')
