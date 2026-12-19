# CHARS-SOFT 2 (the user, 29.11: "everything is too sharp, too triangular: make everything softer, more natural"): the
# people's models rounded in Blender, the outline included, not only the shading (softnormals.py).
#
#   blender -b -P tools/blender/softshape.py -- <src dir> <out dir> [look ...]          (no look: every model in src dir)
#   env SOFT_LEVEL (default 1): Catmull-Clark levels; SOFT_DECIMATE (default 1.0): a collapse ratio after it (0.5 halves)
#
# Per model (assets/poly/<look>.json: unindexed triangles, per corner pos/nrm/col and 4 bone weights):
#   - one mesh, its corners welded where they share a place exactly; each vertex its bone weights (as vertex groups, the
#     first corner's), each corner its colour (a face-corner colour: the parts' colour edges stay edges);
#   - every edge sharper than CREASE gets a full crease (a hem, a collar, a brim, a layered piece's lip stay crisp);
#   - Catmull-Clark subdivision (the outline rounds; creases and open borders kept), optionally decimated;
#   - triangulated; shading normals by angle + Weighted Normal (as softnormals.py);
#   - the bone weights interpolated by the subdivision, cut to the 4 largest and renormalised.
# Bones, eyes and mouths are written back as read (separate rigid meshes on the bones). Two-sided or degenerate triangles
# (that cannot join the mesh) are carried over as they were.
import bpy, bmesh, json, math, os, sys

CREASE = 70.0   # the shading normals' crease (as softnormals.py)
FLAT = float(os.environ.get('SOFT_FLAT', '0.22'))   # (a piece's smallest axis / its largest under this: thin and flat)
SUB_CREASE = float(os.environ.get('SOFT_SUB_CREASE', '100'))   # the subdivision's: only folds sharper than this stay crisp (a hem's edge, a brim ~180°); a jaw's or a collar's ~90° rounds
LEVEL = int(os.environ.get('SOFT_LEVEL', '1'))
DECIMATE = float(os.environ.get('SOFT_DECIMATE', '1.0'))
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
SRC, OUT = argv[0], argv[1]
NAMES = argv[2:] or sorted(f[:-5] for f in os.listdir(SRC) if f.endswith('.json') and f != 'index.json')
os.makedirs(OUT, exist_ok=True)


