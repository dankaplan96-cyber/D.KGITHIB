# DESERTAO-2212, step 2 of 2 (docs/lba-maturity/DESERTAO-2212.md): Cycles ambient occlusion for pieces built in code.
#   SERVE=1 node tools/blender/desertao2212_export.mjs <set.json>        (step 1, from lba3/: the geometry from the game)
#   blender -b --factory-startup -P tools/blender/desertao2212_bake.py -- <set.json> [<report.json>] [<work .blend>]
# Writes src/game/desertao2212data.js: per piece its print (aobake.js checks it at load) and one factor a point.
# As AO-155 (ao155_poly.py, its device set-up is used here): each corner is baked a little inside its own triangle; the
# factor is max(FLOOR, 1 - STRENGTH * (1 - ao) ** GAMMA), on the sRGB scale (a little gentler than the kits' 0.62). Every piece of a set shades the others.
# New here: a corner buried in another piece (ao under BURIED) does not count: a point shows only its seen side, and one
# buried on every side takes its neighbours' factor, so no hidden dark runs out from under a frame.
import base64
import struct
import json
import os
import sys
import time

import bpy
from mathutils import Vector

ARGS = sys.argv[sys.argv.index('--') + 1:]
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.argv = [sys.argv[0], '--', os.path.dirname(os.path.abspath(ARGS[0]))]   # (ao155_poly reads its out folder at import)
from ao155_poly import box, gb, gpu_setup   # noqa: E402

OUT = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'src', 'game', 'desertao2212data.js')
STRENGTH, GAMMA, FLOOR, MIN_SPREAD = 0.5, 0.85, 0.38, 0.05
TOL, OPEN = 0.045, 0.012   # (thin(): how far the shade may be from the baked one at any seen point, on the factor's scale; where the bake is light, a third: the open ground stays as it was)
SAMPLES, INSET, BURIED = 512, 0.008, 0.04
REACH = {'fine': 0.5, 'wide': 0.8}


def factor(ao):
    return max(FLOOR, 1 - STRENGTH * (1 - ao) ** GAMMA)


def scene_of(s, kind):
    """One mesh of the set's pieces (its corners inset), one of its blocks. The pieces' true triangles shade: the inset
    is a few millimetres."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    used = gpu_setup(scene)
    scene.world = bpy.data.worlds.new('ao')
    scene.world.light_settings.distance = REACH[kind]
    scene.cycles.samples = SAMPLES
    scene.cycles.use_adaptive_sampling = False
    scene.cycles.use_denoising = False
    V, F, where = [], [], []
    for it in s['items']:
        P, N, sg = it['pos'], it['nor'], -1 if it['flip'] else 1
        for t in range(0, len(it['idx']), 3):
            ids = it['idx'][t:t + 3]
            p = [Vector(P[3 * i:3 * i + 3]) for i in ids]
            n = sum((Vector(N[3 * i:3 * i + 3]) for i in ids), Vector()) * sg
            if (p[1] - p[0]).cross(p[2] - p[0]).dot(n) < 0:   # (the face turned to the side one sees)
                ids, p = [ids[0], ids[2], ids[1]], [p[0], p[2], p[1]]
            c = sum(p, Vector()) / 3
            o = len(V)
            V += [gb(q + (c - q).normalized() * min(INSET, 0.25 * (c - q).length)) for q in p]
            F.append([o, o + 1, o + 2])
            where.append((it['key'], ids))
    me = bpy.data.meshes.new('pieces')
    me.from_pydata(V, [], F)
    ob = bpy.data.objects.new('pieces', me)
    scene.collection.objects.link(ob)
    OV, OF = [], []
    for b in s['blocks']:
        v, fs = box(b['x0'], b['x1'], b['y0'], b['y1'], b['z0'], b['z1'])
        o = len(OV)
        OV += [gb(p) for p in v]
        OF += [[i + o for i in f] for f in fs]
    for g in s.get('grounds', []):   # (a few millimetres down: the paving lies in its plane)
        o, w, d = len(OV), g['x1'] - g['x0'] + 1, g['z1'] - g['z0'] + 1
        OV += [gb((g['x0'] + i % w, g['h'][i] - 0.006, g['z0'] + i // w)) for i in range(w * d)]
        OF += [t for j in range(d - 1) for i in range(w - 1) for a in [o + j * w + i] for t in ([a, a + w, a + 1], [a + w + 1, a + 1, a + w])]
    ome = bpy.data.meshes.new('blocks')
    ome.from_pydata(OV, [], OF)
    scene.collection.objects.link(bpy.data.objects.new('blocks', ome))
    return scene, ob, me, where, used


def bake(s, kind):
    scene, ob, me, where, used = scene_of(s, kind)
    attr = me.color_attributes.new('AO', 'FLOAT_COLOR', 'CORNER')
    for d in attr.data:
        d.color = (1, 0, 1, 1)
    me.color_attributes.active_color = attr
    for o in scene.objects:
        o.select_set(o == ob)
    bpy.context.view_layer.objects.active = ob
    scene.render.bake.target = 'VERTEX_COLORS'
    t0 = time.time()
    bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    print('ao2212 %s: %d faces, %.1f m, %s, %.1f s' % (kind, len(me.polygons), REACH[kind], used, time.time() - t0))
    out = {}
    for poly, (key, ids) in zip(me.polygons, where):
        for li, i in zip(poly.loop_indices, ids):
            c = attr.data[li].color
            if c[0] > 0.999 and c[1] < 1e-4:
                raise RuntimeError('ao2212: an unwritten corner')
            out.setdefault(key, []).append((i, c[0]))
    return out, used


def factors(it, corners):
    """A factor a point: the mean of the seen corners at its place on faces within about 35 degrees of its own; a buried
    point takes its neighbours'."""
    P, N, n = it['pos'], it['nor'], len(it['pos']) // 3
    at = lambda i: tuple(round(v * 2000) for v in P[3 * i:3 * i + 3])
    here = {}
    for i, a in corners:
        if a >= BURIED:
            here.setdefault(at(i), []).append((Vector(N[3 * i:3 * i + 3]), a))
    f = []
    for i in range(n):
        m = Vector(N[3 * i:3 * i + 3])
        a = [v for q, v in here.get(at(i), []) if q.dot(m) > 0.8]
        f.append(factor(sum(a) / len(a)) if a else None)
    near = [set() for _ in range(n)]
    for t in range(0, len(it['idx']), 3):
        a = it['idx'][t:t + 3]
        for i in a:
            near[i].update(a)
    buried, seen = f.count(None), [v is not None for v in f]
    for _ in range(20):
        g = list(f)
        for i in range(n):
            if f[i] is None:
                q = [f[j] for j in near[i] if f[j] is not None]
                if q:
                    g[i] = sum(q) / len(q)
        f = g
    return [1.0 if v is None else v for v in f], buried, seen


