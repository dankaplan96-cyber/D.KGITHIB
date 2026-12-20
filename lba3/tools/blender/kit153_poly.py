# ORDER-153 (14.12; docs/lba-maturity/KIT-153.md): STONEKIT-153, Citadel's one stone family, after STONES-152's table (three
# tones: A light, dressed stone; B mid, the body; C dark, faces and risers; joints and crevices darker still). ORDER-122's
# kit rules (the four shared materials, vertex colours with the AO multiplied in, box colliders and named spots, under 600
# triangles a piece). Nothing is placed here.
#   paving    pavingSlabS / M / L (0.5 x 0.5, 1.0 x 0.5, 1.0 x 1.0: they tile on a 0.5 m grid), kerb, drainCover
#   walls     wallCourse (2 m straight), wallCorner, capStone, buttress
#   quay      quayEdge (the rounded lip), mooringStep (two steps down the quay's face, an iron ring), bollardBase
#   steps     stepsFlight3, landingBlock
#   boulders  boulderS / M / L (L with moss on its top)
# Every masonry piece is stones on a dark bed: the joints are modelled gaps over the bed (a half joint at each end that
# tiles), not painted lines.
# The AO is NOT kit122's ray casts: it is baked by Cycles on the GPU (OptiX, else CUDA) into a corner colour attribute of one
# mesh that holds every piece (each with its neighbours and its ground as occluders, so a tiled piece's ends are baked as
# they will stand), read back and multiplied into the vertex colours. The log names the device.
#   blender -b --factory-startup -P tools/blender/kit153_poly.py -- assets/poly/kit153.json [<work .blend, outside the repo>]
import json
import math
import os
import random
import subprocess
import sys
import time

import bmesh
import bpy
from mathutils import Vector, noise
from mathutils.geometry import tessellate_polygon

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit122_poly import (ANGLE, BLEND, I4, IRON, IRON_D, KINDS, OUT, PI, Piece, T, b64, blend_piece, bm_box, bounds, lathe, shade, torus)  # noqa: E402
from lbapoly import corner_normals, gb, hexrgb  # noqa: E402

# ---------------------------------------------------------------- the family's tones
# STONES-152's three tones are colours as seen on screen (lit, tone-mapped), not base colours. They were turned into vertex
# colours by measuring the game itself (KIT-153.md, "From screen tones to vertex colours"): a grey ramp of test tiles on
# kitpack.js's own stone material, in a new game at noon, High, on the RTX 4060, read back from the screen as a sunlit top,
# a sunlit upright face and a shaded upright face, and inverted per channel.
#   A and B are roles seen from above (kerbs, caps, lips, nosings; paving, treads): their vertex colour reads as the tone on
#   a sunlit top.  C is the role of upright faces (walls, the quay's face, risers): its vertex colour reads as the tone on a
#   sunlit face and, in shade, about as dark as the town's other shaded walls (#383e37 beside it): so C's vertex colour is
#   a little LIGHTER than A's. The darkness of tone C on screen comes from the game's light on an upright face, not from
#   the vertex colour (a darker base made shaded faces and risers near black in the game: measured, KIT-153.md).
TONE_A = '#928d84'   # light: dressed stone (kerbs, caps, the quay's lip, nosings)      a sunlit top reads #8A8376
TONE_B = '#7f7e79'   # mid: the body (paving, treads, boulders)                          a sunlit top reads #77736B
TONE_C = '#99948b'   # faces (walls, the quay's face, risers)        a sunlit face reads about #5b564b, a shaded one about #393733
RISER = '#99948a'    # a step's body and riser (tone C; its own name so the AO floor knows it)
UNDER = '#67645f'    # a boulder's underside and crevice (B, darker)
BED = '#57534d'      # the bed the stones lie on, seen in the joints (the AO darkens it further there; never black)
PIT = '#2e2b28'      # a drain's inside
MOSS, MOSS_L = '#66793f', '#7d8f4c'   # the only colour accent
JOINT = 0.02         # a joint's width (each stone stands JOINT / 2 inside its footprint)


def mix(a, b, t):
    ra, rb = hexrgb(a), hexrgb(b)
    return '#%02x%02x%02x' % tuple(max(0, min(255, round(x + (y - x) * t))) for x, y in zip(ra, rb))


def vary(rng, c, k=0.045):
    return shade(c, 1 + rng.uniform(-k, k))


class Stone(Piece):
    """A kit piece with what the AO bake needs round it: floor (a ground plane at y 0), neighbours (offsets where copies
    of the piece stand when it is tiled), occ (boxes x0, x1, y0, y1, z0, z1 of whatever else it stands against)."""

    def __init__(self, name, floor=True):
        super().__init__(name)
        self.floor, self.neighbours, self.occ = floor, [], []


# ---------------------------------------------------------------- shapes
AX = {'x': 0, 'y': 1, 'z': 2}


