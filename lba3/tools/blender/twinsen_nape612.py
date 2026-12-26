# NAPE-612 (the user, 6.12, a photo of a conversation seen from behind: "there's a problem with Twinsen's nape join").
# Twinsen's neck (twinsen_poly.py NECK-TW) widens at its top and leans back into the skull, but its last two rings were
# set on the skull's underside itself: at 0.85 H and 0.868 H their back lay within a millimetre or two of the head's surface
# (±0.07 m across the nape), so the two surfaces crossed and re-crossed there. From behind, in a talk close-up, the join
# read as a jagged ledge, its notches the neck's facets showing through the skull and back.
# The step, on the shipped model only (assets/poly/twinsen.json, as twinsen_mouth113.py): the neck's top ring is taken up
# into the skull (well inside it), and the ring below it is set clear of the skull's underside, so the neck meets the
# head once, cleanly, as a nape running up into the back of the head. Nothing else is touched: the head, the face and
# its acting data, the hair and the ponytail, every weight; the neck keeps its triangles. Its normals are made again
# (smooth over the tube); its ambient-occlusion places follow its moved vertices. The file is marked `nape612`.
# Then the join's shading made one: wherever the neck and the skull lie within NAPE_D of each other (the nape's band,
# behind the jaw), both take one normal there (the mean of the two surfaces' at that place, eased in by closeness) and the
# neck takes the skull's ambient occlusion, so where the two surfaces meet nothing tells them apart: one piece of skin.
#   blender -b --factory-startup -P tools/blender/twinsen_nape612.py -- assets/poly/twinsen.json   (and twinsen_act0.json, the ?acting=old model)
import json
import math
import sys
from collections import defaultdict

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
args = [a for i, a in enumerate(argv) if not a.startswith('--') and not (i and argv[i - 1].startswith('--'))]
opt = lambda k, d: float(argv[argv.index(k) + 1]) if k in argv else d
K = opt('--k', 0.84)          # the ring under the top one, scaled about its centre (drawn in under the skull)
TOP = opt('--top', 1.86)      # the top ring's new height (up inside the skull)
TOPK = opt('--topk', 0.78)    # and its scale about its centre
path = args[0]
d = json.load(open(path))
if d.get('nape612'):
    print('twinsen nape612: already applied')
    raise SystemExit(0)
P, N, C = d['pos'], d['nrm'], d['col']
n = len(P) // 3
key = lambda i: (round(P[3 * i], 5), round(P[3 * i + 1], 5), round(P[3 * i + 2], 5))
SKIN = (226, 188, 144)
# the neck: the skin triangles connected (welded by place) to its foot at the collar
par = {}
def find(a):
    while par.setdefault(a, a) != a:
        par[a] = par[par[a]]
        a = par[a]
    return a
