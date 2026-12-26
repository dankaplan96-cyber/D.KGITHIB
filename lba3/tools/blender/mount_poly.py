# ORDER-94 (V3, VEHICLES-191 §3.4/§7): the blue riding animal of Desert Island, our own design in LBA's spirit (no
# original files): a placid Twinsun beast for Kesh's people — long legs, broad padded feet for the sand, a blue-grey
# coat with a paler belly, a short dark mane, two long ears, a long gentle head; a Kesh-striped saddle blanket, a
# saddle with a raised pommel and cantle, stirrups, reins from the muzzle to the pommel.
#   blender -b --factory-startup -P tools/blender/mount_poly.py -- <out.json> [<work.blend>]
# Output: the cast's poly JSON (unindexed triangles, normals, sRGB vertex colours, 4 weights per vertex by bone name)
# plus `skel` (its own skeleton: name, parent, rest position, as the Dino-Fly's) and `seat` (the rider's seat point on
# `body`, metres). Game axes: +y up, the head toward +z, metres. One material (vertex colours): one draw call.
# Budget (ORDER-93a: within a walker of its size): <= 2000 triangles, 22 bones (a person's rig has ~20), no texture.
# Its gaits are procedural (src/game/mount94.js poses these bones), as the Dino-Fly's poses are (dinofly.js).
import json, math, os, sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lbapoly import Builder, loft, smooth, sphere, tube, box  # noqa: E402

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
OUT = args[0]
BLEND = args[1] if len(args) > 1 else None

COL = {
    'coat': '#6f8fb8', 'coatDark': '#56739c', 'belly': '#b3c6dc', 'mane': '#3e5578', 'pad': '#4a5260', 'hoof': '#3a4048',
    'nose': '#3a4250', 'eye': '#101418', 'eyeHi': '#f2f2f0', 'inEar': '#d8a8b0',
    'saddle': '#7a4a2a', 'saddleDark': '#5a3420', 'rein': '#4a2c1a', 'iron': '#8a8a90',
    'stripeA': '#d8a040', 'stripeB': '#b8503a', 'stripeC': '#f0e2c0',
}

# the skeleton (metres): the barrel's middle `body`, the chest forward, a two-bone neck, the head, two ears, a
# two-bone tail, and four legs of three bones each (upper, lower, foot)
B = {
    'root': ((0, 0, 0), None),
    'body': ((0, 1.35, 0), 'root'),
    'chest': ((0, 1.45, 0.62), 'body'),
    'neck0': ((0, 1.62, 0.95), 'chest'),
    'neck1': ((0, 1.98, 1.2), 'neck0'),
    'head': ((0, 2.28, 1.38), 'neck1'),
    'tail0': ((0, 1.48, -0.95), 'body'),
    'tail1': ((0, 1.22, -1.22), 'tail0'),
}
for s, sx in (('L', 1), ('R', -1)):
    B['ear' + s] = ((sx * 0.1, 2.46, 1.42), 'head')
    B['upF' + s] = ((sx * 0.28, 1.22, 0.72), 'chest')
    B['loF' + s] = ((sx * 0.3, 0.68, 0.76), 'upF' + s)
    B['ftF' + s] = ((sx * 0.3, 0.14, 0.78), 'loF' + s)
    B['upB' + s] = ((sx * 0.28, 1.22, -0.68), 'body')
    B['loB' + s] = ((sx * 0.3, 0.7, -0.8), 'upB' + s)
    B['ftB' + s] = ((sx * 0.3, 0.14, -0.72), 'loB' + s)
BONES = {n: {'p': list(p), 'parent': par} for n, (p, par) in B.items()}
P = lambda n: B[n][0]
SEAT = (0, 1.9, 0.02)

bpy.ops.wm.read_factory_settings(use_empty=True)
b = Builder('strider', BONES)

def ring(y, z, rx, ry, n=14):
    return [(rx * math.cos(2 * math.pi * i / n), y + ry * math.sin(2 * math.pi * i / n), z) for i in range(n)]

# --- the barrel: a rounded body, deeper at the chest, the back a little higher at the withers; the coat's weight
# moves from `body` to `chest` toward the front
def w_barrel(p):
    k = smooth(0.05, 0.55, p[2])
    return {kk: v for kk, v in (('body', 1 - k), ('chest', k)) if v > 1e-4}
