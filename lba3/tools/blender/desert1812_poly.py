# DESERT-1812 phase 1b (18.12; docs/lba-maturity/DESERT-1812-TEMPLE.md): the Temple of Bù's entrance as a hero piece, our own
# design in Desert Island's language (peach and sand stone, a red band, teal trim, eight-sided shafts, dome caps), for
# Temple-Park's south end. The owner: "It should be magnificent!" A sheet first (captures/desert-1812/temple-sheet.jpg):
# nothing is placed in the world here.
#   buTemple    a wide stair of 12 steps (0.2 m) between two cheeks with domed newels up to a terrace 2.5 m up; two
#               domed pylons at the terrace's ends (13 m, from the forecourt); four tall eight-sided columns (red band,
#               teal capital) carrying an entablature (architrave, red frieze, pale cornice); behind them the deep portal:
#               three stepped orders, a carved lintel with five rosettes and the bronze sun disc over it; over the
#               cornice a stepped crest with a dome cap
#   buForecourt the paved forecourt the park's path arrives into (21 x 11.6 m, a peach processional strip on the axis,
#               low kerbs, its sides run back beside the stair to the pylons)
#   buObelisk   one of the two obelisks at the forecourt's front corners (buTemple's spots obeliskW / obeliskE)
# ORDER-122/147's kit rules: the four shared materials (stone; metal for the bronze), vertex colours with the soft AO
# multiplied in (kit153's Cycles bake on the GPU, at an architectural distance), box colliders and named spots in
# userData. No texture: what reads is modelled (courses, orders, bands, rosettes) and the stones' own calm tones.
# Frame: metres, +y up, +z the front (toward the park's gate), the origin on the forecourt's floor at the stair's foot,
# on the axis. Every coordinate stays inside the packing's +-16.38 m.
#   blender -b --factory-startup -P tools/blender/desert1812_poly.py -- <out.json> [<work .blend, outside the repo>]
import math
import os
import random
import sys

from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit122_poly import BLEND, OUT, PI  # noqa: E402
import kit153_poly  # noqa: E402
from kit153_poly import Stone, mix, shade  # noqa: E402

TAG = 'desert1812'

# ---------------------------------------------------------------- tones (vertex colours; the island's peach #eab496,
# sand #d6c9b2, pale #f2eee4, red #c4584a, teal #3f7e8a as desertold.js draws them, a little lighter on upright faces:
# KIT-153's measure, an upright face reads darker in the game's light than its vertex colour)
SAND = '#e8d8bb'       # tops: paving, treads, the terrace
SAND_L = '#efe3c9'     # nosings, kerbs
PEACH = '#f4caa9'      # walls, pylons, column shafts
PEACH_D = '#eab898'    # plinths and footings
PALE = '#f7f0e2'       # cornices, copings, the orders, capital blocks
RELIEF = '#f6e2c4'     # carved work
RED = '#bd5844'
TEAL = '#3f7e8a'
TEAL_L = '#4f8f98'
BRONZE = '#c09452'     # metal: the sun disc
DARK = '#1e1511'       # the way in
TERRACE_Y = 2.5
kit153_poly.FLOORS.update({DARK: 1.0})


def vary(rng, c, k=0.025):
    return shade(c, 1 + rng.uniform(-k, k))


# ---------------------------------------------------------------- faces
def newell(P):
    n = Vector((0, 0, 0))
    for i in range(len(P)):
        a, b = P[i], P[(i + 1) % len(P)]
        n += Vector(((a.y - b.y) * (a.z + b.z), (a.z - b.z) * (a.x + b.x), (a.x - b.x) * (a.y + b.y)))
    return n


def poly(slot, pts, col, out):
    """One flat face through pts, wound so its normal points along `out`."""
    P = [Vector(p) for p in pts]
    if newell(P).dot(Vector(out)) < 0:
        P = P[::-1]
    slot.add([tuple(p) for p in P], [list(range(len(P)))], col)


def panel(slot, o, u, v, out, col, rng=None, bu=None, bv=None, k=0.04, stagger=True, colfn=None):
    """A flat rectangle o + s u + t v (s, t in 0..1), split into dressed stones about bu x bv metres (coursed: each course
    its own height, alternate courses shifted half a stone), each stone its own calm tone (+-k). Whole stones only."""
    o, u, v = Vector(o), Vector(u), Vector(v)
    L, H = u.length, v.length
    nv = max(1, round(H / bv)) if bv else 1
    for j in range(nv):
        t0, t1 = j / nv, (j + 1) / nv
        if bu and L > bu * 0.75:
            nu = max(1, round(L / bu))
            cuts = [i / nu for i in range(nu + 1)]
            if stagger and j % 2 and nu > 1:
                cuts = [0.0] + [(i + 0.5) / nu for i in range(nu)][:-1] + [1.0]
        else:
            cuts = [0.0, 1.0]
        for i in range(len(cuts) - 1):
            s0, s1 = cuts[i], cuts[i + 1]
            c = colfn(i, j) if colfn else (vary(rng, col, k) if rng else col)
            poly(slot, [o + u * s0 + v * t0, o + u * s1 + v * t0, o + u * s1 + v * t1, o + u * s0 + v * t1], c, out)


