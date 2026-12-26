# TEX-2612 (row 548): the material tiles, modelled and rendered in Blender (our own work, nothing from LBA1 or LBA2).
#   blender -b -P tools/tex2612/tiles.py -- <out dir> [tile,tile]
# Every tile is a real relief of a few large cut or broken faces, seen straight from the front, lit from above and a little
# from the left, with the dark of its own hollows (Cycles). It closes on itself on every side. Grey: the colours come from
# the piece it lies on (src/engine/tex2612.js), so the game's own colours stay.
import bpy, sys, math, os
import numpy as np
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:]; OUT = A[0]; ONLY = A[1].split(',') if len(A) > 1 else None
TAU = 2 * math.pi

def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
class Tile:   # W x H metres that repeat, n points across; X, Y the places (a margin all round, so that the shade closes too)
    def __init__(s, W, H, n, seed):
        s.W, s.H, s.R = W, H, np.random.default_rng(seed); s.nx, s.ny = n, max(8, round(n * H / W)); m = 0.2
        s.mx, s.my = int(s.nx * m), int(s.ny * m); x = (np.arange(-s.mx, s.nx + s.mx + 1)) * W / s.nx; y = (np.arange(-s.my, s.ny + s.my + 1)) * H / s.ny; s.X, s.Y = np.meshgrid(x, y)
    def wave(s, X, Y, lo, hi, n=14, ax=1.0, ay=1.0):   # soft noise that closes on itself, lo..hi waves a metre
        o = np.zeros_like(X)
        for _ in range(n):
            f = s.R.uniform(lo, hi); a = s.R.uniform(0, TAU); kx, ky = round(math.cos(a) * f * s.W * ax), round(math.sin(a) * f * s.H * ay)
            o = o + np.sin(TAU * (kx * X / s.W + ky * Y / s.H) + s.R.uniform(0, TAU))
        return o / math.sqrt(n)
    def cells(s, X, Y, sx, sy, jit=0.85):   # broken faces about sx x sy: each place's face, how far to its border, the place from its middle
        nx, ny = max(2, round(s.W / sx)), max(2, round(s.H / sy)); cx, cy = [], []
        for j in range(ny):
            o = s.R.uniform(0, 1)
            for i in range(nx): cx.append((i + 0.5 + o + s.R.uniform(-.5, .5) * jit) * s.W / nx); cy.append((j + 0.5 + s.R.uniform(-.5, .5) * jit) * s.H / ny)
        d1 = np.full(X.shape, 1e9); d2 = d1.copy(); idx = np.zeros(X.shape, int); DX = np.zeros(X.shape); DY = np.zeros(X.shape)
        for k in range(len(cx)):
            dx = (X - cx[k] + s.W / 2) % s.W - s.W / 2; dy = (Y - cy[k] + s.H / 2) % s.H - s.H / 2; d = np.hypot(dx / sx, dy / sy); n = d < d1
            d2 = np.where(n, d1, np.minimum(d2, d)); d1 = np.where(n, d, d1); idx[n] = k; DX = np.where(n, dx, DX); DY = np.where(n, dy, DY)
        return idx, (d2 - d1), DX, DY, nx * ny
    def rnd(s, n, a, b): return s.R.uniform(a, b, n)

