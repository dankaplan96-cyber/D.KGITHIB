# ORDER-157 (15.12; docs/lba-maturity/KIT-157.md): ROCKS-157, Citadel's rocks that hold up close. The owner's photo (v238,
# the square's south edge by the advert column): a big rock right in front of the camera, its surface stretched and blurry.
# These pieces have no texture at all: what reads at 1.5 m is modelled (facets, strata ledges, cracks) and the AO baked into
# the vertex colours. kit153's stone family and tones (A light tops, B/C bodies, UNDER undersides and crevices), ORDER-122's
# kit rules (the four shared materials: only `stone` is used; box colliders and named spots; each piece under 600
# triangles). Nothing is placed here.
#   outcrops  outcropKnee (0.5 m), outcropWaist (1.0 m, a grass cap), outcropTall (2.4 m, over Twinsen's head)
#   cliff     cliffStraight (4 m along x, 4 m high, its face to +z), cliffCorner (an outer corner: one leg to -x, one to -z);
#             they tile: every end has the same profile, so a straight turned a quarter round meets the corner's other leg
#   ground    rockPatch (flat broken slabs lying in grass, under 150 triangles), rockLip (2 m of rock edge for a path, its
#             face to +z, the path side; it tiles along x)
# How a rock is made: strata. Each piece is one surface swept round (an outcrop) or along (a cliff, the lip) a path, in
# bands; each band has its own outline (jittered per column), so where a band sits back from the one below there is a
# ledge and where it sits out there is an overhang with a dark underside. Cracks are narrow notches (three columns 4 cm
# apart, the middle one pushed in) through one or more bands. Flat facets come from cutting planes and the jitter.
# The AO: Cycles on the GPU (OptiX, else CUDA), into a corner colour attribute, as kit153 does (its packing is reused).
#   blender -b --factory-startup -P tools/blender/kit157_poly.py -- assets/poly/kit157.json [<work .blend, outside the repo>]
import json
import math
import os
import random
import subprocess
import sys
import time

import bpy
from mathutils import Vector, noise
from mathutils.geometry import tessellate_polygon

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit122_poly import BLEND, KINDS, OUT, bounds, blend_piece  # noqa: E402
from kit153_poly import (AO_SAMPLES, TONE_A, TONE_B, UNDER, Stone, box_faces, mix, oriented, pack_slot, shade, vary)  # noqa: E402
from lbapoly import gb, hexrgb  # noqa: E402
import kit153_poly  # noqa: E402

TAG = 'kit157'

# ---------------------------------------------------------------- tones (kit153's, KIT-153.md "From screen tones to vertex colours")
# a rock's upright faces. kit153's C (#99948b) with this AO read near black-blue on shaded faces in the game (#121618 on the
# tall outcrop's face, the square, High, RTX 4060: KIT-157.md); lighter and a little warmer, so a shaded face reads like the
# town's shaded walls and a sunlit one a light warm grey
SIDE = '#b4ad9f'
TOP = TONE_B                      # ledges and tops start at B and go toward A as they face up
CRACK = shade(UNDER, 0.8)         # inside a crack (the AO darkens it further, to its floor)
ENDCAP = shade(SIDE, 0.92)        # a cliff's or lip's end face (inside a run it is against the next piece)
# AO floors (kit153's packing reads them by colour): a crack reads dark, never black; an end face is baked against the next
# piece in a run (nearly black there): alone, it must not be a black slab, so it keeps most of its colour
kit153_poly.FLOORS.update({CRACK: 0.5, ENDCAP: 0.8})
# a gentler AO than the masonry's (big rock faces under ledges went black): factor = max(0.4, 1 - 0.5 (1 - ao)^0.85)
kit153_poly.AO_STRENGTH, kit153_poly.AO_FLOOR = 0.5, 0.4
# the grass cap: kit154's on-screen lawn tones turned into vertex colours the same way (kit154_poly.py, LIGHT)
LIGHT = (0.919, 0.897, 0.876)


def _lin(c):
    c = c / 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _srgb(x):
    x = max(0.0, min(1.0, x))
    return 255 * (x * 12.92 if x <= 0.0031308 else 1.055 * x ** (1 / 2.4) - 0.055)


def vtx(h):
    return '#%02x%02x%02x' % tuple(round(_srgb(_lin(c) / k)) for c, k in zip(hexrgb(h), LIGHT))


LAWN, LAWN_L = vtx('#586d44'), vtx('#647a4a')
TURF_EDGE, SOIL_FACE = vtx('#46552f'), vtx('#5a4230')


# ---------------------------------------------------------------- a mesh under construction
class Mesh:
    def __init__(self):
        self.v, self.f, self.c, self.key = [], [], [], {}

    def vert(self, p):
        k = (round(p[0], 4), round(p[1], 4), round(p[2], 4))
        if k not in self.key:
            self.key[k] = len(self.v)
            self.v.append(Vector(p))
        return self.key[k]

    def face(self, idx, col):
        out = []
        for i in idx:
            if i not in out:
                out.append(i)
        if len(out) < 3 or newell([self.v[i] for i in out]).length < 1e-6:
            return
        self.f.append(out)
        self.c.append(col)

    def into(self, slot):
        slot.add([tuple(p) for p in self.v], self.f, '#ff00ff', None, self.c)


