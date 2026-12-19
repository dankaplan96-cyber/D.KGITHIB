# ORDER-122 (#68, stage 2's kit; docs/lba-maturity/P68-KIT-122.md): Principal Island's props, our own shapes in the
# Citadel kit's language (props117_poly.py: chunky, a little bevelled, a readable outline from the play camera). Built
# here, placed by the cloud (principal68.js stage 2): nothing is placed in the island's layout.
#   the library   shelf (two widths, full), reading table (a lamp, open books), reading chair, ladder, bedroll, blanket
#                 pile, card catalogue
#   the tavern    bar counter, the back bar (bottles), round table, stool, hearth (a pot on its crane), barrel tap
#   the pier      rowing boat, sailing boat (static), net rack, life ring on its post, crates, fish stall (awning),
#                 the harbour office's painted door (the leaf only)
#   the HQ        iron gate (a post and a leaf: two leaves are one mirrored), a stretch of fence, the chimney's pipe run,
#                 a sealed hatch, the pressure-valve panel (its valve wheel and gauge needle apart, for the cloud to turn)
# Every piece in its own frame: metres, +y up, +z its front, the origin on the floor at its middle (a leaf's at its
# hinge). Four materials, one per kind: wood, stone (stone, glazed ware and glass), metal, cloth (cloth, paper, rope,
# fish); each slot vertex-coloured, the soft AO baked into the colours (ray casts against the piece and the floor).
# Colliders: boxes { x, y, z (the box's foot, middle), w, h, d, ry }. Spots: named points the cloud needs (a hinge, a
# valve wheel's centre, a needle's pivot, a seat, the lamp's flame).
#   blender -b --factory-startup -P tools/blender/kit122_poly.py -- <out.json> [<work .blend>]
# The packed export (assets/poly/kit122.json) is read by src/game/kit122.js.
import base64
import json
import math
import os
import random
import struct
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lbapoly import catmull, corner_normals, gb, hexrgb  # noqa: E402

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, args[0])
BLEND = os.path.join(ROOT, args[1]) if len(args) > 1 else None
PI = math.pi
I4 = Matrix.Identity(4)

# ---------------------------------------------------------------- the palette (Citadel's, a little faded by the sea air)
OAK, OAK_D, OAK_L = '#a8743f', '#7a5230', '#c8955a'
PINE, PINE_D = '#c8a070', '#9a7848'
RED, RED_D = '#c8443a', '#9a2e26'
BLUE, BLUE_D = '#3a6ea8', '#2a4e7a'
GREEN = '#4f8a5a'
SAND, SAND_D, SAND_L = '#d8c8a8', '#b8a684', '#e6d9bd'
DARK_STONE, DARK_STONE_D = '#7c7c84', '#62626a'
IRON, IRON_D = '#3a3d42', '#2a2c30'
BRASS, COPPER = '#c8a050', '#b8743a'
LINEN, PAPER, ROPE = '#e8d8b0', '#efe6cc', '#c8b080'
BOOKS = ['#8a2a2a', '#2a4a7a', '#3a6a3a', '#7a5a2a', '#5a2a5a', '#a8743a', '#2e2e34', '#6a7a3a', '#8a4a2a', '#3a5a6a']
BLANKETS = ['#b84a3a', '#4a6a9a', '#c8a050', '#6a8a5a', '#8a6aa0', '#d8c8a0']
GLAZE = ['#4a8a5a', '#c88a3a', '#7a4a2a', '#9ab8a8', '#3a5a8a', '#a83a2a']

KINDS = ('wood', 'stone', 'metal', 'cloth')
ANGLE = {'wood': 35, 'stone': 35, 'metal': 45, 'cloth': 50}


def T(x=0, y=0, z=0, rx=0, ry=0, rz=0, s=(1, 1, 1)):
    """A transform in game axes: translate · rotate (Y, then X, then Z: the game's YXZ) · scale."""
    R = Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(rz, 4, 'Z')
    S = Matrix.Diagonal((s[0], s[1], s[2], 1))
    return Matrix.Translation((x, y, z)) @ R @ S


class Slot:
    def __init__(self, kind):
        self.kind, self.v, self.f, self.c = kind, [], [], []

    def add(self, verts, faces, color, M=None, colors=None):
        o = len(self.v)
        for p in verts:
            q = M @ Vector(p) if M is not None else Vector(p)
            self.v.append((q.x, q.y, q.z))
        for k, f in enumerate(faces):
            self.f.append([i + o for i in f])
            self.c.append(colors[k] if colors else color)

    def add_bm(self, bm, color, M=None):
        bm.verts.ensure_lookup_table()
        idx = {v: i for i, v in enumerate(bm.verts)}
        self.add([tuple(v.co) for v in bm.verts], [[idx[v] for v in f.verts] for f in bm.faces], color, M)
        bm.free()


class Piece:
    def __init__(self, name):
        self.name = name
        self.s = {k: Slot(k) for k in KINDS}
        self.colliders, self.spots = [], {}

    def __getattr__(self, k):
        if k in KINDS:
            return self.__dict__['s'][k]
        raise AttributeError(k)

    def col(self, x, y, z, w, h, d, ry=0.0):
        self.colliders.append({'type': 'box', 'x': round(x, 3), 'y': round(y, 3), 'z': round(z, 3), 'w': round(w, 3), 'h': round(h, 3), 'd': round(d, 3), 'ry': round(ry, 4)})

    def spot(self, name, p, **kw):
        self.spots[name] = dict(p=[round(v, 3) for v in p], **kw)


# ---------------------------------------------------------------- primitives (game axes)
def bm_box(w, h, d, bev=0.0, seg=1):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * w, v.co.y * h, v.co.z * d))
    if bev > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bev, w / 2.2, h / 2.2, d / 2.2), segments=seg, affect='EDGES', profile=0.5)
    return bm


def bm_cyl(r1, r2, h, n=10, caps=True):
    """A cylinder (or cone) along +y, its foot at y 0."""
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=caps, cap_tris=False, segments=n, radius1=r1, radius2=r2, depth=h)
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(-PI / 2, 3, 'X'))
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0, h / 2, 0))
    return bm


def box(slot, w, h, d, x=0, y=0, z=0, col=None, bev=0.0, rx=0, ry=0, rz=0, M=I4):
    """A box with its foot at y (the middle of its base at x, z), turned about its own middle."""
    slot.add_bm(bm_box(w, h, d, bev), col, M @ T(x, y + h / 2, z, rx, ry, rz))


def cyl(slot, r1, r2, h, x=0, y=0, z=0, n=8, col=None, rx=0, ry=0, rz=0, M=I4, caps=True):
    slot.add_bm(bm_cyl(r1, r2, h, n, caps), col, M @ T(x, y, z, rx, ry, rz))


def lathe(slot, prof, n, col, M=I4, cap_top=False, cap_bot=False, colfun=None, rfun=None):
    """prof: [(r, y)] bottom to top; colfun(j, k) a band's colour; rfun(a, r, y) → r."""
    verts, faces, cols = [], [], []
    for (r, y) in prof:
        for k in range(n):
            a = 2 * PI * k / n
            rr = rfun(a, r, y) if rfun else r
            verts.append((rr * math.sin(a), y, rr * math.cos(a)))
    for j in range(len(prof) - 1):
        for k in range(n):
            a, b = j * n + k, j * n + (k + 1) % n
            faces.append([a, b, b + n, a + n])
            cols.append(colfun(j, k) if colfun else col)
    if cap_top:
        faces.append([(len(prof) - 1) * n + k for k in range(n)])
        cols.append(col)
    if cap_bot:
        faces.append([k for k in reversed(range(n))])
        cols.append(col)
    slot.add(verts, faces, col, M, cols)


def frames(path):
    P = [Vector(p) for p in path]
    out = []
    t0 = (P[1] - P[0]).normalized()
    up = Vector((0, 1, 0)) if abs(t0.y) < 0.9 else Vector((1, 0, 0))
    nrm = t0.cross(up).normalized()
    for i in range(len(P)):
        t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
        nrm = (nrm - t * nrm.dot(t)).normalized()
        out.append((P[i], t, nrm, t.cross(nrm).normalized()))
    return out


def sweep(slot, path, r, n, col, M=I4, caps=True, rot=0.0, ry=None, rfun=None, colfun=None):
    """A tube of n sides along a path; rfun(i) a radius factor per ring; colfun(i, k) a face's colour."""
    verts, faces, cols = [], [], []
    F = frames(path)
    for i, (p, t, nn, b) in enumerate(F):
        k_ = rfun(i) if rfun else 1.0
        for k in range(n):
            a = 2 * PI * k / n + rot
            q = p + nn * (math.cos(a) * r * k_) + b * (math.sin(a) * (ry if ry else r) * k_)
            verts.append(tuple(q))
    q0, q1, q2 = Vector(verts[0]), Vector(verts[1 % n]), Vector(verts[n + 1 % n])
    out = (q1 - q0).cross(q2 - q0).dot(q0 - F[0][0]) >= 0
    for j in range(len(F) - 1):
        for k in range(n):
            a, c = j * n + k, j * n + (k + 1) % n
            faces.append([a, c, c + n, a + n] if out else [a, a + n, c + n, c])
            cols.append(colfun(j, k) if colfun else col)
    if caps:
        first, last = [k for k in range(n)], [(len(F) - 1) * n + k for k in range(n)]
        faces += ([first[::-1], last] if out else [first, last[::-1]])
        cols += [col, col]
    slot.add(verts, faces, col, M, cols)


