# CAM-SPREAD (row 358): before/after of the camera spots fixed, from tests/cam-spread.mjs frames (captures/cam-spread/raw,
# old = ?camspread=old on the left, new on the right) -> captures/cam-spread/sheet.jpg.
# Automated runtime only (SwiftShader), staged. Run after the probe: python3 -I tools/cam-spread-sheet.py
from PIL import Image, ImageDraw, ImageFont
import os, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../captures/cam-spread')
PAIRS = [('A-{}-z296-x-1-w.jpg', 'Ballastra, arch quarter: the lower row walkway, turned to the canal (x -3, beside a gallery)'),
         ('A-{}-z296-x4-e.jpg', 'Ballastra: the walkway just past Dunn\'s house, turned to the canal'),
         ('A-{}-z302-x-6-w.jpg', 'Ballastra: walking under the galleries, then turned to the canal'),
         ('C-{}-p68-p68_net-0.jpg', 'A resident\'s talk on Principal Island (both seen old and new; nothing to fix)')]
PAIRS += [tuple(a.split('|', 1)) for a in sys.argv[1:]]   # (more pairs: 'file pattern with {}|caption')
W, H = 480, 270
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
except Exception: F = ImageFont.load_default()
S = Image.new('RGB', (W * 2, (H + 24) * len(PAIRS) + 22), (20, 20, 20))
d = ImageDraw.Draw(S)
d.text((6, 3), 'CAM-SPREAD: left ?camspread=old, right new. Automated runtime only (SwiftShader); staged, not played.', fill=(200, 200, 200), font=F)
for i, (k, cap) in enumerate(PAIRS):
    y = 22 + i * (H + 24)
    d.text((6, y + 3), cap, fill=(240, 220, 160), font=F)
    for j, t in enumerate(['old', 'new']):
        p = os.path.join(R, 'raw', k.format(t))
        im = Image.open(p).resize((W, H)) if os.path.exists(p) else Image.new('RGB', (W, H), (60, 0, 0))
        S.paste(im, (j * W, y + 24))
        d.text((j * W + 8, y + 30), 'before' if t == 'old' else 'after', fill=(255, 255, 255), font=F)
S.save(os.path.join(R, 'sheet.jpg'), quality=82)
print('ok', len(PAIRS))