def newell(P):
    n = Vector((0, 0, 0))
    for i in range(len(P)):
        a, b = P[i], P[(i + 1) % len(P)]
        n += Vector(((a.y - b.y) * (a.z + b.z), (a.z - b.z) * (a.x + b.x), (a.x - b.x) * (a.y + b.y)))
    return n


def rock_col(rng, n, c, band, foot=0.0, crack=False):
    """A face's colour from its normal: tops and ledges toward A, upright faces the band's tone, undersides toward UNDER;
    a crack's walls CRACK; within `foot` metres of the ground darker toward UNDER."""
    n = n.normalized() if n.length > 1e-9 else Vector((0, 1, 0))
    up = n.y
    if crack:
        return CRACK
    elif up > 0.55:
        col = mix(shade(TOP, band[1]), TONE_A, min(1.0, (up - 0.55) / 0.4) * 0.8)
    elif up < -0.3:
        col = mix(band[0], UNDER, 0.2 + 0.4 * min(1.0, (-up - 0.3) / 0.5))
    else:
        col = band[0]
    if foot and c.y < foot:
        col = mix(col, UNDER, 0.45 * (1 - max(0.0, c.y) / foot))
    return vary(rng, col, 0.035 if up > 0.55 else 0.055)   # (upright facets differ more, so each reads as its own plane)


def bands_of(rng, k):
    """Each stratum its own shade of the family (a band slightly lighter, the next slightly darker)."""
    return [(vary(rng, shade(SIDE, 1.04 if i % 2 else 0.96), 0.03), rng.uniform(0.96, 1.04)) for i in range(k)]


def grid(M, G, closed, colfn):
    """Quads between rows G[r] (lists of vertex indices, one per column); colfn(r, c, normal, centre) -> colour."""
    nc = len(G[0])
    for r in range(len(G) - 1):
        for c in range(nc if closed else nc - 1):
            c1 = (c + 1) % nc
            q = [G[r][c], G[r][c1], G[r + 1][c1], G[r + 1][c]]
            P = [M.v[i] for i in q]
            M.face(q, colfn(r, c, newell(P), sum(P, Vector((0, 0, 0))) / 4))


def cap(M, ring, inside, col):
    """A polygon over the vertex indices `ring`, tessellated, each triangle facing away from `inside`."""
    P = [M.v[i] for i in ring]
    tris = [[ring[i] for i in t] for t in tessellate_polygon([P])]
    for f in oriented([tuple(p) for p in M.v], tris, inside):
        M.face(f, col)


