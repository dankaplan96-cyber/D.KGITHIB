# ORDER-102 (P253, the new player: "man, the UFO is ugly"; the user: rebuild it, inside too): the Esmers' shuttle, the
# Project's spaceship, rebuilt in Blender. Our own design in LBA2's spirit (the original's shuttles read for numbers only
# before: about 4 m tall and 7 m across, a red base, a pale band, a gold upper hull, a blue glass canopy on top, a short
# fin, four landing legs). What it gains over the code-built one (8-sided lathes):
#   - a round, smooth hull (32 sides), its profile drawn: a rounded red belly, a proud pale band round the rim, a gold
#     upper hull rising to the canopy's collar;
#   - panel seams (rings and eight meridians, a darker hex: the hull reads as plates);
#   - a readable cockpit: the canopy's collar, four frame ribs over the glass (the glass itself stays the game's glowing
#     material, src/game/shuttle.js), a sensor bar on the nose;
#   - landing gear that reads as gear: a strut from the belly, a knee, a piston, a lower leg and a wide pad, on four legs;
#   - a hatch in the side (+x) with a yellow-and-black sill, two step plates under it; a fin at the back with a stripe.
#   blender -b --factory-startup -P tools/blender/shuttle_poly.py -- <out.json> [<work.blend>] [--flying]
# Output: the cast's poly JSON (unindexed triangles, normals, vertex colours, one bone `root`): drawn as ONE static mesh
# in one material (vertex colours). The running lights, the canopy's glass and the engine's glow under it stay in code
# (they glow). Game axes: +y up, the nose toward +z, metres; origin on the ground at its centre.
import json, math, os, sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lbapoly import Builder, loft, tube, box, sphere  # noqa: E402

args = [a for a in (sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])]
FLY = '--flying' in args
args = [a for a in args if not a.startswith('--')]
OUT = args[0]
BLEND = args[1] if len(args) > 1 else None

COL = {
    'red': '#b82a24', 'redDark': '#8a1e1a', 'band': '#f2dcae', 'bandDark': '#c8b088', 'gold': '#e8b04a', 'goldDark': '#b8862e',
    'steel': '#8a8a90', 'steelDark': '#5e5e66', 'pad': '#e88a64', 'collar': '#6e7078', 'hatch': '#7a1c18', 'yellow': '#f2c430',
    'black': '#2a2a2e', 'sensor': '#3a4a5a', 'stripe': '#f2dcae',
}
N = 32
G0 = 0.12 if FLY else 0.78   # the hull's lowest point over the ground (legs down) or over the craft's origin (legs up)

bpy.ops.wm.read_factory_settings(use_empty=True)
b = Builder('esmershuttle', {'root': {'p': [0, 0, 0], 'parent': None}})


def circ(r, y, n=N, a0=0.0):
    return [(r * math.sin(a0 + 2 * math.pi * i / n), y, r * math.cos(a0 + 2 * math.pi * i / n)) for i in range(n)]


def lathe(part, prof, cap0=False, cap1=False, n=N):
    loft(part, [circ(r, G0 + y, n) for r, y in prof], cap_bottom=cap0, cap_top=cap1)


# the hull's profile (r, y over G0): the belly, the band, the upper hull to the canopy's collar
BELLY = [(0.35, 0.0), (1.2, 0.04), (2.1, 0.16), (2.8, 0.36), (3.2, 0.62), (3.38, 0.86)]
BAND = [(3.38, 0.86), (3.47, 0.93), (3.49, 1.02), (3.46, 1.1), (3.38, 1.14)]
UPPER = [(3.38, 1.14), (3.2, 1.38), (2.85, 1.66), (2.35, 1.9), (1.8, 2.06), (1.42, 2.13)]
COLLAR = [(1.42, 2.13), (1.46, 2.2), (1.4, 2.26), (1.3, 2.27)]


def r_at(prof, y):
    for (ra, ya), (rb, yb) in zip(prof, prof[1:]):
        if ya <= y <= yb:
            return ra + (rb - ra) * (y - ya) / ((yb - ya) or 1)
    return prof[-1][0]


lathe(b.P('belly', COL['red'], 'root', 60), BELLY, cap0=True)
lathe(b.P('band', COL['band'], 'root', 60), BAND)
lathe(b.P('upper', COL['gold'], 'root', 60), UPPER)
lathe(b.P('collar', COL['collar'], 'root', 40), COLLAR, cap1=True)