def torus(slot, R, r, n, m, col, M=I4, colfun=None):
    """A ring in the xy plane (its axis +z), n round, m about the tube."""
    verts, faces, cols = [], [], []
    for i in range(n):
        a = 2 * PI * i / n
        for j in range(m):
            b = 2 * PI * j / m
            rr = R + r * math.cos(b)
            verts.append((rr * math.cos(a), rr * math.sin(a), r * math.sin(b)))
    for i in range(n):
        for j in range(m):
            a_, b_ = i * m + j, i * m + (j + 1) % m
            c_, d_ = ((i + 1) % n) * m + (j + 1) % m, ((i + 1) % n) * m + j
            faces.append([a_, d_, c_, b_])
            cols.append(colfun(i, j) if colfun else col)
    slot.add(verts, faces, col, M, cols)


def grid(slot, nx, ny, fn, col, M=I4, colfun=None, flip=False):
    """A sheet: (u, v) in 0..1 → fn(u, v) → (x, y, z); colfun(u, v) per face (its middle)."""
    verts, faces, cols = [], [], []
    for j in range(ny + 1):
        for i in range(nx + 1):
            verts.append(fn(i / nx, j / ny))
    for j in range(ny):
        for i in range(nx):
            a = j * (nx + 1) + i
            f = [a, a + 1, a + nx + 2, a + nx + 1]
            faces.append(f[::-1] if flip else f)
            cols.append(colfun((i + 0.5) / nx, (j + 0.5) / ny) if colfun else col)
    slot.add(verts, faces, col, M, cols)


def sheet2(slot, nx, ny, fn, col, th=0.006, M=I4, colfun=None):
    """A cloth both sides (its back th behind along y): a blanket or an awning seen from under."""
    grid(slot, nx, ny, fn, col, M, colfun)
    grid(slot, nx, ny, lambda u, v: (lambda p: (p[0], p[1] - th, p[2]))(fn(u, v)), col, M, colfun, flip=True)


def disc(slot, r, n, col, M=I4, colfun=None):
    """A flat disc facing +z, one fan; colfun(k) per wedge."""
    verts = [(0, 0, 0)] + [(r * math.cos(2 * PI * k / n), r * math.sin(2 * PI * k / n), 0) for k in range(n)]
    faces = [[0, 1 + k, 1 + (k + 1) % n] for k in range(n)]
    slot.add(verts, faces, col, M, [colfun(k) if colfun else col for k in range(n)])


def shade(hexc, k):
    r, g, b = hexrgb(hexc)
    return '#%02x%02x%02x' % tuple(max(0, min(255, round(c * k))) for c in (r, g, b))


# ---------------------------------------------------------------- the library
def book_row(P, x0, x1, y, zf, zb, hmax, rng, gaps=True):
    """A row of books standing on a shelf at y, spines at zf (a little in and out), tops visible; now and then a gap with
    a short lying stack or a book leaning. Each book: its spine, its top and the sides that show (taller than the next)."""
    x, prev = x0, None
    books = []
    while x < x1 - 0.03:
        if gaps and rng.random() < 0.06 and x1 - x > 0.25:   # a short stack lying flat, then a gap
            n = rng.randint(2, 3)
            yy = y
            for k in range(n):
                th = rng.uniform(0.035, 0.05)
                box(P.cloth, rng.uniform(0.17, 0.22), th, zf - zb - 0.03, x + 0.11, yy, (zf + zb) / 2 - 0.01, rng.choice(BOOKS), ry=rng.uniform(-0.15, 0.15))
                yy += th
            x += 0.25
            prev = None
            continue
        w, h = rng.uniform(0.055, 0.095), rng.uniform(0.62, 0.95) * hmax
        inset = rng.uniform(0.0, 0.014)
        books.append((x, x + w, h, zf - inset, rng.choice(BOOKS)))
        x += w + 0.004
    if gaps and books and x1 - books[-1][1] > 0.07:   # the last one leans into the space at the end
        bx0, bx1, h, z, c = books[-1]
        box(P.cloth, 0.045, h * 0.95, zf - zb - 0.03, bx1 + 0.04, y, (zf + zb) / 2 - 0.01, rng.choice(BOOKS), rz=-0.32)
    for i, (a, b, h, z, c) in enumerate(books):
        band = shade(c, 1.25)
        # the spine: two quads (a band near the top in a lighter shade: the title's place)
        if i % 3 == 0:
            P.cloth.add([(a, y, z), (b, y, z), (b, y + h * 0.78, z), (a, y + h * 0.78, z)], [[0, 1, 2, 3]], c)
            P.cloth.add([(a, y + h * 0.78, z), (b, y + h * 0.78, z), (b, y + h, z), (a, y + h, z)], [[0, 1, 2, 3]], band)
        else:
            P.cloth.add([(a, y, z), (b, y, z), (b, y + h, z), (a, y + h, z)], [[0, 1, 2, 3]], c)
        P.cloth.add([(a, y + h, z), (b, y + h, z), (b, y + h, zb), (a, y + h, zb)], [[0, 1, 2, 3]], PAPER if (i % 3) else shade(c, 0.9))
        for side, nb in ((a, books[i - 1] if i else None), (b, books[i + 1] if i + 1 < len(books) else None)):
            hn = nb[2] if nb else 0.0
            if h > hn + 0.004:
                y0 = y + hn
                q = [(side, y0, z), (side, y0, zb), (side, y + h, zb), (side, y + h, z)]
                P.cloth.add(q, [[0, 1, 2, 3] if side == a else [0, 3, 2, 1]], shade(c, 0.85))


def k_shelf(W, seed):
    P = Piece('shelf%d' % round(W * 100))
    rng = random.Random(seed)
    H, D = 2.2, 0.4
    for sx in (-1, 1):   # the sides, a little proud at the front
        box(P.wood, 0.05, H, D, sx * (W / 2 - 0.025), 0, 0, OAK, bev=0.012)
    box(P.wood, W - 0.1, H - 0.1, 0.02, 0, 0.05, -D / 2 + 0.01, OAK_D)   # the back
    box(P.wood, W + 0.06, 0.06, D + 0.05, 0, H - 0.06, 0.015, OAK_L, bev=0.015)   # the cornice
    box(P.wood, W + 0.02, 0.04, D + 0.03, 0, H - 0.1, 0.01, OAK_D)
    box(P.wood, W - 0.02, 0.1, D - 0.02, 0, 0, 0.0, OAK_D)   # the plinth
    levels = [0.1, 0.52, 0.94, 1.36, 1.78]
    for y in levels[1:]:
        box(P.wood, W - 0.1, 0.025, D - 0.03, 0, y - 0.025, 0.0, OAK)
    zf, zb = D / 2 - 0.035, -D / 2 + 0.04
    for k, y in enumerate(levels[:4] + [levels[4]]):
        top = (levels[k + 1] - 0.025) if k + 1 < len(levels) else H - 0.1
        if k == 4 and W < 1.0:   # the narrow one's top shelf: a few, then a jar
            book_row(P, -W / 2 + 0.06, 0.1, y, zf, zb, top - y - 0.04, rng, gaps=False)
            lathe(P.stone, [(0.0, y), (0.06, y), (0.07, y + 0.08), (0.055, y + 0.16), (0.035, y + 0.18), (0.04, y + 0.2), (0.0, y + 0.2)], 8, GLAZE[3], M=T(0.25, 0, 0.02))
            continue
        book_row(P, -W / 2 + 0.055, W / 2 - 0.055, y, zf, zb, top - y - 0.04, rng)
    P.col(0, 0, 0, W + 0.06, H, D + 0.05)
    return P


