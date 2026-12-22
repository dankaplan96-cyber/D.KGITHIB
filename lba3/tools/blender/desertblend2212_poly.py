# DESERTBLEND-2212 (docs/lba-maturity/DESERTBLEND-2212.md): Desert Island's rocks and palms, our own models.
#   rocks   the ring's: spire, twin, hook, molar (tall teeth: a tapering peak with a clear point, lower peaks grown onto
#           it, a wide foot) and ledge, boulder, stones (the low rocks between them). Broken stone with every edge worn to a
#           narrow lighter bevel, weighted normals so the big faces stay flat. In the cliff's texture in the game: their
#           vertex colours are only light and shade (a multiplier, 1 = byte SHADE1)
#           spotA, spotB: the town's two leopard rocks, split along one dip into beds, unwrapped (`u`) so the spots run on
#           round a chunk
#   ring    the north-west ring: a tooth on each of desertrim2112.js's PEAKS (parsed from the file) at its height, low rocks
#           at their feet, and ridgeN / W / M / S, the ridge's own faceted stone over the raised ground between them;
#           all inside the ring's colliders, on the game's own ground (desertblend2212_ground.json: both dumped from the
#           running game by desertblend2212_ground.mjs), its AO baked as it stands: rock against rock against ground
#   palms   palmA, palmB, palmC (green, curved), palmDryA-C (straw, straighter): a trunk with ring scars, a crown of folded
#           fronds cut into leaflets, a top and an underside to each (its rib 4 cm thick), old leaves hanging
# The kits' export (kitpack.js reads it), with two more arrays a slot: `a` the baked AO a vertex (the colours `c` without
# it, so the game can leave it out), `u` the UVs (Int16, 1/4096). Cycles on the GPU (kit153_poly.gpu_setup, OPTIX-2012).
#   blender -b --factory-startup -P tools/blender/desertblend2212_poly.py -- assets/poly/desertblend2212.json [<dir for preview sheets>]
import base64
import json
import math
import os
import random
import re
import struct
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import kit153_poly  # noqa: E402

args = sys.argv[sys.argv.index('--') + 1:]
OUT = os.path.join(ROOT, args[0])
PREV = args[1] if len(args) > 1 else None
PI = math.pi
SHADE1 = 200          # the byte that means "times one" in a rock's colours (linear, below)
DIP = Vector((0.22, 0.10, 1)).normalized()   # the beds' tilt, one for every rock


def lin(b):
    b = b / 255
    return b / 12.92 if b <= 0.04045 else ((b + 0.055) / 1.055) ** 2.4


def srgb(x):
    x = max(0.0, min(1.0, x))
    return 255 * (x * 12.92 if x <= 0.0031308 else 1.055 * x ** (1 / 2.4) - 0.055)


def hexlin(h):
    return tuple(lin(int(h[i:i + 2], 16)) for i in (1, 3, 5))


K1 = lin(SHADE1)


class Geo:
    """Triangles with their corners' normals, linear colours and UVs, in GAME axes (y up)."""

    def __init__(self):
        self.t = []   # [(p, n, c, u) x 3]

    def tri(self, P, N, C, U=None):
        self.t.append([(P[i], N[i], C[i], U[i] if U else None) for i in range(3)])


class Piece:
    def __init__(self, name):
        self.name, self.s, self.spots = name, {}, {}

    def slot(self, k):
        return self.s.setdefault(k, Geo())


def g2(v):
    return Vector((v.x, v.z, -v.y))      # Blender -> game


def b2(v):
    return Vector((v[0], -v[2], v[1]))   # game -> Blender


# ================================================================ the rocks (Blender axes, z up)
def cut(bm, co, no):
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no, clear_outer=True, dist=1e-5)
    ed = [e for e in bm.edges if len(e.link_faces) == 1]
    if ed:
        bmesh.ops.contextual_create(bm, geom=ed)


