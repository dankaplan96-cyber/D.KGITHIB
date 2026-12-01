# SEWERS-231: the picture sheet for the user, from a SHOTS=<dir> run of tests/sewers231.mjs:
#   SHOTS=<dir> SERVE=1 node tests/sewers231.mjs
#   python3 tools/sewers231-sheet.py <dir> captures/sewers-231/sheet.jpg
# Rows A and B: the same spot before (?sewers231=old), with the water high, with it low (the views are staged: he is put
# at the spot for the picture). Row C on: the quest's beats as the input run reached them (the key box's open close-up
# is staged).
import sys, os
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
TW, TH, PAD, CAP = 480, 270, 8, 28
SECTIONS = [
    ("A  The island's platform (the same spot)", [
        ('v-off-platform', 'BEFORE (?sewers231=old): the hall'),
        ('v-high-platform', 'water high: the sluice wheel, its chain, the culvert'),
        ('v-low-platform', 'water low: the culvert open, the hall drained')]),
    ('B  The west walkway (the same spot)', [
        ('v-off-west', 'BEFORE (?sewers231=old)'),
        ('v-high-west', "water high: steps down; the locker's top shows"),
        ('v-low-west', 'water low: the footing, the locker, the spurt')]),
    ('C  The quest, by input', [
        ('a2-wheel-chained', '1. the wheel: chained, "KEY AT THE OFFICE"'),
        ('a2b-keybox', "2. up the street lift: the key box on Fosse's office"),
        ('a2b-keybox-open', "2. inside: the sluice key, Ruddle's drawing (staged view)"),
        ('a3-crank', '3. the crank: "PIRATE SWORD"'),
        ('a4-latch-off', '4. unlocked, fitted, jammed: the ball knocks the latch off'),
        ('a5-low', '5. the sluice open: the water goes down'),
        ('a6-footing', '6. along the footing, past the spurt'),
        ('a7-locker', "7. Ruddle's flood locker, opened by a blow"),
        ('a8-after-load', '8. Save, Continue: all of it kept')]),
]
cols = 3
rows = sum((len(items) + cols - 1) // cols for _, items in SECTIONS)
W = cols * (TW + PAD) + PAD
H = 44 + len(SECTIONS) * 34 + rows * (TH + CAP + PAD) + PAD
sheet = Image.new('RGB', (W, H), (24, 26, 32))
d = ImageDraw.Draw(sheet)
try:
    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
    fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 19)
except Exception:
    f = fb = ImageFont.load_default()
d.text((PAD, 10), "SEWERS-231: Fosse's job, the sluice (on by default). Automated runtime only (SwiftShader); the game's camera unless marked staged.", fill=(255, 210, 120), font=f)
y = 44
for title, items in SECTIONS:
    d.text((PAD, y), title, fill=(255, 214, 102), font=fb)
    y += 34
    for i, (name, cap) in enumerate(items):
        if i and i % cols == 0:
            y += TH + CAP + PAD
        x = PAD + (i % cols) * (TW + PAD)
        p = next((os.path.join(src, name + e) for e in ('.jpg', '.png') if os.path.exists(os.path.join(src, name + e))), None)
        if p:
            im = Image.open(p).convert('RGB')
            im.thumbnail((TW, TH))
            sheet.paste(im, (x, y))
        else:
            d.rectangle([x, y, x + TW, y + TH], outline=(90, 90, 90))
            d.text((x + 10, y + 10), '(missing: %s)' % name, fill=(200, 120, 120), font=f)
        d.text((x + 4, y + TH + 5), cap, fill=(230, 230, 230), font=f)
    y += TH + CAP + PAD
sheet.save(out, quality=86)
print('wrote', out, sheet.size)
