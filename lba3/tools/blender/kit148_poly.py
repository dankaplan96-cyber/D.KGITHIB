# ORDER-148 (10.12; docs/lba-maturity/KIT-148.md): chapter 17's first pieces, the bridge from chapter 16 (CH17-30-PLAN.he.md,
# "the island goes dark"): a red distress flare from the main island, an envoy's two-seal letter, the heat pipe to the island
# that was never joined, and what a cold dark island needs. ORDER-122's kit rules (the four shared materials, vertex colours
# with the soft AO, box colliders and named spots, under 600 triangles a piece); a moving part is its own piece named
# `<piece>.<part>` with its pivot at its origin, as in kit147. Nothing is placed here.
#   flare    flareLauncher (a `muzzle` spot), flareCartridge (spent)
#   letter   letterFolded (two wax seals), letterOpen (a blank `text` face), letterCase (leather)
#   pipe     the heat pipe at chapter 1's size (townlife.js: the project's copper heat pipe along the lane, radius 0.11):
#            heatPipe0..2 (straight, 2 m, three variants), heatPipeElbow, heatPipeTee, heatPipeCap, heatPipeCoupling,
#            heatPipeValve + .wheel (turns on its stem), heatPipeBroken (the old iron pipe's rusted, torn end)
#   cold     portableHeater, coalScuttle, stormLantern
#   blender -b --factory-startup -P tools/blender/kit148_poly.py -- assets/poly/kit148.json [art/blender/kit148/kit148.blend]
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit122_poly import (BLEND, BRASS, COPPER, I4, IRON, IRON_D, LINEN, OUT, PAPER, PI, ROPE, Piece, T, box, cyl, disc, lathe, run, shade, sweep, torus)  # noqa: E402
from kit146_poly import (GLASS, WOOD, WOOD_D, WOOD_L, block, poly)  # noqa: E402
from mathutils import Vector  # noqa: E402


def prism(slot, pts, t, col, M=I4, side=None):
    """A flat convex shape in the xy plane, t thick about z 0: two faces and its sides (as in kit147)."""
    n = len(pts)
    cx, cy = sum(p[0] for p in pts) / n, sum(p[1] for p in pts) / n
    F = [(x, y, t / 2) for x, y in pts]
    B = [(x, y, -t / 2) for x, y in pts]
    ins = (cx, cy, 0)
    poly(slot, F, col, ins, M)
    poly(slot, B, col, ins, M)
    for k in range(n):
        poly(slot, [F[k], F[(k + 1) % n], B[(k + 1) % n], B[k]], side or shade(col, 0.8), ins, M)


def part(P, name, p, axis, **kw):
    """The fixed piece's spot for a moving part (kit147's rule): where its origin goes, the axis it moves about."""
    P.spot(name, p, axis=axis, piece='%s.%s' % (P.name, name), **kw)


def pivot(P, axis, **kw):
    P.spot('pivot', (0, 0, 0), axis=axis, **kw)
from lbapoly import catmull  # noqa: E402

PR = 0.11                                                   # the heat pipe's radius (chapter 1: townlife.js, cyl(0.11, ...))
COPPER_D, COPPER_L = '#8a5226', '#d8945a'
VERDI = '#6a9a88'
PROJECT_BLUE = '#3a5a8a'                                    # the project's blue (its valve boxes, townlife.js / sewers.js)
RUST, RUST_D, RUST_L = '#6e4232', '#43281e', '#93583a'          # old iron, rusted brown (not the copper's orange)
FLARE_RED, FLARE_RED_D = '#c83a2a', '#8a2418'
WAX = [('#b02a2a', '#7a1a1a'), ('#2a6a4a', '#1a4a32')]     # the two seals: the island's red and the council's green
LEATHER, LEATHER_D, LEATHER_L = '#7a4a2a', '#5a3420', '#9a6a40'
COAL, COAL_L = '#2a2a2e', '#4a4a52'
EMBER = '#ff9a40'

