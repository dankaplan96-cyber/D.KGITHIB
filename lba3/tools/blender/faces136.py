# ORDER-136 (docs/lba-maturity/FACES-136.md): the face fixes made straight on the shipped models (these models were
# changed by later passes, so a fresh cast_poly.py build is not the same model; only the vertices named here move):
#   oku_b (Kell)          the brows stood 6.6-12 cm over the eyes, above the band the game looks for brows in
#                         (characters.js autoBrowIdx: up to 9.5 cm), so they never moved: each brow kept on its lower
#                         edge, half as tall (6.6-9.3 cm), and now found: the five faces get their brows
#   pippa, ilka           the brows a pale cream on white fur (#e0c8a8 / #c8b49a): a warmer, darker tan, the same hue,
#                         so a brow's lift or knit reads at the dialogue camera
#   (pippa, ilka's ears: cast_poly.py's ear root, moved by ../../lba3-bench/face136/transplant.py: see the doc)
#   python tools/blender/faces136.py            (checks each model is as it was before; refuses to apply twice)
import json
import os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')


def band(s, i):
    E = s['eyes'][0]['pivot']
    x, y, z = s['pos'][i * 3:i * 3 + 3]
    return abs(x) <= abs(E[0]) + 0.085 and z >= E[2] - 0.075 and -0.01 <= y - E[1] <= 0.13


def recolour(name, old, new):
    p = os.path.join(ROOT, 'assets', 'poly', name + '.json')
    s = json.load(open(p))
    vs = [i for i in range(len(s['pos']) // 3) if tuple(s['col'][i * 3:i * 3 + 3]) == old and band(s, i)]
    assert len(vs) >= 12, (name, 'brows not found as before', len(vs))
    for i in vs:
        s['col'][i * 3:i * 3 + 3] = list(new)
    json.dump(s, open(p, 'w'), separators=(',', ':'))
    print(name, 'brows', old, '->', new, len(vs), 'vertices')


def kell_brows():
    p = os.path.join(ROOT, 'assets', 'poly', 'oku_b.json')
    s = json.load(open(p))
    E = s['eyes'][0]['pivot']
    vs = [i for i in range(len(s['pos']) // 3) if tuple(s['col'][i * 3:i * 3 + 3]) == (108, 62, 28) and band(s, i)]
    dys = [s['pos'][i * 3 + 1] - E[1] for i in vs]
    assert len(vs) == 24 and max(dys) > 0.115, ('oku_b brows not as before', len(vs), max(dys))
    lo = min(dys)
    for i in vs:
        s['pos'][i * 3 + 1] = round(E[1] + lo + (s['pos'][i * 3 + 1] - E[1] - lo) * 0.5, 5)
    json.dump(s, open(p, 'w'), separators=(',', ':'))
    print('oku_b brows', round(lo, 3), round(max(dys), 3), '->', round(lo, 3), round(lo + (max(dys) - lo) * 0.5, 3))


if __name__ == '__main__':
    kell_brows()
    recolour('pippa', (224, 200, 168), (196, 158, 112))
    recolour('ilka', (200, 180, 154), (172, 140, 100))
