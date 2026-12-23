# Small modelling kit over bpy. Coordinates are the game's: x right, y up, z toward the camera.
import bpy, bmesh, math, random
from mathutils import Vector, Matrix, Euler
def B(x, y, z): return Vector((x, -z, y))
MATS = {}
def mat(name, col, rough=.75, metal=0, emit=None, es=1.0, alpha=1):
    if name in MATS: return MATS[name]
    h = col.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    lin = [(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in c]
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*lin, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit:
        h = emit.lstrip('#'); e = [(int(h[i:i+2], 16) / 255) ** 2.2 for i in (0, 2, 4)]
        b.inputs['Emission Color'].default_value = (*e, 1); b.inputs['Emission Strength'].default_value = es
    MATS[name] = m; return m
class Part:
    """One object made of many shapes, each with its own material."""
    def __init__(s, name, pivot=(0, 0, 0), parent=None):
        s.name, s.pivot, s.parent = name, pivot, parent; s.bm = bmesh.new(); s.mats = []; s.obj = None
    def mi(s, m):
        if m not in s.mats: s.mats.append(m)
        return s.mats.index(m)
    def add(s, tmp, m, M=None, smooth=True):
        if M is not None: tmp.transform(M)
        me = bpy.data.meshes.new('t'); idx = s.mi(m)
        for f in tmp.faces: f.material_index = idx; f.smooth = smooth
        tmp.to_mesh(me); tmp.free(); s.bm.from_mesh(me); bpy.data.meshes.remove(me); return s
    def ball(s, m, p, r, rot=(0, 0, 0), seg=24, cut=None):
        r = r if isinstance(r, (tuple, list)) else (r, r, r); t = bmesh.new()
        bmesh.ops.create_uvsphere(t, u_segments=seg, v_segments=max(8, seg * 2 // 3), radius=1)
        if cut:                       # keep the side of a plane: (point, normal) in unit space, game axes
            bmesh.ops.bisect_plane(t, geom=t.verts[:] + t.edges[:] + t.faces[:], plane_co=B(*cut[0]), plane_no=B(*cut[1]), clear_inner=True)
        return s.add(t, m, Matrix.Translation(B(*p)) @ rotm(rot) @ Matrix.Diagonal((r[0], r[2], r[1], 1)))
    def box(s, m, p, size, bevel=.03, seg=3, rot=(0, 0, 0)):
        t = bmesh.new(); bmesh.ops.create_cube(t, size=1); t.transform(Matrix.Diagonal((size[0], size[2], size[1], 1)))
        bv = min(bevel, min(size) * .49)
        if bv > 0: bmesh.ops.bevel(t, geom=t.edges[:], offset=bv, segments=seg, profile=.5, affect='EDGES', clamp_overlap=True)
        return s.add(t, m, Matrix.Translation(B(*p)) @ rotm(rot), smooth=False)
    def lathe(s, m, p, prof, seg=28, sc=(1, 1), rot=(0, 0, 0)):
        t = bmesh.new(); rings = []
        for (r, y) in prof:
            if r < 1e-5: rings.append([t.verts.new((0, 0, y))]); continue
            rings.append([t.verts.new((math.cos(i / seg * math.tau) * r * sc[0], math.sin(i / seg * math.tau) * r * sc[1], y)) for i in range(seg)])
        for a, b in zip(rings, rings[1:]):
            for i in range(seg):
                j = (i + 1) % seg
                if len(a) == 1 and len(b) == 1: continue
                if len(a) == 1: t.faces.new((a[0], b[j], b[i])) if False else t.faces.new((a[0], b[i], b[j]))
                elif len(b) == 1: t.faces.new((a[i], a[j], b[0]))
                else: t.faces.new((a[i], a[j], b[j], b[i]))
        for R, up in ((rings[0], False), (rings[-1], True)):
            if len(R) > 1: t.faces.new(R if up else R[::-1])
        bmesh.ops.recalc_face_normals(t, faces=t.faces[:])
        return s.add(t, m, Matrix.Translation(B(*p)) @ rotm(rot))
    def cyl(s, m, p, r, h, r2=None, seg=20, bev=.02, rot=(0, 0, 0)):
        r2 = r if r2 is None else r2; bev = min(bev, h * .45, r * .9)
        return s.lathe(m, p, [(max(r - bev, 0), 0), (r - bev * .3, bev * .3), (r, bev), (r2, h - bev), (r2 - bev * .3 if r2 > bev else r2, h - bev * .3), (max(r2 - bev, 0), h)], seg, rot=rot)
    def tube(s, m, pts, r, seg=10, closed=False, taper=None):
        t = bmesh.new(); P = [B(*q) for q in pts]; n = len(P); rings = []; up = Vector((0, 0, 1))
        for i, q in enumerate(P):
            a = P[(i - 1) % n] if (closed or i) else P[0]; b = P[(i + 1) % n] if (closed or i < n - 1) else P[-1]
            d = (b - a).normalized()
            if i == 0: u = d.cross(Vector((0, 0, 1)) if abs(d.z) < .9 else Vector((0, 1, 0)))
            u = u - d * u.dot(d); u.normalize(); v = u.cross(d); rr = r * (taper[i] if taper else 1)
            rings.append([t.verts.new(q + (u * math.cos(k / seg * math.tau) + v * math.sin(k / seg * math.tau)) * rr) for k in range(seg)])
        for i in range(n if closed else n - 1):
            a, b = rings[i], rings[(i + 1) % n]
            for k in range(seg): t.faces.new((a[k], a[(k + 1) % seg], b[(k + 1) % seg], b[k]))
        if not closed: t.faces.new(rings[0][::-1]); t.faces.new(rings[-1])
        bmesh.ops.recalc_face_normals(t, faces=t.faces[:]); return s.add(t, m)
    def cap(s, m, a, b, r, r2=None, seg=18):       # a capsule from a to b
        r2 = r if r2 is None else r2; A, C = Vector(a), Vector(b); d = (C - A); L = d.length; pr = []
        for i in range(6): q = -math.pi / 2 + i / 5 * math.pi / 2; pr.append((math.cos(q) * r, math.sin(q) * r))
        for i in range(6): q = i / 5 * math.pi / 2; pr.append((math.cos(q) * r2, L + math.sin(q) * r2))
        t = bmesh.new(); rings = []
        for (rr, y) in pr:
            rings.append([t.verts.new((math.cos(i / seg * math.tau) * max(rr, .0005), math.sin(i / seg * math.tau) * max(rr, .0005), y)) for i in range(seg)])
        for p, q in zip(rings, rings[1:]):
            for i in range(seg): t.faces.new((p[i], p[(i + 1) % seg], q[(i + 1) % seg], q[i]))
        dB = B(*d).normalized(); M = Matrix.Translation(B(*a)) @ Vector((0, 0, 1)).rotation_difference(dB).to_matrix().to_4x4()
        return s.add(t, m, M)
    def patch(s, m, c, R, au, av, w, h, corner=.5, off=.01, th=.02, nu=20, nv=12):
        """A rounded panel lying on an ellipsoid c,R. au,av centre angles (deg), w,h angular size (deg)."""
        t = bmesh.new(); top = []; bot = []
        def pt(u, v, k):
            a = math.radians(au + u * w / 2); b = math.radians(av + v * h / 2)
            return B(c[0] + (R[0] + k) * math.sin(a) * math.cos(b), c[1] + (R[1] + k) * math.sin(b), c[2] + (R[2] + k) * math.cos(a) * math.cos(b))
        rings = 7; N = 40; prev = None; pb = None
        def se(i, k):                 # superellipse outline
            q = i / N * math.tau; e = corner; cu, sv = math.cos(q), math.sin(q)
            return (math.copysign(abs(cu) ** e, cu) * k, math.copysign(abs(sv) ** e, sv) * k)
        cen = t.verts.new(pt(0, 0, off + th)); layers = []
        for j in range(1, rings + 1):
            k = j / rings; lift = off + th * (1 - max(0, (k - .8) / .2) ** 2 * .55)
            layers.append([t.verts.new(pt(*se(i, k), lift)) for i in range(N)])
        layers.append([t.verts.new(pt(*se(i, 1.0), -.02)) for i in range(N)])
        for i in range(N): t.faces.new((cen, layers[0][i], layers[0][(i + 1) % N]))
        for a, b in zip(layers, layers[1:]):
            for i in range(N): t.faces.new((a[i], b[i], b[(i + 1) % N], a[(i + 1) % N]))
        bmesh.ops.recalc_face_normals(t, faces=t.faces[:]); return s.add(t, m)
    def torus(s, m, p, R, r, rot=(0, 0, 0), sc=(1, 1), seg=36, rs=10, arc=None, flat=False):
        n = seg; pts = []; rot = (90 + rot[0], rot[1], rot[2]) if flat else rot
        M = rotm(rot)
        for i in range(n if arc is None else n + 1):
            a = i / n * (math.tau if arc is None else math.radians(arc[1] - arc[0])) + (0 if arc is None else math.radians(arc[0]))
            v = M @ Vector((math.cos(a) * R * sc[0], 0, math.sin(a) * R * sc[1])); pts.append((p[0] + v.x, p[1] + v.z, p[2] - v.y))
        return s.tube(m, pts, r, rs, closed=arc is None)
    def done(s, col, angle=40):
        me = bpy.data.meshes.new(s.name); piv = B(*s.pivot); s.bm.transform(Matrix.Translation(-piv)); s.bm.to_mesh(me); s.bm.free()
        for m in s.mats: me.materials.append(m)
        o = bpy.data.objects.new(s.name, me); col.objects.link(o)
        base = s.parent.pivot if s.parent else (0, 0, 0)
        if s.parent: o.parent = s.parent.obj
        o.location = piv - B(*base); s.obj = o
        for p in me.polygons: p.use_smooth = True
        me.set_sharp_from_angle(angle=math.radians(angle))
        return o
def rotm(r): # degrees about game x, y, z
    return (Euler((math.radians(r[0]), 0, 0)).to_matrix() @ Euler((0, 0, math.radians(r[1]))).to_matrix() @ Euler((0, -math.radians(r[2]), 0)).to_matrix()).to_4x4()
def coll(name):
    c = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(c); return c
def bake_ao(objs, dist=.6, samples=64, floor=True, strength=1.0):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = samples
    if not sc.world: sc.world = bpy.data.worlds.new('w')
    sc.world.light_settings.distance = dist; sc.render.bake.target = 'VERTEX_COLORS'
    keep = set(o.name for o in objs)
    for o in bpy.data.objects: o.hide_render = o.name not in keep and not (o.name == 'AOFLOOR' and floor)
    for o in objs:
        me = o.data
        if 'Col' not in me.color_attributes: me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        me.color_attributes.active_color = me.color_attributes['Col']; me.color_attributes.render_color_index = 0
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.bake(type='AO')
    for o in objs:
        for d in o.data.color_attributes['Col'].data:
            v = d.color[0]; v = 1 - (1 - min(1, v * 1.08)) * strength; d.color = (v, v, v, 1)
def export(cols, path):
    bpy.ops.object.select_all(action='DESELECT')
    for c in cols:
        for o in c.objects: o.hide_render = False; o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, use_selection=True, export_apply=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_texcoords=False, export_animations=False, export_skins=True, export_yup=True)

def curve(pts, n=16):            # a smooth line through a few points
    P = [Vector(p) for p in pts]; P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]; out = []; S = len(P) - 3
    for i in range(n + 1):
        u = i / n * S; k = min(int(u), S - 1); u -= k; a, b, c, d = P[k:k + 4]
        out.append(tuple(.5 * ((2 * b) + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3)))
    return out
def _obj(bm, name):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
def _bake(o):
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); return me
def fuse(part, m, build, voxel=.016, smooth=5, tris=3000, cut=None, disp=None, resmooth=3, zones=None, planes=()):
    """Sculpt: melt many shapes into one skin, optionally carve it, add folds, and bring it down to a budget."""
    q = Part('q'); build(q); o = _obj(q.bm, 'f')
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; sm = o.modifiers.new('s', 'SMOOTH'); sm.iterations = smooth; sm.factor = .5
    me = _bake(o)
    if cut:
        c = Part('c'); cut(c); co = _obj(c.bm, 'c'); o = bpy.data.objects.new('g', me); bpy.context.scene.collection.objects.link(o)
        b = o.modifiers.new('b', 'BOOLEAN'); b.operation = 'DIFFERENCE'; b.object = co; b.solver = 'EXACT'; b.use_self = True
        r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; sm = o.modifiers.new('s', 'SMOOTH'); sm.iterations = resmooth; sm.factor = .5
        me = _bake(o); bpy.data.objects.remove(co)
    if disp:
        me.update(); ns = [v.normal.copy() for v in me.vertices]
        for v, n in zip(me.vertices, ns): v.co += n * disp(v.co.x, v.co.z, -v.co.y)
    o = bpy.data.objects.new('d', me); bpy.context.scene.collection.objects.link(o); me.calc_loop_triangles(); n = len(me.loop_triangles)
    if n > tris: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = tris / n
    me = _bake(o); t = bmesh.new(); t.from_mesh(me); bpy.data.meshes.remove(me)
    if zones:                    # paint regions of the same skin in other materials
        for co, no in planes: bmesh.ops.bisect_plane(t, geom=t.verts[:] + t.edges[:] + t.faces[:], plane_co=B(*co), plane_no=B(*no))
        ids = [part.mi(m)] + [part.mi(z[0]) for z in zones]
        for f in t.faces:
            c = f.calc_center_median(); f.material_index = ids[0]; f.smooth = True
            for z, i in zip(zones, ids[1:]):
                if z[1](c.x, c.z, -c.y): f.material_index = i
        bmesh.ops.split_edges(t, edges=[e for e in t.edges if len(e.link_faces) == 2 and e.link_faces[0].material_index != e.link_faces[1].material_index])
        me = bpy.data.meshes.new('t'); t.to_mesh(me); t.free(); part.bm.from_mesh(me); return part
    return part.add(t, m)
