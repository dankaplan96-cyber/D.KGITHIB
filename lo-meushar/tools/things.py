"""The city's furniture: trees, lamps, benches, bins, cabinets, presses, gates... modelled like the monsters
(signed-distance shapes, Blender smoothing, decimation, baked AO), so the world matches who walks in it.

  python tools/things.py            everything
  python tools/things.py lamp,desk  only these
Writes src/153-lm-55-thing-data.js. Every thing stands on y=0 and faces +z; units are the world's.
"""
import json, math, os, pathlib, sys, time
import numpy as np
from cast_core import V, ell, cone, box, torus, chain, smin, smax, step, union, mir
from foes import (R, loc, poly2, slab, tube, shell, strip, drips, robe, pack, BODY, BELLY, PLATE, PLATE_D, TRIM, GLOW, CLOTH, CLOTH_D, HORN, MOUTH, TOOTH, PAPER, INKL, STEEL, STEEL_D, GLOW2, WOOD, EYEW, DRIP, MANE)
HERE = pathlib.Path(__file__).parent; OUT = HERE.parent / 'src' / '153-lm-55-thing-data.js'; CACHE = HERE / 'things.json'
T = {}
def thing(f): T[f.__name__] = lambda: ([('root', None, (0, 0, 0))], [dict(r, bones=['root']) for r in f()]); return f
mn = lambda *a: np.minimum.reduce(a)
def cyl(P, c, r, hh, e=.02, ax=1):  # a drum: centre, radius, half length, along x/y/z
    q = P - V(*c); o = [i for i in range(3) if i != ax]; return smax(np.hypot(q[:, o[0]], q[:, o[1]]) - r, np.abs(q[:, ax]) - hh, e)
def ring(P, c, R_, r, hh, ax=1, e=.01): q = P - V(*c); o = [i for i in range(3) if i != ax]; return smax(np.abs(np.hypot(q[:, o[0]], q[:, o[1]]) - R_) - r, np.abs(q[:, ax]) - hh, e)
def rot3(P, c, rx=0, ry=0, rz=0): return loc(P, c, rx, ry, rz)
hsh = lambda a, b=0: (math.sin(a * 127.1 + b * 311.7) * 43758.5453) % 1
def grain(P, f=26, a=.006): return a * np.sin(P[:, 1] * f + 1.7 * np.sin(P[:, 0] * 5 + P[:, 2] * 4))
def clumps(P, c, rad, n, r, seed=0, k=.1, lo=-.5):  # foliage: lumps over an egg, with a leafy skin
    d = ell(P, c, tuple(x * .82 for x in rad))
    for i in range(n):
        y = 1 - (i + .5) / n * (1 - lo); s = math.sqrt(max(0, 1 - y * y)); a = i * 2.39996 + seed; q = r * (.8 + .45 * hsh(i, seed)); d = smin(d, ell(P, (c[0] + rad[0] * .86 * s * math.cos(a), c[1] + rad[1] * .86 * y, c[2] + rad[2] * .86 * s * math.sin(a)), (q, q * .82, q)), k)
    return d
def leafy(d, P, f=15, a=.022): return d + a * np.sin(P[:, 0] * f + 1.3 * np.sin(P[:, 1] * f * .7)) * np.sin(P[:, 1] * f * 1.1 + P[:, 0] * 4) * np.sin(P[:, 2] * f + 1.3 * np.sin(P[:, 0] * f * .6))
def leafpaint(c, hi=.35, lo=-.3):
    def f(v, pal): y = v[:, 1] - c[1] + .12 * np.sin(v[:, 0] * 6 + v[:, 2] * 5) + .25 * (v[:, 0] - c[0]); pal = pal.copy(); pal[y > hi] = DRIP; pal[y < lo] = HORN; return pal
    return f
def roots(P, r, R_, n=5, seed=0, y=.3):
    d = None
    for i in range(n): a = i / n * 6.283 + seed; e = tube(P, [(math.cos(a) * r * .4, y, math.sin(a) * r * .4), (math.cos(a) * R_ * .6, y * .35, math.sin(a) * R_ * .6), (math.cos(a) * R_, .0, math.sin(a) * R_)], [r * .75, r * .5, r * .16], 3); d = e if d is None else smin(d, e, .06)
    return d

# ==================== green things ====================
@thing
def tree():  # a round, storybook crown on a twisting trunk
    c = (.05, 3.05, 0)
    trunk = lambda P: smin(smin(tube(P, [(0, 0, 0), (.1, .7, .05), (-.05, 1.4, -.02), (.06, 2.3, 0)], [.24, .19, .16, .13]), roots(P, .2, .52, 5, .4), .08), mn(tube(P, [(-.02, 1.35, 0), (-.4, 1.9, .1), (-.65, 2.4, .1)], [.11, .08, .05], 3), tube(P, [(.0, 1.5, 0), (.4, 2.0, -.12), (.6, 2.5, -.15)], [.1, .07, .05], 3)), .06) + grain(P, 9, .012)
    crown = lambda P: leafy(clumps(P, c, (1.35, 1.0, 1.3), 17, .5, 1.2), P)
    return [R(trunk, WOOD, (-.8, -.02, -.7), (.8, 2.6, .7), .036, 420), R(crown, MANE, (-1.9, 1.7, -1.9), (2.0, 4.4, 1.9), .062, 1150, None, leafpaint(c))]
@thing
def treet():  # tall: three clouds of leaves on one stem
    cs = [((.1, 4.2, 0), (.82, .62, .8), .34, 9), ((-.62, 3.15, .15), (.78, .5, .75), .32, 8), ((.66, 2.6, -.1), (.72, .46, .7), .3, 8)]
    trunk = lambda P: smin(smin(tube(P, [(0, 0, 0), (-.12, 1.0, 0), (.08, 2.2, 0), (.05, 4.0, 0)], [.22, .16, .13, .07]), roots(P, .18, .48, 5, 1), .08), mn(tube(P, [(0, 1.9, 0), (-.35, 2.5, .1), (-.6, 3.1, .12)], [.1, .07, .05], 3), tube(P, [(-.05, 1.4, 0), (.35, 1.9, -.05), (.62, 2.5, -.1)], [.1, .07, .05], 3)), .06) + grain(P, 9, .01)
    crown = lambda P: leafy(mn(*[clumps(P, c, r, n, q, i + 2) for i, (c, r, q, n) in enumerate(cs)]), P)
    def pt(v, pal): pal = pal.copy(); d = np.stack([np.linalg.norm((v - V(*c)) / V(*r), axis=1) for c, r, *_ in cs], 1).argmin(1); y = v[:, 1] - np.array([c[1] for c, *_ in cs])[d] + .1 * np.sin(v[:, 0] * 7); pal[y > .2] = DRIP; pal[y < -.2] = HORN; return pal
    return [R(trunk, WOOD, (-.75, -.02, -.6), (.75, 4.2, .6), .036, 420), R(crown, MANE, (-1.8, 1.8, -1.2), (1.8, 5.2, 1.3), .056, 1250, None, pt)]
@thing
def cypress():
    f = lambda P: leafy((np.hypot(P[:, 0], P[:, 2]) - .56 * np.clip((P[:, 1] - .25) / 1.0, 0, 1) ** .5 * np.clip((5.1 - P[:, 1]) / 4.2, 0, 1) ** .75 * (1 + .1 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 7 + P[:, 1] * 2.2))) * .8, P, 11, .03)
    def pt(v, pal): pal = pal.copy(); a = np.sin(np.arctan2(v[:, 0], v[:, 2]) * 7 + v[:, 1] * 2.2); pal[a > .45] = DRIP; pal[a < -.6] = HORN; return pal
    return [R(lambda P: smin(cone(P, (0, 0, 0), (0, .8, 0), .13, .1), roots(P, .12, .3, 4), .05), WOOD, (-.36, -.02, -.36), (.36, .85, .36), .03, 140), R(f, MANE, (-.8, .2, -.8), (.8, 5.2, .8), .05, 800, None, pt)]
@thing
def treeb():  # bare, clawing
    def f(P):
        d = smin(tube(P, [(0, 0, 0), (.15, .8, .05), (-.12, 1.7, 0), (.1, 2.6, -.05)], [.26, .2, .15, .11]), roots(P, .22, .6, 6, .2), .08)
        for i, (y, a, L, u) in enumerate([(1.3, .3, 1.1, .7), (1.6, 2.6, 1.2, .9), (2.0, 4.4, 1.0, .9), (2.4, 1.2, 1.0, 1.2), (2.5, 3.6, .9, 1.3), (1.1, 5.2, .7, .5)]):
            x, z = math.cos(a), math.sin(a); d = smin(d, mn(tube(P, [(0, y, 0), (x * L * .5, y + u * .35, z * L * .5), (x * L * .85, y + u * .55, z * L * .85), (x * L, y + u, z * L)], [.1, .07, .05, .012], 3), tube(P, [(x * L * .5, y + u * .35, z * L * .5), (x * L * .5 - z * .3, y + u * .75, z * L * .5 + x * .3), (x * L * .4 - z * .5, y + u * 1.1, z * L * .4 + x * .5)], [.05, .035, .008], 3)), .05)
        return d + grain(P, 8, .012)
    return [R(f, WOOD, (-1.4, -.02, -1.4), (1.4, 4.0, 1.4), .036, 1100)]
@thing
def mush():
    def cap(P):
        d = None
        for x, z, h, r in ((0, 0, 1.9, .95), (.8, .35, 1.05, .52), (-.62, .5, .75, .38)): q = P - V(x, h, z); e = smax(ell(q, (0, -.12, 0), (r, r * .72, r)), -(q[:, 1] + .06 * np.cos(np.hypot(q[:, 0], q[:, 2]) / r * 3.1)), .05); d = e if d is None else np.minimum(d, e)
        return d
    def dots(v, pal): pal = pal.copy(); s = np.sin(v[:, 0] * 7.3 + 1) * np.sin(v[:, 1] * 8 + 2) * np.sin(v[:, 2] * 7.1); pal[s > .42] = GLOW; return pal
    stem = lambda P: mn(smin(tube(P, [(0, 0, 0), (.08, .8, 0), (0, 1.75, 0)], [.26, .17, .2]), ell(P, (0, 1.35, 0), (.33, .06, .33)), .05), tube(P, [(.7, 0, .3), (.82, .5, .36), (.8, 1.0, .35)], [.14, .1, .11]), tube(P, [(-.58, 0, .48), (-.63, .4, .52), (-.62, .7, .5)], [.11, .08, .09]))
    return [R(cap, MANE, (-1.1, .6, -1.1), (1.45, 2.7, 1.1), .042, 900, None, dots), R(stem, PLATE, (-.8, -.02, -.4), (1.0, 1.9, .7), .034, 420)]
@thing
def crystals():
    def f(P):
        d = None
        for x, z, h, r, ax, az in ((0, 0, 2.0, .3, .05, .06), (.42, .1, 1.3, .22, .1, -.38), (-.4, .15, 1.45, .23, .12, .36), (.1, .42, .85, .17, .5, .05), (-.15, -.38, 1.1, .2, -.42, .1), (.55, -.3, .7, .14, -.35, -.5)):
            q = rot3(P, (x, 0, z), ax, x, az); a = np.max([q[:, 0] * math.cos(k * 1.0472 + .3) + q[:, 2] * math.sin(k * 1.0472 + .3) for k in range(6)], axis=0); y = q[:, 1]; e = np.maximum(np.maximum(a - r, (a - r * np.clip((h - y) / (h * .28), 0, 1)) * .62), -y - .1); d = e if d is None else np.minimum(d, e)
        return d
    pt = lambda v, pal: np.where(v[:, 1] + .3 * np.sin(v[:, 0] * 9) > 1.15, GLOW, np.where(v[:, 1] < .5, HORN, pal)).astype(np.uint8)
    return [R(f, GLOW2, (-1.1, -.02, -.9), (1.1, 2.15, 1.0), .03, 900, None, pt), R(lambda P: smax(union([ell(P, (.35 * math.cos(i * 1.3), .02, .35 * math.sin(i * 1.3)), (.42, .2, .38)) for i in range(5)], .06), -P[:, 1], .02), STEEL_D, (-1, -.02, -1), (1, .3, 1), .04, 260)]
@thing
def planter():
    pot = lambda P: smax(np.minimum(np.hypot(P[:, 0], P[:, 2]) - .3 - .2 * step(0, .6, P[:, 1]) + .02 * np.cos(P[:, 1] * 12), ring(P, (0, .6, 0), .5, .06, .07, 1, .03)), np.maximum(-P[:, 1], P[:, 1] - .67), .02)
    band = lambda P: ring(P, (0, .34, 0), .42, .03, .05, 1, .015)
    leaves = lambda P: leafy(clumps(P, (0, .92, 0), (.5, .36, .5), 11, .22, 3), P, 24, .018)
    def fl(P):
        d = None
        for i in range(11): y = 1 - (i + .3) / 11 * 1.1; s = math.sqrt(max(0, 1 - y * y)); a = i * 2.4 + .8; c = (.62 * s * math.cos(a), .93 + .48 * y, .62 * s * math.sin(a)); e = ell(P, c, (.105, .1, .105)) + .02 * np.abs(np.sin(np.arctan2(P[:, 0] - c[0], P[:, 1] - c[1]) * 2.5)); d = e if d is None else np.minimum(d, e)
        return d
    return [R(pot, CLOTH, (-.65, -.02, -.65), (.65, .75, .65), .028, 420), R(band, TRIM, (-.5, .25, -.5), (.5, .43, .5), .022, 200), R(leaves, MANE, (-.85, .55, -.85), (.85, 1.5, .85), .034, 520, None, leafpaint((0, .95, 0), .16, -.1)), R(fl, GLOW2, (-.8, .7, -.8), (.8, 1.6, .8), .024, 620)]
@thing
def sunf():
    def stems(P): return mn(*[mn(tube(P, [(x, 0, z), (x + .06, h * .5, z), (x, h, z + .04)], [.035, .03, .028], 3), *[ell(rot3(P, (x + s * .2, h * k, z), 0, 0, s * .5), (0, 0, 0), (.2, .025, .1)) for s, k in ((1, .4), (-1, .55), (1, .7))]) for x, z, h in SF])
    heads = lambda P: mn(*[(lambda q: smax(np.hypot(q[:, 0], q[:, 1]) - .27 - .07 * np.abs(np.cos(np.arctan2(q[:, 0], q[:, 1]) * 7)), np.abs(q[:, 2]) - .025, .01))(rot3(P, (x, h, z + .1), .25, x * .4)) for x, z, h in SF])
    cores = lambda P: mn(*[ell(rot3(P, (x, h, z + .12), .25, x * .4), (0, 0, 0), (.15, .15, .06)) for x, z, h in SF])
    return [R(stems, MANE, (-1, -.02, -.4), (1, 2.3, .4), .024, 700), R(heads, TRIM, (-1.1, 1.0, -.3), (1.1, 2.6, .55), .022, 700), R(cores, WOOD, (-.9, 1.1, -.1), (.9, 2.4, .5), .03, 160)]
SF = [(-.6, 0, 1.75), (0, .1, 2.15), (.6, -.05, 1.5), (.3, .25, 1.25), (-.25, .3, 1.35)]

