#!/usr/bin/env python3
# SEWERS-231: the before/after/feature sheet for the user from tests/sewers231.mjs's pictures (SHOTS=dir).
#   python3 tools/sewers231-sheet.py <shots dir> captures/sewers-231/sheet.jpg
# Row A: the same three views, the switch off (the hall as it is), the switch on with the water high, and low.
# Row B: the quest's beats, in the order a player meets them.
import sys
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
ROWS = [
    ('A  The island\'s platform (the same spot)', [
        ('v-off-platform', 'BEFORE (switch off): the hall today'),
        ('v-high-platform', 'AFTER, water high: the sluice wheel, its chain, the culvert'),
        ('v-low-platform', 'AFTER, water low: the culvert open, the hall drained'),
    ]),
    ('B  The west walkway (the same spot)', [
        ('v-off-west', 'BEFORE (switch off)'),
        ('v-high-west', 'AFTER, water high: steps down; the locker\'s top shows'),
        ('v-low-west', 'AFTER, water low: the footing, the locker, the spurt'),
    ]),
    ('C  The quest, by input', [
        ('a2-wheel-bare', '1. the wheel has no crank'),
        ('a3-crank', '2. the crank: "PIRATE SWORD"'),
        ('a4-latch-off', '3. the ball knocks the latch off'),
    ]),
    ('', [
        ('a5-low', '4. the sluice open: the water goes down'),
        ('a6-footing', '5. along the footing, past the spurt'),
        ('a7-locker', '6. the flood locker, opened by a blow'),
    ]),
]
W, H, PAD, CAP, HEAD = 480, 270, 8, 26, 30
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
    bold = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
except OSError:
    font = bold = ImageFont.load_default()
cols = max(len(r[1]) for r in ROWS)
heads = sum(HEAD if t else 0 for t, _ in ROWS)
sheet = Image.new('RGB', (PAD + cols * (W + PAD), heads + len(ROWS) * (H + CAP + PAD) + PAD), '#1b1f24')
d = ImageDraw.Draw(sheet)
y = PAD
for title, cells in ROWS:
    if title:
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
