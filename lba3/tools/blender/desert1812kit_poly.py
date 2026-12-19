# DESERT-1812 kit (18.12; docs/lba-maturity/DESERT-1812-KIT.md): our OWN models for the pieces LBA2's Desert Island has
# and ours lacks (the audit's "add" rows, DESERT-1812-AUDIT.md sections 1, 6 and 7), plus the village lamps the cloud
# asked for (CLOUD_ORDERS.md "DESERT-1812 addition: lamps in the village"). In the island's language, as the Temple of
# Bù's entrance (desert1812_poly.py): peach and sand stone in large calm blocks, the red band, teal trim and dome caps;
# brass and copper for the lamps. Each piece at the original's footprint and height (about 10 % either way), from the
# study's objects.csv; the shapes are ours. Nothing is placed in the world here: the district branches place them.
#   harbour   bwRun (6 m), bwCorner, bwEnd (the tip with the tower's pad): the dark rock L-breakwater, modular;
#             lighthouseGreen, lighthouseRed; quayCone; harbourBoat; cargoCrane; harbourPallet
#             (not here, 18.12 the owner: the harbour's saucer is the game's own shuttle, shuttle.js esmerShuttle; its crates
#             are ORDER-138's desert `oldCrate`, as desertold.js's crate() scales it)
#   kesh      graniteHouse (S36); streetLampDouble; latticePanel; latticePillar; dryingRack
#   lamps     doorLantern (an oil lantern on a bracket beside a door); lanternPost (also the crater's lantern, 56)
#   crater    hornedStatue; cryptGate (the mossy gateway with its rubble pillars and grille); deadRedTree; stoneTub;
#             wireRun (two X posts and the barbed-wire coil); warnSign
#   park      balRun, balCorner, balPost (the white balustrade on its stone terrace); billboard
#   oasis     torchGate (the two torch posts and the log)
# ORDER-122/147/153's kit rules: the shared materials (wood, stone, metal, cloth) with vertex colours and the soft AO
# baked in (kit153's Cycles bake on the GPU), box colliders, named spots in userData. One more slot, `glass`: a lamp's
# glass, read by kitpack.js as a warm glowing material with userData.lamp315 (lightlamps.js lights it by the hour, as the
# street lamps; no new lights).
# Frame: metres, +y up, +z the piece's front; the origin on the ground at its middle (a door lantern's on the wall's face
# at its bracket; the breakwater's on its axis at the sea's level).
#   blender -b --factory-startup -P tools/blender/desert1812kit_poly.py -- assets/poly/desert1812kit.json [<work .blend>]
import math
import os
import random
import sys

from mathutils import Matrix, Vector, noise

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit122_poly  # noqa: E402
from kit122_poly import BLEND, OUT, PI, Slot, T, sweep, torus  # noqa: E402
import kit153_poly  # noqa: E402
from kit153_poly import Stone, mix, shade  # noqa: E402
from desert1812_poly import (SAND, SAND_L, PEACH, PEACH_D, PALE, RED, TEAL, TEAL_L, BRONZE, DARK,  # noqa: E402
                             poly, panel, block, lathe, prism, dome, vary)

TAG = 'desert1812kit'
# the glass slot (kitpack.js: a warm glowing material, userData.lamp315)
kit153_poly.KINDS = tuple(kit122_poly.KINDS) + ('glass',)
kit122_poly.ANGLE['glass'] = 40

# ---------------------------------------------------------------- tones (the temple's, and these)
ROCK, ROCK_D, ROCK_L = '#6e675e', '#57514a', '#857c70'   # the breakwater's dark rock
WHITE = '#f3efe6'
GREEN = '#4f8f63'
STRIPE_RED = '#c4584a'
BRASS, BRASS_D, COPPER = '#c8a050', '#9a7a3c', '#b8743a'
IRON = '#34363a'
WOOD, WOOD_D, WOOD_L = '#9a6c4c', '#74503a', '#b58a62'
GRANITE, GRANITE_L = '#ddd2c0', '#e7ddcc'               # the S36 house: our sand stone, a cooler grey (its "granite")
OLD, OLD_D = '#c9b79c', '#ad9c84'                         # the crater's weathered stone
MOSS, MOSS_L = '#6f7f45', '#879558'
GLASS = '#f6e7bf'                                         # a lamp's glass by day (lit: kitpack's emissive)
WATER = '#3d7480'
ORANGE = '#e8956a'
REDTREE, REDTREE_L = '#8a3426', '#a84a35'
CLOTHS = ['#c4584a', '#e8956a', '#3f7e8a', '#efe3c9']
kit153_poly.FLOORS.update({DARK: 1.0, GLASS: 0.9})


class KP(Stone):
    """A kit piece with the glass slot."""

    def __init__(self, name):
        super().__init__(name, floor=True)
        self.s['glass'] = Slot('glass')
        self.groupname = None

    @property
    def glass(self):
        return self.s['glass']


def bx(slot, x0, x1, y0, y1, z0, z1, col, drop='-y', rng=None, bu=None, bv=None, k=0.04, top=None):
    block(slot, min(x0, x1), max(x0, x1), min(y0, y1), max(y0, y1), min(z0, z1), max(z0, z1), col, rng, drop=drop, bu=bu, bv=bv, k=k, top=top)


def rod(slot, a, b, r, col, n=4, caps=True, rot=PI / 4):
    sweep(slot, [a, b], r, n, col, caps=caps, rot=rot)


def rock(slot, cx, cy, cz, rx, ry, rz, col, rng, nu=7, nv=4, k=0.22, flat=0.35, colfn=None):
    """A rough boulder: a low sphere, every point pushed in or out (k), its foot flattened at cy - ry * flat."""
    pts = []
    for j in range(nv + 1):
        b = -PI / 2 + PI * j / nv
        row = []
        for i in range(nu):
            a = 2 * PI * i / nu + (0.3 if j % 2 else 0.0)
            f = 1 + rng.uniform(-k, k) if 0 < j < nv else 1.0
            y = max(-flat, math.sin(b)) * ry
            row.append(Vector((cx + rx * math.cos(b) * math.cos(a) * f, cy + y, cz + rz * math.cos(b) * math.sin(a) * f)))
        pts.append(row)
    c = Vector((cx, cy, cz))
    for j in range(nv):
        for i in range(nu):
            a, b_ = pts[j][i], pts[j][(i + 1) % nu]
            cc, d = pts[j + 1][(i + 1) % nu], pts[j + 1][i]
            if j == 0:
                q = [a, cc, d] if (a - b_).length < 1e-6 else [a, b_, cc, d]
            elif j == nv - 1:
                q = [a, b_, cc]
            else:
                q = [a, b_, cc, d]
            mid = sum(q, Vector()) / len(q)
            col_ = colfn(mid) if colfn else vary(rng, col, 0.06)
            poly(slot, q, col_, mid - c)


def loop_strip(slot, inner, outer, col, out, colfn=None):
    """Quads between two open polylines of the same count (a frame round an opening)."""
    for i in range(len(inner) - 1):
        q = [inner[i], inner[i + 1], outer[i + 1], outer[i]]
        poly(slot, q, colfn(i) if colfn else col, out)


def resample(path, n):
    """n + 1 points spaced evenly along a polyline."""
    P = [Vector(p) for p in path]
    L = [0.0]
    for i in range(1, len(P)):
        L.append(L[-1] + (P[i] - P[i - 1]).length)
    out = []
    for k in range(n + 1):
        s = L[-1] * k / n
        i = max(1, min(len(P) - 1, next((j for j in range(1, len(P)) if L[j] >= s - 1e-9), len(P) - 1)))
        t = 0.0 if L[i] == L[i - 1] else (s - L[i - 1]) / (L[i] - L[i - 1])
        out.append(P[i - 1].lerp(P[i], t))
    return out


# ================================================================ HARBOUR
# ---------------------------------------------------------------- the breakwater: one cross-section (z, y), the same at
# every module's open end, so runs, the corner and the end butt into one another along the original's line
BW_PROF = [(-4.0, -1.6), (-3.7, -0.6), (-3.35, 0.3), (-3.1, 1.05), (-2.8, 1.75), (-2.3, 2.38), (-1.2, 2.66), (0.0, 2.74),
           (1.2, 2.66), (2.3, 2.38), (2.8, 1.75), (3.1, 1.05), (3.35, 0.3), (3.7, -0.6), (4.0, -1.6)]
BW_MID = 7   # (the top's middle point)
BW_TOP = 2.7
BW_A = 5.0   # the corner's arm: its openings 5 m from its origin


def bw_ring(p, t, amp, seed):
    """The cross-section at path point p (x, z) with tangent t: its points, each pushed out by noise (amp at 1, 0 at the
    open ends), the top's three points less (a path along it)."""
    lat = Vector((-t[1], 0.0, t[0]))   # (the profile's z: for a run along +x, +z)
    out = []
    for j, (pz, py) in enumerate(BW_PROF):
        q = Vector((p[0], py, p[1])) + lat * pz
        if amp > 0:
            top = BW_MID - 1 <= j <= BW_MID + 1
            a = amp * (0.1 if top else (0.85 if 1 <= j <= len(BW_PROF) - 2 else 0.4))
            nz = noise.noise(Vector((q.x * 0.45 + seed, q.y * 0.5, q.z * 0.45))) + 0.5 * noise.noise(Vector((q.x * 1.3 - seed, q.y * 1.2, q.z * 1.3)))
            ny = noise.noise(Vector((q.x * 0.5 - seed, q.y * 0.5 + 7.0, q.z * 0.5)))
            n_out = lat * (1 if pz > 0 else -1) if not top else Vector((0, 1, 0))
            q = q + n_out * nz * a + Vector((0, 1, 0)) * ny * a * (0.45 if not top else 0.6)
        out.append(q)
    return out


def bw_colour(rng, mid, axis_y=1.0):
    # darker at the waterline and below (wet), lighter on the top (dry, sun-bleached); every face its own calm tone
    if mid.y < 0.35:
        c = ROCK_D
    elif mid.y > 2.25:
        c = ROCK_L
    else:
        c = ROCK
    return vary(rng, c, 0.1)


def bw_loft(P, path, rng, seed, cap0=True, cap1=True):
    """path: [(x, z, amp)] along the breakwater's axis."""
    rings = []
    for i, (x, z, amp) in enumerate(path):
        a = path[max(0, i - 1)]
        b = path[min(len(path) - 1, i + 1)]
        t = Vector((b[0] - a[0], b[1] - a[1])).normalized()
        rings.append((Vector((x, 1.0, z)), bw_ring((x, z), t, amp, seed)))
    S = P.stone
    n = len(BW_PROF)
    for i in range(len(rings) - 1):
        (c0, r0), (c1, r1) = rings[i], rings[i + 1]
        for j in range(n - 1):
            q = [r0[j], r0[j + 1], r1[j + 1], r1[j]]
            mid = sum(q, Vector()) / 4
            cax = (c0 + c1) / 2
            outv = mid - Vector((cax.x, 1.0, cax.z))
            poly(S, q, bw_colour(rng, mid), outv)
    # (the open ends capped: hidden inside the next module, tidy on a lone piece)
    if cap0:
        c, r = rings[0]
        d = rings[0][0] - rings[1][0]
        poly(S, r, ROCK_D, Vector((d.x, 0, d.z)))
    if cap1:
        c, r = rings[-1]
        d = rings[-1][0] - rings[-2][0]
        poly(S, r, ROCK_D, Vector((d.x, 0, d.z)))
    return rings


def bw_boulders(P, rng, pts):
    """Loose blocks round the foot and on the shoulders: (x, z, size[, y])."""
    for p in pts:
        x, z, s = p[:3]
        y = p[3] if len(p) > 3 else -0.2
        rock(P.stone, x, y, z, 0.95 * s, 0.8 * s, 0.8 * s, ROCK, rng, nu=6, nv=3, k=0.28,
             colfn=lambda m: vary(rng, ROCK_D if m.y < 0.4 else (ROCK_L if m.y > 2.2 else ROCK), 0.1))


def k_bw_run():
    """A straight run of the breakwater, 6 m along x (its ends at x -3 and +3, the shared section)."""
    P = KP('bwRun')
    rng = random.Random(61)
    L, N = 6.0, 12
    path = [(-L / 2 + L * i / N, 0.0, math.sin(PI * i / N) ** 0.6) for i in range(N + 1)]
    bw_loft(P, path, rng, 3.1)
    bw_boulders(P, rng, [(-1.6, 3.9, 1.2), (1.2, 4.1, 1.0), (2.4, -3.95, 1.15), (-0.6, -4.1, 0.95), (-2.6, -3.6, 0.8),
                         (0.3, 3.2, 0.75, 1.6), (-2.2, 3.1, 0.6, 1.9), (1.9, -3.2, 0.7, 1.7)])
    P.neighbours = [(-L, 0, 0), (L, 0, 0)]
    P.col(0, -1.6, 0, L, 1.6 + BW_TOP - 0.06, 4.6)
    P.colliders[-1]['tread'] = True
    P.spot('a', (-L / 2, BW_TOP, 0.0), note='open end, the axis heading -x')
    P.spot('b', (L / 2, BW_TOP, 0.0), note='open end, the axis heading +x')
    P.spot('anchor', (0.0, BW_TOP, 0.0))
    return P


