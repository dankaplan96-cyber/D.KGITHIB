# FLOW-1612 (FLOW-613 wave 8): the wave's before/after journal frames (tests/flow1612.mjs with SHOTS=1, run once with
# QS='&flow1612=old' and once without) laid out on one sheet, captures/flow-1612/sheet.jpg. Rows: each fixed step, the
# journal as opened (direction, place, "Show solution"); columns: before (?flow1612=old) | after (default).
# Usage: python3 tools/flow1612-sheet.py
import os
from PIL import Image, ImageDraw, ImageFont
root = os.path.join(os.path.dirname(__file__), '..', 'captures', 'flow-1612')
B, A = os.path.join(root, 'old'), os.path.join(root, 'new')
names = sorted(n for n in set(os.listdir(A) if os.path.isdir(A) else []) | set(os.listdir(B) if os.path.isdir(B) else []) if n.endswith('.jpg'))
W, H = 640, 360
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
except Exception:
    font = ImageFont.load_default()
pad, head = 8, 28
sheet = Image.new('RGB', (pad + 2 * (W + pad), head + len(names) * (H + head + pad)), (24, 26, 30))
d = ImageDraw.Draw(sheet)
d.text((pad, 4), 'FLOW-1612 (FLOW-613 wave 8): before (?flow1612=old) | after (default). Automated runtime only (SwiftShader), staged states', fill=(255, 220, 120), font=font)
for i, n in enumerate(names):
    y = head + i * (H + head + pad)
    d.text((pad, y + 4), n[:-4], fill=(230, 230, 230), font=font)
    for j, dirp in enumerate((B, A)):
        p = os.path.join(dirp, n)
        x = pad + j * (W + pad)
        if os.path.exists(p):
            sheet.paste(Image.open(p).convert('RGB').resize((W, H)), (x, y + head))
        else:
            d.rectangle([x, y + head, x + W, y + head + H], outline=(70, 70, 70))
            d.text((x + 12, y + head + 12), '(none)', fill=(140, 140, 140), font=font)
out = os.path.join(root, 'sheet.jpg')
sheet.save(out, quality=80)
print('wrote', out)
