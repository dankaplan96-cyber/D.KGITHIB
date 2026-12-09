# ORDER-146 (9.12; docs/lba-maturity/KIT-146.md): the main island's own pieces, so the island beside Citadel does not read
# as Citadel again. Built here in ORDER-122's kit language (kit122_poly.py: chunky, a little bevelled, a readable outline
# from the play camera; the four shared materials, vertex colours with the soft AO, box colliders, named spots), under 600
# triangles a piece, three variants of any piece placed by the dozen (`name0..2`, for `i % 3`). Placed by the cloud
# (principal68*.js): nothing is placed here.
#   market   a stall with a cloth awning, two sizes (counter and seller spots); its goods apart: fish crates, bread
#            baskets, flower baskets (three of each)
#   water    the green's fountain (a round stone basin, the spout's spot), a drinking well with its bucket
#   street   a three-armed signpost (blank boards, a spot on each), a notice board, the island's lamp-post (the lamp's spot)
#   carts    a flower cart and a hand cart, their wheels apart (a wheel piece each, the axle spots on the cart), a bench
#            with a back, a low stone wall (straight, three; a corner), a garden gate (its posts; the leaf apart)
#   paving   a flagstone tile and its kerb edge, a cobble square tile (three of each), 2 m, tiling without seams
# The island's palette (principal68.js: stone #c9bba0 and its dark, thatch #b8964e, plaster, wood #7a5434, the tavern's
# red #c0503c), greyed a little for the stone-grey of its walls and paving.
#   blender -b --factory-startup -P tools/blender/kit146_poly.py -- assets/poly/kit146.json [art/blender/kit146/kit146.blend]
# Read as kit126.json is (kitpack.js makeKit; kitreview.html?kit=kit146).
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit122_poly import (BLEND, I4, LINEN, OUT, PAPER, PI, ROPE, Piece, T, box, cyl, disc, lathe, run, shade, sheet2, sweep, torus)  # noqa: E402
from lbapoly import catmull  # noqa: E402
from mathutils import Vector  # noqa: E402

# ---------------------------------------------------------------- the island's palette
STONE, STONE_D, STONE_L = '#c9bba0', '#8d8272', '#dccfb6'
GREY, GREY_D, GREY_L = '#a49e94', '#7e786f', '#bfb9ae'      # the stone-grey of walls and paving
MORTAR = '#857d70'
THATCH, THATCH_D, THATCH_L = '#b8964e', '#94763a', '#d4b46c'
TRED, TRED_D = '#c0503c', '#963a2a'
WOOD, WOOD_D, WOOD_L = '#7a5434', '#5a3c24', '#9a7048'
PLASTER = '#e6dcc6'
IRONI, IRONI_D = '#55504a', '#3c3834'                       # the island's iron (principal68.js M.iron)
WATER, WATER_D = '#5fa8b8', '#2e5a66'
GLASS = '#ffd890'                                            # pale warm glass: reads lit; the cloud's light at the spot glows
FISH, FISH_D, FISH_B = '#aab6be', '#6c7c8a', '#d8e0e4'
ICE = '#dfeaee'
BREAD, BREAD_D, BREAD_L = '#c68e4a', '#985f2e', '#e2bb7c'
WICKER, WICKER_D = '#b8935c', '#8a6a3c'
LEAF, LEAF_D = '#5c8c46', '#3e6a30'
FLOWERS = ['#d84a4a', '#f0d050', '#f4efe8', '#9a5ac8', '#e88ab0', '#f09040']
SACK = '#c8b48a'


# ---------------------------------------------------------------- helpers
def poly(slot, pts, col, inside, M=I4):
    """One face, turned so its normal points away from `inside` (a point within the solid)."""
    P = [Vector(p) for p in pts]
    n = Vector((0, 0, 0))
    for i in range(len(P)):
        a, b = P[i], P[(i + 1) % len(P)]
        n += Vector(((a.y - b.y) * (a.z + b.z), (a.z - b.z) * (a.x + b.x), (a.x - b.x) * (a.y + b.y)))
    c = sum(P, Vector((0, 0, 0))) / len(P)
    if n.dot(c - Vector(inside)) < 0:
        pts = pts[::-1]
    slot.add(pts, [list(range(len(pts)))], col, M)


def block(slot, x0, x1, y0, y1, z0, z1, col, ch=0.0, top=None, bottom=False, M=I4, sides=None):
    """A box from (x0, y0, z0) to (x1, y1, z1), its top edges chamfered by ch (the top inset, a sloped band round it);
    no bottom unless asked (it stands on something). sides: a colour for the sides (else col)."""
    ins = ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
    sc, tc = sides or col, top or col
    yb = y1 - ch
    lo = [(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)]
    mid = [(x0, yb, z0), (x1, yb, z0), (x1, yb, z1), (x0, yb, z1)]
    hi = [(x0 + ch, y1, z0 + ch), (x1 - ch, y1, z0 + ch), (x1 - ch, y1, z1 - ch), (x0 + ch, y1, z1 - ch)] if ch else mid
    for k in range(4):
        if yb > y0 + 1e-4:
            poly(slot, [lo[k], lo[(k + 1) % 4], mid[(k + 1) % 4], mid[k]], sc, ins, M)
        if ch:
            poly(slot, [mid[k], mid[(k + 1) % 4], hi[(k + 1) % 4], hi[k]], shade(tc, 0.94), ins, M)
    poly(slot, hi, tc, ins, M)
    if bottom:
        poly(slot, lo, sc, ins, M)


def jitter(rng, c, k=0.07):
    return shade(c, 1 + rng.uniform(-k, k))


def cuts(rng, L, lo, hi):
    """Lengths lo..hi that sum to L exactly (the last one taking what is left, kept in range)."""
    out, s = [], 0.0
    while L - s > hi:
        w = rng.uniform(lo, hi)
        if L - s - w < lo:
            w = (L - s) / 2
        out.append(w)
        s += w
    out.append(L - s)
    return out


