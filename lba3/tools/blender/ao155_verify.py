# ORDER-155 (docs/lba-maturity/AO-155.md): checks each AO-155 file against its original. Plain Python 3 (no Blender).
#   py -3 tools/blender/ao155_verify.py [<folder of the _ao files> (default assets/poly)]
# For each `<file>_ao.json`:
#   1. the text: with the original colour strings / arrays put back, the new file is byte for byte the original;
#   2. the JSON: every key and value equal except the colour fields named in CHANGED; geometry (positions, normals, indices,
#      vertex counts, skin data), names, triangle counts, spots, colliders and bounds the same;
#   3. the colours: no vertex lighter than before, and each a darkening of its own colour (the three channels by one factor,
#      within byte rounding), so a hue never changes;
#   4. the scan's rule (AO-155-scan.md): the shaded-triangle fraction of each changed part, before and after;
#   5. dome118: dome209.js's door-slab test (by place and colour bytes, dome209.js:35-40) picks the same triangles.
import array
import base64
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
POLY = os.path.join(ROOT, 'assets', 'poly')
AODIR = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else POLY
# file -> the colour fields that may differ: ('col',) for a whole-mesh file, (piece, slot) for a kit
CHANGED = {
    'dome118.json': [('col',)],
    'esmershuttle.json': [('col',)],
    'esmershuttle_fly.json': [('col',)],
    'dress139_citadel.json': [('posterColumn', 'cloth')],
    'props138_citadel.json': [('cartBench', 'stone'), ('windowBox', 'stone')],
}
TRI_DL, CHROMA_TOL, FLAT_PCT, WEAK_PCT = 3, 0.04, 5, 15


def unb64(s, fmt):
    a = array.array(fmt)
    a.frombytes(base64.b64decode(s))
    return a