def k_bw_corner():
    """The L's corner: a quarter turn of radius 5 round (-5, -5); open ends at a (-5, 0) heading -x and b (0, -5) heading
    -z. (Turned -90 degrees it takes a run coming west and sends the next one north: DESERT-1812-KIT.md.)"""
    P = KP('bwCorner')
    rng = random.Random(62)
    N = 10
    path = []
    for i in range(N + 1):
        th = PI / 2 - (PI / 2) * i / N
        path.append((-BW_A + BW_A * math.cos(th), -BW_A + BW_A * math.sin(th), math.sin(PI * i / N) ** 0.6))
    bw_loft(P, path, rng, 5.7)
    # the outer shoulder filled with rock (the corner's outside reads as one mass, not a pipe's bend)
    bw_boulders(P, rng, [(1.6, 1.4, 1.3), (2.9, -0.6, 1.1), (-0.4, 2.9, 1.1), (2.3, -3.6, 0.9), (-2.6, 3.3, 1.0),
                         (1.2, 0.9, 0.7, 1.9), (2.3, -2.2, 0.65, 1.6)])
    rock(P.stone, 0.4, 0.6, 0.4, 2.3, 2.0, 2.3, ROCK, rng, nu=8, nv=4, k=0.18, flat=0.9,
         colfn=lambda m: vary(rng, ROCK_L if m.y > 2.2 else (ROCK_D if m.y < 0.4 else ROCK), 0.07))
    # its collider: three boxes along the bend (the walkable top)
    for th in (PI / 2 * 0.8, PI / 4, PI / 2 * 0.2):
        cx, cz = -BW_A + BW_A * math.cos(th), -BW_A + BW_A * math.sin(th)
        P.col(cx, -1.6, cz, 4.4, 1.6 + BW_TOP - 0.06, 4.4, ry=PI / 2 - th)
        P.colliders[-1]['tread'] = True
    P.spot('a', (-BW_A, BW_TOP, 0.0), note='open end, the axis heading -x (a run beyond it centred 3 m further)')
    P.spot('b', (0.0, BW_TOP, -BW_A), note='open end, the axis heading -z')
    P.spot('anchor', (0.0, BW_TOP, 0.0))
    return P


def k_bw_end():
    """The breakwater's tip: from the open end at x 0 (heading -x) a straight 6.4 m, then the round tip with a flat stone
    pad for the lighthouse at x 7.9 (the tower's foot, spot `tower`)."""
    P = KP('bwEnd')
    rng = random.Random(63)
    path = [(6.4 * i / 8, 0.0, math.sin(PI * i / 16) ** 0.6) for i in range(9)]
    rings = bw_loft(P, path, rng, 8.3, cap1=False)
    # the tip: a rounded head of rock round the pad, its last ring closed into it
    S = P.stone
    c_last, r_last = rings[-1]
    cx = 7.9
    # sides from the last ring to the head: the profile's half on each side swept round the pad (a half dome)
    half_r = [(abs(pz), py) for (pz, py) in BW_PROF[BW_MID:]]     # (0 .. 4) outward
    M = 14
    arcs = []
    for k in range(M + 1):
        a = PI / 2 - PI * k / M                                  # +z side → tip → -z side
        ring = []
        for (rr, py) in half_r:
            q = Vector((cx + rr * math.cos(a), py, rr * math.sin(a)))
            jj = half_r.index((rr, py))
            if 1 <= jj <= len(half_r) - 2:
                nz = noise.noise(Vector((q.x * 0.45 + 9.1, q.y * 0.5, q.z * 0.45))) + 0.5 * noise.noise(Vector((q.x * 1.3, q.y * 1.2, q.z * 1.3)))
                q = q + Vector((math.cos(a), 0, math.sin(a))) * nz * 0.8 * (1 if jj > 1 else 0.15) + Vector((0, 0.3 * nz, 0)) * (1 if jj > 1 else 0)
            ring.append(q)
        arcs.append(ring)
    for k in range(M):
        for j in range(len(half_r) - 1):
            q = [arcs[k][j], arcs[k + 1][j], arcs[k + 1][j + 1], arcs[k][j + 1]]
            mid = sum(q, Vector()) / 4
            poly(S, q, bw_colour(rng, mid), mid - Vector((cx, 1.0, 0)))
    # the straight's last ring (x 6.4) to the head's start (x 7.9): its two halves
    r_plus = arcs[0]      # (the +z side at a = 90 degrees: x = cx)
    r_minus = arcs[-1]
    last = r_last
    for j in range(len(half_r) - 1):
        # +z half: profile index 6 + j
        q = [last[BW_MID + j], last[BW_MID + j + 1], r_plus[j + 1], r_plus[j]]
        mid = sum(q, Vector()) / 4
        poly(S, q, bw_colour(rng, mid), mid - Vector((mid.x, 1.0, 0)))
        q = [last[BW_MID - j], last[BW_MID - j - 1], r_minus[j + 1], r_minus[j]]
        mid = sum(q, Vector()) / 4
        poly(S, q, bw_colour(rng, mid), mid - Vector((mid.x, 1.0, 0)))
    # the pad: a round flat of dressed peach stone, 3.2 across, 0.18 over the rock's crown
    lathe(S, [(1.6, BW_TOP - 0.25), (1.6, BW_TOP + 0.12), (1.5, BW_TOP + 0.18)], 10, cx, 0.0, 0.0,
          lambda j: PEACH_D if j == 0 else PALE, cap_top=True)
    bw_boulders(P, rng, [(2.5, 4.0, 1.1), (5.2, -4.0, 1.05), (9.6, 2.9, 1.15), (10.4, -1.5, 1.0), (8.0, -4.1, 0.95), (0.8, -3.7, 0.9),
                         (3.6, 3.2, 0.7, 1.7), (5.6, -3.1, 0.6, 1.9), (10.0, 1.2, 0.6, 1.6)])
    P.neighbours = [(-6.0, 0, 0)]
    P.col(3.2, -1.6, 0, 6.4, 1.6 + BW_TOP - 0.06, 4.6)
    P.colliders[-1]['tread'] = True
    P.col(cx, -1.6, 0, 4.4, 1.6 + BW_TOP + 0.18, 4.4)
    P.colliders[-1]['tread'] = True
    P.spot('a', (0.0, BW_TOP, 0.0), note='open end, the axis heading -x')
    P.spot('tower', (cx, BW_TOP + 0.18, 0.0), note='the lighthouse foot (lighthouseGreen)')
    P.spot('anchor', (0.0, BW_TOP, 0.0))
    return P


# ---------------------------------------------------------------- the two small lighthouses (2.3 x 5.2 m)
def k_lighthouse(name, stripe):
    P = KP(name)
    S, M, G = P.stone, P.metal, P.glass
    rng = random.Random(len(name))
    # a peach plinth, two courses
    lathe(S, [(1.18, -0.2), (1.18, 0.3), (1.08, 0.38), (1.08, 0.5)], 8, 0, 0, 0, lambda j: PEACH_D if j == 0 else PALE, cap_top=True)
    # the shaft: eight sides, tapering, in bands (white and the colour)
    y0, y1, r0, r1 = 0.5, 3.55, 0.96, 0.74
    nb = 5
    prof = []
    for i in range(nb + 1):
        t = i / nb
        prof.append((r0 + (r1 - r0) * t, y0 + (y1 - y0) * t))
    lathe(S, prof, 8, 0, 0, 0, lambda j: stripe if j % 2 else WHITE, cap_top=False)
    # the door: dark, on the front face (a flat face toward +z), a pale lintel
    rf = r0 * math.cos(PI / 8) + 0.012
    poly(S, [(-0.3, 0.5, rf), (0.3, 0.5, rf), (0.3, 1.55, rf - 0.04), (-0.3, 1.55, rf - 0.04)], DARK, (0, 0, 1))
    bx(S, -0.38, 0.38, 1.55, 1.68, rf - 0.06, rf + 0.06, PALE, drop='-z')
    # the gallery: a pale slab, eight rail posts and a teal rail
    lathe(S, [(0.8, 3.55), (1.02, 3.62), (1.02, 3.74), (0.7, 3.74)], 8, 0, 0, 0, lambda j: PALE, cap_top=True)
    for k in range(8):
        a = 2 * PI * k / 8
        rod(M, (0.95 * math.sin(a), 3.74, 0.95 * math.cos(a)), (0.95 * math.sin(a), 4.28, 0.95 * math.cos(a)), 0.025, TEAL)
    lathe(M, [(0.97, 4.24), (0.97, 4.32), (0.93, 4.32), (0.93, 4.24)], 8, 0, 0, 0, lambda j: TEAL, cap_top=False)
    # the lantern room: glass on a bronze sill, four mullions
    lathe(M, [(0.6, 3.74), (0.6, 3.84)], 8, 0, 0, 0, lambda j: BRONZE, cap_top=True)
    lathe(G, [(0.52, 3.84), (0.52, 4.5)], 8, 0, 0, 0, lambda j: GLASS, cap_top=False)
    for k in range(4):
        a = 2 * PI * k / 4 + PI / 8
        rod(M, (0.53 * math.sin(a), 3.84, 0.53 * math.cos(a)), (0.53 * math.sin(a), 4.5, 0.53 * math.cos(a)), 0.03, BRONZE)
    # the cap: a teal drum and a dome with a finial
    lathe(S, [(0.66, 4.5), (0.66, 4.62)], 8, 0, 0, 0, lambda j: TEAL_L, cap_top=True)
    dome(S, 0, 4.62, 0, 0.62, 8, 3, TEAL, finial=0.3)
    P.col(0, -0.2, 0, 2.3, 5.4, 2.3)
    P.colliders[-1]['noStand'] = True
    P.spot('door', (0.0, 0.5, 1.5), a=0.0)
    P.spot('lamp', (0.0, 4.17, 0.0))
    P.spot('top', (0.0, 5.2, 0.0))
    return P


def k_cone():
    """A red quay cone (1.0 x 1.2 m): a stone foot, a red cone with a white band, a ball."""
    P = KP('quayCone')
    S = P.stone
    bx(S, -0.46, 0.46, -0.05, 0.12, -0.46, 0.46, SAND_L, drop='-y')
    lathe(S, [(0.42, 0.12), (0.33, 0.45), (0.3, 0.52), (0.24, 0.68), (0.12, 1.0), (0.0, 1.05)], 8, 0, 0, 0,
          lambda j: WHITE if j == 2 else STRIPE_RED, cap_top=False)
    lathe(S, [(0.0, 0.98), (0.1, 1.02), (0.1, 1.12), (0.0, 1.18)], 6, 0, 0, 0, lambda j: STRIPE_RED, cap_top=False)
    P.col(0, 0, 0, 0.9, 1.15, 0.9)
    P.colliders[-1]['noStand'] = True
    P.spot('top', (0.0, 1.18, 0.0))
    return P


