# ORDER-154 (14.12; docs/lba-maturity/KIT-154.md): GROUND-154, grass and earth that are not flat. The owner, 14.12: the
# grass and the earth look too flat. Small pieces that give Citadel's ground relief where the eye is, each under 120
# triangles (many get placed). ORDER-122's kit rules (the four shared materials, vertex colours with the soft AO
# multiplied in, box colliders and named spots); nothing is placed here.
#   grass    grassTuftLow, grassTuftTall, grassFlowers, grassPatchWide, grassFringe (lies along a path's edge, leaning
#            out over the path at +z)
#   earth    pathEdge (straight 1.5 m), pathEdgeCurveOut / pathEdgeCurveIn (45 degrees on a 2 m radius; the path on the
#            curve's inside / outside), cartRuts (2 m of a cart track), molehillS / M / L
#   pebbles  pebblesA / B / C (6-10 small stones in STONES-152's family tones A, B, C)
# Colours. Every colour here is an ON-SCREEN target (the median of a sunlit patch in the game's own captures, or a tone
# of STONES-152), turned into a vertex colour by vtx(): divided, in linear light, by what an up-facing face receives
# from the game's clear-day lights (environment.js: the sun #fff0d2 x 2.6 at sunDir (-0.5, 0.8, -0.35), the hemisphere
# #c8dcff x 1.42; three's Lambert, no pi), i.e. (0.919, 0.897, 0.876) per channel. Then the soft AO multiplies in.
# The ground cannot be dug into (the terrain is one surface): ruts, the lip and the feathered edges are all built at or
# just above y 0 (the lowest visible point at +0.006 m), and the edges are the terrain's own colour so they melt in.
# Grass blades are thin three-sided spikes (no back faces needed), their normals bent 55 % toward +y so a clump shades
# as one soft mass and not as facets; the AO is baked with the unbent normals.
#   blender -b --factory-startup -P tools/blender/kit154_poly.py -- <out.json> [<work .blend>]
import base64
import json
import math
import os
import random
import struct
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit122_poly import BLEND, KINDS, OUT, Piece, ao_baker, bounds  # noqa: E402
from lbapoly import corner_normals, gb, hexrgb  # noqa: E402

PI = math.pi
LIMIT = 120

# ---------------------------------------------------------------- colours (on-screen targets → vertex colours)
LIGHT = (0.919, 0.897, 0.876)   # an up face's diffuse light, linear, per channel (see the header)


def _lin(c):
    c = c / 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _srgb(x):
    x = max(0.0, min(1.0, x))
    return 255 * (x * 12.92 if x <= 0.0031308 else 1.055 * x ** (1 / 2.4) - 0.055)


def vtx(hexc):
    """An on-screen colour → the vertex colour (sRGB 0..255 floats) that shows it on an up face in the clear day."""
    return tuple(_srgb(_lin(c) / k) for c, k in zip(hexrgb(hexc), LIGHT))


def mix(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))


def mul(a, k):
    return tuple(x * k for x in a)


# the game's own ground, sampled from the stones-152 captures (sunlit patches, High, the noon look)
LAWN = vtx('#586d44')           # the lawn's terrain (median of four sunlit patches: #546841 .. #5b6f46)
EARTH = vtx('#6f563f')          # the paths' earth (#6a513c .. #725841)
# grass: the root is darker than the lawn, the tip lighter and a little yellower
G_ROOT = vtx('#3e5230')
G_MID = vtx('#5f7d3e')
G_TIP = vtx('#9db05e')
G_TIP_DRY = vtx('#b4b06a')
G_TIP_BLUE = vtx('#86a868')
# earth
SOIL_DAMP = vtx('#4f3a2a')      # the lip's foot, a rut's bottom
SOIL_FACE = vtx('#5a4230')      # the exposed soil under the turf
SOIL_DRY = vtx('#7f6649')       # crumbs, a heap's dry top
SOIL_FRESH = vtx('#5e4532')     # a molehill's fresh soil
TURF_EDGE = vtx('#46552f')      # the turf's overhanging edge (roots and shade in it)
ROOT_WOOD = vtx('#9a7a55')      # an exposed root
# STONES-152's family (on-screen tones A light, B mid, C dark)
STONE_A, STONE_B, STONE_C = vtx('#8A8376'), vtx('#77736B'), vtx('#55504A')
# flowers
DAISY_W, DAISY_Y = vtx('#f0ecdc'), vtx('#e8b830')
CLOVER, CLOVER_D = vtx('#d890b8'), vtx('#a85a8a')