# ---------------------------------------------------------------- outcrops
def k_outcrop(name, seed, rx, rz, H, ncol, cracks, grass=False, sink=0.08, taper=0.22, planes=4):
    """An outcrop: bands H[k]..H[k+1] (H[0] = 0) round an outline rx x rz (half sizes); each band has its own outline
    (shrinking upward by `taper`, jittered per column), so the bands step back into ledges or stand out over a dark
    underside. `cracks` narrow cracks through some bands. grass: a turf cap with an overhanging edge."""
    P = Stone(name)
    rng = random.Random(seed)
    off = Vector((rng.uniform(-50, 50), rng.uniform(-50, 50), rng.uniform(-50, 50)))
    K = len(H) - 1
    rmean = (rx + rz) / 2
    # the columns: angles round the outline; each crack is three columns 4 cm apart, the middle one pushed in
    base = [2 * math.pi * (i + rng.uniform(-0.25, 0.25)) / ncol for i in range(ncol)]
    at = rng.sample(range(ncol), cracks)
    cols = []   # (angle, crack: None or (k0, k1, depth m), jitter source column)
    for i, a in enumerate(base):
        cols.append((a, None, i))
        if i in at:
            b = base[(i + 1) % ncol] + (2 * math.pi if i == ncol - 1 else 0)
            am, d = (a + b) / 2, 0.04 / rmean
            k0 = rng.randrange(0, max(1, K - 1))
            ck = (k0, min(K - 1, k0 + rng.randrange(1, 3)), rng.uniform(0.09, 0.14) * (rmean ** 0.5))
            cols += [(am - d, None, i), (am, ck, i), (am + d, None, i)]
    nc = len(cols)
    # cutting planes: some shared by every band (the rock's big flat sides), two of each band's own (its blocks' facets)
    cutg = [(rng.uniform(0, 2 * math.pi), rng.uniform(0.84, 0.94)) for _ in range(planes)]
    cutk = [[(rng.uniform(0, 2 * math.pi), rng.uniform(0.8, 0.92)) for _ in range(2)] for _ in range(K)]

    def outline(a, k):
        d = Vector((math.cos(a), 0, -math.sin(a)))
        r = 1 + 0.13 * noise.noise(d * 1.3 + off) + 0.07 * noise.noise(d * 2.9 + off + Vector((k * 3.1, 0, 0)))
        for (phi, h) in cutg + cutk[k]:
            cs = math.cos(a - phi)
            if cs > 1e-3:
                r = min(r, h / cs)
        return Vector((d.x * rx * r, 0, d.z * rz * r))

    O = [[outline(a, k) for a, _, _ in cols] for k in range(K)]
    # each band a little off the one below (not a stack of rings round one axis)
    shift = [Vector((rng.uniform(-0.07, 0.07) * rx, 0, rng.uniform(-0.07, 0.07) * rz)) if k else Vector((0, 0, 0)) for k in range(K)]
    tx, tz = rng.uniform(-0.14, 0.14), rng.uniform(-0.14, 0.14)   # the strata's tilt (m per m)
    J = [[rng.uniform(-0.1, 0.05) for _ in range(ncol)] for _ in range(K)]
    # the joint between band k-1 and k rises and falls along the outline (per source column)
    BJ = [[rng.uniform(-1, 1) * min(0.08, 0.3 * min(H[k] - H[k - 1], H[k + 1] - H[k])) if 0 < k < K else 0.0 for _ in range(ncol)] for k in range(K + 1)]
    bands = bands_of(rng, K)
    M = Mesh()
    rows, rowband = [], []

    def row(k, y, f, yb=None, dy=0.0, bulge=0.0, bottom=False):
        R = []
        for (a, ck, src), o in zip(cols, O[k]):
            s = (1 - taper * k / K) * (1 + J[k][src]) * f + (rng.uniform(-bulge, bulge) if bulge else 0.0)
            p = o * s + shift[k]
            # (a crack runs through its bands and on into the foot of the band above, so its top end is a notch in that
            # band's ledge, not a wedge standing out of it)
            if ck and (ck[0] <= k <= ck[1] or (bottom and k == ck[1] + 1)):
                p -= o.normalized() * ck[2]
            yy = y + (yb(src) if yb else 0.0) + tx * p.x + tz * p.z + (rng.uniform(-dy, dy) if dy else 0.0)
            R.append(M.vert((p.x, yy, p.z)))
        rows.append(R)
        rowband.append(k)

    for k in range(K):
        y0, y1 = H[k], H[k + 1]
        bh = y1 - y0
        if k == 0:
            row(0, -sink, 1.05)
        else:
            row(k, y0 + 0.01, 0.93, lambda s, k=k: BJ[k][s], 0.01, bottom=True)
        if bh > 0.4:   # a belly: the band's face broken in two facets, bulging or hollow
            row(k, (y0 + y1) / 2, 1.0, lambda s, k=k: (BJ[k][s] + BJ[k + 1][s]) / 2, 0.06 * bh, 0.045)
        row(k, y1 - min(0.05, 0.15 * bh), 0.97, lambda s, k=k: BJ[k + 1][s], 0.01)
    top = H[-1]
    ytop = max(M.v[i].y for i in rows[-1])
    cr = 0.6
    c0 = sum((M.v[i] for i in rows[-1]), Vector((0, 0, 0))) / nc

    def ring(f, y, k=K - 1):
        R = []
        for i in rows[nrock - 1]:   # (each ring scaled from the rock's top edge)
            p = c0 + (M.v[i] - c0) * f
            R.append(M.vert((p.x, y + 0.6 * (p.y - top) + rng.uniform(-0.012, 0.012), p.z)))
        rows.append(R)
        rowband.append(k)

    nrock = len(rows)
    if grass:
        ring(1.035, top + 0.025)   # the turf's overhanging edge
        ring(0.99, top + 0.075)
        ring(cr, top + 0.11)
    else:
        ring(0.82, top + 0.03)
        ring(cr * 0.75, top + 0.07)
    foot = min(0.35, 0.3 * H[-1])

    def colfn(r, c, n, ctr):
        k = rowband[r]
        if grass and r >= nrock - 1:
            return vary(rng, SOIL_FACE if r == nrock - 1 else TURF_EDGE if r == nrock else LAWN, 0.04)
        cc = cols[c][1] or cols[(c + 1) % nc][1]
        crack = bool(cc) and cc[0] <= k <= cc[1] and r < nrock - 1
        return rock_col(rng, n, ctr, bands[k], foot, crack)
    grid(M, rows, True, colfn)
    # the centre
    last = rows[-1]
    ctr = sum((M.v[i] for i in last), Vector((0, 0, 0))) / nc
    ci = M.vert((ctr.x, max(M.v[i].y for i in last) + (0.035 if grass else 0.04), ctr.z))
    for c in range(nc):
        f = [last[c], last[(c + 1) % nc], ci]
        n = newell([M.v[i] for i in f])
        if n.y < 0:
            f = f[::-1]
        M.face(f, vary(rng, LAWN_L if grass else mix(TOP, TONE_A, 0.7), 0.04))
    M.into(P.stone)
    # colliders: one box per band (its outline's extent, a little inside), the spot on the top
    for k in range(K):
        pts = [M.v[i] for r, R in enumerate(rows[:nrock]) if rowband[r] == k for i in R]
        xs, zs = [p.x for p in pts], [p.z for p in pts]
        y0 = 0.0 if k == 0 else H[k]
        P.col((max(xs) + min(xs)) / 2, y0, (max(zs) + min(zs)) / 2, (max(xs) - min(xs)) * 0.86, H[k + 1] - y0, (max(zs) - min(zs)) * 0.86)
    P.spot('top', (ctr.x, ytop + (0.11 if grass else 0.04), ctr.z))
    return P


