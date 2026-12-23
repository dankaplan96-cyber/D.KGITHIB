"""The shapes of the cast. Run:  python tools/cast.py            all parts
                                 python tools/cast.py hoodie,legs_boot   only these
"""
import json, os, pathlib, sys, time
import numpy as np
from cast_core import *
import cast_core as core

n1 = lambda P, a, b, c, ph=0: np.sin(P @ V(a, b, c) + ph)

# ==================== people ====================
def torso(P, f=0, puff=0):  # the body under the clothes; f = 1 for a slimmer waist
    ch = ell(P, (0, 1.355, -.005), (.158 - .016 * f + puff, .15, .1 + puff * .8)); be = ell(P, (0, 1.17, 0), (.128 - .02 * f + puff, .17, .09 + puff)); hp = ell(P, (0, 1.0, 0), (.146 + .004 * f + puff, .1, .1 + puff))
    yo = cone(mir(P), (.02, 1.475, -.008), (.15 - .014 * f, 1.428, -.008), .05 + puff, .043 + puff)
    d = union([ch, be, hp, yo], .06)
    if f: d = smin(d, ell(mir(P), (.055, 1.345, .07), (.055 + puff * .5, .055, .05 + puff * .5)), .04)
    return d
def sleeve(P, end, r=1.0, puff=0, f=0):
    M = mir(P); th = 1 - .12 * f; p0 = (.168, 1.425, -.004); d = cone(M, p0, arm_pt(HUM, .12, -.012), (.046 + puff) * th * r, (.051 + puff) * th * r)
    if end > .29: d = smin(d, cone(M, arm_pt(HUM, .1), arm_pt(HUM, .29), (.052 + puff) * th * r, (.045 + puff) * th * r), .03); d = smin(d, cone(M, arm_pt(HUM, .29), arm_pt(HUM, end), (.046 + puff) * th * r, (.041 + puff) * th * r), .02)
    else: d = smin(d, cone(M, arm_pt(HUM, .1), arm_pt(HUM, end), (.053 + puff) * th * r, (.056 + puff) * th * r), .03)
    s, c = math.sin(SPLAY), math.cos(SPLAY); along = (M[:, 0] - .205) * s + (1.45 - M[:, 1]) * c
    cut = along - end; return smax(d, cut, .01), along
def folds(P, along, amt=.004):  # cloth gathers at the elbow, the waist and the armpit
    e = np.exp(-((along - .27) / .07) ** 2); w = np.exp(-((P[:, 1] - 1.08) / .09) ** 2)
    return amt * (e * np.sin(along * 150 + P[:, 2] * 30) + w * np.sin(P[:, 1] * 120 + P[:, 0] * 22 + np.cos(P[:, 2] * 30) * 1.5) + .5 * n1(P, 31, 22, 27))
def forearm(P, start, f=0, glove=False):
    M = mir(P); th = 1 - .12 * f; r = [.047, .042, .046, .033]
    d = smin(cone(M, arm_pt(HUM, .06), arm_pt(HUM, .29), .047 * th, .04 * th), smin(cone(M, arm_pt(HUM, .29), arm_pt(HUM, .37), .04 * th, .042 * th), cone(M, arm_pt(HUM, .37), arm_pt(HUM, .545), .042 * th, .029 * th), .02), .02)
    s, c = math.sin(SPLAY), math.cos(SPLAY); along = (M[:, 0] - .205) * s + (1.45 - M[:, 1]) * c; return smax(d, start - along, .006)
def hand(P, f=0, extra=0):
    M = mir(P); th = 1 - .1 * f; H = lambda d, dx, dz: arm_pt(HUM, d, dx, dz); e = extra
    d = smin(cone(M, H(.54, 0, 0), H(.575, 0, .002), .029 * th + e, .03 * th + e), cone(M, H(.585, -.002, -.016), H(.61, -.002, .02), .026 * th + e, .026 * th + e), .02)
    for i, (dz, L) in enumerate(((-.03, .058), (-.0105, .07), (.0095, .074), (.029, .066))):
        k1, k2 = H(.625, .004, dz), H(.625 + L * .5, -.004, dz * 1.02); k3 = H(.625 + L * .93, -.024, dz)
        d = smin(d, np.minimum(cone(M, k1, k2, .0125 * th + e, .0115 * th + e), cone(M, k2, k3, .0115 * th + e, .0095 * th + e)), .008)
    return smin(d, np.minimum(cone(M, H(.57, -.01, .026), H(.602, -.022, .05), .015 * th + e, .0125 * th + e), cone(M, H(.602, -.022, .05), H(.633, -.026, .056), .0125 * th + e, .01 * th + e)), .012)
ARMBOX = dict(lo=(-.56, .72, -.12), hi=(.56, 1.56, .12))
UP = dict(lo=(-.5, .9, -.24), hi=(.5, 1.62, .22))
def opening(P, w0, w1): return w0 + (w1 - w0) * step(1.0, 1.46, P[:, 1]) - np.abs(P[:, 0])  # > 0 inside the open front

