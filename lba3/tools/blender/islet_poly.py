# ORDER-105 (the cloud: "the floating isles in Zeelich's sky read as smooth plates with one tree"): Zeelich's small
# floating isles rebuilt in Blender, three shapes the eight isles share (src/game/zeelich.js, buildIslets):
#   0 the mesa: broad and round, a flat top for an Esmer house, a deep tapering underside;
#   1 the long isle: two lobes, a stream across its top falling off the edge in a waterfall down the strata;
#   2 the spire: small and deep, a hanging point, one tree.
# Each has a rock underside of layered strata (cream, sand, mauve-grey bands, each harder band standing out a little as
# a ledge over the softer one under it, the layers tilted a few degrees), a ragged rim and a pale granite top with dry
# golden grass in patches, as Zeelich's own ground. The colours are written per corner with a little variation (no
# texture); the game draws all eight isles in the batch they were in (one draw), with the trees and houses it places
# on the top at the spots listed here.
#   blender -b --factory-startup -P tools/blender/islet_poly.py -- <out.json>
# Output: { variants: [ { pos, nrm, col, tris, top: { trees: [[x, y, z]...], house: [x, y, z] | null } } ] } in the
# isle's unit size (the rim's radius about 1, the top at y 0; the game scales it by s, 1.2 s, s).
import json, math, os, sys, tempfile

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lbapoly import Builder, loft  # noqa: E402

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
OUT = args[0]
NS = 30   # segments round

TOP, TOPG, RIM = '#e2dace', '#cdb877', '#d6cdbf'   # granite, dry golden grass, the rim's weathered edge
BANDS = ['#ddd3c4', '#c9b59a', '#d5c9b8', '#b9abaa', '#c4b49d', '#a89ea6', '#b3a598', '#9a919b']   # down the strata
WATER, WATER2 = '#eaf6fb', '#bcd9e6'


def noise(a, y, seed):
    return 0.075 * math.sin(5 * a + seed) + 0.05 * math.sin(11 * a + 3.1 * y + 2 * seed) + 0.03 * math.sin(19 * a - 5 * y + seed)


def ring(r, y, V, k_noise=1.0, inset=1.0):
    """A ring of the isle at height y, radius r (before the shape's stretch), its outline ragged by the noise; the
    strata tilted (tilt) and wavy, so the bands don't read as turned on a lathe."""
    pts = []
    for i in range(NS):
        a = 2 * math.pi * i / NS
        rr = r * inset * (1 + k_noise * noise(a, y, V['seed']))
        if V.get('lobes'):
            rr *= 1 + 0.16 * math.cos(2 * a) - 0.06   # (two lobes along x)
        x, z = rr * math.sin(a) * V['sx'], rr * math.cos(a) * V['sz']
        yy = y + (V['tilt'] * x + 0.025 * math.sin(3 * a + V['seed'])) * (1 if y < -0.01 else 0)
        pts.append((x + V.get('ox', 0) * (-y), yy, z))   # (ox: the lower layers drift a little sideways)
    return pts