def solid(planes, size=12):
    """What is inside every plane [(point, outward normal)]."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=size)
    for co, no in planes:
        cut(bm, Vector(co), Vector(no).normalized())
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.04)
    bmesh.ops.dissolve_limit(bm, angle_limit=0.05, verts=bm.verts[:], edges=bm.edges[:])
    ed = [e for e in bm.edges if len(e.link_faces) == 1]
    if ed:
        bmesh.ops.holes_fill(bm, edges=ed, sides=0)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    assert all(len(e.link_faces) == 2 for e in bm.edges), 'a chunk with a hole'
    return bm


def chunk(rng, c, rx, ry, h, lean=(0, 0), sides=6, slope=(0.12, 0.45), top=0.3, chops=2, slabs=1, shift=0.1, rot=None, topaz=None, sink=1.3, at=None, tone=1.0):
    """One broken block of stone. slope: how far its faces lean in toward the top; top: the top's tilt; chops: corners
    knocked off; slabs: beds it is split in along DIP, each slid `shift` on the one below and drawn in a little."""
    c = Vector(c)
    rot = rng.uniform(0, 2 * PI) if rot is None else rot
    pl = []
    for k in range(sides):
        a = rot + 2 * PI * (k + rng.uniform(-0.3, 0.3)) / sides
        n = Vector((math.cos(a), math.sin(a), 0))
        r = 1 / math.sqrt((n.x / rx) ** 2 + (n.y / ry) ** 2) * rng.uniform(0.86, 1.02)
        pl.append((c + n * r + Vector((0, 0, h * 0.15)), Vector((n.x, n.y, rng.uniform(*slope) - (lean[0] * n.x + lean[1] * n.y) / h))))
    ta = rng.uniform(0, 2 * PI) if topaz is None else topaz
    tc = c + Vector((lean[0], lean[1], h))
    pl.append((tc, Vector((math.cos(ta) * top, math.sin(ta) * top, 1))))
    for k in range(chops):
        a = ta + PI + rng.uniform(-1.0, 1.0) + k * 2.0
        n = Vector((math.cos(a), math.sin(a), rng.uniform(0.5, 1.1)))
        r = 1 / math.sqrt((math.cos(a) / rx) ** 2 + (math.sin(a) / ry) ** 2)
        pl.append((tc + Vector((math.cos(a) * r * rng.uniform(.28, .42), math.sin(a) * r * rng.uniform(.28, .42), 0)), n))
    pl.append((c - Vector((0, 0, sink)), Vector((0, 0, -1))))
    cuts = at or [(k + rng.uniform(-0.12, 0.15) + 0.12) / slabs for k in range(1, slabs)]
    z = [-9] + [h * t for t in cuts] + [99]
    out = []
    for k in range(len(z) - 1):
        q = list(pl)
        if k > 0:
            q.append((c + Vector((0, 0, z[k] - 0.16)), -DIP))
        if k < len(z) - 2:
            q.append((c + Vector((0, 0, z[k + 1])), DIP))
        out.append((q, tone * (1.0 if k % 2 == 0 else 0.93) * rng.uniform(0.97, 1.03)))
        a = rng.uniform(0, 2 * PI)
        off = Vector((math.cos(a), math.sin(a), 0)) * shift * rng.uniform(0.7, 1.2)
        pl = [(p + off - (Vector((n[0], n[1], 0)).normalized() * shift * 0.5 if abs(n[2]) < 0.75 * Vector(n).length else Vector()), n) for p, n in pl]
    return out


def peak(rng, c, r, h, lean, sides=7, blunt=0.12, tone=1.0, sink=1.3):
    """One tooth of stone: uneven faces that run up to a point (`blunt` metres broad), leaning; its foot spreads."""
    c, rot, pl = Vector((c[0], c[1], 0)), rng.uniform(0, 2 * PI), []
    for k in range(sides):
        a = rot + 2 * PI * (k + rng.uniform(-0.3, 0.3)) / sides
        n = Vector((math.cos(a), math.sin(a), 0))
        rr = r * rng.uniform(0.82, 1.1)
        s = (rr - blunt * rng.uniform(0.2, 1.6)) / h - (lean[0] * n.x + lean[1] * n.y) / h
        pl.append((c + n * rr, Vector((n.x, n.y, s))))
    a = rng.uniform(0, 2 * PI)
    pl.append((c + Vector((lean[0], lean[1], h)), Vector((math.cos(a) * 0.7, math.sin(a) * 0.7, 1))))
    # a shoulder: one face broken back below the point
    a += rng.uniform(1.6, 4.6)
    n = Vector((math.cos(a), math.sin(a), 0.95))
    pl.append((c + Vector((lean[0], lean[1], h * rng.uniform(0.80, 0.88))) + Vector((n.x, n.y, 0)) * blunt * 1.1, n))
    pl.append((c - Vector((0, 0, sink)), Vector((0, 0, -1))))
    return [(pl, tone * rng.uniform(0.97, 1.03))]


def foot(rng, r, h):
    """A tooth's wide foot: a low broken mound that runs out into the ridge."""
    return chunk(rng, (0, 0, 0), r, r * 0.92, h, (0, 0), 8, (0.7, 1.15), 0.25, 2, tone=0.97)


def inside(p, planes, e=0.004):
    return all((p - Vector(co)).dot(Vector(no).normalized()) < -e for co, no in planes)


def rock(name, chunks, bev=0.075, unwrap=0.0, foot=1.0, dust=1.0):
    """The chunks bevelled and put together (faces wholly inside another chunk or under the ground left out), shaded."""
    P = Piece(name)
    whole = bmesh.new()
    whole.faces.layers.int.new('bev')
    whole.faces.layers.float.new('tone')
    for i, (planes, tone) in enumerate(chunks):
        bm = solid(planes)
        if len(bm.faces) < 4:
            bm.free()
            continue
        k2, t2 = bm.faces.layers.int.new('bev'), bm.faces.layers.float.new('tone')
        r = bmesh.ops.bevel(bm, geom=bm.edges[:] + bm.verts[:], offset=bev, segments=1, profile=0.55, affect='EDGES', clamp_overlap=True)
        for f in bm.faces:
            f[t2] = tone
        for f in r['faces']:
            f[k2] = 1
        bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.012)
        dead = [f for f in bm.faces if all(v.co.z < -0.3 for v in f.verts) or (f.normal.z < -0.9 and f.calc_center_median().z < 0)
                or any(all(inside(v.co, q) for v in f.verts) for j, (q, _) in enumerate(chunks) if j != i)]
        bmesh.ops.delete(bm, geom=dead, context='FACES')
        me = bpy.data.meshes.new('t')
        bm.to_mesh(me)
        bm.free()
        whole.from_mesh(me)
    me = bpy.data.meshes.new(name)
    whole.to_mesh(me)
    whole.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    for p in me.polygons:
        p.use_smooth = True
    if unwrap:
        uv_unwrap(ob, unwrap)
    m = ob.modifiers.new('wn', 'WEIGHTED_NORMAL')
    m.weight = 100
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
    M = ev.to_mesh()
    M.calc_loop_triangles()
    bevs, tones = M.attributes['bev'].data, M.attributes['tone'].data
    uv = M.uv_layers.active.data if unwrap else None
    G = P.slot('stone')
    H = max(v.co.z for v in M.vertices)
    for t in M.loop_triangles:
        up, b, tone = M.polygons[t.polygon_index].normal.z, bevs[t.polygon_index].value, tones[t.polygon_index].value
        k = tone * (1.08 if b else 1.0)
        k *= 1 + 0.10 * max(0.0, min(1.0, (up - 0.3) / 0.6)) * dust
        w = max(0.0, min(1.0, (up - 0.35) / 0.55)) * dust   # (a little of the island's sand lies on what faces up)
        cs = []
        for v in t.vertices:
            z = M.vertices[v].co.z
            q = K1 * k * (1 - 0.15 * foot * (1 - max(0.0, min(1.0, (z + 0.05) / min(1.1, H * 0.6)))) ** 1.5)
            cs.append((q * (1 + 0.05 * w), q, q * (1 - 0.07 * w)))
        G.tri([g2(M.vertices[v].co) for v in t.vertices], [g2(Vector(M.corner_normals[lp].vector)) for lp in t.loops], cs, [tuple(uv[lp].uv) for lp in t.loops] if uv else None)
    ev.to_mesh_clear()
    bpy.data.objects.remove(ob)
    return P


