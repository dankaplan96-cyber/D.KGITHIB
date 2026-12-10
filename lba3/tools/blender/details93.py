# ORDER-93, the light form (the user 29.11: "a light version for every character": sharper shapes, not heavier): small
# details laid ON the body as built — buttons, a seam or a garment's edge, patch pockets — each projected onto the front
# of the named parts (the surface the builder made, whatever the race), a hair proud of it. Few triangles each: a button
# is a low dome of 8, a strip 4 a step, a pocket 4–18 (a small grid, so it follows a round coat). They take the weights of the part they sit on, so they move with it;
# vertex colours only, so the look stays one mesh, one material.
#
# A spec (cast_poly.py DET[look]): (kind, parts, ...) with x across (+ the character's left), y up, z to the front:
#   ('buttons', parts, [(x, y), ...], r, colour)
#   ('strip',   parts, [(x, y), ...], half width, colour)        a seam, a garment's front edge, a sash: the path's points
#   ('pocket',  parts, (cx, cy), w, h, colour, flap colour)
import math, os

D_UP = 0.005      # (a strip's edges over the surface; its ridge DR higher)
D_RIDGE = 0.004
D_BTN = 0.009     # (a button's top over the surface)


def _tris(part):
    V = part.v
    for f in part.f:
        ix = list(f)
        for k in range(1, len(ix) - 1):
            yield V[ix[0]], V[ix[k]], V[ix[k + 1]]


class Surface:
    """The front of some parts: z where a ray from the front at (x, y) first meets them, and the part it meets."""

    def __init__(self, parts):
        self.T = [(a, b, c, p) for p in parts for a, b, c in _tris(p)]

    def hit(self, x, y):
        best = None
        for a, b, c, p in self.T:
            if max(a[0], b[0], c[0]) < x or min(a[0], b[0], c[0]) > x or max(a[1], b[1], c[1]) < y or min(a[1], b[1], c[1]) > y:
                continue
            d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
            if abs(d) < 1e-12:
                continue
            l1 = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d
            l2 = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d
            l3 = 1 - l1 - l2
            if min(l1, l2, l3) < -1e-9:
                continue
            z = l1 * a[2] + l2 * b[2] + l3 * c[2]
            if best is None or z > best[0]:
                best = (z, p)
        return best

    def z(self, x, y, d=0.0):
        h = self.hit(x, y)
        if h is None:
            raise ValueError('details93: nothing to sit on at (%.3f, %.3f)' % (x, y))
        return h[0] + d, h[1]


def _w(part):
    return part.weights


def buttons(b, S, pts, r, col):
    out = 0
    for (x, y) in pts:
        z0, on = S.z(x, y, D_BTN)
        vs = [(x, y, z0)]
        for i in range(8):
            t = 2 * math.pi * i / 8
            xi, yi = x + r * math.cos(t), y + r * math.sin(t)
            vs.append((xi, yi, S.z(xi, yi, 0.0015)[0]))
        b.P('det_button', col, _w(on), 180).add(vs, [[0, 1 + i, 1 + (i + 1) % 8] for i in range(8)])
        out += 8
    return out


def strip(b, S, pts, hw, col):
    vs, fs = [], []
    on = S.z(*pts[len(pts) // 2])[1]
    for i, (x, y) in enumerate(pts):
        a, c = pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)]
        tx, ty = c[0] - a[0], c[1] - a[1]
        l = math.hypot(tx, ty) or 1.0
        nx, ny = -ty / l, tx / l
        L, R = (x + nx * hw, y + ny * hw), (x - nx * hw, y - ny * hw)
        vs += [(L[0], L[1], S.z(*L, D_UP)[0]), (R[0], R[1], S.z(*R, D_UP)[0]), (x, y, S.z(x, y, D_UP + D_RIDGE)[0])]
    for i in range(len(pts) - 1):
        a, b2 = 3 * i, 3 * (i + 1)
        fs += [[a, a + 2, b2 + 2, b2], [a + 2, a + 1, b2 + 1, b2 + 2]]
    b.P('det_strip', col, _w(on), 40).add(vs, fs)
    return 4 * (len(pts) - 1)


def _grid(b, S, name, col, on, x0, x1, y0, y1, d0, d1, nx, ny):
    """A patch over the surface, nx by ny quads (a flat quad across a round coat sinks in its middle)."""
    vs = [(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny) for j in range(ny + 1) for i in range(nx + 1)]
    vs = [(x, y, S.z(x, y, d0 + (d1 - d0) * (y - y0) / ((y1 - y0) or 1))[0]) for x, y in vs]
    fs = [[j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i] for j in range(ny) for i in range(nx)]
    b.P(name, col, _w(on), 30).add(vs, fs)
    return 2 * nx * ny


def pocket(b, S, c, w, h, col, flap):
    cx, cy = c
    on = S.z(cx, cy)[1]
    nx = max(1, math.ceil(w / 0.045))
    fy = cy + h / 2 - h * 0.32
    n = _grid(b, S, 'det_pocket', col, on, cx - w / 2, cx + w / 2, cy - h / 2, cy + h / 2, 0.006, 0.006, nx, 1 if h < 0.09 else 2)
    return n + _grid(b, S, 'det_flap', flap, on, cx - w * 0.54, cx + w * 0.54, fy, cy + h / 2 + 0.004, 0.013, 0.012, nx, 1)


def apply(b, specs):
    n = 0
    byname = {}
    for p in b.parts:
        byname.setdefault(p.name, []).append(p)
    if os.environ.get('DET_PARTS'):
        for nm, ps in byname.items():
            vs = [v for p in ps for v in p.v]
            if vs:
                print('PART', b.name, nm, len(vs), 'x %.2f..%.2f y %.2f..%.2f z %.2f..%.2f' % (
                    min(v[0] for v in vs), max(v[0] for v in vs), min(v[1] for v in vs), max(v[1] for v in vs), min(v[2] for v in vs), max(v[2] for v in vs)))
    for kind, parts, *a in specs:
        S = Surface([p for nm in parts for p in byname.get(nm, [])])
        n += {'buttons': buttons, 'strip': strip, 'pocket': pocket}[kind](b, S, *a)
    print('DET', b.name, n, 'triangles', flush=True)
    return n
