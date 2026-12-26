# ORDER-147 (10.12; docs/lba-maturity/KIT-147.md): toys for the magic ball in the hubs (MAGIC-613 proposal 2): things that
# answer the ball just for fun. ORDER-122's kit language and rules (the four shared materials, vertex colours with the soft
# AO, box colliders, named spots, under 600 triangles a piece). The cloud places them and writes the reactions; nothing is
# placed here.
# Every moving part is its own piece named `<piece>.<part>`, its origin at its pivot (its hinge), with a `pivot` spot whose
# `axis` ('x' | 'y' | 'z', in the part's frame) is the one it swings, spins or tips about. The fixed piece has a spot per part,
# named after it, where that part's origin goes in the fixed piece's frame: { p, axis, piece: '<piece>.<part>' }. So
# kitpack.js reads them as they are (makeKit(...).piece('canStack.can3')); the cloud adds each part at its spot.
#   pot       potTripod + .pot (swings; a `ring` spot)
#   cans      canStack + .can0..5 (each tumbles; two labels)
#   vanes     weathervane0 (a cockerel) and weathervane1 (a fish) + .vane (spins on y)
#   chimes    windChimes + .tube0..4 (each swings); hangingSign + .board (swings on its arm)
#   pots      potRow + .pot0..2 (each tips forward and falls); bellPost + .bell (swings) and .clapper (on the bell)
#   lahar     fishRack + .fish0..4 (each swings); iceLantern + .lantern (swings on its hook)
#   blender -b --factory-startup -P tools/blender/kit147_poly.py -- assets/poly/kit147.json [art/blender/kit147/kit147.blend]
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit122_poly import (BLEND, BRASS, COPPER, I4, IRON, IRON_D, OUT, PI, ROPE, Piece, T, box, cyl, disc, lathe, run, shade, sweep, torus)  # noqa: E402
from kit146_poly import (FISH, FISH_B, FISH_D, GREY, GREY_D, GREY_L, LEAF, LEAF_D, STONE, STONE_L, THATCH_L, TRED, WOOD, WOOD_D, WOOD_L, block, bunch, poly)  # noqa: E402
from lbapoly import catmull  # noqa: E402
import kit122_poly as K122  # noqa: E402

# A part that hangs in the air (under its hook, its origin above it) has no floor under it for the baked AO: run() bakes
# with a floor at y 0, which would sit over the part and darken it. Such pieces set `nofloor`.
_AO = K122.ao_baker
K122.ao_baker = lambda piece, floor=True: _AO(piece, floor=floor and not piece.__dict__.get('nofloor'))

TIN, TIN_D = '#c4c8cc', '#8c9298'
LABELS = [('#c0503c', '#f0e0b0'), ('#3a6ea8', '#f4f0e6')]    # the two labels: a band and its stripe
CLAY, CLAY_D, CLAY_L = '#b8683a', '#8a4a28', '#d08a58'
VERDI = '#5f9a86'
ICE, ICE_D, ICE_L = '#cfe8f0', '#9cc8d8', '#eef8fb'
DRYFISH, DRYFISH_D = '#a88a5a', '#6e5636'
FLAME = '#ffd070'
FLOWERS = ['#d84a4a', '#f0d050', '#f4efe8', '#9a5ac8']


def prism(slot, pts, t, col, M=I4, side=None):
    """A flat convex shape in the xy plane (pts counter-clockwise or not), t thick about z 0: two faces and its sides."""
    n = len(pts)
    cx, cy = sum(p[0] for p in pts) / n, sum(p[1] for p in pts) / n
    F = [(x, y, t / 2) for x, y in pts]
    B = [(x, y, -t / 2) for x, y in pts]
    ins = (cx, cy, 0)
    poly(slot, F, col, ins, M)
    poly(slot, B, col, ins, M)
    for k in range(n):
        poly(slot, [F[k], F[(k + 1) % n], B[(k + 1) % n], B[k]], side or shade(col, 0.8), ins, M)


