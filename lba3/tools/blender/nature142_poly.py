# ORDER-142 (docs/lba-maturity/NATURE-142.md): plants and nature props, region by region, the ones that still read as
# plain shapes: the Desert's shrubs (one flattened icosahedron, ~700 copies) and palms (stacked cylinders, flat fronds),
# Ballastra's reed and flower beds (3-sided cylinders, 3 growth stages) and herb pots, the mushroom rings (spheres on
# cylinders), and what was missing: stones by the paths, snow-capped stones for the Hamalayi, driftwood and shells for
# the beaches. Many-copy pieces take half the budget (small 150, medium 300), and each comes in three variants so a row
# does not repeat. The Desert's cacti were rebuilt in ORDER-130 (props130 cactus0-2, not yet placed): reused, not redone.
#   blender -b --factory-startup -P tools/blender/nature142_poly.py -- assets/poly/nature142.json [art/blender/nature142/nature142.blend]
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit122_poly import (BLEND, OUT, PI, Piece, T, cyl, disc, grid, lathe, run, shade, sweep)  # noqa: E402

LIMIT = {}
SMALL_H, MED_H = 150, 300   # half of small and medium: these are placed by the dozen


def lump(rng, k=0.18, f=(2, 3)):
    """rfun for a lathe: an uneven outline (two low waves in angle, a little per ring), seeded."""
    p1, p2, a1, a2 = rng.uniform(0, 6), rng.uniform(0, 6), rng.uniform(0.5, 1) * k, rng.uniform(0.3, 0.8) * k
    return lambda a, r, y: r * (1 + a1 * math.sin(f[0] * a + p1 + y * 2) + a2 * math.sin(f[1] * a + p2 - y * 3))


def rock(slot, rng, w, h, cols, n=6, M=None, snow=None, sink=0.08):
    """A stone: a lathe of 4 rings, uneven; cols (base, mid, top); snow: the top's colour (a cap that runs down a little
    on one side). Its foot sunk `sink` below the ground."""
    prof = [(w * 0.8, -sink), (w, h * 0.3), (w * 0.85, h * 0.7), (w * 0.45, h * 0.95), (0.0, h)]
    side = rng.uniform(0, 2 * PI)

    def cf(j, k):
        if snow and (j >= 3 or (j == 2 and math.cos(k / n * 2 * PI - side) > 0.2)):
            return snow
        return cols[min(j, 2)] if k % 2 else shade(cols[min(j, 2)], 0.9)
    lathe(slot, prof, n, cols[0], M=M if M is not None else T(), colfun=cf, rfun=lump(rng, 0.2))


# ==================================================================== the Desert
def desert_shrub(v):
    """The Desert's shrub (desert.js: an icosahedron flattened to 0.55, olive or khaki, ~700 copies): a low clump of
    three or four lumpy domes of small leaves, dry twigs out of it, a dead grey one at the edge. 1 m across at scale 1,
    its foot at 0 (the old one's middle was at 0.1 above the ground: place it 0.1 lower)."""
    def f():
        P = Piece('shrub%d' % v)
        rng = random.Random(40 + v)
        cols = [('#9a8a4a', '#7a7a3a', '#b0a060'), ('#7a7a3a', '#6a6a30', '#94904a'), ('#a08c52', '#86783e', '#b8a468')][v]
        for i in range(3 if v != 1 else 4):
            a = i * 2.2 + rng.uniform(-0.3, 0.3)
            d = 0.0 if i == 0 else rng.uniform(0.18, 0.28)
            r, h = (0.38 if i == 0 else rng.uniform(0.18, 0.26)), (0.42 if i == 0 else rng.uniform(0.22, 0.32))
            prof = [(r * 0.75, 0.0), (r, h * 0.35), (r * 0.7, h * 0.85), (0.0, h)]
            lathe(P.cloth, prof, 5, cols[0], M=T(math.sin(a) * d, 0, math.cos(a) * d, ry=a),
                  colfun=lambda j, k, c=cols: c[2] if j == 2 else (c[0] if k % 2 else c[1]), rfun=lump(rng, 0.22))
        for i in range(3):   # dry twigs
            a = rng.uniform(0, 2 * PI)
            sweep(P.wood, [(math.sin(a) * 0.15, 0.15, math.cos(a) * 0.15), (math.sin(a) * 0.4, 0.42 + rng.uniform(0, 0.12), math.cos(a) * 0.4)],
                  0.012, 3, '#8a7458', caps=False)
        P.col(0, 0, 0, 0.9, 0.45, 0.9)
        return P
    return f


