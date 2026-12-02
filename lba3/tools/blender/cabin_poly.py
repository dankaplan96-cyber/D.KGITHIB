# ORDER-102 (the user: "the inside looks very bad too"): the spaceship's cabin, seen for a few seconds in the flight film
# (src/game/travelfilm.js, src/game/shipcabin.js), rebuilt in Blender to fit the saucer it is inside: ROUND, not a box.
#   - a round deck (a grille ring round the engine, a dark rim), a curved wall with oval windows in brass rims, a red
#     padded skirting and a brass rail; a domed ceiling of cream panels on eight ribs rising to a ring of light;
#   - the cockpit at the nose (+z): a curved console with sloping screens and two pilots' seats facing forward under the
#     two nose windows;
#   - the passengers' curved bench of deep red seats round the back, facing in; two more by the right side;
#   - the engine's well in the middle with a teal railing (its glowing glass column stays in code: it glows and moves);
#   - the hatch on the right (+x), as on the outside: a dark round-topped door, a yellow-and-black sill.
# The light is BAKED into the vertex colours (Cycles: warm light from the ceiling's ring, a cool glow off the screens,
# the engine's blue from the middle): the cabin reads lit with no lamp in the game (a new light recompiles every material).
#   blender -b --factory-startup -P tools/blender/cabin_poly.py -- <out.json> [<work.blend>] [--nobake]
# Output: poly JSON (unindexed triangles, normals, vertex colours, bone `root`) drawn as ONE unlit mesh (vertex colours),
# and `spots`: the seats, the windows, the stand by window 1, the steward's spot, the hatch, the engine (for shipcabin.js).
import json, math, os, sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lbapoly import Builder, loft, tube, box, sphere  # noqa: E402

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
NOBAKE = '--nobake' in args
args = [a for a in args if not a.startswith('--')]
OUT = args[0]
BLEND = args[1] if len(args) > 1 else None

R, WH, CR = 3.1, 2.2, 0.62   # the wall's radius, its height, the ceiling's rise to the crown
COL = {
    'deck': '#4a4e58', 'grille': '#7c8088', 'rim': '#2a2e36', 'wall': '#f2d896', 'wallLow': '#e8c47e', 'skirt': '#7a1410',
    'brass': '#c89a48', 'ceil': '#f8e6b0', 'rib': '#b88a40', 'crown': '#fff2c0', 'console': '#2a5a7a', 'screen': '#7fd8ff',
    'seat': '#b8261e', 'seatDark': '#7a1410', 'teal': '#2f6f74', 'dark': '#2a2e36', 'yellow': '#e8c040', 'black': '#1a1a1e',
    'red': '#ff5a3a',
}
NS = 48   # segments round

bpy.ops.wm.read_factory_settings(use_empty=True)
b = Builder('shipcabin', {'root': {'p': [0, 0, 0], 'parent': None}})
at = lambda r, phi, y=0.0: (r * math.sin(phi), y, r * math.cos(phi))   # phi from the nose (+z) toward +x
D = math.radians


def circ(r, y, n=NS):
    return [(r * math.sin(2 * math.pi * i / n), y, r * math.cos(2 * math.pi * i / n)) for i in range(n)]


def inward(rings):   # (a loft seen from inside: its faces turned to face the middle)
    return [list(reversed(r)) for r in rings]


# ---- the deck: the dark rim, the grille ring round the engine's well, the well's dark floor
loft(b.P('deck', COL['deck'], 'root', 30), [circ(R, 0.0), circ(1.25, 0.0)])
loft(b.P('grille', COL['grille'], 'root', 30), [circ(1.25, 0.004), circ(0.82, 0.004)])
loft(b.P('rim', COL['rim'], 'root', 30), [circ(0.82, 0.004), circ(0.01, 0.004)])
# ---- the wall (seen from inside), rows so the baked light can vary up it: a red skirting, cream above, a brass rail
rows = [(0.0, COL['skirt']), (0.28, COL['skirt']), (0.3, COL['wallLow']), (0.9, COL['wallLow']), (0.96, COL['brass']), (1.02, COL['brass']), (1.08, COL['wall']), (1.6, COL['wall']), (WH, COL['wall'])]
for (ya, ca), (yb, cb) in zip(rows, rows[1:]):
    loft(b.P('wall', ca, 'root', 40), inward([circ(R, ya), circ(R - (0.04 if yb > 0.95 and yb < 1.05 else 0.0), yb)]))