# ================================================================ the flare
def k_flare_launcher():
    """A distress flare's launcher: a short brass tube on a squat iron stand, raised 70 degrees toward +z, a firing lever
    and its lanyard; the `muzzle` spot at the tube's mouth with its direction (the cloud's red flare leaves from it)."""
    P = Piece('flareLauncher')
    for k in range(3):
        a = 2 * PI * k / 3
        sweep(P.metal, [(0.26 * math.sin(a), 0.0, 0.26 * math.cos(a)), (0.0, 0.32, 0.0)], 0.018, 4, IRON_D)
        cyl(P.metal, 0.04, 0.04, 0.02, 0.26 * math.sin(a), 0, 0.26 * math.cos(a), n=6, col=IRON_D)
    lathe(P.metal, [(0.05, 0.3), (0.06, 0.34), (0.05, 0.38)], 6, IRON)
    el = 70 * PI / 180
    M = T(0, 0.38, 0, rx=PI / 2 - el)   # the tube's frame: +y along its bore, tipped toward +z
    lathe(P.metal, [(0.0, -0.12), (0.055, -0.12), (0.06, -0.1), (0.05, -0.08), (0.045, 0.32), (0.055, 0.34), (0.055, 0.38), (0.04, 0.38), (0.04, 0.2)], 10, BRASS, M=M,
          colfun=lambda j, k: shade(BRASS, 0.8) if j in (0, 1, 7) else (shade(BRASS, 1.12) if j in (4, 5) else BRASS))
    for y in (0.06, 0.2):
        lathe(P.metal, [(0.047, y), (0.052, y + 0.01), (0.052, y + 0.03), (0.047, y + 0.04)], 10, IRON, M=M)
    box(P.metal, 0.02, 0.14, 0.03, 0.07, -0.1, 0, IRON, M=M @ T(rz=0.4))   # the lever
    sweep(P.cloth, catmull([(0.11, 0.42, 0.0), (0.2, 0.3, 0.05), (0.24, 0.1, 0.1), (0.2, 0.0, 0.18)], 2), 0.006, 3, ROPE, caps=False)
    mouth = M @ Vector((0, 0.38, 0))
    d = (0.0, math.sin(el), math.cos(el))
    P.spot('muzzle', tuple(mouth), dir=[round(v, 4) for v in d])
    P.spot('lanyard', (0.2, 0.0, 0.18))
    P.col(0, 0, 0, 0.56, 0.4, 0.56)
    P.col(0, 0.34, 0.08, 0.14, 0.42, 0.24)
    return P


def k_flare_cartridge():
    """A spent flare cartridge lying on its side (along x): a brass head, a red card tube, its far end burnt open and black."""
    P = Piece('flareCartridge')
    M = T(0, 0.036, 0, rz=-PI / 2)
    lathe(P.metal, [(0.0, -0.11), (0.038, -0.11), (0.038, -0.1), (0.034, -0.095), (0.034, -0.08)], 10, BRASS, M=M, colfun=lambda j, k: shade(BRASS, 0.85) if j == 0 else BRASS)
    lathe(P.cloth, [(0.033, -0.08), (0.033, 0.06), (0.033, 0.09), (0.03, 0.11), (0.024, 0.1), (0.024, 0.0)], 10, FLARE_RED, M=M,
          colfun=lambda j, k: FLARE_RED if j == 0 else ('#2a2220' if j in (2, 3) else '#4a3a30' if j == 1 else '#1a1614'),
          rfun=lambda a, r, y: r * (1 + (0.12 * math.sin(5 * a) if y > 0.085 else 0)))
    P.col(0, 0, 0, 0.22, 0.07, 0.07)
    return P


# ================================================================ the envoy's letter
def seal(slot, x, y, z, r, cols, M=I4, rng=None):
    """A wax seal: an uneven blob (a flat disc with a lumpy edge) and its pressed mark (a small ring and a centre)."""
    c, d = cols
    lathe(slot, [(0.0, 0.0), (r, 0.0), (r * 0.92, 0.006), (r * 0.6, 0.009), (0.0, 0.009)], 10, c, M=M @ T(x, y, z),
          colfun=lambda j, k: d if j == 0 else c, rfun=lambda a, rr, yy: rr * (1 + 0.12 * math.sin(3 * a + 1) + 0.08 * math.sin(7 * a)))
    torus(slot, r * 0.45, r * 0.08, 10, 3, d, M=M @ T(x, y + 0.009, z, rx=PI / 2))
    disc(slot, r * 0.18, 6, d, M=M @ T(x, y + 0.0095, z, rx=-PI / 2))