def top(name, f):
    R = []; tee = lambda P: torso(P, f)
    longs = {'hoodie': .36, 'flannel': .37, 'jacket': .52, 'cardigan': .52, 'uniform': .53, 'vest': .13, 'tee': .13, 'apron': .13}[name]
    puff = {'hoodie': .017, 'jacket': .015, 'flannel': .013, 'cardigan': .014, 'uniform': .008}.get(name, .006)
    openf = name in ('hoodie', 'jacket', 'flannel', 'cardigan')
    def coat(P):
        s, al = sleeve(P, longs, 1, puff if name not in ('tee', 'vest', 'apron') else .008, f); d = smin(torso(P, f, puff), s, .035)
        hem = .955 if name in ('jacket', 'cardigan', 'flannel') else .985; d = smax(d, hem - P[:, 1], .008); d = smax(d, P[:, 1] - 1.505, .01)
        neck = cone(P, (0, 1.44, .02), (0, 1.6, .03), .062, .075); d = smax(d, -neck, .01); d = d - folds(P, al)
        if name == 'hoodie':
            d = smin(d, smax(torus(P, (0, 1.0, 0), .152, .02, 1, .72), -9 + 0 * P[:, 0], .01), .012)
            for q in (longs - .015,): M = mir(P); d = smin(d, cone(M, arm_pt(HUM, q - .012), arm_pt(HUM, q + .008), .057, .056), .008)
        if openf:
            w = {'hoodie': (.05, .075), 'jacket': (.045, .08), 'flannel': (.06, .08), 'cardigan': (.035, .075)}[name]
            d = np.where(P[:, 2] > 0, smax(d, opening(P, *w), .008), d)
        return d
    def coat_paint(v, pal):
        x, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]; s, c = math.sin(SPLAY), math.cos(SPLAY); al = (x - .205) * s + (1.45 - y) * c
        if name == 'flannel': pal[(np.sin(v[:, 0] * 95) > .55) | (np.sin(y * 95 + v[:, 0] * 8) > .6)] = SHIRT_D
        if name == 'hoodie': pal[(y < 1.012) | ((al > longs - .035) & (x > .2))] = SHIRT_D
        if name == 'uniform': pal[(al > .5) & (x > .2)] = SHIRT_D; pal[(x < .012) & (z > 0) & (y < 1.44)] = SHIRT_D
        if name == 'cardigan': pal[(al > .49) & (x > .2)] = SHIRT_D
        return pal
    main = TEE if name in ('tee', 'apron') else SHIRT
    if name == 'vest':  # a tee with a stitched waistcoat over it
        def tee_s(P): s, al = sleeve(P, .13, 1, .008, f); return smax(smax(smin(torso(P, f, .004), s, .035), .985 - P[:, 1], .008), P[:, 1] - 1.505, .01) - folds(P, al)
        def ves(P):
            d = torso(P, f, .017); d = smax(d, .97 - P[:, 1], .008); d = smax(d, P[:, 1] - 1.485, .01); M = mir(P); d = smax(d, -cone(M, (.2, 1.42, 0), (.3, 1.4, 0), .075, .1), .012); d = smax(d, -cone(P, (0, 1.4, .06), (0, 1.62, .06), .06, .1), .01); return np.where(P[:, 2] > 0, smax(d, opening(P, .012, .05), .006), d) - .003 * n1(P, 28, 20, 31)
        R += [Region(tee_s, TEE, **UP, h=.009, tris=900, hide=lambda P: ves(P) + .004), Region(ves, SHIRT, **UP, h=.0075, tris=1100, paint=lambda v, p: np.where((np.abs(np.abs(v[:, 0]) - .075) < .03) & (np.abs(v[:, 1] - 1.1) < .035) & (v[:, 2] > 0), SHIRT_D, p))]
    else:
        R.append(Region(coat, main, **UP, h=.0075, tris=1900, paint=coat_paint))
        if openf: R.append(Region(lambda P: smax(smax(torso(P, f, .001), .985 - P[:, 1], .006), P[:, 1] - 1.51, .008), TEE, (-.13, .97, 0), (.13, 1.53, .16), .009, 240, hide=lambda P: coat(P) + .012,
            paint=lambda v, p: p))
    if name == 'hoodie':
        def hood(P): return smax(smin(torus(P, (0, 1.5, -.035), .088, .03, 1.05, .95, -.42), ell(P, (0, 1.42, -.125), (.1, .085, .045)), .03), -cone(P, (0, 1.5, .0), (0, 1.62, .02), .062, .08), .01) - .003 * n1(P, 40, 26, 33)
        def cords(P): return cone(mir(P), (.05, 1.47, .092), (.043, 1.33, .125), .0055, .0055)
        def zips(P): return cone(mir(P), (.056, 1.01, .112), (.078, 1.4, .1), .006, .006)
        R += [Region(hood, SHIRT_D, (-.16, 1.3, -.2), (.16, 1.58, .1), .008, 420), Region(cords, WHITE, (-.07, 1.3, .07), (.07, 1.49, .14), .004, 90)]
    if name in ('jacket', 'uniform', 'flannel', 'cardigan'):
        w = .07 if name != 'uniform' else .062
        def coll(P): d = torus(P, (0, 1.492, -.004), w, .014, 1.05, .95, .22); d = smin(d, smax(torus(P, (0, 1.482, .002), w + .012, .012, 1.08, 1.02, .36), 0 * P[:, 0] - 9, .01), .012); return smax(d, P[:, 2] - .035 - (.0 if name != 'uniform' else .06), .006)
        R.append(Region(coll, SHIRT_D, (-.12, 1.42, -.11), (.12, 1.54, .11), .006, 340))
    if name in ('jacket', 'flannel'):
        R.append(Region(lambda P: box(mir(P), (.1, 1.33, .094), (.034, .034, .02), .006, ry=.35), SHIRT_D, (-.15, 1.28, .05), (.15, 1.38, .13), .006, 120))
    if name == 'uniform':
        def btn(P): return union([ell(P, (0, 1.05 + i * .095, .108 + (.004 if i == 3 else 0)), (.011, .011, .009)) for i in range(4)] + [box(P, (.085, 1.36, .1), (.022, .012, .008), .003, ry=.3)], .001)
        def tie(P): return smin(cone(P, (0, 1.47, .078), (0, 1.445, .098), .016, .014), cone(P, (0, 1.43, .1), (0, 1.2, .118), .011, .021), .006)
        R += [Region(btn, METAL, (-.03, 1.02, .08), (.12, 1.4, .14), .0045, 150)]
    if name == 'apron':
        def apr(P): d = torso(P, f, .013); d = smax(d, .84 - P[:, 1], .006); sk = np.hypot(P[:, 0] / 1.45, P[:, 2] - .0) - .118; d = smax(smin(d, smax(sk, P[:, 1] - 1.05, .02), .03), .7 - P[:, 1], .006); wid = .132 - .05 * step(1.17, 1.28, P[:, 1]); d = smax(d, np.abs(P[:, 0]) - wid, .008); return smax(smax(d, -P[:, 2] + .02, .01), P[:, 1] - 1.4, .008)
        def strp(P): return np.minimum(cone(mir(P), (.065, 1.39, .1), (.06, 1.5, .02), .009, .009), torus(P, (0, 1.12, 0), .134 - .02 * f, .008, 1, .74))
        R += [Region(apr, WHITE, (-.18, .68, 0), (.18, 1.42, .18), .0075, 520), Region(strp, SHIRT_D, (-.17, 1.08, -.13), (.17, 1.52, .13), .0055, 260)]
    # arms and hands
    st = longs - .03
    if longs < .5: R.append(Region(lambda P: smin(forearm(P, st, f), hand(P, f), .012), SKIN, **ARMBOX, h=.0055, tris=1050))
    else: R.append(Region(lambda P: smax(smin(forearm(P, .48, f), hand(P, f), .012), 9 * 0 * P[:, 0] - 9, .01), SKIN, **ARMBOX, h=.0055, tris=760))
    return R