def thin(it, f, seen, others):
    """The cut piece with every point taken out that neither its shape nor its shade needs: a point is moved onto a
    neighbour where every triangle round it stays in its plane and covers the same ground, and where the shade at every
    seen point the bake measured stays within TOL (OPEN in the light). One shared with another piece stays (others: how many pieces have
    a point there), so no gap opens between them. Returns the triangles left, by the cut piece's own points."""
    P, n = it['pos'], len(f)
    par = list(range(n))

    def find(a):
        while par[a] != a:
            par[a] = par[par[a]]
            a = par[a]
        return a
    I = it['idx']
    for t in range(0, len(I), 3):
        par[find(I[t])] = find(I[t + 1])
        par[find(I[t + 1])] = find(I[t + 2])
    key, pid, pos = {}, [], []
    for i in range(n):
        k = tuple(round(v * 5000) for v in P[3 * i:3 * i + 3])
        if k not in key:
            key[k] = len(pos)
            pos.append(tuple(P[3 * i:3 * i + 3]))
        pid.append(key[k])
    at, twice = {}, set()
    for i in range(n):
        k = (pid[i], find(i))
        if k in at:
            twice.add(pid[i])
        at[k] = i
    held = {i for k, i in key.items() if others.get(k, 0) > 1}
    tris, rnd, smp = {}, [set() for _ in pos], {}

    def vec(a, b, c):
        ax, ay, az = pos[a]
        ux, uy, uz = pos[b][0] - ax, pos[b][1] - ay, pos[b][2] - az
        vx, vy, vz = pos[c][0] - ax, pos[c][1] - ay, pos[c][2] - az
        return (uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx)

    def size(v):
        return (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) ** 0.5
    for t in range(0, len(I), 3):
        v = tuple(I[t:t + 3])
        tris[t] = v
        smp[t] = []
        for i in v:
            rnd[pid[i]].add(t)
    done = set()
    for t, v in tris.items():
        for i in v:
            if i not in done and seen[i]:
                done.add(i)
                smp[t].append((pos[pid[i]], f[i]))

    def weights(p, v, nn, l2):
        a, b, c = (pos[pid[i]] for i in v)
        def part(q, r):
            ux, uy, uz = q[0] - p[0], q[1] - p[1], q[2] - p[2]
            wx, wy, wz = r[0] - p[0], r[1] - p[1], r[2] - p[2]
            return ((uy * wz - uz * wy) * nn[0] + (uz * wx - ux * wz) * nn[1] + (ux * wy - uy * wx) * nn[2]) / l2
        x, y = part(b, c), part(c, a)
        return x, y, 1 - x - y

    def attempt(u, w):
        gone, new, area0, area1, pts = [], [], {}, {}, {}
        for t in rnd[u]:
            v = tris[t]
            g = find(v[0])
            nv = vec(*(pid[i] for i in v))
            a0 = size(nv)
            area0[g] = area0.get(g, 0) + a0
            pts.setdefault(g, []).extend(smp[t])
            gone.append(t)
            if any(pid[i] == w for i in v):
                continue
            k = at.get((w, g))
            if k is None:
                return None
            x = tuple(k if pid[i] == u else i for i in v)
            n1 = vec(*(pid[i] for i in x))
            a1 = size(n1)
            if a1 < 2e-5 or a0 < 1e-12:
                return None
            if (nv[0] * n1[0] + nv[1] * n1[1] + nv[2] * n1[2]) < 0.99999 * a0 * a1:
                return None
            area1[g] = area1.get(g, 0) + a1
            new.append((x, g, n1, a1 * a1))
        for g, a in area0.items():
            if abs(area1.get(g, 0) - a) > 1e-5 * a + 2e-7:
                return None
        put, worst = [[] for _ in new], 0.0
        for g, L in pts.items():
            for p, val in L:
                for k, (x, g1, nn, l2) in enumerate(new):
                    if g1 != g:
                        continue
                    b = weights(p, x, nn, l2)
                    if min(b) > -2e-3:
                        e = abs(b[0] * f[x[0]] + b[1] * f[x[1]] + b[2] * f[x[2]] - val)
                        if e > (OPEN if val > 0.97 else TOL):
                            return None
                        worst = max(worst, e)
                        put[k].append((p, val))
                        break
                else:
                    return None
        return worst, gone, new, put
    nxt, left = len(I) + 1, True
    while left:
        left = False
        for u in sorted(range(len(pos)), key=lambda q: len(rnd[q])):
            if not rnd[u] or u in twice or u in held:
                continue
            best = None
            for w in {pid[i] for t in rnd[u] for i in tris[t]} - {u}:
                if w in twice:
                    continue
                r = attempt(u, w)
                if r and (best is None or r[0] < best[0]):
                    best = r
            if not best:
                continue
            _, gone, new, put = best
            for t in gone:
                for i in tris[t]:
                    rnd[pid[i]].discard(t)
                del tris[t], smp[t]
            for (x, _g, _n, _l), s in zip(new, put):
                tris[nxt], smp[nxt] = x, s
                for i in x:
                    rnd[pid[i]].add(nxt)
                nxt += 1
            left = True
    return list(tris.values())