# ---------------------------------------------------------------- the harbour boat (7.0 x 10.2 x 6.7): a stout launch
def k_boat():
    P = KP('harbourBoat')
    W, S, M, C = P.wood, P.stone, P.metal, P.cloth
    rng = random.Random(48)
    nst, L = 11, 10.0
    sec = []
    for i in range(nst):
        t = i / (nst - 1)                       # 0 stern, 1 bow (+z)
        z = -L / 2 + L * t
        bw = 3.3 * ((0.7 + 0.3 * math.sin(PI * min(1.0, t * 1.6))) if t < 0.62 else math.cos(PI / 2 * (t - 0.62) / 0.38) ** 0.75)
        bw = max(bw, 0.05)
        gun = 1.55 + 0.55 * max(0.0, t - 0.6) / 0.4 + 0.1 * max(0.0, 0.25 - t) / 0.25
        keel = -0.9 + 0.6 * max(0.0, t - 0.75) / 0.25
        ring = []
        for k in range(6):
            a = k / 5                            # 0 keel → 1 gunwale
            x = bw * math.sin(a * PI / 2) ** 0.6
            y = keel + (gun - keel) * (1 - math.cos(a * PI / 2)) ** 0.9
            ring.append(Vector((x, y, z)))
        sec.append(ring)
    for sx in (-1, 1):
        for i in range(nst - 1):
            for k in range(5):
                a, b = sec[i][k], sec[i][k + 1]
                c, d = sec[i + 1][k + 1], sec[i + 1][k]
                q = [Vector((sx * p.x, p.y, p.z)) for p in (a, b, c, d)]
                mid = sum(q, Vector()) / 4
                col = RED if mid.y < 0.15 else (TEAL if mid.y < 1.25 else WHITE)
                poly(M if mid.y < 1.25 else S, q, vary(rng, col, 0.03), mid - Vector((0, 1.0, mid.z)))
    # the transom (stern) and the deck
    st = sec[0]
    poly(S, [Vector((-p.x, p.y, p.z)) for p in st[::-1]] + [p for p in st[1:]], WHITE, (0, 0, -1))
    deck_y = 1.4
    edge = []
    for i in range(nst):
        g = sec[i][4]
        edge.append(Vector((g.x, deck_y, g.z)))
    for i in range(nst - 1):
        a, b = edge[i], edge[i + 1]
        poly(W, [Vector((-a.x, deck_y, a.z)), Vector((a.x, deck_y, a.z)), Vector((b.x, deck_y, b.z)), Vector((-b.x, deck_y, b.z))], vary(rng, WOOD_L, 0.04), (0, 1, 0))
    # inner bulwark (the gunwale's inside, from the deck up)
    for sx in (-1, 1):
        for i in range(nst - 1):
            a, b = sec[i][5], sec[i + 1][5]
            q = [Vector((sx * a.x, deck_y, a.z)), Vector((sx * b.x, deck_y, b.z)), Vector((sx * b.x, b.y, b.z)), Vector((sx * a.x, a.y, a.z))]
            poly(S, q, shade(WHITE, 0.92), Vector((-sx, 0, 0)))
        # the rail capping the gunwale
        sweep(W, [(sx * sec[i][5].x, sec[i][5].y + 0.04, sec[i][5].z) for i in range(nst)], 0.06, 4, WOOD_D, rot=PI / 4)
    # the cabin: peach walls, a teal window band, the red roof
    cz0, cz1, chw = -2.4, 1.4, 1.7
    bx(S, -chw, chw, deck_y, deck_y + 2.1, cz0, cz1, PEACH, drop='-y +y', rng=rng, bu=1.2, bv=0.7, k=0.02)
    for (zf, out) in ((cz1 + 0.01, (0, 0, 1)), (cz0 - 0.01, (0, 0, -1))):
        for x0 in (-1.3, -0.35, 0.6):
            poly(S, [(x0, deck_y + 1.15, zf), (x0 + 0.7, deck_y + 1.15, zf), (x0 + 0.7, deck_y + 1.8, zf), (x0, deck_y + 1.8, zf)], '#2c4a52', out)
    for sx in (-1, 1):
        for z0 in (-2.0, -0.9, 0.2):
            poly(S, [(sx * (chw + 0.01), deck_y + 1.15, z0), (sx * (chw + 0.01), deck_y + 1.15, z0 + 0.8), (sx * (chw + 0.01), deck_y + 1.8, z0 + 0.8), (sx * (chw + 0.01), deck_y + 1.8, z0)], '#2c4a52', (sx, 0, 0))
    bx(S, -chw - 0.04, chw + 0.04, deck_y + 0.95, deck_y + 1.05, cz0 - 0.04, cz1 + 0.04, TEAL, drop='-y +y')
    # the door on the cabin's port side (the gangway's side)
    poly(S, [(chw + 0.012, deck_y, 0.55), (chw + 0.012, deck_y, 1.15), (chw + 0.012, deck_y + 1.85, 1.15), (chw + 0.012, deck_y + 1.85, 0.55)], WOOD_D, (1, 0, 0))
    ry0 = deck_y + 2.1
    roof = [(-chw - 0.35, ry0, cz0 - 0.35), (chw + 0.35, ry0, cz0 - 0.35), (chw + 0.35, ry0, cz1 + 0.45), (-chw - 0.35, ry0, cz1 + 0.45)]
    ridge = [(-0.6, ry0 + 0.62, cz0 - 0.1), (0.6, ry0 + 0.62, cz0 - 0.1), (0.6, ry0 + 0.62, cz1 + 0.2), (-0.6, ry0 + 0.62, cz1 + 0.2)]
    prism(S, roof, ridge, RED, lambda c: Vector((c.x, 0.5, 0)) if abs(c.x) > 0.7 else Vector((0, 0.4, 1 if c.z > 0 else -1)), rng, k=0.02, caps=(True, True))
    # a funnel aft, the mast forward of the cabin with a yard and a masthead lantern
    lathe(M, [(0.32, ry0 + 0.3), (0.32, ry0 + 1.25), (0.36, ry0 + 1.25), (0.36, ry0 + 1.5)], 8, 0.0, 0, cz0 + 0.7, lambda j: TEAL if j == 0 else STRIPE_RED, cap_top=True)
    mz = cz1 + 0.9
    rod(W, (0, deck_y, mz), (0, 6.5, mz), 0.08, WOOD_D, n=6)
    rod(W, (-1.3, 5.4, mz), (1.3, 5.4, mz), 0.05, WOOD_D)
    lathe(M, [(0.1, 6.5), (0.1, 6.56)], 6, 0, 0, mz, lambda j: BRASS, cap_top=True)
    lathe(P.glass, [(0.08, 6.56), (0.08, 6.7)], 6, 0, 0, mz, lambda j: GLASS, cap_top=True)
    # fenders (old tyres) on the port side, a coil of rope on the foredeck
    for z in (-2.5, 0.0, 2.5):
        torus(M, 0.24, 0.08, 8, 4, '#2e2e30', M=T(3.2 if abs(z) < 3 else 2.6, 0.85, z, ry=PI / 2))
    torus(C, 0.3, 0.06, 8, 4, '#c8b080', M=T(0, deck_y + 0.06, 3.3, rx=PI / 2))
    P.col(0, -0.9, 0, 6.4, deck_y + 0.9, 9.2)
    P.colliders[-1]['tread'] = True
    P.col(0, deck_y, (cz0 + cz1) / 2, 2 * chw, 2.8, cz1 - cz0)
    P.colliders[-1]['noStand'] = True
    P.spot('board', (3.5, deck_y, 0.85), a=-PI / 2, note='the gangway: beside the cabin door, port side (+x)')
    P.spot('helm', (0.0, deck_y, cz1 + 0.5), a=PI)
    P.spot('bow', (0.0, deck_y, 4.3))
    P.spot('lamp', (0.0, 6.63, mz))
    P.spot('top', (0.0, 6.7, mz))
    return P


# ---------------------------------------------------------------- the cargo crane (6.7 x 3.3 x 8.6) on its stone base
def k_crane():
    P = KP('cargoCrane')
    S, M = P.stone, P.metal
    rng = random.Random(43)
    # the base: a peach block in large courses, a pale coping
    bx(S, -1.6, 1.6, -0.3, 1.1, -1.6, 1.6, PEACH, rng=rng, bu=1.1, bv=0.7, k=0.03)
    bx(S, -1.7, 1.7, 1.1, 1.26, -1.7, 1.7, PALE)
    # the turntable and the machinery house (teal plates), its window and the counterweight
    lathe(M, [(1.25, 1.26), (1.25, 1.5)], 10, -0.2, 0, 0, lambda j: TEAL, cap_top=True)
    bx(M, -1.5, 0.9, 1.5, 3.4, -0.85, 0.85, TEAL_L, drop='-y', rng=rng, bu=0.8, bv=0.95, k=0.02)
    bx(M, -1.6, 1.0, 3.4, 3.52, -0.95, 0.95, TEAL)
    poly(M, [(0.91, 2.4, -0.5), (0.91, 2.4, 0.5), (0.91, 3.1, 0.5), (0.91, 3.1, -0.5)], '#22343a', (1, 0, 0))
    poly(M, [(-0.4, 1.5, 0.86), (0.4, 1.5, 0.86), (0.4, 3.0, 0.86), (-0.4, 3.0, 0.86)], '#2a3a3e', (0, 0, 1))
    bx(M, -1.75, -1.5, 1.6, 3.0, -0.7, 0.7, IRON, drop='-y')
    # the A-frame on the house, its apex at (-0.6, 5.6)
    ax, ay = -0.6, 5.6
    for s in (-1, 1):
        rod(M, (-1.3, 3.52, s * 0.8), (ax, ay, s * 0.12), 0.07, TEAL)
        rod(M, (0.2, 3.52, s * 0.8), (ax, ay, s * 0.12), 0.07, TEAL)
    # the jib: from the foot (0.8, 2.2) to the head (5.0, 8.4); two chords a side apart, lacing between
    foot, head = Vector((0.8, 2.3, 0)), Vector((5.0, 8.45, 0))
    for s in (-1, 1):
        a0, a1 = foot + Vector((0, 0, s * 0.5)), head + Vector((0, 0, s * 0.12))
        rod(M, tuple(a0), tuple(a1), 0.06, TEAL)
        b0, b1 = foot + Vector((-0.3, 0.35, s * 0.5)), head + Vector((-0.12, 0.05, s * 0.12))
        rod(M, tuple(b0), tuple(b1), 0.05, TEAL)
        N = 7
        for i in range(N):
            t0, t1 = i / N, (i + 1) / N
            rod(M, tuple(a0.lerp(a1, t0)), tuple(b0.lerp(b1, t1)), 0.028, TEAL_L, caps=False)
    for i in range(1, 7):
        t = i / 7
        a = foot.lerp(head, t)
        rod(M, (a.x, a.y, -0.5 + 0.38 * t), (a.x, a.y, 0.5 - 0.38 * t), 0.028, TEAL_L, caps=False)
    # the stays from the apex to the head, the sheave, the cable and the hook block with its hook
    rod(M, (ax, ay, 0), tuple(head), 0.035, IRON, caps=False)
    lathe(M, [(0.22, -0.06), (0.22, 0.06)], 8, head.x, head.y, 0, lambda j: IRON, axis='z', cap_top=True)
    rod(M, (head.x, head.y - 0.2, 0), (head.x, 3.4, 0), 0.02, IRON, caps=False)
    bx(M, head.x - 0.16, head.x + 0.16, 3.0, 3.4, -0.12, 0.12, '#c8a050', drop='')
    sweep(M, [(head.x, 3.0, 0), (head.x, 2.75, 0), (head.x + 0.12, 2.6, 0), (head.x + 0.24, 2.7, 0), (head.x + 0.22, 2.85, 0)], 0.035, 4, IRON)
    P.col(0, -0.3, 0, 3.4, 3.85, 3.4)
    P.colliders[-1]['noStand'] = True
    P.spot('hook', (head.x + 0.12, 2.6, 0.0))
    P.spot('cab', (0.0, 1.26, 1.25), a=0.0, note='the house door, its front')
    P.spot('top', tuple(head))
    return P


def k_pallet():
    """A plank pallet (0.85 x 1.71) with three sacks on it, 0.51 m."""
    P = KP('harbourPallet')
    W, C = P.wood, P.cloth
    rng = random.Random(47)
    for x in (-0.36, 0.0, 0.36):
        bx(W, x - 0.05, x + 0.05, 0, 0.1, -0.85, 0.85, WOOD_D)
    for z in (-0.72, -0.36, 0.0, 0.36, 0.72):
        bx(W, -0.42, 0.42, 0.1, 0.14, z - 0.13, z + 0.13, vary(rng, WOOD_L, 0.05))
    for (z, c) in ((-0.48, '#d8c8a0'), (0.0, '#cbb98f'), (0.48, '#d8c8a0')):
        rock(C, 0.0, 0.3, z, 0.34, 0.2, 0.22, c, rng, nu=6, nv=4, k=0.05, flat=0.75)
    P.col(0, 0, 0, 0.85, 0.5, 1.71)
    P.spot('top', (0.0, 0.5, 0.0))
    return P


# ================================================================ KESH
# ---------------------------------------------------------------- the granite house S36 (8.1 wide x 4.9 deep x 3.55)
def keyhole(cx, y0, hw, nr, rr, cyc):
    """A keyhole (horseshoe) outline from its right foot up and round to its left foot."""
    pts = [Vector((cx + hw, y0, 0))]
    a0 = math.asin(hw / rr)
    for i in range(nr + 1):
        a = -PI / 2 + a0 + (2 * PI - 2 * a0) * i / nr   # from the right neck round the top to the left neck
        pts.append(Vector((cx + rr * math.cos(a), cyc + rr * math.sin(a), 0)))
    pts.append(Vector((cx - hw, y0, 0)))
    return pts