def stone(slot, x0, x1, y0, y1, z0, z1, col, bev=0.02, flush='', drop='', M=I4, seg=1, tilt=None, face=None):
    """A dressed block from (x0, y0, z0) to (x1, y1, z1), every edge bevelled (seg segments). flush: sides ('-y', '+z' ...)
    that stand against something: the bevel and the face on that side are left out and the block runs square into it.
    drop: sides whose flat face only is left out (hidden). tilt (a, b): the top lifted a metres at +x and b at +z (and as
    much lowered at -x, -z), a plane, so a worn slab is not dead flat. face (side, d): that face pushed out d metres (a
    block set a little proud of, or back from, its neighbours)."""
    lo, hi = (x0, y0, z0), (x1, y1, z1)
    bm = bm_box(x1 - x0, y1 - y0, z1 - z0, bev, seg)
    cx, cy, cz = (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2
    if tilt:
        for v in bm.verts:
            if v.co.y > 0:
                v.co.y += tilt[0] * v.co.x / ((x1 - x0) / 2) + tilt[1] * v.co.z / ((z1 - z0) / 2)
    if face:
        a, sgn = AX[face[0][1]], (1 if face[0][0] == '+' else -1)
        half = (hi[a] - lo[a]) / 2
        for v in bm.verts:
            if v.co[a] * sgn > 0:
                v.co[a] += sgn * face[1] * abs(v.co[a]) / half
    bmesh.ops.translate(bm, verts=bm.verts, vec=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    b = min(bev, (x1 - x0) / 2.2, (y1 - y0) / 2.2, (z1 - z0) / 2.2)
    for s in flush.split():
        a, plane = AX[s[1]], (lo if s[0] == '-' else hi)[AX[s[1]]]
        dead = [f for f in bm.faces if abs(f.calc_center_median()[a] - plane) < 0.75 * b + 1e-6]
        bmesh.ops.delete(bm, geom=dead, context='FACES')
        for v in bm.verts:
            if abs(v.co[a] - plane) < b * 1.01 + 1e-6:
                v.co[a] = plane
    for s in drop.split():
        a, plane = AX[s[1]], (lo if s[0] == '-' else hi)[AX[s[1]]]
        dead = [f for f in bm.faces if abs(f.calc_center_median()[a] - plane) < 1e-5 and abs(f.normal[a]) > 0.99]
        bmesh.ops.delete(bm, geom=dead, context='FACES')
    slot.add_bm(bm, col, M)


def oriented(verts, faces, inside):
    """Faces turned so each normal points away from `inside`."""
    ins, out = Vector(inside), []
    for f in faces:
        P = [Vector(verts[i]) for i in f]
        n = Vector((0, 0, 0))
        for i in range(len(P)):
            a, b = P[i], P[(i + 1) % len(P)]
            n += Vector(((a.y - b.y) * (a.z + b.z), (a.z - b.z) * (a.x + b.x), (a.x - b.x) * (a.y + b.y)))
        c = sum(P, Vector((0, 0, 0))) / len(P)
        out.append(list(f) if n.dot(c - ins) >= 0 else list(f)[::-1])
    return out


def pillow(slot, prof, x0, x1, col, ch=0.012, closed=True, M=I4, colfun=None):
    """A stone of one profile [(z, y)] along x from x0 to x1, its two ends cushioned (the end rings drawn in by ch) and
    capped. closed=False: the profile's last-to-first edge (its bed) is left out. Shared vertices, so a round nose shades
    round. colfun(k): the colour of the profile's edge k."""
    n = len(prof)
    cz, cy = sum(p[0] for p in prof) / n, sum(p[1] for p in prof) / n
    ymin = min(p[1] for p in prof)

    def ring(x, k):
        out = []
        for (z, y) in prof:
            d = Vector((cz - z, cy - y))
            d = d.normalized() * k if d.length > 1e-9 else d
            out.append((x, y + (d.y if y > ymin + 1e-6 else 0.0), z + d.x))
        return out
    verts = ring(x0, ch) + ring(x0 + ch, 0) + ring(x1 - ch, 0) + ring(x1, ch)
    faces, cols = [], []
    for j in range(3):
        for k in range(n if closed else n - 1):
            a, b = j * n + k, j * n + (k + 1) % n
            faces.append([a, b, b + n, a + n])
            cols.append(colfun(k) if colfun else col)
    for j in (0, 3):
        for t in tessellate_polygon([[Vector(verts[j * n + k]) for k in range(n)]]):
            faces.append([j * n + i for i in t])
            cols.append(col)
    faces = oriented(verts, faces, ((x0 + x1) / 2, cy, cz))
    slot.add(verts, faces, col, M, cols)


def bed(slot, x0, x1, y0, y1, z0, z1, drop='-y', col=BED, M=I4):
    """The dark bed under and behind the stones: a plain box (its hidden sides dropped)."""
    stone(slot, x0, x1, y0, y1, z0, z1, col, bev=0.0, drop=drop, M=M)


def arc(cz, cy, r, a0, a1, n):
    """Points (z, y) round (cz, cy) from angle a0 to a1 (degrees, 0 = +z, 90 = up), n steps."""
    return [(cz + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


# ---------------------------------------------------------------- paving
SLAB_H, GROOVE = 0.1, 0.035


def k_slab(name, W, D, seed):
    """A paving slab W x D (its footprint; the stone stands half a joint inside it), 0.1 thick, tone B, its top worn a few
    millimetres out of level; round its foot the mortar bed, half a joint wide, filling the joint to GROOVE below the top.
    Tiles with the other two on a 0.5 m grid."""
    P = Stone(name)
    rng = random.Random(seed)
    g = JOINT / 2
    bed(P.stone, -W / 2, W / 2, 0, SLAB_H - GROOVE, -D / 2, D / 2)
    stone(P.stone, -W / 2 + g, W / 2 - g, 0, SLAB_H, -D / 2 + g, D / 2 - g, vary(rng, TONE_B, 0.03), bev=0.012, flush='-y',
          tilt=(rng.uniform(-0.003, 0.003), rng.uniform(-0.003, 0.003)))
    P.neighbours = [(i * W, 0, j * D) for i in (-1, 0, 1) for j in (-1, 0, 1) if i or j]
    P.col(0, 0, 0, W, SLAB_H, D)
    return P


def k_kerb():
    """A kerb stone, 1 m along x, tone A: 0.24 high, 0.2 wide, its road edge (+z) rounded; half a joint at each end."""
    P = Stone('kerb')
    L, g = 1.0, JOINT / 2
    prof = [(-0.1, 0.0), (-0.1, 0.222), (-0.082, 0.24)] + arc(0.05, 0.19, 0.05, 90, 0, 3) + [(0.1, 0.0)]
    bed(P.stone, -L / 2, L / 2, 0, 0.19, -0.085, 0.085)
    pillow(P.stone, prof, -L / 2 + g, L / 2 - g, TONE_A, ch=0.014, closed=False)
    P.neighbours = [(-L, 0, 0), (L, 0, 0)]
    P.occ = [(-1.5, 1.5, -0.5, SLAB_H, -1.5, -0.1)]   # (the paving behind it, at a slab's height)
    P.col(0, 0, 0, L, 0.24, 0.2)
    return P


def k_drain():
    """A stone drain cover on a small slab's footprint: a frame in tone A round a dark pit, three stone ribs across it."""
    P = Stone('drainCover')
    W, g, fw, H = 0.5, JOINT / 2, 0.075, SLAB_H
    o, i_, c = W / 2 - g, W / 2 - g - fw, 0.012
    # (the first two rings: the bed's skirt and its ledge in the joint, as a slab's; then the frame)
    rings = [(W / 2, 0.0), (W / 2, H - GROOVE), (o, H - GROOVE), (o, H - c), (o - c, H), (i_ + 0.006, H), (i_, H - 0.006), (i_, 0.03)]
    verts, faces, cols = [], [], []
    for (r, y) in rings:
        verts += [(-r, y, -r), (r, y, -r), (r, y, r), (-r, y, r)]
    for j in range(len(rings) - 1):
        for k in range(4):
            a, b = j * 4 + k, j * 4 + (k + 1) % 4
            faces.append([a, a + 4, b + 4, b])
            cols.append(BED if j < 2 else TONE_A if j < 6 else mix(UNDER, PIT, 0.5))
    o4 = (len(rings) - 1) * 4
    faces.append([o4 + 3, o4 + 2, o4 + 1, o4])
    cols.append(PIT)
    P.stone.add(verts, faces, TONE_A, None, cols)
    n, rw = 3, 0.05
    sw = (2 * i_ - n * rw) / (n + 1)
    for k in range(n):   # the ribs, along z
        x0 = -i_ + sw + k * (rw + sw)
        stone(P.stone, x0, x0 + rw, 0.03, H - 0.004, -i_, i_, shade(TONE_A, 0.97), bev=0.0, drop='-y -z +z')
    P.neighbours = [(i * W, 0, j * W) for i in (-1, 0, 1) for j in (-1, 0, 1) if i or j]
    P.spot('drain', (0, H, 0))
    P.col(0, 0, 0, W, H, W)
    return P


# ---------------------------------------------------------------- walls
COURSE_H, WALL_D = 0.4, 0.5


def k_wall_course():
    """A block course, 2 m along x, 0.4 high, 0.5 thick (the wall's middle on z 0): three through stones of three lengths
    in tone C on the mortar bed, their edges rounded (two bevel segments, so the light rolls off them), each face set a few
    millimetres proud of or back from its neighbours; half a joint at each end and under it. Turned half round on the
    course below, its joints move (0.15 and 0.2 m), so the courses break joint."""
    P = Stone('wallCourse', floor=False)
    rng = random.Random(1531)
    L, g, h = 2.0, JOINT / 2, COURSE_H
    bed(P.stone, -L / 2, L / 2, 0, h, -WALL_D / 2 + 0.035, WALL_D / 2 - 0.035, drop='-y +y')
    cuts = [-L / 2, -0.35, 0.45, L / 2]
    for k in range(len(cuts) - 1):
        stone(P.stone, cuts[k] + g, cuts[k + 1] - g, JOINT, h, -WALL_D / 2, WALL_D / 2, vary(rng, TONE_C, 0.04), bev=0.028, seg=2, drop='-y',
              face=('+z', rng.uniform(-0.008, 0.008)))
    P.neighbours = [(-L, 0, 0), (L, 0, 0), (0, -h, 0), (-L, -h, 0), (L, -h, 0)]
    P.spot('endA', (-L / 2, 0, 0), dir=[-1, 0, 0])
    P.spot('endB', (L / 2, 0, 0), dir=[1, 0, 0])
    P.spot('top', (0, h, 0))
    P.col(0, 0, 0, L, h, WALL_D)
    return P


def k_wall_corner():
    """A corner of the same course: one leg to +x, one to +z (each ends 1 m from the corner's middle, the origin), the
    quoin in tone A at the outer corner. Mirrored on the course above, the quoins alternate."""
    P = Stone('wallCorner', floor=False)
    rng = random.Random(1532)
    g, h, d = JOINT / 2, COURSE_H, WALL_D / 2
    bed(P.stone, -d + 0.03, 1.0, 0, h, -d + 0.03, d - 0.03, drop='-y +y')
    bed(P.stone, -d + 0.03, d - 0.03, 0, h, d - 0.03, 1.0, drop='-y +y -z')
    stone(P.stone, -d, 0.5 - g, JOINT, h, -d, d, vary(rng, TONE_A, 0.02), bev=0.03, seg=2, drop='-y')        # the quoin
    stone(P.stone, 0.5 + g, 1.0 - g, JOINT, h, -d, d, vary(rng, TONE_C), bev=0.028, seg=2, drop='-y')
    stone(P.stone, -d, d, JOINT, h, d + JOINT, 1.0 - g, vary(rng, TONE_C), bev=0.028, seg=2, drop='-y')
    P.neighbours = [(0, -h, 0)]
    P.occ = [(1.0 + g, 2.0, JOINT, h, -d, d), (-d, d, JOINT, h, 1.0 + g, 2.0)]   # (the courses that go on from its two ends)
    P.spot('endA', (1.0, 0, 0), dir=[1, 0, 0])
    P.spot('endB', (0, 0, 1.0), dir=[0, 0, 1])
    P.col(0.375, 0, 0, 1.25, h, WALL_D)
    P.col(0, 0, 0.625, WALL_D, h, 0.75)
    return P


def k_cap_stone():
    """A wall's cap, 1 m along x, tone A: two wide stones laid across the wall (0.62 over the 0.5 wall), their tops
    weathered to a low crown; half a joint at each end."""
    P = Stone('capStone', floor=False)
    rng = random.Random(1533)
    L, g = 1.0, JOINT / 2
    prof = [(-0.31, 0.0), (-0.31, 0.095), (-0.275, 0.135), (-0.12, 0.152), (0.12, 0.152), (0.275, 0.135), (0.31, 0.095), (0.31, 0.0)]
    bed(P.stone, -L / 2, L / 2, 0, 0.1, -0.27, 0.27, drop='-y +y')
    for (a, b) in ((-L / 2, 0.0), (0.0, L / 2)):
        pillow(P.stone, prof, a + g, b - g, vary(rng, TONE_A, 0.025), ch=0.016)
    P.neighbours = [(-L, 0, 0), (L, 0, 0)]
    P.occ = [(-1.5, 1.5, -1.0, -0.001, -WALL_D / 2, WALL_D / 2)]   # (the wall under it)
    P.spot('endA', (-L / 2, 0, 0), dir=[-1, 0, 0])
    P.spot('endB', (L / 2, 0, 0), dir=[1, 0, 0])
    P.col(0, 0, 0, L, 0.15, 0.62)
    return P


def k_buttress():
    """A buttress against a wall's face (the face on z 0, the buttress out to +z): four courses of the wall's height in
    tone C, each set back from the one below, under a sloped weathering stone in tone A. 0.8 wide, 1.94 high."""
    P = Stone('buttress')
    rng = random.Random(1534)
    w, h = 0.4, COURSE_H
    depths = [0.84, 0.72, 0.6, 0.48]
    for k, dp in enumerate(depths):
        bed(P.stone, -w + 0.03, w - 0.03, k * h, (k + 1) * h, 0, dp - 0.03, drop='-y +y -z')
        stone(P.stone, -w, w, k * h + (JOINT if k else 0), (k + 1) * h, 0, dp, vary(rng, TONE_C), bev=0.024, flush='-z' + ('' if k else ' -y'), drop='' if k else '')
        P.col(0, k * h, dp / 2, 2 * w, h, dp)
    y = len(depths) * h
    prof = [(0.0, y + JOINT), (0.0, y + 0.34), (0.07, y + 0.34), (0.5, y + 0.1), (0.5, y + JOINT)]
    bed(P.stone, -w + 0.03, w - 0.03, y, y + JOINT + 0.01, 0, 0.45, drop='-y +y -z')
    pillow(P.stone, prof, -w - 0.02, w + 0.02, TONE_A, ch=0.016)
    P.col(0, y, 0.25, 2 * w, 0.34, 0.5)
    P.occ = [(-2.0, 2.0, 0.0, 3.0, -0.5, 0.0)]   # (the wall behind it)
    P.spot('wall', (0, 0, 0), dir=[0, 0, -1])
    return P


# ---------------------------------------------------------------- the quay
def k_quay_edge():
    """The quay's edge block, 1 m along x, tone A: the face of the quay on z 0 (the water to +z, the deck to -z), 0.6 deep
    and 0.3 high, its water edge a rounded lip that overhangs the face by 0.08 with a drip under it. It lies on the top of
    the face wall (y 0 is its bed); half a joint at each end."""
    P = Stone('quayEdge', floor=False)
    L, g, H = 1.0, JOINT / 2, 0.3
    prof = [(-0.6, 0.0), (-0.6, H - 0.03), (-0.572, H)] + arc(-0.04, H - 0.12, 0.12, 90, -50, 5) + [(0.0, 0.035), (0.0, 0.0)]
    bed(P.stone, -L / 2, L / 2, 0, H - 0.05, -0.57, -0.03, drop='-y')
    pillow(P.stone, prof, -L / 2 + g, L / 2 - g, TONE_A, ch=0.016)
    P.neighbours = [(-L, 0, 0), (L, 0, 0)]
    P.occ = [(-1.5, 1.5, -1.5, -0.001, -1.5, 0.0), (-1.5, 1.5, -1.5, H, -1.6, -0.6 - JOINT)]   # (the face wall under it; the deck behind)
    P.spot('lip', (0, H, 0.0), dir=[0, 0, 1])
    P.spot('endA', (-L / 2, 0, 0), dir=[-1, 0, 0])
    P.spot('endB', (L / 2, 0, 0), dir=[1, 0, 0])
    P.col(0, 0, -0.26, L, H, 0.68)
    return P


def step(P, rng, W, y0, y1, zb, zf, body_y0=None, body_zb=None, nose=0.12, slabs=1):
    """One step of the family (STONES-152's steps row): a body in tone C from the ground up, on it one long tread stone
    in tone B and at its front edge a rounded nosing in tone A. The tread's top at y1, its front at zf (+z), its back zb."""
    th, g = 0.075, JOINT / 2
    stone(P.stone, -W / 2, W / 2, y0 if body_y0 is None else body_y0, y1 - th, zb if body_zb is None else body_zb, zf - 0.035, RISER, bev=0.0, drop='-y +y')
    zs = zf - nose
    for k in range(slabs):
        a, b = -W / 2 + W * k / slabs, -W / 2 + W * (k + 1) / slabs
        stone(P.stone, a + g, b - g, y1 - th, y1, zb + (g if body_zb is None else 0), zs - 0.004, vary(rng, TONE_B, 0.03), bev=0.012, drop='-y')
    prof = [(zs + 0.004, y1 - th), (zs + 0.004, y1 - 0.01), (zs + 0.014, y1)] + arc(zf - 0.02, y1 - 0.035, 0.035, 90, -20, 3) + [(zf, y1 - th)]
    pillow(P.stone, prof, -W / 2 + g, W / 2 - g, vary(rng, TONE_A, 0.02), ch=0.01)


def k_mooring_step():
    """Mooring steps on the quay's face (the face on z 0, out to +z, the foot at the water line y 0): two steps 1.2 wide,
    0.25 high and 0.35 deep (the upper tread at 0.5), and an iron mooring ring on the upper riser."""
    P = Stone('mooringStep')
    rng = random.Random(1536)
    W = 1.2
    step(P, rng, W, 0.0, 0.5, 0.0, 0.37, body_zb=0.0)
    step(P, rng, W, 0.0, 0.25, 0.37 - 0.035, 0.72, body_zb=0.0)
    lathe(P.metal, [(0.0, 0.0), (0.035, 0.0), (0.03, 0.02), (0.0, 0.024)], 6, IRON_D, M=T(0.0, 0.4, 0.335, rx=PI / 2))   # the eye's plate
    torus(P.metal, 0.065, 0.011, 10, 4, IRON, M=T(0.0, 0.345, 0.358, rx=0.18))
    P.occ = [(-2.0, 2.0, -1.0, 3.0, -0.5, 0.0)]   # (the quay's face behind them)
    P.spot('ring', (0.0, 0.345, 0.36))
    P.spot('top', (0.0, 0.5, 0.18))
    P.spot('quay', (0, 0, 0), dir=[0, 0, -1])
    P.col(0, 0, 0.185, W, 0.5, 0.37)
    P.col(0, 0, 0.545, W, 0.25, 0.35)
    return P


def k_bollard_base():
    """A bollard's base on the quay, tone A: a square plinth 0.6 across and an eight-sided drum on it, its top flat for the
    bollard (the `bollard` spot, y 0.36)."""
    P = Stone('bollardBase')
    stone(P.stone, -0.3, 0.3, 0, 0.14, -0.3, 0.3, TONE_A, bev=0.028, flush='-y')
    lathe(P.stone, [(0.235, 0.135), (0.235, 0.15), (0.21, 0.175), (0.2, 0.33), (0.18, 0.36)], 8, TONE_A, cap_top=True,
          colfun=lambda j, k: mix(TONE_A, UNDER, 0.35) if j == 0 else shade(TONE_A, 0.98 if k % 2 else 1.02), M=T(ry=PI / 8))
    P.spot('bollard', (0, 0.36, 0))
    P.col(0, 0, 0, 0.6, 0.14, 0.6)
    P.col(0, 0.14, 0, 0.42, 0.22, 0.42)
    return P


# ---------------------------------------------------------------- steps
RISE, GOING = 0.2, 0.4


def k_steps3():
    """A straight flight of three steps, 2 m wide, climbing to -z (its foot and front at +z): each rise 0.2, each going
    0.4; one long tread stone per step. The flight is 1.2 deep and 0.6 high; a box collider per step."""
    P = Stone('stepsFlight3')
    rng = random.Random(1537)
    W, zb = 2.0, -1.5 * GOING
    for i in range(3):
        zf = 1.5 * GOING - i * GOING
        step(P, rng, W, 0.0, (i + 1) * RISE, zf - GOING - 0.035 if i < 2 else zb, zf, body_y0=max(0.0, i * RISE - 0.075), body_zb=zb)
        P.col(0, 0, (zb + zf) / 2, W, (i + 1) * RISE, zf - zb)
    P.spot('foot', (0, 0, 1.5 * GOING), dir=[0, 0, 1])
    P.spot('top', (0, 3 * RISE, zb), dir=[0, 0, -1])
    return P


def k_landing():
    """A landing block, 2 m wide and 1.2 deep, one rise (0.2) high: two tread slabs in tone B and the nosing in tone A
    along its front (+z), on a body in tone C. It stands at a flight's head or between two flights."""
    P = Stone('landingBlock')
    rng = random.Random(1538)
    W, D = 2.0, 1.2
    step(P, rng, W, 0.0, RISE, -D / 2, D / 2, slabs=2)
    P.spot('front', (0, RISE, D / 2), dir=[0, 0, 1])
    P.col(0, 0, 0, W, RISE, D)
    return P


# ---------------------------------------------------------------- boulders
def k_boulder(name, size, seed, sub, moss=False, sink=0.16):
    """A boulder of the same stone: tone B, its undersides and crevices toward C, its tops toward A; chiselled flats and
    one crevice, coarser than the masonry. size: (x, y, z) across before it is sunk `sink` of its height in the ground."""
    P = Stone(name)
    rng = random.Random(seed)
    off = Vector((rng.uniform(-50, 50), rng.uniform(-50, 50), rng.uniform(-50, 50)))
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0)
    planes = []
    for _ in range(9):
        n = Vector((rng.uniform(-1, 1), rng.uniform(-0.35, 1), rng.uniform(-1, 1))).normalized()
        planes.append((n, rng.uniform(0.66, 0.9)))
    cn = Vector((rng.uniform(-1, 1), rng.uniform(-0.2, 0.3), rng.uniform(-1, 1))).normalized()   # the crevice: a band round the stone
    cw = 0.16 if sub >= 3 else 0.0
    deep = {}
    for v in bm.verts:
        d = v.co.normalized()
        r = 1 + 0.2 * noise.noise(d * 1.2 + off) + 0.07 * noise.noise(d * 3.3 - off)
        p = d * r
        for (n, h) in planes:
            t = p.dot(n) - h
            if t > 0:
                p -= n * t
        c = abs(d.dot(cn) - 0.18)
        k = max(0.0, 1 - c / cw) if cw else 0.0
        deep[v.index] = k
        p *= 1 - 0.13 * k
        v.co = Vector((p.x * size[0] / 2, p.y * size[1] / 2, p.z * size[2] / 2))
    lo = min(v.co.y for v in bm.verts)
    hi = max(v.co.y for v in bm.verts)
    H = (hi - lo) * (1 - sink)
    for v in bm.verts:
        v.co.y = max(0.0, v.co.y - lo - (hi - lo) * sink)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if all(v.co.y < 1e-6 for v in f.verts)], context='FACES')
    bm.normal_update()
    bm.verts.ensure_lookup_table()
    idx = {v: i for i, v in enumerate(bm.verts)}
    verts, faces, cols = [tuple(v.co) for v in bm.verts], [], []
    for f in bm.faces:
        up, c = f.normal.y, f.calc_center_median()
        crev = sum(deep[v.index] for v in f.verts) / len(f.verts)
        # (the undersides only a little darker: the game's light and the baked AO darken them already)
        col = mix(TONE_B, TONE_A, min(1.0, max(0.0, (up - 0.45) / 0.5)) * 0.75) if up > 0.45 else mix(TONE_B, UNDER, 0.6 * min(1.0, max(0.0, (0.1 - up) / 0.8)))
        col = mix(col, shade(UNDER, 0.85), min(1.0, crev * 1.2))
        col = vary(rng, col, 0.035)
        if moss:
            # moss in patches where water and shade sit: on the upward faces of the top, broken up by noise, thicker in
            # the hollows; the bare stone shows between the patches
            n = noise.noise(c * 1.6 + off) + 0.5 * noise.noise(c * 4.3 - off)
            m = (up - 0.55) / 0.3 + (c.y / H - 0.6) / 0.25 + 1.3 * n
            if up > 0.4 and m > 1.15:
                col = vary(rng, MOSS_L if n > 0.35 else MOSS, 0.07)
            elif up > 0.25 and m > 0.75:
                col = mix(col, MOSS, 0.5)
        faces.append([idx[v] for v in f.verts])
        cols.append(col)
    bm.free()
    P.stone.add(verts, faces, TONE_B, None, cols)
    xs, zs = [v[0] for v in verts], [v[2] for v in verts]
    w, d = max(xs) - min(xs), max(zs) - min(zs)
    P.col((max(xs) + min(xs)) / 2, 0, (max(zs) + min(zs)) / 2, w * 0.82, H * 0.9, d * 0.82)
    P.spot('top', (0, H, 0))
    return P


PIECES = [
    ('paving', [lambda: k_slab('pavingSlabS', 0.5, 0.5, 1), lambda: k_slab('pavingSlabM', 1.0, 0.5, 2), lambda: k_slab('pavingSlabL', 1.0, 1.0, 3), k_kerb, k_drain]),
    ('walls', [k_wall_course, k_wall_corner, k_cap_stone, k_buttress]),
    ('quay', [k_quay_edge, k_mooring_step, k_bollard_base]),
    ('steps', [k_steps3, k_landing]),
    ('boulders', [lambda: k_boulder('boulderS', (0.62, 0.5, 0.52), 1541, 2), lambda: k_boulder('boulderM', (1.25, 0.95, 1.0), 1542, 3),
                  lambda: k_boulder('boulderL', (2.3, 1.7, 1.8), 1546, 3, moss=True)]),
]
LIMIT = 600

# ---------------------------------------------------------------- the AO: Cycles on the GPU, into a corner colour attribute
AO_DIST = 0.5        # metres: how far a ray looks for an occluder
AO_SAMPLES = 512
AO_STRENGTH, AO_GAMMA, AO_FLOOR = 0.62, 0.85, 0.3   # colour factor = max(AO_FLOOR, 1 - AO_STRENGTH * (1 - ao) ** AO_GAMMA)
BED_FLOOR = 0.55     # the mortar bed's floor: a joint reads dark, never black, and a lone piece's skirt is not a black band
RISER_FLOOR = 0.75   # a step's riser: in the game it is an upright face in shade under its nosing already (measured #161513 in
                     # the square with the AO floor at 0.3): the AO may darken it only a little more
FLOORS = {BED: BED_FLOOR, RISER: RISER_FLOOR}
PITCH = 14.0         # the pieces stand this far apart in the bake, so none shades another
INSET = 0.004        # metres: how far inside its face a corner is baked


def gpu_setup(scene):
    """Cycles on the GPU: OptiX if this Blender has it, else CUDA. Returns what was set, for the log."""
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
        print('kit153 CYCLES: no OptiX or CUDA device in use, baking on the CPU')
    print('kit153 CYCLES compute_device_type=%s scene.cycles.device=%s devices in use: %s' % (prefs.compute_device_type, scene.cycles.device, ['%s (%s)' % (d.name, d.type) for d in prefs.devices if d.use]))
    print('kit153 CYCLES every device seen: %s' % ['%s (%s) use=%s' % (d.name, d.type, d.use) for d in prefs.devices])
    return used


def smi(label):
    try:
        r = subprocess.run(['nvidia-smi', '--query-compute-apps=pid,process_name,used_memory', '--format=csv,noheader'], capture_output=True, text=True, timeout=20)
        lines = [ln.strip() for ln in r.stdout.splitlines() if 'blender' in ln.lower()]
        print('kit153 nvidia-smi (%s) this pid %d; blender compute apps: %s' % (label, os.getpid(), lines or 'none listed'))
        r = subprocess.run(['nvidia-smi', '--query-gpu=name,utilization.gpu,memory.used', '--format=csv,noheader'], capture_output=True, text=True, timeout=20)
        print('kit153 nvidia-smi (%s) gpu: %s' % (label, r.stdout.strip()))
    except Exception as e:   # noqa: BLE001
        print('kit153 nvidia-smi (%s) not run: %s' % (label, e))


def box_faces(b):
    x0, x1, y0, y1, z0, z1 = b
    v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    return v, [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 4, 7, 3]]


