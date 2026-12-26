# ORDER-130 (docs/lba-maturity/PROPS-130.md): the Desert's weakest props (chapters 4-5: Kesh's old village, the corral,
# Ilka's camp, the Project's post and the dig), rebuilt in Blender in the kit language of ORDER-122/126 (kit122_poly.py:
# chunky, a little bevelled, a readable outline from the play camera; the four shared materials, vertex colours with the
# soft AO, box colliders, named spots). Built here, wired and placed by the cloud: nothing in desert*.js changes.
# THE TRIANGLE RULE (The split, 6.12): no piece has more triangles than the code-built one it replaces. Each piece's
# limit below is the old one's count, read from the game's own helpers (kit.js lathe/cyl/bbox, THREE's sphere, cone and
# torus: lba3-bench/props130/tris.mjs), and run() fails a piece over it.
#   the village   sack (old: a squashed sphere, 120), water jar in three glazes (old: a 12-sided lathe, 120), barrel (old:
#                 a cylinder and two hoop cylinders, 144)
#   the corral    trough (old: a closed plank box on four sticks, 236)
#   the land      cactus with no arm, one, two (old: an 8-sided cylinder, a sphere on top and 7-sided arm cylinders: 112,
#                 168, 224)
#   the post      cable spool (old: two discs, a core and a torus, 320)
#   the camp      hanging lantern (old: two bevelled boxes and a 4-sided cone, 296)
#   the dig       bucket (old: an open 10-sided lathe, 60)
# The desert's palette: sun-faded wood, terracotta and ochre glazes, burlap, oxidised iron, the cactus's green.
#   blender -b --factory-startup -P tools/blender/props130_poly.py -- assets/poly/props130.json [art/blender/props130/props130.blend]
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit122_poly import (BLEND, I4, OUT, PI, Piece, T, box, cyl, disc, lathe, run, shade, sweep, torus)  # noqa: E402
from lbapoly import catmull  # noqa: E402

WOOD, WOOD_D, WOOD_L = '#9a6a3e', '#6a4428', '#b8875a'     # sun-faded planks
IRON, IRON_D = '#4a4440', '#2e2a28'                         # oxidised iron
BURLAP, BURLAP_D, TWINE = '#d8c49a', '#b8a276', '#8a6a42'
CACT, CACT_D, CACT_L = '#5a8a4a', '#3e6a36', '#7aa85e'     # the game's cactus green (desert.js cactM)
FLOWER = '#e87a9a'
WATER = '#4a95b4'                                           # the camp barrels' water (desertdress.js)
GLASS_WARM, BRASS = '#ffc870', '#c8a050'
EARTH = '#9a7a52'
GLAZES = {'jarTerracotta': '#c86a3a', 'jarOchre': '#d8a050', 'jarRust': '#a85030'}   # desertold.js jar()'s three


# ================================================================ the village
def k_sack():
    """A filled grain sack, slumped, its neck tied with twine (the old: a sphere squashed to 0.84 x 0.52 x 0.67)."""
    P = Piece('sack')
    rnd = random.Random(130)
    lump = {k: 1.0 + 0.06 * (rnd.random() - 0.5) for k in range(8)}
    prof = [(0.33, 0.0), (0.40, 0.10), (0.38, 0.26), (0.24, 0.40), (0.07, 0.47), (0.10, 0.53), (0.05, 0.58)]

    def rf(a, r, y):   # an oval footprint (longer along x), lumps, and slumped toward +z
        k = int(round(a / (2 * PI) * 8)) % 8
        return r * (1.0 + 0.14 * math.cos(2 * a)) * (lump[k] if 0.05 < y < 0.45 else 1.0)

    def cf(j, k):
        return TWINE if j == 4 else (BURLAP_D if k in (0, 4) and j < 4 else BURLAP)   # the side seams, the tie
    lathe(P.cloth, prof, 8, BURLAP, M=T(0, 0, 0, rx=0.08), cap_top=True, cap_bot=True, colfun=cf, rfun=rf)
    P.col(0, 0, 0, 0.84, 0.5, 0.7)
    return P