def k_letter_folded():
    """The envoy's letter, folded and sealed: a packet of thick paper (its triangular flap over the front), two wax seals
    side by side on the flap's point (the island's red and the council's green), a thread round it. Lying flat."""
    P = Piece('letterFolded')
    W, D, H = 0.22, 0.15, 0.012
    block(P.cloth, -W / 2, W / 2, 0.0, H, -D / 2, D / 2, PAPER, ch=0.002, top=shade(PAPER, 0.97), bottom=True)
    poly(P.cloth, [(-W / 2, H + 0.0015, -D / 2), (W / 2, H + 0.0015, -D / 2), (0.0, H + 0.0015, D * 0.18)], shade(PAPER, 1.02), (0, 0, 0))   # the flap
    for sx in (-1, 1):
        poly(P.cloth, [(sx * W / 2, H + 0.001, -D / 2), (sx * W / 2, H + 0.001, D / 2), (0.0, H + 0.001, D * 0.18)], shade(PAPER, 0.93), (0, 0, 0))
    for i, x in enumerate((-0.022, 0.022)):
        seal(P.cloth, x, H + 0.002, D * 0.14, 0.02, WAX[i])
    sweep(P.cloth, [(-W / 2 - 0.002, H + 0.0025, -0.03), (W / 2 + 0.002, H + 0.0025, -0.03)], 0.0018, 3, LINEN, caps=False)
    P.spot('seal0', (-0.022, H + 0.011, D * 0.14))
    P.spot('seal1', (0.022, H + 0.011, D * 0.14))
    P.col(0, 0, 0, W, 0.025, D)
    return P


def k_letter_open():
    """The same letter open: one sheet in three panels along its folds (the outer two lifted a little), lying flat; the
    broken seals' halves on the top edge; the middle panel's `text` face blank (the cloud writes the letter on it)."""
    P = Piece('letterOpen')
    W, Dp = 0.22, 0.1
    zs = [-1.5 * Dp, -0.5 * Dp, 0.5 * Dp, 1.5 * Dp]
    lift = [0.018, 0.0, 0.0, 0.014]
    for i in range(3):
        z0, z1, y0, y1 = zs[i], zs[i + 1], lift[i], lift[i + 1]
        col = PAPER if i == 1 else shade(PAPER, 0.96 if i == 0 else 0.98)
        poly(P.cloth, [(-W / 2, y0 + 0.002, z0), (W / 2, y0 + 0.002, z0), (W / 2, y1 + 0.002, z1), (-W / 2, y1 + 0.002, z1)], col, (0, -1, 0))
        poly(P.cloth, [(-W / 2, y0 + 0.0005, z0), (W / 2, y0 + 0.0005, z0), (W / 2, y1 + 0.0005, z1), (-W / 2, y1 + 0.0005, z1)], shade(PAPER, 0.85), (0, 1, 0))
    for i, x in enumerate((-0.03, 0.03)):   # the broken seals: two half-blobs each side of the top edge
        for dz in (-0.006, 0.006):
            lathe(P.cloth, [(0.0, 0.0), (0.016, 0.0), (0.012, 0.007), (0.0, 0.007)], 6, WAX[i][0],
                  M=T(x + (0.004 if dz > 0 else -0.004), lift[0] + 0.003, zs[0] + 0.012 + dz, s=(1, 1, 0.55)), colfun=lambda j, k, i=i: WAX[i][1] if j == 0 else WAX[i][0])
    P.spot('text', (0.0, 0.0025, 0.0), up=True, w=round(W - 0.03, 3), h=round(Dp - 0.012, 3))
    P.col(0, 0, 0, W, 0.02, 3 * Dp)
    return P


def k_letter_case():
    """The envoy's letter case: a flat leather case with a flap, a strap with a brass buckle over it, stitched edges, a
    carrying loop; standing on its edge (the origin at its foot, its face +z)."""
    P = Piece('letterCase')
    W, H, D = 0.32, 0.24, 0.05
    block(P.cloth, -W / 2, W / 2, 0.0, H, -D / 2, D / 2, LEATHER, ch=0.01, top=LEATHER_D, sides=LEATHER)
    poly(P.cloth, [(-W / 2 + 0.005, H + 0.001, D / 2 + 0.004), (W / 2 - 0.005, H + 0.001, D / 2 + 0.004), (W / 2 - 0.02, H * 0.45, D / 2 + 0.006), (0.0, H * 0.36, D / 2 + 0.007), (-W / 2 + 0.02, H * 0.45, D / 2 + 0.006)], LEATHER_L, (0, H / 2, 0))   # the flap
    box(P.cloth, 0.04, H * 0.66, 0.006, 0.0, 0.0, D / 2 + 0.008, LEATHER_D)   # the strap
    torus(P.metal, 0.018, 0.004, 8, 3, BRASS, M=T(0, H * 0.4, D / 2 + 0.013))
    box(P.metal, 0.004, 0.03, 0.004, 0.0, H * 0.385, D / 2 + 0.013, BRASS)
    sweep(P.cloth, catmull([(-0.06, H, 0.0), (-0.04, H + 0.06, 0.0), (0.04, H + 0.06, 0.0), (0.06, H, 0.0)], 2), 0.008, 4, LEATHER_D)
    for sx in (-1, 1):
        box(P.cloth, 0.004, H - 0.02, 0.002, sx * (W / 2 - 0.012), 0.01, D / 2 + 0.001, LEATHER_L)
    P.spot('letter', (0, H - 0.04, 0), piece='letterFolded')
    P.col(0, 0, 0, W, H, D + 0.02)
    return P


