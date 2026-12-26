# ORDER-132 (docs/lba-maturity/PROPS-132.md): Zeelich's weakest props (chapters 3 and 9: the Esmer street, the council's
# square, the Spaceport, the Cistern Rise's lift), rebuilt in Blender in the kit language of ORDER-122/126/130/131
# (kit122_poly.py's run(): the four shared materials, vertex colours with the soft AO, box colliders, named spots).
# Wired and placed by the cloud.
# THE TRIANGLE RULE: no piece has more triangles than the code-built one it replaces (counted with counting stand-ins:
# lba3-bench/props132/tris.mjs); run() fails a piece over its limit.
#   barrel     (props-esmer.js barrel: a 10-sided lathe and two brass tori: 312)
#   cageLamp   (props-esmer.js cageLamp: a box foot, a 6-sided post, a box arm, four tori for a cage round a sphere: 704)
#   bench      (zeelich.js's street bench: two bevelled stone blocks, three bevelled planks, a tilted teal board: 840)
#   laundry    (props-esmer.js laundry, 3.2 m: two 6-sided posts, five flat planes hung in the air, a plain line: 168)
#   flywheel   (zlift.js, waiting at Irsa's Pump Works: a red torus: 216)
# Zeelich's palette: pale stone, teal metal, brass, warm wood, the bright Esmer cloths.
#   blender -b --factory-startup -P tools/blender/props132_poly.py -- assets/poly/props132.json [art/blender/props132/props132.blend]
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit122_poly import (BLEND, OUT, PI, Piece, T, box, disc, grid, lathe, run, shade, sweep, torus)  # noqa: E402

STONE, STONE_D = '#dcd8d4', '#b8b2ac'
TEAL, TEAL_L, TEAL_D = '#2f7f86', '#4aa0a6', '#1f5a60'
BRASS, BRASS_D = '#d8b060', '#a8803a'
WOOD, WOOD_L, WOOD_D = '#b07850', '#c89060', '#7a5232'
RUST, RUST_D = '#8a6a5a', '#5e463a'
GLASS = '#ffe6b0'
RED, RED_D = '#c84a3a', '#8a2e24'
CLOTHS = ['#f4eee0', '#3a7ac8', '#e8608a', '#f0c040', '#9ad0b0']   # props-esmer.js laundry's


def extrude_x(slot, poly, x0, x1, col, side_col=None):
    """A flat outline (z, y), counter-clockwise in (z, y), made solid from x0 to x1: two caps and the sides."""
    n = len(poly)
    v = [(x0, y, z) for z, y in poly] + [(x1, y, z) for z, y in poly]
    f = [list(range(n)), [n + k for k in range(n)][::-1]]
    c = [col, col]
    for k in range(n):
        a, b = k, (k + 1) % n
        f.append([a, n + a, n + b, b])
        c.append(side_col or shade(col, 0.92))
    # (the caps: the outline is convex enough for a fan; its n-gon counts n - 2)
    slot.add(v, f, col, None, c)


# ================================================================ the street
def k_barrel():
    """An Esmer barrel: bulging staves in two shades, two raised brass hoops, the lid set in its chime (the old: a smooth
    10-sided lathe and two thin tori). 0.84 m, as the old."""
    P = Piece('barrel')
    prof = [(0.27, 0.0), (0.285, 0.03), (0.305, 0.13), (0.322, 0.14), (0.324, 0.2), (0.338, 0.42), (0.324, 0.64),
            (0.322, 0.70), (0.305, 0.71), (0.285, 0.81), (0.27, 0.84), (0.25, 0.84), (0.25, 0.81)]

    def cf(j, k):
        if j in (2, 3, 6, 7):
            return BRASS if j in (3, 6) else BRASS_D
        if j >= 10:
            return WOOD_D
        return WOOD if k % 2 == 0 else WOOD_L
    lathe(P.wood, prof, 12, WOOD, colfun=cf)
    disc(P.wood, 0.25, 10, WOOD_D, M=T(0, 0.81, 0, rx=-PI / 2), colfun=lambda k: WOOD_D if k % 2 else shade(WOOD_D, 1.15))
    P.col(0, 0, 0, 0.72, 0.9, 0.72)
    return P


