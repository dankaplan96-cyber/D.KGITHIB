# ORDER-135 (docs/lba-maturity/SIGNS-135.md): the fingerposts and the hanging shop signs (chapters 1-16), rebuilt in
# Blender: larger boards, a raised face for the glyphs, a silhouette that reads from the play camera. The words and
# glyphs are the cloud's (props.js labelOn / the labels' atlas, props-mountain.js word, props-esmer.js wordPlane): each
# board here has a `label` spot, the rectangle its words go on, both faces. The same sign ids; the cloud places them.
# In the kit language of ORDER-122/126/130-134 (kit122_poly.py's run()).
# THE TRIANGLE RULE: no piece has more triangles than the code-built one it replaces (lba3-bench/props135/tris.mjs; an
# arm is counted without its two label planes, which stay the cloud's).
#   sfPost / sfArm   the Citadel's and the Desert's fingerpost (props.js signPost: 272 / 56 an arm)
#   mtPost / mtArm   the Hamalayi's (props-mountain.js mountainSign: 148 / 68 an arm with its snow)
#   esPost / esArm   Zeelich's and the islands' (props-esmer.js signpost: 212 / 16 an arm)
#   hangSign         a shop's sign on two chains (props.js hangingSign: 304)
#   bladeSign        Zeelich's emblem sign on a wall bracket (zeelich29.js bladeSign: 220)
#   boardSign        a lettered board on two posts (props-esmer.js boardSign: 422)
# An ARM's frame is the old one's: its root at the post's axis (x 0), pointing along +x, its middle at y 0; the cloud
# turns it as before (k.at(0, y, 0, a - π/2)). Arms are taller now: stack them ARM_STEP apart (the old 0.33-0.34).
#   blender -b --factory-startup -P tools/blender/props135_poly.py -- assets/poly/props135.json [art/blender/props135/props135.blend]
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit122_poly import (BLEND, OUT, PI, Piece, T, box, lathe, run, shade, sweep)  # noqa: E402

ARM_STEP = 0.46
SF_BLUE, SF_YELLOW, CREAM, STONE = '#2f6a9a', '#e8c040', '#f4efe2', '#9a968c'
POST_W = '#7a5232'
DARK, HONEY, SNOW, RUBBLE = '#4a3424', '#b8844a', '#f2f5f8', '#8a8a86'
BRASS, BRASS_D = '#d8b060', '#a8803a'
ES_BOARD = '#5a2e52'   # the old arrows' plum (props-esmer.js earrow)
IRON = '#3a3d42'


def slab(slot, outline, t, col, side=None, M=None):
    """A flat convex outline [(x, y)] (counter-clockwise seen from +z), t thick about z 0: two caps and its sides."""
    n = len(outline)
    v = [(x, y, t / 2) for x, y in outline] + [(x, y, -t / 2) for x, y in outline]
    f = [list(range(n)), [n + k for k in range(n)][::-1]]
    c = [col, col]
    for k in range(n):
        a, b = k, (k + 1) % n
        f.append([b, a, n + a, n + b])
        c.append(side or shade(col, 0.8))
    slot.add(v, f, col, M, c)


def inset(outline, d):
    """The outline pulled in by d (toward its middle: a convex outline's panel)."""
    cx = sum(p[0] for p in outline) / len(outline)
    cy = sum(p[1] for p in outline) / len(outline)
    out = []
    for x, y in outline:
        dx, dy = x - cx, y - cy
        L = math.hypot(dx, dy) or 1
        out.append((x - dx / L * d * 1.4, y - dy / L * d))
    return out


def faced_board(P, outline, t, rim, face, slot='wood', panel=True, M=None):
    """A board: the outline in the rim's colour, a raised panel on each face in the face colour (the words go there)."""
    s = getattr(P, slot)
    slab(s, outline, t, rim, M=M)
    if panel:
        pin = inset(outline, 0.035)
        for z in (1, -1):
            slab(s, pin, 0.008, face, side=shade(face, 0.85), M=(M if M is not None else T()) @ T(0, 0, z * (t / 2 + 0.004)))