# ================================================================ the market
def k_stall(W, name):
    """A market stall: four posts, a counter across the front with a top board, a shelf under; a sloping cloth awning in
    the tavern's red and thatch-gold stripes, a toothed valance at its front. Origin on the floor at the counter's middle
    line; the seller stands behind the counter (-z) facing +z."""
    P = Piece(name)
    D, hF, hB = 1.0, 2.15, 2.45
    for sx in (-1, 1):
        for z, h in ((0.42, hF), (-0.55, hB)):
            box(P.wood, 0.1, h, 0.1, sx * (W / 2 - 0.05), 0, z, WOOD, bev=0.012)
    box(P.wood, W - 0.1, 0.84, 0.05, 0, 0, 0.42, WOOD_L, bev=0.008)                     # the counter's front
    for sx in (-1, 1):
        box(P.wood, 0.05, 0.84, 0.62, sx * (W / 2 - 0.08), 0, 0.12, WOOD, bev=0.006)   # its ends
    box(P.wood, W + 0.04, 0.06, 0.74, 0, 0.84, 0.12, WOOD_L, bev=0.012)                 # the top board
    box(P.wood, W - 0.2, 0.03, 0.5, 0, 0.32, 0.12, WOOD_D)                              # the shelf under
    for k in range(int(W / 0.6)):   # planks on the front, in two tones
        box(P.wood, 0.012, 0.8, 0.01, -W / 2 + W / int(W / 0.6 + 1) * (k + 1), 0.02, 0.45, WOOD_D)
    # the awning: from over the back posts down to past the front posts, stripes along x
    n = int(round(W / 0.25))
    zb, zf, yb, yf = -0.62, 0.78, hB + 0.08, hF - 0.06

    def fn(u, v):
        z = zb + (zf - zb) * v
        return (-W / 2 - 0.1 + (W + 0.2) * u, yb + (yf - yb) * v - 0.06 * math.sin(PI * v), z)
    sheet2(P.cloth, n, 2, fn, TRED, th=0.01, colfun=lambda u, v: TRED if int(u * n) % 2 == 0 else THATCH_L)
    teeth = []
    for k in range(n):   # the valance: a tooth per stripe, both sides
        x0, x1 = -W / 2 - 0.1 + (W + 0.2) * k / n, -W / 2 - 0.1 + (W + 0.2) * (k + 1) / n
        c = TRED if k % 2 == 0 else THATCH_L
        for dz in (0.0, -0.008):
            poly(P.cloth, [(x0, yf, zf + dz), (x1, yf, zf + dz), ((x0 + x1) / 2, yf - 0.2, zf + dz)], c, (0, yf, zf - 1 if dz == 0 else zf + 1))
        teeth.append(c)
    for sx in (-1, 1):   # the rafters under the cloth
        sweep(P.wood, [(sx * (W / 2 - 0.05), yb - 0.02, zb + 0.07), (sx * (W / 2 - 0.05), yf - 0.04, zf - 0.08)], 0.03, 4, WOOD_D)
    sweep(P.wood, [(-W / 2, yf - 0.06, 0.42), (W / 2, yf - 0.06, 0.42)], 0.03, 4, WOOD_D)
    P.spot('counter', (0, 0.9, 0.12), w=round(W - 0.1, 3), d=0.7)
    P.spot('shelf', (0, 0.35, 0.12), w=round(W - 0.2, 3), d=0.5)
    P.spot('seller', (0, 0, -0.35), ry=0.0)
    P.col(0, 0, 0.12, W, 0.9, 0.74)
    for sx in (-1, 1):
        P.col(sx * (W / 2 - 0.05), 0, -0.55, 0.12, hB, 0.12)
    return P


def crate_box(P, w, h, d, rng, M):
    """An open slatted crate: a floor, two slats a side, corner posts; the inside darker."""
    box(P.wood, w, 0.02, d, 0, 0, 0, WOOD_D, M=M)
    for (sx, sz) in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        box(P.wood, 0.03, h, 0.03, sx * (w / 2 - 0.015), 0, sz * (d / 2 - 0.015), WOOD_D, M=M)
    for y in (0.03, h * 0.55):
        sh = (h * 0.4)
        c = jitter(rng, WOOD_L)
        box(P.wood, w, sh, 0.016, 0, y, d / 2 - 0.008, c, M=M)
        box(P.wood, w, sh, 0.016, 0, y, -d / 2 + 0.008, c, M=M)
        box(P.wood, 0.016, sh, d - 0.03, w / 2 - 0.008, y, 0, c, M=M)
        box(P.wood, 0.016, sh, d - 0.03, -w / 2 + 0.008, y, 0, c, M=M)


def fish(slot, L, M, rng):
    """A fish lying on its side: a four-sided body (silver back, pale belly), a forked tail."""
    r = L * 0.16
    prof = [(0.0, -L / 2), (r * 0.55, -L * 0.38), (r, -L * 0.1), (r * 0.9, L * 0.15), (r * 0.35, L * 0.38), (0.0, L * 0.42)]
    lathe(slot, prof, 4, FISH, M=M @ T(rx=PI / 2, ry=PI / 4), colfun=lambda j, k: FISH_D if k in (0,) else (FISH_B if k == 2 else FISH))
    poly(slot, [(0, 0, L * 0.4), (0.0, -r * 0.9, L * 0.56), (0.0, r * 0.9, L * 0.56)], FISH_D, (1, 0, L * 0.5), M=M @ T(rz=PI / 2))
    poly(slot, [(0, 0, L * 0.4), (0.0, -r * 0.9, L * 0.56), (0.0, r * 0.9, L * 0.56)], FISH_D, (-1, 0, L * 0.5), M=M @ T(rz=PI / 2))


def k_fish_crate(v):
    rng = random.Random(1460 + v)
    P = Piece('fishCrate%d' % v)
    w, h, d = 0.6, 0.24, 0.4
    crate_box(P, w, h, d, rng, I4)
    box(P.stone, w - 0.04, 0.012, d - 0.04, 0, h * 0.62, 0, ICE)   # the crushed ice
    n = (5, 6, 4)[v]
    for i in range(n):
        L = rng.uniform(0.26, 0.34)
        x = -w / 2 + 0.1 + (w - 0.2) * (i + 0.5) / n
        fish(P.cloth, L, T(x, h * 0.62 + 0.03 + 0.012 * (i % 2), rng.uniform(-0.04, 0.04), ry=PI / 2 + rng.uniform(-0.35, 0.35) + (PI if i % 2 else 0), rz=PI / 2), rng)
    P.col(0, 0, 0, w, h, d)
    return P


