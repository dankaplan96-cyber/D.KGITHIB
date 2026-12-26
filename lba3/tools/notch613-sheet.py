#!/usr/bin/env python3
# NOTCH-613: the before/after sheet of tests/notch613-shots.mjs's pictures.
# usage: python3 tools/notch613-sheet.py [<old dir> <new dir> [<out.jpg>]]
#   one row per spot: before (?notch613=old) left | after right, each 480 x 270, a caption over each row; a spot with
#   no picture is left out. COLS=1 pictures show the solids round the spot (white) and the unseen fills (orange).
#   Labelled: automated runtime only (SwiftShader).
import os
import sys
from PIL import Image, ImageDraw, ImageFont

old = sys.argv[1] if len(sys.argv) > 1 else 'captures/notch613/old'
new = sys.argv[2] if len(sys.argv) > 2 else 'captures/notch613/new'
out = sys.argv[3] if len(sys.argv) > 3 else 'captures/notch613/sheet.jpg'
ROWS = [
    ('well-ledge-n', "the well, the ledge's north block (1078.3, -6.75): against the north wall; the ledge from wall to wall"),
    ('well-ledge-s', "the well, the ledge's south block (1078.05, 4.45): in the ledge's south-west corner"),
    ('well-rock', 'the well, the block by the rock on the north wall (1081.5, -5.67): an unseen fill in the corner'),
    ('well-north', 'the well, the crystals, rock and block east of the cleft (1098.8-1101, -6.6): the strip behind filled'),
    ('workshop-stand', "the workshop, the drafting desk by the east wall (1503.6, -0.25): its footprint filled to the wall"),
    ('workshop-stool', 'the workshop, the stool by the bench (1497.3, 2.4): an unseen fill in the corner'),
    ('lighttop-rail', "the lamp room, the stair's rail by the wall and the lens (1600.3-1602.5, -1): unseen fills"),
    ('c3deep-barrels', 'the deep cave, two barrels 0.8 m apart (1909.7, -1.9): the slot filled'),
    ('school-chest', "the School of Magic, the star chest (5608, -11.9): against the back wall"),
    ('school-posts', "the School of Magic, the stair's two posts (5601.7, -8.1): the slot filled"),
    ('nell-stand', "Nell's house, the lamp stand by the shelf (7797, -4.7): an unseen fill"),
    ('otr-3-59', 'an Otringal home (10552.7, -802.4): the pilasters solid, the shelf slid to the far one'),
    ('otr-52-60', 'an Otringal home (10952.1, -802.6): an unseen fill between the bed and the jar shelf'),
    ('kna-44-37', 'a Knartas home (10652.8, -947.8): the piece slid against the side wall'),
    ('arches-rail', "Ballastra's arches, the stair's rail and the parapet's end (2995.7, -3802.7): an unseen fill"),
    ('platform-post', 'the Platform, a post by the house (3909.9, 1787.7): an unseen fill'),
    ('knartas-rocks', 'Knartas, two rocks 0.79 m apart (2255, 1813.3): an unseen fill'),
    ('otringal-post', 'Otringal, a thin post (1918.4, 1846): an unseen fill'),
    ('citadel-lamp-barrel', 'Citadel, a lamp post and a barrel 0.61 m apart (-46.8, 12.7): the slot filled'),
    ('store-south', "the asylum store's south rim: unchanged (no jump reaches its top in the game: WALL512)"),
]
W, H, CAP, GAP, HEAD = 480, 270, 22, 6, 34
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
    big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except OSError:
    font = big = ImageFont.load_default()
rows = []
for name, cap in ROWS:
    a, b = f'{old}/{name}.jpg', f'{new}/{name}.jpg'
    if not (os.path.exists(a) and os.path.exists(b)):
        continue
    rows.append((cap, Image.open(a).convert('RGB').resize((W, H), Image.LANCZOS), Image.open(b).convert('RGB').resize((W, H), Image.LANCZOS)))
sheet = Image.new('RGB', (W * 2 + GAP * 3, HEAD + len(rows) * (H + CAP + GAP) + GAP), '#202020')
d = ImageDraw.Draw(sheet)
d.text((GAP, 8), 'NOTCH-613: before (?notch613=old) left | after right. White: solids; orange: unseen fills. Automated runtime only (SwiftShader).', fill='#ffffff', font=big)
y = HEAD
for cap, a, b in rows:
    d.text((GAP, y + 3), cap, fill='#e8e8e8', font=font)
    sheet.paste(a, (GAP, y + CAP)); sheet.paste(b, (GAP * 2 + W, y + CAP))
    y += H + CAP + GAP
os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
sheet.save(out, quality=82)
print(f'{len(rows)} rows -> {out}')
