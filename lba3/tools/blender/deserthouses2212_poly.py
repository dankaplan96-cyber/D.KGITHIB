# DESERTHOUSES-2212 (docs/lba-maturity/DESERTHOUSES-2212.md): the houses of Port Ludo and Kesh with depth and a face of
# their own. Our shapes, sizes and places stay (desert1812/kesh.js HOUSES): a worn, calm plaster over the old grey stone,
# which shows at the foot and where the plaster has come off; windows set into the wall (reveal, sill, wooden frame,
# teal shutters standing a little open); a cornice, a dressed coping, softened corners; a gentle baked AO.
#   flatHouse   S35, the flat house (HOUSES[4], Old Hanna's lodging): its row of jars on the roof's back edge, its yellow
#               awning over the door
#   keyholeHouse   S39 on the beach (HOUSES[0], Brosk's): dusty peach, its red shutters and red awning, the old BAR board
#   baldinoHouse   S38 on the terrace (BALDINO): its stone calmed to large blocks, cream plaster on the upper storey only, its
#               ten windows, faded blue; the gold dome, its drum and the telescope stay desert.js's
#   graniteHouse   S36 (Tarra's), the kit's house: its door, gate and caps as they were, its walls, bands and window made again
#   bashirHouse    S40, the peach adobe: its windows set in, its red shutters, soft edges
#   carriersHouse  the house by the oasis (HOUSES[3], Safi's family's): cream, blue shutters, a carrier's yoke by the door
#   laneHouse      building 27 behind it (HOUSES[1], Lumi's): pale ochre, its blue shutters, one of her rugs on the parapet
# The kits' pipeline (kit122/kit153: vertex colours, Cycles AO on the GPU, packed slots). Two slots more than the kits':
# `plaster` and `rubble`, drawn by the game with textures painted in code (deserthouses2212.js); the wall's plaster is one
# skin 45 mm proud of the stone core, its holes cut in it with their broken edge modelled.
# Frame: metres, +y up, +z the house's front, the origin on its floor at its middle (y 0 = the paving).
#   blender -b --factory-startup -P tools/blender/deserthouses2212_poly.py -- assets/poly/deserthouses2212.json [<work .blend> or - [name,name: only these]]
# (KITZIP-2312: the file in the repo is packed: `node tools/kit-zip.mjs -d <file>` before, the same without -d after)
import json
import math
import os
import sys

from mathutils import Vector, noise
from mathutils.geometry import delaunay_2d_cdt, tessellate_polygon

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit122_poly  # noqa: E402
from kit122_poly import BLEND, OUT, PI, Slot, args, b64, sweep  # noqa: E402
import kit153_poly  # noqa: E402
from kit153_poly import Stone, shade  # noqa: E402
from lbapoly import hexrgb  # noqa: E402

TAG = 'deserthouses2212'
KINDS = tuple(kit122_poly.KINDS) + ('plaster', 'rubble', 'ashlar', 'dark')
kit153_poly.KINDS = KINDS
CREASE = {'wood': 30, 'stone': 40, 'metal': 45, 'cloth': 60, 'plaster': 60, 'rubble': 50, 'ashlar': 50, 'dark': 60}

# ---------------------------------------------------------------- tones (vertex colours; plaster and rubble tint a painted texture)
PLASTER, PLASTER_L = '#e2d2b4', '#efe2c8'     # the house's lime plaster; a fresh break and the reveals
ROOF = '#d3c3a4'                              # the roof's trodden lime
RUBBLE = '#f0ebe0'                            # the old wall under it: the house's own grey stone, a little cleaner (HOUSES[4].tint #d6d2c9)
DRESSED = '#cfc4b0'                           # coping, sills
WOOD, WOOD_D, WOOD_L = '#8f5f3e', '#6b452e', '#a97650'
TEAL, TEAL_D, TEAL_L = '#3f8492', '#2f6674', '#58a0ac'
INSIDE = '#2a201a'
LINEN = '#d9ccb0'
YELLOW, CREAM = '#e8b84a', '#f4e8d0'
IRON = '#3a3630'
CLAY, CLAY_D = '#b8683f', '#8a4a2c'
JARS = ('#c86a3a', '#d8a050', '#a85030')      # the house's three jars as they were
GLAZE = '#3f7e8a'


class House(Stone):
    def __init__(self, name):
        super().__init__(name, floor=True)
        for k in ('plaster', 'rubble', 'ashlar', 'dark'):
            self.s[k] = Slot(k)


def newell(P):
    n = Vector((0, 0, 0))
    for i in range(len(P)):
        a, b = P[i], P[(i + 1) % len(P)]
        n += Vector(((a.y - b.y) * (a.z + b.z), (a.z - b.z) * (a.x + b.x), (a.x - b.x) * (a.y + b.y)))
    return n


def poly(slot, pts, col, out):
    """One face through pts, wound so its normal points along `out`; repeated points and empty faces left out."""
    P = []
    for p in pts:
        p = Vector(p)
        if not P or (p - P[-1]).length > 1e-5:
            P.append(p)
    if len(P) > 1 and (P[0] - P[-1]).length < 1e-5:
        P.pop()
    if len(P) < 3 or newell(P).length < 1e-8:
        return
    if newell(P).dot(Vector(out)) < 0:
        P = P[::-1]
    slot.add([tuple(p) for p in P], [list(range(len(P)))], col)


# ---------------------------------------------------------------- a wall's frame: u along it (left to right seen from outside), y up, d out of it
class Face:
    def __init__(self, side, hw, hd):
        self.side, self.hw, self.hd = side, hw, hd
        self.half = hw if side in ('front', 'back') else hd
        self.n = {'front': (0, 0, 1), 'back': (0, 0, -1), 'right': (1, 0, 0), 'left': (-1, 0, 0)}[side]

    def __call__(self, u, y, d=0.0):
        s, hw, hd = self.side, self.hw, self.hd
        if s == 'front':
            return Vector((u, y, hd + d))
        if s == 'back':
            return Vector((-u, y, -hd - d))
        if s == 'right':
            return Vector((hw + d, y, -u))
        return Vector((-hw - d, y, u))

    def dir(self, u, y=0.0, d=0.0):
        return self(u, y, d) - self(0, 0, 0)

    def quad(self, slot, u0, u1, y0, y1, d, col):
        poly(slot, [self(u0, y0, d), self(u1, y0, d), self(u1, y1, d), self(u0, y1, d)], col, self.n)

    def box(self, slot, u0, u1, y0, y1, d0, d1, col, drop=''):
        """A box on the face, its back (on the wall) left out; drop: more sides left out, of u- u+ y- y+."""
        D = set(drop.split())
        c = [[[self(u, y, d) for d in (d0, d1)] for y in (y0, y1)] for u in (u0, u1)]
        poly(slot, [c[0][0][1], c[1][0][1], c[1][1][1], c[0][1][1]], col, self.n)
        if 'u-' not in D:
            poly(slot, [c[0][0][0], c[0][0][1], c[0][1][1], c[0][1][0]], col, self.dir(-1))
        if 'u+' not in D:
            poly(slot, [c[1][0][0], c[1][0][1], c[1][1][1], c[1][1][0]], col, self.dir(1))
        if 'y-' not in D:
            poly(slot, [c[0][0][0], c[0][0][1], c[1][0][1], c[1][0][0]], col, (0, -1, 0))
        if 'y+' not in D:
            poly(slot, [c[0][1][0], c[0][1][1], c[1][1][1], c[1][1][0]], col, (0, 1, 0))


def inside(p, P):
    x, y, r = p[0], p[1], False
    for i in range(len(P)):
        (x0, y0), (x1, y1) = P[i], P[(i + 1) % len(P)]
        if (y0 > y) != (y1 > y) and x < (x1 - x0) * (y - y0) / (y1 - y0) + x0:
            r = not r
    return r


def edge_dist(p, P):
    best, p = 1e9, Vector(p)
    for i in range(len(P)):
        a, b = Vector(P[i]), Vector(P[(i + 1) % len(P)])
        t = max(0.0, min(1.0, (p - a).dot(b - a) / max(1e-9, (b - a).length_squared)))
        best = min(best, (p - a.lerp(b, t)).length)
    return best


def skin(slot, F, outline, holes, col, grid):
    """The plaster of one wall: the outline (u, y) less its holes, triangulated on a grid of inner points (so the baked AO
    has corners to stand on)."""
    pts, edges = [], []

    def ring(P):
        o = len(pts)
        pts.extend(Vector(p) for p in P)
        edges.extend((o + i, o + (i + 1) % len(P)) for i in range(len(P)))
    ring(outline)
    for h in holes:
        ring(h)
    for g in grid:
        if inside(g, outline) and edge_dist(g, outline) > 0.12 and not any(inside(g, h) or edge_dist(g, h) < 0.16 for h in holes):
            pts.append(Vector(g))
    vs, _, fs, _, _, _ = delaunay_2d_cdt(pts, edges, [], 0, 1e-5)
    for f in fs:
        c = sum((vs[i] for i in f), Vector((0, 0))) / 3
        if inside(c, outline) and not any(inside(c, h) for h in holes):
            poly(slot, [F(vs[i].x, vs[i].y) for i in f], col, F.n)


# ---------------------------------------------------------------- bands round the house
def round_path(hw, hd, r, n=2):
    """Points round the house at its walls' plane, each (cx, cz, nx, nz, r): the corners as arcs of n steps."""
    out = []
    for (sx, sz, a0) in ((1, 1, 90), (1, -1, 0), (-1, -1, -90), (-1, 1, -180)):
        for i in range(n + 1):
            a = math.radians(a0 - 90.0 * i / n)
            out.append((sx * (hw - r), sz * (hd - r), math.cos(a), math.sin(a), r))
    return out


def at_path(p, out, y):
    cx, cz, nx, nz, r = p
    k = r + out
    if k >= 0:
        return Vector((cx + nx * k, y, cz + nz * k))
    return Vector((cx + math.copysign(1, cx) * k, y, cz + math.copysign(1, cz) * k))   # (inside the arc's middle: a square corner)


def band(slot, path, prof, col, closed=True, cols=None):
    """Quads between the profile's points [(out, y)] along the path; the profile runs up the outside, then inward."""
    n = len(path)
    for i in range(n if closed else n - 1):
        a, b = path[i], path[(i + 1) % n]
        for j in range(len(prof) - 1):
            (o0, y0), (o1, y1) = prof[j], prof[j + 1]
            q = [at_path(a, o0, y0), at_path(b, o0, y0), at_path(b, o1, y1), at_path(a, o1, y1)]
            nx, nz = (a[2] + b[2]) / 2, (a[3] + b[3]) / 2
            poly(slot, q, cols[j] if cols else col, (nx * (y1 - y0), -(o1 - o0), nz * (y1 - y0)))


# ---------------------------------------------------------------- parts
def reveal(slot, F, P, d0, d1, col, closed=True, mid=None):
    """The sides of a hole (its outline P) from depth d0 to d1, facing its middle."""
    m = Vector(mid) if mid else sum((Vector(p) for p in P), Vector((0, 0))) / len(P)
    for i in range(len(P) if closed else len(P) - 1):
        a, b = P[i], P[(i + 1) % len(P)]
        e = Vector((b[1] - a[1], a[0] - b[0]))
        if e.dot(m - (Vector(a) + Vector(b)) / 2) < 0:
            e = -e
        poly(slot, [F(a[0], a[1], d0), F(b[0], b[1], d0), F(b[0], b[1], d1), F(a[0], a[1], d1)], col, F.dir(e.x, e.y))


def leaf_frame(F, hinge, side, ang, base=0.0):
    """A hung leaf's frame: P(t, y, o), t along it from its hinge, o out of its seen face; the normals of its two faces, its
    edge's direction."""
    c, s = math.cos(ang), math.sin(ang)

    def P(t, y, o):
        return F(hinge + side * (t * c - o * s), y, base + t * s + o * c)
    return P, F.dir(-side * s, 0, c), F.dir(side * s, 0, -c), F.dir(side * c, 0, s)


BLUES, REDS = ('#3a7a9a', '#2a5c78', '#5596b2'), ('#bb4a3c', '#8c342a', '#d06a58')     # (building 27's blue, S39's red: as they were)


