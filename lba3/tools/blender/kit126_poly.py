# ORDER-126 (#68, stage 3's kit; docs/lba-maturity/P68-KIT-126.md): Principal Island's embassy and water project, our own
# shapes in the kit language of ORDER-122 (kit122_poly.py: chunky, a little bevelled, a readable outline from the play
# camera; the four shared materials, vertex colours with the soft AO, box colliders, named spots). Built here, placed by
# the cloud (principal68*.js): nothing is placed in the island's layout.
#   the embassy   flagpole and its flag (a cloth on its own, for the cloud to sway), the courtyard fountain, the gate sign,
#                 the reception hall's council table (curved, for six) and its chair, a public bench, a lectern, the
#                 Sunbridge display stand
#   the link      the Sunbridge boards (standing, on a wall), a crate stack with the Project's stencil
#   the water     the heat column, copper pipes (straight, elbow, tee), the joint in two states (broken, mended), the water
#                 office's counter with the big ledger, the tap in two states (dry, hot)
#   the lanterns  a street lantern and a wall lantern, warm orange
# Zeelich's pieces in Zeelich's colours (violet, rose, gold, teal on a pale lilac stone, zislands.js W260 / mapdraw.js
# PAL.zeelich); the Project's in copper and iron; the frame, materials, AO and export are kit122_poly.py's (its run()).
#   blender -b --factory-startup -P tools/blender/kit126_poly.py -- <out.json> [<work .blend>]
# The packed export (assets/poly/kit126.json) is read by src/game/kit126.js, as kit122.json is by kit122.js.
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit122_poly import (BLEND, BRASS, I4, IRON, IRON_D, LINEN, OAK, OAK_D, OAK_L, OUT, PAPER, PI, PINE, Piece, T, box,  # noqa: E402
                         crate, cyl, disc, grid, lathe, run, shade, sweep, torus)
from lbapoly import catmull  # noqa: E402
from mathutils import Vector  # noqa: E402

# ---------------------------------------------------------------- the palette
ZV, ZV_D, ZV_L = '#5a2a7a', '#3e1c56', '#8a5aa8'          # Zeelich's violet
ROSE, ROSE_D = '#c84a7a', '#9a3058'
GOLD, GOLD_D = '#e0b048', '#b08830'
TEAL, TEAL_D = '#2f8a9a', '#226a78'
ZSTONE, ZSTONE_D, ZSTONE_L = '#e2d6e0', '#c2b2c4', '#f0e8ee'   # the pale lilac stone (PAL.zeelich floor 238,228,236)
WATER, WATER_D = '#6ab4d0', '#3a84a8'
COPPER, COPPER_D, COPPER_L = '#b8743a', '#8a5226', '#d8945a'
VERDI = '#6a9a88'                                          # verdigris on old copper
SCORCH = '#3a2a22'
GLASS_WARM, GLASS_COOL = '#ffc870', '#cfe4ec'   # (no emission in the kit's materials: the warm glass is pale so it reads lit; the cloud's light at the spot does the glow)
TWINSUN, ZEELICH = '#3a8ac8', '#b48ad8'                    # the two planets on the Sunbridge's emblem
PAINT = '#2e2e34'


def arc_slab(slot, C, R0, R1, a0, a1, y0, y1, n, col, side=None, M=I4):
    """A curved slab: a ring segment from radius R0 to R1 about C (angle a from -z toward +x), y0 to y1; its outer side,
    inner side and ends in `side` (else col)."""
    v, f, c = [], [], []
    sc = side or col
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n
        d = (math.sin(a), 0.0, -math.cos(a))
        for r, y in ((R0, y0), (R0, y1), (R1, y1), (R1, y0)):
            v.append((C[0] + d[0] * r, y, C[2] + d[2] * r))
    for i in range(n):
        b, e = 4 * i, 4 * (i + 1)
        f += [[b + 1, e + 1, e + 2, b + 2], [b + 3, e + 3, e + 0, b + 0], [b + 3, b + 2, e + 2, e + 3], [b + 0, e + 0, e + 1, b + 1]]
        c += [col, shade(col, 0.8), sc, sc]
    e = 4 * n
    f += [[0, 1, 2, 3], [e + 3, e + 2, e + 1, e + 0]]
    c += [sc, sc]
    slot.add(v, f, col, M, c)


def emblem_sun(slot, r, col, ray, M, rays=8):
    """Zeelich's sun (our own): a disc with short pointed rays round it, flat, facing +z."""
    disc(slot, r, 12, col, M=M)
    v, f = [], []
    for k in range(rays):
        a = 2 * PI * (k + 0.5) / rays
        o = len(v)
        v += [(r * 0.92 * math.cos(a - 0.16), r * 0.92 * math.sin(a - 0.16), 0.0), (r * 1.5 * math.cos(a), r * 1.5 * math.sin(a), 0.0),
              (r * 0.92 * math.cos(a + 0.16), r * 0.92 * math.sin(a + 0.16), 0.0)]
        f.append([o, o + 2, o + 1][::-1])
    slot.add(v, f, ray, M)


def sunbridge_mark(slot, w, M, back=TEAL):
    """The Sunbridge's emblem (our own): two planets, Twinsun's blue and Zeelich's lilac, an arc of gold between them over
    the top, on a field; flat, facing +z, w wide, centred on the origin."""
    disc(slot, w * 0.16, 10, TWINSUN, M=M @ T(-w * 0.3, -w * 0.08, 0.002))
    disc(slot, w * 0.16, 10, ZEELICH, M=M @ T(w * 0.3, -w * 0.08, 0.002))
    arc = [(-w * 0.3 + w * 0.6 * t, -w * 0.08 + w * 0.36 * math.sin(PI * t), 0.003) for t in [k / 8 for k in range(9)]]
    v, f = [], []
    for i, (x, y, z) in enumerate(arc):   # (a flat band along the arc, 0.05 w thick)
        t = (arc[min(i + 1, 8)][0] - arc[max(i - 1, 0)][0], arc[min(i + 1, 8)][1] - arc[max(i - 1, 0)][1])
        L_ = math.hypot(*t) or 1
        nx, ny = -t[1] / L_ * w * 0.028, t[0] / L_ * w * 0.028
        v += [(x - nx, y - ny, z), (x + nx, y + ny, z)]
    for i in range(8):
        f.append([2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1])
    slot.add(v, f, GOLD, M)