# ---------------------------------------------------------------- swept rock (the cliff, the lip)
def sweep_rock(P, M, path, rows, cracks, bands, foot, back_clamp=None):
    """A rock surface swept along `path` (columns: point (x, z), normal (x, z)); rows: a list of (band, fn(c) -> (off, y))
    from the ground at the front, up, over the top and down the back. cracks {column: (row0, row1, push m, drop m)}:
    the rows r0..r1 at that column pushed back along the normal (front rows) or dropped (top rows, `drop`). back_clamp
    (an outer corner): points pulled back no further than that corner's inner L. Returns the rows of vertex indices."""
    rng = random.Random(len(path) * 7919 + len(rows))
    G = []
    for r, (k, fn) in enumerate(rows):
        R = []
        for c, (p, n) in enumerate(path):
            off, y = fn(c)
            if c in cracks and cracks[c][0] <= r <= cracks[c][1]:
                off -= cracks[c][2]
                y -= cracks[c][3]
            x, z = p[0] + n[0] * off, p[1] + n[1] * off
            if back_clamp is not None and off < -0.5:
                x, z = min(x, back_clamp), min(z, back_clamp)
            R.append(M.vert((x, y, z)))
        G.append(R)

    def colfn(r, c, n, ctr):
        cc = c if c in cracks else c + 1 if c + 1 in cracks else None
        crack = cc is not None and cracks[cc][0] <= r < cracks[cc][1]
        return rock_col(rng, n, ctr, bands[rows[r][0]], foot, crack)
    grid(M, G, False, colfn)
    # the two ends: the profile as a polygon (inside them, a neighbour in a run; alone, a cut face)
    for c, inward in ((0, 1), (len(path) - 1, -1)):
        ring = [G[r][c] for r in range(len(G))]
        q = path[c][0]
        t = Vector((path[c + inward][0][0] - q[0], 0, path[c + inward][0][1] - q[1])).normalized()
        ctr = sum((M.v[i] for i in ring), Vector((0, 0, 0))) / len(ring)
        cap(M, ring, tuple(ctr + t * 0.5), ENDCAP)
    return G


# the cliff's strata: the band tops (ends), each band's base offset (a batter: the face steps back as it climbs)
CL_H = [0.0, 0.75, 1.6, 2.45, 3.3, 4.0]
CL_B = [0.10, 0.0, -0.11, -0.2, -0.3]
CL_D = 1.6     # the cliff's depth (its back on z -1.6)
_er = random.Random(1570)
CL_END = {'h': [0.0] + [_er.uniform(-0.07, 0.07) for _ in range(4)] + [0.0], 'j': [_er.uniform(-0.05, 0.05) for _ in range(5)]}


def cliff_rows(rng, ncol, ends):
    """The cliff's rows: per column jitter, the end columns (ends) given CL_END's values so every end has one profile."""
    hj = [[CL_END['h'][k] if c in ends else (rng.uniform(-0.1, 0.1) if 0 < k < 5 else 0.0) for c in range(ncol)] for k in range(6)]
    jj = [[CL_END['j'][k] if c in ends else rng.uniform(-0.11, 0.07) for c in range(ncol)] for k in range(5)]
    yt = [CL_END['h'][5] if c in ends else rng.uniform(-0.04, 0.06) for c in range(ncol)]
    rows = []
    for k in range(5):
        bot = (lambda c, k=k: (CL_B[k] + jj[k][c] + 0.08, -0.1)) if k == 0 else (lambda c, k=k: (CL_B[k] + jj[k][c] - 0.07, CL_H[k] + hj[k][c] + 0.015))
        rows.append((k, bot))
        if k == 0:   # the foot flares out into the ground, then the face rises
            rows.append((0, lambda c: (CL_B[0] + jj[0][c] + 0.02, 0.22)))
        if CL_H[k + 1] - CL_H[k] > 0.8:
            rows.append((k, lambda c, k=k: (CL_B[k] + jj[k][c] + 0.035 * ((c * 37) % 5 - 2) / 2, (CL_H[k] + CL_H[k + 1]) / 2 + (hj[k][c] + hj[k + 1][c]) / 2)))
        rows.append((k, lambda c, k=k: (CL_B[k] + jj[k][c] + 0.03, CL_H[k + 1] + hj[k + 1][c] - 0.03)))
    rows.append((4, lambda c: (CL_B[4] + jj[4][c] - 0.12, 4.02 + yt[c])))                       # the top's rounded lip
    rows.append((4, lambda c: (-0.8, 4.04 + yt[c] * 1.5)))                                        # the top
    rows.append((4, lambda c: (-CL_D, 4.0)))                                                      # the top's back edge
    rows.append((4, lambda c: (-CL_D, -0.1)))                                                     # the back, into the ground
    return rows


def crack_cols(rng, path, picks, rows, nfront):
    """Insert the cracks: at each pick (a column index), two more columns 4 cm either side; returns path, cracks."""
    out, cracks = [], {}
    for c, pn in enumerate(path):
        out.append(pn)
        if c in picks:
            (p, n), (p1, n1) = pn, path[c + 1]
            for f, mid in ((0.5 - 0.04 / math.dist(p, p1), False), (0.5, True), (0.5 + 0.04 / math.dist(p, p1), False)):
                q = (p[0] + (p1[0] - p[0]) * f, p[1] + (p1[1] - p[1]) * f)
                out.append((q, n))
                if mid:
                    r0 = rng.randrange(0, nfront - 4)
                    cracks[len(out) - 1] = (r0, min(nfront - 1, r0 + rng.randrange(3, 6)), rng.uniform(0.18, 0.3), 0.0)
    return out, cracks