def ellipse(cx, cy, rx, ry, n=8, a0=0.0):
    return [(cx + rx * math.cos(a0 + 2 * PI * k / n), cy + ry * math.sin(a0 + 2 * PI * k / n)) for k in range(n)]


def part(P, name, p, axis, **kw):
    """The fixed piece's spot for a part: where its origin goes, the axis it moves about."""
    P.spot(name, p, axis=axis, piece='%s.%s' % (P.name, name), **kw)


def pivot(P, axis, **kw):
    P.spot('pivot', (0, 0, 0), axis=axis, **kw)


# ================================================================ 1. the pot on its tripod
def k_pot_tripod():
    """Three poles lashed at the top, a chain down to the hook; a ring of stones and a few logs under it (cold: the cloud
    may light it). The pot hangs at `pot`."""
    P = Piece('potTripod')
    top = (0, 1.42, 0)
    for k in range(3):
        a = 2 * PI * k / 3 + 0.3
        foot = (0.62 * math.sin(a), 0.0, 0.62 * math.cos(a))
        sweep(P.wood, [foot, (top[0] - 0.04 * math.sin(a), top[1] + 0.12, top[2] - 0.04 * math.cos(a))], 0.032, 5, WOOD if k else WOOD_L)
    torus(P.cloth, 0.05, 0.014, 8, 3, ROPE, M=T(0, 1.4, 0, rx=PI / 2))
    sweep(P.metal, [(0, 1.38, 0), (0, 1.12, 0)], 0.009, 3, IRON_D, caps=False)        # the chain (a rod: the swing is the pot's)
    torus(P.metal, 0.03, 0.007, 6, 3, IRON_D, M=T(0, 1.11, 0))                         # the hook's eye
    rng = random.Random(1471)
    for k in range(7):   # the hearth's stones
        a = 2 * PI * k / 7
        r = rng.uniform(0.07, 0.1)
        lathe(P.stone, [(r, 0.0), (r * 1.05, r * 0.5), (r * 0.6, r * 0.95), (0.0, r)], 5, (GREY, GREY_L, STONE)[k % 3],
              M=T(0.34 * math.sin(a), 0, 0.34 * math.cos(a), ry=a))
    for k in range(3):   # the logs
        a = 2 * PI * k / 3 + 0.9
        sweep(P.wood, [(0.2 * math.sin(a), 0.05, 0.2 * math.cos(a)), (-0.06 * math.sin(a), 0.11, -0.06 * math.cos(a))], 0.035, 5, WOOD_D)
    part(P, 'pot', (0, 1.1, 0), 'x', also='z')
    P.col(0, 0, 0, 1.1, 1.45, 1.1)
    return P


def k_pot():
    """The iron pot: its bail from the hook (the origin) down to the lugs, a round belly, a rim; a `ring` spot on the
    belly for the ball's clang."""
    P = Piece('potTripod.pot')
    P.nofloor = True
    y0 = -0.24
    sweep(P.metal, catmull([(-0.2, y0 - 0.06, 0), (-0.12, -0.05, 0), (0.0, 0.0, 0), (0.12, -0.05, 0), (0.2, y0 - 0.06, 0)], 2), 0.008, 4, IRON)
    lathe(P.metal, [(0.0, y0 - 0.4), (0.1, y0 - 0.39), (0.18, y0 - 0.32), (0.21, y0 - 0.2), (0.2, y0 - 0.08), (0.17, y0 - 0.03), (0.19, y0),
                    (0.2, y0 + 0.02), (0.165, y0 + 0.01), (0.16, y0 - 0.1), (0.0, y0 - 0.1)], 12, IRON,
          colfun=lambda j, k: IRON_D if j in (0, 1) else (shade(IRON, 1.2) if j == 6 else IRON))
    disc(P.cloth, 0.155, 10, '#6a4a2a', M=T(0, y0 - 0.06, 0, rx=-PI / 2))   # stew
    for sx in (-1, 1):
        torus(P.metal, 0.025, 0.008, 6, 3, IRON_D, M=T(sx * 0.2, y0 - 0.06, 0, ry=PI / 2))
    pivot(P, 'x', also='z')
    P.spot('ring', (0.21, y0 - 0.2, 0))
    P.col(0, y0 - 0.4, 0, 0.42, 0.42, 0.42)
    return P


