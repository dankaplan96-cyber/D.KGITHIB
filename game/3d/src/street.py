import sys; sys.path.insert(0, __import__('os').path.dirname(__file__))
from kit import *
import mathutils
bpy.ops.wm.read_factory_settings(use_empty=True); OUT = sys.argv[1]; rnd = random.Random(11); S = coll('street'); objs = []; leaves = []
W = {k: mat('w_' + k, c, .9) for k, c in dict(cream='#f3e6cf', pink='#eeb9a4', blue='#a9cbd3', mint='#b9d6bf', white='#f7f2e8', sand='#e2c393', ochre='#e9c58c').items()}
trim = mat('trim', '#fffaf0', .8); stone = mat('stone', '#c9b99e', .9); dark = mat('dark', '#2b303b', .6); glass = mat('glassy', '#7fb2c9', .08); wood = mat('wood', '#a0683c', .75); wood2 = mat('wood2', '#7a4a2a', .8); green = mat('green', '#2f7d64', .55); teal = mat('teal', '#2a8fa0', .5); redc = mat('redc', '#d9483b', .6); cloth = mat('cloth', '#fff6e6', .9); steel = mat('steel', '#b9c2cc', .3, .8); tank = mat('tank', '#eef1f3', .5); panel = mat('panel', '#1c3556', .15); terra = mat('terra', '#c96f45', .85); black = mat('black', '#15181f', .5); lampg = mat('lampg', '#fff0c0', .4, 0, '#ffd98a', 1); yell = mat('yell', '#f5c13d', .5); shut = {k: mat('sh_' + k, c, .7) for k, c in dict(g='#4c8a72', b='#3f7391', w='#f0e4cd', r='#b5604a').items()}
leafm = mat('leaf', '#ffffff', .85); LC = dict(g=[(.10, .27, .05), (.15, .36, .07), (.22, .45, .10)], d=[(.05, .19, .06), (.08, .25, .08), (.13, .33, .09)], p=[(.72, .05, .28), (.85, .10, .40), (.62, .03, .22)], o=[(.9, .28, .03), (.95, .45, .06)], y=[(.95, .62, .08), (.98, .75, .2)], w=[(.95, .9, .85)])
def foliage(blobs, n, size, tone='g', cards=1.0):
    """Leaf cards that share the light of the round volume beneath them: soft and full, not spiky."""
    tot = sum(max(b[3:6]) ** 2 for b in blobs)
    for (x, y, z, rx, ry, rz) in blobs:
        for i in range(int(n * max(rx, ry, rz) ** 2 / tot)):
            u = rnd.uniform(-.75, 1); a = rnd.uniform(0, math.tau); r = math.sqrt(1 - u * u); d = Vector((r * math.cos(a), u, r * math.sin(a))); k = rnd.uniform(.82, 1.04); P = Vector((x + d.x * rx * k, y + d.y * ry * k, z + d.z * rz * k))
            if any(((P.x - b[0]) / b[3]) ** 2 + ((P.y - b[1]) / b[4]) ** 2 + ((P.z - b[2]) / b[5]) ** 2 < .6 for b in blobs): continue
            nn = Vector((d.x / rx, d.y / ry, d.z / rz)).normalized(); q = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1) - .3, rnd.gauss(0, 1))); t1 = (q - nn * q.dot(nn) * .75).normalized(); t2 = t1.cross(nn).normalized(); s = size * rnd.uniform(.7, 1.25)
            c = rnd.choice(LC[tone]); sh = .5 + .5 * max(0, min(1, (d.y + 1) * .55)) * (.75 + .25 * k); leaves.append((P, t1 * s, t2 * s * .55, (nn + Vector((0, .35, 0))).normalized(), tuple(v * sh for v in c), P.y))
def finish(name, p, M=None, den=.45):
    if M is not None: p.bm.transform(M)
    if den: dense(p.bm, den)
    o = p.done(S, 35); objs.append(o); return o
def place(x, z, deg): return Matrix.Translation(B(x, 0, z)) @ Matrix.Rotation(math.radians(deg), 4, 'Z')
def plant(p, x, y, z, k=1, tone='g', T=None):
    p.lathe(terra, (x, y, z), [(0, 0), (.07 * k, 0), (.1 * k, .15 * k), (.115 * k, .15 * k), (.115 * k, .18 * k), (.09 * k, .18 * k), (.085 * k, .15 * k), (0, .15 * k)], 14)
    q = Vector((x, y + .27 * k, z)) if T is None else T @ Vector((x, y + .27 * k, z)); foliage([(q.x, q.y, q.z, .15 * k, .15 * k, .15 * k)], 60, .06 * k + .02, tone)
