# FLOW-1512 (FLOW-613 wave 7): the wave's before/after frames (tests/flow1512.mjs with SHOTS=1, run once with
# QS='&flow1512=old' and once without) laid out on one sheet, captures/flow-1512/sheet.jpg. Rows: each fixed step;
# columns: before (?flow1512=old) | after (default). Row 6 adds a 3x crop of the lock's bar under the full frames.
# Usage: python3 tools/flow1512-sheet.py
import os
from PIL import Image, ImageDraw, ImageFont
root = os.path.join(os.path.dirname(__file__), '..', 'captures', 'flow-1512')
B, A = os.path.join(root, 'old'), os.path.join(root, 'new')
names = sorted(n for n in set(os.listdir(A)) | set(os.listdir(B)) if n.endswith('.jpg'))
W, H = 640, 360
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
except Exception:
    font = ImageFont.load_default()
pad, head = 8, 28
rows = []
for n in names:
    rows.append((n, None))
    if 'lock-bar' in n:
        rows.append((n, 'crop'))
sheet = Image.new('RGB', (pad + 2 * (W + pad), head + len(rows) * (H + head + pad)), (24, 26, 30))
d = ImageDraw.Draw(sheet)
d.text((pad, 4), 'FLOW-1512 (FLOW-613 wave 7): before (?flow1512=old) | after (default). Automated runtime only (SwiftShader), staged states', fill=(255, 220, 120), font=font)
# the crop box for the lock's bar: around the frame's middle, where the play camera keeps him (1280x720 source)
CROP = (480, 200, 800, 380)
for i, (n, kind) in enumerate(rows):
    y = head + i * (H + head + pad)
    d.text((pad, y + 4), n[:-4] + (' (3x crop of the middle)' if kind else ''), fill=(230, 230, 230), font=font)
    for j, dirp in enumerate((B, A)):
        p = os.path.join(dirp, n)
        x = pad + j * (W + pad)
        if os.path.exists(p):
            im = Image.open(p).convert('RGB')
            if kind:
                sx, sy = im.width / 1280, im.height / 720
                im = im.crop((int(CROP[0] * sx), int(CROP[1] * sy), int(CROP[2] * sx), int(CROP[3] * sy)))
            sheet.paste(im.resize((W, H)), (x, y + head))
        else:
            d.rectangle([x, y + head, x + W, y + head + H], outline=(70, 70, 70))
            d.text((x + 12, y + head + 12), '(none)', fill=(140, 140, 140), font=font)
out = os.path.join(root, 'sheet.jpg')
sheet.save(out, quality=82)
print('wrote', out)
