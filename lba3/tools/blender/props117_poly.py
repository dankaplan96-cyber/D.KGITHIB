# ORDER-117: the first hour's weakest props, rebuilt in Blender (our own shapes, LBA-flavoured: chunky, bevelled, a
# readable silhouette from the play camera). Eight kinds, each in its game frame (metres; +y up, +z its front, the
# origin on the floor at its middle, as the game places the code-built one it replaces):
#   barrel   the house's barrels (town.js barrel): staves with grooves, a bulge, a chime and a plank lid, four hoops
#   bench    the benches at the house and on the harbour (town.js / island.js bench): bevelled slats on cast-iron sides
#            with scrolled arms
#   tools    the yard's tools (town.js tools): a rake with bent tines, a spade with a D grip, a watering can
#   laundry  the yard's washing line (town.js laundry): a T post (the line at 2.1 m), three cloths (a shirt, a towel,
#            trousers) hanging in folds from two pegs each
#   netheap  the harbour's net heap (island.js netHeap): a folded net in a heap, cork floats, a rope coil
#   bellpost the harbour bell's post (story/prologue.js buildBell): a squared post on a collar, its arm on a curved brace,
#            an iron hook; the bell with its crown and lip
#   signpost the pictogram signposts (island.js signpost): a chamfered post with a capped top and a foot brace, the
#            board's moulded frame and drip cap (the painted board stays the game's)
#   sign     the street signs (town.js sign, "Bug St."): a chamfered post, the board's frame and two iron straps
# Each kind's parts are grouped in slots, one slot per game material (the material the code-built prop used), so the
# game draws it with the materials it had: no new draw call. Textured slots get box-projected UVs in metres (the
# game's own rule, props.js mergeEntries), so the texture keeps its neighbours' density; vertex-coloured slots carry
# their colours (a grey vertex is a tint the game sets: a cloth's colour).
#   blender -b --factory-startup -P tools/blender/props117_poly.py -- <out.json> [<work dir for the .blend files>]
import json
import math
import os
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lbapoly import catmull, corner_normals, gb, hexrgb  # noqa: E402

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))   # (the game folder: relative paths are its)
OUT = os.path.join(ROOT, args[0])
WORK = os.path.join(ROOT, args[1]) if len(args) > 1 else None
PI = math.pi


def T(x=0, y=0, z=0, rx=0, ry=0, rz=0, s=(1, 1, 1)):
    """A transform in game axes: translate · rotate (Y, then X, then Z: the game's YXZ) · scale."""
    R = Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(rz, 4, 'Z')
    S = Matrix.Diagonal((s[0], s[1], s[2], 1))
    return Matrix.Translation((x, y, z)) @ R @ S


class Slot:
    def __init__(self, name, color='#ffffff', angle=40, uv=True):
        self.name, self.color, self.angle, self.uv = name, color, angle, uv
        self.v, self.f, self.c = [], [], []

    def add(self, verts, faces, color=None, M=None):
        o = len(self.v)
        for p in verts:
            q = M @ Vector(p) if M is not None else Vector(p)
            self.v.append((q.x, q.y, q.z))
        for f in faces:
            self.f.append([i + o for i in f])
            self.c.append(color or self.color)
        return self

    def add_bm(self, bm, M=None, color=None):
        bm.verts.ensure_lookup_table()
        idx = {v: i for i, v in enumerate(bm.verts)}
        self.add([tuple(v.co) for v in bm.verts], [[idx[v] for v in f.verts] for f in bm.faces], color, M)
        bm.free()
        return self


# ---------------------------------------------------------------- primitives (bmesh, in game axes)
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


def lathe(slot, prof, n, M=None, color=None, cap_top=False, cap_bot=False, rfun=None):
    """prof: [(r, y)] bottom to top; rfun(a, r, y) → r (staves, grooves)."""
    verts, faces = [], []
    for (r, y) in prof:
        for k in range(n):
            a = 2 * PI * k / n
            rr = rfun(a, r, y) if rfun else r
            verts.append((rr * math.sin(a), y, rr * math.cos(a)))
    for j in range(len(prof) - 1):
        for k in range(n):
            a, b = j * n + k, j * n + (k + 1) % n
            faces.append([a, b, b + n, a + n])
    if cap_top:
        faces.append([(len(prof) - 1) * n + k for k in range(n)])
    if cap_bot:
        faces.append([k for k in reversed(range(n))])
    slot.add(verts, faces, color, M)


