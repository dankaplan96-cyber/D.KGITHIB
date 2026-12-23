"""meshkit: real mesh modelling in Blender (bmesh) for LBA3, with checks, previews and an export the game reads.

As a library (a model script imports it):
    from meshkit import *
    reset(); m = Mesh('wood'); m.box(...); m.bevel(0.02); m.done('body', '#8a5a34')
    box_collider(...); spot(...); finish('chest', out='chest.json', blend='chest.blend', png='chest.png', budget=600)
As a tool on a .blend somebody modelled by hand:
    python meshkit.py check|preview|export FILE.blend [--name chest] [--out FILE] [--budget 600]
Runs in Blender (blender -b --factory-startup --python-exit-code 1 -P model.py -- ...) or on `pip install bpy==5.3.1` (5.2.3 works too).

Frame: Blender's own (metres, +z up, the front at -y). The game's is (x, z, -y): +y up, the front at +z.
Kinds: wood, stone, metal, cloth, glass = the game's five shared kit materials (src/game/kitpack.js). One kind = one draw call.
"""
import bpy  # (bpy first: with the pip module, bmesh and mathutils do not import before it)
import bmesh
import base64
import json
import math
import os
import struct
import sys
from collections import defaultdict
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

KINDS = ('wood', 'stone', 'metal', 'cloth', 'glass')
SMOOTH = {'wood': 35, 'stone': 35, 'metal': 40, 'cloth': 60, 'glass': 40}   # degrees: edges sharper than this stay hard


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def shade(h, k):
    return '#' + ''.join('%02x' % max(0, min(255, round(c * 255 * k))) for c in rgb(h))


def material(kind):
    if kind not in KINDS:
        raise ValueError('kind %r is none of %s' % (kind, KINDS))
    m = bpy.data.materials.get(kind)
    if not m:
        m = bpy.data.materials.new(kind)
        nt = m.node_tree
        b = nt.nodes['Principled BSDF']
        b.inputs['Roughness'].default_value = {'metal': 0.5, 'glass': 0.3}.get(kind, 0.85)
        a = nt.nodes.new('ShaderNodeVertexColor')
        a.layer_name = 'Col'
        nt.links.new(a.outputs['Color'], b.inputs['Base Color'])
    return m


