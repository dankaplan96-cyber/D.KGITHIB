#!/usr/bin/env python3
# WALL-306: the before/after sheet of tools/harbour306-shots.mjs's pictures (before: TAG=before QS='&wall306=old').
# usage: python3 tools/harbour306-sheet.py [<shots dir> [<out.jpg>]]
import sys
from PIL import Image, ImageDraw, ImageFont

src = sys.argv[1] if len(sys.argv) > 1 else 'captures/harbour-306'
out = sys.argv[2] if len(sys.argv) > 2 else 'captures/harbour-306/sheet.jpg'
ROWS = [
    (1, 'the platform\'s south face (z 44) from the bay, camera (-100, 5, 52)'),
    (2, 'the same face, low and along it, camera (-96, 2.5, 48)'),
    (3, 'the west inner corner, the quay\'s east face (x -107) on the left, camera (-103, 2.5, 47.5)'),
    (4, 'the east inner corner, the dome platform\'s face (x -91.3) on the right, camera (-95, 2.5, 47.5)'),
    (5, 'from the land: the coping and the FENCE-305 fence on it, camera (-101, 7, 40)'),
    (6, 'the west corner from above, camera (-104.5, 9, 46.5)'),
    (7, 'from the land, the west end over the quay (its wall top stands over the quay paving, as before), camera (-104, 4.5, 40.5)'),
    (8, 'not changed: the trading house ground\'s south face (z 51), a thin rock line at the water, camera (-85, 3, 58)'),
    (9, 'not changed: the quay\'s south face (z 54), camera (-112, 3, 61)'),
]
W, H, CAP, GAP = 560, 315, 22, 6
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
    big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except OSError:
    font = big = ImageFont.load_default()
rows = []
for i, cap in ROWS:
    try:
        a = Image.open(f'{src}/before-{i}.jpg').convert('RGB')
        b = Image.open(f'{src}/after-{i}.jpg').convert('RGB')
    except FileNotFoundError:
        continue
    rows.append((cap, a.resize((W, H)), b.resize((W, H))))
top = 2 * CAP + 4
sheet = Image.new('RGB', (2 * W + GAP, top + len(rows) * (CAP + H + GAP)), (24, 24, 24))
d = ImageDraw.Draw(sheet)
d.text((8, 4), 'WALL-306 harbour platform south sea wall: before (left, ?wall306=old) | after (right)', fill=(235, 235, 235), font=big)
d.text((8, 4 + CAP), 'automated runtime only (SwiftShader); new game, Citadel; cameras set by hand, HUD hidden; 1280 x 720 captures', fill=(200, 200, 200), font=font)
y = top
for cap, a, b in rows:
    d.text((8, y + 3), cap, fill=(235, 235, 235), font=font)
    y += CAP
    sheet.paste(a, (0, y)); sheet.paste(b, (W + GAP, y))
    y += H + GAP
sheet.save(out, quality=85)
print(out, sheet.size)