def palm(v):
    """The Desert's still palm (desert.js palmTrunkG: nine 8-sided cylinders stacked, frondG: flat fans): a ringed trunk
    leaning and curving, its crown of arching fronds cut into leaflets (the leaf's two halves at an angle along the
    midrib), a cluster of dates. Heights 5.0, 5.6, 4.4 m (the old: 5.6). The old frame: foot at 0, the crown on top."""
    def f():
        P = Piece('palm%d' % v)
        rng = random.Random(60 + v)
        H = (5.0, 5.6, 4.4)[v]
        lean, bend = (0.35, 0.6, 0.15)[v], (0.25, 0.4, 0.1)[v]
        path = []
        for i in range(8):
            t = i / 7
            path.append((lean * t + bend * t * t, H * t, 0.0))
        sweep(P.wood, path, 0.19, 5, '#8a6a48', caps=False, rfun=lambda i: 1.15 - 0.3 * i / 7,
              colfun=lambda j, k: '#7a5a3a' if j % 2 else '#a08060')
        top = path[-1]
        green, green_d = ('#5a8a3a', '#46702e'), ('#4a7a34', '#3a6228')
        nf = 7
        for i in range(nf):
            a = i * 2 * PI / nf + rng.uniform(-0.2, 0.2)
            L = rng.uniform(2.0, 2.6) * (0.9 if v == 2 else 1.0)
            droop = rng.uniform(0.9, 1.3)
            ca, sa = math.cos(a), math.sin(a)
            gc = green[i % 2]

            def fr(u, w, ca=ca, sa=sa, L=L, droop=droop, s=1):
                x = u * L
                y = math.sin(u * PI * 0.75) * 0.55 - u * u * droop
                ww = 0.34 * math.sin(PI * min(1.0, u * 1.1 + 0.05)) * w * s
                yy = y - abs(ww) * 0.35   # the halves fold down from the midrib
                return (top[0] + ca * x - sa * ww, top[1] + yy, top[2] + sa * x + ca * ww)
            for s in (-1, 1):
                grid(P.cloth, 3, 1, lambda u, w, fr=fr, s=s: fr(u, w, s=s), gc, flip=(s > 0),
                     colfun=lambda u, w, gc=gc: gc if int(u * 3) % 2 else shade(gc, 0.85))
                grid(P.cloth, 3, 1, lambda u, w, fr=fr, s=s: fr(u, w, s=s), shade(gc, 0.75), flip=(s < 0))
        for i in range(2):   # the dates
            a = i * 3.1 + 0.4
            lathe(P.stone, [(0.0, -0.22), (0.1, -0.15), (0.12, 0.0), (0.0, 0.06)], 4, '#a86a2a',
                  M=T(top[0] + math.cos(a) * 0.2, top[1] - 0.25, top[2] + math.sin(a) * 0.2))
        P.col(lean * 0.3, 0, 0, 0.5, H, 0.5)
        return P
    return f


# ==================================================================== Ballastra: the raft gardens
def reeds(st):
    """Ballastra's reed bed (gardens.js reedGeo: 10/14/20 three-sided cylinders, 3 growth stages): blades that bend, in
    the stage's colour (straw, young green, full green), the full stage with brown cattail heads. The old frame: a bed
    2.4 x 1.8 m, its foot at 0."""
    def f():
        P = Piece('reeds%d' % st)
        rng = random.Random(23 + st)
        c = ['#a8946a', '#8eae5e', '#5e9a4a'][st]
        n = [12, 16, 20][st]
        for k in range(n):
            h = [0.4, 0.7, 1.2][st] * (0.6 + rng.random() * 0.6)
            x, z = (rng.random() - 0.5) * 2.4, (rng.random() - 0.5) * 1.8
            a, lean = rng.uniform(0, 2 * PI), rng.uniform(0.1, 0.35) * (2.0 if st == 0 else 1.0)
            w = 0.035 if st else 0.03
            ca, sa = math.cos(a), math.sin(a)

            def bl(u, v, x=x, z=z, h=h, lean=lean, ca=ca, sa=sa, w=w):
                d = lean * h * u * u
                ww = w * (1 - u) * (2 * v - 1)
                return (x + ca * d - sa * ww, h * u, z + sa * d + ca * ww)
            cc = shade(c, rng.uniform(0.85, 1.1))
            grid(P.cloth, 1, 3, lambda v, u, bl=bl: bl(u, v), cc)
            grid(P.cloth, 1, 3, lambda v, u, bl=bl: bl(u, v), shade(cc, 0.8), flip=True)
            if st == 2 and k % 3 == 0:
                tip = bl(0.8, 0.5)
                cyl(P.wood, 0.03, 0.03, 0.16, tip[0], tip[1] - 0.08, tip[2], n=4, col='#6a4428', caps=False)
        P.col(0, 0, 0, 2.4, [0.4, 0.7, 1.2][st], 1.8)
        return P
    return f