def bake_ao(pieces):
    """One mesh of every piece (flat faces, their own corners), one mesh of the occluders (each piece's neighbours, ground
    and the boxes it stands against); Cycles bakes AO into the first's corner colours. Returns {piece: {kind: [[ao per
    corner] per face]}}."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    used = gpu_setup(scene)
    world = bpy.data.worlds.new('kit153')
    scene.world = world
    world.light_settings.distance = AO_DIST
    scene.cycles.samples = AO_SAMPLES
    scene.cycles.use_adaptive_sampling = False
    scene.cycles.use_denoising = False
    V, F, OV, OF, where = [], [], [], [], []
    for n, P in enumerate(pieces):
        ox, oz = (n % 5) * PITCH, (n // 5) * PITCH
        mine = []
        for kind in KINDS:
            s = P.s[kind]
            for fi, f in enumerate(s.f):
                o = len(V)
                pts = [Vector(s.v[i]) for i in f]
                c = sum(pts, Vector((0, 0, 0))) / len(pts)
                # (each corner is baked a little inside its own face, INSET or a quarter of the way to its middle, so a
                # sample never sits on the edge it shares with the next face)
                pts = [p + (c - p).normalized() * min(INSET, 0.25 * (c - p).length) if (c - p).length > 1e-9 else p for p in pts]
                V += [gb((p.x + ox, p.y, p.z + oz)) for p in pts]
                F.append(list(range(o, o + len(f))))
                where.append((P.name, kind, fi))
                if s.c[fi] != BED:   # (a tiled neighbour's bed is not an occluder: alone, a piece's bed skirt is not black)
                    mine.append([s.v[i] for i in f])
        for (dx, dy, dz) in P.neighbours:
            for f in mine:
                o = len(OV)
                OV += [gb((p[0] + ox + dx, p[1] + dy, p[2] + oz + dz)) for p in f]
                OF.append(list(range(o, o + len(f))))
        boxes = list(P.occ) + ([(-5.0, 5.0, -1.0, 0.0, -5.0, 5.0)] if P.floor else [])
        for b in boxes:
            v, fs = box_faces(b)
            o = len(OV)
            OV += [gb((p[0] + ox, p[1], p[2] + oz)) for p in v]
            OF += [[i + o for i in f] for f in fs]
    # Probes, far from every piece, to read the bake's scale in the log: a lone quad facing up with nothing near (should be
    # 1), and an upright quad standing on a floor (its foot darker, its top near 1).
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
    me = bpy.data.meshes.new('kit153.bake')
    me.from_pydata(V, [], F)
    ob = bpy.data.objects.new('kit153.bake', me)
    scene.collection.objects.link(ob)
    ome = bpy.data.meshes.new('kit153.occluders')
    ome.from_pydata(OV, [], OF)
    oo = bpy.data.objects.new('kit153.occluders', ome)
    scene.collection.objects.link(oo)
    attr = me.color_attributes.new('AO', 'FLOAT_COLOR', 'CORNER')
    for d in attr.data:
        d.color = (1, 0, 1, 1)   # (magenta: a corner the bake did not write would show)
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
    print('kit153 BAKE AO %s: %d faces, %d corners, %d occluder faces, %d samples, distance %.2f m, on %s %s, %.1f s' % (r, len(F), len(attr.data), len(OF), AO_SAMPLES, AO_DIST, used[0], used[1], dt))
    raw = [tuple(d.color) for d in attr.data]
    unwritten = sum(1 for c in raw if abs(c[0] - 1) < 1e-4 and c[1] < 1e-4 and abs(c[2] - 1) < 1e-4)
    vals = sorted(c[0] for c in raw)
    print('kit153 BAKE corners not written: %d; ao min %.3f, 5%% %.3f, median %.3f, 95%% %.3f, max %.3f' % (unwritten, vals[0], vals[len(vals) // 20], vals[len(vals) // 2], vals[len(vals) * 19 // 20], vals[-1]))
    if unwritten:
        raise RuntimeError('kit153: the bake left %d corners unwritten' % unwritten)
    out = {}
    for poly, (name, kind, fi) in zip(me.polygons, where):
        out.setdefault(name, {}).setdefault(kind, []).append([max(0.0, min(1.0, (raw[li][0] + raw[li][1] + raw[li][2]) / 3)) for li in poly.loop_indices])
    for kind, faces in out.pop('_probe').items():
        print('kit153 BAKE %s: corners %s' % (kind, ' '.join('%.3f' % a for a in faces[0])))
    return out, used


def pack_slot(s, aof):
    """kit122's packing, the AO taken from the bake: a corner's factor is the mean of the baked corners that share its
    vertex and its (smoothed) normal, so a round stone's shading stays round."""
    tris, cols, src = [], [], []
    for fi, (f, c) in enumerate(zip(s.f, s.c)):
        for k in range(1, len(f) - 1):
            tris.append((f[0], f[k], f[k + 1]))
            cols.append(c)
            src.append(((fi, 0), (fi, k), (fi, k + 1)))
    cn = corner_normals(s.v, tris, ANGLE[s.kind])
    acc = {}
    for t, ns, sc in zip(tris, cn, src):
        for vi, nn, (fi, ci) in zip(t, ns, sc):
            key = (vi, round(nn[0], 2), round(nn[1], 2), round(nn[2], 2))
            a = acc.setdefault(key, {})
            a[(fi, ci)] = aof[fi][ci]
    idx, P16, N8, C8, I = {}, [], [], [], []
    for t, ns, c, sc in zip(tris, cn, cols, src):
        rgb = hexrgb(c)
        for vi, nn in zip(t, ns):
            a = acc[(vi, round(nn[0], 2), round(nn[1], 2), round(nn[2], 2))]
            ao = sum(a.values()) / len(a)
            k_ = max(FLOORS.get(c, AO_FLOOR), 1 - AO_STRENGTH * (1 - ao) ** AO_GAMMA)
            p = s.v[vi]
            pc = tuple(max(-32767, min(32767, round(x * 2000))) for x in p)
            qc = tuple(max(-127, min(127, round(x * 127))) for x in nn)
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


