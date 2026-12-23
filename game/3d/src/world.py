"""Every wall, prop and rock the areas are assembled from. One node per piece; the game builds each map from its own grid.
Wall faces: 1 wide, standing on y=0, front on z=0 looking at +z. Props: centred on their tile."""
import sys; sys.path.insert(0, __import__('os').path.dirname(__file__))
from kit import *
from mathutils import noise as mn
bpy.ops.wm.read_factory_settings(use_empty=True); OUT = sys.argv[1]; ONLY = sys.argv[2].split(',') if len(sys.argv) > 2 else None
KEEP.add('tint'); rnd = random.Random(5); S = coll('world'); sin, cos, pi = math.sin, math.cos, math.pi; objs = []; LV = {}
M = lambda n, c, r=.85, m=0, e=None, s=1.0: mat(n, c, r, m, e, s)
tint = M('tint', '#ffffff', .85); trim = M('trim', '#fbf6ea'); stone = M('stone', '#c9b99e', .92); stone2 = M('stone2', '#a8977c', .92); dark = M('dark', '#2b303b', .6); ink = M('ink', '#171b24', .5); glass = mat('glassy', '#7fb2c9', .08)
wood = M('wood', '#a9713f', .75); wood2 = M('wood2', '#7a4a2a', .8); woodl = M('woodl', '#d3a56c', .75); green = M('green', '#2f7d64', .55); teal = M('teal', '#2a8fa0', .5); red = M('red', '#c94036', .5); yell = M('yell', '#f1b83c', .5); steel = M('steel', '#aab4c0', .3, .8); steelm = M('steelm', '#8d99a8', .55); gold = M('gold', '#e0a63a', .3, .75); cloth = M('cloth', '#fbf4e6', .9)
grey = M('grey', '#8b919c', .9); grey2 = M('grey2', '#666d7a', .9); conc = M('conc', '#9b9a96', .95); concd = M('concd', '#6d6f72', .95); terra = M('terra', '#c0683f', .85); lampg = M('lampg', '#ffe2a0', .4, 0, '#ffd27a', .9); navy = M('navy', '#26364f', .5); white = M('white', '#f6f4ee', .6); rockm = M('rock', '#a8957a', .95); rockg = M('rockg', '#7c8492', .95); soil = M('soil', '#5b3d28', .98); pink = M('pink', '#f27aa8', .6); purple = M('purple', '#7c5cc4', .6); sand = M('sand', '#e8cf9a', .95); brick = M('brick', '#b5654a', .92); screen = M('screen', '#7fd0f2', .3, 0, '#58b8e8', .8); blue = M('blue', '#3f7fc4', .5)
LC = dict(g=[(.10, .27, .05), (.15, .36, .07), (.22, .45, .10)], d=[(.05, .19, .06), (.08, .25, .08), (.13, .33, .09)], p=[(.72, .05, .28), (.85, .10, .40)], o=[(.9, .28, .03), (.95, .45, .06)], y=[(.95, .62, .08), (.98, .75, .2)], w=[(.95, .9, .8), (.98, .95, .9)], v=[(.35, .12, .6), (.5, .2, .75)], b=[(.30, .36, .10), (.38, .42, .14), (.24, .30, .09)])
CUR = [None]
def piece(name, f, den=.3, ang=35):
    if ONLY and not any(name.startswith(o) for o in ONLY): return
    p = Part(name); CUR[0] = LV.setdefault(name, []); f(p)
    if den and len(p.bm.edges): dense(p.bm, den)
    o = p.done(S, ang); objs.append(o)
def foliage(blobs, n, size, tone='g'):
    tot = sum(max(b[3:6]) ** 2 for b in blobs)
    for (x, y, z, rx, ry, rz) in blobs:
        for i in range(max(1, int(n * max(rx, ry, rz) ** 2 / tot))):
            u = rnd.uniform(-.7, 1); a = rnd.uniform(0, math.tau); r = math.sqrt(1 - u * u); d = Vector((r * cos(a), u, r * sin(a))); k = rnd.uniform(.82, 1.04); P = Vector((x + d.x * rx * k, y + d.y * ry * k, z + d.z * rz * k))
            if any(((P.x - b[0]) / b[3]) ** 2 + ((P.y - b[1]) / b[4]) ** 2 + ((P.z - b[2]) / b[5]) ** 2 < .6 for b in blobs): continue
            nn = Vector((d.x / rx, d.y / ry, d.z / rz)).normalized(); q = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1) - .3, rnd.gauss(0, 1))); t1 = (q - nn * q.dot(nn) * .75).normalized(); t2 = t1.cross(nn).normalized(); s = size * rnd.uniform(.7, 1.25)
            c = rnd.choice(LC[tone]); sh = .5 + .5 * max(0, min(1, (d.y + 1) * .55)) * (.75 + .25 * k); CUR[0].append((P, t1 * s, t2 * s * .55, (nn + Vector((0, .35, 0))).normalized(), tuple(v * sh for v in c)))
def rock(p, m, seed, r=(.5, .5, .5), at=(0, 0, 0), rough=.16, tris=700, flat=0, vox=.035):
    """A boulder: noise-carved, with worn planes."""
    rr = random.Random(seed); o = Vector((rr.uniform(0, 50), rr.uniform(0, 50), rr.uniform(0, 50))); pl = [(Vector((rr.gauss(0, 1), rr.gauss(0, 1), rr.gauss(0, .7))).normalized(), rr.uniform(.6, .9)) for _ in range(20)]
    t = bmesh.new(); bmesh.ops.create_icosphere(t, subdivisions=4, radius=1.06)
    for v in t.verts:
        q = v.co.copy()
        for n, d in pl:
            e = q.dot(n) - d
            if e > 0: q -= n * e * .97
        q *= 1 + rough * mn.noise(q * 1.7 + o) + rough * .4 * mn.noise(q * 4.5 + o)
        v.co = Vector((q.x * r[0] + at[0], q.y * r[2] - at[2], max(q.z * r[1] + at[1], 0)))
    bmesh.ops.dissolve_limit(t, angle_limit=.16, verts=t.verts[:], edges=t.edges[:]); bmesh.ops.triangulate(t, faces=t.faces[:]); p.add(t, m)
HI, LO = 2.3, .7
def slab(p, m, H, y0=0, z=-.05, th=.1, bev=0): p.box(m, (0, y0 + (H - y0) / 2, z), (1, H - y0, th), bev, 1)
def pane(p, x, y, w, h, fr=trim, d=.03, g=glass, bars=1):
    p.box(fr, (x, y, d * .5), (w + .09, h + .09, d + .03), .01, 2); p.box(ink, (x, y, d * .6), (w, h, d + .02), .004, 1); p.box(g, (x, y, d * .75), (w - .03, h - .03, d + .02), .003, 1)
    if bars: p.box(fr, (x, y, d + .012), (.025, h, .03), .005, 1)
    if h > .5: p.box(fr, (x, y, d + .012), (w, .025, .03), .005, 1)
def pot(p, x, y, z, k=1, tone='g', n=70):
    p.lathe(terra, (x, y, z), [(0, 0), (.07 * k, 0), (.1 * k, .15 * k), (.115 * k, .15 * k), (.115 * k, .18 * k), (.09 * k, .18 * k), (0, .15 * k)], 14); foliage([(x, y + .28 * k, z, .15 * k, .15 * k, .15 * k)], n, .055 * k + .02, tone)
def stripes(p, y, z, d, a, b, n=6, x0=-.5, w=1.0, drop=.13):
    s = w / n
    for i in range(n):
        X = x0 + s * (i + .5); mm = a if i % 2 == 0 else b; p.box(mm, (X, y, z + d / 2), (s * .995, .025, d * 1.08), .004, 1, rot=(24, 0, 0)); p.lathe(mm, (X, y - .22 * d - drop + .02, z + d), [(0, 0), (s * .25, .01), (s * .43, .03), (s * .497, .07), (s * .497, drop), (0, drop)], 10, sc=(1, .1))
# ---------------------------------------------------------------- walls, family by family
def fam(name, f):
    for tag, H in (('lo', LO), ('mid', 1.42), ('hi', HI)):
        for v in range({'lo': 4, 'mid': 3, 'hi': 4}[tag]): piece('w_%s_%s%d' % (name, tag, v), lambda p: f(p, H, v), .34)
def f_room(p, H, v):
    slab(p, tint, H); p.box(trim, (0, .055, .012), (1, .11, .05), .012, 2); p.box(wood, (0, H + .0, -.03), (1, .06, .16), .015, 2)
    if H > 1: p.box(trim, (0, .62, .01), (1, .035, .035), .01, 2); [p.box(cloth, (-.33 + i * .333, .34, .004), (.26, .4, .02), .012, 2) for i in range(3)]
    if H > 2:
        if v == 1: pane(p, 0, 1.45, .66, .78, trim); p.box(trim, (0, 1.0, .06), (.86, .04, .12), .012, 2); p.cyl(gold, (-.5, 1.95, .07), .014, 1.0, rot=(0, 0, -90), seg=8); [p.lathe(red, (s * .4, 1.02, .07), [(0, 0), (.1, 0), (.09, .5), (.07, .92), (0, .92)], 14, sc=(1, .35)) for s in (-1, 1)]; pot(p, .2, 1.02, .07, .62)
        if v == 2:
            for y in (1.2, 1.55): p.box(wood, (0, y, .1), (.8, .035, .2), .01, 2); [p.box(rnd.choice((red, teal, yell, green, navy, cloth)), (-.32 + i * .068, y + .1 + .01, .1), (.05, rnd.uniform(.16, .23), .13), .006, 1, rot=(0, 0, 0)) for i in range(rnd.randint(5, 8))]
            pot(p, .3, 1.565, .1, .6)