# ================================================================ 2. the tin cans
CAN_R, CAN_H = 0.055, 0.12
CANS = [(-0.12, 0), (0.0, 0), (0.12, 0), (-0.06, 1), (0.06, 1), (0.0, 2)]


def k_can_stack():
    """A crate on its end, six tin cans stacked on it, three, two, one (each a part: `can0`..`can5`, its origin at its
    foot's middle; the cloud tumbles them)."""
    P = Piece('canStack')
    W, H, D = 0.62, 0.5, 0.42
    box(P.wood, W, 0.03, D, 0, 0, 0, WOOD_D)
    box(P.wood, W, 0.03, D, 0, H - 0.03, 0, WOOD_L)
    for sx in (-1, 1):
        box(P.wood, 0.03, H - 0.06, D, sx * (W / 2 - 0.015), 0.03, 0, WOOD)
    for y in (0.06, 0.26):
        box(P.wood, W - 0.06, 0.15, 0.02, 0, y, D / 2 - 0.01, WOOD_L)
        box(P.wood, W - 0.06, 0.15, 0.02, 0, y, -D / 2 + 0.01, WOOD_L)
    box(P.wood, 0.02, H - 0.1, 0.06, -0.15, 0.05, D / 2 + 0.002, WOOD_D, rz=0.5)
    for i, (x, r) in enumerate(CANS):
        part(P, 'can%d' % i, (x, H + r * CAN_H, 0.0), 'z')
    P.col(0, 0, 0, W, H, D)
    return P


def k_can(i):
    """A tin can: a tinned shell, its label (two designs, alternate cans), the rolled rims; its origin at its foot."""
    P = Piece('canStack.can%d' % i)
    band, stripe = LABELS[i % 2]
    R, H = CAN_R, CAN_H
    lathe(P.metal, [(0.0, 0.0), (R - 0.004, 0.0), (R, 0.006), (R, 0.02), (R, H * 0.45), (R, H * 0.55), (R, H - 0.02), (R, H - 0.006), (R - 0.004, H), (0.0, H)], 10, TIN,
          colfun=lambda j, k: band if j in (3, 5) else (stripe if j == 4 else (TIN_D if j in (0, 8) else TIN)))
    pivot(P, 'z')
    P.col(0, 0, 0, 2 * R, H, 2 * R)
    return P


# ================================================================ 3. the weathervanes
def k_weathervane(v):
    """A weathervane for a roof's ridge: a foot plate (the origin at its middle, under it the roof), a short post, the
    compass cross (balls, no letters); the vane spins at `vane` on the post's top."""
    P = Piece('weathervane%d' % v)
    box(P.metal, 0.26, 0.02, 0.26, 0, 0, 0, IRON_D)
    lathe(P.metal, [(0.05, 0.02), (0.04, 0.08), (0.025, 0.12), (0.02, 1.02), (0.0, 1.03)], 6, IRON)
    for k in range(4):
        a = PI / 2 * k
        sweep(P.metal, [(0, 0.78, 0), (0.28 * math.sin(a), 0.78, 0.28 * math.cos(a))], 0.009, 4, IRON)
        lathe(P.metal, [(0.0, -0.03), (0.03, 0.0), (0.0, 0.03)], 6, BRASS, M=T(0.3 * math.sin(a), 0.78, 0.3 * math.cos(a)))
    part(P, 'vane', (0, 1.03, 0), 'y')
    P.col(0, 0, 0, 0.3, 1.05, 0.3)
    return P


