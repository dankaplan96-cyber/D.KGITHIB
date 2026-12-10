#!/usr/bin/env python3
# SITFIT-512 / SHAREBENCH-512: the before/after sheet of tools/sitfit512-shots.mjs's pictures, captures/sitfit512/{before,after}-<view>.png
# (before: OUT=captures/sitfit512/before Q='sitfit=old&sharebench=old&gave512=old'; after: OUT=captures/sitfit512/after)
# usage: python3 tools/sitfit512-sheet.py [<dir> [<out.jpg>]]. Labelled: automated runtime only (SwiftShader).
import sys, os
from PIL import Image, ImageDraw, ImageFont

src = sys.argv[1] if len(sys.argv) > 1 else 'captures/sitfit512'
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(src, 'sheet.jpg')
ROWS = [
    ('sit-brix', "Brix (a Grobo) on the lane's bench, from the front corner, low: the outer hip in the seat's front edge (SITFIT-512)"),
    ('sit-tilde', "Tilde (a Rabbibunny, GIRTH512) on the plaza's bench, the same view (SITFIT-512)"),
    ('share', "The lane-top bench: Ume gets up while Zed stands by it, 1.3 s later (SHAREBENCH-512)"),
]
W, H, CAP, GAP, HEAD = 480, 270, 22, 6, 34
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
    big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except OSError:
    font = big = ImageFont.load_default()
rows = []
for name, cap in ROWS:
    a, b = os.path.join(src, 'before-' + name + '.png'), os.path.join(src, 'after-' + name + '.png')
    if os.path.exists(a) and os.path.exists(b):
        rows.append((cap, Image.open(a).convert('RGB').resize((W, H), Image.LANCZOS), Image.open(b).convert('RGB').resize((W, H), Image.LANCZOS)))
sheet = Image.new('RGB', (W * 2 + GAP * 3, HEAD + len(rows) * (CAP + H + GAP) + GAP), (24, 24, 28))
d = ImageDraw.Draw(sheet)
d.text((GAP, 8), 'SITFIT-512, SHAREBENCH-512: before (=old) | after. Automated runtime only (SwiftShader).', fill=(240, 230, 200), font=big)
y = HEAD
for cap, a, b in rows:
    d.text((GAP, y + 3), cap, fill=(220, 220, 220), font=font)
    y += CAP
    sheet.paste(a, (GAP, y)); sheet.paste(b, (GAP * 2 + W, y))
    y += H + GAP
sheet.save(out, quality=85)
print(out, len(rows), 'rows')
