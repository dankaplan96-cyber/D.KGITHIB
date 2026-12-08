# CLUTTER-613: one contact sheet an area from tests/clutter613.mjs's pictures. Run from lba3/:
#   python3 tools/clutter613-sheet.py <area> [<area> ...]        -> captures/clutter613/<area>/sheet.jpg
#       (the area from above with the spots numbered, then each pictured spot: the play camera | a nearer look, the
#        finding's piece outlined red, the others yellow); also tiles/page-N.jpg, the same in pages of 6 spots
#   python3 tools/clutter613-sheet.py fixes <fixes.json> [<area> ...]  -> captures/clutter613/<area>/fixes.jpg
#       (each fixed spot before (?clutter613=old) | after, the play camera and the nearer look)
# Evidence: automated runtime only (SwiftShader). The pictures are judged by the agent, not by a person.
import json, os, sys, textwrap
from PIL import Image, ImageDraw, ImageFont
ROOT = os.environ.get('OUT', 'captures/clutter613')
def font(n):
    try: return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', n)
    except Exception: return ImageFont.load_default()
F, FB, FS = font(13), font(22), font(11)
W, H, PAD, LAB = 480, 270, 6, 34
BG, INK = '#14161a', '#e8e0c8'

def tile(p):
    try: return Image.open(p).convert('RGB').resize((W, H))
    except Exception: return Image.new('RGB', (W, H), '#402020')

