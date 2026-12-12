#!/usr/bin/env python3
# OWNERPLAY-1212: the before/after sheet of tests/ownerplay1212.mjs's pictures (1280x720, the game's camera).
# usage: python3 tools/ownerplay1212-sheet.py [<captures dir> [<out.jpg>]]
#   one row per report: before (its ?...=old switches) | after, each 640 x 360, a caption over each row. Rows with no
#   pictures are left out. Labelled: automated runtime only (SwiftShader).
import sys
from PIL import Image, ImageDraw, ImageFont

src = sys.argv[1] if len(sys.argv) > 1 else 'captures/ownerplay1212'
out = sys.argv[2] if len(sys.argv) > 2 else 'captures/ownerplay1212/sheet.jpg'
ROWS = [
    ('1-brosk', "1. Kesh, Brosk's stall: a running jump at the counter, 1 s after: before (?stall1212=old&pinch1212=old&awning1212=old) inside it | after"),
    ('1-talk', "1. Kesh, Brosk's stall: talking to him from in front (the talk camera): before | after"),
    ('3-console', '3. Zeelich, after the launch: the platform console, Twinsen walking up: before (?console1212=old) | after'),
    ('2-voice', '2. Chapter 4 after chapter 3, no reload, a stalled pack fetch: before (?voice1212=old) | after (voices: see the test log)'),
]
W, H, CAP, GAP, HEAD = 640, 360, 22, 6, 34
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
    big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except OSError:
    font = big = ImageFont.load_default()
rows = []
for name, cap in ROWS:
    try:
        a = Image.open(f'{src}/{name}-old.png').convert('RGB').resize((W, H), Image.LANCZOS)
        b = Image.open(f'{src}/{name}-new.png').convert('RGB').resize((W, H), Image.LANCZOS)
    except FileNotFoundError:
        continue
    rows.append((cap, a, b))
sheet = Image.new('RGB', (W * 2 + GAP * 3, HEAD + len(rows) * (H + CAP + GAP) + GAP), '#202020')
d = ImageDraw.Draw(sheet)
d.text((GAP, 8), "OWNERPLAY-1212 (the owner's play 12.12): before | after. Automated runtime only (SwiftShader).", fill='#ffffff', font=big)
y = HEAD
for cap, a, b in rows:
    d.text((GAP, y + 3), cap, fill='#e8e8e8', font=font)
    sheet.paste(a, (GAP, y + CAP)); sheet.paste(b, (GAP * 2 + W, y + CAP))
    y += H + CAP + GAP
sheet.save(out, quality=88)
print(out, sheet.size, len(rows), 'rows')
