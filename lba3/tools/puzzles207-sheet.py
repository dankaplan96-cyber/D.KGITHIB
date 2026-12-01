#!/usr/bin/env python3
# PUZZLES-207: the before/after sheet for the user from tests/puzzles207.mjs's pictures (SHOTS=dir).
#   python3 tools/puzzles207-sheet.py <shots dir> captures/puzzles-207/sheet.jpg
# Two rows (A: Zoé's lighthouse dials, B: Nara's stamp), the "before" (switch off) first, then the new puzzle's key moments.
import sys
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
ROWS = [
    ('A  Chapter 3, Zoé at the lighthouse', [
        ('a-off-0-room', 'BEFORE: the lamp room; the radio gives the order'),
        ('a-on-0-room', 'AFTER: the keeper\'s marks on three windows'),
        ('a-on-0-room', 'AFTER (zoomed): two by the clock, one, three', (400, 140, 860, 399)),
        ('a-on-1b-burst', 'AFTER (zoomed): the hint, the unread marks glint', (400, 140, 860, 399)),
        ('a-on-2-read', 'AFTER: Zoé reads a mark'),
    ]),
    ('B  Chapter 9, Nara\'s stamp', [
        ('b-off-1-nara', 'BEFORE: Nara stamps on asking'),
        ('b-on-1-menu', 'AFTER: "Show Nara": what he carries'),
        ('b-on-2-show', 'AFTER: the carbon of test 14 shown'),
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
    for i, (name, cap, *box) in enumerate(cells):
        x = PAD + i * (W + PAD)
        try:
            im = Image.open(f'{src}/{name}.jpg').convert('RGB')
            if box: im = im.crop(box[0])
            im = im.resize((W, H), Image.LANCZOS)
            sheet.paste(im, (x, y))
        except OSError:
            d.rectangle([x, y, x + W, y + H], outline='#555')
            d.text((x + 10, y + 10), 'missing: ' + name, fill='#f88', font=font)
        d.text((x + 4, y + H + 4), cap, fill='#e8e8e8', font=font)
    y += H + CAP + PAD
sheet.save(out, 'JPEG', quality=82)
print(out, sheet.size)
