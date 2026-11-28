# CHARS-175: lay the before/after pictures (tools/chars175-shots.mjs) out as captures/chars-175/sheet.png, one row per change:
# the row's title and numbers, the triangles of its looks before -> after, then each shot as BEFORE | AFTER at the same size.
#   python3 tools/chars175-sheet.py
import json
import os
import textwrap
from PIL import Image, ImageDraw, ImageFont

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'captures', 'chars-175')
META = json.load(open(os.path.join(D, 'shots.json')))
H_ROW, LABEL_W, PAD, BG = 300, 460, 14, (246, 244, 238)


def font(size, bold=False):
    for f in (('DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf'), 'Arial.ttf'):
        for d in ('/usr/share/fonts/truetype/dejavu/', '/usr/share/fonts/', ''):
            try:
                return ImageFont.truetype(d + f, size)
            except OSError:
                pass
    return ImageFont.load_default()


F_T, F_N, F_S, F_H = font(22, True), font(15), font(13), font(30, True)
LOOKS = {'quetch': ['gilbert', 'lharWoman', 'dallan', 'nell', 'farmerA'], 'bunny': ['mira', 'pippa', 'ilka', 'odile', 'magus'],
         'heads': ['farmerA', 'tarra', 'mira'], 'grobo': ['doran', 'hesk', 'bram', 'yorna'], 'joe': ['joe'],
         'arthur': ['arthur', 'arthur_a', 'arthur_b', 'arthur_c'], 'wannie': ['zmole1', 'zmole2', 'zmole1_h', 'zmole2_h'],
         'franco': ['nara', 'oku', 'clerk', 'keeper_b'], 'nara': ['nara'], 'citadel': ['mira', 'pippa', 'farmerB', 'weaver'],
         'keraooc': ['keraooc']}
rows = []
for r in META['rows']:
    pics = []
    for i in range(r['n']):
        pair = []
        for side in ('before', 'after'):
            f = os.path.join(D, '%s-%d-%s.png' % (r['id'], i, side))
            if os.path.exists(f):
                im = Image.open(f).convert('RGB')
                pair.append(im.resize((max(1, int(im.width * H_ROW / im.height)), H_ROW), Image.LANCZOS))
        if len(pair) == 2:
            pics.append(pair)
    if pics:
        rows.append((r, pics))
W = LABEL_W + max(sum(a.width + b.width + 3 * PAD for a, b in pics) for _, pics in rows) + PAD
HEAD = 92
sheet = Image.new('RGB', (W, HEAD + len(rows) * (H_ROW + 26 + PAD) + PAD), BG)
d = ImageDraw.Draw(sheet)
d.text((PAD, 14), 'CHARS-175: the character pass, before | after  (?chars175=<row>; Twinsen beside them for scale)', font=F_H, fill=(30, 30, 30))
d.text((PAD, 54), 'Automated runtime only (SwiftShader, headless Chromium): lookdev.html, the game\'s own models, rig and material, the same light before and after. Game camera = LBA2 exterior (43.6 deg, 13.4 m, 38 deg down).', font=F_N, fill=(90, 60, 30))
y = HEAD
for r, pics in rows:
    d.rectangle([0, y, W, y + H_ROW + 26], fill=(255, 255, 255) if rows.index((r, pics)) % 2 else (238, 236, 228))
    d.text((PAD, y + 8), r['title'], font=F_T, fill=(20, 20, 60))
    ty = y + 40
    for line in textwrap.wrap(r['note'], 52):
        d.text((PAD, ty), line, font=F_N, fill=(40, 40, 40)); ty += 19
    ty += 6
    d.text((PAD, ty), 'triangles (before -> after):', font=F_S, fill=(90, 90, 90)); ty += 17
    for n in LOOKS.get(r['id'], []):
        t = META['tris'].get(n, {})
        b, a = t.get('before', {}).get('t'), t.get('after', {}).get('t')
        hb, ha = t.get('before', {}).get('h'), t.get('after', {}).get('h')
        if a is None and b is None:
            continue
        s = '  %-10s %s -> %s   (%s -> %s m)' % (n, b if b is not None else 'new', a if a is not None else '-', hb if hb is not None else '-', ha if ha is not None else '-')
        d.text((PAD, ty), s, font=F_S, fill=(60, 60, 60)); ty += 16
    x = LABEL_W
    for a, b in pics:
        for im, lab in ((a, 'BEFORE'), (b, 'AFTER')):
            sheet.paste(im, (x, y + 22))
            d.text((x + 4, y + 3), lab, font=F_S, fill=(150, 30, 30) if lab == 'BEFORE' else (20, 110, 40))
            x += im.width + PAD
        x += PAD
    y += H_ROW + 26 + PAD
out = os.path.join(D, 'sheet.png')
sheet.save(out, optimize=True)
print(out, sheet.size)