secs = [(-1.0, 1.40, 0.20, 0.20), (-0.88, 1.38, 0.34, 0.33), (-0.6, 1.37, 0.42, 0.39), (-0.2, 1.36, 0.44, 0.41), (0.2, 1.38, 0.45, 0.42), (0.55, 1.42, 0.44, 0.43), (0.82, 1.46, 0.36, 0.38), (0.98, 1.5, 0.2, 0.24)]
loft(b.P('barrel', COL['coat'], w_barrel), [ring(y, z, rx, ry) for z, y, rx, ry in secs], cap_top=True, cap_bottom=True)
# the paler belly: a flattened ball under the barrel, its lower half showing
sphere(b.P('belly', COL['belly'], w_barrel), (0, 1.1, 0.0), 1.0, 12, 6, (0.36, 0.14, 0.74), exact=True)
# --- the neck and the mane, the head (a long gentle muzzle carried a little down), the ears, the eyes
def w_neck(p):
    k = smooth(1.7, 2.05, p[1])
    return {kk: v for kk, v in (('neck0', 1 - k), ('neck1', k)) if v > 1e-4}
tube(b.P('neck', COL['coat'], w_neck), (0, 1.5, 0.82), (0, 2.18, 1.3), 0.21, 0.14, 12)
tube(b.P('mane', COL['mane'], w_neck), (0, 1.68, 0.76), (0, 2.36, 1.24), 0.1, 0.07, 6, squash=0.55)
hd = P('head')
sphere(b.P('skull', COL['coat'], 'head'), (0, hd[1] + 0.02, hd[2] + 0.1), 1.0, 12, 8, (0.17, 0.18, 0.27), exact=True)
tube(b.P('muzzle', COL['coat'], 'head'), (0, hd[1] - 0.02, hd[2] + 0.22), (0, hd[1] - 0.14, hd[2] + 0.52), 0.14, 0.11, 10)
sphere(b.P('nose', COL['nose'], 'head'), (0, hd[1] - 0.15, hd[2] + 0.55), 0.105, 8, 5, (1.0, 0.8, 0.6), exact=True)
for s, sx in (('L', 1), ('R', -1)):
    sphere(b.P('eye' + s, COL['eye'], 'head'), (sx * 0.13, hd[1] + 0.07, hd[2] + 0.16), 0.042, 8, 6, exact=True)
    sphere(b.P('eyeHi' + s, COL['eyeHi'], 'head'), (sx * 0.152, hd[1] + 0.085, hd[2] + 0.185), 0.012, 6, 4, exact=True)
    e = P('ear' + s)
    tube(b.P('ear' + s, COL['coatDark'], 'ear' + s), e, (sx * 0.2, e[1] + 0.36, e[2] - 0.12), 0.07, 0.025, 6, squash=0.45)
    tube(b.P('inEar' + s, COL['inEar'], 'ear' + s), (e[0], e[1] + 0.04, e[2] + 0.02), (sx * 0.19, e[1] + 0.3, e[2] - 0.08), 0.04, 0.015, 5, squash=0.3)
# --- the tail with its dark tuft
def w_tail(p):
    k = smooth(-0.98, -1.2, p[2])
    return {kk: v for kk, v in (('tail0', 1 - k), ('tail1', k)) if v > 1e-4}
