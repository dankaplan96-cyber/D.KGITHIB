# TEX-2612 (row 548): the Temple of Bu's own stone, modelled and rendered in Blender (our own work, nothing from LBA1 or LBA2).
#   node tools/blender-bridge/bridge.mjs run tools/blender-bridge/jobs/bu-tiles.json        (tiles: BU_ONLY=block,flags)
# Each tile is a real relief, a height field with its own colours, seen straight from the front by Cycles: a sun from the
# upper left, a white sky, so the joints, the worn edges and the chisel's cuts carry their own shade. It closes on itself
# on all four sides (every shape is made on a torus). Grey, its mean light 0.56 (src/engine/tex2612.js): the game's
# colours come from the piece it lies on (src/game/butex2612.js); the frieze alone is in colour.
import math
import os
import random
import sys

import bpy
import numpy as np

A = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.environ.get('BU_OUT', 'C:/Users/danka/dev/setup/bu2612/tiles')
ONLY = os.environ['BU_ONLY'].split(',') if os.environ.get('BU_ONLY') else None
for a in A:
    if a.startswith('out='):
        OUT = a[4:]
    if a.startswith('only='):
        ONLY = a[5:].split(',')


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


class Field:
    """A W x H metre tile sampled res to the metre: z the height, c the grey (or the colour), every shape wrapped."""

    def __init__(self, W, H, res, seed):
        self.W, self.H, self.res = W, H, res
        self.nx, self.ny = round(W * res), round(H * res)
        self.x, self.y = np.meshgrid((np.arange(self.nx) + 0.5) / res, (np.arange(self.ny) + 0.5) / res)
        self.z = np.zeros((self.ny, self.nx))
        self.c = np.ones((self.ny, self.nx, 3))
        self.R = random.Random(seed)

    def d(self, x0, y0):   # (the nearest way round the torus)
        dx = (self.x - x0 + self.W / 2) % self.W - self.W / 2
        dy = (self.y - y0 + self.H / 2) % self.H - self.H / 2
        return dx, dy

    def noise(self, cells, seed):   # (value noise that closes: a lattice of random values, smoothly read)
        r = np.random.RandomState(seed)
        cy = max(1, round(cells * self.H / self.W))
        g = r.rand(cy, cells)
        u, v = self.x / self.W * cells, self.y / self.H * cy
        i, j = np.floor(u).astype(int), np.floor(v).astype(int)
        f, h = u - i, v - j
        f, h = f * f * (3 - 2 * f), h * h * (3 - 2 * h)

        def G(a, b):
            return g[(j + b) % cy, (i + a) % cells]
        return (G(0, 0) * (1 - f) + G(1, 0) * f) * (1 - h) + (G(0, 1) * (1 - f) + G(1, 1) * f) * h