class Mesh:
    """One bmesh being modelled. Every maker returns its new faces, so that only they are bevelled, inset or painted."""

    def __init__(self, kind):
        self.kind, self.bm = kind, bmesh.new()
        self.col = self.bm.loops.layers.float_color.new('paint')

    # ---- makers
    def _made(self, before):
        return [f for f in self.bm.faces if f not in before]

    def box(self, size, at=(0, 0, 0), rot=(0, 0, 0), taper=1.0):
        """size (x, y, z), at: the middle of its FOOT. taper: the top's size against the foot's."""
        before = set(self.bm.faces)
        r = bmesh.ops.create_cube(self.bm, size=1.0)
        for v in r['verts']:
            k = taper if v.co.z > 0 else 1.0
            v.co = Vector((v.co.x * size[0] * k, v.co.y * size[1] * k, (v.co.z + 0.5) * size[2]))
        self._place(r['verts'], at, rot)
        return self._made(before)

    def lathe(self, profile, n=10, at=(0, 0, 0), rot=(0, 0, 0), caps=True):
        """profile [(radius, height), ...] from the bottom up, turned round z (jars, columns, lamps, wheels)."""
        before = set(self.bm.faces)
        rings = [[self.bm.verts.new((r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z)) for i in range(n)] for r, z in profile]
        self._skin(rings, True, caps)
        self._place([v for g in rings for v in g], at, rot)
        return self._made(before)

    def loft(self, rings, caps=True, closed=True):
        """rings: lists of points of ONE length, each a cross-section, in order (bodies, hulls, trunks, roofs)."""
        before = set(self.bm.faces)
        self._skin([[self.bm.verts.new(p) for p in g] for g in rings], closed, caps)
        return self._made(before)

    def sweep(self, path, r, n=6, caps=True):
        """a tube along a path; r a number or a function of 0..1 (ropes, pipes, handles, branches)."""
        P = [Vector(p) for p in path]
        up = Vector((0, 0, 1)) if abs((P[1] - P[0]).normalized().z) < 0.9 else Vector((1, 0, 0))
        rings = []
        for k, p in enumerate(P):
            t = (P[min(k + 1, len(P) - 1)] - P[max(k - 1, 0)]).normalized()
            a = t.cross(up).normalized()
            up = a.cross(t).normalized()   # (carried along the path, so the tube does not twist)
            rr = r(k / (len(P) - 1)) if callable(r) else r
            rings.append([p + (a * math.cos(2 * math.pi * i / n) + up * math.sin(2 * math.pi * i / n)) * rr for i in range(n)])
        return self.loft(rings, caps)

    def _skin(self, rings, closed, caps):
        n = len(rings[0])
        if any(len(g) != n for g in rings):
            raise ValueError('every ring needs the same number of points: %s' % [len(g) for g in rings])
        for a, b in zip(rings, rings[1:]):
            for i in range(n if closed else n - 1):
                self.bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
        if caps and closed:
            self.bm.faces.new(list(reversed(rings[0])))
            self.bm.faces.new(rings[-1])

    def _place(self, verts, at, rot):
        M = Matrix.Translation(Vector(at)) @ Matrix.Rotation(rot[2], 4, 'Z') @ Matrix.Rotation(rot[1], 4, 'Y') @ Matrix.Rotation(rot[0], 4, 'X')
        bmesh.ops.transform(self.bm, matrix=M, verts=list(dict.fromkeys(verts)))

    # ---- edits
    def inset(self, faces, width, depth=0.0):
        """a panel in a face: depth < 0 sinks it (door panels, windows), > 0 raises it. Returns the inner faces."""
        bmesh.ops.inset_individual(self.bm, faces=list(faces), thickness=width, depth=depth)
        return list(faces)

    def extrude(self, faces, by):
        before = set(self.bm.faces)
        r = bmesh.ops.extrude_face_region(self.bm, geom=list(faces))
        bmesh.ops.translate(self.bm, vec=Vector(by), verts=[g for g in r['geom'] if isinstance(g, bmesh.types.BMVert)])
        bmesh.ops.delete(self.bm, geom=[f for f in faces if f.is_valid], context='FACES_ONLY')
        return self._made(before)

    def bevel(self, width=0.015, segments=1, faces=None, angle=30):
        """the hard edges (of faces, or all): a thin bevel catches the light and takes the toy-block look away."""
        fs = set(faces) if faces else None
        es = [e for e in self.bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(angle) and (fs is None or all(f in fs for f in e.link_faces))]
        before = set(self.bm.faces)
        bmesh.ops.bevel(self.bm, geom=es, offset=width, offset_type='OFFSET', segments=segments, profile=0.7, affect='EDGES', clamp_overlap=True)
        return self._made(before)

    def subdivide(self, faces, cuts=1):
        es = {e for f in faces for e in f.edges}
        bmesh.ops.subdivide_edges(self.bm, edges=list(es), cuts=cuts, use_grid_fill=True)

    def jitter(self, amount, seed=1, faces=None):
        """hand-made unevenness: every point moved a little, points in one place together."""
        import random
        vs = {v for f in (faces or self.bm.faces) for v in f.verts}
        for v in vs:
            r = random.Random('%d %.3f %.3f %.3f' % (seed, *v.co))
            v.co += Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-1, 1))) * amount

    def paint(self, faces, hexcol):
        c = (*rgb(hexcol), 1.0)
        for f in faces:
            for lo in f.loops:
                lo[self.col] = c

    def select(self, test):
        """the faces whose middle and normal pass test(c, n), as m.select(lambda c, n: n.z > 0.9)"""
        self.bm.normal_update()
        return [f for f in self.bm.faces if test(f.calc_center_median(), f.normal)]

    # ---- to an object
    def done(self, name, color='#b0a090', mirror=None, weld=1e-4):
        """close the model into an object: weld, faces outward, hard edges marked, unpainted faces get `color`.
        mirror 'X' or 'Y': model one half, this makes the other (points within 1 mm of the plane are joined)."""
        bm = self.bm
        base = (*rgb(color), 1.0)
        for f in bm.faces:
            for lo in f.loops:
                if lo[self.col][3] == 0 or tuple(lo[self.col]) == (1.0, 1.0, 1.0, 1.0):
                    lo[self.col] = base
        if mirror:
            bmesh.ops.mirror(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], axis=mirror, merge_dist=0.001)
        if weld:
            bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=weld)
        bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=1e-5)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        for f in bm.faces:
            f.smooth = True
        for e in bm.edges:
            e.smooth = len(e.link_faces) == 2 and e.calc_face_angle(0) <= math.radians(SMOOTH[self.kind])
        me = bpy.data.meshes.new(name)
        cols = [tuple(lo[self.col]) for f in bm.faces for lo in f.loops]
        bm.loops.layers.float_color.remove(self.col)
        bm.to_mesh(me)
        bm.free()
        ca = me.color_attributes.new('Col', 'BYTE_COLOR', 'CORNER')
        for k, c in enumerate(cols):
            ca.data[k].color_srgb = c
        me.materials.append(material(self.kind))
        ob = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(ob)
        return ob