# ---------------------------------------------------------------- building (triangles with a colour per corner)
def tri(P, kind, a, b, c, ca, cb, cc, out=None, bend=0.0, angle=None):
    """One triangle; `out` a point it must face away from (or a direction 'up'); corner colours; the normal bend
    toward +y; the crease angle (None: the kind's)."""
    s = P.s[kind]
    A, B, C = Vector(a), Vector(b), Vector(c)
    n = (B - A).cross(C - A)
    if out == 'up':
        flip = n.y < 0
    elif out is not None:
        flip = n.dot((A + B + C) / 3 - Vector(out)) < 0
    else:
        flip = False
    if flip:
        b, c, cb, cc = c, b, cc, cb
    o = len(s.v)
    s.v += [tuple(a), tuple(b), tuple(c)]
    s.f.append([o, o + 1, o + 2])
    s.c.append('#000000')
    if not hasattr(s, 'vc'):
        s.vc, s.bend, s.ang = [], [], []
    s.vc.append((ca, cb, cc))
    s.bend.append(bend)
    s.ang.append(angle)


def blade(P, x, z, h, w, ang, lean, segs, cols, rng, bend=0.55, y0=-0.012, kind='cloth'):
    """A grass blade: a thin three-sided spike from (x, z) up h, leaning `lean` m toward the angle `ang` (0 = +z), the
    lean growing toward the tip (it curves); segs 1 (3 triangles) or 2 (9). cols = (root, middle, tip)."""
    dx, dz = math.sin(ang), math.cos(ang)
    sx, sz = dz, -dx                          # across the blade
    th = w * 0.3

    def at(t):
        k = t ** 1.7
        return (x + dx * lean * k, y0 + (h - y0) * t - 0.25 * lean * k * (lean / max(h, 0.01)) * 0.5, z + dz * lean * k)

    def ring(t, wk):
        cx, cy, cz = at(t)
        return [(cx + sx * wk / 2, cy, cz + sz * wk / 2), (cx - sx * wk / 2, cy, cz - sz * wk / 2),
                (cx - dx * th * wk / w, cy, cz - dz * th * wk / w)], (cx, cy, cz)
    ts = [0.0, 0.5] if segs == 2 else [0.0]
    rings = [ring(t, w * (1 - 0.3 * t)) for t in ts]
    tip = at(1.0)
    ccol = [cols[0], cols[1]] if segs == 2 else [cols[0]]
    for j in range(len(rings) - 1):
        (r0, c0), (r1, c1) = rings[j], rings[j + 1]
        mid = tuple((a + b) / 2 for a, b in zip(c0, c1))
        for k in range(3):
            k2 = (k + 1) % 3
            tri(P, kind, r0[k], r0[k2], r1[k2], ccol[j], ccol[j], ccol[j + 1], mid, bend)
            tri(P, kind, r0[k], r1[k2], r1[k], ccol[j], ccol[j + 1], ccol[j + 1], mid, bend)
    rl, cl = rings[-1]
    mid = tuple((a + b) / 2 for a, b in zip(cl, tip))
    for k in range(3):
        tri(P, kind, rl[k], rl[(k + 1) % 3], tip, ccol[-1], ccol[-1], cols[2], mid, bend)


def gcols(rng, dry=0.0):
    """A blade's root / middle / tip colours, each blade a little different."""
    j = rng.uniform(0.9, 1.08)
    tip = mix(G_TIP, G_TIP_DRY, dry * rng.random())
    if rng.random() < 0.25:
        tip = mix(tip, G_TIP_BLUE, 0.6)
    return (mul(G_ROOT, j), mul(G_MID, j), mul(tip, rng.uniform(0.94, 1.05)))