def k_jar(name):
    """A water jar: a flat foot, a full belly, a shoulder with a darker painted band, a narrow neck and a rolled lip, the
    mouth dark inside (the old: a plain 12-sided lathe 0.92 m tall)."""
    P = Piece(name)
    c = GLAZES[name]
    prof = [(0.20, 0.0), (0.30, 0.08), (0.34, 0.36), (0.27, 0.60), (0.15, 0.75), (0.13, 0.84), (0.19, 0.89), (0.15, 0.92)]

    def cf(j, k):
        if j == 3:
            return shade(c, 0.62) if k % 2 == 0 else shade(c, 0.78)   # the shoulder's painted band
        if j == 6:
            return shade(c, 1.12)   # the lip, catching the light
        return c
    lathe(P.stone, prof, 8, c, cap_top=False, cap_bot=False, colfun=cf)
    disc(P.stone, 0.15, 6, shade(c, 0.3), M=T(0, 0.905, 0, rx=-PI / 2))   # the mouth, dark
    P.col(0, 0, 0, 0.68, 0.92, 0.68)
    return P


def k_barrel():
    """A water barrel: bulging staves in two wood shades, a darker iron hoop at each end, the lid set in its chime, a bung
    (the old: a 12-sided cylinder and two hoop cylinders, 0.86 m)."""
    P = Piece('barrel')
    prof = [(0.26, 0.0), (0.275, 0.06), (0.30, 0.12), (0.32, 0.43), (0.30, 0.74), (0.275, 0.80), (0.26, 0.86)]

    def cf(j, k):
        if j in (0, 5):
            return IRON
        return WOOD if k % 2 == 0 else WOOD_L   # the staves
    lathe(P.wood, prof, 10, WOOD, cap_top=False, colfun=cf)
    disc(P.wood, 0.255, 8, WOOD_D, M=T(0, 0.84, 0, rx=-PI / 2), colfun=lambda k: WOOD_D if k % 2 else shade(WOOD_D, 1.15))   # the lid, set in
    box(P.wood, 0.05, 0.02, 0.05, 0.12, 0.84, 0.06, IRON_D)              # the bung
    P.col(0, 0, 0, 0.64, 0.88, 0.64)
    return P


# ================================================================ the corral
def k_trough():
    """A water trough on two trestles: an open plank box (three planks a side, end boards standing proud), two iron bands,
    the water a hand below the rim (the old: a closed plank box on four sticks). 3.2 m, its rim 1.0 m up, as before."""
    P = Piece('trough')
    L, W, y0, y1 = 3.2, 0.8, 0.5, 1.0
    hl, hw = L / 2, W / 2
    v, f, c = [], [], []
    # the outer sides and the bottom, three planks a side (bands of colour); the inside walls; the rim; the water
    for side in range(4):
        for p_ in range(3):
            ya, yb = y0 + (y1 - y0) * p_ / 3, y0 + (y1 - y0) * (p_ + 1) / 3
            if side < 2:
                s = 1 if side == 0 else -1
                q = [(-hl, ya, s * hw), (hl, ya, s * hw), (hl, yb, s * hw), (-hl, yb, s * hw)]
            else:
                s = 1 if side == 2 else -1
                q = [(s * hl, ya, hw), (s * hl, ya, -hw), (s * hl, yb, -hw), (s * hl, yb, hw)]
            if s < 0:
                q = q[::-1]
            o = len(v)
            v += q
            f.append([o, o + 1, o + 2, o + 3])
            c.append([WOOD, WOOD_L, WOOD][p_])
    o = len(v)
    v += [(-hl, y0, -hw), (hl, y0, -hw), (hl, y0, hw), (-hl, y0, hw)]
    f.append([o, o + 1, o + 2, o + 3])
    c.append(WOOD_D)
    t = 0.07
    ins = [(-hl + t, -hw + t), (hl - t, -hw + t), (hl - t, hw - t), (-hl + t, hw - t)]
    out = [(-hl, -hw), (hl, -hw), (hl, hw), (-hl, hw)]
    o = len(v)
    v += [(x, y1, z) for x, z in out] + [(x, y1, z) for x, z in ins] + [(x, y1 - 0.12, z) for x, z in ins]
    for k in range(4):
        n_ = (k + 1) % 4
        f.append([o + k, o + 4 + k, o + 4 + n_, o + n_])               # the rim
        c.append(WOOD_L)
        f.append([o + 4 + k, o + 8 + k, o + 8 + n_, o + 4 + n_])       # the inside wall, down to the water
        c.append(WOOD_D)
    f.append([o + 8 + 3, o + 8 + 2, o + 8 + 1, o + 8 + 0])             # the water (facing up)
    c.append(WATER)
    P.wood.add(v, f, WOOD, None, c)
    for s in (-1, 1):
        box(P.wood, 0.08, 0.62, W + 0.08, s * (hl + 0.04), y0 - 0.06, 0, WOOD_D)    # the end boards, standing proud
        box(P.metal, 0.05, 0.53, W + 0.03, s * (hl - 0.55), y0 - 0.015, 0, IRON)     # an iron band round it
        for t_ in (-1, 1):   # the trestle's two splayed legs and its bar
            box(P.wood, 0.08, 0.6, 0.08, s * (hl - 0.3), 0, t_ * 0.36, WOOD_D, rx=-t_ * 0.16)
        box(P.wood, 0.07, 0.07, W + 0.1, s * (hl - 0.3), 0.22, 0, WOOD_D)
    P.spot('water', (0, y1 - 0.12, 0), w=L - 0.14, d=W - 0.14)
    P.col(0, 0, 0, L + 0.16, y1, W + 0.1)
    return P