def k_bread_basket(v):
    rng = random.Random(1470 + v)
    P = Piece('breadBasket%d' % v)
    R, H = (0.27, 0.24, 0.3)[v], 0.2
    lathe(P.wood, [(R * 0.78, 0.0), (R, H), (R + 0.02, H + 0.02), (R - 0.02, H + 0.02), (R * 0.75, 0.03), (0.0, 0.03)], 10, WICKER,
          colfun=lambda j, k: (WICKER_D if (j + k) % 2 else WICKER) if j == 0 else (WICKER_D if j == 2 else WICKER), cap_bot=False)
    disc(P.wood, R * 0.78, 10, WICKER_D, M=T(0, 0.001, 0, rx=PI / 2))
    n = (5, 4, 6)[v]
    for i in range(n):   # the loaves: long and round ones, a slash of pale crumb on top
        a = 2 * PI * i / n + rng.uniform(-0.2, 0.2)
        rr = R * 0.45 if i else 0.0
        x, z = rr * math.cos(a), rr * math.sin(a)
        long_ = (i + v) % 2 == 0
        L, r = (0.24, 0.07) if long_ else (0.13, 0.08)
        lathe(P.cloth, [(0.0, -L / 2), (r * 0.7, -L * 0.42), (r, -L * 0.15), (r, L * 0.15), (r * 0.7, L * 0.42), (0.0, L / 2)], 6, BREAD,
              M=T(x, H - 0.02 + r * 0.7 + 0.015 * (i == 0), z, ry=rng.uniform(0, PI), rz=PI / 2, s=(1, 1, 0.78)),
              colfun=lambda j, k: BREAD_L if k == 0 and j in (1, 2, 3) else (BREAD_D if j in (0, 4) else BREAD))
    P.col(0, 0, 0, 2 * R, H + 0.1, 2 * R)
    return P


def bunch(slot, x, y, z, rng, cols, n=4, s=1.0):
    """A bunch of flowers: a cone of leaves, a few small five-petalled heads on top."""
    lathe(slot, [(0.02 * s, y - 0.02), (0.09 * s, y + 0.15 * s), (0.0, y + 0.13 * s)], 5, LEAF, M=T(x, 0, z, ry=rng.uniform(0, PI)),
          colfun=lambda j, k: LEAF_D if k % 2 else LEAF)
    for i in range(n):
        a = 2 * PI * i / n + rng.uniform(-0.3, 0.3)
        r = 0.05 * s if i else 0.0
        c = cols[(i + rng.randrange(3)) % len(cols)]
        disc(slot, 0.035 * s, 5, c, M=T(x + r * math.cos(a), y + (0.17 + 0.03 * (i == 0)) * s, z + r * math.sin(a), rx=-PI / 2 + rng.uniform(-0.3, 0.3), rz=rng.uniform(0, PI)))


def k_flower_basket(v):
    rng = random.Random(1480 + v)
    P = Piece('flowerBasket%d' % v)
    w, d, H = 0.5, 0.34, 0.16
    lathe(P.wood, [(0.24, 0.0), (0.3, H), (0.31, H + 0.02), (0.28, H + 0.02), (0.22, 0.03), (0.0, 0.03)], 8, WICKER,
          M=T(s=(1, 1, d / w)), colfun=lambda j, k: (WICKER_D if (j + k) % 2 else WICKER) if j == 0 else (WICKER_D if j == 2 else WICKER))
    sweep(P.wood, catmull([(-0.2, H, 0), (-0.14, H + 0.22, 0), (0.0, H + 0.28, 0), (0.14, H + 0.22, 0), (0.2, H, 0)], 2), 0.012, 4, WICKER_D)   # the handle
    pal = [FLOWERS[(v * 2 + k) % len(FLOWERS)] for k in range(3)]
    for i, (x, z) in enumerate([(-0.13, -0.04), (0.0, 0.05), (0.13, -0.03), (-0.05, -0.08), (0.08, 0.08)][:(4, 5, 3)[v]]):
        bunch(P.cloth, x, H - 0.04, z, rng, [pal[i % 3], pal[(i + 1) % 3]], n=4, s=0.85)
    P.col(0, 0, 0, w + 0.1, H + 0.2, d + 0.06)
    return P


# ================================================================ the water
def k_fountain():
    """The green's fountain: a round basin of grey stone in blocks with a broad rim to sit on, water in it; a stout
    octagonal column, a small bowl on it brimming, the spout's spot over the bowl."""
    P = Piece('greenFountain')
    R, n = 1.45, 14
    blk = lambda j, k: GREY_D if j in (0,) else ((GREY if k % 2 else GREY_L) if j in (1, 3) else (STONE if j == 2 else GREY))
    lathe(P.stone, [(R, 0.0), (R, 0.08), (R - 0.03, 0.44), (R + 0.05, 0.48), (R + 0.05, 0.56), (R - 0.24, 0.56), (R - 0.24, 0.5), (R - 0.3, 0.14), (0.0, 0.14)], n, GREY,
          colfun=lambda j, k: [GREY_D, GREY if k % 2 else GREY_L, STONE, STONE_L, STONE, GREY_D, GREY, GREY_D][j])
    disc(P.stone, R - 0.26, n, WATER, M=T(0, 0.46, 0, rx=-PI / 2))
    lathe(P.stone, [(0.34, 0.14), (0.34, 0.24), (0.24, 0.3), (0.2, 0.32), (0.17, 0.95), (0.22, 1.0), (0.24, 1.06)], 8, GREY,
          colfun=lambda j, k: GREY_D if j == 0 else (STONE if j in (1, 5) else (GREY if k % 2 else GREY_L)))
    lathe(P.stone, [(0.24, 1.06), (0.5, 1.14), (0.54, 1.2), (0.47, 1.2), (0.42, 1.16), (0.0, 1.16)], 10, STONE,
          colfun=lambda j, k: STONE_D if j == 0 else (STONE_L if j == 1 else STONE))
    disc(P.stone, 0.46, 10, WATER, M=T(0, 1.185, 0, rx=-PI / 2))
    lathe(P.stone, [(0.0, 1.18), (0.09, 1.2), (0.1, 1.32), (0.06, 1.38), (0.08, 1.44), (0.0, 1.5)], 6, STONE,
          colfun=lambda j, k: STONE_L if j == 3 else STONE)
    for k in range(4):   # four little lips round the finial, the water's way out (the cloud's spray from the spout spot)
        a = PI / 4 + PI / 2 * k
        cyl(P.stone, 0.025, 0.02, 0.07, 0.09 * math.sin(a), 1.37, 0.09 * math.cos(a), n=5, col=STONE_D, rx=PI / 2, ry=a)
    P.spot('spout', (0, 1.5, 0), up=True)
    P.spot('bowl', (0, 1.185, 0), r=0.46)
    P.spot('water', (0, 0.46, 0), r=round(R - 0.26, 3))
    P.spot('rim', (0, 0.56, 0), r=round(R - 0.1, 3))   # (a sitting height all round)
    P.col(0, 0, 0, 2 * R + 0.1, 0.56, 2 * R + 0.1)
    P.col(0, 0.56, 0, 0.5, 0.9, 0.5)
    return P