# ================================================================ the embassy
def k_flagpole():
    P = Piece('flagpole')
    lathe(P.stone, [(0.34, 0.0), (0.34, 0.22), (0.3, 0.26), (0.22, 0.3), (0.2, 0.42), (0.0, 0.42)], 8, ZSTONE, cap_top=True,
          colfun=lambda j, k: ZSTONE_D if j == 0 else ZSTONE)
    lathe(P.metal, [(0.06, 0.4), (0.05, 3.0), (0.036, 6.0), (0.0, 6.0)], 8, ZSTONE_L)
    for y in (0.42, 3.0, 5.62):   # gold rings
        lathe(P.metal, [(0.065 - y * 0.004, y), (0.072 - y * 0.004, y + 0.03), (0.065 - y * 0.004, y + 0.06)], 8, GOLD)
    lathe(P.metal, [(0.0, 6.0), (0.05, 6.03), (0.07, 6.1), (0.05, 6.17), (0.0, 6.2)], 8, GOLD, M=T())   # the finial
    sweep(P.cloth, [(0.045, 1.2, 0.0), (0.06, 3.4, 0.0), (0.045, 5.62, 0.0)], 0.007, 3, LINEN, caps=False)   # the halyard
    box(P.metal, 0.04, 0.12, 0.06, 0.07, 1.15, 0, IRON)   # its cleat
    P.spot('flagHoist', (0.04, 5.6, 0.0), piece='flag')
    P.col(0, 0, 0, 0.68, 0.42, 0.68)
    P.col(0, 0.42, 0, 0.12, 5.8, 0.12)
    return P


def k_flag():
    """Zeelich's flag (our own design): a violet field, a rose band at the fly, Zeelich's gold sun in a rose ring nearer the
    hoist. The origin at the hoist (its top inner corner), the cloth along +x, 1.5 x 1.0 m, both sides; a slight wave baked
    in, its vertices on a 12 x 8 grid for the cloud to sway (the hoist edge x 0 stays still)."""
    P = Piece('flag')
    W, H = 1.5, 1.0
    cx, cy, rr = 0.55, 0.5, 0.26

    def colfun(u, v):
        x, y = u * W, v * H
        d = math.hypot(x - cx, y - cy)
        if u > 0.84:
            return ROSE
        if d < rr * 0.62:
            return GOLD
        if d < rr * 0.82:
            return ZV
        if d < rr:
            return ROSE
        return ZV

    wave = lambda u: 0.05 * math.sin(u * PI * 1.6) * u
    grid(P.cloth, 12, 8, lambda u, v: (u * W, -v * H, wave(u)), ZV, colfun=colfun)
    grid(P.cloth, 12, 8, lambda u, v: (u * W, -v * H, wave(u) - 0.006), ZV, colfun=colfun, flip=True)
    P.spot('hoist', (0, 0, 0))
    P.spot('fly', (W, -H / 2, 0))
    return P


def k_fountain():
    """The embassy's courtyard fountain: a round basin of pale stone with a teal-glazed rim, the water in it, a pedestal
    and a bowl in the middle; the spout's spot over the bowl, the water's level for the cloud's ripples."""
    P = Piece('fountain')
    R = 1.2
    lathe(P.stone, [(R, 0.0), (R, 0.38), (R + 0.06, 0.42), (R + 0.06, 0.5), (R - 0.16, 0.5), (R - 0.16, 0.42), (R - 0.2, 0.12), (0.0, 0.12)], 16, ZSTONE,
          colfun=lambda j, k: TEAL if j in (2, 3) else (ZSTONE_D if j in (4, 5) else ZSTONE))
    disc(P.stone, R - 0.17, 16, WATER, M=T(0, 0.4, 0, rx=-PI / 2))
    lathe(P.stone, [(0.24, 0.12), (0.2, 0.3), (0.12, 0.42), (0.1, 0.95), (0.14, 1.05), (0.42, 1.12), (0.46, 1.2), (0.38, 1.2), (0.12, 1.14), (0.08, 1.3), (0.05, 1.4), (0.0, 1.42)], 10, ZSTONE,
          colfun=lambda j, k: TEAL if j in (5, 6) else ZSTONE)
    disc(P.stone, 0.3, 10, WATER, M=T(0, 1.186, 0, rx=-PI / 2))
    lathe(P.metal, [(0.04, 1.4), (0.03, 1.5), (0.0, 1.52)], 6, GOLD)
    P.spot('spout', (0, 1.52, 0), up=True)
    P.spot('water', (0, 0.4, 0), r=round(R - 0.17, 3))
    P.spot('bowl', (0, 1.186, 0), r=0.3)
    P.col(0, 0, 0, 2 * R + 0.12, 0.5, 2 * R + 0.12)
    P.col(0, 0.5, 0, 0.3, 0.9, 0.3)
    return P


def k_gate_sign():
    """The embassy's gate sign: two pale stone posts with gold caps, a violet board between them at the top, a gold frame,
    Zeelich's sun on it between two rose bands (no lettering: the cloud may set a name on it)."""
    P = Piece('gateSign')
    W = 2.6
    for sx in (-1, 1):
        box(P.stone, 0.26, 2.6, 0.26, sx * W / 2, 0, 0, ZSTONE, bev=0.02)
        box(P.stone, 0.32, 0.1, 0.32, sx * W / 2, 0.0, 0, ZSTONE_D, bev=0.015)
        lathe(P.metal, [(0.0, 2.6), (0.12, 2.6), (0.13, 2.66), (0.08, 2.74), (0.04, 2.8), (0.0, 2.84)], 8, GOLD, M=T(sx * W / 2, 0, 0))
    box(P.wood, W - 0.26, 0.7, 0.08, 0, 1.75, 0, ZV, bev=0.01)
    for y in (1.75, 2.41):
        box(P.metal, W - 0.24, 0.04, 0.1, 0, y, 0, GOLD)
    for sx in (-1, 1):
        box(P.wood, 0.5, 0.12, 0.012, sx * 0.72, 2.04, 0.046, ROSE)
        box(P.wood, 0.5, 0.12, 0.012, sx * 0.72, 2.04, -0.046, ROSE)
    emblem_sun(P.metal, 0.17, GOLD, GOLD_D, T(0, 2.1, 0.046))
    emblem_sun(P.metal, 0.17, GOLD, GOLD_D, T(0, 2.1, -0.046, ry=PI))
    P.spot('nameplate', (0, 1.88, 0.046), w=W - 0.5)
    for sx in (-1, 1):
        P.col(sx * W / 2, 0, 0, 0.3, 2.8, 0.3)
    P.col(0, 1.75, 0, W, 0.7, 0.1)
    return P