def spot_rows(D, spots, dirn):
    rows = (len(spots) + 1) // 2
    S = Image.new('RGB', (PAD + 4 * (W + PAD), max(1, rows) * (H + LAB + PAD)), BG); d = ImageDraw.Draw(S)
    for i, s in enumerate(spots):
        x0 = PAD + (i % 2) * 2 * (W + PAD); y = (i // 2) * (H + LAB + PAD)
        f = s['findings']; txt = f"#{s['n']} ({s['x']}, {s['z']}) " + '; '.join(sorted(set(q['type'] for q in f))) + ': ' + f[0]['what'] + (f" (+{len(f) - 1} more)" if len(f) > 1 else '')
        for k, line in enumerate(textwrap.wrap(txt, 150)[:2]): d.text((x0, y + 2 + k * 15), line, fill=INK, font=F)
        for k, v in enumerate(['play', 'close']): S.paste(tile(f"{dirn}/s{s['n']}-{v}.jpg"), (x0 + k * (W + PAD), y + LAB))
    return S

def overview(D, dirn, head):
    ovs = D.get('overviews') or []
    full = PAD + 4 * (W + PAD)
    if not ovs: return None
    one = len(ovs) == 1; cols = 1 if one else 3; tw = (full - 2 * PAD) if one else (full - PAD) // 3 - PAD
    tiles = []
    for i, ov in enumerate(ovs):
        try: O = Image.open(f'{dirn}/ov{i + 1}.jpg').convert('RGB')
        except Exception: continue
        sc = min(tw / O.width, (820 if one else 1e9) / O.height); O = O.resize((int(O.width * sc), int(O.height * sc)))
        d = ImageDraw.Draw(O); kx = O.width / (ov.get('size') or [960, 540])[0]
        for n, p in zip(ov.get('ns') or [], ov.get('px') or []):
            if p[0] is None or p[1] is None: continue
            x, y = p[0] * kx, p[1] * kx
            d.ellipse((x - 5, y - 5, x + 5, y + 5), outline='#ff3030', width=2)
            d.text((x + 6, y - 14), str(n), fill='#ffff40', font=FB, stroke_width=2, stroke_fill='#000000')
        b = ov['box']
        if not one: d.text((4, 2), f"{chr(65 + i % 26)}{i // 26 or ''}  x {b[0]:.0f}..{b[2]:.0f}  z {b[1]:.0f}..{b[3]:.0f}", fill='#ffffff', font=F, stroke_width=2, stroke_fill='#000000')
        tiles.append(O)
    if not tiles: return None
    th = max(t.height for t in tiles); rows = (len(tiles) + cols - 1) // cols
    S = Image.new('RGB', (full, 40 + rows * (th + PAD)), BG); dd = ImageDraw.Draw(S)
    for k, line in enumerate(textwrap.wrap(head, 300)[:2]): dd.text((PAD, 4 + k * 16), line, fill=INK, font=F)
    for i, t in enumerate(tiles): S.paste(t, (PAD + (i % cols) * (tw + PAD), 40 + (i // cols) * (th + PAD)))
    return S

def stack(parts):
    parts = [p for p in parts if p is not None]
    S = Image.new('RGB', (max(p.width for p in parts), sum(p.height for p in parts)), BG); y = 0
    for p in parts: S.paste(p, (0, y)); y += p.height
    return S

def area_sheet(a):
    D = json.load(open(f'{ROOT}/{a}.json')); dirn = f'{ROOT}/{a}/tiles'
    c = D['counts']; shown = [s for s in D['spots'] if s.get('pictured')]
    head = (f"CLUTTER-613, {a}{' (' + D['query'] + ')' if D.get('query') else ''}: {c['props']} props, {c['findings']} findings in {c['spots']} spots ({len(shown)} pictured, worst first). "
            f"From above (north up), then each spot: the play camera | a nearer look (red: the finding's piece, yellow: the others). Automated runtime only (SwiftShader); judged by the agent, not a person.")
    ov = overview(D, dirn, head)
    S = stack([ov, spot_rows(D, shown, dirn)] if shown else [ov])
    S.save(f'{ROOT}/{a}/sheet.jpg', quality=72); print(f'{ROOT}/{a}/sheet.jpg', S.size)
    n = 0
    if ov is not None:
        if ov.height <= 1300: n += 1; ov.save(f'{dirn}/page-{n}.jpg', quality=80)
        else:
            ovs = D['overviews']
            for k in range(0, len(ovs), 9):
                D2 = dict(D); D2['overviews'] = ovs[k:k + 9]
                # (the tiles keep their own numbers: read by file name)
                tmp = []
                for j in range(len(D2['overviews'])): tmp.append(f'{dirn}/ov{k + j + 1}.jpg')
                P = overview_part(D2, tmp, head, k); n += 1; P.save(f'{dirn}/page-{n}.jpg', quality=80)
    for k in range(0, len(shown), 6):
        n += 1; spot_rows(D, shown[k:k + 6], dirn).save(f'{dirn}/page-{n}.jpg', quality=80)
    print(a, 'pages', n)

def overview_part(D, files, head, k0):
    full = PAD + 4 * (W + PAD); tw = (full - PAD) // 3 - PAD; tiles = []
    for i, (ov, f) in enumerate(zip(D['overviews'], files)):
        O = Image.open(f).convert('RGB'); sc = tw / O.width; O = O.resize((int(O.width * sc), int(O.height * sc)))
        d = ImageDraw.Draw(O); kx = O.width / (ov.get('size') or [960, 540])[0]
        for n, p in zip(ov.get('ns') or [], ov.get('px') or []):
            if p[0] is None or p[1] is None: continue
            x, y = p[0] * kx, p[1] * kx
            d.ellipse((x - 5, y - 5, x + 5, y + 5), outline='#ff3030', width=2)
            d.text((x + 6, y - 14), str(n), fill='#ffff40', font=FB, stroke_width=2, stroke_fill='#000000')
        b = ov['box']; j = k0 + i
        d.text((4, 2), f"{chr(65 + j % 26)}{j // 26 or ''}  x {b[0]:.0f}..{b[2]:.0f}  z {b[1]:.0f}..{b[3]:.0f}", fill='#ffffff', font=F, stroke_width=2, stroke_fill='#000000')
        tiles.append(O)
    th = max(t.height for t in tiles); rows = (len(tiles) + 2) // 3
    S = Image.new('RGB', (full, 24 + rows * (th + PAD)), BG); dd = ImageDraw.Draw(S)
    dd.text((PAD, 4), head[:200], fill=INK, font=F)
    for i, t in enumerate(tiles): S.paste(t, (PAD + (i % 3) * (tw + PAD), 24 + (i // 3) * (th + PAD)))
    return S

def fixes_sheet(file, only):
    L = json.load(open(file)); by = {}
    for s in L: by.setdefault(s['area'], []).append(s)
    for a, spots in by.items():
        if only and a not in only: continue
        dirn = f'{ROOT}/{a}/tiles'; LB = 34
        S = Image.new('RGB', (PAD + 4 * (W + PAD), 26 + len(spots) * (H + LB + PAD)), BG); d = ImageDraw.Draw(S)
        d.text((PAD, 6), f'CLUTTER-613 fixes, {a}: before (?clutter613=old) play | near, after play | near. Automated runtime only (SwiftShader); judged by the agent, not a person.', fill=INK, font=F)
        for i, s in enumerate(spots):
            y = 26 + i * (H + LB + PAD)
            for k, line in enumerate(textwrap.wrap(f"#{s['n']} ({s['x']}, {s['z']}) {s.get('what', '')}", 300)[:2]): d.text((PAD, y + 2 + k * 15), line, fill=INK, font=F)
            for k, (t, v) in enumerate([('before', 'play'), ('before', 'close'), ('after', 'play'), ('after', 'close')]):
                S.paste(tile(f"{dirn}/fix{s['n']}-{t}-{v}.jpg"), (PAD + k * (W + PAD), y + LB))
                d.text((PAD + k * (W + PAD) + 4, y + LB + 2), t, fill='#ffff40', font=F, stroke_width=2, stroke_fill='#000000')
        S.save(f'{ROOT}/{a}/fixes.jpg', quality=76); print(f'{ROOT}/{a}/fixes.jpg', S.size)

if len(sys.argv) > 2 and sys.argv[1] == 'fixes': fixes_sheet(sys.argv[2], sys.argv[3:])
else:
    for a in sys.argv[1:]: area_sheet(a)