def window(p, x, y, zf, w, h, sh, kind):
    p.box(trim, (x, y, zf), (w + .12, h + .12, .06), .012, 2); p.box(dark, (x, y, zf + .012), (w, h, .06), .005, 1); p.box(glass, (x, y, zf + .02), (w - .05, h - .05, .055), .004, 1); p.box(trim, (x, y, zf + .035), (.03, h, .05), .006, 1); p.box(trim, (x, y - h / 2 - .075, zf + .05), (w + .22, .05, .16), .015, 2)
    if kind == 0:      # open louvred shutters
        for s in (-1, 1):
            X = x + s * (w / 2 + .15); p.box(sh, (X, y, zf + .035), (.24, h + .06, .04), .008, 1)
            for i in range(int(h / .075)): p.box(sh, (X, y - h / 2 + .06 + i * .075, zf + .058), (.19, .03, .02), .004, 1, rot=(25, 0, 0))
    elif kind == 1:    # roller blind half down
        d = h * rnd.choice((.3, .45, .6))
        for i in range(int(d / .05)): p.box(sh, (x, y + h / 2 - .025 - i * .05, zf + .055), (w - .01, .044, .03), .008, 1)
    elif kind == 2: p.box(cloth, (x - w * .28, y, zf + .046), (w * .3, h - .08, .012), .005, 1); p.box(cloth, (x + w * .3, y, zf + .046), (w * .24, h - .08, .012), .005, 1)
def balcony(p, x, y, zf, w, wall, T, rail, tone):
    d = .52; p.box(trim, (x, y, zf + d / 2 - .05), (w, .09, d + .1), .04, 3)
    if rail:
        for i in range(int(w / .1)): p.cyl(dark, (x - w / 2 + .06 + i * (w - .12) / (int(w / .1) - 1), y + .04, zf + d - .06), .009, .36, seg=6, bev=.001)
        p.box(dark, (x, y + .4, zf + d - .06), (w - .06, .03, .045), .012, 2)
        for s in (-1, 1): p.box(dark, (x + s * (w / 2 - .05), y + .4, zf + d / 2), (.04, .03, d - .1), .01, 1); [p.cyl(dark, (x + s * (w / 2 - .05), y + .04, zf + .08 + k * .1), .009, .36, seg=6, bev=.001) for k in range(4)]
    else:
        p.box(wall, (x, y + .21, zf + d - .06), (w, .4, .09), .04, 4); [p.box(wall, (x + s * (w / 2 - .045), y + .21, zf + d / 2), (.09, .4, d), .04, 3) for s in (-1, 1)]; p.box(trim, (x, y + .425, zf + d - .06), (w + .04, .04, .13), .015, 2)
    n = max(1, int(w / .6))
    for i in range(n):
        if rnd.random() < .75: plant(p, x - w / 2 + .2 + i * (w - .4) / max(1, n - 1), y + .05, zf + d - .22, rnd.uniform(.8, 1.15), rnd.choice(tone), T)
def awning(p, x, y, zf, w, d, a, b, n=None):
    n = n or max(5, int(w / .16)); s = w / n
    for i in range(n):
        m = a if i % 2 == 0 else b; X = x - w / 2 + s * (i + .5); p.box(m, (X, y, zf + d / 2), (s * .995, .03, d * 1.08), .004, 1, rot=(22, 0, 0)); p.lathe(m, (X, y - .2 * d - .115, zf + d - .005), [(0, 0), (s * .25, .01), (s * .43, .035), (s * .497, .08), (s * .497, .135), (0, .135)], 12, sc=(1, .12))
    p.box(steel, (x, y + d * .2 + .01, zf + .02), (w + .05, .05, .05), .02, 2)