def subtract(ob, cutter, solver='EXACT'):
    """cut one object out of another (a doorway, a barrel's mouth); both closed. The cutter is removed."""
    m = ob.modifiers.new('cut', 'BOOLEAN')
    m.operation, m.object, m.solver = 'DIFFERENCE', cutter, solver
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg), depsgraph=dg)
    ob.modifiers.clear()
    ob.data = me
    bpy.data.objects.remove(cutter, do_unlink=True)
    return ob


# ---------------------------------------------------------------- what the game needs beside the mesh
def box_collider(size, at=(0, 0, 0), turn=0.0):
    """a box he cannot walk through: size (x, y, z), at the middle of its foot"""
    e = bpy.data.objects.new('col', None)
    e.empty_display_type, e.empty_display_size = 'CUBE', 0.5
    e.location, e.scale, e.rotation_euler = (at[0], at[1], at[2] + size[2] / 2), size, (0, 0, turn)
    bpy.context.scene.collection.objects.link(e)


def spot(name, at):
    """a named point the game's code asks for (a lamp's flame, a hinge, where he stands to use it)"""
    e = bpy.data.objects.new('spot.' + name, None)
    e.location = at
    bpy.context.scene.collection.objects.link(e)


def g(v):
    return (v[0], v[2], -v[1])


def gather():
    """every mesh object with its modifiers and transforms applied: [(object name, kind, mesh)] in Blender's frame"""
    bpy.context.view_layer.update()
    dg, out = bpy.context.evaluated_depsgraph_get(), []
    for ob in bpy.context.scene.objects:
        if ob.type != 'MESH' or ob.hide_render or ob.name.startswith('_'):
            continue
        me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
        me.transform(ob.matrix_world)
        if ob.matrix_world.determinant() < 0:
            me.flip_normals()
        me.calc_loop_triangles()
        kinds = [(m.name.split('.')[0] if m else '?') for m in me.materials] or ['?']
        out.append((ob.name, kinds, me))
    return out


