"""Every enemy that is not a person, and everything the people carry or wear.
Moving parts are named <foe>__<motion><n>; the display code knows the motions: spinx spiny spinz flapL flapR sway bob orbit leg clap puff."""
import sys; sys.path.insert(0, __import__('os').path.dirname(__file__))
from kit import *
bpy.ops.wm.read_factory_settings(use_empty=True); OUT = sys.argv[1]; ONLY = sys.argv[2].split(',') if len(sys.argv) > 2 else None
rnd = random.Random(3); sin, cos, pi = math.sin, math.cos, math.pi; cols = []; S2 = (-1, 1); KEEP.add('tint')
M = lambda n, c, r=.5, m=0, e=None, s=1.0: mat(n, c, r, m, e, s)
ink, eyew = M('ink', '#171b24', .32), M('eyew', '#fdfdfa', .22)
white = M('white', '#f7f5ef', .55); paper = M('paper', '#fbfaf5', .8); steel = M('steel', '#cfd6e0', .24, .8); steelm = M('steelm', '#8d99a8', .5); gold = M('gold', '#f0b23c', .28, .7); dark = M('dark', '#2b303b', .55); red = M('red', '#e0362f', .28); badge = M('badge', '#e5244c', .28); wood = M('wood', '#a9713f', .7); wood2 = M('wood2', '#7a4a2a', .75); woodl = M('woodl', '#d3a56c', .75)
blue = M('blue', '#3f8fe0', .4); teal = M('teal', '#2aa5a0', .45); yell = M('yell', '#ffd23f', .4); green = M('green', '#3f9d5a', .5); pink = M('pink', '#ff6fa5', .4); purple = M('purple', '#8b5cf6', .4); orange = M('orange', '#ff8a1f', .4); line = M('pline', '#8fa9cc', .8); glassy = mat('glassy', '#a9dcf5', .06); screen = M('screen', '#8fdcff', .3, 0, '#58b8e8', .8); lamp = M('lamp', '#fff3b8', .3, 0, '#ffe58a', 1.0); tint = M('tint', '#ffffff', .7); cork = M('cork', '#c79a62', .9); sole = M('sole', '#e9e4d8', .7)
blush = lambda p, y, z, x=.27, c='#ff9d8a', r=.055: [p.ball(M('bl' + c[1:], c, .8), (s * x, y, z), (r, r * .7, r * .3), seg=14) for s in S2]
class F:
    """One creature: a root part, moving parts, and a face. The root is built first, whatever order the shapes are written in."""
    def __init__(s, name): s.n = name; s.c = coll(name); cols.append(s.c); s.r = Part(name, (0, 0, 0)); s.k = {}; s.q = []
    def part(s, motion, piv): i = s.k.get(motion, 0); s.k[motion] = i + 1; return Part('%s__%s%d' % (s.n, motion, i), piv, s.r)
    def end(s, p): s.q.append(lambda: p.done(s.c))
    def eyes(s, *a, **k): s.q.append(lambda: eyes(s.c, s.r, *a, **k))
    def build(s): s.r.done(s.c); [f() for f in s.q]
def foe(name):
    def w(f):
        if not ONLY or name in ONLY: q = F(name); f(q, q.r); q.build()
        return f
    return w
def feet(q, m, x=.2, y=.16, r=.1, m2=None):
    for s in S2: l = q.part('leg', (s * x, y + .1, 0)); l.cap(m, (s * x, y + .12, 0), (s * x, .09, .01), .05); l.ball(m2 or m, (s * x, .06, .05), (r, .065, r * 1.35), seg=18); q.end(l)
def hands(q, m, x=.55, y=.6, z=.08, sh=None, r=.085):
    for s in S2: l = q.part('sway', (s * (sh or x * .75), y + .14, 0)); l.cap(m, (s * (sh or x * .75), y + .14, 0), (s * x, y, z), .042); l.ball(m, (s * x, y, z), r, seg=16); q.end(l)
def puffs(p, m, bl, tris=4200, vox=.03): fuse(p, m, lambda q: [q.ball(m, b[:3], b[3:], seg=20) for b in bl], vox, 5, tris)
def envelope(p, at, k=1.0, col=None):
    x, y, z = at; p.box(paper, at, (.32 * k, .21 * k, .035 * k), .016 * k, 3); p.tube(line, [(x - .145 * k, y + .092 * k, z + .019 * k), (x, y - .012 * k, z + .022 * k), (x + .145 * k, y + .092 * k, z + .019 * k)], .0085 * k, 7); p.ball(col or badge, (x, y - .012 * k, z + .022 * k), (.026 * k, .026 * k, .01 * k), seg=10)
# ---------------------------------------------------------------- the office
@foe('copier')
def _(q, p):
    p.box(dark, (0, .92, 0), (1.32, .96, .09), .05, 4); p.box(white, (0, .92, .045), (1.2, .84, .03), .03, 3); p.box(blue, (0, 1.24, .066), (1.12, .12, .02), .012, 2); [p.box(m, (x, .53 + h / 2, .066), (.12, h, .025), .012, 2) for m, x, h in ((teal, -.46, .12), (yell, .46, .16))]
    smile(p, .69, .075, .12); blush(p, .78, .068, .36, '#ffb3a0'); p.cyl(steelm, (0, .05, -.02), .035, .42, seg=12); [p.cap(steelm, (0, .3, -.02), (cos(a) * .42, .03, sin(a) * .34), .026, seg=8) for a in (pi / 2, pi * 7 / 6, pi * 11 / 6)]
    p.box(dark, (0, 1.47, .0), (.46, .2, .32), .06, 4); p.cyl(steel, (.1, 1.47, .13), .085, .12, rot=(90, 0, 0), seg=24); p.ball(lamp, (.1, 1.47, .25), (.066, .066, .03), seg=16); [p.torus(steelm, (x, 1.66, -.02), .11, .028, seg=24) for x in (-.16, .14)]
    for i in range(3): o = q.part('orbit', (0, 0, 0)); o.box(paper, (0, 0, 0), (.32, .23, .022), .01, 2); o.box((blue, pink, green)[i], (0, .07, .013), (.28, .04, .008), .003, 1); [o.box(line, (-.02, .015 - k * .035, .013), (.2, .012, .006), .002, 1) for k in range(3)]; q.end(o)
    q.eyes((0, .93, -.2), (.55, .4, .27), 24, 4, .1, .125)
@foe('deadline')
def _(q, p):
    for y in (.16, 1.44): p.lathe(wood2, (0, y, 0), [(0, 0), (.42, 0), (.46, .03), (.46, .09), (.42, .12), (0, .12)], 44)
    [p.cyl(gold, (cos(a) * .37, .26, sin(a) * .37), .026, 1.2, seg=10) for a in (pi / 4, 3 * pi / 4, 5 * pi / 4, 7 * pi / 4)]
    p.lathe(M('pinkgl', '#ffe3ea', .12), (0, .28, 0), [(0, 0), (.32, 0), (.355, .1), (.35, .26), (.24, .45), (.07, .57), (.07, .6), (.24, .72), (.35, .91), (.355, 1.06), (.32, 1.16), (0, 1.16)], 48); p.lathe(M('sandr', '#ff5a76', .7), (0, .28, 0), [(0, .006), (.33, .006), (.363, .1), (.35, .17), (.2, .26), (0, .3)], 48); p.lathe(M('sandr', '#ff5a76', .7), (0, 1.02, 0), [(0, 0), (.03, 0), (.25, .1), (.29, .15), (0, .16)], 40)
    smile(p, .47, .372, .1, up=-.8); p.cyl(red, (0, 1.56, 0), .05, .06, seg=14); feet(q, wood2, .2, .05, .11); hands(q, gold, .58, .66, .1, .42); q.eyes((0, .68, 0), (.32, .3, .3), 26, 0, .1, .125)