def k_cliff_straight():
    """A straight cliff segment: 4 m along x (x -2..2), 4 m high, its face to +z, its back on z -1.6. Five strata, each
    stepped back from the one below with ledges between, two cracks, a darker flared foot. Tiles along x."""
    P = Stone('cliffStraight')
    rng = random.Random(1571)
    n = 11
    path = [((-2 + 4 * i / (n - 1), 0.0), (0.0, 1.0)) for i in range(n)]
    rows = cliff_rows(rng, n, {0, n - 1})
    path2, cracks = crack_cols(rng, path, rng.sample(range(1, n - 2), 2), rows, len(rows) - 4)
    src = map_src(path, path2)   # (the jitter tables were made per column of `path`: map the new columns back)
    rows2 = [(k, (lambda fn: lambda c: fn(src[c]))(fn)) for k, fn in rows]
    M = Mesh()
    sweep_rock(P, M, path2, rows2, cracks, bands_of(rng, 5), foot=0.75)
    M.into(P.stone)
    P.neighbours = [(-4.0, 0, 0), (4.0, 0, 0)]
    P.col(0, 0, -0.75, 4.0, 4.0, 1.5)
    P.spot('endA', (-2, 0, 0), dir=[-1, 0, 0])
    P.spot('endB', (2, 0, 0), dir=[1, 0, 0])
    P.spot('top', (0, 4.05, -0.8))
    return P


def map_src(path, path2):
    """For each column of path2, the column of path whose jitter it takes (an inserted crack column: the one before)."""
    out, j = [], -1
    for (p, n) in path2:
        if j + 1 < len(path) and path[j + 1][0] == p:
            j += 1
        out.append(max(0, j))
    return out


def k_cliff_corner():
    """An outer corner of the cliff: one leg along x from x -2 (face +z), round a 0.8 m bend, one leg down to z -2 (face
    +x); the rock in x < 0, z < 0, its back an L at -1.6. Its two ends have the straight's end profile: a straight on its
    own (x -2) end, and a straight turned a quarter round (ry +90 degrees, so its face looks to +x) on its z -2 end."""
    P = Stone('cliffCorner')
    rng = random.Random(1572)
    R = 0.8
    path = [((x, 0.0), (0.0, 1.0)) for x in (-2.0, -1.4, -0.8)]
    for i in (1, 2, 3):
        a = math.pi / 2 * i / 4
        path.append(((-R + R * math.sin(a), -R + R * math.cos(a)), (math.sin(a), math.cos(a))))
    path += [((0.0, z), (1.0, 0.0)) for z in (-0.8, -1.4, -2.0)]
    n = len(path)
    rows = cliff_rows(rng, n, {0, n - 1})
    path2, cracks = crack_cols(rng, path, [1, 6], rows, len(rows) - 4)
    src = map_src(path, path2)
    rows2 = [(k, (lambda fn: lambda c: fn(src[c]))(fn)) for k, fn in rows]
    M = Mesh()
    sweep_rock(P, M, path2, rows2, cracks, bands_of(rng, 5), foot=0.75, back_clamp=-CL_D)
    M.into(P.stone)
    P.occ = [(-6.0, -2.0, 0.0, 4.0, -CL_D, 0.0), (-CL_D, 0.0, 0.0, 4.0, -6.0, -2.0)]   # (the straights that go on from its ends)
    P.col(-1.0, 0, -0.8, 2.0, 4.0, 1.6)
    P.col(-0.8, 0, -1.8, 1.6, 4.0, 0.4)
    P.spot('endA', (-2, 0, 0), dir=[-1, 0, 0])
    P.spot('endB', (0, 0, -2), dir=[0, 0, -1])
    P.spot('top', (-0.8, 4.05, -0.8))
    return P


# ---------------------------------------------------------------- the ground pieces
_lr = random.Random(1575)
LIP_END = [_lr.uniform(-0.02, 0.02) for _ in range(8)]


