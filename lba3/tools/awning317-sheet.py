#!/usr/bin/env python3
# AWNING-317: the before/after sheet of tools/awning317-shots.mjs's pictures.
# usage: python3 tools/awning317-sheet.py [<shots dir> [<out.jpg>]]
#   one row per view: before (?awning317=old) | after, each 480 x 270, a caption over each row. Views with no pictures
#   are left out. Labelled: automated runtime only (SwiftShader).
import sys
from PIL import Image, ImageDraw, ImageFont

src = sys.argv[1] if len(sys.argv) > 1 else 'captures/awning-317/raw'
out = sys.argv[2] if len(sys.argv) > 2 else 'captures/awning-317/sheet.jpg'
ROWS = [
    ('photo-play', "Citadel, the south house from its east corner by the signpost (the tester's photo, 2.12): play camera, Follow far"),
    ('south-play', 'Citadel, the south house: play camera, Follow far'),
    ('south-close', "Citadel, the south house's west corner: close"),
    ('shop-play', 'Citadel, the shop from the square: play camera, Follow far'),
    ('shop-close', "Citadel, the shop's north corner and the globe sign: close"),
    ('pippa-close', "Citadel, Pippa's fruit stall: its posts under the canvas, close"),
    ('sign-close', 'Citadel, the Bug St. sign: close'),
    ('kesh-play', "Kesh, a house's door awning: play camera, Follow far"),
    ('kesh-close', "Kesh, the same awning's pole: close"),
    ('kstall-close', "Kesh, the plaza's market stall: close"),
    ('porch-close', "Kesh, the cool room's porch: close"),
    ('post-close', "the desert's research post, a cabin's awning: close"),
    ('tarp-close', "the desert camp's tarp: close"),
    ('zstall-close', "Zeelich, the plaza's stall: close"),
    ('ostall-close', 'Otringal, a market stall: close'),
    ('banner-close', "Otringal, a banner pole's crossbar: close"),
    ('bstall-close', "Ballastra's arches, a stall: close"),
    ('obs-close', "Hamalayi, the observatory's door canopy: close"),
    ('shed-back', "Hamalayi, a woodshed in Lhar: its back wall under the roof, close"),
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
        a = Image.open(f'{src}/before-{name}.jpg').convert('RGB').resize((W, H), Image.LANCZOS)
        b = Image.open(f'{src}/after-{name}.jpg').convert('RGB').resize((W, H), Image.LANCZOS)
    except FileNotFoundError:
        continue
    rows.append((cap, a, b))
sheet = Image.new('RGB', (W * 2 + GAP * 3, HEAD + len(rows) * (H + CAP + GAP) + GAP), '#202020')
d = ImageDraw.Draw(sheet)
d.text((GAP, 8), 'AWNING-317 pole and post fittings: before (?awning317=old) | after. Automated runtime only (SwiftShader).', fill='#ffffff', font=big)
y = HEAD
for cap, a, b in rows:
    d.text((GAP, y + 4), cap, fill='#e0e0e0', font=font)
    sheet.paste(a, (GAP, y + CAP)); sheet.paste(b, (GAP * 2 + W, y + CAP))
    d.text((GAP + 6, y + CAP + 4), 'before', fill='#ffffff', font=font)
    d.text((GAP * 2 + W + 6, y + CAP + 4), 'after', fill='#ffffff', font=font)
    y += H + CAP + GAP
sheet.save(out, quality=80)
print('sheet', out, len(rows), 'rows')