def frames(path):
    """Parallel-transport frames along a polyline (tangent, normal, binormal)."""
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


def sweep(slot, path, r, n=6, color=None, M=None, caps=True, rot=0.0, ry=None):
    """A tube of n sides along a path (radius r, or ry across for a flat bar)."""
    verts, faces = [], []
    F = frames(path)
    for (p, t, nn, b) in F:
        for k in range(n):
            a = 2 * PI * k / n + rot
            q = p + nn * (math.cos(a) * r) + b * (math.sin(a) * (ry if ry else r))
            verts.append(tuple(q))
    # (outward whatever the frames' handedness: the first quad's normal against the way out from the path)
    q0, q1, q2 = Vector(verts[0]), Vector(verts[1 % n]), Vector(verts[n + 1 % n])
    out = (q1 - q0).cross(q2 - q0).dot(q0 - F[0][0]) >= 0
    for j in range(len(F) - 1):
        for k in range(n):
            a, c = j * n + k, j * n + (k + 1) % n
            faces.append([a, c, c + n, a + n] if out else [a, a + n, c + n, c])
    if caps and not out:
        faces.append([k for k in range(n)])
        faces.append([(len(F) - 1) * n + k for k in reversed(range(n))])
    elif caps:
        faces.append([k for k in reversed(range(n))])
        faces.append([(len(F) - 1) * n + k for k in range(n)])
    slot.add(verts, faces, color, M)


def grid(slot, w, h, nx, ny, fn, color_fn=None, M=None, flip=False):
    """A sheet: (u, v) in 0..1 → fn(u, v) → (x, y, z); colour per face by color_fn(u, v) (the face's middle)."""
    verts, faces, cols = [], [], []
    for j in range(ny + 1):
        for i in range(nx + 1):
            verts.append(fn(i / nx, j / ny))
    o = len(slot.v)
    for j in range(ny):
        for i in range(nx):
            a = j * (nx + 1) + i
            f = [a, a + 1, a + nx + 2, a + nx + 1]
            if flip:
                f.reverse()
            col = color_fn((i + 0.5) / nx, (j + 0.5) / ny) if color_fn else None
            faces.append((f, col))
    for p in verts:
        q = M @ Vector(p) if M is not None else Vector(p)
        slot.v.append((q.x, q.y, q.z))
    for f, col in faces:
        slot.f.append([i + o for i in f])
        slot.c.append(col or slot.color)


# ---------------------------------------------------------------- the kinds
def k_barrel():
    body, lid, iron = Slot('body', '#c89060', 50), Slot('lid', '#a87040', 30), Slot('iron', '#3a3a3a', 50)
    H, NS = 0.95, 14
    r = lambda t: 0.335 + 0.065 * math.sin(PI * t)   # (the bulge: 0.335 at the ends, 0.40 in the middle)
    prof = [(r(i / 8), H * i / 8) for i in range(9)]
    # the chime: over the top edge and down inside to the lid
    prof += [(r(1) - 0.028, H), (r(1) - 0.028, H - 0.045)]

    def staves(a, rr, y):   # (a groove between staves: every other column pulled in 6 mm)
        k = round(a / (2 * PI) * NS * 2) % 2
        return rr - (0.006 if k == 0 and y < H - 0.001 else 0.0)
    lathe(body, prof, NS * 2, rfun=staves, cap_bot=False)
    # the lid: five planks across, a little apart, inside the chime
    R = r(1) - 0.03
    for i in range(5):
        x0 = -R + i * 2 * R / 5
        w = 2 * R / 5 - 0.008
        cx = x0 + w / 2 + 0.004
        half = math.sqrt(max(0.0, R * R - cx * cx)) * 0.98
        lid.add_bm(bm_box(w, 0.03, 2 * half, 0.0, 1), T(cx, H - 0.06, 0))
    # four hoops (a band 4 cm tall, 7 mm proud)
    for t in (0.07, 0.3, 0.7, 0.93):
        y, rr = H * t, r(t) + 0.007
        lathe(iron, [(rr - 0.009, y - 0.02), (rr, y - 0.02), (rr, y + 0.02), (rr - 0.009, y + 0.02)], 20, cap_top=False)
    # the bung: an iron-ringed plug on one stave
    iron.add_bm(bm_cyl(0.035, 0.035, 0.02, 8), T(0, 0.5, r(0.53) - 0.004, rx=PI / 2))
    return [body, lid, iron]