# ================================================================ the land
def cactus(name, arms):
    """A saguaro: a ribbed column (five ribs, their grooves darker) rounded at the top, and its arms bent up from the trunk
    (the old: an 8-sided cylinder with a sphere on it, the arms two cylinders at a right angle). 2.4 m: the game's are
    1.6-3.2, a piece scaled to each."""
    P = Piece(name)
    h = 2.4
    prof = [(0.21, 0.0), (0.24, 0.2), (0.23, h * 0.55), (0.21, h * 0.86), (0.15, h * 0.96), (0.05, h)]
    lathe(P.wood, prof, 10, CACT, cap_top=True, colfun=lambda j, k: CACT_D if k % 2 else (CACT_L if j == 4 else CACT),
          rfun=lambda a, r, y: r * (0.84 if round(a / (2 * PI) * 10) % 2 else 1.0))
    for s, ay, up in arms:
        x0 = s * 0.2
        path = catmull([(x0, ay, 0), (s * 0.48, ay + 0.04, 0), (s * 0.58, ay + 0.3, 0), (s * 0.58, ay + up, 0)], 1)
        sweep(P.wood, path, 0.12, 6, CACT, caps=False, rfun=lambda i, n=len(path): 1.0 if i < n - 1 else 0.85,
              colfun=lambda j, k: CACT_D if k % 2 else CACT)
        disc(P.wood, 0.1, 6, CACT_L, M=T(s * 0.58, ay + up, 0, rx=-PI / 2))
    if arms:
        disc(P.cloth, 0.05, 5, FLOWER, M=T(0, h + 0.005, 0, rx=-PI / 2))   # a flower on the crown
    P.col(0, 0, 0, 0.5, h, 0.5)
    return P


# ================================================================ the post
def k_spool():
    """A cable drum lying on its side: two plank flanges (the planks in two shades), the black cable wound full between
    them, its loose end out along the ground, an iron hub each side (the old: two discs, a black core and a torus)."""
    P = Piece('spool')
    R, hw, y = 0.62, 0.28, 0.62
    M = T(0, y, 0, rz=PI / 2)   # the axis along x
    for s in (-1, 1):
        cyl(P.wood, R, R, 0.06, 0, s * hw - (0.06 if s < 0 else 0), 0, n=16, col=WOOD, M=M, caps=False)
        disc(P.wood, R, 16, WOOD, M=M @ T(0, s * hw + (0 if s < 0 else 0.06) * s, 0, rx=s * PI / 2),
             colfun=lambda k: WOOD_L if k % 4 < 2 else WOOD)
        disc(P.wood, R, 14, WOOD_D, M=M @ T(0, s * (hw - 0.001), 0, rx=-s * PI / 2))
        cyl(P.metal, 0.11, 0.11, 0.05, 0, s * (hw + 0.06) - (0.05 if s < 0 else 0), 0, n=8, col=IRON, M=M)
    lathe(P.metal, [(0.46, -hw), (0.5, -hw * 0.4), (0.5, hw * 0.4), (0.46, hw)], 16, '#26262a', M=M,
          colfun=lambda j, k: '#26262a' if k % 2 else '#323236')
    sweep(P.metal, catmull([(0.1, y + 0.47, 0.12), (0.2, 0.55, 0.62), (0.3, 0.06, 0.95), (0.5, 0.04, 1.4)], 1), 0.035, 4, '#26262a', caps=False)
    P.col(0, 0, 0, 0.8, 1.24, 1.24)
    return P


