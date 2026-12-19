# ORDER-133 (docs/lba-maturity/PROPS-133.md): the islands' and Ballastra's weakest props (chapters 10-16: the Orchard,
# the Platform, Otringal, the Francos' Knartas, Ballastra's quays and arches), rebuilt in Blender in the kit language of
# ORDER-122/126/130-132 (kit122_poly.py's run()). Wired and placed by the cloud.
# THE TRIANGLE RULE: no piece has more triangles than the code-built one it replaces (counted with counting stand-ins:
# lba3-bench/props133/tris.mjs); run() fails a piece over its limit.
#   blossomTree   (the Orchard; props-esmer.js blossomTree: a tube trunk under seven smooth spheres: 804)
#   hive          (the Orchard, Mosquibee; props-esmer.js hive: a bevelled-box stand, a smooth skep: 950)
#   bellFrame     (the Platform; props-esmer.js bellFrame: bevelled posts and beam, two slabs, the bell: 840)
#   frondTree     (Otringal, Zeelich; props-esmer.js frondTree: a bevelled planter, icosahedra, a tube, a lathe plume: 626)
#   netRack       (the Francos' Knartas; props-esmer.js netRack: two posts, a bar, a flat sheet: 192)
#   blNetRack     (Ballastra; ballastra/look.js netRack: the same with floats: 456)
#   netPile       (Ballastra's quays and arches; look.js netPile: a squashed half sphere and four balls: 276)
#   herbSpire     (Ballastra; look.js herbPot kind 0/2: a pot and eleven cones: 296)
#   herbRound     (Ballastra; look.js herbPot kind 1/3: a pot and nine spheres: 444)
#   washingLine   (Ballastra; look.js washingLine: two posts, flat planes, a line: 186)
#   blSack        (Ballastra, the barrow, the arches; look.js sack: a 9-sided lathe: 126)
#   blender -b --factory-startup -P tools/blender/props133_poly.py -- assets/poly/props133.json [art/blender/props133/props133.blend]
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit122_poly import (BLEND, OUT, PI, Piece, T, box, disc, grid, lathe, run, shade, sweep)  # noqa: E402

BARK, BARK_D = '#7a4a32', '#5a3422'
BLOSSOM = ['#ffb8d8', '#ff9ac4', '#fff0f4', '#ffc8e0', '#f4a0d0']   # props-esmer.js blossomTree's
STRAW, STRAW_D, STRAW_L = '#e0b058', '#b88a3a', '#f0c870'
WOOD, WOOD_D = '#a87a50', '#6a4a30'
TIMBER, ROOF = '#8a6040', '#7a4a3a'
BRASS, BRASS_D = '#d8b060', '#a8803a'
STONE, STONE_L = '#b8b2aa', '#d8d2c8'
GOLD, GOLD_D, GOLD_L = '#e0a03a', '#b87a2a', '#f4cc6a'
LEAF, LEAF_D = '#7aa05a', '#5a8a52'
NET_E, NET_B = '#5a7a9a', '#5f7f86'   # the Francos' net (props-esmer.js's tint), Ballastra's
TERRA, CELADON, POST_B = '#c6684c', '#78b0a6', '#5a4a3e'
CLOTHS_B = ['#f0e8d6', '#78b0a6', '#c6684c', '#e6b866', '#3f6c9c', '#f0e8d6']   # look.js washingLine's
SACK, SACK_D, TWINE = '#d8c49a', '#b8a276', '#8a6a42'


def blob(slot, c, r, h, col, top, rnd, n=8, rings=4):
    """A soft lumpy crown (a low sphere, flatter underneath), n round, rings high; top a lighter colour."""
    prof = []
    for j in range(rings + 1):
        t = j / rings
        a = -0.35 * PI + t * 0.85 * PI + (0.15 * PI if j == rings else 0)
        prof.append((max(0.001, math.cos(a)) * r, math.sin(a) * h * 0.5 + h * 0.5 * 0.55))
    prof[-1] = (0.0, prof[-1][1] + h * 0.08)
    lump = [1 + 0.16 * (rnd.random() - 0.5) for _ in range(n)]

    def rf(a, rr, y):
        k = int(round(a / (2 * PI) * n)) % n
        return rr * lump[k]
    lathe(slot, prof, n, col, M=T(*c), cap_bot=True, rfun=rf, colfun=lambda j, k: top if j >= rings - 1 else (col if k % 2 else shade(col, 0.94)))