# ==================== the street ====================
@thing
def lamp():
    post = lambda P: smin(mn(tube(P, [(0, .1, 0), (0, 1.8, 0), (.02, 2.9, 0), (.2, 3.55, 0), (.62, 3.72, 0), (.86, 3.5, 0)], [.085, .062, .055, .05, .042, .034]), ell(P, (0, 1.05, 0), (.11, .07, .11)), ell(P, (0, 2.4, 0), (.09, .05, .09)), tube(P, [(.04, 3.0, 0), (.3, 3.05, 0), (.4, 3.28, 0), (.28, 3.4, 0), (.2, 3.3, 0)], [.032, .03, .026, .022, .02])), smax(np.hypot(P[:, 0], P[:, 2]) - .1 - .16 * np.exp(-P[:, 1] * 5), P[:, 1] - .5, .03), .03)
    L = (.86, 3.2, 0)
    cage = lambda P: (lambda q, r: mn(smax(r - .26 + .75 * np.maximum(q[:, 1] - .16, 0), np.abs(q[:, 1] - .24) - .09, .02), smax(r - .2, np.abs(q[:, 1] + .27) - .04, .02), ell(q, (0, -.36, 0), (.05, .08, .05)), *[cone(q, (.2 * math.cos(a), .17, .2 * math.sin(a)), (.165 * math.cos(a), -.25, .165 * math.sin(a)), .02, .018) for a in (.8, 2.37, 3.94, 5.5)]))(P - V(*L), np.hypot(P[:, 0] - L[0], P[:, 2] - L[2]))
    light = lambda P: ell(P, (.86, 3.17, 0), (.165, .21, .165))
    trims = lambda P: mn(torus(P, (0, 1.05, 0), .1, .025), torus(P, (0, 2.4, 0), .085, .022), torus(P, (0, .42, 0), .13, .03), ell(P, (.86, 3.56, 0), (.05, .07, .05)))
    return [R(post, STEEL_D, (-.32, -.02, -.32), (.95, 3.85, .32), .026, 640), R(cage, STEEL_D, (.5, 2.7, -.35), (1.2, 3.6, .35), .018, 420), R(light, GLOW, (.6, 2.9, -.25), (1.1, 3.45, .25), .03, 120), R(trims, TRIM, (-.2, .3, -.2), (1.0, 3.7, .2), .017, 260)]
@thing
def bench():
    slats = lambda P: mn(*[box(P, (0, .52 + .02 * (i == 2), -.2 + i * .19), (1.2, .035, .08), .025, rx=.06 * (i - 1)) for i in range(3)], *[box(P, (0, .82 + i * .2, -.36 - i * .05), (1.2, .08, .035), .025, rx=-.2) for i in range(2)]) + grain(P[:, [1, 0, 2]], 9, .003)
    iron = lambda P: mn(*[mn(tube(P, [(x, .0, .34), (x, .2, .26), (x, .46, .28), (x, .48, -.2), (x, .22, -.3), (x, 0, -.42)], [.05, .035, .035, .035, .035, .05], 4), tube(P, [(x, .48, -.24), (x, .85, -.44), (x, 1.2, -.54)], [.035, .032, .03], 3), tube(P, [(x, .5, .28), (x, .74, .32), (x, .8, .12), (x, .78, -.3)], [.03, .032, .035, .03], 4)) for x in (-1.05, 1.05)])
    return [R(slats, WOOD, (-1.3, .42, -.55), (1.3, 1.2, .35), .024, 420), R(iron, STEEL_D, (-1.15, -.02, -.65), (1.15, 1.3, .45), .02, 620)]
BINP = [(-.42, .16), (.42, .16), (.55, 1.12), (-.55, 1.12)]
@thing
def bin():  # the city's green bin: it leans a little, and its lid is a mouth
    def f(P):
        q = P - V(0, .64, 0); k = 1 + .22 * (P[:, 1] - .64); d = box(np.column_stack([q[:, 0] / k, q[:, 1], q[:, 2] / k]), (0, 0, 0), (.5, .49, .4), .09); d = smax(d, -box(P, (0, 1.12, 0), (.5, .1, .4), .05), .02)
        return mn(d, *[box(P, (x, .6, .4), (.035, .38, .035), .015, rx=-.1) for x in (-.36, .36)], box(P, (0, 1.06, .02), (.6, .045, .49), .03))
    lid = lambda P: (lambda q: smax(smin(box(q, (0, .03, .45), (.62, .05, .5), .04), ell(q, (0, .04, .45), (.5, .16, .4)), .05), -.0 - q[:, 1] - .03, .01))(rot3(P, (0, 1.12, -.46), -.3))
    wheels = lambda P: mn(*[cyl(P, (x, .14, -.28), .15, .06, .02, 0) for x in (-.42, .42)], *[cyl(P, (x, .09, .28), .09, .05, .02, 0) for x in (-.36, .36)], cone(P, (-.4, .14, -.28), (.4, .14, -.28), .035, .035), tube(P, [(-.4, 1.05, -.45), (-.35, 1.1, -.62), (.35, 1.1, -.62), (.4, 1.05, -.45)], [.035] * 4, 3))
    dark = lambda P: box(P, (0, 1.07, .0), (.5, .03, .4), .02)
    return [R(f, CLOTH, (-.75, .1, -.62), (.75, 1.2, .62), .022, 760), R(lid, CLOTH_D, (-.72, .95, -.62), (.72, 1.75, .75), .022, 420), R(wheels, STEEL_D, (-.52, -.02, -.72), (.52, 1.2, .45), .02, 460), R(dark, MOUTH, (-.6, 1.0, -.5), (.6, 1.14, .5), .03, 60)]
@thing
def eye():  # Uri's eye: a thick sticker, looks at +z
    A = lambda P, k=1: np.maximum(np.hypot(P[:, 0], P[:, 1] + .33 * k) - .62 * k, np.hypot(P[:, 0], P[:, 1] - .33 * k) - .62 * k)
    rim = lambda P: smin(smax(np.abs(A(P)) - .035, np.abs(P[:, 2] - .02) - .05, .02), mn(*[tube(P, [(x, .27 - .5 * x * x, .02), (x * 1.35, .42 - .55 * x * x, .06), (x * 1.75, .5 - .4 * x * x, .1)], [.035, .026, .006], 3) for x in (-.34, -.12, .12, .34)]), .02)
    white = lambda P: smax(A(P), np.abs(P[:, 2] - .03 + .35 * (P[:, 0] ** 2 + P[:, 1] ** 2)) - .05, .02)
    def iris(P): r = np.hypot(P[:, 0], P[:, 1]); return smax(r - .19, np.abs(P[:, 2] - .075 + .35 * r ** 2) - .025, .01)
    def ip(v, pal): r = np.hypot(v[:, 0], v[:, 1]); pal = np.where(r < .095, INKL, pal).astype(np.uint8); pal[np.hypot(v[:, 0] + .06, v[:, 1] - .07) < .038] = EYEW; return pal
    return [R(rim, INKL, (-.75, -.4, -.08), (.75, .62, .16), .015, 460), R(white, EYEW, (-.6, -.34, -.08), (.6, .34, .12), .016, 260), R(iris, GLOW2, (-.22, -.22, .0), (.22, .22, .13), .009, 420, None, ip)]
@thing
def cab():  # a street electricity cabinet
    f = lambda P: smax(mn(box(P, (0, .85, 0), (.5, .72, .26), .04), box(P, (0, 1.6, 0), (.57, .05, .33), .03), box(P, (0, .07, 0), (.54, .09, .3), .02)), -mn(*[box(P, (.0, 1.2 + i * .09, .27), (.36, .018, .03), .008) for i in range(4)], box(P, (0, .7, .27), (.012, .45, .02), .004)), .008)
    bolt = lambda P: slab(rot3(P, (.0, .78, .27)), [(-.05, .2), (.1, .2), (.03, .04), (.12, .04), (-.06, -.24), (-.01, -.04), (-.11, -.04)], .02); han = lambda P: mn(box(P, (.1, .5, .29), (.02, .08, .03), .01), box(P, (-.1, .5, .29), (.02, .08, .03), .01), *[box(P, (s * .47, y, .26), (.03, .06, .02), .01) for s in (1, -1) for y in (.4, 1.05)])
    return [R(f, PLATE_D, (-.65, -.04, -.4), (.65, 1.7, .4), .0185, 700), R(bolt, TRIM, (-.15, .5, .22), (.16, 1.02, .32), .01, 100), R(han, STEEL_D, (-.52, .3, .22), (.52, 1.15, .34), .012, 200)]
@thing
def pole():  # a lamp-post with a box on it: where a mirror hangs
    f = lambda P: mn(tube(P, [(0, 0, 0), (0, 1.6, 0), (0, 2.9, 0), (.05, 3.15, .1), (.05, 3.16, .3)], [.1, .075, .06, .045, .035]), smax(np.hypot(P[:, 0], P[:, 2]) - .09 - .14 * np.exp(-P[:, 1] * 6), P[:, 1] - .4, .03), torus(P, (.05, 3.08, .33), .06, .02, 1, .5, 1.2))
    bx = lambda P: smax(mn(box(P, (0, 1.25, .18), (.24, .34, .15), .03), box(P, (0, 1.62, .18), (.28, .03, .19), .02)), -mn(*[box(P, (0, 1.38 + i * .06, .33), (.16, .012, .02), .005) for i in range(3)]), .006)
    return [R(f, STEEL_D, (-.25, -.02, -.25), (.25, 3.3, .45), .021, 420), R(bx, PLATE_D, (-.32, .85, -.02), (.32, 1.7, .4), .015, 320), R(lambda P: slab(rot3(P, (0, 1.12, .335)), [(-.03, .12), (.06, .12), (.02, .02), (.07, .02), (-.04, -.14), (-.0, -.02), (-.06, -.02)], .012), TRIM, (-.1, .95, .3), (.1, 1.27, .37), .008, 80)]
@thing
def disco():
    def f(P): a = np.arctan2(P[:, 0], P[:, 2]); r = np.linalg.norm(P, axis=1); b = np.arcsin(np.clip(P[:, 1] / np.maximum(r, 1e-4), -1, 1)); return r - .3 + .02 * np.maximum(np.abs(np.sin(a * 7)) < .16, np.abs(np.sin(b * 7)) < .16)
    pt = lambda v, pal: np.where((np.floor(np.arctan2(v[:, 0], v[:, 2]) * 7 / np.pi) + np.floor(np.arcsin(np.clip(v[:, 1] / .3, -1, 1)) * 7 / np.pi)) % 3 == 0, GLOW, np.where((np.floor(np.arctan2(v[:, 0], v[:, 2]) * 7 / np.pi) * 5 + np.floor(np.arcsin(np.clip(v[:, 1] / .3, -1, 1)) * 7 / np.pi) * 3) % 7 == 1, GLOW2, pal)).astype(np.uint8)
    return [R(f, STEEL, (-.35, -.35, -.35), (.35, .35, .35), .0125, 1300, None, pt), R(lambda P: mn(cone(P, (0, .28, 0), (0, .42, 0), .06, .04), torus(P, (0, .46, 0), .05, .016, 1, .3, 1.57)), TRIM, (-.1, .25, -.1), (.1, .55, .1), .01, 140)]
def crate_(P, c, h, ry=0, open_=False):
    q = rot3(P, c, 0, ry); d = box(q, (0, h, 0), (h, h, h), .02); s = np.abs(q - V(0, h, 0)); e = h - .07
    pan = smax(np.minimum(np.minimum(np.maximum(s[:, 0], s[:, 1]) - e, np.maximum(s[:, 1], s[:, 2]) - e), np.maximum(s[:, 0], s[:, 2]) - e), -(np.maximum(np.maximum(s[:, 0], s[:, 1]), s[:, 2]) - h + .045), .01); u = np.where(s[:, 2] > np.maximum(s[:, 0], s[:, 1]), np.minimum(np.abs(q[:, 0] - (q[:, 1] - h)), 9), np.abs(q[:, 2] - (q[:, 1] - h))) * .7 - .05
    return smax(d, -smax(pan, -u, .01), .012)
@thing
def crates():
    f = lambda P: mn(crate_(P, (-.5, 0, 0), .44, .12), crate_(P, (.52, 0, .08), .4, -.2), crate_(P, (-.05, .85, .02), .36, .45)); pt = lambda v, pal: np.where(np.sin(v[:, 1] * 40) * np.sin(v[:, 0] * 3 + v[:, 2] * 3) > .85, PLATE_D, pal).astype(np.uint8)
    return [R(f, WOOD, (-1.1, -.02, -.6), (1.1, 1.65, .65), .026, 1100)]
@thing
def gate():  # the arch out of a district
    def st(P): return smin(mn(*[smin(mn(box(P, (x, .2, 0), (.34, .22, .34), .06), box(P, (x, 2.95, 0), (.32, .12, .32), .05)), tube(P, [(x, .3, 0), (x, 1.6, 0), (x, 2.9, 0)], [.23, .2, .2], 3) + .03 * np.sin(np.arctan2(P[:, 0] - x, P[:, 2]) * 4 + P[:, 1] * 5), .05) for x in (-1.45, 1.45)]), smax(np.abs(np.hypot(P[:, 0], P[:, 1] - 2.75) - 1.47) - .17 - .03 * np.cos(np.arctan2(P[:, 0], P[:, 1] - 2.75) * 16), np.maximum(np.abs(P[:, 2]) - .2, 2.85 - P[:, 1]), .04), .05)
    gold = lambda P: mn(*[torus(P, (x, y, 0), .24, .04) for x in (-1.45, 1.45) for y in (.62, 2.7)], *[ell(P, (x, 3.3, 0), (.12, .17, .12)) for x in (-1.45, 1.45)], smax(np.abs(np.hypot(P[:, 0], P[:, 1] - 2.75) - 1.67) - .04, np.maximum(np.abs(P[:, 2]) - .14, 2.95 - P[:, 1]), .02), *[slab(rot3(P, (0, 4.5, 0), 0, 0, a), [(-.07, .1), (0, .62 - .2 * abs(a)), (.07, .1)], .04) for a in (-.95, -.48, 0, .48, .95)])
    E = lambda P: rot3(P, (0, 4.28, .16)); eyew = lambda P: smax(np.maximum(np.hypot(E(P)[:, 0], E(P)[:, 1] + .22) - .44, np.hypot(E(P)[:, 0], E(P)[:, 1] - .22) - .44), np.abs(E(P)[:, 2]) - .12, .03); iris = lambda P: ell(E(P), (0, 0, .1), (.13, .13, .07))
    lan = lambda P: mn(*[ell(P, (x, 2.32, .34), (.12, .16, .12)) for x in (-1.45, 1.45)]); lc = lambda P: mn(*[mn(cone(P, (x, 2.47, .34), (x, 2.58, .34), .13, .03), cone(P, (x, 2.6, .34), (x, 2.68, .1), .025, .03), cone(P, (x, 2.17, .34), (x, 2.12, .34), .09, .03)) for x in (-1.45, 1.45)])
    return [R(st, PLATE_D, (-1.95, -.02, -.45), (1.95, 4.5, .45), .036, 1100), R(gold, TRIM, (-1.8, .5, -.35), (1.8, 5.2, .35), .025, 1200), R(eyew, EYEW, (-.45, 4.0, .0), (.45, 4.55, .32), .021, 180), R(iris, GLOW2, (-.15, 4.13, .15), (.15, 4.43, .36), .018, 100), R(lan, GLOW, (-1.6, 2.1, .2), (1.6, 2.5, .48), .03, 160), R(lc, STEEL_D, (-1.62, 2.05, .05), (1.62, 2.75, .5), .02, 300)]
