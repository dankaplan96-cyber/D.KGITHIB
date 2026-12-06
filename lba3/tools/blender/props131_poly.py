# ORDER-131 (docs/lba-maturity/PROPS-131.md): the Hamalayi's weakest props (chapters 6-7: the landing, Lhar village, the
# lift, the monastery's yard), rebuilt in Blender in the kit language of ORDER-122/126/130 (kit122_poly.py's run(): the
# four shared materials, vertex colours with the soft AO, box colliders, named spots). Wired and placed by the cloud.
# THE TRIANGLE RULE: no piece has more triangles than the code-built one it replaces (props-mountain.js's makers, counted
# with a counting kit: lba3-bench/props131/tris.mjs); run() fails a piece over its limit.
#   lanternPost   (old: a box post, a box arm, a rounded box for the lantern under a 4-sided cone: 392)
#   dryingRack    (old: four sticks, a pole, the cloths flat boards hung in the air: 788), its shorter twin at the huts
#   bellPost      (old: a box post and arm, two slate boards, the bell: 588)
#   shelter       (old: four round posts, two bevelled slabs and a plank wall: 516)
#   bedroll       (Hesk's, on his kit at the landing; old: a 10-sided cylinder: 40)
# The mountain's palette: dark and honey wood, grey stone, slate, snow on every top, the bright cloths of Lhar.
#   blender -b --factory-startup -P tools/blender/props131_poly.py -- assets/poly/props131.json [art/blender/props131/props131.blend]
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit122_poly import (BLEND, OUT, PI, Piece, T, box, grid, lathe, run, shade, sweep)  # noqa: E402
from lbapoly import catmull  # noqa: E402

DARK, DARK_D, HONEY = '#5e4028', '#46301e', '#b8844a'
STONE, SLATE, SNOW = '#c8c0b4', '#4e545c', '#f2f5f8'
COPPER, IRON, IRON_D = '#b8743a', '#3a3d42', '#2a2c30'
GLASS_WARM = '#ffc870'
CLOTHS = ['#d84a3a', '#e8c040', '#3a7ac8', '#f4efe2', '#3f8a4a', '#8a5a9a']   # props-mountain.js dryingRack's
FLEECE, ROPE, HAY = '#e8dcc4', '#c8b890', '#d8b860'


def foot(P, w=0.38, h=0.22):
    """A squared stone foot with its top bevelled (a 4-sided lathe, turned 45°)."""
    r = w / 2 * math.sqrt(2)
    lathe(P.stone, [(r, 0.0), (r, h * 0.7), (r * 0.8, h)], 4, STONE, M=T(ry=PI / 4), cap_top=True,
          colfun=lambda j, k: shade(STONE, 0.9) if j == 0 else STONE)


def post(P, h, r=0.07, x=0.0):
    """A six-sided post, its foot a little thicker, a snow cap on its top."""
    lathe(P.wood, [(r * 1.15, 0.0), (r, 0.25), (r, h), (r * 0.55, h + 0.06)], 6, DARK, M=T(x),
          colfun=lambda j, k: SNOW if j == 2 else (DARK if k % 2 else DARK_D))


def lantern(P, M):
    """A hanging lantern (its origin at its hook): a six-sided case of warm glass in iron frames, a pointed roof with snow
    on it, a drip pan."""
    lathe(P.metal, [(0.0, 0.0), (0.09, 0.0), (0.1, 0.03), (0.08, 0.05)], 6, IRON_D, M=M, cap_bot=True)
    lathe(P.stone, [(0.08, 0.05), (0.105, 0.12), (0.105, 0.24), (0.09, 0.27)], 6, GLASS_WARM, M=M)
    for k in range(6):
        a = 2 * PI * k / 6
        box(P.metal, 0.012, 0.22, 0.012, math.sin(a) * 0.106, 0.05, math.cos(a) * 0.106, IRON, M=M)
    lathe(P.metal, [(0.09, 0.27), (0.15, 0.29), (0.13, 0.32), (0.05, 0.38), (0.0, 0.4)], 6, IRON, M=M,
          colfun=lambda j, k: SNOW if j in (2, 3) else IRON)