def uv_unwrap(ob, tile):
    """Each chunk unrolled round its own axis (a whole number of the pattern round it: no seam at the back), tops flat."""
    me = ob.data
    uvl = me.uv_layers.new(name='uv')
    par = list(range(len(me.vertices)))

    def find(i):
        while par[i] != i:
            par[i] = par[par[i]]
            i = par[i]
        return i
    for e in me.edges:
        par[find(e.vertices[0])] = find(e.vertices[1])
    groups = {}
    for p in me.polygons:
        groups.setdefault(find(p.vertices[0]), []).append(p)
    for gi, ps in enumerate(groups.values()):
        vs = [me.vertices[v].co for v in {v for p in ps for v in p.vertices}]
        z0, z1 = min(v.z for v in vs), max(v.z for v in vs)
        ax = []
        for zt in (z0, z1):   # (the chunk's middle at the foot and at the top)
            L = [v for v in vs if abs(v.z - zt) < 0.35 * (z1 - z0) + 0.05]
            ax.append(sum(L, Vector()) / len(L))

        def off(q):
            return q - ax[0].lerp(ax[1], (q.z - z0) / max(1e-6, z1 - z0))
        rad = sum(off(v).xy.length for v in vs) / len(vs)
        turns = max(1, round(2 * PI * rad / tile * 1.05))
        for p in ps:
            m = off(p.center)
            am = math.atan2(m.y, m.x)
            for lp in p.loop_indices:
                q = me.vertices[me.loops[lp].vertex_index].co
                if p.normal.z > 0.8:
                    uvl.data[lp].uv = (q.x / tile + gi * 0.37, q.y / tile)
                    continue
                d = off(q)
                a = math.atan2(d.y, d.x)
                a -= 2 * PI * round((a - am) / (2 * PI))
                uvl.data[lp].uv = (a / (2 * PI) * turns + gi * 0.37, q.z * 1.06 / tile + gi * 0.21)


R = random.Random


def rocks():
    f = [
        rock('spire', peak(R(101), (0, 0), 0.95, 2.7, (0.16, 0.08), 7)
             + peak(R(102), (0.68, 0.34), 0.72, 1.75, (0.14, 0.1), 6, tone=0.95)
             + peak(R(103), (-0.6, -0.55), 0.7, 1.2, (-0.1, -0.1), 6, tone=1.03) + foot(R(104), 1.35, 0.95)),
        rock('twin', peak(R(201), (-0.5, 0), 0.88, 2.55, (-0.12, 0.1), 6)
             + peak(R(202), (0.62, 0.12), 0.8, 1.95, (0.2, -0.05), 6, tone=0.95)
             + peak(R(203), (0.0, -0.75), 0.65, 1.1, (0, -0.12), 6, tone=1.04) + foot(R(204), 1.45, 0.85)),
        rock('hook', peak(R(311), (0, 0), 1.0, 2.6, (0.62, 0.2), 7)
             + peak(R(302), (-0.72, 0.1), 0.72, 1.55, (0.05, 0.1), 6, tone=0.95)
             + peak(R(303), (0.35, -0.72), 0.65, 0.95, (0.1, -0.1), 5, tone=1.04) + foot(R(304), 1.35, 0.9)),
        rock('molar', peak(R(401), (-0.1, 0), 1.2, 2.3, (0.1, -0.1), 8, blunt=0.17)
             + peak(R(402), (0.85, 0.3), 0.75, 1.75, (0.15, 0.1), 6, tone=0.95)
             + peak(R(403), (-0.8, -0.45), 0.72, 1.35, (-0.15, -0.05), 6, tone=1.03) + foot(R(405), 1.6, 0.8)),
        rock('ledge', chunk(R(301), (0, 0, 0), 1.5, 1.1, 0.9, (0, 0), 8, (0.35, 0.8), 0.25, 3)
             + chunk(R(302), (-0.95, 0.5, 0), 0.75, 0.65, 1.15, (0, 0), 6, (0.3, 0.6), 0.45, 1, tone=0.95)),
        rock('boulder', chunk(R(404), (0, 0, 0), 1.0, 0.85, 1.05, (0, 0), 7, (0.3, 0.75), 0.3, 3)),
        rock('stones', chunk(R(701), (-0.3, 0.05, 0), 0.6, 0.5, 0.55, (0, 0), 6, (0.25, 0.7), 0.3, 2)
             + chunk(R(702), (0.45, -0.1, 0), 0.4, 0.36, 0.34, (0, 0), 6, (0.3, 0.7), 0.3, 1, tone=1.05)
             + chunk(R(703), (0.15, 0.5, 0), 0.3, 0.26, 0.22, (0, 0), 5, (0.3, 0.7), 0.3, 0, tone=0.94), bev=0.05),
    ]
    # the two spotted ones (deserttown2.js ROCKS: 4.5 m high, 2.9 x 5 m; 4.8 m, 2.6 x 2.9 m): a leaning tower and its
    # shoulders, and the horn. Blender's y is the game's -z
    f.append(rock('spotA', chunk(R(811), (-0.1, 1.3, 0), 1.15, 1.05, 4.5, (-0.1, 0.2), 6, (0.07, 0.2), 0.45, 2, 2, 0.12, at=[0.56])
                  + chunk(R(812), (0.0, -0.35, 0), 1.3, 1.15, 3.0, (0.1, -0.1), 7, (0.08, 0.3), 0.35, 2, 2, 0.14, at=[0.5], tone=0.96)
                  + chunk(R(813), (0.05, -1.65, 0), 1.05, 0.85, 1.6, (0.05, -0.05), 6, (0.15, 0.45), 0.35, 2, tone=1.03), bev=0.1, unwrap=2.3, foot=1.3, dust=0.5))
    f.append(rock('spotB', chunk(R(825), (-0.1, 0.05, 0), 1.2, 1.15, 4.75, (0.75, 0.45), 6, (0.13, 0.22), 0.6, 2, 2, 0.12, at=[0.42])
                  + chunk(R(822), (-0.5, -0.4, 0), 0.9, 1.0, 2.6, (-0.05, -0.1), 6, (0.12, 0.34), 0.45, 2, tone=0.96)
                  + chunk(R(823), (0.6, -0.6, 0), 0.8, 0.8, 1.5, (0.05, -0.05), 6, (0.15, 0.45), 0.4, 1, tone=1.03), bev=0.1, unwrap=2.3, foot=1.3, dust=0.5))
    return f


