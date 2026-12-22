"""Models the cast: signed-distance shapes -> surface -> Blender (smooth, decimate, bake AO) -> compact binary.

  python tools/cast.py [names]    (this file is the library it uses; needs bpy, numpy, scikit-image)
Writes src/131-lm-50-cast-data.js. The parts are modular (legs, tops, heads, hair, extras) and sit on
the joint positions of the 0.40 rig, so the game can assemble and recolour anyone from them.
Axes: x to the character's left(+), y up, z forward. Units are the rig's own.
"""
import base64, math, pathlib
import numpy as np
from skimage.measure import marching_cubes
import bpy

OUT = pathlib.Path(__file__).parent.parent / 'src' / '131-lm-50-cast-data.js'
V = lambda *a: np.array(a, np.float32)
# palette slots, filled in by the game from each character's colours
SKIN, SHIRT, PANTS, HAIR, ACCENT, TEE, SHOE, SOLE, LEATHER, METAL, SHIRT_D, HAIR_L, GLOVE, DARK, WHITE, FUR, FUR_L, NOSE, PINK, CYAN, YELLOW, PANTS_D, CAPE, CAPE_D, GLOW, HAIR_T, TRIM = range(27)
# bones
TORSO, HEAD, ARML, ELBL, HANDL, ARMR, ELBR, HANDR, PELVIS, LEGL, KNEEL, ANKL, LEGR, KNEER, ANKR, HAIRB, T0 = range(17)
CAPE1, CAPE2, CAPE3 = T0, T0 + 1, T0 + 2  # people have no tail, so the cloth joints use its slots (cats: after the tail)

# ---------- distance functions (P: N x 3) ----------
def ell(P, c, r):
    r = V(*r); q = (P - V(*c)) / r; k0 = np.linalg.norm(q, axis=1); k1 = np.linalg.norm(q / r, axis=1)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def cone(P, a, b, ra, rb):
    a, b = V(*a), V(*b); ab = b - a; t = np.clip(((P - a) @ ab) / max(float(ab @ ab), 1e-9), 0, 1)
    return np.linalg.norm(P - a - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t)
def box(P, c, h, r=.01, ry=0, rz=0, rx=0):
    q = P - V(*c)
    for ang, i, j in ((rz, 0, 1), (ry, 2, 0), (rx, 1, 2)):
        if ang:
            cs, sn = math.cos(ang), math.sin(ang); a, b = q[:, i].copy(), q[:, j].copy(); q = q.copy(); q[:, i] = cs * a + sn * b; q[:, j] = -sn * a + cs * b
    d = np.abs(q) - (V(*h) - r)
    return np.linalg.norm(np.maximum(d, 0), axis=1) + np.minimum(d.max(1), 0) - r
def torus(P, c, R, r, sx=1, sz=1, tilt=0):
    q = P - V(*c); y, z = q[:, 1], q[:, 2]; cs, sn = math.cos(tilt), math.sin(tilt); y, z = cs * y + sn * z, -sn * y + cs * z
    return np.hypot(np.hypot(q[:, 0] / sx, z / sz) - R, y) - r
def chain(P, pts, rad, k=.012):
    d = None
    for i in range(len(pts) - 1):
        e = cone(P, pts[i], pts[i + 1], rad[i], rad[i + 1]); d = e if d is None else np.minimum(d, e)
    return d
def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def union(ds, k):
    d = ds[0]
    for e in ds[1:]: d = smin(d, e, k)
    return d
mir = lambda P: np.column_stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]])

# ---------- arms are modelled spread, then folded back onto the rig's vertical arms ----------
SPLAY = math.radians(17)
HUM = dict(sh=(.205, 1.45), ul=.29, fl=.26, hip=(.095, .98), tl=.45, sl=.42, spread=SPLAY, cloth=(1.42, 1.12, .82), c0=T0)
CAT = dict(sh=(.2, 1.3), ul=.24, fl=.22, hip=(.1, .72), tl=.32, sl=.27, spread=SPLAY, cloth=(1.30, 1.04, .78), c0=T0 + 5)
def arm_pt(R, d, dx=0, dz=0):  # a point d down the (spread) arm of the + side
    s, c = math.sin(R['spread']), math.cos(R['spread']); return (R['sh'][0] + s * d + c * dx, R['sh'][1] - c * d + s * dx, dz)

