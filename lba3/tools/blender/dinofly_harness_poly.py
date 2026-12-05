# ORDER-94 (V4, VEHICLES-191 §7): Baldino's harness for the old Dino-Fly — auxiliary wings made from the glider's
# spare parts, so he can fly again from chapter 10 (Baldino's Network). Our own design: on each side a wooden spar
# riding over the wing's leading edge on two clamps, a strut from the saddle's side up to the spar, a canvas panel
# laid over the membrane between the arm and the hand; a chest strap round the front of the body and a buckle, holding
# the frame to the saddle. Nothing of the original's files.
#   blender -b --factory-startup -P tools/blender/dinofly_harness_poly.py -- <dinofly.json> <out.json> [<work.blend>]
# It is skinned to the Dino-Fly's own skeleton (read from assets/poly/dinofly.json `skel`): the game binds it to the
# same bones as the body (src/game/dinoflight94.js), so it follows every pose — the frame on `body`, each spar and
# canvas on its wing bones, blended across the elbow. Budget: <= 700 triangles, one material (vertex colours).
import json, math, os, sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lbapoly import Builder, loft, smooth, sphere, tube, box  # noqa: E402

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
SRC, OUT = args[0], args[1]
BLEND = args[2] if len(args) > 2 else None
skel = json.load(open(SRC))['skel']
B = {s['name']: {'p': s['p'], 'parent': s['parent']} for s in skel}
P = lambda n: B[n]['p']
COL = {'canvas': '#e8dcc0', 'canvasEdge': '#c8b890', 'spar': '#8a6a40', 'strap': '#6a3a20', 'metal': '#9a9aa0'}

bpy.ops.wm.read_factory_settings(use_empty=True)
b = Builder('dinofly_harness', B)

# the chest strap: a band round the front of the body just ahead of the wings (the body there ~0.62 m wide, its middle
# ~1.72 m up), and a strap from it back to the saddle's pommel on each side, a brass-coloured buckle on the breast
def band(z, rx, ry, cy, n=14):
    return [(rx * math.cos(2 * math.pi * i / n), cy + ry * math.sin(2 * math.pi * i / n), z) for i in range(n)]
loft(b.P('chestStrap', COL['strap'], 'body'), [band(0.3, 0.66, 0.6, 1.74), band(0.4, 0.66, 0.6, 1.74)])
box(b.P('buckle', COL['metal'], 'body'), -0.07, 0.07, 1.16, 1.3, 0.3, 0.42)
for s, sx in (('L', 1), ('R', -1)):
    tube(b.P('sideStrap' + s, COL['strap'], 'body'), (sx * 0.62, 1.9, 0.35), (sx * 0.34, 2.32, 0.1), 0.025, 0.025, 4)
    w0, w1, w2 = P('wing0' + s), P('wing1' + s), P('wing2' + s)
    # the spar over the leading edge: from above the shoulder out past the wrist, 0.14 m above the bones
    def w_spar(p, a=w1[0], s=s):
        k = smooth(abs(a) - 0.25, abs(a) + 0.25, abs(p[0]))
        return {kk: v for kk, v in (('wing0' + s, 1 - k), ('wing1' + s, k)) if v > 1e-4}
    tube(b.P('spar' + s, COL['spar'], w_spar), (w0[0], w0[1] + 0.14, w0[2] + 0.06), (w1[0] + (w2[0] - w1[0]) * 0.55, w1[1] + 0.14, w1[2] + (w2[2] - w1[2]) * 0.55 + 0.04), 0.045, 0.03, 6)
    # two clamps holding the spar to the wing (at the shoulder and the elbow)
    for c, bn in ((w0, 'wing0' + s), (w1, 'wing1' + s)):
        box(b.P('clamp' + s, COL['metal'], bn), c[0] - 0.05, c[0] + 0.05, c[1] - 0.02, c[1] + 0.17, c[2] - 0.05, c[2] + 0.12)
    # the strut from the saddle's side up to the spar's middle (it moves with the shoulder)
    mid = ((w0[0] + w1[0]) / 2, (w0[1] + w1[1]) / 2 + 0.14, (w0[2] + w1[2]) / 2 + 0.05)
    tube(b.P('strut' + s, COL['spar'], lambda p, s=s: {'body': 0.5, 'wing0' + s: 0.5}), (sx * 0.36, 2.3, -0.05), mid, 0.03, 0.025, 5)
    # the canvas panel over the membrane, from behind the spar back toward the trailing edge, arm to hand; a darker
    # hem along its back edge
    def w_cv(p, a=w1[0], s=s):
        k = smooth(abs(a) - 0.3, abs(a) + 0.3, abs(p[0]))
        return {kk: v for kk, v in (('wing0' + s, 1 - k), ('wing1' + s, k)) if v > 1e-4}
    x0, x1 = w0[0] + sx * 0.15, w1[0] + (w2[0] - w1[0]) * 0.5
    zs = lambda x: (w0[2] + (w1[2] - w0[2]) * min(1, max(0, (x - w0[0]) / (w1[0] - w0[0] or 1))))
    rows = []
    for k in range(5):
        x = x0 + (x1 - x0) * k / 4
        zf = zs(x) - 0.02
        rows.append([(x, w0[1] + 0.07, zf), (x, w0[1] + 0.07, zf - 0.55)])
    pc = b.P('canvas' + s, COL['canvas'], w_cv)
    for k in range(4):   # a strip of quads: front edge to back edge, shoulder to hand (both faces: a single sheet)
        a0, a1 = rows[k]; b0, b1 = rows[k + 1]
        for quad in ((a0, b0, b1, a1), (a0, a1, b1, b0)):
            loft(pc, [[quad[0], quad[1]], [quad[3], quad[2]]])
    tube(b.P('hem' + s, COL['canvasEdge'], w_cv), (x0, w0[1] + 0.07, zs(x0) - 0.57), (x1, w0[1] + 0.07, zs(x1) - 0.57), 0.02, 0.02, 4)

os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
tris = b.export(OUT)
d = json.load(open(OUT))
d['skel'] = skel
json.dump(d, open(OUT, 'w'), separators=(',', ':'))
print('harness tris', tris)
if BLEND:
    os.makedirs(os.path.dirname(os.path.abspath(BLEND)), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(BLEND))
