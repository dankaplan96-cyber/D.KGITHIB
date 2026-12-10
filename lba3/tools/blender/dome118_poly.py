# ORDER-118 (P209, the user 29.11: "the Dino-Fly's secret: a perch reached only by air; a small place to explore on the
# top, a secret and a prize"): the top of Citadel's west islet (the Dome of the Slate off Citadel), our own design, in
# Blender. The art only; the cloud places it and writes its story. In the islet's frame: the origin on its top (world
# -160, 13.2, -7), metres, +y up, +z north (toward the old figure on the rim), +x east (toward the town).
#   the dome      an old slate shrine, a drum under a ribbed dome with a lantern, a crack and a fallen rib; its sealed door
#                 faces the town: a round slab in an arch, iron bands across it, a pale crystal sign on it
#   the perch     on the east rim, the town's side: a ring of flagstones (the landing, marked with a pale ring), a perch
#                 post with its cross bar, and a ring hanging under it (as the far perches: dinofly206.js buildPost)
#   the nook      south-west: three slate stacks round a hollow, a capstone over it, a stone shelf inside (the prize's
#                 place), its mouth toward the dome
#   the rocks     slate outcrops round the rim (layered plates), a few low shrubs and tufts
# One vertex-coloured mesh (the game's VC material: one draw), with its spots and simple colliders, to
#   art/blender/dome118/export/dome118.json (copied to assets/poly/dome118.json)  { pos, nrm, col (base64: Int16 /2000, Int8 /127, Uint8), n, tris, spots, colliders }
#   blender -b --factory-startup -P tools/blender/dome118_poly.py -- <out.json> [<work .blend>]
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

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lbapoly import catmull, corner_normals, gb, hexrgb  # noqa: E402

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, args[0])
BLEND = os.path.join(ROOT, args[1]) if len(args) > 1 else None
PI = math.pi
R = random.Random(118)

SLATE = ['#7a838e', '#868f9a', '#707883', '#929ba6']   # (lighter than the swatch: the game's light and its sRGB→linear take them down)
SLATE_EDGE = '#a7afb8'
MOSS = '#5f7a45'
WOOD, WOOD_D = '#7a5232', '#5c3c22'
IRON = '#6e5a48'   # (rusted iron: it must read against the slab in the shade)
STONE_PALE = '#b9b4a8'
CRYS = '#b8f4ff'
GREEN = ['#4f7f3a', '#5d8f44', '#466f33']


def T(x=0, y=0, z=0, rx=0, ry=0, rz=0, s=(1, 1, 1)):
    Rm = Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(rz, 4, 'Z')
    return Matrix.Translation((x, y, z)) @ Rm @ Matrix.Diagonal((s[0], s[1], s[2], 1))


class Mesh:
    def __init__(self):
        self.v, self.f, self.c = [], [], []

    def add(self, verts, faces, color, M=None):
        o = len(self.v)
        for p in verts:
            q = M @ Vector(p) if M is not None else Vector(p)
            self.v.append((q.x, q.y, q.z))
        cols = color if isinstance(color, list) else [color] * len(faces)
        for f, c in zip(faces, cols):
            self.f.append([i + o for i in f])
            self.c.append(c)

    def add_bm(self, bm, color, M=None):
        bm.verts.ensure_lookup_table()
        idx = {v: i for i, v in enumerate(bm.verts)}
        self.add([tuple(v.co) for v in bm.verts], [[idx[v] for v in f.verts] for f in bm.faces], color, M)
        bm.free()


def bm_box(w, h, d, bev=0.0, seg=1):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * w, v.co.y * h, v.co.z * d))
    if bev > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bev, w / 2.2, h / 2.2, d / 2.2), segments=seg, affect='EDGES', profile=0.5)
    return bm


def bm_cyl(r1, r2, h, n=10):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=n, radius1=r1, radius2=r2, depth=h)
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(-PI / 2, 3, 'X'))
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0, h / 2, 0))
    return bm


def lathe(m, prof, n, color, M=None, cap_top=False, rfun=None, colfun=None):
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
            cols.append(colfun(j, k) if colfun else color)
    if cap_top:
        faces.append([(len(prof) - 1) * n + k for k in range(n)])
        cols.append(color)
    m.add(verts, faces, cols, M)