def run153():
    groups = [(g, [fn() for fn in fns]) for g, fns in PIECES]
    pieces = [P for _, ps in groups for P in ps]
    ao, used = bake_ao(pieces)
    out = {'version': 1, 'order': 'ORDER-153', 'groups': {}, 'pieces': {}}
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
            if e['tris'] >= LIMIT:
                over.append((P.name, e['tris']))
            print('kit153 %-14s %4d tris  %d colliders  %s' % (P.name, e['tris'], len(P.colliders), ' '.join('%s:%d' % (k, v['n']) for k, v in e['slots'].items())))
    os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
    json.dump(out, open(OUT, 'w'), separators=(',', ':'))
    print('kit153 total tris', total, 'pieces', len(out['pieces']), 'OVER', over, 'AO baked on', used)
    if BLEND:   # (the work file: the bake's two meshes and every piece as its own object, in rows by group)
        for gi, (group, ps) in enumerate(groups):
            x = 0.0
            for P in ps:
                b = bounds(P)
                blend_piece(P, x - b[0], 300.0 - gi * 6.0)
                x += b[3] - b[0] + 0.8
        os.makedirs(os.path.dirname(os.path.abspath(BLEND)), exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(BLEND))
    if over:
        raise RuntimeError('kit153: over the limit: %s' % over)


if __name__ == '__main__':
    run153()