# ================================================================ the heat pipe (chapter 1's size)
def flange(P, x, along='x', n=6, col=COPPER_D, r=PR + 0.05, t=0.03):
    """A flange at x on a pipe along x (its axis at y 0, z 0): a disc ring and n bolt heads round it, both faces."""
    M = T(x, 0, 0, rz=-PI / 2)
    lathe(P.metal, [(PR, -t / 2), (r, -t / 2), (r, t / 2), (PR, t / 2)], 12, col, M=M)
    for k in range(n):
        a = 2 * PI * (k + 0.5) / n
        y, z = (r - 0.02) * math.cos(a), (r - 0.02) * math.sin(a)
        cyl(P.metal, 0.011, 0.011, t + 0.03, x - t / 2 - 0.015, y, z, n=4, col=IRON_D, rz=-PI / 2)


def band(j, k, cols=(COPPER, shade(COPPER, 1.08))):
    return cols[0] if j % 2 == 0 else cols[1]


def k_heat_pipe(v):
    """A straight 2 m of the heat pipe (copper, chapter 1's radius 0.11), flanged at both ends, along x, its axis at the
    origin (the cloud lifts it onto stands). v0 bright and new; v1 with a stand under its middle; v2 older, green spots of
    verdigris and a painted ring of the project's blue."""
    P = Piece('heatPipe%d' % v)
    L = 2.0
    rng = random.Random(1480 + v)
    xs = [-L / 2 + L * i / 6 for i in range(7)]
    cols = (COPPER, COPPER_L) if v == 0 else ((COPPER, shade(COPPER, 1.06)) if v == 1 else (shade(COPPER, 0.92), VERDI))
    sweep(P.metal, [(x, 0, 0) for x in xs], PR, 10, COPPER, caps=False,
          colfun=lambda j, k: cols[1] if (v == 2 and rng.random() < 0.22) or (v != 2 and k in (2, 3) and j % 3 == 1) else cols[0])
    for x in (-L / 2 + 0.015, L / 2 - 0.015):
        flange(P, x)
    if v == 1:   # a low stand: an iron saddle and its foot, 0.28 m under the axis as on the lane in chapter 1
        lathe(P.metal, [(PR + 0.006, -0.03), (PR + 0.02, -0.03), (PR + 0.02, 0.03), (PR + 0.006, 0.03)], 10, IRON, M=T(0, 0, 0, rz=-PI / 2))
        box(P.metal, 0.08, 0.28 - PR, 0.24, 0, -0.28, 0, IRON)
        box(P.metal, 0.12, 0.03, 0.34, 0, -0.28, 0, IRON_D)
        P.spot('foot', (0, -0.28, 0))
    if v == 2:
        lathe(P.metal, [(PR + 0.002, -0.06), (PR + 0.002, 0.06)], 10, PROJECT_BLUE, M=T(0.45, 0, 0, rz=-PI / 2))
    P.spot('endA', (-L / 2, 0, 0), dir=[-1, 0, 0])
    P.spot('endB', (L / 2, 0, 0), dir=[1, 0, 0])
    P.col(0, -PR - 0.05, 0, L, 2 * PR + 0.1, 2 * PR + 0.1)
    return P


def k_heat_elbow():
    """An elbow: in along x at endA (x -0.5), out along +z at endB (z 0.5), a bend of radius 0.4."""
    P = Piece('heatPipeElbow')
    path = [(-0.5, 0, 0)] + [(-0.4 + 0.4 * math.sin(t), 0, 0.4 - 0.4 * math.cos(t)) for t in [PI / 2 * i / 6 for i in range(7)]] + [(0.0, 0, 0.5)]
    sweep(P.metal, path, PR, 10, COPPER, caps=False, colfun=lambda j, k: COPPER_L if k in (2, 3) else COPPER)
    flange(P, -0.485)
    M = T(0, 0, 0.485, ry=-PI / 2)
    lathe(P.metal, [(PR, -0.015), (PR + 0.05, -0.015), (PR + 0.05, 0.015), (PR, 0.015)], 12, COPPER_D, M=M @ T(rz=-PI / 2))
    P.spot('endA', (-0.5, 0, 0), dir=[-1, 0, 0])
    P.spot('endB', (0, 0, 0.5), dir=[0, 0, 1])
    P.col(-0.2, -PR - 0.05, 0.2, 0.62, 2 * PR + 0.1, 0.62)
    return P


