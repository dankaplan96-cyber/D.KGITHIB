#!/usr/bin/env python3
# EASEL-304 / EYES-304 / AWNING-304: the before/after sheet of tools/harbour304-fixes-shots.mjs's pictures.
# usage: python3 tools/harbour304-fixes-sheet.py [<shots dir> [<out.jpg>]]
#   rows of before | after (each 560 x 315; the face's row cropped to its middle), a caption over each row.
import sys
from PIL import Image, ImageDraw, ImageFont

src = sys.argv[1] if len(sys.argv) > 1 else 'captures/harbour-304/fixes'
out = sys.argv[2] if len(sys.argv) > 2 else 'captures/harbour-304/easel-eyes-sheet.jpg'
ROWS = [
    ('easel-sw', "EASEL-304  Nell's chalk list, play camera, Twinsen on the quay south-west of it (the pier side); enlarged round it", (370, 125, 690, 305)),
    ('easel-s', "EASEL-304  the same, Twinsen south of it (the open quay before Nell's stall); enlarged round it", (330, 125, 650, 305)),
    ('eyes-doran', 'EYES-304  Twinsen on his line in the talk with Doran (the harbour Grobo): his face, close', (240, 105, 720, 375)),
    ('awning-south', "AWNING-304  the south house's awning (pink and white), from the lane", None),
    ('awning-south-side', 'AWNING-304  the same, from the side (the teal post is the heat post, 0.45 m out)', None),
    ('awning-shop', "AWNING-304  the shop's awning (red and white), from the square (the people near it left out of the picture; the teal post is its heat post)", None),
]
W, H, CAP, GAP = 560, 315, 22, 6
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
    big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except OSError:
    font = big = ImageFont.load_default()
rows = []
for name, cap, crop in ROWS:
    try:
        a = Image.open(f'{src}/before-{name}.jpg').convert('RGB')
        b = Image.open(f'{src}/after-{name}.jpg').convert('RGB')
    except FileNotFoundError:
        continue
    if crop:
        a, b = a.crop(crop), b.crop(crop)
    rows.append((cap, a.resize((W, H)), b.resize((W, H))))
top = 2 * CAP + 4
sheet = Image.new('RGB', (2 * W + GAP, top + len(rows) * (CAP + H + GAP)), (24, 24, 24))
d = ImageDraw.Draw(sheet)
d.text((8, 4), 'HARBOUR-304 fixes: before (left, ?easel304=old&eyes304=old&awning304=old) | after (right)', fill=(235, 235, 235), font=big)
d.text((8, 4 + CAP), 'automated runtime only (SwiftShader); new game, Citadel; 960 x 540 captures', fill=(200, 200, 200), font=font)
y = top
for cap, a, b in rows:
    d.text((8, y + 3), cap, fill=(255, 220, 120), font=font)
    sheet.paste(a, (0, y + CAP)); sheet.paste(b, (W + GAP, y + CAP))
    y += CAP + H + GAP
sheet.save(out, quality=84, optimize=True)
print(out, sheet.size, len(rows), 'rows')