def legs(kind, f=0):
    def pants(P):
        M = mir(P); w = 1 - .05 * f; bulge = .012 if kind == 'boot' else 0
        th = cone(M, (.088, .96, .0), (.095, .55, .012), .088 * w, .063 * w); sh = cone(M, (.095, .55, .01), (.095, .17, -.006), .062 * w, .054 + bulge)
        hips = ell(P, (0, 1.0, -.004), (.152, .105, .108)); seat = ell(M, (.062, .95, -.045), (.075, .08, .07))
        d = smin(smin(smin(th, sh, .02), hips, .05), seat, .04); top_ = P[:, 1] - 1.055; d = smax(d, top_, .008); d = smax(d, (.105 if kind != 'boot' else .235) - P[:, 1], .008)
        kn = np.exp(-((P[:, 1] - .54) / .07) ** 2); an = np.exp(-((P[:, 1] - (.15 if kind != 'boot' else .28)) / .06) ** 2); cr = np.exp(-((P[:, 1] - .92) / .05) ** 2)
        return d - .0045 * (kn * np.sin(P[:, 1] * 130 + P[:, 2] * 25) + 1.2 * an * np.sin(P[:, 1] * 150 + P[:, 0] * 12) + cr * np.sin(P[:, 1] * 95 + M[:, 0] * 70) + .4 * n1(P, 24, 15, 29))
    ppaint = lambda v, p: np.where((np.abs(np.abs(v[:, 0]) - .165) < .02) & (np.abs(v[:, 2]) < .006), PANTS_D, np.where((v[:, 1] < .125) & (kind != 'boot'), PANTS_D, p))
    R = [Region(pants, PANTS, (-.2, .09, -.15), (.2, 1.08, .15), .009, 1300, paint=ppaint)]
    def belt(P): return smax(torus(P, (0, 1.045, -.002), .142, .021, 1.02, .73), np.abs(P[:, 1] - 1.045) - .017, .005)
    R += [Region(belt, LEATHER, (-.18, 1.01, -.14), (.18, 1.08, .14), .0065, 260), Region(lambda P: smax(box(P, (0, 1.045, .118), (.026, .02, .009), .004), -box(P, (0, 1.045, .125), (.015, .01, .02), .002), .002), METAL, (-.04, 1.01, .1), (.04, 1.08, .14), .004, 90)]
    if kind == 'sneaker':
        def up(P): M = mir(P) - V(.095, 0, 0); d = smin(smin(ell(M, (0, .045, .1), (.047, .045, .085)), ell(M, (0, .06, -.005), (.044, .058, .07)), .03), cone(M, (0, .06, -.012), (0, .125, -.014), .044, .043), .02); d = smin(d, ell(M, (0, .108, .035), (.026, .035, .045)), .015); return smax(d, .02 - P[:, 1], .004)
        def sole(P): M = mir(P) - V(.095, 0, 0); d = np.minimum(cone(M, (0, .02, -.045), (0, .02, .02), .047, .048), cone(M, (0, .02, .02), (0, .018, .125), .048, .05)); return smax(smax(d, P[:, 1] - .034, .005), -P[:, 1] + .001, .003)
        def laces(P): M = mir(P) - V(.095, 0, 0); return union([cone(M, (-.022, .083 + i * .0125, .1 - i * .02), (.022, .083 + i * .0125, .1 - i * .02), .0055, .0055) for i in range(4)], .001)
        R += [Region(up, SHOE, (-.16, .01, -.1), (.16, .19, .2), .006, 620, paint=lambda v, p: np.where((v[:, 1] < .075) & (v[:, 2] > .11), SOLE, np.where((np.abs(np.abs(v[:, 0]) - .095) > .036) & (v[:, 2] < .06) & (v[:, 2] > -.02) & (v[:, 1] < .085), ACCENT, p))),
              Region(sole, SOLE, (-.16, -.005, -.11), (.16, .045, .19), .006, 300), Region(laces, SOLE, (-.13, .07, .02), (.13, .14, .13), .004, 220)]
    elif kind == 'boot':
        def up(P): M = mir(P) - V(.095, 0, 0); d = smin(smin(ell(M, (0, .05, .095), (.05, .052, .085)), cone(M, (0, .06, -.01), (0, .245, -.006), .05, .057), .035), ell(M, (0, .09, .03), (.043, .055, .06)), .03); return smax(smax(d, .022 - P[:, 1], .004), P[:, 1] - .262, .012) - .003 * np.exp(-((P[:, 1] - .15) / .05) ** 2) * np.sin(P[:, 1] * 140)
        def sole(P): M = mir(P) - V(.095, 0, 0); d = np.minimum(cone(M, (0, .02, -.04), (0, .02, .02), .05, .05), cone(M, (0, .02, .02), (0, .018, .12), .05, .053)); return smax(smax(d, P[:, 1] - .032, .005), -P[:, 1] + .001, .003)
        R += [Region(up, LEATHER, (-.17, .01, -.1), (.17, .28, .2), .0065, 700), Region(sole, DARK, (-.17, -.005, -.11), (.17, .045, .2), .006, 280), Region(lambda P: torus(mir(P) - V(.095, 0, 0), (0, .225, -.006), .056, .008), METAL, (-.18, .2, -.09), (.18, .25, .08), .006, 200)]
    else:
        def up(P): M = mir(P) - V(.095, 0, 0); return smax(smin(smin(ell(M, (0, .04, .1), (.044, .036, .09)), ell(M, (0, .05, -.01), (.043, .05, .065)), .03), cone(M, (0, .06, -.012), (0, .11, -.014), .04, .04), .02), .014 - P[:, 1], .004)
        def sole(P): M = mir(P) - V(.095, 0, 0); return smax(smax(np.minimum(cone(M, (0, .02, -.045), (0, .02, .02), .043, .043), cone(M, (0, .02, .02), (0, .016, .125), .043, .046)), P[:, 1] - .022, .004), -P[:, 1] + .001, .003)
        R += [Region(up, DARK, (-.16, .005, -.1), (.16, .16, .21), .006, 520), Region(sole, LEATHER, (-.16, -.005, -.11), (.16, .035, .19), .006, 240)]
    return R

# ---------- head ----------
HC = (0, 1.735, -.002)
def skull(P, f=0):  # anime: a tall round cranium, full cheeks and a small pointed chin
    s = ell(P, (0, 1.757, -.012), (.133, .131, .142)); ck = ell(mir(P), (.05, 1.688, .06), (.052, .046, .054)); jaw = ell(P, (0, 1.668, .03), (.083 - .006 * f, .078, .086)); chin = ell(P, (0, 1.604 + .004 * f, .072), (.021 - .004 * f, .019, .023))
    return union([s, ck, jaw, chin], .055)
def head(P, f=0):
    M = mir(P); d = skull(P, f); d = smin(d, ell(P, (0, 1.668, .134), (.0075, .012, .0135)), .012)
    ear = smax(ell(M, (.132, 1.70, -.008), (.013, .034, .024)), -ell(M, (.143, 1.702, .0), (.007, .021, .013)), .006); d = smin(d, ear, .008)
    return smin(d, cone(P, (0, 1.44, -.012), (0, 1.62, -.006), .05 - .007 * f, .042 - .005 * f), .022)

class Blade:
    """one clump of anime hair: a flat, swelling, sharp-tipped blade"""
    def __init__(s, a, d, L, w, bend=(0, -.6, 0), th=.5, n=5):
        p = V(*a); v = V(*d); v = v / np.linalg.norm(v); s.p = [p.copy()]; s.th = th
        for i in range(n): v = v + V(*bend) / n; v /= np.linalg.norm(v); p = p + v * L / n; s.p.append(p.copy())
        t = np.linspace(0, 1, n + 1); s.r = w * (np.sin(np.pi * np.clip(.24 + .76 * t, 0, 1)) ** .8 * (1 - .15 * t)) + .0012; s.r[0] = w * .8
        o = V(*a) - V(0, 1.75, -.012); s.o = o / np.linalg.norm(o)
    def d(s, P):
        best = None; tip = None; n = len(s.p) - 1
        for i in range(n):
            A, B = s.p[i], s.p[i + 1]; ab = B - A; l2 = float(ab @ ab); t = np.clip(((P - A) @ ab) / l2, 0, 1); q = P - A - t[:, None] * ab; ax = ab / l2 ** .5
            nn = s.o - ax * float(s.o @ ax); nn /= max(np.linalg.norm(nn), 1e-6); a = q @ nn; r = s.r[i] + (s.r[i + 1] - s.r[i]) * t
            e = np.sqrt(np.maximum((q * q).sum(1) - a * a, 0) + (a / s.th) ** 2) - r; e = np.where(e > 0, e * .75, e * s.th)
            u = (i + t) / n
            if best is None: best, tip = e, u
            else: m = e < best; best = np.where(m, e, best); tip = np.where(m, u, tip)
        return best, tip
def cap_hair(P, t=.018, line=1.80, side=1.69, back=1.62):
    """hair-covered scalp: thick over the skull, open over the face, with a soft hairline"""
    d = skull(P) - t; M = mir(P); z, y, x = P[:, 2], P[:, 1], M[:, 0]; hl = line - .05 * step(.03, .115, x)
    face = np.minimum(np.minimum(hl - y, z - (.0 - .035 * step(side, side + .08, y))), 1); d = smax(d, face, .012); low = back + (side - back) * step(-.06, .02, z); return smax(d, low - y, .012)
def bangs(xs, L=.125, w=.03, sweep=0.0):  # pointed fringe between and beside the eyes
    out = []
    for i, x in enumerate(xs): out.append(((x, 1.853 - abs(x) * .42, .098 - abs(x) * .55), (x * 3.2 + sweep, .22, 1), L * (1.12 if i % 2 else .92), w, (x * 2 + sweep * .9, -2.75, -.35)))
    return out
def sides(L=.17, w=.026, y=1.80, out=.1):  # the long locks in front of the ears
    return [((sg * .122, y, .042), (sg * (.5 + out), -.4, .35), L, w, (-sg * (.55 + out), -1.3, .05)) for sg in (-1, 1)] + [((sg * .13, y - .01, .005), (sg * (.55 + out), -.5, 0), L * .8, w, (-sg * .4, -1.2, -.1)) for sg in (-1, 1)]