def tuft(P, rng, cx, cz, n1, n2, r, hmin, hmax, lean=0.35, dry=0.2, toward=None, spread=PI):
    """n1 short straight blades (3 triangles) and n2 longer curved ones (9) rooted in a disc of radius r, leaning out
    from the middle (or toward the angle `toward`, within `spread`)."""
    for i in range(n1 + n2):
        long_ = i >= n1
        a = rng.uniform(0, 2 * PI)
        rr = r * math.sqrt(rng.random())
        x, z = cx + rr * math.sin(a), cz + rr * math.cos(a)
        lean_a = (a + rng.uniform(-0.6, 0.6)) if toward is None else toward + rng.uniform(-spread / 2, spread / 2)
        h = rng.uniform(hmin, hmax) * (1.0 if long_ else 0.7)
        h *= 1.0 - 0.35 * (rr / max(r, 1e-3)) if toward is None else 1.0
        w = rng.uniform(0.048, 0.064) if long_ else rng.uniform(0.036, 0.048)
        blade(P, x, z, h, w, lean_a, h * lean * rng.uniform(0.5, 1.3), 2 if long_ else 1, gcols(rng, dry), rng)


def flower(P, x, z, h, rng, petal, centre, r=0.024, n=5):
    """A stem (a 3-triangle blade) and a flat flower head facing up: a fan of n petals, its underside a shallow cone."""
    blade(P, x, z, h, 0.008, rng.uniform(0, 2 * PI), 0.02, 1, (G_ROOT, G_MID, G_MID), rng, bend=0.3)
    top = (x, h + 0.006, z)
    under = (x, h - 0.008, z)
    a0 = rng.uniform(0, 2 * PI)
    ring = [(x + r * math.sin(a0 + 2 * PI * k / n), h + rng.uniform(-0.003, 0.002), z + r * math.cos(a0 + 2 * PI * k / n)) for k in range(n)]
    for k in range(n):
        a, b = ring[k], ring[(k + 1) % n]
        tri(P, 'cloth', top, a, b, centre, petal, petal, 'up', 0.5)
        tri(P, 'cloth', under, b, a, mul(petal, 0.7), petal, petal, (x, h + 0.05, z), 0.0)


# ---------------------------------------------------------------- the grass
def k_tuft_low():
    P, rng = Piece('grassTuftLow'), random.Random(1541)
    tuft(P, rng, 0, 0, 14, 6, 0.17, 0.22, 0.38, lean=0.45)
    return P


def k_tuft_tall():
    P, rng = Piece('grassTuftTall'), random.Random(1542)
    tuft(P, rng, 0, 0, 0, 10, 0.15, 0.55, 0.80, lean=0.4, dry=0.5)
    tuft(P, rng, 0, 0, 6, 0, 0.2, 0.2, 0.32, lean=0.5)
    return P


def k_flowers():
    P, rng = Piece('grassFlowers'), random.Random(1543)
    tuft(P, rng, 0, 0, 8, 6, 0.17, 0.22, 0.36, lean=0.45)
    flower(P, 0.05, 0.03, 0.36, rng, DAISY_W, DAISY_Y, r=0.042)
    flower(P, -0.08, -0.05, 0.28, rng, CLOVER, CLOVER_D, r=0.034, n=5)
    return P


def k_patch_wide():
    """A wide low patch (0.9 x 0.6 m): many short blades in three loose clusters and a few longer ones."""
    P, rng = Piece('grassPatchWide'), random.Random(1544)
    for (cx, cz, n1, n2) in ((-0.28, 0.05, 10, 1), (0.04, -0.08, 11, 1), (0.3, 0.12, 9, 0)):
        tuft(P, rng, cx, cz, n1, n2, 0.11, 0.17, 0.28, lean=0.5)
    return P