def k_rock_lip():
    """A rock edge for a path: 2 m along x, its face to +z (the path), 0.29 high above the ground, its top back to z -0.38
    and its back sloping into the grass at z -0.6; two cracks through it, so it reads as three stones. Tiles along x."""
    P = Stone('rockLip')
    rng = random.Random(1576)
    n = 13
    path = [((-1 + 2 * i / (n - 1), 0.0), (0.0, 1.0)) for i in range(n)]
    ends = {0, n - 1}
    J = [[LIP_END[r] if c in ends else rng.uniform(-0.03, 0.03) for c in range(n)] for r in range(8)]
    Y = [[0.0 if c in ends else rng.uniform(-0.02, 0.02) for c in range(n)] for r in range(8)]
    prof = [(0, 0.05, -0.06), (0, 0.03, 0.12), (1, -0.01, 0.15), (1, -0.02, 0.25), (1, -0.07, 0.29), (1, -0.22, 0.3), (1, -0.38, 0.27), (1, -0.6, -0.04)]
    rows = [(k, (lambda r, o, y: lambda c: (o + J[r][c], y + Y[r][c] * (0 if r in (0, 7) else 1)))(r, o, y)) for r, (k, o, y) in enumerate(prof)]
    picks = [4, 8]
    path2 = []
    cracks = {}
    for c, pn in enumerate(path):
        path2.append(pn)
        if c in picks:
            (p, nn), (p1, _) = pn, path[c + 1]
            for f, mid in ((0.42, False), (0.5, True), (0.58, False)):
                path2.append(((p[0] + (p1[0] - p[0]) * f, 0.0), nn))
                if mid:
                    cracks[len(path2) - 1] = (1, 6, 0.0, 0.0)
    src = map_src(path, path2)
    # a crack runs down the face (pushed back) and across the top (dropped)
    rows2 = []
    for r, (k, fn) in enumerate(rows):
        def g(c, fn=fn, r=r):
            o, y = fn(src[c])
            if c in cracks:
                if r <= 4:
                    o -= 0.09
                else:
                    y -= 0.08
            return o, y
        rows2.append((k, g))
    cr2 = {c: (1, 6, 0.0, 0.0) for c in cracks}
    M = Mesh()
    sweep_rock(P, M, path2, rows2, cr2, bands_of(rng, 2), foot=0.1)
    M.into(P.stone)
    P.neighbours = [(-2.0, 0, 0), (2.0, 0, 0)]
    P.col(0, 0, -0.25, 2.0, 0.28, 0.6)
    P.spot('endA', (-1, 0, 0), dir=[-1, 0, 0])
    P.spot('endB', (1, 0, 0), dir=[1, 0, 0])
    P.spot('path', (0, 0, 0.3), dir=[0, 0, 1])
    return P


def clip(poly, a, b, c):
    """Sutherland-Hodgman: the part of poly (x, z) where a x + b z <= c."""
    out = []
    for i in range(len(poly)):
        p, q = poly[i], poly[(i + 1) % len(poly)]
        fp, fq = a * p[0] + b * p[1] - c, a * q[0] + b * q[1] - c
        if fp <= 0:
            out.append(p)
        if (fp <= 0) != (fq <= 0):
            t = fp / (fp - fq)
            out.append((p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t))
    return out


def k_rock_patch():
    """A flat rock patch in grass: an outline 1.7 x 1.2 m broken in three slabs by two cracks (2-3 cm of grass between
    them), each slab 6-10 cm above the ground, its top tilted a little, its edge chamfered, its foot sunk in the grass."""
    P = Stone('rockPatch')
    rng = random.Random(1577)
    off = Vector((rng.uniform(-50, 50), 0, rng.uniform(-50, 50)))
    N = 14
    ell = []
    for i in range(N):
        a = 2 * math.pi * (i + rng.uniform(-0.2, 0.2)) / N
        r = 1 + 0.12 * noise.noise(Vector((math.cos(a), 0, math.sin(a))) * 1.4 + off)
        ell.append((0.85 * r * math.cos(a), -0.6 * r * math.sin(a)))
    cuts = [(1.0, 0.25, -0.3), (1.0, -0.3, 0.32)]   # x + k z = c: the two cracks
    slabs = [clip(ell, cuts[0][0], cuts[0][1], cuts[0][2]),
             clip(clip(ell, -cuts[0][0], -cuts[0][1], -cuts[0][2]), cuts[1][0], cuts[1][1], cuts[1][2]),
             clip(ell, -cuts[1][0], -cuts[1][1], -cuts[1][2])]
    M = Mesh()
    bands = bands_of(rng, 3)
    for si, poly in enumerate(slabs):
        cx = sum(p[0] for p in poly) / len(poly)
        cz = sum(p[1] for p in poly) / len(poly)
        # the slab stands 1.2 cm inside its cut (a 2.4 cm crack of grass) and off its outline's points that crowd
        pts = []
        for (x, z) in poly:
            d = math.hypot(x - cx, z - cz)
            k = max(0.0, (d - 0.012) / d)
            q = (cx + (x - cx) * k, cz + (z - cz) * k)
            if not pts or math.dist(q, pts[-1]) > 0.06:
                pts.append(q)
        if math.dist(pts[0], pts[-1]) < 0.06:
            pts.pop()
        h = rng.uniform(0.06, 0.1)
        tx, tz = rng.uniform(-0.03, 0.03), rng.uniform(-0.03, 0.03)
        # (the loop runs so that each quad faces out: (x, z) with z = -sin: clockwise seen from above)
        if sum((pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1]) for i in range(len(pts))) > 0:
            pts = pts[::-1]
        rows = []
        for (f, y) in ((1.03, -0.05), (1.0, h - 0.025), (0.9, h)):
            rows.append([M.vert((cx + (x - cx) * f, y + (0 if y < 0 else tx * (x - cx) + tz * (z - cz) + rng.uniform(-0.006, 0.006)), cz + (z - cz) * f)) for (x, z) in pts])
        grid(M, rows, True, lambda r, c, n, ctr, si=si: rock_col(rng, n, ctr, bands[si], 0.0, False))
        top = rows[-1]
        ci = M.vert((cx, h + 0.008, cz))
        for c in range(len(top)):
            f = [top[c], top[(c + 1) % len(top)], ci]
            if newell([M.v[i] for i in f]).y < 0:
                f = f[::-1]
            M.face(f, vary(rng, mix(TOP, TONE_A, 0.55), 0.04))
    M.into(P.stone)
    xs, zs = [p.x for p in M.v], [p.z for p in M.v]
    P.col((max(xs) + min(xs)) / 2, 0, (max(zs) + min(zs)) / 2, max(xs) - min(xs), 0.08, max(zs) - min(zs))
    P.spot('centre', (0, 0.08, 0))
    return P


