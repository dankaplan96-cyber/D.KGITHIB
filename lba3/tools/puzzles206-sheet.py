#!/usr/bin/env python3
# PUZZLES-206: the before/after sheet for the user from tests/puzzles206.mjs's pictures (SHOTS=dir).
#   python3 tools/puzzles206-sheet.py <shots dir> captures/puzzles-206/sheet-a.jpg
# Four rows (A: the well's lid puzzle; the lid before and as two halves (the default); B: the Whispering Cliffs), the "before" (switch off) first, then the new puzzle's moments.
import sys
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
ROWS = [
    ('A  Chapter 1, the well\'s rusted lid', [
        ('a-off-1-stuck', 'BEFORE: rusted; any kick in Aggressive opens it'),
        ('a-on-1-hinge', 'AFTER: pulled, one hinge squeaks and flakes'),
        ('a-on-2-miss', 'AFTER: a kick from the side only thuds'),
        ('a-on-3-open', 'AFTER: kicked at the weak hinge: open'),
    ]),
    # (the "before" pair: the same views taken once with the base's story/prologue.js put back for one boot)
    ('Lid  BEFORE: the one lid (the base\'s prologue.js)', [
        ('l-0-closed', 'BEFORE: closed, one lid hinged at the back'),
        ('l-0-open', 'BEFORE: open, swung up at the back'),
    ]),
    ('Lid  AFTER: two halves (the default, both modes)', [
        ('l-1-closed', 'AFTER: closed, the seam down the middle'),
        ('l-2-mid', 'AFTER: kicked, both halves swing up and out'),
        ('l-3-open', 'AFTER: open, each half leaning out'),
    ]),
    ('B  Chapter 2, the Whispering Cliffs', [
        ('b-off-1-target', 'BEFORE: one glowing target, "hit it"'),
        ('b-on-1-three', 'AFTER: three old targets, alike'),
        ('b-on-2-gust', 'AFTER: a gust; the tied one jerks'),
        ('b-on-3-stones', 'AFTER: the right one hit, the stones rise'),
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
sheet.save(out, 'JPEG', quality=72)
print(out, sheet.size)