def k_reading_table():
    P = Piece('readingTable')
    W, D, H = 1.6, 0.8, 0.76
    box(P.wood, W, 0.05, D, 0, H - 0.05, 0, OAK, bev=0.015)
    for sx in (-1, 1):
        box(P.wood, 0.03, 0.1, D - 0.16, sx * (W / 2 - 0.1), H - 0.15, 0, OAK_D)
    for sz in (-1, 1):
        box(P.wood, W - 0.2, 0.1, 0.03, 0, H - 0.15, sz * (D / 2 - 0.08), OAK_D)
    for sx in (-1, 1):
        for sz in (-1, 1):   # turned legs
            lathe(P.wood, [(0.032, 0.0), (0.026, 0.14), (0.034, 0.4), (0.035, H - 0.05)], 6, OAK_D, M=T(sx * (W / 2 - 0.1), 0, sz * (D / 2 - 0.08)))
    # the lamp: a brass foot and font, a glass chimney (glass in the stone slot), its flame's spot
    L = T(0.52, H, -0.18)
    lathe(P.metal, [(0.0, 0.0), (0.075, 0.0), (0.075, 0.015), (0.03, 0.04), (0.022, 0.12), (0.06, 0.15), (0.065, 0.19), (0.03, 0.215), (0.0, 0.22)], 6, BRASS, M=L, cap_top=True)
    lathe(P.stone, [(0.034, 0.215), (0.05, 0.26), (0.05, 0.3), (0.028, 0.36), (0.026, 0.42)], 6, '#e8eedc', M=L)
    sweep(P.metal, [(0.07, 0.07, 0), (0.1, 0.1, 0), (0.1, 0.16, 0), (0.06, 0.18, 0)], 0.007, 4, BRASS, M=L, caps=False)
    P.spot('lampFlame', (0.52, H + 0.29, -0.18), light='#ffd08a')
    # two books open, the pages bowed up from the spine, a ribbon; one closed with a pair of spectacles on it
    for (bx, bz, ry) in ((-0.2, 0.08, 0.12), (0.18, 0.14, -0.3)):
        M = T(bx, H, bz, ry=ry)
        c = BOOKS[1] if bx < 0 else BOOKS[0]
        box(P.cloth, 0.46, 0.012, 0.32, 0, 0, 0, c, M=M)
        for sx in (-1, 1):
            grid(P.cloth, 2, 1, lambda u, v, sx=sx: (sx * (0.005 + u * 0.21), 0.012 + 0.022 * math.sin(PI * (0.25 + 0.75 * u)) * (1 - u * 0.4), -0.15 + v * 0.3), PAPER, M=M, flip=sx < 0)
        box(P.cloth, 0.008, 0.002, 0.14, 0.003, 0.03, 0.2, RED, M=M, rx=0.3)
    M = T(-0.52, H, -0.1, ry=0.4)
    box(P.cloth, 0.24, 0.05, 0.32, 0, 0, 0, BOOKS[2], M=M)
    box(P.cloth, 0.22, 0.04, 0.3, 0.004, 0.05, 0, BOOKS[5], M=M)
    P.col(0, 0, 0, W, H, D)
    return P


def k_reading_chair():
    P = Piece('readingChair')
    W, D = 0.66, 0.66
    for sx in (-1, 1):
        for sz in (-1, 1):
            box(P.wood, 0.05, 0.36 if sz > 0 else 0.98, 0.05, sx * (W / 2 - 0.05), 0, sz * (D / 2 - 0.05), OAK_D, rx=0.0 if sz > 0 else -0.08)
    box(P.wood, W, 0.06, D, 0, 0.32, 0, OAK, bev=0.01)
    box(P.cloth, W - 0.08, 0.1, D - 0.1, 0, 0.38, 0.02, '#7a3a4a', bev=0.03)   # the seat cushion
    box(P.wood, W, 0.07, 0.06, 0, 0.92, -D / 2 + 0.03, OAK_L, bev=0.015, rx=-0.08)   # the back's top rail
    box(P.cloth, W - 0.1, 0.48, 0.09, 0, 0.44, -D / 2 + 0.08, '#7a3a4a', bev=0.035, rx=-0.12)   # the back cushion
    for sx in (-1, 1):   # the arms on their supports
        box(P.wood, 0.08, 0.04, D + 0.02, sx * (W / 2 - 0.02), 0.62, 0.01, OAK, bev=0.012)
        box(P.wood, 0.04, 0.24, 0.04, sx * (W / 2 - 0.03), 0.38, D / 2 - 0.08, OAK_D)
    P.col(0, 0, 0, W, 0.62, D)
    P.spot('seat', (0, 0.48, 0.05), facing=0)
    return P


def k_ladder():
    """A library ladder leaning on the shelves: the foot 0.75 m out on two small wheels, hooks over a rail at 2.25 m."""
    P = Piece('ladder')
    foot, top = (0.0, 0.0, 0.62), (0.0, 2.3, -0.12)
    L = Vector(top) - Vector(foot)
    ang = math.atan2(L.z, L.y)   # (a lean back: its rotation about x)
    length = L.length
    M = T(*foot, rx=ang)
    for sx in (-1, 1):
        box(P.wood, 0.05, length, 0.07, sx * 0.22, 0, 0, OAK, bev=0.012, M=M)
    for i in range(9):
        cyl(P.wood, 0.016, 0.016, 0.44, 0, 0.25 + i * 0.25, 0, 6, OAK_L, rz=PI / 2, M=M @ T(0.22, 0, 0))
    for sx in (-1, 1):   # hooks over the rail, wheels at the foot
        sweep(P.metal, [(sx * 0.22, length - 0.02, -0.03), (sx * 0.22, length + 0.07, -0.03), (sx * 0.22, length + 0.09, -0.1), (sx * 0.22, length + 0.03, -0.12)], 0.009, 4, IRON, M=M)
        cyl(P.metal, 0.045, 0.045, 0.025, sx * 0.235, 0.045, 0.0, 8, IRON, rz=PI / 2, M=T(*foot) @ T(-0.0125 * sx, 0, 0))
    P.col(0, 0, 0.25, 0.5, 2.3, 0.8)
    return P


def k_bedroll():
    P = Piece('bedroll')
    box(P.cloth, 0.72, 0.07, 1.9, 0, 0, 0, '#a89878', bev=0.03)   # the mat
    box(P.cloth, 0.5, 0.1, 0.28, 0, 0.06, -0.76, LINEN, bev=0.04, rx=0.08)   # the pillow
    # the blanket over the lower two thirds, its top edge turned back, falling over the sides
    def bl(u, v):
        x = (u - 0.5) * 0.86
        side = max(0.0, abs(x) - 0.33) / 0.1
        y = 0.085 + 0.02 * math.sin(PI * u) - side * 0.07
        z = -0.3 + v * 1.25
        return (x * (1 - 0.15 * side), y, z)
    sheet2(P.cloth, 6, 5, bl, BLANKETS[1], th=0.008, colfun=lambda u, v: BLANKETS[1] if int(v * 5) % 2 == 0 else shade(BLANKETS[1], 1.15))
    grid(P.cloth, 4, 1, lambda u, v: ((u - 0.5) * 0.78, 0.1 + v * 0.01, -0.3 - v * 0.14), shade(BLANKETS[1], 1.15))
    P.col(0, 0, 0, 0.8, 0.14, 1.9)
    return P


def k_blankets():
    P = Piece('blankets')
    rng = random.Random(7)
    y = 0.0
    for k in range(5):
        th = rng.uniform(0.07, 0.1)
        box(P.cloth, rng.uniform(0.6, 0.68), th, rng.uniform(0.44, 0.5), rng.uniform(-0.02, 0.02), y, rng.uniform(-0.02, 0.02), BLANKETS[k], bev=0.03, ry=rng.uniform(-0.08, 0.08))
        y += th
    # the top one half unfolded, hanging over the front
    c = BLANKETS[0]
    sheet2(P.cloth, 3, 5, lambda u, v: ((u - 0.5) * 0.6, y + 0.006 - max(0.0, v - 0.5) * 0.02 - (max(0.0, (v - 0.55)) / 0.45) ** 2 * (y - 0.08), -0.22 + min(v, 0.55) * 0.82 + max(0.0, v - 0.55) * 0.12), c, th=0.008, colfun=lambda u, v: c if int(v * 5) % 2 == 0 else '#e8d8b0')
    P.col(0, 0, 0.03, 0.7, y, 0.56)
    return P


def k_catalogue():
    P = Piece('catalogue')
    W, H, D = 0.9, 1.15, 0.5
    box(P.wood, W, 0.12, D, 0, 0, 0, OAK_D)
    box(P.wood, W, H - 0.16, D - 0.02, 0, 0.12, -0.01, OAK)
    box(P.wood, W + 0.05, 0.05, D + 0.03, 0, H - 0.05, 0, OAK_L, bev=0.012)
    cols_, rows = 4, 5
    dw, dh = (W - 0.08) / cols_, (H - 0.24) / rows
    for i in range(cols_):
        for j in range(rows):
            x = -W / 2 + 0.04 + dw * (i + 0.5)
            y = 0.15 + dh * j
            box(P.wood, dw - 0.014, dh - 0.016, 0.02, x, y, D / 2 - 0.01, OAK_L if (i + j) % 2 else shade(OAK_L, 0.93))
            box(P.metal, 0.07, 0.03, 0.012, x, y + dh * 0.45, D / 2 + 0.008, BRASS)   # the pull with its label plate
    P.col(0, 0, 0, W + 0.05, H, D + 0.03)
    return P


# ---------------------------------------------------------------- the tavern
def tankard(slot, metal, M):
    lathe(slot, [(0.0, 0.0), (0.045, 0.0), (0.042, 0.13), (0.046, 0.135), (0.04, 0.135)], 8, '#8a6a4a', M=M, cap_bot=True)
    sweep(metal, [(0.044, 0.03, 0), (0.08, 0.04, 0), (0.08, 0.1, 0), (0.044, 0.11, 0)], 0.008, 4, IRON, M=M, caps=False)


