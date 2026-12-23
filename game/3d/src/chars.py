import sys; sys.path.insert(0, __import__('os').path.dirname(__file__))
from kit import *
bpy.ops.wm.read_factory_settings(use_empty=True)
OUT, ONLY = sys.argv[1], (sys.argv[2].split(',') if len(sys.argv) > 2 else None)
want = lambda n: ONLY is None or n in ONLY
S2 = (-1, 1); sin, cos, pi = math.sin, math.cos, math.pi
def gauss(x, w): return math.exp(-(x / w) ** 2)
ink = mat('ink', '#0a0e16', .16); white = mat('mask', '#f6f3ec', .5); sole = mat('sole', '#eef1f5', .55); cyan = mat('cyan', '#39c6ff', .35, 0, '#1aa7f0', .7)
eyew = mat('eyew', '#fdfdfa', .22); steel = mat('steel', '#cfd6e0', .24, .8); gold = mat('gold', '#f0b23c', .28, .7); paper = mat('paper', '#fbfaf5', .8)
def bones(sh, el, wr, hp, kn, an, sp, ch, nk, hd):
    b = {'hips': ((0, sp, 0), (0, sp - .06, 0), None), 'spine': ((0, sp + .02, 0), (0, ch, 0), 'hips'), 'head': ((0, nk, 0), (0, hd, 0), 'spine')}
    for s, n in ((-1, 'L'), (1, 'R')):
        m = lambda p: (p[0] * s, p[1], p[2])
        b['arm' + n] = (m(sh), m(el), 'spine'); b['fore' + n] = (m(el), m(wr), 'arm' + n); b['hand' + n] = (m(wr), (m(wr)[0] * 1.14, wr[1] - .1, wr[2]), 'fore' + n)
        b['leg' + n] = (m(hp), m(kn), 'hips'); b['shin' + n] = (m(kn), m(an), 'leg' + n); b['foot' + n] = (m(an), (hp[0] * s, .05, .15), 'shin' + n)
    return b
def hand(p, m, s, wr, k=1.0, tris=900):
    x, y, z = wr; d = Vector((.66 * s, -.75, 0)); o = Vector((x * s, y, z)); f = Vector((0, 0, 1)); at = lambda a, b, c=0: tuple(o + d * a * k + f * b * k + Vector((.75 * s, .66, 0)) * c * k)
    def b(q):
        q.ball(m, at(.085, 0), (.085 * k, .092 * k, .088 * k), seg=20); q.cap(m, at(-.02, 0), at(.06, 0), .062 * k)
        for i, z0 in enumerate((-.052, 0, .052)): q.cap(m, at(.12, z0), at(.185 - abs(z0) * .4, z0 * 1.08, -.012), .036 * k, .032 * k)
        q.cap(m, at(.05, .07, .0), at(.115, .118, -.005), .036 * k, .032 * k)
    fuse(p, m, b, .011, 3, tris)
def shoe(p, up, so, s, lx, k=1.0, lace=None, toe=None, tris=1500):
    X = s * lx; T = lambda v: (X + v[0] * k, v[1] * k, v[2] * k)
    def outline(q, y0, y1, g, m):
        t = bmesh.new(); N = 36; lay = []
        for y, e in ((y0, -.02), (y0 + .012, 0), (y1 - .012, 0), (y1, -.014)):
            r = []
            for i in range(N):
                a = i / N * math.tau; z = cos(a); w = (.098 + .026 * max(0, z) + .012 * sin(z * 2)) + g + e; r.append(t.verts.new(B(*T((sin(a) * w + s * .012 * max(0, z), y + (.018 * max(0, z - .5) if y < .03 else 0), .055 + z * (.2 + g + e))))))
            lay.append(r)
        for a, b in zip(lay, lay[1:]):
            for i in range(N): t.faces.new((a[i], a[(i + 1) % N], b[(i + 1) % N], b[i]))
        t.faces.new(lay[0][::-1]); t.faces.new(lay[-1]); bmesh.ops.recalc_face_normals(t, faces=t.faces[:]); q.add(t, m)
    outline(p, 0, .062, .006, so)
    def b(q):
        q.ball(up, T((s * .008, .075, .15)), (.108 * k, .078 * k, .112 * k)); q.ball(up, T((0, .1, .0)), (.1 * k, .1 * k, .13 * k)); q.cap(up, T((0, .1, -.03)), T((0, .2, -.02)), .088 * k, .08 * k); q.cap(up, T((0, .16, .02)), T((0, .1, .12)), .07 * k, .075 * k)
        outline(q, .035, .085, -.004, up)
    fuse(p, up, b, .012, 4, tris, zones=[(toe, lambda x, y, z: z > .185 * k and y < .125 * k)] if toe else None, planes=[((0, 0, .185 * k), (0, 0, 1)), ((0, .125 * k, 0), (0, 1, 0))] if toe else ())
    if lace:
        for i in range(3): z = .075 + i * .034; y = .182 - i * .021; p.tube(lace, curve([T((-.05, y - .012, z)), T((0, y + .006, z + .002)), T((.05, y - .012, z))], 6), .0085 * k, 6)
        p.torus(lace, T((0, .235, -.02)), .078 * k, .013 * k, flat=True, rs=8)