@thing
def stop():  # a bus stop that has been waiting too long: it slouches
    f = lambda P: mn(*[tube(P, [(x, 0, -.5), (x + .04, 1.2, -.52), (x + .1, 2.4, -.45)], [.06, .05, .05], 3) for x in (-1.3, 1.3)], tube(P, [(1.75, 0, .3), (1.78, 1.6, .3), (1.9, 2.9, .3)], [.06, .05, .045], 3), box(P, (.0, .5, -.35), (1.25, .035, .2), .02), *[box(P, (x, .25, -.35), (.04, .25, .16), .01) for x in (-1, 0, 1)])
    roof = lambda P: smax(np.abs(P[:, 1] - 2.52 + .16 * (P[:, 0] / 1.5) ** 2 + .12 * (P[:, 2] + .1) ** 2 - .05 * np.sin(P[:, 0] * 2)) - .05, np.maximum(np.abs(P[:, 0]) - 1.6, np.abs(P[:, 2] + .1) - .75), .03)
    sign = lambda P: smax(np.hypot(P[:, 0] - 1.92, P[:, 1] - 2.95) - .34, np.abs(P[:, 2] - .33) - .035, .02); glas = lambda P: box(P, (.05, 1.35, -.54), (1.2, .62, .02), .01)
    return [R(f, STEEL_D, (-1.45, -.02, -.65), (2.0, 3.0, .4), .028, 560), R(roof, CLOTH, (-1.7, 2.1, -.95), (1.7, 2.7, .75), .034, 260), R(sign, TRIM, (1.5, 2.55, .25), (2.35, 3.35, .42), .022, 160), R(glas, BELLY, (-1.25, .7, -.6), (1.35, 2.0, -.48), .03, 60)]
@thing
def bucket():
    f = lambda P: (lambda r: mn(smax(np.abs(r - .26 - .06 * P[:, 1]) - .02, np.maximum(-P[:, 1], P[:, 1] - .56), .01), smax(r - .27, np.abs(P[:, 1] - .04) - .04, .01), ring(P, (0, .54, 0), .3, .025, .025)))(np.hypot(P[:, 0], P[:, 2]))
    pt = lambda P: (lambda r: smin(mn(smax(r - .27, np.abs(P[:, 1] - .47) - .03, .01), smax(np.abs(r - .32) - .02, np.abs(P[:, 1] - .56) - .04, .015)), mn(drips(P, [(.12, .55, .2, .3, .05), (-.08, .55, .32, .32, .045), (.26, .55, .1, .2, .05)]), ell(P, (.35, .0, .32), (.3, .03, .22))), .02))(np.hypot(P[:, 0], P[:, 2]))
    br = lambda P: cone(P, (.05, .4, -.05), (.3, 1.05, -.2), .03, .035); tip = lambda P: ell(rot3(P, (.31, 1.12, -.21), .2, 0, -.35), (0, .05, 0), (.075, .16, .05))
    return [R(f, STEEL, (-.36, -.02, -.36), (.36, .62, .36), .018, 420), R(pt, DRIP, (-.4, -.02, -.38), (.68, .64, .58), .018, 420), R(br, WOOD, (0, .35, -.28), (.36, 1.1, 0), .018, 80), R(tip, GLOW2, (.15, .95, -.3), (.48, 1.38, -.1), .016, 120)]
@thing
def cans():
    C = [(-.24, 0, 0, 0), (.06, 0, .1, 0), (.42, .1, -.02, 1)]; Q = lambda P, c: rot3(P, (c[0], c[1], c[2]), 0, .4 * c[3], 1.5 * c[3])
    b = lambda P: mn(*[mn(cyl(Q(P, c), (0, .22, 0), .1, .2, .02), torus(Q(P, c), (0, .42, 0), .09, .018)) for c in C]); s = lambda P: mn(*[strip(cyl(Q(P, c), (0, .22, 0), .1, .2, .02), np.abs(Q(P, c)[:, 1] - .22) - .11, .008) for c in C]); t = lambda P: mn(*[mn(cone(Q(P, c), (0, .43, 0), (0, .47, 0), .07, .04), cyl(Q(P, c), (0, .53, 0), .035, .035, .01)) for c in C])
    return [R(b, STEEL, (-.38, -.02, -.16), (.6, .48, .24), .014, 420), R(s, GLOW2, (-.38, .08, -.16), (.6, .36, .24), .014, 360), R(t, DRIP, (-.35, .0, -.1), (.6, .6, .22), .0125, 260)]

# ==================== floor minus 106 / not my department ====================
@thing
def filing():  # a tower of drawers, one of them giving up
    f = lambda P: mn(smax(box(P, (0, 1.5, 0), (.52, 1.46, .42), .03), -mn(*[box(P, (0, .42 + i * .7, .43), (.44, .31, .03), .01) for i in range(4)]), .01), box(P, (0, .04, 0), (.55, .05, .45), .02))
    dr = lambda P: mn(*[mn(box(P, (0, .42 + i * .7, .4 + (.34 if i == 2 else .03 * (i == 0))), (.42, .29, .035), .02)) for i in range(4)], smax(box(P, (0, 1.76, .48), (.4, .2, .27), .02), -box(P, (0, 1.86, .48), (.36, .22, .23), .02), .01))
    h = lambda P: mn(*[(lambda z: mn(tube(P, [(-.13, .34 + i * .7, z), (-.1, .3 + i * .7, z + .06), (.1, .3 + i * .7, z + .06), (.13, .34 + i * .7, z)], [.022] * 4, 3), smax(np.abs(np.maximum(np.abs(P[:, 0]) - .15, np.abs(P[:, 1] - .54 - i * .7) - .06)) - .012, np.abs(P[:, 2] - z) - .02, .005)))(.45 + (.34 if i == 2 else .03 * (i == 0))) for i in range(4)])
    pp = lambda P: mn(*[box(rot3(P, (x, 1.98, .36 + .07 * i), .12 * (i % 3 - 1), 0, a), (0, 0, 0), (.28, .2 + .05 * (i % 2), .01), .004) for i, (x, a) in enumerate([(-.04, .1), (.05, -.16), (0, .05), (-.05, .24), (.03, -.08)])], *[box(rot3(P, (.05, 3.02 + i * .05, -.02), 0, .3 * i), (0, 0, 0), (.3, .022, .22), .008) for i in range(5)])
    return [R(f, PLATE_D, (-.6, -.02, -.5), (.6, 3.05, .5), .026, 520), R(dr, PLATE, (-.48, .08, .1), (.48, 2.9, .85), .021, 560), R(h, TRIM, (-.2, .2, .4), (.2, 2.8, .92), .013, 520), R(pp, PAPER, (-.5, 1.7, -.35), (.5, 3.3, .85), .016, 420)]
@thing
def ticket():  # take a number
    post = lambda P: mn(smax(np.hypot(P[:, 0], P[:, 2]) - .1 - .28 * np.exp(-P[:, 1] * 7), np.maximum(P[:, 1] - 1.0, -P[:, 1]), .02), tube(P, [(0, .5, 0), (0, 1.1, 0)], [.1, .12]))
    head = lambda P: smax(smin(box(P, (0, 1.55, 0), (.4, .44, .26), .12), ell(P, (0, 1.98, 0), (.34, .16, .24)), .08), -mn(box(P, (0, 1.7, .27), (.3, .19, .05), .05), box(P, (0, 1.29, .27), (.19, .03, .06), .01)), .02)
    scr = lambda P: box(P, (0, 1.7, .22), (.3, .19, .02), .04); tk = lambda P: slab(rot3(P, (0, 1.29, .25)), [(-.15, -.3), (-.05, -.36), (.05, -.3), (.15, -.35), (.15, .02), (-.15, .02)], .012, 0, -1.2)
    btn = lambda P: mn(ell(P, (0, 2.15, 0), (.12, .1, .12)), torus(P, (0, 2.1, 0), .13, .03), *[ell(P, (x, 1.42, .27), (.035, .035, .02)) for x in (-.24, .24)])
    return [R(post, STEEL_D, (-.42, -.02, -.42), (.42, 1.2, .42), .026, 300), R(head, CLOTH, (-.46, 1.0, -.32), (.46, 2.2, .34), .02, 640), R(scr, GLOW, (-.33, 1.48, .16), (.33, 1.92, .27), .02, 60), R(tk, PAPER, (-.18, .85, .15), (.18, 1.35, .45), .012, 120), R(btn, TRIM, (-.3, 1.36, -.18), (.3, 2.28, .3), .016, 260)]
@thing
def stamp():  # the monument of the floor: approved, denied, approved, denied
    handle = lambda P: smin(tube(P, [(0, 1.75, 0), (0, 2.4, 0), (0, 2.95, 0)], [.26, .19, .24]), ell(P, (0, 3.35, 0), (.5, .46, .5)), .14) + grain(P, 12, .008)
    head = lambda P: mn(box(P, (0, 1.42, 0), (1.05, .26, .62), .1), smax(np.hypot(P[:, 0] / 1.3, P[:, 2]) - .42 - .2 * np.exp(-(P[:, 1] - 1.6) * 5), np.abs(P[:, 1] - 1.75) - .16, .04))
    gold = lambda P: mn(box(P, (0, 1.16, 0), (1.12, .05, .69), .03), ring(P, (0, 1.95, 0), .3, .06, .06, 1, .03), ring(P, (0, 2.95, 0), .3, .05, .05, 1, .03)); pad = lambda P: box(P, (0, 1.02, 0), (1.0, .1, .57), .03)
    ped = lambda P: mn(box(P, (0, .12, 0), (1.55, .13, 1.1), .04), box(P, (0, .36, 0), (1.35, .14, .92), .04), *[tube(P, [(x, .45, z), (x, .95, z)], [.07, .06]) for x in (-.85, .85) for z in (-.42, .42)]); ink = lambda P: smin(ell(P, (0, .5, 0), (.95, .05, .52)), drips(P, [(-.7, 1.0, .72, .5, .05), (.3, 1.0, .82, .55, .045), (.8, 1.0, .66, .4, .05)]), .02)
    return [R(handle, WOOD, (-.6, 1.6, -.6), (.6, 3.9, .6), .034, 520), R(head, CLOTH_D, (-1.2, 1.1, -.8), (1.2, 2.0, .8), .034, 420), R(gold, TRIM, (-1.2, 1.05, -.75), (1.2, 3.05, .75), .026, 420), R(pad, GLOW2, (-1.05, .88, -.62), (1.05, 1.15, .62), .03, 120), R(ped, PLATE_D, (-1.6, -.02, -1.15), (1.6, 1.0, 1.15), .036, 420), R(ink, DRIP, (-1.0, .4, -.6), (1.0, 1.05, .62), .026, 320)]
@thing
def papers():
    st = [(-.35, 0, .1, 16), (.36, .1, -.15, 10), (.05, .5, .4, 5)]
    f = lambda P: mn(*[box(rot3(P, (x + .03 * math.sin(i * 1.9), .035 + i * .068, z + .03 * math.cos(i * 2.3)), 0, a + .16 * math.sin(i * 1.3)), (0, 0, 0), (.3, .028, .23), .008) for x, z, a, n in st for i in range(n)], box(rot3(P, (-.8, .02, .45), 0, .7), (0, 0, 0), (.28, .012, .2), .004))
    pt = lambda v, pal: np.where(np.floor(v[:, 1] / .068) % 5 == 3, BELLY, pal).astype(np.uint8); tab = lambda P: mn(*[box(P, (x, y, z), (.05, .012, .05), .005) for x, y, z in ((-.18, .5, .28), (.5, .3, .3), (-.5, .85, .24))], box(rot3(P, (-.35, 1.14, 0), 0, .3), (0, 0, 0), (.1, .03, .05), .01))
    return [R(f, PAPER, (-1.15, -.02, -.45), (.8, 1.2, .8), .017, 1100, None, pt), R(tab, GLOW2, (-.62, .2, -.12), (.62, 1.22, .42), .011, 160)]
@thing
def desk():  # a counter under a brass window. closed, of course
    f = lambda P: smax(mn(box(P, (0, .52, 0), (1.45, .52, .36), .05), box(P, (0, .06, 0), (1.52, .07, .43), .03)), -mn(*[box(P, (x, .55, .37), (.38, .3, .03), .02) for x in (-.95, 0, .95)]), .015); top = lambda P: box(P, (0, 1.09, .03), (1.6, .06, .5), .04)
    fr = lambda P: mn(*[tube(P, [(x, 1.1, -.12), (x, 2.3, -.12)], [.05, .045]) for x in (-1.35, 1.35)], smax(np.abs(np.hypot(P[:, 0] / 1.9, (P[:, 1] - 2.0) / 1.0) - .73) - .045, np.maximum(np.abs(P[:, 2] + .12) - .06, 2.25 - P[:, 1]), .02), box(P, (0, 2.27, -.12), (1.4, .04, .05), .02), *[cone(P, (x, 1.15, -.12), (x, 2.27, -.12), .02, .02) for x in (-.9, -.65, .65, .9)], ell(P, (0, 2.85, -.12), (.1, .14, .09)))
    bell = lambda P: mn(smax(ell(P, (.95, 1.17, .2), (.14, .13, .14)), 1.16 - P[:, 1], .01), ell(P, (.95, 1.32, .2), (.03, .035, .03))); sg = lambda P: box(P, (0, 2.45, -.1), (.52, .13, .03), .03); pap = lambda P: mn(*[box(rot3(P, (-.8, 1.17 + i * .03, .15), 0, .2 * math.sin(i * 2)), (0, 0, 0), (.24, .012, .18), .004) for i in range(5)])
    return [R(f, CLOTH, (-1.6, -.02, -.5), (1.6, 1.1, .5), .03, 460), R(top, WOOD, (-1.7, 1.0, -.55), (1.7, 1.2, .6), .03, 160), R(fr, TRIM, (-1.5, 1.05, -.25), (1.5, 3.05, .02), .02, 760), R(bell, STEEL, (.75, 1.1, .0), (1.15, 1.4, .4), .014, 160), R(sg, GLOW, (-.6, 2.28, -.16), (.6, 2.62, -.04), .02, 60), R(pap, PAPER, (-1.15, 1.13, -.12), (-.45, 1.34, .42), .014, 160)]
@thing
def rope():
    f = lambda P: mn(*[mn(smax(np.hypot(P[:, 0] - x, P[:, 2]) - .045 - .2 * np.exp(-P[:, 1] * 9), np.maximum(P[:, 1] - 1.0, -P[:, 1]), .02), ell(P, (x, 1.05, 0), (.09, .09, .09))) for x in (-1, 1)]); r = lambda P: tube(P, [(-1, .95, 0), (-.55, .66, 0), (0, .56, 0), (.55, .66, 0), (1, .95, 0)], [.045] * 5) + .008 * np.sin(P[:, 0] * 50 + P[:, 1] * 30)
    return [R(f, TRIM, (-1.26, -.02, -.26), (1.26, 1.18, .26), .021, 420), R(r, GLOW2, (-1.08, .48, -.08), (1.08, 1.05, .08), .017, 320)]
