# ORDER-155 step 2 (14.12; docs/lba-maturity/AO-155.md): AO-155, Cycles ambient occlusion baked into the vertex colours of
# Citadel's flat static pieces, written as NEW files beside the originals (the cloud switches between them later):
#   dome118.json                  -> dome118_ao.json            (one packed mesh: only `col` changes)
#   esmershuttle(_fly).json       -> esmershuttle(_fly)_ao.json (plain arrays: only `col` changes)
#   dress139_citadel.json         -> dress139_citadel_ao.json   (posterColumn: only its cloth slot's `c` changes)
#   props138_citadel.json         -> props138_citadel_ao.json   (cartBench, windowBox: only their stone slot's `c` changes)
# Nothing else changes: the same geometry, names, triangle counts, normals, indices, spots and colliders. The new colour
# string or array is put into the original file's TEXT in place of the old one (each old one found exactly once), so every
# other byte of the file stays as it was.
# The AO is the kits' (kit153_poly.py): Cycles on the GPU (OptiX, else CUDA), baked into a corner colour attribute of one
# mesh holding every piece (each corner a few millimetres inside its own triangle), the piece's ground / wall as
# occluders, then per vertex: factor = max(0.3, 1 - 0.62 * (1 - ao) ** 0.85), multiplied into the sRGB bytes.
#   blender -b --factory-startup -P tools/blender/ao155_poly.py -- <out folder, outside the repo> [<work .blend>]
import base64
import json
import math
import os
import re
import subprocess
import sys
import time

import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
POLY = os.path.join(ROOT, 'assets', 'poly')
OUTDIR = os.path.abspath(args[0])
BLEND = os.path.abspath(args[1]) if len(args) > 1 else None

AO_STRENGTH, AO_GAMMA, AO_FLOOR = 0.62, 0.85, 0.3   # (the kits' curve: kit153_poly.py)
AO_SAMPLES = 512
INSET = 0.004
# AO distance per group: the kits' 0.5 m for the small kit pieces; 1.0 m for the two large models (a 22 m islet top and a
# 7 m craft), so the crevices under the shuttle's rim and between the dome's ribs and the ground read at their scale.
GROUPS = {'small': 0.5, 'large': 1.0}
# Where a corner is baked: INSET metres inside its own triangle (the kits' 4 mm) for the small pieces. The two large models
# have big, sparse triangles with thin raised seams and trims on them: baked 4 mm from a seam, a panel's corner took the
# seam's half-hemisphere of shadow and spread it over the whole panel (measured on the shuttle: open hull tops at 0.7).
# So there a corner is baked a fraction of the way to its triangle's middle (INSET_FRAC, at most INSET_MAX metres): it
# reads the corner's surroundings, while a real contact (a leg on the ground, the fin on the hull) still reads dark.
INSET_FRAC, INSET_MAX = 0.3, 0.3
MIN_SPREAD = 0.05   # a part whose vertex factors spread less than this has no AO to bake (see run())


def gb(p):
    """game (x, y up, z front) -> Blender (x, -z, y)."""
    return (p[0], -p[2], p[1])


def unb64(s, fmt):
    import array
    a = array.array(fmt)
    a.frombytes(base64.b64decode(s))
    return a


def b64(fmt, vals):
    import array
    return base64.b64encode(array.array(fmt, vals).tobytes()).decode('ascii')


def box(x0, x1, y0, y1, z0, z1):
    v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    return v, [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 4, 7, 3]]


