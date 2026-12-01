#!/usr/bin/env python3
"""LAMPS-272: the before/after sheet from tools/lamps272-shots.mjs's pictures and info.json.
   python3 tools/lamps272-sheet.py <shots dir> <out.jpg> [preset]
   One row per place and hour: a long street from the play camera, before (?lamps272=old: the near lamps' light only)
   and after (the far pools too). Under each picture: draw calls, triangles, programs, the term's lamps, the lamps
   lit by a far pool."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

D, OUT = sys.argv[1], sys.argv[2]
Q = sys.argv[3] if len(sys.argv) > 3 else 'medium'
TW, TH, PAD, HEAD, LAB = 640, 360, 6, 70, 44
def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()
F, FS, FT = font(14), font(12), font(19)
info = json.load(open(os.path.join(D, 'info.json')))
rows = [(p, s) for p in ('zeelich', 'citadel') for s in ('dusk', 'night') if f'{p}-{s}-{Q}-before' in info or f'{p}-{s}-{Q}-after' in info]
NAMES = {'zeelich': 'Zeelich: the longest lamp-lined street', 'citadel': 'Citadel: the longest lamp-lined street'}
W = PAD + 2 * (TW + PAD)
FOOT = os.environ.get('FOOT', '')
H = HEAD + len(rows) * (TH + LAB + 22 + PAD) + 10 + (18 * len(FOOT.split('|')) if FOOT else 0)
S = Image.new('RGB', (W, H), (22, 22, 26))
d = ImageDraw.Draw(S)
d.text((PAD, 8), f'LAMPS-272: every street lamp lights its ground from dusk — before (?lamps272=old) | after — preset {Q}', fill=(240, 240, 240), font=FT)
d.text((PAD, 36), 'automated runtime only (SwiftShader, headless Chromium, 1280x720), the play camera behind Twinsen looking down the street; counts are counts, no GPU time', fill=(220, 200, 140), font=FS)
y = HEAD
for place, sky in rows:
    d.text((PAD, y), f'{NAMES.get(place, place)} — {sky}', fill=(255, 225, 150), font=F)
    y += 22
    for i, tag in enumerate(('before', 'after')):
        nm = f'{place}-{sky}-{Q}-{tag}'
        x = PAD + i * (TW + PAD)
        p = os.path.join(D, nm + '.png')
        k = info.get(nm, {})
        if os.path.exists(p): S.paste(Image.open(p).convert('RGB').resize((TW, TH), Image.LANCZOS), (x, y))
        d.text((x, y + TH + 2), tag.upper() + (' (lamps272=old)' if tag == 'before' else ' (default)'), fill=(255, 210, 110) if tag == 'after' else (210, 210, 210), font=F)
        if k:
            d.text((x, y + TH + 21), f"draws {k.get('calls')} · tris {k.get('tris')} · programs {k.get('programs')} · term lamps {k.get('term')} · far-pool lamps {k.get('far')}/{k.get('sites') or '-'}", fill=(165, 165, 165), font=FS)
    y += TH + LAB + PAD
for i, line in enumerate(FOOT.split('|') if FOOT else []):
    d.text((PAD, y + 2 + i * 17), line, fill=(200, 200, 200), font=FS)
S.save(OUT, quality=86)
print('wrote', OUT, S.size)
