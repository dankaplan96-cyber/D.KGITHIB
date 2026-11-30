#!/usr/bin/env python3
"""LAMP-252: the before/after sheet from tools/lamp252-shots.mjs's pictures and info.json.
   python3 tools/lamp252-sheet.py <shots dir> <out.jpg> [preset]
   One row per place and hour: Twinsen in the lamp's pool (before | after), then out of it (before | after). Under each
   picture: draw calls, programs, the pool's real lights lit, the term's lamps, and the mean colour of a small patch on
   Twinsen's tunic (sRGB 0-255) — the light on him in and out of the pool."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

D, OUT = sys.argv[1], sys.argv[2]
Q = sys.argv[3] if len(sys.argv) > 3 else 'high'
TW, TH, PAD, HEAD, LAB = 480, 270, 6, 92, 44
def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()
F, FS, FT = font(14), font(12), font(19)
info = json.load(open(os.path.join(D, 'info.json')))
rows = []
for spot in ('grass', 'square', 'zeelich'):
    for sky in ('dusk', 'night'):
        if any(k.startswith(f'{spot}-{sky}-') for k in info): rows.append((spot, sky))
NAMES = {'grass': "Citadel: a blue-globe street lamp on the grass", 'square': "Citadel: the paved square by the well", 'zeelich': "Zeelich: the street where he arrives"}
W = PAD + 4 * (TW + PAD)
FOOT = os.environ.get('FOOT', '')   # (lines split by |: the route's counts, under the pictures; or a file: <shots dir>/foot.txt)
if not FOOT and os.path.exists(os.path.join(D, 'foot.txt')): FOOT = open(os.path.join(D, 'foot.txt')).read().strip()
H = HEAD + len(rows) * (TH + LAB + 22 + PAD) + 10 + (40 if FOOT else 0)
S = Image.new('RGB', (W, H), (22, 22, 26))
d = ImageDraw.Draw(S)
d.text((PAD, 8), f'LAMP-252: the lamps\' light, before (as now) and after (?lamp252=1) — preset {Q}, the play camera, Twinsen in and out of a pool', fill=(240, 240, 240), font=FT)
d.text((PAD, 36), 'automated runtime only (SwiftShader, headless Chromium, 1280x720): the pictures show the look; counts are counts, no GPU time', fill=(220, 200, 140), font=F)
d.text((PAD, 58), 'tunic = mean sRGB of a 9x9 patch on Twinsen\'s chest. The exact lamp of the user\'s photo could not be matched: the grass row is the Citadel blue-globe lamp nearest the start whose foot and pool are on terrain grass.', fill=(170, 170, 170), font=FS)
def tunic(img, at):
    if not at: return None
    w, h = img.size; x, y = int(at[0] * w), int(at[1] * h)
    px = [img.getpixel((min(w - 1, max(0, x + i)), min(h - 1, max(0, y + j)))) for i in range(-4, 5) for j in range(-4, 5)]
    return tuple(round(sum(p[c] for p in px) / len(px)) for c in range(3))
y = HEAD
for spot, sky in rows:
    d.text((PAD, y), f'{NAMES.get(spot, spot)} — {sky}', fill=(255, 225, 150), font=F)
    y += 22
    for i, (pos, tag) in enumerate((('in', 'before'), ('in', 'after'), ('out', 'before'), ('out', 'after'))):
        nm = f'{spot}-{sky}-{pos}-{Q}-{tag}'
        x = PAD + i * (TW + PAD)
        p = os.path.join(D, nm + '.png')
        k = info.get(nm, {})
        t = None
        if os.path.exists(p):
            im = Image.open(p).convert('RGB')
            t = tunic(im, k.get('tunicAt'))
            S.paste(im.resize((TW, TH), Image.LANCZOS), (x, y))
        d.text((x, y + TH + 2), f'{"IN" if pos == "in" else "OUT of"} the pool · {tag.upper()}', fill=(255, 210, 110) if tag == 'after' else (210, 210, 210), font=F)
        if k:
            d.text((x, y + TH + 21), f"draws {k.get('calls')} · real lamps {k.get('lampsLit')}/{k.get('lampSlots')} · term {k.get('term') if k.get('term') is not None else '-'} · tunic {t}", fill=(165, 165, 165), font=FS)
    y += TH + LAB + PAD
for i, line in enumerate(FOOT.split('|') if FOOT else []):
    d.text((PAD, y + 2 + i * 17), line, fill=(200, 200, 200), font=FS)
S.save(OUT, quality=88)
print('wrote', OUT, S.size)