# ---- the ceiling: from the wall's top to the crown's ring (cream panels), the ribs over it, the crown's glowing ring
cz = [(R, WH), (R - 0.5, WH + 0.28), (R - 1.2, WH + 0.48), (1.6, WH + 0.58), (0.95, WH + CR)]
loft(b.P('ceil', COL['ceil'], 'root', 40), inward([circ(r, y) for r, y in cz]))
loft(b.P('crown', COL['crown'], 'root', 40), inward([circ(0.95, WH + CR), circ(0.85, WH + CR + 0.02), circ(0.01, WH + CR + 0.04)]))
for i in range(8):
    p = D(22.5 + i * 45)
    for (ra, ya), (rb, yb) in zip(cz, cz[1:]):
        tube(b.P('rib', COL['rib'], 'root', 40), at(ra - 0.04, p, ya - 0.03), at(rb - 0.04, p, yb - 0.03), 0.045, 0.045, 5)
# ---- the windows: oval brass rims on the wall (the view in them is code's: shipcabin.js draws the sky there)
WY, RX, RY = 1.5, 0.5, 0.3
WIN = [D(-120), D(-60), D(120), D(60), D(-22), D(22)]   # 0 left back, 1 left front, 2 right back, 3 right front, 4/5 the nose
for p in WIN:
    c, nx, nz = at(R - 0.02, p, WY), -math.sin(p), -math.cos(p)   # (n: the wall's inward normal)
    tx, tz = -nz, nx
    ringo = [(c[0] + tx * math.cos(t) * (RX + 0.07), WY + math.sin(t) * (RY + 0.07), c[2] + tz * math.cos(t) * (RX + 0.07)) for t in [2 * math.pi * k / 20 for k in range(20)]]
    ringi = [(c[0] + tx * math.cos(t) * RX + nx * 0.05, WY + math.sin(t) * RY, c[2] + tz * math.cos(t) * RX + nz * 0.05) for t in [2 * math.pi * k / 20 for k in range(20)]]
    loft(b.P('winRim', COL['brass'], 'root', 30), [ringo, ringi])
# ---- the cockpit: a curved console across the nose (its top sloping toward the pilots, screens on it), two seats
def console_ring(r, y, a0, a1, n=14):
    return [at(r, a0 + (a1 - a0) * k / n, y) for k in range(n + 1)]


A0, A1 = D(-48), D(48)
front = [console_ring(2.55, 0.0, A0, A1), console_ring(2.55, 0.78, A0, A1), console_ring(2.2, 0.95, A0, A1), console_ring(2.05, 0.9, A0, A1), console_ring(2.05, 0.0, A0, A1)]
cs = b.P('console', COL['console'], 'root', 35)
vs, fs = [], []
for rr in front:
    vs += rr
m = len(front[0])
for j in range(len(front) - 1):
    for i in range(m - 1):
        a, c_ = j * m + i, (j + 1) * m + i
        fs.append([a, a + 1, c_ + 1, c_])