def shutter(W, F, hinge, side, y0, y1, w, ang, th=0.035, cols=None):
    """A shutter of two planks and two battens, hung at u = hinge, opening to `side` (-1 left, 1 right), its seen face
    standing `ang` off the wall."""
    T0, T1, T2 = cols or (TEAL, TEAL_D, TEAL_L)
    P, no, ni, ne = leaf_frame(F, hinge, side, ang, 0.03)
    m, g = w * 0.5, 0.007
    for (t0, t1, col) in ((0.0, m - g, T0), (m - g, m + g, T1), (m + g, w, shade(T0, 1.07))):
        poly(W, [P(t0, y0, th), P(t1, y0, th), P(t1, y1, th), P(t0, y1, th)], col, no)
    poly(W, [P(0, y0, 0), P(w, y0, 0), P(w, y1, 0), P(0, y1, 0)], T1, ni)
    poly(W, [P(w, y0, 0), P(w, y0, th), P(w, y1, th), P(w, y1, 0)], T2, ne)
    poly(W, [P(0, y1, 0), P(w, y1, 0), P(w, y1, th), P(0, y1, th)], T2, (0, 1, 0))
    poly(W, [P(0, y0, 0), P(w, y0, 0), P(w, y0, th), P(0, y0, th)], T1, (0, -1, 0))
    for yb in (y0 + 0.12, y1 - 0.2):
        batten(W, P, no, ne, 0.03, w - 0.03, yb, yb + 0.08, th, th + 0.02, T2, T2, T1, T0)


def batten(W, P, no, ne, t0, t1, a, b, o0, o1, col, top, under, end):
    poly(W, [P(t0, a, o1), P(t1, a, o1), P(t1, b, o1), P(t0, b, o1)], col, no)
    poly(W, [P(t0, b, o0), P(t1, b, o0), P(t1, b, o1), P(t0, b, o1)], top, (0, 1, 0))
    poly(W, [P(t0, a, o0), P(t1, a, o0), P(t1, a, o1), P(t0, a, o1)], under, (0, -1, 0))
    poly(W, [P(t1, a, o0), P(t1, b, o0), P(t1, b, o1), P(t1, a, o1)], end, ne)


def window(P, F, u, y0, y1, w, angs, curtain=0, cols=None, light=None):
    """A window; returns its opening's outline for the wall's skin. A reveal 26 cm deep, a wooden frame with a cross before
    dark glass, a dressed sill, an old beam for a lintel, two shutters (angs: how far each stands off the wall; None: no leaf; ('in', a): ajar over its half of the opening)."""
    W, S = P.wood, P.stone
    u0, u1, dp = u - w / 2, u + w / 2, -0.26
    hole = [(u0, y0), (u1, y0), (u1, y1), (u0, y1)]
    reveal(P.s['plaster'], F, hole, 0.0, dp, light or PLASTER_L)
    f, fd = 0.065, dp + 0.05
    F.box(W, u0, u0 + f, y0, y1, dp, fd, WOOD, drop='u- y- y+')
    F.box(W, u1 - f, u1, y0, y1, dp, fd, WOOD, drop='u+ y- y+')
    F.box(W, u0 + f, u1 - f, y1 - f, y1, dp, fd, WOOD, drop='u- u+ y+')
    F.box(W, u0 + f, u1 - f, y0, y0 + f, dp, fd, WOOD_L, drop='u- u+ y-')
    F.box(W, u - 0.02, u + 0.02, y0 + f, y1 - f, dp, fd - 0.01, WOOD, drop='y- y+')
    ym = y0 + (y1 - y0) * 0.56
    F.box(W, u0 + f, u1 - f, ym - 0.018, ym + 0.018, dp, fd - 0.018, WOOD, drop='u- u+')
    F.quad(P.cloth, u0 + f, u1 - f, y0 + f, y1 - f, dp + 0.004, INSIDE)
    if curtain:   # (a linen curtain drawn to one side)
        a, b = (u0 + f, u - 0.02) if curtain < 0 else (u1 - f, u + 0.02)
        t = a + (b - a) * 0.72
        poly(P.cloth, [F(a, y0 + f, dp + 0.008), F(t, y0 + f, dp + 0.008), F(b, y1 - f, dp + 0.008), F(a, y1 - f, dp + 0.008)], LINEN, F.n)
    # the sill: a dressed slab with a rounded nose, running into the reveal
    a, b = u0 - 0.1, u1 + 0.1
    prof = [(0.0, y0 - 0.095), (0.085, y0 - 0.085), (0.11, y0 - 0.03), (0.09, y0 + 0.004), (0.0, y0 + 0.016)]
    outs = [(0, -1, 0), F.dir(0, -0.3, 1), F.dir(0, 0.5, 1), (0, 1, 0)]
    for j in range(4):
        (d0, h0), (d1, h1) = prof[j], prof[j + 1]
        poly(S, [F(a, h0, d0), F(b, h0, d0), F(b, h1, d1), F(a, h1, d1)], DRESSED, outs[j])
    for (e, s) in ((a, -1), (b, 1)):
        poly(S, [F(e, h, d) for (d, h) in prof], DRESSED, F.dir(s))
    poly(S, [F(u0, y0 + 0.016, 0), F(u1, y0 + 0.016, 0), F(u1, y0 + 0.02, fd), F(u0, y0 + 0.02, fd)], DRESSED, (0, 1, 0))
    F.box(W, u0 - 0.13, u1 + 0.13, y1, y1 + 0.13, 0.0, 0.03, WOOD_L)      # the lintel
    for (h, s, an) in ((u0 - 0.015, -1, angs[0]), (u1 + 0.015, 1, angs[1])):
        if an is None:
            continue
        if isinstance(an, tuple):
            shutter(W, F, h - s * 0.022, -s, y0 + 0.03, y1 - 0.015, w / 2 - 0.02, an[1], cols=cols)
        else:
            shutter(W, F, h, s, y0 + 0.02, y1 - 0.01, w / 2, an, cols=cols)
    return hole


def lathe(slot, prof, n, c, colfun, sx=1.0, sz=1.0, cap=None):
    cx, cy, cz = c
    R = [[Vector((cx + r * sx * math.sin(2 * PI * (k + 0.5) / n), cy + y, cz + r * sz * math.cos(2 * PI * (k + 0.5) / n))) for k in range(n)] for (r, y) in prof]
    for j in range(len(prof) - 1):
        (r0, y0), (r1, y1) = prof[j], prof[j + 1]
        for k in range(n):
            q = [R[j][k], R[j][(k + 1) % n], R[j + 1][(k + 1) % n], R[j + 1][k]]
            a = 2 * PI * (k + 1) / n
            poly(slot, q, colfun(j), (math.sin(a) * (y1 - y0) / sx, r0 - r1, math.cos(a) * (y1 - y0) / sz))
    if cap:
        poly(slot, R[-1], cap, (0, 1, 0))


def jar(slot, x, y, z, s, col, glaze=None):
    """A water jar 0.66 s high: a foot, a full belly, a shoulder (its glaze run down from the lip), a lip, a dark mouth."""
    prof = [(0.15, 0.0), (0.3, 0.24), (0.27, 0.42), (0.13, 0.57), (0.185, 0.66)]
    g = glaze or col
    lathe(slot, [(r * s, h * s) for r, h in prof], 9, (x, y, z), lambda j: col if j < 1 else g if j < 3 else shade(g, 1.08), cap=shade(col, 0.35))