# ================================================================ the hero
H = coll('hero'); cols = []
if want('hero'):
    cols.append(H)
    suit = mat('suit', '#333b50', .86); suit2 = mat('suit2', '#20273a', .9); glove = mat('glove', '#191d29', .55); snoutm = white
    visor = mat('visor', '#38b9ff', .07, 0, '#1296f0', .65); vrim = mat('vrim', '#0d2b49', .3); purple = mat('earin', '#a0608f', .85); pink = mat('pink', '#ff5c9d', .45); yellow = mat('yel', '#fdd947', .45); cord = mat('cord', '#eef1f6', .7); red = mat('mouth', '#6b4a55', .6)
    SH, EL, WR, HP, KN, AN = (.255, 1.2, 0), (.44, 1.0, -.01), (.615, .8, .02), (.13, .74, 0), (.145, .46, .01), (.15, .2, -.01)
    R = Rig('hero', H, bones(SH, EL, WR, HP, KN, AN, .78, 1.2, 1.34, 1.75)); ARMS = ['spine', 'armL', 'armR', 'foreL', 'foreR']; LEGS = ['hips', 'legL', 'legR', 'shinL', 'shinR']
    m = lambda p, s: (p[0] * s, p[1], p[2])
    # hoodie: chest, sleeves and pocket in one skin, with folds at the elbows and above the hem
    p = Part('hero_hoodie')
    def b(q):
        q.lathe(suit, (0, 0, 0), [(0, .76), (.265, .76), (.31, .8), (.318, .86), (.292, .97), (.285, 1.08), (.27, 1.18), (.2, 1.27), (.13, 1.32), (0, 1.33)], sc=(1, .8), seg=40)
        for s in S2:
            q.ball(suit, (s * .2, 1.185, 0), (.13, .115, .13)); q.cap(suit, m(SH, s), m(EL, s), .108, .1); q.cap(suit, m(EL, s), (WR[0] * .955 * s, .842, .015), .1, .098); q.ball(suit, (.565 * s, .865, .012), (.112, .108, .112))
        q.box(suit, (0, .885, .225), (.36, .17, .1), .05, 4, rot=(-5, 0, 0))
        q.torus(suit, (0, 1.315, .0), .2, .062, sc=(1, .92), rot=(9, 0, 0), flat=True)
    def folds(x, y, z):
        r = math.hypot(x, z * 1.2); d = 0
        if abs(x) > .3:
            u = (abs(x) - .255) / .36; d += .0085 * sin(u * 46 + z * 14) * (gauss(u - .5, .14) + .8 * gauss(u - .86, .1))
        else:
            a = math.atan2(x, z); d += .008 * sin(y * 95 + sin(a * 3) * 1.7) * gauss(y - .845, .05) * (.55 + .45 * sin(a * 2 + 1)); d += .006 * sin(a * 5 + y * 26) * gauss(y - 1.0, .1) * (0 if abs(x) < .19 and z > 0 else 1)
        return d
    fuse(p, suit, b, .0125, 4, 7000, disp=folds)
    p.tube(suit2, [(0, y, z) for y, z in ((.985, .238), (1.05, .234), (1.12, .226), (1.18, .212), (1.235, .19))], .0085, 8)
    for s in S2:
        p.tube(suit2, curve([(s * .172, .95, .222), (s * .182, .9, .236), (s * .15, .835, .262)], 8), .0105, 7)     # pocket mouths
        x = s * .062; l = 1.005 if s < 0 else 1.045
        p.tube(cord, curve([(x, 1.262, .2), (x * 1.18, 1.2, .238), (x * 1.3, l + .06, .25), (x * 1.32, l, .252)], 10), .0092, 7); p.cap(steel, (x * 1.32, l + .008, .252), (x * 1.33, l - .028, .254), .0125, seg=10)
        p.ball(steel, (x, 1.262, .2), (.016, .016, .01), seg=10)
    def rib(q, mm, a, b, r0, r1, n, sq=1.0):          # ribbed knit
        t = bmesh.new(); A, C = Vector(a), Vector(b); d = (C - A).normalized(); N = n * 4; lay = []
        u = d.cross(Vector((0, 0, 1))); u = u.normalized() if u.length > .01 else Vector((1, 0, 0)); v = d.cross(u).normalized()
        for k, rr in ((0, .86), (.12, 1), (.5, 1.03), (.88, 1), (1, .86)):
            c = A + (C - A) * k; r = (r0 + (r1 - r0) * k) * rr; lay.append([t.verts.new(B(*(c + (u * cos(i / N * math.tau) + v * sin(i / N * math.tau) * sq) * (r + .0055 * cos(i / 4 * math.tau))))) for i in range(N)])
        for a1, b1 in zip(lay, lay[1:]):
            for i in range(N): t.faces.new((a1[i], a1[(i + 1) % N], b1[(i + 1) % N], b1[i]))
        bmesh.ops.recalc_face_normals(t, faces=t.faces[:]); q.add(t, mm)
    rib(p, suit2, (0, .705, 0), (0, .795, 0), .285, .3, 26, .8)
    for s in S2: rib(p, suit2, (.575 * s, .858, .012), (.634 * s, .782, .02), .092, .083, 13)
    for mm, x, y, z, r in ((pink, -.165, 1.1, .2, .034), (yellow, .15, 1.125, .19, .022), (cyan, .205, .99, .2, .026), (pink, .235, 1.045, .165, .014), (yellow, -.2, 1.03, .195, .013), (cyan, -.13, 1.16, .195, .012)): p.ball(mm, (x, y, z), (r, r * 1.05, .02), rot=(-8, x * 200, 0), seg=14)
    R.bind(p, ARMS)
    p = Part('hero_pants')
    def b(q):
        q.lathe(suit2, (0, 0, 0), [(0, .63), (.17, .64), (.245, .69), (.265, .76), (.25, .82), (0, .84)], sc=(1, .8), seg=32)
        for s in S2: q.cap(suit2, m(HP, s), m(KN, s), .135, .122); q.cap(suit2, m(KN, s), (.15 * s, .265, 0), .12, .118); q.ball(suit2, (.15 * s, .275, 0), (.132, .085, .13))
    fuse(p, suit2, b, .014, 4, 3000, disp=lambda x, y, z: .0085 * sin(y * 105 + z * 12 + x * 9) * (gauss(y - .46, .06) + gauss(y - .28, .05)))
    R.bind(p, LEGS)
    for s, n in ((-1, 'L'), (1, 'R')):
        p = Part('hero_hand' + n); hand(p, glove, s, (WR[0], WR[1], WR[2]), 1.12, 1100); p.torus(cyan, (.645 * s, .766, .022), .083, .016, rot=(0, 0, s * 41), flat=True, seg=28); R.bind(p, ['hand' + n])
        p = Part('hero_shoe' + n); shoe(p, glove, sole, s, .152, 1.12, cord, sole); R.bind(p, ['foot' + n])
    # head: a hood with a real opening, and the white dog mask set inside it
    p = Part('hero_head'); EAR = 13
    def ear(q, mm, k, dz, dy=0, h=1):
        for s in S2: q.lathe(mm, (s * .275, 2.0 + dy, -.01 + dz), [(0, -.12), (.17 * k, -.1), (.182 * k, .02), (.172 * k, .16), (.142 * k, .31), (.098 * k, .46 * h), (.05 * k, .59 * h), (.018 * k, .665 * h), (0, .675 * h)], 26, sc=(1, .62), rot=(-5, 0, -s * EAR))
    def b(q):
        q.ball(suit, (0, 1.77, -.03), (.505, .475, .47), seg=48); q.ball(suit, (0, 1.9, -.2), (.33, .31, .32)); q.ball(suit, (0, 1.6, .02), (.42, .3, .42)); ear(q, suit, 1, 0)
        q.torus(suit, (0, 1.705, .335), .345, .062, sc=(1, .98), rot=(-3, 0, 0), seg=48, rs=14)
    def c(q):
        q.ball(suit, (0, 1.7, .5), (.335, .33, .42), seg=44); ear(q, suit, .74, .095, .045)
    fuse(p, suit, b, .0135, 5, 7500, cut=c, resmooth=4, disp=lambda x, y, z: .006 * sin(z * 60 + y * 14) * gauss(y - 1.42, .07) * (1 if z < .2 else 0))
    ear(p, purple, .74, .038, .02, .88)
    def b(q):
        q.ball(white, (0, 1.7, .05), (.385, .37, .36), seg=44); q.ball(white, (0, 1.585, .37), (.135, .1, .125)); q.ball(white, (0, 1.605, .3), (.17, .125, .13))
        for s in S2: q.ball(white, (s * .085, 1.572, .4), (.088, .078, .08))
        q.ball(white, (0, 1.525, .36), (.095, .06, .09))
    fuse(p, white, b, .0125, 5, 3600)
    f0, FR = (0, 1.7, .05), (.387, .372, .362)
    p.patch(vrim, f0, FR, 0, 17, 112, 37, .5, .004, .026); p.patch(visor, f0, FR, 0, 17, 104, 30, .5, .012, .032)
    for s in S2: p.patch(ink, f0, FR, s * 21, 16.5, 15, 18, .62, .037, .011); p.patch(eyew, f0, FR, s * 21 - 3.2, 20.5, 4.2, 5, .9, .047, .004)
    p.patch(eyew, f0, FR, -35, 25, 15, 2.6, .9, .042, .004)
    p.ball(ink, (0, 1.648, .488), (.064, .044, .042), seg=26); p.ball(ink, (0, 1.628, .48), (.036, .036, .03), seg=16); p.ball(eyew, (-.02, 1.668, .52), (.016, .008, .007), rot=(-30, 0, 10), seg=10)
    p.tube(red, [(0, 1.605, .492), (0, 1.565, .489)], .0062, 6)
    for s in S2: p.tube(red, curve([(0, 1.565, .489), (s * .03, 1.546, .488), (s * .068, 1.55, .474), (s * .098, 1.572, .452)], 10), .0068, 6, taper=[1] * 8 + [.8, .6, .35])
    for s in S2:
        for i in range(2): p.ball(red, (s * (.1 + i * .026), 1.592 - i * .021, .462 - i * .014), .0055, seg=6)
    R.bind(p, ['head'])