PIECES = [
    ('outcrops', [lambda: k_outcrop('outcropKnee', 1581, 0.48, 0.38, [0.0, 0.26, 0.5], 10, 1, planes=3),
                  lambda: k_outcrop('outcropWaist', 1582, 0.8, 0.62, [0.0, 0.42, 0.78, 1.0], 12, 2, grass=True),
                  lambda: k_outcrop('outcropTall', 1584, 1.3, 1.0, [0.0, 0.7, 1.05, 1.75, 2.1, 2.4], 13, 2, taper=0.3)]),
    ('cliff', [k_cliff_straight, k_cliff_corner]),
    ('ground', [k_rock_patch, k_rock_lip]),
]
LIMIT = {'rockPatch': 150}

# ---------------------------------------------------------------- the AO bake (kit153's, on the GPU)
AO_DIST = 0.5
PITCH = 18.0


def gpu_setup(scene):
    scene.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    used = None
    # (OPTIX-2012: LBA3_CYCLES_DEVICE=CPU forces the CPU, for timing; a machine with no OptiX or CUDA falls back to it)
    for kind in (() if os.environ.get('LBA3_CYCLES_DEVICE', '').upper() == 'CPU' else ('OPTIX', 'CUDA')):
        try:
            prefs.compute_device_type = kind
        except TypeError:
            continue
        (prefs.refresh_devices if hasattr(prefs, 'refresh_devices') else prefs.get_devices)()
        devs = [d for d in prefs.devices if d.type == kind]
        if devs:
            for d in prefs.devices:
                d.use = d.type == kind
            used = (kind, [d.name for d in devs])
            break
    if used:
        scene.cycles.device = 'GPU'
    else:   # (OPTIX-2012: no OptiX or CUDA here, or the CPU asked for: the same bake on the CPU, only slower)
        scene.cycles.device = 'CPU'
        used = ('CPU', [])
        print('kit157 CYCLES: no OptiX or CUDA device in use, baking on the CPU')
    print('%s CYCLES compute_device_type=%s scene.cycles.device=%s devices in use: %s' % (TAG, prefs.compute_device_type, scene.cycles.device, ['%s (%s)' % (d.name, d.type) for d in prefs.devices if d.use]))
    print('%s CYCLES every device seen: %s' % (TAG, ['%s (%s) use=%s' % (d.name, d.type, d.use) for d in prefs.devices]))
    return used


def smi(label):
    try:
        r = subprocess.run(['nvidia-smi', '--query-gpu=name,utilization.gpu,memory.used', '--format=csv,noheader'], capture_output=True, text=True, timeout=20)
        print('%s nvidia-smi (%s) gpu: %s' % (TAG, label, r.stdout.strip()))
    except Exception as e:   # noqa: BLE001
        print('%s nvidia-smi (%s) not run: %s' % (TAG, label, e))