# ================================================================ lanterns and the bell
def k_lantern_post():
    """A lantern post (its arm to +x, as the old): a stone foot, a six-sided post, an arm on a curved brace, the lantern
    hung from the arm's end on a short iron hook, snow along the arm (the old's lantern hung at x 0.48, its foot at 2.0)."""
    P = Piece('lanternPost')
    h = 2.5
    foot(P)
    post(P, h, 0.07)
    box(P.wood, 0.62, 0.09, 0.09, 0.27, h - 0.1, 0, DARK)
    box(P.wood, 0.5, 0.03, 0.1, 0.27, h - 0.01, 0, SNOW)
    sweep(P.wood, catmull([(0.04, h - 0.45, 0), (0.1, h - 0.22, 0), (0.24, h - 0.12, 0)], 1), 0.03, 4, DARK, caps=False)
    box(P.metal, 0.014, 0.16, 0.014, 0.48, h - 0.26, 0, IRON_D)
    lantern(P, T(0.48, h - 0.66, 0))
    P.spot('lampFlame', (0.48, h - 0.66 + 0.16, 0), light='#ffa040')
    P.col(0, 0, 0, 0.38, h, 0.38)
    return P


def k_bell_post():
    """The lift's bell post: a stone foot, the post, an arm on a brace, a little slate roof with snow on it over a bronze
    bell, its pull rope down to hand height (the old's bell at x 0.55, 0.5 under the arm)."""
    P = Piece('bellPost')
    h = 2.6
    foot(P, 0.4, 0.2)
    post(P, h, 0.075)
    box(P.wood, 0.82, 0.12, 0.12, 0.31, h - 0.16, 0, DARK)
    sweep(P.wood, catmull([(0.05, h - 0.62, 0), (0.12, h - 0.34, 0), (0.3, h - 0.2, 0)], 1), 0.035, 4, DARK, caps=False)
    for s in (-1, 1):   # the two slopes of the little roof, snow on their upper half
        box(P.stone, 0.92, 0.05, 0.3, 0.31, h - 0.02, s * 0.11, SLATE, rx=s * 0.45)
        box(P.stone, 0.86, 0.04, 0.16, 0.31, h + 0.05, s * 0.07, SNOW, rx=s * 0.45)
    bell = [(0.0, 0.0), (0.17, 0.0), (0.165, 0.04), (0.12, 0.14), (0.1, 0.24), (0.06, 0.29), (0.0, 0.3)]
    lathe(P.metal, bell, 10, COPPER, M=T(0.55, h - 0.56, 0), colfun=lambda j, k: shade(COPPER, 0.75) if j == 0 else (shade(COPPER, 1.12) if j == 3 else COPPER))
    box(P.metal, 0.02, 0.1, 0.02, 0.55, h - 0.26, 0, IRON_D)
    sweep(P.cloth, [(0.55, h - 0.54, 0.02), (0.56, h - 1.2, 0.03), (0.57, 1.05, 0.04)], 0.012, 3, ROPE, caps=False)
    P.spot('bell', (0.55, h - 0.41, 0))
    P.spot('rope', (0.57, 1.1, 0.04))
    P.col(0, 0, 0, 0.4, h, 0.4)
    return P


# ================================================================ Lhar's drying rack
def k_drying_rack(name, w, seed):
    """Two A-frames and a pole, the cloths draped over the pole (each hangs down both sides, longer at the front, its edge
    lifting a little), a fleece folded over, snow along the pole (the old: the cloths flat boards in the air)."""
    P = Piece(name)
    rnd = random.Random(seed + 9)
    hh = 1.9
    for sx in (-1, 1):
        for sz in (-1, 1):
            box(P.wood, 0.08, math.hypot(hh, 0.5), 0.08, sx * w / 2, 0, sz * 0.25, DARK, rx=-sz * math.atan2(0.5, hh))
    lathe(P.wood, [(0.045, -w / 2 - 0.2), (0.045, w / 2 + 0.2)], 6, HONEY, M=T(0, hh - 0.04, 0, rz=-PI / 2))
    box(P.wood, w + 0.3, 0.04, 0.1, 0, hh + 0.005, 0, SNOW)
    x, i = -w / 2 + 0.45, 0
    while x < w / 2 - 0.3:
        ww, hl = 0.38 + rnd.random() * 0.2, 0.55 + rnd.random() * 0.35
        fleece = i % 3 == 2
        col = FLEECE if fleece else CLOTHS[(i + seed) % len(CLOTHS)]
        front, back = hl, hl * (0.55 if not fleece else 0.8)
        th = 0.05 if fleece else 0.012
        tw = (rnd.random() - 0.5) * 0.12

        def cloth(u, v, x=x, ww=ww, front=front, back=back, tw=tw):
            # v 0..1: from the back edge, up over the pole, down to the front edge
            xx = x + (u - 0.5) * ww
            if v < 0.45:
                t = v / 0.45
                return (xx, hh - 0.02 - (1 - t) * back, -0.035 - 0.05 * (1 - t) * (1 - t) - tw * (1 - t))
            if v < 0.55:
                a = (v - 0.45) / 0.1 * PI
                return (xx, hh - 0.02 + math.sin(a) * 0.055, -0.04 * math.cos(a))
            t = (v - 0.55) / 0.45
            return (xx, hh - 0.02 - t * front, 0.035 + 0.06 * t * t + tw * t + 0.02 * math.sin(u * PI) * t)
        grid(P.cloth, 2, 5, cloth, col, colfun=lambda u, v, col=col: shade(col, 0.82) if v < 0.45 else col)
        grid(P.cloth, 2, 5, lambda u, v, c=cloth, th=th: (lambda p: (p[0], p[1], p[2] - th if v > 0.5 else p[2] + th))(c(u, v)), shade(col, 0.7), flip=True)
        x += 0.55 + rnd.random() * 0.2
        i += 1
    P.col(0, 0, 0, w + 0.3, hh, 0.8)
    return P