cs.add(vs, fs)
for p in (D(-30), D(-10), D(10), D(30)):   # screens on the sloping top
    c = at(2.36, p, 0.885)
    nx, nz = -math.sin(p), -math.cos(p)
    tx, tz = -nz, nx
    up = 0.5
    q = [(c[0] + tx * sx * 0.2 + nx * 0.005, 0.885 + sy * 0.07 + 0.01, c[2] + tz * sx * 0.2 + nz * 0.005 + sy * 0.0) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    b.P('screen', COL['screen'], 'root', 30).add(q, [[0, 1, 2, 3]])
for p in (D(-40), D(40)):   # the red warning lights at the console's ends
    sphere(b.P('lamp', COL['red'], 'root', 60), at(2.3, p, 0.98), 0.05, 8, 6)


def seat(x, z, a, col=COL['seat'], dark=COL['seatDark']):
    # a padded seat facing a (0 = +z): its cushion, its back, a seam on the back
    ca, sa = math.cos(a), math.sin(a)
    def pt(lx, y, lz):   # local (x across, z forward) → world
        return (x + lx * ca + lz * sa, y, z - lx * sa + lz * ca)
    sp = b.P('seat', col, 'root', 40)
    for (lx0, lx1, y0, y1, lz0, lz1) in ((-0.33, 0.33, 0.0, 0.42, -0.28, 0.3), (-0.33, 0.33, 0.42, 1.0, -0.36, -0.18)):
        cs8 = [pt(lx, y, lz) for lx in (lx0, lx1) for y in (y0, y1) for lz in (lz0, lz1)]
        # (a box from its 8 corners: x0y0z0, x0y0z1, x0y1z0, x0y1z1, x1y0z0, x1y0z1, x1y1z0, x1y1z1)
        sp.add(cs8, [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]])
    for k in range(3):
        yy = 0.55 + k * 0.15
        b.P('seatSeam', dark, 'root', 30).add([pt(-0.3, yy, -0.175), pt(0.3, yy, -0.175), pt(0.3, yy + 0.015, -0.175), pt(-0.3, yy + 0.015, -0.175)], [[0, 1, 2, 3]])


face_in = lambda x, z: math.atan2(-x, -z)   # (a seat at (x, z) turned to the middle)
SEATS = []
for p in (D(155), D(180), D(205)):          # 0, 1, 2: the back's bench, facing the nose
    x, _, z = at(2.55, p)
    SEATS.append((x, z, face_in(x, z)))
for p in (D(-130), D(-150)):                # 3, 4: the left side's back half
    x, _, z = at(2.55, p)
    SEATS.append((x, z, face_in(x, z)))
for p in (D(150), D(125)):                  # 5, 6: the right side (6 nearer the front, by the right front window)
    x, _, z = at(2.55, p)
    SEATS.append((x, z, face_in(x, z)))
for x, z, a in SEATS:
    seat(x, z, a)
PILOTS = [(-0.75, 1.55, 0.0), (0.75, 1.55, 0.0)]
for x, z, a in PILOTS:
    seat(x, z, a, '#2a5a7a', '#12283a')
# ---- the engine's well: a dark collar, a teal railing (its glass column is code's)
loft(b.P('well', COL['dark'], 'root', 30), [circ(0.82, 0.0), circ(0.82, 0.12), circ(0.74, 0.12)])
for y in (0.55, 1.0):
    loft(b.P('rail', COL['teal'], 'root', 40), [circ(1.06, y - 0.03, 32), circ(1.09, y, 32), circ(1.06, y + 0.03, 32), circ(1.03, y, 32)])
for i in range(8):
    tube(b.P('rail', COL['teal'], 'root', 40), at(1.06, D(i * 45), 0.0), at(1.06, D(i * 45), 1.0), 0.028, 0.028, 5)
# ---- the hatch on the right (+x): a dark round-topped door on the wall, its sill in yellow and black
HP = D(90)
hc = at(R - 0.03, HP)
door = b.P('hatch', COL['dark'], 'root', 30)
dv = []
for k in range(13):
    t = math.pi * k / 12
    dv.append((hc[0], 1.75 + math.sin(t) * 0.5, hc[2] + math.cos(t) * 0.5))
dv += [(hc[0], 0.0, hc[2] - 0.5), (hc[0], 0.0, hc[2] + 0.5)]
door.add(dv, [[13] + list(range(12, -1, -1)) + [14]])
for k in range(6):
    z0_, z1_ = hc[2] - 0.5 + k / 6, hc[2] - 0.5 + (k + 1) / 6
    b.P('sill', COL['yellow'] if k % 2 == 0 else COL['black'], 'root', 30).add([(hc[0] - 0.32, 0.012, z0_), (hc[0] - 0.32, 0.012, z1_), (hc[0], 0.012, z1_), (hc[0], 0.012, z0_)], [[0, 1, 2, 3]])

os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
tris = b.export(OUT)
d = json.load(open(OUT))

