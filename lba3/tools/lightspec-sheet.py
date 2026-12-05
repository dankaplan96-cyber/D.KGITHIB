#!/usr/bin/env python3
"""LIGHTING-SPEC: a before/after sheet from tools/lightspec-shots.mjs's pictures and info-*.json.
   python3 tools/lightspec-sheet.py <shots dir> <out.png> <title> row[,row...]
   a row: <spot>-<preset>, e.g. office-high (its <spot>-<preset>-before.png and -after.png side by side)."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

D, OUT, TITLE, ROWS = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4].split(',')
TW, TH, PAD, HEAD = int(os.environ.get("TW", 640)), int(os.environ.get("TH", 360)), 8, 70
def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()
F, FS, FT = font(16), font(13), font(19)
info = {}
for tag in ('before', 'after'):
    p = os.path.join(D, f'info-{tag}.json')
    if os.path.exists(p): info.update(json.load(open(p))['res'])
W = PAD + 2 * (TW + PAD)
H = HEAD + len(ROWS) * (TH + 46 + PAD) + 40
S = Image.new('RGB', (W, H), (24, 24, 28))
d = ImageDraw.Draw(S)
d.text((PAD, 10), TITLE, fill=(240, 240, 240), font=FT)
d.text((PAD, 42), 'automated runtime only (SwiftShader, headless Chromium, 1280x720): the pictures show the look; counts are counts, no GPU time', fill=(200, 190, 150), font=FS)
y = HEAD
for r in ROWS:
    for i, tag in enumerate(('before', 'after')):
        p = os.path.join(D, f'{r}-{tag}.png')
        x = PAD + i * (TW + PAD)
        if os.path.exists(p):
            im = Image.open(p).convert('RGB').resize((TW, TH), Image.LANCZOS)
            S.paste(im, (x, y))
        k = info.get(f'{r}-{tag}', {})
        lab = f"{r}  {tag.upper()}  {os.environ.get('AFTER_LABEL', '(?light=new)') if tag == 'after' else os.environ.get('BEFORE_LABEL', '')}"
        d.text((x, y + TH + 3), lab, fill=(255, 220, 120) if tag == 'after' else (210, 210, 210), font=F)
        if k:
            n = f"draws {k.get('calls')} · {round(k.get('tris', 0) / 1000)}k tris · programs {k.get('programs')} ({len(k.get('newHere', []))} new here) · lamps lit {k.get('lampsLit')}/{k.get('lampSlots')}"
            d.text((x, y + TH + 23), n, fill=(170, 170, 170), font=FS)
    y += TH + 46 + PAD
S.save(OUT)
print('wrote', OUT, S.size)
