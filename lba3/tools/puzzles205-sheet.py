#!/usr/bin/env python3
# PUZZLES-205: the before/after sheet for the user from tests/puzzles205.mjs's pictures (SHOTS=dir).
#   python3 tools/puzzles205-sheet.py <shots dir> captures/puzzles-205/sheet.jpg
# Two rows (A: Hesk's rope, B: Brosk's jar), the "before" (switch off) first, then the new puzzle's key moments.
import sys
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
ROWS = [
    ('A  Chapter 4, Hesk\'s rope', [
        ('a-off-1-pier', 'BEFORE: the coil lies on the pier; E picks it up'),
        ('a-on-1-asleep', 'AFTER: Doran asleep against the coil'),
        ('a-on-2-ease', 'AFTER: in Discreet, "Ease Out"'),
        ('a-on-3-taken', 'AFTER: the rope out, Doran sleeps on'),
    ]),
    ('B  Chapter 5, Brosk\'s jar', [
        ('b-off-1-oasis', 'BEFORE: fill anywhere on the rim'),
        ('b-on-1-warm', 'AFTER: the rim gives warm water'),
        ('b-on-2-pour', 'AFTER: the pump pipe\'s pour'),
        ('b-on-3-cool', 'AFTER: filled cool under the pour'),
    ]),
]
W, H, PAD, CAP, HEAD = 480, 270, 8, 26, 30
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
    bold = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
except OSError:
    font = bold = ImageFont.load_default()
cols = max(len(r[1]) for r in ROWS)
sheet = Image.new('RGB', (PAD + cols * (W + PAD), len(ROWS) * (HEAD + H + CAP + PAD) + PAD), '#1b1f24')
d = ImageDraw.Draw(sheet)
y = PAD
for title, cells in ROWS:
    d.text((PAD, y + 5), title, fill='#ffd75e', font=bold)
    y += HEAD
    for i, (name, cap) in enumerate(cells):
        x = PAD + i * (W + PAD)
        try:
            im = Image.open(f'{src}/{name}.jpg').convert('RGB').resize((W, H), Image.LANCZOS)
            sheet.paste(im, (x, y))
        except OSError:
            d.rectangle([x, y, x + W, y + H], outline='#555')
            d.text((x + 10, y + 10), 'missing: ' + name, fill='#f88', font=font)
        d.text((x + 4, y + H + 4), cap, fill='#e8e8e8', font=font)
    y += H + CAP + PAD
sheet.save(out, 'JPEG', quality=82)
print(out, sheet.size)
