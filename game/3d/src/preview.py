# studio render of a glb: preview.py in.glb out.png root:x:rotY:hide,... [height]
import bpy, sys, math
from mathutils import Vector
a = sys.argv; bpy.ops.wm.open_mainfile(filepath=a[1]); sc = bpy.context.scene
items = [i.split(':') for i in a[3].split(',')]; H = float(a[4]) if len(a) > 4 else 2.4; cy = float(a[5]) if len(a) > 5 else 1.0
keep = set()
for o in sc.objects: o.hide_viewport = False
def tree(o): return [o] + [q for c in o.children for q in tree(c)]
def dup(o):
    if o.type == 'EMPTY' or o.type == 'ARMATURE' or o.children:
        m = {}
        for q in tree(o): n = q.copy(); sc.collection.objects.link(n); m[q] = n
        for q, n in m.items():
            if q.parent in m: n.parent = m[q.parent]; n.matrix_parent_inverse = q.matrix_parent_inverse
            for d in n.modifiers:
                if d.type == 'ARMATURE': d.object = m.get(d.object, d.object)
        return m[o]
    n = o.copy(); sc.collection.objects.link(n); return n
TINT = {'look': '#e0559a', 'skin': '#e8b48c', 'hair': '#4a2f22', 'pants': '#31415e', 'fur': '#e08a3c'}
for m in bpy.data.materials:
    nt = m.node_tree; b = nt.nodes.get('Principled BSDF')
    if not b: continue
    c = list(b.inputs['Base Color'].default_value)
    if m.name in TINT: h = TINT[m.name][1:]; c = [(int(h[i:i+2], 16) / 255) ** 2.2 for i in (0, 2, 4)] + [1]
    for l in list(b.inputs['Base Color'].links): nt.links.remove(l)
    v = nt.nodes.new('ShaderNodeVertexColor'); v.layer_name = 'Col'; mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1
    ci = [i for i in mx.inputs if i.type == 'RGBA']; ci[0].default_value = c; nt.links.new(v.outputs['Color'], ci[1]); nt.links.new([o for o in mx.outputs if o.type == 'RGBA'][0], b.inputs['Base Color'])
for name, x, r, hide in items:
    o = bpy.data.objects[name]; n = dup(o); n.rotation_mode = 'XYZ'; n.rotation_euler = (0, 0, math.radians(float(r))); n.location.x = float(x)
    for t in tree(n):
        if any(t.name.startswith(h) for h in hide.split('+') if h): 
            for q in tree(t): q['h'] = 1
        if not t.get('h'): keep.add(t.name)
for o in sc.objects: o.hide_render = o.name not in keep
W = int(a[6]) if len(a) > 6 else 1600
sc.render.resolution_x = W; sc.render.resolution_y = int(W * .5); sc.render.engine = 'CYCLES'; sc.cycles.samples = 40; sc.cycles.use_denoising = False
def add(d, loc, tgt=(0, 0, cy)):
    o = bpy.data.objects.new('x', d); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
cam = bpy.data.cameras.new('c'); cam.lens = 70; D = H * 2 * 70 / 36; sc.camera = add(cam, (0, -D, cy + D * .2))
s = bpy.data.lights.new('s', 'SUN'); s.energy = 3.4; s.angle = .12; s.color = (1, .93, .82); add(s, (-4, -5, 7))
r = bpy.data.lights.new('r', 'SUN'); r.energy = 1.6; r.color = (.7, .85, 1); add(r, (5, 6, 4))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.62, .74, .88, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .75
bpy.ops.mesh.primitive_plane_add(size=60); g = bpy.context.object; m = bpy.data.materials.new('g'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.5, .46, .42, 1); g.data.materials.append(m)
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .35
sc.render.filepath = a[2]; bpy.ops.render.render(write_still=True)