# ================================================================ the palms (game axes, y up)
BARK, BARK_L, SCAR, BOOT = '#a5876a', '#b99d7e', '#775b42', '#ac9266'
# the leaf's top, its tips, its underside
LEAF = {'green': ('#4d8433', '#6a9c3e', '#4f8a3c'), 'dry': ('#c9a75e', '#dcc07c', '#c09a5a'), 'old': ('#a8844a', '#bb9a5c', '#a07c48')}
UP = Vector((0, 1, 0))


def mixl(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))


def surf(G, rows, cols, closed=False):
    """Quads between rows of points (each row the same length), smooth normals over the whole sheet; cols(j, i) linear."""
    n = len(rows[0])
    N = [[Vector() for _ in r] for r in rows]
    F = []
    for j in range(len(rows) - 1):
        for i in range(n if closed else n - 1):
            q = [(j, i), (j, (i + 1) % n), (j + 1, (i + 1) % n), (j + 1, i)]
            p = [rows[a][b] for a, b in q]
            nn = (p[2] - p[0]).cross(p[3] - p[1])
            F.append((q, p))
            for a, b in q:
                N[a][b] += nn
    for q, p in F:
        for k in ((0, 1, 2), (0, 2, 3)):
            G.tri([p[i] for i in k], [N[q[i][0]][q[i][1]].normalized() for i in k], [cols(*q[i]) for i in k])


def frond(G, base, az, e0, e1, L, W, kind, n=6, hang=0.32, rib=0.035, bend=1.25, side=0.0, tone=1.0):
    """A folded frond: the rib curves from elevation e0 down to e1; each half a solid strip cut into leaflets that sweep
    toward the tip and hang; a top and an underside, `rib` apart at the rib and closed at the edge."""
    top, tip, und = (tuple(c * tone for c in hexlin(h)) for h in LEAF[kind])
    ribs, T = [Vector(base)], []
    for i in range(n + 1):
        e = e0 + (e1 - e0) * (i / n) ** (1 / bend)
        a = az + side * (i / n) ** 2
        t = Vector((math.cos(a) * math.cos(e), math.sin(e), math.sin(a) * math.cos(e)))
        T.append(t)
        if i < n:
            ribs.append(ribs[-1] + t * L / n)

    def wid(u):
        return W * (0.30 + 0.70 * min(1, u / 0.28)) * (1 - 0.72 * max(0, (u - 0.35) / 0.65) ** 1.3)
    for s in (-1, 1):
        S = [t.cross(UP).normalized() * s for t in T]
        inner, tips = [], []
        for i in range(n + 1):
            w = wid(i / n) * (0.42 if i < n else 0.0)
            inner.append(ribs[i] + S[i] * w - UP * w * hang)
        for i in range(n):
            u = (i + 0.75) / n
            w = wid(u) * (0.75 if i == n - 1 else 1.0)
            tips.append(ribs[i].lerp(ribs[i + 1], 0.75 if i < n - 1 else 0.35) + (S[i] * 0.80 + T[i] * 0.62) * w - UP * w * (hang + 0.10 + 0.22 * u))
        for under in (False, True):
            low = [p - UP * rib * (1 - 0.8 * i / n) for i, p in enumerate(ribs)] if under else ribs
            tris = []
            for i in range(n):
                tris.append(((low[i], 1), (low[i + 1], 1), (inner[i], 0), i))
                if i < n - 1:
                    tris.append(((inner[i], 0), (low[i + 1], 1), (inner[i + 1], 0), i))
                tris.append(((inner[i], 0), (inner[i + 1], 0), (tips[i], 2), i))
            for a, b, c, i in tris:
                nn = (b[0] - a[0]).cross(c[0] - a[0])
                if (nn.dot(UP + S[i] * 0.4) < 0) != under:
                    b, c, nn = c, b, -nn
                # (toward the half's own tilt, so it shades as one bent leaf and not as loose triangles)
                # (the underside leans out to its side more than down: lit from the sky's edge, not black from below)
                soft = ((S[i] - UP * 0.35 if under else (S[i] * hang + UP).normalized()) + nn.normalized() * (0.35 if under else 1.2)).normalized()
                C = []
                for p, w in (a, b, c):
                    if under:
                        C.append(mixl(und, top, 0.15 * i / n))
                    else:
                        C.append(tuple(v * (0.86 if w == 1 else 1.0) for v in mixl(top, tip, min(1, i / n * 0.5 + (0.45 if w == 2 else 0)))))
                G.tri([a[0], b[0], c[0]], [soft] * 3, C)