def k_heat_tee():
    """A tee: the run along x (endA x -0.5, endB x 0.5), the branch out along +z (endC z 0.5), a collar where they meet."""
    P = Piece('heatPipeTee')
    sweep(P.metal, [(-0.5, 0, 0), (0.0, 0, 0), (0.5, 0, 0)], PR, 10, COPPER, caps=False)
    sweep(P.metal, [(0, 0, 0.04), (0, 0, 0.5)], PR, 10, COPPER, caps=False)
    lathe(P.metal, [(PR + 0.004, 0.08), (PR + 0.02, 0.09), (PR + 0.02, 0.14), (PR + 0.004, 0.15)], 10, COPPER_D, M=T(rx=PI / 2))
    for x in (-0.485, 0.485):
        flange(P, x)
    lathe(P.metal, [(PR, -0.015), (PR + 0.05, -0.015), (PR + 0.05, 0.015), (PR, 0.015)], 12, COPPER_D, M=T(0, 0, 0.485, rx=PI / 2))
    P.spot('endA', (-0.5, 0, 0), dir=[-1, 0, 0])
    P.spot('endB', (0.5, 0, 0), dir=[1, 0, 0])
    P.spot('endC', (0, 0, 0.5), dir=[0, 0, 1])
    P.col(0, -PR - 0.05, 0, 1.0, 2 * PR + 0.1, 2 * PR + 0.1)
    P.col(0, -PR - 0.05, 0.3, 2 * PR + 0.1, 2 * PR + 0.1, 0.4)
    return P


def k_heat_cap():
    """An end cap: a short stub from its flange (endA at x -0.2) to a domed copper cap; the pipe's end that waits."""
    P = Piece('heatPipeCap')
    sweep(P.metal, [(-0.2, 0, 0), (0.0, 0, 0)], PR, 10, COPPER, caps=False)
    lathe(P.metal, [(PR + 0.006, 0.0), (PR + 0.006, 0.04), (PR * 0.8, 0.08), (PR * 0.4, 0.1), (0.0, 0.105)], 10, COPPER_D, M=T(rz=-PI / 2))
    flange(P, -0.185)
    P.spot('endA', (-0.2, 0, 0), dir=[-1, 0, 0])
    P.col(-0.05, -PR - 0.05, 0, 0.32, 2 * PR + 0.1, 2 * PR + 0.1)
    return P


def k_heat_coupling():
    """A flange coupling: two flanges bolted face to face with six bolts' nuts, short stubs either side
    (endA x -0.18, endB x 0.18), a copper gasket's edge showing between."""
    P = Piece('heatPipeCoupling')
    sweep(P.metal, [(-0.18, 0, 0), (0.0, 0, 0), (0.18, 0, 0)], PR, 10, COPPER, caps=False)
    R = PR + 0.07
    for x in (-0.022, 0.022):
        lathe(P.metal, [(PR, -0.018), (R, -0.018), (R, 0.018), (PR, 0.018)], 12, COPPER_D, M=T(x, 0, 0, rz=-PI / 2))
    lathe(P.metal, [(PR, -0.004), (R - 0.005, -0.004), (R - 0.005, 0.004), (PR, 0.004)], 12, '#3a3a3a', M=T(rz=-PI / 2))
    for k in range(6):   # six bolts: a nut on each face (the shank hidden between the flanges)
        a = 2 * PI * (k + 0.5) / 6
        y, z = (R - 0.025) * math.cos(a), (R - 0.025) * math.sin(a)
        for x in (-0.047, 0.053):
            cyl(P.metal, 0.016, 0.016, 0.014, x - 0.007, y, z, n=6, col=IRON_D, rz=-PI / 2)
    P.spot('endA', (-0.18, 0, 0), dir=[-1, 0, 0])
    P.spot('endB', (0.18, 0, 0), dir=[1, 0, 0])
    P.col(0, -R, 0, 0.36, 2 * R, 2 * R)
    return P