def k_council_table():
    """The reception hall's council table: a crescent of dark wood for six, its convex side to the council and its open
    side to the hall (+z); a gold inlay along the top's outer edge, three round pedestals. Six seat spots behind it, each
    facing the crescent's centre (the chairs: councilChair)."""
    P = Piece('councilTable')
    C, R, D, H = (0, 0, 0.9), 1.85, 0.8, 0.76
    a0, a1 = -1.32, 1.32
    arc_slab(P.wood, C, R - D / 2, R + D / 2, a0, a1, H - 0.06, H, 14, OAK_D, side=OAK_D)
    arc_slab(P.metal, C, R + D / 2 - 0.05, R + D / 2 - 0.02, a0 + 0.02, a1 - 0.02, H, H + 0.004, 14, GOLD)
    arc_slab(P.wood, C, R - D / 2 + 0.06, R - D / 2 + 0.1, a0 + 0.04, a1 - 0.04, H - 0.3, H - 0.06, 10, shade(OAK_D, 0.85))   # the modesty panel on the hall's side (the councillors' knees go under the outer edge)
    for a in (-0.95, 0.0, 0.95):
        d = (math.sin(a), 0, -math.cos(a))
        lathe(P.wood, [(0.24, 0.0), (0.22, 0.06), (0.1, 0.12), (0.08, H - 0.12), (0.18, H - 0.06), (0.0, H - 0.06)], 8, OAK_D,
              M=T(C[0] + d[0] * R, 0, C[2] + d[2] * R), colfun=lambda j, k: GOLD if j == 1 else OAK_D)
    for i, a in enumerate([-1.09, -0.65, -0.22, 0.22, 0.65, 1.09]):
        d = (math.sin(a), 0, -math.cos(a))
        r = R + D / 2 + 0.42
        P.spot('seat%d' % i, (C[0] + d[0] * r, 0.0, C[2] + d[2] * r), ry=round(-a, 4), piece='councilChair')
    for a in (-0.88, 0.0, 0.88):   # three boxes along the crescent
        d = (math.sin(a), 0, -math.cos(a))
        P.col(C[0] + d[0] * R, 0, C[2] + d[2] * R, 1.7, H, D, -a)
    return P


def k_council_chair():
    """A councillor's chair: dark wood, a high back with a violet panel and two gold finials, a violet cushion. Its front
    +z; the seat spot on the cushion."""
    P = Piece('councilChair')
    W, S = 0.54, 0.46
    for sx in (-1, 1):
        for sz in (-1, 1):
            box(P.wood, 0.05, S - 0.04, 0.05, sx * (W / 2 - 0.04), 0, sz * 0.21, OAK_D)
        box(P.wood, 0.06, 0.78, 0.06, sx * (W / 2 - 0.04), S, -0.22, OAK_D, bev=0.01)
        lathe(P.metal, [(0.0, 0.0), (0.035, 0.0), (0.04, 0.04), (0.0, 0.09)], 6, GOLD, M=T(sx * (W / 2 - 0.04), S + 0.78, -0.22))
        box(P.wood, 0.05, 0.05, 0.46, sx * (W / 2 - 0.04), S + 0.2, 0.0, OAK_D)   # the arms
    box(P.wood, W, 0.05, 0.5, 0, S - 0.05, 0, OAK_D, bev=0.01)
    box(P.cloth, W - 0.08, 0.06, 0.44, 0, S, 0.01, ZV, bev=0.02)
    box(P.wood, W - 0.1, 0.62, 0.03, 0, S + 0.1, -0.22, OAK_D)
    box(P.cloth, W - 0.16, 0.5, 0.02, 0, S + 0.16, -0.2, ZV)
    box(P.wood, W - 0.06, 0.07, 0.07, 0, S + 0.72, -0.22, OAK_D, bev=0.012)
    P.spot('seat', (0, S + 0.06, 0.02))
    P.col(0, 0, 0, W, S + 0.1, 0.52)
    P.col(0, 0, -0.22, W, S + 0.82, 0.08)
    return P


def k_bench():
    """A public bench for the reception hall (chapter 18's trial): pale wood slats on two violet-painted ends, a back;
    four seat spots."""
    P = Piece('bench')
    L_, S = 2.0, 0.45
    for sx in (-1, 1):
        box(P.wood, 0.08, S, 0.42, sx * (L_ / 2 - 0.12), 0, 0.0, ZV, bev=0.012)
        box(P.wood, 0.07, 0.48, 0.06, sx * (L_ / 2 - 0.12), S, -0.19, ZV, bev=0.01)
    for z in (-0.12, 0.0, 0.12):
        box(P.wood, L_, 0.035, 0.11, 0, S, z, PINE, bev=0.008)
    for y in (S + 0.18, S + 0.36):
        box(P.wood, L_, 0.1, 0.03, 0, y, -0.205, PINE, bev=0.008)
    box(P.wood, L_ - 0.3, 0.05, 0.05, 0, 0.12, 0, shade(ZV, 0.85))   # the stretcher
    for i in range(4):
        P.spot('seat%d' % i, (-0.72 + 0.48 * i, S + 0.04, 0.02))
    P.col(0, 0, 0, L_, S + 0.04, 0.44)
    P.col(0, 0, -0.2, L_, S + 0.5, 0.08)
    return P