class Rig:
    def __init__(s, name, col, bones):     # bones: name -> (head, tail, parent)
        s.name, s.col, s.b = name, col, bones; a = bpy.data.armatures.new(name); s.o = bpy.data.objects.new(name, a); col.objects.link(s.o)
        bpy.context.view_layer.objects.active = s.o; bpy.ops.object.mode_set(mode='EDIT')
        for n, (h, t, p) in bones.items():
            e = a.edit_bones.new(name + '_' + n); e.head = B(*h); e.tail = B(h[0], h[1] + .1, h[2])   # every bone upright: rotations read the same way everywhere
            if p: e.parent = a.edit_bones[name + '_' + p]
        bpy.ops.object.mode_set(mode='OBJECT')
    def bind(s, part, names, sharp=5):
        """Weights from distance to each bone's line, so elbows and knees bend softly."""
        o = part.done(s.col, 60); me = o.data; seg = [(n, B(*s.b[n][0]), B(*s.b[n][1])) for n in names]; g = {n: o.vertex_groups.new(name=s.name + '_' + n) for n in names}
        for v in me.vertices:
            w = []
            for n, a, b in seg:
                d = b - a; k = max(0, min(1, (v.co - a).dot(d) / max(d.length_squared, 1e-9))); w.append((n, 1 / max(.004, (v.co - a - d * k).length) ** sharp))
            w.sort(key=lambda q: -q[1]); w = w[:4]; tot = sum(q[1] for q in w)
            for n, q in w:
                if q / tot > .02: g[n].add([v.index], q / tot, 'REPLACE')
        o.parent = s.o; md = o.modifiers.new('a', 'ARMATURE'); md.object = s.o; return o

