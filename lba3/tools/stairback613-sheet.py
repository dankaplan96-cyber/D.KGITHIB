#!/usr/bin/env python3
# STAIRBACK-613: the before/after sheet of Zeelich's Cistern Rise, from tools/stairback613-shots.mjs's pictures:
#   SERVE=1 node tools/stairback613-shots.mjs ; python3 tools/stairback613-sheet.py
# Three rows (0.8 s, the same moment seen from the south-west as in the video frame, and 2.5 s after he walks into the flight's back from the terrace's west end): before
# (?stairback613=old) | after, each 480 x 270, scale 1. Labelled: automated runtime only (SwiftShader).
import json
from PIL import Image, ImageDraw, ImageFont

src, out = 'captures/stairback613/raw', 'captures/stairback613/sheet.jpg'
info = json.load(open(f'{src}/shots.json'))
W, H, CAP, GAP, HEAD = 480, 270, 22, 6, 34
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
    big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14)
except OSError:
    font = big = ImageFont.load_default()
def up(tag, k):
    s = info[tag]['start']['y']
    return info[tag]['p%d' % k][1] - s
rows = []
for k, when in [(1, '0.8 s'), (3, '0.8 s'), (2, '2.5 s')]:
    a = Image.open(f'{src}/before-{k}.jpg').convert('RGB').resize((W, H), Image.LANCZOS)
    b = Image.open(f'{src}/after-{k}.jpg').convert('RGB').resize((W, H), Image.LANCZOS)
    kk = 1 if k == 3 else k
    cap = f'{when} after walking into the flight from behind (Up held, Classic): before {up("before", kk):+.2f} m, after {up("after", kk):+.2f} m over his start'
    if k == 3:
        cap = f'the same moment, turned north-east, the camera from the south-west (the video frame\'s view): before {up("before", 1):+.2f} m, after {up("after", 1):+.2f} m'
    rows.append((cap, a, b))
sheet = Image.new('RGB', (W * 2 + GAP * 3, HEAD + len(rows) * (H + CAP + GAP) + GAP), '#202020')
d = ImageDraw.Draw(sheet)
d.text((GAP, 8), "STAIRBACK-613 Zeelich's Cistern Rise: before (?stairback613=old) | after. Automated runtime only (SwiftShader).", fill='#ffffff', font=big)
y = HEAD
for cap, a, b in rows:
    d.text((GAP, y + 4), cap, fill='#e0e0e0', font=font)
    sheet.paste(a, (GAP, y + CAP)); sheet.paste(b, (GAP * 2 + W, y + CAP))
    d.text((GAP + 6, y + CAP + 4), 'before', fill='#ffffff', font=font)
    d.text((GAP * 2 + W + 6, y + CAP + 4), 'after', fill='#ffffff', font=font)
    y += H + CAP + GAP
sheet.save(out, quality=82)
print('sheet', out, sheet.size)
