"""The shapes of the cast. Run:  python tools/cast.py            all parts
                                 python tools/cast.py hoodie,legs_boot   only these
"""
import json, sys, time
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
def skull(P, f=0):
    s = ell(P, (0, 1.752, -.012), (.127, .128, .138)); jaw = ell(P, (0, 1.662, .032), (.088 - .007 * f, .088, .09)); chin = ell(P, (0, 1.598, .078), (.036 - .008 * f, .026, .028)); ck = ell(mir(P), (.062, 1.675, .078), (.04, .036, .036))
    return union([s, jaw, chin, ck], .05)
def head(P, f=0):
    M = mir(P); d = skull(P, f); d = smax(d, -ell(M, (.052, 1.722, .148), (.034, .021, .014)), .022)  # sockets
    d = smin(d, cone(P, (0, 1.735, .118), (0, 1.683, .148), .011, .0135 - .002 * f), .018); d = smin(d, ell(M, (.012, 1.68, .137), (.009, .007, .009)), .008)
    d = smin(d, ell(P, (0, 1.634, .116), (.026, .0085, .009)), .012)
    ear = smax(ell(M, (.131, 1.705, -.008), (.012, .034, .024)), -ell(M, (.142, 1.707, .0), (.007, .021, .013)), .006); d = smin(d, ear, .008)
    return smin(d, cone(P, (0, 1.44, -.012), (0, 1.62, -.006), .055 - .007 * f, .05 - .006 * f), .025)

def lock(P, a, d, L, r, bend=(0, -.6, 0), n=4, flat=1.0):
    p = V(*a); v = V(*d); v = v / np.linalg.norm(v); pts, rad = [p.copy()], [r]
    for i in range(n): v = v + V(*bend) / n; v /= np.linalg.norm(v); p = p + v * L / n; pts.append(p.copy()); rad.append(r * (1 - ((i + 1) / n) ** 1.6) + .0015)
    return chain(P, pts, rad)
def cap_hair(P, t=.015, line=1.79, side=1.67, back=1.6):
    """hair-covered scalp: thick over the skull, open over the face, with a soft hairline"""
    d = skull(P) - t; M = mir(P); z, y, x = P[:, 2], P[:, 1], M[:, 0]; hl = line - .055 * step(.03, .115, x)
    face = np.minimum(np.minimum(hl - y, z - (.01 - .035 * step(side, side + .08, y))), 1); d = smax(d, face, .012); low = back + (side - back) * step(-.06, .02, z); return smax(d, low - y, .012)