def k_lectern():
    """A speaker's lectern: a pale stone stem on a round foot, a violet desk sloping down toward the speaker (who stands at
    -z, facing the hall at +z), a gold lip at its low edge to hold the papers, Zeelich's sun on its front; the page spot on
    the desk, the speaker's spot behind it."""
    P = Piece('lectern')
    lathe(P.stone, [(0.3, 0.0), (0.3, 0.06), (0.2, 0.1), (0.12, 0.14), (0.11, 0.9), (0.16, 0.96), (0.0, 0.96)], 8, ZSTONE,
          colfun=lambda j, k: ZSTONE_D if j == 0 else ZSTONE)
    M = T(0, 1.0, 0, rx=-0.32)   # the desk: its high side at the hall's side (+z), sloping down toward the speaker
    box(P.wood, 0.62, 0.05, 0.46, 0, -0.025, 0, ZV, M=M, bev=0.01)
    box(P.wood, 0.56, 0.16, 0.36, 0, -0.18, 0.02, ZV_D, M=M)
    box(P.metal, 0.6, 0.04, 0.025, 0, 0.0, -0.225, GOLD, M=M)   # the lip at the low edge
    emblem_sun(P.metal, 0.06, GOLD, GOLD_D, M @ T(0, -0.1, 0.203))
    box(P.cloth, 0.3, 0.012, 0.22, 0.04, 0.02, -0.02, PAPER, M=M, ry=0.08)
    P.spot('page', (0.04, 1.045, -0.01), rx=-0.32)
    P.spot('speaker', (0, 0, -0.55), ry=0.0)
    P.col(0, 0, 0, 0.62, 1.15, 0.5)
    return P


def k_sunbridge_stand():
    """A small display stand in the hall: a violet plinth, a glass case, and in it a model of the Sunbridge: Twinsun's
    planet and Zeelich's on gold rods, a glowing arc between them."""
    P = Piece('sunbridgeStand')
    box(P.wood, 0.6, 0.9, 0.6, 0, 0, 0, ZV, bev=0.02)
    box(P.metal, 0.64, 0.04, 0.64, 0, 0.9, 0, GOLD)
    box(P.wood, 0.56, 0.06, 0.56, 0, 0.94, 0, ZV_D)
    for (x, c, h) in ((-0.16, TWINSUN, 0.22), (0.16, ZEELICH, 0.22)):
        cyl(P.metal, 0.008, 0.008, h, x, 1.0, 0, n=4, col=GOLD)
        lathe(P.stone, [(0.0, -0.06), (0.042, -0.052), (0.06, -0.025), (0.064, 0.0), (0.06, 0.025), (0.042, 0.052), (0.0, 0.06)], 8, c, M=T(x, 1.0 + h + 0.06, 0))
    arc = [(-0.16 + 0.32 * t, 1.34 + 0.14 * math.sin(PI * t), 0.0) for t in [k / 8 for k in range(9)]]
    sweep(P.stone, arc, 0.012, 5, GLASS_WARM)
    for sx in (-1, 1):   # the case: four glass sides and a lid (glass in the stone slot, as kit122's)
        box(P.stone, 0.008, 0.6, 0.5, sx * 0.25, 1.0, 0, GLASS_COOL)
        box(P.stone, 0.5, 0.6, 0.008, 0, 1.0, sx * 0.25, GLASS_COOL)
    box(P.stone, 0.52, 0.01, 0.52, 0, 1.6, 0, GLASS_COOL)
    for sx in (-1, 1):
        for sz in (-1, 1):
            box(P.metal, 0.02, 0.62, 0.02, sx * 0.25, 1.0, sz * 0.25, GOLD)
    P.spot('glow', (0, 1.48, 0), light='#ffc070')
    P.col(0, 0, 0, 0.64, 1.62, 0.64)
    return P


# ================================================================ the link between the planets
def board(P, W, H, M):
    """The Sunbridge board's face: a teal panel in a gold frame, the emblem, a cream band under it (for the cloud's words)."""
    box(P.wood, W, H, 0.05, 0, 0, 0, TEAL_D, M=M, bev=0.01)
    box(P.wood, W - 0.08, H - 0.08, 0.01, 0, 0.04, 0.026, TEAL, M=M)
    for y in (0.0, H - 0.03):
        box(P.metal, W + 0.02, 0.03, 0.06, 0, y, 0.0, GOLD, M=M)
    for sx in (-1, 1):
        box(P.metal, 0.03, H, 0.06, sx * (W / 2 + 0.005), 0, 0.0, GOLD, M=M)
    sunbridge_mark(P.wood, W * 0.62, M @ T(0, H * 0.6, 0.032))
    box(P.cloth, W * 0.7, H * 0.14, 0.008, 0, H * 0.12, 0.032, LINEN, M=M)
    return M @ T(0, H * 0.19, 0.037)


def k_sunbridge_board():
    P = Piece('sunbridgeBoard')
    W, H = 1.3, 0.9
    for sx in (-1, 1):
        box(P.wood, 0.08, 1.9, 0.08, sx * (W / 2 - 0.08), 0, 0, OAK_D, bev=0.01)
        box(P.stone, 0.16, 0.1, 0.16, sx * (W / 2 - 0.08), 0, 0, ZSTONE_D)
    board(P, W, H, T(0, 0.95, 0.05))
    P.spot('words', (0, 0.95 + H * 0.19, 0.087), w=round(W * 0.7, 3))
    P.col(0, 0, 0.03, W, 1.9, 0.14)
    return P


def k_sunbridge_board_wall():
    """The same board, on a wall: the origin on the wall's face at the board's foot (its back on z 0, its face +z)."""
    P = Piece('sunbridgeBoardWall')
    W, H = 1.1, 0.75
    board(P, W, H, T(0, 0, 0.025))
    for sx in (-1, 1):
        box(P.metal, 0.06, 0.06, 0.02, sx * (W / 2 - 0.1), H - 0.12, 0.06, BRASS)
    P.spot('words', (0, H * 0.19, 0.062), w=round(W * 0.7, 3))
    P.col(0, 0, 0.03, W, H, 0.06)
    return P