def luma(r, g, b):
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def shaded_pct(col, n, index=None):
    """The scan's rule (scan.js measure()): a triangle is shaded when its corners share a hue (r/(r+g+b), g/(r+g+b) within
    0.04) and their luma differs by >= 3."""
    L, cr, cg = [], [], []
    for v in range(n):
        r, g, b = col[3 * v], col[3 * v + 1], col[3 * v + 2]
        L.append(luma(r, g, b))
        s = (r + g + b) or 1
        cr.append(r / s)
        cg.append(g / s)
    T = (len(index) // 3) if index is not None else n // 3
    shade = 0
    for t in range(T):
        a, b, c = (index[3 * t], index[3 * t + 1], index[3 * t + 2]) if index is not None else (3 * t, 3 * t + 1, 3 * t + 2)
        d = max(L[a], L[b], L[c]) - min(L[a], L[b], L[c])
        dc = max(abs(cr[a] - cr[b]), abs(cr[a] - cr[c]), abs(cr[b] - cr[c]), abs(cg[a] - cg[b]), abs(cg[a] - cg[c]), abs(cg[b] - cg[c]))
        if dc <= CHROMA_TOL and d >= TRI_DL:
            shade += 1
    pct = round(100 * shade / max(1, T), 2)
    return pct, T, 'flat' if pct < FLAT_PCT else 'weak' if pct < WEAK_PCT else 'shaded'


def darkening(old, new):
    """(lighter, hue-changed, darkened) vertex counts. A vertex is a darkening when one factor k explains all three channels
    (|new - old * k| <= 0.5 + 1e-9 for each, k from the brightest channel)."""
    lighter = hue = dark = 0
    for v in range(len(old) // 3):
        o, n = old[3 * v:3 * v + 3], new[3 * v:3 * v + 3]
        if any(b > a for a, b in zip(o, n)):
            lighter += 1
        m = max(range(3), key=lambda c: o[c])
        if o[m] == 0:
            continue
        # (the factor lies in the rounding interval of the brightest channel; check one exists for all three)
        lo, hi = 0.0, 1.0
        for c in range(3):
            if o[c] == 0:
                if n[c] != 0:
                    lo, hi = 1, 0
                continue
            lo = max(lo, (n[c] - 0.5) / o[c])
            hi = min(hi, (n[c] + 0.5) / o[c])
        if lo > hi + 1e-9:
            hue += 1
        if n != o:
            dark += 1
    return lighter, hue, dark


DOOR = {'x': 1.1, 'y': 1.12, 'z': -3, 'r': 0.82}


def door_take(P, C8):
    """dome209.js's test, on the file's own positions (/2000) and colour bytes (zfight613's plate shift is not applied: it
    moves the perch's flagstones, far from the door)."""
    take = []
    for t in range(len(P) // 9):
        k = 9 * t
        cx = (P[k] + P[k + 3] + P[k + 6]) / 6000
        cy = (P[k + 1] + P[k + 4] + P[k + 7]) / 6000
        cz = (P[k + 2] + P[k + 5] + P[k + 8]) / 6000
        r, g = C8[k], C8[k + 1]
        if 1.0 < cx < 1.32 and cy > 0.31 and ((cy - DOOR['y']) ** 2 + (cz - DOOR['z']) ** 2) ** 0.5 < 0.95 and not (abs(r - g) < 12 and r > 165) and r >= 80:
            take.append(t)
    return take


def main():
    ok = True
    results = []
    for f, fields in CHANGED.items():
        newp = os.path.join(AODIR, f[:-5] + '_ao.json')
        if not os.path.exists(newp):
            print('-- %s: no _ao file (not written)' % f)
            continue
        ot = open(os.path.join(POLY, f), encoding='utf-8').read()
        nt = open(newp, encoding='utf-8').read()
        O, N = json.loads(ot), json.loads(nt)
        # 1. the text, the colours put back
        back = nt
        for fl in fields:
            if len(fl) == 1:
                if isinstance(O['col'], str):
                    back = back.replace('"col":"%s"' % N['col'], '"col":"%s"' % O['col'], 1)
                else:
                    back = back.replace('"col":[' + ','.join(map(str, N['col'])) + ']', '"col":[' + ','.join(map(str, O['col'])) + ']', 1)
            else:
                p, s = fl
                back = back.replace('"c":"%s"' % N['pieces'][p]['slots'][s]['c'], '"c":"%s"' % O['pieces'][p]['slots'][s]['c'], 1)
        same_text = back == ot
        # 2. the JSON with the colour fields blanked
        def blank(J):
            J = json.loads(json.dumps(J))
            for fl in fields:
                if len(fl) == 1:
                    J['col'] = None
                else:
                    J['pieces'][fl[0]]['slots'][fl[1]]['c'] = None
            return J
        same_json = blank(O) == blank(N)
        line = '%s -> %s: text identical but the colours: %s; JSON identical but the colours: %s; size %d -> %d bytes' % (f, os.path.basename(newp), same_text, same_json, len(ot.encode()), len(nt.encode()))
        print(line)
        ok &= same_text and same_json
        for fl in fields:
            if len(fl) == 1:
                if isinstance(O['col'], str):
                    oc, nc = list(unb64(O['col'], 'B')), list(unb64(N['col'], 'B'))
                    n, tris = O['n'], O['tris']
                else:
                    oc, nc = O['col'], N['col']
                    n, tris = len(O['pos']) // 3, O['tris']
                idx, name = None, f[:-5]
            else:
                p, s = fl
                So, Sn = O['pieces'][p]['slots'][s], N['pieces'][p]['slots'][s]
                oc, nc = list(unb64(So['c'], 'B')), list(unb64(Sn['c'], 'B'))
                n, idx, name, tris = So['n'], list(unb64(So['i'], 'H')), '%s.%s' % (p, s), O['pieces'][p]['tris']
            if oc == nc:
                print('   %-22s unchanged' % name)
                continue
            b = shaded_pct(oc, n, idx)
            a = shaded_pct(nc, n, idx)
            lighter, hue, dark = darkening(oc, nc)
            print('   %-22s tris %5d (file/piece %d -> %d)  shaded %6.2f %% (%s) -> %6.2f %% (%s)  vertices darkened %d of %d, lighter %d, hue changed %d' % (
                name, b[1], tris, (N['tris'] if len(fl) == 1 else N['pieces'][fl[0]]['tris']), b[0], b[2], a[0], a[2], dark, n, lighter, hue))
            ok &= lighter == 0 and hue == 0 and a[2] == 'shaded'
            results.append({'file': f, 'part': name, 'tris': b[1], 'before': b[0], 'after': a[0], 'darkened': dark, 'verts': n})
        if f == 'dome118.json':
            P = list(unb64(O['pos'], 'h'))
            t0 = door_take(P, list(unb64(O['col'], 'B')))
            t1 = door_take(P, list(unb64(N['col'], 'B')))
            print('   dome209 door slab: %d triangles before, %d after, the same set: %s' % (len(t0), len(t1), t0 == t1))
            ok &= t0 == t1
    print('ALL OK' if ok else 'PROBLEMS')
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
