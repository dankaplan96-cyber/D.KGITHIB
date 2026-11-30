#!/usr/bin/env python3
# PIPE-CAM: the before/after sheet from tests/pipecam.mjs's pictures (SHOTS=<dir> with QUERY=pipecam=0, then again
# without, both with SHOTFROM=<the before run's OUT json> so each pair shows him at the same step of the same walk).
# usage: pipecam-sheet.py <before dir> <after dir> <out.jpg> [title]
# Rows: the walks (the files both dirs hold, in name order); columns: before | after. Each picture 480 x 270.
import os, sys
from PIL import Image, ImageDraw, ImageFont

bdir, adir, out = sys.argv[1:4]
title = sys.argv[4] if len(sys.argv) > 4 else 'PIPE-CAM: Twinsen under the water main, Follow camera at Far (automated runtime only, SwiftShader)'
names = sorted(n for n in os.listdir(bdir) if n.endswith('.jpg') and os.path.exists(os.path.join(adir, n)))
W, H, PAD, HEAD, LAB = 480, 270, 6, 34, 20
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
    big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except OSError:
    font = big = ImageFont.load_default()
sheet = Image.new('RGB', (PAD + 2 * (W + PAD), HEAD + len(names) * (H + LAB + PAD) + PAD), (24, 24, 28))
d = ImageDraw.Draw(sheet)
d.text((PAD, 8), title, fill=(240, 240, 240), font=big)
for i, n in enumerate(names):
    y = HEAD + i * (H + LAB + PAD)
    label = n[:-4].replace('-', ' ')
    for j, (dd, tag) in enumerate([(bdir, 'before (?pipecam=0)'), (adir, 'after')]):
        x = PAD + j * (W + PAD)
        im = Image.open(os.path.join(dd, n)).convert('RGB').resize((W, H), Image.LANCZOS)
        sheet.paste(im, (x, y + LAB))
        d.text((x + 2, y + 2), f'{tag}: {label}', fill=(230, 230, 200), font=font)
sheet.save(out, quality=82, optimize=True)
print(out, os.path.getsize(out), 'bytes,', len(names), 'rows')