def k_heat_valve():
    """A big hand valve on the pipe: a cast body between two flanges (endA x -0.3, endB x 0.3), a bonnet up to the stem; the
    wheel turns at `wheel`, on the stem's axis (y), painted the project's blue."""
    P = Piece('heatPipeValve')
    sweep(P.metal, [(-0.3, 0, 0), (-0.14, 0, 0)], PR, 10, COPPER, caps=False)
    sweep(P.metal, [(0.14, 0, 0), (0.3, 0, 0)], PR, 10, COPPER, caps=False)
    lathe(P.metal, [(PR + 0.02, -0.16), (PR + 0.06, -0.12), (PR + 0.08, -0.04), (PR + 0.08, 0.04), (PR + 0.06, 0.12), (PR + 0.02, 0.16)], 12, IRON, M=T(rz=-PI / 2),
          colfun=lambda j, k: shade(IRON, 1.15) if j in (2,) else IRON)
    for x in (-0.285, 0.285):
        flange(P, x)
    lathe(P.metal, [(0.1, PR + 0.04), (0.09, PR + 0.12), (0.06, PR + 0.16), (0.06, PR + 0.24), (0.04, PR + 0.26), (0.02, PR + 0.26)], 8, IRON,
          colfun=lambda j, k: IRON_D if j in (1, 4) else IRON)
    cyl(P.metal, 0.014, 0.014, 0.12, 0, PR + 0.26, 0, n=6, col=BRASS)
    part(P, 'wheel', (0, PR + 0.34, 0), 'y')
    P.spot('endA', (-0.3, 0, 0), dir=[-1, 0, 0])
    P.spot('endB', (0.3, 0, 0), dir=[1, 0, 0])
    P.col(0, -PR - 0.08, 0, 0.6, 2 * PR + 0.16, 2 * PR + 0.16)
    P.col(0, PR, 0, 0.2, 0.26, 0.2)
    return P


def k_valve_wheel():
    """The valve's hand wheel: a rim, four spokes, a hub with its nut, one knob to turn it by; the origin at its hub (on the
    stem), turning about y."""
    P = Piece('heatPipeValve.wheel')
    R = 0.22
    torus(P.metal, R, 0.018, 16, 5, PROJECT_BLUE, M=T(rx=PI / 2))
    for k in range(4):
        a = PI / 2 * k + PI / 4
        sweep(P.metal, [(0.03 * math.cos(a), 0, 0.03 * math.sin(a)), ((R - 0.01) * math.cos(a), 0, (R - 0.01) * math.sin(a))], 0.012, 4, PROJECT_BLUE, caps=False)
    lathe(P.metal, [(0.0, -0.03), (0.04, -0.03), (0.04, 0.02), (0.025, 0.035), (0.0, 0.035)], 8, shade(PROJECT_BLUE, 0.8))
    lathe(P.metal, [(0.0, 0.0), (0.016, 0.0), (0.014, 0.08), (0.0, 0.085)], 6, BRASS, M=T(R, 0.0, 0.0))
    pivot(P, 'y')
    P.spot('knob', (R, 0.05, 0))
    P.col(0, -0.03, 0, 2 * R, 0.1, 2 * R)
    return P


def k_heat_broken():
    """The old pipe's end, that never joined: an iron pipe of the same size, rusted through in bands, from its old flange
    (endA, x -0.5) to a torn, jagged end near x 0.25, one strip peeled back; flakes of rust on the ground under it (0.28 under the axis, as
    the pipe stands on the lane in chapter 1)."""
    P = Piece('heatPipeBroken')
    rng = random.Random(1489)
    torn = [rng.uniform(-0.08, 0.06) for _ in range(10)]
    xs = [-0.5, -0.3, -0.1, 0.08]
    sweep(P.metal, [(x, 0, 0) for x in xs], PR, 10, RUST, caps=False,
          colfun=lambda j, k: (RUST_D if (j + k) % 3 == 0 else (RUST_L if (j * 7 + k) % 5 == 0 else RUST)))
    v, f, c = [], [], []   # the torn ring: from x 0.08 to each of ten jagged points, outside and in
    for k in range(10):
        a = 2 * PI * k / 10
        y, z = PR * math.cos(a), PR * math.sin(a)
        v += [(0.08, y, z), (0.2 + torn[k], y * (0.96 if k % 2 else 1.02), z * (0.96 if k % 2 else 1.02))]
    for k in range(10):
        a0, b0, a1, b1 = 2 * k, 2 * k + 1, 2 * ((k + 1) % 10), 2 * ((k + 1) % 10) + 1
        poly(P.metal, [v[a0], v[a1], v[b1], v[b0]], RUST_D if k % 2 else RUST, (0.14, 0.0, 0.0))
        poly(P.metal, [v[a0], v[a1], v[b1], v[b0]], '#2a1a14', (0.14, v[a0][1] * 3, v[a0][2] * 3))
    sweep(P.metal, catmull([(0.12, PR, 0.0), (0.22, PR + 0.03, 0.02), (0.28, PR + 0.08, 0.05)], 2), 0.02, 3, RUST_D)   # a peeled strip
    flange(P, -0.485, col=RUST_D, n=4)
    for k in range(5):
        x, z = rng.uniform(0.05, 0.35), rng.uniform(-0.2, 0.2)
        box(P.metal, rng.uniform(0.02, 0.05), 0.004, rng.uniform(0.02, 0.04), x, -0.28, z, RUST_L if k % 2 else RUST_D, ry=rng.uniform(0, PI))
    P.spot('endA', (-0.5, 0, 0), dir=[-1, 0, 0])
    P.spot('torn', (0.2, 0, 0), dir=[1, 0, 0])
    P.col(-0.15, -PR - 0.05, 0, 0.75, 2 * PR + 0.1, 2 * PR + 0.1)
    return P