def k_bar():
    P = Piece('bar')
    W, H, D = 2.4, 1.1, 0.6
    box(P.wood, W + 0.08, 0.06, D + 0.12, 0, H - 0.06, 0.04, OAK_L, bev=0.018)   # the top, over the front
    box(P.wood, W, H - 0.16, D - 0.04, 0, 0.1, -0.02, OAK_D)
    box(P.wood, W + 0.02, 0.1, D - 0.02, 0, 0, -0.01, shade(OAK_D, 0.85))   # the kick
    n = 4
    pw = (W - 0.1) / n
    for i in range(n):   # raised panels between pilasters
        x = -W / 2 + 0.05 + pw * (i + 0.5)
        box(P.wood, pw - 0.12, H - 0.42, 0.025, x, 0.24, D / 2 - 0.03, OAK)
    for i in range(n + 1):
        box(P.wood, 0.07, H - 0.17, 0.04, -W / 2 + 0.05 + pw * i, 0.1, D / 2 - 0.02, OAK_L)
    sweep(P.metal, [(-W / 2 + 0.05, 0.18, D / 2 + 0.13), (W / 2 - 0.05, 0.18, D / 2 + 0.13)], 0.022, 8, BRASS)   # the foot rail
    for x in (-W / 2 + 0.25, 0, W / 2 - 0.25):
        sweep(P.metal, [(x, 0.18, D / 2 + 0.13), (x, 0.2, D / 2 + 0.05), (x, 0.22, D / 2 - 0.0)], 0.012, 4, BRASS, caps=False)
    tankard(P.stone, P.metal, T(-0.6, H, 0.12))
    tankard(P.stone, P.metal, T(0.75, H, 0.05, ry=1.2))
    box(P.cloth, 0.3, 0.008, 0.22, 0.1, H, 0.12, LINEN, ry=0.3)   # a cloth on the top
    P.col(0, 0, 0.04, W + 0.08, H, D + 0.12)
    P.spot('keeper', (0, 0, -D / 2 - 0.45), facing=0)
    return P


def k_backbar():
    P = Piece('backbar')
    rng = random.Random(122)
    W, H, D = 2.0, 2.0, 0.34
    for sx in (-1, 1):
        box(P.wood, 0.05, H, D, sx * (W / 2 - 0.025), 0, 0, OAK)
    box(P.wood, W - 0.1, H - 0.05, 0.02, 0, 0, -D / 2 + 0.01, OAK_D)
    box(P.wood, W + 0.06, 0.07, D + 0.05, 0, H - 0.07, 0.01, OAK_L, bev=0.015)
    box(P.wood, W - 0.04, 0.8, D - 0.02, 0, 0, 0, OAK_D)   # the low cupboard
    for i in range(2):
        box(P.wood, (W - 0.2) / 2, 0.62, 0.02, (i - 0.5) * (W - 0.16) / 2, 0.08, D / 2 - 0.005, OAK)
    for y in (0.8, 1.22, 1.62):
        box(P.wood, W - 0.1, 0.025, D - 0.04, 0, y, 0, OAK_L)
    for k, y in enumerate((0.825, 1.245, 1.645)):
        x = -W / 2 + 0.12
        while x < W / 2 - 0.12:
            c = rng.choice(GLAZE)
            if k == 0:
                if rng.random() < 0.5:
                    lathe(P.stone, [(0.07, 0.0), (0.075, 0.12), (0.035, 0.2), (0.035, 0.22)], 6, c, M=T(x + 0.04, y, 0.0), cap_top=True)
                x += 0.3
                continue
            if True:
                h = rng.uniform(0.24, 0.32)
                lathe(P.stone, [(0.035, 0.0), (0.036, h * 0.62), (0.013, h * 0.84), (0.013, h)], 5, c, cap_top=True, M=T(x, y, rng.uniform(-0.04, 0.04)), colfun=lambda j, kk, c=c: c if j != 1 else shade(c, 1.3))
                x += rng.uniform(0.22, 0.28)
    P.col(0, 0, 0, W + 0.06, H, D + 0.05)
    return P


def k_round_table():
    P = Piece('roundTable')
    H = 0.74
    lathe(P.wood, [(0.0, H - 0.05), (0.43, H - 0.05), (0.45, H - 0.03), (0.45, H - 0.01), (0.43, H), (0.0, H)], 14, OAK_L, cap_top=False, cap_bot=False)
    lathe(P.wood, [(0.05, 0.08), (0.06, 0.2), (0.045, 0.4), (0.06, 0.6), (0.1, H - 0.05)], 8, OAK_D)
    for ry in (0, PI / 2):
        box(P.wood, 0.72, 0.08, 0.08, 0, 0, 0, OAK_D, bev=0.02, ry=ry)
    tankard(P.stone, P.metal, T(0.15, H, 0.12))
    lathe(P.stone, [(0.0, H), (0.12, H), (0.14, H + 0.02), (0.11, H + 0.015), (0.0, H + 0.015)], 10, '#e8e0cc', M=T(-0.16, 0, -0.05))
    P.col(0, 0, 0, 0.9, H, 0.9)
    return P


def k_stool():
    P = Piece('stool')
    lathe(P.wood, [(0.0, 0.43), (0.17, 0.43), (0.18, 0.45), (0.17, 0.47), (0.0, 0.47)], 10, OAK_L)
    for k in range(3):
        a = 2 * PI * k / 3
        box(P.wood, 0.04, 0.46, 0.04, math.sin(a) * 0.12, 0, math.cos(a) * 0.12, OAK_D, rx=-math.cos(a) * 0.12, rz=math.sin(a) * 0.12)
    lathe(P.wood, [(0.13, 0.17), (0.135, 0.19)], 9, OAK_D)
    P.col(0, 0, 0, 0.36, 0.47, 0.36)
    P.spot('seat', (0, 0.47, 0))
    return P


def k_hearth():
    P = Piece('hearth')
    W, D = 1.7, 0.7
    box(P.stone, W + 0.2, 0.12, D + 0.35, 0, 0, 0.17, SAND_D, bev=0.02)   # the hearthstone
    for sx in (-1, 1):
        for k in range(3):
            box(P.stone, 0.38, 0.35, D, sx * (W / 2 - 0.19), 0.12 + k * 0.35, 0, SAND if (k + (sx > 0)) % 2 else shade(SAND, 0.92))
    box(P.stone, W, 0.28, D + 0.04, 0, 1.17, 0.02, SAND_L, bev=0.02)   # the lintel
    box(P.wood, W + 0.16, 0.07, D * 0.5, 0, 1.45, D / 2 - 0.07, OAK_D, bev=0.012)   # the mantel shelf
    for k in range(4):   # the chimney breast, in courses, a little narrower going up
        box(P.stone, W - 0.2 - k * 0.05, 0.2375, D - 0.1, 0, 1.52 + k * 0.2375, -0.05, SAND if k % 2 else shade(SAND, 0.93))
    box(P.stone, W - 0.76, 1.05, 0.05, 0, 0.12, -D / 2 + 0.1, '#3a3430')   # the sooty back
    rng = random.Random(3)
    for k in range(4):   # a few stones standing proud on the jambs and the breast
        sx = rng.choice((-1, 1))
        x = sx * (W / 2 - rng.uniform(0.1, 0.28)) if k < 2 else rng.uniform(-0.6, 0.6)
        y = rng.uniform(0.25, 0.9) if k < 2 else rng.uniform(1.6, 2.3)
        box(P.stone, rng.uniform(0.16, 0.26), rng.uniform(0.1, 0.14), 0.03, x, y, D / 2 - 0.035 if k < 2 else D / 2 - 0.12, rng.choice((SAND_L, SAND_D)))
    for i, (x, rz) in enumerate(((-0.12, 0.2), (0.1, -0.15), (0.0, 0.0))):   # logs, the embers under
        cyl(P.wood, 0.06, 0.055, 0.5, x, 0.18 + i * 0.07, -0.05, 5, '#6a4a2a', rx=PI / 2, ry=rz, M=T(0, 0, 0.25))
    box(P.stone, 0.55, 0.03, 0.35, 0, 0.12, -0.02, '#c84a20')
    # the crane: an iron arm from the left jamb over the fire, the pot hanging from it
    sweep(P.metal, [(-W / 2 + 0.38, 0.4, -0.02), (-W / 2 + 0.38, 1.0, -0.02), (0.05, 1.0, -0.02)], 0.016, 4, IRON)
    sweep(P.metal, [(-W / 2 + 0.38, 0.55, -0.02), (-0.25, 0.98, -0.02)], 0.011, 4, IRON)
    sweep(P.metal, [(0.0, 1.0, -0.02), (0.0, 0.78, -0.02)], 0.006, 3, IRON, caps=False)
    lathe(P.metal, [(0.0, 0.4), (0.12, 0.42), (0.17, 0.5), (0.18, 0.6), (0.155, 0.68), (0.165, 0.7), (0.15, 0.7)], 10, IRON_D, M=T(0.0, 0, -0.02), cap_bot=True)
    sweep(P.metal, catmull([(-0.16, 0.69, -0.02), (-0.12, 0.8, -0.02), (0.0, 0.84, -0.02), (0.12, 0.8, -0.02), (0.16, 0.69, -0.02)], 2), 0.006, 3, IRON, caps=False)
    P.col(0, 0, 0.05, W + 0.2, 2.47, D + 0.1)
    P.spot('fire', (0, 0.3, -0.05), light='#ff9a4a')
    return P