# seams: thin rings a hair proud of the hull, darker; and eight meridians on the gold and on the red
def seam_ring(prof, y, col, w=0.018, off=0.012):
    r = r_at(prof, y)
    loft(b.P('seam', col, 'root', 40), [circ(r + off, G0 + y - w), circ(r + off * 1.6, G0 + y), circ(r + off, G0 + y + w)])


for y in (0.36, 0.62):
    seam_ring(BELLY, y, COL['redDark'])
for y in (1.38, 1.66, 1.9):
    seam_ring(UPPER, y, COL['goldDark'])


def meridian(prof, a, y0, y1, col, hw=0.02, off=0.012, n=6):
    pts = []
    for k in range(n + 1):
        y = y0 + (y1 - y0) * k / n
        r = r_at(prof, y) + off
        pts.append((r, y))
    # a strip along the hull at bearing a: its two edges and a raised middle (as details93's strip)
    ca, sa = math.cos(a), math.sin(a)
    vs, fs = [], []
    for r, y in pts:
        cx, cz = r * sa, r * ca
        tx, tz = ca, -sa   # (across the meridian)
        vs += [(cx - tx * hw, G0 + y, cz - tz * hw), (cx + tx * hw, G0 + y, cz + tz * hw), (cx + sa * 0.006, G0 + y, cz + ca * 0.006)]
    for i in range(n):
        p, q = 3 * i, 3 * (i + 1)
        fs += [[p, q, q + 2, p + 2], [p + 2, q + 2, q + 1, p + 1]]
    b.P('seam', col, 'root', 40).add(vs, fs)


for i in range(8):
    a = (i + 0.5) * math.pi / 4
    meridian(UPPER, a, 1.16, 2.1, COL['goldDark'])
    if abs(math.sin(a) - 1) > 0.3:   # (not through the hatch, on +x)
        meridian(BELLY, a, 0.2, 0.84, COL['redDark'])

# the cockpit: four frame ribs over the canopy's glass (its dome: r 1.3 at the collar's top, to 0.62 m over it)
def dome(t):   # t 0..1 from the collar up to the top: (r, y over the collar)
    return 1.3 * math.cos(t * math.pi / 2) ** 0.9, 0.62 * math.sin(t * math.pi / 2)


for i in range(4):
    a = i * math.pi / 2 + math.pi / 4
    pts = []
    for k in range(7):
        r, y = dome(k / 6 * 0.9)
        pts.append((math.sin(a) * (r + 0.03), G0 + 2.27 + y + 0.03, math.cos(a) * (r + 0.03)))
    for p, q in zip(pts, pts[1:]):
        tube(b.P('rib', COL['steelDark'], 'root', 40), p, q, 0.035, 0.035, 6)
sphere(b.P('rib', COL['steelDark'], 'root', 40), (0, G0 + 2.27 + 0.62 * math.sin(0.9 * math.pi / 2) + 0.05, 0), 0.08, 8, 5)
# the nose's sensor bar (the craft's front, +z) on the band
box(b.P('sensor', COL['sensor'], 'root', 30), -0.42, 0.42, G0 + 0.95, G0 + 1.03, 3.46, 3.53)

# the hatch on +x: a darker door panel set in the belly, a yellow-and-black sill, two step plates under it
def hull_patch(prof, a0, a1, y0, y1, col, off, na=6, ny=4):
    vs, fs = [], []
    for j in range(ny + 1):
        y = y0 + (y1 - y0) * j / ny
        r = r_at(prof, y) + off
        for i in range(na + 1):
            a = a0 + (a1 - a0) * i / na
            vs.append((r * math.sin(a), G0 + y, r * math.cos(a)))
    for j in range(ny):
        for i in range(na):
            p = j * (na + 1) + i
            fs.append([p, p + 1, p + na + 2, p + na + 1])
    b.P('hatch', col, 'root', 30).add(vs, fs)


AH = math.pi / 2
hull_patch(BELLY, AH - 0.17, AH + 0.17, 0.3, 0.82, COL['hatch'], 0.012)
for k in range(6):   # the sill: alternating yellow and black
    hull_patch(BELLY, AH - 0.17 + k * 0.34 / 6, AH - 0.17 + (k + 1) * 0.34 / 6, 0.26, 0.31, COL['yellow'] if k % 2 == 0 else COL['black'], 0.02, 1, 1)