@thing
def arrows():  # the signpost of 'over there'
    A = [(2.95, .35, 1, 1.0), (2.55, -.6, -1, .9), (2.15, 1.25, 1, .95), (1.75, -1.5, -1, .8), (3.35, 2.6, 1, .8)]
    def arr(P, sel): return mn(*[slab(rot3(P, (0, y, 0), 0, a, .06 * s), [(-.2 * s, -.14), (.75 * L * s, -.14), (.75 * L * s, -.24), (1.1 * L * s, 0), (.75 * L * s, .24), (.75 * L * s, .14), (-.2 * s, .14)][::s], .045, 0, 0, .015) for i, (y, a, s, L) in enumerate(A) if i % 2 == sel])
    post = lambda P: mn(tube(P, [(0, 0, 0), (.03, 1.5, 0), (-.02, 3.7, 0)], [.1, .08, .07]), smax(np.hypot(P[:, 0], P[:, 2]) - .1 - .25 * np.exp(-P[:, 1] * 6), P[:, 1] - .5, .03)) + grain(P, 14, .005)
    return [R(post, STEEL_D, (-.36, -.02, -.36), (.36, 3.75, .36), .028, 280), R(lambda P: arr(P, 0), TRIM, (-1.2, 2.0, -1.2), (1.2, 3.65, 1.2), .026, 420), R(lambda P: arr(P, 1), GLOW, (-1.2, 1.4, -1.2), (1.2, 2.9, 1.2), .026, 320), R(lambda P: ell(P, (-.02, 3.8, 0), (.13, .15, .13)), GLOW2, (-.18, 3.6, -.18), (.16, 4.0, .18), .03, 80)]
@thing
def clockp():  # a street clock on a tall foot
    f = lambda P: mn(tube(P, [(0, 0, 0), (0, 1.4, 0), (0, 2.6, 0)], [.1, .07, .08]), smax(np.hypot(P[:, 0], P[:, 2]) - .1 - .3 * np.exp(-P[:, 1] * 5), P[:, 1] - .7, .03), ring(P, (0, 3.15, 0), .56, .06, .16, 2, .03), smax(np.hypot(P[:, 0], P[:, 1] - 3.15) - .54, np.abs(P[:, 2]) - .08, .01)); g = lambda P: mn(ring(P, (0, 3.15, .14), .56, .03, .03, 2), torus(P, (0, 1.4, 0), .09, .03), tube(P, [(-.4, 2.45, 0), (-.2, 2.55, 0), (0, 2.35, 0), (.2, 2.55, 0), (.4, 2.45, 0)], [.02, .035, .04, .035, .02]), cone(P, (0, 3.7, 0), (0, 4.0, 0), .09, .01)); w = lambda P: smax(np.hypot(P[:, 0], P[:, 1] - 3.15) - .5, np.abs(P[:, 2]) - .1, .01)
    return [R(f, STEEL_D, (-.65, -.02, -.4), (.65, 3.8, .4), .028, 520), R(g, TRIM, (-.65, 1.3, -.15), (.65, 4.05, .22), .02, 460), R(w, EYEW, (-.52, 2.6, -.12), (.52, 3.7, .12), .03, 160)]

# ==================== print shop ====================
@thing
def press():  # Ink the veteran: a press with rollers for a mouth and a flywheel for a heart
    fr = lambda P: mn(*[smax(box(P, (x, 1.15, 0), (.13, 1.12, .75), .08), -ell(P, (x, 1.0, 0), (.4, .42, .34)), .04) for x in (-1.35, 1.35)], box(P, (0, .22, 0), (1.45, .2, .85), .06), box(P, (0, 2.32, -.1), (1.45, .12, .42), .06))
    rol = lambda P: mn(cyl(P, (0, 1.5, .3), .27, 1.2, .03, 0), cyl(P, (0, .92, .34), .25, 1.2, .03, 0), cyl(P, (0, 1.95, -.05), .2, 1.2, .03, 0))
    pap = lambda P: smax(np.abs(np.where(P[:, 1] > 1.21, np.hypot(P[:, 1] - 1.5, P[:, 2] - .3) - .295, np.abs(P[:, 2] - .59 - .25 * (1.21 - P[:, 1]) - .1 * np.sin((1.21 - P[:, 1]) * 5)))) - .018, np.maximum(np.abs(P[:, 0]) - .95, np.maximum(.28 - P[:, 1], .1 - P[:, 2])), .006)
    pp = lambda v, pal: np.where((np.abs(v[:, 0]) < .8) & (np.sin(v[:, 1] * 26) > .1) & (v[:, 1] < 1.45), INKL, pal).astype(np.uint8)
    wh = lambda P: mn(ring(P, (1.68, 1.15, 0), .78, .08, .08, 0, .03), cyl(P, (1.62, 1.15, 0), .15, .16, .03, 0), *[cone(P, (1.68, 1.15, 0), (1.68, 1.15 + .75 * math.cos(a), .75 * math.sin(a)), .05, .04) for a in np.arange(5) * 1.2566])
    tk = lambda P: mn(*[smin(cyl(P, (x, 2.75, -.1), .24, .3, .06), cyl(P, (x, 3.05, -.1), .12, .06, .02), .03) for x in (-.95, -.32, .32, .95)]); g = lambda P: mn(*[ring(P, (x, 2.62, -.1), .25, .03, .03) for x in (-.95, -.32, .32, .95)], *[torus(P, (x * 1.36, y, z), .11, .04, .4) for x in (-1.1, 1.1) for y, z in ((1.5, .3), (.92, .34))], ring(P, (-1.0, 2.32, .32), .13, .03, .05, 2), ring(P, (-.6, 2.32, .32), .1, .03, .05, 2))
    def tp(v, pal): pal = pal.copy(); x = v[:, 0]; pal[x < -.63] = GLOW; pal[(x >= -.63) & (x < 0)] = GLOW2; pal[(x >= 0) & (x < .63)] = TRIM; pal[x >= .63] = INKL; return pal
    return [R(fr, CLOTH, (-1.6, -.02, -.95), (1.6, 2.5, .95), .038, 760), R(rol, STEEL, (-1.25, .6, -.3), (1.25, 2.2, .65), .034, 420), R(pap, PAPER, (-1.0, .25, .05), (1.0, 1.85, 1.0), .024, 420, None, pp), R(wh, STEEL_D, (1.4, .25, -.95), (1.85, 2.05, .95), .03, 460), R(tk, BODY, (-1.25, 2.4, -.4), (1.25, 3.15, .2), .03, 520, None, tp), R(g, TRIM, (-1.6, .7, -.4), (1.6, 2.7, .5), .022, 460)]
@thing
def roll():  # paper reels on a pallet
    C = [(-.55, .72, 0), (.55, .72, 0), (0, 1.67, 0)]; f = lambda P: mn(*[smax(cyl(P, c, .54, .62, .03, 2), -cyl(P, c, .13, .7, .01, 2), .02) + .006 * np.sin(np.hypot(P[:, 0] - c[0], P[:, 1] - c[1]) * 70) for c in C]); pal_ = lambda P: mn(*[box(P, (0, .13, z), (1.15, .035, .1), .01) for z in (-.5, -.17, .17, .5)], *[box(P, (x, .05, 0), (.08, .06, .62), .01) for x in (-.9, 0, .9)])
    core = lambda P: mn(*[ring(P, c, .13, .03, .66, 2) for c in C]); pt = lambda v, pal: np.where((np.abs(v[:, 2]) < .1), BELLY, pal).astype(np.uint8)
    return [R(f, PAPER, (-1.15, .1, -.7), (1.15, 2.3, .7), .032, 900, None, pt), R(pal_, WOOD, (-1.2, -.02, -.66), (1.2, .2, .66), .024, 260), R(core, WOOD, (-.75, .5, -.72), (.75, 1.9, .72), .02, 260)]
@thing
def ink():  # an ink drum, leaking on purpose
    f = lambda P: mn(cyl(P, (0, .66, 0), .46, .62, .04), ring(P, (0, .42, 0), .47, .035, .04), ring(P, (0, .9, 0), .47, .035, .04)); d = lambda P: smin(smax(np.hypot(P[:, 0], P[:, 2]) - .5, np.abs(P[:, 1] - 1.27) - .05, .03), mn(drips(P, [(.12, 1.25, .5, .5, .07), (-.16, 1.25, .75, .48, .06), (.33, 1.25, .28, .38, .065)]), ell(P, (.35, .0, .55), (.5, .035, .34))), .03); lb = lambda P: strip(cyl(P, (0, .66, 0), .46, .62, .04), np.maximum(np.abs(P[:, 1] - .66) - .14, np.maximum(np.abs(P[:, 0]) - .3, -P[:, 2])), .012)
    return [R(f, STEEL_D, (-.55, -.02, -.55), (.55, 1.32, .55), .028, 420), R(d, DRIP, (-.55, -.02, -.55), (.88, 1.36, .92), .027, 460), R(lb, PAPER, (-.34, .48, .2), (.34, .84, .52), .018, 100)]
@thing
def stacks():  # sheets, printed, tied and forgotten
    f = lambda P: mn(*[box(rot3(P, (x, y + .02 + i * .045, z), 0, a + .05 * math.sin(i * 2.1 + x)), (0, 0, 0), (.42, .019, .3), .006) for x, y, z, a, n in ((-.5, .1, 0, .06, 20), (.5, .1, .05, -.1, 13), (.45, .72, .03, .3, 6)) for i in range(n)]); st = lambda P: mn(*[smax(box(rot3(P, (x, y, z), 0, a), (0, 0, 0), (.44, h, .32), .02), np.abs(rot3(P, (x, y, z), 0, a)[:, 0]) - .03, .005) for x, y, z, a, h in ((-.5, .55, 0, .06, .48), (.5, .4, .05, -.1, .32))]); w = lambda P: mn(*[box(P, (0, .06, z), (1.05, .035, .09), .01) for z in (-.25, 0, .25)])
    pt = lambda v, pal: np.where(np.floor((v[:, 1] - .12) / .045) % 7 == 4, GLOW, np.where(np.floor((v[:, 1] - .12) / .045) % 11 == 8, GLOW2, pal)).astype(np.uint8)
    return [R(f, PAPER, (-1.05, .08, -.45), (1.05, 1.08, .5), .018, 900, None, pt), R(st, CLOTH_D, (-1.0, .05, -.4), (1.0, 1.1, .45), .016, 260), R(w, WOOD, (-1.1, -.02, -.36), (1.1, .12, .36), .02, 120)]

# ==================== Ash's room ====================
@thing
def bed():
    f = lambda P: mn(box(P, (0, .3, 0), (.85, .1, 1.45), .04), *[tube(P, [(x, 0, z), (x, .9 + .35 * (z < 0), z)], [.07, .055]) for x in (-.85, .85) for z in (-1.45, 1.45)], *[box(P, (0, .8, -1.45), (.8, .06, .04), .02), box(P, (0, 1.1, -1.45), (.8, .05, .04), .02), box(P, (0, .7, 1.45), (.8, .05, .04), .02)], *[cone(P, (x, .8, -1.45), (x, 1.1, -1.45), .025, .025) for x in (-.5, -.25, 0, .25, .5)])
    mt = lambda P: box(P, (0, .5, .0), (.8, .13, 1.38), .09); pil = lambda P: ell(rot3(P, (-.05, .72, -1.02), .25, .12), (0, 0, 0), (.52, .14, .26))
    bl = lambda P: smax(np.abs(box(P, (0, .5, .42), (.86, .19, 1.0), .12) - .02 - .03 * np.sin(P[:, 0] * 7 + 2 * np.sin(P[:, 2] * 3)) * np.sin(P[:, 2] * 5 + 1)) - .03, np.maximum(.22 + .1 * np.sin(P[:, 2] * 4) - P[:, 1], -.42 + .25 * P[:, 0] - P[:, 2]), .02); pt = lambda v, pal: np.where((np.floor(v[:, 0] / .28) + np.floor(v[:, 2] / .28)) % 2 == 0, CLOTH_D, pal).astype(np.uint8)
    return [R(f, WOOD, (-.95, -.02, -1.55), (.95, 1.3, 1.55), .03, 560), R(mt, PLATE, (-.85, .35, -1.42), (.85, .66, 1.42), .04, 160), R(pil, PAPER, (-.62, .52, -1.35), (.55, .92, -.72), .03, 160), R(bl, CLOTH, (-1.0, .18, -.8), (1.0, .85, 1.55), .03, 620, None, pt)]
@thing
def mirrorc():  # a tall mirror under a sheet, and a sliver of it looking out
    fr = lambda P: mn(smax(np.abs(np.maximum(np.hypot(P[:, 0], np.maximum(P[:, 1] - 1.95, 0)) - .72, .25 - P[:, 1])) - .07, np.abs(P[:, 2]) - .07, .03), *[cone(P, (x, .3, 0), (x * 1.2, 0, z), .06, .05) for x in (-.65, .65) for z in (-.4, .4)], ell(P, (0, 2.74, 0), (.16, .14, .09))); gl = lambda P: smax(np.maximum(np.hypot(P[:, 0], np.maximum(P[:, 1] - 1.95, 0)) - .68, .3 - P[:, 1]), np.abs(P[:, 2]) - .03, .01)
    def cl(P): o = np.maximum(np.hypot(P[:, 0] / 1.02, np.maximum(P[:, 1] - 1.95, 0)) - .84 - .06 * np.sin(P[:, 1] * 2.2 + 1), .12 + .12 * np.sin(P[:, 0] * 5) - P[:, 1]); d = smax(o, np.abs(P[:, 2]) - .15 - .16 * (1 - P[:, 1] / 2.8) - .035 * np.sin(P[:, 0] * 14 + 1.5 * np.sin(P[:, 1] * 2.4)), .06); i = smax(o + .05, np.abs(P[:, 2]) - .11 - .14 * (1 - P[:, 1] / 2.8) - .035 * np.sin(P[:, 0] * 14 + 1.5 * np.sin(P[:, 1] * 2.4)), .03); return smax(smax(d, -i, .01), .22 - np.abs(P[:, 0] - .55 + .32 * (P[:, 1] - .6)) - 9 * (P[:, 2] < 0) - 9 * (P[:, 1] > 1.55 + .3 * np.sin(P[:, 0] * 9)), .02)
    return [R(fr, TRIM, (-1.0, -.02, -.5), (1.0, 2.95, .5), .026, 560), R(gl, GLOW, (-.72, .25, -.05), (.72, 2.68, .05), .03, 80), R(cl, PAPER, (-1.1, -.02, -.5), (1.1, 2.95, .5), .027, 900)]
