# CHARS-SOFT 3 (the user, 29.11: "too sharp, too triangular … feels plastic" — and "won't it make the game too heavy?"):
# the people rounded and given depth in Blender WITHOUT one more triangle in the game. The industry's way for light game
# characters: shading taken from a smooth, rounded version of the model, and the depth of its creases baked.
#
#   blender -b -P tools/blender/charlook.py -- <src dir> <out dir> [look ...]          (no look: every model in src dir)
#
# Per model (assets/poly/<look>.json, as generated: unindexed triangles, per corner pos/nrm/col/si/sw):
#   1. the model as one mesh (corners welded by place); its rounded twin: Catmull-Clark once, solid pieces keeping folds
#      sharper than 100°, thin flat pieces (an ear's disc, a brim, a button, a belt) every edge sharper than 70°, and the
#      volume kept (each coarse vertex put back where it was, the new points moved with it) — softshape.py's twin;
#   2. the model's own shading normals taken from the twin (Data Transfer, the twin's surface interpolated at each
#      corner): the surface shades as the rounded one does; the triangles, positions, colours and weights are the model's;
#   3. ambient occlusion baked (Cycles, on the twin, read at the model's vertices): how much of the sky each point sees —
#      darker under the chin, in the armpits, between the legs, inside a sleeve, under a brim. Written as a factor per
#      place (`aoP`: the model's own coordinates, as in `pos`; `aoV`: 0–255), so the game darkens a vertex found at that
#      place (characters.js) whatever its look's model steps did to the arrays (a lock swapped in, a head rebuilt: what
#      is not found stays as it was), and no colour used as a key (the brows', the hair's) is ever changed in the file.
import bpy, bmesh, json, math, os, sys

CREASE, SUB_CREASE, FLAT = 70.0, 100.0, 0.22
AO_DIST = float(os.environ.get('AO_DIST', '0.15'))      # metres: the reach of the occlusion (a person's scale)
AO_STRENGTH = float(os.environ.get('AO_STRENGTH', '0.2'))   # (gentle, the user 29.11: 0.4 was too much)   # the factor = 1 − STRENGTH × (1 − ao), never under AO_MIN
AO_MIN = 0.8
NRM_MIX = float(os.environ.get('NRM_MIX', '0.5'))   # the twin's share of the normal (1: the twin's; 0.5, gentle: halfway from the model's own)
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
SRC, OUT = argv[0], argv[1]
NAMES = argv[2:] or sorted(f[:-5] for f in os.listdir(SRC) if f.endswith('.json') and f != 'index.json')
os.makedirs(OUT, exist_ok=True)
import numpy as np


