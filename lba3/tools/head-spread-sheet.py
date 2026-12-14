#!/usr/bin/env python3
# HEAD-SPREAD (row 357): the old | new sheet of tests/head-spread.mjs's pictures (SHOTS=<dir>).
# usage: python3 tools/head-spread-sheet.py [<shots dir> [<out.jpg>]]
#   one row per fixed person at their prop: ?headspread=old left, new right, 480 x 270 each, a caption over each row.
#   A case with no pair of pictures is left out. Labelled: automated runtime only (SwiftShader).
import sys
from PIL import Image, ImageDraw, ImageFont

src = sys.argv[1] if len(sys.argv) > 1 else 'captures/head-spread/raw'
out = sys.argv[2] if len(sys.argv) > 2 else 'captures/head-spread/sheet.jpg'
ROWS = [
    ('mrbazoo-baz_back', "Citadel, Mr Bazoo's shop: Mr Bazoo reaching to the fruit table (baz_back)"),
    ('rollo-rollo_ask', 'Citadel, the ticket office: Rollo at the counter (rollo_ask)'),
    ('il_zett-t0', "The Orchard's press house: Zett at the barrels"),
    ('pf_miner2-m2_mine', "The Platform: Delve at the mine's face (m2_mine)"),
    ('mb_bzzra-bz_great', 'Mosquibee: Bzzra at the great hive (bz_great)'),
    ('mb_bzzra-bz_hive', 'Mosquibee: Bzzra at a hive (bz_hive)'),
    ('mb_tend1-t1_bed', 'Mosquibee: a tender at the flower bed (t1_bed)'),
    ('mb_tend2-t2_bed', 'Mosquibee: the other tender at the flower bed (t2_bed)'),
    ('mrbazoo-baz_goods', "Open, not moved: Mr Bazoo setting down the goods (baz_goods); the bend is the pose, not the stop"),
    ('yorna-mark', "Open, not moved: Yorna at the telescope's lever; a post 13 cm in front of her"),
]
W, H, CAP, GAP, HEAD = 480, 270, 22, 6, 34
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
    big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except OSError:
    font = big = ImageFont.load_default()
rows = []
for name, cap in ROWS:
    try:
        a = Image.open(f'{src}/{name}-old.jpg').convert('RGB').resize((W, H), Image.LANCZOS)
        b = Image.open(f'{src}/{name}.jpg').convert('RGB').resize((W, H), Image.LANCZOS)
    except FileNotFoundError:
        continue
    rows.append((cap, a, b))
sheet = Image.new('RGB', (W * 2 + GAP * 3, HEAD + len(rows) * (H + CAP + GAP) + GAP), '#202020')
d = ImageDraw.Draw(sheet)
d.text((GAP, 8), 'HEAD-SPREAD: ?headspread=old (left) | new (right). Automated runtime only (SwiftShader).', fill='#ffffff', font=big)
y = HEAD
for cap, a, b in rows:
    d.text((GAP, y + 3), cap, fill='#e8e8e8', font=font)
    sheet.paste(a, (GAP, y + CAP))
    sheet.paste(b, (GAP * 2 + W, y + CAP))
    y += H + CAP + GAP
sheet.save(out, quality=85)
print(f'{out}: {len(rows)} rows')