def crown(n, y0, y1, L, w, lift, back, bend, seed=7, front=.05, jit=.25):  # clumps over the skull, on a spiral
    S = np.random.RandomState(seed); C = V(0, 1.757, -.012); out = []
    for i in range(n):
        th = i * 2.39996; h = y0 + (y1 - y0) * i / max(n - 1, 1); ph = math.asin(h); a = C + V(.125 * math.sin(th) * math.cos(ph), .125 * math.sin(ph), .134 * math.cos(th) * math.cos(ph))
        if a[2] > front and a[1] < 1.835: continue
        o = (a - C) / np.linalg.norm(a - C); out.append((tuple(a - o * .01), tuple(o + V(0, lift, back) + S.randn(3) * jit), L * (.85 + .4 * S.rand()), w * (.9 + .25 * S.rand()), tuple(V(*bend) + S.randn(3) * jit)))
    return out
def hair(style):
    L = []; base = {}; low, top, zb = 1.5, 2.06, -.34
    if style == 'spiky':  # the hero: big swept-up spikes
        L = crown(24, -.05, .97, .185, .05, .42, -.42, (0, .25, -.35), jit=.16) + bangs((-.092, -.052, -.012, .034, .078), .13, .031, .25) + sides(.15, .024)
        L += [((-.03, 1.87, .05), (-.35, 1, .35), .17, .04, (-.5, -.5, .8)), ((.03, 1.875, .04), (.4, 1, .25), .185, .042, (.5, -.4, .5)), ((0, 1.6, -.13), (0, -.5, -1), .13, .045, (0, -.6, .2)), ((-.07, 1.61, -.1), (-.5, -.6, -.8), .12, .04, (0, -.6, .2)), ((.07, 1.61, -.1), (.5, -.6, -.8), .12, .04, (0, -.6, .2))]; top = 2.16; zb = -.4
    elif style == 'messy': L = crown(26, -.1, .96, .13, .046, .12, -.1, (0, -1.3, 0), jit=.4) + bangs((-.095, -.058, -.02, .02, .06, .097), .13, .029, -.2) + sides(.13, .024)
    elif style == 'short': L = crown(20, .0, .95, .105, .044, .25, -.35, (0, -.5, -.3), jit=.18) + bangs((-.085, -.045, .0, .045, .085), .1, .028, .45) + sides(.1, .02)
    elif style == 'side': L = crown(18, .0, .95, .13, .048, .05, -.4, (.2, -1.3, 0), jit=.15) + [((-.05 + i * .012, 1.872 - i * .004, .085 - i * .004), (.6 + i * .28, .3, 1 - i * .1), .165 + i * .006, .033, (.9, -2.6, -.4)) for i in range(5)] + bangs((-.09, -.066), .1, .026, -.5) + sides(.15, .024)
    elif style == 'slick': L = [((x, 1.848 - abs(x) * .35, .085 - abs(x) * .5), (x * 3, .85, -.35), .26, .034, (x * 1.5, -1.0, -1.1)) for x in (-.1, -.066, -.033, 0, .033, .066, .1)] + crown(12, -.1, .5, .13, .042, -.2, -.5, (0, -1, -.2), jit=.1) + sides(.09, .02); base = dict(t=.014)
    else:
        def curtain(n, y, ln, w, spread, tuck, a0=1.05):  # clumps falling all round, from the crown down
            o = []
            for i in range(n):
                th = a0 + (2 * math.pi - 2 * a0) * i / (n - 1); r = V(math.sin(th), 0, math.cos(th)); a = V(.118 * r[0], y, -.014 + .124 * r[2]); o.append((tuple(a), tuple(r * (.55 + spread) + V(0, -.55, 0)), ln * (1.06 if i % 2 else .95), w, tuple(-r * tuck + V(0, -1.6, 0))))
            return o
        L = crown(12, .55, .98, .16, .055, -.1, -.15, (0, -1.9, 0), jit=.08, front=.09)
        if style == 'long': L += curtain(13, 1.80, .52, .054, .12, .6) + curtain(10, 1.83, .38, .05, .3, .5, 1.3) + bangs((-.09, -.052, -.015, .024, .062, .095), .135, .031, .12) + sides(.34, .03); low = 1.2
        if style == 'bob': L += curtain(13, 1.80, .23, .056, .45, 1.9) + curtain(10, 1.83, .2, .05, .5, 1.4, 1.3) + bangs((-.098, -.062, -.024, .014, .052, .09), .135, .032, -.05) + sides(.21, .032, out=.3)
        if style == 'pony':
            L += curtain(11, 1.77, .1, .046, -.35, 1.6, 1.5) + bangs((-.09, -.055, -.02, .03, .07, .1), .14, .031, .35) + sides(.24, .025, out=-.25)
            for i in range(9): t = i / 9 * 6.283; L.append(((.02 * math.cos(t), 1.845 + .02 * math.sin(t), -.15), (.3 * math.cos(t), .42 + .3 * math.sin(t), -1), .52 + .05 * (i % 3), .055, (-.1 * math.cos(t), -2.8, .35)))
            low = 1.3; zb = -.46
        if style == 'bun':
            L += curtain(11, 1.77, .12, .046, -.1, 1.4, 1.4) + bangs((-.09, -.055, -.02, .03, .07, .1), .135, .031, -.3) + sides(.24, .024, out=-.25)
            for i in range(9): t = i / 9 * 6.283; L.append(((.035 * math.cos(t), 1.9 + .035 * math.sin(t), -.11), (-math.sin(t), math.cos(t), -.4), .15, .036, (-1.2 * math.cos(t), -1.2 * math.sin(t), -.1)))
            top = 2.08
    B = [Blade(*l) for l in L]
    def f(P):
        d = cap_hair(P, **base)
        if style == 'bun': d = smin(d, ell(P, (0, 1.905, -.125), (.056, .054, .054)), .01)
        for b in B: d = smin(d, b.d(P)[0], .0035)
        return d
    def paint(v, p):  # the tips take the second colour
        best = np.full(len(v), 9.); tip = np.zeros(len(v))
        for b in B: d, t = b.d(v); m = d < best; best = np.where(m, d, best); tip = np.where(m, t, tip)
        return np.where((tip > (.72 if style in ('pony', 'long') else .6)) & (skull(v) > .024), HAIR_T, p)
    R = [Region(f, HAIR, (-.33, low, zb), (.33, top, .27), .0066, {'spiky': 2900, 'long': 3000, 'pony': 2900, 'bob': 2600, 'bun': 2400}.get(style, 2300), paint=paint)]; R[0].smooth = 1
    if style == 'pony': R.append(Region(lambda P: torus(P, (0, 1.85, -.165), .036, .013, 1, 1, 1.1), TRIM, (-.07, 1.77, -.23), (.07, 1.93, -.1), .005, 200))
    return R