def k_cage_lamp():
    """An Esmer street lantern on its own post: a stepped stone foot, a teal post with a brass collar, a scrolled bracket
    to +x, an onion-capped lantern of warm glass in rust ribs hung from it (the old: a box foot, a plain post, a box arm,
    four rings round a sphere). 2.6 m, the lantern at x 0.42 as the old."""
    P = Piece('cageLamp')
    h = 2.6
    lathe(P.stone, [(0.2, 0.0), (0.2, 0.1), (0.15, 0.14), (0.15, 0.2)], 4, STONE, M=T(ry=PI / 4), cap_top=True,
          colfun=lambda j, k: STONE_D if j == 0 else STONE)
    lathe(P.metal, [(0.07, 0.2), (0.055, 0.35), (0.05, h - 0.3), (0.065, h - 0.25), (0.065, h - 0.18), (0.04, h - 0.1),
                    (0.0, h)], 8, TEAL, colfun=lambda j, k: BRASS if j in (2, 3, 4, 5) else (TEAL if k % 2 else TEAL_D))
    # the bracket: a bar out to the lantern, a scroll under it back to the post
    box(P.metal, 0.5, 0.04, 0.04, 0.22, h - 0.12, 0, RUST)
    scroll = [(0.05, h - 0.5), (0.1, h - 0.36), (0.18, h - 0.25), (0.28, h - 0.19), (0.38, h - 0.17)]
    sweep(P.metal, [(x, y, 0) for x, y in scroll], 0.016, 4, RUST, caps=False)
    # the lantern (its hook at x 0.42, y h - 0.12)
    lx, top = 0.42, h - 0.14
    prof = [(0.0, top - 0.5), (0.05, top - 0.48), (0.09, top - 0.42), (0.11, top - 0.36), (0.12, top - 0.2),
            (0.15, top - 0.16), (0.14, top - 0.1), (0.07, top - 0.04), (0.02, top), (0.0, top + 0.02)]

    def lf(j, k):
        if j in (0, 1):
            return RUST_D
        if j in (2, 3):
            return GLASS
        if j in (4, 5, 6):
            return BRASS if j != 4 else BRASS_D
        return BRASS
    lathe(P.stone, prof, 8, GLASS, M=T(lx), colfun=lf)
    for k in range(4):   # the ribs over the glass
        a = PI / 4 + k * PI / 2
        box(P.metal, 0.014, 0.18, 0.014, lx + math.cos(a) * 0.113, top - 0.38, math.sin(a) * 0.113, RUST_D)
    P.spot('lampFlame', (lx, top - 0.29, 0), light='#ffd890')
    P.col(0, 0, 0, 0.4, h, 0.4)
    return P


def k_bench():
    """Zeelich's street bench: two carved stone ends (a scroll at the arm, a cut-out under the seat), four warm planks, a
    teal back of glazed tiles in a brass frame on two stone stays (the old: two stone blocks, three planks, a teal board).
    The same size: 1.9 m, the seat 0.53 m up, its back to −z."""
    P = Piece('bench')
    # each stone end: the legs with a cut-out under the seat (three convex blocks) and the arm, its scroll to the front
    arm = [(0.2, 0.44), (0.27, 0.48), (0.27, 0.62), (0.18, 0.68), (-0.05, 0.66), (-0.27, 0.5), (-0.27, 0.44)]
    for s in (-1, 1):
        x0, x1 = s * 0.87 - 0.12, s * 0.87 + 0.12
        extrude_x(P.stone, [(0.12, 0.0), (0.27, 0.0), (0.27, 0.1), (0.2, 0.16), (0.2, 0.44), (0.1, 0.44), (0.1, 0.18)], x0, x1, STONE)
        extrude_x(P.stone, [(-0.27, 0.0), (-0.12, 0.0), (-0.1, 0.18), (-0.1, 0.44), (-0.27, 0.44)], x0, x1, STONE)
        extrude_x(P.stone, [(-0.1, 0.18), (0.1, 0.18), (0.1, 0.44), (-0.1, 0.44)], x0, x1, STONE)
        extrude_x(P.stone, arm, x0 - 0.01, x1 + 0.01, shade(STONE, 1.04))
    for k in range(4):   # the planks
        z = -0.19 + k * 0.125
        box(P.wood, 1.56, 0.05, 0.11, 0, 0.48, z, WOOD_L if k % 2 else WOOD, bev=0.0)
    # the back: a tiled panel, leaning back, in a brass frame, on two stays from the ends
    lean, by, bz = 0.16, 0.6, -0.27

    def back(u, v):
        y = by + v * 0.42
        return (-0.8 + u * 1.6, y, bz - (y - by) * math.tan(lean))
    grid(P.metal, 6, 2, back, TEAL, colfun=lambda u, v: (TEAL_L if (int(u * 6) + int(v * 2)) % 2 else TEAL))
    grid(P.metal, 1, 1, lambda u, v: (lambda p: (p[0], p[1], p[2] - 0.03))(back(u, v)), TEAL_D, flip=True)
    for v in (0.0, 1.0):
        p = back(0.5, v)
        box(P.metal, 1.66, 0.035, 0.045, 0, p[1] - 0.017, p[2] - 0.012, BRASS, rx=-lean)
    for s in (-1, 1):
        box(P.metal, 0.035, 0.46, 0.045, s * 0.815, by - 0.02, bz - 0.03, BRASS, rx=-lean)
        box(P.stone, 0.12, 0.2, 0.08, s * 0.66, 0.5, bz + 0.01, STONE)
    P.col(0, 0, 0, 1.9, 0.55, 0.7)
    return P