@thing
def easel():
    f = lambda P: mn(cone(P, (-.5, 0, .3), (-.08, 2.3, -.1), .04, .03), cone(P, (.5, 0, .3), (.08, 2.3, -.1), .04, .03), cone(P, (0, 0, -.7), (0, 2.1, -.12), .04, .03), box(P, (0, .78, .2), (.62, .04, .08), .02)); c = lambda P: box(rot3(P, (0, 1.4, .13), -.17), (0, 0, 0), (.6, .6, .035), .015)
    def pt(v, pal): x, y = v[:, 0], v[:, 1] - 1.4; pal = pal.copy(); f = (v[:, 2] > .06) & (np.abs(x) < .53) & (np.abs(y) < .53); r = np.hypot(x, y * 1.6); pal[f & (r < .42) & (r > .33)] = INKL; pal[f & (r < .16)] = GLOW2; pal[f & (r < .07)] = INKL; pal[f & (y < -.33 + .06 * np.sin(x * 9))] = GLOW; return pal
    return [R(f, WOOD, (-.65, -.02, -.8), (.65, 2.35, .4), .026, 360), R(c, PAPER, (-.63, .75, -.02), (.63, 2.05, .3), .015, 700, None, pt)]
@thing
def books():
    B = [(0, 0, .0, .1, .1), (.03, .13, .02, .35, .075), (-.04, .3, -.02, -.2, .09), (.05, .5, 0, .5, .06), (-.02, .64, .01, .1, .08), (.7, 0, .2, .8, .08), (.68, .17, .22, .3, .06)]; Q = lambda P, b: rot3(P, (b[0], b[1] + b[4] * .9, b[2]), 0, b[3])
    cov = lambda P, m: mn(*[smax(box(Q(P, b), (0, 0, 0), (.36, b[4] * .85, .27), .015), -box(Q(P, b), (.03, 0, .02), (.36, b[4] * .85 - .022, .28), .005), .004) for i, b in enumerate(B) if i % 2 == m]); pg = lambda P: mn(*[box(Q(P, b), (.0, 0, .0), (.335, b[4] * .85 - .02, .25), .005) for b in B]); sh = lambda P: mn(*[box(rot3(P, (x, y, z), a, r, c), (0, 0, 0), (.2, .01, .27), .004) for x, y, z, a, r, c in ((-.6, .02, .35, 0, .5, 0), (-.75, .03, -.1, 0, 1.2, 0), (.2, .02, .6, 0, -.3, 0), (.0, .83, .02, .08, .9, .1))])
    return [R(lambda P: cov(P, 0), CLOTH, (-.5, -.02, -.5), (1.2, .95, .65), .015, 420), R(lambda P: cov(P, 1), GLOW2, (-.5, -.02, -.5), (1.2, .95, .65), .015, 420), R(pg, PAPER, (-.5, .0, -.5), (1.2, .95, .65), .02, 260), R(sh, PAPER, (-1.1, -.01, -.45), (.55, 1.0, .95), .016, 200)]
@thing
def helm():  # a ship's wheel in the middle of a room
    f = lambda P: mn(ring(P, (0, 1.55, .3), .68, .055, .05, 2, .02), ring(P, (0, 1.55, .3), .3, .04, .045, 2, .02), *[tube(P, [(0, 1.55, .3), (.62 * math.cos(a), 1.55 + .62 * math.sin(a), .3), (.94 * math.cos(a), 1.55 + .94 * math.sin(a), .3)], [.04, .035, .05], 3) for a in np.arange(8) * .7854 + .2]) ; st = lambda P: mn(smin(tube(P, [(0, 0, -.1), (0, .9, -.05), (0, 1.5, 0)], [.3, .16, .2]), box(P, (0, .08, -.1), (.55, .1, .45), .04), .08), cone(P, (0, 1.55, -.1), (0, 1.55, .3), .13, .09)) + grain(P, 12, .006)
    g = lambda P: mn(ell(P, (0, 1.55, .36), (.13, .13, .07)), ring(P, (0, 1.0, -.05), .19, .035, .05), ring(P, (0, 1.55, .33), .68, .02, .035, 2), *[ell(P, (.96 * math.cos(a), 1.55 + .96 * math.sin(a), .3), (.06, .06, .06)) for a in np.arange(8) * .7854 + .2])
    return [R(f, WOOD, (-1.05, .5, .2), (1.05, 2.6, .4), .021, 900), R(st, CLOTH_D, (-.65, -.02, -.65), (.65, 1.8, .35), .028, 360), R(g, TRIM, (-1.05, .5, -.3), (1.05, 2.6, .46), .02, 460)]

# ==================== the bridge ====================
@thing
def pillar():  # a lantern pillar of the bridge
    st = lambda P: mn(box(P, (0, .3, 0), (.5, .32, .5), .07), smin(box(P, (0, 1.3, 0), (.32, .8, .32), .06), box(P, (0, 2.15, 0), (.46, .12, .46), .05), .06), box(P, (0, .66, 0), (.42, .06, .42), .03)) + .012 * np.sin(P[:, 1] * 9 + 3 * np.sin(P[:, 0] * 3 + P[:, 2] * 2)); cg = lambda P: mn(*[tube(P, [(.3 * sx, 2.25, .3 * sz), (.34 * sx, 2.65, .34 * sz), (.0, 3.15, .0)], [.045, .04, .04], 3) for sx in (-1, 1) for sz in (-1, 1)], cone(P, (0, 3.12, 0), (0, 3.5, 0), .09, .012), box(P, (0, 1.35, .33), (.2, .3, .03), .02)); gl = lambda P: (lambda q: np.maximum(np.abs(q[:, 0]) + np.abs(q[:, 2]) - .2 * np.clip(1.25 - np.abs(q[:, 1]) / .36, 0, 1), np.abs(q[:, 1]) - .42) * .6)(P - V(0, 2.68, 0))
    return [R(st, PLATE_D, (-.58, -.02, -.58), (.58, 2.32, .58), .034, 460), R(cg, TRIM, (-.42, 1.0, -.42), (.42, 3.55, .42), .022, 420), R(gl, GLOW, (-.26, 2.22, -.26), (.26, 3.12, .26), .026, 100)]
@thing
def balus():  # three units of stone rail
    f = lambda P: mn(box(P, (0, .1, 0), (1.5, .11, .2), .03), box(P, (0, 1.0, 0), (1.5, .09, .22), .05), *[(lambda r: smax(r - .075 - .055 * np.exp(-((P[:, 1] - .42) / .16) ** 2) - .05 * np.exp(-((P[:, 1] - .86) / .06) ** 2), np.abs(P[:, 1] - .55) - .4, .02))(np.hypot(P[:, 0] - x, P[:, 2])) for x in (-1.25, -.75, -.25, .25, .75, 1.25)])
    return [R(f, PLATE, (-1.55, -.02, -.26), (1.55, 1.12, .26), .027, 760)]

# ==================== the kibbutz ====================
@thing
def wtower():
    legs = lambda P: mn(*[cone(P, (sx * .95, 0, sz * .95), (sx * .62, 3.3, sz * .62), .085, .07) for sx in (-1, 1) for sz in (-1, 1)], *[mn(cone(P, (-.84, 1.1, s * .84), (.84, 1.1, s * .84), .045, .045), cone(P, (s * .84, 1.1, -.84), (s * .84, 1.1, .84), .045, .045), cone(P, (-.86, 1.0, s * .84), (.68, 2.9, s * .66), .03, .03), cone(P, (.86, 1.0, s * .84), (-.68, 2.9, s * .66), .03, .03)) for s in (-1, 1)], *[cone(P, (x, 0, 1.12), (x, 3.7, .98), .03, .03) for x in (-.16, .16)], *[cone(P, (-.16, .3 + i * .33, 1.1 - i * .012), (.16, .3 + i * .33, 1.1 - i * .012), .022, .022) for i in range(10)]); tank = lambda P: mn(cyl(P, (0, 4.05, 0), .95, .62, .08), smax(np.hypot(P[:, 0], P[:, 2]) - 1.05 + 1.45 * np.maximum(P[:, 1] - 4.68, 0), np.abs(P[:, 1] - 4.98) - .32, .04)); hp = lambda P: mn(*[ring(P, (0, y, 0), .96, .03, .05) for y in (3.62, 4.05, 4.48)], ell(P, (0, 5.32, 0), (.08, .1, .08)), box(P, (0, 3.36, 0), (1.08, .05, 1.08), .02)); pt = lambda v, pal: np.where(v[:, 1] > 4.68, GLOW2, pal).astype(np.uint8)
    return [R(legs, WOOD, (-1.1, -.02, -1.1), (1.1, 3.75, 1.2), .035, 900), R(tank, PLATE, (-1.1, 3.3, -1.1), (1.1, 5.42, 1.1), .045, 460, None, pt), R(hp, STEEL_D, (-1.12, 3.26, -1.12), (1.12, 5.42, 1.12), .03, 460)]
@thing
def tractor():
    b = lambda P: smin(smin(box(P, (0, 1.05, .55), (.34, .3, .75), .12), box(P, (0, .85, -.5), (.42, .25, .5), .1), .1), mn(*[smax(np.abs(np.hypot(P[:, 1] - .75, P[:, 2] + .62) - .92) - .05, np.maximum(np.abs(np.abs(P[:, 0]) - .78) - .22, np.maximum(1.0 - P[:, 1], P[:, 2] + .2)), .03)]), .04); w = lambda P: mn(*[mn(ring(P, (s * .8, .78, -.62), .56, .2, .17, 0, .06), cyl(P, (s * .8, .78, -.62), .12, .2, .03, 0), ring(P, (s * .62, .42, 1.0), .28, .13, .11, 0, .04)) for s in (-1, 1)]) - .03 * (np.sin(np.arctan2(P[:, 1] - .78, P[:, 2] + .62) * 18) > .3) * (P[:, 2] < .2); h = lambda P: mn(*[mn(cyl(P, (s * .8, .78, -.62), .4, .06, .03, 0), cyl(P, (s * .62, .42, 1.0), .18, .06, .02, 0)) for s in (-1, 1)])
    m = lambda P: mn(tube(P, [(.2, 1.3, .75), (.2, 1.95, .75), (.2, 2.05, .65)], [.05, .05, .055], 3), torus(P, (0, 1.62, -.12), .22, .03, 1, 1, -.7), cone(P, (0, 1.25, .1), (0, 1.62, -.12), .03, .03), smin(box(P, (0, 1.2, -.62), (.28, .05, .24), .04), box(P, (0, 1.5, -.86), (.27, .24, .05), .04), .05), box(P, (0, 1.05, 1.32), (.26, .22, .03), .02)); l = lambda P: ell(mir(P), (.25, 1.22, 1.3), (.09, .09, .06))
    return [R(b, GLOW2, (-1.08, .5, -1.65), (1.08, 1.75, 1.4), .038, 760), R(w, STEEL_D, (-1.08, -.02, -1.45), (1.08, 1.6, 1.5), .038, 900), R(h, TRIM, (-.92, .2, -1.1), (.92, 1.25, 1.25), .034, 260), R(m, BODY, (-.35, .75, -1.0), (.35, 2.2, 1.42), .024, 460), R(l, GLOW, (-.36, 1.1, 1.2), (.36, 1.34, 1.4), .025, 80)]
@thing
def hay():
    f = lambda P: mn(*[smax(np.hypot(P[:, 1] - r, P[:, 2] - z) - r, np.abs(P[:, 0] - x) - w, .1) + .02 * np.sin(np.arctan2(P[:, 1] - r, P[:, 2] - z) * 5 + np.hypot(P[:, 1] - r, P[:, 2] - z) * 26) for x, z, r, w in ((0, 0, .85, .62), (1.55, .3, .7, .5))]) + .012 * np.sin(P[:, 0] * 55); s = lambda P: mn(*[ring(P, (x + dx, r, z), r, .025, .03, 0) for x, z, r, w in ((0, 0, .85, .62), (1.55, .3, .7, .5)) for dx in (-.3, .3)])
    return [R(f, TRIM, (-.72, -.04, -1.0), (2.15, 1.8, 1.05), .036, 1000, None, lambda v, pal: np.where(np.sin(v[:, 1] * 19 + v[:, 0] * 23) > .3, WOOD, PAPER).astype(np.uint8)), R(s, GLOW2, (-.4, -.04, -.95), (1.95, 1.8, 1.05), .02, 420)]
@thing
def table():
    f = lambda P: mn(*[box(P, (0, .92, z), (1.7, .04, .13), .02) for z in (-.28, 0, .28)], *[box(P, (0, .52, s * .85), (1.7, .04, .15), .02) for s in (-1, 1)], *[mn(cone(P, (x, .9, .2), (x, 0, .62), .06, .06), cone(P, (x, .9, -.2), (x, 0, -.62), .06, .06), cone(P, (x, .46, -.9), (x, .46, .9), .05, .05)) for x in (-1.2, 1.2)]) + grain(P[:, [1, 0, 2]], 7, .003); d = lambda P: mn(*[smax(ell(P, (x, 1.05, z), (.17, .1, .17)), -ell(P, (x, 1.12, z), (.15, .09, .15)), .01) for x, z in ((-1.1, .1), (.1, -.15), (1.15, .12))], tube(P, [(.6, .96, .05), (.6, 1.12, .05), (.6, 1.24, .05)], [.1, .11, .06])); c = lambda P: smin(strip(box(P, (0, .92, 0), (1.72, .05, .3), .02), np.abs(P[:, 0]) - .5, .012), -9 * 0 + box(P, (0, .96, 0), (.5, .012, .44), .01), .01)
    return [R(f, WOOD, (-1.75, -.02, -1.02), (1.75, 1.0, 1.02), .027, 620), R(d, PLATE, (-1.3, .92, -.35), (1.35, 1.32, .32), .018, 420), R(c, GLOW2, (-.55, .84, -.5), (.55, 1.0, .5), .02, 160)]

# ==================== home ====================
@thing
def mail():  # the building's letterboxes, over-full
    f = lambda P: smax(box(P, (0, 1.35, 0), (1.05, .62, .16), .03), -mn(*[box(P, (-.78 + i * .52, 1.08 + j * .54, .17), (.22, .22, .03), .01) for i in range(4) for j in range(2)]), .01); dr = lambda P: mn(*[box(rot3(P, (-.78 + i * .52, 1.08 + j * .54, .15), 0, -.55 if (i, j) == (2, 0) else 0), (0, 0, 0), (.205, .205, .02), .015) for i in range(4) for j in range(2)]); sl = lambda P: mn(*[box(P, (-.78 + i * .52, 1.18 + j * .54, .18), (.12, .018, .015), .006) for i in range(4) for j in range(2)], *[ell(P, (-.64 + i * .52, 1.0 + j * .54, .18), (.022, .022, .015)) for i in range(4) for j in range(2)])
    lt = lambda P: mn(*[box(rot3(P, (-.78 + i * .52, 1.2 + j * .54, .24), .5, 0, a), (0, 0, 0), (.11, .012, .1), .004) for i, j, a in ((0, 0, .1), (0, 1, -.2), (1, 1, .15), (3, 0, .2), (3, 1, -.1))], box(rot3(P, (.3, .97, .22), .2, .2), (0, 0, 0), (.13, .1, .02), .005)); leg = lambda P: mn(*[box(P, (x, .4, 0), (.05, .4, .08), .02) for x in (-.8, .8)], box(P, (0, 2.0, .02), (1.12, .04, .22), .02))
    return [R(f, CLOTH, (-1.12, .7, -.2), (1.12, 2.0, .2), .021, 560), R(dr, PLATE_D, (-1.05, .8, .05), (1.05, 1.9, .42), .018, 420), R(sl, STEEL_D, (-.95, .95, .14), (.95, 1.8, .22), .01, 360), R(lt, PAPER, (-.95, .85, .12), (.95, 1.9, .38), .013, 300), R(leg, STEEL_D, (-1.15, -.02, -.22), (1.15, 2.08, .26), .024, 200)]