def bipyramid(slot, c, r, col):
    """A float: a small four-sided double cone (8 triangles)."""
    lathe(slot, [(0.0, -r), (r, 0.0), (0.0, r)], 4, col, M=T(*c))


# ================================================================ the Orchard
def k_blossom_tree():
    """A blossom tree in the old's own size (the game scales it by h / 1.6): a leaning trunk forking into two limbs, the
    crown in soft lumps of pink and white lighter on top, petals fallen at its foot (the old: a tube under seven smooth
    spheres)."""
    P = Piece('blossomTree')
    rnd = random.Random(133)
    sweep(P.wood, [(0, 0, 0), (0.04, 0.35, 0.02), (0.02, 0.7, -0.03), (0.0, 0.92, 0.0)], 0.1, 6, BARK, caps=False,
          rfun=lambda i: 1.0 - 0.12 * i, colfun=lambda j, k: BARK if k % 2 else BARK_D)
    for sx in (-1, 1):
        sweep(P.wood, [(0.0, 0.85, 0.0), (sx * 0.18, 1.05, 0.06 * sx), (sx * 0.3, 1.22, 0.1 * sx)], 0.05, 5, BARK, caps=False,
              rfun=lambda i: 1.0 - 0.3 * i)
    crowns = [((0.0, 1.12, 0.0), 0.5, 0.62), ((0.32, 1.02, 0.18), 0.36, 0.44), ((-0.34, 1.05, 0.1), 0.38, 0.46),
              ((0.05, 1.0, -0.36), 0.36, 0.42), ((-0.12, 1.02, 0.36), 0.34, 0.4), ((0.2, 1.38, -0.08), 0.32, 0.36)]
    for i, (c, r, h) in enumerate(crowns):
        col = BLOSSOM[(i + 1) % len(BLOSSOM)]
        blob(P.cloth, c, r, h, col, BLOSSOM[2] if i % 2 else shade(col, 1.08), rnd)
    disc(P.cloth, 0.5, 8, BLOSSOM[1], M=T(0.08, 0.012, 0.06, rx=-PI / 2), colfun=lambda k: BLOSSOM[k % 3])
    P.col(0, 0, 0, 0.5, 1.0, 0.5)
    return P


def k_hive():
    """A straw skep on a plank stand: the coils of the straw in light and dark bands, a hackle cap of straw over its top,
    its low door dark, the stand's top board, four legs braced (the old: a bevelled-box stand and a smooth dome)."""
    P = Piece('hive')
    for sx in (-1, 1):
        for sz in (-1, 1):
            box(P.wood, 0.08, 0.5, 0.08, sx * 0.38, 0, sz * 0.38, WOOD_D)
        box(P.wood, 0.05, 0.05, 0.84, sx * 0.38, 0.18, 0, WOOD_D)
    box(P.wood, 0.96, 0.07, 0.96, 0, 0.5, 0, WOOD)
    prof = []
    for i in range(11):
        t = i / 10
        r = 0.42 * math.sqrt(max(0.0, 1 - t * t * 0.92)) + (0.022 if i % 2 else 0.0)
        prof.append((r, 0.57 + t * 0.72))
    prof.append((0.0, 1.31))
    lathe(P.cloth, prof, 12, STRAW, colfun=lambda j, k: STRAW_L if j % 2 else (STRAW if k % 2 else shade(STRAW, 0.95)))
    lathe(P.cloth, [(0.0, 1.43), (0.18, 1.24), (0.3, 1.08), (0.32, 1.05)], 10, STRAW_D, cap_bot=True,
          colfun=lambda j, k: STRAW_D if k % 2 else shade(STRAW_D, 1.1))
    # the door: a dark arch at the foot, to +z
    disc(P.stone, 0.085, 6, '#2a2230', M=T(0, 0.575, 0.42, rx=0) @ T(rz=0), colfun=lambda k: '#2a2230')
    P.col(0, 0, 0, 0.96, 1.45, 0.96)
    P.spot('door', (0, 0.6, 0.45))
    return P