def sweep(m, path, r, n, color, M=None, caps=True):
    P = [Vector(p) for p in path]
    t0 = (P[1] - P[0]).normalized()
    up = Vector((0, 1, 0)) if abs(t0.y) < 0.9 else Vector((1, 0, 0))
    nn = t0.cross(up).normalized()
    verts, faces, F = [], [], []
    for i in range(len(P)):
        t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
        nn = (nn - t * nn.dot(t)).normalized()
        b = t.cross(nn).normalized()
        F.append(P[i])
        for k in range(n):
            a = 2 * PI * k / n
            verts.append(tuple(P[i] + nn * (math.cos(a) * r) + b * (math.sin(a) * r)))
    q0, q1, q2 = Vector(verts[0]), Vector(verts[1 % n]), Vector(verts[n + 1 % n])
    out = (q1 - q0).cross(q2 - q0).dot(q0 - F[0]) >= 0
    for j in range(len(P) - 1):
        for k in range(n):
            a, c = j * n + k, j * n + (k + 1) % n
            faces.append([a, c, c + n, a + n] if out else [a, a + n, c + n, c])
    if caps:
        s0, s1 = list(range(n)), [(len(P) - 1) * n + k for k in range(n)]
        faces += [list(reversed(s0)), s1] if out else [s0, list(reversed(s1))]
    m.add(verts, faces, color, M)


def plate(m, cx, cy, cz, rad, th, color, tilt=(0.0, 0.0), n=7, yaw=0.0):
    """A slate plate: an irregular polygon prism (its edge a lighter grey), tilted a little."""
    pts = []
    for k in range(n):
        a = 2 * PI * k / n + R.uniform(-0.25, 0.25)
        rr = rad * R.uniform(0.7, 1.05)
        pts.append((rr * math.cos(a), rr * math.sin(a)))
    verts = [(x, 0.0, z) for x, z in pts] + [(x * 0.94, th, z * 0.94) for x, z in pts]
    faces = [list(range(n)), [n + k for k in range(n - 1, -1, -1)]]   # (the points turn clockwise seen from above: bottom down, top up)
    cols = [color, color]
    for k in range(n):
        a, b = k, (k + 1) % n
        faces.append([a, n + a, n + b, b])
        cols.append(SLATE_EDGE)
    M = T(cx, cy, cz, rx=tilt[0], rz=tilt[1], ry=yaw)
    m.add(verts, faces, cols, M)


def outcrop(m, cx, cz, base, h, rad, seed_tilt=0.12, moss=False):
    """Layered slate: plates stacked, each smaller and offset, up to h."""
    y, k = base, 0
    while y < base + h:
        th = R.uniform(0.22, 0.42)
        r = rad * (1 - 0.55 * (y - base) / max(h, 0.1)) * R.uniform(0.85, 1.05)
        ox, oz = R.uniform(-0.15, 0.15) * rad, R.uniform(-0.15, 0.15) * rad
        col = MOSS if (moss and y + th >= base + h - 0.05) else SLATE[(k + int(cx * 7)) % len(SLATE)]
        plate(m, cx + ox, y, cz + oz, r, th, col, (R.uniform(-seed_tilt, seed_tilt), R.uniform(-seed_tilt, seed_tilt)), 7, R.uniform(0, 6))
        y += th * 0.92
        k += 1


M = Mesh()
spots, colliders = {}, []