def ac(p, x, y, z): p.box(tank, (x, y, z), (.4, .28, .2), .03, 2); p.cyl(dark, (x - .05, y, z + .095), .1, .012, rot=(90, 0, 0), seg=18, bev=.002); [p.box(tank, (x - .05, y - .08 + k * .04, z + .11), (.2, .008, .008), .001, 1) for k in range(5)]; p.box(steel, (x, y - .16, z - .03), (.36, .02, .24), .005, 1)
def building(x, z, deg, w, floors, wall, sh, style, dep=2.2, shops=None, door=None, base=stone, tone=('g', 'g', 'p'), doorc=teal):
    """Front wall on local z=0 facing +z, from local x=0 to w."""
    p = Part('b%d' % len(objs)); M = place(x, z, deg); T = Matrix.Translation((x, 0, z)) @ Matrix.Rotation(math.radians(deg), 4, 'Y'); f0, fh = 1.55, 1.3; H = f0 + floors * fh
    p.box(wall, (w / 2, H / 2, -dep / 2), (w, H, dep), .16 if style == 1 else .05, 5); p.box(base, (w / 2, .13, -dep / 2 + .02), (w + .05, .26, dep), .025, 2); p.box(trim, (w / 2, H + .04, -dep / 2), (w + .12, .1, dep + .12), .04, 3); p.box(wall, (w / 2, H + .2, -dep / 2), (w, .3, dep), .05, 3); p.box(stone, (w / 2, H + .33, -dep / 2), (w - .2, .08, dep - .2), .01, 1)
    n = max(1, round(w / 1.35)); sp = w / n
    for fl in range(floors):
        y = f0 + fl * fh
        if style == 1: p.box(trim, (w / 2, y + 1.12, .1), (w - .2, .06, .26), .025, 3)
        elif fl == 0: p.box(trim, (w / 2, y - .02, .02), (w + .04, .08, .1), .02, 2)
        i = 0
        while i < n:
            X = sp * (i + .5); balc = (fl + i + len(objs)) % 2 == 0
            if balc and i + 1 < n and style == 1: balcony(p, X + sp / 2, y + .06, 0, sp * 1.75, wall, T, False, tone); window(p, X, y + .62, 0, .5, .98, sh, 2); window(p, X + sp, y + .66, 0, .55, .7, sh, 1); i += 2; continue
            if balc: balcony(p, X, y + .06, 0, sp * .84, wall, T, True, tone); window(p, X, y + .64, 0, .56, 1.0, sh, 0 if sp > 1.2 else 2)
            else:
                window(p, X, y + .66, 0, .55, .7, sh, 0 if style == 2 else rnd.choice((1, 2)))
                if rnd.random() < .4: ac(p, X + .1, y + .1, .1)
            i += 1
    for (a, b, kind) in shops or []:
        X = (a + b) / 2; ww = b - a
        if kind == 'door':
            p.box(trim, (X, .74, .01), (ww + .16, 1.48, .1), .02, 2); p.box(doorc, (X, .68, .035), (ww, 1.36, .09), .015, 2); p.box(glass, (X, .98, .055), (ww - .2, .55, .07), .01, 1); p.box(doorc, (X, .32, .075), (ww - .2, .36, .03), .01, 1); p.ball(yell, (X + ww / 2 - .09, .64, .1), .03, seg=10); p.box(stone, (X, .03, .16), (ww + .3, .07, .34), .02, 2)
        else:
            c1, c2 = dict(cafe=(redc, cloth), flower=(green, cloth), books=(teal, cloth), bake=(yell, cloth))[kind]; p.box(dark, (X, .78, .0), (ww, 1.3, .08), .02, 2); p.box(c1, (X, .24, .03), (ww, .36, .09), .02, 2); p.box(glass, (X, .85, .02), (ww - .12, .9, .08), .01, 1); [p.box(c1, (a + .03 + k * (ww - .06) / 2, .78, .035), (.06, 1.24, .09), .01, 1) for k in range(3)]; awning(p, X, 1.36, .02, ww + .14, .55, c1, c2)
            for k in range(5):
                X2 = a + .2 + k * (ww - .4) / 4
                if kind == 'bake': p.ball(wood, (X2, .55, .05), (.1, .07, .05), seg=12)
                elif kind == 'books': p.box(rnd.choice((redc, yell, green, teal)), (X2, .58, .05), (.09, rnd.uniform(.22, .34), .05), .008, 1)
                else: p.ball(rnd.choice((cloth, yell, redc)), (X2, .54, .05), (.07, .06, .04), seg=12)
    y = H + .37                                       # the roof: boilers, panels, an antenna, washing
    for k in range(max(1, int(w / 1.7))):
        X = .7 + k * 1.6 + rnd.uniform(-.1, .1); Z = -dep * .45
        if X > w - .5: break
        p.cap(tank, (X - .26, y + .5, Z), (X + .26, y + .5, Z), .17); [p.cyl(steel, (X + s * .2, y, Z), .018, .4, seg=6) for s in (-1, 1)]; p.box(panel, (X, y + .2, Z + .42), (.72, .03, .5), .008, 1, rot=(38, 0, 0)); p.box(steel, (X, y + .19, Z + .42), (.77, .02, .55), .008, 1, rot=(38, 0, 0))
    p.cyl(steel, (w - .35, y, -dep * .7), .015, 1.0, seg=6); [p.cap(steel, (w - .35 - r, y + h, -dep * .7), (w - .35 + r, y + h, -dep * .7), .009, seg=6) for r, h in ((.22, .95), (.17, .85), (.12, .75))]
    finish(p.name, p, M)
