#!/usr/bin/env python3
"""CHARS-168: the before/after sheet from tools/chars168-shots.mjs's pictures (docs/lba-maturity/CHARS-168.md).
   python3 tools/chars168-sheet.py <shots dir> <out.png>
   Each row: <shot>-before.png | <shot>-after.png, cropped round the people; the counts from info-*.json under it."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

D, OUT = sys.argv[1], sys.argv[2]
TW, TH, PAD, HEAD = 640, 400, 8, 78
# (shot, caption, crop box in the 1280x720 picture)
ROWS = [
    ('game-high', 'High, the play camera (Follow, Far): Twinsen from behind, the row of the cast', (300, 120, 980, 545)),
    ('talk-tz-high', 'High, a talk close-up: Twinsen and Zoe', (250, 120, 1030, 720)),
    ('face-tw-high', 'High, closer still: Twinsen (skin, the tunic\'s cloth; the jaw\'s facets)', (300, 0, 980, 720)),
    ('back-tw-high', 'High, Twinsen from behind, close: his hair keeps the old ramp (the lock: mean change 0.4 of 255)', (300, 0, 980, 720)),
    ('talk-r1-high', 'High, a talk close-up: a Quetch woman, a Grobo (Doran), a Rabbibunny (Mira)', (150, 60, 1130, 720)),
    ('talk-r2-high', 'High, a talk close-up: a Franco (Nara) and a Wannie', (200, 60, 1080, 720)),
    ('face-lw-high', 'High, three-quarter: the Quetch woman (her dress\'s sheen; the cheek)', (300, 0, 980, 720)),
    ('game-low', 'Low, the play camera (no grain at Low; the matte ramp is the same)', (300, 120, 980, 545)),
    ('talk-tz-low', 'Low, the talk close-up: Twinsen and Zoe', (250, 120, 1030, 720)),
]
def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()
F, FS, FT = font(15), font(13), font(19)
info = {}
for tag in ('before', 'after'):
    p = os.path.join(D, f'info-{tag}.json')
    if os.path.exists(p): info[tag] = json.load(open(p))['res']
W = PAD + 2 * (TW + PAD)
H = HEAD + len(ROWS) * (TH + 44 + PAD) + 10
S = Image.new('RGB', (W, H), (24, 24, 28))
d = ImageDraw.Draw(S)
d.text((PAD, 8), 'CHARS-168: less plastic (P168), smoother in close-ups (P169)  -  BEFORE (the game now) | AFTER (?chars168=new)', fill=(240, 240, 240), font=FT)
d.text((PAD, 38), 'automated runtime only (SwiftShader, headless Chromium, 1280x720); the game\'s own renderer at Citadel\'s square, noon. Nobody has played it.', fill=(220, 200, 140), font=FS)
d.text((PAD, 56), 'Talk close-ups: the game\'s FOV set by hand on the faces (the talk shot\'s distance range); counts are one frame\'s, no GPU time.', fill=(200, 190, 150), font=FS)
y = HEAD
for shot, cap, box in ROWS:
    d.text((PAD, y), cap, fill=(235, 235, 235), font=F)
    y += 22
    for i, tag in enumerate(('before', 'after')):
        p = os.path.join(D, f'{shot}-{tag}.png')
        x = PAD + i * (TW + PAD)
        if os.path.exists(p):
            im = Image.open(p).convert('RGB').crop(box)
            im.thumbnail((TW, TH))
            S.paste(im, (x + (TW - im.width) // 2, y))
        r = info.get(tag, {}).get(shot)
        lab = tag.upper() + (f"   draws {r['calls']}, tris {r['tris']:,}, programs {r['programs']}" if r else '')
        d.text((x + 4, y + TH + 2), lab, fill=(190, 200, 210), font=FS)
    y += TH + 22 + PAD
S.save(OUT)
print('sheet', OUT, S.size)