def k_bench():
    wood, iron = Slot('wood', '#d8443a', 35), Slot('iron', '#2f3236', 50)
    for i in range(3):   # the seat: three slats, the front one's edge rounded more
        wood.add_bm(bm_box(1.7, 0.045, 0.13, 0.016 if i < 2 else 0.022, 1), T(0, 0.46, -0.16 + i * 0.16))
    for i in range(2):   # the back: two slats on the tilt
        wood.add_bm(bm_box(1.7, 0.05, 0.12, 0.016, 1), T(0, 0.72 + i * 0.16, -0.31 - i * 0.03, rx=-0.18))
    for sx in (-0.7, 0.7):
        def at(pts):
            return [(sx, y, z) for (z, y) in pts]
        front = catmull(at([(0.2, 0.0), (0.18, 0.18), (0.15, 0.36), (0.1, 0.44), (-0.05, 0.445), (-0.24, 0.44)]), 2)
        rear = catmull(at([(-0.14, 0.0), (-0.2, 0.2), (-0.25, 0.42), (-0.29, 0.62), (-0.32, 0.82), (-0.33, 0.96), (-0.3, 1.0), (-0.27, 0.96)]), 2)
        arm = catmull(at([(-0.3, 0.66), (-0.1, 0.67), (0.1, 0.66), (0.19, 0.63), (0.2, 0.56), (0.15, 0.53), (0.12, 0.57)]), 2)
        post = [(sx, 0.445, 0.12), (sx, 0.64, 0.15)]
        for p in (front, rear, arm):
            sweep(iron, p, 0.026, 4, rot=PI / 4)
        sweep(iron, post, 0.02, 4, rot=PI / 4)
        for (z, y) in ((0.2, 0.015), (-0.14, 0.015)):   # (the feet: a pad each)
            iron.add_bm(bm_box(0.07, 0.03, 0.09, 0.008, 1), T(sx, y, z))
    return [wood, iron]