@foe('meetingBot')
def _(q, p):
    p.box(blue, (0, .78, 0), (.92, .92, .42), .12, 6); p.box(white, (0, .7, .2), (.78, .66, .04), .04, 4); p.box(red, (0, 1.12, .2), (.8, .16, .05), .04, 3); [p.torus(steel, (x, 1.25, .16), .055, .016, seg=18) for x in (-.24, 0, .24)]
    for i in range(12): p.box((M('cell', '#cfe0f2', .7), M('cell', '#cfe0f2', .7), pink, yell)[(i * 7) % 4], (-.27 + i % 6 * .108, .46 + i // 6 * .085, .225), (.075, .055, .012), .012, 2)
    smile(p, .63, .24, .09); p.cyl(steelm, (0, 1.24, -.05), .018, .22, seg=8); l = q.part('bob', (0, 1.46, -.05)); l.ball(badge, (0, 1.48, -.05), .065, seg=18); q.end(l); feet(q, steelm, .24, .3, .12, dark)
    for s in S2: h = q.part('sway', (s * .47, .9, 0)); h.tube(steelm, curve([(s * .46, .9, 0), (s * .62, .84, .04), (s * .64, .64, .12)], 10), .035, 9); h.torus(blue, (s * .64, .56, .14), .075, .03, arc=(110, 430), seg=16, rs=8); q.end(h)
    q.eyes((0, .86, 0), (.42, .3, .235), 25, 0, .095, .11)
@foe('slackChannel')
def _(q, p):
    v = M('vio', '#a855f7', .32)
    def b(k): k.box(v, (0, .82, 0), (1.12, .86, .46), .22, 8); k.cap(v, (-.24, .5, .05), (-.44, .14, .1), .15, .03)
    fuse(p, v, b, .026, 5, 3600); smile(p, .62, .245, .12); blush(p, .7, .22, .38, '#f0b5ff'); 
    for i, (x, y, c) in enumerate(((.62, 1.42, teal), (-.6, 1.4, yell))): o = q.part('bob', (x, y, -.05)); fuse(o, c, lambda k: (k.box(c, (x, y, -.05), (.46, .32, .2), .1, 6), k.cap(c, (x + (-.1 if x > 0 else .1), y - .1, -.03), (x + (-.18 if x > 0 else .18), y - .28, -.02), .06, .012)), .018, 4, 900); [o.ball(white, (x - .11 + d * .11, y, .06), .034, seg=12) for d in range(3)]; q.end(o)
    for d in range(3): o = q.part('puff', (-.2 + d * .2, 1.33, .1)); o.ball(white, (-.2 + d * .2, 1.33, .1), .06, seg=16); q.end(o)
    feet(q, v, .2, .3, .11); q.eyes((0, .88, 0), (.5, .3, .265), 24, 0, .105, .13)
@foe('overtime')
def _(q, p):
    m = M('moon', '#5b86f2', .4); m2 = M('moonl', '#ffe9a8', .5)
    fuse(p, m2, lambda k: k.ball(m2, (0, .88, 0), (.62, .62, .3), seg=44), .022, 3, 3600, cut=lambda k: k.ball(m2, (-.42, 1.02, 0), (.5, .52, .6), seg=40), resmooth=3); [p.ball(M('cr', '#f0cf7a', .7), (x, y, .27 - abs(x) * .1), (r, r, .02), seg=14) for x, y, r in ((.36, 1.12, .07), (.44, .6, .055), (.1, .38, .06))]
    p.tube(ink, curve([(.02, .62, .285), (.09, .56, .29), (.18, .57, .285)], 8), .015, 7); p.lathe(m, (.14, 1.4, 0), [(0, 0), (.32, 0), (.34, .05), (.3, .09), (.2, .3), (.08, .48), (0, .52)], 30, rot=(0, 0, 14)); p.torus(white, (.14, 1.43, 0), .32, .055, rot=(0, 0, 14), flat=True, seg=32); l = q.part('sway', (.0, 1.86, 0)); l.ball(white, (.0, 1.86, 0), .085, seg=16); q.end(l)
    for i in range(3): o = q.part('orbit', (0, 0, 0)); [o.cap(M('star', '#ffe066', .3, 0, '#ffd23f', .8), (0, 0, 0), (cos(a) * .085, sin(a) * .085, 0), .034, .008, seg=8) for a in [pi / 2 + k * math.tau / 5 for k in range(5)]]; q.end(o)
    q.eyes((.17, .86, 0), (.26, .28, .265), 32, 0, .085, .11, lid=M('moonl', '#ffe9a8', .5))
@foe('fomo')
def _(q, p):
    p.box(pink, (0, .84, 0), (.78, 1.32, .2), .13, 7); p.box(ink, (0, .84, .085), (.68, 1.18, .05), .08, 5); p.box(M('scr2', '#ffd3e4', .3, 0, '#ff9fc4', .35), (0, .84, .108), (.62, 1.08, .02), .05, 4); p.box(ink, (0, 1.33, .12), (.2, .045, .015), .02, 3); smile(p, .62, .13, .12); blush(p, .72, .12, .22, '#ff7fa8'); [p.box(white, (-.2 + i * .2, .4, .122), (.14, .14, .012), .03, 3) for i in range(3)]
    def heart(o, c, k=1): [o.ball(c, (s * .045 * k, .03 * k, 0), (.06 * k, .06 * k, .04 * k), seg=14) for s in S2]; o.cap(c, (0, .01, 0), (0, -.08 * k, 0), .062 * k, .008, seg=14)
    for i in range(4): o = q.part('orbit', (0, 0, 0)); heart(o, (badge, orange, purple, badge)[i], 1.35); q.end(o)
    feet(q, dark, .2, .16, .11); hands(q, pink, .6, .7, .1, .39); q.eyes((0, .92, -.1), (.42, .3, .235), 27, 2, .1, .13)
@foe('marathon')
def _(q, p):
    m = M('chairb', '#2f8fc9', .7); p.box(m, (0, .66, 0), (.86, .16, .74), .07, 5); p.box(m, (0, 1.22, -.3), (.84, .92, .16), .08, 6, rot=(-6, 0, 0)); p.cyl(steelm, (0, .2, 0), .05, .42, seg=14); [(p.cap(dark, (0, .22, 0), (cos(a) * .4, .12, sin(a) * .4), .036, seg=9), p.ball(ink, (cos(a) * .42, .06, sin(a) * .42), .06, seg=14)) for a in [k * math.tau / 5 + .3 for k in range(5)]]
    for s in S2: p.tube(dark, curve([(s * .42, .66, -.1), (s * .54, .78, -.02), (s * .54, .94, .04)], 8), .032, 8); p.box(ink, (s * .54, .97, .06), (.13, .06, .42), .028, 3)
    smile(p, 1.02, -.2, .13); p.box(paper, (.05, .76, .1), (.34, .05, .26), .008, 1, rot=(0, 14, 0)); p.lathe(white, (-.24, .74, .14), [(0, 0), (.06, 0), (.075, .11), (.06, .11), (0, .03)], 18)
    for i in range(3): o = q.part('orbit', (0, 0, 0)); o.lathe(white, (0, -.05, 0), [(0, 0), (.05, 0), (.065, .1), (.052, .1), (0, .03)], 16); o.torus(white, (.07, .0, 0), .03, .01, seg=14, rs=6); q.end(o)
    q.eyes((0, 1.26, -.44), (.46, .3, .285), 25, 0, .1, .12, lid=m)
@foe('lastNotes')
def _(q, p):
    m = M('cray', '#e879f9', .4); m2 = M('cray2', '#b03fc4', .5); p.lathe(m, (0, .14, 0), [(0, 0), (.3, 0), (.32, .03), (.32, 1.05), (.3, 1.08), (0, 1.08)], 36); p.lathe(m2, (0, 1.2, 0), [(0, 0), (.24, 0), (.22, .1), (.1, .36), (.05, .42), (0, .43)], 30); [p.lathe(white, (0, y, 0), [(0, 0), (.327, 0), (.327, .07), (0, .07)], 36) for y in (.28, 1.02)]; smile(p, .5, .315, .1, up=-.6)
    for i in range(4): o = q.part('orbit', (0, 0, 0)); o.box((yell, teal, pink, yell)[i], (0, 0, 0), (.24, .24, .018), .008, 1, rot=(0, 0, 8)); [o.box(ink, (0, .05 - k * .05, .012), (.15 - k * .03, .012, .005), .002, 1, rot=(0, 0, 8)) for k in range(3)]; q.end(o)
    feet(q, m2, .17, .06, .11); hands(q, m, .54, .56, .12, .3); q.eyes((0, .74, 0), (.31, .3, .3), 26, 0, .1, .125)
def cloud(q, p, m, y=.85, k=1.0, z=.0): puffs(p, m, [(0, y, z, .5 * k, .4 * k, .36 * k), (-.42 * k, y - .08, z, .32 * k, .28 * k, .28 * k), (.42 * k, y - .06, z, .34 * k, .3 * k, .28 * k), (-.2 * k, y + .26 * k, z - .02, .32 * k, .28 * k, .28 * k), (.2 * k, y + .3 * k, z - .02, .34 * k, .3 * k, .28 * k), (0, y - .2 * k, z + .05, .44 * k, .2 * k, .28 * k)])
@foe('selfDoubt')
def _(q, p):
    m = M('fog', '#aab6c6', .8); cloud(q, p, m); smile(p, .72, .37, .1, up=-1); 
    for i in range(3): o = q.part('sway', (-.3 + i * .3, .56, 0)); o.tube(m, curve([(-.3 + i * .3, .6, 0), (-.34 + i * .32, .36, .02), (-.26 + i * .3, .2, .0), (-.32 + i * .32, .08, .02)], 10), .09, 10, taper=[1, 1, .95, .85, .75, .65, .55, .42, .3, .2, .05]); q.end(o)
    o = q.part('orbit', (0, 0, 0)); o.tube(blue, curve([(-.07, .08, 0), (-.02, .16, 0), (.07, .12, 0), (.05, .03, 0), (0, -.02, 0), (0, -.07, 0)], 14), .024, 8); o.ball(blue, (0, -.15, 0), .03, seg=10); q.end(o); q.eyes((0, .92, 0), (.5, .3, .345), 22, 0, .1, .12, lid=m)
@foe('blankCanvas')
def _(q, p):
    p.box(woodl, (0, 1.0, 0), (1.3, 1.14, .08), .015, 2); p.box(white, (0, 1.0, .045), (1.22, 1.06, .05), .02, 2); [p.tube(wood2, [(s * .56, 0, .16), (s * .2, 1.72, -.08)], .036, 9) for s in S2]; p.tube(wood2, [(0, 0, -.5), (0, 1.6, -.1)], .036, 9); p.box(wood2, (0, .39, .12), (1.4, .07, .18), .02, 2); smile(p, .74, .08, .15, up=-.3)
    [p.tube(M('pencil', '#b9bcc4', .8), curve([(x, y, .076), (x + .1, y + .06, .076), (x + .22, y - .02, .076)], 8), .006, 5) for x, y in ((-.5, 1.36), (.26, 1.4), (-.52, .62), (.3, .58))]; hands(q, wood2, .84, .8, .14, .66); q.eyes((0, 1.06, -.28), (.6, .4, .37), 22, 0, .11, .14)
@foe('racingThoughts')
def _(q, p):
    m = M('sw', '#ff9d2e', .35); m2 = M('sw2', '#ffd35c', .35); p.ball(m, (0, .98, 0), (.44, .42, .38), seg=40); smile(p, .8, .37, .12); blush(p, .88, .34, .28, '#ff6f4a')
    for i, (y, r) in enumerate(((.98, .64), (1.2, .5), (.76, .52), (.5, .36), (.3, .24), (.13, .14))): o = q.part('spiny', (0, y, 0)); o.torus(m2 if i % 2 == 0 else m, (0, y, 0), r, .05 - i * .003, rot=(8 - i * 4, 0, 6 - i * 3), sc=(1, .86), arc=(0, 300), flat=True, seg=44, rs=9); o.ball(m2 if i % 2 == 0 else m, (r, y, 0), .075, seg=14); q.end(o)
    q.eyes((0, 1.0, 0), (.4, .36, .36), 25, 8, .105, .13)
@foe('innerCritic')
def _(q, p):
    m = M('crit', '#38bdf8', .32)
    def b(k):
        k.ball(m, (0, .92, 0), (.56, .46, .26), seg=40)
        for i in range(12): a = i / 12 * math.tau + .1; l = 1.32 if i % 2 else 1.18; k.cap(m, (cos(a) * .42, .92 + sin(a) * .34, 0), (cos(a) * .56 * l, .92 + sin(a) * .47 * l, 0), .13, .02)
        k.cap(m, (-.2, .6, 0), (-.42, .1, .06), .14, .015)
    fuse(p, m, b, .02, 3, 5200); smile(p, .74, .265, .13, up=-1); o = q.part('bob', (.56, 1.5, 0)); o.box(badge, (.56, 1.54, 0), (.09, .24, .09), .03, 3, rot=(0, 0, -10)); o.ball(badge, (.53, 1.36, 0), .055, seg=12); q.end(o); q.eyes((0, .98, 0), (.5, .36, .265), 22, 0, .11, .135)
@foe('imposter')
def _(q, p):
    m = M('cloak', '#6d3fd6', .75); m2 = M('cloak2', '#4b27a0', .8); fuse(p, m, lambda k: (k.lathe(m, (0, 0, 0), [(0, .04), (.5, .04), (.52, .1), (.42, .5), (.34, .85), (.36, 1.1), (.28, 1.38), (.1, 1.54), (0, 1.56)], 40, sc=(1, .8)), k.cap(m, (0, 1.45, -.05), (.12, 1.72, -.12), .12, .02)), .02, 3, 4200, disp=lambda x, y, z: .02 * sin(math.atan2(x, z) * 11) * max(0, 1 - y / .9))
    p.ball(ink, (0, 1.1, .1), (.31, .36, .25), seg=30); p.lathe(white, (0, 1.1, .3), [(0, 0), (.27, 0), (.28, .02), (.22, .07), (.1, .1), (0, .105)], 40, sc=(1, 1.25), rot=(90, 0, 0)); p.tube(badge, curve([(-.13, 1.0, .385), (-.05, .94, .4), (.05, .94, .4), (.13, 1.0, .385)], 10), .02, 8); p.ball(badge, (0, 1.075, .41), (.03, .02, .02), seg=10); p.torus(gold, (0, .78, .0), .34, .03, sc=(1, .82), flat=True, seg=36); p.ball(gold, (0, .78, .29), .05, seg=14)
    o = q.part('orbit', (0, 0, 0)); o.lathe(yell, (0, 0, 0), [(0, 0), (.15, 0), (.155, .012), (.11, .05), (0, .065)], 28, sc=(1, 1.25), rot=(90, 0, 0)); o.tube(ink, curve([(-.07, -.085, .04), (0, -.05, .06), (.07, -.085, .04)], 8), .013, 6); [o.ball(ink, (s * .055, .035, .055), (.024, .036, .014), seg=10) for s in S2]; q.end(o); hands(q, white, .56, .72, .2, .34, .08); q.eyes((0, 1.14, .1), (.28, .3, .275), 24, 3, .075, .095)
@foe('procrastination')
def _(q, p):
    m = M('sofag', '#84b84c', .85); m2 = M('sofag2', '#6b9a38', .85); p.box(m, (0, .4, 0), (1.3, .34, .74), .13, 6); p.box(m, (0, .88, -.24), (1.24, .9, .3), .16, 7); [p.box(m, (s * .58, .54, .04), (.28, .5, .76), .13, 7) for s in S2]; [p.box(m2, (s * .23, .6, .08), (.44, .14, .56), .06, 5) for s in S2]; p.ball(m2, (0, .98, -.085), (.022, .022, .01), seg=8)
    [p.lathe(wood2, (s * .5, 0, z), [(0, 0), (.035, 0), (.055, .22), (0, .22)], 12) for s in S2 for z in (-.26, .28)]; smile(p, .82, -.07, .12); fuse(p, yell, lambda k: k.box(yell, (.34, .74, .06), (.36, .3, .13), .06, 5, rot=(-16, -10, 14)), .02, 3, 500); p.box(M('blank', '#ffb68a', .95), (-.55, .62, .1), (.38, .4, .8), .15, 6)
    for i in range(3): o = q.part('puff', (.5 + i * .13, 1.42 + i * .17, 0)); k = .75 + i * .25; o.tube(blue, [(.5 + i * .13 - .07 * k, 1.42 + i * .17 + .07 * k, 0), (.5 + i * .13 + .07 * k, 1.42 + i * .17 + .07 * k, 0), (.5 + i * .13 - .07 * k, 1.42 + i * .17 - .07 * k, 0), (.5 + i * .13 + .07 * k, 1.42 + i * .17 - .07 * k, 0)], .017 * k, 7); q.end(o)
    q.eyes((0, 1.06, -.3), (.5, .3, .245), 24, 0, .105, .125, lid=m)
@foe('lastTrain')
def _(q, p):
    m = M('trn', '#5d7fae', .3); fuse(p, m, lambda k: (k.box(m, (0, .74, -.1), (.98, 1.12, 1.3), .2, 7),), .026, 4, 2600); p.box(ink, (0, .95, .53), (.82, .5, .05), .1, 5); p.box(glassy, (0, .95, .545), (.76, .44, .045), .09, 5); p.box(yell, (0, .52, .55), (.99, .1, .04), .02, 3); [p.box(yell, (s * .485, .52, -.1), (.03, .1, 1.2), .01, 2) for s in S2]; [(p.torus(steel, (s * .33, .36, .55), .085, .02, seg=24), p.ball(lamp, (s * .33, .36, .55), (.08, .08, .035), seg=18)) for s in S2]; [p.box(glassy, (s * .485, .95, -.4 + i * .36), (.035, .34, .26), .02, 3) for s in S2 for i in range(2)]
    p.box(ink, (0, 1.25, .5), (.5, .11, .1), .03, 3); p.box(M('dest', '#ffb347', .4, 0, '#ff9a2a', .9), (0, 1.25, .545), (.42, .05, .02), .01, 1); p.box(dark, (0, .17, .4), (.9, .12, .4), .04, 3); smile(p, .4, .56, .13, up=-.7)
    for s in S2:
        for z in (-.5, .25): w = q.part('spinx', (s * .4, .14, z)); w.torus(ink, (s * .42, .14, z), .1, .04, rot=(0, 90, 0), seg=24, rs=10); w.cyl(steel, (s * .4, .14, z), .08, .06, rot=(0, 0, -s * 90), seg=18); q.end(w)
    q.eyes((0, .96, .1), (.42, .3, .48), 27, 0, .11, .135)
# ---------------------------------------------------------------- harbour and warehouses
def bird(q, p, body, wing, beakc, cap=None, k=1.0, belly=None):
    fuse(p, body, lambda b: (b.ball(body, (0, .66, -.04), (.38, .36, .46), rot=(-18, 0, 0), seg=34), b.cap(body, (0, .8, .16), (0, 1.12, .2), .25, .27), b.ball(body, (0, 1.16, .2), (.31, .3, .3), seg=34), b.cap(body, (0, .58, -.36), (0, .5, -.68), .17, .05)), .022, 4, 3800, zones=[(belly, lambda x, y, z: z > .12 and y < .86 and abs(x) < .26)] if belly else None)
    p.lathe(beakc, (0, 1.08, .44), [(0, 0), (.1, 0), (.09, .08), (.04, .24), (0, .28)], 20, sc=(1, .8), rot=(98, 0, 0)); p.tube(ink, [(-.05, 1.055, .6), (0, 1.045, .68), (.05, 1.055, .6)], .006, 5)
    for s in S2: l = q.part('leg', (s * .14, .38, 0)); l.cap(beakc, (s * .14, .4, 0), (s * .15, .05, .02), .03); [l.cap(beakc, (s * .15, .035, .02), (s * .15 + sin(a) * .13, .025, .02 + cos(a) * .17), .028, .018, seg=8) for a in (-.6, 0, .6)]; q.end(l)
    for s, n in ((-1, 'flapL'), (1, 'flapR')): w = q.part(n, (s * .32, .86, -.02)); [w.cap(wing if i else body, (s * .34, .84 - i * .05, -.02 - i * .06), (s * (.74 - i * .07), .62 - i * .11, -.16 - i * .08), .1 - i * .012, .045, seg=12) for i in range(4)]; q.end(w)
@foe('seagull')
def _(q, p): bird(q, p, white, M('wing', '#9fb0c4', .7), M('beak', '#ffb01f', .4)); [p.ball(ink, (s * .02, .47 + 0, -.7), .03, seg=8) for s in (0,)]; [p.cap(white, (0, 1.42, .16), (x, 1.6, .06), .035, .01, seg=8) for x in (-.08, 0, .08)]; q.eyes((0, 1.18, .2), (.3, .28, .285), 30, 8, .085, .105)
@foe('gull')
def _(q, p):
    bird(q, p, M('gulb', '#eef2f6', .6), M('wing2', '#5c6b80', .7), M('beak2', '#ff7a2f', .4)); p.lathe(white, (0, 1.42, .16), [(0, 0), (.21, 0), (.23, .04), (.26, .12), (.24, .17), (0, .19)], 26, rot=(-8, 0, 6)); p.torus(blue, (0, 1.45, .155), .215, .024, rot=(-8, 0, 6), flat=True, seg=28); [p.cap(yell, (-.06 + i * .03, 1.03, .62 + i * .015), (.12 + i * .02, 1.0 + i * .04, .74), .017, seg=6) for i in range(3)]; q.eyes((0, 1.17, .2), (.3, .28, .285), 30, 8, .085, .105)
@foe('crow')
def _(q, p): c = M('crowb', '#39435c', .4); bird(q, p, c, M('croww', '#232a3d', .45), M('crowk', '#6d7688', .35)); [p.cap(c, (0, 1.4, .14), (x, 1.62, -.02 - abs(x)), .05, .01, seg=8) for x in (-.13, -.04, .06, .14)]; p.box(red, (0, .86, .4), (.18, .1, .03), .01, 1); p.torus(red, (0, .9, .16), .27, .035, rot=(16, 0, 0), flat=True, seg=30); q.eyes((0, 1.18, .2), (.3, .28, .285), 30, 8, .09, .11)
@foe('foghorn')
def _(q, p):
    b = M('brass', '#e8b04a', .25, .55); p.lathe(b, (0, .92, -.42), [(0, 0), (.11, 0), (.13, .2), (.17, .42), (.27, .62), (.46, .76), (.56, .82), (.58, .86), (.54, .86), (.42, .8), (0, .74)], 48, rot=(90, 0, 0)); p.ball(M('hornin', '#7a4a1c', .6), (0, .92, .36), (.4, .4, .08), seg=34); p.torus(b, (0, .92, .435), .56, .035, seg=48); p.box(M('fogb', '#5b6b80', .6), (0, .28, -.1), (.66, .44, .6), .08, 5); p.cyl(steelm, (0, .46, -.1), .1, .3, seg=18); [p.box(yell if i % 2 else ink, (-.27 + i * .11, .13, .205), (.1, .09, .012), 0, 1) for i in range(6)]
    smile(p, .72, .44, .12, up=-.4); [p.ball(ink, (s * .3, .06, .1), (.12, .06, .15), seg=16) for s in S2]
    for i in range(3): o = q.part('puff', (0, .92, .6 + i * .14)); o.torus(white, (0, .92, .6 + i * .14), .3 + i * .13, .016, arc=(20, 160), seg=18, rs=6); q.end(o)
    q.eyes((0, .98, .12), (.4, .3, .34), 28, 5, .115, .14)
@foe('saltWind')
def _(q, p):
    m = M('windb', '#a9dcfb', .5); puffs(p, m, [(0, .98, 0, .42, .36, .32), (-.34, 1.02, -.04, .28, .24, .24), (.34, 1.04, -.04, .28, .24, .24), (0, 1.24, -.05, .3, .22, .24)], 3000); p.ball(ink, (0, .82, .31), (.06, .055, .03), seg=14); [p.ball(M('chk', '#7fc4f0', .5), (s * .2, .86, .26), (.1, .09, .08), seg=16) for s in S2]
    for i, (y, r, w) in enumerate(((.62, .42, .06), (.44, .33, .052), (.28, .23, .045), (.14, .13, .038))): o = q.part('spiny', (0, y, 0)); o.torus(m if i % 2 else white, (0, y, 0), r, w, arc=(0, 290), flat=True, seg=36, rs=9); q.end(o)
    for i in range(3): o = q.part('orbit', (0, 0, 0)); o.box(white, (0, 0, 0), (.09, .09, .09), .016, 2, rot=(20, 30, 10)); q.end(o)
    q.eyes((0, 1.02, 0), (.4, .32, .315), 24, 2, .09, .11)
@foe('jellyfish')
def _(q, p):
    m = M('jel', '#c08cf5', .22); m2 = M('jel2', '#f2c8ff', .3); p.lathe(m, (0, .86, 0), [(0, .02), (.42, 0), (.5, .02), (.54, .1), (.5, .3), (.36, .5), (.18, .6), (0, .62)], 48); [p.ball(m2, (cos(a) * .5, .88, sin(a) * .5), .06, seg=12) for a in [k * math.tau / 14 for k in range(14)]]; [p.ball(m2, (x, 1.33 + d, z), (r, r * .5, r), seg=12) for x, z, r, d in ((-.2, .18, .06, 0), (.16, .24, .045, -.02), (.02, -.1, .07, .12))]; smile(p, 1.0, .5, .1)
    for i in range(7): a = i / 7 * math.tau; x, z = cos(a) * .3, sin(a) * .3; o = q.part('sway', (x, .88, z)); o.tube(m if i % 2 else m2, curve([(x, .9, z), (x * 1.3, .62, z * 1.3), (x * .9, .4, z * .9), (x * 1.3, .16, z * 1.3)], 12), .05, 8, taper=[1, 1, .95, .9, .85, .8, .7, .65, .55, .45, .35, .22, .08]); q.end(o)
    q.eyes((0, 1.12, 0), (.5, .3, .49), 20, 0, .1, .125, lid=m)
@foe('mailWave')
def _(q, p):
    m = M('wave', '#2f9fe8', .15); m2 = M('foam', '#f2fbff', .6)
    def b(k):
        k.box(m, (0, .24, 0), (1.3, .44, .8), .16, 5)
        for x in (-.44, -.22, 0, .22, .44): h = 1 - abs(x) * .5; [k.ball(m, (x, .3 + .92 * h * (i / 7), -.24 + .5 * (i / 7) ** 2.6), .27 - .013 * i, seg=14) for i in range(8)]
    fuse(p, m, b, .035, 5, 3400); [p.ball(m2, (x, 1.2 - abs(x) * .55 + (i % 2) * .06, .22 + (i % 3) * .06), .12 - abs(x) * .05, seg=14) for i, x in enumerate((-.56, -.42, -.28, -.14, 0, .14, .28, .42, .56))]; [p.ball(m2, (x, .1, .42), (.13, .09, .1), seg=12) for x in (-.5, -.25, 0, .25, .5)]; smile(p, .46, .42, .14, up=-.6)
    for i in range(4): o = q.part('orbit', (0, 0, 0)); envelope(o, (0, 0, 0)); q.end(o)
    q.eyes((0, .7, -.1), (.46, .3, .4), 25, 0, .115, .14)
@foe('stuckParcel')
def _(q, p):
    m = M('kraft', '#c98f55', .85); p.box(m, (0, .64, 0), (1.06, .88, .8), .05, 3); p.box(M('tape', '#f2dcae', .4), (0, .64, 0), (.22, .9, .82), .02, 2); p.box(M('tape', '#f2dcae', .4), (0, .64, 0), (1.08, .13, .82), .02, 2); [p.box(m, (s * .36, 1.17, z), (.4, .03, .36), .01, 1, rot=(0, 0, s * -38)) for s in S2 for z in (-.2, .2)]; p.box(white, (.3, .32, .405), (.3, .18, .012), .006, 1); [p.box(ink, (.19 + i * .03, .33, .413), (.012 + .006 * (i % 3), .1, .004), 0, 1) for i in range(8)]; p.box(badge, (-.33, .33, .405), (.24, .13, .012), .02, 2, rot=(0, 0, 9)); smile(p, .5, .425, .12, up=-1)
    feet(q, dark, .28, .1, .13); hands(q, m, .74, .54, .12, .54); q.eyes((0, .82, .05), (.46, .3, .38), 27, 0, .11, .135)
@foe('flicker')
def _(q, p):
    g = M('bulb', '#ffe680', .15, 0, '#ffdf5a', .55); p.lathe(g, (0, .48, 0), [(0, 0), (.19, 0), (.21, .08), (.3, .26), (.43, .44), (.47, .64), (.41, .86), (.26, 1.01), (.1, 1.07), (0, 1.075)], 48); [p.torus(steel, (0, .24 + i * .075, 0), .19 - (.03 if i == 0 else 0), .036, flat=True, seg=30, rs=9) for i in range(4)]; p.lathe(ink, (0, .1, 0), [(0, 0), (.06, 0), (.13, .1), (.13, .13), (0, .13)], 22); p.tube(orange, curve([(-.12, 1.2, .34), (-.05, 1.3, .32), (0, 1.2, .35), (.05, 1.3, .32), (.12, 1.2, .34)], 14), .014, 6); smile(p, .86, .425, .11, up=-.5)
    for i in range(6): a = i / 6 * math.tau; o = q.part('puff', (cos(a) * .72, 1.1 + sin(a) * .66, -.05)); o.cap(M('ray', '#ffd23f', .3, 0, '#ffc21f', .8), (cos(a) * .64, 1.1 + sin(a) * .6, -.05), (cos(a) * .8, 1.1 + sin(a) * .74, -.05), .032, seg=8); q.end(o)
    feet(q, steelm, .13, .06, .09, dark); hands(q, steelm, .56, .6, .14, .22, .075); q.eyes((0, 1.02, 0), (.44, .3, .42), 23, 2, .1, .13)
@foe('todoList')
def _(q, p):
    p.box(wood2, (0, .86, -.02), (.9, 1.24, .07), .06, 4); p.box(white, (0, .8, .03), (.78, 1.06, .03), .01, 1); p.box(white, (.0, .22, .16), (.76, .03, .32), .012, 2); p.tube(white, [(-.38, .22, .32), (.38, .22, .32)], .05, 12); p.box(steel, (0, 1.42, .03), (.36, .13, .1), .04, 3); p.torus(steel, (0, 1.52, .02), .07, .02, seg=20, rs=8)
    for i in range(3): y = .62 - i * .14; p.box((green, red, red)[i], (-.28, y, .05), (.085, .085, .014), .012, 2); p.box(line, (.06, y, .05), (.46 - i * .06, .028, .01), .008, 2)
    p.tube(white, [(-.31, .62, .066), (-.285, .595, .066), (-.24, .655, .066)], .011, 6); smile(p, .8, .055, .11, up=-.7); o = q.part('sway', (.56, .7, .16)); o.cyl(yell, (.56, .5, .16), .045, .5, seg=8, bev=.004); o.lathe(woodl, (.56, .5, .16), [(0, 0), (.045, 0), (.008, .1), (0, .12)], 10, rot=(180, 0, 0)); o.cyl(pink, (.56, 1.0, .16), .046, .06, seg=10); q.end(o); feet(q, dark, .2, .08, .11); q.eyes((0, 1.06, -.18), (.42, .3, .265), 25, 0, .1, .125)
@foe('rat')
def _(q, p):
    m = M('ratb', '#8d8580', .85); pk = M('ratp', '#f0a0a0', .6)
    fuse(p, m, lambda b: (b.ball(m, (0, .5, -.12), (.42, .42, .46), seg=34), b.ball(m, (0, .98, .12), (.32, .3, .32), seg=30), b.cap(m, (0, .92, .26), (0, .86, .54), .2, .08), b.cap(m, (0, .7, .02), (0, .9, .1), .28, .26)), .022, 4, 3600)
    for s in S2: p.lathe(m, (s * .27, 1.24, .02), [(0, 0), (.17, 0), (.19, .03), (.17, .06), (0, .06)], 26, rot=(82, 0, s * 12)); p.ball(pk, (s * .27, 1.245, .085), (.13, .13, .02), seg=20); [p.tube(white, [(s * .05, .84 + i * .025, .54), (s * .3, .82 + i * .06, .5)], .004, 4) for i in range(3)]
    p.ball(pk, (0, .89, .61), .055, seg=16); [p.box(white, (s * .022, .76, .55), (.036, .09, .02), .008, 2) for s in S2]; o = q.part('sway', (0, .24, -.5)); o.tube(pk, curve([(0, .24, -.5), (.2, .14, -.72), (.46, .26, -.74), (.6, .54, -.6)], 16), .04, 9, taper=[1.2, 1.1, 1, 1, .95, .9, .85, .8, .75, .7, .65, .58, .5, .42, .32, .22, .1]); q.end(o); feet(q, pk, .24, .06, .12); hands(q, m, .34, .56, .36, .3, .07); q.eyes((0, 1.02, .12), (.3, .28, .3), 28, 8, .085, .105)
# ---------------------------------------------------------------- the hill, the market
@foe('cloudShadow')
def _(q, p):
    m = M('cld', '#e8eef6', .85); cloud(q, p, m, 1.0); smile(p, .86, .37, .1); blush(p, .92, .33, .32, '#ffc2cf')
    for i in range(5): o = q.part('bob', (-.4 + i * .2, .5, 0)); o.ball(blue, (-.4 + i * .2, .46 - (i % 2) * .12, .02), (.035, .055, .035), seg=12); o.cap(blue, (-.4 + i * .2, .48 - (i % 2) * .12, .02), (-.4 + i * .2, .56 - (i % 2) * .12, .02), .03, .004, seg=10); q.end(o)
    q.eyes((0, 1.05, 0), (.5, .3, .35), 22, 0, .1, .12, lid=m)
@foe('stormCloud')
def _(q, p):
    m = M('stm', '#5d6b86', .8); cloud(q, p, m, 1.02, 1.06); smile(p, .86, .39, .13, up=-1); b = M('bolt', '#ffe14d', .3, 0, '#ffd21f', 1.1)
    for i, x in enumerate((-.32, .05, .38)): o = q.part('puff', (x, .6, 0)); [o.box(b, (x + dx, y, .02), (.09, h, .05), .012, 2, rot=(0, 0, r)) for dx, y, h, r in ((.02, .56, .24, 24), (.0, .42, .08, 78), (-.03, .26, .26, 20))]; q.end(o)
    q.eyes((0, 1.08, 0), (.52, .3, .37), 22, 0, .11, .13)
@foe('spiceCloud')
def _(q, p):
    m = M('spc', '#f0702a', .85); cloud(q, p, m, .92, 1.0); smile(p, .78, .37, .12, up=-.7); [p.ball(m2, (rnd.uniform(-.7, .7), rnd.uniform(.5, 1.4), rnd.uniform(-.1, .3)), .028, seg=8) for m2 in (yell, red, yell, red, orange, yell, red, yell)]
    for i in range(4): o = q.part('orbit', (0, 0, 0)); o.tube(red, curve([(0, .12, 0), (.03, .02, 0), (.0, -.09, 0), (-.08, -.15, 0)], 10), .045, 10, taper=[.7, 1, 1.05, 1, .95, .85, .7, .55, .4, .25, .05]); o.cap(green, (0, .12, 0), (-.02, .2, 0), .03, .012, seg=8); q.end(o)
    q.eyes((0, .98, 0), (.5, .3, .35), 22, 0, .105, .125)
@foe('thorn')
def _(q, p):
    m = M('cact', '#5a9a3c', .7); fuse(p, m, lambda b: (b.cap(m, (0, .42, 0), (0, 1.12, 0), .34, .3), b.cap(m, (-.3, .72, 0), (-.56, .76, 0), .13), b.cap(m, (-.56, .76, 0), (-.58, 1.12, 0), .13, .12), b.cap(m, (.3, .58, 0), (.54, .6, 0), .12), b.cap(m, (.54, .6, 0), (.56, .92, 0), .12, .11)), .02, 4, 4200, disp=lambda x, y, z: .018 * cos(math.atan2(x, z) * 12) if abs(x) < .4 else .008 * cos(math.atan2(x - math.copysign(.56, x), z) * 9))
    for i in range(60):
        a, y = i * 2.4, .3 + (i / 60) * 1.05
        if cos(a) > .45 and .6 < y < 1.15: continue
        r = .33 if y < 1.1 else .25; p.cap(white, (sin(a) * r, y, cos(a) * r), (sin(a) * (r + .1), y + .02, cos(a) * (r + .1)), .009, .002, seg=4)
    p.lathe(M('terra', '#c0683f', .85), (0, 0, 0), [(0, 0), (.32, 0), (.42, .3), (.46, .3), (.46, .4), (.38, .4), (0, .36)], 32); [p.ball(pink, (cos(a) * .09, 1.46, sin(a) * .09), (.075, .04, .075), seg=12) for a in [k * math.tau / 6 for k in range(6)]]; p.ball(yell, (0, 1.49, 0), .05, seg=12); smile(p, .72, .355, .11, up=-.7); q.eyes((0, .9, 0), (.33, .3, .325), 25, 2, .095, .12)
@foe('expectation')
def _(q, p):
    g = M('frm', '#e0a83a', .3, .55); p.box(g, (0, .98, 0), (1.42, 1.5, .14), .06, 4); p.box(M('frm2', '#b9822a', .35, .5), (0, .98, .05), (1.2, 1.28, .1), .03, 3); p.box(M('sky', '#7f6bd6', .7), (0, .98, .08), (1.08, 1.16, .06), .01, 1); p.ball(M('sunp', '#ffcf5c', .5), (.2, 1.24, .105), (.17, .17, .012), seg=26); [p.ball(M('hillp', c, .8), (x, .5, .1), (w, h, .012), seg=24) for c, x, w, h in (('#4d3f9c', -.24, .29, .26), ('#3a2f80', .22, .31, .2))]
    for x in S2:
        for y in (.24, 1.72): p.ball(g, (x * .68, y, .06), .1, seg=18); [p.torus(g, (x * (.68 - .13 * k), y, .07), .06, .02, seg=16, rs=7) for k in (1, 2)]; p.torus(g, (x * .68, y + (.13 if y < 1 else -.13), .07), .06, .02, seg=16, rs=7)
    smile(p, .66, .13, .18, .02, -1); [p.cap(g, (s * .4, .26, 0), (s * .44, .06, .06), .06, .08) for s in S2]; hands(q, g, .95, .86, .16, .72, .1); q.eyes((0, 1.02, -.3), (.6, .4, .42), 24, 0, .13, .16)
@foe('haggle')
def _(q, p):
    p.lathe(gold, (0, 0, 0), [(0, 0), (.4, 0), (.42, .05), (.2, .12), (.08, .2), (.055, .5), (.055, .6), (0, .6)], 34); p.ball(M('hag', '#e58a2c', .4), (0, .86, 0), (.4, .38, .34), seg=38); smile(p, .72, .325, .13); p.ball(gold, (0, 1.36, 0), .07, seg=16); p.cyl(gold, (0, 1.2, 0), .035, .16, seg=12); o = q.part('sway', (0, 1.36, 0)); o.cap(gold, (-.72, 1.36, 0), (.72, 1.36, 0), .03)
    for s, m in ((-1, 0), (1, 1)): [o.tube(steelm, [(s * .7, 1.36, 0), (s * .7 + cos(a) * .2, .86, sin(a) * .2)], .006, 4) for a in (0, 2.1, 4.2)]; o.lathe(gold, (s * .7, .82, 0), [(0, 0), (.12, .0), (.23, .05), (.22, .06), (0, .02)], 26); [o.cyl(gold, (s * .7 + .03 * (i % 2), .85 + i * .035, .01 * i), .085, .03, seg=18) for i in range(4 if m else 2)]
    q.end(o); q.eyes((0, .9, 0), (.36, .3, .32), 26, 3, .1, .12)
@foe('crowd')
def _(q, p):
    sk = [M('sk%d' % i, c, .6) for i, c in enumerate(('#f0c9a6', '#b27a58', '#8d5b3e', '#e0a880'))]; cl = (red, blue, yell, green, purple, orange, teal); L = ((-.52, .0, .12), (.52, .02, .12), (-.3, .3, -.2), (.3, .32, -.2), (-.74, .14, -.26), (.74, .14, -.26), (0, .5, -.4))
    for i, (x, y, z) in enumerate(L): o = q.part('bob', (x, 0, z)); o.lathe(cl[i], (x, 0, z), [(0, 0), (.24, 0), (.25, .1), (.2, .45 + y), (.1, .56 + y), (0, .57 + y)], 22, sc=(1, .8)); o.ball(sk[i % 4], (x, .74 + y, z), (.2, .2, .19), seg=22); o.ball((ink, wood2, wood, ink)[i % 4], (x, .8 + y, z - .035), (.21, .19, .19), seg=20); [o.ball(ink, (x + s * .07, .74 + y, z + .18), (.024, .032, .014), seg=9) for s in S2]; o.ball(red, (x, .655 + y, z + .175), (.035, .022, .012), seg=9); q.end(o)
    fuse(p, M('crw', '#8a7f78', .8), lambda b: (b.lathe(ink, (0, 0, .26), [(0, 0), (.36, 0), (.38, .1), (.3, .5), (.16, .66), (0, .68)], 28, sc=(1, .8)), b.ball(ink, (0, .86, .28), (.32, .31, .28), seg=28)), .022, 3, 2400); smile(p, .74, .555, .1, up=-1); q.eyes((0, .9, .28), (.3, .28, .27), 24, 3, .085, .105)
@foe('souvenir')
def _(q, p):
    m = M('mat1', '#e11d48', .22); p.lathe(m, (0, .04, 0), [(0, 0), (.36, 0), (.42, .06), (.5, .3), (.48, .56), (.36, .78), (.33, .86), (.38, 1.04), (.36, 1.26), (.24, 1.42), (.1, 1.48), (0, 1.49)], 52); p.torus(gold, (0, .62, 0), .478, .014, flat=True, seg=50, rs=6); p.ball(M('matf', '#fbd9bd', .4), (0, 1.14, .15), (.27, .27, .24), seg=32); p.ball(yell, (0, .44, .32), (.24, .27, .2), seg=30)
    for x, y, c in ((0, .46, pink), (-.12, .34, blue), (.12, .34, orange)): [p.ball(c, (x + cos(a) * .05, y + sin(a) * .05, .51), (.035, .035, .012), seg=10) for a in [k * math.tau / 5 for k in range(5)]]; p.ball(yell, (x, y, .522), (.022, .022, .01), seg=8)
    [p.tube(wood2, curve([(0, 1.38, .3), (s * .12, 1.36, .33), (s * .24, 1.2, .24)], 8), .035, 9, taper=[.6, 1, 1.1, 1.1, 1, .9, .7, .4, .1]) for s in S2]; [p.ball(M('chk2', '#ff7d86', .6), (s * .16, 1.05, .345), (.05, .04, .015), seg=12) for s in S2]; p.tube(m, curve([(-.06, 1.0, .39), (0, .975, .4), (.06, 1.0, .39)], 8), .016, 7)
    for i, s in enumerate(S2): o = q.part('bob', (s * .68, 0, .12)); k = .42 - i * .08; o.lathe((blue, green)[i], (s * .68, 0, .12), [(0, 0), (.36 * k, 0), (.5 * k, .3 * k), (.48 * k, .56 * k), (.33 * k, .86 * k), (.38 * k, 1.04 * k), (.24 * k, 1.42 * k), (0, 1.49 * k)], 28); o.ball(M('matf', '#fbd9bd', .4), (s * .68, 1.14 * k, .12 + .15 * k), (.27 * k, .27 * k, .24 * k), seg=18); [o.ball(ink, (s * .68 + e * .09 * k, 1.16 * k, .12 + .385 * k), .03 * k + .004, seg=8) for e in S2]; q.end(o)
    q.eyes((0, 1.15, .14), (.25, .25, .25), 24, 0, .07, .09)
# ---------------------------------------------------------------- the tower
@foe('securityCam')
def _(q, p):
    p.lathe(dark, (0, 0, 0), [(0, 0), (.36, 0), (.38, .05), (.3, .1), (.09, .16), (.07, .6), (0, .6)], 34); p.ball(steelm, (0, .62, 0), .13, seg=18); p.box(white, (0, 1.0, -.06), (.72, .56, 1.0), .14, 6); p.box(M('cam2', '#475569', .4), (0, 1.3, .02), (.8, .06, 1.12), .028, 3); p.lathe(ink, (0, .98, .42), [(0, 0), (.27, 0), (.29, .05), (.25, .16), (.22, .16), (0, .1)], 40, rot=(90, 0, 0)); p.ball(M('lens', '#3b82f6', .06, 0, '#1d4ed8', .3), (0, .98, .5), (.2, .2, .09), seg=30); p.ball(eyew, (-.07, 1.06, .57), (.045, .035, .02), seg=12); p.ball(ink, (0, .98, .56), (.1, .1, .04), seg=22); p.box(paper, (0, .74, .435), (.3, .08, .02), .01, 1)
    l = q.part('puff', (.27, 1.16, .44)); l.ball(M('led', '#ff3b30', .3, 0, '#ff2a20', 1.3), (.27, 1.16, .44), .035, seg=12); q.end(l)
    for s in S2: b = Part('securityCam_brow' + ('L' if s < 0 else 'R'), (s * .16, 1.24, .47), q.r); b.tube(ink, curve([(s * .16 - .13, 1.23, .47), (s * .16, 1.25, .48), (s * .16 + .13, 1.23, .47)], 8), .024, 8); q.end(b)
    hands(q, steelm, .62, .62, .16, .34, .08)
@foe('soldSticker')
def _(q, p):
    n = 20; p.lathe(red, (0, .9, -.06), [(0, 0), (.6, 0), (.62, .03), (.6, .07), (.5, .1), (0, .11)], 60, rot=(90, 0, 0)); [p.ball(red, (cos(a) * .6, .9 + sin(a) * .6, -.02), .085, seg=12) for a in [k * math.tau / n for k in range(n)]]; p.torus(white, (0, .9, .045), .49, .017, seg=52, rs=7); p.box(white, (0, .54, .06), (.56, .17, .03), .03, 3, rot=(0, 0, -5)); [p.box(red, (-.18 + i * .09, .555 - i * .008, .08), (.05 if i % 2 else .02, .09, .008), .004, 1, rot=(0, 0, -5)) for i in range(5)]; smile(p, .74, .065, .14); [p.lathe(red, (s * .24, .02, 0), [(0, 0), (.02, 0), (.02, .3), (0, .3)], 8) for s in S2]
    feet(q, dark, .22, .2, .11); hands(q, red, .82, .76, .1, .6); q.eyes((0, .98, -.2), (.5, .3, .26), 22, 5, .115, .14)
@foe('champagne')
def _(q, p):
    g = M('btl', '#2f6b4a', .12); p.lathe(g, (0, .04, 0), [(0, 0), (.32, 0), (.35, .04), (.35, .62), (.3, .8), (.14, 1.0), (.115, 1.08), (.115, 1.3), (0, 1.3)], 46); p.lathe(gold, (0, 1.1, 0), [(0, 0), (.13, 0), (.128, .22), (.145, .23), (.145, .27), (0, .27)], 30); p.lathe(M('lab', '#fff0c9', .6), (0, .2, 0), [(0, 0), (.356, 0), (.356, .42), (0, .42)], 46); [p.torus(gold, (0, y, 0), .357, .01, flat=True, seg=44, rs=6) for y in (.22, .6)]; smile(p, .33, .358, .1); blush(p, .4, .33, .19, '#ff9d8a', .045)
    o = q.part('bob', (0, 1.52, 0)); o.lathe(cork, (0, 1.46, 0), [(0, 0), (.07, 0), (.075, .08), (.12, .13), (.1, .2), (0, .23)], 20); q.end(o); [p.ball(white, (cos(i * 2.2) * .1, 1.4 + (i % 3) * .05, sin(i * 2.2) * .1), .045, seg=10) for i in range(6)]
    for i in range(5): o = q.part('orbit', (0, 0, 0)); o.ball(M('bub', '#fff3c4', .15), (0, 0, 0), .05 + .02 * (i % 2), seg=14); q.end(o)
    for s in S2: o = q.part('sway', (s * .34, .6, 0)); o.cap(g, (s * .34, .6, 0), (s * .58, .52, .14), .04); o.ball(g, (s * .58, .52, .14), .07, seg=14); (o.lathe(glassy, (s * .6, .5, .2), [(0, 0), (.07, 0), (.012, .02), (.012, .16), (.05, .22), (.07, .42), (.06, .42), (0, .22)], 20) if s > 0 else None); q.end(o)
    q.eyes((0, .5, 0), (.34, .3, .345), 25, 0, .085, .105)
@foe('pressRelease')
def _(q, p):
    p.box(M('nws', '#ece7da', .85), (0, .88, -.03), (1.0, 1.26, .1), .03, 2, rot=(0, 0, 3)); p.box(paper, (0, .88, .03), (1.0, 1.26, .05), .02, 2); p.box(ink, (0, 1.38, .06), (.84, .12, .012), .01, 1); p.box(ink, (0, 1.27, .06), (.84, .014, .01), 0, 1); [p.box(line, (x, .48 - i * .055, .06), (.36, .02, .008), .004, 1) for i in range(4) for x in (-.23, .23)]; smile(p, .68, .068, .13, up=-.5); feet(q, ink, .22, .12, .12); hands(q, ink, .72, .7, .12, .5, .08)
    o = q.part('sway', (.72, .74, .18)); o.cap(steelm, (.72, .62, .18), (.74, .92, .2), .035); o.ball(ink, (.745, .99, .2), .08, seg=16); o.torus(red, (.74, .92, .2), .05, .016, flat=True, seg=16, rs=6); q.end(o); q.eyes((0, .98, -.2), (.46, .3, .275), 25, 0, .11, .135)
@foe('market')
def _(q, p):
    m = M('tagb', '#ffc93f', .28); fuse(p, m, lambda b: (b.box(m, (0, .86, 0), (1.2, 1.1, .3), .12, 6), b.cap(m, (0, 1.38, 0), (0, 1.72, 0), .34, .16), b.box(m, (0, 1.4, 0), (.86, .3, .28), .12, 5)), .024, 5, 3600, cut=lambda b: b.cyl(m, (0, 1.66, -.4), .1, .9, rot=(90, 0, 0), seg=24, bev=.001)); p.torus(gold, (0, 1.66, .15), .12, .028, seg=28); p.tube(M('strg', '#c0392b', .8), curve([(0, 1.66, .1), (.2, 1.95, .14), (.5, 2.0, .0), (.62, 1.8, -.1)], 14), .025, 8); p.box(white, (0, .5, .15), (.84, .24, .03), .04, 3); [p.box(red, (-.3 + i * .15, .5, .172), (.09, .13, .012), .012, 2) for i in range(5)]; smile(p, .74, .165, .2, .02)
    for i in range(6): o = q.part('orbit', (0, 0, 0)); o.lathe(gold, (0, 0, -.02), [(0, 0), (.12, 0), (.125, .02), (.12, .04), (0, .04)], 26, rot=(90, 0, 0)); o.torus(M('gold2', '#d18f1f', .3, .7), (0, 0, .022), .085, .01, seg=22, rs=6); q.end(o)
    [p.ball(M('gold2', '#d18f1f', .3, .7), (s * .32, .1, .1), (.18, .1, .24), seg=20) for s in S2]; hands(q, m, .86, .82, .2, .58, .12); q.eyes((0, 1.08, -.16), (.5, .3, .35), 26, 0, .14, .17)
# ---------------------------------------------------------------- the sea
@foe('driftBottle')
def _(q, p):
    g = M('btg', '#8fe0b8', .1); p.lathe(g, (0, .12, 0), [(0, 0), (.36, 0), (.42, .05), (.42, .62), (.34, .82), (.16, .96), (.14, 1.2), (.18, 1.22), (.18, 1.28), (0, 1.28)], 46); p.lathe(cork, (0, 1.36, 0), [(0, 0), (.13, 0), (.15, .2), (.13, .23), (0, .23)], 20); p.lathe(M('lab3', '#f7ecd0', .8), (0, .28, 0), [(0, 0), (.427, 0), (.427, .4), (0, .4)], 46); smile(p, .42, .43, .11); p.tube(red, curve([(.0, 1.12, .16), (.16, 1.0, .22), (.12, .92, .3)], 6), .02, 6); p.torus(red, (0, 1.12, 0), .15, .025, flat=True, seg=24)
    o = q.part('orbit', (0, 0, 0)); o.lathe(M('scr', '#f4e2b4', .8), (-.16, 0, 0), [(0, 0), (.06, 0), (.06, .32), (0, .32)], 18, rot=(0, 0, -90)); o.torus(red, (0, 0, 0), .063, .014, rot=(0, 90, 0), seg=16, rs=6); q.end(o)
    [p.ball(M('foam', '#f2fbff', .6), (cos(a) * .46, .08, sin(a) * .42), (.15, .09, .13), seg=12) for a in [k * math.tau / 9 for k in range(9)]]; hands(q, g, .66, .56, .14, .42, .08); q.eyes((0, .6, 0), (.42, .3, .415), 23, 0, .1, .125)
@foe('inkSquid')
def _(q, p):
    m = M('sqd', '#7c3aed', .25); m2 = M('sqd2', '#c4a5ff', .35); fuse(p, m, lambda b: (b.lathe(m, (0, .62, 0), [(0, 0), (.34, .02), (.42, .16), (.4, .4), (.3, .72), (.12, 1.0), (0, 1.06)], 36), b.ball(m, (-.34, 1.3, 0), (.28, .17, .07), rot=(0, 0, 30), seg=20), b.ball(m, (.34, 1.3, 0), (.28, .17, .07), rot=(0, 0, -30), seg=20)), .02, 4, 3800); [p.ball(m2, (x, y, z), (r, r, .02), seg=12) for x, y, z, r in ((-.12, 1.28, .22, .05), (.1, 1.36, .19, .035), (.16, 1.16, .3, .045))]; smile(p, .72, .4, .1, up=-.6)
    for i in range(8): a = i / 8 * math.tau; x, z = cos(a) * .26, sin(a) * .26; o = q.part('sway', (x, .68, z)); o.tube(m, curve([(x, .7, z), (x * 1.9, .42, z * 1.9), (x * 2.3, .16, z * 2.3), (x * 3.0, .22, z * 3.0)], 12), .085, 9, taper=[1, 1, .95, .9, .85, .8, .7, .62, .55, .45, .36, .25, .1]); [o.ball(m2, (x * (1.5 + k * .35), .5 - k * .13, z * (1.5 + k * .35) + .04), .026, seg=8) for k in range(3)]; q.end(o)
    for i in range(3): o = q.part('orbit', (0, 0, 0)); o.ball(ink, (0, 0, 0), .065 + .02 * i, seg=14); q.end(o)
    q.eyes((0, .9, 0), (.42, .3, .4), 25, 0, .115, .14)
@foe('lanternFish')
def _(q, p):
    m = M('lfs', '#f2a93b', .3); m2 = M('lfs2', '#ffdf8f', .35); fuse(p, m, lambda b: (b.ball(m, (0, .82, 0), (.56, .52, .54), seg=40), b.cap(m, (0, .82, -.4), (0, .84, -.66), .22, .1)), .024, 4, 3000, zones=[(m2, lambda x, y, z: y < .66)], planes=[((0, .66, 0), (0, 1, 0))]); [p.cap(m2, (sin(a) * cos(b) * .52, .84 + sin(b) * .5, cos(a) * cos(b) * .5), (sin(a) * cos(b) * .68, .84 + sin(b) * .66, cos(a) * cos(b) * .66), .032, .006, seg=6) for a, b in [(k * .9, .5 + (k % 3) * .28) for k in range(3, 7)] + [(s * 1.35, v) for s in S2 for v in (.1, .5)]]
    p.tube(ink, curve([(-.2, .62, .49), (-.1, .56, .52), (.1, .56, .52), (.2, .62, .49)], 10), .018, 7); [p.lathe(white, (x, .6, .505), [(0, 0), (.032, 0), (0, .08)], 8, rot=(180, 0, 0)) for x in (-.12, -.04, .04, .12)]
    o = q.part('sway', (0, 1.3, .06)); o.tube(m, curve([(0, 1.3, .06), (0, 1.62, .1), (0, 1.74, .36), (0, 1.56, .56)], 14), .03, 8); o.ball(M('lure', '#fff6b0', .3, 0, '#ffe85a', 1.5), (0, 1.48, .58), .1, seg=20); q.end(o)
    for s, n in ((-1, 'flapL'), (1, 'flapR')): o = q.part(n, (s * .5, .78, 0)); o.ball(m2, (s * .68, .76, -.04), (.2, .16, .04), rot=(0, 0, s * 14), seg=18); q.end(o)
    o = q.part('spinz', (0, .84, -.66)); o.ball(m2, (0, 1.0, -.76), (.04, .2, .13), rot=(24, 0, 0), seg=16); o.ball(m2, (0, .68, -.76), (.04, .2, .13), rot=(-24, 0, 0), seg=16); q.end(o); q.eyes((0, .88, 0), (.53, .48, .5), 26, 8, .125, .15)
@foe('lostSketch')
def _(q, p):
    from mathutils import noise
    t = bmesh.new(); bmesh.ops.create_icosphere(t, subdivisions=4, radius=1)
    for v in t.verts: d = noise.cell(v.co * 2.6) * .1 + abs(noise.noise(v.co * 3.4)) * .2; v.co = Vector((v.co.x * .5, v.co.y * .42, v.co.z * .5)) * (1.02 - d) + Vector((0, 0, .78))
    bmesh.ops.dissolve_limit(t, angle_limit=.1, verts=t.verts[:], edges=t.edges[:]); bmesh.ops.triangulate(t, faces=t.faces[:]); p.add(t, paper, smooth=False); [p.tube(M('pencil', '#8f95a3', .8), curve(c, 10), .009, 5) for c in ([(-.3, 1.02, .3), (-.14, 1.12, .3), (.02, 1.04, .34)], [(.12, .5, .36), (.24, .56, .33), (.32, .48, .27)], [(-.34, .6, .28), (-.24, .5, .3), (-.12, .55, .37)])]; smile(p, .62, .43, .09, up=-1)
    p.cap(paper, (-.3, 1.1, 0), (-.52, 1.34, .06), .1, .02); p.cap(paper, (.34, 1.05, 0), (.56, 1.22, .04), .09, .02); feet(q, M('pencil', '#8f95a3', .8), .17, .2, .09); hands(q, M('pencil', '#8f95a3', .8), .66, .62, .12, .42, .07)
    for i in range(2): o = q.part('orbit', (0, 0, 0)); o.cyl(yell, (0, -.16, 0), .028, .28, seg=6, bev=.002, rot=(0, 0, 30)); o.ball(pink, (-.14 + .22, .1, 0), .03, seg=8); q.end(o)
    q.eyes((0, .84, 0), (.44, .4, .4), 24, 0, .095, .12)
@foe('coralCrab')
def _(q, p):
    m = M('crb', '#f2495f', .25); m2 = M('crb2', '#ffb0a0', .4); fuse(p, m, lambda b: (b.ball(m, (0, .56, 0), (.62, .34, .42), seg=40), b.ball(m, (0, .74, -.06), (.42, .24, .3), seg=30)), .024, 4, 2600, zones=[(m2, lambda x, y, z: y < .42)], planes=[((0, .42, 0), (0, 1, 0))]); smile(p, .5, .425, .14); [p.ball(M('crbs', '#ffd45c', .5), (x, y, z), (.05, .035, .04), seg=10) for x, y, z in ((-.24, .92, .06), (.2, .94, .02), (0, .98, -.12), (.36, .82, .06))]
    [p.tube(M('crl', '#b77cf0', .6), curve([(x, .84, -.16), (x + a * .5, 1.06, -.18), (x + a, 1.26, -.18)], 6), .04, 8, taper=[1, 1, .95, .9, .85, .8, .5]) for x, a in ((-.04, -.16), (0, .02), (.05, .17))]
    for s in S2:
        for k in range(3): o = q.part('leg', (s * .5, .44, -.16 + k * .16)); o.tube(m, curve([(s * .5, .44, -.16 + k * .16), (s * .78, .5, -.2 + k * .2), (s * .9, .04, -.22 + k * .24)], 8), .05, 8, taper=[1, 1, .95, .9, .8, .7, .55, .4, .15]); q.end(o)
        o = q.part('sway', (s * .54, .6, .16)); o.tube(m, curve([(s * .52, .58, .16), (s * .78, .64, .28), (s * .8, .86, .34)], 8), .07, 10); fuse(o, m, lambda b: b.ball(m, (s * .8, 1.08, .36), (.22, .26, .14), seg=24), .02, 3, 900, cut=lambda b: b.lathe(m, (s * .8, 1.1, .36), [(0, 0), (.0, .0), (.1, .3), (0, .31)], 14, sc=(1, 4))); q.end(o)
    [p.cap(m, (s * .17, .78, .28), (s * .19, 1.0, .32), .045) for s in S2]; q.eyes((0, 1.02, .02), (.42, .2, .33), 27, 5, .105, .115)
@foe('oblivion')
def _(q, p):
    v = M('void', '#1b1f33', .35); p.ball(v, (0, 1.0, 0), (.56, .56, .46), seg=44); p.ball(M('void2', '#06070d', .9), (0, 1.0, .2), (.43, .45, .32), seg=36); p.tube(M('voidg', '#a5b4fc', .4, 0, '#8ea2ff', 1.0), curve([(-.14, .78, .52), (-.05, .73, .535), (.05, .73, .535), (.14, .78, .52)], 10), .014, 7)
    for i in range(4): o = q.part('spiny', (0, 1.0, 0)); r = .72 + i * .14; o.torus((M('ash', '#cbd5e1', .6), M('voidg', '#a5b4fc', .4, 0, '#8ea2ff', 1.0), v, M('ash', '#cbd5e1', .6))[i], (0, 1.0, 0), r, .04 - i * .006, rot=(14 + i * 5, 0, -12 + i * 9), arc=(i * 40, i * 40 + 250), flat=True, seg=48, rs=8); q.end(o)
    for i in range(6): o = q.part('orbit', (0, 0, 0)); o.box((paper, M('ash', '#cbd5e1', .6))[i % 2], (0, 0, 0), (.17, .13, .02), .006, 1, rot=(12, 20 * i, 25 * i)); q.end(o)
    for i in range(5): a = i / 5 * math.tau; x, z = cos(a) * .3, sin(a) * .25; o = q.part('sway', (x, .56, z)); o.tube(v, curve([(x, .6, z), (x * 1.3, .36, z * 1.3), (x * .9, .16, z), (x * 1.2, .02, z)], 10), .1, 9, taper=[1, 1, .9, .85, .75, .65, .55, .42, .3, .18, .05]); q.end(o)
    q.eyes((0, 1.06, .2), (.4, .3, .31), 26, 3, .09, .11)
@foe('burnout')
def _(q, p):
    m = M('brn', '#5b2130', .55); h = M('brnh', '#ff6a2a', .4, 0, '#ff4a10', 1.1)
    def b(k):
        k.ball(m, (0, .82, 0), (.72, .7, .56), seg=40); k.ball(m, (0, 1.28, .02), (.55, .46, .46), seg=36); [k.cap(m, (s * .5, 1.0, .0), (s * .92, .74, .14), .24, .2) for s in S2]; [k.cap(m, (s * .92, .74, .14), (s * .96, .42, .3), .2, .22) for s in S2]; [k.ball(m, (s * .34, .2, .08), (.28, .24, .34), seg=22) for s in S2]
    fuse(p, m, b, .03, 4, 6500, disp=lambda x, y, z: .03 * sin(x * 13 + y * 9) * sin(z * 11 + y * 7))
    for s in S2: p.tube(M('horn', '#f0d9b0', .4), curve([(s * .34, 1.6, .0), (s * .58, 1.84, .0), (s * .56, 2.12, .08)], 10), .11, 12, taper=[1, 1, .95, .88, .8, .7, .6, .48, .36, .22, .05]); [p.cap(M('horn', '#f0d9b0', .4), (s * (.88 + k * .08), .28, .46), (s * (.88 + k * .08), .2, .58), .045, .006, seg=8) for k in (-1, 0, 1)]
    [p.tube(h, curve(c, 10), .022, 7, taper=[.2, .7, 1, 1.1, 1, 1, 1.1, 1, .8, .5, .2]) for c in ([(-.36, .5, .5), (-.2, .66, .56), (-.3, .84, .54), (-.14, .98, .55)], [(.3, .42, .52), (.2, .6, .57), (.34, .74, .52), (.24, .94, .54)], [(-.02, .4, .58), (.05, .56, .59), (-.04, .7, .59)])]; p.ball(M('mth', '#1c070c', .8), (0, 1.1, .4), (.26, .12, .1), seg=26); [p.lathe(M('horn', '#f0d9b0', .4), (x, 1.2, .475), [(0, 0), (.036, 0), (0, .1)], 8, rot=(180, 0, 0)) for x in (-.17, -.06, .06, .17)]
    for i in range(7): a = i / 7 * math.tau; x, z = cos(a) * .24, sin(a) * .2 - .05; o = q.part('puff', (x, 1.62, z)); o.lathe(h if i % 2 else M('brnf', '#ffc23f', .4, 0, '#ffae1f', 1.1), (x, 1.6, z), [(0, 0), (.1, .04), (.12, .14), (.07, .3), (0, .46)], 12); q.end(o)
    q.eyes((0, 1.38, .06), (.46, .3, .4), 25, 0, .125, .125)
# ================================================================ what people carry: origin in the palm, standing along +y
def item(name):
    def w(f):
        if not ONLY or name in ONLY or 'items' in ONLY: c = coll('it_' + name); cols.append(c); p = Part('it_' + name); f(p); p.done(c)
        return f
    return w
@item('scooter')
def _(p): p.box(teal, (0, -.5, 0), (.12, .04, .66), .02, 2); p.cyl(steelm, (0, -.5, .3), .022, .72, seg=10); p.cap(ink, (-.17, .22, .3), (.17, .22, .3), .025); [p.torus(ink, (0, -.56, z), .06, .025, rot=(0, 90, 0), seg=18, rs=8) for z in (-.32, .34)]; p.box(orange, (0, -.28, -.18), (.34, .32, .34), .04, 3)
@item('brief')
def _(p): p.box(wood2, (0, -.2, 0), (.1, .3, .42), .03, 3); p.tube(wood2, curve([(0, -.05, -.08), (0, .02, -.05), (0, .02, .05), (0, -.05, .08)], 8), .016, 7); [p.box(gold, (.052, -.1, z), (.012, .05, .05), .005, 1) for z in (-.12, .12)]
@item('clip')
def _(p): p.box(wood, (0, .08, .04), (.32, .42, .025), .015, 2, rot=(-20, 0, 0)); p.box(paper, (0, .07, .058), (.27, .34, .01), .003, 1, rot=(-20, 0, 0)); [p.box(m, (-.08 + i * .055, .0 + h / 2 - .02, .075 - h * .16), (.036, h, .008), .003, 1, rot=(-20, 0, 0)) for i, (m, h) in enumerate(((red, .07), (yell, .11), (teal, .15), (green, .2)))]
@item('magn')
def _(p): p.cap(wood2, (0, -.1, 0), (0, .12, 0), .026); p.torus(gold, (0, .26, 0), .13, .02, seg=30); p.lathe(glassy, (0, .26, -.008), [(0, 0), (.12, 0), (.12, .016), (0, .024)], 26, rot=(90, 0, 0))
@item('key')
def _(p): p.torus(gold, (0, .02, 0), .085, .024, seg=24); p.cap(gold, (0, .1, 0), (0, .42, 0), .024); [p.box(gold, (.06, y, 0), (.1, .045, .035), .01, 1) for y in (.32, .41)]
@item('brush')
def _(p): p.cap(wood, (0, -.14, 0), (0, .3, 0), .02, .026); p.cyl(steel, (0, .3, 0), .032, .1, seg=14); p.lathe(tint, (0, .39, 0), [(0, 0), (.032, 0), (.055, .06), (.045, .13), (.015, .2), (0, .22)], 16)
@item('spray')
def _(p): p.lathe(tint, (0, -.1, 0), [(0, 0), (.07, 0), (.075, .02), (.075, .28), (.05, .33), (0, .33)], 22); p.cyl(white, (0, .23, 0), .035, .07, seg=14); p.box(ink, (0, .27, .034), (.02, .02, .02), .004, 1); p.lathe(white, (0, .02, 0), [(0, 0), (.0765, 0), (.0765, .08), (0, .08)], 22)
@item('phone')
def _(p): p.box(tint, (0, .1, .02), (.16, .32, .03), .02, 3); p.box(screen, (0, .1, .037), (.135, .27, .006), .008, 1); p.cap(steelm, (0, -.24, 0), (0, -.05, .01), .012)
@item('watch')
def _(p): p.lathe(ink, (0, .04, .06), [(0, 0), (.12, 0), (.13, .02), (.12, .045), (0, .05)], 26, rot=(90, 0, 0)); p.ball(screen, (0, .04, .108), (.1, .1, .008), seg=20); p.box(tint, (0, .18, .06), (.1, .14, .03), .012, 2); p.box(tint, (0, -.1, .06), (.1, .14, .03), .012, 2)
@item('cards')
def _(p): [p.box((paper, yell, paper, blue)[i], (-.09 + i * .06, .12, i * .012), (.13, .2, .01), .006, 1, rot=(0, 0, 18 - i * 12)) for i in range(4)]
@item('sax')
def _(p): p.tube(gold, curve([(-.02, .5, -.08), (.0, .4, .0), (0, .1, .02), (0, -.22, .03), (0, -.36, .13), (0, -.28, .25), (0, -.1, .3)], 24), .04, 12, taper=[.4, .45, .5, .55, .6, .65, .7, .75, .8, .85, .9, .95, 1, 1.05, 1.1, 1.2, 1.3, 1.45, 1.6, 1.75, 1.95, 2.2, 2.5, 2.9, 3.3]); [p.ball(steel, (.045, .3 - i * .1, .03), .022, seg=8) for i in range(5)]
@item('lantern')
def _(p): p.torus(steelm, (0, .06, 0), .08, .012, arc=(0, 180), seg=14, rs=6); p.lathe(red, (0, -.06, 0), [(0, 0), (.1, 0), (.05, .08), (0, .1)], 18); p.lathe(lamp, (0, -.26, 0), [(0, 0), (.075, 0), (.09, .1), (.075, .2), (0, .2)], 18); p.lathe(red, (0, -.32, 0), [(0, 0), (.11, 0), (.11, .06), (0, .06)], 18); [p.cyl(steelm, (cos(a) * .095, -.27, sin(a) * .095), .008, .22, seg=5) for a in (0, 1.57, 3.14, 4.71)]
@item('ticket')
def _(p): p.box(yell, (0, .12, .02), (.26, .16, .012), .012, 1, rot=(0, 0, 10)); [p.box(ink, (-.04, .15 - i * .035, .03), (.12, .012, .004), 0, 1, rot=(0, 0, 10)) for i in range(3)]; p.cap(steelm, (-.03, -.12, 0), (0, .02, .02), .025); p.cap(steelm, (.05, -.12, 0), (.01, .02, .02), .025)
@item('dumb')
def _(p): p.cap(steel, (-.16, 0, .02), (.16, 0, .02), .025); [p.cyl(ink, (x, 0, .02), r, .05, rot=(0, 0, -90), seg=22) for x, r in ((-.25, .11), (-.19, .14), (.14, .14), (.2, .11))]
@item('ruler')
def _(p): p.box(yell, (0, .26, .01), (.09, .66, .018), .006, 1); [p.box(ink, (.03, -.02 + i * .055, .022), (.03 if i % 2 else .045, .008, .004), 0, 1) for i in range(11)]
@item('anchor')
def _(p): p.torus(steelm, (0, .36, 0), .06, .02, seg=18); p.cap(steelm, (0, .3, 0), (0, -.26, 0), .03); p.cap(steelm, (-.13, .2, 0), (.13, .2, 0), .024); p.tube(steelm, curve([(-.24, -.08, 0), (-.18, -.24, 0), (0, -.3, 0), (.18, -.24, 0), (.24, -.08, 0)], 16), .032, 9); [p.lathe(steelm, (s * .245, -.1, 0), [(0, 0), (.06, 0), (0, .11)], 10) for s in S2]
@item('fish')
def _(p): m = M('fishb', '#6fb7d6', .2, .2); fuse(p, m, lambda b: (b.ball(m, (0, .14, .0), (.09, .22, .05), seg=20), b.cap(m, (0, -.06, 0), (0, -.14, 0), .04, .025)), .012, 3, 600); [p.ball(m, (s * .05, -.19, 0), (.035, .08, .018), rot=(0, 0, s * 35), seg=12) for s in S2]; [p.ball(eyew, (.03, .25, s * .04), .022, seg=10) for s in S2]; [p.ball(ink, (.032, .25, s * .055), .012, seg=8) for s in S2]
@item('hook')
def _(p): p.cyl(ink, (0, .1, 0), .012, .7, seg=6); p.box(yell, (0, .04, 0), (.13, .16, .09), .03, 3); p.torus(steel, (0, -.14, 0), .08, .026, arc=(-190, 70), seg=18, rs=9)
@item('binoc')
def _(p): [(p.cyl(ink, (s * .06, .0, -.04), .05, .2, r2=.065, rot=(90, 0, 0), seg=18), p.ball(glassy, (s * .06, 0, .15), (.052, .052, .014), seg=14)) for s in S2]; p.box(ink, (0, 0, .04), (.08, .04, .08), .014, 2)
@item('canvas')
def _(p): p.box(woodl, (0, .1, .04), (.46, .38, .035), .008, 1); p.box(M('skyc', '#8fd0f0', .8), (0, .1, .062), (.4, .32, .01), 0, 1); p.ball(yell, (.1, .18, .07), (.05, .05, .006), seg=14); p.box(M('seac', '#2f7fb8', .8), (0, .0, .069), (.4, .11, .004), 0, 1); p.lathe(white, (-.08, .04, .07), [(0, 0), (.07, 0), (0, .14)], 3, sc=(1, .1))
@item('paddle')
def _(p): p.cap(woodl, (0, -.5, 0), (0, .62, 0), .022); p.ball(tint, (0, .76, 0), (.1, .2, .024), seg=18); p.ball(tint, (0, -.62, 0), (.1, .2, .024), seg=18)
@item('palette')
def _(p): p.lathe(woodl, (0, .02, .03), [(0, 0), (.2, 0), (.205, .01), (.2, .02), (0, .02)], 30, sc=(1, .8), rot=(-60, 0, 0)); [p.ball(m, (cos(a) * .13, .05 + sin(a) * .09, .06 + (.04 if sin(a) < 0 else -.01)), (.034, .03, .02), seg=10) for m, a in ((red, .3), (yell, 1.1), (blue, 1.9), (green, 2.7), (pink, 3.6))]
@item('box')
def _(p): p.box(M('kraft', '#c98f55', .85), (0, .06, .16), (.42, .32, .34), .02, 2); p.box(M('tape', '#f2dcae', .4), (0, .06, .16), (.08, .325, .345), .008, 1)
@item('folder')
def _(p): p.box(tint, (0, .1, .03), (.3, .38, .04), .012, 2, rot=(-8, 0, 6)); p.box(paper, (0, .115, .034), (.27, .37, .024), .004, 1, rot=(-8, 0, 10)); p.box(tint, (.1, .3, .02), (.1, .05, .03), .01, 1, rot=(-8, 0, 6))
@item('magnet')
def _(p): p.torus(red, (0, .16, 0), .12, .045, arc=(180, 360), seg=20, rs=10); [(p.cyl(red, (s * .12, .16, 0), .045, .1, seg=14), p.cyl(steel, (s * .12, .26, 0), .046, .08, seg=14)) for s in S2]
@item('torch')
def _(p): p.cyl(ink, (0, 0, -.1), .035, .26, rot=(90, 0, 0), seg=16); p.lathe(ink, (0, 0, .16), [(0, 0), (.035, 0), (.07, .08), (.07, .12), (0, .12)], 20, rot=(90, 0, 0)); p.ball(lamp, (0, 0, .28), (.058, .058, .015), seg=16)
@item('wrench')
def _(p): p.cap(steel, (0, -.12, 0), (0, .26, 0), .03, .036); p.torus(steel, (0, .37, 0), .07, .034, arc=(-230, 50), seg=16, rs=9); p.torus(steel, (0, -.18, 0), .045, .024, seg=16, rs=8)
@item('pole')
def _(p): p.cap(tint, (0, -.66, 0), (0, .12, 0), .017); p.cap(ink, (0, .0, 0), (0, .14, 0), .03); p.lathe(ink, (0, -.6, 0), [(0, 0), (.06, 0), (.06, .012), (0, .02)], 14)
@item('lotus')
def _(p): [p.ball(pink, (cos(a) * .08, .08, sin(a) * .08), (.05, .1, .03), rot=(-sin(a) * 40, 0, -cos(a) * 40), seg=12) for a in [k * math.tau / 7 for k in range(7)]]; p.ball(yell, (0, .08, 0), .05, seg=12)
@item('camera')
def _(p): p.box(ink, (0, .04, .06), (.3, .2, .12), .03, 3); p.box(steelm, (0, .13, .06), (.12, .06, .1), .015, 2); p.lathe(ink, (0, .03, .11), [(0, 0), (.075, 0), (.08, .1), (.065, .1), (0, .06)], 22, rot=(90, 0, 0)); p.ball(glassy, (0, .03, .185), (.06, .06, .02), seg=16); p.box(lamp, (.1, .13, .1), (.05, .04, .04), .01, 1)
@item('spicejar')
def _(p): p.lathe(glassy, (0, -.06, 0), [(0, 0), (.09, 0), (.1, .02), (.1, .2), (.07, .24), (0, .24)], 20); p.lathe(red, (0, -.05, 0), [(0, 0), (.102, 0), (.102, .15), (0, .16)], 20); p.cyl(wood, (0, .18, 0), .075, .06, seg=16)
@item('scroll')
def _(p): p.box(M('scr', '#f4e2b4', .8), (0, .1, .02), (.24, .36, .014), .003, 1); [p.cap(M('scr', '#f4e2b4', .8), (-.14, y, .02), (.14, y, .02), .035, seg=12) for y in (-.09, .29)]; [p.box(ink, (0, .2 - i * .05, .03), (.15, .01, .004), 0, 1) for i in range(5)]
@item('purse')
def _(p): p.ball(wood2, (0, -.06, 0), (.13, .12, .09), seg=20); p.cap(gold, (-.09, .05, 0), (.09, .05, 0), .02); [p.ball(gold, (s * .025, .08, 0), .022, seg=8) for s in S2]; p.lathe(gold, (.12, .1, .06), [(0, 0), (.05, 0), (.05, .014), (0, .014)], 16, rot=(90, 0, 0))
@item('flag')
def _(p): p.cap(woodl, (0, -.2, 0), (0, .86, 0), .018); [p.box(tint, (.06 + i * .075, .7 - i * .012, .02 * sin(i * 1.3)), (.08, .28 - i * .045, .012), .003, 1, rot=(0, 20 * cos(i * 1.3), 0)) for i in range(5)]; p.ball(gold, (0, .89, 0), .03, seg=10)
@item('drum')
def _(p): p.lathe(tint, (-.06, -.16, .16), [(0, 0), (.09, 0), (.07, .12), (.075, .2), (.17, .34), (.18, .42), (0, .42)], 28); p.lathe(paper, (-.06, .25, .16), [(0, 0), (.175, 0), (.17, .02), (0, .025)], 28); p.torus(gold, (-.06, .25, .16), .178, .012, flat=True, seg=28, rs=6); [p.lathe(gold, (-.06, y, .16), [(0, 0), (r, 0), (r, .02), (0, .02)], 26) for y, r in ((.0, .076), (.14, .15))]
@item('money')
def _(p): p.lathe(M('sack', '#c9a15a', .9), (0, -.16, .02), [(0, 0), (.12, 0), (.17, .08), (.16, .2), (.07, .3), (.1, .36), (0, .35)], 24); p.torus(red, (0, .13, .02), .075, .016, flat=True, seg=18, rs=7); p.lathe(gold, (0, .02, .17), [(0, 0), (.07, 0), (.07, .02), (0, .02)], 20, rot=(90, 0, 0))
@item('rod')
def _(p): p.tube(wood, curve([(0, -.2, 0), (0, .3, .02), (0, .8, .1), (0, 1.1, .3)], 14), .022, 7, taper=[1.4, 1.3, 1.2, 1.1, 1, .95, .9, .8, .7, .6, .55, .5, .42, .36, .3]); p.cyl(red, (-.04, .02, .03), .05, .06, rot=(0, 0, -90), seg=14); p.tube(white, [(0, 1.1, .3), (0, .3, .42)], .003, 4); p.ball(red, (0, .3, .42), .035, seg=12)
@item('staff')
def _(p): p.tube(wood2, curve([(0, -.66, 0), (.02, -.1, 0), (-.02, .4, 0), (.05, .66, 0), (.14, .62, 0), (.12, .5, 0)], 20), .028, 8); [p.ball(green, (.02 + cos(a) * .07, .56, sin(a) * .07), (.07, .02, .035), rot=(0, a * 57, 0), seg=8) for a in (0, 2, 4)]
@item('board')
def _(p): p.ball(tint, (.05, -.05, -.02), (.2, .68, .035), seg=28); p.box(white, (.05, -.05, .012), (.05, 1.0, .01), .004, 1); p.box(red, (.05, .3, .012), (.34, .05, .008), .003, 1)
@item('wheel')
def _(p): p.torus(wood, (0, .1, .06), .17, .026, seg=30); [p.cap(wood, (cos(a) * .04, .1 + sin(a) * .04, .06), (cos(a) * .25, .1 + sin(a) * .25, .06), .016, seg=7) for a in [k * pi / 4 for k in range(8)]]; p.cyl(gold, (0, .1, .03), .045, .06, rot=(90, 0, 0), seg=16)
@item('map')
def _(p): p.box(M('scr', '#f4e2b4', .8), (0, .1, .03), (.4, .3, .012), .004, 1, rot=(-10, 0, 5)); p.tube(red, curve([(-.12, .04, .05), (-.04, .12, .04), (.04, .06, .05), (.1, .16, .03)], 10), .008, 5); [p.box(red, (.12, .18, .032), (.08, .018, .008), 0, 1, rot=(-10, 0, r)) for r in (45, -45)]
@item('micro')
def _(p): p.box(white, (0, -.08, .04), (.16, .04, .22), .012, 2); p.tube(white, curve([(0, -.06, -.04), (0, .1, -.08), (0, .24, 0)], 8), .03, 8); p.cap(ink, (0, .3, -.03), (0, .06, .08), .035); p.ball(glassy, (0, .33, -.045), .03, seg=10)
@item('cane')
def _(p): p.tube(wood2, curve([(0, -.62, 0), (0, .0, 0), (0, .06, .02), (0, .1, .08), (0, .04, .14)], 16), .026, 9)
@item('torchw')
def _(p): p.cap(orange, (0, -.14, 0), (0, .1, 0), .035); p.tube(steel, curve([(0, .1, 0), (0, .24, .02), (0, .32, .1)], 8), .018, 7); p.lathe(M('flm', '#8fd8ff', .3, 0, '#58b8ff', 1.4), (0, .32, .1), [(0, 0), (.03, .02), (.035, .08), (0, .24)], 12, rot=(40, 0, 0))
@item('kite')
def _(p):
    for a, b, c, m in (((0, 1.1), (.24, .84), (0, .84), pink), ((0, 1.1), (-.24, .84), (0, .84), blue), ((0, .46), (.24, .84), (0, .84), yell), ((0, .46), (-.24, .84), (0, .84), teal)):
        t = bmesh.new(); f = [t.verts.new(B(x, y, z)) for z in (.0, .02) for x, y in (a, b, c)]; t.faces.new(f[:3]); t.faces.new(f[3:][::-1]); [t.faces.new((f[i], f[(i + 1) % 3], f[(i + 1) % 3 + 3], f[i + 3])) for i in range(3)]; bmesh.ops.recalc_face_normals(t, faces=t.faces[:]); p.add(t, m, smooth=False)
    p.tube(white, [(0, 0, 0), (0, .46, .01)], .005, 4); p.tube(white, curve([(0, .46, 0), (.12, .36, -.04), (.02, .26, -.06), (.14, .16, -.04)], 12), .007, 5); [p.box(m, (x, y, -.05), (.09, .04, .012), .004, 1, rot=(0, 0, r)) for m, x, y, r in ((pink, .1, .36, 30), (yell, .04, .27, -20), (blue, .12, .17, 30))]
@item('oud')
def _(p): fuse(p, woodl, lambda b: b.ball(woodl, (-.04, -.02, .1), (.19, .26, .12), seg=26), .018, 2, 900); p.lathe(wood, (-.04, -.0, .19), [(0, 0), (.18, 0), (.175, .02), (0, .024)], 28, sc=(1, 1.3), rot=(90, 0, 0)); p.ball(ink, (-.04, .06, .212), (.055, .055, .008), seg=16); p.cap(wood2, (.02, .24, .17), (.16, .66, .1), .03, .026); p.cap(wood2, (.16, .66, .1), (.24, .7, .0), .028); [p.tube(white, [(-.08 + i * .02, -.18, .22), (.14 + i * .01, .64, .13)], .003, 3) for i in range(4)]
@item('shell')
def _(p): m = M('shl', '#ffc9d6', .3); [p.cap(m, (0, 0, .02), (sin(a) * .2, .06 + cos(a) * .24, .02), .03, .045, seg=9) for a in [(-1.1 + k * .275) for k in range(9)]]; p.ball(m, (0, .1, .0), (.17, .16, .04), seg=20); p.ball(white, (0, .06, .06), .04, seg=14)
# ---------------------------------------------------------------- hats and such: placed on the person's head (centre y 1.6, radius .38)
def wear(name):
    def w(f):
        if not ONLY or name in ONLY or 'items' in ONLY: c = coll('hat_' + name); cols.append(c); p = Part('hat_' + name); f(p); p.done(c)
        return f
    return w
@wear('helmet')
def _(p): p.ball(tint, (0, 1.68, -.03), (.45, .4, .44), seg=36, cut=((0, .02, 0), (0, 1, 0))); p.torus(ink, (0, 1.69, -.03), .435, .022, sc=(1, .98), flat=True, seg=40, rs=7); [p.box(ink, (x, 2.02, -.03), (.05, .06, .34), .02, 2) for x in (-.12, 0, .12)]
@wear('hard')
def _(p): p.ball(yell, (0, 1.7, -.02), (.43, .36, .42), seg=36, cut=((0, .02, 0), (0, 1, 0))); p.lathe(yell, (0, 1.69, .02), [(0, 0), (.46, 0), (.48, .015), (.46, .035), (0, .035)], 40, sc=(1, 1.08)); p.box(yell, (0, 2.03, -.02), (.1, .08, .5), .03, 3)
@wear('captain')
def _(p): p.lathe(white, (0, 1.88, -.03), [(0, 0), (.4, 0), (.41, .06), (.5, .14), (.46, .21), (.2, .25), (0, .25)], 40, rot=(-8, 0, 0)); p.torus(ink, (0, 1.9, -.03), .4, .035, rot=(-8, 0, 0), flat=True, seg=40); p.ball(ink, (0, 1.86, .3), (.3, .022, .16), rot=(16, 0, 0), seg=24); p.ball(gold, (0, 1.96, .38), (.06, .06, .02), seg=14)
@wear('cap')
def _(p): p.ball(tint, (0, 1.72, -.04), (.42, .35, .41), seg=34, cut=((0, .12, 0), (0, 1, 0))); p.ball(tint, (0, 1.77, .34), (.27, .024, .24), rot=(8, 0, 0), seg=24); p.ball(white, (0, 2.07, -.04), (.035, .02, .035), seg=10)
@wear('beanie')
def _(p): p.ball(tint, (0, 1.72, -.04), (.42, .4, .41), seg=34, cut=((0, .16, 0), (0, 1, 0))); p.torus(tint, (0, 1.79, -.04), .405, .05, sc=(1, .98), flat=True, seg=44, rs=10); p.ball(white, (0, 2.15, -.04), .085, seg=16)
@wear('sun')
def _(p): p.lathe(woodl, (0, 1.84, -.03), [(0, 0), (.66, -.05), (.68, -.03), (.42, .03), (.38, .06), (.35, .24), (.24, .3), (0, .31)], 44); p.torus(red, (0, 1.9, -.03), .385, .028, flat=True, seg=40, rs=8)
@wear('top')
def _(p): p.lathe(ink, (0, 1.9, -.03), [(0, 0), (.5, 0), (.52, .015), (.5, .035), (.33, .04), (.31, .2), (.34, .5), (.33, .52), (0, .52)], 40, rot=(-5, 0, 6)); p.torus(red, (0, 1.97, -.03), .325, .03, rot=(-5, 0, 6), flat=True, seg=36, rs=8)
@wear('phones')
def _(p): p.torus(ink, (0, 1.62, -.02), .45, .03, arc=(8, 172), seg=30, rs=9); [(p.cyl(tint, (s * .4, 1.58, -.02), .13, .1, rot=(0, 0, -s * 90), seg=24), p.cyl(ink, (s * .37, 1.58, -.02), .11, .06, rot=(0, 0, -s * 90), seg=20)) for s in S2]
@wear('shades')
def _(p): [p.box(ink, (s * .13, 1.6, .365), (.2, .13, .03), .035, 4, rot=(0, s * 14, 0)) for s in S2]; p.box(ink, (0, 1.63, .385), (.1, .03, .02), .01, 1); [p.tube(ink, [(s * .23, 1.62, .34), (s * .39, 1.62, .0)], .012, 6) for s in S2]
@wear('goggles')
def _(p): [(p.torus(tint, (s * .13, 1.61, .37), .095, .028, seg=26, rs=9), p.ball(glassy, (s * .13, 1.61, .36), (.085, .085, .03), seg=16)) for s in S2]; p.torus(ink, (0, 1.61, -.0), .395, .022, sc=(1, .95), flat=True, seg=40, rs=7)
@wear('dive')
def _(p): p.box(ink, (0, 1.6, .35), (.5, .26, .1), .07, 5); p.box(glassy, (0, 1.605, .38), (.42, .18, .07), .05, 4); p.torus(ink, (0, 1.61, -.0), .4, .022, sc=(1, .95), flat=True, seg=40, rs=7); p.tube(tint, curve([(.36, 1.42, .22), (.46, 1.5, .12), (.47, 1.8, .05), (.47, 2.1, .02)], 14), .035, 9); p.cap(orange, (.47, 2.04, .02), (.47, 2.12, .02), .04)
@wear('beret')
def _(p): fuse(p, tint, lambda b: (b.ball(tint, (.06, 1.98, -.04), (.46, .12, .42), rot=(0, 0, -10), seg=30), b.ball(tint, (0, 1.88, -.04), (.37, .14, .36), seg=26)), .022, 3, 1100); p.cap(tint, (.08, 2.08, -.04), (.1, 2.16, -.04), .022, seg=8)
@wear('scarf')
def _(p): p.ball(tint, (0, 1.68, -.04), (.42, .4, .41), seg=34, cut=((0, .1, 0), (0, 1, .35))); p.torus(tint, (0, 1.78, .0), .4, .04, rot=(18, 0, 0), sc=(1, .98), flat=True, seg=40); [p.cap(tint, (.3, 1.62, -.26), (.36 + d, 1.36, -.32), .06, .03, seg=10) for d in (0, .08)]
@wear('weld')
def _(p): fuse(p, M('wld', '#566072', .4, .3), lambda b: b.ball(ink, (0, 1.78, .1), (.42, .3, .36), seg=30), .022, 2, 1400, cut=lambda b: (b.ball(ink, (0, 1.72, -.04), (.41, .33, .4), seg=26), b.box(ink, (0, 1.4, 0), (2, .5, 2), 0))); p.box(M('wldg', '#ffb347', .15, 0, '#ff8a1f', .5), (0, 1.86, .43), (.3, .11, .05), .015, 2, rot=(-24, 0, 0))
@wear('beard')
def _(p):
    m = mat('hair', '#ffffff', .55); fuse(p, m, lambda b: (b.ball(m, (0, 1.42, .16), (.27, .16, .22), seg=26), b.ball(m, (0, 1.3, .2), (.17, .15, .14), seg=20), [b.cap(m, (s * .33, 1.56, .06), (s * .25, 1.42, .16), .05, .07) for s in S2]), .018, 3, 1300, cut=lambda b: b.ball(m, (0, 1.5, .32), (.13, .07, .2), seg=18))
@wear('shellpin')
def _(p): m = M('shl', '#ffc9d6', .3); [p.cap(m, (.3, 1.84, .16), (.3 + sin(a) * .13, 1.86 + cos(a) * .13, .2), .02, .03, seg=8) for a in [(-1 + k * .33) for k in range(7)]]
@wear('vest')
def _(p):
    v = M('hiv', '#ff8a1f', .7); fuse(p, v, lambda b: b.lathe(v, (0, 0, 0), [(0, .72), (.29, .72), (.29, .8), (.272, .95), (.27, 1.06), (.22, 1.15), (0, 1.16)], 40, sc=(1, .82)), .015, 2, 1500, cut=lambda b: (b.lathe(v, (0, 0, 0), [(0, .5), (.27, .5), (.265, .82), (.25, 1.0), (.2, 1.3), (0, 1.3)], 36, sc=(1, .8)), b.box(v, (0, 1.0, .3), (.1, .9, .4), .02)), resmooth=1); [p.torus(M('refl', '#f5f7d0', .3, 0, '#e8f0a0', .4), (0, y, 0), r, .02, sc=(1, .82), arc=(108, 432), flat=True, seg=40, rs=6) for y, r in ((.84, .29), (1.0, .28))]
# ================================================================
if __name__ == '__main__':
    fl = Part('AOFLOOR'); fl.box(sole, (0, -.02, 0), (900, .04, 900), 0); fl.done(bpy.context.scene.collection); ms = []; roots = []
    for i, c in enumerate(cols):
        for o in c.objects:
            if o.type != 'MESH': continue
            ms.append(o)
            if not o.parent: roots.append((o, o.location.copy())); o.location += B(i % 12 * 9, 0 if not c.name.startswith(('it_', 'hat_')) else 3, i // 12 * 9)
    orb = [o for o in ms if '__orbit' in o.name]
    for k, o in enumerate(orb): o.location += B(1.8, 1.2 + (k % 5) * .5, -1.8)
    bpy.context.view_layer.update(); bake_ao(ms, .4, 48)
    for k, o in enumerate(orb): o.location -= B(1.8, 1.2 + (k % 5) * .5, -1.8)
    for o, l in roots: o.location = l
    def tris(o): o.data.calc_loop_triangles(); return len(o.data.loop_triangles)
    fold(ms); ts = sorted(((sum(tris(o) for o in c.objects if o.type == 'MESH'), c.name) for c in cols), reverse=True); print('foes', len(cols), 'tris', sum(t[0] for t in ts), ts[:16])
    for o in bpy.data.objects: o.hide_render = False
    bpy.ops.wm.save_as_mainfile(filepath=OUT.replace('.glb', '.blend')); export(cols, OUT)