def stone(F, x0, y0, w, h, *, gap=(0.003, 0.014), arris=0.035, depth=0.05, facets=4, slope=0.028, chips=2, tone=0.0, dish=0.0, seed=0, fill=None, edge=0.0, rim=None):
    """One cut stone, its foot at (x0, y0): its face a few broad flats, a worn arris, a corner or two knocked off. Each side
    has its own joint, from nearly closed to `gap` wide. fill: what lies in the joint (its shade; sand outside: pale, nearly
    flush); None: a dark tone of the stone. edge: how much paler the worn arris is."""
    R = random.Random(seed)
    dx, dy = F.d(x0 + w / 2, y0 + h / 2)
    wob = (F.noise(16, 5) - 0.5) * 0.012 + (F.noise(40, 6) - 0.5) * 0.007
    g = [gap[0] + (gap[1] - gap[0]) * R.random() ** 1.3 for _ in range(4)]
    ex = w / 2 - np.abs(dx) + wob - np.where(dx < 0, g[0], g[1])
    ey = h / 2 - np.abs(dy) + wob - np.where(dy < 0, g[2], g[3])
    rc = 0.05   # (the corners rounded a little: the distance to the edge there)
    qx, qy = rc - ex, rc - ey
    e = np.where((qx > 0) & (qy > 0), rc - np.hypot(qx, qy), np.minimum(ex, ey))
    inside = np.minimum(w / 2 - np.abs(dx), h / 2 - np.abs(dy)) > 0
    face = np.zeros_like(F.z)
    for k in range(facets):   # (the flats: the lowest of a few tilted planes, each turned another way)
        a = 2 * math.pi * (k + R.random() * 0.7) / facets
        s = slope * (0.6 + R.random() * 0.8)
        ox, oy = (R.random() - 0.5) * w * 0.3, (R.random() - 0.5) * h * 0.3
        p = -s * ((dx - ox) * math.cos(a) + (dy - oy) * math.sin(a)) + 0.006
        face = p if k == 0 else np.minimum(face, p)
    if dish:   # (walked on: hollowed in the middle, smooth)
        face = face * 0.35 - dish * np.exp(-((dx / (w * 0.42)) ** 2 + (dy / (h * 0.42)) ** 2))
    z = face - depth * 0.5 * (1 - smooth(0, arris, e)) ** 1.6
    ch = np.zeros_like(F.z)
    for k in range(chips):
        sx, sy = R.choice((-1, 1)), R.choice((-1, 1))
        if R.random() < 0.45:   # (along an edge)
            cx, cy = (R.random() - 0.5) * w * 0.7, sy * h / 2
        else:
            cx, cy = sx * w / 2, sy * h / 2
        r = 0.06 + R.random() * 0.10
        a, b = R.random() * 0.8 + 0.6, R.random() * 0.8 + 0.6
        c = (np.abs(dx - cx) * a + np.abs(dy - cy) * b - r) * 0.55
        ch = np.maximum(ch, smooth(0.0, 0.02, z - c))
        z = np.minimum(z, c)
    J = e < 0
    z = np.maximum(z, -depth * 0.8)
    z = np.where(J, -depth * (0.35 if fill else 0.8), z)
    # the colour: the stone, its broken corners paler, the arris worn paler, the joint
    c = (1 + tone) * (1 + 0.10 * ch) * (1 + edge * (smooth(0, 0.012, e) - smooth(0.02, 0.055, e)))
    c = c * (1 - (rim if rim is not None else 0.10 if fill else 0.16) * (1 - smooth(0, 0.05, e)))   # (rim: the shade along the joint)
    c = np.where(J, fill or 0.46, c)
    F.z = np.where(inside, z, F.z)
    F.c = np.where(inside[..., None], c[..., None], F.c)
    return dx, dy, e, inside


def strokes(F, cx, cy, ang, n, L, gap, w=0.024, dep=0.011, seed=0, mask=None):
    """The chisel's cuts: n short grooves side by side, each a straight V, deeper at one end."""
    R = random.Random(seed)
    ca, sa = math.cos(ang), math.sin(ang)
    dx, dy = F.d(cx, cy)
    u, v = dx * ca + dy * sa, -dx * sa + dy * ca
    for k in range(n):
        o = (k - (n - 1) / 2) * gap + (R.random() - 0.5) * gap * 0.25
        l = L * (0.75 + R.random() * 0.4) / 2
        s = (R.random() - 0.5) * 0.05
        t = np.clip(1 - np.abs(v - o) / w, 0, 1) * smooth(0, 0.35, 1 - np.abs(u - s) / l)
        cut = t * dep * (0.7 + 0.3 * np.clip((u - s) / l, -1, 1))
        k_ = mask if mask is not None else 1
        F.z -= cut * k_
        F.c *= (1 - 0.16 * t * k_)[..., None]