def check(budget=600, floor=True):
    """(errors, warnings, numbers). An error is a fault the player sees; the export refuses it."""
    err, warn = [], []
    lo, hi, tris, kinds, twins = Vector((1e9,) * 3), Vector((-1e9,) * 3), 0, set(), defaultdict(list)
    for name, ks, me in gather():
        for k in ks:
            if k not in KINDS:
                err.append('%s: material %r is none of %s' % (name, k, '/'.join(KINDS)))
        kinds.update(ks)
        tris += len(me.loop_triangles)
        for v in me.vertices:
            for a in range(3):
                lo[a], hi[a] = min(lo[a], v.co[a]), max(hi[a], v.co[a])
        for t in me.loop_triangles:
            if t.area < 1e-8:
                err.append('%s: a face with no area (a stray point or a collapsed edge)' % name)
                break
        for p in me.polygons:
            twins[tuple(sorted(tuple(round(c, 4) for c in me.vertices[i].co) for i in p.vertices))].append(name)
        bm = bmesh.new()
        bm.from_mesh(me)
        loose = sum(1 for v in bm.verts if not v.link_faces)
        if loose:
            err.append('%s: %d loose points' % (name, loose))
        many = sum(1 for e in bm.edges if len(e.link_faces) > 2)
        if many:
            warn.append('%s: %d edges with three faces or more' % (name, many))
        left, op = set(bm.faces), 0
        while left:   # (each piece of the mesh by itself: open, or closed and facing out)
            isle, q = set(), [left.pop()]
            while q:
                f = q.pop()
                isle.add(f)
                for e in f.edges:
                    for h in e.link_faces:
                        if h in left:
                            left.discard(h)
                            q.append(h)
            if any(len(e.link_faces) == 1 for f in isle for e in f.edges):
                op += 1
                continue
            vol = 0.0
            for f in isle:
                vs = [v.co for v in f.verts]
                for i in range(1, len(vs) - 1):
                    vol += vs[0].dot(vs[i].cross(vs[i + 1])) / 6
            if vol < -1e-9:
                err.append('%s: a part is inside out (its faces look inward)' % name)
        if op:
            warn.append('%s: %d open parts: seen from behind they vanish. Fine only where no one looks' % (name, op))
        bm.free()
    if not tris:
        return ['no mesh to export'], warn, {}
    dup = [v for v in twins.values() if len(v) > 1]
    if dup:
        err.append('%d faces lie exactly on another one: they flicker (%s)' % (len(dup), ', '.join(sorted({n for v in dup for n in v})[:4])))
    size = hi - lo
    if floor and abs(lo.z) > 0.02:
        warn.append('its foot is at %.2f m, not on the floor' % lo.z)
    if floor and max(abs(lo.x + hi.x), abs(lo.y + hi.y)) > 0.3 * max(size.x, size.y):
        warn.append('it stands off its origin (middle at %.2f, %.2f)' % ((lo.x + hi.x) / 2, (lo.y + hi.y) / 2))
    if max(size) > 40 or max(size) < 0.03:
        warn.append('its size is %.2f x %.2f x %.2f m: metres?' % tuple(size))
    if tris > budget:
        warn.append('%d triangles, budget %d' % (tris, budget))
    if not any(o.name.startswith('col') and o.type == 'EMPTY' for o in bpy.context.scene.objects):
        warn.append('no collider: he walks through it')
    return err, warn, {'triangles': tris, 'draw calls': len(kinds), 'size (w, d, h)': [round(v, 2) for v in size]}


def report(budget=600, floor=True):
    err, warn, num = check(budget, floor)
    print('meshkit:', ', '.join('%s %s' % kv for kv in num.items()))
    for w in warn:
        print('  look at:', w)
    for e in err:
        print('  ERROR:', e)
    print('meshkit check:', 'FAIL' if err else 'PASS')
    return not err


# ---------------------------------------------------------------- the soft shade in the corners, baked into the colours
def ao_of(meshes, floor=True, reach=0.42):
    verts, polys = [], []
    for _, _, me in meshes:
        o = len(verts)
        verts += [v.co.copy() for v in me.vertices]
        polys += [[i + o for i in t.vertices] for t in me.loop_triangles]
    if floor:
        o = len(verts)
        verts += [Vector(p) for p in ((-9, -9, 0), (9, -9, 0), (9, 9, 0), (-9, 9, 0))]
        polys.append([o, o + 1, o + 2, o + 3])
    tree, memo, rays = BVHTree.FromPolygons(verts, polys), {}, []
    for k in range(20):
        u = (k + 0.5) / 20
        rays.append((math.sqrt(u) * math.cos(k * 2.399963), math.sqrt(u) * math.sin(k * 2.399963), math.sqrt(1 - u)))

    def ao(p, n):
        key = (*(round(c, 3) for c in p), *(round(c, 2) for c in n))
        if key not in memo:
            t = n.orthogonal().normalized()
            b, occ = n.cross(t), 0.0
            for x, y, z in rays:
                h = tree.ray_cast(p + n * 0.004, t * x + b * y + n * z, reach)
                if h[0] is not None:
                    occ += (1 - h[3] / reach) ** 0.6
            memo[key] = 1 - 0.62 * occ / len(rays)
        return memo[key]
    return ao


def b64(fmt, vals):
    return base64.b64encode(struct.pack('<%d%s' % (len(vals), fmt), *vals)).decode('ascii')


