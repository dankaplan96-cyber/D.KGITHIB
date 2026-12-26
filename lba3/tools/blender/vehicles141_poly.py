# ORDER-141 (docs/lba-maturity/VEHICLES-141.md): the vehicles and boats seen in chapters 1-16. A survey of every one
# (src/game) found the story machines already modelled: Doran's fishing boat and the Citadel's project ferry (lofted
# hulls), the sky-ferry and the zeppelin's hull, Hesk's land yacht, the Esmer shuttles (Blender since ORDER-102), the
# handcarts of props.js and island.js. Rebuilt here: the twelve that still read as code-built: plain boxes, a lathe bowl,
# a solid extruded shape. Each keeps its old frame (where it stands, which way it faces, where its deck and seats are),
# so the game's own parts on it (the cart's signs, the crane's crate, the barrow's sacks, the zeppelin's struts and
# engines) stay where they are. Vehicles take the large class (1,200); a boat may use 1,500.
#   blender -b --factory-startup -P tools/blender/vehicles141_poly.py -- assets/poly/vehicles141.json [art/blender/vehicles141/vehicles141.blend]
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit122_poly import (BLEND, OUT, PI, Piece, T, box, cyl, disc, grid, lathe, run, shade, sheet2, sweep, torus)  # noqa: E402

LARGE, BOAT = 1200, 1500
IRON, IRON_D, BRASS = '#3a3d44', '#24262b', '#d8b060'
LIMIT = {}


# ---------------------------------------------------------------- helpers
def turn(P, ry):
    """Turn a whole piece about y (its slots, colliders and spots): a hull built bow +z, turned to the old frame's axis."""
    c, s = math.cos(ry), math.sin(ry)
    for sl in P.s.values():
        sl.v = [(x * c + z * s, y, -x * s + z * c) for (x, y, z) in sl.v]
    for col in P.colliders:
        x, z = col['x'], col['z']
        col['x'], col['z'] = round(x * c + z * s, 3), round(-x * s + z * c, 3)
        col['ry'] = round(col['ry'] + ry, 4)
    for sp in P.spots.values():
        x, y, z = sp['p']
        sp['p'] = [round(x * c + z * s, 3), y, round(-x * s + z * c, 3)]


def move(P, dx, dy, dz):
    for sl in P.s.values():
        sl.v = [(x + dx, y + dy, z + dz) for (x, y, z) in sl.v]


def hull2(P, L, B, Hh, sheer, colf, col_in=None, rail=None, nst=9, nsec=5, transom=False, y0=0.0, flare=1.0):
    """kit122's hull (bow +z), with a colour per face from its height (colf(y): the boot-top, the strake) and an inside
    only if col_in. Returns the gunwale points per station and the keel line."""
    out, gun = [], []
    for i in range(nst):
        t = i / (nst - 1)
        z = (t - 0.5) * L
        if transom:
            bw = B / 2 * ((0.62 + 0.38 * math.sin(PI * (0.5 + 0.5 * t))) if t < 0.5 else math.sin(PI * t) ** 0.6)
        else:
            bw = B / 2 * math.sin(PI * min(1.0, t * 1.04 + 0.02)) ** 0.6
        bw = max(bw, 0.01)
        sh = Hh + sheer * ((2 * t - 1) ** 2)
        dep = Hh * (0.3 + 0.7 * math.sin(PI * min(1.0, t * 1.02 + 0.01)) ** 0.5)
        ring = []
        for k in range(nsec + 1):
            a = k / nsec
            x = bw * (math.sin(a * PI / 2) ** (0.8 * flare))
            y = y0 + (sh - dep) + dep * a ** 1.4
            ring.append((x, y, z))
        out.append(ring)
        gun.append(ring[-1])

    def side(sx, inset, colfun, flip):
        verts, faces, cols = [], [], []
        n = nsec + 1
        for ring in out:
            for (x, y, z) in ring:
                verts.append((sx * max(0.0, x - inset), y + inset * 0.6, z))
        for i in range(len(out) - 1):
            for k in range(nsec):
                a, b = i * n + k, i * n + k + 1
                f = [a, b, b + n, a + n]
                if (sx < 0) ^ flip:
                    f = f[::-1]
                faces.append(f)
                ym = (verts[a][1] + verts[b][1]) / 2
                cols.append(colfun(ym, k, i))
        P.wood.add(verts, faces, None, colors=cols)
    for sx in (-1, 1):
        side(sx, 0.0, lambda y, k, i: colf(y) if k % 2 else shade(colf(y), 0.92), False)
        if col_in:
            side(sx, 0.03, lambda y, k, i: col_in if k % 2 else shade(col_in, 0.9), True)
        if rail:
            sweep(P.wood, [(sx * g[0], g[1] + 0.01, g[2]) for g in gun], 0.035, 4, rail, rot=PI / 4)
    return gun, [r_[0] for r_ in out]


def deck(slot, gun, col, dy=0.0, inset=0.0, colfun=None):
    """A deck between the gunwales (station by station), facing up."""
    verts, faces, cols = [], [], []
    for (x, y, z) in gun:
        verts += [(-max(0.0, x - inset), y + dy, z), (max(0.0, x - inset), y + dy, z)]
    for i in range(len(gun) - 1):
        a = 2 * i
        f = [a, a + 2, a + 3, a + 1]   # (-x, next -x, next +x, +x): with z growing this faces up
        faces.append(f if gun[i + 1][2] > gun[i][2] else f[::-1])
        cols.append(colfun(i) if colfun else col)
    slot.add(verts, faces, col, colors=cols)


