# ORDER-136 follow-up (the user, 7.12: approved): Gleb (sphero2), Snuff (zmole2) and Bzizz (zbee1) had their eyes as
# static parts of the body mesh (cast_poly.py build_sphero / build_mole / build_bee: "not blinking eye groups"), so they
# never blinked or looked about, and the game's brows (characters.js addBrowMorphs) need two eye parts to find the brows.
# Their eyes become eye parts: the same triangles, the same colours and places (nothing of the look changes), taken out
# of the body mesh into two eye groups on the same bone, each about a pivot at its eye's middle (both pivots at the same
# height and depth, so the game draws the two as one, characters.js). The shipped models are edited in place (they have
# had other steps since cast_poly built them: charlook's normals and AO, ORDER-144's lashes): only the eye triangles move.
# ORDER-145 (9.12): each eye part keeps the model's own normals too (`nrm`): the game builds an eye part's normals per
# triangle (flat), which shows Gleb's large eyes faceted where the body had them smooth; EYE-NRM (a request) uses them.
# Idempotent: a model that has eye parts already is left alone.
#   python tools/blender/eyeparts136.py [assets/poly] [name ...]     (no names: zmole2, zbee1)
# Gleb (sphero2) waits: a Sphero's face is on its torso bone, and characters.js places an eye group at (pivot - the head
# bone's rest place) whatever its bone (the talking mouth already uses its own bone's: `def.bones[m.bone]?.pos || hp`), so
# his eyes would sit 0.66 m low, inside him. Once the eyes take their bone's place too, run it with `sphero2`.
import json
import os
import sys

DIR = sys.argv[1] if len(sys.argv) > 1 else 'assets/poly'
NAMES = sys.argv[2:] or ['zmole2', 'zbee1']
# per model: the eyes' colours (the eye, its pupil or facets, the glint) and the box they lie in (|x|, y, z), metres
SPEC = {
    'sphero2': dict(cols=['#2787a7', '#101820'], ax=(0.0, 0.25), y=(0.95, 1.12), z=(0.35, 0.46)),     # Gleb: the blue eye and its pupil
    'zmole2': dict(cols=['#2a6a4a', '#0a0808', '#f4f0ee'], ax=(0.08, 0.13), y=(1.69, 1.77), z=(0.34, 0.44)),   # Snuff: the bead, pupil, glint
    'zbee1': dict(cols=['#3a9a4a', '#235f2d', '#75b880', '#e8fff0'], ax=(0.02, 0.22), y=(1.49, 1.71), z=(0.19, 0.39)),   # Bzizz: the compound eye, facets, glint
}


def hexrgb(h):
    return [int(h[i:i + 2], 16) for i in (1, 3, 5)]


def one(name):
    S = SPEC[name]
    path = os.path.join(DIR, name + '.json')
    raw = open(path).read()
    d = json.loads(raw)
    if d.get('eyes'):
        print(name, 'has eye parts already: left')
        return
    pos, nrm, col, si, sw = d['pos'], d['nrm'], d['col'], d['si'], d['sw']
    want = [hexrgb(c) for c in S['cols']]
    inb = lambda v, r: r[0] <= v <= r[1]
    side = {1: [], -1: []}
    for t in range(len(pos) // 9):
        b = t * 9
        if col[b:b + 3] not in want or col[b + 3:b + 6] != col[b:b + 3] or col[b + 6:b + 9] != col[b:b + 3]:
            continue
        if not all(inb(abs(pos[b + k * 3]), S['ax']) and inb(pos[b + k * 3 + 1], S['y']) and inb(pos[b + k * 3 + 2], S['z']) for k in range(3)):
            continue
        cx = (pos[b] + pos[b + 3] + pos[b + 6]) / 3
        side[1 if cx > 0 else -1].append(t)
    assert side[1] and len(side[1]) == len(side[-1]), (name, len(side[1]), len(side[-1]))
    bones = {si[t * 3 * 4] for s in side for t in side[s]}
    assert len(bones) == 1, (name, 'eyes on more than one bone', bones)
    bone = d['bones'][bones.pop()]
    # the pivots: each eye's middle (its box's), the two at the same height and depth
    box = {}
    for s in side:
        P = [pos[t * 9 + k * 3: t * 9 + k * 3 + 3] for t in side[s] for k in range(3)]
        box[s] = [(min(p[i] for p in P) + max(p[i] for p in P)) / 2 for i in range(3)]
    ex = (box[1][0] - box[-1][0]) / 2
    ey, ez = (box[1][1] + box[-1][1]) / 2, (box[1][2] + box[-1][2]) / 2
    eyes = []
    for s in (1, -1):   # (left, then right, as the cast's: sx 1 first)
        piv = [round(s * ex, 5), round(ey, 5), round(ez, 5)]
        e = {'bone': bone, 'pivot': piv, 'pos': [], 'col': [], 'nrm': []}
        for t in side[s]:
            for k in range(3):
                v = t * 3 + k
                e['pos'] += [round(pos[v * 3 + i] - piv[i], 5) for i in range(3)]
                e['col'] += col[v * 3: v * 3 + 3]
                e['nrm'] += nrm[v * 3: v * 3 + 3]   # (ORDER-145: the model's own smooth normals; the game uses them once EYE-NRM is in)
        eyes.append(e)
    gone = set(side[1]) | set(side[-1])
    keep = [t for t in range(len(pos) // 9) if t not in gone]
    d['pos'] = [pos[t * 9 + i] for t in keep for i in range(9)]
    d['nrm'] = [nrm[t * 9 + i] for t in keep for i in range(9)]
    d['col'] = [col[t * 9 + i] for t in keep for i in range(9)]
    d['si'] = [si[t * 12 + i] for t in keep for i in range(12)]
    d['sw'] = [sw[t * 12 + i] for t in keep for i in range(12)]
    d['eyes'] = eyes
    json.dump(d, open(path, 'w'), separators=(',', ':'))
    print(name, 'eye parts:', len(side[1]), 'triangles each, on', bone, 'pivots', eyes[0]['pivot'], eyes[1]['pivot'])


for n in NAMES:
    one(n)