def f_city(p, H, v):
    slab(p, tint, H); p.box(stone, (0, .1, .012), (1, .2, .06), .012, 1); p.box(trim, (0, H - .03, .02), (1, .1, .12), .02, 2)
    if H < 1:
        if v == 0: pane(p, -.22, .42, .3, .26, trim); pane(p, .24, .42, .3, .26, trim)
        if v == 1: p.box(steelm, (0, .4, .06), (.42, .3, .14), .03, 2); p.cyl(dark, (-.06, .4, .13), .1, .012, rot=(90, 0, 0), seg=18, bev=.002)
        if v == 2: p.box(stone2, (0, .28, .07), (.7, .1, .16), .02, 2); foliage([(-.18, .42, .08, .16, .1, .1), (.16, .42, .08, .16, .1, .1)], 90, .05, 'g'); foliage([(0, .46, .1, .3, .08, .1)], 26, .045, 'p')
    elif H < 2:
        if v == 0: pane(p, 0, .84, .5, .56, trim); p.box(stone, (0, .52, .05), (.72, .05, .12), .012, 2); [p.box(green, (s * .37, .84, .02), (.16, .6, .04), .008, 1) for s in (-1, 1)]
        if v == 1: p.box(dark, (0, .62, .0), (.86, .78, .06), .015, 1); p.box(glass, (0, .66, .02), (.78, .62, .05), .008, 1); stripes(p, 1.16, .02, .3, red, cloth); [p.ball(rnd.choice((yell, red, cloth)), (-.28 + i * .14, .42, .05), (.05, .05, .04), seg=10) for i in range(5)]
        if v == 2: p.cyl(steelm, (.36, 0, .05), .035, H - .1, seg=10); p.box(steelm, (-.1, .95, .07), (.42, .3, .16), .03, 2); p.cyl(dark, (-.16, .95, .15), .1, .012, rot=(90, 0, 0), seg=18, bev=.002); pane(p, -.12, .5, .4, .3, trim)
    else:
        if v == 0: pane(p, 0, .62, .56, .66, trim); pane(p, 0, 1.68, .46, .56, trim); p.box(stone, (0, 1.36, .05), (.7, .05, .14), .012, 2); foliage([(0, 1.46, .09, .3, .08, .08)], 80, .05, 'g'); foliage([(0, 1.5, .1, .3, .07, .08)], 34, .045, 'p'); [p.box(teal, (s * .34, 1.68, .02), (.15, .6, .04), .008, 1) for s in (-1, 1)]
        if v == 1: p.box(dark, (0, .62, .0), (.88, .86, .06), .015, 1); p.box(glass, (0, .66, .02), (.8, .7, .05), .008, 1); stripes(p, 1.2, .02, .34, teal, cloth); [p.ball(rnd.choice((yell, red, cloth)), (-.28 + i * .14, .4, .05), (.05, .05, .04), seg=10) for i in range(5)]; pane(p, 0, 1.78, .46, .5, trim)
        if v == 2: p.cyl(steelm, (.4, 0, .05), .035, H - .1, seg=10); p.box(wood2, (-.08, .66, .0), (.52, 1.3, .07), .02, 2); p.box(glass, (-.08, .98, .02), (.34, .4, .06), .01, 1); p.ball(gold, (.1, .64, .05), .028, seg=10); pane(p, -.08, 1.78, .46, .46, trim)
        if v == 3: p.box(stone, (0, 1.22, .04), (1, .05, .08), .012, 2); pane(p, 0, 1.7, .5, .6, trim); p.box(steelm, (.1, .85, .07), (.42, .3, .16), .03, 2); p.cyl(dark, (.04, .85, .15), .1, .012, rot=(90, 0, 0), seg=18, bev=.002)
