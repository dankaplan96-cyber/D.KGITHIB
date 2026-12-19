# ORDER-143 (docs/lba-maturity/SUPS-143.md): the Sups, Zeelich's city people, as low-poly models in the cast's language
# (lbapoly.py: a few big shapes, smooth-shaded, flat eyes with a lid, brows the face acting moves, a talking mouth; HANDS-2
# hands from handpass, laid on the current skeleton's hand bone as HANDS-292 asks):
#   PYTHONPATH=tools/blender/nobpy python tools/blender/sups143_poly.py art/characters/skeletons.json assets/poly [names...]
# then the CHARS-SOFT look (soft normals and baked AO, as every model): blender -b -P tools/blender/charlook.py -- <in> <out> names
# Skeletons: each look's own (tools/dump-skeletons.mjs), so every animation the game plays drives the model.
#
# The design (the user's picture, 6.12: "these are the Sups"): bald, no hair at all; a large head shaped as an inverted
# triangle, wide and high at the crown and tapering to a long pointed chin, about a third of the height; a small narrow
# body, thin shoulders and limbs; smooth pale or greenish skin, no ridge; small ears close to the head. City clothes: a
# suit, a shirt and tie, a long coat; some in Zeelich's robes. The women have no hair: they are told apart by their face,
# clothes and earrings, or a headscarf.
#   ztri1 a clerk (a green suit, a red tie)          ztri2 in shirtsleeves (rolled, a blue tie, braces)
#   ztri3 a woman (a long skirt, a fitted jacket)    ztri4 a woman at work (trousers, a work apron, a headscarf)
#   ztri5 an elder (a long coat, a scarf, a stoop)   ztri6 a boy (a cap, a shirt, shorts)
#   ztri7 a worker (overalls, a cap, rolled sleeves) ztri8 a Zeelich merchant (a robe, a sash, a satchel)
#   ztri9 a girl (a dress with a white collar, small earrings)
# The head pivots just over the chin (the look's neck 0.05), so a nod turns the face about its chin, and a short, firm
# neck runs from the collar up into the back of the skull.
#
# Original designs (ORDER-143): no shapes taken from LBA1/LBA2. Each model at most 3,900 triangles with its hands.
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


# ---------------------------------------------------------------- helpers (as in ballastra_peoples.py)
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


def norm(v):
    l_ = math.sqrt(sum(c * c for c in v)) or 1
    return tuple(c / l_ for c in v)


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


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


def patch(part, c, n, r, ry=None, rot=0.0, sides=4):
    """A small flat spot lying on a surface at c (normal n): a pocket, a button's face."""
    n = norm(n)
    t1 = norm(cross(n, (0, 1, 0))) if abs(n[1]) < 0.95 else (1, 0, 0)
    t2 = cross(n, t1)
    ry = ry or r
    vv = []
    for k in range(sides):
        a = rot + 2 * math.pi * k / sides
        vv.append(tuple(c[i] + t1[i] * r * math.cos(a) + t2[i] * ry * math.sin(a) for i in range(3)))
    facing(part, vv, [list(range(sides))], normal=n)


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


def strip(part, pts, half, normal=(0, 0, 1)):
    """A flat ribbon through pts ((x, y, z)), `half` wide each side across x (a tie, a lapel, a strap's face)."""
    hs = half if isinstance(half, (list, tuple)) else [half] * len(pts)
    vv = []
    for (x, y, z), h in zip(pts, hs):
        vv += [(x - h, y, z), (x + h, y, z)]
    facing(part, vv, [[2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1] for i in range(len(pts) - 1)], normal=normal)


# ---------------------------------------------------------------- each person's own settings
#   top: jacket | shirt | fjacket | apron | coat | overalls | robe | dress     low: trousers | skirt | robe | shorts | dress
#   sleeve: long | rolled | short | wide     face: eyeS, browS/Tilt/Asym, mouthW/Lift/Asym, noseS, chin, crown, lid
PEOPLE = {
    'ztri1': dict(top='jacket', low='trousers', sleeve='long', tie=True, vest=True,
                  eyeS=1.0, browS=1.0, browTilt=0.15, browAsym=0.1, mouthW=0.95, mouthLift=0.8, mouthAsym=0.15, noseS=1.0, chin=1.06, crown=1.0, lid=0.55),
    'ztri2': dict(top='shirt', low='trousers', sleeve='rolled', tie=True, braces=True,
                  eyeS=1.04, browS=1.2, browTilt=-0.1, browAsym=-0.12, mouthW=1.06, mouthLift=1.4, mouthAsym=-0.2, noseS=1.1, chin=0.96, crown=1.04, lid=0.42),
    'ztri3': dict(top='fjacket', low='skirt', sleeve='long', fem=True, earring='drop',
                  eyeS=1.1, browS=0.8, browTilt=0.2, browAsym=0.06, mouthW=0.9, mouthLift=1.1, mouthAsym=0.1, noseS=0.86, chin=1.02, crown=0.96, lid=0.5),
    'ztri4': dict(top='apron', low='trousers', sleeve='rolled', fem=True, scarf=True, earring='stud',
                  eyeS=1.06, browS=0.9, browTilt=-0.05, browAsym=-0.1, mouthW=1.0, mouthLift=1.3, mouthAsym=-0.15, noseS=0.9, chin=0.94, crown=1.0, lid=0.45),
    'ztri5': dict(top='coat', low='trousers', sleeve='long', coatSkirt=True, wrap=True, age=True,
                  eyeS=0.94, browS=1.25, browTilt=0.25, browAsym=0.15, mouthW=0.92, mouthLift=0.5, mouthAsym=0.25, noseS=1.12, chin=1.1, crown=1.02, lid=0.62),
    'ztri6': dict(top='shirt', low='shorts', sleeve='short', cap=True,
                  eyeS=1.12, browS=1.0, browTilt=0.1, browAsym=0.15, mouthW=1.0, mouthLift=1.5, mouthAsym=0.2, noseS=0.85, chin=0.9, crown=1.0, lid=0.4),
    'ztri7': dict(top='overalls', low='trousers', sleeve='rolled', cap=True,
                  eyeS=0.98, browS=1.3, browTilt=-0.2, browAsym=0.1, mouthW=1.08, mouthLift=1.1, mouthAsym=0.3, noseS=1.06, chin=0.98, crown=1.06, lid=0.5),
    'ztri8': dict(top='robe', low='robe', sleeve='wide', satchel=True,
                  eyeS=1.0, browS=1.1, browTilt=0.05, browAsym=-0.15, mouthW=1.02, mouthLift=1.2, mouthAsym=-0.1, noseS=1.04, chin=1.04, crown=1.02, lid=0.5),
    # ORDER-144: a woman in a Zeelich robe (the merchant's cut, a sash, no satchel), gold drop earrings
    'ztri10': dict(top='robe', low='robe', sleeve='wide', fem=True, earring='drop',
                   eyeS=1.08, browS=0.8, browTilt=0.1, browAsym=0.08, mouthW=0.92, mouthLift=1.0, mouthAsym=0.12, noseS=0.88, chin=1.0, crown=0.98, lid=0.48),
    'ztri9': dict(top='dress', low='dress', sleeve='short', fem=True, earring='stud', flare=0.3, topK=0.72,
                  eyeS=1.14, browS=0.85, browTilt=0.15, browAsym=-0.08, mouthW=0.94, mouthLift=1.4, mouthAsym=-0.1, noseS=0.8, chin=0.9, crown=0.98, lid=0.4),
}