# ==================== adventuring gear ====================
def band(f, mask, pal, lo, hi, h, tris, up=.003): return Region(lambda P: smax(f(P) - up, mask(P), .002), pal, lo, hi, h, tris)  # an edging of its own, so its border is crisp
def shoulders(P, puff): return smin(torso(P, 0, puff), cone(mir(P), (.1, 1.46, -.01), (.205, 1.43, -.01), .055 + puff, .058 + puff), .04)
def cape(bot=.56, wide=1.0, half=False):
    u_ = lambda P: np.clip((1.44 - P[:, 1]) / .9, 0, 1.2)
    def S(P):
        u = u_(P); a = np.arctan2(P[:, 0], -P[:, 2]); rx = (.2 + .13 * u) * wide; rz = .155 + .16 * u; fold = .02 * u * np.sin(a * 8) + .01 * u * np.sin(a * 13 + 1)
        c = (np.hypot(P[:, 0] / rx, (P[:, 2] - .0) / rz) - 1) * rz * .9 + fold; c = smax(c, P[:, 1] - 1.45, .05); return smin(c, shoulders(P, .028), .05)
    def f(P):
        a = np.arctan2(P[:, 0], -P[:, 2]); d = np.abs(S(P)) - .0065; u = u_(P); d = smax(d, P[:, 2] - (.075 - .15 * step(0, .25, u)), .008); d = smax(d, bot + .035 * np.abs(np.sin(a * 2.5)) - P[:, 1], .006)
        d = smax(d, P[:, 1] - 1.495, .006); d = smax(d, -cone(P, (0, 1.4, .05), (0, 1.62, .03), .05, .085), .006)
        if half: d = smax(d, -P[:, 0] - .02, .006)
        return d
    def paint(v, p):
        return np.where(S(v) < -.001, CAPE_D, p)
    R = [Region(f, CAPE, (-.42, bot - .02, -.4), (.42, 1.54, .16), .0095, 1500, paint=paint), band(f, lambda P: P[:, 1] - (bot + .035 * np.abs(np.sin(np.arctan2(P[:, 0], -P[:, 2]) * 2.5))) - .042, TRIM, (-.42, bot - .02, -.4), (.42, bot + .1, .16), .0085, 420)]
    R += [Region(lambda P: np.minimum(ell(mir(P), (.098, 1.452, .083), (.026, .026, .014)), cone(P, (-.09, 1.448, .088), (.09, 1.448, .088), .0065, .0065)), TRIM, (-.14, 1.41, .05), (.14, 1.49, .12), .005, 240), Region(lambda P: ell(mir(P), (.098, 1.452, .094), (.014, .014, .011)), GLOW, (-.12, 1.43, .07), (.12, 1.475, .12), .004, 90)]
    return R
def scarf():
    def wrap(P): d = smin(torus(P, (0, 1.505, -.004), .083, .034, 1.08, 1.0, .12), torus(P, (0, 1.472, .008), .1, .032, 1.1, .95, -.16), .008); return d - .0035 * np.sin(P[:, 1] * 150 + np.arctan2(P[:, 0], P[:, 2]) * 3)
    T = [Blade((sg * .035, 1.48, -.1), (sg * .35, .1, -1), L, .062, (sg * .12, -2.2, .1), .16, 8) for sg, L in ((-1, .82), (1, .68))]
    def tails(P): return np.minimum(T[0].d(P)[0], T[1].d(P)[0])
    def paint(v, p): t = np.where(T[0].d(v)[0] < T[1].d(v)[0], T[0].d(v)[1], T[1].d(v)[1]); return np.where(t > .8, TRIM, p)
    return [Region(wrap, CAPE, (-.16, 1.41, -.16), (.16, 1.56, .16), .007, 700), Region(tails, CAPE, (-.3, .6, -.5), (.3, 1.54, -.05), .0085, 700, paint=paint)]
def tails(front=.075, bot=.5, trim=True):  # long coat tails from the belt, open in front
    def S(P): u = np.clip((1.05 - P[:, 1]) / .55, 0, 1.1); a = np.arctan2(P[:, 0], P[:, 2]); return (np.hypot(P[:, 0] / (.158 + .115 * u), P[:, 2] / (.118 + .12 * u)) - 1) * (.118 + .12 * u) + .012 * u * np.sin(a * 9)
    edge = lambda P: bot + .07 * step(.0, .16, P[:, 2]) + .03 * np.abs(np.sin(np.arctan2(P[:, 0], P[:, 2]) * 2))
    gap = lambda P: front + .16 * np.clip((1.05 - P[:, 1]) / .55, 0, 1.1)
    def f(P): d = np.abs(S(P)) - .0065; d = smax(d, P[:, 1] - 1.06, .006); d = smax(d, edge(P) - P[:, 1], .006); d = np.where(P[:, 2] > 0, smax(d, gap(P) - np.abs(P[:, 0]), .006), d); s = .008 + .06 * np.clip((.95 - P[:, 1]) / .5, 0, 1); return np.where((P[:, 2] < 0) & (P[:, 1] < .95), smax(d, s - np.abs(P[:, 0]), .006), d)
    def paint(v, p): return np.where(S(v) < -.001, CAPE_D, p)
    return [Region(f, SHIRT, (-.32, bot - .03, -.3), (.32, 1.08, .3), .009, 1200, paint=paint), band(f, lambda P: np.minimum(P[:, 1] - edge(P) - .03, np.where(P[:, 2] > 0, np.abs(P[:, 0]) - gap(P) - .02, 9.)), TRIM, (-.32, bot - .03, -.3), (.32, 1.08, .3), .0085, 700)]
def skirt():  # pleats
    def S(P): u = np.clip((1.05 - P[:, 1]) / .28, 0, 1.1); a = np.arctan2(P[:, 0], P[:, 2]); return (np.hypot(P[:, 0] / (.155 + .1 * u), P[:, 2] / (.115 + .1 * u)) - 1) * (.115 + .1 * u) + .013 * u * np.abs(np.sin(a * 8))
    def f(P): return smax(smax(np.abs(S(P)) - .006, P[:, 1] - 1.055, .006), .775 - P[:, 1], .006)
    return [Region(f, CAPE, (-.3, .75, -.26), (.3, 1.08, .26), .0085, 1100, paint=lambda v, p: np.where(S(v) < -.001, CAPE_D, p)), band(f, lambda P: P[:, 1] - .805, TRIM, (-.3, .75, -.26), (.3, .83, .26), .008, 420)]
def pauldron():
    c = (.212, 1.452, -.002)
    def pl(P): d = None; return np.minimum.reduce([smax(np.abs(ell(P, (c[0] + .008 * i, c[1] - .038 * i, c[2]), (.092 - .004 * i, .085, .098 - .004 * i))) - .006, c[1] - .012 - .038 * i - P[:, 1] - (P[:, 0] - .2) * -.35, .006) for i in range(3)])
    def rim(P): return np.minimum(torus(P, (c[0], c[1] - .008, c[2]), .092, .0085, 1, 1.05), 9)
    return [Region(pl, METAL, (.09, 1.3, -.13), (.34, 1.56, .13), .0065, 800, paint=lambda v, p: np.where((np.abs(ell(v, (.27, 1.5, .03), (.03, .03, .05))) < .004), TRIM, p)), Region(lambda P: ell(P, (.262, 1.505, .045), (.024, .024, .024)), GLOW, (.23, 1.47, .01), (.3, 1.54, .08), .005, 120), Region(lambda P: torus(P[:, [1, 0, 2]] - V(1.505, .262, .045), (0, 0, 0), .024, .006), TRIM, (.23, 1.46, .0), (.3, 1.55, .09), .005, 160)]
def bracer():
    def f(P): M = mir(P); return smax(smin(cone(M, arm_pt(HUM, .37), arm_pt(HUM, .53), .054, .041), smin(cone(M, arm_pt(HUM, .375), arm_pt(HUM, .385), .061, .061), cone(M, arm_pt(HUM, .515), arm_pt(HUM, .522), .048, .048), .004), .005), 0 * P[:, 0] - 9, .01)
    return [Region(f, LEATHER, (-.47, .86, -.09), (.47, 1.14, .09), .0065, 420), band(f, lambda P: (lambda al: np.minimum(al - .392, .508 - al))((np.abs(P[:, 0]) - .205) * math.sin(SPLAY) + (1.45 - P[:, 1]) * math.cos(SPLAY)), TRIM, (-.47, .86, -.09), (.47, 1.14, .09), .006, 420), Region(lambda P: ell(mir(P), arm_pt(HUM, .44, .05, .012), (.012, .024, .018)), GLOW, (-.45, .97, -.03), (.45, 1.08, .06), .0055, 120)]