def block(slot, x0, x1, y0, y1, z0, z1, col, rng=None, drop='-y', bu=None, bv=None, k=0.04, top=None, sides=None):
    """A box; drop: sides left out ('-y +z ...'); bu, bv: its upright faces coursed into stones; top: the top's colour."""
    d = set(drop.split())
    sc = sides or col
    if '+y' not in d:
        panel(slot, (x0, y1, z1), (x1 - x0, 0, 0), (0, 0, z0 - z1), (0, 1, 0), top or col, rng, None, None, k)
    if '-y' not in d:
        panel(slot, (x0, y0, z0), (x1 - x0, 0, 0), (0, 0, z1 - z0), (0, -1, 0), col)
    if '+z' not in d:
        panel(slot, (x0, y0, z1), (x1 - x0, 0, 0), (0, y1 - y0, 0), (0, 0, 1), sc, rng, bu, bv, k)
    if '-z' not in d:
        panel(slot, (x1, y0, z0), (x0 - x1, 0, 0), (0, y1 - y0, 0), (0, 0, -1), sc, rng, bu, bv, k)
    if '+x' not in d:
        panel(slot, (x1, y0, z1), (0, 0, z0 - z1), (0, y1 - y0, 0), (1, 0, 0), sc, rng, bu, bv, k)
    if '-x' not in d:
        panel(slot, (x0, y0, z0), (0, 0, z1 - z0), (0, y1 - y0, 0), (-1, 0, 0), sc, rng, bu, bv, k)


def lathe(slot, prof, n, cx, cy, cz, colfun, phase=None, cap_top=True, axis='y', facing=None):
    """prof [(r, y)] bottom to top round (cx, cy, cz); n sides, a flat face (not an edge) to +z; colfun(j) a band's
    colour. axis 'z': the shape lies on its back facing +z (a disc on a wall), y then along +z."""
    ph = PI / n if phase is None else phase
    ring = []
    for (r, y) in prof:
        rr = []
        for k in range(n):
            a = 2 * PI * k / n + ph
            if axis == 'y':
                rr.append(Vector((cx + r * math.sin(a), cy + y, cz + r * math.cos(a))))
            else:
                rr.append(Vector((cx + r * math.sin(a), cy + r * math.cos(a), cz + y)))
        ring.append(rr)
    up = Vector((0, 1, 0)) if axis == 'y' else Vector((0, 0, 1))
    for j in range(len(prof) - 1):
        (r0, y0), (r1, y1) = prof[j], prof[j + 1]
        if abs(r0) < 1e-6 and abs(r1) < 1e-6:
            continue
        for k in range(n):
            a, b = ring[j][k], ring[j][(k + 1) % n]
            c, d = ring[j + 1][(k + 1) % n], ring[j + 1][k]
            mid = (a + b) / 2
            radial = (mid - (Vector((cx, cy, cz)) + up * (mid.dot(up) - Vector((cx, cy, cz)).dot(up)))).normalized()
            out = radial * (y1 - y0) - up * (r1 - r0)
            pts = [a, b, c] if r1 <= 1e-6 else ([a, c, d] if r0 <= 1e-6 else [a, b, c, d])
            poly(slot, pts, colfun(j), out)
    if cap_top and prof[-1][0] > 1e-6:
        poly(slot, ring[-1], colfun(len(prof) - 1), up)


def prism(slot, pts_lo, pts_hi, col, out_fn, rng=None, k=0.04, caps=(True, True)):
    """A solid between two matching polygons (lo, hi); out_fn(face centre) the outward direction for the side faces."""
    n = len(pts_lo)
    for i in range(n):
        a, b = Vector(pts_lo[i]), Vector(pts_lo[(i + 1) % n])
        c, d = Vector(pts_hi[(i + 1) % n]), Vector(pts_hi[i])
        cen = (a + b + c + d) / 4
        poly(slot, [a, b, c, d], vary(rng, col, k) if rng else col, out_fn(cen))
    lo_c = sum((Vector(p) for p in pts_lo), Vector()) / n
    hi_c = sum((Vector(p) for p in pts_hi), Vector()) / n
    if caps[0]:
        poly(slot, pts_lo, col, lo_c - hi_c)
    if caps[1]:
        poly(slot, pts_hi, col, hi_c - lo_c)


def dome(slot, cx, cy, cz, r, n, rings, col, finial=None):
    """A dome cap on a short drum: eight sides, `rings` bands to a point (a teal finial on top)."""
    prof = [(r, 0.0)] + [(r * math.cos(0.5 * PI * i / rings), r * math.sin(0.5 * PI * i / rings) * 0.92) for i in range(1, rings)] + [(0.0, r * 0.92)]
    lathe(slot, prof, n, cx, cy, cz, lambda j: col, cap_top=False)
    if finial:
        lathe(slot, [(r * 0.16, r * 0.86), (r * 0.12, r * 0.86 + finial), (0.0, r * 0.86 + finial * 1.35)], 4, cx, cy, cz, lambda j: TEAL, cap_top=False)


# ---------------------------------------------------------------- the temple
STAIR_N, RISE, TREAD, STAIR_HW = 12, 0.2, 0.42, 5.0
CHEEK_W = 1.2
TERR_Z0 = -(STAIR_N - 1) * TREAD              # the terrace's front edge (the last riser's face)
WALL_Z = -9.0                                  # the front wall's face
PYL_X0, PYL_X1, PYL_Z0, PYL_Z1, PYL_TOP = 8.2, 11.0, TERR_Z0, -12.5, 13.6
PX = PYL_X0 + 0.25                             # what butts into a pylon runs this far (its inner face is battered)
COL_X, COL_Z = (2.6, 6.0), -6.1
DOOR_HW, DOOR_H = 1.5, 4.2
COL_H = 8.6
ARCH_Y0 = TERRACE_Y + COL_H                    # the columns' tops: the architrave's foot