# ---- the light, baked into the colours: a mesh from the triangles (per corner), lights, Cycles' diffuse bake
if not NOBAKE:
    P, C = d['pos'], d['col']
    nT = len(P) // 9
    me = bpy.data.meshes.new('cabin')
    verts = [tuple(P[3 * i:3 * i + 3]) for i in range(nT * 3)]
    # (Blender is z-up: game (x, y, z) → Blender (x, -z, y))
    me.from_pydata([(v[0], -v[2], v[1]) for v in verts], [], [(3 * t, 3 * t + 1, 3 * t + 2) for t in range(nT)])
    me.update()
    base = me.color_attributes.new('base', 'FLOAT_COLOR', 'CORNER')
    for t in range(nT):
        for j in range(3):
            k = 3 * t + j
            cc = [(c / 255.0) ** 2.2 for c in C[3 * k:3 * k + 3]]
            base.data[k].color = (cc[0], cc[1], cc[2], 1.0)
    lit = me.color_attributes.new('lit', 'FLOAT_COLOR', 'CORNER')
    me.color_attributes.active_color = lit
    ob = bpy.data.objects.new('cabin', me); bpy.context.scene.collection.objects.link(ob)
    mat = bpy.data.materials.new('m'); mat.use_nodes = True
    nt = mat.node_tree; bsdf = nt.nodes['Principled BSDF']; attr = nt.nodes.new('ShaderNodeAttribute'); attr.attribute_name = 'base'
    nt.links.new(attr.outputs['Color'], bsdf.inputs['Base Color']); bsdf.inputs['Roughness'].default_value = 0.8
    me.materials.append(mat)
    def light(name, kind, loc, energy, color, size=0.5):
        L = bpy.data.lights.new(name, kind); L.energy = energy; L.color = color
        if kind == 'AREA': L.size = size
        if kind == 'POINT': L.shadow_soft_size = size
        o = bpy.data.objects.new(name, L); o.location = (loc[0], -loc[2], loc[1]); bpy.context.scene.collection.objects.link(o)
        return o
    light('crown', 'POINT', (0, WH + CR - 0.15, 0), 260, (1.0, 0.86, 0.62), 0.6)           # the ceiling's ring: warm, over all
    for p in (D(-90), D(90), D(180)):
        x, _, z = at(R - 0.5, p, WH - 0.1)
        light('sconce', 'POINT', (x, WH - 0.1, z), 45, (1.0, 0.8, 0.55), 0.25)              # warm sconces high on the wall
    light('console', 'POINT', (0, 1.15, 2.1), 70, (0.5, 0.85, 1.0), 0.5)                    # the screens' cool glow on the pilots
    light('engine', 'POINT', (0, 1.2, 0), 90, (0.55, 0.9, 1.0), 0.3)                        # the engine column's blue
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 48
    if sc.world is None: sc.world = bpy.data.worlds.new('w')
    sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.15
    for o in sc.objects: o.select_set(False)
    ob.select_set(True); bpy.context.view_layer.objects.active = ob
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT', 'COLOR'}, target='VERTEX_COLORS')
    out = []
    for k in range(nT * 3):
        c = lit.data[k].color
        # (linear → the file's sRGB; a gentle lift so the shade never goes to black: an interior reads by its colours)
        out += [max(0, min(255, int(round(255 * (min(1.0, c[i] * 1.15 + 0.02) ** (1 / 2.2)))))) for i in range(3)]
    d['col'] = out
    d['baked'] = True

d['spots'] = {
    'seats': [[round(x, 3), round(z, 3), round(a, 4)] for x, z, a in SEATS],
    'pilots': [[x, z, a] for x, z, a in PILOTS],
    'windows': [[round(at(R - 0.07, p)[0], 3), WY, round(at(R - 0.07, p)[2], 3), round(math.atan2(math.sin(p), math.cos(p)), 4)] for p in WIN],
    'win': {'rx': RX, 'ry': RY, 'r': R},
    'hatch': [round(hc[0], 3), round(hc[2], 3)],
    'engine': [0.0, 0.0], 'height': WH + CR,
}
json.dump(d, open(OUT, 'w'), separators=(',', ':'))
print('shipcabin tris', tris, 'baked' if not NOBAKE else 'not baked')
if BLEND:
    os.makedirs(os.path.dirname(os.path.abspath(BLEND)), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(BLEND))