# ================================================================ the camp
def k_lantern():
    """A hanging lantern, hung from its origin (the old's own: lantern(x, y, z) hangs under y): a ring, a pointed brass
    roof, a six-sided case of warm glass in iron frames, a drip pan (the old: two bevelled boxes and a cone)."""
    P = Piece('lantern')
    M = T(0, -0.36, 0)
    lathe(P.metal, [(0.0, 0.0), (0.1, 0.0), (0.11, 0.03), (0.085, 0.05)], 6, IRON_D, M=M, cap_bot=True)
    lathe(P.stone, [(0.085, 0.05), (0.115, 0.13), (0.115, 0.24), (0.1, 0.27)], 6, GLASS_WARM, M=M)
    for k in range(6):
        a = 2 * PI * k / 6
        box(P.metal, 0.014, 0.22, 0.014, math.sin(a) * 0.117, 0.05, math.cos(a) * 0.117, IRON, M=M)
    lathe(P.metal, [(0.1, 0.27), (0.16, 0.29), (0.14, 0.32), (0.05, 0.38), (0.0, 0.4)], 6, BRASS, M=M,
          colfun=lambda j, k: shade(BRASS, 0.8) if j == 0 else BRASS)
    torus(P.metal, 0.03, 0.007, 8, 3, IRON_D, M=M @ T(0, 0.43, 0))
    P.spot('lampFlame', (0, -0.36 + 0.16, 0), light='#ffa040')
    P.spot('hang', (0, 0, 0))
    P.col(0, -0.36, 0, 0.24, 0.36, 0.24)
    return P


# ================================================================ the dig
def k_bucket():
    """A dig bucket of beaten iron: a tapered wall, a rolled rim, the earth heaped inside, a wire bail handle (the old: a
    10-sided open lathe, no handle)."""
    P = Piece('bucket')
    lathe(P.metal, [(0.17, 0.0), (0.22, 0.3), (0.235, 0.32)], 7, '#7a8a9a',
          colfun=lambda j, k: '#8a9aa8' if j == 1 else ('#6a7a88' if k % 2 else '#7a8a9a'))
    lathe(P.stone, [(0.225, 0.315), (0.0, 0.36)], 7, EARTH, colfun=lambda j, k: EARTH if k % 2 else shade(EARTH, 0.85))   # the earth heaped in it
    sweep(P.metal, catmull([(-0.23, 0.3, 0), (0, 0.52, 0), (0.23, 0.3, 0)], 1)[::2], 0.008, 3, IRON_D, caps=False)
    P.col(0, 0, 0, 0.47, 0.34, 0.47)
    return P


PIECES = [
    ('village', [k_sack, lambda: k_jar('jarTerracotta'), lambda: k_jar('jarOchre'), lambda: k_jar('jarRust'), k_barrel]),
    ('corral', [k_trough]),
    ('land', [lambda: cactus('cactus0', []), lambda: cactus('cactus1', [(1, 1.0, 0.75)]),
              lambda: cactus('cactus2', [(1, 1.0, 0.75), (-1, 1.3, 0.6)])]),
    ('post', [k_spool]),
    ('camp', [k_lantern]),
    ('dig', [k_bucket]),
]
# each piece's limit: the code-built one's triangles (lba3-bench/props130/tris.mjs)
LIMIT = {'sack': 120, 'jarTerracotta': 120, 'jarOchre': 120, 'jarRust': 120, 'barrel': 144, 'trough': 236,
         'cactus0': 112, 'cactus1': 168, 'cactus2': 224, 'spool': 320, 'lantern': 296, 'bucket': 60}

if __name__ == '__main__':
    run(PIECES, LIMIT, OUT, BLEND, order='ORDER-130', tag='props130')