def k_fringe():
    """A 1.5 m strip of grass along a path's edge (x), rooted at z -0.14..0.02, leaning out over the path (+z): the
    origin is on the edge line, the path at +z (lay it with pathEdge's lip)."""
    P, rng = Piece('grassFringe'), random.Random(1545)
    for i in range(22):
        x = -0.72 + 1.44 * (i + rng.uniform(0.1, 0.9)) / 22
        z = rng.uniform(-0.14, 0.02)
        h = rng.uniform(0.14, 0.26)
        blade(P, x, z, h, rng.uniform(0.036, 0.048), rng.uniform(-0.7, 0.7), h * rng.uniform(0.4, 0.9), 1, gcols(rng, 0.3), rng)
    for i in range(5):
        x = -0.6 + 1.2 * i / 4 + rng.uniform(-0.08, 0.08)
        h = rng.uniform(0.26, 0.4)
        blade(P, x, rng.uniform(-0.1, -0.02), h, 0.052, rng.uniform(-0.5, 0.5), h * 0.6, 2, gcols(rng, 0.4), rng)
    P.spot('endA', (-0.75, 0, 0), dir=[-1, 0, 0])
    P.spot('endB', (0.75, 0, 0), dir=[1, 0, 0])
    return P


# ---------------------------------------------------------------- the earth's edge
# across the edge (o: + toward the path), its height and colour: the path's earth feathered in, the damp foot of the
# lip, the exposed soil face, the turf's overhanging edge, the lawn, feathered out
EDGE = [(0.30, 0.006, EARTH), (0.12, 0.011, mix(EARTH, SOIL_DRY, 0.4)), (0.035, 0.015, SOIL_DAMP), (0.0, 0.050, SOIL_FACE),
        (-0.03, 0.062, TURF_EDGE), (-0.14, 0.046, mix(LAWN, G_MID, 0.35)), (-0.32, 0.006, LAWN)]


def surface(P, rows, kind='cloth'):
    """rows: stations along the strip, each a list of (point, colour) across it; quads split into up-facing triangles."""
    for j in range(len(rows) - 1):
        A, B = rows[j], rows[j + 1]
        for k in range(len(A) - 1):
            (a, ca), (b, cb), (c, cc), (d, cd) = A[k], A[k + 1], B[k + 1], B[k]
            tri(P, kind, a, b, c, ca, cb, cc, 'up')
            tri(P, kind, a, c, d, ca, cc, cd, 'up')


def edge_rows(stations, rng, prof=EDGE):
    """stations: (point on the lip line, unit normal toward the path) → the strip's rows, the lip wobbling a little."""
    rows = []
    for i, (p, n) in enumerate(stations):
        end = i in (0, len(stations) - 1)
        wob = 0.0 if end else rng.uniform(-0.03, 0.03)
        hk = 1.0 if end else rng.uniform(0.85, 1.15)
        row = []
        for (o, y, col) in prof:
            oo = o + (wob if abs(o) < 0.1 else wob * 0.4)
            yy = y if y < 0.012 else y * hk
            q = (p[0] + n[0] * oo, yy, p[2] + n[2] * oo)
            row.append((q, mul(col, rng.uniform(0.95, 1.04)) if 0.01 < y else col))
        rows.append(row)
    return rows


def root(P, p0, p1, p2, r, rng):
    """An exposed root out of the lip: a 3-sided tube through p0, p1 tapering to a point at p2 (9 triangles)."""
    pts = [Vector(p0), Vector(p1)]
    t = (pts[1] - pts[0]).normalized()
    up = Vector((0, 1, 0))
    s = t.cross(up).normalized()
    u = s.cross(t).normalized()
    rings = []
    for k_, p in enumerate(pts):
        rr = r * (1.0 if k_ == 0 else 0.7)
        rings.append([tuple(p + (s * math.cos(a) + u * math.sin(a)) * rr) for a in (0.3, 0.3 + 2 * PI / 3, 0.3 + 4 * PI / 3)])
    c0 = tuple((pts[0] + pts[1]) / 2)
    for k in range(3):
        k2 = (k + 1) % 3
        tri(P, 'wood', rings[0][k], rings[0][k2], rings[1][k2], mul(ROOT_WOOD, 0.75), mul(ROOT_WOOD, 0.75), ROOT_WOOD, c0)
        tri(P, 'wood', rings[0][k], rings[1][k2], rings[1][k], mul(ROOT_WOOD, 0.75), ROOT_WOOD, ROOT_WOOD, c0)
    c1 = tuple((pts[1] + Vector(p2)) / 2)
    for k in range(3):
        tri(P, 'wood', rings[1][k], rings[1][(k + 1) % 3], p2, ROOT_WOOD, ROOT_WOOD, mul(ROOT_WOOD, 0.9), c1)