def stencil(slot, M, s=0.26, col=PAINT):
    """The Project's stencil (our own): a ring broken at the top and a flame rising out of it, with a bar under; flat
    quads facing +z, as sprayed through a stencil (its gaps are the stencil's bridges)."""
    v, f = [], []
    for k in range(10):
        a0, a1 = PI * 0.62 + 2 * PI * k / 12, PI * 0.62 + 2 * PI * (k + 0.8) / 12
        o = len(v)
        v += [(s * 0.42 * math.cos(a0), s * 0.42 * math.sin(a0), 0), (s * 0.5 * math.cos(a0), s * 0.5 * math.sin(a0), 0),
              (s * 0.5 * math.cos(a1), s * 0.5 * math.sin(a1), 0), (s * 0.42 * math.cos(a1), s * 0.42 * math.sin(a1), 0)]
        f.append([o, o + 1, o + 2, o + 3])
    o = len(v)
    v += [(0, s * 0.62, 0), (-s * 0.16, s * 0.05, 0), (-s * 0.05, -s * 0.22, 0), (s * 0.06, -s * 0.22, 0), (s * 0.17, s * 0.06, 0)]
    f.append([o, o + 1, o + 2, o + 3, o + 4])
    o = len(v)
    v += [(-s * 0.3, -s * 0.66, 0), (s * 0.3, -s * 0.66, 0), (s * 0.3, -s * 0.58, 0), (-s * 0.3, -s * 0.58, 0)]
    f.append([o, o + 1, o + 2, o + 3])
    slot.add(v, f, col, M)


def k_crate_stack():
    """Crates for the link between the planets: two below, one on top, each with the Project's stencil on its front."""
    P = Piece('crateStack')
    crate(P, 0.7, 0.6, 0.6, -0.37, 0, 0, 0.04, PINE)
    crate(P, 0.62, 0.56, 0.56, 0.34, 0, 0.04, -0.1, shade(PINE, 0.92))
    crate(P, 0.56, 0.48, 0.5, -0.26, 0.6, 0.0, 0.22, PINE)
    stencil(P.wood, T(-0.37, 0.3, 0.0, ry=0.04) @ T(0, 0, 0.308))
    stencil(P.wood, T(0.34, 0.28, 0.04, ry=-0.1) @ T(0, 0, 0.288), s=0.24)
    stencil(P.wood, T(-0.26, 0.84, 0.0, ry=0.22) @ T(0, 0, 0.258), s=0.22, col=COPPER_D)
    P.col(-0.37, 0, 0, 0.72, 1.08, 0.62)
    P.col(0.34, 0, 0.04, 0.64, 0.56, 0.58, -0.1)
    return P


# ================================================================ the water project
def k_heat_column():
    """The island's heat column (the Project's): a round iron column on a stone plinth, copper bands, a tall window where
    the heat glows orange, a vented cap; a pipe stub out at its foot. Under 800."""
    P = Piece('heatColumn')
    lathe(P.stone, [(0.62, 0.0), (0.62, 0.24), (0.56, 0.3), (0.0, 0.3)], 12, DARK, cap_top=True)
    prof = [(0.42, 0.3), (0.44, 0.42), (0.4, 0.5), (0.38, 2.6), (0.42, 2.7), (0.46, 2.82)]
    lathe(P.metal, prof, 12, IRON, colfun=lambda j, k: COPPER if j in (0, 4) else (IRON if j != 2 else IRON))
    for y in (1.0, 1.7):
        lathe(P.metal, [(0.385, y - 0.04), (0.41, y - 0.02), (0.41, y + 0.02), (0.385, y + 0.04)], 12, COPPER)
    for k_ in range(3):   # the window: three tall glowing panes round the front, in copper frames
        a = (k_ - 1) * 0.5
        M = T(math.sin(a) * 0.4, 0, math.cos(a) * 0.4, ry=a)   # (in front of the 12-sided column's corners, r 0.395 here)
        box(P.stone, 0.14, 0.9, 0.012, 0, 1.05 + 0.02, 0.004, '#ffc060', M=M)
        box(P.metal, 0.18, 0.04, 0.03, 0, 1.03, 0.0, COPPER_D, M=M)
        box(P.metal, 0.18, 0.04, 0.03, 0, 1.95, 0.0, COPPER_D, M=M)
    lathe(P.metal, [(0.46, 2.82), (0.5, 2.86), (0.48, 2.92), (0.3, 3.05), (0.16, 3.1), (0.16, 3.3), (0.22, 3.34), (0.0, 3.36)], 12, IRON_D,
          colfun=lambda j, k: COPPER if j in (0, 5) else IRON_D)
    for k_ in range(6):   # vents round the cap's neck
        a = 2 * PI * k_ / 6
        box(P.metal, 0.06, 0.1, 0.02, 0, 3.15, 0.0, '#1e1e22', M=T(math.sin(a) * 0.162, 0, math.cos(a) * 0.162, ry=a))
    sweep(P.metal, [(0.3, 0.55, -0.1), (0.62, 0.55, -0.1), (0.9, 0.55, -0.1)], 0.09, 8, COPPER)
    lathe(P.metal, [(0.09, -0.03), (0.13, -0.02), (0.13, 0.03), (0.09, 0.03)], 8, COPPER_D, M=T(0.9, 0.55, -0.1, rz=-PI / 2))
    P.spot('glow', (0, 1.5, 0.4), light='#ff9a3a')
    P.spot('steam', (0, 3.36, 0))
    P.spot('pipeOut', (0.93, 0.55, -0.1), dir=[1, 0, 0])
    P.col(0, 0, 0, 1.24, 0.3, 1.24)
    P.col(0, 0.3, 0, 0.9, 3.0, 0.9)
    return P


DARK = '#6a6a72'
PR = 0.08   # the pipes' radius


def flange(P, at, ax, col=COPPER_D, bolts=True):
    """A pipe's flange at `at`, its axis 'x' or 'z' (or 'y'): a collar, four bolt heads on its face."""
    rot = {'x': dict(rz=-PI / 2), 'z': dict(rx=PI / 2), 'y': {}}[ax]
    M = T(*at, **rot)
    lathe(P.metal, [(PR + 0.004, -0.025), (PR + 0.04, -0.02), (PR + 0.04, 0.02), (PR + 0.004, 0.025)], 10, col, M=M)
    if bolts:
        for k in range(4):
            a = PI / 4 + PI / 2 * k
            box(P.metal, 0.022, 0.06, 0.022, math.cos(a) * (PR + 0.026), -0.03, math.sin(a) * (PR + 0.026), IRON, M=M)


def pipe_band(j, k):
    return COPPER if (j % 2 == 0) else shade(COPPER, 0.94)