def k_barrel_tap():
    P = Piece('barrelTap')
    L, Rm = 0.8, 0.3
    r = lambda t: 0.26 + 0.05 * math.sin(PI * t)
    M = T(0, 0.42, 0, rx=PI / 2) @ T(0, -L / 2, 0)   # (lying along z, its front end at +z)
    lathe(P.wood, [(r(i / 6), L * i / 6) for i in range(7)], 12, PINE, M=M, cap_top=True, cap_bot=True, colfun=lambda j, k: PINE if k % 2 else PINE_D)
    for t in (0.1, 0.32, 0.68, 0.9):
        lathe(P.metal, [(r(t) + 0.006, L * t - 0.018), (r(t) + 0.006, L * t + 0.018)], 12, IRON, M=M)
    for z in (-0.25, 0.25):   # the cradle
        box(P.wood, 0.62, 0.16, 0.08, 0, 0, z, OAK_D, bev=0.012)
        for sx in (-1, 1):
            box(P.wood, 0.1, 0.12, 0.08, sx * 0.24, 0.14, z, OAK_D, rz=-sx * 0.5)
    # the tap: a brass body out of the front head, a spout down, a lever
    cyl(P.metal, 0.02, 0.02, 0.09, 0, 0.35, L / 2 + 0.0, 8, BRASS, rx=PI / 2)
    sweep(P.metal, [(0, 0.35, L / 2 + 0.08), (0, 0.33, L / 2 + 0.12), (0, 0.28, L / 2 + 0.12)], 0.013, 6, BRASS)
    box(P.metal, 0.012, 0.09, 0.02, 0, 0.37, L / 2 + 0.07, BRASS, rz=0.3)
    box(P.wood, 0.14, 0.14, 0.12, 0, 0.0, L / 2 + 0.12, OAK_D)   # a block under the spout, the drip tray on it
    box(P.metal, 0.18, 0.025, 0.14, 0, 0.14, L / 2 + 0.12, '#8a8a8a')
    P.col(0, 0, 0, 0.64, 0.75, L + 0.2)
    P.spot('tap', (0, 0.28, L / 2 + 0.12))
    return P


# ---------------------------------------------------------------- the pier
def hull(P, L, B, Hh, sheer, col_out, col_in, rail, nst=9, nsec=5, transom=False):
    """A clinker-ish open hull along z (bow +z): stations of a half-section (keel → gunwale) mirrored; the outside, the
    inside a few cm in, the gunwale rail on both sides. Returns the gunwale points per station (for thwarts)."""
    out, ins = [], []
    gun = []
    for i in range(nst):
        t = i / (nst - 1)
        z = (t - 0.5) * L
        # the beam: full amidships, to a point at the bow (and a narrower stern, or a transom)
        bw = B / 2 * (math.sin(PI * min(1.0, t * 1.05 + 0.02)) ** 0.7 if not transom else (0.55 + 0.45 * math.sin(PI * (0.5 + 0.5 * t))) if t < 0.5 else math.sin(PI * t) ** 0.7)
        bw = max(bw, 0.01)
        sh = Hh + sheer * ((2 * t - 1) ** 2)
        dep = Hh * (0.25 + 0.75 * math.sin(PI * min(1.0, t * 1.02 + 0.01)) ** 0.5)
        ring = []
        for k in range(nsec + 1):
            a = k / nsec   # 0 the keel, 1 the gunwale
            x = bw * math.sin(a * PI / 2) ** 0.8
            y = (sh - dep) + dep * (1 - math.cos(a * PI / 2)) + (sh - (sh - dep) - dep) * a
            ring.append((x, y, z))
        out.append(ring)
        gun.append(ring[-1])
    def side(rings, sx, inset, col, flip):
        verts, faces, cols = [], [], []
        n = nsec + 1
        for ring in rings:
            for (x, y, z) in ring:
                verts.append((sx * max(0.0, x - inset), y + inset * 0.6, z))
        for i in range(len(rings) - 1):
            for k in range(nsec):
                a, b = i * n + k, i * n + k + 1
                f = [a, b, b + n, a + n]
                if (sx < 0) ^ flip:
                    f = f[::-1]
                faces.append(f)
                cols.append(col if k % 2 else shade(col, 0.9))
        P.wood.add(verts, faces, col, colors=cols)
    for sx in (-1, 1):
        side(out, sx, 0.0, col_out, False)
        side(out, sx, 0.025, col_in, True)
        sweep(P.wood, [(sx * g[0], g[1] + 0.01, g[2]) for g in gun], 0.025, 4, rail, rot=PI / 4)
    return gun, [r_[0] for r_ in out]


def k_rowboat():
    P = Piece('rowboat')
    L, B = 3.0, 1.2
    gun, keel = hull(P, L, B, 0.42, 0.08, BLUE, PINE, '#e8e0cc')
    for z, w in ((-0.75, 0.95), (0.05, 1.08), (0.75, 0.8)):   # the thwarts
        box(P.wood, w, 0.03, 0.2, 0, 0.3, z, PINE_D)
    sweep(P.wood, [(0, k_[1] - 0.025, k_[2]) for k_ in keel[1:-1]], 0.035, 4, BLUE_D, rot=PI / 4)   # the keel, along the bottom
    for sx in (-1, 1):   # two oars shipped along the thwarts; the rowlocks
        M = T(sx * 0.22, 0.34, -0.05, rx=-PI / 2) @ T(0, -1.2, 0)
        cyl(P.wood, 0.02, 0.022, 1.9, 0, 0, 0, 6, PINE, M=M)
        box(P.wood, 0.12, 0.5, 0.02, 0, 1.75, 0, PINE_D, M=M)
        sweep(P.metal, [(sx * 0.55, 0.43, 0.25), (sx * 0.55, 0.5, 0.25), (sx * 0.55, 0.5, 0.33)], 0.01, 4, IRON, caps=False)
    P.col(0, 0, 0, B, 0.5, L)
    return P


def k_sailboat():
    P = Piece('sailboat')
    L, B = 4.6, 1.7
    gun, keel = hull(P, L, B, 0.62, 0.12, '#e8e0cc', PINE, RED, nst=9, nsec=4, transom=True)
    sweep(P.wood, [(0, k_[1] - 0.03, k_[2]) for k_ in keel[1:-1]], 0.045, 4, RED_D, rot=PI / 4)
    grid(P.wood, 2, 3, lambda u, v: ((u - 0.5) * (1.0 - v * 0.75), 0.62, 0.9 + v * 1.25), PINE_D)   # the foredeck
    for z in (-0.6, 0.3):
        box(P.wood, 1.4, 0.035, 0.22, 0, 0.42, z, PINE_D)
    cyl(P.wood, 0.05, 0.035, 4.2, 0, 0.3, 0.8, 8, PINE)   # the mast
    cyl(P.wood, 0.035, 0.03, 2.3, 0, 1.25, 0.8, 6, PINE, rx=-PI / 2)   # the boom (aft along -z)
    # the sail furled on the boom: a fat cloth roll, tied
    sweep(P.cloth, [(0, 1.32, 0.7 - 2.1 * i / 6) for i in range(7)], 0.09, 6, LINEN, rfun=lambda i: (1.0, 1.15, 0.9, 1.1, 0.85, 0.95, 0.6)[i], colfun=lambda j, k: LINEN if j % 2 else shade(LINEN, 0.92))
    for i in (1, 3, 5):
        torus(P.cloth, 0.1, 0.008, 6, 3, RED_D, M=T(0, 1.32, 0.7 - 2.1 * i / 6))
    for sx in (-1, 1):   # the shrouds
        sweep(P.cloth, [(sx * 0.02, 4.3, 0.8), (sx * 0.8, 0.66, 0.65)], 0.006, 3, ROPE, caps=False)
    sweep(P.cloth, [(0, 4.3, 0.8), (0, 0.72, 2.25)], 0.006, 3, ROPE, caps=False)
    box(P.wood, 0.05, 0.75, 0.32, 0, -0.1, -L / 2 - 0.08, PINE_D, bev=0.012)   # the rudder and the tiller
    box(P.wood, 0.04, 0.04, 0.7, 0, 0.62, -L / 2 + 0.25, PINE, rx=-0.15)
    P.col(0, 0, 0, B, 0.7, L)
    P.col(0, 0.7, 0.8, 0.12, 3.8, 0.12)
    return P


def k_net_rack():
    P = Piece('netRack')
    W = 2.2
    for sx in (-1, 1):
        box(P.wood, 0.1, 1.9, 0.1, sx * W / 2, 0, 0, '#8a6a4a', bev=0.012)
        box(P.wood, 0.1, 0.06, 0.5, sx * W / 2, 0, 0, '#7a5a3a')
    box(P.wood, W + 0.25, 0.08, 0.1, 0, 1.82, 0, '#8a6a4a', bev=0.012)
    # the net over the bar: down the front and the back, sagging, a darker mesh band every row
    def net(u, v, side):
        x = (u - 0.5) * (W - 0.15)
        y = 1.82 - v * 1.3 + 0.08 * math.sin(PI * u) * v
        z = side * (0.04 + 0.08 * v + 0.05 * v * (1 if round(u * 8) % 2 else -0.3))
        return (x, y, z)
    for side in (1, -1):
        grid(P.cloth, 8, 4, lambda u, v, s=side: net(u, v, s), '#b0a478', flip=side < 0,
             colfun=lambda u, v: '#b0a478' if (int(v * 4) + int(u * 8)) % 2 else '#8a8060')
    for k in range(8):   # cork floats along the bottom edge
        x = (k / 7 - 0.5) * (W - 0.3)
        box(P.cloth, 0.08, 0.05, 0.05, x, 0.52 + 0.04 * math.sin(PI * (k / 7)), 0.13, '#c88a3a')
    P.col(0, 0, 0, W + 0.25, 1.9, 0.5)
    return P