KEEP = {'look', 'skin', 'hair', 'pants', 'fur', 'paint', 'shoe', 'shirt', 'apron', 'leaf', 'glassy', 'visor'}
def fold(objs):
    """Few draw calls: colours move into the vertices, only the kind of surface stays a material."""
    for o in objs:
        me = o.data; kinds = []; cols = []; new = []
        for m in me.materials:
            b = m.node_tree.nodes['Principled BSDF'].inputs; c = tuple(b['Base Color'].default_value)[:3]; r = b['Roughness'].default_value; e = b['Emission Strength'].default_value if sum(b['Emission Color'].default_value[:3]) < 2.99 else 0
            if m.name in KEEP: k = m.name; c = (1, 1, 1)
            elif e: k = 'glow'
            elif b['Metallic'].default_value > .5: k = 'metal'
            else: k = 'matte' if r >= .7 else 'satin' if r > .4 else 'gloss'
            if k not in kinds: kinds.append(k)
            cols.append(c); new.append(kinds.index(k))
        vm = {}
        for p in me.polygons:
            for v in p.vertices: vm.setdefault(v, p.material_index)
        d = me.color_attributes['Col'].data
        for v, i in vm.items(): a = d[v].color[0]; c = cols[i]; d[v].color = (c[0] * a, c[1] * a, c[2] * a, 1)
        idx = [new[p.material_index] for p in me.polygons]; me.materials.clear()
        for k in kinds:
            m = bpy.data.materials.get('K_' + k) or bpy.data.materials.new('K_' + k); me.materials.append(m)
        for p, i in zip(me.polygons, idx): p.material_index = i
