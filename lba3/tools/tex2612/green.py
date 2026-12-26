# TEX-2612 (row 548), what grows: one tile for the trees, the palms and the bushes, modelled and rendered in Blender
# (our own work, nothing from LBA1 or LBA2).
#   blender -b -P tools/tex2612/green.py -- <out dir> [part,part]
# Every part is real pieces (leaves folded at their rib, plates of bark, old leaf feet), seen straight from the front (Cycles).
# Its colours are factors on the plant's own: each part's mean is the same grey (0.56 as light), leaves a little warmer or
# cooler round it. The parts' places are src/game/green2612.js PART.
import bpy, sys, math, os
import numpy as np
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:]; OUT = A[0]; ONLY = A[1].split(',') if len(A) > 1 else None
N = 512
PART = dict(leaves=(0, 0, 256, 256), needles=(0, 256, 256, 256), bark=(256, 0, 112, 512), palm=(368, 0, 64, 512), frond=(432, 48, 80, 464))   # x, y from below, w, h; the rest is plain
R = np.random.default_rng(26)
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

class Mesh:
    def __init__(s): s.v, s.f, s.c = [], [], []
    def add(s, V, F, C):
        o = len(s.v); s.v += [tuple(p) for p in V]; s.f += [tuple(i + o for i in f) for f in F]; s.c += [tuple(c) for c in C]
    # a leaf from its foot to its tip: folded at the rib, its tip bent down; tone (r, g, b); L long, w wide, a the way it points (0: down)
    def leaf(s, x, y, z, a, L, w, tone, fold=0.35, rise=0.10, tipz=-0.05, shape=None, rib=1.28, S=9):
        V, F, C = [], [], []; dx, dy = math.sin(a), -math.cos(a); px, py = -dy, dx
        for i in range(S + 1):
            t = i / S; W = w * (shape(t) if shape else math.sin(math.pi * min(1, t ** 0.8 * 0.97 + 0.03)) ** 0.75)
            h = z + rise * math.sin(t * math.pi * .8) + tipz * t * t
            for q in (-1, -.13, 0, .13, 1):
                V.append((x + dx * L * t + px * W * q, y + dy * L * t + py * W * q, h + abs(q) * W * fold - (0.006 if abs(q) < .1 else 0)))
                k = (rib if abs(q) < .2 else 1.0) * (0.86 + 0.28 * t) * (1.06 if q > 0 else 0.95); C.append([c * k for c in tone])
            if i < S:
                for q in range(4): o = i * 5 + q; F.append((o, o + 1, o + 6, o + 5))
        s.add(V, F, C)
    def grid(s, X, Y, Z, T):
        ny, nx = Z.shape; F = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]
        s.add(np.stack([X, Y, Z], -1).reshape(-1, 3), F, np.repeat(T.reshape(-1, 1), 3, 1))

