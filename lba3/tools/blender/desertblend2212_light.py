# DESERTBLEND-2212, the light versions (docs/lba-maturity/DESERTBLEND-2212.md): the ring and the six palms as Low draws them,
# and as the other presets do from far off (src/game/desertblend2212.js). Made from the kit's own pieces, which stay as they
# are to the bit: run after desertblend2212_poly.py.
#   ringL0-5   the ring as it stands in the game (what lies buried left out), simplified as a whole, its foot let 12 cm into
#              the ground so that no strip opens under it, its points raised where the full one covers the ground, then in six parts, each culled by itself; the kit's `parts` has
#              their middles (the full ring is cut by the same ones)
#   palmALight ... palmDryCLight   the same trunk line and the same fronds (the poly's own numbers): a frond of 24 triangles for 72,
#              one for each leaflet and side, so that its edge stays notched; a trunk of four sides
# Colours and baked shading: the mean of the full piece's round each point, on the same side of it.
#   blender -b --factory-startup -P tools/blender/desertblend2212_light.py -- assets/poly/desertblend2212.json [ring triangles]
# (KITZIP-2312: the file in the repo is packed: `node tools/kit-zip.mjs -d <file>` before, the same without -d after)
import json
import math
import os
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import barycentric_transform
from mathutils.kdtree import KDTree

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import desertblend2212_poly as DB  # noqa: E402
from desertblend2212_trim import dec  # noqa: E402

args = sys.argv[sys.argv.index('--') + 1:]
KIT = os.path.join(DB.ROOT, args[0])
RING = int(args[1]) if len(args) > 1 else 4000
PARTS = 6
UP = DB.UP


class Near:
    """The full piece's colours and shading round a point: its triangles' middles, on the side n looks to."""

    def __init__(self, tris):   # [(points, normals, linear colours, shading 0-1)]
        self.at = []
        for P, N, C, A in tris:
            ar = (P[1] - P[0]).cross(P[2] - P[0]).length / 2 + 1e-9
            for w in ((0.6, 0.2, 0.2), (0.2, 0.6, 0.2), (0.2, 0.2, 0.6)):
                self.at.append((sum((P[k] * w[k] for k in range(3)), Vector()), sum((N[k] * w[k] for k in range(3)), Vector()).normalized(),
                                [sum(C[k][j] * w[k] for k in range(3)) for j in range(3)], sum(A[k] * w[k] for k in range(3)), ar))
        self.kd = KDTree(len(self.at))
        for i, q in enumerate(self.at):
            self.kd.insert(q[0], i)
        self.kd.balance()

    def look(self, p, n, r, side=0.35):
        c, a, w = [0.0] * 3, 0.0, 0.0
        for lim in (side, -0.2, -2):
            L = self.kd.find_range(p, r) or self.kd.find_n(p, 12)
            for _, i, d in L:
                q = self.at[i]
                if q[1].dot(n) < lim:
                    continue
                k = q[4] / (0.02 + (d / r) ** 2)
                w += k
                a += k * q[3]
                c = [x + k * y for x, y in zip(c, q[2])]
            if w:
                return [x / w for x in c], a / w
        raise AssertionError('nothing near')


def slot_tris(s, ao=None):
    p, q, c, i = dec(s['p'], 'h'), dec(s['q'], 'b'), dec(s['c'], 'B'), dec(s['i'], 'H')
    a = dec(ao or s['a'], 'B')
    P = [Vector(p[3 * k:3 * k + 3]) / 2000 for k in range(s['n'])]
    N = [Vector(q[3 * k:3 * k + 3]) / 127 for k in range(s['n'])]
    C = [[DB.lin(v) for v in c[3 * k:3 * k + 3]] for k in range(s['n'])]
    return [([P[v] for v in t], [N[v] for v in t], [C[v] for v in t], [(a[v] or 107) / 255 for v in t], [a[v] for v in t]) for t in (i[k:k + 3] for k in range(0, len(i), 3))]


def pack(tris):   # [(points, normals, colours, shading)] -> a slot
    seen, idx, V = {}, [], []
    for t in tris:
        for p, n, c, a in zip(*t):
            k = (tuple(round(v * 2000) for v in p), tuple(round(v * 127) for v in n), tuple(round(DB.srgb(v)) for v in c), max(1, min(255, round(a * 255))))
            if k not in seen:
                seen[k] = len(V)
                V.append(k)
            idx.append(seen[k])
    return {'n': len(V), 'p': DB.b64('h', [v for k in V for v in k[0]]), 'q': DB.b64('b', [v for k in V for v in k[1]]), 'c': DB.b64('B', [v for k in V for v in k[2]]), 'i': DB.b64('H', idx), 'a': DB.b64('B', [k[3] for k in V])}