def k_granite_house():
    P = KP('graniteHouse')
    S, W, M = P.stone, P.wood, P.metal
    rng = random.Random(36)
    HW, D, H = 4.05, 2.45, 3.2         # half width (x), half depth (z), the wall's top
    ZF = D                              # the front face
    DX = 2.9                            # the door's axis
    BU, BV = 1.35, 0.72
    # ---- the walls: back and ends whole, the front round the door and the window
    bx(S, -HW, HW, -0.3, H, -D, -D + 0.01, GRANITE, drop='-y +y +z -x +x', rng=rng, bu=BU, bv=BV, k=0.035)   # (back)
    for s in (-1, 1):
        x = s * HW
        panel(S, (x, -0.3, -D if s > 0 else D), (0, 0, 2 * D * (1 if s > 0 else -1)), (0, H + 0.3, 0), (s, 0, 0), GRANITE, rng, BU, BV, 0.035)
    # front: regions (x0, x1, y0, y1)
    WX0, WX1, WY0, WY1 = -2.2, -0.9, 1.0, 2.25     # the lattice window
    DX0, DX1, DY1 = DX - 0.8, DX + 0.8, 3.0          # the keyhole surround's box
    regions = [(-HW, WX0, -0.3, H), (WX0, WX1, -0.3, WY0), (WX0, WX1, WY1, H), (WX1, DX0, -0.3, H), (DX0, DX1, DY1, H), (DX1, HW, -0.3, H)]
    for (x0, x1, y0, y1) in regions:
        panel(S, (x0, y0, ZF), (x1 - x0, 0, 0), (0, y1 - y0, 0), (0, 0, 1), GRANITE, rng, BU, BV, 0.035)
    # a footing course (peach) round the foot, proud 0.06
    for (o, u, out) in (((-HW - 0.06, -0.3, ZF + 0.06), (DX0 + HW + 0.06, 0, 0), (0, 0, 1)), ((DX1, -0.3, ZF + 0.06), (HW + 0.06 - DX1, 0, 0), (0, 0, 1)),
                        ((HW + 0.06, -0.3, -D - 0.06), (-2 * HW - 0.12, 0, 0), (0, 0, -1)),
                        ((HW + 0.06, -0.3, ZF + 0.06), (0, 0, -2 * D - 0.12), (1, 0, 0)), ((-HW - 0.06, -0.3, -D - 0.06), (0, 0, 2 * D + 0.12), (-1, 0, 0))):
        panel(S, o, u, (0, 0.65, 0), out, PEACH_D, rng, 1.6, None, 0.03)
        ov, uv = Vector(o), Vector(u)
        poly(S, [ov + Vector((0, 0.65, 0)), ov + uv + Vector((0, 0.65, 0)), ov + uv + Vector((0, 0.65, 0)) - Vector(out) * 0.06, ov + Vector((0, 0.65, 0)) - Vector(out) * 0.06], PEACH_D, (0, 1, 0))
    # the red band round the walls at 2.45–2.7 (proud 0.04)
    for (o, u, out) in (((-HW - 0.04, 2.45, ZF + 0.04), (DX0 + HW + 0.04, 0, 0), (0, 0, 1)), ((DX1, 2.45, ZF + 0.04), (HW + 0.04 - DX1, 0, 0), (0, 0, 1)),
                        ((HW + 0.04, 2.45, -D - 0.04), (-2 * HW - 0.08, 0, 0), (0, 0, -1)),
                        ((HW + 0.04, 2.45, ZF + 0.04), (0, 0, -2 * D - 0.08), (1, 0, 0)), ((-HW - 0.04, 2.45, -D - 0.04), (0, 0, 2 * D + 0.08), (-1, 0, 0))):
        ov, uv = Vector(o), Vector(u)
        poly(S, [ov, ov + uv, ov + uv + Vector((0, 0.25, 0)), ov + Vector((0, 0.25, 0))], RED, out)
        poly(S, [ov + Vector((0, 0.25, 0)), ov + uv + Vector((0, 0.25, 0)), ov + uv + Vector((0, 0.25, 0)) - Vector(out) * 0.04, ov + Vector((0, 0.25, 0)) - Vector(out) * 0.04], RED, (0, 1, 0))
    # the cornice (pale), the parapet (granite) and its teal coping; the flat roof inside
    bx(S, -HW - 0.12, HW + 0.12, H, H + 0.14, -D - 0.12, D + 0.12, PALE, drop='-y +y')
    poly(S, [(-HW - 0.12, H, -D - 0.12), (HW + 0.12, H, -D - 0.12), (HW + 0.12, H, D + 0.12), (-HW - 0.12, H, D + 0.12)], PALE, (0, -1, 0))
    PT = 0.25
    for (x0, x1, z0, z1) in ((-HW, HW, D - PT, D), (-HW, HW, -D, -D + PT), (-HW, -HW + PT, -D + PT, D - PT), (HW - PT, HW, -D + PT, D - PT)):
        bx(S, x0, x1, H + 0.14, H + 0.5, z0, z1, GRANITE_L, drop='-y +y', rng=rng, bu=1.6, k=0.03)
        bx(S, x0 - 0.04, x1 + 0.04, H + 0.5, H + 0.6, z0 - 0.04, z1 + 0.04, TEAL, drop='-y')
    panel(S, (-HW + PT, H + 0.14, D - PT), (2 * (HW - PT), 0, 0), (0, 0, -2 * (D - PT)), (0, 1, 0), SAND, rng, 2.0, 1.6, 0.03)
    # two dome caps on the front corners
    for s in (-1, 1):
        cx = s * (HW - 0.32)
        bx(S, cx - 0.36, cx + 0.36, H + 0.6, H + 0.95, D - 0.68, D + 0.04, GRANITE_L, drop='-y')
        lathe(S, [(0.3, 0.0), (0.3, 0.08)], 8, cx, H + 0.95, D - 0.32, lambda j: TEAL, cap_top=True)
        dome(S, cx, H + 1.03, D - 0.32, 0.29, 8, 2, PEACH, finial=0.14)
    # ---- the keyhole door: a teal lattice frame round a horseshoe opening, the reveal, a dark wood leaf set back
    y0, nhw, rr, cyc = 0.0, 0.56, 0.66, 1.95
    inner = [Vector((DX + p.x, p.y, ZF + 0.03)) for p in keyhole(0.0, y0, nhw, 12, rr, cyc)]
    outer_path = [(DX1, 0.0), (DX1, DY1), (DX0, DY1), (DX0, 0.0)]
    outer = [Vector((p.x, p.y, ZF + 0.03)) for p in resample([(x, y, 0) for (x, y) in outer_path], len(inner) - 1)]
    loop_strip(S, inner, outer, TEAL, (0, 0, 1), colfn=lambda i: TEAL if i % 2 else TEAL_L)
    # the frame's outer edge (its thickness) and a pale sill
    for (a, b, out) in (((DX0, 0, 0), (DX0, DY1, 0), (-1, 0, 0)), ((DX1, 0, 0), (DX1, DY1, 0), (1, 0, 0)), ((DX0, DY1, 0), (DX1, DY1, 0), (0, 1, 0))):
        A, B = Vector((a[0], a[1], ZF)), Vector((b[0], b[1], ZF))
        poly(S, [A, B, B + Vector((0, 0, 0.03)), A + Vector((0, 0, 0.03))], TEAL, out)
    # lattice studs on the frame (a calm diamond each side)
    for (sx, sy) in ((DX - 0.68, 2.6), (DX + 0.68, 2.6)):
        poly(S, [(sx, sy - 0.1, ZF + 0.05), (sx + 0.08, sy, ZF + 0.05), (sx, sy + 0.1, ZF + 0.05), (sx - 0.08, sy, ZF + 0.05)], ORANGE, (0, 0, 1))
    back = [p - Vector((0, 0, 0.32)) for p in inner]
    for i in range(len(inner) - 1):
        q = [inner[i], inner[i + 1], back[i + 1], back[i]]
        mid = sum(q, Vector()) / 4
        poly(S, q, shade(GRANITE, 0.88), Vector((DX - mid.x, cyc - mid.y if mid.y > 1.3 else 0, 0)))
    zl = back[0].z + 0.002
    neck = back[1].y
    poly(W, [(DX - nhw, 0.0, zl), (DX + nhw, 0.0, zl), (DX + nhw, neck, zl), (DX - nhw, neck, zl)], WOOD_D, (0, 0, 1))
    arc_ = back[1:-1]
    for i in range(len(arc_) - 1):
        poly(W, [(DX, cyc, zl), (arc_[i].x, arc_[i].y, zl), (arc_[i + 1].x, arc_[i + 1].y, zl)], WOOD_D, (0, 0, 1))
    poly(W, [(DX - nhw, neck, zl), (DX + nhw, neck, zl), (DX, cyc, zl)], WOOD_D, (0, 0, 1))
    # the leaf's planks (three pale lines) and a ring handle
    for x in (-0.28, 0.0, 0.28):
        poly(W, [(DX + x - 0.012, 0.05, back[0].z + 0.006), (DX + x + 0.012, 0.05, back[0].z + 0.006), (DX + x + 0.012, 2.2, back[0].z + 0.006), (DX + x - 0.012, 2.2, back[0].z + 0.006)], WOOD, (0, 0, 1))
    torus(M, 0.07, 0.012, 8, 3, BRASS, M=T(DX + 0.3, 1.1, back[0].z + 0.03))
    bx(S, DX0 - 0.05, DX1 + 0.05, -0.05, 0.08, ZF, ZF + 0.3, PALE, drop='-y -z')
    # ---- the lattice window: a pale surround, a dark back, a teal grid
    zw = ZF - 0.12
    poly(S, [(WX0, WY0, zw), (WX1, WY0, zw), (WX1, WY1, zw), (WX0, WY1, zw)], '#2a2622', (0, 0, 1))
    for (x0, x1, yy0, yy1, out) in ((WX0, WX1, WY0, WY0, (0, 1, 0)), (WX0, WX1, WY1, WY1, (0, -1, 0))):
        poly(S, [(x0, yy0, zw), (x1, yy0, zw), (x1, yy0, ZF), (x0, yy0, ZF)], shade(GRANITE, 0.9), out)
    for (xx, out) in ((WX0, (1, 0, 0)), (WX1, (-1, 0, 0))):
        poly(S, [(xx, WY0, zw), (xx, WY1, zw), (xx, WY1, ZF), (xx, WY0, ZF)], shade(GRANITE, 0.86), out)
    bx(S, WX0 - 0.12, WX1 + 0.12, WY0 - 0.14, WY0, ZF, ZF + 0.12, PALE, drop='-z')
    for i in range(1, 4):
        x = WX0 + (WX1 - WX0) * i / 4
        bx(M, x - 0.025, x + 0.025, WY0, WY1, zw + 0.03, zw + 0.08, TEAL, drop='-z -y +y')
    for i in range(1, 4):
        y = WY0 + (WY1 - WY0) * i / 4
        bx(M, WX0, WX1, y - 0.025, y + 0.025, zw + 0.08, zw + 0.12, TEAL, drop='-z -x +x')
    # ---- the wooden lattice gate in the west end wall (the original's gate 23): a frame and a diamond lattice
    gz0, gz1, gy1 = -1.2, 1.0, 2.35
    xg = -HW - 0.02
    poly(S, [(xg, 0.0, gz0), (xg, 0.0, gz1), (xg, gy1, gz1), (xg, gy1, gz0)], '#2a2622', (-1, 0, 0))
    for (za, zb, ya, yb) in ((gz0 - 0.12, gz0, 0.0, gy1 + 0.12), (gz1, gz1 + 0.12, 0.0, gy1 + 0.12), (gz0, gz1, gy1, gy1 + 0.12)):
        bx(W, xg - 0.08, xg, ya, yb, za, zb, WOOD_D, drop='+x -y')
    for i in range(-3, 4):
        for s in (-1, 1):
            # diagonal slats clipped to the frame: endpoints on the frame's edges
            zc = (gz0 + gz1) / 2 + i * 0.55
            a = Vector((xg - 0.05, 0.0, zc - s * gy1 / 2))
            b = Vector((xg - 0.05, gy1, zc + s * gy1 / 2))
            # clip along z to [gz0, gz1]
            def clipz(p, q):
                if p.z < gz0:
                    t = (gz0 - p.z) / (q.z - p.z); p = p.lerp(q, t)
                if p.z > gz1:
                    t = (gz1 - p.z) / (q.z - p.z); p = p.lerp(q, t)
                return p
            if max(a.z, b.z) < gz0 or min(a.z, b.z) > gz1:
                continue
            a2, b2 = clipz(a, b), clipz(b, a)
            if (b2 - a2).length > 0.1:
                rod(W, tuple(a2), tuple(b2), 0.03, WOOD, caps=False)
    # colliders and spots
    P.col(0, -0.3, 0, 2 * HW, H + 0.9, 2 * D)
    P.colliders[-1]['noStand'] = True
    P.spot('door', (DX, 0.0, ZF + 0.7), a=PI, r=0.9, note='where he stands to go in (S36), facing the leaf')
    P.spot('doorFace', (DX, 0.0, ZF), note='the leaf\'s plane, the opening 1.12 wide, 2.6 high')
    P.spot('lantern', (DX - 1.15, 2.05, ZF), note='a doorLantern\'s mount, beside the door (the bracket out +z)')
    P.spot('sign', (DX + 1.05, 2.0, ZF + 0.01), w=0.6, h=0.4, note='a house plate, if a story gives it one')
    P.spot('gate', (-HW - 0.1, 0.0, (gz0 + gz1) / 2), a=-PI / 2, note='the lattice gate in the west end (shut)')
    P.spot('top', (0.0, H + 0.6, 0.0))
    return P