if not FLY:   # a short ladder from the sill straight down to the ground: two rails, three rungs
    rs = r_at(BELLY, 0.27) + 0.03
    top_, bot_ = (rs, G0 + 0.27), (rs + 0.38, 0.02)
    for zz in (-0.3, 0.3):
        tube(b.P('step', COL['steelDark'], 'root', 30), (top_[0], top_[1], zz), (bot_[0], bot_[1], zz), 0.025, 0.025, 6)
    for k in range(3):
        t = (k + 1) / 4
        x_, y_ = top_[0] + (bot_[0] - top_[0]) * t, top_[1] + (bot_[1] - top_[1]) * t
        box(b.P('step', COL['steel'], 'root', 30), x_ - 0.06, x_ + 0.06, y_ - 0.02, y_ + 0.02, -0.3, 0.3)

# the fin at the back (−z): a swept blade on the upper hull, a pale stripe along it
fin = b.P('fin', COL['red'], 'root', 30)
fz0, fz1 = -2.75, -1.55
vs = [(-0.07, G0 + 1.5, fz0), (0.07, G0 + 1.5, fz0), (0.07, G0 + 2.0, fz1), (-0.07, G0 + 2.0, fz1),
      (-0.05, G0 + 2.75, fz0 - 0.55), (0.05, G0 + 2.75, fz0 - 0.55), (0.05, G0 + 2.7, fz0 + 0.05), (-0.05, G0 + 2.7, fz0 + 0.05)]
fin.add(vs, [[0, 1, 2, 3][::-1], [1, 0, 4, 5][::-1], [2, 1, 5, 6][::-1], [3, 2, 6, 7][::-1], [0, 3, 7, 4][::-1], [4, 7, 6, 5][::-1]])
tube(b.P('fin', COL['stripe'], 'root', 30), (0, G0 + 1.85, fz1 - 0.25), (0, G0 + 2.6, fz0 - 0.4), 0.075, 0.06, 6)

# the landing gear: four legs between the hatch and the nose, each a strut from the belly to a knee, a piston, a lower leg
# to a wide pad; flying, only the folded struts' ends show under the belly
for i in range(4):
    a = (i + 0.5) * math.pi / 2
    sa, ca = math.sin(a), math.cos(a)
    P_ = lambda r, y: (sa * r, y, ca * r)
    if FLY:
        sphere(b.P('gear', COL['steel'], 'root', 40), P_(1.9, G0 + 0.12), 0.18, 8, 5, (1.0, 0.5, 1.0))
        continue
    top, knee, foot = P_(1.75, G0 + 0.2), P_(2.35, 0.48), P_(2.5, 0.12)
    tube(b.P('gear', COL['steel'], 'root', 50), top, knee, 0.11, 0.09, 8)
    sphere(b.P('gear', COL['steelDark'], 'root', 50), knee, 0.12, 8, 6)
    tube(b.P('gear', COL['steel'], 'root', 50), knee, foot, 0.09, 0.08, 8)
    tube(b.P('gear', COL['steelDark'], 'root', 50), P_(1.95, G0 + 0.1), P_(2.4, 0.28), 0.045, 0.045, 6)   # (the piston)
    loft(b.P('pad', COL['pad'], 'root', 40), [[(foot[0] + p[0], p[1], foot[2] + p[2]) for p in circ(0.62, 0.0, 16)],
                                               [(foot[0] + p[0], p[1], foot[2] + p[2]) for p in circ(0.6, 0.1, 16)],
                                               [(foot[0] + p[0], p[1], foot[2] + p[2]) for p in circ(0.3, 0.16, 16)]], cap_bottom=True, cap_top=True)

os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
tris = b.export(OUT)
d = json.load(open(OUT))
d['canopy'] = {'y': round(G0 + 2.27, 4), 'r': 1.3, 'h': 0.62}           # (the glass dome's base and size, for the code)
d['rim'] = {'y': round(G0 + 1.02, 4), 'r': 3.49}                          # (the running lights' ring)
d['belly'] = {'y': round(G0, 4), 'r': 2.1}                                # (the engine's glow under it, flying)
json.dump(d, open(OUT, 'w'), separators=(',', ':'))
print('esmershuttle tris', tris, 'flying' if FLY else 'landed')
if BLEND:
    os.makedirs(os.path.dirname(os.path.abspath(BLEND)), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(BLEND))
