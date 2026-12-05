#!/usr/bin/env python3
# SIGNFACE-512 / POLE-512: the before/after sheet of tools/signface512-shots.mjs's pictures.
# usage: python3 tools/signface512-sheet.py [<shots dir> [<out.jpg>]]
#   one row per view: before (?signface512=old&pole512=old) | after, each 480 x 270, a caption over each row. Views with
#   no pictures are left out. Labelled: automated runtime only (SwiftShader).
import sys, os
from PIL import Image, ImageDraw, ImageFont

src = sys.argv[1] if len(sys.argv) > 1 else 'captures/signface-512/raw'
out = sys.argv[2] if len(sys.argv) > 2 else 'captures/signface-512/sheet.jpg'
ROWS = [
    ('ferry-pier', "Citadel, the FERRY board from the pier, where the ferry lands (P-E: its back was all the quay saw)"),
    ('zport-bridge', "Zeelich, the spaceport board from the terminal's bridge, the first view on arrival (P-E)"),
    ('square-steps', "Citadel, the square's notice board from the steps down from the plateau (P-E)"),
    ('baggage-hall', "Citadel baggage hall, the notice board on the stair's side (P-E: its cork faced the stair)"),
    ('pole-stall', "P-F: a pole under a cover (see SIGNFACE-512.md)"),
]
W, H, CAP, GAP, HEAD = 480, 270, 22, 6, 34
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
    big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except OSError:
    font = big = ImageFont.load_default()
rows = []
for name, cap in ROWS:
    a, b = os.path.join(src, 'before', name + '.png'), os.path.join(src, 'after', name + '.png')
    if os.path.exists(a) and os.path.exists(b):
        rows.append((cap, Image.open(a).convert('RGB').resize((W, H)), Image.open(b).convert('RGB').resize((W, H))))
sheet = Image.new('RGB', (W * 2 + GAP * 3, HEAD + len(rows) * (CAP + H + GAP) + GAP), (24, 24, 28))
d = ImageDraw.Draw(sheet)
d.text((GAP, 8), 'SIGNFACE-512: before (?signface512=old) | after (default). Play camera. Automated runtime only (SwiftShader).', fill=(240, 230, 200), font=big)
y = HEAD
for cap, a, b in rows:
    d.text((GAP, y + 4), cap, fill=(220, 220, 220), font=font)
    sheet.paste(a, (GAP, y + CAP)); sheet.paste(b, (GAP * 2 + W, y + CAP))
    d.text((GAP + 6, y + CAP + 6), 'BEFORE', fill=(255, 120, 100), font=big)
    d.text((GAP * 2 + W + 6, y + CAP + 6), 'AFTER', fill=(120, 230, 140), font=big)
    y += CAP + H + GAP
os.makedirs(os.path.dirname(out), exist_ok=True)
sheet.save(out, quality=86)
print('sheet', out, len(rows), 'rows')
