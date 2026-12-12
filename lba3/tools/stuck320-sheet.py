#!/usr/bin/env python3
# STUCK-320: the before/after sheet of the pieces the wall rule moved or dropped, as tools/awning317-shots.mjs takes them
# with the views in tools/stuck320-views.json:
#   VIEWS="$(cat tools/stuck320-views.json)" OUT=captures/stuck-320/raw SERVE=1 TAG=before QS='&stuck320=old' node tools/awning317-shots.mjs
#   VIEWS="$(cat tools/stuck320-views.json)" OUT=captures/stuck-320/raw SERVE=1 TAG=after node tools/awning317-shots.mjs
#   python3 tools/stuck320-sheet.py            (captures/stuck-320/raw -> captures/stuck-320/sheet.jpg)
# One row per view: before (?stuck320=old) | after, each 480 x 270, a caption over each row (the views' own captions in
# the json, 9th field). Labelled: automated runtime only (SwiftShader).
import json, sys
from PIL import Image, ImageDraw, ImageFont

src = sys.argv[1] if len(sys.argv) > 1 else 'captures/stuck-320/raw'
out = sys.argv[2] if len(sys.argv) > 2 else 'captures/stuck-320/sheet.jpg'
ROWS = [(v[0], v[4]) for v in json.load(open('tools/stuck320-views.json'))]
W, H, CAP, GAP, HEAD = 480, 270, 22, 6, 34
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
    big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except OSError:
    font = big = ImageFont.load_default()
rows = []
for name, cap in ROWS:
    try:
        a = Image.open(f'{src}/before-{name}.jpg').convert('RGB').resize((W, H), Image.LANCZOS)
        b = Image.open(f'{src}/after-{name}.jpg').convert('RGB').resize((W, H), Image.LANCZOS)
    except FileNotFoundError:
        continue
    rows.append((cap, a, b))
sheet = Image.new('RGB', (W * 2 + GAP * 3, HEAD + len(rows) * (H + CAP + GAP) + GAP), '#202020')
d = ImageDraw.Draw(sheet)
d.text((GAP, 8), 'STUCK-320 pieces moved or dropped: before (?stuck320=old) | after. Automated runtime only (SwiftShader).', fill='#ffffff', font=big)
y = HEAD
for cap, a, b in rows:
    d.text((GAP, y + 4), cap, fill='#e0e0e0', font=font)
    sheet.paste(a, (GAP, y + CAP)); sheet.paste(b, (GAP * 2 + W, y + CAP))
    d.text((GAP + 6, y + CAP + 4), 'before', fill='#ffffff', font=font)
    d.text((GAP * 2 + W + 6, y + CAP + 4), 'after', fill='#ffffff', font=font)
    y += H + CAP + GAP
sheet.save(out, quality=80)
print('sheet', out, len(rows), 'rows')