# ================================================================ people
P = coll('person')
if want('person'):
    cols.append(P)
    look = mat('look', '#ffffff', .85); skin = mat('skin', '#ffffff', .55); hair = mat('hair', '#ffffff', .55); pants = mat('pants', '#ffffff', .88); shoem = mat('shoe', '#3a4152', .6); blush = mat('blush', '#ec8f86', .8); lip = mat('lip', '#9c4a45', .6); frame = mat('frame', '#2b3140', .3, .3); bagm = mat('bag', '#96602f', .65); shirt = mat('shirt', '#fbf8f1', .85); apron = mat('apron', '#3f8a6b', .85)
    SH, EL, WR, HP, KN, AN = (.225, 1.115, 0), (.385, .93, -.01), (.535, .75, .02), (.112, .72, 0), (.122, .45, .01), (.125, .19, -.01)
    R = Rig('person', P, bones(SH, EL, WR, HP, KN, AN, .74, 1.1, 1.22, 1.6)); ARMS = ['spine', 'armL', 'armR', 'foreL', 'foreR']; LEGS = ['hips', 'legL', 'legR', 'shinL', 'shinR']; m = lambda p, s: (p[0] * s, p[1], p[2])
    p = Part('p_top')
    def b(q):
        q.lathe(look, (0, 0, 0), [(0, .69), (.235, .69), (.262, .71), (.262, .8), (.245, .92), (.248, 1.02), (.232, 1.1), (.17, 1.175), (.11, 1.21), (0, 1.215)], sc=(1, .78), seg=36)
        for s in S2: q.ball(look, (s * .175, 1.1, 0), (.11, .1, .11)); q.cap(look, m(SH, s), m(EL, s), .09, .084); q.cap(look, m(EL, s), (s * .515, .775, .018), .083, .079)
    def folds(x, y, z):
        if abs(x) > .26: u = (abs(x) - .225) / .31; return .0065 * sin(u * 42 + z * 14) * (gauss(u - .52, .13) + .7 * gauss(u - .92, .1))
        a = math.atan2(x, z); return .0065 * sin(y * 80 + sin(a * 3) * 2) * gauss(y - .8, .06) + .005 * sin(a * 6 + y * 22) * gauss(y - .95, .1)
    fuse(p, look, b, .0125, 4, 4200, disp=folds)
    p.torus(look, (0, .7, 0), .25, .017, sc=(1, .78), flat=True, rs=8)
    for s in S2:
        p.torus(look, (.524 * s, .763, .02), .078, .014, rot=(0, 0, s * 40), flat=True, seg=24, rs=8)
        p.cap(shirt, (s * .015, 1.195, .135), (s * .095, 1.23, .085), .026, .03, seg=12); p.cap(shirt, (s * .02, 1.19, .137), (s * .06, 1.145, .175), .024, .01, seg=10)      # collar
    p.torus(shirt, (0, 1.225, 0), .115, .03, sc=(1, .92), rot=(10, 0, 0), flat=True)
    p.tube(look, [(.012, y, z) for y, z in ((.71, .212), (.8, .211), (.92, .198), (1.04, .199), (1.13, .175))], .008, 6)
    for y, z in ((.78, .214), (.89, .204), (1.0, .203), (1.09, .189)): p.ball(shirt, (-.012, y, z), (.014, .014, .007), seg=10)
    R.bind(p, ARMS)
    p = Part('p_pants')
    def b(q):
        q.lathe(pants, (0, 0, 0), [(0, .6), (.15, .61), (.215, .66), (.232, .72), (.22, .77), (0, .78)], sc=(1, .8), seg=30)
        for s in S2: q.cap(pants, m(HP, s), m(KN, s), .115, .104); q.cap(pants, m(KN, s), (.125 * s, .225, 0), .102, .1)
    fuse(p, pants, b, .014, 4, 2200, disp=lambda x, y, z: .007 * sin(y * 100 + z * 12 + x * 9) * (gauss(y - .45, .06) + .8 * gauss(y - .24, .05)))
    for s in S2: p.torus(pants, (s * .125, .2, 0), .096, .016, flat=True, seg=24, rs=8)
    R.bind(p, LEGS)
    for s, n in ((-1, 'L'), (1, 'R')):
        p = Part('p_hand' + n); hand(p, skin, s, WR, .92, 700); R.bind(p, ['hand' + n])
        p = Part('p_shoe' + n); shoe(p, shoem, sole, s, .127, .96, None, None, 900); R.bind(p, ['foot' + n])
    p = Part('p_head'); C0, RR = (0, 1.6, 0), (.375, .37, .35)
    def b(q):
        q.ball(skin, C0, RR, seg=44); q.ball(skin, (0, 1.49, .04), (.31, .24, .29)); q.cap(skin, (0, 1.12, 0), (0, 1.36, 0), .092)
        for s in S2: q.ball(skin, (s * .37, 1.565, -.01), (.055, .085, .06), rot=(0, 0, -s * 8)); q.ball(skin, (s * .17, 1.485, .235), (.11, .09, .1))
        q.ball(skin, (0, 1.535, .345), (.044, .04, .05)); q.ball(skin, (0, 1.4, .24), (.09, .06, .07))
    def c(q):
        for s in S2: q.ball(skin, (s * .428, 1.565, .015), (.035, .05, .038))
    fuse(p, skin, b, .0125, 5, 4200, cut=c, resmooth=2)
    EC, ER = (0, 1.585, .0), (.372, .37, .352)
    for s in S2:
        p.patch(eyew, EC, ER, s * 20, 3, 15, 20, 1, -.006, .012); p.patch(ink, EC, ER, s * 19.2, 2.4, 10.5, 16, 1, .004, .01); p.ball(eyew, (s * .122 - .014, 1.632, .352), (.014, .018, .008), seg=10); p.ball(eyew, (s * .122 + .012, 1.58, .357), (.007, .009, .005), seg=8)
        p.tube(ink, curve([(s * .066, 1.65, .347), (s * .118, 1.672, .335), (s * .182, 1.645, .312)], 8), .0085, 7, taper=[.5, .8, 1, 1, 1, 1, 1, .9, .6])          # lash line
        p.patch(blush, (0, 1.485, .04), (.32, .25, .3), s * 40, 0, 20, 17, 1, .004, .003)
        p.tube(hair, curve([(s * .055, 1.728, .322), (s * .125, 1.752, .302), (s * .195, 1.725, .262)], 8), .0165, 8, taper=[.6, .85, 1, 1.05, 1, .95, .8, .6, .35])
    p.tube(lip, curve([(-.062, 1.45, .312), (-.03, 1.434, .325), (.03, 1.434, .325), (.062, 1.45, .312)], 10), .0085, 7, taper=[.4, .7, .9, 1, 1, 1, 1, 1, .9, .7, .4])
    R.bind(p, ['head'])
    def scalp(a, b, k=1.0): a, b = math.radians(a), math.radians(b); return (sin(a) * cos(b) * .4 * k, 1.62 + sin(b) * .39 * k, cos(a) * cos(b) * .375 * k - .005)
    def lock(q, pts, r, k=1.03): q.tube(hair, curve([scalp(*z, k) for z in pts], 12), r, 12, taper=[.55, .8, .95, 1, 1, 1, .98, .92, .84, .72, .56, .36, .12])
    def cap_(q): q.ball(hair, (0, 1.645, -.035), (.408, .392, .38), seg=44)
    def face_cut(hi):
        def c(q): q.ball(hair, (0, 1.5, .32), (.335, hi, .36), seg=36); q.box(hair, (0, 1.2, .1), (1.4, .5, 1.6), 0); [q.ball(hair, (s * .4, 1.55, .03), (.09, .11, .1)) for s in S2]
        return c
    strands = lambda amp, n: (lambda x, y, z: amp * sin(math.atan2(x, z + .3) * n + y * 9))
    def hair_(i, build, cut, disp, tris=3600): h = Part('hair%d' % i); fuse(h, hair, build, .0135, 3, tris, cut=cut, disp=disp, resmooth=3); return h
    def b0(q):
        cap_(q)
    h = hair_(0, b0, face_cut(.25), strands(.0045, 34), 2400)
    def fr(q):
        for a0, a1, a2, r in ((-28, -40, -52, .07), (-14, -30, -46, .078), (2, -12, -30, .085), (16, 10, -6, .08), (24, 32, 26, .072), (30, 46, 56, .062)): lock(q, [(a0 * .8, 68), (a1, 50), (a2, 30)], r)
        for s in S2: lock(q, [(s * 74, 40), (s * 78, 20), (s * 77, 2)], .05)
    fuse(h, hair, fr, .012, 2, 2600, disp=strands(.003, 40)); R.bind(h, ['head'])
    def b1(q): cap_(q); q.ball(hair, (0, 1.46, -.17), (.37, .4, .24)); q.ball(hair, (0, 1.24, -.19), (.31, .2, .17)); [q.tube(hair, curve([scalp(s * 58, 48), scalp(s * 74, 18, 1.05), (s * .375, 1.42, .08), (s * .325, 1.16, .1)], 14), .085, 14, taper=[.6, .85, 1, 1.05, 1.08, 1.08, 1.05, 1, .95, .88, .8, .68, .52, .34, .12]) for s in S2]
    h = hair_(1, b1, lambda q: (q.ball(hair, (0, 1.5, .34), (.33, .27, .36), seg=36)), strands(.005, 36), 4200)
    def fr(q):
        for a0, a1, a2, r in ((14, -8, -34, .08), (6, -20, -52, .082), (18, 14, 0, .076), (22, 36, 50, .078), (20, 28, 30, .07)): lock(q, [(a0, 70), (a1, 50), (a2, 28)], r)
    fuse(h, hair, fr, .012, 2, 2200, disp=strands(.003, 40)); R.bind(h, ['head'])
    def b2(q): cap_(q); q.ball(hair, (0, 2.06, -.12), (.165, .15, .165)); q.torus(hair, (0, 1.985, -.1), .1, .05, flat=True, rot=(-10, 0, 0))
    h = hair_(2, b2, face_cut(.285), lambda x, y, z: .0055 * sin(math.atan2(x, z + .1) * 26 + (y > 1.97) * y * 60), 3600)
    h.torus(blush, (0, 1.975, -.1), .108, .02, flat=True, rot=(-10, 0, 0))
    def fr(q): lock(q, [(0, 66), (-24, 48), (-50, 26)], .066); lock(q, [(4, 66), (26, 48), (52, 26)], .066); [lock(q, [(s * 66, 34), (s * 71, 14), (s * 68, -8)], .03) for s in S2]
    fuse(h, hair, fr, .012, 2, 1300, disp=strands(.003, 40)); R.bind(h, ['head'])
    def b3(q):
        for s in S2: q.ball(hair, (s * .345, 1.6, -.09), (.075, .13, .17)); q.ball(hair, (s * .32, 1.55, -.18), (.09, .13, .12))
        q.ball(hair, (0, 1.52, -.275), (.29, .15, .1))
    h = hair_(3, b3, None, strands(.004, 40), 1800)
    def fr(q):
        for s in S2: q.tube(hair, curve([(s * .008, 1.485, .35), (s * .07, 1.482, .348), (s * .135, 1.45, .312)], 8), .036, 12, taper=[.7, .95, 1.05, 1.05, 1, .88, .7, .45, .15])
    fuse(h, hair, fr, .009, 2, 700); R.bind(h, ['head'])
    def b4(q):
        cap_(q); rnd = random.Random(7)
        for k in range(120):
            y = 1 - (k + .5) / 120 * 1.25; r = math.sqrt(max(0, 1 - y * y)); a = k * 2.39996; x, z = sin(a) * r, cos(a) * r
            if z > .25 and y < .5: continue
            q.ball(hair, (x * .405, 1.635 + y * .395, z * .38 - .03), rnd.uniform(.062, .088), seg=12)
    h = hair_(4, b4, lambda q: q.ball(hair, (0, 1.49, .34), (.31, .27, .36), seg=36), None, 5200); R.bind(h, ['head'])
    g = Part('glasses')
    for s in S2: g.torus(frame, (s * .128, 1.592, .372), .086, .0115, rot=(0, 0, s * -12) if False else (0, 0, 0), seg=30, rs=8); g.tube(frame, curve([(s * .212, 1.6, .362), (s * .33, 1.6, .22), (s * .385, 1.59, .02)], 8), .0095, 7)
    g.tube(frame, curve([(-.045, 1.605, .376), (0, 1.62, .386), (.045, 1.605, .376)], 6), .0095, 7); R.bind(g, ['head'])
    g = Part('bagp'); g.box(bagm, (.31, .7, .02), (.11, .23, .27), .04, 4); g.box(bagm, (.345, .75, .02), (.07, .13, .285), .03, 4); g.ball(gold, (.385, .7, .02), .017, seg=10)
    g.tube(bagm, curve([(.31, .8, .12), (.2, .97, .215), (0, 1.1, .2), (-.15, 1.215, .1), (-.17, 1.225, 0), (-.12, 1.2, -.12), (.08, 1.02, -.22), (.31, .8, -.09)], 30), .017, 8); R.bind(g, ['spine'])
    g = Part('apronp')
    def b(q):
        q.lathe(apron, (0, 0, 0), [(0, .46), (.285, .46), (.285, .5), (.272, .72), (.262, .86), (.258, 1.02), (0, 1.03)], sc=(1, .84), seg=44)
    def c(q): q.lathe(apron, (0, .3, 0), [(0, 0), (.268, 0), (.268, .2), (.25, .8), (0, .8)], sc=(1, .8), seg=44); q.box(apron, (0, .7, -.5), (1.4, 1.2, 1.06), 0); [q.box(apron, (s * .3, 1.0, .1), (.3, .3, .7), .1) for s in S2]
    fuse(g, apron, b, .011, 2, 1500, cut=c, resmooth=1); g.box(apron, (0, .73, .24), (.2, .12, .03), .012, 3, rot=(-3, 0, 0))
    for s in S2: g.tube(apron, curve([(s * .13, 1.0, .215), (s * .15, 1.12, .165), (s * .13, 1.215, .07)], 8), .013, 7)
    R.bind(g, ['spine', 'hips'], 2)