def dressed(F, size, depth, ang, stretch, seed, tone=0.10):
    """A face cut with an adze: shallow hollows side by side, sharp low ridges between them (height, shade), on the torus."""
    r = np.random.RandomState(seed)
    nx, ny = round(F.W / size), round(F.H / size)
    best, tint = np.full(F.z.shape, 1e9), np.zeros(F.z.shape)
    ca, sa = math.cos(ang), math.sin(ang)
    for j in range(ny):
        for i in range(nx):
            dx, dy = F.d((i + 0.5 * (j % 2) + 0.5 + (r.rand() - 0.5) * 0.7) * F.W / nx, (j + 0.5 + (r.rand() - 0.5) * 0.7) * F.H / ny)
            u, v = (dx * ca + dy * sa) / stretch, -dx * sa + dy * ca
            q = (u * u + v * v) / size ** 2 * (0.8 + r.rand() * 0.4) + (r.rand() - 0.5) * 0.25
            t = (r.rand() - 0.5) * 2 * tone
            tint = np.where(q < best, t, tint)
            best = np.minimum(best, q)
    return np.clip(best, -0.2, 1.2) * depth, tint


def finish(F, name, px, py, *, sun=2.4, tilt=(-0.42, 0.72, 1.0), sky=0.8, light=0.56, contrast=1.0, q=92):
    """The field as a mesh a little wider than the tile, Cycles from straight above it, the tile kept; its mean light set."""
    from mathutils import Vector
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples = 96
    s.cycles.use_denoising = False
    s.cycles.max_bounces = 3
    try:
        p = bpy.context.preferences.addons['cycles'].preferences
        p.compute_device_type = 'OPTIX'
        p.get_devices()
        for d in p.devices:
            d.use = d.type != 'CPU'
        s.cycles.device = 'GPU'
        print('BU device', [d.name for d in p.devices if d.use])
    except Exception as e:
        print('BU device cpu', e)
    s.view_settings.view_transform = 'Standard'
    s.view_settings.look = 'None'
    w = bpy.data.worlds.new('w')
    s.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    bg.inputs[0].default_value, bg.inputs[1].default_value = (1, 1, 1, 1), sky
    m = round(0.4 * F.res)   # (the border: what stands beyond the tile still throws its shade in)
    ix, iy = np.arange(-m, F.nx + m), np.arange(-m, F.ny + m)
    Z = F.z[np.ix_(iy % F.ny, ix % F.nx)]
    C = F.c[np.ix_(iy % F.ny, ix % F.nx)]
    X, Y = np.meshgrid((ix + 0.5) / F.res, (iy + 0.5) / F.res)
    ny, nx = Z.shape
    me = bpy.data.meshes.new(name)
    me.vertices.add(nx * ny)
    me.vertices.foreach_set('co', np.stack([X, Y, Z], -1).astype(np.float32).ravel())
    a = (np.arange(ny - 1)[:, None] * nx + np.arange(nx - 1)[None]).ravel()
    faces = np.stack([a, a + 1, a + nx + 1, a + nx], -1).astype(np.int32)
    me.loops.add(faces.size)
    me.loops.foreach_set('vertex_index', faces.ravel())
    me.polygons.add(len(faces))
    me.polygons.foreach_set('loop_start', np.arange(0, faces.size, 4, dtype=np.int32))
    me.update(calc_edges=True)
    at = me.color_attributes.new('col', 'FLOAT_COLOR', 'POINT')
    lin = np.clip(C, 0, 1.6) * 0.5
    at.data.foreach_set('color', np.concatenate([lin, np.ones((ny, nx, 1))], -1).astype(np.float32).ravel())
    mt = bpy.data.materials.new('m')
    mt.use_nodes = True
    b = mt.node_tree.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = 1.0
    b.inputs['Specular IOR Level'].default_value = 0.0
    n = mt.node_tree.nodes.new('ShaderNodeVertexColor')
    n.layer_name = 'col'
    mt.node_tree.links.new(n.outputs['Color'], b.inputs['Base Color'])
    me.materials.append(mt)
    s.collection.objects.link(bpy.data.objects.new(name, me))
    L = bpy.data.lights.new('sun', 'SUN')
    L.energy, L.angle = sun, 0.12
    o = bpy.data.objects.new('sun', L)
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = Vector(tilt).to_track_quat('Z', 'Y')
    s.collection.objects.link(o)
    cd = bpy.data.cameras.new('c')
    cd.type, cd.sensor_fit, cd.ortho_scale = 'ORTHO', 'HORIZONTAL', F.W
    co = bpy.data.objects.new('c', cd)
    co.location = (F.W / 2, F.H / 2, 10)
    s.collection.objects.link(co)
    s.camera = co
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = px, py, 100
    ar = (F.W / F.H) / (px / py)
    s.render.pixel_aspect_x, s.render.pixel_aspect_y = max(1, ar), max(1, 1 / ar)
    raw = os.path.join(OUT, name + '-raw.exr')
    s.render.image_settings.file_format, s.render.image_settings.color_mode = 'OPEN_EXR', 'RGB'
    s.render.filepath = raw
    bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(raw)
    P = np.empty(px * py * 4, np.float32)
    im.pixels.foreach_get(P)
    P = P.reshape(py, px, 4)[..., :3].astype(np.float64)
    if light is not None:   # (linear light: its mean set, the contrast round it)
        g = P.mean()
        P = np.clip(P / g, 0, None) ** contrast
        for _ in range(6):
            P = np.clip(P * light / P.mean(), 0, 1)
    S = np.where(P <= 0.0031308, P * 12.92, 1.055 * np.clip(P, 0, None) ** (1 / 2.4) - 0.055)
    print('BU %s %dx%d light %.3f; sRGB min %.2f p5 %.2f median %.2f p95 %.2f' % (name, px, py, P.mean(), S.min(), np.percentile(S, 5), np.median(S), np.percentile(S, 95)))
    o2 = bpy.data.images.new(name, px, py, alpha=False)
    o2.colorspace_settings.name = 'Non-Color'
    o2.pixels.foreach_set(np.concatenate([S, np.ones((py, px, 1))], -1).astype(np.float32).ravel())
    for ext, ff in (('webp', 'WEBP'), ('png', 'PNG')):
        o2.file_format = ff
        o2.filepath_raw = os.path.join(OUT, name + '.' + ext)
        o2.save(quality=q)
    os.remove(raw)
    print('BU saved', name, os.path.getsize(os.path.join(OUT, name + '.webp')))