# ================================================================ the Platform
def k_bell_frame():
    """The Platform's bell frame: two posts on stone feet, knee braces, the beam, a gable roof of planks with a ridge, the
    brass bell with its lip and clapper on a headstock, its rope down to a hand's height (the old: bevelled posts and
    beam, two slabs, the bell)."""
    P = Piece('bellFrame')
    for s in (-1, 1):
        lathe(P.stone, [(0.2, 0.0), (0.2, 0.12), (0.14, 0.2)], 4, '#9a948c', M=T(s * 0.7, ry=PI / 4), cap_top=True)
        box(P.wood, 0.16, 2.6, 0.16, s * 0.7, 0.18, 0, TIMBER)
        box(P.wood, 0.08, 0.62, 0.1, s * 0.52, 2.18, 0, shade(TIMBER, 0.9), rz=s * 0.78)
    box(P.wood, 1.72, 0.18, 0.22, 0, 2.62, 0, shade(TIMBER, 1.08))
    for s in (-1, 1):   # the roof, each slope three plank bands
        def roof(u, v, s=s):
            x = s * (0.04 + u * 0.92)
            return (x, 3.22 - u * 0.46, -0.5 + v * 1.0)
        grid(P.wood, 3, 1, roof, ROOF, flip=(s > 0), colfun=lambda u, v: ROOF if int(u * 3) % 2 else shade(ROOF, 0.85))
        grid(P.wood, 1, 1, lambda u, v, r=roof: (lambda p: (p[0], p[1] - 0.04, p[2]))(r(u, v)), shade(ROOF, 0.6), flip=(s < 0))
    box(P.wood, 0.12, 0.08, 1.04, 0, 3.2, 0, shade(ROOF, 0.7))
    # the bell on its headstock
    box(P.wood, 0.36, 0.12, 0.14, 0, 2.5, 0, shade(TIMBER, 0.8))
    lathe(P.metal, [(0.001, 2.5), (0.12, 2.5), (0.17, 2.4), (0.22, 2.2), (0.29, 2.04), (0.33, 1.98), (0.3, 1.96)], 12, BRASS,
          colfun=lambda j, k: BRASS_D if j == 5 else (BRASS if k % 2 else shade(BRASS, 1.08)))
    lathe(P.metal, [(0.04, 1.9), (0.06, 1.95), (0.0, 2.05)], 6, '#3a3d42', cap_bot=True)
    sweep(P.cloth, [(0.06, 1.95, 0.0), (0.1, 1.5, 0.04), (0.08, 1.05, 0.06)], 0.012, 3, '#c8b890', caps=False)
    P.col(-0.7, 0, 0, 0.3, 2.8, 0.3)
    P.col(0.7, 0, 0, 0.3, 2.8, 0.3)
    P.spot('bell', (0, 2.2, 0))
    P.spot('rope', (0.08, 1.05, 0.06))
    return P


# ================================================================ Otringal
def k_frond_tree():
    """Otringal's street tree in the old's size (the game scales it by s and h / 3.82): a square stone planter with a
    rim, its greenery in leafy mounds, a thin twisting trunk, the long golden plume in feathered bands with three
    fronds drooping from its foot and golden seed balls (the old: a bevelled box, icosahedra, a tube, a smooth lathe)."""
    P = Piece('frondTree')
    rnd = random.Random(31)
    lathe(P.stone, [(0.68, 0.0), (0.7, 0.04), (0.66, 0.46), (0.74, 0.5), (0.74, 0.56), (0.64, 0.56)], 4, STONE,
          M=T(ry=PI / 4), colfun=lambda j, k: STONE_L if j >= 3 else (STONE if k % 2 else shade(STONE, 0.93)))
    disc(P.stone, 0.64, 4, '#5a4232', M=T(0, 0.5, 0, rx=-PI / 2, rz=PI / 4))
    for k in range(5):
        a = k * 1.25 + 0.3
        blob(P.cloth, (math.sin(a) * 0.26, 0.47, math.cos(a) * 0.26), 0.2 + rnd.random() * 0.06, 0.26, LEAF if k % 2 else LEAF_D,
             shade(LEAF, 1.12), rnd, n=5, rings=2)
    tw = [(0.0, 0.5, 0.0)]
    for k in range(1, 7):
        a = k * 1.3
        tw.append((math.sin(a) * 0.09 * (1 - k / 8), 0.5 + k * 0.33, math.cos(a) * 0.09 * (1 - k / 8)))
    sweep(P.wood, tw, 0.045, 5, '#a8642e', caps=False, rfun=lambda i: 1.0 - 0.06 * i)
    top = tw[-1]
    lathe(P.cloth, [(0.0, 2.42), (0.12, 2.54), (0.2, 2.8), (0.21, 3.05), (0.18, 3.27), (0.12, 3.5), (0.05, 3.72), (0.0, 3.82)], 8, GOLD,
          M=T(top[0], 0, top[2]), colfun=lambda j, k: GOLD_L if j >= 5 else (GOLD if k % 2 else shade(GOLD, 0.88)))
    for k in range(3):
        a = k * 2.1 + 0.4
        x0, z0 = top[0] + math.sin(a) * 0.1, top[2] + math.cos(a) * 0.1
        sweep(P.cloth, [(x0, 2.55, z0), (x0 + math.sin(a) * 0.3, 2.62, z0 + math.cos(a) * 0.3), (x0 + math.sin(a) * 0.55, 2.4, z0 + math.cos(a) * 0.55)],
              0.05, 3, GOLD_D, caps=False, ry=0.012, rfun=lambda i: 1.0 - 0.4 * i)
    for k in range(4):
        a = k * 1.6
        lathe(P.cloth, [(0.0, -0.1), (0.1, 0.0), (0.0, 0.1)], 5, GOLD_L, M=T(top[0] + math.sin(a) * 0.19, 2.6 + k * 0.28, top[2] + math.cos(a) * 0.19))
    P.col(0, 0, 0, 1.2, 0.55, 1.2)
    return P