def flowers(st):
    """Ballastra's flower bed (gardens.js flowerGeo: 14 three-sided stems, sphere heads, 3 stages): stems with a leaf,
    heads of five petals round a yellow eye (buds at the first stage), in the gardens' coral, pale yellow, lilac, white.
    The old frame: a bed 2.4 x 1.8 m, foot at 0."""
    def f():
        P = Piece('flowers%d' % st)
        rng = random.Random(31 + st)
        pal = ['#ff9a7a', '#f4e08a', '#c8a0e0', '#f6f0e4']
        for k in range(14):
            x, z = (rng.random() - 0.5) * 2.4, (rng.random() - 0.5) * 1.8
            h = [0.18, 0.3, 0.42][st] * (0.7 + rng.random() * 0.6)
            sc = '#9a8a5a' if st == 0 else '#6a9a4a'
            for s in (0, 1):
                grid(P.cloth, 1, 2, lambda v, u, x=x, z=z, h=h: (x + (v - 0.5) * 0.02 * (1 - u), h * u, z), sc, flip=bool(s))
            if st and k % 2:
                a = rng.uniform(0, 2 * PI)
                lf = lambda u, v, x=x, z=z, h=h, a=a: (x + math.cos(a) * u * 0.12, h * 0.3 + u * 0.06 - u * u * 0.05, z + math.sin(a) * u * 0.12 + (v - 0.5) * 0.05 * math.sin(u * PI))
                grid(P.cloth, 2, 1, lf, '#5a8a3a', flip=True)
                grid(P.cloth, 2, 1, lf, '#4a7a30')
            col = pal[k % 4] if st else '#8ab05a'
            r = [0.035, 0.07, 0.09][st]
            if st == 0:
                cyl(P.stone, 0.015, 0.025, 0.05, x, h, z, n=4, col=col)
            else:
                disc(P.stone, r, 5, col, M=T(x, h, z, rx=-PI / 2, ry=rng.uniform(0, 6)), colfun=lambda q, col=col: col if q % 2 else shade(col, 0.9))
                disc(P.stone, r * 0.35, 4, '#e8b830', M=T(x, h + 0.006, z, rx=-PI / 2))
        P.col(0, 0, 0, 2.4, [0.18, 0.3, 0.42][st] * 1.3, 1.8)
        return P
    return f


def herb_pot(v):
    """Ballastra's herb pot (look.js: a lathe pot and spheres for the herb): a clay pot with a rolled rim and its earth,
    the herb in it: a round basil, a spiky rosemary, a trailing mint. 0.3 m."""
    def f():
        P = Piece('herbPot%d' % v)
        rng = random.Random(70 + v)
        clay = ['#c8764e', '#b8684a', '#d08a5a'][v]
        lathe(P.stone, [(0.0, 0.0), (0.09, 0.0), (0.12, 0.2), (0.135, 0.21), (0.135, 0.24), (0.115, 0.24)], 6, clay,
              colfun=lambda j, k: shade(clay, 0.85) if j >= 3 else clay)
        lathe(P.stone, [(0.115, 0.22), (0.0, 0.225)], 6, '#5a4030')
        if v == 0:   # basil: two lumps of round leaves
            for i in range(2):
                lathe(P.cloth, [(0.06, 0.22), (0.11, 0.3), (0.08, 0.38), (0.0, 0.4)], 5, '#5a9a3a', M=T((i - 0.5) * 0.06, 0, (i - 0.5) * 0.04, ry=i),
                      colfun=lambda j, k: '#6aaa44' if (j + k) % 2 else '#4a8a30', rfun=lump(rng, 0.2))
        elif v == 1:   # rosemary: upright needled sprigs
            for i in range(6):
                a = i * 1.05
                sweep(P.cloth, [(math.cos(a) * 0.03, 0.22, math.sin(a) * 0.03), (math.cos(a) * 0.08, 0.38 + rng.uniform(0, 0.1), math.sin(a) * 0.08)],
                      0.016, 3, '#4a6a40', caps=False)
        else:   # mint: leaves spilling over the rim
            for i in range(5):
                a = i * 2 * PI / 5
                ca, sa = math.cos(a), math.sin(a)
                lf = lambda u, w, ca=ca, sa=sa: (ca * (0.02 + u * 0.18) - sa * (w - 0.5) * 0.08 * math.sin(u * PI), 0.25 + math.sin(u * PI * 0.7) * 0.08 - u * u * 0.08,
                                                  sa * (0.02 + u * 0.18) + ca * (w - 0.5) * 0.08 * math.sin(u * PI))
                grid(P.cloth, 2, 1, lf, '#6aaa4a', flip=True)
                grid(P.cloth, 2, 1, lf, '#4a8a34')
        P.col(0, 0, 0, 0.28, 0.4, 0.28)
        return P
    return f