def isle(b, V):
    prof = V['prof']   # (r, y) from the rim down to the point
    # ---- the top: the rim, granite, a golden patch in the middle, a gentle dome
    top = [(1.0, 0.0), (0.93, 0.035), (0.7, 0.07), (0.42, 0.09), (0.15, 0.1)]
    rings = [ring(r, y, V) for r, y in top]
    loft(b.P('rim', RIM, 'root', 40), rings[:2])
    loft(b.P('top', TOP, 'root', 50), rings[1:3])
    loft(b.P('topg', TOPG, 'root', 50), rings[2:], cap_top=True)
    # ---- the underside: bands down the profile, each a harder layer jutting out as a ledge over the softer one
    prev = ring(1.0, 0.0, V)
    for j, ((r0, y0), (r1, y1)) in enumerate(zip(prof, prof[1:])):
        c = BANDS[j % len(BANDS)]
        lip = ring(r0 * 0.95, y0 - 0.012, V)   # (the ledge's underside, tucked in)
        loft(b.P('band', c, 'root', 32), [lip, prev])
        mid = ring((r0 * 0.95 + r1) / 2 * 1.01, (y0 + y1) / 2, V, 1.25)
        nxt = ring(r1, y1, V) if r1 > 0.02 else None
        if nxt:
            loft(b.P('band', c, 'root', 32), [nxt, mid, lip])
            prev = nxt
        else:   # the point: the last rings closed on a tip a little off the axis
            loft(b.P('band', c, 'root', 32), [mid, lip], cap_bottom=True)
            # (cap_bottom puts the centre at the ring's mean; pull it down to the tip)
            part = b.parts[-1]
            part.v[-1] = (V['tip'][0], y1, V['tip'][1])
    # ---- hanging spikes under the ledges (a few, at fixed spots)
    for (a, r, y, L, w) in V.get('spikes', []):
        cx, cz = r * math.sin(a) * V['sx'], r * math.cos(a) * V['sz']
        base = [(cx + w * math.sin(2 * math.pi * i / 7), y, cz + w * math.cos(2 * math.pi * i / 7)) for i in range(7)]
        sp = b.P('spike', BANDS[5], 'root', 32)
        loft(sp, [[(cx + (p[0] - cx) * 0.01, y - L, cz + (p[2] - cz) * 0.01) for p in base], base])
    # ---- the stream and its waterfall (the long isle): a channel across the top, over the rim and down the strata
    if V.get('fall'):
        a0 = V['fall']
        sx, sz = math.sin(a0), math.cos(a0)
        tx, tz = sz, -sx   # (across the stream)

        def edge_r(y):   # the isle's radius at that height along the fall's bearing (the profile, the noise, the lobes)
            for (r0, y0), (r1, y1) in zip(prof, prof[1:]):
                if y1 <= y <= y0:
                    t = (y0 - y) / (y0 - y1)
                    return r0 + (r1 - r0) * t
            return 1.0
        st = b.P('stream', WATER, 'root', 60)
        path = [(0.25, 0.095), (0.5, 0.082), (0.75, 0.06), (0.97, 0.042)]
        for (ra, ya), (rb, yb) in zip(path, path[1:]):
            wa, wb = 0.07 + 0.05 * ra, 0.07 + 0.05 * rb
            fa = 1 + 0.16 - 0.06   # (the lobe's stretch along x at this bearing, near enough)
            pa = (ra * sx * V['sx'] * fa, ya + 0.006, ra * sz * V['sz'])
            pb = (rb * sx * V['sx'] * fa, yb + 0.006, rb * sz * V['sz'])
            st.add([(pa[0] - tx * wa, pa[1], pa[2] - tz * wa), (pa[0] + tx * wa, pa[1], pa[2] + tz * wa),
                    (pb[0] + tx * wb, pb[1], pb[2] + tz * wb), (pb[0] - tx * wb, pb[1], pb[2] - tz * wb)], [[0, 3, 2, 1]])
        fall = b.P('fall', WATER, 'root', 70)
        fall2 = b.P('fall', WATER2, 'root', 70)
        ys = [0.042, -0.02, -0.15, -0.35, -0.6, -0.85, -1.05]
        for k, (ya, yb) in enumerate(zip(ys, ys[1:])):
            ra = max(edge_r(ya), 0.0) * 1.16 + 0.04 + 0.05 * (0.042 - ya)   # (out from the rock, arcing away as it falls)
            rb = max(edge_r(yb), 0.0) * 1.16 + 0.04 + 0.05 * (0.042 - yb)
            wa, wb = 0.13 + 0.05 * (0.042 - ya), 0.13 + 0.05 * (0.042 - yb)
            if k == 0:
                ra = 0.97 * 1.1 + 0.01
            for s0, s1, part in ((-1, -0.33, fall), (-0.33, 0.33, fall2 if k % 2 else fall), (0.33, 1, fall)):
                q = [(ra * sx * V['sx'] + tx * wa * s0, ya, ra * sz * V['sz'] + tz * wa * s0),
                     (ra * sx * V['sx'] + tx * wa * s1, ya, ra * sz * V['sz'] + tz * wa * s1),
                     (rb * sx * V['sx'] + tx * wb * s1, yb, rb * sz * V['sz'] + tz * wb * s1),
                     (rb * sx * V['sx'] + tx * wb * s0, yb, rb * sz * V['sz'] + tz * wb * s0)]
                part.add(q, [[0, 1, 2, 3], [3, 2, 1, 0]])   # (both faces: seen from either side)