@thing
def wash():  # a line of laundry, four units long
    ln = lambda P: tube(P, [(-2, 2.6, 0), (-1, 2.42, 0), (0, 2.36, 0), (1, 2.42, 0), (2, 2.6, 0)], [.022] * 5); Y = lambda x: 2.36 + .06 * x * x
    wv = lambda P, a=.05: P[:, 2] + a * np.sin(P[:, 0] * 6 + P[:, 1] * 3)
    sheet = lambda P: smax(np.abs(wv(P, .07)) - .022, np.maximum(np.abs(P[:, 0] + 1.25) - .5, np.abs(P[:, 1] - 1.85) - .6), .01); shirt = lambda P: smax(np.minimum(np.maximum(np.abs(P[:, 0] + .15) - .27, np.abs(P[:, 1] - 1.93) - .42), poly2(np.abs(P[:, 0] + .15), P[:, 1], [(.1, 2.36), (.3, 2.34), (.62, 1.98), (.46, 1.84), (.2, 2.1)])), np.abs(wv(P)) - .035, .02)
    sm = lambda P: mn(*[smax(np.minimum(np.maximum(np.abs(P[:, 0] - x) - .075, np.abs(P[:, 1] - 2.15) - .24), np.maximum(np.abs(P[:, 0] - x - .07) - .14, np.abs(P[:, 1] - 1.9) - .065)), np.abs(P[:, 2]) - .03, .02) for x in (.62, .92)]); tw = lambda P: smax(np.abs(wv(P)) - .022, np.maximum(np.abs(P[:, 0] - 1.45) - .27, np.abs(P[:, 1] - 2.0) - .48), .01); st = lambda v, pal: np.where(np.sin(v[:, 1] * 22) > .1, PLATE, pal).astype(np.uint8)
    peg = lambda P: mn(*[box(P, (x, Y(x), 0), (.018, .06, .04), .008) for x in (-1.65, -.9, -.35, .05, .62, .92, 1.25, 1.65)])
    return [R(ln, STEEL_D, (-2.05, 2.3, -.05), (2.05, 2.66, .05), .018, 160), R(sheet, PLATE, (-1.85, 1.2, -.15), (-.7, 2.5, .15), .024, 260), R(shirt, GLOW2, (-.85, 1.45, -.12), (.5, 2.45, .12), .02, 360), R(sm, GLOW, (.5, 1.8, -.06), (1.2, 2.44, .06), .016, 220), R(tw, TRIM, (1.1, 1.45, -.12), (1.8, 2.55, .12), .02, 220, None, st), R(peg, WOOD, (-1.7, 2.28, -.06), (1.7, 2.62, .06), .012, 160)]
@thing
def dud():  # the solar boiler every roof here has
    f = lambda P: mn(cyl(P, (0, 1.25, -.35), .34, .85, .1, 0), *[ring(P, (x, 1.25, -.35), .35, .02, .03, 0) for x in (-.5, .5)]); fr = lambda P: mn(*[mn(cone(P, (x, 0, -.5), (x, 1.0, -.4), .035, .035), cone(P, (x, 0, .75), (x, 1.0, -.3), .035, .035)) for x in (-.7, .7)], tube(P, [(.95, 1.2, -.35), (1.05, .8, 0), (.95, .3, .6)], [.03] * 3)); pn = lambda P: box(rot3(P, (0, .5, .45), .72), (0, 0, 0), (.85, .035, .62), .02); pg = lambda v, pal: np.where((np.abs(np.sin(v[:, 0] * 9)) < .14), STEEL, pal).astype(np.uint8)
    return [R(f, PLATE, (-1.0, .85, -.75), (1.0, 1.65, .05), .03, 360), R(fr, STEEL_D, (-1.0, -.02, -.6), (1.12, 1.3, .85), .024, 300), R(pn, BODY, (-.9, .0, -.1), (.9, 1.0, 1.0), .028, 200, None, pg)]
@thing
def sofa():  # somebody's old armchair, out on the street
    f = lambda P: union([box(P, (0, .42, .05), (.62, .2, .5), .12), box(P, (0, .85, -.42), (.62, .5, .16), .13), *[box(P, (s * .68, .55, .0), (.15, .32, .52), .12) for s in (-1, 1)]], .05); c = lambda P: smin(box(P, (0, .66, .1), (.48, .1, .42), .08), ell(rot3(P, (.12, .95, -.22), .3, 0, .3), (0, 0, 0), (.26, .24, .1)), .02); l = lambda P: mn(*[cone(P, (sx * .6, .22, sz * .4), (sx * .66, 0, sz * .46), .05, .035) for sx in (-1, 1) for sz in (-1, 1)])
    return [R(f, CLOTH, (-.9, .1, -.65), (.9, 1.42, .6), .03, 560), R(c, GLOW2, (-.55, .5, -.45), (.55, 1.25, .56), .026, 260), R(l, WOOD, (-.75, -.02, -.55), (.75, .3, .55), .024, 100)]

# ==================== the archive of bins ====================
@thing
def scrap():  # a heap with a television, a tyre, a cog and a chair in it
    base = lambda P: smax(leafy(union([ell(P, (0, .1, 0), (1.5, .75, 1.1)), ell(P, (-.5, .6, -.1), (.8, .55, .7)), ell(P, (.6, .4, .1), (.75, .45, .7))], .15), P, 6, .07), -P[:, 1], .02); tv = lambda P: (lambda q: mn(smax(box(q, (0, 0, 0), (.48, .38, .3), .07), -box(q, (-.06, 0, .32), (.32, .28, .08), .06), .02), *[cone(q, (.02 * s, .38, 0), (.25 * s, .8, 0), .02, .015) for s in (-1, 1)]))(rot3(P, (-.4, 1.35, .35), -.1, .35, .14)); sc = lambda P: (lambda q: ell(q, (-.06, 0, .2), (.32, .28, .09)))(rot3(P, (-.4, 1.35, .35), -.1, .35, .14))
    ty = lambda P: torus(rot3(P, (.85, .75, .65), .5, 0, .4), (0, 0, 0), .36, .15) + .02 * np.sin(np.arctan2(P[:, 0] - .85, P[:, 2] - .65) * 20); cog = lambda P: (lambda q: (lambda r, a: smax(np.abs(r - .33) - .13 - .05 * (np.sin(a * 9) > 0), np.abs(q[:, 2]) - .07, .02))(np.hypot(q[:, 0], q[:, 1]), np.arctan2(q[:, 0], q[:, 1])))(rot3(P, (.35, 1.2, .1), .2, -.3)); pt = lambda v, pal: np.where(np.sin(v[:, 0] * 5 + 2) * np.sin(v[:, 1] * 6) * np.sin(v[:, 2] * 5.5) > .3, CLOTH, np.where(np.sin(v[:, 0] * 6) * np.sin(v[:, 2] * 7 + 1) > .55, BELLY, pal)).astype(np.uint8)
    return [R(base, BODY, (-1.75, -.02, -1.35), (1.6, 1.4, 1.35), .055, 700, None, pt), R(tv, WOOD, (-1.1, .8, -.1), (.4, 2.25, .9), .026, 460), R(sc, GLOW, (-.85, 1.0, .35), (.0, 1.7, .8), .03, 80), R(ty, STEEL_D, (.25, .25, .1), (1.45, 1.25, 1.25), .034, 360), R(cog, TRIM, (-.2, .65, -.1), (.9, 1.75, .35), .024, 360)]
@thing
def bag():
    f = lambda P: mn(*[smin(ell(P, (x, r * .72, z), (r, r * .8, r)), cone(P, (x, r * 1.4, z), (x + .06, r * 1.85, z), .07, .15), .1) + .03 * np.sin(np.arctan2(P[:, 0] - x, P[:, 2] - z) * 9 + P[:, 1] * 3) * np.clip(P[:, 1] / r - .3, 0, 1) for x, z, r in ((-.3, 0, .46), (.42, .15, .38))]); t = lambda P: mn(*[torus(P, (x + .01, r * 1.42, z), .085, .03) for x, z, r in ((-.3, 0, .46), (.42, .15, .38))])
    return [R(lambda P: smax(f(P), -P[:, 1], .02), CLOTH_D, (-.85, -.02, -.55), (.9, 1.0, .6), .027, 560), R(t, GLOW2, (-.45, .45, -.15), (.6, .75, .32), .016, 160)]
@thing
def shelf():  # a tall rack; the archive puts things on it
    f = lambda P: mn(*[box(P, (sx * 1.45, 1.9, sz * .42), (.06, 1.9, .06), .015) for sx in (-1, 1) for sz in (-1, 1)], *[box(P, (0, y, 0), (1.5, .05, .48), .015) for y in (.12, 1.5, 2.88)], *[cone(P, (-1.42, a, -.44), (1.42, b, -.44), .03, .03) for a, b in ((.2, 1.45), (1.45, .2), (1.6, 2.85), (2.85, 1.6))]); t = lambda P: mn(*[box(P, (x, y, .5), (.2, .07, .015), .01) for x in (-.75, .75) for y in (.12, 1.5, 2.88)])
    return [R(f, STEEL_D, (-1.55, -.02, -.52), (1.55, 3.85, .52), .035, 700), R(t, PAPER, (-1.0, .02, .46), (1.0, 3.0, .54), .02, 160)]

# ==================== the neighbourhood that answers ====================
@thing
def bubble():  # a speech bubble you could sit in
    f = lambda P: smin(smax(ell(P, (0, 0, 0), (.95, .62, .95)), np.abs(P[:, 2]) - .13, .1), slab(rot3(P, (-.35, -.5, 0)), [(-.2, .12), (.18, .12), (-.32, -.42)], .1, 0, 0, .04), .05); d = lambda P: mn(*[ell(P, (x, 0, 0), (.12, .12, .19)) for x in (-.42, 0, .42)])
    return [R(f, PLATE, (-1.05, -1.05, -.2), (1.05, .7, .2), .026, 460), R(d, GLOW2, (-.58, -.16, -.22), (.58, .16, .22), .02, 260)]
@thing
def lips():  # a door-sized mouth for houses
    def L(P, up): x = P[:, 0]; w = np.clip(1 - (x / .82) ** 2, 0, 1); y = P[:, 1] - (.12 * w - (.05 * np.exp(-(x / .12) ** 2)) if up else -.17 * w); return smax(np.hypot(y / 1.0, P[:, 2] - .03) - (.03 + .1 * w ** .7), np.abs(x) - .86, .03)
    t = lambda P: smax(box(P, (0, .02, 0), (.6, .075, .05), .02), np.hypot(P[:, 0] / 1.4, P[:, 1]) - .48, .02) + .012 * (np.abs(np.sin(P[:, 0] * 14)) < .12); m = lambda P: ell(P, (0, -.02, -.03), (.72, .16, .06))
    return [R(lambda P: np.minimum(L(P, 1), L(P, 0)), GLOW2, (-.95, -.4, -.15), (.95, .32, .2), .018, 620), R(t, TOOTH, (-.65, -.07, -.06), (.65, .11, .07), .014, 200), R(m, MOUTH, (-.75, -.2, -.1), (.75, .16, .04), .024, 100)]
@thing
def horn():  # a loudspeaker on a pole
    def H(P, y, a, s): q = rot3(P, (0, y, 0), -.12, a); z = q[:, 2] / s; r = np.hypot(q[:, 0], q[:, 1]); return smax(np.abs(r - s * (.1 + .42 * np.clip(z, 0, 1) ** 2)) - .03, np.maximum(-z + .05, z - 1) * s, .02)
    p = lambda P: mn(tube(P, [(0, 0, 0), (0, 1.6, 0), (0, 3.4, 0)], [.1, .07, .06]), smax(np.hypot(P[:, 0], P[:, 2]) - .1 - .2 * np.exp(-P[:, 1] * 6), P[:, 1] - .5, .03), box(P, (0, 1.3, .1), (.16, .22, .08), .03)); A = [(3.2, .5, .9), (2.75, -1.2, .75), (3.35, 2.6, .7)]; h = lambda P: mn(*[H(P, *a) for a in A], *[ell(P, (0, y, 0), (.17 * s + .03, .17 * s + .03, .17 * s + .03)) for y, a, s in A]); g = lambda P: mn(*[(lambda q: mn(torus(q[:, [0, 2, 1]], (0, s, 0), .52 * s, .035), ell(q, (0, 0, .45 * s), (.07, .07, .16))))(rot3(P, (0, y, 0), -.12, a)) for y, a, s in A])
    return [R(p, STEEL_D, (-.32, -.02, -.32), (.32, 3.5, .32), .027, 320), R(h, CLOTH, (-1.1, 2.0, -1.1), (1.1, 4.0, 1.2), .027, 900), R(g, TRIM, (-1.1, 2.0, -1.1), (1.1, 4.0, 1.2), .022, 700)]
@thing
def candle():
    C = [(0, 0, .55, .11), (.26, .1, .34, .1), (-.24, .14, .42, .095), (.06, .32, .22, .11), (-.1, -.25, .3, .09)]; f = lambda P: smin(mn(*[cyl(P, (x, h / 2, z), r, h / 2, .02) for x, z, h, r in C]), mn(drips(P, [(x + r * .3, h, h * .5, z + r * .9, .028) for x, z, h, r in C]), ell(P, (0, 0, .05), (.42, .035, .42))), .02); g = lambda P: mn(*[smin(ell(P, (x, h + .1, z), (.042, .06, .042)), cone(P, (x, h + .1, z), (x + .01, h + .23, z), .035, .003), .02) for x, z, h, r in C])
    return [R(f, PLATE, (-.48, -.02, -.42), (.48, .62, .5), .019, 560), R(g, GLOW, (-.32, .24, -.32), (.36, .85, .42), .013, 260)]
@thing
def ladder():  # a painter's step ladder with a plank and pots
    f = lambda P: mn(*[mn(cone(P, (x, 0, .55), (x * .7, 2.3, .05), .045, .04), cone(P, (x, 0, -.6), (x * .7, 2.3, 0), .04, .035)) for x in (-.5, .5)], *[box(P, (0, .4 + i * .42, .47 - i * .092), (.47 - .035 * i, .025, .09), .01) for i in range(5)], box(P, (0, 2.32, .02), (.42, .035, .2), .015)); p = lambda P: mn(cyl(P, (-.12, 2.47, .02), .13, .12, .02), ring(P, (-.12, 2.58, .02), .13, .02, .02)); d = lambda P: smin(cyl(P, (-.12, 2.58, .02), .125, .02, .01), drips(P, [(-.06, 2.58, 2.36, .16, .025), (-.2, 2.58, 2.2, .13, .022)]), .01); r = lambda P: mn(cone(P, (.2, 2.36, .02), (.42, 2.95, -.02), .022, .022), cyl(rot3(P, (.45, 3.05, -.02), 0, 0, -.35), (0, 0, 0), .075, .2, .02, 0))
    return [R(f, WOOD, (-.6, -.02, -.7), (.6, 2.4, .65), .026, 560), R(p, STEEL, (-.3, 2.3, -.15), (.05, 2.65, .2), .016, 160), R(d, GLOW, (-.28, 2.1, -.12), (.05, 2.62, .2), .014, 160), R(r, GLOW2, (.12, 2.3, -.12), (.72, 3.25, .1), .018, 200)]