def dress(F, hz, ht, x0, y0, w, h, e, inside, n, k, cuts=None):
    """The hewn face: shallow hollows to the depth k, gone at the edge; on some stones the point's long cuts."""
    m = k * inside * smooth(0.04, 0.12, e)
    F.z += hz * m
    F.c *= (1 + ht * m)[..., None]
    R = random.Random(500 + n)
    if cuts if cuts is not None else n % 3 == 1:
        strokes(F, x0 + w * (0.25 + R.random() * 0.5), y0 + h * 0.5, -0.85 + (R.random() - 0.5) * 0.4, 4, 0.42, 0.13, w=0.034, dep=0.018, seed=n * 9, mask=inside * smooth(0.07, 0.12, e))


def stains(F, lo, seed, a=5, b=12):
    F.c *= (1 - lo + 2 * lo * (F.noise(a, seed) * 0.6 + F.noise(b, seed + 1) * 0.4))[..., None]


def block():
    """The halls' dressed wall: blocks 2 x 1, four courses, every other course moved by half a block. Eight stones, each its
    own tone, worn edges, corners knocked off, the face hewn in shallow hollows."""
    F = Field(4.0, 4.0, 200, 11)
    tones = [0.02, -0.15, 0.12, -0.04, -0.11, 0.10, -0.02, 0.15]
    hz, ht = dressed(F, 0.27, 0.020, -0.75, 1.7, 41)
    for j in range(4):
        for i in range(2):
            n = j * 2 + i
            x0, y0 = i * 2.0 + (j % 2) * 1.0, j * 1.0
            dx, dy, e, inside = stone(F, x0, y0, 2.0, 1.0, tone=tones[n], chips=4, seed=140 + n, facets=3 + n % 3, slope=0.045, edge=0.08)
            dress(F, hz, ht, x0, y0, 2.0, 1.0, e, inside, n, (1.0, 0.55, 0.85, 0.35)[(n * 3 + j) % 4])
    stains(F, 0.14, 21)
    F.c *= (0.93 + 0.10 * smooth(0.0, 0.5, F.y % 1.0))[..., None]   # (each course's foot a little darker)
    finish(F, 'bu-block', 512, 512, sun=2.8, sky=0.65, contrast=1.1)