def k_tools():
    wood, iron, can = Slot('wood', '#a8794a', 40), Slot('iron', '#6a6e74', 40), Slot('can', '#7a7f86', 45)
    # the rake (tines up, leaning on the wall as before: 0.22 rad off upright)
    R = T(rz=0.22)
    wood.add_bm(bm_cyl(0.022, 0.02, 1.5, 7), R)
    iron.add_bm(bm_box(0.44, 0.035, 0.04, 0.008, 1), R @ T(0, 1.5, 0))
    iron.add_bm(bm_cyl(0.03, 0.022, 0.07, 7), R @ T(0, 1.44, 0))   # (the socket)
    for i in range(9):
        x = -0.19 + i * 0.0475
        sweep(iron, [(x, 1.51, 0), (x, 1.59, 0.012), (x, 1.615, 0.06)], 0.0055, 3, M=R, caps=False)
    # the spade (0.35 along, 0.18 the other way), a D grip on top, the blade's shoulders turned over for the boot
    S = T(0.35, 0, 0, rz=-0.18)
    wood.add_bm(bm_cyl(0.021, 0.021, 1.0, 7), S @ T(0, 0.37, 0))
    sweep(wood, catmull([(-0.07, 1.36, 0), (-0.075, 1.48, 0), (0, 1.52, 0), (0.075, 1.48, 0), (0.07, 1.36, 0)], 4), 0.016, 6, M=S, caps=False)
    wood.add_bm(bm_box(0.16, 0.025, 0.03, 0.008, 1), S @ T(0, 1.38, 0))
    iron.add_bm(bm_cyl(0.026, 0.032, 0.12, 8), S @ T(0, 0.3, 0))

    def blade(u, v):   # (0.24 across, 0.3 down to a rounded point, a little cupped)
        x = (u - 0.5) * 0.24 * (1 - 0.35 * max(0.0, 0.25 - v) / 0.25 * (abs(u - 0.5) * 2) ** 2)
        y = 0.3 - v * 0.3
        z = 0.025 * (1 - (2 * u - 1) ** 2)
        return (x, y + 0.0, z)
    grid(iron, 0, 0, 4, 4, blade, M=S)
    grid(iron, 0, 0, 4, 4, lambda u, v: (lambda p: (p[0], p[1], p[2] - 0.006))(blade(1 - u, v)), M=S)
    iron.add_bm(bm_box(0.25, 0.025, 0.035, 0.008, 1), S @ T(0, 0.3, 0.01))   # (the tread)
    # the watering can (where the open bucket stood): a body, a rolled rim, a spout with its rose, a handle over the top
    C = T(-0.4, 0, 0.1)
    lathe(can, [(0.13, 0.0), (0.142, 0.01), (0.145, 0.2), (0.138, 0.24), (0.12, 0.255), (0.085, 0.265), (0.085, 0.275)], 12, M=C, cap_bot=False)
    lathe(can, [(0.082, 0.272), (0.095, 0.278), (0.095, 0.29), (0.082, 0.29)], 12, M=C)
    sweep(can, catmull([(0.0, 0.04, 0.13), (0.0, 0.12, 0.24), (0.0, 0.24, 0.33), (0.0, 0.33, 0.4)], 3), 0.018, 6, M=C)
    can.add_bm(bm_cyl(0.022, 0.045, 0.05, 10), C @ T(0, 0.33, 0.4, rx=0.8))
    sweep(can, catmull([(0, 0.25, -0.13), (0, 0.38, -0.08), (0, 0.4, 0.02), (0, 0.33, 0.09)], 4), 0.012, 5, M=C)
    return [wood, iron, can]


CLOTH = '#ffffff'   # (a tint the game sets per cloth)
STRIPE = '#c8c8c8'
PEG = '#b08a5a'


def k_laundry():
    post = Slot('post', '#7a5232', 40)
    post.add_bm(bm_cyl(0.06, 0.05, 2.2, 8), T(0, 0, 0))
    post.add_bm(bm_box(0.56, 0.07, 0.07, 0.012, 1), T(0, 2.12, 0))   # (the T bar, the line on its middle)
    for s in (-1, 1):
        sweep(post, [(0.0, 1.86, 0.0), (s * 0.2, 2.09, 0.0)], 0.022, 5)
    post.add_bm(bm_cyl(0.065, 0.065, 0.04, 8), T(0, 2.2, 0))   # (a cap on the post's head)
    post.add_bm(bm_box(0.18, 0.12, 0.18, 0.02, 1), T(0, 0.04, 0))   # (its foot in the ground)
    cloths = []
    sway = lambda u, v, k: (0.025 * math.sin(u * 9 + k) * (0.3 + v) + 0.012 * math.sin(v * 7 + 2 * k))

    def pegs(sl, xs):
        for x in xs:
            sl.add_bm(bm_box(0.022, 0.075, 0.028, 0.005, 1), T(x, -0.015, 0), color=PEG)

    # the shirt: body and two sleeves, shoulders pegged to the line, hanging in folds
    sh = Slot('cloth', CLOTH, 35, uv=False)
    W, Hh = 0.44, 0.58
    grid(sh, 0, 0, 6, 8, lambda u, v: ((u - 0.5) * W * (1 - 0.06 * v), -0.03 * math.sin(PI * u) - v * Hh, sway(u, v, 0.0)))
    for s in (-1, 1):
        grid(sh, 0, 0, 2, 3, lambda u, v, s=s: (s * (W / 2 + u * 0.16 * math.cos(0.9)), -0.02 - u * 0.16 * math.sin(0.9) - v * 0.2, 0.01 + sway(u, v, 1.0)))
    grid(sh, 0, 0, 6, 1, lambda u, v: ((u - 0.5) * 0.12, -v * 0.05 - 0.005, 0.006), color_fn=lambda u, v: STRIPE)   # (the collar)
    pegs(sh, (-W / 2 + 0.04, W / 2 - 0.04))
    cloths.append(sh)
    # the towel: a cloth folded over the line (a short flap behind), two stripes across its foot
    tw = Slot('cloth', CLOTH, 35, uv=False)
    W, Hh = 0.5, 0.68
    stripe = lambda u, v: STRIPE if 0.78 < v < 0.83 or 0.87 < v < 0.9 else None
    grid(tw, 0, 0, 6, 10, lambda u, v: ((u - 0.5) * W, -0.02 * math.sin(PI * u) - v * Hh, sway(u, v, 2.0)), color_fn=stripe)
    grid(tw, 0, 0, 6, 2, lambda u, v: ((u - 0.5) * W, -0.02 * math.sin(PI * u) - v * 0.12, -0.022 + 0.005 * math.sin(u * 9)))
    pegs(tw, (-W / 2 + 0.05, W / 2 - 0.05))
    cloths.append(tw)
    # the trousers: the waistband pegged, two legs
    tr = Slot('cloth', CLOTH, 35, uv=False)
    grid(tr, 0, 0, 4, 1, lambda u, v: ((u - 0.5) * 0.4, -v * 0.1, 0.0), color_fn=lambda u, v: STRIPE)
    for s in (-1, 1):
        grid(tr, 0, 0, 2, 7, lambda u, v, s=s: (s * (0.02 + u * 0.18) + s * v * 0.025, -0.1 - v * 0.66, sway(u, v, 3.0 + s)))
    pegs(tr, (-0.16, 0.16))
    cloths.append(tr)
    return [post] + cloths