def coarse(d):
    pos = d['pos']; n = len(pos) // 3
    vid, verts, corner = {}, [], []
    for i in range(n):
        k = (pos[3 * i], pos[3 * i + 1], pos[3 * i + 2])
        if k not in vid: vid[k] = len(verts); verts.append(k)
        corner.append(vid[k])
    bm = bmesh.new(); bv = [bm.verts.new(v) for v in verts]
    tri_face = []
    for t in range(n // 3):
        a, b, c = corner[3 * t:3 * t + 3]
        if len({a, b, c}) < 3: tri_face.append(-1); continue
        try: f = bm.faces.new((bv[a], bv[b], bv[c]))
        except ValueError: tri_face.append(-1); continue
        tri_face.append(len(bm.faces) - 1)
    me = bpy.data.meshes.new('low'); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    return me, verts, corner, tri_face


def creases(me):
    comp = [-1] * len(me.polygons); vf = {}
    for p in me.polygons:
        for v in p.vertices: vf.setdefault(v, []).append(p.index)
    nc = 0
    for p0 in range(len(me.polygons)):
        if comp[p0] >= 0: continue
        st = [p0]; comp[p0] = nc
        while st:
            q = st.pop()
            for v in me.polygons[q].vertices:
                for r in vf[v]:
                    if comp[r] < 0: comp[r] = nc; st.append(r)
        nc += 1
    flat, small = [], []
    for c in range(nc):
        vs = sorted({v for p in me.polygons if comp[p.index] == c for v in p.vertices})
        P = np.array([tuple(me.vertices[v].co) for v in vs])
        if len(P) < 4: flat.append(True); small.append(True); continue
        ev = np.sort(np.linalg.eigvalsh(np.cov((P - P.mean(0)).T)))
        flat.append(math.sqrt(max(ev[0], 0) / max(ev[2], 1e-12)) < FLAT)
        small.append(math.sqrt(max(ev[2], 0)) < 0.02)   # (a small piece stuck on: a nose, a knuckle — not shaded at its root: a ring round a nose)
    lims = [math.cos(math.radians(CREASE if flat[comp[p.index]] else SUB_CREASE)) for p in me.polygons]
    cre = me.attributes.get('crease_edge') or me.attributes.new('crease_edge', 'FLOAT', 'EDGE')
    ef = {}
    for p in me.polygons:
        for ek in p.edge_keys: ef.setdefault(ek, []).append(p.index)
    eidx = {e.key: e.index for e in me.edges}
    for ek, fs in ef.items():
        if len(fs) == 2 and me.polygons[fs[0]].normal.dot(me.polygons[fs[1]].normal) < lims[fs[0]]: cre.data[eidx[ek]].value = 1.0
    vflat = [False] * len(me.vertices)
    for p in me.polygons:
        if flat[comp[p.index]] or small[comp[p.index]]:
            for v in p.vertices: vflat[v] = True
    return vflat


def twin(me):
    ob = bpy.data.objects.new('t0', me); bpy.context.scene.collection.objects.link(ob)
    s = ob.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 1; s.use_creases = True; s.boundary_smooth = 'PRESERVE_CORNERS'
    dg = bpy.context.evaluated_depsgraph_get()
    hm = bpy.data.meshes.new_from_object(ob.evaluated_get(dg), depsgraph=dg)
    bpy.data.objects.remove(ob)
    NV, NE = len(me.vertices), len(me.edges)
    dv = [me.vertices[i].co - hm.vertices[i].co for i in range(NV)]
    for i in range(NV): hm.vertices[i].co += dv[i]
    for j, e in enumerate(me.edges): hm.vertices[NV + j].co += (dv[e.vertices[0]] + dv[e.vertices[1]]) * 0.5
    for k, p in enumerate(me.polygons):
        hm.vertices[NV + NE + k].co += sum((dv[v] for v in p.vertices), dv[p.vertices[0]] * 0) / len(p.vertices)
    hm.set_sharp_from_angle(angle=math.radians(CREASE))
    for p in hm.polygons: p.use_smooth = True
    return hm


def look(d):
    me, verts, corner, tri_face = coarse(d)
    vflat = creases(me)
    hm = twin(me)
    hi = bpy.data.objects.new('hi', hm); bpy.context.scene.collection.objects.link(hi)
    lo = bpy.data.objects.new('lo', me); bpy.context.scene.collection.objects.link(lo)
    # 2. the normals from the twin
    dt = lo.modifiers.new('dt', 'DATA_TRANSFER'); dt.object = hi; dt.use_loop_data = True
    dt.data_types_loops = {'CUSTOM_NORMAL'}; dt.loop_mapping = 'POLYINTERP_NEAREST'
    dg = bpy.context.evaluated_depsgraph_get()
    el = lo.evaluated_get(dg); lm = el.to_mesh(); cn = lm.corner_normals
    nrm = list(d['nrm'])
    for t, fi in enumerate(tri_face):
        if fi < 0: continue
        p = lm.polygons[fi]
        for j, li in enumerate(range(p.loop_start, p.loop_start + 3)):
            v = cn[li].vector; k = (3 * t + j) * 3; o = d['nrm'][k:k + 3]
            m = [o[0] + (v.x - o[0]) * NRM_MIX, o[1] + (v.y - o[1]) * NRM_MIX, o[2] + (v.z - o[2]) * NRM_MIX]; l = math.sqrt(sum(c * c for c in m)) or 1.0
            nrm[k:k + 3] = [round(m[0] / l, 4), round(m[1] / l, 4), round(m[2] / l, 4)]
    el.to_mesh_clear(); lo.modifiers.remove(dt)
    # 3. ambient occlusion, baked on the twin (its vertices: the model's own places first), Cycles
    ca = hm.color_attributes.new('ao', 'BYTE_COLOR', 'POINT'); hm.color_attributes.active_color = ca
    for o in bpy.context.scene.objects: o.select_set(False)
    hi.select_set(True); bpy.context.view_layer.objects.active = hi; lo.hide_render = True
    bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    aoP, aoV = [], []
    for i, k in enumerate(verts):   # (the coarse vertices are the twin's first ones, at the same places)
        if vflat[i]: continue   # (a thin piece lying on the body — a medallion, a button, a belt — is not shaded by it: it went grey)
        a = ca.data[i].color[0]
        f = max(AO_MIN, 1.0 - AO_STRENGTH * (1.0 - a))
        if f < 0.985: aoP += list(k); aoV.append(int(round(f * 255)))
    for o in (hi, lo): bpy.data.objects.remove(o)
    bpy.data.meshes.remove(hm); bpy.data.meshes.remove(me)
    d['nrm'] = nrm; d['aoP'] = aoP; d['aoV'] = aoV
    return len(aoV), len(verts)


sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.samples = 64


def gpu_setup(scene):
    """OPTIX-2012: Cycles on the GPU (OptiX, else CUDA); the CPU when there is neither, or LBA3_CYCLES_DEVICE=CPU."""
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for kind in (() if os.environ.get('LBA3_CYCLES_DEVICE', '').upper() == 'CPU' else ('OPTIX', 'CUDA')):
        try:
            prefs.compute_device_type = kind
        except TypeError:
            continue
        (prefs.refresh_devices if hasattr(prefs, 'refresh_devices') else prefs.get_devices)()
        if any(d.type == kind for d in prefs.devices):
            for d in prefs.devices:
                d.use = d.type == kind
            scene.cycles.device = 'GPU'
            print('charlook CYCLES on %s: %s' % (kind, [d.name for d in prefs.devices if d.use]), flush=True)
            return kind
    scene.cycles.device = 'CPU'
    print('charlook CYCLES on the CPU', flush=True)
    return 'CPU'


gpu_setup(sc)
if sc.world is None: sc.world = bpy.data.worlds.new('w')
sc.world.light_settings.distance = AO_DIST
report = {}
for name in NAMES:
    d = json.load(open(os.path.join(SRC, name + '.json')))
    if not all(k in d for k in ('pos', 'nrm', 'col', 'si', 'sw', 'bones')): print('SKIP', name, flush=True); continue
    nao, nv = look(d)
    with open(os.path.join(OUT, name + '.json'), 'w') as f: json.dump(d, f, separators=(',', ':'))
    report[name] = {'vertices': nv, 'darkened': nao}
    print('LOOK', name, report[name], flush=True)
json.dump(report, open(os.path.join(OUT, 'report.json'), 'w'), indent=1)
print('DONE', len(report))