def arrow(L, H, tip=0.24, root=0.06):
    return [(root, -H / 2), (L - tip, -H / 2), (L, 0.0), (L - tip, H / 2), (root, H / 2)]


# ================================================================ the Citadel and the Desert
def k_sf_post():
    """The fingerpost's post: a squared stone foot, a turned post, a yellow cap (2.8 m: room for three taller arms)."""
    P = Piece('sfPost')
    h = 2.8
    lathe(P.stone, [(0.24, 0.0), (0.24, 0.16), (0.2, 0.22), (0.12, 0.24)], 4, STONE, M=T(ry=PI / 4), cap_top=True,
          colfun=lambda j, k: shade(STONE, 0.9) if j == 0 else STONE)
    lathe(P.wood, [(0.08, 0.2), (0.068, 1.0), (0.062, h)], 8, POST_W, colfun=lambda j, k: POST_W if k % 2 else shade(POST_W, 1.1))
    lathe(P.metal, [(0.07, h - 0.02), (0.1, h + 0.02), (0.1, h + 0.07), (0.06, h + 0.12), (0.0, h + 0.2)], 8, SF_YELLOW)
    P.col(0, 0, 0, 0.4, h + 0.2, 0.4)
    P.spot('arm0', (0, h - 0.26, 0), step=ARM_STEP)
    return P


def k_sf_arm():
    """An arm: an arrow board 1.3 m by 0.42 (the old 1.05 by 0.26), blue, a raised cream face each side for the words."""
    P = Piece('sfArm')
    L, H, t = 1.3, 0.42, 0.06
    faced_board(P, arrow(L, H), t, SF_BLUE, CREAM)
    P.spot('label', (0.06 + (L - 0.3) / 2 + 0.02, 0, t / 2 + 0.012), w=L - 0.42, h=H - 0.12, back=True)
    P.col(L / 2, -H / 2, 0, L, H, t)
    return P


# ================================================================ the Hamalayi
def k_mt_post():
    """The mountain's post: a heap of grey stones at its foot, a dark split post, snow on its top (2.6 m)."""
    P = Piece('mtPost')
    h = 2.6
    # the old one's boulder heap (two rubble lumps, 0.84 and 0.52 m across): a big lumpy stone, a smaller one, a pebble
    lump = lambda s: (lambda a, r, y: r * (1 + 0.16 * math.sin(3 * a + s) + 0.08 * math.cos(5 * a + 2 * s)))
    shadeband = lambda c: (lambda j, k: shade(c, 0.78 + 0.14 * j + (0.06 if k % 2 else 0)))
    lathe(P.stone, [(0.46, 0.0), (0.44, 0.22), (0.22, 0.4), (0.0, 0.44)], 6, RUBBLE, M=T(0, 0, 0, ry=0.3, s=(1.35, 1.2, 1.35)),
          rfun=lump(0.7), colfun=shadeband(RUBBLE))
    lathe(P.stone, [(0.26, 0.0), (0.22, 0.16), (0.0, 0.26)], 5, shade(RUBBLE, 0.85), M=T(0.5, 0, -0.34, ry=1.1, s=(1.25, 1.2, 1.25)),
          rfun=lump(2.1), colfun=shadeband(shade(RUBBLE, 0.9)))
    lathe(P.stone, [(0.13, 0.0), (0.0, 0.12)], 5, shade(RUBBLE, 0.8), M=T(-0.5, 0, 0.32, ry=0.4, s=(1.2, 1.2, 1.2)), rfun=lump(4.0))
    lathe(P.wood, [(0.085, 0.0), (0.07, h)], 7, DARK, colfun=lambda j, k: DARK if k % 2 else shade(DARK, 1.2))
    lathe(P.stone, [(0.075, h), (0.09, h + 0.04), (0.0, h + 0.09)], 7, SNOW)
    P.col(0, 0, 0, 0.5, h, 0.5)
    P.spot('arm0', (0, h - 0.28, 0), step=ARM_STEP)
    return P