# north row (the street side of the map's top wall), with the park gap at x=8..9
building(-.2, .88, 0, 3.9, 2, W['cream'], shut['g'], 2, shops=[(.35, 1.75, 'bake'), (2.05, 2.6, 'door'), (2.85, 3.65, 'flower')])
building(3.75, .88, 0, 4.0, 3, W['white'], shut['b'], 1, shops=[(.3, 1.0, 'door'), (2.35, 3.75, 'books')], doorc=redc)
building(9.35, .88, 0, 3.6, 2, W['pink'], shut['w'], 2, shops=[(.35, 1.75, 'cafe'), (2.1, 2.7, 'door')], doorc=green)
# west and east: the home and the way to the station
building(.88, 8.1, 90, 3.05, 2, W['ochre'], shut['r'], 2, shops=[(.6, 2.2, 'flower')]); building(.88, 5.05, 90, 4.2, 2, W['mint'], shut['w'], 1, shops=[(.25, .85, 'door'), (1.75, 3.1, 'cafe')], doorc=redc)
building(11.12, .9, -90, 3.0, 2, W['blue'], shut['w'], 1, shops=[(.6, 2.1, 'bake')]); building(11.12, 3.95, -90, 4.1, 2, W['sand'], shut['b'], 2, shops=[(.25, .85, 'door'), (1.6, 3.2, 'books')], doorc=teal)
# far silhouettes behind the roofs
p = Part('far')
for x, w, h, c in ((-5, 3, 7, 'sand'), (-1.5, 2.5, 6.2, 'pink'), (1.6, 2.2, 7.4, 'blue'), (11, 2.4, 6.6, 'cream'), (13.6, 3, 7.6, 'mint'), (16.5, 3, 6, 'white')):
    p.box(W[c], (x, h / 2, -4.6), (w, h, 2), .08, 3)
    for i in range(int(w / .7)):
        for j in range(int(h / 1.1) - 3): p.box(dark, (x - w / 2 + .4 + i * .7, h - .6 - j * 1.0, -3.6), (.32, .5, .03), .01, 1); p.box(trim, (x - w / 2 + .4 + i * .7, h - .9 - j * 1.0, -3.56), (.42, .05, .1), .01, 1)
finish('far', p)
def tree(x, z, h=1.5, k=1.0, tone='g', n=2300):
    p = Part('tree%d' % len(objs)); q = lambda v: (x + v[0], v[1], z + v[2]); p.tube(wood2, [q(v) for v in curve([(0, 0, 0), (.03, h * .4, .02), (-.03, h * .8, 0), (.02, h * 1.15, 0)], 12)], .11 * k, 10, taper=[1.5, 1.2, 1.05, 1, .95, .92, .9, .88, .85, .8, .75, .7, .6])
    for a in range(4): t = a * 1.7 + .4; p.tube(wood2, [q(v) for v in curve([(0, h * .75, 0), (math.cos(t) * .2, h * .95, math.sin(t) * .2), (math.cos(t) * .42 * k, h * 1.2, math.sin(t) * .42 * k)], 6)], .05 * k, 7, taper=[1, .95, .9, .8, .7, .6, .5])
    b = [(x, h * 1.5, z, .62 * k, .5 * k, .6 * k)] + [(x + math.cos(t) * .48 * k, h * 1.28 + .12 * math.sin(t * 2.3), z + math.sin(t) * .42 * k, .46 * k, .38 * k, .44 * k) for t in (0, 1.25, 2.5, 3.8, 5.0)]
    for c in b: p.ball(green if False else mat('core_' + tone, '#2c5a22' if tone == 'g' else '#1f4a26', .95), c[:3], tuple(v * .8 for v in c[3:]), seg=14)
    foliage(b, n, .078 * k, tone); finish(p.name, p, None, 0)