def k_well():
    """A drinking well: a ring wall of grey stone, two posts and a crossbar with the winding drum and its crank, a little
    thatched roof, the rope down to a bucket that stands on the rim."""
    P = Piece('drinkingWell')
    R, H, n = 0.62, 0.72, 12
    lathe(P.stone, [(R, 0.0), (R, H), (R + 0.04, H + 0.02), (R + 0.04, H + 0.08), (R - 0.16, H + 0.08), (R - 0.16, H + 0.02), (R - 0.14, 0.2)], n, GREY,
          colfun=lambda j, k: (GREY if (k + j) % 2 else GREY_L) if j == 0 else ([None, STONE, STONE_L, STONE, GREY_D, '#3a3a36'][j]))
    disc(P.stone, R - 0.14, n, WATER_D, M=T(0, 0.2, 0, rx=-PI / 2))
    for sx in (-1, 1):
        box(P.wood, 0.1, 1.72, 0.1, sx * (R - 0.04), H + 0.08, 0, WOOD, bev=0.012)
    cyl(P.wood, 0.07, 0.07, 2 * R - 0.12, -(R - 0.09), H + 1.32, 0, n=8, col=WOOD_L, rz=-PI / 2)   # the drum
    cyl(P.cloth, 0.075, 0.075, 0.16, -0.08, H + 1.32, 0, n=8, col=ROPE, rz=-PI / 2, caps=False)   # the rope wound on it
    sweep(P.metal, [(R + 0.01, H + 1.32, 0), (R + 0.1, H + 1.32, 0), (R + 0.1, H + 1.12, 0), (R + 0.2, H + 1.12, 0)], 0.016, 5, IRONI)   # the crank
    sweep(P.wood, [(R + 0.2, H + 1.12, 0), (R + 0.32, H + 1.12, 0)], 0.022, 6, WOOD_D)
    for sz in (-1, 1):   # the roof: two thatched slopes on a ridge
        box(P.cloth, 2 * R + 0.5, 0.08, 0.72, 0, 0, 0, THATCH if sz > 0 else THATCH_D, M=T(0, H + 1.86, sz * 0.24, rx=sz * 0.72))
    box(P.wood, 2 * R + 0.56, 0.06, 0.06, 0, H + 2.05, 0, WOOD_D)
    sweep(P.cloth, [(0.0, H + 1.25, 0.06), (0.0, H + 0.7, 0.12), (0.22, H + 0.3, 0.3)], 0.008, 3, ROPE, caps=False)
    # the bucket on the rim
    bx, bz = 0.22, 0.42
    lathe(P.wood, [(0.1, 0.0), (0.12, 0.2), (0.115, 0.2), (0.095, 0.02), (0.0, 0.02)], 8, WOOD_L, M=T(bx, H + 0.08, bz), cap_bot=True,
          colfun=lambda j, k: WOOD_L if k % 2 else WOOD)
    for y in (0.04, 0.16):
        lathe(P.metal, [(0.103 + y * 0.1, y), (0.106 + y * 0.1, y + 0.02)], 8, IRONI, M=T(bx, H + 0.08, bz))
    sweep(P.metal, catmull([(bx - 0.12, H + 0.26, bz), (bx, H + 0.42, bz), (bx + 0.12, H + 0.26, bz)], 2), 0.008, 3, IRONI, caps=False)
    P.spot('water', (0, 0.2, 0), r=round(R - 0.14, 3))
    P.spot('bucket', (bx, H + 0.08, bz))
    P.spot('crank', (R + 0.26, H + 1.12, 0))
    P.col(0, 0, 0, 2 * R + 0.1, H + 0.08, 2 * R + 0.1)
    for sx in (-1, 1):
        P.col(sx * (R - 0.04), H, 0, 0.12, 1.8, 0.12)
    return P


# ================================================================ the street
def arm_board(slot, L, h, t, col, M):
    """A pointed sign board along +x from 0 to L (its point at L), h high, t thick, centred on y 0, z 0."""
    pts = [(0.0, -h / 2), (L - h * 0.5, -h / 2), (L, 0.0), (L - h * 0.5, h / 2), (0.0, h / 2)]
    front = [(x, y, t / 2) for x, y in pts]
    back = [(x, y, -t / 2) for x, y in pts]
    ins = (L / 2, 0, 0)
    poly(slot, front, col, ins, M)
    poly(slot, back, col, ins, M)
    for k in range(5):
        poly(slot, [front[k], front[(k + 1) % 5], back[(k + 1) % 5], back[k]], shade(col, 0.8), ins, M)


