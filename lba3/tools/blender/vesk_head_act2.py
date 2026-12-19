# FACE-ACT-2 (the user, 5.12, on Vesk's close-up: "the join of Vesk's face needs work, he is a main character"): his head
# was two shapes, an egg (10 sides) and the long sharp chin, a cone (8 sides) pushed into it. Where their facets crossed,
# a saw-toothed ridge ran across his face under the nose, a seam that read as a broken plate. P151 (27.11) had only pushed
# the cone further into the egg, so the crossing stayed. Here the egg and the chin are one surface: one loft of rings
# from the chin's tip to the crown, with no crossing anywhere.
#   - the egg above the cheeks is kept as it was (the same ellipsoid, c (0, 1.84, 0.07), radii 0.085 / 0.145 / 0.1), so
#     the eyes, the brows, the monocle, the nose and the ears sit where they did;
#   - below, the rings narrow and come forward into the chin, following the old silhouette (the union of egg and cone,
#     its underside rounded where the cone stood out of the egg's bottom);
#   - 14 sides (the egg had 10), smooth-shaded; the talking mouth set back onto the new surface (its back 1 mm over it).
# Run on the shipped model (as face_act1.py and tools/vesk-face.mjs did, nothing else of it touched):
#   python tools/blender/vesk_head_act2.py assets/poly/vesk.json
# Marked `act2head` so it is never applied twice; the old model is kept as vesk_act0.json for `?acting=old`.
import json
import math
import os
import shutil
import sys

C = (0.0, 1.84, 0.07)
RX, RY, RZ = 0.085, 0.145, 0.1
SKIN = (169, 156, 198)
N = 14
# the lower rings: y (relative to the egg's centre), half-width, front z, back z (z relative to the centre)
LOW = [(-0.19, 0.0125, 0.0795, 0.055), (-0.175, 0.019, 0.081, 0.040), (-0.155, 0.0285, 0.0824, 0.012),
       (-0.135, 0.038, 0.0838, -0.030), (-0.115, 0.052, 0.0852, -0.058), (-0.09, 0.0667, 0.0868, -0.078)]
TIP = (0.0, -0.2, 0.075)
UPPER_U = [-0.414, -0.2, 0.05, 0.32, 0.56, 0.76, 0.9, 0.97]   # (the egg's own rings: y = u · RY)


def egg_ring(u):
    s = math.sqrt(max(0.0, 1 - u * u))
    return (u * RY, RX * s, RZ * s, -RZ * s)


def ring_pts(y, hx, zf, zb):
    cz, d = (zf + zb) / 2, (zf - zb) / 2
    return [(C[0] + hx * math.sin(2 * math.pi * k / N), C[1] + y, C[2] + cz + d * math.cos(2 * math.pi * k / N)) for k in range(N)]


def build():
    rings = [ring_pts(*r) for r in LOW] + [ring_pts(*egg_ring(u)) for u in UPPER_U]
    V = [(C[0] + TIP[0], C[1] + TIP[1], C[2] + TIP[2])] + [p for r in rings for p in r] + [(C[0], C[1] + RY, C[2])]
    top = len(V) - 1
    F = [(0, 1 + (k + 1) % N, 1 + k) for k in range(N)]
    for j in range(len(rings) - 1):
        for k in range(N):
            a, b = 1 + j * N + k, 1 + j * N + (k + 1) % N
            F += [(a, b, b + N), (a, b + N, a + N)]
    o = 1 + (len(rings) - 1) * N
    F += [(o + k, o + (k + 1) % N, top) for k in range(N)]
    return V, F


def sub(a, b): return (a[0] - b[0], a[1] - b[1], a[2] - b[2])
def cross(a, b): return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])
def dot(a, b): return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
def norm(a):
    l = math.sqrt(dot(a, a)) or 1.0
    return (a[0] / l, a[1] / l, a[2] / l)


def ray_z(tris, x, y):
    """the largest z where the line (x, y, *) meets these triangles (the surface seen from the front)"""
    best = None
    for a, b, c in tris:
        d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-12:
            continue
        u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d
        v = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d
        if u < -1e-9 or v < -1e-9 or u + v > 1 + 1e-9:
            continue
        z = a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2])
        best = z if best is None else max(best, z)
    return best