def palm(name, seed, H, off, bow, kind, nf, L, old, r0=0.2, nuts=3, twist=0.0):
    """H the trunk's height, off how far its head stands from its foot, bow how late it curves; nf fronds of length L in two
    tiers; `old` dead leaves hanging under the crown. The foot at 0; the spot `crown` the trunk's head (it sways there)."""
    P = Piece(name)
    rng = R(seed)
    wood, cloth = P.slot('wood'), P.slot('cloth')
    ns, nr = 7, 12

    def at(t):
        return Vector((off * t ** bow, H * t, twist * off * math.sin(t * PI) * 0.35))

    def rad(t):
        return r0 * (1.0 - 0.42 * t) * (1 + 0.2 * max(0, 1 - t / 0.09) ** 2)

    def ring(t, k, dy=0.0):
        p, q = at(t), (at(min(1, t + 0.02)) - at(max(0, t - 0.02))).normalized()
        x = q.cross(Vector((0, 0, 1))).normalized()
        z = x.cross(q).normalized()
        return [p + (x * math.cos(2 * PI * i / ns) + z * math.sin(2 * PI * i / ns)) * rad(t) * k + Vector((0, dy, 0)) for i in range(ns)]
    ts = [0.0] + [(j + rng.uniform(-0.14, 0.14)) / nr for j in range(1, nr)] + [1.0]
    bark, bark_l, scar, boot = (hexlin(h) for h in (BARK, BARK_L, SCAR, BOOT))
    for j in range(nr):
        tn = rng.uniform(0.94, 1.06) * (0.88 if j == 0 else 1)
        lo, hi = ring(ts[j], 0.95 if j else 1.0, -0.03 if j else -0.25), ring(ts[j + 1], 1.05)
        surf(wood, [lo, hi], lambda jj, i, tn=tn: tuple(v * tn for v in (mixl(scar, bark, 0.55) if jj == 0 else bark_l)), closed=True)
        surf(wood, [hi, ring(ts[j + 1], 0.91, 0.012)], lambda jj, i: scar, closed=True)   # (the scar's ledge)
    head = at(1.0)
    P.spots['crown'] = {'p': [round(v, 3) for v in head]}
    for i in range(6):   # the stubs of old leaves round the head
        a = i * PI / 3 + rng.uniform(-0.2, 0.2)
        d, s = Vector((math.cos(a), 0, math.sin(a))), Vector((-math.sin(a), 0, math.cos(a)))
        rr = rad(1) * 0.8
        lo, hi = head + d * rr - Vector((0, 0.34, 0)), head + d * (rr + 0.13) + Vector((0, 0.02 + rng.uniform(0, 0.06), 0))
        q = [lo - s * 0.05, lo + s * 0.05, hi + s * 0.075, hi - s * 0.075]
        n = (d - UP * 0.25).normalized()
        if (q[1] - q[0]).cross(q[2] - q[0]).dot(d) < 0:
            q = q[::-1]
        wood.tri([q[0], q[1], q[2]], [n] * 3, [boot] * 3)
        wood.tri([q[0], q[2], q[3]], [n] * 3, [boot] * 3)
    # the crown: a lower tier that droops, an upper one that rises and arches over; the old leaves hang under them
    crown = head + UP * 0.04
    up_n = nf // 2 - 1 if nf > 7 else nf // 2
    lo_n = nf - up_n
    a0 = rng.uniform(0, 6)
    for i in range(lo_n):
        frond(cloth, crown, a0 + 2 * PI * (i + rng.uniform(-0.16, 0.16)) / lo_n, rng.uniform(0.25, 0.45), rng.uniform(-1.25, -0.95), L * rng.uniform(0.92, 1.05), 0.52, kind,
              side=rng.uniform(-0.2, 0.2), tone=rng.uniform(0.9, 1.0))
    for i in range(up_n):
        frond(cloth, crown + UP * 0.08, a0 + 0.5 + 2 * PI * (i + rng.uniform(-0.15, 0.15)) / up_n, rng.uniform(0.85, 1.1), rng.uniform(-0.75, -0.45), L * rng.uniform(0.86, 0.98), 0.48, kind,
              side=rng.uniform(-0.2, 0.2), tone=rng.uniform(1.0, 1.1))
    for i in range(old):
        a = a0 + 0.8 + 2 * PI * (i + rng.uniform(-0.2, 0.2)) / old
        frond(cloth, crown + Vector((math.cos(a) * 0.12, -0.12, math.sin(a) * 0.12)), a, rng.uniform(-0.75, -0.5), rng.uniform(-1.52, -1.4), L * rng.uniform(0.5, 0.62), 0.30, 'old',
              n=4, hang=0.6, bend=2.2, tone=rng.uniform(0.85, 1.0))
    if nuts:
        st, c0 = P.slot('stone'), hexlin('#a8702c')
        for i in range(nuts):
            a = a0 + 2.0 + i * 2 * PI / 3
            c = head + Vector((math.cos(a) * 0.22, -0.16 - 0.05 * (i % 2), math.sin(a) * 0.22))
            rs = [(0.02, -0.15), (0.115, -0.06), (0.105, 0.05), (0.02, 0.11)]
            surf(st, [[c + Vector((r * math.sin(2 * PI * k / 5), y, r * math.cos(2 * PI * k / 5))) for k in range(5)] for r, y in rs], lambda j, k: tuple(v * (0.75 + 0.12 * j) for v in c0), closed=True)
    return P


def palms():
    return [palm('palmA', 11, 5.0, 0.75, 2.0, 'green', 9, 2.55, 3), palm('palmB', 12, 5.6, 1.15, 2.2, 'green', 9, 2.65, 3, twist=0.5),
            palm('palmC', 13, 4.4, 0.45, 1.8, 'green', 9, 2.35, 2),
            palm('palmDryA', 14, 5.0, 0.35, 1.8, 'dry', 8, 2.45, 4, nuts=0), palm('palmDryB', 16, 5.6, 0.6, 2.2, 'dry', 8, 2.5, 4, nuts=0),
            palm('palmDryC', 15, 4.4, 0.25, 2.0, 'dry', 7, 2.3, 5, nuts=0)]   # (A, B, C as tall as ORDER-142's palm0-2, green or dry)


# ================================================================ packing and the bake
def b64(fmt, L):
    return base64.b64encode(struct.pack('<%d%s' % (len(L), fmt), *L)).decode()


def pack(P):
    """{slot: (dict, corner -> vertex)}"""
    out = {}
    for kind, G in P.s.items():
        seen, idx, V = {}, [], []
        for t in G.t:
            for p, n, c, u in t:
                k = (tuple(round(v * 2000) for v in p), tuple(round(v * 127) for v in n), tuple(round(srgb(v)) for v in c), tuple(round(v * 4096) for v in u) if u else None)
                if k not in seen:
                    seen[k] = len(V)
                    V.append(k)
                idx.append(seen[k])
        d = {'n': len(V), 'p': b64('h', [v for k in V for v in k[0]]), 'q': b64('b', [v for k in V for v in k[1]]), 'c': b64('B', [v for k in V for v in k[2]]), 'i': b64('H', idx)}
        if V[0][3]:
            d['u'] = b64('h', [v for k in V for v in k[3]])
        out[kind] = (d, idx)
    return out