def flags():
    """The halls' floor, four squares of two cells by two, any of which can lie beside any other (butex2612.js picks one for
    each place): a whole slab, a second with an old crack at a corner, two halves, a half and two quarters. Hollowed and
    rubbed smooth in the middle by feet, the old hewn face left at the edges."""
    F = Field(4.0, 4.0, 200, 12)
    hz, ht = dressed(F, 0.2, 0.010, 0.6, 1.4, 42, tone=0.06)
    slabs = [(0, 0, 2, 2, 0.02), (2, 2, 2, 2, 0.04), (2, 0, 1, 2, -0.07), (3, 0, 1, 2, 0.05), (0, 2, 2, 1, -0.05), (0, 3, 1, 1, 0.07), (1, 3, 1, 1, -0.09)]
    for n, (x, y, w, h, t) in enumerate(slabs):
        dx, dy, e, inside = stone(F, x, y, w, h, gap=(0.002, 0.012), arris=0.03, depth=0.04, tone=t, chips=2, seed=300 + n, facets=4, slope=0.010, dish=0.012 * min(w, h), edge=0.05)
        pol = smooth(0.03, 0.36 * min(w, h), e)   # polished in the middle: paler and smooth
        k = inside * (1 - pol) * smooth(0.02, 0.07, e)
        F.z += hz * k
        F.c = np.where((inside & (e > 0))[..., None], F.c * (0.86 + 0.18 * pol + ht * k)[..., None], F.c)
    P = [(2.0, 2.62), (2.38, 2.55), (2.6, 2.28), (2.66, 2.0)]   # (the cracked corner)
    for (xa, ya), (xb, yb) in zip(P, P[1:]):
        L = math.hypot(xb - xa, yb - ya)
        u = np.clip(((F.x - xa) * (xb - xa) + (F.y - ya) * (yb - ya)) / L ** 2, 0, 1)
        c = np.clip(1 - np.hypot(F.x - xa - u * (xb - xa), F.y - ya - u * (yb - ya)) / 0.016, 0, 1)
        F.z -= 0.012 * c
        F.c *= (1 - 0.30 * c)[..., None]
    stains(F, 0.08, 31, 5, 11)
    finish(F, 'bu-flags', 512, 512, sun=2.2, sky=0.7, contrast=1.05)


# ---- the front, stone by stone (each face of the kit takes one whole stone): 256 px tiles, so that they are layers of the
# array the plain pieces are drawn from already, no draw more. Sand in the joints.
SAND = 0.80   # (the front's joints must be seen from the play camera: sand in shadow, under the stones' tone)


def front(name, seed, tones):
    """Two blocks, one on the other, each as wide as the tile."""
    def f():
        F = Field(2.0, 2.0, 260, seed)
        hz, ht = dressed(F, 0.25, 0.018, -0.75, 1.7, seed + 40)
        for j in range(2):
            dx, dy, e, inside = stone(F, 0, j, 2.0, 1.0, tone=tones[j], chips=4, seed=seed * 10 + j, facets=3 + j, slope=0.045, fill=SAND, edge=0.09, gap=(0.007, 0.022), rim=0.24)
            dress(F, hz, ht, 0, j, 2.0, 1.0, e, inside, seed + j, (0.9, 0.5)[j], cuts=seed == 15 and j == 1)   # (one stone in four with the point's cuts)
        stains(F, 0.12, seed + 60, 3, 7)
        finish(F, name, 256, 256, sun=2.8, sky=0.65, contrast=1.05)
    return f


