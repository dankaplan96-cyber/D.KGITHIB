# CONTROLS-157 (P157): the picture sheet — captures/controls-157/<id>.png (made by `SERVE=1 node tools/controls157-shots.mjs`)
# two to a row with their labels, into captures/controls-157/sheet.png.
#   python3 tools/controls157-sheet.py
import json, os
from PIL import Image, ImageDraw, ImageFont

D = os.path.join(os.path.dirname(__file__), '..', 'captures', 'controls-157')
shots = json.load(open(os.path.join(D, 'shots.json')))
W, H = 800, 450
font = small = None
for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf']:
    if os.path.exists(f): font = ImageFont.truetype(f, 20); small = ImageFont.truetype(f, 15); break
if font is None: font = small = ImageFont.load_default()
cols, pad, head, top = 2, 14, 34, 64
rows = (len(shots) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (W + pad) + pad, top + rows * (H + head + pad) + pad), (24, 24, 28))
d = ImageDraw.Draw(sheet)
d.text((pad, 8), 'P157 controls per device: keyboard vs gamepad hints, Settings (each device\'s camera), the controls page', fill=(240, 240, 240), font=font)
d.text((pad, 36), 'Automated runtime only (SwiftShader, headless Chromium, 1280x720; a simulated standard gamepad). Glyphs: our own CSS/SVG shapes.', fill=(255, 210, 90), font=small)
for i, s in enumerate(shots):
    im = Image.open(os.path.join(D, s['file'])).convert('RGB').resize((W, H), Image.LANCZOS)
    x0 = pad + (i % cols) * (W + pad); y0 = top + (i // cols) * (H + head + pad)
    d.text((x0, y0 + 6), f"{i + 1}. {s['label']}", fill=(230, 230, 230), font=font)
    sheet.paste(im, (x0, y0 + head))
sheet.save(os.path.join(D, 'sheet.png'))
print('wrote', os.path.join(D, 'sheet.png'), sheet.size)