def f_office(p, H, v):
    slab(p, tint, H); p.box(dark, (0, .05, .008), (1, .1, .04), .006, 1); p.box(steelm, (0, H, -.03), (1, .05, .14), .01, 1)
    if H < 1:
        if v < 2: p.box(glass, (0, .4, .006), (.9, .42, .03), .01, 1); p.box(steelm, (0, .4, .02), (.02, .44, .03), .004, 1)
        if v == 3: [p.box(cloth, (-.24 + i * .24, .42 + (i % 2) * .05, .01), (.15, .19, .012), .003, 1, rot=(0, 0, i * 5 - 5)) for i in range(3)]
    else:
        W = H - .95
        if v in (0, 1): pane(p, 0, .72 + W / 2, .86, W, steelm, .035); [p.box(cloth, (0, .72 + W - .03 - i * .055, .05), (.84, .035, .012), .002, 1, rot=(25, 0, 0)) for i in range(3 + v * 4)]
        if v == 2: p.box(woodl, (0, 1.0, .015), (.7, .5, .03), .01, 2); [p.box(rnd.choice((yell, pink, teal, cloth)), (-.22 + (i % 4) * .15, 1.12 - (i // 4) * .2, .035), (.1, .12, .008), .002, 1, rot=(0, 0, rnd.uniform(-8, 8))) for i in range(8)]
        if v == 3: p.cyl(white, (0, H * .62, .0), .17, .04, rot=(90, 0, 0), seg=28); p.cap(ink, (0, H * .62, .05), (0, H * .62 + .1, .05), .009, seg=8); p.cap(ink, (0, H * .62, .05), (.07, H * .62, .05), .009, seg=8)
def f_brick(p, H, v):
    slab(p, stone2, H); n = int(H / .1)
    for j in range(n):
        for i in range(4):
            x = -.375 + i * .25 + (.125 if j % 2 else 0)
            if x > .5: continue
            w = .235; x0, x1 = max(-.5, x - w / 2), min(.5, x + w / 2); p.box(tint, ((x0 + x1) / 2, .05 + j * .1, .004), (x1 - x0, .088, .028), .008, 1)
        if j % 2: p.box(tint, (-.4375, .05 + j * .1, .004), (.11, .088, .028), .008, 1)
    p.box(stone, (0, H, -.02), (1, .07, .18), .015, 2)
    if H > 2 and v == 1: pane(p, 0, 1.35, .74, 1.15, dark, .05); [p.box(dark, (0, 1.05 + i * .3, .07), (.74, .02, .02), .003, 1) for i in range(3)]
    if H > 1 and v == 2: p.cyl(steelm, (.3, 0, .06), .04, H - .05, seg=10); p.box(steelm, (.3, .6, .06), (.12, .05, .1), .01, 1)
def f_tile(p, H, v):       # the tunnel: glazed tiles below, raw concrete above
    slab(p, conc, H); t = min(H - .08, 1.1); n = int(t / .11)
    for j in range(n):
        for i in range(5): p.box(tint if j != n - 2 else teal, (-.4 + i * .2, .06 + j * .11, .004), (.19, .1, .024), .008, 1)
    p.box(concd, (0, H, -.02), (1, .08, .18), .015, 1)
    if H > 1 and v == 1: [p.cyl(m2, (-.5, H - .3 - i * .13, .07), .04, 1.0, rot=(0, 0, -90), seg=10) for i, m2 in enumerate((steelm, red))]
    if H > 1 and v == 2: p.box(lampg, (0, H - .42, .05), (.5, .07, .06), .025, 2); p.box(dark, (0, H - .42, .02), (.6, .12, .05), .01, 1)
def f_conc(p, H, v):
    slab(p, conc, H); p.box(tint, (0, .2, .003), (1, .4, .02), 0); p.box(yell, (0, .42, .005), (1, .035, .022), .004, 1); p.box(concd, (0, H, -.02), (1, .07, .16), .012, 1)
    if H > 1 and v == 0: p.box(dark, (0, H - .4, .01), (.5, .3, .04), .01, 1); [p.box(steelm, (0, H - .5 + i * .05, .035), (.46, .018, .02), .003, 1) for i in range(5)]
    if H > 1 and v == 1: [p.cyl(steelm, (-.5, H - .25 - i * .1, .05), .03, 1.0, rot=(0, 0, -90), seg=9) for i in range(2)]; p.box(red, (.2, .78, .07), (.16, .3, .12), .04, 3)
    if H < 1 and v < 2: p.cyl(steelm, (-.5, H + .1, -.03), .022, 1.0, rot=(0, 0, -90), seg=8); [p.cyl(steelm, (x, H, -.03), .016, .1, seg=6) for x in (-.33, .0, .33)]
def f_gallery(p, H, v):
    slab(p, tint, H); p.box(woodl, (0, .04, .006), (1, .08, .035), .006, 1); p.box(trim, (0, H, -.02), (1, .06, .16), .012, 1)
    if H > 1 and v in (0, 2): p.cyl(dark, (0, H - .14, .0), .012, .2, rot=(90, 0, 0), seg=8); p.cyl(dark, (0, H - .12, .16), .03, .1, rot=(150, 0, 0), seg=12); p.ball(lampg, (0, H - .21, .2), .024, seg=10)
def f_ware(p, H, v):       # shipping containers, stacked
    n = max(1, round(H / .7)); h = H / n
    for k in range(n):
        y = k * h; m = tint; p.box(m, (0, y + h / 2, -.06), (1, h - .02, .08), .005, 1)
        for i in range(8): p.box(m, (-.4375 + i * .125, y + h / 2, -.012), (.062, h - .13, .04), .012, 1)
        for yy in (y + .035, y + h - .035): p.box(steelm if k % 2 else dark, (0, yy, .0), (1, .055, .07), .01, 1)
        if v == 1: [p.cyl(steelm, (s * .12, y + .06, .035), .013, h - .12, seg=6) for s in (-1, 1)]; p.box(steelm, (0, y + h * .4, .04), (.3, .03, .03), .006, 1)
        if v == 2: p.box(yell, (.3, y + h * .55, .012), (.2, .16, .02), .004, 1)
def f_market(p, H, v):     # pale hewn stone
    slab(p, stone2, H); r2 = random.Random(int(H * 10) + v); y = .0; j = 0
    while y < H - .06:
        h = min(r2.uniform(.15, .21), H - .04 - y); x = -.5
        while x < .5 - 1e-3:
            w = r2.uniform(.2, .36); w = .5 - x if .5 - x - w < .12 else w; p.box(tint, (x + w / 2, y + h / 2, .0), (w - .012, h - .012, .04 + r2.uniform(0, .025)), .016, 2); x += w
        y += h; j += 1
    p.box(stone, (0, H, -.01), (1, .07, .2), .02, 2)
    if H < 1 and v in (0, 1): stripes(p, H - .02, .03, .24, (red, teal)[v], cloth, 6)
    if H > 1 and v == 0:
        p.box(ink, (0, .5, .03), (.6, 1.0, .06), .01, 1); p.cyl(ink, (0, 1.0, .0), .3, .06, rot=(90, 0, 0), seg=28, bev=.005); p.torus(stone, (0, 1.0, .06), .33, .05, arc=(0, 180), seg=18, rs=8); [p.box(stone, (s * .33, .5, .04), (.1, 1.0, .1), .015, 2) for s in (-1, 1)]; p.box(teal, (0, .56, .045), (.54, 1.1, .05), .01, 1); [p.ball(gold, (x, .3 + k * .2, .075), .016, seg=8) for x in (-.18, .18) for k in range(4)]
    if H > 1 and v == 1: stripes(p, 1.3, .03, .42, tint, cloth, 6); p.box(ink, (0, .72, .03), (.8, .6, .04), .01, 1); p.box(wood, (0, .4, .15), (.9, .06, .3), .012, 2); [p.ball(rnd.choice((terra, yell, red, green)), (-.32 + i * .13, .47, .15 + (i % 2) * .08), .06, seg=10) for i in range(6)]
    if H > 2 and v == 2: pane(p, 0, 1.55, .36, .5, wood2, .05); p.torus(stone, (0, 1.8, .05), .22, .04, arc=(0, 180), seg=14, rs=6); foliage([(-.3, 2.05, .08, .16, .2, .1), (-.36, 1.7, .08, .1, .22, .08)], 90, .055, 'p')
def f_tower(p, H, v):
    slab(p, tint, H); p.box(gold, (0, .05, .012), (1, .1, .05), .012, 2); p.box(gold, (0, H - .01, -.01), (1, .06, .18), .015, 2); [p.box(navy, (s * .47, H / 2, .02), (.06, H - .15, .06), .012, 2) for s in (-1, 1)]
    if H < 1: p.box(glass, (0, .38, .006), (.82, .4, .025), .01, 1)
    elif v in (0, 1): p.box(glass, (0, H * .5, .006), (.8, H - .45, .025), .012, 1); p.box(gold, (0, H * .5, .02), (.8, .02, .02), .004, 1)
def f_dept(p, H, v):
    slab(p, white, H); p.box(steelm, (0, .05, .008), (1, .1, .04), .006, 1); p.box(steelm, (0, H, -.03), (1, .04, .13), .008, 1); [p.box(grey, (x, H / 2, .003), (.012, H - .14, .014), .002, 1) for x in (-.499, 0, .499)]
    if H < 1: p.box(tint, (0, .4, .006), (.94, .34, .02), .012, 1)
    elif v == 0: p.box(lampg, (0, H - .32, .012), (.7, .06, .03), .012, 1); p.box(tint, (0, 1.1, .01), (.7, .5, .02), .02, 2)
    elif v == 1: p.box(dark, (0, 1.3, .02), (.72, .44, .05), .02, 2); p.box(screen, (0, 1.3, .03), (.66, .38, .045), .01, 1); [p.box(ink, (-.22 + i * .11, 1.18 + i * .018, .055), (.05, .06 + i * .036, .006), .002, 1) for i in range(5)]
def f_roof(p, H, v): slab(p, tint, H, 0, -.08, .16); p.box(trim, (0, H, -.08), (1, .07, .26), .02, 2); p.box(stone, (0, .06, .01), (1, .12, .06), .012, 1)
def f_sheds(p, H, v):      # the harbour: tarred planks on a stone foot
    n = 7
    for i in range(n): p.box(tint, (-.5 + (i + .5) / n, .22 + (H - .22) / 2, -.03 + (i % 2) * .008), (1 / n - .008, H - .22, .07), .012, 1)
    r2 = random.Random(v); x = -.5
    while x < .499: w = r2.uniform(.2, .34); w = .5 - x if .5 - x - w < .12 else w; p.box(stone2, (x + w / 2, .11, .0), (w - .012, .21, .1), .025, 2); x += w
    p.box(wood2, (0, H, -.02), (1, .07, .2), .015, 2)
    if H < 1 and v == 0: p.torus(red, (0, .44, .06), .13, .04, seg=28); [p.torus(white, (0, .44, .06), .13, .042, arc=(a, a + 35), seg=6) for a in (0, 90, 180, 270)]
    if H < 1 and v == 1: p.tube(woodl, curve([(-.4, .55, .05), (-.2, .38, .08), (0, .52, .06), (.2, .36, .08), (.4, .55, .05)], 20), .018, 8)
    if H > 1 and v == 0: pane(p, 0, .9, .5, .5, white, .04)
    if H > 1 and v == 1: p.box(wood2, (0, .7, .02), (.62, 1.2, .06), .015, 2); [p.box(steelm, (-.05, y, .055), (.5, .05, .02), .008, 1) for y in (.4, 1.0)]; p.ball(steel, (.22, .7, .07), .03, seg=10)
    if H > 1 and v == 2: p.torus(steelm, (0, .9, .06), .16, .03, seg=24); [p.cap(steelm, (0, .9, .06), (cos(a) * .22, .9 + sin(a) * .22, .06), .018, seg=8) for a in [k * pi / 4 for k in range(8)]]
for n, f in dict(room=f_room, city=f_city, office=f_office, brick=f_brick, tile=f_tile, conc=f_conc, gallery=f_gallery, ware=f_ware, market=f_market, tower=f_tower, dept=f_dept, roof=f_roof, sheds=f_sheds).items(): fam(n, f)
# ---------------------------------------------------------------- doors (north face; the south side is an opening between posts)
def d_house(p): p.box(trim, (0, .8, -.02), (.86, 1.6, .14), .025, 2); p.box(tint, (0, .76, .03), (.7, 1.48, .08), .02, 2); p.box(glass, (0, 1.12, .045), (.46, .5, .07), .01, 1); [p.box(tint, (s * .15, .4, .075), (.22, .5, .02), .015, 2) for s in (-1, 1)]; p.ball(gold, (.27, .72, .1), .034, seg=12); p.box(stone, (0, .03, .16), (.9, .06, .32), .02, 2); p.box(lampg, (0, 1.72, .06), (.12, .16, .1), .03, 2); p.box(dark, (0, 1.82, .06), (.17, .04, .14), .012, 1)
def d_glass(p): p.box(steelm, (0, .8, -.02), (.94, 1.6, .12), .02, 2); [p.box(glass, (s * .215, .78, .02), (.4, 1.44, .08), .01, 1) for s in (-1, 1)]; [p.cyl(steel, (s * .05, .5, .1), .014, .6, seg=8) for s in (-1, 1)]; p.box(tint, (0, 1.66, .04), (.94, .2, .08), .02, 2); p.box(dark, (0, .012, .2), (.8, .024, .34), .008, 1)
def d_metal(p): p.box(dark, (0, .78, -.02), (.86, 1.56, .14), .02, 2); p.box(tint, (0, .75, .03), (.72, 1.46, .08), .015, 2); p.box(steelm, (0, .75, .08), (.6, .06, .04), .015, 2); p.box(glass, (0, 1.2, .04), (.3, .24, .08), .01, 1); [p.box(yell if i % 2 else ink, (-.3 + i * .1, .1, .072), (.1, .1, .01), 0) for i in range(7)]; p.box(lampg, (0, 1.7, .04), (.4, .1, .07), .02, 2)
def d_arch(p): p.box(ink, (0, .62, .0), (.76, 1.24, .1), .01, 1); p.cyl(ink, (0, 1.2, -.05), .38, .1, rot=(90, 0, 0), seg=30, bev=.005); p.torus(stone, (0, 1.2, .05), .43, .075, arc=(0, 180), seg=22, rs=8); [p.box(stone, (s * .43, .6, .04), (.15, 1.2, .16), .02, 2) for s in (-1, 1)]; p.box(stone, (0, .03, .16), (.95, .06, .3), .02, 2); p.box(lampg, (0, 1.02, .08), (.11, .15, .11), .03, 2); p.cyl(dark, (0, 1.1, .08), .008, .4, seg=5)
def d_gate(p): [(p.box(tint, (s * .45, .55, 0), (.14, 1.1, .16), .03, 3), p.ball(trim, (s * .45, 1.15, 0), .085, seg=14)) for s in (-1, 1)]
def d_mat(p): p.box(tint, (0, .012, 0), (.72, .024, .46), .01, 2); [p.box(cloth, (0, .026, -.16 + i * .32), (.62, .004, .03), 0) for i in range(2)]
for n, f in dict(house=d_house, glass=d_glass, metal=d_metal, arch=d_arch, posts=d_gate, mat=d_mat).items(): piece('door_' + n, f, .4)
# ---------------------------------------------------------------- indoors
def P(name, den=.3, ang=35):
    def w(f): piece(name, f, den, ang); return f
    return w
@P('bed')
def _(p): p.box(wood, (0, .16, 0), (.94, .2, .92), .04, 3); p.box(wood, (0, .4, -.45), (.96, .62, .08), .035, 3); p.box(cloth, (0, .31, .02), (.86, .16, .84), .06, 4); p.box(blue, (0, .35, .16), (.9, .15, .6), .06, 4); p.box(white, (0, .37, -.13), (.88, .13, .1), .04, 3); p.box(white, (-.2, .44, -.28), (.36, .13, .22), .06, 4, rot=(-14, 4, 0)); p.box(cloth, (.2, .44, -.28), (.36, .13, .22), .06, 4, rot=(-14, -5, 0))
@P('easel', 0)
def _(p): [p.tube(wood, [(s * .28, 0, .18), (s * .07, 1.12, -.06)], .022, 8) for s in (-1, 1)]; p.tube(wood, [(0, 0, -.34), (0, 1.12, -.07)], .022, 8); p.box(wood2, (0, .43, .13), (.66, .05, .1), .012, 2); p.box(white, (0, .76, .04), (.62, .58, .035), .008, 2, rot=(-12, 0, 0))
@P('mirror', 0)
def _(p): p.lathe(gold, (0, .8, -.06), [(0, 0), (.29, 0), (.31, .03), (.27, .07), (0, .07)], 40, sc=(1, 1.7), rot=(90, 0, 0)); p.lathe(glass, (0, .8, .0), [(0, 0), (.25, 0), (.24, .02), (0, .02)], 40, sc=(1, 1.8), rot=(90, 0, 0)); [p.box(gold, (s * .2, .12, .02), (.05, .28, .24), .015, 2) for s in (-1, 1)]
@P('noteboard', 0)
def _(p): p.box(woodl, (0, 1.2, .02), (.72, .56, .05), .02, 2); [p.box(m, (x, y, .055), (w, h, .01), .003, 1, rot=(0, 0, r)) for m, x, y, w, h, r in ((yell, -.18, 1.27, .18, .2, 5), (cloth, .1, 1.22, .24, .3, -4), (pink, -.17, 1.05, .16, .13, -7), (teal, .27, 1.35, .1, .1, 9))]; p.ball(red, (.1, 1.34, .07), .016, seg=8)
@P('fridge', 0)
def _(p):      # an old round-shouldered fridge, with the note that starts it all
    mint = M('mint', '#8fcfc2', .32); seam = M('seam', '#2f5f5c', .7); hb = lambda y, h: (p.cap(steel, (.265, y - h / 2, .355), (.265, y + h / 2, .355), .017, seg=12), [p.cap(steel, (.265, y + s * h / 2, .3), (.265, y + s * h / 2, .355), .015, seg=10) for s in (-1, 1)])
    p.box(mint, (0, .8, -.04), (.74, 1.44, .56), .085, 6); p.box(seam, (0, .78, .235), (.66, 1.32, .03), .03, 3)
    p.box(mint, (0, .6, .275), (.72, .98, .08), .035, 5); p.box(mint, (0, 1.3, .275), (.72, .38, .08), .035, 5); hb(.86, .3); hb(1.27, .13)
    p.box(ink, (0, .06, -.02), (.62, .1, .48), .02, 2); [p.cyl(dark, (s * .27, 0, z), .035, .08, seg=12) for s in (-1, 1) for z in (.14, -.2)]
    p.box(steel, (-.2, 1.36, .318), (.17, .035, .012), .006, 2)
    p.box(M('paper', '#fff2bf', .85), (-.07, .84, .319), (.31, .37, .007), .003, 1, rot=(0, 0, 4)); p.ball(red, (-.08, 1.0, .33), .03, seg=16)
    [p.box(ink, (-.075 + dx, .94 - i * .052, .3245), (w, .012, .003), 0, rot=(0, 0, 4)) for i, (w, dx) in enumerate(((.2, 0), (.23, 0), (.17, .02), (.21, 0)))]; p.torus(red, (-.03, .715, .325), .042, .006, seg=24, rs=6); p.torus(red, (-.026, .718, .325), .05, .005, seg=24, rs=6); p.box(ink, (-.03, .716, .3245), (.035, .014, .003), 0)
    p.box(cloth, (.13, .44, .319), (.22, .17, .006), .003, 1, rot=(0, 0, -7)); p.box(blue, (.13, .465, .3235), (.17, .06, .003), 0, rot=(0, 0, -7)); p.box(green, (.127, .415, .3235), (.17, .04, .003), 0, rot=(0, 0, -7)); p.ball(yell, (.16, .49, .325), .019, seg=12); p.ball(teal, (.125, .52, .33), .022, seg=14)
    p.ball(yell, (-.25, 1.2, .325), .024, seg=14); p.ball(pink, (-.19, 1.22, .325), .019, seg=14); p.box(blue, (.1, 1.2, .325), (.045, .045, .02), .008, 2, rot=(0, 0, 14))
    p.lathe(terra, (-.16, 1.52, -.05), [(0, 0), (.075, 0), (.1, .13), (.105, .15), (.085, .15), (0, .13)], 24); foliage([(-.16, 1.76, -.05, .14, .13, .14)], 120, .05, 'g')
    p.box(M('cereal', '#f0a03c', .7), (.16, 1.655, -.06), (.17, .27, .08), .008, 1, rot=(0, -12, 0)); p.box(cloth, (.163, 1.665, -.018), (.11, .1, .008), .002, 1, rot=(0, -12, 0))
@P('desk')
def _(p):
    p.box(woodl, (0, .4, 0), (.94, .05, .58), .015, 2); [p.box(steelm, (s * .43, .19, 0), (.04, .38, .5), .01, 1) for s in (-1, 1)]; p.box(dark, (0, .62, -.13), (.42, .28, .035), .015, 2); p.box(screen, (0, .625, -.108), (.38, .235, .01), .004, 1); p.box(dark, (0, .45, -.14), (.05, .1, .05), .01, 1); p.box(dark, (0, .432, -.13), (.18, .015, .12), .005, 1); p.box(white, (0, .435, .1), (.34, .02, .12), .006, 1); p.box(cloth, (.33, .435, .06), (.16, .03, .21), .003, 1, rot=(0, 8, 0)); p.lathe(red, (-.34, .425, .05), [(0, 0), (.035, 0), (.038, .08), (.03, .08), (0, .02)], 14)
@P('chair')
def _(p): p.box(tint, (0, .27, 0), (.32, .06, .32), .03, 3); p.box(tint, (0, .48, .15), (.3, .32, .05), .025, 3, rot=(8, 0, 0)); p.cyl(dark, (0, .06, 0), .025, .2, seg=8); [p.cap(dark, (0, .06, 0), (cos(a) * .17, .03, sin(a) * .17), .016, seg=6) for a in [k * math.tau / 5 for k in range(5)]]
@P('printer')
def _(p): p.box(white, (0, .26, 0), (.62, .52, .5), .05, 3); p.box(grey, (0, .55, -.03), (.6, .1, .44), .04, 3); p.box(ink, (0, .4, .245), (.46, .05, .03), .008, 1); p.box(cloth, (0, .385, .3), (.34, .012, .2), .002, 1, rot=(14, 0, 0)); p.box(screen, (.19, .62, .1), (.14, .012, .09), .004, 1); p.box(grey, (0, .14, .25), (.5, .16, .02), .01, 1); p.box(cloth, (-.05, .63, -.05), (.32, .05, .24), .004, 1, rot=(0, 6, 0)); p.box(red, (-.24, .605, .12), (.05, .02, .05), .005, 1)
@P('plant')
def _(p):
    p.lathe(white, (0, 0, 0), [(0, 0), (.13, 0), (.17, .26), (.18, .28), (.15, .28), (0, .25)], 22)
    for i in range(11):
        a = i * 2.4; r = .16 + .1 * (i % 3) / 2; h = .72 + .16 * ((i * 7) % 5) / 4; p.tube(M('lf', '#3d8f4d', .6), curve([(0, .24, 0), (cos(a) * r * .5, h * .8, sin(a) * r * .5), (cos(a) * r * 1.5, h, sin(a) * r * 1.5), (cos(a) * r * 2.1, h * .82, sin(a) * r * 2.1)], 9), .034, 5, taper=[.3, .5, .8, 1.1, 1.3, 1.3, 1.1, .8, .45, .1])
@P('palmpot', 0)
def _(p): p.box(tint, (0, .16, 0), (.36, .32, .36), .03, 3); p.tube(wood2, curve([(0, .3, 0), (.02, .5, 0), (-.01, .7, 0)], 6), .03, 7); foliage([(0, .86, 0, .28, .26, .28)], 190, .075, 'g')
@P('cooler')
def _(p): p.box(white, (0, .32, 0), (.32, .64, .32), .04, 3); p.lathe(mat('glassy', '#7fb2c9', .08), (0, .64, 0), [(0, 0), (.06, 0), (.13, .06), (.13, .3), (.11, .34), (0, .35)], 22); p.box(red, (-.06, .5, .165), (.05, .05, .03), .01, 1); p.box(blue, (.06, .5, .165), (.05, .05, .03), .01, 1); p.box(grey, (0, .38, .17), (.2, .03, .06), .008, 1)
@P('vending')
def _(p): p.box(red, (0, .68, -.02), (.72, 1.36, .5), .05, 3); p.box(ink, (-.08, .82, .235), (.46, .86, .02), .012, 1); [p.box(rnd.choice((yell, teal, pink, green, cloth, blue)), (-.25 + i * .085, .5 + j * .2, .24), (.055, .11, .03), .01, 1) for j in range(4) for i in range(5)]; [p.box(steel, (-.08, .425 + j * .2, .245), (.44, .012, .03), .002, 1) for j in range(4)]; p.box(lampg, (0, 1.3, .235), (.6, .08, .02), .01, 1); p.box(screen, (.26, .95, .24), (.1, .1, .02), .005, 1); p.box(ink, (0, .2, .235), (.5, .13, .02), .01, 1)
@P('cabinet')
def _(p): p.box(tint, (0, .42, 0), (.44, .84, .44), .02, 2); [(p.box(tint, (0, .16 + i * .26, .222), (.38, .23, .02), .01, 1), p.box(steel, (0, .2 + i * .26, .24), (.12, .02, .02), .006, 1)) for i in range(3)]; p.box(cloth, (.05, .855, 0), (.26, .03, .3), .004, 1, rot=(0, 8, 0))
@P('bookcase')
def _(p):
    p.box(wood, (0, .62, -.1), (.92, 1.24, .28), .02, 2)
    for j in range(3): p.box(ink, (0, .27 + j * .38, .03), (.82, .32, .03), .005, 1); [p.box(rnd.choice((red, teal, yell, green, navy, cloth, purple)), (-.35 + i * .078, .12 + j * .38 + h / 2, .035), (.062, h, .1), .006, 1) for i in range(10) for h in [rnd.uniform(.18, .28)] if rnd.random() < .9]
@P('sofa')
def _(p): p.box(tint, (0, .2, 0), (.94, .24, .56), .07, 4); p.box(tint, (0, .42, -.22), (.94, .42, .18), .07, 4); [p.box(tint, (s * .42, .33, .02), (.15, .3, .54), .06, 4) for s in (-1, 1)]; p.box(cloth, (-.18, .4, -.08), (.26, .24, .08), .05, 3, rot=(-18, 0, 10))
@P('table')
def _(p): p.cyl(tint, (0, .4, 0), .4, .05, seg=36); p.cyl(dark, (0, .03, 0), .04, .38, seg=12); p.cyl(dark, (0, 0, 0), .2, .035, seg=24); p.lathe(cloth, (.13, .45, .05), [(0, 0), (.05, 0), (.06, .07), (.05, .07), (0, .02)], 16); p.box(cloth, (-.12, .455, -.04), (.2, .01, .26), .002, 1, rot=(0, 20, 0))
@P('coffee')
def _(p): p.box(wood, (0, .3, 0), (.7, .6, .5), .03, 2); p.box(ink, (0, .8, -.03), (.42, .4, .34), .05, 3); p.box(steel, (0, .72, .14), (.3, .2, .02), .01, 1); p.box(screen, (0, .93, .145), (.16, .07, .01), .004, 1); p.lathe(cloth, (0, .62, .14), [(0, 0), (.04, 0), (.05, .07), (.042, .07), (0, .015)], 16); [p.lathe(cloth, (.25, .6 + i * .035, .08), [(0, 0), (.035, 0), (.045, .06), (.038, .06), (0, .01)], 12) for i in range(4)]
@P('rack')
def _(p):
    for x in (-.45, .45):
        for z in (-.2, .2): p.box(blue, (x, .7, z), (.05, 1.4, .05), .008, 1)
    for j in range(3):
        p.box(M('orange', '#e8782d', .5), (0, .12 + j * .46, .2), (.92, .06, .04), .006, 1); p.box(M('orange', '#e8782d', .5), (0, .12 + j * .46, -.2), (.92, .06, .04), .006, 1); p.box(woodl, (0, .16 + j * .46, 0), (.9, .025, .46), .004, 1)
        x = -.4
        while x < .3: w = rnd.uniform(.16, .3); h = rnd.uniform(.14, .3); p.box(rnd.choice((woodl, wood, M('card', '#c89a63', .9))), (x + w / 2, .175 + j * .46 + h / 2, rnd.uniform(-.04, .04)), (w - .02, h, .32), .01, 1); x += w
@P('boxes')
def _(p): c = M('card', '#c89a63', .9); p.box(c, (-.16, .17, .02), (.42, .34, .4), .015, 1, rot=(0, 6, 0)); p.box(c, (.24, .13, .06), (.3, .26, .3), .015, 1, rot=(0, -12, 0)); p.box(c, (-.1, .46, 0), (.3, .24, .28), .015, 1, rot=(0, 22, 0)); p.box(cloth, (-.16, .345, .02), (.07, .005, .4), 0, 1, rot=(0, 6, 0)); p.box(red, (.24, .15, .212), (.12, .08, .006), 0, 1, rot=(0, -12, 0))
@P('pallet')
def _(p): [p.box(woodl, (0, .15, -.36 + i * .18), (.88, .03, .13), .008, 1) for i in range(5)]; [p.box(wood, (x, .07, 0), (.1, .12, .84), .01, 1) for x in (-.38, 0, .38)]; [p.box(woodl, (0, .015, z), (.88, .025, .1), .006, 1) for z in (-.34, 0, .34)]
@P('crate', .14)
def _(p):
    p.box(woodl, (0, .39, 0), (.74, .74, .74), .02, 2)
    for y in (.06, .72): [p.box(wood, (0, y, s * .375), (.8, .1, .05), .012, 1) for s in (-1, 1)]; [p.box(wood, (s * .375, y, 0), (.05, .1, .8), .012, 1) for s in (-1, 1)]
    for sx in (-1, 1):
        for sz in (-1, 1): p.box(wood, (sx * .365, .39, sz * .365), (.09, .74, .09), .012, 1)
    p.box(wood, (0, .39, .385), (.09, .86, .03), .01, 1, rot=(0, 0, 45)); p.box(wood, (0, .775, 0), (.09, .03, .9), .01, 1, rot=(0, 45, 0)); p.box(red, (.18, .24, .39), (.13, .1, .01), .003, 1)
@P('elev_frame')
def _(p): p.box(steelm, (0, .86, -.06), (1, 1.72, .1), .01, 1); p.box(ink, (0, .74, .0), (.78, 1.46, .05), .01, 1); [p.box(steel, (s * .43, .78, .04), (.09, 1.56, .12), .015, 2) for s in (-1, 1)]; p.box(steel, (0, 1.56, .04), (.95, .13, .12), .015, 2); p.box(dark, (0, 1.57, .1), (.26, .08, .02), .01, 1)
@P('elev_door')
def _(p): p.box(steel, (0, .74, .02), (.38, 1.44, .035), .008, 1); [p.box(steelm, (-.1 + i * .1, .74, .04), (.012, 1.3, .006), .002, 1) for i in range(3)]
@P('bust')
def _(p): p.box(white, (0, .3, 0), (.36, .6, .36), .015, 2); p.box(stone, (0, .61, 0), (.42, .05, .42), .015, 2); p.lathe(tint, (0, .63, 0), [(0, 0), (.1, 0), (.06, .06), (.07, .1), (.19, .15), (.2, .2), (.09, .27), (.07, .33), (0, .34)], 26, sc=(1, .7)); p.ball(tint, (0, 1.05, .01), (.115, .145, .13), seg=22); p.ball(tint, (0, 1.03, .135), (.025, .04, .03), seg=10)
@P('mobile', 0)
def _(p): p.cyl(dark, (0, 0, 0), .22, .05, seg=28); p.tube(dark, curve([(0, .04, 0), (.05, .6, 0), (-.05, 1.05, 0), (.2, 1.3, 0)], 16), .02, 8); [p.ball(m, q, r, seg=18) for m, q, r in ((red, (.2, 1.22, 0), .12), (yell, (-.16, .85, .05), .09), (blue, (.16, .55, .03), .11))]; p.tube(dark, curve([(-.02, .95, 0), (-.16, .97, .03), (-.16, .85, .05)], 8), .01, 6)
@P('stanchion', 0)
def _(p): [(p.cyl(gold, (x, 0, 0), .11, .035, seg=22), p.cyl(gold, (x, .02, 0), .02, .55, seg=10), p.ball(gold, (x, .6, 0), .038, seg=14)) for x in (-.5,)]; p.tube(red, curve([(-.5, .52, 0), (-.25, .4, 0), (0, .36, 0), (.25, .4, 0), (.5, .52, 0)], 16), .026, 9)
@P('podium')
def _(p): p.box(wood2, (0, .36, 0), (.6, .72, .42), .03, 3); p.box(wood, (0, .75, .02), (.74, .07, .52), .025, 3, rot=(8, 0, 0)); p.box(gold, (0, .4, .215), (.34, .34, .02), .012, 2); p.cap(wood, (-.1, .84, .04), (.1, .84, .04), .05, seg=16); p.cap(wood, (0, .84, .04), (.2, .82, .16), .014, seg=8)
@P('vat')
def _(p): p.lathe(steel, (0, 0, 0), [(0, 0), (.34, 0), (.38, .05), (.4, .42), (.42, .45), (.38, .46), (.36, .4), (0, .4)], 40); p.lathe(tint, (0, .37, 0), [(0, 0), (.36, 0), (.36, .02), (0, .035)], 36); p.torus(steelm, (0, .24, 0), .4, .016, flat=True, seg=40, rs=6); p.lathe(tint, (.18, .16, .345), [(0, 0), (.035, 0), (.045, .06), (.03, .2), (0, .22)], 10, sc=(1, .4)); p.tube(wood, [(-.1, .38, .02), (-.3, .92, -.1)], .024, 8)
@P('gate_frame')
def _(p): [p.box(gold, (s * .46, .8, 0), (.08, 1.6, .16), .02, 2) for s in (-1, 1)]; p.box(gold, (0, 1.6, 0), (1, .1, .18), .02, 2)
@P('tapebar', 0)
def _(p): [(p.cyl(dark, (s * .42, 0, 0), .11, .04, seg=18), p.cyl(steelm, (s * .42, .03, 0), .022, .62, seg=10), p.ball(red, (s * .42, .67, 0), .036, seg=12)) for s in (-1, 1)]; [p.box(red if i % 2 else cloth, (-.35 + i * .1, .54 - .05 * sin((i + .5) / 8 * pi), 0), (.1, .09, .012), 0, 1) for i in range(8)]
@P('barrier', 0)
def _(p):
    [p.box(M('orange', '#e8782d', .5) if i % 2 == 0 else cloth, (-.36 + i * .18, .5, 0), (.18, .18, .05), 0, 1) for i in range(5)]
    for s in (-1, 1): p.box(steelm, (s * .36, .26, 0), (.05, .52, .05), .01, 1); p.box(steelm, (s * .36, .03, 0), (.06, .05, .42), .01, 1); p.lathe(M('orange', '#e8782d', .5), (s * .3, 0, .32), [(0, 0), (.12, 0), (.12, .02), (.075, .025), (.02, .3), (0, .3)], 18); p.lathe(cloth, (s * .3, .11, .32), [(0, 0), (.06, 0), (.047, .07), (0, .07)], 18)
    p.ball(lampg, (0, .64, 0), .05, seg=14)
@P('can', 0)
def _(p): p.lathe(steel, (0, 0, 0), [(0, 0), (.17, 0), (.18, .015), (.17, .03), (.17, .34), (.185, .355), (.18, .375), (.15, .375), (.15, .33), (0, .33)], 32); p.lathe(tint, (0, .06, 0), [(0, 0), (.176, 0), (.176, .21), (0, .21)], 32); p.lathe(tint, (0, .32, 0), [(0, 0), (.152, 0), (.152, .02), (0, .03)], 28); [p.cap(tint, (.17 * cos(a), .34, .17 * sin(a)), (.178 * cos(a), .34 - l, .178 * sin(a)), .024, .03, seg=10) for a, l in ((1.2, .16), (1.55, .1), (1.9, .2))]; p.torus(steelm, (0, .36, 0), .185, .009, rot=(0, 0, 0), arc=(10, 170), seg=18, rs=6)
# ---------------------------------------------------------------- outdoors
@P('bench', 0)
def _(p):
    [p.box(wood, (0, .3, -.1 + i * .1), (.94, .035, .08), .012, 2) for i in range(4)]; [p.box(wood, (0, .45 + i * .11, -.17 - i * .02), (.94, .08, .03), .012, 2, rot=(-12, 0, 0)) for i in range(2)]
    for s in (-1, 1): p.tube(dark, curve([(s * .38, 0, .2), (s * .38, .28, .19), (s * .38, .28, -.12), (s * .38, .62, -.22)], 14), .022, 8); p.tube(dark, [(s * .38, .28, -.1), (s * .38, 0, -.18)], .022, 8)
@P('bin', 0)
def _(p): p.lathe(green, (0, 0, 0), [(0, 0), (.13, 0), (.16, .44), (.175, .45), (.175, .49), (.1, .56), (0, .57)], 20); p.box(ink, (0, .42, .16), (.16, .07, .02), .01, 1)
@P('lamp', 0)
def _(p): p.lathe(dark, (0, 0, 0), [(0, 0), (.12, 0), (.12, .05), (.08, .1), (.05, .2), (.032, .3), (.026, 1.75), (0, 1.76)], 16); p.lathe(lampg, (0, 1.76, 0), [(0, 0), (.06, 0), (.1, .06), (.1, .2), (.06, .24), (0, .24)], 18); p.lathe(dark, (0, 2.0, 0), [(0, 0), (.13, 0), (.05, .07), (.015, .12), (0, .12)], 18)
@P('spot', 0)
def _(p): p.cyl(dark, (0, 0, 0), .12, .03, seg=18); p.cyl(dark, (0, .02, 0), .014, 1.1, seg=8); p.lathe(yell, (0, 1.12, .05), [(0, 0), (.05, 0), (.1, .14), (0, .14)], 18, rot=(65, 0, 0)); p.ball(lampg, (0, 1.17, .16), (.08, .08, .03), seg=14)
def tree(h, k, tone, n, core):
    def f(p):
        p.tube(wood2, curve([(0, 0, 0), (.03, h * .4, .02), (-.03, h * .8, 0), (.02, h * 1.15, 0)], 10), .1 * k, 9, taper=[1.5, 1.2, 1.05, 1, .95, .9, .86, .82, .78, .7, .6])
        for a in range(4): t = a * 1.7 + .4; p.tube(wood2, curve([(0, h * .75, 0), (cos(t) * .2, h * .95, sin(t) * .2), (cos(t) * .42 * k, h * 1.2, sin(t) * .42 * k)], 5), .045 * k, 6, taper=[1, .95, .85, .7, .6, .5])
        b = [(0, h * 1.5, 0, .6 * k, .48 * k, .58 * k)] + [(cos(t) * .44 * k, h * 1.28 + .12 * sin(t * 2.3), sin(t) * .4 * k, .44 * k, .36 * k, .42 * k) for t in (0, 1.25, 2.5, 3.8, 5.0)]
        for c in b: p.ball(M('core_' + tone, core, .95), c[:3], tuple(v * .8 for v in c[3:]), seg=12)
        foliage(b, n, .082 * k, tone)
    return f
piece('tree_a', tree(1.15, .8, 'g', 1000, '#2c5a22'), 0); piece('tree_b', tree(1.4, .9, 'd', 1100, '#1f4a26'), 0); piece('tree_c', tree(.95, .72, 'b', 800, '#4a5220'), 0)
def hedge(tone, fl, seed):
    def f(p):
        p.box(M('core_d', '#2c5f2c', .95), (0, .3, 0), (.94, .6, .94), .16, 4); r2 = random.Random(seed); b = [(x + r2.uniform(-.05, .05), .42 + r2.uniform(-.05, .08), z + r2.uniform(-.05, .05), .3, .3, .3) for x in (-.27, .27) for z in (-.27, .27)] + [(x, .2, z, .2, .24, .2) for x in (-.36, 0, .36) for z in (.38, -.38)] + [(x, .2, 0, .18, .24, .24) for x in (-.4, .4)]
        foliage(b, 900, .085, tone)
        if fl: foliage(b[:4], 34, .06, fl)
    return f
piece('hedge_0', hedge('d', None, 1), 0); piece('hedge_1', hedge('g', 'p', 2), 0); piece('hedge_2', hedge('d', 'w', 3), 0)
@P('bush', 0)
def _(p): foliage([(0, .2, 0, .3, .24, .26), (.2, .14, .06, .2, .16, .18), (-.2, .15, -.02, .2, .17, .18)], 260, .07, 'g'); foliage([(0, .26, 0, .3, .22, .26)], 22, .055, 'y')
@P('flowers', 0)
def _(p):
    foliage([(0, .06, 0, .36, .08, .34)], 60, .06, 'g')
    for i in range(9): a = i * 2.4; r = .08 + .03 * i; x, z = cos(a) * r, sin(a) * r; h = rnd.uniform(.16, .28); p.tube(M('stem', '#4a8a3a'), [(x, 0, z), (x + .01, h, z)], .008, 5); m = (pink, yell, cloth, purple)[i % 4]; [p.ball(m, (x + cos(b) * .032, h, z + sin(b) * .032), (.026, .012, .026), seg=8) for b in [k * math.tau / 5 for k in range(5)]]; p.ball(yell, (x, h + .008, z), .017, seg=8)
@P('mushroom', 0)
def _(p): [(p.lathe(cloth, (x, 0, z), [(0, 0), (.035 * k, 0), (.028 * k, .12 * k), (0, .13 * k)], 12), p.lathe(red, (x, .1 * k, z), [(0, 0), (.1 * k, 0), (.095 * k, .035 * k), (.06 * k, .08 * k), (0, .1 * k)], 18), [p.ball(cloth, (x + cos(a) * .055 * k, .165 * k, z + sin(a) * .055 * k), .014 * k, seg=6) for a in (0, 2, 4)]) for x, z, k in ((0, 0, 1.1), (.13, .08, .7), (-.1, .1, .55))]
@P('fountain', .2)
def _(p):
    p.lathe(stone, (0, 0, 0), [(0, 0), (.92, 0), (.95, .06), (.9, .1), (.88, .3), (.95, .34), (.95, .4), (.82, .4), (.8, .3), (0, .28)], 56, sc=(1, .72)); p.lathe(mat('glassy', '#7fb2c9', .08), (0, .3, 0), [(0, 0), (.81, 0), (.81, .02), (0, .03)], 48, sc=(1, .72)); p.lathe(stone, (0, .28, 0), [(0, 0), (.16, 0), (.1, .1), (.08, .4), (.13, .46), (.34, .54), (.38, .62), (.33, .62), (.1, .55), (.07, .62), (.05, .82), (.1, .9), (.07, .98), (0, 1.0)], 32)
@P('planter', 0)
def _(p): p.box(stone, (0, .15, 0), (.84, .3, .36), .035, 3); foliage([(-.2, .36, 0, .22, .16, .17), (.2, .36, 0, .22, .16, .17)], 170, .06, 'g'); foliage([(0, .42, 0, .38, .14, .16)], 60, .05, 'p')
@P('bike', 0)
def _(p):
    for x in (-.32, .32): p.torus(ink, (x, .22, 0), .2, .022, seg=30, rs=8); p.torus(steel, (x, .22, 0), .18, .006, seg=24, rs=5); [p.tube(steel, [(x, .22, 0), (x + cos(a) * .18, .22 + sin(a) * .18, 0)], .003, 4) for a in [k * pi / 4 for k in range(8)]]
    for a, b in (((-.32, .22), (-.1, .24)), ((-.1, .24), (-.17, .52)), ((-.32, .22), (-.17, .5)), ((-.17, .48), (.24, .5)), ((-.1, .24), (.24, .48)), ((.32, .22), (.22, .62))): p.tube(tint, [(a[0], a[1], 0), (b[0], b[1], 0)], .017, 8)
    p.box(ink, (-.18, .56, 0), (.18, .04, .1), .018, 3); p.tube(dark, curve([(.2, .62, -.17), (.24, .64, -.08), (.23, .63, 0), (.24, .64, .08), (.2, .62, .17)], 10), .013, 7); p.box(woodl, (.36, .5, 0), (.18, .14, .2), .02, 2)
@P('dep_board', 0)
def _(p): [p.cyl(dark, (s * .4, 0, 0), .03, 1.1, seg=10) for s in (-1, 1)]; p.box(dark, (0, 1.05, 0), (1.06, .62, .14), .03, 3); p.box(ink, (0, 1.05, .07), (.96, .52, .01), .01, 1)
@P('train', .3)
def _(p):              # a tram standing in the station, three tiles long
    p.box(tint, (0, .72, 0), (2.9, 1.1, .86), .16, 6); p.box(cloth, (0, .5, 0), (2.92, .14, .88), .03, 2); p.box(steelm, (0, .14, 0), (2.7, .16, .7), .03, 2); [p.box(glass, (-1.05 + i * .53, .92, .425), (.42, .42, .04), .03, 3) for i in range(5)]; p.box(dark, (0, 1.29, 0), (2.4, .1, .5), .03, 2); [p.box(lampg, (s * 1.455, .5, .24), (.03, .09, .12), .015, 2) for s in (-1, 1)]; [p.cyl(ink, (x, .12, .3), .12, .08, rot=(90, 0, 0), seg=20) for x in (-1.0, -.7, .7, 1.0)]; p.tube(dark, [(-.3, 1.32, 0), (.1, 1.6, 0), (.4, 1.62, 0)], .02, 6)
@P('hole', 0)
def _(p):
    p.lathe(ink, (0, .004, 0), [(0, 0), (.36, 0), (.36, .012), (0, .012)], 32, sc=(1, .86))
    for i in range(13): a = i / 13 * math.tau; rock(p, rockm, i + 3, (.11, .09, .1), (cos(a) * .42, .04, sin(a) * .36), .2, 60)
@P('manhole', 0)
def _(p): p.lathe(ink, (0, .004, 0), [(0, 0), (.34, 0), (.34, .012), (0, .012)], 32); p.torus(steelm, (0, .025, 0), .37, .035, flat=True, seg=40, rs=8); p.cyl(steelm, (.3, .02, -.3), .3, .035, seg=30, rot=(0, 0, 12))
@P('ladder', 0)
def _(p): [p.box(yell, (s * .22, .5, .04), (.05, 1.04, .05), .01, 1) for s in (-1, 1)]; [p.cyl(yell, (-.22, .1 + i * .2, .05), .02, .44, rot=(0, 0, -90), seg=8) for i in range(5)]
@P('holds', 0)
def _(p): [p.ball((pink, blue, yell, green, red, purple)[i % 6], (x, y, .05), (.075, .05, .06), rot=(0, 0, i * 40), seg=10) for i, (x, y) in enumerate(((-.25, .15), (.18, .3), (-.1, .5), (.28, .62), (-.3, .78), (.05, .92)))]
@P('raft', .3)
def _(p): [p.cap(wood, (-.33 + i * .165, .06, -.46), (-.33 + i * .165, .06, .46), .082, seg=12) for i in range(5)]; [p.box(m, (0, .145, z), (.86, .02, .12), .006, 1) for m, z in ((pink, -.28), (blue, 0), (yell, .28))]; [p.tube(cloth, [(-.4, .15, z), (.4, .15, z)], .014, 6) for z in (-.38, .38)]
@P('buoy', 0)
def _(p): p.lathe(red, (0, -.1, 0), [(0, 0), (.24, .0), (.3, .12), (.26, .26), (.12, .34), (.09, .7), (0, .7)], 28); p.lathe(white, (0, .3, 0), [(0, 0), (.115, 0), (.1, .14), (0, .14)], 24); p.ball(lampg, (0, .64, 0), .07, seg=14)
@P('barrel', 0)
def _(p): p.lathe(tint, (0, 0, 0), [(0, 0), (.19, 0), (.225, .12), (.235, .28), (.225, .44), (.19, .56), (.17, .56), (.17, .53), (0, .53)], 28); [p.torus(steelm, (0, y, 0), r, .013, flat=True, seg=32, rs=6) for y, r in ((.1, .222), (.46, .222))]
@P('bollard', 0)
def _(p): p.lathe(dark, (0, 0, 0), [(0, 0), (.16, 0), (.16, .04), (.09, .08), (.08, .24), (.14, .3), (.14, .36), (.08, .4), (0, .4)], 22); p.torus(woodl, (0, .15, 0), .11, .03, flat=True, seg=24, rs=8)
@P('ropecoil', 0)
def _(p): [p.torus(woodl, (0, .03 + i * .045, 0), .2 - i * .018, .028, flat=True, seg=28, rs=8) for i in range(3)]
@P('boat', .3)
def _(p):
    def b(q): q.ball(tint, (0, .34, 0), (.4, .34, .95), seg=30)
    def c(q): q.ball(tint, (0, .5, 0), (.33, .34, .86), seg=26); q.box(tint, (0, .85, 0), (2, .8, 3), 0)
    fuse(p, tint, b, .03, 2, 1300, cut=c, resmooth=1); p.torus(white, (0, .45, 0), .39, .03, sc=(1, 2.36), flat=True, seg=44, rs=8); [p.box(wood, (0, .36, z), (.6, .035, .16), .01, 1) for z in (-.35, .2)]
@P('lighthouse', .3)
def _(p):
    prof = [(.62, 0), (.36, 3.4)]
    for i in range(6): a, b = i / 6, (i + 1) / 6; r = lambda k: .62 - .26 * k; p.lathe(red if i % 2 else white, (0, a * 3.4, 0), [(0, 0), (r(a), 0), (r(b), 3.4 / 6), (0, 3.4 / 6)], 36)
    p.cyl(dark, (0, 3.4, 0), .52, .07, seg=36); p.torus(dark, (0, 3.66, 0), .49, .014, flat=True, seg=36, rs=6); [p.cyl(dark, (cos(a) * .49, 3.45, sin(a) * .49), .01, .22, seg=5) for a in [k * math.tau / 14 for k in range(14)]]; p.lathe(lampg, (0, 3.47, 0), [(0, 0), (.24, 0), (.24, .5), (0, .5)], 24); [p.cyl(dark, (cos(a) * .25, 3.47, sin(a) * .25), .012, .5, seg=5) for a in [k * math.tau / 8 for k in range(8)]]; p.lathe(red, (0, 3.97, 0), [(0, 0), (.34, 0), (.3, .08), (.1, .3), (.03, .38), (0, .5)], 28); p.box(wood2, (0, .35, .6), (.34, .7, .06), .02, 2); [p.box(glass, (0, y, z), (.16, .24, .05), .02, 2) for y, z in ((1.4, .515), (2.4, .44))]
@P('crane', .5)
def _(p):
    for sx in (-1, 1):
        for sz in (-1, 1): p.box(yell, (sx * .6, 1.4, sz * .5), (.12, 2.8, .12), .015, 1)
    for y in (.9, 1.8, 2.7): [p.box(yell, (0, y, s * .5), (1.3, .08, .08), .01, 1) for s in (-1, 1)]; [p.box(yell, (s * .6, y, 0), (.08, .08, 1.0), .01, 1) for s in (-1, 1)]
    p.box(red, (0, 3.0, 0), (.7, .5, .6), .05, 3); p.box(glass, (.2, 3.05, .29), (.3, .26, .04), .02, 2); p.box(yell, (1.3, 3.2, 0), (3.6, .14, .18), .015, 1); [p.box(yell, (-.3 + i * .4, 3.34, 0), (.03, .3, .14), .005, 1, rot=(0, 0, 40 if i % 2 else -40)) for i in range(8)]; p.cyl(ink, (2.7, 1.7, 0), .012, 1.45, seg=5); p.torus(steelm, (2.7, 1.6, 0), .09, .025, arc=(-200, 60), seg=14, rs=7)
@P('stall', .3)
def _(p):
    p.box(wood, (0, .38, .1), (.94, .06, .56), .012, 2); p.box(wood2, (0, .19, .1), (.86, .36, .46), .015, 1); [p.cyl(wood, (sx * .44, 0, sz), .022, 1.35 - (.12 if sz > 0 else 0), seg=8) for sx in (-1, 1) for sz in (-.26, .36)]; stripes(p, 1.3, -.32, .76, tint, cloth, 6)
    for k in range(3): p.box(woodl, (-.3 + k * .3, .46, .12), (.27, .1, .4), .012, 1); m = (terra, yell, green)[k]; [p.ball(m, (-.3 + k * .3 + (i % 3 - 1) * .075, .53, -.0 + (i // 3) * .09), .045, seg=9) for i in range(9)]
@P('spices', 0)
def _(p): [(p.lathe(woodl, (x, 0, z), [(0, 0), (.13, 0), (.15, .2), (.13, .2), (0, .17)], 18), p.lathe(m, (x, .17, z), [(0, 0), (.13, 0), (.05, .13), (0, .15)], 18)) for m, x, z in ((red, -.24, .05), (yell, .06, -.1), (terra, .3, .1), (green, 0, .24))]
@P('jar', 0)
def _(p): p.lathe(tint, (0, 0, 0), [(0, 0), (.12, 0), (.2, .18), (.21, .32), (.12, .48), (.09, .52), (.13, .58), (.1, .58), (.07, .5), (0, .48)], 26); p.lathe(terra, (.27, 0, .1), [(0, 0), (.07, 0), (.12, .1), (.12, .18), (.06, .27), (.08, .31), (0, .29)], 20)
@P('lanterns', 0)
def _(p): p.tube(ink, curve([(-.5, 2.0, 0), (0, 1.82, 0), (.5, 2.0, 0)], 12), .008, 5); [(p.lathe(m, (x, y - .2, 0), [(0, 0), (.03, 0), (.08, .06), (.08, .12), (.03, .18), (0, .18)], 12)) for m, x, y in ((lampg, -.3, 1.9), (M('lred', '#ff8a6a', .4, 0, '#ff6a4a', .8), 0, 1.83), (M('lblue', '#7fc8ff', .4, 0, '#5aa8f0', .8), .3, 1.9))]
@P('cart', 0)
def _(p): p.box(wood, (0, .3, 0), (.9, .05, .62), .012, 2); [p.box(wood2, (0, .4, s * .3), (.9, .14, .03), .01, 1) for s in (-1, 1)]; [(p.torus(ink, (x, .16, s * .34), .14, .025, seg=26, rs=8), p.cyl(steelm, (x, .16, s * .34 - .02), .05, .04, rot=(90, 0, 0), seg=12)) for x in (-.28, .28) for s in (-1, 1)]
@P('watertank', .3)
def _(p): [p.cyl(steelm, (sx * .26, 0, sz * .26), .025, .5, seg=8) for sx in (-1, 1) for sz in (-1, 1)]; p.lathe(wood, (0, .5, 0), [(0, 0), (.4, 0), (.42, .3), (.4, .62), (0, .62)], 30); [p.torus(dark, (0, y, 0), .418, .014, flat=True, seg=34, rs=6) for y in (.62, .8, .98)]; p.lathe(dark, (0, 1.12, 0), [(0, 0), (.46, 0), (.05, .24), (0, .28)], 30)
@P('solar', 0)
def _(p): p.cap(white, (-.28, .56, -.24), (.28, .56, -.24), .15); p.box(navy, (0, .26, .12), (.76, .03, .6), .008, 1, rot=(38, 0, 0)); p.box(steelm, (0, .24, .12), (.82, .02, .66), .006, 1, rot=(38, 0, 0)); [p.cyl(steelm, (s * .3, 0, -.24), .02, .45, seg=6) for s in (-1, 1)]; [p.box(steelm, (-.2 + i * .2, .275, .12), (.01, .012, .58), .002, 1, rot=(38, 0, 0)) for i in range(3)]
@P('acbox', 0)
def _(p): p.box(white, (0, .22, 0), (.6, .4, .32), .04, 3); p.cyl(ink, (-.1, .22, .15), .14, .015, rot=(90, 0, 0), seg=22, bev=.002); [p.torus(steelm, (-.1, .22, .17), r, .006, seg=22, rs=5) for r in (.05, .09, .13)]; [p.box(steelm, (s * .22, .02, 0), (.05, .04, .34), .006, 1) for s in (-1, 1)]
@P('vent', 0)
def _(p): p.cyl(steelm, (0, 0, 0), .1, .3, seg=16); p.lathe(steel, (0, .3, 0), [(0, 0), (.12, 0), (.17, .08), (.14, .18), (0, .2)], 20)
@P('antenna', 0)
def _(p): p.cyl(steelm, (0, 0, 0), .016, 1.2, seg=6); [p.cap(steelm, (-r, y, 0), (r, y, 0), .009, seg=6) for r, y in ((.24, 1.12), (.18, 1.0), (.13, .88))]
@P('laundry', 0)
def _(p): [p.cyl(steelm, (s * .46, 0, 0), .018, .95, seg=7) for s in (-1, 1)]; p.tube(cloth, curve([(-.46, .92, 0), (0, .86, 0), (.46, .92, 0)], 8), .005, 4); [p.box(m, (x, .7, 0), (w, h, .012), .004, 1, rot=(0, 0, r)) for m, x, w, h, r in ((red, -.29, .2, .3, 1), (cloth, -.04, .22, .36, 0), (blue, .22, .2, .26, -1))]
@P('coop', 0)
def _(p): p.box(wood, (0, .55, 0), (.8, .62, .5), .02, 2); [p.box(ink, (-.24 + i * .24, .45 + j * .26, .25), (.17, .18, .02), .03, 3) for i in range(3) for j in range(2)]; [p.box(woodl, (0, .33 + j * .26, .3), (.78, .025, .12), .006, 1) for j in range(2)]; p.box(red, (-.0, .92, 0), (.96, .05, .7), .015, 2, rot=(10, 0, 0)); [p.box(wood2, (sx * .34, .12, sz * .18), (.06, .26, .06), .01, 1) for sx in (-1, 1) for sz in (-1, 1)]
@P('skylight', 0)
def _(p): p.box(steelm, (0, .1, 0), (.9, .2, .7), .02, 2); p.box(lampg, (0, .2, 0), (.78, .03, .58), .008, 1); [p.box(steelm, (x, .22, 0), (.03, .03, .62), .005, 1) for x in (-.13, .13)]
@P('rail', .3)
def _(p): [p.box(wood2, (0, .025, -.375 + i * .25), (.86, .05, .13), .012, 1) for i in range(4)]; [(p.box(steelm, (s * .27, .06, 0), (.09, .02, 1.0), .003, 1), p.box(steel, (s * .27, .095, 0), (.045, .06, 1.0), .006, 1)) for s in (-1, 1)]
@P('signal', 0)
def _(p): p.cyl(dark, (0, 0, 0), .03, 1.1, seg=9); p.box(ink, (0, 1.2, 0), (.2, .44, .14), .04, 3); p.ball(M('sigr', '#ff4a3a', .3, 0, '#ff3a2a', 1.2), (0, 1.3, .07), (.06, .06, .03), seg=14); p.ball(M('sigg', '#2a5a3a', .4), (0, 1.12, .07), (.06, .06, .03), seg=14)
@P('grate', 0)
def _(p): p.box(ink, (0, .006, 0), (.96, .012, .96), 0, 1); [p.box(steelm, (0, .025, -.44 + i * .11), (.96, .03, .05), .008, 1) for i in range(9)]; [p.box(steelm, (s * .46, .025, 0), (.05, .035, .96), .008, 1) for s in (-1, 1)]
@P('paper', 0)
def _(p): [p.box(cloth, (x, .008 + i * .004, z), (.22, .006, .29), .001, 1, rot=(0, r, 0)) for i, (x, z, r) in enumerate(((-.12, .05, 20), (.14, -.08, -35), (.05, .2, 70)))]
@P('kiteposts', 0)
def _(p): p.cyl(wood, (0, 0, 0), .022, .8, seg=8); p.box(woodl, (0, .74, .02), (.5, .2, .03), .012, 2)
@P('chest', .3)
def _(p): p.box(wood2, (0, .17, 0), (.62, .34, .42), .03, 2); p.lathe(wood2, (-.31, .33, 0), [(0, 0), (.21, 0), (.21, .62), (0, .62)], 26, rot=(0, 0, -90)); [p.box(gold, (x, .2, 0), (.05, .42, .45), .012, 1) for x in (-.24, .24)]; p.box(gold, (0, .3, .22), (.12, .14, .03), .015, 2); [p.ball(gold, (-.2 + i * .1, .36, .14 + (i % 2) * .05), .035, seg=8) for i in range(5)]
@P('shipwreck', .3)
def _(p):
    for i in range(7): z = -1.5 + i * .5; w = .95 * sin((i + 1.2) / 8.2 * pi) ** .6; p.tube(wood2, curve([(-w, 1.25 - .1 * (i % 2), z), (-w * .95, .5, z), (-w * .4, .06, z), (0, 0, z), (w * .4, .06, z), (w * .95, .5, z), (w * .8, .8 + .2 * (i % 3), z)], 18), .05, 7)
    for j, (k, y) in enumerate(((.97, .45), (.98, .68), (.9, .24), (1.0, .92))):
        for s in (-1, 1):
            if s > 0 and j > 2: continue
            p.tube(wood, curve([(s * k * .95 * sin((i + 1.2) / 8.2 * pi) ** .6, y, -1.5 + i * .5) for i in range(7)], 20), .06, 6)
    p.tube(wood2, [(0, .1, -.4), (.3, 2.1, -.5)], .06, 8); p.tube(wood, [(-.3, 1.5, -.45), (.75, 1.4, -.5)], .035, 7)
# ---------------------------------------------------------------- rocks and the reef
def cliff(h, seed, top):
    def f(p):
        r2 = random.Random(seed); rock(p, rockm, seed, (.62, h * .66, .6), (r2.uniform(-.04, .04), h * .42, 0), .22); rock(p, rockm, seed + 1, (.36, h * .3, .3), (-.25, h * .16, .34), .2); rock(p, rockm, seed + 2, (.32, h * .24, .28), (.27, h * .12, .36), .2)
        if top: foliage([(r2.uniform(-.2, .2), h * 1.02, r2.uniform(-.2, .1), .34, .1, .3)], 60, .07, 'b')
    return f
for i in range(3): piece('cliff_lo%d' % i, cliff(.72, 10 + i * 7, i == 1), 0, 24); piece('cliff_hi%d' % i, cliff(1.9, 40 + i * 7, i != 2), 0, 24); piece('sea_rock%d' % i, lambda p: (rock(p, rockg, 70 + i * 5, (.6, .5 + i * .1, .58), (0, .22, 0), .24), rock(p, rockg, 71 + i * 5, (.3, .26, .3), (.3 - i * .3, .12, .3), .2)), 0, 24)
CM = [M('coral%d' % i, c, .7) for i, c in enumerate(('#ff6f7d', '#ffa04d', '#b77cf0', '#3fd0b8', '#ffd45c', '#ff8fc4'))]
def coral(i):
    def f(p):
        r2 = random.Random(90 + i); rock(p, M('reefrock', '#4d5c86', .9), 90 + i, (.6, .46, .58), (0, .2, 0), .26)
        for k in range(5):
            x, z = r2.uniform(-.36, .36), r2.uniform(-.28, .36); y = .46 - .5 * (x * x + z * z); m = CM[(k + i * 2) % 6]; t = (k + i) % 4
            if t == 0:
                for b in range(6): a = b * 1.05; l = r2.uniform(.22, .4); p.tube(m, curve([(x, y - .05, z), (x + cos(a) * l * .35, y + l * .5, z + sin(a) * l * .3), (x + cos(a) * l * .5, y + l, z + sin(a) * l * .45)], 6), .034, 7, taper=[1, .95, .9, .85, .8, .75, .5])
            elif t == 1: p.ball(m, (x, y + .08, z), (.17, .14, .17), seg=16); [p.ball(m, (x + cos(a) * .12, y + .14, z + sin(a) * .12), .04, seg=8) for a in range(6)]
            elif t == 2: [p.lathe(m, (x + (j - 1) * .1, y - .04, z + (j % 2) * .06), [(0, 0), (.035, 0), (.05, .2 + j * .06), (.062, .25 + j * .06), (.04, .25 + j * .06), (0, .16)], 12) for j in range(3)]
            else: p.lathe(m, (x, y - .02, z), [(0, 0), (.03, 0), (.05, .1), (.2, .2), (.24, .24), (.19, .23), (0, .14)], 20)
    return f
for i in range(4): piece('coral%d' % i, coral(i), 0, 30)
@P('kelp', 0)
def _(p):
    r2 = random.Random(4)
    for k in range(9):
        x, z = r2.uniform(-.38, .38), r2.uniform(-.38, .38); h = r2.uniform(.45, .85); s = r2.uniform(0, 6); m = M('kelp%d' % (k % 3), ('#4f9a3c', '#74b347', '#2f7f52')[k % 3], .7); pts = [(x + sin(s + i * .9) * .05, h * i / 8, z) for i in range(9)]; p.tube(m, pts, .014, 5, taper=[1] * 8 + [.3]); [p.ball(m, (x + sin(s + i * .9) * .05 + (.05 if i % 2 else -.05), h * i / 8, z), (.058, .022, .014), rot=(0, 0, 38 if i % 2 else -38), seg=7) for i in range(1, 9)]
@P('starfish', 0)
def _(p): [p.cap(CM[1], (0, .03, 0), (cos(a) * .16, .02, sin(a) * .16), .05, .015, seg=8) for a in [k * math.tau / 5 for k in range(5)]]; p.lathe(cloth, (.28, 0, .1), [(0, 0), (.09, .02), (.07, .07), (0, .09)], 10)
@P('stalagm', 0)
def _(p): rock(p, conc, 5, (.3, .4, .3), (0, .1, 0), .2)
@P('farhouse', 0)
def _(p):
    p.box(tint, (0, 1.6, 0), (2.2, 3.2, 1.4), .06, 3); p.box(trim, (0, 3.2, 0), (2.3, .1, 1.5), .03, 2); [(p.box(ink, (-.7 + i * .7, .6 + j * .8, .7), (.34, .46, .03), .01, 1), p.box(trim, (-.7 + i * .7, .34 + j * .8, .72), (.44, .05, .1), .01, 1)) for i in range(3) for j in range(3)]; p.cap(white, (-.3, 3.5, 0), (.2, 3.5, 0), .16)
@P('nighthouse', 0)
def _(p): p.box(navy, (0, 1.9, 0), (2.0, 3.8, 1.4), .05, 2); [p.box(lampg if (i * 5 + j * 3) % 7 < 4 else ink, (-.66 + i * .33, .4 + j * .46, .7), (.18, .26, .03), .006, 1) for i in range(5) for j in range(7)]
# ---------------------------------------------------------------- bake, fold, export
fl = Part('AOFLOOR'); fl.box(stone, (0, -.02, 0), (400, .04, 400), 0); fl.done(bpy.context.scene.collection)
n = math.ceil(math.sqrt(len(objs))); meshes = [o for o in objs if len(o.data.vertices)]
for i, o in enumerate(objs): o.location = B(i % n * 7, 0, i // n * 7)
bpy.context.view_layer.update(); bake_ao(meshes, .5, 40)
for o in objs: o.location = (0, 0, 0)
fold(meshes); empt = [o for o in objs if o not in meshes]
for name, lv in LV.items():        # leaves join their piece, keeping the soft borrowed normals
    if not lv: continue
    vs, fs, ns, cs = [], [], [], []
    for P0, a, b, nn, c in lv: i = len(vs); vs += [B(*(P0 - a)), B(*(P0 + b)), B(*(P0 + a)), B(*(P0 - b))]; fs.append((i, i + 1, i + 2, i + 3)); ns += [B(*nn)] * 4; cs += [c] * 4
    me = bpy.data.meshes.new('lv'); me.from_pydata(vs, [], fs); m = bpy.data.materials.get('K_leaf') or bpy.data.materials.new('K_leaf'); m.use_backface_culling = False; me.materials.append(m); [setattr(q, 'use_smooth', True) for q in me.polygons]; me.normals_split_custom_set_from_vertices(ns)
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); [setattr(d, 'color', (*c, 1)) for d, c in zip(ca.data, cs)]; me.color_attributes.active_color = ca; me.color_attributes.render_color_index = 0; lo = bpy.data.objects.new('lv_' + name, me); S.objects.link(lo)
for o in empt: bpy.data.objects.remove(o)
def tris(o): o.data.calc_loop_triangles(); return len(o.data.loop_triangles)
ts = sorted(((tris(o), o.name) for o in S.objects), reverse=True); print('pieces', len(ts), 'tris', sum(t[0] for t in ts), ts[:14])
bpy.ops.wm.save_as_mainfile(filepath=OUT.replace('.glb', '.blend')); export([S], OUT)