# ==================================================================== the paths and the woods
def path_rocks(v):
    """Stones by the paths (none of their own: a path's edge was bare): one stone with one or two small ones at its
    foot, grey with a lichen-green top (v1) or the warm grey of the Desert's rock (v2). 0.6-0.9 m across."""
    def f():
        P = Piece('pathRock%d' % v)
        rng = random.Random(80 + v)
        cols = [('#8a8a84', '#9a9a92', '#a8aaa0'), ('#7a7e76', '#8a8e84', '#7a9050'), ('#a08a6e', '#b09a7c', '#c0ac8c')][v]
        rock(P.stone, rng, (0.35, 0.42, 0.3)[v], (0.38, 0.3, 0.45)[v], cols, n=6, M=T(ry=v))
        for i in range((1, 2, 1)[v]):
            a = rng.uniform(0, 2 * PI)
            rock(P.stone, rng, 0.12, 0.12, cols, n=5, M=T(math.cos(a) * 0.45, 0, math.sin(a) * 0.45), sink=0.03)
        P.col(0, 0, 0, 0.8, (0.38, 0.3, 0.45)[v], 0.8)
        return P
    return f


def mushroom_ring(v):
    """A fairy ring (npcs179world.js: nine spheres on 5-sided cylinders): nine mushrooms in a ring 0.84-1.1 m across,
    each a stem with a skirt and a cap with gills under it, of the ring's kind: tan, red with pale flecks, pale."""
    def f():
        P = Piece('mushroomRing%d' % v)
        cap = ['#d8a868', '#c84a3a', '#e8dcc0'][v]
        for i in range(9):
            a = i / 9 * 2 * PI + v
            r = 0.42 + ((i * 37 + v * 11) % 7) * 0.02
            s = 0.7 + ((i * 13) % 5) * 0.12
            x, z = math.sin(a) * r, math.cos(a) * r
            cyl(P.wood, 0.018 * s, 0.024 * s, 0.07 * s, x, 0, z, n=3, col='#f2ead6', caps=False)
            lathe(P.cloth, [(0.012 * s, 0.065 * s), (0.055 * s, 0.07 * s), (0.0, 0.105 * s)], 5, cap, M=T(x, 0, z, ry=i),
                  colfun=lambda j, k, cap=cap: '#e8dcc8' if j == 0 else ((cap if (k + j) % 3 else '#f4eee0') if v == 1 else (cap if k % 2 else shade(cap, 0.9))))
        P.col(0, 0, 0, 1.1, 0.12, 1.1)
        return P
    return f


# ==================================================================== the snow
def snow_rock(v):
    """A snow-capped stone for the Hamalayi (none: its rocks were bare grey under falling snow): a dark granite stone
    with snow lying on its top and run down one side, one with a small one beside it. 0.7-1.2 m."""
    def f():
        P = Piece('snowRock%d' % v)
        rng = random.Random(90 + v)
        cols = ('#5a5e66', '#6a6e76', '#7a7e86')
        rock(P.stone, rng, (0.45, 0.6, 0.35)[v], (0.5, 0.42, 0.62)[v], cols, n=7, snow='#eef2f6', M=T(ry=v * 1.3))
        if v == 1:
            rock(P.stone, rng, 0.18, 0.2, cols, n=5, snow='#eef2f6', M=T(0.62, 0, 0.2), sink=0.03)
        P.col(0, 0, 0, (0.9, 1.2, 0.7)[v], (0.5, 0.42, 0.62)[v], (0.9, 1.2, 0.7)[v])
        return P
    return f


