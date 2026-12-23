# DESERTBLEND-2212: leaves out of the kit what the game never reads or draws (src/game/desertblend2212.js), nothing drawn
# changes: ring rocks buried whole; the ridge's triangles under the ground (blendRing drops them: 0.1 m, here 0.105); the
# teeth's own shading (each stands in the ring with its own); bounds and colliders (the builders have theirs).
# desertblend2212_poly.py calls trim() before it writes; alone (plain Python 3): py -3 desertblend2212_trim.py <kit.json>
import base64
import json
import os
import struct
import sys

HERE = os.path.dirname(os.path.abspath(__file__))


def dec(s, f):
    b = base64.b64decode(s)
    return struct.unpack('<%d%s' % (len(b) // struct.calcsize(f), f), b)


def enc(L, f):
    return base64.b64encode(struct.pack('<%d%s' % (len(L), f), *L)).decode()


def trim(D):
    g = json.load(open(os.path.join(HERE, 'desertblend2212_ground.json')))
    W, h = g['x1'] - g['x0'] + 1, g['h']

    def H(x, z):   # (terrain.js heightAt)
        u, v = x - g['x0'], z - g['z0']
        i, j = int(u), int(v)
        u, v = u - i, v - j
        a, b, c, d = h[j * W + i], h[j * W + i + 1], h[(j + 1) * W + i], h[(j + 1) * W + i + 1]
        return a + (b - a) * u + (c - a) * v if u + v < 1 else d + (c - d) * (1 - u) + (b - d) * (1 - v)
    D['ring'] = [q for q in D['ring'] if any(dec(q[8], 'B'))]
    teeth = {q[0] for q in D['ring'] if not q[0].startswith('ridge')}
    for n, e in D['pieces'].items():
        for k in ('bounds', 'colliders'):
            e.pop(k, None)
        if n in teeth:
            for s in e['slots'].values():
                s.pop('a', None)
    for q in D['ring']:
        if not q[0].startswith('ridge'):
            continue
        s = D['pieces'][q[0]]['slots']['stone']
        p, nn, c, i, a = dec(s['p'], 'h'), dec(s['q'], 'b'), dec(s['c'], 'B'), dec(s['i'], 'H'), dec(q[8], 'B')
        deep = [q[2] + p[3 * k + 1] / 2000 < H(q[1] + p[3 * k] / 2000, q[3] + p[3 * k + 2] / 2000) - 0.105 for k in range(s['n'])]   # (the ridge stands unturned, at scale 1)
        new, idx = {}, []
        for t in range(0, len(i), 3):
            if not all(deep[k] for k in i[t:t + 3]):
                idx += [new.setdefault(k, len(new)) for k in i[t:t + 3]]
        keep = list(new)
        s.update(n=len(keep), p=enc([p[3 * k + m] for k in keep for m in (0, 1, 2)], 'h'), q=enc([nn[3 * k + m] for k in keep for m in (0, 1, 2)], 'b'),
                 c=enc([c[3 * k + m] for k in keep for m in (0, 1, 2)], 'B'), i=enc(idx, 'H'))
        q[8] = enc([a[k] for k in keep], 'B')
        D['pieces'][q[0]]['tris'] = len(idx) // 3
    return D


if __name__ == '__main__':
    f = sys.argv[1]
    a = os.path.getsize(f)
    D = json.load(open(f))
    if 'z' in D:
        sys.exit('a packed kit: node tools/kit-zip.mjs -d <file> first, and pack it again after')
    D = trim(D)
    json.dump(D, open(f, 'w'), separators=(',', ':'))
    print('%s: %d -> %d KB' % (os.path.basename(f), a // 1024, os.path.getsize(f) // 1024))