def k_temple():
    P = Stone('buTemple', floor=False)
    S, M = P.stone, P.metal
    rng = random.Random(1812)
    Y = TERRACE_Y

    # ---- the stair: 12 steps, each tread and riser in three slabs (joints at +-1.7), its nosing a pale slab
    for k in range(STAIR_N):
        zf = -k * TREAD
        zb = zf - TREAD if k < STAIR_N - 1 else TERR_Z0
        y0, y1 = 0.1 + k * RISE, 0.1 + (k + 1) * RISE
        for (xa, xb) in ((-STAIR_HW, -1.7), (-1.7, 1.7), (1.7, STAIR_HW)):
            poly(S, [(xa, y0, zf), (xb, y0, zf), (xb, y1, zf), (xa, y1, zf)], vary(rng, PEACH_D, 0.035), (0, 0, 1))   # riser
            if k < STAIR_N - 1:
                poly(S, [(xa, y1, zf), (xb, y1, zf), (xb, y1, zb), (xa, y1, zb)], vary(rng, SAND_L if k % 2 else SAND, 0.03), (0, 1, 0))
        P.col(0, 0, zf - TREAD / 2 if k < STAIR_N - 1 else zf - 0.3, 2 * STAIR_HW, y1, TREAD if k < STAIR_N - 1 else 0.6)
        P.colliders[-1]['tread'] = True
    # (the first riser stands on the forecourt's top, 0.1 up: buForecourt)

    # ---- the cheeks: a sloping parapet each side with a straight pale coping, a domed newel at the foot
    for s in (-1, 1):
        xi, xo = s * STAIR_HW, s * (STAIR_HW + CHEEK_W)
        xa, xb = min(xi, xo), max(xi, xo)
        zf, zb = 0.0, TERR_Z0
        yf, yb = 1.0, Y + 0.9                          # the cheek's top over the steps' nosings, front and back
        lo = [(xa, 0.0, zf), (xb, 0.0, zf), (xb, 0.0, zb), (xa, 0.0, zb)]
        hi = [(xa, yf, zf), (xb, yf, zf), (xb, yb, zb), (xa, yb, zb)]
        prism(S, lo, hi, PEACH, lambda c, s=s: Vector((s, 0, 0)) if abs(c.x - s * (STAIR_HW + CHEEK_W)) < 0.01 else (Vector((-s, 0, 0)) if abs(c.x - s * STAIR_HW) < 0.01 else (Vector((0, 0, 1)) if c.z > -0.01 else Vector((0, 0, -1)))), rng, caps=(False, False))
        # the coping: a pale slab along the slope, proud 0.08 each side
        cl = [(xa - 0.08, yf, zf + 0.08), (xb + 0.08, yf, zf + 0.08), (xb + 0.08, yb, zb), (xa - 0.08, yb, zb)]
        ch = [(p[0], p[1] + 0.16, p[2]) for p in cl]
        prism(S, cl, ch, PALE, lambda c: Vector((0, 0, 1)) if c.z > zf else (Vector((1, 0, 0)) if c.x > (xa + xb) / 2 else Vector((-1, 0, 0))), caps=(True, True))
        P.col((xa + xb) / 2, 0, (zf + zb) / 2, CHEEK_W, (yf + yb) / 2 + 0.16, zf - zb)
        P.colliders[-1]['noStand'] = True
        # the newel: a block 1.5 square at the foot, a pale cap moulding, a teal ring and a dome cap
        nx = s * (STAIR_HW + CHEEK_W / 2)
        block(S, nx - 0.75, nx + 0.75, -0.3, 1.7, 0.0, 1.5, PEACH, rng, drop='-y', bu=0.75, bv=0.6)
        block(S, nx - 0.88, nx + 0.88, 1.7, 1.92, -0.13, 1.63, PALE, drop='-y')
        lathe(S, [(0.62, 0.0), (0.62, 0.16)], 8, nx, 1.92, 0.75, lambda j: TEAL, cap_top=True)
        dome(S, nx, 2.08, 0.75, 0.56, 8, 3, PEACH, finial=0.28)
        P.col(nx, 0, 0.75, 1.76, 2.6, 1.76)
        P.colliders[-1]['noStand'] = True
        # a shelf on the newel's front (a lamp's or an offering's place)
        block(S, nx - 0.28, nx + 0.28, 1.0, 1.06, 1.5, 1.76, PALE, drop='-z')
        P.spot('shelf' + ('W' if s < 0 else 'E'), (nx, 1.06, 1.63))

    # ---- the terrace: paved, its front edge between cheek and pylon a low parapet with a straight coping; its face to
    # the forecourt coursed
    panel(S, (-PX, Y, TERR_Z0), (2 * PX, 0, 0), (0, 0, WALL_Z - TERR_Z0), (0, 1, 0), SAND, rng, 1.6, 1.4, 0.03)
    for s in (-1, 1):
        xa, xb = sorted((s * (STAIR_HW + CHEEK_W), s * PX))
        block(S, xa, xb, 0.0, Y, TERR_Z0 - 0.4, TERR_Z0, PEACH_D, rng, drop='-y +y -z -x +x', bu=1.0, bv=0.62)
        block(S, xa, xb, Y, Y + 0.62, TERR_Z0 - 0.45, TERR_Z0, PEACH, rng, drop='-y +y -x +x')
        block(S, xa - 0.0, xb, Y + 0.62, Y + 0.78, TERR_Z0 - 0.55, TERR_Z0 + 0.08, PALE, drop='-y -x +x')
        P.col((xa + xb) / 2, 0, TERR_Z0 - 0.25, xb - xa, Y + 0.78, 0.55)
        P.colliders[-1]['noStand'] = True
    P.col(0, 0, (TERR_Z0 + WALL_Z) / 2, 2 * PYL_X0, Y, TERR_Z0 - WALL_Z)   # (its depth positive: the box from the wall to the last riser)
    P.colliders[-1]['tread'] = True

    # ---- the pylons: from the forecourt to 13 m, battered (the top 0.2 in), a sunk panel with a carved sun on the
    # front, a teal band under a pale cornice, a dome cap on a drum
    for s in (-1, 1):
        xa, xb = sorted((s * PYL_X0, s * PYL_X1))
        bt = 0.2
        lo = [(xa, -1.5, PYL_Z0), (xb, -1.5, PYL_Z0), (xb, -1.5, PYL_Z1), (xa, -1.5, PYL_Z1)]
        top = PYL_TOP - 1.0
        hi = [(xa + bt, top, PYL_Z0 - bt), (xb - bt, top, PYL_Z0 - bt), (xb - bt, top, PYL_Z1), (xa + bt, top, PYL_Z1)]
        cxp = (xa + xb) / 2
        # the faces in courses (0.9 m), stones about 1.4 m long
        faces = [(lo[0], lo[1], hi[1], hi[0], (0, 0, 1)), (lo[1], lo[2], hi[2], hi[1], (1, 0, 0)), (lo[3], lo[0], hi[0], hi[3], (-1, 0, 0))]
        for (a, b, c, d, out) in faces:
            a, b, d = Vector(a), Vector(b), Vector(d)
            # (a battered face: the courses as horizontal strips, each a trapezoid split into stones)
            nv = round((top + 1.5) / 1.0)
            for j in range(nv):
                t0, t1 = j / nv, (j + 1) / nv
                pa0, pb0 = a.lerp(Vector(d), t0), b.lerp(Vector(c), t0)
                pa1, pb1 = a.lerp(Vector(d), t1), b.lerp(Vector(c), t1)
                L = (pb0 - pa0).length
                nu = max(1, round(L / 1.9))
                cuts = [i / nu for i in range(nu + 1)]
                if j % 2 and nu > 1:
                    cuts = [0.0] + [(i + 0.5) / nu for i in range(nu)][:-1] + [1.0]
                for i in range(len(cuts) - 1):
                    s0, s1 = cuts[i], cuts[i + 1]
                    poly(S, [pa0.lerp(pb0, s0), pa0.lerp(pb0, s1), pa1.lerp(pb1, s1), pa1.lerp(pb1, s0)], vary(rng, PEACH_D if j < 2 else PEACH, 0.022), out)
        # the teal band and the cornice
        block(S, xa + bt - 0.05, xb - bt + 0.05, top, top + 0.26, PYL_Z0 - bt - 0.05, PYL_Z1, TEAL, drop='-y -z')
        block(S, xa + bt - 0.16, xb - bt + 0.16, top + 0.26, top + 0.62, PYL_Z0 - bt - 0.16, PYL_Z1, PALE, drop='-z')
        # two string courses round the pylon's three faces: a pale one at the terrace's coping, a red band at the
        # columns' band (the island's red band, and it ties the pylons to the portico)
        for (yb0, yb1, cc, pr) in ((Y + 0.62, Y + 0.84, PALE, 0.07), (Y + 5.0, Y + 5.45, RED, 0.05)):
            fb = lambda yy: bt * (yy + 1.5) / (top + 1.5)
            i0, i1 = fb(yb0), fb(yb1)
            lo_ = [(xa + i0 - pr, yb0, PYL_Z1 + 0.01), (xa + i0 - pr, yb0, PYL_Z0 - i0 + pr), (xb - i0 + pr, yb0, PYL_Z0 - i0 + pr), (xb - i0 + pr, yb0, PYL_Z1 + 0.01)]
            hi_ = [(xa + i1 - pr, yb1, PYL_Z1 + 0.01), (xa + i1 - pr, yb1, PYL_Z0 - i1 + pr), (xb - i1 + pr, yb1, PYL_Z0 - i1 + pr), (xb - i1 + pr, yb1, PYL_Z1 + 0.01)]
            n_ = len(lo_)
            for q in range(n_ - 1):   # (an open band: its back end against the hill is left out)
                a_, b_, c_, d_ = Vector(lo_[q]), Vector(lo_[q + 1]), Vector(hi_[q + 1]), Vector(hi_[q])
                cen = (a_ + b_ + c_ + d_) / 4
                outv = Vector((cen.x - cxp, 0, 0)) if q != 1 else Vector((0, 0, 1))
                poly(S, [a_, b_, c_, d_], cc, outv)
            poly(S, hi_, cc, (0, 1, 0))
            poly(S, lo_, cc, (0, -1, 0))
        block(S, xa + bt + 0.1, xb - bt - 0.1, top + 0.62, PYL_TOP, PYL_Z0 - bt + 0.1, PYL_Z1 + 0.3, PEACH, rng, drop='-y')
        # the dome cap over the pylon's front half, on a teal drum
        dcz = PYL_Z0 - 1.9
        lathe(S, [(1.12, 0.0), (1.12, 0.34)], 8, cxp, PYL_TOP, dcz, lambda j: TEAL_L, cap_top=True)
        dome(S, cxp, PYL_TOP + 0.34, dcz, 1.04, 8, 3, PEACH, finial=0.55)
        # the sunk panel on the front: a pale frame, the panel back 0.12, a carved sun (a disc and eight rays)
        pz = PYL_Z0 - bt * 0.55 + 0.02
        py0, py1 = Y + 5.85, Y + 9.45
        px0, px1 = xa + 0.55, xb - 0.55
        for (u0, u1, v0, v1) in ((px0 - 0.16, px0, py0 - 0.16, py1 + 0.16), (px1, px1 + 0.16, py0 - 0.16, py1 + 0.16), (px0, px1, py1, py1 + 0.16), (px0, px1, py0 - 0.16, py0)):
            block(S, u0, u1, v0, v1, pz - 0.06, pz + 0.04, PALE, drop='-z')
        poly(S, [(px0, py0, pz - 0.06), (px1, py0, pz - 0.06), (px1, py1, pz - 0.06), (px0, py1, pz - 0.06)], shade(PEACH, 0.93), (0, 0, 1))
        sy = (py0 + py1) / 2 + 0.3
        lathe(S, [(0.42, 0.0), (0.42, 0.07), (0.0, 0.09)], 8, cxp, sy, pz - 0.06, lambda j: RELIEF, axis='z', cap_top=False)
        for r_ in range(8):
            a = 2 * PI * r_ / 8 + PI / 8
            ca, sa = math.cos(a), math.sin(a)
            p0, p1 = 0.5, 0.86
            w = 0.07
            lo_ = [(cxp + ca * p0 - sa * w, sy + sa * p0 + ca * w, pz - 0.06), (cxp + ca * p1, sy + sa * p1, pz - 0.06), (cxp + ca * p0 + sa * w, sy + sa * p0 - ca * w, pz - 0.06)]
            hi_ = [(x, y, z + 0.05) for (x, y, z) in lo_]
            prism(S, lo_, hi_, RELIEF, lambda c: Vector((c.x - cxp, c.y - sy, 0)).normalized(), caps=(False, True))
        P.col(cxp, -1.5, (PYL_Z0 + PYL_Z1) / 2, xb - xa, PYL_TOP + 1.5, PYL_Z0 - PYL_Z1)
        P.colliders[-1]['noStand'] = True

    # ---- the front wall between the pylons, coursed (under the architrave); the deep portal in it. Heights over the
    # terrace: the door 4.2; the inner order's head to 4.65, the middle one's to 5.1; the carved lintel 5.1-5.95 with
    # a teal fillet; the bronze sun over it (its rays to 8.2); the outer order's head 8.25-8.6, under the architrave
    O1, O2, O3 = 2.5, 2.05, 1.75                       # the orders' half widths, outer to inner
    H3, H2, H1 = DOOR_H + 0.45, DOOR_H + 0.9, COL_H    # their heads' tops
    for s in (-1, 1):
        xa, xb = sorted((s * O1, s * PX))
        panel(S, (xa, Y, WALL_Z), (xb - xa, 0, 0), (0, ARCH_Y0 - Y, 0), (0, 0, 1), PEACH, rng, 1.9, 0.95, 0.022)
    panel(S, (-O2, Y + H2, WALL_Z), (2 * O2, 0, 0), (0, H1 - 0.35 - H2, 0), (0, 0, 1), PEACH, rng, 1.4, 0.8, 0.02)
    pale = [PALE, shade(PALE, 0.95), shade(PALE, 0.92)]
    # the outer order: proud of the wall by 0.3, its jambs (both returns show) and its head at the top
    for s in (-1, 1):
        xa, xb = sorted((s * O2, s * O1))
        block(S, xa, xb, Y, Y + H1, WALL_Z, WALL_Z + 0.3, pale[0], rng, drop='-y -z +y', bv=0.75)
    block(S, -O2, O2, Y + H1 - 0.35, Y + H1, WALL_Z, WALL_Z + 0.3, pale[0], rng, drop='-z +y -x +x', bu=1.4)
    # the middle and the inner order: set back, each a pair of jambs (their inner returns) and a head
    for (hw, nx, zb, zf, hh, nh, c) in ((O2, O3, WALL_Z - 0.55, WALL_Z, H2, H3, pale[1]), (O3, DOOR_HW, WALL_Z - 1.15, WALL_Z - 0.55, H3, DOOR_H, pale[2])):
        for s in (-1, 1):
            xa, xb = sorted((s * nx, s * hw))
            block(S, xa, xb, Y, Y + hh, zb, zf, c, rng, drop='-y -z +y ' + ('+x' if s > 0 else '-x'), bv=0.9)
        block(S, -nx, nx, Y + nh, Y + hh, zb, zf, c, drop='-z +y -x +x')
    # the reveal (the passage's walls and soffit, back to the dark) and the dark way in
    zin, zdark = WALL_Z - 1.15, WALL_Z - 2.6
    for s in (-1, 1):
        poly(S, [(s * DOOR_HW, Y, zin), (s * DOOR_HW, Y, zdark), (s * DOOR_HW, Y + DOOR_H, zdark), (s * DOOR_HW, Y + DOOR_H, zin)], shade(PEACH_D, 0.9), (-s, 0, 0))
    poly(S, [(-DOOR_HW, Y + DOOR_H, zin), (DOOR_HW, Y + DOOR_H, zin), (DOOR_HW, Y + DOOR_H, zdark), (-DOOR_HW, Y + DOOR_H, zdark)], shade(PEACH_D, 0.85), (0, -1, 0))
    panel(S, (-DOOR_HW, Y, zin), (2 * DOOR_HW, 0, 0), (0, 0, zdark - zin), (0, 1, 0), SAND, rng, 1.0, 0.8, 0.03)
    poly(S, [(-DOOR_HW, Y, zdark), (DOOR_HW, Y, zdark), (DOOR_HW, Y + DOOR_H, zdark), (-DOOR_HW, Y + DOOR_H, zdark)], DARK, (0, 0, 1))
    # the carved lintel: a deep block on the middle order's head, five rosettes on its face, a teal fillet over it
    ly0, ly1, lz = Y + H2, Y + H2 + 0.85, WALL_Z + 0.42
    block(S, -2.35, 2.35, ly0, ly1, WALL_Z, lz, RELIEF, drop='-z')
    block(S, -2.45, 2.45, ly1, ly1 + 0.14, WALL_Z, lz + 0.08, TEAL, drop='-z')
    for i in range(5):
        rx = -1.8 + 0.9 * i
        lathe(S, [(0.28, 0.0), (0.28, 0.05), (0.15, 0.1), (0.0, 0.12)], 8, rx, (ly0 + ly1) / 2, lz, lambda j: RELIEF if j < 1 else shade(RELIEF, 1.03), axis='z', cap_top=False)
    # the sun disc over the lintel: a bronze disc, a raised ring, twelve rays, framed by the outer order
    sr = 0.66
    sy, sz = ly1 + 0.14 + 0.06 + sr + 0.34, WALL_Z
    lathe(M, [(sr, 0.0), (sr, 0.1), (sr * 0.8, 0.13), (sr * 0.62, 0.13), (sr * 0.5, 0.2), (0.0, 0.24)], 12, 0.0, sy, sz, lambda j: BRONZE if j != 2 else shade(BRONZE, 1.08), axis='z', cap_top=False, phase=0.0)
    for r_ in range(12):
        a = 2 * PI * r_ / 12
        ca, sa = math.cos(a), math.sin(a)
        p0, p1, w = sr + 0.04, sr + 0.34, 0.08
        lo_ = [(ca * p0 - sa * w, sy + sa * p0 + ca * w, sz), (ca * p1, sy + sa * p1, sz), (ca * p0 + sa * w, sy + sa * p0 - ca * w, sz)]
        hi_ = [(x, y, z + 0.08) for (x, y, z) in lo_]
        prism(M, lo_, hi_, BRONZE, lambda c: Vector((c.x, c.y - sy, 0)).normalized(), caps=(False, True))
    assert sy + sr + 0.34 < Y + H1 - 0.35, 'the sun under the outer head'
    for s in (-1, 1):   # the wall each side of the portal, the orders' jambs
        P.col(s * (PYL_X0 + O1) / 2, Y, WALL_Z - 1.5, PYL_X0 - O1, ARCH_Y0 - Y, 3.0)
        P.colliders[-1]['noStand'] = True
        P.col(s * (O1 + DOOR_HW) / 2, Y, WALL_Z - 1.2, O1 - DOOR_HW, H1, 3.0)
        P.colliders[-1]['noStand'] = True
    P.col(0, Y + DOOR_H, WALL_Z - 1.2, 2 * DOOR_HW, H1 - DOOR_H, 3.0)
    P.colliders[-1]['noStand'] = True
    P.col(0, Y, zdark - 0.2, 2 * DOOR_HW, DOOR_H, 0.4)   # (the dark: the door's ring stands in front of it)
    P.colliders[-1]['noStand'] = True

    # ---- the four columns: a square plinth, eight-sided shafts, a red band, a teal flared capital, a pale abacus
    for cx in (-COL_X[1], -COL_X[0], COL_X[0], COL_X[1]):
        block(S, cx - 0.66, cx + 0.66, Y, Y + 0.35, COL_Z - 0.66, COL_Z + 0.66, PALE, rng, drop='-y')
        prof = [(0.56, 0.35), (0.56, 0.5), (0.47, 0.62), (0.45, 5.0), (0.5, 5.0), (0.5, 5.45), (0.44, 5.45), (0.42, 7.75), (0.72, 8.3)]
        colz = {0: PALE, 1: PALE, 2: PEACH, 3: RED, 4: RED, 5: RED, 6: PEACH, 7: TEAL, 8: TEAL}
        lathe(S, prof, 8, cx, Y, COL_Z, lambda j: colz[j], cap_top=False)
        block(S, cx - 0.78, cx + 0.78, Y + 8.3, Y + COL_H, COL_Z - 0.78, COL_Z + 0.78, PALE, drop='')
        P.col(cx, Y, COL_Z, 1.1, COL_H, 1.1)
        P.colliders[-1]['noStand'] = True

    # ---- the entablature from pylon to pylon: architrave (two fasciae), the red frieze with pale triglyph blocks, the
    # cornice; its soffit back to the wall (the porch's ceiling)
    a0 = ARCH_Y0
    zfa, zba = COL_Z + 0.8, WALL_Z
    block(S, -PX, PX, a0, a0 + 0.36, zba, zfa - 0.06, PALE, rng, drop='-x +x -z', bu=1.6, bv=None)
    block(S, -PX, PX, a0 + 0.36, a0 + 0.72, zba, zfa, PALE, rng, drop='-x +x -z -y', bu=1.6, bv=None)
    block(S, -PX, PX, a0 + 0.72, a0 + 1.16, zba, zfa - 0.1, RED, drop='-x +x -z -y')
    for i in range(9):
        tx = -7.2 + 1.8 * i
        block(S, tx - 0.18, tx + 0.18, a0 + 0.72, a0 + 1.16, zfa - 0.1, zfa - 0.02, PALE, drop='-z -y +y')
    block(S, -PX, PX, a0 + 1.16, a0 + 1.5, zba, zfa + 0.3, PALE, drop='-x +x -z')
    P.col(0, a0, (zfa + zba) / 2, 2 * PX, 1.5, zfa - zba)
    P.colliders[-1]['noStand'] = True

    # ---- the crest over the cornice's middle: two pale steps, a red band, a dome cap with a teal finial
    cy0 = a0 + 1.5
    block(S, -3.4, 3.4, cy0, cy0 + 0.55, WALL_Z - 1.4, WALL_Z + 0.4, PEACH, rng, drop='-y', bu=1.7, bv=None)
    block(S, -3.6, 3.6, cy0 + 0.55, cy0 + 0.72, WALL_Z - 1.5, WALL_Z + 0.5, PALE, drop='-y')
    block(S, -2.3, 2.3, cy0 + 0.72, cy0 + 1.22, WALL_Z - 1.2, WALL_Z + 0.2, RED, drop='-y')
    block(S, -2.45, 2.45, cy0 + 1.22, cy0 + 1.38, WALL_Z - 1.3, WALL_Z + 0.3, PALE, drop='-y')
    lathe(S, [(1.3, 0.0), (1.3, 0.3)], 8, 0.0, cy0 + 1.38, WALL_Z - 0.5, lambda j: TEAL_L, cap_top=True)
    dome(S, 0.0, cy0 + 1.68, WALL_Z - 0.5, 1.2, 8, 3, PEACH, finial=0.45)
    # the body's top behind the cornice (seen from above): a sand roof to the pylons' backs
    panel(S, (-PX, a0 + 1.5, WALL_Z), (2 * PX, 0, 0), (0, 0, PYL_Z1 - WALL_Z), (0, 1, 0), SAND)
    # the back: one wall from pylon to pylon (mostly in the hill; where the ground falls away it closes the body)
    poly(S, [(-PYL_X1, -1.5, PYL_Z1), (PYL_X1, -1.5, PYL_Z1), (PYL_X1, PYL_TOP - 1.0, PYL_Z1), (-PYL_X1, PYL_TOP - 1.0, PYL_Z1)], PEACH_D, (0, 0, -1))
    P.col(0, -1.5, (WALL_Z + PYL_Z1) / 2 - 1.5, 2 * PX, a0 + 3.0, abs(PYL_Z1 - (WALL_Z - 3.0)))   # (behind the portal's 3 m only: the way in stays open to the dark)
    P.colliders[-1]['noStand'] = True
    # (the wall above the porch roof, between the cornice and the roof: hidden by the cornice; no faces)

    # ---- spots (the frame above; a = the way he or she faces, atan2(dx, dz): 0 = +z, toward the park)
    P.spot('door', (0.0, Y, WALL_Z - 0.6), r=1.0)                # where he stands to go in (the ring, as BUT_DOOR's)
    P.spot('out', (0.0, Y, COL_Z + 0.2), a=0.0)                 # where he comes out, facing the park
    P.spot('sign', (-(STAIR_HW + CHEEK_W + 1.9), 0.0, 1.8), a=0.25, w=1.9)   # the tours board's foot (two posts), west
    P.spot('guide', (STAIR_HW + CHEEK_W + 1.2, 0.0, 2.4), a=-0.35)          # the guide's place: by the east newel, facing the path
    P.spot('broom', (-DOOR_HW - 0.35, Y, WALL_Z + 0.5))           # (park170's broom: on the west order, by the door)
    P.spot('obeliskW', (-9.4, 0.0, 5.2))
    P.spot('obeliskE', (9.4, 0.0, 5.2))
    P.spot('camera', (0.0, 0.0, 9.0), note='the forecourt seen whole from the play camera: the hero on the path about here')
    P.occ = [(-40.0, 40.0, -1.0, 0.0, -40.0, 40.0)]
    return P