def greaves():
    def f(P): M = mir(P) - V(.095, 0, 0); d = cone(M, (0, .2, -.006), (0, .46, .006), .07, .077); d = smin(d, smax(ell(M, (0, .5, .03), (.07, .075, .072)), -M[:, 2] + .0, .01), .012); d = smax(d, -cone(M, (0, .5, -.05), (0, .62, -.06), .07, .08), .008); return smax(d, .19 - P[:, 1], .006)
    return [Region(f, LEATHER, (-.2, .17, -.1), (.2, .6, .13), .0085, 640), band(f, lambda P: np.minimum(np.abs(P[:, 1] - .205) - .016, np.abs(P[:, 1] - .445) - .01), TRIM, (-.2, .17, -.1), (.2, .47, .13), .007, 420), band(f, lambda P: np.maximum(.465 - P[:, 1], .025 - P[:, 2]), METAL, (-.2, .44, 0), (.2, .6, .13), .0075, 240)]
def pouches():
    def f(P): return np.minimum(box(P, (-.158, .965, .03), (.03, .05, .05), .014), np.minimum(box(P, (-.115, .97, .1), (.036, .042, .024), .012, ry=-.6), torus(P, (0, 1.0, 0), .163, .013, 1.0, .77, .22)))
    return [Region(f, LEATHER, (-.21, .9, -.17), (.21, 1.06, .16), .007, 520), Region(lambda P: np.minimum(ell(P, (-.189, .97, .03), (.007, .012, .012)), ell(P, (-.13, .97, .124), (.01, .01, .008))), TRIM, (-.21, .94, 0), (-.1, .99, .14), .005, 80)]
def witch():  # a big soft wizard's hat with a crook
    pts = [(0, 1.86, -.02), (0, 1.98, -.035), (.01, 2.1, -.07), (.045, 2.2, -.13), (.11, 2.25, -.17), (.17, 2.235, -.18)]
    def y0(P): r = np.hypot(P[:, 0], P[:, 2]); return 1.846 + .06 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 2 + .6) * (r / .3) ** 2 - .22 * r * r - P[:, 2] * .1
    def f(P): d = chain(P, pts, [.146, .112, .078, .05, .03, .012]); d = smax(d, 1.84 - P[:, 1], .01); br = smax(np.abs(P[:, 1] - y0(P)) - .0075, np.hypot(P[:, 0], P[:, 2] + .01) - .31, .006); d = smin(d, br, .025); return smax(d, -smax(ell(P, (0, 1.78, -.012), (.142, .14, .15)), P[:, 1] - 1.9, .01), .006) - .003 * n1(P, 30, 42, 26)
    return [Region(f, CAPE, (-.34, 1.76, -.36), (.34, 2.32, .34), .0095, 1700, paint=lambda v, p: np.where((v[:, 1] < y0(v) - .002) & (np.hypot(v[:, 0], v[:, 2]) > .15), CAPE_D, p)), band(f, lambda P: .29 - np.hypot(P[:, 0], P[:, 2] + .01), TRIM, (-.34, 1.76, -.36), (.34, 1.93, .34), .008, 460), Region(lambda P: torus(P, (0, 1.885, -.024), .143, .016, 1, 1.04, -.05), TRIM, (-.18, 1.85, -.2), (.18, 1.93, .16), .007, 380), star((.0, 1.895, .143), .042), star((.175, 2.225, -.18), .034)]
def star(c, r):
    def f(P): q = P - V(*c); a = np.arctan2(q[:, 0], q[:, 1]); rr = np.hypot(q[:, 0], q[:, 1]); k = np.abs(((a / (2 * math.pi) * 5 + .5) % 1) - .5) * 2; return smax((rr - r * (1 - .52 * k)) * .7, np.abs(q[:, 2]) - .009, .004)
    return Region(f, GLOW, tuple(x - r - .01 for x in c), tuple(x + r + .01 for x in c), .0042, 130)
def ranger():  # wide feathered hat
    def y0(P): r = np.hypot(P[:, 0], P[:, 2]); return 1.85 + .9 * np.maximum(np.abs(P[:, 0]) - .12, 0) ** 1.25 - .3 * np.maximum(P[:, 2] - .1, 0)
    def f(P): d = smax(ell(P, (0, 1.88, -.02), (.146, .13, .155)), 1.84 - P[:, 1], .01); d = smax(d, -ell(P, (0, 2.03, -.01), (.05, .045, .12)), .03); br = smax(np.abs(P[:, 1] - y0(P)) - .007, (np.hypot(P[:, 0] / .27, (P[:, 2] - .0) / .27) - 1) * .27, .006); d = smin(d, br, .02); return smax(d, -smax(ell(P, (0, 1.78, -.012), (.142, .14, .15)), P[:, 1] - 1.92, .01), .006)
    F = Blade((.135, 1.885, .02), (.35, .7, -.6), .36, .045, (.2, .1, -1.6), .14, 7)
    return [Region(f, CAPE, (-.31, 1.78, -.31), (.31, 2.05, .31), .009, 1300), band(f, lambda P: np.maximum(np.abs(P[:, 1] - 1.888) - .017, np.hypot(P[:, 0], P[:, 2]) - .17), TRIM, (-.18, 1.85, -.2), (.18, 1.93, .17), .0065, 380, .005), Region(lambda P: F.d(P)[0], GLOW, (.05, 1.85, -.4), (.4, 2.15, .08), .0075, 260)]
def goggles():
    Q = lambda P: np.column_stack([np.abs(P[:, 0]) - .05, P[:, 2] - .132 + (P[:, 1] - 1.845) * .45 + np.abs(P[:, 0]) * .25, -(P[:, 1] - 1.845)])
    def f(P): return torus(Q(P), (0, 0, 0), .038, .0115)
    def st(P): return smax(torus(P, (0, 1.838, -.012), .154, .012, .98, 1.02, .12), P[:, 2] - .1, .004)
    return [Region(f, TRIM, (-.18, 1.78, -.18), (.18, 1.91, .2), .0055, 480), Region(st, LEATHER, (-.18, 1.78, -.2), (.18, 1.91, .12), .006, 360), Region(lambda P: ell(Q(P), (0, 0, 0), (.033, .012, .033)), GLOW, (-.1, 1.79, .08), (.1, 1.9, .19), .0055, 200)]
def elf(): return [Region(lambda P: smax(cone(mir(P), (.125, 1.70, -.006), (.225, 1.765, -.06), .027, .003), -ell(mir(P), (.165, 1.727, -.012), (.04, .016, .014)), .006), SKIN, (-.25, 1.65, -.09), (.25, 1.79, .04), .0055, 260)]
def beard():
    def f(P): M = mir(P); y = P[:, 1]; d = smin(skull(P) - .009, ell(P, (0, 1.588, .076), (.026, .032, .022)), .03) - .0015 * n1(P, 120, 30, 90); mouth = ell(P, (0, 1.64, .125), (.031, .0115, .05)); d = smax(d, y - (1.655 + .055 * step(.055, .115, M[:, 0]) + .0 * y), .012); d = smin(d, ell(M, (.017, 1.6555, .124), (.026, .0085, .014)), .008); d = smax(d, -mouth, .006); return smax(d, -P[:, 2] - .0 + .0, .02)
    return [Region(f, HAIR, (-.15, 1.54, -.03), (.15, 1.74, .16), .005, 620)]