def k_signpost():
    """A three-armed signpost: a stone foot, a square post with a cap, three pointed blank boards at three heights and
    headings. Each arm's spot: the middle of its board's front face, its heading (ry, the board's +x), w and h for the
    cloud's lettering (the back face is the same board turned: `back` the point behind)."""
    P = Piece('signpost')
    box(P.stone, 0.34, 0.24, 0.34, 0, 0, 0, GREY, bev=0.03)
    box(P.wood, 0.12, 2.6, 0.12, 0, 0.2, 0, WOOD, bev=0.012)
    lathe(P.wood, [(0.0, 2.8), (0.1, 2.8), (0.1, 2.84), (0.0, 2.96)], 4, WOOD_D, M=T(ry=PI / 4))
    for i, (y, ry) in enumerate(((2.45, 0.35), (2.16, 2.45), (1.87, -1.7))):
        L, h = 0.78, 0.2
        M = T(0, y, 0, ry=ry)
        arm_board(P.wood, L, h, 0.035, (PLASTER, THATCH_L, PLASTER)[i], M @ T(0.07, 0, 0))
        box(P.metal, 0.05, 0.2, 0.05, 0.06, -0.1, 0, IRONI, M=M)   # its iron strap round the post
        f = M @ Vector((0.07 + L * 0.45, 0, 0.018))
        b = M @ Vector((0.07 + L * 0.45, 0, -0.018))
        P.spot('arm%d' % i, tuple(f), ry=round(ry, 4), w=round(L * 0.8, 3), h=round(h * 0.75, 3), back=[round(c, 3) for c in b])
    P.col(0, 0, 0, 0.36, 2.9, 0.36)
    return P


def k_notice_board():
    """A notice board: two posts, a framed board under a small plank roof, three blank sheets pinned (the cloud may letter
    them or put its own); the board's spot for the cloud's notices."""
    P = Piece('noticeBoard')
    for sx in (-1, 1):
        box(P.wood, 0.1, 2.25, 0.1, sx * 0.68, 0, 0, WOOD, bev=0.012)
        box(P.stone, 0.2, 0.12, 0.2, sx * 0.68, 0, 0, GREY_D, bev=0.02)
    box(P.wood, 1.26, 0.92, 0.05, 0, 0.92, 0, WOOD_L, bev=0.006)
    for y, h in ((0.88, 0.06), (1.8, 0.06)):
        box(P.wood, 1.36, h, 0.08, 0, y, 0.0, WOOD_D, bev=0.01)
    for sz in (-1, 1):
        box(P.wood, 1.6, 0.04, 0.32, 0, 0, 0, THATCH_D if sz > 0 else WOOD_D, M=T(0, 2.17, sz * 0.13, rx=sz * 0.5), bev=0.008)
    for i, (x, y, w, h, a) in enumerate(((-0.36, 1.12, 0.36, 0.48, -0.05), (0.08, 1.24, 0.3, 0.4, 0.04), (0.38, 1.02, 0.28, 0.32, -0.02))):
        box(P.cloth, w, h, 0.004, x, y, 0.028, PAPER if i != 1 else LINEN, rz=a)
        cyl(P.metal, 0.012, 0.012, 0.012, x, y + h - 0.03, 0.03, n=5, col=TRED, rx=PI / 2)
    P.spot('board', (0, 1.38, 0.03), w=1.16, h=0.82)
    P.col(0, 0, 0, 1.5, 2.3, 0.2)
    return P


def k_lamp_post():
    """The island's lamp-post: a stone foot, a dark wooden post with a crossarm and a knee brace, a square iron lantern
    hanging from the arm (warm pale glass, a pyramid roof); the lamp's spot at its glass's middle."""
    P = Piece('lampPost')
    lathe(P.stone, [(0.2, 0.0), (0.2, 0.18), (0.16, 0.26), (0.0, 0.26)], 8, GREY, colfun=lambda j, k: GREY_D if j == 0 else GREY)
    box(P.wood, 0.13, 2.8, 0.13, 0, 0.22, 0, WOOD_D, bev=0.014)
    box(P.wood, 0.7, 0.09, 0.09, 0.27, 2.86, 0, WOOD_D, bev=0.01)
    sweep(P.wood, [(0.05, 2.45, 0), (0.42, 2.86, 0)], 0.03, 4, WOOD_D)
    lathe(P.wood, [(0.0, 3.02), (0.09, 3.02), (0.09, 3.06), (0.0, 3.14)], 4, WOOD, M=T(ry=PI / 4))
    hx = 0.52
    sweep(P.metal, [(hx, 2.86, 0), (hx, 2.72, 0)], 0.008, 3, IRONI, caps=False)
    M = T(hx, 2.3, 0, ry=PI / 4)
    lathe(P.metal, [(0.0, 0.0), (0.13, 0.0), (0.14, 0.03), (0.11, 0.05)], 4, IRONI_D, M=M, cap_bot=True)
    lathe(P.stone, [(0.11, 0.05), (0.13, 0.12), (0.13, 0.32), (0.11, 0.36)], 4, GLASS, M=M)
    for k in range(4):
        a = PI / 4 + PI / 2 * k
        box(P.metal, 0.018, 0.32, 0.018, 0.135 * math.sin(a + PI / 4), 0.045, 0.135 * math.cos(a + PI / 4), IRONI, M=M @ T(ry=-PI / 4) @ T(ry=PI / 4))
    lathe(P.metal, [(0.11, 0.36), (0.19, 0.38), (0.16, 0.42), (0.03, 0.52), (0.0, 0.53)], 4, IRONI, M=M)
    torus(P.metal, 0.03, 0.007, 6, 3, IRONI_D, M=T(hx, 2.86, 0))
    P.spot('lamp', (hx, 2.3 + 0.2, 0), light='#ffc070')
    P.col(0, 0, 0, 0.4, 0.26, 0.4)
    P.col(0, 0.26, 0, 0.14, 2.8, 0.14)
    return P


# ================================================================ the carts, the bench, the wall, the gate
def wheel(P, R, w, spokes, name):
    """A wooden wheel in the yz plane, its axle along x, the origin at its hub: a rim of felloes with an iron tyre, spokes,
    the hub."""
    M = T(rz=PI / 2)
    lathe(P.wood, [(R - 0.06, -w / 2), (R - 0.01, -w / 2), (R, -w / 2 + 0.01), (R, w / 2 - 0.01), (R - 0.01, w / 2), (R - 0.06, w / 2), (R - 0.06, -w / 2)], 14, WOOD,
          M=M, colfun=lambda j, k: IRONI if j in (1, 2, 3) else (WOOD if k % 2 else WOOD_L))
    lathe(P.wood, [(0.0, -w * 0.9), (0.06, -w * 0.9), (0.07, -w * 0.3), (0.07, w * 0.3), (0.06, w * 0.9), (0.0, w * 0.9)], 8, WOOD_D, M=M)
    for k in range(spokes):
        a = 2 * PI * k / spokes
        sweep(P.wood, [(0, 0.06 * math.cos(a), 0.06 * math.sin(a)), (0, (R - 0.05) * math.cos(a), (R - 0.05) * math.sin(a))], 0.018, 4, WOOD_L, caps=False)