# ================================================================ nets (the Francos' Knartas, Ballastra)
def net_rack(name, w, h, net, post, floats, nx, ny, fl_n, seed):
    """Nets hung to dry: two posts, a bar, the net draped over it (a short back, a long front in folds, its hem uneven),
    the mesh in light and dark bands, floats knotted along its head rope."""
    P = Piece(name)
    rnd = random.Random(seed)
    for s in (-1, 1):
        lathe(P.wood, [(0.07, 0.0), (0.06, h * 0.6), (0.05, h + 0.04)], 5, post, M=T(s * w / 2),
              colfun=lambda j, k: post if k % 2 else shade(post, 1.15))
    sweep(P.wood, [(-w / 2 - 0.12, h - 0.06, 0), (w / 2 + 0.12, h - 0.06, 0)], 0.045, 4, shade(post, 1.2), caps=False)
    hem = [0.85 + 0.15 * rnd.random() for _ in range(nx + 1)]
    bar = h - 0.06

    def net_at(u, v):
        x = (u - 0.5) * (w - 0.25)
        fold = math.sin(u * PI * (nx / 2.0)) * 0.08
        if v < 0.25:   # the back
            t = 1 - v / 0.25
            return (x, bar - t * 0.55, -0.05 - t * 0.06)
        t = (v - 0.25) / 0.75
        L = 1.55 * hem[int(round(u * nx))]
        return (x, bar - t * L + 0.12 * math.sin(u * PI * 1.3) * t, 0.05 + fold * t + 0.05 * t * t)
    cf = lambda u, v: shade(net, 1.25) if (int(u * nx) + int(v * ny)) % 2 else net
    grid(P.cloth, nx, ny, net_at, net, colfun=cf)
    grid(P.cloth, nx, ny, lambda u, v: (lambda p: (p[0], p[1], p[2] - 0.008 if v > 0.25 else p[2] + 0.008))(net_at(u, v)), net, flip=True, colfun=cf)
    for i in range(fl_n):
        u = (i + 0.5) / fl_n
        p = net_at(u, 0.28)
        bipyramid(P.stone, (p[0], p[1] - 0.04, p[2] + 0.06), 0.07, floats[i % len(floats)])
    P.col(-w / 2, 0, 0, 0.24, h, 0.24)
    P.col(w / 2, 0, 0, 0.24, h, 0.24)
    return P