def glasses():
    def f(P): M = mir(P); r = smax(torus(np.column_stack([M[:, 0] - .052, M[:, 2] - .146, -(M[:, 1] - 1.722)]), (0, 0, 0), .033, .0045, 1.12, .92), np.abs(M[:, 2] - .146) - .006, .002); return union([r, cone(M, (0, 1.728, .15), (.017, 1.728, .149), .004, .004), cone(M, (.088, 1.728, .143), (.13, 1.722, .0), .0045, .004)], .003)
    return [Region(f, DARK, (-.15, 1.67, -.02), (.15, 1.77, .17), .0036, 620)]
def cap():
    def f(P): d = smax(ell(P, (0, 1.80, -.012), (.148, .115, .158)), 1.79 - P[:, 1], .012); d = smin(d, smax(torus(P, (0, 1.80, -.012), .139, .017, 1, 1.07), 0 * P[:, 0] - 9, .01), .012); return d
    def vis(P): q = ell(P, (0, 1.79, .1), (.115, .09, .125)); return smax(np.abs(q) - .005, smax(np.abs(P[:, 1] - 1.795 + (P[:, 2] - .1) * .32) - .009, .1 - P[:, 2], .004), .004)
    def vis2(P): y = 1.798 - .45 * (P[:, 2] - .12) - 1.8 * P[:, 0] ** 2; return smax(smax(np.abs(P[:, 1] - y) - .006, np.hypot(P[:, 0] / .115, (P[:, 2] - .1) / .13) * .1 - .1, .004), .11 - P[:, 2], .004)
    return [Region(f, SHIRT, (-.18, 1.76, -.2), (.18, 1.94, .18), .007, 560, paint=lambda v, p: np.where(v[:, 1] < 1.822, SHIRT_D, p)), Region(vis2, DARK, (-.14, 1.68, .09), (.14, 1.83, .25), .005, 240), Region(lambda P: ell(P, (0, 1.835, .143), (.02, .017, .009)), METAL, (-.03, 1.81, .12), (.03, 1.86, .16), .004, 60)]
def bag():  # Uri's satchel with spray cans, on a strap across the hoodie
    import itertools
    pts = []
    for i in range(29):
        t = i / 28 * 2 * math.pi; s, c = math.sin(t), math.cos(t); pts.append((.02 + .178 * s * (1 - .12 * c * 0), 1.235 - .215 * s, .142 * c))
    def strap(P): d = None; q = P.copy(); return smax(chain(P, pts, [.014] * 29), -torso(P, 0, .021), .003)
    def sack(P): return smin(box(P, (.235, .95, .02), (.045, .085, .095), .025), box(P, (.262, .985, .02), (.022, .055, .1), .016), .008) - .002 * n1(P, 40, 30, 35)
    def can(z, dy): return lambda P: smin(cone(P, (.232, .98, z), (.232, 1.07 + dy, z), .02, .02), cone(P, (.232, 1.07 + dy, z), (.232, 1.09 + dy, z), .012, .009), .004)
    B = lambda f, pal, lo, hi, h, t: Region(f, pal, lo, hi, h, t)
    return [B(strap, LEATHER, (-.2, .98, -.17), (.24, 1.5, .18), .0065, 420), B(sack, LEATHER, (.16, .84, -.1), (.31, 1.06, .14), .007, 260), B(can(-.03, 0), PINK, (.2, 1.0, -.06), (.26, 1.12, 0), .005, 90), B(can(.02, .015), CYAN, (.2, 1.0, -.01), (.26, 1.14, .05), .005, 90), B(can(.065, -.01), YELLOW, (.2, 1.0, .035), (.26, 1.11, .095), .005, 90),
            B(lambda P: ell(P, (.288, .96, .02), (.008, .018, .018)), METAL, (.27, .93, -.01), (.31, .99, .05), .0045, 60)]

# ==================== cats ====================
CH = (0, 1.62, .01)
def cat_body():
    def fur(P):
        M = mir(P); d = union([ell(P, (0, 1.0, -.005), (.185, .23, .15)), ell(P, (0, 1.22, 0), (.15, .15, .115)), ell(P, (0, .82, -.005), (.18, .12, .145))], .07)
        d = smin(d, cone(M, (.15, 1.3, 0), arm_pt(CAT, .12), .062, .056), .05); d = smin(d, cone(M, arm_pt(CAT, .1), arm_pt(CAT, .24), .056, .05), .03); d = smin(d, cone(M, arm_pt(CAT, .24), arm_pt(CAT, .42), .05, .046), .02); d = smin(d, ell(M, arm_pt(CAT, .475), (.056, .055, .056)), .025)
        for dz in (-.026, 0, .026): d = smin(d, ell(M, arm_pt(CAT, .515, -.004, dz + .012), (.02, .022, .02)), .008)
        th = cone(M, (.1, .74, 0), (.105, .42, .01), .1, .072); sh = cone(M, (.105, .42, .008), (.105, .16, -.004), .07, .052); ft = ell(M, (.105, .06, .055), (.066, .058, .105)); d = smin(d, smin(smin(th, sh, .03), ft, .04), .05)
        for dx in (-.034, 0, .034): d = smin(d, ell(M, (.105 + dx, .042, .145), (.021, .03, .025)), .01)
        return smax(d, .002 - P[:, 1], .006) - .0025 * n1(P, 70, 110, 60) * np.exp(-((P[:, 1] - 1.2) / .3) ** 2)
    def paint(v, p):
        x, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]; s, c = math.sin(SPLAY), math.cos(SPLAY); al = (x - .2) * s + (1.3 - y) * c
        belly = ((v[:, 0] / .125) ** 2 + ((y - 1.03) / .23) ** 2 < 1) & (z > .02); p[belly] = FUR_L; p[(y < .1)] = FUR_L; p[(al > .43) & (x > .2)] = FUR_L
        st = (np.sin(y * 42) > .55) & ~belly & (y > .15) & ((z < .03) | (x > .15)) & ~((al > .43) & (x > .2)); p[st] = SHIRT_D; return p
    def collar(P): return torus(P, (0, 1.385, .0), .1, .02, 1.06, .95, -.12)
    return [Region(fur, FUR, (-.52, 0, -.2), (.52, 1.42, .22), .0095, 3000, paint=paint), Region(collar, ACCENT, (-.15, 1.33, -.14), (.15, 1.43, .14), .0065, 300), Region(lambda P: ell(P, (0, 1.345, .118), (.026, .026, .024)), YELLOW, (-.04, 1.31, .08), (.04, 1.38, .15), .005, 110)]
def cat_head_f(P):
    M = mir(P); d = smin(ell(P, CH, (.205, .172, .17)), ell(M, (.09, 1.565, .06), (.095, .08, .09)), .05)
    d = smin(d, ell(M, (.032, 1.555, .165), (.042, .034, .036)), .025); d = smin(d, ell(P, (0, 1.525, .15), (.03, .02, .026)), .02)
    ear = smax(cone(M, (.115, 1.71, -.005), (.165, 1.86, -.01), .068, .012), -ell(M, (.14, 1.755, .062), (.042, .075, .035)), .01); d = smin(d, ear, .02)
    for a, r in (((.2, 1.56, .03), .03), ((.195, 1.52, .03), .026)): d = smin(d, cone(M, a, (a[0] + .045, a[1] - .025, a[2] - .01), r, .004), .015)
    return smin(d, cone(P, (0, 1.36, 0), (0, 1.52, 0), .085, .09), .03)
def cat_head():
    def paint(v, p):
        x, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]; p[(y < 1.6) & (z > .08) & (x < .085)] = FUR_L; p[(y < 1.55) & (z > .04) & (x < .13)] = FUR_L
        inn = ((x - .14) / .035) ** 2 + ((y - 1.765) / .065) ** 2 < 1; p[inn & (z > .0)] = NOSE
        st = (y > 1.7) & (x < .09) & (np.sin(v[:, 0] * 95 + math.pi / 2) > .45) & (z > -.1) & (y < 1.82); p[st] = SHIRT_D; p[(x > .15) & (y < 1.66) & (np.sin(y * 105) > .5) & (z < .1)] = SHIRT_D; return p
    return [Region(cat_head_f, FUR, (-.28, 1.36, -.2), (.28, 1.9, .24), .008, 2400, paint=paint), Region(lambda P: ell(P, (0, 1.588, .196), (.021, .015, .013)), NOSE, (-.03, 1.56, .17), (.03, 1.61, .22), .004, 90)]