def clod(P, x, z, r, h, rng, col):
    """A crumb of soil: a three-sided pyramid on the ground (3 triangles)."""
    a0 = rng.uniform(0, 2 * PI)
    base = [(x + r * math.sin(a0 + 2 * PI * k / 3) * rng.uniform(0.8, 1.2), -0.004, z + r * math.cos(a0 + 2 * PI * k / 3) * rng.uniform(0.8, 1.2)) for k in range(3)]
    top = (x + rng.uniform(-0.2, 0.2) * r, h, z + rng.uniform(-0.2, 0.2) * r)
    for k in range(3):
        tri(P, 'cloth', base[k], base[(k + 1) % 3], top, mul(col, 0.8), mul(col, 0.8), mul(col, 1.08), (x, h * 0.3, z))


def edge_extras(P, rng, stations):
    """Two exposed roots and two crumbs along the lip (its stations: point, normal toward the path)."""
    for f in (0.3, 0.72):
        i = int(f * (len(stations) - 1))
        (p, n), (q, _) = stations[i], stations[i + 1]
        t = rng.uniform(0.2, 0.8)
        b = Vector(p).lerp(Vector(q), t)
        N = Vector(n)
        T_ = (Vector(q) - Vector(p)).normalized()
        p0 = b - N * 0.02 + Vector((0, 0.038, 0))
        p1 = b + N * 0.05 + T_ * rng.uniform(-0.03, 0.03) + Vector((0, 0.028, 0))
        p2 = b + N * rng.uniform(0.11, 0.15) + T_ * rng.uniform(-0.05, 0.05) + Vector((0, 0.009, 0))
        root(P, p0, p1, p2, rng.uniform(0.007, 0.01), rng)
    for f in (0.15, 0.55, 0.85):
        i = int(f * (len(stations) - 1))
        (p, n) = stations[i]
        o = rng.uniform(0.06, 0.16)
        clod(P, p[0] + n[0] * o + rng.uniform(-0.05, 0.05), p[2] + n[2] * o, rng.uniform(0.012, 0.02), rng.uniform(0.018, 0.028), rng, SOIL_DRY)


def k_edge_straight():
    P, rng = Piece('pathEdge'), random.Random(1546)
    st = [((-0.75 + 1.5 * i / 6, 0, 0), (0, 0, 1)) for i in range(7)]
    surface(P, edge_rows(st, rng))
    edge_extras(P, rng, st)
    P.spot('endA', (-0.75, 0, 0), dir=[-1, 0, 0])
    P.spot('endB', (0.75, 0, 0), dir=[1, 0, 0])
    return P


def k_edge_curve(name, inside, seed):
    """45 degrees of a path's edge on a 2 m radius (the lip line), its middle at the origin, the path at +z there.
    inside=True: the path is on the curve's inside (the lawn's edge bulges into it); False: the path is outside."""
    P, rng = Piece(name), random.Random(seed)
    R, st = 2.0, []
    for i in range(7):
        th = (-22.5 + 45 * i / 6) * PI / 180
        if inside:                                         # the centre on the path's side
            p = (R * math.sin(th), 0, R - R * math.cos(th))
            n = (-math.sin(th), 0, math.cos(th))
        else:                                              # the centre on the lawn's side
            p = (R * math.sin(th), 0, -R + R * math.cos(th))
            n = (math.sin(th), 0, math.cos(th))
        st.append((p, n))
    surface(P, edge_rows(st, rng))
    edge_extras(P, rng, st)
    for nm, (p, n), sg in (('endA', st[0], -1), ('endB', st[-1], 1)):
        P.spot(nm, p, dir=[round(sg * n[2], 3), 0, round(-sg * n[0], 3)])
    return P


