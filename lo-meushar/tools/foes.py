"""The things the city sends: monsters modelled the way the cast is (signed-distance shapes, Blender
smoothing, decimation, baked AO), each with a small skeleton of its own.

  python tools/foes.py            everything
  python tools/foes.py imp,golem  only these
Writes src/144-lm-52-foe-data.js. One family: ink bodies, porcelain masks and plates, gold trim, and
the stolen colour glowing inside. x to the creature's left(+), y up, z forward.
"""
import base64, json, math, os, pathlib, sys, time
import numpy as np
from cast_core import V, ell, cone, box, torus, chain, smin, smax, step, union, mir, mesh, bake, join, Region

HERE = pathlib.Path(__file__).parent; OUT = HERE.parent / 'src' / '144-lm-52-foe-data.js'; CACHE = HERE / 'foes.json'
BODY, BELLY, PLATE, PLATE_D, TRIM, GLOW, CLOTH, CLOTH_D, HORN, MOUTH, TOOTH, PAPER, INKL, STEEL, STEEL_D, GLOW2, WOOD, EYEW, DRIP, MANE = range(20)
R = lambda f, pal, lo, hi, h, tris, bones=None, paint=None, hide=None: dict(f=f, pal=pal, lo=lo, hi=hi, h=h, tris=tris, bones=bones, paint=paint, hide=hide)

# ---------- more shapes ----------
def loc(P, c, rx=0, ry=0, rz=0):  # into the space of something standing at c and turned
    q = P - V(*c)
    for ang, i, j in ((rz, 0, 1), (ry, 2, 0), (rx, 1, 2)):
        if ang:
            cs, sn = math.cos(ang), math.sin(ang); a, b = q[:, i].copy(), q[:, j].copy(); q = q.copy(); q[:, i] = cs * a + sn * b; q[:, j] = -sn * a + cs * b
    return q
def poly2(u, v, pts):
    n = len(pts); d = np.full(len(u), 1e9, np.float32); s = np.ones(len(u), np.float32)
    for i in range(n):
        ax, ay = pts[i]; bx, by = pts[i - 1]; ex, ey = bx - ax, by - ay; wx, wy = u - ax, v - ay
        t = np.clip((wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-12), 0, 1); d = np.minimum(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2)
        c1, c2, c3 = v >= ay, v < by, ex * wy > ey * wx; fl = (c1 & c2 & c3) | (~c1 & ~c2 & ~c3); s[fl] *= -1
    return s * np.sqrt(d)
def slab(q, pts, th, bend=0, bendy=0, r=.008):  # a flat outline with thickness, bent like a leaf (q is already local)
    z = q[:, 2] + bend * q[:, 0] ** 2 + bendy * q[:, 1] ** 2; return smax(poly2(q[:, 0], q[:, 1], pts), np.abs(z) - th, r) * .8
def spline(pts, n=5):  # Catmull-Rom through the points, so horns and necks curve instead of kinking
    p = [np.array(a, float) for a in pts]; p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]; out = []
    for i in range(1, len(p) - 2):
        for k in range(n):
            t = k / n; out.append(.5 * (2 * p[i] + (p[i + 1] - p[i - 1]) * t + (2 * p[i - 1] - 5 * p[i] + 4 * p[i + 1] - p[i + 2]) * t * t + (3 * p[i] - p[i - 1] - 3 * p[i + 1] + p[i + 2]) * t ** 3))
    return out + [p[-2]]
def tube(P, pts, rad, n=5):
    s = spline([(*a, r) for a, r in zip(pts, rad)], n); return chain(P, [tuple(a[:3]) for a in s], [max(.002, float(a[3])) for a in s])
def robe(P, prof, folds=9, amp=.05, hem=.12, spikes=6, sway=0, seed=0):
    """a hanging cloth: prof = [(y, rx, rz, cz)...] from the top down; the hem is torn"""
    y = P[:, 1]; ys = np.array([a[0] for a in prof])[::-1]; get = lambda k: np.interp(y, ys, np.array([a[k] for a in prof])[::-1])
    rx, rz, cz = get(1), get(2), get(3); x, z = P[:, 0], P[:, 2] - cz; a = np.arctan2(x, z); lo, hi = ys[0], ys[-1]; k = np.clip((hi - y) / (hi - lo), 0, 1)
    w = 1 + amp * k * (np.sin(a * folds + seed + k * 1.5) + .4 * np.sin(a * (folds * 2 + 1) + 1.7 + seed)); rr = np.hypot(x / np.maximum(rx * w, 1e-3), z / np.maximum(rz * w, 1e-3)); d = (rr - 1) * np.minimum(rx, rz) * .75
    tear = lo + hem * (.5 + .5 * np.sin(a * spikes + seed * 2)) * (.6 + .4 * np.sin(a * 2.3 + seed)); return smax(smax(d, tear - y, .02), y - hi, .03)
def shell(d, t): return np.maximum(d, -(d + t))
def strip(d, band, th=.016): return smax(np.abs(d) - th, band, .006)  # a ribbon lying on the surface d
def drips(P, pts):  # paint running down: (x, y0, y1, z, r)
    d = None
    for x, y0, y1, z, r in pts: e = np.minimum(cone(P, (x, y0, z), (x, y1, z), r * .8, r * .55), ell(P, (x, y1, z), (r, r * 1.35, r))); d = e if d is None else smin(d, e, .02)
    return d
def claws(M, hand, tips, r, up=.35):  # fingers from a hand to the given tips, thick, bent, sharp
    d = None; H = np.array(hand)
    for t in tips: T = np.array(t); m = H * .45 + T * .55 + np.array([0, up * np.linalg.norm(T - H), 0]) * .5; e = tube(M, [tuple(H), tuple(m), tuple(T)], [r, r * .85, r * .12], 4); d = e if d is None else np.minimum(d, e)
    return d

# ---------- skinning: every vertex to its nearest bones ----------
def segdist(v, a, b):
    a, b = V(*a), V(*b); ab = b - a; t = np.clip(((v - a) @ ab) / max(float(ab @ ab), 1e-9), 0, 1); return np.linalg.norm(v - a - t[:, None] * ab, axis=1)
def pack(name, bones, regions):
    names = [b[0] for b in bones]; pos = {b[0]: b[2] for b in bones}; end = {}
    for b in bones:
        kids = [c for c in bones if c[1] == b[0]]; end[b[0]] = b[3] if len(b) > 3 else (kids[0][2] if len(kids) == 1 else b[2])
    regs = []
    for r in regions:
        h = r['h']; q = Region(r['f'], r['pal'], tuple(c - 2 * h for c in r['lo']), tuple(c + 2 * h for c in r['hi']), h, r['tris'], r['hide'], r['paint']); regs.append(q)
    parts = bake(regs, []); I, Wb = [], []
    for (v, *_), r in zip(parts, regions):
        use = r['bones'] or names; use = [use] if isinstance(use, str) else use
        D = np.stack([segdist(v, pos[b], end[b]) for b in use], 1); o = np.argsort(D, 1)[:, :2]; idx = np.array([names.index(b) for b in use], np.uint8)
        if len(use) == 1: I.append(np.column_stack([np.full(len(v), idx[0])] * 2)); Wb.append(np.zeros(len(v))); continue
        d = np.take_along_axis(D, o, 1); soft = .05; w = 1 / (1 + np.exp((d[:, 1] - d[:, 0]) / soft)); I.append(idx[o]); Wb.append(w)
    v, n, a, p, t = join(parts); bi = np.concatenate(I).astype('u1'); wb = np.concatenate(Wb)
    q = np.clip(np.round(v * 6000), -32768, 32767).astype('<i2'); nn = np.clip(np.round(n * 127), -127, 127).astype('i1'); sh = np.clip((.36 + .64 * np.clip(a, 0, 1) ** .85) * 255, 0, 255).astype('u1')
    b = q.tobytes() + nn.tobytes() + p.astype('u1').tobytes() + sh.tobytes() + bi.tobytes() + np.round(wb * 255).astype('u1').tobytes()
    if len(b) % 2: b += b'\0'
    b += t.astype('<u2').tobytes(); print(f'{name:12s} {len(v):5d} v {len(t):5d} t {len(b)//1024:4d} KB', flush=True)
    return dict(v=len(v), t=len(t), b=[[x[0], names.index(x[1]) if x[1] else -1, [round(float(c), 3) for c in x[2]]] for x in bones], d=base64.b64encode(b).decode())
def sided(rows):  # bones for both sides: names ending in * are mirrored
    out = []
    for r in rows:
        if '*' in r[0]:
            for s, g in (('L', 1), ('R', -1)): f = lambda c: (c[0] * g, c[1], c[2]); out.append((r[0].replace('*', s), r[1].replace('*', s) if r[1] else r[1], f(r[2]), *([f(r[3])] if len(r) > 3 else [])))
        else: out.append(r)
    return out
MOD = {}
def creature(f): MOD[f.__name__] = f; return f

