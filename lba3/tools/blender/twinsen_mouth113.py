# ORDER-113 (P247: "from a three-quarter side view the painted mouth slides toward the face's edge and chin"): Twinsen's
# talking mouth narrowed on the shipped model, nothing else of it touched (never the hair or the ponytail).
#   python3 tools/blender/twinsen_mouth113.py assets/poly/twinsen.json [--k 0.8]
# The mouth (twinsen_poly.py MOUTHS: mouth_lens, MOUTH_HW 0.0215 on the head's front) is 9 cm wide on a face whose front
# turns away fast below the nose: from 60° its far corner lay on the cheek's outline and from 90° past it, and with the
# chin's facets under it, it read as sliding toward the edge and the chin. Narrowed about its own middle (x × K, 0.8: 9.0 →
# 7.2 cm), each corner then set back by the depth the face's curve loses over that distance, so it stays on the skin (the
# game's CHARS-276 mouth247 seats it on the face's surface grid on top of this). The lens keeps its points, its pinch, its
# tilt and its rest; the file is marked `mouth113` so the step is never applied twice. Same triangles, draws and program.
import json
import sys

args = [a for a in sys.argv[1:] if not a.startswith('--')]
K = float(sys.argv[sys.argv.index('--k') + 1]) if '--k' in sys.argv else 0.8
path = args[0]
d = json.load(open(path))
if d.get('mouth113'):
    print('twinsen mouth113: already applied')
    sys.exit(0)
m = d['mouths'][0]
P = m['pos']
xs = P[0::3]
hw = max(abs(x) for x in xs) or 1.0
for i in range(0, len(P), 3):
    x, z = P[i], P[i + 2]
    t = abs(x) / hw                    # (0 at the middle, 1 at a corner)
    P[i] = round(x * K, 6)
    # (the corner's depth eased forward in step: the curve behind it is shallower nearer the middle)
    P[i + 2] = round(z * (K * K + (1 - K * K) * (1 - t)), 6)
m['pos'] = P
d['mouth113'] = True
json.dump(d, open(path, 'w'), separators=(',', ':'))
print('twinsen mouth113: width %.4f -> %.4f' % (2 * hw, 2 * hw * K))