for t in range(n // 3):
    ks = [key(3 * t + k) for k in range(3)]
    for k in ks[1:]:
        ra, rb = find(ks[0]), find(k)
        if ra != rb:
            par[ra] = rb
foot = min((i for i in range(n) if tuple(C[3 * i:3 * i + 3]) == SKIN and abs(P[3 * i]) < 0.12 and 1.5 < P[3 * i + 1] < 1.56), key=lambda i: P[3 * i + 1])
root = find(key(foot))
tris = [t for t in range(n // 3) if find(key(3 * t)) == root]
corners = [3 * t + k for t in tris for k in range(3)]
ys = sorted({round(P[3 * i + 1], 4) for i in corners})
assert len(ys) == 7, ys   # (NECK-TW's seven rings)
top, below = ys[-1], ys[-2]
ring = lambda y: [i for i in corners if round(P[3 * i + 1], 4) == y]
def centre(ix):
    zs = [P[3 * i + 2] for i in ix]
    return (min(zs) + max(zs)) / 2
moved = {}
for y, k, ny in ((below, K, below), (top, TOPK, TOP or top)):
    ix = ring(y)
    cz = centre(ix)
    for i in ix:
        old = key(i)
        x, z = P[3 * i], P[3 * i + 2]
        P[3 * i], P[3 * i + 1], P[3 * i + 2] = round(x * k, 5), round(ny, 5), round(cz + (z - cz) * k, 5)
        moved[old] = key(i)
# normals: smooth over the tube (each welded place the area-weighted sum of its triangles' normals)
acc = defaultdict(lambda: [0.0, 0.0, 0.0])
for t in tris:
    a, b, c = (P[3 * (3 * t + k):3 * (3 * t + k) + 3] for k in range(3))
    u = [b[j] - a[j] for j in range(3)]; v = [c[j] - a[j] for j in range(3)]
    nn = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
    for k in range(3):
        s = acc[key(3 * t + k)]
        for j in range(3):
            s[j] += nn[j]
for i in corners:
    s = acc[key(i)]
    l = math.sqrt(sum(q * q for q in s)) or 1.0
    N[3 * i:3 * i + 3] = [round(q / l, 4) for q in s]

# ---- the shading made one across the join (needs Blender's mathutils)
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
def bvh_of(ts):
    vs = [Vector(P[3 * (3 * t + k):3 * (3 * t + k) + 3]) for t in ts for k in range(3)]
    return BVHTree.FromPolygons(vs, [(3 * i, 3 * i + 1, 3 * i + 2) for i in range(len(ts))]), vs
D = opt('--d', 0.02)
comp = defaultdict(list)
for t in range(n // 3):
    comp[find(key(3 * t))].append(t)
head_root = max((r for r, ts in comp.items() if r != root and tuple(C[9 * ts[0]:9 * ts[0] + 3]) == SKIN), key=lambda r: len(comp[r]))
htris = comp[head_root]
# ---- the skull's lower back laid onto the neck (the user, 6.12: "smooth it so it looks like one piece"): seen from
# behind, the back of the skull overhung the neck by ~3 cm, its lowest rings a lip. Each skull vertex behind the neck's
# middle and below SK_Y1 is drawn in along its line from the neck's axis to the neck's surface (SK_IN inside it), fully up
# to SK_Y0, easing out to SK_Y1 and toward the sides (the jaw, the cheeks and the face are not touched; nothing is pushed
# out): the skull runs down into the neck. Its normals there made again from the head's triangles.
SK_Y0, SK_Y1, SK_IN = opt('--y0', 1.77), opt('--y1', 1.90), 0.0015
rings_ = sorted({round(P[3 * i + 1], 4) for i in corners})
cz_ = {y: centre(ring(y)) for y in rings_}
def cz_at(y):
    if y <= rings_[0]:
        return cz_[rings_[0]]
    for a_, b_ in zip(rings_, rings_[1:]):
        if a_ <= y <= b_:
            return cz_[a_] + (cz_[b_] - cz_[a_]) * (y - a_) / (b_ - a_)
    return cz_[rings_[-1]]
sm = lambda a_, b_, x_: (lambda t_: t_ * t_ * (3 - 2 * t_))(max(0.0, min(1.0, (x_ - a_) / (b_ - a_))))
nbvh, _nv = bvh_of(tris)
hmove, hw_ = {}, {}
for t in htris:
    for k in range(3):
        i = 3 * t + k
        kk = key(i)
        if kk in hmove:
            continue
        x, y, z = kk
        if not (1.69 < y < SK_Y1):
            continue
        c_ = cz_at(y)
        dv = Vector((x, 0.0, z - c_))
        r_v = dv.length
        if r_v < 1e-4:
            continue
        dv.normalize()
        back = -dv.z
        w = sm(0.15, 0.6, back) * (1.0 - sm(SK_Y0, SK_Y1, y))
        if w <= 0:
            continue
        hit = nbvh.ray_cast(Vector((0.0, y, c_)), dv)
        if hit[0] is None:
            continue
        r_n = (hit[0] - Vector((0.0, y, c_))).length - SK_IN
        if r_v <= r_n:
            continue
        r_ = r_v + (r_n - r_v) * w
        hmove[kk] = (round(dv.x * r_, 5), round(y, 5), round(c_ + dv.z * r_, 5))
        hw_[kk] = (w, hit[0])
hc = [3 * t + k for t in htris for k in range(3)]
for i in hc:
    kk = key(i)
    if kk in hmove:
        P[3 * i:3 * i + 3] = list(hmove[kk])
moved.update(hmove)
newv = set(hmove.values())
hacc = defaultdict(lambda: Vector())
for t in htris:
    a_, b_, c2 = (Vector(P[3 * (3 * t + k):3 * (3 * t + k) + 3]) for k in range(3))
    fn_ = (b_ - a_).cross(c2 - a_)
    for k in range(3):
        if key(3 * t + k) in newv:
            hacc[key(3 * t + k)] += fn_
for i in hc:
    if key(i) in newv and hacc[key(i)].length > 0:
        N[3 * i:3 * i + 3] = [round(c, 4) for c in hacc[key(i)].normalized()]
print('twinsen nape612: %d skull places laid onto the neck' % len(hmove))
# (their weights: the neck's under them, in the share they were laid onto it, so a nod moves the two surfaces together)
SI, SW, BN = d['si'], d['sw'], d['bones']
def wts(i):
    return {BN[SI[4 * i + q]]: SW[4 * i + q] for q in range(4) if SW[4 * i + q] > 0}
nkd2 = KDTree(len(corners))
for j, i in enumerate(corners):
    nkd2.insert(Vector(P[3 * i:3 * i + 3]), j)
nkd2.balance()
inv = {v: k for k, v in hmove.items()}
for i in hc:
    nk = key(i)
    if nk not in inv:
        continue
    w, at = hw_[inv[nk]]
    near = corners[nkd2.find(at)[1]]
    mix = defaultdict(float)
    for bn, v in wts(i).items():
        mix[bn] += v * (1 - w)
    for bn, v in wts(near).items():
        mix[bn] += v * w
    top4 = sorted(mix.items(), key=lambda q: -q[1])[:4]
    tot = sum(v for _, v in top4) or 1.0
    for q in range(4):
        if q < len(top4):
            SI[4 * i + q], SW[4 * i + q] = BN.index(top4[q][0]), round(top4[q][1] / tot, 4)
        else:
            SI[4 * i + q], SW[4 * i + q] = 0, 0.0
# ambient occlusion: its places follow the moved vertices
if d.get('aoP'):
    A = d['aoP']
    for j in range(0, len(A), 3):
        k_ = (round(A[j], 5), round(A[j + 1], 5), round(A[j + 2], 5))
        if k_ in moved:
            A[j:j + 3] = list(moved[k_])
zone = lambda v: 1.66 < v[1] < 1.9 and v[2] < 0.115 and abs(v[0]) < 0.16
def nrm_at(ts, vs, fi, loc):
    a, b, c = vs[3 * fi], vs[3 * fi + 1], vs[3 * fi + 2]
    v0, v1, v2 = b - a, c - a, loc - a
    d00, d01, d11, d20, d21 = v0.dot(v0), v0.dot(v1), v1.dot(v1), v2.dot(v0), v2.dot(v1)
    den = (d00 * d11 - d01 * d01) or 1e-12
    w1 = (d11 * d20 - d01 * d21) / den; w2 = (d00 * d21 - d01 * d20) / den; w0 = 1 - w1 - w2
    t = ts[fi]
    m = sum((Vector(N[3 * (3 * t + k):3 * (3 * t + k) + 3]) * w for k, w in enumerate((w0, w1, w2))), Vector())
    return m.normalized()
hb, hvs = bvh_of(htris)
# ---- one shading over the nape: every corner of the neck and of the skull behind the jaw, from the collar up to the
# back of the skull, takes one field: at the bottom the neck's (its normal straight out from the neck's axis, its
# occlusion), easing up to the skull's own (the skull's normal and occlusion at the nearest place on it), and toward the
# sides back to each surface's own. Where the two surfaces meet they now shade alike, so the line where they cross does
# not show: the neck runs up into the head as one piece of skin.
SH_Y0, SH_Y1, WA0 = opt('--s0', 1.72), opt('--s1', 1.88), opt('--wa0', -0.35)
AO = d.get('aoP') is not None
if AO:
    A, AV = d['aoP'], d['aoV']
    AOI = {(round(A[j], 5), round(A[j + 1], 5), round(A[j + 2], 5)): j // 3 for j in range(0, len(A), 3)}
    def kd_of(ks):
        ks = [q for q in ks if q in AOI]
        kd = KDTree(len(ks))
        for j, q in enumerate(ks):
            kd.insert(q, j)
        kd.balance()
        return kd, ks
    hkd, hks = kd_of({key(3 * t + k) for t in htris for k in range(3)})
    nkd, nks = kd_of({key(i) for i in corners})
newN, newA = {}, {}
for i in corners + hc:
    v = Vector(P[3 * i:3 * i + 3])
    if not (1.6 < v.y < SH_Y1) or abs(v.x) > 0.16:
        continue
    c_ = cz_at(min(v.y, rings_[-1]))
    dv = Vector((v.x, 0.0, v.z - c_))
    if dv.length < 1e-4:
        continue
    dv.normalize()
    wa = sm(WA0, 0.5, -dv.z)              # (behind the neck's middle, easing out round its sides; none toward the jaw)
    if wa <= 0:
        continue
    h = sm(SH_Y0, SH_Y1, v.y)
    loc, fn, fi, dist = hb.find_nearest(v)
    n_head = nrm_at(htris, hvs, fi, loc)
    target = dv.lerp(n_head, h).normalized()
    own = Vector(N[3 * i:3 * i + 3]).normalized()
    newN[i] = own.lerp(target, wa).normalized()
    if AO and key(i) not in newA:
        if key(i) not in AOI:
            AOI[key(i)] = len(AV)
            A.extend(key(i))
            AV.append(AV[AOI[hks[hkd.find(v)[1]]]])
        a_n = AV[AOI[nks[nkd.find(v)[1]]]]
        a_h = AV[AOI[hks[hkd.find(loc)[1]]]]
        a_t = a_n + (a_h - a_n) * h
        newA[key(i)] = round(AV[AOI[key(i)]] + (a_t - AV[AOI[key(i)]]) * wa)
for i, q in newN.items():
    N[3 * i:3 * i + 3] = [round(c, 4) for c in q]
for k_, a_ in newA.items():
    AV[AOI[k_]] = a_
print('twinsen nape612: %d corners and %d occlusion places on the nape shaded as one' % (len(newN), len(newA)))
d['nape612'] = True
json.dump(d, open(path, 'w'), separators=(',', ':'))
print('twinsen nape612: neck rings %.4f (x%.2f) and %.4f -> %.4f (x%.2f); %d places moved' % (below, K, top, TOP, TOPK, len(moved)))