@thing
def cart():  # a market barrow with a striped roof and fruit
    b = lambda P: mn(smax(box(P, (0, .85, 0), (1.15, .26, .6), .05), -box(P, (0, 1.02, 0), (1.05, .2, .5), .03), .02), *[cone(P, (sx * 1.05, 1.0, sz * .5), (sx * 1.05, 2.5, sz * .5), .04, .04) for sx in (-1, 1) for sz in (-1, 1)], *[cone(P, (-1.1, .8, s * .4), (-1.75, .95, s * .4), .04, .045) for s in (-1, 1)], cone(P, (-.9, .6, .3), (-.95, 0, .3), .05, .05), cone(P, (-.9, .6, -.3), (-.95, 0, -.3), .05, .05)) + grain(P[:, [1, 0, 2]], 8, .003); w = lambda P: mn(*[mn(ring(P, (.45, .42, s * .68), .36, .05, .04, 2), *[cone(P, (.45, .42, s * .68), (.45 + .36 * math.cos(a), .42 + .36 * math.sin(a), s * .68), .028, .025) for a in np.arange(6) * 1.047]) for s in (-1, 1)], cone(P, (.45, .42, -.7), (.45, .42, .7), .045, .045))
    r = lambda P: smax(np.abs(P[:, 1] - 2.78 + .34 * (P[:, 2] / .8) ** 2 + .03 * np.abs(np.sin(P[:, 0] * 5.2)) * (np.abs(P[:, 2]) > .7)) - .035, np.maximum(np.abs(P[:, 0]) - 1.32, np.abs(P[:, 2]) - .88 - .05 * np.abs(np.sin(P[:, 0] * 5.2))), .02); st = lambda v, pal: np.where(np.floor((v[:, 0] + 1.32) / .3) % 2 == 0, PLATE, pal).astype(np.uint8)
    def fr(P):
        d = None
        for i in range(46): x, z = -.9 + 1.8 * hsh(i, 1), -.38 + .76 * hsh(i, 2); e = ell(P, (x, 1.08 + .12 * hsh(i, 3) + .1 * (1 - (z / .4) ** 2), z), (.12, .115, .12)); d = e if d is None else np.minimum(d, e)
        return d
    def fp(v, pal): i = np.floor((v[:, 0] + .95) / .48).astype(int); return np.array([GLOW2, TRIM, MANE, DRIP, GLOW2], np.uint8)[np.clip(i, 0, 4)]
    return [R(b, WOOD, (-1.85, -.02, -.7), (1.25, 2.6, .7), .032, 700), R(w, STEEL_D, (.0, -.02, -.76), (.9, .86, .76), .024, 460), R(r, GLOW2, (-1.4, 2.25, -1.0), (1.4, 2.88, 1.0), .03, 420, None, st), R(fr, TRIM, (-1.08, .95, -.52), (1.08, 1.45, .52), .028, 700, None, fp)]

# ==================== second round ====================
@thing
def booth():  # the call box of floor -106: somebody is always on the line
    f = lambda P: smax(mn(box(P, (0, 1.5, 0), (.62, 1.45, .62), .07), box(P, (0, 3.0, 0), (.7, .12, .7), .05), smin(box(P, (0, 3.15, 0), (.5, .08, .5), .04), ell(P, (0, 3.2, 0), (.42, .22, .42)), .05), box(P, (0, .08, 0), (.7, .1, .7), .03)), -mn(box(P, (0, 1.5, .5), (.46, 1.18, .5), .03), box(P, (.6, 1.6, 0), (.3, 1.0, .42), .03), box(P, (-.6, 1.6, 0), (.3, 1.0, .42), .03)), .02); b = lambda P: mn(*[box(P, (x * .6, y, 0), (.03, .025, .44), .01) for x in (-1, 1) for y in (1.1, 1.6, 2.1)], *[box(P, (x * .6, 1.6, z), (.03, 1.0, .02), .01) for x in (-1, 1) for z in (-.15, .15)])
    ph = lambda P: mn(box(P, (0, 1.7, -.36), (.2, .32, .1), .04), tube(P, [(-.13, 1.86, -.2), (-.17, 1.7, -.18), (-.13, 1.54, -.2)], [.055, .035, .055], 3), tube(P, [(-.13, 1.5, -.2), (-.05, 1.25, -.1), (.08, 1.4, -.2)], [.016] * 3, 3)); s = lambda P: mn(box(P, (0, 2.98, .7), (.48, .08, .02), .02), box(P, (0, 1.78, -.25), (.13, .1, .02), .01))
    return [R(f, CLOTH, (-.75, -.04, -.75), (.75, 3.5, .75), .036, 760), R(b, CLOTH, (-.66, .5, -.5), (.66, 2.7, .5), .025, 260), R(ph, STEEL_D, (-.25, 1.15, -.5), (.25, 2.1, -.05), .018, 300), R(s, GLOW, (-.52, 1.65, -.3), (.52, 3.1, .75), .022, 100)]
@thing
def board():  # everybody's notices
    f = lambda P: mn(*[tube(P, [(x, 0, 0), (x, 1.4, 0), (x, 2.75, 0)], [.08, .07, .07]) for x in (-1.15, 1.15)], smax(np.abs(np.maximum(np.abs(P[:, 0]) - 1.12, np.abs(P[:, 1] - 1.65) - .75)) - .06, np.abs(P[:, 2]) - .07, .02), smax(np.abs(P[:, 1] - 2.95 + .42 * np.abs(P[:, 0]) / 1.4 * .9) - .05, np.maximum(np.abs(P[:, 0]) - 1.5, np.abs(P[:, 2]) - .3), .02)); c = lambda P: box(P, (0, 1.65, 0), (1.1, .73, .035), .01)
    N = [(-.78, 1.98, .22, .16, .06), (-.3, 1.9, .16, .22, -.08), (.2, 2.05, .2, .15, .04), (.72, 1.9, .24, .2, -.05), (-.7, 1.38, .2, .24, .05), (-.15, 1.35, .25, .2, -.04), (.42, 1.4, .17, .21, .1), (.85, 1.3, .16, .18, -.1)]; no = lambda P, m: mn(*[box(rot3(P, (x, y, .05), -.05, 0, a), (0, 0, 0), (w, h, .012), .005) for i, (x, y, w, h, a) in enumerate(N) if i % 3 == m])
    return [R(f, WOOD, (-1.6, -.02, -.36), (1.6, 3.1, .36), .03, 560), R(c, HORN, (-1.12, .9, -.05), (1.12, 2.4, .05), .03, 60), R(lambda P: no(P, 0), PAPER, (-1.1, 1.0, .02), (1.1, 2.3, .1), .012, 200), R(lambda P: no(P, 1), GLOW2, (-1.1, 1.0, .02), (1.1, 2.3, .1), .012, 200), R(lambda P: no(P, 2), GLOW, (-1.1, 1.0, .02), (1.1, 2.3, .1), .012, 160)]
@thing
def eraser():  # a rubber the size of a car, worn on one corner
    f = lambda P: (lambda q: smax(box(q, (0, 0, 0), (1.5, .55, .75), .16), -(np.linalg.norm(q - V(1.9, .9, .4), axis=1) - .85), .1))(rot3(P, (0, .75, 0), .03, .2, .12)); sl = lambda P: strip(box(rot3(P, (0, .75, 0), .03, .2, .12), (-.35, 0, 0), (.85, .57, .77), .16), -9 * np.ones(len(P)), .02); st = lambda P: strip(box(rot3(P, (0, .75, 0), .03, .2, .12), (-.35, 0, 0), (.85, .59, .79), .16), np.abs(np.abs(rot3(P, (0, .75, 0), .03, .2, .12)[:, 0] + .35) - .55) - .1, .02)
    cr = lambda P: mn(*[ell(rot3(P, (1.4 + .9 * hsh(i, 1), .05, -.9 + 1.9 * hsh(i, 2)), 0, i), (0, 0, 0), (.16 + .08 * hsh(i, 3), .05, .06)) for i in range(9)])
    return [R(f, GLOW2, (-1.8, -.02, -1.1), (1.8, 1.7, 1.1), .045, 420), R(sl, PLATE, (-1.6, -.02, -1.15), (1.0, 1.65, 1.15), .045, 320), R(st, CLOTH, (-1.6, -.05, -1.2), (1.0, 1.7, 1.2), .04, 320), R(cr, GLOW2, (1.1, -.02, -1.1), (2.6, .15, 1.2), .028, 260)]
@thing
def cottage():  # a small house with a red roof and a veranda
    w = lambda P: smax(box(P, (0, 1.35, 0), (2.4, 1.35, 1.8), .06), -mn(box(P, (.0, .95, 1.8), (.48, .95, .15), .02), *[box(P, (x, 1.55, 1.8), (.45, .42, .15), .03) for x in (-1.45, 1.45)]), .02); rf = lambda P: smax(np.abs(P[:, 1] - 4.2 + .78 * np.abs(P[:, 2])) * .8 - .09, np.maximum(np.abs(P[:, 0]) - 2.75, np.abs(P[:, 2]) - 2.35), .03) + .02 * np.sin(P[:, 0] * 11); gb = lambda P: smax(np.maximum(np.abs(P[:, 0]) - 2.35, .78 * np.abs(P[:, 2]) + P[:, 1] - 4.15) * .8, 2.6 - P[:, 1], .02)
    wd = lambda P: mn(box(P, (0, .95, 1.74), (.44, .93, .04), .02), *[mn(box(P, (x + s * .58, 1.55, 1.85), (.15, .46, .03), .02)) for x in (-1.45, 1.45) for s in (-1, 1)], *[tube(P, [(x, 0, 2.75), (x, 2.2, 2.75)], [.07, .06]) for x in (-1.0, 1.0)], box(P, (0, .07, 2.3), (1.25, .08, .6), .02), smax(np.abs(P[:, 1] - 2.55 + .32 * (P[:, 2] - 1.8)) - .05, np.maximum(np.abs(P[:, 0]) - 1.3, np.abs(P[:, 2] - 2.35) - .65), .02), box(P, (1.5, 4.0, -.4), (.2, .55, .2), .02)); gl = lambda P: mn(*[box(P, (x, 1.55, 1.72), (.43, .4, .02), .01) for x in (-1.45, 1.45)]); fr = lambda P: mn(*[mn(box(P, (x, 1.08, 1.92), (.5, .06, .12), .02), box(P, (x, 1.55, 1.76), (.02, .42, .02), .005), box(P, (x, 1.55, 1.76), (.43, .02, .02), .005)) for x in (-1.45, 1.45)])
    return [R(w, PLATE, (-2.5, -.02, -1.9), (2.5, 2.75, 1.95), .07, 360), R(gb, PLATE, (-2.45, 2.55, -2.1), (2.45, 4.25, 2.1), .07, 160), R(rf, GLOW2, (-2.85, 2.2, -2.45), (2.85, 4.45, 2.45), .06, 520), R(wd, WOOD, (-2.3, -.02, 1.6), (2.3, 4.6, 3.05), .045, 560), R(gl, GLOW, (-1.95, 1.1, 1.65), (1.95, 2.0, 1.78), .04, 60), R(fr, CLOTH, (-2.0, .95, 1.7), (2.0, 2.0, 2.08), .03, 240)]
@thing
def door():  # an office door with a frosted pane
    d = lambda P: smax(box(P, (0, 1.45, 0), (.72, 1.42, .06), .02), -mn(box(P, (0, 2.0, .07), (.5, .6, .04), .02), box(P, (0, .75, .07), (.5, .45, .025), .02)), .01); f = lambda P: smax(np.abs(np.maximum(np.abs(P[:, 0]) - .8, P[:, 1] - 2.95)) - .08, np.maximum(np.abs(P[:, 2]) - .13, -P[:, 1]), .02); g = lambda P: box(P, (0, 2.0, .04), (.5, .6, .012), .01); h = lambda P: mn(ell(P, (.56, 1.35, .13), (.07, .07, .07)), box(P, (.56, 1.35, .07), (.06, .16, .015), .02), box(P, (0, 3.2, .02), (.6, .13, .04), .03))
    return [R(d, CLOTH, (-.8, -.02, -.1), (.8, 2.95, .1), .03, 260), R(f, PLATE_D, (-1.0, -.02, -.18), (1.0, 3.12, .18), .035, 260), R(g, GLOW, (-.55, 1.35, .01), (.55, 2.65, .08), .03, 60), R(h, TRIM, (-.65, 1.1, -.03), (.68, 3.36, .24), .02, 220)]
@thing
def hang():  # a hanging lamp; y=0 is the ceiling hook, it hangs to -2.4
    s = lambda P: (lambda r: smax(np.abs(r - .12 - .62 * np.clip((-1.75 - P[:, 1]) / .5, 0, 1) ** .7) - .03, np.abs(P[:, 1] + 1.98) - .3, .02))(np.hypot(P[:, 0], P[:, 2])); c = lambda P: mn(cone(P, (0, 0, 0), (0, -1.7, 0), .018, .018), ell(P, (0, -1.68, 0), (.13, .1, .13)), ell(P, (0, 0, 0), (.14, .06, .14))); b = lambda P: ell(P, (0, -2.12, 0), (.2, .17, .2))
    return [R(s, CLOTH, (-.85, -2.35, -.85), (.85, -1.6, .85), .034, 420), R(c, STEEL_D, (-.17, -1.82, -.17), (.17, .08, .17), .02, 160), R(b, GLOW, (-.24, -2.32, -.24), (.24, -1.9, .24), .03, 120)]
@thing
def flamp():  # a standing lamp with a fringed shade
    p = lambda P: mn(tube(P, [(0, 0, 0), (0, 1.0, 0), (0, 1.9, 0)], [.05, .03, .03]), smax(np.hypot(P[:, 0], P[:, 2]) - .06 - .26 * np.exp(-P[:, 1] * 12), P[:, 1] - .3, .02)); s = lambda P: smax(np.abs(np.hypot(P[:, 0], P[:, 2]) - .52 + .42 * (P[:, 1] - 1.65)) - .025, np.abs(P[:, 1] - 1.95 + .02 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 16)) - .32, .015); g = lambda P: ell(P, (0, 1.9, 0), (.16, .2, .16))
    return [R(p, STEEL_D, (-.35, -.02, -.35), (.35, 1.95, .35), .022, 220), R(s, CLOTH, (-.6, 1.55, -.6), (.6, 2.35, .6), .028, 420), R(g, GLOW, (-.2, 1.65, -.2), (.2, 2.15, .2), .035, 100)]