# ================================================================ the street's four troubles
def eyes(C, par, c, R, au, av, w, h):
    for s in S2:
        n = 'L' if s < 0 else 'R'; a = math.radians(au * s); bv = math.radians(av); p = (c[0] + R[0] * sin(a) * cos(bv), c[1] + R[1] * sin(bv), c[2] + R[2] * cos(a) * cos(bv))
        e = Part(C.name + '_eye' + n, p, par); e.ball(eyew, p, (w, h, w * .5), rot=(0, au * s * .6, 0), seg=30); q = (p[0] - s * w * .1, p[1] - h * .04, p[2] + w * .24)
        e.ball(ink, q, (w * .6, h * .62, w * .3), seg=24); e.ball(eyew, (q[0] - w * .2, q[1] + h * .24, q[2] + w * .245), (w * .17, h * .17, w * .07), seg=12); e.ball(eyew, (q[0] + w * .18, q[1] - h * .24, q[2] + w * .25), (w * .08, h * .08, w * .04), seg=8); e.done(C)
        b = Part(C.name + '_brow' + n, (p[0], p[1] + h * 1.32, p[2]), par); b.tube(ink, curve([(p[0] - w * .95, p[1] + h * 1.24, p[2] + w * .3), (p[0], p[1] + h * 1.4, p[2] + w * .42), (p[0] + w * .95, p[1] + h * 1.24, p[2] + w * .3)], 8), w * .19, 9, taper=[.5, .8, 1, 1.05, 1.05, 1.05, 1, .8, .5]); b.done(C)
