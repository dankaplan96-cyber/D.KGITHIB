# WELL-71: the picture sheet from tests/well-71.mjs's frames (captures/well-71/shots.json): two columns, captions.
# Run from lba3/:  python3 tools/well71-sheet.py
import json, os
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..') + '/'
D = ROOT + 'captures/well-71/'
shots = json.load(open(D + 'shots.json'))
W, H, CAP, COLS = 640, 360, 30, 2
rows = (len(shots) + COLS - 1) // COLS
sheet = Image.new('RGB', (W * COLS, rows * (H + CAP) + 40), (18, 18, 22))
dr = ImageDraw.Draw(sheet)
def font(sz):
    for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf']:
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()
f, fb = font(12), font(16)
dr.text((10, 10), 'WELL-71 "Where Does the Water Go?" - automated runtime only (SwiftShader, headless), normal Follow camera (the room\'s view), tests/well-71.mjs', fill=(230, 230, 230), font=fb)
for i, s in enumerate(shots):
    im = Image.open(ROOT + s['p']).convert('RGB').resize((W, H), Image.LANCZOS)
    x, y = (i % COLS) * W, 40 + (i // COLS) * (H + CAP)
    sheet.paste(im, (x, y))
    cap = f"{i + 1}. {s['caption']}"
    if len(cap) > 104: cap = cap[:101] + '...'
    dr.text((x + 6, y + H + 8), cap, fill=(235, 220, 170), font=f)
sheet.save(D + 'sheet.png', optimize=True)
print(sheet.size)
