#!/usr/bin/env python3
# WEDGE-612 (3)/(4): the before | after sheet of tools/wedge612b-shots.mjs's frames (before: '&wedge612=old').
# usage: python3 tools/wedge612b-sheet.py [<shots dir> [<out.jpg>]]
import sys
from PIL import Image, ImageDraw, ImageFont

src = sys.argv[1] if len(sys.argv) > 1 else 'captures/wedge-612b'
out = sys.argv[2] if len(sys.argv) > 2 else 'captures/wedge-612b/sheet.jpg'
ROWS = [
    ('knartas', 'Knartas, west shore (2194.4, 1763.9): the jar 0.74 m from the lamp (before), 0.3 m further off (after)'),
    ('liftdock', 'Lift dock, north rail (4201.8, 1806.9): the small crate 0.78 m from the big one (before), 0.96 m off it and 1 m off the rail (after)'),
]
W, H, CAP, GAP = 640, 360, 22, 6
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
    big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except OSError:
    font = big = ImageFont.load_default()
sheet = Image.new('RGB', (2 * W + 3 * GAP, len(ROWS) * (H + 2 * CAP + GAP) + GAP), (24, 24, 28))
d = ImageDraw.Draw(sheet)
y = GAP
for name, cap in ROWS:
    d.text((GAP, y + 3), cap, fill=(235, 235, 235), font=font)
    for k, tag in enumerate(('before', 'after')):
        im = Image.open(f'{src}/{tag}/{name}.jpg').convert('RGB').resize((W, H))
        x = GAP + k * (W + GAP)
        sheet.paste(im, (x, y + CAP))
        d.text((x + 4, y + CAP + H + 3), 'before (?wedge612=old)' if tag == 'before' else 'after', fill=(255, 220, 120), font=big)
    y += H + 2 * CAP + GAP
sheet.save(out, quality=86)
print(out)