def bed(p, x, z, w, d): p.box(stone, (x, .12, z), (w, .24, d), .04, 3); p.box(wood2, (x, .235, z), (w - .12, .03, d - .12), .01, 1)
# the park gate at the top, with trees behind it
p = Part('gate')
for x in (7.92, 9.08): p.box(W['cream'], (x, .85, .75), (.26, 1.7, .3), .04, 3); p.box(trim, (x, 1.74, .75), (.36, .1, .4), .03, 3); p.ball(lampg, (x, 1.93, .75), .12, seg=18)
p.tube(green, curve([(7.95, 1.72, .75), (8.2, 2.16, .75), (8.5, 2.3, .75), (8.8, 2.16, .75), (9.05, 1.72, .75)], 20), .035, 10); p.box(green, (8.5, 2.02, .76), (.84, .28, .05), .05, 4)
finish('gate', p); foliage([(8.1, 2.02, .75, .2, .12, .14), (8.9, 2.05, .75, .2, .13, .14)], 180, .075, 'p')
tree(8.05, -1.3, 1.7, 1.15); tree(9.15, -2.2, 2.0, 1.25, 'd'); tree(8.6, -3.6, 2.2, 1.3)
# street trees stand on wall tiles and at the edges
tree(1.32, 7.35, 1.25, .8, 'g'); tree(10.72, 7.35, 1.25, .8, 'd')
# Nitzan's kiosk: tiles (5,1) and (5,2)
k = Part('kiosk'); kc = (5.5, 2.0); k.box(stone, (5.5, .05, 2.0), (.98, .1, 1.92), .03, 2); k.box(green, (5.5, .42, 2.0), (.86, .74, 1.76), .1, 5); k.box(wood, (5.5, .82, 2.0), (1.02, .06, 1.92), .025, 3)
for x in (5.12, 5.88):
    for z in (1.18, 2.82): k.box(green, (x, 1.15, z), (.08, .66, .08), .02, 2)
k.box(W['cream'], (5.5, 1.15, 1.6), (.5, .62, .7), .03, 2); k.box(green, (5.5, 1.5, 2.0), (.94, .1, 1.84), .04, 3)
for i in range(4): k.box(cloth, (5.5 - .24 + i * .16, .42, 2.885), (.1, .5, .012), .02, 2)
for s, r in ((1, 90), (-1, -90)):
    q = Part('q'); awning(q, 0, 1.5, 0, 1.9, .42, redc, cloth, 11); q.bm.transform(place(5.5 + s * .42, 2.0, r)); me = bpy.data.meshes.new('t'); 
    ids = [k.mi(m) for m in q.mats]; [setattr(f, 'material_index', ids[f.material_index]) for f in q.bm.faces]; q.bm.to_mesh(me); k.bm.from_mesh(me)
    for i in range(9): X = 5.5 + s * .41; Z = 1.25 + i * .19; k.box(rnd.choice((redc, yell, teal, cloth)), (X, .92, Z), (.1, rnd.uniform(.12, .2), .12), .02, 2)
    for i in range(6): k.box(rnd.choice((redc, yell, teal, green)), (5.5 + s * .26, 1.24, 1.3 + i * .12), (.05, .26, .09), .01, 1)