def k_ruts():
    """2 m of a cart track along x: two wheel ruts 1.0 m apart (the ruts' middles at z +-0.5), their damp bottoms at
    the ground, the berms and the grassy hump between them raised (the terrain cannot be dug)."""
    P, rng = Piece('cartRuts'), random.Random(1547)
    HUMP = mix(LAWN, G_MID, 0.15)
    BERM = mix(LAWN, SOIL_FACE, 0.25)
    prof = [(-0.80, 0.006, LAWN), (-0.64, 0.026, BERM), (-0.575, 0.02, SOIL_FACE), (-0.50, 0.007, SOIL_DAMP),
            (-0.425, 0.02, SOIL_FACE), (0.0, 0.032, HUMP)]
    prof = prof + [(-o, y, c) for (o, y, c) in reversed(prof[:-1])]
    rows = []
    for i in range(6):
        x = -1.0 + 2.0 * i / 5
        end = i in (0, 5)
        row = []
        for (z, y, c) in prof:
            yy = y if (end or y < 0.01) else y * rng.uniform(0.8, 1.2)
            row.append(((x, yy, z + (0 if end else rng.uniform(-0.012, 0.012))), c))
        rows.append(row)
    surface(P, rows)
    for i in range(4):
        x = rng.uniform(-0.8, 0.8)
        blade(P, x, rng.uniform(-0.15, 0.15), rng.uniform(0.07, 0.12) + 0.04, 0.03, rng.uniform(0, 2 * PI), 0.04, 1, gcols(rng, 0.5), rng, y0=0.03)
    P.spot('endA', (-1.0, 0, 0), dir=[-1, 0, 0])
    P.spot('endB', (1.0, 0, 0), dir=[1, 0, 0])
    P.spot('rutL', (0, 0.007, -0.5))
    P.spot('rutR', (0, 0.007, 0.5))
    return P


def k_molehill(name, r, h, n, nclod, seed, band3=False):
    """A heap of fresh soil: a lumpy dome of n sides (its foot just under the ground, in the path's earth colour), dry
    crumbs on top, clods round its foot."""
    P, rng = Piece(name), random.Random(seed)
    prof = [(1.0, -0.01, mul(EARTH, 0.92)), (0.78, 0.42, SOIL_FRESH)]
    if band3:
        prof.append((0.6, 0.68, mix(SOIL_FRESH, SOIL_DRY, 0.3)))
    prof.append((0.38, 0.88, mix(SOIL_FRESH, SOIL_DRY, 0.55)))
    jit = [rng.uniform(0.92, 1.08) for _ in range(n)]
    a0 = rng.uniform(0, 2 * PI)
    rings = []
    for j, (rk, yk, c) in enumerate(prof):
        ring = []
        for k in range(n):
            a = a0 + 2 * PI * (k + 0.5 * (j % 2)) / n
            rr = r * rk * (jit[k] * (1.0 if j == 0 else rng.uniform(0.95, 1.05)))
            yy = yk * h * (1.0 if j == 0 else rng.uniform(0.95, 1.05)) if yk > 0 else yk
            ring.append(((rr * math.sin(a), yy, rr * math.cos(a)), mul(c, rng.uniform(0.94, 1.06))))
        rings.append(ring)
    top = ((rng.uniform(-0.1, 0.1) * r, h, rng.uniform(-0.1, 0.1) * r), SOIL_DRY)
    ctr = (0, h * 0.3, 0)
    for j in range(len(rings) - 1):
        A, B = rings[j], rings[j + 1]
        for k in range(n):
            k2 = (k + 1) % n
            tri(P, 'cloth', A[k][0], A[k2][0], B[k2][0], A[k][1], A[k2][1], B[k2][1], ctr, angle=88)
            tri(P, 'cloth', A[k][0], B[k2][0], B[k][0], A[k][1], B[k2][1], B[k][1], ctr, angle=88)
    L = rings[-1]
    for k in range(n):
        k2 = (k + 1) % n
        tri(P, 'cloth', L[k][0], L[k2][0], top[0], L[k][1], L[k2][1], top[1], ctr, angle=88)
    for i in range(nclod):
        a = a0 + 2 * PI * (i + rng.random() * 0.6) / nclod
        rr = r * rng.uniform(1.0, 1.35)
        clod(P, rr * math.sin(a), rr * math.cos(a), r * rng.uniform(0.07, 0.11), h * rng.uniform(0.12, 0.2), rng, mix(SOIL_FRESH, SOIL_DRY, rng.random()))
    return P


