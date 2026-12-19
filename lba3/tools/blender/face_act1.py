# FACE-ACT-1 (the user's facial-acting brief, 5.12: "a player should be able to tell what a character has just noticed, how
# they feel about it, and whom they are looking at"): the causes found on Twinsen's and Zoé's shipped models, fixed on the
# models themselves (as twinsen_mouth113.py did: the shipped file post-processed, nothing else of it touched; never his hair
# or ponytail). Same triangles, draws and program.
#   python tools/blender/face_act1.py assets/poly/zoe.json assets/poly/twinsen.json
# Each file is marked `act1` so the step is never applied twice; the game's `?acting=old` loads `<name>_act0.json`, the
# models before (copied here first).
#
# Zoé:
#  - her brows were 4 mm bands of a mid brown (#5a3a22) on a tanned face: at the talk camera they vanished, so her brows'
#    morphs (raised, drawn, sad) changed nothing a player could see. Each band is made 1.7× as wide about its own middle
#    (every lower/upper pair moved apart along the pair's own line, so it stays on the face's curve) and a darker brown.
#  - her talking mouth's opening was a lens 1.4 cm tall (Twinsen's is 4.7 cm): talking, her lips barely parted. The mouth is
#    drawn 1.8× as tall and its rest (closed) scale divided by 1.8, so closed she looks exactly as before and open the lips
#    part visibly; it drops a little more with the jaw.
# Both:
#  - the inside of the open mouth was one flat colour (Twinsen's read as a dark hole when he spoke). Its points are now
#    shaded from a dark top (the shadow under the upper lip) to a warmer bottom (the tongue): an open mouth with depth.
#    Closed, the line is the same mean colour.
import json
import os
import shutil
import sys

BROW_K = 1.7
BROW_FROM, BROW_TO = (90, 58, 34), (62, 38, 22)
ZOE_MOUTH_K, ZOE_DROP = 1.8, -0.0028
# (the inside's top and bottom colours, per model: its own colour darker above, warmer below)
INSIDE = {'zoe': ((106, 26, 22), (58, 14, 14), (150, 52, 46)), 'twinsen': ((92, 38, 34), (52, 20, 18), (142, 64, 56))}


def shade_inside(m, name):
    col, base, top, bot = m['col'], *INSIDE[name]
    P = m['pos']
    idx = [i for i in range(0, len(col), 3) if tuple(col[i:i + 3]) == base]
    if not idx:
        return 0
    ys = [P[i + 1] for i in idx]
    y0, y1 = min(ys), max(ys)
    for i in idx:
        t = (P[i + 1] - y0) / ((y1 - y0) or 1)       # (0 the bottom, 1 the top)
        t = t * t * (3 - 2 * t)
        for k in range(3):
            col[i + k] = round(bot[k] + (top[k] - bot[k]) * t)
    return len(idx)


def zoe_brows(d):
    P, C = d['pos'], d['col']
    idx = [i for i in range(0, len(C), 3) if tuple(C[i:i + 3]) == BROW_FROM]
    # the band's pairs: the points at the same x (the builder's strip lays a lower and an upper point at each step)
    groups = {}
    for i in idx:
        groups.setdefault((P[i] > 0, round(P[i], 4)), set()).add((round(P[i + 1], 6), round(P[i + 2], 6)))
    moved = {}
    for (side, x), pts in groups.items():
        pts = sorted(pts)
        if len(pts) != 2:
            continue
        (ya, za), (yb, zb) = pts
        my, mz = (ya + yb) / 2, (za + zb) / 2
        for (y, z) in pts:
            moved[(side, x, y, z)] = (my + (y - my) * BROW_K, mz + (z - mz) * BROW_K)
    n = 0
    for i in idx:
        key = (P[i] > 0, round(P[i], 4), round(P[i + 1], 6), round(P[i + 2], 6))
        if key in moved:
            P[i + 1], P[i + 2] = (round(v, 6) for v in moved[key])
            n += 1
        C[i:i + 3] = list(BROW_TO)
    return n, len(idx)


def zoe_mouth(m):
    P = m['pos']
    for i in range(1, len(P), 3):
        P[i] = round(P[i] * ZOE_MOUTH_K, 6)
    m['rest'] = round(m['rest'] / ZOE_MOUTH_K, 5)
    m['drop'] = ZOE_DROP


for path in [a for a in sys.argv[1:] if not a.startswith('--')]:
    name = os.path.basename(path).split('.')[0]
    d = json.load(open(path))
    if d.get('act1'):
        print(name, 'act1: already applied')
        continue
    old = path.replace('.json', '_act0.json')
    if not os.path.exists(old):
        shutil.copyfile(path, old)
    m = d['mouths'][0]
    if name == 'zoe':
        n, tot = zoe_brows(d)
        zoe_mouth(m)
        print('zoe brows: %d of %d points widened %.1fx' % (n, tot, BROW_K), 'mouth: %.1fx tall, rest %.4f' % (ZOE_MOUTH_K, m['rest']))
    print(name, 'inside shaded:', shade_inside(m, name), 'points')
    d['act1'] = True
    json.dump(d, open(path, 'w'), separators=(',', ':'))