def reshape(d):
    pos, col, si, sw, nrm = d['pos'], d['col'], d['si'], d['sw'], d['nrm']
    nb = len(d['bones'])
    n = len(pos) // 3
    vid, verts, vw, corner = {}, [], [], []
    for i in range(n):
        k = (pos[3 * i], pos[3 * i + 1], pos[3 * i + 2])
        if k not in vid:
            vid[k] = len(verts); verts.append(k)
            vw.append([(si[4 * i + j], sw[4 * i + j]) for j in range(4) if sw[4 * i + j] > 0])
        corner.append(vid[k])
    bm = bmesh.new()
    bv = [bm.verts.new(v) for v in verts]
    bm.verts.ensure_lookup_table()
    ccol = bm.loops.layers.float_color.new('col')
    loose = []   # triangles carried over as they were
    for t in range(n // 3):
        a, b, c = corner[3 * t:3 * t + 3]
        if len({a, b, c}) < 3:
            loose.append(t); continue
        try:
            f = bm.faces.new((bv[a], bv[b], bv[c]))
        except ValueError:
            loose.append(t); continue
        f.smooth = True
        for j, lp in enumerate(f.loops):
            k = 3 * t + j
            lp[ccol] = (col[3 * k] / 255.0, col[3 * k + 1] / 255.0, col[3 * k + 2] / 255.0, 1.0)
    me = bpy.data.meshes.new('shape')
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new('shape', me)
    bpy.context.scene.collection.objects.link(ob)
    groups = [ob.vertex_groups.new(name=str(b)) for b in range(nb)]
    for v, ws in enumerate(vw):
        for b, w in ws: groups[b].add([v], w, 'REPLACE')
    # creases: every edge whose faces meet sharper than CREASE
    # per piece (a connected part): a thin, flat one (an ear's disc, a brim, a button, a belt: its smallest axis under
    # FLAT of its largest) keeps every edge sharper than CREASE — its rim is its shape, and rounding it domed an ear over
    # its pink inside; a solid one (a head, a body, a limb) keeps only folds sharper than SUB_CREASE: a jaw rounds
    import numpy as np
    comp = [-1] * len(me.polygons); vfaces = {}
    for p in me.polygons:
        for v in p.vertices: vfaces.setdefault(v, []).append(p.index)
    nc = 0
    for p0 in range(len(me.polygons)):
        if comp[p0] >= 0: continue
        stack = [p0]; comp[p0] = nc
        while stack:
            q = stack.pop()
            for v in me.polygons[q].vertices:
                for r in vfaces[v]:
                    if comp[r] < 0: comp[r] = nc; stack.append(r)
        nc += 1
    flat = []
    for c in range(nc):
        vs = sorted({v for p in me.polygons if comp[p.index] == c for v in p.vertices})
        P = np.array([tuple(me.vertices[v].co) for v in vs])
        if len(P) < 4: flat.append(True); continue
        ev = np.sort(np.linalg.eigvalsh(np.cov((P - P.mean(0)).T)))
        flat.append(math.sqrt(max(ev[0], 0) / max(ev[2], 1e-12)) < FLAT)
    lims = [math.cos(math.radians(CREASE if flat[comp[p.index]] else SUB_CREASE)) for p in me.polygons]
    cre = me.attributes.get('crease_edge') or me.attributes.new('crease_edge', 'FLOAT', 'EDGE')
    ef = {}
    for p in me.polygons:
        for ek in p.edge_keys: ef.setdefault(ek, []).append(p.index)
    eidx = {e.key: e.index for e in me.edges}
    for ek, fs in ef.items():
        if len(fs) == 2 and me.polygons[fs[0]].normal.dot(me.polygons[fs[1]].normal) < lims[fs[0]]: cre.data[eidx[ek]].value = 1.0
    for p in me.polygons: p.use_smooth = True
    sub = ob.modifiers.new('sub', 'SUBSURF')
    sub.levels = sub.render_levels = LEVEL; sub.use_creases = True; sub.boundary_smooth = 'PRESERVE_CORNERS'; sub.use_limit_surface = True
    dg = bpy.context.evaluated_depsgraph_get()
    em = bpy.data.meshes.new_from_object(ob.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
    # VOLUME: Catmull-Clark pulls every surface in, and a thin layered piece (a belt, a trim) more than the body under it:
    # the belt sank into the jacket. The subdivided mesh lists the coarse vertices first, then one point per edge, then
    # one per face (checked on a test mesh): each coarse vertex is put back where it was, each edge point moved by its
    # two ends' mean shift, each face point by its corners' — the layers keep their gaps at every coarse vertex, and the
    # outline between them stays the rounded one
    if LEVEL == 1:
        NV, NE = len(me.vertices), len(me.edges)
        dv = [me.vertices[i].co - em.vertices[i].co for i in range(NV)]
        for i in range(NV): em.vertices[i].co += dv[i]
        for j, e in enumerate(me.edges): em.vertices[NV + j].co += (dv[e.vertices[0]] + dv[e.vertices[1]]) * 0.5
        for k, p in enumerate(me.polygons):
            m = sum((dv[v] for v in p.vertices), dv[p.vertices[0]] * 0) / len(p.vertices)
            em.vertices[NV + NE + k].co += m
    bm2 = bmesh.new(); bm2.from_mesh(em)
    bmesh.ops.triangulate(bm2, faces=bm2.faces[:])
    bm2.to_mesh(em); bm2.free()
    if DECIMATE < 1.0:
        # (the cost: the rounded mesh collapsed back to DECIMATE of its triangles — the collapse keeps the rounded shape
        #  where it is flattest and spends the triangles on the curves; the corner colours and the bone groups go along)
        obd = bpy.data.objects.new('dec', em); bpy.context.scene.collection.objects.link(obd)
        for g in ob.vertex_groups: obd.vertex_groups.new(name=g.name)
        dm = obd.modifiers.new('dec', 'DECIMATE'); dm.decimate_type = 'COLLAPSE'; dm.ratio = DECIMATE; dm.use_collapse_triangulate = True
        dg = bpy.context.evaluated_depsgraph_get()
        emd = bpy.data.meshes.new_from_object(obd.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
        bpy.data.objects.remove(obd); bpy.data.meshes.remove(em); em = emd
    # shading normals on the new mesh: by angle, then Weighted Normal (a second object, for its modifier)
    em.set_sharp_from_angle(angle=math.radians(CREASE))
    ob2 = bpy.data.objects.new('shape2', em); bpy.context.scene.collection.objects.link(ob2)
    for g in ob.vertex_groups: ob2.vertex_groups.new(name=g.name)
    wn = ob2.modifiers.new('wn', 'WEIGHTED_NORMAL'); wn.mode = 'FACE_AREA_WITH_ANGLE'; wn.weight = 50; wn.keep_sharp = True
    dg = bpy.context.evaluated_depsgraph_get()
    e2 = ob2.evaluated_get(dg); m2 = e2.to_mesh()
    cn = m2.corner_normals
    cattr = em.attributes.get('col')
    out = {'pos': [], 'nrm': [], 'col': [], 'si': [], 'sw': []}
    # the evaluated mesh keeps em's vertices and their groups (Weighted Normal changes normals only)
    for p in m2.polygons:
        for li in range(p.loop_start, p.loop_start + p.loop_total):
            vi = m2.loops[li].vertex_index
            co = m2.vertices[vi].co
            out['pos'] += [round(co.x, 5), round(co.y, 5), round(co.z, 5)]
            nv = cn[li].vector
            out['nrm'] += [round(nv.x, 4), round(nv.y, 4), round(nv.z, 4)]
            c = cattr.data[li].color
            out['col'] += [max(0, min(255, round(c[0] * 255))), max(0, min(255, round(c[1] * 255))), max(0, min(255, round(c[2] * 255)))]
            ws = sorted(((int(g.group), g.weight) for g in em.vertices[vi].groups if g.weight > 1e-4), key=lambda e: -e[1])[:4]
            tot = sum(w for _, w in ws) or 1.0
            ws = [(b, w / tot) for b, w in ws] + [(0, 0.0)] * (4 - len(ws))
            out['si'] += [b for b, _ in ws]; out['sw'] += [round(w, 4) for _, w in ws]
    e2.to_mesh_clear()
    for t in loose:   # carried over as they were
        for k in range(3 * t, 3 * t + 3):
            out['pos'] += pos[3 * k:3 * k + 3]; out['nrm'] += nrm[3 * k:3 * k + 3]; out['col'] += col[3 * k:3 * k + 3]
            out['si'] += si[4 * k:4 * k + 4]; out['sw'] += sw[4 * k:4 * k + 4]
    for o in (ob2, ob): bpy.data.objects.remove(o)
    bpy.data.meshes.remove(em); bpy.data.meshes.remove(me)
    tris0 = n // 3
    d.update(out); d['tris'] = len(out['pos']) // 9
    return tris0, d['tris'], len(loose)


report = {}
for name in NAMES:
    d = json.load(open(os.path.join(SRC, name + '.json')))
    if not all(k in d for k in ('pos', 'nrm', 'col', 'si', 'sw', 'bones')): print('SKIP', name, flush=True); continue
    a, b, loose = reshape(d)
    with open(os.path.join(OUT, name + '.json'), 'w') as f: json.dump(d, f, separators=(',', ':'))
    report[name] = {'triangles_before': a, 'after': b, 'carried_over': loose}
    print('SHAPE', name, report[name], flush=True)
json.dump(report, open(os.path.join(OUT, 'report.json'), 'w'), indent=1)
print('DONE', len(report))