def smile(p, y, z, w, r=.015): p.tube(ink, curve([(-w, y + w * .3, z - .012), (-w * .5, y, z), (w * .5, y, z), (w, y + w * .3, z - .012)], 12), r, 8, taper=[.45, .75, .95, 1, 1, 1, 1, 1, 1, 1, .95, .75, .45])
red = mat('red', '#e0362f', .24); A = coll('alarm')
if want('alarm'):
    cols.append(A); cream = mat('cream', '#fff3d2', .5); ab = Part('alarm', (0, 0, 0))
    ab.lathe(red, (0, .9, -.26), [(0, 0), (.36, 0), (.47, .02), (.545, .07), (.575, .16), (.58, .3), (.565, .42), (.53, .475), (.49, .485), (.465, .46), (.455, .42), (0, .42)], 64, rot=(-90, 0, 0)); ab.torus(steel, (0, .9, .205), .487, .024, seg=60, rs=12); ab.lathe(cream, (0, .9, .15), [(0, 0), (.47, 0), (.47, .015), (.3, .035), (0, .045)], 60, rot=(-90, 0, 0))
    for i in range(12):
        q = i / 12 * math.tau; big = i % 3 == 0; r = .425; l = .05 if big else .022; ab.cap(ink if big else red, (sin(q) * (r - l), .9 + cos(q) * (r - l), .172), (sin(q) * r, .9 + cos(q) * r, .17), .014 if big else .009, seg=10)
    smile(ab, .675, .2, .13, .0145); blush2 = mat('blush2', '#ff9d8a', .8)
    for s in S2: ab.ball(blush2, (s * .27, .74, .18), (.06, .042, .012), seg=16); ab.tube(steel, curve([(s * .3, .47, -.02), (s * .38, .28, .0), (s * .42, .1, .03)], 8), .046, 14, taper=[1, 1, .98, .95, .9, .88, .86, .85, .85]); ab.ball(red, (s * .43, .07, .05), (.1, .07, .125), seg=22)
    ab.tube(steel, curve([(-.12, 1.45, 0), (-.13, 1.66, 0), (0, 1.8, 0), (.13, 1.66, 0), (.12, 1.45, 0)], 24), .024, 12); ab.done(A)
    for s in S2:
        a = -s * 36; bl = Part('alarm_bell' + ('L' if s < 0 else 'R'), (s * .34, 1.42, -.02), ab); bl.lathe(steel, (s * .355, 1.45, -.02), [(0, .0), (.27, 0), (.285, .018), (.275, .06), (.24, .15), (.165, .225), (.07, .26), (0, .265)], 44, rot=(0, 0, a)); bl.ball(red, (s * .515, 1.67, -.02), .045, seg=16); bl.cap(steel, (s * .27, 1.33, -.02), (s * .355, 1.45, -.02), .032); bl.done(A)
    hm = Part('alarm_hammer', (0, 1.44, -.02), ab); hm.cap(steel, (0, 1.42, -.02), (0, 1.58, -.02), .018); hm.cap(ink, (-.05, 1.6, -.02), (.05, 1.6, -.02), .045); hm.done(A)
    eyes(A, ab, (0, .9, -.0), (.5, .5, .2), 24, 13, .1, .122)
    for nm, l, w in (('alarm_hm', .32, .013), ('alarm_hh', .21, .019)): x = Part(nm, (0, .845, .215), ab); x.cap(ink, (0, .845, .215), (0, .845 + l, .215), w, w * .55, seg=10); x.ball(gold, (0, .845, .222), (.034, .034, .022), seg=16); x.done(A)