# The head, in units of the head's scale G (an adult 1.0: 0.6 from the chin's point to the crown): sections over the head
# bone (dy, half-width, front z, back z, roundness). The inverted triangle: a narrow pointed chin in front of the neck,
# the face widening steadily up past the eyes to the temples, the widest high on the crown, a broad rounded top; the back
# of the skull deep, swelling back over the thin neck.
# (7.12, after the user asked to look at how LBA2 builds them, measured from their GOG copy: the head 0.32 of the height,
#  its widest at the corners level with the eyes, straight sides above to a broad flat top, a V below to the chin, which
#  hangs down to the shoulder line in front of the chest, hiding the neck; seen from the side a wedge: the back of the head
#  straight, the face sloping forward and down to the jutting chin. Our own shapes on those proportions.)
# The head bone sits 0.1 over the chin's point, inside the lower head behind the jaw: a nod turns about it.
SUP_HEAD = [(-0.1, 0.006, 0.248, 0.226, 0.95), (-0.07, 0.034, 0.244, 0.13, 0.9), (-0.02, 0.072, 0.232, 0.035, 0.84),
            (0.04, 0.112, 0.214, -0.045, 0.8), (0.1, 0.15, 0.194, -0.092, 0.77), (0.17, 0.188, 0.172, -0.116, 0.74),
            (0.24, 0.204, 0.148, -0.124, 0.72), (0.3, 0.207, 0.124, -0.127, 0.72), (0.37, 0.207, 0.098, -0.127, 0.72),
            (0.44, 0.204, 0.072, -0.124, 0.72), (0.48, 0.194, 0.058, -0.118, 0.74), (0.5, 0.168, 0.048, -0.106, 0.78),
            (0.512, 0.1, 0.036, -0.08, 0.86)]
HEAD_N = 18
HEAD_TOP = 0.51
EYE_DY, NOSE_DY, MOUTH_DY = 0.215, 0.105, 0.0