def k_netheap():
    n = Slot('net', '#a89a78', 55, uv=False)
    NX, NZ, RX, RZ = 22, 18, 0.58, 0.48

    def mound(u, v):
        x, z = (u - 0.5) * 2 * RX, (v - 0.5) * 2 * RZ
        q = min(1.0, (x / RX) ** 2 + (z / RZ) ** 2)
        hgt = 0.4 * (1 - q) ** 0.75
        fold = 0.055 * math.sin(9 * x + 2.5 * z) * math.cos(6 * z - x) * (1 - q) + 0.03 * math.sin(17 * x - 11 * z) * (1 - q)
        sag = -0.05 * q ** 3   # (the rim hangs to the ground)
        return (x * (1 - 0.08 * q), max(0.0, hgt + fold + sag) + 0.01, z * (1 - 0.08 * q))

    def mesh_col(u, v):   # (the net's knotted lines darker, a blue-green float line along one fold)
        x, z = (u - 0.5) * 2 * RX, (v - 0.5) * 2 * RZ
        if abs(math.sin(3.5 * x + 4 * z)) < 0.12:
            return '#3f7a7a'
        return '#8c7e5c' if ((u * NX) % 2 < 1) != ((v * NZ) % 2 < 1) else '#a89a78'
    grid(n, 0, 0, NX, NZ, mound, color_fn=mesh_col, flip=True)   # (u along x, v along z: reversed, so the heap faces up)
    # cork floats on the heap and at its foot
    for (x, z, a) in ((-0.36, 0.16, 0.3), (0.08, -0.3, 1.2), (0.32, 0.22, 2.0), (-0.1, 0.02, 0.7)):
        y = mound(x / (2 * RX) + 0.5, z / (2 * RZ) + 0.5)[1]
        n.add_bm(bm_cyl(0.055, 0.055, 0.09, 8), T(x, y - 0.02, z, rz=PI / 2, ry=a), color='#e8702a')
    # a rope coil beside it: three turns, a tail
    pts = []
    for i in range(46):
        t = i / 45
        a = t * 3 * 2 * PI
        rr = 0.13 - 0.012 * math.floor(t * 3)
        pts.append((0.36 + rr * math.cos(a), 0.03 + 0.045 * math.floor(t * 3) + 0.01 * math.sin(a * 0.5), -0.28 + rr * math.sin(a)))
    pts += [(0.36 + 0.16, 0.03, -0.28 + 0.06), (0.36 + 0.2, 0.02, -0.28 + 0.16)]   # (inside the old heap's round, 0.8 m: the coil at its side)
    sweep(n, pts, 0.025, 5, color='#8a6a3a', caps=False)
    return [n]