def k_laundry():
    """A washing line between two posts: forked posts, the line sagging, five cloths pegged over it, each hanging down
    both sides with a fold where it lies on the line and its hem lifting (the old: flat planes in the air). 3.2 m."""
    P = Piece('laundry')
    w, top = 3.2, 2.1
    for s in (-1, 1):
        lathe(P.wood, [(0.06, 0.0), (0.05, 1.6), (0.04, top + 0.06)], 5, WOOD_D, M=T(s * w / 2),
              colfun=lambda j, k: WOOD_D if k % 2 else shade(WOOD_D, 1.15))
    sag = lambda x: 0.25 * (1 - (2 * x / w) ** 2)
    line = [(-w / 2 + k * w / 6, top - sag(-w / 2 + k * w / 6), 0) for k in range(7)]
    sweep(P.cloth, line, 0.01, 3, '#e8e0d0', caps=False)
    n = 5
    for i in range(n):
        x = -w / 2 + 0.45 + i * ((w - 0.9) / (n - 1))
        ww, hl = 0.42 + (i % 2) * 0.08, 0.5 + (i % 2) * 0.25
        col = CLOTHS[i % len(CLOTHS)]
        tw = ((i * 37) % 7 - 3) * 0.02
        y0 = top - sag(x)

        def cl(u, v, x=x, ww=ww, hl=hl, y0=y0, tw=tw):
            xx = x + (u - 0.5) * ww
            ys = y0 - sag(xx) + sag(x)          # (the line's own sag along the cloth)
            if v < 0.34:                         # the short back flap
                t = 1 - v / 0.34
                return (xx, ys - t * hl * 0.35, -0.012 - 0.02 * t)
            t = (v - 0.34) / 0.66                # the long front, its hem lifting and turning a little
            return (xx + tw * t * (u - 0.5), ys - t * hl, 0.012 + 0.05 * t * t + 0.03 * math.sin(u * PI) * t)
        grid(P.cloth, 2, 2, cl, col, colfun=lambda u, v, col=col: shade(col, 0.85) if v < 0.34 else col)
        grid(P.cloth, 2, 2, lambda u, v, c=cl: (lambda p: (p[0], p[1], p[2] - 0.006 if v > 0.34 else p[2] + 0.006))(c(u, v)),
             shade(col, 0.72), flip=True)
    P.col(-w / 2, 0, 0, 0.24, top, 0.24)
    P.col(w / 2, 0, 0, 0.24, top, 0.24)
    return P


# ================================================================ the Cistern Rise's lift (Irsa's Pump Works)
def k_flywheel():
    """A cast flywheel waiting to be fitted: a flat-faced rim, six spokes, a hub with its bore (the old: a plain red
    torus). Its frame is the old torus's: in the xy plane, its axis +z, the origin at its middle, 0.42 m to the rim's
    middle, so the cloud places it with the old's own turn."""
    P = Piece('flywheel')
    R, rr = 0.42, 0.06
    torus(P.metal, R, rr, 14, 4, RED, M=T(rz=PI / 4 / 2),
          colfun=lambda i, j: RED if j in (0, 3) else (shade(RED, 0.85) if j == 1 else RED_D))
    lathe(P.metal, [(0.08, -0.06), (0.08, 0.06)], 8, RED_D, M=T(rx=PI / 2), cap_top=True, cap_bot=True)
    for k in range(6):
        a = k * PI / 3
        box(P.metal, 0.045, R - 0.1, 0.035, 0, 0, 0, RED, M=T(rz=a) @ T(0, 0.07, 0))
    P.col(0, 0, 0, 0.96, 0.96, 0.14)
    return P


PIECES = [
    ('street', [k_barrel, k_cage_lamp, k_bench, k_laundry]),
    ('lift', [k_flywheel]),
]
LIMIT = {'barrel': 312, 'cageLamp': 704, 'bench': 840, 'laundry': 168, 'flywheel': 216}

if __name__ == '__main__':
    run(PIECES, LIMIT, OUT, BLEND, order='ORDER-132', tag='props132')