def k_forecourt():
    """The paved forecourt (its top 0.1 over the ground at the origin): 21 x 6.8 m before the stair and the two bays
    beside it back to the pylons; flags about 1.75 m, a peach processional strip 3.4 m wide on the axis; a low kerb
    along the sides; its edges run down 0.6 m (a skirt) for a ground that is not quite level."""
    P = Stone('buForecourt', floor=False)
    S = P.stone
    rng = random.Random(77)
    T, X, Z1 = 0.1, PYL_X1, 6.8

    def cell(i, j, x0, x1):
        mid = (x0 + x1) / 2
        return vary(rng, mix(SAND, PEACH, 0.55) if abs(mid) < 1.7 else SAND, 0.035)
    # the front part: columns of flags (x cuts) and rows (z)
    xs = [-X, -8.4, -6.2, -4.0, -1.7, 1.7, 4.0, 6.2, 8.4, X]
    zs = [0.0, 1.7, 3.4, 5.1, Z1]
    for j in range(len(zs) - 1):
        for i in range(len(xs) - 1):
            poly(S, [(xs[i], T, zs[j + 1]), (xs[i + 1], T, zs[j + 1]), (xs[i + 1], T, zs[j]), (xs[i], T, zs[j])], cell(i, j, xs[i], xs[i + 1]), (0, 1, 0))
    # the bays beside the stair
    for s in (-1, 1):
        xa, xb = sorted((s * (STAIR_HW + CHEEK_W), s * PYL_X0))
        for (za, zb) in ((0.0, -2.3), (-2.3, TERR_Z0)):
            poly(S, [(xa, T, za), (xb, T, za), (xb, T, zb), (xa, T, zb)], vary(rng, SAND, 0.035), (0, 1, 0))
    # the skirt round the open edges
    for (a, b, out) in (((-X, Z1), (X, Z1), (0, 0, 1)), ((X, Z1), (X, 0.0), (1, 0, 0)), ((-X, 0.0), (-X, Z1), (-1, 0, 0))):
        poly(S, [(a[0], -0.6, a[1]), (b[0], -0.6, b[1]), (b[0], T, b[1]), (a[0], T, a[1])], PEACH_D, out)
    # the kerbs: low pale stones along the sides from the pylons' fronts to 4.2 m (the obelisks' bases close them)
    for s in (-1, 1):
        xa, xb = sorted((s * (X - 0.35), s * X))
        block(S, xa, xb, T, T + 0.32, 0.0, 4.2, SAND_L, rng, drop='-y -z ' + ('-x' if s > 0 else '+x'), bu=1.4)
        P.col((xa + xb) / 2, 0, 2.1, 0.35, T + 0.32, 4.2)
    P.col(0, -0.6, Z1 / 2, 2 * X, 0.6 + T, Z1)
    P.colliders[-1]['tread'] = True
    for s in (-1, 1):
        P.col(s * (STAIR_HW + CHEEK_W + PYL_X0) / 2, -0.6, TERR_Z0 / 2, PYL_X0 - STAIR_HW - CHEEK_W, 0.6 + T, -TERR_Z0)
        P.colliders[-1]['tread'] = True
    P.spot('path', (0.0, T, Z1), note='where the park path meets it (3.4 m wide, the strip)')
    P.occ = [(-40.0, 40.0, -1.0, 0.0, -40.0, 40.0),
             (-STAIR_HW - CHEEK_W, STAIR_HW + CHEEK_W, 0.0, TERRACE_Y, TERR_Z0, 0.0),   # (the stair over it)
             (-PYL_X1, -PYL_X0, 0.0, PYL_TOP, PYL_Z1, PYL_Z0), (PYL_X0, PYL_X1, 0.0, PYL_TOP, PYL_Z1, PYL_Z0),
             (-PYL_X0, PYL_X0, 0.0, TERRACE_Y, WALL_Z, TERR_Z0),
             (-10.2, -8.6, T, 1.4, 4.4, 6.0), (8.6, 10.2, T, 1.4, 4.4, 6.0)]   # (the obelisks' pedestals)
    return P