def hair(style):
    S = np.random.RandomState(7); C = V(0, 1.75, -.012)
    on = lambda th, ph, k=.99: C + k * V(.127 * math.sin(th) * math.cos(ph), .128 * math.sin(ph), .138 * math.cos(th) * math.cos(ph))  # th 0 = front
    L = []
    if style == 'spiky':
        for i in range(46):
            th = i * 2.39996; ph = math.asin(.12 + .87 * i / 45); a = on(th, ph)
            if a[2] > .06 and a[1] < 1.83: continue
            out = (a - C); out /= np.linalg.norm(out); L.append((a, out + V(0, .28, -.35 if a[1] > 1.8 else -.6), .085 + .045 * S.rand(), .031, (S.randn() * .3, .05, -.3)))
        for x, l, dx in ((-.085, .115, -.55), (-.05, .125, -.35), (-.012, .13, -.18), (.03, .11, .25), (.068, .1, .5), (.1, .1, .7), (-.108, .11, -.5)): L.append((V(x, 1.83 - abs(x) * .3, .095 - abs(x) * .4), V(dx * .6, .25, 1), l, .026, (dx * .9, -2.4, -.35)))
        base = dict(t=.016)
    elif style == 'messy':
        for i in range(50):
            th = i * 2.39996; ph = math.asin(.1 + .88 * i / 49); a = on(th, ph)
            if a[2] > .07 and a[1] < 1.81: continue
            out = a - C; out /= np.linalg.norm(out); L.append((a, out + S.randn(3) * .5, .06 + .03 * S.rand(), .026, tuple(S.randn(3) * .7 + V(0, -.7, 0))))
        for x in (-.09, -.05, -.01, .03, .07): L.append((V(x, 1.83, .1), V(x * 3 + .3, .2, 1), .085, .022, (S.randn() * .5, -2.3, -.2)))
        base = dict(t=.018)
    elif style in ('short', 'side', 'slick'):
        sx = {'short': 0, 'side': 1, 'slick': 0}[style]
        for i in range(22):
            u = -1 + 2 * i / 21; a = V(u * .095, 1.845 - .025 * abs(u), .075 - .03 * abs(u))
            if style == 'short': L.append((a, V(u * .5, .75, .55), .055, .019, (u * .3, .1, -1.6)))
            elif style == 'side': L.append((V(-.055 + (u + 1) * .02, 1.855, .06 - i * .006), V(1, .5, .25 - i * .03), .15, .022, (.3, -1.5, -.25)))
            else: L.append((a, V(u * .25, .55, -.6), .19, .016, (0, -1.1, -.9)))
        base = dict(t=.015 if style != 'slick' else .012, side=1.7)
    elif style in ('long', 'bob', 'pony', 'bun'):
        # a parting with strands falling to both sides
        for i in range(12):
            z = .085 - i * .016
            for sg in (-1, 1): L.append((V(.015 * sg - .01, 1.878 - .012 * abs(i - 4) * .4, z), V(sg, .12, .15), .16, .021, (sg * .1, -2.2, -.25 if i > 2 else .1)))
        for sg in (-1, 1): L.append((V(-.012 + sg * .01, 1.862, .105), V(sg, .05, .55), .15, .019, (sg * .55, -2.3, -.5)))
        n = {'long': 26, 'bob': 24}.get(style, 0)
        for i in range(n):
            th = .85 + (2 * math.pi - 1.7) * i / (n - 1); a = V(.128 * math.sin(th), 1.75, -.02 + .125 * math.cos(th)); o = V(math.sin(th), 0, math.cos(th))
            if style == 'long': L.append((a, V(0, -1, 0) + o * .28, .36 + .04 * S.rand(), .03, tuple(-o * .35 + V(S.randn() * .1, -.3, 0))))
            else: L.append((a, V(0, -1, 0) + o * .5, .165, .031, tuple(-o * 1.2)))
        base = dict(t=.016, side=1.66)
    if style == 'pony':
        for i in range(9): a_ = i / 9 * 6.283; L.append((V(.018 * math.cos(a_), 1.8 + .018 * math.sin(a_), -.155), V(.12 * math.cos(a_), .25, -1), .34 + .03 * (i % 3), .028, (.02 * math.cos(a_), -2.3, .35)))
    if style == 'bun':
        for i in range(7): a_ = i / 7 * 6.283; L.append((V(.03 * math.cos(a_), 1.86 + .03 * math.sin(a_), -.12), V(-math.sin(a_), math.cos(a_), -.35), .15, .028, (-.9 * math.cos(a_), -.9 * math.sin(a_), -.1)))
    ls = [(tuple(a), tuple(d), l, r, b) for a, d, l, r, b in L]
    def f(P):
        d = cap_hair(P, **base)
        if style == 'bun': d = smin(d, ell(P, (0, 1.865, -.135), (.052, .05, .05)), .01)
        near = d < .5
        for a, dr, l, r, b in ls: d = smin(d, lock(P, a, dr, l, r, b), .006)
        return d - .0012 * n1(P, 160, 20, 90)
    lo = (-.26, 1.3 if style == 'long' else 1.42 if style in ('pony',) else 1.52, -.42 if style == 'pony' else -.34); hi = (.26, 2.02, .24)
    def paint(v, p):  # sun-lit strands on the crown
        a = np.arctan2(v[:, 0], v[:, 2] + .02); return np.where((np.sin(a * 17 + v[:, 1] * 40) > .72) & (v[:, 1] > 1.78), HAIR_L, p)
    R = [Region(f, HAIR, lo, hi, .0062, {'spiky': 2100, 'messy': 1900, 'long': 1800, 'pony': 1700, 'bob': 1600}.get(style, 1200), hide=None, paint=paint)]
    if style == 'pony': R.append(Region(lambda P: torus(P, (0, 1.802, -.165), .032, .011, 1, 1, 1.5), ACCENT, (-.06, 1.74, -.2), (.06, 1.86, -.12), .005, 160))
    return R
def beard():
    def f(P): d = skull(P) - .013 - .002 * n1(P, 190, 60, 120); y = P[:, 1]; M = mir(P); mouth = ell(P, (0, 1.64, .125), (.031, .0115, .05)); d = smax(d, y - (1.655 + .055 * step(.055, .115, M[:, 0]) + .0 * y), .012); d = smin(d, ell(M, (.017, 1.6555, .124), (.026, .0085, .014)), .008); d = smax(d, -mouth, .006); return smax(d, -P[:, 2] - .0 + .0, .02)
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
    if want('cat_body'): data['cat_body'] = pack('cat_body', bake(cat_body(), [coarse(cat_head_f, (-.26, 1.38, -.2), (.26, 1.88, .22))]), CAT, 'cat')
    if want('cat_head'): data['cat_head'] = pack('cat_head', bake(cat_head(), [coarse(lambda P: ell(P, (0, 1.1, 0), (.17, .3, .14)), (-.2, .75, -.2), (.2, 1.42, .2))]), CAT, 'head')

if __name__ == '__main__':
    t0 = time.time(); only = set(sys.argv[1].split(',')) if len(sys.argv) > 1 else None; data = {}
    cache = pathlib.Path(__file__).parent / 'cast.json'
    if only and cache.exists(): data = json.loads(cache.read_text())
    build_all(data, only); cache.write_text(json.dumps(data))
    OUT.write_text('/* 0.50 - the cast, modelled by tools/cast.py (signed-distance shapes, Blender smoothing, decimation and AO bake). Generated: edit the tool, not this. */\nwindow.LM50CAST=' + json.dumps(data, separators=(',', ':')) + ';\n')
    print('total', OUT.stat().st_size // 1024, 'KB', round(time.time() - t0), 's')
