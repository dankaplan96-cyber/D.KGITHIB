# CAMSCENE-613 wave 2: before/after of the worst fixed cases (tests/camscene613w2.mjs frames) -> captures/camscene613w2/sheet.jpg
# Automated runtime only (SwiftShader), staged. c17-00: the AT=6985.66,-25.27 runs (CH=17 ROOM=asylum WHO=hs_worker3). Run after the probe: python3 tools/camscene613w2-sheet.py
from PIL import Image, ImageDraw, ImageFont
import os
R = os.path.join(os.path.dirname(__file__), '../captures/camscene613w2')
PAIRS = [('c12-18', 'ch12 Fosse, sewer (room view): Twinsen behind the beam -> steeper view'),
         ('c17-00', 'ch17 Gorro, shelter (room view), from behind the block (AT=): hidden -> his head seen, near top-down'),
         ('c11-04', 'ch11 Ferro speaks into Tessa\'s talk: out of frame -> his face'),
         ('c18-11', 'ch18 market, Zoe: Twinsen out of the frame -> his shoulder and head at the edge (over-the-shoulder)')]
W, H = 480, 270
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
except Exception: F = ImageFont.load_default()
S = Image.new('RGB', (W * 2, (H + 24) * len(PAIRS)), (20, 20, 20))
d = ImageDraw.Draw(S)
for i, (k, cap) in enumerate(PAIRS):
    y = i * (H + 24)
    d.text((6, y + 3), cap, fill=(240, 220, 160), font=F)
    for j, t in enumerate(['old', 'new']):
        im = Image.open(os.path.join(R, 'raw', f'{t}-{k}.jpg')).resize((W, H))
        S.paste(im, (j * W, y + 24))
        d.text((j * W + 8, y + 30), 'before' if t == 'old' else 'after', fill=(255, 255, 255), font=F)
S.save(os.path.join(R, 'sheet.jpg'), quality=82)
print('ok')
