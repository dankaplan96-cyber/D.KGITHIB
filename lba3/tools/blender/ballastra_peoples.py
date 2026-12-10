# ORDER-121: Ballastra's two more peoples, as low-poly LBA-style models in the cast's language (lbapoly.py: a few big
# shapes, smooth-shaded, flat eyes with a lid, brows the face acting moves, a talking mouth; HANDS-2 hands from handpass):
#   PYTHONPATH=tools/blender/nobpy python tools/blender/ballastra_peoples.py art/characters/skeletons.json assets/poly [names...]
# then the CHARS-SOFT look (soft normals and baked AO, as every model): blender -b -P tools/blender/charlook.py -- <in> <out> names
# Skeletons: each look's own (tools/dump-skeletons.mjs <name>), so every animation the game plays drives the model.
#
# The arch dwellers (arch1-3), the Arch District's upper terrace: tall and narrow, upright, a long neck and long limbs, a
# tall oval head with small ears laid flat, a long straight nose, heavy-lidded calm eyes, a cool blue-grey or grey-lilac
# skin; long coats to the shin, open below the waist over trousers, high collars, glazed buttons and clasps in celadon
# and cobalt, the cloth worn and mended. arch1 an older scholar (a slate tablet at the belt), arch2 a woman (a taller
# collar, a ceramic pendant, her hair up), arch3 a younger one (the sleeves rolled, a satchel).
#
# The reed people (reed1-3), the Water Gardens: a short light body on long thin legs, big flat splayed feet (a wader's
# silhouette); a wide flat head, large round eyes set high, a small mouth, no outer ears, a crest of frond plumes; a
# green-olive skin speckled darker on the crown and shoulders; a woven-reed wrap and a short cape, a pole across the
# back, a pouch. reed1 a gauge reader (a marked gauge pole, a satchel of slates), reed2 a gardener (the rake), reed3 an
# elder (a longer cape, the plumes gone pale, a staff).
#
# Original designs (ORDER-121): no shapes taken from LBA1/LBA2. Each model at most 3,900 triangles with its hands.
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402,F401  (the stand-in without Blender)
from lbapoly import Builder, Face, box, hand_detail, lerp, loft, mouth_lens, refine, ring, smooth, sphere, tube  # noqa: E402

args = [a for a in sys.argv[1:] if not a.endswith('.py')]
SKEL, OUTDIR = args[0], args[1]
ONLY = args[2:]
ALL = json.load(open(SKEL))


# ---------------------------------------------------------------- helpers (as in ballastra_poly.py)
def shade(hexc, k):
    c = [int(hexc.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)]
    c = [min(255, int(v * k)) if k <= 1 else int(v + (255 - v) * (k - 1)) for v in c]
    return '#%02x%02x%02x' % tuple(c)


def mix(a, b, t):
    ca = [int(a.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)]
    cb = [int(b.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)]
    return '#%02x%02x%02x' % tuple(int(x + (y - x) * t) for x, y in zip(ca, cb))


def sec_at(secs, y):
    if y <= secs[0][0]:
        return secs[0][1:]
    for a, b in zip(secs, secs[1:]):
        if a[0] <= y <= b[0]:
            t = (y - a[0]) / ((b[0] - a[0]) or 1)
            return tuple(u + (v - u) * t for u, v in zip(a[1:], b[1:]))
    return secs[-1][1:]


def ring_front(hw, zf, p, x):
    s = min(0.985, (abs(x) / (hw or 1)) ** (1 / p))
    return zf * (1 - s * s) ** (p / 2)


def facing(part, verts, faces, ref=None, normal=None):
    o = len(part.v)
    part.v += [tuple(p) for p in verts]
    for f in faces:
        a, b, c = verts[f[0]], verts[f[1]], verts[f[2]]
        n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]),
             (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])]
        if normal is not None:
            d = normal
        else:
            cen = [sum(verts[i][k] for i in f) / len(f) for k in range(3)]
            d = [cen[k] - ref[k] for k in range(3)]
        ff = list(f) if sum(n[k] * d[k] for k in range(3)) >= 0 else list(reversed(f))
        part.f.append(Face(i + o for i in ff))
    return part


def norm(v):
    l_ = math.sqrt(sum(c * c for c in v)) or 1
    return tuple(c / l_ for c in v)


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def patch(part, c, n, r, ry=None, rot=0.0, sides=4):
    """A small flat spot lying on a surface at c (normal n): a speckle, a mended patch, a button's face."""
    n = norm(n)
    t1 = norm(cross(n, (0, 1, 0))) if abs(n[1]) < 0.95 else (1, 0, 0)
    t2 = cross(n, t1)
    ry = ry or r
    vv = []
    for k in range(sides):
        a = rot + 2 * math.pi * k / sides
        vv.append(tuple(c[i] + t1[i] * r * math.cos(a) + t2[i] * ry * math.sin(a) for i in range(3)))
    facing(part, vv, [list(range(sides))], normal=n)


def frond(part, root, d1, d2, ln, wd, side, segs=6, notch=0.22):
    """A frond plume: a leaf-shaped ribbon along a curved spine (root, out along d1 bending to d2), widest at 40 %, its
    edge notched every other step (a frond, not a blade); `side` is the direction the ribbon spreads across."""
    pts = []
    for k in range(segs + 1):
        t = k / segs
        d = norm(tuple(d1[i] * (1 - t) + d2[i] * t for i in range(3)))
        if not pts:
            pts.append(root)
        else:
            pts.append(tuple(pts[-1][i] + d[i] * ln / segs for i in range(3)))
    vv = []
    for k, p in enumerate(pts):
        t = k / segs
        w = wd * (math.sin(math.pi * min(1.0, t / 0.8) ** 0.7) if t < 1 else 0.0) * (1 - notch * (k % 2))
        w = max(w, wd * 0.12) if 0 < k < segs else (wd * 0.25 if k == 0 else 0.002)
        vv += [tuple(p[i] - side[i] * w for i in range(3)), p, tuple(p[i] + side[i] * w for i in range(3))]
    ff = []
    for k in range(segs):
        a = 3 * k
        ff += [[a, a + 3, a + 4, a + 1], [a + 1, a + 4, a + 5, a + 2]]
    nrm = norm(cross(side, norm(tuple(pts[-1][i] - pts[0][i] for i in range(3)))))
    facing(part, vv, ff, normal=nrm)
    # the midrib a hair proud, a darker line down the frond
    return pts


def open_loft(part, rings, skip):
    """loft() without the faces whose column index is in skip (an open front)."""
    n = len(rings[0])
    o = len(part.v)
    part.v += [p for r in rings for p in r]
    for j in range(len(rings) - 1):
        for i in range(n):
            if (j, i) in skip or (None, i) in skip:
                continue
            a, b_ = j * n + i, j * n + (i + 1) % n
            part.f.append(Face(x + o for x in (a, b_, b_ + n, a + n)))
    return part


def loft_pt(rings, j, i, lift=0.0, cy=None):
    """A point on a lofted surface between ring j and j+1 (fractional j) at ring index i (fractional), pushed out by lift."""
    j0 = min(int(j), len(rings) - 2)
    tj = j - j0
    n = len(rings[0])
    i0 = int(math.floor(i)) % n
    ti = i - math.floor(i)
    i1 = (i0 + 1) % n
    q = lambda r: tuple(r[i0][k] + (r[i1][k] - r[i0][k]) * ti for k in range(3))
    a, b_ = q(rings[j0]), q(rings[j0 + 1])
    p = tuple(a[k] + (b_[k] - a[k]) * tj for k in range(3))
    out = norm((p[0], 0.0, p[2] - (cy or 0.0)))
    return tuple(p[k] + out[k] * lift for k in range(3)), out