def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); objs[0].name = name; return objs[0]
def dense(bm, L=.45):
    """Cut long edges so baked shade has somewhere to live."""
    g = {}
    for e in bm.edges:
        n = int(e.calc_length() / L)
        if n: g.setdefault(min(n, 40), []).append(e)
    for n, es in sorted(g.items(), reverse=True): bmesh.ops.subdivide_edges(bm, edges=[e for e in es if e.is_valid], cuts=n, use_grid_fill=True)

def _ink(): return mat('ink', '#171b24', .32), mat('eyew', '#fdfdfa', .22)
def eyes(C, par, c, R, au, av, w, h, lid=None):
    """Two eyes with their own pivots (blinking) and brows (mood)."""
    ink, eyew = _ink(); sin, cos = math.sin, math.cos
    for s in (-1, 1):
        n = 'L' if s < 0 else 'R'; a = math.radians(au * s); bv = math.radians(av); p = (c[0] + R[0] * sin(a) * cos(bv), c[1] + R[1] * sin(bv), c[2] + R[2] * cos(a) * cos(bv))
        e = Part(C.name + '_eye' + n, p, par); e.ball(eyew, p, (w, h, w * .5), rot=(0, au * s * .6, 0), seg=26); q = (p[0] - s * w * .1, p[1] - h * .04, p[2] + w * .24)
        e.ball(ink, q, (w * .6, h * .62, w * .3), seg=20); e.ball(eyew, (q[0] - w * .2, q[1] + h * .24, q[2] + w * .245), (w * .17, h * .17, w * .07), seg=10); e.ball(eyew, (q[0] + w * .18, q[1] - h * .24, q[2] + w * .25), (w * .08, h * .08, w * .04), seg=8)
        if lid: e.ball(lid, (p[0], p[1] + h * .12, p[2] + w * .02), (w * 1.07, h * .98, w * .62), seg=24, cut=((0, .18, 0), (0, -1, 0)))
        e.done(C); b = Part(C.name + '_brow' + n, (p[0], p[1] + h * 1.32, p[2]), par); b.tube(ink, curve([(p[0] - w * .95, p[1] + h * 1.24, p[2] + w * .3), (p[0], p[1] + h * 1.4, p[2] + w * .42), (p[0] + w * .95, p[1] + h * 1.24, p[2] + w * .3)], 8), w * .19, 8, taper=[.5, .8, 1, 1.05, 1.05, 1.05, 1, .8, .5]); b.done(C)
def smile(p, y, z, w, r=.015, up=1): p.tube(_ink()[0], curve([(-w, y + w * .3 * up, z - .012), (-w * .5, y, z), (w * .5, y, z), (w, y + w * .3 * up, z - .012)], 12), r, 8, taper=[.45, .75, .95, 1, 1, 1, 1, 1, 1, 1, .95, .75, .45])