def shoot(T, Z, name, tone=None, px=512, sun=2.2, amb=0.55, tilt=(-0.45, 0.95, 0.8), mean=0.56, gain=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = 64
    try:
        p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'OPTIX'; p.get_devices()
        for d in p.devices: d.use = True
        s.cycles.device = 'GPU'
    except Exception as e: print('cpu', e)
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = amb
    ny, nx = Z.shape; me = bpy.data.meshes.new('t'); me.vertices.add(nx * ny); me.vertices.foreach_set('co', np.stack([T.X, T.Y, Z], -1).astype('f').ravel())
    a = (np.arange(ny - 1)[:, None] * nx + np.arange(nx - 1)).ravel(); q = np.stack([a, a + 1, a + nx + 1, a + nx], -1).ravel(); n = len(a); me.loops.add(n * 4); me.loops.foreach_set('vertex_index', q.astype('i')); me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(0, n * 4, 4, dtype='i')); me.update(calc_edges=True)
    c = me.color_attributes.new('tone', 'FLOAT_COLOR', 'POINT'); t = np.ones_like(Z) if tone is None else tone; c.data.foreach_set('color', np.stack([t * .6, t * .6, t * .6, np.ones_like(t)], -1).astype('f').ravel())
    m = bpy.data.materials.new('m'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = 1; b.inputs['Specular IOR Level'].default_value = 0
    at = m.node_tree.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'tone'; m.node_tree.links.new(at.outputs[0], b.inputs['Base Color']); me.materials.append(m); s.collection.objects.link(bpy.data.objects.new('t', me))
    L = bpy.data.lights.new('sun', 'SUN'); L.energy = sun; L.angle = 0.25; o = bpy.data.objects.new('sun', L); s.collection.objects.link(o); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector(tilt).to_track_quat('Z', 'Y')
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; co = bpy.data.objects.new('c', c); s.collection.objects.link(co); co.location = (T.W / 2, T.H / 2, 20); s.camera = co; c.sensor_fit = 'HORIZONTAL'; c.ortho_scale = T.W
    s.render.resolution_x = 1024; s.render.resolution_y = round(1024 * T.H / T.W); f = os.path.join(OUT, '_' + name + '.exr'); s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '16'; s.render.filepath = f; bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(f); W, H = im.size; P = np.empty(W * H * 4, 'f'); im.pixels.foreach_get(P); g = P.reshape(H, W, 4)[:, :, 1].astype('d')
    # to px x px, by areas; then so bright that its mean (as light) is `mean`, its brightest places just under white
    def area(v, m, ax):
        n = v.shape[ax]; c = np.concatenate([np.zeros_like(np.take(v, [0], ax)), np.cumsum(v, ax)], ax); e = np.linspace(0, n, m + 1); i = np.minimum(e.astype(int), n - 1); fr = (e - i).reshape((-1, 1) if ax == 0 else (1, -1))
        return np.diff(np.take(c, i, ax) * (1 - fr) + np.take(c, i + 1, ax) * fr, axis=ax) * m / n
    g = area(area(g, px, 0), px, 1); g = (g / g.mean()) ** gain
    for _ in range(6): g = g / g.mean() * mean; hi = g > 0.8; g[hi] = 0.8 + 0.2 * (1 - np.exp(-(g[hi] - 0.8) / 0.2))
    g = np.clip(g, 0, 1); e = np.where(g <= 0.0031308, g * 12.92, 1.055 * np.power(g, 1 / 2.4) - 0.055); out = bpy.data.images.new(name, px, px); Q = np.ones((px, px, 4), 'f'); Q[:, :, :3] = e[:, :, None]; out.colorspace_settings.name = 'Non-Color'; out.pixels.foreach_set(Q.ravel())
    for ext, fmt in (('png', 'PNG'), ('webp', 'WEBP')): out.file_format = fmt; out.filepath_raw = os.path.join(OUT, name + '.' + ext); out.save(quality=82)
    os.remove(f); print('TILE', name, 'light', round(float(g.mean()), 3), 'spread', round(float(g.std()), 3), [round(float(v), 2) for v in np.percentile(g, [1, 10, 50, 90, 99])])

def crack(T, Z, x0, y0, P, w0, deep):   # a broken line cut into Z: widest in the middle, nothing at both ends
    L = sum(math.dist(P[q], P[q + 1]) for q in range(len(P) - 1)); s0 = 0; D = np.zeros_like(Z)
    for q in range(len(P) - 1):
        (ax, ay), (bx, by) = P[q], P[q + 1]; l = math.dist(P[q], P[q + 1]); px = (T.X - x0 - ax + T.W / 2) % T.W - T.W / 2; py = (T.Y - y0 - ay + T.H / 2) % T.H - T.H / 2; t = np.clip((px * (bx - ax) + py * (by - ay)) / l ** 2, 0, 1); d = np.hypot(px - t * (bx - ax), py - t * (by - ay)); w = w0 * np.sin(np.pi * np.clip((s0 + t * l) / L, 0, 1)) ** .8; D = np.maximum(D, np.clip(1 - d / np.maximum(w, 1e-4), 0, 1)); s0 += l
    Z -= deep * D

def strata():   # a rock face: a few thick layers that bulge and hang over, broken along their length into large flat faces; two short breaks that open at an angle
    T = Tile(8, 6.4, 1000, 2612); X, Y = T.X, T.Y; Yw = Y + 0.14 * T.wave(X, Y, 0.1, 0.35, 8, 1, 0.3)
    hs = np.array([1.4, .5, 1.05, 1.6, .65, 1.2]); hs = hs * T.H / hs.sum(); e = np.concatenate([[0], np.cumsum(hs)]); yy = Yw % T.H; k = np.clip(np.searchsorted(e, yy, 'right') - 1, 0, len(hs) - 1); u = (yy - e[k]) / hs[k]
    out = np.array([.26, .02, .17, .32, .05, .21]); Z = out[k] * smooth(-.02, .5, u) * (1 - .35 * smooth(.86, 1.0, u))
    i, b, dx, dy, n = T.cells(X + .1 * T.wave(X, Y, .3, .7, 8), Yw, 1.9, 1.05); gx, gy, z0 = T.rnd(n, -.17, .17), T.rnd(n, -.24, .06), T.rnd(n, -.16, .16); Z = Z + z0[i] + gx[i] * dx + gy[i] * dy
    i2, b2, dx2, dy2, n2 = T.cells(X, Yw, .95, .5); hx, hy, z2 = T.rnd(n2, -.09, .09), T.rnd(n2, -.1, .05), T.rnd(n2, -.022, .022); some = T.rnd(n2, 0, 1) < .8; Z = Z + some[i2] * (z2[i2] + hx[i2] * dx2 + hy[i2] * dy2)
    Z = Z + .006 * T.wave(X, Y * 2.2, 1.2, 3.2, 24) + .004 * T.wave(X, Y, 4, 8, 30)   # the stone's own grain, along the layers
    for x0, y0, P in ((1.7, 4.6, ((0, 0), (.09, -.38), (-.05, -.62), (.12, -1.0))), (5.6, 2.1, ((0, 0), (-.16, -.3), (-.1, -.62)))):   # (wedges: widest in the middle, nothing at both ends)
        L = sum(math.dist(P[q], P[q + 1]) for q in range(len(P) - 1)); s0 = 0; D = np.zeros_like(X)
        for q in range(len(P) - 1):
            (ax, ay), (bx, by) = P[q], P[q + 1]; l = math.dist(P[q], P[q + 1]); px = (X - x0 - ax + T.W / 2) % T.W - T.W / 2; py = (Y - y0 - ay + T.H / 2) % T.H - T.H / 2; t = np.clip((px * (bx - ax) + py * (by - ay)) / l ** 2, 0, 1); d = np.hypot(px - t * (bx - ax), py - t * (by - ay)); s = (s0 + t * l) / L; w = .05 * np.sin(np.pi * np.clip(s, 0, 1)) ** .8 * (.6 + .4 * np.sin(s * 9 + ax)); D = np.maximum(D, np.clip(1 - d / np.maximum(w, 1e-4), 0, 1)); s0 += l
        Z = Z - .08 * D
    shoot(T, Z, 'strata', 1 + T.rnd(len(hs), -.1, .1)[k] + T.rnd(n, -.07, .07)[i], 512, sun=2.4, amb=.5, gain=.9)

def chisel():   # a carved face: short broad blows of a chisel, each a shallow hollow that comes in softly and stops blunt, turned and shifted against each other, plain worn places between; no row, no joint, no thin line
    T = Tile(2.4, 2.4, 1000, 77); X, Y = T.X, T.Y; Z = np.zeros_like(X); plain = T.wave(X, Y, .4, .9, 7); nx, ny = 7, 12; P0 = np.random.default_rng(5)
    pts = [((i + (.5 if j % 2 else 0) + P0.uniform(-.4, .4)) * T.W / nx, (j + P0.uniform(-.42, .42)) * T.H / ny) for j in range(ny) for i in range(nx)]; P0.shuffle(pts)
    for cx, cy in pts:
        ix, iy = T.mx + int(cx % T.W / T.W * T.nx), T.my + int(cy % T.H / T.H * T.ny)
        if plain[iy, ix] > .8: continue   # (worn plain here)
        l, w, d, a = P0.uniform(.26, .44), P0.uniform(.17, .27), P0.uniform(.014, .03), P0.normal(0, .42) + (math.pi if P0.uniform() < .4 else 0); ca, sa = math.cos(a), math.sin(a)
        dx = (X - cx + T.W / 2) % T.W - T.W / 2; dy = (Y - cy + T.H / 2) % T.H - T.H / 2; u = (dx * ca + dy * sa) / l + .5; v = (-dx * sa + dy * ca) / (w / 2) * (1.15 - .3 * np.clip(u, 0, 1))
        k = np.clip(u, 0, 1) ** .8 * (1 - smooth(.8, 1.0, u)); Z = np.minimum(Z, -d * k * np.clip(1 - v * v, 0, 1) - .004 * (k > 0) * smooth(.0, .3, np.clip(1 - v * v, 0, 1)) * k)
    Z = Z + .012 * T.wave(X, Y, .4, 1.1, 10) + .0012 * T.wave(X, Y, 8, 20, 30); shoot(T, Z, 'chisel', 1 + .05 * T.wave(X, Y, .4, 1.2, 8), 256, sun=2.4, amb=.6, gain=1.6)

def worn():   # a dressed stone after long weather: smooth, hollowed, a few chips and pits, two hair cracks; no joint
    T = Tile(2.4, 2.4, 1000, 21); X, Y = T.X, T.Y; Z = .016 * T.wave(X, Y, .4, 1.3, 10) + .0045 * T.wave(X, Y, 2, 5, 24) + .0012 * T.wave(X, Y, 10, 24, 30); tone = 1 + .09 * T.wave(X, Y, .4, 1.2, 8)
    for q in range(24):
        r = T.R.uniform(.012, .04) if q < 21 else T.R.uniform(.06, .09); a, e = T.R.uniform(0, 3.1), T.R.uniform(.45, .9); x = (X - T.R.uniform(0, T.W) + T.W / 2) % T.W - T.W / 2; y = (Y - T.R.uniform(0, T.H) + T.H / 2) % T.H - T.H / 2; u, v = x * math.cos(a) + y * math.sin(a), (y * math.cos(a) - x * math.sin(a)) / e; n = 5; th = np.arctan2(v, u); f = np.hypot(u, v) * (1 + .16 * np.cos(n * th + q) + .1 * np.cos(3 * th + 2 * q)); Z = Z - .16 * r * smooth(r, r * .4, f)
    crack(T, Z, .55, 1.95, ((0, 0), (.14, -.16), (.1, -.36), (.3, -.55), (.28, -.72)), .016, .03); crack(T, Z, 1.9, 1.0, ((0, 0), (-.16, -.12), (-.2, -.34), (-.4, -.42)), .013, .03)
    shoot(T, Z, 'worn', tone, 256, sun=2.6, amb=.5, gain=1.5)

def crag():   # bare rock from above, 7 m: a few broad plates one over the other, their edges broken at angles, dust in the hollows
    T = Tile(7, 7, 1000, 33); X, Y = T.X, T.Y; w = .22 * T.wave(X, Y, .15, .45, 8); i, b, dx, dy, n = T.cells(X + w, Y + .22 * T.wave(X, Y, .15, .45, 8), 2.6, 2.6)
    Z = T.rnd(n, -.13, .13)[i] + T.rnd(n, -.12, .12)[i] * dx + T.rnd(n, -.12, .12)[i] * dy; i2, b2, dx2, dy2, n2 = T.cells(X + w, Y, 1.3, 1.3); some = T.rnd(n2, 0, 1) < .5; Z = Z + some[i2] * (T.rnd(n2, -.05, .05)[i2] + T.rnd(n2, -.07, .07)[i2] * dx2 + T.rnd(n2, -.07, .07)[i2] * dy2)
    Z = Z + .05 * T.wave(X, Y, .3, .8, 10) + .012 * T.wave(X, Y, 1.5, 4, 26) + .005 * T.wave(X, Y, 4, 9, 30)
    crack(T, Z, 1.4, 5.6, ((0, 0), (.5, -.3), (.62, -.9), (1.2, -1.2)), .05, .09); crack(T, Z, 5.2, 2.6, ((0, 0), (-.3, -.5), (-.9, -.62)), .045, .09)
    shoot(T, Z, 'crag', 1 + T.rnd(n, -.06, .06)[i], 512, sun=2.4, amb=.55, gain=1.15)

def ashlar():   # large dressed blocks: three courses to 1.8 m, flat tooled faces, worn edges, a chipped corner, narrow joints
    T = Tile(3, 1.8, 1000, 41); X, Y = T.X, T.Y; Xw, Yw = X + .008 * T.wave(X, Y, .8, 2.4, 8), Y + .008 * T.wave(X, Y, .8, 2.4, 8); C = [[0, 1.15, 1.95], [.55, 1.4, 2.6], [.2, 1.3, 2.25]]; ch = T.H / 3; yy = Yw % T.H; c = np.minimum((yy / ch).astype(int), 2); v = yy - c * ch
    Z = np.zeros_like(X); tone = np.ones_like(X)
    for r in range(3):
        for j in range(3):
            x0 = C[r][j]; w = ((C[r][j + 1] if j < 2 else C[r][0] + T.W) - x0); u = (Xw - x0) % T.W; I = (c == r) & (u < w); e = np.minimum(np.minimum(u, w - u), np.minimum(v, ch - v)); cr = np.minimum(np.minimum(np.hypot(u, v), np.hypot(w - u, v)), np.minimum(np.hypot(u, ch - v), np.hypot(w - u, ch - v)))
            e = e - np.clip(.075 - cr, 0, 1) * T.R.uniform(.2, .9); a = T.R.uniform(-1.1, -.4); s = u * math.cos(a) + v * math.sin(a); p = T.R.uniform(.07, .1); k = .006 if T.R.uniform() < .6 else .0015
            z = .05 * smooth(.008, .04, e) + T.R.uniform(-.008, .008) + (u - w / 2) * T.R.uniform(-.02, .02) + (v - ch / 2) * T.R.uniform(-.05, 0) + k * (1 - np.abs(((s / p) % 1) * 2 - 1) ** 2) * smooth(.05, .11, e); Z = np.where(I, z, Z); tone = np.where(I, 1 + T.R.uniform(-.1, .1), tone)
    shoot(T, Z, 'ashlar', tone, 256, sun=2.4, amb=.6)

def slab():   # worn paving: a few large slabs of several sizes to 4 m, hollowed by feet, a corner gone, narrow joints with sand in them
    T = Tile(4, 4, 1000, 8); X, Y = T.X, T.Y; Xw, Yw = X + .012 * T.wave(X, Y, .5, 1.6, 8), Y + .012 * T.wave(X, Y, .5, 1.6, 8); Z = np.full_like(X, 0.0); tone = np.full_like(X, 1.12)
    for x0, y0, w, h in ((0, 0, 1.5, 1.2), (1.5, 0, 1.0, 1.2), (2.5, 0, 1.5, 1.7), (0, 1.2, 1.1, 1.5), (1.1, 1.2, 1.4, .9), (1.1, 2.1, 1.4, .6), (2.5, 1.7, .75, 1.0), (3.25, 1.7, .75, 1.0), (0, 2.7, 1.35, 1.3), (1.35, 2.7, 1.15, 1.3), (2.5, 2.7, 1.5, 1.3)):
        u, v = (Xw - x0) % T.W, (Yw - y0) % T.H; I = (u < w) & (v < h); e = np.minimum(np.minimum(u, w - u), np.minimum(v, h - v)); a, b = (u if T.R.uniform() < .5 else w - u), (v if T.R.uniform() < .5 else h - v); e = np.minimum(e, (a + b * T.R.uniform(.6, 1.6)) * .7 - T.R.uniform(.02, .2)) if T.R.uniform() < .6 else e
        z = .05 * smooth(.012, .055, e) - .03 * smooth(.05, .45, e) + (u - w / 2) * T.R.uniform(-.02, .02) + (v - h / 2) * T.R.uniform(-.02, .02) + T.R.uniform(-.008, .008) + .004 * T.wave(X, Y, 1.5, 4, 14); Z = np.where(I, z, Z); tone = np.where(I & (e > .012), 1 + T.R.uniform(-.09, .09), tone)
    q = T.rnd(26, 0, 1); 
    for k in range(26): d = np.hypot((X - T.R.uniform(0, 4) + 2) % 4 - 2, (Y - T.R.uniform(0, 4) + 2) % 4 - 2); Z = Z - .012 * np.clip(1 - (d / (.03 + .05 * q[k])) ** 2, 0, 1)
    shoot(T, Z, 'slab', tone, 256, sun=2.3, amb=.6, gain=1.35)

def door():   # one leaf, 1.6 x 2.3 m: six planks with their grain, two iron straps with nails, worn at the foot
    T = Tile(1.6, 2.3, 1000, 5); X, Y = T.X, T.Y; W, H = T.W, T.H; c = np.array([0, .27, .52, .82, 1.07, 1.34, 1.6]); x = X % W; y = Y % H; k = np.clip(np.searchsorted(c, x, 'right') - 1, 0, 5); u = (x - c[k]); w = np.diff(c)[k]; e = np.minimum(u, w - u)
    ph, cx = T.rnd(6, 0, 9)[k], T.rnd(6, .3, .7)[k]; g = (u / w - cx) * 5.5 + .55 * np.sin(y * 2.1 + ph) + .3 * np.sin(y * 4.7 + ph * 2); ring = np.abs((g + ph) % 1 * 2 - 1); Z = .014 * smooth(.002, .014, e) - .003 * smooth(.62, 1, ring) + T.rnd(6, -.003, .003)[k]; tone = 1 + T.rnd(6, -.16, .16)[k] - .22 * smooth(.6, 1, ring) - .25 * smooth(.35, 0, y) * (.6 + .4 * T.wave(X, Y, 1, 4, 10))
    for yk in range(2):
        d = np.hypot((u - w / 2) * 1.0, y - (.55, 1.55)[yk] * 0 - (1.05 + .9 * (yk - .5) + .02)); I = d < .028; Z = np.where(I, .02 + .02 * np.sqrt(np.clip(1 - (d / .028) ** 2, 0, 1)), Z); tone = np.where(I, .55, tone)
    for y0 in (.38, 1.86):
        v = np.abs(y - y0); I = v < .075; Z = np.where(I, .026 - .006 * smooth(.055, .075, v), Z); tone = np.where(I, .42, tone); d = np.hypot((x - .13) % .268 - .134, y - y0); N = I & (d < .034); Z = np.where(N, .026 + .026 * np.sqrt(np.clip(1 - (d / .034) ** 2, 0, 1)), Z); tone = np.where(N, .62, tone)
    shoot(T, Z, 'door', np.clip(tone, .1, 2), 256, sun=2.0, amb=.6)

def bark():   # a palm's trunk: the ragged feet of old leaves, ring over ring; 1.2 m round, 1.2 m up
    T = Tile(1.2, 1.2, 1000, 9); X, Y = T.X, T.Y; Z = np.full_like(X, -1.0); tone = np.ones_like(X); R = 6; h = T.H / R
    for j in range(R):
        n = 5; o = T.R.uniform(0, 1) + .5 * j
        for i in range(n):
            w = T.W / n; x = (X - (i + o) * w + T.W / 2) % T.W - T.W / 2; y = (Y - j * h + T.H / 2) % T.H - T.H / 2; a = np.abs(x) / (w * .56); top = h * (1.05 - .75 * a ** 2 + T.R.uniform(-.12, .12)); I = (a < 1) & (y > -h * .9) & (y < top); z = .045 * (y + h) / (2 * h) - .02 * a ** 2 + .0025 * np.sin(x * 260 + i); U = I & (z > Z); Z = np.where(U, z, Z); tone = np.where(U, 1 + T.R.uniform(-.1, .1) - .15 * a, tone)
    shoot(T, np.maximum(Z, -.02), 'bark', tone, 256, sun=2.2, amb=.5)

def leaf():   # a frond from its rib (below) to its edge (above): leaflets that slant to the tip, a dark line between
    T = Tile(1, 1, 1000, 3); X, Y = T.X, T.Y; n = 7; s = (X - .45 * Y - .1 * Y ** 2) * n; k = np.floor(s).astype(int) % n; f = (s % 1) * 2 - 1; a, t = T.rnd(n, .02, .035)[k], T.rnd(n, -.09, .09)[k]; Z = a * (1 - np.abs(f)) - .02 * smooth(.82, 1, np.abs(f)); y = Y % 1; Z = Z + .03 * smooth(.09, .03, y)
    shoot(T, Z, 'leaf', 1 + t + .1 * f, 256, sun=2.0, amb=.6)

D = dict(strata=strata, chisel=chisel, worn=worn, crag=crag, ashlar=ashlar, slab=slab, door=door, bark=bark, leaf=leaf)
for k, f in D.items():
    if not ONLY or k in ONLY: f()