def k_vane(v):
    """The vane: a spindle, the arrow along x (its head at +x, the feather at -x) and over it a cockerel (v0, old copper)
    or a fish (v1, brass), flat, built from convex pieces so every face is a clean fan."""
    P = Piece('weathervane%d.vane' % v)
    P.nofloor = True
    col, dk = (VERDI, shade(VERDI, 0.8)) if v == 0 else (BRASS, shade(BRASS, 0.8))
    cyl(P.metal, 0.012, 0.012, 0.12, 0, 0, 0, n=6, col=IRON_D)
    box(P.metal, 0.8, 0.018, 0.018, 0, 0.07, 0, dk)
    prism(P.metal, [(0.4, 0.04), (0.52, 0.079), (0.4, 0.118)], 0.016, col)
    prism(P.metal, [(-0.4, 0.06), (-0.3, 0.06), (-0.36, 0.17), (-0.46, 0.17)], 0.012, col)
    prism(P.metal, [(-0.4, -0.04), (-0.3, -0.04), (-0.3, 0.1), (-0.4, 0.1)], 0.012, col)
    if v == 0:   # the cockerel: legs, a round body, the neck and head, a comb, a beak, a tail of two feathers
        for x in (-0.03, 0.04):
            prism(P.metal, [(x - 0.008, 0.08), (x + 0.008, 0.08), (x + 0.008, 0.16), (x - 0.008, 0.16)], 0.01, dk)
        prism(P.metal, ellipse(0.0, 0.22, 0.13, 0.08, 10), 0.014, col)
        prism(P.metal, [(0.08, 0.24), (0.13, 0.26), (0.15, 0.36), (0.1, 0.38), (0.07, 0.3)], 0.014, col)
        prism(P.metal, [(0.1, 0.38), (0.12, 0.43), (0.15, 0.39), (0.14, 0.36)], 0.012, TRED)
        prism(P.metal, [(0.15, 0.35), (0.2, 0.34), (0.15, 0.32)], 0.01, BRASS)
        prism(P.metal, [(-0.1, 0.22), (-0.2, 0.38), (-0.14, 0.4), (-0.06, 0.26)], 0.012, col)
        prism(P.metal, [(-0.12, 0.2), (-0.26, 0.28), (-0.22, 0.32), (-0.08, 0.24)], 0.012, dk)
    else:        # the fish: a leaping body, a forked tail, two fins, an eye
        M = T(0.02, 0.24, 0, rz=0.25)
        prism(P.metal, ellipse(0.0, 0.0, 0.16, 0.065, 10), 0.014, col, M=M)
        prism(P.metal, [(-0.14, 0.0), (-0.24, 0.08), (-0.22, 0.0), (-0.24, -0.08)], 0.012, dk, M=M)
        prism(P.metal, [(-0.02, 0.05), (0.04, 0.06), (-0.05, 0.11)], 0.01, dk, M=M)
        prism(P.metal, [(-0.02, -0.05), (0.03, -0.06), (-0.05, -0.1)], 0.01, dk, M=M)
        disc(P.metal, 0.012, 6, IRON_D, M=M @ T(0.11, 0.015, 0.008))
        disc(P.metal, 0.012, 6, IRON_D, M=M @ T(0.11, 0.015, -0.008, ry=PI))
        prism(P.metal, [(-0.008, 0.08), (0.008, 0.08), (0.008, 0.19), (-0.008, 0.19)], 0.01, dk)
    pivot(P, 'y')
    P.col(0, 0, 0, 1.0, 0.45, 0.06)
    return P


# ================================================================ 4. the chimes and the hanging sign
CHIMES = [(0.34, 0), (0.28, 1), (0.42, 2), (0.24, 3), (0.38, 4)]