# ---------------------------------------------------------------- the targets
# Each target: name, group, the triangles to bake [(vertex ids)], their vertex positions (game frame), the triangles that
# only occlude (the piece's other material slots), and the occluder boxes (ground, wall).
def kit_piece(fname, piece, kind, occ):
    J = json.load(open(os.path.join(POLY, fname), encoding='utf-8'))
    E = J['pieces'][piece]
    bake, other = None, []
    for k, S in E['slots'].items():
        P = unb64(S['p'], 'h')
        I = unb64(S['i'], 'H')
        pos = [(P[3 * j] / 2000, P[3 * j + 1] / 2000, P[3 * j + 2] / 2000) for j in range(S['n'])]
        tris = [(I[3 * t], I[3 * t + 1], I[3 * t + 2]) for t in range(len(I) // 3)]
        if k == kind:
            bake = {'pos': pos, 'tris': tris, 'n': S['n'], 'c': S['c']}
        else:
            other += [[pos[a], pos[b], pos[c]] for (a, b, c) in tris]
    return {'name': '%s.%s' % (piece, kind), 'file': fname, 'piece': piece, 'kind': kind, 'format': 'kit', 'group': 'small',
            'pos': bake['pos'], 'tris': bake['tris'], 'oldc': bake['c'], 'occTris': other, 'occBoxes': occ}


def dome118():
    J = json.load(open(os.path.join(POLY, 'dome118.json'), encoding='utf-8'))
    P = unb64(J['pos'], 'h')
    n = J['n']
    pos = [(P[3 * j] / 2000, P[3 * j + 1] / 2000, P[3 * j + 2] / 2000) for j in range(n)]
    # the islet's top is the terrain's level floor at the origin's height (world.js:392-415: ISLET_TOP 13.2, the dome's
    # floor level round it): a ground plane at y 0 over the mesh's whole extent
    return {'name': 'dome118', 'file': 'dome118.json', 'format': 'packed', 'group': 'large', 'pos': pos,
            'tris': [(3 * t, 3 * t + 1, 3 * t + 2) for t in range(n // 3)], 'oldc': J['col'], 'occTris': [],
            'occBoxes': [(-16.0, 16.0, -2.0, 0.0, -18.0, 15.0)]}


def shuttle(fname, ground):
    J = json.load(open(os.path.join(POLY, fname), encoding='utf-8'))
    p = J['pos']
    n = len(p) // 3
    pos = [(p[3 * j], p[3 * j + 1], p[3 * j + 2]) for j in range(n)]
    return {'name': fname[:-5], 'file': fname, 'format': 'arrays', 'group': 'large', 'pos': pos,
            'tris': [(3 * t, 3 * t + 1, 3 * t + 2) for t in range(n // 3)], 'oldc': J['col'], 'occTris': [],
            'occBoxes': [(-8.0, 8.0, -1.0, 0.0, -8.0, 8.0)] if ground else []}


def targets():
    return [
        dome118(),
        shuttle('esmershuttle.json', True),     # landed: it stands on its pads on the ground
        shuttle('esmershuttle_fly.json', False),  # flying: nothing under it
        kit_piece('dress139_citadel.json', 'posterColumn', 'cloth', [(-3.0, 3.0, -1.0, 0.0, -3.0, 3.0)]),
        kit_piece('props138_citadel.json', 'cartBench', 'stone', [(-3.0, 3.0, -1.0, -0.018, -3.0, 3.0)]),
        # the window box hangs on a house wall (its `wall` spot at z -0.11: the wall's face just behind its back)
        kit_piece('props138_citadel.json', 'windowBox', 'stone', [(-2.0, 2.0, -2.0, 2.0, -0.6, -0.118)]),
    ]


# ---------------------------------------------------------------- Cycles on the GPU
def gpu_setup(scene):
    scene.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    used = None
    # (OPTIX-2012: LBA3_CYCLES_DEVICE=CPU forces the CPU, for timing; a machine with no OptiX or CUDA falls back to it)
    for kind in (() if os.environ.get('LBA3_CYCLES_DEVICE', '').upper() == 'CPU' else ('OPTIX', 'CUDA')):
        try:
            prefs.compute_device_type = kind
        except TypeError:
            continue
        (prefs.refresh_devices if hasattr(prefs, 'refresh_devices') else prefs.get_devices)()
        devs = [d for d in prefs.devices if d.type == kind]
        if devs:
            for d in prefs.devices:
                d.use = d.type == kind
            used = (kind, [d.name for d in devs])
            break
    if used:
        scene.cycles.device = 'GPU'
    else:   # (OPTIX-2012: no OptiX or CUDA here, or the CPU asked for: the same bake on the CPU, only slower)
        scene.cycles.device = 'CPU'
        used = ('CPU', [])
        print('ao155 CYCLES: no OptiX or CUDA device in use, baking on the CPU')
    print('ao155 CYCLES compute_device_type=%s scene.cycles.device=%s devices in use: %s' % (prefs.compute_device_type, scene.cycles.device, ['%s (%s)' % (d.name, d.type) for d in prefs.devices if d.use]))
    print('ao155 CYCLES every device seen: %s' % ['%s (%s) use=%s' % (d.name, d.type, d.use) for d in prefs.devices])
    return used


def smi(label):
    try:
        r = subprocess.run(['nvidia-smi', '--query-gpu=name,utilization.gpu,memory.used', '--format=csv,noheader'], capture_output=True, text=True, timeout=20)
        print('ao155 nvidia-smi (%s) gpu: %s' % (label, r.stdout.strip()))
    except Exception as e:   # noqa: BLE001
        print('ao155 nvidia-smi (%s) not run: %s' % (label, e))


def bake(items, dist, label):
    """One Cycles AO bake of every item's triangles (each item 60 m from the next, so none shades another). Returns
    {item name: [[ao per corner] per triangle]}."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    used = gpu_setup(scene)
    world = bpy.data.worlds.new('ao155')
    scene.world = world
    world.light_settings.distance = dist
    scene.cycles.samples = AO_SAMPLES
    scene.cycles.use_adaptive_sampling = False
    scene.cycles.use_denoising = False
    V, F, OV, OF, where = [], [], [], [], []
    for n, it in enumerate(items):
        ox = n * 60.0
        for ti, t in enumerate(it['tris']):
            pts = [Vector(it['pos'][j]) for j in t]
            c = sum(pts, Vector((0, 0, 0))) / 3
            if label == 'large':
                pts = [p + (c - p).normalized() * min(INSET_MAX, INSET_FRAC * (c - p).length) for p in pts]
            else:
                pts = [p + (c - p).normalized() * min(INSET, 0.25 * (c - p).length) if (c - p).length > 1e-9 else p for p in pts]
            o = len(V)
            V += [gb((p.x + ox, p.y, p.z)) for p in pts]
            F.append([o, o + 1, o + 2])
            where.append((it['name'], ti))
        for tri in it['occTris']:
            o = len(OV)
            OV += [gb((p[0] + ox, p[1], p[2])) for p in tri]
            OF.append([o, o + 1, o + 2])
        for b in it['occBoxes']:
            v, fs = box(*b)
            o = len(OV)
            OV += [gb((p[0] + ox, p[1], p[2])) for p in v]
            OF += [[i + o for i in f] for f in fs]
    # probes far from everything: a lone quad facing up (should read 1) and an upright quad on a floor (foot darker)
    for name, quad, floor in (('probe open top', [(-0.5, 0.1, -0.5), (-0.5, 0.1, 0.5), (0.5, 0.1, 0.5), (0.5, 0.1, -0.5)], False),
                              ('probe upright on a floor', [(-0.5, 0.0, 0.0), (0.5, 0.0, 0.0), (0.5, 1.0, 0.0), (-0.5, 1.0, 0.0)], True)):
        ox, oz = -60.0, -60.0 - (20.0 if floor else 0.0)
        o = len(V)
        V += [gb((p[0] + ox, p[1], p[2] + oz)) for p in quad]
        F.append(list(range(o, o + 4)))
        where.append(('_probe:' + name, 0))
        if floor:
            v, fs = box(-5.0, 5.0, -1.0, 0.0, -5.0, 5.0)
            o = len(OV)
            OV += [gb((p[0] + ox, p[1], p[2] + oz)) for p in v]
            OF += [[i + o for i in f] for f in fs]
    me = bpy.data.meshes.new('ao155.bake.' + label)
    me.from_pydata(V, [], F)
    ob = bpy.data.objects.new('ao155.bake.' + label, me)
    scene.collection.objects.link(ob)
    if OF:
        ome = bpy.data.meshes.new('ao155.occluders.' + label)
        ome.from_pydata(OV, [], OF)
        scene.collection.objects.link(bpy.data.objects.new('ao155.occluders.' + label, ome))
    attr = me.color_attributes.new('AO', 'FLOAT_COLOR', 'CORNER')
    for d in attr.data:
        d.color = (1, 0, 1, 1)   # (magenta: a corner the bake did not write would show)
    me.color_attributes.active_color = attr
    me.color_attributes.render_color_index = 0
    for o in scene.objects:
        o.select_set(False)
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    scene.render.bake.target = 'VERTEX_COLORS'
    smi('before the %s bake' % label)
    t0 = time.time()
    r = bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    dt = time.time() - t0
    smi('after the %s bake' % label)
    print('ao155 BAKE %s AO %s: %d faces, %d corners, %d occluder faces, %d samples, distance %.2f m, on %s %s, %.1f s' % (label, r, len(F), len(attr.data), len(OF), AO_SAMPLES, dist, used[0], used[1], dt))
    raw = [tuple(d.color) for d in attr.data]
    unwritten = sum(1 for c in raw if abs(c[0] - 1) < 1e-4 and c[1] < 1e-4 and abs(c[2] - 1) < 1e-4)
    vals = sorted(c[0] for c in raw)
    print('ao155 BAKE %s corners not written: %d; ao min %.3f, 5%% %.3f, median %.3f, 95%% %.3f, max %.3f' % (label, unwritten, vals[0], vals[len(vals) // 20], vals[len(vals) // 2], vals[len(vals) * 19 // 20], vals[-1]))
    if unwritten:
        raise RuntimeError('ao155: the bake left %d corners unwritten' % unwritten)
    out = {}
    for poly, (name, ti) in zip(me.polygons, where):
        out.setdefault(name, []).append([max(0.0, min(1.0, (raw[li][0] + raw[li][1] + raw[li][2]) / 3)) for li in poly.loop_indices])
    for name in [k for k in out if k.startswith('_probe:')]:
        print('ao155 BAKE %s %s: corners %s' % (label, name[7:], ' '.join('%.3f' % a for a in out.pop(name)[0])))
    return out, used


def factor(ao):
    return max(AO_FLOOR, 1 - AO_STRENGTH * (1 - ao) ** AO_GAMMA)


def vertex_ao(it, aot):
    """AO per vertex of the item: the mean of the baked corners that share the vertex (kit slots: the vertex id; the
    unindexed meshes: the same position and normal, so a smooth surface stays smooth and a hard edge stays hard)."""
    n = len(it['pos'])
    if it['format'] == 'kit':
        key = list(range(n))
    else:
        nr = it['nrm']
        key = [(it['pos'][j], round(nr[3 * j], 2), round(nr[3 * j + 1], 2), round(nr[3 * j + 2], 2)) for j in range(n)]
    acc = {}
    for t, a in zip(it['tris'], aot):
        for j, v in zip(t, a):
            s = acc.setdefault(key[j], [0.0, 0])
            s[0] += v
            s[1] += 1
    return [acc[key[j]][0] / acc[key[j]][1] if key[j] in acc else 1.0 for j in range(n)]


def new_colours(it, ao):
    if it['format'] == 'arrays':
        old = it['oldc']
    else:
        old = list(unb64(it['oldc'], 'B'))
    new = []
    for j in range(len(ao)):
        k = factor(ao[j])
        new += [max(0, min(255, round(old[3 * j + c] * k))) for c in range(3)]
    return old, new


DOOR = {'x': 1.1, 'y': 1.12, 'z': -3}   # (dome209.js:21)


def door_take(pos, col):
    """dome209.js:35-40: the triangles it cuts out of dome118 as the door's rolling slab, by place and by the colour bytes
    of each triangle's first corner."""
    take = set()
    for t in range(len(pos) // 3):
        a, b, c = pos[3 * t], pos[3 * t + 1], pos[3 * t + 2]
        cx, cy, cz = (a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3
        r, g = col[9 * t], col[9 * t + 1]
        if 1.0 < cx < 1.32 and cy > 0.31 and math.hypot(cy - DOOR['y'], cz - DOOR['z']) < 0.95 and not (abs(r - g) < 12 and r > 165) and r >= 80:
            take.add(t)
    return take


def keep_door(it, old, new):
    """dome118 only. The door's slab is cut out at run time by its colour bytes and rolls away when the door opens: its
    triangles keep their original colours (AO baked against the arch would roll away with it, and a darker slab would
    no longer be found: measured, 248 triangles found before, 103 after). Any other triangle whose result in that test
    would change keeps its original colours too. Returns the triangles kept."""
    t0 = door_take(it['pos'], old)
    t1 = door_take(it['pos'], new)
    keep = t0 | (t0 ^ t1)
    for t in keep:
        new[9 * t:9 * t + 9] = old[9 * t:9 * t + 9]
    assert door_take(it['pos'], new) == t0
    print('ao155 dome118: the door slab (%d triangles, as dome209.js finds it) keeps its colours; %d triangles kept in all' % (len(t0), len(keep)))
    return keep


def replace_once(text, old, new, what):
    k = text.count(old)
    if k != 1:
        raise RuntimeError('ao155: %s: the old colours found %d times in the file text (need exactly 1)' % (what, k))
    return text.replace(old, new)


def run():
    items = targets()
    # (the unindexed meshes' normals, for the per-vertex averaging)
    for it in items:
        if it['format'] == 'packed':
            J = json.load(open(os.path.join(POLY, it['file']), encoding='utf-8'))
            N = unb64(J['nrm'], 'b')
            it['nrm'] = [x / 127 for x in N]
        elif it['format'] == 'arrays':
            J = json.load(open(os.path.join(POLY, it['file']), encoding='utf-8'))
            it['nrm'] = J['nrm']
    aos, used = {}, None
    for g, dist in GROUPS.items():
        part = [it for it in items if it['group'] == g]
        o, used = bake(part, dist, g)
        aos.update(o)
    os.makedirs(OUTDIR, exist_ok=True)
    texts = {}
    report = {'device': used, 'items': {}}
    for it in items:
        ao = vertex_ao(it, aos[it['name']])
        old, new = new_colours(it, ao)
        if it['name'] == 'dome118':
            report.setdefault('door_kept_tris', len(keep_door(it, old, new)))
        f = it['file']
        fs = sorted(factor(a) for a in ao)
        spread = fs[-1] - fs[0]
        report['items'][it['name']] = {'file': f, 'verts': len(ao), 'tris': len(it['tris']), 'factor_min': round(fs[0], 3),
                                       'factor_median': round(fs[len(fs) // 2], 3), 'factor_5pct': round(fs[len(fs) // 20], 3),
                                       'factor_max': round(fs[-1], 3), 'darkened_verts_pct': round(100 * sum(1 for x in fs if x < 0.98) / len(fs), 1),
                                       'written': spread >= MIN_SPREAD}
        print('ao155 %-22s verts %5d tris %5d factor min %.3f 5%% %.3f median %.3f max %.3f, darkened (<0.98) %.1f %%' % (
            it['name'], len(ao), len(it['tris']), fs[0], fs[len(fs) // 20], fs[len(fs) // 2], fs[-1], report['items'][it['name']]['darkened_verts_pct']))
        if spread < MIN_SPREAD:
            # (no AO variation to bake: the same factor at every vertex either changes nothing or only darkens the whole
            # part evenly, which is not AO. Left as it is; its file is not written unless another piece in it is)
            print('ao155 %s NOT written: the factors spread only %.3f (< %.2f)' % (it['name'], spread, MIN_SPREAD))
            continue
        if f not in texts:
            texts[f] = open(os.path.join(POLY, f), encoding='utf-8').read()
        if it['format'] == 'arrays':
            # the plain array as JSON.stringify wrote it ("col":[184,42,...]): rebuilt from the parsed numbers, found once
            o_s = '"col":[' + ','.join(str(x) for x in old) + ']'
            n_s = '"col":[' + ','.join(str(x) for x in new) + ']'
        elif it['format'] == 'packed':
            o_s, n_s = '"col":"%s"' % it['oldc'], '"col":"%s"' % b64('B', new)
        else:
            o_s, n_s = '"c":"%s"' % it['oldc'], '"c":"%s"' % b64('B', new)
        texts[f] = replace_once(texts[f], o_s, n_s, it['name'])
    for f, t in texts.items():
        dst = os.path.join(OUTDIR, f[:-5] + '_ao.json')
        with open(dst, 'w', encoding='utf-8', newline='') as fh:
            fh.write(t)
        print('ao155 wrote', dst, len(t), 'chars')
    json.dump(report, open(os.path.join(OUTDIR, 'ao155_bake_report.json'), 'w'), indent=1)
    if BLEND:
        bpy.ops.wm.save_as_mainfile(filepath=BLEND)


if __name__ == '__main__':
    run()