I = coll('inbox'); N = coll('notif'); K = coll('car'); G = coll('pigeon'); C = coll('cat'); badge = mat('badge', '#e5244c', .28)
if want('inbox'):
    cols.append(I); vio = mat('vio', '#9b52f2', .3); vio2 = mat('vio2', '#6b2cc4', .4); blue = mat('pline', '#8fa9cc', .8); ib = Part('inbox', (0, 0, 0))
    ib.box(vio, (0, .54, 0), (1.18, .82, .68), .17, 7); ib.box(vio2, (0, .93, 0), (.9, .07, .36), .03, 4); ib.box(ink, (0, .955, 0), (.78, .04, .24), .018, 3); ib.box(vio2, (0, .19, 0), (1.09, .16, .6), .07, 5); ib.box(mat('vio3', '#b87dff', .28), (0, .83, .305), (.88, .07, .1), .034, 5)
    for x, z, r, y in ((-.22, .03, 7, 1.05), (.17, -.02, -6, 1.09), (-.02, -.06, 1, 1.02)):
        ib.box(paper, (x, y, z), (.36, .34, .022), .01, 2, rot=(6, 0, r)); ib.tube(blue, [(x - .15 + r * .002, y + .13, z + .012), (x, y + .02, z + .02), (x + .15, y + .13 - r * .004, z + .012)], .007, 6)
    smile(ib, .385, .345, .12)
    for s in S2: ib.ball(mat('blush3', '#d9a0ff', .7), (s * .36, .45, .33), (.065, .042, .016), seg=16); ib.cap(vio2, (s * .3, .18, .05), (s * .32, .07, .08), .085, .075); ib.ball(vio2, (s * .325, .06, .13), (.12, .065, .16), seg=22)
    ib.ball(badge, (.53, .97, .27), (.18, .18, .1), seg=34); ib.torus(eyew, (.53, .97, .3), .165, .016, seg=36, rs=8); ib.done(I)
    for k in range(4): en = Part('inbox_env%d' % k, (0, 0, 0), ib); en.box(paper, (0, 0, 0), (.32, .21, .035), .016, 3); en.tube(blue, [(-.145, .092, .019), (0, -.012, .022), (.145, .092, .019)], .0085, 8); en.ball(badge, (0, -.012, .022), (.026, .026, .01), seg=12); en.done(I)
    eyes(I, ib, (0, .56, 0), (.44, .3, .335), 26, 13, .102, .128)