def bake(sets, dist, samples=512):
    """sets: [(triangles [[p x 3] ...], occluder triangles)] in game axes, each far enough from the next. The AO a corner
    (1 open), read a quarter of the way in toward its triangle's middle (AO-155: a seam's shadow stays by the seam)."""
    sc = bpy.context.scene
    used = kit153_poly.gpu_setup(sc)
    w = bpy.data.worlds.new('ao')
    sc.world = w
    w.light_settings.distance = dist
    sc.cycles.samples, sc.cycles.use_adaptive_sampling, sc.cycles.use_denoising = samples, False, False
    V, F, OV, OF = [], [], [], []

    def occlude(t):
        o = len(OV)
        OV.extend(b2(p) for p in t)
        OF.append((o, o + 1, o + 2))
    for tris, occ in sets:
        for t in tris:
            c = (t[0] + t[1] + t[2]) / 3
            o = len(V)
            V += [b2(p + (c - p) * min(0.25, 0.3 / max(1e-6, (c - p).length))) for p in t]
            F.append((o, o + 1, o + 2))
            n = (t[1] - t[0]).cross(t[2] - t[0])   # (the whole triangle, 3 mm behind, is what shades the others)
            if n.length > 1e-9:
                n = n.normalized() * 0.003
                occlude([p - n for p in t])
        for t in occ:
            occlude(t)
    obs = []
    for nm, v, f in (('bake', V, F), ('occ', OV, OF)):
        me = bpy.data.meshes.new(nm)
        me.from_pydata(v, [], f)
        ob = bpy.data.objects.new(nm, me)
        sc.collection.objects.link(ob)
        obs.append(ob)
    me = obs[0].data
    at = me.color_attributes.new('AO', 'FLOAT_COLOR', 'CORNER')
    for d in at.data:
        d.color = (1, 0, 1, 1)   # (magenta: a corner the bake did not write would show)
    me.color_attributes.active_color = at
    me.color_attributes.render_color_index = 0
    for o in sc.objects:
        o.select_set(False)
    obs[0].select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    sc.render.bake.target = 'VERTEX_COLORS'
    r = bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    L = [tuple(d.color) for d in at.data]
    assert not any(c[0] > 0.99 and c[1] < 0.01 and c[2] > 0.99 for c in L), 'corners unwritten'
    print('desertblend2212 AO %s: %d faces, %s' % (r, len(F), used))
    for o in obs:
        bpy.data.objects.remove(o)
    return [c[0] for c in L]


def shaded(corners, idx, n, strength, floor):
    """A byte a vertex: the mean of its corners' AO on the kits' curve (kit153)."""
    s, c = [0.0] * n, [0] * n
    for v, a in zip(idx, corners):
        s[v] += a
        c[v] += 1
    return [round(255 * max(floor, 1 - strength * (1 - max(0.0, min(1.0, s[k] / max(1, c[k])))) ** 0.85)) for k in range(n)]


def ground_quad(cx, cz, r=6.0):
    a, b, c, d = Vector((cx - r, 0, cz - r)), Vector((cx - r, 0, cz + r)), Vector((cx + r, 0, cz + r)), Vector((cx + r, 0, cz - r))
    return [[a, b, c], [a, c, d]]


# ================================================================ the ring
def put(q):
    """The game's placing of a piece's point: scale, turn about y, move (Batch.add)."""
    _, x, y, z, a, sx, sy, sz = q
    c, s = math.cos(a), math.sin(a)
    return lambda p: Vector((x + p.x * sx * c + p.z * sz * s, y + p.y * sy, z - p.x * sx * s + p.z * sz * c))