# ---------------------------------------------------------------- pebbles
def stone(P, x, z, r, h, n, rng, tone):
    """A small stone half sunk in the ground: a ring of n just under the ground, a smaller ring at 0.6 h, a top; its
    top a touch lighter, its foot darker (the AO darkens it more). 3n triangles, smooth (the crease angle 80)."""
    a0 = rng.uniform(0, 2 * PI)
    ax, az = rng.uniform(0.75, 1.0), 1.0                      # a little oblong
    rot = rng.uniform(0, PI)

    def pt(rr, a, y):
        u, v = rr * ax * math.cos(a), rr * az * math.sin(a)
        return (x + u * math.cos(rot) - v * math.sin(rot), y, z + u * math.sin(rot) + v * math.cos(rot))
    base = [pt(r * rng.uniform(0.9, 1.1), a0 + 2 * PI * k / n, -0.006) for k in range(n)]
    mid = [pt(r * 0.74 * rng.uniform(0.88, 1.08), a0 + 2 * PI * (k + 0.5) / n, h * rng.uniform(0.55, 0.68)) for k in range(n)]
    top = (x + rng.uniform(-0.2, 0.2) * r, h, z + rng.uniform(-0.2, 0.2) * r)
    cb, cm, ct = mul(tone, 0.86), tone, mix(tone, STONE_A, 0.35)
    c0 = (x, h * 0.3, z)
    for k in range(n):
        k2 = (k + 1) % n
        tri(P, 'stone', base[k], base[k2], mid[k], cb, cb, cm, c0, angle=80)
        tri(P, 'stone', base[k2], mid[k2], mid[k], cb, cm, cm, c0, angle=80)
        tri(P, 'stone', mid[k], mid[k2], top, cm, cm, ct, c0, angle=80)


def k_pebbles(name, seed, stones):
    """stones: (n sides, size) — a loose scatter of 6-10 small stones round a middle, the bigger ones in the middle."""
    P, rng = Piece(name), random.Random(seed)
    tones = [STONE_A, STONE_A, STONE_B, STONE_B, STONE_C]
    placed = []
    for i, (n, r) in enumerate(stones):
        for _ in range(40):
            d = 0.03 + 0.2 * (i / max(1, len(stones) - 1)) ** 0.8
            a = rng.uniform(0, 2 * PI)
            x, z = d * math.sin(a), d * math.cos(a)
            if all(math.hypot(x - px, z - pz) > (r + pr) * 1.15 for (px, pz, pr) in placed):
                break
        placed.append((x, z, r))
        stone(P, x, z, r, r * rng.uniform(0.55, 0.85), n, rng, mul(rng.choice(tones), rng.uniform(0.95, 1.05)))
    return P


PIECES = [
    ('grass', [k_tuft_low, k_tuft_tall, k_flowers, k_patch_wide, k_fringe]),
    ('earth', [k_edge_straight, lambda: k_edge_curve('pathEdgeCurveIn', True, 1548), lambda: k_edge_curve('pathEdgeCurveOut', False, 1549),
               k_ruts, lambda: k_molehill('molehillS', 0.13, 0.07, 7, 3, 1550), lambda: k_molehill('molehillM', 0.22, 0.12, 9, 5, 1551),
               lambda: k_molehill('molehillL', 0.36, 0.19, 10, 7, 1552, band3=True)]),
    ('pebbles', [lambda: k_pebbles('pebblesA', 1553, [(5, 0.072), (5, 0.064), (5, 0.056), (5, 0.048), (5, 0.045), (5, 0.04), (5, 0.035)]),
                 lambda: k_pebbles('pebblesB', 1554, [(4, 0.064), (4, 0.054), (4, 0.048), (4, 0.045), (4, 0.04), (4, 0.035), (4, 0.032), (4, 0.029), (4, 0.026)]),
                 lambda: k_pebbles('pebblesC', 1555, [(5, 0.096), (5, 0.067), (4, 0.051), (5, 0.048), (4, 0.042), (4, 0.035), (4, 0.032), (4, 0.027)])]),
]