def k_bellpost(arm=0.8, h=2.95):
    wood, iron, bell = Slot('wood', '#6b4a2e', 35), Slot('iron', '#3a3a3a', 40), Slot('bell', '#c9a040', 50)
    L = h + 0.1
    wood.add_bm(bm_box(0.15, L, 0.15, 0.03, 1), T(0, L / 2, 0))
    wood.add_bm(bm_box(0.26, 0.28, 0.26, 0.03, 1), T(0, 0.14, 0))   # (the collar at its foot)
    wood.add_bm(bm_cyl(0.13, 0.02, 0.12, 4), T(0, L, 0, ry=PI / 4))   # (a pyramid cap)
    wood.add_bm(bm_box(0.12, 0.12, abs(arm) + 0.22, 0.025, 1), T(0, h, arm / 2))
    sweep(wood, catmull([(0, h - 0.55, 0.07), (0, h - 0.4, 0.16), (0, h - 0.18, 0.36 * (1 if arm > 0 else -1)), (0, h - 0.05, 0.52 * (1 if arm > 0 else -1))], 4), 0.035, 6)
    iron.add_bm(bm_box(0.14, 0.03, 0.14, 0.006, 1), T(0, h - 0.07, arm))   # (the hanger's plate under the arm)
    sweep(iron, catmull([(0, h - 0.07, arm), (0, h - 0.12, arm), (0.02, h - 0.17, arm), (0, h - 0.2, arm)], 3), 0.012, 5)
    # the bell (in its own frame: hung from y 0, down; the game swings it): the crown's loop, the shoulder, the waist, the
    # sound bow and the lip
    prof = [(0.001, -0.345), (0.205, -0.345), (0.215, -0.33), (0.2, -0.3), (0.165, -0.26), (0.125, -0.18), (0.1, -0.1), (0.092, -0.04), (0.07, 0.0), (0.03, 0.02), (0.001, 0.02)]
    lathe(bell, [(r, y) for (r, y) in prof], 14)
    lathe(bell, [(0.2, -0.325), (0.222, -0.322), (0.222, -0.3), (0.2, -0.297)], 14)   # (a raised band at the sound bow)
    sweep(bell, catmull([(0, 0.0, -0.035), (0, 0.06, -0.03), (0, 0.075, 0.0), (0, 0.06, 0.03), (0, 0.0, 0.035)], 3), 0.011, 5, caps=False)
    return [wood, iron, bell]


def k_signpost():
    wood, edge = Slot('wood', '#b88a5a', 35), Slot('edge', '#8a5a32', 35)
    wood.add_bm(bm_box(0.13, 2.2, 0.13, 0.025, 1), T(0, 1.1, 0))
    wood.add_bm(bm_cyl(0.11, 0.015, 0.1, 4), T(0, 2.2, 0, ry=PI / 4))   # (the post's capped top)
    wood.add_bm(bm_box(0.1, 0.1, 0.5, 0.02, 1), T(0, 0.12, 0, rz=0.5))   # (the foot brace, as before)
    # the board's moulded frame round the painted faces (they stay the game's planes at z 0.05 and 0.13), a backing board,
    # and a drip cap on top
    cz, cy, Wb, Hb = 0.09, 1.78, 1.25, 0.62
    edge.add_bm(bm_box(Wb - 0.08, Hb - 0.08, 0.06, 0.0, 1), T(0, cy, cz))
    for s in (-1, 1):
        edge.add_bm(bm_box(Wb, 0.06, 0.1, 0.02, 1), T(0, cy + s * (Hb / 2 - 0.03), cz))
        edge.add_bm(bm_box(0.06, Hb - 0.12, 0.1, 0.02, 1), T(s * (Wb / 2 - 0.03), cy, cz))
    edge.add_bm(bm_box(Wb + 0.1, 0.035, 0.16, 0.012, 1), T(0, cy + Hb / 2 + 0.02, cz))
    return [wood, edge]