def k_pipe_straight():
    """A copper pipe, 1 m along x, flanged at both ends. The origin on its axis at its middle (y 0 is the axis: the cloud
    lifts it onto its saddles or a wall); its ends' spots."""
    P = Piece('pipeStraight')
    sweep(P.metal, [(-0.5, 0, 0), (0.0, 0, 0), (0.5, 0, 0)], PR, 10, COPPER, colfun=pipe_band)
    for x in (-0.48, 0.48):
        flange(P, (x, 0, 0), 'x')
    P.spot('endA', (-0.5, 0, 0), dir=[-1, 0, 0])
    P.spot('endB', (0.5, 0, 0), dir=[1, 0, 0])
    P.col(0, -PR - 0.04, 0, 1.0, 2 * PR + 0.08, 2 * PR + 0.08)
    return P


def k_pipe_elbow():
    """A copper elbow: in along +x at endA, out along +z at endB (a quarter turn of radius 0.5)."""
    P = Piece('pipeElbow')
    path = [(-0.5 + 0.5 * math.sin(t), 0, 0.5 - 0.5 * math.cos(t)) for t in [PI / 2 * k / 8 for k in range(9)]]
    sweep(P.metal, path, PR, 10, COPPER, colfun=pipe_band)
    flange(P, (-0.48, 0, 0), 'x')
    flange(P, (0.0, 0, 0.48), 'z')
    P.spot('endA', (-0.5, 0, 0), dir=[-1, 0, 0])
    P.spot('endB', (0.0, 0, 0.5), dir=[0, 0, 1])
    P.col(-0.25, -PR - 0.04, 0.0, 0.5, 2 * PR + 0.08, 2 * PR + 0.08)
    P.col(0.0, -PR - 0.04, 0.25, 2 * PR + 0.08, 2 * PR + 0.08, 0.5)
    return P


def k_pipe_tee():
    """A copper tee: 1 m along x, a branch 0.5 m out along +z from its middle, a collar where they meet."""
    P = Piece('pipeTee')
    sweep(P.metal, [(-0.5, 0, 0), (0.0, 0, 0), (0.5, 0, 0)], PR, 10, COPPER, colfun=pipe_band)
    sweep(P.metal, [(0, 0, 0.04), (0, 0, 0.5)], PR, 10, COPPER, caps=False)
    lathe(P.metal, [(PR + 0.003, -0.11), (PR + 0.02, -0.1), (PR + 0.02, 0.1), (PR + 0.003, 0.11)], 10, COPPER_D, M=T(0, 0, 0, rz=-PI / 2))
    for x in (-0.48, 0.48):
        flange(P, (x, 0, 0), 'x')
    flange(P, (0, 0, 0.48), 'z')
    P.spot('endA', (-0.5, 0, 0), dir=[-1, 0, 0])
    P.spot('endB', (0.5, 0, 0), dir=[1, 0, 0])
    P.spot('endC', (0, 0, 0.5), dir=[0, 0, 1])
    P.col(0, -PR - 0.04, 0, 1.0, 2 * PR + 0.08, 2 * PR + 0.08)
    P.col(0, -PR - 0.04, 0.3, 2 * PR + 0.08, 2 * PR + 0.08, 0.4)
    return P


def k_joint(broken):
    """Chapter 17's three break points: a flanged joint between two lengths of copper pipe (1.2 m along x, the axis at y 0,
    as the pipe pieces), in two states with one frame, so the cloud swaps one for the other.
      broken  the flanges pulled apart (a hand's gap), the left length sagging and its end torn ragged, one flange cracked
              (a wedge out of it), scorched round the break, two bolts gone; spots `leak` (in the gap) and `steam`
      mended  the flanges together under a wide clamp band with four new bolts, a wrap of tape either side, the copper
              bright where it was cleaned; the same spots, for a last wisp if the cloud wants one"""
    P = Piece('jointBroken' if broken else 'jointMended')
    if broken:
        sag = T(0, -0.03, 0, rz=-0.05)   # (the left length dropped 2.5 cm at the break, about its far end)
        sweep(P.metal, [(-0.6, 0.0, 0), (-0.3, -0.004, 0), (-0.07, -0.01, 0)], PR, 10, COPPER, M=sag,
              colfun=lambda j, k: SCORCH if j == 1 and k % 3 == 0 else (shade(COPPER, 0.8) if j == 1 else COPPER))
        # the torn end: a ragged lip (every other point pulled in or out)
        rag = [(PR * (1.0 + (0.18 if k % 2 else -0.12)), k) for k in range(10)]
        v, f = [], []
        for (r, k) in rag:
            a = 2 * PI * k / 10
            v += [(-0.07, math.cos(a) * PR - 0.01, math.sin(a) * PR), (-0.035 - (0.02 if k % 3 == 0 else 0.0), math.cos(a) * r - 0.01, math.sin(a) * r)]
        for k in range(10):
            a, b = 2 * k, 2 * ((k + 1) % 10)
            f.append([a, b, b + 1, a + 1])
        P.metal.add(v, f + [q[::-1] for q in f], SCORCH, sag)   # (both sides: the lip is seen inside and out)
        lathe(P.metal, [(PR + 0.004, -0.025), (PR + 0.04, -0.02), (PR + 0.04, 0.02), (PR + 0.004, 0.025)], 10, SCORCH, M=sag @ T(-0.1, -0.01, 0, rz=-PI / 2))
        sweep(P.metal, [(0.07, 0, 0), (0.35, 0, 0), (0.6, 0, 0)], PR, 10, COPPER, colfun=lambda j, k: shade(COPPER, 0.8) if j == 0 else COPPER)
        # the right flange, cracked: a wedge missing from its ring (8 of 10 sides), two bolt heads left
        prof = [(PR + 0.004, -0.025), (PR + 0.04, -0.02), (PR + 0.04, 0.02), (PR + 0.004, 0.025)]
        M = T(0.08, 0, 0, rz=-PI / 2)
        v, f = [], []
        for (r, y) in prof:
            for k in range(9):
                a = 2 * PI * k / 10 + 0.3
                v.append((r * math.sin(a), y, r * math.cos(a)))
        for j in range(3):
            for k in range(8):
                a_, b_ = j * 9 + k, j * 9 + k + 1
                f.append([a_, b_, b_ + 9, a_ + 9])
        for j in (0, 8):   # the crack's two faces (both windings: a thin wedge seen from either side)
            f += [[j, j + 9, j + 18, j + 27], [j + 27, j + 18, j + 9, j]]
        P.metal.add(v, f, SCORCH, M)
        for k in (0, 2):
            a = PI / 4 + PI / 2 * k
            box(P.metal, 0.022, 0.06, 0.022, math.cos(a) * (PR + 0.026), -0.03, math.sin(a) * (PR + 0.026), IRON, M=M)
        P.spot('leak', (0.0, 0.0, 0.0), dir=[0, 0.4, 1])
        P.spot('steam', (0.0, 0.12, 0.05))
    else:
        sweep(P.metal, [(-0.6, 0, 0), (-0.3, 0, 0), (0.6, 0, 0)], PR, 10, COPPER,
              colfun=lambda j, k: COPPER_L if j == 1 else COPPER)
        flange(P, (-0.03, 0, 0), 'x', bolts=False)
        flange(P, (0.03, 0, 0), 'x', bolts=False)
        # the clamp: a wide band over both flanges, its two lugs bolted on top
        lathe(P.metal, [(PR + 0.046, -0.1), (PR + 0.056, -0.09), (PR + 0.056, 0.09), (PR + 0.046, 0.1)], 10, IRON, M=T(0, 0, 0, rz=-PI / 2))
        for sx in (-1, 1):
            box(P.metal, 0.06, 0.05, 0.03, sx * 0.05, PR + 0.05, 0.0, IRON_D)
            box(P.metal, 0.03, 0.04, 0.03, sx * 0.05, PR + 0.1, 0.0, BRASS)
            sweep(P.cloth, [(sx * 0.13, 0, 0), (sx * 0.24, 0, 0)], PR + 0.012, 10, LINEN, caps=False,
                  colfun=lambda j, k: LINEN if k % 2 else shade(LINEN, 0.88))
        P.spot('leak', (0.0, 0.0, 0.0), dir=[0, 0.4, 1])
        P.spot('steam', (0.0, 0.12, 0.05))
    P.col(0, -PR - 0.05, 0, 1.2, 2 * PR + 0.1, 2 * PR + 0.1)
    return P