def shoot(M, W, H, name, sun=2.0, amb=0.7, tilt=(-0.25, 0.75, 0.9), gain=1.0, mean=0.56):
    x0, y0, w, h = PART[name]; bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = 96
    try:
        p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'OPTIX'; p.get_devices()
        for d in p.devices: d.use = True
        s.cycles.device = 'GPU'
    except Exception as e: print('cpu', e)
    wo = bpy.data.worlds.new('w'); s.world = wo; wo.use_nodes = True; b = wo.node_tree.nodes['Background']; b.inputs[0].default_value = (1, 1, 1, 1); b.inputs[1].default_value = amb
    me = bpy.data.meshes.new('t'); me.from_pydata(M.v, [], M.f); c = me.color_attributes.new('tone', 'FLOAT_COLOR', 'POINT')
    C = np.ones((len(M.v), 4), 'f'); C[:, :3] = np.array(M.c) * .5; c.data.foreach_set('color', C.ravel())
    m = bpy.data.materials.new('m'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = 1; b.inputs['Specular IOR Level'].default_value = 0
    at = m.node_tree.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'tone'; m.node_tree.links.new(at.outputs[0], b.inputs['Base Color']); me.materials.append(m); s.collection.objects.link(bpy.data.objects.new('t', me))
    L = bpy.data.lights.new('sun', 'SUN'); L.energy = sun; L.angle = 0.4; o = bpy.data.objects.new('sun', L); s.collection.objects.link(o); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector(tilt).to_track_quat('Z', 'Y')
    ca = bpy.data.cameras.new('c'); ca.type = 'ORTHO'; co = bpy.data.objects.new('c', ca); s.collection.objects.link(co); co.location = (W / 2, H / 2, 20); s.camera = co
    ca.sensor_fit = 'HORIZONTAL' if W >= H else 'VERTICAL'; ca.ortho_scale = max(W, H)
    q = 4; s.render.resolution_x, s.render.resolution_y = w * q, h * q; f = os.path.join(OUT, '_' + name + '.exr'); s.render.image_settings.file_format = 'OPEN_EXR'; s.render.filepath = f; bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(f); P = np.empty(w * h * q * q * 4, 'f'); im.pixels.foreach_get(P); os.remove(f)
    g = P.reshape(h, q, w, q, 4).mean((1, 3))[:, :, :3].astype('d'); g = (g / g.mean((0, 1))) ** gain
    for _ in range(8): g = g / g.mean((0, 1)) * mean; hi = g > 0.85; g[hi] = 0.85 + 0.15 * (1 - np.exp(-(g[hi] - 0.85) / 0.15))
    print('PART', name, 'spread', round(float(g[:, :, 1].std()), 3), [round(float(v), 2) for v in np.percentile(g[:, :, 1], [1, 10, 50, 90, 99])]); np.save(os.path.join(OUT, '_' + name + '.npy'), g)

WARM, MID, COOL = (1.16, 1.06, 0.74), (0.94, 0.96, 0.92), (0.66, 0.76, 0.78)
def ground(M, W, H, k): M.add([(-1, -1, -.3), (W + 1, -1, -.3), (W + 1, H + 1, -.3), (-1, H + 1, -.3)], [(0, 1, 2, 3)], [(k, k, k)] * 4)

def leaves():   # a tuft: broad leaves that hang fanwise from its middle, row over row like tiles on a roof, the upper ones over the lower
    W = 0.9; M = Mesh(); ground(M, W, W, .34); n = 7
    for j in range(8):
        y = -.42 + j * .125; z = j * .05
        for i in range(-1, n + 1):
            u = (i + .5 + .5 * (j % 2)) / n * 2 - 1; k = [WARM, MID, MID, COOL][R.integers(4)]; q = R.uniform(.92, 1.08)
            M.leaf(W / 2 + u * .45 + R.uniform(-.018, .018), W / 2 + y + .15 + R.uniform(-.02, .02), z + R.uniform(0, .025), u * .55 + R.uniform(-.24, .24), R.uniform(.225, .265), R.uniform(.066, .078), [c * q for c in k], fold=.45, rise=.07, rib=1.2)
    shoot(M, W, W, 'leaves', sun=2.4, amb=.5)

def needles():   # a bough's end: long narrow sprays that hang, row over row
    W = 0.9; M = Mesh(); ground(M, W, W, .3); sh = lambda t: (1 - t) ** .8 * min(1, t * 8 + .3)
    for j in range(7):
        y, z = -.42 + j * .15, j * .045
        for i in range(14):
            u = (i + .5 * (j % 2)) / 13 * 2 - 1; k = [WARM, MID, COOL][R.integers(3)]; q = R.uniform(.88, 1.1)
            M.leaf(W / 2 + u * .5, W / 2 + y + .16 + R.uniform(-.03, .03), z + R.uniform(0, .02), u * .3 + R.uniform(-.2, .2), R.uniform(.22, .30), .036, [(c * .7 + .3) * q for c in k], fold=.7, rib=1.0, shape=sh)
    shoot(M, W, W, 'needles', sun=2.4, amb=.5)

def field(W, H, n): x, y = np.linspace(0, W, round(n * W) + 1), np.linspace(0, H, round(n * H) + 1); return np.meshgrid(x, y)
def rep(T, X, Y, Z, H, name, W, **k):   # closed upwards: the same again above and below, so its shade closes too
    M = Mesh(); m = X.shape[0]; e = m // 6
    ys = np.concatenate([np.arange(m - 1 - e, m - 1), np.arange(m), np.arange(1, e + 1)]); off = np.concatenate([np.full(e, -H), np.zeros(m), np.full(e, H)])
    M.grid(X[ys], Y[ys] + off[:, None], Z[ys], T[ys]); shoot(M, W, H, name, **k)

def bark():   # a tree's: long plates, broken across here and there, deep dark between
    W, H = .62, 2.8; X, Y = field(W, H, 200); n = 5
    q = X + .012 * np.sin(2 * math.pi * (Y / H * 3) + 1) + .007 * np.sin(2 * math.pi * (Y / H * 8) + X * 7); s = q / W * n; k = np.floor(s).astype(int); e = np.minimum(s % 1, 1 - s % 1) * W / n
    ph = R.uniform(0, 1, 40)[k % 40]; r = Y / H * 6 + ph; b = np.floor(r).astype(int); d = np.minimum(r % 1, 1 - r % 1) * H / 6 + .02 * np.sin(q * 60 + ph * 9); key = (k * 7 + (b % 6) * 13) % 97
    Z = .045 * smooth(.0, .035, e) * smooth(-.005, .03, d) + R.uniform(-.012, .012, 97)[key] + .004 * np.sin(q * 190 + 3 * np.sin(Y / H * 2 * math.pi * 5))
    T = .5 + .5 * smooth(.0, .025, np.minimum(e, d + .012)); T = T * R.uniform(.82, 1.16, 97)[key]
    rep(T, X, Y, Z, H, 'bark', W, sun=2.2, amb=.5, tilt=(-.5, .5, .9))

def palm():   # a palm's: the cut feet of old leaves in a slanting ring, ring over ring: a broad wedge with a flat, chipped top, its cut face pale
    W, H = .42, 2.8; X, Y = field(W, H, 260); n = 14; h = H / n; Z = np.full_like(X, -1.); T = np.full_like(X, .45); w = W / 2; t = R.uniform(.84, 1.14, (n, 9)); c = R.uniform(-.05, .05, (n, 9)); l = R.uniform(-.16, .16, (n, 9))
    for j in range(-1, n + 1):
        for i in range(-1, 4):
            x = (X - (i + .5 * (j % 2)) * w) / (w * .5); y = (Y - j * h) / h; a = np.abs(x); half = .98 - .34 * np.clip(y, 0, 1.2); top = 1.02 + c[j % n, i + 1] + l[j % n, i + 1] * x + .03 * np.sin(x * 17 + j * 5)
            z = .01 + .055 * y - .022 * (a / half) ** 2; J = (a < half) & (y > -.1) & (y < top) & (z > Z); cut = smooth(top - .15, top - .11, y)
            Z = np.where(J, z - .012 * cut, Z); T = np.where(J, t[j % n, i + 1] * np.where(cut > .5, 1.3, .72 + .22 * np.clip(y, 0, 1) + .05 * np.sin(x * 23)), T)
    rep(T, X, Y, np.maximum(Z, -.02), H, 'palm', W, sun=2.2, amb=.5, tilt=(-.35, .8, .8))

def frond():   # half a palm's leaf: the light rib on the left, broad leaflets that slant to the tip (above), each folded, dark between
    W, H = .42, 2.1; M = Mesh(); ground(M, W, H, .16); n = 15; sh = lambda t: min(1, t * 9 + .55) * (1 - t ** 4) ** .8
    for i in range(-4, n + 2):
        k = [WARM, MID, MID, COOL][R.integers(4)]; q = R.uniform(.9, 1.1)
        M.leaf(-.01, (i + .5) * H / n, .02 + .004 * (i % 2), math.pi - math.radians(50), .70, .062, [c * q for c in k], fold=.75, rise=.02, tipz=-.02, rib=1.35, shape=sh)
    M.add([(-.05, -.1, .16), (.034, -.1, .14), (.046, -.1, .03), (-.05, H + .1, .16), (.026, H + .1, .14), (.036, H + .1, .03)], [(0, 1, 4, 3), (1, 2, 5, 4)], [(1.7, 1.55, .9)] * 6)
    shoot(M, W, H, 'frond', sun=2.6, amb=.45, tilt=(-.55, .5, .8))

os.makedirs(OUT, exist_ok=True)
for k, f in dict(leaves=leaves, needles=needles, bark=bark, palm=palm, frond=frond).items():
    if not ONLY or k in ONLY: f()
T = np.full((N, N, 3), .56)
for k, (x, y, w, h) in PART.items():
    f = os.path.join(OUT, '_' + k + '.npy')
    if os.path.exists(f): T[y:y + h, x:x + w] = np.load(f)
g = np.clip(T, 0, 1); e = np.where(g <= 0.0031308, g * 12.92, 1.055 * np.power(g, 1 / 2.4) - 0.055)
o = bpy.data.images.new('green', N, N); Q = np.ones((N, N, 4), 'f'); Q[:, :, :3] = e; o.colorspace_settings.name = 'Non-Color'; o.pixels.foreach_set(Q.ravel())
for ext, fmt in (('png', 'PNG'), ('webp', 'WEBP')): o.file_format = fmt; o.filepath_raw = os.path.join(OUT, 'green.' + ext); o.save(quality=84)
print('TILE green', os.path.getsize(os.path.join(OUT, 'green.webp')))