# ================================================================ the cold room and the dark street
def k_portable_heater():
    """The council's portable heater: a round iron stove on three legs, a little door with a glowing grille, a short flue
    out of its top, two carrying handles; the `glow` spot at its door (the cloud's warm light)."""
    P = Piece('portableHeater')
    for k in range(3):
        a = 2 * PI * k / 3 + PI / 6
        sweep(P.metal, [(0.17 * math.sin(a), 0.0, 0.17 * math.cos(a)), (0.13 * math.sin(a), 0.16, 0.13 * math.cos(a))], 0.018, 4, IRON_D)
    lathe(P.metal, [(0.0, 0.14), (0.2, 0.14), (0.22, 0.17), (0.22, 0.5), (0.2, 0.54), (0.12, 0.58), (0.06, 0.6), (0.0, 0.6)], 12, IRON,
          colfun=lambda j, k: IRON_D if j in (0, 1, 4) else (shade(IRON, 1.15) if j == 3 and k % 3 == 0 else IRON), cap_bot=True)
    for y in (0.24, 0.44):
        lathe(P.metal, [(0.222, y), (0.232, y + 0.01), (0.222, y + 0.02)], 12, BRASS)
    box(P.metal, 0.16, 0.13, 0.02, 0, 0.26, 0.215, IRON_D, bev=0.004)   # the door
    for i in range(4):
        box(P.metal, 0.11, 0.012, 0.006, 0, 0.285 + i * 0.022, 0.226, EMBER)
    torus(P.metal, 0.02, 0.005, 6, 3, BRASS, M=T(0.06, 0.32, 0.23))
    lathe(P.metal, [(0.05, 0.6), (0.05, 0.95), (0.065, 0.97), (0.065, 1.0), (0.0, 1.0)], 8, IRON_D)
    for sx in (-1, 1):
        sweep(P.metal, catmull([(sx * 0.22, 0.42, -0.05), (sx * 0.29, 0.44, 0.0), (sx * 0.22, 0.42, 0.05)], 2), 0.01, 4, IRON_D)
    P.spot('glow', (0, 0.32, 0.25), light='#ff9a50')
    P.spot('smoke', (0, 1.0, 0))
    P.col(0, 0, 0, 0.46, 0.6, 0.46)
    P.col(0, 0.6, 0, 0.12, 0.4, 0.12)
    return P