def weights(v, R, kind):
    """two bones per vertex, from where it sits along the limbs"""
    n = len(v); W = np.zeros((n, 24), np.float32); x, y, z = v.T; ax = np.abs(x)
    if kind == 'head': W[:, HEAD] = 1; return W
    if kind == 'hair': W[:, HAIRB] = 1; return W
    if kind == 'bag': u = step(1.02, 1.2, y); W[:, TORSO] = u; W[:, PELVIS] = 1 - u; return W
    if kind == 'cape':  # hangs from the shoulders on three joints
        a, b, d = R['cloth']; c = R['c0']; w1 = 1 - step(a - .04, a + .06, y); w2 = 1 - step(b - .13, b + .13, y); w3 = 1 - step(d - .13, d + .13, y)
        W[:, TORSO] = 1 - w1; W[:, c] = w1 * (1 - w2); W[:, c + 1] = w1 * w2 * (1 - w3); W[:, c + 2] = w1 * w2 * w3; return W
    if kind == 'skirt':  # follows the hips, and each half a little of its own leg
        u = .62 * (1 - step(R['hip'][1] - .4, R['hip'][1] + .02, y)); W[:, PELVIS] = 1 - u; W[x < 0, LEGL] = u[x < 0]; W[x >= 0, LEGR] = u[x >= 0]; return W
    if kind == 'pad': W[:, TORSO] = .5; W[:, ARMR] = .5; return W
    if kind == 'cat':
        T, L = weights(v, R, 'top'), weights(v, R, 'legs'); arm = T[:, [ARML, ELBL, HANDL, ARMR, ELBR, HANDR]].sum(1); low = (1 - step(R['hip'][1] - .06, R['hip'][1] + .1, y)) * (1 - arm)
        return T * (1 - low)[:, None] + L * low[:, None]
    s, c = math.sin(R['spread']), math.cos(R['spread']); sx, sy = R['sh']
    along = (ax - sx) * s + (sy - y) * c; across = (ax - sx) * c + (y - sy) * s
    if kind == 'legs':
        hy = R['hip'][1]; ky = hy - R['tl']; any_ = ky - R['sl']
        side = step(-.02, .02, x); leg = 1 - step(hy - .06, hy + .05, y); knee = 1 - step(ky - .06, ky + .06, y); ank = 1 - step(any_ - .02, any_ + .045, y)
        W[:, PELVIS] = 1 - leg
        for sd, b in ((1 - side, LEGL), (side, LEGR)):
            W[:, b] = leg * sd * (1 - knee); W[:, b + 1] = leg * sd * knee * (1 - ank); W[:, b + 2] = leg * sd * knee * ank
        return W
    arm = step(-.055, .03, along + np.minimum(across, 0) * .55) * (across > -.12) if kind == 'top' else np.ones(n)
    if kind == 'top': arm = arm * step(sx - .085, sx + .02, ax + np.maximum(sy - y, 0) * .0)
    elb = step(R['ul'] - .05, R['ul'] + .05, along); hand = step(R['ul'] + R['fl'] - .03, R['ul'] + R['fl'] + .015, along)
    pelv = (1 - arm) * (1 - step(R['hip'][1] - .02, R['hip'][1] + .14, y)); neck = (1 - arm) * step(sy + .06, sy + .15, y)
    W[:, TORSO] = np.clip(1 - arm - pelv - neck, 0, 1); W[:, PELVIS] = pelv; W[:, HEAD] = neck
    for sd, b in ((x < 0, ARML), (x >= 0, ARMR)):
        W[:, b] = arm * sd * (1 - elb); W[:, b + 1] = arm * sd * elb * (1 - hand); W[:, b + 2] = arm * sd * elb * hand
    return W
def fold(v, nrm, W, R):
    """inverse skinning: spread arms -> vertical arms"""
    a = W[:, [ARML, ELBL, HANDL]].sum(1), W[:, [ARMR, ELBR, HANDR]].sum(1); out, on = v.copy(), nrm.copy()
    for w, sg in ((a[0], -1), (a[1], 1)):
        ang = -sg * R['spread'] * w; p = V(sg * R['sh'][0], R['sh'][1], 0); q = v - p; c, s = np.cos(ang), np.sin(ang); m = w > 0
        nx, ny = q[:, 0] * c - q[:, 1] * s, q[:, 0] * s + q[:, 1] * c; out[m, 0] = (nx + p[0])[m]; out[m, 1] = (ny + p[1])[m]
        ax, ay = nrm[:, 0] * c - nrm[:, 1] * s, nrm[:, 0] * s + nrm[:, 1] * c; on[m, 0] = ax[m]; on[m, 1] = ay[m]
    return out, on

# ---------- surface ----------
def mesh(f, lo, hi, h):
    lo, hi = V(*lo), V(*hi); n = np.ceil((hi - lo) / h).astype(int) + 1
    g = np.stack(np.meshgrid(*[lo[i] + np.arange(n[i]) * h for i in range(3)], indexing='ij'), -1).reshape(-1, 3).astype(np.float32)
    d = np.concatenate([f(g[i:i + 400000]) for i in range(0, len(g), 400000)]).reshape(n)
    v, t, _, _ = marching_cubes(d, 0, spacing=(h, h, h)); return v.astype(np.float32) + lo, t

