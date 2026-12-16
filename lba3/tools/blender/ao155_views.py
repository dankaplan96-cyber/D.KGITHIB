# ORDER-155 (docs/lba-maturity/AO-155.md): the before|after pictures of AO-155. For each baked piece a sheet of panels:
# each row one camera, the original file on the left and its `_ao` file on the right, rendered alone with the SAME camera
# and the SAME light. Workbench with the vertex colours, a fixed studio light, NO cavity and NO shadows (so the only
# shading difference between left and right is the baked AO); a light grey ground where the piece stands on one.
#   blender -b --factory-startup -P tools/blender/ao155_views.py -- <folder of the _ao files> <out folder for jpgs> [names]
import array
import base64
import json
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
POLY = os.path.join(ROOT, 'assets', 'poly')
AODIR, OUT = os.path.abspath(args[0]), os.path.abspath(args[1])
ONLY = args[2].split(',') if len(args) > 2 else None
PANEL = 760

# name, file, kit piece or None, ground (y, half size) or None, rows: (azimuth deg from +z toward +x, elevation deg,
# target (game x, y, z), ortho scale m)
VIEWS = [
    ('dome118', 'dome118.json', None, (0.0, 15.0), [(120, 38, (-0.5, 0.5, -1.5), 27.0), (95, 14, (0.6, 2.4, -3.0), 9.5), (300, 22, (-6.0, 1.0, -6.0), 9.0)]),
    ('esmershuttle', 'esmershuttle.json', None, (0.0, 6.0), [(30, 22, (0, 1.8, 0), 8.6), (200, 8, (0, 1.5, 0), 8.6)]),
    ('esmershuttle_fly', 'esmershuttle_fly.json', None, None, [(30, 22, (0, 1.6, 0), 8.6), (200, -18, (0, 1.4, 0), 8.6)]),
    ('cartBench', 'props138_citadel.json', 'cartBench', (-0.018, 1.6), [(35, 25, (0, 0.25, 0), 2.3), (215, 12, (0, 0.25, 0), 2.3)]),
]   # (posterColumn.cloth and windowBox.stone: nothing written, so no picture: ao155_poly.py MIN_SPREAD)


def unb64(s, fmt):
    a = array.array(fmt)
    a.frombytes(base64.b64decode(s))
    return a


def gb(p):
    return (p[0], -p[2], p[1])


