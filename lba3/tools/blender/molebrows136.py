# ORDER-136 follow-up (the user, 7.12, on Snuff's picture: "something here is still not connected properly"): the moles'
# brows (cast_poly.py build_mole: a straight 5-sided tube from over the eye forward along the snout) were logs: their back
# end in the head, their front end standing off the snout in the air, cut square. Every mole model had them (13).
# Now each brow lies on the skin: the old tube's line, shortened to sit over the eye (the middle 11 cm of its 28), each
# point of it carried onto the head's surface (a ray in from outside, along the side of the snout), and drawn there as a
# low ridge: its two flanks sunk a little into the skin (no gap, no underside), its crest standing off it, the ends
# tapered and closed. Same colour, same bone and weight, 26 triangles a brow (the tube had 32). Lying in the band the
# game looks in for brows just over the eyes (characters.js autoBrowIdx), the brows can now move with an expression on
# a model whose eyes are eye parts (Snuff's, eyeparts136.py).
# The shipped models are edited in place (only the brow triangles change); idempotent (a model whose brows lie on the skin
# already is left: marked by `browFit` in the JSON).
#   blender -b --factory-startup -P tools/blender/molebrows136.py -- assets/poly [name ...]     (no names: every zmole*)
import glob
import json
import math
import os
import sys

from mathutils import Vector
from mathutils.bvhtree import BVHTree

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
DIR = argv[0] if argv else 'assets/poly'
NAMES = argv[1:] or sorted(os.path.basename(f)[:-5] for f in glob.glob(os.path.join(DIR, 'zmole*.json')))
HALF = 0.055      # metres: half the new brow's length along the old line
SEG = 8           # segments along it
SINK = 0.0025     # the flanks' foot under the skin
LIFT = 0.027      # the line raised before it is carried onto the skin (the ray in from the side and above brings it down)