def k_obelisk():
    """An obelisk on a stepped pedestal: 8.6 m. The pedestal pale with a peach die, the shaft peach (four faces, two
    courses' tones), a red band, a sunk carved sun on the front, a teal pyramidion."""
    P = Stone('buObelisk', floor=False)
    S = P.stone
    rng = random.Random(9)
    block(S, -0.8, 0.8, -0.4, 0.35, -0.8, 0.8, PALE, rng, drop='-y')
    block(S, -0.66, 0.66, 0.35, 1.25, -0.66, 0.66, PEACH_D, rng, drop='-y', bv=0.45)
    block(S, -0.74, 0.74, 1.25, 1.42, -0.74, 0.74, PALE, drop='-y')
    # the shaft: 0.92 square at its foot, 0.6 at 7.4 m, in four drums (each its own tone)
    y0, y1, w0, w1 = 1.42, 7.6, 0.46, 0.3
    hs = [y0, 2.5, 3.0, 4.8, 6.2, y1]
    for i in range(len(hs) - 1):
        ya, yb = hs[i], hs[i + 1]
        wa = w0 + (w1 - w0) * (ya - y0) / (y1 - y0)
        wb = w0 + (w1 - w0) * (yb - y0) / (y1 - y0)
        c = RED if i == 1 else vary(rng, PEACH, 0.035)
        ex = 0.025 if i == 1 else 0.0
        lo = [(-wa - ex, ya, wa + ex), (wa + ex, ya, wa + ex), (wa + ex, ya, -wa - ex), (-wa - ex, ya, -wa - ex)]
        hi = [(-wb - ex, yb, wb + ex), (wb + ex, yb, wb + ex), (wb + ex, yb, -wb - ex), (-wb - ex, yb, -wb - ex)]
        prism(S, lo, hi, c, lambda q: Vector((q.x, 0, q.z)).normalized(), caps=(False, i == 1))
    # the carved sun on the front (and the back), between the band and the top
    wz = w0 + (w1 - w0) * (4.0 - y0) / (y1 - y0)
    lathe(S, [(0.22, 0.0), (0.22, 0.04), (0.0, 0.06)], 8, 0.0, 4.0, wz, lambda j: RELIEF, axis='z', cap_top=False)
    # the pyramidion
    lo = [(-w1 - 0.03, y1, w1 + 0.03), (w1 + 0.03, y1, w1 + 0.03), (w1 + 0.03, y1, -w1 - 0.03), (-w1 - 0.03, y1, -w1 - 0.03)]
    for i in range(4):
        a, b = Vector(lo[i]), Vector(lo[(i + 1) % 4])
        apex = Vector((0, y1 + 0.95, 0))
        poly(S, [a, b, apex], TEAL, Vector(((a.x + b.x) / 2, 0.4, (a.z + b.z) / 2)))
    poly(S, lo, TEAL, (0, -1, 0))   # (a ledge under its proud foot)
    P.col(0, -0.4, 0, 1.6, 1.82, 1.6)
    P.colliders[-1]['noStand'] = True
    P.col(0, 1.42, 0, 0.92, 7.2, 0.92)
    P.colliders[-1]['noStand'] = True
    P.spot('top', (0.0, y1 + 0.95, 0.0))
    P.occ = [(-40.0, 40.0, -1.0, 0.0, -40.0, 40.0)]
    return P


