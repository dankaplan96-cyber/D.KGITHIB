# DESERTAO-2212, step 2 of 2 (docs/lba-maturity/DESERTAO-2212.md): Cycles ambient occlusion for pieces built in code.
#   SERVE=1 node tools/blender/desertao2212_export.mjs <set.json>        (step 1, from lba3/: the geometry from the game)
#   blender -b --factory-startup -P tools/blender/desertao2212_bake.py -- <set.json> [<report.json>] [<work .blend>]
# Writes src/game/desertao2212data.js: per piece its print (aobake.js checks it at load) and one factor a point.
# As AO-155 (ao155_poly.py, its device set-up is used here): each corner is baked a little inside its own triangle; the
# factor is max(FLOOR, 1 - STRENGTH * (1 - ao) ** GAMMA), on the sRGB scale (a little gentler than the kits' 0.62). Every piece of a set shades the others.
# New here: a corner buried in another piece (ao under BURIED) does not count: a point shows only its seen side, and one
# buried on every side takes its neighbours' factor, so no hidden dark runs out from under a frame.
import base64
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
    buried = f.count(None)
    for _ in range(20):
        g = list(f)
        for i in range(n):
            if f[i] is None:
                q = [f[j] for j in near[i] if f[j] is not None]
                if q:
                    g[i] = sum(q) / len(q)
        f = g
    return [1.0 if v is None else v for v in f], buried


sets, js, report = json.load(open(ARGS[0], encoding='utf-8')), [], {}
for s in sets:
    by = {k: bake(s, k) for k in REACH}
    rows = []
    for it in s['items']:
        f, buried = factors(it, by['fine' if it['fine'] else 'wide'][0][it['key']])
        q = sorted(f)
        spread = q[-1] - q[0]
        p = '[%s]' % ', '.join(('%d' % v) if k < 2 else repr(v) for k, v in enumerate(it['print']))
        data = 'null' if spread < MIN_SPREAD else "'%s'" % base64.b64encode(bytes(round(255 * v) for v in f)).decode('ascii')
        if it['plain']:   # (it only shades the others)
            data = 'null'
        rows.append("    '%s': { p: %s, f: %s }," % (it['key'], p, data))
        report.setdefault(s['id'], {})[it['key']] = r = {'points': len(f), 'triangles': len(it['idx']) // 3, 'min': round(q[0], 3), 'median': round(q[len(q) // 2], 3), 'max': round(q[-1], 3), 'buried': buried, 'written': data != 'null'}
        print('ao2212 %-20s' % it['key'], r)
    js.append("  %s: { blocks: %s, pieces: {\n%s\n  } }," % (s['id'], json.dumps(s['bp']), '\n'.join(rows)))
with open(OUT, 'w', encoding='utf-8', newline='\n') as fh:
    fh.write("// (written by tools/blender/desertao2212_bake.py: never by hand. A piece: its print, a factor a point; null: no shade on it worth writing)\nexport const AO2212 = {\n%s\n};\n" % '\n'.join(js))
if len(ARGS) > 1:
    json.dump(report, open(ARGS[1], 'w'), indent=1)
if len(ARGS) > 2:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(ARGS[2]))
print('ao2212 wrote', OUT, os.path.getsize(OUT), 'bytes')