def brow_colour(d, head):
    """the colour whose head triangles make two long thin mirrored pieces up on the head (the old tubes)"""
    pos, col, si = d['pos'], d['col'], d['si']
    by = {}
    for t in range(len(pos) // 9):
        if si[t * 12] != head:
            continue
        by.setdefault(tuple(col[t * 9:t * 9 + 3]), []).append(t)
    best = None
    for c, ts in by.items():
        if len(ts) < 20 or len(ts) > 120 or len(ts) % 2:
            continue
        L = [t for t in ts if pos[t * 9] + pos[t * 9 + 3] + pos[t * 9 + 6] > 0]
        if len(L) * 2 != len(ts):
            continue
        V = [Vector(pos[t * 9 + k * 3:t * 9 + k * 3 + 3]) for t in L for k in range(3)]
        zs = [v.z for v in V]; ys = [v.y for v in V]; xs = [v.x for v in V]
        if max(zs) - min(zs) > 0.15 and max(ys) - min(ys) < 0.12 and max(xs) - min(xs) < 0.12 and min(ys) > 0.5 * max(p for p in pos[1::3]):
            if best is None or len(ts) < len(best[1]):
                best = (c, ts)
    return best


def one(name):
    path = os.path.join(DIR, name + '.json')
    d = json.load(open(path))
    if d.get('browFit'):
        print(name, 'brows on the skin already: left'); return
    pos, nrm, col, si, sw = d['pos'], d['nrm'], d['col'], d['si'], d['sw']
    head = d['bones'].index('head')
    found = brow_colour(d, head)
    assert found, (name, 'no brow tubes found')
    bc, bts = found
    gone = set(bts)
    # the head's skin (its commonest colour: not the lids, the eyes, the ears' insides), which the brows follow
    from collections import Counter
    skin = Counter(tuple(col[t * 9:t * 9 + 3]) for t in range(len(pos) // 9) if si[t * 12] == head and t not in gone).most_common(1)[0][0]
    verts, polys = [], []
    for t in range(len(pos) // 9):
        if t in gone or si[t * 12] != head or tuple(col[t * 9:t * 9 + 3]) != skin:
            continue
        polys.append([len(verts), len(verts) + 1, len(verts) + 2])
        verts += [Vector(pos[t * 9 + k * 3:t * 9 + k * 3 + 3]) for k in range(3)]
    tree = BVHTree.FromPolygons(verts, polys, all_triangles=True)
    new_tris = []   # (3 points, a normal)
    for sx in (1, -1):
        V = [Vector(pos[t * 9 + k * 3:t * 9 + k * 3 + 3]) for t in bts if (pos[t * 9] + pos[t * 9 + 3] + pos[t * 9 + 6]) * sx > 0 for k in range(3)]
        cen = sum(V, Vector()) / len(V)
        # the tube's axis: the farthest pair of its points (its two end centres are the means of each end's ring)
        ax = max(((a - b) for a in V[::3] for b in V[::3]), key=lambda v: v.length).normalized()
        if ax.z < 0:
            ax = -ax
        ts_ = [(v - cen).dot(ax) for v in V]
        r0 = max(((v - cen) - ax * (v - cen).dot(ax)).length for v in V) * 0.8   # (the tube's radius, about)
        mid = cen + ax * ((max(ts_) + min(ts_)) / 2)
        out = Vector((sx * 0.85, 0.5, 0.15)).normalized()
        # the surface under the line, sampled finely and smoothed (the head is faceted: a point per facet would zigzag)
        F = 4 * SEG
        hs, ns = [], []
        for i in range(F + 1):
            p = mid + ax * (HALF * (2 * i / F - 1)) + Vector((0, LIFT, 0))
            hit = tree.ray_cast(p + out * 0.25, -out, 0.5)
            if hit[0] is None:
                hit = tree.find_nearest(p)
            hn = hit[1].normalized()
            hs.append(hit[0]); ns.append(hn if hn.dot(out) > 0 else -hn)
        for _ in range(3):
            hs = [hs[0]] + [(hs[i - 1] + hs[i] * 2 + hs[i + 1]) / 4 for i in range(1, F)] + [hs[-1]]
            ns = [ns[0]] + [(ns[i - 1] + ns[i] * 2 + ns[i + 1]).normalized() for i in range(1, F)] + [ns[-1]]
        up = sum(ns, Vector()).normalized()   # (one up for the whole brow: its section does not twist)
        rings = []
        for i in range(SEG + 1):
            u = i / SEG
            h = hs[i * 4]
            hn = (ns[i * 4] + up).normalized()
            h = h + hn * 0.0015
            tan = ax - hn * ax.dot(hn)
            tan.normalize()
            side = tan.cross(hn).normalized()
            k = 0.35 + 0.65 * math.sin(math.pi * u) ** 0.7
            w, th = r0 * 1.25 * k, r0 * 0.6 * k
            rings.append((h - hn * SINK + side * w, h + hn * th, h - hn * SINK - side * w, h))
        for i in range(SEG):
            a, b = rings[i], rings[i + 1]
            for j0, j1 in ((0, 1), (1, 2)):   # the two flanks
                for tri in ((a[j0], b[j0], b[j1]), (a[j0], b[j1], a[j1])):
                    new_tris.append((tri, (a[3] + b[3]) / 2))
        for r_ in (rings[0], rings[-1]):   # the ends closed
            new_tris.append(((r_[0], r_[1], r_[2]), r_[3] + (rings[1][3] - rings[0][3] if r_ is rings[0] else rings[-1][3] - rings[-2][3]) * 0.0))
    # rebuild the arrays: the brow tubes out, the ridges in (each triangle wound to face away from the brow's own line)
    keep = [t for t in range(len(pos) // 9) if t not in gone]
    w0 = [si[bts[0] * 12 + i] for i in range(4)], [sw[bts[0] * 12 + i] for i in range(4)]
    P2 = [pos[t * 9 + i] for t in keep for i in range(9)]
    N2 = [nrm[t * 9 + i] for t in keep for i in range(9)]
    C2 = [col[t * 9 + i] for t in keep for i in range(9)]
    S2 = [si[t * 12 + i] for t in keep for i in range(12)]
    W2 = [sw[t * 12 + i] for t in keep for i in range(12)]
    for (a, b, c), base in new_tris:
        fn = (b - a).cross(c - a)
        if fn.length < 1e-10:
            continue
        cc = (a + b + c) / 3
        if fn.dot(cc - base) < 0:
            b, c = c, b
            fn = -fn
        fn.normalize()
        for v in (a, b, c):
            P2 += [round(v.x, 5), round(v.y, 5), round(v.z, 5)]
            N2 += [round(fn.x, 4), round(fn.y, 4), round(fn.z, 4)]
            C2 += list(bc)
            S2 += w0[0]; W2 += w0[1]
    d['pos'], d['nrm'], d['col'], d['si'], d['sw'] = P2, N2, C2, S2, W2
    d['tris'] = d['tris'] - len(bts) + (len(P2) // 9 - len(keep))
    d['browFit'] = 1
    json.dump(d, open(path, 'w'), separators=(',', ':'))
    print(name, 'brows: %d tube triangles -> %d on the skin, colour #%02x%02x%02x' % (len(bts), len(P2) // 9 - len(keep), *bc))


for n in NAMES:
    try:
        one(n)
    except AssertionError as e:
        print(n, 'SKIPPED', e)
