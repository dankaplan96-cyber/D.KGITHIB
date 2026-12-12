#!/usr/bin/env python3
"""LAMPS-272: the before/after sheet from tools/lamps272-shots.mjs's pictures and info.json.
   python3 tools/lamps272-sheet.py <shots dir> <out.jpg> [preset]
   One row per place and hour: a long street, before (?lamps272=old: the near lamps' light only) and after (the far
   pools too), from the play camera and (WIDE=1 shots) from a review camera down the street in the same frame. Under
   the play camera's pictures: draw calls, triangles, the term's lamps, the lamps lit by a far pool. FOOT: lines (|)."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

D, OUT = sys.argv[1], sys.argv[2]
Q = sys.argv[3] if len(sys.argv) > 3 else 'medium'
TW, TH, PAD, HEAD, LAB = 480, 270, 6, 70, 44
def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()
F, FS, FT = font(14), font(12), font(19)
info = json.load(open(os.path.join(D, 'info.json')))
rows = [(p, s) for p in ('zeelich', 'citadel') for s in ('dusk', 'night') if f'{p}-{s}-{Q}-before' in info or f'{p}-{s}-{Q}-after' in info]
NAMES = {'zeelich': 'Zeelich: the street with the most lamps ahead (27 within 90 m)', 'citadel': 'Citadel: the town-to-harbour walk (few lamps in view: at Medium the near set already holds most of them)'}
COLS = [(t, v) for v in ('', '-wide') for t in ('before', 'after')]
W = PAD + len(COLS) * (TW + PAD)
FOOT = os.environ.get('FOOT', '')   # (or <shots dir>/foot.txt)
if not FOOT and os.path.exists(os.path.join(D, 'foot.txt')): FOOT = open(os.path.join(D, 'foot.txt')).read().strip()
H = HEAD + len(rows) * (TH + LAB + 22 + PAD) + 10 + (18 * len(FOOT.split('|')) if FOOT else 0)
S = Image.new('RGB', (W, H), (22, 22, 26))
d = ImageDraw.Draw(S)
d.text((PAD, 8), f'LAMPS-272: every street lamp lights its ground from dusk — before (?lamps272=old) | after (default) — preset {Q}', fill=(240, 240, 240), font=FT)
d.text((PAD, 36), 'automated runtime only (SwiftShader, headless Chromium, 1280x720). Left pair: the play camera behind Twinsen looking down the street; right pair: a review camera 9 m behind, 6 m up, looking 35 m ahead (same frame)', fill=(220, 200, 140), font=FS)
y = HEAD
for place, sky in rows:
    d.text((PAD, y), f'{NAMES.get(place, place)} — {sky}', fill=(255, 225, 150), font=F)
    y += 22
    for i, (tag, view) in enumerate(COLS):
        nm = f'{place}-{sky}-{Q}-{tag}' + view
        x = PAD + i * (TW + PAD)
        p = os.path.join(D, nm + '.png')
        k = info.get(f'{place}-{sky}-{Q}-{tag}', {}) if not view else {}
        if os.path.exists(p): S.paste(Image.open(p).convert('RGB').resize((TW, TH), Image.LANCZOS), (x, y))
        d.text((x, y + TH + 2), tag.upper() + (' (lamps272=old)' if tag == 'before' else ' (default)') + (' · review camera' if view else ' · play camera'), fill=(255, 210, 110) if tag == 'after' else (210, 210, 210), font=F)
        if k:
            d.text((x, y + TH + 21), f"draws {k.get('calls')} · tris {k.get('tris')} · term {k.get('term')} · far pools {k.get('far')}/{k.get('sites') or '-'}", fill=(165, 165, 165), font=FS)
    y += TH + LAB + PAD
for i, line in enumerate(FOOT.split('|') if FOOT else []):
    d.text((PAD, y + 2 + i * 17), line, fill=(200, 200, 200), font=FS)
S.save(OUT, quality=86)
print('wrote', OUT, S.size)
