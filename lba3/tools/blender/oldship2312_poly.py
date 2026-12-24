"""The Esmers' old transport on its pad in the Temple of Bù's ship hall (src/game/temple161.js, `bu_ship`): our own ship,
no original mesh. 6.6 x 7.9 x 4.2 m. The script is the source; the .blend beside it is written by it.
Front (the cockpit) at -y, the hatch and its ramp on +x, as the room's doorway asks. Twelve years parked: a corner on a
stack of temple stones where a leg gave way, a tail panel gone to the ribs, faded lilac, dust on its back.
    python oldship2312_poly.py OUTDIR
"""
import math
import os
import sys

import bpy  # noqa: F401
import bmesh  # noqa: E402
sys.path.insert(0, os.environ.get('MESHKIT') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../.claude/skills/blender-mesh/scripts'))
from meshkit import Mesh, box_collider, finish, reset, shade, spot  # noqa: E402

OUT = sys.argv[-1]
HULL, DARK, LILAC, BRASS, IRON, RUST = '#8b9aa0', '#39434b', '#8f78ab', '#c49a4c', '#4c5157', '#8a5a40'
DUST, PANE = '#a39c86', '#23414f'
reset()
N = 16
# y, half width, top, bottom (heights from the ground), a fat beetle: heavy shoulders, a blunt nose, a tucked tail
RINGS = [(-3.75, 0.75, 1.95, 1.25), (-3.45, 1.35, 2.25, 1.05), (-2.6, 1.95, 2.65, 0.9), (-1.5, 2.35, 3.05, 0.82), (-0.75, 2.5, 3.25, 0.8),
         (0.75, 2.5, 3.3, 0.8), (1.6, 2.35, 3.2, 0.86), (2.5, 1.95, 2.95, 1.0), (3.2, 1.4, 2.6, 1.2), (3.6, 0.85, 2.25, 1.45)]


def ring(y, w, t, b, k=1.0):
    mid, up, dn, out = b + (t - b) * 0.42, t - (b + (t - b) * 0.42), (t - b) * 0.42, []
    for i in range(N):
        a = 2 * math.pi * (i + 0.5) / N
        c, s = math.cos(a), math.sin(a)
        p = 0.78   # (squarer than an ellipse: a carrier, not an egg)
        out.append((math.copysign(abs(c) ** p, c) * w * k, y, mid + math.copysign(abs(s) ** p, s) * (up if s > 0 else dn) * k))
    return out


m = Mesh('metal')
hull = m.loft([ring(*r) for r in RINGS])
bmesh.ops.recalc_face_normals(m.bm, faces=m.bm.faces)
m.bm.normal_update()
gone = []
for f in hull:
    c, n = f.calc_center_median(), f.normal
    col = shade(HULL, 0.94 + 0.12 * ((int((c.y + 9) * 1.3) * 7 + int((c.z + 9) * 2.1) * 5) % 5) / 4)
    if c.z < 1.35 and n.z < 0.1:
        col = shade(DARK, 1.15)
    elif 1.35 <= c.z < 1.95 and abs(n.x) > 0.6 and not (c.x > 0 and abs(c.y) < 0.8):
        col = shade(LILAC, 0.95 if int(c.y * 2) % 2 else 1.05)
    if n.z > 0.8 and c.y > -1.0:   # (years of the temple's dust on its back; it lies on no steep side)
        col = shade(DUST, 0.93 + 0.07 * (int(c.y * 3 + c.x * 2) % 3)) if n.z > 0.93 else shade(HULL, 0.9)
    if c.x < -1.9 and 0.8 < c.y < 1.6 and 1.9 < c.z < 2.8:
        col = '#a8794a'   # (a patch from another ship)
    m.paint([f], col)
    if c.x > 1 and 1.6 < c.y < 2.5 and 1.9 < c.z < 2.7:
        gone.append(f)
    if c.x > 0 and c.y < -1.6 and c.y > -2.6 and 1.3 < c.z < 1.9:
        m.paint([f], RUST)
# plates: each a little proud of its seams
plates = [f for f in hull if f not in gone and f.calc_area() > 0.25 and abs(f.normal.y) < 0.8]
m.inset(plates, 0.022, 0.02)
# the lost tail panel: a hole to the ribs
m.paint(m.inset(gone, 0.05, -0.28), '#15191c')
for f in list(gone):
    c, n = f.calc_center_median(), f.normal
    for d in (-0.22, 0.0, 0.22):
        m.paint(m.box((0.07, 0.05, 0.75), at=(c.x + n.x * 0.2, c.y + d, c.z - 0.36), rot=(0, -0.42, 0)), RUST)
# a keel band and the nose's bumper
m.paint(m.loft([ring(-3.05, 1.68, 2.46, 0.97, 1.05), ring(-2.87, 1.8, 2.54, 0.94, 1.05)]), BRASS)
m.paint(m.loft([ring(2.75, 1.78, 2.83, 1.08, 1.05), ring(2.93, 1.64, 2.74, 1.12, 1.05)]), IRON)

# the cockpit: a bubble of six panes in brass ribs, set into the shoulders
CY, CZ = -1.75, 2.62
dome = [(1.18, 0.0), (1.13, 0.4), (0.9, 0.78), (0.5, 1.02), (0.12, 1.1)]
pane = m.lathe(dome, n=8, at=(0, CY, CZ))
m.paint(pane, PANE)
for f in pane:
    n = f.normal
    if n.x > 0.2 and n.z > 0.4:
        m.paint([f], shade(PANE, 1.9))   # (the sky's light on the panes toward the pad's lamps)
m.paint(m.lathe([(1.28, -0.12), (1.32, 0.05), (1.2, 0.14)], n=12, at=(0, CY, CZ)), BRASS)
for i in range(4):
    a = math.pi * i / 4
    pts = [(math.cos(a) * r * 1.02, CY + math.sin(a) * r * 1.02, CZ + z * 1.02) for r, z in dome[:4]]
    other = [(-math.cos(a) * r * 1.02, CY - math.sin(a) * r * 1.02, CZ + z * 1.02) for r, z in reversed(dome[:4])]
    m.paint(m.sweep(pts + other, 0.045, n=4), BRASS)
m.paint(m.lathe([(0.52, 1.02), (0.5, 1.09), (0.2, 1.17)], n=8, at=(0, CY, CZ)), BRASS)   # (the ribs meet under a cap)

# the engines: two pods on stub wings
for s in (-1, 1):
    m.paint(m.loft([[(s * 1.7, y, z) for y, z in ((1.1, 1.75), (2.7, 1.75), (2.7, 2.05), (1.1, 2.1))], [(s * 2.75, y, z) for y, z in ((1.35, 1.72), (2.6, 1.72), (2.6, 1.95), (1.35, 1.98))]]), shade(HULL, 0.85))
    x, z = s * 2.85, 1.85
    pod = m.lathe([(0.34, -1.05), (0.56, -0.95), (0.66, -0.4), (0.66, 0.35), (0.5, 0.95), (0.42, 1.0)], n=12, at=(x, 2.05, z), rot=(-math.pi / 2, 0, 0))
    m.paint(pod, shade(HULL, 0.98))
    m.paint([f for f in pod if abs(f.calc_center_median().y - 2.05) < 0.3], shade(LILAC, 0.95))
    m.paint(m.lathe([(0.42, 0.0), (0.42, 0.16), (0.3, 0.17), (0.2, -0.05)], n=12, at=(x, 1.02, z), rot=(math.pi / 2, 0, 0)), BRASS)   # intake
    m.paint(m.lathe([(0.36, 0.0), (0.54, 0.34), (0.45, 0.35), (0.28, 0.08)], n=12, at=(x, 2.98, z), rot=(-math.pi / 2, 0, 0)), DARK)   # nozzle
# the fin, an aerial bent by something that fell on it
m.paint(m.loft([[(-0.1, 1.35, 3.1), (0.1, 1.35, 3.1), (0.1, 3.25, 2.4), (-0.1, 3.25, 2.4)], [(-0.05, 2.75, 4.05), (0.05, 2.75, 4.05), (0.05, 3.6, 4.0), (-0.05, 3.6, 4.0)]]), LILAC)
m.paint(m.sweep([(-0.9, 0.4, 3.1), (-0.95, 0.4, 3.75), (-1.0, 0.4, 3.95), (-1.35, 0.4, 4.05)], 0.035, n=5), IRON)
m.paint(m.lathe([(0.09, -0.08), (0.1, 0.06), (0.03, 0.1)], n=6, at=(-1.38, 0.4, 4.04)), BRASS)

# the hatch: a heavy frame out of the hull, dark inside, its ramp let down on two stays
FX = 2.72
for y in (-0.82, 0.82):
    m.paint(m.box((0.75, 0.22, 2.0), at=(FX - 0.3, y, 0.95)), DARK)
m.paint(m.box((0.84, 1.98, 0.26), at=(FX - 0.3, 0, 2.86)), DARK)
m.paint(m.box((0.84, 1.98, 0.18), at=(FX - 0.3, 0, 0.8)), DARK)
m.paint(m.box((0.05, 1.5, 1.95), at=(FX - 0.13, 0, 0.95)), '#11161a')
for y in (-0.72, 0.72):
    m.paint(m.box((0.06, 0.07, 1.9), at=(FX + 0.09, y * 1.13, 1.0)), BRASS)
x0, z0, x1, z1 = FX + 0.05, 0.94, 4.15, 0.04
for y0, y1, lift, col in ((-0.62, 0.62, 0.0, IRON), (-0.74, -0.6, 0.09, DARK), (0.6, 0.74, 0.09, DARK)):
    m.paint(m.loft([[(x, y0, z - 0.04), (x, y1, z - 0.04), (x, y1, z + 0.05 + lift), (x, y0, z + 0.05 + lift)] for x, z in ((x0, z0), (x1, z1))]), col)
for k in range(5):
    t = (k + 0.7) / 5.4
    m.paint(m.box((0.07, 1.16, 0.05), at=(x0 + (x1 - x0) * t, 0, z0 + (z1 - z0) * t + 0.04)), shade(IRON, 1.35))
for y in (-0.69, 0.69):
    m.paint(m.sweep([(FX + 0.05, y, 2.2), (3.6, y, 0.52)], 0.025, n=4), IRON)

# portholes
for s, ys in ((1, (-1.45,)), (-1, (-1.45, -0.4, 0.65))):
    for y in ys:
        w = 2.33 if y < -1 else 2.46
        m.paint(m.lathe([(0.25, 0), (0.25, 0.1), (0.17, 0.1), (0.15, 0.03)], n=8, at=(s * (w - 0.06), y, 2.22), rot=(0, s * math.radians(78), 0)), BRASS)
        m.paint(m.lathe([(0.17, 0), (0.16, 0.05)], n=8, at=(s * (w - 0.05), y, 2.22), rot=(0, s * math.radians(78), 0)), PANE)

# three legs down, the fourth gave way
for sx, sy in ((-1, -1), (1, -1), (-1, 1)):
    x, y = sx * 1.55, sy * 1.95
    m.paint(m.sweep([(x * 0.72, y * 0.9, 1.25), (x * 1.12, y * 1.05, 0.12)], lambda t: 0.15 - 0.05 * t, n=6), IRON)
    m.paint(m.sweep([(x * 0.55, y * 0.62, 1.05), (x * 1.02, y * 1.0, 0.45)], 0.05, n=5), BRASS)
    m.paint(m.lathe([(0.42, 0.0), (0.42, 0.08), (0.2, 0.2)], n=8, at=(x * 1.14, y * 1.06, 0)), DARK)
m.paint(m.sweep([(1.35, 1.75, 1.2), (1.95, 2.35, 0.75), (2.45, 2.2, 0.1)], 0.09, n=5), RUST)   # (the broken one, folded under)
m.done('ship', HULL)

# the temple's own stones under that corner
st = Mesh('stone')
for (w, d, h, x, y, z, r) in ((1.25, 0.95, 0.42, 1.2, 1.95, 0.0, 0.1), (1.05, 0.85, 0.36, 1.16, 1.92, 0.42, -0.16), (0.85, 0.7, 0.3, 1.2, 1.9, 0.78, 0.22)):
    st.paint(st.box((w, d, h), at=(x, y, z), rot=(0, 0, r)), shade('#9a8d74', 0.9 + z * 0.15))
st.bevel(0.03)
st.done('props', '#9a8d74')
# one lamp over the hatch still burns: the way in
gl = Mesh('glass')
gl.paint(gl.lathe([(0.05, 0), (0.11, 0.07), (0.1, 0.17), (0.03, 0.21)], n=8, at=(FX + 0.16, 0, 2.93), rot=(0, math.pi / 2, 0)), '#ffd890')
gl.done('lamp', '#ffd890')

box_collider((4.9, 7.0, 3.2), at=(0, 0, 0))
spot('hatch', (4.15, 0, 0))
spot('lamp', (FX + 0.35, 0, 2.95))
finish('oldship', out=OUT + '/oldship2312.json', blend=OUT + '/oldship2312.blend', png=OUT + '/oldship.png', budget=3000)