@thing
def cafe():  # a table for two under an umbrella
    t = lambda P: mn(cyl(P, (0, .78, 0), .52, .03, .015), tube(P, [(0, 0, 0), (0, 1.6, 0), (0, 2.65, 0)], [.045, .03, .03]), smax(np.hypot(P[:, 0], P[:, 2]) - .05 - .26 * np.exp(-P[:, 1] * 12), P[:, 1] - .3, .02)); u = lambda P: (lambda a, r: smax(np.abs(P[:, 1] - 2.62 + .42 * (r / 1.1) ** 1.5 + .05 * (r / 1.1) * np.abs(np.sin(a * 4))) * .85 - .03, r - 1.18 + .06 * np.abs(np.sin(a * 4)), .02))(np.arctan2(P[:, 0], P[:, 2]), np.hypot(P[:, 0], P[:, 2])); up = lambda v, pal: np.where(np.floor(np.arctan2(v[:, 0], v[:, 2]) * 4 / np.pi + 8) % 2 == 0, PLATE, pal).astype(np.uint8)
    ch = lambda P: mn(*[(lambda q: mn(cyl(q, (0, .46, 0), .24, .03, .015), smax(np.abs(np.hypot(q[:, 0], q[:, 2]) - .23) - .022, np.maximum(np.abs(q[:, 1] - .78) - .16, q[:, 2] + .06), .01), *[cone(q, (sx * .16, .46, sz * .16), (sx * .22, 0, sz * .22), .022, .02) for sx in (-1, 1) for sz in (-1, 1)]))(rot3(P, (x, 0, 0), 0, a)) for x, a in ((-.95, 1.57), (.95, -1.57))]); c = lambda P: mn(*[smax(np.abs(np.hypot(P[:, 0] - x, P[:, 2] - z) - .06) - .015, np.abs(P[:, 1] - .87) - .06, .005) for x, z in ((-.22, .1), (.2, -.12))])
    return [R(t, STEEL_D, (-.56, -.02, -.56), (.56, 2.7, .56), .028, 320), R(u, GLOW2, (-1.25, 2.05, -1.25), (1.25, 2.72, 1.25), .036, 460, None, up), R(ch, WOOD, (-1.25, -.02, -.3), (1.25, 1.0, .3), .022, 560), R(c, PLATE, (-.32, .78, -.22), (.32, .95, .2), .014, 160)]
@thing
def scooter():
    b = lambda P: smin(smin(box(rot3(P, (0, .52, -.42), -.12), (0, 0, 0), (.17, .2, .36), .12), box(P, (0, .27, .12), (.16, .04, .36), .03), .08), smax(np.abs(P[:, 2] - .52 + .3 * (P[:, 1] - .6) + 1.0 * P[:, 0] ** 2) - .04, np.maximum(np.abs(P[:, 0]) - .22, np.abs(P[:, 1] - .62) - .38), .03), .06); w = lambda P: mn(*[mn(torus(P, (0, .2, z), .15, .065, 1, 0, 1.5708)) for z in (-.55, .68)], box(rot3(P, (0, .8, -.42), -.05), (0, 0, 0), (.15, .05, .34), .045), tube(P, [(-.27, 1.12, .3), (0, 1.1, .4), (.27, 1.12, .3)], [.035, .03, .035], 3)); t = lambda P: mn(*[cyl(P, (0, .2, z), .07, .07, .02, 0) for z in (-.55, .68)], tube(P, [(0, .22, .68), (0, .7, .52), (0, 1.1, .4)], [.035, .035, .03], 3), torus(P, (.33, 1.28, .32), .06, .018, 1, 0, 1.3), cone(P, (.24, 1.12, .3), (.33, 1.24, .32), .012, .012)); l = lambda P: ell(P, (0, .98, .47), (.085, .085, .06))
    return [R(b, GLOW2, (-.3, .15, -.85), (.3, 1.05, .75), .024, 520), R(w, STEEL_D, (-.33, -.04, -.8), (.33, 1.2, .92), .022, 460), R(t, STEEL, (-.1, .1, -.65), (.42, 1.38, .78), .018, 260), R(l, GLOW, (-.12, .86, .36), (.12, 1.1, .56), .02, 60)]
@thing
def kiosk():
    b = lambda P: smax(box(P, (0, 1.15, 0), (1.3, 1.15, .85), .06), -mn(box(P, (0, 1.6, .7), (1.05, .5, .6), .03), *[box(P, (x, .55, .87), (.52, .34, .04), .02) for x in (-.6, .6)]), .02); w = lambda P: mn(box(P, (0, 1.08, .98), (1.25, .05, .24), .02), box(P, (0, 2.36, 0), (1.4, .07, .95), .03), *[box(P, (0, 1.4 + i * .32, .05), (1.02, .02, .18), .01) for i in range(2)], *[tube(P, [(x, 2.0, .85), (x, 1.98, 1.65)], [.025, .025]) for x in (-1.25, 1.25)])
    a = lambda P: smax(np.abs(P[:, 1] - 2.32 + .38 * (P[:, 2] - .8) + .05 * np.abs(np.sin(P[:, 0] * 5.6)) * np.clip((P[:, 2] - 1.5) * 6, 0, 1)) - .03, np.maximum(np.abs(P[:, 0]) - 1.4, np.abs(P[:, 2] - 1.25) - .5), .015); ap = lambda v, pal: np.where(np.floor((v[:, 0] + 1.4) / .28) % 2 == 0, PLATE, pal).astype(np.uint8); g = lambda P: mn(*[box(P, (-.9 + i * .26, 1.52 + j * .32, .08), (.08, .1 + .02 * (i % 3), .06), .02) for i in range(8) for j in range(2)]); gp = lambda v, pal: np.array([GLOW2, TRIM, MANE, GLOW, DRIP], np.uint8)[(np.floor((v[:, 0] + 1.03) / .26).astype(int) + (v[:, 1] > 1.7) * 2) % 5]; sg = lambda P: mn(box(P, (0, 2.68, .3), (.85, .24, .05), .05), *[ell(P, (x, 1.15, 1.08), (.1, .06, .1)) for x in (-.7, .75)])
    return [R(b, CLOTH, (-1.4, -.02, -.95), (1.4, 2.35, .95), .045, 460), R(w, WOOD, (-1.5, 1.0, -1.0), (1.5, 2.48, 1.75), .034, 360), R(a, GLOW2, (-1.45, 1.8, .7), (1.45, 2.55, 1.8), .03, 420, None, ap), R(g, TRIM, (-1.05, 1.36, -.02), (1.05, 2.0, .18), .02, 420, None, gp), R(sg, GLOW, (-.95, 1.05, .2), (.95, 2.98, 1.22), .026, 200)]
@thing
def hydrant():
    f = lambda P: mn(smin(cyl(P, (0, .4, 0), .15, .36, .03), ell(P, (0, .78, 0), (.16, .15, .16)), .03), cyl(P, (0, .06, 0), .21, .05, .02), cyl(P, (0, .68, 0), .19, .035, .02), cyl(P, (0, .5, 0), .09, .25, .02, 0), cyl(P, (0, .5, .1), .1, .16, .02, 2)); c = lambda P: mn(ell(P, (0, .95, 0), (.06, .06, .06)), *[cyl(P, (s * .25, .5, 0), .075, .03, .01, 0) for s in (-1, 1)], cyl(P, (0, .5, .27), .085, .03, .01, 2), tube(P, [(.25, .5, 0), (.28, .3, .06), (.1, .34, .2), (.0, .42, .26)], [.015] * 4))
    return [R(f, GLOW2, (-.28, -.02, -.24), (.28, .95, .3), .022, 460), R(c, STEEL, (-.32, .25, -.12), (.32, 1.03, .34), .016, 260)]
@thing
def car():  # a round little city car
    def body(P): x = np.abs(P[:, 0]); q = np.column_stack([x, P[:, 1], P[:, 2]]); lo = box(q, (0, .62, 0), (.82, .3, 1.75), .24); up = box(np.column_stack([x / (1 - .22 * np.clip(P[:, 1] - .9, 0, 1)), P[:, 1], P[:, 2] / (1 - .3 * np.clip(P[:, 1] - .9, 0, 1))]), (0, 1.12, -.15), (.72, .42, 1.08), .25); d = smin(lo, up, .14); return smax(d, -mn(*[cyl(P, (s * .8, .36, z), .43, .3, .03, 0) for s in (-1, 1) for z in (-1.1, 1.12)]), .04)
    glass = lambda P: (lambda q: smax(box(np.column_stack([np.abs(P[:, 0]) / (1 - .22 * np.clip(P[:, 1] - .9, 0, 1)), P[:, 1], P[:, 2] / (1 - .3 * np.clip(P[:, 1] - .9, 0, 1))]), (0, 1.12, -.15), (.735, .435, 1.1), .25), np.maximum(np.abs(P[:, 1] - 1.2) - .19, -mn(np.maximum(np.abs(P[:, 2] + .12) - .035, .3 - np.abs(P[:, 0])), np.hypot(np.abs(P[:, 0]) - .62, np.abs(P[:, 2] + .15) - .88) - .13)), .02))(0); w = lambda P: mn(*[torus(P, (s * .72, .34, z), .23, .12, 1, 0, 0) if False else ring(P, (s * .72, .34, z), .22, .12, .12, 0, .05) for s in (-1, 1) for z in (-1.1, 1.12)], box(P, (0, .42, 1.74), (.7, .1, .07), .04), box(P, (0, .42, -1.74), (.7, .1, .07), .04)); c = lambda P: mn(*[cyl(P, (s * .76, .34, z), .13, .1, .03, 0) for s in (-1, 1) for z in (-1.1, 1.12)], *[ell(P, (s * .92, 1.0, .72), (.1, .07, .05)) for s in (-1, 1)]); l = lambda P: mn(*[ell(P, (s * .55, .72, 1.68), (.15, .12, .1)) for s in (-1, 1)])
    return [R(body, GLOW2, (-.95, .28, -1.85), (.95, 1.65, 1.85), .055, 900), R(glass, BELLY, (-.85, .95, -1.35), (.85, 1.45, 1.1), .04, 420), R(w, STEEL_D, (-.9, -.04, -1.85), (.9, .75, 1.85), .042, 460), R(c, STEEL, (-1.05, .15, -1.3), (1.05, 1.1, 1.3), .03, 260), R(l, GLOW, (-.72, .58, 1.55), (.72, .86, 1.8), .032, 80)]

@thing
def minecart():  # a riveted tub full of glowing stones
    fl = lambda P: 1 + .2 * np.clip(P[:, 1] - .5, -.2, .8)
    q = lambda P: np.column_stack([P[:, 0] / fl(P), P[:, 1], P[:, 2] / fl(P)])
    tub = lambda P: smax(box(q(P), (0, .82, 0), (.6, .42, 1.0), .16), -box(q(P), (0, 1.12, 0), (.52, .42, .92), .12), .03)
    band = lambda P: mn(smax(np.abs(box(q(P), (0, 1.17, 0), (.6, .06, 1.0), .05)) - .05, -box(q(P), (0, 1.17, 0), (.53, .3, .93), .08), .02), *[smax(box(q(P), (0, .8, z), (.64, .4, .07), .03), -box(q(P), (0, 1.12, z), (.52, .42, .3), .1), .02) for z in (-.55, .55)], *[ell(q(P), (sx * .65, y, z), (.05, .05, .05)) for sx in (-1, 1) for z in (-.55, .55) for y in (.55, .8, 1.05)], box(P, (0, .36, 0), (.42, .05, 1.1), .03), tube(P, [(0, .4, 1.05), (0, .38, 1.35), (0, .5, 1.42)], [.05, .045, .04]))
    wh = lambda P: mn(*[(lambda r: smax(np.abs(r - .22) - .07, np.abs(np.abs(P[:, 0]) - .56) - .06, .02))(np.hypot(P[:, 1] - .28, P[:, 2] - z)) for z in (-.62, .62)], *[smax(np.hypot(P[:, 1] - .28, P[:, 2] - z) - .09, np.abs(P[:, 0]) - .64, .02) for z in (-.62, .62)])
    def cr(P):
        d = ell(P, (0, 1.0, 0), (.56, .2, .95))
        for i in range(15):
            x, z = -.4 + .8 * hsh(i, 4), -.8 + 1.6 * hsh(i, 5); h = .22 + .3 * hsh(i, 6); w = .09 + .05 * hsh(i, 7); t = rot3(P, (x, 1.12, z), (hsh(i, 8) - .5) * 1.1, i * 1.7, (hsh(i, 9) - .5) * 1.1)
            r = np.maximum(np.maximum(np.abs(t[:, 0]), np.abs(t[:, 0] * .5 + t[:, 2] * .866)), np.abs(t[:, 0] * .5 - t[:, 2] * .866)); c = np.maximum(r - w, (r + np.maximum(t[:, 1] - h * .55, 0) * .42) - w); c = np.maximum(np.maximum(c, -t[:, 1] - .2), t[:, 1] - h); d = np.minimum(d, c)
        return d
    return [R(tub, WOOD, (-.95, .3, -1.35), (.95, 1.35, 1.35), .034, 420), R(band, STEEL_D, (-.95, .2, -1.35), (.95, 1.35, 1.55), .026, 620), R(wh, STEEL, (-.72, -.04, -1.0), (.72, .62, 1.0), .024, 380), R(cr, GLOW2, (-.8, .85, -1.15), (.8, 1.75, 1.15), .03, 520)]

# ==================== the same things from far away: a quarter of the triangles ====================
def far(n): f = T[n]; T[n + '_lo'] = lambda: (lambda B, rs: (B, [dict(r, tris=max(36, int(r['tris'] * .24)), h=r['h']) for r in rs]))(*f())
for n in 'tree treet cypress treeb mush crystals lamp bench bin cab planter crates car cart minecart kiosk cafe scooter filing desk door shelf press cottage papers balus pillar gate scrap'.split(): far(n)

def run(names, data):
    for n in names: B, rs = T[n](); data[n] = pack(n, B, rs)
if __name__ == '__main__':
    t0 = time.time(); only = sys.argv[1].split(',') if len(sys.argv) > 1 and sys.argv[1] else list(T); part = os.environ.get('FOE_PART')
    if part: d = {}; run(only, d); pathlib.Path(part).write_text(json.dumps(d)); sys.exit()
    import subprocess, tempfile
    tmp = tempfile.mkdtemp(); k = min(4, len(only)); ps = [subprocess.Popen([sys.executable, __file__, ','.join(only[i::k])], env=dict(os.environ, FOE_PART=f'{tmp}/{i}.json')) for i in range(k)]; data = json.loads(CACHE.read_text()) if CACHE.exists() else {}
    bad = [p.wait() for p in ps]; [data.update(json.loads(pathlib.Path(f'{tmp}/{i}.json').read_text())) for i in range(k) if not bad[i]]
    data = {k: data[k] for k in T if k in data}; CACHE.write_text(json.dumps(data)); OUT.write_text('/* 0.55 - the furniture of the city, modelled by tools/things.py. Generated: edit the tool, not this. */\nObject.assign(window.LM52FOES,' + json.dumps({'t_' + k: v for k, v in data.items()}, separators=(',', ':')) + ');\n')
    print('total', OUT.stat().st_size // 1024, 'KB', round(time.time() - t0), 's', 'FAILED' if any(bad) else '')