def k_cart_wheel(big):
    P = Piece('flowerCartWheel' if big else 'handCartWheel')
    R, w = (0.42, 0.07) if big else (0.28, 0.06)
    wheel(P, R, w, 8 if big else 6, P.name)
    P.spot('hub', (0, 0, 0), axis=[1, 0, 0])
    return P


def k_flower_cart():
    """The flower seller's cart: a bed of boards on two big wheels (the wheels apart: flowerCartWheel at wheelL and
    wheelR), two shafts to the front with a prop leg so it stands level, painted sides in the tavern's red with thatch-gold
    rails; pots and bunches of flowers on two tiers."""
    rng = random.Random(1461)
    P = Piece('flowerCart')
    L, W, y0 = 1.5, 0.86, 0.62
    box(P.wood, W, 0.05, L, 0, y0, 0, WOOD_L)
    for sx in (-1, 1):
        box(P.wood, 0.04, 0.24, L, sx * (W / 2 - 0.02), y0 + 0.05, 0, TRED)
        box(P.wood, 0.06, 0.04, L + 0.04, sx * (W / 2 - 0.02), y0 + 0.29, 0, THATCH)
        sweep(P.wood, [(sx * 0.3, y0 - 0.02, -L / 2 + 0.2), (sx * 0.3, y0 - 0.02, L / 2), (sx * 0.24, y0 + 0.08, L / 2 + 0.75)], 0.03, 5, WOOD)   # the shafts
    for sz in (-1, 1):
        box(P.wood, W, 0.24, 0.04, 0, y0 + 0.05, sz * (L / 2 - 0.02), TRED)
    box(P.wood, W - 0.2, 0.05, 0.5, 0, y0 + 0.36, -0.3, WOOD_L)   # the upper tier at the back
    for sx in (-1, 1):
        for z in (-0.5, -0.1):
            box(P.wood, 0.04, 0.31, 0.04, sx * (W / 2 - 0.16), y0 + 0.05, z, WOOD_D)
    box(P.wood, 0.08, y0, 0.08, 0, 0, L / 2 + 0.1, WOOD_D)   # the prop leg under the front
    box(P.metal, 0.06, 0.06, W + 0.24, 0, y0 - 0.25 - 0.03, -0.1, IRONI, ry=PI / 2)   # the axle
    for (x, y, z, k) in ((-0.2, y0 + 0.05, 0.38, 0), (0.18, y0 + 0.05, 0.3, 1), (-0.04, y0 + 0.05, 0.05, 2),
                         (-0.18, y0 + 0.41, -0.32, 4), (0.17, y0 + 0.41, -0.3, 5)):
        lathe(P.stone, [(0.08, 0.0), (0.12, 0.16), (0.0, 0.16)], 6, '#b8683a', M=T(x, y, z), colfun=lambda j, kk: '#8a4a28' if j == 1 else '#b8683a')
        bunch(P.cloth, x, y + 0.1, z, rng, [FLOWERS[k], FLOWERS[(k + 2) % 6]], n=5, s=1.4)
    for sx in (-1, 1):
        P.spot('wheel' + ('L' if sx < 0 else 'R'), (sx * (W / 2 + 0.1), 0.42, -0.1), axis=[1, 0, 0], piece='flowerCartWheel')
    P.spot('push', (0, 0.0, L / 2 + 0.95), ry=PI)
    P.col(0, 0.3, -0.05, W + 0.3, 0.62, L + 0.1)
    return P


def k_hand_cart():
    """A hand cart: a shallow box bed on two small wheels (handCartWheel at wheelL and wheelR), two long handles, two
    legs at the handles' end so it rests level; a sack lying in it."""
    P = Piece('handCart')
    L, W, y0 = 1.0, 0.62, 0.42
    box(P.wood, W, 0.04, L, 0, y0, 0, WOOD_L, bev=0.006)
    for sx in (-1, 1):
        box(P.wood, 0.03, 0.16, L, sx * (W / 2 - 0.015), y0 + 0.04, 0, WOOD, bev=0.005)
        sweep(P.wood, [(sx * 0.26, y0 - 0.02, -L / 2 + 0.05), (sx * 0.26, y0 - 0.02, L / 2), (sx * 0.24, y0 + 0.24, L / 2 + 0.85)], 0.025, 5, WOOD_D)
        box(P.wood, 0.05, y0 + 0.05, 0.05, sx * 0.26, 0, L / 2 - 0.05, WOOD_D)
        sweep(P.wood, [(sx * 0.24, y0 + 0.24, L / 2 + 0.85), (sx * 0.235, y0 + 0.27, L / 2 + 0.98)], 0.03, 6, WOOD)   # the grips
    for sz in (-1, 1):
        box(P.wood, W, 0.16, 0.03, 0, y0 + 0.04, sz * (L / 2 - 0.015), WOOD, bev=0.005)
    box(P.metal, 0.05, 0.05, W + 0.16, 0, 0.28 - 0.025, -0.22, IRONI, ry=PI / 2)
    lathe(P.cloth, [(0.0, -0.3), (0.1, -0.27), (0.15, -0.12), (0.15, 0.12), (0.12, 0.25), (0.05, 0.32), (0.0, 0.33)], 6, SACK,
          M=T(-0.04, y0 + 0.16, 0.05, rx=PI / 2 - 0.15, s=(1, 1, 0.62)), colfun=lambda j, k: shade(SACK, 0.85) if j in (0, 5) else SACK)
    for sx in (-1, 1):
        P.spot('wheel' + ('L' if sx < 0 else 'R'), (sx * (W / 2 + 0.08), 0.28, -0.22), axis=[1, 0, 0], piece='handCartWheel')
    P.spot('push', (0, 0.0, L / 2 + 1.25), ry=PI)
    P.col(0, 0.2, 0, W + 0.2, 0.42, L)
    return P