# ================================================================ the ring
def ground():
    g = json.load(open(os.path.join(HERE, 'desertblend2212_ground.json')))
    W, h = g['x1'] - g['x0'] + 1, g['h']

    def H(x, z):   # (terrain.js heightAt)
        u, v = x - g['x0'], z - g['z0']
        i, j = int(u), int(v)
        u, v = u - i, v - j
        a, b, c, d = h[j * W + i], h[j * W + i + 1], h[(j + 1) * W + i], h[(j + 1) * W + i + 1]
        return a + (b - a) * u + (c - a) * v if u + v < 1 else d + (c - d) * (1 - u) + (b - d) * (1 - v)
    return H


def cover(bm, F, H):   # where the full ring covers its ground the light one does too: its points raised there, none added
    full = BVHTree.FromPolygons([DB.b2(p) for P, *_ in F for p in P], [(k, k + 1, k + 2) for k in range(0, len(F) * 3, 3)])
    down, spots = Vector((0, 0, -1)), []
    xs, zs = [p.x for P, *_ in F for p in P], [p.z for P, *_ in F for p in P]
    for i in range(int((max(xs) - min(xs)) / 0.12) + 1):
        for j in range(int((max(zs) - min(zs)) / 0.12) + 1):
            x, z = min(xs) + i * 0.12, min(zs) + j * 0.12
            top = DB.b2(Vector((x, 30, z)))
            hit = full.ray_cast(top, down)[0]
            if hit and hit.z > H(x, z) + 0.01:
                spots.append((top, H(x, z), min(0.05, hit.z - H(x, z))))
    bm.verts.ensure_lookup_table()
    edge = {v for v in bm.verts if v.is_boundary}
    for turn in range(41):
        tree, up, bare, open_ = BVHTree.FromBMesh(bm), {}, 0, 0
        bm.faces.ensure_lookup_table()
        for top, g, over in spots:
            p, _, k, _ = tree.ray_cast(top, down)
            if p is None:
                open_ += 1
                continue
            if p.z >= g + 0.005:
                continue
            bare += 1
            vs = [v for v in bm.faces[k].verts]
            w = barycentric_transform(p, *[v.co for v in vs], Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)))
            for v, b in zip(vs, w):
                up[v] = max(up.get(v, 0), b * (g + over - p.z) / max(0.34, sum(c * c for c in w)))
        if turn in (0, 40):
            print('desertblend2212 light: of %d spots the full ring covers, %d bare under the light one, %d past its edge' % (len(spots), bare, open_))
        if turn == 40 or not up:
            break
        for v, d in up.items():
            v.co.z += min(d, 0.1)
            if v in edge:   # (its foot stays in the ground)
                q = DB.g2(v.co)
                v.co.z -= max(0, q.y - H(q.x, q.z) + 0.02)