# ---------------------------------------------------------------- lamps: the glass is its own slot (lamp315)
def lantern(P, cx, cy, cz, r=0.13, h=0.3, metal=BRASS, roof=TEAL, hang=False):
    """A six-sided oil lantern standing on (cx, cy, cz): a base, the glass, four corner posts, a roof and a finial.
    Returns the glass's middle."""
    M = P.metal
    lathe(M, [(r * 0.7, 0.0), (r * 1.05, 0.03), (r * 1.05, 0.07)], 6, cx, cy, cz, lambda j: metal, cap_top=True)
    lathe(P.glass, [(r * 0.92, 0.07), (r, 0.07 + h * 0.55), (r * 0.86, 0.07 + h)], 6, cx, cy, cz, lambda j: GLASS, cap_top=False)
    for k in range(3):
        a = 2 * PI * k / 3 + PI / 6
        rod(M, (cx + r * 1.02 * math.sin(a), cy + 0.07, cz + r * 1.02 * math.cos(a)), (cx + r * 0.9 * math.sin(a), cy + 0.07 + h, cz + r * 0.9 * math.cos(a)), 0.012, metal, n=3)
    y1 = cy + 0.07 + h
    lathe(M, [(r * 1.25, 0.0), (r * 1.25, 0.03), (r * 0.25, h * 0.45), (r * 0.12, h * 0.5)], 6, cx, y1, cz, lambda j: roof if j == 1 else metal, cap_top=True)
    lathe(M, [(0.0, h * 0.5), (r * 0.25, h * 0.58), (0.0, h * 0.72)], 6, cx, y1, cz, lambda j: metal, cap_top=False)
    if hang:
        torus(M, 0.04, 0.008, 6, 3, metal, M=T(cx, y1 + h * 0.78, cz))
    return (cx, cy + 0.07 + h * 0.5, cz)


def k_door_lantern():
    """An oil lantern on a bracket beside a house door: the wall plate at the origin (the wall's face, z 0), the arm out
    +z 0.46 with a scroll brace under it, the lantern hanging from its end. Mount it 2.0–2.2 m up."""
    P = KP('doorLantern')
    M = P.metal
    bx(M, -0.07, 0.07, -0.28, 0.12, 0.0, 0.03, COPPER, drop='-z')
    rod(M, (0, 0.04, 0.03), (0, 0.04, 0.5), 0.018, COPPER, n=4)
    sweep(M, [(0, -0.24, 0.03), (0, -0.2, 0.18), (0, -0.08, 0.32), (0, 0.02, 0.4), (0, 0.04, 0.46)], 0.012, 3, COPPER, caps=False)
    torus(M, 0.05, 0.01, 8, 3, COPPER, M=T(0, -0.08, 0.22))
    rod(M, (0, 0.04, 0.46), (0, -0.04, 0.46), 0.008, IRON, n=3, caps=False)
    g = lantern(P, 0.0, -0.5, 0.46, r=0.11, h=0.26, metal=BRASS, roof=TEAL, hang=True)
    P.spot('mount', (0.0, 0.0, 0.0), note='on the wall\'s face, 2.0-2.2 m up; the arm out +z')
    P.spot('lamp', g)
    return P


def k_lantern_post():
    """A tall lantern post (3.1 m): a stepped peach stone foot, a copper post with collars and a red band, a large
    six-sided lantern with a teal roof. The plaza's corners, the oasis edge, the pier's head, the village's path ends,
    and the crater's lantern (56)."""
    P = KP('lanternPost')
    S, M = P.stone, P.metal
    rng = random.Random(56)
    bx(S, -0.38, 0.38, -0.15, 0.22, -0.38, 0.38, PEACH_D, drop='-y', rng=rng)
    bx(S, -0.28, 0.28, 0.22, 0.62, -0.28, 0.28, PEACH, drop='-y', rng=rng)
    bx(S, -0.32, 0.32, 0.62, 0.7, -0.32, 0.32, PALE, drop='-y')
    lathe(M, [(0.1, 0.7), (0.1, 0.82), (0.075, 0.9), (0.06, 2.35), (0.065, 2.35), (0.065, 2.5), (0.06, 2.5), (0.055, 2.62), (0.09, 2.66), (0.09, 2.7)], 8, 0, 0, 0,
          lambda j: STRIPE_RED if j == 4 else COPPER, cap_top=True)
    g = lantern(P, 0.0, 2.7, 0.0, r=0.17, h=0.34, metal=BRASS, roof=TEAL)
    P.col(0, -0.15, 0, 0.76, 0.85, 0.76)
    P.colliders[-1]['noStand'] = True
    P.col(0, 0.7, 0, 0.2, 2.4, 0.2)
    P.colliders[-1]['noStand'] = True
    P.spot('lamp', g)
    P.spot('top', (0.0, 3.25, 0.0))
    return P


def k_street_lamp_double():
    """The double street lamp (1.25 x 1.25 x 4.25): a stone foot, a bronze post, a crossarm with a lantern at each end, a
    teal dome finial."""
    P = KP('streetLampDouble')
    S, M = P.stone, P.metal
    rng = random.Random(32)
    bx(S, -0.4, 0.4, -0.15, 0.5, -0.4, 0.4, PEACH, drop='-y', rng=rng)
    bx(S, -0.46, 0.46, -0.15, 0.12, -0.46, 0.46, PEACH_D, drop='-y')
    bx(S, -0.44, 0.44, 0.5, 0.6, -0.44, 0.44, PALE, drop='-y')
    lathe(M, [(0.14, 0.6), (0.14, 0.75), (0.09, 0.9), (0.075, 3.45), (0.11, 3.5), (0.11, 3.58)], 8, 0, 0, 0, lambda j: BRONZE, cap_top=True)
    bx(M, -0.12, 0.12, 2.0, 2.18, -0.12, 0.12, STRIPE_RED, drop='')
    for s in (-1, 1):
        sweep(M, [(0, 3.3, 0), (s * 0.2, 3.42, 0), (s * 0.42, 3.5, 0), (s * 0.55, 3.48, 0)], 0.025, 4, BRONZE, caps=False)
        sweep(M, [(0, 3.05, 0), (s * 0.18, 3.12, 0), (s * 0.3, 3.28, 0), (s * 0.42, 3.45, 0)], 0.016, 3, BRONZE, caps=False)
        lantern(P, s * 0.55, 3.46, 0.0, r=0.13, h=0.3, metal=BRASS, roof=TEAL)
    lathe(S, [(0.13, 0.0), (0.13, 0.06)], 8, 0, 3.58, 0, lambda j: TEAL, cap_top=True)
    dome(S, 0, 3.64, 0, 0.13, 8, 2, TEAL_L, finial=0.42)
    P.col(0, -0.15, 0, 0.9, 0.75, 0.9)
    P.colliders[-1]['noStand'] = True
    P.col(0, 0.6, 0, 0.24, 3.0, 0.24)
    P.colliders[-1]['noStand'] = True
    P.spot('lampW', (-0.55, 3.68, 0.0))
    P.spot('lampE', (0.55, 3.68, 0.0))
    P.spot('top', (0.0, 4.25, 0.0))
    return P


def k_lattice_panel():
    """A teal lattice wall panel (2.1 x 0.3 x 2.0): a peach plinth with a pale coping, a teal frame with a square
    lattice and an orange diamond boss at its middle."""
    P = KP('latticePanel')
    S, M = P.stone, P.metal
    rng = random.Random(31)
    hw = 1.06
    bx(S, -hw, hw, -0.1, 0.38, -0.16, 0.16, PEACH, drop='-y', rng=rng, bu=1.06)
    bx(S, -hw - 0.03, hw + 0.03, 0.38, 0.46, -0.19, 0.19, PALE, drop='-y')
    y0, y1, fw = 0.46, 2.0, 0.07
    bx(M, -hw + 0.02, -hw + 0.02 + fw, y0, y1, -0.05, 0.05, TEAL, drop='-y')
    bx(M, hw - 0.02 - fw, hw - 0.02, y0, y1, -0.05, 0.05, TEAL, drop='-y')
    bx(M, -hw + 0.02, hw - 0.02, y1 - fw, y1, -0.05, 0.05, TEAL, drop='-x +x')
    for i in range(1, 6):
        x = -hw + 0.02 + fw + (2 * hw - 0.04 - 2 * fw) * i / 6
        bx(M, x - 0.018, x + 0.018, y0, y1 - fw, -0.025, 0.025, TEAL_L, drop='-y +y')
    for i in range(1, 5):
        y = y0 + (y1 - fw - y0) * i / 5
        bx(M, -hw + 0.02 + fw, hw - 0.02 - fw, y - 0.018, y + 0.018, -0.03, 0.03, TEAL_L, drop='-x +x')
    for zf, out in ((0.032, (0, 0, 1)), (-0.032, (0, 0, -1))):
        poly(M, [(0, 1.05, zf), (0.16, 1.23, zf), (0, 1.41, zf), (-0.16, 1.23, zf)], ORANGE, out)
    P.col(0, -0.1, 0, 2.12, 2.1, 0.32)
    P.colliders[-1]['noStand'] = True
    P.spot('anchor', (0.0, 0.0, 0.0), note='panels tile 2.12 m along x; a latticePillar at a corner or a break')
    return P


def k_lattice_pillar():
    """A teal pillar with a lattice inlay (0.3 x 0.3 x 1.35), a pale cap and a small dome."""
    P = KP('latticePillar')
    S, M = P.stone, P.metal
    bx(S, -0.17, 0.17, -0.1, 0.12, -0.17, 0.17, PEACH_D, drop='-y')
    bx(M, -0.14, 0.14, 0.12, 1.12, -0.14, 0.14, TEAL, drop='-y')
    for (n, o, u) in (((0, 0, 1), (0, 0, 0.142), (1, 0, 0)), ((0, 0, -1), (0, 0, -0.142), (1, 0, 0)), ((1, 0, 0), (0.142, 0, 0), (0, 0, 1)), ((-1, 0, 0), (-0.142, 0, 0), (0, 0, 1))):
        c = Vector(o) + Vector((0, 0.62, 0))
        uu, vv = Vector(u) * 0.08, Vector((0, 0.3, 0))
        poly(M, [c - vv, c + uu, c + vv, c - uu], ORANGE, n)
    bx(S, -0.19, 0.19, 1.12, 1.2, -0.19, 0.19, PALE, drop='-y')
    dome(S, 0, 1.2, 0, 0.12, 6, 2, TEAL_L, finial=0.06)
    P.col(0, -0.1, 0, 0.34, 1.45, 0.34)
    P.colliders[-1]['noStand'] = True
    P.spot('top', (0.0, 1.35, 0.0))
    return P


def k_drying_rack():
    """A drying rack (1.4 x 1.0 x 1.7): two A-frames of poles, two rails, cloths hung over them."""
    P = KP('dryingRack')
    W, C = P.wood, P.cloth
    for x in (-0.66, 0.66):
        for s in (-1, 1):
            rod(W, (x, 0.0, s * 0.45), (x, 1.62, s * 0.06), 0.03, WOOD_D)
        rod(W, (x, 0.5, -0.33), (x, 0.5, 0.33), 0.02, WOOD_D, caps=False)
    for s in (-1, 1):
        rod(W, (-0.72, 1.5, s * 0.09), (0.72, 1.5, s * 0.09), 0.025, WOOD)
    # three cloths over the rails: each a sheet down both sides
    for i, x0 in enumerate((-0.6, -0.2, 0.22)):
        w = 0.36
        col = CLOTHS[i]
        for s in (-1, 1):
            def fn(u, v, s=s, x0=x0, w=w):
                return (x0 + u * w, 1.53 - v * 0.72, s * (0.11 + 0.18 * v) + 0.015 * math.sin(u * PI * 2 + v))
            kit122_poly.sheet2(C, 2, 3, fn, col, th=0.008)
        kit122_poly.grid(C, 2, 1, lambda u, v, x0=x0, w=w: (x0 + u * w, 1.54, -0.11 + 0.22 * v), col, flip=True)
    P.col(0, 0, 0, 1.4, 1.65, 1.0)
    P.colliders[-1]['noStand'] = True
    return P


# ================================================================ CRATER
def k_horned_statue():
    """A horned figure on a pedestal (0.9 x 0.8 x 2.5): a robed body with folded arms, a round head, two horns curling
    up and out; weathered stone."""
    P = KP('hornedStatue')
    S = P.stone
    rng = random.Random(55)
    bx(S, -0.45, 0.45, -0.15, 0.5, -0.38, 0.38, OLD_D, drop='-y', rng=rng)
    bx(S, -0.48, 0.48, 0.5, 0.6, -0.41, 0.41, OLD, drop='-y')
    sx_, sz_ = 1.0, 0.78
    prof = [(0.34, 0.6), (0.33, 0.95), (0.28, 1.4), (0.3, 1.62), (0.2, 1.74), (0.1, 1.8)]
    lathe(S, prof, 8, 0, 0, 0, lambda j: vary(rng, OLD, 0.03), cap_top=True)
    # (squash the body front to back: a second, narrower robe front plate reads the folds)
    bx(S, -0.24, 0.24, 1.12, 1.32, 0.18, 0.34, OLD_D, drop='-z -y')   # the folded arms
    prism(S, [(-0.06, 0.62, 0.3), (0.06, 0.62, 0.3), (0.06, 0.62, 0.33), (-0.06, 0.62, 0.33)], [(-0.04, 1.1, 0.27), (0.04, 1.1, 0.27), (0.04, 1.1, 0.3), (-0.04, 1.1, 0.3)], OLD_D, lambda c: Vector((0, 0, 1)) if c.z > 0.3 else Vector((c.x, 0, 0)))
    lathe(S, [(0.0, 1.78), (0.16, 1.84), (0.2, 1.98), (0.18, 2.1), (0.1, 2.18), (0.0, 2.2)], 8, 0, 0, 0.02, lambda j: OLD, cap_top=False)
    # the eyes: two dark slits on the face
    for s in (-1, 1):
        poly(S, [(s * 0.04, 1.99, 0.205), (s * 0.12, 1.99, 0.19), (s * 0.12, 2.02, 0.19), (s * 0.04, 2.02, 0.205)], DARK, (0, 0, 1))
    for s in (-1, 1):
        pts = [(s * 0.15, 2.06, 0.02), (s * 0.3, 2.12, 0.0), (s * 0.4, 2.26, -0.02), (s * 0.42, 2.42, 0.0), (s * 0.36, 2.52, 0.03)]
        sweep(S, pts, 0.065, 6, OLD_D, rfun=lambda i: 1.0 - i * 0.2)
    P.col(0, -0.15, 0, 0.9, 2.5, 0.8)
    P.colliders[-1]['noStand'] = True
    P.spot('top', (0.0, 2.52, 0.0))
    return P