def k_coal_scuttle():
    """A coal scuttle: a tilted iron bucket (its lip pulled out into a pouring mouth), a bail handle and a back grip, full of
    coal lumps; a small shovel leaning in it."""
    P = Piece('coalScuttle')
    rng = random.Random(1490)
    M = T(0, 0, 0, rx=-0.12)
    lathe(P.metal, [(0.0, 0.0), (0.13, 0.0), (0.15, 0.04), (0.17, 0.3), (0.18, 0.32), (0.16, 0.32), (0.14, 0.05), (0.0, 0.05)], 10, IRON, M=M,
          colfun=lambda j, k: IRON_D if j in (0, 5) else (shade(IRON, 1.2) if j in (3, 4) else IRON),
          rfun=lambda a, r, y: r * (1 + (0.35 * max(0.0, math.cos(a)) ** 3 if y > 0.15 else 0) * (y - 0.15) / 0.17))
    for k in range(9):
        a, rr = rng.uniform(0, 2 * PI), rng.uniform(0, 0.11)
        lathe(P.stone, [(0.0, -0.025), (0.035, 0.0), (0.025, 0.025), (0.0, 0.03)], 4, COAL if k % 3 else COAL_L,
              M=M @ T(rr * math.sin(a), 0.27 + rng.uniform(0, 0.03), rr * math.cos(a), ry=rng.uniform(0, PI), rx=rng.uniform(-0.4, 0.4)))
    sweep(P.metal, catmull([(-0.17, 0.3, 0.0), (-0.1, 0.46, 0.0), (0.1, 0.46, 0.0), (0.17, 0.3, 0.0)], 2), 0.008, 4, IRON_D)
    sweep(P.metal, catmull([(0.0, 0.08, -0.15), (0.0, 0.14, -0.21), (0.0, 0.22, -0.18)], 2), 0.01, 4, IRON_D)
    box(P.metal, 0.1, 0.012, 0.12, 0.06, 0.26, 0.04, IRON_D, rx=-0.9, ry=0.3)   # the shovel's blade, in the coal
    sweep(P.wood, [(0.06, 0.3, 0.0), (0.1, 0.62, -0.18)], 0.012, 5, WOOD_L)
    P.col(0, 0, 0, 0.38, 0.36, 0.42)
    return P


def k_storm_lantern():
    """A storm lantern for the dark streets: a fuel tank, a glass globe in a wire guard, a vented cap with a bail to carry
    or hang it by; the `lamp` spot in the globe (the cloud's light). It stands (the origin at its foot) or hangs from
    `hang`."""
    P = Piece('stormLantern')
    lathe(P.metal, [(0.0, 0.0), (0.09, 0.0), (0.1, 0.02), (0.1, 0.06), (0.08, 0.09), (0.05, 0.1)], 10, '#b8302a',
          colfun=lambda j, k: shade('#b8302a', 0.8) if j == 0 else '#b8302a', cap_bot=True)
    lathe(P.stone, [(0.05, 0.1), (0.075, 0.14), (0.08, 0.2), (0.065, 0.26), (0.045, 0.28)], 10, GLASS)
    for k in range(4):
        a = PI / 2 * k + PI / 4
        sweep(P.metal, catmull([(0.06 * math.sin(a), 0.1, 0.06 * math.cos(a)), (0.088 * math.sin(a), 0.2, 0.088 * math.cos(a)), (0.05 * math.sin(a), 0.29, 0.05 * math.cos(a))], 2), 0.004, 3, IRON_D, caps=False)
    torus(P.metal, 0.085, 0.004, 10, 3, IRON_D, M=T(0, 0.2, 0, rx=PI / 2))
    lathe(P.metal, [(0.045, 0.28), (0.07, 0.3), (0.07, 0.32), (0.03, 0.36), (0.0, 0.37)], 10, '#b8302a',
          colfun=lambda j, k: IRON_D if j == 1 and k % 2 else '#b8302a')
    for sx in (-1, 1):   # the side tubes that feed the burner, as on a real storm lantern
        sweep(P.metal, [(sx * 0.1, 0.05, 0), (sx * 0.12, 0.08, 0), (sx * 0.12, 0.3, 0), (sx * 0.06, 0.34, 0)], 0.008, 4, '#b8302a', caps=False)
    sweep(P.metal, catmull([(-0.12, 0.3, 0), (-0.09, 0.46, 0), (0.0, 0.5, 0), (0.09, 0.46, 0), (0.12, 0.3, 0)], 2), 0.004, 3, IRON_D, caps=False)
    P.spot('lamp', (0, 0.19, 0), light='#ffc070')
    P.spot('hang', (0, 0.5, 0))
    P.col(0, 0, 0, 0.26, 0.5, 0.2)
    return P


PIECES = [
    ('flare', [k_flare_launcher, k_flare_cartridge]),
    ('letter', [k_letter_folded, k_letter_open, k_letter_case]),
    ('pipe', [lambda v=v: k_heat_pipe(v) for v in range(3)] + [k_heat_elbow, k_heat_tee, k_heat_cap, k_heat_coupling, k_heat_valve, k_valve_wheel, k_heat_broken]),
    ('cold', [k_portable_heater, k_coal_scuttle, k_storm_lantern]),
]
LIMIT = {}

if __name__ == '__main__':
    run(PIECES, LIMIT, OUT, BLEND, order='ORDER-148', tag='kit148')