def k_net_pile():
    """A heap of net in folds with its floats caught in it and a coil of rope on top (the old: a squashed half sphere and
    four balls)."""
    P = Piece('netPile')
    rnd = random.Random(7)
    bumps = [0.9 + 0.2 * rnd.random() for _ in range(9)]

    def heap(u, v, sx=1.3, sy=0.42, r0=0.72, lift=0.0):
        a = u * 2 * PI
        t = v
        rr = r0 * (1 - t) ** 0.8 * bumps[int(u * 8) % 9]
        y = sy * (1 - (1 - t) ** 2) + 0.05 * math.sin(a * 3 + t * 5) * (1 - t) + lift
        return (math.cos(a) * rr * sx / 1.3 * 1.25, y, math.sin(a) * rr)
    grid(P.cloth, 8, 4, heap, NET_B, flip=True, colfun=lambda u, v: NET_B if (int(u * 8) + int(v * 4)) % 2 else shade(NET_B, 0.84))
    grid(P.cloth, 6, 2, lambda u, v: (lambda p: (p[0] * 0.6 + 0.2, p[1] * 0.9 + 0.12, p[2] * 0.6 - 0.1))(heap(u, v)), shade(NET_B, 1.12), flip=True)
    for i in range(4):
        a = i * 1.7
        bipyramid(P.stone, (math.sin(a) * 0.55, 0.16 + (i % 2) * 0.08, math.cos(a) * 0.4), 0.085, TERRA if i % 2 else CELADON)
    coil = []
    for k in range(13):
        a = k / 12 * 2 * PI * 1.6
        rr = 0.2 - k * 0.006
        coil.append((0.2 + math.cos(a) * rr, 0.5 + k * 0.008, -0.08 + math.sin(a) * rr))
    sweep(P.cloth, coil, 0.03, 4, '#c8a878', caps=False)
    P.col(0, 0, 0, 1.5, 0.45, 1.5)
    return P


# ================================================================ Ballastra's herbs, washing, sacks
def pot(P, col):
    """A terracotta (or celadon) pot: a foot, a tapered wall, a rolled rim, the soil inside."""
    lathe(P.stone, [(0.15, 0.0), (0.17, 0.02), (0.2, 0.06), (0.22, 0.29), (0.255, 0.31), (0.255, 0.36), (0.21, 0.36), (0.2, 0.32)], 8, col,
          colfun=lambda j, k: shade(col, 1.1) if j in (3, 4) else (shade(col, 0.78) if j >= 5 else col))
    disc(P.stone, 0.205, 8, '#4a3626', M=T(0, 0.32, 0, rx=-PI / 2))


def k_herb_spire():
    """A pot of rosemary: woody sprigs rising and curving out, grey-green, a few pale blue flowers at the tips (the old:
    eleven cones)."""
    P = Piece('herbSpire')
    pot(P, TERRA)
    rnd = random.Random(11)
    for i in range(9):
        a = i * 2.4 + rnd.random() * 0.3
        rr = 0.03 + rnd.random() * 0.1
        h = 0.3 + rnd.random() * 0.22
        x0, z0 = math.sin(a) * rr, math.cos(a) * rr
        out = 0.06 + rnd.random() * 0.08
        sweep(P.cloth, [(x0, 0.32, z0), (x0 + math.sin(a) * out * 0.4, 0.32 + h * 0.6, z0 + math.cos(a) * out * 0.4),
                        (x0 + math.sin(a) * out, 0.32 + h, z0 + math.cos(a) * out)], 0.022, 3, '#6e8e5a', caps=False,
              rfun=lambda j: 1.0 - 0.45 * j, colfun=lambda j, k, i=i: '#5a7e52' if (j + k + i) % 2 else '#7e9e6a')
        if i % 3 == 0:
            bipyramid(P.cloth, (x0 + math.sin(a) * out, 0.32 + h + 0.02, z0 + math.cos(a) * out), 0.025, '#9ab0e0')
    P.col(0, 0, 0, 0.5, 0.7, 0.5)
    return P


def k_herb_round():
    """A pot of a round leafy herb (basil-like): a mound of soft leaf clusters, lighter where the light falls, spilling a
    little over the rim (the old: nine spheres)."""
    P = Piece('herbRound')
    pot(P, CELADON)
    rnd = random.Random(12)
    for i, (x, z, r, y) in enumerate([(0, 0, 0.17, 0.42), (0.13, 0.05, 0.12, 0.38), (-0.12, 0.07, 0.12, 0.38),
                                      (0.02, -0.14, 0.12, 0.38), (-0.06, 0.14, 0.1, 0.36), (0.1, -0.1, 0.1, 0.37)]):
        blob(P.cloth, (x, y - 0.06, z), r, r * 1.3, '#6a9a4a' if i % 2 else '#7eae56', '#9ac86a', rnd, n=6, rings=3)
    P.col(0, 0, 0, 0.5, 0.6, 0.5)
    return P