def load(path, piece):
    """[(positions, triangles, sRGB bytes per vertex)] of a file (a kit piece: one entry per slot)."""
    J = json.load(open(path, encoding='utf-8'))
    out = []
    if piece:
        for S in J['pieces'][piece]['slots'].values():
            P, I, C = unb64(S['p'], 'h'), unb64(S['i'], 'H'), unb64(S['c'], 'B')
            out.append(([(P[3 * j] / 2000, P[3 * j + 1] / 2000, P[3 * j + 2] / 2000) for j in range(S['n'])],
                        [(I[3 * t], I[3 * t + 1], I[3 * t + 2]) for t in range(len(I) // 3)], list(C)))
    elif isinstance(J['pos'], str):
        P, C = unb64(J['pos'], 'h'), unb64(J['col'], 'B')
        n = J['n']
        out.append(([(P[3 * j] / 2000, P[3 * j + 1] / 2000, P[3 * j + 2] / 2000) for j in range(n)], [(3 * t, 3 * t + 1, 3 * t + 2) for t in range(n // 3)], list(C)))
    else:
        p, C = J['pos'], J['col']
        n = len(p) // 3
        out.append(([(p[3 * j], p[3 * j + 1], p[3 * j + 2]) for j in range(n)], [(3 * t, 3 * t + 1, 3 * t + 2) for t in range(n // 3)], list(C)))
    return out


def add_mesh(name, parts):
    V, F, Cs = [], [], []
    for pos, tris, C in parts:
        o = len(V)
        V += [gb(p) for p in pos]
        for t in tris:
            F.append([i + o for i in t])
            Cs.append([C[3 * i:3 * i + 3] for i in t])
    me = bpy.data.meshes.new(name)
    me.from_pydata(V, [], F)
    attr = me.color_attributes.new('Col', 'BYTE_COLOR', 'CORNER')
    vals = [0.0] * (len(me.loops) * 4)
    for poly, cc in zip(me.polygons, Cs):
        for li, c in zip(poly.loop_indices, cc):
            vals[4 * li:4 * li + 4] = [c[0] / 255, c[1] / 255, c[2] / 255, 1.0]
    attr.data.foreach_set('color_srgb', vals)
    me.color_attributes.active_color = attr
    me.color_attributes.render_color_index = 0
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def scene_for(parts, ground):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_WORKBENCH'
    sh = sc.display.shading
    sh.light = 'STUDIO'
    sh.color_type = 'VERTEX'
    sh.show_cavity = False
    sh.show_shadows = False
    sh.show_specular_highlight = False
    sh.background_type = 'VIEWPORT'
    sh.background_color = (0.62, 0.66, 0.7)
    sc.display.render_aa = '16'
    sc.view_settings.view_transform = 'Standard'
    add_mesh('piece', parts)
    if ground:
        y, s = ground
        me = bpy.data.meshes.new('ground')
        me.from_pydata([gb((-s, y - 0.003, -s)), gb((s, y - 0.003, -s)), gb((s, y - 0.003, s)), gb((-s, y - 0.003, s))], [], [[0, 3, 2, 1]])
        a = me.color_attributes.new('Col', 'BYTE_COLOR', 'CORNER')
        a.data.foreach_set('color_srgb', [0.74, 0.73, 0.70, 1.0] * 4)
        sc.collection.objects.link(bpy.data.objects.new('ground', me))
    cam = bpy.data.cameras.new('cam')
    cam.type = 'ORTHO'
    cam.clip_end = 1000
    camo = bpy.data.objects.new('cam', cam)
    sc.collection.objects.link(camo)
    sc.camera = camo
    sc.render.resolution_x = sc.render.resolution_y = PANEL
    sc.render.image_settings.file_format = 'PNG'
    return sc, camo


def shoot(sc, camo, az, el, target, scale, path):
    a, e = math.radians(az), math.radians(el)
    d = Vector(gb((math.sin(a) * math.cos(e), math.sin(e), math.cos(a) * math.cos(e))))   # (from the target toward the camera)
    t = Vector(gb(target))
    camo.location = t + d * 300
    camo.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    camo.data.ortho_scale = scale
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)


def compose(paths, rows, out):
    """The panels (rows x 2) into one JPEG, a 6 px gap between them."""
    g = 6
    W, H = 2 * PANEL + g, rows * PANEL + (rows - 1) * g
    sheet = np.ones((H, W, 4), dtype=np.float32)
    for k, p in enumerate(paths):
        im = bpy.data.images.load(p)
        px = np.array(im.pixels[:], dtype=np.float32).reshape(PANEL, PANEL, 4)   # (bottom row first)
        r, c = k // 2, k % 2
        y0 = H - (r + 1) * PANEL - r * g
        x0 = c * (PANEL + g)
        sheet[y0:y0 + PANEL, x0:x0 + PANEL] = px
        bpy.data.images.remove(im)
    img = bpy.data.images.new('sheet', W, H, alpha=False)
    img.pixels.foreach_set(sheet.ravel())
    img.filepath_raw = out
    img.file_format = 'JPEG'
    sc = bpy.context.scene
    sc.render.image_settings.file_format = 'JPEG'
    sc.render.image_settings.quality = 88
    img.save_render(out, scene=sc)


def run():
    tmp = os.path.join(AODIR, '_panels')
    os.makedirs(tmp, exist_ok=True)
    os.makedirs(OUT, exist_ok=True)
    for name, fname, piece, ground, rows in VIEWS:
        if ONLY and name not in ONLY:
            continue
        aof = os.path.join(AODIR, fname[:-5] + '_ao.json')
        if not os.path.exists(aof):
            print('ao155 view skipped (no _ao file):', name)
            continue
        paths = {}
        for lab, src in (('before', os.path.join(POLY, fname)), ('after', aof)):
            sc, camo = scene_for(load(src, piece), ground)
            for r, (az, el, target, scale) in enumerate(rows):
                p = os.path.join(tmp, '%s_%d_%s.png' % (name, r, lab))
                shoot(sc, camo, az, el, target, scale, p)
                paths[(r, lab)] = p
        order = [paths[(r, lab)] for r in range(len(rows)) for lab in ('before', 'after')]
        out = os.path.join(OUT, name + '.jpg')
        compose(order, len(rows), out)
        print('ao155 view', out)


run()