def k_wind_chimes():
    """Wind chimes: hung from their ring (the origin, for a beam's underside), a wooden top disc; five tubes hang from it,
    each a part at `tube0`..`tube4`; a striker and its sail in the middle (fixed)."""
    P = Piece('windChimes')
    P.nofloor = True
    sweep(P.cloth, [(0, 0.0, 0), (0, -0.1, 0)], 0.004, 3, ROPE, caps=False)
    torus(P.metal, 0.02, 0.005, 6, 3, BRASS, M=T(0, 0.0, 0))
    lathe(P.wood, [(0.0, -0.1), (0.12, -0.1), (0.13, -0.12), (0.12, -0.14), (0.0, -0.14)], 10, WOOD_L,
          colfun=lambda j, k: WOOD if j == 1 else WOOD_L)
    sweep(P.cloth, [(0, -0.14, 0), (0, -0.42, 0)], 0.003, 3, ROPE, caps=False)
    lathe(P.wood, [(0.0, -0.31), (0.035, -0.3), (0.035, -0.28), (0.0, -0.27)], 8, WOOD_D)   # the striker
    prism(P.wood, [(-0.05, -0.42), (0.05, -0.42), (0.04, -0.56), (-0.04, -0.56)], 0.008, THATCH_L)   # the sail
    for i in range(5):
        a = 2 * PI * i / 5
        part(P, 'tube%d' % i, (0.09 * math.sin(a), -0.14, 0.09 * math.cos(a)), 'x', also='z')
    P.col(0, -0.6, 0, 0.3, 0.6, 0.3)
    return P


def k_chime(i):
    """A chime tube on its string; the origin at the string's top (the disc), the tube below; brass and copper by turns."""
    L, _ = CHIMES[i]
    P = Piece('windChimes.tube%d' % i)
    P.nofloor = True
    sweep(P.cloth, [(0, 0.0, 0), (0, -0.07, 0)], 0.003, 3, ROPE, caps=False)
    lathe(P.metal, [(0.0, -0.07), (0.016, -0.072), (0.016, -0.07 - L), (0.0, -0.07 - L)], 6, BRASS if i % 2 == 0 else COPPER,
          colfun=lambda j, k: shade(BRASS if i % 2 == 0 else COPPER, 1.08 if k % 2 else 0.95))
    pivot(P, 'x', also='z')
    P.spot('ring', (0, -0.07 - L * 0.5, 0.016))
    P.col(0, -0.07 - L, 0, 0.04, L, 0.04)
    return P


def k_hanging_sign():
    """A shop sign's bracket: a wall plate (the origin on the wall's face, at the plate's foot; the wall at -z), an iron arm
    out 0.75 m with a scroll under it; the board hangs from it at `board`, crosswise to the wall, read from up and down the
    street."""
    P = Piece('hangingSign')
    P.nofloor = True
    box(P.metal, 0.14, 0.32, 0.02, 0, 0, 0.01, IRON_D)
    sweep(P.metal, [(0, 0.28, 0.02), (0, 0.28, 0.78)], 0.014, 5, IRON)
    sweep(P.metal, catmull([(0, 0.04, 0.02), (0, 0.12, 0.25), (0, 0.24, 0.5), (0, 0.28, 0.6)], 2), 0.009, 4, IRON)
    torus(P.metal, 0.05, 0.007, 8, 3, IRON, M=T(0, 0.17, 0.22, ry=PI / 2))
    lathe(P.metal, [(0.0, -0.02), (0.022, 0.0), (0.0, 0.02)], 6, BRASS, M=T(0, 0.28, 0.79, rx=PI / 2))
    part(P, 'board', (0, 0.27, 0.42), 'z')
    P.col(0, 0, 0.4, 0.06, 0.32, 0.8)
    return P