def k_mt_arm():
    """An arm: a honey arrow board 1.35 by 0.42 (the old 1.15 by 0.27), its words' face pale, snow along its top."""
    P = Piece('mtArm')
    L, H, t = 1.35, 0.42, 0.06
    faced_board(P, arrow(L, H, tip=0.26), t, HONEY, '#efe2c6')
    box(P.stone, L - 0.3, 0.045, t + 0.025, 0.06 + (L - 0.3) / 2 + 0.02, H / 2, 0, SNOW)
    P.spot('label', (0.06 + (L - 0.32) / 2 + 0.02, -0.01, t / 2 + 0.012), w=L - 0.45, h=H - 0.14, back=True)
    P.col(L / 2, -H / 2, 0, L, H + 0.05, t)
    return P


# ================================================================ Zeelich and the islands
def k_es_post():
    """The Esmer post: a brass foot, the post, a ball and a spike on top (3.1 m)."""
    P = Piece('esPost')
    h = 2.95
    lathe(P.metal, [(0.18, 0.0), (0.18, 0.08), (0.1, 0.16), (0.06, 0.2)], 8, BRASS_D)
    lathe(P.metal, [(0.055, 0.2), (0.045, h)], 8, BRASS, colfun=lambda j, k: BRASS if k % 2 else shade(BRASS, 1.08))
    lathe(P.metal, [(0.0, h - 0.02), (0.07, h + 0.02), (0.1, h + 0.1), (0.07, h + 0.18), (0.02, h + 0.2)], 8, BRASS)
    lathe(P.metal, [(0.025, h + 0.2), (0.012, h + 0.36), (0.0, h + 0.4)], 6, BRASS_D)
    P.col(0, 0, 0, 0.36, h + 0.4, 0.36)
    P.spot('arm0', (0, 2.55, 0), step=ARM_STEP)
    return P


def k_es_arm():
    """An arm (16 triangles, as the old): an arrow board 1.25 by 0.38 (the old 1.04 by 0.26), a long point."""
    P = Piece('esArm')
    L, H, t = 1.25, 0.38, 0.05
    slab(P.wood, arrow(L, H, tip=0.26), t, ES_BOARD)
    P.spot('label', (0.06 + (L - 0.3) / 2 + 0.02, 0, t / 2 + 0.004), w=L - 0.42, h=H - 0.1, back=True)
    P.col(L / 2, -H / 2, 0, L, H, t)
    return P


# ================================================================ the shops' signs
def k_hang_sign():
    """A shop's sign on two chains from an iron bracket: a board 1.3 by 0.5 (the old 1.1 by 0.28) with an arched top, a
    raised face each side, the bracket's scroll above (its origin at the board's middle; the bracket's top `top` m up
    as the old's chains)."""
    P = Piece('hangSign')
    w, h, t = 1.3, 0.5, 0.06
    out = [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2 - 0.06), (w * 0.3, h / 2 + 0.02), (0.0, h / 2 + 0.05),
           (-w * 0.3, h / 2 + 0.02), (-w / 2, h / 2 - 0.06)]
    faced_board(P, out, t, DARK, CREAM)
    top = 0.55
    for sx in (-1, 1):
        x = sx * w * 0.36
        sweep(P.metal, [(x, h / 2 + 0.02, 0), (x, h / 2 + top / 2, 0), (x * 0.97, h / 2 + top - 0.04, 0)], 0.009, 3, IRON, caps=False)
    box(P.metal, w * 0.95, 0.035, 0.04, 0, h / 2 + top - 0.04, 0, IRON)
    sweep(P.metal, [(-w * 0.45, h / 2 + top, 0), (-w * 0.2, h / 2 + top + 0.12, 0), (w * 0.1, h / 2 + top + 0.08, 0), (w * 0.2, h / 2 + top - 0.0, 0)],
          0.012, 4, IRON, caps=False)
    P.spot('label', (0, -0.02, t / 2 + 0.012), w=w - 0.16, h=h - 0.14, back=True)
    P.col(0, -h / 2, 0, w, h + top, t)
    return P


