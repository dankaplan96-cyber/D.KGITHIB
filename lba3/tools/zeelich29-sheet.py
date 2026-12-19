# ZEELICH-29: the before/after sheet for the user. Run after tools/zeelich29-probe.mjs on both trees:
#   python3 tools/zeelich29-sheet.py <before dir> <after dir> captures/zeelich-29/sheet.png
# Each row is one spot in chapter 3 (the first visit), before | after, with that frame's draw calls and triangles.
import sys, json, os
from PIL import Image, ImageDraw, ImageFont

before, after, out = sys.argv[1:4]
ROWS = [('dock', 'the dock'), ('gate', 'the gate, looking east'), ('plaza', 'the plaza'), ('council', 'the council house'),
        ('main-street', 'the main street, east of the plaza'), ('east-street', 'the east street: Yarra, Tuppa, Brask')]
TW, TH, PAD, CAP, HEAD = 620, 349, 10, 24, 54
ib, ia = json.load(open(os.path.join(before, 'info.json'))), json.load(open(os.path.join(after, 'info.json')))
W, H = PAD + 2 * (TW + PAD), HEAD + len(ROWS) * (TH + CAP + PAD) + PAD
sheet = Image.new('RGB', (W, H), (24, 22, 30))
d = ImageDraw.Draw(sheet)
try:
    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
    fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
except OSError:
    f = fb = ImageFont.load_default()
d.text((PAD, 8), 'Zeelich #29: BEFORE (the street as it was) | AFTER (the default now). Chapter 3, Medium, 1366x768.', fill=(240, 232, 210), font=fb)
d.text((PAD, 31), 'Automated runtime only (SwiftShader). Nobody played it; no real GPU. Numbers: per frame, all passes, mean of 24 frames.', fill=(200, 190, 170), font=f)
y = HEAD
for key, label in ROWS:
    for c, (dr, info) in enumerate(((before, ib), (after, ia))):
        x = PAD + c * (TW + PAD)
        im = Image.open(os.path.join(dr, key + '.png')).convert('RGB').resize((TW, TH), Image.LANCZOS)
        sheet.paste(im, (x, y + CAP))
        s = info['spots'].get(key, {})
        d.text((x, y + 3), f"{'BEFORE' if c == 0 else 'AFTER'}: {label}  ({s.get('calls', '?')} calls, {round(s.get('tris', 0) / 1000)}k tris)", fill=(240, 232, 210), font=f)
    y += TH + CAP + PAD
os.makedirs(os.path.dirname(out), exist_ok=True)
sheet.quantize(colors=256, method=Image.MEDIANCUT, dither=Image.Dither.NONE).save(out, optimize=True)   # (a palette PNG: a quarter of the size)
print(out, sheet.size)