q = Part('q'); awning(q, 0, 1.5, 0, .98, .38, redc, cloth, 7); q.bm.transform(place(5.5, 2.9, 0)); me = bpy.data.meshes.new('t'); ids = [k.mi(m) for m in q.mats]; [setattr(f, 'material_index', ids[f.material_index]) for f in q.bm.faces]; q.bm.to_mesh(me); k.bm.from_mesh(me)
k.box(green, (5.5, 1.62, 2.0), (.84, .16, 1.74), .07, 4); k.box(yell, (5.5, 1.86, 2.55), (.82, .34, .07), .05, 4); [k.cyl(dark, (5.5 + s * .3, 1.6, 2.55), .018, .14, seg=8) for s in (-1, 1)]
for z in (1.35, 1.75): k.box(tank, (5.5, 1.78, z), (.34, .16, .26), .03, 2)
finish('kiosk', k, None, .3)
# bus stop with the poster, at the back edge of tile (2,2)
b = Part('stop'); X, Z = 2.5, 2.08; b.box(dark, (X, .07, Z), (1.0, .06, .2), .02, 2)
for s in (-1, 1): b.box(steel, (X + s * .48, .85, Z), (.06, 1.6, .08), .02, 2)
b.box(steel, (X, 1.66, Z + .1), (1.16, .07, .5), .03, 3); b.box(cloth, (X, .92, Z), (.9, 1.24, .06), .015, 2); b.box(teal, (X, 1.62, Z + .355), (1.0, .14, .02), .008, 1); finish('stop', b, None, .3)
def lamp(x, z, s=1):
    p = Part('lamp%d' % len(objs)); p.lathe(dark, (x, 0, z), [(0, 0), (.13, 0), (.13, .06), (.09, .12), (.06, .22), (.035, .32), (.03, 1.2), (.026, 2.3), (0, 2.31)], 16); p.tube(dark, curve([(x, 2.2, z), (x + s * .05, 2.45, z), (x + s * .25, 2.52, z), (x + s * .4, 2.42, z)], 12), .022, 8); p.lathe(dark, (x + s * .4, 2.22, z), [(0, .2), (.04, .2), (.06, .12), (.17, .03), (.17, 0), (0, 0)], 18); p.ball(lampg, (x + s * .4, 2.215, z), (.11, .07, .11), seg=16); p.torus(dark, (x, 1.9, z), .05, .012, flat=True); finish(p.name, p, None, 0)
lamp(1.22, 3.3); lamp(10.78, 3.3, -1); lamp(10.78, 6.45, -1)
def bench(x, z, deg):
    p = Part('bench%d' % len(objs)); [p.box(wood, (0, .3, -.1 + i * .1), (1.05, .035, .08), .012, 2) for i in range(4)]; [p.box(wood, (0, .45 + i * .11, -.17 - i * .02), (1.05, .08, .03), .012, 2, rot=(-12, 0, 0)) for i in range(2)]
    for s in (-1, 1): p.tube(dark, curve([(s * .42, 0, .2), (s * .42, .28, .19), (s * .42, .28, -.12), (s * .42, .62, -.22)], 14), .022, 8); p.tube(dark, [(s * .42, .28, -.1), (s * .42, 0, -.18)], .022, 8)
    finish(p.name, p, place(x, z, deg), 0)
bench(4.6, 1.22, 0); 
p = Part('flowers')
for r in range(2):
    p.box(wood, (9.75, .14 + r * .2, 1.24 - r * .16), (1.25, .05, .26), .012, 2); [p.box(wood2, (9.75 + s * .58, .07 + r * .1, 1.24 - r * .16), (.05, .14 + r * .2, .2), .01, 1) for s in (-1, 1)]
    for i in range(5): x = 9.27 + i * .24; y = .17 + r * .2; z = 1.24 - r * .16; p.lathe(steel if (i + r) % 2 else tank, (x, y, z), [(0, 0), (.06, 0), (.085, .16), (.075, .16), (0, .14)], 14); foliage([(x, y + .22, z, .1, .08, .1)], 34, .05, 'g'); foliage([(x, y + .29, z, .115, .09, .11)], 60, .05, 'poywpyow'[(i * 3 + r) % 8])