def ring(fam):
    """[piece, x, y, z, turn, sx, sy, sz] on every peak and in the bare places between; their triangles; the ground's."""
    g = json.load(open(os.path.join(HERE, 'desertblend2212_ground.json')))
    W, h = g['x1'] - g['x0'] + 1, g['h']

    def H(x, z):
        x, z = min(max(x, g['x0']), g['x1'] - 1e-6) - g['x0'], min(max(z, g['z0']), g['z1'] - 1e-6) - g['z0']
        i, j = int(x), int(z)
        u, v = x - i, z - j
        a, b, c, d = h[j * W + i], h[j * W + i + 1], h[(j + 1) * W + i], h[(j + 1) * W + i + 1]
        return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v
    solids = [(s['x'], s['z'], s['r']) for s in g['solids']]

    HH = np.array(h).reshape(-1, W)
    SX, SZ, SR = (np.array(v) for v in zip(*solids))
    # how far outside the ring's colliders, a point every 0.1 m
    gx, gz = np.arange(g['x0'], g['x1'] + 0.05, 0.1), np.arange(g['z0'], g['z1'] + 0.05, 0.1)
    OG = np.full((len(gz), len(gx)), 9.0)
    for a, b, r in solids:
        OG = np.minimum(OG, np.hypot(gx[None, :] - a, gz[:, None] - b) - r)

    def outs(X, Z):
        return OG[np.clip(np.rint((Z - g['z0']) * 10).astype(int), 0, len(gz) - 1), np.clip(np.rint((X - g['x0']) * 10).astype(int), 0, len(gx) - 1)]

    def Hs(X, Z):
        X, Z = np.clip(X, g['x0'], g['x1'] - 1e-6) - g['x0'], np.clip(Z, g['z0'], g['z1'] - 1e-6) - g['z0']
        i, j = X.astype(int), Z.astype(int)
        u, v = X - i, Z - j
        return (HH[j, i] * (1 - u) + HH[j, i + 1] * u) * (1 - v) + (HH[j + 1, i] * (1 - u) + HH[j + 1, i + 1] * u) * v

    def out(x, z):
        return float(np.min(np.hypot(x - SX, z - SZ) - SR))
    src = open(os.path.join(ROOT, 'src', 'game', 'desertrim2112.js'), encoding='utf-8').read()
    body = re.search(r'export const PEAKS = \[(.*?)\n\];', src, re.S).group(1)
    peaks = [tuple(float(v) for v in m) for m in re.findall(r'\[(-?[\d.]+), (-?[\d.]+), ([\d.]+), ([\d.]+)\]', body)]
    assert len(peaks) > 30, len(peaks)
    byname = {P.name: P for P in fam}
    pts, summit, hgt = {}, {}, {}
    for P in fam:
        L = []
        for t in P.s['stone'].t:
            a, b, c = (q[0] for q in t)
            L += [a, b, c, (a + b + c) / 3, (a + b) / 2, (b + c) / 2, (a + c) / 2]
        pts[P.name] = np.array([tuple(p) for p in L])
        hgt[P.name] = max(p.y for p in L)
        S = [p for p in L if p.y > hgt[P.name] - 0.12]
        summit[P.name] = sum(S, Vector()) / len(S)

    def spill(q):   # (the worst it stands out of the colliders up to 1.9 m over ground he could stand on)
        nm, x, y, z, a, sx, sy, sz = q
        p, c, s = pts[nm], math.cos(a), math.sin(a)
        X, Y, Z = x + p[:, 0] * sx * c + p[:, 2] * sz * s, y + p[:, 1] * sy, z - p[:, 0] * sx * s + p[:, 2] * sz * c
        G = Hs(X, Z)
        m = (G > -0.6) & (G + 0.03 < Y) & (Y < G + 1.9)
        f = (p[:, 1] < -0.3) & (G > -0.6)   # (its foot under the ground all round)
        return max(float(outs(X[m], Z[m]).max()) if m.any() else -9.0, float((Y - G)[f].max()) + 0.05 if f.any() else -9.0)

    def tris(q):
        f = put(q)
        return [[f(c[0]) for c in t] for t in byname[q[0]].s['stone'].t]
    rng, placed = R(2212), []
    for i in sorted(range(len(peaks)), key=lambda i: -peaks[i][3]):
        px, pz, py, rad = peaks[i]
        if py >= 2.9:   # (the highest a little apart from one another: an uneven saw, none over the ring's height)
            py = min(3.3, py + rng.choice((0.0, 0.12, 0.3)))
        best = None
        near = {q[0] for q in placed if math.hypot(q[1] - px, q[3] - pz) < 3.2}
        for _ in range(320):
            nm = rng.choice(['spire', 'twin', 'hook', 'molar'])
            a, k = rng.uniform(0, 2 * PI), rad / 1.4 * (rng.uniform(1.0, 1.4) if _ < 200 else rng.uniform(0.6, 0.95))
            sx, sz = k * rng.uniform(0.9, 1.12), k * rng.uniform(0.9, 1.12)
            S, c, s = summit[nm], math.cos(a), math.sin(a)
            x, z = px - (S.x * sx * c + S.z * sz * s), pz - (-S.x * sx * s + S.z * sz * c)
            y = max(H(x, z) - 1.1, min(H(x + 1.1 * k * math.cos(q * 0.785), z + 1.1 * k * math.sin(q * 0.785)) for q in range(8)))
            sy = (py - y) / hgt[nm]
            if not 0.4 < sy / k < 1.9:
                continue
            q = (nm, x, y, z, a, sx, sy, sz)
            sp = spill(q)
            score = -6 * max(0, sp - 0.12) + 1.3 * k - 0.6 * abs(math.log(sy / k / 1.15)) - (0.9 if nm in near else 0) - 0.13 * sum(1 for v in placed if v[0] == nm) + rng.uniform(0, 0.12)
            if best is None or score > best[0]:
                best = (score, q, sp)
        assert best, peaks[i]
        placed.append(best[1])
        if best[2] > 0.15:
            print('  ring: peak %d %s stands %.2f out' % (i, best[1][0], best[2]))

    # the low rocks: at the teeth's feet and in the saddles between them, never as high as a tooth
    def over(q):
        return [(m.x, m.z) for t in tris(q) for m in [(t[0] + t[1] + t[2]) / 3] if m.y > H(m.x, m.z) + 0.35]
    cover, low = np.array([p for q in placed for p in over(q)]), 0
    spots = [(x, z) for x in np.arange(g['x0'], g['x1'], 0.4) for z in np.arange(g['z0'], g['z1'], 0.4) if -1.0 < out(x, z) < -0.3 and H(x, z) > -0.1]
    rng.shuffle(spots)
    for x, z in spots:
        if low >= 18 or np.min(np.hypot(cover[:, 0] - x, cover[:, 1] - z)) < 0.55:
            continue
        best = None
        for _ in range(40):
            k = rng.uniform(0.45, 1.0)
            nm = rng.choice(['ledge', 'boulder', 'boulder']) if k > 0.6 else rng.choice(['boulder', 'stones'])
            y = min(H(x + 0.9 * k * math.cos(q * 0.785), z + 0.9 * k * math.sin(q * 0.785)) for q in range(8))
            y = max(H(x, z) - 0.6, y)
            q = (nm, x, y, z, rng.uniform(0, 2 * PI), k, min(k * rng.uniform(0.9, 1.35), (H(x, z) + 0.75 - y) / hgt[nm]), k * rng.uniform(0.85, 1.15))
            if q[6] < 0.35 * k or spill(q) > 0.13:
                continue
            score = k + rng.uniform(0, 0.3)
            if best is None or score > best[0]:
                best = (score, q)
        if best:
            placed.append(best[1])
            low += 1
            o_ = over(best[1])
            if o_:
                cover = np.vstack([cover, o_])
    # the ridge itself: broad facets of the same stone laid over the raised ground between the teeth, up a little round each
    # of them, and into the ground at its edge (no terrain left to see inside the ring)
    def sm(a, b, v):
        t = max(0.0, min(1.0, (v - a) / (b - a)))
        return t * t * (3 - 2 * t)
    runs = [[tuple(float(v) for v in m) for m in re.findall(r'\[(-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]', rows)] for rows in re.findall(r"rows: \[(.*?)\] \}", src, re.S)]
    assert len(runs) == 3 and all(len(r) > 5 for r in runs), runs

    def rim_in(x, z):   # (desertrim2112.js rimIn: how far inside the raised ground)
        best = -9.0
        for r in runs:
            end = min(z - r[0][0], r[-1][0] - z) + 0.45
            if end < -1.5:
                continue
            zz = min(max(z, r[0][0]), r[-1][0])
            i = next((i for i in range(1, len(r)) if zz <= r[i][0]), len(r) - 1)
            t = (zz - r[i - 1][0]) / (r[i][0] - r[i - 1][0])
            w, e = (r[i - 1][k] + (r[i][k] - r[i - 1][k]) * t for k in (1, 2))
            best = max(best, min((x - w + 1.4) * 0.75, (e - x) * 0.75, end))
        return best

    def edge(x, z):   # (outside the ridge: outside its colliders, and off the steep raised ground too)
        return min(out(x, z), 0.05 - rim_in(x, z))
    V, Y = [], []
    for a in np.arange(g['x0'], g['x1'], 0.92):
        for b in np.arange(g['z0'], g['z1'], 0.92):
            x, z = a + rng.uniform(-0.28, 0.28), b + rng.uniform(-0.28, 0.28)
            o = out(x, z)
            if edge(x, z) > -0.35 or H(x, z) < -0.9:
                continue
            near_ = max(max(0.0, 1 - math.hypot(x - px, z - pz) / (1.35 * rad)) for px, pz, py, rad in peaks)
            V.append(Vector((x, z)))
            Y.append(H(x, z) + sm(-0.3, -0.8, o) * (0.06 + rng.uniform(0, 0.2) + 0.28 * near_))
    # its foot: along the colliders' edge, in the ground
    for x in np.arange(g['x0'], g['x1'], 0.11):
        for z in np.arange(g['z0'], g['z1'], 0.11):
            if abs(edge(x, z) - 0.08) < 0.07 and H(x, z) > -1.2 and all((v.x - x) ** 2 + (v.y - z) ** 2 > 0.3 for v in V):
                V.append(Vector((x, z)))
                Y.append(H(x, z) - 0.1)
    F = [f for f in delaunay_2d_cdt(V, [], [], 0, 1e-6)[2] if max((V[f[k]] - V[f[k - 1]]).length for k in range(3)) < 2.6 and edge(*((V[f[0]] + V[f[1]] + V[f[2]]) / 3)) < 0.06]
    bary = [(i / 5, j / 5, 1 - (i + j) / 5) for i in range(6) for j in range(6 - i)]
    top_ = [max(H(v.x + a, v.y + b) for a in (-0.7, 0, 0.7) for b in (-0.7, 0, 0.7)) + 0.12 for v in V]
    for _ in range(8):   # (nowhere under the ground's own triangles, but at its edge)
        for f in F:
            for w in bary:
                x, z = (sum(w[k] * V[f[k]][m] for k in range(3)) for m in (0, 1))
                d = H(x, z) + 0.05 - sum(w[k] * Y[f[k]] for k in range(3))
                if d > 0 and edge(x, z) < -0.04:
                    for k in range(3):
                        if edge(*V[f[k]]) < -0.2:
                            Y[f[k]] = max(Y[f[k]], min(Y[f[k]] + d * w[k] * 1.1, top_[f[k]]))
    N, FN = [Vector() for _ in V], []
    for f in F:
        a, b, c = (Vector((V[k].x, Y[k], V[k].y)) for k in f)
        n = (b - a).cross(c - a)
        if n.y < 0:
            f, n = [f[0], f[2], f[1]], -n
        FN.append((f, n.normalized()))
        for k in f:
            N[k] += n
    ridges = []
    for name, ox, oz, mine in (('ridgeN', -125.0, -79.0, lambda x, z: z < -66.8), ('ridgeW', -119.0, -57.0, lambda x, z: -66.8 <= z < -50),
                               ('ridgeM', -109.0, -44.0, lambda x, z: z >= -50 and x < -99.6), ('ridgeS', -93.0, -34.0, lambda x, z: z >= -50 and x >= -99.6)):
        P = Piece(name)
        G = P.slot('stone')
        for f, n in FN:
            m = (V[f[0]] + V[f[1]] + V[f[2]]) / 3
            if mine(m.x, m.y):
                q = K1 * rng.uniform(0.84, 0.95)
                G.tri([Vector((V[k].x - ox, Y[k], V[k].y - oz)) for k in f], [(n * 0.6 + N[k].normalized() * 0.4).normalized() for k in f], [(q, q, q * 0.985)] * 3)
        ridges.append(P)
        byname[name] = P
        placed.append((name, ox, 0.0, oz, 0.0, 1.0, 1.0, 1.0))
    gr = []
    for j in range(g['z1'] - g['z0']):
        for i in range(W - 1):
            a, b, c, d = (Vector((g['x0'] + i + u, h[(j + v) * W + i + u], g['z0'] + j + v)) for u, v in ((0, 0), (0, 1), (1, 1), (1, 0)))
            gr += [[a, b, d], [b, c, d]]
    return placed, [tris(q) for q in placed], gr, ridges