VARIANTS = [
    {   # 0 the mesa
        'seed': 1.3, 'sx': 1.0, 'sz': 1.0, 'tilt': 0.05, 'ox': 0.04, 'tip': (0.06, -0.04),
        'prof': [(1.0, 0.0), (0.97, -0.14), (0.88, -0.3), (0.78, -0.47), (0.64, -0.68), (0.5, -0.88), (0.34, -1.1), (0.18, -1.3), (0.0, -1.55)],
        'spikes': [(0.7, 0.6, -0.66, 0.32, 0.09), (3.4, 0.45, -0.88, 0.4, 0.08)],
        'trees': [(-0.55, 0.3), (0.45, -0.5)], 'house': (0.0, 0.08),
    },
    {   # 1 the long isle, its stream and waterfall
        'seed': 4.1, 'sx': 1.25, 'sz': 0.78, 'tilt': -0.06, 'ox': -0.05, 'lobes': True, 'tip': (-0.1, 0.03),
        'prof': [(1.0, 0.0), (0.96, -0.12), (0.86, -0.27), (0.74, -0.45), (0.58, -0.66), (0.42, -0.86), (0.24, -1.08), (0.0, -1.3)],
        'spikes': [(2.2, 0.62, -0.45, 0.3, 0.08), (4.6, 0.5, -0.66, 0.36, 0.07), (5.6, 0.3, -0.86, 0.28, 0.06)],
        'fall': math.pi / 2, 'trees': [(-0.6, 0.15), (-0.2, -0.35), (0.35, 0.3)], 'house': None,
    },
    {   # 2 the spire
        'seed': 2.6, 'sx': 0.9, 'sz': 0.95, 'tilt': 0.08, 'ox': 0.06, 'tip': (0.12, 0.05),
        'prof': [(1.0, 0.0), (0.95, -0.16), (0.82, -0.36), (0.66, -0.6), (0.5, -0.86), (0.34, -1.14), (0.2, -1.42), (0.08, -1.7), (0.0, -1.95)],
        'spikes': [(1.6, 0.62, -0.6, 0.34, 0.08)],
        'trees': [(0.1, -0.05)], 'house': None,
    },
]


def shade(d, V):
    """A little variation per corner (by place, so the triangles stay joined), darker toward the point, a cool tint
    deep under (the cloud sea's light from below is in the game's fog; this only keeps the bands from reading flat)."""
    P, C = d['pos'], d['col']
    for k in range(len(P) // 3):
        x, y, z = P[3 * k:3 * k + 3]
        c = C[3 * k:3 * k + 3]
        if c in (list(int(WATER[i:i + 2], 16) for i in (1, 3, 5)), list(int(WATER2[i:i + 2], 16) for i in (1, 3, 5))):
            continue
        f = 0.92 + 0.08 * math.sin(7 * x + 3 * z + V['seed']) * math.sin(5 * z - 2 * x)
        if y < 0:
            f *= 1.0 - 0.1 * min(1.0, -y / 1.6)
        for i in range(3):
            C[3 * k + i] = max(0, min(255, int(round(c[i] * f))))


out = {'variants': []}
tot = 0
tmp = tempfile.mkdtemp()
for vi, V in enumerate(VARIANTS):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    b = Builder('islet%d' % vi, {'root': {'p': [0, 0, 0], 'parent': None}})
    isle(b, V)
    p = os.path.join(tmp, 'v%d.json' % vi)
    tris = b.export(p)
    d = json.load(open(p))
    shade(d, V)

    def top_y(x, z):
        r = math.hypot(x / V['sx'], z / V['sz'])
        return 0.1 - 0.1 * min(1.0, r) ** 2

    v = {'pos': d['pos'], 'nrm': d['nrm'], 'col': d['col'], 'tris': d['tris'],
         'top': {'trees': [[x, round(top_y(x, z), 3), z] for x, z in V['trees']],
                 'house': [V['house'][0], round(top_y(*V['house']), 3), V['house'][1]] if V['house'] else None}}
    out['variants'].append(v)
    tot += d['tris']
    print('islet', vi, 'tris', d['tris'])
os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
json.dump(out, open(OUT, 'w'), separators=(',', ':'))
print('zeelich isles: tris', tot)