finish('flowers', p, None, 0)
p = Part('odds')                                     # planters, bin, hydrant, scooter rack
for x, z, w, d, t in ((3.55, 1.12, .7, .3, 'p'), (7.45, 1.12, .55, .3, 'o'), (1.12, 5.75, .3, .7, 'y'), (10.88, 5.95, .3, .7, 'p')): bed(p, x, z, w, d); foliage([(x, .38, z, w * .46, .2, d * .46)], 240, .048, 'g'); foliage([(x, .44, z, w * .46, .19, d * .48)], 150, .042, t)
p.lathe(green, (1.2, 0, 2.55), [(0, 0), (.13, 0), (.16, .44), (.175, .45), (.175, .49), (.1, .56), (0, .57)], 20); p.box(dark, (1.36, .42, 2.55), (.02, .07, .16), .01, 1)
p.lathe(redc, (10.8, 0, 2.6), [(0, 0), (.1, 0), (.1, .05), (.07, .06), (.07, .32), (.095, .33), (.09, .4), (.05, .46), (0, .47)], 18); [p.cyl(redc, (10.8 + s * .05, .26, 2.6), .038, .08, rot=(0, 0, -s * 90), seg=12) for s in (-1, 1)]
finish('odds', p, None, 0)
# the bottom row: a low hedge in a planter, two gates, railings, then the road
p = Part('south')
for a, b in ((1.0, 2.9), (4.1, 7.9), (9.1, 11.0)):
    p.box(stone, ((a + b) / 2, .14, 7.5), (b - a, .28, .5), .05, 3); n = max(2, int((b - a) / .3)); foliage([(a + .2 + i * (b - a - .4) / (n - 1), .43, 7.5, .22, .2, .22) for i in range(n)], int(800 * (b - a)), .058, 'd')
    p.box(mat('core_d', '#1f4a26', .95), ((a + b) / 2, .4, 7.5), (b - a - .15, .26, .3), .1, 3); foliage([(a + .2 + i * (b - a - .4) / (n - 1), .47, 7.5, .22, .19, .23) for i in range(n)], int(30 * (b - a)), .055, 'w')
for x, c in ((3.5, redc), (8.5, teal)):
    for s in (-1, 1): p.box(W['cream'], (x + s * .56, .5, 7.5), (.16, 1.0, .18), .03, 3); p.ball(trim, (x + s * .56, 1.06, 7.5), .09, seg=14)
    p.box(c, (x, .3, 7.5), (.96, .05, .04), .01, 1); p.box(c, (x, .72, 7.5), (.96, .05, .04), .01, 1); [p.box(c, (x - .42 + i * .14, .5, 7.5), (.05, .72, .03), .015, 2) for i in range(7)]
finish('south', p, None, .5)
tree(-2.2, 11.6, 1.5, 1.0, 'd', 1300); tree(14.4, 11.6, 1.5, 1.0, 'g', 1300)
# ground: fine enough to hold contact shade; colours come from the game side
g = Part('ground'); t = bmesh.new(); nx, nz = 150, 112; X0, X1, Z0, Z1 = -3, 15, .3, 13.5; V = [[t.verts.new(B(X0 + (X1 - X0) * i / nx, 0, Z0 + (Z1 - Z0) * j / nz)) for i in range(nx + 1)] for j in range(nz + 1)]
[t.faces.new((V[j][i], V[j + 1][i], V[j + 1][i + 1], V[j][i + 1])) for j in range(nz) for i in range(nx)]; g.add(t, mat('groundm', '#ffffff', .95)); go = g.done(S)
KEEP.add('groundm'); bake_ao(objs + [go], .9, 32, floor=False, strength=1.0); fold(objs + [go])
# leaves become one mesh with borrowed normals
vs, fs, ns, cs = [], [], [], []
for P, a, b, n, c, y in leaves:
    i = len(vs); vs += [B(*(P - a)), B(*(P + b)), B(*(P + a)), B(*(P - b))]; fs.append((i, i + 1, i + 2, i + 3)); ns += [B(*n)] * 4; cs += [c] * 4
me = bpy.data.meshes.new('leaves'); me.from_pydata(vs, [], fs); m = bpy.data.materials.new('K_leaf'); m.use_backface_culling = False; me.materials.append(m); [setattr(q, 'use_smooth', True) for q in me.polygons]; me.normals_split_custom_set_from_vertices(ns)
ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); [setattr(d, 'color', (*c, 1)) for d, c in zip(ca.data, cs)]; me.color_attributes.active_color = ca; me.color_attributes.render_color_index = 0; lo = bpy.data.objects.new('leaves', me); S.objects.link(lo)
body = join(objs, 'street_body'); body.parent = None
print('tris', sum(len(q.vertices) - 2 for q in body.data.polygons), 'leaves', len(fs), 'mats', [m.name for m in body.data.materials])
export([S], OUT)