def bake_ao(pieces):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    used = gpu_setup(scene)
    world = bpy.data.worlds.new(TAG)
    scene.world = world
    world.light_settings.distance = AO_DIST
    scene.cycles.samples = AO_SAMPLES
    scene.cycles.use_adaptive_sampling = False
    scene.cycles.use_denoising = False
    V, F, OV, OF, where = [], [], [], [], []
    for n, P in enumerate(pieces):
        ox, oz = (n % 4) * PITCH, (n // 4) * PITCH
        mine = []
        for kind in KINDS:
            s = P.s[kind]
            for fi, f in enumerate(s.f):
                o = len(V)
                pts = [Vector(s.v[i]) for i in f]
                c = sum(pts, Vector((0, 0, 0))) / len(pts)
                pts = [p + (c - p).normalized() * min(0.004, 0.25 * (c - p).length) if (c - p).length > 1e-9 else p for p in pts]
                V += [gb((p.x + ox, p.y, p.z + oz)) for p in pts]
                F.append(list(range(o, o + len(f))))
                where.append((P.name, kind, fi))
                mine.append([s.v[i] for i in f])
        for (dx, dy, dz) in P.neighbours:
            for f in mine:
                o = len(OV)
                OV += [gb((p[0] + ox + dx, p[1] + dy, p[2] + oz + dz)) for p in f]
                OF.append(list(range(o, o + len(f))))
        for b in list(P.occ) + ([(-7.0, 7.0, -1.0, 0.0, -7.0, 7.0)] if P.floor else []):
            v, fs = box_faces(b)
            o = len(OV)
            OV += [gb((p[0] + ox, p[1], p[2] + oz)) for p in v]
            OF += [[i + o for i in f] for f in fs]
    for name, quad, floor in (('probe open top', [(-0.5, 0.1, -0.5), (-0.5, 0.1, 0.5), (0.5, 0.1, 0.5), (0.5, 0.1, -0.5)], False),
                              ('probe upright on a floor', [(-0.5, 0.0, 0.0), (0.5, 0.0, 0.0), (0.5, 1.0, 0.0), (-0.5, 1.0, 0.0)], True)):
        ox, oz = -40.0, -40.0 - (20.0 if floor else 0.0)
        o = len(V)
        V += [gb((p[0] + ox, p[1], p[2] + oz)) for p in quad]
        F.append(list(range(o, o + 4)))
        where.append(('_probe', name, 0))
        if floor:
            v, fs = box_faces((-5.0, 5.0, -1.0, 0.0, -5.0, 5.0))
            o = len(OV)
            OV += [gb((p[0] + ox, p[1], p[2] + oz)) for p in v]
            OF += [[i + o for i in f] for f in fs]
    me = bpy.data.meshes.new(TAG + '.bake')
    me.from_pydata(V, [], F)
    ob = bpy.data.objects.new(TAG + '.bake', me)
    scene.collection.objects.link(ob)
    ome = bpy.data.meshes.new(TAG + '.occluders')
    ome.from_pydata(OV, [], OF)
    scene.collection.objects.link(bpy.data.objects.new(TAG + '.occluders', ome))
    attr = me.color_attributes.new('AO', 'FLOAT_COLOR', 'CORNER')
    for d in attr.data:
        d.color = (1, 0, 1, 1)
    me.color_attributes.active_color = attr
    me.color_attributes.render_color_index = 0
    for o in scene.objects:
        o.select_set(False)
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    scene.render.bake.target = 'VERTEX_COLORS'
    smi('before the bake')
    t0 = time.time()
    r = bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    dt = time.time() - t0
    smi('after the bake')
    print('%s BAKE AO %s: %d faces, %d corners, %d occluder faces, %d samples, distance %.2f m, on %s %s, %.1f s' % (TAG, r, len(F), len(attr.data), len(OF), AO_SAMPLES, AO_DIST, used[0], used[1], dt))
    raw = [tuple(d.color) for d in attr.data]
    unwritten = sum(1 for c in raw if abs(c[0] - 1) < 1e-4 and c[1] < 1e-4 and abs(c[2] - 1) < 1e-4)
    vals = sorted(c[0] for c in raw)
    print('%s BAKE corners not written: %d; ao min %.3f, 5%% %.3f, median %.3f, 95%% %.3f, max %.3f' % (TAG, unwritten, vals[0], vals[len(vals) // 20], vals[len(vals) // 2], vals[len(vals) * 19 // 20], vals[-1]))
    if unwritten:
        raise RuntimeError('kit157: the bake left %d corners unwritten' % unwritten)
    out = {}
    for poly, (name, kind, fi) in zip(me.polygons, where):
        out.setdefault(name, {}).setdefault(kind, []).append([max(0.0, min(1.0, (raw[li][0] + raw[li][1] + raw[li][2]) / 3)) for li in poly.loop_indices])
    for kind, faces in out.pop('_probe').items():
        print('%s BAKE %s: corners %s' % (TAG, kind, ' '.join('%.3f' % a for a in faces[0])))
    return out, used


def run157():
    groups = [(g, [fn() for fn in fns]) for g, fns in PIECES]
    pieces = [P for _, ps in groups for P in ps]
    ao, used = bake_ao(pieces)
    out = {'version': 1, 'order': 'ORDER-157', 'groups': {}, 'pieces': {}}
    total, over = 0, []
    for group, ps in groups:
        out['groups'][group] = []
        for P in ps:
            e = {'slots': {}, 'tris': 0}
            for kind, s in P.s.items():
                if not s.f:
                    continue
                d, nt = pack_slot(s, ao[P.name][kind])
                e['slots'][kind] = d
                e['tris'] += nt
            e['bounds'] = bounds(P)
            e['colliders'] = P.colliders
            if P.spots:
                e['spots'] = P.spots
            out['pieces'][P.name] = e
            out['groups'][group].append(P.name)
            total += e['tris']
            lim = LIMIT.get(P.name, 600)
            if e['tris'] >= lim:
                over.append((P.name, e['tris'], lim))
            print('%s %-14s %4d tris  %d colliders  bounds %s  %s' % (TAG, P.name, e['tris'], len(P.colliders), e['bounds'], ' '.join('%s:%d' % (k, v['n']) for k, v in e['slots'].items())))
    os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
    json.dump(out, open(OUT, 'w'), separators=(',', ':'))
    print(TAG, 'total tris', total, 'pieces', len(out['pieces']), 'OVER', over, 'AO baked on', used)
    if BLEND:
        for gi, (group, ps) in enumerate(groups):
            x = 0.0
            for P in ps:
                b = bounds(P)
                blend_piece(P, x - b[0], 300.0 - gi * 8.0)
                x += b[3] - b[0] + 1.0
        os.makedirs(os.path.dirname(os.path.abspath(BLEND)), exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(BLEND))
    if over:
        raise RuntimeError('kit157: over the limit: %s' % over)


if __name__ == '__main__':
    run157()