# ================================================================ the pen's shelter
def k_shelter():
    """A lean-to over the goat pen (open to +z): four posts, two beams, a roof of six planks sloping to the front with snow
    lying on it in drifts, a plank back wall with a brace, a hay bale under it (the old: two bevelled slabs on four
    posts, a slab for a wall)."""
    P = Piece('shelter')
    hb, hf = 1.9, 1.5
    for sx in (-1, 1):
        for sz, hh in ((-1, hb), (1, hf)):
            lathe(P.wood, [(0.09, 0.0), (0.08, hh)], 6, DARK, M=T(sx * 1.3, 0, sz * 0.7), colfun=lambda j, k: DARK if k % 2 else DARK_D)
    for sz, hh in ((-1, hb), (1, hf)):
        box(P.wood, 2.9, 0.12, 0.12, 0, hh - 0.08, sz * 0.7, DARK_D)
    a = math.atan2(hb - hf, 1.4)
    for k in range(6):
        x = -1.5 + 0.25 + k * 0.5
        box(P.wood, 0.47, 0.07, 1.9, x, (hb + hf) / 2 - 0.02, 0, HONEY if k % 2 else shade(HONEY, 0.86), rx=a)
    rnd = random.Random(31)

    def snow(u, v):
        z = -0.85 + v * 1.7
        y = hb + 0.03 - (z + 0.85) / 1.7 * (hb - hf) + 0.06 + 0.05 * math.sin(u * PI) * math.sin(v * PI) + 0.02 * rnd.random()
        return (-1.45 + u * 2.9, y, z)
    grid(P.stone, 6, 3, snow, SNOW, flip=True)
    for k in range(5):
        box(P.wood, 0.5, 1.1, 0.06, -1.04 + k * 0.52, 0, -0.72, DARK if k % 2 else shade(DARK, 1.12))
    box(P.wood, 0.08, 1.4, 0.06, 0, 0.55, -0.68, DARK_D, rz=0.95)
    box(P.cloth, 0.8, 0.42, 0.5, 0.6, 0, -0.35, HAY, ry=0.2)
    box(P.cloth, 0.03, 0.43, 0.52, 0.45, 0, -0.38, ROPE, ry=0.2)
    box(P.cloth, 0.03, 0.43, 0.52, 0.75, 0, -0.32, ROPE, ry=0.2)
    P.col(0, 0, -0.72, 2.7, 1.1, 0.1)
    for sx in (-1, 1):
        for sz in (-1, 1):
            P.col(sx * 1.3, 0, sz * 0.7, 0.18, hb if sz < 0 else hf, 0.18)
    return P


# ================================================================ Hesk's bedroll
def k_bedroll():
    """Hesk's bedroll on his kit: a blanket rolled tight, pinched where its strap ties it, the roll's end lighter (the old:
    a 10-sided cylinder). Its axis along x, 0.9 m, as the old."""
    P = Piece('bedroll')
    lathe(P.cloth, [(0.2, -0.45), (0.17, 0.0), (0.2, 0.45)], 7, FLEECE, M=T(0, 0.2, 0, rz=-PI / 2), cap_top=True, cap_bot=True,
          colfun=lambda j, k: FLEECE if k % 3 else '#a89878')
    P.col(0, 0, 0, 0.9, 0.4, 0.4)
    return P


PIECES = [
    ('lights', [k_lantern_post, k_bell_post]),
    ('village', [lambda: k_drying_rack('dryingRack', 2.6, 2), lambda: k_drying_rack('dryingRackHut', 2.4, 4), k_shelter]),
    ('landing', [k_bedroll]),
]
LIMIT = {'lanternPost': 392, 'bellPost': 588, 'dryingRack': 788, 'dryingRackHut': 788, 'shelter': 516, 'bedroll': 40}

if __name__ == '__main__':
    run(PIECES, LIMIT, OUT, BLEND, order='ORDER-131', tag='props131')