def k_life_ring():
    P = Piece('lifeRing')
    box(P.wood, 0.14, 1.5, 0.14, 0, 0, 0, '#8a6a4a', bev=0.015)
    box(P.wood, 0.2, 0.05, 0.2, 0, 1.5, 0, '#6a4a2a', bev=0.012)
    sweep(P.metal, [(0, 1.25, 0.07), (0, 1.25, 0.14), (0, 1.3, 0.16)], 0.01, 4, IRON, caps=False)
    torus(P.cloth, 0.27, 0.06, 14, 5, RED, M=T(0, 1.0, 0.16), colfun=lambda i, j: RED if (i // 2) % 2 == 0 else '#f0ece0')
    torus(P.cloth, 0.12, 0.012, 8, 3, ROPE, M=T(0, 0.5, 0.09, ry=0.2))
    P.col(0, 0, 0, 0.2, 1.55, 0.2)
    P.col(0, 0.7, 0.16, 0.66, 0.6, 0.14)
    return P


def crate(P, w, h, d, x, y, z, ry, c):
    M = T(x, y, z, ry=ry)
    box(P.wood, w - 0.03, h - 0.03, d - 0.03, 0, 0.015, 0, c, M=M)
    dk = shade(c, 0.78)
    for sx in (-1, 1):   # corner posts at the front and back, bands round the top and foot
        for sz in (-1, 1):
            box(P.wood, 0.05, h, 0.05, sx * (w / 2 - 0.025), 0, sz * (d / 2 - 0.025), dk, M=M)
    for yy in (0.0, h - 0.05):
        for sz in (-1, 1):
            box(P.wood, w - 0.1, 0.05, 0.02, 0, yy, sz * (d / 2 - 0.005), dk, M=M)
        for sx in (-1, 1):
            box(P.wood, 0.02, 0.05, d - 0.1, sx * (w / 2 - 0.005), yy, 0, dk, M=M)
    box(P.wood, w - 0.12, 0.03, 0.012, 0, h * 0.45, d / 2, dk, M=M, rz=0.6)   # a brace across the front


def k_crates():
    P = Piece('crates')
    crate(P, 0.7, 0.6, 0.6, -0.36, 0, 0, 0.05, PINE)
    crate(P, 0.6, 0.55, 0.55, 0.34, 0, 0.05, -0.12, shade(PINE, 0.92))
    crate(P, 0.48, 0.4, 0.45, -0.3, 0.6, 0.0, 0.25, PINE)
    P.col(-0.36, 0, 0, 0.72, 1.0, 0.62)
    P.col(0.34, 0, 0.05, 0.62, 0.55, 0.58, -0.12)
    return P


def k_fish_stall():
    P = Piece('fishStall')
    W, D, H = 1.6, 0.8, 0.85
    box(P.wood, W, 0.05, D, 0, H - 0.05, 0, PINE, bev=0.012)
    for sx in (-1, 1):
        for sz in (-1, 1):
            box(P.wood, 0.06, H - 0.05, 0.06, sx * (W / 2 - 0.05), 0, sz * (D / 2 - 0.05), PINE_D)
    box(P.wood, W - 0.1, 0.12, D - 0.12, 0, H, 0.0, '#7a8a8a')   # the tray, crushed ice in it
    box(P.stone, W - 0.16, 0.02, D - 0.18, 0, H + 0.1, 0.0, '#e8f2f2')
    rng = random.Random(9)
    for k in range(9):   # fish on the ice, heads to the front
        x, z = (k % 5 - 2) * 0.27 + rng.uniform(-0.03, 0.03), -0.15 + (k // 5) * 0.28 + rng.uniform(-0.02, 0.02)
        c = rng.choice(('#8aa0b0', '#a8b8b8', '#c8a080'))
        M = T(x, H + 0.13, z, ry=rng.uniform(-0.35, 0.35) + PI / 2)
        P.cloth.add([(-0.11, 0, 0), (0.0, 0, 0.04), (0.11, 0, 0), (0.0, 0, -0.04), (0.0, 0.035, 0)], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]], c, M)
        P.cloth.add([(-0.11, 0, 0), (-0.17, 0.0, 0.045), (-0.17, 0.0, -0.045), (-0.11, 0.02, 0)], [[0, 1, 3], [0, 3, 2]], shade(c, 0.8), M)
    # the awning on two posts at the back and a light frame, striped, its front edge scalloped
    for sx in (-1, 1):
        box(P.wood, 0.05, 2.15, 0.05, sx * (W / 2 + 0.02), 0, -D / 2 - 0.02, PINE_D)
        sweep(P.wood, [(sx * (W / 2 + 0.02), 2.1, -D / 2 - 0.02), (sx * (W / 2 + 0.02), 1.82, D / 2 + 0.3)], 0.02, 4, PINE_D)
    def aw(u, v):
        return ((u - 0.5) * (W + 0.14), 2.14 - v * 0.3 + 0.02 * math.sin(PI * u), -D / 2 - 0.02 + v * (D + 0.32))
    sheet2(P.cloth, 8, 2, aw, RED, th=0.01, colfun=lambda u, v: RED if int(u * 8) % 2 == 0 else '#f0ece0')
    for i in range(8):   # the scallops
        a, b = aw(i / 8, 1.0), aw((i + 1) / 8, 1.0)
        P.cloth.add([a, b, ((a[0] + b[0]) / 2, a[1] - 0.09, a[2] + 0.005)], [[0, 1, 2], [0, 2, 1]], RED if i % 2 == 0 else '#f0ece0')
    P.col(0, 0, 0, W, H + 0.14, D)
    P.spot('seller', (0, 0, -D / 2 - 0.45), facing=0)
    return P


def k_office_door():
    """The harbour office's painted door: the leaf only (0.95 × 2.1, its hinge at the left edge, x = 0)."""
    P = Piece('officeDoor')
    W, H, Dd = 0.95, 2.1, 0.06
    X = W / 2
    box(P.wood, W, H, Dd, X, 0, 0, BLUE, bev=0.01)
    for j, (y0, hh) in enumerate(((0.12, 0.62), (0.82, 0.5), (1.4, 0.58))):   # raised panels, edged in white
        for sx in (-1, 1):
            box(P.wood, 0.34, hh, 0.014, X + sx * 0.2, y0, Dd / 2 + 0.004, '#f0ece0')
            box(P.wood, 0.3, hh - 0.04, 0.012, X + sx * 0.2, y0 + 0.02, Dd / 2 + 0.012, shade(BLUE, 1.12))
    # the painted anchor across the top panels (a raised white shape on the blue)
    A = T(X, 1.6, Dd / 2 + 0.019)
    box(P.wood, 0.03, 0.4, 0.008, 0, -0.18, 0, '#f0ece0', M=A)
    box(P.wood, 0.2, 0.03, 0.008, 0, 0.12, 0, '#f0ece0', M=A)
    torus(P.wood, 0.035, 0.009, 8, 3, '#f0ece0', M=A @ T(0, 0.26, 0))
    sweep(P.wood, catmull([(-0.15, -0.08, 0), (-0.12, -0.17, 0), (0, -0.21, 0), (0.12, -0.17, 0), (0.15, -0.08, 0)], 2), 0.012, 4, '#f0ece0', M=A)
    box(P.metal, 0.22, 0.05, 0.012, X, 0.98, Dd / 2 + 0.006, BRASS)   # the letter plate
    torus(P.metal, 0.05, 0.009, 10, 4, BRASS, M=T(X, 1.25, Dd / 2 + 0.03))   # the knocker
    cyl(P.metal, 0.02, 0.02, 0.025, X, 1.3, Dd / 2, 8, BRASS, rx=PI / 2)
    for y in (0.25, 1.05, 1.85):   # hinges on the left edge
        box(P.metal, 0.28, 0.05, 0.012, 0.14, y, Dd / 2 + 0.005, IRON)
    box(P.metal, 0.06, 0.16, 0.02, W - 0.09, 0.95, Dd / 2 + 0.008, IRON)
    P.col(X, 0, 0, W, H, Dd)
    P.spot('hinge', (0, 0, 0), axis='y')
    return P


# ---------------------------------------------------------------- the HQ (Funfrock's, dark)
def spear(slot, x, y, z, s, col, M=I4):
    slot.add([(x - s, y, z - s), (x + s, y, z - s), (x + s, y, z + s), (x - s, y, z + s), (x, y + s * 4, z)],
             [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [3, 2, 1, 0]], col, M)


def k_gate_post():
    P = Piece('gatePost')
    for k in range(5):   # five courses, a shade apart
        box(P.stone, 0.56, 0.5, 0.56, 0, k * 0.5, 0, DARK_STONE if k % 2 else shade(DARK_STONE, 0.9), bev=0.012)
    box(P.stone, 0.66, 0.12, 0.66, 0, 0, 0, DARK_STONE_D)
    box(P.stone, 0.66, 0.1, 0.66, 0, 2.5, 0, DARK_STONE_D, bev=0.015)
    P.stone.add([(-0.28, 2.6, -0.28), (0.28, 2.6, -0.28), (0.28, 2.6, 0.28), (-0.28, 2.6, 0.28), (0, 2.85, 0)],
                [[0, 4, 1], [1, 4, 2], [2, 4, 3], [3, 4, 0]], DARK_STONE)
    lathe(P.metal, [(0.0, 2.8), (0.05, 2.82), (0.08, 2.9), (0.05, 2.98), (0.0, 3.0)], 8, IRON)
    for y in (0.4, 1.9):   # the hinge pins for a leaf on the post's +x side
        box(P.metal, 0.1, 0.06, 0.06, 0.31, y, 0, IRON)
    P.col(0, 0, 0, 0.66, 2.85, 0.66)
    P.spot('hingeX', (0.36, 0, 0), axis='y', note='a leaf hinges here; mirror the post (scale x -1) for the other side')
    return P


def k_gate_leaf():
    """One leaf, its hinge at x 0, reaching +x 1.4 m; the other leaf is this one mirrored (scale x -1)."""
    P = Piece('gateLeaf')
    W, H = 1.4, 2.2
    for y in (0.15, 1.05, 1.95):
        box(P.metal, W, 0.06, 0.05, W / 2, y, 0, IRON)
    for x in (0.03, W - 0.03):
        box(P.metal, 0.06, H, 0.06, x, 0, 0, IRON)
    n = 8
    for i in range(n):
        x = 0.1 + (W - 0.2) * i / (n - 1)
        box(P.metal, 0.025, H - 0.05, 0.025, x, 0.05, 0, IRON_D)
        spear(P.metal, x, H, 0, 0.025, IRON)
    # a scroll across the middle rail, the lock box on the meeting edge
    for sx in (-1, 1):
        sweep(P.metal, catmull([(W / 2, 1.08, 0), (W / 2 + sx * 0.12, 1.2, 0), (W / 2 + sx * 0.25, 1.15, 0), (W / 2 + sx * 0.22, 1.08, 0), (W / 2 + sx * 0.16, 1.11, 0)], 2), 0.012, 4, IRON)
    box(P.metal, 0.12, 0.22, 0.09, W - 0.08, 0.95, 0, IRON_D, bev=0.01)
    P.col(W / 2, 0, 0, W, H, 0.08)
    P.spot('hinge', (0, 0, 0), axis='y', open=1.4)
    return P


def k_fence():
    P = Piece('fence')
    W = 2.5
    box(P.stone, W, 0.45, 0.4, 0, 0, 0, DARK_STONE, bev=0.02)
    box(P.stone, W + 0.04, 0.06, 0.46, 0, 0.45, 0, DARK_STONE_D, bev=0.012)
    box(P.stone, 0.48, 1.9, 0.48, W / 2 - 0.24, 0, 0, DARK_STONE, bev=0.02)   # a pier at the +x end (the run's join)
    box(P.stone, 0.56, 0.08, 0.56, W / 2 - 0.24, 1.9, 0, DARK_STONE_D, bev=0.012)
    for y in (0.6, 1.6):
        box(P.metal, W - 0.5, 0.05, 0.04, -0.24, y, 0, IRON)
    n = 11
    for i in range(n):
        x = -W / 2 + 0.08 + (W - 0.62) * i / (n - 1)
        box(P.metal, 0.024, 1.28, 0.024, x, 0.51, 0, IRON_D)
        spear(P.metal, x, 1.79, 0, 0.022, IRON)
    P.col(0, 0, 0, W, 1.85, 0.4)
    return P


def k_pipe_run():
    """The chimney's pipe run: out of the wall at 2.4 m, along 2 m, an elbow down and one up into the chimney stack."""
    P = Piece('pipeRun')
    R = 0.13
    run = catmull([(-1.25, 2.4, -0.25), (-1.2, 2.4, 0.1), (-0.95, 2.4, 0.25), (0.6, 2.4, 0.25), (0.9, 2.55, 0.25), (1.0, 2.9, 0.25), (1.0, 3.5, 0.25)], 2)
    sweep(P.metal, run, R, 10, '#4a4440', colfun=lambda j, k: '#4a4440' if (j // 3) % 2 == 0 else '#54504a')
    for p in ((-1.24, 2.4, -0.2), (-0.4, 2.4, 0.25), (0.3, 2.4, 0.25), (1.0, 3.2, 0.25)):   # flanges with bolts
        ax = 'z' if p[0] < -1.2 else ('y' if p[1] > 3 else 'x')
        M = T(*p, rx=PI / 2 if ax == 'z' else 0, rz=-PI / 2 if ax == 'x' else 0)
        lathe(P.metal, [(R + 0.005, -0.03), (R + 0.04, -0.02), (R + 0.04, 0.03)], 10, IRON, M=M)
    for x in (-0.6, 0.45):   # brackets down to the wall face behind (z -0.3)
        sweep(P.metal, [(x, 2.25, 0.25), (x, 2.25, -0.3)], 0.02, 4, IRON)
        sweep(P.metal, catmull([(x, 2.25, 0.25), (x, 2.4 - R - 0.01, 0.25)], 1), 0.012, 4, IRON, caps=False)
        box(P.metal, 0.12, 0.2, 0.02, x, 2.15, -0.3, IRON_D)
    P.col(-0.1, 2.25, 0.25, 2.3, 0.32, 0.32)
    return P


def k_hatch():
    P = Piece('hatch')
    S = 1.0
    for k in range(4):   # the frame, flush in the floor, its lip 4 cm up
        a = k * PI / 2
        box(P.metal, S + 0.12, 0.05, 0.08, math.sin(a) * (S / 2 + 0.02), 0, math.cos(a) * (S / 2 + 0.02), IRON_D, ry=a)
    box(P.metal, S - 0.02, 0.05, S - 0.02, 0, 0.0, 0, IRON, bev=0.012)
    for sx in (-1, 1):
        box(P.metal, S - 0.1, 0.02, 0.1, 0, 0.05, sx * 0.25, IRON_D)
    for i in range(8):   # bolt heads round the rim
        a = 2 * PI * i / 8 + PI / 8
        box(P.metal, 0.04, 0.025, 0.04, math.sin(a) * 0.43 * 1.08, 0.05, math.cos(a) * 0.43 * 1.08, IRON_D, ry=a)
    # the wheel, chained to the frame, a padlock, the seal
    W = T(0, 0.13, 0, rx=-PI / 2)
    torus(P.metal, 0.2, 0.018, 12, 4, '#5a5048', M=W)
    for k in range(3):
        box(P.metal, 0.4, 0.02, 0.02, 0, -0.01, 0, '#5a5048', rz=k * PI / 3, M=W)
    cyl(P.metal, 0.04, 0.04, 0.08, 0, 0.05, 0, 8, IRON)
    for k in range(5):   # the chain from the wheel's rim across to the frame
        x = 0.2 + k * 0.07
        box(P.metal, 0.07, 0.014, 0.025 if k % 2 else 0.014, x, 0.12 - k * 0.02, 0.0, IRON, rx=0 if k % 2 == 0 else PI / 2)
    box(P.metal, 0.09, 0.1, 0.04, 0.58, 0.0, 0.0, '#8a7a5a', bev=0.012)
    sweep(P.metal, catmull([(0.55, 0.09, 0), (0.55, 0.13, 0), (0.58, 0.15, 0), (0.61, 0.13, 0), (0.61, 0.09, 0)], 2), 0.008, 4, IRON, caps=False)
    cyl(P.cloth, 0.045, 0.045, 0.012, 0, 0.055, 0.3, 10, '#a82a2a')   # a red wax seal on the strap
    P.col(0, 0, 0, S + 0.12, 0.1, S + 0.12)
    return P


def k_valve_panel():
    """The pressure-valve panel of the HQ's inner room, on the wall (its back at z 0, 1.6 × 1.2, the foot at 0.6 m):
    three valves, each with a gauge above it. The wheels and needles are apart (valveWheel, gaugeNeedle) at the spots
    wheel0-2 (turn about z) and needle0-2 (turn about z; 0 straight up, the red zone from 0.75 rad to 1.2)."""
    P = Piece('valvePanel')
    W, H, y0 = 1.6, 1.2, 0.6
    box(P.metal, W, H, 0.05, 0, y0, 0.025, '#4a4e50')
    box(P.metal, W + 0.06, 0.06, 0.08, 0, y0 + H - 0.03, 0.04, IRON_D)
    box(P.metal, W + 0.06, 0.06, 0.08, 0, y0 - 0.03, 0.04, IRON_D)
    sweep(P.metal, [(-W / 2 - 0.2, y0 + 0.2, 0.15), (W / 2 + 0.2, y0 + 0.2, 0.15)], 0.045, 8, COPPER)   # the manifold
    for i, x in enumerate((-0.5, 0.0, 0.5)):
        sweep(P.metal, [(x, y0 + 0.2, 0.15), (x, y0 + 0.42, 0.15)], 0.03, 8, COPPER, caps=False)
        lathe(P.metal, [(0.0, -0.06), (0.065, -0.04), (0.065, 0.04), (0.0, 0.06)], 6, BRASS, M=T(x, y0 + 0.47, 0.15, rx=0))   # the valve body
        cyl(P.metal, 0.012, 0.012, 0.12, x, y0 + 0.47, 0.15, 6, IRON, rx=PI / 2)   # its stem out to the wheel
        P.spot('wheel%d' % i, (x, y0 + 0.47, 0.28), axis='z')
        # the gauge above: a brass rim, a face with its zones (green, yellow, red), a pipe up from the valve
        sweep(P.metal, [(x + 0.08, y0 + 0.5, 0.15), (x + 0.08, y0 + 0.78, 0.15), (x, y0 + 0.82, 0.1)], 0.012, 4, COPPER, caps=False)
        G = T(x, y0 + 0.9, 0.06)
        lathe(P.metal, [(0.13, 0.0), (0.135, 0.03), (0.12, 0.045), (0.11, 0.035)], 10, BRASS, M=G @ T(rx=PI / 2), cap_bot=True)
        def zone(k):
            a = 2 * PI * k / 12   # (a disc wedge's angle from +x; the dial's sweep from -2.3 to +1.2 rad off "up")
            off = math.atan2(math.cos(a), math.sin(a)) * -1   # (angle off straight up, clockwise +)
            if -2.4 < off < 0.4:
                return '#f0ece0'
            if off < 0.75:
                return '#e8d050'
            if off < 1.25:
                return '#c83a2a'
            return '#f0ece0'
        disc(P.metal, 0.105, 12, '#f0ece0', M=G @ T(0, 0, 0.036), colfun=zone)
        P.spot('needle%d' % i, (x, y0 + 0.9, 0.1), axis='z', zero='up', red=[0.75, 1.25])
    P.col(0, y0, 0.1, W + 0.4, H, 0.2)
    return P


def k_valve_wheel():
    P = Piece('valveWheel')
    torus(P.metal, 0.11, 0.014, 12, 4, RED)
    for k in range(3):
        box(P.metal, 0.22, 0.016, 0.016, 0, -0.008, 0, RED_D, rz=k * PI / 3)
    cyl(P.metal, 0.025, 0.025, 0.04, 0, 0, -0.02, 6, IRON, rx=PI / 2)
    P.spot('centre', (0, 0, 0), axis='z', note='its centre at the panel spot wheel<i>')
    return P


def k_gauge_needle():
    P = Piece('gaugeNeedle')
    P.metal.add([(-0.006, -0.015, 0), (0.006, -0.015, 0), (0.0018, 0.09, 0), (-0.0018, 0.09, 0)], [[0, 1, 2, 3], [3, 2, 1, 0]], '#1a1a1a')
    cyl(P.metal, 0.012, 0.012, 0.008, 0, 0, -0.004, 8, '#1a1a1a', rx=PI / 2)
    P.spot('pivot', (0, 0, 0), axis='z', note='pointing +y at angle 0; at the panel spot needle<i>')
    return P


PIECES = [
    ('library', [lambda: k_shelf(1.6, 1), lambda: k_shelf(0.9, 2), k_reading_table, k_reading_chair, k_ladder, k_bedroll, k_blankets, k_catalogue]),
    ('tavern', [k_bar, k_backbar, k_round_table, k_stool, k_hearth, k_barrel_tap]),
    ('pier', [k_rowboat, k_sailboat, k_net_rack, k_life_ring, k_crates, k_fish_stall, k_office_door]),
    ('hq', [k_gate_post, k_gate_leaf, k_fence, k_pipe_run, k_hatch, k_valve_panel, k_valve_wheel, k_gauge_needle]),
]
LIMIT = {'shelf160': 900, 'shelf90': 900, 'backbar': 900, 'rowboat': 800, 'sailboat': 800}


# ---------------------------------------------------------------- the soft AO (ray casts against the piece and the floor)
def hemisphere(n=20):
    out = []
    for k in range(n):   # cosine-weighted, a golden spiral
        u = (k + 0.5) / n
        r, a = math.sqrt(u), k * 2.399963
        out.append((r * math.cos(a), r * math.sin(a), math.sqrt(max(0.0, 1 - u))))
    return out


HEMI = hemisphere(20)


def ao_baker(piece, floor=True):
    verts, polys = [], []
    for s in piece.s.values():
        o = len(verts)
        verts += s.v
        polys += [[i + o for i in f] for f in s.f]
    if floor:
        o = len(verts)
        verts += [(-8, 0, -8), (8, 0, -8), (8, 0, 8), (-8, 0, 8)]
        polys.append([o, o + 3, o + 2, o + 1])
    bvh = BVHTree.FromPolygons(verts, polys, all_triangles=False, epsilon=0.0)
    cache = {}
    DIST = 0.42

    def ao(p, n):
        key = (round(p[0], 3), round(p[1], 3), round(p[2], 3), round(n[0], 2), round(n[1], 2), round(n[2], 2))
        if key in cache:
            return cache[key]
        N = Vector(n).normalized()
        t = N.orthogonal().normalized()
        b = N.cross(t)
        o = Vector(p) + N * 0.004
        occ = 0.0
        for (x, y, z) in HEMI:
            d = t * x + b * y + N * z
            hit = bvh.ray_cast(o, d, DIST)
            if hit[0] is not None:
                occ += (1 - hit[3] / DIST) ** 0.6
        v = 1 - 0.62 * occ / len(HEMI)
        cache[key] = v
        return v
    return ao


# ---------------------------------------------------------------- export (packed as props117_pack.mjs packs: Int16 /2000, Int8 /127, sRGB bytes, Uint16)
def b64(fmt, vals):
    return base64.b64encode(struct.pack('<%d%s' % (len(vals), fmt), *vals)).decode('ascii')


def pack_slot(s, ao):
    tris = [(f[0], f[k], f[k + 1]) for f in s.f for k in range(1, len(f) - 1)]
    cols = [c for f, c in zip(s.f, s.c) for k in range(1, len(f) - 1)]
    cn = corner_normals(s.v, tris, ANGLE[s.kind])
    idx, P16, N8, C8, I = {}, [], [], [], []
    for t, ns, c in zip(tris, cn, cols):
        rgb = hexrgb(c)
        for vi, nn in zip(t, ns):
            p = s.v[vi]
            k_ = ao(p, nn)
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
    n = len(P16) // 3
    assert n < 65536, s.kind
    return {'n': n, 'p': b64('h', P16), 'q': b64('b', N8), 'c': b64('B', C8), 'i': b64('H', I)}, len(tris)


def bounds(piece):
    xs, ys, zs = [], [], []
    for s in piece.s.values():
        for (x, y, z) in s.v:
            xs.append(x), ys.append(y), zs.append(z)
    return [round(min(xs), 3), round(min(ys), 3), round(min(zs), 3), round(max(xs), 3), round(max(ys), 3), round(max(zs), 3)]


def blend_piece(piece, x0, z0):
    for s in piece.s.values():
        if not s.f:
            continue
        me = bpy.data.meshes.new('%s.%s' % (piece.name, s.kind))
        me.from_pydata([gb((p[0] + x0, p[1], p[2] + z0)) for p in s.v], [], s.f)
        ca = me.color_attributes.new('Col', 'BYTE_COLOR', 'CORNER')
        k = 0
        for poly, c in zip(me.polygons, s.c):
            r, g, b = [v / 255 for v in hexrgb(c)]
            for _ in poly.loop_indices:
                ca.data[k].color = (r, g, b, 1)
                k += 1
        ob = bpy.data.objects.new('%s.%s' % (piece.name, s.kind), me)
        ob['lba3_piece'], ob['lba3_material'] = piece.name, s.kind
        bpy.context.scene.collection.objects.link(ob)


def run(PIECES, LIMIT, OUT, BLEND, order='ORDER-122', tag='kit122'):
    """Build every piece, bake its AO, pack it and write the export (ORDER-126: kit126_poly.py builds its own pieces
    with this, so both kits are made and read the same way)."""
    if BLEND:
        bpy.ops.wm.read_factory_settings(use_empty=True)
    out = {'version': 1, 'order': order, 'groups': {}, 'pieces': {}}
    total, over = 0, []
    for gi, (group, fns) in enumerate(PIECES):
        out['groups'][group] = []
        for pi, fn in enumerate(fns):
            piece = fn()
            ao = ao_baker(piece)
            e = {'slots': {}, 'tris': 0}
            for kind, s in piece.s.items():
                if not s.f:
                    continue
                d, nt = pack_slot(s, ao)
                e['slots'][kind] = d
                e['tris'] += nt
            e['bounds'] = bounds(piece)
            e['colliders'] = piece.colliders
            if piece.spots:
                e['spots'] = piece.spots
            out['pieces'][piece.name] = e
            out['groups'][group].append(piece.name)
            total += e['tris']
            lim = LIMIT.get(piece.name, 600)
            if e['tris'] > lim:
                over.append((piece.name, e['tris'], lim))
            print('%s %-14s %4d tris  (limit %d)  %s' % (tag, piece.name, e['tris'], lim, ' '.join('%s:%d' % (k, v['n']) for k, v in e['slots'].items())))
            if BLEND:
                blend_piece(piece, pi * 3.0, -gi * 5.0)
    os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
    json.dump(out, open(OUT, 'w'), separators=(',', ':'))
    print(tag, 'total tris', total, 'pieces', len(out['pieces']), 'OVER', over)
    if BLEND:
        os.makedirs(os.path.dirname(os.path.abspath(BLEND)), exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(BLEND))


if __name__ == '__main__':
    run(PIECES, LIMIT, OUT, BLEND)