tube(b.P('tail', COL['coat'], w_tail), P('tail0'), P('tail1'), 0.07, 0.04, 6)
sphere(b.P('tuft', COL['mane'], 'tail1'), (0, P('tail1')[1] - 0.12, P('tail1')[2] - 0.08), 1.0, 8, 6, (0.09, 0.16, 0.09), exact=True)
# --- the legs: a thick upper leg blending into the body, a slim lower leg, a broad padded foot for the sand
for s, sx in (('L', 1), ('R', -1)):
    for f in ('F', 'B'):
        up, lo, ft = P('up' + f + s), P('lo' + f + s), P('ft' + f + s)
        par = 'chest' if f == 'F' else 'body'
        def w_up(p, a=up, n=('up' + f + s), par=par):
            k = smooth(a[1] + 0.12, a[1] - 0.08, p[1])
            return {kk: v for kk, v in ((par, 1 - k), (n, k)) if v > 1e-4}
        tube(b.P('up' + f + s, COL['coat'], w_up), (up[0], up[1] + 0.12, up[2]), lo, 0.15, 0.09, 10)
        def w_lo(p, a=lo, n1=('up' + f + s), n2=('lo' + f + s)):
            k = smooth(a[1] + 0.06, a[1] - 0.06, p[1])
            return {kk: v for kk, v in ((n1, 1 - k), (n2, k)) if v > 1e-4}
        tube(b.P('lo' + f + s, COL['coat'], w_lo), lo, (ft[0], ft[1] + 0.06, ft[2]), 0.085, 0.07, 8)
        sphere(b.P('knee' + f + s, COL['coatDark'], w_lo), lo, 0.095, 8, 6, exact=True)
        sphere(b.P('pad' + f + s, COL['pad'], 'ft' + f + s), (ft[0], ft[1] - 0.04, ft[2] + 0.06), 1.0, 10, 5, (0.16, 0.09, 0.2), exact=True)
        sphere(b.P('hoof' + f + s, COL['hoof'], 'ft' + f + s), (ft[0], ft[1] + 0.03, ft[2] + 0.02), 1.0, 8, 5, (0.11, 0.07, 0.12), exact=True)
# --- the Kesh-striped saddle blanket over the back and down the flanks (three stripes front to back), the saddle on it
# with a raised pommel and cantle, stirrup straps and irons, the girth, the reins from the muzzle to the pommel
stripes = [(-0.42, -0.2, COL['stripeC']), (-0.2, 0.06, COL['stripeB']), (0.06, 0.3, COL['stripeA']), (0.3, 0.42, COL['stripeC'])]
for z0, z1, c in stripes:
    pb = b.P('blanket', c, 'body')
    box(pb, -0.3, 0.3, 1.76, 1.8, z0, z1)
    for sx in (1, -1):
        box(pb, sx * 0.44 - 0.02, sx * 0.44 + 0.02, 1.38, 1.74, z0, z1)
ps = b.P('saddle', COL['saddle'], 'body')
box(ps, -0.22, 0.22, 1.8, 1.88, -0.22, 0.26)
pd = b.P('saddleDark', COL['saddleDark'], 'body')
box(pd, -0.16, 0.16, 1.84, 2.0, 0.22, 0.32)   # the pommel
box(pd, -0.2, 0.2, 1.84, 1.98, -0.3, -0.2)   # the cantle
box(pd, -0.46, 0.46, 1.2, 1.26, -0.04, 0.06)   # the girth under the belly's sides
for sx in (1, -1):
    box(b.P('strap', COL['saddleDark'], 'body'), sx * 0.24 - 0.015, sx * 0.24 + 0.015, 1.3, 1.82, 0.0, 0.05)
    box(b.P('iron', COL['iron'], 'body'), sx * 0.25 - 0.06, sx * 0.25 + 0.06, 1.24, 1.3, -0.02, 0.07)
    def w_rein(p):
        k = smooth(0.5, 1.6, p[2])
        return {kk: v for kk, v in (('chest', 1 - k), ('head', k)) if v > 1e-4}
    tube(b.P('rein', COL['rein'], w_rein), (sx * 0.12, hd[1] - 0.08, hd[2] + 0.42), (sx * 0.12, 1.98, 0.3), 0.016, 0.016, 4)
    tube(b.P('bridle', COL['rein'], 'head'), (sx * 0.12, hd[1] - 0.08, hd[2] + 0.42), (sx * 0.15, hd[1] + 0.1, hd[2] + 0.02), 0.015, 0.015, 4)

os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
tris = b.export(OUT)
d = json.load(open(OUT))
d['skel'] = [{'name': n, 'parent': par, 'p': [round(c, 5) for c in p]} for n, (p, par) in B.items()]
d['seat'] = list(SEAT)
json.dump(d, open(OUT, 'w'), separators=(',', ':'))
print('strider tris', tris, 'bones', len(B))
if BLEND:
    os.makedirs(os.path.dirname(os.path.abspath(BLEND)), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(BLEND))
