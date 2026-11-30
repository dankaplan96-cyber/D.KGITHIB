# CHARS-SOFT (the user, 29.11: "a round of improvements on the characters: less plastic, fewer sharp lines"): the people's
# shading normals smoothed in Blender, baked into their models (assets/poly/<look>.json), so the play camera shows them
# round too, not only the close-ups (CHARS-168's lodGeometry did it at runtime, in close-ups only).
#
#   blender -b -P tools/blender/softnormals.py -- <src dir> <out dir> [look ...]      (no look: every model in src dir)
#   (or through the bridge: {"op": "script", "script": "tools/blender/softnormals.py", "args": [...]})
#
# Per model: the triangles as one mesh, its corners welded where they share a place exactly (the models' corners of one
# vertex carry identical coordinates), every edge sharper than CREASE marked sharp (a hem, a collar's fold, a brim, the
# lips of a layered piece stay creases), then Blender's Weighted Normal (face area and corner angle, keeping the sharp
# edges): broad faces keep their direction, the small bevel-like faces between them turn round. Only `nrm` changes:
# positions, colours, weights, bones, eyes and mouths are written back exactly as read. A triangle that cannot join the
# mesh (a degenerate one, or one lying on another's three corners: a two-sided piece) keeps its corners' own normals.
# Twinsen's and Zoé's hair is not in these files as drawn (the game builds their locks at runtime: characters.js
# swapHair), and nothing here moves a vertex: no head is reshaped.
import bpy, bmesh, json, math, os, sys

CREASE = 70.0   # degrees (CHARS-168 smoothed at 55: a lip or a chin meeting in a V at the face's middle stayed a crease, a seam down the lips once the shade was lifted; hems, collars and brims are ~90)
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
SRC, OUT = argv[0], argv[1]
NAMES = argv[2:] or sorted(f[:-5] for f in os.listdir(SRC) if f.endswith('.json') and f != 'index.json')
os.makedirs(OUT, exist_ok=True)


def soften(d):
    pos, nrm = d['pos'], d['nrm']
    n = len(pos) // 3
    vid, verts, corner = {}, [], []
    for i in range(n):
        k = (pos[3 * i], pos[3 * i + 1], pos[3 * i + 2])
        if k not in vid:
            vid[k] = len(verts); verts.append(k)
        corner.append(vid[k])
    bm = bmesh.new()
    bv = [bm.verts.new(v) for v in verts]
    bm.verts.ensure_lookup_table()
    tri_face = []   # per triangle: its face index, or -1
    for t in range(n // 3):
        a, b, c = corner[3 * t:3 * t + 3]
        if len({a, b, c}) < 3: tri_face.append(-1); continue
        try:
            f = bm.faces.new((bv[a], bv[b], bv[c]))
        except ValueError:   # (a face on those three corners already: a two-sided piece; it keeps its normals)
            tri_face.append(-1); continue
        f.smooth = True
        tri_face.append(len(bm.faces) - 1)
    me = bpy.data.meshes.new('soft')
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    me.set_sharp_from_angle(angle=math.radians(CREASE))
    ob = bpy.data.objects.new('soft', me)
    bpy.context.scene.collection.objects.link(ob)
    wn = ob.modifiers.new('wn', 'WEIGHTED_NORMAL')
    wn.mode = 'FACE_AREA_WITH_ANGLE'; wn.weight = 50; wn.keep_sharp = True
    dg = bpy.context.evaluated_depsgraph_get()
    ev = ob.evaluated_get(dg)
    em = ev.to_mesh()
    cn = em.corner_normals
    out = list(nrm)
    changed = kept = 0
    for t, fi in enumerate(tri_face):
        if fi < 0: kept += 1; continue
        poly = em.polygons[fi]
        # the face's loops run in the order its corners were given: a, b, c of triangle t
        for j, li in enumerate(range(poly.loop_start, poly.loop_start + 3)):
            v = cn[li].vector
            out[(3 * t + j) * 3:(3 * t + j) * 3 + 3] = [round(v.x, 4), round(v.y, 4), round(v.z, 4)]
        changed += 1
    ev.to_mesh_clear()
    bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    d['nrm'] = out
    return changed, kept


report = {}
for name in NAMES:
    src = os.path.join(SRC, name + '.json')
    d = json.load(open(src))
    if not all(k in d for k in ('pos', 'nrm', 'col')): print('SKIP', name, '(not a poly model)', flush=True); continue
    before = list(d['nrm'])
    changed, kept = soften(d)
    turned = sum(1 for i in range(0, len(before), 3) if before[i] * d['nrm'][i] + before[i + 1] * d['nrm'][i + 1] + before[i + 2] * d['nrm'][i + 2] < math.cos(math.radians(8)))
    with open(os.path.join(OUT, name + '.json'), 'w') as f: json.dump(d, f, separators=(',', ':'))
    report[name] = {'triangles': len(d['pos']) // 9, 'smoothed': changed, 'kept': kept, 'corners_turned_over_8deg': turned}
    print('SOFT', name, report[name], flush=True)
json.dump(report, open(os.path.join(OUT, 'report.json'), 'w'), indent=1)
print('DONE', len(report))