if want('notif'):
    cols.append(N); rd = mat('bellred', '#f4483f', .22); nb = Part('notif', (0, .5, 0))
    nb.lathe(rd, (0, 0, 0), [(0, .3), (.52, .3), (.585, .315), (.6, .35), (.58, .4), (.5, .47), (.445, .58), (.42, .75), (.405, .93), (.37, 1.1), (.3, 1.23), (.19, 1.31), (.08, 1.34), (0, 1.345)], 60, sc=(1, .88)); nb.torus(gold, (0, .36, 0), .588, .03, sc=(1, .88), flat=True, seg=60); nb.torus(gold, (0, 1.17, 0), .345, .017, sc=(1, .88), flat=True, seg=48)
    nb.torus(gold, (0, 1.42, 0), .085, .034, seg=30, rs=12); smile(nb, .6, .405, .115); [nb.ball(mat('blush4', '#ffb09a', .7), (s * .27, .68, .33), (.055, .038, .02), rot=(0, s * 35, 0), seg=16) for s in S2]
    nb.ball(badge, (.42, 1.22, .2), (.2, .2, .11), seg=34); nb.torus(eyew, (.42, 1.22, .235), .182, .017, seg=36, rs=8); nb.done(N)
    cl = Part('notif_clap', (0, .42, 0), nb); cl.ball(gold, (0, .23, 0), .13, seg=28); cl.cap(gold, (0, .4, 0), (0, .25, 0), .03); cl.done(N); eyes(N, nb, (0, .85, 0), (.42, .5, .365), 24, 9, .102, .13)
if want('car'):
    cols.append(K); paint = mat('paint', '#ff8a1f', .2); glassy = mat('glassy', '#a9dcf5', .06); tyre = mat('tyre', '#22262f', .85); lampm = mat('lamp', '#fff3b8', .2, 0, '#ffe58a', .8); tail = mat('tail', '#e0342f', .25, 0, '#c01810', .5); cb = Part('car', (0, 0, 0))
    def b(q):
        q.box(paint, (0, .44, 0), (.98, .34, 1.72), .15, 6); q.ball(paint, (0, .52, .5), (.44, .16, .4)); q.box(paint, (0, .78, -.12), (.82, .44, .92), .2, 7)
        for s in S2:
            for z in (-.53, .53): q.ball(paint, (s * .42, .36, z), (.13, .24, .29))
    def c(q):
        for s in S2:
            for z in (-.53, .53): q.cyl(paint, (s * .75, .2, z), .235, .5, bev=.01, rot=(0, 0, s * 90), seg=30)
        q.box(paint, (0, .1, 0), (1.4, .2, 2.4), 0)
    fuse(cb, paint, b, .017, 6, 5200, cut=c, resmooth=3)
    cb.box(glassy, (0, .815, .325), (.64, .26, .07), .033, 5, rot=(-17, 0, 0)); cb.box(glassy, (0, .815, -.565), (.62, .23, .06), .028, 4, rot=(13, 0, 0))
    for s in S2:
        cb.box(glassy, (s * .392, .82, .07), (.05, .22, .3), .024, 4); cb.box(glassy, (s * .392, .82, -.28), (.05, .22, .26), .024, 4); cb.torus(steel, (s * .33, .49, .845), .108, .02, seg=30); cb.ball(lampm, (s * .33, .49, .835), (.1, .1, .05), seg=26); cb.box(tail, (s * .34, .5, -.855), (.18, .09, .04), .018, 3); cb.cap(paint, (s * .43, .7, .24), (s * .5, .72, .25), .02); cb.ball(paint, (s * .53, .735, .25), (.065, .05, .04), seg=18); cb.box(steel, (s * .497, .56, -.02), (.02, .02, .12), .008, 2)
    cb.box(ink, (0, .44, .865), (.32, .1, .03), .014, 3); cb.box(steel, (0, .275, .87), (.95, .085, .09), .04, 5); cb.box(steel, (0, .275, -.87), (.95, .085, .09), .04, 5); cb.box(sole, (0, .275, .92), (.27, .07, .012), .005, 1)
    for i in range(6): cb.box(steel, (-.125 + i * .05, .44, .882), (.014, .085, .014), .004, 1)
    for x in (-.25, .25): cb.box(steel, (x, 1.01, -.12), (.025, .025, .6), .01, 2)
    cb.done(K)
    for s in S2:
        for z in (-.53, .53): w = Part('car_w%s%s' % ('L' if s < 0 else 'R', 'f' if z > 0 else 'b'), (s * .44, .2, z), cb); w.torus(tyre, (s * .44, .2, z), .135, .07, rot=(0, 90, 0), seg=30, rs=14); w.lathe(steel, (s * .4, .2, z), [(0, 0), (.12, 0), (.12, .06), (.09, .075), (.05, .065), (.045, .095), (0, .1)], 24, rot=(0, 0, -s * 90)); w.done(K)
    eyes(K, cb, (0, .82, .24), (.37, .2, .16), 25, 0, .105, .115)