# ================================================================ run
def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    fam, pal = rocks(), palms()
    pieces = fam + pal
    pk = {P.name: pack(P) for P in pieces}
    sets = []
    for n, P in enumerate(pieces):
        o = Vector((n * 60.0, 0, 0))
        sets.append(([[c[0] + o for c in t] for G in P.s.values() for t in G.t], ground_quad(o.x, 0)))
    placed, RT, gr, ridges = ring(fam[:7])
    pk.update({P.name: pack(P) for P in ridges})
    ro = Vector((0, 0, 400))
    sets.append(([[p + ro for p in t] for T in RT for t in T], [[p + ro for p in t] for t in gr]))
    ao = bake(sets, 1.6)
    out = {'version': 1, 'order': 'DESERTBLEND-2212', 'shade1': SHADE1, 'groups': {'rocks': [P.name for P in fam], 'palms': [P.name for P in pal]}, 'pieces': {}}
    c = 0
    for P in pieces + ridges:
        e = {'slots': {}, 'tris': 0, 'colliders': []}
        for kind, G in P.s.items():
            d, idx = pk[P.name][kind]
            k = len(G.t) * 3
            if P not in ridges:   # (the ridge has only its shading in the ring)
                d['a'] = b64('B', shaded(ao[c:c + k], idx, d['n'], *((0.62, 0.36) if P in fam else (0.5, 0.45))))
                c += k
            e['slots'][kind] = d
            e['tris'] += len(G.t)
        L = [q[0] for G in P.s.values() for t in G.t for q in t]
        e['bounds'] = [round(min(p[i] for p in L), 3) for i in range(3)] + [round(max(p[i] for p in L), 3) for i in range(3)]
        if P.spots:
            e['spots'] = P.spots
        assert max(abs(v) for v in e['bounds']) < 16.3, P.name
        out['pieces'][P.name] = e
        print('desertblend2212 %-9s %4d tris  %s  %s' % (P.name, e['tris'], ' '.join('%s:%d' % (k, v['n']) for k, v in e['slots'].items()), e['bounds']))
    out['ring'] = []
    for q, T in zip(placed, RT):
        d, idx = pk[q[0]]['stone']
        k = len(T) * 3
        out['ring'].append([q[0]] + [round(v, 3) for v in q[1:]] + [b64('B', shaded(ao[c:c + k], idx, d['n'], 0.58, 0.4))])
        c += k
    assert c == len(ao)
    os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
    json.dump(out, open(OUT, 'w'), separators=(',', ':'))
    print('desertblend2212 ring: %d rocks %s, %d tris; file %d KB' % (len(placed), {n: sum(1 for q in placed if q[0] == n) for n in sorted({q[0] for q in placed})}, sum(len(t) for t in RT), os.path.getsize(OUT) // 1024))
    if PREV:
        import desertblend2212_views
        desertblend2212_views.sheets(PREV, out, [P.name for P in fam], [P.name for P in pal], gr)


if __name__ == '__main__':
    main()
