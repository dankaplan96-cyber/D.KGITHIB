"""Models that only the opening film needs: the hero without his mask, his room, the mirror, the fridge note, the title."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
bpy.ops.wm.read_factory_settings(use_empty=True)
OUT, FONT = sys.argv[1], sys.argv[2]; ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else None
S = coll('film'); S2 = (-1, 1); sin, cos, pi = math.sin, math.cos, math.pi; objs = []; GROUP = {}
def gauss(x, w): return math.exp(-(x / w) ** 2)
def fin(p, g=None, angle=45): o = p.done(S, angle); objs.append(o); GROUP.setdefault(g or p.name, []).append(o); return o
def want(*n): return ONLY is None or any(q in ONLY for q in n)
def P(n, piv=(0, 0, 0)): return Part('f__' + n, piv)
ink = mat('ink', '#0a0e16', .16); white = mat('mask', '#f6f3ec', .5); eyew = mat('eyew', '#fdfdfa', .22); steel = mat('steel', '#cfd6e0', .24, .8); brass = mat('brass', '#c9974a', .3, .75); suit = mat('suit', '#333b50', .86); suit2 = mat('suit2', '#20273a', .9); glove = mat('glove', '#191d29', .55); cyan = mat('cyan', '#39c6ff', .35, 0, '#1aa7f0', .7)
visor = mat('visor', '#38b9ff', .07, 0, '#1296f0', .65); vrim = mat('vrim', '#0d2b49', .3); purple = mat('earin', '#a0608f', .85); lip = mat('mouth', '#6b4a55', .6); fskin = mat('fskin', '#e2a47c', .56); fblush = mat('fblush', '#dc8168', .8); fhair = mat('fhair', '#2b1c18', .6); iris = mat('iris', '#6b3f22', .2); tongue = mat('tongue', '#c8596a', .5); dark = mat('dark', '#3a1218', .7)
wood = mat('wood', '#9a643b', .62); wood2 = mat('wood2', '#6f452a', .7); wood3 = mat('wood3', '#c58d58', .6); linen = mat('linen', '#f3ede2', .92); sheet = mat('sheet', '#cfdcec', .92); porc = mat('porc', '#f4f6f8', .2); curtain = mat('curtain', '#2f7f8c', .92); enamel = mat('enamel', '#dfe6ec', .3); rubber = mat('rubber', '#5c6672', .8); glassy = mat('glassy', '#ffffff', .06)
HB = (0, 1.34, 0)                      # the head bone
if want('head'):
    p = P('hood', HB); EAR = 13
    def ear(q, mm, k, dz, dy=0, h=1):
        for s in S2: q.lathe(mm, (s * .275, 2.0 + dy, -.01 + dz), [(0, -.12), (.17 * k, -.1), (.182 * k, .02), (.172 * k, .16), (.142 * k, .31), (.098 * k, .46 * h), (.05 * k, .59 * h), (.018 * k, .665 * h), (0, .675 * h)], 26, sc=(1, .62), rot=(-5, 0, -s * EAR))
    def b(q):
        q.ball(suit, (0, 1.77, -.03), (.505, .475, .47), seg=48); q.ball(suit, (0, 1.9, -.2), (.33, .31, .32)); q.ball(suit, (0, 1.6, .02), (.42, .3, .42)); ear(q, suit, 1, 0); q.torus(suit, (0, 1.705, .335), .345, .062, sc=(1, .98), rot=(-3, 0, 0), seg=48, rs=14)
    def c(q): q.ball(suit, (0, 1.7, .5), (.335, .33, .42), seg=44); ear(q, suit, .74, .095, .045)
    fuse(p, suit, b, .0135, 5, 7000, cut=c, resmooth=4, disp=lambda x, y, z: .006 * sin(z * 60 + y * 14) * gauss(y - 1.42, .07) * (1 if z < .2 else 0)); ear(p, purple, .74, .038, .02, .88); fin(p)
    p = P('mask', HB)
    def b(q):
        q.ball(white, (0, 1.7, .05), (.385, .37, .36), seg=44); q.ball(white, (0, 1.585, .37), (.135, .1, .125)); q.ball(white, (0, 1.605, .3), (.17, .125, .13))
        for s in S2: q.ball(white, (s * .085, 1.572, .4), (.088, .078, .08))
        q.ball(white, (0, 1.525, .36), (.095, .06, .09))
    def c(q): q.ball(white, (0, 1.7, .0), (.355, .345, .355), seg=40); q.box(white, (0, 1.7, -.3), (1.4, 1.4, .84), 0)
    fuse(p, white, b, .0105, 4, 5200, cut=c, resmooth=2); f0, FR = (0, 1.7, .05), (.387, .372, .362)
    p.patch(vrim, f0, FR, 0, 17, 112, 37, .5, .004, .026); p.patch(visor, f0, FR, 0, 17, 104, 30, .5, .012, .032)
    for s in S2: p.patch(ink, f0, FR, s * 21, 16.5, 15, 18, .62, .037, .011); p.patch(eyew, f0, FR, s * 21 - 3.2, 20.5, 4.2, 5, .9, .047, .004)
    p.patch(eyew, f0, FR, -35, 25, 15, 2.6, .9, .042, .004); p.ball(ink, (0, 1.648, .488), (.064, .044, .042), seg=26); p.ball(ink, (0, 1.628, .48), (.036, .036, .03), seg=16); p.ball(eyew, (-.02, 1.668, .52), (.016, .008, .007), rot=(-30, 0, 10), seg=10); p.tube(lip, [(0, 1.605, .492), (0, 1.565, .489)], .0062, 6)
    for s in S2:
        p.tube(lip, curve([(0, 1.565, .489), (s * .03, 1.546, .488), (s * .068, 1.55, .474), (s * .098, 1.572, .452)], 10), .0068, 6, taper=[1] * 8 + [.8, .6, .35])
        for i in range(2): p.ball(lip, (s * (.1 + i * .026), 1.592 - i * .021, .462 - i * .014), .0055, seg=6)
    fin(p)
    # the face under it: round cheeks, a small nose, heavy eyes
    p = P('face', HB); C0, RR = (0, 1.7, .02), (.36, .35, .335)
    def b(q):
        q.ball(fskin, C0, RR, seg=44); q.ball(fskin, (0, 1.58, .05), (.3, .22, .285)); q.ball(fskin, (0, 1.478, .235), (.1, .06, .08)); q.ball(fskin, (0, 1.628, .372), (.046, .042, .05))
        for s in S2: q.ball(fskin, (s * .175, 1.578, .235), (.115, .092, .1))
    fuse(p, fskin, b, .0115, 5, 5200)
    for s in S2: p.patch(fblush, (0, 1.578, .05), (.312, .245, .3), s * 40, 0, 22, 17, 1, .004, .003)
    def fr(q):
        for a, bb, r in (((-.2, 2.0, .26), (-.235, 1.885, .315), .06), ((-.09, 2.03, .3), (-.13, 1.86, .36), .066), ((.03, 2.03, .31), (-.03, 1.875, .37), .062), ((.15, 2.02, .28), (.1, 1.88, .35), .06), ((.24, 1.98, .23), (.225, 1.87, .305), .05)): q.tube(fhair, curve([a, ((a[0] + bb[0]) / 2 + .02, (a[1] + bb[1]) / 2, max(a[2], bb[2]) + .025), bb], 9), r, 10, taper=[.8, 1, 1, .98, .92, .82, .66, .46, .26, .08])
        q.ball(fhair, (0, 1.99, .2), (.3, .1, .14))
    fuse(p, fhair, fr, .011, 2, 2600, disp=lambda x, y, z: .003 * sin(x * 130 + y * 22)); fin(p)
    E = {}; ex, ey, ez, er = .138, 1.7, .285, .098
    for s, n in ((-1, 'L'), (1, 'R')):
        c = (s * ex, ey, ez); e = P('eye' + n, c); e.ball(eyew, c, (er * .86, er, er), seg=28); g = (0, 0, 0)
        for m_, r, k in ((iris, .056, .0), (ink, .034, .006)): e.ball(m_, (c[0], c[1] - .006, c[2] + er * .82 + k), (r * .92, r, .024), seg=22)
        e.ball(eyew, (c[0] - .02, c[1] + .022, c[2] + er + .008), (.013, .015, .006), seg=10); e.ball(eyew, (c[0] + .016, c[1] - .024, c[2] + er + .006), (.007, .008, .004), seg=8); fin(e, 'eyes')
        l = P('lid' + n, c); l.ball(fskin, c, (er * .94, er * 1.1, er * 1.1), seg=30, cut=((0, 0, 0), (0, 1, 0))); l.torus(fhair, (c[0], c[1] + .002, c[2]), er * 1.09, .0095, sc=(.86, 1), seg=26, rs=7, arc=(4, 176) if False else (0, 180), flat=True); fin(l, 'lid' + n)
        w = P('brow' + n, (s * .14, 1.835, .34)); w.tube(fhair, curve([(s * .06, 1.832, .368), (s * .14, 1.85, .345), (s * .222, 1.826, .29)], 8), .021, 9, taper=[.62, .9, 1.02, 1.08, 1.04, .96, .82, .62, .34]); fin(w, 'eyes')
    p = P('mouth', (0, 1.51, .33)); p.tube(lip, curve([(-.062, 1.508, .322), (-.028, 1.514, .337), (.03, 1.514, .337), (.066, 1.502, .32)], 10), .0095, 7, taper=[.4, .7, .9, 1, 1, 1, 1, 1, .9, .7, .4]); fin(p, 'eyes')
    p = P('yawn', (0, 1.5, .33)); p.ball(dark, (0, 1.49, .305), (.082, .1, .05), seg=26); p.torus(fskin, (0, 1.49, .318), .092, .02, sc=(.9, 1.1), seg=30, rs=9); p.ball(tongue, (0, 1.43, .325), (.05, .035, .034), seg=16); p.box(eyew, (0, 1.562, .33), (.09, .026, .03), .01, 2); fin(p, 'yawn')
    # round glasses, pushed up where he will not look for them
    c = (0, 2.055, .37); p = P('glasses', c)
    for s in S2: p.torus(ink, (c[0] + s * .128, c[1], c[2] + .03), .108, .0185, rot=(-32, 0, 0), seg=36, rs=10); p.ball(glassy, (c[0] + s * .128, c[1], c[2] + .03), (.104, .104, .012), rot=(-32, 0, 0), seg=26); p.tube(ink, curve([(s * .232, c[1] + .01, c[2] + .02), (s * .34, c[1] + .0, c[2] - .09), (s * .44, c[1] - .06, c[2] - .3)], 8), .0135, 8)
    p.tube(ink, curve([(-.026, c[1] + .012, c[2] + .042), (0, c[1] + .03, c[2] + .05), (.026, c[1] + .012, c[2] + .042)], 6), .0135, 8); fin(p)
if want('fist'):                       # a gloved hand and sleeve; what it holds touches the page at the origin
    p = P('fist'); T = Vector((0, 0, 0)); d = Vector((.42, .46, .78)).normalized(); g0 = d * .21
    def b(q):
        o = Vector((.09, -.055, .25)); q.ball(glove, tuple(o), (.1, .088, .092), seg=26)
        for i in range(4): a = .1 - i * .062; q.cap(glove, (o.x - .055 + i * .012, o.y + a * .75, o.z - .035 - i * .006), (o.x - .108 + i * .018, o.y + a * .55 + .005, o.z - .075), .032, .029)
        q.cap(glove, (o.x - .02, o.y + .085, o.z - .02), (g0.x - .008, g0.y - .01, g0.z - .055), .034, .028); q.cap(glove, tuple(o), (.2, -.17, .36), .078, .074)
    fuse(p, glove, b, .0085, 4, 3000)
    def b(q): q.cap(suit, (.215, -.19, .375), (.52, -.62, .7), .112, .145); q.torus(suit, (.21, -.183, .37), .088, .036, rot=(52, 34, 0), flat=True)
    fuse(p, suit, b, .013, 4, 2400, disp=lambda x, y, z: .0022 * sin((x - y) * 34 + z * 9 + 2 * sin(x * 21))); fin(p, 'fist')
    for n, body, tip, r in (('pencil', mat('pbody', '#f5b82e', .4), ink, .0165), ('marker', mat('mbody', '#d6322f', .35), mat('mtip', '#a81f1f', .6), .027)):
        q = P(n); a = lambda t: tuple(d * t)
        if n == 'pencil': q.tube(ink, [a(0), a(.022)], .0045, 8, taper=[.3, 1]); q.tube(wood3, [a(.018), a(.065)], r, 10, taper=[.28, 1]); q.tube(body, [a(.064), a(.5)], r, 6); q.tube(steel, [a(.5), a(.535)], r * 1.05, 12); q.tube(mat('rubpink', '#ef8fa0', .8), [a(.535), a(.565)], r, 12)
        else: q.tube(tip, [a(0), a(.03)], .013, 10, taper=[.55, 1]); q.tube(ink, [a(.028), a(.075)], r * .8, 14, taper=[.6, 1]); q.tube(body, [a(.074), a(.44)], r, 16); q.tube(white, [a(.2), a(.34)], r * 1.012, 16); q.tube(body, [a(.44), a(.455)], r, 16, taper=[1, .8])
        fin(q)
if want('room'):
    p = P('bed'); HW = .66; Z0, Z1 = .1, 2.2     # the head is at the back wall, the foot comes to us
    p.box(wood, (0, .62, Z0), (HW * 2 + .12, .86, .09), .04, 4); p.box(wood3, (0, 1.05, Z0), (HW * 2 + .2, .08, .13), .035, 4); p.box(wood2, (0, .7, Z0 + .045), (HW * 2 - .2, .42, .03), .02, 3)
    for s in S2: p.lathe(wood3, (s * (HW + .06), 0, Z0), [(0, 0), (.05, 0), (.052, .3), (.045, .5), (.052, 1.1), (.036, 1.14), (.06, 1.18), (.062, 1.22), (.04, 1.27), (0, 1.28)], 18); p.box(wood, (s * HW, .24, (Z0 + Z1) / 2), (.07, .17, Z1 - Z0), .025, 3); p.lathe(wood3, (s * (HW + .02), 0, Z1), [(0, 0), (.05, 0), (.05, .4), (.03, .44), (.052, .48), (.034, .54), (0, .55)], 18)
    p.box(wood, (0, .28, Z1), (HW * 2, .3, .07), .03, 3)
    def b(q): q.box(sheet, (0, .33, (Z0 + Z1) / 2), (HW * 2 - .06, .2, Z1 - Z0 - .1), .07, 5)
    b(p); fin(p, 'bed')
    p = P('pillow')
    def b(q): q.ball(linen, (0, .0, 0), (.4, .1, .22), seg=36); q.box(linen, (0, 0, 0), (.7, .09, .36), .044, 3)
    fuse(p, linen, b, .015, 9, 2600, disp=lambda x, y, z: (.011 * sin(x * 26 + z * 18) * gauss(abs(x) - .3, .1) - .05 * gauss(x, .17) * gauss(z - .03, .13) * (1 if y > 0 else 0))); fin(p, 'pillow')
    p = P('stand'); p.box(wood, (0, .27, 0), (.5, .42, .4), .02, 3); p.box(wood3, (0, .5, 0), (.56, .05, .45), .02, 3)
    for y in (.17, .36): p.box(wood3, (0, y, .2), (.42, .15, .02), .012, 3); p.ball(brass, (0, y, .225), .022, seg=14)
    for s in S2:
        for z in S2: p.cap(wood2, (s * .2, .07, z * .15), (s * .215, .005, z * .165), .025, .018)
    fin(p, 'stand')
    p = P('shelf'); p.box(wood3, (0, 0, .13), (1.5, .045, .26), .015, 3); R_ = random.Random(5); x = -.7
    for s in S2: p.tube(brass, curve([(s * .6, -.02, .22), (s * .6, -.09, .13), (s * .6, -.16, .01)], 6), .012, 8)
    for i in range(17):
        w = .045 + R_.random() * .035; h = .24 + R_.random() * .11; tilt = 9 if i == 11 else 0
        if x > .28: break
        p.box(mat('bk%d' % (i % 7), ['#c8473d', '#e0a33a', '#3a8f7c', '#3d6fb5', '#8a4fa0', '#e8dcc0', '#d8703c'][i % 7], .7), (x + w / 2, .025 + h / 2, .13), (w * .94, h, .19), .008, 2, rot=(0, 0, tilt)); x += w + (.03 if tilt else 0)
    p.lathe(mat('pot', '#c96f43', .8), (.56, .025, .13), [(0, 0), (.055, 0), (.075, .11), (.085, .115), (.085, .14), (.065, .14), (0, .12)], 20)
    for i in range(9): a = i * 2.4; p.ball(mat('succ', '#5f9e57', .7), (.56 + cos(a) * .045, .19 + (i % 3) * .025, .13 + sin(a) * .045), (.022, .06, .012), rot=(sin(a) * 40, 0, -cos(a) * 40), seg=10)
    fin(p, 'shelf')
    p = P('window'); W, H = 1.7, 1.45
    for y, h in ((0, .1), (H, .1)): p.box(linen, (0, y, 0), (W + .2, h, .12), .025, 3)
    for s in S2: p.box(linen, (s * W / 2, H / 2, 0), (.1, H, .12), .025, 3)
    p.box(linen, (0, H / 2, 0), (.055, H, .07), .018, 3); p.box(linen, (0, H * .62, 0), (W, .05, .07), .018, 3); p.box(wood3, (0, -.075, .11), (W + .34, .06, .34), .025, 4); p.tube(brass, [(-W / 2 - .5, H + .2, .16), (W / 2 + .5, H + .2, .16)], .022, 12)
    for s in S2: p.ball(brass, (s * (W / 2 + .52), H + .2, .16), .045, seg=18)
    fin(p, 'window')
    p = P('curtain'); t = bmesh.new(); NU, NV = 64, 26; G_ = []
    for j in range(NV + 1):
        v = j / NV; y = 1.66 - v * 2.0; pinch = 1 - .5 * gauss(v - .62, .2); row = []
        for i in range(NU + 1):
            u = i / NU; a = u * 6.5 * math.tau; amp = .034 + .03 * v; x = (u - (.0)) * .62 * pinch; row.append(t.verts.new(B(x + .012 * sin(a * 2 + v * 4), y, amp * sin(a + .5 * sin(v * 5)) + .012 * sin(a * .37 + v * 7))))
        G_.append(row)
    for a, b_ in zip(G_, G_[1:]):
        for i in range(NU): t.faces.new((a[i], a[i + 1], b_[i + 1], b_[i]))
    r = bmesh.ops.solidify(t, geom=t.faces[:], thickness=.012); bmesh.ops.recalc_face_normals(t, faces=t.faces[:]); p.add(t, curtain); fin(p, 'curtain', 80)
    p = P('mug'); p.lathe(porc, (0, 0, 0), [(0, 0), (.055, 0), (.066, .015), (.07, .15), (.066, .158), (.058, .15), (.056, .03), (0, .025)], 28); p.torus(porc, (.085, .08, 0), .038, .012, seg=24, rs=9); p.cyl(mat('coffee', '#3a2115', .2), (0, .118, 0), .058, .006, bev=.001); p.torus(mat('band', '#ff5c9d', .4), (0, .055, 0), .069, .009, flat=True, rs=8); fin(p, 'mug')
if want('bath'):
    p = P('mirror'); RX, RY = .62, .82
    p.torus(wood, (0, 0, .03), 1, .07, sc=(RX + .05, RY + .05), seg=72, rs=14); p.torus(brass, (0, 0, .06), 1, .02, sc=(RX - .005, RY - .005), seg=72, rs=9); p.torus(brass, (0, 0, .05), 1, .017, sc=(RX + .125, RY + .125), seg=72, rs=9)
    for i in range(44): a = i / 44 * math.tau; p.ball(brass, (cos(a) * (RX + .05), sin(a) * (RY + .05), .098), .013, seg=8)
    fin(p, 'mirror')
    p = P('sink')
    def b(q): q.box(porc, (0, 0, .36), (1.5, .22, .72), .1, 6); q.box(porc, (0, .08, .06), (1.5, .16, .16), .05, 4)
    def c(q): q.ball(porc, (0, .14, .42), (.52, .2, .24), seg=40)
    fuse(p, porc, b, .017, 5, 4200, cut=c, resmooth=4); p.cyl(steel, (0, -.055, .42), .035, .012, bev=.004)
    p.tube(steel, curve([(0, .14, .1), (0, .33, .1), (0, .37, .18), (0, .33, .29), (0, .27, .3)], 14), .026, 14); p.cyl(steel, (0, .14, .1), .05, .035, bev=.012)
    for s in S2: p.cyl(steel, (s * .2, .14, .1), .03, .07, bev=.01); p.ball(steel, (s * .2, .225, .1), (.052, .026, .052), seg=18)
    fin(p, 'sink')
    p = P('cup'); p.lathe(mat('cupb', '#38bdf8', .3), (0, 0, 0), [(0, 0), (.055, 0), (.062, .015), (.068, .17), (.062, .175), (.056, .165), (0, .03)], 24)
    for x, z, col, a in ((-.02, .01, '#f472b6', 10), (.025, -.01, '#a3e635', -13)):
        m_ = mat('tb' + col[1:], col, .4); dx = -sin(math.radians(a)); p.cap(m_, (x, .03, z), (x + dx * .33, .33, z), .011, .012, 10); p.box(eyew, (x + dx * .33, .352, z + .015), (.026, .07, .034), .008, 2, rot=(0, 0, a))
    fin(p, 'cup')
    p = P('sconce'); p.box(brass, (0, 0, .03), (.8, .07, .05), .02, 3); glo = mat('bulb', '#fff2d0', .4, 0, '#ffe9b8', 1.0)
    for x in (-.28, 0, .28): p.lathe(brass, (x, -.02, .1), [(0, 0), (.04, 0), (.045, .05), (.02, .06), (0, .06)], 16); p.ball(glo, (x, -.085, .1), .07, seg=22)
    fin(p, 'sconce')
    p = P('towel'); t = bmesh.new(); rows = []
    for j in range(17):
        v = j / 16; rows.append([t.verts.new(B((i / 20 - .5) * .56, -v * .95, .05 + .02 * sin(i / 20 * 14 + v * 2) * (.4 + v))) for i in range(21)])
    for a, b_ in zip(rows, rows[1:]):
        for i in range(20): t.faces.new((a[i], a[i + 1], b_[i + 1], b_[i]))
    bmesh.ops.solidify(t, geom=t.faces[:], thickness=.02); bmesh.ops.recalc_face_normals(t, faces=t.faces[:]); p.add(t, mat('towel', '#f0a35a', .95)); p.tube(brass, [(-.36, .01, .05), (.36, .01, .05)], .016, 10); fin(p, 'towel', 80)
if want('fridge'):
    p = P('fridge')
    def b(q): q.box(enamel, (0, 0, -.2), (4.6, 3.4, .4), .12, 7)
    b(p); p.box(rubber, (0, 1.76, -.24), (4.5, .06, .3), .02, 2); p.box(enamel, (0, 2.6, -.2), (4.6, 1.6, .4), .12, 7); p.cap(steel, (-1.98, -.95, .17), (-1.98, .95, .17), .062, .062, 24)
    for y in (-.8, .8): p.cap(steel, (-1.98, y, .16), (-1.98, y, -.01), .045, .05, 16)
    fin(p, 'fridge')
    p = P('magnet'); p.lathe(mat('mag', '#e23b35', .25), (0, 0, 0), [(0, 0), (.09, 0), (.1, .02), (.092, .045), (.07, .06), (.055, .1), (.072, .125), (.06, .145), (0, .15)], 28, rot=(90, 0, 0)); fin(p, 'magnet')
if want('home'):
    iron = mat('iron', '#2b3038', .5, .6); stone = mat('stone', '#cbb9a0', .85); frame = mat('wframe', '#3a2c2a', .6)
    p = P('win'); w, h = .62, .86            # one window of his house, frame and ledge around a hole
    for s in S2: p.box(frame, (s * w / 2, 0, .02), (.05, h, .07), .012, 2)
    p.box(frame, (0, h / 2, .02), (w + .05, .05, .07), .012, 2); p.box(frame, (0, 0, .015), (w, .035, .05), .01, 2); p.box(frame, (0, 0, .012), (.03, h, .045), .008, 2); p.box(stone, (0, -h / 2 - .035, .05), (w + .2, .07, .16), .018, 3); p.box(stone, (0, h / 2 + .08, .03), (w + .16, .13, .09), .018, 3); p.box(stone, (0, h / 2 + .1, .05), (.13, .19, .11), .02, 3); fin(p, 'win')
    p = P('escape'); W = 1.75; p.box(iron, (0, 0, .22), (W, .03, .42), .008, 1)
    for x in [i / 14 * W - W / 2 for i in range(15)]: p.box(iron, (x, .15, .42), (.014, .3, .014), 0)
    for y in (.3, .17): p.box(iron, (0, y, .42), (W, .02, .02), .004, 1); [p.box(iron, (s * W / 2, y, .22), (.02, .02, .42), .004, 1) for s in S2]
    for s in S2: p.tube(iron, [(s * W * .42, -.01, .38), (s * W * .42, -.24, .01)], .012, 6)
    for z in (.12, .3): p.tube(iron, [(-W * .4, .0, z), (W * .32, -1.17, z)], .012, 6)
    for i in range(10): k = (i + .5) / 10; p.box(iron, (-W * .4 + k * W * .72, -1.17 * k, .21), (.09, .012, .18), 0)
    fin(p, 'escape')
if want('title'):
    gold = mat('tgold', '#ffbe2e', .32); gold2 = mat('tgold2', '#fff0ad', .3); side = mat('tside', '#9a3b12', .5); fnt = bpy.data.fonts.load(FONT)
    def glyph(ch):
        c = bpy.data.curves.new('t', 'FONT'); c.font = fnt; c.body = ch; c.size = 1.9; c.extrude = .16; c.bevel_depth = .035; c.bevel_resolution = 2; c.resolution_u = 7; o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); return me
    adv = 0; LET = []
    for ch in 'בופי מן':                 # laid from right to left
        me = glyph(ch) if ch != ' ' else None
        if me is None: adv -= .52; continue
        xs = [v.co.x for v in me.vertices]; ys = [v.co.y for v in me.vertices]; wd = max(xs) - min(xs); LET.append((ch, me, adv - wd / 2, min(xs) + wd / 2, wd)); adv -= wd + .075; print(ch, round(wd, 2), round(min(ys), 2), round(max(ys), 2))
    mid = adv / 2
    for i, (ch, me, cx, mx, wd) in enumerate(LET):
        t = bmesh.new(); t.from_mesh(me); t.transform(Matrix.Rotation(pi / 2, 4, 'X') @ Matrix.Translation((cx - mid - mx, 0, 0))); q = P('t%d' % i, (cx - mid, .65, 0)); bmesh.ops.remove_doubles(t, verts=t.verts[:], dist=.0004); t.normal_update()
        ids = [q.mi(gold), q.mi(gold2), q.mi(side)]
        for f in t.faces: n = f.normal; f.material_index = ids[0] if n.y < -.96 else ids[1] if n.y < -.12 else ids[2]; f.smooth = False
        bmesh.ops.split_edges(t, edges=[e for e in t.edges if len(e.link_faces) == 2 and e.link_faces[0].material_index != e.link_faces[1].material_index]); mm = bpy.data.meshes.new('x'); t.to_mesh(mm); t.free(); q.bm.from_mesh(mm); fin(q, 'title%d' % i, 30)
    for k, col in enumerate(('#ff5c9d', '#38bdf8', '#fde047')):     # three strokes of thick paint, bristles and all
        m_ = mat('st%d' % k, col, .22); L = 5.4 - k * .5; q = P('st%d' % k, (-L / 2 if k % 2 == 0 else L / 2, 0, 0)); R_ = random.Random(9 + k)
        for i in range(12):
            y = (i / 11 - .5) * .27; edge = 1 - (abs(i / 11 - .5) * 2) ** 3; x0 = -L / 2 + R_.random() * .22 * (1.3 - edge); x1 = L / 2 - (.05 + R_.random() * .75) * (1.5 - edge * .9); ph = R_.random() * 6; n = 20
            pts = [(x0 + (x1 - x0) * j / n, y + .012 * sin(j * .5 + ph) + .05 * sin(j / n * pi) * (1 if k % 2 else -1), .02 + .035 * edge) for j in range(n + 1)]; q.tube(m_, pts, .03 + R_.random() * .007, 8, taper=[.25, .7] + [1 + .16 * sin(j * 1.7 + ph) for j in range(n - 4)] + [.8, .5, .15])
        fin(q, 'stroke%d' % k, 70)
bpy.context.view_layer.update(); fl = Part('AOFLOOR'); fl.box(white, (0, -.02, 0), (40, .04, 40), 0); fl.done(bpy.context.scene.collection); bpy.context.view_layer.update()
for g, L in GROUP.items(): bake_ao(L, .004 if g in ('towel', 'curtain') else .3 if g not in ('bed', 'fridge') else .6, 48, floor=g in ('bed', 'stand', 'mug', 'cup'))
for o in bpy.data.objects: o.hide_render = False
fold([o for o in objs])
def tris(o): o.data.calc_loop_triangles(); return len(o.data.loop_triangles)
print('film pieces', len(objs), 'tris', sum(tris(o) for o in objs), sorted(((tris(o), o.name) for o in objs), reverse=True)[:8])
bpy.ops.wm.save_as_mainfile(filepath=OUT.replace('.glb', '.blend')); export([S], OUT)