def export(out, name, group='kit', budget=600, floor=True, force=False):
    """add (or replace) the piece `name` in the kit file `out` that src/game/kitpack.js makeKit() reads"""
    if not report(budget, floor) and not force:
        raise SystemExit('meshkit: not exported, see the errors')
    meshes = gather()
    ao, slots, total, box = ao_of(meshes, floor), {}, 0, []
    for _, kinds, me in meshes:
        ca = me.color_attributes.get('Col') or (me.color_attributes[0] if len(me.color_attributes) else None)
        for t in me.loop_triangles:
            s = slots.setdefault(kinds[min(t.material_index, len(kinds) - 1)], {'idx': {}, 'p': [], 'q': [], 'c': [], 'i': []})
            total += 1
            for li, vi in zip(t.loops, t.vertices):
                p, n = me.vertices[vi].co, me.corner_normals[li].vector
                if ca:
                    col = ca.data[li if ca.domain == 'CORNER' else vi].color_srgb[:3]
                else:
                    col = (0.7, 0.65, 0.6)
                k = ao(p, n.normalized())
                key = tuple(max(-32767, min(32767, round(x * 2000))) for x in g(p)) + tuple(max(-127, min(127, round(x * 127))) for x in g(n)) + tuple(max(0, min(255, round(c * 255 * k))) for c in col)
                j = s['idx'].get(key)
                if j is None:
                    j = s['idx'][key] = len(s['idx'])
                    s['p'] += key[:3]
                    s['q'] += key[3:6]
                    s['c'] += key[6:]
                    box.append(g(p))
                s['i'].append(j)
    e = {'slots': {}, 'tris': total}
    for kind, s in slots.items():
        if len(s['idx']) > 65535:
            raise SystemExit('meshkit: over 65535 points in %s' % kind)
        if max(abs(v) for v in s['p']) >= 32767:
            raise SystemExit('meshkit: a point is over 16.3 m from the origin, more than the packed format holds; split the piece')
        e['slots'][kind] = {'n': len(s['idx']), 'p': b64('h', s['p']), 'q': b64('b', s['q']), 'c': b64('B', s['c']), 'i': b64('H', s['i'])}
    e['bounds'] = [round(f(b[a] for b in box), 3) for f in (min, max) for a in range(3)]
    e['colliders'], spots = [], {}
    for o in bpy.context.scene.objects:
        if o.type != 'EMPTY':
            continue
        if o.name.startswith('col'):
            q = o.matrix_world.to_translation()
            sx, sy, sz = (abs(v) * o.empty_display_size * 2 for v in o.matrix_world.to_scale())
            e['colliders'].append({'type': 'box', 'x': round(q.x, 3), 'y': round(q.z - sz / 2, 3), 'z': round(-q.y, 3), 'w': round(sx, 3), 'h': round(sz, 3), 'd': round(sy, 3), 'ry': round(o.matrix_world.to_euler().z, 4)})
        elif o.name.startswith('spot.'):
            spots[o.name[5:]] = {'p': [round(v, 3) for v in g(o.matrix_world.to_translation())]}
    if spots:
        e['spots'] = spots
    data = {'version': 1, 'order': 'meshkit', 'groups': {}, 'pieces': {}}
    if os.path.exists(out):
        data = json.load(open(out))
        if data.get('order') != 'meshkit' and not force:
            raise SystemExit('meshkit: %s was written by another script (%s); its script is its source' % (out, data.get('order')))
    data['pieces'][name] = e
    if name not in data['groups'].setdefault(group, []):
        data['groups'][group].append(name)
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    json.dump(data, open(out, 'w'), separators=(',', ':'))
    print('meshkit: %s in %s, %d triangles, %s' % (name, out, total, ' '.join('%s:%d' % (k, v['n']) for k, v in e['slots'].items())))