def k_sign():
    post, frame, iron = Slot('post', '#7a5232', 40), Slot('frame', '#a8794a', 35), Slot('iron', '#3a3a3a', 40)
    post.add_bm(bm_cyl(0.07, 0.06, 2.1, 8), T(0, 0, 0))
    post.add_bm(bm_box(0.2, 0.1, 0.2, 0.02, 1), T(0, 0.05, 0))
    # the board's frame (the painted faces stay the game's box, 1.1 × 0.3 × 0.05, tilted -0.1 about z at 1.75 m)
    B = T(0, 1.75, 0.1, rz=-0.1)   # (on the post's face: AWNING-317's place)
    for s in (-1, 1):
        frame.add_bm(bm_box(1.16, 0.035, 0.07, 0.01, 1), B @ T(0, s * 0.165, 0))
        frame.add_bm(bm_box(0.035, 0.3, 0.07, 0.01, 1), B @ T(s * 0.565, 0, 0))
    for s in (-1, 1):   # (two iron straps round the post)
        iron.add_bm(bm_box(0.03, 0.04, 0.2, 0.004, 1), B @ T(s * 0.0, s * 0.08, -0.08))
    return [post, frame, iron]


KINDS = {'barrel': k_barrel, 'bench': k_bench, 'tools': k_tools, 'laundry': k_laundry, 'netheap': k_netheap,
         'bellpost': k_bellpost, 'signpost': k_signpost, 'sign': k_sign}


# ---------------------------------------------------------------- export
def uv_of(p, n):
    ax, ay, az = abs(n[0]), abs(n[1]), abs(n[2])
    if ay >= ax and ay >= az:
        return (p[0], -p[2])
    if ax >= az:
        return (p[2], p[1])
    return (p[0], p[1])


def export_slot(s):
    tris = [(f[0], f[k], f[k + 1]) for f in s.f for k in range(1, len(f) - 1)]
    cols = [c for f, c in zip(s.f, s.c) for k in range(1, len(f) - 1)]
    cn = corner_normals(s.v, tris, s.angle)
    d = {'pos': [], 'nrm': [], 'tris': len(tris)}
    if s.uv:
        d['uv'] = []
    vc = any(c != s.color for c in cols) or not s.uv
    if vc:
        d['col'] = []
    for t, ns, c in zip(tris, cn, cols):
        a, b, cc = (Vector(s.v[i]) for i in t)
        fnrm = (b - a).cross(cc - a)
        for i, nn in zip(t, ns):
            p = s.v[i]
            d['pos'] += [round(x, 4) for x in p]
            d['nrm'] += [round(x, 3) for x in nn]
            if s.uv:
                d['uv'] += [round(x, 4) for x in uv_of(p, fnrm)]
            if vc:
                d['col'] += hexrgb(c)
    return d


def blend_objects(kind, slots, x0):
    mats = {}
    for si, s in enumerate(slots):
        me = bpy.data.meshes.new('%s_%s%d' % (kind, s.name, si))
        me.from_pydata([gb((p[0] + x0, p[1], p[2])) for p in s.v], [], s.f)
        for c in sorted(set(s.c)):
            if c not in mats:
                m = bpy.data.materials.new('%s_%s' % (kind, c))
                r, g, b = [v / 255 for v in hexrgb(c)]
                m.diffuse_color = (r, g, b, 1)
                mats[c] = m
            me.materials.append(mats[c])
        order = sorted(set(s.c))
        for poly, c in zip(me.polygons, s.c):
            poly.material_index = order.index(c)
        ob = bpy.data.objects.new('%s.%s.%d' % (kind, s.name, si), me)
        ob['lba3_kind'], ob['lba3_slot'] = kind, s.name
        bpy.context.scene.collection.objects.link(ob)


out = {'version': 1, 'kinds': {}}
total = 0
for name, fn in KINDS.items():
    slots = fn()
    K = {'slots': [], 'tris': 0}
    for s in slots:
        d = export_slot(s)
        d['slot'] = s.name
        K['slots'].append(d)
        K['tris'] += d['tris']
    out['kinds'][name] = K
    total += K['tris']
    print('props117', name, 'tris', K['tris'], ' '.join('%s:%d' % (d['slot'], d['tris']) for d in K['slots']))
    if WORK:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        blend_objects(name, slots, 0.0)
        os.makedirs(WORK, exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.abspath(WORK), name + '.blend'))
os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
json.dump(out, open(OUT, 'w'), separators=(',', ':'))
print('props117 total tris', total)