def wheel(slot, r, w, x, y, z, col, hub, spokes=0, n=12, axis='x'):
    """A wheel: a tyre or rim (a short tube), its hub, spokes if any. axis: the axle's direction."""
    R = T(x, y, z, rz=-PI / 2) if axis == 'x' else T(x, y, z, rx=PI / 2)
    cyl(slot, r, r, w, 0, -w / 2, 0, n=n, col=col, M=R)
    cyl(slot, r * 0.28, r * 0.28, w + 0.04, 0, -w / 2 - 0.02, 0, n=6, col=hub, M=R)
    for k in range(spokes):
        a = k * PI / spokes
        box(slot, r * 1.75, 0.035, 0.03, 0, -0.015, 0, hub, ry=a, M=R)


# ==================================================================== boats
def ferry_small():
    """The project ferry tied up at Kesh and at Port-Belooga (desert.js, principal68.js: a 20-sided lathe bowl with a
    cylinder deck and two boxes). A white hull with a teal strake and a red boot-top under the water, a planked deck, the
    cabin with windows and a door, its roof with a rail and a short funnel, life rings, bollards fore and aft.
    The old frame: keel at y 0 (the water at about 0.5), the hull along x (12.6 m), the cabin on the middle."""
    P = Piece('ferrySmall')
    L, B = 12.4, 3.5
    gun, keel = hull2(P, L, B, 1.66, 0.22, lambda y: '#a8402e' if y < 0.55 else ('#3f8a8a' if y > 1.45 else '#e8eef2'), nst=11, nsec=5, transom=True)
    deck(P.wood, gun, '#a07a52', dy=-0.04, colfun=lambda i: '#a07a52' if i % 2 else '#8a6a48')
    sweep(P.wood, [(0, k_[1] - 0.03, k_[2]) for k_ in keel[1:-1]], 0.06, 4, '#7a3024', rot=PI / 4)
    for sx in (-1, 1):   # the strake round the sheer, the bulwark rail
        sweep(P.wood, [(sx * (g[0] + 0.02), g[1] - 0.12, g[2]) for g in gun[1:-1]], 0.07, 4, '#2f6a6a', rot=PI / 4)
    # the cabin: white walls, a teal band, windows (dark panes in white frames), a door aft
    cw, cl, ch = 2.2, 6.2, 1.3
    y0 = 1.68
    box(P.stone, cw, ch, cl, 0, y0, 0.1, '#eef2f2', bev=0.06)
    box(P.stone, cw + 0.02, 0.16, cl + 0.02, 0, y0 + 0.08, 0.1, '#3f8a8a')
    for sx in (-1, 1):
        for k in range(5):
            z = -2.2 + k * 1.05 + 0.1
            box(P.stone, 0.03, 0.46, 0.7, sx * (cw / 2 + 0.005), y0 + 0.62, z, '#2a3a44')
    box(P.stone, 0.9, 1.05, 0.03, 0, y0 + 0.02, 0.1 - cl / 2 - 0.01, '#3f8a8a')   # the door, aft
    box(P.stone, 1.5, 0.5, 0.03, 0, y0 + 0.62, 0.1 + cl / 2 + 0.01, '#2a3a44')    # the front windows
    box(P.stone, 2.6, 0.12, 5.8, 0, y0 + ch + 0.02, 0.1, '#2a3a44', bev=0.03)
    for sx in (-1, 1):   # the roof rail
        sweep(P.metal, [(sx * 1.2, y0 + ch + 0.42, -2.6), (sx * 1.2, y0 + ch + 0.42, 2.8)], 0.025, 4, '#d8dcdc')
        for z in (-2.6, -0.8, 1.0, 2.8):
            cyl(P.metal, 0.02, 0.02, 0.3, sx * 1.2, y0 + ch + 0.14, z, n=4, col='#d8dcdc')
    lathe(P.metal, [(0.0, 0.0), (0.32, 0.0), (0.3, 0.7), (0.34, 0.75), (0.34, 0.85), (0.28, 0.85), (0.0, 0.7)], 10, '#3f8a8a',
          M=T(0, y0 + ch + 0.12, -1.4), colfun=lambda j, k: '#2a2c30' if j >= 2 else ('#e8eef2' if j == 1 and False else '#3f8a8a'))
    for sx in (-1, 1):   # life rings on the cabin's sides
        torus(P.cloth, 0.22, 0.06, 12, 4, '#e8eef2', M=T(sx * (cw / 2 + 0.06), y0 + 0.62, 2.85, ry=PI / 2), colfun=lambda i, j: '#c8452f' if (i // 3) % 2 else '#f2ead6')
    for z in (-5.2, 5.0):   # the bollards, fore and aft
        for sx in (-1, 1):
            lathe(P.metal, [(0.0, 0.0), (0.12, 0.0), (0.09, 0.08), (0.09, 0.28), (0.13, 0.32), (0.0, 0.34)], 8, IRON, M=T(sx * 0.6, 1.6, z))
    turn(P, PI / 2)
    P.col(0, 0, 0, L, 1.7, B)
    P.spot('gangway', (0, 1.7, B / 2))
    return P


def old_boat():
    """Doran's old boat at the Principal Island's quay (principal68.js: two plain boxes and a cylinder). A worn clinker
    hull, weathered brown with paler patches, a cuddy aft with two windows, the mast and its furled sail, oars and a coil
    of rope in the well, a tarp over the bow. The old frame: the waterline at y 0, the hull's middle (it ran -0.95 to 0.15),
    along x, the cuddy toward -x, the mast at +1.8."""
    P = Piece('oldBoat')
    L, B = 7.5, 2.4
    rng = random.Random(91)
    patch = {i: rng.random() < 0.25 for i in range(40)}
    gun, keel = hull2(P, L, B, 1.15, 0.22, lambda y: '#6a4a32', col_in='#8a6a4a', rail='#4a3222', nst=11, nsec=5, y0=-0.95)
    # the planks' patches: the hull's faces recoloured, some lighter, a few darker
    hulls = P.wood
    for fi in range(len(hulls.c)):
        if patch[fi % 40] and fi < len(hulls.c) // 2:
            hulls.c[fi] = '#8a6a4a' if fi % 3 else '#4a3424'
    sweep(P.wood, [(0, k_[1] - 0.03, k_[2]) for k_ in keel[1:-1]], 0.05, 4, '#4a3222', rot=PI / 4)
    deck(P.wood, gun[:4], '#7a5a3a', dy=-0.05, colfun=lambda i: '#7a5a3a' if i % 2 else '#6a4a32')   # the stern sheets under the cuddy
    for z in (0.6, 2.0):   # the thwarts
        box(P.wood, 2.0, 0.05, 0.26, 0, 0.0, z, '#8a6a4a')
    # the cuddy aft: cream boards, a dark roof, two windows each side
    box(P.wood, 1.8, 1.2, 2.4, 0, -0.2, -1.9, '#d8d0bc', bev=0.04)
    for sx in (-1, 1):
        for z in (-2.4, -1.5):
            box(P.wood, 0.03, 0.3, 0.42, sx * 0.905, 0.45, z, '#2a3038')
    box(P.wood, 2.0, 0.08, 2.6, 0, 1.0, -1.9, '#4a3222', bev=0.02)
    box(P.wood, 0.7, 0.85, 0.03, 0, -0.1, -0.69, '#8a6a4a')   # its door into the well
    # the mast, the boom, the sail furled on it, the stays
    cyl(P.wood, 0.07, 0.05, 3.3, 0, -0.9, 1.8, n=6, col='#8a6a4a')
    cyl(P.wood, 0.045, 0.04, 2.6, 0, 0.75, 1.8, n=6, col='#8a6a4a', rx=-PI / 2)
    sweep(P.cloth, [(0, 0.85, 1.7 - 2.4 * i / 5) for i in range(6)], 0.1, 6, '#d8ccb0',
          rfun=lambda i: (1.0, 1.2, 0.9, 1.1, 0.8, 0.55)[i], colfun=lambda j, k: '#c8b898' if j % 2 else '#d8ccb0')
    for sx in (-1, 1):
        sweep(P.cloth, [(sx * 0.02, 2.35, 1.8), (sx * 1.1, 0.15, 1.6)], 0.008, 3, '#a89068', caps=False)
    sweep(P.cloth, [(0, 2.35, 1.8), (0, 0.3, 3.7)], 0.008, 3, '#a89068', caps=False)
    # the oars and the rope coil in the well, a tarp over the bow
    for sx in (-1, 1):
        cyl(P.wood, 0.025, 0.025, 3.0, sx * 0.4, 0.06, -0.5, n=5, col='#a8845a', rx=PI / 2 - 0.04)
    for k in range(3):
        torus(P.cloth, 0.25 - k * 0.05, 0.035, 10, 4, '#b89a68', M=T(0.4, -0.25 + k * 0.06, 1.2, rx=PI / 2))
    sheet2(P.cloth, 3, 3, lambda u, v: ((u - 0.5) * 1.9 * (1 - v * 0.7), 0.18 + 0.12 * math.sin(u * PI) - v * 0.02, 2.6 + v * 0.9), '#5a6a4a', th=0.01)
    turn(P, PI / 2)
    P.col(0, -0.95, 0, L, 1.2, B)
    return P


def citadel_barge():
    """The crane's barge at the Citadel pier (island.js: a rounded box, a rim and three cylinders). A flat plank lighter
    with raked ends, a timber rim, tarred planks with a waterline band, three rope fenders on its quay side, two cleats.
    The game keeps its crate (the crane lifts it) and its emblem (spot emblem). Old frame: along x, the deck at 0.39."""
    P = Piece('citadelBarge')
    W, D = 2.4, 1.7
    pl = '#8a6c52'
    box(P.wood, W - 0.5, 0.45, D, 0, -0.1, 0, pl)
    for s in (-1, 1):   # the raked ends
        box(P.wood, 0.42, 0.45, D, s * (W / 2 - 0.25), -0.1, 0, pl, rz=-s * 0.5)
    for z in range(5):   # the planks' seams down the sides, a dark waterline band
        for s in (-1, 1):
            box(P.wood, W - 0.52, 0.025, 0.012, 0, -0.04 + z * 0.08, s * (D / 2 + 0.003), shade(pl, 0.8) if z else '#3a2a1e')
    grid(P.wood, 6, 2, lambda u, v: (-W / 2 + 0.05 + u * (W - 0.1), 0.355, -D / 2 + 0.05 + v * (D - 0.1)), '#9a7c5a', flip=True,
         colfun=lambda u, v: '#9a7c5a' if int(u * 6) % 2 else '#8a6c52')
    for s in (-1, 1):
        box(P.wood, W + 0.06, 0.06, 0.08, 0, 0.33, s * (D / 2 + 0.01), '#6a5038')
        box(P.wood, 0.08, 0.06, D + 0.06, s * (W / 2 + 0.01), 0.33, 0, '#6a5038')
    for x in (-1.0, 0.0, 1.0):   # the rope fenders on the quay side
        lathe(P.cloth, [(0.0, -0.16), (0.08, -0.14), (0.1, 0.0), (0.08, 0.14), (0.0, 0.16)], 6, '#b89a68', M=T(x, 0.16, -0.9))
        sweep(P.cloth, [(x, 0.3, -0.9), (x, 0.39, -0.84)], 0.012, 3, '#a8885a')
    for x in (-0.95, 0.95):   # the cleats
        box(P.metal, 0.22, 0.05, 0.05, x, 0.42, 0.6, IRON)
        box(P.metal, 0.05, 0.05, 0.05, x, 0.39, 0.6, IRON)
    P.spot('emblem', (0.6, 0.15, 0.861))
    P.spot('crate', (-0.6, 0.39, 0.1))
    P.col(0, -0.33, 0, W, 0.72, D)
    return P


def bl_barge():
    """Ballastra's cargo barge under crane A (harbor.js: three plain boxes). A steel-and-timber lighter along z: raked bow
    and stern, a dark hull with a pale band, a coaming round the hold, the hold's boards half off, bollards, tyre fenders,
    the rudder and its tiller. The crates stay the game's (on the hold at 1.0). Old frame: its middle, the rim top at 1.05."""
    P = Piece('blBarge')
    W, Lb = 4.6, 9.0
    hc = '#4a4e54'
    box(P.stone, W, 1.3, Lb - 1.6, 0, -0.4, 0, hc)
    for s in (-1, 1):   # the raked ends
        box(P.stone, W, 1.3, 1.1, 0, -0.4, s * (Lb / 2 - 0.6), hc, rx=s * 0.55)
        box(P.stone, W, 0.18, 0.9, 0, 0.72, s * (Lb / 2 - 0.45), '#6a6e74')
    for s in (-1, 1):
        box(P.stone, 0.02, 0.18, Lb - 1.7, s * (W / 2 + 0.005), 0.45, 0, '#c8c0a8')   # the pale band
        box(P.wood, 0.2, 0.2, Lb - 0.2, s * (W / 2 - 0.1), 0.9, 0, '#8a6a4a')        # the rim
    box(P.wood, W - 0.4, 0.2, 0.2, 0, 0.9, Lb / 2 - 0.3, '#8a6a4a')
    box(P.wood, W - 0.4, 0.2, 0.2, 0, 0.9, -Lb / 2 + 0.3, '#8a6a4a')
    box(P.wood, W - 0.4, 0.08, Lb - 0.6, 0, 0.84, 0, '#7a6450')                     # the hold's floor
    # the hold: a coaming, its boards (half of them stacked to one side)
    for s in (-1, 1):
        box(P.wood, 0.12, 0.2, 6.6, s * 1.8, 0.92, 0.2, '#6a4e36')
        box(P.wood, 3.6, 0.2, 0.12, 0, 0.92, 0.2 + s * 3.3, '#6a4e36')
    for i in range(6):
        box(P.wood, 3.5, 0.05, 0.5, 0, 1.0, -2.95 + i * 0.52, '#ae9474' if i % 2 else '#9e8464')
    for i in range(4):
        box(P.wood, 1.6, 0.05, 0.5, 1.2, 1.06 + i * 0.05, 1.8 + (i % 2) * 0.05, '#ae9474', ry=0.05 * i)
    for z in (-3.9, 3.9):
        for sx in (-1, 1):
            lathe(P.metal, [(0.0, 1.0), (0.12, 1.0), (0.09, 1.08), (0.09, 1.28), (0.13, 1.32), (0.0, 1.34)], 8, IRON, M=T(sx * 1.6, 0, z))
    for z in (-2.5, 0.0, 2.5):   # tyre fenders over both sides
        for sx in (-1, 1):
            torus(P.cloth, 0.28, 0.1, 10, 4, '#2a2c30', M=T(sx * (W / 2 + 0.1), 0.35, z, ry=PI / 2))
    box(P.wood, 0.08, 1.3, 0.8, 0, -0.5, -Lb / 2 - 0.3, '#6a4e36')                 # the rudder, the tiller
    box(P.wood, 0.06, 0.06, 1.4, 0, 1.0, -Lb / 2 + 0.3, '#8a6a4a', rx=-0.15)
    P.col(0, -0.4, 0, W, 1.45, Lb)
    P.spot('hold', (0, 1.0, 0.2))
    return P


def bl_skiff():
    """Ballastra's working skiff (archhouses.js skiffGeo, harbor.js: a solid extruded shape, a deck box, a seat): a real
    open hull, terracotta outside, the boards pale inside, two thwarts, an oar shipped along the side, the bow ring.
    Old frame: bow toward -z, its deck at 0.35, the hull's bottom near -0.3. (The game bobs it in a shader by its pivot,
    aPiv: a piece merged into that geometry keeps the same path.)"""
    P = Piece('blSkiff')
    L, B = 3.7, 1.55
    gun, keel = hull2(P, L, B, 0.62, 0.1, lambda y: '#c6684c' if y > -0.05 else '#8a4a36', col_in='#d6b690', rail='#7a5c40',
                      nst=9, nsec=4, transom=True, y0=-0.28)
    sweep(P.wood, [(0, k_[1] - 0.025, k_[2]) for k_ in keel[1:-1]], 0.035, 4, '#7a5c40', rot=PI / 4)
    grid(P.wood, 1, 3, lambda u, v: ((u - 0.5) * 0.9, 0.0, -1.2 + v * 2.4), '#c8a880', flip=True)   # the floorboards
    for z, w in ((-0.7, 1.15), (0.6, 1.35)):
        box(P.wood, w, 0.06, 0.22, 0, 0.36, z, '#7a5c40')
    cyl(P.wood, 0.025, 0.025, 2.3, 0.45, 0.42, -0.95, n=5, col='#a68462', rx=PI / 2 - 0.05)
    box(P.wood, 0.12, 0.02, 0.45, 0.45, 0.45, 1.3, '#a68462', ry=0.0)
    torus(P.metal, 0.06, 0.018, 8, 4, '#4c4e56', M=T(0, 0.52, L / 2 - 0.05))
    turn(P, PI)   # bow toward -z, as the old
    P.col(0, -0.3, 0, B, 0.8, L)
    return P


def bl_raft():
    """A herb raft on the basin (harbor.js: a box, five lathe pots and sphere plants): a raft of planks on three logs, five
    clay pots of herbs and greens, a mooring line coiled at one corner."""
    P = Piece('blRaft')
    for z in (-0.5, 0.0, 0.5):
        cyl(P.wood, 0.11, 0.11, 1.9, -0.95, -0.02, z, n=6, col='#8a6a4a', rz=-PI / 2)
    for i in range(7):
        box(P.wood, 1.8, 0.04, 0.19, 0, 0.09, -0.6 + i * 0.2, '#ae9474' if i % 2 else '#9e8464')
    rng = random.Random(5)
    for i in range(5):
        x, z = -0.6 + (i % 3) * 0.6, (-0.3 if i < 3 else 0.35)
        lathe(P.stone, [(0.0, 0.0), (0.13, 0.0), (0.18, 0.26), (0.2, 0.28), (0.15, 0.27)], 7, '#c8764e', M=T(x, 0.13, z),
              colfun=lambda j, k: '#a85e3e' if j == 3 else '#c8764e')
        lathe(P.stone, [(0.15, 0.4), (0.0, 0.41)], 7, '#5a4030', M=T(x, 0.0, z))
        col = ['#6a9a4a', '#4f8a3a', '#8aa84a'][i % 3]
        for k in range(5):
            a = k * 2 * PI / 5 + rng.uniform(-0.3, 0.3)
            Lf = rng.uniform(0.22, 0.32)
            def leaf(u, v, a=a, Lf=Lf, x=x, z=z):
                r = u * Lf * 0.7
                w = 0.05 * math.sin(u * PI) * (2 * v - 1)
                return (x + math.sin(a) * r + math.cos(a) * w, 0.54 + math.sin(u * PI * 0.8) * Lf * 0.8, z + math.cos(a) * r - math.sin(a) * w)
            grid(P.cloth, 2, 1, leaf, col)
            grid(P.cloth, 2, 1, leaf, shade(col, 0.8), flip=True)
    for k in range(2):
        torus(P.cloth, 0.14 - k * 0.04, 0.025, 8, 3, '#b89a68', M=T(0.75, 0.13 + k * 0.04, 0.55, rx=PI / 2))
    P.col(0, -0.13, 0, 1.9, 0.6, 1.4)
    return P


def cloud_skiff(name, col):
    """A cloud skiff of the isles (props-esmer.js skiff and mooredSkiff: a 12-sided lathe scaled long, a torus rail, a
    box deck, a cylinder mast and a cylinder for the sail). A painted clinker hull with a brass rubbing strip, a planked
    deck, the mast with its boom and the sail furled on it, the stays, a tiller. The hull's colour per piece (red, the
    default; blue and ochre for the isles' others). Old frame: along z, the deck at 0.5, the mast at z 0.3."""
    if True:
        def f():
            P = Piece(name)
            L, B = 4.2, 1.6
            gun, keel = hull2(P, L, B, 0.6, 0.12, lambda y: col if y > 0.12 else shade(col, 0.7), rail=BRASS, nst=9, nsec=4)
            sweep(P.wood, [(0, k_[1] - 0.03, k_[2]) for k_ in keel[1:-1]], 0.04, 4, shade(col, 0.6), rot=PI / 4)
            deck(P.wood, gun, '#d8b080', dy=-0.1, colfun=lambda i: '#d8b080' if i % 2 else '#c8a070')
            cyl(P.wood, 0.06, 0.045, 3.0, 0, 0.5, 0.3, n=6, col='#c8a070')
            cyl(P.wood, 0.04, 0.035, 2.0, 0, 1.4, 0.3, n=6, col='#c8a070', rx=-PI / 2)
            sweep(P.cloth, [(0, 1.5, 0.2 - 1.8 * i / 5) for i in range(6)], 0.1, 6, '#f4eee0',
                  rfun=lambda i: (1.0, 1.15, 0.9, 1.1, 0.8, 0.55)[i], colfun=lambda j, k: '#e4dcc8' if j % 2 else '#f4eee0')
            for i in (1, 3):
                torus(P.cloth, 0.11, 0.008, 6, 3, shade(col, 0.7), M=T(0, 1.5, 0.2 - 1.8 * i / 5))
            for sx in (-1, 1):
                sweep(P.cloth, [(sx * 0.02, 3.4, 0.3), (sx * 0.72, 0.55, 0.15)], 0.007, 3, '#a89068', caps=False)
            sweep(P.cloth, [(0, 3.4, 0.3), (0, 0.6, 2.0)], 0.007, 3, '#a89068', caps=False)
            box(P.wood, 0.05, 0.6, 0.32, 0, -0.05, -L / 2 - 0.05, shade(col, 0.6))
            box(P.wood, 0.04, 0.04, 0.6, 0, 0.6, -L / 2 + 0.25, '#c8a070', rx=-0.12)
            P.col(0, 0, 0, B, 0.65, L)
            P.col(0, 0.5, 0.3, 0.14, 3.0, 0.14)
            return P
        return f


# ==================================================================== carts
def list_cart():
    """The list cart of the lanes (lanegate.js: bare boxes and cylinders, about 25 parts): a teal motor cart, front +z.
    A rounded bonnet with a grille and two lamps, mudguards over tyred wheels with hub caps, a planked bed with side
    rails and a tailboard, the hazard stripes on the skirts and the bonnet's front, two side benches and the driver's
    bench with cushions, the steering column and wheel. The game keeps its two route signs on the bonnet's sides (spots
    signL, signR) and its seats (BED, SEATS: the benches' tops at 1.06 as before)."""
    P = Piece('listCart')
    teal, teal_d, iron = '#2f6f74', '#24585c', IRON
    hz = lambda u, v: '#e8b830' if int(u * 14) % 2 else '#2a2c30'
    box(P.metal, 1.6, 0.16, 3.5, 0, 0.42, 0, teal, bev=0.03)                    # the chassis and the bed
    grid(P.wood, 6, 2, lambda u, v: (-0.74 + u * 1.48, 0.585, -1.7 + v * 2.5), '#c8955a', flip=True,
         colfun=lambda u, v: '#c8955a' if int(u * 6) % 2 else '#b07a42')
    for s in (-1, 1):
        grid(P.metal, 14, 1, lambda u, v, s=s: (s * 0.815, 0.26 + v * 0.2, (u - 0.5) * 3.3 * s), '#e8b830', colfun=hz)   # the skirts
        box(P.metal, 0.06, 0.32, 2.65, s * 0.78, 0.58, -0.38, teal)  # the side rails
        sweep(P.metal, [(s * 0.78, 0.98, -1.68), (s * 0.78, 0.98, 0.9)], 0.02, 4, '#c8ccd0')   # the grab rails
        for z in (-1.6, -0.4, 0.8):
            cyl(P.metal, 0.015, 0.015, 0.22, s * 0.78, 0.76, z, n=4, col='#c8ccd0')
    box(P.metal, 1.6, 0.32, 0.06, 0, 0.58, -1.72, teal)              # the tailboard
    for s in (-1, 1):   # the side benches (tops 1.06), their iron legs, cushions
        box(P.wood, 0.36, 0.06, 2.4, s * 0.55, 1.0, -0.45, '#b07a42')
        box(P.cloth, 0.32, 0.05, 2.3, s * 0.55, 1.03, -0.45, '#7a2a22', bev=0.015)
        for z in (-1.4, 0.5):
            box(P.metal, 0.28, 0.42, 0.04, s * 0.55, 0.58, z, iron)
    box(P.wood, 1.2, 0.06, 0.38, 0, 1.0, 1.05, '#b07a42')             # the driver's bench and its back
    box(P.cloth, 1.1, 0.05, 0.34, 0, 1.03, 1.05, '#7a2a22', bev=0.015)
    box(P.wood, 1.2, 0.3, 0.05, 0, 1.09, 0.84, '#b07a42')
    box(P.metal, 1.1, 0.42, 0.06, 0, 0.58, 1.05, iron)
    # the bonnet: rounded, a grille, two lamps, the stripes under the grille
    box(P.metal, 1.5, 0.48, 0.62, 0, 0.58, 1.55, teal, bev=0.08)
    grid(P.metal, 6, 3, lambda u, v: (-0.5 + u * 1.0, 0.66 + v * 0.3, 1.865), '#2a2c30', colfun=lambda u, v: '#2a2c30' if int(u * 6) % 2 else '#8a9094')
    grid(P.metal, 14, 1, lambda u, v: (-0.75 + u * 1.5, 0.61 + v * 0.12, 1.875), '#e8b830', colfun=hz)
    for s in (-1, 1):
        lathe(P.metal, [(0.0, 0.0), (0.09, 0.0), (0.1, 0.06), (0.0, 0.07)], 8, '#c8ccd0', M=T(s * 0.58, 0.94, 1.82, rx=PI / 2))
        disc(P.cloth, 0.07, 8, '#fff2c0', M=T(s * 0.58, 0.94, 1.895))
    # the steering column and wheel
    cyl(P.metal, 0.025, 0.025, 0.55, 0, 0.9, 1.3, n=5, col=iron, rx=-0.6)
    torus(P.metal, 0.15, 0.022, 10, 4, iron, M=T(0, 1.42, 1.18, rx=-0.6 + PI / 2))
    # the wheels: tyres, hub caps; mudguards over them
    for sx in (-1, 1):
        for sz in (-1, 1):
            wheel(P.metal, 0.36, 0.2, sx * 0.82, 0.36, sz * 1.15, '#2a2c30', '#c8ccd0', spokes=0, n=10)
            sweep(P.metal, [(sx * 0.84, 0.36 + 0.44 * math.cos(a), sz * 1.15 + 0.44 * math.sin(a)) for a in (-1.3, -0.65, 0.0, 0.65, 1.3)],
                  0.06, 4, teal_d, ry=0.11, rot=PI / 4)
    P.spot('signL', (-0.756, 0.98, 1.55))
    P.spot('signR', (0.756, 0.98, 1.55))
    P.col(0, 0, 0, 1.7, 1.3, 3.9)
    return P


def desert_cart():
    """The Desert's hand cart by the old houses (desertold.js: a box, two discs turned the wrong way, a rod): a plank bed
    with low sides on two big spoked wheels, two shafts to pull it by, a crossbar, a water jar and two sacks on it.
    Old frame: its middle on the ground, the bed's top at 1.1, the wheels at its back; the shafts toward +z."""
    P = Piece('desertCart')
    wd, wdd = '#c8a070', '#6a4528'
    box(P.wood, 2.4, 0.08, 1.2, 0, 0.82, 0, wd)
    for i in range(6):   # the bed's planks
        box(P.wood, 0.38, 0.012, 1.18, -1.0 + i * 0.4, 0.9, 0, wd if i % 2 else '#b89060')
    for s in (-1, 1):
        box(P.wood, 2.4, 0.22, 0.05, 0, 0.9, s * 0.58, wdd)
        box(P.wood, 0.05, 0.22, 1.2, s * 1.18, 0.9, 0, wdd)
    box(P.wood, 0.12, 0.12, 2.7, 0, 0.66, -0.2, wdd, ry=PI / 2)   # the axle
    for s in (-1, 1):
        wheel(P.wood, 0.55, 0.12, s * 1.3, 0.55, -0.2, '#8a6a48', wdd, spokes=4, n=12)
        torus(P.metal, 0.55, 0.025, 12, 3, IRON, M=T(s * 1.3, 0.55, -0.2, ry=PI / 2))
    for s in (-1, 1):   # the shafts
        sweep(P.wood, [(s * 0.5, 0.82, 0.4), (s * 0.5, 0.78, 1.0), (s * 0.45, 0.72, 1.6)], 0.035, 5, wdd)
    cyl(P.wood, 0.03, 0.03, 0.9, -0.45, 0.72, 1.6, n=5, col=wdd, rz=-PI / 2)
    for s in (-1, 1):   # a prop under the front
        box(P.wood, 0.06, 0.82, 0.06, s * 0.9, 0.0, 0.5, wdd)
    lathe(P.stone, [(0.0, 0.0), (0.12, 0.0), (0.2, 0.15), (0.21, 0.3), (0.13, 0.45), (0.09, 0.5), (0.11, 0.53), (0.08, 0.53), (0.06, 0.46)], 8,
          '#c86a3a', M=T(-0.6, 0.91, 0.1), colfun=lambda j, k: '#a85030' if j == 3 else '#c86a3a')
    for x, ry in ((0.3, 0.4), (0.75, -0.3)):
        prof = [(0.0, 0.0), (0.2, 0.01), (0.25, 0.12), (0.22, 0.3), (0.1, 0.38), (0.07, 0.42), (0.0, 0.43)]
        lathe(P.cloth, prof, 6, '#d8c49a', M=T(x, 0.91, 0.05, ry=ry) @ T(s=(1, 1, 0.7)))
    P.col(0, 0, 0, 2.6, 1.1, 1.6)
    return P


def bl_barrow():
    """Ballastra's hand barrow (look.js: rounded boxes and two discs): a teal-painted plank bed with side boards and a
    front board, two handles with grips and the legs it rests on, two spoked wheels on an iron axle. The sacks stay the
    game's (on the bed at 0.47). Old frame: along x, the handles toward -x, the wheels at x 0.1."""
    P = Piece('blBarrow')
    teal, td = '#7ab8a8', '#5a8a7a'
    box(P.wood, 0.9, 0.06, 0.7, 0, 0.39, 0, '#a68462')
    for i in range(4):
        box(P.wood, 0.21, 0.012, 0.68, -0.33 + i * 0.22, 0.45, 0, '#b89a74' if i % 2 else '#a68462')
    for s in (-1, 1):
        box(P.wood, 0.9, 0.2, 0.04, 0, 0.42, s * 0.35, teal)
    box(P.wood, 0.04, 0.26, 0.74, 0.45, 0.42, 0, teal)
    for s in (-1, 1):   # the handles, the grips, the legs
        sweep(P.wood, [(0.45, 0.4, s * 0.3), (-0.4, 0.5, s * 0.3), (-1.0, 0.68, s * 0.3)], 0.025, 5, td)
        cyl(P.cloth, 0.03, 0.03, 0.16, -0.88, 0.635, s * 0.3, n=5, col='#4a3a2a', rz=PI / 2 - 0.29)
        box(P.wood, 0.04, 0.42, 0.04, -0.35, 0.0, s * 0.3, td)
    cyl(P.metal, 0.02, 0.02, 0.92, 0.1, 0.26, -0.46, n=5, col=IRON, rx=PI / 2)
    for s in (-1, 1):
        wheel(P.wood, 0.26, 0.06, 0.1, 0.26, s * 0.42, '#7a5c40', '#5a4630', spokes=3, n=10, axis='z')
        torus(P.metal, 0.26, 0.012, 10, 3, IRON, M=T(0.1, 0.26, s * 0.42))
    P.spot('load', (0, 0.47, 0))
    P.col(-0.2, 0, 0, 1.5, 0.75, 0.9)
    return P


def ore_cart(loaded):
    def make():
        """An ore cart on the mine's rails (wanniemine.js oreCart, props-esmer.js eorecart: a rounded box and two
        cylinders for axles): a riveted iron tub flaring to its lip, a chassis of two beams, four flanged wheels on the
        rails' 0.9 m gauge, buffers at both ends, a coupling; loaded, a heap of blue-grey ore. Old frame: along z (the
        rails), the tub 0.25-0.85 m."""
        P = Piece('oreCartLoaded' if loaded else 'oreCart')
        rust, rd = '#6e4532', '#4e3022'
        # the tub: a flared box, open at the top (four tapered sides and a floor)
        def side(p0, p1, p2, p3, col):
            P.metal.add([p0, p1, p2, p3], [[0, 1, 2, 3]], col)
            P.metal.add([p0, p1, p2, p3], [[0, 3, 2, 1]], shade(col, 0.7))
        bw, bd, tw, td = 0.42, 0.62, 0.5, 0.72
        y0, y1 = 0.25, 0.85
        side((-bw, y0, bd), (bw, y0, bd), (tw, y1, td), (-tw, y1, td), rust)
        side((bw, y0, -bd), (-bw, y0, -bd), (-tw, y1, -td), (tw, y1, -td), rust)
        side((bw, y0, bd), (bw, y0, -bd), (tw, y1, -td), (tw, y1, td), rust)
        side((-bw, y0, -bd), (-bw, y0, bd), (-tw, y1, td), (-tw, y1, -td), rust)
        P.metal.add([(-bw, y0, -bd), (bw, y0, -bd), (bw, y0, bd), (-bw, y0, bd)], [[0, 3, 2, 1], [0, 1, 2, 3]], rd)
        for s in (-1, 1):   # the lip, the bands with their rivets
            box(P.metal, 2 * tw + 0.04, 0.05, 0.05, 0, y1 - 0.03, s * td, rd)
            box(P.metal, 0.05, 0.05, 2 * td + 0.04, s * tw, y1 - 0.03, 0, rd)
            box(P.metal, 0.03, 0.5, 0.06, s * 0.47, 0.3, 0, rd, rz=-s * 0.13)
        for sx in (-1, 1):   # the chassis beams, the wheels, the buffers
            box(P.metal, 0.08, 0.1, 1.5, sx * 0.3, 0.16, 0, IRON_D)
            for sz in (-1, 1):
                wheel(P.metal, 0.16, 0.07, sx * 0.45, 0.16, sz * 0.45, IRON, IRON_D, spokes=0, n=10)
                cyl(P.metal, 0.19, 0.19, 0.02, sx * 0.41, 0.16, sz * 0.45, n=10, col=IRON_D, rz=-PI / 2)   # the flange, inside
        for sz in (-1, 1):
            box(P.metal, 0.7, 0.1, 0.06, 0, 0.18, sz * 0.78, IRON_D)
            for sx in (-1, 1):
                cyl(P.metal, 0.05, 0.05, 0.1, sx * 0.25, 0.23, sz * 0.8, n=6, col=IRON, rx=sz * PI / 2)
        torus(P.metal, 0.05, 0.012, 6, 3, IRON, M=T(0, 0.23, 0.9, rx=PI / 2))
        if loaded:
            rng = random.Random(7)
            for k in range(7):
                x, z = rng.uniform(-0.3, 0.3), rng.uniform(-0.45, 0.45)
                r = rng.uniform(0.14, 0.22)
                c = ['#7a8aa0', '#6a7890', '#8a98a8'][k % 3]
                lathe(P.stone, [(0.0, -r * 0.6), (r * 0.9, -r * 0.3), (r, r * 0.1), (r * 0.6, r * 0.55), (0.0, r * 0.7)], 5, c,
                      M=T(x, 0.82 - r * 0.2 + (0.06 if abs(x) < 0.2 and abs(z) < 0.3 else 0), z, ry=k), rfun=lambda a, rr, y: rr * (1 + 0.2 * math.sin(3 * a)))
        P.col(0, 0, 0, 1.06, 0.88 if not loaded else 1.0, 1.6)
        return P
    return make


# ==================================================================== the air
def gondola():
    """The zeppelin's gondola at Knartas (franco.js: a rounded box, two window strips, a roof slab). A timber cabin along
    z with a rounded glazed nose toward the hull's nose (-z), framed windows down both sides, a door, a red roof with a
    rail, a keel under it, two lamps. The struts to the hull and the two engines stay the game's.
    Old frame: the cabin's middle (gy, gz), 1.5 x 1.15 x 4.4 m."""
    P = Piece('gondola')
    wood, wd, red, glass = '#a8743f', '#7a5230', '#8a3a30', '#2a3038'
    box(P.wood, 1.5, 1.15, 3.6, 0, -0.575, 0.35, wood, bev=0.05)
    # the nose: half a lathe (a dome on its side) closing the front, glazed in its upper half
    lathe(P.wood, [(0.0, 0.0), (0.42, 0.06), (0.66, 0.24), (0.75, 0.5), (0.75, 0.55)], 10, wood, M=T(0, 0, -1.45, rx=-PI / 2) @ T(s=(1.0, 1.0, 0.77)),
          colfun=lambda j, k: glass if (j in (1, 2) and k in (2, 3, 4, 5, 6, 7) and (k <= 2 or k >= 0)) and (3 <= k <= 7) else wood)
    for sx in (-1, 1):
        box(P.wood, 0.03, 0.42, 3.0, sx * 0.765, -0.03, 0.35, glass)
        for k in range(6):   # the window frames' mullions
            box(P.wood, 0.04, 0.46, 0.05, sx * 0.775, -0.05, -1.1 + k * 0.58, wd)
        box(P.wood, 0.04, 0.05, 3.05, sx * 0.775, 0.4, 0.35, wd)
        box(P.wood, 0.04, 0.05, 3.05, sx * 0.775, -0.07, 0.35, wd)
        for k in range(8):   # the planks' seams below the windows
            box(P.wood, 0.02, 0.012, 3.5, sx * 0.755, -0.5 + k * 0.06, 0.35, shade(wood, 0.82)) if k % 4 == 0 else None
    box(P.wood, 0.03, 0.9, 0.6, 0.77, -0.55, 1.6, wd)   # the door (starboard, aft)
    box(P.wood, 1.62, 0.12, 4.6, 0, 0.56, 0.2, red, bev=0.03)
    for sx in (-1, 1):
        sweep(P.metal, [(sx * 0.72, 0.92, -1.6), (sx * 0.72, 0.92, 2.2)], 0.018, 4, BRASS)
        for z in (-1.4, -0.2, 1.0, 2.2):
            cyl(P.metal, 0.015, 0.015, 0.3, sx * 0.72, 0.64, z, n=4, col=BRASS)
    box(P.wood, 0.18, 0.18, 4.4, 0, -0.75, 0.2, wd, bev=0.03)     # the keel
    for sx in (-1, 1):
        lathe(P.metal, [(0.0, 0.0), (0.07, 0.0), (0.08, 0.1), (0.05, 0.14), (0.0, 0.15)], 6, BRASS, M=T(sx * 0.6, -0.65, -1.6, rx=PI))
        disc(P.cloth, 0.05, 6, '#fff2c0', M=T(sx * 0.6, -0.651, -1.6, rx=PI / 2))
    P.col(0, -0.85, 0.2, 1.6, 1.6, 4.8)
    return P


GROUPS = [
    ('boats', [ferry_small, old_boat, citadel_barge, bl_barge, bl_skiff, bl_raft, cloud_skiff('cloudSkiff', '#c84a3a'),
               cloud_skiff('cloudSkiffBlue', '#2f6a9a'), cloud_skiff('cloudSkiffOchre', '#d8a040')]),
    ('carts', [list_cart, desert_cart, bl_barrow, ore_cart(False), ore_cart(True)]),
    ('air', [gondola]),
]
for n in ('ferrySmall', 'oldBoat', 'blBarge'):
    LIMIT[n] = BOAT
for n in ('citadelBarge', 'blSkiff', 'blRaft', 'cloudSkiff', 'cloudSkiffBlue', 'cloudSkiffOchre', 'listCart', 'desertCart', 'blBarrow',
          'oreCart', 'oreCartLoaded', 'gondola'):
    LIMIT[n] = LARGE

if __name__ == '__main__':
    run(GROUPS, LIMIT, OUT, BLEND, order='ORDER-141', tag='vehicles141')