def k_water_counter():
    """The water office's counter: dark panelled wood, a worn top, and on it the big ledger open (two broad pages bowed up
    from the spine, ruled, a ribbon), an inkwell and a brass bell. The clerk's side -z, the public's +z."""
    P = Piece('waterCounter')
    W, H, D = 2.4, 1.05, 0.62
    box(P.wood, W, H - 0.05, D - 0.06, 0, 0, -0.02, OAK_D)
    for k in range(4):   # raised panels on the public's side
        box(P.wood, W / 4 - 0.1, H - 0.32, 0.02, -W / 2 + W / 8 + k * W / 4, 0.14, D / 2 - 0.04, OAK)
    box(P.wood, W + 0.06, 0.06, D + 0.04, 0, H - 0.06, 0, OAK_L, bev=0.015)
    box(P.wood, W, 0.1, D - 0.04, 0, 0, -0.02, shade(OAK_D, 0.8))
    # the ledger: its cover, then two pages bowed from the spine (the left a little thicker: the year so far)
    L = T(-0.2, H, 0.02, ry=0.1)
    box(P.cloth, 0.84, 0.03, 0.58, 0, 0, 0, '#5a2a2a', M=L)
    for sx, th in ((-1, 0.05), (1, 0.035)):
        hy = lambda u, th=th: 0.03 + th * (1 - (1 - u) ** 3) + 0.012 * math.sin(PI * u)
        grid(P.cloth, 4, 2, lambda u, v, sx=sx, hy=hy: (sx * (0.01 + u * 0.39), hy(u), -0.26 + v * 0.52), PAPER, M=L, flip=sx > 0)
        for r in range(4):   # ruled lines across the page, on its bowed face (the grid's own columns, 3 mm over it)
            z = -0.18 + r * 0.11
            for u0, u1 in ((0.25, 0.5), (0.5, 0.75), (0.75, 1.0)):
                q = [(sx * (0.01 + u0 * 0.39), hy(u0) + 0.003, z), (sx * (0.01 + u1 * 0.39), hy(u1) + 0.003, z),
                     (sx * (0.01 + u1 * 0.39), hy(u1) + 0.003, z + 0.008), (sx * (0.01 + u0 * 0.39), hy(u0) + 0.003, z + 0.008)]
                P.cloth.add(q, [[0, 3, 2, 1] if sx > 0 else [0, 1, 2, 3]], '#7a7a8a', L)
    box(P.cloth, 0.02, 0.006, 0.3, 0.0, 0.07, 0.3, ROSE, M=L)   # the ribbon, out over the foot
    lathe(P.stone, [(0.0, 0.0), (0.04, 0.0), (0.045, 0.04), (0.02, 0.06), (0.025, 0.075), (0.0, 0.075)], 6, '#2a2a34', M=T(0.5, H, -0.12))
    sweep(P.cloth, [(0.5, H + 0.07, -0.12), (0.53, H + 0.2, -0.16)], 0.006, 3, LINEN)   # a pen in it
    lathe(P.metal, [(0.0, 0.0), (0.06, 0.0), (0.055, 0.03), (0.03, 0.06), (0.012, 0.075), (0.0, 0.08)], 8, BRASS, M=T(0.95, H, 0.12))
    pg = L @ Vector((0.2, 0.03 + 0.035 + 0.01, 0.0))   # (the right-hand page's middle: the one being written)
    P.spot('ledgerPage', tuple(pg), ry=0.1)
    P.spot('clerk', (0, 0, -0.75), ry=0.0)
    P.spot('bell', (0.95, H + 0.08, 0.12))
    P.col(0, 0, 0, W + 0.06, H, D + 0.04)
    return P