# ---------------------------------------------------------------- each person's own settings
PEOPLE = {
    'arch1': dict(body=0.92, browS=1.15, browTilt=-0.1, browAsym=0.1, noseS=1.08, mouthW=0.95, mouthLift=0.55, mouthAsym=0.2, lid=0.6,
                  cheek=0.98, jaw=1.0, eyeS=1.0, age=True),
    'arch2': dict(body=0.88, fem=True, browS=0.85, browTilt=0.12, browAsym=-0.08, noseS=0.96, mouthW=0.9, mouthLift=1.0, mouthAsym=-0.15, lid=0.5,
                  cheek=0.96, jaw=0.94, eyeS=1.04),
    'arch3': dict(body=0.92, browS=1.05, browTilt=0.2, browAsym=0.12, noseS=1.0, mouthW=1.0, mouthLift=1.35, mouthAsym=0.25, lid=0.42,
                  cheek=1.0, jaw=1.02, eyeS=1.02),
    'reed1': dict(body=1.0, browS=1.0, browTilt=0.1, browAsym=0.1, mouthW=1.0, mouthLift=1.1, mouthAsym=0.2, eyeS=1.0, cheek=1.0),
    'reed2': dict(body=1.04, browS=1.2, browTilt=-0.15, browAsym=-0.12, mouthW=1.12, mouthLift=1.5, mouthAsym=-0.25, eyeS=0.96, cheek=1.04),
    'reed3': dict(body=0.96, browS=1.3, browTilt=0.25, browAsym=0.15, mouthW=0.92, mouthLift=0.5, mouthAsym=0.3, eyeS=0.94, cheek=0.96, age=True),
    # ORDER-144: the women and children (characters.js V144), each on one of the cast's cuts (like) with its own hair,
    # colours and face. Arch: W1 the high collar and pendant, the hair swept back to a tail; W2 the sleeves rolled and a
    # satchel, the hair in a knot; a boy and a girl. Reed: three women (lashes, a narrower waist) on the gauge reader's,
    # the gardener's and the elder's cuts; a boy with a satchel and a girl with a small rake.
    'archW1': dict(like='arch2', hair='arch1', body=0.86, fem=True, lashes=True, browS=0.8, browTilt=0.18, browAsym=0.1, noseS=0.94, mouthW=0.92, mouthLift=1.1, mouthAsym=0.2, lid=0.48,
                   cheek=0.97, jaw=0.94, eyeS=1.05),
    'archW2': dict(like='arch3', hair='arch2', body=0.86, fem=True, lashes=True, browS=0.85, browTilt=0.05, browAsym=-0.12, noseS=0.92, mouthW=0.94, mouthLift=1.3, mouthAsym=-0.2, lid=0.42,
                   cheek=0.98, jaw=0.92, eyeS=1.06),
    'archKid1': dict(like='arch3', hair='arch3', body=0.86, browS=0.8, browTilt=0.3, browAsym=0.1, noseS=0.86, mouthW=1.0, mouthLift=1.5, mouthAsym=0.2, lid=0.36,
                     cheek=1.04, jaw=0.9, eyeS=1.14),
    'archKid2': dict(like='arch2', hair='arch2', body=0.84, fem=True, lashes=True, browS=0.75, browTilt=0.3, browAsym=-0.1, noseS=0.84, mouthW=0.96, mouthLift=1.5, mouthAsym=-0.15, lid=0.36,
                     cheek=1.04, jaw=0.88, eyeS=1.16),
    'reedW1': dict(like='reed1', body=0.92, fem=True, lashes=True, browS=0.85, browTilt=0.15, browAsym=0.08, mouthW=0.94, mouthLift=1.2, mouthAsym=0.15, eyeS=1.06, cheek=0.98),
    'reedW2': dict(like='reed2', body=0.94, fem=True, lashes=True, browS=0.9, browTilt=0.05, browAsym=-0.1, mouthW=1.0, mouthLift=1.4, mouthAsym=-0.2, eyeS=1.04, cheek=1.02),
    'reedW3': dict(like='reed3', body=0.9, fem=True, lashes=True, browS=1.0, browTilt=0.2, browAsym=0.12, mouthW=0.9, mouthLift=0.8, mouthAsym=0.25, eyeS=0.98, cheek=0.96, age=True),
    'reedKid1': dict(like='reed1', body=0.9, browS=0.8, browTilt=0.3, browAsym=0.1, mouthW=1.0, mouthLift=1.6, mouthAsym=0.2, eyeS=1.14, cheek=1.06),
    'reedKid2': dict(like='reed2', body=0.88, fem=True, lashes=True, browS=0.75, browTilt=0.3, browAsym=-0.1, mouthW=0.96, mouthLift=1.6, mouthAsym=-0.15, eyeS=1.16, cheek=1.06),
    # ORDER-137 (characters.js V137): bl_dunn, the scholar's long coat (arch1's cut) on a younger, broader man with dark hair
    # drawn back (arch3's); bl_jory, the gauge reader's cut on a stockier body, blue plumes
    'arch1_c': dict(like='arch1', hair='arch1', body=0.96, browS=1.3, browTilt=-0.2, browAsym=-0.1, noseS=1.02, mouthW=1.04, mouthLift=0.8, mouthAsym=-0.2, lid=0.5,
                    cheek=1.04, jaw=1.08, eyeS=0.98),
    'reed1_c': dict(like='reed1', body=1.06, browS=1.25, browTilt=-0.1, browAsym=-0.12, mouthW=1.06, mouthLift=0.9, mouthAsym=-0.2, eyeS=0.94, cheek=1.06),
}

# The heads: horizontal sections round the head's centre Hc in units of headS (dy, half-width, front, back, roundness).
# The arch dwellers' tall oval: narrow at the jaw, the widest at the cheekbones and eyes, a tall forehead and crown.
ARCH_HEAD = [(-0.166, 0.032, 0.074, -0.020, 0.9), (-0.152, 0.058, 0.100, -0.050, 0.85), (-0.124, 0.079, 0.110, -0.084, 0.82),
             (-0.084, 0.095, 0.116, -0.110, 0.8), (-0.038, 0.108, 0.120, -0.124, 0.8), (0.008, 0.107, 0.117, -0.132, 0.8),
             (0.058, 0.105, 0.108, -0.135, 0.82), (0.108, 0.097, 0.093, -0.129, 0.85), (0.152, 0.080, 0.070, -0.110, 0.88),
             (0.188, 0.053, 0.042, -0.074, 0.9), (0.210, 0.020, 0.013, -0.030, 0.95)]
# The reed people's wide flat head: broad across the eyes, shallow front to back, a low flat crown, a small soft chin.
REED_HEAD = [(-0.100, 0.050, 0.070, -0.035, 0.9), (-0.086, 0.110, 0.100, -0.075, 0.8), (-0.062, 0.150, 0.118, -0.104, 0.75),
             (-0.028, 0.170, 0.124, -0.120, 0.74), (0.012, 0.176, 0.122, -0.126, 0.74), (0.052, 0.170, 0.112, -0.124, 0.76),
             (0.088, 0.150, 0.093, -0.112, 0.8), (0.116, 0.115, 0.067, -0.088, 0.85), (0.136, 0.066, 0.034, -0.050, 0.9),
             (0.145, 0.018, 0.009, -0.014, 0.95)]
HEAD_N = 18