# ==================== the street ====================
@creature
def imp():  # the form goblin: hunched, horned, a porcelain half-mask over a grin
    B = sided([('hips', None, (0, .64, -.04), (0, .8, -.02)), ('chest', 'hips', (0, .82, -.03), (0, 1.04, .0)), ('head', 'chest', (0, 1.12, .1), (0, 1.36, .22)), ('jaw', 'head', (0, 1.17, .16), (0, 1.1, .4)),
               ('arm*', 'chest', (.2, 1.03, 0)), ('fore*', 'arm*', (.42, .76, -.03)), ('hand*', 'fore*', (.47, .46, .13), (.48, .28, .24)), ('leg*', 'hips', (.13, .62, -.04)), ('shin*', 'leg*', (.23, .39, .1)), ('foot*', 'shin*', (.2, .13, -.08), (.24, .05, .16)),
               ('tail1', 'hips', (0, .6, -.18)), ('tail2', 'tail1', (0, .5, -.46)), ('tail3', 'tail2', (0, .64, -.72), (0, .9, -.8))])
    ARM = ['chest', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR']
    def body(P):
        M = mir(P); t = union([ell(P, (0, .9, -.02), (.21, .22, .18)), ell(P, (0, .65, -.04), (.17, .15, .15)), ell(P, (0, 1.02, -.09), (.2, .17, .17)), cone(P, (0, 1.05, .02), (0, 1.22, .14), .1, .11)], .08)
        a = tube(M, [(.17, 1.05, -.02), (.42, .76, -.03), (.47, .46, .13)], [.095, .058, .07]); l = tube(M, [(.11, .64, -.04), (.23, .39, .1), (.2, .13, -.08)], [.125, .082, .05]); ft = cone(M, (.2, .085, -.07), (.235, .055, .13), .058, .058)
        tl = tube(P, [(0, .62, -.12), (0, .5, -.46), (0, .64, -.72), (0, .86, -.8)], [.085, .05, .034, .016]); tip = ell(loc(P, (0, .93, -.8), .2), (0, 0, 0), (.06, .1, .018))
        return smin(smin(union([t, a, l], .05), ft, .03), np.minimum(tl, tip), .03)
    def head(P):
        M = mir(P); d = smin(ell(P, (0, 1.31, .19), (.265, .235, .24)), ell(P, (0, 1.19, .27), (.2, .12, .17)), .06); ear = tube(M, [(.2, 1.32, .13), (.42, 1.42, .02), (.66, 1.5, -.1)], [.085, .07, .008]); ear = smax(ear, -ell(M, (.44, 1.43, .075), (.17, .045, .06)), .02)
        d = smin(d, ear, .03); grin = np.abs(P[:, 1] - 1.155 - .9 * (P[:, 0]) ** 2) - .028; return smax(d, -smax(smax(grin, .3 - P[:, 2], .01), np.abs(P[:, 0]) - .15, .01), .008)
    def horns(P): M = mir(P); return tube(M, [(.15, 1.48, .16), (.27, 1.66, .13), (.36, 1.84, 0), (.31, 2.0, -.15)], [.062, .052, .034, .004])
    def nails(P):
        M = mir(P); d = claws(M, (.47, .43, .15), [(.4, .24, .3), (.465, .2, .33), (.53, .23, .29)], .03, .25); d = np.minimum(d, cone(M, (.42, .42, .17), (.36, .33, .27), .024, .004))
        for x in (.19, .235, .28): d = np.minimum(d, cone(M, (x, .05, .15), (x + .005, .015, .24), .026, .004))
        return d
    def mask(P):
        M = mir(P); o = smin(ell(P, (0, 1.31, .2), (.285, .25, .255)), cone(P, (0, 1.3, .42), (0, 1.2, .54), .05, .008), .05); d = smax(o, -ell(P, (0, 1.31, .19), (.268, .236, .238)), .006); d = smax(d, .27 - P[:, 2] + .25 * np.maximum(P[:, 1] - 1.34, 0), .01)
        d = smax(d, 1.215 + .5 * M[:, 0] * (M[:, 0] < .2) - P[:, 1] - .03 * np.abs(np.sin(M[:, 0] * 34)), .008); eye = ell(loc(M, (.118, 1.315, .42), 0, .3, -.42), (0, 0, 0), (.078, .05, .16)); return smax(d, -eye, .008)
    def mpaint(v, pal): x, y = np.abs(v[:, 0]), v[:, 1]; pal[(np.abs(x - .118) < .012) & (y < 1.27)] = GLOW2; pal[(np.abs(v[:, 0]) < .016) & (y > 1.38)] = TRIM; return pal
    eyes = lambda P: ell(mir(P), (.112, 1.31, .355), (.075, .06, .06))
    def teeth(P):
        M = mir(P); d = None
        for x in (.022, .066, .11): z = .405 - 1.1 * x * x; y = 1.128 + .9 * x * x; e = np.minimum(cone(M, (x, y, z - .02), (x, y + .055, z), .017, .003), cone(M, (x + .02, y + .058, z - .02), (x + .02, y + .012, z - .005), .015, .003)); d = e if d is None else np.minimum(d, e)
        return d
    def shawl(P):
        y = P[:, 1]; a = np.arctan2(P[:, 0], P[:, 2]); k = np.clip(1.12 - y, 0, .7); rr = np.hypot(P[:, 0] / (.2 + .3 * k ** .8), (P[:, 2] + .06 + .12 * k) / (.18 + .24 * k ** .8)); d = shell((rr - 1 - .05 * np.sin(a * 9) * k * 2) * .2, .028); d = smax(d, .5 + .1 * np.abs(np.sin(a * 3.5)) + .03 * np.sin(a * 11) - y, .008); d = smax(d, y - 1.14, .02); return smax(d, -smax(np.abs(P[:, 0]) - .07 - .35 * np.maximum(1.1 - y, 0) - .12 * np.maximum(1.0 - y, 0), .02 - P[:, 2], .01), .01)
    def spaint(v, pal): q = np.sin(v[:, 1] * 105) > .72; a = np.arctan2(v[:, 0], v[:, 2]); pal[q & (np.sin(a * 6 + 1) > -.55) & (v[:, 1] < 1.08) & (v[:, 1] > .8)] = INKL; return pal
    ring = lambda P: np.minimum(torus(P, (0, 1.1, .03), .155, .026, 1, .9, -.5), torus(P, (0, .74, -.03), .19, .02, 1, .86))
    gem = lambda P: ell(P, (0, .99, .2), (.05, .062, .04))
    return B, [R(body, BODY, (-.62, 0, -.95), (.62, 1.36, .32), .0145, 2300, None, lambda v, pal: np.where(ell(v, (0, .84, .14), (.13, .24, .12)) < 0, BELLY, pal).astype(np.uint8)), R(head, BODY, (-.72, 1.02, -.16), (.72, 1.62, .5), .0125, 1500, ['head']), R(horns, HORN, (-.45, 1.4, -.24), (.45, 2.05, .26), .011, 420, ['head']), R(nails, HORN, (-.6, 0, 0), (.6, .5, .4), .009, 620, ['handL', 'handR', 'footL', 'footR']),
               R(mask, PLATE, (-.33, 1.1, .12), (.33, 1.62, .58), .0085, 1500, ['head'], mpaint), R(eyes, GLOW, (-.22, 1.22, .26), (.22, 1.4, .44), .01, 160, ['head']), R(teeth, TOOTH, (-.17, 1.1, .33), (.17, 1.22, .44), .0045, 420, ['head']), R(shawl, PAPER, (-.5, .46, -.56), (.5, 1.2, .34), .0115, 2200, ['chest'], spaint), R(ring, TRIM, (-.24, .66, -.26), (.24, 1.26, .24), .0095, 520, ['chest', 'hips']), R(gem, GLOW, (-.08, .9, .13), (.08, 1.08, .27), .008, 90, ['chest'])]

@creature
def wraith():  # a hood with a porcelain face in it, sleeves with claws, and nothing standing under the robe
    B = sided([('root', None, (0, 1.35, 0), (0, 1.62, 0)), ('head', 'root', (0, 1.72, .02), (0, 1.95, .06)), ('arm*', 'root', (.24, 1.52, .02)), ('fore*', 'arm*', (.52, 1.24, .08)), ('hand*', 'fore*', (.6, 1.04, .34), (.62, .92, .56)),
               ('robe1', 'root', (0, 1.2, -.02)), ('robe2', 'robe1', (0, .82, -.08)), ('robe3', 'robe2', (0, .46, -.2), (0, .12, -.4))])
    prof = [(1.62, .2, .16, 0), (1.5, .29, .2, 0), (1.25, .235, .19, 0), (.95, .31, .27, -.04), (.6, .4, .37, -.14), (.1, .5, .46, -.32)]
    def cloth(P): d = robe(P, prof, 7, .1, .42, 5, seed=.6); c = robe(P, [(1.5, .2, .1, 0), (.95, .24, .2, -.04), (.6, .34, .31, -.14), (.0, .46, .42, -.33)], 7, .1, .0, 5, seed=.6); return smax(d, -smax(c, P[:, 1] - .85, .02), .015)
    def panel(P): w = .06 + .06 * (1.5 - P[:, 1]); return strip(robe(P, prof, 7, .1, .42, 5, seed=.6), np.maximum(np.maximum(np.abs(P[:, 0]) - w, P[:, 1] - 1.5), .02 - P[:, 2]), .008)
    def edges(P): w = .07 + .06 * (1.5 - P[:, 1]); return strip(robe(P, prof, 7, .1, .42, 5, seed=.6), np.maximum(np.maximum(np.abs(np.abs(P[:, 0]) - w) - .016, P[:, 1] - 1.5), .02 - P[:, 2]), .014)
    def hood(P):
        o = union([ell(P, (0, 1.84, .0), (.245, .28, .25)), tube(P, [(0, 1.98, -.06), (0, 2.12, -.24), (0, 2.08, -.48)], [.17, .1, .015]), ell(P, (0, 1.6, -.0), (.27, .1, .2))], .07); i = np.minimum(ell(P, (0, 1.83, .1), (.185, .225, .25)), smax(ell(P, (0, 1.8, .2), (.17, .25, .25)), .05 - P[:, 2], .02)); return smax(o, -i, .012)
    hpaint = lambda v, pal: np.where((np.abs(ell(v, (0, 1.82, .17), (.2, .255, .22))) < .017) & (v[:, 2] > .1), TRIM, pal).astype(np.uint8)
    dark = lambda P: ell(P, (0, 1.82, .02), (.18, .22, .14))
    def mask(P):
        M = mir(P); d = smin(ell(P, (0, 1.87, .08), (.165, .165, .125)), ell(P, (0, 1.71, .1), (.105, .16, .1)), .05); d = smin(d, cone(P, (0, 1.88, .19), (0, 1.8, .225), .014, .02), .03)
        d = smax(d, -ell(loc(M, (.078, 1.865, .19), 0, 0, -.62), (0, 0, 0), (.066, .036, .1)), .006); d = smax(d, -smax(np.abs(P[:, 1] - 1.675 - 5.2 * P[:, 0] ** 2) - .02 * (1 - (P[:, 0] / .11) ** 2), np.maximum(np.abs(P[:, 0]) - .105, .08 - P[:, 2]), .004), .004); return smax(d, .055 - P[:, 2], .008)
    def mpaint(v, pal): x, y = v[:, 0], v[:, 1]; pal[(np.abs(x - .08) < .012) & (y < 1.83) & (y > 1.72)] = GLOW2; pal[(np.abs(x) < .014) & (y > 1.92)] = TRIM; return pal
    eyes = lambda P: ell(mir(P), (.078, 1.862, .125), (.066, .05, .045))
    def sleeves(P):
        M = mir(P); o = tube(M, [(.16, 1.52, 0), (.36, 1.42, .02), (.53, 1.23, .1), (.61, 1.06, .32)], [.11, .1, .115, .15]); dr = tube(M, [(.52, 1.2, .1), (.62, .9, .24), (.66, .66, .2)], [.09, .07, .01]); o = smin(o, dr, .05); i = tube(M, [(.55, 1.2, .15), (.62, 1.04, .37)], [.06, .13]); return smax(o, -i, .012)
    slp = lambda v, pal: np.where((segdist(np.column_stack([np.abs(v[:, 0]), v[:, 1], v[:, 2]]), (.6, 1.08, .3), (.612, 1.055, .33)) > .125) & (v[:, 1] > .95) & (v[:, 2] > .28), TRIM, pal).astype(np.uint8)
    def hands(P): M = mir(P); return smin(smin(cone(M, (.56, 1.18, .18), (.6, 1.04, .36), .04, .042), ell(M, (.605, 1.02, .4), (.055, .035, .06)), .03), claws(M, (.605, 1.02, .42), [(.5, .86, .56), (.575, .8, .64), (.65, .81, .63), (.72, .88, .54)], .025, .3), .015)
    ring = lambda P: np.minimum(torus(P, (0, 1.565, .0), .2, .022, 1, .82, -.12), np.minimum(ell(P, (0, 1.47, .2), (.055, .07, .035)), torus(P, (0, 1.24, 0), .235, .018, 1, .82)))
    gem = lambda P: ell(P, (0, 1.47, .222), (.036, .048, .03))
    return B, [R(cloth, CLOTH, (-.66, .0, -.95), (.66, 1.68, .42), .015, 2800, ['root', 'robe1', 'robe2', 'robe3']), R(panel, CLOTH_D, (-.2, .1, 0), (.2, 1.52, .4), .0125, 420, ['root', 'robe1', 'robe2', 'robe3']), R(edges, TRIM, (-.24, .1, 0), (.24, 1.52, .4), .0095, 620, ['root', 'robe1', 'robe2', 'robe3']), R(hood, CLOTH, (-.34, 1.46, -.56), (.34, 2.24, .34), .012, 1500, ['head'], hpaint), R(dark, MOUTH, (-.2, 1.58, -.14), (.2, 2.06, .18), .02, 160, ['head']), R(mask, PLATE, (-.17, 1.54, .03), (.17, 2.03, .27), .0065, 1500, ['head'], mpaint), R(eyes, GLOW, (-.16, 1.79, .06), (.16, 1.94, .19), .008, 160, ['head']),
               R(sleeves, CLOTH, (-.82, .62, -.14), (.82, 1.66, .52), .013, 1500, ['root', 'armL', 'foreL', 'armR', 'foreR'], slp), R(hands, BODY, (-.76, .76, .12), (.76, 1.22, .7), .009, 1100, ['handL', 'handR']), R(ring, TRIM, (-.27, 1.18, -.24), (.27, 1.62, .28), .0095, 640, ['root']), R(gem, GLOW, (-.05, 1.4, .17), (.05, 1.54, .27), .008, 80, ['root'])]

@creature
def golem():  # a door that learned to walk: plaster over a dark core, fists like doorsteps
    B = sided([('hips', None, (0, .82, 0), (0, 1.05, 0)), ('chest', 'hips', (0, 1.15, 0), (0, 1.95, 0)), ('head', 'chest', (0, 2.05, .12), (0, 2.4, .2)), ('arm*', 'chest', (.62, 1.98, 0)), ('fore*', 'arm*', (.98, 1.42, .02)), ('hand*', 'fore*', (1.02, .86, .18), (1.02, .5, .24)), ('leg*', 'hips', (.3, .78, 0)), ('shin*', 'leg*', (.34, .44, .05)), ('foot*', 'shin*', (.35, .16, .0), (.36, .1, .2))])
    n = lambda P: .012 * np.sin(P[:, 0] * 19 + 1) * np.sin(P[:, 1] * 17) * np.sin(P[:, 2] * 21 + 2)
    def core(P): M = mir(P); return union([ell(P, (0, 1.6, 0), (.5, .5, .33)), ell(P, (0, .98, 0), (.32, .26, .25)), tube(M, [(.5, 1.95, 0), (.98, 1.42, .02), (1.02, .9, .17)], [.19, .15, .15]), tube(M, [(.26, .85, 0), (.34, .44, .05), (.35, .14, 0)], [.2, .15, .14]), cone(P, (0, 1.9, .05), (0, 2.12, .14), .2, .16)], .07)
    def plate(P):
        M = mir(P); q = loc(P, (0, 1.64, .02), -.06); k = 1 + .22 * np.clip((q[:, 1] + .5), 0, 1); d = box(np.column_stack([q[:, 0] / k, q[:, 1], q[:, 2]]), (0, 0, 0), (.47, .47, .33), .14); d = smax(d, -box(P, (0, 1.6, .42), (.27, .4, .14), .05), .02)
        sh = ell(M, (.68, 2.06, 0), (.33, .29, .31)); sh = smax(sh, 1.9 - .15 * np.abs(np.sin(M[:, 0] * 9)) - M[:, 1], .02); d = np.minimum(d, sh)
        fa = tube(M, [(.98, 1.36, .02), (1.02, .92, .15)], [.19, .27]); fa = smax(fa, -tube(M, [(.98, 1.5, 0), (.98, 1.34, .02)], [.2, .1]), .02); d = np.minimum(d, fa); d = np.minimum(d, box(P, (0, 1.03, 0), (.36, .1, .27), .05)); kn = ell(M, (.345, .42, .13), (.16, .19, .12)); ft = box(M, (.36, .1, .07), (.19, .1, .26), .07); d = np.minimum(np.minimum(d, kn), ft); s = np.abs(np.sin(P[:, 0] * 6 + 1.3 * np.sin(P[:, 1] * 5)) + np.sin(P[:, 1] * 5.1 + 1.7 * np.sin(P[:, 2] * 4 + P[:, 0] * 3))); return d + n(P) + .03 * np.clip(1 - s / .1, 0, 1)
    def cracks(v, pal): pal[(np.abs(v[:, 1] - 1.93) < .022) & (np.abs(v[:, 0]) > .5)] = TRIM; return pal
    door = lambda P: box(P, (0, 1.6, .3), (.262, .39, .045), .03) + .006 * (np.abs(np.sin(P[:, 0] * 24)) < .22)
    knob = lambda P: np.minimum(np.minimum(ell(P, (.17, 1.56, .375), (.04, .04, .04)), shell(box(P, (0, 1.6, .34), (.3, .43, .035), .05), 9) * 0 + smax(box(P, (0, 1.6, .33), (.31, .44, .04), .05), -box(P, (0, 1.6, .33), (.255, .385, .2), .04), .01)), torus(P, (0, 1.03, 0), .4, .03, 1, .74))
    hole = lambda P: np.minimum(ell(mir(P), (.1, 1.76, .335), (.055, .035, .025)), smax(ell(P, (0, 1.42, .33), (.16, .05, .03)), 1.42 - P[:, 1] - .02, .01))
    def head(P):
        M = mir(P); d = box(loc(P, (0, 2.26, .17), .08), (0, 0, 0), (.2, .19, .2), .08); d = smin(d, box(P, (0, 2.12, .24), (.17, .08, .16), .05), .04); d = np.minimum(d, box(loc(P, (0, 2.37, .26), .5), (0, 0, 0), (.225, .035, .12), .02)); return smax(d, -box(loc(M, (.095, 2.285, .37), 0, 0, -.25), (0, 0, 0), (.062, .024, .08), .01), .008)
    eyes = lambda P: box(mir(P), (.095, 2.28, .325), (.07, .035, .03), .01)
    horns = lambda P: tube(mir(P), [(.17, 2.36, .14), (.36, 2.44, .12), (.46, 2.62, .16), (.42, 2.8, .26)], [.075, .066, .045, .006])
    def fists(P):
        M = mir(P); d = box(M, (1.02, .66, .22), (.18, .17, .2), .08)
        for k in range(4): z = .07 + k * .1; d = smin(d, box(M, (1.0, .52, z), (.15, .1, .05), .035), .015)
        return smin(d, cone(M, (.88, .72, .36), (.86, .56, .44), .065, .055), .02) + n(P)
    return B, [R(core, BODY, (-1.3, 0, -.45), (1.3, 2.32, .45), .024, 1700), R(plate, PLATE, (-1.4, 0, -.46), (1.4, 2.42, .52), .017, 5200, ['hips', 'chest', 'armL', 'armR', 'foreL', 'foreR', 'legL', 'legR', 'footL', 'footR'], cracks), R(door, WOOD, (-.3, 1.18, .22), (.3, 2.02, .38), .012, 500, ['chest']), R(knob, TRIM, (-.46, .96, -.34), (.46, 2.08, .44), .0125, 900, ['chest', 'hips']), R(hole, GLOW, (-.2, 1.34, .28), (.2, 1.83, .4), .009, 200, ['chest']),
               R(head, PLATE, (-.28, 2.0, -.08), (.28, 2.5, .46), .011, 1000, ['head']), R(eyes, GLOW, (-.2, 2.2, .26), (.2, 2.34, .38), .01, 120, ['head']), R(horns, HORN, (-.55, 2.26, .02), (.55, 2.84, .34), .013, 420, ['head']), R(fists, PLATE, (-1.28, .36, -.06), (1.28, .92, .56), .016, 1200, ['handL', 'handR'])]

@creature
def eye():  # it looks. An eyeball in an armoured lid, crowned with thorns, trailing nerves
    B = sided([('body', None, (0, 1.45, 0), (0, 1.5, 0)), ('ball', 'body', (0, 1.45, .02), (0, 1.45, .3)), ('lid', 'body', (0, 1.45, 0), (0, 1.8, .2)), ('low', 'body', (0, 1.45, 0), (0, 1.1, .2)), ('wing*', 'body', (.42, 1.62, -.12)), ('tip*', 'wing*', (.82, 1.86, -.24), (1.2, 1.9, -.34)), ('t1', 'body', (0, 1.02, -.08)), ('t2', 't1', (0, .72, -.14)), ('t3', 't2', (0, .42, -.08), (0, .14, -.0))])
    c = (0, 1.45, 0)
    back = lambda P: smax(smin(ell(P, c, (.44, .43, .42)), tube(P, [(0, 1.14, -.1), (0, .98, -.1)], [.2, .1]), .08), P[:, 2] - .06, .03)
    ball = lambda P: ell(P, (0, 1.45, .02), (.4, .4, .4))
    def bpaint(v, pal):
        q = v - V(0, 1.45, .02); r = np.hypot(q[:, 0], q[:, 1]); f = q[:, 2] > 0; a = np.arctan2(q[:, 1], q[:, 0]); pal[f & (r > .27) & (np.abs(np.sin(a * 4 + 2 * np.sin(r * 22))) < .1)] = CLOTH; return pal
    disc = lambda r, z, w=1: (lambda P: smax(ell(P, (0, 1.45, .02), (.4 + z,) * 3), np.hypot((P[:, 0]) / w, P[:, 1] - 1.45) - r, .006))
    ray = lambda P: smax(ell(P, (0, 1.45, .02), (.419,) * 3), np.hypot(P[:, 0], P[:, 1] - 1.45) - .135 - .03 * np.cos(np.arctan2(P[:, 1] - 1.45, P[:, 0]) * 10), .004)
    slit = lambda P: smax(ell(P, (0, 1.45, .02), (.428,) * 3), (np.abs(P[:, 0]) / .055 + np.abs(P[:, 1] - 1.45) / .17 - 1) * .05, .004)
    shine = lambda P: np.minimum(ell(P, (-.1, 1.56, .39), (.05, .04, .03)), ell(P, (.09, 1.36, .4), (.025, .022, .02)))
    def lid(P):
        o = smax(ell(P, c, (.475, .465, .47)), -ell(P, c, (.425, .42, .425)), .01); cut = P[:, 1] - 1.45 - .16 + .55 * P[:, 0] ** 2 * 1.2 - .0; d = smax(o, -(cut), .015); d = smax(d, -.2 - P[:, 2], .02); return d
    def low(P): o = smax(ell(P, c, (.47, .46, .465)), -ell(P, c, (.425, .42, .425)), .01); return smax(smax(o, P[:, 1] - 1.45 + .24 - .7 * P[:, 0] ** 2, .015), -.2 - P[:, 2], .02)
    edge = lambda v, pal: np.where((np.abs(np.where(v[:, 1] > 1.45, v[:, 1] - 1.61 + .66 * v[:, 0] ** 2, v[:, 1] - 1.21 - .7 * v[:, 0] ** 2)) < .03) & (v[:, 2] > 0), TRIM, pal).astype(np.uint8)
    def thorns(P):
        M = mir(P); d = tube(P, [(0, 1.86, .12), (0, 2.06, .1), (0, 2.24, .0)], [.065, .05, .005])
        for x, y, z, X, Y, Z, r in ((.17, 1.84, .1, .27, 2.1, -.02, .055), (.31, 1.74, .06, .5, 1.94, -.06, .048)): d = np.minimum(d, tube(M, [(x, y, z), ((x + X) / 2 + .02, (y + Y) / 2, z), (X, Y, Z)], [r, r * .75, .004]))
        for x in (.09, .2, .3): zz = math.sqrt(max(0, .2 - x * x - .02)); d = np.minimum(d, cone(M, (x, 1.215 + .7 * x * x, zz + .02), (x * 1.15, 1.1 + .7 * x * x, zz + .09), .022, .003))
        return d
    W = [(0, 0), (.16, .2), (.46, .42), (.84, .4), (.62, .27), (.7, .06), (.48, .12), (.45, -.12), (.28, .0), (.16, -.14)]
    wings = lambda P: slab(loc(mir(P), (.38, 1.55, -.13), 0, -.32), W, .014, .12)
    bones_ = lambda P: np.minimum(tube(mir(P), [(.36, 1.56, -.1), (.56, 1.76, -.18), (.86, 1.97, -.26), (1.18, 1.95, -.36)], [.045, .036, .026, .006]), np.minimum(tube(mir(P), [(.84, 1.96, -.25), (.98, 1.76, -.3), (1.04, 1.6, -.32)], [.02, .015, .004]), tube(mir(P), [(.62, 1.81, -.2), (.76, 1.6, -.25), (.8, 1.42, -.26)], [.02, .015, .004])))
    def nerves(P):
        d = None
        for i, (x, z, L, s) in enumerate(((0, .02, .2, 0), (.17, -.04, .42, 1.3), (-.17, -.04, .36, 2.6), (.09, -.18, .56, 4), (-.1, -.17, .5, 5.2))):
            e = tube(P, [(x, 1.1, z - .02), (x * 1.5 + .05 * math.sin(s), .82, z - .06), (x * 1.4 - .06 * math.sin(s), .55 * .6 + L * .5, z), (x * 1.9 + .05 * math.cos(s), L, z + .08)], [.06, .042, .03, .004]); d = e if d is None else np.minimum(d, e)
        return d
    return B, [R(back, BODY, (-.5, .86, -.48), (.5, 1.94, .12), .016, 900, ['body']), R(ball, EYEW, (-.44, 1.02, -.42), (.44, 1.88, .46), .0125, 1900, ['ball'], bpaint), R(disc(.232, .006), BODY, (-.26, 1.2, .3), (.26, 1.7, .46), .009, 420, ['ball']), R(disc(.21, .012), GLOW, (-.24, 1.22, .3), (.24, 1.68, .46), .009, 420, ['ball']), R(ray, GLOW2, (-.2, 1.26, .32), (.2, 1.64, .46), .0075, 600, ['ball']), R(slit, BODY, (-.08, 1.26, .34), (.08, 1.64, .47), .0065, 260, ['ball']), R(shine, TOOTH, (-.17, 1.32, .34), (.13, 1.62, .44), .008, 120, ['ball']), R(lid, PLATE, (-.5, 1.4, -.3), (.5, 1.95, .5), .0105, 1500, ['lid'], edge), R(low, PLATE, (-.5, .95, -.3), (.5, 1.4, .5), .0105, 1100, ['low'], edge), R(thorns, HORN, (-.56, 1.04, -.12), (.56, 2.28, .5), .0095, 900, ['lid', 'low']),
               R(wings, CLOTH, (-1.3, 1.3, -.6), (1.3, 2.06, .06), .0125, 900, ['wingL', 'tipL', 'wingR', 'tipR']), R(bones_, BODY, (-1.24, 1.36, -.42), (1.24, 2.04, 0), .0115, 700, ['wingL', 'tipL', 'wingR', 'tipR']), R(nerves, BODY, (-.46, .12, -.32), (.46, 1.18, .2), .011, 1100, ['t1', 't2', 't3'])]

@creature
def mimic():  # an office box with something living in it
    B = sided([('base', None, (0, .5, 0), (0, .3, 0)), ('lid', 'base', (0, .78, -.36), (0, 1.0, .3)), ('tong1', 'base', (0, .72, .05)), ('tong2', 'tong1', (0, .82, .42)), ('tong3', 'tong2', (0, .6, .72), (0, .4, .84)), ('legF*', 'base', (.42, .32, .28), (.55, .03, .42)), ('legB*', 'base', (.42, .32, -.28), (.55, .03, -.42)), ('horn*', 'lid', (.3, 1.2, -.1), (.55, 1.5, -.1))])
    base = lambda P: smax(box(P, (0, .52, 0), (.56, .27, .4), .07), -box(P, (0, .76, .03), (.47, .24, .32), .08), .02)
    LQ = lambda P: loc(P, (0, .8, -.38), -.62)
    def lid(P): q = LQ(P); o = smin(box(q, (0, .13, .39), (.57, .12, .42), .07), smax(np.hypot(q[:, 1] - .12, (q[:, 2] - .39) * .52) - .22, np.abs(q[:, 0]) - .55, .05), .05); return smax(o, -box(q, (0, .02, .41), (.46, .16, .32), .08), .02)
    def bp(v, pal): pal[(np.abs(np.abs(v[:, 0]) - .4) < .045)] = TRIM; pal[(np.abs(v[:, 1] - .73) < .035) & (np.abs(v[:, 0]) > .46)] = TRIM; return pal
    def lp(v, pal): q = LQ(v); pal[np.abs(np.abs(v[:, 0]) - .4) < .045] = TRIM; pal[(np.abs(q[:, 1] - .05) < .03) & (q[:, 2] > .2)] = TRIM; return pal
    def teeth(P):
        d = None; q = LQ(P); M = mir(P); Q = mir(q); add = lambda e: e if d is None else np.minimum(d, e)
        for i, x in enumerate((.05, .15, .26, .38)): L = (.15, .11, .17, .13)[i]; d = add(cone(M, (x, .74, .37), (x + .005, .74 + L, .41), .042, .003)); d = add(cone(Q, (x + .04, .04, .77), (x + .035, .04 - L * 1.05, .78), .042, .003))
        for z in (.18, .0, -.16): d = add(cone(M, (.51, .74, z), (.52, .86, z), .036, .003))
        return d
    guts = lambda P: ell(P, (0, .74, .0), (.46, .1, .32)) + .012 * np.sin(P[:, 0] * 26) * np.sin(P[:, 2] * 24)
    eyes = lambda P: np.minimum(ell(P, (.17, .98, -.12), (.1, .1, .09)), np.minimum(ell(P, (-.13, 1.03, -.13), (.13, .13, .11)), ell(P, (.02, .87, -.03), (.055, .055, .05))))
    iris = lambda P: np.minimum(smax(ell(P, (.17, .98, -.12), (.106, .106, .097)), np.hypot(P[:, 0] - .175, P[:, 1] - .965) - .062, .004), np.minimum(smax(ell(P, (-.13, 1.03, -.13), (.137, .137, .117)), np.hypot(P[:, 0] + .125, P[:, 1] - 1.01) - .08, .004), ell(P, (.025, .865, .012), (.035, .035, .022))))
    pupil = lambda P: np.minimum(smax(ell(P, (.17, .98, -.12), (.112, .112, .104)), np.hypot((P[:, 0] - .175) * 2, P[:, 1] - .965) - .042, .004), smax(ell(P, (-.13, 1.03, -.13), (.143, .143, .124)), np.hypot((P[:, 0] + .125) * 2, P[:, 1] - 1.01) - .055, .004))
    def tongue(P): d = tube(P, [(0, .72, -.05), (0, .84, .3), (0, .7, .62), (.04, .44, .78), (.02, .36, .94)], [.13, .13, .12, .1, .02]); return smax(d, -ell(P, (0, .9, .42), (.02, .1, .4)), .03)
    def legs(P):
        M = mir(P); d = None
        for z in (1, -1): e = tube(M, [(.4, .34, .26 * z), (.62, .3, .36 * z), (.56, .06, .42 * z)], [.085, .06, .05]); e = np.minimum(e, claws(M, (.56, .06, .42 * z), [(.5, .015, .42 * z + .13), (.58, .015, .42 * z + .15), (.66, .015, .42 * z + .1)], .03, .1)); d = e if d is None else np.minimum(d, e)
        return d
    corner = lambda P: np.minimum(ell(P, (0, .5, .41), (.09, .1, .04)), box(P, (0, .3, 0), (.58, .035, .42), .03))
    return B, [R(base, BODY, (-.64, .2, -.46), (.64, .84, .46), .0135, 1500, ['base'], bp), R(lid, BODY, (-.64, .7, -.62), (.64, 1.6, .5), .0135, 1700, ['lid'], lp), R(teeth, TOOTH, (-.58, .68, -.24), (.58, 1.36, .5), .0095, 1000, ['base', 'lid']), R(guts, MOUTH, (-.5, .6, -.36), (.5, .88, .36), .02, 300, ['base']), R(eyes, EYEW, (-.3, .78, -.26), (.3, 1.2, .04), .009, 600, ['base']), R(iris, GLOW, (-.24, .8, -.14), (.26, 1.12, .06), .0075, 360, ['base']), R(pupil, BODY, (-.2, .9, -.12), (.22, 1.1, .02), .006, 200, ['base']), R(tongue, GLOW, (-.2, .3, -.2), (.2, 1.0, 1.0), .012, 700, ['tong1', 'tong2', 'tong3']), R(legs, BODY, (-.76, 0, -.6), (.76, .46, .6), .0125, 900, ['base', 'legFL', 'legFR', 'legBL', 'legBR']), R(corner, TRIM, (-.62, .24, -.46), (.62, .62, .48), .0135, 460, ['base'])]

@creature
def serpent():  # clause fourteen: a paper dragon, coiled, its small print running down its back
    pts = [(.0, .16, -.62), (-.52, .16, -.3), (-.42, .2, .3), (.2, .24, .42), (.5, .4, .0), (.18, .74, -.24), (-.06, 1.18, -.16), (.0, 1.62, .02), (0, 1.86, .2)]; rad = [.03, .12, .18, .22, .235, .225, .2, .17, .15]
    B = [('c0', None, pts[4], pts[3]), ('c1', 'c0', pts[3], pts[1]), ('n0', 'c0', pts[5]), ('n1', 'n0', pts[6]), ('n2', 'n1', pts[7]), ('head', 'n2', (0, 1.88, .22), (0, 1.94, .62)), ('jaw', 'head', (0, 1.82, .3), (0, 1.74, .66)), ('t0', 'c1', pts[1], pts[0])]
    S = np.array([[*map(float, a)] for a in spline([(*a, r) for a, r in zip(pts, rad)], 7)])
    body = lambda P: chain(P, [tuple(a[:3]) for a in S], [float(a[3]) for a in S])
    def bp(v, pal):
        D = np.stack([np.linalg.norm(v - a[:3], axis=1) for a in S.astype(np.float32)], 1); i = D.argmin(1); T = np.gradient(S[:, :3], axis=0); t = T[i] / np.linalg.norm(T[i], axis=1)[:, None]; q = v - S[i, :3]; up = V(0, .25, -1.) if False else V(0, 1, 0)
        front = q[:, 2] * .9 + np.where(v[:, 1] < .7, -q[:, 1] * .0, 0); s = (i + (q * t).sum(1) / .1); pal[:] = PAPER; pal[(front > .25 * S[i, 3]) & (v[:, 1] > .62)] = BELLY; return pal
    def print_(P):  # raised lines of text around the body
        d = None
        for k in range(8, len(S) - 3, 2):
            a = S[k]; t = S[k + 1][:3] - S[k - 1][:3]; t /= np.linalg.norm(t); q = P - a[:3].astype(np.float32); h = q @ t.astype(np.float32); r = q - h[:, None] * t.astype(np.float32); e = smax(np.linalg.norm(r, axis=1) - a[3] - .0055, np.abs(h) - .012, .004); w = np.arctan2(r[:, 0], r[:, 2]); e = smax(e, .05 * (.25 - np.abs(np.sin(w * 3 + k * 1.7))), .004); d = e if d is None else np.minimum(d, e)
        return d
    def fins(P):
        d = None
        for k in range(10, len(S) - 5, 3):
            a = S[k]; t = S[k + 1][:3] - S[k - 1][:3]; t /= np.linalg.norm(t); up = np.array([0, 0, -1.]) if a[1] > .7 else np.array([0, 1., 0]); up = up - t * (up @ t); up /= np.linalg.norm(up); b = a[:3] + up * a[3] * .8; e = b + up * (.17 + .05 * math.sin(k)) - t * .1; g = cone(P, tuple(b), tuple(e), .05, .006); d = g if d is None else np.minimum(d, g)
        return d
    def head(P):
        M = mir(P); d = union([ell(P, (0, 1.93, .24), (.2, .17, .22)), ell(P, (0, 1.89, .5), (.12, .085, .22)), ell(M, (.09, 1.99, .36), (.07, .06, .1)), ell(M, (.055, 1.94, .67), (.045, .04, .05))], .06); return smax(d, 1.845 - P[:, 1] - .12 * np.maximum(P[:, 2] - .35, 0), .02)
    jaw = lambda P: smax(smin(ell(P, (0, 1.8, .42), (.1, .05, .25)), ell(P, (0, 1.83, .22), (.14, .08, .12)), .05), P[:, 1] - 1.835, .015)
    def horns(P):
        M = mir(P); d = tube(M, [(.11, 2.04, .18), (.2, 2.22, .04), (.24, 2.4, -.2), (.34, 2.5, -.36)], [.05, .042, .028, .003]); d = np.minimum(d, tube(M, [(.215, 2.26, .0), (.34, 2.3, -.06), (.42, 2.4, -.1)], [.026, .02, .003]))
        for z, L in ((.4, .05), (.5, .06), (.62, .075)): d = np.minimum(d, cone(M, (.085 - .05 * (z - .4), 1.85, z), (.085 - .05 * (z - .4), 1.85 - L, z + .01), .016, .002))
        return d
    def mane(P):
        M = mir(P); d = None
        for x, y, z, X, Y, Z in ((.14, 1.98, .1, .42, 2.08, -.18), (.17, 1.9, .12, .5, 1.86, -.12), (.15, 1.82, .1, .42, 1.62, -.08), (.05, 2.06, .1, .12, 2.24, -.3), (.08, 1.78, .02, .2, 1.42, -.26)): e = tube(M, [(x, y, z), ((x + X) / 2 + .03, (y + Y) / 2 + .03, (z + Z) / 2), (X, Y, Z)], [.06, .05, .004], 3); d = e if d is None else np.minimum(d, e)
        wh = tube(M, [(.08, 1.92, .66), (.24, 1.84, .74), (.34, 1.92, .6), (.5, 1.84, .5)], [.016, .013, .01, .003]); return np.minimum(d, wh)
    eyes = lambda P: ell(mir(P), (.128, 1.985, .4), (.03, .032, .055))
    seal = lambda P: np.minimum(ell(P, (.0, 1.3, .1), (.13, .13, .05)), np.minimum(cone(P, (-.05, 1.24, .1), (-.09, 1.02, .12), .035, .03), cone(P, (.05, 1.24, .1), (.08, 1.05, .12), .035, .03)))
    return B, [R(body, PAPER, (-.86, 0, -.9), (.86, 2.04, .74), .0155, 3400, ['c0', 'c1', 't0', 'n0', 'n1', 'n2'], bp), R(print_, INKL, (-.86, 0, -.9), (.86, 1.86, .74), .0125, 2600, ['c0', 'c1', 't0', 'n0', 'n1', 'n2']), R(fins, MANE, (-.8, .1, -.9), (.8, 2.0, .7), .014, 900, ['c0', 'c1', 't0', 'n0', 'n1', 'n2']), R(head, PLATE, (-.26, 1.72, 0), (.26, 2.14, .76), .0105, 1300, ['head']), R(jaw, PLATE, (-.2, 1.7, .08), (.2, 1.88, .7), .0105, 460, ['jaw']), R(horns, TRIM, (-.46, 1.74, -.42), (.46, 2.54, .68), .0095, 900, ['head']), R(mane, MANE, (-.56, 1.36, -.36), (.56, 2.3, .8), .0115, 1200, ['head']), R(eyes, GLOW, (-.18, 1.94, .32), (.18, 2.04, .48), .008, 120, ['head']), R(seal, GLOW2, (-.16, 1.0, .02), (.16, 1.46, .18), .011, 360, ['n1'])]

@creature
def blob():  # a feeling with no owner: a drop of stolen paint wearing a broken crown
    B = sided([('root', None, (0, .1, 0), (0, .3, 0)), ('mid', 'root', (0, .42, 0), (0, .62, 0)), ('top', 'mid', (0, .78, 0), (0, 1.08, 0)), ('arm*', 'mid', (.4, .56, .06), (.68, .4, .2)), ('curl', 'top', (0, 1.14, -.02), (.12, 1.42, -.12))])
    def body(P):
        d = union([ell(P, (0, .3, 0), (.56, .3, .5)), ell(P, (0, .62, 0), (.44, .4, .4)), ell(P, (0, .92, 0), (.29, .26, .27)), tube(P, [(0, 1.05, 0), (.02, 1.26, -.04), (.12, 1.42, -.12), (.24, 1.4, -.16)], [.17, .085, .05, .012]), tube(mir(P), [(.36, .6, .04), (.58, .5, .12), (.7, .34, .22)], [.12, .1, .085])], .1); a = np.arctan2(P[:, 0], P[:, 2]); foot = (.05 + .04 * np.sin(a * 6)); return smax(smin(d, smax(np.hypot(P[:, 0], P[:, 2] * 1.1) - .6 - .07 * np.sin(a * 5 + 1), P[:, 1] - foot, .05), .1), -P[:, 1], .01)
    def bp(v, pal): y = v[:, 1] + .04 * np.sin(np.arctan2(v[:, 0], v[:, 2]) * 5); pal[y > .98] = MANE; pal[(y < .24)] = CLOTH; return pal
    eyes = lambda P: ell(loc(mir(P), (.15, .76, .33), 0, .25, -.12), (0, 0, 0), (.082, .115, .06))
    EQ = lambda P: loc(mir(P), (.15, .76, .33), 0, .25, -.12)
    iris = lambda P: smax(ell(EQ(P), (0, 0, 0), (.088, .121, .067)), np.hypot(EQ(P)[:, 0] + .012, (EQ(P)[:, 1] + .012) * .8) - .058, .004)
    pupil = lambda P: smax(ell(EQ(P), (0, 0, 0), (.093, .126, .073)), np.hypot(EQ(P)[:, 0] + .012, (EQ(P)[:, 1] + .016) * .75) - .034, .004)
    shine = lambda P: ell(EQ(P), (-.03, .035, .062), (.02, .024, .014))
    mouth = lambda P: smax(ell(P, (0, .52, .395), (.17, .085, .06)), P[:, 1] - .55, .01)
    def crown(P):
        q = loc(P, (0, 1.06, .0), .1, 0, .12); a = np.arctan2(q[:, 0], q[:, 2]); r = np.hypot(q[:, 0], q[:, 2]); d = smax(np.abs(r - .215) - .02, np.abs(q[:, 1]) - .035, .01)
        for k in range(6):
            if k == 2: continue
            t = k / 6 * 6.283 + .3; d = np.minimum(d, cone(q, (math.sin(t) * .215, 0, math.cos(t) * .215), (math.sin(t) * .26, .17, math.cos(t) * .26), .045, .006))
        return d
    fang = lambda P: np.minimum(cone(mir(P), (.075, .55, .425), (.07, .47, .445), .022, .003), cone(mir(P), (.12, .555, .41), (.115, .515, .425), .014, .002))
    return B, [R(body, BODY, (-.84, 0, -.7), (.84, 1.52, .72), .0165, 3200, None, bp), R(eyes, EYEW, (-.28, .62, .22), (.28, .9, .44), .0085, 460, ['top']), R(iris, GLOW, (-.26, .64, .3), (.26, .88, .45), .0065, 420, ['top']), R(pupil, INKL, (-.24, .66, .32), (.24, .84, .46), .0055, 300, ['top']), R(shine, TOOTH, (-.2, .74, .34), (.2, .86, .45), .006, 100, ['top']), R(mouth, MOUTH, (-.2, .42, .32), (.2, .58, .47), .01, 220, ['mid']), R(fang, TOOTH, (-.15, .45, .37), (.15, .58, .47), .006, 200, ['mid']), R(crown, TRIM, (-.34, .96, -.34), (.34, 1.34, .34), .0105, 900, ['top'])]

@creature
def beetle():  # wound up once and never told to stop: a rust scarab with a horn and a gold key
    B = [('body', None, (0, .5, 0), (0, .5, -.4)), ('head', 'body', (0, .5, .42), (0, .5, .75)), ('key', 'body', (0, .92, -.12), (0, 1.2, -.12)), ('shL', 'body', (.05, .72, .22), (.35, .6, -.5)), ('shR', 'body', (-.05, .72, .22), (-.35, .6, -.5))]
    LEG = [(.34, .42, .26, .72, .62, .46, .86, .0, .62), (.4, .42, -.02, .84, .62, -.02, 1.02, .0, -.02), (.36, .42, -.3, .74, .62, -.5, .88, .0, -.72)]
    for i, l in enumerate(LEG):
        for s, g in (('L', 1), ('R', -1)): B += [(f'a{i}{s}', 'body', (l[0] * g, l[1], l[2])), (f'b{i}{s}', f'a{i}{s}', (l[3] * g, l[4], l[5]), (l[6] * g, l[7], l[8]))]
    LN = [b[0] for b in B if b[0][0] in 'ab' and b[0][1].isdigit()]
    under = lambda P: smin(ell(P, (0, .46, -.06), (.42, .22, .56)), ell(P, (0, .5, .42), (.27, .17, .2)), .06)
    def sh(P): M = mir(P); o = ell(P, (0, .5, -.1), (.52, .43, .66)); d = smax(smax(o, -ell(P, (0, .46, -.1), (.47, .37, .61)), .01), .5 - P[:, 1], .02); d = smax(d, P[:, 2] - .26, .02); gap = .012 + .16 * np.maximum(-.2 - P[:, 2], 0); return smax(d + .008 * np.sin(np.arctan2(M[:, 0], M[:, 1] - .3) * 16), gap - M[:, 0], .012)
    def sp(v, pal): x = np.abs(v[:, 0]); pal[(np.abs(v[:, 1] - .54) < .03)] = TRIM; pal[(ell(np.column_stack([x, v[:, 1], v[:, 2]]), (.26, .78, -.18), (.1, .1, .16)) < 0)] = GLOW2; pal[(ell(np.column_stack([x, v[:, 1], v[:, 2]]), (.3, .66, -.5), (.09, .1, .09)) < 0)] = GLOW2; return pal
    prono = lambda P: smax(ell(P, (0, .54, .3), (.43, .32, .2)), .42 - P[:, 1], .03)
    head = lambda P: smin(ell(P, (0, .5, .6), (.21, .17, .19)), ell(mir(P), (.15, .57, .66), (.075, .07, .07)), .03)
    def horn(P): M = mir(P); return union([tube(P, [(0, .6, .7), (0, .7, .96), (0, .96, 1.12), (0, 1.22, 1.06)], [.075, .062, .045, .006]), tube(P, [(0, .82, 1.04), (0, .92, 1.24), (0, 1.06, 1.32)], [.03, .025, .004]), tube(M, [(.09, .42, .72), (.2, .36, .92), (.08, .33, 1.06)], [.045, .036, .005])], .01)
    eyes = lambda P: ell(mir(P), (.17, .59, .7), (.055, .05, .05))
    def legs(P):
        M = mir(P); d = None
        for l in LEG: e = np.minimum(tube(M, [l[:3], ((l[0] + l[3]) / 2, (l[1] + l[4]) / 2 + .05, (l[2] + l[5]) / 2), l[3:6]], [.06, .055, .05]), tube(M, [l[3:6], ((l[3] + l[6]) / 2 + .03, .33, (l[5] + l[8]) / 2), l[6:]], [.052, .036, .008])); d = e if d is None else np.minimum(d, e)
        return d
    key = lambda P: np.minimum(cone(P, (0, .8, -.12), (0, 1.1, -.12), .035, .035), smax(np.minimum(np.abs(np.hypot(P[:, 0] - .13, P[:, 1] - 1.2) - .1), np.abs(np.hypot(P[:, 0] + .13, P[:, 1] - 1.2) - .1)) - .034, np.abs(P[:, 2] + .12) - .03, .015))
    return B, [R(under, STEEL_D, (-.5, .2, -.7), (.5, .72, .68), .019, 500, ['body']), R(sh, BODY, (-.58, .44, -.82), (.58, .98, .32), .0125, 2400, ['shL', 'shR'], sp), R(prono, BODY, (-.48, .38, .08), (.48, .9, .54), .0145, 800, ['body']), R(head, STEEL_D, (-.28, .3, .38), (.28, .72, .82), .0125, 600, ['head']), R(horn, HORN, (-.3, .28, .6), (.3, 1.28, 1.38), .0115, 760, ['head']), R(eyes, GLOW, (-.25, .52, .62), (.25, .66, .77), .0095, 160, ['head']), R(legs, STEEL_D, (-1.08, 0, -.8), (1.08, .74, .7), .0135, 1300, LN), R(key, TRIM, (-.3, .78, -.18), (.3, 1.36, -.06), .0095, 700, ['key'])]

@creature
def hound():  # the gear hound: plates over ink, a mane of blades, a jaw that locks
    B = sided([('hips', None, (0, .92, -.5), (0, .95, -.2)), ('chest', 'hips', (0, .98, -.02), (0, 1.0, .32)), ('neck', 'chest', (0, 1.08, .4)), ('head', 'neck', (0, 1.34, .64), (0, 1.34, 1.0)), ('jaw', 'head', (0, 1.25, .7), (0, 1.16, 1.02)), ('fa*', 'chest', (.21, .96, .28)), ('fb*', 'fa*', (.23, .56, .2)), ('fc*', 'fb*', (.23, .14, .28), (.23, .04, .4)), ('ha*', 'hips', (.18, .9, -.52)), ('hb*', 'ha*', (.22, .58, -.4)), ('hc*', 'hb*', (.22, .32, -.68), (.22, .05, -.52)), ('tail1', 'hips', (0, 1.0, -.72)), ('tail2', 'tail1', (0, 1.16, -1.0), (0, 1.5, -1.2))])
    def body(P):
        M = mir(P); d = union([ell(P, (0, .98, .18), (.25, .3, .36)), ell(P, (0, .97, -.2), (.17, .19, .34)), ell(P, (0, .94, -.52), (.19, .22, .24)), tube(P, [(0, 1.06, .34), (0, 1.22, .52), (0, 1.34, .66)], [.2, .165, .15])], .08)
        f = tube(M, [(.17, .98, .26), (.23, .56, .2), (.23, .14, .28)], [.14, .085, .055]); h = tube(M, [(.14, .94, -.52), (.23, .6, -.38), (.22, .32, -.68), (.22, .1, -.56)], [.18, .11, .06, .055]); paw = np.minimum(ell(M, (.23, .065, .34), (.085, .065, .12)), ell(M, (.22, .065, -.5), (.085, .065, .12))); return smin(union([d, f, h], .05), paw, .03)
    def head(P): M = mir(P); d = union([ell(P, (0, 1.38, .68), (.17, .16, .2)), ell(P, (0, 1.33, .9), (.1, .085, .2)), ell(P, (0, 1.36, 1.06), (.05, .045, .05))], .05); d = smin(d, tube(M, [(.1, 1.48, .62), (.16, 1.66, .54), (.2, 1.86, .4)], [.075, .055, .006]), .03); return smax(d, 1.285 - P[:, 1] - .1 * np.maximum(P[:, 2] - .8, 0), .015)
    jaw = lambda P: smax(smin(ell(P, (0, 1.24, .88), (.085, .05, .2)), ell(P, (0, 1.27, .7), (.12, .08, .11)), .04), P[:, 1] - 1.275, .012)
    def teeth(P):
        M = mir(P); d = None
        for z, L, x in ((1.04, .085, .045), (.96, .05, .066), (.88, .045, .078), (.8, .04, .088)): e = np.minimum(cone(M, (x, 1.3, z), (x, 1.3 - L, z + .008), .017, .002), cone(M, (x * .85, 1.262, z - .035), (x * .85, 1.262 + L * .75, z - .03), .015, .002)); d = e if d is None else np.minimum(d, e)
        return d
    def plates(P):
        M = mir(P); d = smax(ell(M, (.2, 1.0, .24), (.14, .22, .2)), .13 - M[:, 0], .02); d = np.minimum(d, smax(ell(M, (.17, .92, -.5), (.13, .22, .19)), .1 - M[:, 0], .02))
        for i, z in enumerate((-.62, -.42, -.22, -.02)): d = np.minimum(d, smax(smax(ell(P, (0, .99, z), (.2, .215, .13)), 1.06 - P[:, 1], .015), -ell(P, (0, .97, z - .05), (.19, .2, .13)), .01))
        fm = smax(ell(P, (0, 1.4, .72), (.18, .165, .24)), 1.42 - P[:, 1] - .3 * np.maximum(P[:, 2] - .8, 0), .015); fm = smax(fm, -ell(M, (.12, 1.42, .84), (.05, .03, .08)), .01); d = np.minimum(d, fm); d = np.minimum(d, smax(ell(M, (.235, .54, .24), (.09, .13, .08)), .5 - M[:, 1] - .1, .01)); return d
    def pp(v, pal): x = np.abs(v[:, 0]); r = np.hypot(v[:, 1] - 1.0, v[:, 2] - .24); pal[(x > .2) & (np.abs(r - .13) < .02) & (v[:, 2] > 0)] = TRIM; r2 = np.hypot(v[:, 1] - .92, v[:, 2] + .5); pal[(x > .15) & (np.abs(r2 - .12) < .02) & (v[:, 2] < -.3)] = TRIM; pal[(x > .2) & (r < .055)] = GLOW2; return pal
    eyes = lambda P: ell(mir(P), (.105, 1.415, .84), (.035, .026, .05))
    def mane(P):
        d = None; M = mir(P)
        for x, y, z, X, Y, Z in ((0, 1.5, .56, 0, 1.82, .3), (0, 1.38, .42, 0, 1.68, .08), (0, 1.26, .26, 0, 1.5, -.1), (.11, 1.42, .5, .28, 1.68, .22), (.14, 1.28, .38, .36, 1.5, .08), (.15, 1.16, .3, .36, 1.28, -.02)): e = tube(M, [(x, y, z), ((x + X) / 2, (y + Y) / 2 + .05, (z + Z) / 2), (X, Y, Z)], [.075, .055, .004], 3); d = e if d is None else np.minimum(d, e)
        t = tube(P, [(0, 1.0, -.68), (0, 1.12, -.95), (0, 1.4, -1.12), (0, 1.66, -1.06)], [.07, .09, .07, .004]); t2 = tube(P, [(0, 1.14, -.96), (0, 1.26, -1.2), (0, 1.44, -1.34)], [.05, .045, .004]); return np.minimum(np.minimum(d, t), t2)
    def nails(P):
        M = mir(P); d = None
        for z in (.4, -.44):
            for x in (.18, .23, .28): e = cone(M, (x, .055, z), (x, .015, z + .1), .024, .003); d = e if d is None else np.minimum(d, e)
        return d
    LG = ['fcL', 'fcR', 'hcL', 'hcR']
    return B, [R(body, BODY, (-.36, 0, -.82), (.36, 1.54, .84), .0145, 2600, [b[0] for b in B if b[0] not in ('head', 'jaw', 'tail1', 'tail2')]), R(head, BODY, (-.26, 1.2, .36), (.26, 1.9, 1.14), .011, 1100, ['head']), R(jaw, BODY, (-.16, 1.16, .56), (.16, 1.32, 1.1), .0105, 380, ['jaw']), R(teeth, TOOTH, (-.12, 1.18, .74), (.12, 1.34, 1.08), .0055, 460, ['head', 'jaw']), R(plates, PLATE, (-.38, .36, -.78), (.38, 1.6, 1.0), .0125, 2300, ['hips', 'chest', 'head', 'faL', 'faR', 'fbL', 'fbR', 'haL', 'haR'], pp), R(eyes, GLOW, (-.16, 1.37, .77), (.16, 1.46, .91), .008, 120, ['head']), R(mane, MANE, (-.4, .92, -1.4), (.4, 1.86, .66), .0135, 1400, ['neck', 'chest', 'tail1', 'tail2']), R(nails, HORN, (-.32, 0, -.5), (.32, .1, .54), .009, 320, LG)]

# ==================== the bosses ====================
@creature
def sid():  # the whitewasher: a landslide of plaster on an ink giant, a roller for an arm, colours turning in his chest
    B = sided([('hips', None, (0, 1.05, -.05), (0, 1.35, -.05)), ('chest', 'hips', (0, 1.5, -.08), (0, 2.5, 0)), ('head', 'chest', (0, 2.62, .38), (0, 3.0, .55)), ('jaw', 'head', (0, 2.62, .5), (0, 2.42, .85)),
               ('armL', 'chest', (.95, 2.5, 0)), ('foreL', 'armL', (1.5, 1.8, .1)), ('handL', 'foreL', (1.6, 1.0, .42), (1.62, .5, .6)), ('armR', 'chest', (-.95, 2.5, 0)), ('foreR', 'armR', (-1.45, 1.85, .1)), ('handR', 'foreR', (-1.5, 1.2, .5), (-1.5, 1.0, .9)), ('roll', 'handR', (-1.5, 1.05, 1.28), (-1.2, 1.05, 1.28)),
               ('leg*', 'hips', (.42, 1.0, -.05)), ('shin*', 'leg*', (.55, .55, .1)), ('foot*', 'shin*', (.55, .2, 0), (.58, .1, .3)), ('swirl', 'chest', (0, 2.02, .42), (.2, 2.02, .42))])
    n = lambda P: .03 * np.sin(P[:, 0] * 5 + 1) * np.sin(P[:, 1] * 6 + P[:, 2] * 3) + .012 * np.sin(P[:, 0] * 14) * np.sin(P[:, 1] * 13 + 1) * np.sin(P[:, 2] * 15)
    def core(P): M = mir(P); return union([ell(P, (0, 1.95, -.06), (.78, .72, .5)), ell(P, (0, 1.2, -.05), (.5, .36, .36)), tube(M, [(.8, 2.45, 0), (1.46, 1.84, .1), (1.56, 1.1, .42)], [.27, .2, .2]), tube(M, [(.38, 1.1, -.05), (.55, .55, .1), (.55, .15, 0)], [.3, .23, .24]), tube(P, [(0, 2.4, .05), (0, 2.62, .35)], [.35, .27])], .12)
    def plaster(P):
        M = mir(P); hump = smin(ell(P, (0, 2.42, -.28), (.98, .56, .56)), ell(M, (.98, 2.55, -.02), (.5, .42, .46)), .16); hump = smax(hump, 2.18 - .2 * np.abs(np.sin(P[:, 0] * 4.2 + 1)) - .12 * np.sin(P[:, 0] * 9.5) - P[:, 1], .04); hole = ell(P, (0, 2.0, .5), (.46, .5, .4)); hump = smax(hump, -hole, .05)
        rim = smax(smax(ell(P, (0, 2.0, .02), (.86, .78, .56)), -ell(P, (0, 2.0, .5), (.42, .46, .5)), .05), .05 - P[:, 2], .04); rim = smax(rim, 1.32 + .22 * np.abs(np.sin(P[:, 0] * 5)) - P[:, 1], .04)
        fa = tube(M, [(1.47, 1.8, .12), (1.58, 1.02, .42)], [.26, .37]); belt = robe(P, [(1.42, .5, .4, -.05), (1.1, .66, .52, -.05), (.62, .74, .6, -.05)], 7, .12, .32, 6, 1); leg = ell(M, (.57, .5, .14), (.26, .3, .24)); ft = smin(box(M, (.58, .13, .14), (.27, .13, .36), .1), smax(np.hypot(M[:, 0] - .58, M[:, 2] - .1) - .5 - .07 * np.sin(np.arctan2(M[:, 0] - .58, M[:, 2]) * 5), np.abs(P[:, 1] - .03) - .03, .03), .06)
        d = np.minimum(np.minimum(smin(hump, rim, .08), fa), np.minimum(np.minimum(belt, leg), ft)); dr = drips(P, [(-.62, 2.2, 1.72, .5, .075), (-.3, 1.5, 1.12, .52, .065), (.66, 2.15, 1.55, .46, .085), (.2, 1.42, .95, .53, .06), (1.18, 2.3, 1.75, .3, .07), (-1.15, 2.3, 1.85, .3, .075), (.9, 2.2, 1.78, .38, .06)]); return smin(d, dr, .06) + n(P)
    hole = lambda P: ell(P, (0, 2.0, .3), (.42, .46, .2))
    def spiral(k):  # an arm of the whirl in his chest
        pts = []
        for i in range(9): u = i / 8; a = k * 2.094 + u * 3.4; r = .05 + .29 * u; pts.append((r * math.cos(a), 2.0 + r * math.sin(a), .5 - .12 * u))
        return lambda P: tube(P, pts, [.045 + .035 * math.sin(math.pi * (i / 8) ** .7) if i < 8 else .008 for i in range(9)], 3)
    def head(P):
        M = mir(P); d = union([ell(P, (0, 2.88, .5), (.34, .36, .32)), ell(P, (0, 2.7, .62), (.26, .2, .22))], .08); d = smin(d, tube(M, [(.02, 2.93, .83), (.14, 2.99, .8), (.29, 3.1, .62)], [.045, .06, .03]), .04)
        d = smax(d, -ell(loc(M, (.15, 2.87, .8), 0, .2, .5), (0, 0, 0), (.13, .075, .17)), .015); d = smax(d, 2.64 + .05 * np.abs(np.sin(P[:, 0] * 13 + .5)) - P[:, 1], .015); dr = drips(P, [(-.24, 2.8, 2.44, .7, .05), (.27, 2.8, 2.5, .68, .045), (.05, 2.76, 2.52, .84, .042), (-.1, 2.74, 2.58, .82, .035)]); return smin(d, dr, .03) + n(P) * .35
    eyes = lambda P: ell(loc(mir(P), (.15, 2.87, .7), 0, .2, .5), (0, 0, 0), (.115, .065, .07))
    def jaw(P): d = smax(union([ell(P, (0, 2.54, .6), (.25, .16, .24)), ell(P, (0, 2.62, .45), (.28, .14, .2))], .05), P[:, 1] - 2.6 - .025 * np.abs(np.sin(P[:, 0] * 20 + .7)), .015); return smin(d, drips(P, [(-.08, 2.48, 2.26, .74, .04), (.1, 2.46, 2.32, .75, .035)]), .03)
    mouth = lambda P: ell(P, (0, 2.62, .56), (.23, .08, .2))
    def bucket(P):
        q = loc(P, (.05, 3.22, .38), .2, 0, -.16); r = np.hypot(q[:, 0], q[:, 2]); R_ = .27 + .13 * q[:, 1]; d = smax(np.abs(r - R_) - .022, np.abs(q[:, 1] - .16) - .24, .012); top = smax(r - .3, np.abs(q[:, 1] - .38) - .02, .01); rim = np.minimum(np.abs(q[:, 1] + .07), np.abs(q[:, 1] - .2)); d = d - .02 * (rim < .025); han = smax(np.abs(np.hypot(q[:, 0] / 1.15, q[:, 1] - .1) - .33) - .018, np.abs(q[:, 2]) - .02, .01); return np.minimum(np.minimum(d, top), smax(han, .1 - q[:, 1], .01))
    paintcap = lambda P: (lambda q: smin(smax(np.hypot(q[:, 0], q[:, 2]) - .335, np.abs(q[:, 1] - .4) - .035, .02), drips(q, [(-.2, .4, .1, .28, .05), (.05, .4, .02, .33, .055), (.24, .4, .2, .24, .045), (.33, .4, .12, -.05, .05), (-.33, .4, .05, .05, .05)]), .03))(loc(P, (.05, 3.22, .38), .2, 0, -.16))
    clawL = lambda P: smin(ell(P, (1.62, .92, .48), (.27, .24, .24)), claws(P, (1.62, .85, .5), [(1.32, .42, .72), (1.52, .34, .86), (1.74, .36, .84), (1.93, .46, .68)], .115, .28), .05) + n(P) * .4
    def frame(P): x = P[:, 0] + 1.5; Q = np.column_stack([x, P[:, 1], P[:, 2]]); return np.minimum(np.minimum(cone(Q, (0, 1.3, .3), (0, 1.12, .92), .08, .075), cone(Q, (-.62, 1.1, .94), (.62, 1.1, .94), .05, .05)), np.minimum(np.minimum(cone(Q, (.62, 1.1, .94), (.62, 1.05, 1.28), .05, .05), cone(Q, (-.62, 1.1, .94), (-.62, 1.05, 1.28), .05, .05)), cone(Q, (-.66, 1.05, 1.28), (.66, 1.05, 1.28), .045, .045)))
    fist = lambda P: smin(ell(P, (-1.5, 1.22, .48), (.26, .24, .27)), cone(P, (-1.72, 1.2, .62), (-1.3, 1.18, .66), .11, .11), .05)
    def roller(P): r = np.hypot(P[:, 1] - 1.05, P[:, 2] - 1.28); a = np.arctan2(P[:, 1] - 1.05, P[:, 2] - 1.28); d = smax(r - .25 - .014 * np.sin(a * 11 + P[:, 0] * 9), np.abs(P[:, 0] + 1.5) - .56, .05); return d
    def rp(v, pal): a = np.arctan2(v[:, 1] - 1.05, v[:, 2] - 1.28); pal[(np.sin(a * 2 + v[:, 0] * 3) > .72)] = GLOW2; pal[(np.sin(a * 2 + v[:, 0] * 3 + 2.1) > .8)] = GLOW; return pal
    return B, [R(core, BODY, (-1.8, 0, -.62), (1.8, 2.95, .8), .034, 1700), R(plaster, PLATE, (-1.95, 0, -.92), (1.95, 3.02, .88), .0265, 5200, ['hips', 'chest', 'armL', 'armR', 'foreL', 'foreR', 'legL', 'legR', 'shinL', 'shinR', 'footL', 'footR']), R(hole, CLOTH_D, (-.46, 1.5, .06), (.46, 2.5, .52), .03, 300, ['chest']), R(spiral(0), GLOW, (-.46, 1.54, .28), (.46, 2.46, .62), .014, 520, ['swirl']), R(spiral(1), GLOW2, (-.46, 1.54, .28), (.46, 2.46, .62), .014, 520, ['swirl']), R(spiral(2), MANE, (-.46, 1.54, .28), (.46, 2.46, .62), .014, 520, ['swirl']),
               R(head, PLATE, (-.42, 2.4, .1), (.42, 3.28, .98), .0145, 1500, ['head']), R(eyes, GLOW, (-.26, 2.8, .6), (.26, 2.98, .78), .014, 140, ['head']), R(mouth, MOUTH, (-.26, 2.5, .32), (.26, 2.72, .78), .02, 160, ['head']), R(jaw, PLATE, (-.34, 2.18, .22), (.34, 2.72, .9), .0145, 700, ['jaw']), R(bucket, STEEL, (-.42, 3.0, -.1), (.5, 3.78, .84), .0125, 1100, ['head']), R(paintcap, PLATE, (-.42, 3.1, -.1), (.5, 3.78, .84), .0145, 700, ['head']), R(clawL, PLATE, (1.2, .28, .18), (2.04, 1.22, .98), .018, 1000, ['handL']), R(fist, PLATE, (-1.86, .92, .16), (-1.14, 1.5, .84), .02, 420, ['handR']), R(frame, STEEL_D, (-2.24, .96, .18), (-.76, 1.42, 1.38), .016, 520, ['handR']), R(roller, PLATE, (-2.12, .74, .96), (-.88, 1.36, 1.6), .018, 1300, ['roll'], rp)]

@creature
def judge():  # the pendulum judge: a robe as tall as a door, a clock where a face should be, a scythe that swings
    B = sided([('root', None, (0, 2.3, 0), (0, 2.9, 0)), ('head', 'root', (0, 3.15, .08), (0, 3.6, .1)), ('hourH', 'head', (0, 3.5, .42), (0, 3.66, .42)), ('minH', 'head', (0, 3.5, .44), (.2, 3.5, .44)), ('arm*', 'root', (.45, 2.75, 0)), ('fore*', 'arm*', (.95, 2.3, .12)), ('hand*', 'fore*', (1.02, 1.95, .55), (1.02, 1.8, .8)), ('pend', 'handR', (-1.02, 3.65, .75), (-1.02, 2.9, 1.3)), ('robe1', 'root', (0, 2.0, 0)), ('robe2', 'robe1', (0, 1.3, -.05)), ('robe3', 'robe2', (0, .65, -.12), (0, .1, -.2)), ('coil', 'root', (0, 2.5, .2), (0, 2.2, .3))])
    prof = [(2.95, .4, .28, 0), (2.7, .56, .36, 0), (2.2, .46, .36, 0), (1.6, .56, .5, -.02), (.9, .74, .66, -.08), (.05, .98, .88, -.14)]
    def cloth(P): d = robe(P, prof, 9, .08, .4, 7, .4); c = robe(P, [(2.8, .4, .24, 0), (1.6, .48, .42, -.02), (.9, .66, .58, -.08), (-.1, .92, .82, -.14)], 9, .08, 0, 7, .4); return smax(d, -smax(c, P[:, 1] - 1.6, .03), .02)
    def panel(P): w = .1 + .078 * (2.9 - P[:, 1]); return strip(robe(P, prof, 9, .08, .4, 7, .4), np.maximum(np.maximum(np.abs(P[:, 0]) - w, P[:, 1] - 2.75), .05 - P[:, 2]), .012)
    def edges(P):
        w = .1 + .078 * (2.9 - P[:, 1]); d = robe(P, prof, 9, .08, .4, 7, .4); f = np.maximum(P[:, 1] - 2.75, .05 - P[:, 2]); a = np.abs(np.abs(P[:, 0]) - w - .012) - .026; b = np.maximum(np.abs(P[:, 0]) - w, np.abs((P[:, 1] * 2.2 + 1.2 * np.abs(P[:, 0])) % 1 - .5) * .45 - .02); return strip(d, np.maximum(np.minimum(a, b), f), .022)
    def collar(P): a = np.arctan2(P[:, 0], P[:, 2]); r = np.hypot(P[:, 0], P[:, 2]); y = P[:, 1] - 2.92 + .55 * (r - .3); d = smax(np.abs(y) - .035 - .03 * np.sin(a * 14), np.abs(r - .42) - .26, .02); return np.minimum(d, smax(slab(loc(P, (0, 2.62, .4), .12), [(-.1, .22), (.1, .22), (.17, -.28), (0, -.36), (-.17, -.28)], .03), -9 + 0 * r, .01))
    def wig(P):
        M = mir(P); d = smax(ell(P, (0, 3.6, .0), (.5, .46, .36)), P[:, 2] - .22, .04); d = smax(d, 3.42 - P[:, 1], .05)
        for i in range(5): y = 3.5 - i * .2; d = smin(d, ell(M, (.49 + .035 * math.sin(i * 1.5), y, .04), (.13, .115, .17)), .02)
        for i in range(5): a = -1.1 + i * .55; d = smin(d, ell(P, (.42 * math.sin(a), 3.64 + .32 * math.cos(a), .14), (.13, .1, .13)), .02)
        return d
    ring = lambda P: np.minimum(smax(np.abs(np.hypot(P[:, 0], P[:, 1] - 3.5) - .375) - .045, np.abs(P[:, 2] - .32) - .08, .025), np.minimum(np.minimum(*[smax(np.abs(np.hypot(P[:, 0] - x, P[:, 1] - 2.55 + y) - .1) - .022, np.abs(P[:, 2] - z) - .02, .01) for x, y, z in ((.22, .1, .42), (-.2, .25, .43))]), torus(P, (0, 2.24, 0), .46, .035, 1, .8)))
    face = lambda P: smax(np.hypot(P[:, 0], P[:, 1] - 3.5) - .36, np.abs(P[:, 2] - .29) - .07, .02)
    def marks(P):
        d = None
        for i in range(12): a = i * math.pi / 6; q = loc(P, (.29 * math.sin(a), 3.5 + .29 * math.cos(a), .362), 0, 0, -a); e = box(q, (0, 0, 0), (.014 if i % 3 else .022, .03 if i % 3 else .045, .012), .004); d = e if d is None else np.minimum(d, e)
        return np.minimum(d, smax(np.abs(P[:, 1] - 3.335 - 1.6 * P[:, 0] ** 2) - .012, np.maximum(np.abs(P[:, 0]) - .13, np.abs(P[:, 2] - .362) - .012), .004))
    eyes = lambda P: smax(ell(loc(mir(P), (.13, 3.56, .345), 0, 0, -.35), (0, 0, 0), (.075, .045, .05)), 9 * 0 - P[:, 2] + .3, .01)
    hour = lambda P: slab(loc(P, (0, 3.5, .405)), [(-.02, -.05), (.02, -.05), (.035, .09), (0, .2), (-.035, .09)], .012)
    minu = lambda P: slab(loc(P, (0, 3.5, .425)), [(-.05, -.016), (-.05, .016), (.16, .024), (.29, 0), (.16, -.024)], .012)
    def sleeves(P): M = mir(P); o = tube(M, [(.32, 2.76, 0), (.68, 2.62, .04), (.97, 2.32, .16), (1.05, 2.02, .52)], [.2, .19, .21, .26]); o = smin(o, tube(M, [(.95, 2.26, .15), (1.06, 1.72, .32), (1.1, 1.25, .2)], [.15, .13, .01]), .08); return smax(o, -tube(M, [(.98, 2.26, .24), (1.05, 1.98, .6)], [.1, .23]), .02)
    def hands(P): M = mir(P); return smin(smin(cone(M, (.98, 2.24, .3), (1.02, 1.98, .56), .06, .065), ell(M, (1.02, 1.93, .62), (.085, .07, .1)), .04), claws(M, (1.02, 1.92, .64), [(.9, 1.84, .82), (.97, 1.78, .84), (1.06, 1.78, .84), (1.14, 1.84, .8)], .038, .5), .02)
    def pole(P): return np.minimum(cone(P, (-1.02, .55, .72), (-1.02, 3.75, .74), .042, .042), np.minimum(ell(P, (-1.02, 3.78, .74), (.09, .12, .09)), ell(P, (-1.02, .5, .72), (.07, .1, .07))))
    BL = [(0, .06), (.35, .12), (.75, -.02), (1.1, -.36), (1.28, -.78), (1.0, -.5), (.66, -.26), (.3, -.14), (0, -.1)]
    blade = lambda P: slab(loc(P, (-1.02, 3.55, .74), 0, -math.pi / 2), BL, .022, 0, 0, .012)
    bob = lambda P: np.minimum(cone(P, (-1.02, 3.5, 1.35), (-1.02, 2.62, 1.35), .018, .018), smax(np.hypot(P[:, 1] - 2.5, P[:, 2] - 1.35) - .17, np.abs(P[:, 0] + 1.02) - .05, .03))
    spring = lambda P: tube(P, [(.12 * math.sin(i * 1.1), 2.5 - i * .025, .28 + .05 * math.cos(i * 1.1)) for i in range(14)], [.018] * 14, 3)
    return B, [R(cloth, CLOTH, (-1.12, 0, -1.12), (1.12, 3.0, .82), .0255, 4000, ['root', 'robe1', 'robe2', 'robe3']), R(panel, CLOTH_D, (-.4, .1, 0), (.4, 2.8, .86), .02, 700, ['root', 'robe1', 'robe2', 'robe3']), R(edges, TRIM, (-.44, .1, 0), (.44, 2.8, .88), .0145, 1300, ['root', 'robe1', 'robe2', 'robe3']), R(collar, PLATE, (-.74, 2.2, -.72), (.74, 3.08, .72), .017, 1100, ['root']), R(wig, PAPER, (-.68, 2.5, -.4), (.68, 4.14, .3), .019, 1700, ['head']), R(ring, TRIM, (-.52, 2.1, -.42), (.52, 3.96, .5), .017, 1300, ['head', 'root']), R(face, EYEW, (-.4, 3.1, .18), (.4, 3.9, .4), .016, 500, ['head']), R(marks, INKL, (-.36, 3.16, .33), (.36, 3.86, .4), .0075, 800, ['head']), R(eyes, GLOW2, (-.24, 3.48, .27), (.24, 3.66, .42), .011, 160, ['head']), R(hour, BODY, (-.06, 3.4, .38), (.06, 3.74, .43), .0075, 120, ['hourH']), R(minu, BODY, (-.08, 3.44, .4), (.32, 3.56, .45), .0075, 140, ['minH']),
               R(sleeves, CLOTH, (-1.36, 1.2, -.24), (1.36, 3.0, .86), .021, 1900, ['root', 'armL', 'foreL', 'armR', 'foreR']), R(hands, BODY, (-1.2, 1.7, .2), (1.2, 2.34, .92), .0125, 1100, ['handL', 'handR']), R(pole, WOOD, (-1.14, .36, .6), (-.9, 3.94, .86), .018, 460, ['handR']), R(blade, STEEL, (-1.08, 2.7, .66), (-.96, 3.72, 2.06), .0125, 700, ['handR']), R(bob, TRIM, (-1.1, 2.3, 1.14), (-.94, 3.54, 1.56), .014, 460, ['pend'])]

@creature
def matron():  # Lady Steam: a porcelain nurse the size of a boiler, far too many arms, a smile that does not move
    B = sided([('root', None, (0, 1.2, 0), (0, 1.9, 0)), ('chest', 'root', (0, 2.05, 0), (0, 2.6, 0)), ('head', 'chest', (0, 2.85, .08), (0, 3.3, .1)), ('arm*', 'chest', (.45, 2.55, 0)), ('fore*', 'arm*', (1.05, 2.15, .15)), ('hand*', 'fore*', (.95, 1.75, .75), (.85, 1.7, 1.0)), ('up*', 'chest', (.4, 2.62, -.2)), ('ufo*', 'up*', (1.15, 3.1, -.25)), ('uha*', 'ufo*', (1.35, 3.6, .15), (1.32, 3.75, .4)), ('skirt', 'root', (0, 1.1, 0), (0, .1, 0)), ('door', 'root', (-.3, 1.05, .82), (.3, 1.05, .82))])
    prof = [(2.05, .34, .3, 0), (1.8, .48, .42, 0), (1.45, .82, .72, 0), (1.0, 1.02, .88, 0), (.5, 1.04, .92, 0), (.16, 1.16, 1.04, 0)]
    def skirt(P): d = robe(P, prof, 12, .035, .0, 1); a = np.arctan2(P[:, 0], P[:, 2]); fr = smax(np.hypot(P[:, 0] / 1.1, P[:, 2]) - 1.08 - .05 * np.sin(a * 12), np.abs(P[:, 1] - .2) - .07, .04); return smax(np.minimum(d, fr), -box(P, (0, 1.02, .95), (.32, .3, .3), .12), .03)
    def sp(v, pal): a = np.arctan2(v[:, 0], v[:, 2]); pal[(v[:, 1] < .3)] = PLATE; return pal
    def apron(P): a = np.arctan2(P[:, 0], P[:, 2]); r = np.hypot(P[:, 0], P[:, 2]); e = smax((np.abs(a) - .7) * np.maximum(r, .1), np.maximum(P[:, 1] - 1.92, .5 + .05 * np.abs(np.sin(a * 9)) - P[:, 1]), .05); return smax(strip(robe(P, prof, 12, .035, 0, 1), e, .03), -box(P, (0, 1.02, .95), (.3, .28, .4), .12), .02)
    def hemline(P): d = robe(P, prof, 12, .035, 0, 1); a = np.arctan2(P[:, 0], P[:, 2]); r = np.hypot(P[:, 0], P[:, 2]); return np.minimum(strip(d, np.abs(P[:, 1] - .42) - .028, .03), strip(d, np.maximum(np.abs((np.abs(a) - .7) * r) - .02, np.maximum(P[:, 1] - 1.9, .5 - P[:, 1])), .042))
    fire = lambda P: ell(P, (0, 1.0, .66), (.34, .32, .14)) + .02 * np.sin(P[:, 0] * 20) * np.sin(P[:, 1] * 17)
    grate = lambda P: np.minimum(smax(np.abs(np.maximum(np.abs(P[:, 0]) / .34, np.abs(P[:, 1] - 1.02) / .32) - 1) * .3 - .035, np.abs(P[:, 2] - .88) - .05, .02), np.minimum(np.minimum(*[cone(P, (x, .74, .9), (x, 1.3, .9), .022, .022) for x in (-.12, .12)]), torus(P, (0, 1.98, 0), .36, .04, 1, .9)))
    def torso(P): M = mir(P); return union([ell(P, (0, 2.32, .02), (.42, .4, .32)), ell(M, (.38, 2.56, 0), (.2, .17, .18)), cone(P, (0, 2.6, .03), (0, 2.86, .06), .15, .12)], .1)
    bib = lambda P: strip(torso(P), np.maximum(np.abs(P[:, 0]) - .24 + .12 * np.abs(P[:, 1] - 2.3), np.maximum(np.maximum(1.98 - P[:, 1], P[:, 1] - 2.62), .04 - P[:, 2])), .02)
    buttons = lambda P: np.minimum.reduce([ell(P, (0, y, .355 - .35 * (y - 2.32) ** 2), (.032, .032, .025)) for y in (2.12, 2.3, 2.48)])
    def head(P):
        M = mir(P); d = smin(ell(P, (0, 3.22, .1), (.34, .37, .33)), ell(P, (0, 3.03, .18), (.24, .2, .22)), .06); d = smin(d, ell(P, (0, 3.14, .43), (.035, .035, .04)), .02); d = smax(d, -ell(loc(M, (.135, 3.21, .42), 0, .3, .12), (0, 0, 0), (.082, .06, .1)), .01); g = np.abs(P[:, 1] - 2.985 - 1.3 * P[:, 0] ** 2) - .02; return smax(d, -smax(g, np.maximum(np.abs(P[:, 0]) - .165, .25 - P[:, 2]), .008), .008)
    def hp(v, pal): x = np.abs(v[:, 0]); pal[(np.hypot(x - .22, v[:, 1] - 3.09) < .055) & (v[:, 2] > .2)] = MANE; pal[(np.abs(v[:, 0] - .1 - .05 * np.sin(v[:, 1] * 24)) < .009) & (v[:, 1] > 3.3)] = INKL; return pal
    eyes = lambda P: ell(mir(P), (.13, 3.205, .345), (.08, .07, .05))
    teeth = lambda P: smax(ell(P, (0, 3.0, .24), (.17, .05, .12)), np.abs(np.abs(P[:, 0] * 14) % 1 - .5) * -.04 + .012 * 0, .006) + .008 * (np.abs(np.abs(P[:, 0] * 16 % 1) - .5) < .07)
    def hair(P): M = mir(P); d = smax(ell(P, (0, 3.32, .02), (.41, .38, .37)), P[:, 2] - .28 + .9 * np.maximum(3.38 - P[:, 1], 0), .04); d = smax(d, 2.98 - P[:, 1], .05); d = smin(d, ell(P, (0, 3.74, -.1), (.24, .2, .22)), .05); d = smin(d, ell(M, (.36, 3.06, .0), (.12, .16, .14)), .05); return d - .01 * np.sin(np.arctan2(P[:, 0], P[:, 1] - 3.1) * 15)
    def cap(P): q = loc(P, (0, 3.62, .2), -.35); d = smax(ell(q, (0, 0, 0), (.36, .17, .2)), -.05 - q[:, 1], .02); return np.minimum(d, box(q, (0, -.03, .05), (.34, .05, .16), .04))
    cross = lambda P: (lambda q: np.minimum(box(q, (0, .04, .19), (.035, .09, .03), .01), box(q, (0, .04, .19), (.09, .035, .03), .01)))(loc(P, (0, 3.62, .2), -.35))
    def pipes(P): M = mir(P); return np.minimum(tube(M, [(.3, 2.3, -.25), (.48, 2.5, -.5), (.5, 3.1, -.52), (.62, 3.5, -.5)], [.09, .09, .09, .1]), smax(np.abs(np.hypot(M[:, 0] - .62, M[:, 2] + .5) - .11) - .03, np.abs(M[:, 1] - 3.55) - .07, .02))
    def arms(P): M = mir(P); a = tube(M, [(.42, 2.56, 0), (1.05, 2.15, .15), (.96, 1.78, .7)], [.14, .1, .1]); b = tube(M, [(.38, 2.62, -.2), (1.12, 3.08, -.25), (1.34, 3.55, .1)], [.11, .085, .085]); return np.minimum(a, b)
    ap_ = lambda v, pal: np.where(np.sin((np.abs(v[:, 0]) + v[:, 1] * .8 + v[:, 2] * .9) * 26) > .75, TRIM, pal).astype(np.uint8)
    puffs = lambda P: ell(mir(P), (.52, 2.58, -.02), (.25, .2, .22))
    def hands(P): M = mir(P); a = smin(ell(M, (.94, 1.74, .78), (.13, .09, .13)), claws(M, (.94, 1.74, .8), [(.66, 1.72, 1.1), (.8, 1.66, 1.2), (.96, 1.66, 1.22), (1.1, 1.7, 1.12)], .058, .3), .03); b = smin(ell(M, (1.35, 3.62, .16), (.12, .12, .1)), claws(M, (1.35, 3.64, .18), [(1.14, 3.74, .5), (1.26, 3.9, .5), (1.42, 3.92, .48), (1.55, 3.78, .44)], .055, .4), .03); return np.minimum(a, b)
    bow = lambda P: np.minimum(ell(mir(P), (.13, 2.72, .33), (.13, .075, .05)), ell(P, (0, 2.72, .36), (.05, .05, .05)))
    return B, [R(skirt, CLOTH, (-1.3, 0, -1.18), (1.3, 2.1, 1.2), .0285, 3200, ['root', 'skirt'], sp), R(apron, PLATE, (-.9, .42, 0), (.9, 1.98, 1.08), .0185, 1300, ['root', 'skirt']), R(hemline, TRIM, (-1.16, .34, -1.04), (1.16, 1.96, 1.1), .0165, 1300, ['root', 'skirt']), R(fire, GLOW2, (-.4, .64, .48), (.4, 1.36, .84), .02, 420, ['root']), R(grate, STEEL_D, (-.44, .62, -.42), (.44, 2.06, .98), .0155, 760, ['root']), R(torso, CLOTH, (-.66, 1.9, -.36), (.66, 2.92, .4), .021, 900, ['chest']), R(bib, PLATE, (-.3, 1.94, 0), (.3, 2.68, .42), .0145, 420, ['chest']), R(buttons, TRIM, (-.05, 2.06, .28), (.05, 2.54, .4), .009, 120, ['chest']), R(head, PLATE, (-.4, 2.78, -.28), (.4, 3.64, .52), .0135, 1700, ['head'], hp), R(eyes, GLOW, (-.24, 3.12, .28), (.24, 3.3, .42), .012, 160, ['head']), R(teeth, TOOTH, (-.2, 2.93, .1), (.2, 3.07, .38), .009, 260, ['head']), R(hair, HORN, (-.54, 2.84, -.42), (.54, 3.98, .36), .0185, 1300, ['head']), R(cap, PLATE, (-.42, 3.4, -.1), (.42, 3.86, .5), .015, 500, ['head']), R(cross, GLOW2, (-.12, 3.5, .28), (.12, 3.84, .56), .009, 160, ['head']), R(pipes, STEEL, (-.8, 2.2, -.7), (.8, 3.68, -.12), .018, 900, ['chest']), R(arms, STEEL, (-1.5, 1.6, -.4), (1.5, 3.72, .86), .0185, 1900, ['armL', 'foreL', 'armR', 'foreR', 'upL', 'ufoL', 'upR', 'ufoR'], ap_), R(puffs, PLATE, (-.82, 2.34, -.28), (.82, 2.82, .24), .021, 420, ['chest', 'armL', 'armR']), R(hands, PLATE, (-1.62, 1.6, .02), (1.62, 4.0, 1.28), .0155, 1900, ['handL', 'handR', 'uhaL', 'uhaR']), R(bow, GLOW2, (-.28, 2.62, .24), (.28, 2.82, .43), .012, 260, ['chest'])]

@creature
def conductor():  # the nail orchestra: a jester with a brass horn for a throat and nails for a crown
    B = sided([('hips', None, (0, 1.5, 0), (0, 1.75, 0)), ('chest', 'hips', (0, 1.95, 0), (0, 2.5, 0)), ('head', 'chest', (0, 2.75, .08), (0, 3.2, .1)), ('jaw', 'head', (0, 2.92, .1), (0, 2.76, .4)), ('hatL', 'head', (.2, 3.42, 0), (.75, 3.55, .05)), ('hatR', 'head', (-.2, 3.42, 0), (-.75, 3.55, .05)), ('hatC', 'head', (0, 3.5, -.05), (0, 4.05, -.35)), ('arm*', 'chest', (.38, 2.5, 0)), ('fore*', 'arm*', (.95, 2.2, .1)), ('hand*', 'fore*', (1.2, 2.55, .5), (1.24, 2.7, .75)), ('leg*', 'hips', (.18, 1.45, 0)), ('shin*', 'leg*', (.34, .85, .12)), ('foot*', 'shin*', (.3, .16, 0), (.36, .1, .4)), ('drum', 'chest', (0, 2.05, -.55), (0, 2.05, -.7))])
    def suit(P): M = mir(P); return union([ell(P, (0, 2.28, 0), (.36, .4, .27)), ell(P, (0, 1.72, 0), (.27, .3, .24)), tube(M, [(.3, 2.5, 0), (.95, 2.2, .1), (1.18, 2.5, .46)], [.15, .105, .085]), tube(M, [(.15, 1.5, 0), (.34, .85, .12), (.3, .22, 0)], [.17, .11, .075])], .07)
    def sp(v, pal): up = v[:, 1] > 1.72; r = v[:, 0] > 0; pal[r == up] = GLOW2; pal[r != up] = MANE; return pal
    dia = lambda P: strip(suit(P), np.minimum.reduce([np.abs(P[:, 0]) * 1.1 + np.abs(P[:, 1] - y) * .62 - .1 for y in (1.98, 2.24, 2.5)] + [np.where(P[:, 2] > 0, 9., 9.)]) + 9. * (P[:, 2] < 0), .014)
    def ruff(P): a = np.arctan2(P[:, 0], P[:, 2]); r = np.hypot(P[:, 0], P[:, 2]); return smax(np.abs(P[:, 1] - 2.68 + .35 * (r - .2) - .045 * np.sin(a * 13)) - .03, r - .5, .02)
    def coat(P): d = robe(P, [(2.62, .36, .28, 0), (2.2, .41, .33, 0), (1.85, .37, .31, 0), (1.5, .55, .5, -.05), (.75, .74, .68, -.12)], 6, .1, .5, 4, 2.2); d = shell(d, .05); f = np.abs(P[:, 0]) - .13 - .42 * np.maximum(2.4 - P[:, 1], 0); return smax(d, -smax(f, -P[:, 2], .02), .02)
    def piping(P): d = robe(P, [(2.62, .36, .28, 0), (2.2, .41, .33, 0), (1.85, .37, .31, 0), (1.5, .55, .5, -.05), (.75, .74, .68, -.12)], 6, .1, .5, 4, 2.2); return strip(d + .012, np.maximum(np.abs(np.abs(P[:, 0]) - .155 - .42 * np.maximum(2.4 - P[:, 1], 0)) - .026, .02 - P[:, 2]), .036)
    def head(P):
        M = mir(P); d = union([ell(P, (0, 3.18, .1), (.32, .34, .3)), ell(P, (0, 3.0, .22), (.24, .16, .2))], .06); d = smin(d, tube(P, [(0, 3.14, .36), (0, 3.1, .58), (0, 3.0, .72)], [.07, .05, .012]), .03); d = smax(d, -ell(loc(M, (.13, 3.22, .4), 0, .3, -.5), (0, 0, 0), (.1, .055, .12)), .01); return smax(d, 2.945 + 1.7 * P[:, 0] ** 2 * (np.abs(P[:, 0]) < .3) - P[:, 1] - 9 * (P[:, 2] < .05), .012)
    def hp(v, pal): x = np.abs(v[:, 0]); y = v[:, 1]; pal[(np.abs(x - .13) < .02) & (((y > 3.3) & (y < 3.44)) | ((y < 3.15) & (y > 3.02)))] = GLOW2; return pal
    eyes = lambda P: ell(mir(P), (.13, 3.215, .315), (.095, .06, .05))
    def jaw(P): return smax(smin(ell(P, (0, 2.9, .22), (.23, .14, .22)), ell(P, (0, 2.84, .4), (.09, .07, .07)), .05), P[:, 1] - 2.915 - 1.7 * P[:, 0] ** 2, .012)
    def teeth(P):
        d = None; M = mir(P)
        for i in range(5): x = .025 + i * .043; z = .385 - 1.9 * x * x; y = 2.925 + 1.7 * x * x; e = np.minimum(box(M, (x, y + .024, z), (.018, .034, .02), .006), box(M, (x, y - .04, z - .01), (.018, .028, .02), .006)); d = e if d is None else np.minimum(d, e)
        return d
    def hat(P):
        M = mir(P); cap = smax(ell(P, (0, 3.36, .06), (.36, .28, .33)), 3.3 - P[:, 1] + .0, .03); s = tube(M, [(.12, 3.46, .04), (.4, 3.74, .0), (.72, 3.66, .02), (.8, 3.38, .06)], [.2, .15, .09, .03]); c = tube(P, [(0, 3.5, 0), (0, 3.86, -.1), (0, 4.1, -.36), (0, 4.0, -.62)], [.2, .14, .08, .03]); return smin(smin(cap, s, .05), c, .05)
    htp = lambda v, pal: np.where(v[:, 0] > .015, GLOW2, np.where(v[:, 1] < 3.38, TRIM, pal)).astype(np.uint8)
    bells = lambda P: np.minimum(ell(mir(P), (.81, 3.3, .07), (.085, .085, .085)), np.minimum(ell(P, (0, 3.95, -.68), (.085, .085, .085)), torus(P, (0, 3.33, .06), .34, .04, 1, .93)))
    def horn(P):  # the brass on the back
        M = mir(P); r = lambda q: np.hypot(q[:, 0], q[:, 1]); d = tube(M, [(.12, 2.1, -.3), (.5, 2.5, -.5), (.62, 3.0, -.45), (.95, 3.35, -.25)], [.05, .06, .07, .1]); q = loc(M, (1.02, 3.42, -.2), .25, .55, 0); rr = np.hypot(q[:, 0], q[:, 1]); be = smax(np.abs(rr - .1 - .55 * np.clip(q[:, 2] + .12, 0, 1) ** 1.6) - .018, np.abs(q[:, 2] - .1) - .24, .01); return np.minimum(d, be)
    drum = lambda P: smax(np.hypot(P[:, 0], P[:, 1] - 2.0) - .52, np.abs(P[:, 2] + .52) - .16, .03)
    dp = lambda v, pal: np.where(np.abs(np.abs(v[:, 2] + .52) - .13) < .035, TRIM, np.where(np.hypot(v[:, 0], v[:, 1] - 2.0) < .46, PLATE, pal)).astype(np.uint8)
    def hands(P): M = mir(P); return smin(ell(M, (1.2, 2.58, .52), (.1, .1, .1)), claws(M, (1.2, 2.6, .54), [(1.05, 2.82, .74), (1.15, 2.9, .8), (1.27, 2.9, .78), (1.38, 2.78, .7)], .045, .3), .02)
    baton = lambda P: np.minimum(cone(P, (-1.22, 2.5, .55), (-1.12, 3.1, 1.25), .035, .014), ell(P, (-1.23, 2.46, .5), (.06, .06, .06)))
    def nails(P):
        d = None; M = mir(P)
        for x, y, z, X, Y, Z in ((.3, 2.62, 0, .5, 2.98, -.02), (.42, 2.58, .06, .7, 2.86, .1), (.42, 2.56, -.1, .72, 2.8, -.2), (.95, 2.12, .1, 1.05, 1.86, .1), (.36, .9, .2, .42, .98, .44)):
            a, b = np.array((x, y, z)), np.array((X, Y, Z)); u = (b - a) / np.linalg.norm(b - a); e = np.minimum(cone(M, tuple(a), tuple(b), .034, .034), cone(M, tuple(b), tuple(b + u * .03), .075, .075)); d = e if d is None else np.minimum(d, e)
        return d
    shoes = lambda P: tube(mir(P), [(.3, .1, -.08), (.35, .1, .3), (.38, .16, .58), (.38, .34, .62)], [.1, .11, .06, .03])
    return B, [R(suit, BODY, (-1.36, .1, -.34), (1.36, 2.78, .62), .0195, 2400, ['hips', 'chest', 'armL', 'foreL', 'armR', 'foreR', 'legL', 'shinL', 'legR', 'shinR'], sp), R(dia, BODY, (-.14, 1.76, 0), (.14, 2.72, .36), .0105, 420, ['chest', 'hips']), R(coat, CLOTH, (-.86, .7, -.9), (.86, 2.68, .64), .019, 2400, ['chest', 'hips']), R(piping, TRIM, (-.74, 1.2, 0), (.74, 2.66, .6), .0135, 800, ['chest', 'hips']), R(ruff, PLATE, (-.56, 2.44, -.56), (.56, 2.84, .56), .015, 1000, ['chest']), R(head, PLATE, (-.38, 2.8, -.24), (.38, 3.56, .78), .0125, 1500, ['head'], hp), R(eyes, GLOW, (-.26, 3.13, .24), (.26, 3.3, .38), .011, 150, ['head']), R(jaw, PLATE, (-.28, 2.72, -.04), (.28, 3.08, .5), .0125, 480, ['jaw']), R(teeth, TOOTH, (-.24, 2.84, .24), (.24, 3.06, .43), .0085, 500, ['head', 'jaw']), R(hat, CLOTH_D, (-.88, 3.24, -.74), (.88, 4.22, .44), .0185, 1500, ['head', 'hatL', 'hatR', 'hatC'], htp), R(bells, TRIM, (-.92, 3.2, -.8), (.92, 4.06, .44), .0145, 700, ['hatL', 'hatR', 'hatC', 'head']), R(horn, TRIM, (-1.62, 2.0, -.8), (1.62, 4.0, .34), .0165, 2000, ['chest']), R(drum, GLOW2, (-.58, 1.42, -.74), (.58, 2.58, -.3), .021, 560, ['drum'], dp), R(hands, PLATE, (-1.46, 2.44, .38), (1.46, 2.98, .88), .011, 900, ['handL', 'handR']), R(baton, WOOD, (-1.32, 2.36, .4), (-1.04, 3.14, 1.3), .0115, 260, ['handR']), R(nails, STEEL, (-1.16, .82, -.3), (1.16, 3.1, .54), .0135, 900, ['chest', 'foreL', 'foreR', 'shinL', 'shinR']), R(shoes, GLOW2, (-.54, 0, -.22), (.54, .4, .7), .016, 460, ['footL', 'footR'])]

@creature
def crow():  # the iron raven: plate feathers, an empty cage in its chest with the door open
    B = sided([('body', None, (0, 1.75, -.1), (0, 2.1, 0)), ('neck', 'body', (0, 2.35, .25)), ('head', 'neck', (0, 2.85, .45), (0, 2.9, 1.2)), ('beak', 'head', (0, 2.78, .75), (0, 2.65, 1.3)), ('wing*', 'body', (.45, 2.3, -.1)), ('wm*', 'wing*', (1.3, 2.75, -.25)), ('wt*', 'wm*', (2.05, 2.3, -.35), (2.5, 1.5, -.45)), ('leg*', 'body', (.3, 1.25, -.1)), ('shin*', 'leg*', (.38, .78, -.2)), ('foot*', 'shin*', (.38, .12, .05), (.38, .05, .3)), ('tail', 'body', (0, 1.5, -.55), (0, 1.0, -1.5)), ('door', 'body', (-.27, 1.85, .52), (.0, 1.85, .55))])
    def body(P):
        M = mir(P); d = union([ell(loc(P, (0, 1.8, -.12), .35), (0, 0, 0), (.52, .68, .5)), tube(P, [(0, 2.2, .1), (0, 2.58, .32), (0, 2.85, .48)], [.34, .24, .22]), tube(M, [(.28, 1.4, -.1), (.38, .78, -.2)], [.22, .1])], .12); return smax(d, -ell(P, (0, 1.84, .46), (.34, .42, .32)), .03)
    def feath(P):  # ruffled collar and breast
        d = None; M = mir(P)
        for i, (y, r, n, L) in enumerate(((2.62, .24, 4, .3), (2.38, .33, 5, .34), (1.34, .46, 5, .36))):
            for k in range(n):
                a = (k + .5 * (i % 2)) / n * 2.9 + .12; x, z = r * math.sin(a), r * math.cos(a) + (.3 if i == 0 else .14 if i == 1 else -.1)
                e = tube(M, [(x * .9, y, z * .95), (x * 1.35, y - L * .4, z + .16 * math.cos(a)), (x * 1.45, y - L, z + .2 * math.cos(a))], [.1, .085, .008], 3); d = e if d is None else np.minimum(d, e)
        return d
    def head(P):
        M = mir(P); d = union([ell(P, (0, 2.9, .52), (.24, .22, .28)), tube(P, [(0, 2.92, .66), (0, 2.93, .95), (0, 2.78, 1.28), (0, 2.6, 1.42)], [.16, .13, .07, .008])], .04); return smax(d, 2.8 - P[:, 1] - .9 * np.maximum(P[:, 2] - 1.02, 0), .02)
    hp = lambda v, pal: np.where(v[:, 2] > .74, HORN, pal).astype(np.uint8)
    beak = lambda P: smax(tube(P, [(0, 2.79, .5), (0, 2.77, .9), (0, 2.7, 1.2)], [.14, .1, .02]), P[:, 1] - 2.79, .015)
    def helm(P): M = mir(P); d = smax(ell(P, (0, 2.95, .54), (.28, .22, .32)), 2.93 - .35 * np.maximum(P[:, 2] - .6, 0) - P[:, 1], .02); d = smax(d, -ell(M, (.2, 2.95, .72), (.1, .055, .12)), .015); return d
    def crown(P):
        d = torus(P, (0, 3.1, .45), .2, .03, 1, 1.1, -.12)
        for k in range(7): a = k / 7 * 6.283; x, z = .2 * math.sin(a), .22 * math.cos(a); d = np.minimum(d, cone(P, (x, 3.1, .45 + z), (x * 1.35, 3.36 + .1 * math.cos(a) * -1, .4 + z * 1.3), .04, .005))
        return d
    eyes = lambda P: ell(mir(P), (.185, 2.94, .74), (.05, .045, .07))
    def cage(P):
        d = np.minimum(torus(P, (0, 1.5, .36), .3, .03, 1, .75), torus(P, (0, 2.18, .36), .26, .03, 1, .75))
        for k in range(8):
            a = k / 8 * 6.283 + .39
            if abs(math.sin(a)) < .5 and math.cos(a) > 0: continue
            d = np.minimum(d, tube(P, [(.3 * math.sin(a), 1.5, .36 + .225 * math.cos(a)), (.36 * math.sin(a), 1.85, .36 + .27 * math.cos(a)), (.26 * math.sin(a), 2.18, .36 + .195 * math.cos(a))], [.02] * 3, 3))
        return d
    def door(P):
        q = loc(P, (-.27, 1.84, .54), 0, .9); d = np.minimum(np.minimum(cone(q, (0, -.28, 0), (0, .28, 0), .02, .02), cone(q, (.4, -.26, 0), (.4, .26, 0), .02, .02)), np.minimum(cone(q, (0, .27, 0), (.4, .25, 0), .02, .02), cone(q, (0, -.27, 0), (.4, -.25, 0), .02, .02))); return np.minimum(d, np.minimum(cone(q, (.13, -.26, 0), (.13, .26, 0), .016, .016), cone(q, (.27, -.26, 0), (.27, .26, 0), .016, .016)))
    heart = lambda P: ell(P, (0, 1.8, .34), (.11, .14, .1))
    FE = [((.7 + i * .22, 2.5 + .2 * math.sin(i * .55), -.16 - i * .025), (.62 + i * .3, 1.35 - .1 * math.sin(i * .7) + .03 * i, -.42 - i * .02)) for i in range(6)] + [((1.95 + i * .06, 2.42 - i * .1, -.33), (2.36 + i * .1, 1.42 + i * .22, -.46)) for i in range(3)]
    def quill(M, a, b, w, th):
        a, b = np.array(a), np.array(b); L = np.linalg.norm(b - a); u = (b - a) / L; s = np.cross(u, (0, 0, 1.)); s /= np.linalg.norm(s); f = np.cross(s, u); q = M - a.astype(np.float32); x, y, z = q @ s.astype(np.float32), q @ u.astype(np.float32), q @ f.astype(np.float32); pts = [(-w * .5, 0), (w * .5, 0), (w, L * .45), (w * .8, L * .8), (0, L), (-w * .7, L * .8), (-w, L * .45)]; return smax(poly2(x, y, pts), np.abs(z + .3 * x * x) - th * (1 - .5 * np.clip(y / L, 0, 1)), .01) * .85
    def wings(P):
        M = mir(P); d = None
        for a, b in FE: e = quill(M, a, b, .15, .024); d = e if d is None else np.minimum(d, e)
        return d
    def covert(P):
        M = mir(P); d = None
        for i in range(6): t = i / 5; e = quill(M, (.55 + t * 1.45, 2.48 + .3 * math.sin(t * 2.5), -.12 - .2 * t), (.6 + t * 1.6, 1.86 + .22 * math.sin(t * 2.5), -.22 - .2 * t), .15, .03); d = e if d is None else np.minimum(d, e)
        return d
    arm = lambda P: np.minimum(tube(mir(P), [(.38, 2.3, -.05), (.85, 2.68, -.14), (1.3, 2.78, -.22), (1.75, 2.62, -.3), (2.08, 2.3, -.34)], [.17, .13, .11, .085, .05]), claws(mir(P), (1.34, 2.82, -.2), [(1.3, 3.08, .0), (1.44, 3.06, -.04)], .05, .1))
    def tail(P):
        d = None; M = mir(P)
        for i, x in enumerate((0, .22, .42)): e = quill(M, (x * .5, 1.5, -.5), (x * 1.5, .75 + i * .12, -1.45 + i * .12), .15, .026); d = e if d is None else np.minimum(d, e)
        return d
    def feet(P): M = mir(P); return np.minimum(tube(M, [(.38, .82, -.2), (.38, .45, -.08), (.38, .14, .04)], [.075, .055, .06]), claws(M, (.38, .13, .05), [(.24, .02, .4), (.39, .02, .48), (.54, .02, .38), (.38, .02, -.26)], .055, .12))
    return B, [R(body, BODY, (-.66, .7, -.8), (.66, 3.06, .66), .0235, 1700, ['body', 'neck', 'legL', 'legR']), R(feath, CLOTH, (-.86, .86, -.6), (.86, 2.72, .82), .0195, 2000, ['body', 'neck']), R(head, BODY, (-.3, 2.6, .18), (.3, 3.14, 1.48), .0165, 900, ['head'], hp), R(beak, HORN, (-.2, 2.6, .34), (.2, 2.86, 1.26), .0155, 260, ['beak']), R(helm, PLATE, (-.32, 2.7, .18), (.32, 3.2, .9), .0155, 700, ['head']), R(crown, TRIM, (-.34, 3.0, .08), (.34, 3.52, .84), .013, 620, ['head']), R(eyes, GLOW, (-.25, 2.88, .66), (.25, 3.0, .83), .0125, 130, ['head']), R(cage, TRIM, (-.42, 1.42, .04), (.42, 2.26, .7), .0125, 1100, ['body']), R(door, TRIM, (-.36, 1.5, .1), (.2, 2.18, 1.0), .0125, 420, ['door']), R(heart, GLOW, (-.13, 1.64, .22), (.13, 1.96, .46), .016, 140, ['body']),
               R(wings, STEEL_D, (-2.68, 1.1, -.62), (2.68, 2.86, .02), .0205, 3000, ['wingL', 'wmL', 'wtL', 'wingR', 'wmR', 'wtR']), R(covert, CLOTH, (-2.3, 1.74, -.54), (2.3, 2.9, .06), .0205, 1300, ['wingL', 'wmL', 'wtL', 'wingR', 'wmR', 'wtR']), R(arm, BODY, (-2.16, 2.1, -.44), (2.16, 3.12, .16), .0195, 1000, ['wingL', 'wmL', 'wtL', 'wingR', 'wmR', 'wtR']), R(tail, STEEL_D, (-.82, .66, -1.52), (.82, 1.62, -.4), .0205, 600, ['tail']), R(feet, HORN, (-.6, 0, -.32), (.6, .9, .52), .0165, 620, ['shinL', 'footL', 'shinR', 'footR'])]

@creature
def council():  # the plaster council: one body of mailboxes, three heads, none agreeing
    B = sided([('hips', None, (0, .9, 0), (0, 1.2, 0)), ('chest', 'hips', (0, 1.4, 0), (0, 2.3, 0)), ('headM', 'chest', (0, 2.72, .12), (0, 3.3, .2)), ('head*', 'chest', (.62, 2.6, .08), (.98, 3.0, .2)), ('jawM', 'headM', (0, 2.92, .22), (0, 2.8, .5)), ('arm*', 'chest', (.95, 2.35, 0)), ('fore*', 'arm*', (1.42, 1.7, .08)), ('hand*', 'fore*', (1.42, 1.05, .35), (1.42, .75, .5)), ('leg*', 'hips', (.42, .85, 0)), ('foot*', 'leg*', (.46, .25, .05), (.48, .1, .3)), ('flapL', 'chest', (.55, 1.72, .5), (.55, 1.55, .55)), ('flapM', 'chest', (0, 1.72, .53), (0, 1.55, .58)), ('flapR', 'chest', (-.55, 1.72, .5), (-.55, 1.55, .55))])
    n = lambda P: .018 * np.sin(P[:, 0] * 9 + 1) * np.sin(P[:, 1] * 8) * np.sin(P[:, 2] * 10 + 2)
    def core(P): M = mir(P); return union([ell(P, (0, 1.75, -.05), (.85, .75, .42)), ell(P, (0, 1.05, 0), (.5, .35, .34)), tube(M, [(.8, 2.3, 0), (1.42, 1.7, .08), (1.42, 1.1, .33)], [.24, .17, .17]), tube(M, [(.38, .95, 0), (.46, .2, .03)], [.25, .21]), tube(P, [(0, 2.3, 0), (0, 2.75, .12)], [.24, .17]), tube(M, [(.45, 2.25, 0), (.66, 2.62, .08), (.82, 2.76, .12)], [.22, .15, .13])], .1)
    def plate(P):
        M = mir(P); d = box(P, (0, 1.75, .0), (.98, .72, .45), .16); d = smax(d, -box(M, (.55, 1.7, .5), (.22, .42, .12), .04), .02); d = smax(d, -box(P, (0, 1.7, .5), (.22, .42, .12), .04), .02); sh = ell(M, (1.05, 2.42, 0), (.4, .33, .38)); sh = smax(sh, 2.24 - .14 * np.abs(np.sin(M[:, 0] * 7)) - M[:, 1], .03); d = np.minimum(d, sh); fa = tube(M, [(1.42, 1.62, .1), (1.42, 1.1, .33)], [.23, .3]); d = np.minimum(d, fa); d = np.minimum(d, box(P, (0, 1.05, 0), (.58, .1, .4), .06)); d = np.minimum(d, box(M, (.48, .16, .1), (.27, .16, .36), .1)); s = np.abs(np.sin(P[:, 0] * 4 + 1.3 * np.sin(P[:, 1] * 4)) + np.sin(P[:, 1] * 3.6 + 1.7 * np.sin(P[:, 2] * 3 + P[:, 0] * 2))); return d + n(P) + .035 * np.clip(1 - s / .08, 0, 1)
    doors = lambda P: np.minimum(box(mir(P), (.55, 1.7, .4), (.2, .4, .05), .03), box(P, (0, 1.7, .4), (.2, .4, .05), .03))
    dp = lambda v, pal: np.where(v[:, 0] > .3, GLOW, np.where(v[:, 0] < -.3, MANE, pal)).astype(np.uint8)
    flaps = lambda P: np.minimum(box(mir(P), (.55, 1.64, .49), (.16, .075, .03), .02), box(P, (0, 1.64, .49), (.16, .075, .03), .02))
    slots = lambda P: np.minimum(np.minimum(*[box(P, (x, 1.96, .46), (.1, .02, .03), .01) for x in (-.55, .55)]), np.minimum(box(P, (0, 1.96, .46), (.1, .02, .03), .01), torus(P, (0, 1.05, 0), .66, .035, 1, .72)))
    def face(q, k):  # q: head space, 1 unit = half a head
        M = mir(q); d = smin(ell(q, (0, .1, 0), (.3, .32, .28)), box(q, (0, -.14, .07), (.2, .12, .17), .08), .06); d = smin(d, box(loc(M, (.12, .16, .26), 0, 0, (-.35, .35, -.1)[k]), (0, 0, 0), (.13, .035, .05), .03), .03); d = smin(d, cone(q, (0, .08, .27), (0, -.05, .34), .035, .055), .02); return smax(d, -ell(M, (.12, .075, .27), (.075, .045, .07)), .01)
    HM = lambda P: loc(P, (0, 3.05, .18), .05); HL = lambda P: loc(P, (.92, 2.88, .16), .08, .35, -.28); HR = lambda P: loc(P, (-.92, 2.88, .16), .08, -.35, .28)
    heads = lambda P: np.minimum(face(HM(P) / 1.15, 0) * 1.15, np.minimum(face(HL(P), 1), face(HR(P), 2))) + n(P) * .5
    mouths = lambda P: np.minimum(ell(HM(P), (0, -.17, .27), (.13, .06, .06)), np.minimum(ell(HL(P), (0, -.15, .23), (.05, .06, .05)), box(HR(P), (0, -.15, .235), (.12, .014, .03), .008)))
    eyes = lambda P: np.minimum(ell(mir(HM(P)), (.138, .086, .235), (.075, .045, .05)), np.minimum(ell(mir(HL(P)), (.12, .075, .2), (.065, .045, .04)), ell(mir(HR(P)), (.12, .075, .2), (.065, .03, .04))))
    def crowns(P):
        d = None
        for H, s in ((HM, 1.15), (HL, 1), (HR, 1)):
            q = H(P) / s; e = smax(np.abs(np.hypot(q[:, 0], q[:, 2]) - .24) - .03, np.abs(q[:, 1] - .36) - .045, .01)
            for k in range(6): a = k / 6 * 6.283 + .5; e = np.minimum(e, cone(q, (.24 * math.sin(a), .38, .24 * math.cos(a)), (.28 * math.sin(a), .55, .28 * math.cos(a)), .045, .006))
            d = e * s if d is None else np.minimum(d, e * s)
        return d
    def fists(P):
        M = mir(P); d = box(M, (1.42, .88, .42), (.23, .21, .24), .1)
        for k in range(4): d = smin(d, box(M, (1.4, .7, .25 + k * .115), (.18, .11, .055), .04), .02)
        return d + n(P)
    paper = lambda P: np.minimum(slab(loc(P, (.55, 1.42, .52), -.3), [(-.13, -.2), (.13, -.2), (.13, .14), (-.13, .14)], .008, .6), np.minimum(slab(loc(P, (0, 1.36, .54), -.25, 0, .15), [(-.14, -.24), (.12, -.2), (.14, .14), (-.13, .14)], .008, .6), slab(loc(P, (-.56, 1.44, .52), -.3, 0, -.1), [(-.12, -.16), (.13, -.2), (.13, .14), (-.13, .14)], .008, .6)))
    allb = ['hips', 'chest', 'armL', 'armR', 'foreL', 'foreR', 'legL', 'legR', 'footL', 'footR']
    return B, [R(core, BODY, (-1.7, 0, -.52), (1.7, 2.96, .56), .032, 1500, allb), R(plate, PLATE, (-1.86, 0, -.54), (1.86, 2.86, .72), .0265, 4600, allb), R(doors, GLOW2, (-.8, 1.24, .3), (.8, 2.16, .5), .019, 600, ['chest'], dp), R(flaps, TRIM, (-.76, 1.52, .42), (.76, 1.76, .56), .0135, 420, ['flapL', 'flapM', 'flapR']), R(slots, TRIM, (-.76, .98, -.54), (.76, 2.02, .56), .0145, 520, ['chest', 'hips']), R(heads, PLATE, (-1.32, 2.5, -.2), (1.32, 3.52, .66), .017, 2600, ['headM', 'headL', 'headR']), R(mouths, MOUTH, (-1.2, 2.66, .28), (1.2, 2.94, .58), .012, 300, ['headM', 'headL', 'headR']), R(eyes, GLOW, (-1.2, 2.86, .24), (1.2, 3.24, .52), .012, 420, ['headM', 'headL', 'headR']), R(crowns, TRIM, (-1.42, 3.04, -.22), (1.42, 3.78, .62), .0145, 1900, ['headM', 'headL', 'headR']), R(fists, PLATE, (-1.74, .5, .1), (1.74, 1.18, .8), .022, 1200, ['handL', 'handR']), R(paper, PAPER, (-.76, 1.06, .4), (.76, 1.64, .7), .0105, 600, ['flapL', 'flapM', 'flapR'])]

@creature
def titan():  # the echo wall: a stone face as big as a house front, and two hands that belong to it
    B = sided([('face', None, (0, 1.9, 0), (0, 2.8, 0)), ('jaw', 'face', (0, 1.35, .1), (0, .8, .5)), ('brow*', 'face', (.42, 2.35, .5), (.8, 2.4, .4)), ('hand*', None, (1.85, 1.3, .5), (1.85, 1.9, .55)), ('f1*', 'hand*', (1.62, 1.75, .55), (1.55, 2.2, .75)), ('f2*', 'hand*', (1.82, 1.8, .55), (1.8, 2.32, .75)), ('f3*', 'hand*', (2.02, 1.76, .55), (2.05, 2.24, .75)), ('th*', 'hand*', (1.55, 1.35, .6), (1.35, 1.6, .85))])
    n = lambda P: .03 * np.sin(P[:, 0] * 4 + 1) * np.sin(P[:, 1] * 5) + .015 * np.sin(P[:, 0] * 11) * np.sin(P[:, 1] * 12 + 1)
    def brick(P): row = np.floor(P[:, 1] / .3); u = np.abs(((P[:, 0] / .62 + .5 * (row % 2)) % 1) - .5) * .62; w = np.abs((P[:, 1] / .3) % 1 - .5) * .3; return .02 * np.clip(1 - np.minimum(.31 - u, .15 - w) / .02, 0, 1)
    def wall(P): e = .12 * np.sin(P[:, 1] * 3.1) + .07 * np.sin(P[:, 1] * 9 + (P[:, 0] > 0) * 2); d = smax(np.abs(P[:, 0]) - 1.18 - e, smax(np.abs(P[:, 2] + .12) - .22, np.maximum(P[:, 1] - 3.25 - .18 * np.sin(P[:, 0] * 5) - .1 * np.sin(P[:, 0] * 11), .02 - P[:, 1]), .04), .05); return d + brick(P)
    wp = lambda v, pal: np.where(np.sin(np.floor(v[:, 1] / .3) * 12.9 + np.floor(v[:, 0] / .62 + .5 * (np.floor(v[:, 1] / .3) % 2)) * 7.7) > .7, CLOTH, pal).astype(np.uint8)
    def face(P):
        M = mir(P); d = union([ell(P, (0, 2.25, .12), (.82, .8, .5)), ell(M, (.45, 1.75, .34), (.3, .26, .24)), ell(P, (0, 1.62, .4), (.42, .26, .3))], .14); nose = union([tube(P, [(0, 2.35, .5), (0, 1.95, .82), (0, 1.82, .82)], [.11, .15, .13]), ell(M, (.12, 1.84, .7), (.1, .08, .1))], .05); d = smin(d, nose, .06); d = smax(d, -ell(loc(M, (.36, 2.14, .58), 0, .25, -.12), (0, 0, 0), (.22, .13, .22)), .03); d = smax(d, 1.5 + .07 * np.cos(P[:, 0] * 5) - P[:, 1], .03); s = np.abs(P[:, 0] - .28 - .12 * np.sin(P[:, 1] * 9)) + .5 * np.maximum(2.35 - P[:, 1], 0); return d + n(P) * .5 + .05 * np.clip(1 - s / .035, 0, 1)
    def jaw(P): M = mir(P); d = smax(union([ell(P, (0, 1.18, .3), (.56, .36, .36)), ell(P, (0, .95, .5), (.28, .2, .2)), ell(M, (.5, 1.35, .1), (.24, .3, .26))], .1), P[:, 1] - 1.36 - .07 * np.cos(P[:, 0] * 5), .03); return d
    brows = lambda P: tube(mir(P), [(.12, 2.3, .66), (.4, 2.42, .62), (.78, 2.36, .36)], [.1, .115, .05]) + n(P) * .5
    eyes = lambda P: ell(mir(P), (.36, 2.14, .45), (.2, .12, .1))
    mouth = lambda P: ell(P, (0, 1.4, .34), (.46, .17, .26))
    def rings(P):  # the echo itself, hanging in the open mouth
        q = P - V(0, 1.4, .66); r = np.hypot(q[:, 0], q[:, 1] * 2.2); return np.minimum(smax(np.abs(r - .12) - .02, np.abs(q[:, 2]) - .02, .01), smax(np.abs(r - .26) - .02, np.abs(q[:, 2] + .04) - .02, .01)) * .6
    def hands(P):
        M = mir(P); d = union([ell(M, (1.84, 1.45, .5), (.34, .36, .17)), cone(M, (1.84, 1.2, .46), (1.84, .92, .42), .24, .19)], .08)
        for x, X, L in ((1.62, 1.54, 2.2), (1.82, 1.8, 2.34), (2.02, 2.06, 2.24)): d = smin(d, tube(M, [(x, 1.68, .52), ((x + X) / 2, (1.75 + L) / 2 + .05, .56), (X, L, .74)], [.125, .11, .07]), .03)
        d = smin(d, tube(M, [(1.6, 1.34, .55), (1.42, 1.5, .7), (1.34, 1.68, .86)], [.13, .11, .07]), .05); return d + n(P) * .6
    cuffs = lambda P: np.minimum(torus(mir(P), (1.84, .98, .43), .23, .05), torus(mir(P), (1.84, .84, .42), .2, .035))
    crown = lambda P: np.minimum(np.minimum(*[box(P, (x, 3.3, -.1), (.13, .2, .2), .04) for x in (-.55, .55)]), np.minimum(box(P, (0, 3.38, -.1), (.16, .26, .2), .04), box(P, (0, 3.12, -.1), (.9, .06, .27), .03)))
    ivy = lambda P: np.minimum(tube(P, [(-1.1, .3, .12), (-1.0, .9, .16), (-1.15, 1.5, .16), (-.95, 2.1, .14), (-1.08, 2.7, .14)], [.045, .04, .04, .035, .02]), np.minimum.reduce([ell(P, (-1.05 + .16 * math.sin(i * 2.1), .4 + i * .26, .2), (.11, .085, .04)) for i in range(9)]))
    return B, [R(wall, STEEL_D, (-1.42, 0, -.4), (1.42, 3.56, .16), .0285, 2600, ['face'], wp), R(face, PLATE, (-.96, 1.3, -.2), (.96, 3.14, 1.04), .0225, 3000, ['face']), R(jaw, PLATE, (-.84, .7, -.2), (.84, 1.5, .8), .0225, 1100, ['jaw']), R(brows, PLATE, (-.9, 2.16, .26), (.9, 2.58, .82), .02, 460, ['browL', 'browR']), R(eyes, GLOW, (-.6, 2.0, .32), (.6, 2.3, .58), .02, 200, ['face']), R(mouth, MOUTH, (-.5, 1.18, .06), (.5, 1.6, .64), .028, 200, ['face']), R(rings, GLOW2, (-.32, 1.24, .56), (.32, 1.56, .72), .0105, 460, ['jaw']), R(hands, PLATE, (-2.3, .7, .2), (2.3, 2.46, .98), .0215, 2800, ['handL', 'f1L', 'f2L', 'f3L', 'thL', 'handR', 'f1R', 'f2R', 'f3R', 'thR']), R(cuffs, TRIM, (-2.14, .76, .14), (2.14, 1.06, .72), .0185, 520, ['handL', 'handR']), R(crown, TRIM, (-.96, 3.0, -.4), (.96, 3.7, .2), .0205, 420, ['face']), R(ivy, MANE, (-1.4, .2, .04), (-.7, 2.8, .28), .0155, 800, ['face'])]

@creature
def keeper():  # the threshold: a gate knight, half of him stone and half of him not here
    B = sided([('hips', None, (0, 1.5, 0), (0, 1.8, 0)), ('chest', 'hips', (0, 2.0, 0), (0, 2.6, 0)), ('head', 'chest', (0, 2.8, .05), (0, 3.25, .08)), ('arm*', 'chest', (.55, 2.6, 0)), ('fore*', 'arm*', (.95, 2.05, .1)), ('handL', 'foreL', (1.0, 1.55, .5), (1.0, 1.5, .7)), ('handR', 'foreR', (-1.0, 1.65, .5), (-1.0, 1.65, .7)), ('leg*', 'hips', (.26, 1.4, 0)), ('shin*', 'leg*', (.32, .82, .08)), ('foot*', 'shin*', (.32, .2, 0), (.35, .1, .3)), ('cape1', 'chest', (0, 2.45, -.32)), ('cape2', 'cape1', (0, 1.6, -.5)), ('cape3', 'cape2', (0, .85, -.65), (0, .15, -.8))])
    core = lambda P: union([ell(P, (0, 2.25, 0), (.4, .5, .27)), ell(P, (0, 1.62, 0), (.28, .28, .23)), tube(mir(P), [(.5, 2.6, 0), (.95, 2.05, .1), (1.0, 1.6, .48)], [.15, .11, .1]), tube(mir(P), [(.22, 1.5, 0), (.32, .82, .08), (.32, .15, 0)], [.18, .13, .11]), cone(P, (0, 2.6, .02), (0, 2.95, .06), .15, .13)], .07)
    n = lambda P: .012 * np.sin(P[:, 0] * 13 + 1) * np.sin(P[:, 1] * 14) * np.sin(P[:, 2] * 12)
    def armour(P):
        M = mir(P); br = smax(ell(P, (0, 2.32, .02), (.49, .5, .36)), 1.98 + .5 * np.abs(P[:, 0]) * -.4 - P[:, 1], .03); br = smin(br, slab(loc(P, (0, 2.35, .36), .12), [(-.05, -.4), (.05, -.4), (.09, .3), (-.09, .3)], .03), .03)
        pa = smax(ell(M, (.68, 2.68, 0), (.32, .25, .3)), 2.58 - M[:, 1], .02); pb = smax(ell(M, (.76, 2.52, .01), (.25, .22, .25)), 2.42 - M[:, 1], .02); va = smax(tube(M, [(.95, 2.02, .1), (1.0, 1.66, .44)], [.14, .19]), -tube(M, [(.95, 2.12, .05), (.95, 2.0, .1)], [.16, .08]), .02)
        tas = smax(robe(P, [(1.78, .33, .28, 0), (1.35, .5, .42, 0), (1.12, .56, .46, 0)], 8, .06, .12, 8, .2), -robe(P, [(1.74, .28, .23, 0), (1.35, .44, .36, 0), (1.0, .52, .42, 0)], 8, .06, 0, 8, .2), .015); gr = smax(tube(M, [(.32, .84, .1), (.32, .3, .02)], [.17, .15]), .22 - M[:, 1], .02); kn = ell(M, (.32, .86, .18), (.13, .15, .1)); sab = smin(box(M, (.34, .1, .1), (.13, .1, .26), .07), cone(M, (.35, .08, .34), (.36, .06, .5), .07, .02), .03); return np.minimum.reduce([br, pa, pb, va, tas, gr, kn, sab]) + n(P)
    def ap_(v, pal):
        x = np.abs(v[:, 0]); y = v[:, 1]; pal[(np.abs(y - 2.61) < .025) & (x > .45)] = TRIM; pal[(np.abs(y - 2.45) < .02) & (x > .6)] = TRIM; pal[(np.abs(y - 1.76) < .03) & (x < .45)] = TRIM; g = (v[:, 0] < -.02 + .1 * np.sin(y * 5)) & (y > 1.0); q = g & (pal == PLATE); pal[q] = CLOTH; return pal
    def helm(P):
        M = mir(P); d = smin(ell(P, (0, 3.08, .06), (.27, .32, .3)), box(P, (0, 2.95, .14), (.2, .17, .2), .1), .06); d = smin(d, slab(loc(P, (0, 3.06, .1), 0, math.pi / 2), [(-.34, 0), (-.3, .34), (0, .42), (.3, .3), (.36, 0)], .03), .02); slit = np.maximum(np.abs(P[:, 1] - 3.07 - .25 * np.abs(P[:, 0])) - .035, np.maximum(np.abs(P[:, 0]) - .2, .15 - P[:, 2])); d = smax(d, -slit, .01)
        for y in (2.86, 2.92, 2.98): d = smax(d, -np.maximum(np.abs(P[:, 1] - y) - .012, np.maximum(np.abs(np.abs(P[:, 0]) - .1) - .06, .2 - P[:, 2])), .006)
        return d
    hl = lambda v, pal: np.where((v[:, 0] < 0) & (pal == PLATE), CLOTH, pal).astype(np.uint8)
    eyes = lambda P: np.maximum(np.abs(P[:, 1] - 3.07 - .25 * np.abs(P[:, 0])) - .045, np.maximum(np.abs(P[:, 0]) - .21, np.abs(P[:, 2] - .24) - .05))
    wingsH = lambda P: np.minimum.reduce([tube(mir(P), [(.24, 3.12 + i * .06, .05), (.4 + i * .02, 3.3 + i * .1, -.05), (.5 + i * .03, 3.52 + i * .13, -.22 - i * .05)], [.05, .05, .006], 3) for i in range(3)])
    cape = lambda P: smax(shell(robe(P, [(2.62, .46, .33, 0), (2.1, .56, .44, -.04), (1.3, .72, .6, -.16), (.3, .92, .8, -.3)], 7, .1, .45, 5, 1.1), .06), P[:, 2] + .06 - .3 * np.maximum(P[:, 1] - 2.4, 0), .02)
    def halberd(P):
        x = P + V(1.0, 0, -.62); d = cone(x, (0, .1, 0), (0, 3.7, 0), .042, .042); return d
    KEY = [(-.02, -.25), (.32, -.36), (.52, -.2), (.42, 0), (.52, .2), (.32, .36), (-.02, .25)]
    def blade(P): q = loc(P, (-1.0, 3.35, .62), 0, -.5); a = slab(q, KEY, .028); b = slab(q, [(0, -.12), (-.3, -.05), (-.42, .12), (-.26, .1), (0, .14)], .028); c = cone(q, (0, .25, 0), (0, .85, 0), .06, .004); return np.minimum(np.minimum(a, b), c)
    def shield(P): q = loc(P, (1.12, 1.62, .72), -.05, .25); d = slab(q, [(-.45, .62), (0, .74), (.45, .62), (.48, 0), (.28, -.52), (0, -.8), (-.28, -.52), (-.48, 0)], .045, .5); return d
    def srim(P): q = loc(P, (1.12, 1.62, .72), -.05, .25); d = poly2(q[:, 0], q[:, 1], [(-.45, .62), (0, .74), (.45, .62), (.48, 0), (.28, -.52), (0, -.8), (-.28, -.52), (-.48, 0)]); return smax(np.abs(d + .015) - .04, np.abs(q[:, 2] + .5 * q[:, 0] ** 2) - .075, .02) * .8
    arch = lambda P: (lambda q: np.minimum(smax(np.abs(np.where(q[:, 1] > .05, np.hypot(q[:, 0], q[:, 1] - .05), np.abs(q[:, 0])) - .22) - .035, np.maximum(-.42 - q[:, 1], np.abs(q[:, 2] - .02 + .5 * q[:, 0] ** 2) - .06), .01), ell(q, (0, -.05, .02), (.07, .13, .07))))(loc(P, (1.12, 1.62, .72), -.05, .25))
    hands = lambda P: np.minimum(ell(P, (1.0, 1.56, .55), (.12, .11, .13)), smin(ell(P, (-1.0, 1.66, .58), (.12, .13, .13)), box(P, (-1.0, 1.66, .68), (.09, .12, .05), .03), .03))
    return B, [R(core, BODY, (-1.16, 0, -.34), (1.16, 3.02, .64), .024, 1400, [b[0] for b in B if b[0] not in ('head', 'cape1', 'cape2', 'cape3', 'handL', 'handR')]), R(armour, PLATE, (-1.24, 0, -.54), (1.24, 3.0, .74), .0205, 4600, [b[0] for b in B if b[0] not in ('head', 'cape1', 'cape2', 'cape3', 'handL', 'handR')], ap_), R(helm, PLATE, (-.34, 2.66, -.3), (.34, 3.56, .5), .0145, 1300, ['head'], hl), R(eyes, GLOW, (-.23, 3.0, .17), (.23, 3.19, .31), .012, 160, ['head']), R(wingsH, TRIM, (-.64, 3.04, -.42), (.64, 3.96, .14), .0135, 800, ['head']), R(cape, CLOTH_D, (-1.06, .2, -1.24), (1.06, 2.74, .1), .021, 2000, ['cape1', 'cape2', 'cape3']), R(halberd, WOOD, (-1.08, 0, .54), (-.92, 3.78, .7), .016, 260, ['handR']), R(blade, STEEL, (-1.5, 2.9, .2), (-.4, 4.26, 1.0), .0145, 1100, ['handR']), R(shield, STEEL_D, (.5, .74, .3), (1.7, 2.44, 1.0), .0165, 900, ['handL']), R(srim, TRIM, (.44, .7, .26), (1.76, 2.48, 1.04), .0155, 1000, ['handL']), R(arch, GLOW, (.78, 1.1, .56), (1.46, 2.0, .92), .0125, 700, ['handL']), R(hands, STEEL_D, (-1.16, 1.4, .36), (1.16, 1.84, .78), .015, 420, ['handL', 'handR'])]

# ==================== the last five ====================
@creature
def drinker():  # the memory drinker: a glass bell in a porcelain cage, a mourner's mask, and what it drank still lit inside
    B = sided([('root', None, (0, 2.5, 0), (0, 2.6, 0)), ('bell', 'root', (0, 2.6, 0), (0, 3.6, 0)), ('head', 'root', (0, 2.6, .72), (0, 2.45, .98)), ('jaw', 'head', (0, 2.22, .8), (0, 1.98, 1.05)), ('arm*', 'root', (.85, 2.4, .2)), ('fore*', 'arm*', (1.42, 1.95, .4)), ('hand*', 'fore*', (1.32, 1.36, .95), (1.2, 1.15, 1.2)),
               ('fa*', 'root', (.42, 2.3, .3)), ('fb*', 'fa*', (.52, 1.6, .4)), ('fc*', 'fb*', (.42, .95, .28), (.62, .25, .45)), ('ma*', 'root', (.8, 2.3, -.15)), ('mb*', 'ma*', (1.02, 1.6, -.25)), ('mc*', 'mb*', (.86, .9, -.3), (1.12, .15, -.35)), ('ba*', 'root', (.35, 2.3, -.5)), ('bb*', 'ba*', (.46, 1.55, -.75)), ('bc*', 'bb*', (.3, .85, -.8), (.5, .1, -1.0)), ('v1', 'root', (0, 2.3, 0)), ('v2', 'v1', (0, 1.6, 0)), ('v3', 'v2', (0, .95, 0), (0, .35, 0))])
    D = lambda P, g=0: ell(P, (0, 2.55, 0), (1.12 + g, 1.2 + g, 1.08 + g)); A10 = [i * math.pi / 5 for i in range(10)]
    def ribs(P):
        a = np.arctan2(P[:, 0], P[:, 2]); r = np.hypot(P[:, 0], P[:, 2]); y = P[:, 1]; k = np.abs(((a / (2 * math.pi) * 10 + .5) % 1) - .5) / 10 * 2 * math.pi * r
        d = smax(np.abs(D(P)) - .05, k - .04 - .022 * np.clip(y - 2.6, 0, 1), .02); cap = smax(np.abs(D(P, .03)) - .05, 3.55 - .09 * np.cos(a * 10) - y, .02); rim = smax(np.abs(D(P, .02)) - .06, np.abs(y - 2.56 - .06 * np.cos(a * 10)) - .085, .02); return smax(np.minimum(np.minimum(d, cap), rim), 2.46 - y, .02)
    def gold(P):
        d = np.minimum(torus(P, (0, 2.47, 0), 1.13, .042, 1, .965), tube(P, [(0, 3.7, 0), (0, 3.98, 0), (0, 4.34, 0)], [.13, .06, .004])); d = np.minimum(d, torus(P, (0, 3.72, 0), .24, .045))
        for i, a in enumerate(A10):
            s, c = math.sin(a), math.cos(a); d = np.minimum(d, ell(P, (1.17 * s, 2.62, 1.13 * c), (.06, .075, .06)))
            if i % 2 == 0: d = np.minimum(d, tube(P, [(.24 * s, 3.72, .24 * c), (.4 * s, 3.86, .4 * c), (.44 * s, 4.1, .44 * c)], [.05, .04, .004], 3))
        return d
    def petals(P):
        d = None
        for i, a in enumerate(A10):
            if i in (0, 9): continue
            t = a + math.pi / 10; e = slab(loc(P, (1.1 * math.sin(t), 2.47, 1.06 * math.cos(t)), .22, t), [(-.27, .03), (.27, .03), (.25, -.18), (.1, -.36), (0, -.46), (-.1, -.36), (-.25, -.18)], .022, .5); d = e if d is None else np.minimum(d, e)
        return d
    def under(P):
        d = ell(P, (0, 2.42, 0), (1.03, .26, .99)); d = smin(d, tube(P, [(0, 2.5, 0), (.04, 2.78, .02), (0, 2.9, 0)], [.2, .1, .12]), .1)
        for i in range(5): a = i * 1.257 + .3; s, c = math.sin(a), math.cos(a); d = np.minimum(d, tube(P, [(.1 * s, 3.05, .1 * c), (.34 * s, 3.2, .3 * c), (.5 * s, 3.5, .48 * c)], [.05, .028, .02], 3))
        return d
    core = lambda P: ell(P, (0, 3.0, 0), (.27, .3, .25)) + .035 * np.sin(P[:, 0] * 17 + 1) * np.sin(P[:, 1] * 19) * np.sin(P[:, 2] * 16 + 2)
    face0 = lambda P: union([ell(P, (0, 2.58, .98), (.38, .41, .27)), ell(P, (0, 2.32, 1.0), (.27, .27, .23))], .09)
    EY = lambda P, z: loc(mir(P), (.16, 2.55, z), 0, .35, -.32)
    def mask(P):
        M = mir(P); d = smin(face0(P), tube(P, [(0, 2.66, 1.21), (0, 2.46, 1.3), (0, 2.39, 1.26)], [.03, .042, .04]), .03); d = smin(d, tube(M, [(.05, 2.76, 1.19), (.17, 2.73, 1.18), (.33, 2.58, 1.04)], [.03, .042, .018]), .03)
        d = smax(d, -ell(EY(P, 1.2), (0, 0, 0), (.12, .066, .15)), .012); return smax(smax(d, 2.25 + .55 * P[:, 0] ** 2 - P[:, 1], .012), .84 - P[:, 2], .02)
    def mp(v, pal): pal[v[:, 1] > 2.83 - .3 * v[:, 0] ** 2] = CLOTH; pal[(np.abs(v[:, 0]) < .1 - 1.4 * np.maximum(v[:, 1] - 2.25, 0)) & (v[:, 1] < 2.31) & (v[:, 2] > 1.1)] = GLOW2; return pal
    diadem = lambda P: smax(strip(face0(P), np.maximum(np.abs(P[:, 1] - 2.82 + .3 * P[:, 0] ** 2) - .026, .86 - P[:, 2]), .026), -9. + 0 * P[:, 0], .01)
    jp = lambda v, pal: np.where((np.abs(v[:, 0]) < .085) & (v[:, 1] > 2.18) & (v[:, 2] > 1.1), GLOW2, pal).astype(np.uint8)
    eyes = lambda P: ell(EY(P, 1.105), (0, 0, 0), (.125, .08, .075))
    tears = lambda P: strip(face0(P), np.maximum(np.abs(np.abs(P[:, 0]) - .17 - .012 * np.sin(P[:, 1] * 30)) - .017, np.maximum(np.maximum(2.29 - P[:, 1], P[:, 1] - 2.49), .9 - P[:, 2])), .014)
    def rimm(P): a = np.arctan2(P[:, 0], P[:, 1] - 2.55); return np.minimum(smax(np.abs(face0(P) - .015) - .035, np.abs(P[:, 2] - .92) - .04, .015) + 9. * (P[:, 1] < 2.27), np.minimum(slab(loc(P, (0, 2.94, 1.1), -.35), [(-.08, -.08), (.08, -.08), (.14, .1), (0, .34), (-.14, .1)], .03), ell(mir(P), (.36, 2.5, .95), (.06, .06, .06))))
    jaw = lambda P: smax(smax(union([ell(P, (0, 2.16, .99), (.235, .19, .2)), ell(P, (0, 2.03, 1.09), (.1, .09, .09))], .07), P[:, 1] - 2.238 - .55 * P[:, 0] ** 2, .012), -ell(P, (0, 2.27, 1.0), (.17, .13, .17)), .012)
    mouth = lambda P: ell(P, (0, 2.23, .94), (.2, .14, .15))
    def teeth(P):
        d = None
        for i in range(5):
            for g in (1, -1): x = (i - 2) * .062; z = 1.115 - 2.2 * x * x; y = 2.245 + .55 * x * x; e = cone(P, (x + (.03 if g < 0 else 0), y + g * .02, z), (x * .8 + (.03 if g < 0 else 0), y - g * (.075 if i % 2 else .1), z - .01), .024, .002); d = e if d is None else np.minimum(d, e)
        return d
    def veils(P):
        M = mir(P); d = None
        for x, z, L, s in ((.4, .92, 1.72, 0), (.5, .82, 1.95, 1)): e = tube(M, [(x - .04, 2.72, z - .02), (x + .05, 2.4, z + .08), (x - .02, 2.1, z + .1), (x + .06, L, z + .02)], [.05, .06, .05, .012]); d = e if d is None else np.minimum(d, e)
        return d
    def arms(P): M = mir(P); return smin(tube(M, [(.6, 2.44, .1), (.95, 2.36, .24), (1.42, 1.95, .4), (1.34, 1.4, .9)], [.2, .17, .125, .085]), claws(M, (1.3, 1.34, .98), [(1.0, 1.2, 1.32), (1.14, 1.02, 1.36), (1.36, 1.02, 1.34), (1.54, 1.2, 1.22)], .052, .35), .04)
    def suck(P):
        M = mir(P); S = spline([(.95, 2.36, .24), (1.42, 1.95, .4), (1.34, 1.4, .9)], 6); d = None
        for i, p in enumerate(S[1:-1]): r = .05 - .002 * i; q = np.array(p) + np.array([-.35, -.45, .8]) * (.14 - .005 * i); e = ell(M, tuple(q), (r, r, r)); d = e if d is None else np.minimum(d, e)
        return d
    bands = lambda P: np.minimum(tube(mir(P), [(1.0, 2.33, .25), (1.07, 2.28, .27)], [.185, .18]), tube(mir(P), [(1.38, 1.6, .72), (1.37, 1.54, .77)], [.125, .12]))
    T = [([(.42, 2.4, .3), (.52, 1.6, .4), (.42, .95, .28), (.62, .3, .45), (.52, .14, .55)], .1), ([(.8, 2.4, -.15), (1.02, 1.6, -.25), (.86, .9, -.3), (1.12, .22, -.35), (1.02, .08, -.3)], .12), ([(.35, 2.4, -.5), (.46, 1.55, -.75), (.3, .85, -.8), (.5, .16, -1.0), (.42, .04, -.95)], .11)]
    tents = lambda P: np.minimum.reduce([tube(mir(P), p, [r, r * .85, r * .62, r * .36, .012], 6) for p, r in T])
    def tp(v, pal): y = v[:, 1] + .05 * np.sin(v[:, 0] * 9); pal[(y < 1.15)] = MANE; pal[y < .62] = GLOW; return pal
    rings = lambda P: np.minimum.reduce([tube(mir(P), [tuple(np.array(p[1]) * .93 + np.array(p[2]) * .07), tuple(np.array(p[1]) * 1.0)], [r * 1.02, r * 1.05]) for p, r in T])
    veil = lambda P: robe(P, [(2.35, .5, .46, 0), (1.6, .36, .32, 0), (.95, .28, .25, 0), (.35, .17, .15, 0)], 7, .3, .4, 5, 1.3)
    vp = lambda v, pal: np.where(v[:, 1] < .95 + .12 * np.sin(np.arctan2(v[:, 0], v[:, 2]) * 5), GLOW2, pal).astype(np.uint8)
    TN = [f'{k}{j}{s}' for k in 'fmb' for j in 'abc' for s in 'LR']
    return B, [R(ribs, PLATE, (-1.26, 2.4, -1.22), (1.26, 3.86, 1.22), .0195, 3000, ['bell']), R(gold, TRIM, (-1.28, 2.38, -1.24), (1.28, 4.38, 1.24), .0175, 1400, ['bell']), R(petals, PLATE, (-1.3, 1.92, -1.3), (1.3, 2.54, 1.3), .0165, 1500, ['root']), R(under, BODY, (-1.08, 2.1, -1.04), (1.08, 3.56, 1.04), .023, 900, ['root', 'bell']), R(core, GLOW2, (-.36, 2.62, -.34), (.36, 3.38, .34), .018, 700, ['bell']), R(mask, PLATE, (-.44, 2.18, .78), (.44, 3.04, 1.4), .0105, 1900, ['head'], mp), R(diadem, TRIM, (-.42, 2.7, .8), (.42, 2.9, 1.34), .009, 420, ['head']), R(eyes, GLOW, (-.32, 2.42, .96), (.32, 2.68, 1.2), .011, 200, ['head']), R(tears, GLOW, (-.24, 2.26, .92), (.24, 2.52, 1.3), .0075, 200, ['head']), R(rimm, TRIM, (-.48, 2.2, .82), (.48, 3.34, 1.3), .0105, 800, ['head']), R(jaw, PLATE, (-.28, 1.84, .74), (.28, 2.28, 1.24), .0105, 640, ['jaw'], jp), R(mouth, MOUTH, (-.24, 2.06, .76), (.24, 2.4, 1.12), .018, 160, ['head']), R(teeth, TOOTH, (-.2, 2.1, 1.0), (.2, 2.38, 1.22), .0075, 460, ['head', 'jaw']),
               R(veils, CLOTH_D, (-.64, 1.66, .7), (.64, 2.82, 1.12), .012, 520, ['head']), R(arms, BODY, (-1.7, .94, -.14), (1.7, 2.7, 1.5), .0165, 1500, ['armL', 'foreL', 'handL', 'armR', 'foreR', 'handR']), R(suck, GLOW, (-1.6, 1.2, .1), (1.6, 2.5, 1.2), .0115, 700, ['armL', 'foreL', 'armR', 'foreR']), R(bands, TRIM, (-1.6, 1.36, 0), (1.6, 2.56, 1.0), .0145, 360, ['armL', 'foreL', 'armR', 'foreR']), R(tents, CLOTH, (-1.32, 0, -1.2), (1.32, 2.54, .7), .0175, 1800, TN, tp), R(rings, TRIM, (-1.24, 1.42, -1.0), (1.24, 1.86, .6), .0145, 420, TN), R(veil, CLOTH, (-.74, .3, -.68), (.74, 2.42, .68), .0195, 1500, ['v1', 'v2', 'v3'], vp)]

@creature
def engine():  # the silent train: a locomotive reared up like a snake on its own carriages, a tired mask on the smokebox door
    path = [(-1.95, .34, .12), (-1.5, .5, -.5), (-.65, .58, -1.02), (.35, .62, -1.1), (1.02, 1.0, -.86), (1.0, 1.75, -.62), (.45, 2.38, -.52), (0, 2.66, -.35)]
    B = sided([('base', None, (-.45, .58, -1.05), (.4, .62, -1.1)), ('tail', 'base', (-.95, .55, -.88), (-1.85, .4, .0)), ('n1', 'base', (.72, .78, -1.0), (1.02, 1.5, -.7)), ('n2', 'n1', (.88, 2.0, -.58), (.4, 2.45, -.5)), ('head', 'n2', (0, 2.6, -.4), (0, 2.65, .9)), ('jaw', 'head', (0, 2.38, .6), (0, 2.1, 1.5)), ('whF*', 'head', (.7, 2.2, .42), (.72, 2.2, .42)), ('whB*', 'head', (.7, 2.2, -.3), (.72, 2.2, -.3)), ('arm*', 'head', (.62, 2.86, -.05)), ('fore*', 'arm*', (1.32, 2.5, .12)), ('hand*', 'fore*', (1.3, 1.86, .82), (1.2, 1.7, 1.1))])
    S = spline(path, 8); snake = lambda P: chain(P, [tuple(a) for a in S], [(.29 if i % 2 else .225) * min(1, .45 + i * .06) for i in range(len(S))])
    rb = lambda P: np.hypot(P[:, 0], P[:, 1] - 2.65)
    def slits(P): M = mir(P); return np.minimum.reduce([box(loc(M, (.52, 2.72, z), .35), (0, 0, 0), (.2, .2, .045), .02) for z in (-.02, .16, .34, .52)])
    def boiler(P): d = smax(rb(P) - .56 + .02 * np.clip((P[:, 2] - .7) / .4, 0, 1), np.abs(P[:, 2] - .25) - .86, .07); d = smin(d, box(P, (0, 2.32, -.15), (.44, .26, .5), .09), .06); return smax(d, -slits(P), .012)
    fire = lambda P: smax(rb(P) - .47, np.abs(P[:, 2] - .25) - .44, .03)
    def gold(P):
        r = rb(P); d = np.minimum.reduce([smax(np.abs(r - .575) - .035, np.abs(P[:, 2] - z) - .036, .015) for z in (-.16, .7)] + [smax(np.abs(r - .565) - .075, np.abs(P[:, 2] - 1.06) - .065, .03)]); M = mir(P)
        d = np.minimum(d, smin(ell(P, (0, 3.2, .3), (.2, .24, .2)), smax(np.hypot(P[:, 0], P[:, 2] - .3) - .25, np.abs(P[:, 1] - 3.19) - .035, .02), .04)); d = np.minimum(d, ell(P, (0, 3.47, .3), (.05, .07, .05)))
        ch = smax(np.abs(np.hypot(P[:, 0], P[:, 2] - .78) - .27) - .035, np.abs(P[:, 1] - 3.82) - .04, .015); d = np.minimum(d, ch)
        for i in range(6): a = i * math.pi / 3 + .52; d = np.minimum(d, cone(P, (.27 * math.sin(a), 3.84, .78 + .27 * math.cos(a)), (.34 * math.sin(a), 4.05 + .06 * (i % 2), .78 + .34 * math.cos(a)), .045, .004))
        d = np.minimum(d, smax(np.abs(np.hypot(M[:, 0] - .2, P[:, 1] - 2.79) - .155) - .026, np.abs(P[:, 2] - 1.235 + .25 * M[:, 0]) - .035, .012)); d = np.minimum(d, smax(np.abs(np.hypot(P[:, 0], P[:, 1] - 3.13) - .135) - .026, np.abs(P[:, 2] - 1.13) - .07, .012)); return d
    def cab(P): d = box(P, (0, 2.86, -.66), (.62, .6, .3), .07); d = smax(d, -box(mir(P), (.62, 3.06, -.66), (.14, .18, .17), .04), .012); return smax(d, -box(P, (0, 3.0, -.98), (.4, .3, .1), .04), .012)
    def roof(P): d = smax(ell(P, (0, 3.36, -.62), (.8, .26, .52)), 3.4 - P[:, 1], .02); d = np.minimum(d, slab(loc(P, (0, 3.5, -.62), 0, math.pi / 2), [(-.42, 0), (.42, 0), (.3, .12), (.18, .06), (.08, .26), (-.04, .1), (-.2, .3), (-.28, .08), (-.46, .22)], .03)); return d
    rg = lambda P: smax(np.abs(ell(P, (0, 3.36, -.62), (.8, .26, .52)) - .005) - .03, np.abs(P[:, 1] - 3.42) - .035, .012)
    win = lambda P: box(P, (0, 3.06, -.66), (.56, .2, .19), .03)
    stack = lambda P: smax(np.minimum(cone(P, (0, 3.1, .78), (0, 3.62, .78), .16, .14), cone(P, (0, 3.6, .78), (0, 3.84, .78), .13, .27)), P[:, 1] - 3.83, .01)
    face0 = lambda P: smin(ell(P, (0, 2.7, 1.0), (.53, .53, .28)), ell(mir(P), (.3, 2.52, 1.08), (.17, .14, .14)), .06)
    def face(P):
        M = mir(P); d = smin(face0(P), tube(P, [(0, 2.78, 1.24), (0, 2.62, 1.33), (0, 2.56, 1.28)], [.035, .055, .05]), .03); d = smin(d, tube(M, [(.05, 2.95, 1.23), (.2, 2.99, 1.22), (.38, 2.9, 1.1)], [.03, .05, .02]), .03); d = smax(d, -smax(np.hypot(M[:, 0] - .2, P[:, 1] - 2.79) - .13, .9 - P[:, 2], .01), .01); return smax(smax(d, 2.45 - .5 * P[:, 0] ** 2 - P[:, 1], .012), .98 - P[:, 2], .02)
    fp = lambda v, pal: np.where((np.abs(np.abs(v[:, 0]) - .2) < .018) & (v[:, 1] < 2.62), INKL, pal).astype(np.uint8)
    eyes = lambda P: np.minimum(smax(np.hypot(np.abs(P[:, 0]) - .2, P[:, 1] - 2.79) - .135, np.abs(P[:, 2] - 1.16) - .04, .02), smax(np.hypot(P[:, 0], P[:, 1] - 3.13) - .12, np.abs(P[:, 2] - 1.12) - .06, .03))
    lids = lambda P: smax(ell(loc(mir(P), (.2, 2.79, 1.15), 0, .2), (0, 0, 0), (.15, .15, .1)), 2.8 + .25 * (np.abs(P[:, 0]) - .2) - P[:, 1], .008)
    pup = lambda P: ell(mir(P), (.19, 2.745, 1.2), (.045, .045, .03))
    mouth = lambda P: ell(P, (0, 2.4, .86), (.42, .16, .26))
    ember = lambda P: ell(P, (0, 2.37, .98), (.28, .08, .17))
    def teeth(P):
        d = None; M = mir(P)
        for i, x in enumerate((.055, .165, .27, .37)): z = 1.0 + .28 * math.sqrt(max(0, 1 - (x / .53) ** 2)) - .02; e = cone(M, (x, 2.46, z), (x * .97, 2.46 - (.17, .13, .18, .12)[i], z + .01), .046, .004); d = e if d is None else np.minimum(d, e)
        return d
    def catch(P):  # the cowcatcher is its lower jaw
        d = None; M = mir(P)
        for i in range(5): x = i * .105; e = tube(M, [(x, 2.32, 1.2 - x * .55), (x * 1.25, 2.16, 1.42 - x * .75), (x * 1.45, 1.92, 1.62 - x * .95)], [.05, .05, .016], 3); d = e if d is None else np.minimum(d, e)
        return d
    def jaw(P): M = mir(P); return np.minimum(tube(M, [(0, 2.28, 1.24), (.26, 2.29, 1.1), (.44, 2.33, .84), (.46, 2.4, .6)], [.075, .075, .08, .09]), tube(M, [(0, 2.05, 1.5), (.3, 2.06, 1.32), (.54, 2.12, 1.0)], [.04, .04, .03]))
    horns = lambda P: tube(mir(P), [(.36, 3.02, .82), (.66, 3.2, .72), (.86, 3.56, .42), (.76, 3.98, .12)], [.12, .1, .065, .005])
    hb = lambda v, pal: np.where(np.abs(np.sin(v[:, 1] * 17)) < .3, TRIM, pal).astype(np.uint8)
    def wheels(P):
        M = mir(P); d = None
        for z in (.42, -.3):
            y_, z_ = P[:, 1] - 2.2, P[:, 2] - z; r = np.hypot(y_, z_); a = np.arctan2(y_, z_); X = np.abs(M[:, 0] - .7); rim = smax(np.abs(r - .3) - .042, X - .06, .015); k = np.abs(((a / (2 * math.pi) * 7) % 1) - .5) / 7 * 2 * math.pi * r; sp = smax(smax(k - .024, r - .29, .01), X - .025, .01); e = np.minimum(np.minimum(rim, sp), ell(M, (.7, 2.2, z), (.1, .075, .075))); d = e if d is None else np.minimum(d, e)
        return d
    wp = lambda v, pal: np.where(np.minimum(np.hypot(v[:, 1] - 2.2, v[:, 2] - .42), np.hypot(v[:, 1] - 2.2, v[:, 2] + .3)) > .255, STEEL_D, pal).astype(np.uint8)
    def pist(P): M = mir(P); return np.minimum.reduce([ell(M, (.66, 2.86, -.05), (.17, .17, .17)), cone(M, (.66, 2.86, -.05), (1.0, 2.68, .03), .105, .105), cone(M, (1.0, 2.68, .03), (1.32, 2.5, .12), .06, .06), cone(M, (1.32, 2.5, .12), (1.31, 2.2, .45), .095, .095), cone(M, (1.31, 2.2, .45), (1.3, 1.9, .78), .055, .055)])
    knobs = lambda P: np.minimum(ell(mir(P), (1.32, 2.5, .12), (.125, .125, .125)), np.minimum(cone(mir(P), (.98, 2.69, .025), (1.05, 2.65, .04), .125, .125), cone(mir(P), (1.31, 2.22, .43), (1.31, 2.16, .49), .115, .115)))
    hands = lambda P: smin(ell(mir(P), (1.29, 1.82, .88), (.14, .12, .14)), claws(mir(P), (1.29, 1.8, .9), [(.98, 1.72, 1.24), (1.12, 1.56, 1.36), (1.32, 1.52, 1.36), (1.52, 1.62, 1.24)], .066, .4), .03)
    CARS = [((-1.42, .53, -.6), 0, -.86, 0), ((-.1, .62, -1.1), 0, math.pi / 2, 0), ((1.03, 1.34, -.75), -1.28, 0, 1)]
    def Q(P, i): c, rx, ry, roll = CARS[i]; q = loc(P, c, rx, ry); return np.column_stack([q[:, 1], -q[:, 0], q[:, 2]]) if roll else q
    allc = lambda f: (lambda P: np.minimum.reduce([f(Q(P, i)) for i in range(3)]))
    W3_ = (-.25, 0, .25)
    def car(q): d = smin(box(q, (0, .02, 0), (.36, .33, .46), .07), smax(ell(q, (0, .28, 0), (.42, .2, .52)), .28 - q[:, 1], .02), .02); return smax(d, -np.minimum.reduce([box(mir(q), (.38, .06, z), (.09, .13, .085), .03) for z in W3_]), .01)
    glass = lambda q: box(q, (0, .06, 0), (.315, .15, .36), .02)
    trim = lambda q: np.minimum.reduce([smax(np.abs(box(q, (0, .02, 0), (.37, .34, .47), .07)) - .02, np.abs(q[:, 1] - y) - .024, .008) for y in (-.14, .24)] + [smax(np.abs(np.abs(q[:, 2]) - .47) - .025, box(q, (0, .02, 0), (.4, .37, .6), .08), .01)])
    trk = lambda q: np.minimum.reduce([smax(np.hypot(q[:, 1] + .33, q[:, 2] - z) - .13, np.abs(np.abs(q[:, 0]) - .33) - .045, .015) for z in (-.26, .26)])
    lit = lambda k: (lambda P: glass(Q(P, k)))
    lamp = lambda P: np.minimum(ell(P, (-2.0, .36, .2), (.12, .12, .12)), 9 + 0 * P[:, 0]); hook = lambda P: np.minimum(torus(P, (-1.93, .36, .1), .13, .035, 1, 1, 1.2), tube(P, [(-1.98, .46, .16), (-2.04, .7, .22), (-2.2, .78, .3), (-2.28, .66, .34)], [.035, .035, .03, .006]))
    SB = ['base', 'tail', 'n1', 'n2', 'head']; AB = ['armL', 'foreL', 'handL', 'armR', 'foreR', 'handR']; CB = ['tail', 'base', 'n1']
    return B, [R(snake, BODY, (-2.1, .02, -1.46), (1.36, 3.0, .3), .0235, 1700, SB), R(boiler, CLOTH, (-.66, 2.0, -.72), (.66, 3.26, 1.16), .0175, 2100, ['head']), R(fire, GLOW2, (-.5, 2.16, -.24), (.5, 3.14, .74), .03, 260, ['head']), R(gold, TRIM, (-.68, 2.0, -.24), (.68, 4.16, 1.32), .0145, 2500, ['head']), R(cab, CLOTH, (-.7, 2.2, -1.02), (.7, 3.52, -.3), .0175, 900, ['head']), R(roof, CLOTH_D, (-.86, 3.36, -1.2), (.86, 3.86, -.04), .0165, 560, ['head']), R(rg, TRIM, (-.88, 3.34, -1.2), (.88, 3.5, -.04), .0145, 420, ['head']), R(win, GLOW, (-.6, 2.82, -.88), (.6, 3.3, -.44), .02, 120, ['head']), R(stack, STEEL_D, (-.32, 2.96, .46), (.32, 3.88, 1.1), .0155, 420, ['head']), R(face, PLATE, (-.6, 2.36, .92), (.6, 3.28, 1.42), .0125, 1700, ['head'], fp), R(eyes, GLOW, (-.36, 2.62, 1.04), (.36, 3.28, 1.24), .0125, 360, ['head']), R(lids, PLATE, (-.38, 2.72, 1.02), (.38, 2.98, 1.3), .0095, 360, ['head']), R(pup, INKL, (-.26, 2.68, 1.14), (.26, 2.82, 1.26), .009, 120, ['head']), R(mouth, MOUTH, (-.46, 2.2, .56), (.46, 2.6, 1.14), .022, 200, ['head']), R(ember, GLOW2, (-.32, 2.26, .78), (.32, 2.48, 1.18), .016, 160, ['head']), R(teeth, TOOTH, (-.44, 2.24, 1.06), (.44, 2.52, 1.34), .0095, 420, ['head']), R(catch, PLATE, (-.72, 1.86, .7), (.72, 2.42, 1.72), .0115, 1300, ['jaw']), R(jaw, STEEL_D, (-.64, 1.96, .46), (.64, 2.54, 1.6), .0145, 700, ['jaw']),
               R(horns, HORN, (-1.0, 2.86, .04), (1.0, 4.04, 1.0), .0145, 900, ['head'], hb), R(wheels, TRIM, (-.84, 1.82, -.68), (.84, 2.58, .8), .0125, 1500, ['whFL', 'whBL', 'whFR', 'whBR'], wp), R(pist, STEEL, (-1.48, 1.8, -.28), (1.48, 3.08, .9), .0155, 900, AB), R(knobs, TRIM, (-1.5, 2.0, -.12), (1.5, 2.84, .66), .0145, 460, AB), R(hands, BODY, (-1.66, 1.46, .7), (1.66, 2.02, 1.46), .0125, 1000, ['handL', 'handR']), R(allc(car), CLOTH, (-2.02, .14, -1.62), (1.56, 1.96, .02), .0185, 1900, CB), R(allc(trim), TRIM, (-2.04, .12, -1.64), (1.58, 1.98, .04), .0145, 1500, CB), R(allc(trk), STEEL_D, (-2.04, .02, -1.64), (1.6, 1.98, .06), .0165, 900, CB), R(lit(0), GLOW, (-2.0, .3, -1.2), (-.84, .84, 0), .022, 90, ['tail']), R(lit(1), MANE, (-.6, .4, -1.5), (.4, .92, -.7), .022, 90, ['base']), R(lit(2), GLOW, (.7, .86, -1.2), (1.36, 1.8, -.3), .022, 90, ['n1']), R(lamp, GLOW2, (-2.14, .22, .06), (-1.86, .5, .34), .014, 160, ['tail']), R(hook, TRIM, (-2.34, .16, -.08), (-1.74, .84, .42), .0115, 300, ['tail'])]

@creature
def nova():  # the fallen mirror ball: it used to light the street, now it bites. (its tiles are set in the game, one by one)
    B = sided([('root', None, (0, 2.4, 0), (0, 2.45, 0)), ('head', 'root', (0, 2.4, -.62), (0, 3.1, .4)), ('jaw', 'root', (0, 2.4, -.62), (0, 1.8, .5)), ('ring', 'root', (0, 2.4, -.3), (0, 3.8, -.3)), ('ch1', 'head', (0, 3.42, 0)), ('ch2', 'ch1', (0, 3.86, 0), (.12, 4.4, 0)), ('arm*', 'root', (1.0, 2.38, 0)), ('fore*', 'arm*', (1.6, 1.95, .12)), ('hand*', 'fore*', (1.66, 2.5, .62), (1.62, 2.7, .82)), ('rb1', 'root', (0, 1.5, 0)), ('rb2', 'rb1', (0, 1.05, 0)), ('rb3', 'rb2', (0, .6, 0), (0, .15, 0))])
    C = (0, 2.4, 0); S = lambda P, r: ell(P, C, (r, r, r))
    up = lambda P: smax(smax(S(P, .965), -S(P, .87), .01), 2.45 - P[:, 1], .012)
    lo = lambda P: smax(smax(S(P, .965), -S(P, .87), .01), P[:, 1] - 2.35, .012)
    core = lambda P: S(P - V(0, 0, -.08), .5) - .1 * np.maximum(0, np.cos(np.arctan2(P[:, 0], P[:, 1] - 2.4) * 6)) ** 6
    FO = [(-.6, 2.5), (-.72, 2.76), (-.6, 3.0), (-.34, 3.14), (0, 3.26), (.34, 3.14), (.6, 3.0), (.72, 2.76), (.6, 2.5), (.3, 2.47), (0, 2.53), (-.3, 2.47)]
    EO = [(.1, 2.7), (.3, 2.86), (.56, 2.96), (.58, 2.8), (.44, 2.66), (.24, 2.62)]
    face_ = lambda P: poly2(P[:, 0], P[:, 1], FO); eye_ = lambda P: poly2(np.abs(P[:, 0]), P[:, 1], EO); front = lambda P: .05 - P[:, 2]
    def mask(P):
        M = mir(P); d = smax(np.abs(S(P, 1.045)) - .045, face_(P), .015); d = smin(d, tube(P, [(0, 2.92, 1.0), (0, 2.74, 1.1), (0, 2.66, 1.09)], [.03, .055, .05]), .03); d = smin(d, tube(M, [(.08, 2.8, 1.05), (.3, 2.97, .96), (.62, 3.06, .64)], [.035, .05, .02]), .03); return smax(smax(d, -eye_(P), .008), front(P), .01)
    eyes = lambda P: smax(smax(np.abs(S(P, .995)) - .02, eye_(P) - .02, .01), front(P), .01)
    pup = lambda P: smax(smax(np.abs(S(P, 1.02)) - .016, np.hypot((np.abs(P[:, 0]) - .33) * 1.5, P[:, 1] - 2.785) - .062, .006), front(P), .01)
    def gold(P):
        d = smax(smax(np.abs(S(P, 1.055)) - .045, np.abs(face_(P) - .02) - .024, .01), front(P), .01) * .9; d = np.minimum(d, torus(P, (0, 2.475, 0), .985, .036)); M = mir(P)
        q = loc(P, (0, 3.04, .92), -.68); a = np.arctan2(q[:, 0], q[:, 1]); r = np.hypot(q[:, 0], q[:, 1]); k = np.abs(((a / (2 * math.pi) * 5 + .5) % 1) - .5) * 2; d = np.minimum(d, smax((r - .15 * (1 - .52 * k)) * .7, np.abs(q[:, 2]) - .03, .008))
        cap = smin(smax(ell(P, (0, 3.33, 0), (.36, .17, .36)), 3.31 - P[:, 1], .02), torus(P, (0, 3.52, 0), .07, .03, 1, 1, math.pi / 2), .02); return np.minimum(d, np.minimum(cap, ell(M, (1.0, 2.55, 0), (.1, .1, .1))))
    gold2 = lambda P: np.minimum(np.minimum(torus(P, (0, 2.325, 0), .985, .036), torus(P, (0, 1.6, 0), .56, .03)), np.minimum(smax(ell(P, (0, 1.46, 0), (.3, .14, .3)), P[:, 1] - 1.48, .02), cone(P, (0, 1.36, 0), (0, 1.0, 0), .1, .006)))
    def teeth(P):  # shards of its own mirror
        d = None
        for i in range(13):
            a = (i - 6) * .225; s, c = math.sin(a), math.cos(a); L = .17 + .1 * abs(math.sin(i * 2.3)); e = cone(P, (.91 * s, 2.46, .91 * c), (.9 * s, 2.46 - L, .9 * c), .075, .004); b = a + .112; s, c = math.sin(b), math.cos(b); L = .14 + .1 * abs(math.sin(i * 1.7 + 1))
            if i < 12: e = np.minimum(e, cone(P, (.84 * s, 2.34, .84 * c), (.83 * s, 2.34 + L, .83 * c), .07, .004))
            d = e if d is None else np.minimum(d, e)
        return d
    def halo(P):  # the rays that used to be light
        q = P - V(0, 2.4, -.3); r = np.hypot(q[:, 0], q[:, 1]); d = np.minimum(smax(np.abs(r - 1.22) - .04, np.abs(q[:, 2]) - .035, .012), smax(np.abs(r - 1.36) - .018, np.abs(q[:, 2]) - .025, .01))
        for i in range(20):
            if i in (4, 13): continue
            a = i * math.pi / 10; L = (1.86 if i % 2 == 0 else 1.62) - (.2 if i in (5, 12) else 0); u, w = math.sin(a), math.cos(a); d = np.minimum(d, cone(q, (u * 1.2, w * 1.2, 0), (u * L, w * L, 0), .055, .004))
        return d
    gems = lambda P: np.minimum.reduce([ell(P, (1.36 * math.sin(i * math.pi / 5 + .157), 2.4 + 1.36 * math.cos(i * math.pi / 5 + .157), -.27), (.05, .05, .05)) for i in range(10)])
    def link(P, x, y, r, t, turn): q = P - V(x, y, 0); u = q[:, 2] if turn else q[:, 0]; w = q[:, 0] if turn else q[:, 2]; return np.hypot(np.hypot(u, np.sign(q[:, 1]) * np.maximum(np.abs(q[:, 1]) - .05, 0)) - r, w) - t
    chainl = lambda P: np.minimum.reduce([link(P, .012 * i * i * .25, 3.64 + i * .145, .062, .024, i % 2) for i in range(5)] + [tube(P, [(.1, 4.32, 0), (.02, 4.42, .02), (.12, 4.52, .02), (.24, 4.44, 0)], [.024, .024, .022, .006])])
    def arms(P): M = mir(P); return smin(tube(M, [(.98, 2.38, 0), (1.3, 2.12, .04), (1.6, 1.95, .12), (1.68, 2.2, .4), (1.66, 2.5, .62)], [.13, .115, .1, .085, .06]), claws(M, (1.65, 2.54, .66), [(1.4, 2.78, .92), (1.54, 2.94, .96), (1.72, 2.96, .92), (1.88, 2.8, .82)], .05, .3), .03)
    glov = lambda v, pal: np.where((v[:, 2] > .22) | ((np.abs(v[:, 0]) > 1.62) & (v[:, 1] > 1.95)), CLOTH, pal).astype(np.uint8)
    bang = lambda P: np.minimum.reduce([ell(mir(P), (1.02, 2.38, 0), (.17, .17, .17)), cone(mir(P), (1.66, 2.02, .22), (1.67, 2.08, .28), .125, .125), cone(mir(P), (1.67, 2.36, .53), (1.665, 2.4, .56), .095, .095)])
    def strands(P):
        d = None
        for i in range(9): a = i * .698 + .2; s, c = math.sin(a), math.cos(a); L = .12 + .3 * abs(math.sin(i * 2.1)); w = .12 * math.sin(i * 1.9); e = tube(P, [(.44 * s, 1.62, .44 * c), (.52 * s + w, 1.15, .5 * c), (.4 * s - w * .6, .72, .42 * c), (.5 * s + w * .7, L, .5 * c)], [.08, .1, .085, .012], 5); d = e if d is None else np.minimum(d, e)
        return d
    sp = lambda v, pal: np.where(np.sin(np.arctan2(v[:, 0], v[:, 2]) * 4.5 + .4) > .1, MANE, pal).astype(np.uint8)
    def pend(P):
        d = None
        for i in range(9): a = i * .698 + .2; s, c = math.sin(a), math.cos(a); L = .12 + .3 * abs(math.sin(i * 2.1)); w = .12 * math.sin(i * 1.9); e = box(loc(P, (.5 * s + w * .7, L + .02, .5 * c), 0, a, .785), (0, 0, 0), (.07, .07, .018), .008); d = e if d is None else np.minimum(d, e)
        return d
    AB = ['armL', 'foreL', 'handL', 'armR', 'foreR', 'handR']
    return B, [R(up, BODY, (-1.02, 2.4, -1.02), (1.02, 3.42, 1.02), .024, 1300, ['head']), R(lo, BODY, (-1.02, 1.38, -1.02), (1.02, 2.4, 1.02), .024, 1300, ['jaw']), R(core, GLOW, (-.7, 1.7, -.7), (.7, 3.1, .6), .03, 600, ['root']), R(mask, PLATE, (-.8, 2.4, 0), (.8, 3.36, 1.2), .0125, 1800, ['head']), R(eyes, GLOW2, (-.66, 2.56, .5), (.66, 3.02, 1.06), .0125, 360, ['head']), R(pup, TOOTH, (-.42, 2.68, .7), (.42, 2.88, 1.08), .0095, 160, ['head']), R(gold, TRIM, (-1.14, 2.36, -1.08), (1.14, 3.66, 1.16), .0135, 2000, ['head']), R(gold2, TRIM, (-1.06, .96, -1.06), (1.06, 2.4, 1.06), .0165, 1000, ['jaw']), R(teeth, TOOTH, (-1.02, 2.1, .02), (1.02, 2.66, 1.02), .0125, 1500, ['head', 'jaw']), R(halo, TRIM, (-1.94, .46, -.38), (1.94, 4.34, -.22), .0145, 1900, ['ring']), R(gems, GLOW2, (-1.46, .94, -.36), (1.46, 3.86, -.18), .0125, 500, ['ring']), R(chainl, STEEL_D, (-.12, 3.52, -.12), (.3, 4.56, .12), .0105, 1000, ['ch1', 'ch2']), R(arms, BODY, (-1.96, 1.78, -.16), (1.96, 3.02, 1.02), .0145, 1700, AB, glov), R(bang, TRIM, (-1.84, 1.84, -.2), (1.84, 2.6, .7), .0145, 600, AB), R(strands, CLOTH, (-.72, .04, -.68), (.72, 1.74, .68), .0155, 1700, ['rb1', 'rb2', 'rb3'], sp), R(pend, STEEL, (-.72, 0, -.68), (.72, .62, .68), .0125, 460, ['rb3'])]

@creature
def umbra():  # the shadow: what is behind him, much bigger than he is, wearing his face and a smile that is too wide
    B = sided([('hips', None, (0, 1.0, -.4), (0, 1.5, -.38)), ('chest', 'hips', (0, 1.95, -.35), (0, 2.75, -.2)), ('heart', 'chest', (0, 2.2, .04), (0, 2.25, .1)), ('head', 'chest', (0, 3.05, .02), (0, 3.55, .1)), ('jaw', 'head', (0, 3.2, .1), (0, 2.98, .42)), ('hair', 'head', (0, 3.75, -.1), (0, 4.4, -.4)), ('arm*', 'chest', (.78, 2.72, -.25)), ('fore*', 'arm*', (1.58, 2.15, -.02)), ('hand*', 'fore*', (1.3, 1.62, .74), (1.1, 1.5, 1.05)), ('s1*', 'chest', (.45, 2.98, -.45)), ('s2*', 's1*', (1.15, 3.28, -.75)), ('s3*', 's2*', (1.75, 3.24, -.95), (2.35, 3.8, -1.1)), ('robe1', 'hips', (0, 1.05, -.42)), ('robe2', 'robe1', (0, .5, -.45), (0, .0, -.5))])
    def body(P):
        M = mir(P); d = union([ell(P, (0, 2.32, -.32), (.64, .62, .42)), ell(M, (.62, 2.74, -.28), (.36, .27, .31)), ell(P, (0, 1.62, -.38), (.44, .52, .34)), tube(P, [(0, 2.8, -.2), (0, 3.15, -.02)], [.26, .2])], .14); d = smin(d, tube(M, [(.72, 2.76, -.25), (1.2, 2.5, -.16), (1.58, 2.15, -.02), (1.45, 1.88, .38), (1.32, 1.66, .68)], [.24, .17, .15, .13, .09]), .08)
        for a, b, r in (((.78, 2.9, -.3), (1.02, 3.28, -.5), .13), ((1.0, 2.72, -.28), (1.32, 2.98, -.5), .11), ((1.5, 2.2, -.08), (1.86, 2.22, -.38), .1), ((1.5, 2.0, .15), (1.8, 1.86, -.02), .07), ((1.3, 2.46, -.2), (1.62, 2.62, -.44), .08)): d = smin(d, cone(M, a, b, r, .004), .05)
        return smax(d, -ell(P, (0, 2.22, .1), (.28, .32, .3)), .03)
    def robe_(P):
        d = robe(P, [(1.95, .48, .38, -.36), (1.3, .6, .5, -.38), (.6, .86, .74, -.42), (.04, 1.2, 1.05, -.42)], 9, .13, .06, 7, .7); a = np.arctan2(P[:, 0], P[:, 2] + .42); r = np.hypot(P[:, 0], (P[:, 2] + .42) * 1.1); pool = smax(r - 1.42 - .17 * np.sin(a * 5 + 1) - .1 * np.sin(a * 11), np.abs(P[:, 1] - .02) - .035, .03); return smin(d, pool, .12)
    cl = [(2.86, .62, .42, -.3), (2.4, .78, .58, -.36), (1.5, .95, .78, -.46), (.35, 1.25, 1.05, -.55)]
    cloak = lambda P: smax(shell(robe(P, cl, 8, .1, .6, 5, 2.0), .055), P[:, 2] + .2 - .35 * np.maximum(np.abs(P[:, 0]) - .5, 0), .03)
    lining = lambda P: smax(shell(robe(P, cl, 8, .1, .6, 5, 2.0) + .06, .03), P[:, 2] + .24 - .35 * np.maximum(np.abs(P[:, 0]) - .5, 0), .02)
    def heart(P):
        q = P - V(0, 2.2, .06); H = [(0, -.2), (.13, -.06), (.17, .05), (.13, .14), (.06, .15), (0, .09), (-.06, .15), (-.13, .14), (-.17, .05), (-.13, -.06)]; return smax(poly2(q[:, 0], q[:, 1], H) - .012, np.abs(q[:, 2]) - .085 + .35 * np.hypot(q[:, 0], q[:, 1]) ** 2 * 2, .05)
    def chn(P):  # it keeps the heart where nobody can break it
        q = P - V(0, 2.2, .06); d = None
        for k in (.75, -.75):
            for i in range(7): t = (i - 3) * .062; c = (t * math.cos(k), t * math.sin(k), .1 - .9 * t * t); e = ell(loc(q, c, 0, 0, k), (0, 0, 0), (.04, .017 if i % 2 else .028, .026 if i % 2 else .014)); d = e if d is None else np.minimum(d, e)
        return np.minimum(np.minimum(d, box(q, (0, -.01, .125), (.05, .045, .022), .012)), smax(np.abs(np.hypot(q[:, 0], q[:, 1] - .035) - .036) - .011, np.maximum(np.abs(q[:, 2] - .125) - .012, .03 - q[:, 1]), .004))
    ribs = lambda P: np.minimum.reduce([tube(mir(P), [(.4 - i * .02, y, -.08), (.34 - i * .02, y - .03, .14), (.07, y - .1, .26)], [.05, .042, .022], 4) for i, y in enumerate((2.52, 2.36, 2.2, 2.05))] + [cone(P, (0, 2.62, .16), (0, 2.42, .22), .035, .02)])
    skull = lambda P: ell(P, (0, 3.44, -.02), (.4, .42, .37))
    face0 = lambda P: union([ell(P, (0, 3.44, .08), (.385, .4, .35)), ell(P, (0, 3.17, .2), (.2, .2, .2))], .1)
    EY = lambda P, z: loc(mir(P), (.155, 3.37, z), 0, .35, .06); smile = lambda P: 3.135 + 1.9 * P[:, 0] ** 2
    chip = lambda P: ell(loc(P, (.27, 3.66, .3), 0, 0, .5), (0, 0, 0), (.13, .17, .3)) + .02 * np.sin(P[:, 0] * 40) * np.sin(P[:, 1] * 36)
    def mask(P):
        d = smin(face0(P), ell(P, (0, 3.27, .435), (.028, .035, .03)), .02); d = smax(d, -face0(P) - .06, .01); d = smax(d, -ell(EY(P, .4), (0, 0, 0), (.105, .125, .2)), .012); d = smax(d, -chip(P), .008); return smax(smax(d, smile(P) + .012 - P[:, 1], .008), .1 - P[:, 2] + .25 * np.maximum(P[:, 1] - 3.5, 0), .012)
    mp = lambda v, pal: np.where((np.abs(np.abs(v[:, 0]) - .24) < .05) & (np.abs(v[:, 1] - 3.21) < .028), PLATE_D, pal).astype(np.uint8)
    jaw = lambda P: smax(smax(smax(face0(P), -face0(P) - .06, .01), P[:, 1] - smile(P) + .012, .008), .1 - P[:, 2], .012)
    grin = lambda P: smax(smax(np.abs(face0(P) + .035) - .02, np.abs(P[:, 1] - smile(P)) - .035, .008), np.maximum(np.abs(P[:, 0]) - .235, .12 - P[:, 2]), .008)
    iris = lambda P: ell(EY(P, .335), (0, 0, 0), (.06, .076, .05))
    hol = lambda P: ell(EY(P, .3), (0, 0, 0), (.125, .145, .07))
    def cracks(P):
        d = None
        for L in ([(.2, 3.52), (.25, 3.44), (.28, 3.33), (.23, 3.25), (.27, 3.17)], [(.28, 3.33), (.34, 3.29)], [(.12, 3.68), (.03, 3.62), (-.04, 3.66), (-.13, 3.58)], [(.03, 3.62), (.02, 3.53)]):
            for a, b in zip(L, L[1:]): q = np.column_stack([P[:, 0], P[:, 1], 0 * P[:, 0]]); e = segdist(q, (*a, 0), (*b, 0)) - .011; d = e if d is None else np.minimum(d, e)
        return smax(smax(np.abs(face0(P)) - .014, d, .004), .12 - P[:, 2], .01)
    leak = lambda P: smax(smax(ell(P, (0, 3.44, .06), (.37, .385, .33)), chip(P) + .015, .01), .1 - P[:, 2], .01)
    HAIR = [((0, 3.76, -.02), (.03, 4.12, -.06), (.12, 4.56, -.34), .15, 0), ((.15, 3.74, .0), (.32, 4.06, -.06), (.56, 4.38, -.36), .14, 1), ((.28, 3.62, -.03), (.56, 3.82, -.1), (.9, 3.94, -.4), .13, 1), ((.34, 3.44, -.08), (.6, 3.46, -.16), (.9, 3.36, -.4), .12, 1), ((.3, 3.26, -.12), (.46, 3.06, -.2), (.64, 2.84, -.36), .11, 1), ((.12, 3.62, -.25), (.26, 3.84, -.5), (.42, 3.8, -.9), .14, 1), ((0, 3.5, -.3), (0, 3.56, -.62), (.05, 3.36, -.96), .15, 0),
            ((.06, 3.8, .16), (-.04, 3.76, .4), (-.13, 3.54, .47), .08, 0), ((-.12, 3.8, .16), (-.24, 3.72, .36), (-.31, 3.48, .38), .08, 0), ((.2, 3.78, .12), (.33, 3.7, .28), (.42, 3.5, .28), .075, 0), ((-.27, 3.68, .1), (-.39, 3.52, .22), (-.42, 3.22, .2), .07, 0), ((.33, 3.6, .08), (.42, 3.42, .16), (.44, 3.14, .14), .07, 0)]
    def hair(P):
        M = mir(P); d = smax(ell(P, (0, 3.5, -.06), (.43, .42, .4)), P[:, 2] - .12 + .55 * np.maximum(3.72 - P[:, 1], 0), .04)
        for a, b, c, r, m in HAIR: d = smin(d, tube(M if m else P, [a, b, c], [r, r * .72, .005], 6), .03)
        return d
    def hp(v, pal): D = np.min([np.linalg.norm((np.column_stack([np.abs(v[:, 0]), v[:, 1:]]) if m else v) - V(*c), axis=1) / (1.7 * r) for a, b, c, r, m in HAIR], 0); pal[D < 1.0] = PLATE_D; return pal
    hands = lambda P: smin(ell(mir(P), (1.27, 1.58, .82), (.17, .13, .17)), claws(mir(P), (1.25, 1.57, .84), [(.74, 1.46, 1.2), (.86, 1.24, 1.38), (1.08, 1.14, 1.46), (1.32, 1.18, 1.4), (1.02, 1.8, 1.12)], .078, .45), .04)
    wrap = lambda P: smin(torus(P, (0, 3.0, -.12), .33, .115, 1.05, 1, .1), torus(P, (0, 2.88, -.12), .42, .11, 1.05, .95, -.14), .03) - .012 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 9 + P[:, 1] * 24)
    WO = [(.3, 3.12), (.8, 3.5), (1.3, 3.5), (1.75, 3.72), (2.42, 4.1), (2.12, 3.6), (2.5, 3.46), (2.02, 3.3), (2.2, 3.02), (1.68, 3.06), (1.5, 2.86), (1.05, 3.02), (.72, 2.82), (.35, 2.82)]
    def tails(P): M = mir(P); z = M[:, 2] + .36 + .38 * np.maximum(M[:, 0] - .3, 0) - .06 * np.sin(M[:, 0] * 7 + M[:, 1] * 3); return smax(poly2(M[:, 0], M[:, 1], WO), np.abs(z) - .028, .01) * .8
    tp = lambda v, pal: np.where(np.abs(v[:, 0]) > 1.75 + .1 * np.sin(v[:, 1] * 14), CLOTH_D, pal).astype(np.uint8)
    return B, [R(body, BODY, (-1.94, 1.06, -.86), (1.94, 3.38, .84), .0265, 2100, ['hips', 'chest', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR']), R(robe_, BODY, (-1.86, -.02, -1.98), (1.86, 2.0, 1.2), .0305, 1700, ['hips', 'robe1', 'robe2']), R(cloak, CLOTH, (-1.6, .3, -1.86), (1.6, 2.92, .12), .0245, 1600, ['chest', 'robe1', 'robe2']), R(lining, CLOTH_D, (-1.56, .3, -1.82), (1.56, 2.88, .1), .0265, 900, ['chest', 'robe1', 'robe2']), R(heart, GLOW2, (-.22, 1.94, -.08), (.22, 2.42, .2), .011, 420, ['heart']), R(chn, TRIM, (-.24, 1.96, 0), (.24, 2.44, .22), .0075, 1000, ['heart']), R(ribs, PLATE, (-.48, 1.88, -.16), (.48, 2.68, .32), .0125, 1200, ['chest']), R(skull, BODY, (-.44, 2.98, -.42), (.44, 3.9, .38), .022, 420, ['head']), R(mask, PLATE, (-.42, 3.1, .06), (.42, 3.88, .5), .0095, 1900, ['head'], mp), R(jaw, PLATE, (-.42, 2.92, .06), (.42, 3.36, .46), .0095, 760, ['jaw']), R(grin, MOUTH, (-.26, 3.06, .1), (.26, 3.3, .46), .0095, 240, ['head']), R(hol, INKL, (-.32, 3.2, .18), (.32, 3.54, .42), .013, 220, ['head']), R(iris, GLOW, (-.28, 3.24, .26), (.28, 3.5, .42), .0085, 240, ['head']), R(cracks, TRIM, (-.18, 3.12, .1), (.4, 3.72, .48), .0065, 700, ['head']), R(leak, GLOW2, (.08, 3.44, .08), (.46, 3.88, .4), .0125, 260, ['head']),
               R(hair, BODY, (-.98, 2.8, -1.0), (.98, 4.62, .54), .0165, 2600, ['head', 'hair'], hp), R(hands, BODY, (-1.5, 1.08, .62), (1.5, 1.88, 1.54), .0135, 1700, ['handL', 'handR']), R(wrap, PLATE_D, (-.62, 2.7, -.68), (.62, 3.18, .42), .0165, 900, ['chest']), R(tails, PLATE_D, (-2.56, 2.76, -1.4), (2.56, 4.16, -.2), .0165, 1500, ['s1L', 's2L', 's3L', 's1R', 's2R', 's3R'], tp)]

@creature
def ash():  # Ash: the driver. Burnt down to embers, both hands on a wheel that steers nothing (his face is put on in the game)
    B = sided([('hips', None, (0, 1.75, 0), (0, 2.0, 0)), ('chest', 'hips', (0, 2.15, 0), (0, 2.85, 0)), ('head', 'chest', (0, 3.08, .02), (0, 3.4, .05)), ('hair', 'head', (0, 3.65, -.05), (0, 4.2, -.25)), ('arm*', 'chest', (.52, 2.8, 0)), ('fore*', 'arm*', (.98, 2.22, .12)), ('hand*', 'fore*', (.6, 2.02, .72), (.52, 2.02, .86)), ('wheel', 'chest', (0, 2.02, .9), (0, 2.12, .9)), ('leg*', 'hips', (.2, 1.7, 0)), ('shin*', 'leg*', (.28, .95, .08)), ('foot*', 'shin*', (.28, .2, 0), (.32, .1, .32)), ('coat1', 'hips', (0, 1.75, -.2)), ('coat2', 'coat1', (0, 1.1, -.38), (0, .35, -.6)), ('sc1', 'chest', (-.18, 2.98, -.28)), ('sc2', 'sc1', (-.75, 3.0, -.62)), ('sc3', 'sc2', (-1.3, 2.8, -.85), (-1.9, 3.0, -1.0))])
    core = lambda P: union([ell(P, (0, 2.52, 0), (.42, .42, .28)), ell(P, (0, 1.95, 0), (.3, .34, .24)), cone(P, (0, 2.75, 0), (0, 3.12, .03), .16, .125), tube(mir(P), [(.44, 2.8, 0), (.98, 2.22, .12), (.62, 2.02, .66)], [.17, .125, .1]), tube(mir(P), [(.18, 1.74, 0), (.28, .95, .08), (.28, .24, 0)], [.2, .135, .09])], .07)
    def cracks(P): x, y, z = P[:, 0], P[:, 1], P[:, 2]; n = np.sin(x * 9 + 2.2 * np.sin(y * 6 + 1)) + np.sin(y * 10 + 2 * np.sin(x * 7 + z * 5)); return smax(smax(np.abs(core(P)) - .014, np.abs(n) * .045 - .012, .004), np.maximum(np.maximum(1.9 - y, y - 3.08), .02 - z), .01)
    prof = [(2.92, .4, .29, 0), (2.55, .49, .36, 0), (2.05, .37, .31, 0), (1.72, .45, .4, -.03), (1.1, .64, .58, -.14), (.32, .88, .8, -.28)]
    gap = lambda P: np.abs(P[:, 0]) - .1 - .22 * np.maximum(P[:, 1] - 2.05, 0) - .5 * np.maximum(2.0 - P[:, 1], 0)
    coat = lambda P: smax(shell(robe(P, prof, 7, .1, .5, 5, 1.2), .055), -smax(gap(P), -P[:, 2], .02), .018)
    def cp(v, pal): a = np.arctan2(v[:, 0], v[:, 2] + .28); t = .32 + .5 * (.5 + .5 * np.sin(a * 5 + 2.4)) * (.6 + .4 * np.sin(a * 2.3 + 1.2)); pal[(v[:, 1] < t + .16)] = MANE; pal[(v[:, 1] < t + .07)] = GLOW2; return pal
    lining = lambda P: smax(smax(shell(robe(P, prof, 7, .1, .5, 5, 1.2) + .062, .025), P[:, 1] - 1.75, .01), -smax(gap(P), -P[:, 2], .02), .014)
    def piping(P): d = robe(P, prof, 7, .1, .5, 5, 1.2); return strip(d + .014, np.maximum(np.abs(gap(P) - .025) - .022, np.maximum(.02 - P[:, 2], 1.0 - P[:, 1])), .042)
    def collar(P): r = np.hypot(P[:, 0], P[:, 2] + .02); y = P[:, 1]; d = smax(np.abs(r - .25 - .32 * np.maximum(y - 2.9, 0)) - .03, np.maximum(2.82 - y, y - 3.3 + .5 * P[:, 2] - .07 * np.abs(np.sin(np.arctan2(P[:, 0], P[:, 2]) * 4))), .015); return smax(d, -smax(np.abs(P[:, 0]) - .1 - .5 * np.maximum(y - 2.86, 0), -P[:, 2], .01), .012)
    belt = lambda P: strip(core(P), np.maximum(np.abs((P[:, 0] * .72 + (P[:, 1] - 2.42) * .62)) - .05, np.maximum(np.maximum(1.95 - P[:, 1], P[:, 1] - 2.86), .0 - P[:, 2])), .032)
    def buckle(P): return np.minimum.reduce([box(loc(P, (.2, 2.19, .27), 0, .3, -.7), (0, 0, 0), (.085, .06, .035), .012), torus(P, (0, 1.86, 0), .36, .042, 1, .84), box(P, (0, 1.86, .31), (.085, .07, .03), .015), ell(mir(P), (.3, 2.9, .2), (.05, .05, .04))])
    lampc = lambda P: smax(smin(ell(P, (.66, 2.94, .06), (.27, .25, .25)), torus(loc(P, (.72, 2.96, .22), 1.3, .0), (0, 0, 0), .2, .035), .02), -ell(P, (.72, 2.96, .36), (.17, .17, .16)), .01)
    lens = lambda P: ell(P, (.715, 2.955, .22), (.17, .17, .09))
    def plates(P): N = np.column_stack([-P[:, 0], P[:, 1], P[:, 2]]); d = np.minimum.reduce([smax(ell(N, (.62 + i * .1, 2.92 - i * .13, 0), (.27 - i * .02, .2, .27 - i * .02)), 2.86 - i * .14 - N[:, 1], .015) for i in range(3)]); return np.minimum(d, np.minimum(cone(N, (.66, 3.06, 0), (.82, 3.42, -.1), .06, .004), cone(N, (.8, 2.96, 0), (1.06, 3.2, -.08), .05, .004)))
    def pipes(P): return np.minimum.reduce([smax(tube(P, [(x * .4, 2.3, -.3), (x * .8, 2.6, -.46), (x, 3.0, -.5), (x * 1.25, L, -.56)], [.07, .075, .08, .085], 5), P[:, 1] - L, .01) for x, L in ((.2, 3.62), (.42, 3.86), (-.3, 3.46))])
    prim = lambda P: np.minimum.reduce([smax(np.abs(np.hypot(P[:, 0] - x * 1.25, P[:, 2] + .555) - .09) - .022, np.abs(P[:, 1] - L + .02) - .04, .01) for x, L in ((.2, 3.62), (.42, 3.86), (-.3, 3.46))])
    cuffs = lambda P: tube(mir(P), [(.9, 2.17, .25), (.67, 2.05, .6)], [.135, .165])
    def gloves(P): M = mir(P); d = smin(ell(M, (.58, 2.02, .78), (.11, .12, .11)), None, 0) if False else ell(M, (.58, 2.02, .78), (.115, .125, .11)); return smin(d, np.minimum.reduce([tube(M, [(.6, 2.02 + k, .84), (.5, 2.02 + k, 1.0), (.42, 2.02 + k * .9, .92)], [.042, .042, .03], 3) for k in (.085, .028, -.03, -.088)] + [tube(M, [(.55, 2.12, .8), (.45, 2.15, .86)], [.045, .035], 3)]), .015)
    def boots(P): M = mir(P); d = tube(M, [(.28, .92, .08), (.28, .52, .04), (.28, .2, 0)], [.175, .15, .135]); d = smin(d, box(M, (.3, .09, .12), (.12, .09, .25), .06), .04); return np.minimum(d, smax(ell(M, (.28, .96, .14), (.17, .19, .14)), .84 - M[:, 1], .02))
    bp = lambda v, pal: np.where((v[:, 1] > .86) | (np.abs(v[:, 1] - .4) < .03), TRIM, pal).astype(np.uint8)
    FL = [((0, 3.95, .02), (.04, 4.25, .0), (.02, 4.62, -.2), .15, 0), ((.14, 3.93, .04), (.28, 4.2, .0), (.36, 4.52, -.18), .13, 1), ((.27, 3.8, .02), (.5, 4.0, -.04), (.66, 4.28, -.26), .12, 1), ((.34, 3.62, -.04), (.6, 3.72, -.12), (.86, 3.94, -.34), .11, 1), ((.32, 3.42, -.1), (.52, 3.36, -.2), (.76, 3.5, -.42), .1, 1), ((.14, 3.84, -.24), (.24, 4.1, -.48), (.34, 4.3, -.8), .14, 1), ((0, 3.6, -.32), (.02, 3.76, -.66), (.0, 3.96, -.98), .14, 0), ((.18, 3.4, -.26), (.26, 3.3, -.48), (.36, 3.42, -.74), .1, 1),
          ((.03, 4.02, .16), (-.02, 3.93, .385), (-.07, 3.63, .435), .125, 0), ((-.12, 4.0, .15), (-.2, 3.89, .35), (-.26, 3.68, .385), .11, 0), ((.14, 4.0, .15), (.19, 3.91, .35), (.16, 3.67, .41), .11, 0), ((-.22, 3.95, .12), (-.34, 3.8, .25), (-.385, 3.47, .23), .1, 0), ((.24, 3.95, .12), (.34, 3.8, .25), (.39, 3.5, .22), .1, 0), ((.31, 3.8, .06), (.41, 3.62, .1), (.42, 3.3, .08), .06, 1)]
    def hair(P):
        P = P + V(0, .19, 0); M = mir(P); d = smax(ell(P, (0, 3.66, -.06), (.415, .43, .425)), P[:, 2] - .12 + .6 * np.maximum(3.9 - P[:, 1], 0) - 3 * np.maximum(P[:, 1] - 3.88, 0), .04)
        for a, b, c, r, m in FL: d = smin(d, tube(M if m else P, [a, b, c], [r, r * .72, .005], 6), .025)
        return d
    def hp(v, pal): v = v + V(0, .19, 0); L = np.array([np.linalg.norm((np.column_stack([np.abs(v[:, 0]), v[:, 1:]]) if m else v) - V(*c), axis=1) / np.linalg.norm(np.array(c) - np.array(a)) for a, b, c, r, m in FL]).min(0); pal[L < .72] = MANE; pal[L < .4] = GLOW2; pal[L < .17] = GLOW; return pal
    SO = [(0, 0), (.4, .16), (.9, .1), (1.35, .3), (1.95, .42), (1.62, .1), (1.86, -.08), (1.4, -.1), (.9, -.22), (.45, -.14), (0, -.22)]
    def scarf(P): q = P - V(-.12, 3.02, -.24); x = -q[:, 0]; z = q[:, 2] + .42 * x - .07 * np.sin(x * 5); return smin(smax(poly2(x, q[:, 1] + .1 * np.sin(x * 3), SO), np.abs(z) - .03, .012) * .75, torus(P, (0, 2.98, -.01), .22, .075, 1.05, 1, .1), .03)
    scp = lambda v, pal: np.where(v[:, 0] < -1.5 + .12 * np.sin(v[:, 1] * 16), GLOW2, pal).astype(np.uint8)
    limbs = [b[0] for b in B if b[0][:3] in ('hip', 'che', 'arm', 'for', 'leg', 'shi', 'foo')]
    return B, [R(core, BODY, (-1.16, .1, -.34), (1.16, 3.2, .8), .023, 1500, limbs), R(cracks, GLOW, (-.5, 1.86, 0), (.5, 3.12, .36), .0095, 1000, ['hips', 'chest']), R(coat, CLOTH, (-1.0, .28, -1.24), (1.0, 2.98, .62), .0205, 2400, ['chest', 'hips', 'coat1', 'coat2'], cp), R(lining, CLOTH_D, (-.96, .28, -1.2), (.96, 1.78, .58), .0245, 700, ['coat1', 'coat2']), R(piping, TRIM, (-1.0, .96, 0), (1.0, 2.96, .56), .0145, 760, ['chest', 'hips', 'coat1']), R(collar, CLOTH, (-.5, 2.76, -.5), (.5, 3.56, .42), .0145, 700, ['chest']), R(belt, STEEL_D, (-.5, 1.9, -.02), (.5, 2.92, .4), .0125, 460, ['chest', 'hips']), R(buckle, TRIM, (-.44, 1.76, -.36), (.44, 2.98, .4), .0125, 560, ['chest', 'hips']), R(lampc, STEEL, (.34, 2.64, -.24), (.98, 3.24, .4), .0135, 900, ['chest']), R(lens, GLOW, (.5, 2.74, .1), (.92, 3.16, .34), .014, 200, ['chest']), R(plates, PLATE, (-1.18, 2.52, -.32), (-.3, 3.46, .32), .0145, 900, ['chest']), R(pipes, STEEL_D, (-.52, 2.2, -.7), (.66, 3.9, -.2), .0145, 700, ['chest']), R(prim, TRIM, (-.52, 3.38, -.7), (.68, 3.92, -.42), .0105, 420, ['chest']),
               R(cuffs, PLATE, (-1.1, 1.86, .06), (1.1, 2.36, .8), .0155, 460, ['foreL', 'foreR']), R(gloves, BODY, (-.74, 1.86, .62), (.74, 2.22, 1.08), .0105, 1100, ['handL', 'handR']), R(boots, HORN, (-.48, 0, -.18), (.48, 1.18, .4), .0165, 1000, ['shinL', 'footL', 'shinR', 'footR'], bp), R(hair, BODY, (-.92, 2.98, -1.02), (.92, 4.5, .54), .0155, 2700, ['head', 'hair'], hp), R(scarf, MANE, (-2.16, 2.66, -1.22), (.36, 3.6, .28), .0155, 1300, ['chest', 'sc1', 'sc2', 'sc3'], scp)]

# ==================== the officers: one tall body, many faces and tools ====================
@creature
def officer():
    B = sided([('hips', None, (0, 1.16, 0), (0, 1.36, 0)), ('chest', 'hips', (0, 1.44, 0), (0, 1.86, 0)), ('head', 'chest', (0, 1.98, .02), (0, 2.1, .02)), ('arm*', 'chest', (.31, 1.84, 0)), ('fore*', 'arm*', (.46, 1.45, .0)), ('hand*', 'fore*', (.52, 1.1, .18), (.53, .98, .26)), ('leg*', 'hips', (.13, 1.1, 0)), ('shin*', 'leg*', (.17, .62, .05)), ('foot*', 'shin*', (.17, .13, 0), (.19, .06, .2)), ('coat1', 'hips', (0, 1.12, -.12)), ('coat2', 'coat1', (0, .7, -.24), (0, .2, -.36))])
    core = lambda P: union([ell(P, (0, 1.66, 0), (.26, .28, .18)), ell(P, (0, 1.25, 0), (.19, .2, .16)), cone(P, (0, 1.8, 0), (0, 2.04, .02), .1, .085), tube(mir(P), [(.27, 1.84, 0), (.46, 1.45, 0), (.52, 1.14, .16)], [.105, .08, .065]), tube(mir(P), [(.12, 1.14, 0), (.17, .62, .05), (.17, .16, 0)], [.13, .085, .06])], .05)
    prof = [(1.92, .24, .18, 0), (1.66, .295, .225, 0), (1.34, .225, .19, 0), (1.1, .3, .26, -.02), (.7, .38, .34, -.08), (.18, .5, .46, -.17)]
    gap = lambda P: np.abs(P[:, 0]) - .03 - .5 * np.maximum(1.3 - P[:, 1], 0)
    def coat(P): d = shell(robe(P, prof, 6, .07, .16, 4, 2.2), .045); return smax(d, -smax(gap(P), -P[:, 2], .02), .015)
    def piping(P): d = robe(P, prof, 6, .07, .16, 4, 2.2); return strip(d + .012, np.maximum(np.abs(gap(P) - .02) - .018, .02 - P[:, 2]), .034)
    def lining(P): d = shell(robe(P, prof, 6, .07, .2, 4, 2.2) + .05, .02); return smax(smax(d, P[:, 1] - 1.1, .01), -smax(gap(P), -P[:, 2], .02), .01)
    def collar(P): r = np.hypot(P[:, 0], P[:, 2] + .01); y = P[:, 1]; d = smax(np.abs(r - .155 - .22 * np.maximum(y - 1.92, 0)) - .022, np.maximum(1.88 - y, y - 2.13 - .22 * -P[:, 2]), .01); return smax(d, -smax(np.abs(P[:, 0]) - .05 - .25 * np.maximum(y - 1.92, 0), -P[:, 2], .01), .01)
    def pads(P): M = mir(P); a = smax(ell(M, (.37, 1.9, 0), (.2, .13, .19)), 1.85 - M[:, 1], .015); b = smax(ell(M, (.42, 1.82, 0), (.165, .13, .165)), 1.76 - M[:, 1], .015); return np.minimum(a, b)
    def rims(P): M = mir(P); return np.minimum.reduce([strip(ell(M, (.37, 1.9, 0), (.2, .13, .19)), np.abs(M[:, 1] - 1.865) - .016, .016), strip(ell(M, (.42, 1.82, 0), (.165, .13, .165)), np.abs(M[:, 1] - 1.775) - .015, .016), torus(P, (0, 1.36, 0), .215, .024, 1, .84), box(P, (0, 1.36, .185), (.05, .045, .02), .01), smax(np.abs(np.hypot(M[:, 0] - .52, 0) * 0 + segdist(M, (.505, 1.2, .11), (.512, 1.165, .135)) - .1) - .016, segdist(M, (.505, 1.2, .11), (.512, 1.165, .135)) - .115, .01) + 9])
    sash = lambda P: strip(robe(P, prof, 6, .07, .16, 4, 2.2), np.maximum(np.abs(P[:, 0] * .8 + (P[:, 1] - 1.62) * .62) - .04, np.maximum(1.4 - P[:, 1], P[:, 1] - 1.86)), .022)
    cuffs = lambda P: tube(mir(P), [(.485, 1.32, .06), (.515, 1.14, .16)], [.085, .115])
    def gloves(P): M = mir(P); return smin(ell(M, (.525, 1.07, .2), (.07, .075, .075)), claws(M, (.525, 1.05, .21), [(.46, .93, .27), (.505, .9, .29), (.555, .9, .29), (.6, .94, .27)], .032, .22), .02)
    def boots(P): M = mir(P); d = tube(M, [(.17, .6, .05), (.17, .35, .02), (.17, .14, 0)], [.115, .1, .09]); d = smin(d, box(M, (.18, .06, .08), (.075, .06, .16), .045), .03); return np.minimum(d, smax(tube(M, [(.17, .66, .05), (.17, .57, .05)], [.125, .12]), .54 - M[:, 1], .01))
    bp = lambda v, pal: np.where((v[:, 1] > .55), TRIM, pal).astype(np.uint8)
    limbs = [b[0] for b in B if b[0] not in ('head', 'coat1', 'coat2', 'handL', 'handR')]
    return B, [R(core, BODY, (-.62, .08, -.24), (.62, 2.1, .3), .0165, 1300, limbs), R(coat, CLOTH, (-.6, .1, -.72), (.6, 1.98, .36), .0135, 2200, ['chest', 'hips', 'coat1', 'coat2']), R(lining, CLOTH_D, (-.56, .1, -.68), (.56, 1.12, .32), .0165, 600, ['coat1', 'coat2']), R(piping, TRIM, (-.6, .16, 0), (.6, 1.94, .34), .0105, 760, ['chest', 'hips', 'coat1', 'coat2']), R(collar, CLOTH, (-.26, 1.84, -.26), (.26, 2.24, .24), .0095, 500, ['chest']), R(pads, PLATE, (-.6, 1.72, -.22), (.6, 2.06, .22), .0125, 760, ['chest']), R(rims, TRIM, (-.62, 1.28, -.24), (.62, 1.9, .24), .0105, 620, ['chest', 'hips']), R(sash, GLOW2, (-.34, 1.36, 0), (.34, 1.9, .3), .0105, 300, ['chest']), R(cuffs, PLATE, (-.66, 1.0, -.06), (.66, 1.42, .3), .0125, 420, ['foreL', 'foreR']), R(gloves, BODY, (-.64, .88, .1), (.64, 1.16, .34), .0085, 900, ['handL', 'handR']), R(boots, HORN, (-.31, 0, -.12), (.31, .8, .27), .0125, 800, ['shinL', 'footL', 'shinR', 'footR'], bp)]

def prop(f): B = [('p', None, (0, 0, 0), (0, .1, 0))]; MOD[f.__name__] = lambda: (B, f()); return f
# --- faces: the origin is the neck, the head is centred at y=.2
FACE = lambda P: smin(smin(ell(P, (0, .23, .01), (.165, .19, .18)), ell(P, (0, .1, .06), (.105, .1, .12)), .05), cone(P, (0, .2, .17), (0, .13, .215), .018, .024), .025)
def eyed(P, d, tilt=-.4, sx=.05, sy=.024, y=.225, x=.07): return smax(d, -ell(loc(mir(P), (x, y, .17), 0, .25, tilt), (0, 0, 0), (sx, sy, .09)), .006)
glow = lambda y=.225, x=.07, r=(.055, .038, .05): (lambda P: ell(mir(P), (x, y, .115), r))
@prop
def hd_clerk():
    def mask(P): d = eyed(P, FACE(P), -.35); return smax(d, -smax(np.abs(P[:, 1] - .062) - .007, np.maximum(np.abs(P[:, 0]) - .05, .1 - P[:, 2]), .003), .003)
    def cap(P): q = loc(P, (0, .36, -.01), .1); d = smax(np.hypot(q[:, 0], q[:, 2]) - .2 - .28 * np.maximum(q[:, 1], 0), np.abs(q[:, 1] - .05) - .1, .03); br = smax(ell(q, (0, -.05, .16), (.17, .035, .15)), .02 - q[:, 2], .02); return np.minimum(d, br)
    band = lambda P: (lambda q: np.minimum(smax(np.abs(np.hypot(q[:, 0], q[:, 2]) - .205) - .02, np.abs(q[:, 1] + .02) - .032, .008), slab(loc(q, (0, .075, .245), -.25), [(-.05, -.05), (.05, -.05), (.07, .06), (0, .02 + .08), (-.07, .06)], .012)))(loc(P, (0, .36, -.01), .1))
    mono = lambda P: np.minimum(smax(np.abs(np.hypot(P[:, 0] + .07, P[:, 1] - .225) - .06) - .01, np.abs(P[:, 2] - .175) - .018, .005), tube(P, [(-.125, .2, .17), (-.15, .08, .12), (-.12, -.06, .14)], [.006, .006, .006]))
    return [R(mask, PLATE, (-.2, -.02, -.2), (.2, .44, .25), .0085, 900), R(glow(), GLOW, (-.14, .18, .04), (.14, .28, .18), .008, 120), R(cap, CLOTH, (-.32, .24, -.32), (.32, .56, .36), .0125, 700), R(band, TRIM, (-.24, .28, -.26), (.24, .56, .3), .0085, 460), R(mono, TRIM, (-.18, -.08, .08), (.02, .31, .21), .0065, 300)]
@prop
def hd_censor():
    hood = lambda P: smax(union([ell(P, (0, .22, -.01), (.2, .23, .21)), tube(P, [(0, .38, -.08), (0, .46, -.22), (0, .42, -.34)], [.12, .07, .01])], .05), -ell(P, (0, .2, .14), (.14, .18, .16)), .01)
    mask = lambda P: smax(FACE(P), .02 - P[:, 2], .01)
    bar = lambda P: box(P, (0, .235, .16), (.235, .055, .065), .012); slit = lambda P: box(P, (0, .235, .222), (.19, .011, .014), .004)
    tape = lambda P: np.minimum(box(loc(P, (0, .08, .15), 0, 0, .5), (0, 0, 0), (.09, .018, .045), .006), box(loc(P, (0, .08, .15), 0, 0, -.5), (0, 0, 0), (.09, .018, .045), .006))
    return [R(hood, CLOTH, (-.23, -.05, -.38), (.23, .54, .23), .0105, 800), R(mask, PLATE, (-.18, -.02, 0), (.18, .44, .24), .0095, 500), R(bar, BODY, (-.26, .16, .08), (.26, .31, .24), .0125, 160), R(slit, GLOW, (-.21, .21, .19), (.21, .26, .25), .007, 90), R(tape, GLOW2, (-.11, .0, .09), (.11, .16, .21), .007, 200)]
@prop
def hd_bucket():
    q_ = lambda P: loc(P, (0, .2, .01), .06, 0, .06)
    def bucket(P): q = q_(P); r = np.hypot(q[:, 0], q[:, 2]); d = smax(np.abs(r - .19 + .1 * q[:, 1]) - .014, np.abs(q[:, 1]) - .235, .006); d = np.minimum(d, smax(r - .175, np.abs(q[:, 1] - .225) - .014, .006)); d = d - .012 * ((np.abs(q[:, 1] + .2) < .02) | (np.abs(q[:, 1] - .12) < .016)); return smax(d, -smax(ell(loc(mir(q), (.075, .02, .18), 0, 0, -.35), (0, 0, 0), (.055, .024, .09)), -q[:, 2], .005), .005)
    dark = lambda P: ell(P, (0, .2, .01), (.155, .19, .15)); eyes = lambda P: ell(q_(mir(P)), (.075, .02, .13), (.055, .035, .035))
    def paint(P): q = q_(P); r = np.hypot(q[:, 0], q[:, 2]); return smin(smax(r - .195, np.abs(q[:, 1] - .24) - .026, .015), drips(q, [(-.12, .24, .1, .13, .03), (.03, .24, .13, .185, .026), (.13, .24, .04, .12, .03), (.18, .24, .1, -.03, .03), (-.18, .24, .03, .02, .028), (-.05, .24, .06, -.18, .03), (.1, .24, .12, -.15, .028)]), .02)
    han = lambda P: smax(np.abs(np.hypot(P[:, 0] / 1.05, (P[:, 1] - .3) * 1.0) - .21) - .011, np.maximum(np.abs(P[:, 2]) - .012, P[:, 1] - .3), .005)
    return [R(bucket, STEEL, (-.24, -.07, -.23), (.24, .47, .25), .0085, 900), R(dark, BODY, (-.17, 0, -.15), (.17, .4, .17), .02, 160), R(eyes, GLOW, (-.15, .16, .08), (.15, .28, .19), .008, 120), R(paint, PLATE, (-.24, .16, -.25), (.24, .5, .26), .0095, 700), R(han, TRIM, (-.25, .05, -.03), (.25, .32, .03), .0085, 200)]
@prop
def hd_sweep():
    def mask(P): M = mir(P); d = smin(FACE(P), ell(P, (0, .09, .15), (.08, .075, .09)), .03); return np.minimum(d, cone(M, (.07, .08, .14), (.15, .05, .2), .045, .05))
    gog = lambda P: smax(np.abs(np.hypot(mir(P)[:, 0] - .075, P[:, 1] - .23) - .06) - .016, np.abs(P[:, 2] - .17) - .035, .01); lens = lambda P: smax(np.hypot(mir(P)[:, 0] - .075, P[:, 1] - .23) - .055, np.abs(P[:, 2] - .165) - .025, .008)
    hat = lambda P: (lambda q: np.minimum(smax(ell(q, (0, 0, 0), (.215, .18, .225)), .0 - q[:, 1], .01), np.minimum(smax(ell(q, (0, .0, .05), (.25, .025, .27)), -9 + 0 * q[:, 0], .01), smax(ell(q, (0, .0, 0), (.035, .21, .235)), -q[:, 1], .01))))(loc(P, (0, .3, 0), -.12))
    filt = lambda P: cone(mir(P), (.155, .046, .205), (.175, .038, .232), .058, .056)
    return [R(mask, BODY, (-.22, -.02, -.2), (.22, .44, .28), .0105, 700), R(gog, TRIM, (-.17, .14, .12), (.17, .32, .22), .0075, 420), R(lens, GLOW, (-.14, .16, .13), (.14, .3, .2), .0095, 160), R(hat, GLOW2, (-.27, .24, -.25), (.27, .54, .35), .0115, 600), R(filt, STEEL, (-.25, -.03, .15), (.25, .11, .3), .0095, 260)]
@prop
def hd_smile():  # the pleased one: fox eyes, a grin that reaches the ears
    def mask(P):
        d = eyed(P, FACE(P), -.55, .062, .017, .24, .075); g = np.abs(P[:, 1] - .055 - 7 * P[:, 0] ** 2) - .024 * (1 - (P[:, 0] / .12) ** 2); return smax(d, -smax(g, np.maximum(np.abs(P[:, 0]) - .115, .02 - P[:, 2]), .004), .004)
    teeth = lambda P: ell(P, (0, .09, .055), (.118, .06, .095)) + .006 * (np.abs((np.abs(P[:, 0]) * 24) % 1 - .5) < .12)
    def ears(P): return tube(mir(P), [(.09, .36, .02), (.15, .5, .0), (.19, .64, -.06)], [.07, .05, .005])
    hair = lambda P: np.minimum.reduce([tube(P, [(x, .38, .06), (x * 1.6, .5, .1), (x * 2.2 + .03, .54, .02 - abs(x))], [.06, .05, .005], 3) for x in (-.1, -.03, .05, .12)] + [smax(ell(P, (0, .27, -.03), (.18, .19, .18)), .2 - P[:, 1] + .5 * P[:, 2], .02)])
    return [R(mask, PLATE, (-.2, -.02, -.2), (.2, .44, .25), .0075, 1000), R(glow(.24, .075, (.065, .03, .05)), GLOW, (-.15, .2, .04), (.15, .28, .18), .008, 120), R(teeth, TOOTH, (-.13, .02, 0), (.13, .16, .16), .0075, 260), R(ears, HORN, (-.22, .28, -.08), (.22, .68, .1), .0105, 300), R(hair, MANE, (-.32, .16, -.22), (.38, .6, .18), .0115, 700)]
@prop
def hd_ruler():  # the perfect face, crowned with set squares
    def mask(P): d = eyed(P, FACE(P), 0, .05, .016); return smax(d, -smax(np.abs(P[:, 1] - .07 - 1.5 * P[:, 0] ** 2) - .008, np.maximum(np.abs(P[:, 0]) - .06, .1 - P[:, 2]), .003), .003)
    hair = lambda P: smax(ell(P, (0, .27, -.03), (.19, .2, .2)), np.minimum(P[:, 2] - .08, .3 - P[:, 1]) + .0, .02) + .008 * np.sin(P[:, 0] * 60)
    def squares(P):
        d = None
        for a, s in ((0, 1.25), (.55, 1), (-.55, 1), (1.05, .8), (-1.05, .8)): q = loc(P, (.2 * math.sin(a), .34 + .16 * math.cos(a), -.05), 0, 0, -a); T = [(-.09 * s, 0), (.09 * s, 0), (.0, .34 * s)]; H = [(-.04 * s, .035 * s), (.04 * s, .035 * s), (0, .19 * s)]; e = smax(slab(q, T, .012), -poly2(q[:, 0], q[:, 1], H), .004); d = e if d is None else np.minimum(d, e)
        return d
    line = lambda P: np.maximum(np.maximum(np.abs(P[:, 0]) - .008, np.abs(FACE(P)) - .008), .02 - P[:, 2])
    return [R(mask, PLATE, (-.2, -.02, -.2), (.2, .44, .25), .0085, 900), R(glow(), GLOW, (-.14, .18, .04), (.14, .28, .18), .008, 120), R(hair, HORN, (-.22, .1, -.25), (.22, .5, .16), .0105, 600), R(squares, TRIM, (-.5, .28, -.09), (.5, .98, 0), .0095, 1100), R(line, GLOW2, (-.02, 0, .02), (.02, .44, .24), .006, 200)]
@prop
def hd_janus():  # the director: a face to each side, both saying 'over there'
    def two(P):
        d = None
        for s in (1, -1): q = loc(P, (.075 * s, 0, 0), 0, s * .95); e = eyed(q, FACE(q), -.2); e = smax(e, -smax(np.abs(q[:, 1] - .065) - .009, np.maximum(np.abs(q[:, 0]) - .045, .1 - q[:, 2]), .003), .003); d = e if d is None else smin(d, e, .02)
        return d
    def eyes(P): return np.minimum(*[ell(mir(loc(P, (.075 * s, 0, 0), 0, s * .95)), (.07, .225, .115), (.055, .035, .05)) for s in (1, -1)])
    def arrows(P):
        d = None
        for s in (1, -1): d2 = np.minimum(tube(P, [(.08 * s, .4, -.02), (.2 * s, .56, -.05), (.4 * s, .58, -.04)], [.03, .026, .022]), slab(loc(P, (.4 * s, .58, -.04)), [(0, -.09), (.17 * s, 0), (0, .09), (.035 * s, 0)][::s], .018)); e2 = np.minimum(tube(P, [(.18 * s, .53, -.05), (.24 * s, .7, -.06), (.36 * s, .78, -.05)], [.022, .02, .018]), slab(loc(P, (.36 * s, .78, -.05), 0, 0, .5 * s), [(0, -.07), (.13 * s, 0), (0, .07), (.03 * s, 0)][::s], .015)); e = np.minimum(d2, e2); d = e if d is None else np.minimum(d, e)
        return d
    hat = lambda P: smax(ell(P, (0, .34, -.02), (.24, .14, .19)), .3 - P[:, 1], .02)
    return [R(two, PLATE, (-.32, -.02, -.22), (.32, .46, .26), .0095, 1500), R(eyes, GLOW, (-.3, .17, -.06), (.3, .28, .2), .009, 200), R(arrows, TRIM, (-.62, .36, -.1), (.62, .92, .02), .0095, 900), R(hat, CLOTH_D, (-.26, .26, -.22), (.26, .5, .2), .0125, 300)]
@prop
def hd_weld():  # the peeler: a welder's visor over rubber
    helm = lambda P: smax(smin(ell(P, (0, .22, .0), (.2, .23, .21)), box(P, (0, .16, .1), (.15, .2, .12), .07), .05), -.04 - P[:, 1], .02); win = lambda P: smax(np.abs(np.maximum(np.abs(P[:, 0]) / .135, np.abs(P[:, 1] - .24) / .065) - 1) * .07 - .014, np.abs(P[:, 2] - .22) - .02, .008); eye = lambda P: box(P, (0, .24, .195), (.125, .055, .025), .01)
    fins = lambda P: np.minimum.reduce([slab(loc(P, (x, .36, -.02), 0, math.pi / 2), [(-.16, 0), (-.2, .17 + a), (-.04, .15 + a), (.14, .0)], .014) for x, a in ((0, .1), (.09, .02), (-.09, .02))]); bolt = lambda P: cone(mir(P), (.17, .2, .02), (.225, .2, .02), .055, .045); vents = lambda P: np.minimum.reduce([box(P, (0, y, .222), (.08, .008, .012), .003) for y in (.04, .07, .1)])
    return [R(helm, PLATE, (-.24, -.07, -.24), (.24, .48, .25), .0115, 700), R(win, TRIM, (-.17, .14, .17), (.17, .34, .26), .0085, 260), R(eye, GLOW, (-.15, .17, .16), (.15, .31, .23), .01, 100), R(fins, GLOW2, (-.12, .3, -.26), (.12, .68, .18), .0105, 460), R(bolt, STEEL, (-.25, .12, -.06), (.25, .28, .1), .0105, 220), R(vents, BODY, (-.1, .02, .2), (.1, .12, .24), .0065, 120)]
@prop
def hd_tembel():  # the closed circle: a field hat pulled down over a smooth face
    def mask(P): d = eyed(P, FACE(P), .25, .045, .02, .2); return smax(d, -smax(np.abs(P[:, 1] - .075 + 1.6 * P[:, 0] ** 2) - .007, np.maximum(np.abs(P[:, 0]) - .05, .1 - P[:, 2]), .003), .003)
    def hat(P): r = np.hypot(P[:, 0], P[:, 2]); a = np.arctan2(P[:, 0], P[:, 2]); y = P[:, 1] - .3; dome = smax(np.hypot(r / .215, np.maximum(y, 0) / .22) * .2 - .2, -y - .02, .02); brim = smax(np.abs(y + .35 * (r - .2) + .012 * np.sin(a * 5)) - .016, np.abs(r - .25) - .085, .01); return smin(dome, brim, .015)
    wheat = lambda P: np.minimum.reduce([ell(loc(P, (.2 + .012 * (i % 2), .36 + i * .035, .06), 0, 0, -.35 + .7 * (i % 2)), (0, 0, 0), (.016, .032, .016)) for i in range(7)])
    return [R(mask, PLATE, (-.2, -.02, -.2), (.2, .44, .25), .0085, 800), R(glow(.2), GLOW, (-.14, .15, .04), (.14, .25, .18), .008, 120), R(hat, CLOTH, (-.36, .2, -.36), (.36, .56, .36), .0105, 700), R(wheat, TRIM, (.15, .3, .02), (.27, .64, .1), .0075, 260)]
# --- tools: the origin is the fist, the shaft stands along y
SH = lambda P, a, b, r=.024: cone(P, (0, a, 0), (0, b, 0), r, r)
@prop
def wp_stamp():
    head = lambda P: np.minimum(box(P, (0, 1.12, .0), (.3, .15, .19), .05), np.minimum(cone(P, (0, .9, 0), (0, 1.0, 0), .07, .11), box(P, (.34, 1.12, 0), (.05, .19, .23), .02))); pad = lambda P: box(P, (.42, 1.12, 0), (.035, .165, .2), .015)
    def letter(P): u, w = P[:, 2], P[:, 1] - 1.12; ring = np.abs(np.hypot(u, w) - .115) - .016; x = np.minimum(np.abs(u - w), np.abs(u + w)) * .7 - .014; return np.maximum(np.minimum(ring, np.maximum(x, np.hypot(u, w) - .1)), np.abs(P[:, 0] - .462) - .014)
    return [R(lambda P: SH(P, -.75, .95), WOOD, (-.04, -.8, -.04), (.04, 1.0, .04), .0125, 200), R(head, CLOTH_D, (-.34, .84, -.26), (.42, 1.34, .26), .0135, 700), R(pad, GLOW2, (.37, .93, -.23), (.47, 1.31, .23), .0135, 200), R(letter, PLATE, (.43, .96, -.16), (.49, 1.28, .16), .0085, 400), R(lambda P: np.minimum.reduce([torus(P, (0, y, 0), .032, .018) for y in (-.72, -.3, .3, .88)]), TRIM, (-.07, -.78, -.07), (.07, .94, .07), .0085, 400)]
@prop
def wp_shears():
    def half(s): return lambda P: slab(loc(P, (0, .32, .016 * s), 0, 0, -.2 * s), [(-.045 * s, -.12), (.05 * s, -.12), (.085 * s, .4), (.05 * s, .95), (-.015 * s, 1.12), (-.03 * s, .4)][::s], .014)
    grip = lambda P: np.minimum.reduce([smax(np.abs(np.hypot((P[:, 0] - .11 * s) / .8, P[:, 1] + .08) - .12) - .024, np.abs(P[:, 2]) - .022, .012) for s in (1, -1)] + [cone(mir(P), (.02, .28, 0), (.08, .05, 0), .032, .028)])
    return [R(half(1), STEEL, (-.1, .1, -.03), (.44, 1.5, .06), .0095, 400), R(half(-1), STEEL, (-.44, .1, -.06), (.1, 1.5, .03), .0095, 400), R(grip, GLOW2, (-.26, -.26, -.05), (.26, .34, .05), .0105, 700), R(lambda P: smax(np.hypot(P[:, 0], P[:, 1] - .32) - .055, np.abs(P[:, 2]) - .055, .015), TRIM, (-.08, .24, -.07), (.08, .4, .07), .0085, 160)]
@prop
def wp_broom():
    brush = lambda P: smax(box(P, (0, 1.12 + .0, 0), (.3, .16, .075), .03), -9 + 0 * P[:, 0], .01) + .016 * np.sin(P[:, 0] * 70) * (P[:, 1] > 1.02)
    return [R(lambda P: SH(P, -.7, .98), WOOD, (-.04, -.74, -.04), (.04, 1.02, .04), .0125, 200), R(lambda P: box(P, (0, .98, 0), (.33, .06, .1), .025), STEEL, (-.36, .9, -.13), (.36, 1.06, .13), .0135, 220), R(brush, MANE, (-.34, .94, -.1), (.34, 1.32, .1), .0105, 1100), R(lambda P: np.minimum.reduce([cone(mir(P), (.3, .98, 0), (.44, 1.16, 0), .04, .004), torus(P, (0, .3, 0), .03, .016), torus(P, (0, -.3, 0), .03, .016)]), TRIM, (-.48, -.34, -.06), (.48, 1.2, .06), .0095, 420)]
@prop
def wp_roller():
    roll = lambda P: smax(np.hypot(P[:, 1] - 1.22, P[:, 2]) - .115 - .008 * np.sin(np.arctan2(P[:, 1] - 1.22, P[:, 2]) * 9 + P[:, 0] * 16), np.abs(P[:, 0]) - .3, .03); pp = lambda v, pal: np.where(np.sin(v[:, 0] * 14 + np.arctan2(v[:, 1] - 1.22, v[:, 2])) > .55, GLOW, pal).astype(np.uint8)
    frame = lambda P: np.minimum.reduce([cone(P, (0, .7, 0), (0, .96, 0), .022, .022), cone(P, (0, .96, 0), (.36, .98, 0), .02, .02), cone(P, (.36, .98, 0), (.36, 1.22, 0), .02, .02), cone(P, (.36, 1.22, 0), (-.33, 1.22, 0), .02, .02)])
    return [R(lambda P: SH(P, -.7, .75, .028), WOOD, (-.04, -.76, -.04), (.04, .8, .04), .0125, 200), R(roll, PLATE, (-.34, 1.06, -.15), (.34, 1.38, .15), .0115, 700, None, pp), R(frame, STEEL_D, (-.38, .66, -.04), (.4, 1.26, .04), .0105, 360), R(lambda P: drips(P, [(-.2, 1.16, .92, .06, .028), (.05, 1.14, .98, .08, .024), (.2, 1.16, .86, .05, .026)]), PLATE, (-.25, .8, .0), (.25, 1.2, .12), .0095, 260)]
@prop
def wp_marker():
    body = lambda P: np.minimum(cone(P, (0, -.55, 0), (0, .85, 0), .07, .07), cone(P, (0, .85, 0), (0, 1.0, 0), .07, .038)); nib = lambda P: cone(P, (0, 1.0, 0), (0, 1.26, 0), .036, .004); band = lambda P: np.minimum.reduce([torus(P, (0, y, 0), .072, .018) for y in (-.5, .3, .84)] + [box(P, (.09, -.2, 0), (.012, .3, .018), .006)])
    ink_ = lambda P: np.minimum.reduce([tube(P, [(.0, 1.2, .0), (.14, 1.05, .05), (.2, .8, .0), (.12, .6, -.04)], [.016, .024, .03, .006]), tube(P, [(0, 1.16, 0), (-.13, 1.0, -.04), (-.16, .74, .02)], [.014, .022, .005])])
    return [R(body, PLATE, (-.09, -.64, -.09), (.09, 1.05, .09), .0135, 500), R(nib, GLOW2, (-.05, .97, -.05), (.05, 1.28, .05), .0085, 160), R(band, TRIM, (-.12, -.54, -.12), (.12, .9, .12), .0105, 460), R(ink_, GLOW2, (-.22, .5, -.08), (.25, 1.24, .1), .0095, 360)]
@prop
def wp_ruler():
    blade = lambda P: slab(P, [(-.11, .2), (.11, .2), (.11, 1.72), (-.04, 1.9), (-.11, 1.72)], .02); marks = lambda P: np.minimum.reduce([box(P, (.11 - (.05 if i % 4 == 0 else .028), .3 + i * .075, 0), (.05 if i % 4 == 0 else .028, .008, .026), .002) for i in range(19)])
    guard = lambda P: np.minimum.reduce([box(P, (0, .17, 0), (.26, .035, .05), .015), ell(mir(P), (.28, .17, 0), (.05, .06, .05)), ell(P, (0, -.28, 0), (.055, .055, .055))])
    return [R(blade, TRIM, (-.14, .16, -.04), (.14, 1.94, .04), .0105, 420), R(marks, INKL, (0, .28, -.03), (.12, 1.7, .03), .0065, 700), R(guard, PLATE, (-.35, -.36, -.08), (.35, .25, .08), .0115, 460), R(lambda P: SH(P, -.24, .16, .032) + .004 * np.sin(P[:, 1] * 90), BODY, (-.05, -.28, -.05), (.05, .2, .05), .0095, 220)]
@prop
def wp_scraper():
    bl = lambda P: slab(P, [(-.12, .5), (.12, .5), (.36, .95), (.4, 1.25), (-.4, 1.25), (-.36, .95)], .018); edge = lambda P: slab(P, [(-.4, 1.2), (.4, 1.2), (.42, 1.34), (-.42, 1.34)], .01)
    peel = lambda P: np.minimum.reduce([slab(loc(P, (x, 1.32, .02), -.5, 0, r), [(-.09, 0), (.09, 0), (.07, .26), (-.06, .22)], .01, 3, 5) for x, r in ((-.22, .3), (.04, -.1), (.27, -.4))])
    return [R(lambda P: np.minimum(SH(P, -.4, .52, .045), ell(P, (0, -.42, 0), (.06, .06, .06))), GLOW2, (-.07, -.5, -.07), (.07, .56, .07), .0125, 260), R(bl, STEEL, (-.44, .46, -.04), (.44, 1.3, .04), .0115, 420), R(edge, PLATE, (-.45, 1.16, -.03), (.45, 1.38, .03), .0095, 200), R(peel, MANE, (-.45, 1.26, -.3), (.5, 1.64, .2), .0095, 600), R(lambda P: np.minimum(torus(P, (0, .5, 0), .05, .025), torus(P, (0, .1, 0), .046, .016)), TRIM, (-.09, .06, -.09), (.09, .55, .09), .0095, 260)]
@prop
def wp_query():  # not my department: a tower shield with a question on it
    O = [(-.36, .5), (0, .62), (.36, .5), (.4, -.3), (0, -.72), (-.4, -.3)]; Q = lambda P: loc(P, (0, .06, .14))
    sh = lambda P: slab(Q(P), O, .03, .7); rim = lambda P: smax(np.abs(poly2(Q(P)[:, 0], Q(P)[:, 1], O) + .012) - .032, np.abs(Q(P)[:, 2] + .7 * Q(P)[:, 0] ** 2) - .05, .015) * .85
    def mark(P): q = Q(P); z = q[:, 2] + .7 * q[:, 0] ** 2; pts = [(-.12, .27), (-.07, .38), (.04, .41), (.13, .33), (.11, .2), (.02, .11), (0, .0)]; d = np.minimum.reduce([segdist(np.column_stack([q[:, 0], q[:, 1], 0 * z]), (*pts[i], 0), (*pts[i + 1], 0)) for i in range(6)] + [np.hypot(q[:, 0], q[:, 1] + .14) - .012]) - .036; return smax(d, np.abs(z - .034) - .016, .006)
    return [R(sh, CLOTH, (-.44, -.7, -.06), (.44, .74, .22), .0125, 500), R(rim, TRIM, (-.46, -.74, -.1), (.46, .76, .22), .0115, 700), R(mark, GLOW, (-.2, -.16, .06), (.2, .54, .22), .0085, 500)]
@prop
def mantle():  # what a small tyrant puts on: stacked plates, a feather collar, a standard on the back (origin: the chest bone)
    def plates(P): M = mir(P); return np.minimum.reduce([smax(ell(M, (.44 + i * .075, .52 - i * .11, 0), (.27 - i * .02, .17, .26 - i * .02)), .44 - i * .115 - M[:, 1], .02) for i in range(3)])
    def rims(P): M = mir(P); return np.minimum.reduce([strip(ell(M, (.44 + i * .075, .52 - i * .11, 0), (.27 - i * .02, .17, .26 - i * .02)), np.abs(M[:, 1] - .465 + i * .115) - .02, .02) for i in range(3)] + [cone(M, (.52, .62, 0), (.66, .92, -.04), .05, .004), cone(M, (.66, .5, 0), (.86, .74, -.04), .045, .004)])
    def feath(P):
        d = None
        for i in range(13): a = (i - 6) / 6 * 1.95 + math.pi; x, z = .17 * math.sin(a), .13 * math.cos(a) - .02; L = .34 + .05 * (i % 2); e = tube(P, [(x, .46, z), (x * 1.9, .46 + L * .5, z * 1.7), (x * 2.5, .46 + L, z * 2.5)], [.055, .06, .004], 3); d = e if d is None else np.minimum(d, e)
        return d
    return [R(plates, PLATE, (-.9, .12, -.3), (.9, .74, .3), .0165, 1100), R(rims, TRIM, (-.9, .12, -.3), (.9, .96, .3), .0135, 1100), R(feath, MANE, (-.5, .4, -.44), (.5, .92, .12), .0125, 1100)]

@prop
def pr_shell():  # an empty memory: a conch of clouded crystal, still faintly lit
    pts = [(.0105 * i * math.sin(i * .95) * .8, .46 - .05 * i, .0105 * i * math.cos(i * .95) * .8) for i in range(15)]; rad = [.006 + .0088 * i for i in range(15)]; S = spline([(*a, r) for a, r in zip(pts, rad)], 3)
    body = lambda P: smax(chain(P, [tuple(a[:3]) for a in S], [float(a[3]) for a in S]), -ell(P, (.07, -.27, .12), (.09, .13, .09)), .012)
    spikes = lambda P: np.minimum.reduce([cone(P, tuple(np.array(S[k][:3]) * [1.6, 1, 1.6]), tuple(np.array(S[k][:3]) * [4.2, 1, 4.2] + np.array([0, .05, 0])), .02 + k * .0004, .003) for k in range(27, 42, 5)])
    return [R(body, PLATE, (-.3, -.44, -.3), (.3, .5, .3), .0105, 560), R(spikes, TRIM, (-.62, -.4, -.62), (.62, .3, .62), .0095, 260), R(lambda P: ell(P, (.06, -.26, .1), (.075, .11, .075)), GLOW, (-.04, -.4, 0), (.16, -.12, .2), .011, 120)]
@prop
def wp_wheel():  # a steering wheel, torn off with the column still on it: a crescent moon where the horn should be
    rim = lambda P: np.hypot(np.hypot(P[:, 0], P[:, 1]) - .54, P[:, 2]) - .055 - .006 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 40)
    def gold(P): a = np.arctan2(P[:, 0], P[:, 1]); r = np.hypot(P[:, 0], P[:, 1]); d = np.minimum.reduce([smax(np.hypot(r - .54, P[:, 2]) - .07, np.abs(np.angle(np.exp(1j * (a - t)))) * .54 - .03, .012) for t in (0, 2.094, -2.094, math.pi, 1.047, -1.047)]); return np.minimum(d, smax(np.abs(r - .17) - .025, np.abs(P[:, 2] - .03) - .04, .01))
    def spokes(P): d = np.minimum.reduce([smax(slab(loc(P, (0, 0, 0), 0, 0, t), [(-.07, .1), (.07, .1), (.035, .52), (-.035, .52)], .022), 0 * P[:, 0] - 9, .01) for t in (math.pi / 2, -math.pi / 2, math.pi)]); return np.minimum(d, smax(np.hypot(P[:, 0], P[:, 1]) - .17, np.abs(P[:, 2]) - .05, .03))
    moon = lambda P: smax(smax(np.hypot(P[:, 0], P[:, 1]) - .115, .1 - np.hypot(P[:, 0] - .055, P[:, 1] - .03), .006), np.abs(P[:, 2] - .06) - .025, .008)
    def col(P): d = smax(cone(P, (0, 0, -.02), (0, -.06, -.36), .06, .05), -.3 + .04 * np.sin(P[:, 0] * 60) - P[:, 2], .01); return d
    wires = lambda P: np.minimum.reduce([tube(P, [(x, -.05, -.26), (x * 2.5, -.18, -.36), (x * 3 + s, -.42, -.3), (x * 4 - s, -.62, -.22)], [.014, .014, .012, .008], 4) for x, s in ((.02, .05), (-.025, .03), (.0, -.06))])
    return [R(rim, CLOTH_D, (-.64, -.64, -.1), (.64, .64, .1), .0115, 1100), R(gold, TRIM, (-.64, -.64, -.1), (.64, .64, .1), .0105, 700), R(spokes, STEEL, (-.56, -.56, -.07), (.56, .2, .07), .0115, 460), R(moon, GLOW, (-.13, -.13, .02), (.13, .13, .1), .0085, 200), R(col, STEEL_D, (-.1, -.16, -.4), (.1, .1, 0), .0115, 200), R(wires, GLOW2, (-.22, -.68, -.42), (.22, 0, -.16), .0085, 360)]

def run(names, out):
    for k in names: out[k] = pack(k, *MOD[k]())
if __name__ == '__main__':
    t0 = time.time(); only = sys.argv[1].split(',') if len(sys.argv) > 1 and sys.argv[1] else list(MOD); part = os.environ.get('FOE_PART')
    if part: d = {}; run(only, d); pathlib.Path(part).write_text(json.dumps(d)); sys.exit()
    import subprocess, tempfile
    tmp = tempfile.mkdtemp(); k = min(4, len(only)); ps = [subprocess.Popen([sys.executable, __file__, ','.join(only[i::k])], env=dict(os.environ, FOE_PART=f'{tmp}/{i}.json')) for i in range(k)]; data = json.loads(CACHE.read_text()) if CACHE.exists() else {}
    bad = [p.wait() for p in ps]; [data.update(json.loads(pathlib.Path(f'{tmp}/{i}.json').read_text())) for i in range(k) if not bad[i]]
    data = {k: data[k] for k in MOD if k in data}; CACHE.write_text(json.dumps(data)); OUT.write_text('/* 0.52 - the monsters, modelled by tools/foes.py. Generated: edit the tool, not this. */\nwindow.LM52FOES=' + json.dumps(data, separators=(',', ':')) + ';\n')
    print('total', OUT.stat().st_size // 1024, 'KB', round(time.time() - t0), 's', 'FAILED' if any(bad) else '')