def k_tap(hot):
    """A public tap at the water project: an iron standpipe on a stone drain, a copper spout and a wheel handle, in two
    states with one frame.
      dry  the wheel square on, the drain dry, a dark stain where water used to fall
      hot  the wheel turned a quarter, the drain filled, a stream falling from the spout; spots `steam` and `water`"""
    P = Piece('tapHot' if hot else 'tapDry')
    lathe(P.stone, [(0.34, 0.0), (0.34, 0.16), (0.3, 0.18), (0.26, 0.08), (0.0, 0.08)], 10, DARK,
          colfun=lambda j, k: shade(DARK, 0.9) if j == 3 else DARK, M=T(0, 0, 0.3))
    if hot:
        disc(P.stone, 0.27, 10, WATER, M=T(0, 0.14, 0.3, rx=-PI / 2))
        sweep(P.stone, [(0, 0.84, 0.3), (0, 0.5, 0.3), (0, 0.15, 0.3)], 0.018, 5, shade(WATER, 1.15), caps=False)
    else:
        disc(P.stone, 0.24, 10, '#4a4a52', M=T(0, 0.085, 0.3, rx=-PI / 2))
    lathe(P.metal, [(0.1, 0.0), (0.09, 0.06), (0.06, 0.1), (0.055, 1.05), (0.07, 1.1), (0.0, 1.12)], 8, IRON, cap_top=True)
    sweep(P.metal, catmull([(0, 0.95, 0.02), (0, 0.98, 0.16), (0, 0.94, 0.28), (0, 0.86, 0.3)], 2), 0.03, 8, COPPER)
    lathe(P.metal, [(0.036, 0.0), (0.04, 0.03), (0.0, 0.03)], 8, COPPER_D, M=T(0, 0.86, 0.3, rx=PI))
    a = PI / 2 if hot else 0.0   # (the wheel a quarter turn open: its knob from over the spout round to the side)
    torus(P.metal, 0.07, 0.012, 10, 4, ROSE_D if not hot else ROSE, M=T(0, 1.18, 0, rx=PI / 2, rz=a))
    for k in range(2):
        box(P.metal, 0.14, 0.012, 0.012, 0, 1.174, 0, IRON_D, M=T(0, 0, 0, ry=a + PI / 2 * k))
    cyl(P.metal, 0.012, 0.012, 0.07, 0, 1.11, 0, n=6, col=IRON_D)
    cyl(P.metal, 0.014, 0.012, 0.05, math.sin(a) * 0.07, 1.18, math.cos(a) * 0.07, n=6, col=BRASS)   # the knob to turn it by
    if hot:
        P.spot('steam', (0, 0.82, 0.3))
        P.spot('water', (0, 0.14, 0.3), r=0.27)
    else:
        P.spot('steam', (0, 0.82, 0.3))
    P.spot('handle', (0, 1.18, 0))
    P.col(0, 0, 0.3, 0.68, 0.18, 0.68)
    P.col(0, 0, 0, 0.2, 1.2, 0.2)
    return P


# ================================================================ the warm lanterns
def lantern_head(P, M):
    """A lantern's head: a hexagonal case of warm orange glass in iron frames, a pointed iron roof with a ring, a drip pan."""
    lathe(P.metal, [(0.0, 0.0), (0.12, 0.0), (0.13, 0.04), (0.1, 0.06)], 6, IRON_D, M=M, cap_bot=True)
    lathe(P.stone, [(0.1, 0.06), (0.14, 0.16), (0.14, 0.36), (0.12, 0.4)], 6, GLASS_WARM, M=M)
    for k in range(6):
        a = 2 * PI * k / 6
        box(P.metal, 0.016, 0.34, 0.016, math.sin(a) * 0.142, 0.06, math.cos(a) * 0.142, IRON, M=M)
    lathe(P.metal, [(0.12, 0.4), (0.2, 0.42), (0.17, 0.46), (0.06, 0.58), (0.02, 0.62), (0.0, 0.63)], 6, IRON, M=M)
    torus(P.metal, 0.04, 0.008, 8, 3, IRON_D, M=M @ T(0, 0.67, 0))


def k_street_lantern():
    P = Piece('streetLantern')
    lathe(P.metal, [(0.16, 0.0), (0.16, 0.1), (0.1, 0.16), (0.07, 0.3), (0.055, 0.34), (0.045, 2.5), (0.07, 2.54), (0.0, 2.56)], 8, IRON,
          colfun=lambda j, k: IRON_D if j in (0, 5) else IRON)
    lathe(P.metal, [(0.05, 1.2), (0.06, 1.24), (0.05, 1.28)], 8, COPPER)
    lantern_head(P, T(0, 2.56, 0))
    for sx in (-1, 1):   # two scrolls under the head
        sweep(P.metal, catmull([(0, 2.3, 0), (sx * 0.12, 2.42, 0), (sx * 0.16, 2.56, 0), (sx * 0.1, 2.6, 0)], 2), 0.012, 4, IRON, caps=False)
    P.spot('lampFlame', (0, 2.56 + 0.24, 0), light='#ffa040')
    P.col(0, 0, 0, 0.32, 0.34, 0.32)
    P.col(0, 0.34, 0, 0.12, 2.6, 0.12)
    return P


def k_wall_lantern():
    """A wall lantern: an iron plate on the wall (the origin on the wall's face at the plate's foot, its back on z 0), an
    arm out 0.36 m, the lantern hanging under it."""
    P = Piece('wallLantern')
    box(P.metal, 0.16, 0.3, 0.02, 0, 0, 0.01, IRON_D, bev=0.005)
    sweep(P.metal, catmull([(0, 0.22, 0.02), (0, 0.26, 0.18), (0, 0.24, 0.36)], 2), 0.016, 5, IRON)
    sweep(P.metal, catmull([(0, 0.04, 0.02), (0, 0.12, 0.14), (0, 0.24, 0.3)], 2), 0.01, 4, IRON, caps=False)
    sweep(P.metal, [(0, 0.24, 0.36), (0, 0.12, 0.36)], 0.006, 3, IRON_D, caps=False)
    lantern_head(P, T(0, -0.6, 0.36))
    P.spot('lampFlame', (0, -0.6 + 0.24, 0.36), light='#ffa040')
    P.col(0, -0.62, 0.2, 0.3, 0.92, 0.42)
    return P


PIECES = [
    ('embassy', [k_flagpole, k_flag, k_fountain, k_gate_sign, k_council_table, k_council_chair, k_bench, k_lectern, k_sunbridge_stand]),
    ('link', [k_sunbridge_board, k_sunbridge_board_wall, k_crate_stack]),
    ('water', [k_heat_column, k_pipe_straight, k_pipe_elbow, k_pipe_tee, lambda: k_joint(True), lambda: k_joint(False), k_water_counter,
               lambda: k_tap(False), lambda: k_tap(True)]),
    ('lanterns', [k_street_lantern, k_wall_lantern]),
]
LIMIT = {'heatColumn': 800}

if __name__ == '__main__':
    run(PIECES, LIMIT, OUT, BLEND, order='ORDER-126', tag='kit126')
