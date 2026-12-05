# POPULATION (the user's population pass, 5.12.2026: "a Mosquibee's landing should visibly connect with its perch"; the
# audit found no Mosquibee ever flew: the wings were part of the torso's skin and never moved). Each Mosquibee model's
# two wings (the fore and hind pair and their veins, one side each) are skinned to a bone of their own, wingL / wingR,
# rooted where the wing meets the back; characters.js adds the two bones to a Mosquibee's skeleton and rig.js beats them.
# Nothing is moved or added: the same triangles, only their bone. Run on the shipped models (marked `wings2`, never twice):
#   python tools/blender/bee_wings.py assets/poly/zbee1.json assets/poly/zbee1_b.json assets/poly/zbee2.json assets/poly/zbee2_b.json
import json
import sys


def main(path):
    d = json.load(open(path))
    if d.get('wings2'):
        print(path, 'already done', d.get('wingRoot'))
        return
    P, C, SI, SW, B = d['pos'], d['col'], d['si'], d['sw'], d['bones']
    tb = B.index('torso')
    n = len(P) // 3
    # the torso's colour groups that reach far behind the back (z < -0.5): the wings and their veins
    zmin = {}
    for v in range(n):
        if SI[v * 4] != tb or SW[v * 4] < 0.99:
            continue
        c = tuple(C[v * 3:v * 3 + 3])
        zmin[c] = min(zmin.get(c, 9), P[v * 3 + 2])
    wingc = {c for c, z in zmin.items() if z < -0.45}
    if 'wingL' not in B:
        B += ['wingL', 'wingR']
    iL, iR = B.index('wingL'), B.index('wingR')
    root = {1: [], -1: []}
    moved = 0
    # whole triangles, so a wing's edge never stays half on the torso
    for t in range(n // 3):
        vs = range(t * 3, t * 3 + 3)
        if not all(SI[v * 4] == tb and tuple(C[v * 3:v * 3 + 3]) in wingc for v in vs):
            continue
        sx = 1 if sum(P[v * 3] for v in vs) > 0 else -1
        for v in vs:
            SI[v * 4:v * 4 + 4] = [iL if sx > 0 else iR, 0, 0, 0]
            SW[v * 4:v * 4 + 4] = [1, 0, 0, 0]
            moved += 1
            if P[v * 3 + 2] > -0.24:
                root[sx].append(P[v * 3:v * 3 + 3])
    r = [sum(q[k] for q in root[1]) / max(1, len(root[1])) for k in range(3)]
    d['wingRoot'] = [round(r[0], 3), round(r[1], 3), round(r[2], 3)]
    d['wings2'] = True
    json.dump(d, open(path, 'w'), separators=(',', ':'))
    print(path, 'wing colours', len(wingc), 'vertices', moved, 'root', d['wingRoot'])


if __name__ == '__main__':
    for p in sys.argv[1:]:
        main(p)