def k_washing_line():
    """Ballastra's washing line: two posts, the line sagging, six cloths pegged over it in the residents' colours, each
    hanging both sides with its hem lifting (the old: flat planes on a line). 3.4 m, 2.2 m high, as the old."""
    P = Piece('washingLine')
    w, top = 3.4, 2.2
    for s in (-1, 1):
        lathe(P.wood, [(0.06, 0.0), (0.05, 1.6), (0.045, top + 0.1)], 5, POST_B, M=T(s * w / 2),
              colfun=lambda j, k: POST_B if k % 2 else shade(POST_B, 1.15))
    sag = lambda x: 0.22 * (1 - (2 * x / w) ** 2)
    sweep(P.cloth, [(-w / 2 + k * w / 6, top - sag(-w / 2 + k * w / 6), 0) for k in range(7)], 0.01, 3, '#6a5a4a', caps=False)
    rnd = random.Random(3)
    n = 6
    for i in range(n):
        t = (i + 0.7) / (n + 0.4)
        x = -w / 2 + w * t
        ww, hl = 0.32 + rnd.random() * 0.16, 0.45 + rnd.random() * 0.35
        col = CLOTHS_B[(i + 3) % len(CLOTHS_B)]
        tw = (rnd.random() - 0.5) * 0.1
        y0 = top - sag(x)

        def cl(u, v, x=x, ww=ww, hl=hl, y0=y0, tw=tw):
            xx = x + (u - 0.5) * ww
            ys = y0 - sag(xx) + sag(x)
            if v < 0.34:
                tt = 1 - v / 0.34
                return (xx, ys - tt * hl * 0.3, -0.012 - 0.02 * tt)
            tt = (v - 0.34) / 0.66
            return (xx + tw * tt * (u - 0.5), ys - tt * hl, 0.012 + 0.05 * tt * tt + 0.03 * math.sin(u * PI) * tt)
        nx = 2 if i % 3 else 1
        grid(P.cloth, nx, 2, cl, col, colfun=lambda u, v, col=col: shade(col, 0.85) if v < 0.34 else col)
        grid(P.cloth, nx, 2, lambda u, v, c=cl: (lambda p: (p[0], p[1], p[2] - 0.006 if v > 0.34 else p[2] + 0.006))(c(u, v)),
             shade(col, 0.72), flip=True)
    P.col(-w / 2, 0, 0, 0.2, top, 0.2)
    P.col(w / 2, 0, 0, 0.2, top, 0.2)
    return P


def k_bl_sack():
    """Ballastra's filled sack, standing and leaning a little: a full body with lumps and two side seams, the neck
    gathered and tied with twine, the cloth's ear above the tie (the old: a smooth 9-sided lathe, 0.64 m)."""
    P = Piece('blSack')
    rnd = random.Random(133)
    lump = [1.0 + 0.07 * (rnd.random() - 0.5) for _ in range(8)]
    prof = [(0.2, 0.0), (0.26, 0.06), (0.27, 0.22), (0.23, 0.42), (0.1, 0.53), (0.06, 0.57), (0.1, 0.62), (0.03, 0.66)]

    def rf(a, r, y):
        k = int(round(a / (2 * PI) * 8)) % 8
        return r * (1.0 + 0.1 * math.cos(2 * a)) * (lump[k] if 0.04 < y < 0.45 else 1.0)
    lathe(P.cloth, prof, 8, SACK, M=T(0, 0, 0, rx=0.08, s=(1, 1, 0.8)), cap_top=True, cap_bot=True, rfun=rf,
          colfun=lambda j, k: TWINE if j == 4 else (SACK_D if k in (0, 4) and j < 4 else SACK))
    P.col(0, 0, 0, 0.54, 0.66, 0.44)
    return P


PIECES = [
    ('orchard', [k_blossom_tree, k_hive]),
    ('platform', [k_bell_frame]),
    ('otringal', [k_frond_tree]),
    ('knartas', [lambda: net_rack('netRack', 2.6, 2.06, NET_E, WOOD, ['#e8c040', '#c84a3a'], 6, 3, 4, 5)]),
    ('ballastra', [lambda: net_rack('blNetRack', 2.8, 2.24, NET_B, POST_B, [TERRA, CELADON], 10, 4, 6, 6),
                   k_net_pile, k_herb_spire, k_herb_round, k_washing_line, k_bl_sack]),
]
LIMIT = {'blossomTree': 804, 'hive': 950, 'bellFrame': 840, 'frondTree': 626, 'netRack': 192, 'blNetRack': 456,
         'netPile': 276, 'herbSpire': 296, 'herbRound': 444, 'washingLine': 186, 'blSack': 126}

if __name__ == '__main__':
    run(PIECES, LIMIT, OUT, BLEND, order='ORDER-133', tag='props133')
