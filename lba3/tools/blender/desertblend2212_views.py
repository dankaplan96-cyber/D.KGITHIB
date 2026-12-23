# DESERTBLEND-2212: the preview sheets of desertblend2212_poly.py's export, drawn from the JSON itself (its normals, its
# colours times its AO), a sun and a sky about as the game's noon. Not the game's renderer: the game's pictures are the proof
import base64
import math
import os
import struct

import bpy
from mathutils import Vector


def dec(s, f):
    b = base64.b64decode(s)
    return struct.unpack('<%d%s' % (len(b) // struct.calcsize(f), f), b)


def lin(b):
    b = b / 255
    return b / 12.92 if b <= 0.04045 else ((b + 0.055) / 1.055) ** 2.4


def mesh(name, d, loc=(0, 0, 0), turn=0.0, scale=(1, 1, 1), tint=(1, 1, 1), ao=None):
    p, q, c, i, a = dec(d['p'], 'h'), dec(d['q'], 'b'), dec(d['c'], 'B'), dec(d['i'], 'H'), dec(ao or d['a'], 'B')
    me = bpy.data.meshes.new(name)
    me.from_pydata([(p[3 * k] / 2000, -p[3 * k + 2] / 2000, p[3 * k + 1] / 2000) for k in range(d['n'])], [], [i[k:k + 3] for k in range(0, len(i), 3)])
    at = me.color_attributes.new('C', 'FLOAT_COLOR', 'POINT')
    for k in range(d['n']):
        at.data[k].color = tuple(lin(c[3 * k + j]) * a[k] / 255 * tint[j] for j in range(3)) + (1,)
    for pl in me.polygons:
        pl.use_smooth = True
    me.normals_split_custom_set_from_vertices([(q[3 * k], -q[3 * k + 2], q[3 * k + 1]) for k in range(d['n'])])
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    me.materials.append(bpy.data.materials['vc'])
    ob.location, ob.rotation_euler, ob.scale = loc, (0, 0, turn), scale
    return ob


def material(name, col=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = 0.95
    if col:
        b.inputs['Base Color'].default_value = (*col, 1)
    else:
        n = m.node_tree.nodes.new('ShaderNodeVertexColor')
        n.layer_name = 'C'
        m.node_tree.links.new(n.outputs[0], b.inputs['Base Color'])


def scene(floor=True, res=(1800, 1000)):
    sc = bpy.context.scene
    for o in list(sc.objects):
        bpy.data.objects.remove(o)
    sun = bpy.data.lights.new('s', 'SUN')
    sun.energy, sun.angle, sun.color = 3.4, 0.04, (1, 0.95, 0.85)
    so = bpy.data.objects.new('s', sun)
    so.rotation_euler = (math.radians(42), 0, math.radians(-38))
    sc.collection.objects.link(so)
    w = bpy.data.worlds.new('w')
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.55, 0.68, 0.85, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = 0.75
    sc.view_settings.view_transform = 'Standard'
    sc.cycles.samples, sc.cycles.use_denoising = 48, True
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.image_settings.file_format = 'JPEG'
    sc.render.image_settings.quality = 88
    if floor:
        me = bpy.data.meshes.new('floor')
        me.from_pydata([(-200, -200, 0), (200, -200, 0), (200, 200, 0), (-200, 200, 0)], [], [(0, 1, 2, 3)])
        me.materials.append(bpy.data.materials['sand'])
        sc.collection.objects.link(bpy.data.objects.new('floor', me))
    return sc


def shoot(sc, path, eye, look, lens):
    cam = bpy.data.cameras.new('c')
    cam.lens = lens
    co = bpy.data.objects.new('c', cam)
    sc.collection.objects.link(co)
    co.location = eye
    co.rotation_euler = (Vector(look) - Vector(eye)).to_track_quat('-Z', 'Y').to_euler()
    sc.camera = co
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)


def sheets(out, data, fam, pal, gr):
    os.makedirs(out, exist_ok=True)
    material('vc')
    material('sand', (0.55, 0.36, 0.17))
    one = lin(data['shade1'])
    ROCK, OCHRE = tuple(v / one for v in (0.29, 0.275, 0.285)), tuple(v / one for v in (0.5, 0.36, 0.2))   # (about the cliff's and the spots' mean)
    stone = {n: data['pieces'][n]['slots']['stone'] for n in fam}
    sc = scene()
    rock = [n for n in fam if not n.startswith('spot')]
    for row in (0, 1):
        for k, n in enumerate(rock):
            mesh(n, stone[n], ((k - 3) * 3.9, -row * 4.6, 0), row * 2.2, tint=ROCK)
    for k, n in enumerate(['spotA', 'spotB']):
        for j in (0, 1):
            mesh(n, stone[n], (-8 + 9.5 * k + 5 * j, 6.5, 0), j * 1.6 + 1.2, tint=OCHRE)
    shoot(sc, os.path.join(out, 'rocks.jpg'), (0, -23, 10.5), (0, -0.4, 0.9), 28)
    sc = scene()
    for k, n in enumerate(pal):
        for kind, d in data['pieces'][n]['slots'].items():
            mesh(n + kind, d, ((k - 2.5) * 5.6, 0, 0))
    shoot(sc, os.path.join(out, 'palms.jpg'), (0, -21, 7.0), (0, 0, 3.1), 23)
    shoot(sc, os.path.join(out, 'palm-close.jpg'), (-12.4, -6.5, 1.7), (-13.2, 0, 4.2), 26)
    shoot(sc, os.path.join(out, 'palm-dry-close.jpg'), (3.7, -6.5, 1.7), (3.2, 0, 4.2), 26)
    sc = scene(False)
    me = bpy.data.meshes.new('gr')
    V = [(p.x, -p.z, p.y) for t in gr for p in t]
    me.from_pydata(V, [], [(k, k + 1, k + 2) for k in range(0, len(V), 3)])
    me.materials.append(bpy.data.materials['sand'])
    sc.collection.objects.link(bpy.data.objects.new('gr', me))
    for n, x, y, z, a, sx, sy, sz, ao in data['ring']:
        mesh(n, data['pieces'][n]['slots']['stone'], (x, -z, y), a, (sx, sz, sy), ROCK, ao)
    shoot(sc, os.path.join(out, 'ring.jpg'), (-101.6, 50, 7.1), (-113, 54.5, 1.6), 26)
    shoot(sc, os.path.join(out, 'ring-arm.jpg'), (-79.9, 35.2, 7.4), (-92, 42, 1.8), 26)
    shoot(sc, os.path.join(out, 'ring-top.jpg'), (-110, 40, 52), (-110, 59.5, 0), 34)