class Region:
    """one material of one part: its distance function, where to look, how fine, how many triangles"""
    def __init__(s, f, pal, lo, hi, h, tris, hide=None, paint=None): s.__dict__.update(f=f, pal=pal, lo=lo, hi=hi, h=h, tris=tris, hide=hide, paint=paint)

def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.device = 'CPU'
    w = bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = .35
def obj(name, v, t, tris=None, smooth=3):
    m = bpy.data.meshes.new(name); m.from_pydata(v.tolist(), [], t.tolist()); o = bpy.data.objects.new(name, m); bpy.context.scene.collection.objects.link(o)
    if tris:
        s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = smooth
        if len(t) > tris: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = tris / len(t)
        tr = o.modifiers.new('t', 'TRIANGULATE')
        me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = me
    o.data.shade_smooth(); return o

def bake(regions, context):
    clear(); obs = []
    for i, r in enumerate(regions):
        v, t = mesh(r.f, r.lo, r.hi, r.h)
        if r.hide is not None:  # drop what another layer covers
            inn = r.hide(v) < -.009; t = t[~inn[t].all(1)]; used = np.unique(t); mp = -np.ones(len(v), int); mp[used] = np.arange(len(used)); v, t = v[used], mp[t]
        obs.append(obj(f'r{i}', v, t, r.tris, getattr(r, 'smooth', 3)))
    for i, (v, t) in enumerate(context): obj(f'ctx{i}', v, t)
    out = []
    for o, r in zip(obs, regions):
        me = o.data; a = me.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = a
        mt = bpy.data.materials.new('m'); me.materials.append(mt)
        for q in bpy.context.scene.objects: q.select_set(False)
        o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
        n = len(me.vertices); v = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', v); nr = np.empty(n * 3, np.float32); me.vertices.foreach_get('normal', nr)
        c = np.empty(n * 4, np.float32); me.color_attributes['ao'].data.foreach_get('color', c); t = np.empty(len(me.polygons) * 3, np.int32); me.loops.foreach_get('vertex_index', t)
        v, nr, ao = v.reshape(-1, 3), nr.reshape(-1, 3), c.reshape(-1, 4)[:, 0]
        pal = np.full(n, r.pal, np.uint8)
        if r.paint is not None: pal = r.paint(v, pal)
        out.append((v, nr, ao, pal, t.reshape(-1, 3)))
    return out
def join(parts):
    o = 0; V_, N, A, P, T = [], [], [], [], []
    for v, n, a, p, t in parts: V_.append(v); N.append(n); A.append(a); P.append(p); T.append(t + o); o += len(v)
    return np.concatenate(V_), np.concatenate(N), np.concatenate(A), np.concatenate(P), np.concatenate(T)
def pack(name, parts, R, kind, lift=0):
    v, n, a, p, t = join(parts); W = weights(v, R, kind)
    if name.startswith('head'):  # an egg's normals, so the cel shadow falls on the face in one clean shape
        e = (v - V(0, 1.70, -.05)) / V(1, 1.15, 1); e /= np.linalg.norm(e, axis=1)[:, None]; k = (.8 * step(1.56, 1.62, v[:, 1]))[:, None]; n = n * (1 - k) + e * k; n /= np.linalg.norm(n, axis=1)[:, None]
    if name.startswith('hair'):
        e = (v - V(0, 1.74, -.02)); far = (.58 * (1 - step(.16, .3, np.linalg.norm(e, axis=1))))[:, None]; e /= np.linalg.norm(e, axis=1)[:, None]; n = n * (1 - far) + e * far; n /= np.linalg.norm(n, axis=1)[:, None]
    if kind in ('top', 'cat', 'arm'): v, n = fold(v, n, W, R)
    o = np.argsort(-W, 1)[:, :2]; w = np.take_along_axis(W, o, 1); wb = w[:, 1] / np.maximum(w.sum(1), 1e-6)
    q = np.clip(np.round(v * 8000), -32768, 32767).astype('<i2'); nn = np.clip(np.round(n * 127), -127, 127).astype('i1')
    sh = np.clip((.34 + .66 * np.clip(a, 0, 1) ** .85) * 255, 0, 255).astype('u1')
    b = q.tobytes() + nn.tobytes() + p.astype('u1').tobytes() + sh.tobytes() + o.astype('u1').tobytes() + np.round(wb * 255).astype('u1').tobytes()
    if len(b) % 2: b += b'\0'
    b += t.astype('<u2').tobytes(); print(f'{name:14s} {len(v):5d} v {len(t):5d} t {len(b)//1024:4d} KB', flush=True)
    return dict(v=len(v), t=len(t), d=base64.b64encode(b).decode())