def build(name):
    S = ALL[name]
    L, B = S['look'], S['bones']
    bp = lambda n: tuple(B[n]['p'])
    pp = PEOPLE[name]
    name0 = name
    name = pp.get('like', name)   # (ORDER-144: a new person built on one of the cast's cuts; its own colours, face and hair)
    hm = pp.get('hair', name)
    reed = L['race'] == 'reed'
    W = pp.get('body', 1.0)
    fem = pp.get('fem', False)
    hipsY, shY, neckY, headY = bp('hips')[1], bp('shL')[1], bp('neck')[1], bp('head')[1]
    shX, legX = bp('shL')[0], bp('hipL')[0]
    neckZ, headZ = bp('neck')[2], bp('head')[2]
    stoop = L.get('stoop', 0) or 0
    K = L.get('headS') or 1.0
    skin, hair = L['skin'], L.get('hair', '#2a1a10')
    coat, trim = L.get('tunic', '#888888'), L.get('tunicTrim') or L.get('tunic', '#888888')
    pants, shoes = L.get('pants', '#555555'), L.get('shoes', '#3a2a1a')
    belt_c = L.get('belt', '#4a3020')
    hemY = max(0.06, L.get('hem', 0.5))
    b = Builder(name, B)
    N = 12 if reed else 14

    waistY = hipsY + (0.04 if reed else 0.06)
    chestY = shY - (0.09 if reed else 0.13)
    zc = lambda y: stoop * 0.5 * smooth(waistY, neckY, y)

    def w_torso(p):
        x, y, z = p
        arm = smooth(shX - 0.07, shX + 0.01, abs(x)) * smooth(chestY - 0.05, shY - 0.02, y)
        s = 'L' if x > 0 else 'R'
        return {'torso': 1 - arm * 0.6, 'sh' + s: arm * 0.6}

    def w_seat(p):
        x, y, z = p
        g = smooth(hipsY + 0.02, hipsY - 0.1, y) * smooth(0.02, 0.08, abs(x)) * 0.7
        return {'hips': 1 - g, ('hipL' if x > 0 else 'hipR'): g}

    def w_skirt(p, legs=0.3):
        x, y, z = p
        k = smooth(waistY - 0.02, waistY - 0.25, y)
        a = math.atan2(x, z - 0.01)
        c, s = math.cos(a), math.sin(a)
        g = legs * smooth(waistY - 0.08, hemY + 0.04, y)
        w = {'hips': 1 - k}
        for bn, v in (('skirtF', max(0, c) ** 2), ('skirtB', max(0, -c) ** 2), ('skirtL', max(0, s) ** 2), ('skirtR', max(0, -s) ** 2)):
            if v > 0:
                w[bn] = k * v * (1 - g)
        if g > 0:
            l = smooth(-0.05, 0.05, x)
            for bn, v in (('hipL', l), ('hipR', 1 - l)):
                if v > 0:
                    w[bn] = w.get(bn, 0) + k * g * v
        return w

    def joint(a, b_, yj, wd=0.05):
        return lambda p: {a: 1 - smooth(yj + wd, yj - wd, p[1]), b_: smooth(yj + wd, yj - wd, p[1])}

    # ---------------------------------------------------------------- torso
    if reed:   # a short light body, narrow at the waist, the chest a little forward
        TS = [(waistY - 0.01, 0.118 * W, 0.098 * W, -0.092 * W, 0.75),
              (waistY + 0.08, 0.128 * W, 0.11 * W, -0.098 * W, 0.72),
              (chestY, 0.142 * W, 0.12 * W, -0.104 * W, 0.7),
              (shY + 0.012, shX + 0.02 * W, 0.092 * W, -0.092 * W, 0.62),
              (neckY - 0.005, 0.064 * K, 0.058 * K, -0.056 * K, 0.9)]
        TS = refine(TS, (1,))
    else:      # tall and narrow, upright
        TS = [(waistY - 0.01, 0.128 * W * (0.92 if fem else 1), 0.1 * W, -0.096 * W, 0.75),
              (waistY + 0.13, 0.136 * W * (0.94 if fem else 1), 0.106 * W, -0.1 * W, 0.72),
              (chestY, 0.152 * W, (0.124 if fem else 0.116) * W, -0.106 * W, 0.7),
              (shY + 0.012, shX + 0.022 * W, 0.092 * W, -0.092 * W, 0.62),
              (neckY - 0.01, 0.066 * K, 0.058 * K, -0.056 * K, 0.9)]
        TS = refine(TS, (1, 2))

    def torso_rings(scale=1.0, add=0.0):
        rr = []
        for i, (y, hw, zf, zb, p) in enumerate(TS):
            cz = neckZ if i == len(TS) - 1 else zc(y)
            rr.append(ring(y, hw * scale + add, zf * scale + add, zb * scale - add, N, p, cz=cz))
        return rr

    def torso_z(y, x=0.0, add=0.0):
        hw, zf, zb, p = sec_at(TS, y)
        return ring_front(hw + add, zf + add, p, x) + zc(y)

    def torso_back_z(y, x=0.0):
        hw, zf, zb, p = sec_at(TS, y)
        return zc(y) - ring_front(hw, -zb, p, x)

    loft(b.P('torso', coat, w_torso, 50), torso_rings(), cap_top=True)

    # the seat (trousers under the coat; the reed wrap's under-layer)
    seatR = max(TS[0][1], legX + (0.058 if reed else 0.07))
    seat = [ring(waistY - 0.005, TS[0][1], TS[0][2], TS[0][3], N, 0.75, cz=zc(waistY)),
            ring(hipsY - 0.03, seatR, 0.1 * W, -0.11 * W, N, 0.8),
            ring(hipsY - 0.09, seatR * 0.84, 0.085 * W, -0.09 * W, N, 0.85)]
    loft(b.P('seat', trim if reed else pants, w_seat, 50), seat, cap_bottom=True)

    # ---------------------------------------------------------------- legs and feet
    for s, sx in (('L', 1), ('R', -1)):
        hp, kn, ft = bp('hip' + s), bp('knee' + s), bp('foot' + s)
        ank = (ft[0], ft[1] + 0.03, ft[2])
        if reed:
            # long thin bare legs, a knobbly knee, the shin bound in a reed wrap
            r1, r2, r3 = 0.05 * W, 0.04 * W, 0.031 * W
            tube(b.P('thigh' + s, skin, joint('hip' + s, 'knee' + s, kn[1] + 0.02), 50), hp, kn, r1, r2, 8, cap=False)
            sphere(b.P('knee' + s, skin, 'knee' + s, 50), (kn[0], kn[1] + 0.004, kn[2] + 0.004), r2 * 1.12, 7, 5, exact=True)
            tube(b.P('shin' + s, pants, 'knee' + s, 50), lerp(kn, ank, 0.1), lerp(kn, ank, 0.86), r2 * 1.06, r3 * 1.12, 8, cap=False)
            bd = b.P('shinBand' + s, shade(pants, 0.78), 'knee' + s, 40)
            for t in (0.14, 0.5, 0.84):
                q = lerp(kn, ank, t)
                rr_ = (r2 + (r3 - r2) * t) * 1.2
                tube(bd, (q[0], q[1] + 0.012, q[2]), (q[0], q[1] - 0.012, q[2]), rr_, rr_, 8, cap=False)
            tube(b.P('ankle' + s, skin, 'knee' + s, 50), lerp(kn, ank, 0.84), ank, r3, r3 * 0.95, 8, cap=False)
            # the big flat splayed foot: a broad low pad from the heel and three long toes fanning out over wet ground
            fp = b.P('foot' + s, skin, 'foot' + s, 45)
            sphere(fp, (ft[0], 0.03, ft[2] + 0.025), 0.068 * W, 9, 5, (1.1, 0.48, 1.3), exact=True)
            tube(fp, (ft[0], 0.07, ft[2] - 0.005), (ft[0], ft[1] + 0.03, ft[2]), r3 * 1.15, r3 * 0.95, 8, cap=False)   # (the heel up into the ankle)
            toe = b.P('toes' + s, skin, 'foot' + s, 45)
            pad = b.P('toePads' + s, shade(skin, 0.72), 'foot' + s, 45)
            for k_, a in enumerate((-0.48, 0.0, 0.48)):
                a2 = a + sx * 0.06
                dx, dz = math.sin(a2), math.cos(a2)
                ln = 0.13 if k_ == 1 else 0.11
                r0 = (ft[0] + dx * 0.035, 0.024, ft[2] + 0.04 + dz * 0.035)
                r1_ = (r0[0] + dx * ln * 0.6, 0.016, r0[2] + dz * ln * 0.6)
                tip = (r0[0] + dx * ln, 0.011, r0[2] + dz * ln)
                tube(toe, r0, r1_, 0.025, 0.019, 6, squash=0.5, cap=False)
                tube(toe, r1_, tip, 0.019, 0.011, 6, squash=0.5)
                sphere(pad, tip, 0.017, 5, 3, (1.0, 0.55, 1.0), exact=True)
        else:
            # long straight legs in trousers, slim long shoes
            r1, r2, r3 = 0.07 * W, 0.057 * W, 0.046 * W
            tube(b.P('thigh' + s, pants, joint('hip' + s, 'knee' + s, kn[1] + 0.02), 50), hp, kn, r1, r2 * 1.04, 10, cap=False)
            sphere(b.P('knee' + s, pants, 'knee' + s, 50), (kn[0], kn[1] + 0.005, kn[2]), r2 * 0.97, 6, 4, exact=True)
            tube(b.P('shin' + s, pants, 'knee' + s, 50), kn, ank, r2 * 1.04, r3 * 1.02, 10, cap=False)
            tube(b.P('trouserCuff' + s, shade(pants, 0.8), 'knee' + s, 40), lerp(kn, ank, 0.9), lerp(kn, ank, 1.02), r3 * 1.16, r3 * 1.18, 10)
            fx, fl, fh = 0.05 * W, 0.2, 0.075
            secs = [(-0.055, 0.8, 1.0), (-0.02, 0.98, 1.05), (fl * 0.45, 1.0, 0.72), (fl * 0.8, 0.84, 0.5), (fl, 0.42, 0.34)]
            M = 10
            rings_ = [[(ft[0] + fx * wk * math.cos(2 * math.pi * k / M), 0.006 + fh * hk * 0.62 * (1 + math.sin(2 * math.pi * k / M)), ft[2] + dz) for k in range(M)]
                      for dz, wk, hk in secs]
            foot = b.P('foot' + s, shoes, 'foot' + s, 45)
            vv = [p for r in rings_ for p in r]
            ff = [[j * M + i, j * M + (i + 1) % M, (j + 1) * M + (i + 1) % M, (j + 1) * M + i] for j in range(len(rings_) - 1) for i in range(M)]
            c0 = tuple(sum(p[k] for p in rings_[0]) / M for k in range(3))
            c1 = tuple(sum(p[k] for p in rings_[-1]) / M for k in range(3))
            vv += [c0, c1]
            nl = len(rings_) - 1
            ff += [[(i + 1) % M, i, len(vv) - 2] for i in range(M)] + [[nl * M + i, nl * M + (i + 1) % M, len(vv) - 1] for i in range(M)]
            foot.add(vv, ff)
            box(b.P('sole' + s, shade(shoes, 0.6), 'foot' + s, 30), ft[0] - fx * 0.92, ft[0] + fx * 0.92, 0.0, 0.012, ft[2] - 0.05, ft[2] + fl * 0.92)
            tube(b.P('shoeTop' + s, shade(shoes, 1.12), 'foot' + s, 45), (ft[0], 0.05, ft[2] - 0.012), (ank[0], ank[1] + 0.012, ank[2]), r3 * 1.12, r3 * 1.0, 8)

    # ---------------------------------------------------------------- below the waist
    if reed:
        # the woven-reed wrap skirt: waist to above the knee, a little flared, weave bands, the wrap's overlapping edge
        hemR = seatR * 1.2
        rr = [ring(waistY - 0.012, TS[0][1] * 1.03, TS[0][2] * 1.03, TS[0][3] * 1.03, N, 0.75, cz=zc(waistY)),
              ring(hipsY - 0.04, seatR * 1.08, 0.12 * W, -0.13 * W, N, 0.74),
              ring(hemY, hemR, hemR * 0.84, -hemR * 0.88, N, 0.74)]
        wrap_w = lambda p: w_skirt(p, 0.4)
        loft(b.P('wrapSkirt', coat, wrap_w, 50), rr)
        wv = b.P('weave', trim, wrap_w, 50)
        for t in (0.35, 0.92):
            ra, rb = rr[1], rr[2]
            band = [[(x * 1.02, y, z * 1.02) for x, y, z in [tuple(a[k] + (c[k] - a[k]) * (t + d) for k in range(3)) for a, c in zip(ra, rb)]] for d in (0.0, 0.07)]
            loft(wv, band)
        # the overlapping front edge, a hair proud, down the wearer's left of centre
        ed = b.P('wrapEdge', shade(trim, 0.85), wrap_w, 40)
        pts = [loft_pt(rr, j, 0.9, 0.006, 0.0) for j in (0.0, 0.5, 1.0, 1.5, 1.98)]
        vv = []
        for (p, o) in pts:
            vv += [(p[0] - 0.012, p[1], p[2]), (p[0] + 0.012, p[1], p[2])]
        facing(ed, vv, [[2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1] for i in range(len(pts) - 1)], normal=(0, 0, 1))
        skirt = rr
    else:
        # the long coat below the waist: to the shin, open at the front from the hips down over the trousers, a darker hem
        hemR = seatR * 1.32
        midY = (hipsY - 0.04 + hemY) / 2
        rr = [ring(waistY - 0.012, TS[0][1] * 1.03, TS[0][2] * 1.03, TS[0][3] * 1.03, N, 0.75, cz=zc(waistY)),
              ring(hipsY - 0.04, seatR * 1.1, 0.12 * W, -0.13 * W, N, 0.74),
              ring(midY, seatR * 1.2, 0.13 * W, -0.15 * W, N, 0.74),
              ring(hemY, hemR, hemR * 0.66, -hemR * 0.8, N, 0.74)]
        skip = {(1, 0), (1, N - 1), (2, 0), (2, N - 1)}
        coat_w = lambda p: w_skirt(p, 0.72)   # (the hem mostly carried by the thighs: seated or kneeling it lies on them, no bell)
        open_loft(b.P('coatSkirt', coat, coat_w, 50), rr, skip)
        # the hem band and the front edges' facing in the trim colour
        ra = rr[-1]
        t_ = 0.045 / (rr[-2][0][1] - ra[0][1])
        top_ = [tuple(a[k] + (c[k] - a[k]) * t_ for k in range(3)) for a, c in zip(ra, rr[-2])]
        open_loft(b.P('coatHem', trim, coat_w, 50), [[(x * 1.02, y, z * 1.02) for x, y, z in ra], [(x * 1.02, y, z * 1.02) for x, y, z in top_]], {(0, 0), (0, N - 1)})
        fe = b.P('coatFront', trim, coat_w, 45)
        for side in (1, N - 1):
            pts = [loft_pt(rr, j, side, 0.004, 0.0) for j in (1.0, 1.5, 2.0, 2.5, 2.97)]
            vv = []
            for p, o in pts:
                tdir = (-o[2] if side == 1 else o[2], 0, o[0] if side == 1 else -o[0])
                vv += [p, tuple(p[k] + tdir[k] * 0.028 for k in range(3))]
            facing(fe, vv, [[2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1] for i in range(len(pts) - 1)], normal=(0, 0, 1))
        skirt = rr

    # the belt round the waist
    bw = 1.05
    loft(b.P('belt', belt_c, 'hips', 50), [ring(waistY - (0.02 if reed else 0.018), TS[0][1] * bw, TS[0][2] * bw, TS[0][3] * bw, N, 0.75, cz=zc(waistY)),
                                          ring(waistY + (0.025 if reed else 0.022), TS[0][1] * bw, TS[0][2] * bw, TS[0][3] * bw, N, 0.75, cz=zc(waistY))])

    # ---------------------------------------------------------------- over the torso
    if not reed:
        glaze, cobalt = L.get('glaze', '#6fa89a'), L.get('cobalt', '#2c4f8f')
        # the high collar: a stiff band up the long neck, flared a little at the top, closed by a glazed clasp
        ch = 0.1 if fem else 0.075
        cl = b.P('collar', trim, w_torso, 50)
        crs = [ring(neckY - 0.07, 0.088 * K, 0.08 * K + 0.008, -0.076 * K, N, 0.82, cz=neckZ),
               ring(neckY - 0.01, 0.074 * K, 0.068 * K, -0.066 * K, N, 0.88, cz=neckZ),
               ring(neckY + ch, 0.07 * K, 0.065 * K, -0.063 * K, N, 0.88, cz=neckZ)]
        loft(cl, crs)
        ci = b.P('collarIn', shade(trim, 0.86), w_torso, 50)
        nr_ = 0.049 * K   # (the neck's radius there: the collar's inside closes on it, no gap at the turn of the head)
        inner = ring(neckY + ch - 0.012, nr_, nr_, -nr_, N, 0.95, cz=neckZ)
        loft(ci, [inner, [(x * 0.985, y + 0.001, neckZ + (z - neckZ) * 0.985) for x, y, z in crs[-1]]])
        cy_ = neckY + ch * 0.55
        sphere(b.P('clasp', glaze, w_torso, 70), (0, cy_, neckZ + 0.065 * K + 0.008), 0.014, 6, 3, (1.0, 1.0, 0.55))
        # the placket and the buttons down the coat's front, celadon and cobalt by turns
        pl = b.P('placket', shade(coat, 0.86), w_torso, 40)
        ys = [neckY - 0.08, chestY, waistY + 0.13, waistY + 0.03]
        vv = []
        for y in ys:
            z = torso_z(y, 0) + 0.004
            vv += [(-0.016, y, z), (0.016, y, z)]
        facing(pl, vv, [[2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1] for i in range(len(ys) - 1)], normal=(0, 0, 1))
        bt_g = b.P('buttonsG', glaze, 'torso', 70)
        bt_c = b.P('buttonsC', cobalt, 'torso', 70)
        y0 = (chestY - 0.02) if name == 'arch2' else (neckY - 0.11)
        nb = 4 if name == 'arch2' else 5
        for k in range(nb):
            y = y0 + (waistY + 0.05 - y0) * k / (nb - 1)
            sphere(bt_g if k % 2 == 0 else bt_c, (0, y, torso_z(y, 0) + 0.01), 0.012, 6, 3, (1.0, 1.0, 0.6))
        # the collar's cobalt piping round its top edge
        pi_ = b.P('collarPiping', cobalt if name != 'arch2' else glaze, w_torso, 50)
        top = crs[-1]
        loft(pi_, [[(x * 1.03, y - 0.012, neckZ + (z - neckZ) * 1.03) for x, y, z in top], [(x * 1.03, y + 0.001, neckZ + (z - neckZ) * 1.03) for x, y, z in top]])
        # the yoke's seam across the chest and the shoulders
        ys_ = chestY + 0.06
        hw, zf, zb, p = sec_at(TS, ys_)
        yk = b.P('yoke', shade(coat, 0.8), w_torso, 50)
        loft(yk, [ring(ys_ - 0.008, hw + 0.003, zf + 0.003, zb - 0.003, N, p, cz=zc(ys_)), ring(ys_ + 0.008, hw + 0.003, zf + 0.003, zb - 0.003, N, p, cz=zc(ys_))])
        # the belt's glazed buckle
        fz = TS[0][2] * 1.05 + zc(waistY)
        box(b.P('buckle', glaze, 'hips', 30), -0.026, 0.026, waistY - 0.022, waistY + 0.026, fz - 0.004, fz + 0.01)
        # two pockets with flaps on the coat's skirt at the hips, a small glazed button on each flap; the back vent
        pk = b.P('pocket', shade(coat, 0.9), coat_w, 40)
        pf = b.P('pocketFlap', trim, coat_w, 40)
        pb = b.P('pocketButton', glaze, coat_w, 50)
        for iu in (N * 0.17, N * 0.83):
            p, o = loft_pt(skirt, 1.32, iu, 0.006, 0.0)
            patch(pk, p, o, 0.058, 0.07, math.pi / 4)
            pf_, o2 = loft_pt(skirt, 1.12, iu, 0.009, 0.0)
            patch(pf, pf_, o2, 0.062, 0.03, math.pi / 4)
            pq_, o3 = loft_pt(skirt, 1.14, iu, 0.013, 0.0)
            patch(pb, pq_, o3, 0.009, 0.009, 0.0, 6)
        vt = b.P('vent', shade(coat, 0.62), coat_w, 40)
        pts = [loft_pt(skirt, j, N / 2, 0.004, 0.0) for j in (1.45, 2.0, 2.5, 2.96)]
        vv = []
        for (p, o) in pts:
            vv += [(p[0] - 0.005, p[1], p[2]), (p[0] + 0.005, p[1], p[2])]
        facing(vt, vv, [[2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1] for i in range(len(pts) - 1)], normal=(0, 0, -1))
        # mended: a patch of another cloth on the coat (worn, cared for), with a darker stitched border
        mp = b.P('mend', mix(coat, '#8a8070', 0.35), coat_w, 40)
        if name == 'arch1':
            p, o = loft_pt(skirt, 1.6, 2.2, 0.005, 0.0)
            patch(mp, p, o, 0.045, 0.055, 0.3)
        elif name == 'arch2':
            p, o = loft_pt(skirt, 2.55, N * 0.62, 0.005, 0.0)
            patch(mp, p, o, 0.04, 0.035, 0.0)
        else:
            p, o = loft_pt(skirt, 1.4, N * 0.38, 0.005, 0.0)
            patch(mp, p, o, 0.04, 0.05, -0.25)
        if name == 'arch1':   # the slate tablet at the belt: a wooden frame round a dark slate, hung at the left hip
            sx_ = seatR * 1.1 + 0.012
            fr = b.P('slateFrame', '#7a5a3a', 'hips', 30)
            box(fr, sx_, sx_ + 0.014, waistY - 0.2, waistY - 0.02, -0.07, 0.07)
            box(b.P('slate', L.get('slate', '#4a5058'), 'hips', 30), sx_ + 0.012, sx_ + 0.018, waistY - 0.19, waistY - 0.03, -0.06, 0.06)
            tube(b.P('slateCord', belt_c, 'hips', 40), (sx_ - 0.01, waistY + 0.0, 0.0), (sx_ + 0.006, waistY - 0.03, 0.0), 0.006, 0.006, 5)
        if name == 'arch2':   # the ceramic pendant: a glazed disc with a cobalt eye, on a cord from the collar
            py = chestY + 0.03
            pz = torso_z(py, 0) + 0.014
            cd = b.P('cord', '#2a2228', 'torso', 40)
            for sxx in (1, -1):
                tube(cd, (sxx * 0.05, neckY - 0.06, torso_z(neckY - 0.06, 0.05) + 0.01), (sxx * 0.006, py + 0.03, pz), 0.004, 0.004, 4, cap=False)
            sphere(b.P('pendant', glaze, 'torso', 70), (0, py, pz), 0.026, 8, 5, (1.0, 1.15, 0.38))
            sphere(b.P('pendantEye', cobalt, 'torso', 70), (0, py, pz + 0.008), 0.011, 6, 4, (1.0, 1.0, 0.4))
        if name == 'arch3':   # the satchel: a strap from the right shoulder across the chest, the bag at the left hip
            sc = L.get('satchel', '#7a5a3a')
            st = b.P('satchelStrap', shade(sc, 0.8), 'torso', 50)
            sp_ = [(-0.1 * W, shY + 0.02, zc(shY) + 0.05), (-0.02, chestY + 0.02, torso_z(chestY + 0.02, -0.02) + 0.012),
                   (0.08 * W, waistY + 0.07, torso_z(waistY + 0.07, 0.08) + 0.012), (seatR + 0.01, waistY - 0.04, 0.0)]
            for a_, c_ in zip(sp_, sp_[1:]):
                tube(st, a_, c_, 0.014, 0.014, 5, squash=0.4, cap=False)
            spb = [(-0.1 * W, shY + 0.02, zc(shY) + 0.05), (-0.04 * W, chestY, torso_back_z(chestY, -0.04) - 0.012),
                   (0.07 * W, waistY + 0.06, torso_back_z(waistY + 0.06, 0.07) - 0.012), (seatR + 0.01, waistY - 0.04, 0.0)]
            for a_, c_ in zip(spb, spb[1:]):
                tube(st, a_, c_, 0.014, 0.014, 5, squash=0.4, cap=False)
            bx = seatR + 0.03
            box(b.P('satchel', sc, 'hips', 30), bx - 0.03, bx + 0.03, waistY - 0.2, waistY - 0.04, -0.09, 0.09)
            box(b.P('satchelFlap', shade(sc, 0.82), 'hips', 30), bx + 0.028, bx + 0.038, waistY - 0.12, waistY - 0.035, -0.088, 0.088)
            sphere(b.P('satchelClasp', glaze, 'hips', 60), (bx + 0.04, waistY - 0.11, 0.0), 0.01, 5, 3, (0.5, 1.0, 1.0))
    else:
        # the short cape: from the base of the neck over the shoulders and the upper back, open at the front
        long_ = name == 'reed3'
        cp = L.get('cape', '#8a7a4a')
        cy0 = neckY - 0.01
        # a capelet: round over the shoulders (not a flat yoke), flaring to the upper arm; the elder's falls at the back
        # to the waist as a panel
        crs = [ring(cy0 + 0.012, 0.078 * K, 0.07 * K, -0.07 * K, N, 0.9, cz=neckZ),
               ring(neckY - 0.022, shX + 0.016, 0.104 * W, -0.11 * W, N, 0.66, cz=zc(neckY)),
               ring(shY - 0.02, shX + 0.058, 0.116 * W, -0.128 * W, N, 0.64, cz=zc(shY)),
               ring(shY - 0.11, shX + 0.085, 0.128 * W, -0.146 * W, N, 0.68, cz=zc(shY - 0.11))]
        if long_:
            crs.append(ring(waistY - 0.04, shX + 0.07, 0.13 * W, -0.17 * W, N, 0.72, cz=zc(waistY)))
        skip = {(j, i) for j in range(1, len(crs) - 1) for i in (0, N - 1)}
        if long_:   # (below the capelet only the back panel goes on down)
            skip |= {(len(crs) - 2, i) for i in range(N) if crs[-2][i][2] > zc(shY) - 0.02 or crs[-2][(i + 1) % N][2] > zc(shY) - 0.02}
        cape_w = lambda p: w_torso(p) if p[1] > waistY + 0.05 else w_skirt(p, 0.1)
        open_loft(b.P('cape', cp, cape_w, 55), crs, skip)
        # its edge: a woven band along the hem
        ra = crs[-1]
        t_ = 0.03 / (crs[-2][0][1] - ra[0][1])
        top_ = [tuple(a[k] + (c[k] - a[k]) * t_ for k in range(3)) for a, c in zip(ra, crs[-2])]
        hskip = {(0, i) for (j, i) in skip if j == len(crs) - 2}
        open_loft(b.P('capeHem', shade(cp, 0.75), cape_w, 50), [[(x * 1.02, y, z * 1.02) for x, y, z in ra], [(x * 1.02, y, z * 1.02) for x, y, z in top_]], hskip)
        # the tie at the throat
        sphere(b.P('capeTie', shade(cp, 0.6), 'torso', 50), (0, cy0 - 0.03, neckZ + 0.066 * K), 0.016, 6, 4)
        # the pole across the back (reed1 the gauge pole, reed2 the rake, reed3 the staff), the top end over the left shoulder
        bz = torso_back_z(chestY, 0) - 0.06
        lo = (-0.28 * W, hipsY - 0.12, bz + 0.02)
        hi = (0.42 * W, shY + 0.3, bz - 0.03)
        if long_:
            lo, hi = (-0.26 * W, hipsY - 0.16, bz - 0.01), (0.4 * W, shY + 0.34, bz - 0.06)
        if name == 'reed1':
            pc = '#b8a070'
            po = b.P('pole', pc, 'torso', 40)
            tube(po, lo, hi, 0.014, 0.013, 6)
            mk = b.P('poleMarks', '#3a3a34', 'torso', 40)
            for t in (0.55, 0.68, 0.81, 0.94):
                q0, q1 = lerp(lo, hi, t), lerp(lo, hi, t + 0.03)
                tube(mk, q0, q1, 0.0155, 0.0155, 6, cap=False)
            sphere(b.P('poleFloat', '#c84a2a', 'torso', 60), lerp(lo, hi, 1.02), 0.026, 7, 5)
        elif name == 'reed2':
            rk = L.get('rake', '#8a6a40')
            tube(b.P('rake', rk, 'torso', 40), lo, hi, 0.015, 0.014, 6)
            ax_ = norm(tuple(hi[k] - lo[k] for k in range(3)))
            perp = norm(cross(ax_, (0, 0, 1)))
            hd_ = b.P('rakeHead', shade(rk, 0.8), 'torso', 30)
            c0 = hi
            a0 = tuple(c0[k] - perp[k] * 0.14 for k in range(3))
            a1 = tuple(c0[k] + perp[k] * 0.14 for k in range(3))
            tube(hd_, a0, a1, 0.014, 0.014, 6, squash=0.6)
            tn = b.P('rakeTines', '#6a6a62', 'torso', 30)
            for k_ in range(5):
                q = lerp(a0, a1, 0.1 + 0.8 * k_ / 4)
                tube(tn, q, tuple(q[k] + ax_[k] * 0.07 - 0.0 for k in range(3)), 0.006, 0.004, 4, hard=True)
        else:
            sf = L.get('staff', '#7a6040')
            tube(b.P('staff', sf, 'torso', 40), lo, hi, 0.017, 0.015, 6)
            # its top: a crook of bent reed, wrapped where the hand holds it
            ax_ = norm(tuple(hi[k] - lo[k] for k in range(3)))
            perp = norm(cross(ax_, (0, 0, 1)))
            pts = [hi]
            for k_ in range(1, 4):
                a = math.pi * k_ / 3
                pts.append(tuple(hi[k] + ax_[k] * 0.05 * math.sin(a) + perp[k] * 0.05 * (1 - math.cos(a)) for k in range(3)))
            for a_, c_ in zip(pts, pts[1:]):
                tube(b.P('staffCrook', sf, 'torso', 50), a_, c_, 0.015, 0.014, 6)
            q0, q1 = lerp(lo, hi, 0.66), lerp(lo, hi, 0.74)
            tube(b.P('staffWrap', shade(sf, 0.65), 'torso', 40), q0, q1, 0.019, 0.019, 6, cap=False)
        # the strap holding it: from the right shoulder down across to the left hip (front), round the back
        stc = shade(L.get('belt', '#5a4a2a'), 0.9)
        st = b.P('poleStrap', stc, 'torso', 50)
        spf = [(-0.08 * W, shY + 0.02, zc(shY) + 0.05), (0.0, chestY, torso_z(chestY, 0.0) + 0.01), (0.1 * W, waistY + 0.06, torso_z(waistY + 0.06, 0.1) + 0.01)]
        for a_, c_ in zip(spf, spf[1:]):
            tube(st, a_, c_, 0.012, 0.012, 5, squash=0.4, cap=False)
        # the pouch at the right hip (seeds; reed1's satchel of slates)
        if name == 'reed1':
            sc = L.get('satchel', '#6a4a2a')
            bx = -(seatR + 0.03)
            box(b.P('satchel', sc, 'hips', 30), bx - 0.03, bx + 0.03, waistY - 0.17, waistY - 0.03, -0.075, 0.075)
            sl = b.P('slates', L.get('slate', '#4a5058'), 'hips', 30)
            box(sl, bx - 0.012, bx - 0.004, waistY - 0.06, waistY + 0.02, -0.05, 0.03)
            box(sl, bx + 0.004, bx + 0.012, waistY - 0.06, waistY + 0.0, -0.02, 0.055)
            box(b.P('satchelFlap', shade(sc, 0.8), 'hips', 30), bx - 0.034, bx - 0.026, waistY - 0.1, waistY - 0.025, -0.074, 0.074)
        else:
            pc = L.get('pouch', '#7a5a3a')
            bx = -(seatR + 0.035)
            sphere(b.P('pouch', pc, 'hips', 60), (bx, waistY - 0.09, 0.02), 0.055, 8, 5, (0.75, 1.0, 0.9))
            tube(b.P('pouchTie', shade(pc, 0.7), 'hips', 50), (bx, waistY - 0.04, 0.02), (bx + 0.012, waistY - 0.0, 0.02), 0.02, 0.016, 6)

    # ---------------------------------------------------------------- arms and hands
    for s, sx in (('L', 1), ('R', -1)):
        sh, el, hd = bp('sh' + s), bp('el' + s), bp('hand' + s)
        upw = lambda p, s=s, e=el[1]: {'sh' + s: 1 - smooth(e + 0.06, e - 0.04, p[1]), 'el' + s: smooth(e + 0.06, e - 0.04, p[1])}
        wrist = lerp(el, hd, 0.84)
        if reed:
            # bare thin arms, a woven band on the forearm, speckled at the shoulder
            ra = 0.042 * W
            tube(b.P('upper' + s, skin, upw, 50), (sh[0] - sx * 0.02, sh[1] + 0.02, sh[2]), el, ra, ra * 0.86, 8, cap=False)
            sphere(b.P('elbow' + s, skin, 'el' + s, 50), el, ra * 0.88, 7, 5, exact=True)
            tube(b.P('fore' + s, skin, 'el' + s, 50), el, hd, ra * 0.86, ra * 0.66, 8, cap=False)
            tube(b.P('armBand' + s, trim, 'el' + s, 40), lerp(el, hd, 0.55), lerp(el, hd, 0.72), ra * 0.92, ra * 0.86, 8)
            sphere(b.P('shoulder' + s, skin, 'sh' + s, 50), (sh[0] - sx * 0.014, sh[1] + 0.004, sh[2]), ra * 1.08, 7, 5, (1.0, 0.85, 1.0), exact=True)
            hr = 0.046 * W
        else:
            ra = 0.05 * W * (0.94 if fem else 1)
            rolled = name == 'arch3'
            tube(b.P('upper' + s, coat, upw, 50), (sh[0] - sx * 0.02, sh[1] + 0.025, sh[2]), el, ra * 1.08, ra * 1.0, 10, cap=False)
            sphere(b.P('elbow' + s, skin if rolled else coat, 'el' + s, 50), el, ra * (0.84 if rolled else 1.0), 7, 4, exact=True)
            if rolled:   # the sleeves rolled above the elbow: a roll of cloth, the forearm bare
                tube(b.P('roll' + s, trim, upw, 40), lerp(sh, el, 0.62), lerp(sh, el, 0.88), ra * 1.22, ra * 1.16, 10)
                tube(b.P('fore' + s, skin, 'el' + s, 50), el, hd, ra * 0.84, ra * 0.64, 10, cap=False)
            else:
                tube(b.P('fore' + s, coat, 'el' + s, 50), el, wrist, ra * 1.0, ra * 0.94, 10, cap=False)
                tube(b.P('cuff' + s, L.get('cobalt', trim) if name == 'arch2' else trim, 'el' + s, 40), lerp(el, hd, 0.74), lerp(el, hd, 0.9), ra * 1.06, ra * 1.04, 10)
                cb_ = lerp(el, hd, 0.82)
                patch(b.P('cuffButton', L.get('glaze', '#6fa89a'), 'el' + s, 50), (cb_[0] + sx * ra * 1.07, cb_[1], cb_[2]), (sx, 0, 0.2), 0.008, 0.008, 0.0, 6)
                if name == 'arch1' and s == 'R':   # (a darned elbow)
                    patch(b.P('mendElbow', mix(coat, '#8a8070', 0.35), 'el' + s, 40), (el[0] - sx * 0.002, el[1] + 0.01, el[2] - ra * 1.02), (0, 0.1, -1), 0.032, 0.036)
            sphere(b.P('shoulder' + s, coat, 'sh' + s, 50), (sh[0] - sx * 0.016, sh[1] + 0.004, sh[2]), ra * 1.06, 7, 4, (1.0, 0.85, 1.0), exact=True)
            hr = 0.048 * W
        ax = [hd[i] - wrist[i] for i in range(3)]
        al = math.sqrt(sum(c * c for c in ax)) or 1
        hc_ = tuple(hd[i] + ax[i] / al * hr * 0.55 for i in range(3))
        hp_ = b.P('hand' + s, skin, 'hand' + s, 60)
        sphere(hp_, hc_, hr, 10, 7)
        hand_detail(hp_, hc_, hr, sx)

    # ---------------------------------------------------------------- neck and head
    Hc = (0.0, headY + (0.1 if reed else 0.13) * K, headZ)
    if reed:
        tube(b.P('neck', skin, lambda p: {'neck': 1 - smooth(headY - 0.02, headY + 0.03, p[1]), 'head': smooth(headY - 0.02, headY + 0.03, p[1])}, 60),
             (0, neckY - 0.03, neckZ), (0, headY + 0.05, headZ), 0.074 * K, 0.084 * K, 10)
    else:   # the long slender neck
        tube(b.P('neck', skin, lambda p: {'neck': 1 - smooth(headY - 0.03, headY + 0.03, p[1]), 'head': smooth(headY - 0.03, headY + 0.03, p[1])}, 60),
             (0, neckY - 0.06, neckZ), (0, headY + 0.04, headZ), 0.05 * K, 0.046 * K, 10)
    head_w = lambda p: {'head': 1.0}
    jaw, cheek = pp.get('jaw', 1.0), pp.get('cheek', 1.0)
    HS = []
    for dy, hw, zf, zb, p in (REED_HEAD if reed else ARCH_HEAD):
        kw = jaw if dy < (-0.07 if reed else -0.1) else cheek if dy < 0.0 else 1.0
        HS.append((Hc[1] + dy * K, hw * K * kw, zf * K * (0.97 + 0.03 * kw), zb * K, p))
    HS = refine(HS, (0, 1, 7, 8) if reed else (0, 1, 2, 7, 8, 9))
    loft(b.P('head', skin, head_w, 80), [ring(y, hw, zf, zb, HEAD_N, p, cz=Hc[2]) for y, hw, zf, zb, p in HS], cap_bottom=True, cap_top=True)

    def front(x, y):
        hw, zf, zb, p = sec_at(HS, y)
        return Hc[2] + ring_front(hw, zf, p, x)

    def head_pt(a, y, lift=0.0):
        """The head's surface at angle a (0: the front, + to the model's left) and height y."""
        hw, zf, zb, p = sec_at(HS, y)
        sa, ca = math.sin(a), math.cos(a)
        x = hw * math.copysign(abs(sa) ** p, sa)
        z = Hc[2] + (zf * abs(ca) ** p if ca >= 0 else zb * abs(ca) ** p)
        n = norm((x, (y - Hc[1]) * 0.6, z - Hc[2]))
        return tuple((x, y, z)[k] + n[k] * lift for k in range(3)), n

    # the eyes: white, iris, pupil, glint and a lid (flat, a hair proud of the face)
    eyS = pp.get('eyeS', 1.0)
    if reed:   # large and round, set high on the wide head
        ey, ex = Hc[1] + 0.036 * K, 0.086 * K
        w, h = 0.04 * K * eyS, 0.039 * K * eyS
        lo_, hi_ = 1.0, 1.3
    else:      # almond, heavy-lidded and calm
        ey, ex = Hc[1] - 0.004 * K, 0.05 * K
        w, h = 0.032 * K * eyS, 0.0195 * K * eyS
        lo_, hi_ = pp.get('lid', 0.5), 1.38
    lidc = shade(skin, 0.62) if reed else shade(skin, 0.68)
    pupil = '#10141e'   # (a touch blue: the gaze slides it, characters.js irisOf)
    for sxx in (1, -1):
        cx = sxx * ex
        on = lambda dx, dy, lift=0.0, cx=cx: (cx + dx, ey + dy, front(cx + dx, ey + dy) + 0.004 + lift)
        ts = [2 * math.pi * k / 12 for k in range(12)]
        if reed:
            wq = [on(w * math.cos(t), h * math.sin(t)) for t in ts]
            ic, ir = 0.0, h * 0.8
            iq = [on(ic + ir * math.cos(t), ir * math.sin(t), 0.0012) for t in ts]
            pq = [on(ic + ir * 0.5 * math.cos(t), ir * 0.56 * math.sin(t), 0.0022) for t in ts]
        else:
            wq = [on(w * math.cos(t), h * math.sin(t) * (1.0 if math.sin(t) > 0 else 0.8) + sxx * h * 0.12 * math.cos(t)) for t in ts]
            ic, ir = -sxx * w * 0.08, h * 0.88
            iq = [on(ic + ir * 0.92 * math.cos(t), ir * math.sin(t), 0.0012) for t in ts]
            pq = [on(ic + ir * 0.42 * math.cos(t), ir * 0.46 * math.sin(t), 0.0022) for t in ts]
        gl = [on(ic - sxx * ir * 0.35 + ir * 0.16 * math.cos(t), ir * 0.3 + ir * 0.16 * math.sin(t), 0.003) for t in ts[::2]]
        lid = [on(-w * 1.1, h * 0.05 * lo_, 0.0028), on(-w * 0.55, h * 0.9 * lo_, 0.0028), on(0, h * 1.02 * lo_, 0.0028), on(w * 0.55, h * 0.94 * lo_, 0.0028), on(w * 1.12, h * 0.2 * lo_, 0.0028),
               on(w * 1.05, h * 0.55, 0.0028), on(w * 0.55, h * (hi_ - 0.04), 0.0028), on(0, h * hi_, 0.0028), on(-w * 0.55, h * (hi_ - 0.08), 0.0028), on(-w * 1.04, h * 0.4, 0.0028)]
        quads = [(wq, '#efe8da' if not reed else '#f2ecd0'), (iq, L.get('eyes', '#2a2a20')), (pq, pupil), (gl, '#f4f0e8'), (lid, lidc, 'strip')]
        b.eye(on(0, 0), quads)
        if pp.get('lashes'):   # (ORDER-144: the women's lashes, three short dark strokes off the lid's outer top)
            lp_ = b.P('lashes', '#1e1a16', head_w, 40)
            for k_ in range(3):
                a0 = on(sxx * w * (0.45 + 0.25 * k_), h * ((hi_ - 0.05) - 0.28 * k_), 0.003)
                a1 = (a0[0] + sxx * 0.009 * K, a0[1] + (0.01 - 0.004 * k_) * K, a0[2] + 0.002)
                tube(lp_, a0, a1, 0.0022 * K, 0.0012 * K, 4, hard=True)

    # brows: a ribbon over each eye (the reed people's a ridge of darker skin; the arch dwellers' in the hair's colour)
    bs, bt, ba = pp.get('browS', 1.0), pp.get('browTilt', 0.0), pp.get('browAsym', 0.0)
    if reed:
        bcol = shade(L.get('speck', skin), 0.82)
    else:
        bcol = hair if sum(int(hair[i:i + 2], 16) for i in (1, 3, 5)) < 420 else mix(hair, '#4a4856', 0.5)
    bw_ = b.P('brows', bcol, head_w, 30)
    for sxx in (1, -1):
        up_ = ba * h * 0.1 * sxx
        if reed:   # just over the lid, following the eye's round top (kept under 9 cm over the eye for the face acting)
            line = [(sxx * (ex - w * 0.95), ey + h * (1.35 + bt * 0.2) + up_), (sxx * ex, ey + h * 1.62 + up_), (sxx * (ex + w * 1.0), ey + h * (1.3 - bt * 0.2) + up_)]
            thick = [h * 0.13 * bs, h * 0.15 * bs, h * 0.1 * bs]
        else:
            line = [(sxx * (ex - w * 1.0), ey + h * (2.2 + bt) + up_), (sxx * ex, ey + h * 2.55 + up_), (sxx * (ex + w * 1.1), ey + h * (2.0 - bt) + up_)]
            thick = [h * 0.36 * bs, h * 0.32 * bs, h * 0.2 * bs]
        vv = []
        for (x, y), t in zip(line, thick):
            vv += [(x, y - t, front(x, y - t) + 0.005), (x, y + t, front(x, y + t) + 0.005)]
        facing(bw_, vv, [[2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1] for i in range(len(line) - 1)], normal=(0, 0, 1))

    # the nose, the mouth
    mw, ml, mas = pp.get('mouthW', 1.0), pp.get('mouthLift', 1.0), pp.get('mouthAsym', 0.0)
    if reed:
        # no nose to speak of: two small nostrils low between the eyes; a small mouth
        ny = Hc[1] - 0.02 * K
        nc = b.P('nostrils', shade(skin, 0.5), head_w, 30)
        for sxx in (1, -1):
            x = sxx * 0.016 * K
            patch(nc, (x, ny, front(x, ny) + 0.003), (sxx * 0.15, 0.1, 1), 0.006 * K, 0.004 * K, 0.0, 6)
        # no outer ears: a smooth slit on each side of the head, a little behind and below the eye
        es_ = b.P('earSlits', shade(skin, 0.55), head_w, 30)
        for sxx in (1, -1):
            p, n = head_pt(sxx * 1.45, Hc[1] + 0.0 * K, 0.002)
            patch(es_, p, n, 0.006 * K, 0.022 * K, 0.0, 6)
        mhh = 0.008 * K
        my_ = Hc[1] - 0.058 * K
        mhw = 0.03 * K * mw
    else:
        # the long straight nose: a narrow bridge from between the eyes down to a modest tip
        ns = pp.get('noseS', 1.0)
        nt_y = Hc[1] - 0.066 * K * ns
        nz0 = front(0, ey + 0.012) + 0.002
        nz1 = front(0, nt_y) + 0.021 * K * ns
        nc = mix(skin, '#8a6a88', 0.12)
        np_ = b.P('nose', nc, head_w, 60)
        tube(np_, (0, ey + 0.016, nz0 - 0.008), (0, nt_y + 0.008, nz1 - 0.006), 0.011 * K, 0.0135 * K, 6, cap=False)
        sphere(np_, (0, nt_y + 0.004, nz1 - 0.008), 0.014 * K * ns, 7, 5, (1.05, 0.9, 1.0))
        mhh = 0.011 * K
        my_ = Hc[1] - 0.106 * K
        mhw = 0.031 * K * mw
    mp_, mlens, mt_ = mouth_lens(0.0, my_, mhw, mhh, 0.0065 * ml * K, front, 9, 0.004)
    if mas:
        mlens = [(x, y + mas * 0.004 * K * (x / mhw), z) for x, y, z in mlens]
    b.mouth(mp_, [(mlens, '#4e2228' if not reed else '#3e2a1e')], rest=0.3, drop=-0.4 * mhh, tilt=mt_)

    if reed:
        # no outer ears; the crest of frond plumes along the crown, sweeping back, the middle ones the tallest
        pc = L.get('plume', '#c8a050')
        pl = b.P('plumes', pc, head_w, 55)
        rib = b.P('plumeRibs', shade(pc, 0.62) if name != 'reed3' else shade(pc, 0.8), head_w, 40)
        droop = 0.55 if name == 'reed3' else 0.0
        # (root dy, root z, length, the spread's tilt): along the crown's middle from the brow back, the middle ones longest
        CREST = [(0.13, 0.045, 0.19, 0.0, 0.75), (0.14, 0.012, 0.25, 0.09, -0.75), (0.142, -0.022, 0.29, 0.0, 0.75), (0.136, -0.058, 0.25, -0.09, -0.75),
                 (0.122, -0.092, 0.19, 0.0, 0.75), (0.1, 0.0, 0.15, 0.6, 0.3), (0.1, 0.0, 0.15, -0.6, -0.3)]
        for k_, (dy, dz, ln, out_, tilt) in enumerate(CREST):
            sx_ = 1 if out_ > 0 else -1 if out_ < 0 else 0
            yy = Hc[1] + dy * K - 0.01
            if sx_:   # (two short side fronds over the temples: the crest's fan from the front)
                hw_, zf_, zb_, p_ = sec_at(HS, yy)
                root = (sx_ * hw_ * 0.55, yy + 0.012, Hc[2] - 0.01 * K)
                d1 = norm((sx_ * 0.9, 0.8 - droop * 0.5, -0.35))
                d2 = norm((sx_ * 0.7, -0.25 - droop, -0.7))
            else:
                root = (0.0, yy, Hc[2] + dz * K)
                d1 = norm((0.0, 1.0 - droop * 0.6, -0.18 - 0.16 * k_))
                d2 = norm((0.0, -0.1 - droop, -1.0))
            side = norm((math.cos(tilt), math.sin(tilt) * 0.5, -abs(math.sin(tilt)) * 0.3))
            spine = frond(pl, root, d1, d2, ln * K, 0.044 * K, side, 6)
            for a_, c_ in zip(spine[:-2], spine[1:-1]):
                n_ = norm(cross(side, norm(tuple(c_[i] - a_[i] for i in range(3)))))
                lift = tuple(n_[i] * 0.003 for i in range(3))
                tube(rib, tuple(a_[i] + lift[i] for i in range(3)), tuple(c_[i] + lift[i] for i in range(3)), 0.0045 * K, 0.0035 * K, 4, cap=False, hard=True)
        # the speckles: darker spots on the crown, the back of the head and the shoulders
        spk = L.get('speck', shade(skin, 0.7))
        sp = b.P('speckHead', spk, head_w, 30)
        import random
        rnd = random.Random(sum(map(ord, name)))
        for k_ in range(16):
            a = rnd.uniform(-2.6, 2.6)
            if abs(a) < 0.9:
                y = Hc[1] + rnd.uniform(0.12, 0.138) * K   # (on the crown: well over the brows, clear of the face acting's band)
            else:
                y = Hc[1] + rnd.uniform(-0.02, 0.12) * K
            p, n = head_pt(a, y, 0.003)
            patch(sp, p, n, rnd.uniform(0.006, 0.01) * K, rnd.uniform(0.005, 0.008) * K, rnd.uniform(0, 3), 6)
        for s, sx in (('L', 1), ('R', -1)):
            sh, el = bp('sh' + s), bp('el' + s)
            ss = b.P('speckShoulder' + s, spk, lambda p, s=s, e=el[1]: {'sh' + s: 1 - smooth(e + 0.06, e - 0.04, p[1]), 'el' + s: smooth(e + 0.06, e - 0.04, p[1])}, 30)
            a0 = (sh[0] - sx * 0.02, sh[1] + 0.02, sh[2])
            ax_ = norm(tuple(el[k] - a0[k] for k in range(3)))
            for k_ in range(7):
                t = rnd.uniform(0.18, 0.5)
                c = lerp(a0, el, t)
                ang = rnd.uniform(-1.4, 1.4)   # (round the outside of the arm, front to back)
                n = norm((sx * math.cos(ang), 0.0, math.sin(ang)))
                r_ = 0.042 * W * (1 - 0.14 * t) + 0.002
                p = tuple(c[k] + n[k] * r_ for k in range(3))
                patch(ss, p, n, rnd.uniform(0.005, 0.008), rnd.uniform(0.004, 0.007), rnd.uniform(0, 3), 6)
    else:
        # the small ears laid flat against the head, level with the eyes
        ec = mix(skin, '#9a7a9a', 0.15)
        for sxx in (1, -1):
            yy = ey - 0.01 * K
            hw_, zf_, zb_, p_ = sec_at(HS, yy)
            sphere(b.P('ear', ec, head_w, 60), (sxx * (hw_ - 0.004), yy, Hc[2] - 0.022 * K), 0.03 * K, 6, 4, (0.32, 1.0, 0.62), exact=True)
        # the hair: each one's own
        def hair_shell(part, line_front, line_side, line_back, lift=0.008, top=0.212, cols=17, rows=5):
            vv = []
            for j in range(rows):
                for i in range(cols):
                    a = -math.pi + 2 * math.pi * i / (cols - 1)   # (round from the back through the front: the seam at the nape)
                    ca = math.cos(a)
                    hl = (line_front if ca > 0 else line_back) * abs(ca) + line_side * (1 - abs(ca))
                    y = Hc[1] + (hl + (top - hl) * (j / (rows - 1)) ** 0.9) * K
                    hw, zf, zb, p = sec_at(HS, y)
                    sa = math.sin(a)
                    x = hw * math.copysign(abs(sa) ** p, sa)
                    cc = math.copysign(abs(ca) ** p, ca)
                    z = Hc[2] + (zf * cc if cc >= 0 else -zb * cc)
                    r = math.hypot(x, z - Hc[2]) or 1
                    vv.append((x + x / r * lift, y + lift * (j / (rows - 1)), z + (z - Hc[2]) / r * lift))
            ff = [[j * cols + i, j * cols + i + 1, (j + 1) * cols + i + 1, (j + 1) * cols + i] for j in range(rows - 1) for i in range(cols - 1)]
            vv.append((0, Hc[1] + top * K + lift * 1.6, Hc[2] - 0.01 * K))
            c = len(vv) - 1
            ff += [[(rows - 1) * cols + i, (rows - 1) * cols + i + 1, c] for i in range(cols - 1)]
            facing(part, vv, ff, ref=(0, Hc[1] - 0.05 * K, Hc[2]))
        if hm == 'arch1':   # pale hair swept straight back from a high forehead, gathered in a short low tail
            hair_shell(b.P('hair', hair, head_w, 60), 0.13, 0.05, -0.1, lift=0.01)
            tz = Hc[2] - 0.13 * K
            tube(b.P('hairTail', shade(hair, 0.9), head_w, 50), (0, Hc[1] - 0.04 * K, tz), (0, Hc[1] - 0.12 * K, tz - 0.035 * K), 0.026 * K, 0.014 * K, 6)
            # combed back: raised strands over the crown from the hairline to the nape
            st_ = b.P('hairStrands', shade(hair, 1.12), head_w, 60)
            for sx_ in (-1.5, -0.5, 0.5, 1.5):
                a0 = sx_ * 0.26
                path = [head_pt(a0, Hc[1] + 0.14 * K, 0.0105), head_pt(a0 * 1.15, Hc[1] + 0.19 * K, 0.0105), head_pt(math.pi - a0 * 1.05, Hc[1] + 0.185 * K, 0.0105),
                        head_pt(math.pi - a0 * 0.9, Hc[1] + 0.11 * K, 0.0105), head_pt(math.pi - a0 * 0.7, Hc[1] + 0.02 * K, 0.0105)]
                for (a_, _), (c_, _) in zip(path, path[1:]):
                    tube(st_, a_, c_, 0.006 * K, 0.006 * K, 4, cap=False, hard=True)
        elif hm == 'arch2':   # dark hair drawn up into a tall knot at the back of the crown, a glazed pin through it
            hair_shell(b.P('hair', hair, head_w, 60), 0.12, 0.04, -0.09, lift=0.01)
            kc = (0, Hc[1] + 0.2 * K, Hc[2] - 0.08 * K)
            sphere(b.P('hairKnot', shade(hair, 1.1), head_w, 60), kc, 0.05 * K, 8, 6, (0.85, 1.3, 0.85))
            tube(b.P('hairPin', L.get('glaze', '#7ab0a2'), head_w, 50), (kc[0] - 0.075 * K, kc[1] - 0.01, kc[2]), (kc[0] + 0.075 * K, kc[1] + 0.02, kc[2]), 0.006, 0.006, 5)
            # a cobalt band wound round the knot's base
            loft(b.P('knotBand', L.get('cobalt', '#2e528f'), head_w, 60), [ring(kc[1] - 0.045 * K, 0.04 * K, 0.04 * K, -0.04 * K, 10, 0.9, cz=kc[2]), ring(kc[1] - 0.025 * K, 0.044 * K, 0.044 * K, -0.044 * K, 10, 0.9, cz=kc[2])])
        else:   # short dark hair, a forelock falling to one side
            hair_shell(b.P('hair', hair, head_w, 60), 0.115, 0.04, -0.075, lift=0.012)
            yq = Hc[1] + 0.13 * K
            sphere(b.P('forelock', shade(hair, 1.12), head_w, 50), (0.03 * K, yq, front(0.03 * K, yq) - 0.006), 0.05 * K, 8, 5, (1.1, 0.42, 0.55), exact=True)
            # tousled: tufts standing off the crown (a young head of hair, not a cap)
            tf = b.P('tufts', shade(hair, 1.06), head_w, 50)
            for a_, dy_, r_ in ((0.5, 0.17, 0.034), (-0.4, 0.18, 0.036), (1.3, 0.13, 0.03), (-1.4, 0.12, 0.03), (2.4, 0.15, 0.034), (-2.6, 0.14, 0.032)):
                q_, n_ = head_pt(a_, Hc[1] + dy_ * K, 0.008)
                sphere(tf, q_, r_ * K, 6, 3, (1.0, 0.6, 1.0), exact=True)
        if pp.get('age'):   # (an older face: a fine crease from each side of the nose toward the mouth's corner)
            ag = b.P('ageLines', shade(skin, 0.9), head_w, 30)
            for sxx in (1, -1):
                pts = [(sxx * 0.03 * K, Hc[1] - 0.068 * K), (sxx * 0.039 * K, Hc[1] - 0.086 * K), (sxx * 0.042 * K, Hc[1] - 0.1 * K)]
                vv = []
                for x, y in pts:
                    vv += [(x - 0.0022, y, front(x - 0.0022, y) + 0.0025), (x + 0.0022, y, front(x + 0.0022, y) + 0.0025)]
                facing(ag, vv, [[0, 2, 3, 1], [2, 4, 5, 3]], normal=(0, 0, 1))

    if os.environ.get('PARTS'):
        cnt = {}
        for pt in b.parts:
            k = pt.name.rstrip('LR') if pt.name[-1:] in 'LR' and pt.name[:-1] else pt.name
            cnt[k] = cnt.get(k, 0) + sum(len(f) - 2 for f in pt.f)
        print(name, sorted(cnt.items(), key=lambda q: -q[1]))
    os.makedirs(OUTDIR, exist_ok=True)
    tris = b.export(os.path.join(OUTDIR, name0 + '.json'))
    print(name0, 'tris', tris, 'parts', len(b.parts))
    return name0


names = [n for n in ALL if n in PEOPLE and (n in ONLY if ONLY else True)]
built = [build(n) for n in names]
# (not added to assets/poly/index.json: these load on demand with the canal dwellers, characters.js ONDEMAND_POLYS)