# ================================================================ S35, the flat house
def flat_house():
    P = House('flatHouse')
    HW, HD, TOP, R = 2.8, 2.95, 2.9, 0.14          # half width, half depth, the walls' top (the parapet's foot), the corners' round
    DU, DW, DH = -0.13, 0.625, 1.86                # the door's middle, its half width, its top
    Pl, Ru, S, W, C, M = P.s['plaster'], P.s['rubble'], P.stone, P.wood, P.cloth, P.metal
    FA = {s: Face(s, HW, HD) for s in ('front', 'back', 'right', 'left')}
    PLY, CORE = 0.44, -0.045                       # the stone foot's top; the stone core's depth under the plaster
    Y0, CH = PLY - 0.04, 1.42                      # the plaster's lower edge (behind the foot); the chipped corner's top
    path = round_path(HW, HD, R)

    # ---- the stone foot: the old wall, 7 cm proud, its top edge worn round; open at the door
    foot = [(0.075, -0.3), (0.075, 0.0), (0.07, PLY - 0.07), (0.045, PLY - 0.015), (-0.01, PLY)]
    dl, dr = DU - 0.755, DU + 0.755
    band(Ru, [(dr, HD, 0.0, 1.0, 0.0)] + path + [(dl, HD, 0.0, 1.0, 0.0)], foot, RUBBLE, closed=False)
    for (u, s) in ((dl, 1), (dr, -1)):
        poly(Ru, [FA['front'](u, y, d) for d, y in foot] + [FA['front'](u, -0.3, 0.0)], RUBBLE, (s, 0, 0))

    # ---- the openings
    F = FA['front']
    YW0, YW1 = 1.3, 2.1
    wl = window(P, F, -1.7, YW0, YW1, 0.7, (0.34, 0.42), curtain=-1)
    wr = window(P, F, 1.7, YW0, YW1, 0.7, (0.42, 0.3))
    ws = window(P, FA['left'], -0.55, YW0, YW1, 0.7, (0.3, 0.42), curtain=1)      # (the side to the way up into the lane)

    # ---- where the plaster has come off, outlines (u, y) in each face's frame: a corner down to the foot, patches
    chip_f = [(-HW + R, Y0), (-2.02, Y0), (-2.1, 0.66), (-2.3, 0.74), (-2.36, 1.0), (-2.5, 1.06), (-2.56, 1.3), (-HW + R, CH)]    # the front's left end
    chip_s = [(HD - R, Y0), (HD - R, CH), (2.6, 1.5), (2.46, 1.2), (2.14, 1.12), (2.02, 0.84), (1.7, 0.74), (1.6, Y0)]           # the left side's front end
    back_b = [(0.5, Y0), (2.3, Y0), (2.22, 0.78), (2.02, 0.98), (1.98, 1.24), (1.76, 1.3), (1.7, 1.62), (1.44, 1.74), (1.16, 1.68), (1.1, 1.36), (0.84, 1.28), (0.8, 0.98), (0.6, 0.86)]
    right_b = [(-1.7, Y0), (0.1, Y0), (0.02, 0.62), (-0.24, 0.7), (-0.3, 0.92), (-0.6, 1.0), (-0.68, 1.24), (-0.96, 1.3), (-1.2, 1.2), (-1.26, 0.94), (-1.5, 0.84), (-1.56, 0.6)]
    front_b = [(1.86, Y0), (HW - 0.36, Y0), (2.38, 0.62), (2.2, 0.76), (1.98, 0.66)]
    for (side, p) in (('front', chip_f), ('left', chip_s), ('back', back_b), ('right', right_b), ('front', front_b)):
        f, us, ys = FA[side], [q[0] for q in p], [q[1] for q in p]
        lo = -HW - CORE if p is chip_f else min(us) - 0.1
        hi = HD + CORE if p is chip_s else max(us) + 0.1
        f.quad(Ru, lo, hi, min(ys) - 0.1, CH if p in (chip_f,) else max(ys) + 0.08, CORE, RUBBLE)
        if p is chip_f or p is chip_s:   # (the lip along the broken edge only: the corner's side is open)
            reveal(Pl, f, p[1:], 0.0, CORE, PLASTER_L, closed=False, mid=(-2.75, 0.5) if p is chip_f else (2.9, 0.5))
        else:
            reveal(Pl, f, p, 0.0, CORE, PLASTER_L)
    # three small vents under the lane side's cornice
    vents = []
    for u in (-0.32, 0.0, 0.32):
        h = [(u - 0.075, 2.42), (u + 0.075, 2.42), (u + 0.075, 2.57), (u - 0.075, 2.57)]
        reveal(Pl, FA['back'], h, 0.0, -0.16, shade(PLASTER, 0.62))
        FA['back'].quad(C, u - 0.075, u + 0.075, 2.42, 2.57, -0.16, INSIDE)
        vents.append(h)

    # ---- the plaster's skin on the four faces and the round corners (the rows shared, so the light rolls over the corner)
    rows = [Y0, 0.95, CH, 2.0, 2.5, TOP - 0.03]
    for side, f in FA.items():
        e = f.half - R
        L, Rr = [(-e, y) for y in rows], [(e, y) for y in rows]
        if side == 'front':     # (the chipped corner at its left end, the door's notch in its foot)
            out = [chip_f[1], (DU - DW, Y0), (DU - DW, 1.2), (DU - DW, DH), (DU + DW, DH), (DU + DW, 1.2), (DU + DW, Y0), front_b[0], *front_b[:1:-1], front_b[1]]
            out += Rr + [q for q in L[::-1] if q[1] >= CH] + chip_f[6:1:-1]
            holes = [wl, wr]
        elif side == 'left':
            out = [L[0], (-0.8, Y0), chip_s[7]] + chip_s[6:0:-1] + [q for q in Rr if q[1] > CH] + L[:0:-1]
            holes = [ws]
        elif side == 'back':
            out = [L[0], (-1.0, Y0), back_b[0], *back_b[:1:-1], back_b[1]] + Rr + L[:0:-1]
            holes = vents
        else:
            out = [L[0], right_b[0], *right_b[:1:-1], right_b[1], (1.4, Y0)] + Rr + L[:0:-1]
            holes = []
        nu = 4
        grid = [(-e + 2 * e * (i + 0.5 * (j % 2)) / nu, y) for j, y in enumerate((0.8, 1.3, 1.9, 2.6)) for i in range(nu + 1)]
        k = out.index(Rr[-1]) + 1
        out[k:k] = [(-e + 2 * e * i / nu, rows[-1]) for i in range(nu - 1, 0, -1)]
        skin(Pl, f, out, holes, PLASTER, grid)
    for c in range(4):
        arc = path[c * 3:c * 3 + 3]
        rr = rows if c != 3 else [y for y in rows if y >= CH]      # (corner 3, the front's left, is chipped up to CH)
        for a, b in zip(arc, arc[1:]):
            for y0, y1 in zip(rr, rr[1:]):
                poly(Pl, [at_path(a, 0, y0), at_path(b, 0, y0), at_path(b, 0, y1), at_path(a, 0, y1)], PLASTER, (a[2] + b[2], 0, a[3] + b[3]))
        if c == 3:              # (its under edge, over the bare stone)
            poly(Pl, [at_path(a, 0, CH) for a in arc] + [Vector((-HW + R, CH, HD + CORE)), Vector((-HW - CORE, CH, HD + CORE)), Vector((-HW - CORE, CH, HD - R))], PLASTER_L, (0, -1, 0))

    # ---- the cornice (a soft cove), the parapet, its dressed coping with a rounded nose, the roof
    band(Pl, path, [(0.0, TOP - 0.03), (0.035, TOP + 0.015), (0.075, TOP + 0.05), (0.075, TOP + 0.1), (0.0, TOP + 0.14), (0.0, 3.4)], PLASTER,
         cols=[PLASTER_L, PLASTER_L, PLASTER_L, PLASTER_L, PLASTER])
    band(S, path, [(0.0, 3.4), (0.055, 3.4), (0.07, 3.44), (0.05, 3.495), (0.0, 3.52), (-0.24, 3.52), (-0.29, 3.49), (-0.29, 3.42)], DRESSED)
    band(Pl, path, [(-0.25, 3.44), (-0.25, 3.07)], PLASTER)
    iw, il = HW - 0.25, HD - 0.25
    xs, zs = [-iw, -iw + 0.5, iw - 0.5, iw], [-il, -il + 0.5, il - 0.5, il]
    for i in range(3):
        for j in range(3):
            poly(Pl, [(xs[i], 3.07, zs[j]), (xs[i + 1], 3.07, zs[j]), (xs[i + 1], 3.07, zs[j + 1]), (xs[i], 3.07, zs[j + 1])], ROOF, (0, 1, 0))
    # the parapet's low domes, Kesh's sign on its houses: where they were
    for (u, s) in ((-HW / 2, 1), (HW / 2, 1), (HW / 2, -1)):
        lathe(Pl, [(0.70, 0.0), (0.69, 0.1), (0.59, 0.115), (0.52, 0.34), (0.3, 0.53), (0.0, 0.6)], 10, (u, 3.515, s * (HD - 0.12)), lambda j: PLASTER_L if j < 2 else PLASTER, sx=1.0, sz=0.5)
    # the roof's spouts: a clay half-pipe through the parapet, on the left side and to the lane
    for (f, u) in ((FA['left'], 1.55), (FA['back'], -1.9)):
        q = [(-0.075, 0.075), (-0.05, 0.0), (0.05, 0.0), (0.075, 0.075)]
        for j, (a, b) in enumerate(zip(q, q[1:])):
            o = (j - 1, -0.6 if j != 1 else -1)
            poly(S, [f(u + a[0], 3.08 + a[1], 0), f(u + b[0], 3.08 + b[1], 0), f(u + b[0], 3.05 + b[1], 0.3), f(u + a[0], 3.05 + a[1], 0.3)], CLAY, f.dir(*o))
            poly(S, [f(u + a[0] * 0.75, 3.092 + a[1], 0), f(u + b[0] * 0.75, 3.092 + b[1], 0), f(u + b[0] * 0.75, 3.062 + b[1], 0.3), f(u + a[0] * 0.75, 3.062 + a[1], 0.3)], CLAY_D, f.dir(-o[0], -o[1]))
        poly(C, [f(u + a, 3.08 + b, 0.004) for a, b in q], INSIDE, f.n)

    # ---- the dark of the house: five faces turned inward behind every opening, a slot of their own that the game puts in the
    # shadow map only (deserthouses2212.js darkM): the play camera passes through a house, and saw them black there. The
    # shadow map draws the faces turned from the sun, so without them the sun shone through the walls onto the reveals of
    # the shaded sides
    ix, iz, iy = HW - 0.4, HD - 0.4, 3.0
    c = [(-ix, -iz), (ix, -iz), (ix, iz), (-ix, iz)]
    for i in range(4):
        (x0, z0), (x1, z1) = c[i], c[(i + 1) % 4]
        poly(P.s['dark'], [(x0, 0.0, z0), (x1, 0.0, z1), (x1, iy, z1), (x0, iy, z0)], INSIDE, (-(x0 + x1), 0, -(z0 + z1)))
    poly(P.s['dark'], [(x, iy, z) for x, z in c], INSIDE, (0, -1, 0))

    # ---- the door: a deep reveal, posts, an old beam over it, the plank leaf ajar as it was
    dp = -0.34
    for s in (-1, 1):
        u = DU + s * DW
        poly(Pl, [F(u, 0, 0), F(u, DH, 0), F(u, DH, dp), F(u, 0, dp)], PLASTER_L, (-s, 0, 0))
        F.box(W, min(u, u + s * 0.13), max(u, u + s * 0.13), 0.0, DH, 0.0, 0.1, WOOD, drop='y- y+')
    poly(Pl, [F(DU - DW, DH, 0), F(DU + DW, DH, 0), F(DU + DW, DH, dp), F(DU - DW, DH, dp)], PLASTER_L, (0, -1, 0))
    F.quad(C, DU - DW, DU + DW, 0.0, DH, dp, INSIDE)
    poly(S, [F(DU - DW, 0.012, 0.02), F(DU + DW, 0.012, 0.02), F(DU + DW, 0.012, dp), F(DU - DW, 0.012, dp)], DRESSED, (0, 1, 0))
    F.box(W, DU - DW - 0.24, DU + DW + 0.24, DH, DH + 0.17, 0.0, 0.14, WOOD_L)
    D, no, ni, ne = leaf_frame(F, DU - DW + 0.035, 1, 0.55)
    LW, th, y0, y1 = 0.98, 0.05, 0.03, DH - 0.04
    for i in range(4):
        t0, t1 = LW * i / 4, LW * (i + 1) / 4 - (0.014 if i < 3 else 0)
        poly(W, [D(t0, y0, th), D(t1, y0, th), D(t1, y1, th), D(t0, y1, th)], shade(WOOD, (1.0, 1.08, 0.94, 1.04)[i]), no)
        if i < 3:
            poly(W, [D(t1, y0, th), D(t1 + 0.014, y0, th), D(t1 + 0.014, y1, th), D(t1, y1, th)], WOOD_D, no)
    poly(W, [D(0, y0, 0), D(LW, y0, 0), D(LW, y1, 0), D(0, y1, 0)], WOOD, ni)
    poly(W, [D(LW, y0, 0), D(LW, y0, th), D(LW, y1, th), D(LW, y1, 0)], WOOD_L, ne)
    poly(W, [D(0, y1, 0), D(LW, y1, 0), D(LW, y1, th), D(0, y1, th)], WOOD_L, (0, 1, 0))
    for y in (0.3, 1.42):
        batten(W, D, no, ne, 0.05, LW - 0.05, y, y + 0.12, th, th + 0.028, WOOD_L, WOOD_L, WOOD_D, WOOD)
    k = [D(LW - 0.13 + dx, 1.0 + dy, th + 0.05) for dx, dy in ((-0.035, 0), (0, -0.05), (0.035, 0), (0, 0.05))]    # (the iron pull)
    kb = [D(LW - 0.13 + dx, 1.0 + dy, th) for dx, dy in ((-0.045, 0), (0, -0.06), (0.045, 0), (0, 0.06))]
    poly(M, k, IRON, no)
    for i in range(4):
        poly(M, [kb[i], kb[(i + 1) % 4], k[(i + 1) % 4], k[i]], IRON, (k[i] + k[(i + 1) % 4]) / 2 - sum(k, Vector((0, 0, 0))) / 4)

    # ---- the yellow awning, its own: the cloth a little slack between the wall and its bar, a scalloped edge hanging over
    # the bar, its two posts with their knobs where they stood
    NU, NV, AW = 8, 3, 1.2
    zb, yb, zf, yf = -0.008, 2.69, 1.308, 2.21

    def cl(i, v):
        sag = 0.07 * math.sin(PI * v) * (1 + 0.25 * math.cos(4 * PI * i / NU))
        return F(DU - AW + 2 * AW * i / NU, yb + (yf - yb) * v - sag, zb + (zf - zb) * v)
    for i in range(NU):
        col = YELLOW if (i // 2) % 2 == 0 else CREAM
        for j in range(NV):
            q = [cl(i, j / NV), cl(i + 1, j / NV), cl(i + 1, (j + 1) / NV), cl(i, (j + 1) / NV)]
            poly(C, q, col, (0, 1, 0.3))
            poly(C, [p - Vector((0, 0.014, 0)) for p in q], shade(col, 0.86), (0, -1, -0.3))
        if i % 2 == 0:          # (one scallop a stripe)
            a, b = cl(i, 1), cl(i + 2, 1)
            pts = [(0.0, 0.0), (0.0, 0.1), (0.14, 0.17), (0.5, 0.2), (0.86, 0.17), (1.0, 0.1), (1.0, 0.0)]
            for (dz, kk, o) in ((0.02, 1.0, 1), (0.006, 0.84, -1)):
                poly(C, [a.lerp(b, t) + Vector((0, -d, dz + 0.02 * d)) for t, d in pts], shade(col, kk), (0, 0, o))
            poly(C, [a, b, b + Vector((0, 0, 0.02)), a + Vector((0, 0, 0.02))], col, (0, 1, 0))
    sweep(W, [tuple(F(DU - 1.2, yf - 0.035, zf - 0.03)), tuple(F(DU + 1.2, yf - 0.035, zf - 0.03))], 0.025, 4, WOOD_D, caps=True, rot=PI / 4)
    for s in (-1, 1):
        at = (DU + s * 1.15, 0, HD + 1.3)
        lathe(W, [(0.05, 0.0), (0.045, 0.12), (0.038, 2.2)], 6, at, lambda j: WOOD_D if j == 0 else WOOD)
        lathe(W, [(0.06, 2.2), (0.06, 2.24), (0.035, 2.255), (0.06, 2.3), (0.0, 2.345)], 6, at, lambda j: WOOD_D)

    # ---- the row of jars on the roof's back edge, its own: the three that were there, and a small one glazed teal
    zj = -HD + 0.7
    jar(S, -HW + 0.7, 3.07, zj, 1.06, JARS[0], shade(JARS[0], 0.8))
    jar(S, -HW + 1.32, 3.07, zj - 0.02, 0.98, JARS[1])
    jar(S, -HW + 1.95, 3.07, zj + 0.03, 1.06, JARS[2], shade(JARS[2], 1.18))
    jar(S, -HW + 2.48, 3.07, zj - 0.05, 0.74, GLAZE, shade(GLAZE, 1.15))
    P.spot('jars', (-HW + 1.5, 3.07, zj))
    return P


# ================================================================ the other houses of the town: one body, each with its own tone,
# openings, broken places and roof. Boxes and doors as desert1812/kesh.js has them
def foot_run(b):
    """A broken place at the foot, [(left, Y0), (right, Y0), then back over its top from right to left], as a wall's lower edge."""
    return [b[0], *b[:1:-1], b[1]]


def body(P, HW, HD, TOP, PLY, rows, grid_y, tones, door=None, holes=None, breaks=None, patches=None, chip=None, roof=True, nu=4, R=0.14, base=None, core='rubble', core_col=None, foot_slot=None, foot_col=None, low=-0.3):
    """The stone foot, the plaster's skin with its holes, the cornice, the parapet, the coping, the roof. holes, breaks (at
    the foot) and patches (free) by side; chip: (front outline, left side outline, its top): the front's left corner. base:
    an upper storey's lower edge (no foot)."""
    Pl, Ru, S, C = P.s['plaster'], P.s[core], P.stone, P.cloth
    rub = core_col or RUBBLE
    Ft, ftc = P.s[foot_slot or core], foot_col or RUBBLE
    pl, pll, rf = tones
    P.top = TOP
    FA = {k: Face(k, HW, HD) for k in ('front', 'back', 'right', 'left')}
    holes, breaks, patches, CORE, Y0 = holes or {}, breaks or {}, patches or {}, -0.045, base if base is not None else PLY - 0.04
    path = round_path(HW, HD, R)
    foot = None if base is not None else [(0.075, low), (0.075, 0.0), (0.07, PLY - 0.07), (0.045, PLY - 0.015), (-0.01, PLY)]
    if door:
        DU, DW, DH = door
    if door and foot:
        dl, dr = DU - DW - 0.13, DU + DW + 0.13
        band(Ft, [(dr, HD, 0.0, 1.0, 0.0)] + path + [(dl, HD, 0.0, 1.0, 0.0)], foot, ftc, closed=False)
        for (u, sg) in ((dl, 1), (dr, -1)):
            poly(Ft, [FA['front'](u, y, d) for d, y in foot] + [FA['front'](u, low, 0.0)], ftc, (sg, 0, 0))
    elif foot:
        band(Ft, path, foot, ftc)
    CH = chip[2] if chip else 0
    for side, f in FA.items():
        for p in breaks.get(side, []) + patches.get(side, []):
            us, ys = [q[0] for q in p], [q[1] for q in p]
            f.quad(Ru, min(us) - 0.1, max(us) + 0.1, min(ys) - 0.1, max(ys) + 0.08, CORE, rub)
            reveal(Pl, f, p, 0.0, CORE, pll)
        if chip and side in ('front', 'left'):
            p = chip[0] if side == 'front' else chip[1]
            us, ys = [q[0] for q in p], [q[1] for q in p]
            f.quad(Ru, -HW - CORE if side == 'front' else min(us) - 0.1, HD + CORE if side == 'left' else max(us) + 0.1, min(ys) - 0.1, CH if side == 'front' else max(ys) + 0.08, CORE, rub)
            reveal(Pl, f, p[1:], 0.0, CORE, pll, closed=False, mid=(-HW + 0.05, 0.5) if side == 'front' else (HD - 0.05, 0.5))
        e = f.half - R
        L, Rr = [(-e, y) for y in rows], [(e, y) for y in rows]
        low = [foot_run(b) for b in breaks.get(side, [])]
        if side == 'front' and door:
            low.append([(DU - DW, Y0), (DU - DW, 1.2), (DU - DW, DH), (DU + DW, DH), (DU + DW, 1.2), (DU + DW, Y0)])
        if side == 'front' and chip:
            out = [chip[0][1]]
        else:
            out = [L[0]]
        for run in sorted(low, key=lambda q: q[0][0]):
            if run[0][0] - out[-1][0] > 1.3:
                out.append(((run[0][0] + out[-1][0]) / 2, Y0))
            out += run
        end = chip[1][7][0] if side == 'left' and chip else e
        if end - out[-1][0] > 1.3:
            out.append(((end + out[-1][0]) / 2, Y0))
        if side == 'left' and chip:
            out += [chip[1][7]] + chip[1][6:0:-1] + [q for q in Rr if q[1] > CH]
        else:
            out += Rr
        k = len(out)
        out += [(-e + 2 * e * i / nu, rows[-1]) for i in range(nu - 1, 0, -1)]
        out += [q for q in L[::-1] if q[1] >= CH] + chip[0][6:1:-1] if side == 'front' and chip else L[:0:-1]
        grid = [(-e + 2 * e * (i + 0.5 * (j % 2)) / nu, y) for j, y in enumerate(grid_y) for i in range(nu + 1)]
        skin(Pl, f, out, holes.get(side, []) + patches.get(side, []), pl, grid)
    for c in range(4):
        arc = path[c * 3:c * 3 + 3]
        rr = rows if c != 3 or not chip else [y for y in rows if y >= CH]
        for a, b in zip(arc, arc[1:]):
            for y0, y1 in zip(rr, rr[1:]):
                poly(Pl, [at_path(a, 0, y0), at_path(b, 0, y0), at_path(b, 0, y1), at_path(a, 0, y1)], pl, (a[2] + b[2], 0, a[3] + b[3]))
        if c == 3 and chip:
            poly(Pl, [at_path(a, 0, CH) for a in arc] + [Vector((-HW + R, CH, HD + CORE)), Vector((-HW - CORE, CH, HD + CORE)), Vector((-HW - CORE, CH, HD - R))], pll, (0, -1, 0))
    band(Pl, path, [(0.0, TOP - 0.03), (0.035, TOP + 0.015), (0.075, TOP + 0.05), (0.075, TOP + 0.1), (0.0, TOP + 0.14), (0.0, TOP + 0.5)], pl, cols=[pll, pll, pll, pll, pl])
    t = TOP + 0.5
    band(S, path, [(0.0, t), (0.055, t), (0.07, t + 0.04), (0.05, t + 0.095), (0.0, t + 0.12), (-0.24, t + 0.12), (-0.29, t + 0.09), (-0.29, t + 0.02)], DRESSED)
    band(Pl, path, [(-0.25, t + 0.04), (-0.25, TOP + 0.17)], pl)
    if roof:
        iw, il, ry = HW - 0.25, HD - 0.25, TOP + 0.17
        xs, zs = [-iw, -iw + 0.5, iw - 0.5, iw], [-il, -il + min(0.5, il * 0.6), il - min(0.5, il * 0.6), il]
        for i in range(3):
            for j in range(3):
                poly(Pl, [(xs[i], ry, zs[j]), (xs[i + 1], ry, zs[j]), (xs[i + 1], ry, zs[j + 1]), (xs[i], ry, zs[j + 1])], rf, (0, 1, 0))
    # (the dark of the house: for the shadow map only; flat_house)
    k = min(0.4, HD * 0.45)
    ix, iz, iy, i0 = HW - k, HD - k, TOP + 0.1, base or 0.0
    c = [(-ix, -iz), (ix, -iz), (ix, iz), (-ix, iz)]
    for i in range(4):
        (x0, z0), (x1, z1) = c[i], c[(i + 1) % 4]
        poly(P.s['dark'], [(x0, i0, z0), (x1, i0, z1), (x1, iy, z1), (x0, iy, z0)], INSIDE, (-(x0 + x1), 0, -(z0 + z1)))
    poly(P.s['dark'], [(x, iy, z) for x, z in c], INSIDE, (0, -1, 0))
    return FA


def pdome(P, u, z, y, tones, sz=0.5):
    lathe(P.s['plaster'], [(0.70, 0.0), (0.69, 0.1), (0.59, 0.115), (0.52, 0.34), (0.3, 0.53), (0.0, 0.6)], 10, (u, y, z), lambda j: tones[1] if j < 2 else tones[0], sx=1.0, sz=sz)


def spout(P, f, u, y):
    q = [(-0.075, 0.075), (-0.05, 0.0), (0.05, 0.0), (0.075, 0.075)]
    for j, (a, b) in enumerate(zip(q, q[1:])):
        o = (j - 1, -0.6 if j != 1 else -1)
        poly(P.stone, [f(u + a[0], y + a[1], 0), f(u + b[0], y + b[1], 0), f(u + b[0], y - 0.03 + b[1], 0.3), f(u + a[0], y - 0.03 + a[1], 0.3)], CLAY, f.dir(*o))
        poly(P.stone, [f(u + a[0] * 0.75, y + 0.012 + a[1], 0), f(u + b[0] * 0.75, y + 0.012 + b[1], 0), f(u + b[0] * 0.75, y - 0.018 + b[1], 0.3), f(u + a[0] * 0.75, y - 0.018 + a[1], 0.3)], CLAY_D, f.dir(-o[0], -o[1]))
    poly(P.cloth, [f(u + a, y + b, 0.004) for a, b in q], INSIDE, f.n)


def vent(P, f, u, y, col):
    h = [(u - 0.075, y), (u + 0.075, y), (u + 0.075, y + 0.15), (u - 0.075, y + 0.15)]
    reveal(P.s['plaster'], f, h, 0.0, -0.16, shade(col, 0.62))
    f.quad(P.cloth, u - 0.075, u + 0.075, y, y + 0.15, -0.16, INSIDE)
    return h


def door_leaf(P, F, DU, DW, DH, light, wood=None, sill=0.0):
    """The door: a deep reveal, posts, an old beam over it, the plank leaf ajar as it was."""
    Pl, S, W, C, M, dp = P.s['plaster'], P.stone, P.wood, P.cloth, P.metal, -0.34
    w0, w1, w2 = wood or (WOOD, WOOD_D, WOOD_L)
    for s in (-1, 1):
        u = DU + s * DW
        poly(Pl, [F(u, 0, 0), F(u, DH, 0), F(u, DH, dp), F(u, 0, dp)], light, F.dir(-s))
        F.box(W, min(u, u + s * 0.13), max(u, u + s * 0.13), 0.0, DH, 0.0, 0.1, w0, drop='y- y+')
    poly(Pl, [F(DU - DW, DH, 0), F(DU + DW, DH, 0), F(DU + DW, DH, dp), F(DU - DW, DH, dp)], light, (0, -1, 0))
    F.quad(C, DU - DW, DU + DW, 0.0, DH, dp, INSIDE)
    poly(S, [F(DU - DW, sill + 0.012, 0.02), F(DU + DW, sill + 0.012, 0.02), F(DU + DW, sill + 0.012, dp), F(DU - DW, sill + 0.012, dp)], DRESSED, (0, 1, 0))
    F.box(W, DU - DW - 0.24, DU + DW + 0.24, DH, DH + 0.17, 0.0, 0.14, w2)
    D, no, ni, ne = leaf_frame(F, DU - DW + 0.035, 1, 0.55)
    LW, th, y0, y1 = 0.98, 0.05, sill + 0.03, DH - 0.04
    for i in range(4):
        t0, t1 = LW * i / 4, LW * (i + 1) / 4 - (0.014 if i < 3 else 0)
        poly(W, [D(t0, y0, th), D(t1, y0, th), D(t1, y1, th), D(t0, y1, th)], shade(w0, (1.0, 1.08, 0.94, 1.04)[i]), no)
        if i < 3:
            poly(W, [D(t1, y0, th), D(t1 + 0.014, y0, th), D(t1 + 0.014, y1, th), D(t1, y1, th)], w1, no)
    poly(W, [D(0, y0, 0), D(LW, y0, 0), D(LW, y1, 0), D(0, y1, 0)], w0, ni)
    poly(W, [D(LW, y0, 0), D(LW, y0, th), D(LW, y1, th), D(LW, y1, 0)], w2, ne)
    poly(W, [D(0, y1, 0), D(LW, y1, 0), D(LW, y1, th), D(0, y1, th)], w2, (0, 1, 0))
    for y in (0.3, 1.42):
        batten(W, D, no, ne, 0.05, LW - 0.05, y, y + 0.12, th, th + 0.028, w2, w2, w1, w0)
    k = [D(LW - 0.13 + dx, 1.0 + dy, th + 0.05) for dx, dy in ((-0.035, 0), (0, -0.05), (0.035, 0), (0, 0.05))]
    kb = [D(LW - 0.13 + dx, 1.0 + dy, th) for dx, dy in ((-0.045, 0), (0, -0.06), (0.045, 0), (0, 0.06))]
    poly(M, k, IRON, no)
    for i in range(4):
        poly(M, [kb[i], kb[(i + 1) % 4], k[(i + 1) % 4], k[i]], IRON, (k[i] + k[(i + 1) % 4]) / 2 - sum(k, Vector((0, 0, 0))) / 4)


def awning(P, F, DU, HD, c0, c1):
    """The cloth a little slack between the wall and its bar, a scalloped edge over the bar, two posts where they stood."""
    C, W, NU, NV, AW = P.cloth, P.wood, 8, 3, 1.2
    zb, yb, zf, yf = -0.008, 2.69, 1.308, 2.21

    def cl(i, v):
        sag = 0.07 * math.sin(PI * v) * (1 + 0.25 * math.cos(4 * PI * i / NU))
        return F(DU - AW + 2 * AW * i / NU, yb + (yf - yb) * v - sag, zb + (zf - zb) * v)
    for i in range(NU):
        col = c0 if (i // 2) % 2 == 0 else c1
        for j in range(NV):
            q = [cl(i, j / NV), cl(i + 1, j / NV), cl(i + 1, (j + 1) / NV), cl(i, (j + 1) / NV)]
            poly(C, q, col, (0, 1, 0.3))
            poly(C, [p - Vector((0, 0.014, 0)) for p in q], shade(col, 0.86), (0, -1, -0.3))
        if i % 2 == 0:
            a, b = cl(i, 1), cl(i + 2, 1)
            pts = [(0.0, 0.0), (0.0, 0.1), (0.14, 0.17), (0.5, 0.2), (0.86, 0.17), (1.0, 0.1), (1.0, 0.0)]
            for (dz, kk, o) in ((0.02, 1.0, 1), (0.006, 0.84, -1)):
                poly(C, [a.lerp(b, t) + Vector((0, -d, dz + 0.02 * d)) for t, d in pts], shade(col, kk), (0, 0, o))
            poly(C, [a, b, b + Vector((0, 0, 0.02)), a + Vector((0, 0, 0.02))], col, (0, 1, 0))
    sweep(W, [tuple(F(DU - 1.2, yf - 0.035, zf - 0.03)), tuple(F(DU + 1.2, yf - 0.035, zf - 0.03))], 0.025, 4, WOOD_D, caps=True, rot=PI / 4)
    for s in (-1, 1):
        at = (DU + s * 1.15, 0, HD + 1.3)
        lathe(W, [(0.05, 0.0), (0.045, 0.12), (0.038, 2.2)], 6, at, lambda j: WOOD_D if j == 0 else WOOD)
        lathe(W, [(0.06, 2.2), (0.06, 2.24), (0.035, 2.255), (0.06, 2.3), (0.0, 2.345)], 6, at, lambda j: WOOD_D)


def mirror(P):
    """The piece's left and right swapped."""
    for s in P.s.values():
        s.v = [(-x, y, z) for (x, y, z) in s.v]
        s.f = [f[::-1] for f in s.f]


# ---------------------------------------------------------------- S39, the keyhole house on the beach (HOUSES[0], Brosk's store, the old BAR)
def keyhole_house():
    P = House('keyholeHouse')
    HW, HD, TOP, PLY = 3.2, 0.85, 4.8, 0.86
    pl = T39 = ('#e6c2a0', '#f0d6bc', '#cfb395')     # a dusty peach
    DU, DW, DH = -1.2, 0.625, 1.86
    F, Fl = Face('front', HW, HD), Face('left', HW, HD)
    Y0 = PLY - 0.04
    # its three windows upstairs, in their places; the middle one low and wide, over the old BAR board
    w1 = window(P, F, -2.6, 3.2, 4.0, 0.66, (('in', 0.3), 0.32), cols=REDS, light=T39[1])
    w2 = window(P, F, -1.2, 3.68, 4.12, 0.7, (('in', 0.5), 0.4), cols=REDS, light=T39[1])
    w3 = window(P, F, 1.6, 3.2, 4.0, 0.7, (0.34, 0.45), curtain=1, cols=REDS, light=T39[1])
    CH = 1.86
    chip = ([(-HW + 0.14, Y0), (-2.34, Y0), (-2.4, 1.02), (-2.56, 1.1), (-2.6, 1.36), (-2.8, 1.44), (-2.86, 1.72), (-HW + 0.14, CH)],
            [(HD - 0.14, Y0), (HD - 0.14, CH), (0.5, 1.94), (0.42, 1.6), (0.16, 1.5), (0.1, 1.22), (-0.16, 1.1), (-0.24, Y0)], CH)
    rb = [(-0.5, Y0), (0.4, Y0), (0.32, 1.1), (0.14, 1.16), (0.06, 1.5), (-0.2, 1.56), (-0.3, 1.24), (-0.46, 1.14)]
    FA = body(P, HW, HD, TOP, PLY, [Y0, 1.35, CH, 2.5, 3.2, 3.9, 4.4, TOP - 0.03], (1.2, 1.7, 2.3, 2.85, 3.6, 4.4), pl, door=(DU, DW, DH),
              holes={'front': [w1, w2, w3]}, breaks={'right': [rb]}, chip=chip)
    for (u, z) in ((-HW / 2, HD - 0.12), (HW / 2, HD - 0.12), (HW / 2, -HD + 0.25)):
        pdome(P, u, z, TOP + 0.615, pl, 0.5 if z > 0 else 0.36)
    spout(P, Fl, 0.0, TOP + 0.18)
    door_leaf(P, F, DU, DW, DH, T39[1])
    awning(P, F, DU, HD, '#c84a3a', CREAM)
    for (k, s, g) in ((0, 1.0, 0.8), (1, 0.98, None), (2, 1.0, 1.18)):
        jar(P.stone, -HW + 0.7 + 0.6 * k, TOP + 0.17, -HD + 0.7, s * 0.94, JARS[k], shade(JARS[k], g) if g else None)
    return P


# ---------------------------------------------------------------- building 27, back to back with it, on the lane (HOUSES[1], Lumi the weaver's)
def lane_house():
    P = House('laneHouse')
    HW, HD, TOP, PLY = 3.2, 2.2, 2.5, 0.44
    pl = ('#e0c58e', '#efdcb4', '#cfb98c')            # a pale ochre
    DU, DW, DH = 0.6, 0.625, 1.86
    Y0, CH = PLY - 0.04, 1.42
    # (built with left and right swapped: the corner by the way up from the plaza is its right one)
    F, Fl, Fr = Face('front', HW, HD), Face('left', HW, HD), Face('right', HW, HD)
    w1 = window(P, F, 2.1, 1.3, 2.1, 0.7, (('in', 0.42), 0.36), cols=BLUES, light=pl[1])
    w2 = window(P, F, 0.8, 1.3, 2.1, 0.7, (('in', 0.3), 0.4), cols=BLUES, curtain=1, light=pl[1])
    ws = window(P, Fl, -0.35, 1.3, 2.05, 0.66, (0.34, 0.5), cols=BLUES, light=pl[1])
    chip = ([(-HW + 0.14, Y0), (-2.2, Y0), (-2.3, 0.7), (-2.52, 0.76), (-2.6, 1.0), (-2.84, 1.08), (-2.9, 1.3), (-HW + 0.14, CH)],
            [(HD - 0.14, Y0), (HD - 0.14, CH), (1.84, 1.5), (1.7, 1.22), (1.44, 1.14), (1.36, 0.86), (1.06, 0.76), (0.98, Y0)], CH)
    rb = [(-0.9, Y0), (0.7, Y0), (0.62, 0.7), (0.36, 0.78), (0.3, 1.06), (-0.02, 1.14), (-0.12, 1.44), (-0.44, 1.5), (-0.52, 1.18), (-0.74, 1.08), (-0.8, 0.72)]
    vents = [vent(P, Fr, u, 2.08, pl[0]) for u in (-1.5, -1.18, -0.86)]
    FA = body(P, HW, HD, TOP, PLY, [Y0, 0.95, CH, 2.0, TOP - 0.03], (0.8, 1.25, 1.75, 2.25), pl, door=(-DU, DW, DH),
              holes={'front': [w1, w2], 'left': [ws], 'right': vents}, breaks={'right': [rb]}, chip=chip)
    for (u, z) in ((HW / 2, HD - 0.12), (-HW / 2, HD - 0.12), (-HW / 2, -HD + 0.25)):
        pdome(P, u, z, TOP + 0.615, pl, 0.5 if z > 0 else 0.36)
    spout(P, Fl, 1.2, TOP + 0.18)
    mirror(P)
    door_leaf(P, F, DU, DW, DH, pl[1])
    # its own: one of Lumi's rugs airing over the parapet, in her loom's stripes
    u0, u1, t = 1.62, 2.72, TOP + 0.625
    prof = [(-0.36, t - 0.3), (-0.33, t + 0.008), (0.0, t + 0.02), (0.075, t - 0.01), (0.095, t - 0.13)] + [(0.1, t - 0.13 - 0.14 * i) for i in range(1, 7)]
    RUG = ['#c8503e', CREAM, '#c8503e', '#e0a848', '#2f7a9a', CREAM, '#2f7a9a', '#c8503e', '#e0a848', '#c8503e']
    for j in range(len(prof) - 1):
        (d0, y0), (d1, y1) = prof[j], prof[j + 1]
        poly(P.cloth, [F(u0, y0, d0), F(u1, y0, d0), F(u1, y1, d1), F(u0, y1, d1)], RUG[j], F.dir(0, d1 - d0 + 1e-3, y0 - y1) if j else F.dir(0, 0.2, -1))
        if j > 2:
            for (u, o) in ((u0, -1), (u1, 1)):
                poly(P.cloth, [F(u, y0, d0), F(u, y1, d1), F(u, y1, 0.0), F(u, y0, 0.0)], shade(RUG[j], 0.8), F.dir(o))
    yl, n = prof[-1][1], 8
    for i in range(n):
        a = u0 + (u1 - u0) * i / n
        b = a + (u1 - u0) / n
        poly(P.cloth, [F(a, yl, 0.1), F(b, yl, 0.1), F((a + b) / 2, yl - 0.09, 0.1)], CREAM, F.n)
    for (k, s, g) in ((0, 1.0, 0.8), (1, 0.98, None), (2, 1.0, 1.18)):
        jar(P.stone, -HW + 0.7 + 0.62 * k, TOP + 0.17, -HD + 0.75, s, JARS[k], shade(JARS[k], g) if g else None)
    return P


# ---------------------------------------------------------------- S38, Baldino's tall house on the terrace (kesh.js BALDINO)
FADED = ('#6f98a6', '#557a88', '#8db2bd')     # (its blue, bleached: nobody has painted it since he left)
ASH, ASH_L = '#dfd9cd', '#d9d1c2'             # its stone, a painted texture of large calm blocks


def shut_window(P, F, u, y0, y1, w, light, cols, slot='plaster', askew=0.0):
    """A window behind its two closed shutters, set 9 cm into the wall; askew: the right leaf hanging from its upper hinge."""
    W, S = P.wood, P.stone
    u0, u1, dp = u - w / 2, u + w / 2, -0.09
    hole = [(u0, y0), (u1, y0), (u1, y1), (u0, y1)]
    reveal(P.s[slot], F, hole, 0.0, dp, light)
    F.quad(P.cloth, u0, u1, y0, y1, dp, INSIDE)
    T0, T1, T2 = cols
    for k in (0, 1):
        a, b, an = (u0 + 0.008, u - 0.006, 0.0) if k == 0 else (u + 0.006, u1 - 0.008, askew)
        ya, yb, px, py = y0 + 0.012, y1 - 0.012, b, y1 - 0.06      # (the hinge it hangs from)
        c, sn = math.cos(an), math.sin(an)

        def Q(x, y, d):
            dx, dy = x - px, y - py
            return F(px + dx * c - dy * sn, py + dx * sn + dy * c, d)
        d0, d1, m = dp + 0.004, -0.035 + (0.05 if an else 0.0), (a + b) / 2
        for (x0, x1, col) in ((a, m - 0.006, T0), (m - 0.006, m + 0.006, T1), (m + 0.006, b, shade(T0, 1.06))):
            poly(W, [Q(x0, ya, d1), Q(x1, ya, d1), Q(x1, yb, d1), Q(x0, yb, d1)], col, F.n)
        for (x, sg) in (((b, 1), (a, -1)) if an else (((b, 1),) if k == 0 else ())):
            poly(W, [Q(x, ya, d0), Q(x, yb, d0), Q(x, yb, d1), Q(x, ya, d1)], T1, F.dir(sg))
        if an:
            poly(W, [Q(a, ya, d0), Q(b, ya, d0), Q(b, ya, d1), Q(a, ya, d1)], T1, (0, -1, 0))
        for y in (ya + 0.11, yb - 0.19):
            t = d1 + 0.02
            poly(W, [Q(a + 0.02, y, t), Q(b - 0.02, y, t), Q(b - 0.02, y + 0.08, t), Q(a + 0.02, y + 0.08, t)], T2, F.n)
            poly(W, [Q(a + 0.02, y + 0.08, d1), Q(b - 0.02, y + 0.08, d1), Q(b - 0.02, y + 0.08, t), Q(a + 0.02, y + 0.08, t)], T2, (0, 1, 0))
            poly(W, [Q(a + 0.02, y, d1), Q(b - 0.02, y, d1), Q(b - 0.02, y, t), Q(a + 0.02, y, t)], T1, (0, -1, 0))
    a, b = u0 - 0.1, u1 + 0.1
    prof = [(0.0, y0 - 0.095), (0.085, y0 - 0.085), (0.11, y0 - 0.03), (0.09, y0 + 0.004), (0.0, y0 + 0.012)]
    outs = [(0, -1, 0), F.dir(0, -0.3, 1), F.dir(0, 0.5, 1), (0, 1, 0)]
    for j in range(4):
        (e0, h0), (e1, h1) = prof[j], prof[j + 1]
        poly(S, [F(a, h0, e0), F(b, h0, e0), F(b, h1, e1), F(a, h1, e1)], DRESSED, outs[j])
    for (e, sg) in ((a, -1), (b, 1)):
        poly(S, [F(e, h, d) for (d, h) in prof], DRESSED, F.dir(sg))
    F.box(W, u0 - 0.13, u1 + 0.13, y1, y1 + 0.13, 0.0, 0.03, WOOD_L)
    return hole


def quoins(P, HW, HD, R, y0, y1, n, long=0.62, short=0.36, col=ASH_L):
    """Dressed corner stones, long and short in turn, 2 cm proud, on the four corners."""
    S, d = P.stone, 0.022
    h = (y1 - y0) / n
    for c, (sx, sz) in enumerate(((1, 1), (1, -1), (-1, -1), (-1, 1))):
        for k in range(n):
            lx, lz = (long, short) if (k + c) % 2 else (short, long)
            a, b = y0 + h * k + 0.008, y0 + h * (k + 1) - 0.008
            t = shade(col, (1.0, 0.965, 1.02, 0.985, 0.95)[(k * 2 + c * 3) % 5])
            pts = [(HW - lx, HD), (HW - lx, HD + d), (HW - R * 0.6, HD + d), (HW + d, HD - R * 0.6), (HW + d, HD - lz), (HW, HD - lz)]
            pts = [(sx * x, sz * z) for x, z in pts]
            outs = [(-sx, 0, 0), (0, 0, sz), (sx, 0, sz), (sx, 0, 0), (0, 0, -sz)]
            for i in range(5):
                (xa, za), (xb, zb) = pts[i], pts[i + 1]
                poly(S, [(xa, a, za), (xb, a, zb), (xb, b, zb), (xa, b, za)], t, outs[i])
            poly(S, [(x, b, z) for x, z in pts] + [(sx * (HW - R), b, sz * (HD - R))], t, (0, 1, 0))


def baldino_house():
    P = House('baldinoHouse')
    HW = HD = 3.1
    TOP, STR, PLY, R = 5.7, 3.02, 0.44, 0.09
    As, S, W = P.s['ashlar'], P.stone, P.wood
    pl = ('#e9dcc2', '#f3e9d4', '#cdbd9f')            # cream, on the upper storey only
    FA = {k: Face(k, HW, HD) for k in ('front', 'back', 'right', 'left')}
    F = FA['front']
    Y1, Y2, w = 1.6, 4.016, 0.7
    # ---- the ten windows where they were: his workroom's shutters open, the others closed; one leaf hangs by a hinge
    lo = {'front': [window(P, F, -1.9, Y1, Y1 + 0.8, w, (0.36, 0.5), cols=FADED, light=shade(ASH, 1.06)),
                    shut_window(P, F, 1.9, Y1, Y1 + 0.8, w, ASH, FADED, 'ashlar')]}
    up = {'front': [shut_window(P, F, -1.4, Y2, Y2 + 0.8, w, pl[1], FADED), shut_window(P, F, 1.4, Y2, Y2 + 0.8, w, pl[1], FADED, askew=0.12)]}
    for k in ('left', 'right', 'back'):
        lo[k] = [shut_window(P, FA[k], 0.9, Y1, Y1 + 0.8, w, ASH, FADED, 'ashlar')]
        up[k] = [shut_window(P, FA[k], -0.6, Y2, Y2 + 0.8, w, pl[1], FADED)]
    # ---- the ground storey: large calm stone, a foot, quoins
    path = round_path(HW, HD, R)
    DU, DW, DH = 0.0, 0.625, 2.12
    foot = [(0.075, -1.5), (0.075, 0.0), (0.07, PLY - 0.07), (0.045, PLY - 0.015), (-0.01, PLY)]
    dl, dr = DU - DW - 0.13, DU + DW + 0.13
    band(As, [(dr, HD, 0.0, 1.0, 0.0)] + path + [(dl, HD, 0.0, 1.0, 0.0)], foot, ASH, closed=False)
    for (u, sg) in ((dl, 1), (dr, -1)):
        poly(As, [F(u, y, d) for d, y in foot] + [F(u, -1.5, 0.0)], ASH, (sg, 0, 0))
    poly(As, [F(dl, -1.5, 0.02), F(dr, -1.5, 0.02), F(dr, 0.0, 0.02), F(dl, 0.0, 0.02)], ASH, F.n)      # (under the step)
    rows = [PLY - 0.04, 1.2, 2.0, STR - 0.02]
    for side, f in FA.items():
        e = f.half - R
        out = [(-e, rows[0])]
        if side == 'front':
            out += [(DU - DW, rows[0]), (DU - DW, 1.2), (DU - DW, DH), (DU + DW, DH), (DU + DW, 1.2), (DU + DW, rows[0])]
        else:
            out += [(0.0, rows[0])]
        out += [(e, y) for y in rows] + [(e * 0.5, rows[-1]), (0.0, rows[-1]), (-e * 0.5, rows[-1])] + [(-e, y) for y in rows[:0:-1]]
        grid = [(-e + 2 * e * (i + 0.5 * (j % 2)) / 4, y) for j, y in enumerate((0.8, 1.4, 2.0, 2.72)) for i in range(5)]
        skin(As, f, out, lo[side], ASH, grid)
    for c in range(4):
        arc = path[c * 3:c * 3 + 3]
        for a, b in zip(arc, arc[1:]):
            for y0, y1 in zip(rows, rows[1:]):
                poly(As, [at_path(a, 0, y0), at_path(b, 0, y0), at_path(b, 0, y1), at_path(a, 0, y1)], ASH, (a[2] + b[2], 0, a[3] + b[3]))
    quoins(P, HW, HD, R, PLY, STR - 0.05, 6)
    band(S, path, [(0.0, STR - 0.07), (0.07, STR - 0.05), (0.085, STR), (0.07, STR + 0.06), (0.0, STR + 0.1)], DRESSED)      # the string course
    # ---- the upper storey: cream plaster, worn off down to the string course in a field a side
    Y = STR + 0.06
    fields = {'front': [[(-3.0, Y), (-2.0, Y), (-2.06, 3.5), (-2.28, 3.56), (-2.32, 3.94), (-2.56, 4.02), (-2.62, 4.4), (-2.86, 4.46), (-2.92, 4.0)]],
              'right': [[(0.5, Y), (2.5, Y), (2.44, 3.36), (2.2, 3.46), (2.12, 3.86), (1.8, 3.94), (1.74, 4.2), (1.46, 4.26), (1.12, 4.16), (1.04, 3.86), (0.72, 3.84), (0.62, 3.46)]],
              'back': [[(-2.4, Y), (-0.9, Y), (-0.96, 3.42), (-1.2, 3.5), (-1.28, 3.8), (-1.66, 3.9), (-1.98, 3.8), (-2.06, 3.52), (-2.34, 3.42)]],
              'left': [[(1.2, Y), (2.7, Y), (2.62, 3.5), (2.36, 3.58), (2.28, 4.0), (1.96, 4.1), (1.7, 3.98), (1.62, 3.6), (1.3, 3.5)]]}
    body(P, HW, HD, TOP, 0, [Y, 3.6, 4.2, 4.9, TOP - 0.03], (3.4, 3.8, 4.5, 5.2), pl, holes=up, breaks=fields, R=R, base=Y, core='ashlar', core_col=shade(ASH, 0.97))
    for (u, z) in ((-1.55, 1), (1.55, 1), (-1.55, -1)):
        pdome(P, u, z * (HD - 0.12), TOP + 0.615, pl)
    # ---- the door, shut: its leaf where his board hangs on it (ihomes.js 'kesh-baldino'), the frame proud of it; the step
    for s in (-1, 1):
        u = DU + s * DW
        F.box(W, min(u - s * 0.03, u + s * 0.13), max(u - s * 0.03, u + s * 0.13), 0.0, DH, 0.0, 0.18, WOOD, drop='y- y+')
    F.box(W, DU - DW - 0.22, DU + DW + 0.22, DH, DH + 0.18, 0.0, 0.22, WOOD_L)
    for i in range(5):
        x0, x1 = DU - DW + 2 * DW * i / 5, DU - DW + 2 * DW * (i + 1) / 5
        poly(W, [F(x0, 0, 0.055), F(x1 - 0.014, 0, 0.055), F(x1 - 0.014, DH, 0.055), F(x0, DH, 0.055)], shade(WOOD_D, (1.0, 1.1, 0.95, 1.06, 0.98)[i]), F.n)
        poly(W, [F(x1 - 0.014, 0, 0.055), F(x1, 0, 0.055), F(x1, DH, 0.055), F(x1 - 0.014, DH, 0.055)], shade(WOOD_D, 0.6), F.n)
    poly(S, [F(-0.85, 0.1, 0.0), F(0.85, 0.1, 0.0), F(0.85, 0.1, 0.59), F(-0.85, 0.1, 0.59)], DRESSED, (0, 1, 0))
    c = [F(-0.85, 0, 0.0), F(-0.85, 0, 0.59), F(0.85, 0, 0.59), F(0.85, 0, 0.0)]
    for i, o in enumerate((F.dir(-1), F.n, F.dir(1))):
        a, b = c[i], c[i + 1]
        poly(S, [a + Vector((0, -0.12, 0)), b + Vector((0, -0.12, 0)), b + Vector((0, 0.1, 0)), a + Vector((0, 0.1, 0))], shade(DRESSED, 0.94), o)
    for k in range(2):
        jar(S, -HW + 0.8 + 0.62 * k, TOP + 0.17, HD - 0.7, 1.0, JARS[k], shade(JARS[k], 0.8) if k == 0 else None)
    return P


def step(P, F, u, hw, d, top, low):
    """A dressed step before a door."""
    S = P.stone
    poly(S, [F(u - hw, top, 0), F(u + hw, top, 0), F(u + hw, top, d - 0.03), F(u - hw, top, d - 0.03)], DRESSED, (0, 1, 0))
    poly(S, [F(u - hw, top, d - 0.03), F(u + hw, top, d - 0.03), F(u + hw, top - 0.03, d), F(u - hw, top - 0.03, d)], DRESSED, F.dir(0, 1, 1))
    poly(S, [F(u - hw, low, d), F(u + hw, low, d), F(u + hw, top - 0.03, d), F(u - hw, top - 0.03, d)], shade(DRESSED, 0.94), F.n)
    for sg in (-1, 1):
        poly(S, [F(u + sg * hw, low, 0), F(u + sg * hw, low, d), F(u + sg * hw, top - 0.03, d), F(u + sg * hw, top, d - 0.03), F(u + sg * hw, top, 0)], shade(DRESSED, 0.94), F.dir(sg))


# ---------------------------------------------------------------- S36, the granite house (the kit's graniteHouse, desert1812kit_poly.py):
# its keyhole door, its lattice gate and its two corner caps are the kit's own faces; its walls, bands, roof and window
# made again on the same planes: rounded corners, bevelled bands, the window set in, one soft shading over the wall
def granite_house():
    import desert1812kit_poly as K
    kit153_poly.KINDS = KINDS                        # (its import adds its own slot)
    G = K.k_granite_house()
    P = House('graniteHouse')
    HW, HD, H, R = 4.05, 2.45, 3.2, 0.1
    DX0, DX1, DY1 = 2.1, 3.7, 3.0

    def keep(c, lo, hi):
        if lo.x > DX0 - 0.07 and hi.x < DX1 + 0.07 and lo.z > HD - 0.34 and lo.y > -0.07 and hi.y < DY1 + 0.001:
            return True                              # the keyhole door, its frame and sill
        if hi.x < -HW - 0.015 and hi.y < 2.6 and c != K.PEACH_D and c != K.RED:
            return True                              # the lattice gate in the west end
        return lo.y > H + 0.599 and abs(c_mid.x) > 3.2 and c_mid.z > 1.6 and hi.y - lo.y > 0 or (lo.y > H + 0.9 and c_mid.z > 1.6)
    for kind, g in G.s.items():
        if kind not in P.s:
            continue
        for f, c in zip(g.f, g.c):
            q = [Vector(g.v[i]) for i in f]
            lo, hi = Vector([min(p[k] for p in q) for k in range(3)]), Vector([max(p[k] for p in q) for k in range(3)])
            c_mid = sum(q, Vector((0, 0, 0))) / len(q)
            if keep(c, lo, hi):
                P.s[kind].add([tuple(p) for p in q], [list(range(len(q)))], c)
    Pl, S, W, M, C = P.s['plaster'], P.stone, P.wood, P.metal, P.cloth
    wall, light = '#ddd2c0', '#eae2d2'               # its own granite tone
    FA = {k: Face(k, HW, HD) for k in ('front', 'back', 'right', 'left')}
    F, path = FA['front'], round_path(HW, HD, R)
    F.quad(Pl, DX0, DX1, 2.63, DY1, 0.0, wall)       # (behind the door frame's top corners)
    run = [(DX1, HD, 0.0, 1.0, 0.0)] + path + [(DX0, HD, 0.0, 1.0, 0.0)]      # (round the house, open at the door's frame)
    # ---- the lattice window: the wall 26 cm deep round it, a wooden frame, the teal lattice before the dark
    X0, X1, Y0, Y1, dp = -2.2, -0.9, 1.0, 2.25, -0.26
    hole = [(X0, Y0), (X1, Y0), (X1, Y1), (X0, Y1)]
    reveal(Pl, F, hole, 0.0, dp, light)
    F.quad(C, X0, X1, Y0, Y1, dp, INSIDE)
    f_, fd = 0.07, dp + 0.07
    for (a, b, y0, y1, dr, col) in ((X0, X0 + f_, Y0, Y1, 'u- y- y+', WOOD), (X1 - f_, X1, Y0, Y1, 'u+ y- y+', WOOD), (X0 + f_, X1 - f_, Y1 - f_, Y1, 'u- u+ y+', WOOD), (X0 + f_, X1 - f_, Y0, Y0 + f_, 'u- u+ y-', WOOD_L)):
        F.box(W, a, b, y0, y1, dp, fd, col, drop=dr)
    for i in (1, 2, 3):
        x, y = X0 + (X1 - X0) * i / 4, Y0 + (Y1 - Y0) * i / 4
        F.box(M, x - 0.022, x + 0.022, Y0 + f_, Y1 - f_, dp + 0.02, fd - 0.02, TEAL, drop='y- y+')
        F.box(M, X0 + f_, X1 - f_, y - 0.022, y + 0.022, dp + 0.03, fd - 0.005, shade(TEAL, 1.08), drop='u- u+')
    a, b = X0 - 0.12, X1 + 0.12                      # the pale sill, its nose rounded
    prof = [(0.0, Y0 - 0.14), (0.1, Y0 - 0.125), (0.13, Y0 - 0.05), (0.11, Y0), (0.0, Y0 + 0.012)]
    outs = [(0, -1, 0), F.dir(0, -0.3, 1), F.dir(0, 0.5, 1), (0, 1, 0)]
    for j in range(4):
        (d0, h0), (d1, h1) = prof[j], prof[j + 1]
        poly(S, [F(a, h0, d0), F(b, h0, d0), F(b, h1, d1), F(a, h1, d1)], '#f7f0e2', outs[j])
    for (e, sg) in ((a, -1), (b, 1)):
        poly(S, [F(e, h, d) for (d, h) in prof], '#f7f0e2', F.dir(sg))
    poly(S, [F(X0, Y0 + 0.012, 0), F(X1, Y0 + 0.012, 0), F(X1, Y0 + 0.016, fd), F(X0, Y0 + 0.016, fd)], '#f7f0e2', (0, 1, 0))
    # ---- the walls
    rows = [0.28, 0.95, 1.7, 2.4, H]
    for side, f in FA.items():
        e = f.half - R
        out = [(-e, rows[0])]
        if side == 'front':
            out += [(-0.4, rows[0]), (DX0, rows[0]), (DX0, 1.5), (DX0, DY1), (DX1, DY1), (DX1, 1.5), (DX1, rows[0])]
        else:
            out += [(-e / 3, rows[0]), (e / 3, rows[0])]
        n = 6 if f.half > 3 else 4
        out += [(e, y) for y in rows] + [(-e + 2 * e * i / n, H) for i in range(n - 1, 0, -1)] + [(-e, y) for y in rows[:0:-1]]
        grid = [(-e + 2 * e * (i + 0.5 * (j % 2)) / n, y) for j, y in enumerate((0.6, 1.2, 1.9, 2.75)) for i in range(n + 1)]
        skin(Pl, f, out, [hole] if side == 'front' else [], wall, grid)
    for c in range(4):
        arc = path[c * 3:c * 3 + 3]
        for a, b in zip(arc, arc[1:]):
            for y0, y1 in zip(rows, rows[1:]):
                poly(Pl, [at_path(a, 0, y0), at_path(b, 0, y0), at_path(b, 0, y1), at_path(a, 0, y1)], wall, (a[2] + b[2], 0, a[3] + b[3]))
    band(S, run, [(0.06, -0.3), (0.06, 0.0), (0.06, 0.3), (0.045, 0.34), (0.0, 0.355)], '#eab898', closed=False)              # the peach foot
    band(S, run, [(0.0, 2.44), (0.035, 2.455), (0.045, 2.49), (0.045, 2.66), (0.035, 2.695), (0.0, 2.71)], K.RED, closed=False)      # the red band
    for (u, sg) in ((DX0, 1), (DX1, -1)):
        poly(S, [F(u, y, d) for d, y in ((0.0, 2.44), (0.045, 2.49), (0.045, 2.66), (0.0, 2.71))], K.RED, F.dir(sg))
    band(S, path, [(0.0, H - 0.05), (0.06, H - 0.03), (0.12, H + 0.02), (0.12, H + 0.11), (0.09, H + 0.14), (0.0, H + 0.15)], '#f7f0e2')
    band(Pl, path, [(0.0, H + 0.14), (0.0, H + 0.5)], '#e7ddcc')
    band(S, path, [(0.0, H + 0.49), (0.045, H + 0.5), (0.055, H + 0.54), (0.04, H + 0.585), (0.0, H + 0.6), (-0.25, H + 0.6), (-0.29, H + 0.57), (-0.29, H + 0.49)], TEAL)
    band(Pl, path, [(-0.25, H + 0.5), (-0.25, H + 0.14)], '#e7ddcc')
    xs, zs = [-HW + 0.25, -HW + 0.8, HW - 0.8, HW - 0.25], [-HD + 0.25, -HD + 0.8, HD - 0.8, HD - 0.25]
    for i in range(3):
        for j in range(3):
            poly(Pl, [(xs[i], H + 0.14, zs[j]), (xs[i + 1], H + 0.14, zs[j]), (xs[i + 1], H + 0.14, zs[j + 1]), (xs[i], H + 0.14, zs[j + 1])], '#e6d6b8', (0, 1, 0))
    ix, iz = HW - 0.42, HD - 0.42                    # (the dark of the house, for the shadow map only)
    c = [(-ix, -iz), (ix, -iz), (ix, iz), (-ix, iz)]
    for i in range(4):
        (x0, z0), (x1, z1) = c[i], c[(i + 1) % 4]
        poly(P.s['dark'], [(x0, 0.0, z0), (x1, 0.0, z1), (x1, H, z1), (x0, H, z0)], INSIDE, (-(x0 + x1), 0, -(z0 + z1)))
    poly(P.s['dark'], [(x, H, z) for x, z in c], INSIDE, (0, -1, 0))
    P.top, P.foot = H + 0.2, 0.2                     # (the shade under the cornice and over the foot is on them, not spread over the wall)
    return P


# ---------------------------------------------------------------- S40, Bashir's peach adobe house (desertold.js adobe 'house s40')
def bashir_house():
    P = House('bashirHouse')
    HW, HD, TOP, PLY, R = 3.04, 3.8, 4.97, 0.5, 0.26
    pl = ('#e6ab82', '#f2c5a2', '#d6a07a')            # its own peach
    foot = '#d3946c'
    F, Fl, Fr = Face('front', HW, HD), Face('left', HW, HD), Face('right', HW, HD)
    DU, DW, DH = 0.3, 0.625, 2.1
    YL, YU = 1.6, 3.536
    h = {'front': [window(P, F, -2.0, YL, YL + 0.8, 0.7, (0.36, 0.42), curtain=1, cols=REDS, light=pl[1]),
                   window(P, F, -1.6, YU, YU + 0.8, 0.7, (('in', 0.36), 0.34), cols=REDS, light=pl[1]),
                   window(P, F, 1.8, YU, YU + 0.8, 0.7, (0.32, 0.46), curtain=-1, cols=REDS, light=pl[1])],
         'left': [window(P, Fl, -1.2, YL, YL + 0.8, 0.7, (('in', 0.3), 0.4), cols=REDS, light=pl[1]),
                  window(P, Fl, 1.0, YU, YU + 0.8, 0.7, (0.4, 0.34), cols=REDS, light=pl[1])],
         'right': [window(P, Fr, 1.2, YU, YU + 0.8, 0.7, (0.36, ('in', 0.4)), cols=REDS, light=pl[1])]}
    Y0 = PLY - 0.04
    body(P, HW, HD, TOP, PLY, [Y0, 1.3, 2.0, 2.64, 3.4, 4.2, TOP - 0.03], (1.0, 1.7, 2.3, 3.0, 3.8, 4.5), pl, door=(DU, DW, DH), holes=h, R=R, foot_slot='plaster', foot_col=foot, low=-1.5)
    path = round_path(HW, HD, R)
    band(P.s['plaster'], path, [(0.0, 2.54), (0.05, 2.57), (0.075, 2.64), (0.05, 2.71), (0.0, 2.74)], pl[1])       # the roll between the storeys
    for u in (-1.55, 1.55):                           # its two five-sided domes
        lathe(P.s['plaster'], [(0.5, 0.0), (0.56, 0.16), (0.42, 0.42), (0.2, 0.6), (0.0, 0.66)], 5, (u, TOP + 0.6, HD - 0.12), lambda j: pl[1] if j == 0 else pl[0])
    spout(P, Fl, -2.4, TOP + 0.18)
    spout(P, Fr, -1.6, TOP + 0.18)
    door_leaf(P, F, DU, DW, DH, pl[1], sill=0.1)
    step(P, F, DU, 0.85, 0.62, 0.1, -0.12)
    for (k, sc, g) in ((0, 1.0, 0.8), (1, 0.98, None), (2, 1.0, 1.18)):
        jar(P.stone, -HW + 0.75 + 0.6 * k, TOP + 0.17, -HD + 0.75, sc, JARS[k], shade(JARS[k], g) if g else None)
    return P


# ---------------------------------------------------------------- the house by the oasis (HOUSES[3]), Safi's family's, the water carriers
def carriers_house():
    P = House('carriersHouse')
    HW, HD, TOP, PLY = 2.5, 2.3, 2.9, 0.44
    pl = ('#eadfc6', '#f5eddb', '#d5c7a9')            # cream
    F, Fl, Fr, Fb = (Face(k, HW, HD) for k in ('front', 'left', 'right', 'back'))
    DU, DW, DH = 0.6, 0.625, 1.86
    Y0, CH = PLY - 0.04, 1.42
    # its two windows: the second stood half behind the door's post; both 0.6 m wide now, clear of it
    h = {'front': [window(P, F, -1.72, 1.3, 2.1, 0.58, (('in', 0.3), 0.4), cols=BLUES, light=pl[1]),
                   window(P, F, -0.7, 1.3, 2.1, 0.58, (('in', 0.42), None), curtain=1, cols=BLUES, light=pl[1])],
         'left': [window(P, Fl, -0.3, 1.3, 2.1, 0.66, (0.34, 0.48), cols=BLUES, light=pl[1])],
         'back': [vent(P, Fb, u, 2.4, pl[0]) for u in (0.5, 0.82, 1.14)]}
    chip = ([(-HW + 0.14, Y0), (-1.6, Y0), (-1.68, 0.64), (-1.9, 0.7), (-1.98, 0.92), (-2.18, 0.98), (-2.24, 1.26), (-HW + 0.14, CH)],
            [(HD - 0.14, Y0), (HD - 0.14, CH), (1.96, 1.5), (1.84, 1.2), (1.58, 1.12), (1.48, 0.84), (1.2, 0.74), (1.1, Y0)], CH)
    rb = [(0.2, Y0), (1.5, Y0), (1.42, 0.7), (1.18, 0.78), (1.1, 1.04), (0.78, 1.12), (0.5, 1.02), (0.44, 0.74), (0.28, 0.66)]
    bb = [(-1.9, Y0), (-0.7, Y0), (-0.78, 0.72), (-1.02, 0.82), (-1.1, 1.14), (-1.42, 1.24), (-1.6, 1.1), (-1.66, 0.8), (-1.84, 0.7)]
    body(P, HW, HD, TOP, PLY, [Y0, 0.95, CH, 2.0, 2.5, TOP - 0.03], (0.8, 1.3, 1.9, 2.6), pl, door=(DU, DW, DH), holes=h, breaks={'right': [rb], 'back': [bb]}, chip=chip, low=-0.9)
    for (u, z) in ((-HW / 2, 1), (HW / 2, 1), (HW / 2, -1)):
        pdome(P, u, z * (HD - 0.12), TOP + 0.615, pl)
    spout(P, Fl, 1.3, TOP + 0.18)
    door_leaf(P, F, DU, DW, DH, pl[1])
    # its own: a carrier's yoke on two pegs beside the door, its two water skins hanging from it
    u0, u1, y = 1.5, 2.3, 1.72
    W, C, S = P.wood, P.cloth, P.stone
    for u in (u0 + 0.12, u1 - 0.12):
        F.box(W, u - 0.025, u + 0.025, y - 0.07, y - 0.02, 0.0, 0.13, WOOD_D)
    pts = [tuple(F(u0 - 0.04 + (u1 - u0 + 0.08) * t, y + 0.045 * math.sin(PI * t), 0.09)) for t in (0.0, 0.25, 0.5, 0.75, 1.0)]
    sweep(W, pts, 0.03, 5, WOOD_L, caps=True)
    for (u, col, n) in ((u0 + 0.02, '#9a6238', 0.98), (u1 - 0.02, '#86522e', 1.04)):
        sweep(W, [tuple(F(u, y, 0.09)), tuple(F(u, y - 0.2, 0.105))], 0.009, 3, '#c8b080', caps=False)
        cx, cz = F(u, 0, 0.115).x, F(u, 0, 0.115).z
        lathe(C, [(0.0, -0.66 * n), (0.09, -0.62 * n), (0.135, -0.47 * n), (0.115, -0.32 * n), (0.045, -0.23), (0.04, -0.17)], 7, (cx, y, cz), lambda j, c=col: shade(c, 0.9) if j == 0 else '#c8b080' if j == 4 else c, sx=1.0, sz=0.78)
    for (k, sc, g) in ((0, 1.0, 0.8), (1, 0.98, None), (2, 1.0, 1.18)):
        jar(P.stone, -HW + 0.7 + 0.6 * k, TOP + 0.17, -HD + 0.72, sc, JARS[k], shade(JARS[k], g) if g else None)
    return P


PIECES = [('kesh', [flat_house, keyhole_house, lane_house, baldino_house, granite_house, bashir_house, carriers_house])]


# ---------------------------------------------------------------- the pack: kit153's, the normals weighted by area (a big flat wall
# stays flat beside its round corner), a slot's vertices welded, a broad faint tone over the plaster
def weld(s):
    ids, V, m = {}, [], []
    for p in s.v:
        k = tuple(round(x, 4) for x in p)
        if k not in ids:
            ids[k] = len(V)
            V.append(p)
        m.append(ids[k])
    s.v, s.f = V, [[m[i] for i in f] for f in s.f]


def tone(kind, p, top=2.9):
    """Plaster: broad soft clouds, a little sun-bleached toward the top."""
    if kind != 'plaster':
        return 1.0
    v = Vector(p)
    a = 0.045 * noise.noise(v * 0.55 + Vector((3.1, 7.7, 1.3))) + 0.02 * noise.noise(v * 1.4)
    if p[1] < top:
        a += 0.03 * min(1.0, (p[1] - 1.7) / 1.2)
    return 1.0 + a


STRENGTH, GAMMA, FLOOR = 0.42, 0.9, 0.62       # (gentle: contact shade, never dirt)


def ao_floor(kind, p, n, top=2.9, foot=0.35):
    """Where the bake would smear: the stone core's corners lie behind the plaster; a wall's few corners behind a shutter
    would shade a metre of wall round it; what is under the ground is no blacker than its foot."""
    if kind == 'rubble':
        return 0.8 if p[1] > 0.3 else 0.5
    if kind in ('plaster', 'ashlar') and abs(n[1]) < 0.3 and foot < p[1] < top - 0.1:
        return 0.88
    return 0.5 if p[1] < -0.01 else 0.0


def triangles(s, f):
    if len(f) <= 4:
        return [(0, k, k + 1) for k in range(1, len(f) - 1)]
    V = [Vector(s.v[i]) for i in f]
    n0 = newell(V)
    return [t if (V[t[1]] - V[t[0]]).cross(V[t[2]] - V[t[0]]).dot(n0) > 0 else (t[0], t[2], t[1]) for t in tessellate_polygon([V])]


def pack(s, aof, top=2.9, foot=0.35):
    tris, cols, src = [], [], []
    for fi, (f, c) in enumerate(zip(s.f, s.c)):
        for t in triangles(s, f):
            tris.append(tuple(f[k] for k in t))
            cols.append(c)
            src.append(tuple((fi, k) for k in t))
    lim = math.cos(math.radians(CREASE[s.kind]))
    fn, fu, around = [], [], {}
    for i, t in enumerate(tris):
        a, b, c = (Vector(s.v[k]) for k in t)
        n = (b - a).cross(c - a)
        fn.append(n)
        fu.append(n.normalized() if n.length > 1e-12 else Vector((0, 1, 0)))
        for k in t:
            around.setdefault(k, []).append(i)
    cn = []
    for i, t in enumerate(tris):
        r = []
        for k in t:
            acc = Vector((0, 0, 0))
            for g in around[k]:
                if fu[g].dot(fu[i]) >= lim:
                    acc += fn[g]
            r.append(acc.normalized() if acc.length > 1e-12 else fu[i])
        cn.append(r)
    key_ = lambda vi, n: (vi, round(n[0], 1), round(n[1], 1), round(n[2], 1))   # noqa: E731
    acc = {}
    for t, ns, sc in zip(tris, cn, src):
        for vi, nn, (fi, ci) in zip(t, ns, sc):
            acc.setdefault(key_(vi, nn), {})[(fi, ci)] = aof[fi][ci]
    idx, P16, N8, C8, I = {}, [], [], [], []
    for t, ns, c in zip(tris, cn, cols):
        rgb = hexrgb(c)
        for vi, nn in zip(t, ns):
            a = acc[key_(vi, nn)]
            ao = sum(a.values()) / len(a)
            p = s.v[vi]
            ao = max(ao, ao_floor(s.kind, p, nn, top, foot))
            k_ = (1.0 if c == INSIDE else max(FLOOR, 1 - STRENGTH * (1 - ao) ** GAMMA)) * tone(s.kind, p, top)
            pc = tuple(max(-32767, min(32767, round(x * 2000))) for x in p)
            qc = tuple(max(-127, min(127, round(x * 127))) for x in nn)
            cc = tuple(max(0, min(255, round(ch * k_))) for ch in rgb)
            key = pc + qc + cc
            j = idx.get(key)
            if j is None:
                j = len(P16) // 3
                idx[key] = j
                P16 += pc
                N8 += qc
                C8 += cc
            I.append(j)
    return {'n': len(P16) // 3, 'p': b64('h', P16), 'q': b64('b', N8), 'c': b64('B', C8), 'i': b64('H', I)}, len(tris)


def run():
    kit153_poly.AO_DIST = 0.9
    kit153_poly.PITCH = 30.0
    only = set(args[2].split(',')) if len(args) > 2 else None      # (the named houses alone; the others stay in the file byte for byte)
    names = [(g, fn()) for g, fns in PIECES for fn in fns]
    pieces = [(g, P) for g, P in names if not only or P.name in only]
    for _, P in pieces:
        for s in P.s.values():
            weld(s)
    ao, used = kit153_poly.bake_ao([P for _, P in pieces])
    out = json.load(open(OUT)) if only else {'version': 1, 'order': 'DESERTHOUSES-2212', 'groups': {}, 'pieces': {}}
    if 'z' in out:
        sys.exit('a packed kit: node tools/kit-zip.mjs -d <file> first, and pack it again after')
    out['groups'] = {}
    for g, P in pieces:
        e, per = {'slots': {}, 'tris': 0}, {}
        for kind, s in P.s.items():
            if s.f:
                e['slots'][kind], per[kind] = pack(s, ao[P.name][kind], P.__dict__.get('top', 2.9), P.__dict__.get('foot', 0.35))
                e['tris'] += per[kind]
        vs = [v for s in P.s.values() for v in s.v]
        e['bounds'] = [round(f(v[i] for v in vs), 3) for f in (min, max) for i in range(3)]
        assert max(abs(x) for x in e['bounds']) < 16.3
        e['colliders'], e['spots'] = [], P.spots      # (the house's colliders are desert.js's, unchanged)
        out['pieces'][P.name] = e
        print('%s %s %d tris %s bounds %s' % (TAG, P.name, e['tris'], per, e['bounds']))
    for g, P in names:
        out['groups'].setdefault(g, []).append(P.name)
    os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
    json.dump(out, open(OUT, 'w'), separators=(',', ':'))
    print('%s AO baked on %s' % (TAG, used))
    if BLEND and args[1] != '-':
        import bpy
        from kit122_poly import blend_piece
        for n, (_, P) in enumerate(pieces):
            blend_piece(P, n * 20.0, 200.0)
        os.makedirs(os.path.dirname(os.path.abspath(BLEND)), exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(BLEND))


if __name__ == '__main__':
    run()