def slab(name, seed, crack):
    def f():
        F = Field(2.0, 2.0, 260, seed)
        hz, ht = dressed(F, 0.2, 0.010, 0.6, 1.4, seed + 40, tone=0.06)
        dx, dy, e, inside = stone(F, 0, 0, 2.0, 2.0, gap=(0.006, 0.020), rim=0.20, arris=0.03, depth=0.04, chips=3, seed=seed * 10, facets=4, slope=0.010, dish=0.02, fill=SAND, edge=0.05)
        pol = smooth(0.03, 0.7, e)
        k = inside * (1 - pol) * smooth(0.02, 0.07, e)
        F.z += hz * k
        F.c = np.where((inside & (e > 0))[..., None], F.c * (0.88 + 0.15 * pol + ht * k)[..., None], F.c)
        if crack:
            P = [(0.0, 0.62), (0.40, 0.55), (0.62, 0.30), (0.68, 0.0)]
            for (xa, ya), (xb, yb) in zip(P, P[1:]):
                L = math.hypot(xb - xa, yb - ya)
                u = np.clip(((F.x - xa) * (xb - xa) + (F.y - ya) * (yb - ya)) / L ** 2, 0, 1)
                c = np.clip(1 - np.hypot(F.x - xa - u * (xb - xa), F.y - ya - u * (yb - ya)) / 0.016, 0, 1)
                F.z -= 0.012 * c
                F.c *= (1 - 0.28 * c)[..., None]
        stains(F, 0.08, seed + 60, 3, 7)
        finish(F, name, 256, 256, sun=2.2, sky=0.7)
    return f


def pale():
    """The smooth dressed stone of copings, rails, posts, columns and carved pieces: two of them, one on the other: a rubbed
    face, a paler worn edge, a few chips, hardly a joint."""
    F = Field(2.0, 2.0, 260, 17)
    hz, ht = dressed(F, 0.4, 0.010, 0.3, 1.8, 57, tone=0.045)
    for j in range(2):
        dx, dy, e, inside = stone(F, 0, j, 2.0, 1.0, gap=(0.002, 0.006), arris=0.05, depth=0.05, tone=(0.03, -0.03)[j], chips=5 + j, seed=170 + j, facets=3, slope=0.02, edge=0.12)
        m = inside * smooth(0.05, 0.12, e)
        F.z += hz * m
        F.c *= (1 + ht * m)[..., None]
    F.c *= (0.94 + 0.09 * smooth(0.0, 0.75, F.y % 1.0))[..., None]
    stains(F, 0.09, 77, 3, 6)
    finish(F, 'bu-pale', 256, 256, sun=2.6, sky=0.7)