if want('pigeon'):
    cols.append(G); grey = mat('pg', '#a6b2c3', .75); dg = mat('pg2', '#66748a', .7); neck = mat('pgn', '#4f9c8a', .35); beak = mat('beak', '#f2a73b', .5); pg = Part('pigeon', (0, 0, 0))
    def b(q): q.ball(grey, (0, .105, 0), (.064, .062, .092), rot=(-16, 0, 0)); q.cap(grey, (0, .1, -.06), (0, .078, -.165), .034, .014); q.cap(grey, (0, .13, .05), (0, .16, .062), .04, .033)
    fuse(pg, grey, b, .007, 4, 700)
    for s in S2:
        pg.tube(beak, [(s * .024, .06, .005), (s * .026, .008, .008)], .0055, 6)
        for a in (-28, 0, 28): pg.cap(beak, (s * .026, .006, .008), (s * .026 + sin(math.radians(a)) * .024, .004, .012 + cos(math.radians(a)) * .024), .0045, seg=5)
    pg.done(G); h = Part('pigeon_head', (0, .15, .055), pg); h.ball(dg, (0, .2, .078), (.036, .037, .04), seg=18); h.cap(neck, (0, .15, .056), (0, .185, .07), .037, .032); h.cap(beak, (0, .196, .112), (0, .19, .136), .009, .004, seg=8); h.ball(sole, (0, .204, .116), (.009, .006, .009), seg=8)
    for s in S2: h.ball(badge, (s * .031, .208, .09), .0085, seg=10); h.ball(ink, (s * .0355, .208, .093), .0055, seg=8)
    h.done(G)
    for s in S2:
        w = Part('pigeon_w' + ('L' if s < 0 else 'R'), (s * .05, .14, .02), pg); w.ball(grey, (s * .06, .118, -.025), (.016, .042, .09), rot=(-8, 0, 0), seg=16); w.ball(dg, (s * .064, .112, -.075), (.013, .026, .075), rot=(-10, 0, 0), seg=14); w.done(G)
if want('cat'):
    cols.append(C); fur = mat('fur', '#ffffff', .95); pinkn = mat('catnose', '#e58a8a', .6); ct = Part('cat', (0, 0, 0))
    def b(q):
        q.ball(fur, (0, .14, -.05), (.125, .14, .145)); q.ball(fur, (0, .2, .03), (.092, .13, .095)); q.ball(fur, (0, .28, .045), (.07, .07, .07))
        for s in S2: q.cap(fur, (s * .05, .16, .09), (s * .05, .03, .11), .034, .03); q.ball(fur, (s * .05, .025, .13), (.035, .025, .045)); q.ball(fur, (s * .1, .07, -.02), (.055, .07, .1)); q.ball(fur, (s * .11, .022, .06), (.034, .022, .05))
    fuse(ct, fur, b, .011, 4, 1600); ct.done(C); h = Part('cat_head', (0, .32, .05), ct)
    def b(q):
        q.ball(fur, (0, .4, .06), (.128, .108, .108)); q.ball(fur, (0, .375, .14), (.055, .036, .035))
        for s in S2: q.ball(fur, (s * .06, .375, .1), (.06, .05, .05)); q.lathe(fur, (s * .082, .46, .045), [(0, -.03), (.052, -.02), (.044, .03), (.02, .075), (0, .092)], 14, sc=(1, .6), rot=(0, 0, -s * 14))
    fuse(h, fur, b, .009, 3, 1500); h.ball(pinkn, (0, .39, .172), (.014, .01, .008), seg=10); green = mat('cateye', '#9bd034', .15)
    for s in S2:
        h.ball(green, (s * .055, .418, .145), (.026, .028, .014), rot=(0, s * 20, 0), seg=18); h.ball(ink, (s * .057, .418, .1535), (.0085, .022, .008), rot=(0, s * 20, 0), seg=12); h.ball(eyew, (s * .057 - .008, .428, .16), .005, seg=6); h.ball(pinkn, (s * .084, .478, .067), (.022, .034, .008), rot=(0, 0, -s * 14), seg=12)
        for i in range(2): h.tube(eyew, [(s * .05, .378 - i * .012, .155), (s * .15, .388 - i * .026, .13)], .0018, 4)
    h.done(C); tl = Part('cat_tail', (0, .06, -.16), ct); tl.tube(fur, curve([(0, .06, -.15), (.08, .045, -.25), (.2, .05, -.24), (.27, .1, -.16), (.27, .17, -.12)], 16), .032, 12, taper=[1] * 12 + [.98, .92, .82, .62, .25]); tl.done(C)
fl = Part('AOFLOOR'); fl.box(sole, (0, -.02, 0), (40, .04, 40), 0); fl.done(bpy.context.scene.collection)
bpy.context.view_layer.update()
for col in cols:
    vis = [o for o in col.objects if o.type == 'MESH']
    if col is P:
        base = [o for o in vis if not o.name.startswith(('hair', 'glasses', 'bagp', 'apronp'))]; bake_ao(base, .4, 80)
        for o in vis:
            if o not in base: bake_ao([o], .25, 48)
    else:
        env = [o for o in vis if '_env' in o.name]; bake_ao([o for o in vis if o not in env], .4, 80)
        for o in env: bake_ao([o], .2, 32, floor=False)
def tris(o): o.data.calc_loop_triangles(); return len(o.data.loop_triangles)
print('tris', {c.name: sum(tris(o) for o in c.objects if o.type == 'MESH') for c in cols})
for o in bpy.data.objects: o.hide_render = False
bpy.ops.wm.save_as_mainfile(filepath=OUT.replace('.glb', '.blend'))
for c in cols:
    ms = [o for o in c.objects if o.type == 'MESH']; fold(ms)
    if c is H: join(ms, 'hero_body')
    if c is P: join([o for o in ms if o.name.startswith('p_')], 'person_body')
export(cols, OUT)