def k_bench():
    """A bench with a back: two stone end blocks, a seat of three planks, a back of two rails on wooden uprights. Two seat
    spots facing +z."""
    P = Piece('benchBack')
    Lb = 1.7
    for sx in (-1, 1):
        block(P.stone, sx * 0.72 - 0.09, sx * 0.72 + 0.09, 0.0, 0.42, -0.24, 0.2, GREY, ch=0.02, top=GREY_L)
        box(P.wood, 0.07, 0.56, 0.06, sx * 0.72, 0.42, -0.2, WOOD, rx=-0.14, bev=0.008)
    for k in range(3):
        box(P.wood, Lb, 0.045, 0.12, 0, 0.42, -0.16 + k * 0.13, WOOD_L if k % 2 == 0 else shade(WOOD_L, 0.92), bev=0.01)
    for y in (0.62, 0.82):
        box(P.wood, Lb, 0.11, 0.035, 0, y, -0.225 - (y - 0.42) * 0.14, WOOD_L, rx=-0.14, bev=0.008)
    for sx in (-1, 1):
        P.spot('seat%d' % (0 if sx < 0 else 1), (sx * 0.4, 0.465, 0.02), ry=0.0)
    P.col(0, 0, -0.02, Lb, 0.47, 0.46)
    P.col(0, 0.47, -0.25, Lb, 0.5, 0.08)
    return P


def wall_run(P, x0, x1, rng, M, caps=True):
    """A low dry-stone wall along local x from x0 to x1, 0.45 thick: three courses of blocks of uneven length in a few
    greys, cap stones on top chamfered and a little proud. Its ends are cut square at x0 and x1 so runs join."""
    T_ = 0.45
    y = 0.0
    for c, h in enumerate((0.22, 0.2, 0.18)):
        x = x0
        for w in cuts(rng, x1 - x0, 0.32, 0.62):
            col = jitter(rng, (GREY, GREY_L, STONE, GREY, shade(GREY, 0.9))[rng.randrange(5)], 0.05)
            block(P.stone, x, x + w, y, y + h, -T_ / 2, T_ / 2, col, M=M)   # (the faces flush: a block proud of the one below darkens both in the baked AO)
            x += w
        y += h
    if caps:
        x = x0
        for w in cuts(rng, x1 - x0, 0.4, 0.7):
            block(P.stone, x, x + w, y, y + 0.12, -T_ / 2 - 0.03, T_ / 2 + 0.03, jitter(rng, STONE_L, 0.05), ch=0.03, top=jitter(rng, STONE, 0.04), M=M)
            x += w


def k_wall(v):
    rng = random.Random(1490 + v)
    P = Piece('wall%d' % v)
    wall_run(P, -1.0, 1.0, rng, I4)
    P.spot('endA', (-1.0, 0, 0), dir=[-1, 0, 0])
    P.spot('endB', (1.0, 0, 0), dir=[1, 0, 0])
    P.col(0, 0, 0, 2.0, 0.72, 0.5)
    return P


def k_wall_corner():
    """The wall's corner: a corner block 0.45 square at the origin, an arm to x 1.0 and one to z 1.0 (a straight wall's end
    meets each: a straight wall whose middle is at x 2.0, or at z 2.0 turned a quarter)."""
    rng = random.Random(1495)
    P = Piece('wallCorner')
    wall_run(P, -0.225, 1.0, rng, I4)
    wall_run(P, 0.225, 1.0, rng, T(ry=-PI / 2))
    P.spot('endA', (1.0, 0, 0), dir=[1, 0, 0])
    P.spot('endB', (0, 0, 1.0), dir=[0, 0, 1])
    P.col(0.3875, 0, 0, 1.225, 0.72, 0.5)
    P.col(0, 0, 0.6125, 0.5, 0.72, 0.775)
    return P


def k_gate_posts():
    """The garden gate's posts: two stone pillars with caps, 1.0 m apart inside (a wall's end meets each one's outer
    face), the hinge's spot on the left post and the latch's on the right (gardenGateLeaf hangs at hinge)."""
    P = Piece('gardenGatePosts')
    for sx in (-1, 1):
        x = sx * 0.7
        block(P.stone, x - 0.2, x + 0.2, 0.0, 0.95, -0.2, 0.2, GREY, sides=GREY)
        block(P.stone, x - 0.24, x + 0.24, 0.95, 1.07, -0.24, 0.24, STONE_L, ch=0.04, top=STONE)
        lathe(P.stone, [(0.0, 1.07), (0.12, 1.07), (0.12, 1.12), (0.08, 1.2), (0.0, 1.24)], 6, STONE, M=T(x, 0, 0))
        for y in (0.3, 0.62):
            block(P.stone, x - 0.205, x + 0.205, y - 0.01, y + 0.01, -0.205, 0.205, GREY_D)   # the courses' joints
    for y in (0.18, 0.72):
        box(P.metal, 0.06, 0.05, 0.05, -0.48, y, 0.0, IRONI)   # the hinge pins
    box(P.metal, 0.06, 0.06, 0.04, 0.48, 0.55, 0.0, IRONI)     # the latch's catch
    P.spot('hinge', (-0.5, 0.06, 0.0), piece='gardenGateLeaf')
    P.spot('latch', (0.5, 0.58, 0.0))
    P.spot('wallL', (-0.9, 0, 0), dir=[-1, 0, 0])
    P.spot('wallR', (0.9, 0, 0), dir=[1, 0, 0])
    for sx in (-1, 1):
        P.col(sx * 0.7, 0, 0, 0.44, 1.2, 0.44)
    return P


