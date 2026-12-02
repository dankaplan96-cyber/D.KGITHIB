# WALK-298: composite captures/walk-298/{old,new}-N.png (tests/walk298-sheet.mjs) into sheet.jpg: python3 captures/walk-298/sheet.py captures/walk-298
import json, sys, os
from PIL import Image, ImageDraw, ImageFont
d = sys.argv[1]
meta = json.load(open(os.path.join(d, 'frames.json')))
W, H, PAD, TOP, ROWH = 300, 225, 8, 64, 225 + 46
try:
    F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
    FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
except Exception:
    F = FB = ImageFont.load_default()
sheet = Image.new('RGB', (PAD + 6 * (W + PAD), TOP + 2 * ROWH + 34), (24, 24, 28))
g = ImageDraw.Draw(sheet)
g.text((PAD, 8), 'WALK-298: a Grobo resident (Tobb) arriving at his stop beside another Grobo (Brix, standing 1.3 m from it)', fill=(235, 235, 235), font=FB)
g.text((PAD, 32), 'six frames 0.05 s apart, camera fixed; heading = which way Tobb faces', fill=(190, 190, 190), font=F)
rows = [('old', 'BEFORE (?walk298=old): heading flips back and forth ~10 times a second'), ('new', 'AFTER (default): he stops, faces his way, stands')]
for r, (mode, label) in enumerate(rows):
    y0 = TOP + r * ROWH
    g.text((PAD, y0), label, fill=(255, 210, 120) if mode == 'old' else (150, 230, 150), font=FB)
    for k, f in enumerate(meta[mode]['frames']):
        im = Image.open(os.path.join(d, f'{mode}-{k}.png')).convert('RGB').resize((W, H), Image.LANCZOS)
        x = PAD + k * (W + PAD)
        sheet.paste(im, (x, y0 + 22))
        g.text((x + 4, y0 + 22 + H - 20), f"+{f['t']:.2f} s  heading {f['heading']:.0f} deg  {f['anim']}", fill=(255, 255, 255), font=F)
g.text((PAD, TOP + 2 * ROWH + 8), 'automated runtime only (SwiftShader): deterministic game.step at 60 fps; motion evidence, not a GPU look', fill=(200, 200, 200), font=F)
sheet.save(os.path.join(d, 'sheet.jpg'), quality=88)
print('ok', sheet.size)