def k_blade_sign():
    """Zeelich's emblem sign out from a wall: a brass bracket with its brace and knob, the board 0.7 across (the old
    0.52) cut as an eight-sided medallion, a raised face each side for the emblem. Its frame as the old: the wall at x 0,
    the bracket along +x, the board hung under it."""
    P = Piece('bladeSign')
    lathe(P.metal, [(0.026, 0.0), (0.022, 0.8)], 6, BRASS, M=T(rz=-PI / 2))
    sweep(P.metal, [(0.0, -0.32, 0.0), (0.2, -0.2, 0.0), (0.42, 0.0, 0.0)], 0.018, 4, BRASS_D, caps=False)
    lathe(P.metal, [(0.0, -0.05), (0.05, 0.0), (0.0, 0.05)], 6, BRASS, M=T(0.82, 0, 0, rz=-PI / 2))
    r, c = 0.36, (0.44, -0.42)
    out = [(c[0] + r * math.cos(PI / 8 + k * PI / 4), c[1] + r * math.sin(PI / 8 + k * PI / 4)) for k in range(8)]
    faced_board(P, out, 0.05, '#2f7f86', CREAM, slot='metal')
    for sx in (-1, 1):
        sweep(P.metal, [(c[0] + sx * 0.16, c[1] + r - 0.02, 0), (c[0] + sx * 0.14, -0.015, 0)], 0.006, 3, BRASS_D, caps=False)
    P.spot('face', (c[0], c[1], 0.025 + 0.012), w=0.56, h=0.56, back=True)
    P.col(0.42, -0.8, 0, 0.84, 0.82, 0.06)
    return P


def k_board_sign():
    """A lettered board on two posts (faces +z): turned posts with caps, the board 2.8 by 0.7 with an arched top and a
    raised face, a little roof over it (the old: a plain board 2.6 wide on two bevelled posts)."""
    P = Piece('boardSign')
    w, y0, y1 = 2.8, 1.55, 2.25
    for sx in (-1, 1):
        x = sx * (w / 2 - 0.08)
        lathe(P.wood, [(0.08, 0.0), (0.07, 2.55)], 6, '#8a6040', M=T(x), colfun=lambda j, k: '#8a6040' if k % 2 else '#6a4a30')
        lathe(P.wood, [(0.08, 2.55), (0.1, 2.6), (0.0, 2.68)], 6, '#6a4a30', M=T(x))
    yc = (y0 + y1) / 2
    hh = (y1 - y0) / 2
    out = [(-w / 2 + 0.1, -hh), (w / 2 - 0.1, -hh), (w / 2 - 0.1, hh - 0.08), (w * 0.25, hh + 0.02), (0.0, hh + 0.06),
           (-w * 0.25, hh + 0.02), (-w / 2 + 0.1, hh - 0.08)]
    faced_board(P, out, 0.07, '#6a4a30', CREAM, M=T(0, yc, 0))
    for sx in (-1, 1):
        box(P.wood, w / 2 + 0.15, 0.05, 0.42, sx * (w / 4 + 0.02), y1 + 0.2, 0, '#7a4a3a', rz=-sx * 0.22)
    P.spot('label', (0, yc - 0.02, 0.035 + 0.012), w=w - 0.4, h=y1 - y0 - 0.16, back=True)
    P.col(0, 0, 0, w, 2.7, 0.3)
    return P


PIECES = [
    ('citadel', [k_sf_post, k_sf_arm]),
    ('mountain', [k_mt_post, k_mt_arm]),
    ('esmer', [k_es_post, k_es_arm]),
    ('shops', [k_hang_sign, k_blade_sign, k_board_sign]),
]
LIMIT = {'sfPost': 272, 'sfArm': 56, 'mtPost': 148, 'mtArm': 68, 'esPost': 212, 'esArm': 16, 'hangSign': 304,
         'bladeSign': 220, 'boardSign': 422}

if __name__ == '__main__':
    run(PIECES, LIMIT, OUT, BLEND, order='ORDER-135', tag='props135')