def pack(it, f, T):
    used, idx, out = {}, [], b''
    for v in T:
        for i in v:
            if i not in used:
                used[i] = len(used)
                t, a, b = it['from'][3 * i:3 * i + 3]
                q = [max(0, min(65535, round(x * 65535))) for x in (a, b)]
                if q[0] + q[1] > 65535:
                    q[1] = 65535 - q[0]
                out += struct.pack('<HHHB', int(t), q[0], q[1], round(255 * f[i]))
            idx.append(used[i])
    return [base64.b64encode(b).decode('ascii') for b in (out, struct.pack('<%dH' % len(idx), *idx))]


sets, js, report = json.load(open(ARGS[0], encoding='utf-8')), [], {}
for s in sets:
    by = {k: bake(s, k) for k in REACH}
    rows, others = [], {}
    for it in s['items']:
        for k in {tuple(round(v * 5000) for v in it['pos'][i:i + 3]) for i in range(0, len(it['pos']), 3)}:
            others[k] = others.get(k, 0) + 1
    for it in s['items']:
        f, buried, seen = factors(it, by['fine' if it['fine'] else 'wide'][0][it['key']])
        q = sorted(f)
        spread = q[-1] - q[0]
        p = '[%s]' % ', '.join(('%d' % v) if k < 1 else repr(v) for k, v in enumerate(it['print']))
        data, T = 'null', []
        if spread >= MIN_SPREAD and not it['plain']:   # (plain: it only shades the others)
            T = [tuple(it['idx'][i:i + 3]) for i in range(0, len(it['idx']), 3)] if it.get('whole') else thin(it, f, seen, others)
            data = "['%s', '%s']" % tuple(pack(it, f, T))
        rows.append("    '%s': { p: %s, f: %s }," % (it['key'], p, data))
        report.setdefault(s['id'], {})[it['key']] = r = {'points': len(f), 'built': int(it['was']), 'cut': len(it['idx']) // 3, 'laid': len(T) or int(it['was']), 'min': round(q[0], 3), 'median': round(q[len(q) // 2], 3), 'max': round(q[-1], 3), 'buried': buried, 'written': data != 'null'}
        print('ao2212 %-20s' % it['key'], r)
    print('ao2212 SET %s: built %d, laid %d' % (s['id'], sum(r['built'] for r in report[s['id']].values()), sum(r['laid'] for r in report[s['id']].values())))
    js.append("  %s: { blocks: %s, pieces: {\n%s\n  } }," % (s['id'], json.dumps(s['bp']), '\n'.join(rows)))
with open(OUT, 'w', encoding='utf-8', newline='\n') as fh:
    fh.write("// (written by tools/blender/desertao2212_bake.py: never by hand. A piece: its print, its shaded\n// points and triangles; null: no shade on it worth writing)\nexport const AO2212 = {\n%s\n};\n" % '\n'.join(js))
if len(ARGS) > 1:
    json.dump(report, open(ARGS[1], 'w'), indent=1)
if len(ARGS) > 2:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(ARGS[2]))
print('ao2212 wrote', OUT, os.path.getsize(OUT), 'bytes')