def main(path):
    d = json.load(open(path))
    if d.get('act2head'):
        print('vesk act2head: already applied')
        return
    old = path.replace('.json', '_act0.json')
    if not os.path.exists(old):
        shutil.copyfile(path, old)
    P, NR, CO, SI, SW = d['pos'], d['nrm'], d['col'], d['si'], d['sw']
    nt = len(P) // 9
    hb = d['bones'].index('head')
    vt = lambda t, j: tuple(P[t * 9 + j * 3: t * 9 + j * 3 + 3])
    E = lambda q: ((q[0] - C[0]) / RX) ** 2 + ((q[1] - C[1]) / RY) ** 2 + ((q[2] - C[2]) / RZ) ** 2
    egg, chin = [], []
    for t in range(nt):
        if tuple(CO[t * 9: t * 9 + 3]) != SKIN:
            continue
        vs = [vt(t, j) for j in range(3)]
        if all(abs(E(q) - 1) < 0.015 for q in vs):
            egg.append(t)
        elif all(1.63 < q[1] < 1.81 and q[2] > 0.04 and abs(q[0]) < 0.075 for q in vs) and any(q[1] < 1.66 for q in vs):
            chin.append(t)   # (tools/vesk-face.mjs's own test for the chin's cone)
        elif all(q[1] > C[1] - 0.075 and E(q) > 0.9 and E(q) < 1.02 for q in vs) and any(E(q) < 0.985 for q in vs):
            chin.append(t)   # (the cone's top ring, drawn into the egg by P151 to 94 %, and its cap)
    gone = set(egg + chin)
    # the winding the model uses: an egg triangle's normal against its outward direction
    a, b, c = (vt(egg[0], j) for j in range(3))
    ccw = dot(cross(sub(b, a), sub(c, a)), sub(a, C)) > 0
    old_tris = [tuple(vt(t, j) for j in range(3)) for t in egg + chin]
    keep = [t for t in range(nt) if t not in gone]
    pick = lambda A, k: [x for t in keep for x in A[t * 3 * k: t * 3 * k + 3 * k]]
    P2, N2, C2, I2, W2 = pick(P, 3), pick(NR, 3), pick(CO, 3), pick(SI, 4), pick(SW, 4)
    V, F = build()
    # the loft's faces all wind the same way: one face on the egg's front tells which way that is; turned to the model's
    # winding if not. Smooth normals: the faces' normals summed at each point (area-weighted)
    k0 = next(n for n, f in enumerate(F) if all(V[i][1] > C[1] and V[i][2] > C[2] + 0.05 for i in f))
    p0, p1, p2 = (V[i] for i in F[k0])
    out = dot(cross(sub(p1, p0), sub(p2, p0)), sub(p0, C)) > 0
    fixed = [f if out == ccw else (f[0], f[2], f[1]) for f in F]
    acc = [(0.0, 0.0, 0.0)] * len(V)
    for f in F:
        p0, p1, p2 = (V[i] for i in f)
        n = cross(sub(p1, p0), sub(p2, p0))
        if not out:
            n = (-n[0], -n[1], -n[2])
        for i in f:
            acc[i] = (acc[i][0] + n[0], acc[i][1] + n[1], acc[i][2] + n[2])
    nrm = [norm(x) for x in acc]
    for f in fixed:
        for i in f:
            P2 += [round(v, 5) for v in V[i]]
            N2 += [round(v, 4) for v in nrm[i]]
            C2 += list(SKIN)
            I2 += [hb, 0, 0, 0]
            W2 += [1, 0, 0, 0]
    d['pos'], d['nrm'], d['col'], d['si'], d['sw'] = P2, N2, C2, I2, W2
    # the talking mouth: set onto the new surface as it sat on the old one (its back 1 mm over it)
    m = d['mouths'][0]
    my = m['pivot'][1]
    new_tris = [tuple(V[i] for i in f) for f in fixed]
    zo, zn = ray_z(old_tris, 0.0, my), ray_z(new_tris, 0.0, my)
    if zo is not None and zn is not None:
        m['pivot'][2] = round(m['pivot'][2] + (zn - zo), 5)
    d['tris'] = d['tris'] - len(gone) + len(fixed)
    d['act2head'] = True
    json.dump(d, open(path, 'w'), separators=(',', ':'))
    print('vesk head: removed egg %d + chin %d triangles, one surface of %d; the mouth moved %.4f m (surface %.4f -> %.4f); tris %d'
          % (len(egg), len(chin), len(fixed), (zn - zo) if zo and zn else 0, zo or 0, zn or 0, len(P2) // 9))


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'assets/poly/vesk.json')
