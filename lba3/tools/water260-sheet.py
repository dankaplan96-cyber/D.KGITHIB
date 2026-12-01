#!/usr/bin/env python3
"""WATER-260: the before/after sheet from tools/water260-shots.mjs's pictures and info-*.json.
   python3 tools/water260-sheet.py <shots dir> <out.jpg> [view,view,...]
   Each row: <view>-before.png and <view>-after.png side by side, with the frame's counts under them."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

D, OUT = sys.argv[1], sys.argv[2]
ROWS = (sys.argv[3] if len(sys.argv) > 3 else 'harbour,beach,fish,sunset,night,night-beach,rain').split(',')
NAMES = {'harbour': 'the harbour pier by day (Far)', 'beach': 'the bay: beach and shallows (Far)', 'fish': 'the bay\'s shallows close (Near): a school',
         'sunset': 'sunset from the pier (Near)', 'night': 'night, the quay westward (Near)', 'night-beach': 'night, the bay (Near)', 'rain': 'the harbour in the rain (Far)'}
TW, TH, PAD, HEAD = int(os.environ.get('TW', 600)), int(os.environ.get('TH', 338)), 8, 74
def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()
F, FS, FT = font(15), font(12), font(19)
info = {}
for tag in ('before', 'after'):
    p = os.path.join(D, f'info-{tag}.json')
    if os.path.exists(p): info.update(json.load(open(p))['res'])
W = PAD + 2 * (TW + PAD)
H = HEAD + len(ROWS) * (TH + 44 + PAD) + 10
S = Image.new('RGB', (W, H), (24, 24, 28))
d = ImageDraw.Draw(S)
d.text((PAD, 10), 'WATER-260: Citadel\'s sea, before (today) | after (?water260=1), High, 1280x720, the play camera', fill=(240, 240, 240), font=FT)
d.text((PAD, 40), 'automated runtime only (SwiftShader, headless Chromium): the pictures show the look; counts are one frame\'s; no GPU time', fill=(220, 200, 140), font=FS)
y = HEAD
for r in ROWS:
    for i, tag in enumerate(('before', 'after')):
        p = os.path.join(D, f'{r}-{tag}.png')
        x = PAD + i * (TW + PAD)
        if os.path.exists(p):
            S.paste(Image.open(p).convert('RGB').resize((TW, TH), Image.LANCZOS), (x, y))
        k = info.get(f'{r}-high-{tag}', {})
        d.text((x, y + TH + 3), f"{NAMES.get(r, r)}  -  {tag.upper()}", fill=(255, 220, 120) if tag == 'after' else (210, 210, 210), font=F)
        if k:
            d.text((x, y + TH + 23), f"draws {k.get('calls')}  ·  {round(k.get('tris', 0) / 1000)}k tris  ·  programs {k.get('programs')}  ·  textures {k.get('textures')}  ·  fish schools drawn {k.get('fish', 0)}", fill=(170, 170, 170), font=FS)
    y += TH + 44 + PAD
if os.environ.get('NOTE'): d.text((PAD, 56), os.environ['NOTE'], fill=(200, 200, 200), font=FS)
S.save(OUT, quality=86, optimize=True)
print('wrote', OUT, S.size)