def k_sign_board():
    """The board: two rings on the arm (the origin, between them), short chains, a board with a painted border, blank on
    both faces for the cloud's sign (`face` and `back`)."""
    P = Piece('hangingSign.board')
    P.nofloor = True
    for z in (-0.2, 0.2):
        torus(P.metal, 0.02, 0.005, 6, 3, IRON_D, M=T(0, 0, z, ry=PI / 2))
        sweep(P.metal, [(0, -0.02, z), (0, -0.1, z)], 0.005, 3, IRON_D, caps=False)
    box(P.wood, 0.04, 0.36, 0.52, 0, -0.46, 0, WOOD_D, bev=0.008)
    for sx in (-1, 1):
        box(P.wood, 0.006, 0.3, 0.46, sx * 0.022, -0.43, 0, THATCH_L)
        box(P.wood, 0.006, 0.26, 0.42, sx * 0.024, -0.41, 0, TRED)
    pivot(P, 'z')
    P.spot('face', (0.026, -0.28, 0), ry=PI / 2, w=0.4, h=0.24)
    P.spot('back', (-0.026, -0.28, 0), ry=-PI / 2, w=0.4, h=0.24)
    P.col(0, -0.46, 0, 0.05, 0.36, 0.52)
    return P


# ================================================================ 5. the pots on a wall, the bell
def k_pot_row():
    """A wall's coping, 1.2 m (it sits on a wall's top: the origin at its foot's middle), and three clay pots on it at
    `pot0`..`pot2`, each tipping forward (+z) about its front foot."""
    P = Piece('potRow')
    block(P.stone, -0.6, 0.6, 0.0, 0.08, -0.2, 0.2, STONE_L, ch=0.02, top=STONE, bottom=True)
    for i, x in enumerate((-0.38, 0.0, 0.36)):
        part(P, 'pot%d' % i, (x, 0.08, 0.11 if i != 1 else 0.12), 'x')
    P.col(0, 0, 0, 1.2, 0.08, 0.4)
    return P


POT_R = (0.1, 0.12, 0.09)


def k_row_pot(i):
    """A clay pot with a plant (herbs, flowers, a little bush): its origin at the front of its foot, so it tips about x."""
    P = Piece('potRow.pot%d' % i)
    R = POT_R[i]
    M = T(0, 0, -R * 0.75)
    lathe(P.stone, [(R * 0.7, 0.0), (R, R * 1.5), (R * 1.12, R * 1.55), (R * 1.12, R * 1.75), (R * 0.95, R * 1.75), (0.0, R * 1.6)], 8, CLAY, M=M,
          colfun=lambda j, k: CLAY_D if j == 4 else (CLAY_L if j in (1, 2) else CLAY), cap_bot=True)
    rng = random.Random(1472 + i)
    if i == 1:
        lathe(P.cloth, [(0.0, R * 1.55), (R * 1.0, R * 1.9), (R * 0.9, R * 2.6), (0.0, R * 3.0)], 6, LEAF, M=M,
              colfun=lambda j, k: LEAF_D if (j + k) % 2 else LEAF, rfun=lambda a, r, y: r * (1 + 0.15 * math.sin(3 * a + y * 20)))
    else:
        bunch(P.cloth, 0, R * 1.4, -R * 0.75, rng, [FLOWERS[i], FLOWERS[i + 1]], n=4, s=R * 9)
    pivot(P, 'x')
    P.col(0, 0, -R * 0.75, 2 * R * 1.12, R * 1.75, 2 * R * 1.12)
    return P


def k_bell_post():
    """A bell on a post: a stone foot, a post, an arm out to the side with its brace; the bell hangs at `bell` (it swings
    about x, along the arm's end); a pull rope down from the bell's yoke would be the cloud's (not here)."""
    P = Piece('bellPost')
    block(P.stone, -0.18, 0.18, 0.0, 0.2, -0.18, 0.18, GREY, ch=0.03, top=GREY_L)
    box(P.wood, 0.13, 2.15, 0.13, 0, 0.2, 0, WOOD, bev=0.012)
    box(P.wood, 0.7, 0.12, 0.12, 0.32, 2.12, 0, WOOD, bev=0.012)
    sweep(P.wood, [(0.06, 1.72, 0), (0.42, 2.12, 0)], 0.035, 4, WOOD_D)
    for sz in (-1, 1):
        box(P.metal, 0.05, 0.12, 0.02, 0.55, 1.96, sz * 0.07, IRON_D)   # the yoke's straps
    part(P, 'bell', (0.55, 1.98, 0), 'x')
    P.col(0, 0, 0, 0.36, 2.3, 0.36)
    return P