def build(name):
    S = ALL[name]
    L, B = S['look'], S['bones']
    bp = lambda n: tuple(B[n]['p'])
    pp = PEOPLE[name]
    kid = bool(L.get('kid'))
    fem = pp.get('fem', False)
    W = (0.88 if kid else 1.0)
    G = 0.88 if kid else 1.0
    hipsY, shY, neckY, headY = bp('hips')[1], bp('shL')[1], bp('neck')[1], bp('head')[1]
    neckTop = max(neckY, shY + 0.05 * (0.88 if L.get('kid') else 1.0))   # (the torso's top: the neck bone sits low, inside the collar)
    shX, legX = bp('shL')[0], bp('hipL')[0]
    neckZ, headZ = bp('neck')[2], bp('head')[2]
    stoop = L.get('stoop', 0) or 0
    skin = L['skin']
    coat, trim = L.get('tunic', '#888888'), L.get('tunicTrim') or shade(L.get('tunic', '#888888'), 0.8)
    shirt = L.get('shirt', '#eee4cc')
    pants, shoes = L.get('pants', '#555555'), L.get('shoes', '#3a2a1a')
    belt_c = L.get('belt', '#3a2a1a')
    hemY = max(0.06, L.get('hem', 0.5))
    top, low, sleeve = pp['top'], pp['low'], pp['sleeve']
    b = Builder(name, B)
    N = 14

    waistY = hipsY + 0.05 * W
    chestY = shY - 0.1 * W
    zc = lambda y: stoop * 0.5 * smooth(waistY, neckTop, y)

    def w_torso(p):
        x, y, z = p
        arm = smooth(shX - 0.05, shX + 0.01, abs(x)) * smooth(chestY - 0.04, shY - 0.02, y)
        s = 'L' if x > 0 else 'R'
        return {'torso': 1 - arm * 0.6, 'sh' + s: arm * 0.6}

    def w_seat(p):
        x, y, z = p
        g = smooth(hipsY + 0.02, hipsY - 0.1, y) * smooth(0.02, 0.07, abs(x)) * 0.7
        return {'hips': 1 - g, ('hipL' if x > 0 else 'hipR'): g}

    def w_skirt(p, legs=0.3):
        x, y, z = p
        k = smooth(waistY - 0.02, waistY - 0.22, y)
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

    def joint(a, b_, yj, wd=0.04):
        return lambda p: {a: 1 - smooth(yj + wd, yj - wd, p[1]), b_: smooth(yj + wd, yj - wd, p[1])}

    # ---------------------------------------------------------------- torso: small and narrow
    fw = 0.9 if fem else 1.0
    TS = [(waistY - 0.01, 0.094 * W * fw, 0.074 * W, -0.07 * W, 0.75),
          (waistY + 0.09 * W, 0.098 * W * fw, 0.078 * W, -0.072 * W, 0.72),
          (chestY, 0.11 * W, (0.09 if fem else 0.084) * W, -0.078 * W, 0.7),
          (shY + 0.012, shX + 0.018 * W, 0.068 * W, -0.068 * W, 0.62),
          (neckTop - 0.005, 0.05 * W, 0.046 * W, -0.044 * W, 0.9)]
    TS = refine(TS, (1, 2))
    body_c = {'jacket': coat, 'fjacket': coat, 'coat': coat, 'robe': coat, 'dress': coat}.get(top, shirt)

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

    loft(b.P('torso', body_c, w_torso, 50), torso_rings(), cap_top=True)
    seatR = max(TS[0][1], legX + 0.05 * W)
    seat_c = coat if low in ('robe', 'dress') else (L.get('skirt', pants) if low == 'skirt' else pants)
    seat = [ring(waistY - 0.005, TS[0][1], TS[0][2], TS[0][3], N, 0.75, cz=zc(waistY)),
            ring(hipsY - 0.03, seatR, 0.085 * W, -0.095 * W, N, 0.8),
            ring(hipsY - 0.085, seatR * 0.84, 0.072 * W, -0.078 * W, N, 0.85)]
    loft(b.P('seat', seat_c, w_seat, 50), seat, cap_bottom=True)

    # ---------------------------------------------------------------- legs and feet
    long_hem = low in ('skirt', 'robe')
    for s, sx in (('L', 1), ('R', -1)):
        hp, kn, ft = bp('hip' + s), bp('knee' + s), bp('foot' + s)
        ank = (ft[0], ft[1] + 0.03, ft[2])
        r1, r2, r3 = 0.056 * W, 0.045 * W, 0.035 * W
        if low == 'trousers':
            tube(b.P('thigh' + s, pants, joint('hip' + s, 'knee' + s, kn[1] + 0.02), 50), hp, kn, r1, r2 * 1.04, 10, cap=False)
            sphere(b.P('knee' + s, pants, 'knee' + s, 50), (kn[0], kn[1] + 0.005, kn[2]), r2 * 0.97, 6, 4, exact=True)
            tube(b.P('shin' + s, pants, 'knee' + s, 50), kn, ank, r2 * 1.04, r3 * 1.06, 10, cap=False)
            tube(b.P('trouserCuff' + s, shade(pants, 0.8), 'knee' + s, 40), lerp(kn, ank, 0.9), lerp(kn, ank, 1.02), r3 * 1.2, r3 * 1.22, 10)
        elif low in ('shorts', 'dress'):
            legc = pants if low == 'shorts' else skin
            tube(b.P('thigh' + s, legc, joint('hip' + s, 'knee' + s, kn[1] + 0.02), 50), hp, lerp(hp, kn, 0.72 if low == 'shorts' else 1.0), r1 * (1.12 if low == 'shorts' else 0.9), r2 * (1.15 if low == 'shorts' else 0.95), 10, cap=low == 'shorts')
            if low == 'shorts':
                tube(b.P('shortsHem' + s, shade(pants, 0.8), 'hip' + s, 40), lerp(hp, kn, 0.66), lerp(hp, kn, 0.73), r2 * 1.2, r2 * 1.2, 10)
                tube(b.P('thighBare' + s, skin, joint('hip' + s, 'knee' + s, kn[1] + 0.02), 50), lerp(hp, kn, 0.6), kn, r2 * 0.95, r2 * 0.9, 8, cap=False)
            sphere(b.P('knee' + s, skin, 'knee' + s, 50), (kn[0], kn[1] + 0.004, kn[2] + 0.004), r2 * 0.92, 6, 4, exact=True)
            tube(b.P('shin' + s, skin, 'knee' + s, 50), kn, lerp(kn, ank, 0.7), r2 * 0.9, r3 * 0.9, 8, cap=False)
            tube(b.P('sock' + s, L.get('sock', '#ece6d8'), 'knee' + s, 40), lerp(kn, ank, 0.68), ank, r3 * 1.0, r3 * 0.95, 8, cap=False)
        else:   # under a long skirt or robe: the lower shin and the ankle show under the hem
            tube(b.P('shin' + s, shade(skin, 0.9) if low == 'skirt' else pants, 'knee' + s, 50), lerp(kn, ank, 0.45), ank, r2 * 0.92, r3 * 0.95, 8, cap=False)
        # slim shoes, a little long and pointed (city shoes)
        fx, fl, fh = 0.042 * W, 0.17 * W, 0.064 * W
        secs = [(-0.05 * W, 0.8, 1.0), (-0.018, 0.98, 1.05), (fl * 0.45, 1.0, 0.7), (fl * 0.8, 0.8, 0.48), (fl, 0.34, 0.3)]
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
        box(b.P('sole' + s, shade(shoes, 0.55), 'foot' + s, 30), ft[0] - fx * 0.9, ft[0] + fx * 0.9, 0.0, 0.011, ft[2] - 0.045 * W, ft[2] + fl * 0.92)
        if not long_hem:
            tube(b.P('shoeTop' + s, shade(shoes, 1.12), 'foot' + s, 45), (ft[0], 0.045 * W, ft[2] - 0.012), (ank[0], ank[1] + 0.01, ank[2]), r3 * 1.1, r3 * 1.0, 8)

    # ---------------------------------------------------------------- below the waist
    skirt = None
    if low in ('skirt', 'robe', 'dress'):
        sc_ = L.get('skirt', coat) if low == 'skirt' else coat
        hemR = seatR * (1.35 if low == 'dress' else 1.3 if low == 'robe' else 1.18)
        midY = (hipsY - 0.04 + hemY) / 2
        rr = [ring(waistY - 0.012, TS[0][1] * 1.03, TS[0][2] * 1.03, TS[0][3] * 1.03, N, 0.75, cz=zc(waistY)),
              ring(hipsY - 0.04, seatR * 1.08, 0.1 * W, -0.11 * W, N, 0.74),
              ring(midY, (seatR * 1.08 + hemR) / 2, (0.1 * W + hemR * 0.85) / 2, -(0.11 * W + hemR * 0.9) / 2, N, 0.74),
              ring(hemY, hemR, hemR * 0.85, -hemR * 0.9, N, 0.74)]
        sk_w = lambda p: w_skirt(p, 0.35 if low == 'dress' else 0.55)
        loft(b.P('skirt', sc_, sk_w, 50), rr)
        ra_, rb_ = rr[-1], rr[-2]
        t_ = 0.03 / (rb_[0][1] - ra_[0][1])
        band = [[(x * 1.015, y, z * 1.015) for x, y, z in ra_], [(x * 1.015, y, z * 1.015) for x, y, z in [tuple(a[k] + (c[k] - a[k]) * t_ for k in range(3)) for a, c in zip(ra_, rb_)]]]
        hem_c = L.get('tunicTrim', shade(sc_, 0.8)) if low != 'dress' else shade(sc_, 0.82)
        loft(b.P('skirtHem', hem_c, sk_w, 50), band)
        skirt = rr
    if top == 'jacket' or top == 'fjacket' or (top == 'coat'):
        # the jacket's skirt below the waist (a coat's to the shin), open at the front from the waist down
        long_ = pp.get('coatSkirt')
        jh = hemY if long_ else hipsY - (0.06 if top == 'fjacket' else 0.13) * W
        jR = seatR * (1.28 if long_ else 1.1)
        rr = [ring(waistY - 0.012, TS[0][1] * 1.04, TS[0][2] * 1.04, TS[0][3] * 1.04, N, 0.75, cz=zc(waistY)),
              ring(hipsY - 0.04, seatR * 1.1, 0.1 * W, -0.112 * W, N, 0.74)]
        if long_:
            rr.append(ring((hipsY + jh) / 2, seatR * 1.18, 0.11 * W, -0.13 * W, N, 0.74))
        rr.append(ring(jh, jR, jR * (0.66 if long_ else 0.8), -jR * (0.82 if long_ else 0.86), N, 0.74))
        skip = {(j, i) for j in range(len(rr) - 1) for i in (0, N - 1)}
        cw = lambda p: w_skirt(p, 0.7 if long_ else 0.5)
        open_loft(b.P('jacketSkirt', coat, cw, 50), rr, skip)
        fe = b.P('jacketFront', trim, cw, 45)
        for side in (1, N - 1):
            pts = [loft_pt(rr, j, side, 0.003, 0.0) for j in [0.0, 0.5, 1.0] + ([1.5, 2.0, 2.5, 2.97] if long_ else [1.5, 1.97])]
            vv = []
            for p, o in pts:
                tdir = (-o[2] if side == 1 else o[2], 0, o[0] if side == 1 else -o[0])
                vv += [p, tuple(p[k] + tdir[k] * 0.02 for k in range(3))]
            facing(fe, vv, [[2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1] for i in range(len(pts) - 1)], normal=(0, 0, 1))
        # two pocket flaps
        pf = b.P('pocketFlap', trim, cw, 40)
        for iu in (N * 0.17, N * 0.83):
            p, o = loft_pt(rr, 0.7 if not long_ else 1.0, iu, 0.006, 0.0)
            patch(pf, p, o, 0.045 * W, 0.016 * W, math.pi / 4)
        skirt = skirt or rr

    # the belt (not under a jacket that hides it; the robe's sash is its own)
    if top in ('shirt', 'apron', 'overalls', 'dress'):
        bw = 1.05
        loft(b.P('belt', belt_c, 'hips', 50), [ring(waistY - 0.016, TS[0][1] * bw, TS[0][2] * bw, TS[0][3] * bw, N, 0.75, cz=zc(waistY)),
                                              ring(waistY + 0.018, TS[0][1] * bw, TS[0][2] * bw, TS[0][3] * bw, N, 0.75, cz=zc(waistY))])
        if top != 'dress':
            fz = TS[0][2] * 1.05 + zc(waistY)
            box(b.P('buckle', '#c8b070', 'hips', 30), -0.018, 0.018, waistY - 0.018, waistY + 0.02, fz - 0.003, fz + 0.008)

    # ---------------------------------------------------------------- over the torso
    def front_pts(ys, x=0.0, lift=0.004):
        return [(x, y, torso_z(y, x) + lift) for y in ys]

    nk0 = neckTop - 0.006   # (the neckline's top, just over the torso's top ring)
    if top in ('jacket', 'fjacket', 'coat'):
        # the V of the shirt (or blouse) between the lapels, the lapels, the buttons
        vb = chestY - (0.03 if top == 'fjacket' else 0.06) * W
        sh_ = b.P('shirtV', shirt, w_torso, 50)
        ys = [nk0, (nk0 + vb) / 2, vb]
        strip(sh_, front_pts(ys, 0.0, 0.003), [0.036 * W, 0.02 * W, 0.002])
        lp = b.P('lapels', trim, w_torso, 50)
        for sxx in (1, -1):
            pts = [(sxx * (0.036 * W + 0.012), nk0 - 0.004), (sxx * 0.026 * W, (nk0 + vb) / 2), (sxx * 0.004, vb)]
            vv = []
            for (x, y), wd in zip(pts, (0.016, 0.022, 0.01)):
                vv += [(x, y, torso_z(y, x) + 0.005), (x + sxx * wd, y + 0.012, torso_z(y + 0.012, x + sxx * wd) + 0.005)]
            facing(lp, vv, [[0, 2, 3, 1], [2, 4, 5, 3]], normal=(0, 0, 1))
        bt = b.P('buttons', shade(trim, 0.7) if top != 'fjacket' else L.get('earring', '#d8b040'), 'torso', 60)
        nb = 3 if top == 'fjacket' else (3 if top == 'coat' else 2)
        for k in range(nb):
            y = vb - 0.025 - k * (vb - 0.025 - (waistY + 0.012)) / max(1, nb - 1) if nb > 1 else vb - 0.03
            sphere(bt, (0.0, y, torso_z(y, 0) + 0.008), 0.009, 6, 3, (1.0, 1.0, 0.55))
        if pp.get('vest'):   # the waistcoat's edge inside the V
            strip(b.P('vest', shade(coat, 0.75), w_torso, 50), front_pts([vb + 0.05, vb - 0.005], 0.0, 0.0035), [0.03 * W, 0.008])
    if top in ('shirt', 'apron', 'overalls'):
        # the shirt's collar points and placket
        pl = b.P('placket', shade(shirt, 0.88), w_torso, 40)
        strip(pl, front_pts([nk0, chestY, waistY + 0.02], 0.0, 0.003), 0.008)
    if pp.get('tie'):
        tc = L.get('tie', '#c83a2a')
        tp = b.P('tie', tc, w_torso, 60)
        ty0 = nk0 - 0.012
        ty1 = waistY + 0.03 if top != 'jacket' else chestY - 0.07 * W
        ys = [ty0, (ty0 + ty1) / 2, ty1 - 0.01]
        strip(tp, front_pts(ys, 0.0, 0.0055), [0.009, 0.013, 0.017])
        tip_ = front_pts([ty1 - 0.01, ty1 - 0.03], 0.0, 0.0055)
        facing(tp, [(tip_[0][0] - 0.017, tip_[0][1], tip_[0][2]), (tip_[0][0] + 0.017, tip_[0][1], tip_[0][2]), tip_[1]], [[0, 1, 2]], normal=(0, 0, 1))
        sphere(b.P('tieKnot', shade(tc, 0.85), w_torso, 60), (0, ty0 + 0.004, torso_z(ty0, 0) + 0.01), 0.012, 6, 4, (1.0, 0.9, 0.6))
    if top in ('jacket', 'shirt', 'fjacket', 'apron', 'overalls'):
        # the shirt collar round the neck's base (a blouse's softer one)
        cl = b.P('collar', shirt if top != 'fjacket' else shirt, w_torso, 50)
        nr = 0.047 * W
        loft(cl, [ring(nk0 - 0.014, nr * 1.06, nr * 1.08, -nr * 1.0, N, 0.9, cz=neckZ), ring(nk0 + 0.022, nr * 1.0, nr * 1.02, -nr * 0.96, N, 0.9, cz=neckZ)])
        cpts = b.P('collarPoints', shade(shirt, 0.94), w_torso, 50)
        for sxx in (1, -1):
            a_ = (sxx * 0.012, nk0 + 0.008, neckZ + nr * 1.06)
            facing(cpts, [a_, (sxx * 0.045 * W, nk0 + 0.006, torso_z(nk0, 0.04) + 0.004), (sxx * 0.022, nk0 - 0.028, torso_z(nk0 - 0.028, 0.02) + 0.005)], [[0, 1, 2]], normal=(0, 0, 1))
    if pp.get('braces'):
        br = b.P('braces', L.get('braces', '#7a3a2a'), w_torso, 50)
        for sxx in (1, -1):
            x0, x1 = sxx * 0.05 * W, sxx * 0.06 * W
            pts = [(x0, waistY + 0.01), (x0 * 1.02, chestY), (x1, shY + 0.012)]
            strip(br, [(x, y, torso_z(y, x) + 0.004) for x, y in pts], 0.009)
            pts = [(x1, shY + 0.012), (x0, chestY), (x0, waistY + 0.01)]
            strip(br, [(x, y, torso_back_z(y, x) - 0.004) for x, y in pts], 0.009, normal=(0, 0, -1))
    if top == 'overalls':
        oc = coat
        bib = b.P('bib', oc, w_torso, 50)
        ys = [waistY - 0.01, (waistY + chestY) / 2, chestY + 0.02]
        for x0, x1 in ((-0.07 * W, 0.0), (0.0, 0.07 * W)):
            vv = []
            for y in ys:
                vv += [(x0, y, torso_z(y, x0) + 0.006), (x1, y, torso_z(y, x1) + 0.006)]
            facing(bib, vv, [[0, 2, 3, 1], [2, 4, 5, 3]], normal=(0, 0, 1))
        patch(b.P('bibPocket', shade(oc, 0.82), w_torso, 40), (0.0, chestY - 0.03, torso_z(chestY - 0.03, 0) + 0.009), (0, 0, 1), 0.04 * W, 0.028 * W, math.pi / 4)
        st = b.P('bibStraps', shade(oc, 0.9), w_torso, 50)
        for sxx in (1, -1):
            x = sxx * 0.055 * W
            strip(st, [(x, chestY + 0.02, torso_z(chestY + 0.02, x) + 0.006), (x * 1.08, shY + 0.014, torso_z(shY + 0.014, x * 1.08) + 0.006)], 0.011)
            strip(st, [(x * 1.08, shY + 0.014, torso_back_z(shY + 0.014, x * 1.08) - 0.005), (x * 0.4, waistY + 0.02, torso_back_z(waistY + 0.02, x * 0.4) - 0.005)], 0.011, normal=(0, 0, -1))
            sphere(b.P('bibButtons', '#c8b070', w_torso, 60), (x, chestY + 0.012, torso_z(chestY + 0.012, x) + 0.011), 0.008, 5, 3, (1.0, 1.0, 0.5))
        # the overalls' seat over the trousers' (one cloth)
    if top == 'apron':
        ap = L.get('apron', '#8a6a44')
        apw = lambda p: w_torso(p) if p[1] > waistY else w_skirt(p, 0.75)
        a_ = b.P('apron', ap, apw, 45)
        ys = [chestY + 0.02, waistY + 0.04, waistY - 0.01, hipsY - 0.1, hipsY - 0.3 * W]
        hws = [0.06 * W, 0.075 * W, 0.085 * W, 0.11 * W, 0.115 * W]
        vv = []
        for y, hw in zip(ys, hws):
            for x in (-hw, 0.0, hw):
                if y > waistY:
                    z = torso_z(y, x) + 0.006
                else:   # (below the waist: hanging clear of the seat and the thighs)
                    zf_ = 0.1 * W if y > hipsY - 0.08 else 0.11 * W
                    z = zf_ * (1 - (abs(x) / (hw * 1.15)) ** 2) ** 0.5 + 0.015
                vv.append((x, y, z))
        ff = []
        for j in range(len(ys) - 1):
            for i in range(2):
                ff.append([j * 3 + i, (j + 1) * 3 + i, (j + 1) * 3 + i + 1, j * 3 + i + 1])
        facing(a_, vv, ff, normal=(0, 0, 1))
        strip(b.P('apronHem', shade(ap, 0.75), apw, 40), [(0, ys[-1] + 0.02, vv[-2][2] + 0.002), (0, ys[-1] + 0.004, vv[-2][2] + 0.002)], 0.112 * W)
        patch(b.P('apronPocket', shade(ap, 0.85), apw, 40), (0.0, hipsY - 0.1, 0.11 * W + 0.018), (0, 0, 1), 0.05 * W, 0.035 * W, math.pi / 4)
        ns_ = b.P('apronStrap', shade(ap, 0.85), w_torso, 45)
        for sxx in (1, -1):
            x0 = sxx * 0.055 * W
            strip(ns_, [(x0, chestY + 0.02, torso_z(chestY + 0.02, x0) + 0.006), (sxx * 0.04 * W, neckTop - 0.02, torso_z(neckTop - 0.02, sxx * 0.04) + 0.006)], 0.007)
        tie_ = b.P('apronTies', shade(ap, 0.85), 'hips', 40)
        loft(tie_, [ring(waistY - 0.008, TS[0][1] * 1.07, TS[0][2] * 1.07, TS[0][3] * 1.07, N, 0.75, cz=zc(waistY)), ring(waistY + 0.008, TS[0][1] * 1.07, TS[0][2] * 1.07, TS[0][3] * 1.07, N, 0.75, cz=zc(waistY))])
        sphere(tie_, (0, waistY, torso_back_z(waistY, 0) - 0.014), 0.016, 6, 4, (1.3, 0.8, 0.7))
    if top == 'coat':
        # a standing collar and a scarf wound round the neck, one end hanging in front
        sc = L.get('scarf', '#9a9488')
        nr = 0.05 * W
        loft(b.P('coatCollar', trim, w_torso, 50), [ring(nk0 - 0.02, nr * 1.25, nr * 1.3, -nr * 1.2, N, 0.85, cz=neckZ), ring(nk0 + 0.035, nr * 1.18, nr * 1.15, -nr * 1.15, N, 0.88, cz=neckZ)])
        sf = b.P('scarf', sc, w_torso, 55)
        loft(sf, [ring(nk0 + 0.0, nr * 1.3, nr * 1.38, -nr * 1.28, N, 0.9, cz=neckZ), ring(nk0 + 0.03, nr * 1.24, nr * 1.3, -nr * 1.22, N, 0.9, cz=neckZ)])
        e0 = (0.025, nk0 - 0.005, torso_z(nk0 - 0.01, 0.025) + 0.012)
        strip(sf, [e0, (0.032, chestY - 0.02, torso_z(chestY - 0.02, 0.032) + 0.014), (0.036, chestY - 0.09 * W, torso_z(chestY - 0.09 * W, 0.036) + 0.014)], 0.018)
        strip(b.P('scarfFringe', shade(sc, 0.75), w_torso, 40), [(0.036, chestY - 0.088 * W, torso_z(chestY - 0.09 * W, 0.036) + 0.015), (0.036, chestY - 0.1 * W, torso_z(chestY - 0.1 * W, 0.036) + 0.015)], 0.018)
    if top == 'robe':
        # Zeelich's robe: a crossed front (the wrap's edge from the right shoulder to the left hip), a wide gold sash, a
        # stand-up neckband
        nr = 0.047 * W
        loft(b.P('neckband', trim, w_torso, 50), [ring(nk0 - 0.012, nr * 1.12, nr * 1.16, -nr * 1.06, N, 0.9, cz=neckZ), ring(nk0 + 0.026, nr * 1.04, nr * 1.06, -nr * 1.0, N, 0.9, cz=neckZ)])
        ed = b.P('wrapEdge', trim, w_torso, 45)
        pts = [(-0.035 * W, nk0 - 0.01), (0.0, chestY), (0.05 * W, waistY + 0.03)]
        strip(ed, [(x, y, torso_z(y, x) + 0.004) for x, y in pts], 0.012)
        sa = L.get('sash', '#e0b040')
        loft(b.P('sash', sa, 'hips', 50), [ring(waistY - 0.03, TS[0][1] * 1.08, TS[0][2] * 1.08, TS[0][3] * 1.08, N, 0.75, cz=zc(waistY)),
                                           ring(waistY + 0.035, TS[1][1] * 1.06, TS[1][2] * 1.06, TS[1][3] * 1.06, N, 0.75, cz=zc(waistY))])
        kz = TS[0][2] * 1.08 + 0.01
        sphere(b.P('sashKnot', shade(sa, 0.85), 'hips', 50), (0.055 * W, waistY, kz - 0.008), 0.02, 6, 4, (1.0, 1.0, 0.6))
        tl = b.P('sashTails', shade(sa, 0.9), lambda p: w_skirt(p, 0.3), 45)
        for dx, ln in ((0.045 * W, 0.17), (0.07 * W, 0.13)):
            strip(tl, [(dx, waistY - 0.01, kz), (dx + 0.006, waistY - ln * 0.5, kz + 0.012), (dx + 0.01, waistY - ln, kz + 0.02)], [0.012, 0.012, 0.014])
    if top == 'dress':
        # the white collar laid flat round the neck, a row of small buttons, a sash at the waist
        col = L.get('tunicTrim', '#f4ece0')
        nr = 0.045 * W
        cl = b.P('flatCollar', col, w_torso, 50)
        loft(cl, [ring(nk0 + 0.006, nr * 1.04, nr * 1.06, -nr * 1.0, N, 0.9, cz=neckZ), ring(nk0 - 0.03, nr * 1.75, nr * 1.8, -nr * 1.6, N, 0.85, cz=neckZ)])
        bt = b.P('buttons', col, 'torso', 60)
        for k in range(3):
            y = chestY - 0.005 - k * 0.04 * W
            sphere(bt, (0.0, y, torso_z(y, 0) + 0.006), 0.007, 5, 3, (1.0, 1.0, 0.5))
    if pp.get('satchel'):   # a satchel on a strap from the right shoulder across the chest, the bag at the left hip
        sc = L.get('satchel', '#6a4a2a')
        st = b.P('satchelStrap', shade(sc, 0.8), 'torso', 50)
        sp_ = [(-0.08 * W, shY + 0.016, zc(shY) + 0.04 * W), (-0.02, chestY + 0.02, torso_z(chestY + 0.02, -0.02) + 0.01),
               (0.06 * W, waistY + 0.07, torso_z(waistY + 0.07, 0.06) + 0.014), (seatR + 0.02, waistY - 0.04, 0.0)]
        for a_, c_ in zip(sp_, sp_[1:]):
            tube(st, a_, c_, 0.011, 0.011, 5, squash=0.4, cap=False)
        spb = [(-0.08 * W, shY + 0.016, zc(shY) + 0.04 * W), (-0.03 * W, chestY, torso_back_z(chestY, -0.03) - 0.01),
               (0.06 * W, waistY + 0.06, torso_back_z(waistY + 0.06, 0.06) - 0.01), (seatR + 0.02, waistY - 0.04, 0.0)]
        for a_, c_ in zip(spb, spb[1:]):
            tube(st, a_, c_, 0.011, 0.011, 5, squash=0.4, cap=False)
        bx = seatR * 1.3 + 0.03
        box(b.P('satchel', sc, 'hips', 30), bx - 0.026, bx + 0.026, waistY - 0.19, waistY - 0.05, -0.075, 0.075)
        box(b.P('satchelFlap', shade(sc, 0.82), 'hips', 30), bx + 0.024, bx + 0.034, waistY - 0.12, waistY - 0.045, -0.073, 0.073)
        sphere(b.P('satchelClasp', '#d8b040', 'hips', 60), (bx + 0.036, waistY - 0.11, 0.0), 0.009, 5, 3, (0.5, 1.0, 1.0))

    # ---------------------------------------------------------------- arms (thin) and hands
    sleeve_c = {'jacket': coat, 'fjacket': coat, 'coat': coat, 'robe': coat, 'dress': coat}.get(top, shirt)
    for s, sx in (('L', 1), ('R', -1)):
        sh, el, hd = bp('sh' + s), bp('el' + s), bp('hand' + s)
        upw = lambda p, s=s, e=el[1]: {'sh' + s: 1 - smooth(e + 0.05, e - 0.035, p[1]), 'el' + s: smooth(e + 0.05, e - 0.035, p[1])}
        wrist = lerp(el, hd, 0.84)
        ra = 0.036 * W
        sh0 = (sh[0] - sx * 0.016, sh[1] + 0.02, sh[2])
        sphere(b.P('shoulder' + s, sleeve_c, 'sh' + s, 50), (sh[0] - sx * 0.012, sh[1] + 0.004, sh[2]), ra * 1.12, 7, 4, (1.0, 0.85, 1.0), exact=True)
        if sleeve == 'short':
            tube(b.P('upper' + s, sleeve_c, upw, 50), sh0, lerp(sh0, el, 0.5), ra * 1.25, ra * 1.2, 10, cap=False)
            tube(b.P('sleeveHem' + s, shade(sleeve_c, 0.8), 'sh' + s, 40), lerp(sh0, el, 0.44), lerp(sh0, el, 0.52), ra * 1.3, ra * 1.28, 10)
            tube(b.P('upperBare' + s, skin, upw, 50), lerp(sh0, el, 0.4), el, ra * 0.92, ra * 0.85, 8, cap=False)
            sphere(b.P('elbow' + s, skin, 'el' + s, 50), el, ra * 0.86, 6, 4, exact=True)
            tube(b.P('fore' + s, skin, 'el' + s, 50), el, hd, ra * 0.85, ra * 0.66, 8, cap=False)
        else:
            tube(b.P('upper' + s, sleeve_c, upw, 50), sh0, el, ra * 1.1, ra * 1.0, 10, cap=False)
            if sleeve == 'rolled':
                sphere(b.P('elbow' + s, skin, 'el' + s, 50), el, ra * 0.86, 6, 4, exact=True)
                tube(b.P('roll' + s, shade(sleeve_c, 0.9), upw, 40), lerp(sh0, el, 0.62), lerp(sh0, el, 0.9), ra * 1.26, ra * 1.2, 10)
                tube(b.P('fore' + s, skin, 'el' + s, 50), el, hd, ra * 0.85, ra * 0.66, 8, cap=False)
            else:
                sphere(b.P('elbow' + s, sleeve_c, 'el' + s, 50), el, ra * 1.0, 7, 4, exact=True)
                if sleeve == 'wide':   # the robe's sleeve, widening to a deep cuff
                    tube(b.P('fore' + s, sleeve_c, 'el' + s, 50), el, wrist, ra * 1.02, ra * 1.55, 10, cap=False)
                    tube(b.P('cuff' + s, trim, 'el' + s, 40), lerp(el, hd, 0.78), lerp(el, hd, 0.86), ra * 1.62, ra * 1.66, 10)
                    tube(b.P('wristBare' + s, skin, 'el' + s, 50), lerp(el, hd, 0.6), hd, ra * 0.72, ra * 0.64, 8, cap=False)
                else:
                    tube(b.P('fore' + s, sleeve_c, 'el' + s, 50), el, wrist, ra * 1.0, ra * 0.94, 10, cap=False)
                    cuff_c = shirt if top in ('jacket', 'fjacket', 'coat') else shade(sleeve_c, 0.85)
                    tube(b.P('cuff' + s, cuff_c, 'el' + s, 40), lerp(el, hd, 0.8), lerp(el, hd, 0.9), ra * 0.98, ra * 0.96, 10)
                    tube(b.P('wristBare' + s, skin, 'el' + s, 50), lerp(el, hd, 0.84), hd, ra * 0.7, ra * 0.64, 8, cap=False)
        hr = 0.04 * W
        ax = [hd[i] - wrist[i] for i in range(3)]
        al = math.sqrt(sum(c * c for c in ax)) or 1
        hc_ = tuple(hd[i] + ax[i] / al * hr * 0.55 for i in range(3))
        hp_ = b.P('hand' + s, skin, 'hand' + s, 60)
        sphere(hp_, hc_, hr, 10, 7)
        hand_detail(hp_, hc_, hr, sx)

    # ---------------------------------------------------------------- neck and head
    # The neck: short and firm, from inside the collar up into the back of the skull behind the jaw, so the big head sits
    # on it in every turn and nod (the head bone at its top, just over the chin)
    nkw = lambda p: {'neck': 1 - smooth(headY - 0.02, headY + 0.04, p[1]), 'head': smooth(headY - 0.02, headY + 0.04, p[1])}
    tube(b.P('neck', skin, nkw, 60), (0, neckY - 0.06, neckZ - 0.004), (0, headY + 0.1 * G, headZ - 0.02 * G), 0.046 * W, 0.05 * W, 10)
    head_w = lambda p: {'head': 1.0}
    chin, crown = pp.get('chin', 1.0), pp.get('crown', 1.0)
    HS = []
    for dy, hw, zf, zb, p in SUP_HEAD:
        # (the chin a little longer or shorter: the lower face stretched about the eyes; the crown wider or narrower)
        dy2 = EYE_DY - (EYE_DY - dy) * chin if dy < EYE_DY else dy
        kw = 1.0 + (crown - 1.0) * smooth(0.12, 0.3, dy)
        # (ORDER-143b, the girl: her head read as a rectangle, the flat top on straight sides; `flare` widens it on up from
        #  the eyes to the crown, `topK` shortens the part above the eyes: the inverted triangle, a child's size)
        kw *= 1.0 + pp.get('flare', 0.0) * smooth(0.2, 0.46, dy)
        if dy2 > 0.24:
            dy2 = 0.24 + (dy2 - 0.24) * pp.get('topK', 1.0)
        HS.append((headY + dy2 * G, hw * G * kw, (zf - zb) / 2 * G, -(zf - zb) / 2 * G, p, headZ + (zf + zb) / 2 * G))
    HS = refine(HS, (0, 1, 2, 10, 11))
    loft(b.P('head', skin, head_w, 80), [ring(y, hw, zf, zb, HEAD_N, p, cz=cz) for y, hw, zf, zb, p, cz in HS], cap_bottom=True, cap_top=True)

    def front(x, y):
        hw, zf, zb, p, cz = sec_at(HS, y)
        return cz + ring_front(hw, zf, p, x)

    def head_pt(a, y, lift=0.0):
        """The head's surface at angle a (0: the front, + to the model's left) and height y."""
        hw, zf, zb, p, cz = sec_at(HS, y)
        sa, ca = math.sin(a), math.cos(a)
        x = hw * math.copysign(abs(sa) ** p, sa)
        z = cz + (zf * abs(ca) ** p if ca >= 0 else zb * abs(ca) ** p)
        n = norm((x, (y - (headY + 0.22 * G)) * 0.5, z - cz))
        return tuple((x, y, z)[k] + n[k] * lift for k in range(3)), n

    # the eyes: almond, set wide on the broad upper face; white, iris, pupil, glint and a lid
    eyS = pp.get('eyeS', 1.0)
    ey, ex = headY + EYE_DY * G, 0.064 * G
    w, h = 0.034 * G * eyS, 0.022 * G * eyS
    lo_, hi_ = pp.get('lid', 0.5), 1.36
    lidc = shade(skin, 0.42) if fem else shade(skin, 0.66)
    pupil = '#10141e'
    for sxx in (1, -1):
        cx = sxx * ex
        on = lambda dx, dy, lift=0.0, cx=cx: (cx + dx, ey + dy, front(cx + dx, ey + dy) + 0.004 + lift)
        ts = [2 * math.pi * k / 12 for k in range(12)]
        wq = [on(w * math.cos(t), h * math.sin(t) * (1.0 if math.sin(t) > 0 else 0.82) + sxx * h * 0.1 * math.cos(t)) for t in ts]
        ic, ir = -sxx * w * 0.06, h * 0.86
        iq = [on(ic + ir * 0.95 * math.cos(t), ir * math.sin(t), 0.0012) for t in ts]
        pq = [on(ic + ir * 0.45 * math.cos(t), ir * 0.48 * math.sin(t), 0.0022) for t in ts]
        gl = [on(ic - sxx * ir * 0.35 + ir * 0.16 * math.cos(t), ir * 0.3 + ir * 0.16 * math.sin(t), 0.003) for t in ts[::2]]
        lid = [on(-w * 1.1, h * 0.05 * lo_, 0.0028), on(-w * 0.55, h * 0.9 * lo_, 0.0028), on(0, h * 1.02 * lo_, 0.0028), on(w * 0.55, h * 0.94 * lo_, 0.0028), on(w * 1.12, h * 0.2 * lo_, 0.0028),
               on(w * 1.05, h * 0.55, 0.0028), on(w * 0.55, h * (hi_ - 0.04), 0.0028), on(0, h * hi_, 0.0028), on(-w * 0.55, h * (hi_ - 0.08), 0.0028), on(-w * 1.04, h * 0.4, 0.0028)]
        quads = [(wq, '#eeeadc'), (iq, L.get('eyes', '#2a2a20')), (pq, pupil), (gl, '#f4f0e8'), (lid, lidc, 'strip')]
        b.eye(on(0, 0), quads)
        if fem:   # (lashes: a short dark flick at the lid's outer corner)
            lf = b.P('lashes', shade(skin, 0.3), head_w, 30)
            facing(lf, [(cx + sxx * w * 0.98, ey + h * 0.55, front(cx + sxx * w * 0.98, ey + h * 0.55) + 0.0072),
                        (cx + sxx * w * 1.32, ey + h * 1.05, front(cx + sxx * w * 1.32, ey + h * 1.05) + 0.0072),
                        (cx + sxx * w * 0.8, ey + h * 1.0, front(cx + sxx * w * 0.8, ey + h * 1.0) + 0.0072)], [[0, 1, 2]], normal=(0, 0, 1))

    # brows: a fine ribbon of darker skin over each eye (no ridge), kept within 9 cm over the eye for the face acting
    bs, bt_, ba = pp.get('browS', 1.0), pp.get('browTilt', 0.0), pp.get('browAsym', 0.0)
    bcol = shade(skin, 0.36) if not fem else shade(skin, 0.3)   # (ORDER-143b: darker, so a brow's lift or knit reads at the dialogue camera)
    bw_ = b.P('brows', bcol, head_w, 30)
    for sxx in (1, -1):
        up_ = ba * h * 0.12 * sxx
        line = [(sxx * (ex - w * 1.0), ey + h * (2.05 + bt_) + up_), (sxx * ex, ey + h * 2.4 + up_), (sxx * (ex + w * 1.08), ey + h * (1.95 - bt_) + up_)]
        thick = [h * 0.52 * bs, h * 0.48 * bs, h * 0.28 * bs]   # (ORDER-143b: bolder)
        vv = []
        for (x, y), t in zip(line, thick):
            vv += [(x, y - t, front(x, y - t) + 0.005), (x, y + t, front(x, y + t) + 0.005)]
        facing(bw_, vv, [[2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1] for i in range(len(line) - 1)], normal=(0, 0, 1))

    # the nose: small, a short soft bridge and a rounded tip
    ns = pp.get('noseS', 1.0)
    nt_y = headY + (NOSE_DY - (EYE_DY - NOSE_DY) * (chin - 1.0)) * G
    nz0 = front(0, ey - 0.02) + 0.001
    nz1 = front(0, nt_y) + 0.016 * G * ns
    np_ = b.P('nose', mix(skin, '#8a7a6a', 0.08), head_w, 60)
    tube(np_, (0, ey - 0.024, nz0 - 0.006), (0, nt_y + 0.008, nz1 - 0.005), 0.009 * G, 0.011 * G * ns, 6, cap=False)
    sphere(np_, (0, nt_y + 0.004, nz1 - 0.006), 0.0125 * G * ns, 7, 5, (1.1, 0.85, 1.0))
    # the mouth: a talking lens low on the narrowing face
    mw, ml, mas = pp.get('mouthW', 1.0), pp.get('mouthLift', 1.0), pp.get('mouthAsym', 0.0)
    my_ = headY + (MOUTH_DY - (EYE_DY - MOUTH_DY) * (chin - 1.0)) * G
    mhh, mhw = 0.013 * G, 0.046 * G * mw   # (ORDER-143b: wider, so its corners' rise and fall read: the smile's bend goes with the width)
    mp_, mlens, mt_ = mouth_lens(0.0, my_, mhw, mhh, 0.0062 * ml * G, front, 9, 0.004)
    if mas:
        mlens = [(x, y + mas * 0.004 * G * (x / mhw), z) for x, y, z in mlens]
    b.mouth(mp_, [(mlens, '#7a2e3c' if fem else '#4e2228')], rest=0.3, drop=-0.4 * mhh, tilt=mt_)
    if fem:   # (a touch of colour on the lower lip's line, under the mouth)
        lp = b.P('lip', mix(skin, '#b85a6a', 0.45), head_w, 30)
        yl = my_ - mhh * 0.55
        vv = []
        for x in (-mhw * 0.6, 0.0, mhw * 0.6):
            vv += [(x, yl - 0.004, front(x, yl - 0.004) + 0.0032), (x, yl + 0.002, front(x, yl + 0.002) + 0.0032)]
        facing(lp, vv, [[0, 2, 3, 1], [2, 4, 5, 3]], normal=(0, 0, 1))

    # the ears: small, flat against the head a little behind the face, level with the eyes
    ec = mix(skin, '#a08070', 0.12)
    for sxx in (1, -1):
        yy = ey + 0.06 * G   # (small and close, at the head's corners, as the original's sit there)
        hw_, zf_, zb_, p_, cz_ = sec_at(HS, yy)
        cen = (sxx * (hw_ - 0.006), yy, cz_ - 0.01 * G)
        sphere(b.P('ear', ec, head_w, 60), cen, 0.03 * G, 6, 4, (0.3, 1.0, 0.6), exact=True)
        patch(b.P('earIn', shade(ec, 0.72), head_w, 40), (cen[0] + sxx * 0.0095 * G, cen[1], cen[2] + 0.002), (sxx, 0, 0.2), 0.009 * G, 0.018 * G, 0.0, 6)
        if pp.get('earring'):
            ga = L.get('earring', '#e8c040')
            er = b.P('earring', ga, head_w, 60)
            lobe = (cen[0] + sxx * 0.008, yy - 0.026 * G, cen[2] + 0.004)
            sphere(er, lobe, 0.0075, 5, 3)
            if pp['earring'] == 'drop':
                tube(er, lobe, (lobe[0], lobe[1] - 0.022, lobe[2]), 0.0025, 0.0025, 4, cap=False, hard=True)
                sphere(er, (lobe[0], lobe[1] - 0.03, lobe[2]), 0.011, 6, 4, (0.7, 1.2, 0.7))

    def shell(part, line_front, line_side, line_back, lift=0.008, top_=HEAD_TOP, cols=17, rows=4):
        """A cloth over the crown (a cap, a headscarf): from a line round the head (front, side, back, in G units over the
        head bone) up over the top."""
        vv = []
        for j in range(rows):
            for i in range(cols):
                a = -math.pi + 2 * math.pi * i / (cols - 1)
                ca = math.cos(a)
                hl = (line_front if ca > 0 else line_back) * abs(ca) + line_side * (1 - abs(ca))
                y = headY + (hl + (top_ - 0.006 - hl) * (j / (rows - 1)) ** 0.8) * G
                q, n = head_pt(a, y, lift)
                vv.append(q)
        ff = [[j * cols + i, j * cols + i + 1, (j + 1) * cols + i + 1, (j + 1) * cols + i] for j in range(rows - 1) for i in range(cols - 1)]
        vv.append((0, headY + top_ * G + lift * 1.4, sec_at(HS, headY + (top_ - 0.005) * G)[4]))
        c = len(vv) - 1
        ff += [[(rows - 1) * cols + i, (rows - 1) * cols + i + 1, c] for i in range(cols - 1)]
        facing(part, vv, ff, ref=(0, headY + 0.25 * G, headZ))
        return vv

    if pp.get('cap'):   # a flat cap on the broad crown, a short brim forward
        cc = L.get('cap', '#5a5a4e')
        shell(b.P('cap', cc, head_w, 60), 0.39, 0.38, 0.36, lift=0.013, rows=4)
        yb = headY + 0.395 * G
        hw_, zf_, zb_, p_, cz_ = sec_at(HS, yb)
        br = b.P('capBrim', shade(cc, 0.78), head_w, 50)
        vv = []
        for k in range(7):
            a = -1.0 + 2.0 * k / 6
            q, n = head_pt(a, yb, 0.006)
            vv += [q, (q[0] * 1.08, q[1] - 0.008, q[2] + 0.055 * G * math.cos(a * 1.3))]
        facing(br, vv, [[2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1] for i in range(6)], normal=(0, 1, 0.2))
        sphere(b.P('capButton', shade(cc, 0.7), head_w, 50), (0, headY + (HEAD_TOP + 0.007) * G, sec_at(HS, headY + HEAD_TOP * G)[4]), 0.012, 5, 3, (1.0, 0.5, 1.0))
    if pp.get('scarf'):   # a headscarf over the crown, tied at the nape, the ends hanging
        scc = L.get('scarf', '#c84a3a')
        shell(b.P('headscarf', scc, head_w, 60), 0.34, 0.2, 0.06, lift=0.015, rows=6)
        hb = b.P('scarfBand', shade(scc, 0.8), head_w, 50)
        vv = []
        for k in range(9):
            a = -1.1 + 2.2 * k / 8
            ca = math.cos(a)
            yl = 0.34 * abs(ca) + 0.2 * (1 - abs(ca))
            q, n = head_pt(a, headY + yl * G, 0.017)
            q2, n2 = head_pt(a, headY + (yl + 0.03) * G, 0.017)
            vv += [q, q2]
        facing(hb, vv, [[2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1] for i in range(8)], ref=(0, headY + 0.25 * G, headZ))
        kn_, nn_ = head_pt(math.pi, headY + 0.08 * G, 0.014)
        sphere(b.P('scarfKnot', shade(scc, 0.9), head_w, 50), kn_, 0.022, 6, 4, (1.2, 0.9, 0.8))
        tl = b.P('scarfTails', scc, nkw, 45)
        for dx in (-0.016, 0.018):
            strip(tl, [(kn_[0] + dx, kn_[1] - 0.01, kn_[2] - 0.004), (kn_[0] + dx * 1.4, kn_[1] - 0.07, kn_[2] - 0.012), (kn_[0] + dx * 1.8, kn_[1] - 0.12, kn_[2] - 0.006)],
                  [0.012, 0.014, 0.016], normal=(0, 0, -1))
    if pp.get('age'):   # (an older face: fine creases from the nose toward the mouth, and two over the eyes' outer corners)
        ag = b.P('ageLines', shade(skin, 0.82), head_w, 30)
        for sxx in (1, -1):
            pts = [(sxx * 0.026 * G, nt_y - 0.004), (sxx * 0.036 * G, (nt_y + my_) / 2), (sxx * 0.04 * G, my_ - 0.006)]
            vv = []
            for x, y in pts:
                vv += [(x - 0.002, y, front(x - 0.002, y) + 0.0026), (x + 0.002, y, front(x + 0.002, y) + 0.0026)]
            facing(ag, vv, [[0, 2, 3, 1], [2, 4, 5, 3]], normal=(0, 0, 1))
            x0 = sxx * (ex + w * 1.25)
            vv = [(x0, ey - 0.004, front(x0, ey - 0.004) + 0.003), (x0 + sxx * 0.016, ey + 0.002, front(x0 + sxx * 0.016, ey + 0.002) + 0.003),
                  (x0 + sxx * 0.016, ey + 0.006, front(x0 + sxx * 0.016, ey + 0.006) + 0.003)]
            facing(ag, vv, [[0, 1, 2]], normal=(0, 0, 1))

    if os.environ.get('PARTS'):
        cnt = {}
        for pt in b.parts:
            k = pt.name.rstrip('LR') if pt.name[-1:] in 'LR' and pt.name[:-1] else pt.name
            cnt[k] = cnt.get(k, 0) + sum(len(f) - 2 for f in pt.f)
        print(name, sorted(cnt.items(), key=lambda q: -q[1]))
    os.makedirs(OUTDIR, exist_ok=True)
    tris = b.export(os.path.join(OUTDIR, name + '.json'))
    print(name, 'tris', tris, 'parts', len(b.parts))
    return name


names = [n for n in ALL if n in PEOPLE and (n in ONLY if ONLY else True)]
built = [build(n) for n in names]
# (ztri1/ztri2 stay in assets/poly/index.json as before; ztri3-ztri9 load on demand, characters.js ONDEMAND_POLYS)