# ==================== assembly ====================
def coarse(f, lo, hi, h=.016):
    v, t = core.mesh(f, lo, hi, h); return v, t
def build_all(data, only):
    want = lambda n: not only or n in only
    ctx_top = lambda f: [coarse(lambda P: smin(torso(P, f, .012), sleeve(P, .5, 1, .01, f)[0], .03), (-.5, .95, -.2), (.5, 1.52, .2))]
    ctx_head = lambda f: [coarse(lambda P: head(P, f), (-.16, 1.43, -.17), (.16, 1.9, .18), .012)]
    leg_ctx = [coarse(lambda P: smin(cone(mir(P), (.09, .97, 0), (.095, .1, 0), .08, .055), ell(P, (0, 1, 0), (.15, .1, .105)), .04), (-.2, .05, -.15), (.2, 1.08, .15))]
    for k in ('sneaker', 'boot', 'shoe'):
        if want('legs_' + k): r = legs(k); data['legs_' + k] = pack('legs_' + k, bake(r, ctx_top(0)), HUM, 'legs')
    for n in ('hoodie', 'flannel', 'jacket', 'cardigan', 'tee', 'vest', 'uniform', 'apron'):
        for f in (0, 1):
            nm = n + ('_f' if f else '')
            if n in ('hoodie', 'flannel', 'uniform') and f: continue
            if want(nm): data[nm] = pack(nm, bake(top(n, f), leg_ctx + ctx_head(f)), HUM, 'top')
    for f in (0, 1):
        nm = 'head' + ('_f' if f else '')
        if want(nm): data[nm] = pack(nm, bake([Region(lambda P: head(P, f), SKIN, (-.17, 1.43, -.17), (.17, 1.9, .19), .0058, 1900)], ctx_top(f)), HUM, 'head')
    for s in ('spiky', 'short', 'side', 'messy', 'long', 'bob', 'pony', 'bun', 'slick'):
        if want('hair_' + s): data['hair_' + s] = pack('hair_' + s, bake(hair(s), ctx_head(0) + ctx_top(0)), HUM, 'hair')
    for n, fn, kind, c in (('beard', beard, 'head', 1), ('glasses', glasses, 'head', 1), ('cap', cap, 'hair', 1), ('bag', bag, 'bag', 2)):
        if want(n):
            data[n] = pack(n, bake(fn(), ctx_head(0) if c == 1 else ctx_top(0) + leg_ctx), HUM, kind)
    G = [('cape', cape, 'cape', 2), ('scarf', scarf, 'cape', 2), ('halfcape', lambda: cape(.74, .92, True), 'cape', 2), ('tails', tails, 'skirt', 2), ('skirt', skirt, 'skirt', 2), ('pauldron', pauldron, 'pad', 2), ('bracer', bracer, 'arm', 0), ('greaves', greaves, 'legs', 0), ('pouches', pouches, 'legs', 2), ('witch', witch, 'head', 1), ('ranger', ranger, 'head', 1), ('goggles', goggles, 'head', 1), ('elf', elf, 'head', 1)]
    for n, fn, kind, c in G:
        if want(n): data[n] = pack(n, bake(fn(), ctx_head(0) if c == 1 else ctx_top(0) + leg_ctx if c == 2 else []), HUM, kind)
    def tocat(fn, y0, y1, k):  # the same gear, cut for a cat
        out = []
        for r in fn():
            q = lambda P, y0=y0, y1=y1, k=k: (P - V(0, y1, 0)) / V(*k) + V(0, y0, 0); m = min(k); lo = (V(*r.lo) - V(0, y0, 0)) * V(*k) + V(0, y1, 0); hi = (V(*r.hi) - V(0, y0, 0)) * V(*k) + V(0, y1, 0)
            out.append(Region(lambda P, f=r.f, q=q, m=m: f(q(P)) * m, r.pal, tuple(lo), tuple(hi), r.h * m, int(r.tris * .8), paint=(lambda v, p, g=r.paint, q=q: g(q(v), p)) if r.paint else None))
        return out
    cctx = lambda: [coarse(cat_head_f, (-.26, 1.38, -.2), (.26, 1.88, .22)), coarse(lambda P: ell(P, (0, 1.1, 0), (.17, .3, .14)), (-.2, .75, -.2), (.2, 1.42, .2))]
    for n, fn, y0, y1, k, kind in (('cat_cape', lambda: cape(.62, 1.0), 1.45, 1.35, (1.02, .9, 1.05), 'cape'), ('cat_scarf', scarf, 1.49, 1.385, (1.12, .82, 1.12), 'cape'), ('cat_hat', ranger, 1.85, 1.782, (.92, .92, .92), 'head'), ('cat_witch', witch, 1.85, 1.782, (.8, .8, .8), 'head')):
        if want(n): data[n] = pack(n, bake(tocat(fn, y0, y1, k), cctx()), CAT, kind)
    if want('cat_body'): data['cat_body'] = pack('cat_body', bake(cat_body(), [coarse(cat_head_f, (-.26, 1.38, -.2), (.26, 1.88, .22))]), CAT, 'cat')
    if want('cat_head'): data['cat_head'] = pack('cat_head', bake(cat_head(), [coarse(lambda P: ell(P, (0, 1.1, 0), (.17, .3, .14)), (-.2, .75, -.2), (.2, 1.42, .2))]), CAT, 'head')

PARTS = 'legs_sneaker legs_boot legs_shoe hoodie flannel jacket jacket_f cardigan cardigan_f tee tee_f vest vest_f uniform apron apron_f head head_f hair_spiky hair_short hair_side hair_messy hair_long hair_bob hair_pony hair_bun hair_slick beard glasses cap bag cape scarf halfcape tails skirt pauldron bracer greaves pouches witch ranger goggles elf cat_cape cat_scarf cat_hat cat_witch cat_body cat_head'.split()
def parallel(names, k=4):  # one Blender per process
    import subprocess, os, tempfile
    d = tempfile.mkdtemp(); ps = [subprocess.Popen([sys.executable, __file__, ','.join(names[i::k])], env=dict(os.environ, CAST_PART=f'{d}/{i}.json')) for i in range(k)]; out = {}
    assert not any([p.wait() for p in ps]); [out.update(json.loads(pathlib.Path(f'{d}/{i}.json').read_text())) for i in range(k)]; return out

if __name__ == '__main__':
    t0 = time.time(); only = set(sys.argv[1].split(',')) if len(sys.argv) > 1 else None; data = {}
    cache = pathlib.Path(__file__).parent / 'cast.json'
    if only and cache.exists(): data = json.loads(cache.read_text())
    if os.environ.get('CAST_PART'): data = {}; build_all(data, only); pathlib.Path(os.environ['CAST_PART']).write_text(json.dumps(data)); sys.exit()
    data.update(parallel([p for p in PARTS if not only or p in only])); data = {k: data[k] for k in PARTS if k in data}; cache.write_text(json.dumps(data))
    OUT.write_text('/* 0.50 - the cast, modelled by tools/cast.py (signed-distance shapes, Blender smoothing, decimation and AO bake). Generated: edit the tool, not this. */\nwindow.LM50CAST=' + json.dumps(data, separators=(',', ':')) + ';\n')
    print('total', OUT.stat().st_size // 1024, 'KB', round(time.time() - t0), 's')