def k_bell():
    """The bell: a wooden yoke on its axle (the origin), the bronze bell under it, mouth down; the clapper hangs at
    `clapper` inside its crown."""
    P = Piece('bellPost.bell')
    P.nofloor = True
    box(P.wood, 0.08, 0.08, 0.16, 0, -0.04, 0, WOOD_D)
    lathe(P.metal, [(0.0, -0.08), (0.06, -0.08), (0.1, -0.11), (0.115, -0.2), (0.14, -0.3), (0.18, -0.36), (0.19, -0.39), (0.17, -0.39),
                    (0.13, -0.33), (0.1, -0.2), (0.0, -0.12)], 12, BRASS,
          colfun=lambda j, k: shade(BRASS, 0.75) if j >= 7 else (shade(BRASS, 1.12) if j in (5, 6) else BRASS))
    P.spot('clapper', (0, -0.12, 0), axis='x', piece='bellPost.clapper')
    pivot(P, 'x')
    P.spot('ring', (0.17, -0.3, 0))
    P.col(0, -0.4, 0, 0.38, 0.4, 0.38)
    return P


def k_clapper():
    P = Piece('bellPost.clapper')
    P.nofloor = True
    sweep(P.metal, [(0, 0.0, 0), (0, -0.2, 0)], 0.008, 4, IRON_D)
    lathe(P.metal, [(0.0, -0.18), (0.03, -0.2), (0.03, -0.24), (0.0, -0.26)], 6, IRON)
    pivot(P, 'x')
    return P


# ================================================================ 6. Lahar's own
FISH_L = [0.42, 0.36, 0.46, 0.34, 0.4]


def k_fish_rack():
    """A fish-drying rack on the cold isle: two A-frames, a ridge bar 1.65 m up; five dried fish hang from it at
    `fish0`..`fish4`, each swinging about the bar (x); snow on the bar's top."""
    P = Piece('fishRack')
    L = 1.6
    for sx in (-1, 1):
        for sz in (-1, 1):
            sweep(P.wood, [(sx * L / 2, 0.0, sz * 0.4), (sx * L / 2, 1.72, sz * 0.02)], 0.035, 5, WOOD if sz < 0 else WOOD_D)
        box(P.wood, 0.05, 0.05, 0.62, sx * L / 2, 0.5, 0, WOOD_D)
    sweep(P.wood, [(-L / 2 - 0.1, 1.68, 0), (L / 2 + 0.1, 1.68, 0)], 0.04, 6, WOOD_L)
    box(P.cloth, L + 0.1, 0.02, 0.06, 0, 1.715, 0, ICE_L)   # snow
    for i in range(5):
        part(P, 'fish%d' % i, (-0.56 + 0.28 * i, 1.64, 0), 'x', also='z')
    P.col(0, 0, 0, L + 0.2, 1.75, 0.82)
    return P


def k_dry_fish(i):
    """A dried fish on its string, head down: the origin at the string's top on the bar."""
    L = FISH_L[i]
    P = Piece('fishRack.fish%d' % i)
    P.nofloor = True
    sweep(P.cloth, [(0, 0.0, 0), (0, -0.08, 0)], 0.004, 3, ROPE, caps=False)
    r = L * 0.14
    prof = [(0.0, -0.08 - L), (r * 0.5, -0.08 - L * 0.9), (r, -0.08 - L * 0.6), (r * 0.9, -0.08 - L * 0.3), (r * 0.4, -0.08 - L * 0.08), (0.0, -0.08)]
    lathe(P.cloth, prof, 4, DRYFISH, M=T(s=(1, 1, 0.45)), colfun=lambda j, k: DRYFISH_D if k == 0 else (shade(DRYFISH, 1.1) if k == 2 else DRYFISH))
    prism(P.cloth, [(0.0, -0.08 + 0.01), (r * 0.9, -0.08 + 0.07), (-r * 0.9, -0.08 + 0.07)], 0.006, DRYFISH_D)
    pivot(P, 'x', also='z')
    P.col(0, -0.08 - L, 0, 2 * r, L, r)
    return P