# ==================================================================== the beaches
def driftwood(v):
    """Driftwood on the beaches (none): a bleached log or branch, grey-white, worn smooth, a stub of a branch, half in
    the sand. 1.2-2.0 m."""
    def f():
        P = Piece('driftwood%d' % v)
        rng = random.Random(100 + v)
        L = (1.8, 1.2, 2.0)[v]
        path = [((i / 4 - 0.5) * L, 0.06 + 0.04 * math.sin(i * 1.3 + v), 0.12 * math.sin(i * 0.9 + v)) for i in range(5)]
        sweep(P.wood, path, (0.09, 0.06, 0.11)[v], 5, '#c8beae', rfun=lambda i: (1.0, 1.1, 0.95, 0.8, 0.5)[i],
              colfun=lambda j, k: '#d8d0c0' if k % 2 else '#a89e8e')
        for i in range((1, 2, 1)[v]):
            p = path[1 + i]
            a = rng.uniform(-0.8, 0.8)
            sweep(P.wood, [p, (p[0] + 0.3 * math.cos(a), p[1] + 0.12, p[2] + 0.35 * math.sin(a) + 0.15)], 0.035, 4, '#b8ae9e', caps=False)
        P.col(0, 0, 0, L, 0.2, 0.3)
        return P
    return f


def shells(v):
    """Shells on a beach (none): a scatter of five or six, scallops (ribbed fans) and whelks (spiral cones), cream, pink
    and sand. A patch 0.8 m across, flat on the sand."""
    def f():
        P = Piece('shells%d' % v)
        rng = random.Random(110 + v)
        pal = ['#f2e4d0', '#e8b8a8', '#d8c098', '#f6eee4']
        for i in range(6 if v != 2 else 5):
            x, z, a = rng.uniform(-0.4, 0.4), rng.uniform(-0.4, 0.4), rng.uniform(0, 6)
            c = pal[(i + v) % 4]
            if (i + v) % 3:
                s = rng.uniform(0.05, 0.08)
                fan = lambda u, w, s=s: ((w - 0.5) * 2 * s * math.sin(u * PI * 0.5 + 0.2) * 1.2, 0.012 * math.sin(u * PI) + 0.004, -s * 0.4 + u * s * 1.2)
                grid(P.cloth, 2, 4, fan, c, M=T(x, 0, z, ry=a), flip=False, colfun=lambda u, w, c=c: c if int(w * 4) % 2 else shade(c, 0.85))
            else:
                L = rng.uniform(0.07, 0.11)
                lathe(P.cloth, [(0.0, 0.0), (L * 0.4, L * 0.15), (L * 0.3, L * 0.5), (L * 0.15, L * 0.8), (0.0, L)], 5, c,
                      M=T(x, L * 0.3, z, rz=PI / 2 - 0.1, ry=a), colfun=lambda j, k, c=c: c if j % 2 else shade(c, 0.82))
        P.col(0, 0, 0, 0.8, 0.03, 0.8)
        return P
    return f


GROUPS = [
    ('desert', [desert_shrub(0), desert_shrub(1), desert_shrub(2), palm(0), palm(1), palm(2)]),
    ('gardens', [reeds(0), reeds(1), reeds(2), flowers(0), flowers(1), flowers(2), herb_pot(0), herb_pot(1), herb_pot(2)]),
    ('wild', [path_rocks(0), path_rocks(1), path_rocks(2), mushroom_ring(0), mushroom_ring(1), mushroom_ring(2),
              snow_rock(0), snow_rock(1), snow_rock(2)]),
    ('shore', [driftwood(0), driftwood(1), driftwood(2), shells(0), shells(1), shells(2)]),
]
for i in range(3):
    LIMIT['shrub%d' % i] = SMALL_H
    LIMIT['palm%d' % i] = MED_H
    LIMIT['reeds%d' % i] = MED_H
    LIMIT['flowers%d' % i] = MED_H
    LIMIT['herbPot%d' % i] = SMALL_H
    LIMIT['pathRock%d' % i] = SMALL_H
    LIMIT['mushroomRing%d' % i] = 300      # (two rings in the game: the small class's full budget)
    LIMIT['snowRock%d' % i] = SMALL_H
    LIMIT['driftwood%d' % i] = SMALL_H
    LIMIT['shells%d' % i] = SMALL_H

if __name__ == '__main__':
    run(GROUPS, LIMIT, OUT, BLEND, order='ORDER-142', tag='nature142')