def ring(D):
    H, F = ground(), []
    for q in D['ring']:   # (desertblend2212.js blendRing: what it draws)
        at = DB.put(q[:8])
        c, s = math.cos(q[4]), math.sin(q[4])
        nm = lambda n: Vector((n.x / q[5] * c + n.z / q[7] * s, n.y / q[6], -n.x / q[5] * s + n.z / q[7] * c)).normalized()
        for P, N, C, A, raw in slot_tris(D['pieces'][q[0]]['slots']['stone'], q[8]):
            P = [at(p) for p in P]
            if all(p.y < H(p.x, p.z) - 0.1 for p in P) or not any(raw):
                continue
            F.append((P, [nm(n) for n in N], C, A))
    near = Near(F)
    bm = bmesh.new()
    vs = {}
    for P, *_ in F:
        v = [vs.get(k) or vs.setdefault(k, bm.verts.new(DB.b2(p))) for k, p in ((tuple(round(x, 3) for x in p), p) for p in P)]
        if len(set(v)) == 3:
            try:
                bm.faces.new(v)
            except ValueError:
                pass   # (twice the same)
    n0 = len(bm.faces)
    me = bpy.data.meshes.new('ring')
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new('ring', me)
    bpy.context.scene.collection.objects.link(ob)
    m = ob.modifiers.new('d', 'DECIMATE')
    m.ratio, m.use_collapse_triangulate = RING / n0, True
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    bm = bmesh.new()
    bm.from_mesh(ev)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    for v in bm.verts:
        p = DB.g2(v.co)
        if p.y < H(p.x, p.z) + 0.12:
            v.co.z -= 0.12
    cover(bm, F, H)
    bm.normal_update()
    T = []
    for f in bm.faces:
        if f.calc_area() < 1e-4:
            continue
        P, N = [DB.g2(l.vert.co) for l in f.loops], []
        if all(p.y < H(p.x, p.z) - 0.1 for p in P):
            continue
        for l in f.loops:   # (a corner's normal: its faces that turn less than 40 degrees from this one)
            n = Vector()
            for g in l.vert.link_faces:
                if g.normal.dot(f.normal) > 0.766:
                    n += g.normal * g.calc_area()
            N.append(DB.g2(n.normalized()))
        got = [near.look(p, n, 0.5) for p, n in zip(P, N)]
        T.append((P, N, [g[0] for g in got], [g[1] for g in got]))
    # six parts, by the full ring's triangles
    mid = np.array([[sum(p.x for p in t[0]) / 3, sum(p.z for p in t[0]) / 3] for t in F])
    order = np.argsort(mid[:, 1])
    C = np.array([mid[o].mean(0) for o in np.array_split(order, PARTS)])
    for _ in range(60):
        w = ((mid[:, None] - C[None]) ** 2).sum(2).argmin(1)
        C = np.array([mid[w == k].mean(0) for k in range(PARTS)])
    C = np.round(C, 2)
    D['parts'] = []
    for k in range(PARTS):
        part = [t for t in T if ((C - np.array([sum(p.x for p in t[0]) / 3, sum(p.z for p in t[0]) / 3])) ** 2).sum(1).argmin() == k]
        o = Vector((C[k][0], 0, C[k][1]))
        D['pieces']['ringL%d' % k] = {'slots': {'stone': pack([([p - o for p in P], N, c, a) for P, N, c, a in part])}, 'tris': len(part)}
        D['parts'].append([float(C[k][0]), float(C[k][1])])
        print('desertblend2212 light ringL%d %d triangles (full %d) about %s' % (k, len(part), int((w == k).sum()), C[k]))
    print('desertblend2212 light ring %d -> %d triangles' % (len(F), len(T)))


# ================================================================ the palms
def area(ts):
    return sum((b - a).cross(c - a).length for a, b, c in ts)