def k_ice_lantern():
    """An ice lantern's hook: a wall plate (the origin on the wall's face at its foot; the wall at -z) and a curled iron hook
    out 0.32 m; the lantern hangs at `lantern`."""
    P = Piece('iceLantern')
    P.nofloor = True
    box(P.metal, 0.1, 0.2, 0.02, 0, 0, 0.01, IRON_D)
    sweep(P.metal, catmull([(0, 0.16, 0.02), (0, 0.2, 0.18), (0, 0.18, 0.32), (0, 0.13, 0.33)], 2), 0.011, 5, IRON)
    sweep(P.metal, [(0, 0.04, 0.02), (0, 0.17, 0.2)], 0.007, 4, IRON)
    part(P, 'lantern', (0, 0.13, 0.32), 'x', also='z')
    P.col(0, 0, 0.16, 0.12, 0.22, 0.34)
    return P


def k_lantern():
    """The ice lantern: a wire bail from the hook (the origin), an iron ring round a block of clear ice hollowed for a
    candle, the flame's spot inside; pale and bluish, so it reads as ice when lit by the cloud's glow."""
    P = Piece('iceLantern.lantern')
    P.nofloor = True
    sweep(P.metal, catmull([(-0.1, -0.12, 0), (-0.05, -0.02, 0), (0.0, 0.0, 0), (0.05, -0.02, 0), (0.1, -0.12, 0)], 2), 0.005, 3, IRON_D, caps=False)
    y0 = -0.36
    block(P.stone, -0.1, 0.1, y0, y0 + 0.22, -0.1, 0.1, ICE, ch=0.025, top=ICE_L, bottom=True, sides=ICE)
    disc(P.stone, 0.06, 8, '#7aa8b8', M=T(0, y0 + 0.221, 0, rx=-PI / 2))      # the hollow
    for y in (y0 + 0.02, y0 + 0.18):
        box(P.metal, 0.212, 0.016, 0.212, 0, y, 0, IRON_D)
    lathe(P.cloth, [(0.0, y0 + 0.1), (0.03, y0 + 0.1), (0.03, y0 + 0.2), (0.0, y0 + 0.2)], 6, '#f0e8d4')   # the candle, its top in the hollow
    lathe(P.cloth, [(0.0, y0 + 0.2), (0.012, y0 + 0.215), (0.0, y0 + 0.25)], 4, FLAME)
    pivot(P, 'x', also='z')
    P.spot('glow', (0, y0 + 0.22, 0), light='#ffd8a0')
    P.col(0, y0, 0, 0.22, 0.22, 0.22)
    return P


PIECES = [
    ('pot', [k_pot_tripod, k_pot]),
    ('cans', [k_can_stack] + [lambda i=i: k_can(i) for i in range(6)]),
    ('vanes', [lambda: k_weathervane(0), lambda: k_vane(0), lambda: k_weathervane(1), lambda: k_vane(1)]),
    ('chimes', [k_wind_chimes] + [lambda i=i: k_chime(i) for i in range(5)] + [k_hanging_sign, k_sign_board]),
    ('pots', [k_pot_row] + [lambda i=i: k_row_pot(i) for i in range(3)] + [k_bell_post, k_bell, k_clapper]),
    ('lahar', [k_fish_rack] + [lambda i=i: k_dry_fish(i) for i in range(5)] + [k_ice_lantern, k_lantern]),
]
LIMIT = {}

if __name__ == '__main__':
    run(PIECES, LIMIT, OUT, BLEND, order='ORDER-147', tag='kit147')