# ---------------------------------------------------------------- the picture to look at
def preview(png, px=1600):
    """one sheet: front, right side, back, three-quarter in a row beside a 1.94 m figure (above), and the same as the
    game's camera sees it, 13 m away and 38 degrees down (below, at png's name + -game)."""
    meshes = gather()
    pts = [v.co for _, _, me in meshes for v in me.vertices]
    R = max(0.4, max(math.hypot(p.x, p.y) for p in pts))
    top = max(1.94, max(p.z for p in pts))
    sc = bpy.data.scenes.new('_preview')
    step = 2 * R + 0.35
    turns = (0, -math.pi / 2, math.pi, -math.pi / 5)   # (front, its +x side, back, three-quarter)
    for n, a in enumerate(turns):
        for _, kinds, me in meshes:
            o = bpy.data.objects.new('_p', me)
            o.location, o.rotation_euler = (n * step, 0, 0), (0, 0, a)
            sc.collection.objects.link(o)
    grey = bpy.data.materials.new('_grey')
    grey.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.32, 0.34, 0.36, 1)
    floor = bpy.data.materials.new('_floor')
    floor.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.42, 0.38, 0.32, 1)
    for size, at, m in (((0.5, 0.3, 1.45), (-R - 0.7, 0, 0.725), grey), ((0.34, 0.34, 0.42), (-R - 0.7, 0, 1.73), grey), ((200, 200, 0.1), (0, 0, min(0, min(p.z for p in pts)) - 0.051), floor)):
        bm = bmesh.new()
        if size[0] > 100:
            bmesh.ops.create_cube(bm, size=1.0)
        else:
            bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=0.5)
        me = bpy.data.meshes.new('_m')
        bm.to_mesh(me)
        bm.free()
        me.materials.append(m)
        o = bpy.data.objects.new('_o', me)
        o.scale, o.location = size, at
        sc.collection.objects.link(o)
    w = bpy.data.worlds.new('_w')
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.55, 0.65, 0.8, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = 0.7
    sc.world = w
    L = bpy.data.lights.new('_sun', 'SUN')
    L.energy, L.angle = 3.0, 0.05
    lo = bpy.data.objects.new('_sun', L)
    lo.rotation_euler = (math.radians(48), 0, math.radians(-35))
    sc.collection.objects.link(lo)
    sc.render.engine = 'CYCLES'
    sc.cycles.samples, sc.cycles.use_denoising = 24, False
    sc.view_settings.view_transform = 'Standard'
    x0, x1 = -R - 1.1, 3 * step + R + 0.15
    mid, base = (x0 + x1) / 2, os.path.splitext(png)[0]
    for suffix, cam in (('', 'ortho'), ('-game', 'game')):
        c = bpy.data.cameras.new('_c')
        co = bpy.data.objects.new('_c', c)
        sc.collection.objects.link(co)
        if cam == 'ortho':
            c.type, c.ortho_scale = 'ORTHO', x1 - x0
            co.location, co.rotation_euler = (mid, -30, (top + 0.2) / 2 + 1.6), (math.radians(87), 0, 0)
            sc.render.resolution_x, sc.render.resolution_y = px, int(px * min(1.2, (top + 0.5) / (x1 - x0)))
        else:
            c.sensor_fit, c.angle = 'VERTICAL', math.radians(43.6)
            a, d = math.radians(38), max(13, (x1 - x0) * 0.75)
            co.location, co.rotation_euler = (mid, -math.cos(a) * d, math.sin(a) * d + 0.8), (math.pi / 2 - a, 0, 0)
            sc.render.resolution_x, sc.render.resolution_y = 1600, 900
        sc.camera = co
        sc.render.filepath = os.path.abspath(base + suffix + '.png')
        bpy.ops.render.render(write_still=True, scene=sc.name)
        print('meshkit: picture', base + suffix + '.png')
    for o in list(sc.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    bpy.data.scenes.remove(sc)


def finish(name, out=None, blend=None, png=None, budget=600, floor=True, group='kit'):
    """check, keep the editable .blend, take the pictures, export"""
    if blend:
        os.makedirs(os.path.dirname(os.path.abspath(blend)), exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(blend))
    if png:
        os.makedirs(os.path.dirname(os.path.abspath(png)), exist_ok=True)
        preview(png)
    if out:
        export(out, name, group, budget, floor)
    elif not report(budget, floor):
        raise SystemExit(1)


def main(argv):
    import argparse
    ap = argparse.ArgumentParser(prog='meshkit')
    ap.add_argument('do', choices=('check', 'preview', 'export'))
    ap.add_argument('blend')
    ap.add_argument('--name')
    ap.add_argument('--out')
    ap.add_argument('--budget', type=int, default=600)
    ap.add_argument('--hung', action='store_true', help='hangs on a wall or from above: no floor under it')
    a = ap.parse_args(argv)
    bpy.ops.wm.open_mainfile(filepath=os.path.abspath(a.blend))
    name = a.name or os.path.splitext(os.path.basename(a.blend))[0]
    if a.do == 'check':
        raise SystemExit(0 if report(a.budget, not a.hung) else 1)
    if a.do == 'preview':
        preview(a.out or name + '.png')
    else:
        export(a.out or name + '.json', name, budget=a.budget, floor=not a.hung)


if __name__ == '__main__':
    main(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