PIECES = [('temple', [k_temple, k_forecourt, k_obelisk])]
LIMIT = 4000   # (the whole entrance: buTemple + buForecourt + two buObelisk)


def run():
    import json
    kit153_poly.AO_DIST = 1.6           # an architectural distance (kit153's 0.5 is a kerb's)
    kit153_poly.PITCH = 80.0            # (the pieces apart in the bake; the temple is 22 m)
    kit153_poly.AO_STRENGTH, kit153_poly.AO_FLOOR = 0.55, 0.42
    groups = [(g, [fn() for fn in fns]) for g, fns in PIECES]
    pieces = [P for _, ps in groups for P in ps]
    ao, used = kit153_poly.bake_ao(pieces)
    out = {'version': 1, 'order': 'DESERT-1812', 'groups': {}, 'pieces': {}}
    tris = {}
    for group, ps in groups:
        out['groups'][group] = []
        for P in ps:
            e = {'slots': {}, 'tris': 0}
            for kind, s in P.s.items():
                if not s.f:
                    continue
                d, nt = kit153_poly.pack_slot(s, ao[P.name][kind])
                e['slots'][kind] = d
                e['tris'] += nt
            b = [min(v[i] for s in P.s.values() for v in s.v) for i in range(3)] + [max(v[i] for s in P.s.values() for v in s.v) for i in range(3)]
            assert max(abs(x) for x in b) < 16.3, (P.name, b)
            e['bounds'] = [round(x, 3) for x in b]
            assert all(c['w'] > 0 and c['h'] > 0 and c['d'] > 0 for c in P.colliders), P.name + ': a collider with no size'
            e['colliders'] = P.colliders
            if P.spots:
                e['spots'] = P.spots
            out['pieces'][P.name] = e
            out['groups'][group].append(P.name)
            tris[P.name] = e['tris']
            print('%s %-12s %4d tris  %d colliders  %s' % (TAG, P.name, e['tris'], len(P.colliders), ' '.join('%s:%d' % (k, v['n']) for k, v in e['slots'].items())))
    whole = tris['buTemple'] + tris['buForecourt'] + 2 * tris['buObelisk']
    print('%s the whole entrance (temple + forecourt + two obelisks): %d tris (limit %d); AO baked on %s' % (TAG, whole, LIMIT, used))
    out['entrance'] = {'tris': whole, 'pieces': {'buTemple': 1, 'buForecourt': 1, 'buObelisk': 2}}
    os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
    json.dump(out, open(OUT, 'w'), separators=(',', ':'))
    if BLEND:
        from kit122_poly import blend_piece
        import bpy
        x = 0.0
        for P in pieces:
            blend_piece(P, x, 200.0)
            x += 30.0
        os.makedirs(os.path.dirname(os.path.abspath(BLEND)), exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(BLEND))
    if whole > LIMIT:
        raise RuntimeError('%s: %d triangles, over %d' % (TAG, whole, LIMIT))


if __name__ == '__main__':
    run()