# ---------------------------------------------------------------- the dome (an old slate shrine), its door to the east
DX, DZ = -2.0, -3.0
RD = 3.0
# a stepped plinth
lathe(M, [(RD + 0.75, -0.3), (RD + 0.75, 0.12), (RD + 0.45, 0.12), (RD + 0.45, 0.3), (RD + 0.1, 0.3)], 24, '#8b94a0', T(DX, 0, DZ))
# the drum: courses of slate (alternate greys), pilasters every 45°, a cornice
def drum_col(j, k):
    return SLATE[(j + (k // 3)) % 2] if j % 2 == 0 else SLATE[2]
lathe(M, [(RD, 0.3 + 0.36 * i) for i in range(7)], 24, SLATE[0], T(DX, 0, DZ), colfun=drum_col)
for i in range(8):
    a = i * PI / 4 + PI / 8
    M.add_bm(bm_box(0.34, 2.2, 0.22, 0.03, 1), '#9aa2ad', T(DX + math.sin(a) * (RD + 0.06), 1.4, DZ + math.cos(a) * (RD + 0.06), ry=a))
lathe(M, [(RD + 0.05, 2.46), (RD + 0.3, 2.52), (RD + 0.3, 2.7), (RD - 0.1, 2.72)], 24, SLATE_EDGE, T(DX, 0, DZ))
# the dome: slate scales in bands, eight ribs; one rib fallen and a crack (a darker gore) on the north-west
dome = [(RD - 0.1 + 0.0, 2.72)] + [((RD - 0.1) * math.cos(t), 2.72 + (RD - 0.1) * 0.92 * math.sin(t)) for t in [PI / 2 * i / 7 for i in range(1, 8)]]
def dome_col(j, k):
    if 13 <= k <= 15 and 1 <= j <= 4:
        return '#545b64'   # (the crack: a darker gore)
    return SLATE[(j + k) % 3]
lathe(M, dome, 24, SLATE[1], T(DX, 0, DZ), colfun=dome_col)
for i in range(8):
    if i == 5:
        continue   # (the fallen one lies on the ground)
    a = i * PI / 4 + PI / 8
    path = [(DX + math.sin(a) * (RD - 0.02) * math.cos(t), 2.72 + (RD - 0.02) * 0.92 * math.sin(t) + 0.02, DZ + math.cos(a) * (RD - 0.02) * math.cos(t)) for t in [PI / 2 * j / 6 for j in range(0, 6)]]
    sweep(M, path, 0.09, 4, SLATE_EDGE)
# the lantern on top: a little drum, its cap
M.add_bm(bm_cyl(0.55, 0.5, 0.5, 8), '#7a828d', T(DX, 2.72 + (RD - 0.1) * 0.92 - 0.05, DZ))
M.add_bm(bm_cyl(0.62, 0.05, 0.45, 8), SLATE[2], T(DX, 2.72 + (RD - 0.1) * 0.92 + 0.45, DZ))
# the fallen rib, broken in two, on the ground to the north-west
a = 5 * PI / 4 + PI / 8
for j, (dd, yaw) in enumerate(((RD + 1.3, 0.4), (RD + 2.3, 1.2))):
    M.add_bm(bm_box(0.2, 0.18, 1.1, 0.04, 1), SLATE_EDGE, T(DX + math.sin(a) * dd, 0.09, DZ + math.cos(a) * dd, ry=a + yaw, rz=0.12 * j))
# the sealed door (east, +x): an arch of voussoirs round a round slab, two iron bands, a pale crystal sign
DOOR_A = PI / 2
dxn, dzn = math.sin(DOOR_A), math.cos(DOOR_A)
fx, fz = DX + dxn * (RD + 0.12), DZ + dzn * (RD + 0.12)
Mf = T(fx, 0, fz, ry=DOOR_A)   # (the door's frame: its +z out of the wall, +x along it)
for i in range(11):
    t = PI * i / 10
    x, y = math.cos(t) * 0.95, 1.35 + math.sin(t) * 0.95
    M.add_bm(bm_box(0.32, 0.26, 0.3, 0.03, 1), STONE_PALE, Mf @ T(x, y, 0, rz=t - PI / 2))
for s in (-1, 1):
    M.add_bm(bm_box(0.3, 1.35, 0.3, 0.03, 1), STONE_PALE, Mf @ T(s * 0.95, 0.68, 0))
M.add_bm(bm_cyl(0.82, 0.82, 0.16, 16), '#6c7580', Mf @ T(0, 1.12, -0.11, rx=PI / 2))   # (the slab: a round stone, from the wall out to z 0.05 (a cylinder stands on its base))
M.add_bm(bm_box(1.6, 2.25, 0.12, 0.0, 1), '#3d444c', Mf @ T(0, 1.12, -0.12))   # (behind it: the dark of the passage, closed)
for y in (0.8, 1.45):
    M.add_bm(bm_box(1.72, 0.07, 0.05, 0.01, 1), IRON, Mf @ T(0, y, 0.09))
for (x, y) in ((-0.78, 0.8), (0.78, 0.8), (-0.78, 1.45), (0.78, 1.45)):
    M.add_bm(bm_cyl(0.045, 0.045, 0.05, 6), IRON, Mf @ T(x, y, 0.12, rx=PI / 2))
M.add_bm(bm_cyl(0.24, 0.24, 0.05, 6), CRYS, Mf @ T(0, 1.12, 0.08, rx=PI / 2))   # (the sign: a six-sided crystal inlay)
spots['door'] = [round(fx + dxn * 0.6, 3), 0.0, round(fz + dzn * 0.6, 3), round(DOOR_A, 3)]
colliders.append({'type': 'cyl', 'x': DX, 'z': DZ, 'r': RD + 0.5, 'top': 5.9})

# ---------------------------------------------------------------- the perch (east rim): flagstones, the landing ring, the post
PX, PZ = 8.0, 2.0
# (ZFIGHT-613: a stone laid over an earlier one lies 4 mm higher than it, so no two tops share a plane; the random
#  draws as before. src/game/zfight613.js does the same to the asset built before this)
laid = []
for i in range(26):
    a, rr = R.uniform(0, 2 * PI), 2.3 * math.sqrt(R.uniform(0.0, 1.0))
    x, z, rad = PX + math.cos(a) * rr, PZ + math.sin(a) * rr, R.uniform(0.38, 0.55)
    lv = max([q[3] + 1 for q in laid if math.hypot(x - q[0], z - q[1]) < rad * 1.05 + q[2]] or [0])
    laid.append((x, z, rad * 1.05, lv))
    plate(M, x, -0.06, z, rad, 0.09 + lv * 0.004, R.choice(['#8f939a', '#9a9ea4', '#858a92']), (0.0, 0.0), 6, R.uniform(0, 6))
# the landing mark: a pale ring of chalk stones round the middle
for i in range(18):
    a = 2 * PI * i / 18
    M.add_bm(bm_box(0.32, 0.04, 0.16, 0.0, 1), '#e9e3d0', T(PX + math.cos(a) * 1.55, 0.04, PZ + math.sin(a) * 1.55, ry=-a))
# the perch post beside it (north-east of the ring), its bar, the harness ring under the bar
QX, QZ = PX + 2.3, PZ + 1.6
M.add_bm(bm_cyl(0.13, 0.1, 3.1, 7), WOOD_D, T(QX, 0, QZ))
M.add_bm(bm_box(0.12, 0.12, 1.7, 0.02, 1), WOOD, T(QX, 2.95, QZ, ry=-0.6))
sweep(M, [(QX + 0.4 * math.sin(-0.6) + 0.0, 2.32, QZ + 0.4 * math.cos(-0.6)), (QX, 2.6, QZ)], 0.05, 5, WOOD)
lathe(M, [(0.2, -0.03), (0.24, -0.03), (0.24, 0.03), (0.2, 0.03)], 12, '#b89a6a', T(QX, 2.5, QZ, rz=PI / 2))
M.add_bm(bm_box(0.36, 0.2, 0.36, 0.03, 1), SLATE[0], T(QX, 0.06, QZ))
spots['landing'] = [PX, 0.0, PZ, round(-PI / 2, 3)]   # (where he sets down: facing west, the dome ahead)
spots['perchPost'] = [round(QX, 3), 3.0, round(QZ, 3)]
colliders.append({'type': 'cyl', 'x': round(QX, 3), 'z': round(QZ, 3), 'r': 0.2, 'top': 3.1})

# ---------------------------------------------------------------- the nook (south-west): three stacks, a capstone, the shelf
NX, NZ = -6.5, -10.5
for (ox, oz, h, rad) in ((-1.3, -0.4, 1.9, 1.05), (1.25, -0.5, 1.8, 1.0), (0.0, -1.5, 2.0, 1.15)):
    outcrop(M, NX + ox, NZ + oz, -0.1, h, rad, 0.08)
    colliders.append({'type': 'cyl', 'x': round(NX + ox, 3), 'z': round(NZ + oz, 3), 'r': round(rad * 0.85, 3), 'top': round(h, 2)})
plate(M, NX, 1.85, NZ - 0.6, 1.75, 0.3, SLATE[3], (0.06, -0.04), 8, 0.3)   # (the capstone over the hollow)
plate(M, NX, 1.85 + 0.27, NZ - 0.6, 1.2, 0.12, MOSS, (0.06, -0.04), 7, 1.0)
M.add_bm(bm_box(0.9, 0.42, 0.5, 0.04, 1), STONE_PALE, T(NX, 0.21, NZ - 0.55))   # (the shelf inside, the prize's place)
spots['prize'] = [NX, 0.46, round(NZ - 0.55, 3)]
spots['nookMouth'] = [NX, 0.0, round(NZ + 0.9, 3), 0.0]

# ---------------------------------------------------------------- the rim's outcrops, shrubs, tufts
for (x, z, h, rad, moss) in ((-9.5, 4.0, 1.2, 1.2, True), (-10.5, -3.5, 1.6, 1.3, False), (6.0, -9.0, 1.1, 1.1, True), (9.5, -4.5, 0.9, 0.9, False),
                             (-3.0, 9.5, 1.0, 1.0, True), (2.5, -13.0, 1.3, 1.1, False), (-11.0, -9.5, 0.9, 0.9, True)):
    outcrop(M, x, z, -0.1, h, rad, 0.12, moss)
    colliders.append({'type': 'cyl', 'x': x, 'z': z, 'r': round(rad * 0.8, 3), 'top': round(h, 2)})


def shrub(cx, cz, s):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * s * R.uniform(0.85, 1.15), max(-0.2, v.co.y) * s * 0.7, v.co.z * s * R.uniform(0.85, 1.15)))
    M.add_bm(bm, R.choice(GREEN), T(cx, 0.1, cz, ry=R.uniform(0, 6)))


for (x, z, s) in ((-7.5, 6.5, 0.55), (-4.2, -10.0, 0.4), (4.5, 7.0, 0.5), (10.0, -1.5, 0.35), (-8.5, -6.0, 0.45), (1.0, -10.5, 0.4), (5.5, -6.5, 0.38)):
    shrub(x, z, s)
for i in range(22):   # (tufts: small three-bladed cones)
    x, z = R.uniform(-10, 10), R.uniform(-13, 9)
    if math.hypot(x - DX, z - DZ) < RD + 1.2 or math.hypot(x - PX, z - PZ) < 2.8 or math.hypot(x - NX, z - NZ) < 2.5:
        continue
    for k in range(3):
        M.add_bm(bm_cyl(0.05, 0.0, R.uniform(0.25, 0.4), 3), R.choice(GREEN), T(x, 0, z, rz=0.35, ry=k * 2.1 + R.uniform(0, 1)))

# ---------------------------------------------------------------- export
tris = [(f[0], f[k], f[k + 1]) for f in M.f for k in range(1, len(f) - 1)]
cols = [c for f, c in zip(M.f, M.c) for k in range(1, len(f) - 1)]
cn = corner_normals(M.v, tris, 38)
P16, N8, C8 = [], [], []
for t, ns, c in zip(tris, cn, cols):
    rgb = hexrgb(c)
    for i, n in zip(t, ns):
        P16 += [max(-32767, min(32767, round(v * 2000))) for v in M.v[i]]
        N8 += [max(-127, min(127, round(v * 127))) for v in n]
        C8 += rgb
b64 = lambda fmt, a: base64.b64encode(struct.pack('<%d%s' % (len(a), fmt), *a)).decode()
out = {'version': 1, 'frame': {'origin': [-160.0, 13.2, -7.0], 'note': 'the islet top; +x east, +z north'}, 'n': len(P16) // 3, 'tris': len(tris),
       'pos': b64('h', P16), 'nrm': b64('b', N8), 'col': b64('B', C8), 'spots': spots, 'colliders': colliders}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump(out, open(OUT, 'w'), separators=(',', ':'))
print('dome118 tris', len(tris), 'bytes', os.path.getsize(OUT))
if BLEND:
    me = bpy.data.meshes.new('dome118')
    me.from_pydata([gb(p) for p in M.v], [], M.f)
    order = sorted(set(M.c))
    for c in order:
        mt = bpy.data.materials.new('dome118_' + c)
        r, g, b = [v / 255 for v in hexrgb(c)]
        mt.diffuse_color = (r, g, b, 1)
        me.materials.append(mt)
    for poly, c in zip(me.polygons, M.c):
        poly.material_index = order.index(c)
    ob = bpy.data.objects.new('dome118', me)
    bpy.context.scene.collection.objects.link(ob)
    os.makedirs(os.path.dirname(BLEND), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=BLEND)