def k_gate_leaf():
    """The garden gate's leaf: a wooden picket gate 0.98 m wide, its origin at the hinge (its foot), the leaf along +x;
    two rails, a brace, pointed pickets, an iron ring for a latch."""
    P = Piece('gardenGateLeaf')
    Wl = 0.98
    for y in (0.14, 0.64):
        box(P.wood, Wl, 0.08, 0.035, Wl / 2, y, 0.0, WOOD_L, bev=0.006)
    sweep(P.wood, [(0.06, 0.2, 0.0), (Wl - 0.06, 0.66, 0.0)], 0.028, 4, WOOD_L, rot=PI / 4)
    n = 7
    for k in range(n):
        x = 0.07 + (Wl - 0.14) * k / (n - 1)
        h = 0.86 + 0.06 * math.sin(PI * k / (n - 1))
        pts = [(x - 0.04, 0.0), (x + 0.04, 0.0), (x + 0.04, h - 0.05), (x, h), (x - 0.04, h - 0.05)]
        for dz, s in ((0.03, 1), (0.005, -1)):
            poly(P.wood, [(px, py, dz) for px, py in pts], PLASTER if k % 2 == 0 else shade(PLASTER, 0.94), (x, h / 2, dz - s))
        for i in range(5):
            a, b = pts[i], pts[(i + 1) % 5]
            poly(P.wood, [(a[0], a[1], 0.03), (b[0], b[1], 0.03), (b[0], b[1], 0.005), (a[0], a[1], 0.005)], shade(PLASTER, 0.82), (x, h / 2, 0.0175))
    torus(P.metal, 0.035, 0.007, 8, 3, IRONI, M=T(Wl - 0.05, 0.55, 0.05))
    P.spot('hinge', (0.0, 0.0, 0.0))
    P.col(Wl / 2, 0, 0.01, Wl, 0.92, 0.06)
    return P


# ================================================================ the paving
TILE = 2.0
GAP = 0.024     # the joint between two stones; half of it at a tile's border, so the joint is the same across tiles


def flag(slot, x0, x1, z0, z1, y1, col, ch=0.012):
    """A flagstone: its top inset by ch with a sloped band down to the mortar; no sides below (it lies in the bed)."""
    block(slot, x0, x1, 0.008, y1, z0, z1, col, ch=ch)


def k_flag_tile(v):
    """A 2 x 2 m tile of flagstones in running rows (row depths and stone lengths seeded per variant), on a mortar bed;
    the origin at its middle, the stones' tops at 0.03. Tiles side by side in any of the three variants meet with the same
    joint as within a tile."""
    rng = random.Random(1500 + v)
    P = Piece('flagTile%d' % v)
    h = TILE / 2
    block(P.stone, -h, h, 0.0, 0.008, -h, h, MORTAR)
    z = -h
    for d in cuts(rng, TILE, 0.42, 0.6):
        x = -h
        for w in cuts(rng, TILE, 0.4, 0.78):
            col = jitter(rng, (GREY, GREY_L, STONE, GREY)[rng.randrange(4)], 0.06)
            flag(P.stone, x + GAP / 2, x + w - GAP / 2, z + GAP / 2, z + d - GAP / 2, 0.03 + rng.uniform(-0.003, 0.003), col)
            x += w
        z += d
    return P


def k_flag_edge(v):
    """The flagstone path's edge: a 2 m run of kerb stones along x, from the path's edge (z 0, the path at -z) out to z
    0.3, a little higher than the flags (0.07); its ends square so runs join, and they join the flag tiles' edges."""
    rng = random.Random(1510 + v)
    P = Piece('flagEdge%d' % v)
    h = TILE / 2
    block(P.stone, -h, h, 0.0, 0.008, 0.0, 0.3, MORTAR)
    x = -h
    for w in cuts(rng, TILE, 0.55, 0.9):
        col = jitter(rng, (GREY_D, GREY, STONE_D)[rng.randrange(3)], 0.05)
        block(P.stone, x + GAP / 2, x + w - GAP / 2, 0.0, 0.07, GAP / 2, 0.28, col, ch=0.018, top=shade(col, 1.08))
        x += w
    P.spot('pathSide', (0, 0, 0), dir=[0, 0, -1])
    P.col(0, 0, 0.15, TILE, 0.07, 0.3)
    return P


def k_cobble_tile(v):
    """A 2 x 2 m tile of cobbles (setts) in rows, each row a half stone along from the last; each cobble a low dome (four
    triangles to a raised middle), its edges down in the joint, so the rows and the tiles meet without a step; the origin
    at its middle, the cobbles' tops at about 0.034."""
    rng = random.Random(1520 + v)
    P = Piece('cobbleTile%d' % v)
    h = TILE / 2
    rows, per = 8, 8
    dz = TILE / rows
    for r in range(rows):
        z0, z1 = -h + r * dz, -h + (r + 1) * dz
        off = (0.5 if (r + v) % 2 else 0.0) * TILE / per
        xs = [-h] + [(-h + off + k * TILE / per) for k in range(1 if off else 1, per + (1 if off else 0)) if -h < -h + off + k * TILE / per < h] + [h]
        xs = sorted(set(round(x, 6) for x in xs))
        for a, b in zip(xs, xs[1:]):
            c = jitter(rng, (GREY, GREY_L, GREY_D, STONE)[rng.randrange(4)], 0.07)
            top = 0.034 + rng.uniform(-0.004, 0.004)
            cx, cz = (a + b) / 2 + rng.uniform(-0.01, 0.01), (z0 + z1) / 2 + rng.uniform(-0.01, 0.01)
            # one cobble: its four triangles share the raised middle, so the shading rounds it (kit122's smoothing under
            # 35 degrees); its edges are its own, so the joints stay crisp
            P.stone.add([(a, 0.01, z0), (b, 0.01, z0), (b, 0.01, z1), (a, 0.01, z1), (cx, top, cz)],
                        [[1, 0, 4], [2, 1, 4], [3, 2, 4], [0, 3, 4]], c)
    return P


PIECES = [
    ('market', [lambda: k_stall(2.0, 'stallSmall'), lambda: k_stall(3.0, 'stallLarge')]
     + [lambda v=v: k_fish_crate(v) for v in range(3)] + [lambda v=v: k_bread_basket(v) for v in range(3)]
     + [lambda v=v: k_flower_basket(v) for v in range(3)]),
    ('water', [k_fountain, k_well]),
    ('street', [k_signpost, k_notice_board, k_lamp_post]),
    ('carts', [k_flower_cart, lambda: k_cart_wheel(True), k_hand_cart, lambda: k_cart_wheel(False), k_bench]),
    ('walls', [lambda v=v: k_wall(v) for v in range(3)] + [k_wall_corner, k_gate_posts, k_gate_leaf]),
    ('paving', [lambda v=v: k_flag_tile(v) for v in range(3)] + [lambda v=v: k_flag_edge(v) for v in range(3)]
     + [lambda v=v: k_cobble_tile(v) for v in range(3)]),
]
LIMIT = {}

if __name__ == '__main__':
    run(PIECES, LIMIT, OUT, BLEND, order='ORDER-146', tag='kit146')