def k_crypt_gate():
    """CRYPTGATE-1912 (the owner 20.12: the first gateway was boxy and poor; ?cryptgate=old places k_crypt_gate_old): the
    crater's gateway as the original's (body 54, the study's orig-crater.png), 6.0 x 0.95 x 4.3: ONE wall of large calm
    stones whose top rises from low shoulders (2.95 m) in a bell curve to a round crown (4.15 m) under a straight
    coping, moss on the low shoulders; a round-arched way through it (1.66 m wide, 3.13 m at the crown) with a proud
    voussoir ring and keystone springing from two pilasters' imposts; a proud plinth. The two wrought-iron leaves (bars,
    rails, two rings each, their tops following the arch) stand fully open, square to the wall in front of it, so the way
    keeps its width."""
    P = KP('cryptGate')
    S, M = P.stone, P.metal
    rng = random.Random(1912)
    D, OW, HW = 0.47, 0.83, 3.0
    SPRING, BASE, IMP = 2.3, 0.45, 0.16
    SH, CROWN, CAP, OV = 2.35, 4.15, 0.14, 0.06

    def top(x):
        a = abs(x)
        if a >= SH:
            return 2.95
        t = (SH - a) / SH
        return 2.95 + (CROWN - 2.95) * t * t * (3 - 2 * t)

    def arch(x):
        return SPRING + math.sqrt(max(0.0, OW * OW - x * x))

    # the x samples the curves need: the arch's (by angle) and the bell's
    xs = {-HW, HW, -OW, OW}
    xs |= {round(OW * math.cos(PI * k / 8), 5) for k in range(9)}
    xs |= {round(-SH + 2 * SH * k / 16, 5) for k in range(17)}
    XS = sorted(xs)
    # the wall's two faces, course by course, each stone one calm tone; a stone the curves cut is split into columns
    ys = [BASE]
    while ys[-1] < CROWN:
        ys.append(ys[-1] + rng.uniform(0.44, 0.56))
    for j in range(len(ys) - 1):
        y0, y1 = ys[j], ys[j + 1]
        cuts, x = [-HW], -HW + rng.uniform(0.2, 0.8)
        while x < HW - 0.3:
            cuts.append(x)
            x += rng.uniform(0.7, 0.95)
        cuts.append(HW)
        for i in range(len(cuts) - 1):
            x0, x1 = cuts[i], cuts[i + 1]
            c = vary(rng, OLD, 0.05)
            pts = [x0] + [v for v in XS if x0 + 1e-4 < v < x1 - 1e-4] + [x1]
            run = None
            cols = []
            for a, b in zip(pts, pts[1:]):
                inside = abs((a + b) / 2) < OW
                la, lb = (max(y0, arch(a)), max(y0, arch(b))) if inside else (y0, y0)
                ha, hb = min(y1, top(a)), min(y1, top(b))
                if ha <= la + 1e-4 and hb <= lb + 1e-4:
                    cols.append(None)
                    continue
                full = la == y0 and lb == y0 and ha == y1 and hb == y1
                cols.append((a, b, la, lb, max(ha, la), max(hb, lb), full))
            # merge runs of full columns into one quad
            merged = []
            for q in cols:
                if q and q[6] and merged and merged[-1] and merged[-1][6] and abs(merged[-1][1] - q[0]) < 1e-6:
                    merged[-1] = (merged[-1][0], q[1]) + merged[-1][2:4] + q[4:]
                else:
                    merged.append(q)
            for q in merged:
                if not q:
                    continue
                a, b, la, lb, ha, hb, _ = q
                for z, o in ((D, 1), (-D, -1)):
                    pp = [(a, la, z), (b, lb, z), (b, hb, z), (a, ha, z)]
                    pp = [p for k_, p in enumerate(pp) if (Vector(p) - Vector(pp[k_ - 1])).length > 1e-5]
                    if len(pp) >= 3:
                        poly(S, pp, c, (0, 0, o))
    # the wall's ends
    for s in (-1, 1):
        panel(S, (s * HW, BASE, -s * D), (0, 0, 2 * s * D), (0, 2.95 - BASE, 0), (s, 0, 0), OLD, rng, 0.95, 0.5, 0.05)
    # the coping along the top line: proud OV on both faces and the ends, CAP thick; moss on the low shoulders
    cx = [-HW - OV] + [v for v in XS if -HW < v < HW] + [HW + OV]
    ty = lambda x: top(max(-HW, min(HW, x)))
    for a, b in zip(cx, cx[1:]):
        ya, yb = ty(a), ty(b)
        m = abs((a + b) / 2)
        ctop = vary(rng, MOSS if m > SH - 0.1 else (MOSS_L if rng.random() < 0.18 else OLD_D), 0.05)
        poly(S, [(a, ya + CAP, D + OV), (b, yb + CAP, D + OV), (b, yb + CAP, -D - OV), (a, ya + CAP, -D - OV)], ctop, (0, 1, 0))
        cc = vary(rng, OLD_D, 0.04)
        poly(S, [(a, ya, D + OV), (b, yb, D + OV), (b, yb + CAP, D + OV), (a, ya + CAP, D + OV)], cc, (0, 0, 1))
        poly(S, [(a, ya, -D - OV), (b, yb, -D - OV), (b, yb + CAP, -D - OV), (a, ya + CAP, -D - OV)], cc, (0, 0, -1))
    for s in (-1, 1):
        poly(S, [(s * (HW + OV), 2.95, -D - OV), (s * (HW + OV), 2.95, D + OV), (s * (HW + OV), 2.95 + CAP, D + OV), (s * (HW + OV), 2.95 + CAP, -D - OV)], OLD_D, (s, 0, 0))
        # moss creeping down the shoulders' faces under the coping
        for z in (D + 0.003, -D - 0.003):
            ex = s * HW
            poly(S, [(ex - s * 0.95, 2.95, z), (ex, 2.95, z), (ex, 2.6, z), (ex - s * 0.4, 2.72, z)], MOSS, (0, 0, 1 if z > 0 else -1))
    # the plinth either side of the way, the threshold
    for s in (-1, 1):
        bx(S, s * OW, s * (HW + 0.08), -0.2, BASE, -D - 0.08, D + 0.08, OLD_D, drop='-y', rng=rng, bu=0.9, k=0.05)
    bx(S, -OW, OW, -0.05, 0.06, -D, D, OLD_D, drop='-y')
    # the jambs (the way's sides) to the imposts, the pilasters on both faces, the imposts through the wall
    for s in (-1, 1):
        panel(S, (s * OW, BASE, D), (0, 0, -2 * D), (0, SPRING - IMP - BASE, 0), (-s, 0, 0), OLD, rng, None, 0.5, 0.05)
        for o in (1, -1):
            z0, z1 = sorted((o * D, o * (D + 0.06)))
            bx(S, s * OW, s * (OW + 0.5), BASE, SPRING - IMP, z0, z1, OLD, drop='-y ' + ('-z' if o > 0 else '+z'), rng=rng, bv=0.5, k=0.05)
        bx(S, s * (OW - 0.04), s * (OW + 0.58), SPRING - IMP, SPRING, -D - 0.1, D + 0.1, OLD_D, drop='', rng=rng)
    # the soffit under the arch (to the ring's proud faces), the voussoir ring and keystone on both faces
    RP, RW = 0.05, 0.32
    NV = 9
    for k in range(8):
        a0, a1 = PI * k / 8, PI * (k + 1) / 8
        pa = (OW * math.cos(a0), SPRING + OW * math.sin(a0))
        pb = (OW * math.cos(a1), SPRING + OW * math.sin(a1))
        mx, my = (pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2
        poly(S, [(pa[0], pa[1], -D - RP), (pb[0], pb[1], -D - RP), (pb[0], pb[1], D + RP), (pa[0], pa[1], D + RP)], vary(rng, OLD_D, 0.04), (-mx, SPRING - my, 0))
    for v in range(NV):
        a0, a1 = PI * v / NV, PI * (v + 1) / NV
        key = v == NV // 2
        ro, rp = OW + RW + (0.14 if key else 0.0), RP + (0.04 if key else 0.0)
        c = vary(rng, shade(OLD, 1.07), 0.04)
        steps = 2
        for o in (1, -1):
            zf = o * (D + rp)
            for t in range(steps):
                b0, b1 = a0 + (a1 - a0) * t / steps, a0 + (a1 - a0) * (t + 1) / steps
                i0 = (OW * math.cos(b0), SPRING + OW * math.sin(b0)); i1 = (OW * math.cos(b1), SPRING + OW * math.sin(b1))
                o0 = (ro * math.cos(b0), SPRING + ro * math.sin(b0)); o1 = (ro * math.cos(b1), SPRING + ro * math.sin(b1))
                poly(S, [(i0[0], i0[1], zf), (i1[0], i1[1], zf), (o1[0], o1[1], zf), (o0[0], o0[1], zf)], c, (0, 0, o))
                bm = (b0 + b1) / 2
                poly(S, [(o0[0], o0[1], o * D), (o1[0], o1[1], o * D), (o1[0], o1[1], zf), (o0[0], o0[1], zf)], c, (math.cos(bm), math.sin(bm), 0))
            # the ring's joints show as the voussoirs' own side faces where they stand prouder (the keystone), and at
            # the springing
            for a_ in ((a0, a1) if key else ((a0,) if v == 0 else ((a1,) if v == NV - 1 else ()))):
                i_ = (OW * math.cos(a_), SPRING + OW * math.sin(a_)); o_ = (ro * math.cos(a_), SPRING + ro * math.sin(a_))
                side = -1 if a_ == a0 else 1
                poly(S, [(i_[0], i_[1], o * D), (o_[0], o_[1], o * D), (o_[0], o_[1], zf), (i_[0], i_[1], zf)], c, (-math.sin(a_) * side, math.cos(a_) * side, 0))
    # the two leaves: open square to the wall, in front of it (+z), hinged at the way's sides; a leaf's top the arch's
    # line it closes under
    lw, hz = OW - 0.08, D + 0.1
    for s in (-1, 1):
        hx = s * (OW - 0.05)
        Q = lambda u, v: (hx, v, hz + u)
        tp = lambda u: arch(OW - 0.05 - u) - 0.05
        for i in range(6):
            u = 0.02 + (lw - 0.04) * i / 5
            rod(M, Q(u, 0.06), Q(u, tp(u)), 0.026 if i in (0, 5) else 0.016, IRON, n=4, caps=False)
        for v in (0.12, 1.1, 1.95):
            rod(M, Q(0.0, v), Q(lw, v), 0.022, IRON, n=4, caps=False)
        rod_path = [Q(lw * k / 6, tp(lw * k / 6)) for k in range(7)]
        sweep(M, rod_path, 0.024, 4, IRON, caps=False, rot=PI / 4)
        for uc in (lw * 0.27, lw * 0.73):
            T_ = Matrix.Translation(Q(uc, 1.525)) @ Matrix.Rotation(PI / 2, 4, 'Y')
            torus(M, 0.165, 0.016, 10, 3, IRON, T_)
        # a spear point on each bar's top
        for i in range(1, 5):
            u = 0.02 + (lw - 0.04) * i / 5
            y = tp(u)
            base = [(hx - 0.025, y, hz + u - 0.025), (hx + 0.025, y, hz + u - 0.025), (hx + 0.025, y, hz + u + 0.025), (hx - 0.025, y, hz + u + 0.025)]
            for q in range(4):
                a_, b_ = base[q], base[(q + 1) % 4]
                poly(M, [a_, b_, (hx, y + 0.12, hz + u)], IRON, ((a_[0] + b_[0]) / 2 - hx, 0.2, (a_[2] + b_[2]) / 2 - hz - u))
        P.col(hx, -0.05, hz + lw / 2, 0.08, 2.6, lw)
        P.colliders[-1]['noStand'] = True
    P.col(-(OW + HW) / 2, -0.2, 0, HW - OW, 4.1, 2 * D)
    P.colliders[-1]['noStand'] = True
    P.col((OW + HW) / 2, -0.2, 0, HW - OW, 4.1, 2 * D)
    P.colliders[-1]['noStand'] = True
    P.spot('way', (0.0, 0.0, 0.0), note='the way through, 1.66 m wide, 3.13 m at the arch\'s crown')
    P.spot('pillarW', (-1.91, 0.0, 0.0))
    P.spot('pillarE', (1.91, 0.0, 0.0))
    P.spot('top', (0.0, CROWN + CAP, 0.0))
    return P


def k_crypt_gate_old():
    """(CRYPTGATE-1912: the first gateway, placed under ?cryptgate=old.) The crater's mossy gateway (6.0 x 0.95 x 4.0):
    two broad rubble pillars (2.17 m each) either side of a 1.66 m way in, a lintel over it with a mossy rock, an iron
    grille whose two leaves stand open against the reveals."""
    P = KP('cryptGateOld')
    S, M = P.stone, P.metal
    rng = random.Random(54)
    D = 0.47
    OW = 0.83     # half the way in
    for s in (-1, 1):
        # each pillar stepped: a broad rubble body to 2.9 m, its inner half on to 3.7 m with a cap; a proud plinth
        # course at the foot; loose rubble with moss on the lower step's top
        x0, x1 = sorted((s * OW, s * 3.0))
        xi0, xi1 = sorted((s * OW, s * 2.15))
        bx(S, x0 - 0.08, x1 + 0.08, -0.2, 0.45, -D - 0.08, D + 0.08, OLD_D, rng=rng, bu=0.9, k=0.05)
        bx(S, x0, x1, 0.45, 2.9, -D, D, OLD, drop='-y', rng=rng, bu=0.72, bv=0.6, k=0.07, top=MOSS)
        bx(S, xi0, xi1, 2.9, 3.7, -D + 0.04, D - 0.04, OLD, drop='-y', rng=rng, bu=0.66, bv=0.4, k=0.07)
        bx(S, xi0 - 0.07, xi1 + 0.07, 3.7, 3.88, -D - 0.03, D + 0.03, OLD_D, top=MOSS_L)
        ox = s * 2.6
        rock(S, ox, 2.9, 0.05, 0.42, 0.3, 0.36, OLD, rng, nu=6, nv=3, k=0.2, flat=0.3, colfn=lambda m: vary(rng, MOSS if m.y > 3.05 else OLD_D, 0.06))
        rock(S, ox - s * 0.15, 3.0, -0.2, 0.26, 0.2, 0.22, OLD_D, rng, nu=5, nv=3, k=0.2, flat=0.3, colfn=lambda m: vary(rng, MOSS_L if m.y > 3.1 else OLD_D, 0.06))
        # moss creeping down the step's faces
        for z in (-D - 0.002, D + 0.002):
            ex = s * 3.0
            poly(S, [(ex - s * 0.85, 2.9, z), (ex, 2.9, z), (ex, 2.55, z), (ex - s * 0.35, 2.7, z)], MOSS, (0, 0, 1 if z > 0 else -1))
    # the lintel over the way in, and the mossy rock on top
    bx(S, -OW, OW, 2.75, 3.7, -D, D, OLD_D, drop='+y', rng=rng, bu=0.83, bv=0.5, k=0.05)
    poly(S, [(-OW, 3.7, D), (OW, 3.7, D), (OW, 3.7, -D), (-OW, 3.7, -D)], MOSS, (0, 1, 0))
    rock(S, 0.0, 3.9, 0.0, 0.85, 0.62, 0.48, OLD, rng, nu=7, nv=4, k=0.2, flat=0.2,
         colfn=lambda m: vary(rng, MOSS if m.y > 4.15 else OLD_D, 0.06))
    # the reveals (the way's sides) and its threshold
    bx(S, -OW, OW, -0.05, 0.06, -D, D, OLD_D, drop='-y')
    # the grille's two leaves, open against the reveals (hinged at the front edge, swung in 80 degrees)
    for s in (-1, 1):
        hx, hz = s * (OW - 0.05), D - 0.06
        ang = s * math.radians(80)
        lw, lh = OW - 0.05, 2.6
        def P_(u, v, hx=hx, hz=hz, ang=ang, s=s):
            # u along the leaf from the hinge toward the middle, v up
            return (hx - s * u * math.cos(math.radians(80)), v, hz - u * math.sin(math.radians(80)))
        for i in range(5):
            u = 0.05 + (lw - 0.1) * i / 4
            rod(M, P_(u, 0.08), P_(u, lh), 0.018, IRON, n=3, caps=False)
        for v in (0.12, 1.3, lh - 0.05):
            rod(M, P_(0.0, v), P_(lw, v), 0.022, IRON, n=3, caps=False)
    P.col(-(OW + 3.0) / 2, -0.2, 0, 3.0 - OW, 4.1, 2 * D)
    P.colliders[-1]['noStand'] = True
    P.col((OW + 3.0) / 2, -0.2, 0, 3.0 - OW, 4.1, 2 * D)
    P.colliders[-1]['noStand'] = True
    P.spot('way', (0.0, 0.0, 0.0), note='the way through, 1.66 m wide, 2.75 m high')
    P.spot('pillarW', (-1.91, 0.0, 0.0))
    P.spot('pillarE', (1.91, 0.0, 0.0))
    P.spot('top', (0.0, 4.5, 0.0))
    return P


def k_dead_tree():
    """A thin dead red tree (4.1 m): a leaning trunk, four branches, twigs."""
    P = KP('deadRedTree')
    W = P.wood
    rng = random.Random(59)
    trunk = [(0, -0.2, 0), (0.05, 0.8, 0.02), (0.02, 1.7, -0.04), (-0.08, 2.5, 0.0), (-0.1, 3.2, 0.06)]
    sweep(W, trunk, 0.17, 6, REDTREE, rfun=lambda i: 1.0 - i * 0.17, colfun=lambda j, k: REDTREE if k % 2 else REDTREE_L)
    br = [((0.03, 1.6, -0.03), (0.55, 2.2, 0.1), (0.8, 3.0, 0.25), (0.95, 3.6, 0.2)),
          ((0.0, 2.0, 0.0), (-0.55, 2.6, -0.2), (-0.8, 3.3, -0.4), (-0.75, 3.9, -0.5)),
          ((-0.07, 2.6, 0.02), (-0.2, 3.2, 0.5), (-0.25, 3.7, 0.85), (-0.15, 4.1, 0.95)),
          ((-0.09, 3.0, 0.04), (0.25, 3.5, -0.35), (0.4, 3.9, -0.6))]
    for b in br:
        sweep(W, list(b), 0.075, 5, REDTREE_L, rfun=lambda i: 1.0 - i * 0.26)
        tip = Vector(b[-2])
        for (dx, dy, dz) in ((0.25, 0.3, 0.05), (-0.15, 0.35, -0.2)):
            rod(W, tuple(tip), tuple(tip + Vector((dx, dy, dz))), 0.022, REDTREE, n=3)
    P.col(0, 0, 0, 0.4, 2.6, 0.4)
    P.colliders[-1]['noStand'] = True
    P.spot('top', (0.0, 4.1, 0.0))
    return P


def k_stone_tub():
    """A long stone tub on a foot (3.3 x 1.9 x 1.6), water in it: the School's basin before the mask."""
    P = KP('stoneTub')
    S = P.stone
    rng = random.Random(53)
    bx(S, -1.3, 1.3, -0.15, 0.45, -0.6, 0.6, PEACH_D, drop='-y', rng=rng, bu=1.3)
    def outline(hx, hz, c):
        return [(-hx + c, -hz), (hx - c, -hz), (hx, -hz + c), (hx, hz - c), (hx - c, hz), (-hx + c, hz), (-hx, hz - c), (-hx, -hz + c)]
    ou = outline(1.65, 0.95, 0.35)
    inn = outline(1.42, 0.72, 0.28)
    yb, yt, yw = 0.45, 1.55, 1.38
    lo = [(x, yb, z) for (x, z) in ou]
    hi = [(x, yt, z) for (x, z) in ou]
    prism(S, lo, hi, PEACH, lambda c: Vector((c.x, 0, c.z * 1.6)), rng, k=0.03, caps=(True, False))
    # the rim (a pale ring), the inner wall down to the water, the water
    for i in range(8):
        a, b = ou[i], ou[(i + 1) % 8]
        c, d = inn[(i + 1) % 8], inn[i]
        poly(S, [(a[0], yt, a[1]), (b[0], yt, b[1]), (c[0], yt, c[1]), (d[0], yt, d[1])], PALE, (0, 1, 0))
        poly(S, [(d[0], yt, d[1]), (c[0], yt, c[1]), (c[0], yw, c[1]), (d[0], yw, d[1])], shade(PEACH, 0.9), Vector((-(c[0] + d[0]), 0, -(c[1] + d[1]))))
    poly(S, [(x, yw, z) for (x, z) in inn], WATER, (0, 1, 0))
    # a band of carved suns on the long front (three, calm)
    for x in (-0.9, 0.0, 0.9):
        lathe(S, [(0.16, 0.0), (0.16, 0.03), (0.0, 0.05)], 8, x, 1.0, 0.951, lambda j: PALE, axis='z', cap_top=False)
    P.col(0, -0.15, 0, 3.3, 1.7, 1.9)
    P.colliders[-1]['noStand'] = True
    P.spot('water', (0.0, yw, 0.0))
    P.spot('standS', (0.0, 0.0, 1.45), a=PI, note='where one stands to dip a hand (front)')
    P.spot('standN', (0.0, 0.0, -1.45), a=0.0)
    return P


def k_wire_run():
    """Barbed wire between two X-shaped stone posts (2.95 m): the posts pale stone, the coil dark iron."""
    P = KP('wireRun')
    S, M = P.stone, P.metal
    rng = random.Random(16)
    for x in (-1.47, 1.47):
        bx(S, x - 0.22, x + 0.22, -0.1, 0.12, -0.2, 0.2, SAND_L, drop='-y')
        for s in (-1, 1):
            # a slab leaning ±24 degrees about the run's axis (x): the X seen from the front
            a = s * 0.42
            c, sa = math.cos(a), math.sin(a)
            hw, hh, ht = 0.12, 0.86, 0.08
            def R(px, py, pz, x=x, c=c, sa=sa):
                return (x + px, 0.86 + py * c - pz * sa, py * sa + pz * c)
            lo = [R(-ht, -hh, -hw), R(ht, -hh, -hw), R(ht, -hh, hw), R(-ht, -hh, hw)]
            hi = [R(-ht, hh, -hw), R(ht, hh, -hw), R(ht, hh, hw), R(-ht, hh, hw)]
            cen = Vector(R(0, 0, 0))
            prism(S, lo, hi, vary(rng, SAND_L, 0.03), lambda q, cen=cen: q - cen, caps=(False, True))
    # the coil: a helix along x, radius 0.55 round y 0.62
    pts = []
    turns, per = 10, 8
    for i in range(turns * per + 1):
        t = i / (turns * per)
        a = 2 * PI * turns * t
        pts.append((-1.35 + 2.7 * t, 0.62 + 0.55 * math.cos(a), 0.55 * math.sin(a)))
    sweep(M, pts, 0.014, 3, IRON, caps=False)
    for y in (0.35, 1.25):
        rod(M, (-1.47, y, 0.0), (1.47, y, 0.0), 0.01, IRON, n=3, caps=False)
    P.col(0, -0.1, 0, 3.4, 1.7, 1.2)
    P.colliders[-1]['noStand'] = True
    P.spot('postW', (-1.47, 0.0, 0.0))
    P.spot('postE', (1.47, 0.0, 0.0))
    return P


def k_warn_sign():
    """A warning sign (1.4 x 2.8): a post, a red-bordered triangle, a skull and crossed bones."""
    P = KP('warnSign')
    S, W, M = P.stone, P.wood, P.metal
    bx(S, -0.22, 0.22, -0.1, 0.15, -0.22, 0.22, SAND_L, drop='-y')
    bx(W, -0.06, 0.06, 0.15, 2.0, -0.12, 0.0, WOOD_D, drop='-y')
    tri = [(0.0, 2.8, 0.01), (-0.68, 1.62, 0.01), (0.68, 1.62, 0.01)]
    tin = [(0.0, 2.6, 0.03), (-0.5, 1.74, 0.03), (0.5, 1.74, 0.03)]
    prism(M, [(x, y, -0.02) for (x, y, z) in tri], tri, STRIPE_RED, lambda c: Vector((c.x, c.y - 2.0, 0)) if abs(c.z) < 0.009 else Vector((0, 0, 1 if c.z > 0 else -1)))
    poly(M, tin, PALE, (0, 0, 1))
    # the skull and bones
    lathe(M, [(0.15, 0.0), (0.15, 0.02), (0.0, 0.03)], 8, 0, 2.12, 0.03, lambda j: DARK, axis='z', cap_top=False)
    bx(M, -0.08, 0.08, 1.94, 2.02, 0.03, 0.045, DARK, drop='-z')
    for s in (-1, 1):
        poly(M, [(s * 0.06 - 0.035, 2.1, 0.062), (s * 0.06 + 0.035, 2.1, 0.062), (s * 0.06 + 0.035, 2.16, 0.062), (s * 0.06 - 0.035, 2.16, 0.062)], PALE, (0, 0, 1))
        rod(M, (-0.24, 1.8 + (0.12 if s > 0 else 0), 0.045), (0.24, 1.92 - (0.12 if s > 0 else 0), 0.045), 0.022, DARK, n=3)
    P.col(0, -0.1, 0, 0.3, 2.0, 0.3)
    P.colliders[-1]['noStand'] = True
    P.spot('face', (0.0, 2.1, 0.03), note='the sign faces +z')
    return P


# ================================================================ PARK: the white balustrade on its stone terrace
BAL_L = 3.24           # a run's length: the original's pieces stand 3.25 m apart
BAL_PL = 0.9           # the terrace wall's top (the balustrade's foot)
BAL_T = 0.6            # the terrace wall's thickness


def bal_terrace(P, x0, x1, rng, z0=-BAL_T / 2, z1=BAL_T / 2, drop='-y -x +x'):
    S = P.stone
    bx(S, x0, x1, -0.3, BAL_PL - 0.1, z0, z1, PEACH, drop=drop + ' +y', rng=rng, bu=1.08, bv=0.42, k=0.03)
    bx(S, x0, x1, BAL_PL - 0.1, BAL_PL, z0 - 0.05, z1 + 0.05, PALE, drop=drop.replace('-y', '').strip() or '')


def baluster(S, x, y0, z=0.0, col=WHITE):
    lathe(S, [(0.07, 0.0), (0.07, 0.06), (0.045, 0.12), (0.085, 0.3), (0.05, 0.48), (0.065, 0.54), (0.065, 0.58)], 4, x, y0, z, lambda j: col, cap_top=False, phase=PI / 4)


def bal_rails(P, x0, x1):
    S = P.stone
    y = BAL_PL
    bx(S, x0, x1, y, y + 0.14, -0.2, 0.2, WHITE, drop='-y -x +x')
    bx(S, x0, x1, y + 0.72, y + 0.86, -0.18, 0.18, PALE, drop='-y -x +x')
    bx(S, x0 - 0.0, x1, y + 0.86, y + 0.94, -0.21, 0.21, WHITE, drop='-x +x')
    n = max(1, round((x1 - x0) / 0.32))
    for i in range(n):
        baluster(S, x0 + (x1 - x0) * (i + 0.5) / n, y + 0.14)


def k_bal_run():
    """A run of the park's white balustrade (3.24 m along x) on its terrace wall: the wall peach stone in long calm
    courses with a pale coping 0.9 m up, then a white base rail, ten turned balusters and a white handrail (1.84 m)."""
    P = KP('balRun')
    rng = random.Random(78)
    bal_terrace(P, -BAL_L / 2, BAL_L / 2, rng)
    bal_rails(P, -BAL_L / 2, BAL_L / 2)
    P.neighbours = [(-BAL_L, 0, 0), (BAL_L, 0, 0)]
    P.col(0, -0.3, 0, BAL_L, BAL_PL + 0.94 + 0.3, BAL_T + 0.1)
    P.colliders[-1]['noStand'] = True
    P.spot('a', (-BAL_L / 2, 0.0, 0.0))
    P.spot('b', (BAL_L / 2, 0.0, 0.0))
    return P


def bal_pier(P, cx, cz, rng, cap_dome=True):
    S = P.stone
    bx(S, cx - 0.3, cx + 0.3, BAL_PL, BAL_PL + 1.02, cz - 0.3, cz + 0.3, WHITE, drop='-y', rng=rng, bv=0.51, k=0.02)
    bx(S, cx - 0.36, cx + 0.36, BAL_PL + 1.02, BAL_PL + 1.14, cz - 0.36, cz + 0.36, PALE, drop='-y')
    if cap_dome:
        lathe(S, [(0.2, 0.0), (0.2, 0.06)], 8, cx, BAL_PL + 1.14, cz, lambda j: TEAL, cap_top=True)
        dome(S, cx, BAL_PL + 1.2, cz, 0.19, 8, 2, WHITE, finial=0.12)


def k_bal_corner():
    """The balustrade's corner: the terrace wall's corner (0.6 x 0.6) under a white pier with a dome cap. Runs butt into
    it along -x and +z (turn it for the other corners)."""
    P = KP('balCorner')
    rng = random.Random(79)
    h = BAL_T / 2
    S = P.stone
    bx(S, -h, h, -0.3, BAL_PL - 0.1, -h, h, PEACH, drop='-y -x +z', rng=rng, bv=0.42, k=0.03)
    bx(S, -h - 0.05, h + 0.05, BAL_PL - 0.1, BAL_PL, -h - 0.05, h + 0.05, PALE, drop='-y')
    bal_pier(P, 0, 0, rng)
    P.col(0, -0.3, 0, 0.72, BAL_PL + 1.4 + 0.3, 0.72)
    P.colliders[-1]['noStand'] = True
    P.spot('runW', (-h, 0.0, 0.0), note='a run butts in here, its axis along -x (its middle 1.92 m off)')
    P.spot('runS', (0.0, 0.0, h), note='a run butts in here, its axis along +z')
    return P


def k_bal_post():
    """A free-standing balustrade post: a gate pier or a run's end (0.72 square, 2.6 m): the terrace block and the pier."""
    P = KP('balPost')
    rng = random.Random(80)
    S = P.stone
    h = 0.36
    bx(S, -h, h, -0.3, BAL_PL - 0.1, -h, h, PEACH, drop='-y', rng=rng, bv=0.42, k=0.03)
    bx(S, -h - 0.04, h + 0.04, BAL_PL - 0.1, BAL_PL, -h - 0.04, h + 0.04, PALE, drop='-y')
    bal_pier(P, 0, 0, rng)
    P.col(0, -0.3, 0, 0.8, BAL_PL + 1.4 + 0.3, 0.8)
    P.colliders[-1]['noStand'] = True
    P.spot('top', (0.0, BAL_PL + 1.5, 0.0))
    return P


def k_billboard():
    """The TEMPLE PARK billboard (3.3 x 0.35 x 4.2): two wooden posts on peach feet, a framed board with a teal frame
    and a pale cornice with a red band. Its face is plain: the lettering is the placer's (spot `face`)."""
    P = KP('billboard')
    S, W = P.stone, P.wood
    rng = random.Random(93)
    for x in (-1.35, 1.35):
        bx(S, x - 0.2, x + 0.2, -0.15, 0.35, -0.2, 0.2, PEACH, drop='-y', rng=rng)
        bx(W, x - 0.08, x + 0.08, 0.35, 4.0, -0.08, 0.08, WOOD_D, drop='-y')
    y0, y1 = 1.75, 3.75
    bx(W, -1.6, 1.6, y0, y1, 0.08, 0.16, WOOD, drop='-z', rng=rng, bv=0.5, k=0.04)
    poly(W, [(-1.5, y0 + 0.1, 0.163), (1.5, y0 + 0.1, 0.163), (1.5, y1 - 0.1, 0.163), (-1.5, y1 - 0.1, 0.163)], '#efe3c9', (0, 0, 1))
    for (x0, x1, ya, yb) in ((-1.67, 1.67, y0 - 0.07, y0 + 0.02), (-1.67, 1.67, y1 - 0.02, y1 + 0.07), (-1.67, -1.58, y0, y1), (1.58, 1.67, y0, y1)):
        bx(S, x0, x1, ya, yb, 0.06, 0.2, TEAL, drop='-z')
    bx(S, -1.75, 1.75, y1 + 0.07, y1 + 0.2, 0.0, 0.26, RED, drop='')
    bx(S, -1.82, 1.82, y1 + 0.2, y1 + 0.3, -0.04, 0.3, PALE, drop='')
    for x in (-1.35, 1.35):
        lathe(S, [(0.11, 0.0), (0.11, 0.05)], 8, x, y1 + 0.3, 0.13, lambda j: TEAL, cap_top=True)
        dome(S, x, y1 + 0.35, 0.13, 0.1, 8, 2, PEACH, finial=0.08)
    P.col(-1.35, -0.15, 0, 0.4, 4.1, 0.4)
    P.colliders[-1]['noStand'] = True
    P.col(1.35, -0.15, 0, 0.4, 4.1, 0.4)
    P.colliders[-1]['noStand'] = True
    P.spot('face', (0.0, (y0 + y1) / 2, 0.165), w=3.0, h=1.8, note='the board\'s face (TEMPLE PARK), facing +z')
    return P


# ================================================================ OASIS
def k_torch_gate():
    """The oasis's two torch posts and their log (2.5 x 0.6 x 3.5): wooden posts 2.0 m apart, a log lashed across them
    near the top, a brass bowl on each post with a glass chimney (lit by the hour)."""
    P = KP('torchGate')
    S, W, M, C = P.stone, P.wood, P.metal, P.cloth
    rng = random.Random(55)
    for x in (-1.0, 1.0):
        bx(S, x - 0.26, x + 0.26, -0.1, 0.12, -0.26, 0.26, PEACH_D, drop='-y')
        lathe(W, [(0.17, 0.0), (0.16, 1.5), (0.14, 3.05), (0.16, 3.1)], 6, x, 0.12, 0, lambda j: vary(rng, WOOD_D, 0.04), cap_top=True)
        lathe(M, [(0.06, 0.0), (0.2, 0.12), (0.22, 0.2), (0.2, 0.22)], 8, x, 3.22, 0, lambda j: BRASS, cap_top=True)
        lathe(P.glass, [(0.1, 0.22), (0.12, 0.38), (0.08, 0.52)], 6, x, 3.22, 0, lambda j: GLASS, cap_top=False)
        torus(C, 0.17, 0.03, 8, 3, '#c8b080', M=T(x, 2.72, 0, rx=PI / 2))
    sweep(W, [(-1.3, 2.86, 0.0), (0.0, 2.84, 0.02), (1.3, 2.86, 0.0)], 0.15, 7, WOOD, colfun=lambda j, k: WOOD if k % 2 else WOOD_L)
    P.col(-1.0, -0.1, 0, 0.45, 3.4, 0.45)
    P.colliders[-1]['noStand'] = True
    P.col(1.0, -0.1, 0, 0.45, 3.4, 0.45)
    P.colliders[-1]['noStand'] = True
    P.spot('lampW', (-1.0, 3.6, 0.0))
    P.spot('lampE', (1.0, 3.6, 0.0))
    P.spot('way', (0.0, 0.0, 0.0), note='between the posts')
    return P


# ================================================================ the export
PIECES = [
    ('harbour', [k_bw_run, k_bw_corner, k_bw_end, lambda: k_lighthouse('lighthouseGreen', GREEN), lambda: k_lighthouse('lighthouseRed', STRIPE_RED),
                 k_cone, k_boat, k_crane, k_pallet]),
    ('kesh', [k_granite_house, k_street_lamp_double, k_lattice_panel, k_lattice_pillar, k_drying_rack]),
    ('lamps', [k_door_lantern, k_lantern_post]),
    ('crater', [k_horned_statue, k_crypt_gate, k_crypt_gate_old, k_dead_tree, k_stone_tub, k_wire_run, k_warn_sign]),
    ('park', [k_bal_run, k_bal_corner, k_bal_post, k_billboard]),
    ('oasis', [k_torch_gate]),
]
LIMIT, LIMIT_BIG = 1500, 4000
BIG = {'harbourBoat', 'cargoCrane', 'graniteHouse', 'bwEnd', 'bwCorner'}
GLASSED = {'doorLantern', 'lanternPost', 'streetLampDouble', 'lighthouseGreen', 'lighthouseRed', 'torchGate', 'harbourBoat'}


def run():
    import json
    kit153_poly.AO_DIST = 1.0
    kit153_poly.PITCH = 40.0
    kit153_poly.AO_STRENGTH, kit153_poly.AO_FLOOR = 0.55, 0.42
    groups = [(g, [fn() for fn in fns]) for g, fns in PIECES]
    pieces = [P for _, ps in groups for P in ps]
    ao, used = kit153_poly.bake_ao(pieces)
    out = {'version': 1, 'order': 'DESERT-1812-KIT', 'groups': {}, 'pieces': {}}
    over = []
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
            if P.name in GLASSED:
                assert 'glass' in e['slots'], P.name + ': a lamp with no glass'
            out['pieces'][P.name] = e
            out['groups'][group].append(P.name)
            lim = LIMIT_BIG if P.name in BIG else LIMIT
            if e['tris'] > lim:
                over.append('%s %d > %d' % (P.name, e['tris'], lim))
            print('%s %-17s %4d tris  %2d colliders  %s' % (TAG, P.name, e['tris'], len(P.colliders), ' '.join('%s:%d' % (k, v['n']) for k, v in e['slots'].items())))
    os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
    json.dump(out, open(OUT, 'w'), separators=(',', ':'))
    print('%s %d pieces, AO baked on %s' % (TAG, len(pieces), used))
    if BLEND:
        from kit122_poly import blend_piece
        import bpy
        for n, P in enumerate(pieces):
            blend_piece(P, (n % 6) * 20.0, 200.0 + (n // 6) * 20.0)
        os.makedirs(os.path.dirname(os.path.abspath(BLEND)), exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(BLEND))
    if over:
        raise RuntimeError('%s over budget: %s' % (TAG, ', '.join(over)))


if __name__ == '__main__':
    run()
