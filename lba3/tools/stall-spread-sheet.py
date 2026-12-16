#!/usr/bin/env python3
# STALL-SPREAD (row 355): the before/after sheet of tests/stall-spread.mjs's pictures (1280x720, the play camera, Twinsen
# walked up beside the counter's front-left corner).
# usage: python3 tools/stall-spread-sheet.py [<captures dir> [<out.jpg>]]
#   one row per place: before (?stallspread=old) | after, each 640 x 360, a caption over each row. Rows with no pictures
#   are left out. Labelled: automated runtime only (SwiftShader).
import sys
from PIL import Image, ImageDraw, ImageFont

src = sys.argv[1] if len(sys.argv) > 1 else 'captures/stall-spread'
out = sys.argv[2] if len(sys.argv) > 2 else 'captures/stall-spread/sheet.jpg'
ROWS = [
    ('ch17-stall', "Principal Island, chapter 17's stall (Ondine and Grumm behind it): before (?stallspread=old) | after"),
    ('ch17-stall-talk', "Principal Island, chapter 17's stall: talking to Grumm behind the counter (the talk camera, 1 s in): before | after"),
    ('market-bread', "Principal Island, the market's bread stall (the baker behind it): before | after"),
    ('market-bread-talk', "Principal Island, the bread stall: talking to the baker (the talk camera, 1 s in): before | after"),
    ('fest-stall-west', "Principal Island, chapter 18's celebration stall (west): before | after"),
    ('Ballastra-hatch', "Ballastra, the customs hut's hatch, walked up to: before | after"),
    ('Kesh-porch', "Desert Island, Kesh's cool room porch: before | after"),
]
W, H, CAP, GAP, HEAD = 640, 360, 22, 6, 34
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
    big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except OSError:
    font = big = ImageFont.load_default()
rows = []
for name, cap in ROWS:
    try:
        a = Image.open(f'{src}/{name}-old.png').convert('RGB').resize((W, H), Image.LANCZOS)
        b = Image.open(f'{src}/{name}-new.png').convert('RGB').resize((W, H), Image.LANCZOS)
    except FileNotFoundError:
        continue
    rows.append((cap, a, b))
sheet = Image.new('RGB', (W * 2 + GAP * 3, HEAD + len(rows) * (H + CAP + GAP) + GAP), '#202020')
d = ImageDraw.Draw(sheet)
d.text((GAP, 8), "STALL-SPREAD (row 355): before | after. Automated runtime only (SwiftShader).", fill='#ffffff', font=big)
y = HEAD
for cap, a, b in rows:
    d.text((GAP, y + 3), cap, fill='#e8e8e8', font=font)
    sheet.paste(a, (GAP, y + CAP)); sheet.paste(b, (GAP * 2 + W, y + CAP))
    y += H + CAP + GAP
sheet.save(out, quality=88)
print(out, sheet.size, len(rows), 'rows')