def frieze():
    """The halls' carved band, 3.6 x 0.9 m to the repeat, in colour (our own drawing): four round arches on short columns cut
    into pale stone, their backs painted the band's old red and worn through to the stone; in them by turns a sun, the
    temple's own as on its front, and a jar with two leaves."""
    F = Field(4.0, 1.0, 256, 51)
    hz, ht = dressed(F, 0.22, 0.012, -0.5, 1.6, 91, tone=0.05)
    pale, red, gold = np.array([0.40, 0.31, 0.205]), np.array([0.27, 0.060, 0.065]), np.array([0.55, 0.31, 0.10])
    F.z += hz
    F.c[:] = pale * (1 + ht)[..., None]
    paint = np.zeros(F.z.shape)
    y = F.y
    band = lambda y0, y1, d: d * smooth(y0 - 0.012, y0 + 0.012, y) * (1 - smooth(y1 - 0.012, y1 + 0.012, y))
    F.z += band(0.02, 0.10, 0.035) + band(0.90, 0.98, 0.04)
    for i in range(4):
        cx = i + 0.5
        dx = (F.x - cx + 2) % 4 - 2
        # the arch: a niche with a round head; its ring stands a little proud
        d = np.where(y > 0.50, np.hypot(dx, y - 0.50), np.abs(dx))
        inn = (d < 0.33) & (y > 0.14)
        ring = smooth(0.32, 0.335, d) * (1 - smooth(0.385, 0.40, d)) * (y > 0.46)
        F.z += 0.028 * ring
        F.z = np.where(inn, -0.075 + hz * 0.5, F.z)
        paint = np.where(inn, 1.0, paint)
        # the columns between the arches: a shaft, a foot, a capital
        sx = (F.x - i + 2) % 4 - 2
        shaft = (np.abs(sx) < 0.075) & (y > 0.14) & (y < 0.46)
        F.z = np.where(shaft, 0.02 + 0.045 * np.sqrt(np.clip(1 - (sx / 0.08) ** 2, 0, 1)), F.z)
        for y0, y1, w_ in ((0.12, 0.17, 0.115), (0.42, 0.475, 0.125)):
            F.z = np.where((np.abs(sx) < w_) & (y > y0) & (y < y1), 0.06, F.z)
        if i % 2 == 0:   # the sun: a disc in a ring, twelve straight rays
            r, a = np.hypot(dx, y - 0.50), np.arctan2(y - 0.50, dx)
            t = np.abs(((a / (2 * math.pi) * 12) % 1) - 0.5) * 2
            ray = (r > 0.125) & (r < 0.245) & (t > 0.35 + (r - 0.125) * 4.5)
            F.z = np.where(ray, -0.035, F.z)
            F.z = np.where(r < 0.115, -0.045 + 0.05 * np.sqrt(np.clip(1 - (r / 0.12) ** 2, 0, 1)), F.z)
            g = ray | (r < 0.115)
        else:   # a jar, a leaf either side
            prof = np.interp(y, [0.14, 0.17, 0.30, 0.42, 0.47, 0.52, 0.56], [0.06, 0.075, 0.13, 0.10, 0.045, 0.045, 0.075])
            jar = (np.abs(dx) < prof) & (y > 0.14) & (y < 0.56)
            F.z = np.where(jar, -0.055 + 0.055 * np.sqrt(np.clip(1 - (dx / np.maximum(prof, 1e-3)) ** 2, 0, 1)), F.z)
            g = jar
            for sg in (-1, 1):
                ux, uy = sg * dx - 0.10, y - 0.63
                p, q = ux * 0.75 + uy * 0.66, -ux * 0.66 + uy * 0.75
                leaf = (p / 0.13) ** 2 + (q / 0.055) ** 2
                F.z = np.where(leaf < 1, -0.06 + 0.035 * (1 - np.abs(q) / 0.055), F.z)
                g = g | (leaf < 1)
        paint = np.where(g, 2.0, paint)
    # the paint, worn off in patches with straight edges (the same flats as the hewing), most at the foot and on what stands out
    r = np.random.RandomState(5)
    wear, _ = dressed(F, 0.14, 1.0, 0.4, 1.3, 95)
    patch = dressed(F, 0.17, 0.0, 0.8, 1.4, 96, tone=0.5)[1] + (F.noise(9, 97) - 0.5) * 0.9 - 0.25 * smooth(0.55, 0.14, y)
    on = patch > -0.52
    F.c = np.where(((paint == 1) & on)[..., None], red * (1 + 2.0 * ht)[..., None], F.c)
    F.c = np.where(((paint == 2) & (patch > -0.40))[..., None], gold * (1 + 1.5 * ht)[..., None], F.c)
    F.c *= (0.90 + 0.20 * F.noise(8, 98))[..., None]
    for k in range(5):   # chips off the mouldings
        cx, cy = r.rand() * 4, (0.02, 0.10, 0.90, 0.98)[k % 4]
        dx, dy = F.d(cx, cy)
        F.z = np.minimum(F.z, (np.abs(dx) * 0.8 + np.abs(dy) - 0.05 - r.rand() * 0.03) * 0.8)
    F.c /= 0.5
    finish(F, 'bu-frieze', 512, 512, sun=2.8, sky=0.6, light=None, q=90)


T = dict(frieze=frieze, block=block, flags=flags, walla=front('bu-wall-a', 13, (0.05, -0.09)), wallb=front('bu-wall-b', 15, (-0.05, 0.10)), slaba=slab('bu-slab-a', 21, False), slabb=slab('bu-slab-b', 23, True), pale=pale)
for k, f in T.items():
    if not ONLY or k in ONLY:
        f()
