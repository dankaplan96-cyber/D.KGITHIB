#!/usr/bin/env python3
# BANK-512: the before/after sheet of tools/bank512-shots.mjs's pictures (before: TAG=before QS='&bank512=old').
# usage: python3 tools/bank512-sheet.py [<shots dir> [<out.jpg>]]
import json
import sys
from PIL import Image, ImageDraw, ImageFont

src = sys.argv[1] if len(sys.argv) > 1 else 'captures/bank-512'
out = sys.argv[2] if len(sys.argv) > 2 else 'captures/bank-512/sheet.jpg'
ROWS = [
    (1, 'Citadel, the asylum climb, north terrace face'),
    (2, 'Citadel, the asylum climb, east step'),
    (3, 'Citadel, the harbour quay, west face'),
    (4, 'Desert, the School mask in its rock wall: plain colour, set in the rock by design, not changed'),
    (5, 'Citadel, the flat town\'s west wall'),
    (6, 'Desert, the temple step'),
    (7, 'Otringal, the upper wall'),
    (8, 'Otringal, the upper wall, its west turn'),
    (9, 'Otringal, the lower terrace'),
    (10, 'Knartas, the shore wall'),
    (11, 'Mosquibee, the hill terrace'),
    (12, 'Mosquibee, the lower step'),
    (13, 'Platform isle, the deck\'s west face'),
    (14, 'Platform isle, the deck\'s north corner'),
    (15, 'row 100 itself under ?wall306=old: the harbour platform\'s south face from the bay; before also ?bank512=old'),
]
pick = [int(a) for a in sys.argv[3].split(',')] if len(sys.argv) > 3 else None
W, H, CAP, GAP = 480, 270, 22, 6
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
    big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except OSError:
    font = big = ImageFont.load_default()
draws = {}
for tag in ('before', 'after'):
    try:
        draws[tag] = {r['k']: r['draws'] for r in json.load(open(f'{src}/{tag}.json'))}
    except (FileNotFoundError, ValueError, KeyError):
        draws[tag] = {}
rows = []
for i, cap in ROWS:
    if pick and i not in pick:
        continue
    try:
        a = Image.open(f'{src}/before-{i}.jpg').convert('RGB')
        b = Image.open(f'{src}/after-{i}.jpg').convert('RGB')
    except FileNotFoundError:
        continue
    d0, d1 = draws['before'].get(i), draws['after'].get(i)
    if d0 is not None and d1 is not None:
        cap = f'{i}. {cap}   (draw calls {d0} -> {d1})'
    else:
        cap = f'{i}. {cap}'
    rows.append((cap, a.resize((W, H)), b.resize((W, H))))
top = 2 * CAP + 4
sheet = Image.new('RGB', (2 * W + GAP, top + len(rows) * (CAP + H + GAP)), (24, 24, 24))
d = ImageDraw.Draw(sheet)
d.text((8, 4), 'BANK-512 banks of ground in front of wall faces: before (left, ?bank512=old) | after (right)', fill=(235, 235, 235), font=big)
d.text((8, 4 + CAP), 'automated runtime only (SwiftShader); new game; play camera, hero 2.2 m out (5, 11, 15: set camera); HUD hidden', fill=(200, 200, 200), font=font)
y = top
for cap, a, b in rows:
    d.text((8, y + 3), cap, fill=(235, 235, 235), font=font)
    y += CAP
    sheet.paste(a, (0, y)); sheet.paste(b, (W + GAP, y))
    y += H + GAP
sheet.save(out, quality=85)
print(out, sheet.size)
