# DESERT-1812 kit: rebuild only the named pieces (KIT_ONLY, comma separated) and merge them into the JSON; every other
# piece stays byte for byte as it was (a full run of desert1812kit_poly.py rebakes every piece's AO). CRYPTGATE-1912.
#   KIT_ONLY=cryptGate blender -b --factory-startup -P tools/blender/desert1812kit_only.py -- assets/poly/desert1812kit.json
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import desert1812kit_poly as K  # noqa: E402
import kit153_poly  # noqa: E402


def main():
    names = set(os.environ['KIT_ONLY'].split(','))
    kit153_poly.AO_DIST = 1.0
    kit153_poly.PITCH = 40.0
    kit153_poly.AO_STRENGTH, kit153_poly.AO_FLOOR = 0.55, 0.42
    order, built = [], []
    for g, fns in K.PIECES:
        for fn in fns:
            P = fn()
            order.append((g, P.name))
            if P.name in names:
                built.append(P)
    assert {P.name for P in built} == names, ('unknown pieces', names - {P.name for P in built})
    ao, used = kit153_poly.bake_ao(built)
    out = json.load(open(K.OUT))
    for P in built:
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
        e['colliders'] = P.colliders
        if P.spots:
            e['spots'] = P.spots
        lim = K.LIMIT_BIG if P.name in K.BIG else K.LIMIT
        assert e['tris'] <= lim, '%s %d > %d' % (P.name, e['tris'], lim)
        out['pieces'][P.name] = e
        print('%s %-17s %4d tris  %2d colliders  %s' % (K.TAG, P.name, e['tris'], len(P.colliders), ' '.join('%s:%d' % (k, v['n']) for k, v in e['slots'].items())))
    out['groups'] = {g: [n for g2, n in order if g2 == g and n in out['pieces']] for g, _ in K.PIECES}
    json.dump(out, open(K.OUT, 'w'), separators=(',', ':'))
    print('%s merged %s, AO baked on %s' % (K.TAG, ', '.join(sorted(names)), used))


main()