def frond_light(G, base, az, e0, e1, L, W, kind, n=6, hang=0.32, rib=0.035, bend=1.25, side=0.0, tone=1.0):
    """desertblend2212_poly.py frond(), the same rib and the same tips."""
    full = DB.Geo()
    FROND(full, base, az, e0, e1, L, W, kind, n, hang, rib, bend, side, tone)
    ribs, T = [Vector(base)], []
    for i in range(n + 1):
        e, a = e0 + (e1 - e0) * (i / n) ** (1 / bend), az + side * (i / n) ** 2
        T.append(Vector((math.cos(a) * math.cos(e), math.sin(e), math.sin(a) * math.cos(e))))
        if i < n:
            ribs.append(ribs[-1] + T[-1] * L / n)

    def wid(u):
        return W * (0.30 + 0.70 * min(1, u / 0.28)) * (1 - 0.72 * max(0, (u - 0.35) / 0.65) ** 1.3)
    def half(s, k, low):   # (leaflet by leaflet, each one triangle from the rib to its own tip: the same notched edge)
        r = [ribs[i] - UP * (rib * (1 - 0.8 * i / n) if low else 0) for i in range(n + 1)]
        out = []
        for i in range(n):
            u = (i + 0.75) / n
            w = wid(u) * (0.75 if i == n - 1 else 1.0) * k
            S = T[i].cross(UP).normalized() * s
            out.append((r[i], r[i + 1], ribs[i].lerp(ribs[i + 1], 0.75 if i < n - 1 else 0.35) + (S * 0.80 + T[i] * 0.62) * w - UP * w * (hang + 0.10 + 0.22 * u)))
        return out
    want = area([[c[0] for c in t] for t in full.t]) / 4
    k = min(WIDE, max(1.0, want / area(half(1, 1.0, False))))
    for s in (-1, 1):
        S = T[n // 2].cross(UP).normalized() * s
        for low in (False, True):
            for a, b, c in half(s, k, low):
                nn = (b - a).cross(c - a)
                if (nn.dot(UP + S * 0.4) < 0) != low:
                    b, c, nn = c, b, -nn
                soft = ((S - UP * 0.35 if low else (S * hang + UP).normalized()) + nn.normalized() * (0.35 if low else 1.2)).normalized()
                G.tri([a, b, c], [soft] * 3, [(1, 1, 1)] * 3)


FROND = DB.frond
LIFT = 0.6
WIDE = 1.2   # (a leaflet at most this much longer than the full one, for the web between them that is left out)
SIZE = {'A': (5.0, 0.75, 2.0, 0.0), 'B': (5.6, 1.15, 2.2, 0.5), 'C': (4.4, 0.45, 1.8, 0.0), 'DryA': (5.0, 0.35, 1.8, 0.0), 'DryB': (5.6, 0.6, 2.2, 0.0), 'DryC': (4.4, 0.25, 2.0, 0.0)}


def trunk(G, H, off, bow, twist, r0=0.2, ns=4):
    def at(t):
        return Vector((off * t ** bow, H * t, twist * off * math.sin(t * math.pi) * 0.35))

    def loop(t, dy=0.0):
        r = r0 * (1.0 - 0.42 * t) * (1 + 0.2 * max(0, 1 - t / 0.09) ** 2) * 1.10   # (four sides for seven: as broad on the mean)
        return [at(t) + Vector((math.cos(math.pi / 4 + 2 * math.pi * i / ns) * r, dy, math.sin(math.pi / 4 + 2 * math.pi * i / ns) * r)) for i in range(ns)]
    ts = [0.0, 0.45, 0.78, 1.0]
    DB.surf(G, [loop(t, -0.25 if t == 0 else 0.0) for t in ts], lambda j, i: (1, 1, 1), closed=True)


def palms(D):
    DB.frond = frond_light
    P = {q.name: q for q in DB.palms()}
    DB.frond = FROND
    for name, q in P.items():
        E, out, tot = D['pieces'][name], {}, 0
        G = DB.Geo()
        trunk(G, *SIZE[name[4:]])
        N = DB.Geo()
        if 'stone' in E['slots']:
            full = slot_tris(E['slots']['stone'])
            m = len(full) // 3
            for k in range(3):   # (each nut a small wedge)
                p = [v for t in full[k * m:(k + 1) * m] for v in t[0]]
                c = sum(p, Vector()) / len(p)
                v = [c + Vector((math.cos(a) * 0.115, 0.03, math.sin(a) * 0.115)) for a in (0, 2.094, 4.189)]
                lo = c - UP * 0.15
                for i in range(3):
                    a, b = v[i], v[(i + 1) % 3]
                    nn = (b - a).cross(lo - a)
                    if nn.dot((a + b) / 2 - c) < 0:
                        a, b, nn = b, a, -nn
                    N.tri([a, b, lo], [nn.normalized()] * 3, [(1, 1, 1)] * 3)
        for kind, g in (('wood', G), ('cloth', q.s['cloth']), ('stone', N)):
            if not g.t:
                continue
            near, T = Near([t[:4] for t in slot_tris(E['slots'][kind])]), []
            for t in g.t:
                Q, M = [c[0] for c in t], [c[1] for c in t]
                mid = sum(Q, Vector()) / 3
                got = [near.look(p.lerp(mid, 0.25), n, 0.45 if kind == 'cloth' else 0.8 if kind == 'wood' else 0.2) for p, n in zip(Q, M)]
                if kind == 'cloth' and M[0].y < 0.15:   # (an underside shows through where the web is left out: half as light as the top there)
                    up = [near.look(p.lerp(mid, 0.25), UP, 0.45) for p in Q]
                    got = [([x + (y - x) * LIFT for x, y in zip(g[0], h[0])], g[1] + (h[1] - g[1]) * LIFT) for g, h in zip(got, up)]
                T.append((Q, M, [x[0] for x in got], [x[1] for x in got]))
            out[kind] = pack(T)
            tot += len(T)
        D['pieces'][name + 'Light'] = {'slots': out, 'tris': tot}
        print('desertblend2212 light %s %d triangles %s (full %d)' % (name, tot, {k: len(v['i']) // 8 for k, v in out.items()}, E['tris']))


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    a = os.path.getsize(KIT)
    D = json.load(open(KIT))
    if 'z' in D:
        sys.exit('a packed kit: node tools/kit-zip.mjs -d <file> first, and pack it again after')
    for n in [n for n in D['pieces'] if n.startswith('ringL') or n.endswith('Light')]:
        del D['pieces'][n]
    ring(D)
    palms(D)
    json.dump(D, open(KIT, 'w'), separators=(',', ':'))
    print('desertblend2212 light: %d -> %d KB' % (a // 1024, os.path.getsize(KIT) // 1024))


main()