# ---------------------------------------------------------------- export (kit122's packing; a colour per corner)
ANGLE = {'wood': 35, 'stone': 35, 'metal': 45, 'cloth': 50}


def b64(fmt, vals):
    return base64.b64encode(struct.pack('<%d%s' % (len(vals), fmt), *vals)).decode('ascii')


def pack_slot(s, ao):
    tris = [tuple(f) for f in s.f]
    angles = [a if a is not None else ANGLE[s.kind] for a in s.ang]
    cn = corner_normals(s.v, tris, angles)
    idx, P16, N8, C8, I = {}, [], [], [], []
    up = Vector((0, 1, 0))
    for t, ns, cs, bd in zip(tris, cn, s.vc, s.bend):
        for vi, nn, rgb in zip(t, ns, cs):
            p = s.v[vi]
            k_ = ao(p, nn)                                       # the AO with the true normal
            nb = (Vector(nn) * (1 - bd) + up * bd).normalized() if bd else Vector(nn)
            pc = tuple(max(-32767, min(32767, round(x * 2000))) for x in p)
            qc = tuple(max(-127, min(127, round(x * 127))) for x in nb)
            cc = tuple(max(0, min(255, round(ch * k_))) for ch in rgb)
            key = pc + qc + cc
            j = idx.get(key)
            if j is None:
                j = len(P16) // 3
                idx[key] = j
                P16 += pc
                N8 += qc
                C8 += cc
            I.append(j)
    n = len(P16) // 3
    assert n < 65536, s.kind
    return {'n': n, 'p': b64('h', P16), 'q': b64('b', N8), 'c': b64('B', C8), 'i': b64('H', I)}, len(tris)


def blend_piece(piece, x0, z0):
    for s in piece.s.values():
        if not s.f:
            continue
        me = bpy.data.meshes.new('%s.%s' % (piece.name, s.kind))
        me.from_pydata([gb((p[0] + x0, p[1], p[2] + z0)) for p in s.v], [], s.f)
        ca = me.color_attributes.new('Col', 'BYTE_COLOR', 'CORNER')
        k = 0
        for poly, cs in zip(me.polygons, s.vc):
            for li, c in zip(poly.loop_indices, cs):
                ca.data[li].color_srgb = (c[0] / 255, c[1] / 255, c[2] / 255, 1)
                k += 1
        ob = bpy.data.objects.new('%s.%s' % (piece.name, s.kind), me)
        ob['lba3_piece'], ob['lba3_material'] = piece.name, s.kind
        bpy.context.scene.collection.objects.link(ob)


def run():
    if BLEND:
        bpy.ops.wm.read_factory_settings(use_empty=True)
    out = {'version': 1, 'order': 'ORDER-154', 'groups': {}, 'pieces': {}}
    total, over = 0, []
    for gi, (group, fns) in enumerate(PIECES):
        out['groups'][group] = []
        for pi, fn in enumerate(fns):
            piece = fn()
            ao = ao_baker(piece)
            e = {'slots': {}, 'tris': 0}
            for kind in KINDS:
                s = piece.s[kind]
                if not s.f:
                    continue
                d, nt = pack_slot(s, ao)
                e['slots'][kind] = d
                e['tris'] += nt
            e['bounds'] = bounds(piece)
            e['colliders'] = piece.colliders
            if piece.spots:
                e['spots'] = piece.spots
            out['pieces'][piece.name] = e
            out['groups'][group].append(piece.name)
            total += e['tris']
            if e['tris'] >= LIMIT:
                over.append((piece.name, e['tris']))
            print('kit154 %-17s %4d tris  (under %d)  %s' % (piece.name, e['tris'], LIMIT, ' '.join('%s:%d' % (k, v['n']) for k, v in e['slots'].items())))
            if BLEND:
                blend_piece(piece, pi * 1.5, -gi * 2.0)
    os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
    json.dump(out, open(OUT, 'w'), separators=(',', ':'))
    print('kit154 total tris', total, 'pieces', len(out['pieces']), 'OVER', over)
    if BLEND:
        os.makedirs(os.path.dirname(os.path.abspath(BLEND)), exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(BLEND))
    if over:
        raise SystemExit('over the limit: %s' % over)


if __name__ == '__main__':
    run()
